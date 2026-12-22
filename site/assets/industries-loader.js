// Industries page: sets how the page shows, then loads the 3D.
// This script sits straight after the section's opening tag, so the layout is set before any text is drawn.
// Without JavaScript or 3D support the page stays a plain list of industries.
(function () {
  var root = document.querySelector('.ind');
  if (!root || !(window.WebGL2RenderingContext || window.WebGLRenderingContext)) return;
  root.classList.remove('ind-static');
  root.classList.add('ind-live');
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('ind-reduced');
  function plainList() {
    root.classList.remove('ind-live', 'ind-reduced');
    root.classList.add('ind-static');
  }
  // the 3D needs the whole section to be in the page; it checks for 3D support itself and falls back to the plain list
  function start() { import('/assets/industries3d.min.js').catch(plainList); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
