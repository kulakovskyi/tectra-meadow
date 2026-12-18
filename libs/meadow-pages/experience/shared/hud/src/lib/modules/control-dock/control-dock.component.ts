import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExperienceContextService } from '@meadow-pages/experience/shared/experience-context';
import { TxIcon } from '@tectra-ng/icons';
import { TxButton } from '@tectra-ng/ui/button';
import { TxSlider } from '@tectra-ng/ui/slider';
import { TxToggleSwitch } from '@tectra-ng/ui/toggle-switch';
import { TxTooltip } from '@tectra-ng/ui/tooltip';
import { formatClock } from '../../functions/clock.function';

@Component({
  selector: 'mdw-control-dock',
  imports: [FormsModule, TxSlider, TxToggleSwitch, TxButton, TxTooltip, TxIcon],
  templateUrl: './control-dock.component.html',
  styleUrl: './control-dock.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ControlDockComponent {
  protected experienceContextService = inject(ExperienceContextService);
  protected clock = computed(() => formatClock(this.experienceContextService.telemetry()?.hour ?? this.experienceContextService.hour()));
  protected expanded = signal(false);
  protected walking = computed(() => this.experienceContextService.mode() === 'walk');

  protected changeHour(value: unknown): void {
    if (typeof value !== 'number') return;
    this.experienceContextService.timeFlows.set(false);
    this.experienceContextService.hour.set(value);
  }

  protected changeWind(value: unknown): void {
    if (typeof value === 'number') this.experienceContextService.wind.set(value / 100);
  }

  protected toggleSound(): void {
    this.experienceContextService.sound.update((value) => !value);
  }
}
