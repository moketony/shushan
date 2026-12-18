'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { ExamQuestion, QuestionType, QuestionDifficulty } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminExamsPage() {
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterResource, setFilterResource] = useState('all');
  const [resources, setResources] = useState<{ id: string; title: string }[]>([]);

  const fetchQuestions = async () => {
    setIsLoading(true);
    if (!supabase) { setQuestions([]); setIsLoading(false); return; }
    let query = supabase.from('exam_questions').select('*').order('created_at', { ascending: false }).limit(100);
    if (filterResource !== 'all') query = query.eq('resource_id', filterResource);
    const { data } = await query;
    setQuestions((data as ExamQuestion[]) || []);
    setIsLoading(false);
  };

  useEffect(() => {
    if (!supabase) return;
    supabase.from('resources').select('id, title').eq('status', 'published').then(({ data }: any) => {
      setResources((data || []) as { id: string; title: string }[]);
    });
  }, []);

  useEffect(() => { fetchQuestions(); }, [filterResource]);

  const filtered = search
    ? questions.filter((q) => q.question.includes(search) || q.knowledge_tag?.includes(search))
    : questions;

  const typeLabels: Record<QuestionType, string> = { single_choice: '单选', multi_choice: '多选', true_false: '判断' };
  const diffLabels: Record<QuestionDifficulty, string> = { easy: '简单', medium: '中等', hard: '困难' };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-xl font-semibold text-primary">题库管理</h1>
        <button className="btn-primary text-sm"><Plus className="w-4 h-4 inline mr-1" />添加题目</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索题目..." className="input-field pl-9 text-sm" />
        </div>
        <select value={filterResource} onChange={(e) => setFilterResource(e.target.value)} className="input-field w-auto text-sm">
          <option value="all">全部典籍</option>
          {resources.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="card p-6 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 skeleton rounded" />)}
        </div>
      ) : (
        <div className="card overflow-hidden">
          {filtered.length > 0 ? (
            <div className="divide-y divide-subtle">
              {filtered.map((q) => (
                <div key={q.id} className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          q.type === 'single_choice' ? 'bg-info-light text-info' :
                          q.type === 'multi_choice' ? 'bg-warning-light text-warning' : 'bg-success-light text-success'
                        }`}>{typeLabels[q.type]}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-paper-200 text-paper-600">{diffLabels[q.difficulty]}</span>
                        <span className="text-xs text-paper-500">{q.score}分</span>
                      </div>
                      <p className="text-sm text-primary font-medium">{q.question}</p>
                      <div className="text-xs text-paper-500 mt-1">
                        {q.options.map((o) => (
                          <span key={o.key} className={`mr-3 ${q.answer.includes(o.key) ? 'text-success font-medium' : ''}`}>
                            {o.key}. {o.text}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button className="p-1.5 rounded hover:bg-paper-200 text-paper-500"><Edit className="w-3.5 h-3.5" /></button>
                      <button className="p-1.5 rounded hover:bg-error-light text-paper-500 hover:text-error"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-secondary text-sm">还没有题目</div>
          )}
        </div>
      )}
    </div>
  );
}
