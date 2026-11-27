import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types/category";

interface CategorySectionProps {
  categories: Category[];
  error?: string;
  showAll?: boolean;
}

export function CategorySection({ categories, error, showAll = false }: CategorySectionProps) {
  return (
    <section className="content-section category-section" id="categories" aria-labelledby="categories-heading">
      <div className="section-heading-row">
        <h2 className="section-heading" id="categories-heading"><span />Shop By <em>Category</em></h2>
        <Link className="text-link" href={showAll ? "/#categories" : "/categories"}>
          {showAll ? "Featured Categories" : "View All Categories"} <span aria-hidden="true">→</span>
        </Link>
      </div>

      {error ? (
        <div className="section-feedback error-feedback" role="alert">
          <strong>Categories could not load</strong>
          <span>{error}</span>
        </div>
      ) : categories.length === 0 ? (
        <div className="section-feedback empty-feedback">No categories are available right now.</div>
      ) : (
        <div className="category-grid">
          {categories.map((category) => (
            <Link
              className="category-card"
              href={`/?category=${encodeURIComponent(category._id)}#featured`}
              key={category._id}
              title={`Browse ${category.name}`}
            >
              <span className="category-image-wrap">
                {category.image ? (
                  <Image src={category.image} alt="" fill sizes="(max-width: 640px) 38vw, 112px" />
                ) : <span className="image-placeholder" aria-hidden="true" />}
              </span>
              <span className="category-name">{category.name}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
