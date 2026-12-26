# NabannaMart

**A farm-to-home harvest marketplace connecting Buyers with verified Farmer Groups.**

NabannaMart helps Buyers discover fresh crop batches, place pre-orders and track fulfilment. Verified Farmer Groups can publish and manage harvest listings and process incoming orders, while Administrators oversee Farmer Group verification, crop catalogues, transactions and marketplace activity.

## Project links

| Resource | URL |
|---|---|
| Production application | https://nabanna-mart-client.vercel.app/ |
| Backend API health | https://nabannamart-api.onrender.com/api/health |
| Client repository | https://github.com/saaikot/NabannaMart-client |
| Server repository | https://github.com/saaikot/NabannaMart-server |

## Key capabilities

- **Marketplace discovery:** browse crop batches and view listing details.
- **Role-based workspaces:** separate Buyer, Farmer Group and Admin experiences.
- **Authentication:** email-based authentication and Google sign-in through Better Auth.
- **Harvest management:** verified Farmer Groups can create, edit and manage their own batches.
- **Order fulfilment:** Buyers can review orders and follow their fulfilment status; operators can process incoming orders.
- **Payments:** SSLCommerz checkout integration, payment history and a clearly labelled demo-payment mode for evaluation.
- **Administration:** Farmer Group verification, crop catalog management, batch monitoring and transaction oversight.
- **Agricultural assistant:** Gemini-powered assistant for general agricultural information.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, JavaScript |
| Styling | Tailwind CSS 4 |
| Authentication | Better Auth |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Payments | SSLCommerz |
| AI | Google Gemini API |
| Hosting | Vercel (client), Render (API) |

## User roles

| Role | Permissions |
|---|---|
| Buyer (`user`) | Discover batches, place orders, view order and payment history, manage profile and use the agricultural assistant. |
| Farmer Group (`operator`) | After Admin verification, create and manage owned harvest batches and process incoming orders. |
| Admin (`admin`) | Verify Farmer Groups, manage the crop catalog and monitor users, batches, payments and platform activity. |

Newly registered accounts, including Google sign-ins, receive the Buyer role by default. Farmer Group access requires the applicable verification workflow.

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm
- A running NabannaMart API
- MongoDB connection configured on the API

### 1. Clone and install

```bash
git clone https://github.com/saaikot/NabannaMart-client.git
cd NabannaMart-client
npm install
```

### 2. Configure the frontend

Create a `.env.local` file in the client root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS=true
```

Use the deployed API origin for `NEXT_PUBLIC_API_URL` when running against production. Do not add private API keys, database credentials, Better Auth secrets or payment credentials to frontend environment variables.

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Next.js. If port 3000 is already occupied, Next.js may select another available port.

### 4. Run quality checks

```bash
npm run lint
npm run build
```

## Main application routes

| Route | Description |
|---|---|
| `/` | Public landing page |
| `/register`, `/login` | Account registration and sign-in |
| `/marketplace` | Crop and harvest batch discovery |
| `/marketplace/[id]` | Harvest batch details |
| `/marketplace/[id]/order` | Buyer checkout |
| `/dashboard` | Role-aware dashboard |
| `/dashboard/orders` | Buyer order history |
| `/dashboard/payments` | Buyer payment history |
| `/dashboard/profile` | Profile management |
| `/dashboard/batches` | Farmer Group batch management |
| `/dashboard/batches/new` | Create a harvest batch |
| `/dashboard/batches/[id]/edit` | Edit an owned batch |
| `/dashboard/orders/operator` | Operator order queue |
| `/dashboard/admin` | Admin overview |
| `/dashboard/admin/operators` | Farmer Group verification |
| `/dashboard/admin/users` | User directory and verification controls |
| `/dashboard/admin/batches` | Marketplace-wide batch monitoring |
| `/dashboard/admin/crops` | Crop catalog management |
| `/dashboard/admin/transactions` | Transaction monitoring |
| `/assistant` | Agricultural information assistant |
| `/about` | About the platform |

## Payments and demonstration mode

For classroom evaluation when SSLCommerz sandbox credentials are unavailable, demo payments can be enabled on both applications:

- API: `ENABLE_DEMO_PAYMENTS=true`
- Client: `NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS=true`

Restart the API and rebuild/redeploy the client after changing environment variables. Demo payment is a simulation: it does not contact SSLCommerz and does not charge real money. Keep demo mode disabled outside demonstrations.

For real gateway testing, configure SSLCommerz sandbox credentials and public HTTPS callback URLs on the API. A paid order cannot be paid again. If a paid order is cancelled, its payment is marked `refund_pending` for manual refund review; this status does not mean that an actual gateway refund has been issued.

## Deployment

The client is deployed on Vercel.

1. Deploy the API using the Render configuration in the server repository.
2. Configure the API's private environment variables in Render.
3. Set the Vercel `NEXT_PUBLIC_API_URL` to the deployed API origin, without a trailing slash.
4. Set `NEXT_PUBLIC_ENABLE_DEMO_PAYMENTS` only when demo payments are enabled on the API.
5. Set the API `CLIENT_URL` to the exact production Vercel origin and configure the Better Auth trusted origin.
6. Redeploy and verify sign-in, protected routes, order flows and payment callbacks.

Google OAuth credentials belong only on the server. In Google Cloud, configure the authorized redirect URI as:

```text
https://nabannamart-api.onrender.com/api/auth/callback/google
```

For local development, use the matching local API callback URI configured for the local server. Never publish OAuth client secrets.

## Security notes

- Keep `.env` and `.env.local` files out of Git.
- Store MongoDB, Better Auth, Google OAuth, Gemini and SSLCommerz secrets only in the server environment.
- Never expose private credentials through `NEXT_PUBLIC_*` variables.
- Do not publish evaluator passwords or private account details in the repository.

## Evaluator access

Provide the Admin, verified Farmer Group and Buyer test-account details privately through the assignment submission channel. Do not commit passwords or access tokens to this repository.

## Related repository

The Express API, database models, authentication configuration, payment integration and deployment configuration are maintained in the [NabannaMart server repository](https://github.com/saaikot/NabannaMart-server).
