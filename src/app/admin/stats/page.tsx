'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Users, Eye, FileText, TrendingUp, Download, BarChart3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminStatsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [topResources, setTopResources] = useState<Array<{ title: string; view_count: number; download_count: number }>>([]);
  const [dailyStats, setDailyStats] = useState<Array<{ date: string; views: number; downloads: number; exams: number }>>([]);

  useEffect(() => {
    const fetchData = async () => {
      // Demo mode: generate mock stats when Supabase is not configured
      if (!supabase) {
        setTopResources([
          { title: '论语·学而篇精读', view_count: 1240, download_count: 320 },
          { title: '道德经全文注解', view_count: 980, download_count: 245 },
          { title: '孟子·梁惠王篇', view_count: 720, download_count: 180 },
          { title: '孙子兵法白话版', view_count: 650, download_count: 155 },
          { title: '史记·本纪精选', view_count: 510, download_count: 120 },
        ]);
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateStr = d.toISOString().split('T')[0];
          days.push({
            date: dateStr,
            views: Math.floor(80 + Math.random() * 120),
            downloads: Math.floor(20 + Math.random() * 40),
            exams: Math.floor(15 + Math.random() * 30),
          });
        }
        setDailyStats(days);
        setIsLoading(false);
        return;
      }

      // Real data
      const { data: top } = await supabase
        .from('resources')
        .select('title, view_count, download_count')
        .order('view_count', { ascending: false })
        .limit(10);
      setTopResources((top || []) as Array<{ title: string; view_count: number; download_count: number }>);

      // Generate daily stats for last 7 days
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const { count: views } = await supabase.from('view_logs').select('*', { count: 'exact', head: true }).gte('viewed_at', dateStr).lt('viewed_at', `${dateStr}T23:59:59`);
        const { count: downloads } = await supabase.from('download_logs').select('*', { count: 'exact', head: true }).gte('clicked_at', dateStr).lt('clicked_at', `${dateStr}T23:59:59`);
        const { count: exams } = await supabase.from('exam_records').select('*', { count: 'exact', head: true }).gte('submitted_at', dateStr).lt('submitted_at', `${dateStr}T23:59:59`);
        days.push({ date: dateStr, views: views || 0, downloads: downloads || 0, exams: exams || 0 });
      }
      setDailyStats(days);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const maxViews = Math.max(...dailyStats.map((d) => d.views), 1);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 skeleton rounded w-1/3" />
        <div className="h-64 skeleton rounded-xl" />
        <div className="h-48 skeleton rounded-xl" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-serif text-xl font-semibold text-primary mb-6">数据统计</h1>

      {/* Daily trends chart */}
      <div className="card p-6 mb-6">
        <h2 className="font-serif text-lg font-semibold text-primary mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-brand-500" />
          近 7 日趋势
        </h2>
        <div className="h-48 flex items-end gap-2">
          {dailyStats.map((day) => (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full flex flex-col gap-1">
                {day.downloads > 0 && (
                  <div
                    className="w-full bg-brand-200 rounded-t"
                    style={{ height: `${Math.max((day.downloads / maxViews) * 100, 4)}px` }}
                    title={`下载: ${day.downloads}`}
                  />
                )}
                {day.exams > 0 && (
                  <div
                    className="w-full bg-accent-300 rounded-t"
                    style={{ height: `${Math.max((day.exams / maxViews) * 100, 4)}px` }}
                    title={`考试: ${day.exams}`}
                  />
                )}
                <div
                  className="w-full bg-brand-500 rounded-t"
                  style={{ height: `${Math.max((day.views / maxViews) * 100, 4)}px` }}
                  title={`浏览: ${day.views}`}
                />
              </div>
              <span className="text-[10px] text-paper-500">{day.date.slice(5)}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-4 text-xs text-secondary justify-center">
          <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-brand-500" /> 浏览</span>
          <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-brand-200" /> 下载</span>
          <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-accent-300" /> 考试</span>
        </div>
      </div>

      {/* Top resources */}
      <div className="card p-6">
        <h2 className="font-serif text-lg font-semibold text-primary mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-accent-500" />
          热门典籍 TOP 10
        </h2>
        <div className="space-y-3">
          {topResources.map((r, i) => (
            <div key={i} className="flex items-center gap-3 p-2">
              <span className={`text-sm font-bold w-6 text-center ${i < 3 ? 'text-brand-500' : 'text-paper-500'}`}>
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-primary truncate">{r.title}</div>
              </div>
              <div className="text-xs text-secondary flex items-center gap-3">
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {r.view_count}</span>
                <span className="flex items-center gap-1"><Download className="w-3 h-3" /> {r.download_count}</span>
              </div>
            </div>
          ))}
          {topResources.length === 0 && (
            <p className="text-center text-secondary text-sm py-4">暂无数据</p>
          )}
        </div>
      </div>
    </div>
  );
}
