import { DOCUMENT } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { ExperienceContextService, TOUR_STEPS } from '@meadow-pages/experience/shared/experience-context';
import { TxIcon } from '@tectra-ng/icons';
import { TxButton } from '@tectra-ng/ui/button';

@Component({
  selector: 'mdw-tour-overlay',
  imports: [TxButton, TxIcon],
  templateUrl: './tour-overlay.component.html',
  styleUrl: './tour-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TourOverlayComponent {
  protected experienceContextService = inject(ExperienceContextService);
  private document = inject(DOCUMENT);
  protected readonly total = TOUR_STEPS.length;
  protected readonly steps = TOUR_STEPS;
  protected readonly marker = signal<{ x: number; y: number } | null>(null);
  protected readonly touch = signal(false);
  protected readonly text = computed(() => {
    const step = this.experienceContextService.tourStep();
    if (!step) return '';
    return this.touch() ? (step.touchText ?? step.text) : step.text;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) return;
      this.touch.set(view.matchMedia('(pointer: coarse)').matches);
      let frame = 0;
      const follow = () => {
        frame = view.requestAnimationFrame(follow);
        this.marker.set(this.pointAt());
      };
      follow();
      destroyRef.onDestroy(() => view.cancelAnimationFrame(frame));
    });
  }

  private pointAt(): { x: number; y: number } | null {
    const step = this.experienceContextService.tourStep();
    if (!step || this.experienceContextService.tourDone()) return null;
    if (step.anchor) {
      const element = this.document.querySelector(step.anchor);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) };
    }
    const point = this.experienceContextService.tourPoint();
    if (!point?.visible) return null;
    const current = this.marker();
    if (current && Math.abs(current.x - point.x) < 0.5 && Math.abs(current.y - point.y) < 0.5) return current;
    return { x: point.x, y: point.y };
  }
}
