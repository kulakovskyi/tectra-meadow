import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, OnDestroy, viewChild } from '@angular/core';
import { HintStripComponent, WalkOverlayComponent } from '@meadow-pages/experience/explore';
import {
  BrandBarComponent,
  ControlDockComponent,
  CreditsModalComponent,
  HelpModalComponent,
  MomentCaptionComponent,
  PhotoBarComponent,
} from '@meadow-pages/experience/shared/hud';
import {
  CINEMA_KEY,
  ExperienceContextService,
  LANTERN_KEY,
  PHOTO_KEY,
  provideExperienceContext,
} from '@meadow-pages/experience/shared/experience-context';
import { IntroScreenComponent } from '@meadow-pages/experience/intro';
import { TourOverlayComponent } from '@meadow-pages/experience/tour';

@Component({
  selector: 'mdw-experience-layout',
  imports: [
    TourOverlayComponent,
    IntroScreenComponent,
    HintStripComponent,
    WalkOverlayComponent,
    BrandBarComponent,
    ControlDockComponent,
    CreditsModalComponent,
    HelpModalComponent,
    MomentCaptionComponent,
    PhotoBarComponent,
  ],
  templateUrl: './experience-layout.component.html',
  styleUrl: './experience-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideExperienceContext()],
  host: {
    '[class.layout--photo]': 'experienceContextService.photo()',
    '[class.layout--live]': 'experienceContextService.started()',
    '(window:keydown)': 'handleShortcut($event)',
  },
})
export class ExperienceLayoutComponent implements OnDestroy {
  protected experienceContextService = inject(ExperienceContextService);
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    afterNextRender(() => void this.experienceContextService.bootEngine(this.canvas().nativeElement));
  }

  ngOnDestroy(): void {
    this.experienceContextService.destroyEngine();
  }

  protected handleShortcut(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, [role="slider"], [contenteditable]')) return;
    const context = this.experienceContextService;
    if (!context.started()) {
      if ((event.key === 'Enter' || event.key === ' ') && context.ready()) {
        event.preventDefault();
        context.enterMeadow();
      }
      return;
    }
    if (context.mode() === 'cinema') {
      context.toggleCinema();
      return;
    }
    if (event.code === PHOTO_KEY) context.togglePhoto();
    if (event.code === CINEMA_KEY && context.mode() === 'explore') context.toggleCinema();
    if (event.code === LANTERN_KEY && context.night()) context.releaseLantern();
    if (event.key === 'Escape' && context.mode() === 'walk' && !context.creditsOpen()) context.leaveWalk();
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code) && context.mode() === 'explore') context.toggleWalk();
  }
}
