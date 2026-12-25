import { Plus, Check, Pill } from "lucide-react";
import { useCart } from "../../context/CartContext";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

export default function ProductCard({ product }) {
  const { addItem, items } = useCart();
  const inCart = items.find((item) => item.product_id === product.id);

  const isExpired =
    (product.total_stock === 0 || product.total_stock === undefined) &&
    product.expired_stock > 0;
  const isOutOfStock =
    (product.total_stock === 0 || product.total_stock === undefined) &&
    !isExpired;
  const isAvailable = product.total_stock > 0;

  return (
    <div
      onClick={() => isAvailable && addItem(product)}
      className={`group relative flex flex-col justify-between p-4 rounded-[20px] border transition-all duration-200 select-none min-h-[146px] ${
        !isAvailable
          ? "bg-[#F4F6F5] border-[#E6ECE9] opacity-70 cursor-not-allowed"
          : inCart
          ? "bg-[#F4FAF6] border-[#0F3D34] ring-2 ring-[#D6F865] shadow-[0_10px_24px_-12px_rgba(11,43,38,0.25)] cursor-pointer"
          : "bg-white border-[#E8ECEA] hover:border-[#0F3D34]/40 hover:shadow-[0_12px_26px_-14px_rgba(11,43,38,0.16)] hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
      }`}
    >
      {/* In-cart Quantity Badge */}
      {inCart && (
        <div className="absolute -top-2 -left-2 z-10 flex items-center justify-center min-w-[26px] h-[26px] px-1.5 bg-[#D6F865] text-[#0B2B26] text-xs font-extrabold rounded-full shadow-md border-2 border-[#0B2B26] animate-scale-in tabular-nums">
          {inCart.quantity}
        </div>
      )}

      {/* Top Badges */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          {product.category_name ? (
            <span
              className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full transition-colors ${
                inCart
                  ? "bg-[#0B2B26] text-[#D6F865]"
                  : "bg-[#F3F6F4] text-[#5B6E6A]"
              }`}
            >
              {product.category_name}
            </span>
          ) : (
            <span className="w-7 h-7 rounded-lg bg-[#F3F6F4] flex items-center justify-center">
              <Pill className="w-3.5 h-3.5 text-[#0F3D34]" />
            </span>
          )}

          {isAvailable && (
            <span className="text-[10px] font-bold text-[#15803D] bg-[#E7F8EE] px-2 py-0.5 rounded-full tabular-nums">
              متوفر: {product.total_stock}
            </span>
          )}
          {isExpired && (
            <span className="text-[10px] font-bold text-[#DC2626] bg-[#FEECEE] px-2 py-0.5 rounded-full">
              منتهي ({product.expired_stock})
            </span>
          )}
          {isOutOfStock && (
            <span className="text-[10px] font-bold text-[#6E7F7B] bg-[#E8ECEA] px-2 py-0.5 rounded-full">
              نفد المخزون
            </span>
          )}
        </div>

        <div>
          <h3 className="text-[14px] font-extrabold text-[#0B2B26] line-clamp-2 leading-snug">
            {product.name}
          </h3>
          {(product.active_ingredient_name || product.generic_name) && (
            <p className="text-[11px] text-[#6E7F7B] font-medium line-clamp-1 mt-0.5">
              {product.active_ingredient_name || product.generic_name}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Price & Action */}
      <div className="flex items-center justify-between pt-3 mt-2 border-t border-[#F1F4F2]">
        <span className="text-sm font-extrabold text-[#0F3D34] tabular-nums">
          {formatCurrency(product.sell_price || product.price)}
        </span>

        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            !isAvailable
              ? "bg-[#E8ECEA] text-[#8A9B97]"
              : inCart
              ? "bg-[#0B2B26] text-[#D6F865]"
              : "bg-[#F3F6F4] text-[#0B2B26] group-hover:bg-[#0B2B26] group-hover:text-[#D6F865]"
          }`}
        >
          {inCart ? (
            <Check className="w-4 h-4 stroke-[2.5]" />
          ) : (
            <Plus className="w-4 h-4 stroke-[2.5]" />
          )}
        </div>
      </div>
    </div>
  );
}
