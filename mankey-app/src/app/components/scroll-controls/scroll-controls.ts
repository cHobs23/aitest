import { Component, inject, signal, computed } from '@angular/core';
import { ScrollSimulatorService } from '../../services/scroll-simulator.service';
import { STAT_LABELS, StatKey } from '../../models/equipment.model';

type ActiveTab = 'white' | 'chaos';

@Component({
  selector: 'app-scroll-controls',
  templateUrl: './scroll-controls.html',
  styleUrl: './scroll-controls.css',
})
export class ScrollControlsComponent {
  private svc = inject(ScrollSimulatorService);

  readonly statLabels = STAT_LABELS;
  readonly activeTab = signal<ActiveTab>('white');

  // Signals forwarded from the service so the template can read them directly.
  readonly lastResult = this.svc.lastResult;
  readonly equipment = this.svc.equipment;
  readonly slotsRemaining = this.svc.slotsRemaining;
  readonly isFull = this.svc.isFull;

  // The stat bonus that would be applied on a successful white scroll for the current slot.
  readonly whiteScrollBonus = computed(() => {
    const eq = this.svc.equipment();
    if (!eq) return {};
    return this.svc.getWhiteScrollBonus(eq.slot);
  });

  // Array form of whiteScrollBonus for easy iteration in the template.
  readonly bonusEntries = computed(() =>
    (Object.entries(this.whiteScrollBonus()) as [StatKey, number][])
  );

  // Stat changes from the last scroll result, formatted for the result banner.
  // For white scroll only non-zero changes are included (there's usually just one stat affected).
  // For chaos all changes are included, even zeroes, to show the full picture.
  readonly lastResultChanges = computed((): [StatKey, number][] => {
    const r = this.lastResult();
    if (!r || !r.success) return [];
    const entries = Object.entries(r.statChanges) as [StatKey, number][];
    return r.category === 'chaos' ? entries : entries.filter(([, v]) => v !== 0);
  });

  // Whether to use White Scroll protection when applying a chaos scroll.
  // When true, a failed chaos roll does not consume a slot.
  readonly chaosUseWhiteScroll = signal(false);

  // Controls visibility of the result banner. Set to true after each scroll attempt
  // and automatically cleared after 4 seconds.
  readonly resultVisible = signal(false);
  private resultTimer: ReturnType<typeof setTimeout> | null = null;

  // Switching tabs clears the previous result so the banner doesn't bleed between tabs.
  setTab(tab: ActiveTab): void {
    this.activeTab.set(tab);
    this.lastResult.set(null);
    this.resultVisible.set(false);
  }

  attemptWhiteScroll(): void {
    this.svc.attemptWhiteScroll();
    this.showResult();
  }

  applyChaos(): void {
    this.svc.applyChaosScroll(this.chaosUseWhiteScroll());
    this.showResult();
  }

  // Shows the result banner and resets its auto-hide timer on every new scroll.
  private showResult(): void {
    this.resultVisible.set(true);
    if (this.resultTimer) clearTimeout(this.resultTimer);
    this.resultTimer = setTimeout(() => this.resultVisible.set(false), 4000);
  }

  formatDelta(delta: number): string {
    return delta > 0 ? `+${delta}` : `${delta}`;
  }
}
