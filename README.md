# jesusdmedinac-links

A fast, lightweight link-in-bio site built with **Astro**, managed directly from **Notion**, and served at the edge with **Cloudflare Workers** (`@astrojs/cloudflare` + `cf` CLI).

## Features

- **Astro SSR on Cloudflare Workers**: Component-driven `.astro` pages and layouts with scoped CSS and zero frontend framework overhead.
- **Managed from Notion**: Add, edit, reorder, feature, or hide links from the `Social Links (Bio)` Notion database.
- **Edge caching**: `Cache-Control` (`s-maxage=300`, `stale-while-revalidate=60`) plus on-demand cache purge via `POST /api/revalidate`.
- **Graceful fallback**: If `NOTION_TOKEN` is not configured or Notion is temporarily unavailable, curated fallback links render automatically.

## Notion Database Schema

Database: **Social Links (Bio)** (`43511756-a8d4-8171-ae59-fa7c5eb23047`)

| Property | Type | Purpose |
| --- | --- | --- |
| `Title` | Title | Button label shown on the page |
| `URL` | URL | Destination link (`https://`, `http://`, or `mailto:`) |
| `Subtitle` | Rich Text | Optional short description under the title |
| `Category` | Select | `Featured`, `Content`, `Projects`, `Social`, `Contact` |
| `Icon` | Select | `globe`, `youtube`, `instagram`, `linkedin`, `github`, `x`, `tiktok`, `book`, `code`, `mail`, `sparkles`, `discord`, `twitch` |
| `Order` | Number | Ascending sort order (`1`, `2`, `3`, ...) |
| `Featured` | Checkbox | Renders the link as a highlighted card at the top |
| `Active` | Checkbox | Only checked rows are displayed publicly |

## Local Development

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a Notion internal integration at [notion.so/profile/integrations](https://www.notion.so/profile/integrations) and share the **Social Links (Bio)** database with that integration (via **... -> Connections** on the database page).

3. Copy `.dev.vars.example` to `.dev.vars` and fill in `NOTION_TOKEN`:

   ```bash
   cp .dev.vars.example .dev.vars
   ```

4. (Optional) Seed your Notion database with the initial 8 links:

   ```bash
   pnpm seed
   ```

5. Start the local Astro dev server:

   ```bash
   pnpm dev
   ```

## Deployment (Cloudflare Workers via `cf` CLI)

1. Authenticate with Cloudflare if needed:

   ```bash
   cf auth login
   ```

2. Build & deploy with secrets from `.dev.vars`:

   ```bash
   pnpm build
   pnpm exec cf deploy --secrets-file .dev.vars
   ```

3. (Optional) Attach a custom domain such as `links.jesusdmedinac.com` in `cloudflare.config.ts` (`domains: ["links.jesusdmedinac.com"]`) or from the Cloudflare dashboard.

## Endpoints

- `GET /` — Astro SSR link-in-bio page
- `GET /api/links` — JSON payload of active links
- `POST /api/revalidate` — Purges the edge cache (requires `Authorization: Bearer <REVALIDATE_SECRET>`)
- `GET /health` — Health & configuration check
