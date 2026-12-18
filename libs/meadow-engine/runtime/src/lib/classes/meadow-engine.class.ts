import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { Soundscape } from '@meadow-engine/audio';
import {
  BOULDERS,
  bridgeDeck,
  clamp,
  damp,
  EngineEvents,
  isUnderWater,
  LAKE,
  Landmark,
  ScreenPoint,
  lerp,
  LOGS,
  OBSTACLES,
  OBSTACLE_SLOTS,
  Placement,
  QualityLevel,
  smoothstep,
  wrapAngle,
  STREAM,
  STREAM_HALF_WIDTH,
  streamDistance,
  groundHeight,
  TREE,
  SeasonKind,
  ViewMode,
  WeatherKind,
} from '@meadow-engine/core';
import {
  KitBlossomTree,
  modelShape,
  ribbonGeometry,
  addWingBeat,
  FOLIAGE_TINT_FRAGMENT,
  FOLIAGE_TINT_PARS,
  floatGeometry,
  Birds,
  Butterflies,
  FallingPetals,
  FaunaFrame,
  Fireflies,
  bakeClump,
  ClumpField,
  GrassField,
  Lake,
  Dandelions,
  Homestead,
  FishSchool,
  Balloon,
  Owl,
  SkyLanterns,
  Emitter,
  Footprints,
  PropModels,
  Planter,
  Seeds,
  ShootingStars,
  Rain,
  Rainbow,
  Forest,
  ForestModels,
  Mountains,
  NatureContext,
  SharedUniforms,
  SkyDome,
  Terrain,
} from '@meadow-engine/nature';
import {
  DAY_SECONDS,
  EXPLORE_ORBIT,
  EXPLORE_TARGET,
  EYE_HEIGHT,
  INTRO_ORBIT,
  INTRO_SECONDS,
  MID_TILE,
  MID_TUFT,
  CLUMP_TILE,
  FLOWER_TILE,
  FOREST_MODELS,
  ANIMALS,
  RAINBOW_SECONDS,
  MAIN_TREE_URL,
  PETAL_SCALE,
  PETAL_TINT,
  PETAL_URL,
  BUTTERFLY_URL,
  GULL_URL,
  DANDELION_URL,
  PLANTED_FLOWER_URL,
  LONG_PRESS_MS,
  PROP_MODELS,
  CINEMA_SHOTS,
  CINEMA_FOLLOW,
  FLIGHT_MIN_SECONDS,
  FLIGHT_MAX_SECONDS,
  FLIGHT_SAMPLES,
  FLIGHT_CLEARANCE,
  CAMERA_FLOOR,
  CAMERA_FLOOR_SOFTNESS,
  SMOKE,
  SPARKS,
  KIT_FLOWERS,
  KIT_GRASS,
  NEAR_TILE,
  QUALITY_PRESETS,
  START_HOUR,
  WALK_LIMIT,
  WALK_SPEED,
} from '../data/quality.data';
import { GODRAYS_SHADER, GRADE_SHADER, SANITIZE_SHADER } from '../data/post-shader.data';
import { raycastTerrain } from '../functions/terrain-ray.function';
import { CameraFlight, KitPlant, OrbitState, QualityPreset } from '../types/runtime.interface';
import { orbitPosition } from '../functions/orbit.function';
import { Animal } from './animal.class';
import { DECIDUOUS, SEASONS } from '../data/season.data';
import { SkyCycle } from './sky-cycle.class';

/** The meadow: renders the world, runs the day, the wind and the animals, and turns pointer, keys and touch into interaction. */
export class MeadowEngine {
  readonly sound = new Soundscape();
  mode: ViewMode = 'loading';

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(50, 1, 0.1, 4000);
  private readonly uniforms: SharedUniforms;
  private readonly timer = new THREE.Timer();
  private preset: QualityPreset;
  private composer!: EffectComposer;
  private bloom!: UnrealBloomPass;
  private grade!: ShaderPass;
  private sky!: SkyCycle;
  private skyDome!: SkyDome;
  private terrain!: Terrain;
  private nearGrass!: GrassField;
  private midGrass!: GrassField;
  private readonly plants: { field: ClumpField; plant: KitPlant }[] = [];
  private forest?: Forest;
  private flowerAtlas: THREE.Texture | null = null;
  private rain!: Rain;
  private rainbow!: Rainbow;
  private weather: WeatherKind = 'clear';
  private rainLevel = 0;
  private mistLevel = 0;
  private rainbowTimer = 0;
  private godrays!: ShaderPass;
  private bokeh!: BokehPass;
  private photoFilter = 0;
  private captureRequest: ((blob: Blob | null) => void) | null = null;
  private readonly sunScreen = new THREE.Vector3();
  private season: SeasonKind = 'spring';
  private dandelions?: Dandelions;
  private homestead?: Homestead;
  private fish?: FishSchool;
  private balloon?: Balloon;
  private owl?: Owl;
  private lanterns?: SkyLanterns;
  private smoke?: Emitter;
  private sparks?: Emitter;
  private sitting = false;
  private cinemaShot = 0;
  private cinemaTime = 0;
  private cinemaFlowed = false;
  private readonly rig = new THREE.Group();
  private flight: CameraFlight | null = null;
  private readonly footprints = new Footprints();
  private planter?: Planter;
  private seeds!: Seeds;
  private stars!: ShootingStars;
  private readonly petalTint = { value: new THREE.Color(PETAL_TINT) };
  private readonly seasonColor = new THREE.Color();
  private tree!: KitBlossomTree;
  private petalShape!: { geometry: THREE.BufferGeometry; material: THREE.Material };
  private petals!: FallingPetals;
  private butterflies!: Butterflies;
  private fireflies!: Fireflies;
  private birds!: Birds;
  private readonly animals: Animal[] = [];
  private running = false;
  private frame = 0;
  private time = 0;
  private hour = START_HOUR;
  private timeFlows = false;
  private windStrength = 0.5;
  private readonly windDir = new THREE.Vector2(0.82, -0.57);
  private windAngle = Math.atan2(-0.57, 0.82);
  private readonly gusts: { x: number; z: number; start: number; strength: number }[] = [];
  private readonly target = new THREE.Vector3(EXPLORE_TARGET.x, EXPLORE_TARGET.y, EXPLORE_TARGET.z);
  private readonly targetGoal = this.target.clone();
  private readonly orbit: OrbitState = { ...INTRO_ORBIT };
  private readonly orbitGoal: OrbitState = { ...EXPLORE_ORBIT };
  private introTime = 0;
  private idleTime = 0;
  private readonly walker = new THREE.Vector3(0, 0, 12);
  private yaw = Math.PI;
  private pitch = -0.05;
  private readonly keys = new Set<string>();
  private readonly virtualMove = new THREE.Vector2();
  private readonly pointerNdc = new THREE.Vector2();
  private pointerInside = false;
  private pointerWorld: THREE.Vector3 | null = null;
  private pointerSpeed = 0;
  private readonly activePointers = new Map<
    number,
    { x: number; y: number; startX: number; startY: number; moved: boolean; downAt: number }
  >();
  private pinchDistance = 0;
  private readonly raycaster = new THREE.Raycaster();
  private fpsFrames = 0;
  private fpsTime = 0;
  private fps = 60;
  private telemetryTimer = 0;
  private slowSeconds = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly events: EngineEvents,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const coarse = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
    this.preset = QUALITY_PRESETS[coarse ? 'medium' : 'high'];
    this.uniforms = {
      uTime: { value: 0 },
      uWindDir: { value: this.windDir },
      uWindStrength: { value: this.windStrength },
      uPushers: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
      uGusts: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
      uObstacles: {
        value: Array.from({ length: OBSTACLE_SLOTS }, (_, i) =>
          OBSTACLES[i] ? new THREE.Vector4(OBSTACLES[i].x, OBSTACLES[i].z, OBSTACLES[i].radius, 0) : new THREE.Vector4(),
        ),
      },
      uRain: { value: 0 },
      uMist: { value: 0 },
      uSeasonTint: { value: new THREE.Color(1, 1, 1) },
      uSnow: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color() },
      uAmbient: { value: new THREE.Color() },
      uZenith: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uNight: { value: 0 },
      uGrassRoot: { value: new THREE.Color() },
      uGrassTip: { value: new THREE.Color() },
      uTreeShadow: { value: new THREE.Vector4(TREE.x, TREE.z, 9, 0.55) },
    };
  }

  get bladeCount(): number {
    return (this.nearGrass?.mesh.geometry.instanceCount ?? 0) + (this.midGrass?.mesh.geometry.instanceCount ?? 0) * MID_TUFT;
  }

  async init(progress: (value: number, label: string) => void): Promise<void> {
    const steps: [string, () => void | Promise<void>][] = [
      ['Shaping the hills', () => this.buildLand()],
      ['Growing the grass', () => this.buildGrass()],
      ['Planting flowers and tufts', () => this.plantMeadow()],
      ['Growing the woods', () => this.growForest()],
      ['Lighting the campfire', () => this.buildHomestead()],
      ['Raising the blossom tree', () => this.buildTree()],
      ['Painting the sky', () => this.buildSky()],
      ['Waking the butterflies', () => this.buildFauna()],
      ['Inviting the fox and the deer', () => this.loadModels()],
      ['Letting the wind in', () => this.buildPost()],
    ];
    for (let i = 0; i < steps.length; i++) {
      progress(i / steps.length, steps[i][0]);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await steps[i][1]();
    }
    this.resize();
    this.updateCamera(0.016);
    this.sky.update(this.hour, this.target);
    this.renderer.compile(this.scene, this.camera);
    this.composer.render();
    progress(1, 'Ready');
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointercancel', this.onPointerUp);
    this.canvas.addEventListener('pointerleave', this.onPointerLeave);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.mode = 'loading';
    this.running = true;
    this.loop();
  }

  start(): void {
    this.sound.start();
    this.setMode('intro');
    this.introTime = 0;
  }

  setHour(hour: number): void {
    this.hour = clamp(hour, 0, 24);
  }

  getHour(): number {
    return this.hour;
  }

  setTimeFlow(flow: boolean): void {
    this.timeFlows = flow;
  }

  setWind(strength: number): void {
    this.windStrength = clamp(strength, 0, 1.6);
  }

  setWeather(kind: WeatherKind): void {
    if (this.weather === 'rain' && kind !== 'rain' && this.sky.elevation > 2) this.rainbowTimer = RAINBOW_SECONDS;
    this.weather = kind;
  }

  setSeason(kind: SeasonKind): void {
    this.season = kind;
    const look = SEASONS[kind];
    if (this.forest) for (const tint of this.forest.foliage) tint.material.visible = !(look.bare && DECIDUOUS.includes(tint.kind));
    if (this.petals) this.petals.mesh.visible = look.falling !== null;
    this.applyQuality();
  }

  setPhoto(active: boolean, depthOfField: boolean, filter: number): void {
    this.bokeh.enabled = active && depthOfField;
    this.photoFilter = active ? filter : 0;
  }

  capture(): Promise<Blob | null> {
    return new Promise((resolve) => (this.captureRequest = resolve));
  }

  setSound(enabled: boolean): void {
    this.sound.setEnabled(enabled);
  }

  setVirtualMove(x: number, y: number): void {
    this.virtualMove.set(x, y);
  }

  setQuality(level: QualityLevel): void {
    this.preset = QUALITY_PRESETS[level];
    this.applyQuality();
  }

  enterWalk(): void {
    if (this.mode === 'walk') return;
    const from = this.camera.position.clone();
    const ground = raycastTerrain(new THREE.Ray(from, this.target.clone().sub(from).normalize())) ?? this.target.clone();
    this.walker.set(ground.x, 0, ground.z);
    if (isUnderWater(this.walker.x, this.walker.z) || this.blocked(this.walker.x, this.walker.z)) this.walker.set(0, 0, 12);
    this.yaw = Math.atan2(this.target.x - this.walker.x, this.target.z - this.walker.z) + Math.PI;
    this.pitch = -0.04;
    this.setMode('walk');
  }

  exitWalk(): void {
    if (this.mode !== 'walk') return;
    this.targetGoal.set(this.walker.x, groundHeight(this.walker.x, this.walker.z) + 2, this.walker.z);
    this.orbitGoal.azimuth = this.yaw + Math.PI;
    this.orbitGoal.elevation = 0.18;
    this.orbitGoal.distance = 22;
    this.orbit.azimuth = this.orbitGoal.azimuth;
    this.orbit.elevation = 0.02;
    this.orbit.distance = 2;
    this.target.copy(this.targetGoal);
    this.setMode('explore');
  }

  landmark(name: Landmark): THREE.Vector3 | null {
    if (name === 'grass')
      return this.mode === 'walk' ? this.walker.clone() : this.target.clone().setY(groundHeight(this.target.x, this.target.z));
    if (name === 'tree') return new THREE.Vector3(TREE.x, groundHeight(TREE.x, TREE.z) + 5, TREE.z);
    if (name === 'campfire') return this.homestead?.fire.clone() ?? null;
    if (name === 'lake') return new THREE.Vector3(LAKE.x - LAKE.radius * 0.55, LAKE.level, LAKE.z - LAKE.radius * 0.2);
    if (name === 'fox') {
      const fox = this.animals.find((animal) => animal.spec.url.includes('fox'));
      return fox ? fox.position.clone().setY(fox.position.y + fox.spec.height * 0.6) : null;
    }
    const heads = this.dandelions?.heads ?? [];
    const from = this.target;
    return (
      heads
        .reduce<THREE.Vector3 | null>((best, head) => (!best || head.distanceTo(from) < best.distanceTo(from) ? head : best), null)
        ?.clone() ?? null
    );
  }

  screenPoint(world: THREE.Vector3): ScreenPoint {
    const projected = world.clone().project(this.camera);
    const size = this.renderer.getSize(new THREE.Vector2());
    return {
      x: ((projected.x + 1) / 2) * size.x,
      y: ((1 - projected.y) / 2) * size.y,
      visible: projected.z < 1 && Math.abs(projected.x) < 1.05 && Math.abs(projected.y) < 1.05,
    };
  }

  focusOn(name: Landmark): void {
    const point = this.landmark(name);
    if (!point) return;
    if (this.mode === 'cinema') this.exitCinema();
    if (this.mode === 'walk') this.exitWalk();
    if (this.mode === 'intro') this.setMode('explore');
    const close = name === 'lake' ? 22 : name === 'campfire' ? 15 : name === 'tree' ? 30 : 8.5;
    const toPoint = Math.atan2(this.camera.position.x - point.x, this.camera.position.z - point.z);
    this.targetGoal.set(point.x, name === 'lake' ? LAKE.level + 1 : point.y, point.z);
    this.orbitGoal.azimuth = this.orbit.azimuth + wrapAngle(toPoint - this.orbit.azimuth);
    this.orbitGoal.elevation = name === 'lake' ? 0.32 : name === 'campfire' ? 0.22 : 0.42;
    this.orbitGoal.distance = close;
    const travel = this.target.distanceTo(this.targetGoal);
    this.flight = {
      fromTarget: this.target.clone(),
      fromPosition: this.camera.position.clone(),
      toOrbit: { ...this.orbitGoal },
      lift: this.flightLift(this.camera.position, orbitPosition(this.targetGoal, this.orbitGoal), travel),
      time: 0,
      seconds: clamp(1.8 + travel / 22, FLIGHT_MIN_SECONDS, FLIGHT_MAX_SECONDS),
    };
    this.idleTime = 0;
  }

  enterCinema(): void {
    if (this.mode === 'loading' || this.mode === 'intro' || this.mode === 'cinema') return;
    if (this.mode === 'walk') this.exitWalk();
    this.cinemaFlowed = this.timeFlows;
    this.timeFlows = true;
    this.cinemaShot = 0;
    this.cinemaTime = 0;
    this.setMode('cinema');
  }

  exitCinema(): void {
    if (this.mode !== 'cinema') return;
    this.timeFlows = this.cinemaFlowed;
    Object.assign(this.orbitGoal, this.orbit);
    this.targetGoal.copy(this.target);
    this.idleTime = 0;
    this.setMode('explore');
  }

  static async vrSupported(): Promise<boolean> {
    try {
      return (await navigator.xr?.isSessionSupported('immersive-vr')) ?? false;
    } catch {
      return false;
    }
  }

  async enterVR(): Promise<boolean> {
    if (!(await MeadowEngine.vrSupported()) || !navigator.xr) return false;
    const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
    if (this.mode === 'cinema') this.exitCinema();
    if (this.mode !== 'walk') this.enterWalk();
    this.renderer.xr.enabled = true;
    this.renderer.xr.setReferenceSpaceType('local-floor');
    this.scene.add(this.rig);
    this.rig.add(this.camera);
    await this.renderer.xr.setSession(session);
    cancelAnimationFrame(this.frame);
    this.renderer.setAnimationLoop(this.loop);
    session.addEventListener('end', () => {
      this.renderer.setAnimationLoop(null);
      this.renderer.xr.enabled = false;
      this.scene.add(this.camera);
      this.camera.position.set(this.walker.x, this.walker.y + EYE_HEIGHT, this.walker.z);
      this.scene.remove(this.rig);
      this.resize();
      if (this.running) this.frame = requestAnimationFrame(this.loop);
    });
    return true;
  }

  gustAt(x: number, z: number, strength = 1): void {
    this.gusts.unshift({ x, z, start: this.time, strength });
    this.gusts.length = Math.min(this.gusts.length, 6);
    const point = new THREE.Vector3(x, groundHeight(x, z), z);
    if (point.distanceTo(new THREE.Vector3(TREE.x, point.y, TREE.z)) < 30) this.petals.burst(point, 120);
    else this.petals.burst(point, 30);
    for (const animal of this.animals) animal.startle(point);
    this.sound.whoosh(strength);
    this.events.interacted('gust');
  }

  dispose(): void {
    this.running = false;
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.sound.dispose();
    this.sky?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }

  private context(): NatureContext {
    return { uniforms: this.uniforms, heightMap: this.terrain.heightMap, camera: this.camera };
  }

  private buildLand(): void {
    this.terrain = new Terrain(this.uniforms);
    this.scene.add(this.terrain.mesh);
    this.sky = new SkyCycle(this.renderer, this.scene, this.uniforms);
  }

  private buildGrass(): void {
    this.nearGrass = new GrassField(
      this.context(),
      {
        count: QUALITY_PRESETS.high.nearGrass,
        tile: NEAR_TILE,
        fadeStart: NEAR_TILE * 0.4,
        fadeInner: 0,
        height: [0.45, 1.05],
        width: [0.04, 0.068],
      },
      11,
    );
    this.midGrass = new GrassField(
      this.context(),
      {
        count: QUALITY_PRESETS.high.midGrass,
        tile: MID_TILE,
        fadeStart: MID_TILE * 0.3,
        fadeInner: NEAR_TILE * 0.42,
        height: [0.18, 0.34],
        width: [0.055, 0.09],
        softRoot: 1,
        flatten: 0.5,
        taper: 0.92,
        tuft: MID_TUFT,
        segments: 3,
      },
      23,
    );
    this.scene.add(this.nearGrass.mesh, this.midGrass.mesh);
    this.applyQuality();
  }

  private async plantMeadow(): Promise<void> {
    const loader = this.gltfLoader();
    const plant = async (kit: KitPlant, flowers: boolean, seed: number) => {
      const gltf = await loader.loadAsync(kit.url).catch((error: unknown) => {
        console.warn(`Could not load ${kit.url}`, error);
        return null;
      });
      if (!gltf) return;
      const count = flowers ? Math.round((kit.share ?? 0) * QUALITY_PRESETS.high.flowers) : (kit.count ?? 0);
      const tile = flowers ? FLOWER_TILE : CLUMP_TILE;
      const clump = bakeClump(gltf);
      if (flowers && clump.petals) this.flowerAtlas ??= clump.petals;
      const field = new ClumpField(this.context(), clump, { count, tile, fadeStart: tile * 0.34, scale: kit.scale, flowers }, seed);
      this.plants.push({ field, plant: kit });
      this.scene.add(field.mesh);
    };
    await Promise.all([
      ...KIT_GRASS.map((kit, i) => plant(kit, false, 101 + i)),
      ...KIT_FLOWERS.map((kit, i) => plant(kit, true, 201 + i)),
    ]);
    this.applyQuality();
  }

  private async growForest(): Promise<void> {
    const loader = this.gltfLoader();
    const kinds = Object.keys(FOREST_MODELS) as (keyof ForestModels)[];
    const loaded = await Promise.all(
      kinds.map((kind) =>
        Promise.all(
          FOREST_MODELS[kind].map((url) =>
            loader.loadAsync(url).catch((error: unknown) => {
              console.warn(`Could not load ${url}`, error);
              return null;
            }),
          ),
        ),
      ),
    );
    const models = Object.fromEntries(
      kinds.map((kind, i) => [kind, loaded[i].filter((gltf): gltf is GLTF => gltf !== null)]),
    ) as unknown as ForestModels;
    this.forest = new Forest(models, this.uniforms);
    this.scene.add(this.forest.group);
  }

  private async buildHomestead(): Promise<void> {
    const loader = this.gltfLoader();
    const names = Object.keys(PROP_MODELS) as (keyof PropModels)[];
    const loaded = await Promise.all(names.map((name) => loader.loadAsync(PROP_MODELS[name])));
    const models = Object.fromEntries(names.map((name, i) => [name, loaded[i]])) as unknown as PropModels;
    this.homestead = new Homestead(models, this.uniforms);
    this.fish = new FishSchool(models.fish);
    this.balloon = new Balloon(models.balloon);
    this.owl = new Owl(models.owl, this.homestead.perch);
    this.lanterns = new SkyLanterns(models.paperlantern);
    this.smoke = new Emitter(SMOKE);
    this.sparks = new Emitter(SPARKS);
    this.scene.add(
      this.footprints.mesh,
      this.homestead.group,
      this.fish.group,
      this.balloon.root,
      this.owl.root,
      this.lanterns.group,
      this.smoke.points,
      this.sparks.points,
    );
  }

  releaseLantern(): void {
    if (!this.lanterns) return;
    const ahead = this.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
    const at = (this.mode === 'walk' ? this.walker.clone() : this.target.clone()).addScaledVector(ahead, this.mode === 'walk' ? 7 : 0);
    this.releaseLanternAt(at.x, at.z);
    this.events.interacted('lantern');
    this.events.lanternReleased?.(at.x, at.z);
  }

  releaseLanternAt(x: number, z: number): void {
    this.lanterns?.release(new THREE.Vector3(x, groundHeight(x, z) + 1.2, z));
  }

  private gltfLoader(): GLTFLoader {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    return loader;
  }

  private async buildTree(): Promise<void> {
    const loader = this.gltfLoader();
    const [tree, petal] = await Promise.all([loader.loadAsync(MAIN_TREE_URL), loader.loadAsync(PETAL_URL)]);
    this.tree = new KitBlossomTree(tree, this.flowerAtlas, this.uniforms);
    this.scene.add(this.tree.group);
    let petalMesh: THREE.Mesh | null = null;
    petal.scene.traverse((object) => {
      if (!petalMesh && (object as THREE.Mesh).isMesh) petalMesh = object as THREE.Mesh;
    });
    const mesh = petalMesh as THREE.Mesh | null;
    if (!mesh) throw new Error('The petal model has no mesh');
    const geometry = floatGeometry(mesh);
    geometry.center();
    geometry.scale(PETAL_SCALE, PETAL_SCALE, PETAL_SCALE);
    const material = (mesh.material as THREE.MeshStandardMaterial).clone();
    material.vertexColors = false;
    material.side = THREE.DoubleSide;
    material.alphaTest = 0.4;
    material.color.set('#ffffff');
    material.emissive.set('#3a1c24');
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uFoliageTint: this.petalTint, uFoliageMix: { value: 1 } });
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${FOLIAGE_TINT_PARS}`)
        .replace('#include <map_fragment>', FOLIAGE_TINT_FRAGMENT);
    };
    this.petalShape = { geometry, material };
  }

  private buildSky(): void {
    this.skyDome = new SkyDome(this.uniforms);
    this.rain = new Rain(this.uniforms, this.preset.level === 'low' ? 2500 : 6000);
    this.rainbow = new Rainbow();
    this.scene.add(
      this.skyDome.mesh,
      new Mountains(this.uniforms, this.sky.fog.color).group,
      new Lake(this.context()).mesh,
      new Lake(this.context(), ribbonGeometry(STREAM, STREAM_HALF_WIDTH * 2.4)).mesh,
      this.rain.mesh,
      this.rainbow.mesh,
    );
  }

  private async buildFauna(): Promise<void> {
    this.petals = new FallingPetals(700, this.tree.clusters, this.petalShape);
    const loader = this.gltfLoader();
    const [butterfly, gull, dandelion, flower] = await Promise.all([
      loader.loadAsync(BUTTERFLY_URL),
      loader.loadAsync(GULL_URL),
      loader.loadAsync(DANDELION_URL),
      loader.loadAsync(PLANTED_FLOWER_URL),
    ]);
    this.dandelions = new Dandelions(dandelion);
    this.planter = new Planter(flower);
    this.seeds = new Seeds();
    this.stars = new ShootingStars();
    this.scene.add(this.dandelions.group, this.planter.group, this.seeds.points, this.stars.group);
    const butterflyShape = modelShape(butterfly, 2);
    addWingBeat(butterflyShape.material, this.uniforms, 18, 1.1, 0.08);
    const gullShape = modelShape(gull, 2);
    addWingBeat(gullShape.material, this.uniforms, 5, 0.55, 0.15);
    this.butterflies = new Butterflies(butterflyShape, 26, new THREE.Vector3(0, 0, -4), 26);
    this.fireflies = new Fireflies(this.uniforms, 280, 30);
    this.birds = new Birds(gullShape, 11);
    this.scene.add(this.petals.mesh, this.butterflies.mesh, this.fireflies.points, this.birds.mesh);
  }

  private async loadModels(): Promise<void> {
    const loader = this.gltfLoader();
    const load = (url: string) =>
      loader.loadAsync(url).catch((error: unknown) => {
        console.warn(`Could not load ${url}`, error);
        return null;
      });
    const urls = [...new Set(ANIMALS.map((spec) => spec.url))];
    const [boulder, log, ...animals] = await Promise.all([
      load('models/boulder.glb'),
      load('models/log.glb'),
      ...urls.map((url) => load(url)),
    ]);
    if (boulder) for (const placement of BOULDERS) this.place(boulder, placement, 0.25);
    if (log) for (const placement of LOGS) this.place(log, placement, 0.15);
    ANIMALS.forEach((spec, index) => {
      const gltf = animals[urls.indexOf(spec.url)];
      if (!gltf) return;
      const animal = new Animal(gltf, spec, 31 + index * 7);
      this.animals.push(animal);
      this.scene.add(animal.root);
    });
  }

  private place(gltf: GLTF, placement: Placement, sink: number): void {
    const model = gltf.scene.clone(true);
    model.scale.setScalar(placement.scale);
    model.rotation.y = placement.rotation;
    model.position.set(placement.x, groundHeight(placement.x, placement.z) - sink * placement.scale, placement.z);
    model.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const material = mesh.material as THREE.MeshStandardMaterial;
        if (material.isMeshStandardMaterial) material.envMapIntensity = 0.8;
      }
    });
    this.scene.add(model);
  }

  private buildPost(): void {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: this.preset.samples });
    this.composer = new EffectComposer(this.renderer, target);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(new ShaderPass(SANITIZE_SHADER));
    this.bokeh = new BokehPass(this.scene, this.camera, { focus: 30, aperture: 0.0012, maxblur: 0.008 });
    this.bokeh.enabled = false;
    this.composer.addPass(this.bokeh);
    this.godrays = new ShaderPass(GODRAYS_SHADER);
    this.composer.addPass(this.godrays);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.65, 1.15);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GRADE_SHADER);
    this.composer.addPass(this.grade);
  }

  private applyQuality(): void {
    if (this.nearGrass) this.nearGrass.mesh.geometry.instanceCount = this.preset.nearGrass;
    if (this.midGrass) this.midGrass.mesh.geometry.instanceCount = this.preset.midGrass;
    for (const { field, plant } of this.plants) {
      field.mesh.geometry.instanceCount = plant.share
        ? Math.round(plant.share * this.preset.flowers * SEASONS[this.season].flowers)
        : Math.round((plant.count ?? 0) * this.preset.clumps);
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.preset.pixelRatio));
    if (this.sky) {
      this.sky.sun.castShadow = this.preset.shadowMap > 0;
      if (this.preset.shadowMap > 0 && this.sky.sun.shadow.mapSize.x !== this.preset.shadowMap) {
        this.sky.sun.shadow.mapSize.set(this.preset.shadowMap, this.preset.shadowMap);
        this.sky.sun.shadow.map?.dispose();
        this.sky.sun.shadow.map = null;
      }
    }
    if (this.composer) {
      for (const target of [this.composer.renderTarget1, this.composer.renderTarget2]) {
        if (target.samples !== this.preset.samples) {
          target.samples = this.preset.samples;
          target.dispose();
        }
      }
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
    }
    this.resize();
  }

  private setMode(mode: ViewMode): void {
    this.mode = mode;
    this.keys.clear();
    this.events.modeChanged(mode);
  }

  private resize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.renderer.setSize(width, height, false);
    this.composer?.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private readonly onResize = (): void => this.resize();
  private readonly onBlur = (): void => this.keys.clear();

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, [role="slider"], [contenteditable]')) return;
    if (this.mode !== 'walk') return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    this.keys.add(event.code);
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (this.flight) {
      Object.assign(this.orbitGoal, this.orbit);
      this.targetGoal.copy(this.target);
      this.flight = null;
    }
    if (this.mode === 'cinema') {
      this.exitCinema();
      return;
    }
    this.canvas.setPointerCapture?.(event.pointerId);
    this.activePointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      downAt: performance.now(),
    });
    if (this.activePointers.size === 2) {
      const [a, b] = [...this.activePointers.values()];
      this.pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
    }
    this.idleTime = 0;
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    this.pointerInside = true;
    this.pointerNdc.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    this.pointerSpeed = Math.min(1, this.pointerSpeed + Math.hypot(event.movementX ?? 0, event.movementY ?? 0) * 0.004);
    const state = this.activePointers.get(event.pointerId);
    this.idleTime = 0;
    if (!state) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    state.x = event.clientX;
    state.y = event.clientY;
    if (Math.hypot(event.clientX - state.startX, event.clientY - state.startY) > 6) state.moved = true;
    if (this.activePointers.size === 2) {
      const [a, b] = [...this.activePointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (this.pinchDistance > 0 && this.mode === 'explore')
        this.orbitGoal.distance = clamp(this.orbitGoal.distance * (this.pinchDistance / distance), 8, 90);
      this.pinchDistance = distance;
      return;
    }
    if (!state.moved) return;
    if (this.mode === 'walk') {
      this.yaw -= dx * 0.0042;
      this.pitch = clamp(this.pitch - dy * 0.0035, -0.9, 0.7);
    } else if (this.mode === 'explore') {
      this.orbitGoal.azimuth -= dx * 0.0052;
      this.orbitGoal.elevation = clamp(this.orbitGoal.elevation + dy * 0.0032, 0.03, 0.75);
      this.events.interacted('drag');
    }
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    const state = this.activePointers.get(event.pointerId);
    this.activePointers.delete(event.pointerId);
    if (this.activePointers.size < 2) this.pinchDistance = 0;
    if (!state || state.moved || (this.mode !== 'explore' && this.mode !== 'walk')) return;
    this.pointerNdc.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const ray = this.raycaster.ray;
    const held = performance.now() - state.downAt > LONG_PRESS_MS;
    const seed = this.dandelionUnder(ray);
    if (seed !== null && !event.shiftKey && !held) {
      const head = this.dandelions?.blow(seed);
      if (head) {
        this.seeds.emit(head, 40);
        this.events.interacted('blow');
      }
      return;
    }
    const touched = this.animalUnder(ray);
    if (touched) {
      touched.touch();
      this.events.interacted('pet');
      return;
    }
    if (this.homestead && ray.distanceToPoint(this.homestead.fire) < 1.3 && ray.origin.distanceTo(this.homestead.fire) < 60) {
      this.sitByFire();
      return;
    }
    const hit = raycastTerrain(ray);
    const surface = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -LAKE.level), new THREE.Vector3());
    if (hit && surface && isUnderWater(hit.x, hit.z) && bridgeDeck(surface.x, surface.z) === null) {
      this.fish?.feed(surface);
      this.gustAt(surface.x, surface.z, 0.6);
      this.events.interacted('feed');
      return;
    }
    if (!hit) {
      if (this.sky.night > 0.5) {
        this.stars.launch(this.camera, ray.direction);
        this.events.interacted('wish');
      }
      return;
    }
    if ((event.shiftKey || held) && this.planter) {
      this.planter.plant(hit.x, hit.z);
      this.seeds.emit(hit.clone().setY(hit.y + 0.3), 12);
      this.events.interacted('plant');
      this.events.planted?.(hit.x, hit.z);
      return;
    }
    this.gustAt(hit.x, hit.z, 1);
  };

  private updateGodrays(): void {
    const rays = this.godrays.uniforms as Record<string, THREE.IUniform>;
    this.sunScreen.copy(this.camera.position).addScaledVector(this.uniforms.uSunDir.value, 800).project(this.camera);
    const onScreen = this.sunScreen.z < 1 ? 1 - smoothstep(1.1, 1.9, Math.max(Math.abs(this.sunScreen.x), Math.abs(this.sunScreen.y))) : 0;
    (rays['uSun'].value as THREE.Vector2).set(this.sunScreen.x * 0.5 + 0.5, this.sunScreen.y * 0.5 + 0.5);
    rays['uStrength'].value =
      onScreen * (1 - this.sky.night) * lerp(1, 0.45, smoothstep(12, 45, this.sky.elevation)) * (1 - this.rainLevel * 0.85);
    (rays['uTint'].value as THREE.Color).copy(this.uniforms.uSunColor.value);
  }

  private updateSeason(dt: number): void {
    const look = SEASONS[this.season];
    const tint = this.uniforms.uSeasonTint.value;
    tint.setRGB(damp(tint.r, look.grass[0], 1.2, dt), damp(tint.g, look.grass[1], 1.2, dt), damp(tint.b, look.grass[2], 1.2, dt));
    this.uniforms.uSnow.value = damp(this.uniforms.uSnow.value, look.snow, 1.2, dt);
    const blend = 1 - Math.exp(-1.5 * dt);
    this.tree.crownTint.value.lerp(this.seasonColor.set(look.crown), blend);
    this.tree.crownMix.value = damp(this.tree.crownMix.value, look.crownMix, 1.5, dt);
    this.tree.crown.visible = look.crownVisible || this.uniforms.uSnow.value < 0.4;
    if (look.falling) this.petalTint.value.lerp(this.seasonColor.set(look.falling), blend);
    this.forest?.foliage.forEach((foliage, index) => {
      foliage.tint.value.lerp(this.seasonColor.set(look.foliage[index % look.foliage.length]), blend);
      foliage.mix.value = damp(foliage.mix.value, look.foliageMix, 1.5, dt);
    });
  }

  private updateWeather(dt: number): void {
    const h = this.hour;
    const dawn = smoothstep(4.6, 5.6, h) * (1 - smoothstep(7.4, 8.8, h)) * 0.75;
    this.rainLevel = damp(this.rainLevel, this.weather === 'rain' ? 1 : 0, 0.5, dt);
    this.mistLevel = damp(this.mistLevel, this.weather === 'mist' ? 1 : this.weather === 'rain' ? 0.25 : dawn, 0.4, dt);
    this.uniforms.uRain.value = this.rainLevel;
    this.uniforms.uMist.value = this.mistLevel;
    this.skyDome.cloudCover.value = 0.55 + this.rainLevel * 0.45 + this.mistLevel * 0.1;
  }

  private sitByFire(): void {
    if (!this.homestead) return;
    if (this.mode !== 'walk') this.enterWalk();
    this.walker.set(this.homestead.seat.x, 0, this.homestead.seat.z);
    this.yaw = Math.atan2(this.homestead.fire.x - this.walker.x, this.homestead.fire.z - this.walker.z) + Math.PI;
    this.pitch = -0.18;
    this.sitting = true;
    this.events.interacted('sit');
  }

  plant(points: [number, number][]): void {
    for (const [x, z] of points) this.planter?.plant(x, z, true);
  }

  private dandelionUnder(ray: THREE.Ray): number | null {
    if (!this.dandelions) return null;
    let best: number | null = null;
    let bestDistance = Infinity;
    this.dandelions.heads.forEach((head, index) => {
      const point = ray.intersectSphere(new THREE.Sphere(head, 0.45), new THREE.Vector3());
      if (!point) return;
      const distance = point.distanceTo(ray.origin);
      if (distance < bestDistance && distance < 40) {
        best = index;
        bestDistance = distance;
      }
    });
    return best;
  }

  private animalUnder(ray: THREE.Ray): Animal | null {
    let best: Animal | null = null;
    let bestDistance = Infinity;
    const center = new THREE.Vector3();
    for (const animal of this.animals) {
      center.copy(animal.position).setY(animal.position.y + animal.spec.height * 0.5);
      const sphere = new THREE.Sphere(center, animal.radius);
      const point = ray.intersectSphere(sphere, new THREE.Vector3());
      if (!point) continue;
      const distance = point.distanceTo(ray.origin);
      if (distance < bestDistance && distance < 60) {
        best = animal;
        bestDistance = distance;
      }
    }
    return best;
  }

  private readonly onPointerLeave = (): void => {
    this.pointerInside = false;
  };

  private readonly onWheel = (event: WheelEvent): void => {
    if (this.mode !== 'explore') return;
    event.preventDefault();
    this.orbitGoal.distance = clamp(this.orbitGoal.distance * (1 + event.deltaY * 0.0012), 8, 90);
    this.idleTime = 0;
  };

  private readonly loop = (): void => {
    if (!this.running) return;
    if (!this.renderer.xr.isPresenting) this.frame = requestAnimationFrame(this.loop);
    this.timer.update();
    const dt = Math.min(0.05, this.timer.getDelta());
    this.time += dt;
    this.tick(dt);
  };

  private tick(dt: number): void {
    this.measure(dt);
    if (this.timeFlows) this.hour = (this.hour + (dt * 24) / DAY_SECONDS) % 24;
    this.windAngle += Math.sin(this.time * 0.05) * dt * 0.05;
    this.windDir.set(Math.cos(this.windAngle), Math.sin(this.windAngle));
    this.uniforms.uTime.value = this.time;
    this.uniforms.uWindStrength.value = damp(this.uniforms.uWindStrength.value, this.windStrength, 2, dt);

    this.updateCamera(dt);
    this.updatePointer(dt);
    this.updateUniformArrays();
    this.updateWeather(dt);
    this.sky.update(this.hour, this.mode === 'walk' ? this.camera.position : this.target, this.rainLevel, this.mistLevel);
    this.updateSeason(dt);
    this.rain.update(this.camera, this.rainLevel, this.uniforms.uSnow.value);
    this.rainbowTimer = Math.max(0, this.rainbowTimer - dt);
    const rainbow =
      smoothstep(0, 4, RAINBOW_SECONDS - this.rainbowTimer) *
      smoothstep(0, 6, this.rainbowTimer) *
      (1 - this.rainLevel) *
      smoothstep(2, 10, this.sky.elevation);
    this.rainbow.update(this.camera, this.uniforms.uSunDir.value, rainbow);
    this.updateTreeShadow();
    this.skyDome.follow(this.camera);
    this.nearGrass.update(this.camera);
    this.midGrass.update(this.camera);
    for (const { field } of this.plants) field.update(this.camera);

    const frame: FaunaFrame = {
      time: this.time,
      dt,
      windDir: this.windDir,
      windStrength: this.uniforms.uWindStrength.value,
      night: this.sky.night,
      pointer: this.pointerWorld,
      focus: this.mode === 'walk' ? this.walker : this.target,
      gusts: this.gusts.map((g) => ({ x: g.x, z: g.z, age: this.time - g.start, strength: g.strength })).filter((g) => g.age < 5),
    };
    this.petals.update(frame);
    this.butterflies.update({ ...frame, night: Math.max(frame.night, this.uniforms.uSnow.value) });
    this.fireflies.update(frame);
    this.birds.update(frame);
    this.dandelions?.update(dt);
    this.planter?.update(dt);
    this.seeds.update(dt, this.windDir, this.uniforms.uWindStrength.value, this.time);
    this.stars.update(dt, this.sky.night, this.camera);
    this.homestead?.update(this.time, this.sky.night);
    this.footprints.update(this.time, this.uniforms.uSnow.value);
    this.fish?.update(dt, this.time);
    this.balloon?.update(this.time, this.sky.night);
    this.owl?.update(this.time, this.sky.night);
    this.lanterns?.update(dt, this.windDir, this.uniforms.uWindStrength.value);
    if (this.homestead) {
      this.smoke?.update(dt, this.homestead.chimney, 3 * (1 - this.rainLevel * 0.5), this.windDir, this.uniforms.uWindStrength.value);
      this.sparks?.update(dt, this.homestead.fire, 14 * (1 - this.rainLevel * 0.8), this.windDir, this.uniforms.uWindStrength.value);
    }
    for (const animal of this.animals) animal.update(dt, this.mode === 'walk' ? this.walker : null);

    this.sound.update({
      rain: this.rainLevel * (1 - this.uniforms.uSnow.value),
      brook:
        (1 - smoothstep(4, 22, streamDistance(this.camera.position.x, this.camera.position.z))) * (1 - this.uniforms.uSnow.value * 0.8),
      hour: this.hour,
      fire: this.homestead ? 1 - smoothstep(3, 14, this.camera.position.distanceTo(this.homestead.fire)) : 0,
      frogs:
        this.sky.night *
        (1 -
          smoothstep(
            8,
            40,
            Math.min(
              Math.hypot(this.camera.position.x - LAKE.x, this.camera.position.z - LAKE.z) - LAKE.radius,
              streamDistance(this.camera.position.x, this.camera.position.z),
            ),
          )) *
        (1 - this.uniforms.uSnow.value),
      wind: this.uniforms.uWindStrength.value * 0.75 + this.gustLevel() * 0.4,
      night: this.sky.night,
      walking: this.mode === 'walk' && this.isMoving(),
      rustle: this.pointerSpeed,
    });
    this.pointerSpeed = damp(this.pointerSpeed, 0, 6, dt);
    this.bloom.strength = lerp(0.32, 0.85, this.sky.night);
    this.bloom.threshold = lerp(1.15, 0.55, this.sky.night);
    const grade = this.grade.uniforms as Record<string, THREE.IUniform<number>>;
    grade['uTime'].value = this.time;
    grade['uWarmth'].value = smoothstep(0, 18, this.sky.elevation) * (1 - smoothstep(30, 55, this.sky.elevation));
    this.renderer.toneMappingExposure = lerp(1.05, 1.35, this.sky.night);
    this.updateGodrays();
    grade['uFilter'].value = this.photoFilter;
    if (this.bokeh.enabled) {
      const focus =
        this.mode === 'walk'
          ? (raycastTerrain(new THREE.Ray(this.camera.position, this.camera.getWorldDirection(new THREE.Vector3())))?.distanceTo(
              this.camera.position,
            ) ?? 25)
          : this.camera.position.distanceTo(this.target);
      (this.bokeh.uniforms as Record<string, THREE.IUniform<number>>)['focus'].value = focus;
    }
    if (this.renderer.xr.isPresenting) this.renderer.render(this.scene, this.camera);
    else this.composer.render(dt);
    if (this.captureRequest) {
      const resolve = this.captureRequest;
      this.captureRequest = null;
      this.canvas.toBlob((blob) => resolve(blob), 'image/png');
    }

    this.telemetryTimer -= dt;
    if (this.telemetryTimer <= 0) {
      this.telemetryTimer = 0.25;
      this.events.telemetry({
        fps: this.fps,
        hour: this.hour,
        phase: this.sky.phase(this.hour),
        walking: this.mode === 'walk',
        blades: this.bladeCount,
      });
    }
  }

  private measure(dt: number): void {
    this.fpsFrames++;
    this.fpsTime += dt;
    if (this.fpsTime < 1) return;
    this.fps = this.fpsFrames / this.fpsTime;
    this.fpsFrames = 0;
    this.fpsTime = 0;
    if (this.mode === 'loading' || this.mode === 'intro') return;
    this.slowSeconds = this.fps < 32 ? this.slowSeconds + 1 : Math.max(0, this.slowSeconds - 1);
    if (this.slowSeconds >= 5 && this.preset.level !== 'low') {
      this.slowSeconds = 0;
      this.setQuality(this.preset.level === 'high' ? 'medium' : 'low');
    }
  }

  private updateCamera(dt: number): void {
    if (this.mode === 'walk') {
      this.updateWalk(dt);
      return;
    }
    if (this.mode === 'intro') {
      this.introTime += dt;
      const t = Math.min(1, this.introTime / INTRO_SECONDS);
      const ease = 1 - Math.pow(1 - t, 3);
      this.orbit.azimuth = lerp(INTRO_ORBIT.azimuth, EXPLORE_ORBIT.azimuth, ease);
      this.orbit.elevation = lerp(INTRO_ORBIT.elevation, EXPLORE_ORBIT.elevation, ease);
      this.orbit.distance = lerp(INTRO_ORBIT.distance, EXPLORE_ORBIT.distance, ease);
      if (t >= 1) {
        Object.assign(this.orbitGoal, EXPLORE_ORBIT);
        this.setMode('explore');
      }
    } else if (this.mode === 'cinema') {
      this.cinemaTime += dt;
      if (this.cinemaTime > CINEMA_SHOTS[this.cinemaShot].seconds) {
        this.cinemaShot = (this.cinemaShot + 1) % CINEMA_SHOTS.length;
        this.cinemaTime = 0;
      }
      const shot = CINEMA_SHOTS[this.cinemaShot];
      const t = smoothstep(0, 1, this.cinemaTime / shot.seconds);
      this.targetGoal.set(shot.x, groundHeight(shot.x, shot.z) + shot.lift, shot.z);
      const azimuth = lerp(shot.from, shot.to, t);
      this.orbit.azimuth = damp(this.orbit.azimuth, this.orbit.azimuth + wrapAngle(azimuth - this.orbit.azimuth), CINEMA_FOLLOW, dt);
      this.orbit.elevation = damp(this.orbit.elevation, shot.elevation, CINEMA_FOLLOW, dt);
      this.orbit.distance = damp(this.orbit.distance, shot.distance, CINEMA_FOLLOW, dt);
      this.target.x = damp(this.target.x, this.targetGoal.x, CINEMA_FOLLOW, dt);
      this.target.y = damp(this.target.y, this.targetGoal.y, CINEMA_FOLLOW, dt);
      this.target.z = damp(this.target.z, this.targetGoal.z, CINEMA_FOLLOW, dt);
    } else if (this.mode === 'explore' && this.flight) {
      const flight = this.flight;
      flight.time += dt;
      const t = Math.min(1, flight.time / flight.seconds);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.target.lerpVectors(flight.fromTarget, this.targetGoal, ease);
      const position = new THREE.Vector3().lerpVectors(flight.fromPosition, orbitPosition(this.targetGoal, flight.toOrbit), ease);
      position.y += Math.pow(Math.sin(ease * Math.PI), 2) * flight.lift;
      const offset = position.sub(this.target);
      const distance = Math.max(offset.length(), 0.5);
      this.orbit.distance = distance;
      this.orbit.elevation = Math.asin(clamp(offset.y / distance, -0.99, 0.99));
      this.orbit.azimuth += wrapAngle(Math.atan2(offset.x, offset.z) - this.orbit.azimuth);
      if (t >= 1) {
        Object.assign(this.orbit, flight.toOrbit);
        this.flight = null;
      }
    } else if (this.mode === 'explore') {
      this.idleTime += dt;
      if (this.idleTime > 9) this.orbitGoal.azimuth += dt * 0.025;
      this.orbit.azimuth = damp(this.orbit.azimuth, this.orbitGoal.azimuth, 4, dt);
      this.orbit.elevation = damp(this.orbit.elevation, this.orbitGoal.elevation, 4, dt);
      this.orbit.distance = damp(this.orbit.distance, this.orbitGoal.distance, 4, dt);
      this.target.x = damp(this.target.x, this.targetGoal.x, 2, dt);
      this.target.y = damp(this.target.y, this.targetGoal.y, 2, dt);
      this.target.z = damp(this.target.z, this.targetGoal.z, 2, dt);
    }
    const { azimuth, elevation, distance } = this.orbit;
    const offset = new THREE.Vector3(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation),
    ).multiplyScalar(distance);
    const position = this.target.clone().add(offset);
    const floor = groundHeight(position.x, position.z) + CAMERA_FLOOR;
    position.y = floor + CAMERA_FLOOR_SOFTNESS * Math.log1p(Math.exp((position.y - floor) / CAMERA_FLOOR_SOFTNESS));
    this.camera.position.copy(position);
    this.camera.lookAt(this.target);
  }

  private updateWalk(dt: number): void {
    const forward =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) +
      this.virtualMove.y;
    const strafe =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) +
      this.virtualMove.x;
    const stick = this.renderer.xr.isPresenting ? this.xrStick() : null;
    const speed = WALK_SPEED * (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 1.9 : 1);
    const heading = stick ? stick.heading : this.yaw;
    const ahead = forward + (stick?.y ?? 0);
    const side = strafe + (stick?.x ?? 0);
    const direction = new THREE.Vector2(
      -Math.sin(heading) * ahead + Math.cos(heading) * side,
      -Math.cos(heading) * ahead - Math.sin(heading) * side,
    );
    if (direction.lengthSq() > 1) direction.normalize();
    const nextX = this.walker.x + direction.x * speed * dt;
    const nextZ = this.walker.z + direction.y * speed * dt;
    if (
      (bridgeDeck(nextX, nextZ) !== null || !isUnderWater(nextX, nextZ)) &&
      Math.hypot(nextX, nextZ) < WALK_LIMIT &&
      !this.blocked(nextX, nextZ)
    ) {
      this.walker.x = nextX;
      this.walker.z = nextZ;
    }
    const moving = direction.lengthSq() > 0.01;
    const bob = moving ? Math.sin(this.time * 9) * 0.035 : 0;
    const ground = Math.max(groundHeight(this.walker.x, this.walker.z), bridgeDeck(this.walker.x, this.walker.z) ?? -Infinity);
    this.walker.y = ground;
    if (this.renderer.xr.isPresenting) {
      this.rig.position.set(this.walker.x, ground, this.walker.z);
      this.rig.rotation.y = this.yaw;
      if (moving) this.events.interacted('walk');
      return;
    }
    this.camera.position.x = damp(this.camera.position.x, this.walker.x, 12, dt);
    this.camera.position.z = damp(this.camera.position.z, this.walker.z, 12, dt);
    if (moving) this.sitting = false;
    if (moving) this.footprints.step(this.walker, Math.atan2(direction.x, direction.y), this.time, this.uniforms.uSnow.value);
    this.camera.position.y = damp(this.camera.position.y, ground + (this.sitting ? EYE_HEIGHT * 0.72 : EYE_HEIGHT) + bob, 10, dt);
    const look = new THREE.Vector3(
      -Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch),
    );
    this.camera.lookAt(this.camera.position.clone().add(look));
    if (moving) this.events.interacted('walk');
  }

  private xrStick(): { x: number; y: number; heading: number } | null {
    const session = this.renderer.xr.getSession();
    if (!session) return null;
    let x = 0;
    let y = 0;
    for (const source of session.inputSources) {
      const axes = source.gamepad?.axes;
      if (!axes || axes.length < 4) continue;
      if (Math.abs(axes[2]) > 0.15) x = axes[2];
      if (Math.abs(axes[3]) > 0.15) y = -axes[3];
    }
    const view = this.renderer.xr.getCamera().getWorldDirection(new THREE.Vector3());
    return { x, y, heading: Math.atan2(-view.x, -view.z) };
  }

  private flightLift(from: THREE.Vector3, to: THREE.Vector3, travel: number): number {
    let lift = Math.min(8, travel * 0.15);
    for (let i = 1; i < FLIGHT_SAMPLES; i++) {
      const along = i / FLIGHT_SAMPLES;
      const point = new THREE.Vector3().lerpVectors(from, to, along);
      const shape = Math.pow(Math.sin(along * Math.PI), 2);
      const deficit = groundHeight(point.x, point.z) + FLIGHT_CLEARANCE - point.y;
      if (deficit > 0 && shape > 0.05) lift = Math.max(lift, deficit / shape);
    }
    return Math.min(lift, 12);
  }

  private blocked(x: number, z: number): boolean {
    return OBSTACLES.some((o) => Math.hypot(x - o.x, z - o.z) < o.radius * 0.9);
  }

  private isMoving(): boolean {
    return (
      this.virtualMove.lengthSq() > 0.01 ||
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some((key) => this.keys.has(key))
    );
  }

  private updatePointer(dt: number): void {
    if (!this.pointerInside || (this.mode !== 'explore' && this.mode !== 'walk')) {
      this.pointerWorld = null;
      return;
    }
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hit = raycastTerrain(this.raycaster.ray, 260);
    if (hit && this.pointerWorld) this.pointerWorld.lerp(hit, 1 - Math.exp(-18 * dt));
    else this.pointerWorld = hit;
    if (hit && this.pointerSpeed > 0.15) this.events.interacted('touch');
  }

  private updateUniformArrays(): void {
    const pushers = this.uniforms.uPushers.value;
    pushers[0].set(this.pointerWorld?.x ?? 0, this.pointerWorld?.z ?? 0, 3.2, this.pointerWorld ? 1 : 0);
    pushers[1].set(this.walker.x, this.walker.z, 1.3, this.mode === 'walk' ? 1.1 : 0);
    const fox = this.animals[0];
    pushers[2].set(fox?.position.x ?? 0, fox?.position.z ?? 0, 1.0, fox ? 0.9 : 0);
    pushers[3].set(0, 0, 0, 0);
    const gusts = this.uniforms.uGusts.value;
    for (let i = 0; i < 6; i++) {
      const gust = this.gusts[i];
      if (gust) gusts[i].set(gust.x, gust.z, gust.start, gust.strength);
      else gusts[i].set(0, 0, -100, 0);
    }
  }

  private gustLevel(): number {
    return this.gusts.reduce((level, gust) => Math.max(level, gust.strength * Math.exp(-(this.time - gust.start) * 1.2)), 0);
  }

  private updateTreeShadow(): void {
    const sun = this.uniforms.uSunDir.value;
    const center = this.tree.canopyCenter;
    const ground = groundHeight(TREE.x, TREE.z);
    const lift = Math.max(0.15, sun.y);
    const reach = Math.min(40, (center.y - ground) / lift);
    this.uniforms.uTreeShadow.value.set(
      center.x - sun.x * reach,
      center.z - sun.z * reach,
      this.tree.canopyRadius * (1 + (1 - lift) * 0.6),
      0.55 * (1 - this.sky.night * 0.7),
    );
  }
}
