import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ResetPasswordIllustration } from "@/components/auth/reset-password-illustration";
import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";
import { getBrands } from "@/services/brands";

type ResetSearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ResetPasswordPage({ searchParams }: { searchParams: ResetSearchParams }) {
  const [query, brandsResult] = await Promise.all([
    searchParams,
    getBrands({ limit: 100 }).then((response) => ({
      brands: response.data.map(({ _id, name }) => ({ _id, name })),
      error: undefined as string | undefined,
    })).catch((error: unknown) => ({
      brands: [] as { _id: string; name: string }[],
      error: error instanceof Error ? error.message : "Brands are temporarily unavailable.",
    })),
  ]);
  const rawEmail = query.email;
  const email = Array.isArray(rawEmail) ? rawEmail[0] : rawEmail;

  return (
    <>
      <HomeHeader brands={brandsResult.brands} brandsError={brandsResult.error} />
      <main className="forgot-page">
        <div className="forgot-layout">
          <ResetPasswordIllustration />
          <section className="forgot-card" aria-labelledby="reset-password-title">
            <ResetPasswordForm email={email?.trim() || undefined} />
          </section>
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
