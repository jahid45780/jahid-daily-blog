import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import AboutClient from '@/frontend/src/components/editorial/AboutClient.jsx';

export const metadata = {
  title: 'About',
  description: 'About Jahid Daily Blog — an independent journal of stories, photography, and film.',
};

export default function AboutPage() {
  return (
    <PublicLayoutShell>
      <AboutClient />
    </PublicLayoutShell>
  );
}
