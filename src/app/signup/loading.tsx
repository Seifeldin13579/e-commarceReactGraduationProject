export default function SignupLoading() {
  return (
    <main className="signup-page signup-loading-page" aria-busy="true" aria-label="Loading sign-up">
      <div className="site-container signup-loading-layout">
        <div className="signup-loading-welcome"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div>
        <div className="skeleton signup-loading-card" />
        <span className="visually-hidden">Loading sign-up form…</span>
      </div>
    </main>
  );
}
