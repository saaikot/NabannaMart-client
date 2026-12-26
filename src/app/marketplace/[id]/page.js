"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { API_URL } from "@/lib/auth-client";
import SiteHeader from "@/components/layout/SiteHeader";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(price);

export default function BatchDetailsPage() {
  const params = useParams();
  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/api/batches/${params.id}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Batch not found.");
        setBatch(result.data);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message || "Unable to load batch details.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [params.id]);

  return (
    <main className="marketplace-page">
      <SiteHeader />
      <section className="container batch-detail-content">
        <Link href="/marketplace" className="auth-back">← Back to marketplace</Link>
        {loading ? <div className="marketplace-message">Loading batch details...</div> : error ? (
          <div className="marketplace-message error">{error}</div>
        ) : batch && (
          <article className="batch-detail-card">
            <span className="section-kicker">{batch.cropName} · {batch.district}</span>
            <h1>{batch.title}</h1>
            <p className="batch-detail-description">{batch.description}</p>
            <div className="batch-detail-price">{formatPrice(batch.price)} <small>/ {batch.unit}</small></div>
            <div className="dashboard-profile batch-detail-facts"><div><span>Minimum order</span><strong>{batch.minOrderKg || 1} {batch.unit}</strong></div><div><span>Delivery charge</span><strong>{formatPrice(batch.deliveryCharge || 0)}</strong></div>
              <div><span>Available quantity</span><strong>{batch.availableQuantity} {batch.unit}</strong></div>
              <div><span>Harvest date</span><strong>{new Date(batch.harvestDate).toLocaleDateString("en-GB")}</strong></div>
              <div><span>Farmer group</span><strong>{batch.operatorName}</strong></div>
              <div><span>District</span><strong>{batch.district}</strong></div>
              <div><span>Production</span><strong>{batch.isOrganic ? "Organic" : "Standard"}</strong></div>
            </div>
            <Link className="dashboard-action-link" href={`/marketplace/${batch._id}/order`}>Place an order ↗</Link>
          </article>
        )}
      </section>
    </main>
  );
}
