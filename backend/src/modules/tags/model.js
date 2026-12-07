import mongoose from 'mongoose';
import { createModel } from '../../config/modelFactory.js';

const tagSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    nameBn: { type: String, default: '', trim: true, maxlength: 90 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  },
  { timestamps: true }
);

export const Tag = createModel('Tag', tagSchema);
