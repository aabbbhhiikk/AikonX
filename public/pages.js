document.write('<script src="/contact-form.js"><\/script>');

/* Scroll motion for inner pages: headings, cards, stats and rows rise in as
   they enter the viewport, and stat figures count up to the value already in
   the HTML. Skipped for reduced motion; everything is visible without it. */
(function () {
  var d = document, root = d.documentElement;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function countUp(el) {
    var end = el.textContent, m = /^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/.exec(end);
    if (!m || /[0-9]/.test(m[3])) return;
    var n = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, comma = m[2].indexOf(',') > -1, t0 = null;
    function f(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / 1300), v = (n * (1 - Math.pow(1 - p, 4))).toFixed(dec);
      if (comma) v = v.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      el.textContent = p < 1 ? m[1] + v + m[3] : end;
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  function init() {
    var sel = '.section h2.title,.section .prose,.cards>*,.stats>*,.related>*,.faq-list>details,.table-wrap,.split>*,.checks>li,.bl-card,.ais-loop>li,.ais-timeline li';
    var els = [].slice.call(d.querySelectorAll(sel)).filter(function (e) {
      if (e.closest('.fx-reveal') || e.classList.contains('fx-reveal') || e.querySelector('.fx-reveal')) return false;
      var r = e.getBoundingClientRect();
      return r.top > window.innerHeight * 0.9; /* never hide what is already on screen */
    });
    if (!els.length) return;
    root.classList.add('ax-js');
    els.forEach(function (e) {
      var i = 0, s = e; while ((s = s.previousElementSibling) && i < 6) i++;
      if (e.parentElement && /cards|stats|related|ais-loop|checks/.test(e.parentElement.className)) e.style.setProperty('--ax-i', i);
      e.classList.add('ax-rise');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add('ax-in'); io.unobserve(x.target);
        var b = x.target.matches('.stat') ? x.target.querySelector('b') : null;
        if (b) countUp(b);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });

    window.addEventListener('pagehide', function () { io.disconnect(); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();

/* Immersive pass: reading progress, pointer-reactive cards, mascot clips that
   play only while on screen, and the beaver helper. */
(function () {
  var d = document, w = window;
  var calm = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function init() {
    var bar = d.createElement('div'); bar.className = 'ax-progress'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
    var pal = null, tick = false, path = location.pathname;
    function onScroll() {
      tick = false;
      var max = d.documentElement.scrollHeight - w.innerHeight, p = max > 0 ? Math.min(1, w.scrollY / max) : 0;
      bar.style.transform = 'scaleX(' + p + ')';
      if (pal) pal.classList.toggle('is-on', p > 0.3 && p < 0.93);
    }
    w.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });

    var skip = /^\/(contact|thank-you|privacy|terms)\//.test(path), closed = false;
    try { closed = sessionStorage.getItem('axPal') === '0'; } catch (e) {}
    if (!skip && !closed) {
      pal = d.createElement('div'); pal.className = 'ax-pal';
      pal.innerHTML = '<a class="ax-pal__link" href="/contact/"><span class="ax-pal__face"><img src="/assets/images/mascot-helper-192.webp" alt="" width="56" height="56" loading="lazy"></span><span>Want a free<br>growth plan?</span></a><button class="ax-pal__x" type="button" aria-label="Hide this">&times;</button>';
      d.body.appendChild(pal);
      pal.querySelector('button').addEventListener('click', function () {
        pal.remove(); pal = null; try { sessionStorage.setItem('axPal', '0'); } catch (e) {}
      });
    }
    onScroll();

    if (fine && !calm) {
      [].forEach.call(d.querySelectorAll('.card,.bl-card,.related>a'), function (c) {
        if (c.querySelector(':scope>.num')) return;
        c.addEventListener('pointermove', function (e) {
          var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          c.classList.add('ax-lit');
          c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
          c.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 5).toFixed(2) + 'deg) translateY(-4px)';
        });
        c.addEventListener('pointerleave', function () { c.classList.remove('ax-lit'); c.style.transform = ''; });
      });
    }

    var conn = navigator.connection, clips = d.querySelectorAll('img[data-clip]');
    if (clips.length && !calm && !(conn && conn.saveData) && 'IntersectionObserver' in w) {
      var play = new IntersectionObserver(function (es) {
        es.forEach(function (x) { if (x.isIntersecting) { var p = x.target.play(); if (p && p.catch) p.catch(function () {}); } else x.target.pause(); });
      });
      var load = new IntersectionObserver(function (es) {
        es.forEach(function (x) {
          if (!x.isIntersecting) return;
          var img = x.target, v = d.createElement('video'); load.unobserve(img);
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
          v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', img.alt || '');
          v.className = 'ax-clip' + (img.className ? ' ' + img.className : ''); v.poster = img.currentSrc || img.src;
          v.autoplay = true; v.setAttribute('autoplay', '');
          /* iPhones load a video only once it is on the page and asked to play, so it goes in
             straight away, parked out of sight, and takes the picture's place when it is running. */
          var park = 'position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none', done = false;
          var swap = function () { if (done || !img.parentNode) return; done = true; v.style.cssText = '';
            /* the picture may still be waiting for its fade-in, which only the picture would get: never pass that hidden state on */
            v.classList.remove('ax-rise', 'ax-in', 'fx-reveal'); img.replaceWith(v); play.observe(v); };
          v.style.cssText = park;
          v.addEventListener('playing', swap); v.addEventListener('canplay', swap);
          v.src = img.getAttribute('data-clip');
          img.insertAdjacentElement('afterend', v);
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        });
      }, { rootMargin: '200px' });
      [].forEach.call(clips, function (i) { load.observe(i); });
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();

/* Phone tables: label each cell with its column heading so wide tables can stack. */
(function () {
  var d = document;
  function stack() {
    if (window.innerWidth > 680) return;
    [].forEach.call(d.querySelectorAll('main table, article table'), function (t) {
      var wrap = t.parentElement, heads = t.querySelectorAll('thead th');
      if (!heads.length || wrap.classList.contains('is-stack') || wrap.scrollWidth <= wrap.clientWidth + 2) return;
      [].forEach.call(t.querySelectorAll('tbody tr'), function (r) {
        [].forEach.call(r.children, function (c, i) { if (i && heads[i]) c.setAttribute('data-label', heads[i].textContent.trim()); });
      });
      wrap.classList.add('is-stack');
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', stack); else stack();
  window.addEventListener('resize', stack);
})();
