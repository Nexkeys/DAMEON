# DAMEON — Personal AI Operator landing page

A responsive static HTML/CSS/JavaScript site designed around the supplied DAMEON identity and product roadmap. It has no front-end framework dependency. Node.js is used only for the local preview and static build script.

## Included interactions and effects

1. **Exploded view:** scroll-driven six-stage operator workflow (Ask, Understand, Plan, Approve, Do, Report).
2. **Before / after:** draggable hero comparison between scattered tools and the DAMEON task centre.
3. **Liquid distortion:** restrained SVG turbulence behind the product hero.
4. **Venom button:** pointer-responsive gooey CTA treatment.
5. **Spiral gallery:** draggable integration orbit with supplied DAMEON integration logo assets and labelled ecosystem marks.
6. **Particle portrait:** DAMEON brand mark reconstructed from interactive particles.
7. **Image accordion:** Personal, Communities and Work cards with supplied photography.
8. **ASCII animation:** character-based DAMEON mark in the operator activity console.
9. **3D parallax:** pointer-responsive depth on the dashboard artwork.
10. **Dither explosion:** interactive halftone mark that scatters and reforms.

Motion respects `prefers-reduced-motion`. The layout is responsive down to 290px. Buttons, navigation, range comparison and accordion have keyboard-accessible controls/focus states.

## Run locally

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:4173`. The local preview's waitlist endpoint intentionally returns a clear deployment message; real signup persistence runs through the Vercel function.

## Production build

```bash
npm run build
```

The static site is copied to `dist/`. Vercel is configured to run `npm install`, `npm run build`, and publish `dist/`. The `api/waitlist.js` file is deployed as a Vercel Function.

## Waitlist storage on Vercel

The form posts to `POST /api/waitlist`. It uses Upstash Redis REST for persistent storage, duplicate detection, and basic per-IP rate limiting. Add these environment variables in Vercel before accepting real signups:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Without those values, the endpoint responds with a visible configuration error; it does not claim the signup was saved.

## Deployment to GitHub and Vercel

1. Extract the ZIP and upload **the contents** of the extracted folder to the root of `Nexkeys/Dameon` (not the ZIP as a single file).
2. Commit the upload to the `main` branch.
3. Import `Nexkeys/Dameon` in Vercel. Keep Root Directory as `./`.
4. Use Node.js 22.x. The included `vercel.json` sets `npm install`, `npm run build`, and `dist`.
5. Add the two Upstash environment variables above and redeploy.

## Notes on product and integration claims

- The roadmap is presented as staged direction, not a dated release promise.
- Integration logos identify potential ecosystems only. Their presence does not imply a partnership, endorsement, or currently available integration.
- The page's dashboard and workflow screens are illustrative product concepts, not a claim that every shown workflow is live.
