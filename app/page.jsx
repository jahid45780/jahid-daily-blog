import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import HomePageClient from '@/frontend/src/components/editorial/HomePageClient.jsx';

export default function HomePage() {
  return (
    <PublicLayoutShell>
      <HomePageClient />
    </PublicLayoutShell>
  );
}
