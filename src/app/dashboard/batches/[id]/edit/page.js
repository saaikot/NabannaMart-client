"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";

export default function EditBatchPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [form, setForm] = useState({ title: "", description: "", price: "", quantity: "", minOrderKg: "1", deliveryCharge: "0", harvestDate: "", isOrganic: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session && session.user.role !== "operator") router.replace("/dashboard");
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session || !id || session.user.role !== "operator") return;
    let active = true;
    (async () => {
      try {
        const token = await authClient.token();
        if (token.error || !token.data?.token) throw new Error("Authentication required.");
        const response = await fetch(`${API_URL}/api/batches/${id}`, { headers: { Authorization: `Bearer ${token.data.token}` }, cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to load batch.");
        if (result.data.operatorId !== session.user.id) throw new Error("This batch does not belong to your account.");
        if (active) setForm({ title: result.data.title, description: result.data.description, price: String(result.data.price), quantity: String(result.data.quantity), minOrderKg: String(result.data.minOrderKg || 1), deliveryCharge: String(result.data.deliveryCharge || 0), harvestDate: new Date(result.data.harvestDate).toISOString().slice(0,10), isOrganic: Boolean(result.data.isOrganic) });
      } catch (e) { if (active) setError(e.message); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [session, id]);

  const update = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const token = await authClient.token();
      if (token.error || !token.data?.token) throw new Error("Authentication required.");
      const response = await fetch(`${API_URL}/api/batches/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token.data.token}` }, body: JSON.stringify({ ...form, price: Number(form.price), quantity: Number(form.quantity), minOrderKg: Number(form.minOrderKg), deliveryCharge: Number(form.deliveryCharge) }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to update batch.");
      setSuccess("Batch updated successfully.");
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  if (isPending || !session) return <main className="dashboard-loading">Loading batch...</main>;
  return <main className="dashboard-page"><header className="dashboard-header"><Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link><Link href="/dashboard/batches" className="dashboard-logout">My batches</Link></header><section className="dashboard-content batch-form-content"><span className="section-kicker">FARMER GROUP WORKSPACE</span><h1>Edit harvest batch</h1><p className="dashboard-intro">Update your listing details. Already ordered quantities are protected.</p>{loading ? <p>Loading batch details...</p> : <form className="auth-form batch-form" onSubmit={submit}><label>Batch title<input name="title" value={form.title} onChange={update} required maxLength={120}/></label><label>Description<textarea name="description" value={form.description} onChange={update} required maxLength={1000} rows={4}/></label><div className="batch-form-grid"><label>Price per unit (BDT)<input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={update} required/></label><label>Total quantity<input name="quantity" type="number" min="1" step="1" value={form.quantity} onChange={update} required/></label><label>Minimum order quantity<input name="minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={update} required/></label><label>Delivery charge (BDT)<input name="deliveryCharge" type="number" min="0" step="0.01" value={form.deliveryCharge} onChange={update} required/></label></div><label>Harvest date<input name="harvestDate" type="date" value={form.harvestDate} onChange={update} required/></label><label className="batch-organic-check"><input name="isOrganic" type="checkbox" checked={form.isOrganic} onChange={update}/>Organically produced</label>{error && <p className="auth-error" role="alert">{error}</p>}{success && <p className="batch-success" role="status">{success}</p>}<button className="auth-submit" type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}<span>↗</span></button></form>}<Link href="/dashboard/batches" className="auth-back">← Back to my batches</Link></section></main>;
}
