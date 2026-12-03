import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

export default function CartPage() {
  const { items, total, changeQuantity, remove } = useCart();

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
                      aria-label={`Giảm số lượng ${product.name}`}
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={() => changeQuantity(product.id, quantity + 1)}
                      disabled={quantity >= product.stock}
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
        <button type="button" className="btn" disabled>
          Đặt hàng (buổi 7)
        </button>
      </div>
    </div>
  );
}
