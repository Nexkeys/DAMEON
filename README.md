# DAMEON — Responsive landing page

A React 19 landing page for DAMEON Technologies, built around the approved DAMEON identity and the December 2026 product roadmap. The page is designed to explain the Personal AI Operator proposition and collect early-access waitlist sign-ups.

## Run locally

Requires Node.js 22.12 or newer for the Vite 8 toolchain. The project uses React 19.3.1, Vite 8.4.2 and `@vitejs/plugin-react` 6.3.1.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

For a production-style local run:

```bash
npm run build
npm run start
```

Open `http://localhost:4173` (or the `PORT` you configure).

## Waitlist behaviour

The waitlist form posts to `POST /api/waitlist`. In development, the Vite middleware handles submissions. With `npm run start`, the Node server handles submissions. New entries are stored in `data/waitlist.jsonl` (one JSON object per line). The file is created only after the first successful submission and is excluded from version control.

The local file-backed endpoint includes email validation, duplicate detection, a honeypot field and a basic per-IP rate limit. It is suitable for testing and a small private pilot. Before a public launch, replace it with a persistent database or managed waitlist service, add your privacy/retention terms, and configure any email confirmation or unsubscribe workflow you require. Do not deploy the local JSONL file as a shared public data store.

## Assets used

- `public/assets/logos/dameon-horizontal-ink.svg` and `dameon-horizontal-white.svg`: supplied DAMEON horizontal lockups.
- `public/assets/logos/dameon-mark-blue.svg` and `public/favicon.svg`: supplied standalone mark and favicon.
- `public/assets/logos/*.svg`: supplied potential-integration icons from the DAMEON Logo Pack. The pack notes that these are identification marks only; they do not imply a partnership, endorsement or live API integration.
- `public/assets/product/dameon-exploded-view.webp`: generated hero product artwork, used directly in the hero image frame.
- `public/assets/product/task-centre-dashboard.webp`, `mobile-task-centre.webp`, and `mobile-approval.webp`: cropped from the supplied DAMEON product and mobile application boards and used in the interactive use-case and trust sections.
- The source boards remain in the original uploaded brand pack; only the cropped product images used on the page are copied into this project. All raster site images are optimized WebP files.

## Product claims and roadmap wording

This page deliberately describes the roadmap as a staged direction. It does not claim that every named ecosystem or planned feature is available today. The roadmap states that stages open only when preceding foundations and safety gates are working, and that no stage dates are promised. The integrations note also clarifies that displayed logos identify ecosystems rather than partnerships or guaranteed live integrations.

## Brand system

The implementation uses the supplied DAMEON tokens:

- Ink: `#07090F`
- Blue: `#0B3BFF`
- Sky: `#E4EAFF`
- White: `#FFFFFF`
- Supporting text: `#687186`
- Border: `#DCE2F2`
- Surface: `#F7F8FC`
- Pale blue: `#F0F3FF`

Typography follows the brand package: Montserrat for headings and Inter for body/UI. The font stylesheet is loaded from Google Fonts; provide a self-hosted licensed font source in deployment if your hosting/privacy requirements call for it.

Approximate WCAG contrast ratios for the key text combinations:

| Pair | Ratio |
|---|---:|
| Ink on white | 19.91:1 |
| Muted text on white | 4.89:1 |
| Blue on white | 6.81:1 |
| Ink on sky | 16.60:1 |
| Muted text on sky | 4.08:1 |
| White on ink | 19.91:1 |
| Sky on ink | 16.60:1 |
| Blue on sky | 5.68:1 |
| Muted text on surface | 4.61:1 |

The pale-sky muted text pair is not used for normal body copy; muted text on sky is only a decorative/secondary combination and should not be used for small essential copy.

## Responsive behaviour

The page has responsive layouts for compact phones (290px and wider), standard phones, tablets and desktop. The roadmap section uses the five named DAMEON stages and adds the stated north-star measure: delegated tasks completed successfully each week. The navigation collapses into a button on narrow screens. The exploded workflow becomes a vertically aligned sequence, the integration spiral becomes a compact grid, and the use-case image accordion stays within the viewport.

Reduced-motion preferences are respected. Buttons, menu controls, select fields and form fields have visible keyboard focus states.

## Figma artwork

A separate Figma artwork file was created here: https://www.figma.com/design/zxH0seJrDNvboPOcuPE1mL. The production hero image in the site bundle, `dameon-exploded-view.webp`, was generated locally and stored with the project so the page does not depend on a remote, expiring asset URL.


## Deploy to Vercel

1. Upload the **contents** of this folder to the root of the GitHub repository (do not upload the ZIP as one file).
2. In Vercel, import the GitHub repository. The included `vercel.json` sets the Vite build command and `dist` output directory.
3. Set the Node.js version to 22.x if Vercel does not pick up `.nvmrc` automatically.
4. Create an Upstash Redis database and add these Environment Variables in Vercel for Production (and Preview if needed):
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
5. Redeploy. The `/api/waitlist` Vercel Function stores each email in Redis, prevents duplicates, applies a basic per-IP request limit, and ignores honeypot submissions.

The local JSONL storage in `server.mjs` is for local Node hosting only. Vercel uses `api/waitlist.js` and Upstash; do not rely on local files for persistent production data.

### Local setup

```bash
npm install
npm run dev
```

The Vercel waitlist function requires the two Upstash environment variables above. The Vite development server also includes a local JSONL test endpoint.
