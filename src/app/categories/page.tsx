import Link from "next/link";
import { HomeHeader } from "@/components/home/home-header";
import { Icon } from "@/components/home/icon";
import { StoreFooter } from "@/components/home/store-footer";
import { CategoryCard } from "@/components/categories/category-card";
import { getBrands } from "@/services/brands";
import { getCategories } from "@/services/categories";
import { getSubCategories } from "@/services/subcategories";

export default async function CategoriesPage() {
  const [brandsResult, categoriesResult, subcategoriesResult] = await Promise.allSettled([
    getBrands({ limit: 100 }),
    getCategories({ limit: 100 }),
    getSubCategories({ limit: 100 }),
  ]);

  const brands = brandsResult.status === "fulfilled"
    ? brandsResult.value.data.map(({ _id, name }) => ({ _id, name }))
    : [];
  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value.data : [];
  const subcategories = subcategoriesResult.status === "fulfilled" ? subcategoriesResult.value.data : [];
  const categoryError = categoriesResult.status === "rejected" ? errorMessage(categoriesResult.reason) : undefined;
  const brandError = brandsResult.status === "rejected" ? errorMessage(brandsResult.reason) : undefined;
  const subcategoryError = subcategoriesResult.status === "rejected" ? errorMessage(subcategoriesResult.reason) : undefined;

  return (
    <>
      <HomeHeader brands={brands} brandsError={brandError} catalogHref="/products" brandHref="/products" shopHref="/products" />
      <main>
        <section className="category-page-hero" aria-labelledby="category-page-heading">
          <div className="site-container category-page-hero-inner">
            <nav className="category-page-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Categories</span></nav>
            <div className="category-page-title-row"><span className="category-page-title-icon"><Icon name="layers" /></span><div><h1 id="category-page-heading">All Categories</h1><p>Browse our wide range of product categories</p></div></div>
          </div>
        </section>
        <section className="site-container category-page-content" aria-labelledby="category-page-heading">
          {categoryError ? (
            <div className="section-feedback error-feedback" role="alert"><strong>Categories could not load</strong><span>{categoryError}</span><Link href="/categories">Try again</Link></div>
          ) : categories.length === 0 ? (
            <div className="section-feedback empty-feedback" role="status">There are no categories available right now.</div>
          ) : (
            <>
              {subcategoryError ? <p className="category-subcategory-notice" role="status">Subcategory details are temporarily unavailable.</p> : null}
              <div className="category-page-grid">
                {categories.map((category) => (
                  <CategoryCard
                    key={category._id}
                    category={category}
                    subcategories={subcategories.filter((subcategory) => subcategory.category === category._id)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>
      <StoreFooter />
    </>
  );
}

function errorMessage(reason: unknown) {
  return reason instanceof Error ? reason.message : "Please try again in a moment.";
}
