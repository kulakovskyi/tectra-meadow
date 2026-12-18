<p align="center">
  <a href="https://meadow.tectra-ng.com">
    <img src="docs/screens/golden.jpg" alt="Meadow — a cherry tree in bloom on a hill of wind-blown grass and wildflowers at golden hour" width="100%" />
  </a>
</p>

<h1 align="center">Meadow</h1>

<p align="center">
  <b>A living meadow in the browser.</b><br />
  Wind-swept grass, a cherry tree in bloom, deer and a curious fox, rain, rainbows and four seasons — rendered live with three.js and Angular.
</p>

<p align="center">
  <a href="https://meadow.tectra-ng.com"><b>▶ Step into the meadow</b></a>
  &nbsp;·&nbsp;
  <a href="ARCHITECTURE.md">Architecture</a>
  &nbsp;·&nbsp;
  <a href="THIRD_PARTY_LICENSES.md">Credits &amp; licenses</a>
</p>

<p align="center">
  <a href="https://github.com/kulakovskyi/tectra-meadow/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/kulakovskyi/tectra-meadow/actions/workflows/ci.yml/badge.svg" /></a>
  <img alt="Angular 22" src="https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white" />
  <img alt="three.js r187" src="https://img.shields.io/badge/three.js-r187-000000?logo=threedotjs&logoColor=white" />
  <img alt="Nx 24" src="https://img.shields.io/badge/Nx-24-143055?logo=nx&logoColor=white" />
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-3da639" />
</p>

---

## What you can do

- **Take the tour.** Every visit opens with an offer of a short guided tour that points at everything you can do — the grass, the fox, a dandelion, the fish, the campfire and a sky lantern — and moves the camera there; skip a step or the whole tour any time, replay it from the ? button.
- **Touch the grass.** Move the cursor or a finger over the meadow and the grass parts around it.
- **Call the wind.** Click anywhere to send a gust across the hill; petals tear off the cherry tree and drift away.
- **Meet the animals.** A fox, deer, a stag, horses, a donkey and an alpaca graze and wander. Come close and they bolt; click one to say hello.
- **Blow a dandelion.** Click a seed head and watch the seeds float off on the wind.
- **Plant flowers.** Shift-click, or press and hold, to grow a flower — the meadow remembers your garden next time.
- **Take a walk.** Drop to eye level and walk the stone path, cross the little bridge over the stream, wade through the flowers.
- **Change the weather.** Rain with drops ringing on the water and a rainbow when it clears, or a soft morning mist.
- **Change the season.** Cherry blossom in spring, deep green in summer, red and gold in autumn, snow in winter.
- **Stay till night.** Scrub the time of day or let it flow: golden hour, a blue dusk, stars, fireflies and shooting stars to wish on.
- **Share the meadow.** Everyone visits the same meadow: flowers planted by others grow for you too, with the place they were planted from, and you see how many people are here right now.
- **Release a sky lantern.** At night, send a paper lantern up into the stars; everyone on the meadow sees it rise.
- **Sit by the fire.** A log cabin with smoke from the chimney and lit windows at night, a crackling campfire you can sit at, and an owl on the roof.
- **Feed the fish.** Click the lake and goldfish come up to eat. Frogs croak near the water after dark.
- **Have a picnic.** A blanket and a basket wait under the cherry tree; a hot-air balloon drifts far above on clear days.
- **Leave footprints.** In winter the grass lies under the snow and your steps leave a trail behind you.
- **Bring your own sky.** One switch uses your clock and season, and — only if you allow it — the weather where you are.
- **Watch it like a film.** A cinematic tour flies the camera from the tree to the cabin, the lake and the bridge while the day goes by.
- **Step inside in VR.** On a VR headset, walk the meadow in WebXR.
- **Take a photo.** Photo mode hides the interface and adds looks, depth of field and a PNG export.
- **Listen.** Wind, rain, a brook, birds and crickets, and a melody that follows the hour — all synthesized, no audio files.

## Screens

|                                                           |                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Golden hour on the hill](docs/screens/golden.jpg)       | ![A stag in front of a rainbow after the rain](docs/screens/rainbow.jpg) |
| ![Autumn colours](docs/screens/autumn.jpg)                | ![Winter with falling snow](docs/screens/winter.jpg)                     |
| ![Fireflies and stars at night](docs/screens/night.jpg)   | ![The bridge over the stream on a walk](docs/screens/walk.jpg)           |
| ![Photo mode with the Dream look](docs/screens/photo.jpg) | ![The title screen](docs/screens/intro.jpg)                              |

<p align="center"><img src="docs/screens/mobile.jpg" alt="Meadow on a phone" width="300" /></p>

## Controls

| Action                                   | Mouse / keyboard                                                                                         | Touch                         |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Part the grass                           | Move the cursor                                                                                          | Drag a finger                 |
| Send a gust                              | Click the grass                                                                                          | Tap                           |
| Say hello to an animal, blow a dandelion | Click it                                                                                                 | Tap it                        |
| Plant a flower                           | <kbd>Shift</kbd> + click                                                                                 | Press and hold                |
| Wish on a shooting star                  | Click the night sky                                                                                      | Tap the night sky             |
| Look around · come closer                | Drag · scroll                                                                                            | Drag · pinch                  |
| Walk                                     | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Shift</kbd> to run, <kbd>Esc</kbd> to fly back | “Take a walk”, then the stick |
| Photo mode                               | <kbd>P</kbd>                                                                                             | Photo button                  |
| Feed the fish · sit by the fire          | Click the lake · click the campfire                                                                      | Tap                           |
| Sky lantern (at night)                   | <kbd>L</kbd>                                                                                             | Lantern button                |
| Cinematic tour                           | <kbd>C</kbd>, any key to stop                                                                            | Film button, tap to stop      |

## How it is made

- **Ready-made models.** Trees, bushes, grass tufts, flowers, rocks, the stone path and the bridge come from Quaternius' free kits; the animals from his Ultimate Animated Animal Pack; butterflies, gulls and dandelions from Poly by Google. They are optimized with glTF-Transform (meshopt, WebP) and drawn with instancing — thousands of copies in a handful of draw calls.
- **The cherry tree.** A bare tree from the kit, its branches covered in thousands of blossoms cut from the kit's painted flower atlas.
- **Grass and flowers.** Kit tufts and flowers scattered around you in wrapping tiles, plus instanced blades and a ground shaded like grass, so the meadow runs unbroken to the mountains. One wind field in the shaders bends everything: base wind, travelling gusts, your clicks, the cursor and the animals.
- **Light and weather.** A sky shader with sun, moon, clouds and stars drives the sun, ambient light, fog and the environment map. Rain, snow, mist, cloud shadows, a rainbow and sun rays are shader effects.
- **Seasons.** Grass tint, foliage colour, the cherry crown and snow on every model change together.
- **Life.** Animals use their own animations (grazing, walking, galloping, reacting); butterflies and gulls get a wing beat in the vertex shader.
- **The cabin and the camp.** A log cabin, campfire, lanterns, picnic, owl, balloon and goldfish are ready-made models from Poly Pizza; the cabin's window glass is split into its own material at build time so it can glow at night. Smoke and sparks are particles, the fire flickers a point light.
- **The shared meadow.** A Cloudflare Worker in front of the static site with one Durable Object (SQLite): it keeps the last 400 flowers with the visitor's city from Cloudflare (never the address), limits how fast anyone can plant, and relays lanterns and the visitor count over a hibernating WebSocket. Without the API the page works on its own.
- **Your sky.** Local time and season from the clock; with your permission a rounded position asks Open-Meteo for the current weather.
- **Post.** MSAA, a NaN-safe clamp, light shafts, bloom, depth of field in photo mode and a colour grade with looks.
- **Quality.** Three presets; the engine steps down by itself when the frame rate drops.

## Run it

Requires Node 22.12+.

```bash
npm install
npm start          # http://127.0.0.1:4600
npm run api            # optional, second terminal: the shared-meadow API on 4601 (wrangler dev)
npm run start:shared   # instead of npm start, to use that local API through /api
```

| Script                       |                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `npm start`                  | dev server                                                                               |
| `npm run api`                | the Worker with the shared meadow locally; pair it with `npm run start:shared`           |
| `npm run build`              | production build into `dist/apps/meadow`, plus `3rdpartylicenses.txt`                    |
| `npm run check`              | structure check, lint, production build                                                  |
| `npm run models -- <folder>` | re-optimize the models from their downloaded sources (see `scripts/optimize-models.mjs`) |

## Project layout

An Nx monorepo in the style of a large Angular app: the app is a thin shell; the engine and the page live in small, tagged libraries.

```
apps/meadow                       the Angular app shell
apps/meadow-api                   Cloudflare Worker + Durable Object for the shared meadow
libs/meadow-engine/core           types, layout, noise, terrain, path and stream math
libs/meadow-engine/nature         grass, kit models, cherry tree, forest, sky, water, weather, fauna
libs/meadow-engine/audio          the synthesized soundscape
libs/meadow-engine/runtime        MeadowEngine: loop, camera, walking, animals, seasons, weather, quality
libs/meadow-pages/...             app core, experience context, HUD, intro, explore, shell
```

Details and rules: [ARCHITECTURE.md](ARCHITECTURE.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

The interface is built with [tectra](https://tectra-ng.com) Angular components. Models by [Quaternius](https://quaternius.com) (CC0), [Poly Haven](https://polyhaven.com) (CC0) and Poly by Google (CC BY 3.0). Fonts: Fraunces and Inter. Full list in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

## License

[MIT](LICENSE) for the code. Third-party models and fonts keep their own licenses.
