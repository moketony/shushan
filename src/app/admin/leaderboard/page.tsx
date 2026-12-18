'use client';

import { useEffect, useState } from 'react';
import { Trophy, RefreshCw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { LeaderboardSnapshot } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminLeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardSnapshot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState('total');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      if (!supabase) { setEntries([]); setIsLoading(false); return; }
      const sortField = period === 'weekly' ? 'weekly_points' : period === 'monthly' ? 'monthly_points' : 'total_points';
      const { data } = await supabase
        .from('leaderboard_snapshots')
        .select('*, profiles(nickname, email, avatar_url)')
        .order(sortField, { ascending: false })
        .limit(50);

      setEntries((data as LeaderboardSnapshot[]) || []);
      setIsLoading(false);
    };
    fetchData();
  }, [period]);

  const periodLabels = { total: '总榜', monthly: '月榜', weekly: '周榜' };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-xl font-semibold text-primary">天梯榜管理</h1>
        <button className="btn-secondary text-sm">
          <RefreshCw className="w-4 h-4 inline mr-1" />刷新排行
        </button>
      </div>

      {/* Period tabs */}
      <div className="flex gap-2 mb-6">
        {Object.entries(periodLabels).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setPeriod(key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              period === key ? 'bg-brand-500 text-white' : 'bg-paper-200 text-secondary hover:bg-paper-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="card p-6 space-y-3">
          {Array.from({ length: 10 }).map((_, i) => <div key={i} className="h-12 skeleton rounded" />)}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-subtle bg-paper-50">
                  <th className="text-left py-3 px-4 font-medium text-secondary text-xs w-12">排名</th>
                  <th className="text-left py-3 px-4 font-medium text-secondary text-xs">用户</th>
                  <th className="text-right py-3 px-4 font-medium text-secondary text-xs">学识值</th>
                  <th className="text-right py-3 px-4 font-medium text-secondary text-xs hidden sm:table-cell">考试次数</th>
                  <th className="text-right py-3 px-4 font-medium text-secondary text-xs hidden md:table-cell">平均正确率</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {entries.map((entry, i) => {
                  const rank = i + 1;
                  const medals: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };
                  const points = period === 'weekly' ? entry.weekly_points : period === 'monthly' ? entry.monthly_points : entry.total_points;
                  return (
                    <tr key={entry.id} className="hover:bg-paper-50">
                      <td className="py-3 px-4">
                        <span className="text-lg">{medals[rank] || rank}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-xs font-medium">
                            {(entry.user?.nickname || '?')[0]}
                          </div>
                          <span className="text-sm font-medium text-primary">{entry.user?.nickname || '-'}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-sm font-semibold text-brand-600">{points}</span>
                      </td>
                      <td className="py-3 px-4 text-right text-xs hidden sm:table-cell">{entry.exams_completed}</td>
                      <td className="py-3 px-4 text-right text-xs hidden md:table-cell">{(entry.avg_accuracy * 100).toFixed(0)}%</td>
                    </tr>
                  );
                })}
                {entries.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-secondary text-sm">暂无排行数据</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
