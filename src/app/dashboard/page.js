"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient, API_URL } from "@/lib/auth-client";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [apiStatus, setApiStatus] = useState("Not checked");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  const verifyApiAccess = async () => {
    setChecking(true);
    setApiStatus("Checking...");
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) {
        throw new Error(tokenResult.error?.message || "JWT token was not returned.");
      }

      const response = await fetch(`${API_URL}/api/test/protected`, {
        headers: { Authorization: `Bearer ${tokenResult.data.token}` },
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.message || "API authorization failed.");
      setApiStatus("JWT verified successfully. Backend connection is working.");
    } catch (error) {
      setApiStatus(error.message || "Unable to verify API access.");
    } finally {
      setChecking(false);
    }
  };

  const signOut = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  if (isPending || !session) {
    return <main className="dashboard-loading">Loading your account...</main>;
  }

  const user = session.user;
  const roleLabel = user.role === "operator" ? "Farmer Group" : user.role === "admin" ? "Administrator" : "Buyer";

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link href="/" className="auth-brand">
          <span className="brand-mark">N</span>
          <span>Nabanna<span className="brand-highlight">Mart</span></span>
        </Link>
        <button type="button" className="dashboard-logout" onClick={signOut}>Sign out</button>
      </header>
      <section className="dashboard-content">
        <span className="section-kicker">ACCOUNT OVERVIEW</span>
        <h1>Welcome, {user.name || "there"}.</h1>
        <p className="dashboard-intro">Your NabannaMart account is connected.</p>

        <div className="dashboard-profile">
          <div><span>Account name</span><strong>{user.name}</strong></div>
          <div><span>Email address</span><strong>{user.email}</strong></div>
          <div><span>Account type</span><strong>{roleLabel}</strong></div>
          {user.district && <div><span>District</span><strong>{user.district}</strong></div>}
          {user.farmName && <div><span>Farm / Group</span><strong>{user.farmName}</strong></div>}
          {user.role === "admin" && (
            <Link href="/dashboard/admin/operators" className="dashboard-action-link">Review Farmer Group applications ↗</Link>
          )}
          {user.role === "operator" && (
            <>
              <div className="dashboard-notice">
                {user.isVerified
                  ? "Your Farmer Group account is verified."
                  : "Your account is waiting for admin verification. You can create batches after you are verified."}
              </div>
              {user.isVerified && (
                <div className="operator-dashboard-actions"><Link href="/dashboard/batches" className="dashboard-action-link">Manage my batches ↗</Link><Link href="/dashboard/orders/operator" className="dashboard-action-link">Manage orders ↗</Link><Link href="/dashboard/batches/new" className="dashboard-action-link">Create a harvest batch ↗</Link></div>
              )}
            </>
          )}
        </div>

        <div className="dashboard-api">
          <div>
            <h2>Backend connection</h2>
            <p>{apiStatus}</p>
          </div>
          <button type="button" onClick={verifyApiAccess} disabled={checking}>
            {checking ? "Verifying..." : "Test secure connection"}
          </button>
        </div>
      </section>
    </main>
  );
}
