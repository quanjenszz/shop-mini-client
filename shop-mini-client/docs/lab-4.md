# Lab 4 User story và sitemap ShopMini

## User story

1. Là khách hàng, tôi muốn tìm kiếm và lọc sản phẩm để nhanh chóng tìm món phù hợp.
2. Là khách hàng, tôi muốn xem mô tả, giá và số lượng còn hàng để quyết định mua.
3. Là khách hàng, tôi muốn thêm, đổi số lượng và xóa từng sản phẩm trong giỏ để kiểm tra tổng tiền trước khi đặt hàng.
4. Là khách hàng, tôi muốn giỏ hàng vẫn còn sau khi tải lại trang để không phải chọn sản phẩm lại từ đầu.

## Sitemap

Các trang dùng chung `Layout` với `Header` và `Footer`.

| Đường dẫn | Trang | Component |
| --- | --- | --- |
| `/` | Trang chủ | `HomePage` |
| `/products/:id` | Chi tiết sản phẩm | `ProductDetailPage` |
| `/cart` | Giỏ hàng | `CartPage` |
| `/about` | Giới thiệu | `AboutPage` |
| `*` | 404 | `NotFoundPage` |
