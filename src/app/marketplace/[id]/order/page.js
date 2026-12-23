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

  const total = useMemo(() => {
    const count = Number(quantity);
    return batch && Number.isInteger(count) && count > 0 ? batch.price * count : 0;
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

  if (isPending || !session) return <main className="dashboard-loading">Checking your account...</main>;

  return (
    <main className="marketplace-page">
      <SiteHeader />
      <section className="container batch-detail-content">
        <Link href={`/marketplace/${params.id}`} className="auth-back">← Back to batch</Link>
        {loading ? <div className="marketplace-message">Loading order details...</div> : error && !batch ? (
          <div className="marketplace-message error">{error}</div>
        ) : success ? (
          <article className="batch-detail-card">
            <span className="section-kicker">ORDER RECEIVED</span>
            <h1>Your order has been placed.</h1>
            <p className="batch-detail-description">Order number: <strong>{success.orderNumber}</strong></p>
            <div className="batch-detail-price">{formatPrice(success.totalAmount)}</div>
            <p className="batch-detail-note">Payment is currently recorded as unpaid. Online payment will be enabled in the next milestone.</p>
            <Link href="/dashboard/orders" className="dashboard-action-link">View my orders</Link>
          </article>
        ) : batch && (
          <article className="batch-detail-card">
            <span className="section-kicker">BUYER CHECKOUT</span>
            <h1>Place your order</h1>
            <p className="batch-detail-description">{batch.title} · {batch.district} · {batch.availableQuantity} {batch.unit} available</p>
            <div className="batch-detail-price">{formatPrice(batch.price)} <small>/ {batch.unit}</small></div>
            <form className="batch-form" onSubmit={placeOrder}>
              <div className="batch-form-grid">
                <label>Quantity ({batch.unit})
                  <input type="number" min="1" max={batch.availableQuantity} step="1" required value={quantity} onChange={(event) => setQuantity(event.target.value)} />
                </label>
                <label>Contact phone
                  <input type="tel" minLength="7" maxLength="24" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Your phone number" />
                </label>
              </div>
              <label>Delivery address
                <textarea required minLength="10" maxLength="500" rows="3" value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} placeholder="House, road, area, district" />
              </label>
              <div className="batch-order-total"><span>Order total</span><strong>{formatPrice(total)}</strong></div>
              {error && <p className="auth-error">{error}</p>}
              <button className="auth-submit" type="submit" disabled={submitting || !Number.isInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > batch.availableQuantity}>
                {submitting ? "Placing order..." : "Confirm order"}
              </button>
              <p className="batch-detail-note">This creates an unpaid order. Do not make a separate payment until online checkout is enabled.</p>
            </form>
          </article>
        )}
      </section>
    </main>
  );
}
