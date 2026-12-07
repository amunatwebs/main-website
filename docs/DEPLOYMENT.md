# Deploying amunat.com — Vercel hosting + Hostinger domain

**The setup:** the code is hosted on **Vercel** (built for Next.js, free Hobby tier, automatic HTTPS, global CDN). The domain **amunat.com** stays registered at **Hostinger**. You only change its DNS records so they point at Vercel.

```
Visitor ──► amunat.com (DNS at Hostinger) ──A / CNAME──► Vercel edge ──► Next.js build from GitHub
                                └── MX/TXT stay at Hostinger ──► your @amunat.com mailbox (unchanged)
```

> **Why not Hostinger web hosting?** Hostinger's shared hosting serves static files and PHP. This site uses Next.js server features (the `/api/enquiry` Route Handler, image optimisation), so it needs a Node runtime. Vercel provides that with no server to manage. (Hostinger VPS with Node is possible, but you'd handle PM2, Nginx and SSL yourself.)

> **Plan note:** Vercel's free **Hobby** plan is for non-commercial use. A business site like this one should use **Pro** per Vercel's terms. Check current pricing at vercel.com/pricing.

---

## 0. Checklist before deploying

- [ ] `npm run build` passes locally
- [ ] Real details are in `src/lib/site.ts` (email, phone, location, social links)
- [ ] Demo projects are replaced, or you're fine with the "Demonstration project" notes
- [ ] You can log in to **Hostinger** (hPanel) and **GitHub**

---

## 1. Put the code on GitHub

The project lives at `Amunat Website/Website/amunat-web`, inside an existing git repo whose root is `Amunat Website/`. You have two options:

**Option A — its own repo (simplest)**
```bash
cd "Amunat Website/Website/amunat-web"
git init
git add .
git commit -m "Amunat website"
git branch -M main
# create an empty repo on github.com first (e.g. amunat-web), then:
git remote add origin https://github.com/<your-user>/amunat-web.git
git push -u origin main
```
> Because the parent folder is already a git repo, either add `Website/amunat-web/` to the parent's `.gitignore`, or use Option B, so the same files aren't tracked twice.

**Option B — keep the existing repo** (monorepo)
Commit `Website/amunat-web` in the existing repo and push it. In step 2, set **Root Directory** to `Website/amunat-web`.

✅ Make sure `.env.local` is **not** committed. `.gitignore` already excludes `.env*` except `.env.example`.

---

## 2. Create the Vercel project

1. Go to **vercel.com** → sign up / log in **with GitHub**.
2. **Add New… → Project** → find your repo → **Import**.
3. Settings on the import screen:
   | Field | Value |
   |---|---|
   | Framework Preset | **Next.js** (auto-detected) |
   | Root Directory | Option A: `./` · Option B: `Website/amunat-web` |
   | Build Command | default (`next build`) |
   | Output Directory | default |
   | Install Command | default (`npm install`) |
   | Node.js version | Settings → General → **24.x** (matches local) |
4. (Optional now, or later in step 6) add **Environment Variables**.
5. Click **Deploy**. After about a minute you get a URL like `https://amunat-web-xxxx.vercel.app`. Open it and check the site.

From now on, **every `git push` to `main` redeploys production automatically**. Pushes to other branches get preview URLs.

---

## 3. Add the domain in Vercel

1. Vercel → your project → **Settings → Domains**.
2. Enter `amunat.com` → **Add**. Choose the recommended setup: **`amunat.com` as primary, with `www.amunat.com` redirecting to it**. (You can pick the opposite; just be consistent with `site.url` in `src/lib/site.ts`.)
3. Vercel now shows both domains as **"Invalid Configuration"** and lists the exact DNS records it wants. **Copy those values.** They're project-specific and the dashboard is the source of truth. They typically look like:

   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `76.76.21.21` (newer projects may show a different IP, e.g. `216.198.79.1`) |
   | CNAME | `www` | `cname.vercel-dns.com` (or a project-specific `xxxx.vercel-dns-0xx.com`) |

---

## 4. Point the domain at Vercel from Hostinger

Two ways. **Use Method 1** unless you have a reason not to.

### Method 1 (recommended): keep Hostinger nameservers, edit DNS records

This keeps any Hostinger mailboxes on `@amunat.com` working, because MX records stay at Hostinger. (The site itself uses **amunatwebs@gmail.com** as its contact address, which doesn't depend on these records.)

1. **hPanel → Domains → amunat.com → DNS / Nameservers → DNS records** (the menu may read "Manage DNS records").
2. **Remove conflicting records** for the same names:
   - any existing **A** record on `@` (often Hostinger's parking/hosting IP)
   - any **AAAA** record on `@` (Vercel doesn't use IPv6 here, and a stale AAAA breaks some visitors)
   - any **CNAME** or **A** on `www`
   - ⚠️ do **not** delete **MX**, **TXT** (SPF/DKIM/DMARC) or mail-related **CNAME**s (`autodiscover`, `autoconfig`, `hostingermail-*`…)
3. **Add** the records Vercel showed you:
   | Type | Name | Points to | TTL |
   |---|---|---|---|
   | A | `@` | *(Vercel IP)* | 3600 (or lowest offered) |
   | CNAME | `www` | *(Vercel CNAME value)* | 3600 |
4. If Vercel also asked for a **TXT** record (`_vercel` …), which happens when the domain was used in another Vercel account, add it exactly as shown.
5. Save.

### Method 2: switch nameservers to Vercel

1. Vercel → Domains → amunat.com → choose **"Vercel DNS / nameservers"**. It shows `ns1.vercel-dns.com`, `ns2.vercel-dns.com`.
2. hPanel → Domains → amunat.com → **Nameservers → Change nameservers** → enter both → Save.
3. ⚠️ All DNS now lives at Vercel. **Recreate your MX/TXT email records in Vercel's DNS** before switching, or email to @amunat.com stops.

---

## 5. Wait for DNS, then verify

- Propagation usually takes **minutes to a few hours**. Nameserver changes can take **up to 24–48 h**.
- Vercel → Settings → Domains flips to **"Valid Configuration"** ✅ and issues the **SSL certificate automatically** (Let's Encrypt). No action needed.
- Check from your machine:
  ```powershell
  Resolve-DnsName amunat.com          # PowerShell → should show the Vercel A IP
  Resolve-DnsName www.amunat.com      # → CNAME to Vercel
  ```
  ```bash
  dig amunat.com +short               # Bash/macOS
  dig www.amunat.com +short
  ```
  Or use https://dnschecker.org to see worldwide propagation.
- Open **https://amunat.com** and **https://www.amunat.com**. The www one should redirect.
- Test: the cursor trail follows the mouse (desktop), all sections animate, **Start your project** opens the form, and `https://amunat.com/robots.txt` and `/sitemap.xml` load.

---

## 6. Make the contact form deliver email (optional but recommended)

Without env vars, the form runs in **demo mode** and tells the visitor it wasn't sent. Pick one:

### Option 1: Resend (email) — enquiries arrive at **amunatwebs@gmail.com**

The form delivers to `site.email` in `src/lib/site.ts` (**amunatwebs@gmail.com**) unless `CONTACT_TO_EMAIL` overrides it. Each email's **Reply-To** is the visitor's address, so you can just press Reply in Gmail.

**Quick setup (no domain verification):**
1. Sign up at **resend.com using amunatwebs@gmail.com**. Resend's test sender `onboarding@resend.dev` can always email the account owner, so no DNS work is needed.
2. **API Keys → Create** → copy the `re_…` key.
3. Vercel → Project → **Settings → Environment Variables** (Production + Preview): `RESEND_API_KEY` = `re_…`. That's the only variable you need.
4. **Redeploy** (Deployments → ⋯ → Redeploy). Env changes only apply to new deployments.
5. Send a test enquiry from https://amunat.com and check Gmail. Look in **Spam** the first time, and mark it "Not spam".

**Optional, nicer sender** (e.g. `Amunat Website <website@amunat.com>`):
1. Resend → **Domains → Add `amunat.com`**. It lists DNS records (TXT for SPF/DKIM, sometimes MX on a `send` subdomain).
2. Add them in **Hostinger DNS** (Method 1) or Vercel DNS (Method 2), and wait for "Verified".
3. Add `CONTACT_FROM_EMAIL` = `Amunat Website <website@amunat.com>` in Vercel → Redeploy.

| Variable | Needed? | Value |
|---|---|---|
| `RESEND_API_KEY` | yes | `re_…` |
| `CONTACT_TO_EMAIL` | no | defaults to amunatwebs@gmail.com |
| `CONTACT_FROM_EMAIL` | no | only after verifying amunat.com in Resend |

### Option 2: Webhook (Formspree / Make / Zapier / Slack)
Set `FORM_WEBHOOK_URL` to the endpoint URL → Redeploy. The API POSTs the enquiry as JSON.

Local testing: `cp .env.example .env.local`, fill it in, then `npm run dev`.

---

## 7. Day-to-day workflow after launch

```bash
# edit code …
npm run build          # optional local check
git add . && git commit -m "Update services copy"
git push               # → Vercel builds & deploys to amunat.com automatically
```
- **Roll back:** Vercel → Deployments → pick an older one → ⋯ → **Promote to Production**.
- **Logs:** Vercel → Project → **Logs** (shows `[enquiry]` messages from the API route).
- **Analytics (optional):** Vercel → Analytics → Enable; then `npm i @vercel/analytics` and add `<Analytics />` from `@vercel/analytics/next` to `layout.tsx`.

---

## 8. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Vercel says "Invalid Configuration" for hours | An old A/AAAA record still exists at Hostinger → delete it; check with `Resolve-DnsName amunat.com` |
| Site shows the Hostinger parking page | Old A record still cached → wait out the TTL, or the A record wasn't replaced |
| `www` works but apex doesn't (or vice versa) | One of the two records is missing; both domains must be added in Vercel |
| SSL error / "not secure" right after setup | Certificate is still issuing → wait 5–30 min after "Valid Configuration" |
| Email to @amunat.com stopped | MX records were deleted, or nameservers moved without copying MX → restore Hostinger's MX/TXT |
| Build fails on Vercel but works locally | Root Directory wrong (monorepo), or Node version mismatch → set 24.x |
| Form says "demo mode" in production | Env vars missing, or added without redeploying |
| Form returns an error | Vercel → Logs → look for `[enquiry] delivery failed` (e.g. Resend domain not verified) |
| No cursor trail | It only runs for mouse/trackpad users with WebGL and without reduced motion. This is by design; the dot + ring cursor still works |
