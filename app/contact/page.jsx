import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import ContactClient from '@/frontend/src/components/editorial/ContactClient.jsx';

export const metadata = {
  title: 'Contact Desk',
  description: 'Reach the Jahid Daily Blog editorial desk for story pitches, submissions, and inquiries.',
};

export default function ContactPage() {
  return (
    <PublicLayoutShell>
      <ContactClient />
    </PublicLayoutShell>
  );
}
