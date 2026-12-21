# DigiBeast Studios — Website

A static marketing site for DigiBeast Studios, showcasing **Line & Length: Cricket Sim** (formerly Cricket Dynasty) and **Snapshot CEO**.

## Structure

- Plain HTML/CSS/JS, no build step — open any `.html` file or serve the folder statically.
- `css/style.css` — shared design system (colors, layout, components).
- `js/main.js` — mobile nav, FAQ accordion, contact/newsletter form handling, gallery lightbox.
- `assets/logos/`, `assets/img/` — brand assets pulled from `Digibeast/`.
- `public/screenshots/` — real in-game screenshots captured from the live Vercel deployments via Playwright (`scripts/shot.mjs`).

## Pages

Home · Games · Line & Length · Snapshot CEO · News · Request Trial Access · About · Press Kit · FAQ · Careers · Contact · Privacy Policy · Terms of Service · Accessibility · 404

## Running locally

```bash
npx serve .
```

Then open the printed localhost URL.

## Things to wire up before going live

- **Contact form & newsletter form**: connected to [Formspree](https://formspree.io) through `FORM_ENDPOINTS` at the top of the forms section in `js/main.js` (contact `mrpkaqyv`, newsletter `mnpvbdge`). Trial access requests go to the contact form with their own subject line unless you give them a form of their own. Each form has a hidden spam trap (`_gotcha`). If an endpoint is ever cleared, that form falls back to opening the visitor's email app, so nothing is silently lost.
- **Discord / Twitter / YouTube links** in the header and footer are placeholders (`href="#"`) — swap in your real profile URLs.
- **Hosting**: the site is published by GitHub Pages (see `CNAME`). `404.html`, `sitemap.xml` and `robots.txt` are picked up automatically.
- **New pages or URLs**: add them to `sitemap.xml`.
- **Download buttons** on the game pages are intentionally disabled placeholders until PC/mobile builds exist. "Play in Browser" already links to the live games.
- **Email address**: `accounts@digibeast.com.au` is used across the site (Contact, Privacy, Terms, press kit and the form fallbacks in `js/main.js`).
- Re-run `node scripts/shot.mjs` any time you want fresh screenshots from the live games.
