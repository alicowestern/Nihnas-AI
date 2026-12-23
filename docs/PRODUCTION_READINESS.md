# Production readiness

This checklist records the application-side safeguards and the provider setup needed before a public launch.

## Required deployment setup

1. Use Node.js 22 or newer (`.nvmrc`, `package.json`, and `@types/node` declare this requirement).
2. Set `NEXT_PUBLIC_SITE_URL` to the exact HTTPS production origin. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and the server-only `SUPABASE_SERVICE_ROLE_KEY` in the hosting provider. Never expose the service role key to the browser.
3. Apply Supabase migrations in order, including `supabase/migrations/0004_production_rate_limits_and_atomic_registrations.sql` and `0005_editor_workflow_guard.sql`. The contact and registration APIs intentionally fail closed when the shared rate-limit RPC is unavailable.
4. Confirm database backups/PITR, retention, and restore access in the Supabase project. The site cannot configure these account-level controls.
5. Configure error monitoring and alert delivery in the hosting/Supabase accounts. The application currently logs server-side failures but does not send them to a monitoring provider.
6. Confirm the production domain and all served subdomains use HTTPS before relying on the production HSTS header.

## Security and data handling

- Public contact and registration endpoints validate input, use a shared Supabase rate limit, and store a keyed HMAC of the client identifier rather than the raw IP address.
- Event capacity checks and registration inserts run in one database transaction serialized on the event row. Apply migration 0004 before enabling registration traffic.
- Private records remain behind the existing admin authorization and storage rules. Verify the deployed RLS policies, storage bucket privacy, service-role restrictions, and founder account setup in the target Supabase project.
- The public privacy notice describes student data use and request channels. The organization owner should confirm the actual retention schedule, safeguarding process, contact details, and applicable legal wording before launch; the application has no automatic record-retention job today.
- Configure the rate limiter to use an edge-owned client IP header. Cloudflare uses `TRUSTED_CLIENT_IP_HEADER=cf-connecting-ip`; a Node host can keep the default `x-forwarded-for` only when its trusted ingress overwrites it. Never trust a client-supplied IP header directly.

## Hosting

- Standard Next.js `build` and `start` scripts remain available for Vercel or Node.js hosting.
- Cloudflare Workers uses the separate OpenNext configuration documented in [DEPLOYMENT.md](DEPLOYMENT.md). Its `src/proxy.ts` authorization behavior is a release-critical preview check because Node Middleware support in the Cloudflare adapter is experimental.
- Do not move production traffic until Cloudflare preview verifies admin login, sign-out/session refresh, role restrictions, form submission, uploads, and cache invalidation.

## Release checks

- Run `pnpm test`, `pnpm lint`, and `pnpm build` with Node.js 22+.
- In the deployed environment, verify email/contact submissions, registration open/closed and capacity/waitlist behavior, admin sign-in/sign-out, role restrictions, media uploads, and data export/deletion workflows.
- Check public pages and admin navigation at narrow mobile widths, keyboard focus, reduced motion, and the production domain.
- Configure an end-to-end browser test and a production smoke test in CI/hosting. Current automated tests cover the core unit and API route behavior but do not yet exercise a real browser or Supabase project.
