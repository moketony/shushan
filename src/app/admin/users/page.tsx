'use client';

import { useEffect, useState } from 'react';
import { Search, Ban, CheckCircle, Eye } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { timeAgo, formatNumber } from '@/lib/utils/cn';
import type { User } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      if (!supabase) { setUsers([]); setIsLoading(false); return; }
      let query = supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (search) {
        query = query.or(`email.ilike.%${search}%,nickname.ilike.%${search}%`);
      }

      const { data } = await query;
      setUsers((data as User[]) || []);
      setIsLoading(false);
    };
    fetchUsers();
  }, [search]);

  const toggleStatus = async (user: User) => {
    const newStatus = user.status === 'active' ? 'disabled' : 'active';
    if (supabase) await supabase.from('profiles').update({ status: newStatus }).eq('id', user.id);
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, status: newStatus as User['status'] } : u));
  };

  return (
    <div>
      <h1 className="font-serif text-xl font-semibold text-primary mb-6">用户管理</h1>

      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索邮箱/昵称..." className="input-field pl-9 text-sm" />
        </div>
      </div>

      {isLoading ? (
        <div className="card p-6 space-y-3">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-12 skeleton rounded" />)}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-subtle bg-paper-50">
                  <th className="text-left py-3 px-4 font-medium text-secondary text-xs">用户</th>
                  <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden md:table-cell">角色</th>
                  <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden sm:table-cell">积分</th>
                  <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden lg:table-cell">学识值</th>
                  <th className="text-left py-3 px-4 font-medium text-secondary text-xs hidden md:table-cell">状态</th>
                  <th className="text-right py-3 px-4 font-medium text-secondary text-xs">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-paper-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-medium text-sm">
                          {(u.nickname || u.email)[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-primary">{u.nickname || u.email.split('@')[0]}</div>
                          <div className="text-xs text-secondary">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-paper-200 text-paper-600">{u.role}</span>
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell text-xs">{u.points}</td>
                    <td className="py-3 px-4 hidden lg:table-cell text-xs">{u.knowledge_points}</td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        u.status === 'active' ? 'bg-success-light text-success' : 'bg-error-light text-error'
                      }`}>
                        {u.status === 'active' ? '正常' : '已禁用'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => toggleStatus(u)}
                        className={`p-1.5 rounded ${
                          u.status === 'active'
                            ? 'hover:bg-error-light text-paper-500 hover:text-error'
                            : 'hover:bg-success-light text-paper-500 hover:text-success'
                        }`}
                        title={u.status === 'active' ? '禁用' : '恢复'}
                      >
                        {u.status === 'active' ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-secondary text-sm">没有找到用户</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
