# Safina Kataria — Makeup Artist (Vite site)

Light, blush-and-burgundy theme. Sections: Hero · About · Services · Process · Gallery (filter + lightbox) · Your circle · Compliments · Enquiry form · Location · FAQ.

## Project layout

- `index.html` — all page content
- `src/styles.css` — the single light theme (colour tokens are at the top, in `:root`)
- `src/main.js` — menu, scroll reveal, gallery filter/lightbox, compliments slider, enquiry form
- `assets/` — gallery photos · `public/favicon.svg`

## Run locally

1. Install Node.js 20.19+.
2. `npm install`
3. `npm run dev` and open the address printed in the terminal.

## Build

`npm run build` writes the deploy-ready static site to `dist/`.

## Deploy (GitHub → Vercel)

1. Extract the ZIP, create an empty GitHub repo, upload the extracted files (including `assets/`, `src/`, `public/`) and commit.
2. In Vercel choose **Add New → Project**, import the repo, deploy. `vercel.json` already sets the build command and output folder.

## Editing tips

- **Add a gallery photo:** drop the image in `assets/`, copy one `<figure class="g-item">` block in `index.html`, change `src`, `width`, `height`, `alt`, caption and `data-cat` (`bridal`, `hair`, `occasion` — or a mix, e.g. `"bridal hair"`).
- **Compliments:** edit the `<blockquote class="compliment-slide">` blocks. Swap in real client reviews (with permission) whenever you have them.
- **Services / pricing:** edit the `.service-card` blocks. Prices are intentionally not shown.
