import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { ApiError } from "../services/api";
import { createOrder } from "../services/orderService";
import type { CreatedOrder } from "../services/orderService";
import { formatPrice } from "../utils/format";

const fieldNames = new Map([
  ["customerName", "Họ và tên"],
  ["phone", "Số điện thoại"],
  ["address", "Địa chỉ giao hàng"],
  ["items", "Giỏ hàng"],
]);

type CheckoutError = {
  message: string;
  details: string[];
};

export default function CartPage() {
  const { items, total, changeQuantity, remove, removePurchasedItems } = useCart();
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<CheckoutError>();
  const [order, setOrder] = useState<CreatedOrder>();

  async function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || items.length === 0) return;

    const form = new FormData(event.currentTarget);
    const submittedItems = items;
    submitting.current = true;
    setPending(true);
    setError(undefined);

    try {
      const created = await createOrder({
        customerName: String(form.get("customerName") ?? "").trim(),
        phone: String(form.get("phone") ?? "").trim(),
        address: String(form.get("address") ?? "").trim(),
        items: submittedItems.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
      });
      removePurchasedItems(submittedItems);
      setOrder(created);
    } catch (failure) {
      const details = failure instanceof ApiError
        ? failure.issues.map(({ field, message }) => {
            const label = fieldNames.get(field)
              ?? (field.startsWith("items.") ? "Giỏ hàng" : undefined);
            return label ? `${label}: ${message}` : message;
          })
        : [];

      setError({
        message: failure instanceof Error ? failure.message : "Không thể đặt hàng. Vui lòng thử lại.",
        details: [...new Set(details)],
      });
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  if (order) {
    return (
      <div className="container status">
        <div className="checkout-success" role="status">
          <h1>Đặt hàng thành công</h1>
          <p>Mã đơn hàng: <strong>#{order.id}</strong></p>
          <p>Tổng tiền: <strong>{formatPrice(order.total)}</strong></p>
        </div>
        {items.length > 0 && (
          <button className="btn" type="button" onClick={() => setOrder(undefined)}>
            Xem giỏ hàng
          </button>
        )}
        <Link to="/">← Tiếp tục mua sắm</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container status">
        <h1>Giỏ hàng</h1>
        <p>Giỏ hàng đang trống.</p>
        <Link to="/">← Tiếp tục mua sắm</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 id="cart-title" className="section-title">Giỏ hàng</h1>
      <div className="cart-table-wrap">
        <table className="cart-table" aria-labelledby="cart-title">
          <thead>
            <tr>
              <th scope="col">Sản phẩm</th>
              <th scope="col">Đơn giá</th>
              <th scope="col">Số lượng</th>
              <th scope="col">Thành tiền</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {items.map(({ product, quantity }) => (
              <tr key={product.id}>
                <th scope="row">
                  <Link to={`/products/${product.id}`}>{product.name}</Link>
                </th>
                <td>{formatPrice(product.price)}</td>
                <td>
                  <div className="qty">
                    <button
                      type="button"
                      onClick={() => changeQuantity(product.id, quantity - 1)}
                      disabled={pending}
                      aria-label={`Giảm số lượng ${product.name}`}
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={() => changeQuantity(product.id, quantity + 1)}
                      disabled={pending || quantity >= product.stock}
                      aria-label={`Tăng số lượng ${product.name}`}
                    >
                      +
                    </button>
                  </div>
                </td>
                <td>{formatPrice(product.price * quantity)}</td>
                <td>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => remove(product.id)}
                    disabled={pending}
                    aria-label={`Xóa ${product.name} khỏi giỏ`}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cart-summary">
        <p>Tổng cộng: <strong>{formatPrice(total)}</strong></p>
      </div>
      <section className="checkout" aria-labelledby="checkout-title">
        <h2 id="checkout-title">Thông tin giao hàng</h2>
        <form onSubmit={handleCheckout} aria-busy={pending}>
          <fieldset disabled={pending}>
            <label>
              Họ và tên
              <input
                name="customerName"
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
              />
            </label>
            <label>
              Số điện thoại
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                pattern="0[0-9]{9}"
                title="Số điện thoại gồm 10 chữ số, bắt đầu bằng 0"
                required
              />
            </label>
            <label>
              Địa chỉ giao hàng
              <textarea
                name="address"
                autoComplete="street-address"
                minLength={5}
                maxLength={255}
                required
              />
            </label>
            <button type="submit" className="btn">
              {pending ? "Đang đặt hàng…" : "Đặt hàng"}
            </button>
          </fieldset>
          {error && (
            <div className="checkout-error" role="alert">
              <p>{error.message}</p>
              {error.details.length > 0 && (
                <ul>
                  {error.details.map((detail) => <li key={detail}>{detail}</li>)}
                </ul>
              )}
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
