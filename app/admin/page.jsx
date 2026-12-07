import AdminDashboardClient from '@/frontend/src/components/admin/AdminDashboardClient.jsx';

export const metadata = {
  title: 'Jahid Daily Blog Studio',
  description: 'Manage Jahid Daily Blog publications, media assets, categories, comments, and website settings.',
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
