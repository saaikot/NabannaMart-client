import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-art" aria-hidden="true"><span>🌱</span><i /><i /><i /></div>
      <span className="section-kicker">NABANNAMART · 404</span>
      <h1>This page is out of season.</h1>
      <p>The page may have moved or the harvest listing may no longer be available.</p>
      <Link href="/" className="batch-details-link">Back to home ↗</Link>
    </main>
  );
}
