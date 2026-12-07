'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSubscribeNewsletterMutation } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';

const newsletterSchema = z.object({
  name: z.string().max(100).optional(),
  email: z.string().email('Please enter a valid email address.'),
});

export default function NewsletterBox() {
  const { lang, t } = useLanguage();
  const [subscribe, { isLoading }] = useSubscribeNewsletterMutation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { name: '', email: '' },
  });

  const onSubmit = async (values) => {
    try {
      const res = await subscribe(values).unwrap();
      toast.success(
        res.alreadySubscribed
          ? lang === 'bn'
            ? 'আপনি ইতোমধ্যেই আমাদের সাপ্তাহিক নিউজলেটারে যুক্ত আছেন।'
            : 'You are already subscribed to the weekly dispatch.'
          : t('newsletterSuccessToast')
      );
      reset();
    } catch (err) {
      toast.error(err?.data?.message || t('newsletterErrorToast'));
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-8 sm:p-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-primary">
            <Mail className="h-4 w-4" />
            <span>{t('newsletterBadge')}</span>
          </div>
          <h2 className="font-editorial text-3xl font-semibold tracking-tight text-foreground text-balance">
            {t('newsletterTitle')}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground max-w-lg">
            {t('newsletterDescription')}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-6 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              type="text"
              placeholder={lang === 'bn' ? 'আপনার নাম (ঐচ্ছিক)' : 'First name (optional)'}
              aria-label="First name"
              className="sm:w-44 h-11"
              {...register('name')}
            />
            <Input
              type="email"
              placeholder={t('newsletterPlaceholder')}
              aria-label="Email address"
              className="flex-1 h-11"
              {...register('email')}
            />
            <Button type="submit" disabled={isLoading} className="h-11 px-6 whitespace-nowrap shrink-0">
              {isLoading ? t('newsletterSubmitting') : t('newsletterButton')}
            </Button>
          </div>
          {errors.email ? (
            <p className="text-xs text-destructive">{t('newsletterErrorToast')}</p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
