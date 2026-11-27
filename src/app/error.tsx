"use client";

export default function HomeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="route-error" role="alert">
      <span className="route-error-mark">!</span>
      <h1>We couldn’t load this page</h1>
      <p>{error.message || "Please try again."}</p>
      <button className="button button-primary" type="button" onClick={() => reset()}>Try Again</button>
    </main>
  );
}
