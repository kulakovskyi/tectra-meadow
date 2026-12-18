# Architecture

An Nx integrated monorepo. The app is only a shell; everything else lives in small libraries with one barrel each, tagged by **type** and **scope** and guarded by `@nx/enforce-module-boundaries` and `scripts/check-structure.mjs`.

```
apps/meadow                                          type:app      main.ts, app.component, app.config, app.routes, environments
apps/meadow-api                                      type:app      Cloudflare Worker: serves the static site, routes /api/* to the SharedMeadow Durable Object (SQLite flowers, live socket)
libs/
  meadow-engine/                                     three.js, no Angular
    core      @meadow-engine/core                    type:util     engine types, world layout (hill, lake, path, stream, bridge), GLSL noise + wind field, terrain height
    nature    @meadow-engine/nature                  type:util     Terrain, GrassField, ClumpField (kit tufts and flowers), KitScatter + Forest (kit models), KitBlossomTree, SkyDome, Mountains, Lake/stream, Rain, Rainbow, Dandelions, Planter, Seeds, ShootingStars, Homestead (cabin, campfire, picnic), FishSchool, Owl, Balloon, SkyLanterns, Emitter, Footprints, butterflies, gulls, petals, fireflies
    audio     @meadow-engine/audio                   type:util     Soundscape: wind, rustle, birds, crickets, generative notes
    runtime   @meadow-engine/runtime                 type:util     MeadowEngine: loop, sky cycle, weather, seasons, camera (intro, orbit, walk, cinema, WebXR), animals, input, quality, post (god rays, bokeh, grade)
  meadow-pages/
    shared/app-core                    @meadow-pages/shared/app-core                         type:shared   provideMeadowCore(): router, tectra theme, icons
    experience/shared/experience-context @meadow-pages/experience/shared/experience-context  type:shared   ExperienceContextService (signals, owns the engine), SharedMeadowService (API + socket), live sky (time, season, Open-Meteo), hints, credits
    experience/shared/hud              @meadow-pages/experience/shared/hud                   type:shared   brand bar, control dock, credits modal
    experience/features/intro          @meadow-pages/experience/intro                        type:feature  title screen with loading progress
    experience/features/explore        @meadow-pages/experience/explore                      type:feature  hint strip, walk overlay with touch stick
    experience/features/tour           @meadow-pages/experience/tour                         type:feature  guided first-visit tour: step card and a marker that follows landmarks on screen
    experience/shell                   @meadow-pages/experience/shell                        type:shell    EXPERIENCE_ROUTES + layout with the canvas; loads features with @defer
```

## Data flow

```
ExperienceLayoutComponent ── provides ──▶ ExperienceContextService ── owns ──▶ MeadowEngine (three.js)
        │                                   ▲  signals: hour, wind, sound, mode…        │
        │                                   └──────── events: telemetry, mode, interacted ┘
        └── @defer ──▶ intro / explore features, HUD — read and write the service's signals only
```

The engine knows nothing about Angular. The page talks to it only through `ExperienceContextService`: effects push signal changes in (`setHour`, `setWind`, `setSound`…), engine events come back as signals (`telemetry`, `mode`). Effects call the engine inside `untracked` so nothing loops.

## Dependency rules

| From    | May import                               |
| ------- | ---------------------------------------- |
| app     | shell, shared, ui, util                  |
| shell   | shell, feature, shared, ui, util         |
| feature | shared, ui, util — never another feature |
| shared  | shared, ui, util                         |
| util    | util                                     |

Scope `meadow` may import `meadow` and `shared`.

## Library rules

- One barrel per library: `src/index.ts` with one `export *` per file; aliases live in `tsconfig.base.json`.
- `src/lib/` holds only `modules/`, `modals/`, `services/`, `types/`, `data/`, `pipes/`, `providers/`, `directives/`, `routes/`, `tokens/`, `functions/`, `classes/`.
- Components: `modules/<name>/<name>.component.{ts,html,scss}`, standalone, OnPush, `templateUrl` + `styleUrl`, `input()` / `output()`, `inject()` in fields.
- Types only in `types/*.interface.ts`; constants and shaders in `data/*.data.ts`.
- State lives in services with signals. Page services are provided by the shell layout (`provideExperienceContext()`), never `providedIn: 'root'`.
- No comments in code or styles; JSDoc only on public engine classes and interfaces.

## Models

Objects in the scene are ready-made models with open licenses, not built in code. `scripts/optimize-models.mjs` turns the downloaded sources into compressed `.glb` files under `apps/meadow/public/models`; the engine loads them with `GLTFLoader` + meshopt and draws repeated ones with instancing (`KitScatter`, `ClumpField`, `ModelPool`). Shader hooks add wind sway, season tints and snow on top of the models' own materials.

## Rendering notes

- Grass and flowers follow the camera in wrapping tiles, so their cost does not grow with the size of the world.
- All moving vegetation reads one wind field (`WIND_GLSL` in core): base wind, travelling gusts, click gusts, the cursor and obstacles (boulders, logs, the trunk).
- The tree's wood and foliage call the same `treeSway()`, so leaves stay on their sprigs.
- Quality presets (`QUALITY_PRESETS`) set pixel ratio, instance counts, shadow map size and MSAA; the engine steps down when the frame rate stays low.

## Checks

```bash
npm run check:structure   # scripts/check-structure.mjs
npm run lint              # nx run-many -t lint (module boundaries, Angular rules, Prettier)
npm run build             # nx build meadow + publish licenses
```
