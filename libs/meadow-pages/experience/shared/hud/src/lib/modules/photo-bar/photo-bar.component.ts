import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExperienceContextService, PHOTO_FILTERS } from '@meadow-pages/experience/shared/experience-context';
import { TxButton } from '@tectra-ng/ui/button';
import { TxSelectButton } from '@tectra-ng/ui/select-button';
import { TxToggleSwitch } from '@tectra-ng/ui/toggle-switch';

@Component({
  selector: 'mdw-photo-bar',
  imports: [FormsModule, TxButton, TxSelectButton, TxToggleSwitch],
  templateUrl: './photo-bar.component.html',
  styleUrl: './photo-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhotoBarComponent {
  protected experienceContextService = inject(ExperienceContextService);
  protected filters = PHOTO_FILTERS;

  protected changeFilter(value: unknown): void {
    if (typeof value === 'number') this.experienceContextService.photoFilter.set(value);
  }
}
