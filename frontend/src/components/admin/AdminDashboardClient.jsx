'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  Tags,
  MessageSquare,
  Users,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGetSettingsQuery, useLogoutMutation } from '../../services/apiSlice.js';
import { clearCredentials } from '../../store/slices/authSlice.js';
import { toggleTheme } from '../../store/slices/uiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import BrandLogo from '../layout/BrandLogo.jsx';
import AuthClient from '../editorial/AuthClient.jsx';
import AdminOverviewTab from './AdminOverviewTab.jsx';
import AdminPostsTab from './AdminPostsTab.jsx';
import AdminMediaTab from './AdminMediaTab.jsx';
import AdminTaxonomyTab from './AdminTaxonomyTab.jsx';
import AdminCommunityTab from './AdminCommunityTab.jsx';
import AdminUsersTab from './AdminUsersTab.jsx';
import AdminNewsletterTab from './AdminNewsletterTab.jsx';
import AdminSettingsTab from './AdminSettingsTab.jsx';

const TABS = [
  { id: 'overview', labelEn: 'Overview', labelBn: 'ওভারভিউ', icon: LayoutDashboard },
  { id: 'posts', labelEn: 'Publications', labelBn: 'পোস্ট ও নিবন্ধ', icon: FileText },
  { id: 'media', labelEn: 'Media Library', labelBn: 'মিডিয়া লাইব্রেরি', icon: ImageIcon },
  { id: 'taxonomy', labelEn: 'Categories & Tags', labelBn: 'বিভাগ ও ট্যাগ', icon: Tags },
  { id: 'community', labelEn: 'Comments & Inbox', labelBn: 'মন্তব্য ও ইনবক্স', icon: MessageSquare },
  { id: 'users', labelEn: 'Users & Roles', labelBn: 'ব্যবহারকারী', icon: Users, adminOnly: true },
  { id: 'newsletter', labelEn: 'Newsletter', labelBn: 'নিউজলেটার', icon: Mail, adminOnly: true },
  { id: 'settings', labelEn: 'Site Settings', labelBn: 'সাইট সেটিংস', icon: Settings, adminOnly: true },
];

export default function AdminDashboardClient() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { lang, setLanguage, l, t } = useLanguage();
  const { user, initialized } = useSelector((state) => state.auth);
  const theme = useSelector((state) => state.ui.theme);
  const { data: settings } = useGetSettingsQuery();
  const [activeTab, setActiveTab] = useState('overview');
  const [logout] = useLogoutMutation();

  if (!initialized) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-sm text-muted-foreground">
        {lang === 'bn' ? 'স্টুডিও সেশন লোড হচ্ছে...' : 'Initializing Studio session...'}
      </div>
    );
  }

  if (!user || !['admin', 'editor'].includes(user.role)) {
    return <AuthClient redirectTo="/admin" />;
  }

  const visibleTabs = TABS.filter((tab) => !tab.adminOnly || user.role === 'admin');
  const currentTabObj = visibleTabs.find((tab) => tab.id === activeTab) || visibleTabs[0];
  const siteName = l(settings, 'siteName') || t('brandName');

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } catch {
      // clear state regardless
    }
    dispatch(clearCredentials());
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-card flex flex-col justify-between">
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between gap-2">
            <Link href="/" className="min-w-0">
              <BrandLogo logoUrl={settings?.logoUrl} siteName={siteName} size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              aria-label="Toggle theme"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-md border border-border bg-secondary/60 px-2.5 py-1.5 text-xs">
            <span className="text-muted-foreground">{t('languageLabel')}</span>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                className={`rounded px-2 py-0.5 cursor-pointer ${
                  lang === 'bn' ? 'bg-background text-foreground font-semibold shadow-xs' : 'text-muted-foreground'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded px-2 py-0.5 cursor-pointer ${
                  lang === 'en' ? 'bg-background text-foreground font-semibold shadow-xs' : 'text-muted-foreground'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{lang === 'bn' ? tab.labelBn : tab.labelEn}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block border-t border-border p-5 space-y-3">
          <div className="text-xs">
            <p className="font-medium text-foreground truncate">{user.name}</p>
            <p className="text-muted-foreground capitalize">{user.role}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-secondary transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'ওয়েবসাইট দেখুন' : 'Public Site'}</span>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between gap-4">
          <div className="text-sm">
            <span className="text-muted-foreground">{t('navStudio')}</span>
            <span className="mx-2 text-muted-foreground">/</span>
            <span className="font-medium text-foreground">
              {lang === 'bn' ? currentTabObj.labelBn : currentTabObj.labelEn}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'ওয়েবসাইট' : 'Public Site'}</span>
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout} className="lg:hidden">
              {lang === 'bn' ? 'লগআউট' : 'Sign Out'}
            </Button>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-6xl w-full">
          {activeTab === 'overview' ? <AdminOverviewTab onNavigateTab={setActiveTab} /> : null}
          {activeTab === 'posts' ? <AdminPostsTab /> : null}
          {activeTab === 'media' ? <AdminMediaTab /> : null}
          {activeTab === 'taxonomy' ? <AdminTaxonomyTab /> : null}
          {activeTab === 'community' ? <AdminCommunityTab /> : null}
          {activeTab === 'users' ? <AdminUsersTab /> : null}
          {activeTab === 'newsletter' ? <AdminNewsletterTab /> : null}
          {activeTab === 'settings' ? <AdminSettingsTab /> : null}
        </main>
      </div>
    </div>
  );
}
