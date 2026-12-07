import { Router } from 'express';
import multer from 'multer';
import * as mediaController from './controller.js';
import { expressRequireAuth } from '../../middlewares/auth.js';

const router = Router();
const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
});

const wrap = (fn) => async (req, res, next) => {
  try {
    const result = await fn({
      params: req.params,
      query: req.query,
      body: req.body,
      meta: {
        title: req.body?.title || req.file?.originalname || 'Untitled Media',
        titleBn: req.body?.titleBn || '',
        caption: req.body?.caption || '',
        captionBn: req.body?.captionBn || '',
        altText: req.body?.altText || '',
        altTextBn: req.body?.altTextBn || '',
        category: req.body?.category || null,
        featured: req.body?.featured === 'true' || req.body?.featured === true,
      },
      file: req.file,
      user: req.user,
    });
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
};

router.get('/', wrap(mediaController.list));
router.post('/upload', expressRequireAuth, uploadMiddleware.single('file'), wrap(mediaController.upload));
router.patch('/:id', expressRequireAuth, wrap(mediaController.update));
router.delete('/:id', expressRequireAuth, wrap(mediaController.remove));

export default router;
