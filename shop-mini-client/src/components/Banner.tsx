export default function Banner() {
  return (
    <section className="container promo-banner" aria-labelledby="promo-title">
      <div className="promo-content">
        <p className="promo-eyebrow">Ưu đãi dành riêng cho bạn</p>
        <h1 id="promo-title">Mua sắm vui, ưu đãi mỗi ngày</h1>
        <p className="promo-description">
          Khám phá sản phẩm yêu thích với mức giá hấp dẫn tại ShopMini.
        </p>
        <a className="promo-button" href="#products">
          Mua ngay
        </a>
      </div>
      <div className="promo-decoration" aria-hidden="true">
        <span>SALE</span>
      </div>
    </section>
  );
}
