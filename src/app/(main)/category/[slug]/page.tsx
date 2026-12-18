'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { ResourceCard, ResourceCardSkeleton } from '@/components/ui/ResourceCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { createClient } from '@/lib/supabase/client';
import type { Resource, Category } from '@/types';
import { MOCK_RESOURCES, MOCK_CATEGORIES } from '@/lib/mock-data';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch { /* Supabase not configured */ }

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [resources, setResources] = useState<Resource[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sort, setSort] = useState<'latest' | 'popular' | 'downloads'>('latest');

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      if (!supabase) throw new Error('no-supabase');

      const { data: cat } = await supabase.from('categories').select('*').eq('slug', slug).single();
      setCategory(cat as Category);

      if (cat) {
        const { data: subCats } = await supabase.from('categories').select('*').eq('parent_id', (cat as Category).id).order('sort_order');
        setSubCategories((subCats as Category[]) || []);
      }

      const { data: allSubCats } = await supabase.from('categories').select('id').eq('parent_id', (cat as Category).id);
      const catIds = [(cat as Category).id, ...((allSubCats as Array<{ id: string }>) || []).map(c => c.id)];

      const orderMap = {
        latest: { column: 'created_at', ascending: false },
        popular: { column: 'view_count', ascending: false },
        downloads: { column: 'download_count', ascending: false },
      };
      const order = orderMap[sort];

      const { data: res } = await supabase.from('resources').select('*').eq('status', 'published').in('category_id', catIds).order(order.column, { ascending: order.ascending }).limit(40);
      const resData = (res as Resource[]) || [];
      setResources(resData.length > 0 ? resData : MOCK_RESOURCES);
    } catch {
      // Mock 降级
      const mockCat = MOCK_CATEGORIES.find((c) => c.slug === slug) || MOCK_CATEGORIES[0];
      setCategory(mockCat);
      setSubCategories([]);
      // 按排序方式返回 mock 数据
      const sorted = [...MOCK_RESOURCES].sort((a, b) => {
        if (sort === 'popular') return b.view_count - a.view_count;
        if (sort === 'downloads') return b.download_count - a.download_count;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
      setResources(sorted);
    } finally {
      setIsLoading(false);
    }
  }, [slug, sort]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <h1 className="font-serif text-2xl font-semibold text-primary mb-2">
        {category?.name || slug}
      </h1>

      {/* Sub categories */}
      {subCategories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {subCategories.map((sub) => (
            <a key={sub.id} href={`/category/${sub.slug}`} className="tag hover:bg-brand-100 cursor-pointer">
              {sub.name}
            </a>
          ))}
        </div>
      )}

      {/* Sort */}
      <div className="flex items-center gap-2 mb-6">
        {[
          { key: 'latest' as const, label: '最新' },
          { key: 'popular' as const, label: '最热' },
          { key: 'downloads' as const, label: '最多下载' },
        ].map((s) => (
          <button
            key={s.key}
            onClick={() => setSort(s.key)}
            className={`text-sm px-3 py-1.5 rounded-md transition-colors ${sort === s.key ? 'bg-brand-50 text-brand-600 font-medium' : 'text-secondary hover:bg-paper-100'}`}
          >
            {s.label}
          </button>
        ))}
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
        <EmptyState title="暂无资源" description="该分类下暂未上架资源" />
      )}
    </div>
  );
}
