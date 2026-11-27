import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";

export default function ForgotPasswordLoading() {
  return (
    <>
      <HomeHeader brands={[]} />
      <main className="forgot-page" aria-busy="true" aria-label="Loading password reset">
        <div className="forgot-layout forgot-layout-skeleton">
          <div className="auth-skeleton forgot-illustration-skeleton" />
          <div className="auth-skeleton forgot-card-skeleton" />
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
