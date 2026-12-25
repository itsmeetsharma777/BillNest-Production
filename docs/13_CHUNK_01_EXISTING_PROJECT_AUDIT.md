# Chunk 01 — Existing Project Audit

Audit date: 2026-12-25
Repository: https://github.com/itsmeetsharma777/BillNest-Production
Branch: main
Audit scope: repository structure, package scripts, CI workflow, core authentication/tenant models, product/invoice repositories, Razorpay verification, and the separate Playwright repository.

## 1. Executive summary

BillNest is already a substantial full-stack retail application with a layered backend and separate shopkeeper/customer portals. The current repository is not a blank billing application: it already contains products, variants, barcode lookup, categories, brands, inventory movements, invoices, GST fields/reports, warranties, customer portal, OCR, payments, notifications, audit logs, search, and user preferences.

The next roadmap chunks must therefore be gap-analysis and hardening first, not blindly rebuild existing modules.

## 2. Stack and architecture observed

- Frontend: React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, React Query, Axios, React Hook Form, Zod.
- Backend: Node.js, Express 5, TypeScript, Mongoose 9, MongoDB.
- Integrations/dependencies: Razorpay, Cloudinary, Gemini OCR configuration, Resend, PDFKit, Pino.
- Backend organization: config, controllers, middleware, models, repositories, routes, services, validators, utilities.
- Deployment references: Vercel frontend, Render backend, MongoDB Atlas.
- Current design is a modular monolith with repository/service/controller separation.

## 3. Existing capabilities found in the repository

Status here means the module/code structure exists; it is not a blanket claim that every end-to-end workflow is production-verified.

| Area | Repository evidence / status |
|---|---|
| Authentication | Session-cookie authentication, session token hashing, account active-state check, role middleware, login/register/logout/current-user routes. |
| Shopkeeper/customer portals | Separate protected route groups and role-specific layouts/pages. |
| Shop profile | Shop model and owner-based shop service. |
| Product catalogue | Products, categories, brands, variants, barcode lookup, product images, filtering and analytics. |
| Inventory | Inventory movement model/repository/routes and stock adjustment workflows. |
| Invoices | Invoice and invoice-item models, invoice service/repository, PDF routes, cancellation and payment state handling. |
| GST | GST fields on shop/product/invoice and GST summary/report route; statutory correctness needs dedicated tests/review. |
| Customers | Global customer model; phone is intended as globally unique identity; customer portal/account/ledger services. |
| Payments | Cash/online/cheque records and Razorpay order/verification service. |
| Warranty | Warranty management, customer warranty portal, public QR verification and notification service. |
| OCR/documents | OCR routes/service, customer bill upload/review modules, document management. |
| Notifications | Shopkeeper and customer notification route/service groups. |
| Audit/search | Audit log routes and advanced search route already exist. |
| Settings | User preferences model/controller/routes and separate settings pages. |
| Automated E2E | Separate BillNest-Playwright repository with authentication, shopkeeper, customer, negative, edge-case and smoke specs. |

## 4. Security and architecture observations

### Positive controls observed
- Helmet security headers.
- Credentialed CORS configured from FRONTEND_URL.
- JSON and URL-encoded request size limits.
- CSRF origin validation for state-changing browser requests.
- General API rate limiter and stricter authentication rate limits.
- Session token stored as an HttpOnly cookie and hashed before database lookup.
- Session expiry index in MongoDB.
- Role checks on protected route groups.
- Product and invoice repository queries commonly include shopId filters.
- Razorpay verification uses the order ID stored on the invoice, checks HMAC signature with timing-safe comparison, fetches the provider order/payment, checks order association, INR currency, captured status and amount consistency before recording the payment.

### Risks / follow-up verification
1. **Tenant isolation remains a release blocker until proven by negative tests.** Some repositories clearly scope records by shopId, but every service/repository and every customer-facing resource needs systematic cross-tenant/ownership testing.
2. **Current shop ownership model is single-shop-per-owner.** Shop.ownerId is unique and shop creation rejects an existing shop. This is not yet multi-branch or multi-shop staff architecture. Future SaaS chunks must plan a business/tenant membership model before enabling staff and branches.
3. **Global customer records are intentionally shared across shops.** Financial data must remain shop-scoped in invoices/payments/ledgers; customer profile visibility and update permissions need privacy tests.
4. **Payment idempotency and concurrency need automated tests.** The verification path has meaningful safeguards, but concurrent duplicate callbacks, multiple orders for one invoice, and invoice-balance race conditions must be exercised.
5. **Cookie/session artifact was committed.** The public repository contained a local Netscape cookie file with a billnest_session value. Its embedded expiry was 2026-09-23, already past the audit date, so it appeared expired. The file has now been deleted from main and cookie artifact patterns added to .gitignore. Deleting the file does not erase historical Git objects; because the cookie was expired, no active session was established from this artifact. Review/rewrite history only if a security owner determines it is necessary.

## 5. CI and test coverage

### Main application repository
- GitHub Actions workflow: backend typecheck + backend build; frontend build (includes TypeScript project build).
- The main repository tree contains no dedicated unit/integration test files.
- The main CI workflow does not currently run frontend lint, backend unit/integration tests, API tests, or Playwright.
- The latest pre-audit commit (482cb261) had a successful CI run: backend typecheck/build and frontend build both passed.

### Separate Playwright repository
- Test suites exist for auth, shopkeeper, customer, negative cases, edge cases and smoke checks.
- Chromium, Firefox and WebKit projects are configured; CI executes Chromium smoke and full Chromium suites.
- The coverage matrix explicitly marks many business workflows as planned or requiring dedicated test data/credentials. It warns that implemented specs are not equivalent to verified production workflows.
- Cross-tenant authenticated access, shop setup, dashboard data correctness, full invoice/payment/warranty workflows, and many settings/document flows still require stronger dedicated fixtures and verification.
- Mutating tests should run only against staging with disposable accounts/data; production data and live payment credentials must not be used.


### Repository governance
- The GitHub branch metadata reported `main` as unprotected, with required status checks disabled. CI currently runs on pushes, but the repository does not enforce successful checks before changes can land. Add branch protection/rules requiring the relevant checks once the workflow is reliable.

## 6. Cleanup performed during Chunk 01

- Deleted tracked root-level `cookies.txt` from `main`.
- Added `cookies.txt` and `*.cookies.txt` to root `.gitignore`.
- No application runtime code or database data was changed.

Commits:
- Delete expired session cookie: `7a721d76ff480cdba8f8d44b94bc5fafb6c5097d`
- Ignore local cookie artifacts: `d3433435454f155b7d2eef89120198198e836714`

## 7. Recommended roadmap adjustments based on what already exists

- Chunk 01: Audit baseline — this report records the current state and open verification items.
- Chunk 02: Tenant/business boundary audit and cross-tenant isolation test matrix; design migration from one-shop-per-owner to business memberships only when required.
- Chunk 03: Role/permission matrix, including owner, staff roles (future), customer, and public endpoints.
- Chunk 04: Review indexes, schema invariants, transactions, migration safety and backup/restore.
- Chunk 05: Bring automated tests into the main CI release gates or establish a reliable linked CI contract with the Playwright repo; add unit/integration/API coverage and lint.
- Chunk 06: Observability, deployment health, backup/recovery and production operational checks.
- Product variants, barcode, GST reporting, audit logs and search should be assessed as existing foundations and enhanced only where gaps are demonstrated.

## 8. Chunk 01 acceptance status

- [x] Repository and stack inspected.
- [x] Existing modules inventoried from source tree and package metadata.
- [x] Core auth, shop, product, invoice and payment code sampled.
- [x] Main CI workflow and latest successful pre-cleanup run inspected.
- [x] Separate Playwright repository and coverage matrix inspected.
- [x] Expired local cookie artifact removed and ignore rules added.
- [ ] Cleanup commits' CI runs must finish successfully before Chunk 01 is marked fully closed.
- [ ] Full end-to-end production/staging workflow verification remains scheduled for the testing and hardening chunks; this audit did not mutate production data or claim those workflows passed.

