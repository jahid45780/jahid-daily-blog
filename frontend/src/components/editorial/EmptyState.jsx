'use client';

import Link from 'next/link';
import { FileText } from 'lucide-react';
import { useLanguage } from '../../i18n/translations.js';

export default function EmptyState({
  title,
  description,
  actionHref = '',
  actionLabel = '',
}) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
        <FileText className="h-5 w-5" />
      </div>
      <h3 className="font-editorial text-xl font-semibold text-foreground">
        {title || t('emptyTitleDefault')}
      </h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {description || t('emptyDescDefault')}
      </p>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
