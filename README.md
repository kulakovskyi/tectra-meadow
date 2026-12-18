<p align="center">
  <img src="docs/screens/golden.jpg" alt="Meadow — a hill of wind-blown grass and wildflowers under a blossoming tree at golden hour" width="100%" />
</p>

<h1 align="center">Meadow</h1>

<p align="center">
  <b>An interactive place in the wind.</b><br />
  Half a million blades of grass, wildflowers, a blossoming tree and a curious fox — rendered live in the browser with three.js and Angular.
</p>

<p align="center">
  <a href="ARCHITECTURE.md">Architecture</a>
  &nbsp;·&nbsp;
  <a href="THIRD_PARTY_LICENSES.md">Credits &amp; licenses</a>
</p>

<p align="center">
  <img alt="Angular 22" src="https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white" />
  <img alt="three.js r187" src="https://img.shields.io/badge/three.js-r187-000000?logo=threedotjs&logoColor=white" />
  <img alt="Nx 24" src="https://img.shields.io/badge/Nx-24-143055?logo=nx&logoColor=white" />
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-3da639" />
</p>

---

## What you can do

- **Touch the grass.** Move the cursor (or a finger) over the meadow and the blades part around it.
- **Call the wind.** Click anywhere to send a gust rolling across the hill; petals tear off the tree and drift away.
- **Take a walk.** Drop to eye level and walk through waist-high grass with <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> — or the on-screen stick on a phone.
- **Stay till night.** Scrub the time of day, or let it flow: golden hour, a blue dusk, stars, a moon and fireflies rising out of the grass.
- **Meet the fox.** It wanders the meadow, follows you on walks and bolts when you come too close.
- **Listen.** Wind, rustling grass, birds by day and crickets by night, with a soft generative melody — all synthesized, no audio files.
- **Frame a shot.** Photo mode hides the interface.

## Screens

|                                                     |                                               |
| --------------------------------------------------- | --------------------------------------------- |
| ![Golden hour on the hill](docs/screens/golden.jpg) | ![The blossoming tree](docs/screens/tree.jpg) |
| ![Noon](docs/screens/noon.jpg)                      | ![Fireflies at night](docs/screens/night.jpg) |
| ![Walking through the grass](docs/screens/walk.jpg) | ![The title screen](docs/screens/intro.jpg)   |

<p align="center"><img src="docs/screens/mobile.jpg" alt="Meadow on a phone" width="300" /></p>

## Controls

| Action         | Mouse / keyboard                                                                                         | Touch                         |
| -------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Part the grass | Move the cursor                                                                                          | Drag a finger                 |
| Send a gust    | Click                                                                                                    | Tap                           |
| Look around    | Drag                                                                                                     | Drag                          |
| Come closer    | Scroll                                                                                                   | Pinch                         |
| Walk           | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Shift</kbd> to run, <kbd>Esc</kbd> to fly back | “Take a walk”, then the stick |
| Photo mode     | <kbd>P</kbd>                                                                                             | Photo button                  |

## How it is made

Almost everything is generated in code at start-up; the only downloaded pieces are a few small models: the fox, a boulder, a fallen trunk, and grass tufts and flowers.

- **Grass** — hand-sculpted grass tufts from Quaternius' Stylized Nature MegaKit, scattered by the thousand around you and lit and swayed by our own shader, mixed with instanced blades that travel with the camera in a wrapping tile: slim curved blades up close, a low, soft fuzz of five-blade tufts further away that lies lower with distance. The ground under them is shaded with the same colour, light and wind waves as the blades, so the meadow runs unbroken to the mountains. Height comes from a half-float heightmap texture; bending, gusts, the cursor and obstacles are one wind field evaluated in the vertex shader.
- **Flowers** — two flower models from the same kit; each one picks one of five hand-painted blossoms from the kit's atlas, so the meadow mixes peach, violet, pink, red and yellow, all swaying with the same wind.
- **Tree** — a recursive branch generator ends every branch in sprigs; blossoms and leaves grow on those sprigs, and wood and foliage share one sway function so nothing floats.
- **Sky** — a single shader: gradient, sun and moon discs, drifting clouds, stars; the sun drives the directional light, the hemisphere light, fog and a PMREM environment.
- **Light and depth** — broad patches of lush, lime and golden grass, cloud shadows drifting with the wind, and groves of round trees on the plains around the hill.
- **Life** — butterflies, birds, falling petals and fireflies are instanced sprites; the fox is a rigged glTF model with an `AnimationMixer`.
- **Post** — MSAA, a NaN-safe clamp, bloom and a colour grade with vignette and film grain.
- **Quality** — three presets; the engine steps down by itself when the frame rate drops.

## Run it

Requires Node 22.12+.

```bash
npm install
npm start          # http://127.0.0.1:4600
```

| Script           |                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------- |
| `npm start`      | dev server                                                                         |
| `npm run build`  | production build into `dist/apps/meadow`, plus `3rdpartylicenses.txt`              |
| `npm run check`  | structure check, lint, production build                                            |
| `npm run models` | re-optimize the glTF models from their sources (see `scripts/optimize-models.mjs`) |

## Project layout

An Nx monorepo in the style of a large Angular app: the app is a thin shell; the engine and the page live in small, tagged libraries.

```
apps/meadow                       the Angular app shell
libs/meadow-engine/core           types, layout, noise, terrain math
libs/meadow-engine/nature         grass, flowers, tree, sky, water, fauna
libs/meadow-engine/audio          the synthesized soundscape
libs/meadow-engine/runtime        MeadowEngine: loop, camera, walking, quality
libs/meadow-pages/...             app core, experience context, HUD, intro, explore, shell
```

Details and rules: [ARCHITECTURE.md](ARCHITECTURE.md).

## Credits

The interface is built with [tectra](https://tectra-ng.com) Angular components. Fonts: Fraunces and Inter. Grass tufts and flowers are from Quaternius' [Stylized Nature MegaKit](https://quaternius.com/packs/stylizednaturemegakit.html) (CC0); the boulder and fallen trunk are from [Poly Haven](https://polyhaven.com) (CC0); the fox is the Khronos glTF sample by PixelMannen (CC0), tomkranis and @AsoboStudio / @scurest (CC BY 4.0). Full list in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

## License

[MIT](LICENSE) for the code. Third-party assets keep their own licenses.
