import { connectDB } from '../config/db.js';
import { Category } from '../modules/categories/model.js';
import { Tag } from '../modules/tags/model.js';
import { Post } from '../modules/posts/model.js';
import { Media } from '../modules/media/model.js';
import { Comment } from '../modules/comments/model.js';
import { WebsiteSettings } from '../modules/settings/model.js';

const globalForSeed = globalThis;

export const DEFAULT_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-03_at_8.06.42_PM_fc51984e.jpeg';

const SETTINGS_DEFAULTS_BN = {
  siteNameBn: 'জাহিদ ডেইলি ব্লগ',
  taglineBn:
    'প্রতিদিনের ভাবনা, ছবি ও ভিডিওর মাধ্যমে গল্প, অভিজ্ঞতা এবং সৃজনশীল দৃষ্টিভঙ্গি সবার সাথে ভাগ করে নেওয়ার একটি ব্যক্তিগত ব্লগ।',
  heroEyebrowBn: 'জাহিদ ডেইলি ব্লগে স্বাগতম',
  heroTitleBn: 'জাহিদ ডেইলি ব্লগ',
  heroSubtitleBn:
    'প্রতিদিনের গল্প, নির্বাচিত আলোকচিত্র, চিন্তাশীল প্রবন্ধ এবং ছোট ডকুমেন্টারি ভিডিওর ব্যক্তিগত ঠিকানা।',
  aboutTitleBn: 'গল্প, আলোকচিত্র এবং ভিজ্যুয়াল ভাবনার একটি ব্যক্তিগত ডায়েরি।',
  aboutSubtitleBn:
    'দৈনন্দিন জীবনের অভিজ্ঞতা, ভ্রমণ, প্রযুক্তি এবং সৃজনশীল কাজের গল্পগুলো পাঠকের কাছে সহজভাবে তুলে ধরার প্রয়াস।',
  aboutBodyBn:
    'জাহিদ ডেইলি ব্লগ হলো প্রতিদিনের ভাবনা, জীবনমুখী প্রবন্ধ, উচ্চ-রেজল্যুশনের ফটোগ্রাফি এবং ডকুমেন্টারি ভিডিও প্রকাশের একটি আধুনিক ব্যক্তিগত প্ল্যাটফর্ম।\n\nএখানে স্থাপত্য, ডিজাইন, প্রাত্যহিক অভিজ্ঞতা এবং ভিজ্যুয়াল গল্প বলার শিল্পকে অত্যন্ত যত্ন ও স্বচ্ছতার সাথে উপস্থাপন করা হয়।',
  contactBodyBn:
    'যেকোনো লেখা, ফটোগ্রাফি কোলাবরেশন, মতামত কিংবা যোগাযোগের জন্য নিচের ফর্মের মাধ্যমে বার্তা পাঠাতে পারেন।',
  seoTitleBn: 'জাহিদ ডেইলি ব্লগ — প্রতিদিনের গল্প, ছবি ও ভিডিও',
  seoDescriptionBn:
    'জাহিদ ডেইলি ব্লগ — বাংলা ও ইংরেজিতে প্রতিদিনের প্রবন্ধ, আলোকচিত্র গ্যালারি এবং ডকুমেন্টারি ভিডিও দেখুন ও পড়ুন।',
};

const SEED_CATEGORIES = [
  {
    name: 'Architecture',
    nameBn: 'স্থাপত্য ও পরিসর',
    slug: 'architecture',
    description: 'Spatial theory, daylighting studies, and civic structures.',
    descriptionBn: 'পরিসর ভাবনা, প্রাকৃতিক আলো এবং আধুনিক স্থাপত্য নকশা বিষয়ক প্রবন্ধ।',
    coverImage: '/images/hero_architecture_light.jpg',
    featured: true,
    order: 1,
  },
  {
    name: 'Industrial Design',
    nameBn: 'ইন্ডাস্ট্রিয়াল ডিজাইন',
    slug: 'industrial-design',
    description: 'Tactile hardware, workshop prototypes, and material craft.',
    descriptionBn: 'হাতে তৈরি প্রোটোটাইপ, উপাদানগত দক্ষতা এবং সৃজনশীল ডিজাইন প্রক্রিয়া।',
    coverImage: '/images/article_design_craft.jpg',
    featured: true,
    order: 2,
  },
  {
    name: 'Photography',
    nameBn: 'আলোকচিত্র',
    slug: 'photography',
    description: 'Documentary plates, silver gelatin studies, and visual essays.',
    descriptionBn: 'ডকুমেন্টারি ফটোগ্রাফি, সাদাকালো ফ্রেম এবং নির্বাচিত ভিজ্যুয়াল গল্প।',
    coverImage: '/images/photo_coastal_monolith.jpg',
    featured: true,
    order: 3,
  },
  {
    name: 'Cinema & Sound',
    nameBn: 'চলচ্চিত্র ও শব্দ',
    slug: 'cinema-sound',
    description: 'Celluloid craft, acoustic spaces, and short documentary reels.',
    descriptionBn: 'সিনেমা নির্মাণ, অ্যানালগ সাউন্ড ডিজাইন এবং স্বল্পদৈর্ঘ্য ডকুমেন্টারি।',
    coverImage: '/images/article_cinema_sound.jpg',
    featured: true,
    order: 4,
  },
];

const SEED_TAGS = [
  { name: 'Daylight', nameBn: 'দিবালোক', slug: 'daylight' },
  { name: 'Brutalism', nameBn: 'ব্রুটালিজম', slug: 'brutalism' },
  { name: 'Prototyping', nameBn: 'প্রোটোটাইপিং', slug: 'prototyping' },
  { name: '16mm Film', nameBn: '১৬মিমি ফিল্ম', slug: '16mm-film' },
  { name: 'Monochrome', nameBn: 'সাদাকালো', slug: 'monochrome' },
  { name: 'Ceramics', nameBn: 'সিরামিকস', slug: 'ceramics' },
];

const SEED_POSTS_BN = {
  'quiet-geometry-of-cast-concrete-and-morning-light': {
    titleBn: 'ঢালাই কংক্রিট ও ভোরের আলোর নীরব জ্যামিতি',
    excerptBn:
      'আধুনিক জাদুঘর ও পাবলিক স্পেসগুলোতে কীভাবে অমসৃণ কংক্রিটের দেয়াল ও স্বচ্ছ জলাধার সকালের আলোর গতিপথ পরিমাপ করে।',
    contentBn: `আধুনিক নাগরিক স্থাপত্যকে প্রায়ই কঠোর মনে করা হয়, কিন্তু নিখুঁতভাবে তৈরি কংক্রিটের ভবনগুলো আসলে সূর্যঘড়ির মতো কাজ করে। সকালের মাত্র তিন ডিগ্রি সূর্যের অবস্থানের পরিবর্তনে একটি সোজা করিডোর আলো-ছায়ার মৃদু ক্যানভাসে পরিণত হয়।\n\n## বায়ুমণ্ডলীয় গভীরতার নকশা\n\nযখন কাঠের শাটারিং কংক্রিটের গায়ে সূক্ষ্ম অনুভূমিক ছাপ রেখে যায়, তখন দেয়ালটি কেবল শিল্পপণ্য না থেকে প্রাকৃতিক চুনাপাথরের মতো আলো শোষণ করতে শুরু করে। উঠোনের অগভীর জলাশয়ে প্রতিফলিত আকাশের আলো ছায়াচ্ছন্ন ছাদে শীতল উজ্জ্বলতা ছড়ায়।\n\n> সুপরিকল্পিত একটি কক্ষে আলো কখনো স্থির থাকে না; এটি ভর, প্রতিফলন ও সময়ের এক নিরবচ্ছিন্ন সংলাপ হয়ে ধরা দেয়।\n\n### জনপরিসরে উপাদানের সংযম\n\nবোর্ড-ফর্মড কংক্রিট, ব্রাশড ব্রোঞ্জ এবং অপ্রক্রিয়াজাত কাঠের বেঞ্চের সংযত ব্যবহার দর্শনার্থীদের মনে প্রশান্তি জাগায়। জলাধারের মৃদু শব্দ শহরের কোলাহল ঢেকে দিয়ে চলাচলের এক স্বাভাবিক ছন্দ তৈরি করে।`,
    seoTitleBn: 'ঢালাই কংক্রিট ও ভোরের আলোর নীরব জ্যামিতি — জাহিদ ডেইলি ব্লগ',
    seoDescriptionBn:
      'আধুনিক স্থাপত্যে কংক্রিট ও প্রাকৃতিক আলোর ব্যবহার নিয়ে একটি বিশ্লেষণধর্মী প্রবন্ধ।',
  },
  'hand-carved-ash-prototypes-physical-sketching': {
    titleBn: 'হাতে খোদাই করা কাঠের প্রোটোটাইপ ও শারীরিক স্কেচিংয়ের প্রত্যাবর্তন',
    excerptBn:
      'একটি ইন্ডাস্ট্রিয়াল ডিজাইন স্টুডিওর ভেতরের গল্প, যেখানে থ্রিডি মডেলের আগে পিতলের ক্যালিপার ও কাঠের মডেল দিয়েই শুরু হয় কাজ।',
    contentBn: `কম্পিউটারে একটি ডিজাইন চূড়ান্ত করার আগে প্রতিটি বস্তুকে মানুষের হাতের স্পর্শের পরীক্ষায় উত্তীর্ণ হতে হয়। আধুনিক বহু ডিজাইন স্টুডিওতে ডিজাইনাররা প্রথম সপ্তাহেই কাঠ খোদাই করে বাস্তব মডেল তৈরি করেন।\n\n## স্পর্শের অনুভূতি কেন সিমুলেট করা যায় না\n\nডিজিটাল পর্দা অনেক সময় বস্তুর ভারসাম্য ও খাঁজগুলোর সূক্ষ্মতা আড়াল করে ফেলে। এক বিকেলে হাতে পাঁচটি ভিন্ন হ্যান্ডেল খোদাই করলে ডিজাইনার সরাসরি অনুভব করতে পারেন কোন আকারটি হাতে সবচেয়ে স্বস্তিদায়ক।\n\n### বেঞ্চ নোট থেকে চূড়ান্ত উৎপাদনে\n\nকাঠের ওপর পেন্সিলে আঁকা মাপজোখ ও ক্যালিপারের হিসাব সরাসরি সংযুক্ত করে বাস্তব স্টুডিও ও ডিজিটাল নকশাকে।`,
    seoTitleBn: 'হাতে খোদাই করা কাঠের প্রোটোটাইপ ও ডিজাইন প্রক্রিয়া — জাহিদ ডেইলি ব্লগ',
    seoDescriptionBn:
      'কেন আধুনিক ইন্ডাস্ট্রিয়াল ডিজাইনাররা এখনো কাঠের মডেল ও কাগজের স্কেচবুক দিয়ে কাজ শুরু করেন।',
  },
  'editing-documentary-sound-on-16mm': {
    titleBn: 'টেপ, স্প্রকেট ও রুম টোন: ১৬মিমি ফিল্মে ডকুমেন্টারি শব্দের সম্পাদনা',
    excerptBn:
      'অ্যানালগ সাউন্ডস্টেজের ভেতরকার গল্প, যেখানে যান্ত্রিক ট্রান্সপোর্ট ও কনসোল ফেডার চলচ্চিত্রের গতি নির্ধারণ করে।',
    contentBn: `ডিজিটাল টাইমলাইনে অসীম পরিবর্তনের সুযোগ থাকলেও অনেক ডকুমেন্টারি সম্পাদক মনে করেন ফিজিক্যাল টেপ ও অ্যানালগ কনসোলে কাজ করলে গল্পের শৃঙ্খলা আরও শাণিত হয়।\n\n## ওয়েবফর্ম না দেখে কেবল কানে শোনা\n\nদৃশ্যমান অডিও গ্রাফের দিকে না তাকিয়ে কেবল কানে শুনে সম্পাদনা করলে নিশ্বাসের বিরতি, দূরবর্তী পায়ের শব্দ এবং কক্ষের নীরবতাই দৃশ্যের ছন্দ ঠিক করে দেয়। দুই সেকেন্ডের নীরবতাও কখনো কখনো আবহসংগীতের চেয়ে বেশি শক্তিশালী হয়ে ওঠে।`,
    seoTitleBn: '১৬মিমি ফিল্মে ডকুমেন্টারি শব্দের সম্পাদনা — জাহিদ ডেইলি ব্লগ',
    seoDescriptionBn: 'অ্যানালগ সাউন্ডস্টেজ ও ডকুমেন্টারি ফিল্ম সম্পাদনার শিল্প।',
  },
  'north-atlantic-sea-stacks-first-light': {
    titleBn: 'ভোরের প্রথম আলোয় উত্তর আটলান্টিকের সমুদ্রস্তম্ভ',
    excerptBn:
      'কালো আগ্নেয়গিরির সৈকতে সূর্যোদয়ের আগে চার সেকেন্ডের লং-এক্সপোজারে তোলা সাদাকালো আলোকচিত্র সিরিজ।',
    contentBn: `ভাটার ঠিক পরপরই মিডিয়াম-ফরম্যাট মনোক্রোম ফিল্মে ধারণ করা এই আলোকচিত্র সিরিজে উত্তর আটলান্টিকের উত্তাল ঢেউয়ের মাঝে দাঁড়িয়ে থাকা ব্যাসল্ট শিলাস্তম্ভগুলো ফুটে উঠেছে। দীর্ঘ এক্সপোজার সমুদ্রের ফেনাকে নরম কুয়াশায় রূপান্তরিত করেছে।`,
    seoTitleBn: 'ভোরের আলোয় উত্তর আটলান্টিকের সমুদ্রস্তম্ভ — জাহিদ ডেইলি ব্লগ',
    seoDescriptionBn: 'সমুদ্রতীরবর্তী আগ্নেয় শিলা ও কুয়াশার সাদাকালো আলোকচিত্র সংগ্রহ।',
  },
  'glasshouse-herbarium-ironwork-botanical-symmetry': {
    titleBn: 'গ্লাসহাউস হার্বেরিয়াম: লোহার কারুকাজ ও উদ্ভিদ জগতের প্রতিসাম্য',
    excerptBn:
      'উনিশ শতকের কাস্ট-আয়রন গম্বুজ ও গ্রীষ্মমণ্ডলীয় পাম গাছের ছায়া নিয়ে একটি নির্বাচিত ফটো গ্যালারি।',
    contentBn: `উনিশ শতকের বোটানিক্যাল গ্লাসহাউসগুলো প্রকৌশলবিদ্যা ও উদ্ভিদবিজ্ঞানের এক অনন্য মেলবন্ধন। সরু লোহার খিলানের নিচে বাঁকানো কাচের ভেতর দিয়ে ছড়িয়ে পড়া নরম আলোয় ফার্ন ও পাম গাছগুলো যেন জীবন্ত ভাস্কর্য।`,
    seoTitleBn: 'গ্লাসহাউস হার্বেরিয়াম ফটো গ্যালারি — জাহিদ ডেইলি ব্লগ',
    seoDescriptionBn: 'ঐতিহাসিক গ্লাসহাউস ও উদ্ভিদবিদ্যার প্রতিসাম্য নিয়ে নির্বাচিত আলোকচিত্র।',
  },
  'clay-and-kiln-stoneware-atelier-film': {
    titleBn: 'মাটি ও ভাটি: একটি স্টোনওয়্যার মৃৎশিল্প স্টুডিওতে পাঁচ ঘণ্টা',
    excerptBn:
      'কুমোরের চাকা, কাঁচা মাটির প্রস্তুতি এবং বিকেলের জানালা গলে আসা আলো নিয়ে একটি স্বল্পদৈর্ঘ্য ডকুমেন্টারি।',
    contentBn: `পুরনো ইটের কারখানায় গড়ে ওঠা এই স্টুডিওতে একজন মৃৎশিল্পীর কাজ, পাত্র গড়া এবং রোদে শুকানোর ধীর প্রক্রিয়াটি এই ভিডিওতে ধারণ করা হয়েছে। বিকেলের মিষ্টি রোদে মাটির সূক্ষ্ম ধূলিকণা ও কাঠের তাকে সাজানো হাঁড়ি-পাতিল এক অন্যরকম আবহ তৈরি করে।`,
    seoTitleBn: 'মাটি ও ভাটি ডকুমেন্টারি ভিডিও — জাহিদ ডেইলি ব্লগ',
    seoDescriptionBn: 'স্টোনওয়্যার মৃৎশিল্প স্টুডিওর কাজ নিয়ে তৈরি একটি ডকুমেন্টারি রিল।',
  },
  'inside-analog-mixing-desk-visual-study': {
    titleBn: 'অ্যানালগ মিক্সিং ডেস্কের ভেতরে: একটি ভিজ্যুয়াল স্টাডি',
    excerptBn:
      'ভিইউ মিটার, টেপ রিল এবং অপটিক্যাল প্রজেকশন সিঙ্ক্রোনাইজেশনের ওপর একটি সংক্ষিপ্ত প্রামাণ্যচিত্র।',
    contentBn: `১৬মিমি আর্কাইভাল প্রিন্ট পুনরুদ্ধারকারী স্বাধীন সাউন্ড ডিজাইনারদের সাথে ধারণ করা এই ভিজ্যুয়াল স্টাডিতে যান্ত্রিক ট্রান্সপোর্ট কন্ট্রোল ও অ্যানালগ মিটারের সূক্ষ্ম ছন্দ তুলে ধরা হয়েছে।`,
    seoTitleBn: 'অ্যানালগ মিক্সিং ডেস্ক ভিজ্যুয়াল স্টাডি — জাহিদ ডেইলি ব্লগ',
    seoDescriptionBn: 'অ্যানালগ সাউন্ড মিক্সিং ও ফিল্ম প্রজেকশনের ওপর স্বল্পদৈর্ঘ্য ভিডিও।',
  },
};

const SEED_MEDIA_BN = {
  'seed-hero-architecture': {
    titleBn: 'ব্রুটালিস্ট উঠোন ও প্রতিফলিত জলাধার',
    captionBn: 'বোর্ড-ফর্মড কংক্রিটের দেয়াল বেয়ে নেমে আসা ভোরের আলো।',
    altTextBn: 'জলাধারসহ ব্রুটালিস্ট কংক্রিটের উঠোন',
  },
  'seed-design-craft': {
    titleBn: 'ইন্ডাস্ট্রিয়াল ডিজাইন ওয়ার্কবেঞ্চ প্রোটোটাইপ',
    captionBn: 'পিতলের ক্যালিপার ও স্টুডিও স্কেচবুকের পাশে হাতে খোদাই করা কাঠের মডেল।',
    altTextBn: 'ডিজাইনারের স্টুডিও ওয়ার্কবেঞ্চ',
  },
  'seed-coastal-monolith': {
    titleBn: 'উত্তর আটলান্টিকের ব্যাসল্ট সমুদ্রস্তম্ভ',
    captionBn: 'আগ্নেয় সৈকতের তীরে দীর্ঘ এক্সপোজারে তোলা সাদাকালো আলোকচিত্র।',
    altTextBn: 'কুয়াশার ভেতর সাদাকালো সমুদ্রস্তম্ভ',
  },
  'seed-botanical-glasshouse': {
    titleBn: 'ভিক্টোরিয়ান বোটানিক্যাল গ্লাসহাউস',
    captionBn: 'কাস্ট-আয়রন খিলানের নিচে সাজানো পাম গাছের সারি।',
    altTextBn: 'ঐতিহাসিক গ্লাসহাউসের অভ্যন্তরীণ দৃশ্য',
  },
  'seed-ceramicist-reel': {
    titleBn: 'মাটি ও ভাটি — স্টোনওয়্যার অ্যাটেলিয়ার রিল',
    captionBn: 'বিকেলের প্রাকৃতিক আলোয় মৃৎশিল্পীর চাকার কাজের ডকুমেন্টারি রিল।',
    altTextBn: 'মৃৎশিল্প স্টুডিওর ডকুমেন্টারি দৃশ্য',
  },
  'seed-soundstage-reel': {
    titleBn: 'অ্যানালগ সাউন্ডস্টেজ স্টাডি',
    captionBn: '১৬মিমি মভিওলা সিঙ্ক এবং অ্যানালগ কনসোল মিক্সিং স্টাডি।',
    altTextBn: 'অ্যানালগ ফিল্ম এডিটিং ও সাউন্ড স্টুডিও',
  },
};

export async function ensureSeeded() {
  if (globalForSeed.__meridianSeedDone) return;
  await connectDB();

  const existingSettings = await WebsiteSettings.findOne({ key: 'default' });
  if (!existingSettings) {
    await WebsiteSettings.create({
      key: 'default',
      logoUrl: DEFAULT_LOGO_URL,
      ...SETTINGS_DEFAULTS_BN,
    });
  } else {
    const settingsPatch = {};
    if (existingSettings.siteName === 'Meridian') {
      settingsPatch.siteName = 'Jahid Daily Blog';
      settingsPatch.tagline =
        'Discover ideas, moments, and stories worth sharing across articles, photography, and video.';
      settingsPatch.heroEyebrow = 'WELCOME TO JAHID DAILY BLOG';
      settingsPatch.heroTitle = 'Jahid Daily Blog';
      settingsPatch.heroSubtitle =
        'Personal reflections, daily stories, photography, and short documentary videos.';
      settingsPatch.aboutBody =
        'Jahid Daily Blog publishes thoughtful essays, high-resolution visual monographs, and short documentary films created to inspire curiosity and quiet reflection.\n\nFrom everyday moments to architecture, craft, and visual storytelling, every piece is curated with clarity, authenticity, and care.';
      settingsPatch.contactEmail = 'editorial@jahiddailyblog.com';
      settingsPatch.seoTitle = 'Jahid Daily Blog — Stories, Photos & Documentary Videos';
      settingsPatch.seoDescription =
        'Jahid Daily Blog — Discover ideas, moments, and stories worth sharing across essays, curated photography galleries, and documentary videos.';
      settingsPatch.ogImageUrl = '/images/hero_3d_poster.jpg';
    }
    if (!existingSettings.logoUrl) {
      settingsPatch.logoUrl = DEFAULT_LOGO_URL;
    }
    if (existingSettings.heroTitle === 'Stories. Photos. Videos.') {
      settingsPatch.heroTitle = 'Jahid Daily Blog';
    }
    for (const [k, v] of Object.entries(SETTINGS_DEFAULTS_BN)) {
      if (!existingSettings[k]) {
        settingsPatch[k] = v;
      }
    }
    if (Object.keys(settingsPatch).length > 0) {
      await WebsiteSettings.findByIdAndUpdate(existingSettings._id, { $set: settingsPatch });
    }
  }

  const [catCount, postCount] = await Promise.all([
    Category.countDocuments({}),
    Post.countDocuments({}),
  ]);

  if (catCount > 0 || postCount > 0) {
    const [existingCats, existingTags, existingPosts, existingMedia] = await Promise.all([
      Category.find({}),
      Tag.find({}),
      Post.find({}),
      Media.find({}),
    ]);

    const catLookup = Object.fromEntries(SEED_CATEGORIES.map((c) => [c.slug, c]));
    for (const c of existingCats) {
      const seedCat = catLookup[c.slug];
      if (seedCat && (!c.nameBn || !c.descriptionBn)) {
        await Category.findByIdAndUpdate(c._id, {
          $set: {
            nameBn: c.nameBn || seedCat.nameBn,
            descriptionBn: c.descriptionBn || seedCat.descriptionBn,
          },
        });
      }
    }

    const tagLookup = Object.fromEntries(SEED_TAGS.map((t) => [t.slug, t]));
    for (const t of existingTags) {
      const seedTag = tagLookup[t.slug];
      if (seedTag && !t.nameBn) {
        await Tag.findByIdAndUpdate(t._id, { $set: { nameBn: seedTag.nameBn } });
      }
    }

    for (const p of existingPosts) {
      const updates = {};
      if (p.authorName === 'Meridian Film Unit') {
        updates.authorName = 'Jahid Daily Blog Film Unit';
      }
      if (typeof p.seoTitle === 'string' && p.seoTitle.includes('— Meridian')) {
        updates.seoTitle = p.seoTitle.replace('— Meridian', '— Jahid Daily Blog');
      }
      const bnData = SEED_POSTS_BN[p.slug];
      if (bnData) {
        if (!p.titleBn) updates.titleBn = bnData.titleBn;
        if (!p.excerptBn) updates.excerptBn = bnData.excerptBn;
        if (!p.contentBn) updates.contentBn = bnData.contentBn;
        if (!p.seoTitleBn) updates.seoTitleBn = bnData.seoTitleBn;
        if (!p.seoDescriptionBn) updates.seoDescriptionBn = bnData.seoDescriptionBn;
      }
      if (Object.keys(updates).length > 0) {
        await Post.findByIdAndUpdate(p._id, { $set: updates });
      }
    }

    for (const m of existingMedia) {
      const bnMedia = SEED_MEDIA_BN[m.publicId];
      if (bnMedia && (!m.titleBn || !m.captionBn || !m.altTextBn)) {
        await Media.findByIdAndUpdate(m._id, {
          $set: {
            titleBn: m.titleBn || bnMedia.titleBn,
            captionBn: m.captionBn || bnMedia.captionBn,
            altTextBn: m.altTextBn || bnMedia.altTextBn,
          },
        });
      }
    }

    globalForSeed.__meridianSeedDone = true;
    return;
  }

  const categories = await Category.create(SEED_CATEGORIES);
  const tags = await Tag.create(SEED_TAGS);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c._id]));
  const tagMap = Object.fromEntries(tags.map((t) => [t.slug, t._id]));

  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 86400000).toISOString();

  const posts = await Post.create([
    {
      title: 'The Quiet Geometry of Cast Concrete and Morning Light',
      ...SEED_POSTS_BN['quiet-geometry-of-cast-concrete-and-morning-light'],
      slug: 'quiet-geometry-of-cast-concrete-and-morning-light',
      excerpt: 'How contemporary museum pavilions use unpolished concrete walls and shallow reflection pools to measure the passage of daylight.',
      content: `Modernist civic architecture is often misread as austere, yet the finest poured-concrete buildings behave like sundials. Across a single morning, a three-degree shift in solar altitude transforms a rigid corridor into a softly graded study in shadow.\n\n## Designing for Atmospheric Depth\n\nWhen formwork boards leave faint horizontal grain across cured concrete, the wall stops reading as an industrial surface and begins absorbing light the way limestone or travertine does. Architects working with shallow courtyard pools amplify this effect by bouncing cool sky illumination onto shaded soffits.\n\n> Daylight is never static in a well-proportioned room; it arrives as an ongoing conversation between mass, reflection, and time.\n\n### Material Restraint in Public Spaces\n\nBy limiting the palette to board-formed concrete, brushed bronze hardware, and untreated timber seating, visitors experience spatial calm before noticing individual details. Acoustic stillness follows visual stillness: water courts absorb ambient city noise while guiding circulation naturally around the perimeter.`,
      type: 'article',
      status: 'published',
      featured: true,
      trending: true,
      coverImage: '/images/hero_architecture_light.jpg',
      category: catMap['architecture'],
      tags: [tagMap['daylight'], tagMap['brutalism']],
      authorName: 'Jahid Hasan',
      readingTime: 6,
      views: 1840,
      likesCount: 94,
      bookmarksCount: 41,
      commentsCount: 2,
      seoTitle: 'The Quiet Geometry of Cast Concrete and Morning Light — Jahid Daily Blog',
      seoDescription: 'How contemporary museum pavilions use unpolished concrete and reflection pools to measure daylight.',
      publishedAt: daysAgo(1),
    },
    {
      title: 'Hand-Carved Ash Prototypes and the Return to Physical Sketching',
      ...SEED_POSTS_BN['hand-carved-ash-prototypes-physical-sketching'],
      slug: 'hand-carved-ash-prototypes-physical-sketching',
      excerpt: 'Inside an industrial design studio where brass calipers, graphite notebooks, and wooden grip studies precede every CAD model.',
      content: `Before a millimeter of resin is printed or a parametric spline is locked, an object has to pass the test of the human palm. In workshops from Basel to Kyoto, industrial designers are returning to carved ash and basswood blanks during the first week of concept development.\n\n## Why Tactile Scale Cannot Be Simulated\n\nA screen flattens radius transitions and conceals center-of-gravity imbalances. Carving five incremental handle variations in a single afternoon allows a designer to feel subtle ridges under the thumb long before committing to tooling.\n\n### From Bench Notes to Production\n\nCalipers bridge the physical bench and digital surfacing: measurements marked directly in pencil along wooden grain are digitized only after the silhouette feels inevitable in hand.`,
      type: 'article',
      status: 'published',
      featured: true,
      trending: true,
      coverImage: '/images/article_design_craft.jpg',
      galleryImages: [
        {
          url: '/images/article_design_craft.jpg',
          caption: 'Ash grip iterations laid beside hand-annotated ergonomic sketches.',
          captionBn: 'হাতে লেখা স্কেচের পাশে সাজানো কাঠের গ্রিপ মডেল।',
          alt: 'Industrial design workbench with carved wooden prototypes',
          altBn: 'কাঠের প্রোটোটাইপসহ ইন্ডাস্ট্রিয়াল ডিজাইন ওয়ার্কবেঞ্চ',
        },
        {
          url: '/images/hero_architecture_light.jpg',
          caption: 'Proportional studies informed by architectural daylight ratios.',
          captionBn: 'স্থাপত্যের আলো-ছায়ার অনুপাতে অনুপ্রাণিত মডেল স্টাডি।',
          alt: 'Minimalist concrete courtyard study',
          altBn: 'কংক্রিটের উঠোনের স্থাপত্য দৃশ্য',
        },
      ],
      category: catMap['industrial-design'],
      tags: [tagMap['prototyping']],
      authorName: 'Henrik Sato',
      readingTime: 5,
      views: 1290,
      likesCount: 68,
      bookmarksCount: 29,
      commentsCount: 1,
      seoTitle: 'Hand-Carved Ash Prototypes & Physical Sketching — Jahid Daily Blog',
      seoDescription: 'Why industrial designers still begin with wooden blanks, brass calipers, and paper notebooks.',
      publishedAt: daysAgo(3),
    },
    {
      title: 'Tape, Sprockets, and Room Tone: Editing Documentary Sound on 16mm',
      ...SEED_POSTS_BN['editing-documentary-sound-on-16mm'],
      slug: 'editing-documentary-sound-on-16mm',
      excerpt: 'A look inside an analog soundstage where mechanical Moviola transport and discrete console faders shape cinema pacing.',
      content: `Digital timelines allow infinite undos, yet many documentary editors report that working with physical splices and analog console faders sharpens narrative discipline.\n\n## Listening Without a Waveform\n\nWhen an editor cuts solely by ear—without staring at visual amplitude spikes—room tone, breath pauses, and distant footsteps dictate where a scene should end. A two-second silence on an optical track often carries more weight than an orchestral swell.`,
      type: 'article',
      status: 'published',
      featured: false,
      trending: true,
      coverImage: '/images/article_cinema_sound.jpg',
      category: catMap['cinema-sound'],
      tags: [tagMap['16mm-film']],
      authorName: 'Tomasz Kowalski',
      readingTime: 4,
      views: 960,
      likesCount: 51,
      bookmarksCount: 18,
      commentsCount: 0,
      publishedAt: daysAgo(5),
    },
    {
      title: 'North Atlantic Sea Stacks at First Light',
      ...SEED_POSTS_BN['north-atlantic-sea-stacks-first-light'],
      slug: 'north-atlantic-sea-stacks-first-light',
      excerpt: 'Silver-gelatin coastal exposures made with a four-second shutter before sunrise along black volcanic beaches.',
      content: `Captured on medium-format monochrome film just after low tide, this series isolates volcanic basalt pillars against slow-moving Atlantic surf. Long exposures render breaking foam as quiet mist while preserving razor-sharp geological strata.`,
      type: 'photo',
      status: 'published',
      featured: true,
      trending: false,
      coverImage: '/images/photo_coastal_monolith.jpg',
      galleryImages: [
        {
          url: '/images/photo_coastal_monolith.jpg',
          caption: 'Plate I — Basalt stacks at 05:18 GMT, 4s exposure at f/11.',
          captionBn: 'প্লেট ১ — ভোর ০৫:১৮ মিনিটে তোলা ব্যাসল্ট শিলাস্তম্ভ।',
          alt: 'Black and white photograph of basalt sea stacks in mist',
          altBn: 'কুয়াশার ভেতর সাদাকালো ব্যাসল্ট সমুদ্রস্তম্ভ',
        },
      ],
      category: catMap['photography'],
      tags: [tagMap['monochrome']],
      authorName: 'Maren Solberg',
      readingTime: 2,
      views: 1120,
      likesCount: 83,
      bookmarksCount: 37,
      commentsCount: 0,
      publishedAt: daysAgo(6),
    },
    {
      title: 'Glasshouse Herbarium: Ironwork & Botanical Symmetry',
      ...SEED_POSTS_BN['glasshouse-herbarium-ironwork-botanical-symmetry'],
      slug: 'glasshouse-herbarium-ironwork-botanical-symmetry',
      excerpt: 'A curated photographic gallery examining nineteenth-century cast-iron conservatory domes and tropical palm silhouettes.',
      content: `Nineteenth-century botanical conservatories paired structural engineering with living taxonomy. Slender cast-iron ribs support expansive curved glazing, bathing ferns and cycads in diffused northern hemisphere light.`,
      type: 'gallery',
      status: 'published',
      featured: false,
      trending: true,
      coverImage: '/images/photo_botanical_glasshouse.jpg',
      galleryImages: [
        {
          url: '/images/photo_botanical_glasshouse.jpg',
          caption: 'Central palm rotunda beneath arched ironwork trusses.',
          captionBn: 'লোহার খিলানের নিচে অবস্থিত পাম গাছের কেন্দ্রীয় কক্ষ।',
          alt: 'Interior of a historic glasshouse conservatory with palms',
          altBn: 'পাম গাছসহ ঐতিহাসিক গ্লাসহাউসের অভ্যন্তর',
        },
        {
          url: '/images/photo_coastal_monolith.jpg',
          caption: 'Monochrome atmospheric companion plate from the coastal archive.',
          captionBn: 'উপকূলীয় আর্কাইভ থেকে নেওয়া সাদাকালো আলোকচিত্র।',
          alt: 'Monochrome basalt sea stacks',
          altBn: 'সাদাকালো সমুদ্রস্তম্ভ',
        },
        {
          url: '/images/hero_architecture_light.jpg',
          caption: 'Structural shadow study at solar noon.',
          captionBn: 'দুপুরের রোদে স্থাপত্যিক ছায়ার অধ্যয়ন।',
          alt: 'Concrete architectural courtyard',
          altBn: 'কংক্রিটের উঠোন',
        },
      ],
      category: catMap['photography'],
      tags: [tagMap['daylight']],
      authorName: 'Elena Vance',
      readingTime: 3,
      views: 845,
      likesCount: 62,
      bookmarksCount: 24,
      commentsCount: 0,
      publishedAt: daysAgo(8),
    },
    {
      title: 'Clay & Kiln: Five Hours in a Stoneware Atelier',
      ...SEED_POSTS_BN['clay-and-kiln-stoneware-atelier-film'],
      slug: 'clay-and-kiln-stoneware-atelier-film',
      excerpt: 'A short documentary reel observing hand-thrown stoneware vessels, raw clay preparation, and afternoon window light.',
      content: `Filmed in a converted brick foundry, this visual study follows a ceramicist through centering, trimming, and slow shelf-drying cycles. Natural afternoon sun illuminates airborne clay dust as stoneware jars line timber racks awaiting bisque firing.`,
      type: 'video',
      status: 'published',
      featured: true,
      trending: true,
      coverImage: '/images/video_studio_documentary.jpg',
      videoUrl: '/media/ceramicist_atelier_reel.mp4',
      videoThumbnail: '/images/video_studio_documentary.jpg',
      videoDuration: '04:12',
      category: catMap['cinema-sound'],
      tags: [tagMap['ceramics'], tagMap['daylight']],
      authorName: 'Jahid Daily Blog Film Unit',
      readingTime: 2,
      views: 1510,
      likesCount: 112,
      bookmarksCount: 49,
      commentsCount: 1,
      publishedAt: daysAgo(2),
    },
    {
      title: 'Inside the Analog Mixing Desk: A Visual Study',
      ...SEED_POSTS_BN['inside-analog-mixing-desk-visual-study'],
      slug: 'inside-analog-mixing-desk-visual-study',
      excerpt: 'Short film portrait documenting tactile VU meters, tape reels, and optical projection synchronization.',
      content: `Recorded alongside independent sound designers restoring archival 16mm workprints, this study captures the choreography of mechanical transport controls and calibrated analog meters.`,
      type: 'video',
      status: 'published',
      featured: false,
      trending: false,
      coverImage: '/images/article_cinema_sound.jpg',
      videoUrl: '/media/analog_soundstage_study.mp4',
      videoThumbnail: '/images/article_cinema_sound.jpg',
      videoDuration: '03:45',
      category: catMap['cinema-sound'],
      tags: [tagMap['16mm-film']],
      authorName: 'Tomasz Kowalski',
      readingTime: 2,
      views: 740,
      likesCount: 44,
      bookmarksCount: 15,
      commentsCount: 0,
      publishedAt: daysAgo(9),
    },
  ]);

  await Media.create([
    {
      title: 'Brutalist Courtyard & Reflecting Pool',
      ...SEED_MEDIA_BN['seed-hero-architecture'],
      caption: 'Morning light sweeping across board-formed concrete walls.',
      altText: 'Brutalist concrete courtyard with reflecting pool',
      type: 'image',
      url: '/images/hero_architecture_light.jpg',
      thumbnailUrl: '/images/hero_architecture_light.jpg',
      publicId: 'seed-hero-architecture',
      provider: 'local',
      mimeType: 'image/jpeg',
      category: catMap['architecture'],
      tags: [tagMap['daylight'], tagMap['brutalism']],
      featured: true,
    },
    {
      title: 'Industrial Design Workbench Prototypes',
      ...SEED_MEDIA_BN['seed-design-craft'],
      caption: 'Carved ash prototypes alongside brass calipers and studio sketchbook.',
      altText: 'Industrial designer studio workbench',
      type: 'image',
      url: '/images/article_design_craft.jpg',
      thumbnailUrl: '/images/article_design_craft.jpg',
      publicId: 'seed-design-craft',
      provider: 'local',
      mimeType: 'image/jpeg',
      category: catMap['industrial-design'],
      tags: [tagMap['prototyping']],
      featured: true,
    },
    {
      title: 'North Atlantic Basalt Sea Stacks',
      ...SEED_MEDIA_BN['seed-coastal-monolith'],
      caption: 'Long-exposure silver-gelatin study along volcanic shoreline.',
      altText: 'Monochrome basalt sea stacks in mist',
      type: 'image',
      url: '/images/photo_coastal_monolith.jpg',
      thumbnailUrl: '/images/photo_coastal_monolith.jpg',
      publicId: 'seed-coastal-monolith',
      provider: 'local',
      mimeType: 'image/jpeg',
      category: catMap['photography'],
      tags: [tagMap['monochrome']],
      featured: true,
    },
    {
      title: 'Victorian Botanical Glasshouse',
      ...SEED_MEDIA_BN['seed-botanical-glasshouse'],
      caption: 'Cast-iron conservatory canopy above sculpted palms.',
      altText: 'Botanical glasshouse interior with iron arches',
      type: 'image',
      url: '/images/photo_botanical_glasshouse.jpg',
      thumbnailUrl: '/images/photo_botanical_glasshouse.jpg',
      publicId: 'seed-botanical-glasshouse',
      provider: 'local',
      mimeType: 'image/jpeg',
      category: catMap['photography'],
      tags: [tagMap['daylight']],
      featured: true,
    },
    {
      title: 'Clay & Kiln — Stoneware Atelier Reel',
      ...SEED_MEDIA_BN['seed-ceramicist-reel'],
      caption: 'Documentary short observing wheel-thrown stoneware in natural afternoon sun.',
      altText: 'Ceramicist studio documentary still',
      type: 'video',
      url: '/media/ceramicist_atelier_reel.mp4',
      thumbnailUrl: '/images/video_studio_documentary.jpg',
      publicId: 'seed-ceramicist-reel',
      provider: 'local',
      mimeType: 'video/mp4',
      duration: 252,
      category: catMap['cinema-sound'],
      tags: [tagMap['ceramics']],
      featured: true,
    },
    {
      title: 'Analog Soundstage Study',
      ...SEED_MEDIA_BN['seed-soundstage-reel'],
      caption: '16mm Moviola sync and analog console mixing study.',
      altText: 'Analog film editing and sound mixing studio',
      type: 'video',
      url: '/media/analog_soundstage_study.mp4',
      thumbnailUrl: '/images/article_cinema_sound.jpg',
      publicId: 'seed-soundstage-reel',
      provider: 'local',
      mimeType: 'video/mp4',
      duration: 225,
      category: catMap['cinema-sound'],
      tags: [tagMap['16mm-film']],
      featured: false,
    },
  ]);

  await Comment.create([
    {
      post: posts[0]._id,
      authorName: 'Julian Mercer',
      authorEmail: 'julian@example.org',
      body: 'The observation about board-formed concrete behaving like limestone under grazing light rings completely true.',
      status: 'approved',
    },
    {
      post: posts[0]._id,
      authorName: 'Nadia Al-Mansoor',
      authorEmail: 'nadia@example.org',
      body: 'Would love to see a follow-up photographic plate series covering acoustic timber baffles in civic libraries.',
      status: 'approved',
    },
    {
      post: posts[1]._id,
      authorName: 'Devon Park',
      authorEmail: 'devon@example.org',
      body: 'Carving foam or ash early saves weeks of back-and-forth surfacing later.',
      status: 'approved',
    },
    {
      post: posts[5]._id,
      authorName: 'Sora Takahashi',
      authorEmail: 'sora@example.org',
      body: 'The framing inside the brick foundry window light is extraordinary.',
      status: 'approved',
    },
  ]);

  globalForSeed.__meridianSeedDone = true;
}
