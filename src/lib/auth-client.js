
"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

// Requests use the current frontend origin.
// Next.js rewrites proxy /api/* requests to the backend.
const baseURL = "";

export const authClient = createAuthClient({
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
