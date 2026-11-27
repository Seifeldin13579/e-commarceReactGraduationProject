import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";

export default function BrandsLoading() {
  return (
    <>
      <HomeHeader brands={[]} brandsError={undefined} catalogHref="/brands" brandHref="/products" shopHref="/products#products" />
      <main aria-busy="true" aria-label="Loading brands">
        <div className="brands-hero brands-hero-loading"><div className="site-container"><div className="skeleton brands-title-skeleton" /></div></div>
        <div className="site-container brands-content"><div className="brands-grid" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <div className="skeleton brand-skeleton" key={index} />)}</div></div>
      </main>
      <StoreFooter />
    </>
  );
}
