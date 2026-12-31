/* Solutions page helpers. The page works without them.
   1. A link to a product or a fold-out opens its details.
   2. The label on each picture appears as the picture comes into view. */
(function () {
  function openLinked() {
    var id = location.hash.slice(1), el = id && document.getElementById(id);
    if (!el) return;
    var fold = el.tagName === 'DETAILS' ? el : el.classList.contains('sx-card') && el.querySelector('details');
    if (fold) fold.open = true;
  }
  openLinked();
  window.addEventListener('hashchange', openLinked);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) openLinked();
  });

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('sx-live');
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); seen.unobserve(en.target); } });
  }, { threshold: 0.4 });
  document.querySelectorAll('.sx-pic').forEach(function (pic) { seen.observe(pic); });
})();
