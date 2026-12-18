'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, Eye, Plus, X, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Resource, AIFormat, ResourceStatus } from '@/types';
import type { AiGenerateResult } from '@/lib/ai';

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

export default function NewResourcePage() {
  return (
    <Suspense fallback={
      <div className="max-w-[800px] p-8 flex items-center justify-center">
        <div className="animate-pulse text-secondary text-sm">加载中...</div>
      </div>
    }>
      <NewResourcePageContent />
    </Suspense>
  );
}

function NewResourcePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAiMode = searchParams.get('ai') === '1';
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [aiPrefilled, setAiPrefilled] = useState(false);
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

  // ── AI 预填充 ──
  useEffect(() => {
    if (isAiMode && !aiPrefilled) {
      try {
        const raw = sessionStorage.getItem('ai_generated_resource');
        if (raw) {
          const data: AiGenerateResult = JSON.parse(raw);
          setForm((prev) => ({
            ...prev,
            title: data.title,
            classic_name: data.classic_name,
            subtitle: data.subtitle,
            description: data.description,
            tags: data.tags || [],
            vernacular_text: data.vernacular_text || '',
            graded_l1: data.graded_content?.L1 || '',
            graded_l2: data.graded_content?.L2 || '',
            graded_l3: data.graded_content?.L3 || '',
            quotes: data.quotes || [],
            points_cost: data.suggested_points || 5,
            // 自动勾选有内容的 AI format
            ai_formats: [
              data.vernacular_text && 'vernacular',
              data.summary_text && 'summary',
              data.graded_content && 'graded',
              data.quotes && data.quotes.length > 0 && 'card',
              data.annotation_text && 'annotation',
              data.mindmap_outline && 'mindmap',
            ].filter(Boolean) as AIFormat[],
          }));
          // 清除 sessionStorage
          sessionStorage.removeItem('ai_generated_resource');
        }
      } catch {
        // 数据解析失败，忽略
      }
      setAiPrefilled(true);
    }
  }, [isAiMode, aiPrefilled]);

  const update = (key: string, value: unknown) => setForm((prev) => ({ ...prev, [key]: value }));

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) {
      update('tags', [...form.tags, t]);
    }
    setTagInput('');
  };

  const removeTag = (t: string) => {
    update('tags', form.tags.filter((tag) => tag !== t));
  };

  const toggleFormat = (fmt: AIFormat) => {
    update('ai_formats', form.ai_formats.includes(fmt)
      ? form.ai_formats.filter((f) => f !== fmt)
      : [...form.ai_formats, fmt]
    );
  };

  const addScreenshot = () => {
    const url = screenshotInput.trim();
    if (url) {
      update('screenshots', [...form.screenshots, url]);
    }
    setScreenshotInput('');
  };

  const addQuote = () => {
    if (quoteText.trim() && quoteTranslation.trim()) {
      update('quotes', [...form.quotes, { text: quoteText.trim(), translation: quoteTranslation.trim() }]);
      setQuoteText('');
      setQuoteTranslation('');
    }
  };

  const handleSave = async (publish = false) => {
    setIsSaving(true);
    setError('');

    if (!form.title || !form.classic_name) {
      setError('典籍名称和书名不能为空');
      setIsSaving(false);
      return;
    }

    const resource = {
      title: form.title,
      classic_name: form.classic_name,
      subtitle: form.subtitle,
      category_id: form.category_id,
      tags: form.tags,
      cover_url: form.cover_url,
      ai_formats: form.ai_formats,
      vernacular_text: form.vernacular_text || null,
      mindmap_url: form.mindmap_url || null,
      description: form.description,
      graded_content: (form.graded_l1 || form.graded_l2 || form.graded_l3) ? {
        L1: form.graded_l1,
        L2: form.graded_l2,
        L3: form.graded_l3,
      } : null,
      quotes: form.quotes.length > 0 ? form.quotes : null,
      screenshots: form.screenshots,
      baidu_link: form.baidu_link || null,
      baidu_code: form.baidu_code || null,
      quark_link: form.quark_link || null,
      quark_code: form.quark_code || null,
      format: form.format || null,
      size: form.size || null,
      status: publish ? 'published' : 'draft',
      points_cost: form.points_cost,
      recommend_weight: form.recommend_weight,
    };

    if (!supabase) {
      setError('演示模式：数据库未连接，无法保存典籍');
      setIsSaving(false);
      return;
    }

    const { data, error: saveErr } = await supabase
      .from('resources')
      .insert(resource)
      .select('id')
      .single();

    if (saveErr) {
      console.error(saveErr);
      setError('保存失败，请重试');
      setIsSaving(false);
      return;
    }

    router.push(publish ? '/admin/resources' : `/admin/resources/${data.id}`);
    router.refresh();
  };

  return (
    <div className="max-w-[800px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/resources" className="text-paper-500 hover:text-brand-500">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-serif text-xl font-semibold text-primary">
            {isAiMode ? 'AI 智能创作' : '添加典籍'}
          </h1>
          {isAiMode && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs
                             bg-brand-50 text-brand-600 border border-brand-200">
              <Sparkles className="w-3 h-3" />
              AI 预填充
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleSave(false)} disabled={isSaving} className="btn-secondary text-sm">
            <Save className="w-4 h-4 inline mr-1" /> 保存草稿
          </button>
          <button onClick={() => handleSave(true)} disabled={isSaving} className="btn-primary text-sm">
            <Eye className="w-4 h-4 inline mr-1" /> 直接发布
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-error-light text-error rounded-lg p-3 text-sm mb-4">{error}</div>
      )}

      <div className="space-y-6">
        {/* Basic info */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">基本信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">典籍名称 *</label>
              <input type="text" value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="如：论语精解" className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">书名 *</label>
              <input type="text" value={form.classic_name} onChange={(e) => update('classic_name', e.target.value)} placeholder="如：论语" className="input-field" />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-primary mb-1.5 block">副标题</label>
              <input type="text" value={form.subtitle} onChange={(e) => update('subtitle', e.target.value)} placeholder="简短描述" className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">封面图 URL</label>
              <input type="url" value={form.cover_url} onChange={(e) => update('cover_url', e.target.value)} placeholder="https://..." className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">积分消耗</label>
              <input type="number" value={form.points_cost} onChange={(e) => update('points_cost', Number(e.target.value))} min={1} className="input-field" />
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">标签</h2>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); }}}
              placeholder="输入标签后回车"
              className="input-field flex-1 text-sm"
            />
            <button onClick={addTag} className="btn-secondary text-sm">添加</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.tags.map((t) => (
              <span key={t} className="tag gap-1">
                {t}
                <button onClick={() => removeTag(t)} className="hover:text-error"><X className="w-3 h-3" /></button>
              </span>
            ))}
          </div>
        </div>

        {/* AI formats */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">AI 蒸馏格式</h2>
          <div className="flex flex-wrap gap-2">
            {AI_FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => toggleFormat(opt.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  form.ai_formats.includes(opt.value)
                    ? 'bg-brand-500 text-white'
                    : 'bg-paper-200 text-secondary hover:bg-paper-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">内容编辑</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">典籍概览</label>
              <textarea
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                rows={6}
                className="input-field resize-y"
                placeholder="支持 HTML 格式，描述典籍的核心价值和亮点"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">白话译文</label>
              <textarea
                value={form.vernacular_text}
                onChange={(e) => update('vernacular_text', e.target.value)}
                rows={8}
                className="input-field resize-y font-serif"
                placeholder="AI 生成的白话译文，支持 HTML 格式"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">思维导图 URL</label>
              <input type="url" value={form.mindmap_url} onChange={(e) => update('mindmap_url', e.target.value)} placeholder="https://..." className="input-field" />
            </div>
          </div>
        </div>

        {/* Graded reading */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">分级阅读</h2>
          {(['L1', 'L2', 'L3'] as const).map((level) => {
            const labels: Record<string, string> = { L1: '入门', L2: '进阶', L3: '深度' };
            return (
              <div key={level} className="mb-4 last:mb-0">
                <label className="text-sm font-medium text-primary mb-1.5 block">{labels[level]}</label>
                <textarea
                  value={String(form[`graded_${level.toLowerCase()}` as keyof typeof form] || '')}
                  onChange={(e) => update(`graded_${level.toLowerCase()}`, e.target.value)}
                  rows={3}
                  className="input-field resize-y font-serif"
                  placeholder={`${labels[level]}版本内容，支持 HTML`}
                />
              </div>
            );
          })}
        </div>

        {/* Quotes */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">金句摘录</h2>
          <div className="flex gap-3 mb-3">
            <input type="text" value={quoteText} onChange={(e) => setQuoteText(e.target.value)} placeholder="原文" className="input-field flex-1 text-sm" />
            <input type="text" value={quoteTranslation} onChange={(e) => setQuoteTranslation(e.target.value)} placeholder="译文" className="input-field flex-1 text-sm" />
            <button onClick={addQuote} className="btn-secondary text-sm whitespace-nowrap">添加</button>
          </div>
          {form.quotes.map((q, i) => (
            <div key={i} className="bg-paper-50 rounded-lg p-3 mb-2 flex items-start justify-between">
              <div>
                <div className="font-serif text-primary text-sm">{q.text}</div>
                <div className="text-xs text-secondary mt-1">{q.translation}</div>
              </div>
              <button onClick={() => update('quotes', form.quotes.filter((_, idx) => idx !== i))} className="text-paper-500 hover:text-error ml-2">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Screenshots */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">预览截图</h2>
          <div className="flex gap-2 mb-3">
            <input type="url" value={screenshotInput} onChange={(e) => setScreenshotInput(e.target.value)} placeholder="图片 URL" className="input-field flex-1 text-sm" />
            <button onClick={addScreenshot} className="btn-secondary text-sm">添加</button>
          </div>
          <div className="flex flex-wrap gap-3">
            {form.screenshots.map((url, i) => (
              <div key={i} className="relative group">
                <img src={url} alt="" className="w-24 h-24 object-cover rounded-lg" />
                <button onClick={() => update('screenshots', form.screenshots.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-error text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Download links */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">下载链接</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">百度网盘链接</label>
              <input type="url" value={form.baidu_link} onChange={(e) => update('baidu_link', e.target.value)} placeholder="https://pan.baidu.com/..." className="input-field" />
              <label className="text-sm font-medium text-primary mb-1.5 block mt-3">提取码</label>
              <input type="text" value={form.baidu_code} onChange={(e) => update('baidu_code', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">夸克网盘链接</label>
              <input type="url" value={form.quark_link} onChange={(e) => update('quark_link', e.target.value)} placeholder="https://pan.quark.cn/..." className="input-field" />
              <label className="text-sm font-medium text-primary mb-1.5 block mt-3">提取码</label>
              <input type="text" value={form.quark_code} onChange={(e) => update('quark_code', e.target.value)} className="input-field" />
            </div>
          </div>
        </div>

        {/* Extra info */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">其他信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">文件格式</label>
              <input type="text" value={form.format} onChange={(e) => update('format', e.target.value)} placeholder="PDF / ZIP" className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">文件大小</label>
              <input type="text" value={form.size} onChange={(e) => update('size', e.target.value)} placeholder="如 15MB" className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">推荐权重</label>
              <input type="number" value={form.recommend_weight} onChange={(e) => update('recommend_weight', Number(e.target.value))} min={0} max={100} className="input-field" />
            </div>
          </div>
        </div>

        {/* Bottom actions */}
        <div className="flex gap-3 pb-8">
          <button onClick={() => handleSave(false)} disabled={isSaving} className="btn-secondary">
            <Save className="w-4 h-4 inline mr-1" /> 保存草稿
          </button>
          <button onClick={() => handleSave(true)} disabled={isSaving} className="btn-primary">
            <Eye className="w-4 h-4 inline mr-1" /> 直接发布
          </button>
        </div>
      </div>
    </div>
  );
}
