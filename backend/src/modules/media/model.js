import mongoose from 'mongoose';
import { createModel } from '../../config/modelFactory.js';

const mediaSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    titleBn: { type: String, default: '', trim: true, maxlength: 220 },
    caption: { type: String, default: '', maxlength: 500 },
    captionBn: { type: String, default: '', maxlength: 700 },
    altText: { type: String, default: '', maxlength: 200 },
    altTextBn: { type: String, default: '', maxlength: 260 },
    type: { type: String, enum: ['image', 'video'], required: true, index: true },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    publicId: { type: String, default: '' },
    provider: { type: String, enum: ['cloudinary', 'local'], default: 'local' },
    mimeType: { type: String, default: '' },
    sizeBytes: { type: Number, default: 0 },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    duration: { type: Number, default: null },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }],
    featured: { type: Boolean, default: false },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const Media = createModel('Media', mediaSchema);
