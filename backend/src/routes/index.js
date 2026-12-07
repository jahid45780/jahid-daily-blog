import { Router } from 'express';
import authRoutes from '../modules/auth/route.js';
import userRoutes from '../modules/users/route.js';
import postRoutes from '../modules/posts/route.js';
import categoryRoutes from '../modules/categories/route.js';
import tagRoutes from '../modules/tags/route.js';
import commentRoutes from '../modules/comments/route.js';
import mediaRoutes from '../modules/media/route.js';
import likeRoutes from '../modules/likes/route.js';
import bookmarkRoutes from '../modules/bookmarks/route.js';
import newsletterRoutes from '../modules/newsletter/route.js';
import analyticsRoutes from '../modules/analytics/route.js';
import settingsRoutes from '../modules/settings/route.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/posts', postRoutes);
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);
router.use('/comments', commentRoutes);
router.use('/media', mediaRoutes);
router.use('/likes', likeRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/settings', settingsRoutes);

export default router;
