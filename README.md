# DigiBeast Studios — Website

A static marketing site for DigiBeast Studios, showcasing **Cricket Dynasties** and **Snapshot CEO**.

## Structure

- Plain HTML/CSS/JS, no build step — open any `.html` file or serve the folder statically.
- `css/style.css` — shared design system (colors, layout, components).
- `js/main.js` — mobile nav, FAQ accordion, contact/newsletter form handling, gallery lightbox.
- `assets/logos/`, `assets/img/` — brand assets pulled from `Digibeast/`.
- `public/screenshots/` — real in-game screenshots captured from the live Vercel deployments via Playwright (`scripts/shot.mjs`).

## Pages

Home · Games · Cricket Dynasties · Snapshot CEO · About · FAQ · Careers · Contact · Privacy Policy · Terms of Service

## Running locally

```bash
npx serve .
```

Then open the printed localhost URL.

## Things to wire up before going live

- **Contact form & newsletter form** are front-end only right now (they show a success message but don't send anywhere). Wire them to a real backend or a service like Formspree/Netlify Forms.
- **Discord / Twitter / YouTube links** in the header and footer are placeholders (`href="#"`) — swap in your real profile URLs.
- **Download buttons** on the game pages are intentionally disabled placeholders until PC/mobile builds exist. "Play in Browser" already links to the live games.
- **Email address** used across Contact/Privacy/Terms (`hello@digibeaststudios.com`) is a placeholder — replace with your real inbox.
- Re-run `node scripts/shot.mjs` any time you want fresh screenshots from the live games.
