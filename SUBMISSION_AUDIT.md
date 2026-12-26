# NabannaMart Submission Audit

Audit date: 2026-12-27

## Repository and deployment snapshot

- Client repository: https://github.com/saaikot/NabannaMart-client
- Server repository: https://github.com/saaikot/NabannaMart-server
- Production client: https://nabanna-mart-client.vercel.app/
- Production API health URL: https://nabannamart-api.onrender.com/api/health
- Client main HEAD: `2b13c902f06cf4108f01fb1b7fba13633f1b99d7`
- Server main HEAD: `2a5644e06a4d9fddbd8c1a0d01f4b3ce27dd67cd`

The client commit has a successful Vercel status check. Neither repository currently reports GitHub Actions workflow runs. This audit does not treat the Vercel status as proof that all application workflows work.

## Source-code review

Reviewed the current main-branch README files, package manifests, Better Auth configuration, Express app wiring, batch routes, order routes, payment routes, client auth client, and Buyer order-history page.

### Implemented in source

- Better Auth with MongoDB adapter, JWT plugin, and server-controlled account roles.
- Buyer, Farmer Group Operator, and Admin route authorization.
- Crop catalog and harvest batch listing/management.
- Search/filter/sort and paginated marketplace API (documented as nine items per page).
- Buyer order creation with server-side quantity, minimum-order, price, and delivery-charge calculations.
- Operator order lifecycle controls.
- SSLCommerz hosted checkout, success/fail/cancel/IPN handlers, server-side transaction validation, and duplicate-payment protections.
- Clearly labelled demo-payment flow controlled by environment flags.
- Server-side Gemini agricultural assistant route.
- Admin analytics and management routes.
- README setup, environment, deployment, and payment-safety documentation.

### Important operational notes

- `refund_pending` is a tracking state, not proof that an actual refund has been issued. The README correctly documents manual refund handling.
- The Render Blueprint sets `ENABLE_DEMO_PAYMENTS=true`. The client must separately have `NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS=true` for the demo-payment UI to appear. Keep the two flags aligned for classroom demonstration.
- Keep `SSLCOMMERZ_IS_LIVE=false` for assignment testing. Do not put merchant credentials, database URLs, Better Auth secrets, or Gemini keys in either repository.
- The marketplace seed requires at least two verified Farmer Group accounts. The user previously reported that the seed completed with 12 records; the public API is expected to show fewer available listings because sold-out and expired records are filtered out.

## Verification status

| Area | Current evidence | Status |
|---|---|---|
| Client build/lint | Previously passed locally on the earlier client state; latest operator-action commit has successful Vercel status | Partially verified |
| Server syntax/API | Earlier local syntax checks and health/crop/batch smoke tests passed; no new execution performed in this audit | Previously verified |
| Buyer/Operator/Admin flows | User previously reported role workflows working; no new account actions performed in this audit | User-reported |
| Payment | Payment code reviewed; README and tracker state that real SSLCommerz sandbox callback testing remains required | Not independently verified |
| Gemini live response | Server-side implementation reviewed; requires configured API key and live request verification | Not independently verified |
| Live production health | The audit environment could not resolve/reach the production URLs, so no live HTTP result is claimed | Not verified here |

## Final pre-submission checks

1. Confirm the Vercel production deployment corresponds to client main commit `2b13c90`.
2. Confirm Render is running server main commit `2a5644e` and its health check is healthy.
3. Confirm the client API URL points to the production Render API origin.
4. Confirm Better Auth production URL/trusted origin and CORS use the exact Vercel production origin.
5. Confirm the client/server demo-payment flags are aligned if using demo mode.
6. Confirm the Gemini key/model are configured if the AI feature will be demonstrated.
7. Provide evaluator account credentials privately through the assignment submission form; never publish passwords or API secrets.
8. Do not describe SSLCommerz as sandbox-verified unless its hosted checkout and callbacks have actually been tested with valid sandbox credentials.

This document records a source/configuration audit, not a replacement for end-to-end testing against the deployed services.
