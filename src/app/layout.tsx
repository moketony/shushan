import type { Metadata } from 'next';
import { AuthProvider } from '@/components/AuthProvider';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '典籍蒸馏 — AI 古籍智慧解读平台',
    template: '%s | 典籍蒸馏',
  },
  description: '让 AI 替你啃古籍，你只负责收获智慧。白话译文、思维导图、精华摘要、分级阅读 — AI 多维度解读国学经典。',
  keywords: ['古籍', '国学', 'AI解读', '白话译文', '论语', '道德经', '典籍蒸馏', '古文新读'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-page text-body antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
