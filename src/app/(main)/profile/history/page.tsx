'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, Eye } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { EmptyState } from '@/components/ui/EmptyState';
import { timeAgo } from '@/lib/utils/cn';
import type { ViewLog, Resource } from '@/types';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch {}

export default function HistoryPage() {
  const { user } = useAuthStore();
  const [logs, setLogs] = useState<(ViewLog & { resource?: Partial<Resource> })[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !supabase) return;
    const fetchHistory = async () => {
      setIsLoading(true);
      const { data } = await supabase
        .from('view_logs')
        .select('*, resources(title, subtitle, cover_url, classic_name)')
        .eq('user_id', user.id)
        .order('viewed_at', { ascending: false })
        .limit(50);

      setLogs((data as (ViewLog & { resource?: Partial<Resource> })[]) || []);
      setIsLoading(false);
    };
    fetchHistory();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16">
        <EmptyState title="请先登录" description="登录后查看浏览历史" actionLabel="去登录" actionHref="/login" />
      </div>
    );
  }

  return (
    <div className="max-w-[640px] mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/profile" className="text-paper-500 hover:text-brand-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-serif text-xl font-semibold text-primary">浏览历史</h1>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 skeleton rounded" />
                <div className="flex-1">
                  <div className="h-4 skeleton rounded w-1/2 mb-1" />
                  <div className="h-3 skeleton rounded w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : logs.length > 0 ? (
        <div className="space-y-3">
          {logs.map((log) => (
            <Link
              key={log.id}
              href={`/classic/${log.resource_id}`}
              className="card p-4 flex items-center gap-4 hover:border-brand-200 transition-all"
            >
              {/* Thumbnail */}
              <div className="w-12 h-12 rounded-lg bg-paper-200 flex items-center justify-center shrink-0 overflow-hidden">
                {log.resource?.cover_url ? (
                  <img src={log.resource.cover_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-serif text-lg text-paper-400">
                    {log.resource?.classic_name?.[0] || '典'}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-primary truncate">
                  {log.resource?.title || '未知典籍'}
                </div>
                {log.resource?.subtitle && (
                  <div className="text-xs text-secondary truncate">{log.resource.subtitle}</div>
                )}
              </div>

              <div className="text-right shrink-0">
                <div className="text-xs text-paper-500 flex items-center gap-1 justify-end">
                  <Clock className="w-3 h-3" />
                  {timeAgo(log.viewed_at)}
                </div>
                {log.progress_percent > 0 && (
                  <div className="text-xs text-brand-600 mt-0.5">
                    已读 {log.progress_percent}%
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Eye className="w-8 h-8" />}
          title="暂无浏览记录"
          description="开始探索典籍吧"
          actionLabel="去首页"
          actionHref="/"
        />
      )}
    </div>
  );
}
