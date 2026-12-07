import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import BookmarksClient from '@/frontend/src/components/editorial/BookmarksClient.jsx';

export const metadata = {
  title: 'Saved Reading List',
  description: 'Bookmarked essays, visual studies, and documentary films.',
};

export default function BookmarksPage() {
  return (
    <PublicLayoutShell>
      <BookmarksClient />
    </PublicLayoutShell>
  );
}
