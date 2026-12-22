# Homepage 3D story: source files

The 3D story on the homepage is built from the files in this folder. Nothing here is published: the site only serves the bundled file.

- `story3d.js` is the story itself: the scenes, camera moves and labels.
- `three/` holds Three.js r187 (MIT licence, see `three/LICENSE.txt`) and the two add-ons the story uses.
- The story's HTML is the `<section class="s3d">` block in `site/index.html`. Its styles are in `site/assets/story3d.css`.
- `site/assets/story3d-loader.js` sets how the story shows, then loads the 3D. Keep its `<script>` tag straight after the story's opening `<section>` tag and do not add `defer`: if it runs later, every chapter flashes up for a moment when the page opens. Visitors without 3D support see the chapters as a plain list, and visitors who turn off motion see one still picture with every chapter listed.

## Rebuild after editing story3d.js

From the repository root:

    npx esbuild@0.27.0 tools/scroll-story/story3d.js --bundle --minify --format=esm --legal-comments=eof --outfile=site/assets/story3d.min.js

Then commit `site/assets/story3d.min.js` together with your change.
