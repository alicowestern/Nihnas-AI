# Deployment and hosting portability

This repository keeps the standard Next.js build for Node hosting and Vercel. Cloudflare Workers is an additional runtime provided by `@opennextjs/cloudflare`; business logic and Supabase remain independent of the host. No Cloudflare account resources or deployments are created by this repository change.

## Runtime and architecture

- Next.js 16.4.6 App Router with React 19.3 and TypeScript.
- Rendering includes request-time routes, static/prerendered pages, Cache Components/PPR, and `cacheLife` data caching.
- API Route Handlers provide public submissions and admin operations. Authentication and admin route protection use `src/proxy.ts`. There are no Server Actions.
- Supabase provides auth, Postgres, and Storage. Database migrations are in `supabase/migrations`; uploads stay in Supabase buckets.
- Application code does not import Cloudflare APIs. The adapter is isolated to `open-next.config.ts`, `wrangler.jsonc`, and build scripts.

OpenNext is the appropriate existing-Next adapter for Cloudflare Workers; it preserves the standard Next/Vercel path. However, the selected adapter version emits two release-critical warnings for this app: Cache Components are not fully supported on Cloudflare, and Node.js middleware (`proxy.ts` in Next 16) support is experimental. Both features are used by this app: public queries use Cache Components, and the proxy protects admin routes. The Cloudflare build and Workerd behavior have therefore **not been certified for production**. Do not move production traffic until a Linux/WSL build and Workerd preview pass the checks below, especially streamed pages, session refresh, role restrictions, and on-demand cache invalidation. Keep using the standard Node/Vercel path until that gate passes.

## Node.js warning

Use Node.js 22 or newer. The repository declares Node `>=22` in `package.json`, `.nvmrc` pins the Node 22 line, and `@types/node` matches that runtime. Supabase's Node 20 deprecation warning is expected to stop when the app is actually run under Node 22; verify the runtime used by local terminals and CI with `node --version`. Cloudflare's compatibility date and `nodejs_compat` enable its Node.js compatibility layer; this is not the same thing as changing a local Node installation.

## Cloudflare Workers setup

The adapter configuration uses the recommended small-site cache combination:

- R2 incremental cache for Next.js build/data cache entries.
- Durable Object queue for time-based revalidation.
- D1 tag cache so `revalidateTag` and `revalidatePath` propagate across Worker instances.
- A self service binding required by the adapter.

These resources are for Next.js cache state only. Supabase remains the app database and user-upload storage. The Cloudflare configuration intentionally contains placeholders for R2 bucket and D1 database IDs; replace them with resources in the target account before preview/deploy. Provision resources in Cloudflare; do not point Next cache data at the user media buckets.

### Cloudflare environment checklist

Set these in the build environment and the Worker runtime as appropriate:

| Variable | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Build and Worker vars | Exact origin for that environment. Required at production build for canonical URLs and sitemap. |
| `NEXT_PUBLIC_SUPABASE_URL` | Build and Worker vars | Public Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Build and Worker vars | Public anon/publishable key; enforce access through Supabase RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Worker secret and protected build secret if required | Server-only privileged key; never place in `vars`, source, or client code. |
| `INITIAL_FOUNDER_EMAIL` | Only when running bootstrap | Not required by normal Worker requests. |
| `TRUSTED_CLIENT_IP_HEADER` | Worker vars | Set to `cf-connecting-ip` only when requests reach the Worker through Cloudflare. This is used by API rate limiting. |

Use `wrangler secret put SUPABASE_SERVICE_ROLE_KEY` for the production Worker. For local Wrangler preview, copy `.dev.vars.example` to the ignored `.dev.vars` and add development values. Do not commit `.dev.vars` or paste secrets into deployment logs.

### Build and preview commands

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm cf:typegen
pnpm cf:preview
```

Before previewing, configure the Cloudflare resource bindings in `wrangler.jsonc`, use the correct `NEXT_PUBLIC_SITE_URL` for the preview environment, and provide Supabase values in `.dev.vars`. `cf:preview` builds through OpenNext and starts a local Wrangler/Workerd preview; it does not publish a Worker. Use `pnpm cf:build` to create `.open-next` without starting preview.

The Wrangler config uses compatibility date `2026-08-04` with `nodejs_compat`. The date enables current Workers Node compatibility defaults while retaining explicit compatibility settings. `public/_headers` sets headers for static assets because those requests bypass `next.config.ts` headers; the Next config continues to set headers on Worker-rendered responses.

OpenNext warns that Windows builds may fail because its traced dependency bundling creates symbolic links. The normal pnpm layout in this workspace hit Windows `EPERM` while creating one of those links. To continue verification without touching the main install, an isolated copy using the exact lockfile and pnpm's hoisted layout built successfully and ran under local Workerd. Sixteen concurrent requests each to `/` and `/about` returned complete HTTP 200 responses; static assets returned the configured security/cache headers; unauthenticated `/admin` redirected to `/admin/login` because this smoke run intentionally had no Supabase credentials. Wrangler warns that the internal Durable Object queue is unavailable in local development, so time-based revalidation still needs account-backed validation. For repeatable local Cloudflare development, use WSL or Linux CI; Windows support remains less predictable.

### Cloudflare release commands

Only after the preview has passed, resource IDs and environment values are correct, and Supabase auth allow-lists include the target domain, a release can be prepared with:

```bash
pnpm cf:deploy
```

This command builds and deploys through OpenNext/Wrangler and may modify Cloudflare account state. It was not run as part of this work. Set the service role key with Wrangler secrets before release, and verify the Worker `NEXT_PUBLIC_SITE_URL` and build-time site URL agree.

### Cloudflare acceptance checks

Run these against the local Worker preview with a non-production Supabase project where possible:

1. Load public pages, sitemap, metadata, and static images/fonts.
2. Submit contact and event registration forms; confirm validation, rate limiting, capacity handling, and Supabase persistence.
3. Sign in and out through `/admin/login`; confirm session refresh, role checks, and redirects on direct `/admin/*` access.
4. Check admin uploads for supported image, PDF, and video types, and confirm files still land in the expected Supabase bucket.
5. Create/update content, then confirm on-demand invalidation updates public pages through the shared cache.
6. Check response headers on a Worker-rendered route and static assets.
7. Run narrow mobile viewport and keyboard-navigation checks.

The proxy/middleware runtime and session behavior must be explicitly exercised in Workerd; a successful adapter build alone does not certify authentication or authorization.

## Vercel or another Node host

The existing `dev`, `build` (`next build`), and `start` (`next start`) scripts stay standard. For Vercel, connect the repository and use the standard Next.js preset/build, then configure the environment variables above in Vercel's project settings. Remove Cloudflare-only bindings from the deployment path; no Cloudflare account credentials are needed. Keep Node 22+, set the correct `NEXT_PUBLIC_SITE_URL`, and add the Vercel domain to Supabase's Site URL and redirect allow-list.

If rate limiting is enabled on a Node host, configure `TRUSTED_CLIENT_IP_HEADER` only for a header that the host's trusted ingress overwrites. The default is the previous `x-forwarded-for` behavior. Never trust a client-supplied IP header directly. Keep Supabase database migrations, storage buckets, environment variables, and public domain redirect settings independent of the hosting provider.

## Security and operations before public launch

- Apply all four Supabase migrations in order and verify RLS policies and storage privacy.
- Store service role credentials only in host secret stores. `NEXT_PUBLIC_` values are public by design.
- Confirm the trusted client IP header matches the real edge/proxy that fronts the deployed app; spoofable client values can weaken rate limits.
- Add and verify Supabase backup/restore procedures, monitoring, and alerting.
- Configure the Supabase Auth Site URL and redirect allow-list per environment and custom domain.
- Confirm production HTTPS before relying on HSTS.
- Admin uploads retain SVG support for existing content. Treat uploads as admin-controlled input and restrict admin access to trusted users.
- The current response security headers do not include a Content Security Policy. Introduce CSP in report-only mode and validate external fonts, Supabase storage, and inline Next scripts before enforcing one.
