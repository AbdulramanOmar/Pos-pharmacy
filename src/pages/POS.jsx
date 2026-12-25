import { useState, useRef } from "react";
import { useProducts } from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import { useCreateOrder } from "../hooks/useOrders";
import { useCart } from "../context/CartContext";
import { usePrintOrder, usePrintSettings } from "../hooks/usePrint";
import CategoryFilter from "../components/pos/CategoryFilter";
import ProductGrid from "../components/pos/ProductGrid";
import Cart from "../components/pos/Cart";
import Receipt from "../components/pos/Receipt";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import toast from "react-hot-toast";
import {
  Printer,
  Loader2,
  Search,
  X,
  ScanBarcode,
  ShoppingBag,
  Zap,
} from "lucide-react";

export default function POS() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const receiptRef = useRef();
  const searchInputRef = useRef();

  const { items, clearCart } = useCart();

  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  const { data: productsData, isLoading: productsLoading } = useProducts({
    category_id: selectedCategory || undefined,
    is_available: "true",
    limit: 100,
  });
  const allProducts = productsData?.data || [];

  const q = searchQuery.toLowerCase().trim();
  const products = q
    ? allProducts.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.barcode?.toLowerCase().includes(q) ||
          p.active_ingredient_name?.toLowerCase().includes(q) ||
          p.generic_name?.toLowerCase().includes(q) ||
          p.manufacturer?.toLowerCase().includes(q)
      )
    : allProducts;

  const createOrderMutation = useCreateOrder();
  const printOrderMutation = usePrintOrder();
  const { data: printSettingsData } = usePrintSettings();
  const printSettings = printSettingsData?.data || {};

  const handleCheckout = async (paymentMethod, paymentReference = null) => {
    if (items.length === 0) {
      toast.error("يرجى إضافة منتج واحد على الأقل");
      return;
    }

    try {
      const orderData = {
        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
        payment_method: paymentMethod,
        payment_reference: paymentReference,
        discount: 0,
        tax: 0,
      };

      const result = await createOrderMutation.mutateAsync(orderData);
      setLastOrder(result.data);
      setShowReceipt(true);
      clearCart();
      toast.success(result.message || "تم إنشاء الطلب بنجاح");

      if (printSettings.enabled && printSettings.autoPrint && result.data?.id) {
        silentPrint(result.data.id);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في إنشاء الطلب");
    }
  };

  const silentPrint = async (orderId) => {
    try {
      const result = await printOrderMutation.mutateAsync({ orderId });
      if (result.success) {
        toast.success("تمت الطباعة بنجاح", { duration: 2000 });
      } else {
        toast.error(result.message || "فشلت الطباعة الصامتة");
      }
    } catch (err) {
      console.error("[PRINT] Silent print failed:", err);
      toast.error("فشلت الطباعة الصامتة — يمكنك الطباعة يدوياً");
    }
  };

  const handlePrint = () => {
    if (printSettings.enabled && lastOrder?.id) {
      silentPrint(lastOrder.id);
    } else {
      window.print();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 lg:h-[calc(100vh-112px)]">
      {/* Products Pane */}
      <div className="flex-1 min-w-0 flex flex-col gap-4 overflow-hidden">
        {/* Search & Quick Counters */}
        <div className="pharmacy-card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0B2B26] flex items-center justify-center">
                <Search className="w-4 h-4 text-[#D6F865]" />
              </div>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="ابحث باسم الدواء، المادة الفعالة، الشركة، أو الباركود..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-12 pl-10 py-2.5 rounded-full bg-[#F6F8F7] border border-[#E6ECE9] text-sm font-medium text-[#0B2B26] placeholder:text-[#8A9B97] focus:bg-white focus:border-[#0F3D34] focus:ring-2 focus:ring-[#D6F865]/60 focus:outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    searchInputRef.current?.focus();
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#7F918D] hover:text-[#0B2B26] hover:bg-[#EEF2F0] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="hidden md:flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EEF6F2] text-[#0F3D34] border border-[#DCEAE3] text-xs font-bold tabular-nums">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{allProducts.length} صنف</span>
              </div>
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0B2B26] text-[#D6F865] text-xs font-bold tabular-nums">
                <Zap className="w-3.5 h-3.5" />
                <span>{categories.length} فئة</span>
              </div>
            </div>
          </div>

          {searchQuery && (
            <div className="mt-2.5 flex items-center gap-2 animate-fade-in">
              <ScanBarcode className="w-3.5 h-3.5 text-[#0F3D34]" />
              <span className="text-xs font-semibold text-[#5B6E6A]">
                {products.length > 0
                  ? `تم العثور على ${products.length} نتيجة`
                  : "لا توجد نتائج مطابقة"}
                {" — "}
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-[#0F3D34] underline font-bold cursor-pointer"
                >
                  مسح البحث
                </button>
              </span>
            </div>
          )}
        </div>

        {/* Category Filter */}
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={(cat) => {
            setSelectedCategory(cat);
            setSearchQuery("");
          }}
        />

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto pl-1 pb-2">
          <ProductGrid products={products} loading={productsLoading} />
        </div>
      </div>

      {/* Cart Pane */}
      <div className="w-full lg:w-[370px] xl:w-[400px] flex-shrink-0 pharmacy-card flex flex-col overflow-hidden">
        <Cart
          onCheckout={handleCheckout}
          loading={createOrderMutation.isPending}
        />
      </div>

      {/* Receipt Modal */}
      <Modal
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        title="الفاتورة"
        size="sm"
      >
        <div ref={receiptRef}>
          <Receipt order={lastOrder} />
        </div>
        <div className="flex gap-3 mt-4 no-print">
          <Button
            onClick={handlePrint}
            disabled={printOrderMutation.isPending}
            className="flex-1"
          >
            {printOrderMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            طباعة الفاتورة
          </Button>
          <Button
            variant="secondary"
            onClick={() => setShowReceipt(false)}
            className="flex-1"
          >
            إغلاق
          </Button>
        </div>
      </Modal>
    </div>
  );
}
