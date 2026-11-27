import Image from "next/image";
import Link from "next/link";
import { CategorySection } from "@/components/home/category-section";
import { HeroCarousel, StoreBenefits } from "@/components/home/hero-carousel";
import { HomeHeader } from "@/components/home/home-header";
import { Icon } from "@/components/home/icon";
import { ProductCard, type HomeProduct } from "@/components/home/product-card";
import { getBrands } from "@/services/brands";
import { getCategories } from "@/services/categories";
import { getProducts } from "@/services/products";
import type { GetProductsParams, Product } from "@/types/product";

type HomeSearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function Home({
  searchParams,
}: {
  searchParams: HomeSearchParams;
}) {
  const query = await searchParams;
  const keyword = firstValue(query.keyword)?.trim();
  const brandId = firstValue(query.brand);
  const categoryId = firstValue(query.category);
  const requestedPage = Number(firstValue(query.page));
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const showAllCategories = firstValue(query.allCategories) === "true";

  const productParams: GetProductsParams = {
    limit: 40,
    page,
    ...(keyword ? { keyword } : {}),
    ...(brandId ? { brand: brandId } : {}),
    ...(categoryId ? { "category[in]": categoryId } : {}),
  };

  const [categoriesResult, brandsResult, productsResult] = await Promise.allSettled([
    getCategories({ limit: showAllCategories ? 40 : 10 }),
    getBrands({ limit: 8 }),
    getProducts(productParams),
  ]);

  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value.data : [];
  const brands = brandsResult.status === "fulfilled"
    ? brandsResult.value.data.map(({ _id, name }) => ({ _id, name }))
    : [];
  const products = productsResult.status === "fulfilled"
    ? productsResult.value.data.map(toHomeProduct)
    : [];

  const categoryError = categoriesResult.status === "rejected"
    ? getErrorMessage(categoriesResult.reason)
    : undefined;
  const brandError = brandsResult.status === "rejected"
    ? getErrorMessage(brandsResult.reason)
    : undefined;
  const productError = productsResult.status === "rejected"
    ? getErrorMessage(productsResult.reason)
    : undefined;
  const nextPage = productsResult.status === "fulfilled"
    ? productsResult.value.metadata.nextPage
    : undefined;

  return (
    <>
      <HomeHeader brands={brands} brandsError={brandError} keyword={keyword} />
      <main>
        <HeroCarousel categories={categories.map(({ _id, name, image }) => ({ _id, name, image }))} />
        <StoreBenefits />

        <div className="site-container home-content">
          <CategorySection
            categories={categories}
            error={categoryError}
            showAll={showAllCategories}
          />

          <PromotionBanners products={products} />

          <section className="content-section featured-section" id="featured" aria-labelledby="featured-heading">
            <div className="section-heading-row">
              <h2 className="section-heading" id="featured-heading"><span />Featured <em>Products</em></h2>
              {keyword || brandId || categoryId ? (
                <Link className="text-link" href="/">Clear filters <span aria-hidden="true">×</span></Link>
              ) : null}
            </div>

            {productError ? (
              <div className="section-feedback error-feedback" role="alert">
                <strong>Products could not load</strong>
                <span>{productError}</span>
              </div>
            ) : products.length === 0 ? (
              <div className="section-feedback empty-feedback">
                {keyword || brandId || categoryId
                  ? "No products match these filters. Try another search."
                  : "There are no products to show right now."}
              </div>
            ) : (
              <>
                <div className="product-grid">
                  {products.map((product) => <ProductCard key={product._id} product={product} />)}
                </div>
                {nextPage ? (
                  <div className="pagination-row">
                    <Link className="button button-secondary" href={makePageHref(query, nextPage)}>
                      Load More Products <Icon name="arrow" />
                    </Link>
                  </div>
                ) : null}
              </>
            )}
          </section>

          <ClosingFeatureSection />
        </div>
      </main>
      <SiteFooter brandError={brandError} />
    </>
  );
}

function PromotionBanners({ products }: { products: HomeProduct[] }) {
  const discounted = products.find((product) =>
    product.priceAfterDiscount > 0 && product.priceAfterDiscount < product.price,
  );
  const newest = [...products].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt),
  )[0];

  if (!discounted && !newest) {
    return null;
  }

  return (
    <section className="promo-grid" id="promotions" aria-label="Product highlights">
      {discounted ? (
        <article className="promo-card promo-card-green">
          <div className="promo-copy">
            <span className="promo-kicker">✦ Deal of the Day</span>
            <h2>{discounted.title}</h2>
            <p>{discounted.categoryName}</p>
            <strong className="promo-discount">
              {Math.round((1 - discounted.priceAfterDiscount / discounted.price) * 100)}% OFF
            </strong>
            <p className="promo-prices"><del>{formatPrice(discounted.price)} EGP</del> <b>{formatPrice(discounted.priceAfterDiscount)} EGP</b></p>
            <a className="promo-button" href="#featured">Shop Now <span aria-hidden="true">→</span></a>
          </div>
          {discounted.imageCover ? (
            <div className="promo-image"><Image src={discounted.imageCover} alt="" fill sizes="(max-width: 760px) 32vw, 210px" /></div>
          ) : null}
        </article>
      ) : null}

      {newest ? (
        <article className="promo-card promo-card-coral">
          <div className="promo-copy">
            <span className="promo-kicker">✦ New Arrival</span>
            <h2>{newest.title}</h2>
            <p>{newest.categoryName}</p>
            <strong className="promo-discount">Freshly added</strong>
            <p className="promo-prices"><b>{formatPrice(newest.priceAfterDiscount > 0 && newest.priceAfterDiscount < newest.price ? newest.priceAfterDiscount : newest.price)} EGP</b></p>
            <a className="promo-button" href="#featured">Explore Now <span aria-hidden="true">→</span></a>
          </div>
          {newest.imageCover ? (
            <div className="promo-image"><Image src={newest.imageCover} alt="" fill sizes="(max-width: 760px) 32vw, 210px" /></div>
          ) : null}
        </article>
      ) : null}
    </section>
  );
}

function ClosingFeatureSection() {
  return (
    <section className="closing-feature" aria-labelledby="closing-heading">
      <div className="closing-copy">
        <span className="closing-kicker"><Icon name="gift" /> FreshCart picks</span>
        <h2 id="closing-heading">Get the Freshest Updates <em>Delivered Free</em></h2>
        <p>Browse new finds and everyday essentials from the latest catalog.</p>
        <div className="closing-pills" aria-label="Store features">
          <span>Fresh picks</span><span>Easy browsing</span><span>Secure checkout</span>
        </div>
        <a className="button button-primary" href="#featured">Explore Products <Icon name="arrow" /></a>
      </div>
      <aside className="mobile-app-card">
        <span className="app-card-label">SHOP ONLINE</span>
        <h3>Make everyday shopping easier</h3>
        <p>Discover more products and save your favourites as you shop.</p>
        <a href="#categories">Browse Categories <Icon name="arrow" /></a>
      </aside>
    </section>
  );
}

function SiteFooter({ brandError }: { brandError?: string }) {
  return (
    <footer className="site-footer">
      <div className="footer-benefits">
        <div className="site-container footer-benefits-grid">
          <span><Icon name="truck" /><b>Free Shipping</b><small>On orders over 500 EGP</small></span>
          <span><Icon name="return" /><b>Easy Returns</b><small>14-day return policy</small></span>
          <span><Icon name="shield" /><b>Secure Payment</b><small>Safe checkout</small></span>
          <span><Icon name="support" /><b>24/7 Support</b><small>Here to help</small></span>
        </div>
      </div>
      <div className="site-container footer-main">
        <div className="footer-about">
          <Link className="brand-mark brand-mark-footer" href="/">
            <span className="brand-mark-icon"><Icon name="cart" /></span><span>Fresh<span>Cart</span></span>
          </Link>
          <p>Shop quality products across fashion, electronics, home and more.</p>
        </div>
        <FooterLinkColumn title="Shop" links={[
          { label: "All Products", href: "#featured" },
          { label: "Categories", href: "#categories" },
          { label: "Promotions", href: "#promotions" },
        ]} />
        <FooterLinkColumn title="Account" links={[
          { label: "Sign In", href: "/login" },
          { label: "Browse Products", href: "#featured" },
          { label: "Explore Categories", href: "#categories" },
        ]} />
        <div className="footer-link-column" id="support">
          <h3>Support</h3>
          <span className="footer-muted">Need help? Support is available anytime.</span>
          {brandError ? <span className="footer-muted" role="status">Brands are temporarily unavailable.</span> : null}
        </div>
        <FooterLinkColumn title="Discover" links={[
          { label: "Latest Offers", href: "#promotions" },
          { label: "Featured Products", href: "#featured" },
          { label: "Shop by Category", href: "#categories" },
        ]} />
      </div>
      <div className="site-container footer-bottom"><span>© {new Date().getFullYear()} FreshCart. All rights reserved.</span><span>Visa&nbsp;&nbsp; Mastercard&nbsp;&nbsp; PayPal</span></div>
    </footer>
  );
}

function FooterLinkColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav className="footer-link-column" aria-label={title}>
      <h3>{title}</h3>
      {links.map((link) => <a key={link.label} href={link.href}>{link.label}</a>)}
      {links.length === 0 ? <span className="footer-muted">Unavailable right now</span> : null}
    </nav>
  );
}

function toHomeProduct(product: Product): HomeProduct {
  return {
    _id: product._id,
    title: product.title,
    imageCover: product.imageCover,
    price: product.price,
    priceAfterDiscount: product.priceAfterDiscount,
    ratingsAverage: product.ratingsAverage,
    ratingsQuantity: product.ratingsQuantity,
    categoryName: product.category.name,
    brandName: product.brand.name,
    description: product.description,
    quantity: product.quantity,
    createdAt: product.createdAt,
  };
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Please try again in a moment.";
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-EG", { maximumFractionDigits: 0 }).format(price);
}

function makePageHref(
  query: Record<string, string | string[] | undefined>,
  page: number,
): string {
  const params = new URLSearchParams();
  for (const [key, rawValue] of Object.entries(query)) {
    for (const value of Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : []) {
      params.append(key, value);
    }
  }
  params.set("page", String(page));
  return `/?${params.toString()}#featured`;
}
