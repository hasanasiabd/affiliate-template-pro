# Affiliate Template Pro v2

A no-database affiliate review site: Next.js (App Router) + TypeScript + Tailwind.
Content lives in JSON files under `data/`. The admin panel edits those files;
on serverless hosting (Vercel) each save is committed to **your own private
GitHub repository**, which triggers a redeploy. There is no shared backend and
no default account — every installation is configured by its owner.

> **Demo content warning:** the bundled products, prices and reviews are demo
> placeholders. Demo affiliate links are `#demo-link` and earn nothing. Replace
> all demo content with products you have actually researched/tested and your
> own affiliate links before promoting the site. Prices change — each product
> has a "price last checked" field; keep it honest and current.

## Quick start (local)

```bash
npm install
cp .env.example .env.local   # then edit .env.local (see below)
npm run dev                  # http://localhost:3000, admin at /admin
```

Production build:

```bash
npm run build
npm run start
```

## Required environment variables

Set these in `.env.local` locally, or in your host's environment settings
(e.g. Vercel → Project → Settings → Environment Variables). **Never commit
`.env.local`.** There are no default credentials: if these are missing, admin
login fails closed with a configuration message.

| Variable | What it is |
| --- | --- |
| `ADMIN_USERNAME` | Your owner username (choose your own). |
| `ADMIN_PASSWORD` | Your owner password — long and unique (at least 8 characters; 16+ recommended). |
| `ADMIN_SESSION_SECRET` | Random secret, min 32 characters, signs admin sessions. |
| `MASTER_ENCRYPTION_KEY` | A *different* random secret, min 32 characters. Encrypts stored API keys/tokens, contact messages and newsletter emails. **If you change or lose it, previously encrypted data cannot be read.** Back it up somewhere safe (password manager). |

Generate random values with e.g. `openssl rand -base64 48`.

## First login and setup

1. Open `/admin`, log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
2. Follow the setup wizard: site name, niche, contact email, Amazon tag,
   AI provider/key, tracking IDs. Steps can be skipped and finished later.
3. Strongly recommended: enable **two-factor authentication** (authenticator
   app) in admin security settings and store the one-time recovery codes
   offline. Login is rate-limited (5 attempts/minute per IP and username).
4. Add developer/viewer users if needed. Developers can edit content and read
   the inbox/subscribers; viewers are read-only. Only the owner can change
   secrets, users, 2FA, custom CSS/JS, backups and demo reset. Sales/money
   data is not part of this version (see Stats below).

## GitHub CMS (required on Vercel / read-only hosting)

Each buyer/owner uses **their own private GitHub repository** — never someone
else's, and never a public repo for a live site (content commits would be
visible; secrets/messages/subscribers are encrypted, but there is no reason to
publish them).

1. Create a private GitHub repo and deploy this code from it (e.g. import it
   in Vercel).
2. Create a **fine-grained personal access token** scoped to only that repo
   with **Contents: Read and write** permission.
3. In admin settings, enter the GitHub owner/repo/branch and save the token
   (stored encrypted with `MASTER_ENCRYPTION_KEY`, never shown again).
4. From then on, admin saves commit `data/*.json` (and uploaded media under
   `public/uploads/`) to your repo; Vercel redeploys automatically. A save
   reports whether it landed locally and/or in GitHub — if both fail, the
   admin shows an error instead of pretending it saved.

On a normal writable server (VPS, shared Node hosting) local file writes work
without GitHub; configuring GitHub anyway gives you version history/backup.
Note: the first save of the GitHub token itself needs either a writable
filesystem or an already-working sync path — on Vercel, do the initial setup
locally (or on a writable machine) and commit the resulting encrypted
`data/secrets.json` + `data/github.json` to your private repo, then deploy.

## AI assistant

Admin → AI settings: enable, pick a provider, enter the model name and your
own API key (encrypted at rest). Supported:

- **Gemini** — Google Generative Language API (`x-goog-api-key`).
- **OpenRouter** — `https://openrouter.ai/api/v1` (OpenAI-compatible).
- **OpenAI** — `https://api.openai.com/v1`.
- **Perplexity** — `https://api.perplexity.ai`.
- **Custom** — any OpenAI-compatible base URL (including a local model server
  such as Ollama on your own machine).

You pay your provider directly; a paid key is generally faster/more reliable
than free tiers. Rate limit (`maxPerMinute` per visitor IP) and message length
(`maxInput`) are configurable. The assistant recommends catalog products first
with links, gives honest pros/cons, must not invent prices, and any
admin-added promotion it mentions is marked **(promoted)**. If AI is disabled,
unconfigured or the provider errors, visitors get a catalog keyword-matching
answer instead of an error. **Chats are not stored** in this version.

## Contact form, newsletter, stats

- Contact messages are encrypted and stored in the admin inbox (source of
  truth). Email notification is **not** sent automatically: it needs SMTP
  configuration (host/port/username + the encrypted `smtpPassword` secret) and
  a sending setup your host allows — until that is wired up for your
  installation, check the admin inbox. The site never claims an email was
  sent when it was not.
- Newsletter emails are stored encrypted (only a SHA-256 hash is kept in plain
  form for de-duplication/unsubscribe). Admin can view/export the list and
  remove subscribers; visitors can unsubscribe. Sending campaigns needs an
  email service — export the list into your provider.
- Stats count product views and affiliate-button clicks locally
  (`data/stats.json`, approximate, not synced to GitHub per hit). Use GA4 /
  Microsoft Clarity / Meta Pixel IDs in Tracking settings for visitor and
  traffic-source reports. Earnings live in your affiliate network dashboard.

## Media and images

Admin uploads accept JPG/PNG/WebP/GIF/AVIF images (max 8 MB) and MP4/WebM/MOV
video (max 50 MB); files go to `public/uploads/` and sync to your GitHub repo.
**Amazon image policy:** do not download and re-host Amazon product images —
Amazon's Associates rules require using their provided/API imagery and links.
Use your own photos, licensed images, or the demo placeholders until you are
eligible for Amazon's product advertising API. The same applies to other
retailers' copyrighted images and review text.

## Hosting notes

- **Vercel (recommended):** works with the GitHub CMS flow above. The
  filesystem is read-only/ephemeral, so local-only writes (stats) are
  best-effort there.
- **Weak/small server:** the site is mostly static pages + small JSON files,
  so a modest VPS is fine. Build once (`npm run build`) and run `npm start`
  behind a reverse proxy with HTTPS. Keep `data/` and `public/uploads/`
  writable by the app user, and back them up (admin backup export + your
  GitHub repo). Rate limiting is in-memory per process, which suits a single
  small instance.
- Always serve the admin over **HTTPS** in production (session cookie is
  `httpOnly`, `SameSite=Strict`, and `Secure` in production).

## Backup, restore, demo reset

Admin (owner only) can export a JSON backup of content/config/stats. Backups
deliberately **exclude** encrypted secrets, 2FA state, contact messages and
newsletter subscribers, and user passwords are never exported (recreate users
after a restore). Import validates every file before writing anything.
"Reset demo" restores demo products/posts/FAQs/categories only.

## Roadmap / database version

A PostgreSQL version is planned later (visitor accounts, saved chat history
with privacy controls, proper stats/orders, external media storage; MongoDB
adapter possible after that). This JSON version is designed so content can be
migrated. Until then: no visitor accounts, no stored chats, no sales tracking.

## Security summary

- No default credentials; owner login from environment variables only.
- Secrets encrypted at rest (AES-256-GCM) with your master key; never returned
  by any API.
- Optional TOTP 2FA with single-use recovery codes (stored hashed).
- Role-based access (owner/developer/viewer); custom CSS/JS is owner-only.
- Login/contact/newsletter/chat/track rate limits; contact honeypot.
- Keep your GitHub repo private, your token repo-scoped, and your environment
  secrets out of git.
