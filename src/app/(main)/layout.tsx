import { Header } from '@/components/layout/Header';
import { TabBar } from '@/components/layout/TabBar';
import { Footer } from '@/components/layout/Footer';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <Footer />
      <TabBar />
    </div>
  );
}
