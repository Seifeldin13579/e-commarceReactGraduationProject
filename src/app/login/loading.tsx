export default function LoginLoading() {
  return (
    <main className="auth-loading" aria-busy="true" aria-label="Loading sign-in page">
      <div className="auth-container auth-loading-layout">
        <div className="auth-skeleton auth-skeleton-illustration" />
        <div className="auth-skeleton auth-skeleton-card" />
      </div>
      <span className="visually-hidden">Loading sign-in form…</span>
    </main>
  );
}
