export default function CheckoutLoading() {
  return (
    <main className="checkout-page checkout-loading-page" aria-busy="true" aria-label="Loading checkout">
      <div className="site-container checkout-page-container">
        <div className="skeleton checkout-skeleton-breadcrumb" />
        <div className="skeleton checkout-skeleton-title" />
        <div className="checkout-skeleton-layout">
          <div className="checkout-skeleton-main"><div className="skeleton checkout-skeleton-panel" /><div className="skeleton checkout-skeleton-panel checkout-skeleton-payment" /></div>
          <div className="skeleton checkout-skeleton-summary" />
        </div>
        <span className="visually-hidden">Loading checkout…</span>
      </div>
    </main>
  );
}
