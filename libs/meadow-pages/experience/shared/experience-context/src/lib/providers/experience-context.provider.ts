import { Provider } from '@angular/core';
import { ExperienceContextService } from '../services/experience-context.service';
import { SharedMeadowService } from '../services/shared-meadow.service';

export function provideExperienceContext(): Provider[] {
  return [SharedMeadowService, ExperienceContextService];
}
