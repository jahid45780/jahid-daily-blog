import { Router } from 'express';
import * as newsletterController from './controller.js';
import { expressRequireAuth } from '../../middlewares/auth.js';

const router = Router();
const wrap = (fn) => async (req, res, next) => {
  try {
    const result = await fn({ params: req.params, body: req.body, user: req.user, ip: req.ip || '127.0.0.1' });
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

router.post('/subscribe', wrap(newsletterController.subscribe));
router.get('/', expressRequireAuth, wrap(newsletterController.list));
router.patch('/:id', expressRequireAuth, wrap(newsletterController.update));
router.delete('/:id', expressRequireAuth, wrap(newsletterController.remove));

export default router;
