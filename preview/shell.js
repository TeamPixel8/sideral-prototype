/* Preview only. Not part of the theme.
   Makes the static preview behave like a small site without a Shopify store:
   1. swaps pages in place when you click a link to another built page
   2. fakes the cart endpoints so "Add to cart" works
   3. explains links that go to pages the prototype does not include yet */
(function () {
  'use strict';
  var PAGES = window.__PREVIEW_PAGES__ || {};
  var byHash = {};
  Object.keys(PAGES).forEach(function (file) { byHash[PAGES[file]] = file; });

  /* 2. cart stand-in */
  var cart = { item_count: 0 };
  var realFetch = window.fetch.bind(window);
  window.fetch = function (url, options) {
    var u = String(url);
    if (u.indexOf('/cart/add.js') > -1) {
      var qty = 1;
      try { qty = parseInt(options.body.get('quantity'), 10) || 1; } catch (e) {}
      cart.item_count += qty;
      return Promise.resolve(new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    /* search suggestions stand-in: the real section, filtered here by what was typed */
    if (u.indexOf('/search/suggest') > -1 && window.__PREVIEW_SUGGEST__) {
      var term = decodeURIComponent((u.match(/[?&]q=([^&]*)/) || [, ''])[1]);
      var safe = term.replace(/[&<>"]/g, '');
      var box = document.createElement('div');
      box.innerHTML = window.__PREVIEW_SUGGEST__.full;
      box.querySelectorAll('.suggest__item').forEach(function (item) { if (item.textContent.toLowerCase().indexOf(term.toLowerCase()) === -1) item.remove(); });
      box.querySelectorAll('.suggest__group').forEach(function (group) { var items = group.querySelectorAll('.suggest__item'); if (!items.length) group.remove(); else Array.prototype.slice.call(items, 4).forEach(function (i) { i.remove(); }); });
      var out = (box.querySelector('.suggest__item') ? box.innerHTML : window.__PREVIEW_SUGGEST__.none).replace(/__TERM__/g, safe);
      return Promise.resolve(new Response('<div id="shopify-section-predictive-search" class="shopify-section">' + out + '</div>', { status: 200, headers: { 'Content-Type': 'text/html' } }));
    }
    if (u.indexOf('/cart.js') > -1) return Promise.resolve(new Response(JSON.stringify(cart), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    return realFetch(url, options);
  };

  /* 1. page swaps */
  /* The page you opened is kept in memory, so going back to it needs no download. */
  function groups(doc, group) {
    return Array.prototype.map.call(doc.querySelectorAll('[class*="shopify-section-group-' + group + '"]'), function (el) { return el.outerHTML; }).join('');
  }
  var loaded = {};
  loaded[window.__PREVIEW_CURRENT__] = { main: document.querySelector('#main').innerHTML, bodyClass: document.body.className, before: groups(document, 'header'), after: groups(document, 'footer') };

  function load(file) {
    if (loaded[file]) return Promise.resolve(loaded[file]);
    return realFetch(file).then(function (r) { if (!r.ok) throw new Error('not found'); return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var main = doc.querySelector('#main');
      if (!main) throw new Error('no content');
      loaded[file] = { main: main.innerHTML, bodyClass: doc.body.className, before: groups(doc, 'header'), after: groups(doc, 'footer') };
      return loaded[file];
    });
  }
  var current = window.__PREVIEW_CURRENT__;
  /* The header and footer differ between the shop pages, the professional pages and the welcome page, so they are swapped too. */
  function show(file, fromHash, anchor) {
    load(file).then(function (page) {
      if (file !== current || !anchor) document.querySelector('#main').innerHTML = page.main;
      if (file !== current) {
        ['header', 'footer'].forEach(function (group) {
          document.querySelectorAll('[class*="shopify-section-group-' + group + '"]').forEach(function (el) { el.remove(); });
        });
        var main = document.querySelector('#main');
        main.insertAdjacentHTML('beforebegin', page.before);
        main.insertAdjacentHTML('afterend', page.after);
        document.body.className = page.bodyClass;
        current = file;
      }
      var target = anchor && document.getElementById(anchor);
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
      document.querySelectorAll('#main video[autoplay]').forEach(function (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = cart.item_count; });
      document.dispatchEvent(new CustomEvent('preview:page'));
      if (!fromHash) { try { history.replaceState(null, '', '#' + PAGES[file]); } catch (e) { location.hash = PAGES[file]; } }
    }).catch(function () { note('That page could not be loaded.'); });
  }
  function note(message) { if (window.SiderAL) window.SiderAL.toast(message); }

  /* On window, not document, so the theme's own click handling (on document) runs first. */
  window.addEventListener('click', function (event) {
    var a = event.target.closest('a');
    if (!a || event.defaultPrevented) return; // the theme already handled this click (for example the Search link)
    var href = a.getAttribute('href') || '';
    var parts = href.split('#');
    if (PAGES[parts[0]]) { event.preventDefault(); show(parts[0], false, parts[1]); return; }
    /* Blog category links: on a store these load a filtered page. Here the cards are filtered in place. */
    var tagged = href.match(/\/tagged\/([\w-]+)$/);
    if (tagged && document.querySelector('.article-grid')) {
      event.preventDefault();
      document.querySelectorAll('.filters a.filter').forEach(function (f) { if (f === a) f.setAttribute('aria-current', 'page'); else f.removeAttribute('aria-current'); });
      document.querySelectorAll('[data-tags]').forEach(function (card) { card.hidden = (' ' + card.getAttribute('data-tags')).indexOf(' ' + tagged[1] + ' ') === -1; });
      return;
    }
    if (href.charAt(0) === '#' && href.length > 1) return; /* jump link inside the page */
    /* 3. store URLs with no built page */
    if (href.charAt(0) === '/' || href === '#') {
      event.preventDefault();
      var label = (a.textContent || '').replace(/\s+/g, ' ').replace(/[→]/g, '').trim();
      note((label ? '“' + label + '”' : 'That page') + ' is not in this prototype yet.');
    }
  });

  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-sample-action]')) note('The pharmacy finder is a sample. It needs a store-locator app.');
    if (event.target.closest('[data-sample-express]')) note('On the store, Shopify puts its own Shop Pay button here.');
  });

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (form.matches('form[data-type="add-to-cart-form"]')) return; // the theme handles it
    event.preventDefault();
    if (form.hasAttribute('data-sample-form')) { note('The pharmacy finder is a sample. It needs a store-locator app.'); return; }
    var kind = form.querySelector('input[name="form_type"]');
    note(kind && kind.value === 'customer' ? 'Thanks. Sign-up is switched off in this prototype.' : 'This form is switched off in the prototype.');
  }, true);

  function fromHash() {
    var name = location.hash.replace('#', '');
    if (byHash[name]) show(byHash[name], true);
  }
  window.addEventListener('hashchange', fromHash);
  if (location.hash && location.hash !== '#home') fromHash();
})();
