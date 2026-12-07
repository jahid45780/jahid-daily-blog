'use client';

import { useState } from 'react';
import Markdown from 'react-markdown';
import { toast } from 'sonner';
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Upload,
  Eye,
  X,
  Search,
  CalendarClock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useGetPostsQuery,
  useGetCategoriesQuery,
  useGetTagsQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
  useUploadMediaMutation,
} from '../../services/apiSlice.js';
import { formatDate, formatNumber } from '../../utils/formatters.js';
import { useLanguage } from '../../i18n/translations.js';

const EMPTY_FORM = {
  title: '',
  titleBn: '',
  slug: '',
  excerpt: '',
  excerptBn: '',
  content: '',
  contentBn: '',
  type: 'article',
  status: 'published',
  scheduledAt: '',
  featured: false,
  trending: false,
  coverImage: '',
  videoUrl: '',
  videoThumbnail: '',
  videoDuration: '',
  category: '',
  tags: [],
  authorName: 'Jahid Hasan',
  seoTitle: '',
  seoTitleBn: '',
  seoDescription: '',
  seoDescriptionBn: '',
  galleryImages: [],
};

function toDateTimeLocal(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminPostsTab() {
  const { lang, l } = useLanguage();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [composeLang, setComposeLang] = useState('bn');
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading } = useGetPostsQuery({
    includeDrafts: 'true',
    limit: 50,
    ...(search ? { search } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(typeFilter ? { type: typeFilter } : {}),
  });
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: tags = [] } = useGetTagsQuery();

  const [createPost, { isLoading: creating }] = useCreatePostMutation();
  const [updatePost, { isLoading: updating }] = useUpdatePostMutation();
  const [deletePost] = useDeletePostMutation();
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaMutation();

  const posts = data?.items || [];

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setComposeLang('bn');
    setPreviewMarkdown(false);
    setEditorOpen(true);
  };

  const openEdit = (post) => {
    setEditingId(post._id);
    setForm({
      title: post.title || '',
      titleBn: post.titleBn || '',
      slug: post.slug || '',
      excerpt: post.excerpt || '',
      excerptBn: post.excerptBn || '',
      content: post.content || '',
      contentBn: post.contentBn || '',
      type: post.type || 'article',
      status: post.status || 'draft',
      scheduledAt: toDateTimeLocal(post.scheduledAt),
      featured: Boolean(post.featured),
      trending: Boolean(post.trending),
      coverImage: post.coverImage || '',
      videoUrl: post.videoUrl || '',
      videoThumbnail: post.videoThumbnail || '',
      videoDuration: post.videoDuration || '',
      category: post.category?._id || post.category || '',
      tags: Array.isArray(post.tags) ? post.tags.map((t) => t._id || t) : [],
      authorName: post.authorName || 'Jahid Hasan',
      seoTitle: post.seoTitle || '',
      seoTitleBn: post.seoTitleBn || '',
      seoDescription: post.seoDescription || '',
      seoDescriptionBn: post.seoDescriptionBn || '',
      galleryImages: Array.isArray(post.galleryImages) ? post.galleryImages : [],
    });
    setComposeLang('bn');
    setPreviewMarkdown(false);
    setEditorOpen(true);
  };

  const handleFileUpload = async (e, targetField) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      if (targetField === 'gallery') {
        const uploadedPlates = [];
        for (const file of files) {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('title', form.title || file.name);
          fd.append('titleBn', form.titleBn || '');
          const uploaded = await uploadMedia(fd).unwrap();
          uploadedPlates.push({
            url: uploaded.url,
            caption: '',
            captionBn: '',
            alt: form.title || file.name,
            altBn: form.titleBn || '',
          });
        }
        setForm((prev) => ({
          ...prev,
          galleryImages: [...prev.galleryImages, ...uploadedPlates],
        }));
        toast.success(`${uploadedPlates.length} gallery image(s) uploaded.`);
      } else {
        const file = files[0];
        const fd = new FormData();
        fd.append('file', file);
        fd.append('title', form.title || file.name);
        fd.append('titleBn', form.titleBn || '');
        const uploaded = await uploadMedia(fd).unwrap();

        if (targetField === 'videoUrl') {
          setForm((prev) => ({
            ...prev,
            videoUrl: uploaded.url,
            videoThumbnail: prev.videoThumbnail || uploaded.thumbnailUrl || '',
          }));
        } else {
          setForm((prev) => ({ ...prev, [targetField]: uploaded.url }));
        }
        toast.success('Media uploaded successfully.');
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const effectiveTitle = form.title.trim() || form.titleBn.trim();
    if (!effectiveTitle) {
      toast.error('Please enter a post title (English or Bangla).');
      return;
    }
    if (form.status === 'scheduled' && !form.scheduledAt) {
      toast.error('Please choose a scheduled publish date and time.');
      return;
    }

    try {
      const payload = {
        ...form,
        title: form.title.trim() || form.titleBn.trim(),
        category: form.category || null,
        scheduledAt:
          form.scheduledAt && !Number.isNaN(Date.parse(form.scheduledAt))
            ? new Date(form.scheduledAt).toISOString()
            : null,
      };
      if (editingId) {
        await updatePost({ id: editingId, ...payload }).unwrap();
        toast.success('Publication updated.');
      } else {
        await createPost(payload).unwrap();
        toast.success('Publication created.');
      }
      setEditorOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save publication.');
    }
  };

  const handleToggleQuick = async (post, field) => {
    try {
      const nextVal = field === 'status' ? (post.status === 'published' ? 'draft' : 'published') : !post[field];
      await updatePost({ id: post._id, [field]: nextVal }).unwrap();
      toast.success('Updated.');
    } catch {
      toast.error('Update failed.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deletePost(id).unwrap();
      toast.success('Publication deleted.');
    } catch {
      toast.error('Failed to delete publication.');
    }
  };

  const insertMarkdownSnippet = (snippet) => {
    const field = composeLang === 'bn' ? 'contentBn' : 'content';
    setForm((prev) => ({
      ...prev,
      [field]: `${prev[field]}${prev[field] ? '\n\n' : ''}${snippet}`,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'bn' ? 'শিরোনাম খুঁজুন...' : 'Search titles...'}
              className="pl-9 h-9"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by format"
            className="h-9 rounded-md border border-input bg-background px-3 text-xs"
          >
            <option value="">All Formats</option>
            <option value="article">Articles</option>
            <option value="photo">Photos</option>
            <option value="gallery">Galleries</option>
            <option value="video">Videos</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-9 rounded-md border border-input bg-background px-3 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
            <option value="draft">Drafts</option>
          </select>
        </div>

        <Button onClick={openCreate} className="gap-2 whitespace-nowrap shrink-0">
          <Plus className="h-4 w-4" />
          <span>{lang === 'bn' ? 'নতুন পোস্ট তৈরি করুন' : 'New Publication'}</span>
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40 text-left text-xs text-muted-foreground">
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Format</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Featured</th>
                <th className="px-4 py-3 font-medium text-right">Views</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-muted-foreground">
                    Loading publications...
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-muted-foreground">
                    No publications match your filters.
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post._id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-3 font-medium text-foreground max-w-[260px]">
                      <div className="truncate">{l(post, 'title')}</div>
                      {post.titleBn && post.title && lang === 'bn' ? (
                        <div className="text-[11px] text-muted-foreground truncate">{post.title}</div>
                      ) : post.titleBn && lang === 'en' ? (
                        <div className="text-[11px] text-muted-foreground truncate">{post.titleBn}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize text-muted-foreground">{post.type}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{l(post.category, 'name') || '—'}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleQuick(post, 'status')}
                        className={`text-xs font-medium cursor-pointer capitalize ${
                          post.status === 'published'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : post.status === 'scheduled'
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {post.status}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleQuick(post, 'featured')}
                        aria-label="Toggle featured"
                        className={`cursor-pointer ${post.featured ? 'text-primary' : 'text-muted-foreground/40 hover:text-muted-foreground'}`}
                      >
                        <Star className={`h-4 w-4 ${post.featured ? 'fill-current' : ''}`} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">{formatNumber(post.views, lang)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(post.scheduledAt || post.publishedAt || post.createdAt, lang)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(post)} aria-label="Edit post">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(post._id)}
                          aria-label="Delete post"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-editorial text-2xl">
              {editingId ? 'Edit Publication / পোস্ট সম্পাদনা' : 'Compose Publication / নতুন পোস্ট'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-6 pt-2">
            {/* Language Compose Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-secondary/50 px-4 py-2.5">
              <span className="text-xs font-medium text-muted-foreground">
                Editing Content Language / লেখার ভাষা:
              </span>
              <div className="inline-flex items-center gap-1 rounded-md bg-background p-0.5 border border-border">
                <button
                  type="button"
                  onClick={() => setComposeLang('bn')}
                  className={`rounded px-3 py-1 text-xs font-medium cursor-pointer ${
                    composeLang === 'bn' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                  }`}
                >
                  বাংলা (Bangla)
                </button>
                <button
                  type="button"
                  onClick={() => setComposeLang('en')}
                  className={`rounded px-3 py-1 text-xs font-medium cursor-pointer ${
                    composeLang === 'en' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {composeLang === 'bn' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="post-title-bn">বাংলা শিরোনাম (Bangla Title)</Label>
                    <Input
                      id="post-title-bn"
                      value={form.titleBn}
                      onChange={(e) => setForm({ ...form, titleBn: e.target.value })}
                      placeholder="বাংলায় পোস্টের শিরোনাম লিখুন"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="post-title-ref">English Title (Slug & Fallback)</Label>
                    <Input
                      id="post-title-ref"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="English headline for URL slug & EN view"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-excerpt-bn">সংক্ষিপ্ত সারমর্ম (Bangla Excerpt)</Label>
                  <Textarea
                    id="post-excerpt-bn"
                    rows={2}
                    value={form.excerptBn}
                    onChange={(e) => setForm({ ...form, excerptBn: e.target.value })}
                    placeholder="কার্ড এবং এসইও-এর জন্য ১-২ লাইনের বাংলা সারমর্ম..."
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="post-title">English Title</Label>
                    <Input
                      id="post-title"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Enter editorial headline"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="post-slug">URL Slug (auto-generated if empty)</Label>
                    <Input
                      id="post-slug"
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      placeholder="quiet-geometry-cast-concrete"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-excerpt">English Excerpt / Deck</Label>
                  <Textarea
                    id="post-excerpt"
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    placeholder="Concise 1–2 sentence summary for cards and SEO..."
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="post-type">Format</Label>
                <select
                  id="post-type"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="article">Article / Essay</option>
                  <option value="photo">Photo Story</option>
                  <option value="gallery">Image Gallery</option>
                  <option value="video">Video Reel</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-status">Status</Label>
                <select
                  id="post-status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-category">Category</Label>
                <select
                  id="post-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} {c.nameBn ? `(${c.nameBn})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-author">Author Byline</Label>
                <Input
                  id="post-author"
                  value={form.authorName}
                  onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                />
              </div>
            </div>

            {form.status === 'scheduled' ? (
              <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-foreground">
                  <CalendarClock className="h-4 w-4 text-primary" />
                  <span>Schedule Publication Date & Time:</span>
                </div>
                <Input
                  type="datetime-local"
                  value={form.scheduledAt}
                  onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                  className="sm:w-64 h-9"
                  required
                />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-6 rounded-lg border border-border bg-secondary/30 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Switch
                  id="post-featured"
                  checked={form.featured}
                  onCheckedChange={(v) => setForm({ ...form, featured: v })}
                />
                <Label htmlFor="post-featured" className="text-xs font-medium">Featured on Homepage</Label>
              </div>
              <div className="flex items-center gap-2.5">
                <Switch
                  id="post-trending"
                  checked={form.trending}
                  onCheckedChange={(v) => setForm({ ...form, trending: v })}
                />
                <Label htmlFor="post-trending" className="text-xs font-medium">Popular / Trending</Label>
              </div>
            </div>

            {/* Cover Image Upload */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div className="space-y-1.5">
                <Label htmlFor="post-cover">Cover Image URL</Label>
                <Input
                  id="post-cover"
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="/images/... or Cloudinary URL"
                />
              </div>
              <div>
                <label className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-secondary px-4 text-xs font-medium cursor-pointer hover:bg-secondary/80">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload Cover Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'coverImage')}
                  />
                </label>
              </div>
            </div>

            {/* Video Fields */}
            {form.type === 'video' ? (
              <div className="rounded-lg border border-border p-4 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Video Configuration</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label htmlFor="post-video-url">Video URL (MP4 / WebM / Cloudinary)</Label>
                    <Input
                      id="post-video-url"
                      value={form.videoUrl}
                      onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                      placeholder="https://res.cloudinary.com/... or /media/..."
                    />
                  </div>
                  <label className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-secondary px-4 text-xs font-medium cursor-pointer hover:bg-secondary/80">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Video File</span>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'videoUrl')}
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div className="space-y-1.5">
                    <Label htmlFor="post-video-thumb">Video Poster Thumbnail URL</Label>
                    <Input
                      id="post-video-thumb"
                      value={form.videoThumbnail}
                      onChange={(e) => setForm({ ...form, videoThumbnail: e.target.value })}
                    />
                  </div>
                  <label className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-secondary px-4 text-xs font-medium cursor-pointer hover:bg-secondary/80">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Thumbnail</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'videoThumbnail')}
                    />
                  </label>
                  <div className="space-y-1.5">
                    <Label htmlFor="post-video-dur">Duration (e.g. 04:12)</Label>
                    <Input
                      id="post-video-dur"
                      value={form.videoDuration}
                      onChange={(e) => setForm({ ...form, videoDuration: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {/* Rich Markdown Content Editor (Bangla or English) */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="post-content">
                  {composeLang === 'bn' ? 'বাংলা মূল লেখা (Markdown)' : 'English Editorial Body (Markdown)'}
                </Label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button type="button" variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => insertMarkdownSnippet('## Section Heading')}>
                    H2
                  </Button>
                  <Button type="button" variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => insertMarkdownSnippet('### Subheading')}>
                    H3
                  </Button>
                  <Button type="button" variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => insertMarkdownSnippet('> Pull quote text here.')}>
                    Quote
                  </Button>
                  <Button type="button" variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => insertMarkdownSnippet('![Plate description](/images/hero_architecture_light.jpg)')}>
                    Image
                  </Button>
                  <Button
                    type="button"
                    variant={previewMarkdown ? 'default' : 'outline'}
                    size="sm"
                    className="h-7 px-2.5 text-xs gap-1"
                    onClick={() => setPreviewMarkdown((v) => !v)}
                  >
                    <Eye className="h-3 w-3" />
                    <span>{previewMarkdown ? 'Edit' : 'Preview'}</span>
                  </Button>
                </div>
              </div>

              {previewMarkdown ? (
                <div className="min-h-[220px] rounded-lg border border-border bg-background p-5 editorial-prose">
                  <Markdown>
                    {(composeLang === 'bn' ? form.contentBn : form.content) || '*Nothing written yet.*'}
                  </Markdown>
                </div>
              ) : (
                <Textarea
                  id="post-content"
                  rows={10}
                  value={composeLang === 'bn' ? form.contentBn : form.content}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [composeLang === 'bn' ? 'contentBn' : 'content']: e.target.value,
                    })
                  }
                  placeholder={
                    composeLang === 'bn'
                      ? 'বাংলায় সম্পূর্ণ প্রবন্ধ বা গল্প লিখুন (Markdown সমর্থিত)...'
                      : 'Write your article in Markdown...'
                  }
                  className="font-mono text-xs leading-relaxed"
                />
              )}
            </div>

            {/* Multi-image Gallery Builder */}
            <div className="rounded-lg border border-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Gallery Photos ({form.galleryImages.length})
                </Label>
                <label className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium cursor-pointer hover:bg-secondary/80">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload Multiple Photos'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'gallery')}
                  />
                </label>
              </div>
              {form.galleryImages.length > 0 ? (
                <div className="space-y-2">
                  {form.galleryImages.map((img, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-md border border-border p-2">
                      <img src={img.url} alt="" className="h-12 w-16 rounded object-cover shrink-0" />
                      <Input
                        value={img.caption || ''}
                        onChange={(e) => {
                          const next = [...form.galleryImages];
                          next[idx] = { ...next[idx], caption: e.target.value };
                          setForm({ ...form, galleryImages: next });
                        }}
                        placeholder="English caption..."
                        className="h-8 text-xs"
                      />
                      <Input
                        value={img.captionBn || ''}
                        onChange={(e) => {
                          const next = [...form.galleryImages];
                          next[idx] = { ...next[idx], captionBn: e.target.value };
                          setForm({ ...form, galleryImages: next });
                        }}
                        placeholder="বাংলা ক্যাপশন..."
                        className="h-8 text-xs"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setForm({
                            ...form,
                            galleryImages: form.galleryImages.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Tags */}
            {tags.length > 0 ? (
              <div className="space-y-2">
                <Label className="text-xs">Tags</Label>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => {
                    const active = form.tags.includes(tag._id);
                    return (
                      <button
                        key={tag._id}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            tags: active
                              ? prev.tags.filter((id) => id !== tag._id)
                              : [...prev.tags, tag._id],
                          }))
                        }
                        className={`rounded-md border px-3 py-1 text-xs transition-colors cursor-pointer ${
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {tag.name} {tag.nameBn ? `/ ${tag.nameBn}` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* SEO Overrides */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border pt-4">
              <div className="space-y-1.5">
                <Label htmlFor="post-seo-title">
                  {composeLang === 'bn' ? 'বাংলা এসইও শিরোনাম (SEO Title Bn)' : 'SEO Meta Title (EN)'}
                </Label>
                <Input
                  id="post-seo-title"
                  value={composeLang === 'bn' ? form.seoTitleBn : form.seoTitle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [composeLang === 'bn' ? 'seoTitleBn' : 'seoTitle']: e.target.value,
                    })
                  }
                  placeholder="Optional custom search title"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-seo-desc">
                  {composeLang === 'bn' ? 'বাংলা এসইও বিবরণ (SEO Description Bn)' : 'SEO Meta Description (EN)'}
                </Label>
                <Input
                  id="post-seo-desc"
                  value={composeLang === 'bn' ? form.seoDescriptionBn : form.seoDescription}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [composeLang === 'bn' ? 'seoDescriptionBn' : 'seoDescription']: e.target.value,
                    })
                  }
                  placeholder="Optional search snippet"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-border pt-4">
              <Button type="button" variant="outline" onClick={() => setEditorOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={creating || updating}>
                {creating || updating ? 'Saving...' : editingId ? 'Save Changes' : 'Create Publication'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
