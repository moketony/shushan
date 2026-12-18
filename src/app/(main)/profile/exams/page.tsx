'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { EmptyState } from '@/components/ui/EmptyState';
import { timeAgo, cn } from '@/lib/utils/cn';
import type { ExamRecord } from '@/types';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch {}

export default function ProfileExamsPage() {
  const { user } = useAuthStore();
  const [exams, setExams] = useState<ExamRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    if (!supabase) {
      // Demo mode: read from localStorage
      try {
        const stored = JSON.parse(localStorage.getItem('classics_distill_exam_records') || '[]');
        // Sort by submitted_at descending
        stored.sort((a: ExamRecord, b: ExamRecord) =>
          new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
        );
        setExams(stored as ExamRecord[]);
      } catch {
        setExams([]);
      }
      setIsLoading(false);
      return;
    }

    const fetchExams = async () => {
      setIsLoading(true);
      const { data } = await supabase!
        .from('exam_records')
        .select('*, resources(title, classic_name, cover_url)')
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false })
        .limit(50);

      setExams((data as ExamRecord[]) || []);
      setIsLoading(false);
    };
    fetchExams();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16">
        <EmptyState title="请先登录" description="登录后查看考试记录" actionLabel="去登录" actionHref="/login" />
      </div>
    );
  }

  // Calculate stats
  const totalExams = exams.length;
  const avgAccuracy = totalExams > 0
    ? (exams.reduce((s, e) => s + e.accuracy, 0) / totalExams * 100).toFixed(0)
    : '0';
  const totalScore = exams.reduce((s, e) => s + e.user_score, 0);

  return (
    <div className="max-w-[640px] mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/profile" className="text-paper-500 hover:text-brand-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-serif text-xl font-semibold text-primary">考试记录</h1>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card p-3 text-center">
          <div className="text-xl font-bold text-primary">{totalExams}</div>
          <div className="text-xs text-secondary">总次数</div>
        </div>
        <div className="card p-3 text-center">
          <div className="text-xl font-bold text-success">{avgAccuracy}%</div>
          <div className="text-xs text-secondary">平均正确率</div>
        </div>
        <div className="card p-3 text-center">
          <div className="text-xl font-bold text-brand-600">{totalScore}</div>
          <div className="text-xs text-secondary">总得分</div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="h-4 skeleton rounded w-2/3 mb-2" />
              <div className="h-3 skeleton rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : exams.length > 0 ? (
        <div className="space-y-3">
          {exams.map((exam) => (
            <Link
              key={exam.id}
              href={`/classic/${exam.resource_id}?tab=exam`}
              className="card p-4 block hover:border-brand-200 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-paper-200 flex items-center justify-center text-paper-600 font-medium text-sm">
                    {exam.resource?.classic_name?.[0] || '?'}
                  </div>
                  <span className="text-sm font-medium text-primary">
                    {exam.resource?.title || exam.resource?.classic_name || '未知典籍'}
                  </span>
                </div>
                <span className={cn(
                  'text-xs px-2 py-0.5 rounded-full',
                  exam.accuracy >= 0.8 ? 'bg-success-light text-success' :
                  exam.accuracy >= 0.6 ? 'bg-warning-light text-warning' :
                  'bg-error-light text-error'
                )}>
                  {(exam.accuracy * 100).toFixed(0)}%
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-secondary">
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-success" />
                  {exam.user_score}/{exam.total_score} 分
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {Math.floor(exam.duration_seconds / 60)}分{exam.duration_seconds % 60}秒
                </span>
                <span>{timeAgo(exam.submitted_at)}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FileText className="w-8 h-8" />}
          title="还没有考试记录"
          description="浏览典籍并参加测试，记录你的学习成果"
          actionLabel="开始学习"
          actionHref="/"
        />
      )}
    </div>
  );
}
