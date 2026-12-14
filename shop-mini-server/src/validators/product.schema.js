import { z } from "zod";

const MAX_INT = 2147483647;
const MAX_UNSIGNED_INT = 4294967295;

function integer(schema) {
  return z.preprocess(
    (value) => typeof value === "string" && /^-?\d+$/.test(value.trim())
      ? Number(value)
      : value,
    schema,
  );
}

export const productSchema = z.object({
  name: z.string().trim().min(2, "Tên sản phẩm tối thiểu 2 ký tự").max(200),
  price: integer(z.number().int().min(0, "Giá không được âm").max(MAX_UNSIGNED_INT)),
  stock: integer(z.number().int().min(0, "Tồn kho không được âm").max(MAX_UNSIGNED_INT)).default(0),
  categoryId: integer(
    z.number({ error: "Chưa chọn danh mục" }).int().positive("Chưa chọn danh mục").max(MAX_INT),
  ),
  image: z.string().trim().max(500).default(""),
  description: z.string().trim().max(2000).default(""),
});

export const productQuerySchema = z.object({
  keyword: z.string().trim().optional(),
  categoryId: integer(z.number().int().positive().max(MAX_INT)).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
  page: integer(z.number().int().min(1).max(MAX_INT)).default(1),
  limit: integer(z.number().int().min(1).max(50)).default(12),
});

export const idParamSchema = z.object({
  id: integer(
    z.number({ error: "id phải là số nguyên dương" }).int().positive("id phải là số nguyên dương").max(MAX_INT),
  ),
});
