import { Component, inject, computed } from '@angular/core';
import { ScrollSimulatorService } from '../../services/scroll-simulator.service';
import { STAT_LABELS, StatKey } from '../../models/equipment.model';
import { ScrollLogEntry } from '../../models/scroll.model';

@Component({
  selector: 'app-scroll-history',
  templateUrl: './scroll-history.html',
  styleUrl: './scroll-history.css',
})
export class ScrollHistoryComponent {
  private svc = inject(ScrollSimulatorService);

  readonly statLabels = STAT_LABELS;
  readonly log = this.svc.scrollLog;

  // Summary counters shown in the history header.
  readonly whiteSuccesses = computed(() =>
    this.log().filter(e => e.category === 'white' && e.result.success).length
  );

  readonly whiteAttempts = computed(() =>
    this.log().filter(e => e.category === 'white').length
  );

  readonly chaosAttempts = computed(() =>
    this.log().filter(e => e.category === 'chaos').length
  );

  // Formats a successful scroll's stat changes into a compact string like "+5 Weapon ATK, +3 STR".
  // Returns an empty string for failed scrolls (nothing to show).
  formatChanges(entry: ScrollLogEntry): string {
    if (!entry.result.success) return '';
    const changes = entry.result.statChanges;
    return (Object.entries(changes) as [StatKey, number][])
      .filter(([, v]) => v !== 0)
      .map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${this.statLabels[k]}`)
      .join(', ');
  }

  // True if at least one stat changed by a non-zero amount, used to decide
  // whether to render the change summary line in the history entry.
  hasMeaningfulChanges(entry: ScrollLogEntry): boolean {
    return Object.values(entry.result.statChanges).some(v => v !== 0);
  }
}
