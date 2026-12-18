'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Coins, TrendingUp, TrendingDown, RotateCcw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { EmptyState } from '@/components/ui/EmptyState';
import { timeAgo, cn, formatNumber } from '@/lib/utils/cn';
import type { PointLog } from '@/types';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch {}

export default function PointsPage() {
  const { user } = useAuthStore();
  const [logs, setLogs] = useState<PointLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'earn' | 'spend' | 'recharge'>('all');

  useEffect(() => {
    if (!user || !supabase) return;
    const fetchLogs = async () => {
      setIsLoading(true);
      let query = supabase
        .from('point_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (filter !== 'all') {
        query = query.eq('type', filter);
      }

      const { data } = await query;
      setLogs((data as PointLog[]) || []);
      setIsLoading(false);
    };
    fetchLogs();
  }, [user, filter]);

  if (!user) {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16">
        <EmptyState title="请先登录" description="登录后查看积分明细" actionLabel="去登录" actionHref="/login" />
      </div>
    );
  }

  const actionLabels: Record<string, string> = {
    sign_in: '每日签到',
    browse: '浏览典籍',
    comment: '发表评论',
    exam: '考试奖励',
    download: '下载资源',
    recharge: '积分充值',
    system: '系统操作',
    register_bonus: '注册奖励',
  };

  return (
    <div className="max-w-[640px] mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/profile" className="text-paper-500 hover:text-brand-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-serif text-xl font-semibold text-primary">积分明细</h1>
      </div>

      {/* Balance card */}
      <div className="card p-5 mb-6 bg-brand-50 border-brand-200">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-brand-600 mb-1">当前积分</div>
            <div className="text-3xl font-bold text-brand-700">{user.points}</div>
          </div>
          <div className="flex gap-2">
            <Link href="/profile/recharge" className="btn-primary text-sm">
              充值
            </Link>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: 'all' as const, label: '全部' },
          { key: 'earn' as const, label: '获取' },
          { key: 'spend' as const, label: '消耗' },
          { key: 'recharge' as const, label: '充值' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
              filter === tab.key
                ? 'bg-brand-500 text-white'
                : 'bg-paper-200 text-secondary hover:bg-paper-300'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Log list */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="flex justify-between">
                <div className="h-4 skeleton rounded w-1/3" />
                <div className="h-4 skeleton rounded w-20" />
              </div>
              <div className="h-3 skeleton rounded w-1/2 mt-2" />
            </div>
          ))}
        </div>
      ) : logs.length > 0 ? (
        <div className="space-y-3">
          {logs.map((log) => (
            <div key={log.id} className="card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center',
                  log.type === 'earn' && 'bg-success-light text-success',
                  log.type === 'spend' && 'bg-error-light text-error',
                  log.type === 'recharge' && 'bg-brand-100 text-brand-600',
                )}>
                  {log.type === 'earn' && <TrendingUp className="w-4 h-4" />}
                  {log.type === 'spend' && <TrendingDown className="w-4 h-4" />}
                  {log.type === 'recharge' && <Coins className="w-4 h-4" />}
                </div>
                <div>
                  <div className="text-sm font-medium text-primary">
                    {actionLabels[log.action] || log.action}
                  </div>
                  <div className="text-xs text-paper-500">{timeAgo(log.created_at)}</div>
                </div>
              </div>
              <div className="text-right">
                <div className={cn(
                  'text-sm font-semibold',
                  log.points > 0 ? 'text-success' : 'text-error'
                )}>
                  {log.points > 0 ? '+' : ''}{log.points}
                </div>
                <div className="text-xs text-paper-500">余额 {log.balance}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<RotateCcw className="w-8 h-8" />}
          title="暂无记录"
          description="开始浏览典籍、参与考试来获取积分吧"
        />
      )}
    </div>
  );
}
