# Solutions page pictures: source files

The pictures on the Solutions page are drawn by the files in this folder. Nothing here is published: the site only serves the finished pictures in `site/assets/solutions/`.

- `scenes.js` holds the pictures: one wide view of a whole site, nine product pictures and six small ones.
- `parts.js` holds the building blocks they share: people, conveyors, cameras, a forklift, screens and so on. The products on the lines come from `tools/scroll-story/kit.js`, so they match the homepage.
- `studio.js` is the lighting and camera. It draws each scene many times with small changes and averages the results, which gives the soft shadows.

## Change a picture

1. From the repository root, run `python3 tools/solutions-pictures/server.py` and open the address it prints in Chrome.
2. In the browser console, draw the picture. It is saved in `pictures-out`:

       await make('safety', 1600, 1200, 256)       // product pictures
       await make('site', 2400, 1600, 320)         // the wide one at the top
       await make('mini-robots', 720, 720, 192)    // the small ones

3. Run `python3 tools/solutions-pictures/to-webp.py` to save the web versions, then delete `pictures-out`.

## Labels

The labels are not part of the pictures. They are text in `site/solutions.html`, so they stay sharp and can be reworded without drawing anything again. `--x` and `--y` are the point a label refers to, as a percentage of the picture, and `--lean` moves the label sideways without moving its stem. Styles are in `site/assets/solutions.css`.

## Fold-outs

`site/assets/solutions.js` opens a product's details when someone follows a link to it, such as `solutions.html#quality`. The page works without it.
