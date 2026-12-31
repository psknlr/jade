# Jade · Our First New Year’s Eve

**To Yu宝宝**  
December 31, 2026 · January 1, 2027

[Visit the castle](https://jade.impf.ai/)

![To Yu • the live castle at midnight](preview.jpg)

This keepsake opens with a transparent Cycles render. Drag the castle to switch to the interactive seven-spire model. The small butterfly, gilded scales, lavender jade, roses and the cresting waves are all part of the sculpture. Open the handwritten letter signed Paris, then choose **Enter the castle**. The hall contains a second, pink seven-tower sculpture with fantasy souvenir notes, a rose-cut heart and 29 flowers.

![The grand staircase](docs/hall.webp)

## Midnight on the Huangpu

[Listen to the original instrumental score](docs/river-waltz.mp3). Tap or drag once to begin. The musical note toggles sound in every scene, including the letter and the game. Music pauses on a hidden tab and remembers a deliberate mute on the device. The sky controls are independent.

The 76-second score opens on piano, brings in chamber strings for the hall and a lighter motif for the puzzle, then plays an orchestral coda with the final fireworks. The reduced-motion ending keeps the quiet theme. To edit the cue points or controls, change `docs/music.js` or `docs/music.css` and run `node src/inline.mjs`.

## A walk through the castle

- Choose **Stairs**, **West wing** or **East wing**. Drag or use the arrow keys to look around. Pinch or scroll to zoom.
- Follow the crystal heart on the landing. Tap the heart or use the button beneath it to find the puzzle. You can tap neighboring jewels or slide one onto the other. A hint is always available.
- One successful match takes the camera back outside for an original fireworks display. The show can be replayed or skipped. Reduced motion uses a still firework.
- The red envelope is for the holder of the private invitation. The public website and repository contain no payment code, redemption URL or invitation. The guest ending shows a personal wish. A checksum pins the intended invitation, and only the recipient’s browser generates the QR code after the finale. The invitation is a bearer link, so anyone who gets a copy of the full link can use it. Never post it in an issue, a screenshot, an analytics tool or a pull request.


## Controls

- Drag to orbit, pinch or scroll to zoom. The rotation button starts or pauses a slow turn.
- With the scene focused, use the arrow keys to orbit, plus and minus to zoom, or Home to return to the front. Escape closes the expanded view or letter.
- The upper-right controls replay the fireworks and pause the night sky. A still composition is available with reduced motion.
- Devices without WebGL 2 use Cycles portraits of the entrance, the staircase and the heart. The puzzle and ending are available in either mode.

## Website

GitHub Pages serves the static files in `docs/` on the main branch. All assets are served from the same origin, including the Meshopt-compressed GLB, local fonts and bundled viewer. There are no analytics or third-party runtime requests. The published website and its repository are public.

Run `python3 -m http.server 8080 --directory docs` from the repository root. The compiled viewer is included. After editing the JavaScript under `src/`, run `npm install` and `npm run build`. To change the note or greeting, edit `src/template.html` and run `node src/inline.mjs`. Layout and effects live in `docs/night.css`, `docs/visit.css`, `docs/letter.js` and `docs/sky.js`. Run the same inlining step after changing them.

## Sculpture

The `blender/` directory contains the procedural modeling sources. Run in a fresh Blender 4.3.2 background process from the repository root. These commands rebuild the high-detail scene and then add assembly controls and five still cameras. The scripts replace their own output, so keep separate copies of any manual edits.

```sh
blender -b --factory-startup --python-exit-code 1 -P blender/castle.py
blender -b blender/out/Violet_Jade_Ocean_Aria.blend --python-exit-code 1 -P blender/assembly.py
```

The display scale is approximately 42 cm tall. The web mesh is a separately optimized version with baked vertex shading. Its color, materials and reflections differ from the offline Cycles portrait. The browser does not require Blender. The hall and keepsake meshes are built on demand by `src/hall.js` and `src/valentine.js`. The still portraits are rendered separately.

The included font licenses are in [fonts/LICENSE.txt](docs/fonts/LICENSE.txt). Three.js, meshoptimizer and QR library notices are in [notices.txt](docs/notices.txt).
