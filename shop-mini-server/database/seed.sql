USE shopmini;
SET NAMES utf8mb4;

-- Chỉ nạp danh mục và sản phẩm khi danh mục sản phẩm còn hoàn toàn trống.
-- Chạy lại sau khi đã nạp sẽ giữ tồn kho và không khôi phục sản phẩm đã xóa.
START TRANSACTION;

SET @initialize_catalog = NOT EXISTS (SELECT 1 FROM categories)
  AND NOT EXISTS (SELECT 1 FROM products);

INSERT INTO categories (id, name)
SELECT id, name
FROM (
  SELECT 1 AS id, 'Thời trang' AS name
  UNION ALL SELECT 2, 'Điện tử'
  UNION ALL SELECT 3, 'Gia dụng'
  UNION ALL SELECT 4, 'Phụ kiện'
) AS sample_categories
WHERE @initialize_catalog;

INSERT INTO products (id, name, price, image_url, description, stock, category_id)
SELECT id, name, price, image_url, description, stock, category_id
FROM (
  SELECT 1 AS id, 'Áo thun basic' AS name, 150000 AS price,
    'https://placehold.co/400x300?text=Ao+thun' AS image_url,
    'Áo thun cotton 100%, form regular, thấm hút mồ hôi tốt.' AS description,
    12 AS stock, 1 AS category_id
  UNION ALL SELECT 2, 'Quần jean slim', 420000,
    'https://placehold.co/400x300?text=Quan+jean',
    'Quần jean co giãn nhẹ, ống đứng ôm vừa.', 5, 1
  UNION ALL SELECT 3, 'Tai nghe Bluetooth', 690000,
    'https://placehold.co/400x300?text=Tai+nghe',
    'Tai nghe không dây, pin 20 giờ, Bluetooth 5.3.', 0, 2
  UNION ALL SELECT 4, 'Bình giữ nhiệt 500ml', 185000,
    'https://placehold.co/400x300?text=Binh+nuoc',
    'Bình inox 2 lớp, giữ nóng 12 giờ, giữ lạnh 24 giờ.', 20, 3
  UNION ALL SELECT 5, 'Balo laptop 15 inch', 550000,
    'https://placehold.co/400x300?text=Balo',
    'Balo chống sốc cho laptop đến 15,6 inch, nhiều ngăn.', 8, 4
  UNION ALL SELECT 6, 'Chuột không dây', 245000,
    'https://placehold.co/400x300?text=Chuot',
    'Chuột không dây 2.4 GHz, pin AA dùng khoảng 12 tháng.', 15, 2
  UNION ALL SELECT 7, 'Áo khoác gió', 390000,
    'https://placehold.co/400x300?text=Ao+khoac',
    'Áo khoác nhẹ có mũ, phù hợp khi đi ngoài trời.', 10, 1
  UNION ALL SELECT 8, 'Bàn phím cơ', 790000,
    'https://placehold.co/400x300?text=Ban+phim',
    'Bàn phím cơ nhỏ gọn, kết nối USB.', 7, 2
  UNION ALL SELECT 9, 'Đèn bàn LED', 210000,
    'https://placehold.co/400x300?text=Den+ban',
    'Đèn bàn LED có ba mức sáng, dùng cho bàn học.', 14, 3
  UNION ALL SELECT 10, 'Hộp đựng thực phẩm', 95000,
    'https://placehold.co/400x300?text=Hop+dung',
    'Hộp đựng thực phẩm có nắp kín, dung tích 750 ml.', 18, 3
  UNION ALL SELECT 11, 'Túi đeo chéo', 320000,
    'https://placehold.co/400x300?text=Tui+deo+cheo',
    'Túi vải có dây đeo điều chỉnh được và ngăn khóa kéo.', 11, 4
  UNION ALL SELECT 12, 'Ví da nam', 280000,
    'https://placehold.co/400x300?text=Vi+da',
    'Ví da bò thật, nhiều ngăn đựng thẻ.', 9, 4
) AS sample_products
WHERE @initialize_catalog;

COMMIT;
