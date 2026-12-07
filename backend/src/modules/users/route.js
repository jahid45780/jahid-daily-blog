import { Router } from 'express';
import * as usersController from './controller.js';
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

router.get('/', expressRequireAuth, wrap(usersController.list));
router.patch('/:id', expressRequireAuth, wrap(usersController.update));
router.delete('/:id', expressRequireAuth, wrap(usersController.remove));

export default router;
