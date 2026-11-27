import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";

export default function ResetVerifyLoading() {
  return (
    <>
      <HomeHeader brands={[]} />
      <main className="forgot-page" aria-busy="true" aria-label="Loading reset code verification">
        <div className="forgot-layout forgot-layout-skeleton">
          <div className="auth-skeleton forgot-illustration-skeleton" />
          <div className="auth-skeleton forgot-card-skeleton" />
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
