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
