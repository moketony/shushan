'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Star, Download, Eye, Copy, MessageSquare, FileQuestion, Sparkles, BookOpen, Brain, FileText, Layers } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber, timeAgo, cn } from '@/lib/utils/cn';
import type { Resource, Comment, ExamRecord } from '@/types';
import { MOCK_RESOURCES, MOCK_COMMENTS } from '@/lib/mock-data';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch { /* Supabase not configured */ }

type DetailTab = 'ai-interpretation' | 'exam' | 'discussion';

export default function ClassicDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const resourceId = params.id as string;

  const [resource, setResource] = useState<Resource | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [lastExam, setLastExam] = useState<ExamRecord | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('ai-interpretation');
  const [commentText, setCommentText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState<'baidu' | 'quark' | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      if (!supabase) throw new Error('no-supabase');

      const { data: res } = await supabase
        .from('resources')
        .select('*')
        .eq('id', resourceId)
        .single();

      if (res) {
        setResource(res as Resource);
        await supabase.rpc('increment_view', { resource_id: resourceId });
      } else {
        throw new Error('not-found');
      }

      const { data: cmts } = await supabase
        .from('comments')
        .select('*, profiles(id, nickname, avatar_url)')
        .eq('resource_id', resourceId)
        .eq('status', 'visible')
        .is('parent_id', null)
        .order('created_at', { ascending: false })
        .limit(20);
      setComments((cmts as Comment[]) || []);

      if (user) {
        const { data: fav } = await supabase
          .from('favorites')
          .select('id')
          .eq('user_id', user.id)
          .eq('resource_id', resourceId)
          .maybeSingle();
        setIsFavorited(!!fav);

        const { data: exam } = await supabase
          .from('exam_records')
          .select('*')
          .eq('user_id', user.id)
          .eq('resource_id', resourceId)
          .order('submitted_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        setLastExam(exam as ExamRecord);
      }
    } catch {
      // 降级到 mock 数据
      const mockRes = MOCK_RESOURCES.find((r) => r.id === resourceId) || MOCK_RESOURCES[0];
      setResource(mockRes);
      setComments(MOCK_COMMENTS.filter((c) => c.resource_id === mockRes.id).length > 0
        ? MOCK_COMMENTS.filter((c) => c.resource_id === mockRes.id)
        : MOCK_COMMENTS);
    } finally {
      setIsLoading(false);
    }
  }, [resourceId, user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const toggleFavorite = async () => {
    if (!user) {
      router.push('/login?redirect=' + encodeURIComponent(`/classic/${resourceId}`));
      return;
    }
    if (!supabase) { setIsFavorited(!isFavorited); return; }
    if (isFavorited) {
      await supabase.from('favorites').delete().eq('user_id', user.id).eq('resource_id', resourceId);
    } else {
      await supabase.from('favorites').insert({ user_id: user.id, resource_id: resourceId });
    }
    setIsFavorited(!isFavorited);
  };

  const handleDownload = async () => {
    if (!user) {
      router.push('/login?redirect=' + encodeURIComponent(`/classic/${resourceId}`));
      return;
    }
    setShowDownloadModal(true);
  };

  const copyCode = (type: 'baidu' | 'quark', code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedCode(type);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const postComment = async () => {
    if (!commentText.trim()) return;
    if (!user) { router.push('/login'); return; }

    const newComment: Comment = {
      id: `tmp-${Date.now()}`,
      resource_id: resourceId,
      user_id: user.id,
      parent_id: null,
      content: commentText.trim(),
      like_count: 0,
      status: 'visible',
      created_at: new Date().toISOString(),
      user: { id: user.id, nickname: user.nickname, avatar_url: null },
    };
    setComments((prev) => [newComment, ...prev]);
    setCommentText('');

    if (supabase) {
      await supabase.from('comments').insert({
        resource_id: resourceId,
        user_id: user.id,
        content: commentText.trim(),
        status: 'visible',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-[960px] mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 skeleton rounded w-2/3" />
          <div className="h-4 skeleton rounded w-1/2" />
          <div className="h-48 skeleton rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-40 skeleton rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="max-w-[960px] mx-auto px-4 py-16">
        <EmptyState title="资源不存在" description="该典籍可能已下架或链接无效" actionLabel="返回首页" actionHref="/" />
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="text-xs text-paper-500 mb-6">
        <a href="/" className="hover:text-brand-500">首页</a>
        <span className="mx-2">/</span>
        <a href="/category/guoxue" className="hover:text-brand-500">国学经典</a>
        <span className="mx-2">/</span>
        <span className="text-secondary">{resource.classic_name}</span>
      </nav>

      {/* Classic Info Header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Cover */}
          <div className="w-full sm:w-40 shrink-0">
            <div className="aspect-[3/4] rounded-lg overflow-hidden bg-paper-200">
              {resource.cover_url ? (
                <img src={resource.cover_url} alt={resource.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="w-12 h-12 text-paper-400" />
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="font-serif text-2xl font-semibold text-primary">{resource.title}</h1>
                <p className="text-secondary mt-1">{resource.subtitle}</p>
                <div className="flex items-center gap-2 mt-2 text-sm text-paper-500">
                  {resource.author && <span>作者：{resource.author}</span>}
                  {resource.dynasty && <><span>·</span><span>{resource.dynasty}·{resource.dynasty.endsWith('代') ? '' : '代'}</span></>}
                </div>
              </div>
              <button
                onClick={toggleFavorite}
                className={cn(
                  'p-2 rounded-lg transition-colors shrink-0',
                  isFavorited ? 'text-accent-500 bg-accent-300/10' : 'text-paper-400 hover:text-accent-500'
                )}
                aria-label={isFavorited ? '取消收藏' : '收藏'}
              >
                <Star className="w-5 h-5" fill={isFavorited ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-secondary">
              <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {formatNumber(resource.view_count)} 浏览</span>
              <span>·</span>
              <span className="text-brand-600 font-medium">{resource.points_cost} 积分可解锁</span>
              {resource.format && <><span>·</span><span>{resource.format}</span></>}
            </div>

            {/* AI 格式标签 */}
            {resource.ai_formats && resource.ai_formats.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {resource.ai_formats.map((fmt) => {
                  const fmtMap: Record<string, string> = {
                    vernacular: '📖 白话译文',
                    mindmap: '🧠 思维导图',
                    summary: '📋 精华摘要',
                    graded: '🎯 分级阅读',
                    quotes: '✨ 金句卡片',
                    analysis: '🔍 难句解析',
                  };
                  return <span key={fmt} className="tag text-xs">{fmtMap[fmt] || fmt}</span>;
                })}
              </div>
            )}

            {resource.tags && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {resource.tags.map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3 mt-4">
              <button onClick={handleDownload} className="btn-primary text-sm py-2 px-5">
                <Download className="w-4 h-4 inline mr-1" />
                {user ? `解锁完整包（${resource.points_cost} 积分）` : '登录后下载'}
              </button>
              <button
                onClick={() => router.push(`/classic/${resourceId}/exam`)}
                className="btn-secondary text-sm py-2 px-5"
              >
                <FileQuestion className="w-4 h-4 inline mr-1" />
                测一测
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-subtle mb-6">
        {[
          { key: 'ai-interpretation' as DetailTab, label: 'AI 解读', icon: Sparkles },
          { key: 'exam' as DetailTab, label: '测一测', icon: FileQuestion },
          { key: 'discussion' as DetailTab, label: `讨论 (${comments.length})`, icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex items-center gap-1.5 px-5 py-3 text-sm font-medium border-b-2 transition-colors',
                activeTab === tab.key
                  ? 'border-brand-500 text-brand-600'
                  : 'border-transparent text-paper-500 hover:text-secondary'
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab: AI Interpretation */}
      {activeTab === 'ai-interpretation' && (
        <div className="space-y-6">
          {/* Vernacular Translation */}
          {resource.vernacular_text && (
            <div className="card p-6">
              <h2 className="font-serif text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-brand-500" />
                AI 白话译文
              </h2>
              <div className="reading-content prose max-w-none">
                <div dangerouslySetInnerHTML={{ __html: resource.vernacular_text }} />
              </div>
            </div>
          )}

          {/* Mind Map */}
          {resource.mindmap_url && (
            <div className="card p-6">
              <h2 className="font-serif text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-brand-500" />
                核心概念思维导图
              </h2>
              <img src={resource.mindmap_url} alt="思维导图" className="w-full rounded-lg" />
            </div>
          )}

          {/* Description */}
          {resource.description && (
            <div className="card p-6">
              <h2 className="font-serif text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-500" />
                典籍概览
              </h2>
              <div className="reading-content" dangerouslySetInnerHTML={{ __html: resource.description }} />
            </div>
          )}

          {/* Graded Reading */}
          {resource.graded_content && (
            <div className="card p-6">
              <h2 className="font-serif text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-brand-500" />
                分级阅读
              </h2>
              <GradedReadingTabs content={resource.graded_content} />
            </div>
          )}

          {/* Screenshots */}
          {resource.screenshots && resource.screenshots.length > 0 && (
            <div className="card p-6">
              <h2 className="font-serif text-lg font-semibold text-primary mb-4">内容预览</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {resource.screenshots.map((url, i) => (
                  <img key={i} src={url} alt={`预览 ${i + 1}`} className="w-full rounded-lg" loading="lazy" />
                ))}
              </div>
            </div>
          )}

          {/* Download Area */}
          <div className="card p-6">
            <h2 className="font-serif text-lg font-semibold text-primary mb-4 flex items-center gap-2">
              <Download className="w-5 h-5 text-brand-500" />
              下载完整解读包
            </h2>
            <p className="text-sm text-secondary mb-4">
              包含：原文 PDF + 白话译文 + 金句高清图 + 思维导图大图 + 分级阅读三档全文
            </p>

            {showDownloadModal ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {resource.baidu_link ? (
                  <div className="bg-paper-100 rounded-lg p-4">
                    <div className="text-sm font-medium text-primary mb-2">🔵 百度网盘</div>
                    <a href={resource.baidu_link} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-brand-500 hover:underline break-all block mb-2">
                      {resource.baidu_link}
                    </a>
                    {resource.baidu_code && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-paper-500">提取码：</span>
                        <code className="bg-white px-2 py-0.5 rounded text-brand-600 text-xs font-mono">{resource.baidu_code}</code>
                        <button
                          onClick={() => copyCode('baidu', resource.baidu_code!)}
                          className="text-brand-500 hover:text-brand-600 text-xs flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          {copiedCode === 'baidu' ? '已复制' : '复制'}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-paper-100 rounded-lg p-4 text-center text-paper-500 text-sm">暂无百度网盘链接</div>
                )}
                {resource.quark_link ? (
                  <div className="bg-paper-100 rounded-lg p-4">
                    <div className="text-sm font-medium text-primary mb-2">🟡 夸克网盘</div>
                    <a href={resource.quark_link} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-brand-500 hover:underline break-all block mb-2">
                      {resource.quark_link}
                    </a>
                    {resource.quark_code && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-paper-500">提取码：</span>
                        <code className="bg-white px-2 py-0.5 rounded text-brand-600 text-xs font-mono">{resource.quark_code}</code>
                        <button
                          onClick={() => copyCode('quark', resource.quark_code!)}
                          className="text-brand-500 hover:text-brand-600 text-xs flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          {copiedCode === 'quark' ? '已复制' : '复制'}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-paper-100 rounded-lg p-4 text-center text-paper-500 text-sm">暂无夸克网盘链接</div>
                )}
              </div>
            ) : (
              <button onClick={handleDownload} className="btn-primary text-sm py-2.5 px-6">
                <Download className="w-4 h-4 inline mr-1.5" />
                {user ? `解锁下载（${resource.points_cost} 积分）` : '登录后解锁下载'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tab: Exam */}
      {activeTab === 'exam' && (
        <div>
          {lastExam ? (
            <div className="card p-6 mb-6">
              <h2 className="font-serif text-lg font-semibold text-primary mb-4">上次成绩</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-brand-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-brand-600">{lastExam.user_score}/{lastExam.total_score}</div>
                  <div className="text-xs text-secondary mt-1">得分</div>
                </div>
                <div className="bg-paper-100 rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary">{(lastExam.accuracy * 100).toFixed(0)}%</div>
                  <div className="text-xs text-secondary mt-1">正确率</div>
                </div>
                <div className="bg-paper-100 rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary">{Math.floor(lastExam.duration_seconds / 60)} 分钟</div>
                  <div className="text-xs text-secondary mt-1">用时</div>
                </div>
                <div className="bg-paper-100 rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary">{timeAgo(lastExam.submitted_at)}</div>
                  <div className="text-xs text-secondary mt-1">考试时间</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-8 text-center mb-6">
              <FileQuestion className="w-12 h-12 text-paper-400 mx-auto mb-3" />
              <h2 className="font-serif text-lg font-semibold text-primary mb-2">还没有测试记录</h2>
              <p className="text-sm text-secondary mb-4">学完本书后，来测测你掌握了多少</p>
            </div>
          )}
          <div className="flex justify-center gap-3">
            <button
              onClick={() => router.push(`/classic/${resourceId}/exam`)}
              className="btn-primary px-8 py-3"
            >
              开始完整测试（20 题 · 30 分钟）
            </button>
          </div>
        </div>
      )}

      {/* Tab: Discussion */}
      {activeTab === 'discussion' && (
        <div>
          {/* Comment Input */}
          {user ? (
            <div className="card p-4 mb-6">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="分享你的学习心得..."
                className="input-field resize-none h-24 text-sm"
                maxLength={500}
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-paper-500">{commentText.length}/500</span>
                <button onClick={postComment} disabled={!commentText.trim()} className="btn-primary text-sm py-1.5 px-4">
                  发表评论
                </button>
              </div>
            </div>
          ) : (
            <div className="card p-6 text-center mb-6">
              <MessageSquare className="w-10 h-10 text-paper-400 mx-auto mb-2" />
              <p className="text-sm text-secondary mb-3">登录后参与讨论</p>
              <button onClick={() => router.push('/login')} className="btn-primary text-sm py-1.5 px-4">
                去登录
              </button>
            </div>
          )}

          {/* Comment List */}
          {comments.length > 0 ? (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-medium text-sm">
                      {comment.user?.nickname?.[0] || '?'}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-primary">{comment.user?.nickname || '匿名'}</div>
                      <div className="text-xs text-paper-500">{timeAgo(comment.created_at)}</div>
                    </div>
                  </div>
                  <p className="text-sm text-secondary leading-relaxed">{comment.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-paper-500 text-sm">
              暂无评论，成为第一个讨论的人吧 ✍️
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Sub-component: Graded Reading Tabs
function GradedReadingTabs({ content }: { content: { L1: string; L2: string; L3: string } }) {
  const [level, setLevel] = useState<'L1' | 'L2' | 'L3'>('L1');
  const levels = [
    { key: 'L1' as const, label: '入门版', desc: '零基础快速了解' },
    { key: 'L2' as const, label: '进阶版', desc: '有基础想深入' },
    { key: 'L3' as const, label: '深度版', desc: '研究型读者' },
  ];

  return (
    <div>
      <div className="flex rounded-lg bg-paper-100 p-1 mb-4">
        {levels.map((l) => (
          <button
            key={l.key}
            onClick={() => setLevel(l.key)}
            className={cn(
              'flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all',
              level === l.key ? 'bg-white shadow-sm text-brand-600' : 'text-paper-500'
            )}
          >
            <div>{l.label}</div>
            <div className="text-[10px] font-normal opacity-70">{l.desc}</div>
          </button>
        ))}
      </div>
      <div className="reading-content" dangerouslySetInnerHTML={{ __html: content[level] }} />
    </div>
  );
}
