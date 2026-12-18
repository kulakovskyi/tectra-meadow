import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EXPLORE_HINTS, ExperienceContextService } from '@meadow-pages/experience/shared/experience-context';

@Component({
  selector: 'mdw-hint-strip',
  templateUrl: './hint-strip.component.html',
  styleUrl: './hint-strip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HintStripComponent {
  protected experienceContextService = inject(ExperienceContextService);
  protected nextHint = computed(() => EXPLORE_HINTS.find((hint) => !this.experienceContextService.doneHints().has(hint.id)) ?? null);
}
