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
| FAQ | `templates/page.faq.json` | Built. The 18 questions and answers on the live shop today (the last one, who to contact, is the card at the bottom) |
| Contact | `templates/page.contact.json` | Built. Shopify's own contact form, with the shop's contact details |
| Quiz | `templates/page.quiz.json` | Built. Shows a sample question until the Recommenda app block is added (see Apps) |
| Subscribe & Save | `templates/page.subscribe.json` | Built. Needs the discount and the delivery options from Sigma |
| Iron deficiency 101 | `templates/page.learn.json` | Built. The text is the four "When it is used" pages on sideraliron.ca |
| Clinical evidence | `templates/page.clinical-evidence.json` | Built, professional layout. One page holds the studies, the areas of use, the case studies and the references. Studies and cases are placeholders |
| Ordering (professionals) | `templates/page.pharmacy-ordering.json` | Built, professional layout. Real order numbers and pharmacy list from sideraliron.ca, plus the wholesale card |
| Contact (professionals) | `templates/page.pro-contact.json` | Built, professional layout. Contact form that adds "Professional enquiry" to the email. Wholesale enquiries come here |
| About Sigma, About PharmaNutra | `templates/page.about.json` | Built, professional layout. One template, the text comes from the page |
| Any other page | `templates/page.json` | Built. Title and text in one column |
| Cart | `templates/cart.json` | Built. Item list, order summary, free shipping line |
| Search | `templates/search.json` | Built |
| Page not found | `templates/404.json` | Built. Message, search box, two buttons, three products |
| Collections list | `templates/list-collections.json` | Built |
| Password page | `templates/password.json` with `layout/password.liquid` | Built. Shown while the store is locked |
| Gift card | `templates/gift_card.liquid` | Built, plain. The shop does not sell gift cards today |
| Policies (privacy, terms, shipping, refund, cancellation, contact) | none: Shopify builds them | Styled. The text is written in Settings > Policies |

Products, prices, pack shots and the logo are copied from the live shop (shop.sideraliron.ca).

In the preview, the FAQ, policies, order numbers, pharmacy list and Iron deficiency 101 text are copied from the two current sites (shop.sideraliron.ca and sideraliron.ca). The cart and the search page show sample contents.

The blog in the preview is a sample: seven real article titles, placeholder text, no pictures. It says "17 articles" because that is the count on the current site.

### Page layouts

| Layout file | Used by | What is different |
| --- | --- | --- |
| `layout/theme.liquid` | All shop pages | Shop header and red footer |
| `layout/theme.professionals.liquid` | Professionals page, its three sub-pages (Clinical evidence, Ordering, Contact) and the two About pages | Professional menu, no cart, dark red footer. Set in `sections/header-pro-group.json` and `footer-pro-group.json` |
| `layout/theme.bare.liquid` | Welcome page | No header, no footer |
| `layout/password.liquid` | Password page | No header, no footer |

A template picks its layout with `"layout": "theme.professionals"` at the top of its JSON file.

### Pages to create in Shopify admin

Create these pages (Online Store > Pages) and pick the template for each.

| Page handle | Template |
| --- | --- |
| `science` | `page.science` |
| `where-to-buy` | `page.where-to-buy` |
| `professionals` | `page.professionals` |
| `welcome` | `page.gateway` |
| `faq` | `page.faq` |
| `contact` | `page.contact` |
| `quiz` | `page.quiz` |
| `subscribe-and-save` | `page.subscribe` |
| `iron-deficiency-101` | `page.learn` |
| `clinical-evidence` | `page.clinical-evidence` |
| `pharmacy-ordering` | `page.pharmacy-ordering` |
| `professional-contact` | `page.pro-contact` |
| `about-sigma` | `page.about` |
| `about-pharmanutra` | `page.about` |

Three pages take their text from the page itself (the text box in Shopify admin): `iron-deficiency-101`, `about-sigma` and `about-pharmanutra`. The preview's copy of that text is in `preview/data/pages/`. Paste it into the page in Shopify. On Iron deficiency 101, the four big headings need the ids `iron-deficiency`, `low-serum-iron`, `iron-absorption` and `low-hemoglobin` (HTML view of the editor) so the "Read more" links jump to them.

The live shop already has `contact`, `faq` and `quiz-4357`. Keep `contact` and `faq` and change their template. For the quiz, make a new page with the handle `quiz` and redirect `/pages/quiz-4357` to it (Online Store > Navigation > URL redirects).

All other text on these pages (FAQ answers, order numbers, pharmacy list) is typed in the theme editor, in the sections of each template.

Create one blog with the handle `learn`.

## What is not built yet

- Scroll animation on "One sucrosome, three stops". It is a still panel with three steps for now.
- Cart drawer. Add to cart shows a short message and updates the cart count.
- The full list of reviews on the product page. The "Customer stories" section is built and has a slot for a reviews app. See "Customer stories" below.
- Sticky header, sticky buy bar on phones, French.
- Customer account pages. The shop uses Shopify's own hosted account pages, which need no theme files.
- Moving the 17 blog posts from sideraliron.ca into the Shopify blog, and redirects from the old addresses.

## Customer stories (`sections/stories.liquid`)

On the home page and the product page. Heading: "In their words."

| Block | Shows | Limit |
| --- | --- | --- |
| Large quote | One or two sentences in big type, name, one line about the person, optional link to the full story | 1 |
| Video | Portrait video (4:5) with a round play button, name and one line under it. On phones the videos swipe sideways | 4 |
| Short quote | A few sentences under a thin line, name and one line about the person | 6 |
| App block | The reviews app's full list of reviews, at the bottom | - |

- The blocks always show in that order, whatever order they are added in.
- All the text in the preview is placeholder. There are no real reviews or videos yet.
- Use only real quotes and videos, with the person's written permission. Sigma approves each one, because a quote must not promise a result the product licence does not allow.
- Videos need captions burned into the picture. The player has no caption track.
- No stars on single quotes, no moving carousel, no capital-letter headlines. This is on purpose, to keep it from reading like an ad.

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
| `pro-menu` | Header on the professional pages. Four links: Overview, Clinical evidence, Ordering, Contact |
| `footer-pro-professionals`, `footer-pro-patients`, `footer-pro-company` | Footer columns on the professional pages |

A menu link can jump to a section of a page: add `#` and the section name, for example `/pages/professionals#clinical-evidence`. Each section has a "Section name for links" setting.

In `main-menu`, Shop and Science have second-level links. In the preview, Science holds "How Sucrosomial® iron works" and "Iron deficiency 101". These two are a suggestion and can be changed in the menu.

### The header (`sections/header.liquid`)

| Part | Desktop (1100px and up) | Phones and tablets |
| --- | --- | --- |
| Announcement bar | Shown | Shown |
| Top row | "Find a store" link on the left. For You / For Professionals text tabs on the right. The current tab is red with a thin line under it | Hidden. The two tabs are inside the menu |
| Main bar (white pill, 80px tall on desktop) | Logo, menu with drop-downs, Search, Account, Cart | Logo, Cart, round button with three lines. It opens the full-screen menu. The menu closes with a round button with a cross |

- The "Find a store" text, link and pin icon are settings on the Header section ("Top row").
- The two round buttons have no visible text. Their names for screen readers come from `general.menu` and `general.close` in `locales/en.default.json`.
- The professional pages use the same section. There the main bar has no Search, Account or Cart.

**Search.** On desktop, "Search" in the main bar opens a panel with a search box. On phones the search box is at the top of the menu. Both show suggestions while you type: products first (picture, name, pack size, price), then pages and articles, then a link to all results.

- The suggestions are `sections/predictive-search.liquid`. The script in `assets/theme.js` asks Shopify for that section and shows what comes back. It waits 250 ms after the last key and needs at least 2 letters.
- If the request fails, nothing shows and pressing Enter still opens the search page. Without JavaScript, "Search" is a plain link to the search page.
- Esc, the round close button and a click outside the panel all close it. Focus goes back to "Search".
- In the preview the suggestions are the real section, filtered in the browser. **On a real store this still has to be tested once**, because only Shopify can answer the request.

### 2. Product metafields

Create these in Settings > Custom data > Products. Namespace is `custom`. All are optional: if one is empty, that part of the page is hidden.

| Key | Type | Example | Where it shows |
| --- | --- | --- | --- |
| `short_title` | Single line text | `Forte INT.` | Card title, product page title |
| `audience` | Single line text | `adults` or `children` | Filter buttons on Shop all |
| `card_tag` | Single line text | `3 boxes · save 5%` | Small tag on the card picture |
| `card_description` | Single line text | `One capsule a day.` | Card text |
| `facts` | List of single line text | `30 capsules`, `Vegan` | One quiet line on the card, with a dot between each fact |
| `price_note` | Single line text | `Price for two packages` | Under the price |
| `intro` | Multi-line text | | Product page, under the title |
| `highlights` | List of single line text | | Product page bullets |
| `pack_label` | Single line text | `1 box · 30 capsules` | "How many" buttons |
| `pack_sibling` | Product reference | the three-box product | Second "How many" button |
| `npn` | Single line text | `80134960` | Line under Add to cart |
| `leaflet` | File | the patient leaflet PDF | "Download the leaflet (PDF)" link under Add to cart |
| `prescribing_info` | File | the prescribing information PDF | "Prescribing information (PDF)" link. Gocce P only today |
| `stats` | JSON | see below | Four number tiles |
| `dosing` | JSON | see below | "How to take it" panel |

The values used in the prototype are in `preview/data/metafields.json`. Copy them from there.

One box and three boxes are separate products on the live shop. Link each pair with `pack_sibling`. A three-box product with no `stats`, `dosing`, `leaflet` or `prescribing_info` of its own shows the ones from its single box.

**The PDFs.** Today the three leaflets are on sideraliron.ca and the Gocce P prescribing information is at `sideraliron.ca/files/`. The preview links to them there. Before that site is switched off, upload the four files in Shopify admin (Content > Files) and pick them in the metafields.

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

Under Theme settings > Social: the Instagram, LinkedIn, YouTube and Facebook links. They show in the footer ("Follow SiderAL®") and are given to Google. An empty link does not show. The three links on the live shop are already filled in.

In the Hero video section on the home page: upload the video. Keep it short and silent (10 to 15 seconds, 1600 px wide, under 3 MB), with the person on the right so the text stays readable.

### 6. Things Shopify writes for us

| What | Where | Note |
| --- | --- | --- |
| Quick-buy button (Shop Pay, or "Buy it now") | Product page, under Add to cart | `{{ form \| payment_button }}`. Switch it off in the Product section settings. The preview shows a plain "Buy it now" stand-in |
| Shop Pay Installments line | Product page, under the buttons | `{{ form \| payment_terms }}`. Shopify shows it only when Installments is on for the store. The preview shows a yellow placeholder |
| Quick checkout buttons | Cart, under Update cart | `content_for_additional_checkout_buttons`. Switch off in the Cart section settings |
| Link-preview tags and shop details for Google | Every page, in `snippets/meta-tags.liquid` | Title, text and picture for shared links. The picture is the product or article picture. For other pages set one in Online Store > Preferences > Social sharing image |
| Product and article details for Google | Product and article pages | `structured_data` filter: name, price, availability |

The shape and height of Shopify's buttons are set at the end of `assets/base.css` ("Quick-buy buttons"). Their colours are Shopify's.

### 7. Apps and custom work

| Feature | Needs | Notes |
| --- | --- | --- |
| Subscribe and save | Appstle Subscriptions | The product page reads Shopify selling plans. Until a plan exists it shows a sample row (switch it off in the Product section settings). Test the price display with Appstle before launch |
| Quiz | Recommenda Quiz Builder (already installed on the live shop) | The Quiz page has a slot for the app. In the theme editor open the Quiz page, pick the "Quiz" section, Add block > Apps > Recommenda, and choose the quiz. The sample question then disappears. The home page shows the first question as a teaser that links to the Quiz page |
| Reviews | A reviews app | Star ratings appear by themselves when the app saves the standard `reviews.rating` metafield. The app's list of reviews goes in the "Customer stories" section: Add block > Apps. The live shop has no reviews app today |
| Pharmacy finder | A store-locator app | The Where to buy page shows a sample layout (search box, list, map). Add the app's block to the "Pharmacy finder" section and the sample disappears |
| Welcome page as the first page visitors see | Custom work | The page is built. Sending first-time visitors to it is not. "Remember my choice" saves in the browser only |
| Newsletter | Klaviyo (already installed on the live shop) | The form saves to Shopify Customers. Klaviyo can sync from there. Switch on Klaviyo's app embed in the theme editor |
| Contact forms (shop and professional) | Nothing | Shopify's own contact form. Messages go to the store's sender email |
| Analytics | Google tags (already on the live shop) | Add them again through the Google & YouTube app or Customer events, not in theme code |
| Professional content behind a login | Custom work or an app | Not built |

## Small labels above headings

There are none. The small "eyebrow" label (a pill with a dot, or small capitals above a heading) was removed from every section, together with its setting, and the dot was removed from the announcement bar. Do not add it back: let the heading carry the section.

Small text that is still there, because it does a job:

- Jump links at the top of the Science page (they scroll to a section).
- The category tag on articles ("Guides") and the tag on a product card.
- Field labels (How many, How often), table labels (NPN, Directions), footer column titles and the small headings inside an article (In this article, Share, About the author).

## Movement (animations)

All movement is in two places: the "MOTION" block at the end of `assets/base.css`, and "Movement on scroll" in `assets/theme.js`. No library.

| What moves | How | Where |
|---|---|---|
| Phone menu | The cream sheet slides down from the top. The links fade in one after the other. The three lines of the button turn into a cross. Closing runs it backwards, faster | `base.css` "Phone menu", `theme.js` `openMenu` |
| Top of each page | Heading, text and buttons rise in one after the other when the page loads. The hero photo settles in | CSS only |
| Blocks further down | Cards, headings, tiles and rows fade up when they scroll into view. Blocks side by side come in one after the other | `theme.js` adds `data-reveal`, then `.is-in`, then removes both |
| Ring pattern | Fades in, then turns very slowly (one turn in four minutes) | CSS only |
| "How it works" steps | The thin line between the icons draws itself | CSS only |
| Numbers | Short whole numbers ("150+", "14") count up once. Years do not | `theme.js` `countUp` |
| Buttons, links, cards | Arrows nudge right on hover, buttons press in, product cards lift and the pack grows a little, small icons tilt | CSS only |
| Questions (FAQ) | Open and close smoothly in browsers that support it (Chrome, Edge). In others they open at once | CSS only |
| Page to page | A soft cross-fade in browsers that support it (Chrome, Edge, Safari 18.2+) | CSS only (`@view-transition`) |

Good to know:

- The phone menu's top row is a copy of the header pill (same place, same size, same padding, Cart link included). `theme.js` reads where the header is on screen and passes it to the menu as `--menu-y`. This is why the logo and the button do not move when the menu opens. If the header's size or padding changes, change `.menu__top` to match. The space around both comes from one value, `--header-pad`.
- Nothing is hidden without JavaScript. Blocks that are already on screen when the page opens are never hidden, so nothing flashes.
- With "reduce motion" turned on in the visitor's device, all of this is off.
- To capture pages without movement (screenshots, Figma), add `?motion=off` to the address.
- To add a new block type to the scroll movement, add its class to the `REVEAL` list in `theme.js`. To keep a block out of it, give it the attribute `data-no-reveal`.
- The 3D sucrosome and the travelling dot on "Two routes" have their own movement and are left alone.

## 3D sucrosome (Science page)

The "Four layers, one job." panel shows one sucrosome in 3D. This is custom code, not a Shopify feature.

- What people can do: drag the ball to turn it, and pick a layer in the list or on the ball. The layers outside the picked one fade, and a label points at it.
- Files: `sections/science-layers.liquid` (markup), `assets/sucrosome-3d.js` (the 3D drawing, built file), `src/sucrosome-3d.js` (its source), a short loader in `assets/theme.js`, styles under "Sucrosome drawing and its layers" in `assets/base.css`.
- To change the 3D drawing: edit `src/sucrosome-3d.js`, then run `npm run build:3d`. Do not edit `assets/sucrosome-3d.js` by hand. Colours, layer sizes and the resting angle are at the top of the source file.
- It uses the three.js library, bundled into the file. Size: about 560 KB (about 145 KB when the server compresses it). It loads only on this section, and only when the section comes near the screen.
- Layer blocks must be in this order: outer shell first, iron core last. The ball always has four layers.
- Fallbacks: with no WebGL or no JavaScript the flat drawing shows and the list is still readable. With "reduce motion" switched on in the device settings, the ball does not move by itself.
- The canvas is hidden from screen readers. The list of buttons holds the same information.
- Client check: the look of each layer (colours, thickness, beads) is an illustration. PharmaNutra or Sigma should confirm it is a fair picture of the sucrosome.
- The sucrosome picture is used once on the Science page. The top panel uses a photo instead.

## Photos and graphics

Rule: real photos first, graphics rarely.

- The ring pattern is used in two places only: the top right corner of the coloured title panel at the top of a page (`snippets/halo.liquid`), and the corner of the "How Sucrosomial® iron works." panel on the Professionals page (its own checkbox on that section). One switch turns it off for the whole site: Theme settings > Brand > "Show the ring pattern in page title panels".
- Title panels have no photos. Photos go in "Photo with text" bands lower on the page.
- The sucrosome is shown once on the Science page, as the 3D model in "Four layers, one job." (see "3D sucrosome" above). The flat line drawing is only its fallback, and is also on the professionals page when no photo is set.
- Photo slots. Each one is a "Photo" setting in the theme editor:

| Where | Section | Photo in the preview |
| --- | --- | --- |
| Home, "The iron is on the inside." | `sections/science-teaser.liquid` | A capsule being opened |
| Product page, "Researched since 2003." | `sections/photo-text.liquid` (new, "Photo with text") | Lab bench with a SiderAL® box |
| Welcome page, professionals card | `sections/gateway.liquid` | Pipette in the lab. A dark fade sits under the white text |
| Professionals page, "How Sucrosomial® iron works." | `sections/how-it-works.liquid` | None by default (optional; a photo makes the section taller) |
| Professionals page, top panel | `sections/pro-hero.liquid` | Hands opening a capsule (also used on the home page; needs its own photo) |
| Science, top panel | `sections/science-hero.liquid` | Lab bench with a SiderAL® box (same photo as the product page) |
| Home, "Once a day." | `sections/photo-text.liquid` | Stock: woman reading in a kitchen |
| Shop all, "Delivered across Canada." (under the products) | `sections/photo-text.liquid` | Stock: parcel at a front door |
| Subscribe & Save, "One less thing to remember." | `sections/photo-text.liquid` | Stock: two friends walking |

- The three stock photos are placeholders from Burst, Shopify's free stock library. File names start with `stock-` in `preview/media/`. Before launch, replace them with Sigma's own photos or check the Burst licence for each one. The people in them are models, not customers: do not put them next to reviews or claims.
- "Photo with text" can be added to any page in the theme editor. Use it when a page needs a photo.
- The three lab photos come from the current sideraliron.ca site. In the preview they are in `preview/media/`. On the store: upload them in Content > Files, then pick them in each section.
- Photos are cropped to fill their tile. To choose which part stays in view, set the focal point on the photo in Content > Files. The theme reads it.
- "One sucrosome, three stops" on the Science page: the shared "How it works" panel in red (see below). The icons come from `snippets/icon-body.liquid`: stomach, intestine, drop of blood, red blood cell, capsule. The icon is picked per step in the theme editor.
- `sections/science-pathway.liquid` ("Two routes", a comparison table) is no longer on the Science page. It repeated the three stops shown right below it and every cell was waiting for approved wording. The section is still in the theme and can be added back in the editor once Sigma supplies the wording.
- Still needed: real photos of people from Sigma, to replace the stock placeholders.
- Icons: two small sets of line icons, used sparingly. `snippets/icon-service.liquid` (truck, arrows, cross, box, pin, check) for the three service messages under the home product cards, and for a where-to-buy tile that has no logo ("Find a pharmacy"). `snippets/icon-social.liquid` for the footer social links. Each is picked from a drop-down in the theme editor; a retailer logo, once uploaded, replaces the icon in its tile.
- Retailer logos: `preview/media/logo-shoppers-drug-mart.png` (from Wikimedia Commons) and `preview/media/logo-origins-pharmacy.png` (from originspharmacy.ca) are in the home "Where to buy" tiles. Sigma must confirm it may use both logos, and should send official files, before launch. In Shopify, upload each logo in the tile's "Logo" setting.
- Phone menu: one link per line. A sub-link that points to a product shows the product photo (Shopify gives the product in `link.object`). No setup needed: add product links to the menu in Navigation.

## Things to check with the client

- Insignia LT font: a web licence is needed before launch.
- Lab photos (capsule, lab bench, pipette): taken from sideraliron.ca. Confirm Sigma or PharmaNutra owns them and they may be used on the new site.
- Hero video: the clip in the prototype is a free stock clip from Mixkit (clip 33173). It is a stand-in. Check the licence terms, or replace it with the client's own footage, before launch. Other options are in `preview/hero-clip-options.jpg`.
- Subscription saving: shown as `[0]%` until Sigma confirms the number.
- Gocce P: the live shop sells it only as two packages for $49.98. The live description also talks about Forte INT. by mistake.
- Folic: the single box lists vitamin D, the three-box listing does not. Confirm which is right.
- All health claims, the non-medicinal ingredient lists, and the child warning wording.
- Science and Professionals pages: every claim, the study and patent numbers, the references, the milestone dates.
- Professionals home page, product cards: the form, amount per serving, directions, NPN and McKesson number are typed by hand in each card. Check each line against the product licence. The picture, the PDF links and the shop link come from the product picked in the card.
- Where to buy and Pharmacy ordering: retailer names and logos. The pharmacy list and the McKesson, LPG and Shoppers Drug Mart numbers are copied from sideraliron.ca: confirm they are current. Three pharmacies have no phone number, and Gocce P has no Shoppers article number.
- Address: the shop says postal code L1N 1Y6, sideraliron.ca says L1N 6A6. The footer uses the shop's. Confirm which is right.
- Email: the shop uses customerservice@sigma-lifesciences.com (and .ca in two FAQ answers), sideraliron.ca uses contact@sigma-lifesciences.com. The theme uses customerservice@…com everywhere. Confirm.
- FAQ: the answers are the live shop's own words. One says SiderAL® "is proven safe during the pregnancy or breastfeeding period". Sigma should confirm that wording is approved. One answer ("Do I need a prescription") was shortened: the order numbers it listed now sit on the Pharmacy ordering page.
- Subscriptions: the Appstle app is installed but no product has a subscription plan today. The Subscribe & Save page and the "Subscribe" row on the product page should stay hidden until plans exist.
- Shipping: the FAQ says the fee is "calculated at checkout", the shipping policy gives fixed prices ($9.99 GTA, $14.99 elsewhere). Make them agree.
- Clinical evidence, Ordering (wholesale card) and About pages: the layouts are ready, most of the text is still to come from Sigma.
- The professional side has four pages: Overview, Clinical evidence, Ordering, Contact. Use cases and Case studies are now parts of Clinical evidence (`#use-cases`, `#case-studies`). Wholesale is a card on Ordering (`#wholesale`) that leads to the professional Contact page. The footer on these pages uses "Heading size: Small".
- Blog: article pictures, summaries, dates, and a short bio for Dr Rozario.
- Professionals home page, "How Sucrosomial® iron works.": a dark red panel with the ring pattern in the top right corner (a checkbox on the section) and three steps side by side, each with an icon (`snippets/icon-body.liquid`) and a numbered reference list. A step can carry a reference number; it links to that line in the list. The wording is taken from the current site (sideraliron.ca, Sucrosomial® Technology pages), shortened but not reworded. Sigma must still approve it for the new site.
- "How it works" is one shared section (`sections/how-it-works.liquid`), used on both sides with the same three steps, icons, wording and references: the Science page (red, "One sucrosome, three stops.") and the Professionals home page (dark red). If the wording changes, change it in both templates (`page.science.json` and `page.professionals.json`). The home page teaser ("The iron is on the inside.") uses the same first sentence. The older card version (`sections/scroll-story.liquid`) is still in the theme but no page uses it.
- Professional footer, "For patients" column: includes a link to Iron deficiency 101. On Shopify this is the menu `footer-pro-patients` (Online Store > Navigation).
- Colour of the professional side: dark red (`--wine`) for the top panels, the "How it works" panel, the contact band and the footer. It was black before. The colour is a setting on each of those sections, so it can be changed in the theme editor.
- Professionals home page, top panel: an optional photo. With a photo, the three jump links sit in one row under the text and photo on desktop.
- Professionals home page, resource cards: each card can have a small icon (`snippets/icon-service.liquid`).
- Where the numbers come from: "150+ clinical studies" and "14 patents" are from pharmanutra-us.com. "2010, Sucrosomial® Technology introduced" and "2016, Readers Ingredient of the Year" are from sideraliron.ca. The three study references are cited on sideraliron.ca. The dates 2003 (research begins) and 2005 (launch in Italy) were not found on either site and are tagged to confirm.
- Professionals home page: the order is top panel with three jump links, product cards, clinical evidence, how it works, ordering and resources. "Request samples", "Book a meeting" and "Contact a rep" were removed until they exist; the black band now gives the medical email address and a contact button.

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
- 26 page types are in Figma, each at 1440 and 390 wide. The first nine: Home, Shop all, Product, Science, Where to buy, Professionals, Welcome, Blog, Article. Added after: FAQ, Contact, Quiz, Subscribe & Save, Iron deficiency 101, Clinical evidence, Use cases, Case studies, Pharmacy ordering, Wholesale, About, Cart, Search, Page not found, Collections list, Password, Policy. The professional side was later cut to four pages, so Use cases, Case studies and Wholesale have no frame any more. The frames Professionals, Clinical evidence, Ordering (professionals), Contact (professionals) and About were remade to match.
- One frame stands for each template. "About" covers both About pages and "Policy" covers all the policy pages. The gift card page is not in Figma.
- The product card changed after the Figma frames were made. It is now one white card: the photo sits in a pink 4:3 tile, and the facts are one line of text instead of pills. Frames with product cards still show the old card.
- The ring pattern was removed and photos were added after the Figma frames were made. Title panels in Figma match the site (rings in the corner). Other parts of the frames still show rings that the site no longer has, and no frame shows the new photos (Home, Shop all, Product, Science, Welcome, Subscribe & Save, Professionals). The phone menu also changed and has no frame yet.
- The header changed after the Figma frames were made (top row with text tabs, taller main bar, round menu button on phones). The desktop Home frame has the designer's own draft of it. All other frames still show the old header.
- The first nine frames were made before the footer details and the Where to buy pharmacy list changed. In those nine, the footer address, email and legal links, and the pharmacy list, are older than the site. The theme is correct.
- Long text pages can be a few pixels taller in Figma than in the browser, because Figma rounds line heights to whole pixels.

## How the preview works (short version)

`preview/build.mjs` renders the Liquid files with LiquidJS and writes plain HTML to `dist/`. It fakes the few Shopify-only things the theme uses (sections, forms, image and money filters, menus, products). Product data comes from `preview/data/`. `preview/shell.js` makes links and Add to cart work in the static pages. If the theme starts using a new Shopify tag or filter, the preview may need a matching stand-in in `build.mjs`.
