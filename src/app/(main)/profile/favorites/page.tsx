'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Star, BookOpen } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { EmptyState } from '@/components/ui/EmptyState';
import { ResourceCard } from '@/components/ui/ResourceCard';
import { cn } from '@/lib/utils/cn';
import type { Favorite, Resource } from '@/types';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch {}

export default function FavoritesPage() {
  const { user } = useAuthStore();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !supabase) return;
    const fetchFavorites = async () => {
      setIsLoading(true);
      const { data } = await supabase
        .from('favorites')
        .select('*, resources(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setFavorites((data as Favorite[]) || []);
      setIsLoading(false);
    };
    fetchFavorites();
  }, [user]);

  const removeFavorite = async (favoriteId: string) => {
    if (!supabase) return;
    setIsDeleting(favoriteId);
    await supabase.from('favorites').delete().eq('id', favoriteId);
    setFavorites((prev) => prev.filter((f) => f.id !== favoriteId));
    setIsDeleting(null);
  };

  if (!user) {
    return (
      <div className="max-w-[960px] mx-auto px-4 py-16">
        <EmptyState title="请先登录" description="登录后查看收藏" actionLabel="去登录" actionHref="/login" />
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/profile" className="text-paper-500 hover:text-brand-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-serif text-xl font-semibold text-primary">我的收藏</h1>
        <span className="text-sm text-secondary">({favorites.length})</span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="aspect-[4/3] skeleton" />
              <div className="p-4 space-y-3">
                <div className="h-5 skeleton rounded w-3/4" />
                <div className="h-4 skeleton rounded w-full" />
                <div className="h-4 skeleton rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((fav) => (
            <div key={fav.id} className="relative group">
              {fav.resource && (
                <ResourceCard resource={fav.resource as Resource} />
              )}
              <button
                onClick={() => removeFavorite(fav.id)}
                disabled={isDeleting === fav.id}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-paper-500 hover:text-error opacity-0 group-hover:opacity-100 transition-all"
                title="取消收藏"
              >
                <Star className="w-4 h-4" fill="currentColor" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BookOpen className="w-8 h-8" />}
          title="还没有收藏"
          description="浏览典籍时点击收藏按钮，方便以后查看"
          actionLabel="去浏览"
          actionHref="/"
        />
      )}
    </div>
  );
}
