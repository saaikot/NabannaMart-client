export default function Loading() {
  return (
    <main className="dashboard-loading" aria-live="polite">
      <span className="dashboard-loader" />
      <p>Preparing the next harvest...</p>
    </main>
  );
}
