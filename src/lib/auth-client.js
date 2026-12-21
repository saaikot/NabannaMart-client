"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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

export const API_URL = baseURL;
