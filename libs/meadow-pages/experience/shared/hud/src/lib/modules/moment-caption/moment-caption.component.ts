import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ExperienceContextService } from '@meadow-pages/experience/shared/experience-context';

@Component({
  selector: 'mdw-moment-caption',
  templateUrl: './moment-caption.component.html',
  styleUrl: './moment-caption.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MomentCaptionComponent {
  protected experienceContextService = inject(ExperienceContextService);
}
