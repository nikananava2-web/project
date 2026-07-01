# Audiophile — E-Commerce Website (BTU Frontend Final Project)

A multi-page, responsive e-commerce site for premium audio gear, built with **vanilla HTML, CSS, and JavaScript** (no frameworks). Product data is fetched live from a public JSON API; the cart is persisted with `localStorage`.

**Live demo:** _add your GitHub Pages link here after deploying_
**Repository:** _add your repo link here_

---

## How to run locally

No build step is required. Two options:

1. **Easiest:** open `index.html` directly in your browser.
   - Note: some browsers restrict `fetch()` on `file://` pages. If product data doesn't load, use option 2.
2. **Recommended:** serve the folder with a tiny local server, then open the printed URL.
   ```bash
   # Python 3
   python3 -m http.server 8000
   # then visit http://localhost:8000
   ```
   or, with Node:
   ```bash
   npx serve .
   ```

## Deploying to GitHub Pages

1. Push this folder to a public GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Source**, select your main branch and the root (`/`) folder.
4. Save. Your live URL will appear at `https://<username>.github.io/<repo-name>/`.

---

## Project structure

```
audiophile/
├── index.html          Home page (hero, categories, featured products)
├── category.html       Product listing for one category (?cat=headphones|speakers|earphones)
├── product.html         Single product detail (?slug=...)
├── cart.html             Full cart / checkout summary page
├── contact.html         Contact form + bonus API widget
├── css/
│   └── style.css        All styling: variables, layout, components, media queries
└── js/
    ├── app.js            Shared: fetch layer, cart state (localStorage), header/nav/cart events
    ├── home.js           Renders category cards on index.html from fetched data
    ├── category.js       Renders the product list for the selected category
    ├── product.js        Renders product detail, gallery, "in the box", related products
    └── contact.js        Form validation + a second independent fetch demo (quote API)
```

## How each requirement is met

| Requirement | Where |
|---|---|
| Minimum 3 HTML pages | 5 pages: `index.html`, `category.html`, `product.html`, `cart.html`, `contact.html` |
| Flexbox / Grid layout | Grid: `.category-grid`, `.product-info-grid`, `.gallery-grid`, `.related-grid`. Flexbox: header, `.feature-block`, `.product-row`, `.product-detail`, footer |
| Responsive design with `@media` | `css/style.css`, bottom section — tablet breakpoint at `991px`, mobile at `575px` |
| DOM manipulation + event handling | All `js/*.js` files — e.g. cart drawer open/close, hamburger menu, quantity buttons, dynamically built product cards |
| Fetch API / async-await from a server | `getProducts()` in `app.js` (product catalog), `loadRandomQuote()` in `contact.js` (second independent API) |
| Form with validation | `contact.html` + `contact.js` — name/email/message validated on blur and on submit, with visible error messages |
| Web Storage (LocalStorage) | Shopping cart in `app.js` (`getCart`/`saveCart`) — survives page reloads and navigation between pages |

## Data source

Product data is fetched at runtime from:
```
https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/public/data.json
```
This is the standard Frontend Mentor "Audiophile e-commerce website" challenge dataset (6 products across 3 categories: headphones, speakers, earphones). The original asset images referenced inside that JSON are relative paths (`./assets/...`) that aren't hosted at a public URL, so this project displays styled placeholder images (`placehold.co`) instead, with a fallback handler (`attachImageFallback`) in case any image URL fails to load. Swap in your own image hosting (e.g. Cloudinary) if you want the real product photos.

## Known limitations / things to mention in the exam

- No backend: the "Checkout" button on `cart.html` simulates an order (clears the cart, shows a toast) rather than submitting to a real payment processor.
- The contact form does not send an email; it validates and shows a success message locally.
- Product images are placeholders since the JSON dataset's image paths aren't publicly hosted; this is documented above so it isn't mistaken for a bug.
