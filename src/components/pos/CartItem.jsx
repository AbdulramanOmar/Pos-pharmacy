import { Minus, Plus, X } from "lucide-react";
import { useCart } from "../../context/CartContext";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

export default function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex items-center gap-3 p-3 bg-[#F6F8F7] border border-[#E8ECEA] rounded-2xl group hover:border-[#D0DAD6] transition-colors">
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-extrabold text-[#0B2B26] truncate">
          {item.name}
        </h4>
        <p className="text-[11px] text-[#6E7F7B] mt-0.5 tabular-nums">
          {formatCurrency(item.price)} × {item.quantity}
        </p>
      </div>

      <div className="flex items-center gap-1 bg-white rounded-full border border-[#E4ECE8] p-0.5">
        <button
          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
          className="w-6 h-6 flex items-center justify-center text-[#5B6E6A] hover:text-[#0B2B26] hover:bg-[#F3F6F4] rounded-full transition-colors cursor-pointer"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="w-6 text-center text-xs font-extrabold text-[#0B2B26] tabular-nums">
          {item.quantity}
        </span>
        <button
          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
          className="w-6 h-6 flex items-center justify-center text-[#5B6E6A] hover:text-[#0B2B26] hover:bg-[#F3F6F4] rounded-full transition-colors cursor-pointer"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-xs font-extrabold text-[#0F3D34] min-w-[58px] text-left tabular-nums">
          {formatCurrency(item.price * item.quantity)}
        </span>
        <button
          onClick={() => removeItem(item.product_id)}
          className="p-1 text-[#8A9B97] hover:text-red-500 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
