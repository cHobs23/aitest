import { Injectable, signal, computed } from '@angular/core';
import {
  Equipment,
  EquipmentSlot,
  StatKey,
  DEFAULT_SLOTS,
  DEFAULT_STATS,
  SLOT_STATS,
} from '../models/equipment.model';
import {
  ScrollResult,
  ScrollLogEntry,
  WHITE_SCROLL_BONUS,
} from '../models/scroll.model';

@Injectable({ providedIn: 'root' })
export class ScrollSimulatorService {
  // The item currently loaded into the simulator. Null until the user equips an item.
  readonly equipment = signal<Equipment | null>(null);

  // Full history of scroll attempts, newest entry first.
  readonly scrollLog = signal<ScrollLogEntry[]>([]);

  // The result of the most recent scroll attempt, used to drive the result banner in the UI.
  readonly lastResult = signal<ScrollResult | null>(null);

  // Auto-incrementing ID assigned to each log entry so @for can track them reliably.
  private nextId = 0;

  readonly slotsRemaining = computed(() => {
    const eq = this.equipment();
    return eq ? eq.totalSlots - eq.usedSlots : 0;
  });

  // True when all upgrade slots on the current item have been consumed.
  readonly isFull = computed(() => this.slotsRemaining() <= 0);

  // Initialises a new item in the simulator, resetting all scroll history.
  setupEquipment(slot: EquipmentSlot, name: string, stats: Partial<Record<StatKey, number>>, totalSlots: number): void {
    const cleanStats = { ...stats };
    // Take a snapshot of the starting stats so we can compute scroll deltas
    // and restore the item when the user clicks Reset.
    const baseStats = { ...cleanStats };

    this.equipment.set({ name, slot, stats: cleanStats, baseStats, totalSlots, usedSlots: 0 });
    this.scrollLog.set([]);
    this.lastResult.set(null);
    this.nextId = 0;
  }

  // White scroll mechanic: pair a White Scroll (100%) with a 10% scroll.
  // On success (10%): stats are boosted per the slot's bonus table and the slot is consumed.
  // On fail (90%): the White Scroll absorbs the failure — no slot is lost and the item is unchanged.
  attemptWhiteScroll(): ScrollResult {
    const eq = this.equipment();
    if (!eq || this.isFull()) throw new Error('No equipment or no slots remaining');

    const success = Math.random() < 0.10;
    let result: ScrollResult;

    if (success) {
      const bonus = WHITE_SCROLL_BONUS[eq.slot];
      const statChanges: Partial<Record<StatKey, number>> = {};

      // Only apply bonus stats that are valid for this slot type.
      // This prevents e.g. a weapon bonus from adding STR to an earring.
      const slotStatKeys = SLOT_STATS[eq.slot];
      for (const [key, val] of Object.entries(bonus) as [StatKey, number][]) {
        if (slotStatKeys.includes(key)) {
          statChanges[key] = val;
        }
      }

      const newStats = { ...eq.stats };
      for (const [key, delta] of Object.entries(statChanges) as [StatKey, number][]) {
        newStats[key] = (newStats[key] ?? 0) + delta;
      }

      result = { category: 'white', success: true, statChanges, slotConsumed: true };
      this.equipment.set({ ...eq, stats: newStats, usedSlots: eq.usedSlots + 1 });
    } else {
      // Fail — White Scroll protects the slot, nothing changes on the item.
      result = { category: 'white', success: false, statChanges: {}, slotConsumed: false };
    }

    this.lastResult.set(result);
    this.appendLog(result);
    return result;
  }

  // Chaos scroll mechanic: 60% chance to randomise all stats on the item.
  // A slot is always consumed on success. On fail, a slot is also consumed UNLESS
  // the caller passes useWhiteScroll=true, in which case the White Scroll absorbs the fail.
  applyChaosScroll(useWhiteScroll = false): ScrollResult {
    const eq = this.equipment();
    if (!eq || this.isFull()) throw new Error('No equipment or no slots remaining');

    const chaosSuccess = Math.random() < 0.60;
    let result: ScrollResult;

    if (chaosSuccess) {
      const statChanges: Partial<Record<StatKey, number>> = {};
      const newStats = { ...eq.stats };

      for (const key of Object.keys(newStats) as StatKey[]) {
        const current = newStats[key] ?? 0;

        // Stats that already reached 0 are permanently gone — skip them so they
        // can't be accidentally restored by a future chaos roll.
        if (current === 0) {
          delete newStats[key];
          continue;
        }

        const delta = Math.floor(Math.random() * 11) - 5; // uniform random: -5 to +5
        const next = Math.max(0, current + delta);
        statChanges[key] = next - current; // store the actual applied delta for the result banner

        if (next === 0) {
          // Stat hit 0 — remove it from the item so it can't be rolled again.
          delete newStats[key];
        } else {
          newStats[key] = next;
        }
      }

      // Success always consumes a slot.
      result = { category: 'chaos', success: true, statChanges, slotConsumed: true };
      this.equipment.set({ ...eq, stats: newStats, usedSlots: eq.usedSlots + 1 });
    } else {
      // Fail: consume a slot unless White Scroll protection was toggled on.
      const slotConsumed = !useWhiteScroll;
      result = { category: 'chaos', success: false, statChanges: {}, slotConsumed };
      if (slotConsumed) {
        this.equipment.set({ ...eq, usedSlots: eq.usedSlots + 1 });
      }
    }

    this.lastResult.set(result);
    this.appendLog(result);
    return result;
  }

  // Restores the item to its original base stats and clears the scroll history,
  // as if the item had never been scrolled.
  resetEquipment(): void {
    const eq = this.equipment();
    if (!eq) return;
    this.equipment.set({
      ...eq,
      stats: { ...eq.baseStats },
      usedSlots: 0,
    });
    this.scrollLog.set([]);
    this.lastResult.set(null);
    this.nextId = 0;
  }

  getWhiteScrollBonus(slot: EquipmentSlot): Partial<Record<StatKey, number>> {
    return WHITE_SCROLL_BONUS[slot];
  }

  getDefaultStats(slot: EquipmentSlot): Partial<Record<StatKey, number>> {
    return { ...DEFAULT_STATS[slot] };
  }

  getDefaultSlots(slot: EquipmentSlot): number {
    return DEFAULT_SLOTS[slot];
  }

  // Appends a log entry after every scroll attempt. Reads equipment state AFTER
  // the signal has been updated so slotsAfter and statsAfter are accurate.
  private appendLog(result: ScrollResult): void {
    const eq = this.equipment()!;
    const entry: ScrollLogEntry = {
      id: this.nextId++,
      category: result.category,
      result,
      statsAfter: { ...eq.stats },
      slotsAfter: eq.usedSlots,
      totalSlots: eq.totalSlots,
    };
    this.scrollLog.update(log => [entry, ...log]);
  }
}
