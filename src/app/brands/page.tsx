import Link from "next/link";
import { BrandCard } from "@/components/brands/brand-card";
import { HomeHeader } from "@/components/home/home-header";
import { Icon } from "@/components/home/icon";
import { StoreFooter } from "@/components/home/store-footer";
import { getBrands } from "@/services/brands";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function BrandsPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const keyword = firstValue(query.keyword)?.trim();
  const requestedPage = Number(firstValue(query.page));
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [brandsResult, navBrandsResult] = await Promise.allSettled([
    getBrands({ limit: 40, page, ...(keyword ? { keyword } : {}) }),
    getBrands({ limit: 100 }),
  ]);

  const brands = brandsResult.status === "fulfilled" ? brandsResult.value.data : [];
  const navBrands = navBrandsResult.status === "fulfilled"
    ? navBrandsResult.value.data.map(({ _id, name }) => ({ _id, name }))
    : [];
  const error = brandsResult.status === "rejected" ? errorMessage(brandsResult.reason) : undefined;
  const navError = navBrandsResult.status === "rejected" ? errorMessage(navBrandsResult.reason) : undefined;
  const metadata = brandsResult.status === "fulfilled" ? brandsResult.value.metadata : undefined;
  const results = brandsResult.status === "fulfilled" ? brandsResult.value.results : undefined;

  return (
    <>
      <HomeHeader brands={navBrands} brandsError={navError} catalogHref="/brands" brandHref="/products" shopHref="/products#products" />
      <main>
        <section className="brands-hero" aria-labelledby="brands-heading">
          <div className="site-container brands-hero-inner">
            <nav className="brands-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Brands</span></nav>
            <div className="brands-title-row"><span className="brands-title-icon"><Icon name="tag" /></span><div><h1 id="brands-heading">Top Brands</h1><p>Shop from your favorite brands</p></div></div>
          </div>
        </section>
        <section className="site-container brands-content" aria-label="Brands">
          {error ? (
            <div className="section-feedback error-feedback" role="alert"><strong>Brands could not load</strong><span>{error}</span><Link href={brandsHref(query)}>Try again</Link></div>
          ) : brands.length === 0 ? (
            <div className="section-feedback empty-feedback" role="status">{keyword ? `No brands match “${keyword}”. Try another search.` : "There are no brands available right now."}</div>
          ) : (
            <>
              <p className="brands-result-count">{results} {results === 1 ? "brand" : "brands"}</p>
              <div className="brands-grid">
                {brands.map((brand) => <BrandCard key={brand._id} id={brand._id} name={brand.name} image={brand.image} />)}
              </div>
              {metadata && metadata.numberOfPages > 1 ? <nav className="catalog-pagination" aria-label="Brand pages">
                {page > 1 ? <Link className="button button-secondary" href={brandsHref(query, page - 1)}>Previous</Link> : <span />}
                <span>Page {metadata.currentPage} of {metadata.numberOfPages}</span>
                {metadata.nextPage ? <Link className="button button-primary" href={brandsHref(query, metadata.nextPage)}>Next <Icon name="arrow" /></Link> : <span />}
              </nav> : null}
            </>
          )}
        </section>
      </main>
      <StoreFooter />
    </>
  );
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function brandsHref(query: Record<string, string | string[] | undefined>, page?: number): string {
  const params = new URLSearchParams();
  if (query.keyword) params.set("keyword", firstValue(query.keyword) ?? "");
  if (page && page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/brands?${search}` : "/brands";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Please try again in a moment.";
}
