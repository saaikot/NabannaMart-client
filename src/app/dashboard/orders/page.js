"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";

const formatPrice = (price) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(price);

export default function MyOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingOrderId, setPayingOrderId] = useState("");
  const [paymentNotice, setPaymentNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("payment");
    const messages = {
      success: new URLSearchParams(window.location.search).get("mode") === "demo" ? "Demo payment recorded successfully. No real money was charged." : "Payment completed and verified successfully.",
      failed: "Payment was not completed. You can retry from this order.",
      cancelled: "Payment was cancelled. Your order remains unpaid.",
      review: "Payment was received but needs manual verification. Contact the administrator.",
      refund_pending: "The order was cancelled after payment. Refund processing is pending and must be completed by the administrator.",
      pending: "Payment verification is pending. Refresh your orders in a moment.",
    };
    if (status && messages[status]) {
      const timer = window.setTimeout(() => setPaymentNotice(messages[status]), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session?.user?.role && session.user.role !== "user") router.replace("/dashboard");
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;
    let active = true;
    const loadOrders = async () => {
      try {
        const tokenResult = await authClient.token();
        if (tokenResult.error || !tokenResult.data?.token) throw new Error("Could not authenticate order history.");
        const response = await fetch(`${API_URL}/api/orders/my`, {
          headers: { Authorization: `Bearer ${tokenResult.data.token}` },
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to load orders.");
        if (active) setOrders(result.data || []);
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load orders.");
      } finally {
        if (active) { setLoading(false); setRefreshing(false); }
      }
    };
    loadOrders();
    return () => { active = false; };
  }, [isPending, session, refreshKey]);

  const demoPayment = async (orderId) => {
    setError("");
    setPayingOrderId(orderId);
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Could not authenticate demo payment.");
      const response = await fetch(`${API_URL}/api/payments/demo`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenResult.data.token}` },
        body: JSON.stringify({ orderId }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Demo payment could not be completed.");
      router.push("/dashboard/orders?payment=success&mode=demo");
    } catch (requestError) {
      setError(requestError.message || "Unable to complete demo payment.");
      setPayingOrderId("");
    }
  };

  const retryPayment = async (orderId) => {
    setError("");
    setPayingOrderId(orderId);
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Could not authenticate payment.");
      const response = await fetch(`${API_URL}/api/payments/initiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenResult.data.token}` },
        body: JSON.stringify({ orderId }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.paymentUrl) throw new Error(result.message || "Unable to start payment.");
      window.location.assign(result.data.paymentUrl);
    } catch (requestError) {
      setError(requestError.message || "Unable to start payment.");
      setPayingOrderId("");
    }
  };

  if (isPending || !session) return <main className="dashboard-loading">Checking your account...</main>;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link>
        <Link href="/marketplace" className="dashboard-action-link">Marketplace</Link>
      </header>
      <section className="dashboard-content">
        <span className="section-kicker">BUYER ACCOUNT</span>
        <h1>My orders</h1>
        <div className="buyer-orders-toolbar"><p className="dashboard-intro">Track payment and delivery progress for your harvest orders.</p><button type="button" className="buyer-refresh-button" onClick={() => { setRefreshing(true); setRefreshKey((value) => value + 1); }} disabled={loading || refreshing}>{refreshing ? "Refreshing..." : "↻ Refresh orders"}</button></div>
        {paymentNotice && <div className="marketplace-message">{paymentNotice}</div>}
        {error && <p className="auth-error">{error}</p>}
        {loading ? <div className="marketplace-message">Loading your orders...</div> : orders.length === 0 ? (
          <div className="marketplace-empty"><h3>No orders yet</h3><p>Your confirmed orders will appear here.</p><Link href="/marketplace" className="dashboard-action-link">Explore marketplace</Link></div>
        ) : (
          <div className="buyer-orders-list">
            {orders.map((order) => (
              <article className="buyer-order-card" key={order._id}>
                <div className="buyer-order-heading"><div><span className="crop-origin">{order.orderNumber}</span><h2>{order.batchTitle}</h2></div><span className={`order-status order-status-${order.paymentStatus}`}>{order.paymentStatus === "unpaid" ? "Payment due" : order.paymentStatus === "pending" ? "Payment pending" : order.paymentStatus === "refund_pending" ? "Refund pending" : order.paymentStatus}</span></div>
                <p>{order.cropName} · {order.district} · Farmer group: {order.operatorName}</p>
                <div className="buyer-order-meta"><span>{order.quantity} {order.unit}</span><strong>{formatPrice(order.totalAmount)}</strong><time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString("en-GB")}</time><span>Delivery: {({ open: "Open", dispatched: "Dispatched", delivered: "Delivered" }[order.status] || order.status.replaceAll("_", " "))}</span></div>
                {order.paymentStatus === "refund_pending" && <div className="buyer-payment-state is-pending"><strong>Refund pending</strong><span>Your order was cancelled after payment. The administrator must complete the refund; it is not marked refunded yet.</span></div>}{order.paymentStatus === "refunded" && <div className="buyer-payment-state"><strong>Refund completed</strong><span>The refund has been recorded for this order.</span></div>}{order.paymentStatus === "review" && <div className="buyer-payment-state is-pending"><strong>Payment under review</strong><span>The gateway response needs administrator verification. Do not submit another payment for this order.</span></div>}{order.paymentStatus === "failed" && <div className="buyer-payment-state is-failed"><strong>Payment failed</strong><span>Your order is saved, but payment was not completed. Retry payment to continue.</span></div>}
                {order.paymentStatus === "pending" && <div className="buyer-payment-state is-pending"><strong>Payment session started</strong><span>Complete the secure checkout. Your delivery status remains {order.status} until the farmer group confirms it.</span></div>}
                {order.paymentStatus === "unpaid" && order.status !== "cancelled" && <div className="buyer-payment-state"><strong>Payment not completed</strong><span>Your order is saved. Complete payment to move it forward.</span></div>}
                <div className="buyer-order-tracking" aria-label={`Order progress: ${order.status}`}>
                  <div className="buyer-tracking-heading"><span>DELIVERY PROGRESS</span><strong className={`buyer-current-status buyer-current-${order.status}`}>{{ open: "Open", dispatched: "Dispatched", delivered: "Delivered" }[order.status] || order.status.replaceAll("_", " ")}</strong></div>
                  {order.status === "cancelled" ? <div className="buyer-cancelled-state"><span>!</span><div><strong>Order cancelled</strong><p>This order will not move through delivery. Contact the farmer group if you need more information.</p></div></div> : (() => { const legacy = ["pending", "confirmed", "processing", "completed"].includes(order.status); const stages = legacy ? [["pending", "Order placed"], ["confirmed", "Confirmed"], ["processing", "Preparing"], ["completed", "Completed"]] : [["open", "Open"], ["dispatched", "Dispatched"], ["delivered", "Delivered"]]; const currentIndex = stages.findIndex(([status]) => status === order.status); return <ol className="buyer-tracking-steps">{stages.map(([status, label], index) => { const done = currentIndex >= index; const active = currentIndex === index; return <li className={`buyer-tracking-step${done ? " is-done" : ""}${active ? " is-current" : ""}`} key={status}><span className="buyer-step-marker">{done ? "✓" : index + 1}</span><span>{label}</span></li>; })}</ol>; })()}
                </div>
                {["unpaid", "pending", "failed"].includes(order.paymentStatus) && order.status !== "cancelled" && <div className="buyer-order-actions"><button type="button" className="buyer-order-pay-primary" onClick={() => retryPayment(order._id)} disabled={payingOrderId === order._id}>{payingOrderId === order._id ? "Connecting..." : order.paymentStatus === "failed" ? "Retry payment" : "Pay securely"}<span>→</span></button>
                {process.env.NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS === "true" && <button type="button" className="buyer-order-pay-secondary" onClick={() => demoPayment(order._id)} disabled={payingOrderId === order._id}>{payingOrderId === order._id ? "Processing..." : "Demo payment"}</button>}</div>}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
