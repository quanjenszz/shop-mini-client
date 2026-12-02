import type { CartItem } from "../utils/cart";
import { calcTotal } from "../utils/cart";
import { formatPrice } from "../utils/format";

type Props = {
  items: CartItem[];
  onClear: () => void;
  onChangeQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
  onClose: () => void;
};

export default function CartPanel({
  items,
  onClear,
  onChangeQuantity,
  onRemove,
  onClose,
}: Props) {
  return (
    <aside className="cart-panel">
      <div className="cart-head">
        <h2>Giỏ hàng</h2>
        <div className="cart-actions">
          {items.length > 0 && (
            <button className="clear-cart-btn" onClick={onClear}>
              Xóa hết
            </button>
          )}
          <button className="icon-btn" onClick={onClose} aria-label="Đóng giỏ hàng">
            ✕
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty-cart">
          <p className="empty">Giỏ hàng đang trống.</p>
          <button className="continue-shopping-btn" onClick={onClose}>
            Tiếp tục mua sắm
          </button>
        </div>
      ) : (
        <ul className="cart-list">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="cart-item">
              <div>
                <strong>{product.name}</strong>
                <p>{formatPrice(product.price)}</p>
              </div>
              <div className="qty">
                <button onClick={() => onChangeQuantity(product.id, quantity - 1)}>−</button>
                <span>{quantity}</span>
                <button
                  onClick={() => onChangeQuantity(product.id, quantity + 1)}
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>
              <button className="link-btn" onClick={() => onRemove(product.id)}>
                Xóa
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="cart-total">
        <span>Tổng cộng</span>
        <strong>{formatPrice(calcTotal(items))}</strong>
      </div>
    </aside>
  );
}
