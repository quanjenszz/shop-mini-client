import { fetchApi } from "./api";

type OrderItemInput = {
  productId: number;
  quantity: number;
};

type OrderInput = {
  customerName: string;
  phone: string;
  address: string;
  items: OrderItemInput[];
};

export type CreatedOrder = {
  id: number;
  total: number;
  status: string;
  items: Array<OrderItemInput & { name: string; unitPrice: number }>;
};

let orderPending = false;

export async function createOrder(order: OrderInput): Promise<CreatedOrder> {
  if (orderPending) {
    throw new Error("Đơn hàng đang được gửi. Vui lòng chờ.");
  }

  orderPending = true;
  try {
    return await fetchApi<CreatedOrder>("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
  } finally {
    orderPending = false;
  }
}
