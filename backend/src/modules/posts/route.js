import { Router } from 'express';
import * as postController from './controller.js';
import { expressRequireAuth, optionalAuthenticateToken } from '../../middlewares/auth.js';

const router = Router();
const wrap = (fn) => async (req, res, next) => {
  try {
    const user = req.user || (await optionalAuthenticateToken(req.headers.authorization));
    const result = await fn({ params: req.params, query: req.query, body: req.body, user });
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

router.get('/', wrap(postController.list));
router.get('/:slug', wrap(postController.detail));
router.post('/', expressRequireAuth, wrap(postController.create));
router.patch('/:id', expressRequireAuth, wrap(postController.update));
router.delete('/:id', expressRequireAuth, wrap(postController.remove));

export default router;
