import { Suspense } from 'react';
import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import ArticlesListClient from '@/frontend/src/components/editorial/ArticlesListClient.jsx';
import { CardGridSkeleton } from '@/frontend/src/components/editorial/LoadingSkeletons.jsx';

export const metadata = {
  title: 'Articles & Essays',
  description: 'Long-form essays, photo stories, and studio monographs published on Jahid Daily Blog.',
};

export default function ArticlesPage() {
  return (
    <PublicLayoutShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12"><CardGridSkeleton /></div>}>
        <ArticlesListClient />
      </Suspense>
    </PublicLayoutShell>
  );
}
