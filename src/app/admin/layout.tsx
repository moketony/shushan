'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard, BookOpen, FolderTree, MessageSquare, Users,
  Coins, Settings, BarChart3, FileQuestion, Trophy, ChevronLeft, Menu, X
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const adminNavItems = [
  { href: '/admin', label: '概览', icon: LayoutDashboard },
  { href: '/admin/resources', label: '资源管理', icon: BookOpen },
  { href: '/admin/categories', label: '分类管理', icon: FolderTree },
  { href: '/admin/comments', label: '评论管理', icon: MessageSquare },
  { href: '/admin/users', label: '用户管理', icon: Users },
  { href: '/admin/points', label: '积分管理', icon: Coins },
  { href: '/admin/exams', label: '题库管理', icon: FileQuestion },
  { href: '/admin/leaderboard', label: '天梯榜', icon: Trophy },
  { href: '/admin/settings', label: '系统设置', icon: Settings },
  { href: '/admin/stats', label: '数据统计', icon: BarChart3 },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen flex bg-page">
      {/* Sidebar */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 w-56 bg-surface border-r border-subtle flex flex-col transition-transform md:translate-x-0 md:static',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex items-center justify-between h-14 px-4 border-b border-subtle">
          <Link href="/admin" className="font-serif font-semibold text-primary">
            管理后台
          </Link>
          <button className="md:hidden p-1" onClick={() => setSidebarOpen(false)}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 mx-2 px-3 py-2 rounded-md text-sm transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-600 font-medium'
                    : 'text-secondary hover:bg-paper-100 hover:text-primary'
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-subtle">
          <Link href="/" className="flex items-center gap-2 text-sm text-secondary hover:text-brand-500 transition-colors">
            <ChevronLeft className="w-4 h-4" /> 返回前台
          </Link>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/20 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-subtle bg-surface flex items-center px-4 sticky top-0 z-20">
          <button className="md:hidden p-1 mr-3" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-sm font-medium text-primary">
            {adminNavItems.find((item) => item.href === pathname)?.label || '管理后台'}
          </h1>
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
