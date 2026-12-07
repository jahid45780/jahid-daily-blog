import { Router } from 'express';
import * as settingsController from './controller.js';
import { expressRequireAuth } from '../../middlewares/auth.js';

const router = Router();
const wrap = (fn) => async (req, res, next) => {
  try {
    const result = await fn({ body: req.body, user: req.user, ip: req.ip || '127.0.0.1' });
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

router.get('/', wrap(settingsController.get));
router.patch('/', expressRequireAuth, wrap(settingsController.update));
router.post('/contact', wrap(settingsController.submitContact));
router.get('/inquiries', expressRequireAuth, wrap(settingsController.listInquiries));

export default router;
