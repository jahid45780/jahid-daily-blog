import { NextResponse } from 'next/server';
import { authenticateToken, optionalAuthenticateToken } from '@/backend/src/middlewares/auth.js';
import { AppError } from '@/backend/src/utils/AppError.js';
import * as authController from '@/backend/src/modules/auth/controller.js';
import * as usersController from '@/backend/src/modules/users/controller.js';
import * as postsController from '@/backend/src/modules/posts/controller.js';
import * as categoryController from '@/backend/src/modules/categories/controller.js';
import * as tagController from '@/backend/src/modules/tags/controller.js';
import * as commentController from '@/backend/src/modules/comments/controller.js';
import * as mediaController from '@/backend/src/modules/media/controller.js';
import * as likeController from '@/backend/src/modules/likes/controller.js';
import * as bookmarkController from '@/backend/src/modules/bookmarks/controller.js';
import * as newsletterController from '@/backend/src/modules/newsletter/controller.js';
import * as analyticsController from '@/backend/src/modules/analytics/controller.js';
import * as settingsController from '@/backend/src/modules/settings/controller.js';

export const runtime = 'nodejs';

function buildRefreshCookieHeader(token, isSecure) {
  const maxAge = 7 * 24 * 60 * 60;
  const parts = [`meridian_refresh=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', `Max-Age=${maxAge}`];
  if (isSecure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

function buildClearCookieHeader(isSecure) {
  const parts = ['meridian_refresh=', 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isSecure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

function respond(result, req) {
  const res = NextResponse.json(result.body, { status: result.status || 200 });
  const proto = req.headers.get('x-forwarded-proto') || '';
  const isSecure = proto === 'https' || req.url.startsWith('https://');

  if (result.refreshToken) {
    res.headers.set('Set-Cookie', buildRefreshCookieHeader(result.refreshToken, isSecure));
  } else if (result.clearRefreshToken) {
    res.headers.set('Set-Cookie', buildClearCookieHeader(isSecure));
  }
  return res;
}

function handleError(err) {
  const status = err?.statusCode || 500;
  return NextResponse.json(
    {
      success: false,
      message: err?.message || 'Internal server error.',
      ...(err?.details ? { details: err.details } : {}),
    },
    { status }
  );
}

async function parseJsonBody(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

function getQueryObject(req) {
  const { searchParams } = new URL(req.url);
  const query = {};
  for (const [key, value] of searchParams.entries()) {
    query[key] = value;
  }
  return query;
}

function getClientIp(req) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
}

async function dispatch(req, { params }) {
  try {
    const resolvedParams = await params;
    const segments = resolvedParams?.path || [];
    const method = req.method.toUpperCase();
    const query = getQueryObject(req);
    const ip = getClientIp(req);
    const authHeader = req.headers.get('authorization') || '';
    const refreshToken = req.cookies.get('meridian_refresh')?.value || '';

    const [resource, sub, third] = segments;

    // AUTH ROUTES
    if (resource === 'auth') {
      if (method === 'GET' && sub === 'setup-status') {
        return respond(await authController.setupStatus({ ip }), req);
      }
      if (method === 'POST' && sub === 'claim-admin') {
        const body = await parseJsonBody(req);
        return respond(await authController.claimAdmin({ body, ip, headers: req.headers }), req);
      }
      if (method === 'POST' && sub === 'register') {
        const body = await parseJsonBody(req);
        return respond(await authController.register({ body, ip, headers: req.headers }), req);
      }
      if (method === 'POST' && sub === 'login') {
        const body = await parseJsonBody(req);
        return respond(await authController.login({ body, ip, headers: req.headers }), req);
      }
      if (method === 'POST' && sub === 'refresh') {
        return respond(await authController.refresh({ refreshToken, headers: req.headers }), req);
      }
      if (method === 'POST' && sub === 'logout') {
        return respond(await authController.logout({ headers: req.headers }), req);
      }
      if (method === 'GET' && sub === 'me') {
        const user = await authenticateToken(authHeader);
        return respond(await authController.me({ user }), req);
      }
    }

    // USERS ROUTES
    if (resource === 'users') {
      const user = await authenticateToken(authHeader);
      if (method === 'GET' && !sub) {
        return respond(await usersController.list({ query, user }), req);
      }
      if (method === 'PATCH' && sub) {
        const body = await parseJsonBody(req);
        return respond(await usersController.update({ params: { id: sub }, body, user }), req);
      }
      if (method === 'DELETE' && sub) {
        return respond(await usersController.remove({ params: { id: sub }, user }), req);
      }
    }

    // POSTS ROUTES
    if (resource === 'posts') {
      if (method === 'GET' && !sub) {
        const user = await optionalAuthenticateToken(authHeader);
        return respond(await postsController.list({ query, user }), req);
      }
      if (method === 'GET' && sub) {
        const user = await optionalAuthenticateToken(authHeader);
        return respond(await postsController.detail({ params: { slug: sub }, query, user }), req);
      }
      if (method === 'POST' && !sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await postsController.create({ body, user }), req);
      }
      if (method === 'PATCH' && sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await postsController.update({ params: { id: sub }, body, user }), req);
      }
      if (method === 'DELETE' && sub) {
        const user = await authenticateToken(authHeader);
        return respond(await postsController.remove({ params: { id: sub }, user }), req);
      }
    }

    // CATEGORIES ROUTES
    if (resource === 'categories') {
      if (method === 'GET' && !sub) {
        return respond(await categoryController.list(), req);
      }
      if (method === 'POST' && !sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await categoryController.create({ body, user }), req);
      }
      if (method === 'PATCH' && sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await categoryController.update({ params: { id: sub }, body, user }), req);
      }
      if (method === 'DELETE' && sub) {
        const user = await authenticateToken(authHeader);
        return respond(await categoryController.remove({ params: { id: sub }, user }), req);
      }
    }

    // TAGS ROUTES
    if (resource === 'tags') {
      if (method === 'GET' && !sub) {
        return respond(await tagController.list(), req);
      }
      if (method === 'POST' && !sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await tagController.create({ body, user }), req);
      }
      if (method === 'PATCH' && sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await tagController.update({ params: { id: sub }, body, user }), req);
      }
      if (method === 'DELETE' && sub) {
        const user = await authenticateToken(authHeader);
        return respond(await tagController.remove({ params: { id: sub }, user }), req);
      }
    }

    // COMMENTS ROUTES
    if (resource === 'comments') {
      if (method === 'GET' && !sub) {
        const user = await optionalAuthenticateToken(authHeader);
        return respond(await commentController.list({ query, user }), req);
      }
      if (method === 'POST' && !sub) {
        const user = await optionalAuthenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await commentController.create({ body, user, ip }), req);
      }
      if (method === 'PATCH' && sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await commentController.updateStatus({ params: { id: sub }, body, user }), req);
      }
      if (method === 'DELETE' && sub) {
        const user = await authenticateToken(authHeader);
        return respond(await commentController.remove({ params: { id: sub }, user }), req);
      }
    }

    // MEDIA ROUTES
    if (resource === 'media') {
      if (method === 'GET' && !sub) {
        return respond(await mediaController.list({ query }), req);
      }
      if (method === 'POST' && sub === 'upload') {
        const user = await authenticateToken(authHeader);
        const formData = await req.formData();
        const file = formData.get('file');
        if (!file || typeof file.arrayBuffer !== 'function') {
          throw new AppError('Please attach an image or video file.', 400);
        }
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const rawTags = formData.get('tags');
        const parsedTags = rawTags ? String(rawTags).split(',').map((t) => t.trim()).filter(Boolean) : [];
        const meta = {
          title: String(formData.get('title') || file.name || 'Untitled Media'),
          titleBn: String(formData.get('titleBn') || ''),
          caption: String(formData.get('caption') || ''),
          captionBn: String(formData.get('captionBn') || ''),
          altText: String(formData.get('altText') || ''),
          altTextBn: String(formData.get('altTextBn') || ''),
          category: formData.get('category') ? String(formData.get('category')) : null,
          tags: parsedTags,
          featured: formData.get('featured') === 'true',
        };
        return respond(
          await mediaController.upload({
            file: { buffer, mimetype: file.type, originalname: file.name },
            meta,
            user,
          }),
          req
        );
      }
      if (method === 'PATCH' && sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await mediaController.update({ params: { id: sub }, body, user }), req);
      }
      if (method === 'DELETE' && sub) {
        const user = await authenticateToken(authHeader);
        return respond(await mediaController.remove({ params: { id: sub }, user }), req);
      }
    }

    // LIKES ROUTES
    if (resource === 'likes') {
      const user = await optionalAuthenticateToken(authHeader);
      if (method === 'GET' && !sub) {
        return respond(await likeController.status({ query, user }), req);
      }
      if (method === 'POST' && sub === 'toggle') {
        const body = await parseJsonBody(req);
        return respond(await likeController.toggle({ body, user }), req);
      }
    }

    // BOOKMARKS ROUTES
    if (resource === 'bookmarks') {
      const user = await optionalAuthenticateToken(authHeader);
      if (method === 'GET' && !sub) {
        return respond(await bookmarkController.list({ query, user }), req);
      }
      if (method === 'POST' && sub === 'toggle') {
        const body = await parseJsonBody(req);
        return respond(await bookmarkController.toggle({ body, user }), req);
      }
    }

    // NEWSLETTER ROUTES
    if (resource === 'newsletter') {
      if (method === 'POST' && sub === 'subscribe') {
        const body = await parseJsonBody(req);
        return respond(await newsletterController.subscribe({ body, ip }), req);
      }
      const user = await authenticateToken(authHeader);
      if (method === 'GET' && !sub) {
        return respond(await newsletterController.list({ user }), req);
      }
      if (method === 'PATCH' && sub) {
        const body = await parseJsonBody(req);
        return respond(await newsletterController.update({ params: { id: sub }, body, user }), req);
      }
      if (method === 'DELETE' && sub) {
        return respond(await newsletterController.remove({ params: { id: sub }, user }), req);
      }
    }

    // ANALYTICS ROUTE
    if (resource === 'analytics' && method === 'GET' && !sub) {
      const user = await authenticateToken(authHeader);
      return respond(await analyticsController.overview({ user }), req);
    }

    // SETTINGS & CONTACT ROUTES
    if (resource === 'settings') {
      if (method === 'GET' && !sub) {
        return respond(await settingsController.get(), req);
      }
      if (method === 'PATCH' && !sub) {
        const user = await authenticateToken(authHeader);
        const body = await parseJsonBody(req);
        return respond(await settingsController.update({ body, user }), req);
      }
      if (method === 'POST' && sub === 'contact') {
        const body = await parseJsonBody(req);
        return respond(await settingsController.submitContact({ body, ip }), req);
      }
      if (method === 'GET' && sub === 'inquiries') {
        const user = await authenticateToken(authHeader);
        return respond(await settingsController.listInquiries({ user }), req);
      }
    }

    // Extra clean alias /api/contact
    if (resource === 'contact' && method === 'POST' && !sub && !third) {
      const body = await parseJsonBody(req);
      return respond(await settingsController.submitContact({ body, ip }), req);
    }

    throw new AppError('API endpoint not found.', 404);
  } catch (err) {
    return handleError(err);
  }
}

export async function GET(req, context) {
  return dispatch(req, context);
}
export async function POST(req, context) {
  return dispatch(req, context);
}
export async function PATCH(req, context) {
  return dispatch(req, context);
}
export async function DELETE(req, context) {
  return dispatch(req, context);
}
