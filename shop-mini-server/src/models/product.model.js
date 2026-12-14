import pool from "../config/db.js";

const SELECT_PRODUCT = `
  SELECT p.id, p.name, p.price, p.image_url AS image, p.description, p.stock,
         p.category_id AS categoryId, c.name AS category
  FROM products p
  JOIN categories c ON c.id = p.category_id`;

const ORDER_BY = {
  newest: "p.id DESC",
  price_asc: "p.price ASC, p.id ASC",
  price_desc: "p.price DESC, p.id ASC",
};

export async function findAll({ keyword, categoryId, sort = "newest", page = 1, limit = 12 }) {
  const where = [];
  const params = [];

  if (keyword) {
    where.push("p.name LIKE ? ESCAPE '!'");
    params.push(`%${keyword.replace(/[!%_]/g, "!$&")}%`);
  }
  if (categoryId) {
    where.push("p.category_id = ?");
    params.push(categoryId);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const orderSql = Object.hasOwn(ORDER_BY, sort) ? ORDER_BY[sort] : ORDER_BY.newest;
  const offset = (page - 1) * limit;

  // mysql2 encodes JS numbers as DOUBLE, which some MySQL versions reject for LIMIT.
  const [items] = await pool.execute(
    `${SELECT_PRODUCT} ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`,
    [...params, String(limit), String(offset)],
  );
  const [[count]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products p ${whereSql}`,
    params,
  );

  const total = Number(count.total);
  return { items, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function findById(id) {
  const [rows] = await pool.execute(`${SELECT_PRODUCT} WHERE p.id = ?`, [id]);
  return rows[0];
}

export async function create({ name, price, image, description, stock, categoryId }) {
  const [result] = await pool.execute(
    `INSERT INTO products (name, price, image_url, description, stock, category_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, price, image, description, stock, categoryId],
  );
  return findById(result.insertId);
}

export async function update(id, { name, price, image, description, stock, categoryId }) {
  const [result] = await pool.execute(
    `UPDATE products
     SET name = ?, price = ?, image_url = ?, description = ?, stock = ?, category_id = ?
     WHERE id = ?`,
    [name, price, image, description, stock, categoryId, id],
  );
  if (result.affectedRows === 0) return undefined;
  return findById(id);
}

export async function remove(id) {
  const [result] = await pool.execute("DELETE FROM products WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
