"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL } from "@/lib/auth-client";

const cropIcons = {
  grains: "🌾",
  vegetables: "🥬",
  fruits: "🥭",
  pulses: "🫘",
  spices: "🌶️",
  organic: "🌱",
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function FeaturedBatches() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadFeaturedBatches = async () => {
      try {
        const response = await fetch(`${API_URL}/api/batches?page=1&sort=newest`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load current harvests.");
        }

        setBatches((result.data || []).slice(0, 6));
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError("Current harvest listings are temporarily unavailable.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadFeaturedBatches();
    return () => controller.abort();
  }, []);

  return (
    <section className="category-section featured-harvest-section">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="section-kicker">FRESH FROM THE FARM</span>
            <h2>
              This season&apos;s <em>harvest.</em>
            </h2>
          </div>
          <p>
            Explore the latest available harvest batches shared by verified
            Farmer Groups across Bangladesh.
          </p>
        </div>

        {loading ? (
          <div className="marketplace-message" aria-live="polite">
            Loading the latest harvests...
          </div>
        ) : error ? (
          <div className="marketplace-message error" role="status">{error}</div>
        ) : batches.length ? (
          <div className="crop-grid">
            {batches.map((batch) => (
              <article className="crop-card batch-card" key={batch._id}>
                <div className={`crop-art crop-art-${batch.cropCategory || "organic"}`}>
                  <span>{cropIcons[batch.cropCategory] || "🌱"}</span>
                  <small>{batch.cropName}</small>
                </div>
                <div className="crop-card-body">
                  <span className="crop-origin">
                    {batch.district} · {batch.operatorName}
                  </span>
                  <h3>{batch.title}</h3>
                  <p>{batch.description}</p>
                  <div className="batch-price">
                    {formatPrice(batch.price)} <small>/ {batch.unit || "kg"}</small>
                  </div>
                  <div className="crop-card-bottom">
                    <span>{batch.availableQuantity} {batch.unit || "kg"} available</span>
                    <span>
                      Harvest: {new Date(batch.harvestDate).toLocaleDateString("en-GB")}
                    </span>
                  </div>
                  <Link className="batch-details-link" href={`/marketplace/${batch._id}`}>
                    View harvest details ↗
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="marketplace-empty">
            <span>🌱</span>
            <h3>New harvests are on the way</h3>
            <p>Verified Farmer Groups will publish their upcoming batches here.</p>
          </div>
        )}

        <div className="marketplace-back">
          <Link href="/marketplace">Explore all harvest batches ↗</Link>
        </div>
      </div>
    </section>
  );
}
