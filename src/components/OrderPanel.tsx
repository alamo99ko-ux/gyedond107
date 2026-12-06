import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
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

export type OrderTab = 'order' | 'sms';

interface OrderPanelProps {
  cart: CartItem[];
  preselectedItem: MenuItem | null;
  preselectedTemp: TempOption;
  activeTab: OrderTab;
  onTabChange: (tab: OrderTab) => void;
  onAddToCart: (item: CartItem) => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
  compact?: boolean;
  onCloseModal?: () => void;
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

export default function OrderPanel({
  cart,
  preselectedItem,
  preselectedTemp,
  activeTab,
  onTabChange,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  compact = false,
  onCloseModal,
}: OrderPanelProps) {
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

  const [customSmsText, setCustomSmsText] = useState<string | null>(null);
  const [copiedSms, setCopiedSms] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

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
    const chosenTemp = isBean
      ? undefined
      : activeMenu.temps.includes(temp)
      ? temp
      : activeMenu.defaultTemp;
    const chosenSyrup =
      activeMenu.allowSyrup && syrupObj.id !== 'none' ? syrupObj.label : undefined;
    const chosenGrind = isBean ? grindOption : undefined;
    const cartId = `${activeMenu.id}__${chosenTemp ?? 'bean'}__${
      extraShot ? 'shot' : 'noshot'
    }__${chosenSyrup ?? 'nosyrup'}__${chosenGrind ?? ''}`;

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
    setCustomSmsText(null);
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const generatedSmsMessage = useMemo(() => {
    const lines: string[] = ['[계동 107 주문]'];

    if (cart.length > 0) {
      cart.forEach((item) => {
        const opts = [
          item.temp,
          item.extraShot ? '샷추가' : null,
          item.syrupLabel,
          item.grindOption,
        ]
          .filter(Boolean)
          .join(', ');
        lines.push(
          `• ${item.name}${opts ? ` (${opts})` : ''} ${item.quantity}개 - ${(
            item.unitPrice * item.quantity
          ).toLocaleString()}원`
        );
      });
      lines.push(`합계: ${totalCount}개 / ${cartTotal.toLocaleString()}원`);
    } else {
      const chosenTemp = isBean ? '' : temp;
      const opts = [
        chosenTemp || null,
        activeMenu.allowExtraShot && extraShot ? '샷추가' : null,
        activeMenu.allowSyrup && syrupObj.id !== 'none' ? syrupObj.label : null,
        isBean ? grindOption : null,
      ]
        .filter(Boolean)
        .join(', ');
      lines.push(
        `• ${activeMenu.name}${opts ? ` (${opts})` : ''} ${qty}개 - ${(
          currentUnitPrice * qty
        ).toLocaleString()}원`
      );
    }

    lines.push(
      `수령: ${pickupType === 'takeout' ? '테이크아웃' : '매장 이용'} (${pickupTime})`
    );
    if (customerName.trim()) {
      lines.push(`주문자: ${customerName.trim()}`);
    }
    if (note.trim()) {
      lines.push(`요청: ${note.trim()}`);
    }
    return lines.join('\n');
  }, [
    cart,
    totalCount,
    cartTotal,
    isBean,
    temp,
    activeMenu,
    extraShot,
    syrupObj,
    grindOption,
    qty,
    currentUnitPrice,
    pickupType,
    pickupTime,
    customerName,
    note,
  ]);

  const effectiveSmsText = customSmsText ?? generatedSmsMessage;

  const smsHref = `sms:${CAFE_INFO.smsPhoneRaw}?body=${encodeURIComponent(
    effectiveSmsText
  )}`;

  const handleCopySms = async () => {
    try {
      await navigator.clipboard.writeText(effectiveSmsText);
      setCopiedSms(true);
      window.setTimeout(() => setCopiedSms(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(CAFE_INFO.smsPhone);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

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
    <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#E2DBD0] dark:border-[#2E2924] shadow-sm overflow-hidden flex flex-col">
      {/* Order Panel Header + Mode Tabs */}
      <div className="px-4 pt-3.5 pb-2.5 bg-[#FAF7F2] dark:bg-[#221F1B] border-b border-[#E6E0D6] dark:border-[#2E2924]">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <ShoppingBag className="w-4 h-4 text-[#8C6239] dark:text-[#D4A36A] shrink-0" />
            <h3 className="text-sm font-bold text-[#1D1B18] dark:text-[#F5F1EB] truncate">
              계동 107 주문창
            </h3>
          </div>
          <span className="text-[11px] font-semibold tabular-nums text-[#1F5E46] dark:text-[#6CC49E] shrink-0">
            담긴 메뉴 {totalCount}건
          </span>
        </div>

        {/* Interactive Tabs: 간편 주문창 | 휴대폰 문자 주문 */}
        <div
          role="tablist"
          aria-label="주문 방식 선택"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#ECE6DC] dark:bg-[#171512]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'order'}
            onClick={() => onTabChange('order')}
            className={`h-9 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'order'
                ? 'bg-white dark:bg-[#2F2A24] text-[#1D1B18] dark:text-white shadow-xs'
                : 'text-[#5C554B] dark:text-[#A9A195] hover:text-[#1D1B18] dark:hover:text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>간편 주문창</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sms'}
            onClick={() => onTabChange('sms')}
            className={`h-9 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'sms'
                ? 'bg-[#1F5E46] text-white dark:bg-[#2B7A5B]'
                : 'text-[#5C554B] dark:text-[#A9A195] hover:text-[#1D1B18] dark:hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
            <span>휴대폰 문자 즉시 주문</span>
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className={compact ? 'p-3.5 space-y-3.5' : 'p-4 space-y-4'}>
        {activeTab === 'sms' ? (
          /* Dedicated Mobile SMS Immediate Order Tab */
          <div className="space-y-3.5">
            <div className="p-3.5 rounded-xl bg-[#F4F0E8] dark:bg-[#25211C] border border-[#E2D9CB] dark:border-[#363028] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#645D53] dark:text-[#B5AEA2]">
                  문자 주문 접수 번호
                </div>
                <div className="text-base sm:text-lg font-bold tabular-nums tracking-tight text-[#1D1B18] dark:text-[#F5F1EB] flex items-center gap-1.5 mt-0.5">
                  <Phone className="w-4 h-4 text-[#1F5E46] dark:text-[#6CC49E] shrink-0" />
                  <span>{CAFE_INFO.smsPhone}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyPhone}
                className="h-9 px-3 rounded-lg bg-white dark:bg-[#191714] border border-[#DCD4C8] dark:border-[#3A342D] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#FAF7F2] dark:hover:bg-[#2D2822] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {copiedPhone ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1F5E46] dark:text-[#6CC49E]" />
                    <span>복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>번호 복사</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick inputs so SMS message includes name/pickup time */}
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="주문자 성함 (선택)"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setCustomSmsText(null);
                }}
                className="h-9 px-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#151310] border border-[#DED7CB] dark:border-[#35302A] text-xs focus:outline-2 focus:outline-[#1F5E46]"
              />
              <select
                aria-label="문자 주문 픽업 시간"
                value={pickupTime}
                onChange={(e) => {
                  setPickupTime(e.target.value);
                  setCustomSmsText(null);
                }}
                className="h-9 px-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#151310] border border-[#DED7CB] dark:border-[#35302A] text-xs focus:outline-2 focus:outline-[#1F5E46]"
              >
                <option value="바로 픽업 (약 10분 후)">바로 픽업 (10분)</option>
                <option value="15분 후 픽업">15분 후 픽업</option>
                <option value="30분 후 픽업">30분 후 픽업</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="sms-message-preview"
                  className="text-xs font-semibold text-[#575149] dark:text-[#C8C1B6]"
                >
                  준비된 문자 메시지 ({cart.length > 0 ? '장바구니 반영' : '선택 메뉴 반영'})
                </label>
                {customSmsText !== null && (
                  <button
                    type="button"
                    onClick={() => setCustomSmsText(null)}
                    className="text-[11px] text-[#8C6239] dark:text-[#D4A36A] hover:underline cursor-pointer"
                  >
                    자동 생성 복원
                  </button>
                )}
              </div>
              <textarea
                id="sms-message-preview"
                rows={6}
                value={effectiveSmsText}
                onChange={(e) => setCustomSmsText(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#151310] border border-[#DED7CB] dark:border-[#35302A] text-xs leading-relaxed text-[#1D1B18] dark:text-[#F2EFE9] focus:outline-2 focus:outline-[#1F5E46] resize-y"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href={smsHref}
                className="h-11 px-4 rounded-xl bg-[#1F5E46] hover:bg-[#194C38] dark:bg-[#2B7A5B] dark:hover:bg-[#23654B] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>휴대폰 문자 바로 보내기</span>
              </a>

              <button
                type="button"
                onClick={handleCopySms}
                className="h-11 px-4 rounded-xl border border-[#D7CFC2] dark:border-[#3A342D] hover:bg-[#F3EFE8] dark:hover:bg-[#27231E] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedSms ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1F5E46] dark:text-[#6CC49E]" />
                    <span>문자 내용 복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>문자 내용 복사하기</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-[11px] leading-relaxed text-[#6E675C] dark:text-[#A39C90]">
              스마트폰에서 &ldquo;휴대폰 문자 바로 보내기&rdquo;를 누르면 {CAFE_INFO.smsPhone} 번호와
              주문 내용이 문자 앱에 자동으로 입력됩니다.
            </p>
          </div>
        ) : completedOrder ? (
          /* Order Submitted Receipt */
          <div className="py-2 text-center space-y-4">
            <div className="w-11 h-11 mx-auto rounded-full bg-[#1F5E46]/15 text-[#1F5E46] dark:bg-[#2B7A5B]/25 dark:text-[#6CC49E] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#1F5E46] dark:text-[#6CC49E]">
                주문서 접수 완료
              </p>
              <h4 className="font-serif-kr text-lg font-bold mt-0.5">
                주문번호 #{completedOrder.orderNumber}
              </h4>
              <p className="text-xs text-[#645D53] dark:text-[#B5AEA2] mt-1">
                {completedOrder.customerName}님 ·{' '}
                {completedOrder.pickupType === 'takeout' ? '테이크아웃' : '매장 이용'} ·{' '}
                {completedOrder.pickupTime}
              </p>
            </div>

            <div className="text-left p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-[#E6E0D6] dark:border-[#2E2924] space-y-2">
              {completedOrder.items.map((item) => (
                <div
                  key={item.cartId}
                  className="flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-semibold">
                      {item.name} × {item.quantity}
                    </span>
                    <div className="text-[11px] text-[#6E675C] dark:text-[#A39C90]">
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
                <p className="text-[11px] text-[#6E675C] dark:text-[#A39C90] pt-1.5 border-t border-[#EAE4DA] dark:border-[#2C2722]">
                  요청: {completedOrder.note}
                </p>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-[#E6E0D6] dark:border-[#2E2924] text-xs font-bold">
                <span>결제 예정 금액</span>
                <span className="tabular-nums text-[#8C6239] dark:text-[#D4A36A]">
                  {completedOrder.totalAmount.toLocaleString()}원
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleResetAfterOrder}
                className="flex-1 h-10 rounded-xl border border-[#D8D0C3] dark:border-[#3A342D] text-xs font-semibold hover:bg-[#EFEAE1] dark:hover:bg-[#2A2520] cursor-pointer"
              >
                새 주문하기
              </button>
              {onCloseModal && (
                <button
                  type="button"
                  onClick={() => {
                    handleResetAfterOrder();
                    onCloseModal();
                  }}
                  className="flex-1 h-10 rounded-xl bg-[#1F5E46] hover:bg-[#194C38] text-white text-xs font-semibold cursor-pointer"
                >
                  닫기
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Standard Interactive Order Window */
          <div className="space-y-4">
            {/* Quick Drink/Bean Option Builder */}
            <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-[#EAE4DA] dark:border-[#2C2722] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`menu-select-${compact ? 'side' : 'modal'}`}
                  className="text-xs font-semibold text-[#575149] dark:text-[#C8C1B6]"
                >
                  메뉴 · 옵션 선택
                </label>
                <span className="text-xs font-bold tabular-nums text-[#8C6239] dark:text-[#D4A36A]">
                  {currentUnitPrice.toLocaleString()}원
                </span>
              </div>

              <select
                id={`menu-select-${compact ? 'side' : 'modal'}`}
                value={selectedItemId}
                onChange={(e) => handleSelectMenuChange(e.target.value)}
                className="w-full h-10 px-2.5 rounded-lg bg-white dark:bg-[#211E1A] border border-[#DED7CB] dark:border-[#35302A] text-xs font-semibold focus:outline-2 focus:outline-[#1F5E46]"
              >
                {MENU_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.price.toLocaleString()}원)
                  </option>
                ))}
              </select>

              {!isBean ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {activeMenu.temps.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTemp(t)}
                      className={`h-9 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        temp === t
                          ? t === 'ICE'
                            ? 'bg-[#205B7A] border-[#205B7A] text-white'
                            : 'bg-[#8C452D] border-[#8C452D] text-white'
                          : 'bg-white dark:bg-[#211E1A] border-[#DED7CB] dark:border-[#35302A] text-[#575149] dark:text-[#C8C1B6]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              ) : (
                <select
                  aria-label="원두 분쇄 선택"
                  value={grindOption}
                  onChange={(e) => setGrindOption(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-[#211E1A] border border-[#DED7CB] dark:border-[#35302A] text-xs"
                >
                  {activeMenu.grindOptions?.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {(activeMenu.allowExtraShot || activeMenu.allowSyrup) && (
                <div className="grid grid-cols-2 gap-1.5">
                  {activeMenu.allowExtraShot && (
                    <button
                      type="button"
                      onClick={() => setExtraShot((prev) => !prev)}
                      className={`h-9 px-2 rounded-lg text-[11px] font-semibold border flex items-center justify-between cursor-pointer ${
                        extraShot
                          ? 'bg-[#1F5E46]/12 border-[#1F5E46] text-[#1F5E46] dark:bg-[#2B7A5B]/20 dark:border-[#49A581] dark:text-[#86D5B4]'
                          : 'bg-white dark:bg-[#211E1A] border-[#DED7CB] dark:border-[#35302A]'
                      }`}
                    >
                      <span>샷 추가</span>
                      <span className="tabular-nums">+500</span>
                    </button>
                  )}

                  {activeMenu.allowSyrup && (
                    <select
                      aria-label="시럽 선택"
                      value={syrupId}
                      onChange={(e) => setSyrupId(e.target.value)}
                      className="h-9 px-2 rounded-lg bg-white dark:bg-[#211E1A] border border-[#DED7CB] dark:border-[#35302A] text-[11px] font-medium"
                    >
                      {SYRUP_OPTIONS.map((syrup) => (
                        <option key={syrup.id} value={syrup.id}>
                          {syrup.label} {syrup.price > 0 ? `+${syrup.price}` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <div className="flex items-center gap-1 rounded-lg bg-white dark:bg-[#211E1A] border border-[#DED7CB] dark:border-[#35302A] p-0.5">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="수량 감소"
                    className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-[#EFEAE1] dark:hover:bg-[#2C2823] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="수량 증가"
                    className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-[#EFEAE1] dark:hover:bg-[#2C2823] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddConfigured}
                  className="flex-1 h-9 px-3 rounded-lg bg-[#1F5E46] hover:bg-[#194C38] dark:bg-[#2B7A5B] dark:hover:bg-[#23654B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>주문 목록에 담기</span>
                </button>
              </div>
            </div>

            {/* Cart Items & Pickup Form */}
            <form onSubmit={handleSubmitOrder} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#575149] dark:text-[#C8C1B6]">
                  담은 메뉴 ({totalCount})
                </span>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-[11px] text-[#8B4736] dark:text-[#E19885] hover:underline cursor-pointer"
                  >
                    전체 비우기
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="py-4 px-3 text-center rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-dashed border-[#DED7CB] dark:border-[#322D27]">
                  <p className="text-xs text-[#7B7368] dark:text-[#9E968B]">
                    왼쪽 메뉴판에서 <strong>+ 담기</strong>를 누르거나 위에서 메뉴를 담아보세요.
                  </p>
                </div>
              ) : (
                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-0.5">
                  {cart.map((item) => (
                    <div
                      key={item.cartId}
                      className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF8F4] dark:bg-[#161411] border border-[#EAE4DA] dark:border-[#2C2722]"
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
                            .join(' · ') || '기본'}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-xs font-semibold tabular-nums text-[#8C6239] dark:text-[#D4A36A] mr-1">
                          {(item.unitPrice * item.quantity).toLocaleString()}원
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartId, -1)}
                          aria-label="수량 감소"
                          className="w-6 h-6 rounded-md bg-white dark:bg-[#24201B] border border-[#E2DBD0] dark:border-[#363029] flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-4 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartId, 1)}
                          aria-label="수량 증가"
                          className="w-6 h-6 rounded-md bg-white dark:bg-[#24201B] border border-[#E2DBD0] dark:border-[#363029] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartId)}
                          aria-label="삭제"
                          className="w-6 h-6 rounded-md text-[#8B4736] dark:text-[#E19885] hover:bg-[#F5E6E2] dark:hover:bg-[#35221E] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-[#EFEAE1] dark:border-[#2E2924]">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPickupType('takeout')}
                    className={`h-8 rounded-lg text-xs font-semibold border cursor-pointer ${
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
                    className={`h-8 rounded-lg text-xs font-semibold border cursor-pointer ${
                      pickupType === 'dinein'
                        ? 'bg-[#1D1B18] text-white border-[#1D1B18] dark:bg-[#F2EFE9] dark:text-[#171512]'
                        : 'bg-[#FAF8F4] dark:bg-[#161411] border-[#DED7CB] dark:border-[#35302A]'
                    }`}
                  >
                    매장 이용
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="성함/닉네임 *"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    className="h-9 px-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#161411] border border-[#DED7CB] dark:border-[#35302A] text-xs focus:outline-2 focus:outline-[#1F5E46]"
                  />
                  <select
                    aria-label="방문 예정 시간"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="h-9 px-2 px-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#161411] border border-[#DED7CB] dark:border-[#35302A] text-xs focus:outline-2 focus:outline-[#1F5E46]"
                  >
                    <option value="바로 픽업 (약 10분 후)">바로 픽업 (10분)</option>
                    <option value="15분 후 픽업">15분 후 픽업</option>
                    <option value="30분 후 픽업">30분 후 픽업</option>
                  </select>
                </div>

                <input
                  type="text"
                  placeholder="요청 사항 (예: 얼음 적게, 캐리어)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#161411] border border-[#DED7CB] dark:border-[#35302A] text-xs focus:outline-2 focus:outline-[#1F5E46]"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#B33A2B] dark:text-[#F08C7E]"
                >
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-between pt-1 text-sm font-bold">
                <span>총 주문 금액</span>
                <span className="tabular-nums text-[#8C6239] dark:text-[#D4A36A]">
                  {cartTotal.toLocaleString()}원
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="submit"
                  className="h-10 rounded-xl bg-[#8C6239] hover:bg-[#74502D] dark:bg-[#C08B53] dark:hover:bg-[#D29D64] text-white dark:text-[#171512] text-xs font-bold transition-colors cursor-pointer"
                >
                  주문 접수하기
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange('sms')}
                  className="h-10 rounded-xl border border-[#1F5E46] text-[#1F5E46] dark:border-[#49A581] dark:text-[#7CD0AE] hover:bg-[#1F5E46]/8 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>문자로 즉시 주문</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
