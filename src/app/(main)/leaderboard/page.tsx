'use client';

import { useEffect, useState } from 'react';
import { Trophy, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { cn } from '@/lib/utils/cn';
import type { LeaderboardSnapshot } from '@/types';
import { MOCK_TOP_USERS } from '@/lib/mock-data';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch { /* Supabase not configured */ }

type BoardType = 'total' | 'monthly' | 'weekly';

type BoardEntry = Partial<LeaderboardSnapshot> & {
  nickname?: string;
  resources_tested?: number;
  avg_accuracy?: number;
  badges?: string[];
  total_points?: number;
  monthly_points?: number;
  weekly_points?: number;
};

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [boardType, setBoardType] = useState<BoardType>('total');
  const [entries, setEntries] = useState<BoardEntry[]>([]);
  const [myRank, setMyRank] = useState<Partial<LeaderboardSnapshot> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBoard = async () => {
      setIsLoading(true);
      try {
        if (!supabase) throw new Error('no-supabase');

        const orderCol = boardType === 'total' ? 'total_points' : boardType === 'monthly' ? 'monthly_points' : 'weekly_points';
        const { data } = await supabase
          .from('leaderboard_snapshots')
          .select('*, profiles!inner(nickname, avatar_url)')
          .order(orderCol, { ascending: false })
          .limit(100);

        if (data && data.length > 0) {
          setEntries(data.map((e: Record<string, unknown>) => ({
            ...e,
            nickname: (e.profiles as { nickname: string })?.nickname || '匿名',
          })) as BoardEntry[]);
        } else {
          throw new Error('empty');
        }

        if (user) {
          const { data: my } = await supabase
            .from('leaderboard_snapshots')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle();
          setMyRank(my as LeaderboardSnapshot);
        }
      } catch {
        // Mock 数据降级
        const mockEntries: BoardEntry[] = MOCK_TOP_USERS.map((u, i) => ({
          user_id: `mock-${i}`,
          nickname: u.nickname,
          total_points: u.knowledge_points,
          monthly_points: Math.round(u.knowledge_points * (0.3 + Math.random() * 0.2)),
          weekly_points: Math.round(u.knowledge_points * (0.08 + Math.random() * 0.05)),
          resources_tested: u.resources_tested,
          avg_accuracy: u.avg_accuracy,
          badges: u.badges,
        }));
        // 按当前 tab 排序
        const sortKey = boardType === 'total' ? 'total_points' : boardType === 'monthly' ? 'monthly_points' : 'weekly_points';
        mockEntries.sort((a, b) => (b[sortKey] as number) - (a[sortKey] as number));
        setEntries(mockEntries);
      }
      setIsLoading(false);
    };
    fetchBoard();
  }, [boardType, user]);

  const tabs: { key: BoardType; label: string }[] = [
    { key: 'total', label: '总榜' },
    { key: 'monthly', label: '月榜' },
    { key: 'weekly', label: '周榜' },
  ];

  return (
    <div className="max-w-[960px] mx-auto px-4 py-6">
      <div className="text-center mb-8">
        <Trophy className="w-10 h-10 text-accent-500 mx-auto mb-3" />
        <h1 className="font-serif text-2xl font-semibold text-primary">学识榜</h1>
        <p className="text-sm text-secondary mt-1">以考促学，看看谁才是真正的典籍达人</p>
      </div>

      {/* Tab Switch */}
      <div className="flex justify-center mb-6">
        <div className="flex bg-paper-100 rounded-lg p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setBoardType(tab.key)}
              className={cn(
                'px-6 py-2 rounded-md text-sm font-medium transition-all',
                boardType === tab.key ? 'bg-white shadow-sm text-brand-600' : 'text-paper-500 hover:text-secondary'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* My Rank */}
      {myRank && (
        <div className="card p-4 mb-6 bg-brand-50/50 border-brand-200">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold">
              <User className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-primary text-sm">我的排名</div>
              <div className="text-xs text-secondary">
                学识值 {myRank.total_points} · 已测 {myRank.resources_tested} 本典籍 · 正确率 {((myRank.avg_accuracy || 0) * 100).toFixed(0)}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-14 skeleton rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="card divide-y divide-subtle overflow-hidden">
          {entries.map((entry, index) => {
            const rank = index + 1;
            const pts = boardType === 'total' ? entry.total_points : boardType === 'monthly' ? entry.monthly_points : entry.weekly_points;
            return (
              <div
                key={entry.user_id || index}
                className={cn(
                  'flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-paper-50',
                  user?.id === entry.user_id && 'bg-brand-50/50'
                )}
              >
                {/* Rank */}
                <div className="w-10 shrink-0 text-center">
                  {rank <= 3 ? (
                    <span className="text-xl">
                      {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                    </span>
                  ) : (
                    <span className="text-sm font-medium text-paper-500">{rank}</span>
                  )}
                </div>

                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-sm font-medium shrink-0">
                  {(entry.nickname || '?')[0]}
                </div>

                {/* User */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-primary text-sm truncate">{entry.nickname || '匿名'}</div>
                  <div className="text-xs text-secondary">
                    已测 {entry.resources_tested || 0} 本 · 正确率 {((entry.avg_accuracy || 0) * 100).toFixed(0)}%
                  </div>
                </div>

                {/* Badges */}
                {entry.badges && entry.badges.length > 0 && (
                  <div className="hidden sm:flex gap-0.5">
                    {entry.badges.map((badge, bi) => (
                      <span key={bi} className="text-base">{badge}</span>
                    ))}
                  </div>
                )}

                {/* Points */}
                <div className="text-right shrink-0">
                  <div className="font-semibold text-brand-600">{(pts || 0).toLocaleString()}</div>
                  <div className="text-[10px] text-paper-500">学识值</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
