# Adams Restaurant (concept website)

A **concept / demo website** designed and built by **Pixel Protocol** for its portfolio.
Adams Restaurant (Parklands, Nairobi) is not a real business. The booking form is a demo and sends nothing.

Live: https://adams-restaurant.abdulrahmanalisalat.workers.dev

## Edit
Everything is in `site/`: `index.html` (text, menu, prices), `css/styles.css` (design), `js/main.js` (menu, tabs, form).

## Commands
- `npm install`: first time only
- `npm run dev`: preview locally
- `npm run deploy`: build and publish to Cloudflare Workers (free plan)
- `npm run images`: regenerate the share image and app icon

This is a separate Cloudflare Worker (`adams-restaurant`). Deploying it never touches the Pixel Protocol website.
