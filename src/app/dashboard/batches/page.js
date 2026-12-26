"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";

const money = (value) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const normalizeStatus = (status) =>
  String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

const statusLabel = (status) =>
  normalizeStatus(status).replace(/_/g, " ").toUpperCase() || "STATUS UNKNOWN";

export default function OperatorBatchesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmBatchId, setConfirmBatchId] = useState("");
  const [updatingBatchId, setUpdatingBatchId] = useState("");
  const [deletingBatchId, setDeletingBatchId] = useState("");

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
    if (!isPending && session && session.user.role !== "operator") {
      router.replace("/dashboard");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session || session.user.role !== "operator") return undefined;

    let active = true;

    (async () => {
      try {
        const token = await authClient.token();
        if (token.error || !token.data?.token) {
          throw new Error("Authentication required.");
        }

        const response = await fetch(`${API_URL}/api/batches/mine`, {
          headers: { Authorization: `Bearer ${token.data.token}` },
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load batches.");
        }

        if (active) setItems(Array.isArray(result.data) ? result.data : []);
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load batches.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [session]);

  const getToken = async () => {
    const token = await authClient.token();
    if (token.error || !token.data?.token) {
      throw new Error("Authentication required.");
    }
    return token.data.token;
  };

  const deleteBatch = async (batchId) => {
    setError("");
    setDeletingBatchId(batchId);

    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/api/batches/${batchId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete batch.");
      }

      setItems((current) => current.filter((item) => item._id !== batchId));
      setConfirmBatchId("");
    } catch (requestError) {
      setError(requestError.message || "Unable to delete batch.");
    } finally {
      setDeletingBatchId("");
    }
  };

  const updateBatchStatus = async (batchId, status) => {
    setError("");
    setUpdatingBatchId(batchId);

    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/api/batches/${batchId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update batch.");
      }

      setItems((current) =>
        current.map((item) => (item._id === batchId ? result.data : item))
      );
      setConfirmBatchId("");
    } catch (requestError) {
      setError(requestError.message || "Unable to update batch.");
    } finally {
      setUpdatingBatchId("");
    }
  };

  if (isPending || !session) {
    return <main className="dashboard-loading">Loading workspace...</main>;
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link href="/" className="auth-brand">
          <span className="brand-mark">N</span>
          <span>
            Nabanna<span className="brand-highlight">Mart</span>
          </span>
        </Link>
        <Link href="/dashboard" className="dashboard-logout">
          My account
        </Link>
      </header>

      <section className="dashboard-content">
        <span className="section-kicker">FARMER GROUP WORKSPACE</span>
        <h1>My harvest batches</h1>
        <p className="dashboard-intro">
          Review and update the produce listings published by your group.
        </p>

        <div className="operator-workspace-actions">
          <Link href="/dashboard/batches/new">Create new batch</Link>
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}

        {loading ? (
          <p>Loading batches...</p>
        ) : items.length === 0 ? (
          <div className="marketplace-empty">
            <h3>No batches yet</h3>
            <p>Your published harvest batches will appear here.</p>
          </div>
        ) : (
          <div className="operator-workspace-list">
            {items.map((batch) => {
              const status = normalizeStatus(batch.status);
              const isAvailable = status === "available";
              const isDispatched = status === "dispatched";
              const isCancelled = status === "cancelled";

              return (
                <article className="operator-workspace-card" key={batch._id}>
                  <span className="crop-origin">{statusLabel(batch.status)}</span>
                  <h2>{batch.title || "Untitled harvest batch"}</h2>
                  <p>
                    {batch.cropName || "Crop"} · {batch.district || "District unavailable"} ·{" "}
                    {Number(batch.availableQuantity) || 0} / {Number(batch.quantity) || 0}{" "}
                    {batch.unit || "kg"} available
                  </p>
                  <strong>{money(batch.price)} / {batch.unit || "kg"}</strong>

                  <div className="operator-workspace-actions">
                    <Link href={`/dashboard/batches/${batch._id}/edit`}>Edit batch</Link>
                    <Link href={`/marketplace/${batch._id}`}>View listing</Link>

                    {isAvailable && (
                      <>
                        <button
                          type="button"
                          disabled={updatingBatchId === batch._id}
                          onClick={() => updateBatchStatus(batch._id, "dispatched")}
                        >
                          Mark dispatched
                        </button>
                        <button
                          type="button"
                          disabled={updatingBatchId === batch._id}
                          onClick={() => setConfirmBatchId(batch._id)}
                        >
                          Cancel batch
                        </button>
                      </>
                    )}

                    {isDispatched && (
                      <button
                        type="button"
                        disabled={updatingBatchId === batch._id}
                        onClick={() => updateBatchStatus(batch._id, "delivered")}
                      >
                        Mark delivered
                      </button>
                    )}

                    {!isCancelled && (
                      <button
                        type="button"
                        disabled={deletingBatchId === batch._id}
                        onClick={() => setConfirmBatchId(`delete:${batch._id}`)}
                      >
                        Delete batch
                      </button>
                    )}
                  </div>

                  {confirmBatchId === batch._id && (
                    <div className="marketplace-empty" role="group" aria-label="Confirm batch cancellation">
                      <p>
                        Cancel this harvest batch? Paid orders will be marked refund pending.
                      </p>
                      <button
                        type="button"
                        disabled={updatingBatchId === batch._id}
                        onClick={() => updateBatchStatus(batch._id, "cancelled")}
                      >
                        Confirm cancellation
                      </button>
                      <button type="button" onClick={() => setConfirmBatchId("")}>
                        Keep batch
                      </button>
                    </div>
                  )}

                  {confirmBatchId === `delete:${batch._id}` && (
                    <div className="marketplace-empty" role="group" aria-label="Confirm batch deletion">
                      <p>
                        Delete this batch? Batches with paid or reserved orders cannot be deleted.
                      </p>
                      <button
                        type="button"
                        disabled={deletingBatchId === batch._id}
                        onClick={() => deleteBatch(batch._id)}
                      >
                        Confirm deletion
                      </button>
                      <button type="button" onClick={() => setConfirmBatchId("")}>
                        Keep batch
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
