'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { mockLogin } from '@/lib/mock-auth';
import { useAuthStore } from '@/stores';
import { BookOpen } from 'lucide-react';

// Supabase 常见错误消息中译映射
const AUTH_ERROR_MAP: Record<string, string> = {
  'Invalid login credentials': '邮箱或密码错误',
  'Email not confirmed': '邮箱尚未验证，请先点击邮件中的验证链接',
  'Invalid email or password': '邮箱或密码错误',
  'User not found': '账号不存在',
  'Too many requests': '操作过于频繁，请稍后重试',
  'Email rate limit exceeded': '请求次数过多，请稍后重试',
};

function translateAuthError(message: string): string {
  if (AUTH_ERROR_MAP[message]) return AUTH_ERROR_MAP[message];
  for (const [key, val] of Object.entries(AUTH_ERROR_MAP)) {
    if (message.includes(key)) return val;
  }
  return '登录失败，请稍后重试';
}

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch {}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (supabase) {
      try {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (loginError) {
          setError(translateAuthError(loginError.message));
          setIsLoading(false);
          return;
        }
        router.push(redirectTo);
        router.refresh();
        return;
      } catch {
        setError('登录失败，请稍后重试');
        setIsLoading(false);
        return;
      }
    }

    const result = mockLogin({ email, password });
    if (!result.success) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    setUser(result.user);
    router.push(redirectTo);
    setIsLoading(false);
  };

  return (
    <div className="card p-8">
      <div className="text-center mb-8">
        <BookOpen className="w-10 h-10 text-brand-500 mx-auto mb-3" />
        <h1 className="font-serif text-2xl font-semibold text-primary">欢迎回来</h1>
        <p className="text-sm text-secondary mt-1">登录你的典籍蒸馏账号</p>
        {!supabase && (
          <p className="text-xs text-amber-600 mt-2 bg-amber-50 rounded px-3 py-1.5 inline-block">
            演示模式 — 使用注册时填的邮箱和密码登录
          </p>
        )}
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        {error && (
          <div className="bg-error-light text-error text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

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
            placeholder="输入密码"
            className="input-field"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full py-2.5 text-sm"
        >
          {isLoading ? '登录中...' : '登录'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-secondary">
        还没有账号？{' '}
        <Link href="/register" className="text-brand-500 hover:text-brand-600 font-medium">
          立即注册
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="card p-8 flex items-center justify-center min-h-[300px]">
        <div className="animate-pulse text-secondary">加载中...</div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
