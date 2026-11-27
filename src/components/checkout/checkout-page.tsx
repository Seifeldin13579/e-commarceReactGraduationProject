"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { addAddress } from "@/services/address.service";
import { createCashOrder } from "@/services/order.service";
import { createCheckoutSession } from "@/services/order.service";
import { Icon } from "@/components/home/icon";
import type { UserAddress } from "@/types/address";
import type { ShippingAddress } from "@/types/order";
import type { CartPageData } from "@/types/cart-page";

type PaymentMethod = "cash" | "card";

interface CheckoutPageProps {
  cart: CartPageData | null;
  cartError?: string;
  addresses: UserAddress[];
  addressesError?: string;
  isCartEmpty: boolean;
}

const priceFormatter = new Intl.NumberFormat("en-EG", { maximumFractionDigits: 2 });

export function CheckoutPage({ cart, cartError, addresses, addressesError, isCartEmpty }: CheckoutPageProps) {
  const router = useRouter();
  const [savedAddresses, setSavedAddresses] = useState(addresses);
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?._id ?? "");
  const [manualAddress, setManualAddress] = useState(addresses.length === 0);
  const [saveAddress, setSaveAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [error, setError] = useState(cartError ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<number | null>(null);

  if (error && !cart && !isCartEmpty) {
    return <div className="site-container checkout-page-container"><CheckoutBreadcrumbs /><div className="checkout-feedback" role="alert"><strong>Checkout could not load</strong><span>{error}</span><button type="button" className="button button-secondary" onClick={() => router.refresh()}>Try again</button></div></div>;
  }

  if (!cart || !cart.products.length || isCartEmpty) {
    return <div className="site-container checkout-page-container"><CheckoutBreadcrumbs /><div className="checkout-empty-state"><span><Icon name="cart" /></span><h1>Your cart is empty</h1><p>Add items to your cart before checking out.</p><Link href="/cart" className="checkout-primary-button">Back to Cart</Link></div></div>;
  }

  if (orderNumber !== null) {
    return <div className="site-container checkout-page-container"><CheckoutBreadcrumbs /><div className="checkout-success" role="status"><span><Icon name="check" /></span><h1>Order placed successfully</h1><p>Your cash order number is <strong>#{orderNumber}</strong>.</p><Link href="/" className="checkout-primary-button">Continue Shopping</Link></div></div>;
  }

  const chosenAddress = savedAddresses.find((address) => address._id === selectedAddressId);
  const subtotal = cart.totalCartPrice;
  const total = cart.totalAfterDiscount ?? subtotal;
  const itemCount = cart.numOfCartItems;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart || isSubmitting) return;
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    let shippingAddress: ShippingAddress;
    if (!manualAddress && chosenAddress) {
      shippingAddress = {
        details: chosenAddress.details,
        phone: chosenAddress.phone,
        city: chosenAddress.city,
      };
    } else {
      const details = String(formData.get("details") ?? "").trim();
      const phone = String(formData.get("phone") ?? "").trim();
      const city = String(formData.get("city") ?? "").trim();
      const addressName = String(formData.get("addressName") ?? "").trim();
      if (!details || !phone || !city) {
        setError("Enter your city, street address, and phone number to continue.");
        setIsSubmitting(false);
        return;
      }
      shippingAddress = { details, phone, city };

      if (saveAddress) {
        if (!addressName) {
          setError("Add a name for this saved address.");
          setIsSubmitting(false);
          return;
        }
        try {
          const response = await addAddress({ name: addressName, details, phone, city });
          setSavedAddresses(response.data);
          const addedAddress = response.data.find((address) => address.name === addressName && address.phone === phone && address.details === details);
          if (addedAddress) {
            setSelectedAddressId(addedAddress._id);
            setManualAddress(false);
            setSaveAddress(false);
          }
        } catch (cause) {
          setError(getErrorMessage(cause, "We could not save this address. Please try again."));
          setIsSubmitting(false);
          return;
        }
      }
    }

    try {
      if (paymentMethod === "cash") {
        const response = await createCashOrder(cart.cartId, { shippingAddress });
        setOrderNumber(response.data.id);
        window.dispatchEvent(new CustomEvent("cart-count-update", { detail: 0 }));
        return;
      }

      const response = await createCheckoutSession(cart.cartId, { shippingAddress }, window.location.origin);
      window.location.assign(response.session.url);
    } catch (cause) {
      setError(getErrorMessage(cause, "We could not start checkout. Please try again."));
      setIsSubmitting(false);
    }
  }

  return (
    <div className="site-container checkout-page-container">
      <CheckoutBreadcrumbs />
      <div className="checkout-title-row">
        <div><h1><span><Icon name="receipt" /></span>Complete Your Order</h1><p>Review your items and complete your purchase</p></div>
        <Link href="/cart" className="checkout-back-link">← <span>Back to Cart</span></Link>
      </div>

      <form className="checkout-layout" onSubmit={handleSubmit}>
        <div className="checkout-main-column">
          <section className="checkout-panel" aria-labelledby="shipping-heading">
            <PanelHeading icon="pin" title="Shipping Address" subtitle="Where should we deliver your order?" id="shipping-heading" />
            <div className="checkout-panel-body">
              <div className="checkout-section-label"><Icon name="gift" /><strong>Saved Addresses</strong></div>
              <p className="checkout-hint">Select a saved address or enter a new one below</p>
              {addressesError ? <div className="checkout-address-warning" role="status">Saved addresses could not be loaded. You can still enter an address manually.</div> : null}
              {addresses.length ? (
                <div className="checkout-address-list" aria-label="Saved addresses">
                  {savedAddresses.map((address) => (
                    <button key={address._id} type="button" aria-pressed={!manualAddress && selectedAddressId === address._id} className={`checkout-address-option${!manualAddress && selectedAddressId === address._id ? " is-selected" : ""}`} onClick={() => { setSelectedAddressId(address._id); setManualAddress(false); }}>
                      <span className="checkout-option-icon"><Icon name="pin" /></span><span className="checkout-address-copy"><strong>{address.name}</strong><span>{address.city}</span><small><Icon name="phone" /> {address.phone} <i /> <Icon name="building" /> {address.city}</small></span>
                      <span className="checkout-radio-mark" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ) : null}
              <button type="button" aria-pressed={manualAddress} className={`checkout-manual-toggle${manualAddress ? " is-selected" : ""}`} onClick={() => setManualAddress(true)}><span><Icon name="plus" /></span><span><strong>Use a different address</strong><small>Enter a new shipping address manually</small></span>{manualAddress ? <Icon name="check" /> : null}</button>

              {manualAddress ? (
                <div className="checkout-address-form">
                  <div className="checkout-delivery-info"><span><Icon name="info" /></span><div><strong>Delivery Information</strong><small>Please ensure your address is accurate for smooth delivery</small></div></div>
                  <label htmlFor="checkout-city">City <b>*</b></label>
                  <div className="checkout-input-wrap"><Icon name="building" /><input id="checkout-city" name="city" autoComplete="address-level2" placeholder="e.g. Cairo, Alexandria, Giza" required disabled={isSubmitting} /></div>
                  <label htmlFor="checkout-details">Street Address <b>*</b></label>
                  <div className="checkout-input-wrap is-textarea"><Icon name="pin" /><textarea id="checkout-details" name="details" autoComplete="street-address" placeholder="Street name, building number, floor, apartment..." required maxLength={300} disabled={isSubmitting} /></div>
                  <label htmlFor="checkout-phone">Phone Number <b>*</b></label>
                  <div className="checkout-input-wrap"><Icon name="phone" /><input id="checkout-phone" name="phone" type="tel" autoComplete="tel" placeholder="Phone number" required maxLength={30} disabled={isSubmitting} /></div>
                  <label className="checkout-save-address"><input type="checkbox" checked={saveAddress} onChange={(event) => setSaveAddress(event.target.checked)} disabled={isSubmitting} /> Save this address for future orders</label>
                  {saveAddress ? <><label htmlFor="checkout-address-name">Address name <b>*</b></label><input className="checkout-address-name" id="checkout-address-name" name="addressName" placeholder="Home, work, etc." required disabled={isSubmitting} /></> : null}
                </div>
              ) : null}
            </div>
          </section>

          <section className="checkout-panel checkout-payment-panel" aria-labelledby="payment-heading">
            <PanelHeading icon="card" title="Payment Method" subtitle="Choose how you’d like to pay" id="payment-heading" />
            <div className="checkout-panel-body checkout-payment-options">
              <label className={`checkout-payment-option${paymentMethod === "cash" ? " is-selected" : ""}`}>
                <input type="radio" name="paymentMethod" value="cash" checked={paymentMethod === "cash"} onChange={() => setPaymentMethod("cash")} disabled={isSubmitting} />
                <span className="checkout-payment-icon"><Icon name="cash" /></span><span className="checkout-payment-copy"><strong>Cash on Delivery</strong><small>Pay when your order arrives at your doorstep</small></span><span className="checkout-radio-mark">{paymentMethod === "cash" ? <Icon name="check" /> : null}</span>
              </label>
              <label className={`checkout-payment-option${paymentMethod === "card" ? " is-selected" : ""}`}>
                <input type="radio" name="paymentMethod" value="card" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} disabled={isSubmitting} />
                <span className="checkout-payment-icon"><Icon name="card" /></span><span className="checkout-payment-copy"><strong>Pay Online</strong><small>Secure payment with Credit/Debit Card via Stripe</small><span className="checkout-card-brands" aria-label="Visa, Mastercard and American Express">VISA&nbsp;&nbsp;●&nbsp;&nbsp;MC&nbsp;&nbsp;●&nbsp;&nbsp;AMEX</span></span><span className="checkout-radio-mark">{paymentMethod === "card" ? <Icon name="check" /> : null}</span>
              </label>
              <div className="checkout-secure-note"><span><Icon name="shield" /></span><div><strong>Secure &amp; Encrypted</strong><small>Your payment information is protected by Stripe</small></div></div>
            </div>
          </section>
        </div>

        <aside className="checkout-summary-card" aria-labelledby="checkout-summary-heading">
          <div className="checkout-summary-header"><h2 id="checkout-summary-heading"><Icon name="lock" /> Order Summary</h2><p>{itemCount} {itemCount === 1 ? "item" : "items"}</p></div>
          <div className="checkout-summary-content">
            <div className="checkout-summary-items" aria-label="Products in order">
              {cart.products.map((item) => (
                <div className="checkout-summary-item" key={item._id}>
                  <div className="checkout-summary-image">{item.product.imageCover ? <Image src={item.product.imageCover} alt="" fill sizes="56px" /> : <span aria-hidden="true">—</span>}</div>
                  <div className="checkout-summary-product"><strong>{item.product.title}</strong><small>{item.count} × {formatPrice(item.price)} EGP</small></div>
                  <b>{formatPrice(item.count * item.price)}</b>
                </div>
              ))}
            </div>
            <div className="checkout-summary-totals">
              <div><span>Subtotal</span><strong>{formatPrice(subtotal)} EGP</strong></div>
              {cart.totalAfterDiscount !== undefined ? <div><span>Discount</span><strong>−{formatPrice(Math.max(0, subtotal - cart.totalAfterDiscount))} EGP</strong></div> : null}
              <div><span><Icon name="truck" /> Shipping</span><strong className="checkout-shipping-note">Calculated at checkout</strong></div>
              <div className="checkout-grand-total"><strong>Total</strong><span>{formatPrice(total)} <small>EGP</small></span></div>
            </div>
            {error ? <p className="checkout-error" role="alert">{error}</p> : null}
            <button className="checkout-place-order" type="submit" disabled={isSubmitting || (!manualAddress && !chosenAddress)}>
              {isSubmitting ? <><span className="checkout-spinner" /> {paymentMethod === "cash" ? "Placing order…" : "Connecting to Stripe…"}</> : <><Icon name={paymentMethod === "cash" ? "lock" : "card"} /> {paymentMethod === "cash" ? "Place Order" : "Continue to Payment"}</>}
            </button>
            <div className="checkout-trust-row"><span><Icon name="shield" /> Secure</span><i /><span><Icon name="truck" /> Fast Delivery</span><i /><span><Icon name="return" /> Easy Returns</span></div>
          </div>
        </aside>
      </form>
    </div>
  );
}

function PanelHeading({ icon, title, subtitle, id }: { icon: "pin" | "card"; title: string; subtitle: string; id: string }) {
  return <div className="checkout-panel-header"><h2 id={id}><Icon name={icon} /> {title}</h2><p>{subtitle}</p></div>;
}

function CheckoutBreadcrumbs() {
  return <nav className="checkout-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/cart">Cart</Link><span>/</span><strong aria-current="page">Checkout</strong></nav>;
}

function formatPrice(value: number): string {
  return priceFormatter.format(value);
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
