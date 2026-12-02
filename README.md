<div align="center">
   
# DevGear Reviews — Affiliate Template Pro

A zero-database affiliate review website: product reviews, side-by-side comparison,
a Gemini AI shopping concierge, and a password-protected admin studio — built with
Next.js App Router, TypeScript, and Tailwind CSS. All content lives in JSON files.

**Live demo:** https://affiliate-template-pro.vercel.app/

**Repository:** https://github.com/hasanasiabd/affiliate-template-pro

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-Apache_2.0-D22128?style=for-the-badge&logo=apache&logoColor=white)

---

## What it is

**DevGear Reviews** is the live site running from this repo: an affiliate site for
developer and creator gear (mechanical keyboards, ergonomic mice, desk accessories).
Visitors can browse reviewed products, read buying guides, compare up to 3 products
side by side, and ask the AI concierge for recommendations grounded in the catalog.

There is no database. Products, categories, blog posts, FAQs, and site settings are
plain JSON files in `data/`. The admin studio at `/admin` edits those files and can
commit the changes back to GitHub, so the live site updates on the next deploy.

Current content (as shipped in `data/`): 3 reviewed products, 5 categories,
1 buying guide, 4 FAQs.

## Features

- **Product reviews** — full review pages with specs table, pros/cons, quick verdict,
  buy-or-skip box, alternatives, FAQs, and image gallery
- **Side-by-side comparison** — visitors pick up to 3 products and compare price,
  rating, specs, and pros/cons
- **Gemini AI shopping concierge** — floating chat widget that answers only from the
  product catalog, with rate limits and quick-prompt chips
- **Admin studio (`/admin`)** — password-protected dashboard: product editor,
  site settings, AI agent settings, tracking pixels, and outbound click stats
- **Click tracking** — outbound Amazon clicks are counted per product
  (`data/clickStats.json`) and shown in the admin dashboard
- **GitHub sync** — edits made in the live admin panel commit back to the repo
  through the GitHub REST API (needs `GITHUB_TOKEN`)
- **SEO** — JSON-LD structured data for Product, FAQPage, BreadcrumbList, Article,
  and WebSite, plus `sitemap.ts` and `robots.ts`
- **Dark and light mode** — class-based theming with `next-themes`
- **Compliance pages** — affiliate disclosure bar, privacy policy, terms, and
  Amazon Associates disclosure text
- **Tracking-ready** — Meta Pixel, Google Analytics 4, and Microsoft Clarity
  slots (IDs are configured in `data/trackingConfig.json`)

## Tech stack

- **Framework:** Next.js 16 (App Router, Server & Client Components)
- **Language:** TypeScript 5 (strict)
- **Styling:** Tailwind CSS 4
- **AI:** Google Gemini (`@google/genai`)
- **Theming:** next-themes (class-based dark mode)
- **Icons:** lucide-react
- **Data:** JSON files in `data/` — no database, no ORM
- **Deployment:** Vercel (serverless-friendly by design)

## Project structure

```text
├── data/
│   ├── products.json        # Product catalog: reviews, specs, pros/cons, FAQs
│   ├── categories.json      # Product categories
│   ├── blogPosts.json       # Buying guides and tutorials
│   ├── siteConfig.json      # Brand, author, Amazon Associate tag, theme
│   ├── trackingConfig.json  # Meta Pixel, GA4, Clarity IDs
│   ├── aiConfig.json        # AI concierge name, greeting, prompt rules, limits
│   ├── faqs.json            # Site-wide FAQs
│   └── clickStats.json      # Outbound affiliate click counter (auto-updated)
├── src/
│   ├── app/                 # Pages: home, products/[slug], compare, blog,
│   │                        # about, contact, legal pages, /admin, API routes
│   ├── components/          # Home, product, compare, chat, admin, layout, UI
│   ├── lib/                 # Admin auth/session, file storage, GitHub sync,
│   │                        # Gemini client, JSON-LD schema builders, utils
│   ├── middleware.ts        # Protects /admin and /api/admin/* routes
│   └── types/               # TypeScript definitions
└── public/                  # Static assets (none shipped by default)
```

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/hasanasiabd/affiliate-template-pro.git
cd affiliate-template-pro
```

### 2. Install dependencies

```bash
npm install
```

Requires Node.js 20 or newer.

### 3. Configure environment variables

Create a `.env.local` file in the project root. Never commit this file.

```env
# Admin login (REQUIRED — choose strong values, see "Security" below)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=choose-a-strong-password
ADMIN_SESSION_SECRET=choose-a-long-random-secret

# Google Gemini AI (REQUIRED for the AI concierge; the rest of the site works without it)
GEMINI_API_KEY=your-gemini-api-key

# Optional: GitHub sync for edits made in the live admin panel
GITHUB_TOKEN=your-github-personal-access-token
GITHUB_REPO=hasanasiabd/affiliate-template-pro
GITHUB_BRANCH=main
```

### 4. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 for the storefront and
http://localhost:3000/admin for the admin studio.

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## Customizing

- **Brand, tagline, Amazon tag:** edit `data/siteConfig.json` (or use
  `/admin/settings`). Changing `amazonAssociateTag` updates every affiliate
  link on the site.
- **Add or edit a product:** use the Product Catalog Manager in `/admin`,
  or edit `data/products.json` directly.
- **AI concierge:** name, greeting, quick prompts, and limits live in
  `data/aiConfig.json` (or `/admin/ai-agent`).
- **Tracking pixels:** paste your Meta Pixel, GA4, and Clarity IDs in
  `data/trackingConfig.json` (or `/admin/pixels`). They are empty by default,
  so no tracking runs until you add them.

## Deployment (Vercel)

1. Push the repo to GitHub.
2. Import the project in [Vercel](https://vercel.com/).
3. Add the environment variables from step 3 above in the Vercel project
   settings — at minimum `ADMIN_USERNAME`, `ADMIN_PASSWORD`,
   `ADMIN_SESSION_SECRET`, and `GEMINI_API_KEY`.
4. Deploy. The live URL becomes your demo link.

## Security — read before going live

- **Set the admin credentials in environment variables.** The auth code
  (`src/lib/admin/authSession.ts`) falls back to built-in default credentials
  when the env vars are missing, and the defaults are visible in this public
  repo. Until you set strong values in Vercel **and** remove the fallbacks
  from the code, anyone who reads the repo can log into the live `/admin`
  panel. This is the first fix to make.
- **Never put real secrets in the README or in committed files.** The
  `.env.local` file is git-ignored for a reason.
- The admin session is a signed cookie token checked by `src/middleware.ts`
  on every `/admin` page and `/api/admin/*` request.

## Known issues

- **Headings are barely visible in the default theme.** On the live site the
  hero headline and section headings render in very pale text on a light
  background. Cause: `src/app/globals.css` still contains the default
  Next.js template block (unlayered `body { background: ... }` rule) above
  the Tailwind v4 block, and it wins over the layered dark-mode rules while
  the default theme is dark. Fix: delete the first template block in
  `globals.css` and keep only the Tailwind v4 block with
  `@custom-variant dark` and `@layer base`.
- **Tracking IDs are empty by default**, so Meta Pixel / GA4 / Clarity do
  not run until configured.
- **The AI concierge returns an error without `GEMINI_API_KEY`.** The rest
  of the site works without it.
- Content is thin by design (3 products, 1 guide) — this is a template;
  add your own catalog before treating it as a finished store.

## License

Apache License 2.0 — see [LICENSE](LICENSE).

---
<div align="center">
  <p>Built with ❤️ for Creators and Affiliate Marketers.</p>
</div>
