# NabannaMart — Project Plan & Progress Tracker

> Single source of truth for the Assignment 10 implementation. Update this file after every completed phase or meaningful milestone. A task is only marked **Done** after implementation and verification.

## 1. Project identity

- **Assignment:** Assignment 10 — KrishiHaat (Category 0008)
- **Product name:** NabannaMart (user-confirmed brand)
- **Assignment concept:** KrishiHaat (Category 0008 brief; implemented under the NabannaMart brand)
- **Client repository:** https://github.com/saaikot/NabannaMart-client
- **Server repository:** https://github.com/saaikot/NabannaMart-server
- **Frontend:** Next.js App Router, JavaScript
- **Backend:** Node.js, Express.js, JavaScript
- **Database:** MongoDB with Mongoose
- **Authentication:** BetterAuth, MongoDB adapter, JWT-based API authentication and role authorization
- **Payments:** SSLCommerz sandbox
- **AI:** Google Gemini API
- **UI:** Tailwind CSS with a consistent component system; shadcn/ui where useful; Framer Motion for restrained motion
- **Default interface language:** English
- **Code comments:** English only. Comments should explain purpose, business rules, or non-obvious decisions in clear, natural student-level language. No Bangla comments and no emoji.

## 2. Working rules

1. Work in small phases. Do not start the next phase until the current phase passes its verification checklist.
2. Inspect the current files and dependencies before changing or replacing anything.
3. Prefer complete, consistent files over disconnected snippets.
4. Keep client and server responsibilities separate. Secrets and trusted business rules stay on the server.
5. Never mark a task Done based only on code being written. Run the relevant checks and record the result.
6. Do not commit secrets, access tokens, database credentials, payment credentials, or real user passwords.
7. Keep comments useful and accurate. Do not add comments to every obvious line.
8. Preserve the assignment requirements as the source of truth. Optional features must not delay mandatory requirements.
9. Update the Progress Log and status tables after every completed part.
10. If an assignment detail conflicts with an implementation decision, record the conflict and resolve it before coding that feature.

## 3. Status legend

- **Not started** — no implementation work yet.
- **In progress** — currently being implemented.
- **Blocked** — waiting for a decision, credential, access, or external dependency.
- **Done** — implemented and verified.
- **Not applicable** — confirmed not required by the assignment.

## 4. Overall progress

| Phase | Scope | Status | Verification |
|---|---|---|---|
| 1 | Repository and project foundation | Done | Client production build, Express health endpoint, MongoDB Atlas connection, and clean Git pushes verified |
| 2 | Database models and authentication | In progress | Better Auth registration and Buyer defaults verified; login and business models remain |
| 3 | JWT and role-based authorization | In progress | JWT signature verification, Buyer access, and 401/403 role checks verified; production integration remains |
| 4 | Crop and harvest batch backend | Not started | CRUD and business-rule tests |
| 5 | Public website and batch browsing UI | Not started | Responsive and functional UI checks |
| 6 | Buyer ordering workflow | Not started | Server-side order validation tests |
| 7 | SSLCommerz payment workflow | Not started | Sandbox success, fail, cancel and callback tests |
| 8 | Buyer, Operator and Admin dashboards | Not started | Role-specific data and aggregation checks |
| 9 | Gemini AI feature | Not started | Server-side key protection and working AI flow |
| 10 | Four technical challenges | Not started | Search/filter/sort, JWT middleware, pagination, no-overselling tests |
| 11 | Seed data, QA, README and commit audit | Not started | Full test checklist |
| 12 | Production deployment and final submission | Not started | Live-site end-to-end verification |

**Current state (2026-12-19):** Client initialization remains verified: Next.js 16.5.3, React 19.3.1, JavaScript, App Router, `src/`, Tailwind CSS 4.3.3 and npm. The client development server returned HTTP 200 on `http://localhost:3001` (port 3000 was already occupied), and `npm run build` completed successfully. Server foundation and MongoDB Atlas connection are verified; `GET /api/health` returns success on port 5000. Better Auth 1.7.30 with the MongoDB adapter and JWT plugin is configured. Buyer registration was verified with default role `buyer` and operator status `not_applied`; authenticated `/api/auth/token` issuance and JWKS availability were verified. `jose` is installed, and `verifyToken`, `verifyUser`, `verifyOperator`, and `verifyAdmin` middleware are implemented. Temporary test routes verified a valid Buyer token (200), missing/invalid token (401), and Buyer denial on Operator/Admin routes (403). The middleware loads the current role and operator verification status from the BetterAuth `user` collection before authorization. The user verified the health endpoint and `/api/auth/ok` after the authentication changes. `.env` is ignored by Git, `.env.example` contains placeholders only, and the accidental root-level file was removed before staging. Authentication changes were reviewed, staged without `.env`, committed and pushed as `6d0de42` (`feat: implement Better Auth and JWT role authorization`); the user verified the working tree is clean and local `main` matches `origin/main`. Login testing, role-administration workflow, business models, and production route integration remain incomplete. Server commits 1 (`40e782c`), 2 (`37059af`) and 3 (`6d0de42`) are pushed. Server commit target: 3/12. Client commit target: 20+; verify actual client history before reporting its count. The local client previously had an automatically generated `AGENTS.md`; inspect it before deciding whether to keep or commit it.

## 5. Assignment requirements checklist

### 5.1 Main application requirements

- [ ] Public home page with a clear marketplace introduction and required home sections.
- [ ] Public harvest batch listing and batch details.
- [ ] Buyer registration and login.
- [ ] Operator registration and login.
- [ ] Google login, with new Google users assigned the Buyer/User role.
- [ ] Admin role cannot be selected through public registration.
- [ ] Operator verification by Admin before batch creation.
- [ ] Admin-managed crop master list.
- [ ] Operator batch creation, editing, deletion and status management.
- [ ] Buyer pre-order with delivery details and quantity validation.
- [ ] SSLCommerz sandbox payment integration and server-side transaction validation.
- [ ] Buyer order history and payment history.
- [ ] Operator batch orders and operator dashboard.
- [ ] Admin user, operator, crop, batch and payment management.
- [ ] Admin and Operator analytics from MongoDB aggregation pipelines.
- [ ] At least one useful Google Gemini AI feature.
- [ ] Responsive layouts, loading states, empty states, errors and useful notifications.

### 5.2 Required application data collections

The assignment describes five application data collections. BetterAuth may also maintain its own authentication collections (for example sessions, accounts and verification records); those are separate authentication infrastructure and must not be confused with the five business collections.

- [ ] Users — compatible with the BetterAuth-managed user identity; add application role/profile fields without creating an unrelated duplicate user identity.
- [ ] Crops — crop name, category, image, season, description, active state and timestamps.
- [ ] Batches — crop reference and display data, operator ownership, harvest date, total and available kilograms, price, minimum order, delivery charge, location and status.
- [ ] Orders — batch and buyer references, quantity, delivery details, server-calculated totals, order status, payment status and transaction reference.
- [ ] Payments — order reference, transaction ID, validation ID, amount, currency, gateway status, buyer/operator references and timestamps.

Final field names and indexes must be confirmed against the detailed PDF before model implementation. Keep references and duplicated display snapshots consistent.

### 5.3 Required business rules

- [ ] Only verified Operators can create batches.
- [ ] Inactive crops cannot be selected for new batches.
- [ ] Past harvest dates cannot accept new orders.
- [ ] Only open batches can accept orders.
- [ ] Quantity must be a whole number and meet the minimum order.
- [ ] Quantity cannot exceed available kilograms.
- [ ] All order totals must be calculated on the server.
- [ ] Inventory must not be reduced before payment is validated.
- [ ] Only permitted batch status transitions are accepted.
- [ ] A batch cannot be edited when its status does not allow editing.
- [ ] Total kilograms cannot be reduced below the quantity already sold/committed.
- [ ] A crop used by a batch must not be hard-deleted; deactivate it instead.
- [ ] A batch with confirmed orders must not be deleted.
- [ ] Buyers can access only their own orders and payments.
- [ ] Operators can access only their own batches and related orders.
- [ ] Batch cancellation must apply the assignment's required order/payment consequences.
- [ ] Refund pending must not be represented as a completed refund.

### 5.4 Payment and inventory safety

- [ ] Create an unpaid order and unique transaction ID before redirecting to the gateway.
- [ ] Initialize SSLCommerz from the backend.
- [ ] Validate a successful transaction with the SSLCommerz validation endpoint.
- [ ] Match the validated transaction ID and amount to the stored order.
- [ ] Do not trust browser redirects as proof of payment.
- [ ] Persist payment outcomes for success, failure and cancellation.
- [ ] Make callbacks idempotent so retries cannot charge inventory twice.
- [ ] Use an atomic conditional inventory update; never read, subtract in JavaScript and save the available quantity.
- [ ] If payment is valid but inventory is no longer available, keep the valid payment record, mark the order cancelled and payment status refund_pending, and show a clear buyer message.
- [ ] Use a MongoDB transaction where supported to keep payment, order and inventory changes consistent.

### 5.5 Four required technical challenges

**Challenge 1 — Server-side search, filter and sort**
- [ ] Search batch title and crop name on the server.
- [ ] Filter by crop category and district on the server.
- [ ] Support required sort choices (price ascending, price descending, harvest date soonest).
- [ ] Keep query state in the URL.
- [ ] Reset page to 1 when search, filter or sort changes.

**Challenge 2 — JWT verification and role middleware**
- [ ] Implement verifyToken.
- [ ] Implement verifyUser.
- [ ] Implement verifyOperator, including operator verification.
- [ ] Implement verifyAdmin.
- [ ] Return 401 for missing/invalid authentication and 403 for insufficient permission.
- [ ] Derive identity from the verified token; never trust an email supplied in a URL or request body.
- [ ] Ensure the JWT is securely and consistently linked to the BetterAuth identity.

**Challenge 3 — Server-side pagination**
- [ ] Backend reads page and limit.
- [ ] Default page size is exactly 9 batches.
- [ ] Backend returns batches, total, page and totalPages.
- [ ] Use database skip/limit and count for the same query.
- [ ] Previous, Next and page-number controls work.
- [ ] Search/filter/sort changes reset pagination to page 1.

**Challenge 4 — No overselling**
- [ ] Use one atomic conditional update requiring open status and availableKg >= requested quantity.
- [ ] Prevent negative inventory under concurrent validated payments.
- [ ] Handle a null update as sold out after payment validation.
- [ ] Preserve the valid payment record and set order cancelled/paymentStatus refund_pending.
- [ ] Ensure callback retries cannot decrement inventory twice.
- [ ] Test two simultaneous orders competing for the final available quantity.

### 5.6 Submission and quality requirements

- [ ] At least 8 crops in seed data.
- [ ] At least 2 verified Operators in seed data.
- [ ] At least 10 harvest batches covering open, sold out, dispatched and delivered states.
- [ ] Paid orders available for evaluator testing.
- [ ] Test Buyer, verified Operator and Admin credentials work on the live site.
- [ ] Client repository has at least 20 meaningful commits.
- [ ] Server repository has at least 12 meaningful commits.
- [ ] README includes project overview, features, setup, environment variables, live URL, repository links and test accounts.
- [ ] Production frontend and backend URLs work.
- [ ] CORS and BetterAuth trusted origins use production domains.
- [ ] SSLCommerz callbacks use the deployed backend URL.
- [ ] No secrets are committed to GitHub.
- [ ] Test all important flows on the deployed website, not only locally.

### 5.7 Optional features (only after mandatory work)

- [ ] Rating and review after delivery.
- [ ] A second Gemini feature or AI-generated batch banner.
- [ ] Downloadable PDF invoice for paid orders.
- [ ] Bangla/English toggle.
- [ ] Dark/light theme.

## 6. Proposed repository structure

### Client — Next.js App Router

```text
NabannaMart-client/
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── dashboard/
│   │   │   ├── user/
│   │   │   ├── operator/
│   │   │   └── admin/
│   │   ├── payment/
│   │   └── layout.js
│   ├── components/
│   │   ├── shared/
│   │   ├── home/
│   │   ├── batches/
│   │   ├── dashboard/
│   │   └── ui/
│   ├── hooks/
│   └── lib/
├── .env.example
├── .gitignore
└── package.json
```

### Server — Express modular architecture

```text
NabannaMart-server/
├── src/
│   ├── config/
│   ├── middlewares/
│   ├── modules/
│   │   ├── user/
│   │   ├── crop/
│   │   ├── batch/
│   │   ├── order/
│   │   ├── payment/
│   │   └── ai/
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
└── package.json
```

This is the planned structure, not a claim that these files already exist. The final structure may be adjusted when dependencies and integration requirements are confirmed.

## 7. UI/UX direction

**Design goal:** A premium, trustworthy farm-to-home marketplace. The interface should feel fresh and editorial, not like a generic admin template.

- **Primary:** deep forest green.
- **Secondary:** warm cream/off-white.
- **Accent:** muted harvest gold.
- **Supporting:** earthy neutral tones.
- **Typography:** clear display heading paired with a highly readable sans-serif body font.
- **Cards:** generous spacing, consistent image ratios, restrained borders and subtle shadows.
- **Motion:** subtle entrance and hover transitions; respect reduced-motion preferences.
- **Responsive:** mobile-first layouts; desktop tables should become usable mobile cards or horizontally scrollable sections.
- **Accessibility:** visible focus states, readable contrast, labels, keyboard navigation and meaningful alt text.
- **Photography:** real-looking produce and farm imagery; avoid inconsistent stock-photo styles.

## 8. Code comment standard

Use comments like these when they add value:

```js
// I keep the order total on the server so the client cannot change the final price.
const totalAmount = calculateOrderTotal(quantityKg, pricePerKg, deliveryCharge);
```

```js
// Only verified operators can publish a new harvest batch.
if (!operator.isVerified) {
  throw new AppError(403, "Your operator account is not verified yet.");
}
```

Comments must describe the actual code. Do not use Bangla comments, emojis, fake personal claims, or comments that simply repeat an obvious line.

## 9. Progress log

| Date | Phase / part | Work completed | Checks performed | Result |
|---|---|---|---|---|
| 2026-12-18 | Initial inspection and project decisions | Confirmed both GitHub repositories exist. Client repository contains this tracker only; server repository is empty. User confirmed NabannaMart as the product brand, npm as package manager, and Bangla/English toggle as optional after mandatory features. | Repository metadata and main-branch tree checks; tracker content review; user decisions | Decisions recorded |
| 2026-12-18 | Phase 2 — Server foundation | Initialized the server npm project; installed Express, CORS, dotenv, Mongoose, Better Auth and nodemon. Created the planned initial `src/config`, `src/middlewares` and feature module folders, plus `src/app.js`, `src/server.js`, `.gitignore` and `.env.example`. | `npm audit` returned 0 vulnerabilities after pinning nodemon to 3.1.11. User verified `GET /api/health` returns `success: true` and `message: Server is healthy` on port 5000. | Express foundation and health endpoint verified |
| 2026-12-18 | Phase 2 — MongoDB Atlas integration | Added `src/config/db.js`, updated `src/server.js` to await the database connection before listening, and added a safe placeholder `MONGODB_URI` to `.env.example`. Committed and pushed as `37059af` (`feat: connect MongoDB Atlas with Mongoose`). | User verified `MongoDB connected successfully` and `NabannaMart server running on port 5000`; `git check-ignore .env` confirmed `.env` is ignored; staged file review contained only `.env.example`, `src/config/db.js` and `src/server.js`; `git status` reported a clean working tree after push. | MongoDB connection verified; server commit count 2/12 |
| 2026-12-18 | Phase 1 — Client initialization | Cloned client and empty server repositories locally. Initialized client with Next.js 16.5.3, React 19.3.1, JavaScript, App Router, `src/`, Tailwind CSS 4.3.3 and npm. Restored `PROJECT_TRACKER.md` after scaffolding. | `npm run dev` served the home page with HTTP 200 on port 3001; `npm run build` completed successfully. No build errors; npm audit reported 0 vulnerabilities during setup. | Client setup and production build verified |
| 2026-12-19 | Phase 2/3 — Better Auth, JWT and database-backed role middleware | Configured Better Auth with the MongoDB adapter, email/password registration, server-owned Buyer default role and operator verification status, and the JWT plugin. Installed `jose`; implemented JWT signature/issuer/audience/expiry verification plus Buyer, Operator and Admin authorization middleware. Added temporary test routes and hardened JWT claim validation. Updated role middleware to load the current user from the Better Auth `user` collection (`_id` as MongoDB ObjectId) before authorizing Buyer, Operator or Admin access. Committed and pushed the authentication milestone as `6d0de42` (`feat: implement Better Auth and JWT role authorization`). | User verified MongoDB/server startup, health endpoint, `/api/auth/ok`, Buyer registration defaults, `/api/auth/token`, JWKS, valid protected and Buyer routes, invalid token response (401), and Buyer denial on Operator/Admin routes (403). Staged-file review confirmed `.env` was excluded; `git diff --cached --check` passed; push succeeded and `git status` reported a clean working tree. | Authentication foundation committed and pushed; Operator application, Admin approval, login, production integration and full review remain open |

### Current next actions

1. Implement a Buyer-only Operator application endpoint that changes only `operatorVerificationStatus` to `pending`; do not allow public role assignment.
2. Implement Admin-only endpoints to list pending Operator applications and approve/reject them with server-controlled role/status updates.
3. Test login, session handling, registration input rejection for privileged fields, and role changes; then remove temporary test routes.
4. Implement the five business data models and their indexes, starting with the BetterAuth-compatible user identity strategy.
5. Inspect the generated client `AGENTS.md` and current Git changes before making client commits.

## 10. Decisions and blockers

| Item | Current decision / blocker | Resolution |
|---|---|---|
| Product name | NabannaMart is the user-confirmed product brand; KrishiHaat remains the assignment concept name | Resolved |
| Package manager | npm (user-confirmed) | Resolved |
| UI language | English as the initial/default interface language; Bangla/English toggle is an optional feature after mandatory requirements | Resolved |
| Local environment | User's computer is not directly accessible from this GitHub inspection | Provide commands and verify outputs shared by the user |
| API keys and credentials | Not supplied and must remain private | User configures local environment files; never send secrets in chat |

## 11. Definition of project completion

The project is complete only when all mandatory requirements and all four challenges are implemented, tested and working on the live deployment; required seed data and test accounts are available; the README and commit thresholds are satisfied; and the final submission information is recorded here.
