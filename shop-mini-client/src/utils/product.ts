import type { Product } from "../data/products";

export type SortOrder = "asc" | "desc";

export type ProductFilter = {
  keyword?: string;
  category?: string;
  maxPrice?: number;
  sort?: SortOrder;
  inStockOnly?: boolean;
};

export function getCategories(products: Product[]): string[] {
  return [...new Set(products.map((product) => product.category))];
}

export function filterProducts(
  products: Product[],
  filter: ProductFilter = {},
): Product[] {
  const { keyword = "", category, maxPrice, sort, inStockOnly = false } = filter;
  const normalizedKeyword = keyword.trim().toLowerCase();

  const result = products.filter((product) => {
    const matchesKeyword = product.name.toLowerCase().includes(normalizedKeyword);
    const matchesCategory = !category || product.category === category;
    const matchesPrice = maxPrice === undefined || product.price <= maxPrice;
    const matchesStock = !inStockOnly || product.stock > 0;

    return matchesKeyword && matchesCategory && matchesPrice && matchesStock;
  });

  if (sort === "asc") {
    return [...result].sort((a, b) => a.price - b.price);
  }

  if (sort === "desc") {
    return [...result].sort((a, b) => b.price - a.price);
  }

  return result;
}

export function searchByPriceRange(
  products: Product[],
  min: number,
  max: number,
): Product[] {
  return products.filter((product) => product.price >= min && product.price <= max);
}

export function groupByCategory(products: Product[]): Record<string, number> {
  return products.reduce<Record<string, number>>((counts, product) => {
    counts[product.category] = (counts[product.category] ?? 0) + 1;
    return counts;
  }, {});
}
