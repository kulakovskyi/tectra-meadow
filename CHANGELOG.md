# Changelog

## 1.1.0

- Daily limits on the shared meadow: 1,500 flowers and 3,000 lanterns a day for everyone together; after that visitors see a gentle note and their own flower or lantern still appears for them.

- A shared meadow: flowers planted by every visitor, with the place they came from; live sky lanterns and the number of people on the meadow, through a Cloudflare Worker and a Durable Object.
- A log cabin with chimney smoke, lit windows and an owl on the roof; a campfire with sparks and crackle that you can sit by; a picnic under the cherry tree; a hot-air balloon.
- Goldfish in a clearer lake that come up when you feed them; frogs and an owl at night.
- Snow that buries the grass, with footprints behind you in winter.
- "Use my time and weather": local time and season, and the weather from Open-Meteo if you share your location.
- A cinematic tour and WebXR (VR headsets).
- Fix: the stone path now crosses the stream on a bridge that rests on both banks.
- Fix: everything stands on the ground you see: models are placed on the drawn ground (a finer heightmap), flat things lie along the slope, the cabin and campfire sit on a level pad.
- A picnic table instead of the mat; matte wood and stone on the cabin and campfire.
- A "How to play" dialog that opens on the first visit and explains the shared meadow; Credits moved into it.
- `npm start` no longer tries to reach the local API; `npm run start:shared` does.
- A guided tour offered in a welcome window on every visit, with a glowing marker on each target, camera moves, "Show me", skip step and skip tour; replay it from the help.
- Fish spread out around the food instead of piling up, and are smaller; planted flowers keep a little space between them and no longer double up with the shared ones.

## 1.0.0

- A living meadow rendered with three.js and Angular: wind-swept grass, flowers, a cherry tree on a hill, a lake and a stream with a small bridge, groves, rocks and a stone path.
- Ready-made models with open licenses: Quaternius' Stylized Nature MegaKit and Ultimate Animated Animal Pack, Poly Haven, and Poly by Google.
- Animals that graze, wander, bolt and react when touched: a fox, deer, a stag, horses, a donkey and an alpaca; butterflies and gulls.
- Time of day, weather (rain, mist, a rainbow after rain) and the four seasons with snow in winter.
- Things to do: blow dandelion seeds, plant flowers (remembered between visits), wish on shooting stars, take a walk at eye level.
- Photo mode with looks, depth of field and PNG export.
- A synthesized soundscape: wind, rain, a brook, birds, crickets and a melody that follows the hour.
- CI with deployment to Cloudflare on meadow.tectra-ng.com.
