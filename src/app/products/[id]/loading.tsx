export default function ProductDetailsLoading() {
  return (
    <main className="product-loading" aria-busy="true" aria-label="Loading product details">
      <div className="site-container">
        <div className="product-loading-breadcrumb skeleton" />
        <div className="product-loading-top">
          <div className="skeleton product-loading-gallery" />
          <div className="skeleton product-loading-purchase" />
        </div>
        <div className="skeleton product-loading-tabs" />
        <span className="visually-hidden">Loading product and reviews…</span>
      </div>
    </main>
  );
}
