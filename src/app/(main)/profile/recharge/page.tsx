'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Coins, MessageCircle, Copy, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores';
import { cn } from '@/lib/utils/cn';

let supabase: ReturnType<typeof createClient> | null = null;
try { supabase = createClient(); } catch {}

const rechargePackages = [
  {
    id: '体验包(9.9/100)',
    name: '体验包',
    price: '9.9',
    points: 100,
    desc: '适合轻度用户，下载 2-3 本典籍',
    popular: false,
  },
  {
    id: '畅读包(49.9/1000)',
    name: '畅读包',
    price: '49.9',
    points: 1000,
    desc: '适合深度学习者，畅读数十本',
    popular: true,
  },
  {
    id: '无限包(399/99999)',
    name: '无限包',
    price: '399',
    points: 99999,
    desc: '一次充值终身畅读',
    popular: false,
  },
];

export default function RechargePage() {
  const { user } = useAuthStore();
  const [selectedPackage, setSelectedPackage] = useState(rechargePackages[1].id);
  const [showSuccess, setShowSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  const wechatId = process.env.NEXT_PUBLIC_CUSTOMER_SERVICE_WECHAT || '请更新环境变量';
  const qrUrl = process.env.NEXT_PUBLIC_CUSTOMER_SERVICE_QR || '';

  const handleCopyWechat = () => {
    navigator.clipboard.writeText(wechatId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16 text-center">
        <p className="text-secondary mb-4">请先登录</p>
        <Link href="/login" className="btn-primary text-sm">登录</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[640px] mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/profile" className="text-paper-500 hover:text-brand-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-serif text-xl font-semibold text-primary">充值积分</h1>
      </div>

      {/* Current balance */}
      <div className="card p-4 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
            <Coins className="w-5 h-5 text-brand-500" />
          </div>
          <div>
            <div className="text-xs text-secondary">当前积分</div>
            <div className="text-lg font-bold text-primary">{user.points}</div>
          </div>
        </div>
      </div>

      {/* Package selection */}
      <h2 className="font-serif text-lg font-semibold text-primary mb-4">选择套餐</h2>
      <div className="space-y-3 mb-8">
        {rechargePackages.map((pkg) => (
          <button
            key={pkg.id}
            onClick={() => setSelectedPackage(pkg.id)}
            className={cn(
              'w-full text-left card p-4 transition-all relative',
              selectedPackage === pkg.id
                ? 'border-brand-400 bg-brand-50 ring-1 ring-brand-300'
                : 'hover:border-paper-400'
            )}
          >
            {pkg.popular && (
              <span className="absolute -top-2 right-3 bg-brand-500 text-white text-xs px-2 py-0.5 rounded-full">
                推荐
              </span>
            )}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-primary">{pkg.name}</span>
                <span className="text-xs text-paper-500">{pkg.desc}</span>
              </div>
              {selectedPackage === pkg.id && (
                <CheckCircle className="w-5 h-5 text-brand-500" />
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-primary">¥{pkg.price}</span>
              <span className="text-sm text-secondary">/ {pkg.points} 积分</span>
            </div>
          </button>
        ))}
      </div>

      {/* Contact section */}
      <div className="card p-6 mb-6">
        <h3 className="font-serif text-lg font-semibold text-primary mb-2 flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-brand-500" />
          联系客服充值
        </h3>
        <p className="text-sm text-secondary mb-4">
          当前充值通过客服人工到账，请添加微信并告知：
        </p>
        <div className="bg-paper-100 rounded-lg p-4 space-y-2 text-sm text-secondary mb-4">
          <p>1. 你的注册邮箱：<span className="text-primary font-medium">{user.email}</span></p>
          <p>2. 选择的套餐：<span className="text-brand-600 font-medium">{rechargePackages.find((p) => p.id === selectedPackage)?.name}</span></p>
          <p>3. 完成支付后告知客服</p>
        </div>

        {qrUrl && (
          <div className="flex justify-center mb-4">
            <img src={qrUrl} alt="客服微信二维码" className="w-40 h-40 rounded-lg border" />
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="flex-1 bg-paper-100 rounded-lg px-4 py-3 text-sm text-primary font-mono">
            {wechatId}
          </div>
          <button onClick={handleCopyWechat} className="btn-primary text-sm px-4">
            {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? '已复制' : '复制'}
          </button>
        </div>
      </div>

      <div className="text-center text-xs text-paper-500">
        充值到账时间：工作时间 10 分钟内，非工作时间次日到账
      </div>
    </div>
  );
}
