'use client';

import { toast } from 'sonner';
import { Download, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGetSubscribersQuery, useDeleteSubscriberMutation } from '../../services/apiSlice.js';
import { formatDate } from '../../utils/formatters.js';

export default function AdminNewsletterTab() {
  const { data: subscribers = [], isLoading } = useGetSubscribersQuery();
  const [deleteSubscriber] = useDeleteSubscriberMutation();

  const handleExportCsv = () => {
    const header = 'Email,Name,Status,SubscribedAt\n';
    const rows = subscribers
      .map((s) => `"${s.email}","${(s.name || '').replace(/"/g, '""')}","${s.status}","${s.subscribedAt || s.createdAt}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jahid-daily-blog-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground tabular-nums">
          {subscribers.length} total newsletter subscribers
        </p>
        <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={subscribers.length === 0} className="gap-2">
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40 text-left text-xs text-muted-foreground">
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Subscribed</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">Loading subscribers...</td>
                </tr>
              ) : subscribers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">No newsletter subscribers yet.</td>
                </tr>
              ) : (
                subscribers.map((sub) => (
                  <tr key={sub._id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-3 font-medium text-foreground">{sub.email}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{sub.name || '—'}</td>
                    <td className="px-4 py-3 text-xs capitalize text-primary">{sub.status}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(sub.subscribedAt || sub.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteSubscriber(sub._id).unwrap().then(() => toast.success('Removed'))}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
