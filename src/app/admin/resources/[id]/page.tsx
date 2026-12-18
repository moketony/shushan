'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, Eye, Plus, X, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Resource, AIFormat, ResourceStatus, GradedContent } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

const AI_FORMAT_OPTIONS: { value: AIFormat; label: string }[] = [
  { value: 'vernacular', label: '白话译文' },
  { value: 'mindmap', label: '思维导图' },
  { value: 'summary', label: '精华摘要' },
  { value: 'graded', label: '分级阅读' },
  { value: 'card', label: '金句卡片' },
  { value: 'annotation', label: '难句解析' },
];

export default function EditResourcePage() {
  const params = useParams();
  const router = useRouter();
  const resourceId = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    classic_name: '',
    subtitle: '',
    category_id: '',
    tags: [] as string[],
    cover_url: '',
    ai_formats: [] as AIFormat[],
    vernacular_text: '',
    mindmap_url: '',
    description: '',
    graded_l1: '',
    graded_l2: '',
    graded_l3: '',
    quotes: [] as { text: string; translation: string }[],
    screenshots: [] as string[],
    baidu_link: '',
    baidu_code: '',
    quark_link: '',
    quark_code: '',
    format: '',
    size: '',
    status: 'draft' as ResourceStatus,
    points_cost: 5,
    recommend_weight: 0,
  });
  const [tagInput, setTagInput] = useState('');
  const [screenshotInput, setScreenshotInput] = useState('');
  const [quoteText, setQuoteText] = useState('');
  const [quoteTranslation, setQuoteTranslation] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    const fetchResource = async () => {
      if (!supabase) {
        setIsLoading(false);
        return;
      }
      const { data, error: fetchErr } = await supabase
        .from('resources')
        .select('*')
        .eq('id', resourceId)
        .single();

      if (fetchErr || !data) {
        router.push('/admin/resources');
        return;
      }

      const r = data as Resource;
      const gc = r.graded_content as GradedContent | null;
      setForm({
        title: r.title,
        classic_name: r.classic_name,
        subtitle: r.subtitle,
        category_id: r.category_id || '',
        tags: r.tags || [],
        cover_url: r.cover_url || '',
        ai_formats: r.ai_formats || [],
        vernacular_text: r.vernacular_text || '',
        mindmap_url: r.mindmap_url || '',
        description: r.description || '',
        graded_l1: gc?.L1 || '',
        graded_l2: gc?.L2 || '',
        graded_l3: gc?.L3 || '',
        quotes: r.quotes || [],
        screenshots: r.screenshots || [],
        baidu_link: r.baidu_link || '',
        baidu_code: r.baidu_code || '',
        quark_link: r.quark_link || '',
        quark_code: r.quark_code || '',
        format: r.format || '',
        size: r.size || '',
        status: r.status as ResourceStatus,
        points_cost: r.points_cost,
        recommend_weight: r.recommend_weight,
      });
      setIsLoading(false);
    };
    fetchResource();
  }, [resourceId, router]);

  const update = (key: string, value: unknown) => setForm((prev) => ({ ...prev, [key]: value }));
  const addTag = () => { const t = tagInput.trim(); if (t && !form.tags.includes(t)) update('tags', [...form.tags, t]); setTagInput(''); };
  const removeTag = (t: string) => update('tags', form.tags.filter((tag) => tag !== t));
  const toggleFormat = (fmt: AIFormat) => update('ai_formats', form.ai_formats.includes(fmt) ? form.ai_formats.filter((f) => f !== fmt) : [...form.ai_formats, fmt]);
  const addScreenshot = () => { const url = screenshotInput.trim(); if (url) update('screenshots', [...form.screenshots, url]); setScreenshotInput(''); };
  const addQuote = () => { if (quoteText.trim() && quoteTranslation.trim()) { update('quotes', [...form.quotes, { text: quoteText.trim(), translation: quoteTranslation.trim() }]); setQuoteText(''); setQuoteTranslation(''); }};

  const handleSave = async (publish = false) => {
    setIsSaving(true);
    setError('');
    if (!form.title || !form.classic_name) { setError('典籍名称和书名不能为空'); setIsSaving(false); return; }

    const updateData = {
      title: form.title,
      classic_name: form.classic_name,
      subtitle: form.subtitle || null,
      category_id: form.category_id || null,
      tags: form.tags,
      cover_url: form.cover_url || null,
      ai_formats: form.ai_formats,
      vernacular_text: form.vernacular_text || null,
      mindmap_url: form.mindmap_url || null,
      description: form.description || null,
      graded_content: (form.graded_l1 || form.graded_l2 || form.graded_l3) ? { L1: form.graded_l1, L2: form.graded_l2, L3: form.graded_l3 } : null,
      quotes: form.quotes.length > 0 ? form.quotes : null,
      screenshots: form.screenshots,
      baidu_link: form.baidu_link || null,
      baidu_code: form.baidu_code || null,
      quark_link: form.quark_link || null,
      quark_code: form.quark_code || null,
      format: form.format || null,
      size: form.size || null,
      status: publish ? 'published' : form.status,
      points_cost: form.points_cost,
      recommend_weight: form.recommend_weight,
      updated_at: new Date().toISOString(),
    };

    if (!supabase) { setError('演示模式：数据库未连接，无法保存'); setIsSaving(false); return; }
    const { error: saveErr } = await supabase.from('resources').update(updateData).eq('id', resourceId);
    if (saveErr) { console.error(saveErr); setError('保存失败，请重试'); setIsSaving(false); return; }

    if (publish) { router.push('/admin/resources'); } else { setError('保存成功'); setTimeout(() => setError(''), 2000); }
    router.refresh();
  };

  const handleDelete = async () => {
    if (!supabase) { router.push('/admin/resources'); return; }
    await supabase.from('resources').delete().eq('id', resourceId);
    router.push('/admin/resources');
    router.refresh();
  };

  if (isLoading) {
    return (
      <div className="max-w-[800px] animate-pulse space-y-6">
        <div className="h-8 skeleton rounded w-1/3" />
        <div className="h-64 skeleton rounded-xl" />
        <div className="h-48 skeleton rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-[800px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/resources" className="text-paper-500 hover:text-brand-500">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-serif text-xl font-semibold text-primary">编辑典籍</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setDeleteConfirm(true)}
            className="btn-ghost text-sm text-error hover:bg-error-light"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button onClick={() => handleSave(false)} disabled={isSaving} className="btn-secondary text-sm">
            保存
          </button>
          <button onClick={() => handleSave(true)} disabled={isSaving} className="btn-primary text-sm">
            保存并发布
          </button>
        </div>
      </div>

      {error && (
        <div className={`rounded-lg p-3 text-sm mb-4 ${error === '保存成功' ? 'bg-success-light text-success' : 'bg-error-light text-error'}`}>
          {error}
        </div>
      )}

      {deleteConfirm && (
        <div className="card p-6 mb-6 border-error bg-error-light">
          <h2 className="text-error font-semibold mb-2">确认删除</h2>
          <p className="text-sm text-secondary mb-4">此操作不可逆，该典籍的所有关联数据（评论、考试记录等）将被一并删除。</p>
          <div className="flex gap-3">
            <button onClick={handleDelete} className="bg-error text-white px-4 py-2 rounded-lg text-sm font-medium">确认删除</button>
            <button onClick={() => setDeleteConfirm(false)} className="btn-ghost text-sm">取消</button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Same form as new page */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">基本信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-sm font-medium text-primary mb-1.5 block">典籍名称 *</label><input type="text" value={form.title} onChange={(e) => update('title', e.target.value)} className="input-field" /></div>
            <div><label className="text-sm font-medium text-primary mb-1.5 block">书名 *</label><input type="text" value={form.classic_name} onChange={(e) => update('classic_name', e.target.value)} className="input-field" /></div>
            <div className="md:col-span-2"><label className="text-sm font-medium text-primary mb-1.5 block">副标题</label><input type="text" value={form.subtitle} onChange={(e) => update('subtitle', e.target.value)} className="input-field" /></div>
            <div><label className="text-sm font-medium text-primary mb-1.5 block">封面图 URL</label><input type="url" value={form.cover_url} onChange={(e) => update('cover_url', e.target.value)} className="input-field" /></div>
            <div><label className="text-sm font-medium text-primary mb-1.5 block">积分消耗</label><input type="number" value={form.points_cost} onChange={(e) => update('points_cost', Number(e.target.value))} min={1} className="input-field" /></div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-primary mb-1.5 block">状态</label>
              <select value={form.status} onChange={(e) => update('status', e.target.value)} className="input-field">
                <option value="draft">草稿</option>
                <option value="published">已发布</option>
                <option value="archived">已归档</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">标签</h2>
          <div className="flex gap-2 mb-3">
            <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); }}} placeholder="输入标签后回车" className="input-field flex-1 text-sm" />
            <button onClick={addTag} className="btn-secondary text-sm">添加</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.tags.map((t) => <span key={t} className="tag gap-1">{t}<button onClick={() => removeTag(t)} className="hover:text-error"><X className="w-3 h-3" /></button></span>)}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">AI 蒸馏格式</h2>
          <div className="flex flex-wrap gap-2">
            {AI_FORMAT_OPTIONS.map((opt) => (
              <button key={opt.value} onClick={() => toggleFormat(opt.value)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${form.ai_formats.includes(opt.value) ? 'bg-brand-500 text-white' : 'bg-paper-200 text-secondary hover:bg-paper-300'}`}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">内容编辑</h2>
          <div className="space-y-4">
            <div><label className="text-sm font-medium text-primary mb-1.5 block">典籍概览</label><textarea value={form.description} onChange={(e) => update('description', e.target.value)} rows={6} className="input-field resize-y" /></div>
            <div><label className="text-sm font-medium text-primary mb-1.5 block">白话译文</label><textarea value={form.vernacular_text} onChange={(e) => update('vernacular_text', e.target.value)} rows={8} className="input-field resize-y font-serif" /></div>
            <div><label className="text-sm font-medium text-primary mb-1.5 block">思维导图 URL</label><input type="url" value={form.mindmap_url} onChange={(e) => update('mindmap_url', e.target.value)} className="input-field" /></div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">分级阅读</h2>
          {(['L1', 'L2', 'L3'] as const).map((level) => {
            const labels: Record<string, string> = { L1: '入门', L2: '进阶', L3: '深度' };
            const key = `graded_${level.toLowerCase()}` as keyof typeof form;
            return (
              <div key={level} className="mb-4 last:mb-0">
                <label className="text-sm font-medium text-primary mb-1.5 block">{labels[level]}</label>
                <textarea value={String(form[key] || '')} onChange={(e) => update(key, e.target.value)} rows={3} className="input-field resize-y font-serif" />
              </div>
            );
          })}
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">金句摘录</h2>
          <div className="flex gap-3 mb-3">
            <input type="text" value={quoteText} onChange={(e) => setQuoteText(e.target.value)} placeholder="原文" className="input-field flex-1 text-sm" />
            <input type="text" value={quoteTranslation} onChange={(e) => setQuoteTranslation(e.target.value)} placeholder="译文" className="input-field flex-1 text-sm" />
            <button onClick={addQuote} className="btn-secondary text-sm whitespace-nowrap">添加</button>
          </div>
          {form.quotes.map((q, i) => (
            <div key={i} className="bg-paper-50 rounded-lg p-3 mb-2 flex items-start justify-between">
              <div><div className="font-serif text-primary text-sm">{q.text}</div><div className="text-xs text-secondary mt-1">{q.translation}</div></div>
              <button onClick={() => update('quotes', form.quotes.filter((_, idx) => idx !== i))} className="text-paper-500 hover:text-error ml-2"><X className="w-4 h-4" /></button>
            </div>
          ))}
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">预览截图</h2>
          <div className="flex gap-2 mb-3"><input type="url" value={screenshotInput} onChange={(e) => setScreenshotInput(e.target.value)} placeholder="图片 URL" className="input-field flex-1 text-sm" /><button onClick={addScreenshot} className="btn-secondary text-sm">添加</button></div>
          <div className="flex flex-wrap gap-3">
            {form.screenshots.map((url, i) => (
              <div key={i} className="relative group"><img src={url} alt="" className="w-24 h-24 object-cover rounded-lg" /><button onClick={() => update('screenshots', form.screenshots.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-error text-white flex items-center justify-center opacity-0 group-hover:opacity-100"><X className="w-3 h-3" /></button></div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">下载链接</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-sm font-medium text-primary mb-1.5 block">百度网盘链接</label><input type="url" value={form.baidu_link} onChange={(e) => update('baidu_link', e.target.value)} className="input-field" /><label className="text-sm font-medium text-primary mb-1.5 block mt-3">提取码</label><input type="text" value={form.baidu_code} onChange={(e) => update('baidu_code', e.target.value)} className="input-field" /></div>
            <div><label className="text-sm font-medium text-primary mb-1.5 block">夸克网盘链接</label><input type="url" value={form.quark_link} onChange={(e) => update('quark_link', e.target.value)} className="input-field" /><label className="text-sm font-medium text-primary mb-1.5 block mt-3">提取码</label><input type="text" value={form.quark_code} onChange={(e) => update('quark_code', e.target.value)} className="input-field" /></div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">其他信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="text-sm font-medium text-primary mb-1.5 block">文件格式</label><input type="text" value={form.format} onChange={(e) => update('format', e.target.value)} className="input-field" /></div>
            <div><label className="text-sm font-medium text-primary mb-1.5 block">文件大小</label><input type="text" value={form.size} onChange={(e) => update('size', e.target.value)} className="input-field" /></div>
            <div><label className="text-sm font-medium text-primary mb-1.5 block">推荐权重</label><input type="number" value={form.recommend_weight} onChange={(e) => update('recommend_weight', Number(e.target.value))} min={0} max={100} className="input-field" /></div>
          </div>
        </div>

        <div className="flex gap-3 pb-8">
          <button onClick={() => handleSave(false)} disabled={isSaving} className="btn-secondary">保存</button>
          <button onClick={() => handleSave(true)} disabled={isSaving} className="btn-primary">保存并发布</button>
        </div>
      </div>
    </div>
  );
}
