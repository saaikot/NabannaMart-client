"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";

const money = (value) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value);
const nextStatuses = { open: ["dispatched", "cancelled"], dispatched: ["delivered"], pending: ["confirmed", "cancelled"], confirmed: ["processing"], processing: ["completed"] };
const statusLabels = { open: "Open", dispatched: "Dispatched", delivered: "Delivered", pending: "Pending (legacy)", confirmed: "Confirmed (legacy)", processing: "Processing (legacy)", completed: "Completed (legacy)", cancelled: "Cancelled" };

export default function OperatorOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    const token = await authClient.token();
    if (token.error || !token.data?.token) throw new Error("Authentication required.");
    const response = await fetch(`${API_URL}/api/orders/operator`, { headers: { Authorization: `Bearer ${token.data.token}` }, cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || "Unable to load orders.");
    setOrders(result.data || []);
  };

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session && session.user.role !== "operator") router.replace("/dashboard");
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session || session.user.role !== "operator") return;
    let active = true;
    (async () => { try { await load(); } catch (e) { if (active) setError(e.message); } finally { if (active) setLoading(false); } })();
    return () => { active = false; };
  }, [session]);

  const updateStatus = async (orderId, status) => {
    setWorking(orderId); setError(""); setNotice("");
    try {
      const token = await authClient.token();
      if (token.error || !token.data?.token) throw new Error("Authentication required.");
      const response = await fetch(`${API_URL}/api/orders/${orderId}/status`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token.data.token}` }, body: JSON.stringify({ status }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not update order.");
      setNotice("Order status updated."); await load();
    } catch (e) { setError(e.message); }
    finally { setWorking(""); }
  };

  if (isPending || !session) return <main className="dashboard-loading">Loading workspace...</main>;
  return <main className="dashboard-page"><header className="dashboard-header"><Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link><Link href="/dashboard" className="dashboard-logout">My account</Link></header><section className="dashboard-content"><span className="section-kicker">FARMER GROUP WORKSPACE</span><h1>Orders for my batches</h1><p className="dashboard-intro">Review buyer requests and update fulfilment progress. Payment status is shown separately.</p>{error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="batch-success" role="status">{notice}</p>}{loading ? <p>Loading orders...</p> : orders.length === 0 ? <div className="marketplace-empty"><h3>No orders yet</h3><p>Orders placed for your batches will appear here.</p></div> : <div className="operator-workspace-list">{orders.map((order) => <article className="operator-workspace-card" key={order._id}><span className="crop-origin">{order.orderNumber}</span><h2>{order.batchTitle}</h2><p>Buyer: {order.buyerName} · {order.buyerPhone}</p><p>{order.quantity} {order.unit} · {money(order.totalAmount)} · Payment: {order.paymentStatus === "refund_pending" ? "REFUND PENDING" : order.paymentStatus}</p><p>Delivery: {order.deliveryAddress}</p><div className="operator-workspace-actions"><label className="operator-order-status">Order status<select value={order.status} disabled={working === order._id || !(nextStatuses[order.status]?.length)} onChange={(event) => updateStatus(order._id, event.target.value)}><option value={order.status}>{statusLabels[order.status] || order.status}</option>{(nextStatuses[order.status] || []).filter((status) => !["dispatched", "confirmed"].includes(status) || order.paymentStatus === "paid").map((status) => <option value={status} key={status}>{status === "cancelled" ? "Cancel order" : statusLabels[status] || status}</option>)}</select></label></div></article>)}</div>}</section></main>;
}
