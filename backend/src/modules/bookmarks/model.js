import mongoose from 'mongoose';
import { createModel } from '../../config/modelFactory.js';

const bookmarkSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    visitorKey: { type: String, default: '', index: true },
  },
  { timestamps: true }
);

bookmarkSchema.index({ post: 1, user: 1 });
bookmarkSchema.index({ post: 1, visitorKey: 1 });

export const Bookmark = createModel('Bookmark', bookmarkSchema);
