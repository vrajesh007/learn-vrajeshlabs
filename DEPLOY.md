# Deploying `learn.vrajeshlabs.com` on Cloudflare Pages

This repository is designed to deploy directly to **Cloudflare Pages** as a standalone subdomain (`learn.vrajeshlabs.com`), leaving `~/portfolio` (`vrajeshlabs.com`) completely isolated.

## 1. Local Development & Real DevTools Demos

```bash
npm install
npm run dev
```

- Open `http://localhost:5173` in Chrome.
- **Boundary 3 (`/boundary/identity` -> Cookies tab):** Clicking `POST /api/auth-demo` hits the local Vite middleware and sets a real `Set-Cookie` header visible in Chrome DevTools (`Network` + `Application -> Cookies`).
- **Boundary 2 (`/boundary/network` -> CORS tab):** Because Vite binds to both `localhost` and `127.0.0.1`, clicking the CORS probe from `http://localhost:5173` automatically sends a genuine cross-origin request to `http://127.0.0.1:5173/api/cors-demo`—triggering a real browser `OPTIONS` preflight in Chrome DevTools.

## 2. Create the Cloudflare Pages Project

1. Push `~/learn-vrajeshlabs` to a GitHub repository (e.g., `vrajesh007/learn-vrajeshlabs`).
2. In **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git**:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - Cloudflare Pages automatically detects `functions/api/auth-demo.ts` and `functions/api/cors-demo.ts` as Pages Functions, alongside `public/_headers` and `public/_redirects`.

## 3. Attach `learn.vrajeshlabs.com`

1. In the Cloudflare Pages project -> **Custom domains -> Set up a custom domain** -> enter `learn.vrajeshlabs.com`.
2. Cloudflare creates the `CNAME` record pointing `learn` to `<project>.pages.dev` and provisions HTTPS automatically.
3. *(Optional for live cross-origin CORS in production)*: Add an environment variable in Cloudflare Pages Settings -> Environment Variables:
   - `VITE_CORS_DEMO_ORIGIN=https://<your-project>.pages.dev`
   - Redeploy so visitors on `https://learn.vrajeshlabs.com` trigger a genuine cross-origin Chrome `OPTIONS` preflight against `<your-project>.pages.dev/api/cors-demo`.

## 4. Verification Checklist After Publishing

- `npm run test` -> all Vitest suites green.
- `npm run build` -> 0 TypeScript errors and clean `dist/` output.
- Visit `https://learn.vrajeshlabs.com/boundary/identity`, run `POST /api/auth-demo` in Hardened mode, and verify `HttpOnly`, `Secure`, and `SameSite=Lax` in Chrome DevTools -> `Application -> Cookies`.
- Only when you are ready, add a single link from `~/portfolio` (`vrajeshlabs.com`) pointing to `https://learn.vrajeshlabs.com`.
