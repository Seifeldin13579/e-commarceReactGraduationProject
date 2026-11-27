"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Order, PopulatedOrderCartItem } from "@/types/order";
import { Icon } from "@/components/home/icon";

export function OrdersPage({ orders, error }: { orders: Order[]; error?: string }) {
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(() => new Set());
  function toggleOrder(id: string) {
    setExpandedOrders((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <div className="site-container orders-container">
      <nav className="orders-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>My Orders</span></nav>
      <div className="orders-title-row"><div><h1><span><Icon name="box" /></span>My Orders</h1><p>{error ? "Track and manage your orders" : `Track and manage your ${orders.length} ${orders.length === 1 ? "order" : "orders"}`}</p></div><Link className="orders-continue-link" href="/products"><Icon name="lock" />Continue Shopping</Link></div>

      {error ? <div className="section-feedback error-feedback" role="alert"><strong>Orders could not load</strong><span>{error}</span><Link href="/orders">Try again</Link></div> : orders.length === 0 ? (
        <section className="orders-empty" role="status"><span><Icon name="box" /></span><h2>No orders yet</h2><p>Your completed purchases will appear here.</p><Link href="/products" className="orders-primary-link">Start Shopping</Link></section>
      ) : (
        <div className="orders-list">
          {orders.map((order) => <OrderCard key={order._id} order={order} isExpanded={expandedOrders.has(order._id)} onToggle={() => toggleOrder(order._id)} />)}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order, isExpanded, onToggle }: { order: Order; isExpanded: boolean; onToggle: () => void }) {
  const firstItem = order.cartItems[0];
  const status = order.isDelivered ? "Delivered" : "Processing";
  const preview = firstItem?.product;

  return (
    <article className={`order-card${isExpanded ? " is-expanded" : ""}`}>
      <div className="order-card-summary">
        {preview ? <span className="order-preview-image"><Image src={preview.imageCover} alt="" fill sizes="90px" /></span> : <span className="order-preview-image order-preview-fallback"><Icon name="box" /></span>}
        {order.cartItems.length > 1 ? <span className="order-extra-count">+{order.cartItems.length - 1}</span> : null}
        <div className="order-summary-main">
          <span className={`order-status ${order.isDelivered ? "is-delivered" : "is-processing"}`}><Icon name={order.isDelivered ? "check" : "info"} />{status}</span>
          <h2><span>#</span> {order.id}</h2>
          <div className="order-meta"><span><Icon name="gift" />{formatDate(order.createdAt)}</span><i /><span><Icon name="box" />{order.cartItems.length} {order.cartItems.length === 1 ? "item" : "items"}</span>{order.shippingAddress?.city ? <><i /><span><Icon name="pin" />{order.shippingAddress.city}</span></> : null}</div>
          <strong className="order-total">{formatMoney(order.totalOrderPrice)} <small>EGP</small></strong>
        </div>
        <span className={`order-payment-icon ${order.paymentMethodType === "cash" ? "is-cash" : "is-card"}`} aria-label={order.paymentMethodType === "cash" ? "Cash payment" : "Card payment"}><Icon name={order.paymentMethodType === "cash" ? "cash" : "card"} /></span>
        <button className="order-details-toggle" type="button" onClick={onToggle} aria-expanded={isExpanded}>
          {isExpanded ? <>Hide <span className="order-chevron is-open">⌄</span></> : <>Details <span className="order-chevron">⌄</span></>}
        </button>
      </div>
      {isExpanded ? <div className="order-expanded-content">
        <h3 className="order-section-title"><span><Icon name="receipt" /></span>Order Items</h3>
        <div className="order-items">{order.cartItems.map((item) => <OrderItem key={item._id} item={item} />)}</div>
        <div className="order-detail-columns">
          <section className="order-address-card"><h3><span><Icon name="pin" /></span>Delivery Address</h3>{order.shippingAddress ? <><strong>{order.shippingAddress.city}</strong><p>{order.shippingAddress.details}</p>{order.shippingAddress.postalCode ? <p>{order.shippingAddress.postalCode}</p> : null}<p className="order-address-phone"><Icon name="phone" />{order.shippingAddress.phone}</p></> : <p>Delivery address is unavailable.</p>}</section>
          <section className="order-cost-card"><h3><span><Icon name="info" /></span>Order Summary</h3><div><span>Subtotal</span><span>{formatMoney(order.totalOrderPrice - order.shippingPrice - order.taxPrice)} EGP</span></div><div><span>Shipping</span><span>{order.shippingPrice === 0 ? "Free" : `${formatMoney(order.shippingPrice)} EGP`}</span></div>{order.taxPrice > 0 ? <div><span>Tax</span><span>{formatMoney(order.taxPrice)} EGP</span></div> : null}<div className="order-cost-total"><strong>Total</strong><strong>{formatMoney(order.totalOrderPrice)} EGP</strong></div></section>
        </div>
      </div> : null}
    </article>
  );
}

function OrderItem({ item }: { item: PopulatedOrderCartItem }) {
  return <div className="order-item-row"><span className="order-item-image"><Image src={item.product.imageCover} alt={item.product.title} fill sizes="66px" /></span><div><strong>{item.product.title}</strong><small>{item.count} × {formatMoney(item.price)} EGP</small></div><b>{formatMoney(item.count * item.price)}<small>EGP</small></b></div>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function formatMoney(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value);
}
