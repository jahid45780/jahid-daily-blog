import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import AuthClient from '@/frontend/src/components/editorial/AuthClient.jsx';

export const metadata = {
  title: 'Sign In',
  description: 'Sign in or create a Jahid Daily Blog reader account.',
};

export default function LoginPage() {
  return (
    <PublicLayoutShell>
      <AuthClient redirectTo="/" />
    </PublicLayoutShell>
  );
}
