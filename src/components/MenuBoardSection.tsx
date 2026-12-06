import { useState } from 'react';
import { Coffee, Plus, SlidersHorizontal } from 'lucide-react';
import { MENU_ITEMS, MenuCategory, MenuItem, TempOption } from '../data/cafeData';

interface MenuBoardSectionProps {
  onQuickAdd: (item: MenuItem, temp: TempOption) => void;
  onSelectForOrder: (item: MenuItem, temp: TempOption) => void;
}

const CATEGORY_TABS: { id: 'all' | MenuCategory; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'signature', label: '시그니처' },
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
    <div className="space-y-5">
      {/* Signature Wooden Menu Board */}
      <div className="rounded-2xl overflow-hidden border border-[#C6A47E]/50 dark:border-[#4A3B2B] bg-gradient-to-br from-[#B8864D] via-[#A67640] to-[#916332] dark:from-[#36281A] dark:via-[#2C2116] dark:to-[#221911] text-[#FFFDF9] shadow-sm">
        <div className="px-4 py-2.5 bg-black/15 border-b border-white/15 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4 text-[#F8E2C4]" />
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-[#FFF7EA]">
              계동 107 시그니처 원목 메뉴판
            </span>
          </div>
          <span className="text-[11px] text-[#F3DEC2]">
            2.5 = 2,500원 · 샷/시럽 추가 +500원
          </span>
        </div>

        {/* 3 Wooden Door Panels */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/20">
          {boardItems.map((item) => {
            const temp = selectedTemps[item.id] ?? item.defaultTemp;
            return (
              <div key={item.id} className="p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{item.name}</h3>
                    <span className="text-lg font-bold tabular-nums text-[#FFF4E0]">
                      {item.boardPrice}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-[#F5DFC2] mt-0.5 mb-2">
                    {item.beanOrigin}
                  </p>
                  <p className="text-xs leading-relaxed text-[#FFF8EE]/90">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15">
                  <div className="inline-flex rounded-lg bg-black/25 p-0.5">
                    {item.temps.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleTempChange(item.id, t)}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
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
                    onClick={() => onQuickAdd(item, temp)}
                    className="h-8 px-2.5 rounded-lg bg-white/95 hover:bg-white text-[#2C1F12] text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>담기</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5">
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
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
          {filteredItems.length}종 메뉴
        </span>
      </div>

      {/* Clear Menu Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredItems.map((item) => {
          const temp = selectedTemps[item.id] ?? item.defaultTemp;
          const isBean = item.category === 'beans';

          return (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-2.5 p-3.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E6E0D6] dark:border-[#2E2924] hover:border-[#C2A47E] dark:hover:border-[#6A5742] transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <h3 className="text-sm sm:text-[15px] font-bold text-[#1D1B18] dark:text-[#F5F1EB]">
                        {item.name}
                      </h3>
                      <span className="text-[11px] text-[#7B7368] dark:text-[#9E968B]">
                        {item.englishName}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8C6239] dark:text-[#D4A36A] mt-0.5">
                      {item.beanOrigin}
                    </p>
                  </div>
                  <div className="text-sm sm:text-[15px] font-bold tabular-nums text-[#1D1B18] dark:text-[#F5F1EB] shrink-0">
                    {item.price.toLocaleString()}원
                  </div>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-[#575149] dark:text-[#BEB7AA]">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1EDE5] dark:border-[#2A2520]">
                {!isBean ? (
                  <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#F3EFE8] dark:bg-[#27231F]">
                    {item.temps.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleTempChange(item.id, t)}
                        className={`px-2 py-1 min-h-[32px] rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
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
                  <span className="text-[11px] text-[#645D53] dark:text-[#B5AEA2]">
                    분쇄 선택
                  </span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectForOrder(item, temp)}
                    className="h-8 px-2.5 rounded-lg border border-[#DCD4C8] dark:border-[#3A342D] text-[11px] font-medium text-[#3E3933] dark:text-[#DDD6CC] hover:bg-[#F3EFE8] dark:hover:bg-[#2A2520] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>옵션</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(item, temp)}
                    className="h-8 px-3 rounded-lg bg-[#1F5E46] hover:bg-[#194C38] dark:bg-[#2B7A5B] dark:hover:bg-[#23654B] text-white text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3 h-3" />
                    <span>담기</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
