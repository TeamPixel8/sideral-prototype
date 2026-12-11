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
    if (u.indexOf('/cart.js') > -1) return Promise.resolve(new Response(JSON.stringify(cart), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    return realFetch(url, options);
  };

  /* 1. page swaps */
  /* The page you opened is kept in memory, so going back to it needs no download. */
  var loaded = {};
  loaded[window.__PREVIEW_CURRENT__] = { main: document.querySelector('#main').innerHTML, bodyClass: document.body.className };

  function load(file) {
    if (loaded[file]) return Promise.resolve(loaded[file]);
    return realFetch(file).then(function (r) { if (!r.ok) throw new Error('not found'); return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var main = doc.querySelector('#main');
      if (!main) throw new Error('no content');
      loaded[file] = { main: main.innerHTML, bodyClass: doc.body.className };
      return loaded[file];
    });
  }
  function show(file, fromHash) {
    load(file).then(function (page) {
      document.querySelector('#main').innerHTML = page.main;
      document.body.className = page.bodyClass;
      window.scrollTo(0, 0);
      document.querySelectorAll('#main video[autoplay]').forEach(function (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = cart.item_count; });
      document.dispatchEvent(new CustomEvent('preview:page'));
      if (!fromHash) { try { history.replaceState(null, '', '#' + PAGES[file]); } catch (e) { location.hash = PAGES[file]; } }
    }).catch(function () { note('That page could not be loaded.'); });
  }
  function note(message) { if (window.SiderAL) window.SiderAL.toast(message); }

  document.addEventListener('click', function (event) {
    var a = event.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (PAGES[href]) { event.preventDefault(); show(href); return; }
    /* 3. store URLs with no built page */
    if (href.charAt(0) === '/' || href === '#') {
      event.preventDefault();
      var label = (a.textContent || '').replace(/\s+/g, ' ').replace(/[→]/g, '').trim();
      note((label ? '“' + label + '”' : 'That page') + ' is not in this prototype yet.');
    }
  }, true);

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (form.matches('form[data-type="add-to-cart-form"]')) return; // the theme handles it
    event.preventDefault();
    note(form.querySelector('input[type="email"]') ? 'Thanks. Sign-up is switched off in this prototype.' : 'This form is switched off in the prototype.');
  }, true);

  function fromHash() {
    var name = location.hash.replace('#', '');
    if (byHash[name]) show(byHash[name], true);
  }
  window.addEventListener('hashchange', fromHash);
  if (location.hash && location.hash !== '#home') fromHash();
})();
