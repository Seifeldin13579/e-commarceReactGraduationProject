import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";

export default function CategoriesLoading() {
  return (
    <>
      <HomeHeader brands={[]} catalogHref="/products" brandHref="/products" shopHref="/products" />
      <main aria-busy="true" aria-label="Loading categories">
        <section className="category-page-hero category-page-hero-skeleton"><div className="site-container"><span className="category-skeleton-line" /><span className="category-skeleton-title" /></div></section>
        <section className="site-container category-page-content">
          <div className="category-page-grid category-page-skeleton-grid">
            {Array.from({ length: 10 }, (_, index) => <div className="category-page-skeleton" key={index}><span /><i /><i /></div>)}
          </div>
        </section>
      </main>
      <StoreFooter />
    </>
  );
}
