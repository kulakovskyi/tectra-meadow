import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ExperienceContextService } from '@meadow-pages/experience/shared/experience-context';
import { TxIcon } from '@tectra-ng/icons';
import { TxButton } from '@tectra-ng/ui/button';

@Component({
  selector: 'mdw-intro-screen',
  imports: [TxButton, TxIcon],
  templateUrl: './intro-screen.component.html',
  styleUrl: './intro-screen.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntroScreenComponent {
  protected experienceContextService = inject(ExperienceContextService);
}
