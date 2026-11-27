export default function CartLoading() {
  return (
    <main className="cart-page cart-loading-page" aria-busy="true" aria-label="Loading cart">
      <div className="site-container">
        <div className="skeleton cart-loading-breadcrumb" />
        <div className="skeleton cart-loading-heading" />
        <div className="cart-loading-layout">
          <div className="cart-loading-items">{Array.from({ length: 3 }, (_, index) => <div className="skeleton cart-loading-item" key={index} />)}</div>
          <div className="skeleton cart-loading-summary" />
        </div>
        <span className="visually-hidden">Loading your cart…</span>
      </div>
    </main>
  );
}
