import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ExperienceContextService } from '@meadow-pages/experience/shared/experience-context';
import { formatClock } from '../../functions/clock.function';

@Component({
  selector: 'mdw-brand-bar',
  templateUrl: './brand-bar.component.html',
  styleUrl: './brand-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandBarComponent {
  protected experienceContextService = inject(ExperienceContextService);
  protected clock = computed(() => formatClock(this.experienceContextService.telemetry()?.hour ?? this.experienceContextService.hour()));
  protected phase = computed(() => this.experienceContextService.telemetry()?.phase ?? 'Golden hour');
}
