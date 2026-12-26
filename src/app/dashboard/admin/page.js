"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";

const formatPrice = (amount) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(amount || 0);
const titleCase = (value = "") => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function AdminOverviewPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session?.user?.role && session.user.role !== "admin") router.replace("/dashboard");
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || session?.user?.role !== "admin") return;
    let active = true;
    const loadOverview = async () => {
      try {
        const tokenResult = await authClient.token();
        if (tokenResult.error || !tokenResult.data?.token) throw new Error("Could not authenticate the admin request.");
        const response = await fetch(`${API_URL}/api/admin/overview`, {
          headers: { Authorization: `Bearer ${tokenResult.data.token}` },
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to load admin analytics.");
        if (active) setOverview(result.data);
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load admin analytics.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadOverview();
    return () => { active = false; };
  }, [isPending, session]);

  if (isPending || !session) return <main className="dashboard-loading">Checking administrator access...</main>;
  if (session.user.role !== "admin") return <main className="dashboard-loading">Redirecting...</main>;

  const metrics = overview?.metrics;
  const maxBatchCount = Math.max(1, ...(overview?.batchStatuses || []).map((item) => item.count));
  const maxOrderCount = Math.max(1, ...(overview?.orderStatuses || []).map((item) => item.count));

  return (
    <main className="admin-overview-page">
      <header className="admin-overview-header">
        <Link href="/dashboard" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link>
        <nav><Link href="/dashboard/admin/crops">Crop catalog</Link><Link href="/dashboard/admin/users">Users</Link><Link href="/dashboard/admin/batches">All harvest batches</Link><Link href="/dashboard/admin/transactions">Transactions</Link><Link href="/dashboard/admin/operators">Farmer Group verification</Link><Link href="/dashboard">Workspace</Link></nav>
      </header>
      <section className="admin-overview-content">
        <div className="admin-overview-title"><div><span className="section-kicker">ADMINISTRATION</span><h1>Platform overview</h1><p>Live summary of marketplace activity and platform operations.</p></div><span className="admin-live-label">LIVE DATA</span></div>
        {error && <p className="auth-error">{error}</p>}
        {loading ? <div className="marketplace-message">Loading platform analytics...</div> : metrics && (
          <>
            <section className="admin-metric-grid">
              <article><span>Registered users</span><strong>{metrics.totalUsers}</strong><small>{metrics.totalOperators} Farmer Groups</small></article>
              <article><span>Pending verification</span><strong>{metrics.pendingOperators}</strong><small>Operator applications</small></article>
              <article><span>Active crop catalog</span><strong>{metrics.totalCrops}</strong><small>Available crop types</small></article>
              <article><span>Harvest batches</span><strong>{metrics.totalBatches}</strong><small>All listing statuses</small></article>
              <article><span>Total orders</span><strong>{metrics.totalOrders}</strong><small>{metrics.paidOrders} paid orders</small></article>
              <article><span>Paid revenue</span><strong>{formatPrice(metrics.totalRevenue)}</strong><small>Confirmed gateway payments</small></article>
            </section>
            <section className="admin-analytics-grid">
              <article className="admin-analytics-card"><div className="admin-card-heading"><h2>Batch status</h2><span>INVENTORY</span></div>
                {(overview.batchStatuses || []).length ? overview.batchStatuses.map((item) => <div className="admin-bar-row" key={item.status}><div><span>{titleCase(item.status)}</span><strong>{item.count}</strong></div><div className="admin-bar-track"><i style={{ width: `${(item.count / maxBatchCount) * 100}%` }} /></div></div>) : <p className="admin-empty-note">No batches have been created yet.</p>}
              </article>
              <article className="admin-analytics-card"><div className="admin-card-heading"><h2>Order status</h2><span>FULFILMENT</span></div>
                {(overview.orderStatuses || []).length ? overview.orderStatuses.map((item) => <div className="admin-bar-row" key={item.status}><div><span>{titleCase(item.status)}</span><strong>{item.count}</strong></div><div className="admin-bar-track"><i style={{ width: `${(item.count / maxOrderCount) * 100}%` }} /></div></div>) : <p className="admin-empty-note">No orders have been placed yet.</p>}
              </article>
            </section>
            <section className="admin-recent-orders"><div className="admin-card-heading"><h2>Recent orders</h2><span>LATEST ACTIVITY</span></div>
              {(overview.recentOrders || []).length ? <div className="admin-recent-list">{overview.recentOrders.map((order) => <article key={order._id}><div><strong>{order.batchTitle}</strong><small>{order.orderNumber} · {order.buyerName}</small></div><div><strong>{formatPrice(order.totalAmount)}</strong><small>{titleCase(order.paymentStatus)} · {titleCase(order.status)}</small></div></article>)}</div> : <p className="admin-empty-note">Recent orders will appear here.</p>}
            </section>
          </>
        )}
      </section>
    </main>
  );
}
