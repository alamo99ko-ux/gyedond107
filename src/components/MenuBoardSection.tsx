import { useState } from 'react';
import { Coffee, Plus, SlidersHorizontal } from 'lucide-react';
import { MENU_ITEMS, MenuCategory, MenuItem, TempOption } from '../data/cafeData';

interface MenuBoardSectionProps {
  onQuickAdd: (item: MenuItem, temp: TempOption) => void;
  onSelectForOrder: (item: MenuItem, temp: TempOption) => void;
}

const CATEGORY_TABS: { id: 'all' | MenuCategory; label: string }[] = [
  { id: 'all', label: '전체 메뉴' },
  { id: 'signature', label: '시그니처 커피' },
  { id: 'seasonal', label: '계절 티 · 라떼' },
  { id: 'beans', label: '원두 · 기프트' },
];

export default function MenuBoardSection({
  onQuickAdd,
  onSelectForOrder,
}: MenuBoardSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | MenuCategory>('all');
  const [selectedTemps, setSelectedTemps] = useState<Record<string, TempOption>>(() => {
    const initial: Record<string, TempOption> = {};
    MENU_ITEMS.forEach((item) => {
      initial[item.id] = item.defaultTemp;
    });
    return initial;
  });

  const boardItems = MENU_ITEMS.filter((item) => item.featuredOnBoard);
  const filteredItems =
    selectedCategory === 'all'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === selectedCategory);

  const handleTempChange = (itemId: string, temp: TempOption) => {
    setSelectedTemps((prev) => ({ ...prev, [itemId]: temp }));
  };

  return (
    <section id="menu" className="scroll-mt-16 py-10 sm:py-12 border-t border-[#E6E0D6] dark:border-[#2B2621]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#8C6239] dark:text-[#D4A36A] mb-1">
            계동 107 메뉴판 · MENU BOARD
          </p>
          <h2 className="font-serif-kr text-xl sm:text-2xl font-bold tracking-tight text-[#1D1B18] dark:text-[#F5F1EB]">
            원목 보드 시그니처 &amp; 전체 메뉴
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#645D53] dark:text-[#B5AEA2]">
          원하는 메뉴를 눌러 바로 담거나 옵션을 선택해 주문할 수 있습니다.
        </p>
      </div>

      {/* Signature Wooden Menu Board — modeled directly on the café's overhead oak cabinet board */}
      <div className="rounded-2xl overflow-hidden border border-[#C6A47E]/50 dark:border-[#4A3B2B] bg-gradient-to-br from-[#B8864D] via-[#A67640] to-[#916332] dark:from-[#36281A] dark:via-[#2C2116] dark:to-[#221911] text-[#FFFDF9] shadow-sm mb-8">
        <div className="px-5 py-3 bg-black/15 border-b border-white/15 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4 text-[#F8E2C4]" />
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-[#FFF7EA]">
              계동 107 시그니처 원목 메뉴판
            </span>
          </div>
          <span className="text-xs text-[#F3DEC2]">
            단위: 천 원 (2.5 = 2,500원) · 테이크아웃 동일
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/20">
          {/* Left Quick Price Panel */}
          <div className="lg:col-span-4 p-5 flex flex-col justify-between bg-black/10">
            <div className="space-y-3.5">
              {boardItems.map((item) => {
                const temp = selectedTemps[item.id] ?? item.defaultTemp;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 pb-2.5 border-b border-white/15 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="text-base sm:text-lg font-bold tracking-tight text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#F2DFC4] truncate">
                        {item.beanOrigin}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-lg font-bold tabular-nums text-[#FFF4E0]">
                        {item.boardPrice}
                      </span>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(item, temp)}
                        aria-label={`${item.name} 빠른 담기`}
                        className="h-9 px-2.5 rounded-lg bg-white/95 text-[#2C1F12] hover:bg-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>담기</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 pt-3 border-t border-white/15 text-[11px] text-[#EFE0C9]">
              샷 추가 +500원 · 바닐라/헤이즐넛/카라멜 시럽 +500원
            </p>
          </div>

          {/* Right Tasting Note Panels (matching the 3 wooden doors) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/20">
            {boardItems.map((item) => {
              const temp = selectedTemps[item.id] ?? item.defaultTemp;
              return (
                <div key={item.id} className="p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-1">
                      <h3 className="text-base font-bold text-white">{item.name}</h3>
                      <span className="text-sm font-semibold tabular-nums text-[#F8E2C4]">
                        {item.price.toLocaleString()}원
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#F5DFC2] mb-2.5">
                      {item.beanOrigin}
                    </p>
                    <p className="text-xs leading-relaxed text-[#FFF8EE]/90">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <div className="inline-flex rounded-lg bg-black/25 p-0.5">
                      {item.temps.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => handleTempChange(item.id, t)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                            temp === t
                              ? 'bg-white text-[#2C1F12]'
                              : 'text-white/80 hover:text-white'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectForOrder(item, temp)}
                      className="px-3 py-1.5 rounded-lg bg-[#1F5E46] hover:bg-[#194C38] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      주문하기
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center justify-between gap-3 mb-4 overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="메뉴 카테고리"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#ECE7DD] dark:bg-[#23201C] shrink-0"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#35302A] text-[#1D1B18] dark:text-white shadow-xs'
                    : 'text-[#645D53] dark:text-[#B5AEA2] hover:text-[#1D1B18] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-[#6E675C] dark:text-[#A39C90] whitespace-nowrap shrink-0 tabular-nums">
          총 {filteredItems.length}종 메뉴
        </span>
      </div>

      {/* Full Clear Menu Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredItems.map((item) => {
          const temp = selectedTemps[item.id] ?? item.defaultTemp;
          const isBean = item.category === 'beans';

          return (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-3 p-4 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E6E0D6] dark:border-[#2E2924] hover:border-[#C2A47E] dark:hover:border-[#6A5742] transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-[#1D1B18] dark:text-[#F5F1EB]">
                        {item.name}
                      </h3>
                      <span className="text-xs text-[#7B7368] dark:text-[#9E968B]">
                        {item.englishName}
                      </span>
                    </div>
                    <p className="text-xs text-[#8C6239] dark:text-[#D4A36A] mt-0.5">
                      {item.beanOrigin}
                    </p>
                  </div>
                  <div className="text-base font-bold tabular-nums text-[#1D1B18] dark:text-[#F5F1EB] shrink-0">
                    {item.price.toLocaleString()}원
                  </div>
                </div>

                <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#575149] dark:text-[#BEB7AA]">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F1EDE5] dark:border-[#2A2520]">
                {!isBean ? (
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#F3EFE8] dark:bg-[#27231F]">
                    {item.temps.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleTempChange(item.id, t)}
                        className={`px-2.5 py-1.5 min-h-[34px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          temp === t
                            ? t === 'ICE'
                              ? 'bg-[#205B7A] text-white'
                              : 'bg-[#8C452D] text-white'
                            : 'text-[#645D53] dark:text-[#B5AEA2] hover:text-[#1D1B18] dark:hover:text-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-[#645D53] dark:text-[#B5AEA2]">
                    분쇄 옵션 선택 가능
                  </span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectForOrder(item, temp)}
                    className="h-9 px-3 rounded-lg border border-[#DCD4C8] dark:border-[#3A342D] text-xs font-medium text-[#3E3933] dark:text-[#DDD6CC] hover:bg-[#F3EFE8] dark:hover:bg-[#2A2520] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>옵션</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(item, temp)}
                    className="h-9 px-3.5 rounded-lg bg-[#1F5E46] hover:bg-[#194C38] dark:bg-[#2B7A5B] dark:hover:bg-[#23654B] text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>담기</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
