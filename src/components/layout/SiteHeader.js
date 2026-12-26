"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const signOut = async () => {
    await authClient.signOut();
    router.refresh();
    router.push("/");
  };

  return (
    <header className="site-header">
      <div className="container nav-content">
        <Link href="/" className="brand">
          <span className="brand-mark">N</span>
          <span>
            Nabanna<span className="brand-highlight">Mart</span>
            <small>FRESH FROM THE ROOTS</small>
          </span>
        </Link>

        <nav className="desktop-nav">
          <Link href="/">Home</Link>
          <Link href="/marketplace">Marketplace</Link>
          <Link href="/about#how-it-works">How it works</Link>
          <Link href="/about">About us</Link>
        </nav>

        <div className="nav-actions">
          {!isPending && session ? (
            <>
              <Link href="/dashboard" className="login-link">
                My account
              </Link>
              <button type="button" className="primary-button nav-button" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="login-link">
                Log in
              </Link>
              <Link href="/register" className="primary-button nav-button">
                Get started <span>↗</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
