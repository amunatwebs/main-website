import Link from "next/link";

// Shown for any unknown URL (e.g. amunat.com/xyz). Styled only with Tailwind utilities
// to show they work alongside the ported design CSS.
export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-cream px-6 text-ink">
      <div className="max-w-xl text-center">
        <p className="text-sm font-bold tracking-[0.14em] text-terra uppercase">Error 404</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight uppercase md:text-6xl">Page not found.</h1>
        <p className="mx-auto mt-6 text-lg text-ink/70">The page you&apos;re looking for has moved or never existed.</p>
        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-3 rounded-full bg-ink px-7 py-4 font-bold text-cream transition-colors duration-300 ease-brand hover:bg-terra hover:text-ink"
        >
          Back to home <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
