import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="product-not-found">
      <div className="route-error-mark">!</div>
      <h1>Product not found</h1>
      <p>This product may have been removed or the link may be incorrect.</p>
      <Link className="button button-primary" href="/">Back to shopping</Link>
    </main>
  );
}
