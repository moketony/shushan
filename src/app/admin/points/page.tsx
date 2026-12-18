'use client';

import { useEffect, useState } from 'react';
import { Search, Plus, Coins } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { timeAgo } from '@/lib/utils/cn';
import type { PointLog } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminPointsPage() {
  const [logs, setLogs] = useState<PointLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addEmail, setAddEmail] = useState('');
  const [addPoints, setAddPoints] = useState(100);
  const [addError, setAddError] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setIsLoading(true);
    if (!supabase) { setLogs([]); setIsLoading(false); return; }
    const { data } = await supabase
      .from('point_logs')
      .select('*, profiles(email, nickname)')
      .order('created_at', { ascending: false })
      .limit(100);

    setLogs((data as PointLog[]) || []);
    setIsLoading(false);
  };

  const handleRecharge = async () => {
    setAddError('');
    if (!addEmail.trim() || addPoints <= 0) { setAddError('请填写完整信息'); return; }
    if (!supabase) { setAddError('演示模式：数据库未连接，无法操作'); return; }

    // Find user by email
    const { data: user } = await supabase
      .from('profiles')
      .select('id, points, email')
      .eq('email', addEmail.trim())
      .single();

    if (!user) { setAddError('未找到该用户'); return; }

    const newBalance = user.points + addPoints;
    await supabase.from('point_logs').insert({
      user_id: user.id,
      type: 'recharge',
      action: 'recharge',
      points: addPoints,
      balance: newBalance,
      recharge_amount: 0,
      recharge_package: null,
    });
    await supabase.from('profiles').update({ points: newBalance }).eq('id', user.id);

    setShowAddModal(false);
    setAddEmail('');
    setAddPoints(100);
    fetchLogs();
  };

  const filterLogs = search
    ? logs.filter((l) => {
        const profile = (l as PointLog & { profiles?: { email?: string; nickname?: string } }).profiles;
        return profile?.email?.includes(search) || profile?.nickname?.includes(search) || l.action.includes(search);
      })
    : logs;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-xl font-semibold text-primary">积分管理</h1>
        <button onClick={() => setShowAddModal(true)} className="btn-primary text-sm">
          <Plus className="w-4 h-4 inline mr-1" />手动充值
        </button>
      </div>

      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索用户/操作..." className="input-field pl-9 text-sm" />
        </div>
      </div>

      {/* Manual recharge modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h2 className="font-serif text-lg font-semibold text-primary mb-4">手动充值</h2>
            {addError && <div className="bg-error-light text-error text-sm rounded-lg p-2 mb-3">{addError}</div>}
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-primary block mb-1">用户邮箱</label>
                <input type="email" value={addEmail} onChange={(e) => setAddEmail(e.target.value)} placeholder="user@example.com" className="input-field text-sm" />
              </div>
              <div>
                <label className="text-sm font-medium text-primary block mb-1">积分数量</label>
                <input type="number" value={addPoints} onChange={(e) => setAddPoints(Number(e.target.value))} min={1} className="input-field text-sm" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAddModal(false)} className="btn-ghost text-sm flex-1">取消</button>
              <button onClick={handleRecharge} className="btn-primary text-sm flex-1">确认充值</button>
            </div>
          </div>
        </div>
      )}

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
                  <th className="text-left py-3 px-4 font-medium text-secondary text-xs">操作</th>
                  <th className="text-right py-3 px-4 font-medium text-secondary text-xs">积分变化</th>
                  <th className="text-right py-3 px-4 font-medium text-secondary text-xs hidden sm:table-cell">余额</th>
                  <th className="text-right py-3 px-4 font-medium text-secondary text-xs hidden md:table-cell">时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {filterLogs.map((log) => {
                  const profile = (log as PointLog & { profiles?: { email?: string; nickname?: string } }).profiles;
                  return (
                    <tr key={log.id} className="hover:bg-paper-50">
                      <td className="py-3 px-4">
                        <div className="text-xs font-medium text-primary">{profile?.nickname || '-'}</div>
                        <div className="text-xs text-secondary">{profile?.email || '-'}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          log.type === 'earn' ? 'bg-success-light text-success' :
                          log.type === 'spend' ? 'bg-error-light text-error' :
                          'bg-brand-50 text-brand-600'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className={`text-xs font-medium ${log.points > 0 ? 'text-success' : 'text-error'}`}>
                          {log.points > 0 ? '+' : ''}{log.points}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-xs hidden sm:table-cell">{log.balance}</td>
                      <td className="py-3 px-4 text-right text-xs text-secondary hidden md:table-cell">{timeAgo(log.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
