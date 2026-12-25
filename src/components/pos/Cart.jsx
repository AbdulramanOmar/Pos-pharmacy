import { useState } from "react";
import { ShoppingCart, Trash2, Banknote, Smartphone } from "lucide-react";
import { useCart } from "../../context/CartContext";
import CartItem from "./CartItem";
import EmptyState from "../ui/EmptyState";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Input from "../ui/Input";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

export default function Cart({ onCheckout, loading }) {
  const { items, clearCart, subtotal, itemsCount } = useCart();
  const [showBankakModal, setShowBankakModal] = useState(false);
  const [bankakRef, setBankakRef] = useState("");

  const handleBankakSubmit = (e) => {
    e.preventDefault();
    if (!bankakRef || bankakRef.length < 4) return;
    onCheckout("bankak", bankakRef);
    setShowBankakModal(false);
    setBankakRef("");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#EEF2F0]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0B2B26] text-[#D6F865] flex items-center justify-center">
            <ShoppingCart className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm text-[#0B2B26]">سلة المبيعات</h2>
            <p className="text-[11px] text-[#6E7F7B]">
              {itemsCount > 0 ? `${itemsCount} صنف محدد` : "اختر الأدوية لإضافتها"}
            </p>
          </div>
        </div>
        {items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1 px-2.5 py-1.5 rounded-full hover:bg-red-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            مسح
          </button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="السلة فارغة"
            description="اضغط على أي دواء من القائمة لإضافته إلى الفاتورة"
          />
        ) : (
          items.map((item) => <CartItem key={item.product_id} item={item} />)
        )}
      </div>

      {/* Summary & Checkout */}
      {items.length > 0 && (
        <div className="p-4 m-3 mt-0 rounded-[18px] hero-kpi-card space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[#9EB6B1]">
              <span>المجموع الفرعي</span>
              <span className="tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-base font-extrabold text-white pt-2 border-t border-white/10">
              <span>الإجمالي</span>
              <span className="text-[#D6F865] text-lg tabular-nums">
                {formatCurrency(subtotal)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="lime"
              onClick={() => onCheckout("cash")}
              loading={loading}
              className="flex-1"
              size="lg"
            >
              <Banknote className="w-4 h-4" />
              نقداً
            </Button>
            <Button
              onClick={() => setShowBankakModal(true)}
              loading={loading}
              className="flex-1 bg-white/15 hover:bg-white/25 text-white border border-white/20"
              size="lg"
            >
              <Smartphone className="w-4 h-4 text-[#D6F865]" />
              بنكك
            </Button>
          </div>
        </div>
      )}

      {/* Bankak Modal */}
      <Modal
        isOpen={showBankakModal}
        onClose={() => setShowBankakModal(false)}
        title="الدفع عبر بنكك"
        size="sm"
      >
        <form onSubmit={handleBankakSubmit} className="space-y-4">
          <Input
            id="bankak-ref"
            label="آخر 4 أرقام من عملية التحويل"
            placeholder="مثال: 1234"
            maxLength={4}
            value={bankakRef}
            onChange={(e) => setBankakRef(e.target.value.replace(/\D/g, ""))}
            required
            autoFocus
            dir="ltr"
            className="text-center tracking-widest text-lg font-bold"
          />
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1" disabled={bankakRef.length < 4}>
              تأكيد الدفع
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setShowBankakModal(false)}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
