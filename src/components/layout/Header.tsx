'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Menu, X, User, LogOut, Trophy, BookOpen, Crown } from 'lucide-react';
import { useAuthStore, useUIStore } from '@/stores';
import { createClient } from '@/lib/supabase/client';
import { mockLogout } from '@/lib/mock-auth';
import { useState, useCallback } from 'react';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch {}

export function Header() {
  const { user, setUser } = useAuthStore();
  const { toggleMobileMenu, isMobileMenuOpen } = useUIStore();
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  }, [searchQuery, router]);

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    mockLogout();
    setUser(null);
    router.push('/');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 bg-surface border-b border-subtle">
      <div className="max-w-[1280px] mx-auto px-4 h-14 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <BookOpen className="w-6 h-6 text-brand-500" />
          <span className="font-serif text-lg font-semibold text-primary hidden sm:inline">
            典籍蒸馏
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <Link href="/" className="px-3 py-1.5 rounded-md text-secondary hover:text-primary hover:bg-paper-100 transition-colors">
            首页
          </Link>
          <Link href="/category/guoxue" className="px-3 py-1.5 rounded-md text-secondary hover:text-primary hover:bg-paper-100 transition-colors">
            国学
          </Link>
          <Link href="/category/fudao" className="px-3 py-1.5 rounded-md text-secondary hover:text-primary hover:bg-paper-100 transition-colors">
            中小学
          </Link>
          <Link href="/leaderboard" className="px-3 py-1.5 rounded-md text-secondary hover:text-primary hover:bg-paper-100 transition-colors flex items-center gap-1">
            <Trophy className="w-4 h-4" />
            学识榜
          </Link>
        </nav>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索典籍、作者、关键词..."
              className="input-field pl-9 py-1.5 text-sm"
            />
          </div>
        </form>

        <div className="flex-1 sm:hidden" />

        {/* Mobile Search Toggle */}
        <button className="sm:hidden p-2 text-secondary hover:text-primary" onClick={() => router.push('/search')}>
          <Search className="w-5 h-5" />
        </button>

        {/* Auth */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/profile" className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-paper-100 transition-colors">
                <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-medium text-sm">
                  {user.nickname?.[0] || user.email[0]}
                </div>
                <span className="text-sm text-secondary hidden lg:inline">
                  {user.nickname || user.email.split('@')[0]}
                </span>
              </Link>
              <button onClick={handleLogout} className="p-2 text-paper-500 hover:text-error transition-colors hidden sm:block" title="退出登录">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn-ghost text-sm py-1.5 px-3">
                登录
              </Link>
              <Link href="/register" className="btn-primary text-sm py-1.5 px-4">
                注册
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2 text-secondary hover:text-primary" onClick={toggleMobileMenu}>
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <nav className="md:hidden border-t border-subtle bg-surface px-4 py-3 space-y-2">
          <Link href="/" className="block px-3 py-2 rounded-md text-secondary hover:bg-paper-100">首页</Link>
          <Link href="/category/guoxue" className="block px-3 py-2 rounded-md text-secondary hover:bg-paper-100">国学</Link>
          <Link href="/category/fudao" className="block px-3 py-2 rounded-md text-secondary hover:bg-paper-100">中小学</Link>
          <Link href="/leaderboard" className="block px-3 py-2 rounded-md text-secondary hover:bg-paper-100 flex items-center gap-2">
            <Trophy className="w-4 h-4" /> 学识榜
          </Link>
          {user && (
            <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-md text-error hover:bg-error-light">
              退出登录
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
