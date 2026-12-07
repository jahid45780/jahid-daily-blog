import mongoose from 'mongoose';
import { createModel } from '../../config/modelFactory.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    nameBn: { type: String, default: '', trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '', maxlength: 300 },
    descriptionBn: { type: String, default: '', maxlength: 400 },
    coverImage: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Category = createModel('Category', categorySchema);
