"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient, API_URL } from "@/lib/auth-client";

export default function AdminOperatorsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOperators = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Admin access token is unavailable.");
      const response = await fetch(`${API_URL}/api/admin/operators`, {
        headers: { Authorization: `Bearer ${tokenResult.data.token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load applications.");
      setOperators(result.data || []);
    } catch (requestError) {
      setError(requestError.message || "Unable to load Farmer Group applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (session?.user?.role === "admin") {
      const timer = setTimeout(loadOperators, 0);
      return () => clearTimeout(timer);
    }
  }, [isPending, session, router, loadOperators]);

  const approve = async (operatorId) => {
    setWorkingId(operatorId);
    setError("");
    setNotice("");
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Admin access token is unavailable.");
      const response = await fetch(`${API_URL}/api/admin/operators/${operatorId}/verify`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tokenResult.data.token}` },
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Verification failed.");
      setNotice("Farmer Group verified. The operator can now publish batches.");
      setOperators((current) => current.filter((operator) => operator._id !== operatorId));
    } catch (requestError) {
      setError(requestError.message || "Unable to verify this account.");
    } finally {
      setWorkingId("");
    }
  };

  if (isPending || !session) return <main className="dashboard-loading">Loading admin workspace...</main>;
  if (session.user.role !== "admin") return <main className="dashboard-page"><section className="dashboard-content"><h1>Administrator access required</h1><Link href="/dashboard">Back to account</Link></section></main>;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link href="/" className="auth-brand"><span className="brand-mark">N</span><span>Nabanna<span className="brand-highlight">Mart</span></span></Link>
        <Link href="/dashboard" className="dashboard-logout">My account</Link>
      </header>
      <section className="dashboard-content admin-review-content">
        <span className="section-kicker">ADMINISTRATION</span>
        <h1>Farmer Group applications.</h1>
        <p className="dashboard-intro">Review new operator accounts and verify eligible groups before they publish harvest batches.</p>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="batch-success" role="status">{notice}</p>}
        {loading ? <p>Loading applications...</p> : operators.length === 0 ? (
          <div className="marketplace-empty"><h3>No pending applications</h3><p>All current Farmer Group accounts have been reviewed.</p></div>
        ) : (
          <div className="admin-operator-list">
            {operators.map((operator) => (
              <article className="admin-operator-card" key={operator._id}>
                <div>
                  <h2>{operator.farmName || operator.name || "Farmer Group"}</h2>
                  <p>{operator.name} · {operator.email}</p>
                  <span>{operator.district || "District not provided"}{operator.phone ? ` · ${operator.phone}` : ""}</span>
                </div>
                <button type="button" onClick={() => approve(operator._id)} disabled={workingId === operator._id}>
                  {workingId === operator._id ? "Verifying..." : "Verify group"}
                </button>
              </article>
            ))}
          </div>
        )}
        <Link href="/dashboard" className="auth-back">← Back to account</Link>
      </section>
    </main>
  );
}
