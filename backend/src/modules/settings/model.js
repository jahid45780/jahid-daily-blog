import mongoose from 'mongoose';
import { createModel } from '../../config/modelFactory.js';

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    siteName: { type: String, default: 'Jahid Daily Blog', maxlength: 80 },
    siteNameBn: { type: String, default: 'জাহিদ ডেইলি ব্লগ', maxlength: 120 },
    tagline: { type: String, default: 'Discover ideas, moments, and stories worth sharing across articles, photography, and video.', maxlength: 220 },
    taglineBn: { type: String, default: 'প্রতিদিনের ভাবনা, ছবি ও ভিডিওর মাধ্যমে গল্প, অভিজ্ঞতা এবং সৃজনশীল দৃষ্টিভঙ্গি সবার সাথে ভাগ করে নেওয়ার একটি ব্যক্তিগত ব্লগ।', maxlength: 320 },
    logoUrl: { type: String, default: '/assets/aistudio/WhatsApp_Image_2026-12-03_at_8.06.42_PM_fc51984e.jpeg' },
    accentColor: { type: String, default: '#1D4ED8' },
    heroEyebrow: { type: String, default: 'WELCOME TO JAHID DAILY BLOG' },
    heroEyebrowBn: { type: String, default: 'জাহিদ ডেইলি ব্লগে স্বাগতম' },
    heroTitle: { type: String, default: 'Jahid Daily Blog' },
    heroTitleBn: { type: String, default: 'জাহিদ ডেইলি ব্লগ' },
    heroSubtitle: { type: String, default: 'Personal reflections, daily stories, photography, and short documentary videos.' },
    heroSubtitleBn: { type: String, default: 'প্রতিদিনের গল্প, নির্বাচিত আলোকচিত্র, চিন্তাশীল প্রবন্ধ এবং ছোট ডকুমেন্টারি ভিডিওর ব্যক্তিগত ঠিকানা।' },
    featuredSectionEnabled: { type: Boolean, default: true },
    trendingSectionEnabled: { type: Boolean, default: true },
    videosSectionEnabled: { type: Boolean, default: true },
    gallerySectionEnabled: { type: Boolean, default: true },
    newsletterSectionEnabled: { type: Boolean, default: true },
    aboutTitle: { type: String, default: 'A personal journal of daily stories, photography, and visual craft.' },
    aboutTitleBn: { type: String, default: 'গল্প, আলোকচিত্র এবং ভিজ্যুয়াল ভাবনার একটি ব্যক্তিগত ডায়েরি।' },
    aboutSubtitle: { type: String, default: 'Documenting thoughtful perspectives across essays, curated photo series, and documentary filmmaking.' },
    aboutSubtitleBn: { type: String, default: 'দৈনন্দিন জীবনের অভিজ্ঞতা, ভ্রমণ, প্রযুক্তি এবং সৃজনশীল কাজের গল্পগুলো পাঠকের কাছে সহজভাবে তুলে ধরার প্রয়াস।' },
    aboutBody: {
      type: String,
      default:
        'Jahid Daily Blog publishes thoughtful essays, high-resolution visual monographs, and short documentary films created to inspire curiosity and quiet reflection.\n\nFrom everyday moments to architecture, craft, and visual storytelling, every piece is curated with clarity, authenticity, and care.',
    },
    aboutBodyBn: {
      type: String,
      default:
        'জাহিদ ডেইলি ব্লগ হলো প্রতিদিনের ভাবনা, জীবনমুখী প্রবন্ধ, উচ্চ-রেজল্যুশনের ফটোগ্রাফি এবং ডকুমেন্টারি ভিডিও প্রকাশের একটি আধুনিক ব্যক্তিগত প্ল্যাটফর্ম।\n\nএখানে স্থাপত্য, ডিজাইন, প্রাত্যহিক অভিজ্ঞতা এবং ভিজ্যুয়াল গল্প বলার শিল্পকে অত্যন্ত যত্ন ও স্বচ্ছতার সাথে উপস্থাপন করা হয়।',
    },
    contactEmail: { type: String, default: 'editorial@jahiddailyblog.com' },
    contactLocation: { type: String, default: 'Dhaka, Bangladesh' },
    contactHours: { type: String, default: 'Sun–Thu, 10:00–18:00 BST' },
    contactBody: { type: String, default: 'For story ideas, photography collaborations, feedback, or inquiries, send a message anytime.' },
    contactBodyBn: { type: String, default: 'যেকোনো লেখা, ফটোগ্রাফি কোলাবরেশন, মতামত কিংবা যোগাযোগের জন্য নিচের ফর্মের মাধ্যমে বার্তা পাঠাতে পারেন।' },
    socialLinks: {
      twitter: { type: String, default: 'https://x.com' },
      instagram: { type: String, default: 'https://instagram.com' },
      youtube: { type: String, default: 'https://youtube.com' },
      github: { type: String, default: 'https://github.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
    },
    seoTitle: { type: String, default: 'Jahid Daily Blog — Stories, Photos & Documentary Videos' },
    seoTitleBn: { type: String, default: 'জাহিদ ডেইলি ব্লগ — প্রতিদিনের গল্প, ছবি ও ভিডিও' },
    seoDescription: { type: String, default: 'Jahid Daily Blog — Discover ideas, moments, and stories worth sharing across essays, curated photography galleries, and documentary videos.' },
    seoDescriptionBn: { type: String, default: 'জাহিদ ডেইলি ব্লগ — বাংলা ও ইংরেজিতে প্রতিদিনের প্রবন্ধ, আলোকচিত্র গ্যালারি এবং ডকুমেন্টারি ভিডিও দেখুন ও পড়ুন।' },
    ogImageUrl: { type: String, default: '/images/hero_3d_poster.jpg' },
  },
  { timestamps: true }
);

const contactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread' },
  },
  { timestamps: true }
);

export const WebsiteSettings = createModel('WebsiteSettings', websiteSettingsSchema);
export const ContactInquiry = createModel('ContactInquiry', contactInquirySchema);
