"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [form, setForm] = useState({ name: "", phone: "", district: "", address: "", farmName: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!session?.user) return undefined;
    const timer = setTimeout(() => setForm({
      name: session.user.name || "",
      phone: session.user.phone || "",
      district: session.user.district || "",
      address: session.user.address || "",
      farmName: session.user.farmName || "",
    }), 0);
    return () => clearTimeout(timer);
  }, [isPending, session, router]);

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const result = await authClient.updateUser({
        name: form.name.trim(),
        phone: form.phone.trim(),
        district: form.district.trim(),
        address: form.address.trim(),
        ...(session.user.role === "operator" ? { farmName: form.farmName.trim() } : {}),
      });
      if (result.error) throw new Error(result.error.message || "Unable to update profile.");
      setNotice("Profile updated successfully.");
      await authClient.getSession();
      router.refresh();
    } catch (requestError) {
      setError(requestError.message || "Unable to update profile.");
    } finally { setSaving(false); }
  };

  if (isPending || !session) return <main className="dashboard-loading">Loading profile...</main>;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header"><Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link><Link href="/dashboard" className="dashboard-logout">My workspace</Link></header>
      <section className="dashboard-content">
        <span className="section-kicker">ACCOUNT SETTINGS</span><h1>Edit profile</h1><p className="dashboard-intro">Update your contact and delivery information. Your email and account role cannot be changed here.</p>
        {error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="marketplace-message" role="status">{notice}</p>}
        <form className="admin-data-form" onSubmit={submit}>
          <label>Full name<input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email address<input value={session.user.email || ""} disabled readOnly /></label>
          <label>Account role<input value={session.user.role === "admin" ? "Administrator" : session.user.role === "operator" ? "Farmer Group" : "Buyer"} disabled readOnly /></label>
          <label>Phone number<input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>District<input required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} /></label>
          <label>Address<textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
          {session.user.role === "operator" && <label>Farmer Group / Farm name<input required value={form.farmName} onChange={(e) => setForm({ ...form, farmName: e.target.value })} /></label>}
          <div className="operator-workspace-actions"><button disabled={saving}>{saving ? "Saving..." : "Save profile"}</button><Link href="/dashboard">Cancel</Link></div>
        </form>
      </section>
    </main>
  );
}
