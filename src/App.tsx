import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Coffee,
  Copy,
  MapPin,
  MessageSquare,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import CafeImage from './components/CafeImage';
import FloatingSideMenu from './components/FloatingSideMenu';
import MenuBoardSection from './components/MenuBoardSection';
import OrderPanel, { CartItem, OrderTab } from './components/OrderPanel';
import OrderWindowModal from './components/OrderWindowModal';
import {
  CAFE_INFO,
  CAFE_PHOTOS,
  MenuItem,
  TempOption,
} from './data/cafeData';

const THEME_STORAGE_KEY = 'gyedong107-theme';
const CART_STORAGE_KEY = 'gyedong107-cart';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderTab, setOrderTab] = useState<OrderTab>('order');
  const [preselectedItem, setPreselectedItem] = useState<MenuItem | null>(null);
  const [preselectedTemp, setPreselectedTemp] = useState<TempOption>('ICE');
  const [activeSection, setActiveSection] = useState('home');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const sectionIds = ['home', 'menu', 'space', 'location'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 120;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.cartId === newItem.cartId);
      if (existing) {
        return prev.map((item) =>
          item.cartId === newItem.cartId
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }
      return [...prev, newItem];
    });
    const optionSummary = newItem.temp ? ` (${newItem.temp})` : '';
    setToastMsg(`${newItem.name}${optionSummary} 주문창에 담겼습니다.`);
  };

  const handleQuickAdd = (item: MenuItem, temp: TempOption) => {
    const isBean = item.category === 'beans';
    const chosenTemp = isBean ? undefined : temp;
    const chosenGrind = isBean ? item.grindOptions?.[0] : undefined;
    const cartId = `${item.id}__${chosenTemp ?? 'bean'}__noshot__nosyrup__${chosenGrind ?? ''}`;

    handleAddToCart({
      cartId,
      itemId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity: 1,
      temp: chosenTemp,
      extraShot: false,
      grindOption: chosenGrind,
    });
  };

  const handleSelectForOrder = (item: MenuItem, temp: TempOption) => {
    setPreselectedItem(item);
    setPreselectedTemp(temp);
    setOrderTab('order');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setOrderModalOpen(true);
    }
  };

  const handleOpenSmsTab = () => {
    setOrderTab('sms');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setOrderModalOpen(true);
    } else {
      const el = document.getElementById('order-panel');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  };

  const handleUpdateQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(CAFE_INFO.address);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      setToastMsg(CAFE_INFO.address);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F2] text-[#1D1B18] dark:bg-[#131210] dark:text-[#F2EFE9] transition-colors duration-200">
      {/* Compact 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#F8F6F2]/92 dark:bg-[#131210]/92 backdrop-blur-md border-b border-[#E6E0D6] dark:border-[#2B2621]">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#home"
            className="font-serif-kr text-lg font-bold tracking-tight text-[#1D1B18] dark:text-[#F5F1EB] whitespace-nowrap shrink-0"
          >
            계동 107
          </a>

          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#5C554B] dark:text-[#C5BEB2]"
          >
            <a
              href="#home"
              className="hover:text-[#1D1B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              홈
            </a>
            <a
              href="#menu"
              className="hover:text-[#1D1B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              메뉴판 · 주문창
            </a>
            <a
              href="#space"
              className="hover:text-[#1D1B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              매장 공간
            </a>
            <a
              href="#location"
              className="hover:text-[#1D1B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              오시는 길
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setOrderModalOpen(true)}
              className="h-9 px-3.5 rounded-lg bg-[#8C6239] hover:bg-[#74502D] dark:bg-[#C08B53] dark:hover:bg-[#D29D64] text-white dark:text-[#171512] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>주문하기</span>
              {totalCartCount > 0 && (
                <span className="tabular-nums">({totalCartCount})</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (compact 1024px scale so menu & order window sit cleanly above the fold) */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-20 md:pb-12">
        {/* Compact Intro Strip with Reduced-Size Storefront + New Counter Photo */}
        <section id="home" className="scroll-mt-16 pt-5 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-6 space-y-2.5">
              <p className="text-xs font-medium text-[#8C6239] dark:text-[#D4A36A]">
                {CAFE_INFO.neighborhood} · {CAFE_INFO.englishName}
              </p>
              <h1 className="font-serif-kr text-xl sm:text-2xl font-bold leading-snug tracking-tight text-[#1D1B18] dark:text-[#F5F1EB] [text-wrap:balance]">
                계동 107 커피 로스터스 · 메뉴판 &amp; 바로 주문
              </h1>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#575149] dark:text-[#BEB7AA]">
                {CAFE_INFO.address} · {CAFE_INFO.hours} · 문자 주문{' '}
                <span className="font-semibold tabular-nums text-[#1D1B18] dark:text-[#F5F1EB]">
                  {CAFE_INFO.smsPhone}
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href="#menu"
                  className="h-9 px-3.5 rounded-lg bg-[#1F5E46] hover:bg-[#194C38] dark:bg-[#2B7A5B] dark:hover:bg-[#23654B] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Coffee className="w-3.5 h-3.5" />
                  <span>메뉴판 바로 보기</span>
                </a>
                <button
                  type="button"
                  onClick={handleOpenSmsTab}
                  className="h-9 px-3.5 rounded-lg border border-[#D7CFC2] dark:border-[#3A342D] bg-white dark:bg-[#1C1A17] hover:bg-[#EFEAE1] dark:hover:bg-[#26221D] text-xs font-semibold text-[#1D1B18] dark:text-[#F2EFE9] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#1F5E46] dark:text-[#6CC49E]" />
                  <span>문자 즉시 주문 ({CAFE_INFO.smsPhone})</span>
                </button>
              </div>
            </div>

            {/* Compact Dual Photo Strip (smaller footprint so Menu & Order Window appear right below) */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-2.5">
              <div className="relative h-28 sm:h-36 rounded-xl overflow-hidden border border-[#E2DBD0] dark:border-[#2E2924] bg-[#EAE3D7] dark:bg-[#211E1A]">
                <CafeImage
                  src={CAFE_PHOTOS[0].src}
                  alt="계동 107 커피 로스터스 외관"
                  className="w-full h-full object-cover"
                />
                <span className="absolute left-2 bottom-2 px-2 py-0.5 rounded-md bg-black/65 text-white text-[10px] font-medium">
                  계동 107 매장
                </span>
              </div>
              <div className="relative h-28 sm:h-36 rounded-xl overflow-hidden border border-[#E2DBD0] dark:border-[#2E2924] bg-[#EAE3D7] dark:bg-[#211E1A]">
                <CafeImage
                  src={CAFE_PHOTOS[1].src}
                  alt="계동 107 로스터리 바 및 원목 메뉴판"
                  className="w-full h-full object-cover"
                />
                <span className="absolute left-2 bottom-2 px-2 py-0.5 rounded-md bg-black/65 text-white text-[10px] font-medium">
                  로스터리 바 전경
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Primary Workspace: Visible Menu Board (Left) + Live Order Window (Right) */}
        <section
          id="menu"
          className="scroll-mt-16 pt-5 pb-10 border-t border-[#E6E0D6] dark:border-[#2B2621]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <p className="text-[11px] font-medium tracking-wide text-[#8C6239] dark:text-[#D4A36A]">
                MENU BOARD &amp; INSTANT ORDER
              </p>
              <h2 className="font-serif-kr text-lg sm:text-xl font-bold tracking-tight text-[#1D1B18] dark:text-[#F5F1EB]">
                메뉴판 &amp; 실시간 주문창
              </h2>
            </div>
            <p className="text-xs text-[#645D53] dark:text-[#B5AEA2]">
              메뉴를 담으면 오른쪽 주문창과 문자 주문 메시지에 즉시 반영됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Menu Board */}
            <div className="lg:col-span-7">
              <MenuBoardSection
                onQuickAdd={handleQuickAdd}
                onSelectForOrder={handleSelectForOrder}
              />
            </div>

            {/* Right: Side-by-Side Live Order Window + SMS Immediate Order Tab */}
            <div id="order-panel" className="lg:col-span-5 lg:sticky lg:top-[68px]">
              <OrderPanel
                cart={cart}
                preselectedItem={preselectedItem}
                preselectedTemp={preselectedTemp}
                activeTab={orderTab}
                onTabChange={setOrderTab}
                onAddToCart={handleAddToCart}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                compact
              />
            </div>
          </div>
        </section>

        {/* Compact Space & Roastery Photo Gallery (all 5 photos at smaller balanced thumbnail size) */}
        <section
          id="space"
          className="scroll-mt-16 py-8 border-t border-[#E6E0D6] dark:border-[#2B2621]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <p className="text-[11px] font-medium text-[#8C6239] dark:text-[#D4A36A]">
                SPACE &amp; ROASTERY
              </p>
              <h2 className="font-serif-kr text-lg sm:text-xl font-bold tracking-tight text-[#1D1B18] dark:text-[#F5F1EB]">
                매장 공간 둘러보기
              </h2>
            </div>
            <p className="text-xs text-[#645D53] dark:text-[#B5AEA2]">
              창덕궁 돌담길 산책길에 들르기 좋은 아늑한 로스터리입니다.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {CAFE_PHOTOS.map((photo) => (
              <figure
                key={photo.id}
                className="rounded-xl overflow-hidden bg-white dark:bg-[#1C1A17] border border-[#E6E0D6] dark:border-[#2E2924] flex flex-col"
              >
                <div className="h-24 sm:h-28 overflow-hidden bg-[#EAE3D7] dark:bg-[#231F1B]">
                  <CafeImage
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <figcaption className="p-2.5 flex-1 flex flex-col gap-0.5">
                  <div className="text-xs font-bold text-[#1D1B18] dark:text-[#F5F1EB] truncate">
                    {photo.title}
                  </div>
                  <p className="text-[11px] leading-snug text-[#645D53] dark:text-[#B5AEA2] line-clamp-2">
                    {photo.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Location & Visit Section */}
        <section
          id="location"
          className="scroll-mt-16 py-8 border-t border-[#E6E0D6] dark:border-[#2B2621]"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-8 p-5 rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#E6E0D6] dark:border-[#2E2924] flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium text-[#8C6239] dark:text-[#D4A36A] mb-0.5">
                  VISIT &amp; CONTACT
                </p>
                <h2 className="font-serif-kr text-lg sm:text-xl font-bold text-[#1D1B18] dark:text-[#F5F1EB] mb-3">
                  오시는 길 &amp; 문자 주문 안내
                </h2>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#1F5E46] dark:text-[#57B48E] shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-semibold text-[#1D1B18] dark:text-[#F5F1EB]">
                        {CAFE_INFO.address}
                      </dt>
                      <dd className="text-[#645D53] dark:text-[#B5AEA2] mt-0.5">
                        안국역 3번 출구 도보 4분 · 창덕궁1길 입구
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#8C6239] dark:text-[#D4A36A] shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-semibold text-[#1D1B18] dark:text-[#F5F1EB]">
                        영업시간
                      </dt>
                      <dd className="text-[#645D53] dark:text-[#B5AEA2] mt-0.5">
                        {CAFE_INFO.hours} · {CAFE_INFO.weekendHours}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MessageSquare className="w-4 h-4 text-[#1F5E46] dark:text-[#57B48E] shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-semibold text-[#1D1B18] dark:text-[#F5F1EB] tabular-nums">
                        문자 주문 · {CAFE_INFO.smsPhone}
                      </dt>
                      <dd className="text-[#645D53] dark:text-[#B5AEA2] mt-0.5">
                        문자 주문 탭에서 메시지를 바로 전송할 수 있습니다.
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#8C6239] dark:text-[#D4A36A] shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-semibold text-[#1D1B18] dark:text-[#F5F1EB] tabular-nums">
                        매장 문의 · {CAFE_INFO.phone}
                      </dt>
                      <dd className="text-[#645D53] dark:text-[#B5AEA2] mt-0.5">
                        원두 선물 · 단체 포장 주문 문의
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="h-9 px-3.5 rounded-xl border border-[#D7CFC2] dark:border-[#3A342D] hover:bg-[#F3EFE8] dark:hover:bg-[#27231E] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1F5E46] dark:text-[#57B48E]" />
                      <span>주소가 복사되었습니다</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>주소 복사</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenSmsTab}
                  className="h-9 px-3.5 rounded-xl bg-[#1F5E46] hover:bg-[#194C38] dark:bg-[#2B7A5B] dark:hover:bg-[#23654B] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{CAFE_INFO.smsPhone} 문자 주문</span>
                </button>
              </div>
            </div>

            <div className="md:col-span-4 rounded-2xl overflow-hidden border border-[#E6E0D6] dark:border-[#2E2924] bg-[#EAE3D7] dark:bg-[#211E1A] h-40 md:h-auto min-h-[160px]">
              <CafeImage
                src="/assets/aistudio/20261206_113148_91ccf845.jpg"
                alt="계동 107 인테리어 핸드 드로잉 벽화"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E6E0D6] dark:border-[#2B2621] py-5 px-4 sm:px-6 text-center text-xs text-[#6E675C] dark:text-[#9E968B] pb-20 md:pb-5">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            계동 107 COFFEE ROASTERS · {CAFE_INFO.address} · 문자 주문 {CAFE_INFO.smsPhone}
          </span>
          <span>© 2026 Gyedong 107. All rights reserved.</span>
        </div>
      </footer>

      {/* Floating Side Menu + Dark/Light Mode Switch */}
      <FloatingSideMenu
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        cartCount={totalCartCount}
        onOpenOrder={() => setOrderModalOpen(true)}
        activeSection={activeSection}
      />

      {/* Order Window Modal (for quick access from top bar / floating menu / mobile) */}
      <OrderWindowModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        cart={cart}
        preselectedItem={preselectedItem}
        preselectedTemp={preselectedTemp}
        activeTab={orderTab}
        onTabChange={setOrderTab}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Non-blocking Quick Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-4 bottom-20 md:bottom-5 z-40 max-w-[calc(100vw-2rem)] sm:max-w-sm px-4 py-2.5 rounded-xl bg-[#1D1B18] text-[#F8F6F2] dark:bg-[#F2EFE9] dark:text-[#171512] shadow-lg flex items-center justify-between gap-3 text-xs font-medium"
        >
          <span className="truncate">{toastMsg}</span>
          <button
            type="button"
            onClick={() => {
              setToastMsg(null);
              setOrderModalOpen(true);
            }}
            className="text-[#E0B078] dark:text-[#8C6239] font-bold hover:underline shrink-0 cursor-pointer"
          >
            주문창 보기
          </button>
        </div>
      )}
    </div>
  );
}
