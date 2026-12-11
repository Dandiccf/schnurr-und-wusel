// Gemeinsame Konstanten, Katalog-Maps & pure Hilfsfunktionen für WorldSim & Fachmodule
import {
  STARTER_PETS,
  ADOPTION_POOL,
  SHOP_ITEMS,
  INITIAL_FURNITURE,
  FOREST_CABIN_STARTER_FURNITURE,
  COASTAL_VILLA_STARTER_FURNITURE,
  MOMENT_BADGES,
  MUSIC_TRACKS,
  CARRY_ITEMS,
  SMART_MACHINES,
  TRICKS,
  STICKERS,
  STARTER_CHOICES,
  STORY_CHAPTERS,
  PET_ACCESSORIES,
  ROOM_STYLES,
  HIDE_SPOTS,
  PHOTO_COMMISSIONS,
  HOUSES,
  WORLD_LOCATIONS,
  SOUVENIRS,
  DIY_RECIPES,
  FRIEND_HOUSES,
  GUESTBOOK_STICKERS
} from '../data/catalog.js?v=38';
import { NAV_SURFACE_NODES } from './navGraph.js?v=38';

export const ROOM_FURNITURE_CAP = {
  living: 9,
  kitchen: 5,
  loft: 9,
  bedroom: 7,
  atelier: 7,
  garden: 9
};
export const ROOM_WALKABLE_CAP = 3;
export const SOLID_FURNITURE_PASSAGE_GAP = 0.72;

export const LEGACY_STARTER_FURNITURE_UIDS = [
  'init-box',
  'init-bed-1',
  'init-scratch',
  'init-plant',
  'init-bed-dog',
  'init-garden-liege'
];
export const NEW_STARTER_FURNITURE_UIDS_V27 = [
  'init-couch',
  'init-bookshelf',
  'init-floor-lamp',
  'init-living-rug',
  'init-herb-table',
  'init-loft-cushions',
  'init-loft-tent',
  'init-loft-mobile'
];
export const FURNITURE_COLLISION_RADII = {
  plushCouch: 1.05,
  bookshelf: 0.58,
  loftTent: 0.75,
  loftCushions: 0.68,
  herbTable: 0.42,
  floorLamp: 0.30,
  loftMobile: 0.48
};
export const WALL_FLUSH_FURNITURE_IDS = new Set([
  'plushCouch',
  'bookshelf',
  'floorLamp',
  'forestLanternStand',
  'lighthouseLamp',
  'pottedPlant',
  'herbTable'
]);
export const LOFT_ATTRACTION_ITEM_MAP = {
  loft_tent: 'loftTent',
  loft_cushion_fort: 'loftCushions',
  loft_mobile: 'loftMobile'
};
export const ITEM_TO_LOFT_ATTRACTION_ID = {
  loftTent: 'loft_tent',
  loftCushions: 'loft_cushion_fort',
  loftMobile: 'loft_mobile'
};

export const HOUSE_LEVEL_GIFTS = {
  2: { coins: 40, bells: 1, bonusAccessory: 'bow' },
  3: { coins: 50, bells: 1, bonusAccessory: null },
  4: { coins: 60, bells: 1, bonusAccessory: null },
  5: { coins: 70, bells: 1, bonusAccessory: null },
  6: { coins: 75, bells: 1, bonusAccessory: null },
  7: { coins: 85, bells: 1, bonusAccessory: null }
};

export const SPECIES_FAVORITE_FURNITURE = {
  cat: new Set([
    'cardboardBox',
    'scratchTower',
    'plushBed',
    'royalPillow',
    'yarnBasket',
    'catPlant',
    'pottedPlant',
    'cozyRug',
    'tunnel',
    'plushCouch',
    'bookshelf',
    'livingRug',
    'loftTent',
    'loftCushions',
    'loftMobile',
    'herbTable',
    'bakeryDisplay',
    'bubbleFountain',
    'mossTerrarium',
    'cabinHearthRug',
    'pineTreeBed',
    'forestLanternStand',
    'coastalStripedRug',
    'shellCradleBed',
    'lighthouseLamp',
    'shellWindChime'
  ]),
  dog: new Set([
    'plushBed',
    'royalPillow',
    'dogHouse',
    'gardenBench',
    'gardenSwing',
    'sunRug',
    'cozyRug',
    'plushCouch',
    'livingRug',
    'loftTent',
    'loftCushions',
    'loftMobile',
    'bakeryDisplay',
    'bubbleFountain',
    'mossTerrarium',
    'cabinHearthRug',
    'pineTreeBed',
    'forestLanternStand',
    'coastalStripedRug',
    'shellCradleBed',
    'lighthouseLamp',
    'shellWindChime'
  ]),
  rabbit: new Set([
    'catPlant',
    'pottedPlant',
    'cozyRug',
    'plushBed',
    'tunnel',
    'sunRug',
    'plushCouch',
    'livingRug',
    'loftTent',
    'loftCushions',
    'herbTable',
    'bakeryDisplay',
    'bubbleFountain',
    'mossTerrarium',
    'cabinHearthRug',
    'pineTreeBed',
    'forestLanternStand',
    'coastalStripedRug',
    'shellCradleBed',
    'lighthouseLamp',
    'shellWindChime'
  ]),
  hamster: new Set([
    'hamsterWheel',
    'cardboardBox',
    'tunnel',
    'cozyRug',
    'livingRug',
    'loftTent',
    'loftCushions',
    'herbTable',
    'bakeryDisplay',
    'bubbleFountain',
    'mossTerrarium',
    'cabinHearthRug',
    'pineTreeBed',
    'forestLanternStand',
    'coastalStripedRug',
    'shellCradleBed',
    'lighthouseLamp',
    'shellWindChime'
  ]),
  bird: new Set([
    'birdPerch',
    'scratchTower',
    'pottedPlant',
    'sunRug',
    'bookshelf',
    'loftMobile',
    'herbTable',
    'bakeryDisplay',
    'bubbleFountain',
    'mossTerrarium',
    'cabinHearthRug',
    'pineTreeBed',
    'forestLanternStand',
    'coastalStripedRug',
    'shellCradleBed',
    'lighthouseLamp',
    'shellWindChime'
  ])
};

export const SAVE_KEY = 'schnurr-wusel.v2.save';
export const POND_CENTER = { x: 14.2, z: -1.8 };
export const POND_RADIUS = 1.85;
export const BOWL_POSITIONS = {
  food: [1.8, 0, -2.0],
  water: [2.8, 0, -2.0]
};
export const BOWL_RING_OFFSETS = [
  [-0.48, 0.28],
  [-0.18, 0.54],
  [0.18, 0.54],
  [0.48, 0.28],
  [0.0, 0.62]
];
export const MISCHIEF_PROP_MAX_TOTAL = 5;
export const MISCHIEF_PROP_MAX_KIBBLE = 2;
export const MISCHIEF_PROP_MAX_MUD = 2;
export const VALID_MISCHIEF_PROP_KINDS = new Set(['glass', 'lawnHole', 'kibbleMess', 'mudPrints']);
export const LITTER_POS = [5.1, 0, -2.0];
export const DOG_TOILET_POS = [9.2, 0, -2.8];

// 4 Jahreszeiten + exakte gemeinsame 3D-Garten-Spots (Single Source of Truth mit houseBuilder.js!)
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const WEATHERS = ['sunny', 'breeze', 'rain', 'storm'];
export const UPPER_LIGHT_ROOMS = ['loft', 'bedroom', 'atelier'];
export const SEASON_META = {
  spring: { id: 'spring', name: 'Frühling', icon: '🌸' },
  summer: { id: 'summer', name: 'Sommer', icon: '☀️' },
  autumn: { id: 'autumn', name: 'Herbst', icon: '🍂' },
  winter: { id: 'winter', name: 'Winter', icon: '❄️' }
};
export const SEASONAL_GARDEN_SPOTS = {
  springBlossoms: { room: 'garden', x: 9.8, z: 0.55, label: 'Erste Frühlingsblüten', icon: '🌸' },
  summerShadeTree: { room: 'garden', x: 15.75, z: -3.35, label: 'Schatten unterm Apfelbaum', icon: '🌳' },
  summerShadeUmbrella: { room: 'garden', x: 9.4, z: -1.95, label: 'Schatten unterm Sonnenschirm', icon: '⛱️' },
  autumnLeafPile: { room: 'garden', x: 12.55, z: 0.85, label: 'Raschelnder Blätterhaufen', icon: '🍂' },
  winterSnowPile: { room: 'garden', x: 12.55, z: 0.85, label: 'Schneehaufen & Tiefschnee', icon: '❄️' }
};

// Abwärtskompatibler Export – gespeist direkt aus dem zentralen 3D-NavGraph!
export const STATIC_ELEVATED_SPOTS = NAV_SURFACE_NODES;

export const ROOM_CHAIN = ['loft', 'living', 'kitchen', 'garden'];
export const ROOM_GRAPH = {
  garden: ['kitchen'],
  kitchen: ['garden', 'living'],
  living: ['kitchen', 'loft'],
  loft: ['living', 'bedroom', 'atelier'],
  bedroom: ['loft', 'atelier'],
  atelier: ['loft', 'bedroom']
};
export const ROOM_OPEN_CENTERS = {
  living: { x: -5.5, z: 0.8 },
  kitchen: { x: 2.5, z: 0.9 },
  garden: { x: 11.8, z: 0.9 },
  loft: { x: -1.8, z: 0.9 },
  bedroom: { x: -4.2, z: 1.15 },
  atelier: { x: 2.2, z: 0.9 }
};
export const TV_WATCH_POS = { room: 'living', x: -5.4, z: -0.75 };
export const LIVING_RUG_POS = { room: 'living', x: -6.15, z: 0.35 };
export const COUCH_RUB_POS = { room: 'living', x: -5.02, z: -1.62 };
export const SUN_SPOTS = [
  { room: 'living', x: -5.9, z: 1.4 },
  { room: 'living', x: -3.5, z: 1.6 },
  { room: 'garden', x: 8.6, z: 0.8 },
  { room: 'garden', x: 12.6, z: 2.3 },
  { room: 'loft', x: -1.8, z: 0.7 },
  { room: 'bedroom', x: -4.3, z: 1.0 },
  { room: 'atelier', x: 2.2, z: 0.85 }
];
export const SECOND_FLOOR_COORDS = {
  secretCloset: { room: 'bedroom', x: -2.85, y: 8.85, z: -1.65, frontX: -2.85, frontZ: -1.05 },
  bubbleMachine: { room: 'atelier', x: 1.55, y: 9.0, z: -1.35 },
  telescope: { room: 'atelier', x: 3.85, y: 9.4, z: -1.30 }
};
export const TELESCOPE_DISCOVERIES = [
  { icon: '🌌', title: 'Sternbild „Großer Schnurrer“', text: 'Sieben goldene Sterne formen am Himmel eine riesige schlummernde Katze!' },
  { icon: '🌠', title: 'Wunsch-Sternschnuppe', text: 'Eine silberne Sternschnuppe zieht genau über den Sonnengarten hinweg!' },
  { icon: '🌈', title: 'Regenbogen über der Schnurr-Allee', text: 'In der Ferne schimmert ein zarter Pastell-Regenbogen hinter den Apfelbäumen.' },
  { icon: '🦉', title: 'Schlafende Waldeule', text: 'Auf der hohen Kiefer jenseits des Gartens blinzelt dir eine plüschige Eule zu.' },
  { icon: '🎈', title: 'Heißluftballon am Horizont', text: 'Ein bunt gestreifter Heißluftballon mit Pfoten-Wimpel schwebt friedlich vorbei!' },
  { icon: '🌕', title: 'Honigmond-Krater', text: 'Durch das Messing-Teleskop sieht der Mond aus wie ein riesiger goldener Käsekuchen!' }
];

export const SLEEP_FURNITURE_IDS = new Set(['plushBed', 'royalPillow', 'gardenSwing', 'pineTreeBed', 'shellCradleBed']);
export const MISCHIEF_GLASS_SPOTS = {
  window: {
    spotId: 'window',
    room: 'living',
    x: -8.35,
    y: 1.32,
    z: -2.96,
    standX: -8.20,
    standY: 1.32,
    standZ: -3.02,
    label: 'auf der Wohnzimmer-Fensterbank'
  },
  kitchen: {
    spotId: 'kitchen',
    room: 'kitchen',
    x: 3.70,
    y: 1.048,
    z: -2.85,
    standX: 3.38,
    standY: 1.045,
    standZ: -2.98,
    nodeId: 'kitchen_counter_glass',
    label: 'auf der Küchenzeile'
  }
};
export const SHOP_ITEM_MAP = new Map(SHOP_ITEMS.map((item) => [item.id, item]));
export const ADOPTION_MAP = new Map(ADOPTION_POOL.map((p) => [p.id, p]));
export const STARTER_MAP = new Map(STARTER_PETS.map((p) => [p.id, p]));
export const STARTER_CHOICE_MAP = new Map((STARTER_CHOICES || []).map((p) => [p.id, p]));
export const INITIAL_FURNITURE_MAP = new Map((INITIAL_FURNITURE || []).map((f) => [f.uid, f]));
export const CARRY_ITEM_MAP = new Map((CARRY_ITEMS || []).map((c) => [c.id, c]));
export const STORY_CHAPTER_MAP = new Map((STORY_CHAPTERS || []).map((c) => [c.id, c]));
export const MOMENT_BADGE_MAP = new Map(MOMENT_BADGES.map((m) => [m.id, m]));
export const SMART_MACHINE_MAP = new Map(SMART_MACHINES.map((m) => [m.id, m]));
export const TRICK_MAP = new Map((TRICKS || []).map((t) => [t.id, t]));
export const STICKER_MAP = new Map((STICKERS || []).map((s) => [s.id, s]));
export const PET_ACCESSORY_MAP = new Map((PET_ACCESSORIES || []).map((a) => [a.id, a]));
export const ROOM_STYLE_MAP = new Map((ROOM_STYLES || []).map((s) => [s.id, s]));
export const HIDE_SPOT_MAP = new Map((HIDE_SPOTS || []).map((s) => [s.id, s]));
export const PHOTO_COMMISSION_MAP = new Map((PHOTO_COMMISSIONS || []).map((c) => [c.id, c]));
export const HOUSE_MAP = new Map((HOUSES || []).map((h) => [h.id, h]));
export const WORLD_LOCATION_MAP = new Map((WORLD_LOCATIONS || []).map((loc) => [loc.id, loc]));
export const SOUVENIR_MAP = new Map((SOUVENIRS || []).map((s) => [s.id, s]));
export const DIY_RECIPE_MAP = new Map((DIY_RECIPES || []).map((r) => [r.id, r]));
export const FRIEND_HOUSE_MAP = new Map((FRIEND_HOUSES || []).map((f) => [f.id, f]));
export const GUESTBOOK_STICKER_MAP = new Map((GUESTBOOK_STICKERS || []).map((g) => [g.id, g]));
export {
  HOUSES,
  FOREST_CABIN_STARTER_FURNITURE,
  COASTAL_VILLA_STARTER_FURNITURE,
  WORLD_LOCATIONS,
  SOUVENIRS,
  DIY_RECIPES,
  FRIEND_HOUSES,
  GUESTBOOK_STICKERS
};
export const STARTER_TRACK_IDS = ['pfoten_morgen', 'kuechen_bossa'];

export function getMusicTrackCatalog() {
  return Array.isArray(MUSIC_TRACKS) ? MUSIC_TRACKS : [];
}

export function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export function pickRandom(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

export function normalizeAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

export function lerpAngle(current, target, t) {
  const diff = normalizeAngle(target - current);
  return normalizeAngle(current + diff * clamp(t, 0, 1));
}

export function formatGameTime(hour) {
  const h = ((Number.isFinite(hour) ? hour : 10.5) % 24 + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function distXZ(ax, az, bx, bz) {
  return Math.hypot(bx - ax, bz - az);
}

export function pointSegmentDistanceXZ(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / lenSq, 0, 1);
  const projX = ax + t * dx;
  const projZ = az + t * dz;
  return Math.hypot(px - projX, pz - projZ);
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const pick = pickRandom;
