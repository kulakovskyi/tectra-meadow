import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ExperienceContextService } from '@meadow-pages/experience/shared/experience-context';
import { TxButton } from '@tectra-ng/ui/button';

@Component({
  selector: 'mdw-walk-overlay',
  imports: [TxButton],
  templateUrl: './walk-overlay.component.html',
  styleUrl: './walk-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WalkOverlayComponent {
  protected experienceContextService = inject(ExperienceContextService);
  protected knob = signal({ x: 0, y: 0 });
  private origin: { x: number; y: number } | null = null;

  protected startStick(event: PointerEvent): void {
    const element = event.currentTarget as HTMLElement;
    element.setPointerCapture(event.pointerId);
    const rect = element.getBoundingClientRect();
    this.origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    this.moveStick(event);
  }

  protected moveStick(event: PointerEvent): void {
    if (!this.origin) return;
    const dx = event.clientX - this.origin.x;
    const dy = event.clientY - this.origin.y;
    const length = Math.min(46, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);
    const x = Math.cos(angle) * length;
    const y = Math.sin(angle) * length;
    this.knob.set({ x, y });
    this.experienceContextService.moveVirtually(x / 46, -y / 46);
  }

  protected endStick(): void {
    this.origin = null;
    this.knob.set({ x: 0, y: 0 });
    this.experienceContextService.moveVirtually(0, 0);
  }
}
