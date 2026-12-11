# SiderAL® shop prototype

A working prototype of the new SiderAL® Iron Canada shop. It is built as a real Shopify theme (Online Store 2.0), so the prototype can grow into the live theme.

- `theme/` is the Shopify theme. This is what goes to the store.
- `preview/` is a small tool that shows the theme in a browser without a Shopify store. It is not part of the theme.

## See it on your computer

You need Node.js 20 or newer.

```bash
npm install
```

```bash
npm run serve
```

Then open http://localhost:4173 in a browser.

`npm run build` only writes the pages to `dist/`. `npm run check` runs Shopify's theme checker (it downloads the Shopify CLI the first time).

## Put it online (Vercel)

The repo is ready for Vercel. `vercel.json` tells Vercel to run `npm run build` and serve the `dist/` folder. No settings are needed in the Vercel dashboard.

The site sends a "noindex" header, so search engines do not list the prototype.

## What is built

| Page | Template | Status |
| --- | --- | --- |
| Home | `templates/index.json` | Built, desktop and mobile |
| Shop all | `templates/collection.json` | Built, desktop and mobile |
| Product | `templates/product.json` | Built, desktop and mobile. One template for all five products |
| Cart, plain page, 404 | `cart.json`, `page.json`, `404.json` | Basic and working, not designed yet |

Products, prices, pack shots and the logo are copied from the live shop (shop.sideraliron.ca).

## What is not built yet

- Pages: Science, Where to Buy, Professionals, Blog, Blog article, Gateway. The designs are in Figma.
- Cart drawer. Add to cart shows a short message and updates the cart count.
- Reviews section on the product page.
- Search, sticky header, sticky buy bar on phones, French.
- Templates Shopify also expects before launch: blog, article, search, list-collections, password, gift card.

## Copy that is still missing

Any text in `[square brackets]` is copy the client still has to supply. The theme highlights it in amber so it is easy to spot. Type the final text without brackets and the highlight goes away.

Health claims are never written by us. They stay as `[client-approved claim]` until Sigma sends approved wording.

## Setting up the store (for developers)

### 1. Menus

Create these menus in Shopify admin (Content > Menus). The handles must match.

| Handle | Used in |
| --- | --- |
| `main-menu` | Header. Second-level links show as a drop-down |
| `footer-shop`, `footer-learn`, `footer-support`, `footer-professionals` | Footer columns |
| `footer-legal` | Footer legal links |

### 2. Product metafields

Create these in Settings > Custom data > Products. Namespace is `custom`. All are optional: if one is empty, that part of the page is hidden.

| Key | Type | Example | Where it shows |
| --- | --- | --- | --- |
| `short_title` | Single line text | `Forte INT.` | Card title, product page title |
| `audience` | Single line text | `adults` or `children` | Filter buttons on Shop all |
| `accent` | Single line text | `folic` | Magenta ring on Folic cards. Leave empty for red |
| `card_tag` | Single line text | `3 boxes · save 5%` | Small tag on the card picture |
| `card_description` | Single line text | `One capsule a day.` | Card text |
| `facts` | List of single line text | `30 capsules`, `Vegan` | Small chips on the card |
| `price_note` | Single line text | `Price for two packages` | Under the price |
| `intro` | Multi-line text | | Product page, under the title |
| `highlights` | List of single line text | | Product page bullets |
| `pack_label` | Single line text | `1 box · 30 capsules` | "How many" buttons |
| `pack_sibling` | Product reference | the three-box product | Second "How many" button |
| `npn` | Single line text | `80134960` | Line under Add to cart |
| `stats` | JSON | see below | Four number tiles |
| `dosing` | JSON | see below | "How to take it" panel |

The values used in the prototype are in `preview/data/metafields.json`. Copy them from there.

One box and three boxes are separate products on the live shop. Link each pair with `pack_sibling`. A three-box product with no `stats` or `dosing` of its own shows the ones from its single box.

```json
"stats": [{ "value": "30 mg", "label": "elemental iron per capsule" }]
```

```json
"dosing": {
  "heading": "One capsule.\nOnce a day.",
  "steps": [{ "title": "Take one capsule", "text": "..." }],
  "contents_title": "What is in one capsule",
  "ingredients": [{ "name": "Vitamin C", "amount": "70 mg" }],
  "non_medicinal": "..."
}
```

### 3. Product pictures

The card and the product page use the first picture of each product. Put a pack shot with a transparent background first.

### 4. Theme settings

In the theme editor, under Theme settings: upload the logo, and set the links for the quiz page, the Where to buy page and the professionals site.

In the Hero video section on the home page: upload the video. Keep it short and silent (10 to 15 seconds, 1600 px wide, under 3 MB), with the person on the right so the text stays readable.

### 5. Apps and custom work

| Feature | Needs | Notes |
| --- | --- | --- |
| Subscribe and save | Appstle Subscriptions | The product page reads Shopify selling plans. Until a plan exists it shows a sample row (switch it off in the Product section settings). Test the price display with Appstle before launch |
| Quiz | An app such as Recommenda, or custom work | The home page only shows the first question as a teaser |
| Reviews | A reviews app | Star ratings appear by themselves when the app saves the standard `reviews.rating` metafield |
| Pharmacy finder | A store-locator app | Not built |
| Newsletter | Klaviyo (optional) | The form saves to Shopify Customers. Klaviyo can sync from there |
| Professional content behind a login | Custom work or an app | Not built |

## Things to check with the client

- Insignia LT font: a web licence is needed before launch.
- Hero video: the clip in the prototype is a free stock clip from Mixkit (clip 33173). It is a stand-in. Check the licence terms, or replace it with the client's own footage, before launch. Other options are in `preview/hero-clip-options.jpg`.
- Subscription saving: shown as `[0]%` until Sigma confirms the number.
- Gocce P: the live shop sells it only as two packages for $49.98. The live description also talks about Forte INT. by mistake.
- Folic: the single box lists vitamin D, the three-box listing does not. Confirm which is right.
- All health claims, the non-medicinal ingredient lists, and the child warning wording.

## How the preview works (short version)

`preview/build.mjs` renders the Liquid files with LiquidJS and writes plain HTML to `dist/`. It fakes the few Shopify-only things the theme uses (sections, forms, image and money filters, menus, products). Product data comes from `preview/data/`. `preview/shell.js` makes links and Add to cart work in the static pages. If the theme starts using a new Shopify tag or filter, the preview may need a matching stand-in in `build.mjs`.
