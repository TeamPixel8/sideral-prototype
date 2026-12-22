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
| Science | `templates/page.science.json` | Built, desktop and mobile |
| Where to buy | `templates/page.where-to-buy.json` | Built. The pharmacy finder is a sample layout, it needs an app (see Apps) |
| Professionals | `templates/page.professionals.json` | Built. Uses its own header and footer |
| Welcome (choose shop or professional) | `templates/page.gateway.json` | Built. No header or footer |
| Blog | `templates/blog.json` | Built. Category buttons are the blog's tags |
| Article | `templates/article.json` | Built. One template for every article |
| Cart, plain page, 404 | `cart.json`, `page.json`, `404.json` | Basic and working, not designed yet |

Products, prices, pack shots and the logo are copied from the live shop (shop.sideraliron.ca).

The blog in the preview is a sample: seven real article titles, placeholder text, no pictures. It says "17 articles" because that is the count on the current site.

### Page layouts

| Layout file | Used by | What is different |
| --- | --- | --- |
| `layout/theme.liquid` | All shop pages | Shop header and red footer |
| `layout/theme.professionals.liquid` | Professionals page | Professional menu, "Pro" label, no cart, black footer. Set in `sections/header-pro-group.json` and `footer-pro-group.json` |
| `layout/theme.bare.liquid` | Welcome page | No header, no footer |

A template picks its layout with `"layout": "theme.professionals"` at the top of its JSON file.

### Pages to create in Shopify admin

Create these pages (Online Store > Pages) and pick the template for each.

| Page handle | Template |
| --- | --- |
| `science` | `page.science` |
| `where-to-buy` | `page.where-to-buy` |
| `professionals` | `page.professionals` |
| `welcome` | `page.gateway` |

Create one blog with the handle `learn`.

## What is not built yet

- Professional pages past the home page: Clinical evidence, Use cases, Case studies, Pharmacy ordering.
- Other pages the menus point to: Iron deficiency 101, Quiz, FAQ, Contact, Subscribe & Save.
- Scroll animation on "One sucrosome, three stops". It is three still cards for now.
- Cart drawer. Add to cart shows a short message and updates the cart count.
- Reviews section on the product page.
- Search, sticky header, sticky buy bar on phones, French.
- Templates Shopify also expects before launch: search, list-collections, password, gift card.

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
| `pro-menu` | Header on the professional pages |
| `footer-pro-professionals`, `footer-pro-patients`, `footer-pro-company` | Footer columns on the professional pages |

A menu link can jump to a section of a page: add `#` and the section name, for example `/pages/professionals#clinical-evidence`. Each section has a "Section name for links" setting.

### 2. Product metafields

Create these in Settings > Custom data > Products. Namespace is `custom`. All are optional: if one is empty, that part of the page is hidden.

| Key | Type | Example | Where it shows |
| --- | --- | --- | --- |
| `short_title` | Single line text | `Forte INT.` | Card title, product page title |
| `audience` | Single line text | `adults` or `children` | Filter buttons on Shop all |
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

### 3. Article metafields

Create these in Settings > Custom data > Blog posts. Namespace is `custom`. All are optional.

| Key | Type | Where it shows |
| --- | --- | --- |
| `product` | Product reference | "Mentioned in this article" card after the text |
| `references` | List of single line text | Numbered references after the text |
| `reviewed` | True or false | "Medically reviewed" beside the date |

Writing an article: use Heading 2 for section headings (the "In this article" list is built from them) and Quote for a pull quote. For a "Key points" box, switch the editor to HTML and wrap the list like this:

```html
<div class="key-points"><h3>Key points</h3><ul><li>First point</li></ul></div>
```

The category of an article is its first tag. The author's role and the "About the author" box show when the article's author name matches the name in the Article section settings.

### 4. Product pictures

The card and the product page use the first picture of each product. Put a pack shot with a transparent background first.

### 5. Theme settings

In the theme editor, under Theme settings: upload the logo, and set the links for the quiz page, the Where to buy page and the professionals site.

In the Hero video section on the home page: upload the video. Keep it short and silent (10 to 15 seconds, 1600 px wide, under 3 MB), with the person on the right so the text stays readable.

### 6. Apps and custom work

| Feature | Needs | Notes |
| --- | --- | --- |
| Subscribe and save | Appstle Subscriptions | The product page reads Shopify selling plans. Until a plan exists it shows a sample row (switch it off in the Product section settings). Test the price display with Appstle before launch |
| Quiz | An app such as Recommenda, or custom work | The home page only shows the first question as a teaser |
| Reviews | A reviews app | Star ratings appear by themselves when the app saves the standard `reviews.rating` metafield |
| Pharmacy finder | A store-locator app | The Where to buy page shows a sample layout (search box, list, map). Add the app's block to the "Pharmacy finder" section and the sample disappears |
| Welcome page as the first page visitors see | Custom work | The page is built. Sending first-time visitors to it is not. "Remember my choice" saves in the browser only |
| Newsletter | Klaviyo (optional) | The form saves to Shopify Customers. Klaviyo can sync from there |
| Professional content behind a login | Custom work or an app | Not built |

## Things to check with the client

- Insignia LT font: a web licence is needed before launch.
- Hero video: the clip in the prototype is a free stock clip from Mixkit (clip 33173). It is a stand-in. Check the licence terms, or replace it with the client's own footage, before launch. Other options are in `preview/hero-clip-options.jpg`.
- Subscription saving: shown as `[0]%` until Sigma confirms the number.
- Gocce P: the live shop sells it only as two packages for $49.98. The live description also talks about Forte INT. by mistake.
- Folic: the single box lists vitamin D, the three-box listing does not. Confirm which is right.
- All health claims, the non-medicinal ingredient lists, and the child warning wording.
- Science and Professionals pages: every claim, the study and patent numbers, the references, the milestone dates.
- Professionals dosing table: check each line against the product licence.
- Where to buy: retailer names and logos, the pharmacy list, McKesson order numbers.
- Blog: article pictures, summaries, dates, and a short bio for Dr Rozario.
- "Request samples", "Book a meeting" and "Contact a rep" are marked Phase 2. They are labels, not links.

## Figma and the theme (one-to-one)

The Figma file has two pages that mirror this theme: **Website 1:1 – Desktop** (1440 wide) and **Website 1:1 – Mobile** (390 wide). Design changes are made there, then copied into the theme.

How to find the code for a Figma layer:

| In Figma | In the theme |
| --- | --- |
| Frame name, e.g. `Science · page.science.json` | The template in `theme/templates/` |
| First level of layers, e.g. `science-hero`, `footer` | The section file in `theme/sections/` with the same name |
| Layers inside a section, e.g. `card`, `hero__panel` | The CSS class with the same name in `theme/assets/base.css` |
| Layers named `link · …`, `text · …`, `group · …` | Plain HTML inside that section. The text after the dot is what the layer says |

Notes:

- Colours in Figma use the same hex values as `base.css`.
- Headings use Albert Sans SemiBold in Figma. On the site they use Insignia LT. Sizes and line breaks match.
- The home hero shows the video's still image.
- Layers are plain frames and text. No auto layout, styles, variables or components.

## How the preview works (short version)

`preview/build.mjs` renders the Liquid files with LiquidJS and writes plain HTML to `dist/`. It fakes the few Shopify-only things the theme uses (sections, forms, image and money filters, menus, products). Product data comes from `preview/data/`. `preview/shell.js` makes links and Add to cart work in the static pages. If the theme starts using a new Shopify tag or filter, the preview may need a matching stand-in in `build.mjs`.
