'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Save, X, GripVertical } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Category } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newParentId, setNewParentId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    setIsLoading(true);
    if (!supabase) { setCategories([]); setIsLoading(false); return; }
    const { data } = await supabase.from('categories').select('*').order('sort_order');
    const cats = (data as Category[]) || [];
    // Build tree
    const root = cats.filter((c) => !c.parent_id);
    root.forEach((r) => { r.children = cats.filter((c) => c.parent_id === r.id); });
    setCategories(root);
    setIsLoading(false);
  };

  useEffect(() => { fetchCategories(); }, []);

  const addCategory = async () => {
    if (!newName.trim()) { setError('名称不能为空'); return; }
    if (!supabase) { setError('演示模式：数据库未连接'); return; }
    const slug = newSlug.trim() || newName.trim().toLowerCase().replace(/\s+/g, '-');
    const { error: err } = await supabase.from('categories').insert({
      name: newName.trim(),
      slug,
      parent_id: newParentId,
      sort_order: categories.length,
    });
    if (err) { console.error(err); setError('操作失败，请重试'); return; }
    setNewName(''); setNewSlug(''); setNewParentId(null); setError('');
    fetchCategories();
  };

  const startEdit = (cat: Category) => { setEditingId(cat.id); setEditName(cat.name); };
  const saveEdit = async (id: string) => {
    if (supabase) await supabase.from('categories').update({ name: editName }).eq('id', id);
    setEditingId(null);
    fetchCategories();
  };
  const deleteCategory = async (id: string) => {
    if (supabase) await supabase.from('categories').delete().eq('id', id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const renderCategoryRow = (cat: Category, depth = 0) => (
    <div key={cat.id}>
      <div className="flex items-center justify-between p-3 hover:bg-paper-50 rounded-lg transition-colors" style={{ paddingLeft: `${16 + depth * 24}px` }}>
        <div className="flex items-center gap-3 flex-1">
          {editingId === cat.id ? (
            <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="input-field text-sm w-48" autoFocus onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(cat.id); if (e.key === 'Escape') setEditingId(null); }} />
          ) : (
            <>
              <span className="text-sm font-medium text-primary">{cat.name}</span>
              <code className="text-xs text-paper-500 bg-paper-100 px-1.5 py-0.5 rounded">{cat.slug}</code>
            </>
          )}
        </div>
        <div className="flex items-center gap-1">
          {editingId === cat.id ? (
            <>
              <button onClick={() => saveEdit(cat.id)} className="p-1 rounded hover:bg-success-light text-success"><Save className="w-3.5 h-3.5" /></button>
              <button onClick={() => setEditingId(null)} className="p-1 rounded hover:bg-paper-200"><X className="w-3.5 h-3.5" /></button>
            </>
          ) : (
            <>
              <button onClick={() => startEdit(cat)} className="p-1.5 rounded hover:bg-paper-200 text-paper-500"><Edit className="w-3.5 h-3.5" /></button>
              <button onClick={() => deleteCategory(cat.id)} className="p-1.5 rounded hover:bg-error-light text-paper-500 hover:text-error"><Trash2 className="w-3.5 h-3.5" /></button>
            </>
          )}
        </div>
      </div>
      {cat.children?.map((child) => renderCategoryRow(child, depth + 1))}
    </div>
  );

  return (
    <div className="max-w-[640px]">
      <h1 className="font-serif text-xl font-semibold text-primary mb-6">分类管理</h1>

      {error && <div className="bg-error-light text-error rounded-lg p-3 text-sm mb-4">{error}</div>}

      {/* Add form */}
      <div className="card p-4 mb-6">
        <h3 className="text-sm font-medium text-primary mb-3">添加分类</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="分类名称" className="input-field text-sm flex-1" />
          <input type="text" value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="slug（可选）" className="input-field text-sm w-40" />
          <select value={newParentId || ''} onChange={(e) => setNewParentId(e.target.value || null)} className="input-field text-sm w-40">
            <option value="">顶级分类</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button onClick={addCategory} className="btn-primary text-sm whitespace-nowrap"><Plus className="w-4 h-4 inline mr-1" />添加</button>
        </div>
      </div>

      {/* Category list */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-10 skeleton rounded" />)}
          </div>
        ) : categories.length > 0 ? (
          <div className="divide-y divide-subtle">
            {categories.map((cat) => renderCategoryRow(cat))}
          </div>
        ) : (
          <div className="p-12 text-center text-secondary text-sm">还没有分类，请先添加</div>
        )}
      </div>
    </div>
  );
}
