'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen, Users, MessageSquare, FileText, Trophy, Coins,
  TrendingUp, Eye, Download, Activity, BarChart3, Sparkles
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatNumber, timeAgo } from '@/lib/utils/cn';
import type { DashboardStats } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [recentUsers, setRecentUsers] = useState<Array<{ id: string; email: string; nickname: string; created_at: string }>>([]);
  const [recentResources, setRecentResources] = useState<Array<{ id: string; title: string; view_count: number; created_at: string }>>([]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      // Demo mode: use mock data when Supabase is not configured
      if (!supabase) {
        setStats({
          total_resources: 12,
          today_new_resources: 2,
          total_users: 38,
          today_new_users: 3,
          top_viewed: [],
          total_downloads: 0,
          total_exams: 156,
          avg_exam_score: 78,
          active_leaderboard_users: 0,
          today_recommend_shown: 0,
          today_points_earned: 0,
          today_points_spent: 0,
          total_recharge_amount: 0,
        });
        setRecentResources([
          { id: '1', title: '论语·学而篇精读', view_count: 1240, created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
          { id: '2', title: '道德经全文注解', view_count: 980, created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
          { id: '3', title: '孟子·梁惠王篇', view_count: 720, created_at: new Date(Date.now() - 8 * 86400000).toISOString() },
        ]);
        setRecentUsers([
          { id: 'u1', email: 'demo@example.com', nickname: '演示用户', created_at: new Date(Date.now() - 1 * 86400000).toISOString() },
          { id: 'u2', email: 'user2@example.com', nickname: '书香墨客', created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
        ]);
        setIsLoading(false);
        return;
      }

      try {
        const [
          { count: totalResources },
          { count: totalUsers },
          { count: totalComments },
          { count: totalExams },
          { data: recentRs },
          { data: recentUs },
        ] = await Promise.all([
          supabase.from('resources').select('*', { count: 'exact', head: true }),
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('comments').select('*', { count: 'exact', head: true }),
          supabase.from('exam_records').select('*', { count: 'exact', head: true }),
          supabase.from('resources').select('id, title, view_count, created_at').order('created_at', { ascending: false }).limit(5),
          supabase.from('profiles').select('id, email, nickname, created_at').order('created_at', { ascending: false }).limit(5),
        ]);

        // Today stats
        const today = new Date().toISOString().split('T')[0];
        const { count: todayResources } = await supabase
          .from('resources')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', today);
        const { count: todayUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', today);

        setStats({
          total_resources: totalResources || 0,
          today_new_resources: todayResources || 0,
          total_users: totalUsers || 0,
          today_new_users: todayUsers || 0,
          top_viewed: [],
          total_downloads: 0,
          total_exams: totalExams || 0,
          avg_exam_score: 0,
          active_leaderboard_users: 0,
          today_recommend_shown: 0,
          today_points_earned: 0,
          today_points_spent: 0,
          total_recharge_amount: 0,
        });
        setRecentResources((recentRs || []) as Array<{ id: string; title: string; view_count: number; created_at: string }>);
        setRecentUsers((recentUs || []) as Array<{ id: string; email: string; nickname: string; created_at: string }>);
      } catch {
        // Silently fail — already set loading false
      }
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const statCards = [
    { label: '典籍总数', value: stats?.total_resources || 0, sub: `今日 +${stats?.today_new_resources || 0}`, icon: BookOpen, color: 'text-brand-500', bg: 'bg-brand-50' },
    { label: '用户总数', value: stats?.total_users || 0, sub: `今日 +${stats?.today_new_users || 0}`, icon: Users, color: 'text-info', bg: 'bg-info-light' },
    { label: '评论总数', value: stats?.total_downloads || 0, sub: '待审核', icon: MessageSquare, color: 'text-accent-500', bg: 'bg-accent-300/10' },
    { label: '考试记录', value: stats?.total_exams || 0, sub: `平均分 ${stats?.avg_exam_score || 0}`, icon: FileText, color: 'text-success', bg: 'bg-success-light' },
  ];

  return (
    <div>
      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card p-4 animate-pulse">
                <div className="h-4 skeleton rounded w-1/2 mb-2" />
                <div className="h-8 skeleton rounded w-1/3" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-secondary">{card.label}</span>
                    <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${card.color}`} />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-primary">{formatNumber(card.value)}</div>
                  <div className="text-xs text-paper-500 mt-1">{card.sub}</div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent resources */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-lg font-semibold text-primary flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-brand-500" />
                  最新典籍
                </h2>
                <Link href="/admin/resources" className="text-sm text-brand-500">全部</Link>
              </div>
              <div className="space-y-3">
                {recentResources.map((r) => (
                  <Link key={r.id} href={`/admin/resources/${r.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-paper-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-primary truncate">{r.title}</div>
                      <div className="text-xs text-secondary">{timeAgo(r.created_at)}</div>
                    </div>
                    <div className="text-xs text-paper-500 flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {r.view_count}
                    </div>
                  </Link>
                ))}
                {recentResources.length === 0 && (
                  <p className="text-sm text-center text-paper-500 py-4">暂无典籍</p>
                )}
              </div>
            </div>

            {/* Recent users */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-lg font-semibold text-primary flex items-center gap-2">
                  <Users className="w-4 h-4 text-info" />
                  最新用户
                </h2>
                <Link href="/admin/users" className="text-sm text-brand-500">全部</Link>
              </div>
              <div className="space-y-3">
                {recentUsers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-paper-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-medium text-sm">
                        {(u.nickname || u.email)[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-primary">{u.nickname || u.email.split('@')[0]}</div>
                        <div className="text-xs text-secondary">{u.email}</div>
                      </div>
                    </div>
                    <div className="text-xs text-paper-500">{timeAgo(u.created_at)}</div>
                  </div>
                ))}
                {recentUsers.length === 0 && (
                  <p className="text-sm text-center text-paper-500 py-4">暂无用户</p>
                )}
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: '添加典籍', href: '/admin/resources/new', icon: BookOpen },
              { label: '用户管理', href: '/admin/users', icon: Users },
              { label: '题库管理', href: '/admin/exams', icon: FileText },
              { label: '积分管理', href: '/admin/points', icon: Coins },
              { label: '数据统计', href: '/admin/stats', icon: BarChart3 },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="card p-4 text-center hover:border-brand-300 transition-colors"
                >
                  <Icon className="w-5 h-5 mx-auto mb-2 text-paper-500" />
                  <span className="text-sm font-medium text-primary">{action.label}</span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
