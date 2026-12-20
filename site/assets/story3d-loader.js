// Homepage 3D story: sets how the story shows, and loads the 3D only when a visitor gets near it,
// so the top of the homepage stays quick. Without JavaScript or 3D support the story stays a plain list.
(function () {
  var root = document.querySelector('.s3d');
  if (!root || !('IntersectionObserver' in window)) return;
  var gl = null;
  try { var c = document.createElement('canvas'); gl = c.getContext('webgl2') || c.getContext('webgl'); } catch (e) {}
  if (!gl) return;
  var lose = gl.getExtension('WEBGL_lose_context');
  if (lose) lose.loseContext();
  root.classList.remove('s3d-static');
  root.classList.add('s3d-live');
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('s3d-reduced');
  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    import('/assets/story3d.min.js').catch(function () {
      root.classList.remove('s3d-live', 's3d-reduced');
      root.classList.add('s3d-static');
    });
  }, { rootMargin: '50% 0px' });
  io.observe(root);
})();
