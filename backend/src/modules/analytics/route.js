import { Router } from 'express';
import * as analyticsController from './controller.js';
import { expressRequireAuth } from '../../middlewares/auth.js';

const router = Router();
router.get('/', expressRequireAuth, async (req, res, next) => {
  try {
    const result = await analyticsController.overview({ user: req.user });
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
});

export default router;
