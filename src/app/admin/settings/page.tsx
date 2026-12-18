'use client';

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { RecommendSettings } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any = null;
try { supabase = createClient(); } catch {}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<RecommendSettings>({
    daily_user_cards: 20,
    daily_guest_cards: 5,
    algorithm_mode: 'mixed',
    card_ratio: '3:4',
    tag_decay_days: 30,
    tag_clear_days: 90,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      if (!supabase) { setIsLoading(false); return; }
      const { data } = await supabase.from('system_settings').select('*').eq('key', 'recommend_settings').single();
      if (data?.value) setSettings(data.value as RecommendSettings);
      setIsLoading(false);
    };
    fetchSettings();
  }, []);

  const update = (key: string, value: unknown) => setSettings((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    setIsSaving(true);
    setMessage('');
    if (!supabase) { setIsSaving(false); setMessage('演示模式：数据库未连接，设置未保存'); setTimeout(() => setMessage(''), 2000); return; }
    const { error } = await supabase.from('system_settings').upsert({
      key: 'recommend_settings',
      value: settings,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'key' });
    setIsSaving(false);
    setMessage(error ? '保存失败，请重试' : '保存成功');
    if (!error) setTimeout(() => setMessage(''), 2000);
  };

  if (isLoading) return <div className="max-w-[640px]"><div className="h-64 skeleton rounded-xl" /></div>;

  return (
    <div className="max-w-[640px]">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-xl font-semibold text-primary">系统设置</h1>
        <button onClick={save} disabled={isSaving} className="btn-primary text-sm">
          <Save className="w-4 h-4 inline mr-1" />保存
        </button>
      </div>

      {message && (
        <div className={`rounded-lg p-3 text-sm mb-4 ${message === '保存成功' ? 'bg-success-light text-success' : 'bg-error-light text-error'}`}>
          {message}
        </div>
      )}

      <div className="space-y-4">
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">推荐系统</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">注册用户每日卡片数</label>
              <input type="number" value={settings.daily_user_cards} onChange={(e) => update('daily_user_cards', Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">游客每日卡片数</label>
              <input type="number" value={settings.daily_guest_cards} onChange={(e) => update('daily_guest_cards', Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">推荐算法模式</label>
              <select value={settings.algorithm_mode} onChange={(e) => update('algorithm_mode', e.target.value)} className="input-field">
                <option value="tag_first">标签优先</option>
                <option value="hot_first">热度优先</option>
                <option value="mixed">混合模式</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">卡片比例</label>
              <select value={settings.card_ratio} onChange={(e) => update('card_ratio', e.target.value)} className="input-field">
                <option value="3:4">3:4 (竖版)</option>
                <option value="1:1">1:1 (方形)</option>
                <option value="16:9">16:9 (横版)</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">标签衰减天数</label>
              <input type="number" value={settings.tag_decay_days} onChange={(e) => update('tag_decay_days', Number(e.target.value))} className="input-field" />
              <p className="text-xs text-paper-500 mt-1">超过此天数的标签权重会衰减</p>
            </div>
            <div>
              <label className="text-sm font-medium text-primary mb-1.5 block">标签清理天数</label>
              <input type="number" value={settings.tag_clear_days} onChange={(e) => update('tag_clear_days', Number(e.target.value))} className="input-field" />
              <p className="text-xs text-paper-500 mt-1">超过此天数的标签会被清除</p>
            </div>
          </div>
        </div>

        {/* About section */}
        <div className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-primary mb-4">关于平台</h2>
          <div className="text-sm text-secondary space-y-2">
            <p><strong className="text-primary">品牌名称：</strong>典籍蒸馏</p>
            <p><strong className="text-primary">Slogan：</strong>AI 蒸馏古籍，让经典触手可及</p>
            <p><strong className="text-primary">技术栈：</strong>Next.js + Supabase + Tailwind CSS</p>
            <p><strong className="text-primary">客服充值：</strong>通过微信联系客服，人工到账</p>
          </div>
        </div>
      </div>
    </div>
  );
}
