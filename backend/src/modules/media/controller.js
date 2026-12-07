import { assertRole, validateZod } from '../../middlewares/auth.js';
import { createMediaMetaSchema, updateMediaSchema } from './validation.js';
import * as mediaService from './service.js';

export async function list(ctx) {
  const data = await mediaService.listMedia(ctx.query || {});
  return { status: 200, body: { success: true, data } };
}

export async function upload(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const metaInput = validateZod(createMediaMetaSchema, ctx.meta || {});
  const item = await mediaService.uploadAndSaveMedia(
    {
      buffer: ctx.file?.buffer,
      mimeType: ctx.file?.mimetype,
      originalName: ctx.file?.originalname,
      meta: metaInput,
    },
    ctx.user
  );
  return { status: 201, body: { success: true, data: item } };
}

export async function update(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const input = validateZod(updateMediaSchema, ctx.body);
  const item = await mediaService.updateMedia(ctx.params.id, input);
  return { status: 200, body: { success: true, data: item } };
}

export async function remove(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const data = await mediaService.deleteMedia(ctx.params.id);
  return { status: 200, body: { success: true, data } };
}
