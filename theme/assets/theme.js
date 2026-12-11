/* SiderAL theme: small behaviours. No libraries.
   Everything uses event delegation on the document, so sections can be added,
   removed or reloaded in the theme editor without re-running any setup. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Toast: short confirmation message at the bottom of the screen ---- */
  var toastTimer;
  function toast(message, linkLabel, linkUrl) {
    var el = document.querySelector('[data-toast]');
    if (!el) return;
    el.textContent = message;
    if (linkLabel && linkUrl) {
      var a = document.createElement('a');
      a.href = linkUrl;
      a.textContent = linkLabel;
      el.appendChild(a);
    }
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 4000);
  }
  window.SiderAL = { toast: toast };

  /* ---- Hero video: pause and play ---- */
  function setVideoState(button, paused) {
    button.setAttribute('aria-pressed', paused ? 'true' : 'false');
    button.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
  }
  function initHeroVideos() {
    document.querySelectorAll('[data-hero]').forEach(function (hero) {
      var video = hero.querySelector('video');
      var button = hero.querySelector('[data-video-toggle]');
      if (!video || !button) { if (button) button.hidden = true; return; }
      if (reduceMotion) { video.removeAttribute('autoplay'); video.pause(); setVideoState(button, true); }
    });
  }
  initHeroVideos();
  document.addEventListener('shopify:section:load', initHeroVideos);
  document.addEventListener('preview:page', initHeroVideos);

  document.addEventListener('click', function (event) {
    var target = event.target;

    /* Hero video toggle */
    var toggle = target.closest('[data-video-toggle]');
    if (toggle) {
      var video = toggle.closest('[data-hero]').querySelector('video');
      if (!video) return;
      if (video.paused) { video.play(); setVideoState(toggle, false); }
      else { video.pause(); setVideoState(toggle, true); }
      return;
    }

    /* Mobile menu open and close */
    if (target.closest('[data-menu-open]')) { openMenu(true); return; }
    if (target.closest('[data-menu-close]') || target.closest('[data-menu] a')) { openMenu(false); }

    /* Pick-one groups: quiz options and collection filters */
    var choice = target.closest('[data-choice]');
    if (choice) {
      var group = choice.closest('[data-choice-group]');
      group.querySelectorAll('[data-choice]').forEach(function (b) { b.setAttribute('aria-pressed', b === choice ? 'true' : 'false'); });
      if (group.hasAttribute('data-filter-group')) filterProducts(choice.getAttribute('data-choice'));
      return;
    }

    /* Product gallery thumbnails */
    var thumb = target.closest('[data-thumb]');
    if (thumb) {
      var gallery = thumb.closest('[data-gallery]');
      var main = gallery.querySelector('[data-gallery-main]');
      main.src = thumb.getAttribute('data-thumb');
      main.alt = thumb.getAttribute('data-alt') || '';
      gallery.querySelectorAll('[data-thumb]').forEach(function (t) { t.setAttribute('aria-current', t === thumb ? 'true' : 'false'); });
      return;
    }

    /* Quantity stepper */
    var step = target.closest('[data-step]');
    if (step) {
      var input = step.closest('[data-stepper]').querySelector('input');
      var next = (parseInt(input.value, 10) || 1) + parseInt(step.getAttribute('data-step'), 10);
      input.value = Math.max(1, Math.min(99, next));
    }
  });

  function openMenu(open) {
    var menu = document.querySelector('[data-menu]');
    if (!menu) return;
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    /* While the menu is open, the page behind it cannot be reached by keyboard or screen reader */
    document.querySelectorAll('main, .header-anchor, footer, .announcement').forEach(function (el) { el.inert = open; });
    var focusTarget = open ? menu.querySelector('[data-menu-close]') : document.querySelector('[data-menu-open]');
    if (focusTarget) focusTarget.focus();
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && document.body.classList.contains('menu-open')) openMenu(false);
  });

  /* ---- Collection filters (client side, by audience) ---- */
  function filterProducts(value) {
    var count = 0;
    document.querySelectorAll('[data-audience]').forEach(function (card) {
      var show = value === 'all' || card.getAttribute('data-audience') === value;
      card.hidden = !show;
      if (show) count++;
    });
    var label = document.querySelector('[data-product-count]');
    if (label) label.textContent = count + (count === 1 ? ' product' : ' products');
  }

  /* ---- Add to cart without leaving the page ---- */
  function updateCartCount(count) {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = count; });
  }
  document.addEventListener('submit', function (event) {
    var form = event.target.closest('form[data-type="add-to-cart-form"]');
    if (!form) return;
    event.preventDefault();
    var button = form.querySelector('[type="submit"]');
    if (button) button.disabled = true;
    fetch('/cart/add.js', { method: 'POST', headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: new FormData(form) })
      .then(function (response) { if (!response.ok) throw new Error('add failed'); return fetch('/cart.js', { headers: { 'Accept': 'application/json' } }); })
      .then(function (response) { return response.json(); })
      .then(function (cart) { updateCartCount(cart.item_count); toast('Added to cart.', 'View cart', '/cart'); })
      .catch(function () { toast('Sorry, that could not be added. Please try again.'); })
      .finally(function () { if (button) button.disabled = false; });
  });
})();
