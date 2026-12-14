import fallbackImage from "../assets/hero.png";
import type { Product } from "../data/products";
import { ApiError, fetchApi } from "./api";

const PRODUCTS_URL = "/api/products";
const PAGE_SIZE = 50;

type ApiProduct = Omit<Product, "image" | "description"> & {
  image: string | null;
  description: string | null;
};

type ProductPage = {
  items: ApiProduct[];
  totalPages: number;
};

function normalizeProduct(product: ApiProduct): Product {
  return {
    ...product,
    image: product.image?.trim() || fallbackImage,
    description: product.description ?? undefined,
  };
}

function getProductPage(page: number, signal?: AbortSignal): Promise<ProductPage> {
  return fetchApi<ProductPage>(`${PRODUCTS_URL}?page=${page}&limit=${PAGE_SIZE}`, { signal });
}

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const firstPage = await getProductPage(1, signal);
  const products = firstPage.items.map(normalizeProduct);

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const nextPage = await getProductPage(page, signal);
    products.push(...nextPage.items.map(normalizeProduct));
  }

  return products;
}

export async function getProductById(
  id: number,
  signal?: AbortSignal,
): Promise<Product | undefined> {
  try {
    const product = await fetchApi<ApiProduct>(`${PRODUCTS_URL}/${id}`, { signal });
    return normalizeProduct(product);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}
