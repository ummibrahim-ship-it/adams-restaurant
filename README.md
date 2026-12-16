# Adams Restaurant (concept website)

A **concept / demo website** designed and built by **Pixel Protocol** for its portfolio.
Adams Restaurant (Parklands, Nairobi) is not a real business. The online ordering (basket and checkout) and the booking form are demos: nothing is sent and nothing is charged.

Live: https://adams-restaurant.abdulrahmanalisalat.workers.dev

## Edit
- **Menu, prices, delivery areas and fees:** `data/menu.json`
- **Photos:** `data/photos.json` (one Unsplash photo per menu item, same id)
- **Text and sections:** `site/index.html`
- **Design:** `site/css/styles.css`
- **Basket, checkout, tabs, "Open now":** `site/js/main.js`

Food photos come from Unsplash (free to use, unsplash.com/license). As Unsplash's API rules require,
they load from Unsplash's own servers (images.unsplash.com) and every photographer is credited in the footer.

## Commands
- `npm install`: first time only
- `npm run dev`: preview locally
- `npm run deploy`: build and publish to Cloudflare Workers (free plan)
- `npm run images`: regenerate the share image and app icon

This is a separate Cloudflare Worker (`adams-restaurant`). Deploying it never touches the Pixel Protocol website.
