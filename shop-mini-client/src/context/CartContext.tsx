import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "../data/products";
import { addToCart, calcTotal, countItems, removeFromCart, updateQuantity } from "../utils/cart";
import type { CartItem } from "../utils/cart";
import { CartContext } from "./cart-context";

const STORAGE_KEY = "shopmini-cart";

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const { product, quantity } = value as Partial<CartItem>;

  return (
    !!product &&
    typeof product === "object" &&
    Number.isSafeInteger(product.id) &&
    typeof product.name === "string" &&
    typeof product.category === "string" &&
    typeof product.image === "string" &&
    Number.isFinite(product.price) &&
    Number.isSafeInteger(product.stock) &&
    typeof quantity === "number" &&
    Number.isSafeInteger(quantity) &&
    quantity > 0 &&
    quantity <= product.stock
  );
}

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Giỏ hàng vẫn dùng được trong phiên này nếu trình duyệt chặn lưu trữ.
    }
  }, [items]);

  function add(product: Product, quantity = 1) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;

    setItems((previous) => {
      const alreadyInCart = previous.find((item) => item.product.id === product.id)?.quantity ?? 0;
      const amount = Math.min(quantity, product.stock - alreadyInCart);
      return amount > 0 ? addToCart(previous, product, amount) : previous;
    });
  }

  function changeQuantity(productId: number, quantity: number) {
    if (!Number.isSafeInteger(quantity)) return;

    setItems((previous) => {
      const item = previous.find(({ product }) => product.id === productId);
      if (!item) return previous;
      return updateQuantity(previous, productId, Math.min(quantity, item.product.stock));
    });
  }

  function removePurchasedItems(submitted: CartItem[]) {
    const purchasedQuantities = new Map(
      submitted.map(({ product, quantity }) => [product.id, quantity]),
    );

    setItems((previous) => previous.flatMap((item) => {
      const purchased = purchasedQuantities.get(item.product.id);
      if (purchased === undefined) return [item];
      const remaining = item.quantity - purchased;
      return remaining > 0 ? [{ ...item, quantity: remaining }] : [];
    }));
  }

  return (
    <CartContext value={{
      items,
      count: countItems(items),
      total: calcTotal(items),
      add,
      changeQuantity,
      remove: (productId) => setItems((previous) => removeFromCart(previous, productId)),
      removePurchasedItems,
      clear: () => setItems([]),
    }}>
      {children}
    </CartContext>
  );
}
