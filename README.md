# PATAKA Energy: energy drink site (Day 10)

A product page for a fictional Indian energy drink, built with Vite + React, React Three Fiber, **Rapier physics**, Motion, GSAP + Lenis. The page is prerendered at build time, so search engines and AI crawlers read the full text without running JavaScript.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ = prerendered index.html + robots.txt + sitemap.xml + llms.txt
npm run preview
```

Set your real domain before building for production, so canonical URLs, OG tags, the sitemap and JSON-LD use it:

```bash
VITE_SITE_URL=https://your-domain.com npm run build
```

## What's on the page

- **The shelf**: cans of real 3D physics rain down and pile up at the bottom of the hero.
  - Tap a can to open it: it rattles, goes *pssht* (Web Audio) and bursts out a splash of juice.
  - **Shake the shelf** throws every can into the air.
- **Liquid pour**: picking a flavour fills the whole page with the new colour from the bottom up, as a sloshing liquid line. A fresh wave of that flavour's cans drops in at the same time, and the oldest cans shrink out to make room.
- **Flavour board**: four heavy menu rows with sugar, energy and caffeine. Pick one from there too.
- **The label**: the back of the can, printed big. Shows nutrition per 100 ml and per can, ingredients, and the caffeine advice, and follows the flavour you pick.
- **Crate builder**: a top-down crate of 12.
  - Tap a flavour to drop a can in; tap a can to take it out.
  - "Fill the rest" fills the empty slots with the current flavour.
  - Any mix costs ₹540.
- FAQ, footer, and a **dark/light theme** (no flash on load, remembered). Every flavour has its own light and dark palette.
- If WebGL fails, an error boundary keeps the page working without the 3D shelf.
- Reduced motion turns off the pour animation and the shaking.

## Techniques new on this day

| Technique | Where |
| --- | --- |
| `@react-three/rapier` rigid bodies: cylinder colliders, walls sized to the viewport, impulses and torques for shake and burst, physics paused when the hero is off screen | `src/three/Scene.jsx` |
| Instanced splash particles (pooled, ballistic) | `Splash` in `Scene.jsx` |
| Realistic 250 ml slim can modelled from real dimensions (53 × 134.7 mm): domed base, necked shoulder, double-seam lip, countersunk lid with score line, rivet and pull tab | `src/three/can.js` |
| Can artwork drawn to a CanvasTexture with the web fonts, plus a roughness/metalness map so unprinted areas read as bare aluminium under a clear varnish | `src/three/labels.js` |
| Full-page liquid wipe: a fixed SVG wave behind all content that hands off to the new CSS theme with no visible seam, and can be interrupted mid-pour | `src/components/LiquidWipe.jsx` |
| Per-flavour × per-theme CSS variables generated from content | `src/flavours.css` |

## SEO / AEO / GEO

| Item | Where |
| --- | --- |
| Prerendered HTML (all text, prices, nutrition, FAQ) | `scripts/prerender.mjs`, `src/entry-server.jsx` |
| Title, description, canonical, Open Graph, Twitter, 1200×630 OG image | `scripts/prerender.mjs`, `public/og.png` |
| JSON-LD: Organization, WebSite, WebPage, ProductGroup (4 flavours with NutritionInformation and offers), Product (crate), HowTo (ordering a crate), FAQPage | `scripts/prerender.mjs` |
| `robots.txt` (AI crawlers allowed), `sitemap.xml`, `/llms.txt` | generated at build |
| Visible FAQ with answer-first answers, nutrition as a real `<table>`, steps as `<ol>`, "last updated" date | components |
| Every fact in one file | `src/lib/content.js` |

PATAKA is a fictional brand; nutrition values and prices are demo content.
