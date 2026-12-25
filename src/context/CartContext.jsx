import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";
import toast from "react-hot-toast";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = useCallback((product) => {
    // التحقق من توفر الصنف وصلاحيته بالمخزن
    if (product.total_stock !== undefined && product.total_stock <= 0) {
      if (product.expired_stock > 0) {
        toast.error(`عفواً، جميع كميات "${product.name}" بالمخزن منتهية الصلاحية ومحظورة من البيع!`);
      } else {
        toast.error(`عفواً، "${product.name}" غير متوفر بالمخزن حالياً!`);
      }
      return;
    }

    setItems((prev) => {
      const existing = prev.find((item) => item.product_id === product.id);
      if (existing) {
        if (product.total_stock !== undefined && existing.quantity >= product.total_stock) {
          toast.error(`الحد الأقصى المتوفر من "${product.name}" هو ${product.total_stock}`);
          return prev;
        }
        return prev.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: parseFloat(product.sell_price || product.price),
          quantity: 1,
          max_stock: product.total_stock,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.product_id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.product_id === productId) {
          if (item.max_stock !== undefined && quantity > item.max_stock) {
            toast.error(`الحد الأقصى المتوفر من "${item.name}" هو ${item.max_stock}`);
            return { ...item, quantity: item.max_stock };
          }
          return { ...item, quantity };
        }
        return item;
      }),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const rawSubtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const subtotal = Math.round(rawSubtotal * 100) / 100;
    return {
      subtotal,
      itemsCount: items.reduce((sum, item) => sum + item.quantity, 0),
      total: subtotal, // discount/tax applied at checkout
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
