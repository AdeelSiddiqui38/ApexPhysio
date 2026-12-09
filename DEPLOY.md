# Deploying Apex Physio to WHC.ca

> **Read first (Sep 29, 2026).** apex-physio.ca is an addon domain on the **remedypills.ca** hosting plan.
> Its folder is **`~/apex-physio.ca`**, not `public_html` (that is the pharmacy site). Never upload Apex files to `public_html`.
>
> `apexphysio/` in this repo is the source of truth for the live site in `~/apex-physio.ca`. Deploying from cPanel Git (Option A) copies the whole folder there. Backups from earlier changes are in `~/apex-physio-backups/`.

The live website is the **`apexphysio/`** folder. It is a static site (HTML, CSS, JS) plus one PHP file for the booking form, so it runs on any WHC cPanel plan with no WordPress or database.

Everything else in this repo (design system, `ui_kits/`, `guidelines/`, `marketing/`, the Word doc) is internal and is **not** uploaded. `apexphysio/marketing/` is also skipped by the deploy.

## What the site folder contains

```
~/apex-physio.ca/
├── .htaccess          HTTPS redirect, caching, compression, 3D model file type, blocks private files
├── index.html         home page
├── site.css
├── booking.js         form logic; pre-fills from the 3D map
├── send-booking.php   emails each waitlist signup to info@apex-physio.ca
├── mailerlite-config.php   server only, not in git (see MailerLite section)
├── waitlist-count.txt      server only, written by send-booking.php
├── waitlist-count.php returns the signup count shown on the site
├── services/          one page per service
├── interactions.js, motion-bg.js, gsap-lottie.js
├── assets/            logo, favicons, animation JSON
└── pain-map/          3D muscle map (index.html + body.glb, about 4 MB)
```

## Before launch, replace the placeholders

| Where | Placeholder | Replace with |
|---|---|---|
| `apexphysio/send-booking.php` line 48 | ~~`hello@apex-physio.ca`~~ | Done Oct 25, 2026: `info@apex-physio.ca` (make sure this inbox exists) |
| `apexphysio/index.html`, `booking.js`, `services/*.html` | ~~`403-000-0000`~~ | Done Oct 25, 2026: phone 825-509-7141, fax 825-509-7158 |
| `apexphysio/index.html` | ~~`hello@apexphysio.ca`~~ | Done Oct 25, 2026: `info@apex-physio.ca` |

The booking inbox should be on the same domain as the site (for example `bookings@apex-physio.ca`, created in cPanel > Email Accounts). Mail sent from the server to an outside address like Gmail is more likely to land in spam.

## Option A: cPanel Git Version Control (recommended)

Updates become one click after each GitHub push.

1. cPanel > **Git Version Control** > **Create**.
2. Turn on **Clone a Repository**.
   - Clone URL: `https://github.com/AdeelSiddiqui38/ApexPhysio.git`
   - Repository Path: `repositories/ApexPhysio` (not inside `public_html` or `apex-physio.ca`)
   - Name: `ApexPhysio`
3. **Create**. If the repo is private, cPanel needs a deploy key: cPanel > **SSH Access** > generate a key, then add the public key in GitHub > repo **Settings > Deploy keys**, and use the SSH clone URL `git@github.com:AdeelSiddiqui38/ApexPhysio.git`.
4. **Manage** > **Pull or Deploy** > **Deploy HEAD Commit**. This runs `.cpanel.yml`, which copies everything in `apexphysio/` (except `marketing/`) into `~/apex-physio.ca`. It overwrites files with the same name and never deletes anything, so server-only files (`mailerlite-config.php`, `waitlist-count.txt`) are kept. To remove a page from the live site, delete it in File Manager as well. The deploy stops if `~/apex-physio.ca` does not exist, so it can never write into `public_html`.
5. After each future push: **Update from Remote**, then **Deploy HEAD Commit**.

## Option B: upload a zip in File Manager

1. Zip the contents of `apexphysio/` (leave out `marketing/`).
2. cPanel > **File Manager** > open `apex-physio.ca` (**not** `public_html`) > **Upload** the zip.
3. Select the zip > **Extract** into `apex-physio.ca`. Then delete the zip.
4. In File Manager **Settings**, tick **Show Hidden Files** and confirm `.htaccess` is there.

## Domain and HTTPS

1. cPanel > **Domains**: make sure `apex-physio.ca` has document root `/home/remedypills/apex-physio.ca` (not `public_html`).
2. At your domain registrar, set the nameservers to the ones WHC gave you (or add an A record to your WHC server IP).
3. cPanel > **SSL/TLS Status** > **Run AutoSSL**. `.htaccess` redirects every visit to `https://` once the certificate exists. If you visit before SSL is issued and get a redirect error, rename `.htaccess` temporarily.

## Test after going live

- [ ] Home page loads over `https://` with the padlock.
- [ ] "Explore the 3D Muscle Map" opens `/pain-map/`, the red muscle model appears, glowing points work.
- [ ] In the map, pick an area, press **Book**: the home page form opens with the service and message pre-filled.
- [ ] Submit a test booking: the success message shows, the email arrives at info@apex-physio.ca, and the waitlist count goes up.
- [ ] `https://apex-physio.ca/marketing/` returns **404** (internal files are not deployed).
- [ ] `https://remedypills.ca` still shows the pharmacy site (nothing was written to `public_html`).

## Booking requests

Each request is emailed to info@apex-physio.ca and, with consent, added to MailerLite (see below). Bookings themselves now go through Jane App (apex-physio.janeapp.com).

## Credits

The 3D model is "Male Full Body Ecorche" by Diego Luján García, licensed CC BY 4.0. The credit line at the bottom of the 3D map page is required by the license; keep it.

## Waitlist → MailerLite (set up 2026-10-25)

- Form: index.html #bookForm → send-booking.php. Every sign-up emails info@apex-physio.ca and increments waitlist-count.txt.
- Sign-ups that tick the consent checkbox (`consent_email=yes`, CASL) are also pushed to MailerLite via API (connect.mailerlite.com/api/subscribers).
- MailerLite account: info@apex-physio.ca, group **Waitlist** (ID 202355881969452130). 14-day trial, then free plan (250 subscribers).
- Server-only config: `/home/remedypills/apex-physio.ca/mailerlite-config.php` (api_key + group_id). Gitignored; template at `apexphysio/mailerlite-config.php.example`. Never commit the real key.
- If the API call fails, the sign-up still succeeds (email alert is the backup).
- Backups before deploy: /home/remedypills/apex-physio-backups/2026-10-25-waitlist/
- DNS (WHC Zone Editor) for MailerLite sending-domain auth, added 2026-10-25:
  - SPF TXT @: `v=spf1 include:_spf.mlsend.com +a +mx +ip4:68.168.124.130 include:spf.web-dns1.com ~all`
  - CNAME `litesrv._domainkey` → `litesrv._domainkey.mlsend.com`
  - TXT @: `mailerlite-domain-verification=…` (see MailerLite → Account settings → Domains)
- Launch: MailerLite → Campaigns → send to Waitlist group with Jane booking link.
