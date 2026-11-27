import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";
import { SignupForm } from "@/components/auth/signup-form";
import { SignupWelcome } from "@/components/auth/signup-welcome";
import { getBrands } from "@/services/brands";
import { getAllReviews } from "@/services/review.service";

export default async function SignupPage() {
  const [brandsResult, reviewsResult] = await Promise.allSettled([
    getBrands({ limit: 8 }),
    getAllReviews({ limit: 1 }),
  ]);

  const brands = brandsResult.status === "fulfilled"
    ? brandsResult.value.data.map(({ _id, name }) => ({ _id, name }))
    : [];
  const brandsError = brandsResult.status === "rejected" ? getErrorMessage(brandsResult.reason) : undefined;
  const testimonial = reviewsResult.status === "fulfilled" ? reviewsResult.value.data[0] : undefined;
  const reviewError = reviewsResult.status === "rejected" ? getErrorMessage(reviewsResult.reason) : undefined;

  return (
    <>
      <HomeHeader brands={brands} brandsError={brandsError} />
      <main className="signup-page">
        <div className="site-container signup-layout">
          <SignupWelcome testimonial={testimonial} reviewError={reviewError} />
          <section className="signup-card" aria-labelledby="signup-heading">
            <h1 id="signup-heading">Create Your Account</h1>
            <p className="signup-card-intro">Start your fresh journey with us today</p>
            <SignupForm />
          </section>
        </div>
      </main>
      <StoreFooter />
    </>
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Please try again later.";
}
