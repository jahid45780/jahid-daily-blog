import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import VideosGalleryClient from '@/frontend/src/components/editorial/VideosGalleryClient.jsx';

export const metadata = {
  title: 'Documentary Videos',
  description: 'Short documentary films, studio portraits, and architectural motion studies.',
};

export default function VideosPage() {
  return (
    <PublicLayoutShell>
      <VideosGalleryClient />
    </PublicLayoutShell>
  );
}
