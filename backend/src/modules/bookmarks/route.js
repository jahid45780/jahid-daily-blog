import { Router } from 'express';
import * as bookmarkController from './controller.js';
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

router.get('/', wrap(bookmarkController.list));
router.post('/toggle', wrap(bookmarkController.toggle));

export default router;
