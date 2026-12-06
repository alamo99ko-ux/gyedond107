import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CAFE_INFO,
  MENU_ITEMS,
  MenuItem,
  SYRUP_OPTIONS,
  TempOption,
} from '../data/cafeData';

export interface CartItem {
  cartId: string;
  itemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  temp?: TempOption;
  extraShot: boolean;
  syrupLabel?: string;
  grindOption?: string;
}

interface OrderWindowModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  preselectedItem: MenuItem | null;
  preselectedTemp: TempOption;
  onAddToCart: (item: CartItem) => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
}

interface CompletedOrder {
  orderNumber: string;
  customerName: string;
  pickupType: 'takeout' | 'dinein';
  pickupTime: string;
  note: string;
  items: CartItem[];
  totalAmount: number;
}

export default function OrderWindowModal({
  isOpen,
  onClose,
  cart,
  preselectedItem,
  preselectedTemp,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: OrderWindowModalProps) {
  const [selectedItemId, setSelectedItemId] = useState<string>(
    preselectedItem?.id || MENU_ITEMS[0].id
  );
  const [temp, setTemp] = useState<TempOption>(preselectedTemp);
  const [extraShot, setExtraShot] = useState(false);
  const [syrupId, setSyrupId] = useState('none');
  const [grindOption, setGrindOption] = useState('홀빈 (분쇄 안 함)');
  const [qty, setQty] = useState(1);

  const [customerName, setCustomerName] = useState('');
  const [pickupType, setPickupType] = useState<'takeout' | 'dinein'>('takeout');
  const [pickupTime, setPickupTime] = useState('바로 픽업 (약 10분 후)');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);

  useEffect(() => {
    if (preselectedItem) {
      setSelectedItemId(preselectedItem.id);
      setTemp(preselectedTemp);
      setExtraShot(false);
      setSyrupId('none');
      setQty(1);
      if (preselectedItem.grindOptions?.length) {
        setGrindOption(preselectedItem.grindOptions[0]);
      }
    }
  }, [preselectedItem, preselectedTemp]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeMenu =
    MENU_ITEMS.find((item) => item.id === selectedItemId) ?? MENU_ITEMS[0];
  const isBean = activeMenu.category === 'beans';
  const syrupObj = SYRUP_OPTIONS.find((s) => s.id === syrupId) ?? SYRUP_OPTIONS[0];

  const currentUnitPrice =
    activeMenu.price +
    (activeMenu.allowExtraShot && extraShot ? 500 : 0) +
    (activeMenu.allowSyrup ? syrupObj.price : 0);

  const handleSelectMenuChange = (id: string) => {
    const found = MENU_ITEMS.find((m) => m.id === id);
    if (!found) return;
    setSelectedItemId(found.id);
    setTemp(found.defaultTemp);
    setExtraShot(false);
    setSyrupId('none');
    setQty(1);
    if (found.grindOptions?.length) {
      setGrindOption(found.grindOptions[0]);
    }
  };

  const handleAddConfigured = () => {
    const chosenTemp = isBean ? undefined : activeMenu.temps.includes(temp) ? temp : activeMenu.defaultTemp;
    const chosenSyrup = activeMenu.allowSyrup && syrupObj.id !== 'none' ? syrupObj.label : undefined;
    const chosenGrind = isBean ? grindOption : undefined;
    const cartId = `${activeMenu.id}__${chosenTemp ?? 'bean'}__${extraShot ? 'shot' : 'noshot'}__${chosenSyrup ?? 'nosyrup'}__${chosenGrind ?? ''}`;

    onAddToCart({
      cartId,
      itemId: activeMenu.id,
      name: activeMenu.name,
      unitPrice: currentUnitPrice,
      quantity: qty,
      temp: chosenTemp,
      extraShot: Boolean(activeMenu.allowExtraShot && extraShot),
      syrupLabel: chosenSyrup,
      grindOption: chosenGrind,
    });
    setQty(1);
    setExtraShot(false);
    setSyrupId('none');
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setFormError('주문할 메뉴를 1개 이상 담아주세요.');
      return;
    }
    if (!customerName.trim()) {
      setFormError('픽업 확인을 위해 성함 또는 닉네임을 입력해주세요.');
      return;
    }

    const randomCode = Math.floor(100 + Math.random() * 900);
    setCompletedOrder({
      orderNumber: `107-${randomCode}`,
      customerName: customerName.trim(),
      pickupType,
      pickupTime,
      note: note.trim(),
      items: [...cart],
      totalAmount: cartTotal,
    });
    setFormError('');
    onClearCart();
  };

  const handleResetAfterOrder = () => {
    setCompletedOrder(null);
    setCustomerName('');
    setNote('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] sm:max-h-[86vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[#FAF8F4] dark:bg-[#191714] border border-[#DFD8CC] dark:border-[#312C26] text-[#1D1B18] dark:text-[#F2EFE9] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E0D6] dark:border-[#2C2722] bg-white dark:bg-[#1F1C18]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#8C6239] dark:text-[#D4A36A]" />
            <h2 id="order-modal-title" className="text-base font-bold">
              계동 107 간편 주문창
            </h2>
            <span className="text-xs text-[#6E675C] dark:text-[#A39C90] hidden sm:inline">
              · {CAFE_INFO.takeoutNote}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="주문창 닫기"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#575149] dark:text-[#C8C1B6] hover:bg-[#EFEAE1] dark:hover:bg-[#2C2823] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {completedOrder ? (
            <div className="max-w-md mx-auto py-4 text-center space-y-5">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#1F5E46]/15 text-[#1F5E46] dark:bg-[#2B7A5B]/25 dark:text-[#6CC49E] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1F5E46] dark:text-[#6CC49E] mb-1">
                  주문서 접수 완료
                </p>
                <h3 className="font-serif-kr text-xl font-bold">
                  주문번호 #{completedOrder.orderNumber}
                </h3>
                <p className="text-xs text-[#645D53] dark:text-[#B5AEA2] mt-1">
                  {completedOrder.customerName}님 ·{' '}
                  {completedOrder.pickupType === 'takeout' ? '테이크아웃' : '매장 이용'} ·{' '}
                  {completedOrder.pickupTime}
                </p>
              </div>

              <div className="text-left p-4 rounded-xl bg-white dark:bg-[#221F1B] border border-[#E6E0D6] dark:border-[#312C26] space-y-2.5">
                {completedOrder.items.map((item) => (
                  <div
                    key={item.cartId}
                    className="flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold">
                        {item.name} × {item.quantity}
                      </span>
                      <div className="text-[#6E675C] dark:text-[#A39C90]">
                        {[
                          item.temp,
                          item.extraShot ? '샷 추가' : null,
                          item.syrupLabel,
                          item.grindOption,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums shrink-0">
                      {(item.unitPrice * item.quantity).toLocaleString()}원
                    </span>
                  </div>
                ))}
                {completedOrder.note && (
                  <p className="text-xs text-[#6E675C] dark:text-[#A39C90] pt-2 border-t border-[#EFEAE1] dark:border-[#2E2924]">
                    요청: {completedOrder.note}
                  </p>
                )}
                <div className="flex items-center justify-between pt-2.5 border-t border-[#E6E0D6] dark:border-[#312C26] text-sm font-bold">
                  <span>결제 예정 금액 (매장 결제)</span>
                  <span className="tabular-nums text-[#8C6239] dark:text-[#D4A36A]">
                    {completedOrder.totalAmount.toLocaleString()}원
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleResetAfterOrder}
                  className="flex-1 h-11 rounded-xl border border-[#D8D0C3] dark:border-[#3A342D] text-xs font-semibold hover:bg-[#EFEAE1] dark:hover:bg-[#2A2520] cursor-pointer"
                >
                  새 주문 작성
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleResetAfterOrder();
                    onClose();
                  }}
                  className="flex-1 h-11 rounded-xl bg-[#1F5E46] hover:bg-[#194C38] text-white text-xs font-semibold cursor-pointer"
                >
                  홈페이지로 돌아가기
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Left: Drink / Bean Customizer */}
              <div className="md:col-span-6 space-y-4 p-4 rounded-xl bg-white dark:bg-[#211E1A] border border-[#E6E0D6] dark:border-[#2E2924]">
                <div>
                  <label
                    htmlFor="order-menu-select"
                    className="block text-xs font-semibold text-[#575149] dark:text-[#C8C1B6] mb-1.5"
                  >
                    1. 메뉴 선택
                  </label>
                  <select
                    id="order-menu-select"
                    value={selectedItemId}
                    onChange={(e) => handleSelectMenuChange(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-[#DED7CB] dark:border-[#35302A] text-sm font-medium focus:outline-2 focus:outline-[#1F5E46]"
                  >
                    {MENU_ITEMS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.price.toLocaleString()}원)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Temperature or Grind Option */}
                {!isBean ? (
                  <div>
                    <span className="block text-xs font-semibold text-[#575149] dark:text-[#C8C1B6] mb-1.5">
                      2. 온도 (HOT / ICE)
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {activeMenu.temps.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTemp(t)}
                          className={`h-10 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                            temp === t
                              ? t === 'ICE'
                                ? 'bg-[#205B7A] border-[#205B7A] text-white'
                                : 'bg-[#8C452D] border-[#8C452D] text-white'
                              : 'bg-[#FAF8F4] dark:bg-[#161411] border-[#DED7CB] dark:border-[#35302A] text-[#575149] dark:text-[#C8C1B6]'
                          }`}
                        >
                          {t === 'ICE' ? 'ICE (아이스)' : 'HOT (따뜻하게)'}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="block text-xs font-semibold text-[#575149] dark:text-[#C8C1B6] mb-1.5">
                      2. 원두 분쇄 선택
                    </span>
                    <div className="space-y-1.5">
                      {activeMenu.grindOptions?.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setGrindOption(opt)}
                          className={`w-full h-10 px-3 rounded-xl text-left text-xs font-medium border transition-colors cursor-pointer ${
                            grindOption === opt
                              ? 'bg-[#1F5E46] border-[#1F5E46] text-white'
                              : 'bg-[#FAF8F4] dark:bg-[#161411] border-[#DED7CB] dark:border-[#35302A]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Extra Shot & Syrup */}
                {(activeMenu.allowExtraShot || activeMenu.allowSyrup) && (
                  <div className="space-y-2.5">
                    <span className="block text-xs font-semibold text-[#575149] dark:text-[#C8C1B6]">
                      3. 추가 옵션
                    </span>

                    {activeMenu.allowExtraShot && (
                      <button
                        type="button"
                        onClick={() => setExtraShot((prev) => !prev)}
                        className={`w-full h-10 px-3 rounded-xl flex items-center justify-between text-xs font-medium border transition-colors cursor-pointer ${
                          extraShot
                            ? 'bg-[#1F5E46]/10 border-[#1F5E46] text-[#1F5E46] dark:bg-[#2B7A5B]/20 dark:border-[#49A581] dark:text-[#86D5B4]'
                            : 'bg-[#FAF8F4] dark:bg-[#161411] border-[#DED7CB] dark:border-[#35302A]'
                        }`}
                      >
                        <span>에스프레소 샷 추가</span>
                        <span className="tabular-nums font-semibold">+500원</span>
                      </button>
                    )}

                    {activeMenu.allowSyrup && (
                      <select
                        aria-label="시럽 선택"
                        value={syrupId}
                        onChange={(e) => setSyrupId(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-[#DED7CB] dark:border-[#35302A] text-xs font-medium"
                      >
                        {SYRUP_OPTIONS.map((syrup) => (
                          <option key={syrup.id} value={syrup.id}>
                            {syrup.label}{' '}
                            {syrup.price > 0 ? `(+${syrup.price}원)` : ''}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                {/* Quantity & Add to Cart */}
                <div className="pt-2 border-t border-[#EFEAE1] dark:border-[#2E2924] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1 rounded-xl border border-[#DED7CB] dark:border-[#35302A] p-1">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="수량 감소"
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#EFEAE1] dark:hover:bg-[#2C2823] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-bold tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      aria-label="수량 증가"
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#EFEAE1] dark:hover:bg-[#2C2823] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddConfigured}
                    className="flex-1 h-10 px-4 rounded-xl bg-[#1F5E46] hover:bg-[#194C38] dark:bg-[#2B7A5B] dark:hover:bg-[#23654B] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>담기</span>
                    <span className="tabular-nums">
                      {(currentUnitPrice * qty).toLocaleString()}원
                    </span>
                  </button>
                </div>
              </div>

              {/* Right: Cart Summary & Pickup Form */}
              <form
                onSubmit={handleSubmitOrder}
                className="md:col-span-6 flex flex-col justify-between gap-4 p-4 rounded-xl bg-white dark:bg-[#211E1A] border border-[#E6E0D6] dark:border-[#2E2924]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#575149] dark:text-[#C8C1B6]">
                      주문 내역 ({totalCount}건)
                    </span>
                    {cart.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearCart}
                        className="text-[11px] text-[#8B4736] dark:text-[#E19885] hover:underline cursor-pointer"
                      >
                        비우기
                      </button>
                    )}
                  </div>

                  {cart.length === 0 ? (
                    <div className="py-6 px-3 text-center rounded-xl bg-[#FAF8F4] dark:bg-[#171512] border border-dashed border-[#DED7CB] dark:border-[#322D27]">
                      <p className="text-xs text-[#7B7368] dark:text-[#9E968B]">
                        아직 담은 메뉴가 없습니다. 왼쪽에서 메뉴를 선택해 담아보세요.
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                      {cart.map((item) => (
                        <div
                          key={item.cartId}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-[#171512] border border-[#EAE4DA] dark:border-[#2D2822]"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#6E675C] dark:text-[#A39C90] truncate">
                              {[
                                item.temp,
                                item.extraShot ? '샷 추가' : null,
                                item.syrupLabel,
                                item.grindOption,
                              ]
                                .filter(Boolean)
                                .join(' · ') || '기본 옵션'}
                            </div>
                            <div className="text-xs font-semibold tabular-nums text-[#8C6239] dark:text-[#D4A36A] mt-0.5">
                              {(item.unitPrice * item.quantity).toLocaleString()}원
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartId, -1)}
                              aria-label="수량 감소"
                              className="w-7 h-7 rounded-lg bg-white dark:bg-[#26221E] border border-[#E2DBD0] dark:border-[#363029] flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartId, 1)}
                              aria-label="수량 증가"
                              className="w-7 h-7 rounded-lg bg-white dark:bg-[#26221E] border border-[#E2DBD0] dark:border-[#363029] flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartId)}
                              aria-label="삭제"
                              className="w-7 h-7 rounded-lg text-[#8B4736] dark:text-[#E19885] hover:bg-[#F5E6E2] dark:hover:bg-[#35221E] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Pickup Info Inputs */}
                  <div className="space-y-2.5 pt-2 border-t border-[#EFEAE1] dark:border-[#2E2924]">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPickupType('takeout')}
                        className={`h-9 rounded-lg text-xs font-semibold border cursor-pointer ${
                          pickupType === 'takeout'
                            ? 'bg-[#1D1B18] text-white border-[#1D1B18] dark:bg-[#F2EFE9] dark:text-[#171512]'
                            : 'bg-[#FAF8F4] dark:bg-[#161411] border-[#DED7CB] dark:border-[#35302A]'
                        }`}
                      >
                        테이크아웃
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickupType('dinein')}
                        className={`h-9 rounded-lg text-xs font-semibold border cursor-pointer ${
                          pickupType === 'dinein'
                            ? 'bg-[#1D1B18] text-white border-[#1D1B18] dark:bg-[#F2EFE9] dark:text-[#171512]'
                            : 'bg-[#FAF8F4] dark:bg-[#161411] border-[#DED7CB] dark:border-[#35302A]'
                        }`}
                      >
                        매장 이용
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="성함 또는 닉네임 *"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (formError) setFormError('');
                        }}
                        className="h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-[#DED7CB] dark:border-[#35302A] text-xs focus:outline-2 focus:outline-[#1F5E46]"
                      />
                      <select
                        aria-label="방문 예정 시간"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-[#DED7CB] dark:border-[#35302A] text-xs focus:outline-2 focus:outline-[#1F5E46]"
                      >
                        <option value="바로 픽업 (약 10분 후)">바로 픽업 (약 10분 후)</option>
                        <option value="15분 후 픽업">15분 후 픽업</option>
                        <option value="30분 후 픽업">30분 후 픽업</option>
                      </select>
                    </div>

                    <input
                      type="text"
                      placeholder="요청 사항 (예: 얼음 적게, 컵홀더 2개)"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-[#DED7CB] dark:border-[#35302A] text-xs focus:outline-2 focus:outline-[#1F5E46]"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#EFEAE1] dark:border-[#2E2924]">
                  {formError && (
                    <p role="alert" className="text-xs font-medium text-[#B33A2B] dark:text-[#F08C7E]">
                      {formError}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-sm font-bold">
                    <span>총 주문 금액</span>
                    <span className="text-base tabular-nums text-[#8C6239] dark:text-[#D4A36A]">
                      {cartTotal.toLocaleString()}원
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-[#8C6239] hover:bg-[#74502D] dark:bg-[#C08B53] dark:hover:bg-[#D29D64] text-white dark:text-[#171512] text-sm font-bold transition-colors cursor-pointer"
                  >
                    주문 접수하기
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
