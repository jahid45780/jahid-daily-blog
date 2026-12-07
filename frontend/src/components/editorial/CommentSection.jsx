'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';
import { MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useGetCommentsQuery, useCreateCommentMutation } from '../../services/apiSlice.js';
import { formatDate, formatNumber } from '../../utils/formatters.js';
import { useLanguage } from '../../i18n/translations.js';

const commentFormSchema = z.object({
  authorName: z.string().min(2, 'Please enter your name.').max(80).optional().or(z.literal('')),
  authorEmail: z.string().email('Please enter a valid email.').optional().or(z.literal('')),
  body: z.string().min(3, 'Comment must be at least 3 characters.').max(2000),
});

export default function CommentSection({ postId }) {
  const { lang, t } = useLanguage();
  const { user } = useSelector((state) => state.auth);
  const { data: comments = [], isLoading } = useGetCommentsQuery({ postId }, { skip: !postId });
  const [createComment, { isLoading: submitting }] = useCreateCommentMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(commentFormSchema),
    defaultValues: { authorName: '', authorEmail: '', body: '' },
  });

  const onSubmit = async (values) => {
    try {
      await createComment({
        postId,
        authorName: user ? user.name : values.authorName,
        authorEmail: user ? user.email : values.authorEmail,
        body: values.body,
      }).unwrap();
      toast.success(t('commentSubmittedToast'));
      reset();
    } catch (err) {
      toast.error(err?.data?.message || (lang === 'bn' ? 'মন্তব্য পাঠানো যায়নি।' : 'Unable to post comment.'));
    }
  };

  return (
    <section id="comments" className="mt-14 border-t border-border pt-10 space-y-8">
      <div className="flex items-center gap-2.5">
        <MessageSquare className="h-5 w-5 text-muted-foreground" />
        <h2 className="font-editorial text-2xl font-semibold text-foreground">
          {t('commentsHeading')} ({formatNumber(comments.length, lang)})
        </h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-border bg-card p-6 space-y-4">
        {user ? (
          <p className="text-xs text-muted-foreground">
            {lang === 'bn' ? 'মন্তব্য করছেন: ' : 'Commenting as '}
            <span className="font-medium text-foreground">{user.name}</span>
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="comment-name">{t('commentNameLabel')}</Label>
              <Input id="comment-name" placeholder={t('commentNamePlaceholder')} {...register('authorName')} />
              {errors.authorName ? <p className="text-xs text-destructive">{errors.authorName.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="comment-email">{t('commentEmailLabel')}</Label>
              <Input id="comment-email" type="email" placeholder={t('commentEmailPlaceholder')} {...register('authorEmail')} />
              {errors.authorEmail ? <p className="text-xs text-destructive">{errors.authorEmail.message}</p> : null}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="comment-body">{t('commentBodyLabel')}</Label>
          <Textarea
            id="comment-body"
            rows={4}
            placeholder={t('commentBodyPlaceholder')}
            {...register('body')}
          />
          {errors.body ? <p className="text-xs text-destructive">{errors.body.message}</p> : null}
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={submitting} className="px-5">
            {submitting ? t('commentSubmitting') : t('commentSubmit')}
          </Button>
        </div>
      </form>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">{lang === 'bn' ? 'মন্তব্য লোড হচ্ছে...' : 'Loading discussion...'}</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('noCommentsYet')}</p>
      ) : (
        <div className="divide-y divide-border">
          {comments.map((c) => (
            <div key={c._id} className="py-5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">{c.authorName}</span>
                <span aria-hidden="true">·</span>
                <span>{formatDate(c.createdAt, lang)}</span>
              </div>
              <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line">{c.body}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
