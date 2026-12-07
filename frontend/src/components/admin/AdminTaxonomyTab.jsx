'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetTagsQuery,
  useCreateTagMutation,
  useDeleteTagMutation,
} from '../../services/apiSlice.js';

export default function AdminTaxonomyTab() {
  const [catName, setCatName] = useState('');
  const [catNameBn, setCatNameBn] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catDescBn, setCatDescBn] = useState('');
  const [tagName, setTagName] = useState('');
  const [tagNameBn, setTagNameBn] = useState('');

  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: tags = [] } = useGetTagsQuery();
  const [createCategory, { isLoading: addingCat }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const [createTag, { isLoading: addingTag }] = useCreateTagMutation();
  const [deleteTag] = useDeleteTagMutation();

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await createCategory({
        name: catName.trim(),
        nameBn: catNameBn.trim(),
        description: catDesc.trim(),
        descriptionBn: catDescBn.trim(),
      }).unwrap();
      setCatName('');
      setCatNameBn('');
      setCatDesc('');
      setCatDescBn('');
      toast.success('Category added.');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not add category.');
    }
  };

  const handleAddTag = async (e) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    try {
      await createTag({ name: tagName.trim(), nameBn: tagNameBn.trim() }).unwrap();
      setTagName('');
      setTagNameBn('');
      toast.success('Tag created.');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not add tag.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-6">
        <form onSubmit={handleAddCategory} className="rounded-lg border border-border bg-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">Add Category (EN + বাংলা)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="cat-name" className="text-xs">Name (EN)</Label>
              <Input id="cat-name" value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Travel & Journal" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cat-name-bn" className="text-xs">বাংলা নাম (Bangla Name)</Label>
              <Input id="cat-name-bn" value={catNameBn} onChange={(e) => setCatNameBn(e.target.value)} placeholder="ভ্রমণ ও দিনলিপি" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cat-desc" className="text-xs">Description (EN)</Label>
              <Input id="cat-desc" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Short topic summary" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cat-desc-bn" className="text-xs">বাংলা বিবরণ (Bangla Description)</Label>
              <Input id="cat-desc-bn" value={catDescBn} onChange={(e) => setCatDescBn(e.target.value)} placeholder="সংক্ষিপ্ত বিবরণ" />
            </div>
          </div>
          <Button type="submit" size="sm" disabled={addingCat} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Category</span>
          </Button>
        </form>

        <div className="rounded-lg border border-border bg-card divide-y divide-border">
          {categories.map((cat) => (
            <div key={cat._id} className="flex items-center justify-between px-5 py-3.5">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {cat.name} {cat.nameBn ? <span className="text-muted-foreground font-normal">· {cat.nameBn}</span> : null}
                </p>
                <p className="text-xs text-muted-foreground">
                  /{cat.slug} · <span className="font-mono tabular-nums">{cat.postCount || 0}</span> works
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={async () => {
                  try {
                    await deleteCategory(cat._id).unwrap();
                    toast.success('Category deleted.');
                  } catch {
                    toast.error('Failed to delete category.');
                  }
                }}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 space-y-6">
        <form onSubmit={handleAddTag} className="rounded-lg border border-border bg-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">Add Tag (EN + বাংলা)</h2>
          <div className="space-y-2.5">
            <Input value={tagName} onChange={(e) => setTagName(e.target.value)} placeholder="English tag (e.g. Analog Film)" />
            <div className="flex gap-2">
              <Input value={tagNameBn} onChange={(e) => setTagNameBn(e.target.value)} placeholder="বাংলা ট্যাগ (যেমন: অ্যানালগ ফিল্ম)" />
              <Button type="submit" size="sm" disabled={addingTag}>Add</Button>
            </div>
          </div>
        </form>

        <div className="rounded-lg border border-border bg-card divide-y divide-border">
          {tags.map((tag) => (
            <div key={tag._id} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">
                  #{tag.name} {tag.nameBn ? <span className="text-muted-foreground font-normal">· {tag.nameBn}</span> : null}
                </p>
                <p className="text-xs text-muted-foreground font-mono">/{tag.slug}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={async () => {
                  try {
                    await deleteTag(tag._id).unwrap();
                    toast.success('Tag removed.');
                  } catch {
                    toast.error('Failed to delete tag.');
                  }
                }}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
