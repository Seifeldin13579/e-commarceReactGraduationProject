export default function HomeLoading() {
  return (
    <main className="home-loading" aria-busy="true" aria-label="Loading the store">
      <div className="skeleton skeleton-topbar" />
      <div className="skeleton skeleton-nav" />
      <div className="site-container">
        <div className="skeleton skeleton-hero" />
        <div className="skeleton-benefits">
          {Array.from({ length: 4 }, (_, index) => <div className="skeleton skeleton-benefit" key={index} />)}
        </div>
        <div className="skeleton skeleton-heading" />
        <div className="skeleton-categories">
          {Array.from({ length: 10 }, (_, index) => <div className="skeleton skeleton-category" key={index} />)}
        </div>
        <div className="skeleton-promos">
          <div className="skeleton skeleton-promo" /><div className="skeleton skeleton-promo" />
        </div>
        <div className="skeleton skeleton-heading" />
        <div className="skeleton-products">
          {Array.from({ length: 10 }, (_, index) => <div className="skeleton skeleton-product" key={index} />)}
        </div>
      </div>
      <span className="visually-hidden">Loading live categories and products…</span>
    </main>
  );
}
