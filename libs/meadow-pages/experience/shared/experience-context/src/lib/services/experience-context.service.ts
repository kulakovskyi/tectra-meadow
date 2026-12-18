import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { InteractionKind, ScreenPoint, SeasonKind, Telemetry, ViewMode, WeatherKind } from '@meadow-engine/core';
import { MeadowEngine, START_HOUR } from '@meadow-engine/runtime';
import {
  LIVE_CLOCK_MS,
  LIVE_WEATHER_MS,
  MOMENT_SECONDS,
  NIGHT_FROM,
  NIGHT_UNTIL,
  MOMENTS,
  PLANTED_KEEP,
  WELCOMED_KEY,
  TOUR_DONE_PAUSE_MS,
  TOUR_NIGHT_HOUR,
  TOUR_STEPS,
  PLANTED_KEY,
} from '../data/experience.data';
import { fetchLiveWeather, hourOf, seasonOf } from '../functions/live-sky.function';
import { SharedFlower } from '../types/experience.interface';
import { SharedMeadowService } from './shared-meadow.service';

@Injectable()
export class ExperienceContextService {
  private document = inject(DOCUMENT);
  private sharedMeadowService = inject(SharedMeadowService);
  private engine: MeadowEngine | null = null;
  private liveClock = 0;
  private liveWeatherTimer = 0;
  private livePosition: { latitude: number; longitude: number } | null = null;

  readonly progress = signal(0);
  readonly loadingLabel = signal('Listening to the wind');
  readonly ready = signal(false);
  readonly started = signal(false);
  readonly failed = signal('');
  readonly mode = signal<ViewMode>('loading');
  readonly telemetry = signal<Telemetry | null>(null);
  readonly hour = signal(START_HOUR);
  readonly timeFlows = signal(false);
  readonly wind = signal(0.5);
  readonly sound = signal(true);
  readonly weather = signal<WeatherKind>('clear');
  readonly season = signal<SeasonKind>('spring');
  readonly photo = signal(false);
  readonly photoFilter = signal(0);
  readonly photoDepth = signal(true);
  readonly saving = signal(false);
  readonly creditsOpen = signal(false);
  readonly helpOpen = signal(false);
  readonly tourIndex = signal<number | null>(null);
  readonly tourDone = signal(false);
  readonly tourStep = computed(() => {
    const index = this.tourIndex();
    return index === null ? null : TOUR_STEPS[index];
  });
  readonly doneHints = signal<ReadonlySet<string>>(new Set());
  readonly moment = signal<{ text: string; id: number } | null>(null);
  readonly live = signal(false);
  readonly liveNote = signal('');
  readonly vrReady = signal(false);
  readonly visitors = this.sharedMeadowService.visitors;
  readonly night = computed(() => {
    const hour = this.telemetry()?.hour ?? this.hour();
    return hour >= NIGHT_FROM || hour < NIGHT_UNTIL;
  });
  private momentTimer = 0;
  private planted: [number, number][] = [];

  constructor() {
    effect(() => {
      const hour = this.hour();
      untracked(() => {
        if (!this.timeFlows()) this.engine?.setHour(hour);
      });
    });
    effect(() => {
      const flows = this.timeFlows();
      untracked(() => this.engine?.setTimeFlow(flows));
    });
    effect(() => {
      const wind = this.wind();
      untracked(() => this.engine?.setWind(wind));
    });
    effect(() => {
      const weather = this.weather();
      untracked(() => this.engine?.setWeather(weather));
    });
    effect(() => {
      const season = this.season();
      untracked(() => this.engine?.setSeason(season));
    });
    effect(() => {
      const photo = this.photo();
      const depth = this.photoDepth();
      const filter = this.photoFilter();
      untracked(() => this.engine?.setPhoto(photo, depth, filter));
    });
    effect(() => {
      const sound = this.sound();
      untracked(() => this.engine?.setSound(sound));
    });
  }

  async bootEngine(canvas: HTMLCanvasElement): Promise<void> {
    try {
      const engine = new MeadowEngine(canvas, {
        telemetry: (data) => this.syncTelemetry(data),
        modeChanged: (mode) => this.mode.set(mode),
        interacted: (kind) => this.markHint(kind),
        planted: (x, z) => {
          this.savePlanted(x, z);
          this.sharedMeadowService.plant(x, z);
        },
        lanternReleased: (x, z) => this.sharedMeadowService.lantern(x, z),
      });
      this.engine = engine;
      engine.setHour(this.hour());
      engine.setTimeFlow(this.timeFlows());
      engine.setWind(this.wind());
      Object.assign(this.document.defaultView ?? {}, { meadowEngine: engine });
      await engine.init((value, label) => {
        this.progress.set(Math.round(value * 100));
        this.loadingLabel.set(label);
      });
      engine.setWeather(this.weather());
      engine.setSeason(this.season());
      this.planted = this.loadPlanted();
      engine.plant(this.planted);
      this.ready.set(true);
      MeadowEngine.vrSupported().then((supported) => this.vrReady.set(supported));
      this.joinSharedMeadow();
    } catch (error) {
      console.error(error);
      this.failed.set('This browser could not start WebGL. Try a recent Chrome, Edge, Safari or Firefox with hardware acceleration on.');
    }
  }

  enterMeadow(): void {
    if (!this.engine || this.started()) return;
    this.started.set(true);
    this.engine.start();
    this.engine.setSound(this.sound());
    this.welcomeOnce();
  }

  toggleWalk(): void {
    if (!this.engine) return;
    if (this.mode() === 'walk') this.engine.exitWalk();
    else this.engine.enterWalk();
  }

  leaveWalk(): void {
    this.engine?.exitWalk();
  }

  moveVirtually(x: number, y: number): void {
    this.engine?.setVirtualMove(x, y);
  }

  sendGust(): void {
    if (!this.engine) return;
    this.engine.gustAt(0, -8, 1.3);
  }

  togglePhoto(): void {
    this.photo.update((value) => !value);
  }

  async savePhoto(): Promise<void> {
    const view = this.document.defaultView;
    if (!this.engine || !view || this.saving()) return;
    this.saving.set(true);
    const blob = await this.engine.capture();
    this.saving.set(false);
    if (!blob) return;
    const url = view.URL.createObjectURL(blob);
    const link = this.document.createElement('a');
    link.href = url;
    link.download = `meadow-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
    link.click();
    view.setTimeout(() => view.URL.revokeObjectURL(url), 2000);
  }

  releaseLantern(): void {
    this.engine?.releaseLantern();
  }

  toggleCinema(): void {
    if (!this.engine) return;
    if (this.mode() === 'cinema') this.engine.exitCinema();
    else this.engine.enterCinema();
  }

  async enterVR(): Promise<void> {
    try {
      await this.engine?.enterVR();
    } catch (error) {
      console.error(error);
      this.showMoment('VR could not start on this device');
    }
  }

  toggleLive(): void {
    if (this.live()) this.stopLive();
    else this.startLive();
  }

  destroyEngine(): void {
    this.stopLive();
    this.sharedMeadowService.disconnect();
    this.engine?.dispose();
    this.engine = null;
  }

  private syncTelemetry(data: Telemetry): void {
    this.telemetry.set(data);
    if (this.timeFlows()) this.hour.set(Math.round(data.hour * 100) / 100);
  }

  private async joinSharedMeadow(): Promise<void> {
    const flowers = await this.sharedMeadowService.connect({
      flower: (flower) => {
        this.engine?.plant([[flower.x, flower.z]]);
        this.showMoment(`A flower just took root, planted from ${flower.place}`);
      },
      lantern: (x, z, place) => {
        this.engine?.releaseLanternAt(x, z);
        this.showMoment(`A lantern rises, sent from ${place}`);
      },
    });
    if (flowers.length === 0) return;
    this.engine?.plant(flowers.map((flower) => [flower.x, flower.z]));
    this.showMoment(this.flowersNote(flowers));
  }

  private flowersNote(flowers: SharedFlower[]): string {
    const places = [...new Set(flowers.map((flower) => flower.place).reverse())];
    const named = places.slice(0, 2).join(' and ');
    const more = places.length > 2 ? ` and ${places.length - 2} more places` : '';
    return `${flowers.length} ${flowers.length === 1 ? 'flower' : 'flowers'} planted by visitors from ${named}${more}`;
  }

  private startLive(): void {
    const view = this.document.defaultView;
    if (!view) return;
    this.live.set(true);
    this.timeFlows.set(false);
    const tick = () => {
      const now = new Date();
      this.hour.set(hourOf(now));
      this.season.set(
        this.livePosition?.latitude !== undefined && this.livePosition.latitude < 0 ? seasonOf(now, true) : seasonOf(now, false),
      );
    };
    tick();
    this.liveClock = view.setInterval(tick, LIVE_CLOCK_MS);
    this.liveNote.set('Your local time and season');
    if (!view.navigator.geolocation) return;
    view.navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!this.live()) return;
        this.livePosition = {
          latitude: Math.round(position.coords.latitude * 10) / 10,
          longitude: Math.round(position.coords.longitude * 10) / 10,
        };
        tick();
        this.readLiveWeather();
        this.liveWeatherTimer = view.setInterval(() => this.readLiveWeather(), LIVE_WEATHER_MS);
      },
      () => this.liveNote.set('Your local time and season (location not shared, so no weather)'),
      { maximumAge: 30 * 60_000, timeout: 15_000 },
    );
  }

  private async readLiveWeather(): Promise<void> {
    const view = this.document.defaultView;
    if (!view || !this.livePosition || !this.live()) return;
    const weather = await fetchLiveWeather(view.fetch.bind(view), this.livePosition.latitude, this.livePosition.longitude);
    if (!weather || !this.live()) return;
    this.weather.set(weather.weather);
    this.wind.set(weather.wind);
    if (weather.snowing) this.season.set('winter');
    this.liveNote.set(`Your local time, season and weather: ${weather.label}`);
    this.showMoment(`Live: ${weather.label} where you are`);
  }

  stopLive(): void {
    const view = this.document.defaultView;
    view?.clearInterval(this.liveClock);
    view?.clearInterval(this.liveWeatherTimer);
    this.live.set(false);
    this.liveNote.set('');
  }

  private welcomeOnce(): void {
    const view = this.document.defaultView;
    try {
      if (view?.localStorage.getItem(WELCOMED_KEY)) return;
      view?.localStorage.setItem(WELCOMED_KEY, '1');
    } catch {
      return;
    }
    view?.setTimeout(() => this.startTour(), 2600);
  }

  startTour(): void {
    this.helpOpen.set(false);
    this.creditsOpen.set(false);
    this.photo.set(false);
    this.goToTourStep(0);
  }

  nextTourStep(): void {
    const index = this.tourIndex();
    if (index === null) return;
    if (index + 1 >= TOUR_STEPS.length) this.endTour();
    else this.goToTourStep(index + 1);
  }

  endTour(): void {
    this.tourIndex.set(null);
    this.tourDone.set(false);
  }

  showTourTarget(): void {
    const landmark = this.tourStep()?.landmark;
    if (landmark) this.engine?.focusOn(landmark);
  }

  tourPoint(): ScreenPoint | null {
    const landmark = this.tourStep()?.landmark;
    const point = landmark ? this.engine?.landmark(landmark) : null;
    return point && this.engine ? this.engine.screenPoint(point) : null;
  }

  private goToTourStep(index: number): void {
    const step = TOUR_STEPS[index];
    this.tourIndex.set(index);
    this.tourDone.set(false);
    if (step.night) {
      this.stopLive();
      this.timeFlows.set(false);
      this.hour.set(TOUR_NIGHT_HOUR);
    }
    if (step.focus && step.landmark) this.engine?.focusOn(step.landmark);
  }

  private completeTourStep(kind: InteractionKind): void {
    const step = this.tourStep();
    if (!step || step.waitFor !== kind || this.tourDone()) return;
    this.tourDone.set(true);
    const index = this.tourIndex();
    this.document.defaultView?.setTimeout(() => {
      if (this.tourIndex() === index) this.nextTourStep();
    }, TOUR_DONE_PAUSE_MS);
  }

  private markHint(kind: InteractionKind): void {
    this.completeTourStep(kind);
    const text = MOMENTS[kind];
    if (text) this.showMoment(text);
    if (this.doneHints().has(kind)) return;
    this.doneHints.update((done) => new Set([...done, kind]));
  }

  private showMoment(text: string): void {
    const view = this.document.defaultView;
    this.moment.set({ text, id: Date.now() });
    if (!view) return;
    view.clearTimeout(this.momentTimer);
    this.momentTimer = view.setTimeout(() => this.moment.set(null), MOMENT_SECONDS * 1000);
  }

  private loadPlanted(): [number, number][] {
    try {
      const raw = this.document.defaultView?.localStorage.getItem(PLANTED_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter(
            (item): item is [number, number] => Array.isArray(item) && item.length === 2 && item.every((n) => typeof n === 'number'),
          )
        : [];
    } catch {
      return [];
    }
  }

  private savePlanted(x: number, z: number): void {
    this.planted = [...this.planted, [Math.round(x * 100) / 100, Math.round(z * 100) / 100] as [number, number]].slice(-PLANTED_KEEP);
    try {
      this.document.defaultView?.localStorage.setItem(PLANTED_KEY, JSON.stringify(this.planted));
    } catch {
      return;
    }
  }
}
