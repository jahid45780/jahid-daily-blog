'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useUploadMediaMutation,
} from '../../services/apiSlice.js';
import { DEFAULT_LOGO_URL } from '../../i18n/translations.js';

function buildInitialForm(settings) {
  return {
    siteName: settings.siteName || '',
    siteNameBn: settings.siteNameBn || '',
    tagline: settings.tagline || '',
    taglineBn: settings.taglineBn || '',
    logoUrl: settings.logoUrl || DEFAULT_LOGO_URL,
    heroEyebrow: settings.heroEyebrow || '',
    heroEyebrowBn: settings.heroEyebrowBn || '',
    heroTitle: settings.heroTitle || '',
    heroTitleBn: settings.heroTitleBn || '',
    heroSubtitle: settings.heroSubtitle || '',
    heroSubtitleBn: settings.heroSubtitleBn || '',
    featuredSectionEnabled: settings.featuredSectionEnabled !== false,
    trendingSectionEnabled: settings.trendingSectionEnabled !== false,
    videosSectionEnabled: settings.videosSectionEnabled !== false,
    gallerySectionEnabled: settings.gallerySectionEnabled !== false,
    newsletterSectionEnabled: settings.newsletterSectionEnabled !== false,
    aboutTitle: settings.aboutTitle || '',
    aboutTitleBn: settings.aboutTitleBn || '',
    aboutSubtitle: settings.aboutSubtitle || '',
    aboutSubtitleBn: settings.aboutSubtitleBn || '',
    aboutBody: settings.aboutBody || '',
    aboutBodyBn: settings.aboutBodyBn || '',
    contactEmail: settings.contactEmail || '',
    contactLocation: settings.contactLocation || '',
    contactHours: settings.contactHours || '',
    contactBody: settings.contactBody || '',
    contactBodyBn: settings.contactBodyBn || '',
    socialLinks: {
      twitter: settings.socialLinks?.twitter || '',
      instagram: settings.socialLinks?.instagram || '',
      youtube: settings.socialLinks?.youtube || '',
      github: settings.socialLinks?.github || '',
      linkedin: settings.socialLinks?.linkedin || '',
    },
    seoTitle: settings.seoTitle || '',
    seoTitleBn: settings.seoTitleBn || '',
    seoDescription: settings.seoDescription || '',
    seoDescriptionBn: settings.seoDescriptionBn || '',
    ogImageUrl: settings.ogImageUrl || '',
  };
}

function AdminSettingsForm({ initialSettings }) {
  const [updateSettings, { isLoading: saving }] = useUpdateSettingsMutation();
  const [uploadMedia, { isLoading: uploadingLogo }] = useUploadMediaMutation();
  const [form, setForm] = useState(() => buildInitialForm(initialSettings));

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', 'Website Logo');
      fd.append('titleBn', 'ওয়েবসাইট লোগো');
      const uploaded = await uploadMedia(fd).unwrap();
      setForm((prev) => ({ ...prev, logoUrl: uploaded.url }));
      toast.success('Logo uploaded. Click Save All Website Settings to publish.');
    } catch (err) {
      toast.error(err?.data?.message || 'Logo upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(form).unwrap();
      toast.success('Website settings saved and published.');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save settings.');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <section className="rounded-lg border border-border bg-card p-6 space-y-5">
        <h2 className="text-base font-semibold text-foreground">Brand, Logo & Homepage Hero (EN + বাংলা)</h2>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-lg border border-border bg-secondary/30 p-4">
          <div className="h-16 w-auto shrink-0 overflow-hidden rounded-md border border-border bg-background p-1">
            <img
              src={form.logoUrl || DEFAULT_LOGO_URL}
              alt="Website Logo Preview"
              className="h-full w-auto object-contain"
            />
          </div>
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="set-logo">Website Logo URL</Label>
            <Input
              id="set-logo"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder={DEFAULT_LOGO_URL}
            />
          </div>
          <label className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-border bg-background px-4 text-xs font-medium cursor-pointer hover:bg-secondary">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-sitename">Publication Name (EN)</Label>
            <Input
              id="set-sitename"
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-sitename-bn">প্রকাশনার নাম (বাংলা)</Label>
            <Input
              id="set-sitename-bn"
              value={form.siteNameBn}
              onChange={(e) => setForm({ ...form, siteNameBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-tagline">Footer Tagline (EN)</Label>
            <Input
              id="set-tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-tagline-bn">ফুটার ট্যাগলাইন (বাংলা)</Label>
            <Input
              id="set-tagline-bn"
              value={form.taglineBn}
              onChange={(e) => setForm({ ...form, taglineBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-eyebrow">Hero Eyebrow (EN)</Label>
            <Input
              id="set-eyebrow"
              value={form.heroEyebrow}
              onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-eyebrow-bn">হিরো শিরোনাম-পূর্ব (বাংলা)</Label>
            <Input
              id="set-eyebrow-bn"
              value={form.heroEyebrowBn}
              onChange={(e) => setForm({ ...form, heroEyebrowBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-herotitle">Hero Headline (EN)</Label>
            <Input
              id="set-herotitle"
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-herotitle-bn">হিরো মূল শিরোনাম (বাংলা)</Label>
            <Input
              id="set-herotitle-bn"
              value={form.heroTitleBn}
              onChange={(e) => setForm({ ...form, heroTitleBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-herosub">Hero Subtitle (EN)</Label>
            <Textarea
              id="set-herosub"
              rows={2}
              value={form.heroSubtitle}
              onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-herosub-bn">হিরো পরিচিতি (বাংলা)</Label>
            <Textarea
              id="set-herosub-bn"
              rows={2}
              value={form.heroSubtitleBn}
              onChange={(e) => setForm({ ...form, heroSubtitleBn: e.target.value })}
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 space-y-4">
        <h2 className="text-base font-semibold text-foreground">Homepage Sections Visibility</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { key: 'featuredSectionEnabled', label: 'Featured Articles' },
            { key: 'trendingSectionEnabled', label: 'Trending / Popular' },
            { key: 'videosSectionEnabled', label: 'Featured Videos' },
            { key: 'gallerySectionEnabled', label: 'Photo Gallery' },
            { key: 'newsletterSectionEnabled', label: 'Newsletter Box' },
          ].map((sec) => (
            <div key={sec.key} className="flex items-center justify-between rounded-md border border-border p-3">
              <Label htmlFor={sec.key} className="text-xs font-medium">{sec.label}</Label>
              <Switch
                id={sec.key}
                checked={form[sec.key]}
                onCheckedChange={(v) => setForm({ ...form, [sec.key]: v })}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 space-y-5">
        <h2 className="text-base font-semibold text-foreground">About & Contact Pages (EN + বাংলা)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-abouttitle">About Headline (EN)</Label>
            <Input
              id="set-abouttitle"
              value={form.aboutTitle}
              onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-abouttitle-bn">পরিচিতি শিরোনাম (বাংলা)</Label>
            <Input
              id="set-abouttitle-bn"
              value={form.aboutTitleBn}
              onChange={(e) => setForm({ ...form, aboutTitleBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-aboutsub">About Subtitle (EN)</Label>
            <Input
              id="set-aboutsub"
              value={form.aboutSubtitle}
              onChange={(e) => setForm({ ...form, aboutSubtitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-aboutsub-bn">পরিচিতি উপ-শিরোনাম (বাংলা)</Label>
            <Input
              id="set-aboutsub-bn"
              value={form.aboutSubtitleBn}
              onChange={(e) => setForm({ ...form, aboutSubtitleBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-aboutbody">About Narrative (EN)</Label>
            <Textarea
              id="set-aboutbody"
              rows={4}
              value={form.aboutBody}
              onChange={(e) => setForm({ ...form, aboutBody: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-aboutbody-bn">বিস্তারিত পরিচিতি (বাংলা)</Label>
            <Textarea
              id="set-aboutbody-bn"
              rows={4}
              value={form.aboutBodyBn}
              onChange={(e) => setForm({ ...form, aboutBodyBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-cbody">Contact Intro (EN)</Label>
            <Input
              id="set-cbody"
              value={form.contactBody}
              onChange={(e) => setForm({ ...form, contactBody: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-cbody-bn">যোগাযোগ বার্তা (বাংলা)</Label>
            <Input
              id="set-cbody-bn"
              value={form.contactBodyBn}
              onChange={(e) => setForm({ ...form, contactBodyBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-cemail">Contact Email</Label>
            <Input
              id="set-cemail"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-cloc">Location</Label>
            <Input
              id="set-cloc"
              value={form.contactLocation}
              onChange={(e) => setForm({ ...form, contactLocation: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-chours">Desk Hours</Label>
            <Input
              id="set-chours"
              value={form.contactHours}
              onChange={(e) => setForm({ ...form, contactHours: e.target.value })}
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 space-y-5">
        <h2 className="text-base font-semibold text-foreground">Social Channels & Bilingual SEO</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {['twitter', 'instagram', 'youtube', 'github', 'linkedin'].map((net) => (
            <div key={net} className="space-y-1.5">
              <Label htmlFor={`soc-${net}`} className="capitalize">{net} URL</Label>
              <Input
                id={`soc-${net}`}
                value={form.socialLinks[net]}
                onChange={(e) =>
                  setForm({ ...form, socialLinks: { ...form.socialLinks, [net]: e.target.value } })
                }
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border pt-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-seotitle">Global SEO Title (EN)</Label>
            <Input
              id="set-seotitle"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-seotitle-bn">গ্লোবাল এসইও শিরোনাম (বাংলা)</Label>
            <Input
              id="set-seotitle-bn"
              value={form.seoTitleBn}
              onChange={(e) => setForm({ ...form, seoTitleBn: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-seodesc">Global SEO Description (EN)</Label>
            <Textarea
              id="set-seodesc"
              rows={2}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-seodesc-bn">গ্লোবাল এসইও বিবরণ (বাংলা)</Label>
            <Textarea
              id="set-seodesc-bn"
              rows={2}
              value={form.seoDescriptionBn}
              onChange={(e) => setForm({ ...form, seoDescriptionBn: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-og">Default OpenGraph Image URL</Label>
          <Input
            id="set-og"
            value={form.ogImageUrl}
            onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })}
          />
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="px-8">
          {saving ? 'Saving Settings...' : 'Save All Website Settings'}
        </Button>
      </div>
    </form>
  );
}

export default function AdminSettingsTab() {
  const { data: settings, isLoading } = useGetSettingsQuery();

  if (isLoading || !settings) {
    return <p className="text-sm text-muted-foreground">Loading website configuration...</p>;
  }

  return <AdminSettingsForm key={settings._id || 'default'} initialSettings={settings} />;
}
