'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2, Send, Check, Edit3, Copy, BookOpen } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import type { AiGenerateResult } from '@/lib/ai';

// ─── Props ─────────────────────────────────

interface AiCreateDialogProps {
  open: boolean;
  onClose: () => void;
}

// ─── 步骤枚举 ──────────────────────────────

type Step = 'input' | 'generating' | 'preview';

// ─── 示例素材 ─────────────────────────────

const SAMPLE_MATERIAL = `子曰："学而时习之，不亦说乎？有朋自远方来，不亦乐乎？人不知而不愠，不亦君子乎？"

有子曰："其为人也孝弟，而好犯上者，鲜矣；不好犯上而好作乱者，未之有也。君子务本，本立而道生。孝弟也者，其为仁之本与！"

子曰："巧言令色，鲜矣仁！"

曾子曰："吾日三省吾身：为人谋而不忠乎？与朋友交而不信乎？传不习乎？"

子曰："道千乘之国，敬事而信，节用而爱人，使民以时。"

子曰："弟子入则孝，出则弟，谨而信，泛爱众，而亲仁。行有余力，则以学文。"`;

// ─── 组件 ─────────────────────────────────

export function AiCreateDialog({ open, onClose }: AiCreateDialogProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>('input');
  const [sourceMaterial, setSourceMaterial] = useState('');
  const [result, setResult] = useState<AiGenerateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ─── 重置状态 ────────────────────────────

  const resetState = () => {
    setStep('input');
    setSourceMaterial('');
    setResult(null);
    setError(null);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  // ─── 填入示例 ────────────────────────────

  const fillSample = () => {
    setSourceMaterial(SAMPLE_MATERIAL);
    textareaRef.current?.focus();
  };

  // ─── AI 生成 ─────────────────────────────

  const handleGenerate = async () => {
    const trimmed = sourceMaterial.trim();
    if (trimmed.length < 10) {
      setError('素材内容过短，请至少输入 10 个字符');
      return;
    }
    setError(null);
    setStep('generating');

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceMaterial: trimmed }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || '生成失败');
      }

      setResult(data.data);
      setStep('preview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI 生成失败，请重试');
      setStep('input');
    }
  };

  // ─── 创建资源 ────────────────────────────

  const handleCreate = () => {
    if (!result) return;
    // 将生成结果存入 sessionStorage，新建页面读取
    sessionStorage.setItem('ai_generated_resource', JSON.stringify(result));
    router.push('/admin/resources/new?ai=1');
    handleClose();
  };

  // ─── 渲染 — 输入步骤 ────────────────────

  const renderInput = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-secondary mb-2">
        <BookOpen className="w-4 h-4" />
        <span>将古籍原文或相关资料粘贴到下方，AI 将自动生成完整的书籍内容</span>
      </div>

      <div className="relative">
        <textarea
          ref={textareaRef}
          value={sourceMaterial}
          onChange={(e) => {
            setSourceMaterial(e.target.value);
            if (error) setError(null);
          }}
          placeholder="在此粘贴古籍原文内容...
例如：论语原文、道德经章节、孟子选段等

💡 支持纯文本、带标点符号的古文、以及现代文摘要"
          rows={14}
          className="w-full rounded-xl border border-subtle bg-paper-50 p-4 text-sm text-primary
                     placeholder:text-paper-400 resize-y
                     focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-300
                     transition-all min-h-[240px]"
        />
        {!sourceMaterial && (
          <button
            onClick={fillSample}
            className="absolute bottom-3 right-3 text-xs text-brand-500 hover:text-brand-700
                       bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors"
          >
            填入示例
          </button>
        )}
      </div>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <div className="text-xs text-secondary">
          {sourceMaterial.length > 0
            ? `已输入 ${sourceMaterial.length} 字符`
            : '建议输入 100 字以上以获得最佳效果'}
        </div>
        <div className="flex gap-3">
          <button onClick={handleClose} className="btn-secondary text-sm px-4 py-2">
            取消
          </button>
          <button
            onClick={handleGenerate}
            disabled={sourceMaterial.trim().length < 10}
            className="btn-primary text-sm px-5 py-2 flex items-center gap-2
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" />
            AI 智能生成
          </button>
        </div>
      </div>
    </div>
  );

  // ─── 渲染 — 生成中 ────────────────────────

  const renderGenerating = () => (
    <div className="flex flex-col items-center justify-center py-16 space-y-6">
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl bg-brand-50 flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
        </div>
        <Sparkles className="absolute -top-1 -right-1 w-6 h-6 text-amber-400" />
      </div>
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold text-primary">AI 正在分析素材...</h3>
        <p className="text-sm text-secondary max-w-sm">
          正在提取关键词、识别典籍信息、
          <br />
          生成白话译文与结构化内容
        </p>
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-brand-400 animate-bounce"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  );

  // ─── 渲染 — 预览步骤 ─────────────────────

  const renderPreview = () => {
    if (!result) return null;

    const fields: { label: string; value: string | number | null | undefined }[] = [
      { label: '书名', value: result.title },
      { label: '经典原著', value: result.classic_name },
      { label: '副标题', value: result.subtitle },
      { label: '作者', value: result.author },
      { label: '朝代', value: result.dynasty },
      { label: '建议积分', value: result.suggested_points },
      { label: '阅读时长', value: `${result.suggested_reading_time} 分钟` },
    ];

    const badges = [
      { label: '白话译文', has: !!result.vernacular_text },
      { label: '精华摘要', has: !!result.summary_text },
      { label: '分级阅读', has: !!result.graded_content },
      { label: '金句摘录', has: result.quotes && result.quotes.length > 0 },
      { label: '难句解析', has: !!result.annotation_text },
      { label: '思维导图', has: !!result.mindmap_outline },
    ];

    return (
      <div className="space-y-5">
        {/* 描述 */}
        <div className="bg-brand-50/50 border border-brand-100 rounded-xl p-4">
          <p className="text-sm text-primary leading-relaxed whitespace-pre-line line-clamp-4">
            {result.description || '暂无描述'}
          </p>
        </div>

        {/* 字段信息 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {fields.map(
            (f) =>
              f.value && (
                <div key={f.label} className="space-y-0.5">
                  <span className="text-xs text-secondary">{f.label}</span>
                  <p className="text-sm font-medium text-primary truncate">{String(f.value)}</p>
                </div>
              )
          )}
        </div>

        {/* 标签 */}
        {result.tags && result.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {result.tags.map((tag) => (
              <span key={tag} className="tag text-xs">{tag}</span>
            ))}
          </div>
        )}

        {/* AI 格式检查 */}
        <div className="flex flex-wrap gap-2">
          {badges.map((b) => (
            <span
              key={b.label}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium
                ${b.has ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-paper-50 text-paper-400 border border-paper-200'}`}
            >
              {b.has ? <Check className="w-3 h-3" /> : <span className="w-3 h-3" />}
              {b.label}
            </span>
          ))}
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center justify-between pt-3 border-t border-subtle">
          <button
            onClick={() => setStep('input')}
            className="text-sm text-secondary hover:text-primary transition-colors flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            重新输入素材
          </button>
          <div className="flex gap-3">
            <button onClick={handleClose} className="btn-secondary text-sm px-4 py-2">
              取消
            </button>
            <button
              onClick={handleCreate}
              className="btn-primary text-sm px-5 py-2 flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              创建资源
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ─── 主渲染 ─────────────────────────────

  const stepTitles: Record<Step, string> = {
    input: 'AI 智能创作',
    generating: 'AI 生成中',
    preview: '生成预览',
  };

  const stepDescriptions: Record<Step, string> = {
    input: '粘贴古籍原文素材，让 AI 自动生成完整的书籍内容',
    generating: 'AI 正在分析您提供的素材，请稍候...',
    preview: '检查 AI 生成的内容，确认无误后可创建资源',
  };

  return (
    <Dialog
      open={open}
      onClose={step === 'generating' ? undefined : handleClose}
      title={stepTitles[step]}
      description={stepDescriptions[step]}
      maxWidth="xl"
      showClose={step !== 'generating'}
    >
      {step === 'input' && renderInput()}
      {step === 'generating' && renderGenerating()}
      {step === 'preview' && renderPreview()}
    </Dialog>
  );
}
