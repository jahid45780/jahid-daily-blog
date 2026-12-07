import { Router } from 'express';
import * as tagController from './controller.js';
import { expressRequireAuth } from '../../middlewares/auth.js';

const router = Router();
const wrap = (fn) => async (req, res, next) => {
  try {
    const result = await fn({ params: req.params, query: req.query, body: req.body, user: req.user });
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

router.get('/', wrap(tagController.list));
router.post('/', expressRequireAuth, wrap(tagController.create));
router.patch('/:id', expressRequireAuth, wrap(tagController.update));
router.delete('/:id', expressRequireAuth, wrap(tagController.remove));

export default router;
