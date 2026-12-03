import { useEffect, useState } from "react";
import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import ProductList from "../components/ProductList";
import SearchBar from "../components/SearchBar";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { filterProducts, getCategories } from "../utils/product";
import type { SortOrder } from "../utils/product";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getProducts(signal)
      .then((data) => {
        if (!signal.aborted) setProducts(data);
      })
      .catch((loadError: unknown) => {
        if (!signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : "Không tải được danh sách sản phẩm.");
        }
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  if (loading) return <p className="container status" role="status">Đang tải sản phẩm...</p>;
  if (error) return <p className="container status error" role="alert">{error}</p>;

  const categories = getCategories(products);
  const visibleProducts = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
    inStockOnly,
  });

  return (
    <>
      <Banner />
      <CategoryList categories={categories} />
      <SearchBar
        keyword={keyword}
        category={category}
        sort={sort}
        inStockOnly={inStockOnly}
        categories={categories}
        onKeywordChange={setKeyword}
        onCategoryChange={setCategory}
        onSortChange={setSort}
        onInStockOnlyChange={setInStockOnly}
      />
      <ProductList title="Sản phẩm" items={visibleProducts} />
    </>
  );
}
