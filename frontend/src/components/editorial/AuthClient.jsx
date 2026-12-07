'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ShieldCheck, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useGetSetupStatusQuery,
  useGetSettingsQuery,
  useClaimAdminMutation,
  useLoginMutation,
  useRegisterMutation,
} from '../../services/apiSlice.js';
import { setCredentials } from '../../store/slices/authSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import BrandLogo from '../layout/BrandLogo.jsx';

const loginFormSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const registerFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export default function AuthClient({ redirectTo = '/admin' }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { lang, t, l } = useLanguage();
  const { user } = useSelector((state) => state.auth);
  const { data: settings } = useGetSettingsQuery();
  const { data: setupStatus, isLoading: checkingSetup } = useGetSetupStatusQuery();
  const [mode, setMode] = useState('login');

  const [claimAdmin, { isLoading: claiming }] = useClaimAdminMutation();
  const [login, { isLoading: loggingIn }] = useLoginMutation();
  const [registerUser, { isLoading: registering }] = useRegisterMutation();

  const loginForm = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const siteName = l(settings, 'siteName') || t('brandName');

  if (user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-5">
        <div className="rounded-xl border border-border bg-card p-8 space-y-4">
          <div className="flex justify-center">
            <BrandLogo logoUrl={settings?.logoUrl} siteName={siteName} />
          </div>
          <h1 className="font-editorial text-2xl font-semibold text-foreground">
            {lang === 'bn' ? `স্বাগতম, ${user.name}` : `Signed in as ${user.name}`}
          </h1>
          <p className="text-sm text-muted-foreground">Role: {user.role}</p>
          <div className="flex justify-center gap-3 pt-2">
            {['admin', 'editor'].includes(user.role) ? (
              <Button onClick={() => router.push('/admin')}>{t('navOpenStudio')}</Button>
            ) : null}
            <Button variant="outline" onClick={() => router.push('/')}>
              {lang === 'bn' ? 'হোমপেজে ফিরুন' : 'Return Home'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const needsAdminClaim = setupStatus && setupStatus.adminClaimed === false;

  const handleClaimAdmin = async (values) => {
    try {
      const res = await claimAdmin(values).unwrap();
      dispatch(setCredentials(res));
      toast.success(lang === 'bn' ? 'অ্যাডমিন অ্যাকাউন্ট তৈরি ও লগইন সম্পন্ন হয়েছে।' : 'Administrator account created and signed in.');
      router.push('/admin');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not claim administrator account.');
    }
  };

  const handleLogin = async (values) => {
    try {
      const res = await login(values).unwrap();
      dispatch(setCredentials(res));
      toast.success(lang === 'bn' ? `স্বাগতম, ${res.user.name}` : `Welcome back, ${res.user.name}.`);
      router.push(['admin', 'editor'].includes(res.user.role) ? redirectTo : '/');
    } catch (err) {
      toast.error(err?.data?.message || (lang === 'bn' ? 'সাইন ইন ব্যর্থ হয়েছে।' : 'Sign in failed.'));
    }
  };

  const handleRegister = async (values) => {
    try {
      const res = await registerUser(values).unwrap();
      dispatch(setCredentials(res));
      toast.success(lang === 'bn' ? 'পাঠক অ্যাকাউন্ট তৈরি হয়েছে।' : 'Reader account created.');
      router.push('/');
    } catch (err) {
      toast.error(err?.data?.message || (lang === 'bn' ? 'নিবন্ধন ব্যর্থ হয়েছে।' : 'Registration failed.'));
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      {checkingSetup ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {lang === 'bn' ? 'স্টুডিও সেটআপ যাচাই করা হচ্ছে...' : 'Checking studio setup...'}
        </div>
      ) : needsAdminClaim ? (
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <BrandLogo logoUrl={settings?.logoUrl} siteName={siteName} size="sm" />
            <div className="inline-flex items-center gap-2 text-xs font-medium text-primary pt-1">
              <ShieldCheck className="h-4 w-4" />
              <span>{t('loginClaimAdmin')}</span>
            </div>
            <h1 className="font-editorial text-2xl font-semibold text-foreground">
              {t('loginClaimAdmin')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {lang === 'bn'
                ? 'প্রথম অ্যাডমিন অ্যাকাউন্ট তৈরি করে জাহিদ ডেইলি ব্লগের স্টুডিও চালু করুন।'
                : 'Create the primary administrator credentials to unlock the Jahid Daily Blog publishing studio. This setup locks automatically once claimed.'}
            </p>
          </div>

          <form onSubmit={registerForm.handleSubmit(handleClaimAdmin)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="claim-name">{t('loginFullName')}</Label>
              <Input id="claim-name" placeholder="Jahid Hasan" {...registerForm.register('name')} />
              {registerForm.formState.errors.name ? (
                <p className="text-xs text-destructive">{registerForm.formState.errors.name.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="claim-email">{t('loginEmail')}</Label>
              <Input id="claim-email" type="email" placeholder="admin@jahiddailyblog.com" {...registerForm.register('email')} />
              {registerForm.formState.errors.email ? (
                <p className="text-xs text-destructive">{registerForm.formState.errors.email.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="claim-password">{t('loginPassword')}</Label>
              <Input id="claim-password" type="password" placeholder="••••••••" {...registerForm.register('password')} />
              {registerForm.formState.errors.password ? (
                <p className="text-xs text-destructive">{registerForm.formState.errors.password.message}</p>
              ) : null}
            </div>
            <Button type="submit" disabled={claiming} className="w-full">
              {claiming ? '...' : t('loginClaimAdminBtn')}
            </Button>
          </form>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <BrandLogo logoUrl={settings?.logoUrl} siteName={siteName} size="sm" />
            <div className="inline-flex items-center gap-2 text-xs font-medium text-primary pt-1">
              <Lock className="h-4 w-4" />
              <span>{t('loginEyebrow')}</span>
            </div>
            <h1 className="font-editorial text-2xl font-semibold text-foreground">
              {mode === 'login' ? t('loginWelcomeBack') : t('loginCreateAccount')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {mode === 'login' ? t('loginSubtitleSignIn') : t('loginSubtitleRegister')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
              }`}
            >
              {t('loginSignInBtn')}
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
              }`}
            >
              {t('loginRegisterBtn')}
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">{t('loginEmail')}</Label>
                <Input id="login-email" type="email" placeholder="you@domain.com" {...loginForm.register('email')} />
                {loginForm.formState.errors.email ? (
                  <p className="text-xs text-destructive">{loginForm.formState.errors.email.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="login-password">{t('loginPassword')}</Label>
                <Input id="login-password" type="password" placeholder="••••••••" {...loginForm.register('password')} />
                {loginForm.formState.errors.password ? (
                  <p className="text-xs text-destructive">{loginForm.formState.errors.password.message}</p>
                ) : null}
              </div>
              <Button type="submit" disabled={loggingIn} className="w-full">
                {loggingIn ? '...' : t('loginSignInBtn')}
              </Button>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">{t('loginFullName')}</Label>
                <Input id="reg-name" placeholder={t('contactNamePlaceholder')} {...registerForm.register('name')} />
                {registerForm.formState.errors.name ? (
                  <p className="text-xs text-destructive">{registerForm.formState.errors.name.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">{t('loginEmail')}</Label>
                <Input id="reg-email" type="email" placeholder="you@domain.com" {...registerForm.register('email')} />
                {registerForm.formState.errors.email ? (
                  <p className="text-xs text-destructive">{registerForm.formState.errors.email.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-password">{t('loginPassword')}</Label>
                <Input id="reg-password" type="password" placeholder="••••••••" {...registerForm.register('password')} />
                {registerForm.formState.errors.password ? (
                  <p className="text-xs text-destructive">{registerForm.formState.errors.password.message}</p>
                ) : null}
              </div>
              <Button type="submit" disabled={registering} className="w-full">
                {registering ? '...' : t('loginRegisterBtn')}
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
