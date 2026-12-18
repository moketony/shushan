'use client';

import { useEffect, useState } from 'react';
import { Search, Eye, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { timeAgo, formatNumber } from '@/lib/utils/cn';
import type { Comment } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('visible');

  const fetchComments = async () => {
    setIsLoading(true);
    if (!supabase) { setComments([]); setIsLoading(false); return; }
    let query = supabase
      .from('comments')
      .select('*, profiles(id, nickname, avatar_url), resources(title)')
      .order('created_at', { ascending: false })
      .limit(100);

    if (statusFilter !== 'all') query = query.eq('status', statusFilter);

    const { data } = await query;
    setComments((data as Comment[]) || []);
    setIsLoading(false);
  };

  useEffect(() => { fetchComments(); }, [statusFilter]);

  const toggleStatus = async (id: string, newStatus: string) => {
    if (supabase) await supabase.from('comments').update({ status: newStatus }).eq('id', id);
    setComments((prev) => prev.map((c) => c.id === id ? { ...c, status: newStatus as Comment['status'] } : c));
  };

  const deleteComment = async (id: string) => {
    if (supabase) await supabase.from('comments').delete().eq('id', id);
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const filteredComments = search
    ? comments.filter((c) => c.content.includes(search) || c.user?.nickname?.includes(search))
    : comments;

  return (
    <div>
      <h1 className="font-serif text-xl font-semibold text-primary mb-6">评论管理</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索评论..." className="input-field pl-9 text-sm" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto text-sm">
          <option value="all">全部状态</option>
          <option value="visible">可见</option>
          <option value="hidden">已隐藏</option>
          <option value="deleted">已删除</option>
        </select>
      </div>

      {isLoading ? (
        <div className="card p-6 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 skeleton rounded" />)}
        </div>
      ) : (
        <div className="card overflow-hidden">
          {filteredComments.length > 0 ? (
            <div className="divide-y divide-subtle">
              {filteredComments.map((comment) => (
                <div key={comment.id} className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-xs font-medium">
                          {(comment.user?.nickname || '?')[0]}
                        </div>
                        <span className="text-sm font-medium text-primary">{comment.user?.nickname || '匿名'}</span>
                        <span className="text-xs text-paper-500">{timeAgo(comment.created_at)}</span>
                      </div>
                      <p className="text-sm text-secondary mb-2">{comment.content}</p>
                      <div className="flex items-center gap-2 text-xs text-paper-500">
                        <span>典籍：{(comment as Comment & { resources?: { title: string } }).resources?.title || '-'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {comment.status === 'visible' ? (
                        <button onClick={() => toggleStatus(comment.id, 'hidden')} className="p-1.5 rounded hover:bg-warning-light text-paper-500 hover:text-warning" title="隐藏">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button onClick={() => toggleStatus(comment.id, 'visible')} className="p-1.5 rounded hover:bg-success-light text-paper-500 hover:text-success" title="恢复可见">
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button onClick={() => deleteComment(comment.id)} className="p-1.5 rounded hover:bg-error-light text-paper-500 hover:text-error" title="删除">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-secondary text-sm">没有找到评论</div>
          )}
        </div>
      )}
    </div>
  );
}
