import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SeasonKind, WeatherKind } from '@meadow-engine/core';
import { ExperienceContextService, SEASON_OPTIONS, WEATHER_OPTIONS } from '@meadow-pages/experience/shared/experience-context';
import { TxIcon } from '@tectra-ng/icons';
import { TxButton } from '@tectra-ng/ui/button';
import { TxSelectButton } from '@tectra-ng/ui/select-button';
import { TxSlider } from '@tectra-ng/ui/slider';
import { TxToggleSwitch } from '@tectra-ng/ui/toggle-switch';
import { TxTooltip } from '@tectra-ng/ui/tooltip';
import { formatClock } from '../../functions/clock.function';

@Component({
  selector: 'mdw-control-dock',
  imports: [FormsModule, TxSelectButton, TxSlider, TxToggleSwitch, TxButton, TxTooltip, TxIcon],
  templateUrl: './control-dock.component.html',
  styleUrl: './control-dock.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ControlDockComponent {
  protected experienceContextService = inject(ExperienceContextService);
  protected clock = computed(() => formatClock(this.experienceContextService.telemetry()?.hour ?? this.experienceContextService.hour()));
  protected expanded = signal(false);
  protected weatherOptions = WEATHER_OPTIONS;
  protected seasonOptions = SEASON_OPTIONS;
  protected walking = computed(() => this.experienceContextService.mode() === 'walk');

  protected changeHour(value: unknown): void {
    if (typeof value !== 'number') return;
    this.experienceContextService.stopLive();
    this.experienceContextService.timeFlows.set(false);
    this.experienceContextService.hour.set(value);
  }

  protected changeWind(value: unknown): void {
    if (typeof value === 'number') this.experienceContextService.wind.set(value / 100);
  }

  protected changeWeather(value: unknown): void {
    if (!WEATHER_OPTIONS.some((option) => option.value === value)) return;
    this.experienceContextService.stopLive();
    this.experienceContextService.weather.set(value as WeatherKind);
  }

  protected changeSeason(value: unknown): void {
    if (!SEASON_OPTIONS.some((option) => option.value === value)) return;
    this.experienceContextService.stopLive();
    this.experienceContextService.season.set(value as SeasonKind);
  }

  protected toggleSound(): void {
    this.experienceContextService.sound.update((value) => !value);
  }
}
