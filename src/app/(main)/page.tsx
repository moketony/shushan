'use client';

import { useAuthStore } from '@/stores';
import Link from 'next/link';
import { Trophy, BookOpen, Sparkles, ArrowRight, ChevronRight } from 'lucide-react';
import { ResourceCard, ResourceCardSkeleton } from '@/components/ui/ResourceCard';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState, useCallback } from 'react';
import type { Resource, Category } from '@/types';
import { MOCK_RESOURCES, MOCK_CATEGORIES, MOCK_TOP_USERS } from '@/lib/mock-data';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch { /* Supabase not configured */ }

export default function HomePage() {
  const { user } = useAuthStore();
  const [resources, setResources] = useState<Resource[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [topUsers, setTopUsers] = useState<Array<{ nickname: string; knowledge_points: number }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      if (!supabase) throw new Error('no-supabase');

      const [resRes, catRes, lbRes] = await Promise.all([
        supabase
          .from('resources')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false })
          .limit(12),
        supabase
          .from('categories')
          .select('*')
          .is('parent_id', null)
          .order('sort_order'),
        supabase
          .from('leaderboard_snapshots')
          .select('total_points, profiles!inner(nickname)')
          .order('total_points', { ascending: false })
          .limit(5),
      ]);

      const resData = (resRes.data as Resource[]) || [];
      const catData = (catRes.data as Category[]) || [];

      // 如果数据库为空，也降级到 mock 数据
      setResources(resData.length > 0 ? resData : MOCK_RESOURCES);
      setCategories(catData.length > 0 ? catData : MOCK_CATEGORIES);
      setTopUsers(
        ((lbRes.data as Array<{ total_points: number; profiles: Array<{ nickname: string }> }>) || []).length > 0
          ? ((lbRes.data as Array<{ total_points: number; profiles: Array<{ nickname: string }> }>) || []).map(
              (item) => ({ nickname: item.profiles[0]?.nickname || '匿名', knowledge_points: item.total_points })
            )
          : MOCK_TOP_USERS.slice(0, 5).map((u) => ({ nickname: u.nickname, knowledge_points: u.knowledge_points }))
      );
    } catch {
      // 降级到 mock 数据
      setResources(MOCK_RESOURCES);
      setCategories(MOCK_CATEGORIES);
      setTopUsers(MOCK_TOP_USERS.slice(0, 5).map((u) => ({ nickname: u.nickname, knowledge_points: u.knowledge_points })));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      {/* Hero Section */}
      <section className="mb-10">
        <div className="bg-gradient-to-br from-brand-50 via-paper-50 to-accent-300/10 rounded-2xl p-8 md:p-12 text-center">
          <Sparkles className="w-10 h-10 text-brand-400 mx-auto mb-4" />
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-primary mb-3">
            让 AI 替你啃古籍
          </h1>
          <p className="text-secondary text-lg mb-2 max-w-lg mx-auto">
            你只负责收获智慧
          </p>
          <p className="text-paper-500 text-sm mb-6 max-w-md mx-auto">
            白话译文 · 思维导图 · 精华摘要 · 分级阅读 · 金句卡片 — AI 多维度解读国学经典
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/category/guoxue" className="btn-primary text-sm px-6 py-2.5">
              <BookOpen className="w-4 h-4 inline mr-1" />
              开始探索
            </Link>
            {user && (
              <Link href="/feed" className="btn-secondary text-sm px-6 py-2.5">
                今日发现
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Quick Category Entry */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl font-semibold text-primary">分类浏览</h2>
          <Link href="/category/guoxue" className="text-sm text-brand-500 hover:text-brand-600 flex items-center gap-1">
            查看全部 <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="card p-5 text-center hover:border-brand-300 transition-all group"
            >
              <div className="text-2xl mb-2">
                {cat.icon || (cat.slug === 'guoxue' ? '📜' : cat.slug === 'fudao' ? '📝' : '📦')}
              </div>
              <div className="font-medium text-primary text-sm group-hover:text-brand-600 transition-colors">{cat.name}</div>
              {cat.description && (
                <div className="text-xs text-paper-500 mt-1 hidden sm:block line-clamp-1">{cat.description}</div>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Resources */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl font-semibold text-primary">最新上架</h2>
          <Link href="/category/guoxue" className="text-sm text-brand-500 hover:text-brand-600 flex items-center gap-1">
            更多 <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ResourceCardSkeleton key={i} />
            ))}
          </div>
        ) : resources.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {resources.map((res) => (
              <ResourceCard key={res.id} resource={res} />
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center text-secondary">
            <BookOpen className="w-12 h-12 mx-auto mb-3 text-paper-400" />
            <p>还没有上架资源，敬请期待</p>
          </div>
        )}
      </section>

      {/* Leaderboard Preview */}
      {topUsers.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-semibold text-primary flex items-center gap-2">
              <Trophy className="w-5 h-5 text-accent-500" />
              学识榜 TOP 5
            </h2>
            <Link href="/leaderboard" className="text-sm text-brand-500 hover:text-brand-600 flex items-center gap-1">
              完整榜单 <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="card divide-y divide-subtle">
            {topUsers.map((u, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3">
                <span className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                  i === 0 ? 'bg-accent-500 text-white' :
                  i === 1 ? 'bg-paper-400 text-white' :
                  i === 2 ? 'bg-accent-300 text-white' :
                  'bg-paper-200 text-paper-500'
                )}>
                  {i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}
                </span>
                <span className="flex-1 font-medium text-primary text-sm">{u.nickname}</span>
                <span className="text-sm text-brand-600 font-medium">{u.knowledge_points.toLocaleString()} 学识值</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Feed link for logged in users */}
      {user && (
        <section className="mb-10">
          <Link href="/feed" className="card block p-6 bg-gradient-to-r from-brand-50 to-transparent hover:border-brand-300 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-semibold text-primary mb-1">
                  🎯 今日发现
                </h2>
                <p className="text-sm text-secondary">
                  根据你的兴趣，每日为你推荐精选典籍
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-brand-400" />
            </div>
          </Link>
        </section>
      )}
    </div>
  );
}

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}
