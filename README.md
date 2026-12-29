# Dinosaur 360 · 恐龙 360

A 3D dinosaur encyclopedia (Chinese, English or both), phone first, installable.

- The files at the top of this repository (`index.html`, `manifest.webmanifest`, `sw.js`, icons) are the
  installable phone app. Turn on GitHub Pages for the `main` branch to serve it.
- `data/species.js`: one entry per animal (text, facts and the numbers that shape its 3D model).
- `data/extra.js`: periods, events, stories, people, family tree, videos, glossary.
- `src/model.js` (skin, bones, colours), `src/plans.js` (body shapes), `src/viewer.js` (camera and motion),
  `src/extra.js` (skeleton view, scale person), `src/app.js` (pages), `src/popup.js` (in-app links).

## Change something
1. `npm i three@0.169.0 esbuild@0.24.0` somewhere and set `NODE_MODULES` to that `node_modules`.
2. `python3 -I tools/build.py` rebuilds `dist/` and `app/` (needs Pillow); then copy `app/*` to the top folder.
3. After changing a model, add `--thumbs` to re-render the pictures (needs playwright and Chromium:
   set `CHROMIUM` and, if needed, `CHROMIUM_ARGS`).

## Credits
three.js (MIT). Globe picture: NASA-derived imagery from the three-globe package (MIT). Wikipedia text loads
live (CC BY-SA). Maps: OpenStreetMap contributors.

## Not checked
3D shapes are original, to rough proportions, not scientific reconstructions; most colours are guesses.
AI-written text was not fact-checked line by line. Calls are imagined. Wikipedia, map and YouTube
pop-ups could not be tested where this was built. Not tried on a real phone.
