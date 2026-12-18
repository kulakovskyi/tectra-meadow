import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ExperienceContextService, HELP_ITEMS } from '@meadow-pages/experience/shared/experience-context';
import { TxIcon } from '@tectra-ng/icons';
import { TxButton } from '@tectra-ng/ui/button';
import { TxDialog } from '@tectra-ng/ui/dialog';

@Component({
  selector: 'mdw-help-modal',
  imports: [TxDialog, TxIcon, TxButton],
  templateUrl: './help-modal.component.html',
  styleUrl: './help-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpModalComponent {
  protected experienceContextService = inject(ExperienceContextService);
  protected items = HELP_ITEMS;

  protected openCredits(): void {
    this.experienceContextService.helpOpen.set(false);
    this.experienceContextService.creditsOpen.set(true);
  }
}
