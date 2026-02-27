import { Component, output, signal, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  EquipmentSlot,
  SLOT_LABELS,
  SLOT_STATS,
  StatKey,
  STAT_LABELS,
} from '../../models/equipment.model';
import { ScrollSimulatorService } from '../../services/scroll-simulator.service';

interface SlotGroup {
  label: string;
  slots: EquipmentSlot[];
}

// Grouped slot options used to render <optgroup> elements in the slot dropdown.
const SLOT_GROUPS: SlotGroup[] = [
  {
    label: 'Weapon',
    slots: ['weapon-1h', 'weapon-2h', 'weapon-bow', 'weapon-xbow', 'weapon-wand'],
  },
  {
    label: 'Armor',
    slots: ['helmet', 'top', 'bottom', 'overall', 'shoes', 'gloves', 'cape', 'shield'],
  },
  {
    label: 'Accessory',
    slots: ['earring', 'ring', 'pendant', 'face', 'eye'],
  },
];

@Component({
  selector: 'app-equipment-setup',
  imports: [FormsModule],
  templateUrl: './equipment-setup.html',
  styleUrl: './equipment-setup.css',
})
export class EquipmentSetupComponent {
  // Emitted after the user clicks "Equip Item" so parent components can react.
  equipped = output<void>();

  private svc = inject(ScrollSimulatorService);

  readonly slotGroups = SLOT_GROUPS;
  readonly slotLabels = SLOT_LABELS;
  readonly statLabels = STAT_LABELS;

  selectedSlot = signal<EquipmentSlot>('weapon-1h');
  itemName = signal('');
  totalSlots = signal(7);
  statValues = signal<Partial<Record<StatKey, number>>>({});

  // Recomputes whenever the selected slot changes, driving which stat inputs are shown.
  readonly availableStats = computed(() => SLOT_STATS[this.selectedSlot()]);

  constructor() {
    // Populate the form with sensible defaults for the initial slot selection.
    this.loadDefaults(this.selectedSlot());
  }

  onSlotChange(slot: EquipmentSlot): void {
    this.selectedSlot.set(slot);
    this.loadDefaults(slot);
  }

  // Fills in default slot count and stat values when the slot type changes.
  // The item name is only auto-filled if the user hasn't typed one yet.
  private loadDefaults(slot: EquipmentSlot): void {
    this.totalSlots.set(this.svc.getDefaultSlots(slot));
    this.statValues.set(this.svc.getDefaultStats(slot));
    if (!this.itemName()) {
      this.itemName.set(SLOT_LABELS[slot]);
    }
  }

  getStatValue(key: StatKey): number {
    return this.statValues()[key] ?? 0;
  }

  // Parses the raw string from the number input and clamps it to a non-negative integer.
  setStatValue(key: StatKey, value: string): void {
    const num = parseInt(value, 10);
    this.statValues.update(s => ({ ...s, [key]: isNaN(num) ? 0 : Math.max(0, num) }));
  }

  // Passes the configured item to the service and notifies the parent.
  equip(): void {
    const slot = this.selectedSlot();
    const name = this.itemName().trim() || SLOT_LABELS[slot];
    const stats = { ...this.statValues() };
    this.svc.setupEquipment(slot, name, stats, this.totalSlots());
    this.equipped.emit();
  }
}
