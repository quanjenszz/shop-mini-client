import { useContext } from "react";
import { CartContext } from "../context/cart-context";

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error("useCart phải được dùng bên trong <CartProvider>");
  }
  return cart;
}
