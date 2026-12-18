import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { InteractionKind, SeasonKind, Telemetry, ViewMode, WeatherKind } from '@meadow-engine/core';
import { MeadowEngine, START_HOUR } from '@meadow-engine/runtime';
import { MOMENT_SECONDS, MOMENTS, PLANTED_KEEP, PLANTED_KEY } from '../data/experience.data';

@Injectable()
export class ExperienceContextService {
  private document = inject(DOCUMENT);
  private engine: MeadowEngine | null = null;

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
  readonly doneHints = signal<ReadonlySet<string>>(new Set());
  readonly moment = signal<{ text: string; id: number } | null>(null);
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
        planted: (x, z) => this.savePlanted(x, z),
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

  destroyEngine(): void {
    this.engine?.dispose();
    this.engine = null;
  }

  private syncTelemetry(data: Telemetry): void {
    this.telemetry.set(data);
    if (this.timeFlows()) this.hour.set(Math.round(data.hour * 100) / 100);
  }

  private markHint(kind: InteractionKind): void {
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
