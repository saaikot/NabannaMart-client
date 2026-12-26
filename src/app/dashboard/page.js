"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function getInitials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "N";
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  const signOut = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  if (isPending || !session) {
    return <main className="premium-dashboard-loading"><span className="dashboard-loader" />Preparing your workspace...</main>;
  }

  const user = session.user;
  const role = user.role || "user";
  const roleLabel = role === "operator" ? "Farmer Group" : role === "admin" ? "Administrator" : "Buyer";
  const verified = role !== "operator" || Boolean(user.isVerified);
  const actions = role === "admin"
    ? [
        { number: "01", eyebrow: "PLATFORM ANALYTICS", title: "Platform overview", description: "Monitor users, inventory, orders, payment totals and recent marketplace activity.", href: "/dashboard/admin", label: "View analytics" },
        { number: "02", eyebrow: "ACCOUNT REVIEW", title: "Farmer Group applications", description: "Review new operator registrations and verify eligible groups.", href: "/dashboard/admin/operators", label: "Review applications" },
        { number: "03", eyebrow: "MARKETPLACE INVENTORY", title: "All harvest batches", description: "View and monitor all crop batches published by Farmer Groups.", href: "/dashboard/admin/batches", label: "View all batches" },
        { number: "04", eyebrow: "CROP CATALOG", title: "Manage crops", description: "Create, update and manage the active crop catalog.", href: "/dashboard/admin/crops", label: "Manage crops" },
        { number: "05", eyebrow: "USER DIRECTORY", title: "Platform users", description: "Review user accounts and Farmer Group verification.", href: "/dashboard/admin/users", label: "View users" },
        { number: "06", eyebrow: "PAYMENT MONITORING", title: "Transactions", description: "Review payment attempts and confirmed revenue.", href: "/dashboard/admin/transactions", label: "View transactions" },
      ]
    : role === "operator"
      ? [
          { number: "01", eyebrow: "YOUR INVENTORY", title: "Manage harvest batches", description: "Review your listings, update availability and keep harvest details current.", href: "/dashboard/batches", label: "View my batches" },
          { number: "02", eyebrow: "ORDER MANAGEMENT", title: "Buyer orders", description: "Review incoming orders and update each order as it moves forward.", href: "/dashboard/orders/operator", label: "Manage orders" },
          ...(verified ? [{ number: "03", eyebrow: "NEW LISTING", title: "Create a harvest batch", description: "Publish a new crop batch to the NabannaMart marketplace.", href: "/dashboard/batches/new", label: "Create a batch" }] : []),
        ]
      : [
          { number: "01", eyebrow: "DISCOVER CROPS", title: "Explore the marketplace", description: "Browse fresh harvests, compare listings and find crops from verified groups.", href: "/marketplace", label: "Explore marketplace" },
          { number: "02", eyebrow: "YOUR PURCHASES", title: "Order history", description: "Keep track of your purchases, order progress and delivery information.", href: "/dashboard/orders", label: "View my orders" },
          { number: "03", eyebrow: "PAYMENT RECORDS", title: "Payment history", description: "Review your payment attempts and completed transactions.", href: "/dashboard/payments", label: "View payments" },
        ];

  actions.push({ number: "AI", eyebrow: "AGRICULTURAL GUIDANCE", title: "Nabanna AI assistant", description: "Get practical information about crop planning, cultivation, harvest handling and storage.", href: "/assistant", label: "Ask Nabanna AI" });

  return (
    <main className="premium-dashboard">
      <aside className="dashboard-sidebar">
        <Link href="/" className="dashboard-brand">
          <span className="brand-mark">N</span>
          <span>Nabanna<span className="brand-highlight">Mart</span><small>FRESH FROM THE ROOTS</small></span>
        </Link>
        <div className="dashboard-sidebar-label">WORKSPACE</div>
        <nav className="dashboard-side-nav" aria-label="Dashboard navigation">
          <a className="active" href="#overview"><span className="side-nav-icon">⌂</span> Overview</a>
          <a href="#profile"><span className="side-nav-icon">◉</span> My profile</a><Link href="/dashboard/profile"><span className="side-nav-icon">✎</span> Edit profile</Link>
          {role === "operator" && <>
            <Link href="/dashboard/batches"><span className="side-nav-icon">▤</span> My batches</Link>
            <Link href="/dashboard/orders/operator"><span className="side-nav-icon">▧</span> Orders</Link>
          </>}
          {role === "user" && <><Link href="/dashboard/orders"><span className="side-nav-icon">▧</span> My orders</Link><Link href="/dashboard/payments"><span className="side-nav-icon">৳</span> Payments</Link></>}
          {role === "admin" && <>
            <Link href="/dashboard/admin"><span className="side-nav-icon">▥</span> Analytics</Link>
            <Link href="/dashboard/admin/operators"><span className="side-nav-icon">✓</span> Verification</Link>
            <Link href="/dashboard/admin/batches"><span className="side-nav-icon">▤</span> All batches</Link><Link href="/dashboard/admin/crops"><span className="side-nav-icon">◈</span> Crops</Link><Link href="/dashboard/admin/users"><span className="side-nav-icon">◎</span> Users</Link><Link href="/dashboard/admin/transactions"><span className="side-nav-icon">৳</span> Transactions</Link>
          </>}
          <Link href="/marketplace"><span className="side-nav-icon">⌕</span> Marketplace</Link>
          <Link href="/assistant"><span className="side-nav-icon">✳</span> Nabanna AI</Link>
        </nav>
        <div className="dashboard-sidebar-bottom">
          <div className="sidebar-help-mark">N</div>
          <p>Growing together,<br />from farm to family.</p>
          <Link href="/">Visit marketplace ↗</Link>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="premium-dashboard-topbar">
          <div><span className="topbar-eyebrow">NABANNAMART / ACCOUNT</span><strong>My workspace</strong></div>
          <div className="topbar-actions">
            <span className="topbar-role">{roleLabel}</span>
            <button type="button" className="premium-signout" onClick={signOut}>Sign out <span>↗</span></button>
          </div>
        </header>

        <div className="dashboard-main-inner">
          <section className="dashboard-welcome" id="overview">
            <div className="welcome-copy">
              <span className="premium-kicker"><i /> YOUR ACCOUNT, YOUR SPACE</span>
              <h1>Good to have you<br /><em>{user.name?.split(" ")[0] || "here"}.</em></h1>
              <p>Manage your account and everything you do with NabannaMart from one simple workspace.</p>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="welcome-art-ring" />
              <span className="welcome-art-letter">N</span>
              <span className="welcome-art-caption">FRESH · LOCAL · CONNECTED</span>
            </div>
          </section>

          {role === "operator" && (
            <section className={verified ? "verification-strip is-verified" : "verification-strip is-pending"}>
              <span className="verification-symbol">{verified ? "✓" : "!"}</span>
              <div><strong>{verified ? "Farmer Group verified" : "Verification in progress"}</strong><p>{verified ? "Your account is verified. You can publish and manage harvest batches." : "Your account is waiting for admin verification. You can create batches after you are verified."}</p></div>
              <span className="verification-status">{verified ? "VERIFIED" : "PENDING"}</span>
            </section>
          )}

          <section className="dashboard-section-heading">
            <div><span className="premium-kicker">GET THINGS DONE</span><h2>Your workspace</h2></div>
            <p>Shortcuts to the things you use most.</p>
          </section>

          <section className="dashboard-action-grid">
            {actions.map((action) => (
              <article className="premium-action-card" key={action.number}>
                <div className="action-card-top"><span>{action.eyebrow}</span><span>{action.number}</span></div>
                <div className="action-card-symbol">{action.number === "01" ? "↗" : action.number === "02" ? "▤" : "＋"}</div>
                <h3>{action.title}</h3>
                <p>{action.description}</p>
                <Link href={action.href}>{action.label}<span>↗</span></Link>
              </article>
            ))}
          </section>

          <section className="dashboard-profile-section" id="profile">
            <div className="dashboard-section-heading profile-heading">
              <div><span className="premium-kicker">YOUR INFORMATION</span><h2>Profile overview</h2></div>
              <span className="profile-private-note">Your account details</span>
            </div>
            <div className="premium-profile-card">
              <div className="profile-card-intro">
                <div className="profile-avatar">{getInitials(user.name)}</div>
                <div className="profile-identity"><h3>{user.name || "NabannaMart member"}</h3><p>{user.email}</p><span className="profile-role-chip">{roleLabel}</span></div>
                <div className="profile-member-mark"><span>MEMBER</span><strong>NM</strong></div>
              </div>
              <div className="profile-detail-grid">
                <div><span>Full name</span><strong>{user.name || "Not provided"}</strong></div>
                <div><span>Email address</span><strong>{user.email || "Not provided"}</strong></div>
                <div><span>Account type</span><strong>{roleLabel}</strong></div>
                <div><span>Phone number</span><strong>{user.phone || "Not added yet"}</strong></div>
                <div><span>District</span><strong>{user.district || "Not added yet"}</strong></div>
                {role === "operator" && <div><span>Farmer Group / Farm</span><strong>{user.farmName || "Not added yet"}</strong></div>}
              </div>
            </div>
          </section>

          <footer className="premium-dashboard-footer"><span>© {new Date().getFullYear()} NabannaMart</span><span>Connecting harvests with homes.</span><Link href="/">Back to website ↗</Link></footer>
        </div>
      </section>
    </main>
  );
}
