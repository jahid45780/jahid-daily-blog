import { Router } from 'express';
import * as authController from './controller.js';
import { expressRequireAuth } from '../../middlewares/auth.js';

const router = Router();

const wrap = (fn) => async (req, res, next) => {
  try {
    const result = await fn({
      body: req.body,
      query: req.query,
      params: req.params,
      headers: req.headers,
      user: req.user,
      ip: req.ip || '127.0.0.1',
      refreshToken: req.cookies?.meridian_refresh || '',
    });
    if (result.refreshToken) {
      res.cookie('meridian_refresh', result.refreshToken, {
        httpOnly: true,
        secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
        sameSite: req.secure ? 'none' : 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
    }
    if (result.clearRefreshToken) {
      res.clearCookie('meridian_refresh', { path: '/' });
    }
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

router.get('/setup-status', wrap(authController.setupStatus));
router.post('/claim-admin', wrap(authController.claimAdmin));
router.post('/register', wrap(authController.register));
router.post('/login', wrap(authController.login));
router.post('/refresh', wrap(authController.refresh));
router.post('/logout', wrap(authController.logout));
router.get('/me', expressRequireAuth, wrap(authController.me));

export default router;
