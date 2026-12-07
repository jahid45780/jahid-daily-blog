import { Router } from 'express';
import * as categoryController from './controller.js';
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

router.get('/', wrap(categoryController.list));
router.post('/', expressRequireAuth, wrap(categoryController.create));
router.patch('/:id', expressRequireAuth, wrap(categoryController.update));
router.delete('/:id', expressRequireAuth, wrap(categoryController.remove));

export default router;
