import { Router } from 'express';
import * as commentController from './controller.js';
import { expressRequireAuth, optionalAuthenticateToken } from '../../middlewares/auth.js';

const router = Router();
const wrap = (fn) => async (req, res, next) => {
  try {
    const user = req.user || (await optionalAuthenticateToken(req.headers.authorization));
    const result = await fn({
      params: req.params,
      query: req.query,
      body: req.body,
      user,
      ip: req.ip || '127.0.0.1',
    });
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

router.get('/', wrap(commentController.list));
router.post('/', wrap(commentController.create));
router.patch('/:id', expressRequireAuth, wrap(commentController.updateStatus));
router.delete('/:id', expressRequireAuth, wrap(commentController.remove));

export default router;
