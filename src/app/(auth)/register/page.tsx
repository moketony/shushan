'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { mockRegister } from '@/lib/mock-auth';
import { useAuthStore } from '@/stores';
import { BookOpen } from 'lucide-react';

// Supabase 注册常见错误中译映射
const SIGNUP_ERROR_MAP: Record<string, string> = {
  'User already registered': '该邮箱已被注册',
  'Password should be at least 6 characters': '密码至少需要 6 位',
  'Unable to validate email address: invalid format': '邮箱格式不正确',
  'Email rate limit exceeded': '请求次数过多，请稍后重试',
  'Signup requires a valid email': '请输入有效的邮箱地址',
  'Signup requires a valid password': '请输入有效的密码',
};

function translateSignupError(message: string): string {
  if (SIGNUP_ERROR_MAP[message]) return SIGNUP_ERROR_MAP[message];
  for (const [key, val] of Object.entries(SIGNUP_ERROR_MAP)) {
    if (message.includes(key)) return val;
  }
  return '注册失败，请稍后重试';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

const interestOptions = [
  { id: 'guoxue', label: '📜 国学经典', desc: '经、史、子、集、蒙学' },
  { id: 'fudao', label: '📝 中小学辅导', desc: '小学、初中、高中全科' },
  { id: 'other', label: '📦 其他资源', desc: '电子书、工具、素材等' },
];

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [step, setStep] = useState<'form' | 'interests'>('form');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('密码至少 6 位');
      return;
    }
    setStep('interests');
  };

  const toggleInterest = (id: string) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleComplete = async () => {
    setIsLoading(true);
    setError('');

    // 尝试 Supabase 注册
    if (supabase) {
      try {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { nickname: nickname || email.split('@')[0] },
          },
        });
        if (signUpError) {
          setError(translateSignupError(signUpError.message));
          setStep('form');
          setIsLoading(false);
          return;
        }
        if (data.user) {
          if (interests.length > 0) {
            await supabase.from('user_tags').insert(
              interests.map((tag) => ({
                user_id: data.user!.id,
                tag_name: tag,
                tag_type: 'preference',
                weight: 0.8,
              }))
            );
          }
          await supabase.from('point_logs').insert({
            user_id: data.user!.id,
            type: 'earn',
            action: 'register_bonus',
            points: 20,
            balance: 20,
          });
          await supabase.from('profiles')
            .update({ points: 20, onboarding_completed: true, registered_points_bonus: true })
            .eq('id', data.user.id);
        }
        router.push('/?welcome=1');
        router.refresh();
        return;
      } catch {
        setError('注册失败，请稍后重试');
        setIsLoading(false);
        return;
      }
    }

    // Mock 认证回退
    const result = mockRegister({ email, password, nickname, interests });
    if (!result.success) {
      setError(result.error);
      setStep('form');
      setIsLoading(false);
      return;
    }

    setUser(result.user);
    router.push('/?welcome=1');
    setIsLoading(false);
  };

  // Step 2: Interest Selection
  if (step === 'interests') {
    return (
      <div className="card p-8">
        <div className="text-center mb-6">
          <BookOpen className="w-10 h-10 text-brand-500 mx-auto mb-3" />
          <h1 className="font-serif text-xl font-semibold text-primary">选择你感兴趣的方向</h1>
          <p className="text-sm text-secondary mt-1">我们为你定制学习内容（可多选）</p>
        </div>

        <div className="space-y-3 mb-6">
          {interestOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => toggleInterest(opt.id)}
              className={`w-full text-left p-4 rounded-lg border transition-all ${
                interests.includes(opt.id)
                  ? 'border-brand-400 bg-brand-50 text-brand-700'
                  : 'border-subtle hover:border-brand-200 text-secondary'
              }`}
            >
              <div className="font-medium">{opt.label}</div>
              <div className="text-xs mt-0.5 opacity-70">{opt.desc}</div>
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-error-light text-error text-sm px-4 py-3 rounded-lg mb-4">{error}</div>
        )}

        <button onClick={handleComplete} disabled={isLoading} className="btn-primary w-full py-2.5 text-sm">
          {isLoading ? '注册中...' : '开始定制之旅 · 送 20 积分'}
        </button>
      </div>
    );
  }

  // Step 1: Registration form
  return (
    <div className="card p-8">
      <div className="text-center mb-8">
        <BookOpen className="w-10 h-10 text-brand-500 mx-auto mb-3" />
        <h1 className="font-serif text-2xl font-semibold text-primary">创建账号</h1>
        <p className="text-sm text-secondary mt-1">注册即送 20 积分，够看 2 本典籍</p>
        {!supabase && (
          <p className="text-xs text-amber-600 mt-2 bg-amber-50 rounded px-3 py-1.5 inline-block">
            🧪 演示模式 — 数据保存在浏览器本地
          </p>
        )}
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        {error && (
          <div className="bg-error-light text-error text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-primary mb-1.5">昵称（选填）</label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="如何称呼你？"
            className="input-field"
            maxLength={20}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1.5">邮箱</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-1.5">密码</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="至少 6 位"
            className="input-field"
            required
            minLength={6}
          />
        </div>

        <button type="submit" className="btn-primary w-full py-2.5 text-sm">
          下一步 · 选择兴趣
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-secondary">
        已有账号？{' '}
        <Link href="/login" className="text-brand-500 hover:text-brand-600 font-medium">
          立即登录
        </Link>
      </div>
    </div>
  );
}
