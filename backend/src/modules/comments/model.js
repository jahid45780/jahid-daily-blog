import mongoose from 'mongoose';
import { createModel } from '../../config/modelFactory.js';

const commentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, required: true, trim: true, maxlength: 80 },
    authorEmail: { type: String, default: '', lowercase: true, trim: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['approved', 'pending', 'flagged'],
      default: 'approved',
      index: true,
    },
  },
  { timestamps: true }
);

export const Comment = createModel('Comment', commentSchema);
