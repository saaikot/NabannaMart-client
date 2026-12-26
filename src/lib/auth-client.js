
"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

// Send Better Auth requests directly to the API origin so the browser
// consistently stores and sends the auth session cookie for the same host.
const baseURL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string" },
        isVerified: { type: "boolean" },
        phone: { type: "string" },
        district: { type: "string" },
        address: { type: "string" },
        farmName: { type: "string" },
      },
    }),
    jwtClient(),
  ],
});

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
