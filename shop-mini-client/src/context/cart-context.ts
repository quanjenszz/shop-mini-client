import { createContext } from "react";
import type { Product } from "../data/products";
import type { CartItem } from "../utils/cart";

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (product: Product, quantity?: number) => void;
  changeQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  removePurchasedItems: (submitted: CartItem[]) => void;
  clear: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);
