"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient, API_URL } from "@/lib/auth-client";

export default function NewBatchPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [crops, setCrops] = useState([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ cropId: "", title: "", description: "", price: "", quantity: "", minOrderKg: "1", deliveryCharge: "0", harvestDate: "", isOrganic: false });

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session || session.user.role !== "operator" || !session.user.isVerified) return;
    let active = true;
    fetch(`${API_URL}/api/crops`)
      .then((response) => response.json())
      .then((result) => {
        if (!result.success) throw new Error(result.message || "Unable to load crop list.");
        if (active) {
          setCrops(result.data || []);
          setForm((current) => ({ ...current, cropId: current.cropId || result.data?.[0]?._id || "" }));
        }
      })
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoadingCrops(false));
    return () => { active = false; };
  }, [session]);

  const update = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error(tokenResult.error?.message || "Could not create an access token.");
      const response = await fetch(`${API_URL}/api/batches`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenResult.data.token}` },
        body: JSON.stringify({ ...form, price: Number(form.price), quantity: Number(form.quantity), minOrderKg: Number(form.minOrderKg), deliveryCharge: Number(form.deliveryCharge) }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Batch could not be created.");
      setSuccess("Your harvest batch has been published.");
      setTimeout(() => router.push("/marketplace"), 900);
    } catch (requestError) {
      setError(requestError.message || "Unable to publish this batch.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending || !session) return <main className="dashboard-loading">Loading your account...</main>;
  if (session.user.role !== "operator") return <main className="dashboard-page"><section className="dashboard-content"><h1>Operator access required</h1><p>This page is only available to Farmer Group accounts.</p><Link href="/dashboard">Back to account</Link></section></main>;
  if (!session.user.isVerified) return <main className="dashboard-page"><section className="dashboard-content"><span className="section-kicker">FARMER GROUP</span><h1>Verification pending.</h1><p className="dashboard-intro">Your account is waiting for admin verification. You can create batches after you are verified.</p><Link href="/dashboard">Back to account</Link></section></main>;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link>
        <Link href="/dashboard" className="dashboard-logout">My account</Link>
      </header>
      <section className="dashboard-content batch-form-content">
        <span className="section-kicker">FARMER GROUP WORKSPACE</span>
        <h1>Publish a harvest batch.</h1>
        <p className="dashboard-intro">Share your available produce with buyers across Bangladesh.</p>
        {loadingCrops ? <p>Loading crop catalog...</p> : (
          <form className="auth-form batch-form" onSubmit={submit}>
            <label>Crop type
              <select name="cropId" value={form.cropId} onChange={update} required>
                {crops.map((crop) => <option key={crop._id} value={crop._id}>{crop.name}</option>)}
              </select>
            </label>
            <label>Batch title
              <input name="title" value={form.title} onChange={update} required maxLength={120} placeholder="e.g. Fresh aromatic rice harvest" />
            </label>
            <label>Description
              <textarea name="description" value={form.description} onChange={update} required maxLength={1000} rows={4} placeholder="Describe quality, harvest details and handling..." />
            </label>
            <div className="batch-form-grid">
              <label>Price per unit (BDT)<input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={update} required /></label>
              <label>Available quantity<input name="quantity" type="number" min="0.01" step="0.01" value={form.quantity} onChange={update} required /></label>
              <label>Minimum order quantity<input name="minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={update} required /></label>
              <label>Delivery charge (BDT)<input name="deliveryCharge" type="number" min="0" step="0.01" value={form.deliveryCharge} onChange={update} required /></label>
            </div>
            <label>Harvest date<input name="harvestDate" type="date" value={form.harvestDate} onChange={update} required /></label>
            <label className="batch-organic-check"><input name="isOrganic" type="checkbox" checked={form.isOrganic} onChange={update} />This batch is organically produced</label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            {success && <p className="batch-success" role="status">{success}</p>}
            <button className="auth-submit" type="submit" disabled={saving || loadingCrops || crops.length === 0}>{saving ? "Publishing..." : "Publish batch"} <span>↗</span></button>
          </form>
        )}
        <Link href="/dashboard" className="auth-back">← Back to account</Link>
      </section>
    </main>
  );
}
