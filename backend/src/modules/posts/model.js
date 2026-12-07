import mongoose from 'mongoose';
import { createModel } from '../../config/modelFactory.js';

const galleryImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    caption: { type: String, default: '' },
    captionBn: { type: String, default: '' },
    alt: { type: String, default: '' },
    altBn: { type: String, default: '' },
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    titleBn: { type: String, default: '', trim: true, maxlength: 240 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, default: '', maxlength: 500 },
    excerptBn: { type: String, default: '', maxlength: 700 },
    content: { type: String, default: '' },
    contentBn: { type: String, default: '' },
    type: {
      type: String,
      enum: ['article', 'photo', 'gallery', 'video'],
      default: 'article',
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'scheduled'],
      default: 'draft',
      index: true,
    },
    featured: { type: Boolean, default: false, index: true },
    trending: { type: Boolean, default: false, index: true },
    coverImage: { type: String, default: '' },
    galleryImages: { type: [galleryImageSchema], default: [] },
    videoUrl: { type: String, default: '' },
    videoThumbnail: { type: String, default: '' },
    videoDuration: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, default: 'Jahid Hasan' },
    readingTime: { type: Number, default: 3 },
    views: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
    bookmarksCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    seoTitle: { type: String, default: '', maxlength: 160 },
    seoTitleBn: { type: String, default: '', maxlength: 200 },
    seoDescription: { type: String, default: '', maxlength: 320 },
    seoDescriptionBn: { type: String, default: '', maxlength: 400 },
    scheduledAt: { type: Date, default: null, index: true },
    publishedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

postSchema.index({ title: 'text', titleBn: 'text', excerpt: 'text', excerptBn: 'text', content: 'text', contentBn: 'text' });

export const Post = createModel('Post', postSchema);
