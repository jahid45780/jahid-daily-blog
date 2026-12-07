'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Mail, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useGetSettingsQuery, useSubmitContactMutation } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';

const contactFormSchema = z.object({
  name: z.string().min(2, 'Please enter your name.').max(100),
  email: z.string().email('Please enter a valid email address.'),
  subject: z.string().min(3, 'Please enter a subject.').max(160),
  message: z.string().min(10, 'Message must be at least 10 characters.').max(3000),
});

export default function ContactClient() {
  const { lang, t, l } = useLanguage();
  const { data: settings } = useGetSettingsQuery();
  const [submitContact, { isLoading }] = useSubmitContactMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });

  const onSubmit = async (values) => {
    try {
      await submitContact(values).unwrap();
      toast.success(t('contactSentSubtitle'));
      reset();
    } catch (err) {
      toast.error(err?.data?.message || (lang === 'bn' ? 'বার্তা পাঠানো যায়নি।' : 'Unable to send message.'));
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('contactEyebrow')}</p>
          <h1 className="font-editorial text-4xl font-semibold tracking-tight text-foreground text-balance">
            {t('contactTitle')}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {l(settings, 'contactBody') || t('contactSubtitle')}
          </p>

          <div className="space-y-4 border-t border-border pt-6 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-foreground">{t('emailLabel')}</p>
                <p className="text-muted-foreground">{settings?.contactEmail || 'editorial@jahiddailyblog.com'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-foreground">{t('locationLabel')}</p>
                <p className="text-muted-foreground">{settings?.contactLocation || 'Dhaka, Bangladesh'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-foreground">{t('hoursLabel')}</p>
                <p className="text-muted-foreground">{settings?.contactHours || 'Sun–Thu, 10:00–18:00 BST'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="contact-name">{t('contactNameLabel')}</Label>
                <Input id="contact-name" placeholder={t('contactNamePlaceholder')} {...register('name')} />
                {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact-email">{t('contactEmailLabel')}</Label>
                <Input id="contact-email" type="email" placeholder={t('contactEmailPlaceholder')} {...register('email')} />
                {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact-subject">{t('contactSubjectLabel')}</Label>
              <Input id="contact-subject" placeholder={t('contactSubjectPlaceholder')} {...register('subject')} />
              {errors.subject ? <p className="text-xs text-destructive">{errors.subject.message}</p> : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact-message">{t('contactMessageLabel')}</Label>
              <Textarea id="contact-message" rows={6} placeholder={t('contactMessagePlaceholder')} {...register('message')} />
              {errors.message ? <p className="text-xs text-destructive">{errors.message.message}</p> : null}
            </div>

            <Button type="submit" disabled={isLoading} className="w-full sm:w-auto px-6">
              {isLoading ? t('contactSendingBtn') : t('contactSendBtn')}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
