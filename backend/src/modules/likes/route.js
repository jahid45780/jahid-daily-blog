import { Router } from 'express';
import * as likeController from './controller.js';
import { optionalAuthenticateToken } from '../../middlewares/auth.js';

const router = Router();
const wrap = (fn) => async (req, res, next) => {
  try {
    const user = await optionalAuthenticateToken(req.headers.authorization);
    const result = await fn({ query: req.query, body: req.body, user });
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

router.get('/', wrap(likeController.status));
router.post('/toggle', wrap(likeController.toggle));

export default router;
