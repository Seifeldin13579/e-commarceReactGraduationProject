"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Brand } from "@/types/brand";
import { useAuthSession } from "@/providers/auth-session-provider";
import { getLoggedUserCart } from "@/services/cart.service";
import { getWishlist } from "@/services/wishlist.service";
import { Icon } from "@/components/home/icon";

interface HomeHeaderProps {
  brands: Pick<Brand, "_id" | "name">[];
  brandsError?: string;
  keyword?: string;
  catalogHref?: string;
  brandHref?: string;
  shopHref?: string;
}

type QuickPanel = "wishlist" | null;

export function HomeHeader({ brands, brandsError, keyword = "", catalogHref = "/", brandHref = catalogHref, shopHref = catalogHref === "/" ? "/#featured" : `${catalogHref}#products` }: HomeHeaderProps) {
  const router = useRouter();
  const { user, isLoading, signOut } = useAuthSession();
  const [quickPanel, setQuickPanel] = useState<QuickPanel>(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isLoadingCounts, setIsLoadingCounts] = useState(false);
  const [countError, setCountError] = useState("");
  const [panelMessage, setPanelMessage] = useState("");
  const [isFetchingPanel, setIsFetchingPanel] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileDrawerCloseRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLElement>(null);
  const userId = user?.id;

  useEffect(() => {
    const handleCartCount = (event: Event) => {
      const detail = (event as CustomEvent<number>).detail;
      if (typeof detail === "number") setCartCount(detail);
    };

    window.addEventListener("cart-count-update", handleCartCount);
    return () => window.removeEventListener("cart-count-update", handleCartCount);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (!userId) {
      setCartCount(0);
      setWishlistCount(0);
      setIsLoadingCounts(false);
      setCountError("");
      return;
    }

    let isCurrent = true;
    setIsLoadingCounts(true);
    setCountError("");
    void Promise.allSettled([getLoggedUserCart(), getWishlist()]).then(([cartResult, wishlistResult]) => {
      if (!isCurrent) return;
      const errors: string[] = [];
      if (cartResult.status === "fulfilled") setCartCount(cartResult.value.numOfCartItems);
      else errors.push(cartResult.reason instanceof Error ? cartResult.reason.message : "Cart count is unavailable.");
      if (wishlistResult.status === "fulfilled") setWishlistCount(wishlistResult.value.count);
      else errors.push(wishlistResult.reason instanceof Error ? wishlistResult.reason.message : "Wishlist count is unavailable.");
      setCountError(errors.join(" "));
      setIsLoadingCounts(false);
    });

    return () => { isCurrent = false; };
  }, [isLoading, userId]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    mobileDrawerCloseRef.current?.focus();
    function handleDrawerKeys(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(mobileDrawerRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), summary, [tabindex]:not([tabindex="-1"])',
      ) ?? []).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", handleDrawerKeys);
    return () => {
      window.removeEventListener("keydown", handleDrawerKeys);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [isMobileMenuOpen]);

  async function openPanel() {
    if (quickPanel === "wishlist") {
      setQuickPanel(null);
      return;
    }

    setQuickPanel("wishlist");
    setPanelMessage("");
    setIsFetchingPanel(true);

    try {
      const wishlist = await getWishlist();
      setWishlistCount(wishlist.count);
      setPanelMessage(
        wishlist.count === 0
          ? "Your wishlist is empty."
          : `${wishlist.count} saved product${wishlist.count === 1 ? "" : "s"}.`,
      );
    } catch (error) {
      setPanelMessage(
        error instanceof Error ? error.message : "Could not load this right now.",
      );
    } finally {
      setIsFetchingPanel(false);
    }
  }

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await signOut();
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="site-header">
      <div className="announcement-bar">
        <div className="site-container announcement-inner">
          <div className="announcement-note">
            <span className="announcement-chip"><Icon name="truck" /> Free Shipping on Orders 500 EGP</span>
            <span className="announcement-chip"><Icon name="gift" /> New Arrivals Daily</span>
          </div>
          <div className="announcement-account">
            {isLoading ? (
              <span className="account-loading" aria-label="Checking account" />
            ) : user ? (
              <>
                <span className="announcement-user"><Icon name="user" /> {user.name}</span>
                <button type="button" onClick={handleSignOut} disabled={isSigningOut}>
                  <Icon name="logout" /> {isSigningOut ? "Signing out" : "Sign Out"}
                </button>
              </>
            ) : (
              <>
                <Link href="/login"><Icon name="user" /> Sign In</Link>
                <Link href="/signup"><Icon name="user" /> Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="main-nav-wrap">
        <div className="site-container main-nav">
          <Link className="brand-mark" href="/" aria-label="FreshCart home">
            <span className="brand-mark-icon"><Icon name="cart" /></span>
            <span>Fresh<span>Cart</span></span>
          </Link>

          <form className="site-search" action={catalogHref} method="get" role="search">
            <label className="visually-hidden" htmlFor="home-search">Search the catalog</label>
            <input
              id="home-search"
              type="search"
              name="keyword"
              defaultValue={keyword}
              placeholder="Search for products, brands and more..."
            />
            <button type="submit" aria-label="Search products"><Icon name="search" /></button>
          </form>

          <nav className="primary-links" aria-label="Main navigation">
            <Link href="/">Home</Link>
            <Link href={shopHref}>Shop</Link>
            <Link href="/categories">Categories <Icon name="chevron" /></Link>
            <details className="brands-menu">
              <summary>Brands <Icon name="chevron" /></summary>
              <div className="brands-menu-popover">
                {brandsError ? <span className="menu-error" role="alert">Brands could not load: {brandsError}</span> : brands.length > 0 ? brands.map((brand) => (
                  <Link key={brand._id} href={`${brandHref}?brand=${encodeURIComponent(brand._id)}`}>
                    {brand.name}
                  </Link>
                )) : <span className="menu-empty">No brands available.</span>}
              </div>
            </details>
          </nav>

          <div className="nav-actions">
            <div className="help-label"><span><Icon name="support" /></span><small>Support<strong>24/7 Help</strong></small></div>
            <button
              className={`icon-action${quickPanel === "wishlist" ? " is-active" : ""}`}
              type="button"
              onClick={() => void openPanel()}
              aria-label="Open wishlist"
              aria-expanded={quickPanel === "wishlist"}
            >
              <Icon name="heart" />
              {wishlistCount > 0 ? <span className="action-count">{wishlistCount}</span> : null}
            </button>
            <Link
              className="icon-action"
              href="/cart"
              aria-label="Open cart"
            >
              <Icon name="cart" />
              {cartCount > 0 ? <span className="action-count">{cartCount}</span> : null}
            </Link>
            {quickPanel ? (
              <div className="quick-panel" role="status" aria-live="polite">
                <button className="quick-panel-close" type="button" onClick={() => setQuickPanel(null)} aria-label="Close panel">×</button>
                <strong>Your Wishlist</strong>
                <p>{isFetchingPanel ? "Loading your latest items…" : panelMessage}</p>
              </div>
            ) : null}
          </div>

          <button className="mobile-menu-toggle" type="button" aria-label="Open navigation" aria-expanded={isMobileMenuOpen} onClick={() => setIsMobileMenuOpen(true)}>
            <Icon name="menu" />
          </button>
        </div>
      </div>
      {isMobileMenuOpen ? (
        <div className="mobile-drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsMobileMenuOpen(false); }}>
          <aside ref={mobileDrawerRef} className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div className="mobile-drawer-heading">
              <Link className="brand-mark" href="/" onClick={() => setIsMobileMenuOpen(false)}><span className="brand-mark-icon"><Icon name="cart" /></span><span>Fresh<span>Cart</span></span></Link>
              <button ref={mobileDrawerCloseRef} type="button" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close navigation">×</button>
            </div>
            <form className="site-search mobile-drawer-search" action={catalogHref} method="get" role="search">
              <label className="visually-hidden" htmlFor="mobile-menu-search">Search products</label>
              <input id="mobile-menu-search" type="search" name="keyword" placeholder="Search products..." />
              <button type="submit" aria-label="Search products"><Icon name="search" /></button>
            </form>
            <nav className="mobile-drawer-links" aria-label="Mobile main navigation">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              <Link href={shopHref} onClick={() => setIsMobileMenuOpen(false)}>Shop</Link>
              <Link href="/categories" onClick={() => setIsMobileMenuOpen(false)}>Categories</Link>
              <details>
                <summary>Brands <Icon name="chevron" /></summary>
                <div>{brandsError ? <span className="menu-error" role="alert">Brands could not load.</span> : brands.length > 0 ? brands.map((brand) => <Link key={brand._id} href={`${brandHref}?brand=${encodeURIComponent(brand._id)}`} onClick={() => setIsMobileMenuOpen(false)}>{brand.name}</Link>) : <span className="menu-empty">No brands available.</span>}</div>
              </details>
            </nav>
            <div className="mobile-drawer-actions">
              <button type="button" onClick={() => { setIsMobileMenuOpen(false); void openPanel(); }}><span><Icon name="heart" /> Wishlist</span>{isLoadingCounts ? <i aria-label="Loading wishlist count">…</i> : wishlistCount > 0 ? <b>{wishlistCount}</b> : null}</button>
              <Link href="/cart" onClick={() => setIsMobileMenuOpen(false)}><span><Icon name="cart" /> Cart</span>{isLoadingCounts ? <i aria-label="Loading cart count">…</i> : cartCount > 0 ? <b>{cartCount}</b> : null}</Link>
              {countError ? <p className="mobile-drawer-error" role="alert">{countError}</p> : null}
            </div>
            <div className="mobile-drawer-account">
              {isLoading ? <span className="account-loading" aria-label="Checking account" /> : user ? <><span><Icon name="user" /> {user.name}</span><button type="button" onClick={() => void handleSignOut()} disabled={isSigningOut}><Icon name="logout" /> {isSigningOut ? "Signing out…" : "Sign Out"}</button></> : <><Link href="/login" onClick={() => setIsMobileMenuOpen(false)}><Icon name="user" /> Sign In</Link><Link href="/signup" onClick={() => setIsMobileMenuOpen(false)}><Icon name="user" /> Sign Up</Link></>}
            </div>
            <a className="mobile-drawer-support" href="mailto:support@freshcart.com"><span><Icon name="support" /></span><small>Need Help?<strong>Contact Support</strong></small></a>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
