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
- `/dashboard/batches` — Farmer Group inventory
- `/dashboard/batches/new` — create a harvest batch
- `/dashboard/batches/[id]/edit` — edit an owned batch
- `/dashboard/orders/operator` — manage incoming orders
- `/dashboard/admin` — Admin platform analytics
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

## Validation

Run the project checks before deployment:

```bash
npm run lint
npm run build
```

The API must be configured separately. Keep Better Auth, MongoDB, SSLCommerz and Gemini credentials on the server; never add private credentials to this repository or expose them through `NEXT_PUBLIC_*` variables.

## Deployment notes

Deploy the Next.js client and Express API separately. Set `NEXT_PUBLIC_API_URL` to the deployed API origin and configure the server's allowed client origin. SSLCommerz requires a publicly reachable HTTPS callback/IPN URL configured in the merchant panel. Use sandbox credentials until payment success, failure, cancellation and IPN handling have been tested.
