"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";

const money = (value) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value || 0);
const label = (value = "") => String(value).replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const initialForm = { name: "", category: "fruits", description: "", unit: "kg", imageUrl: "" };

export default function AdminDataPage({ resource, heading, description }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({ validRevenue: 0, validPayments: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(null);

  const endpoint = resource === "crops" ? "/api/admin/crops" : resource === "users" ? "/api/admin/users" : "/api/admin/payments";
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Admin authentication is required.");
      const params = resource === "users" ? new URLSearchParams({ role: filter }) : resource === "payments" ? new URLSearchParams({ status: filter }) : new URLSearchParams();
      const response = await fetch(`${API_URL}${endpoint}${params.size ? `?${params}` : ""}`, { headers: { Authorization: `Bearer ${tokenResult.data.token}` }, cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to load records.");
      setRows(result.data || []);
      if (result.summary) setSummary(result.summary);
    } catch (requestError) { setError(requestError.message || "Unable to load records."); }
    finally { setLoading(false); }
  }, [endpoint, filter, resource]);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session?.user?.role && session.user.role !== "admin") router.replace("/dashboard");
  }, [isPending, session, router]);
  useEffect(() => {
    if (session?.user?.role !== "admin") return undefined;
    const timer = setTimeout(() => load(), 0);
    return () => clearTimeout(timer);
  }, [session, load]);

  const request = async (path, method, body) => {
    const tokenResult = await authClient.token();
    if (tokenResult.error || !tokenResult.data?.token) throw new Error("Admin authentication is required.");
    const response = await fetch(`${API_URL}${path}`, { method, headers: { Authorization: `Bearer ${tokenResult.data.token}`, ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || "The action could not be completed.");
    return result;
  };

  const saveCrop = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      await request(editing ? `/api/admin/crops/${editing}` : "/api/admin/crops", editing ? "PATCH" : "POST", form);
      setNotice(editing ? "Crop updated successfully." : "Crop created successfully.");
      setForm(initialForm); setEditing(null); await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  const startEdit = (crop) => {
    setEditing(crop._id);
    setForm({ name: crop.name || "", category: crop.category || "fruits", description: crop.description || "", unit: crop.unit || "kg", imageUrl: crop.imageUrl || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const perform = async (row, action) => {
    setError(""); setNotice("");
    try {
      if (resource === "crops" && action === "delete") await request(`/api/admin/crops/${row._id}`, "DELETE");
      if (resource === "crops" && action === "toggle") await request(`/api/admin/crops/${row._id}`, "PATCH", { isActive: !row.isActive });
      if (resource === "users" && action === "verify") await request(`/api/admin/users/${row._id}/verify`, "PATCH", { isVerified: !row.isVerified });
      setNotice(action === "delete" ? "Crop deleted." : action === "verify" ? "Farmer Group verification updated." : "Crop status updated.");
      setConfirming(null); await load();
    } catch (e) { setError(e.message); setConfirming(null); }
  };

  if (isPending || !session) return <main className="dashboard-loading">Checking administrator access...</main>;
  if (session.user.role !== "admin") return <main className="dashboard-loading">Redirecting...</main>;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header"><Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link><Link href="/dashboard/admin" className="dashboard-logout">Admin overview</Link></header>
      <section className="dashboard-content">
        <span className="section-kicker">ADMINISTRATION</span><h1>{heading}</h1><p className="dashboard-intro">{description}</p>
        <div className="operator-workspace-actions"><Link href="/dashboard/admin">Platform overview</Link><Link href="/dashboard/admin/batches">All batches</Link><Link href="/dashboard/admin/crops">Crops</Link><Link href="/dashboard/admin/users">Users</Link><Link href="/dashboard/admin/transactions">Transactions</Link></div>
        {resource === "crops" && <form className="admin-data-form" onSubmit={saveCrop}>
          <h2>{editing ? "Edit crop" : "Add a crop"}</h2>
          <div className="admin-batch-filters"><input required maxLength={100} placeholder="Crop name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="fruits">Fruits</option><option value="vegetables">Vegetables</option><option value="grains">Grains</option><option value="pulses">Pulses</option><option value="spices">Spices</option><option value="organic">Organic</option></select></div>
          <textarea required maxLength={500} placeholder="Short crop description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="admin-batch-filters"><input placeholder="Image URL (optional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /><input placeholder="Unit (kg)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
          <div className="operator-workspace-actions"><button disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create crop"}</button>{editing && <button type="button" onClick={() => { setEditing(null); setForm(initialForm); }}>Cancel edit</button>}</div>
        </form>}
        {resource !== "crops" && <div className="admin-batch-filters"><select value={filter} onChange={(e) => setFilter(e.target.value)}>{(resource === "users" ? ["all", "user", "operator", "admin"] : ["all", "initiated", "paid", "failed", "cancelled", "review", "refund_pending", "refunded"]).map((v) => <option value={v} key={v}>{v === "all" ? "All " + (resource === "users" ? "roles" : "payment statuses") : label(v)}</option>)}</select></div>}
        {resource === "payments" && <div className="admin-metric-grid"><article><span>Valid revenue</span><strong>{money(summary.validRevenue)}</strong><small>{summary.validPayments} valid payments</small></article></div>}
        {error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="marketplace-message" role="status">{notice}</p>}
        {loading ? <p>Loading records...</p> : rows.length === 0 ? <div className="marketplace-empty"><h3>No records found</h3><p>There are no records for this filter yet.</p></div> : <div className="operator-workspace-list">
          {rows.map((row) => <article className="operator-workspace-card" key={row._id}>
            {resource === "crops" ? <><span className="crop-origin">{row.isActive ? "Active" : "Inactive"} · {label(row.category)}</span><h2>{row.name}</h2><p>{row.description}</p><p>Unit: {row.unit || "kg"}</p><div className="operator-workspace-actions"><button onClick={() => startEdit(row)}>Edit</button><button onClick={() => perform(row, "toggle")}>{row.isActive ? "Deactivate" : "Activate"}</button><button onClick={() => setConfirming(row)}>Delete</button></div></> :
            resource === "users" ? <><span className="crop-origin">{label(row.role)}{row.role === "operator" ? ` · ${row.isVerified ? "Verified" : "Pending"}` : ""}</span><h2>{row.name || "NabannaMart member"}</h2><p>{row.email}</p><p>{row.district || "District not provided"} · {row.phone || "No phone"}</p>{row.role === "operator" && <><p>Farmer Group: {row.farmName || "Not provided"}</p><button onClick={() => perform(row, "verify")}>{row.isVerified ? "Revoke verification" : "Verify Farmer Group"}</button></>}</> :
            <><span className="crop-origin">{label(row.status)}</span><h2>{row.batchTitle || row.cropName || "Payment transaction"}</h2><p>{row.buyerName} · {row.buyerEmail}</p><p>Order: {row.orderNumber || "—"} · Farmer Group: {row.operatorName || "—"}</p><p>Transaction: {row.transactionId}</p><strong>{money(row.amount)}</strong><p>{row.currency || "BDT"} · {row.createdAt ? new Date(row.createdAt).toLocaleString("en-GB") : "Date unavailable"}</p></>}
          </article>)}
        </div>}
        <Link href="/dashboard" className="auth-back">← Back to dashboard</Link>
      </section>
      {confirming && <div className="admin-confirm-overlay" role="presentation"><section className="admin-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-confirm-title"><h2 id="admin-confirm-title">Delete this crop?</h2><p>This action cannot be undone. Crops used by harvest batches cannot be deleted; deactivate them instead.</p><div className="operator-workspace-actions"><button onClick={() => setConfirming(null)}>Keep crop</button><button onClick={() => perform(confirming, "delete")}>Confirm delete</button></div></section></div>}
    </main>
  );
}
