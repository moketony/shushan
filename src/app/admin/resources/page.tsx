'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Search, Edit, Trash2, Eye, Download, MoreHorizontal, BookOpen, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatNumber, timeAgo, cn } from '@/lib/utils/cn';
import { AiCreateDialog } from '@/components/admin/AiCreateDialog';
import type { Resource } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminResourcesPage() {
  const router = useRouter();
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);

  const fetchResources = useCallback(async () => {
    setIsLoading(true);
    if (!supabase) {
      // Demo mode — show empty list
      setResources([]);
      setIsLoading(false);
      return;
    }
    let query = supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: false });

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }
    if (search) {
      query = query.or(`title.ilike.%${search}%,classic_name.ilike.%${search}%`);
    }

    const { data } = await query.limit(100);
    setResources((data as Resource[]) || []);
    setIsLoading(false);
  }, [search, statusFilter]);

  useEffect(() => { fetchResources(); }, [fetchResources]);

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    if (supabase) await supabase.from('resources').delete().eq('id', id);
    setResources((prev) => prev.filter((r) => r.id !== id));
    setDeleteId(null);
    setIsDeleting(false);
  };

  const statusOptions = [
    { value: 'all', label: '全部' },
    { value: 'published', label: '已发布' },
    { value: 'draft', label: '草稿' },
    { value: 'archived', label: '已归档' },
  ];

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索典籍名称..."
              className="input-field pl-9 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto text-sm"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAiDialogOpen(true)}
            className="btn-secondary text-sm flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            AI 智能创作
          </button>
          <Link href="/admin/resources/new" className="btn-primary text-sm whitespace-nowrap">
            <Plus className="w-4 h-4 inline mr-1" />
            添加典籍
          </Link>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="card p-6">
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 skeleton rounded" />
            ))}
          </div>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {resources.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-subtle bg-paper-50">
                    <th className="text-left py-3 px-4 font-medium text-secondary text-xs">典籍</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden sm:table-cell">分类</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden md:table-cell">积分</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden md:table-cell">浏览</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden lg:table-cell">状态</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden lg:table-cell">更新</th>
                    <th className="text-right py-3 px-4 font-medium text-secondary text-xs">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-subtle">
                  {resources.map((r) => (
                    <tr key={r.id} className="hover:bg-paper-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded bg-paper-200 overflow-hidden shrink-0">
                            {r.cover_url ? (
                              <img src={r.cover_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <BookOpen className="w-4 h-4 text-paper-400" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-primary truncate max-w-[200px]">{r.title}</div>
                            <div className="text-xs text-secondary">{r.classic_name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-secondary hidden sm:table-cell">
                        {r.category?.name || '-'}
                      </td>
                      <td className="py-3 px-4 text-xs hidden md:table-cell">
                        <span className="text-brand-600 font-medium">{r.points_cost}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-secondary hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          <Eye className="w-3 h-3" /> {formatNumber(r.view_count)}
                        </div>
                      </td>
                      <td className="py-3 px-4 hidden lg:table-cell">
                        <span className={cn(
                          'text-xs px-2 py-0.5 rounded-full font-medium',
                          r.status === 'published' && 'bg-success-light text-success',
                          r.status === 'draft' && 'bg-warning-light text-warning',
                          r.status === 'archived' && 'bg-paper-200 text-paper-600',
                        )}>
                          {r.status === 'published' && '已发布'}
                          {r.status === 'draft' && '草稿'}
                          {r.status === 'archived' && '已归档'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-secondary hidden lg:table-cell">{timeAgo(r.updated_at)}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => router.push(`/admin/resources/${r.id}`)}
                            className="p-1.5 rounded hover:bg-paper-200 text-paper-500 hover:text-brand-500"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteId(deleteId === r.id ? null : r.id)}
                            className="p-1.5 rounded hover:bg-error-light text-paper-500 hover:text-error"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {deleteId === r.id && (
                          <div className="mt-2 flex items-center gap-2 justify-end">
                            <span className="text-xs text-error">确认删除？</span>
                            <button onClick={() => handleDelete(r.id)} disabled={isDeleting} className="text-xs text-error font-medium">
                              删除
                            </button>
                            <button onClick={() => setDeleteId(null)} className="text-xs text-paper-500">取消</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <BookOpen className="w-10 h-10 text-paper-400 mx-auto mb-3" />
              <p className="text-secondary mb-4">
                {search ? `没有找到 "${search}" 相关的典籍` : '还没有添加典籍'}
              </p>
              <Link href="/admin/resources/new" className="btn-primary text-sm">
                <Plus className="w-4 h-4 inline mr-1" />
                添加第一本典籍
              </Link>
            </div>
          )}
        </div>
      )}

      {/* AI 智能创作对话框 */}
      <AiCreateDialog
        open={aiDialogOpen}
        onClose={() => { setAiDialogOpen(false); fetchResources(); }}
      />
    </div>
  );
}
