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

    /* Customer story videos: the round button starts the video and hands over to the browser's own controls */
    var storyPlay = target.closest('[data-story-play]');
    if (storyPlay) {
      var storyVideo = storyPlay.parentElement.querySelector('video');
      storyPlay.hidden = true;
      storyVideo.controls = true;
      storyVideo.play();
      storyVideo.focus();
      return;
    }

    /* Search panel open and close (desktop header). A click on the dimmed area closes it too. */
    var searchOpen = target.closest('[data-search-open]');
    if (searchOpen && document.querySelector('[data-search]')) { event.preventDefault(); openSearch(true); return; }
    if (target.closest('[data-search-close]') || target.matches('[data-search]')) { openSearch(false); return; }
    if (target.closest('[data-search] a')) openSearch(false); /* a suggestion was picked: close the panel, then follow the link */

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

    /* Article: copy link and print */
    if (target.closest('[data-copy-link]')) {
      var done = function () { toast('Link copied.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(window.location.href).then(done, function () { toast(window.location.href); });
      else toast(window.location.href);
      return;
    }
    if (target.closest('[data-print]')) { window.print(); return; }

    /* Welcome page: remember the choice if the box is ticked */
    var gatewayChoice = target.closest('[data-gateway-choice]');
    if (gatewayChoice) {
      var remember = document.querySelector('[data-gateway-remember]');
      try {
        if (remember && remember.checked) localStorage.setItem('sideral-audience', gatewayChoice.getAttribute('href'));
        else localStorage.removeItem('sideral-audience');
      } catch (e) { /* storage is blocked: carry on without remembering */ }
    }

    /* Quantity stepper */
    var step = target.closest('[data-step]');
    if (step) {
      var input = step.closest('[data-stepper]').querySelector('input');
      var next = (parseInt(input.value, 10) || 1) + parseInt(step.getAttribute('data-step'), 10);
      input.value = Math.max(1, Math.min(99, next));
    }
  });

  /* Customer story videos start with our own play button. Without JavaScript the browser's controls stay. */
  document.querySelectorAll('[data-story-play]').forEach(function (button) {
    var video = button.parentElement.querySelector('video');
    if (!video) return;
    video.controls = false;
    button.hidden = false;
  });

  /* The phone menu slides down. Its top row is a copy of the header, so it is first moved to
     where the header is on screen: the logo and the button then stay exactly where they were. */
  var menuTimer;
  function openMenu(open) {
    var menu = document.querySelector('[data-menu]');
    if (!menu) return;
    clearTimeout(menuTimer);
    if (open) {
      var header = document.querySelector('.header');
      if (header) menu.style.setProperty('--menu-y', Math.max(8, header.getBoundingClientRect().top) + 'px');
      menu.hidden = false;
      void menu.offsetWidth; /* lets the browser draw the closed state first, so the slide can run */
      menu.classList.add('is-open');
    } else {
      menu.classList.remove('is-open');
      if (reduceMotion) menu.hidden = true;
      else menuTimer = setTimeout(function () { menu.hidden = true; }, 420); /* after the sheet has gone back up */
    }
    document.body.classList.toggle('menu-open', open);
    /* While the menu is open, the page behind it cannot be reached by keyboard or screen reader */
    document.querySelectorAll('main, .header-anchor, .topbar, footer, .announcement').forEach(function (el) { el.inert = open; });
    var focusTarget = open ? menu.querySelector('[data-menu-close]') : document.querySelector('[data-menu-open]');
    if (focusTarget) focusTarget.focus();
  }
  function openSearch(open) {
    var panel = document.querySelector('[data-search]');
    if (!panel) return;
    panel.hidden = !open;
    document.body.classList.toggle('search-open', open);
    document.querySelectorAll('main, .header-anchor, .topbar, footer, .announcement').forEach(function (el) { el.inert = open; });
    var focusTarget = open ? panel.querySelector('[data-search-input]') : document.querySelector('[data-search-open]');
    if (focusTarget) focusTarget.focus();
  }
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (document.body.classList.contains('menu-open')) openMenu(false);
    if (document.body.classList.contains('search-open')) openSearch(false);
  });

  /* ---- Search suggestions while typing ----
     Any search form marked data-predictive gets them. The list comes from Shopify as ready-made HTML
     (sections/predictive-search.liquid). If the request fails, nothing shows and the form still works. */
  var suggestTimer;
  var suggestRequest;
  document.addEventListener('input', function (event) {
    var form = event.target.closest('form[data-predictive]');
    if (!form) return;
    var results = form.closest('[data-predictive-wrap]').querySelector('[data-predictive-results]');
    var term = event.target.value.trim();
    clearTimeout(suggestTimer);
    if (suggestRequest) suggestRequest.abort();
    if (term.length < 2) { results.innerHTML = ''; return; }
    suggestTimer = setTimeout(function () {
      suggestRequest = new AbortController();
      var url = form.getAttribute('data-predictive-url') + '?q=' + encodeURIComponent(term) +
        '&resources[type]=product,page,article&resources[limit]=4&section_id=predictive-search';
      fetch(url, { signal: suggestRequest.signal })
        .then(function (response) { if (!response.ok) throw new Error(response.status); return response.text(); })
        .then(function (html) {
          var section = new DOMParser().parseFromString(html, 'text/html').querySelector('#shopify-section-predictive-search');
          results.innerHTML = section ? section.innerHTML : '';
        })
        .catch(function () { /* no suggestions: pressing Enter still searches */ });
    }, 250);
  });

  /* ---- Article: build the "In this article" list from the headings in the text ---- */
  function buildToc() {
    var nav = document.querySelector('[data-toc]');
    var source = document.querySelector('[data-toc-source]');
    if (!nav || !source) return;
    var list = nav.querySelector('[data-toc-list]');
    var headings = Array.prototype.slice.call(source.querySelectorAll('h2'));
    var extra = document.querySelector('.article-refs');
    if (extra) headings.push(extra.querySelector('h2'));
    list.textContent = '';
    headings.forEach(function (heading, i) {
      var holder = heading.closest('.article-refs') || heading;
      if (!holder.id) holder.id = 'section-' + (i + 1);
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + holder.id;
      a.textContent = heading.textContent;
      li.appendChild(a);
      list.appendChild(li);
    });
    nav.hidden = headings.length < 2;
  }
  buildToc();
  document.addEventListener('shopify:section:load', buildToc);
  document.addEventListener('preview:page', buildToc);

  /* ---- Science page: the 3D sucrosome and its list of layers ----
     The list buttons work on their own. The 3D file (assets/sucrosome-3d.js) is large,
     so it is loaded only when the section comes near the screen. */
  function initSucrosomes() {
    document.querySelectorAll('[data-sucrosome]').forEach(function (root) {
      if (root.sucrosomeReady) return;
      root.sucrosomeReady = true;
      var buttons = root.querySelectorAll('[data-layer]');
      buttons.forEach(function (button, index) {
        button.addEventListener('click', function () {
          buttons.forEach(function (other) { other.setAttribute('aria-pressed', other === button ? 'true' : 'false'); });
          root.dispatchEvent(new CustomEvent('sucrosome:select', { detail: { index: index } }));
        });
      });
      var file = root.getAttribute('data-sucrosome');
      if (!file || !('IntersectionObserver' in window)) return;
      var watcher = new IntersectionObserver(function (entries) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
        watcher.disconnect();
        root.classList.add('is-loading');
        import(new URL(file, document.baseURI).href)
          .then(function (module) { module.default(root); })
          .catch(function () { root.classList.remove('is-loading'); });
      }, { rootMargin: '600px' });
      watcher.observe(root);
    });
  }
  initSucrosomes();
  document.addEventListener('shopify:section:load', initSucrosomes);
  document.addEventListener('preview:page', initSucrosomes);

  /* ---- Movement on scroll ----
     Blocks that start below the screen fade up when they come into view (styles: base.css, "MOTION").
     Nothing is hidden when: JavaScript is off, "reduce motion" is on, or the address has ?motion=off.
     Blocks already on screen when the page opens are left alone, so nothing flashes. */
  var REVEAL = '.section-head, .card-product, .card-quiz, .tile, .stat, .study, .trust__item, .retailer, .plan, .save-card, .milestone, ' +
    '.story-quote, .story-video, .story-feature, .article-card, .article-row, .blog-featured, .faq details, .how-steps__copy, .how-steps__step, ' +
    '.how-steps__refs, .photo-text__media, .photo-text__copy, .teaser__art, .teaser__copy, .pro-product, .talk, .journey, ' +
    '.compare__intro, .compare__grid, .cta-card, .pharmacy, .product-callout, .author-box, .timeline__intro, .dosing__copy, .dose-table, .newsletter';
  var SKIP = '.hero, .page-hero, .hero-split, .header-anchor, .menu, .search-panel, .product, .cart, .layers, footer, [data-no-reveal]';
  var motionOn = !reduceMotion && 'IntersectionObserver' in window && !/[?&]motion=off/.test(location.search);
  function reveal(el) {
    revealWatcher.unobserve(el);
    el.classList.add('is-in');
    countUp(el.querySelector('.stat__value'));
    /* when it has arrived, take our styles off again so hover effects run at their own speed */
    setTimeout(function () { el.removeAttribute('data-reveal'); el.classList.remove('is-in'); el.style.removeProperty('--i'); }, 1700);
  }
  var revealWatcher = motionOn && new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) { if (entry.isIntersecting) reveal(entry.target); });
  }, { rootMargin: '0px 0px -8% 0px' });
  /* Safety net: after a jump or a very fast scroll, a block can end up above the screen without ever
     having been seen. Show those too, so nothing is still hidden when the visitor scrolls back up. */
  var sweepQueued = false;
  if (motionOn) window.addEventListener('scroll', function () {
    if (sweepQueued) return;
    sweepQueued = true;
    setTimeout(function () {
      sweepQueued = false;
      [].forEach.call(document.querySelectorAll('[data-reveal]:not(.is-in)'), function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 0.92) reveal(el); });
    }, 250);
  }, { passive: true });

  function initMotion() {
    if (!motionOn) return;
    document.documentElement.classList.add('js-motion');
    var all = [].slice.call(document.querySelectorAll(REVEAL)).filter(function (el) { return !el.closest(SKIP) && !el.hasAttribute('data-reveal'); });
    var screen = window.innerHeight;
    all.forEach(function (el) {
      if (el.querySelector(REVEAL)) return;                         /* a block inside it moves instead */
      if (el.getBoundingClientRect().top < screen * 0.95) return;   /* already on screen */
      /* blocks side by side come in one after the other */
      var order = 0, before = el.previousElementSibling;
      while (before && order < 5) { if (before.matches(REVEAL)) order++; before = before.previousElementSibling; }
      if (order) el.style.setProperty('--i', order);
      el.setAttribute('data-reveal', '');
      revealWatcher.observe(el);
    });
  }
  /* Short whole numbers ("150+", "14") count up once. Years and anything else stay as they are. */
  function countUp(el) {
    if (!el) return;
    var match = /^(\d{2,3})(\+?)$/.exec(el.textContent.trim());
    if (!match) return;
    var end = parseInt(match[1], 10), start = performance.now(), length = 1300;
    (function frame(now) {
      var t = Math.min(1, (now - start) / length), eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(end * eased) + match[2];
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }
  initMotion();
  document.addEventListener('shopify:section:load', initMotion);
  document.addEventListener('preview:page', initMotion);

  /* ---- Welcome page: returning visitors (only when switched on in the section settings) ---- */
  (function () {
    var gateway = document.querySelector('[data-gateway][data-gateway-redirect]');
    if (!gateway) return;
    try {
      var saved = localStorage.getItem('sideral-audience');
      if (saved && saved.charAt(0) === '/') window.location.replace(saved);
    } catch (e) { /* storage is blocked: show the page */ }
  })();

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
