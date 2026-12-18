import { Provider } from '@angular/core';
import { ExperienceContextService } from '../services/experience-context.service';

export function provideExperienceContext(): Provider[] {
  return [ExperienceContextService];
}
