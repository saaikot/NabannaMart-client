"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { API_URL } from "@/lib/auth-client";
import SiteHeader from "@/components/layout/SiteHeader";

const categories = [
  { id: "all", label: "All crops" },
  { id: "grains", label: "Rice & grains" },
  { id: "vegetables", label: "Vegetables" },
  { id: "fruits", label: "Fresh fruits" },
  { id: "pulses", label: "Pulses" },
  { id: "spices", label: "Spices" },
  { id: "organic", label: "Organic produce" },
];

const icons = {
  grains: "🌾",
  vegetables: "🥬",
  fruits: "🥭",
  pulses: "🫘",
  spices: "🌶️",
  organic: "🌱",
};

export default function MarketplacePage() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selected = params.get("category");
    if (categories.some((item) => item.id === selected)) setCategory(selected);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const loadCrops = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (category !== "all") params.set("category", category);
        if (search.trim()) params.set("search", search.trim());
        const response = await fetch(`${API_URL}/api/crops?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Could not load crops.");
        setCrops(result.data || []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError("Crop catalog is unavailable. Make sure the NabannaMart server is running and crop data has been seeded.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    const timer = setTimeout(loadCrops, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, search]);

  const selectedLabel = useMemo(
    () => categories.find((item) => item.id === category)?.label || "All crops",
    [category]
  );

  return (
    <main className="marketplace-page">
      <SiteHeader />
      <section className="marketplace-hero">
        <div className="container">
          <span className="section-kicker">NABANNAMART MARKETPLACE</span>
          <h1>Discover the harvest.</h1>
          <p>Explore crop varieties from Bangladesh&apos;s agricultural communities.</p>
          <div className="marketplace-search">
            <span>⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search rice, vegetables, fruits..." aria-label="Search crops" />
          </div>
        </div>
      </section>

      <section className="container marketplace-content">
        <div className="marketplace-heading">
          <div>
            <span className="section-kicker">BROWSE BY CATEGORY</span>
            <h2>{selectedLabel}</h2>
          </div>
          <span className="marketplace-count">{loading ? "Loading..." : `${crops.length} crop types`}</span>
        </div>

        <div className="marketplace-filters" aria-label="Crop categories">
          {categories.map((item) => (
            <button
              type="button"
              key={item.id}
              className={category === item.id ? "market-filter active" : "market-filter"}
              onClick={() => setCategory(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && <div className="marketplace-message error">{error}</div>}
        {loading ? (
          <div className="marketplace-message">Loading crop catalog...</div>
        ) : !error && crops.length === 0 ? (
          <div className="marketplace-empty">
            <span>🌱</span>
            <h3>No crops found</h3>
            <p>Try another category or search term.</p>
          </div>
        ) : (
          <div className="crop-grid">
            {crops.map((crop) => (
              <article className="crop-card" key={crop._id || crop.slug}>
                <div className={`crop-art crop-art-${crop.category}`}>
                  <span>{icons[crop.category] || "🌱"}</span>
                  <small>{categories.find((item) => item.id === crop.category)?.label}</small>
                </div>
                <div className="crop-card-body">
                  <span className="crop-origin">NABANNAMART CROP CATALOG</span>
                  <h3>{crop.name}</h3>
                  <p>{crop.description}</p>
                  <div className="crop-card-bottom">
                    <span>Unit: {crop.unit}</span>
                    <span>Details coming soon</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="marketplace-back"><Link href="/">← Back to homepage</Link></div>
      </section>
    </main>
  );
}
