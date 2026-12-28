# Lindrize website: project memory

Read this first in every session. Last updated: 28 December 2026.
Details live in `SPEC.md` (approved), `PLAN.md`, `docs/DECISIONS.md` and `docs/SERVER-SETUP.md`.

## The owner

- Amer El-shair (Arabic: عامر الشاعر), founder of Lindrize, a one-person AI systems studio in
  Amman, Jordan. Not a developer; works on this 10–20 hours a week.
- Wants replies in plain language: outcome first, short, no jargon. Server and DNS steps are
  given **button by button**, one command box at a time, saying where to type each one: on
  his laptop (`PS C:\Users\LENOVO>`) or on the server (`amer@srv1994370:~$`).
- Public contact: amer.ai@lindrize.online, WhatsApp +962 78 553 6571, Instagram @amer_aiflow.
  Never publish his private account email anywhere.

## Rules that never change

- **Never invent** facts, numbers, reviews, testimonials, client names or logos. Use clearly
  marked placeholders. Feedback needs real quotes with consent (`consent: true`).
- **Secrets** only in `.env` files on the server or in GitHub Secrets. Never in the repo or chat.
- **Email is sacred.** Never touch the MX, SPF, DKIM, DMARC or Google verification records.
- **No third-party trackers** without his approval (Umami on his own server is approved).
- Plain words on sales pages (the "never say" list in `site/scripts/check-content.mjs`).
  Technical words (n8n, workflows, bot) are allowed only on `/work/` pages and the home
  "Systems we've built" cards (his decision 2A, 8 Dec 2026).
- Brand names stay in Latin letters in Arabic text (Telegram, Instagram, WhatsApp).
- **Decision rule:** decide and record in `docs/DECISIONS.md` anything non-critical (code,
  libraries, stricter security, speed, accessibility, design polish within the approved style).
  Ask first for anything critical: offer or prices, visitor-facing claims, honesty rules,
  personal data, anything that costs money, the live server, DNS, email, publishing live,
  deleting his things.
- Commits end with the attribution lines the session's system prompt gives. No model names
  in the repo.

## Addresses

| Address | What |
|---|---|
| `lindrize.online` | Main address. `www` forwards to it. `/book` → his Calendly 15-minute call. |
| `new.lindrize.online` | Test address (shows the live copy before launch; forwards to the main address after). |
| `preview.lindrize.online` | Shows the `preview` branch for approval. Needs step 14 (below). |
| `stats.lindrize.online` | Umami visitor counts (private login). |

## How it is built

- `site/`: Astro 7 static site, English at `/`, Arabic at `/ar/`. Content in
  `site/src/content/` (YAML, English and Arabic side by side) and `site/src/data/`.
  Design: warm greys, serif headings, teal only on main buttons, light and dark mode.
- `site/src/data/work.json`: his case-study file, kept unchanged. `work.ar.json` holds the
  Arabic for its English-only fields (checked item for item at build). `roi.confirm` is his
  private list and must never be shown.
- `receiver/`: small Node service for "Email me my design" (Turnstile check, Google Workspace
  SMTP as amer.ai@lindrize.online). No Telegram alert (Telegram is blocked in Jordan).
- `server/`: everything on the VPS (see below), with tests in `server/test/`.
- Checks: `npm run check`, `npx playwright test` and `npm run lighthouse` in `site/`;
  `npm test` in `receiver/`; `server/test/*.sh`. GitHub runs all of them on every push.
- `arabic-pages.md`: every Arabic text for his proofreading (`node scripts/export-arabic.mjs`).

## Server (Hostinger KVM 1, 187.124.7.213, `srv1994370.hstgr.cloud`)

- Ubuntu 24.04. **n8n, its Postgres and Traefik were already there** (`/docker/n8n-a6ew`,
  `/docker/traefik`). Never change, move or restart them.
- Traefik (host network) owns ports 80 and 443 and gets the HTTPS certificates. The website runs
  as 4 containers in the `lindrize` project behind it: web (unprivileged Nginx), receiver,
  Umami, Umami's Postgres. Files in `/srv/lindrize`: repo copy in `repo/`, secrets in `.env`
  and `.env.receiver`.
- Everything is driven by `sudo /srv/lindrize/repo/server/services.sh …`.
  `LINDRIZE_STAGE=preview|live` in `/srv/lindrize/.env` switches the main address on. The
  script refuses `live` until `lindrize.online` points at the server.
- Logins: user `amer` with an SSH key only (root may use a key only). Publishing uses user
  `deploy`, locked to `server/deploy-gate.sh` (upload, `activate`, `preview`, `list`).
  Hostinger firewall: 22, 80, 443 only (this also closed n8n's direct port 32768).
- After editing `.env.receiver`, recreate the receiver:
  `services.sh up -d --force-recreate receiver`.

## Publishing

- Push to `main` → GitHub "Check" → "Publish" uploads to the server and switches the live copy.
- Push to `preview` → the same, but only `preview.lindrize.online` changes.
- Undo: GitHub Actions → Publish → Run workflow with an older commit, or `server/rollback.sh`.

## Where things stand (28 Dec 2026)

**Done and live on the server:** the full site (Phases 0–5), Privacy, Terms and Ownership pages
(approved 28 Nov), his 64 Arabic corrections, email form working, Umami set up, backups,
uptime alerts, launch safety check.

**Not launched yet (confirmed 28 Dec):** GitHub's publish check of `new.lindrize.online` gets the
site itself, not a forward, so the server is still in preview stage and the domain move has
not happened. Launch = `docs/DNS-MOVE.md` stages 2 to 6.

**28 Dec:** GitHub's security check had failed since 24 Dec (new advisories in build-time
packages), which silently skipped every publish. Fixed by pinning css-select 7.0.0,
css-what 8.1.0 and domutils 4.1.2 in `site/package.json` overrides. If publishes show
"skipped", look at the Check run first.

**Waiting on the `preview` branch (not live), redesign part 1:**
- proof-led hero ("AI systems that answer your customers and run your office, already working
  for real businesses in Amman.") with "See our work"
- "Systems we've built": 4 cards on Home, plus `/work/` and 4 system pages in both languages,
  with a diagram viewer
- Design your agent: a photo band per business type, built but hidden until photos exist

**Waiting on him:**
1. Step 14 in `docs/SERVER-SETUP.md`: add the `preview` A record at Namecheap, then on the
   server: `git pull`, `install-host.sh`, `services.sh up -d --force-recreate web`. The
   preview publish on 8 Dec was refused only because the server still had the old gate.
2. Photos for Design your agent. Wikimedia throttles this cloud session. He was asked to
   download 7 chosen free-licence photos (links in the 8 Dec chat) and upload them. Credits
   are required for the CC BY and CC BY-SA ones.
3. What the colour feedback said (then show 3 palette options).
4. Real client quotes, with permission, for the feedback section.
5. Answers for: who it's for and not for, starter bundles, day 1/3/10 timeline, demo
   screenshots, the three estimate numbers, "what's included", payment methods, founder story
   and photo, a reply-time promise.

**Next to build when he says go** (no input needed): a thank-you page after booking, the 404 page
as a "Design your agent" prompt, a "runs on" tools strip on Home, and the two monthly plans
side by side on Pricing. All of these go to the `preview` branch first.

## Known traps

- This cloud session cannot reach lindrize.online, Calendly, Instagram, WhatsApp or Unsplash's
  search. Check outside links through GitHub ("Outside links" workflow).
- The server's Ubuntu mirror fails over plain http; the update source is switched to `https`.
- fail2ban must watch `ssh.service` (Ubuntu 24.04), not `sshd.service`.
- A typo in `ALLOWED_ORIGIN` (a comma for a dot) once broke the email form; the receiver now
  logs refused addresses.
- Switching to `live` before the DNS change sent every visitor to a dead address (28 Nov);
  `services.sh` now refuses that.
- The sandbox container is replaced from time to time: commit and push often, and reinstall
  `rsync nginx-light shellcheck` before running the server tests.
