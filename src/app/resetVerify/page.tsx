import { ResetPasswordIllustration } from "@/components/auth/reset-password-illustration";
import { ResetVerifyForm } from "@/components/auth/reset-verify-form";
import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";
import { getBrands } from "@/services/brands";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ResetVerifyPage({ searchParams }: { searchParams: SearchParams }) {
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
          <section className="forgot-card" aria-labelledby="reset-verify-title">
            <ResetVerifyForm email={email?.trim() || undefined} />
          </section>
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
