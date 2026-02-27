import { Component, input, computed, inject } from '@angular/core';
import { Equipment, SLOT_LABELS, STAT_LABELS, StatKey } from '../../models/equipment.model';
import { ScrollSimulatorService } from '../../services/scroll-simulator.service';

@Component({
  selector: 'app-equipment-card',
  templateUrl: './equipment-card.html',
  styleUrl: './equipment-card.css',
})
export class EquipmentCardComponent {
  equipment = input.required<Equipment>();

  private svc = inject(ScrollSimulatorService);

  readonly slotLabels = SLOT_LABELS;
  readonly statLabels = STAT_LABELS;

  // Stat entries to display on the card. Filters out undefined values defensively,
  // though stats should always be numbers after the service processes them.
  readonly statEntries = computed(() => {
    const eq = this.equipment();
    return (Object.entries(eq.stats) as [StatKey, number][])
      .filter(([, val]) => val !== undefined);
  });

  // Array of booleans, one per upgrade slot, where true = slot has been consumed.
  // Rendered as filled/empty pip characters (■/□) on the card.
  readonly slotPips = computed(() => {
    const eq = this.equipment();
    return Array.from({ length: eq.totalSlots }, (_, i) => i < eq.usedSlots);
  });

  // Maps each stat key to how much it has changed from the item's base stats.
  // Used to colour-code stats on the card: green for gains, red for losses.
  readonly scrolledStats = computed(() => {
    const eq = this.equipment();
    const result: Partial<Record<StatKey, number>> = {};
    for (const key of Object.keys(eq.stats) as StatKey[]) {
      const base = eq.baseStats[key] ?? 0;
      const current = eq.stats[key] ?? 0;
      if (current !== base) result[key] = current - base;
    }
    return result;
  });

  // Returns the net delta for a single stat (0 if the stat is unchanged from base).
  getDelta(key: StatKey): number {
    return this.scrolledStats()[key] ?? 0;
  }

  reset(): void {
    this.svc.resetEquipment();
  }
}
