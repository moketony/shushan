export function Footer() {
  return (
    <footer className="border-t border-subtle bg-surface mt-16">
      <div className="max-w-[1280px] mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <h3 className="font-serif text-lg font-semibold text-primary mb-3">典籍蒸馏</h3>
            <p className="text-sm text-secondary">
              让 AI 替你啃古籍，你只负责收获智慧
            </p>
          </div>
          <div>
            <h4 className="font-medium text-primary mb-3">快速链接</h4>
            <ul className="space-y-2 text-sm text-secondary">
              <li><a href="/category/guoxue" className="hover:text-brand-500 transition-colors">国学经典</a></li>
              <li><a href="/category/fudao" className="hover:text-brand-500 transition-colors">中小学辅导</a></li>
              <li><a href="/leaderboard" className="hover:text-brand-500 transition-colors">学识榜</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-primary mb-3">关于</h4>
            <p className="text-sm text-secondary">
              本站资源来源于网络收集，仅供学习交流。
              如有侵权请联系删除。
            </p>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-subtle text-center text-xs text-paper-500">
          &copy; {new Date().getFullYear()} 典籍蒸馏 · 让古籍学习更简单
        </div>
      </div>
    </footer>
  );
}
