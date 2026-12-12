# go.kutzen.org

Fast, originless branded URL shortener and QR code endpoint at `https://go.kutzen.org`, powered by a Cloudflare Worker (`wrangler` v4, TypeScript `strict`) and a Git-tracked `links.json` route map.

## How It Works

- Routes are defined in `links.json` as `"slug": "https://destination.url"`.
- `https://go.kutzen.org/<slug>` (case-insensitive, `GET` / `HEAD`) returns a `302` redirect with `Cache-Control: public, max-age=300` and `X-Robots-Tag: noindex, nofollow`.
- `https://go.kutzen.org/qr/<slug>` or `https://go.kutzen.org/<slug>?qr` returns a crisp SVG QR code (`image/svg+xml`, `max-age=86400`) pointing to `https://go.kutzen.org/<slug>`.
- `https://go.kutzen.org/` redirects to `https://www.kutzen.org/` (or serves the root QR code via `/qr` or `/?qr`).
- `/robots.txt` disallows all crawlers (`Disallow: /`).

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # Validate, typecheck, and deploy Worker on push to main
├── scripts/
│   ├── validate-links.mjs         # Validates slugs (excluding reserved: robots.txt, qr) and URLs
│   └── generate-qr.mjs            # Exports SVG + PNG QR codes to qr/
├── src/
│   └── index.ts                   # Cloudflare Worker router & SVG QR renderer
├── links.json                     # Git-tracked slug -> URL route map
├── package.json
├── tsconfig.json
└── wrangler.jsonc
```

## Adding or Updating Links

1. Edit `links.json` (lowercase slugs matching `^[a-z0-9][a-z0-9._-]*$`; `robots.txt` and `qr` are reserved).
2. Validate and typecheck locally:
   ```bash
   npm run validate
   npm run typecheck
   ```
3. Push to `main` — GitHub Actions validates `links.json`, typechecks `src/index.ts`, and deploys via `wrangler deploy`.

## Development & Deployment

```bash
npm install
npm run dev       # Local Worker dev server
npm run validate  # Validate links.json slugs and URLs
npm run typecheck # tsc --noEmit
npm run qr        # Export SVG + PNG QR codes to qr/
```

### GitHub Actions Secrets
- `CLOUDFLARE_API_TOKEN` *(needs **Account → Workers Scripts: Edit** and **Zone → Workers Routes: Edit** for `kutzen.org`)*
- `CLOUDFLARE_ACCOUNT_ID`
