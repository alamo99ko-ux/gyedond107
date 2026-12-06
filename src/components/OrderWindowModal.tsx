import { useEffect } from 'react';
import { X } from 'lucide-react';
import { MenuItem, TempOption } from '../data/cafeData';
import OrderPanel, { CartItem, OrderTab } from './OrderPanel';

interface OrderWindowModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  preselectedItem: MenuItem | null;
  preselectedTemp: TempOption;
  activeTab: OrderTab;
  onTabChange: (tab: OrderTab) => void;
  onAddToCart: (item: CartItem) => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
}

export default function OrderWindowModal({
  isOpen,
  onClose,
  cart,
  preselectedItem,
  preselectedTemp,
  activeTab,
  onTabChange,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: OrderWindowModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="계동 107 간편 주문창"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="주문창 닫기"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg flex items-center justify-center bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 text-[#575149] dark:text-[#D5CEC3] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <OrderPanel
          cart={cart}
          preselectedItem={preselectedItem}
          preselectedTemp={preselectedTemp}
          activeTab={activeTab}
          onTabChange={onTabChange}
          onAddToCart={onAddToCart}
          onUpdateQty={onUpdateQty}
          onRemoveItem={onRemoveItem}
          onClearCart={onClearCart}
          onCloseModal={onClose}
        />
      </div>
    </div>
  );
}
