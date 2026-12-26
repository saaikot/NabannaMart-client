"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";

const money = (value) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value || 0);
const titleCase = (value = "") => String(value).replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function BuyerPaymentHistoryPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session?.user?.role && session.user.role !== "user") router.replace("/dashboard");
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || session?.user?.role !== "user") return;
    let active = true;
    const load = async () => {
      try {
        const tokenResult = await authClient.token();
        if (tokenResult.error || !tokenResult.data?.token) throw new Error("Please sign in again to view payment history.");
        const response = await fetch(`${API_URL}/api/payments/my`, { headers: { Authorization: `Bearer ${tokenResult.data.token}` }, cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to load payment history.");
        if (active) setPayments(result.data || []);
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load payment history.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [isPending, session]);

  if (isPending || !session) return <main className="dashboard-loading">Loading payment history...</main>;
  if (session.user.role !== "user") return <main className="dashboard-loading">Redirecting...</main>;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header"><Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link><Link href="/dashboard" className="dashboard-logout">My workspace</Link></header>
      <section className="dashboard-content">
        <span className="section-kicker">BUYER ACCOUNT</span><h1>Payment history</h1><p className="dashboard-intro">A record of your payment attempts and confirmed transactions.</p>
        <div className="operator-workspace-actions"><Link href="/dashboard/orders">My orders</Link><Link href="/marketplace">Browse harvests</Link></div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {loading ? <p>Loading payment records...</p> : payments.length === 0 ? <div className="marketplace-empty"><h3>No payment records yet</h3><p>Payments for your harvest orders will appear here.</p></div> : <div className="operator-workspace-list">
          {payments.map((payment) => <article className="operator-workspace-card" key={payment._id}>
            <span className="crop-origin">{titleCase(payment.status)}</span>
            <h2>{payment.order?.batchTitle || payment.order?.cropName || "Harvest order payment"}</h2>
            <p>{payment.order?.orderNumber || "Order"} · {payment.order?.operatorName || "Farmer Group"}</p>
            <p>Transaction ID: {payment.transactionId}</p>
            <strong>{money(payment.amount)} {payment.currency || "BDT"}</strong>
            <p>{payment.createdAt ? new Date(payment.createdAt).toLocaleString("en-GB") : "Date unavailable"}</p>
          </article>)}
        </div>}
        <Link href="/dashboard" className="auth-back">← Back to dashboard</Link>
      </section>
    </main>
  );
}
