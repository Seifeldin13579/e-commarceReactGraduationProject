"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addProductToCart } from "@/services/cart.service";
import { addProductToWishlist } from "@/services/wishlist.service";
import { Icon } from "@/components/home/icon";

export interface HomeProduct {
  _id: string;
  title: string;
  imageCover: string;
  price: number;
  priceAfterDiscount: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  categoryName: string;
  brandName: string;
  description: string;
  quantity: number;
  createdAt: string;
}

const currencyFormatter = new Intl.NumberFormat("en-EG", {
  maximumFractionDigits: 0,
});

export function ProductCard({ product }: { product: HomeProduct }) {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isQuickViewOpen) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    dialogRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsQuickViewOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [isQuickViewOpen]);

  const hasDiscount =
    product.priceAfterDiscount > 0 && product.priceAfterDiscount < product.price;
  const currentPrice = hasDiscount ? product.priceAfterDiscount : product.price;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.priceAfterDiscount / product.price) * 100)
    : 0;

  async function handleAddToCart() {
    setNotice("");
    setIsAddingToCart(true);
    try {
      const result = await addProductToCart({ productId: product._id });
      window.dispatchEvent(new CustomEvent("cart-count-update", { detail: result.numOfCartItems }));
      setNotice(result.message || "Added to cart.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not add this product to your cart.");
    } finally {
      setIsAddingToCart(false);
    }
  }

  async function handleWishlist() {
    setNotice("");
    setIsSaving(true);
    try {
      const result = await addProductToWishlist({ productId: product._id });
      setNotice(result.message || "Saved to your wishlist.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save this product.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article className="product-card">
      {discountPercent > 0 ? <span className="discount-badge">-{discountPercent}%</span> : null}
      <div className="product-card-tools">
        <button type="button" aria-label={`Save ${product.title} to wishlist`} onClick={() => void handleWishlist()} disabled={isSaving}>
          <Icon name="heart" />
        </button>
        <button type="button" aria-label={`Quick view ${product.title}`} onClick={() => setIsQuickViewOpen(true)}>
          <Icon name="eye" />
        </button>
      </div>

      <Link className="product-image-button" href={`/products/${encodeURIComponent(product._id)}`} aria-label={`View details for ${product.title}`}>
        <span className="product-image-wrap">
          {product.imageCover && !imageFailed ? (
            <Image
              src={product.imageCover}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 88vw, (max-width: 1050px) 42vw, 250px"
              onError={() => setImageFailed(true)}
            />
          ) : <span className="image-placeholder" aria-hidden="true" />}
        </span>
      </Link>

      <div className="product-info">
        <span className="product-category">{product.categoryName}</span>
        <h3><Link href={`/products/${encodeURIComponent(product._id)}`} className="product-title-button">{product.title}</Link></h3>
        <div className="product-rating" aria-label={`${product.ratingsAverage} out of 5 from ${product.ratingsQuantity} reviews`}>
          <span className="rating-stars" aria-hidden="true">{renderStars(product.ratingsAverage)}</span>
          <span>{product.ratingsAverage.toFixed(1)} ({product.ratingsQuantity})</span>
        </div>
        <div className="product-bottom-row">
          <p className="product-price">
            <strong className={hasDiscount ? "discounted-price" : ""}>{currencyFormatter.format(currentPrice)} EGP</strong>
            {hasDiscount ? <del>{currencyFormatter.format(product.price)} EGP</del> : null}
          </p>
          <button className="add-cart-button" type="button" aria-label={`Add ${product.title} to cart`} onClick={() => void handleAddToCart()} disabled={isAddingToCart}>
            {isAddingToCart ? <span className="button-spinner" /> : "+"}
          </button>
        </div>
        {notice ? <p className="product-notice" role="status">{notice}</p> : null}
      </div>

      {isQuickViewOpen ? (
        <div className="quick-view-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsQuickViewOpen(false);
        }}>
          <section ref={dialogRef} tabIndex={-1} className="quick-view-dialog" role="dialog" aria-modal="true" aria-labelledby={`quick-view-${product._id}`} aria-describedby={`quick-view-description-${product._id}`}>
            <button className="quick-view-close" type="button" aria-label="Close product details" onClick={() => setIsQuickViewOpen(false)}>×</button>
            <div className="quick-view-image">
              {product.imageCover && !imageFailed ? <Image src={product.imageCover} alt={product.title} fill sizes="(max-width: 760px) 90vw, 420px" /> : <span className="image-placeholder" />}
            </div>
            <div className="quick-view-content">
              <span className="product-category">{product.categoryName}{product.brandName ? ` · ${product.brandName}` : ""}</span>
              <h2 id={`quick-view-${product._id}`}>{product.title}</h2>
              <div className="product-rating"><span className="rating-stars">{renderStars(product.ratingsAverage)}</span><span>{product.ratingsAverage.toFixed(1)} ({product.ratingsQuantity})</span></div>
              <p id={`quick-view-description-${product._id}`} className="quick-view-description">{product.description}</p>
              <p className="quick-view-stock">{product.quantity > 0 ? "Available" : "Currently unavailable"}</p>
              <div className="quick-view-price">{currencyFormatter.format(currentPrice)} EGP</div>
              <div className="quick-view-actions">
                <button className="button button-primary" type="button" onClick={() => void handleAddToCart()} disabled={isAddingToCart || product.quantity <= 0}>{isAddingToCart ? "Adding…" : "Add to Cart"}</button>
                <button className="button button-secondary" type="button" onClick={() => void handleWishlist()} disabled={isSaving}>{isSaving ? "Saving…" : "Save to Wishlist"}</button>
              </div>
              {notice ? <p className="product-notice" role="status">{notice}</p> : null}
            </div>
          </section>
        </div>
      ) : null}
    </article>
  );
}

function renderStars(rating: number): string {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return `${"★".repeat(rounded)}${"☆".repeat(5 - rounded)}`;
}
