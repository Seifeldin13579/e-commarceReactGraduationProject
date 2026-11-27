import Link from "next/link";
import { AuthIllustration } from "@/components/auth/auth-illustration";
import { SignInForm } from "@/components/auth/signin-form";
import { Icon } from "@/components/home/icon";

type LoginSearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: LoginSearchParams;
}) {
  const params = await searchParams;
  const nextPath = firstValue(params.next);

  return (
    <>
      <LoginHeader />
      <main className="auth-page">
        <div className="auth-layout">
          <AuthIllustration />
          <section className="auth-card" aria-labelledby="signin-title">
            <Link className="auth-card-brand" href="/" aria-label="FreshCart home">
              Fresh<span>Cart</span>
            </Link>
            <h1 id="signin-title">Welcome Back!</h1>
            <p className="auth-intro">Sign in to continue your fresh shopping experience</p>
            <SignInForm nextPath={nextPath} />
          </section>
        </div>
      </main>
      <LoginFooter />
    </>
  );
}

function LoginHeader() {
  return (
    <header className="auth-header">
      <div className="auth-topbar">
        <div className="auth-container auth-topbar-inner">
          <div className="auth-topbar-promos">
            <span><Icon name="truck" /> Free Shipping on Orders 500 EGP</span>
            <span><Icon name="gift" /> New Arrivals Daily</span>
          </div>
          <div className="auth-topbar-links">
            <a href="tel:+18001234567"><Icon name="phone" /> +1 (800) 123-4567</a>
            <a href="mailto:support@freshcart.com">✉ support@freshcart.com</a>
            <span className="auth-topbar-divider" />
            <Link href="/login"><Icon name="user" /> Sign In</Link>
            <Link href="/signup"><Icon name="user" /> Sign Up</Link>
          </div>
        </div>
      </div>
      <div className="auth-main-nav">
        <div className="auth-container auth-nav-inner">
          <Link className="brand-mark" href="/" aria-label="FreshCart home">
            <span className="brand-mark-icon"><Icon name="cart" /></span>
            <span>Fresh<span>Cart</span></span>
          </Link>
          <form className="site-search auth-search" action="/" method="get" role="search">
            <label className="visually-hidden" htmlFor="auth-search">Search products</label>
            <input id="auth-search" type="search" name="keyword" placeholder="Search for products, brands and more..." />
            <button type="submit" aria-label="Search products"><Icon name="search" /></button>
          </form>
          <nav className="auth-nav-links" aria-label="Main navigation">
            <Link href="/">Home</Link>
            <Link href="/#featured">Shop</Link>
            <Link href="/#categories">Categories</Link>
            <Link href="/#featured">Brands</Link>
          </nav>
          <div className="auth-support-label"><span><Icon name="support" /></span><small>Support<strong>24/7 Help</strong></small></div>
          <Link className="auth-nav-signin" href="/login"><Icon name="user" /> Sign In</Link>
          <details className="auth-mobile-menu">
            <summary aria-label="Open navigation"><Icon name="menu" /></summary>
            <nav className="auth-mobile-menu-panel" aria-label="Mobile navigation">
              <Link href="/">Home</Link>
              <Link href="/#featured">Shop</Link>
              <Link href="/#categories">Categories</Link>
              <Link href="/signup">Create Account</Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

function LoginFooter() {
  return (
    <footer className="auth-footer">
      <section className="auth-footer-benefits" aria-label="Shopping benefits">
        <div className="auth-container auth-footer-benefits-grid">
          <Benefit icon="truck" title="Free Shipping" description="On orders over 500 EGP" />
          <Benefit icon="return" title="Easy Returns" description="14-day return policy" />
          <Benefit icon="shield" title="Secure Payment" description="100% secure checkout" />
          <Benefit icon="support" title="24/7 Support" description="Contact us anytime" />
        </div>
      </section>
      <div className="auth-footer-main">
        <div className="auth-container auth-footer-columns">
          <div className="auth-footer-about">
            <Link className="brand-mark brand-mark-footer" href="/">
              <span className="brand-mark-icon"><Icon name="cart" /></span><span>Fresh<span>Cart</span></span>
            </Link>
            <p>FreshCart is your one-stop destination for quality products. From fashion to electronics, we bring you the best brands at competitive prices with a seamless shopping experience.</p>
            <a href="tel:+18001234567"><Icon name="phone" /> +1 (800) 123-4567</a>
            <a href="mailto:support@freshcart.com">✉ support@freshcart.com</a>
          </div>
          <FooterColumn title="Shop" links={[["All Products", "/#featured"], ["Categories", "/#categories"], ["Brands", "/#featured"]]} />
          <FooterColumn title="Account" links={[["My Account", "/login"], ["Order History", "/login"], ["Wishlist", "/login"], ["Shopping Cart", "/cart"], ["Sign In", "/login"], ["Create Account", "/signup"]]} />
          <FooterColumn title="Support" links={[["Contact Us", "mailto:support@freshcart.com"], ["Help Center", "mailto:support@freshcart.com"], ["Shipping Info", "/#promotions"], ["Returns & Refunds", "/#promotions"]]} />
          <FooterColumn title="Legal" links={[["Privacy Policy", "/"], ["Terms of Service", "/"], ["Cookie Policy", "/"]]} />
        </div>
        <div className="auth-container auth-footer-bottom"><span>© {new Date().getFullYear()} FreshCart. All rights reserved.</span><span>▣ &nbsp;Visa&nbsp;&nbsp;&nbsp; ▣ &nbsp;Mastercard&nbsp;&nbsp;&nbsp; ▣ &nbsp;PayPal</span></div>
      </div>
    </footer>
  );
}

function Benefit({ icon, title, description }: { icon: "truck" | "return" | "shield" | "support"; title: string; description: string }) {
  return <span className="auth-benefit"><Icon name={icon} /><span><b>{title}</b><small>{description}</small></span></span>;
}

function FooterColumn({ title, links }: { title: string; links: [string, string][] }) {
  return <nav className="auth-footer-column" aria-label={title}><h2>{title}</h2>{links.map(([label, href]) => <Link href={href} key={label}>{label}</Link>)}</nav>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
