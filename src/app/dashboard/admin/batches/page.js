"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";

const money = (value) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value || 0);
const titleCase = (value = "") => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function AdminBatchesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Admin authentication is required.");
      const params = new URLSearchParams({ page: String(page), status, search });
      const response = await fetch(`${API_URL}/api/admin/batches?${params.toString()}`, {
        headers: { Authorization: `Bearer ${tokenResult.data.token}` },
        cache: "no-store",
      });
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const responseText = await response.text();
        throw new Error(`Backend returned a non-JSON response (HTTP ${response.status}). Check the API deployment and NEXT_PUBLIC_API_URL. ${responseText.slice(0, 120)}`);
      }
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || `Unable to load batches (HTTP ${response.status}).`);
      setItems(result.data || []);
      setPagination(result.pagination || { total: 0, totalPages: 1 });
    } catch (requestError) {
      setError(requestError.message || "Unable to load batches.");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session && session.user.role !== "admin") router.replace("/dashboard");
  }, [isPending, session, router]);

  useEffect(() => {
    if (session?.user?.role !== "admin") return undefined;
    const timer = setTimeout(() => loadBatches(), 0);
    return () => clearTimeout(timer);
  }, [session, loadBatches]);

  if (isPending || !session) return <main className="dashboard-loading">Loading admin workspace...</main>;
  if (session.user.role !== "admin") return <main className="dashboard-loading">Redirecting...</main>;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link>
        <Link href="/dashboard" className="dashboard-logout">My account</Link>
      </header>
      <section className="dashboard-content">
        <span className="section-kicker">ADMINISTRATION</span>
        <h1>All harvest batches.</h1>
        <p className="dashboard-intro">View and monitor every Farmer Group listing. Batch editing remains with the owning Farmer Group.</p>
        <div className="operator-workspace-actions">
          <Link href="/dashboard/admin">Platform overview</Link>
          <Link href="/dashboard/admin/operators">Farmer Group verification</Link>
        </div>
        <div className="admin-batch-filters">
          <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search crop, batch, group or district..." aria-label="Search batches" />
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filter batch status">
            <option value="all">All statuses</option>
            <option value="available">Available</option>
            <option value="sold_out">Sold out</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <p className="dashboard-intro">{error ? "Batch count unavailable" : `${pagination.total} batches found`}</p>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {loading ? <p>Loading marketplace batches...</p> : items.length === 0 ? (
          <div className="marketplace-empty"><h3>No batches found</h3><p>Try changing the search term or status filter.</p></div>
        ) : (
          <div className="operator-workspace-list">
            {items.map((batch) => (
              <article className="operator-workspace-card" key={batch._id}>
                <span className="crop-origin">{titleCase(batch.status)}</span>
                <h2>{batch.title}</h2>
                <p>{batch.cropName} · {batch.district}</p>
                <p>Farmer Group: {batch.operatorName}</p>
                <p>Available: {batch.availableQuantity} / {batch.quantity} {batch.unit}</p>
                <strong>{money(batch.price)} / {batch.unit}</strong>
                <div className="operator-workspace-actions"><Link href={`/marketplace/${batch._id}`}>View listing</Link></div>
              </article>
            ))}
          </div>
        )}
        <div className="operator-workspace-actions">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)}>Previous</button>
          <span>Page {page} of {Math.max(1, pagination.totalPages)}</span>
          <button type="button" disabled={page >= pagination.totalPages || loading} onClick={() => setPage((current) => current + 1)}>Next</button>
        </div>
        <Link href="/dashboard" className="auth-back">← Back to dashboard</Link>
      </section>
    </main>
  );
}
