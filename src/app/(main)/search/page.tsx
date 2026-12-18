'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { ResourceCard, ResourceCardSkeleton } from '@/components/ui/ResourceCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { createClient } from '@/lib/supabase/client';
import type { Resource } from '@/types';
import { MOCK_RESOURCES } from '@/lib/mock-data';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch { /* Supabase not configured */ }

function SearchPageInner() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchText, setSearchText] = useState(query);
  const [results, setResults] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const doSearch = async (q: string) => {
    if (!q.trim()) return;
    setIsLoading(true);
    setHasSearched(true);
    try {
      if (!supabase) throw new Error('no-supabase');
      const { data } = await supabase
        .from('resources')
        .select('*')
        .eq('status', 'published')
        .or(`title.ilike.%${q}%,subtitle.ilike.%${q}%,classic_name.ilike.%${q}%`)
        .order('created_at', { ascending: false })
        .limit(50);
      const resData = (data as Resource[]) || [];
      if (resData.length > 0) {
        setResults(resData);
      } else {
        throw new Error('empty');
      }
    } catch {
      // Mock fallback: local fuzzy search
      const lq = q.toLowerCase();
      const matched = MOCK_RESOURCES.filter((r) =>
        r.title.toLowerCase().includes(lq) ||
        r.classic_name.toLowerCase().includes(lq) ||
        (r.author || '').toLowerCase().includes(lq) ||
        (r.tags || []).some((t) => t.toLowerCase().includes(lq))
      );
      setResults(matched.length > 0 ? matched : MOCK_RESOURCES);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (query) {
      setSearchText(query);
      doSearch(query);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = new URL(window.location.href);
    url.searchParams.set('q', searchText);
    window.history.pushState({}, '', url.toString());
    doSearch(searchText);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      {/* Search Form */}
      <form onSubmit={handleSubmit} className="max-w-xl mx-auto mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-paper-400" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="搜索典籍、作者、关键词..."
            className="input-field pl-11 py-3 text-base"
          />
          <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary text-sm py-1.5 px-4">
            搜索
          </button>
        </div>
      </form>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <ResourceCardSkeleton key={i} />)}
        </div>
      ) : hasSearched ? (
        results.length > 0 ? (
          <>
            <p className="text-sm text-secondary mb-4">
              找到 <span className="font-medium text-brand-600">{results.length}</span> 条结果
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {results.map((res) => <ResourceCard key={res.id} resource={res} />)}
            </div>
          </>
        ) : (
          <EmptyState
            title="未找到相关资源"
            description={`没有找到与「${query}」相关的典籍，请尝试其他关键词`}
          />
        )
      ) : (
        <div className="text-center py-16">
          <Search className="w-16 h-16 text-paper-300 mx-auto mb-4" />
          <p className="text-secondary text-lg mb-2">搜索典籍经典</p>
          <p className="text-sm text-paper-500 mb-6">支持按书名、作者、朝代、标签搜索</p>
          <div className="flex flex-wrap justify-center gap-2">
            {['论语', '道德经', '孟子', '孙子兵法', '史记', '三字经', '周易', '大学'].map((kw) => (
              <button
                key={kw}
                onClick={() => { setSearchText(kw); doSearch(kw); }}
                className="tag cursor-pointer hover:bg-brand-100 transition-colors"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="max-w-[1280px] mx-auto px-4 py-6">
        <div className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-paper-400" />
            <div className="input-field pl-11 py-3 text-base skeleton h-12 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <ResourceCardSkeleton key={i} />)}
        </div>
      </div>
    }>
      <SearchPageInner />
    </Suspense>
  );
}
