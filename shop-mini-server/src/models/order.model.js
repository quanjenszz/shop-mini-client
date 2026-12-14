import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

const MAX_ORDER_TOTAL = 4294967295;

export async function create({ customerName, phone, address, items, userId = null }) {
  const quantities = new Map();
  for (const { productId, quantity } of items) {
    const combinedQuantity = (quantities.get(productId) ?? 0) + quantity;
    if (combinedQuantity > 99) {
      throw new HttpError(400, `Sản phẩm #${productId} có số lượng vượt quá 99`);
    }
    quantities.set(productId, combinedQuantity);
  }

  // Khóa các sản phẩm theo cùng thứ tự cho mọi đơn hàng.
  const sortedItems = [...quantities].sort(([leftId], [rightId]) => leftId - rightId);
  const conn = await pool.getConnection();
  let canRelease = true;

  try {
    await conn.beginTransaction();

    let total = 0;
    const lines = [];
    for (const [productId, quantity] of sortedItems) {
      const [[product]] = await conn.execute(
        "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        [productId],
      );

      if (!product) throw new HttpError(400, `Sản phẩm #${productId} không tồn tại`);
      if (product.stock < quantity) {
        throw new HttpError(409, `"${product.name}" chỉ còn ${product.stock} sản phẩm`);
      }

      total += product.price * quantity;
      if (total > MAX_ORDER_TOTAL) {
        throw new HttpError(400, "Tổng giá trị đơn hàng vượt quá giới hạn");
      }
      lines.push({ id: product.id, price: product.price, quantity });
    }

    const [{ insertId: orderId }] = await conn.execute(
      `INSERT INTO orders (user_id, customer_name, phone, address, total)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, customerName, phone, address, total],
    );

    for (const { id, quantity, price } of lines) {
      await conn.execute(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [orderId, id, quantity, price],
      );
      await conn.execute("UPDATE products SET stock = stock - ? WHERE id = ?", [quantity, id]);
    }

    const order = await findById(orderId, conn);
    if (!order) throw new Error("Không đọc được đơn hàng vừa tạo");

    await conn.commit();
    return order;
  } catch (error) {
    try {
      await conn.rollback();
    } catch {
      // Loại kết nối nếu không thể bảo đảm transaction đã được đóng.
      canRelease = false;
      conn.destroy();
    }
    throw error;
  } finally {
    if (canRelease) conn.release();
  }
}

export async function findById(id, database = pool) {
  const [[order]] = await database.execute(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt
     FROM orders WHERE id = ?`,
    [id],
  );
  if (!order) return undefined;

  const [items] = await database.execute(
    `SELECT oi.product_id AS productId, p.name, oi.quantity, oi.unit_price AS unitPrice
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?
     ORDER BY oi.id`,
    [id],
  );
  return { ...order, items };
}
