"use client";

// Never render error.message: it can carry SQL, paths or stack detail.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main>
      <h1>Something went wrong</h1>
      <p>We couldn&apos;t load this page. Please try again.</p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </main>
  );
}
