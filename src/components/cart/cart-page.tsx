"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/home/icon";
import {
  applyCouponToCart,
  clearUserCart,
  removeProductFromCart,
  updateCartProductQuantity,
} from "@/services/cart.service";
import type { PopulatedCartResponse } from "@/types/cart";
import type { CartPageData, CartPageItem } from "@/types/cart-page";

interface CartPageProps {
  initialCart: CartPageData | null;
  initialError?: string;
}

const priceFormatter = new Intl.NumberFormat("en-EG", { maximumFractionDigits: 2 });

export function CartPage({ initialCart, initialError }: CartPageProps) {
  const router = useRouter();
  const [cart, setCart] = useState(initialCart);
  const [error, setError] = useState(initialError ?? "");
  const [notice, setNotice] = useState("");
  const [busyItemId, setBusyItemId] = useState("");
  const [isClearing, setIsClearing] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponNotice, setCouponNotice] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [showClearConfirmation, setShowClearConfirmation] = useState(false);

  const productCount = cart?.products.length ?? 0;
  const subtotal = cart?.totalCartPrice ?? 0;
  const discountedTotal = cart?.totalAfterDiscount;
  const total = discountedTotal ?? subtotal;
  const pageIsBusy = isClearing || isApplyingCoupon || busyItemId.length > 0;

  function updateCart(nextCart: PopulatedCartResponse) {
    const next = toCartPageData(nextCart);
    setCart(next);
    setError("");
    window.dispatchEvent(new CustomEvent("cart-count-update", { detail: next.numOfCartItems }));
  }

  async function changeQuantity(item: CartPageItem, count: number) {
    if (pageIsBusy || count < 1 || count > item.product.quantity) return;
    setBusyItemId(item._id);
    setError("");
    setNotice("");
    try {
      const result = await updateCartProductQuantity(item.product._id, { count });
      updateCart(result);
    } catch (cause) {
      setError(getErrorMessage(cause, "Could not update the item quantity."));
    } finally {
      setBusyItemId("");
    }
  }

  async function removeItem(item: CartPageItem) {
    if (pageIsBusy) return;
    setBusyItemId(item._id);
    setError("");
    setNotice("");
    try {
      const result = await removeProductFromCart(item.product._id);
      updateCart(result);
      setNotice("Item removed from your cart.");
    } catch (cause) {
      setError(getErrorMessage(cause, "Could not remove this item."));
    } finally {
      setBusyItemId("");
    }
  }

  async function clearCart() {
    if (pageIsBusy) return;
    setIsClearing(true);
    setError("");
    setNotice("");
    try {
      const result = await clearUserCart();
      setCart(null);
      setNotice(result.message === "success" ? "Your cart has been cleared." : result.message);
      window.dispatchEvent(new CustomEvent("cart-count-update", { detail: 0 }));
    } catch (cause) {
      setError(getErrorMessage(cause, "Could not clear your cart."));
    } finally {
      setIsClearing(false);
      setShowClearConfirmation(false);
    }
  }

  async function submitCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart || !coupon.trim() || pageIsBusy) return;
    setCouponError("");
    setCouponNotice("");
    setIsApplyingCoupon(true);
    try {
      updateCart(await applyCouponToCart({ couponName: coupon.trim() }));
      setCouponNotice("Promo code applied.");
    } catch (cause) {
      setCouponError(getErrorMessage(cause, "This promo code could not be applied."));
    } finally {
      setIsApplyingCoupon(false);
    }
  }

  if (error && !cart) {
    return (
      <div className="site-container cart-error-page">
        <div className="cart-feedback cart-error-feedback" role="alert"><strong>Your cart could not load</strong><span>{error}</span><button className="button button-secondary" type="button" onClick={() => router.refresh()}>Try again</button></div>
      </div>
    );
  }

  if (!cart || productCount === 0) {
    return (
      <div className="site-container cart-empty-page">
        <Breadcrumbs />
        <div className="cart-empty-state">
          <span><Icon name="cart" /></span>
          <h1>Your cart is empty</h1>
          <p>Browse the catalog and add products to your cart.</p>
          {notice ? <p className="cart-inline-success" role="status">{notice}</p> : null}
          {error ? <p className="cart-inline-error" role="alert">{error}</p> : null}
          <Link className="cart-primary-button" href="/#featured">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="site-container cart-page-container">
      <Breadcrumbs />
      <div className="cart-page-heading">
        <span className="cart-title-icon"><Icon name="cart" /></span>
        <div><h1>Shopping Cart</h1><p>You have <strong>{cart.numOfCartItems} {cart.numOfCartItems === 1 ? "item" : "items"}</strong> in your cart</p></div>
      </div>
      {error ? <div className="cart-inline-error" role="alert">{error}</div> : null}
      {notice ? <div className="cart-inline-success" role="status">{notice}</div> : null}

      <div className="cart-layout">
        <section className="cart-items-column" aria-label="Items in your cart">
          <div className="cart-items-list">
            {cart.products.map((item) => <CartItemCard key={item._id} item={item} busy={busyItemId === item._id || pageIsBusy && busyItemId !== item._id} onQuantityChange={changeQuantity} onRemove={removeItem} />)}
          </div>
          <div className="cart-list-footer">
            <Link href="/#featured">← Continue Shopping</Link>
            <button className="cart-clear-all" type="button" onClick={() => setShowClearConfirmation(true)} disabled={pageIsBusy}><Icon name="trash" />{isClearing ? "Clearing…" : "Clear all items"}</button>
          </div>
        </section>

        <aside className="cart-summary-card" aria-labelledby="cart-summary-title">
          <div className="cart-summary-heading"><h2 id="cart-summary-title"><Icon name="lock" /> Order Summary</h2><p>{cart.numOfCartItems} {cart.numOfCartItems === 1 ? "item" : "items"} in your cart</p></div>
          <div className="cart-summary-content">
            <div className="cart-free-shipping"><span><Icon name="truck" /></span><div><strong>Delivery details</strong><small>Delivery charges are calculated at checkout.</small></div></div>
            <div className="cart-summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)} EGP</strong></div>
            {discountedTotal !== undefined ? <div className="cart-summary-row"><span>Promo discount</span><strong>−{formatPrice(Math.max(0, subtotal - discountedTotal))} EGP</strong></div> : null}
            <div className="cart-summary-row"><span>Shipping</span><strong>Calculated at checkout</strong></div>
            <div className="cart-summary-row cart-summary-total"><span>Total</span><strong>{formatPrice(total)} <small>EGP</small></strong></div>

            {showCouponForm ? (
              <form className="cart-coupon-form" onSubmit={submitCoupon}>
                <label className="visually-hidden" htmlFor="cart-coupon">Promo code</label>
                <input id="cart-coupon" name="couponName" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Enter promo code" required disabled={pageIsBusy} />
                <button type="submit" disabled={pageIsBusy || !coupon.trim()}>{isApplyingCoupon ? "Applying…" : "Apply"}</button>
                {couponError ? <span className="cart-inline-error" role="alert">{couponError}</span> : null}
                {couponNotice ? <span className="cart-inline-success" role="status">{couponNotice}</span> : null}
              </form>
            ) : <button className="cart-coupon-toggle" type="button" onClick={() => setShowCouponForm(true)} disabled={pageIsBusy}><span>◆</span> Apply Promo Code</button>}

            <Link className="cart-checkout-button" href="/checkout" aria-disabled={pageIsBusy}><Icon name="lock" /> Secure Checkout</Link>
            <div className="cart-trust-row"><span><Icon name="shield" /> Secure Payment</span><i /><span><Icon name="truck" /> Fast Delivery</span></div>
            <Link className="cart-summary-continue" href="/#featured">← Continue Shopping</Link>
          </div>
        </aside>
      </div>

      {showClearConfirmation ? <ConfirmClearDialog isPending={isClearing} onCancel={() => setShowClearConfirmation(false)} onConfirm={() => void clearCart()} /> : null}
    </div>
  );
}

function CartItemCard({
  item,
  busy,
  onQuantityChange,
  onRemove,
}: {
  item: CartPageItem;
  busy: boolean;
  onQuantityChange: (item: CartPageItem, count: number) => void;
  onRemove: (item: CartPageItem) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const inStock = item.product.quantity > 0;
  const lineTotal = item.price * item.count;

  return (
    <article className="cart-item-card">
      <div className="cart-item-image">
        {item.product.imageCover && !imageFailed ? <Image src={item.product.imageCover} alt={item.product.title} fill sizes="(max-width: 700px) 100px, 125px" onError={() => setImageFailed(true)} /> : <span>Image unavailable</span>}
      </div>
      <div className="cart-item-main">
        <div className="cart-item-product-info">
          <Link href={`/products/${encodeURIComponent(item.product._id)}`} className="cart-item-title">{item.product.title}</Link>
          <div className="cart-item-meta"><span>{item.product.categoryName}</span></div>
          <p className="cart-item-unit-price"><strong>{formatPrice(item.price)} EGP</strong><span>per unit</span></p>
        </div>
        <div className="cart-item-controls">
          <div className={`cart-stock-pill${inStock ? "" : " is-unavailable"}`}><span>{inStock ? "✓" : "!"}</span>{inStock ? "In Stock" : "Out of Stock"}</div>
          <div className="cart-quantity-control" aria-label={`Quantity for ${item.product.title}`}>
            <button type="button" aria-label="Decrease quantity" disabled={busy || item.count <= 1} onClick={() => onQuantityChange(item, item.count - 1)}>−</button>
            <output aria-live="polite">{item.count}</output>
            <button type="button" aria-label="Increase quantity" disabled={busy || !inStock || item.count >= item.product.quantity} onClick={() => onQuantityChange(item, item.count + 1)}>+</button>
          </div>
          {busy ? <span className="cart-item-updating" role="status">Updating…</span> : null}
        </div>
      </div>
      <div className="cart-item-total"><span>Total</span><strong>{formatPrice(lineTotal)}<small> EGP</small></strong></div>
      <button className="cart-remove-button" type="button" aria-label={`Remove ${item.product.title} from cart`} disabled={busy} onClick={() => onRemove(item)}><Icon name="trash" /></button>
    </article>
  );
}

function ConfirmClearDialog({ isPending, onCancel, onConfirm }: { isPending: boolean; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="cart-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !isPending) onCancel(); }}>
      <section className="cart-modal cart-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="clear-cart-title" aria-describedby="clear-cart-description">
        <span className="cart-modal-icon is-warning"><Icon name="trash" /></span>
        <h2 id="clear-cart-title">Clear your cart?</h2>
        <p id="clear-cart-description">This removes all items currently in your cart.</p>
        <div className="cart-confirm-actions"><button type="button" className="button button-secondary" onClick={onCancel} disabled={isPending}>Keep items</button><button type="button" className="button cart-confirm-clear" onClick={onConfirm} disabled={isPending}>{isPending ? "Clearing…" : "Clear cart"}</button></div>
      </section>
    </div>
  );
}

function Breadcrumbs() {
  return <nav className="cart-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><strong aria-current="page">Shopping Cart</strong></nav>;
}

function toCartPageData(response: PopulatedCartResponse): CartPageData {
  return {
    cartId: response.cartId ?? response.data._id,
    numOfCartItems: response.numOfCartItems,
    totalCartPrice: response.data.totalCartPrice,
    totalAfterDiscount: response.data.totalAfterDiscount,
    products: response.data.products.map(({ _id, count, price, product }) => ({
      _id,
      count,
      price,
      product: {
        _id: product._id,
        title: product.title,
        imageCover: product.imageCover,
        quantity: product.quantity,
        categoryName: product.category.name,
      },
    })),
  };
}

function formatPrice(value: number): string {
  return priceFormatter.format(value);
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
