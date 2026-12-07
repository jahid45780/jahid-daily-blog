import { z } from 'zod';

const safeHttpUrl = z
  .string()
  .max(500)
  .refine((val) => !val || val.startsWith('https://') || val.startsWith('http://') || val.startsWith('/'), {
    message: 'URL must begin with http://, https://, or /',
  });

export const updateSettingsSchema = z.object({
  siteName: z.string().min(1).max(80).optional(),
  siteNameBn: z.string().max(120).optional(),
  tagline: z.string().max(220).optional(),
  taglineBn: z.string().max(320).optional(),
  logoUrl: safeHttpUrl.optional(),
  accentColor: z.string().max(30).optional(),
  heroEyebrow: z.string().max(120).optional(),
  heroEyebrowBn: z.string().max(160).optional(),
  heroTitle: z.string().max(200).optional(),
  heroTitleBn: z.string().max(240).optional(),
  heroSubtitle: z.string().max(400).optional(),
  heroSubtitleBn: z.string().max(500).optional(),
  featuredSectionEnabled: z.boolean().optional(),
  trendingSectionEnabled: z.boolean().optional(),
  videosSectionEnabled: z.boolean().optional(),
  gallerySectionEnabled: z.boolean().optional(),
  newsletterSectionEnabled: z.boolean().optional(),
  aboutTitle: z.string().max(200).optional(),
  aboutTitleBn: z.string().max(260).optional(),
  aboutSubtitle: z.string().max(300).optional(),
  aboutSubtitleBn: z.string().max(400).optional(),
  aboutBody: z.string().max(10000).optional(),
  aboutBodyBn: z.string().max(12000).optional(),
  contactEmail: z.string().email().optional(),
  contactLocation: z.string().max(120).optional(),
  contactHours: z.string().max(120).optional(),
  contactBody: z.string().max(600).optional(),
  contactBodyBn: z.string().max(800).optional(),
  socialLinks: z
    .object({
      twitter: safeHttpUrl.optional(),
      instagram: safeHttpUrl.optional(),
      youtube: safeHttpUrl.optional(),
      github: safeHttpUrl.optional(),
      linkedin: safeHttpUrl.optional(),
    })
    .optional(),
  seoTitle: z.string().max(160).optional(),
  seoTitleBn: z.string().max(200).optional(),
  seoDescription: z.string().max(320).optional(),
  seoDescriptionBn: z.string().max(400).optional(),
  ogImageUrl: safeHttpUrl.optional(),
});

export const contactInquirySchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  subject: z.string().min(3).max(160),
  message: z.string().min(10).max(3000),
});
