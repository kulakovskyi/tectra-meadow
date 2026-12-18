import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CREDITS, ExperienceContextService } from '@meadow-pages/experience/shared/experience-context';
import { TxDialog } from '@tectra-ng/ui/dialog';

@Component({
  selector: 'mdw-credits-modal',
  imports: [TxDialog],
  templateUrl: './credits-modal.component.html',
  styleUrl: './credits-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreditsModalComponent {
  protected experienceContextService = inject(ExperienceContextService);
  protected credits = CREDITS;
}
