import { useState } from 'react';
import {
  Coffee,
  Home,
  MapPin,
  Menu as MenuIcon,
  Moon,
  ShoppingBag,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';

interface FloatingSideMenuProps {
  isDark: boolean;
  onToggleTheme: () => void;
  cartCount: number;
  onOpenOrder: () => void;
  activeSection: string;
}

const NAV_SECTIONS = [
  { id: 'home', label: '홈', icon: Home },
  { id: 'menu', label: '메뉴판', icon: Coffee },
  { id: 'space', label: '매장 공간', icon: Sparkles },
  { id: 'location', label: '오시는 길', icon: MapPin },
];

export default function FloatingSideMenu({
  isDark,
  onToggleTheme,
  cartCount,
  onOpenOrder,
  activeSection,
}: FloatingSideMenuProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileExpanded(false);
  };

  return (
    <>
      {/* Desktop / Tablet Floating Side Dock */}
      <aside
        aria-label="플로팅 사이드 메뉴"
        className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-1.5 p-2 rounded-2xl bg-[#FFFFFF]/92 dark:bg-[#1E1C19]/92 backdrop-blur-md border border-[#E5DFD5] dark:border-[#322D27] shadow-lg"
      >
        <button
          type="button"
          onClick={onToggleTheme}
          title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
          aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
          className="w-11 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#575149] dark:text-[#D5CEC3] hover:bg-[#F1ECE4] dark:hover:bg-[#2C2823] hover:text-[#1D1B18] dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F5E46]"
        >
          {isDark ? <Sun className="w-4 h-4 text-[#D9A76A]" /> : <Moon className="w-4 h-4 text-[#8C6239]" />}
          <span className="text-[10px] font-medium leading-none whitespace-nowrap">
            {isDark ? '라이트' : '다크'}
          </span>
        </button>

        <div className="w-7 h-px bg-[#E5DFD5] dark:bg-[#322D27] my-0.5" />

        {NAV_SECTIONS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              title={item.label}
              aria-label={item.label}
              className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F5E46] ${
                isActive
                  ? 'bg-[#1F5E46] text-white dark:bg-[#2B7A5B] dark:text-white'
                  : 'text-[#575149] dark:text-[#C8C1B6] hover:bg-[#F1ECE4] dark:hover:bg-[#2C2823]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-medium leading-none whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}

        <div className="w-7 h-px bg-[#E5DFD5] dark:bg-[#322D27] my-0.5" />

        <button
          type="button"
          onClick={onOpenOrder}
          title="주문창 열기"
          aria-label={`주문창 열기 (${cartCount}개 담김)`}
          className="relative w-11 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 bg-[#8C6239] text-white hover:bg-[#74502D] dark:bg-[#C08B53] dark:text-[#171512] dark:hover:bg-[#D29D64] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6239]"
        >
          <ShoppingBag className="w-4 h-4" />
          <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
            주문창
          </span>
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1F5E46] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
              {cartCount}
            </span>
          )}
        </button>
      </aside>

      {/* Mobile Compact Floating Side Menu (kept well under 15% mobile viewport cap) */}
      <div className="md:hidden fixed right-3 bottom-4 z-40 flex flex-col items-end gap-2">
        {mobileExpanded && (
          <nav
            aria-label="모바일 플로팅 사이드 메뉴"
            className="flex flex-col gap-1 p-2 rounded-2xl bg-[#FFFFFF]/95 dark:bg-[#1E1C19]/95 backdrop-blur-md border border-[#E5DFD5] dark:border-[#322D27] shadow-xl min-w-[144px]"
          >
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center justify-between gap-3 px-3 py-2.5 min-h-[44px] rounded-xl text-xs font-medium text-[#2E2A25] dark:text-[#ECE6DD] hover:bg-[#F3EFE8] dark:hover:bg-[#2C2823] transition-colors cursor-pointer"
            >
              <span>{isDark ? '라이트 모드' : '다크 모드'}</span>
              {isDark ? (
                <Sun className="w-4 h-4 text-[#D9A76A]" />
              ) : (
                <Moon className="w-4 h-4 text-[#8C6239]" />
              )}
            </button>

            <div className="h-px bg-[#E5DFD5] dark:bg-[#322D27] my-0.5" />

            {NAV_SECTIONS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1F5E46] text-white'
                      : 'text-[#2E2A25] dark:text-[#ECE6DD] hover:bg-[#F3EFE8] dark:hover:bg-[#2C2823]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
            className="w-11 h-11 rounded-full flex items-center justify-center bg-[#FFFFFF]/95 dark:bg-[#1E1C19]/95 border border-[#E5DFD5] dark:border-[#322D27] text-[#2E2A25] dark:text-[#ECE6DD] shadow-md cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-[#D9A76A]" /> : <Moon className="w-4 h-4 text-[#8C6239]" />}
          </button>

          <button
            type="button"
            onClick={onOpenOrder}
            className="relative h-11 px-4 rounded-full flex items-center gap-2 bg-[#8C6239] text-white dark:bg-[#C08B53] dark:text-[#171512] text-xs font-semibold shadow-md cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>주문창</span>
            {cartCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#1F5E46] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            aria-expanded={mobileExpanded}
            aria-label={mobileExpanded ? '사이드 메뉴 닫기' : '사이드 메뉴 열기'}
            className="w-11 h-11 rounded-full flex items-center justify-center bg-[#1D1B18] text-white dark:bg-[#F2EFE9] dark:text-[#171512] shadow-md cursor-pointer"
          >
            {mobileExpanded ? <X className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </>
  );
}
