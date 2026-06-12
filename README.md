# Baseboard Armor — Website

Production-leaning marketing site for **Baseboard Armor** (hydronic heating freeze protection, CT/MA/RI/NY).
Built with **[Astro](https://astro.build)** — component-based source that builds to plain static HTML/CSS/JS.
Fast, SEO-friendly, no client framework shipped. Design follows the Baseboard Armor design system.

---

## Quick start

```bash
cd web
npm install
npm run dev      # local dev server at http://localhost:4321
npm run build    # static build → dist/
npm run preview  # serve the production build locally
```

Requires Node 18+.

> **Want to look without installing anything?** Open `dist/index.html` in a browser — it's the
> fully built static site (the same files you'd deploy), no toolchain required. The **source of truth**
> for the Astro build is in `src/`.
>
> **Site structure:** the site is now effectively **single-page**. The homepage (`/`) holds everything —
> hero, services (`#services`), how-it-works (`#how-it-works`), about (`#about`), service-area teaser,
> FAQ (`#faq`), and the quote form (`#quote`) — and the top nav smooth-scrolls to those sections.
> **Service Area** (`/service-area`) is kept as a standalone page for local SEO. There are no longer
> separate Services / How-It-Works / About / FAQ pages.

---

## How it's organized

```
web/
├── src/
│   ├── data/             ← ALL editable content lives here (JSON). This is what a CMS edits.
│   │   ├── global.json     site name, phone, email, nav, seasonal banner, service-area states
│   │   ├── home.json        hero, confidence, problem, services, why, how-it-works, about, testimonials, final CTA
│   │   ├── service-area.json
│   │   └── faq.json        (FAQ content, rendered into the homepage #faq section)
│   ├── components/       ← reusable UI (Header, Footer, Banner, Estimator, QuoteForm, FaqAccordion, …)
│   ├── layouts/Base.astro   ← page shell: <head>/SEO, fonts, header, footer, scripts
│   └── pages/            ← index.astro (the single page) + service-area.astro
├── public/              ← served as-is at the site root
│   ├── styles/            tokens.css (brand tokens) + site.css (all component/layout styles)
│   ├── scripts/site.js    nav, accordion, estimator, multi-step quote form, scroll reveal, banner
│   └── assets/            logos + images/ (see images/README.md for what to generate)
├── astro.config.mjs · package.json · tsconfig.json
```

**The split that matters:** content (`src/data/*.json`) is separate from markup (`src/components`, `src/pages`).
Non-technical edits — headlines, service copy, FAQ, phone number, flipping the seasonal banner — happen in the
JSON files and never touch code. That's also exactly what makes it CMS-ready (below).

---

## Editing content

- **Change copy / phone / email / banner:** edit the relevant `src/data/*.json`. Save → the dev server
  hot-reloads.
- **Add a service or FAQ:** add an object to the array in `services.json` / `faq.json`.
- **Swap a photo:** drop a file into `public/assets/images/` using the documented filename
  (`public/assets/images/README.md`). Missing images fall back to the brand gradient, so nothing breaks.
- **Restyle:** brand tokens are in `public/styles/tokens.css`; component styles in `public/styles/site.css`.

---

## Wiring a CMS (so non-technical staff can edit)

Because content is plain JSON in `src/data/`, a **git-based CMS** drops in cleanly — no database, no monthly
SaaS bill, content stays in the repo and a save triggers a rebuild.

**Recommended: [TinaCMS](https://tina.io)** (visual editing on the live page).
1. `npx @tinacms/cli@latest init`
2. Point Tina collections at the files in `src/data/` (one collection per JSON file, fields matching the keys —
   e.g. Home → `hero.headlineLead`, `services.items[]`, etc.).
3. Editors visit `/admin`, click a field, type, and publish — Tina commits to git and the host rebuilds.

**Alternative: [Decap CMS](https://decapcms.org)** (free, simple admin UI, same git-based model) if you don't
need inline visual editing.

Either way, no change to the site code is required — the CMS just reads/writes the JSON already there.

---

## Deploy

Static output, so host it anywhere that serves files. Easiest, free, low-maintenance:
- **Cloudflare Pages** or **Netlify** — connect the repo, build command `npm run build`, output dir `dist`.
  Auto HTTPS, auto rebuild on every content edit/commit.

---

## To finish before launch (developer TODOs)

- **`submitLead()` in `public/scripts/site.js`** — currently logs to console. Wire it to your CRM/scheduler
  (Jobber, Housecall Pro, ServiceTitan, Calendly). Update `global.json → contact.bookingLink` (`[BOOKING_LINK]`).
- **Testimonials** are placeholders — connect live Google reviews (see the note on the homepage section).
- **Images** — generate and drop into `public/assets/images/` (prompts in that folder's README).
- **Analytics / consent** — add as desired.
- **Icons** load from the Lucide CDN for zero-build simplicity. For fully inline SVG (no runtime), swap to the
  `astro-icon` integration with `@iconify-json/lucide` — the `data-lucide` names map 1:1.

---

## Notes / substitutions

- **Fonts:** Archivo + IBM Plex Mono (Google Fonts) stand in for the brand's wordmark/tagline faces. Replace
  in `Base.astro` + `tokens.css` if you have the originals.
- **Copy** is the approved text from `Baseboard-Armor-Website-Package.md`. Contact: 860.371.8488 ·
  ngomppermain@gmail.com · baseboardarmor.com.
