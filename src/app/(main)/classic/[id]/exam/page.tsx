'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Clock, ChevronLeft, ChevronRight, AlertTriangle, CheckCircle, XCircle, Trophy, BarChart3, Clock3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { cn } from '@/lib/utils/cn';
import type { ExamQuestion, UserAnswer, ExamRecord } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}
const EXAM_DURATION = 30 * 60; // 30 minutes in seconds
const QUESTIONS_PER_EXAM = 20;

type ExamState = 'loading' | 'ready' | 'in-progress' | 'submitted';

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const resourceId = params.id as string;

  const [examState, setExamState] = useState<ExamState>('loading');
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Map<string, string[]>>(new Map());
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);
  const [examRecord, setExamRecord] = useState<ExamRecord | null>(null);
  const [resourceTitle, setResourceTitle] = useState('');
  const [error, setError] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  // Fetch questions
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        if (!supabase) {
          // Demo mode: show mock questions
          const mockQuestions: ExamQuestion[] = [
            {
              id: 'mock-q1', resource_id: resourceId, type: 'single_choice', difficulty: 'medium',
              question: '《论语》是记录哪位思想家言行的著作？',
              options: [{ key: 'A', text: '孟子' }, { key: 'B', text: '孔子' }, { key: 'C', text: '荀子' }, { key: 'D', text: '老子' }],
              answer: ['B'], explanation: '《论语》是记录孔子及其弟子言行举止的语录文集。',
              knowledge_tag: '儒家经典', score: 5, status: 'published',
              created_at: new Date().toISOString(),
            },
            {
              id: 'mock-q2', resource_id: resourceId, type: 'single_choice', difficulty: 'easy',
              question: '「学而时习之，不亦说乎」出自哪篇？',
              options: [{ key: 'A', text: '学而篇' }, { key: 'B', text: '为政篇' }, { key: 'C', text: '八佾篇' }, { key: 'D', text: '里仁篇' }],
              answer: ['A'], explanation: '这句话出自《论语》第一篇《学而》的开篇。',
              knowledge_tag: '原文出处', score: 5, status: 'published',
              created_at: new Date().toISOString(),
            },
            {
              id: 'mock-q3', resource_id: resourceId, type: 'true_false', difficulty: 'easy',
              question: '孔子认为「温故而知新，可以为师矣」，意思是复习旧知识可以得到新的理解。',
              options: [{ key: 'A', text: '正确' }, { key: 'B', text: '错误' }],
              answer: ['A'], explanation: '孔子认为在温习旧知识的过程中能有新的体会，这样的人就可以成为老师。',
              knowledge_tag: '学习方法', score: 5, status: 'published',
              created_at: new Date().toISOString(),
            },
            {
              id: 'mock-q4', resource_id: resourceId, type: 'single_choice', difficulty: 'hard',
              question: '「己所不欲，勿施于人」体现了儒家哪个核心概念？',
              options: [{ key: 'A', text: '仁' }, { key: 'B', text: '义' }, { key: 'C', text: '礼' }, { key: 'D', text: '智' }],
              answer: ['A'], explanation: '「己所不欲，勿施于人」是孔子仁学的重要体现，即推己及人的恕道。',
              knowledge_tag: '核心思想', score: 10, status: 'published',
              created_at: new Date().toISOString(),
            },
            {
              id: 'mock-q5', resource_id: resourceId, type: 'single_choice', difficulty: 'medium',
              question: '孔子的学生中，被称为「复圣」的是？',
              options: [{ key: 'A', text: '子路' }, { key: 'B', text: '颜回' }, { key: 'C', text: '子贡' }, { key: 'D', text: '曾子' }],
              answer: ['B'], explanation: '颜回是孔子最得意的弟子，后世尊称为「复圣颜子」。',
              knowledge_tag: '孔子弟子', score: 5, status: 'published',
              created_at: new Date().toISOString(),
            },
          ];
          setResourceTitle('演示典籍');
          setQuestions(mockQuestions.sort(() => Math.random() - 0.5).slice(0, Math.min(mockQuestions.length, QUESTIONS_PER_EXAM)));
          setExamState('ready');
          return;
        }

        // Fetch resource info
        const { data: resource } = await supabase
          .from('resources')
          .select('title')
          .eq('id', resourceId)
          .single();

        if (resource) setResourceTitle(resource.title);

        // Fetch questions
        const { data: qs, error: qErr } = await supabase
          .from('exam_questions')
          .select('*')
          .eq('resource_id', resourceId)
          .eq('status', 'published')
          .limit(QUESTIONS_PER_EXAM);

        if (qErr) throw qErr;

        if (!qs || qs.length === 0) {
          setError('该典籍暂无可用试题');
          setExamState('ready');
          return;
        }

        // Shuffle questions
        const shuffled = [...qs].sort(() => Math.random() - 0.5);
        setQuestions(shuffled as ExamQuestion[]);
        setExamState('ready');
      } catch {
        setError('加载试题失败，请返回重试');
        setExamState('ready');
      }
    };
    fetchQuestions();
  }, [resourceId]);

  // Start exam
  const startExam = () => {
    setExamState('in-progress');
    startTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          submitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Toggle answer
  const toggleAnswer = (questionId: string, optionKey: string, isMulti: boolean) => {
    setUserAnswers((prev) => {
      const next = new Map(prev);
      const current = next.get(questionId) || [];

      if (isMulti) {
        // Multi-choice: toggle
        if (current.includes(optionKey)) {
          next.set(questionId, current.filter((k) => k !== optionKey));
        } else {
          next.set(questionId, [...current, optionKey]);
        }
      } else {
        // Single choice / True-false: replace
        next.set(questionId, [optionKey]);
      }
      return next;
    });
  };

  // Navigate between questions
  const goToQuestion = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentIndex(index);
    }
  };

  // Submit exam
  const submitExam = useCallback(async (isTimeout = false) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);

    // Calculate score
    const answers: UserAnswer[] = questions.map((q) => {
      const userAnswer = userAnswers.get(q.id) || [];
      const correct = arraysEqual(userAnswer.sort(), [...q.answer].sort());
      return {
        question_id: q.id,
        answer: userAnswer,
        correct,
      };
    });

    const totalScore = questions.reduce((sum, q) => sum + q.score, 0);
    const userScore = answers.reduce((sum, a, i) => sum + (a.correct ? questions[i].score : 0), 0);
    const accuracy = totalScore > 0 ? userScore / totalScore : 0;

    const record: Partial<ExamRecord> = {
      user_id: user?.id || '',
      resource_id: resourceId,
      question_ids: questions.map((q) => q.id),
      answers,
      total_score: totalScore,
      user_score: userScore,
      accuracy: Math.round(accuracy * 10000) / 10000,
      duration_seconds: duration,
      is_quick_test: false,
      status: isTimeout ? 'timeout' : 'completed',
      started_at: new Date(startTimeRef.current).toISOString(),
      submitted_at: new Date().toISOString(),
    };

    // Always show results locally, even without database
    const localRecord = { id: `local-${Date.now()}`, ...record } as ExamRecord;
    setExamRecord(localRecord);

    // If Supabase is available, persist to database
    if (supabase) {
      try {
        const { data } = await supabase
          .from('exam_records')
          .insert(record)
          .select('*')
          .single();

        if (data) {
          setExamRecord(data as ExamRecord);
        }

        // Award knowledge points: 1 point per correct answer + bonus for high accuracy
        const correctCount = answers.filter((a) => a.correct).length;
        const bonus = accuracy >= 0.9 ? 5 : accuracy >= 0.7 ? 2 : 0;
        const kpEarned = correctCount + bonus;

        if (user && kpEarned > 0) {
          await supabase.rpc('increment_knowledge_points', {
            user_id: user.id,
            amount: kpEarned,
          });
        }
      } catch {
        // DB save failed, local record already set — user still sees results
      }
    }

    // In demo mode, also save to localStorage so exam records page can read it
    if (!supabase && typeof window !== 'undefined') {
      try {
        const stored = JSON.parse(localStorage.getItem('classics_distill_exam_records') || '[]');
        stored.push({ ...record, id: localRecord.id });
        // Keep only last 50 records
        const trimmed = stored.slice(-50);
        localStorage.setItem('classics_distill_exam_records', JSON.stringify(trimmed));
      } catch {
        // localStorage may be unavailable
      }
    }

    setTimeLeft(0);
    setExamState('submitted');
  }, [questions, userAnswers, user, resourceId]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Redirect to login if not authenticated
  if (!user && examState !== 'loading') {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16 text-center">
        <AlertTriangle className="w-12 h-12 text-warning mx-auto mb-4" />
        <h2 className="font-serif text-xl font-semibold text-primary mb-2">请先登录</h2>
        <p className="text-secondary mb-6">登录后才能参加测试</p>
        <button
          onClick={() => router.push(`/login?redirect=${encodeURIComponent(`/classic/${resourceId}/exam`)}`)}
          className="btn-primary"
        >
          去登录
        </button>
      </div>
    );
  }

  // Loading
  if (examState === 'loading') {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 skeleton rounded w-1/3" />
          <div className="h-4 skeleton rounded w-2/3" />
          <div className="h-40 skeleton rounded-xl" />
          <div className="h-40 skeleton rounded-xl" />
        </div>
      </div>
    );
  }

  // Error / No questions
  if (examState === 'ready' && error) {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16 text-center">
        <AlertTriangle className="w-12 h-12 text-warning mx-auto mb-4" />
        <h2 className="font-serif text-xl font-semibold text-primary mb-2">{error}</h2>
        <button onClick={() => router.back()} className="btn-secondary mt-6">
          返回典籍详情
        </button>
      </div>
    );
  }

  // Ready state: exam instructions
  if (examState === 'ready') {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-8">
        <button onClick={() => router.back()} className="text-sm text-paper-500 hover:text-brand-500 mb-6 flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> 返回
        </button>

        <div className="card p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8 text-brand-500" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-primary mb-2">{resourceTitle}</h1>
          <h2 className="text-lg text-secondary mb-6">知识测试</h2>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-paper-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-brand-600">{questions.length}</div>
              <div className="text-xs text-secondary mt-1">题目数量</div>
            </div>
            <div className="bg-paper-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-primary">30</div>
              <div className="text-xs text-secondary mt-1">分钟时限</div>
            </div>
            <div className="bg-paper-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-primary">
                {questions.reduce((s, q) => s + q.score, 0)}
              </div>
              <div className="text-xs text-secondary mt-1">总分</div>
            </div>
          </div>

          <div className="bg-warning-light rounded-lg p-4 mb-6 text-left">
            <h3 className="font-medium text-primary text-sm mb-2">考试须知</h3>
            <ul className="text-sm text-secondary space-y-1.5">
              <li>• 共 {questions.length} 道客观题，含单选、多选、判断题</li>
              <li>• 限时 30 分钟，超时自动提交</li>
              <li>• 每题答对得对应分数，答错不扣分</li>
              <li>• 提交后自动阅卷，立即出分</li>
              <li>• 成绩计入学识榜排名</li>
            </ul>
          </div>

          <button onClick={startExam} className="btn-primary px-10 py-3 text-base">
            开始考试
          </button>
        </div>
      </div>
    );
  }

  // In-progress: exam interface
  if (examState === 'in-progress') {
    const currentQuestion = questions[currentIndex];
    const isMulti = currentQuestion.type === 'multi_choice';
    const selected = userAnswers.get(currentQuestion.id) || [];
    const answeredCount = userAnswers.size;

    const formatTime = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const timePercent = (timeLeft / EXAM_DURATION) * 100;
    const isUrgent = timeLeft < 300; // Less than 5 minutes

    return (
      <div className="max-w-[720px] mx-auto px-4 py-4">
        {/* Top bar: progress + timer */}
        <div className="sticky top-0 z-10 bg-page/95 backdrop-blur-sm pb-3">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => router.back()}
              className="text-sm text-paper-500 hover:text-brand-500 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              退出考试
            </button>
            <div className={cn(
              'flex items-center gap-2 font-mono text-sm font-medium',
              isUrgent ? 'text-error' : 'text-secondary'
            )}>
              <Clock className={cn('w-4 h-4', isUrgent && 'animate-pulse')} />
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1 bg-paper-200 rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all duration-300', isUrgent ? 'bg-error' : 'bg-brand-500')}
              style={{ width: `${timePercent}%` }}
            />
          </div>

          {/* Question counter */}
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-paper-500">
              {currentIndex + 1} / {questions.length} · 已答 {answeredCount} 题
            </span>
            <span className="text-xs text-paper-500">{currentQuestion.score} 分</span>
          </div>
        </div>

        {/* Question card */}
        <div className="card p-6 mb-4 animate-fade-in">
          {/* Question type badge */}
          <div className="flex items-center gap-2 mb-4">
            <span className={cn(
              'text-xs font-medium px-2 py-0.5 rounded-full',
              currentQuestion.type === 'single_choice' && 'bg-info-light text-info',
              currentQuestion.type === 'multi_choice' && 'bg-warning-light text-warning',
              currentQuestion.type === 'true_false' && 'bg-success-light text-success'
            )}>
              {currentQuestion.type === 'single_choice' && '单选题'}
              {currentQuestion.type === 'multi_choice' && '多选题'}
              {currentQuestion.type === 'true_false' && '判断题'}
            </span>
            {currentQuestion.difficulty && (
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full',
                currentQuestion.difficulty === 'easy' && 'bg-success-light text-success',
                currentQuestion.difficulty === 'medium' && 'bg-warning-light text-warning',
                currentQuestion.difficulty === 'hard' && 'bg-error-light text-error'
              )}>
                {currentQuestion.difficulty === 'easy' && '简单'}
                {currentQuestion.difficulty === 'medium' && '中等'}
                {currentQuestion.difficulty === 'hard' && '困难'}
              </span>
            )}
          </div>

          {/* Question text */}
          <h3 className="text-lg font-medium text-primary leading-relaxed mb-6">
            {currentQuestion.question}
          </h3>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((opt) => {
              const isSelected = selected.includes(opt.key);
              return (
                <button
                  key={opt.key}
                  onClick={() => toggleAnswer(currentQuestion.id, opt.key, isMulti)}
                  className={cn(
                    'w-full text-left p-4 rounded-lg border transition-all',
                    isSelected
                      ? 'border-brand-400 bg-brand-50 text-brand-700'
                      : 'border-subtle hover:border-paper-400 hover:bg-paper-50 text-secondary'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium shrink-0 mt-0.5',
                      isSelected
                        ? 'bg-brand-500 text-white'
                        : 'bg-paper-200 text-paper-600'
                    )}>
                      {opt.key.toUpperCase()}
                    </span>
                    <span className="text-sm leading-relaxed pt-0.5">{opt.text}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Multi-choice hint */}
          {isMulti && (
            <p className="text-xs text-warning mt-3">多选题，请选择所有正确选项</p>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => goToQuestion(currentIndex - 1)}
            disabled={currentIndex === 0}
            className="btn-ghost text-sm flex items-center gap-1 disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" /> 上一题
          </button>

          {/* Quick question nav dots */}
          <div className="hidden sm:flex items-center gap-1">
            {questions.slice(0, Math.min(questions.length, 10)).map((q, i) => (
              <button
                key={q.id}
                onClick={() => goToQuestion(i)}
                className={cn(
                  'w-6 h-6 rounded-full text-xs transition-colors',
                  i === currentIndex && 'bg-brand-500 text-white',
                  i !== currentIndex && userAnswers.has(q.id) && 'bg-brand-100 text-brand-600',
                  i !== currentIndex && !userAnswers.has(q.id) && 'bg-paper-200 text-paper-500'
                )}
              >
                {i + 1}
              </button>
            ))}
            {questions.length > 10 && (
              <span className="text-xs text-paper-500 ml-1">+{questions.length - 10}</span>
            )}
          </div>

          {currentIndex < questions.length - 1 ? (
            <button
              onClick={() => goToQuestion(currentIndex + 1)}
              className="btn-ghost text-sm flex items-center gap-1"
            >
              下一题 <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => submitExam(false)}
              className={cn(
                'px-6 py-2 rounded-lg text-sm font-medium transition-all',
                answeredCount === questions.length
                  ? 'bg-brand-500 text-white hover:bg-brand-600'
                  : 'bg-warning text-white hover:opacity-90'
              )}
            >
              {answeredCount === questions.length ? '提交答卷' : `还有 ${questions.length - answeredCount} 题未答 · 提交`}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Submitted: results screen
  if (examState === 'submitted' && examRecord) {
    const correctCount = examRecord.answers.filter((a) => a.correct).length;
    const percentage = (examRecord.accuracy * 100).toFixed(0);
    const duration = Math.floor(examRecord.duration_seconds / 60);
    const durationSec = examRecord.duration_seconds % 60;

    const getResultLevel = () => {
      const acc = examRecord.accuracy;
      if (acc >= 0.9) return { label: '优秀', color: 'text-success', bg: 'bg-success-light', emoji: '🏆' };
      if (acc >= 0.7) return { label: '良好', color: 'text-brand-500', bg: 'bg-brand-50', emoji: '👍' };
      if (acc >= 0.5) return { label: '加油', color: 'text-warning', bg: 'bg-warning-light', emoji: '💪' };
      return { label: '继续努力', color: 'text-error', bg: 'bg-error-light', emoji: '📖' };
    };

    const result = getResultLevel();

    return (
      <div className="max-w-[640px] mx-auto px-4 py-8 animate-fade-in">
        <button onClick={() => router.push(`/classic/${resourceId}`)} className="text-sm text-paper-500 hover:text-brand-500 mb-6 flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> 返回典籍详情
        </button>

        {/* Score hero */}
        <div className={cn('card p-8 text-center mb-6', result.bg, 'border-transparent')}>
          <div className="text-5xl mb-3">{result.emoji}</div>
          <h1 className={cn('font-serif text-3xl font-bold mb-1', result.color)}>{result.label}</h1>
          <div className="text-4xl font-bold text-primary my-4">
            {examRecord.user_score}<span className="text-lg text-secondary font-normal">/{examRecord.total_score}</span>
          </div>
          <p className="text-secondary">正确率 {percentage}%</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="card p-4 text-center">
            <CheckCircle className="w-5 h-5 text-success mx-auto mb-1" />
            <div className="text-lg font-bold text-primary">{correctCount}</div>
            <div className="text-xs text-secondary">答对</div>
          </div>
          <div className="card p-4 text-center">
            <XCircle className="w-5 h-5 text-error mx-auto mb-1" />
            <div className="text-lg font-bold text-primary">{questions.length - correctCount}</div>
            <div className="text-xs text-secondary">答错</div>
          </div>
          <div className="card p-4 text-center">
            <Clock3 className="w-5 h-5 text-paper-500 mx-auto mb-1" />
            <div className="text-lg font-bold text-primary">{duration}分{durationSec}秒</div>
            <div className="text-xs text-secondary">用时</div>
          </div>
        </div>

        {/* Knowledge points earned */}
        <div className="card p-4 mb-6 flex items-center gap-3 bg-brand-50 border-brand-200">
          <BarChart3 className="w-5 h-5 text-brand-500" />
          <div>
            <div className="text-sm font-medium text-brand-700">学识值 +{correctCount + (examRecord.accuracy >= 0.9 ? 5 : examRecord.accuracy >= 0.7 ? 2 : 0)}</div>
            <div className="text-xs text-brand-600">答对 {correctCount} 题 + {examRecord.accuracy >= 0.9 ? '优秀奖励' : examRecord.accuracy >= 0.7 ? '良好奖励' : '无奖励'}</div>
          </div>
        </div>

        {/* Answer review */}
        <h2 className="font-serif text-lg font-semibold text-primary mb-4">答题回顾</h2>
        <div className="space-y-4 mb-8">
          {questions.map((q, i) => {
            const answer = examRecord.answers[i];
            const userAns = answer?.answer || [];
            const isCorrect = answer?.correct;
            return (
              <div key={q.id} className={cn(
                'card p-4 border-l-4',
                isCorrect ? 'border-l-success' : 'border-l-error'
              )}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium text-paper-500">第 {i + 1} 题</span>
                      {isCorrect ? (
                        <CheckCircle className="w-4 h-4 text-success" />
                      ) : (
                        <XCircle className="w-4 h-4 text-error" />
                      )}
                      <span className="text-xs text-paper-500">{q.score} 分</span>
                    </div>
                    <p className="text-sm text-primary mb-3">{q.question}</p>

                    {/* Options with correct/incorrect styling */}
                    <div className="space-y-1.5">
                      {q.options.map((opt) => {
                        const isUserSelected = userAns.includes(opt.key);
                        const isCorrectOption = q.answer.includes(opt.key);
                        return (
                          <div key={opt.key} className={cn(
                            'text-sm px-3 py-1.5 rounded flex items-center gap-2',
                            isCorrectOption && 'bg-success-light text-success',
                            isUserSelected && !isCorrectOption && 'bg-error-light text-error',
                            !isUserSelected && !isCorrectOption && 'text-paper-500'
                          )}>
                            <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-xs font-medium">
                              {opt.key.toUpperCase()}
                            </span>
                            {opt.text}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    {!isCorrect && q.explanation && (
                      <div className="mt-3 bg-info-light rounded-lg p-3 text-sm text-info">
                        <strong>解析：</strong>{q.explanation}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-3">
          <button
            onClick={() => router.push(`/classic/${resourceId}`)}
            className="btn-secondary"
          >
            返回典籍
          </button>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            再测一次
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function arraysEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}
