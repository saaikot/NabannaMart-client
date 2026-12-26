# NabannaMart

NabannaMart is a farm-to-home harvest pre-order marketplace built with Next.js. Buyers can discover crop batches and place orders, verified Farmer Groups can manage listings and incoming orders, and Administrators can review operators and monitor platform activity.

## Requirements

- Node.js 20 or newer
- npm
- NabannaMart Express API running locally or deployed

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` and set the API origin:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS=true
   ```

3. Start the frontend:

   ```bash
   npm run dev
   ```

4. Open the local URL printed by Next.js. If port 3000 is busy, the app may start on port 3001.

## Main pages

- `/` — public landing page
- `/register` and `/login` — Better Auth account flows
- `/marketplace` — crop and harvest batch discovery
- `/marketplace/[id]` — batch details
- `/marketplace/[id]/order` — Buyer checkout with SSLCommerz and optional demo payment
- `/dashboard` — role-aware workspace and profile overview
- `/dashboard/orders` — Buyer order history and payment retry
- `/dashboard/payments` — Buyer payment history
- `/dashboard/profile` — Edit profile details
- `/about` — How NabannaMart works
- `/dashboard/batches` — Farmer Group inventory
- `/dashboard/batches/new` — create a harvest batch
- `/dashboard/batches/[id]/edit` — edit an owned batch
- `/dashboard/orders/operator` — manage incoming orders
- `/dashboard/admin` — Admin platform analytics
- `/dashboard/admin/batches` — read-only monitoring of all Farmer Group harvest listings
- `/dashboard/admin/crops` — Admin crop catalog CRUD and activation controls
- `/dashboard/admin/users` — user directory and Farmer Group verification controls
- `/dashboard/admin/transactions` — payment transaction monitoring and valid revenue
- `/dashboard/admin/operators` — verify Farmer Groups
- `/assistant` — Gemini-powered agricultural information assistant

## Roles

- Buyer (`user`): browse batches, place orders, view order history and use the agricultural assistant.
- Farmer Group (`operator`): create and manage batches and fulfil orders after Admin verification.
- Admin (`admin`): verify Farmer Groups and view platform analytics.

## Payment demonstration and order rules

If SSLCommerz sandbox credentials are unavailable, set `NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS=true` in `.env.local` and `ENABLE_DEMO_PAYMENTS=true` in the server `.env`, then restart both applications. The Buyer sees a clearly labelled Demo pay option in checkout and order history. This records a simulated payment for evaluation only; it does not contact SSLCommerz and no real money is charged.

A paid order cannot be paid a second time. A cancelled order cannot be reopened or reused for a new purchase; the Buyer must create a new order. If a paid order is cancelled, its payment status becomes `refund_pending` for manual refund review. This status does not mean an actual SSLCommerz refund has been issued. Keep demo mode disabled outside demonstrations.

SSLCommerz requires merchant sandbox credentials and a publicly reachable HTTPS callback URL for end-to-end gateway verification.

## Deployment

Deploy the Express API first using the Render Blueprint in the server repository. Then import this client repository into Vercel and configure:

- `NEXT_PUBLIC_API_URL`: the deployed API HTTPS origin (no trailing slash)
- `NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS`: `true` only if the server demo-payment mode is enabled for evaluation

After Vercel creates the production domain, set that exact origin as the server's `CLIENT_URL` and Better Auth trusted origin, then redeploy the server. The final live URL must be the actual Vercel deployment URL; do not use localhost or a temporary tunnel as the submission URL.

## Validation

Run the project checks before deployment:

```bash
npm run lint
npm run build
```

The API must be configured separately. Keep Better Auth, MongoDB, SSLCommerz and Gemini credentials on the server; never add private credentials to this repository or expose them through `NEXT_PUBLIC_*` variables.

## Dependencies

Runtime packages: `better-auth`, `next`, `react`, `react-dom`, `react-markdown`, and `remark-gfm`. Development packages: `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, and `tailwindcss`.

## Evaluator accounts

Provide the Admin, verified Farmer Group Operator, and Buyer test account credentials privately in the assignment submission form. Do not publish passwords or API secrets in this public repository.

## Live URL

Production client: https://nabanna-mart-client.vercel.app/

Production API: https://nabannamart-api.onrender.com/api/health
