import { z } from "zod";

const numericInput = z.union([z.number(), z.string().trim().min(1)]);
const orderItemSchema = z.object({
  productId: numericInput.pipe(z.coerce.number().int().positive().max(2147483647)),
  quantity: numericInput.pipe(
    z.coerce.number().int().min(1, "Số lượng tối thiểu là 1").max(99),
  ),
});

export const orderSchema = z.object({
  customerName: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự").max(100),
  phone: z.string().trim().regex(/^0\d{9}$/, "Số điện thoại gồm 10 số, bắt đầu bằng 0"),
  address: z.string().trim().min(5, "Địa chỉ quá ngắn").max(255),
  items: z.array(orderItemSchema).min(1, "Giỏ hàng đang trống"),
});
