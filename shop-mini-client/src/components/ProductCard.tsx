import { Link } from "react-router";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { add, items } = useCart();
  const outOfStock = product.stock === 0;
  const quantityInCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const reachedStockLimit = !outOfStock && quantityInCart >= product.stock;
  const detailPath = `/products/${product.id}`;

  return (
    <div className="product-card">
      <Link to={detailPath}>
        <img src={product.image} alt={product.name} />
      </Link>
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h3><Link to={detailPath}>{product.name}</Link></h3>
        <p className="product-price">{formatPrice(product.price)}</p>
        {outOfStock && <span className="badge-out">Hết hàng</span>}
        <button
          type="button"
          className="btn"
          disabled={outOfStock || reachedStockLimit}
          onClick={() => add(product)}
        >
          {reachedStockLimit ? "Đã đủ số lượng trong giỏ" : "Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}
