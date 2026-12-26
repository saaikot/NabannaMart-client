"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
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

const formatPrice = (price) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(price);

function MarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [batches, setBatches] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const selected = searchParams.get("category") || "all";
    const selectedSort = searchParams.get("sort") || "newest";
    const selectedPage = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const timer = setTimeout(() => {
      setCategory(categories.some((item) => item.id === selected) ? selected : "all");
      setSearch(searchParams.get("search") || "");
      setDistrict(searchParams.get("district") || "");
      setSort(["newest", "price_asc", "price_desc", "harvest_soonest"].includes(selectedSort) ? selectedSort : "newest");
      setPage(selectedPage);
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams]);

  const pushFilters = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === "" || value === null || value === undefined || value === "all") params.delete(key);
      else params.set(key, String(value));
    }
    router.push(`/marketplace?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    const controller = new AbortController();
    const loadMarketplace = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ page: String(page), sort });
        if (category !== "all") params.set("category", category);
        if (search.trim()) params.set("search", search.trim());
        if (district.trim()) params.set("district", district.trim());

        const [batchResponse, cropResponse] = await Promise.all([
          fetch(`${API_URL}/api/batches?${params.toString()}`, {
            signal: controller.signal,
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/crops`, {
            signal: controller.signal,
            cache: "no-store",
          }),
        ]);

        const [batchResult, cropResult] = await Promise.all([
          batchResponse.json(),
          cropResponse.json(),
        ]);

        if (!batchResponse.ok || !batchResult.success) {
          throw new Error(batchResult.message || "Could not load marketplace listings.");
        }
        if (!cropResponse.ok || !cropResult.success) {
          throw new Error(cropResult.message || "Could not load crop catalog.");
        }

        setBatches(batchResult.data || []);
        setPagination(batchResult.pagination || { page: 1, totalPages: 0, total: 0 });
        setCrops(cropResult.data || []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError("Marketplace is unavailable. Make sure the NabannaMart server is running.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    const timer = setTimeout(loadMarketplace, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, search, district, sort, page]);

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
          <p>Explore fresh harvests offered by verified agricultural communities.</p>
          <div className="marketplace-search">
            <span>⌕</span>
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} onBlur={() => pushFilters({ search: search.trim(), page: "1" })} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); pushFilters({ search: search.trim(), page: "1" }); } }} placeholder="Search crops and batches..." aria-label="Search marketplace" />
          </div>
        </div>
      </section>

      <section className="container marketplace-content">
        <div className="marketplace-heading">
          <div>
            <span className="section-kicker">BROWSE BY CATEGORY</span>
            <h2>{selectedLabel}</h2>
          </div>
          <span className="marketplace-count">
            {loading ? "Loading..." : batches.length ? `${pagination.total} available batches` : `${crops.length} crop types`}
          </span>
        </div>

        <div className="marketplace-toolbar">
          <div className="marketplace-filters" aria-label="Crop categories">
            {categories.map((item) => (
              <button
                type="button"
                key={item.id}
                className={category === item.id ? "market-filter active" : "market-filter"}
                onClick={() => { setCategory(item.id); setPage(1); pushFilters({ category: item.id, page: "1" }); }}
              >
                {item.label}
              </button>
            ))}
          </div>
          <label className="marketplace-sort">
            District
            <input value={district} onChange={(event) => { setDistrict(event.target.value); setPage(1); }} onBlur={() => pushFilters({ district: district.trim(), page: "1" })} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); pushFilters({ district: district.trim(), page: "1" }); } }} placeholder="Any district" aria-label="Filter by district" />
          </label>
          <label className="marketplace-sort">
            Sort by
            <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); pushFilters({ sort: event.target.value, page: "1" }); }}>
              <option value="newest">Recently added</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="harvest_soonest">Harvest date</option>
            </select>
          </label>
        </div>

        {error && <div className="marketplace-message error">{error}</div>}
        {loading ? (
          <div className="marketplace-message">Loading marketplace...</div>
        ) : error ? null : batches.length > 0 ? (
          <>
            <div className="crop-grid">
              {batches.map((batch) => (
                <article className="crop-card batch-card" key={batch._id}>
                  <div className={`crop-art crop-art-${batch.cropCategory}`}>
                    <span>{icons[batch.cropCategory] || "🌱"}</span>
                    <small>{batch.isOrganic ? "ORGANIC" : batch.cropName}</small>
                  </div>
                  <div className="crop-card-body">
                    <span className="crop-origin">{batch.district} · {batch.operatorName}</span>
                    <h3>{batch.title}</h3>
                    <p>{batch.description}</p>
                    <div className="batch-price">{formatPrice(batch.price)} <small>/ {batch.unit}</small></div>
                    <div className="crop-card-bottom">
                      <span>{batch.availableQuantity} {batch.unit} available</span>
                      <span>Harvest: {new Date(batch.harvestDate).toLocaleDateString("en-GB")}</span>
                    </div>
                    <Link className="batch-details-link" href={`/marketplace/${batch._id}`}>View batch details ↗</Link>
                  </div>
                </article>
              ))}
            </div>
            {pagination.totalPages > 1 && (
              <div className="marketplace-pagination">
                <button type="button" disabled={page <= 1} onClick={() => { setPage((current) => current - 1); pushFilters({ page: String(Math.max(1, page - 1)) }); }}>Previous</button>
                <span>Page {page} of {pagination.totalPages}</span>
                <button type="button" disabled={page >= pagination.totalPages} onClick={() => { setPage((current) => current + 1); pushFilters({ page: String(page + 1) }); }}>Next</button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="marketplace-empty">
              <span>🌱</span>
              <h3>No harvest batches yet</h3>
              <p>Browse the crop catalog while farmer groups prepare their first listings.</p>
            </div>
            <div className="crop-grid">
              {crops
                .filter((crop) => category === "all" || crop.category === category)
                .filter((crop) => !search.trim() || `${crop.name} ${crop.description}`.toLowerCase().includes(search.toLowerCase()))
                .map((crop) => (
                  <article className="crop-card" key={crop._id || crop.slug}>
                    <div className={`crop-art crop-art-${crop.category}`}>
                      <span>{icons[crop.category] || "🌱"}</span>
                      <small>{categories.find((item) => item.id === crop.category)?.label}</small>
                    </div>
                    <div className="crop-card-body">
                      <span className="crop-origin">NABANNAMART CROP CATALOG</span>
                      <h3>{crop.name}</h3>
                      <p>{crop.description}</p>
                      <div className="crop-card-bottom"><span>Unit: {crop.unit}</span><span>Batch listing coming soon</span></div>
                    </div>
                  </article>
                ))}
            </div>
          </>
        )}
        <div className="marketplace-back"><Link href="/">← Back to homepage</Link></div>
      </section>
    </main>
  );
}

export default function MarketplacePage() {
  return <Suspense fallback={<main className="marketplace-message">Loading marketplace filters...</main>}><MarketplaceContent /></Suspense>;
}
