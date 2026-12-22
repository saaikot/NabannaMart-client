"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export function SessionLink({ href, authenticatedHref = "/dashboard", className, children }) {
  const { data: session, isPending } = authClient.useSession();
  const destination = !isPending && session ? authenticatedHref : href;

  return (
    <Link href={destination} className={className}>
      {children}
    </Link>
  );
}

export function GuestOnly({ children }) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || session) return null;
  return children;
}
