'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Upload, Trash2, Copy, Star, Film } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  useGetMediaQuery,
  useGetCategoriesQuery,
  useUploadMediaMutation,
  useUpdateMediaMutation,
  useDeleteMediaMutation,
} from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import MediaFallback from '../editorial/MediaFallback.jsx';

export default function AdminMediaTab() {
  const { l } = useLanguage();
  const [typeFilter, setTypeFilter] = useState('');
  const [title, setTitle] = useState('');
  const [titleBn, setTitleBn] = useState('');
  const [caption, setCaption] = useState('');
  const [captionBn, setCaptionBn] = useState('');
  const [category, setCategory] = useState('');
  const [featured, setFeatured] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState('');

  const { data, isLoading } = useGetMediaQuery({ ...(typeFilter ? { type: typeFilter } : {}), limit: 60 });
  const { data: categories = [] } = useGetCategoriesQuery();
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaMutation();
  const [updateMedia] = useUpdateMediaMutation();
  const [deleteMedia] = useDeleteMediaMutation();

  const items = data?.items || [];

  const handleUpload = async (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      toast.error('Select one or more image or video files to upload.');
      return;
    }
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setUploadProgress(`Uploading ${i + 1} of ${selectedFiles.length}...`);
        const fd = new FormData();
        fd.append('file', file);
        const baseTitle = selectedFiles.length === 1 && title.trim() ? title.trim() : file.name;
        const baseTitleBn = selectedFiles.length === 1 ? titleBn.trim() : titleBn.trim() ? `${titleBn.trim()} (${i + 1})` : '';
        fd.append('title', baseTitle);
        fd.append('titleBn', baseTitleBn);
        fd.append('caption', caption.trim());
        fd.append('captionBn', captionBn.trim());
        fd.append('altText', baseTitle);
        fd.append('altTextBn', baseTitleBn);
        if (category) fd.append('category', category);
        fd.append('featured', String(featured));

        await uploadMedia(fd).unwrap();
      }
      toast.success(
        selectedFiles.length > 1
          ? `${selectedFiles.length} media assets uploaded.`
          : 'Media asset uploaded.'
      );
      setTitle('');
      setTitleBn('');
      setCaption('');
      setCaptionBn('');
      setSelectedFiles([]);
      setFeatured(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Upload failed.');
    } finally {
      setUploadProgress('');
    }
  };

  const copyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Media URL copied.');
    } catch {
      toast.error('Could not copy URL.');
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleUpload} className="rounded-lg border border-border bg-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Upload Photos (Single or Multiple) or Video</h2>
            <p className="text-xs text-muted-foreground">
              Select multiple images at once to batch upload into your gallery, or upload a video reel.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="media-file">Media Files (Images or Video)</Label>
            <Input
              id="media-file"
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
            />
            {selectedFiles.length > 0 ? (
              <p className="text-[11px] text-primary">{selectedFiles.length} file(s) selected</p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="media-title">English Title</Label>
            <Input
              id="media-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Plate or reel title"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="media-title-bn">বাংলা শিরোনাম (Bangla Title)</Label>
            <Input
              id="media-title-bn"
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              placeholder="ছবি বা ভিডিওর বাংলা শিরোনাম"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="media-cat">Category</Label>
            <select
              id="media-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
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
            <Label htmlFor="media-caption">Caption (English)</Label>
            <Input
              id="media-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Optional archival caption..."
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="media-caption-bn">বাংলা ক্যাপশন (Caption Bn)</Label>
            <Input
              id="media-caption-bn"
              value={captionBn}
              onChange={(e) => setCaptionBn(e.target.value)}
              placeholder="ঐচ্ছিক বাংলা ক্যাপশন..."
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <div className="flex items-center gap-2">
            <Switch id="media-featured" checked={featured} onCheckedChange={setFeatured} />
            <Label htmlFor="media-featured" className="text-xs">Featured</Label>
          </div>
          <Button type="submit" disabled={uploading || Boolean(uploadProgress)} className="gap-2">
            <Upload className="h-4 w-4" />
            <span>{uploadProgress || (uploading ? 'Uploading...' : 'Upload Media')}</span>
          </Button>
        </div>
      </form>

      <div className="flex items-center gap-2">
        {[
          { value: '', label: 'All Assets' },
          { value: 'image', label: 'Photos' },
          { value: 'video', label: 'Videos' },
        ].map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            onClick={() => setTypeFilter(tab.value)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              typeFilter === tab.value
                ? 'bg-foreground text-background'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading media library...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => (
            <div key={item._id} className="overflow-hidden rounded-lg border border-border bg-card flex flex-col">
              <div className="relative aspect-[4/3] bg-secondary overflow-hidden">
                {item.type === 'video' ? (
                  <div className="relative h-full w-full bg-black">
                    <MediaFallback
                      src={item.thumbnailUrl}
                      alt={l(item, 'title')}
                      className="h-full w-full object-cover opacity-85"
                    />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded bg-black/75 px-2 py-0.5 text-xs text-white">
                      <Film className="h-3 w-3" /> Video
                    </span>
                  </div>
                ) : (
                  <MediaFallback src={item.url} alt={l(item, 'altText') || l(item, 'title')} className="h-full w-full object-cover" />
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground truncate">{l(item, 'title')}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {l(item.category, 'name') || 'Uncategorized'} · {item.provider}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-2.5">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyUrl(item.url)}
                      aria-label="Copy asset URL"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => updateMedia({ id: item._id, featured: !item.featured })}
                      aria-label="Toggle featured"
                      className={item.featured ? 'text-primary' : 'text-muted-foreground'}
                    >
                      <Star className={`h-3.5 w-3.5 ${item.featured ? 'fill-current' : ''}`} />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={async () => {
                      try {
                        await deleteMedia(item._id).unwrap();
                        toast.success('Media deleted.');
                      } catch {
                        toast.error('Delete failed.');
                      }
                    }}
                    aria-label="Delete media"
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
