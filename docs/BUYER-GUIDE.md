# Buyer Guide (draft)

Welcome — this guide takes you from purchase to a live affiliate review site.
You do not need to edit code for normal use; everything below happens in the
admin panel. A developer can still customise the code afterwards.

## 1. What you received

- The full Next.js source code (this repository/zip).
- Demo content (12 demo products, sample posts/FAQs) so you can see every
  layout working. Demo prices and `#demo-link` buttons are placeholders —
  replace them before launch.
- This guide and the README (technical setup reference).

## 2. Deploy (about 15 minutes)

1. Create a **private** GitHub repository and push/upload this code to it.
2. Import the repo into Vercel (free tier is enough to start).
3. In Vercel → Settings → Environment Variables, add:
   - `ADMIN_USERNAME` — a username you choose.
   - `ADMIN_PASSWORD` — a long, unique password.
   - `ADMIN_SESSION_SECRET` — 32+ random characters.
   - `MASTER_ENCRYPTION_KEY` — a different 32+ random characters.
     Save both secrets in your password manager. Losing the master key means
     encrypted settings/messages cannot be recovered.
4. Deploy, open `https://your-site/admin`, and log in.

There is **no default password** — if login fails, re-check the environment
variables and redeploy after changing them.

## 3. Connect your GitHub repo as the CMS

So admin edits survive on Vercel, the site commits content changes back to
your private repo (which redeploys the site automatically).

1. GitHub → Settings → Developer settings → Fine-grained tokens: create a
   token for **only your site repo** with **Contents: Read and write**.
2. In admin settings, fill in GitHub owner, repo and branch, and paste the
   token. It is stored encrypted and never displayed again.
3. Make a small edit (e.g. site tagline) and confirm a new commit appears in
   your repo and the live site updates after the redeploy.

> First-time note: if the very first token save cannot persist on your host,
> run the site once on your own computer (`npm install`, `npm run dev`), save
> the GitHub settings there, and commit `data/github.json` +
> `data/secrets.json` to your private repo. Then deploy.

## 4. Make it yours

- **Site settings:** name, logo text, tagline, niche, contact email, brand
  colour, author bio, affiliate disclosure text.
- **Categories & products:** replace demo items with your niche. Write honest
  pros/cons, "buy if / skip if", and a real price with the date you checked
  it. Paste your own affiliate link per product; for Amazon, add your
  Associates tag per marketplace in site settings.
- **Images:** upload your own or licensed images. Do **not** download Amazon
  product photos — that breaks Amazon Associates policy. Demo images are
  placeholders.
- **Blog/FAQs:** edit or delete the samples; add buying guides that link to
  your product reviews.
- **Tracking:** paste GA4, Meta Pixel and/or Clarity IDs if you use them.

## 5. AI assistant (optional)

Admin → AI: choose Gemini, OpenRouter, OpenAI, Perplexity or a custom
OpenAI-compatible endpoint, enter a model name and **your own API key**
(free tiers exist; paid keys are faster/more reliable — you pay the provider
directly). The assistant recommends your catalog first, is honest about
downsides, and marks any promotion you add as **(promoted)**. Add promotions
only in the Promotions section, with keywords, so disclosure stays automatic.
If no key is configured, visitors still get catalog-based suggestions.
Chats are not stored in this version.

## 6. Day-to-day

- **Inbox:** contact-form messages (encrypted at rest). Email alerts need SMTP
  setup — until then, check the inbox in admin.
- **Newsletter:** view/export subscribers (stored encrypted), remove people on
  request; send campaigns via your email provider.
- **Stats:** product views/clicks in admin; visitor/traffic reports in
  GA4/Clarity; earnings in your affiliate network dashboard.
- **Users:** add developer (can edit) or viewer (read-only) accounts. Only
  you, the owner, can change secrets, users, 2FA and custom CSS/JS.
- **Security:** turn on two-factor authentication and keep the recovery codes
  somewhere safe. Keep the repo private and the token repo-scoped.
- **Backup:** export a backup before big changes. It excludes secrets,
  messages and subscribers by design — your private GitHub repo history is
  your full version backup.

## 7. Honest limitations of this version

- No database: content is JSON in your repo; stats are approximate counts.
- No visitor accounts or saved chat history (planned for the database
  version, PostgreSQL first).
- No built-in email sending for contact alerts/newsletter campaigns yet.
- You are responsible for affiliate-program compliance (disclosure, image
  and pricing rules) in your niche and country.

## 8. Getting help / updates

Keep your purchase receipt and this guide. For updates, contact the seller
with your version number; never send your passwords, API keys, GitHub token
or master encryption key to anyone — support will never need them.
