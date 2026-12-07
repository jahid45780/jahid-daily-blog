'use client';

import { toast } from 'sonner';
import { Check, Flag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  useGetCommentsQuery,
  useUpdateCommentStatusMutation,
  useDeleteCommentMutation,
  useGetInquiriesQuery,
} from '../../services/apiSlice.js';
import { formatDate } from '../../utils/formatters.js';

export default function AdminCommunityTab() {
  const { data: comments = [], isLoading: loadingComments } = useGetCommentsQuery({ all: 'true' });
  const { data: inquiries = [] } = useGetInquiriesQuery();
  const [updateStatus] = useUpdateCommentStatusMutation();
  const [deleteComment] = useDeleteCommentMutation();

  return (
    <div className="space-y-8">
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">Reader Comments ({comments.length})</h2>
        </div>

        {loadingComments ? (
          <p className="p-6 text-sm text-muted-foreground">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No comments submitted yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {comments.map((c) => (
              <div key={c._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{c.authorName}</span>
                    <span>·</span>
                    <span>{c.post?.title || 'Deleted Post'}</span>
                    <span>·</span>
                    <span className="capitalize font-medium text-primary">{c.status}</span>
                    <span>·</span>
                    <span>{formatDate(c.createdAt)}</span>
                  </div>
                  <p className="text-sm text-foreground/90">{c.body}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => updateStatus({ id: c._id, status: 'approved' }).unwrap().then(() => toast.success('Approved'))}
                    aria-label="Approve comment"
                  >
                    <Check className="h-4 w-4 text-emerald-600" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => updateStatus({ id: c._id, status: 'flagged' }).unwrap().then(() => toast.success('Flagged'))}
                    aria-label="Flag comment"
                  >
                    <Flag className="h-4 w-4 text-amber-600" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteComment(c._id).unwrap().then(() => toast.success('Deleted'))}
                    aria-label="Delete comment"
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">Contact Desk Inquiries ({inquiries.length})</h2>
        </div>
        {inquiries.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No contact messages received yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {inquiries.map((inq) => (
              <div key={inq._id} className="px-5 py-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    <strong className="text-foreground">{inq.name}</strong> ({inq.email})
                  </span>
                  <span>{formatDate(inq.createdAt)}</span>
                </div>
                <p className="text-sm font-medium text-foreground">{inq.subject}</p>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{inq.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
