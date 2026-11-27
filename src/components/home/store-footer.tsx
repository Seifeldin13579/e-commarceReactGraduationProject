import Link from "next/link";
import { Icon } from "@/components/home/icon";

export function StoreFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-benefits">
        <div className="site-container footer-benefits-grid">
          <span><Icon name="truck" /><b>Free Shipping</b><small>On orders over 500 EGP</small></span>
          <span><Icon name="return" /><b>Easy Returns</b><small>14-day return policy</small></span>
          <span><Icon name="shield" /><b>Secure Payment</b><small>100% secure checkout</small></span>
          <span><Icon name="support" /><b>24/7 Support</b><small>Contact us anytime</small></span>
        </div>
      </div>
      <div className="site-container footer-main">
        <div className="footer-about">
          <Link className="brand-mark brand-mark-footer" href="/">
            <span className="brand-mark-icon"><Icon name="cart" /></span><span>Fresh<span>Cart</span></span>
          </Link>
          <p>FreshCart is your one-stop destination for quality products from fashion to electronics and more.</p>
          <a href="mailto:support@freshcart.com"><Icon name="support" /> Contact Support</a>
        </div>
        <FooterColumn title="Shop" links={[["All Products", "/products"], ["Categories", "/categories"], ["Brands", "/brands"]]} />
        <FooterColumn title="Account" links={[["My Account", "/profile/addresses"], ["Order History", "/orders"], ["Wishlist", "/login"], ["Shopping Cart", "/cart"]]} />
        <FooterColumn title="Support" links={[["Contact Us", "mailto:support@freshcart.com"], ["Help Center", "mailto:support@freshcart.com"], ["Shipping Info", "/#promotions"], ["Returns & Refunds", "/#promotions"]]} />
        <FooterColumn title="Legal" links={[["Privacy Policy", "/"], ["Terms of Service", "/"], ["Cookie Policy", "/"]]} />
      </div>
      <div className="site-container footer-bottom"><span>© {new Date().getFullYear()} FreshCart. All rights reserved.</span><span>Visa&nbsp;&nbsp; Mastercard&nbsp;&nbsp; PayPal</span></div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: [string, string][] }) {
  return <nav className="footer-link-column" aria-label={title}><h3>{title}</h3>{links.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</nav>;
}
