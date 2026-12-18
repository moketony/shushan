'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Star, Trophy, Coins, FileText, Clock, ChevronRight, LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { timeAgo, cn } from '@/lib/utils/cn';
import type { Resource, ExamRecord, ViewLog } from '@/types';
import { MOCK_EXAM_RECORDS, MOCK_VIEW_LOGS, MOCK_USER } from '@/lib/mock-data';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch { /* Supabase not configured */ }

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const router = useRouter();
  const [recentViews, setRecentViews] = useState<(ViewLog & { resource?: Partial<Resource> })[]>([]);
  const [recentExams, setRecentExams] = useState<ExamRecord[]>([]);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [leaderboardEntry, setLeaderboardEntry] = useState<{ total_points: number; resources_tested: number; avg_accuracy: number } | null>(null);

  // 演示模式：没有登录时展示 mock 数据
  const displayUser = user || MOCK_USER;
  const isDemo = !user;

  useEffect(() => {
    if (!user) {
      // 演示模式：直接加载 mock 数据
      setRecentViews(MOCK_VIEW_LOGS);
      setRecentExams(MOCK_EXAM_RECORDS);
      setFavoriteCount(8);
      setLeaderboardEntry({ total_points: 850, resources_tested: 5, avg_accuracy: 0.82 });
      return;
    }

    const fetchData = async () => {
      try {
        if (!supabase) throw new Error('no-supabase');
        const [views, exams, favs, lb] = await Promise.all([
          supabase.from('view_logs').select('*, resources(title, cover_url)').eq('user_id', user.id).order('viewed_at', { ascending: false }).limit(5),
          supabase.from('exam_records').select('*').eq('user_id', user.id).order('submitted_at', { ascending: false }).limit(5),
          supabase.from('favorites').select('id', { count: 'exact' }).eq('user_id', user.id),
          supabase.from('leaderboard_snapshots').select('total_points, resources_tested, avg_accuracy').eq('user_id', user.id).maybeSingle(),
        ]);
        const viewData = views.data || [];
        const examData = exams.data || [];
        setRecentViews(viewData.length > 0 ? (viewData as (ViewLog & { resource?: Partial<Resource> })[]) : MOCK_VIEW_LOGS);
        setRecentExams(examData.length > 0 ? (examData as ExamRecord[]) : MOCK_EXAM_RECORDS);
        setFavoriteCount(favs.count || 0);
        setLeaderboardEntry(lb.data as { total_points: number; resources_tested: number; avg_accuracy: number } | null);
      } catch {
        setRecentViews(MOCK_VIEW_LOGS);
        setRecentExams(MOCK_EXAM_RECORDS);
        setFavoriteCount(8);
        setLeaderboardEntry({ total_points: 850, resources_tested: 5, avg_accuracy: 0.82 });
      }
    };
    fetchData();
  }, [user]);

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    router.push('/');
    router.refresh();
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 py-6">
      {/* 演示模式提示 */}
      {isDemo && (
        <div className="bg-brand-50 border border-brand-200 rounded-lg px-4 py-3 mb-4 text-sm text-brand-700 flex items-center justify-between">
          <span>🎭 演示模式 — 以下为示例数据展示效果</span>
          <Link href="/login" className="font-medium underline hover:no-underline">登录体验完整功能 →</Link>
        </div>
      )}

      {/* Profile Header */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-xl font-semibold">
            {displayUser.nickname?.[0] || '典'}
          </div>
          <div className="flex-1">
            <h1 className="font-serif text-xl font-semibold text-primary">{displayUser.nickname || '典籍读者'}</h1>
            <p className="text-sm text-secondary">{displayUser.email}</p>
            {displayUser.tags && displayUser.tags.length > 0 && (
              <div className="flex gap-1.5 mt-2 flex-wrap">
                {displayUser.tags.map((tag) => (
                  <span key={tag} className="tag text-xs">{tag}</span>
                ))}
              </div>
            )}
          </div>
          {user && (
            <button onClick={handleLogout} className="p-2 rounded-lg text-paper-400 hover:text-error hover:bg-error/5 transition-colors" aria-label="退出登录">
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <Link href="/profile/points" className="card p-4 text-center hover:border-brand-300 transition-all group">
          <Coins className="w-6 h-6 text-brand-500 mx-auto mb-1" />
          <div className="text-xl font-bold text-primary group-hover:text-brand-600">{displayUser.points}</div>
          <div className="text-xs text-secondary">积分余额</div>
        </Link>
        <Link href="/leaderboard" className="card p-4 text-center hover:border-brand-300 transition-all group">
          <Trophy className="w-6 h-6 text-accent-500 mx-auto mb-1" />
          <div className="text-xl font-bold text-primary group-hover:text-brand-600">{leaderboardEntry?.total_points || 0}</div>
          <div className="text-xs text-secondary">学识值</div>
        </Link>
        <Link href="/profile/favorites" className="card p-4 text-center hover:border-brand-300 transition-all group">
          <Star className="w-6 h-6 text-accent-500 mx-auto mb-1" />
          <div className="text-xl font-bold text-primary group-hover:text-brand-600">{favoriteCount}</div>
          <div className="text-xs text-secondary">收藏典籍</div>
        </Link>
        <Link href="/profile/exams" className="card p-4 text-center hover:border-brand-300 transition-all group">
          <FileText className="w-6 h-6 text-brand-500 mx-auto mb-1" />
          <div className="text-xl font-bold text-primary group-hover:text-brand-600">{leaderboardEntry?.resources_tested || 0}</div>
          <div className="text-xs text-secondary">已测典籍</div>
        </Link>
      </div>

      {/* Quick Links */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <Link href="/profile/points" className="card p-4 flex items-center justify-between hover:border-brand-200 transition-all">
          <div className="flex items-center gap-3">
            <Coins className="w-5 h-5 text-brand-500" />
            <div>
              <div className="font-medium text-primary text-sm">积分明细</div>
              <div className="text-xs text-secondary">查看获取 / 消耗记录</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-paper-400" />
        </Link>
        <Link href="/profile/recharge" className="card p-4 flex items-center justify-between hover:border-brand-200 transition-all">
          <div className="flex items-center gap-3">
            <Coins className="w-5 h-5 text-accent-500" />
            <div>
              <div className="font-medium text-primary text-sm">充值积分</div>
              <div className="text-xs text-secondary">¥9.9 起 · 联系客服到账</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-paper-400" />
        </Link>
        <Link href="/profile/history" className="card p-4 flex items-center justify-between hover:border-brand-200 transition-all">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-paper-500" />
            <div>
              <div className="font-medium text-primary text-sm">浏览历史</div>
              <div className="text-xs text-secondary">最近阅读的典籍</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-paper-400" />
        </Link>
        <Link href="/profile/favorites" className="card p-4 flex items-center justify-between hover:border-brand-200 transition-all">
          <div className="flex items-center gap-3">
            <Star className="w-5 h-5 text-accent-500" />
            <div>
              <div className="font-medium text-primary text-sm">我的收藏</div>
              <div className="text-xs text-secondary">已收藏 {favoriteCount} 本典籍</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-paper-400" />
        </Link>
      </div>

      {/* Recent Exams */}
      {recentExams.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-lg font-semibold text-primary">最近考试</h2>
            <Link href="/profile/exams" className="text-sm text-brand-500 hover:text-brand-600">查看全部</Link>
          </div>
          <div className="space-y-3">
            {recentExams.slice(0, 3).map((exam) => (
              <div key={exam.id} className="card p-4 flex items-center justify-between hover:border-brand-200 transition-all">
                <div>
                  <div className="font-medium text-primary text-sm">
                    得分 {exam.user_score} / {exam.total_score} 分
                  </div>
                  <div className="text-xs text-secondary mt-0.5">
                    正确率 {(exam.accuracy * 100).toFixed(0)}% · 用时 {Math.floor(exam.duration_seconds / 60)} 分钟 · {timeAgo(exam.submitted_at)}
                  </div>
                </div>
                <div className={cn(
                  'text-lg font-bold',
                  exam.accuracy >= 0.8 ? 'text-success' : exam.accuracy >= 0.6 ? 'text-warning' : 'text-error'
                )}>
                  {(exam.accuracy * 100).toFixed(0)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Views */}
      {recentViews.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-lg font-semibold text-primary flex items-center gap-2">
              <Clock className="w-4 h-4 text-paper-500" />
              最近浏览
            </h2>
            <Link href="/profile/history" className="text-sm text-brand-500 hover:text-brand-600">查看全部</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentViews.map((log) => (
              <Link key={log.id} href={`/classic/${log.resource_id}`} className="card p-3 flex items-center gap-3 hover:border-brand-200 transition-all">
                <div className="w-10 h-12 rounded overflow-hidden bg-paper-200 shrink-0">
                  {log.resource?.cover_url ? (
                    <img src={log.resource.cover_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-paper-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-primary truncate">
                    {log.resource?.title || '未知典籍'}
                  </div>
                  {log.progress_percent !== undefined && (
                    <div className="mt-1.5">
                      <div className="h-1 bg-paper-200 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-400 rounded-full" style={{ width: `${log.progress_percent}%` }} />
                      </div>
                      <div className="text-xs text-paper-500 mt-0.5">已读 {log.progress_percent}%</div>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
