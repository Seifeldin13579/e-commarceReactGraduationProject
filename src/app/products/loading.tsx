import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";

export default function ProductsLoading() {
  return (
    <>
      <HomeHeader brands={[]} catalogHref="/products" />
      <main aria-busy="true" aria-label="Loading products">
        <div className="catalog-hero catalog-hero-loading"><div className="site-container"><div className="skeleton catalog-title-skeleton" /></div></div>
        <div className="site-container catalog-content">
          <div className="skeleton catalog-count-skeleton" />
          <div className="product-grid catalog-product-grid" aria-hidden="true">
            {Array.from({ length: 10 }, (_, index) => <div className="skeleton skeleton-product" key={index} />)}
          </div>
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
