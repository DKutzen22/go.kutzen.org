# go.kutzen.org

Fast, originless branded URL shortener at `https://go.kutzen.org`, powered by a Cloudflare Worker (`wrangler` v4, TypeScript `strict`) and a Git-tracked `links.json` route map.

## How It Works

- Routes are defined in `links.json` as `"slug": "https://destination.url"`.
- Requests to `https://go.kutzen.org/<slug>` (case-insensitive) return a `302` redirect with `Cache-Control: public, max-age=300` and `X-Robots-Tag: noindex, nofollow`.
- Requests to `https://go.kutzen.org/qr/<slug>` or `https://go.kutzen.org/<slug>?qr` return an SVG QR code for `https://go.kutzen.org/<slug>` (`https://go.kutzen.org/qr` for root).
- `/` redirects to `https://www.kutzen.org/`.
- `/robots.txt` disallows all crawlers.

## Adding or Updating Links

1. Edit `links.json` (lowercase alphanumeric slugs with `.`, `_`, or `-`).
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
