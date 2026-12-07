import mongoose from 'mongoose';
import { createModel } from '../../config/modelFactory.js';

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, default: '', trim: true, maxlength: 100 },
    status: { type: String, enum: ['subscribed', 'unsubscribed'], default: 'subscribed', index: true },
    subscribedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Newsletter = createModel('Newsletter', newsletterSchema);
