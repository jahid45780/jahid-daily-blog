import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import PhotosGalleryClient from '@/frontend/src/components/editorial/PhotosGalleryClient.jsx';

export const metadata = {
  title: 'Photo Gallery',
  description: 'Curated documentary photography plates and architectural visual studies.',
};

export default function PhotosPage() {
  return (
    <PublicLayoutShell>
      <PhotosGalleryClient />
    </PublicLayoutShell>
  );
}
