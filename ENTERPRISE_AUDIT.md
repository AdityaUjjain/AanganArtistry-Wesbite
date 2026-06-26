# Aangan Artistry Production Readiness Audit

## Current implementation

The repository began as a browser-only static website with no package manifest, backend, database, authentication, payment provider, deployment configuration, or automated tests.

This iteration delivers:

- Preserved Aangan Artistry branding and existing storefront structure.
- Functional product filtering, variants, persistent cart, custom-candle builder, and quick view.
- A complete order-request checkout with validation, order references, shipping estimate, consent, and WhatsApp handoff.
- A browser-local operations dashboard for reviewing and exporting order requests and inquiries.
- Shared commerce calculations with automated tests.
- Local-link and page-integrity build validation.
- PWA manifest, offline cache, 404 page, robots policy, sitemap, metadata, skip links, focus styles, reduced-motion support, and responsive checkout/admin layouts.
- Removal of broken product-detail links, missing product imagery, fake checkout messaging, placeholder contact details, and contact-form console logging.

## Security boundary

The storefront is static. Browser storage is user-controlled and must not be treated as a system of record. The local dashboard is deliberately labelled as an operations preview and is excluded from search indexing.

Before accepting real payments or exposing customer records, add:

1. A server-side application and managed relational database.
2. Authenticated, HTTP-only server sessions with MFA-ready identity flows.
3. Role and permission enforcement on every admin API.
4. Server-side schema validation, rate limiting, CSRF controls, secure headers, upload scanning, and audit events.
5. Payment-provider checkout and signed webhook verification.
6. Transactional email/SMS providers and an idempotent background-job queue.
7. Inventory reservations and transactional order creation.
8. Encrypted backups, secret management, monitoring, alerting, and incident procedures.

## Recommended target architecture

- Storefront: Next.js or an equivalent server-rendered framework, deployed behind a CDN.
- API: versioned server routes with typed request/response schemas.
- Data: PostgreSQL with migrations, constraints, indexes, soft-delete policy, and audit tables.
- Cache/queue: Redis plus a durable worker queue.
- Assets: object storage with image transformation and a CDN.
- Search: database full-text search initially, dedicated search service when catalogue scale warrants it.
- Payments: provider abstraction supporting Razorpay/Stripe and cash-on-delivery rules.
- Observability: structured logs, traces, uptime checks, error tracking, and business-event analytics.

## Production launch gates

- Replace browser-local orders and inquiries with server APIs.
- Add real domain values to canonical metadata and sitemap.
- Confirm business contact details, policies, shipping zones, tax rules, prices, stock, and product claims.
- Conduct WCAG 2.2 AA testing with keyboard and screen-reader passes.
- Run dependency, SAST, DAST, and penetration testing after the backend exists.
- Add unit, integration, API, and end-to-end tests around authentication, checkout, webhooks, refunds, and inventory races.
- Establish staging, database migration, rollback, backup-restore, and disaster-recovery drills.

The current project is now a credible, testable static commerce foundation. It is not represented as a secure enterprise transaction platform until the server-side launch gates above are completed.
