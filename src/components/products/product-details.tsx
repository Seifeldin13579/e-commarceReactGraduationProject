"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ProductCard, type HomeProduct } from "@/components/home/product-card";
import { Icon } from "@/components/home/icon";
import { useAuthSession } from "@/providers/auth-session-provider";
import { addProductToCart, updateCartProductQuantity } from "@/services/cart.service";
import { addProductToWishlist } from "@/services/wishlist.service";
import type { ProductDetailsViewModel } from "@/types/product";
import type { ProductReview } from "@/types/review";

interface ProductDetailsProps {
  product: ProductDetailsViewModel;
  reviews: ProductReview[];
  reviewCount: number;
  reviewsError?: string;
  relatedProducts: HomeProduct[];
  relatedError?: string;
}

type DetailsTab = "details" | "reviews" | "shipping";

const currency = new Intl.NumberFormat("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function ProductDetails({
  product,
  reviews,
  reviewCount,
  reviewsError,
  relatedProducts,
  relatedError,
}: ProductDetailsProps) {
  const router = useRouter();
  const { user, isLoading: isSessionLoading } = useAuthSession();
  const galleryImages = useMemo(
    () => [...new Set([product.imageCover, ...product.images].filter(Boolean))],
    [product.imageCover, product.images],
  );
  const [activeImage, setActiveImage] = useState(galleryImages[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailsTab>("details");
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "error">("success");
  const [imageFailed, setImageFailed] = useState(false);
  const available = product.quantity > 0;
  const safeQuantity = Math.max(1, Math.min(quantity, product.quantity || 1));
  const totalPrice = product.price * safeQuantity;
  const signInHref = `/login?next=${encodeURIComponent(`/products/${product._id}`)}`;

  async function addToCart(continueToCheckout = false) {
    setNotice("");
    if (!user) {
      router.push(signInHref);
      return;
    }
    if (!available || isAdding) return;

    setIsAdding(true);
    try {
      const added = await addProductToCart({ productId: product._id });
      let itemCount = added.numOfCartItems;
      if (safeQuantity > 1) {
        const updated = await updateCartProductQuantity(product._id, { count: safeQuantity });
        itemCount = updated.numOfCartItems;
      }
      window.dispatchEvent(new CustomEvent("cart-count-update", { detail: itemCount }));
      setNotice(continueToCheckout
        ? "Product added to your cart."
        : "Product added successfully to your cart.");
      setNoticeType("success");
      if (continueToCheckout) router.push("/cart");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not add this product to your cart.");
      setNoticeType("error");
    } finally {
      setIsAdding(false);
    }
  }

  async function addToWishlist() {
    setNotice("");
    if (!user) {
      router.push(signInHref);
      return;
    }
    if (isSaving) return;

    setIsSaving(true);
    try {
      const result = await addProductToWishlist({ productId: product._id });
      setNotice(result.message);
      setNoticeType("success");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not add this product to your wishlist.");
      setNoticeType("error");
    } finally {
      setIsSaving(false);
    }
  }

  async function shareProduct() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setNotice("Product link copied to clipboard.");
        setNoticeType("success");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setNotice("Could not share this product from your browser.");
      setNoticeType("error");
    }
  }

  return (
    <div className="site-container product-details-container">
      <nav className="product-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/"><span aria-hidden="true">⌂</span> Home</Link><span>›</span>
        <Link href={`/?category=${encodeURIComponent(product.category._id)}#featured`}>{product.category.name}</Link><span>›</span>
        <span>{product.subcategories[0]?.name ?? product.category.name}</span><span>›</span>
        <strong aria-current="page">{product.title}</strong>
      </nav>

      <section className="product-purchase-layout" aria-label={`${product.title} details`}>
        <div className="product-gallery-card">
          <div className="product-main-image">
            {activeImage && !imageFailed ? <Image src={activeImage} alt={product.title} fill priority sizes="(max-width: 800px) 100vw, 360px" onError={() => setImageFailed(true)} /> : <div className="product-image-empty">Product image unavailable</div>}
          </div>
          {galleryImages.length > 0 ? (
            <div className="product-thumbnail-list" aria-label="Product images">
              {galleryImages.map((image, index) => (
                <button key={image} className={`product-thumbnail${activeImage === image ? " is-active" : ""}`} type="button" onClick={() => { setActiveImage(image); setImageFailed(false); }} aria-label={`Show product image ${index + 1}`} aria-pressed={activeImage === image}>
                  <Image src={image} alt="" fill sizes="90px" />
                </button>
              ))}
            </div>
          ) : <p className="empty-gallery">No additional product images.</p>}
        </div>

        <div className="product-purchase-card">
          <div className="product-tags">
            <Link href={`/?category=${encodeURIComponent(product.category._id)}#featured`}>{product.category.name}</Link>
            <span>{product.brand.name}</span>
          </div>
          <h1>{product.title}</h1>
          <div className="product-detail-rating" aria-label={`${product.ratingsAverage} out of 5, ${reviewCount} reviews`}>
            <span aria-hidden="true">{renderStars(product.ratingsAverage)}</span>
            <button type="button" onClick={() => setActiveTab("reviews")}>{product.ratingsAverage.toFixed(1)} ({reviewCount} reviews)</button>
          </div>
          <p className="product-detail-price">{currency.format(product.price)} EGP</p>
          <span className={`product-stock-pill${available ? "" : " is-out-of-stock"}`}><i />{available ? "In Stock" : "Out of Stock"}</span>
          <hr />
          <p className="product-detail-description">{product.description || "No product description is available."}</p>

          <label className="quantity-label" htmlFor="product-quantity">Quantity</label>
          <div className="quantity-row">
            <div className="quantity-control">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={safeQuantity <= 1}>−</button>
              <output id="product-quantity" aria-live="polite">{safeQuantity}</output>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((current) => Math.min(product.quantity, current + 1))} disabled={!available || safeQuantity >= product.quantity}>+</button>
            </div>
            <span className="quantity-available">{product.quantity} available</span>
          </div>

          <div className="product-total-row"><span>Total Price:</span><strong>{currency.format(totalPrice)} EGP</strong></div>
          <div className="product-buy-actions">
            <button type="button" className="product-add-cart" onClick={() => void addToCart()} disabled={!available || isAdding || isSessionLoading}>
              <Icon name="cart" />{isAdding ? "Adding…" : "Add to Cart"}
            </button>
            <button type="button" className="product-buy-now" onClick={() => void addToCart(true)} disabled={!available || isAdding || isSessionLoading}>
              <span aria-hidden="true">ϟ</span> Buy Now
            </button>
          </div>
          <div className="product-secondary-actions">
            <button type="button" className="product-wishlist-button" onClick={() => void addToWishlist()} disabled={isSaving || isSessionLoading}><Icon name="heart" />{isSaving ? "Saving…" : "Add to Wishlist"}</button>
            <button type="button" className="product-share-button" onClick={() => void shareProduct()} aria-label="Share product"><span aria-hidden="true">↗</span></button>
          </div>
          {notice ? <p className={`product-detail-notice is-${noticeType}`} role={noticeType === "error" ? "alert" : "status"}>{notice}</p> : null}

          <div className="product-benefit-row">
            <Benefit icon="truck" title="Free Delivery" description="Orders over $50" />
            <Benefit icon="return" title="30 Days Return" description="Money back" />
            <Benefit icon="shield" title="Secure Payment" description="100% Protected" />
          </div>
        </div>
      </section>

      <section className="product-tabs-card" aria-label="Product information">
        <div className="product-tabs" role="tablist" aria-label="Product information tabs">
          <TabButton id="details" activeTab={activeTab} onSelect={setActiveTab} icon={<span aria-hidden="true">▣</span>}>Product Details</TabButton>
          <TabButton id="reviews" activeTab={activeTab} onSelect={setActiveTab} icon={<span aria-hidden="true">★</span>}>Reviews ({reviewCount})</TabButton>
          <TabButton id="shipping" activeTab={activeTab} onSelect={setActiveTab} icon={<Icon name="truck" />}>Shipping &amp; Returns</TabButton>
        </div>
        <div className="product-tab-panel" role="tabpanel" id="product-panel" aria-labelledby={`product-tab-${activeTab}`}>
          {activeTab === "details" ? <ProductDescription product={product} /> : null}
          {activeTab === "reviews" ? <ProductReviews reviews={reviews} error={reviewsError} /> : null}
          {activeTab === "shipping" ? <ShippingInformation /> : null}
        </div>
      </section>

      <section className="related-section" aria-labelledby="related-title">
        <div className="related-heading-row"><h2 className="section-heading" id="related-title"><span />You May Also <em>Like</em></h2><div className="related-scroll-actions"><button type="button" aria-label="Scroll related products left" onClick={() => scrollRelated(-1)}>‹</button><button type="button" aria-label="Scroll related products right" onClick={() => scrollRelated(1)}>›</button></div></div>
        {relatedError ? <div className="section-feedback error-feedback" role="alert"><strong>Related products could not load</strong><span>{relatedError}</span></div> : relatedProducts.length === 0 ? <div className="section-feedback empty-feedback">There are no related products to show right now.</div> : <div className="related-products-track" id="related-products">{relatedProducts.map((related) => <div className="related-product-item" key={related._id}><ProductCard product={related} /></div>)}</div>}
      </section>
    </div>
  );
}

function Benefit({ icon, title, description }: { icon: "truck" | "return" | "shield"; title: string; description: string }) {
  return <span className="product-benefit"><Icon name={icon} /><span><b>{title}</b><small>{description}</small></span></span>;
}

function TabButton({ id, activeTab, onSelect, icon, children }: { id: DetailsTab; activeTab: DetailsTab; onSelect: (tab: DetailsTab) => void; icon: ReactNode; children: ReactNode }) {
  const active = id === activeTab;
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const tabs: DetailsTab[] = ["details", "reviews", "shipping"];
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (tabs.indexOf(id) + direction + tabs.length) % tabs.length;
    onSelect(tabs[nextIndex]);
    document.getElementById(`product-tab-${tabs[nextIndex]}`)?.focus();
  }
  return <button type="button" role="tab" id={`product-tab-${id}`} aria-selected={active} aria-controls="product-panel" tabIndex={active ? 0 : -1} className={active ? "is-active" : ""} onClick={() => onSelect(id)} onKeyDown={handleKeyDown}>{icon}{children}</button>;
}

function ProductDescription({ product }: { product: ProductDetailsViewModel }) {
  return (
    <div className="product-description-panel">
      <h2>About this Product</h2>
      <p>{product.description || "No product description is available."}</p>
      <div className="product-information-grid">
        <section className="product-information-box"><h3>Product Information</h3><InfoRow label="Category" value={product.category.name} /><InfoRow label="Subcategory" value={product.subcategories.map((item) => item.name).join(", ") || "—"} /><InfoRow label="Brand" value={product.brand.name} /><InfoRow label="Items Sold" value={`${product.sold.toLocaleString()}+ sold`} /></section>
        <section className="product-information-box product-highlights-box"><h3>Availability</h3><InfoRow label="Stock" value={product.quantity > 0 ? `${product.quantity} available` : "Out of stock"} /><InfoRow label="Customer rating" value={`${product.ratingsAverage.toFixed(1)} / 5`} /><InfoRow label="Reviews" value={String(product.ratingsQuantity)} /></section>
      </div>
    </div>
  );
}

function ProductReviews({ reviews, error }: { reviews: ProductReview[]; error?: string }) {
  if (error && reviews.length === 0) return <div className="section-feedback error-feedback" role="alert"><strong>Reviews could not load</strong><span>{error}</span></div>;
  if (reviews.length === 0) return <div className="section-feedback empty-feedback">No reviews have been posted for this product yet.</div>;

  return <><div className="product-reviews-list">{reviews.map((review) => <article className="product-review" key={review._id}><div className="product-review-heading"><strong>{review.user.name}</strong><span aria-label={`${review.rating} out of 5`}>{renderStars(review.rating)}</span></div><p>{review.review}</p><time dateTime={review.createdAt}>{formatReviewDate(review.createdAt)}</time></article>)}</div>{error ? <p className="product-review-fallback" role="status">The reviews feed is unavailable; these are the reviews included with the product details.</p> : null}</>;
}

function ShippingInformation() {
  return <div className="shipping-info-panel"><h2>Shipping &amp; Returns</h2><div><Icon name="truck" /><span><strong>Delivery</strong><small>Delivery options and timing are shown during checkout.</small></span></div><div><Icon name="return" /><span><strong>Returns</strong><small>Return eligibility and instructions are provided with your order.</small></span></div><div><Icon name="shield" /><span><strong>Secure Payment</strong><small>Available payment methods are shown at checkout.</small></span></div></div>;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return <div className="product-info-row"><span>{label}</span><strong>{value}</strong></div>;
}

function renderStars(rating: number): string {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return `${"★".repeat(rounded)}${"☆".repeat(5 - rounded)}`;
}

function formatReviewDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

function scrollRelated(direction: -1 | 1) {
  document.getElementById("related-products")?.scrollBy({ left: direction * 340, behavior: "smooth" });
}
