import app from "./app.js";
import pool from "./config/db.js";

const port = Number(process.env.PORT || 4000);

try {
  await pool.query("SELECT 1");
  console.log(`Đã kết nối MySQL: ${process.env.DB_NAME || "shopmini"}`);
} catch (error) {
  console.error("Không kết nối được MySQL:", error.message);
  await pool.end();
  process.exit(1);
}

app.listen(port, "127.0.0.1", () => {
  console.log(`ShopMini API đang chạy tại http://127.0.0.1:${port}`);
});
