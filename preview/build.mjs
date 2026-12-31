/* Local preview builder.
   Renders the Shopify theme in /theme to static HTML in /dist, without a Shopify store.
   It uses LiquidJS plus small stand-ins for the Shopify-only tags, filters and objects the theme uses.
   The data comes from /preview/data (real products copied from the live shop, plus proposed metafields).

   This is a preview tool only. Nothing in /preview is part of the theme.
   Run:  npm run build   (or: npm run serve) */

import { Liquid, Value } from 'liquidjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THEME = path.join(ROOT, 'theme');
const PREVIEW = path.join(ROOT, 'preview');
const DIST = path.join(ROOT, 'dist');
const read = (p) => fs.readFileSync(p, 'utf8');
const readJson = (p) => JSON.parse(read(p).replace(/^\s*\/\*[\s\S]*?\*\//, ''));

/* ------------------------------------------------------------------ data */
const live = readJson(path.join(PREVIEW, 'data/products.live.json')).products;
const store = readJson(path.join(PREVIEW, 'data/store.json'));
const metafields = readJson(path.join(PREVIEW, 'data/metafields.json'));

const mediaFiles = new Set(fs.readdirSync(path.join(PREVIEW, 'media/products')));
const localImage = (src) => {
  const base = path.basename(src.split('?')[0]).replace(/\.\w+$/, '');
  return mediaFiles.has(base + '.webp') ? 'media/products/' + base + '.webp' : null; // no local copy: left out of the preview
};
const cents = (s) => Math.round(parseFloat(s) * 100);
const wrapMetafields = (obj = {}) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, { value: v }]));

const products = {};
for (const p of live) {
  const mf = metafields[p.handle] || {};
  let images = p.images.map((i) => ({ src: localImage(i.src), width: i.width, height: i.height, alt: p.title, aspect_ratio: i.width / i.height })).filter((i) => i.src);
  // Preview only: show the pack-with-contents shot first, as the design does. On the store, reorder the product media instead.
  if (mf._first_image) images.sort((a, b) => (b.src.includes(mf._first_image) ? 1 : 0) - (a.src.includes(mf._first_image) ? 1 : 0));
  images = images.filter((i) => !(mf._hide_images || []).some((h) => i.src.includes(h)));
  const variants = p.variants.map((v) => ({ id: v.id, title: v.title, price: cents(v.price), available: v.available }));
  const custom = Object.fromEntries(Object.entries(mf).filter(([k]) => !k.startsWith('_')));
  products[p.handle] = {
    id: p.id, title: p.title, handle: p.handle, url: '/products/' + p.handle, vendor: p.vendor, type: p.product_type,
    description: p.body_html, content: p.body_html, tags: p.tags,
    price: variants[0].price, price_min: variants[0].price, available: variants.some((v) => v.available),
    featured_image: images[0], images, variants, selected_or_first_available_variant: variants[0],
    selling_plan_groups: [],
    metafields: { custom: wrapMetafields(custom), reviews: {} },
  };
}
// Product-reference metafields hold handles in the data file. Swap them for the product objects.
for (const p of Object.values(products)) {
  const c = p.metafields.custom;
  if (c.pack_sibling) c.pack_sibling = { value: products[c.pack_sibling.value] };
  if (c.related) c.related = { value: c.related.value.map((h) => products[h]).filter(Boolean) };
}
const ordered = store.collection_order.map((h) => products[h]);
// Menu links that point to a product carry the product itself, as on Shopify (link.type and link.object)
for (const menu of Object.values(store.menus)) for (const top of menu.links || []) for (const l of [top, ...(top.links || [])]) {
  const m = /^\/products\/(.+)$/.exec(decodeURI(l.url || ''));
  if (m && products[m[1]]) { l.type = 'product_link'; l.object = products[m[1]]; }
}
const collectionAll = { title: 'Shop all', handle: 'all', url: '/collections/all', description: '', products: ordered, products_count: ordered.length, all_products_count: ordered.length };
const collections = { all: collectionAll, 'full-selection': collectionAll };

// store.media[file] = [width, height, focal point]. The focal point stands in for the one set on the photo in Shopify Files
const imageObject = (file) => (file ? { src: 'media/' + file, width: store.media[file]?.[0], height: store.media[file]?.[1], alt: '', presentation: { focal_point: store.media[file]?.[2] || null } } : null);
const videoObject = (v) => (v ? { sources: [{ url: 'media/' + v.file, mime_type: 'video/mp4', format: 'mp4' }], preview_image: imageObject(v.poster), aspect_ratio: 16 / 9 } : null);

/* Theme settings: defaults from settings_schema.json, values from settings_data.json */
function themeSettings() {
  const defs = readJson(path.join(THEME, 'config/settings_schema.json')).flatMap((g) => g.settings || []);
  const values = readJson(path.join(THEME, 'config/settings_data.json')).current;
  return resolveSettings(defs, { ...values, ...(store.preview_settings.theme || {}) });
}

/* Blog and articles: sample data from store.json. The article text is the same placeholder for every article. */
const blog = { id: 1, title: store.blog.title, handle: store.blog.handle, url: '/blogs/' + store.blog.handle, all_tags: store.blog.all_tags, articles_count: store.blog.articles_count, articles: [] };
blog.articles = store.blog.articles.map((a, i) => ({
  id: i + 1, handle: a.handle, title: a.title, url: blog.url + '/' + a.handle, tags: a.tags, author: a.author, image: null,
  published_at: a.published_at, updated_at: a.published_at, excerpt: a.excerpt, content: store.blog.sample_body,
  metafields: { custom: wrapMetafields({ ...a.metafields, product: products[a.metafields.product] }) },
}));

/* Page text, sample cart and sample search results (preview only) */
function pageText(file) { return file ? read(path.join(PREVIEW, 'data/pages', file)) : ''; }
const cartItem = (p, quantity) => ({ product: p, title: p.title, url: p.url, image: p.featured_image, quantity, final_price: p.price, final_line_price: p.price * quantity, url_to_remove: '/cart/change?line=1&quantity=0', selling_plan_allocation: null });
const sampleCart = { items: [cartItem(ordered[0], 2), cartItem(ordered[1], 1)] };
sampleCart.item_count = sampleCart.items.reduce((n, i) => n + i.quantity, 0);
sampleCart.total_price = sampleCart.items.reduce((n, i) => n + i.final_line_price, 0);
const folic = ordered.filter((p) => /folic/i.test(p.title)).map((p) => ({ ...p, object_type: 'product' }));
const sampleSearch = { performed: true, terms: 'folic', results: [...folic, { object_type: 'page', title: 'FAQ', url: '/pages/faq' }, { object_type: 'article', title: blog.articles[0].title, url: blog.articles[0].url }] };
sampleSearch.results_count = sampleSearch.results.length;

/* -------------------------------------------------------------- routing */
/* template: the file name in theme/templates without ".json" (for example "page.science") */
const pages = [
  { file: 'index.html', hash: 'home', template: 'index', route: '/', title: 'SiderAL® Iron Canada' },
  { file: 'collection.html', hash: 'shop-all', template: 'collection', route: '/collections/all', title: 'Shop all', scope: { collection: collectionAll } },
  ...ordered.map((p) => ({ file: 'product-' + store.product_slugs[p.handle] + '.html', hash: store.product_slugs[p.handle], template: 'product', route: p.url, title: p.title, scope: { product: p } })),
  // Page text (what is typed in Shopify admin > Pages) comes from /preview/data/pages when the page has a "content" file.
  ...store.pages.map((p) => ({ file: p.file, hash: p.hash, template: 'page.' + p.suffix, route: '/pages/' + p.handle, title: p.title, scope: { page: { title: p.title, handle: p.handle, url: '/pages/' + p.handle, content: pageText(p.content) } } })),
  { file: 'blog.html', hash: 'blog', template: 'blog', route: blog.url, title: blog.title, scope: { blog } },
  ...blog.articles.map((a) => ({ file: 'article-' + a.handle + '.html', hash: 'article-' + a.handle, template: 'article', route: a.url, title: a.title, scope: { blog, article: a } })),
  // Policies: Shopify builds these pages itself from Settings > Policies, inside the theme layout. The text is copied from the live shop.
  ...store.policies.map((p) => ({ file: 'policy-' + p.handle + '.html', hash: 'policy-' + p.handle, template: 'policy', route: '/policies/' + p.handle, title: p.title,
    html: `<div class="shopify-policy__container"><div class="shopify-policy__title"><h1>${p.title}</h1></div><div class="shopify-policy__body"><div class="rte">${pageText('policy-' + p.handle + '.html')}</div></div></div>` })),
  { file: 'cart.html', hash: 'cart', template: 'cart', route: '/cart', title: 'Your cart', scope: { cart: sampleCart } },
  { file: 'search.html', hash: 'search', template: 'search', route: '/search', title: 'Search', scope: { search: sampleSearch } },
  { file: 'collections.html', hash: 'collections', template: 'list-collections', route: '/collections', title: 'Collections', scope: { collections: Object.assign([collectionAll], collections) } },
  { file: '404.html', hash: 'not-found', template: '404', route: '/404', title: 'Page not found' },
  { file: 'password.html', hash: 'password', template: 'password', route: '/password', title: 'Opening soon' },
];
const routeMap = Object.fromEntries(pages.map((p) => [p.route, p.file]));
routeMap['/collections/full-selection'] = 'collection.html';

/* --------------------------------------------------------------- engine */
const engine = new Liquid({ root: [path.join(THEME, 'snippets')], partials: [path.join(THEME, 'snippets')], extname: '.liquid', cache: false, strictFilters: true });
const kw = (args) => Object.fromEntries(args.filter(Array.isArray));

const locale = readJson(path.join(THEME, 'locales/en.default.json'));
engine.registerFilter('t', (key, ...args) => {
  let text = String(key).split('.').reduce((o, k) => (o == null ? o : o[k]), locale);
  if (typeof text !== 'string') throw new Error('Missing translation: ' + key);
  for (const [k, v] of args.filter(Array.isArray)) text = text.replace(new RegExp('{{\\s*' + k + '\\s*}}', 'g'), v);
  return text;
});
engine.registerFilter('default_errors', () => '');
const handleize = (v) => String(v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
engine.registerFilter('handleize', handleize);
engine.registerFilter('handle', handleize);
engine.registerFilter('preload_tag', (url, ...args) => { const o = kw(args); return `<link rel="preload" href="${url}" as="${o.as || ''}"${o.type ? ` type="${o.type}"` : ''}${o.crossorigin ? ' crossorigin' : ''}>`; });
engine.registerFilter('default_pagination', () => '');
engine.registerFilter('format_code', (v) => String(v ?? '').replace(/(.{4})(?=.)/g, '$1 '));
engine.registerFilter('asset_url', (v) => 'assets/' + v);
engine.registerFilter('stylesheet_tag', (v) => `<link rel="stylesheet" href="${v}">`);
engine.registerFilter('script_tag', (v) => `<script src="${v}"></script>`);
engine.registerFilter('image_url', (img) => (!img ? '' : typeof img === 'string' ? img : img.src || img.featured_image?.src || ''));
engine.registerFilter('money', (c) => '$' + (Number(c || 0) / 100).toFixed(2));
engine.registerFilter('money_without_currency', (c) => (Number(c || 0) / 100).toFixed(2));
// Shopify writes these itself on a real store. The preview shows a plain stand-in.
engine.registerFilter('payment_button', () => '<div class="shopify-payment-button"><button type="button" class="shopify-payment-button__button shopify-payment-button__button--unbranded" data-sample-express>Buy it now</button></div>');
engine.registerFilter('payment_terms', () => '<mark class="todo">[Shop Pay Installments line. Shopify writes it.]</mark>');
engine.registerFilter('structured_data', (o) => JSON.stringify(o && o.price != null
  ? { '@context': 'http://schema.org/', '@type': 'Product', name: o.title, url: store.shop.url + o.url, offers: { '@type': 'Offer', price: (o.price / 100).toFixed(2), priceCurrency: store.shop.currency } }
  : { '@context': 'http://schema.org/', '@type': 'Article', headline: o && o.title }));
engine.registerFilter('video_tag', (video, ...args) => {
  if (!video) return '';
  const o = kw(args);
  const flags = ['autoplay', 'loop', 'muted', 'controls', 'playsinline'].filter((k) => o[k]).map((k) => (k === 'playsinline' ? 'playsinline' : k)).join(' ');
  return `<video ${flags} preload="metadata" poster="${video.preview_image?.src || ''}">${video.sources.map((s) => `<source src="${s.url}" type="${s.mime_type}">`).join('')}</video>`;
});

// {% paginate x by n %} ... {% endpaginate %}: the preview shows everything on one page
engine.registerTag('paginate', {
  parse(token, remain) {
    [this.expr, , this.by] = token.args.trim().split(/\s+/);
    this.templates = [];
    const stream = this.liquid.parser.parseStream(remain)
      .on('tag:endpaginate', () => stream.stop())
      .on('template', (tpl) => this.templates.push(tpl))
      .on('end', () => { throw new Error('paginate tag was not closed'); });
    stream.start();
  },
  * render(ctx, emitter) {
    // Gives the theme a "paginate" object. The page count comes from the real total where the data has one (blog.articles_count).
    const list = (yield new Value(this.expr, this.liquid).value(ctx, false)) || [];
    const total = this.expr === 'blog.articles' ? blog.articles_count : list.length;
    const count = Math.max(1, Math.ceil(total / Number(this.by)));
    const parts = Array.from({ length: count }, (_, i) => ({ title: i + 1, url: '?page=' + (i + 1), is_link: i > 0 }));
    ctx.push({ paginate: { pages: count, current_page: 1, items: total, page_size: Number(this.by), parts, previous: null, next: count > 1 ? { title: 'Next', url: '?page=2', is_link: true } : null } });
    yield this.liquid.renderer.renderTemplates(this.templates, ctx, emitter);
    ctx.pop();
  },
});
// {% sections 'header-group' %}
engine.registerTag('sections', {
  parse(token) { this.group = token.args.replace(/['"\s]/g, ''); },
  * render(ctx, emitter) { emitter.write(yield renderGroup(this.group)); },
});
// {% form 'product', product, class: 'x' %} ... {% endform %}
engine.registerTag('form', {
  parse(token, remain) {
    this.args = token.args;
    this.templates = [];
    const stream = this.liquid.parser.parseStream(remain)
      .on('tag:endform', () => stream.stop())
      .on('template', (tpl) => this.templates.push(tpl))
      .on('end', () => { throw new Error('form tag was not closed'); });
    stream.start();
  },
  * render(ctx, emitter) {
    const type = (this.args.match(/^\s*['"]([\w-]+)['"]/) || [])[1];
    let attrs = '';
    for (const m of this.args.matchAll(/([\w-]+):\s*('[^']*'|"[^"]*"|[\w.[\]]+)/g)) {
      const v = yield new Value(m[2], this.liquid).value(ctx, false);
      attrs += ` ${m[1]}="${v ?? ''}"`;
    }
    const action = { product: '/cart/add', cart: '/cart', customer: '/contact#contact_form', contact: '/contact#contact_form', storefront_password: '/password', localization: '/localization' }[type] || '/';
    emitter.write(`<form method="post" action="${action}" accept-charset="UTF-8"${attrs}><input type="hidden" name="form_type" value="${type}">`);
    yield this.liquid.renderer.renderTemplates(this.templates, ctx, emitter);
    emitter.write('</form>');
  },
});

/* ----------------------------------------------------- section rendering */
let page = null; // the page being rendered (sections tag and filters read it)

function splitSchema(src) {
  const m = src.match(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/);
  const body = (m ? src.replace(m[0], '') : src).replace(/{%-?\s*style\s*-?%}/g, '<style>').replace(/{%-?\s*endstyle\s*-?%}/g, '</style>');
  return { body, schema: m ? JSON.parse(m[1]) : {} };
}
function resolveSettings(defs = [], values = {}) {
  const out = {};
  for (const d of defs) {
    if (!d.id) continue;
    const v = values[d.id] ?? d.default;
    switch (d.type) {
      case 'product': out[d.id] = products[v] || null; break;
      case 'product_list': out[d.id] = (v || []).map((h) => products[h]).filter(Boolean); break;
      case 'collection': out[d.id] = collections[v] || null; break;
      case 'link_list': out[d.id] = store.menus[v] || null; break;
      case 'image_picker': out[d.id] = imageObject(v); break;
      case 'video': out[d.id] = videoObject(v); break;
      case 'url': out[d.id] = v || null; break;
      case 'article': out[d.id] = blog.articles.find((a) => a.handle === v) || null; break;
      default: out[d.id] = v ?? '';
    }
  }
  return out;
}
async function renderSection(id, cfg, group) {
  const { body, schema } = splitSchema(read(path.join(THEME, 'sections', cfg.type + '.liquid')));
  // media that only exists in the preview. "type" applies to every section of that type; "type@key" to sections with that key; "type@template/key" to one section in one template
  const key = id.split('__').pop(), ps = store.preview_settings;
  const override = { ...(ps[cfg.type] || {}), ...(ps[cfg.type + '@' + key] || {}), ...(ps[cfg.type + '@' + (page?.template || '') + '/' + key] || {}) };
  const settings = resolveSettings(schema.settings, { ...cfg.settings, ...override });
  const order = cfg.block_order || Object.keys(cfg.blocks || {});
  const blocks = order.map((bid) => {
    const b = cfg.blocks[bid];
    const def = (schema.blocks || []).find((x) => x.type === b.type) || {};
    return { id: bid, type: b.type, settings: resolveSettings(def.settings, { ...b.settings, ...(override._blocks?.[bid] || {}) }), shopify_attributes: '' };
  });
  const html = await engine.parseAndRender(body, { section: { id, type: cfg.type, settings, blocks } }, { globals: page.globals });
  const tag = schema.tag || 'div';
  const cls = ['shopify-section', group ? 'shopify-section-group-' + group : '', schema.class || ''].filter(Boolean).join(' ');
  return `<${tag} id="shopify-section-${id}" class="${cls}" data-section-file="${cfg.type}">${html}</${tag}>`; // data-section-file is preview only: it names the layers in Figma
}
async function renderGroup(name) {
  const g = readJson(path.join(THEME, 'sections', name + '.json'));
  let html = '';
  for (const id of g.order) html += await renderSection(`sections--${name}__${id}`, g.sections[id], name);
  return html;
}
const localLinks = (html) => html.replace(/href="(\/[^"#?]*)(#[^"]*)?"/g, (m, url, anchor) => (routeMap[url] ? `href="${routeMap[url]}${anchor || ''}"` : m));
let suggestJson = 'null'; // search suggestions for the preview, filled in before the pages are built
async function renderPage(p) {
  page = p;
  p.globals = {
    shop: store.shop, settings: themeSettings(), cart: { item_count: 0, items: [], total_price: 0, currency: { iso_code: store.shop.currency } },
    routes: { root_url: '/', cart_url: '/cart', search_url: '/search', predictive_search_url: '/search/suggest', account_url: '/account', all_products_collection_url: '/collections/all' },
    additional_checkout_buttons: true,
    content_for_additional_checkout_buttons: '<div class="shopify-payment-button"><button type="button" class="shopify-payment-button__button shopify-payment-button__button--unbranded" data-sample-express>Shop Pay and wallet buttons</button></div>',
    request: { origin: store.shop.url, locale: { iso_code: 'en' }, page_type: p.template.split('.')[0], design_mode: false },
    template: { name: p.template.split('.')[0], suffix: p.template.split('.')[1] || '' }, page_title: p.title, current_tags: null, page_description: store.shop.description, canonical_url: p.route,
    collections, all_products: products, linklists: store.menus,
    content_for_header: '<!-- content_for_header: Shopify adds its scripts here on a real store -->',
    ...(p.scope || {}),
  };
  // A page with ready-made HTML (policies) has no template file: Shopify puts the text straight into the layout.
  const tpl = p.html ? { order: [] } : readJson(path.join(THEME, 'templates', p.template + '.json'));
  let content = p.html || '';
  for (const id of tpl.order) content += await renderSection(`template--preview__${id}`, tpl.sections[id]);
  const layout = splitSchema(read(path.join(THEME, 'layout', (tpl.layout || 'theme') + '.liquid'))).body; // a template can name its own layout
  let html = await engine.parseAndRender(layout, { content_for_layout: content }, { globals: p.globals });
  // Point store URLs at the static preview files. Anything not built stays as-is and the preview script explains it.
  html = localLinks(html);
  return html.replace('</body>', `<script>window.__PREVIEW_SUGGEST__=${suggestJson};window.__PREVIEW_PAGES__=${JSON.stringify(Object.fromEntries(pages.map((x) => [x.file, x.hash])))};window.__PREVIEW_CURRENT__=${JSON.stringify(p.file)}</script><script src="preview.js"></script></body>`);
}

/* ---------------------------------------------------------------- build */
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.cpSync(path.join(THEME, 'assets'), path.join(DIST, 'assets'), { recursive: true });
fs.cpSync(path.join(PREVIEW, 'media'), path.join(DIST, 'media'), { recursive: true });
fs.copyFileSync(path.join(PREVIEW, 'shell.js'), path.join(DIST, 'preview.js'));

/* Search suggestions: the real section, rendered once with everything in it and once with nothing.
   The preview script filters the full one by what is typed. */
{
  const suggestGlobals = { routes: { search_url: '/search' }, shop: store.shop };
  const section = splitSchema(read(path.join(THEME, 'sections/predictive-search.liquid'))).body;
  const run = (resources) => engine.parseAndRender(section, { predictive_search: { performed: true, terms: '__TERM__', resources } }, { globals: suggestGlobals });
  const pageHits = pages.filter((x) => x.route.startsWith('/pages/') && !['page.gateway'].includes(x.template)).map((x) => ({ title: x.title, url: x.route }));
  const full = localLinks(await run({ products: ordered, pages: pageHits, articles: blog.articles }));
  const none = await run({ products: [], pages: [], articles: [] });
  suggestJson = JSON.stringify({ full, none }).replace(/</g, '\\u003c');
}

const rendered = {};
for (const p of pages) {
  rendered[p.file] = await renderPage(p);
  fs.writeFileSync(path.join(DIST, p.file), rendered[p.file]);
  console.log('built', p.file);
}

/* Coming-soon page for the locked Vercel site (see middleware.js). One file: fonts, logo and ring pattern are put inside it. */
{
  const uri = (file, mime) => `data:${mime};base64,` + fs.readFileSync(file).toString('base64');
  const fonts = [['Insignia LT', 'insignia-lt.woff2', 400], ['Titillium Web', 'titillium-web-400.woff2', 400], ['Titillium Web', 'titillium-web-600.woff2', 600]]
    .map(([family, file, weight]) => `@font-face { font-family: "${family}"; src: url("${uri(path.join(THEME, 'assets', file), 'font/woff2')}") format("woff2"); font-weight: ${weight}; font-display: swap; }`).join('\n');
  const rings = read(path.join(THEME, 'snippets/halo.liquid')).replace(/\{%-? comment[\s\S]*?endcomment -?%\}\s*/, '').replace('class="halo"', 'class="rings"').trim();
  const [logoW, logoH] = store.media['logo.png'];
  const page = read(path.join(PREVIEW, 'coming-soon.html'))
    .replace('%FONTS%', () => fonts).replace('%RINGS%', () => rings)
    .replace('%LOGO%', () => uri(path.join(PREVIEW, 'media/logo.png'), 'image/png')).replace('%LOGO_W%', logoW).replace('%LOGO_H%', logoH);
  fs.writeFileSync(path.join(DIST, 'coming-soon.html'), page);
  console.log('built coming-soon.html', Math.round(page.length / 1024) + ' KB');
}

/* One self-contained page for sharing (styles, fonts and scripts inlined; no <html>/<head>/<body> wrapper).
   The other pages load into it on demand. */
{
  const dataUri = (file, mime) => `data:${mime};base64,` + fs.readFileSync(path.join(THEME, 'assets', file)).toString('base64');
  const html = rendered['index.html'];
  const css = read(path.join(THEME, 'assets/base.css'));
  const fontCss = (html.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1].replace(/url\("?assets\/([\w.-]+\.woff2)"?\)/g, (m, f) => `url("${dataUri(f, 'font/woff2')}")`);
  const body = html.slice(html.indexOf('<body'), html.lastIndexOf('</body>')).replace(/^<body[^>]*>/, '').replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, '');
  const bodyClass = (html.match(/<body class="([^"]*)"/) || [, ''])[1];
  const share = `<title>SiderAL shop prototype</title>
<meta name="claude:search" content="Clickable prototype of the SiderAL Iron Canada website: home with a video header, shop, product pages, cart, science, iron deficiency 101, quiz, FAQ, contact, subscribe and save, where to buy, professional pages, welcome page, blog, article and policies. Real products and prices. Built as a Shopify theme. Red and cream brand look.">
<style>${fontCss}\n${css}</style>
<div id="preview-root" class="${bodyClass}">${body}</div>
<script>document.body.className=document.getElementById('preview-root').className;</script>
<script>${read(path.join(THEME, 'assets/theme.js'))}</script>
<script>${read(path.join(PREVIEW, 'shell.js'))}</script>`;
  fs.writeFileSync(path.join(DIST, 'share.html'), share);
  console.log('built share.html', Math.round(share.length / 1024) + ' KB');
}
