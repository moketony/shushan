'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, Heart, SkipForward, Bookmark, Eye, Download, ChevronRight, RefreshCw, Tag as TagIcon, TrendingUp, Star } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber, cn } from '@/lib/utils/cn';
import type { Resource, RecommendSettings } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function FeedPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [resources, setResources] = useState<Resource[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [dailyRemaining, setDailyRemaining] = useState<number | null>(null);
  const [userTags, setUserTags] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showTagFilter, setShowTagFilter] = useState(false);
  const [error, setError] = useState('');

  const fetchResources = useCallback(async (tag?: string | null) => {
    setIsLoading(true);
    setError('');
    try {
      if (!user) return;

      // Get today's recommendation count
      const today = new Date().toISOString().split('T')[0];
      const { count: todayCount } = await supabase
        .from('recommend_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', today)
        .eq('action', 'shown');

      // Get daily card limit from settings
      const { data: settings } = await supabase
        .from('system_settings')
        .select('*')
        .eq('key', 'recommend_settings')
        .single();

      const recommendSettings: RecommendSettings = settings?.value || {
        daily_user_cards: 20,
        daily_guest_cards: 5,
        algorithm_mode: 'mixed',
        card_ratio: '3:4',
        tag_decay_days: 30,
        tag_clear_days: 90,
      };

      const maxCards = recommendSettings.daily_user_cards;
      const remaining = Math.max(0, maxCards - (todayCount || 0));
      setDailyRemaining(remaining);

      if (remaining <= 0) {
        setResources([]);
        setIsLoading(false);
        return;
      }

      // Build query based on user tags
      let query = supabase
        .from('resources')
        .select('*')
        .eq('status', 'published');

      if (tag) {
        // Filter by selected tag
        query = query.contains('tags', [tag]);
      } else if (userTags.length > 0) {
        // Use OR condition for user's tags
        const tagConditions = userTags.slice(0, 5).map((t) => `tags.cs.{${t}}`);
        if (tagConditions.length > 0) {
          query = query.or(tagConditions.join(','));
        }
      }

      // Order by recommend weight with some randomness
      const { data } = await query
        .order('recommend_weight', { ascending: false })
        .limit(remaining + 5);

      if (data) {
        // Shuffle results for better discovery
        const shuffled = [...data].sort(() => Math.random() - 0.5);
        setResources(shuffled as Resource[]);
        setCurrentIndex(0);
      }
    } catch {
      setError('加载推荐失败，请刷新重试');
    } finally {
      setIsLoading(false);
    }
  }, [user, userTags]);

  // Load user tags and all available tags
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;

      const { data: tags } = await supabase
        .from('user_tags')
        .select('tag_name')
        .eq('user_id', user.id)
        .order('weight', { ascending: false });

      if (tags) {
        setUserTags(tags.map((t: { tag_name: string }) => t.tag_name));
      }

      // Get popular tags from resources
      const { data: resources } = await supabase
        .from('resources')
        .select('tags')
        .eq('status', 'published');

      if (resources) {
        const tagCount: Record<string, number> = {};
        (resources as { tags: string[] }[]).forEach((r) => {
          (r.tags || []).forEach((t) => {
            tagCount[t] = (tagCount[t] || 0) + 1;
          });
        });
        const sorted = Object.entries(tagCount)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 20)
          .map(([tag]) => tag);
        setAllTags(sorted);
      }
    };

    loadData();
  }, [user]);

  useEffect(() => {
    if (user) fetchResources(selectedTag);
  }, [user, selectedTag, fetchResources]);

  // Log recommend action
  const logAction = async (action: 'shown' | 'liked' | 'skipped' | 'collected') => {
    if (!user || currentIndex >= resources.length) return;
    const resource = resources[currentIndex];
    await supabase.from('recommend_logs').insert({
      user_id: user.id,
      resource_id: resource.id,
      action,
    });
  };

  // Log show when card appears
  useEffect(() => {
    if (resources.length > 0 && currentIndex < resources.length) {
      logAction('shown');
    }
  }, [currentIndex, resources]);

  const handleLike = async () => {
    await logAction('liked');
    // Boost user tag weight
    const resource = resources[currentIndex];
    if (resource?.tags) {
      for (const tag of resource.tags) {
        await supabase.rpc('boost_user_tag', {
          user_id_param: user?.id,
          tag_name_param: tag,
          boost_amount: 2,
        });
      }
    }
    setCurrentIndex((prev) => Math.min(prev + 1, resources.length));
  };

  const handleSkip = async () => {
    await logAction('skipped');
    setCurrentIndex((prev) => Math.min(prev + 1, resources.length));
  };

  const handleCollect = async () => {
    const resource = resources[currentIndex];
    if (!resource || !user) return;

    await logAction('collected');

    // Check if already favorited
    const { data: existing } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('resource_id', resource.id)
      .maybeSingle();

    if (!existing) {
      await supabase.from('favorites').insert({
        user_id: user.id,
        resource_id: resource.id,
      });
    }

    // Boost tags like "liked" but more
    if (resource.tags) {
      for (const tag of resource.tags) {
        await supabase.rpc('boost_user_tag', {
          user_id_param: user.id,
          tag_name_param: tag,
          boost_amount: 3,
        });
      }
    }

    setCurrentIndex((prev) => Math.min(prev + 1, resources.length));
  };

  // Not logged in
  if (!user) {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16">
        <EmptyState
          title="登录后体验"
          description="登录后，我们会根据你的兴趣为你推荐最合适的典籍内容"
          actionLabel="去登录"
          actionHref="/login"
        />
      </div>
    );
  }

  // Loading
  if (isLoading) {
    return (
      <div className="max-w-[480px] mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 skeleton rounded w-1/3" />
          <div className="aspect-[3/4] skeleton rounded-xl" />
          <div className="h-4 skeleton rounded w-3/4" />
          <div className="h-3 skeleton rounded w-1/2" />
          <div className="flex gap-3">
            <div className="h-10 w-24 skeleton rounded-full" />
            <div className="h-10 w-24 skeleton rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  // Daily limit reached
  if (dailyRemaining === 0) {
    return (
      <div className="max-w-[480px] mx-auto px-4 py-16 text-center">
        <RefreshCw className="w-12 h-12 text-paper-400 mx-auto mb-4" />
        <h2 className="font-serif text-xl font-semibold text-primary mb-2">今日推荐已看完</h2>
        <p className="text-secondary text-sm mb-6">
          每天最多 {20} 张卡片，明天再来探索新内容吧
        </p>
        <div className="flex flex-col gap-3 items-center">
          <Link href="/" className="btn-primary text-sm">
            回到首页
          </Link>
          <Link href="/category/guoxue" className="text-sm text-brand-500">
            浏览全部典籍
          </Link>
        </div>
      </div>
    );
  }

  // All cards done
  if (currentIndex >= resources.length) {
    return (
      <div className="max-w-[480px] mx-auto px-4 py-16 text-center animate-fade-in">
        <Sparkles className="w-12 h-12 text-brand-500 mx-auto mb-4" />
        <h2 className="font-serif text-xl font-semibold text-primary mb-2">本轮推荐已看完</h2>
        <p className="text-secondary text-sm mb-6">
          还剩余 {dailyRemaining} 次浏览机会
        </p>
        <div className="flex flex-col gap-3 items-center">
          <button onClick={() => fetchResources(selectedTag)} className="btn-primary text-sm">
            <RefreshCw className="w-4 h-4 inline mr-1" /> 换一批推荐
          </button>
          <button onClick={() => { setSelectedTag(null); setShowTagFilter(true); }} className="text-sm text-brand-500">
            换个兴趣方向
          </button>
        </div>
      </div>
    );
  }

  const currentResource = resources[currentIndex];
  const aiFormatIcons: Record<string, string> = {
    vernacular: '🈶 白话译文',
    mindmap: '🧠 思维导图',
    summary: '📋 精华摘要',
    graded: '📚 分级阅读',
    card: '🎯 金句卡片',
    annotation: '💡 难句解析',
  };

  return (
    <div className="max-w-[480px] mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-xl font-semibold text-primary flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-500" />
            今日发现
          </h1>
          <p className="text-sm text-secondary mt-0.5">
            剩余 {(dailyRemaining ?? 0) - currentIndex - 1} 次 · 已看 {currentIndex + 1} 张
          </p>
        </div>
        <button
          onClick={() => setShowTagFilter(!showTagFilter)}
          className={cn(
            'btn-ghost text-sm flex items-center gap-1',
            selectedTag && 'text-brand-500'
          )}
        >
          <TagIcon className="w-4 h-4" />
          {selectedTag || '全部'}
        </button>
      </div>

      {/* Tag filter */}
      {showTagFilter && (
        <div className="mb-6 animate-fade-in">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { setSelectedTag(null); setShowTagFilter(false); }}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
                !selectedTag ? 'bg-brand-500 text-white' : 'bg-paper-200 text-secondary hover:bg-paper-300'
              )}
            >
              全部推荐
            </button>
            {userTags.map((tag) => (
              <button
                key={tag}
                onClick={() => { setSelectedTag(tag); setShowTagFilter(false); }}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
                  selectedTag === tag ? 'bg-brand-500 text-white' : 'bg-paper-200 text-secondary hover:bg-paper-300'
                )}
              >
                <Star className="w-3 h-3 inline mr-1" />
                {tag}
              </button>
            ))}
            {allTags.filter((t) => !userTags.includes(t)).slice(0, 10).map((tag) => (
              <button
                key={tag}
                onClick={() => { setSelectedTag(tag); setShowTagFilter(false); }}
                className="px-3 py-1.5 rounded-full text-xs bg-paper-200 text-secondary hover:bg-paper-300 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Card */}
      {currentResource && (
        <div className="animate-fade-in" key={currentResource.id}>
          {/* Main card */}
          <Link
            href={`/classic/${currentResource.id}`}
            className="card overflow-hidden block mb-6 group"
          >
            {/* Cover image */}
            <div className="aspect-[3/4] relative overflow-hidden bg-paper-200">
              {currentResource.cover_url ? (
                <img
                  src={currentResource.cover_url}
                  alt={currentResource.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-50 to-paper-100">
                  <div className="text-center">
                    <div className="font-serif text-6xl text-brand-300 mb-2">
                      {currentResource.classic_name?.[0] || '典'}
                    </div>
                    <div className="text-sm text-paper-500">典籍蒸馏</div>
                  </div>
                </div>
              )}

              {/* AI badge */}
              <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs font-medium px-2.5 py-1 rounded-full text-brand-600 border border-brand-200">
                <Sparkles className="w-3 h-3 inline mr-1" />
                AI 蒸馏
              </span>
            </div>

            {/* Content */}
            <div className="p-5">
              <h2 className="font-serif text-xl font-semibold text-primary mb-1">
                {currentResource.title}
              </h2>
              <p className="text-secondary text-sm mb-4">
                {currentResource.subtitle}
              </p>

              {/* AI formats */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                {currentResource.ai_formats?.slice(0, 4).map((fmt) => (
                  <div key={fmt} className="bg-paper-50 rounded-lg px-3 py-2 text-xs text-secondary">
                    {aiFormatIcons[fmt] || fmt}
                  </div>
                ))}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {currentResource.tags?.map((tag) => (
                  <span key={tag} className="tag text-[11px]">{tag}</span>
                ))}
              </div>

              {/* Meta */}
              <div className="flex items-center justify-between text-xs text-paper-500 pt-3 border-t border-subtle">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" /> {formatNumber(currentResource.view_count)}
                  </span>
                  <span>{currentResource.points_cost} 积分</span>
                </div>
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> 推荐指数 {currentResource.recommend_weight}
                </span>
              </div>
            </div>
          </Link>

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handleSkip}
              className="w-14 h-14 rounded-full bg-paper-200 flex items-center justify-center text-paper-500 hover:bg-paper-300 hover:text-secondary transition-all"
            >
              <SkipForward className="w-6 h-6" />
            </button>
            <button
              onClick={handleLike}
              className="w-16 h-16 rounded-full bg-brand-500 flex items-center justify-center text-white hover:bg-brand-600 shadow-lg shadow-brand-200 transition-all hover:scale-105"
            >
              <Heart className="w-7 h-7" />
            </button>
            <button
              onClick={handleCollect}
              className="w-14 h-14 rounded-full bg-paper-200 flex items-center justify-center text-paper-500 hover:bg-accent-300 hover:text-accent-700 transition-all"
            >
              <Bookmark className="w-6 h-6" />
            </button>
          </div>

          <p className="text-center text-xs text-paper-500 mt-4">
            点赞和收藏会优化你的推荐内容
          </p>
        </div>
      )}
    </div>
  );
}
