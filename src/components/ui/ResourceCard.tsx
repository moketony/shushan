'use client';

import Link from 'next/link';
import { Eye, Star, Download } from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils/cn';
import type { Resource } from '@/types';

const aiFormatIcons: Record<string, string> = {
  vernacular: '📖',
  mindmap: '🧠',
  summary: '📋',
  graded: '📚',
  quotes: '✨',
  analysis: '🔍',
  card: '🎯',
  annotation: '💡',
};

interface ResourceCardProps {
  resource: Resource;
  size?: 'default' | 'large';
  className?: string;
}

export function ResourceCard({ resource, size = 'default', className }: ResourceCardProps) {
  return (
    <Link href={`/classic/${resource.id}`} className={cn('card block overflow-hidden group', className)}>
      {/* Cover */}
      <div className={cn(
        'relative overflow-hidden bg-paper-200',
        size === 'large' ? 'aspect-[3/4]' : 'aspect-[4/3]'
      )}>
        {resource.cover_url ? (
          <img
            src={resource.cover_url}
            alt={resource.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-paper-400">
            <span className="font-serif text-2xl">{resource.classic_name[0]}</span>
          </div>
        )}
        {/* AI Badge */}
        <span className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm text-xs font-medium px-2 py-0.5 rounded-full text-brand-600">
          AI 蒸馏
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className={cn(
          'font-medium text-primary line-clamp-1',
          size === 'large' ? 'text-lg' : 'text-base'
        )}>
          {resource.title}
        </h3>
        <p className="text-sm text-secondary mt-1 line-clamp-2">
          {resource.subtitle}
        </p>

        {/* AI格式图标 */}
        {resource.ai_formats && resource.ai_formats.length > 0 && (
          <div className="flex items-center gap-1 mt-2 text-sm">
            {resource.ai_formats.slice(0, 3).map((fmt) => (
              <span key={fmt} title={fmt} className="opacity-70">{aiFormatIcons[fmt] || '📖'}</span>
            ))}
            {resource.ai_formats.length > 3 && (
              <span className="text-xs text-paper-500">+{resource.ai_formats.length - 3}</span>
            )}
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {resource.tags?.slice(0, 3).map((tag) => (
            <span key={tag} className="tag text-[11px]">{tag}</span>
          ))}
        </div>

        {/* Meta */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-subtle text-xs text-paper-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {formatNumber(resource.view_count)}
            </span>
            <span className="flex items-center gap-1">
              <Download className="w-3 h-3" />
              {formatNumber(resource.download_count)}
            </span>
          </div>
          <span>{resource.points_cost} 积分</span>
        </div>
      </div>
    </Link>
  );
}

// 骨架屏
export function ResourceCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-[4/3] skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-5 skeleton rounded w-3/4" />
        <div className="h-4 skeleton rounded w-full" />
        <div className="h-4 skeleton rounded w-2/3" />
        <div className="flex gap-2">
          <div className="h-5 w-12 skeleton rounded-full" />
          <div className="h-5 w-12 skeleton rounded-full" />
        </div>
      </div>
    </div>
  );
}
