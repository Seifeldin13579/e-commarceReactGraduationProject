import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ResetPasswordIllustration } from "@/components/auth/reset-password-illustration";
import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";
import { getBrands } from "@/services/brands";

export default async function ForgotPasswordPage() {
  let brands: { _id: string; name: string }[] = [];
  let brandsError: string | undefined;

  try {
    const response = await getBrands({ limit: 100 });
    brands = response.data.map(({ _id, name }) => ({ _id, name }));
  } catch (error) {
    brandsError = error instanceof Error ? error.message : "Brands are temporarily unavailable.";
  }

  return (
    <>
      <HomeHeader brands={brands} brandsError={brandsError} />
      <main className="forgot-page">
        <div className="forgot-layout">
          <ResetPasswordIllustration />
          <section className="forgot-card" aria-labelledby="forgot-page-title">
            <ForgotPasswordForm />
          </section>
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
