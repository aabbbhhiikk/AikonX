/* Web Design page: adds .is-in to .wd-fx infographics as they scroll into view. Without JS, or with reduced motion, the final state is shown. */
(function () {
  var els = [].slice.call(document.querySelectorAll('.wd-fx'));
  if (!els.length) return;
  function show(e) { e.classList.add('is-in'); }
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || calm) { els.forEach(show); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (x) {
      if (x.isIntersecting || x.boundingClientRect.top < 0) { show(x.target); io.unobserve(x.target); }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (e) { io.observe(e); });
})();
