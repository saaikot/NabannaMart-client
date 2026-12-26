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

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("payment");
    const messages = {
      success: new URLSearchParams(window.location.search).get("mode") === "demo" ? "Demo payment recorded successfully. No real money was charged." : "Payment completed and verified successfully.",
      failed: "Payment was not completed. You can retry from this order.",
      cancelled: "Payment was cancelled. Your order remains unpaid.",
      review: "Payment was received but needs manual verification. Contact the administrator.",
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
        if (active) setLoading(false);
      }
    };
    loadOrders();
    return () => { active = false; };
  }, [isPending, session]);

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
      router.replace("/dashboard/orders?payment=success&mode=demo");
      window.location.reload();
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
        <p className="dashboard-intro">Track the harvest batches you have ordered.</p>
        {paymentNotice && <div className="marketplace-message">{paymentNotice}</div>}
        {error && <p className="auth-error">{error}</p>}
        {loading ? <div className="marketplace-message">Loading your orders...</div> : orders.length === 0 ? (
          <div className="marketplace-empty"><h3>No orders yet</h3><p>Your confirmed orders will appear here.</p><Link href="/marketplace" className="dashboard-action-link">Explore marketplace</Link></div>
        ) : (
          <div className="buyer-orders-list">
            {orders.map((order) => (
              <article className="buyer-order-card" key={order._id}>
                <div className="buyer-order-heading"><div><span className="crop-origin">{order.orderNumber}</span><h2>{order.batchTitle}</h2></div><span className={`order-status order-status-${order.paymentStatus}`}>{order.paymentStatus}</span></div>
                <p>{order.cropName} · {order.district} · Farmer Group: {order.operatorName}</p>
                <div className="buyer-order-meta"><span>{order.quantity} {order.unit}</span><strong>{formatPrice(order.totalAmount)}</strong><span>{new Date(order.createdAt).toLocaleDateString("en-GB")}</span><span>Order: {order.status}</span></div>
                {order.paymentStatus !== "paid" && order.status !== "cancelled" && <button type="button" className="checkout-submit order-pay-button" onClick={() => retryPayment(order._id)} disabled={payingOrderId === order._id}>{payingOrderId === order._id ? "Connecting..." : "Pay now"}<span>→</span></button> }
                {process.env.NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS === "true" && order.paymentStatus !== "paid" && order.status !== "cancelled" && <button type="button" className="checkout-submit order-pay-button" onClick={() => demoPayment(order._id)} disabled={payingOrderId === order._id}>{payingOrderId === order._id ? "Processing..." : "Demo pay"}<span>→</span></button>}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
