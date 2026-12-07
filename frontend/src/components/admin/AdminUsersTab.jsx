'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGetUsersQuery, useUpdateUserMutation, useDeleteUserMutation } from '../../services/apiSlice.js';
import { formatDate } from '../../utils/formatters.js';

export default function AdminUsersTab() {
  const { user: currentUser } = useSelector((state) => state.auth);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useGetUsersQuery({ search });
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const users = data?.items || [];

  const handleRoleChange = async (id, role) => {
    try {
      await updateUser({ id, role }).unwrap();
      toast.success('Role updated.');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update role.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by name or email..."
          className="max-w-sm h-9"
        />
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40 text-left text-xs text-muted-foreground">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">Loading users...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">No users found.</td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = String(u._id) === String(currentUser?._id);
                  return (
                    <tr key={u._id} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-5 py-3 font-medium text-foreground">{u.name}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="h-8 rounded border border-input bg-background px-2 text-xs disabled:opacity-50"
                        >
                          <option value="admin">Admin</option>
                          <option value="editor">Editor</option>
                          <option value="reader">Reader</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={isSelf}
                          onClick={async () => {
                            try {
                              await deleteUser(u._id).unwrap();
                              toast.success('User removed.');
                            } catch (err) {
                              toast.error(err?.data?.message || 'Delete failed.');
                            }
                          }}
                          className="text-destructive hover:text-destructive disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
