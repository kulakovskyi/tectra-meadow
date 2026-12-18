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
        const next = this.pointAt();
        if (next !== this.marker()) this.marker.set(next);
      };
      follow();
      destroyRef.onDestroy(() => view.cancelAnimationFrame(frame));
    });
  }

  private pointAt(): { x: number; y: number } | null {
    const step = this.experienceContextService.tourStep();
    if (!step || this.experienceContextService.tourDone()) return null;
    let point: { x: number; y: number } | null = null;
    if (step.anchor) {
      const rect = this.document.querySelector(step.anchor)?.getBoundingClientRect();
      if (rect) point = { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) };
    } else {
      const screen = this.experienceContextService.tourPoint();
      if (screen?.visible) point = { x: Math.round(screen.x * 2) / 2, y: Math.round(screen.y * 2) / 2 };
    }
    const current = this.marker();
    if (point && current && current.x === point.x && current.y === point.y) return current;
    return point;
  }
}
