import { Suspense } from 'react';
import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import SearchClient from '@/frontend/src/components/editorial/SearchClient.jsx';
import { CardGridSkeleton } from '@/frontend/src/components/editorial/LoadingSkeletons.jsx';

export const metadata = {
  title: 'Search Archive',
  description: 'Search essays, photography galleries, and documentary videos on Jahid Daily Blog.',
};

export default function SearchPage() {
  return (
    <PublicLayoutShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12"><CardGridSkeleton /></div>}>
        <SearchClient />
      </Suspense>
    </PublicLayoutShell>
  );
}
