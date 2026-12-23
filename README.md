# ንሕናስ AI

Public website and administration portal for ንሕናስ AI. The application uses Next.js App Router, Supabase for authentication, database and media storage, and an optional Cloudflare Workers runtime through the OpenNext adapter.

## Requirements

- Node.js 22 or later
- pnpm 9.15.9 (the version recorded in `package.json`)
- A Supabase project for local or hosted use

## Local development

```bash
corepack enable
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

Fill `.env.local` with the Supabase URL, anon key, service role key, and local site URL. Keep the service role key server-only. Apply the SQL migrations in `supabase/migrations/` in order; see [setup and management](docs/SETUP_AND_MANAGEMENT.md).

## Verification

```bash
pnpm test
pnpm lint
pnpm build
```

The standard `build` and `start` scripts use Next.js directly and remain suitable for Vercel or a Node.js host. Cloudflare uses a separate OpenNext build/preview path; it does not replace these scripts.

## Hosting

See [deployment guide](docs/DEPLOYMENT.md) for the Cloudflare Workers configuration, environment checklist, preview acceptance steps, and Vercel migration notes. The production Workers KV, D1, and Durable Object bindings are recorded in `wrangler.jsonc`; no R2 bucket is used. GitHub Actions runs the tests, lint, type check, and build on pull requests and on `main`.

No secrets belong in this repository. `.env.local`, `.dev.vars`, and Wrangler-generated output are ignored by Git. Configure the Supabase Site URL and redirect allow-list for each hosted domain before testing authentication there.
