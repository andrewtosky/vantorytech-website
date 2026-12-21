// Homepage 3D story: sets how the story shows, then loads the 3D.
// This script sits straight after the story's opening tag, so the layout is set before any chapter text is drawn.
// (When it ran later, every chapter flashed up for a moment and the headlines faded out on top of each other.)
// Without JavaScript or 3D support the story stays a plain list.
(function () {
  var root = document.querySelector('.s3d');
  if (!root || !('IntersectionObserver' in window) || !(window.WebGL2RenderingContext || window.WebGLRenderingContext)) return;
  root.classList.remove('s3d-static');
  root.classList.add('s3d-live');
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('s3d-reduced');
  function plainList() {
    root.classList.remove('s3d-live', 's3d-reduced');
    root.classList.add('s3d-static');
  }
  // the 3D needs the whole story to be in the page; it checks for 3D support itself and falls back to the plain list
  function start() {
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      import('/assets/story3d.min.js').catch(plainList);
    }, { rootMargin: '50% 0px' });
    io.observe(root);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
