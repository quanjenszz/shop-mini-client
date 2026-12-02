type Props = {
  categories: string[];
};

export default function CategoryList({ categories }: Props) {
  return (
    <section className="container category-section" aria-labelledby="categories-title">
      <h2 id="categories-title">Danh mục sản phẩm</h2>
      <ul className="category-chips">
        {categories.map((category) => (
          <li key={category}>{category}</li>
        ))}
      </ul>
    </section>
  );
}
