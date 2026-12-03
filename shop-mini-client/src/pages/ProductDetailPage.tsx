import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";
import { getProductById } from "../services/productService";
import { formatPrice } from "../utils/format";

type ProductLoadState =
  | { status: "loading" | "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; product: Product };

function ProductNotFound() {
  return (
    <div className="container status">
      <h1>Không tìm thấy sản phẩm</h1>
      <Link to="/">← Về trang chủ</Link>
    </div>
  );
}

function ProductDetail({ id }: { id: number }) {
  const navigate = useNavigate();
  const { add, items } = useCart();
  const [state, setState] = useState<ProductLoadState>({ status: "loading" });
  const [quantity, setQuantity] = useState("1");

  useEffect(() => {
    const controller = new AbortController();

    getProductById(id, controller.signal)
      .then((product) => {
        if (!controller.signal.aborted) {
          setState(product ? { status: "ready", product } : { status: "missing" });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          const message = error instanceof Error ? error.message : "Không tải được sản phẩm.";
          setState({ status: "error", message });
        }
      });

    return () => controller.abort();
  }, [id]);

  if (state.status === "loading") {
    return <p className="container status" role="status">Đang tải sản phẩm...</p>;
  }

  if (state.status === "error") {
    return (
      <div className="container status">
        <p className="error" role="alert">{state.message}</p>
        <Link to="/">← Về trang chủ</Link>
      </div>
    );
  }

  if (state.status !== "ready") return <ProductNotFound />;

  const { product } = state;
  const quantityInCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const availableStock = Math.max(0, product.stock - quantityInCart);
  const selectedQuantity = Number(quantity);
  const canBuy =
    Number.isInteger(selectedQuantity) && selectedQuantity >= 1 && selectedQuantity <= availableStock;

  return (
    <div className="container detail">
      <img src={product.image} alt={product.name} />
      <div className="detail-info">
        <span className="product-category">{product.category}</span>
        <h1>{product.name}</h1>
        <p className="product-price detail-price">{formatPrice(product.price)}</p>
        {product.description && <p>{product.description}</p>}
        <p>Còn lại: {product.stock} sản phẩm</p>
        {product.stock === 0 && <span className="badge-out">Hết hàng</span>}
        {product.stock > 0 && availableStock === 0 && (
          <p>Bạn đã thêm hết số lượng còn hàng vào giỏ.</p>
        )}
        {availableStock > 0 && (
          <form
            className="detail-actions"
            onSubmit={(event) => {
              event.preventDefault();
              if (!canBuy) return;
              add(product, selectedQuantity);
              navigate("/cart");
            }}
          >
            <label htmlFor="product-quantity">Số lượng</label>
            <input
              id="product-quantity"
              type="number"
              min={1}
              max={availableStock}
              step={1}
              required
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
            <button className="btn" type="submit" disabled={!canBuy}>
              Mua ngay
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const productId = Number(id);
  if (!id || !/^\d+$/.test(id) || !Number.isSafeInteger(productId) || productId <= 0) {
    return <ProductNotFound />;
  }

  return <ProductDetail key={productId} id={productId} />;
}
