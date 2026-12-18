'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { MOCK_CATEGORIES } from '@/lib/mock-data';
import type { Category } from '@/types';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch { /* Supabase not configured */ }

export default function CategoryIndexPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCategories() {
      try {
        if (!supabase) throw new Error('no-supabase');

        const { data } = await supabase
          .from('categories')
          .select('*')
          .is('parent_id', null)
          .order('sort_order');

        const catData = (data as Category[]) || [];
        setCategories(catData.length > 0 ? catData : MOCK_CATEGORIES);
      } catch {
        // Mock 降级 — 仅展示顶级分类
        setCategories(MOCK_CATEGORIES.filter((c) => !c.parent_id));
      } finally {
        setIsLoading(false);
      }
    }

    fetchCategories();
  }, []);

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-8">
      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold text-primary mb-2">
          典籍分类
        </h1>
        <p className="text-secondary text-base">
          按分类浏览经典资源，找到你感兴趣的典籍内容
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl bg-white/60 border border-paper-200 p-6 animate-pulse"
            >
              <div className="w-12 h-12 rounded-lg bg-paper-200 mb-4" />
              <div className="h-6 w-24 bg-paper-200 rounded mb-2" />
              <div className="h-4 w-full bg-paper-100 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group rounded-xl bg-white/80 border border-paper-200 p-6
                         hover:border-brand-200 hover:shadow-lg hover:shadow-brand-50/50
                         hover:bg-brand-50/30 transition-all duration-300"
            >
              {/* 图标 */}
              <div className="w-14 h-14 rounded-xl bg-brand-50 flex items-center justify-center mb-4
                              group-hover:bg-brand-100 transition-colors">
                <span className="text-2xl" role="img" aria-hidden="true">
                  {cat.icon || '📚'}
                </span>
              </div>

              {/* 名称 + 描述 */}
              <h2 className="font-serif text-xl font-semibold text-primary mb-2
                             group-hover:text-brand-700 transition-colors">
                {cat.name}
              </h2>
              <p className="text-secondary text-sm leading-relaxed line-clamp-2">
                {cat.description || '探索经典，汲取智慧'}
              </p>

              {/* 底部指示 */}
              <div className="mt-4 flex items-center gap-1 text-sm text-brand-600
                              opacity-0 group-hover:opacity-100 transition-opacity">
                <span>浏览资源</span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* 空状态 */}
      {!isLoading && categories.length === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📚</div>
          <h2 className="text-xl font-medium text-primary mb-2">暂无分类</h2>
          <p className="text-secondary">管理员尚未添加典籍分类</p>
        </div>
      )}
    </div>
  );
}
