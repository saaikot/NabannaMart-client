"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { API_URL, authClient } from "@/lib/auth-client";
import SiteHeader from "@/components/layout/SiteHeader";

const formatPrice = (price) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(price);

export default function PlaceOrderPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [batch, setBatch] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [phone, setPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [paymentStarting, setPaymentStarting] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session?.user?.role && session.user.role !== "user") router.replace("/dashboard");
  }, [isPending, session, router]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/api/batches/${params.id}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Batch not found.");
        setBatch(result.data);
      })
      .catch((requestError) => { if (requestError.name !== "AbortError") setError(requestError.message || "Unable to load batch."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [params.id]);

  const batchIsOrderable = Boolean(batch && batch.status === "available" && Number(batch.availableQuantity) > 0);
  const total = useMemo(() => {
    const count = Number(quantity);
    return batch && Number.isInteger(count) && count > 0 ? batch.price * count + Number(batch.deliveryCharge || 0) : 0;
  }, [batch, quantity]);

  const placeOrder = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error(tokenResult.error?.message || "Could not authenticate this order.");
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenResult.data.token}` },
        body: JSON.stringify({ batchId: params.id, quantity: Number(quantity), phone, deliveryAddress }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Order could not be placed.");
      setSuccess(result.data);
    } catch (requestError) {
      setError(requestError.message || "Unable to place order.");
    } finally {
      setSubmitting(false);
    }
  };

  const startDemoPayment = async () => {
    if (!success?._id) return;
    setPaymentError("");
    setPaymentStarting(true);
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Could not authenticate demo payment.");
      const response = await fetch(`${API_URL}/api/payments/demo`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenResult.data.token}` },
        body: JSON.stringify({ orderId: success._id }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Demo payment could not be completed.");
      router.push("/dashboard/orders?payment=success&mode=demo");
    } catch (requestError) {
      setPaymentError(requestError.message || "Unable to complete the demo payment.");
      setPaymentStarting(false);
    }
  };

  const startPayment = async () => {
    if (!success?._id) return;
    setPaymentError("");
    setPaymentStarting(true);
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Could not authenticate payment.");
      const response = await fetch(`${API_URL}/api/payments/initiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenResult.data.token}` },
        body: JSON.stringify({ orderId: success._id }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.paymentUrl) throw new Error(result.message || "Unable to start payment.");
      window.location.assign(result.data.paymentUrl);
    } catch (requestError) {
      setPaymentError(requestError.message || "Unable to start payment.");
      setPaymentStarting(false);
    }
  };

  if (isPending || !session) return <main className="dashboard-loading">Checking your account...</main>;

  return (
    <main className="marketplace-page">
      <SiteHeader />
      <section className="container batch-detail-content">
        <Link href={success ? "/marketplace" : `/marketplace/${params.id}`} className="auth-back">{success ? "← Continue browsing" : "← Back to batch"}</Link>
        {loading ? <div className="marketplace-message">Loading order details...</div> : error && !batch ? (
          <div className="marketplace-message error">{error}</div>
        ) : success ? (
          <article className="order-success-card">
            <div className="order-success-topline">
              <span className="order-success-icon" aria-hidden="true">✓</span>
              <span className="section-kicker">ORDER RECEIVED</span>
            </div>
            <div className="order-success-copy">
              <h1>Your order has been placed.</h1>
              <p>Your order is saved. Complete payment securely before the farmer group begins fulfilment.</p>
            </div>
            <div className="order-success-summary">
              <div>
                <span className="order-success-label">ORDER NUMBER</span>
                <strong className="order-success-number">{success.orderNumber}</strong>
              </div>
              <div className="order-success-amount">
                <span className="order-success-label">TOTAL TO PAY</span>
                <strong>{formatPrice(success.totalAmount)}</strong>
              </div>
            </div>
            <div className="order-success-secure-note">
              <span aria-hidden="true">▣</span>
              <p><strong>Secure checkout</strong><br />You will be redirected to SSLCommerz to complete your sandbox payment.</p>
            </div>
            {paymentError && <p className="auth-error" role="alert">{paymentError}</p>}
            <div className="order-success-actions">
              <button type="button" className="order-pay-primary" onClick={startPayment} disabled={paymentStarting}>
                <span>{paymentStarting ? "Connecting to SSLCommerz..." : "Continue to secure payment"}</span>
                <span aria-hidden="true">↗</span>
              </button>
              {process.env.NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS === "true" && (
                <button type="button" className="order-pay-secondary" onClick={startDemoPayment} disabled={paymentStarting}>
                  {paymentStarting ? "Please wait..." : "Use demo payment instead"}
                </button>
              )}
              <Link href="/dashboard/orders" className="order-view-link">View my orders <span aria-hidden="true">→</span></Link>
            </div>
            {process.env.NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS === "true" && <p className="order-demo-note">Demo payment is for project evaluation only. No real money is charged.</p>}
          </article>
        ) : batch && (
          <article className="checkout-shell">
            <div className="checkout-heading">
              <span className="section-kicker">SECURE BUYER CHECKOUT</span>
              <h1>Complete your order</h1>
              <p>Review your harvest selection and enter the delivery details below.</p>
            </div>
            <div className="checkout-layout">
              <form className="checkout-form" onSubmit={placeOrder}>
                <div className="checkout-section-title"><span>01</span><div><h2>Delivery information</h2><p>Where should the farmer deliver your order?</p></div></div>
                <div className="checkout-fields">
                  <label className="checkout-field">Quantity <span>({batch.unit})</span>
                    <input type="number" min={batch.minOrderKg || 1} max={batch.availableQuantity} step="1" required value={quantity} onChange={(event) => setQuantity(event.target.value)} disabled={!batchIsOrderable} />
                    <small>Minimum: {batch.minOrderKg || 1} {batch.unit} · Available: {batch.availableQuantity} {batch.unit}</small>
                  </label>
                  <label className="checkout-field">Contact phone
                    <input type="tel" minLength="7" maxLength="24" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01XXXXXXXXX" disabled={!batchIsOrderable} />
                  </label>
                  <label className="checkout-field checkout-field-full">Delivery address
                    <textarea required minLength="10" maxLength="500" rows="4" value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} placeholder="House, road, area and district" disabled={!batchIsOrderable} />
                  </label>
                </div>
                {error && <p className="auth-error">{error}</p>}
                {!batchIsOrderable && <div className="checkout-unavailable">This batch is no longer available for ordering. It may be sold out or its harvest date may have passed. Please return to the marketplace and choose another batch.</div>}
                <button className="checkout-submit" type="submit" disabled={!batchIsOrderable || submitting || !Number.isInteger(Number(quantity)) || Number(quantity) < (batch.minOrderKg || 1) || Number(quantity) > batch.availableQuantity}>
                  {submitting ? "Placing order..." : "Confirm order"}
                  <span>→</span>
                </button>
                <p className="checkout-disclaimer">After confirming your order, you can pay securely through SSLCommerz. Your order amount is calculated and verified by the server.</p>
              </form>
              <aside className="checkout-summary">
                <span className="checkout-summary-label">ORDER SUMMARY</span>
                <h2>{batch.title}</h2>
                <p>{batch.cropName} · {batch.district}</p>
                <div className="checkout-summary-price">{formatPrice(batch.price)} <small>/ {batch.unit}</small></div>
                <div className="checkout-summary-row"><span>Quantity</span><strong>{Number(quantity) > 0 ? quantity : "—"} {batch.unit}</strong></div>
                <div className="checkout-summary-row"><span>Price per {batch.unit}</span><strong>{formatPrice(batch.price)}</strong></div>
                <div className="checkout-summary-row"><span>Delivery charge</span><strong>{formatPrice(batch.deliveryCharge || 0)}</strong></div><div className="checkout-summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
                <div className="checkout-stock"><span className={batchIsOrderable ? "checkout-stock-dot" : "checkout-stock-dot is-offline"} />{batchIsOrderable ? `${batch.availableQuantity} ${batch.unit} currently available` : "Currently unavailable"}</div>
              </aside>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}
