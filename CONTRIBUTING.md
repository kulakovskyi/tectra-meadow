# Contributing to Meadow

Thanks for wanting to make the meadow better — new plants, animals, weather, sounds and fixes are all welcome.

## Run it

```bash
git clone https://github.com/kulakovskyi/tectra-meadow.git
cd tectra-meadow
npm install
npm start
```

The dev server runs on http://127.0.0.1:4600. In development the engine is exposed as `window.meadowEngine` for poking around in the console.

## Before you open a pull request

```bash
npm run check
```

runs the structure check, lint (module boundaries, Angular rules, Prettier) and a production build. CI runs the same.

## Where things go

- **`libs/meadow-engine/*`** — three.js code, no Angular: terrain, grass, models, sky, weather, seasons, sound and the frame loop.
- **`libs/meadow-pages/*`** — Angular. A feature never imports another feature; shared code goes into a `shared/` library.
- Read [ARCHITECTURE.md](ARCHITECTURE.md) for the library rules.

## Models

Objects in the scene are ready-made models with open licenses (CC0 or CC BY), not built in code. To add one:

1. Put the source next to the others and add it to `scripts/optimize-models.mjs`.
2. Run `npm run models -- <folder with the sources>`; the optimized file lands in `apps/meadow/public/models`.
3. Credit it in `THIRD_PARTY_LICENSES.md`, add its license text to `licenses/` and add it to the in-app credits (`CREDITS` in the experience context).

## Commits

Conventional commits (`feat: …`, `fix: …`), signed off with `git commit --signoff`.
