import { EquipmentSlot, StatKey } from './equipment.model';

export type ScrollCategory = 'white' | 'chaos';

// Stats added to an item on a successful white scroll attempt (10% scroll bonus).
// Each slot type has a fixed bonus — the user cannot choose which stats to boost.
export const WHITE_SCROLL_BONUS: Record<EquipmentSlot, Partial<Record<StatKey, number>>> = {
  'weapon-1h':  { wAtk: 5, str: 3 },
  'weapon-2h':  { wAtk: 5, str: 3 },
  'weapon-bow': { wAtk: 5, dex: 3 },
  'weapon-xbow':{ wAtk: 5, dex: 3 },
  'weapon-wand':{ mAtk: 5, int: 3 },
  helmet:  { int: 5, mp: 3 },
  top:     { str: 5, def: 3 },
  bottom:  { str: 3, def: 2 },
  overall: { str: 5, def: 3 },
  shoes:   { dex: 3, def: 2 },
  gloves:  { wAtk: 3 },
  cape:    { str: 3, def: 2 },
  shield:  { wAtk: 5, str: 3 },
  earring: { int: 5, luk: 3 },
  ring:    { str: 3, def: 2 },
  pendant: { str: 3, def: 2 },
  face:    { str: 3, dex: 1 },
  eye:     { str: 3, dex: 1 },
};

// The outcome of a single scroll attempt, returned by the service and stored in the log.
export interface ScrollResult {
  category: ScrollCategory;
  success: boolean;
  // Stat deltas applied to the item. Empty on any failed scroll attempt.
  statChanges: Partial<Record<StatKey, number>>;
  // Whether this attempt consumed an upgrade slot.
  // White scroll: true on success, false on fail (slot protected).
  // Chaos scroll: true on success always; true on fail unless white scroll protection was used.
  slotConsumed: boolean;
}

// A single entry in the scroll history log.
export interface ScrollLogEntry {
  id: number;
  category: ScrollCategory;
  result: ScrollResult;
  // Snapshot of the item's stats immediately after this scroll was applied.
  statsAfter: Partial<Record<StatKey, number>>;
  slotsAfter: number;
  totalSlots: number;
}
