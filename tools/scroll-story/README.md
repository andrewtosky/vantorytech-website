# 3D pages: source files

The 3D on the homepage and on the Industries page is built from the files in this folder. Nothing here is published: the site only serves the two bundled files.

- `story3d.js` is the homepage story: the scenes, camera moves and labels.
- `industries3d.js` is the Industries page: ten industries along one line, and scrolling moves sideways along it.
- `kit.js` is shared by both: helpers, paint and metal finishes, and the products on the lines. A change here affects both pages, so rebuild both.
- `three/` holds Three.js r187 (MIT licence, see `three/LICENSE.txt`) and the two add-ons the pages use.

## Homepage

- The story's HTML is the `<section class="s3d">` block in `site/index.html`. Its styles are in `site/assets/story3d.css`.
- `site/assets/story3d-loader.js` sets how the story shows, then loads the 3D. Keep its `<script>` tag straight after the story's opening `<section>` tag and do not add `defer`: if it runs later, every chapter flashes up for a moment when the page opens. Visitors without 3D support see the chapters as a plain list, and visitors who turn off motion see one still picture with every chapter listed.

## Industries page

- The words are in the `<section class="ind">` block in `site/industries.html`: one `<article class="ind-panel">` for each stop and one `<div class="ind-pin">` for each label in the scene. Styles are in `site/assets/industries.css`.
- `site/assets/industries-loader.js` works the same way as the homepage loader, so keep its `<script>` tag straight after the opening `<section>` tag too.
- Each industry is one entry in the `SETS` list in `industries3d.js`, in the same order as the panels. To add or remove an industry, change both lists and the number `N`, and change the `935vh` in the styles by 85vh for each stop.
- Links such as `industries.html#dairy-and-eggs` open the page at that industry.
- Some labels only show for a moment, so they are timed to the visitor. `bad` marks the faulty product on a line: until its camera comes into view, that product is always the next one to reach it. At the warehouse stop, the person waits for someone to arrive before stepping towards the forklift.

## Rebuild after editing

From the repository root:

    npx esbuild@0.27.0 tools/scroll-story/story3d.js --bundle --minify --format=esm --legal-comments=eof --outfile=site/assets/story3d.min.js
    npx esbuild@0.27.0 tools/scroll-story/industries3d.js --bundle --minify --format=esm --legal-comments=eof --outfile=site/assets/industries3d.min.js

Then commit the bundled files together with your change.
