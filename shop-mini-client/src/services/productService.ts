import type { Product } from "../data/products";

const DATA_URL = "/data/products.json";

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(DATA_URL, { signal });

  if (!response.ok) {
    throw new Error(`Không tải được danh sách sản phẩm (mã lỗi ${response.status}).`);
  }

  try {
    return await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("Dữ liệu sản phẩm không đúng định dạng.", { cause: error });
  }
}

export async function getProductById(
  id: number,
  signal?: AbortSignal,
): Promise<Product | undefined> {
  const products = await getProducts(signal);
  return products.find((product) => product.id === id);
}
