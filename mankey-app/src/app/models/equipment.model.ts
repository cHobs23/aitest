// All stat keys that can appear on any piece of equipment.
// Used as keys throughout the app to keep stat references type-safe.
export type StatKey =
  | 'str' | 'dex' | 'int' | 'luk'
  | 'hp' | 'mp'
  | 'wAtk' | 'mAtk'
  | 'def' | 'mDef'
  | 'speed' | 'jump'
  | 'acc' | 'avoid';

// Human-readable display names for each stat, used in the UI.
export const STAT_LABELS: Record<StatKey, string> = {
  str: 'STR',
  dex: 'DEX',
  int: 'INT',
  luk: 'LUK',
  hp: 'MaxHP',
  mp: 'MaxMP',
  wAtk: 'Weapon ATK',
  mAtk: 'Magic ATK',
  def: 'Weapon DEF',
  mDef: 'Magic DEF',
  speed: 'Speed',
  jump: 'Jump',
  acc: 'Accuracy',
  avoid: 'Avoidability',
};

// Every equipment slot the simulator supports.
export type EquipmentSlot =
  | 'weapon-1h' | 'weapon-2h' | 'weapon-bow' | 'weapon-xbow' | 'weapon-wand'
  | 'helmet' | 'top' | 'bottom' | 'overall' | 'shoes' | 'gloves' | 'cape' | 'shield'
  | 'earring' | 'ring' | 'pendant' | 'face' | 'eye';

// Human-readable display names for each slot, shown in dropdowns and item cards.
export const SLOT_LABELS: Record<EquipmentSlot, string> = {
  'weapon-1h': '1H Weapon',
  'weapon-2h': '2H Weapon',
  'weapon-bow': 'Bow',
  'weapon-xbow': 'Crossbow',
  'weapon-wand': 'Wand / Staff',
  helmet: 'Helmet',
  top: 'Top',
  bottom: 'Bottom',
  overall: 'Overall',
  shoes: 'Shoes',
  gloves: 'Gloves',
  cape: 'Cape',
  shield: 'Shield',
  earring: 'Earring',
  ring: 'Ring',
  pendant: 'Pendant',
  face: 'Face Accessory',
  eye: 'Eye Accessory',
};

// Which stats are valid for each slot. Controls which stat inputs appear in
// the setup form and which stats white scroll bonuses are applied to.
export const SLOT_STATS: Record<EquipmentSlot, StatKey[]> = {
  'weapon-1h':  ['wAtk', 'str', 'dex'],
  'weapon-2h':  ['wAtk', 'str', 'dex'],
  'weapon-bow': ['wAtk', 'dex'],
  'weapon-xbow':['wAtk', 'dex'],
  'weapon-wand':['mAtk', 'int'],
  helmet:  ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'def', 'mDef'],
  top:     ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'def', 'mDef'],
  bottom:  ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'def'],
  overall: ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'def', 'mDef', 'speed', 'jump'],
  shoes:   ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'wAtk', 'def', 'mDef', 'speed', 'jump'],
  gloves:  ['str', 'dex', 'int', 'luk', 'wAtk', 'mAtk', 'def', 'mDef', 'acc', 'avoid'],
  cape:    ['str', 'dex', 'int', 'luk', 'wAtk', 'def', 'mDef', 'speed', 'jump'],
  shield:  ['str', 'dex', 'int', 'luk', 'wAtk', 'mAtk', 'def', 'mDef', 'hp', 'mp'],
  earring: ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'def', 'mDef'],
  ring:    ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'def', 'mDef'],
  pendant: ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'def', 'mDef'],
  face:    ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'acc', 'avoid'],
  eye:     ['str', 'dex', 'int', 'luk', 'hp', 'mp', 'acc', 'avoid'],
};

// Default number of upgrade slots for each slot type, matching Maple Royals values.
export const DEFAULT_SLOTS: Record<EquipmentSlot, number> = {
  'weapon-1h':  7,
  'weapon-2h':  7,
  'weapon-bow': 7,
  'weapon-xbow':7,
  'weapon-wand':7,
  helmet:  5,
  top:     5,
  bottom:  5,
  overall: 10,
  shoes:   5,
  gloves:  5,
  cape:    5,
  shield:  5,
  earring: 5,
  ring:    3,
  pendant: 3,
  face:    5,
  eye:     5,
};

// Pre-filled base stats shown in the setup form when a slot type is selected.
// Users can adjust these values before equipping the item.
export const DEFAULT_STATS: Record<EquipmentSlot, Partial<Record<StatKey, number>>> = {
  'weapon-1h':  { wAtk: 60 },
  'weapon-2h':  { wAtk: 75 },
  'weapon-bow': { wAtk: 65, dex: 0 },
  'weapon-xbow':{ wAtk: 65, dex: 0 },
  'weapon-wand':{ mAtk: 55, int: 0 },
  helmet:  { int: 0, hp: 30, def: 15, mDef: 15 },
  top:     { str: 3, dex: 3, def: 10 },
  bottom:  { str: 2, dex: 2, def: 8 },
  overall: { str: 5, dex: 5, def: 10 },
  shoes:   { dex: 1, def: 5, speed: 0, jump: 0 },
  gloves:  { str: 0, dex: 0, wAtk: 0, def: 3 },
  cape:    { str: 1, dex: 1, def: 2, speed: 0 },
  shield:  { def: 15, mDef: 10 },
  earring: { int: 3, luk: 3 },
  ring:    { str: 1, dex: 1, int: 1, luk: 1 },
  pendant: { str: 1, dex: 1, int: 1, luk: 1 },
  face:    { str: 1, dex: 1, acc: 0 },
  eye:     { str: 1, dex: 1, acc: 0 },
};

// Represents an item currently loaded into the simulator.
export interface Equipment {
  name: string;
  slot: EquipmentSlot;
  // Current stat values after all scrolling. Updated in place as scrolls are applied.
  stats: Partial<Record<StatKey, number>>;
  // Snapshot of stats at setup time, used to compute deltas shown on the item card
  // and to restore the item when the user clicks Reset.
  baseStats: Partial<Record<StatKey, number>>;
  totalSlots: number;
  // Number of upgrade slots consumed so far (incremented on scroll success, or chaos fail without white scroll).
  usedSlots: number;
}
