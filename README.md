# Jade · Our First New Year’s Eve

**To Yu宝宝**  
December 31, 2026 · January 1, 2027

[Visit the castle](https://jade.impf.ai/)

This keepsake opens with a transparent Cycles render. Drag the castle to switch to the interactive seven-spire model. The small butterfly, gilded scales, lavender jade, roses and the cresting waves are all part of the sculpture. Open the letter and choose **Light the sky** for a fireworks display.

## Controls

- Drag to orbit, pinch or scroll to zoom. The rotation button starts or pauses a slow turn.
- With the scene focused, use the arrow keys to orbit, plus and minus to zoom, or Home to return to the front. Escape closes the expanded view or letter.
- The upper-right controls replay the fireworks and pause the night sky. A still composition is available with reduced motion.
- Devices without WebGL 2 keep the image, letter, fullscreen view and sky effects.

## Website

GitHub Pages serves the static files in `docs/` on the main branch. All assets are served from the same origin, including the Meshopt-compressed GLB, local fonts and bundled viewer. There are no analytics or third-party runtime requests. The published website and its repository are public.

Run `python3 -m http.server 8080 --directory docs` from the repository root. The compiled viewer is included. After editing `src/orbit.js`, run `npm install` and `npm run build`. To change the note or greeting, edit `src/template.html` and run `node src/inline.mjs`. Layout and sky effects live in `docs/night.css` and `docs/sky.js`. Run the same inlining step after changing them.

## Sculpture

The `blender/` directory contains the procedural modeling sources. Run in a fresh Blender 4.3.2 background process from the repository root. These commands rebuild the high-detail scene and then add assembly controls and five still cameras. The scripts replace their own output, so keep separate copies of any manual edits.

```sh
blender -b --factory-startup --python-exit-code 1 -P blender/castle.py
blender -b blender/out/Violet_Jade_Ocean_Aria.blend --python-exit-code 1 -P blender/assembly.py
```

The display scale is approximately 42 cm tall. The web mesh is a separately optimized version with baked vertex shading. Its color, materials and reflections differ from the offline Cycles portrait. The browser does not require Blender.

The included font licenses are in [fonts/LICENSE.txt](docs/fonts/LICENSE.txt). Three.js and meshoptimizer notices are in [notices.txt](docs/notices.txt).
