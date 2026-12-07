'use client';

import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setLanguage, toggleLanguage } from '../store/slices/uiSlice.js';

export const DEFAULT_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-03_at_8.06.42_PM_fc51984e.jpeg';

export const translations = {
  bn: {
    brandName: 'জাহিদ ডেইলি ব্লগ',
    brandSubtitle: 'ব্যক্তিগত জার্নাল ও মিডিয়া প্ল্যাটফর্ম',
    navArticles: 'প্রবন্ধ',
    navPhotos: 'আলোকচিত্র',
    navVideos: 'ভিডিও',
    navAbout: 'পরিচিতি',
    navContact: 'যোগাযোগ',
    navSearch: 'আর্কাইভ খুঁজুন',
    navSaved: 'সংরক্ষিত লাইব্রেরি',
    navSavedShort: 'সংরক্ষিত',
    navStudio: 'স্টুডিও',
    navOpenStudio: 'স্টুডিও খুলুন',
    navEditorialStudio: 'এডিটোরিয়াল স্টুডিও',
    navMenu: 'মেনু খুলুন',
    appearance: 'থিম',
    languageLabel: 'ভাষা',
    lightMode: 'লাইট',
    darkMode: 'ডার্ক',
    switchToLight: 'লাইট মোড চালু করুন',
    switchToDark: 'ডার্ক মোড চালু করুন',

    // Hero
    heroEyebrowDefault: 'জাহিদ ডেইলি ব্লগে স্বাগতম',
    heroTitleDefault: 'জাহিদ ডেইলি ব্লগ',
    heroSubtitleDefault:
      'প্রতিদিনের গল্প, নির্বাচিত আলোকচিত্র, চিন্তাশীল প্রবন্ধ এবং ছোট ডকুমেন্টারি ভিডিওর ব্যক্তিগত ঠিকানা।',
    heroPrimaryCta: 'ব্লগ দেখুন',
    heroSecondaryCta: 'ভিডিও দেখুন',

    // Home sections
    featuredBadge: 'নির্বাচিত প্রকাশনা',
    featuredTitle: 'নির্বাচিত গল্পসমূহ',
    viewAllArticles: 'সব প্রবন্ধ দেখুন',
    trendingBadge: 'পাঠকের পছন্দ',
    trendingTitle: 'জনপ্রিয় লেখা',
    recentBadge: 'সদ্য প্রকাশিত',
    recentTitle: 'সাম্প্রতিক পোস্ট',
    latestBadge: 'আর্কাইভ',
    latestTitle: 'সর্বশেষ প্রকাশনা',
    exploreAllArchive: 'সম্পূর্ণ আর্কাইভ দেখুন',
    browseTopics: 'বিষয়ভিত্তিক',
    popularCategories: 'জনপ্রিয় বিভাগসমূহ',
    storiesUnit: 'টি প্রকাশনা',
    motionReelBadge: 'ভিডিও প্রদর্শনী',
    featuredVideosTitle: 'নির্বাচিত ভিডিও',
    allVideosLink: 'সব ভিডিও দেখুন',
    visualArchiveBadge: 'ভিজ্যুয়াল আর্কাইভ',
    photoGalleryTitle: 'ফটো গ্যালারি',
    openFullGallery: 'পূর্ণ গ্যালারি দেখুন',

    // Newsletter
    newsletterBadge: 'সাপ্তাহিক চিঠি',
    newsletterTitle: 'নতুন গল্প, ছবি ও ভিডিও সরাসরি আপনার ইনবক্সে পান।',
    newsletterDescription:
      'কোনো অপ্রয়োজনীয় ইমেইল নয়। কেবল নতুন প্রকাশিত প্রবন্ধ, নির্বাচিত ফটোগ্রাফি এবং ডকুমেন্টারি রিলের সংক্ষিপ্ত বার্তা।',
    newsletterPlaceholder: 'আপনার ইমেইল ঠিকানা লিখুন',
    newsletterButton: 'সাবস্ক্রাইব করুন',
    newsletterSubmitting: 'যুক্ত হচ্ছে...',
    newsletterSuccessToast: 'জাহিদ ডেইলি ব্লগের নিউজলেটারে যুক্ত হওয়ার জন্য ধন্যবাদ!',
    newsletterErrorToast: 'অনুগ্রহ করে সঠিক ইমেইল দিন।',

    // Footer
    footerSections: 'বিভাগসমূহ',
    footerPublication: 'প্রকাশনা',
    footerChannels: 'সামাজিক মাধ্যম',
    footerAboutUs: 'আমার সম্পর্কে',
    footerContactDesk: 'যোগাযোগ করুন',
    footerSignIn: 'পাঠক লগইন',
    footerAdminStudio: 'অ্যাডমিন স্টুডিও',
    footerExploreAll: 'সবগুলো দেখুন',
    footerCopyrightSuffix: 'সর্বস্বত্ব সংরক্ষিত।',
    footerSitemap: 'সাইটম্যাপ',
    footerRobots: 'রোবটস',

    // Articles / Photos / Videos / Search / Bookmarks
    articlesEyebrow: 'লিখিত ও ভিজ্যুয়াল প্রবন্ধ',
    articlesTitle: 'সব প্রবন্ধ ও গল্প',
    articlesSubtitle:
      'প্রতিদিনের ভাবনা, স্থাপত্য, ডিজাইন, সংস্কৃতি এবং সৃজনশীল প্রক্রিয়ার দীর্ঘ ও সংক্ষিপ্ত লেখা।',
    searchPlaceholder: 'শিরোনাম, লেখক বা বিষয় দিয়ে খুঁজুন...',
    allCategories: 'সব বিভাগ',
    allTypes: 'সব ধরন',
    typeArticle: 'প্রবন্ধ',
    typePhoto: 'একক ছবি',
    typeGallery: 'গ্যালারি',
    sortNewest: 'সর্বশেষ প্রকাশিত',
    sortPopular: 'সর্বাধিক পঠিত',
    sortOldest: 'পুরাতন থেকে নতুন',
    showingResults: 'মোট',
    ofLabel: 'টির মধ্যে',
    entriesLabel: 'টি দেখানো হচ্ছে',
    previousPage: 'পূর্ববর্তী',
    nextPage: 'পরবর্তী',
    pageOf: 'পৃষ্ঠা',
    minRead: 'মিনিট পাঠ',
    viewsLabel: 'বার দেখা হয়েছে',

    // Photos
    photosEyebrow: 'ভিজ্যুয়াল ডায়েরি',
    photosTitle: 'ফটো গ্যালারি',
    photosSubtitle:
      'উচ্চ-রেজল্যুশনের একক আলোকচিত্র এবং নির্বাচিত ভিজ্যুয়াল সিরিজ — ক্লিক করে বড় আকারে দেখুন।',
    viewFullSeries: 'সম্পূর্ণ সিরিজ পড়ুন',
    openLightbox: 'বড় করে দেখুন',

    // Videos
    videosEyebrow: 'ডকুমেন্টারি ও শর্ট ফিল্ম',
    videosTitle: 'ভিডিও গ্যালারি',
    videosSubtitle:
      'দৈনন্দিন জীবন, সৃজনশীল স্টুডিও এবং ভিজ্যুয়াল গল্প বলার স্বল্পদৈর্ঘ্য ভিডিও রিল।',
    watchFilm: 'ভিডিও দেখুন',
    backToVideos: 'ভিডিও গ্যালারিতে ফিরুন',
    backToArticles: 'সব প্রবন্ধে ফিরুন',
    relatedStories: 'আরও দেখুন ও পড়ুন',
    relatedVideos: 'আরও ভিডিও',
    videoMetadata: 'ভিডিও তথ্য',
    durationLabel: 'সময়কাল',
    publishedOn: 'প্রকাশের তারিখ',
    categoryLabel: 'বিভাগ',

    // Social Sharing & Interactions
    likeLabel: 'পছন্দ',
    likedLabel: 'পছন্দ করেছেন',
    bookmarkLabel: 'সংরক্ষণ করুন',
    bookmarkedLabel: 'সংরক্ষিত',
    shareArticle: 'শেয়ার করুন',
    copyLink: 'লিংক কপি করুন',
    linkCopied: 'পোস্টের লিংক কপি করা হয়েছে',
    shareOnFacebook: 'ফেসবুক',
    shareOnTwitter: 'এক্স (টুইটার)',
    shareOnLinkedIn: 'লিংকডইন',
    shareOnWhatsApp: 'হোয়াটসঅ্যাপ',

    // Comments
    commentsHeading: 'পাঠকের মন্তব্য',
    leaveComment: 'আপনার মতামত লিখুন',
    commentNameLabel: 'আপনার নাম',
    commentNamePlaceholder: 'আপনার নাম লিখুন',
    commentEmailLabel: 'ইমেইল (ঐচ্ছিক)',
    commentEmailPlaceholder: 'you@example.com',
    commentBodyLabel: 'মন্তব্য',
    commentBodyPlaceholder: 'এই লেখাটি সম্পর্কে আপনার ভাবনা শেয়ার করুন...',
    commentSubmit: 'মন্তব্য পাঠান',
    commentSubmitting: 'পাঠানো হচ্ছে...',
    commentSubmittedToast: 'আপনার মন্তব্য পাঠানো হয়েছে এবং অনুমোদনের পর প্রদর্শিত হবে।',
    noCommentsYet: 'এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্যটি আপনিই করুন।',

    // Search
    searchEyebrow: 'অনুসন্ধান',
    searchTitle: 'সম্পূর্ণ আর্কাইভ খুঁজুন',
    searchInputPlaceholder: 'যেকোনো শব্দ, শিরোনাম বা বিষয় লিখুন...',
    searchAllTypes: 'সব ধরন',
    searchResultsFor: 'ফলাফল:',
    noResultsTitle: 'কোনো ফলাফল পাওয়া যায়নি',
    noResultsDesc: 'অন্য কোনো শব্দ ব্যবহার করে অথবা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।',

    // Bookmarks
    bookmarksEyebrow: 'ব্যক্তিগত পাঠতালিকা',
    bookmarksTitle: 'সংরক্ষিত লাইব্রেরি',
    bookmarksSubtitle: 'পরবর্তীতে পড়ার বা দেখার জন্য আপনার সংরক্ষিত প্রবন্ধ, ছবি এবং ভিডিওসমূহ।',
    bookmarksEmptyTitle: 'এখনো কিছু সংরক্ষণ করা হয়নি',
    bookmarksEmptyDesc: 'যে কোনো প্রবন্ধ, ছবি বা ভিডিওর বুকমার্ক আইকনে ক্লিক করে এখানে সংরক্ষণ করুন।',
    browseStoriesCta: 'গল্পগুলো দেখুন',

    // About
    aboutEyebrow: 'জাহিদ ডেইলি ব্লগ পরিচিতি',
    aboutDefaultTitle: 'গল্প, আলোকচিত্র এবং ভিজ্যুয়াল ভাবনার একটি ব্যক্তিগত ডায়েরি।',
    aboutDefaultSubtitle:
      'দৈনন্দিন জীবনের অভিজ্ঞতা, ভ্রমণ, প্রযুক্তি এবং সৃজনশীল কাজের গল্পগুলো পাঠকের কাছে সহজভাবে তুলে ধরার প্রয়াস।',
    aboutQuickLinks: 'দ্রুত সংযোগ',
    contactDeskTitle: 'যোগাযোগের তথ্য',
    emailLabel: 'ইমেইল',
    locationLabel: 'অবস্থান',
    hoursLabel: 'সময়সূচি',
    exploreArticlesCard: 'প্রবন্ধ পড়ুন',
    explorePhotosCard: 'ফটো গ্যালারি',
    exploreVideosCard: 'ভিডিও রিল',

    // Contact
    contactEyebrow: 'যোগাযোগ করুন',
    contactTitle: 'আমাদের বার্তা পাঠান',
    contactSubtitle:
      'যেকোনো লেখা, ফটোগ্রাফি কোলাবরেশন, মতামত কিংবা যোগাযোগের জন্য নিচের ফর্মের মাধ্যমে বার্তা পাঠাতে পারেন।',
    contactNameLabel: 'পূর্ণ নাম',
    contactNamePlaceholder: 'আপনার নাম',
    contactEmailLabel: 'ইমেইল ঠিকানা',
    contactEmailPlaceholder: 'you@example.com',
    contactSubjectLabel: 'বিষয়',
    contactSubjectPlaceholder: 'বার্তার বিষয় লিখুন',
    contactMessageLabel: 'বার্তা',
    contactMessagePlaceholder: 'আপনার বিস্তারিত বার্তা এখানে লিখুন...',
    contactSendBtn: 'বার্তা পাঠান',
    contactSendingBtn: 'পাঠানো হচ্ছে...',
    contactSentTitle: 'বার্তা পাঠানো হয়েছে!',
    contactSentSubtitle: 'যোগাযোগ করার জন্য ধন্যবাদ। খুব শীঘ্রই উত্তর দেওয়া হবে।',
    contactAnotherBtn: 'আরেকটি বার্তা পাঠান',

    // Auth
    loginEyebrow: 'পাঠক ও এডিটর অ্যাক্সেস',
    loginWelcomeBack: 'স্বাগতম',
    loginCreateAccount: 'নতুন অ্যাকাউন্ট তৈরি করুন',
    loginClaimAdmin: 'প্রথম অ্যাডমিন অ্যাকাউন্ট তৈরি করুন',
    loginSubtitleSignIn: 'আপনার সংরক্ষিত লাইব্রেরি বা এডিটোরিয়াল স্টুডিওতে প্রবেশ করতে সাইন ইন করুন।',
    loginSubtitleRegister: 'জাহিদ ডেইলি ব্লগে পাঠক হিসেবে যুক্ত হন।',
    loginFullName: 'পূর্ণ নাম',
    loginEmail: 'ইমেইল ঠিকানা',
    loginPassword: 'পাসওয়ার্ড',
    loginSignInBtn: 'সাইন ইন করুন',
    loginRegisterBtn: 'অ্যাকাউন্ট তৈরি করুন',
    loginClaimAdminBtn: 'অ্যাডমিন অ্যাকাউন্ট নিশ্চিত করুন',
    loginSwitchToRegister: 'অ্যাকাউন্ট নেই? নিবন্ধন করুন',
    loginSwitchToSignIn: 'ইতোমধ্যেই অ্যাকাউন্ট আছে? সাইন ইন করুন',
    emptyTitleDefault: 'এখনো কোনো কনটেন্ট পাওয়া যায়নি',
    emptyDescDefault: 'অ্যাডমিন স্টুডিও থেকে নতুন লেখা, ছবি বা ভিডিও প্রকাশ করুন।',
  },
  en: {
    brandName: 'Jahid Daily Blog',
    brandSubtitle: 'Personal Journal & Media Publishing Platform',
    navArticles: 'Articles',
    navPhotos: 'Photos',
    navVideos: 'Videos',
    navAbout: 'About',
    navContact: 'Contact',
    navSearch: 'Search Archive',
    navSaved: 'Saved Library',
    navSavedShort: 'Saved',
    navStudio: 'Studio',
    navOpenStudio: 'Open Studio',
    navEditorialStudio: 'Editorial Studio',
    navMenu: 'Open menu',
    appearance: 'Appearance',
    languageLabel: 'Language',
    lightMode: 'Light',
    darkMode: 'Dark',
    switchToLight: 'Switch to Light Mode',
    switchToDark: 'Switch to Dark Mode',

    // Hero
    heroEyebrowDefault: 'WELCOME TO JAHID DAILY BLOG',
    heroTitleDefault: 'Jahid Daily Blog',
    heroSubtitleDefault:
      'Personal reflections, daily stories, photography, and short documentary videos.',
    heroPrimaryCta: 'Explore Blogs',
    heroSecondaryCta: 'Watch Videos',

    // Home sections
    featuredBadge: 'Featured Dispatches',
    featuredTitle: 'Featured Stories',
    viewAllArticles: 'View all articles',
    trendingBadge: 'Most Read',
    trendingTitle: 'Popular Posts',
    recentBadge: 'Fresh Off The Desk',
    recentTitle: 'Recent Posts',
    latestBadge: 'Archive Feed',
    latestTitle: 'Latest Publications',
    exploreAllArchive: 'Explore full archive',
    browseTopics: 'Browse by Topic',
    popularCategories: 'Popular Categories',
    storiesUnit: 'stories',
    motionReelBadge: 'Motion Reels',
    featuredVideosTitle: 'Featured Videos',
    allVideosLink: 'All video reels',
    visualArchiveBadge: 'Visual Archive',
    photoGalleryTitle: 'Photo Gallery',
    openFullGallery: 'Open full gallery',

    // Newsletter
    newsletterBadge: 'Weekly Dispatch',
    newsletterTitle: 'Receive new stories, photo essays, and documentary reels.',
    newsletterDescription:
      'No noise or clutter. Just a concise note whenever a new essay, photography series, or short film goes live.',
    newsletterPlaceholder: 'Enter your email address',
    newsletterButton: 'Subscribe',
    newsletterSubmitting: 'Subscribing...',
    newsletterSuccessToast: 'Welcome to the Jahid Daily Blog dispatch.',
    newsletterErrorToast: 'Please enter a valid email address.',

    // Footer
    footerSections: 'Sections',
    footerPublication: 'Publication',
    footerChannels: 'Channels',
    footerAboutUs: 'About Me',
    footerContactDesk: 'Contact Desk',
    footerSignIn: 'Reader Sign In',
    footerAdminStudio: 'Admin Studio',
    footerExploreAll: 'Explore All',
    footerCopyrightSuffix: 'All rights reserved.',
    footerSitemap: 'Sitemap',
    footerRobots: 'Robots',

    // Articles / Photos / Videos / Search / Bookmarks
    articlesEyebrow: 'Written & Visual Essays',
    articlesTitle: 'All Articles & Stories',
    articlesSubtitle:
      'Thoughtful long-form writing, daily reflections, design craft, and visual storytelling.',
    searchPlaceholder: 'Search by title, author, or topic...',
    allCategories: 'All Categories',
    allTypes: 'All Formats',
    typeArticle: 'Article',
    typePhoto: 'Single Photo',
    typeGallery: 'Gallery',
    sortNewest: 'Newest First',
    sortPopular: 'Most Popular',
    sortOldest: 'Oldest First',
    showingResults: 'Showing',
    ofLabel: 'of',
    entriesLabel: 'entries',
    previousPage: 'Previous',
    nextPage: 'Next',
    pageOf: 'Page',
    minRead: 'min read',
    viewsLabel: 'views',

    // Photos
    photosEyebrow: 'Visual Monograph',
    photosTitle: 'Photo Gallery',
    photosSubtitle:
      'High-resolution plates, photographic series, and gallery editions — click any frame to inspect.',
    viewFullSeries: 'View full series',
    openLightbox: 'Inspect frame',

    // Videos
    videosEyebrow: 'Documentary & Short Films',
    videosTitle: 'Video Gallery',
    videosSubtitle:
      'Short documentary reels, creative studio portraits, and visual essays captured in motion.',
    watchFilm: 'Watch Video',
    backToVideos: 'Back to Video Gallery',
    backToArticles: 'Back to All Articles',
    relatedStories: 'Continue Reading',
    relatedVideos: 'More Video Reels',
    videoMetadata: 'Video Details',
    durationLabel: 'Duration',
    publishedOn: 'Published',
    categoryLabel: 'Category',

    // Social Sharing & Interactions
    likeLabel: 'Like',
    likedLabel: 'Liked',
    bookmarkLabel: 'Save',
    bookmarkedLabel: 'Saved',
    shareArticle: 'Share',
    copyLink: 'Copy link',
    linkCopied: 'Link copied to clipboard',
    shareOnFacebook: 'Facebook',
    shareOnTwitter: 'X / Twitter',
    shareOnLinkedIn: 'LinkedIn',
    shareOnWhatsApp: 'WhatsApp',

    // Comments
    commentsHeading: 'Reader Discussion',
    leaveComment: 'Leave a Comment',
    commentNameLabel: 'Your Name',
    commentNamePlaceholder: 'Enter your name',
    commentEmailLabel: 'Email (optional)',
    commentEmailPlaceholder: 'you@example.com',
    commentBodyLabel: 'Comment',
    commentBodyPlaceholder: 'Share your thoughts on this story...',
    commentSubmit: 'Post Comment',
    commentSubmitting: 'Posting...',
    commentSubmittedToast: 'Your comment was submitted and will appear once approved.',
    noCommentsYet: 'No comments yet. Be the first to share your thoughts.',

    // Search
    searchEyebrow: 'Archive Search',
    searchTitle: 'Search All Stories & Media',
    searchInputPlaceholder: 'Type keywords, title, or topic...',
    searchAllTypes: 'All Types',
    searchResultsFor: 'Results for',
    noResultsTitle: 'No matching entries found',
    noResultsDesc: 'Try searching with a different keyword or clearing the filters.',

    // Bookmarks
    bookmarksEyebrow: 'Personal Reading List',
    bookmarksTitle: 'Saved Library',
    bookmarksSubtitle: 'Your bookmarked articles, photography plates, and documentary videos.',
    bookmarksEmptyTitle: 'Your library is empty',
    bookmarksEmptyDesc: 'Click the bookmark button on any story, photo, or video to save it here.',
    browseStoriesCta: 'Explore Stories',

    // About
    aboutEyebrow: 'About Jahid Daily Blog',
    aboutDefaultTitle: 'A personal journal of daily stories, photography, and visual craft.',
    aboutDefaultSubtitle:
      'Documenting thoughtful perspectives across essays, curated photo series, and documentary filmmaking.',
    aboutQuickLinks: 'Quick Explore',
    contactDeskTitle: 'Contact Details',
    emailLabel: 'Email',
    locationLabel: 'Location',
    hoursLabel: 'Hours',
    exploreArticlesCard: 'Read Articles',
    explorePhotosCard: 'Photo Gallery',
    exploreVideosCard: 'Video Reels',

    // Contact
    contactEyebrow: 'Get in Touch',
    contactTitle: 'Send a Message',
    contactSubtitle:
      'For story ideas, photography collaborations, feedback, or inquiries, send a message anytime.',
    contactNameLabel: 'Full Name',
    contactNamePlaceholder: 'Your name',
    contactEmailLabel: 'Email Address',
    contactEmailPlaceholder: 'you@example.com',
    contactSubjectLabel: 'Subject',
    contactSubjectPlaceholder: 'What is this regarding?',
    contactMessageLabel: 'Message',
    contactMessagePlaceholder: 'Write your message here...',
    contactSendBtn: 'Send Message',
    contactSendingBtn: 'Sending...',
    contactSentTitle: 'Message Sent!',
    contactSentSubtitle: 'Thank you for reaching out. I will respond as soon as possible.',
    contactAnotherBtn: 'Send Another Message',

    // Auth
    loginEyebrow: 'Reader & Editor Access',
    loginWelcomeBack: 'Welcome Back',
    loginCreateAccount: 'Create Reader Account',
    loginClaimAdmin: 'Initialize Admin Account',
    loginSubtitleSignIn: 'Sign in to access your saved library or the editorial studio.',
    loginSubtitleRegister: 'Join Jahid Daily Blog as a reader.',
    loginFullName: 'Full Name',
    loginEmail: 'Email Address',
    loginPassword: 'Password',
    loginSignInBtn: 'Sign In',
    loginRegisterBtn: 'Create Account',
    loginClaimAdminBtn: 'Create Admin Account',
    loginSwitchToRegister: 'New here? Create an account',
    loginSwitchToSignIn: 'Already have an account? Sign in',
    emptyTitleDefault: 'No publications available yet',
    emptyDescDefault: 'Publish new stories, photos, or videos from the Admin Studio.',
  },
};

export function getLocalizedField(doc, field, lang = 'bn') {
  if (!doc || typeof doc !== 'object') return '';
  const bnVal = typeof doc[`${field}Bn`] === 'string' ? doc[`${field}Bn`].trim() : '';
  const enVal = typeof doc[field] === 'string' ? doc[field].trim() : '';
  if (lang === 'bn') {
    return bnVal || enVal;
  }
  return enVal || bnVal;
}

export function useLanguage() {
  const dispatch = useDispatch();
  const lang = useSelector((state) => state.ui?.language || 'bn');

  const t = useCallback(
    (key, fallback) => {
      const table = translations[lang] || translations.bn;
      return table[key] ?? translations.en[key] ?? fallback ?? key;
    },
    [lang]
  );

  const l = useCallback(
    (doc, field) => getLocalizedField(doc, field, lang),
    [lang]
  );

  const changeLanguage = useCallback(
    (nextLang) => {
      dispatch(setLanguage(nextLang));
    },
    [dispatch]
  );

  const switchLanguage = useCallback(() => {
    dispatch(toggleLanguage());
  }, [dispatch]);

  return {
    lang,
    isBn: lang === 'bn',
    t,
    l,
    setLanguage: changeLanguage,
    toggleLanguage: switchLanguage,
  };
}
