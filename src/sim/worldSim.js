// Multi-Raum-Simulation, Wegfindung, Emergente Entscheidungs-KI, Körpersprache, Ökonomie, Quests & Save/Load
import {
  ROOMS,
  WORLD_PORTALS,
  STAIR_SPINE,
  STAIR_SPINE_UPPER,
  GARDEN_UPGRADE,
  SPECIES,
  QUIRKS,
  STARTER_PETS,
  ADOPTION_POOL,
  SHOP_ITEMS,
  INITIAL_FURNITURE,
  QUEST_TEMPLATES,
  MOMENT_BADGES,
  MUSIC_TRACKS,
  CARRY_ITEMS,
  HOUSE_LEVELS,
  SMART_MACHINES,
  TRICKS,
  RELATIONSHIP_TIERS,
  STICKERS,
  HOUSE_EVENTS,
  TOOLS,
  STARTER_CHOICES,
  ONBOARDING_STEPS,
  STORY_CHAPTERS,
  PET_ACCESSORIES,
  ROOM_STYLES,
  HIDE_SPOTS,
  PHOTO_COMMISSIONS
} from '../data/catalog.js?v=27';
import { PetMind, VET_CONDITIONS } from './petMind.js?v=27';
import { NeighborhoodSim, MAILBOX_POS } from './neighborhoodSim.js?v=27';
import {
  STATIC_OBSTACLES,
  NAV_SURFACE_NODES,
  LOFT_ATTRACTIONS,
  SECOND_FLOOR_ATTRACTIONS,
  FLOOR_NODE_ID,
  FURNITURE_SURFACE_HEIGHTS,
  DIG_BED_CENTER,
  DIG_BED_ENTRANCE,
  getFloorHeightAt,
  getStaticObstaclesForRoom,
  getPointStaticClearance,
  pushOutOfStaticObstacles,
  findStaticObstacleBlocker,
  computeStaticDetour,
  buildDynamicSurfaceNodes,
  isCouchNode,
  isCouchSurfaceNode,
  isCouchSeatNode,
  isCouchBackNode,
  isCouchArmNode,
  isBookshelfTopNode,
  isKitchenCounterNode,
  isKitchenHerbTableNode,
  isKitchenSurfaceNode,
  findClimbPlan,
  findBestNodeForTarget
} from './navGraph.js?v=27';

export {
  LOFT_ATTRACTIONS,
  SECOND_FLOOR_ATTRACTIONS,
  FURNITURE_SURFACE_HEIGHTS,
  getFloorHeightAt,
  isCouchNode,
  isCouchSurfaceNode,
  isCouchSeatNode,
  VET_CONDITIONS
};

export const ROOM_FURNITURE_CAP = {
  living: 9,
  kitchen: 5,
  loft: 9,
  bedroom: 7,
  atelier: 7,
  garden: 9
};
export const ROOM_WALKABLE_CAP = 3;
const SOLID_FURNITURE_PASSAGE_GAP = 0.72;

const LEGACY_STARTER_FURNITURE_UIDS = [
  'init-box',
  'init-bed-1',
  'init-scratch',
  'init-plant',
  'init-bed-dog',
  'init-garden-liege'
];
const NEW_STARTER_FURNITURE_UIDS_V27 = [
  'init-couch',
  'init-bookshelf',
  'init-floor-lamp',
  'init-living-rug',
  'init-herb-table',
  'init-loft-cushions',
  'init-loft-tent',
  'init-loft-mobile'
];
const FURNITURE_COLLISION_RADII = {
  plushCouch: 1.05,
  bookshelf: 0.58,
  loftTent: 0.75,
  loftCushions: 0.68,
  herbTable: 0.42,
  floorLamp: 0.30,
  loftMobile: 0.48
};
const WALL_FLUSH_FURNITURE_IDS = new Set([
  'plushCouch',
  'bookshelf',
  'floorLamp',
  'pottedPlant',
  'herbTable'
]);
const LOFT_ATTRACTION_ITEM_MAP = {
  loft_tent: 'loftTent',
  loft_cushion_fort: 'loftCushions',
  loft_mobile: 'loftMobile'
};
const ITEM_TO_LOFT_ATTRACTION_ID = {
  loftTent: 'loft_tent',
  loftCushions: 'loft_cushion_fort',
  loftMobile: 'loft_mobile'
};

const HOUSE_LEVEL_GIFTS = {
  2: { coins: 40, bells: 1, bonusAccessory: 'bow' },
  3: { coins: 50, bells: 1, bonusAccessory: null },
  4: { coins: 60, bells: 1, bonusAccessory: null },
  5: { coins: 70, bells: 1, bonusAccessory: null },
  6: { coins: 75, bells: 1, bonusAccessory: null },
  7: { coins: 85, bells: 1, bonusAccessory: null }
};

const SPECIES_FAVORITE_FURNITURE = {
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
    'herbTable'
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
    'loftMobile'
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
    'herbTable'
  ]),
  hamster: new Set([
    'hamsterWheel',
    'cardboardBox',
    'tunnel',
    'cozyRug',
    'livingRug',
    'loftTent',
    'loftCushions',
    'herbTable'
  ]),
  bird: new Set([
    'birdPerch',
    'scratchTower',
    'pottedPlant',
    'sunRug',
    'bookshelf',
    'loftMobile',
    'herbTable'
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
const MISCHIEF_PROP_MAX_TOTAL = 5;
const MISCHIEF_PROP_MAX_KIBBLE = 2;
const MISCHIEF_PROP_MAX_MUD = 2;
const VALID_MISCHIEF_PROP_KINDS = new Set(['glass', 'lawnHole', 'kibbleMess', 'mudPrints']);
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

const ROOM_CHAIN = ['loft', 'living', 'kitchen', 'garden'];
const ROOM_GRAPH = {
  garden: ['kitchen'],
  kitchen: ['garden', 'living'],
  living: ['kitchen', 'loft'],
  loft: ['living', 'bedroom', 'atelier'],
  bedroom: ['loft', 'atelier'],
  atelier: ['loft', 'bedroom']
};
const ROOM_OPEN_CENTERS = {
  living: { x: -5.5, z: 0.8 },
  kitchen: { x: 2.5, z: 0.9 },
  garden: { x: 11.8, z: 0.9 },
  loft: { x: -1.8, z: 0.9 },
  bedroom: { x: -4.2, z: 1.15 },
  atelier: { x: 2.2, z: 0.9 }
};
const TV_WATCH_POS = { room: 'living', x: -5.4, z: -0.75 };
const LIVING_RUG_POS = { room: 'living', x: -6.15, z: 0.35 };
const COUCH_RUB_POS = { room: 'living', x: -5.02, z: -1.62 };
const SUN_SPOTS = [
  { room: 'living', x: -5.9, z: 1.4 },
  { room: 'living', x: -3.5, z: 1.6 },
  { room: 'garden', x: 8.6, z: 0.8 },
  { room: 'garden', x: 12.6, z: 2.3 },
  { room: 'loft', x: -1.8, z: 0.7 },
  { room: 'bedroom', x: -4.3, z: 1.0 },
  { room: 'atelier', x: 2.2, z: 0.85 }
];
const SECOND_FLOOR_COORDS = {
  secretCloset: { room: 'bedroom', x: -2.85, y: 8.85, z: -1.65, frontX: -2.85, frontZ: -1.05 },
  bubbleMachine: { room: 'atelier', x: 1.55, y: 9.0, z: -1.35 },
  telescope: { room: 'atelier', x: 3.85, y: 9.4, z: -1.30 }
};
const TELESCOPE_DISCOVERIES = [
  { icon: '🌌', title: 'Sternbild „Großer Schnurrer“', text: 'Sieben goldene Sterne formen am Himmel eine riesige schlummernde Katze!' },
  { icon: '🌠', title: 'Wunsch-Sternschnuppe', text: 'Eine silberne Sternschnuppe zieht genau über den Sonnengarten hinweg!' },
  { icon: '🌈', title: 'Regenbogen über der Schnurr-Allee', text: 'In der Ferne schimmert ein zarter Pastell-Regenbogen hinter den Apfelbäumen.' },
  { icon: '🦉', title: 'Schlafende Waldeule', text: 'Auf der hohen Kiefer jenseits des Gartens blinzelt dir eine plüschige Eule zu.' },
  { icon: '🎈', title: 'Heißluftballon am Horizont', text: 'Ein bunt gestreifter Heißluftballon mit Pfoten-Wimpel schwebt friedlich vorbei!' },
  { icon: '🌕', title: 'Honigmond-Krater', text: 'Durch das Messing-Teleskop sieht der Mond aus wie ein riesiger goldener Käsekuchen!' }
];

const SLEEP_FURNITURE_IDS = new Set(['plushBed', 'royalPillow', 'gardenSwing']);
const MISCHIEF_GLASS_SPOTS = {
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
const SHOP_ITEM_MAP = new Map(SHOP_ITEMS.map((item) => [item.id, item]));
const ADOPTION_MAP = new Map(ADOPTION_POOL.map((p) => [p.id, p]));
const STARTER_MAP = new Map(STARTER_PETS.map((p) => [p.id, p]));
const STARTER_CHOICE_MAP = new Map((STARTER_CHOICES || []).map((p) => [p.id, p]));
const INITIAL_FURNITURE_MAP = new Map((INITIAL_FURNITURE || []).map((f) => [f.uid, f]));
const CARRY_ITEM_MAP = new Map((CARRY_ITEMS || []).map((c) => [c.id, c]));
const STORY_CHAPTER_MAP = new Map((STORY_CHAPTERS || []).map((c) => [c.id, c]));
const MOMENT_BADGE_MAP = new Map(MOMENT_BADGES.map((m) => [m.id, m]));
const SMART_MACHINE_MAP = new Map(SMART_MACHINES.map((m) => [m.id, m]));
const TRICK_MAP = new Map((TRICKS || []).map((t) => [t.id, t]));
const STICKER_MAP = new Map((STICKERS || []).map((s) => [s.id, s]));
const PET_ACCESSORY_MAP = new Map((PET_ACCESSORIES || []).map((a) => [a.id, a]));
const ROOM_STYLE_MAP = new Map((ROOM_STYLES || []).map((s) => [s.id, s]));
const HIDE_SPOT_MAP = new Map((HIDE_SPOTS || []).map((s) => [s.id, s]));
const PHOTO_COMMISSION_MAP = new Map((PHOTO_COMMISSIONS || []).map((c) => [c.id, c]));
const STARTER_TRACK_IDS = ['pfoten_morgen', 'kuechen_bossa'];

function getMusicTrackCatalog() {
  return Array.isArray(MUSIC_TRACKS) ? MUSIC_TRACKS : [];
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function pickRandom(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

function normalizeAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function lerpAngle(current, target, t) {
  const diff = normalizeAngle(target - current);
  return normalizeAngle(current + diff * clamp(t, 0, 1));
}

function formatGameTime(hour) {
  const h = ((Number.isFinite(hour) ? hour : 10.5) % 24 + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function distXZ(ax, az, bx, bz) {
  return Math.hypot(bx - ax, bz - az);
}

function pointSegmentDistanceXZ(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / lenSq, 0, 1);
  const projX = ax + t * dx;
  const projZ = az + t * dz;
  return Math.hypot(px - projX, pz - projZ);
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export class WorldSim {
  constructor(options = {}) {
    this._listeners = new Map();
    this.events = {
      on: (type, fn) => this.on(type, fn),
      off: (type, fn) => this.off(type, fn),
      emit: (type, payload) => this.emit(type, payload)
    };

    this._autosaveAcc = 0;
    this._treasureSpawnAcc = 0;
    this._playQuestCooldown = 0;
    this._questCursor = 0;
    this._idCounter = 1;
    this._proximityCheckAcc = 0;
    this._neighborhoodCheckAcc = 0;
    this._vetCheckAcc = 0;
    this._globalAilmentCooldownUntil = 0;
    this._starterCheckupTriggered = false;
    this._elevatedOccupants = new Map();

    this._initDefaultState();

    if (options.autoLoad !== false) {
      this.load();
    }
  }

  // ---------------------------------------------------------------------------
  // Event-System
  // ---------------------------------------------------------------------------
  on(type, fn) {
    if (typeof fn !== 'function') return () => {};
    if (!this._listeners.has(type)) {
      this._listeners.set(type, new Set());
    }
    this._listeners.get(type).add(fn);
    return () => this.off(type, fn);
  }

  off(type, fn) {
    const set = this._listeners.get(type);
    if (set) set.delete(fn);
  }

  emit(type, payload = {}) {
    const set = this._listeners.get(type);
    if (!set || set.size === 0) return;
    for (const fn of [...set]) {
      try {
        fn(payload);
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error(`[WorldSim] Event listener error (${type}):`, err);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Initialisierung & Hilfsfunktionen
  // ---------------------------------------------------------------------------
  _initDefaultState() {
    this.time = 0;
    this.hour = 10.5;
    this.timeMode = 'auto';
    this.weather = 'sunny';
    this.weatherMode = 'auto';
    this.weatherTimer = 190;
    this._lightningTimer = randRange(9, 18);
    this.season = 'spring';
    this.seasonMode = 'auto';
    this._seasonTimer = 260;

    this.roomLights = { loft: true, bedroom: true, atelier: true };
    this._roomLightsManualOff = { loft: false, bedroom: false, atelier: false };
    this._lastLightPhase = (this.hour >= 19 || this.hour < 6) ? 'night' : 'day';

    this.coins = 20;
    this.bells = 1;
    this._playCoinCooldownUntil = 0;
    this._lastLoftMobileCoinAt = -30;
    this._lastTalentBellAt = -999;
    this.storyStarted = false;
    this.onboardingActive = true;
    this.onboardingStepIndex = 0;
    this.completedChapters = new Set();
    this._checkingChapters = false;
    this.unlockedRooms = new Set(['living']);
    this.gardenUpgraded = false;
    this.tvOn = true;

    this.bowls = { food: 0.85, water: 0.9, max: 1.0 };
    this.bowlPositions = {
      food: [...BOWL_POSITIONS.food],
      water: [...BOWL_POSITIONS.water]
    };
    this.litterPosition = [...LITTER_POS];
    this.litterDirt = 0.0;
    this._litterStinkAcc = 0;

    // 6 dreistufig upgradebare Smart-Helfer-Maschinen
    this.machines = {
      autoFeeder: 0,
      selfCleanLitter: 0,
      roboVac: 0,
      groomingArch: 0,
      autoBallLauncher: 0,
      wellnessStation: 0
    };
    this.roboVacState = {
      active: false,
      room: 'kitchen',
      x: 1.15,
      z: 0.65,
      yaw: 0,
      targetX: 1.15,
      targetZ: 0.65,
      cleaning: false,
      riderPetId: null,
      rideUntil: 0,
      _waitTimer: 0
    };
    this._machineCooldowns = {};
    this.ball = {
      active: false,
      x: 12.5,
      y: 0,
      z: 0.5,
      room: 'garden',
      launchedAt: -99,
      until: 0
    };
    this._elevatedOccupants = new Map();
    this._loftAttractionOccupants = new Map();
    this._secondFloorAttractionOccupants = new Map();
    this._lastLoftVisitAt = -60;
    this._lastSecondFloorVisitAt = -60;
    this.loftMusicBoxActive = false;
    this._loftMusicBoxUntil = 0;
    this.carriedPetId = null;
    this._lastCarryRewardAt = -60;
    this._secretClosetCooldownUntil = 0;
    this._bubbleMachineCooldownUntil = 0;
    this.bubbleMachineActive = false;
    this._bubbleMachineUntil = 0;
    this._telescopeCooldownUntil = 0;
    this._telescopeDiscoveryIndex = 0;

    this.carryItems = CARRY_ITEMS
      .filter((item) => this.unlockedRooms.has(item.room))
      .map((item) => this._buildCarryItem(item));

    this.furniture = INITIAL_FURNITURE
      .filter((f) => this.unlockedRooms.has(f.room))
      .map((f) => ({
        uid: f.uid,
        itemId: f.itemId,
        room: f.room,
        x: f.x,
        z: f.z,
        rot: f.rot || 0,
        occupant: null
      }));
    this.spawnedStarterUids = new Set(this.furniture.map((f) => f.uid));
    this._starterFurnitureMigratedV27 = true;
    this.furnitureStorage = {};

    const previewDef = STARTER_CHOICES[0] || STARTER_PETS[0];
    this.ownedAccessories = new Set();
    this.ownedRoomStyles = new Set(['classic']);
    this.roomStyles = {};
    this.inventory = {
      ownedAccessories: this.ownedAccessories,
      ownedRoomStyles: this.ownedRoomStyles
    };

    const previewPet = this._createPetInstance(
      {
        ...previewDef,
        accessory: null,
        room: 'living',
        x: -6.2,
        z: 0.8,
        starterBond: 6
      },
      null,
      0
    );
    previewPet.mind.hunger = 0.14;
    previewPet.mind.thirst = 0.14;
    previewPet.mind.energy = 0.92;
    previewPet.mind.happiness = 0.92;
    previewPet.mind.hygiene = 0.92;
    previewPet.mind.play = 0.72;
    previewPet.mind.neglectLevel = 0;
    previewPet.mind.isLethargic = false;
    this.pets = [previewPet];

    this.treasures = [];
    this.treats = [];
    this.butterflies = this._createInitialButterflies();
    this.mischiefProps = [];
    this._globalMischiefCooldownUntil = 0;

    this._questCursor = 0;
    this.completedQuestsCount = 0;
    this.activeQuests = [];
    this._refillActiveQuests();

    this.unlockedTracks = new Set(STARTER_TRACK_IDS);
    this.musicMode = 'auto';
    this.activeTrackId = 'pfoten_morgen';
    this.musicVolume = 0.72;
    this.unseenTrackUnlocks = 0;
    this._lastMusicReactionAt = -30;

    this.journal = [];
    this.album = [];
    this.unlockedMoments = new Set();
    this.unlockedStickers = new Set();
    this.seenSeasons = new Set([this.season]);
    this.relationships = {};
    this._initDefaultRelationships();
    this.activeHouseEvent = null;
    this._nextEventAt = 55;
    this._lastHouseEventId = null;
    this._lastTalentShowAt = -999;
    this.awayReport = null;
    this.neighborhood = new NeighborhoodSim();
    this._neighborhoodCheckAcc = 0;
    this._townAnimalClickCooldownUntil = {
      roofBird: 0,
      strayCat: 0,
      walkerDog: 0
    };
    this._townAmbienceSoundCooldownUntil = {
      birdChirp: 0,
      catMeow: 0,
      dogBark: 0
    };
    this._vetCheckAcc = 0;
    this._globalAilmentCooldownUntil = 0;
    this._starterCheckupTriggered = false;
    this._lastPlayerRoom = 'living';
    this.activeHideAndSeek = null;
    this._nextHideAndSeekAt = 210;
    this.hideAndSeekFoundCount = 0;
    this.completedPhotoCommissions = 0;
    this.activePhotoCommission = null;
    this._claimedHouseLevel = 1;
    this._houseLevelCheckAcc = 0;
    this._ensurePhotoCommission();

    this._addJournal('🏡', 'Willkommen in deinem neuen Puppenhaus! Wähle deinen ersten Mitbewohner.');
    this._setThought(previewPet, '🏡', 'Bereit für unseren Einzug!', 8.0);
  }

  _buildCarryItem(itemDef, saved = null) {
    const roomId = saved && this.unlockedRooms.has(saved.room) ? saved.room : itemDef.room;
    const rawX = Number.isFinite(saved?.x) ? saved.x : itemDef.x;
    const rawZ = Number.isFinite(saved?.z) ? saved.z : itemDef.z;
    const clampedPos = saved
      ? this._clampSafeFloor(roomId, rawX, rawZ, 0.28, 0.30)
      : { x: rawX, z: rawZ };
    return {
      id: itemDef.id,
      kind: itemDef.kind,
      name: itemDef.name,
      icon: itemDef.icon,
      color: itemDef.color,
      favSpecies: Array.isArray(itemDef.favSpecies) ? [...itemDef.favSpecies] : [],
      room: roomId,
      x: clampedPos.x,
      y: getFloorHeightAt(roomId, clampedPos.x, clampedPos.z, null),
      z: clampedPos.z,
      carriedBy: null
    };
  }

  _ensureCarryItem(itemId) {
    if (!itemId) return null;
    const existing = (this.carryItems || []).find((i) => i.id === itemId);
    if (existing) return existing;
    const def = CARRY_ITEM_MAP.get(itemId);
    if (!def || !this.unlockedRooms.has(def.room)) return null;
    const created = this._buildCarryItem(def);
    this.carryItems.push(created);
    return created;
  }

  _ensureInitialFurniture(furnUid, override = null) {
    if (!furnUid) return null;
    if (!this.spawnedStarterUids) {
      this.spawnedStarterUids = new Set();
    }
    const existing = this.furniture.find((f) => f.uid === furnUid);
    if (existing) {
      this.spawnedStarterUids.add(furnUid);
      return existing;
    }
    // Einmal gespawnte Start-Möbel (z. B. vom Spieler eingelagert oder verkauft) NIE erneut spawnen!
    if (this.spawnedStarterUids.has(furnUid)) return null;
    const def = INITIAL_FURNITURE_MAP.get(furnUid);
    if (!def) return null;
    const room = override?.room || def.room;
    if (!this.unlockedRooms.has(room)) return null;
    const rawX = Number.isFinite(override?.x) ? override.x : def.x;
    const rawZ = Number.isFinite(override?.z) ? override.z : def.z;
    const pos = this.isFurnitureSpotClear(room, rawX, rawZ, def.itemId, def.uid).ok
      ? { x: rawX, z: rawZ }
      : this._nudgeFurnitureOutOfKeepClear(room, rawX, rawZ, def.itemId, def.uid);
    const furn = {
      uid: def.uid,
      itemId: def.itemId,
      room,
      x: pos.x,
      z: pos.z,
      rot: Number.isFinite(override?.rot) ? override.rot : (def.rot || 0),
      occupant: null
    };
    this.spawnedStarterUids.add(furnUid);
    this.furniture.push(furn);
    this.emit('furnitureChanged', { action: 'add', furniture: furn });
    return furn;
  }

  _isOnboardingProtected() {
    return !this.storyStarted || this.onboardingActive || !this.unlockedRooms.has('kitchen');
  }

  startFreshStory({ starterId = 'momo', customName = '' } = {}) {
    this._initDefaultState();
    this.unlockedRooms = new Set(['living']);
    this.coins = 20;
    this.bells = 1;
    this.storyStarted = true;
    this.onboardingActive = true;
    this.onboardingStepIndex = 0;
    this.completedChapters = new Set();

    const baseChoice = STARTER_CHOICE_MAP.get(starterId) || STARTER_CHOICES[0] || STARTER_PETS[0];
    const cleanName = typeof customName === 'string' ? customName.trim().slice(0, 18) : '';
    const petDef = {
      ...baseChoice,
      name: cleanName || baseChoice.name,
      accessory: null,
      room: 'living',
      x: -5.8,
      z: 0.75,
      starterBond: 6
    };

    this.furniture = INITIAL_FURNITURE
      .filter((f) => f.room === 'living')
      .map((f) => ({
        uid: f.uid,
        itemId: f.itemId,
        room: f.room,
        x: f.x,
        z: f.z,
        rot: f.rot || 0,
        occupant: null
      }));
    this.spawnedStarterUids = new Set(this.furniture.map((f) => f.uid));
    this._starterFurnitureMigratedV27 = true;
    this.furnitureStorage = {};
    this.activeHideAndSeek = null;
    this._nextHideAndSeekAt = 210;
    this.hideAndSeekFoundCount = 0;
    this.completedPhotoCommissions = 0;
    this.activePhotoCommission = null;
    this._claimedHouseLevel = 1;
    this._ensurePhotoCommission();

    this.carryItems = ['carry_wool', 'carry_mouse']
      .map((id) => CARRY_ITEM_MAP.get(id))
      .filter(Boolean)
      .map((item) => this._buildCarryItem(item));

    this.ownedAccessories = new Set();
    this.ownedRoomStyles = new Set(['classic']);
    this.roomStyles = {};
    this.inventory = { ownedAccessories: this.ownedAccessories, ownedRoomStyles: this.ownedRoomStyles };

    const starterPet = this._createPetInstance(petDef, null, 0);
    starterPet.mind.hunger = 0.14;
    starterPet.mind.thirst = 0.14;
    starterPet.mind.energy = 0.92;
    starterPet.mind.happiness = 0.92;
    starterPet.mind.hygiene = 0.92;
    starterPet.mind.play = 0.72;
    starterPet.mind.neglectLevel = 0;
    starterPet.mind.isLethargic = false;
    // Begrüßt dich erst einmal gemütlich in der Wohnzimmer-Mitte, sodass Schritt 1 (Streicheln) sofort butterweich klappt!
    starterPet.x = -5.45;
    starterPet.z = 0.65;
    starterPet.yaw = 0.08;
    starterPet.state = 'sit';
    starterPet.stateTimer = 8.5;
    starterPet._decideCooldown = 8.5;
    this.pets = [starterPet];

    this.treasures = [];
    this.relationships = {};
    this._initDefaultRelationships();
    this.journal = [];
    this._addJournal('🏡', `${starterPet.name} ist ins Wohnzimmer eingezogen! Dein Abenteuer beginnt.`);
    this._setThought(starterPet, '💛', 'Hallo! Mein neues Zuhause!', 7.5);
    this._syncPetExpression(starterPet);

    this.save();
    this.emit('storyStarted', {
      mode: 'story',
      starterId: starterPet.id,
      pet: starterPet,
      customName: starterPet.name
    });
    this.emit('stateChanged', { reason: 'storyStarted', mode: 'story', starterId: starterPet.id });
    return { ok: true, mode: 'story', pet: starterPet };
  }

  startFreeSandbox() {
    this._initDefaultState();
    this.unlockedRooms = new Set(['living', 'kitchen', 'garden']);
    this.coins = 120;
    this.bells = 3;
    this.storyStarted = true;
    this.onboardingActive = false;
    this.onboardingStepIndex = ONBOARDING_STEPS.length;
    this.completedChapters = new Set();

    this.furniture = INITIAL_FURNITURE
      .filter((f) => this.unlockedRooms.has(f.room) || f.uid === 'init-scratch')
      .map((f) => {
        if (f.uid === 'init-scratch' && f.room === 'loft' && !this.unlockedRooms.has('loft')) {
          return {
            uid: f.uid,
            itemId: f.itemId,
            room: 'living',
            x: -3.85,
            z: -1.65,
            rot: f.rot || 0,
            occupant: null
          };
        }
        return {
          uid: f.uid,
          itemId: f.itemId,
          room: f.room,
          x: f.x,
          z: f.z,
          rot: f.rot || 0,
          occupant: null
        };
      });
    this.spawnedStarterUids = new Set(this.furniture.map((f) => f.uid));
    this._starterFurnitureMigratedV27 = true;

    this.carryItems = CARRY_ITEMS.map((item) => this._buildCarryItem(item));
    this.ownedAccessories = new Set(['bandanaRed']);
    this.inventory = { ownedAccessories: this.ownedAccessories };

    this.pets = STARTER_PETS.map((def, idx) => this._createPetInstance(def, null, idx));
    this.relationships = {};
    this._initDefaultRelationships();

    this.treasures = [];
    this._spawnTreasureAt('garden', 10.65, 2.55, 'clover', 8, true);

    this.journal = [];
    this._addJournal('🏡', 'Ein sonniger Morgen beginnt in Schnurr & Wusel!');
    const momo = this.getPetById('momo');
    const nori = this.getPetById('nori');
    const fiete = this.getPetById('fiete');
    if (momo) this._setThought(momo, '📦', 'Mein Karton!', 6.5);
    if (nori) this._setThought(nori, '🐠', 'Fische schauen!', 7.5);
    if (fiete) this._setThought(fiete, '🦋', 'Schmetterlinge!', 8.0);

    this.save();
    this.emit('storyStarted', { mode: 'sandbox', pets: this.pets });
    this.emit('stateChanged', { reason: 'storyStarted', mode: 'sandbox' });
    return { ok: true, mode: 'sandbox', pets: this.pets };
  }

  skipOnboarding() {
    this.storyStarted = true;
    this.onboardingActive = false;
    this.onboardingStepIndex = ONBOARDING_STEPS.length;
    this.checkStoryChapters();
    this.save();
    this.emit('stateChanged', { reason: 'onboardingSkipped' });
    return { ok: true, onboarding: this.getOnboardingState() };
  }

  resetToFreshStory() {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch {
        // ignore
      }
    }
    this._initDefaultState();
    this.emit('stateChanged', { reason: 'resetToFreshStory' });
    return true;
  }

  _createInitialButterflies() {
    const colors = ['#f7c85c', '#f29cb8', '#89d4e8', '#c8a6f7'];
    return colors.map((color, i) => ({
      id: `bf-${i + 1}`,
      x: 9.0 + i * 1.9,
      y: 1.05 + (i % 2) * 0.35,
      z: -0.6 + (i % 3) * 1.1,
      vx: randRange(-0.5, 0.5),
      vz: randRange(-0.5, 0.5),
      phase: i * 1.7,
      color
    }));
  }

  _createPetInstance(def, savedPet = null, staggerIndex = 0) {
    const mind = new PetMind(def, savedPet?.mind || null);
    const roomId =
      savedPet?.room && this.unlockedRooms.has(savedPet.room)
        ? savedPet.room
        : def.room && this.unlockedRooms.has(def.room)
          ? def.room
          : 'living';
    const roomCfg = ROOMS[roomId] || ROOMS.living;
    const speciesCfg = SPECIES[def.species] || SPECIES.cat;
    const petRadius = speciesCfg.size ?? 0.45;
    const clamped = this._clampSafeFloor(
      roomId,
      savedPet?.x ?? def.x ?? roomCfg.center.x,
      savedPet?.z ?? def.z ?? roomCfg.center.z,
      petRadius
    );
    const initialEmotion = mind.getEmotionState('idle', this.hour);
    const savedLog = Array.isArray(savedPet?.personalLog)
      ? savedPet.personalLog.slice(0, 12)
      : [
          {
            timeStr: formatGameTime(this.hour),
            icon: '🏡',
            text: `Startet gut gelaunt in ${roomCfg.name}.`
          }
        ];

    const resolvedName =
      typeof savedPet?.name === 'string' && savedPet.name.trim()
        ? savedPet.name.trim().slice(0, 18)
        : def.name;

    const pet = {
      id: def.id,
      name: resolvedName,
      species: def.species,
      coat: def.coat,
      secondary: def.secondary,
      stripe: def.stripe,
      eyeColor: def.eyeColor,
      earInner: def.earInner,
      bio: def.bio || '',
      accessory: savedPet && 'accessory' in savedPet ? (savedPet.accessory || null) : (def.accessory || null),
      mind,
      room: roomId,
      x: clamped.x,
      y: getFloorHeightAt(roomId, clamped.x, clamped.z, null),
      z: clamped.z,
      vx: 0,
      vy: 0,
      vz: 0,
      stairDir: 0,
      yaw: typeof savedPet?.yaw === 'number' ? savedPet.yaw : randRange(-Math.PI, Math.PI),
      speed: 0,
      state: 'idle',
      target: null,
      waypoints: [],
      stateTimer: 0.9 + staggerIndex * 0.45,
      roomStayTimer: typeof savedPet?.roomStayTimer === 'number' ? Math.max(0, savedPet.roomStayTimer) : staggerIndex * 7,
      thought: { icon: '', text: '', until: 0 },
      playerRequest: null,
      mischief: null,
      pettedTimer: 0,
      bellyTimer: 0,
      socialTarget: null,
      socialCooldown: 2.5 + staggerIndex * 2.0,
      zoomieUntil: 0,
      animationPhase: staggerIndex * 1.9,
      jumpY: 0,
      squash: 1,
      onFurnitureUid: null,
      elevatedSpot: null,
      lookAtPoint: null,
      carryingBall: false,
      carryingItem: null,
      kickLeg: false,
      cheekPuff: 0,
      isRetreating: false,
      actionLabel: 'Schaut sich um',
      reason: 'Schaut neugierig in die Runde',

      // Live-Körpersprache & Persönliches Tagebuch
      tailMood: initialEmotion.tailMood,
      earMood: initialEmotion.earMood,
      bodyLanguage: initialEmotion.bodyLanguage,
      emotion: initialEmotion,
      personalLog: savedLog,

      // Interne Simulationsfelder
      _decideCooldown: 0.25 + staggerIndex * 0.14,
      _playerRequestCooldown: randRange(24, 42),
      _nextRequestAt: 0,
      _sleepZzzAcc: 0,
      _kneadPurrAcc: 0,
      _singNoteAcc: 0,
      _strokeRewardAcc: 0,
      _brushRewardAcc: 0,
      _lastStrokeCoinAt: -10,
      _lastBrushCoinAt: -10,
      _strokeStreak: 0,
      _lastStrokeAt: 0,
      _roomFollowCooldownUntil: 0,
      _fetchCooldownUntil: 0,
      _thumpCooldownUntil: 0,
      _cheekPuffHoldUntil: 0,
      _soundCooldown: 1 + staggerIndex,
      _stepDustAcc: 0,
      _activeAction: null,
      _jumpData: null,
      _climbPlan: null,
      _poseGlide: null,
      _lookAtUntil: 0,
      _focusTurnYaw: null,
      _focusTurnUntil: 0,
      _lastFocusGreetAt: -20,
      _awakeGraceUntil: 0,
      _scurryPauseTimer: 0,
      _scurryRunTimer: 0,
      _wasBrushed: false,
      _wasInRain: false,
      _surpriseCooldown: 0,
      _boundaryCooldown: 0,
      _neighborhoodReactCooldown: 0,
      _townEventReactCooldown: 0,
      _carLookCooldown: 0,
      _curiousVisitorId: null,
      _curiousVisitorUntil: 0,
      _lastMailmanReactAt: -40,
      _fullDeclineCooldownUntil: 0,
      _fullDeclineIdx: 0,
      _fullLogShown: false,
      _postActivityGroom: false,
      _hopPhase: 0,
      _baseY: roomCfg.floorY,
      _lastProgressX: clamped.x,
      _lastProgressZ: clamped.z,
      _progressCheckAcc: 0,
      _stuckTimer: 0,
      _stuckRecoveries: 0,
      _retreatCooldownUntil: 0,
      _retreatSpotId: null,
      _loftAttractionId: null,
      _lastLoftAttractionId: null,
      _stairLaneOffset: 0,
      _stairWaitTimer: 0,
      _stairWaiting: false,
      _recentPawWarningUntil: 0,
      _recentThumpUntil: 0,
      _lastToyRerouteAt: -10,
      _seasonAction: null,
      _inCoolShade: false,
      _lastSeasonCoinAt: -30,
      _vetImmunityUntil: 0,
      _sneezeAcc: randRange(5, 11),
      _treatStreakCount: 0,
      _lastTreatEatenAt: -999,
      _fullTreatNagCount: 0,
      _lastFullTreatNagAt: -999,
      _coldExposureAcc: 0,
      _bowlSlotKey: null,
      _bowlSlotReservedAt: -99,
      _muddyPawsUntil: 0,
      _sadBowlAcc: 0,
      _roboVacRideCooldownUntil: 0,
      _roboVacInteractCooldownUntil: 0,
      _roboVacEvadeToastUntil: 0,
      _secondFloorAttractionId: null,
      _lastSecondFloorAttractionId: null,
      _wellnessHealAcc: 0,
      _lastValidRoom: roomId,
      _stormScaredUntil: 0,
      _stormComfortedUntil: 0,
      _stormWatchUntil: 0,
      _lastStormLogAt: -60,
      _lastTrickTrainAt: -999,
      _lastSpontaneousTrickAt: -60
    };

    if (pet.accessory) {
      this.ownedAccessories.add(pet.accessory);
    }
    return pet;
  }

  getPetById(petId) {
    return this.pets.find((p) => p.id === petId) || null;
  }

  getFurnitureByUid(furnUid) {
    return this.furniture.find((f) => f.uid === furnUid) || null;
  }

  getMaxPetsForUnlockedRooms() {
    const unlockedCount = this.unlockedRooms ? this.unlockedRooms.size : 1;
    if (unlockedCount <= 1) return 2;
    if (unlockedCount === 2) return 3;
    if (unlockedCount === 3) return 4;
    if (unlockedCount === 4) return 6;
    if (unlockedCount === 5) return 8;
    return 12;
  }

  getPetCapacityInfo() {
    const currentPets = Array.isArray(this.pets) ? this.pets.length : 0;
    const maxPets = this.getMaxPetsForUnlockedRooms();
    return {
      currentPets,
      maxPets,
      canAdoptMore: currentPets < maxPets,
      unlockedRoomsCount: this.unlockedRooms ? this.unlockedRooms.size : 1
    };
  }

  getAvailableAdoptionPool() {
    const owned = new Set(this.pets.map((p) => p.id));
    const seen = new Set();
    const combined = [...STARTER_CHOICES, ...STARTER_PETS, ...ADOPTION_POOL];
    const starterFallbackCosts = { momo: 240, fiete: 260, nori: 310 };
    const pool = [];

    for (const def of combined) {
      if (!def || !def.id || seen.has(def.id)) continue;
      seen.add(def.id);
      if (owned.has(def.id)) continue;

      const catalogCost =
        typeof def.cost === 'number' && Number.isFinite(def.cost)
          ? def.cost
          : ADOPTION_MAP.get(def.id)?.cost ?? starterFallbackCosts[def.id] ?? 260;

      pool.push({
        ...def,
        cost: catalogCost,
        originalCost: catalogCost
      });
    }
    return pool;
  }

  getAdoptablePets() {
    return this.getAvailableAdoptionPool();
  }

  // ---------------------------------------------------------------------------
  // Geführtes 5-Schritte-Onboarding, Progressive Werkzeuge & 6 Story-Kapitel
  // ---------------------------------------------------------------------------
  _advanceOnboardingIfMatches(stepId) {
    if (!this.storyStarted || !this.onboardingActive) return false;
    const idx = clamp(Math.floor(this.onboardingStepIndex || 0), 0, ONBOARDING_STEPS.length);
    const currentStep = ONBOARDING_STEPS[idx];
    if (!currentStep || currentStep.id !== stepId) return false;

    const rewardCoins = currentStep.rewardCoins || 0;
    const rewardBells = currentStep.rewardBells || 0;
    this.coins += rewardCoins;
    this.bells += rewardBells;
    this.onboardingStepIndex = idx + 1;

    const completedAll = this.onboardingStepIndex >= ONBOARDING_STEPS.length;
    if (completedAll) {
      this.onboardingActive = false;
    }
    const nextStep = completedAll ? null : (ONBOARDING_STEPS[this.onboardingStepIndex] || null);

    if (rewardCoins > 0 || rewardBells > 0) {
      this.emit('coinGain', {
        amount: rewardCoins,
        bells: rewardBells,
        reason: `Schritt ${currentStep.step}: ${currentStep.title}`
      });
    }

    this._addJournal(
      currentStep.icon || '✨',
      completedAll
        ? `Einzug abgeschlossen! ${currentStep.title} (+${rewardCoins} 🪙${rewardBells > 0 ? ` +${rewardBells} 🔔` : ''})`
        : `Schritt ${currentStep.step}/${ONBOARDING_STEPS.length} geschafft: ${currentStep.title} (+${rewardCoins} 🪙${rewardBells > 0 ? ` +${rewardBells} 🔔` : ''})`
    );

    this.emit('onboardingStepDone', {
      step: currentStep,
      nextStep,
      completedAll,
      stepIndex: this.onboardingStepIndex
    });

    this.checkStoryChapters();
    this.emit('stateChanged', {
      reason: 'onboardingStepDone',
      stepId,
      stepIndex: this.onboardingStepIndex,
      completedAll
    });
    this.save();
    return true;
  }

  getOnboardingState() {
    const totalSteps = ONBOARDING_STEPS.length;
    const idx = clamp(Math.floor(this.onboardingStepIndex || 0), 0, totalSteps);
    const active = Boolean(this.onboardingActive && idx < totalSteps);
    const currentStep = active ? (ONBOARDING_STEPS[idx] || null) : null;
    return {
      active,
      needsIntro: !this.storyStarted,
      stepIndex: idx,
      totalSteps,
      currentStep,
      steps: ONBOARDING_STEPS
    };
  }

  getUnlockedToolIds() {
    const allIds = TOOLS.map((t) => t.id);
    if (!this.onboardingActive) {
      return allIds;
    }
    if (!this.unlockedRooms.has('kitchen')) {
      return ['camera', 'pet', 'ribbon', 'ball'];
    }
    if (!this.unlockedRooms.has('garden')) {
      return ['camera', 'pet', 'ribbon', 'ball', 'treat', 'brush', 'laser'];
    }
    return allIds;
  }

  getStoryChapters() {
    const activeMachines = SMART_MACHINES.filter((m) => this.getMachineLevel(m.id) >= 1).length;
    const stickersCount = this.unlockedStickers ? this.unlockedStickers.size : 0;
    const completedQuests = Math.max(0, Math.floor(this.completedQuestsCount || 0));
    const visitedVet =
      this.pets.some(
        (p) => p.mind?.vaccinated || (p.mind?.vetCheckups || 0) >= 1 || (p.mind?.lastVetAt || 0) > 0
      ) || Boolean(this.unlockedStickers?.has('dr_sonnenschein'));
    const bestTalentStars = this.pets.reduce((mx, p) => Math.max(mx, p.mind?.talentShowBestStars || 0), 0);
    const anyTalentShow = bestTalentStars >= 1;
    const talentShow3Stars = bestTalentStars >= 3 || Boolean(this.unlockedStickers?.has('talent_winner'));
    const bubbleOrPavilion = Boolean(
      this.gardenUpgraded || this.bubbleMachineActive || this.unlockedStickers?.has('bubble_hunter')
    );

    const tasksByChapter = {
      ch1_move_in: [
        { label: 'Einzugs-Onboarding abschließen', done: Boolean(this.storyStarted && !this.onboardingActive) },
        { label: 'Küche & Futterbar öffnen', done: this.unlockedRooms.has('kitchen') },
        { label: 'Sonnengarten öffnen', done: this.unlockedRooms.has('garden') }
      ],
      ch2_new_friends: [
        { label: 'Ein 2. Haustier adoptieren', done: this.pets.length >= 2, progressText: `${Math.min(this.pets.length, 2)}/2` },
        { label: 'Mind. 1 Wusel-Wunsch erledigen', done: completedQuests >= 1, progressText: `${Math.min(completedQuests, 1)}/1` },
        { label: 'Dr. Sonnenschein besuchen', done: visitedVet }
      ],
      ch3_loft_adventure: [
        { label: 'Kuschel-Dachboden freischalten', done: this.unlockedRooms.has('loft') },
        { label: '1 Smart-Helfer-Maschine bauen', done: activeMachines >= 1, progressText: `${Math.min(activeMachines, 1)}/1` },
        { label: 'Bei der Talent-Show auftreten', done: anyTalentShow }
      ],
      ch4_dream_floor: [
        { label: 'Traum-Schlafzimmer (2. Stock) öffnen', done: this.unlockedRooms.has('bedroom') },
        { label: '5 Entdecker-Sticker sammeln', done: stickersCount >= 5, progressText: `${Math.min(stickersCount, 5)}/5` },
        { label: '2 Smart-Helfer-Maschinen nutzen', done: activeMachines >= 2, progressText: `${Math.min(activeMachines, 2)}/2` }
      ],
      ch5_bubble_atelier: [
        { label: 'Seifenblasen-Atelier (2. Stock) öffnen', done: this.unlockedRooms.has('atelier') },
        { label: 'Seifenblasen-Maschine starten oder Teich-Pavillon bauen', done: bubbleOrPavilion }
      ],
      ch6_paradise: [
        { label: '4 oder mehr Tiere im Haus', done: this.pets.length >= 4, progressText: `${Math.min(this.pets.length, 4)}/4` },
        { label: '3★+ in der Talent-Show holen', done: talentShow3Stars },
        { label: '10 Entdecker-Sticker sammeln', done: stickersCount >= 10, progressText: `${Math.min(stickersCount, 10)}/10` }
      ]
    };

    let assignedCurrent = false;
    return STORY_CHAPTERS.map((ch) => {
      const tasks = tasksByChapter[ch.id] || [];
      const doneCount = tasks.filter((t) => t.done).length;
      const totalTasks = tasks.length;
      const allTasksDone = totalTasks > 0 && doneCount >= totalTasks;
      const completed = Boolean(this.completedChapters?.has(ch.id));
      const isCurrent = !completed && !assignedCurrent;
      if (isCurrent) assignedCurrent = true;
      const progressPct = completed
        ? 100
        : totalTasks > 0
          ? Math.round((doneCount / totalTasks) * 100)
          : 0;

      return {
        ...ch,
        tasks,
        doneCount,
        totalTasks,
        progressPct,
        pct: progressPct,
        allTasksDone,
        completed,
        done: completed,
        active: isCurrent,
        isCurrent
      };
    });
  }

  checkStoryChapters({ silent = false } = {}) {
    if (!this.storyStarted || this._checkingChapters) return [];
    if (!this.completedChapters) this.completedChapters = new Set();

    this._checkingChapters = true;
    const newlyCompleted = [];
    try {
      const chapters = this.getStoryChapters();
      for (const ch of chapters) {
        if (!ch.allTasksDone || this.completedChapters.has(ch.id)) continue;
        this.completedChapters.add(ch.id);
        const nextChapter = STORY_CHAPTERS.find((c) => !this.completedChapters.has(c.id)) || null;
        newlyCompleted.push(ch.id);

        if (!silent) {
          const coins = ch.rewardCoins || 0;
          const bells = ch.rewardBells || 0;
          this.coins += coins;
          this.bells += bells;
          if (coins > 0 || bells > 0) {
            this.emit('coinGain', {
              amount: coins,
              bells,
              reason: `${ch.title} abgeschlossen!`
            });
          }
          this._addJournal(
            ch.icon || '📖',
            `${ch.title} abgeschlossen!${coins > 0 || bells > 0 ? ` (+${coins} 🪙${bells > 0 ? ` +${bells} 🔔` : ''})` : ''}`
          );
          this.emit('chapterCompleted', {
            chapter: { ...ch, completed: true, done: true, active: false, isCurrent: false, progressPct: 100, pct: 100 },
            nextChapter
          });
        }
      }

      if (newlyCompleted.length > 0 && !silent) {
        this.emit('stateChanged', { reason: 'chapterCompleted', completedIds: newlyCompleted });
        this.save();
      }
    } finally {
      this._checkingChapters = false;
    }

    return newlyCompleted;
  }

  getAllSurfaceNodes() {
    const nodes = [];
    for (const s of NAV_SURFACE_NODES) {
      if (!this.unlockedRooms.has(s.room)) continue;
      nodes.push(s);
    }
    const dynamic = buildDynamicSurfaceNodes(this.furniture, this.unlockedRooms, ROOMS);
    for (const d of dynamic) {
      nodes.push(d);
    }
    return nodes;
  }

  getElevatedSpotsForPet(pet) {
    const spots = [];
    const allNodes = this.getAllSurfaceNodes();
    for (const s of allNodes) {
      if (Array.isArray(s.species) && !s.species.includes(pet.species)) continue;
      // Hunde klettern NIEMALS auf Wandregale, Bücherregal, Fensterbank oder Kratzbaum (nur Couch, Kissenburg & Treppe!)
      if (pet.species === 'dog') {
        if (
          s.isWallShelf ||
          isBookshelfTopNode(s) ||
          s.id === 'window' ||
          isCouchBackNode(s) ||
          isCouchArmNode(s) ||
          s.id === 'tree_branch' ||
          isKitchenCounterNode(s) ||
          isKitchenHerbTableNode(s) ||
          s.itemId === 'scratchTower' ||
          s.itemId === 'birdPerch'
        ) {
          continue;
        }
      }
      const occ = this._elevatedOccupants.get(s.id);
      if (occ && occ !== pet.id) continue;
      if (s.furnUid && s.itemId !== 'scratchTower' && s.itemId !== 'plushCouch') {
        const furn = this.getFurnitureByUid(s.furnUid);
        if (furn && furn.occupant && furn.occupant !== pet.id) continue;
      }
      spots.push(s);
    }
    return spots;
  }

  _resolveLoftAttraction(attrOrId) {
    const attrId = typeof attrOrId === 'string' ? attrOrId : attrOrId?.id;
    const base = attrId ? LOFT_ATTRACTIONS[attrId] : null;
    if (!base) return null;

    const itemId = LOFT_ATTRACTION_ITEM_MAP[attrId];
    if (!itemId) {
      return this.unlockedRooms.has(base.room) ? base : null;
    }

    const furn = this.furniture.find((f) => f && f.itemId === itemId && this.unlockedRooms.has(f.room));
    if (!furn) return null;

    const floorY = ROOMS[furn.room]?.floorY ?? 0;
    const rot = Number.isFinite(furn.rot) ? furn.rot : 0;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const toWorld = (lx, lz) => ({
      x: furn.x + lx * cosR + lz * sinR,
      z: furn.z - lx * sinR + lz * cosR
    });

    if (attrId === 'loft_tent') {
      const inner = toWorld(0, 0.25);
      const stand = this.clampToRoom(furn.room, ...Object.values(toWorld(0, 0.42)), 0.30);
      return {
        ...base,
        room: furn.room,
        furnUid: furn.uid,
        itemId,
        floorY,
        x: inner.x,
        y: floorY + 0.11,
        z: inner.z,
        standZ: stand.z,
        approachX: stand.x,
        approachZ: stand.z
      };
    }

    if (attrId === 'loft_cushion_fort') {
      const seat = toWorld(0.05, 0.15);
      const rawAppr = toWorld(0.68, 0.85);
      const appr = this.clampToRoom(furn.room, rawAppr.x, rawAppr.z, 0.30);
      return {
        ...base,
        room: furn.room,
        furnUid: furn.uid,
        itemId,
        floorY,
        x: seat.x,
        y: floorY + 0.34,
        z: seat.z,
        approachX: appr.x,
        approachZ: appr.z
      };
    }

    // loft_mobile
    const rawPlay = toWorld(0, 0.42);
    const playSpot = this.clampToRoom(furn.room, rawPlay.x, rawPlay.z, 0.30);
    return {
      ...base,
      room: furn.room,
      furnUid: furn.uid,
      itemId,
      floorY,
      x: playSpot.x,
      y: floorY,
      z: playSpot.z,
      targetX: furn.x,
      targetZ: furn.z
    };
  }

  _releasePetsFromFurniture(furn) {
    if (!furn) return;
    const mappedLoftAttrId = ITEM_TO_LOFT_ATTRACTION_ID[furn.itemId] || null;
    if (mappedLoftAttrId) {
      this._loftAttractionOccupants.delete(mappedLoftAttrId);
    }
    for (const pet of this.pets) {
      const onThisFurn =
        pet.id === furn.occupant ||
        pet.onFurnitureUid === furn.uid ||
        pet.elevatedSpot?.furnUid === furn.uid ||
        (mappedLoftAttrId && pet._loftAttractionId === mappedLoftAttrId);
      if (!onThisFurn) continue;
      this._clearElevationRef(pet);
      pet.onFurnitureUid = null;
      if (mappedLoftAttrId && pet._loftAttractionId === mappedLoftAttrId) {
        pet._loftAttractionId = null;
      }
      pet.y = getFloorHeightAt(pet.room, pet.x, pet.z, null);
      pet.state = 'idle';
      pet.stateTimer = 1.0;
    }
    furn.occupant = null;
  }

  _getGroundYForPet(pet) {
    if (!pet) return 0;
    if (
      pet.elevatedSpot ||
      pet.state === 'jump' ||
      pet.state === 'stairs' ||
      pet.state === 'fly'
    ) {
      return pet.y;
    }
    const activeFurn = pet.onFurnitureUid ? this.getFurnitureByUid(pet.onFurnitureUid) : null;
    return getFloorHeightAt(pet.room, pet.x, pet.z, activeFurn);
  }

  _isRoboVacRider(pet) {
    return Boolean(pet && this.roboVacState?.active && this.roboVacState.riderPetId === pet.id);
  }

  _syncGroundY(pet, dt = 0.016) {
    if (
      !pet ||
      this._isRoboVacRider(pet) ||
      pet.elevatedSpot ||
      pet.state === 'carried' ||
      pet.state === 'hiding' ||
      pet.state === 'jump' ||
      pet.state === 'stairs' ||
      pet.state === 'fly' ||
      (pet.state === 'wallReach' && pet.species === 'bird')
    ) {
      return;
    }
    const groundY = this._getGroundYForPet(pet);
    if (!Number.isFinite(groundY)) return;
    if (groundY > pet.y) {
      // Feste Boden-/Sand-/Kissen-Unterstützung: Pfoten sinken nie in den Untergrund ein!
      pet.y = Math.max(pet.y + (groundY - pet.y) * Math.min(1, dt * 18), groundY - 0.006);
      if (Math.abs(groundY - pet.y) < 0.01) pet.y = groundY;
    } else {
      pet.y += (groundY - pet.y) * Math.min(1, dt * 14);
      if (Math.abs(groundY - pet.y) < 0.004) pet.y = groundY;
    }
  }

  _findRaisedFurnitureUnderPet(pet) {
    if (!pet) return null;
    const baseY = ROOMS[pet.room]?.floorY ?? 0;
    if (pet.onFurnitureUid) {
      const f = this.getFurnitureByUid(pet.onFurnitureUid);
      if (
        f &&
        SLEEP_FURNITURE_IDS.has(f.itemId) &&
        f.room === pet.room &&
        distXZ(pet.x, pet.z, f.x, f.z) < 0.70 &&
        pet.y > baseY + 0.14
      ) {
        return f;
      }
    }
    if (pet.y > baseY + 0.14) {
      for (const f of this.furniture) {
        if (f.room !== pet.room || !SLEEP_FURNITURE_IDS.has(f.itemId)) continue;
        if (distXZ(pet.x, pet.z, f.x, f.z) < 0.65) {
          return f;
        }
      }
    }
    return null;
  }

  _isOnRaisedSleepFurniture(pet) {
    return Boolean(this._findRaisedFurnitureUnderPet(pet));
  }

  _findFurnitureEdgePoint(roomId, furn, refX, refZ, dist = 0.72, petRadius = 0.45) {
    const ignoreUids = new Set([furn.uid]);
    const dx = refX - furn.x;
    const dz = refZ - furn.z;
    const baseAngle = Math.hypot(dx, dz) > 0.08 ? Math.atan2(dz, dx) : Math.PI * 0.5;
    let bestClear = null;
    let bestClearDist = Infinity;
    let bestFallback = null;
    let bestFallbackMargin = -Infinity;

    for (let i = 0; i < 16; i++) {
      const step = i === 0 ? 0 : (i % 2 === 1 ? Math.ceil(i / 2) : -Math.ceil(i / 2));
      const ang = baseAngle + (step / 16) * Math.PI * 2;
      const cand = this.clampToRoom(
        roomId,
        furn.x + Math.cos(ang) * dist,
        furn.z + Math.sin(ang) * dist,
        0.30
      );
      const actualDist = distXZ(cand.x, cand.z, furn.x, furn.z);
      if (actualDist < dist - 0.10) continue;
      const clr = this._getPointFurnitureClearance(roomId, cand.x, cand.z, petRadius, ignoreUids);
      if (clr > bestFallbackMargin) {
        bestFallbackMargin = clr;
        bestFallback = cand;
      }
      if (clr >= -0.02) {
        const dRef = distXZ(cand.x, cand.z, refX, refZ);
        if (dRef < bestClearDist) {
          bestClearDist = dRef;
          bestClear = cand;
        }
      }
    }

    if (bestClear) return bestClear;
    if (bestFallback) return bestFallback;
    return this._clampSafeFloor(roomId, furn.x + Math.cos(baseAngle) * dist, furn.z + Math.sin(baseAngle) * dist, petRadius, 0.30);
  }

  _sendPetToSleepFurniture(pet, furn, moveState = 'walk', landAction = null) {
    if (!pet || !furn) return false;
    furn.occupant = pet.id;
    pet.onFurnitureUid = furn.uid;
    const baseY = ROOMS[furn.room]?.floorY ?? 0;
    const surfaceOffset = FURNITURE_SURFACE_HEIGHTS[furn.itemId] ?? 0.28;
    const surfaceY = baseY + surfaceOffset;
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const resolvedAction = landAction || {
      type: 'sleepOnFurniture',
      furnUid: furn.uid,
      itemId: furn.itemId
    };

    // Bereits im selben Raum dicht am Rand oder schon zentral auf genau diesem Möbel?
    if (pet.room === furn.room && !pet.elevatedSpot && pet.state !== 'jump' && pet.state !== 'stairs') {
      const d = distXZ(pet.x, pet.z, furn.x, furn.z);
      if (d < 0.24 && Math.abs(pet.y - surfaceY) < 0.08) {
        this._landOnSleepFurniture(pet, furn, resolvedAction);
        return true;
      }
      if (d <= 0.96) {
        this._startJump(
          pet,
          furn.x,
          surfaceY,
          furn.z,
          { type: 'landOnSleepFurniture', furnUid: furn.uid, landAction: resolvedAction },
          0.36
        );
        return true;
      }
    }

    const refPos = pet.room === furn.room ? { x: pet.x, z: pet.z } : (ROOM_OPEN_CENTERS[furn.room] || ROOMS[furn.room]?.center || { x: furn.x, z: furn.z + 1 });
    const approach = this._findFurnitureEdgePoint(furn.room, furn, refPos.x, refPos.z, 0.72, petRadius);
    this._sendPetTo(pet, furn.room, approach.x, approach.z, moveState, {
      type: 'hopOntoFurniture',
      furnUid: furn.uid,
      itemId: furn.itemId,
      surfaceY,
      landAction: resolvedAction
    });
    return true;
  }

  _landOnSleepFurniture(pet, furn, landAction) {
    if (!pet || !furn) {
      if (pet) {
        pet.state = 'idle';
        pet.stateTimer = 1.0;
      }
      return;
    }
    const baseY = ROOMS[furn.room]?.floorY ?? 0;
    const surfaceOffset = FURNITURE_SURFACE_HEIGHTS[furn.itemId] ?? 0.28;
    furn.occupant = pet.id;
    pet.onFurnitureUid = furn.uid;
    pet.room = furn.room;
    pet.x = furn.x;
    pet.z = furn.z;
    pet.y = baseY + surfaceOffset;
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.jumpY = 0;

    const action = landAction || { type: 'sleepOnFurniture', furnUid: furn.uid, itemId: furn.itemId };
    if (action.type === 'doKnead') {
      this._startKnead(pet, furn.uid, null);
      return;
    }
    if (action.type === 'seasonSummerShadeOnFurniture') {
      const spotKey = action.spotKey || 'summerShadeUmbrella';
      const spot = action.spot || SEASONAL_GARDEN_SPOTS[spotKey];
      pet.state = pet.species === 'dog' && pet.mind.energy > 0.58 ? 'sitWait' : 'sleep';
      pet.stateTimer = pet.state === 'sleep' ? randRange(35.0, 55.0) : randRange(15.0, 24.0);
      pet._sleepZzzAcc = 1.4;
      pet._seasonAction = spotKey;
      pet._inCoolShade = true;
      pet.actionLabel = 'Genießt den kühlen Schatten unterm Sonnenschirm';
      pet.reason = 'Ruht wohlig im kühlen Sommerschatten und spart Energie';
      this._setThought(pet, spot?.icon || '⛱️', 'Puh, herrlich kühl hier im Schatten!', 5.2);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
      pet._activeAction = {
        type: 'finishSeasonAction',
        seasonAction: spotKey,
        topic: 'garden',
        reward: 0.78,
        furnUid: furn.uid
      };
      this._addPetLog(pet, spot?.icon || '⛱️', 'Ruhte sich entspannt im kühlen Schatten unterm Sonnenschirm aus.');
      return;
    }

    if (action.type === 'retreatFurniture') {
      pet.isRetreating = true;
      pet.state = 'sleep';
      pet.stateTimer = randRange(35.0, 55.0);
      pet._sleepZzzAcc = 1.4;
      pet.actionLabel = 'Genießt ungestört die wohlverdiente Ruhe';
      pet.reason = 'Erholt sich ruhig und ungestört abseits vom Trubel';
      this._setThought(pet, '🌿', 'Endlich schön still… Zzz', 5.0);
      pet._activeAction = {
        type: 'finishRetreat',
        furnUid: furn.uid,
        topic: action.topic || 'cushion',
        elevated: false
      };
      this._addPetLog(pet, '🌿', 'Zog sich für ungestörte Ruhe in eine stille Ecke zurück.');
      return;
    }

    const sleepPressure = pet.mind.getCircadianSleepPressure(this.hour, this.timeMode);
    const deep = Boolean(action.isDeepSleep) || sleepPressure >= 0.58;
    pet.state = 'sleep';
    pet.stateTimer = deep ? randRange(45.0, 70.0) : randRange(35.0, 55.0);
    pet._sleepZzzAcc = 1.4;
    pet.actionLabel =
      furn.itemId === 'royalPillow'
        ? 'Träumt Sternenträume'
        : furn.itemId === 'gardenSwing'
          ? 'Döst gemütlich auf der Sonnenliege'
          : deep
            ? 'Schläft tief im Körbchen'
            : 'Schlummert gemütlich';
    pet.reason = deep ? 'Schläft tief und friedlich im kuscheligen Körbchen' : 'Ruht sich tief und entspannt aus';
    this._setThought(
      pet,
      furn.itemId === 'royalPillow' ? '🌟' : furn.itemId === 'gardenSwing' ? '🌼' : '💤',
      furn.itemId === 'royalPillow' ? 'Sternenträume...' : deep ? 'Tief und fest… Zzz' : 'So weich...',
      5.0
    );
    pet._activeAction = {
      type: 'finishFurniture',
      topic: furn.itemId === 'gardenSwing' ? 'sun' : 'cushion',
      itemId: furn.itemId,
      furnUid: furn.uid
    };
  }

  _clampSafeFloor(roomId, x, z, petRadius = 0.45, margin = 0.28, opts = {}) {
    const room = ROOMS[roomId] || ROOMS.living;
    const base = this.clampToRoom(roomId, x, z, margin);
    const pushed = pushOutOfStaticObstacles(roomId, base.x, base.z, petRadius, room.bounds, {
      ...opts,
      margin
    });
    return this.clampToRoom(roomId, pushed.x, pushed.z, margin);
  }

  _buildFurnitureObstaclesForRoom(roomId, petRadius = 0.45, ignoreUids = null, targetPos = null, petId = null) {
    const extra = [];
    for (const furn of this.furniture) {
      if (!furn || furn.room !== roomId) continue;
      if (SHOP_ITEM_MAP.get(furn.itemId)?.walkable) continue;
      if (ignoreUids && ignoreUids.has(furn.uid)) continue;
      if (petId && furn.occupant === petId) continue;
      const { furnRadius, flapBonus } = this._getFurnitureAvoidRadius(furn, petRadius);
      if (targetPos && distXZ(targetPos.x, targetPos.z, furn.x, furn.z) < furnRadius + 0.42) {
        continue;
      }
      extra.push({
        id: `furn:${furn.uid}`,
        room: roomId,
        type: 'circle',
        x: furn.x,
        z: furn.z,
        r: furnRadius + flapBonus
      });
    }
    return extra;
  }

  _clampSafeFloorWithFurniture(roomId, x, z, petRadius = 0.45, margin = 0.28, opts = {}) {
    const ignoreFurnUids = opts?.ignoreFurnUids || null;
    let cur = this._clampSafeFloor(roomId, x, z, petRadius, margin, opts);
    for (let pass = 0; pass < 2; pass++) {
      let moved = false;
      for (const furn of this.furniture) {
        if (!furn || furn.room !== roomId) continue;
        if (SHOP_ITEM_MAP.get(furn.itemId)?.walkable) continue;
        if (ignoreFurnUids && ignoreFurnUids.has(furn.uid)) continue;
        const { minDist } = this._getFurnitureAvoidRadius(furn, petRadius);
        const d = distXZ(cur.x, cur.z, furn.x, furn.z);
        if (d < minDist) {
          const nudged = this._findUnblockedPointAroundFurniture(
            roomId,
            furn,
            cur.x,
            cur.z,
            minDist,
            petRadius,
            ignoreFurnUids
          );
          cur = this._clampSafeFloor(roomId, nudged.x, nudged.z, petRadius, margin, opts);
          moved = true;
        }
      }
      if (!moved) break;
    }
    return cur;
  }

  inferRoomAt(x, y = 0, z = 0) {
    if (y >= 6.4 && (this.unlockedRooms.has('bedroom') || this.unlockedRooms.has('atelier'))) {
      if (x < -0.70 && this.unlockedRooms.has('bedroom')) return 'bedroom';
      if (x >= -0.70 && this.unlockedRooms.has('atelier')) return 'atelier';
      if (this.unlockedRooms.has('bedroom')) return 'bedroom';
      return 'atelier';
    }
    if (y >= 2.2 && this.unlockedRooms.has('loft')) {
      return 'loft';
    }
    for (const roomId of ['living', 'kitchen', 'garden']) {
      const b = ROOMS[roomId].bounds;
      if (x >= b.minX - 0.8 && x <= b.maxX + 0.8 && z >= b.minZ - 0.8 && z <= b.maxZ + 0.8) {
        return roomId;
      }
    }
    if (x < -0.9) return 'living';
    if (x < 6.4) return 'kitchen';
    return 'garden';
  }

  clampToRoom(roomId, x, z, margin = 0.28) {
    const room = ROOMS[roomId] || ROOMS.living;
    const b = room.bounds;
    let cx = clamp(Number.isFinite(x) ? x : room.center.x, b.minX + margin, b.maxX - margin);
    let cz = clamp(Number.isFinite(z) ? z : room.center.z, b.minZ + margin, b.maxZ - margin);

    if (roomId === 'garden') {
      const safe = this._avoidPondPoint(cx, cz);
      cx = clamp(safe.x, b.minX + margin, b.maxX - margin);
      cz = clamp(safe.z, b.minZ + margin, b.maxZ - margin);
    }
    return { x: cx, z: cz };
  }

  _avoidPondPoint(x, z, extraMargin = 0.35) {
    const dx = x - POND_CENTER.x;
    const dz = z - POND_CENTER.z;
    const rx = 2.08 + extraMargin;
    const rz = 1.54 + extraMargin;
    const k = Math.hypot(dx / rx, dz / rz);
    if (k >= 1) return { x, z };

    const angle = k > 1e-4 ? Math.atan2(dz / rz, dx / rx) : Math.PI * 0.78;
    const b = ROOMS.garden.bounds;
    let nx = POND_CENTER.x + Math.cos(angle) * (rx + 0.12);
    let nz = POND_CENTER.z + Math.sin(angle) * (rz + 0.12);

    if (nx > b.maxX - 0.3 || nz < b.minZ + 0.3) {
      nx = POND_CENTER.x - (rx + 0.22);
      nz = POND_CENTER.z + 0.85;
    }
    return {
      x: clamp(nx, b.minX + 0.3, b.maxX - 0.3),
      z: clamp(nz, b.minZ + 0.3, b.maxZ - 0.3)
    };
  }

  _addJournal(icon, text) {
    const entry = {
      timeStr: formatGameTime(this.hour),
      icon,
      text
    };
    this.journal.unshift(entry);
    if (this.journal.length > 25) {
      this.journal.length = 25;
    }
    this.emit('journal', entry);
    return entry;
  }

  _addPetLog(pet, icon, text) {
    if (!pet || !text) return;
    if (!Array.isArray(pet.personalLog)) pet.personalLog = [];
    // Vermeide identische Doppeleinträge direkt hintereinander
    if (pet.personalLog[0]?.text === text) return;
    pet.personalLog.unshift({
      timeStr: formatGameTime(this.hour),
      icon,
      text
    });
    if (pet.personalLog.length > 12) {
      pet.personalLog.length = 12;
    }
    // Spiegelt abwechslungsreiche autonome Momente sanft in den Live-Ticker & das Haus-Tagebuch
    if (this.time - (this._lastAutoJournalAt ?? -10) >= 11) {
      this._lastAutoJournalAt = this.time;
      const line = `${pet.name}: ${text}`;
      if (this.journal[0]?.text !== line) {
        this._addJournal(icon || '🐾', line);
      }
    }
  }

  _setThought(pet, icon, text, duration = 4.6) {
    // Kinderfreundliche, ruhige Lesedauer für Gedankenblasen (mind. 6,2 s)
    const kidDuration = Math.max(6.2, (Number.isFinite(duration) ? duration : 4.6) * 1.5);
    pet.thought = {
      icon,
      text,
      until: this.time + kidDuration
    };
  }

  _syncPetExpression(pet) {
    const emotion = pet.mind.getEmotionState(pet.state, this.hour);
    pet.emotion = emotion;
    pet.tailMood = emotion.tailMood;
    pet.earMood = emotion.earMood;
    pet.bodyLanguage = pet.mind.getBodyLanguage(pet.state, {
      hour: this.hour,
      kickLeg: pet.kickLeg,
      cheekPuff: pet.cheekPuff,
      carryingBall: pet.carryingBall,
      isRetreating: Boolean(pet.isRetreating),
      stormScared: this.weather === 'storm' && (pet._stormScaredUntil || 0) > this.time,
      season: this.season,
      seasonAction: pet._seasonAction || null
    });
    if (!pet.reason) {
      pet.reason = pet.actionLabel || emotion.label;
    }
  }

  _dropCarriedBall(pet, { reward = false, toPlayBow = false } = {}) {
    if (!pet || !pet.carryingBall) return false;
    pet.carryingBall = false;
    const roomId = pet.room && ROOMS[pet.room] ? pet.room : 'living';
    const floorY = ROOMS[roomId]?.floorY ?? 0;
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const rawDropX = pet.x + Math.sin(pet.yaw) * 0.45;
    const rawDropZ = pet.z + Math.cos(pet.yaw) * 0.45;
    const safeDrop = this._clampSafeFloor(roomId, rawDropX, rawDropZ, Math.min(0.28, petRadius), 0.25);
    const dropX = safeDrop.x;
    const dropZ = safeDrop.z;

    let fetchCoinsAwarded = 0;
    if (reward) {
      const playerBallActive = this.time - (this._lastPlayerBallAt ?? -999) <= 45.0;
      const canRewardFetch = playerBallActive && this.time - (pet._lastFetchCoinAt ?? -30) >= 14.0;
      if (canRewardFetch) {
        pet._lastFetchCoinAt = this.time;
        const launcherLvl = this.getMachineLevel('autoBallLauncher');
        const launcherBonus = roomId === 'garden' && launcherLvl >= 2 ? 2 : 0;
        fetchCoinsAwarded = 4 + launcherBonus;
        this.coins += fetchCoinsAwarded;
        this.emit('coinGain', {
          amount: fetchCoinsAwarded,
          reason: launcherBonus > 0 ? 'Ball apportiert (Wurf-O-Mat Bonus)!' : 'Ball apportiert!',
          x: dropX,
          y: floorY + 0.7,
          z: dropZ
        });
        this.recordQuestEvent('play', 1);
        if (roomId === 'garden' && launcherLvl >= 3) {
          pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
        }
      }
      const bondRes = pet.mind.addBond(canRewardFetch ? 3.5 : 1.0);
      pet.mind.learn('ball', 0.95, this.time);
      pet.mind.learn('toy', 0.85, this.time);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.22, 0.34, 1.0);
      pet.mind.recordPlayerCare(0.60);
      this.emit('petSound', {
        petId: pet.id,
        species: pet.species,
        kind: 'play',
        mood: 'excited',
        x: pet.x,
        y: pet.y,
        z: pet.z
      });
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.65, z: pet.z, count: 6 });
      this.emit('particles', { kind: 'sparkles', x: dropX, y: floorY + 0.35, z: dropZ, count: 8 });
      this._addPetLog(pet, '🎾', 'Apportierte den Hüpfball voller Stolz direkt vor deine Füße!');
      if (fetchCoinsAwarded > 0) {
        this._addJournal('🎾', `${pet.name} apportierte den Hüpfball voller Stolz direkt vor deine Füße! (+${fetchCoinsAwarded} 🪙)`);
      }
      if (bondRes.leveledUp) {
        this._onBondLevelUp(pet, bondRes.level);
      }
    }

    if (toPlayBow) {
      pet.waypoints = [];
      pet.vx = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.state = 'playBow';
      pet.stateTimer = 3.2;
      pet.yaw = 0;
      pet.actionLabel = 'Legt dir den Ball ab und macht Spielverbeugung!';
      pet.reason = 'Hat dir den Hüpfball stolz zurückgebracht und freut sich auf den nächsten Wurf';
      this._setThought(pet, '🐶', 'Wuff! Gebracht! Nochmal werfen!!', 3.6);
      pet._fetchCooldownUntil = this.time + 2.5;
      pet._toyCooldownUntil = this.time + 2.8;
      pet._activeAction = null;
      this._syncPetExpression(pet);
    }

    if (this.ball) {
      this.ball.active = true;
      this.ball.x = dropX;
      this.ball.y = floorY;
      this.ball.z = dropZ;
      this.ball.room = roomId;
      this.ball.until = this.time + 2.5;
    }

    this.emit('ballDropped', {
      petId: pet.id,
      petName: pet.name,
      x: dropX,
      y: floorY,
      z: dropZ,
      room: roomId,
      coins: fetchCoinsAwarded
    });
    return true;
  }

  notifyPlayerRoomChange(roomId) {
    if (!roomId || !ROOMS[roomId] || !this.unlockedRooms.has(roomId)) {
      return { followed: [] };
    }
    this._lastPlayerRoom = roomId;
    const followed = [];
    const baseCenter = ROOM_OPEN_CENTERS[roomId] || ROOMS[roomId].center;
    let followIdx = 0;

    for (const pet of this.pets) {
      if (pet.room === roomId) continue;
      if (roomId === 'garden' && this._isRainBlockingPet(pet)) continue;
      if (
        pet.carryingBall ||
        pet.state === 'sleep' ||
        pet.state === 'eat' ||
        pet.state === 'drink' ||
        pet.state === 'toilet' ||
        pet.state === 'petted' ||
        pet.state === 'belly' ||
        pet.state === 'stairs' ||
        pet.state === 'jump' ||
        pet.state === 'fetchReturn' ||
        pet.state === 'groggy' ||
        pet.state === 'pawWarning' ||
        pet.state === 'thump' ||
        pet.state === 'wallReach' ||
        pet.state === 'requestPlayer' ||
        pet._activeAction?.type === 'dogFetchPickup' ||
        pet._activeAction?.type === 'dogFetchDrop'
      ) {
        continue;
      }

      if (this.time < (pet._roomFollowCooldownUntil || 0)) continue;

      if (pet.species === 'dog') {
        if (pet.mind.energy <= 0.25) continue;
        const followChance = clamp(
          0.78 + Math.max(0, pet.mind.bond - 5) * 0.006 + Math.max(0, pet.mind.traits.company) * 0.06,
          0.78,
          0.96
        );
        if (Math.random() < followChance) {
          pet._roomFollowCooldownUntil = this.time + 14.0;
          this._releaseFurniture(pet);
          pet.socialTarget = null;
          const petRadius = SPECIES[pet.species]?.size ?? 0.6;
          const offsetAngle = followIdx * 1.9;
          const offsetR = followIdx === 0 ? 0 : 0.75;
          const dest = this._clampSafeFloor(
            roomId,
            baseCenter.x + Math.cos(offsetAngle) * offsetR,
            baseCenter.z + Math.sin(offsetAngle) * offsetR,
            petRadius,
            0.35
          );
          const moveState = pet.mind.energy > 0.55 ? 'gallop' : 'walk';
          pet.actionLabel = 'Trottet dir treu hinterher';
          pet.reason = `Möchte in ${ROOMS[roomId].name} ganz in deiner Nähe sein`;
          this._setThought(pet, '🐾', 'Wuff! Ich komm mit!', 3.8);
          this._sendPetTo(pet, roomId, dest.x, dest.z, moveState, {
            type: 'dogGreetSit',
            room: roomId
          });
          followed.push(pet.id);
          followIdx++;
        }
      } else if (pet.species === 'cat') {
        // Katzen haben ihren eigenen Kopf und folgen fast nie (< 8 %, nur Schmusebacke bei extrem hoher Nähe-Sehnsucht!)
        if (
          pet.mind.hasQuirk('cuddleBug') &&
          pet.mind.affection > 0.85 &&
          pet.mind.energy > 0.35 &&
          Math.random() < 0.06
        ) {
          pet._roomFollowCooldownUntil = this.time + 24.0;
          this._releaseFurniture(pet);
          pet.socialTarget = null;
          const petRadius = SPECIES[pet.species]?.size ?? 0.48;
          const dest = this._clampSafeFloor(
            roomId,
            baseCenter.x + randRange(-0.8, 0.8),
            baseCenter.z + randRange(-0.5, 0.5),
            petRadius,
            0.35
          );
          pet.actionLabel = 'Schlendert dir ausnahmsweise hinterher';
          pet.reason = 'Hat gerade große Kuschellust und schaut kurz nach dir';
          this._setThought(pet, '🐱', 'Na gut, ich schau mal…', 3.2);
          this._sendPetTo(pet, roomId, dest.x, dest.z, 'walk', { type: 'idlePause' });
          followed.push(pet.id);
        }
      }
    }

    return { followed };
  }

  _releaseLoftAttraction(pet) {
    if (!pet) return;
    if (pet._loftAttractionId) {
      if (this._loftAttractionOccupants?.get(pet._loftAttractionId) === pet.id) {
        this._loftAttractionOccupants.delete(pet._loftAttractionId);
      }
      pet._loftAttractionId = null;
    }
  }

  _releaseSecondFloorAttraction(pet) {
    if (!pet) return;
    if (pet._secondFloorAttractionId) {
      if (this._secondFloorAttractionOccupants?.get(pet._secondFloorAttractionId) === pet.id) {
        this._secondFloorAttractionOccupants.delete(pet._secondFloorAttractionId);
      }
      pet._secondFloorAttractionId = null;
    }
  }

  _releaseFurniture(pet) {
    if (pet.onFurnitureUid) {
      const furn = this.getFurnitureByUid(pet.onFurnitureUid);
      if (furn && furn.occupant === pet.id) {
        furn.occupant = null;
      }
      pet.onFurnitureUid = null;
    }
    if (pet.elevatedSpot) {
      if (this._elevatedOccupants.get(pet.elevatedSpot.id) === pet.id) {
        this._elevatedOccupants.delete(pet.elevatedSpot.id);
      }
    }
    this._releaseLoftAttraction(pet);
    this._releaseSecondFloorAttraction(pet);
  }

  _clearElevationRef(pet) {
    if (pet.elevatedSpot) {
      if (this._elevatedOccupants.get(pet.elevatedSpot.id) === pet.id) {
        this._elevatedOccupants.delete(pet.elevatedSpot.id);
      }
      pet.elevatedSpot = null;
    }
  }

  unlockMoment(momentId) {
    const moment = MOMENT_BADGE_MAP.get(momentId);
    if (!moment || this.unlockedMoments.has(momentId)) {
      return { ok: false, alreadyUnlocked: this.unlockedMoments.has(momentId) };
    }
    this.unlockedMoments.add(momentId);
    const coins = moment.rewardCoins || 0;
    const bells = moment.rewardBells || 0;
    this.coins += coins;
    this.bells += bells;
    this._addJournal('🏆', `Neuer Wusel-Moment entdeckt: ${moment.icon} ${moment.name}!`);
    this.emit('momentUnlocked', {
      momentId,
      moment,
      coins,
      bells,
      totalUnlocked: this.unlockedMoments.size,
      total: MOMENT_BADGES.length
    });
    this.emit('stateChanged', { reason: 'momentUnlocked', momentId });
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.save();
    return { ok: true, moment, coins, bells };
  }

  // ---------------------------------------------------------------------------
  // Haus-Jukebox: Musik-Fortschritt, Freischaltungen & Tier-Reaktionen
  // ---------------------------------------------------------------------------
  _getTrackRule(track) {
    return track?.unlock || track?.unlockRule || { type: 'starter' };
  }

  getTrackProgress(trackOrId) {
    const tracks = getMusicTrackCatalog();
    const track = typeof trackOrId === 'string'
      ? tracks.find((t) => t.id === trackOrId) || { id: trackOrId, unlock: { type: 'starter' } }
      : trackOrId;
    if (!track || !track.id) {
      return { unlocked: false, current: 0, target: 1, label: '' };
    }

    const alreadyUnlocked = this.unlockedTracks instanceof Set && this.unlockedTracks.has(track.id);
    const rule = this._getTrackRule(track);
    const type = rule?.type || 'starter';

    if (type === 'starter') {
      return { unlocked: true, current: 1, target: 1, label: 'Start-Stück' };
    }

    if (type === 'quests') {
      const target = Math.max(1, Number(rule.target) || 1);
      const count = Math.max(0, Math.floor(this.completedQuestsCount || 0));
      const reached = count >= target;
      const shown = Math.min(count, target);
      return {
        unlocked: alreadyUnlocked || reached,
        current: shown,
        target,
        label: `${shown} / ${target} ${target === 1 ? 'Aufgabe' : 'Aufgaben'}`
      };
    }

    if (type === 'bondLevel') {
      const target = Math.max(2, Number(rule.target) || 2);
      let maxLevel = 1;
      for (const pet of this.pets) {
        const lvl = pet?.mind?.bondLevel ?? (1 + Math.floor((pet?.mind?.bond || 0) / 15));
        if (lvl > maxLevel) maxLevel = lvl;
      }
      const reached = maxLevel >= target;
      const shown = Math.min(maxLevel, target);
      return {
        unlocked: alreadyUnlocked || reached,
        current: shown,
        target,
        label: `Bindung Lv. ${shown} / ${target}`
      };
    }

    if (type === 'pets') {
      const target = Math.max(1, Number(rule.target) || 4);
      const count = this.pets.length;
      const reached = count >= target;
      const shown = Math.min(count, target);
      return {
        unlocked: alreadyUnlocked || reached,
        current: shown,
        target,
        label: `${shown} / ${target} Tiere`
      };
    }

    if (type === 'furniture') {
      const target = Math.max(1, Number(rule.target) || 8);
      const count = this.furniture.length;
      const reached = count >= target;
      const shown = Math.min(count, target);
      return {
        unlocked: alreadyUnlocked || reached,
        current: shown,
        target,
        label: `${shown} / ${target} Möbel`
      };
    }

    if (type === 'loftOrVet') {
      const target = Math.max(1, Number(rule.target) || 1);
      const hasLoft = this.unlockedRooms instanceof Set && this.unlockedRooms.has('loft');
      const hasVet = this.pets.some((p) => (p?.mind?.vetCheckups || 0) >= 1 || Boolean(p?.mind?.vaccinated));
      const reached = hasLoft || hasVet;
      return {
        unlocked: alreadyUnlocked || reached,
        current: reached ? target : 0,
        target,
        label: reached
          ? (hasLoft ? 'Dachboden offen' : 'Tierarzt-Besuch erledigt')
          : 'Dachboden oder Tierarzt'
      };
    }

    if (type === 'momentsOrPets') {
      const targetMoments = Math.max(1, Number(rule.targetMoments) || 3);
      const targetPets = Math.max(1, Number(rule.targetPets) || 5);
      const moments = this.unlockedMoments instanceof Set ? this.unlockedMoments.size : 0;
      const petsCount = this.pets.length;
      const reached = moments >= targetMoments || petsCount >= targetPets;
      return {
        unlocked: alreadyUnlocked || reached,
        current: reached ? targetMoments : Math.min(moments, targetMoments),
        target: targetMoments,
        label: `${Math.min(moments, targetMoments)}/${targetMoments} Momente oder ${Math.min(petsCount, targetPets)}/${targetPets} Tiere`
      };
    }

    return {
      unlocked: alreadyUnlocked,
      current: alreadyUnlocked ? 1 : 0,
      target: 1,
      label: alreadyUnlocked ? 'Freigeschaltet' : ''
    };
  }

  checkMusicUnlocks({ silent = false } = {}) {
    if (!(this.unlockedTracks instanceof Set)) {
      this.unlockedTracks = new Set(STARTER_TRACK_IDS);
    }
    for (const id of STARTER_TRACK_IDS) {
      this.unlockedTracks.add(id);
    }

    const tracks = getMusicTrackCatalog();
    if (!tracks.length) return [];

    const newlyUnlocked = [];
    for (const track of tracks) {
      if (!track || !track.id) continue;
      if (this.unlockedTracks.has(track.id)) continue;

      const prog = this.getTrackProgress(track);
      if (prog.unlocked) {
        this.unlockedTracks.add(track.id);
        newlyUnlocked.push(track);
        if (!silent) {
          this.unseenTrackUnlocks = (this.unseenTrackUnlocks || 0) + 1;
          const title = track.title || track.name || track.id;
          this._addJournal('🎶', `Neues Musikstück freigeschaltet: „${title}“!`);
          this.emit('musicUnlocked', {
            track,
            unlockedCount: this.unlockedTracks.size,
            totalCount: tracks.length
          });
        }
      }
    }

    if (newlyUnlocked.length > 0 && !silent) {
      this.emit('stateChanged', { reason: 'musicUnlocked', tracks: newlyUnlocked });
      this.save();
    }
    return newlyUnlocked;
  }

  markMusicUnlocksSeen() {
    this.unseenTrackUnlocks = 0;
  }

  setMusicSelection(trackId, mode) {
    if (typeof trackId === 'string' && trackId) {
      const tracks = getMusicTrackCatalog();
      if (this.unlockedTracks.has(trackId) || tracks.length === 0) {
        this.activeTrackId = trackId;
      }
    }
    if (mode === 'auto' || mode === 'single') {
      this.musicMode = mode;
    }
    this.save();
    return {
      activeTrackId: this.activeTrackId,
      musicMode: this.musicMode
    };
  }

  setMusicVolume(v) {
    const num = Number(v);
    if (!Number.isFinite(num)) return this.musicVolume;
    this.musicVolume = clamp(Math.round(num * 100) / 100, 0, 1);
    this.save();
    return this.musicVolume;
  }

  notifyMusicTrackChanged(trackMeta) {
    if (!trackMeta) return false;
    if (this.time - (this._lastMusicReactionAt ?? -30) < 18) return false;

    const awakePets = this.pets.filter(
      (p) =>
        p &&
        p.state !== 'sleep' &&
        p.state !== 'stairs' &&
        p.state !== 'jump' &&
        !p.mischief &&
        !(p.playerRequest && p.playerRequest.until > this.time)
    );
    if (!awakePets.length) return false;

    const focusRoom = this._lastPlayerRoom || 'living';
    const preferred = awakePets.filter((p) => p.room === focusRoom || p.room === 'living');
    const pool = preferred.length ? preferred : awakePets;
    const pet = pickRandom(pool);
    if (!pet) return false;

    this._lastMusicReactionAt = this.time;

    const phrases =
      pet.species === 'cat'
        ? ['Schnurrt zur Melodie', 'Wippt im Takt!', 'Liebt diesen Groove!']
        : pet.species === 'bird'
          ? ['Zwitschert im Takt!', 'Singt leise mit!', 'Liebt diesen Groove!']
          : ['Wippt im Takt!', 'Liebt diesen Groove!', 'Oh, schöne Musik!'];

    this._setThought(pet, '🎵', pickRandom(phrases), 4.2);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.34, 1.0);
    this.emit('particles', { kind: 'note', x: pet.x, y: pet.y + 0.72, z: pet.z, count: 1 });
    return true;
  }

  // ---------------------------------------------------------------------------
  // 3D-Klettergraph-Ausführung & Sprung-Mechanik (Parabel-Bogen, Sofa-Laufen, Stufen & Ketten!)
  // ---------------------------------------------------------------------------
  canChainClimb(pet, fromSpot, toSpot) {
    if (!pet || !fromSpot || !toSpot) return false;
    if (fromSpot.id === toSpot.id) return false;
    if (fromSpot.room !== toSpot.room) return false;
    const occ = this._elevatedOccupants.get(toSpot.id);
    if (occ && occ !== pet.id) return false;
    const plan = findClimbPlan(
      fromSpot.id,
      toSpot.id,
      pet.species,
      this.getAllSurfaceNodes(),
      this._elevatedOccupants,
      pet.id
    );
    return Boolean(plan && plan.length > 0 && !plan.some((s) => s.toFloor));
  }

  _enterWallReach(pet, wallTarget) {
    pet._climbPlan = null;
    pet.waypoints = [];
    pet.vx = 0;
    pet.vy = 0;
    pet.vz = 0;
    pet.stairDir = 0;
    pet.speed = 0;
    pet.state = 'wallReach';
    pet.stateTimer = Math.max(pet.stateTimer || 0, pet.species === 'dog' ? 2.6 : 3.0);
    pet.yaw = wallTarget ? Math.atan2(wallTarget.x - pet.x, wallTarget.z - pet.z) : Math.PI;
    pet.lookAtPoint = wallTarget || null;
    pet._lookAtUntil = this.time + 3.8;
    const onHigh = Boolean(pet.elevatedSpot);
    if (pet.species === 'dog') {
      pet.actionLabel = onHigh
        ? `Bellt von ${pet.elevatedSpot.label.toLowerCase()} nach dem Lichtpunkt!`
        : 'Bellt den Wand-Lichtpunkt aufgeregt an!';
      pet.reason = onHigh
        ? 'Steht aufgeregt auf der Couch und bellt den geheimnisvollen Lichtpunkt an'
        : 'Wedelt stürmisch vor der Wand und bellt den geheimnisvollen Punkt an';
      if (pet.thought.until < this.time + 0.4) {
        this._setThought(pet, '🔴', onHigh ? 'Wuff! Von der Couch aus!' : 'Wuff! Was leuchtet da oben?!', 3.0);
      }
      if (pet._soundCooldown <= 0) {
        this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'play', x: pet.x, y: pet.y, z: pet.z });
        pet._soundCooldown = 2.4;
      }
    } else if (pet.species === 'bird') {
      pet.actionLabel = onHigh
        ? `Späht von ${pet.elevatedSpot.label.toLowerCase()} zum Lichtpunkt`
        : 'Flattert neugierig vorm Lichtpunkt';
      pet.reason = 'Beobachtet fasziniert den tanzenden Lichtpunkt an der Wand';
      if (pet.thought.until < this.time + 0.4) {
        this._setThought(pet, '🔴', 'Piep! Was glüht denn da?!', 3.0);
      }
    } else {
      pet.actionLabel = onHigh
        ? `Tatzelt von ${pet.elevatedSpot.label.toLowerCase()} nach dem Lichtpunkt!`
        : 'Greift hoch nach dem Wand-Lichtpunkt!';
      pet.reason = onHigh
        ? `Kletterte hoch (${pet.elevatedSpot.label}) und krallt nach dem roten Punkt`
        : 'Richtet sich steil zur Wand auf und krallt nach dem roten Punkt';
      if (pet.thought.until < this.time + 0.4) {
        this._setThought(pet, '🔴', onHigh ? 'Ganz nah dran! Tatz, tatz!' : 'Fast! Noch ein Stück höher!', 3.0);
      }
    }
    pet._activeAction = { type: 'finishWallReach', target: wallTarget };
    this._syncPetExpression(pet);
  }

  _executeClimbPlan(pet, plan, options = {}) {
    if (!pet || !Array.isArray(plan)) return false;
    if (plan.length === 0) {
      pet._climbPlan = null;
      const onArrive = options.onArrive || null;
      if (onArrive?.type === 'wallReach') {
        this._enterWallReach(pet, onArrive.target);
      } else if (onArrive?.type === 'landKnead' && pet.elevatedSpot) {
        this._startKnead(pet, pet.elevatedSpot.furnUid || null, pet.elevatedSpot);
      } else if (pet.elevatedSpot) {
        this._onJumpLand(pet, { type: 'landOnSpot', spot: pet.elevatedSpot, forceSleep: Boolean(onArrive?.forceSleep) });
      }
      return true;
    }

    const finalNode = plan[plan.length - 1]?.node || null;
    pet._climbPlan = {
      steps: plan.map((s) => ({ ...s })),
      targetNodeId: finalNode?.id || null,
      onArrive: options.onArrive || null,
      moveState: options.moveState || 'walk'
    };
    return this._advanceClimbPlan(pet);
  }

  _advanceClimbPlan(pet) {
    const cp = pet._climbPlan;
    if (!cp || !Array.isArray(cp.steps) || cp.steps.length === 0) {
      pet._climbPlan = null;
      return false;
    }

    const step = cp.steps[0];
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;

    // Sonderfall: Zwischenschritt runter auf den Boden (z. B. Raumwechsel von erhöhtem Platz)
    if (step.toFloor) {
      const floorY = ROOMS[pet.room]?.floorY ?? 0;
      if (pet.elevatedSpot?.isStairPerch) {
        this._clearElevationRef(pet);
        this._releaseFurniture(pet);
        pet.waypoints = [
          { ...STAIR_SPINE[1], kind: 'stairs' },
          { ...STAIR_SPINE[0], kind: 'stairs' }
        ];
        pet.state = 'stairs';
        pet._activeAction = { type: 'climbStepArrived', step };
        return true;
      }
      const land = this._clampSafeFloor(
        pet.room,
        pet.elevatedSpot?.approachX ?? pet.x,
        pet.elevatedSpot?.approachZ ?? pet.z + 0.55,
        petRadius,
        0.32
      );
      this._clearElevationRef(pet);
      this._releaseFurniture(pet);
      this._startJump(pet, land.x, floorY, land.z, { type: 'climbStepArrived', step }, 0.46);
      return true;
    }

    const node = step.node;
    if (!node) {
      cp.steps.shift();
      return this._advanceClimbPlan(pet);
    }

    // Belegung prüfen; falls zwischenzeitlich belegt, dynamisch neu planen!
    const occ = this._elevatedOccupants.get(node.id);
    if (occ && occ !== pet.id) {
      const finalId = cp.targetNodeId;
      if (finalId && finalId !== node.id) {
        const replan = findClimbPlan(
          pet.elevatedSpot?.id || null,
          finalId,
          pet.species,
          this.getAllSurfaceNodes(),
          this._elevatedOccupants,
          pet.id,
          { startX: pet.x, startZ: pet.z, startRoom: pet.room }
        );
        if (replan && replan.length > 0) {
          cp.steps = replan.map((s) => ({ ...s }));
          return this._advanceClimbPlan(pet);
        }
      }
      pet._climbPlan = null;
      pet.state = 'idle';
      pet.stateTimer = 0.9;
      return false;
    }

    // 1. Flug-Schritt (Singvögel)
    if (step.mode === 'fly') {
      this._clearElevationRef(pet);
      this._releaseFurniture(pet);
      if (node.furnUid) {
        const furn = this.getFurnitureByUid(node.furnUid);
        if (furn) furn.occupant = pet.id;
        pet.onFurnitureUid = node.furnUid;
      }
      pet.actionLabel = `Fliegt hoch (${node.label})`;
      pet.reason = `Schwingt sich elegant Richtung ${node.label}`;
      this._sendPetToDirect(
        pet,
        node.room,
        node.x,
        node.z,
        'fly',
        { type: 'climbStepArrived', step },
        node.y,
        { allowInsideStatic: true }
      );
      return true;
    }

    // 2. Horizontales Laufen auf erhöhter Fläche (z. B. couch_left -> couch_mid -> couch_right auf y = 0.76!)
    if (step.mode === 'walkSurface') {
      if (pet.elevatedSpot && pet.elevatedSpot.id !== node.id) {
        if (this._elevatedOccupants.get(pet.elevatedSpot.id) === pet.id) {
          this._elevatedOccupants.delete(pet.elevatedSpot.id);
        }
      }
      this._elevatedOccupants.set(node.id, pet.id);
      pet.elevatedSpot = node;
      pet.waypoints = [{ x: node.x, y: node.y, z: node.z, room: node.room, kind: 'surfaceWalk' }];
      pet.target = { x: node.x, y: node.y, z: node.z, room: node.room, kind: 'surfaceWalk' };
      pet.state = 'walk';
      pet.stairDir = 0;
      pet.vy = 0;
      pet._activeAction = { type: 'climbStepArrived', step };
      pet._lastProgressX = pet.x;
      pet._lastProgressZ = pet.z;
      pet._progressCheckAcc = 0;
      pet._stuckTimer = 0;
      pet._stuckRecoveries = 0;
      const onKitchenCounter = isKitchenCounterNode(node);
      pet.actionLabel = onKitchenCounter
        ? `Stolziert neugierig über die Küchenzeile (${node.label})`
        : `Läuft entspannt über die Couch (${node.label})`;
      pet.reason = onKitchenCounter
        ? `Schnuppert und balanciert vergnügt über die Arbeitsplatte (${node.label})`
        : `Spaziert gemütlich über die weichen Kissen (${node.label})`;
      return true;
    }

    // 3. Stufen-Klettern auf die Treppe (z. B. Boden -> stair_mid über Stufe 1..4!)
    if (step.mode === 'stairs') {
      const entry = WORLD_PORTALS.stairsBottom;
      if (pet.room === node.room && distXZ(pet.x, pet.z, entry.x, entry.z) <= 0.42) {
        this._clearElevationRef(pet);
        this._releaseFurniture(pet);
        pet.waypoints = [
          { ...STAIR_SPINE[1], kind: 'stairs' },
          { ...STAIR_SPINE[2], kind: 'stairs' }
        ];
        pet.target = { ...STAIR_SPINE[2], kind: 'stairs' };
        pet.state = 'stairs';
        pet._activeAction = { type: 'climbStepArrived', step };
        pet.actionLabel = 'Klettert neugierig auf die Holzstufen';
        pet.reason = 'Steigt Stufe für Stufe auf die Holztreppe hinauf';
        return true;
      }
      pet.actionLabel = 'Läuft zum Treppen-Einstieg';
      pet.reason = 'Möchte neugierig auf den Holzstufen der Treppe sitzen';
      this._sendPetToDirect(pet, node.room, entry.x, entry.z, cp.moveState || 'walk', {
        type: 'climbStairPerch',
        step
      });
      return true;
    }

    // 4. Sprung-Schritt (entweder direkt von oben nach oben, oder erst zum Boden-Einstiegspunkt laufen!)
    const isCurrentlyElevated = Boolean(pet.elevatedSpot) && pet.room === node.room;
    if (isCurrentlyElevated) {
      const prevFurnUid = pet.elevatedSpot?.furnUid || null;
      this._clearElevationRef(pet);
      if (prevFurnUid && prevFurnUid !== node.furnUid) {
        this._releaseFurniture(pet);
      }
      if (node.furnUid) {
        const furn = this.getFurnitureByUid(node.furnUid);
        if (furn) furn.occupant = pet.id;
        pet.onFurnitureUid = node.furnUid;
      }
      this._elevatedOccupants.set(node.id, pet.id);
      const d3 = Math.hypot(node.x - pet.x, node.y - pet.y, node.z - pet.z);
      const dur = clamp(0.42 + d3 * 0.08, 0.42, 0.72);
      pet.actionLabel = `Springt weiter: ${node.label}`;
      pet.reason = `Klettert zielstrebig weiter (${node.label})`;
      this._startJump(pet, node.x, node.y, node.z, { type: 'climbStepArrived', step }, dur);
      return true;
    }

    // Vom Boden zum Absprungpunkt (`approachX`, `approachZ`)
    const approach = this._clampSafeFloor(node.room, node.approachX, node.approachZ, petRadius, 0.28);
    if (pet.room === node.room && distXZ(pet.x, pet.z, approach.x, approach.z) <= 0.48) {
      this._releaseFurniture(pet);
      if (node.furnUid) {
        const furn = this.getFurnitureByUid(node.furnUid);
        if (furn) furn.occupant = pet.id;
        pet.onFurnitureUid = node.furnUid;
      }
      this._elevatedOccupants.set(node.id, pet.id);
      const d3 = Math.hypot(node.x - pet.x, node.y - pet.y, node.z - pet.z);
      const dur = clamp(0.44 + d3 * 0.08, 0.44, 0.72);
      pet.actionLabel = `Springt hoch (${node.label})`;
      pet.reason = `Federt elegant hinauf (${node.label})`;
      this._startJump(pet, node.x, node.y, node.z, { type: 'climbStepArrived', step }, dur);
      return true;
    }

    pet.actionLabel = `Macht sich auf den Weg (${node.label})`;
    pet.reason = `Steuert den Absprungplatz an (${node.label})`;
    this._sendPetToDirect(pet, node.room, approach.x, approach.z, cp.moveState || 'walk', {
      type: 'climbStepJump',
      step
    });
    return true;
  }

  _onClimbStepArrived(pet, step) {
    const cp = pet._climbPlan;
    if (step?.toFloor) {
      this._clearElevationRef(pet);
      this._releaseFurniture(pet);
      pet.y = ROOMS[pet.room]?.floorY ?? 0;
      pet.stairDir = 0;
      pet.vy = 0;
      if (cp && cp.steps.length > 0) cp.steps.shift();
      if (cp && cp.steps.length > 0) {
        this._advanceClimbPlan(pet);
      } else {
        pet._climbPlan = null;
        pet.state = 'idle';
        pet.stateTimer = 0.8;
      }
      return;
    }

    const node = step?.node;
    if (node) {
      pet.x = node.x;
      pet.y = node.y;
      pet.z = node.z;
      pet.room = node.room;
      pet.stairDir = 0;
      pet.vy = 0;
      pet.elevatedSpot = node;
      this._elevatedOccupants.set(node.id, pet.id);
      if (node.furnUid) {
        const furn = this.getFurnitureByUid(node.furnUid);
        if (furn) furn.occupant = pet.id;
        pet.onFurnitureUid = node.furnUid;
      }
    }

    if (!cp) {
      if (node) {
        this._onJumpLand(pet, { type: 'landOnSpot', spot: node });
      }
      return;
    }

    cp.steps.shift();

    // Weitere Kletter- oder Lauf-Schritte im Plan?
    if (cp.steps.length > 0) {
      const nextStep = cp.steps[0];
      if (nextStep.mode === 'walkSurface') {
        // Nahtlos über Sofakissen weiterlaufen ohne Stocken!
        this._advanceClimbPlan(pet);
        return;
      }
      const nextNode = nextStep.node;
      const isLaserRush = cp.onArrive?.type === 'wallReach';
      pet.state = 'idle';
      pet.stateTimer = isLaserRush ? 0.16 : 0.34;
      if (nextNode) {
        pet.yaw = Math.atan2(nextNode.x - pet.x, nextNode.z - pet.z);
        pet.actionLabel = `Peilt ${nextNode.label} an`;
        pet.reason = `Sammelt kurz Schwung für den nächsten Sprung (${nextNode.label})`;
      }
      pet._activeAction = { type: 'climbPlanContinue' };
      return;
    }

    // Zielknoten erreicht!
    const onArrive = cp.onArrive;
    pet._climbPlan = null;

    if (onArrive?.type === 'wallReach') {
      this._enterWallReach(pet, onArrive.target);
      return;
    }
    if (onArrive?.type === 'landKnead' && node) {
      pet.yaw = 0;
      this._startKnead(pet, node.furnUid || null, node);
      return;
    }
    if (onArrive?.type === 'retreatElevated' && node) {
      this._enterElevatedRetreat(pet, node);
      return;
    }
    if (onArrive?.type === 'mischiefKnockGlass') {
      this._performKnockGlass(pet, onArrive.spotId || 'window');
      return;
    }
    if (node) {
      this._onJumpLand(pet, {
        type: 'landOnSpot',
        spot: node,
        forceSleep: Boolean(onArrive?.forceSleep)
      });
    } else {
      pet.state = 'idle';
      pet.stateTimer = 1.0;
    }
  }

  _startChainJumpToSpot(pet, targetSpot, nextSpot = null) {
    const plan = findClimbPlan(
      pet.elevatedSpot?.id || null,
      targetSpot.id,
      pet.species,
      this.getAllSurfaceNodes(),
      this._elevatedOccupants,
      pet.id,
      { startX: pet.x, startZ: pet.z, startRoom: pet.room }
    );
    if (plan && plan.length > 0) {
      if (nextSpot) {
        const tail = findClimbPlan(
          targetSpot.id,
          nextSpot.id,
          pet.species,
          this.getAllSurfaceNodes(),
          this._elevatedOccupants,
          pet.id
        );
        if (tail && tail.length > 0) {
          plan.push(...tail);
        }
      }
      this._executeClimbPlan(pet, plan, { moveState: 'walk', onArrive: { type: 'landOnSpot' } });
      return;
    }

    this._clearElevationRef(pet);
    this._releaseFurniture(pet);
    if (targetSpot.furnUid) {
      const furn = this.getFurnitureByUid(targetSpot.furnUid);
      if (furn) furn.occupant = pet.id;
      pet.onFurnitureUid = targetSpot.furnUid;
    }
    const dist3D = Math.hypot(targetSpot.x - pet.x, targetSpot.y - pet.y, targetSpot.z - pet.z);
    const dur = clamp(0.46 + dist3D * 0.08, 0.48, 0.78);
    pet.actionLabel = `Springt akrobatisch: ${targetSpot.label}`;
    pet.reason = `Klettert elegant von oben weiter (${targetSpot.label})`;
    this._setThought(pet, targetSpot.icon || '🦘', `Hopp! ${targetSpot.label}!`, 3.2);
    this._startJump(pet, targetSpot.x, targetSpot.y, targetSpot.z, {
      type: 'landOnSpot',
      spot: targetSpot,
      nextSpot
    }, dur);
  }

  _startJump(pet, toX, toY, toZ, onLandAction = null, duration = 0.55) {
    const dx = toX - pet.x;
    const dz = toZ - pet.z;
    if (Math.hypot(dx, dz) > 0.04) {
      pet.yaw = Math.atan2(dx, dz);
    }
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.squash = 0.84;
    pet.state = 'jump';
    pet.stateTimer = duration;
    pet._jumpData = {
      fromX: pet.x,
      fromY: pet.y,
      fromZ: pet.z,
      toX,
      toY,
      toZ,
      elapsed: 0,
      duration,
      onLandAction
    };
  }

  _stepJump(pet, dt) {
    const jd = pet._jumpData;
    if (!jd) {
      pet.state = 'idle';
      pet.stateTimer = 0.8;
      return;
    }
    jd.elapsed += dt;
    const t = clamp(jd.elapsed / jd.duration, 0, 1);
    const heightDiff = Math.abs(jd.toY - jd.fromY);
    const arcPeak = Math.max(0.38, heightDiff * 0.42 + 0.32);

    pet.x = lerp(jd.fromX, jd.toX, t);
    pet.z = lerp(jd.fromZ, jd.toZ, t);
    pet.y = lerp(jd.fromY, jd.toY, t) + 4 * arcPeak * t * (1 - t);
    pet.jumpY = 4 * 0.12 * t * (1 - t);
    pet.animationPhase += dt * 11;
    pet.speed = Math.hypot(jd.toX - jd.fromX, jd.toZ - jd.fromZ) / jd.duration;

    if (t >= 1) {
      pet.x = jd.toX;
      pet.y = jd.toY;
      pet.z = jd.toZ;
      pet.jumpY = 0;
      pet.speed = 0;
      pet.squash = 1.15;
      const landAction = jd.onLandAction;
      pet._jumpData = null;
      this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.06, z: pet.z, count: 4 });
      this._onJumpLand(pet, landAction);
    }
  }

  _onJumpLand(pet, action) {
    if (!action) {
      pet.state = 'idle';
      pet.stateTimer = 1.4;
      return;
    }

    if (action.type === 'climbStepArrived') {
      this._onClimbStepArrived(pet, action.step);
      return;
    }

    if (action.type === 'landOnSpot') {
      const spot = action.spot;
      pet.elevatedSpot = spot;
      this._elevatedOccupants.set(spot.id, pet.id);
      if (spot.furnUid) {
        const furn = this.getFurnitureByUid(spot.furnUid);
        if (furn) furn.occupant = pet.id;
        pet.onFurnitureUid = spot.furnUid;
      }

      // Kletter-Kette fortsetzen (z.B. shelf_low -> shelf_mid)!
      if (action.nextSpot) {
        const nextOcc = this._elevatedOccupants.get(action.nextSpot.id);
        if (!nextOcc || nextOcc === pet.id) {
          pet.state = 'idle';
          pet.stateTimer = 0.45;
          pet.yaw = Math.atan2(action.nextSpot.x - pet.x, action.nextSpot.z - pet.z);
          pet.actionLabel = `Peilt ${action.nextSpot.label} an`;
          pet.reason = `Sammelt kurz Schwung für den nächsten Sprung (${action.nextSpot.label})`;
          pet._activeAction = { type: 'chainClimbNext', spot: action.nextSpot };
          this._addPetLog(pet, spot.icon || '🦘', `Sprang auf ${spot.label} und nimmt Maß für die nächste Ebene!`);
          return;
        }
      }

      const sleepPressure = pet.mind.getCircadianSleepPressure(this.hour, this.timeMode);
      const isDeepSleep = sleepPressure >= 0.55 && this.time >= (pet._awakeGraceUntil || 0);
      const onCouch = isCouchNode(spot);
      const onKitchenCounter = isKitchenCounterNode(spot);
      const onKitchenHerbTable = isKitchenHerbTableNode(spot);
      const onCanopyBed = spot.id === 'bedroom_bed';
      const onSkywalk = spot.id === 'atelier_skywalk';
      const onScratchTower = spot.itemId === 'scratchTower';
      const onLoftCushions = spot.itemId === 'loftCushions';
      const onBookshelf = isBookshelfTopNode(spot);
      const onCouchBack = isCouchBackNode(spot);
      const onCouchArm = isCouchArmNode(spot);
      if (onCanopyBed) {
        this.unlockSticker('canopy_napper');
      }
      const wantSleep =
        !spot.isStairPerch &&
        !onSkywalk &&
        (action.forceSleep ||
          isDeepSleep ||
          pet.mind.energy < (onCanopyBed || onLoftCushions ? 0.72 : onScratchTower ? 0.66 : onKitchenCounter || onKitchenHerbTable ? 0.30 : 0.48) ||
          ((onCanopyBed || onLoftCushions) && Math.random() < 0.68) ||
          (onScratchTower && Math.random() < 0.52) ||
          ((onCouch || spot.id === 'shelf_low' || spot.id === 'shelf_mid') && Math.random() < 0.38));

      if (wantSleep) {
        pet.state = 'sleep';
        pet.stateTimer = isDeepSleep
          ? randRange(45.0, 70.0)
          : onCanopyBed || onScratchTower
            ? randRange(38.0, 62.0)
            : randRange(35.0, 55.0);
        pet._sleepZzzAcc = 1.4;
        pet.actionLabel = onCanopyBed
          ? 'Schlummert selig auf dem Himmelbett'
          : onScratchTower
            ? spot.tier === 'top'
              ? 'Döst stolz auf der oberen Kratzbaum-Liegefläche'
              : 'Döst gemütlich auf der Kratzbaum-Liegefläche'
            : `Schlummert ${spot.label.toLowerCase()}`;
        pet.reason = onCanopyBed
          ? 'Genießt tiefen, besonders erholsamen Schlaf auf der weichen Steppdecke (+35 % Energie!)'
          : onScratchTower
            ? 'Genießt ein erholsames Nickerchen auf der gemütlichen Kratzbaum-Liegefläche (+25 % Energie!)'
            : `Kuschelt sich gemütlich ${spot.label.toLowerCase()} ein`;
        this._setThought(
          pet,
          onCanopyBed ? '🛏️' : onScratchTower ? '😴' : '💤',
          onCanopyBed
            ? 'Mmmh, das weiche Himmelbett!'
            : onScratchTower
              ? 'Nickerchen auf der Liegefläche!'
              : `${spot.label}!`,
          5.2
        );
        if (onCanopyBed || onScratchTower) {
          pet.mind.happiness = clamp(pet.mind.happiness + (onCanopyBed ? 0.08 : 0.06), 0.34, 1.0);
        }
      } else if (pet.species === 'bird' && Math.random() < (onSkywalk ? 0.42 : 0.58)) {
        pet.yaw = spot.id === 'window' ? Math.PI : 0;
        this._startSing(pet, spot);
        this._addPetLog(pet, spot.icon || '🐦', `Landete hoch oben (${spot.label}) und begann fröhlich zu singen!`);
        return;
      } else {
        pet.state = onScratchTower || ((onKitchenCounter || onKitchenHerbTable) && Math.random() < 0.52) ? 'sit' : 'playObject';
        pet.stateTimer = onKitchenHerbTable
          ? randRange(5.5, 9.5)
          : onKitchenCounter
            ? randRange(6.5, 11.5)
            : onScratchTower
              ? randRange(15.0, 24.0)
              : randRange(13.0, 22.0);
        const kitchenGlassStanding = onKitchenCounter && !this._hasKnockedGlassAt('kitchen');
        const kitchenHerbThoughts = [
          'Mmmh, hier duftet es nach frischem Basilikum!',
          'Von hier komme ich super auf die Küchenzeile!',
          'Schnupper, schnupper… frische Küchenkräuter!'
        ];
        const kitchenCounterThoughts =
          spot.id === 'kitchen_counter_glass' && kitchenGlassStanding
            ? [
                'Ooh… dieses Wasserglas steht so nah am Rand…',
                'Hier oben riecht’s spannend…',
                'Mal schauen, was passiert, wenn ich tippe…'
              ]
            : [
                'Hier oben riecht’s spannend…',
                'Beste Aussicht in der Küche!',
                'Schnupper, schnupper… was steht denn hier?'
              ];
        const elevatedLabel =
          spot.id === 'window'
            ? 'Beobachtet draußen die Welt'
            : onKitchenHerbTable
              ? 'Schnuppert neugierig an den Küchenkräutern'
              : onKitchenCounter
                ? spot.id === 'kitchen_counter_glass'
                  ? 'Späht neugierig am Wasserglas auf der Küchenzeile'
                  : 'Schnuppert stolz auf der Küchenzeile herum'
                : onCanopyBed
                ? 'Kuschelt vergnügt auf dem Himmelbett'
                : onSkywalk
                  ? 'Genießt die Aussicht vom Klettersteg'
                  : spot.id === 'shelf_low'
                    ? 'Balanciert stolz auf dem unteren Wandregal'
                    : spot.id === 'shelf_mid'
                      ? 'Thront hoch oben auf dem Wandregal'
                      : onBookshelf
                        ? 'Überblickt den Raum vom Bücherregal'
                        : spot.isStairPerch
                          ? 'Späht neugierig von der Holztreppe aus'
                          : onCouchBack
                            ? 'Balanciert gemütlich auf der Couch-Lehne'
                            : onCouchArm
                              ? 'Sitzt stolz auf der Couch-Armlehne'
                              : onLoftCushions
                                ? 'Kuschelt vergnügt in der Kissenburg'
                                : spot.id === 'tree_branch'
                                  ? 'Sitzt vergnügt im Apfelbaum'
                                  : spot.itemId === 'birdPerch'
                                    ? 'Schaukelt gemütlich auf dem Naturast'
                                    : onScratchTower
                                      ? spot.tier === 'mid'
                                        ? 'Schaut entspannt von der mittleren Kratzbaum-Liegefläche'
                                        : 'Thront stolz auf der oberen Kratzbaum-Liegefläche'
                                      : spot.itemId === 'cardboardBox'
                                        ? 'Sitzt königlich im Pappkarton'
                                        : 'Genießt den Platz auf der blauen Couch';
        pet.actionLabel = elevatedLabel;
        pet.reason = onKitchenHerbTable
          ? 'Erkundet die duftenden Kräutertöpfe auf dem Beistelltisch und späht zur Küchenzeile'
          : onKitchenCounter
            ? 'Erkundet neugierig die Aussicht und Gerüche hoch oben auf der Küchenzeile'
            : onSkywalk
            ? 'Späht stolz vom erhöhten Atelier-Klettersteg über den Wintergarten'
            : onCanopyBed
              ? 'Macht es sich auf der fluffigen Steppdecke des Himmelbetts bequem'
              : onScratchTower
                ? 'Beobachtet stolz von der Kratzbaum-Liegefläche aus das ganze Zimmer'
                : `Hält von oben alles im Blick (${spot.label})`;
        this._setThought(
          pet,
          onKitchenHerbTable
            ? '🌿'
            : onKitchenCounter
              ? spot.id === 'kitchen_counter_glass' && kitchenGlassStanding
                ? '😼'
                : '🐱'
              : onCanopyBed
                ? '🛏️'
                : onSkywalk
                  ? '🧗'
                  : onScratchTower
                    ? '🪵'
                    : spot.icon || '✨',
          onKitchenHerbTable
            ? pickRandom(kitchenHerbThoughts)
            : onKitchenCounter
              ? pickRandom(kitchenCounterThoughts)
              : onCanopyBed
              ? 'Mmmh, das weiche Himmelbett!'
              : onSkywalk
                ? 'Aussicht vom Klettersteg!'
                : onScratchTower
                  ? 'Beste Aussicht vom Kratzbaum!'
                  : spot.id === 'window'
                    ? 'Was draußen wohl los ist?'
                    : spot.isStairPerch
                      ? 'Was wohl oben auf dem Dachboden ist?'
                      : spot.id === 'shelf_mid' || onBookshelf
                        ? 'Ganz oben ist die beste Aussicht!'
                        : spot.id === 'tree_branch'
                          ? 'Frische Luft im Apfelbaum!'
                          : spot.itemId === 'cardboardBox'
                            ? 'Wenn ich passe, sitze ich!'
                            : onLoftCushions
                              ? 'Flausch-Paradies in der Kissenburg!'
                              : onCouch
                                ? 'So schön weich hier auf der Couch!'
                                : 'Beste Aussicht im Haus!',
          5.0
        );
        if (onSkywalk || onCanopyBed || onScratchTower) {
          pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.34, 1.0);
        }
      }
      const kitchenGlassSpot = MISCHIEF_GLASS_SPOTS.kitchen;
      pet.yaw =
        spot.id === 'window'
          ? Math.PI
          : onBookshelf
            ? Math.PI * 0.5 + (spot.rot || 0)
            : spot.isStairPerch
              ? Math.PI
              : onKitchenHerbTable
                ? 0.45
                : spot.id === 'kitchen_counter_glass' && !this._hasKnockedGlassAt('kitchen')
                  ? Math.atan2(kitchenGlassSpot.x - spot.x, kitchenGlassSpot.z - spot.z)
                  : onCouch
                    ? (spot.rot || 0)
                    : 0;
      pet._activeAction = {
        type: 'finishElevated',
        spotId: spot.id,
        topic: spot.topic,
        itemId: spot.itemId || spot.id,
        furnUid: spot.furnUid || null,
        label: spot.label
      };
      this._addPetLog(
        pet,
        spot.icon || '🦘',
        `${pet.species === 'bird' ? 'Flog elegant' : spot.isStairPerch ? 'Kletterte neugierig' : 'Sprang elegant'}: ${spot.label}.`
      );
      if (spot.itemId === 'cardboardBox') {
        this.unlockMoment('cardboard_king');
      }
      return;
    }

    if (action.type === 'landKnead') {
      const spot = action.spot;
      pet.elevatedSpot = spot;
      this._elevatedOccupants.set(spot.id, pet.id);
      pet.yaw = 0;
      this._startKnead(pet, spot.furnUid || null, spot);
      return;
    }

    if (action.type === 'landRetreatElevated' && action.spot) {
      const spot = action.spot;
      pet.elevatedSpot = spot;
      this._elevatedOccupants.set(spot.id, pet.id);
      if (spot.furnUid) {
        const furn = this.getFurnitureByUid(spot.furnUid);
        if (furn) furn.occupant = pet.id;
        pet.onFurnitureUid = spot.furnUid;
      }
      this._enterElevatedRetreat(pet, spot);
      return;
    }

    if (action.type === 'landLoftAttraction' && action.attraction) {
      this._enterLoftAttractionPose(pet, action.attraction, Boolean(action.isRetreat));
      return;
    }

    if (action.type === 'caughtSpeck') {
      this._finishSpeckCatch(pet);
      return;
    }

    if (action.type === 'landOnSleepFurniture') {
      const furn = this.getFurnitureByUid(action.furnUid);
      this._landOnSleepFurniture(pet, furn, action.landAction);
      return;
    }

    if (action.type === 'resumeMove') {
      const keepFurnUid = action.onArriveAction?.furnUid || null;
      this._clearElevationRef(pet);
      if (!keepFurnUid || pet.onFurnitureUid !== keepFurnUid) {
        this._releaseFurniture(pet);
      }
      if (action.actionLabel) pet.actionLabel = action.actionLabel;
      if (action.reason) pet.reason = action.reason;
      this._sendPetToDirect(pet, action.targetRoom, action.tx, action.tz, action.moveState, action.onArriveAction);
      return;
    }

    if (action.type === 'resumeCallback' && typeof action.fn === 'function') {
      this._clearElevationRef(pet);
      this._releaseFurniture(pet);
      action.fn();
      return;
    }

    pet.state = 'idle';
    pet.stateTimer = 1.2;
  }

  // ---------------------------------------------------------------------------
  // Multi-Raum-Wegfindung (schnell, sauber & zuverlässig durch alle Portale, Treppen & um Möbel!)
  // ---------------------------------------------------------------------------
  _getFurnitureAvoidRadius(furn, petRadius) {
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    const furnRadius = FURNITURE_COLLISION_RADII[furn.itemId] ?? item?.radius ?? 0.68;
    const flapBonus =
      furn.itemId === 'cardboardBox'
        ? 0.22
        : furn.itemId === 'plushCouch' ||
            furn.itemId === 'loftTent' ||
            furn.itemId === 'loftCushions' ||
            furn.itemId === 'floorLamp' ||
            furn.itemId === 'herbTable' ||
            furn.itemId === 'bookshelf' ||
            furn.itemId === 'loftMobile'
          ? 0.06
          : 0.12;
    return {
      furnRadius,
      flapBonus,
      blockRadius: furnRadius + flapBonus + petRadius * 0.45,
      minDist: furnRadius + flapBonus + petRadius * 0.58
    };
  }

  _getPointFurnitureClearance(roomId, x, z, petRadius, ignoreUids = null, opts = {}) {
    let minMargin = Infinity;
    const staticClear = getPointStaticClearance(roomId, x, z, petRadius, opts);
    if (staticClear < minMargin) minMargin = staticClear;
    if (roomId === 'garden') {
      const pondMargin = distXZ(x, z, POND_CENTER.x, POND_CENTER.z) - (POND_RADIUS + 0.35);
      if (pondMargin < minMargin) minMargin = pondMargin;
    }
    for (const furn of this.furniture) {
      if (furn.room !== roomId) continue;
      if (SHOP_ITEM_MAP.get(furn.itemId)?.walkable) continue;
      if (ignoreUids && ignoreUids.has(furn.uid)) continue;
      const { minDist } = this._getFurnitureAvoidRadius(furn, petRadius);
      const margin = distXZ(x, z, furn.x, furn.z) - minDist;
      if (margin < minMargin) minMargin = margin;
    }
    return minMargin;
  }

  _findUnblockedPointAroundFurniture(roomId, furn, prefX, prefZ, minDist, petRadius, ignoreUids = null) {
    const targetDist = minDist + 0.2;
    const baseAngle = Math.atan2(prefZ - furn.z, prefX - furn.x);
    let bestClear = null;
    let bestClearDist = Infinity;
    let bestFallback = null;
    let bestFallbackMargin = -Infinity;

    for (let i = 0; i < 16; i++) {
      const step = i === 0 ? 0 : (i % 2 === 1 ? Math.ceil(i / 2) : -Math.ceil(i / 2));
      const ang = baseAngle + (step / 16) * Math.PI * 2;
      const cand = this.clampToRoom(
        roomId,
        furn.x + Math.cos(ang) * targetDist,
        furn.z + Math.sin(ang) * targetDist,
        0.32
      );
      const furnMargin = distXZ(cand.x, cand.z, furn.x, furn.z) - minDist;
      const allMargin = Math.min(
        furnMargin,
        this._getPointFurnitureClearance(roomId, cand.x, cand.z, petRadius, ignoreUids)
      );
      if (allMargin > bestFallbackMargin) {
        bestFallbackMargin = allMargin;
        bestFallback = cand;
      }
      if (allMargin >= -0.02) {
        const dPref = distXZ(cand.x, cand.z, prefX, prefZ);
        if (dPref < bestClearDist) {
          bestClearDist = dPref;
          bestClear = cand;
        }
      }
    }
    return bestClear || bestFallback || this.clampToRoom(roomId, prefX, prefZ, 0.32);
  }

  _findEscapeWaypoint(pet) {
    const roomCfg = ROOMS[pet.room] || ROOMS.living;
    const openCenter = pet.room === 'living' ? LIVING_RUG_POS : roomCfg.center;
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const wp = pet.waypoints[0];

    const candidates = [];
    const pushCand = (cx, cz, priority = 0) => {
      const clamped = this.clampToRoom(pet.room, cx, cz, 0.36);
      const moveDist = distXZ(pet.x, pet.z, clamped.x, clamped.z);
      if (moveDist < 0.55) return;
      const furnClear = this._getPointFurnitureClearance(pet.room, clamped.x, clamped.z, petRadius);
      const poseClear = this._computeSpotClearance(pet, clamped.x, clamped.z, 0.72);
      const clear = Math.min(furnClear, poseClear);
      candidates.push({
        x: clamped.x,
        z: clamped.z,
        clear,
        moveDist,
        centerDist: distXZ(clamped.x, clamped.z, openCenter.x, openCenter.z),
        priority
      });
    };

    // 1. 90°-seitlich raus aus dem aktuellen Hindernis / der Wegpunkt-Richtung
    if (wp) {
      const dx = wp.x - pet.x;
      const dz = wp.z - pet.z;
      const len = Math.hypot(dx, dz);
      if (len > 0.1) {
        const ux = dx / len;
        const uz = dz / len;
        for (const r of [1.15, 1.65]) {
          pushCand(pet.x - uz * r, pet.z + ux * r, 0);
          pushCand(pet.x + uz * r, pet.z - ux * r, 0);
          pushCand(pet.x - ux * r * 0.7 - uz * r * 0.7, pet.z - uz * r * 0.7 + ux * r * 0.7, 0.15);
          pushCand(pet.x - ux * r * 0.7 + uz * r * 0.7, pet.z - uz * r * 0.7 - ux * r * 0.7, 0.15);
        }
      }
    }

    // 2. Freiraum-Suche via findClearSpotForPose
    const clearPose = this.findClearSpotForPose(pet, 0.9);
    if (clearPose) {
      pushCand(clearPose.x, clearPose.z, 0.1);
    }

    // 3. Offene Raummitte & Zwischenpunkt Richtung Raummitte
    pushCand(openCenter.x, openCenter.z, 0.25);
    pushCand(lerp(pet.x, openCenter.x, 0.55), lerp(pet.z, openCenter.z, 0.55), 0.15);

    if (candidates.length === 0) {
      return this.clampToRoom(pet.room, openCenter.x, openCenter.z, 0.36);
    }

    const valid = candidates.filter((c) => c.clear >= -0.02);
    if (valid.length > 0) {
      valid.sort((a, b) => (a.moveDist * 0.4 + a.centerDist * 0.35 + a.priority) - (b.moveDist * 0.4 + b.centerDist * 0.35 + b.priority));
      return { x: valid[0].x, z: valid[0].z };
    }

    candidates.sort((a, b) => b.clear - a.clear);
    return { x: candidates[0].x, z: candidates[0].z };
  }

  _dropCarriedItem(pet, { reward = false } = {}) {
    if (!pet || !pet.carryingItem) return null;
    const item = (this.carryItems || []).find((i) => i.id === pet.carryingItem.id);
    pet.carryingItem = null;
    if (!item) return null;

    const targetRoom = this.unlockedRooms.has(pet.room) ? pet.room : 'living';
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const dropPos = this._clampSafeFloor(
      targetRoom,
      pet.x + Math.sin(pet.yaw || 0) * 0.42,
      pet.z + Math.cos(pet.yaw || 0) * 0.42,
      petRadius * 0.65,
      0.32
    );
    item.room = targetRoom;
    item.x = dropPos.x;
    item.z = dropPos.z;
    item.y = getFloorHeightAt(targetRoom, dropPos.x, dropPos.z, null);
    item.carriedBy = null;

    if (reward) {
      const roomName = ROOMS[targetRoom]?.name || targetRoom;
      this._addJournal('🎁', `${pet.name} hat ${item.icon} ${item.name} stolz ins ${roomName} gebracht!`);
      this._addPetLog(pet, item.icon, `Trug ${item.name} stolz durch das Haus und legte es in ${roomName} ab.`);
      this.emit('particles', { kind: 'sparkles', x: item.x, y: item.y + 0.25, z: item.z, count: 8 });
    }
    this.emit('stateChanged', { reason: 'carryItemDropped', itemId: item.id, petId: pet.id });
    return item;
  }

  _findRoomPath(startRoom, destRoom) {
    if (!startRoom || !destRoom) return null;
    if (startRoom === destRoom) return [startRoom];
    const queue = [[startRoom]];
    const visited = new Set([startRoom]);
    while (queue.length > 0) {
      const path = queue.shift();
      const cur = path[path.length - 1];
      const neighbors = ROOM_GRAPH[cur] || [];
      for (const nxt of neighbors) {
        if (visited.has(nxt)) continue;
        if (!this.unlockedRooms.has(nxt)) continue;
        const nextPath = [...path, nxt];
        if (nxt === destRoom) return nextPath;
        visited.add(nxt);
        queue.push(nextPath);
      }
    }
    return null;
  }

  buildWaypoints(pet, targetRoom, tx, tz, options = {}) {
    const destRoom = this.unlockedRooms.has(targetRoom) ? targetRoom : pet.room;
    const petRadius = SPECIES[pet?.species]?.size ?? 0.45;
    const allowInsideStatic = Boolean(options?.allowInsideStatic);
    const ignoredFurnUids = new Set();
    if (pet?.onFurnitureUid) ignoredFurnUids.add(pet.onFurnitureUid);
    if (pet?.elevatedSpot?.furnUid) ignoredFurnUids.add(pet.elevatedSpot.furnUid);
    if (pet?._activeAction?.furnUid) ignoredFurnUids.add(pet._activeAction.furnUid);
    if (pet?._activeAction?.spot?.furnUid) ignoredFurnUids.add(pet._activeAction.spot.furnUid);
    if (pet?._activeAction?.attraction?.furnUid) ignoredFurnUids.add(pet._activeAction.attraction.furnUid);
    if (options?.ignoreFurnUids) {
      for (const id of options.ignoreFurnUids) ignoredFurnUids.add(id);
    }
    const destPos = allowInsideStatic
      ? this.clampToRoom(destRoom, tx, tz)
      : options?.avoidFurnitureDest
        ? this._clampSafeFloorWithFurniture(destRoom, tx, tz, petRadius, 0.28, { ignoreFurnUids: ignoredFurnUids })
        : this._clampSafeFloor(destRoom, tx, tz, petRadius);
    const destFloorY = ROOMS[destRoom].floorY;

    const roomPath = this._findRoomPath(pet.room, destRoom);
    if (!roomPath) {
      return [{ x: destPos.x, y: destFloorY, z: destPos.z, room: destRoom, kind: 'move' }];
    }

    const waypoints = [];
    let curX = pet.x;
    let curZ = pet.z;
    let curRoom = pet.room;

    const routeSegmentInRoom = (
      fromX,
      fromZ,
      toX,
      toZ,
      segRoom,
      endRoom,
      endY,
      endKind,
      depth = 0,
      avoidedUids = null,
      avoidedStaticIds = null
    ) => {
      const segFloorY = ROOMS[segRoom]?.floorY ?? 0;
      const segDx = toX - fromX;
      const segDz = toZ - fromZ;
      const segLen = Math.hypot(segDx, segDz);

      if (depth >= 5 || segLen < 0.25) {
        waypoints.push({ x: toX, y: endY, z: toZ, room: endRoom, kind: endKind });
        return;
      }

      // 1. Gartenteich-Umfahrung
      if (segRoom === 'garden' && (endRoom === 'garden' || endKind === 'portal') && !(avoidedUids && avoidedUids.has('__pond__'))) {
        const segDist = pointSegmentDistanceXZ(POND_CENTER.x, POND_CENTER.z, fromX, fromZ, toX, toZ);
        if (segDist < POND_RADIUS + 0.28) {
          const candA = { x: POND_CENTER.x - (POND_RADIUS + 0.55), z: POND_CENTER.z + 0.45 };
          const candB = { x: POND_CENTER.x - 0.3, z: POND_CENTER.z + (POND_RADIUS + 0.6) };
          const costA = distXZ(fromX, fromZ, candA.x, candA.z) + distXZ(candA.x, candA.z, toX, toZ);
          const costB = distXZ(fromX, fromZ, candB.x, candB.z) + distXZ(candB.x, candB.z, toX, toZ);
          const detour = this.clampToRoom(
            'garden',
            costA <= costB ? candA.x : candB.x,
            costA <= costB ? candA.z : candB.z
          );
          if (distXZ(fromX, fromZ, detour.x, detour.z) > 0.32 && distXZ(detour.x, detour.z, toX, toZ) > 0.32) {
            const nextAvoided = new Set(avoidedUids || []);
            nextAvoided.add('__pond__');
            routeSegmentInRoom(fromX, fromZ, detour.x, detour.z, segRoom, segRoom, segFloorY, 'move', depth + 1, nextAvoided, avoidedStaticIds);
            routeSegmentInRoom(detour.x, detour.z, toX, toZ, segRoom, endRoom, endY, endKind, depth + 1, nextAvoided, avoidedStaticIds);
            return;
          }
        }
      }

      // 1a. Buddel-Beet-Eingang im Garten: immer sauber durch die offene Lücke (11.35, 3.25) hinein- und herausgehen!
      if (segRoom === 'garden' && !(avoidedUids && avoidedUids.has('__dig_gate__'))) {
        const uFrom = Math.hypot((fromX - DIG_BED_CENTER.x) / DIG_BED_CENTER.rx, (fromZ - DIG_BED_CENTER.z) / DIG_BED_CENTER.rz);
        const uTo = Math.hypot((toX - DIG_BED_CENTER.x) / DIG_BED_CENTER.rx, (toZ - DIG_BED_CENTER.z) / DIG_BED_CENTER.rz);
        const enteringDig = uFrom > 1.02 && uTo < 0.94;
        const leavingDig = uFrom < 0.94 && uTo > 1.02;
        if (enteringDig || leavingDig) {
          const gate = DIG_BED_ENTRANCE;
          const nextAvoided = new Set(avoidedUids || []);
          nextAvoided.add('__dig_gate__');
          const gateY = getFloorHeightAt('garden', gate.x, gate.z, null);
          const needOuterWrap = enteringDig
            ? fromX < 11.55 && fromZ < 2.95
            : toX < 11.55 && toZ < 2.95;

          if (needOuterWrap) {
            const pNorth = { x: 12.15, z: 0.95 };
            const pEast = { x: 12.25, z: 2.75 };
            if (enteringDig) {
              routeSegmentInRoom(fromX, fromZ, pNorth.x, pNorth.z, segRoom, segRoom, 0, 'move', depth + 1, nextAvoided, avoidedStaticIds);
              waypoints.push({ x: pEast.x, y: 0, z: pEast.z, room: 'garden', kind: 'move' });
              waypoints.push({ x: gate.x, y: gateY, z: gate.z, room: 'garden', kind: 'move' });
              waypoints.push({ x: toX, y: endY, z: toZ, room: endRoom, kind: endKind });
            } else {
              waypoints.push({ x: gate.x, y: gateY, z: gate.z, room: 'garden', kind: 'move' });
              waypoints.push({ x: pEast.x, y: 0, z: pEast.z, room: 'garden', kind: 'move' });
              waypoints.push({ x: pNorth.x, y: 0, z: pNorth.z, room: 'garden', kind: 'move' });
              routeSegmentInRoom(pNorth.x, pNorth.z, toX, toZ, segRoom, endRoom, endY, endKind, depth + 1, nextAvoided, avoidedStaticIds);
            }
            return;
          }

          if (distXZ(fromX, fromZ, gate.x, gate.z) > 0.28 && distXZ(gate.x, gate.z, toX, toZ) > 0.28) {
            routeSegmentInRoom(fromX, fromZ, gate.x, gate.z, segRoom, segRoom, gateY, 'move', depth + 1, nextAvoided, avoidedStaticIds);
            routeSegmentInRoom(gate.x, gate.z, toX, toZ, segRoom, endRoom, endY, endKind, depth + 1, nextAvoided, avoidedStaticIds);
            return;
          }
        }
      }

      // 1b. Statische Hausmöbel + platzierte Möbel-Umfahrung (Couch, Bücherregal, Stehlampe, Treppe, Küchenzeile, Kratzbaum, Kissen, Karton!)
      if (!allowInsideStatic) {
        const ignoreStairsObs = endKind === 'stairs' || endKind === 'stairsExit';
        const targetPosForFurn =
          endKind === 'move' && endRoom === segRoom && !options?.avoidFurnitureDest ? { x: toX, z: toZ } : null;
        const placedFurnObs = this._buildFurnitureObstaclesForRoom(
          segRoom,
          petRadius,
          ignoredFurnUids,
          targetPosForFurn,
          pet?.id || null
        );
        const staticDetour = computeStaticDetour(
          segRoom,
          fromX,
          fromZ,
          toX,
          toZ,
          petRadius,
          ROOMS[segRoom]?.bounds,
          {
            ignoreStairs: ignoreStairsObs,
            ignoreIds: avoidedStaticIds,
            extraObstacles: placedFurnObs
          }
        );
        if (staticDetour && staticDetour.blocker) {
          const nextStatic = new Set(avoidedStaticIds || []);
          nextStatic.add(staticDetour.blocker.id);
          const nextAvoidedUids = new Set(avoidedUids || []);
          if (typeof staticDetour.blocker.id === 'string' && staticDetour.blocker.id.startsWith('furn:')) {
            nextAvoidedUids.add(staticDetour.blocker.id.slice(5));
          }
          routeSegmentInRoom(
            fromX,
            fromZ,
            staticDetour.x,
            staticDetour.z,
            segRoom,
            segRoom,
            segFloorY,
            'move',
            depth + 1,
            nextAvoidedUids,
            nextStatic
          );
          routeSegmentInRoom(
            staticDetour.x,
            staticDetour.z,
            toX,
            toZ,
            segRoom,
            endRoom,
            endY,
            endKind,
            depth + 1,
            nextAvoidedUids,
            nextStatic
          );
          return;
        }
      }

      // 2. Dynamische Möbel-Umfahrung innerhalb des aktuellen Raums (inkl. Segmente Richtung Portal/Treppe!)
      const segLenSq = segLen * segLen;
      let nearestBlocker = null;
      let nearestAlong = Infinity;

      for (const furn of this.furniture) {
        if (furn.room !== segRoom) continue;
        if (SHOP_ITEM_MAP.get(furn.itemId)?.walkable) continue;
        if (ignoredFurnUids.has(furn.uid)) continue;
        if (avoidedUids && avoidedUids.has(furn.uid)) continue;
        if (pet?.id && furn.occupant === pet.id) continue;

        const { furnRadius, blockRadius, minDist } = this._getFurnitureAvoidRadius(furn, petRadius);

        // Ausnahme: Zielpunkt liegt gezielt an genau diesem Möbelstück
        if (endKind === 'move' && endRoom === segRoom && distXZ(toX, toZ, furn.x, furn.z) < furnRadius + 0.42) {
          continue;
        }

        const toFurnX = furn.x - fromX;
        const toFurnZ = furn.z - fromZ;
        const projDot = toFurnX * segDx + toFurnZ * segDz;
        const distFromFurn = Math.hypot(toFurnX, toFurnZ);
        const distToFurn = distXZ(toX, toZ, furn.x, furn.z);

        // Ausnahme: Startpunkt liegt bereits am Möbel und die Bewegung führt sauber davon weg
        if (distFromFurn < blockRadius && projDot <= 0) {
          continue;
        }

        const t = clamp(projDot / segLenSq, 0, 1);
        if (t <= 0.01 && projDot <= 0) continue;
        if (t >= 0.99 && endKind === 'move' && endRoom === segRoom && distToFurn < blockRadius) {
          continue;
        }

        const segDist = pointSegmentDistanceXZ(furn.x, furn.z, fromX, fromZ, toX, toZ);
        // Falls wir bereits im Radius starten und uns monoton vom Möbel entfernen, nicht rückwärts umleiten
        if (distFromFurn < blockRadius && segDist >= distFromFurn - 0.06 && distToFurn > distFromFurn) {
          continue;
        }

        if (segDist < blockRadius) {
          const along = t * segLen;
          if (along < nearestAlong) {
            nearestAlong = along;
            nearestBlocker = { furn, blockRadius, minDist, segDist, distFromFurn };
          }
        }
      }

      if (nearestBlocker) {
        const { furn, minDist, segDist, distFromFurn } = nearestBlocker;
        const ux = segDx / segLen;
        const uz = segDz / segLen;
        const detourDist = minDist + 0.28;

        let bestValid = null;
        let bestValidCost = Infinity;
        let bestFallback = null;
        let bestFallbackMargin = -Infinity;

        // Links (-uz, ux) und Rechts (uz, -ux) um das Möbel herum testen (inkl. Winkel-Variationen für Ecken)
        for (const side of [-1, 1]) {
          const basePx = side < 0 ? -uz : uz;
          const basePz = side < 0 ? ux : -ux;
          for (const angOffset of [0, -0.38, 0.38, -0.72, 0.72]) {
            const cosA = Math.cos(angOffset);
            const sinA = Math.sin(angOffset);
            const px = basePx * cosA - basePz * sinA;
            const pz = basePx * sinA + basePz * cosA;

            const cand = this._clampSafeFloor(
              segRoom,
              furn.x + px * detourDist,
              furn.z + pz * detourDist,
              petRadius,
              0.34
            );
            const dFrom = distXZ(fromX, fromZ, cand.x, cand.z);
            const dTo = distXZ(cand.x, cand.z, toX, toZ);
            if (dFrom < 0.28 || dTo < 0.28) continue;

            const blockerMargin = distXZ(cand.x, cand.z, furn.x, furn.z) - minDist;
            const roomClear = this._getPointFurnitureClearance(segRoom, cand.x, cand.z, petRadius, ignoredFurnUids);
            const overallMargin = Math.min(blockerMargin, roomClear);

            const subDistA = pointSegmentDistanceXZ(furn.x, furn.z, fromX, fromZ, cand.x, cand.z);
            const subDistB = pointSegmentDistanceXZ(furn.x, furn.z, cand.x, cand.z, toX, toZ);

            // Nie einen Umweg auf der gegenüberliegenden Seite wählen, der mitten durch das Möbel führt!
            if (subDistA < Math.min(segDist, distFromFurn) - 0.14) continue;

            if (overallMargin > bestFallbackMargin) {
              bestFallbackMargin = overallMargin;
              bestFallback = cand;
            }

            if (overallMargin >= -0.04) {
              const grazePenalty =
                (subDistA < minDist * 0.85 ? (minDist * 0.85 - subDistA) * 1.6 : 0) +
                (subDistB < minDist * 0.85 ? (minDist * 0.85 - subDistB) * 1.6 : 0);
              const cost = dFrom + dTo + grazePenalty;
              if (cost < bestValidCost) {
                bestValidCost = cost;
                bestValid = cand;
              }
            }
          }
        }

        const chosenDetour = bestValid || bestFallback;
        if (
          chosenDetour &&
          distXZ(chosenDetour.x, chosenDetour.z, furn.x, furn.z) > segDist + 0.12
        ) {
          const nextAvoided = new Set(avoidedUids || []);
          nextAvoided.add(furn.uid);
          routeSegmentInRoom(fromX, fromZ, chosenDetour.x, chosenDetour.z, segRoom, segRoom, segFloorY, 'move', depth + 1, nextAvoided, avoidedStaticIds);
          routeSegmentInRoom(chosenDetour.x, chosenDetour.z, toX, toZ, segRoom, endRoom, endY, endKind, depth + 1, nextAvoided, avoidedStaticIds);
          return;
        }
      }

      waypoints.push({ x: toX, y: endY, z: toZ, room: endRoom, kind: endKind });
    };

    const pushSegmentSafe = (toX, toZ, room, y, kind = 'move') => {
      routeSegmentInRoom(curX, curZ, toX, toZ, curRoom, room, y, kind, 0);
      curX = toX;
      curZ = toZ;
      curRoom = room;
    };

    for (let pi = 0; pi < roomPath.length - 1; pi++) {
      const fromRoom = roomPath[pi];
      const nextRoom = roomPath[pi + 1];

      if (fromRoom === 'living' && nextRoom === 'kitchen') {
        pushSegmentSafe(WORLD_PORTALS.livingToKitchen.x, WORLD_PORTALS.livingToKitchen.z, 'kitchen', 0, 'portal');
      } else if (fromRoom === 'kitchen' && nextRoom === 'living') {
        pushSegmentSafe(WORLD_PORTALS.livingToKitchen.x, WORLD_PORTALS.livingToKitchen.z, 'living', 0, 'portal');
      } else if (fromRoom === 'kitchen' && nextRoom === 'garden') {
        pushSegmentSafe(WORLD_PORTALS.kitchenToGarden.x, WORLD_PORTALS.kitchenToGarden.z, 'garden', 0, 'portal');
      } else if (fromRoom === 'garden' && nextRoom === 'kitchen') {
        pushSegmentSafe(WORLD_PORTALS.kitchenToGarden.x, WORLD_PORTALS.kitchenToGarden.z, 'kitchen', 0, 'portal');
      } else if (fromRoom === 'living' && nextRoom === 'loft') {
        // 1. Sauber zum freien Treppen-Einstieg vor der untersten Stufe (-2.20, 0, -0.75)
        pushSegmentSafe(WORLD_PORTALS.stairsBottom.x, WORLD_PORTALS.stairsBottom.z, 'living', 0, 'stairsEntry');
        // 2. Exakt Stufe für Stufe entlang STAIR_SPINE hoch zum oberen Podest (-2.20, 4.35, -3.12)!
        for (let si = 1; si < STAIR_SPINE.length; si++) {
          const sp = STAIR_SPINE[si];
          waypoints.push({ x: sp.x, y: sp.y, z: sp.z, room: sp.room, kind: 'stairs' });
        }
        // 3. Oben im Dachboden links am offenen Treppenloch vorbei ins Freie (-3.45, -0.85),
        //    komplett frei von loft_stairwell UND loft_upper_staircase (kein Clipping oder Feststecken)!
        const exitX = -3.45;
        waypoints.push({ x: exitX, y: ROOMS.loft.floorY, z: -3.12, room: 'loft', kind: 'stairsExit' });
        waypoints.push({ x: exitX, y: ROOMS.loft.floorY, z: -0.85, room: 'loft', kind: 'stairsExit' });
        curX = exitX;
        curZ = -0.85;
        curRoom = 'loft';
      } else if (fromRoom === 'loft' && nextRoom === 'living') {
        // 1. Oben im Dachboden links um beide Treppen herum zum oberen Podest (-2.20, 4.35, -3.12)
        const approachX = -3.45;
        pushSegmentSafe(approachX, -0.85, 'loft', ROOMS.loft.floorY, 'stairsEntry');
        waypoints.push({ x: approachX, y: ROOMS.loft.floorY, z: -3.12, room: 'loft', kind: 'stairsEntry' });
        waypoints.push({
          x: WORLD_PORTALS.stairsTop.x,
          y: WORLD_PORTALS.stairsTop.y,
          z: WORLD_PORTALS.stairsTop.z,
          room: 'loft',
          kind: 'stairsEntry'
        });
        // 2. Exakt Stufe für Stufe entlang STAIR_SPINE rückwärts ins Wohnzimmer hinab!
        for (let si = STAIR_SPINE.length - 2; si >= 0; si--) {
          const sp = STAIR_SPINE[si];
          waypoints.push({ x: sp.x, y: sp.y, z: sp.z, room: sp.room, kind: 'stairs' });
        }
        curX = WORLD_PORTALS.stairsBottom.x;
        curZ = WORLD_PORTALS.stairsBottom.z;
        curRoom = 'living';
      } else if (fromRoom === 'loft' && (nextRoom === 'bedroom' || nextRoom === 'atelier')) {
        // 2. Treppe: Dachboden (y=4.35) -> 2. Stock (y=8.35) entlang STAIR_SPINE_UPPER!
        pushSegmentSafe(
          WORLD_PORTALS.upperStairsBottom.x,
          WORLD_PORTALS.upperStairsBottom.z,
          'loft',
          ROOMS.loft.floorY,
          'stairsEntry'
        );
        for (let si = 1; si < STAIR_SPINE_UPPER.length; si++) {
          const sp = STAIR_SPINE_UPPER[si];
          const stepRoom = si >= 4 ? nextRoom : 'loft';
          waypoints.push({ x: sp.x, y: sp.y, z: sp.z, room: stepRoom, kind: 'stairs' });
        }
        const exitX = nextRoom === 'bedroom' ? -1.50 : 0.35;
        waypoints.push({ x: exitX, y: ROOMS[nextRoom].floorY, z: -2.95, room: nextRoom, kind: 'stairsExit' });
        waypoints.push({ x: exitX, y: ROOMS[nextRoom].floorY, z: -1.25, room: nextRoom, kind: 'stairsExit' });
        curX = exitX;
        curZ = -1.25;
        curRoom = nextRoom;
      } else if ((fromRoom === 'bedroom' || fromRoom === 'atelier') && nextRoom === 'loft') {
        // 2. Treppe abwärts: 2. Stock (y=8.35) -> Dachboden (y=4.35)!
        const approachX = fromRoom === 'bedroom' ? -1.50 : 0.35;
        pushSegmentSafe(approachX, -1.25, fromRoom, ROOMS[fromRoom].floorY, 'stairsEntry');
        waypoints.push({ x: approachX, y: ROOMS[fromRoom].floorY, z: -2.95, room: fromRoom, kind: 'stairsEntry' });
        waypoints.push({
          x: WORLD_PORTALS.upperStairsTop.x,
          y: WORLD_PORTALS.upperStairsTop.y,
          z: WORLD_PORTALS.upperStairsTop.z,
          room: fromRoom,
          kind: 'stairsEntry'
        });
        for (let si = STAIR_SPINE_UPPER.length - 2; si >= 0; si--) {
          const sp = STAIR_SPINE_UPPER[si];
          const stepRoom = si <= 3 ? 'loft' : fromRoom;
          waypoints.push({ x: sp.x, y: sp.y, z: sp.z, room: stepRoom, kind: 'stairs' });
        }
        curX = WORLD_PORTALS.upperStairsBottom.x;
        curZ = WORLD_PORTALS.upperStairsBottom.z;
        curRoom = 'loft';
      } else if (fromRoom === 'bedroom' && nextRoom === 'atelier') {
        pushSegmentSafe(
          WORLD_PORTALS.bedroomToAtelier.x,
          WORLD_PORTALS.bedroomToAtelier.z,
          'atelier',
          ROOMS.atelier.floorY,
          'portal'
        );
      } else if (fromRoom === 'atelier' && nextRoom === 'bedroom') {
        pushSegmentSafe(
          WORLD_PORTALS.bedroomToAtelier.x,
          WORLD_PORTALS.bedroomToAtelier.z,
          'bedroom',
          ROOMS.bedroom.floorY,
          'portal'
        );
      }
    }

    pushSegmentSafe(destPos.x, destPos.z, destRoom, destFloorY, 'move');
    return waypoints;
  }

  _getBowlRingSlot(pet, bowlKind = 'food') {
    const kind = bowlKind === 'water' ? 'water' : 'food';
    const bowlPos = this.bowlPositions?.[kind] || BOWL_POSITIONS[kind];
    const [bx, , bz] = bowlPos;
    const actionType = kind === 'water' ? 'drinkBowl' : 'eatBowl';
    const finishType = kind === 'water' ? 'finishDrinkBowl' : 'finishEatBowl';
    const activeState = kind === 'water' ? 'drink' : 'eat';
    const petRadius = SPECIES[pet?.species]?.size ?? 0.45;

    const occupied = new Set();
    for (const other of this.pets) {
      if (!other || (pet && other.id === pet.id)) continue;
      const isHeading =
        other._activeAction?.type === actionType ||
        other._climbPlan?.onArrive?.type === actionType ||
        other._jumpData?.onLand?.onArriveAction?.type === actionType;
      const isUsing =
        other.room === 'kitchen' &&
        (other.state === activeState || other._activeAction?.type === finishType);
      const recentlyReserved =
        typeof other._bowlSlotKey === 'string' &&
        other._bowlSlotKey.startsWith(`${kind}:`) &&
        this.time - (other._bowlSlotReservedAt ?? -99) < 0.5;
      if (!isHeading && !isUsing && !recentlyReserved) continue;

      if (typeof other._bowlSlotKey === 'string' && other._bowlSlotKey.startsWith(`${kind}:`)) {
        occupied.add(other._bowlSlotKey);
      } else if (isUsing) {
        let nearestIdx = -1;
        let nearestD = Infinity;
        for (let i = 0; i < BOWL_RING_OFFSETS.length; i++) {
          const [ox, oz] = BOWL_RING_OFFSETS[i];
          const d = distXZ(other.x, other.z, bx + ox, bz + oz);
          if (d < nearestD) {
            nearestD = d;
            nearestIdx = i;
          }
        }
        if (nearestIdx !== -1 && nearestD < 0.45) {
          occupied.add(`${kind}:${nearestIdx}`);
        }
      }
    }

    const refX = pet && pet.room === 'kitchen' ? pet.x : (ROOM_OPEN_CENTERS.kitchen?.x ?? bx);
    const refZ = pet && pet.room === 'kitchen' ? pet.z : (ROOM_OPEN_CENTERS.kitchen?.z ?? bz + 1.2);
    let bestFree = null;
    let bestAny = null;

    for (let idx = 0; idx < BOWL_RING_OFFSETS.length; idx++) {
      const [ox, oz] = BOWL_RING_OFFSETS[idx];
      const key = `${kind}:${idx}`;
      const clamped = this._clampSafeFloor('kitchen', bx + ox, Math.max(-2.35, bz + oz), petRadius, 0.28);
      const sx = Math.round(clamped.x * 1000) / 1000;
      const sz = Math.round(Math.max(-2.35, clamped.z) * 1000) / 1000;
      const d = distXZ(refX, refZ, sx, sz);
      const cand = { x: sx, z: sz, idx, key, bowlKind: kind, dist: d };

      if (!bestAny || d < bestAny.dist) {
        bestAny = cand;
      }
      if (!occupied.has(key) && (!bestFree || d < bestFree.dist)) {
        bestFree = cand;
      }
    }

    const chosen = bestFree || bestAny;
    if (pet && chosen) {
      pet._bowlSlotKey = chosen.key;
      pet._bowlSlotReservedAt = this.time;
    }
    return chosen;
  }

  _sendPetTo(pet, targetRoom, tx, tz, moveState = 'walk', onArriveAction = null, options = {}) {
    pet._climbPlan = null;
    if (
      onArriveAction?.type !== 'eatBowl' &&
      onArriveAction?.type !== 'drinkBowl' &&
      onArriveAction?.type !== 'emptyBowlDrama'
    ) {
      pet._bowlSlotKey = null;
    } else if (onArriveAction?.bowlSlotKey) {
      pet._bowlSlotKey = onArriveAction.bowlSlotKey;
      pet._bowlSlotReservedAt = this.time;
    }
    const floorY = ROOMS[pet.room]?.floorY ?? 0;
    const naturalFloorY = getFloorHeightAt(pet.room, pet.x, pet.z, null);
    const raisedFurn = !pet.elevatedSpot ? this._findRaisedFurnitureUnderPet(pet) : null;
    const isElevated =
      Boolean(pet.elevatedSpot) ||
      Boolean(raisedFurn) ||
      (pet.y > naturalFloorY + 0.12 && pet.state !== 'stairs' && pet.state !== 'fly');

    // Singvögel fliegen direkt von erhöhten Plätzen ab statt zuerst auf den Boden zu springen!
    if (isElevated && SPECIES[pet.species]?.flies) {
      this._clearElevationRef(pet);
      this._releaseFurniture(pet);
      this._sendPetToDirect(pet, targetRoom, tx, tz, 'fly', onArriveAction);
      return;
    }

    // Von der Treppen-Stufe (stair_mid) ordentlich über die Holzstufen zurück zum Boden steigen!
    if (pet.elevatedSpot?.isStairPerch && pet.state !== 'jump') {
      this._clearElevationRef(pet);
      this._releaseFurniture(pet);
      const dummyFromBottom = {
        ...pet,
        room: 'living',
        x: WORLD_PORTALS.stairsBottom.x,
        y: 0,
        z: WORLD_PORTALS.stairsBottom.z,
        elevatedSpot: null,
        onFurnitureUid: null
      };
      const restWps = this.buildWaypoints(dummyFromBottom, targetRoom, tx, tz);
      pet.waypoints = [
        { ...STAIR_SPINE[1], kind: 'stairs' },
        { ...STAIR_SPINE[0], kind: 'stairs' },
        ...restWps
      ];
      pet.target = pet.waypoints[pet.waypoints.length - 1] || null;
      pet._activeAction = onArriveAction;
      pet.state = 'stairs';
      pet._lastProgressX = pet.x;
      pet._lastProgressZ = pet.z;
      pet._progressCheckAcc = 0;
      pet._stuckTimer = 0;
      pet._stuckRecoveries = 0;
      return;
    }

    if (isElevated && pet.state !== 'jump') {
      const petRadius = SPECIES[pet.species]?.size ?? 0.45;
      const savedLabel = pet.actionLabel;
      const savedReason = pet.reason;

      // Kurzer, sauberer Absprung über den Rand von Kuschelkorb / Samtkissen / Sonnenliege (dist = 0.72)!
      if (raisedFurn) {
        const refX = targetRoom === pet.room ? tx : (ROOM_OPEN_CENTERS[pet.room]?.x ?? pet.x);
        const refZ = targetRoom === pet.room ? tz : (ROOM_OPEN_CENTERS[pet.room]?.z ?? pet.z + 0.8);
        const edge = this._findFurnitureEdgePoint(pet.room, raisedFurn, refX, refZ, 0.72, petRadius);
        const landY = getFloorHeightAt(pet.room, edge.x, edge.z, null);
        pet.actionLabel = 'Hopst elegant vom Kissen herunter';
        pet.reason = 'Springt sauber über den Rand zurück auf den Boden';
        this._startJump(
          pet,
          edge.x,
          landY,
          edge.z,
          {
            type: 'resumeMove',
            targetRoom,
            tx,
            tz,
            moveState,
            onArriveAction,
            actionLabel: savedLabel,
            reason: savedReason
          },
          0.36
        );
        return;
      }

      const land = this._clampSafeFloor(
        pet.room,
        pet.elevatedSpot?.approachX ?? pet.x,
        pet.elevatedSpot?.approachZ ?? pet.z + 0.55,
        petRadius,
        0.32
      );
      const landY = getFloorHeightAt(pet.room, land.x, land.z, null);
      pet.actionLabel = 'Springt elegant hinunter';
      pet.reason = 'Springt vom erhöhten Platz auf den Boden zurück';
      this._startJump(pet, land.x, landY, land.z, {
        type: 'resumeMove',
        targetRoom,
        tx,
        tz,
        moveState,
        onArriveAction,
        actionLabel: savedLabel,
        reason: savedReason
      });
      return;
    }

    this._sendPetToDirect(pet, targetRoom, tx, tz, moveState, onArriveAction, null, options);
  }

  _sendPetToDirect(pet, targetRoom, tx, tz, moveState = 'walk', onArriveAction = null, targetY = null, options = {}) {
    const waypoints = this.buildWaypoints(pet, targetRoom, tx, tz, options);
    if (typeof targetY === 'number' && Number.isFinite(targetY) && waypoints.length > 0) {
      waypoints[waypoints.length - 1].y = targetY;
    }
    pet.waypoints = waypoints;
    pet.target = waypoints.length > 0 ? { ...waypoints[waypoints.length - 1] } : null;
    pet._activeAction = onArriveAction;
    if (!options?.preserveStuckTracker) {
      pet._lastProgressX = pet.x;
      pet._lastProgressZ = pet.z;
      pet._progressCheckAcc = 0;
      pet._stuckTimer = 0;
      pet._stuckRecoveries = 0;
    }

    const speciesCfg = SPECIES[pet.species] || SPECIES.cat;
    let effectiveMoveState = moveState;
    if (
      pet.mind?.condition === 'pawSplinter' &&
      (effectiveMoveState === 'zoomies' || effectiveMoveState === 'gallop' || effectiveMoveState === 'run')
    ) {
      effectiveMoveState = 'walk';
    }
    const totalDist = waypoints.length > 0 ? distXZ(pet.x, pet.z, waypoints[0].x, waypoints[0].z) : 0;
    if (speciesCfg.flies && (effectiveMoveState === 'fly' || (effectiveMoveState === 'walk' && (totalDist > 1.8 || targetRoom !== pet.room)))) {
      pet.state = 'fly';
      if (!pet.actionLabel || pet.actionLabel === 'Schaut sich um') {
        pet.actionLabel = 'Flattert los';
      }
    } else if (pet.species === 'hamster' && effectiveMoveState === 'walk') {
      pet.state = 'scurry';
      pet._scurryPauseTimer = 0;
      pet._scurryRunTimer = randRange(0.55, 1.05);
    } else {
      pet.state = effectiveMoveState;
    }
  }

  _flyBirdToElevatedSpot(pet, spot, forceSleep = false) {
    pet._climbPlan = null;
    this._clearElevationRef(pet);
    this._releaseFurniture(pet);
    if (spot.furnUid) {
      const furn = this.getFurnitureByUid(spot.furnUid);
      if (furn) furn.occupant = pet.id;
      pet.onFurnitureUid = spot.furnUid;
    }
    pet.actionLabel = `Fliegt hoch (${spot.label})`;
    pet.reason = `Schwingt sich elegant in die Lüfte Richtung ${spot.label}`;
    this._setThought(pet, spot.icon || '🐦', `Hoch hinauf: ${spot.label}!`, 3.4);
    this._sendPetToDirect(
      pet,
      spot.room,
      spot.x,
      spot.z,
      'fly',
      { type: 'landBirdOnSpot', spot, forceSleep },
      spot.y,
      { allowInsideStatic: true }
    );
  }

  // ---------------------------------------------------------------------------
  // Freiraum-Suche (Anti-Clipping für Bauchkraulen, Unterwerfen & Bodenschlaf!)
  // ---------------------------------------------------------------------------
  _computeSpotClearance(pet, cx, cz, minRadius = 0.85, ignoreFurnUid = null) {
    const room = ROOMS[pet.room] || ROOMS.living;
    const b = room.bounds;
    const wallMargin = 0.52;
    if (
      cx < b.minX + wallMargin ||
      cx > b.maxX - wallMargin ||
      cz < b.minZ + wallMargin ||
      cz > b.maxZ - wallMargin
    ) {
      return -1;
    }
    if (pet.room === 'garden') {
      const dPond = distXZ(cx, cz, POND_CENTER.x, POND_CENTER.z);
      if (dPond < POND_RADIUS + 0.55) return -1;
    }

    let minClear = Infinity;
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const staticClear = getPointStaticClearance(pet.room, cx, cz, Math.max(petRadius, minRadius * 0.55));
    if (staticClear < minClear) minClear = staticClear;

    for (const furn of this.furniture) {
      if (furn.room !== pet.room) continue;
      if (ignoreFurnUid && furn.uid === ignoreFurnUid) continue;
      const item = SHOP_ITEM_MAP.get(furn.itemId);
      const furnRadius = (item?.radius ?? 0.68) + (furn.itemId === 'cardboardBox' ? 0.22 : 0.08);
      const req = Math.max(minRadius, furnRadius + 0.24);
      const d = distXZ(cx, cz, furn.x, furn.z);
      const margin = d - req;
      if (margin < minClear) minClear = margin;
    }

    for (const other of this.pets) {
      if (other.id === pet.id) continue;
      if (other.room !== pet.room) continue;
      if (other.elevatedSpot || other.state === 'fly' || other.state === 'jump' || other.state === 'stairs') continue;
      const d = distXZ(cx, cz, other.x, other.z);
      const margin = d - minRadius;
      if (margin < minClear) minClear = margin;
    }

    return minClear;
  }

  findClearSpotForPose(pet, minRadius = 0.85, options = {}) {
    if (!pet) return { x: 0, z: 0, moved: false, clearance: 0 };
    const radius = Number.isFinite(minRadius) ? Math.max(0.45, minRadius) : 0.85;
    const ignoreFurnUid = options.ignoreFurnUid || null;
    const currentClear = this._computeSpotClearance(pet, pet.x, pet.z, radius, ignoreFurnUid);
    if (currentClear >= 0) {
      return { x: pet.x, z: pet.z, moved: false, clearance: currentClear };
    }

    const room = ROOMS[pet.room] || ROOMS.living;
    const openCenter = pet.room === 'living' ? LIVING_RUG_POS : room.center;

    let bestClearCand = null;
    let bestClearScore = Infinity;
    let fallbackBest = { x: openCenter.x, z: openCenter.z, clearance: -Infinity };

    const evaluate = (cx, cz) => {
      const clamped = this.clampToRoom(pet.room, cx, cz, 0.55);
      const clr = this._computeSpotClearance(pet, clamped.x, clamped.z, radius, ignoreFurnUid);
      const distPet = distXZ(pet.x, pet.z, clamped.x, clamped.z);
      const distCenter = distXZ(clamped.x, clamped.z, openCenter.x, openCenter.z);

      if (clr > fallbackBest.clearance) {
        fallbackBest = { x: clamped.x, z: clamped.z, clearance: clr };
      }
      if (clr >= 0) {
        const score = distPet + distCenter * 0.38;
        if (score < bestClearScore) {
          bestClearScore = score;
          bestClearCand = { x: clamped.x, z: clamped.z, clearance: clr };
        }
      }
    };

    // Direkte Punkte Richtung Teppich-/Raummitte
    for (let step = 1; step <= 6; step++) {
      const t = step / 6;
      evaluate(lerp(pet.x, openCenter.x, t), lerp(pet.z, openCenter.z, t));
    }

    // Konzentrische Ringe rund um die aktuelle Position
    const rings = [0.5, 0.85, 1.2, 1.55, 1.95, 2.4, 2.9];
    for (const r of rings) {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        evaluate(pet.x + Math.cos(ang) * r, pet.z + Math.sin(ang) * r);
      }
    }

    // Zusätzliche Punkte rund um den offenen Teppich/Raum-Mittelpunkt
    for (const r of [0, 0.65, 1.25]) {
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        evaluate(openCenter.x + Math.cos(ang) * r, openCenter.z + Math.sin(ang) * r);
      }
    }

    const chosen = bestClearCand || fallbackBest;
    return {
      x: chosen.x,
      z: chosen.z,
      moved: distXZ(pet.x, pet.z, chosen.x, chosen.z) > 0.04,
      clearance: chosen.clearance
    };
  }

  _startPoseGlide(pet, toX, toZ, duration = 0.25, onComplete = null) {
    const dx = toX - pet.x;
    const dz = toZ - pet.z;
    if (Math.hypot(dx, dz) > 0.05) {
      pet.yaw = Math.atan2(dx, dz);
    }
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet._poseGlide = {
      fromX: pet.x,
      fromZ: pet.z,
      toX,
      toZ,
      elapsed: 0,
      duration: clamp(duration, 0.12, 0.45),
      onComplete
    };
  }

  _stepPoseGlide(pet, dt) {
    const g = pet._poseGlide;
    if (!g) return false;
    g.elapsed += dt;
    const t = clamp(g.elapsed / g.duration, 0, 1);
    const s = t * t * (3 - 2 * t);
    pet.x = lerp(g.fromX, g.toX, s);
    pet.z = lerp(g.fromZ, g.toZ, s);
    this._syncGroundY(pet, dt);
    pet.animationPhase += dt * 7.5;
    if (t >= 1) {
      pet.x = g.toX;
      pet.z = g.toZ;
      const done = g.onComplete;
      pet._poseGlide = null;
      if (typeof done === 'function') {
        done();
      }
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  // Aufwecken beim Schlafen (über die zentrale KI-Engine!)
  // ---------------------------------------------------------------------------
  wakePet(petId, stimulus = 'touch') {
    const pet = typeof petId === 'string' ? this.getPetById(petId) : petId;
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    return this.reactToWakeUp(pet, stimulus);
  }

  reactToWakeUp(petOrId, stimulus = 'touch') {
    const pet = typeof petOrId === 'string' ? this.getPetById(petOrId) : petOrId;
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    if (pet.carryingBall) {
      this._dropCarriedBall(pet, { reward: false, toPlayBow: false });
    }
    pet.kickLeg = false;

    const decision = pet.mind.evaluateWakeUp(stimulus, this.hour, this.timeMode);
    pet.waypoints = [];
    pet._climbPlan = null;
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet._poseGlide = null;
    pet.pettedTimer = 0;
    pet.bellyTimer = 0;

    if (decision.outcome === 'startled') {
      pet.mind.solitude = clamp(pet.mind.solitude + 0.12, 0, 0.88);
      if (pet.species === 'cat') {
        pet.state = 'archBack';
        pet.stateTimer = 2.0;
        pet.earMood = 'airplane';
        pet.actionLabel = 'Erschrickt kurz aus dem Schlaf!';
        pet.reason = 'Wurde plötzlich im Schlaf überrascht und macht einen kurzen Katzenbuckel';
        this._setThought(pet, '🐈', 'Huch! Was war das?!', 3.0);
        this._addPetLog(pet, '🐈', 'Erschrak kurz mit einem Katzenbuckel, als er plötzlich geweckt wurde.');
        this.unlockMoment('cat_arch');
      } else {
        pet.state = 'groggy';
        pet.stateTimer = 2.4;
        pet.jumpY = 0.18;
        pet.earMood = 'airplane';
        pet.actionLabel = 'Zuckt erschrocken zusammen!';
        pet.reason = 'Wurde durch ein plötzliches Geräusch unsanft geweckt';
        this._setThought(pet, '😳', 'Huch! Hab mich erschreckt!', 3.0);
        this._addPetLog(pet, '😳', 'Zuckte kurz erschrocken zusammen, als er aus dem Schlaf gerissen wurde.');
      }
      pet._activeAction = {
        type: 'finishGroggy',
        returnToSleep: decision.returnToSleep
      };
      this._syncPetExpression(pet);
      return { ok: true, outcome: 'startled', state: pet.state, pet };
    }

    if (decision.outcome === 'groggy') {
      pet.state = 'groggy';
      pet.stateTimer = 2.6;
      pet.earMood = 'airplane';
      pet.mind.solitude = clamp(pet.mind.solitude + 0.12, 0, 0.88);
      pet.actionLabel = 'Wacht verschlafen & grummelig auf';
      pet.reason = 'Wurde mitten im Traum geweckt und blinzelt noch ganz verschlafen';
      this._setThought(pet, '😴', 'Hey, ich hab gerade geträumt…', 3.4);
      this._addPetLog(pet, '😴', 'Wachte kurz verschlafen auf: „Hey, ich hab gerade geträumt…“');
      pet._activeAction = {
        type: 'finishGroggy',
        returnToSleep: decision.returnToSleep
      };
      this._syncPetExpression(pet);
      return { ok: true, outcome: 'groggy', state: pet.state, pet };
    }

    // Liebevolles Aufwachen (hohe Bindung >= 18 & ausgeruht >= 0.45): stretch -> petted!
    pet.state = 'stretch';
    pet.stateTimer = 1.8;
    pet._awakeGraceUntil = this.time + 16;
    pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.34, 1.0);
    pet.actionLabel = 'Wacht liebevoll auf & streckt sich';
    pet.reason = 'Freut sich über dich, blinzelt warm und rekelt sich für Streicheleinheiten';
    this._setThought(pet, '🥰', 'Oh, du bist da!', 3.6);
    this._addPetLog(pet, '🥰', 'Wachte liebevoll auf, blinzelte dich warm an und freute sich über deine Nähe!');
    this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 4 });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: pet.species === 'cat' ? 'purr' : 'greet',
      mood: 'happy',
      purr: pet.species === 'cat',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });
    pet._activeAction = {
      type: 'wakeToPetted',
      stimulus
    };
    this._syncPetExpression(pet);
    return { ok: true, outcome: 'happy', state: pet.state, pet };
  }

  // ---------------------------------------------------------------------------
  // Neugieriger Blickkontakt bei 3D-Fokus (über die KI!)
  // ---------------------------------------------------------------------------
  focusPetAttention(petId, camPos = null) {
    return this.notifyPlayerFocus(petId, camPos);
  }

  notifyPlayerFocus(petId, camPos = null) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    if (
      pet.state === 'sleep' ||
      pet.state === 'groggy' ||
      pet.state === 'stairs' ||
      pet.state === 'jump' ||
      pet.state === 'toilet'
    ) {
      return { ok: true, reacted: false, reason: 'sleeping_or_busy', pet };
    }

    const room = ROOMS[pet.room] || ROOMS.living;
    let tx = pet.x;
    let ty = pet.y + 0.85;
    let tz = room.bounds.maxZ + 3.2;

    if (Array.isArray(camPos) && camPos.length >= 3) {
      tx = Number.isFinite(camPos[0]) ? camPos[0] : tx;
      ty = Number.isFinite(camPos[1]) ? camPos[1] : ty;
      tz = Number.isFinite(camPos[2]) ? camPos[2] : tz;
    } else if (camPos && typeof camPos === 'object') {
      if (typeof camPos.x === 'number' && Number.isFinite(camPos.x)) tx = camPos.x;
      if (typeof camPos.y === 'number' && Number.isFinite(camPos.y)) ty = camPos.y;
      if (typeof camPos.z === 'number' && Number.isFinite(camPos.z)) tz = camPos.z;
    }

    const dx = tx - pet.x;
    const dz = tz - pet.z;
    const targetYaw = Math.hypot(dx, dz) > 0.05 ? Math.atan2(dx, dz) : 0;

    pet.lookAtPoint = { x: tx, y: ty, z: tz, kind: 'playerFocus' };
    pet._lookAtUntil = this.time + 3.6;
    pet._focusTurnYaw = targetYaw;
    pet._focusTurnUntil = this.time + 2.4;

    // Sanfter sofortiger Beginn der Kopf-/Körperdrehung im Stand
    if (pet.waypoints.length === 0 && pet.state !== 'wallReach') {
      pet.yaw = lerpAngle(pet.yaw, targetYaw, 0.35);
    }

    if (
      pet.mind.traits.curiosity > -0.7 &&
      pet.thought.until < this.time &&
      this.time - (pet._lastFocusGreetAt ?? -20) > 10
    ) {
      pet._lastFocusGreetAt = this.time;
      this._setThought(pet, '👀', pet.mind.bond >= 16 ? 'Oh, hallo du!' : 'Hm? Wer schaut da?', 2.2);
    }

    return { ok: true, reacted: true, targetYaw, lookAtPoint: pet.lookAtPoint, pet };
  }

  // ---------------------------------------------------------------------------
  // Quests
  // ---------------------------------------------------------------------------
  _refillActiveQuests() {
    while (this.activeQuests.length < 3) {
      const activeIds = new Set(this.activeQuests.map((q) => q.id));
      let chosen = null;
      for (let i = 0; i < QUEST_TEMPLATES.length; i++) {
        const idx = (this._questCursor + i) % QUEST_TEMPLATES.length;
        const tpl = QUEST_TEMPLATES[idx];
        if (!activeIds.has(tpl.id)) {
          chosen = tpl;
          this._questCursor = (idx + 1) % QUEST_TEMPLATES.length;
          break;
        }
      }
      if (!chosen) break;
      this.activeQuests.push({
        ...chosen,
        progress: 0,
        completed: false
      });
    }
  }

  recordQuestEvent(eventName, amount = 1) {
    if (!eventName || amount <= 0) return;
    // Anti-Spam-Cooldowns für leicht spammbare Quest-Events (z.B. Raum-Tab-Wechsel)
    if (eventName === 'enter3d') {
      if (this.time - (this._lastEnter3dQuestAt ?? -30) < 8.0) return;
      this._lastEnter3dQuestAt = this.time;
    }
    let changed = false;
    let completedAny = false;
    for (const q of this.activeQuests) {
      if (q.event === eventName && !q.completed) {
        q.progress = Math.min(q.target, q.progress + amount);
        changed = true;
        if (q.progress >= q.target) {
          q.completed = true;
          completedAny = true;
          this.completedQuestsCount = (this.completedQuestsCount || 0) + 1;
          this.emit('questComplete', { quest: { ...q } });
        }
      }
    }
    if (completedAny) {
      this.checkMusicUnlocks();
      this.checkStoryChapters();
    }
    if (changed) {
      this.emit('stateChanged', { reason: 'questProgress' });
    }
  }

  claimQuest(questId) {
    const idx = this.activeQuests.findIndex((q) => q.id === questId && q.completed);
    if (idx === -1) return { ok: false, reason: 'not_completed' };

    const quest = this.activeQuests[idx];
    this.coins += quest.rewardCoins || 0;
    this.bells += quest.rewardBells || 0;

    this.emit('coinGain', {
      amount: quest.rewardCoins || 0,
      bells: quest.rewardBells || 0,
      reason: quest.title
    });

    this.activeQuests.splice(idx, 1);
    this._refillActiveQuests();

    const nextQuest = this.activeQuests[this.activeQuests.length - 1] || null;
    this.emit('stateChanged', { reason: 'questClaimed' });
    this.save();
    return {
      ok: true,
      quest,
      rewardCoins: quest.rewardCoins || 0,
      rewardBells: quest.rewardBells || 0,
      nextQuest
    };
  }

  // ---------------------------------------------------------------------------
  // Spielzeug- & Leckerli-Reaktion (inkl. Wand-Laserpointer, Sättigung & Katzen-Schleichen!)
  // ---------------------------------------------------------------------------
  _findTreatNear(roomId, x, z, maxDist = 0.75) {
    let best = null;
    let bestDist = maxDist;
    for (const treat of this.treats) {
      if (treat.eaten || treat.room !== roomId) continue;
      const d = distXZ(x, z, treat.x, treat.z);
      if (d <= bestDist) {
        bestDist = d;
        best = treat;
      }
    }
    return best;
  }

  _reactFullPetToTreat(pet, pos, forceTransition = false) {
    if (!pet) return false;
    if (!forceTransition && this.time < (pet._fullDeclineCooldownUntil || 0)) {
      return false;
    }
    pet._fullDeclineCooldownUntil = this.time + 5.5;

    if (pet.mind.condition === 'tummyAche') {
      this._setThought(pet, '🫄', '„Grummel… mein Bäuchlein braucht erst eine Pause!“', 4.6);
      if (forceTransition || pet.state === 'idle' || pet.state === 'walk') {
        pet.waypoints = [];
        pet.vx = 0;
        pet.vy = 0;
        pet.vz = 0;
        pet.speed = 0;
        pet._activeAction = null;
        pet.state = 'idle';
        pet.stateTimer = 2.4;
        pet.actionLabel = 'Ruht sein Bäuchlein aus';
        pet.reason = 'Hat kleines Bauchgrummeln und lehnt Leckerlis sanft ab';
        this._syncPetExpression(pet);
      }
      this.emit('petFull', { petId: pet.id, name: pet.name, tummyAche: true });
      return true;
    }

    // Überreizung nach `full` (nur bei echtem Überfüttern >= 4 Leckerlis in Folge!)
    if (this.time - (pet._lastFullTreatNagAt || -999) <= 45) {
      pet._fullTreatNagCount = (pet._fullTreatNagCount || 0) + 1;
    } else {
      pet._fullTreatNagCount = 1;
    }
    pet._lastFullTreatNagAt = this.time;
    const treatTummyChance = this.getMachineLevel('wellnessStation') >= 2 ? 0.015 : 0.04;
    if (
      (pet._treatStreakCount || 0) >= 4 &&
      this._canGetMinorAilment(pet) &&
      Math.random() < treatTummyChance
    ) {
      this._assignVetCondition(pet, 'tummyAche');
      this.emit('petFull', { petId: pet.id, name: pet.name, tummyAche: true });
      return true;
    }

    const fullThoughts = [
      { icon: '😋', text: '„Puh, mein Bäuchlein ist kugelrund!“' },
      { icon: '🐾', text: '„Danke, ich bin erstmal pappsatt!“' },
      { icon: '💤', text: '„Kein Bissen mehr – lieber schmusen!“' }
    ];
    const idx = (pet._fullDeclineIdx || 0) % fullThoughts.length;
    const chosenThought = fullThoughts[idx];
    pet._fullDeclineIdx = (idx + 1) % fullThoughts.length;
    this._setThought(pet, chosenThought.icon, chosenThought.text, 4.2);

    if (forceTransition || pet.state === 'idle' || pet.state === 'walk') {
      pet.waypoints = [];
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet._activeAction = null;
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.z)) {
        const dx = pos.x - pet.x;
        const dz = pos.z - pet.z;
        if (Math.hypot(dx, dz) > 0.05) {
          pet.yaw = Math.atan2(dx, dz);
        }
        pet.lookAtPoint = { x: pos.x, y: pos.y ?? pet.y, z: pos.z };
        pet._lookAtUntil = this.time + 2.4;
      }
      pet.state = idx % 2 === 0 ? 'groom' : 'stretch';
      pet.stateTimer = 2.2;
      pet.actionLabel = 'Ist pappsatt und lehnt dankend ab';
      pet.reason = 'Bäuchlein ist kugelrund – genug Leckerlis für jetzt';
      this._syncPetExpression(pet);
    }

    if (!pet._fullLogShown) {
      pet._fullLogShown = true;
      this._addPetLog(pet, '😋', 'Lehnte ein weiteres Leckerli dankend ab – Bäuchlein ist kugelrund!');
    }
    this.emit('petFull', { petId: pet.id, name: pet.name });
    return true;
  }

  reactToToy(tool, pos) {
    if (!tool || !pos) return 0;
    const toyRoom = pos.room || this.inferRoomAt(pos.x, pos.y || 0, pos.z);
    if (!this.unlockedRooms.has(toyRoom)) return 0;
    if (tool === 'ball') {
      this._advanceOnboardingIfMatches('play_ball');
    }

    const toyFloorY = ROOMS[toyRoom]?.floorY ?? 0;
    const relToyY = (typeof pos.y === 'number' ? pos.y : toyFloorY) - toyFloorY;
    const isWallLaser =
      tool === 'laser' &&
      ((pos.onWall === true && relToyY > 0.35) || pos.onSurface === true || relToyY > 0.55);
    const allSurfaceNodes = isWallLaser ? this.getAllSurfaceNodes() : null;
    const targetTreatId =
      tool === 'treat' ? pos.treatId || this._findTreatNear(toyRoom, pos.x, pos.z)?.id || null : null;
    const ballAlreadyCarried = tool === 'ball' && this.pets.some((p) => p.carryingBall);
    if (ballAlreadyCarried) return 0;
    let reactedCount = 0;

    for (let idx = 0; idx < this.pets.length; idx++) {
      const pet = this.pets[idx];
      if (
        pet.state === 'stairs' ||
        pet.state === 'jump' ||
        pet.state === 'petted' ||
        pet.state === 'belly' ||
        pet.state === 'toilet' ||
        pet.state === 'groggy' ||
        pet.state === 'fetchReturn' ||
        pet.state === 'pawWarning' ||
        pet.state === 'thump' ||
        pet.state === 'sheepish' ||
        pet.carryingBall
      ) {
        continue;
      }

      const sameRoom = pet.room === toyRoom;
      const d = distXZ(pet.x, pet.z, pos.x, pos.z);
      const treatDesire = tool === 'treat' ? pet.mind.evaluateTreatDesire(this.time) : null;

      // Schlafendes Tier ganz nah durch Ball / lautes Spielzeug stören -> KI-Aufwecken!
      if (pet.state === 'sleep') {
        if (tool === 'treat' && treatDesire?.level !== 'full' && sameRoom && d < 4.0 && pet.mind.energy >= 0.22) {
          // Leckerli-Duft lockt sanft auf (nur wenn nicht pappsatt!)
        } else if (
          sameRoom &&
          tool !== 'treat' &&
          ((tool === 'ball' && d < 1.85) || (tool !== 'ball' && d < 1.05))
        ) {
          this.reactToWakeUp(pet, tool === 'ball' ? 'ball' : 'loud');
          reactedCount++;
          continue;
        } else {
          continue;
        }
      }

      // Natürliche Leckerli-Sättigung: Pappsatte Tiere fressen NICHT weiter & lassen Platz für Mitbewohner!
      if (tool === 'treat') {
        if (treatDesire.level === 'full') {
          if (sameRoom && d < 5.5 && this.time >= (pet._fullDeclineCooldownUntil || 0)) {
            this._reactFullPetToTreat(pet, pos, false);
          }
          continue;
        }
        pet._fullLogShown = false;
      }

      const alreadyWallReaching = isWallLaser && pet.state === 'wallReach' && sameRoom;
      if (tool !== 'treat' && !alreadyWallReaching && (pet._toyCooldownUntil || 0) > this.time) continue;

      const reqKind = pet.playerRequest?.kind || null;
      const matchesRequest =
        (tool === 'treat' && reqKind === 'treat') ||
        ((tool === 'ball' || tool === 'ribbon' || tool === 'laser') &&
          (reqKind === 'play' || reqKind === 'ball'));
      if (tool !== 'treat' && tool !== 'ball' && !isWallLaser && d < 0.55 && !matchesRequest) continue;
      if (tool === 'ball' && pet.species === 'dog' && (pet._fetchCooldownUntil || 0) > this.time) continue;

      const isFoodie = pet.mind.hasQuirk('foodie');
      const maxRange =
        tool === 'treat'
          ? isFoodie
            ? 24
            : sameRoom
              ? 16
              : 18
          : sameRoom
            ? (isWallLaser ? 8.8 : 7.2) + Math.max(0, pet.mind.traits.playfulness) * 1.1
            : 4.5;

      const floorDelta = Math.abs(ROOMS[pet.room].floorY - ROOMS[toyRoom].floorY);
      const canClimbForToy =
        (tool === 'treat' && this.unlockedRooms.has(toyRoom) && d <= 22.0) ||
        (toyRoom === 'loft' &&
          this.unlockedRooms.has('loft') &&
          (pet.room === 'living' || pet.room === 'kitchen') &&
          (tool === 'ball' || tool === 'laser' || tool === 'ribbon'));
      if (floorDelta > 1.0 && !(tool === 'treat' && isFoodie) && !canClimbForToy) continue;
      if (d > (canClimbForToy ? 22.0 : maxRange) && !matchesRequest) continue;

      const interestScore = pet.mind.interest(tool === 'treat' ? 'treat' : tool === 'laser' ? 'laser' : 'toy', this.time);
      if (interestScore < 0.25 && tool !== 'treat' && !matchesRequest) continue;

      // Laufenden Dachboden-Treppenaufstieg nicht bei jedem Laser-Frame oder bei 2./3. Leckerli abbrechen!
      const alreadyClimbingToToyRoom =
        pet.target?.room === toyRoom &&
        pet.waypoints.some((w) => w.kind === 'stairs' || w.kind === 'stairsEntry' || w.kind === 'stairsExit');
      if (tool === 'treat' && pet._activeAction?.type === 'eatTreat' && pet._activeAction.treatId) {
        const curTreat = this.treats.find((t) => t.id === pet._activeAction.treatId && !t.eaten);
        if (curTreat && curTreat.room === toyRoom && curTreat.id !== targetTreatId) {
          // Dieses Tier hat schon ein eigenes noch freies Leckerli im Zielraum – weiterlaufen lassen!
          reactedCount++;
          continue;
        }
      }
      if (alreadyClimbingToToyRoom && tool !== 'treat' && this.time - (pet._lastToyRerouteAt || -10) < 0.75) {
        // Nur Ziel-Endpunkt sanft aktualisieren, Treppe nicht neu aufbauen!
        const lastWp = pet.waypoints[pet.waypoints.length - 1];
        if (lastWp && lastWp.kind === 'move' && lastWp.room === toyRoom) {
          const petRadiusTmp = SPECIES[pet.species]?.size ?? 0.45;
          const upd = this._clampSafeFloorWithFurniture(toyRoom, pos.x, pos.z, petRadiusTmp, 0.28);
          lastWp.x = upd.x;
          lastWp.z = upd.z;
          pet.target = { ...lastWp };
        }
        reactedCount++;
        continue;
      }

      const isContinuousToy = tool === 'laser' || tool === 'ribbon';
      const petRadiusEarly = SPECIES[pet.species]?.size ?? 0.45;
      if (isContinuousToy) {
        // Blickrichtung immer sofort live auf Lichtpunkt / Band nachführen (ohne Waypoints zu zerstören!)
        pet.lookAtPoint = { x: pos.x, y: typeof pos.y === 'number' ? pos.y : toyFloorY, z: pos.z };
        pet._lookAtUntil = this.time + 1.8;

        // Falls das Tier gerade wegen unerreichbarem Hindernis kurz neugierig zuschaut:
        // erst wieder loslaufen, wenn die Pause um ist ODER das Spielzeug deutlich (>1.25 m) woanders hingezogen wurde!
        if (this.time < (pet._toyBlockedPauseUntil || 0)) {
          const bp = pet._toyBlockedPos;
          const movedFar = bp && distXZ(bp.x, bp.z, pos.x, pos.z) >= 1.25;
          if (!movedFar) {
            const lookDx = pos.x - pet.x;
            const lookDz = pos.z - pet.z;
            if (Math.hypot(lookDx, lookDz) > 0.08) {
              pet.yaw = lerpAngle(pet.yaw, Math.atan2(lookDx, lookDz), 0.18);
            }
            reactedCount++;
            continue;
          }
          pet._toyBlockedPauseUntil = 0;
          pet._toyBlockedPos = null;
        }
      }

      const spreadAngleEarly = idx * 2.15 + (pet.id.charCodeAt(0) % 5) * 0.4;
      const spreadREarly = tool === 'treat' ? 0.08 : 0.44;
      const safeToyDestEarly = isContinuousToy && !isWallLaser
        ? this._clampSafeFloorWithFurniture(
            toyRoom,
            pos.x + Math.cos(spreadAngleEarly) * spreadREarly,
            pos.z + Math.sin(spreadAngleEarly) * spreadREarly,
            petRadiusEarly,
            0.28
          )
        : null;

      // Falls das Tier bereits unmittelbar am nächsten erreichbaren Bodenpunkt vor Hindernis/Möbel steht (< 0.58 m),
      // nicht endlos in Mikro-Schritten gegen Hindernis oder Mitbewohner anlaufen, sondern neugierig fixieren!
      if (
        isContinuousToy &&
        !isWallLaser &&
        sameRoom &&
        safeToyDestEarly &&
        distXZ(pet.x, pet.z, safeToyDestEarly.x, safeToyDestEarly.z) < 0.58
      ) {
        const lookDx = pos.x - pet.x;
        const lookDz = pos.z - pet.z;
        if (Math.hypot(lookDx, lookDz) > 0.08) {
          pet.yaw = lerpAngle(pet.yaw, Math.atan2(lookDx, lookDz), 0.22);
        }
        if (pet.waypoints.length > 0 && pet.waypoints[0]?.kind !== 'detour') {
          pet.waypoints = [];
          pet.vx = 0;
          pet.vz = 0;
          pet.speed = 0;
          pet.state = 'idle';
          pet.stateTimer = 0.65;
        }
        reactedCount++;
        continue;
      }

      // Reroute-Throttle & Detour-Schutz für kontinuierliches Ziehen (Lichtpunkt & Rotes Band):
      // Verhindert, dass 60×/s-Updates laufende Umgehungs-Waypoints zerstören oder das Tier gegen Möbel zappeln lassen!
      const isActivelyChasingContinuousToy =
        isContinuousToy &&
        !isWallLaser &&
        pet.waypoints.length > 0 &&
        pet.target?.room === toyRoom &&
        (pet.state === 'chaseToy' || pet.state === 'gallop' || pet.state === 'stalk' || pet.state === 'scurry') &&
        (pet._activeAction?.type === 'toy' || pet._activeAction?.type === 'pounceToy');

      if (isActivelyChasingContinuousToy && safeToyDestEarly) {
        const targetDelta = distXZ(pet.target.x, pet.target.z, safeToyDestEarly.x, safeToyDestEarly.z);
        const sinceReroute = this.time - (pet._lastToyRerouteAt || -10);

        // 1) Throttle: Ziel hat sich < 0.65m bewegt UND letztes Rerouting ist < 0.30s her -> Waypoints komplett unberührt lassen!
        if (targetDelta < 0.65 && sinceReroute < 0.30) {
          pet.stateTimer = Math.max(pet.stateTimer || 0, 2.4);
          reactedCount++;
          continue;
        }

        // 2) Detour-Schutz: Wenn das Tier gerade aktiv eine Umgehungs-Route (waypoints.length > 1) läuft,
        //    nur den *letzten* Ziel-Waypoint sanft nachführen, statt den aktuellen Umgehungs-Waypoint wegzulöschen!
        if (pet.waypoints.length > 1) {
          const firstIsDetour = pet.waypoints[0]?.kind === 'detour';
          const lastWp = pet.waypoints[pet.waypoints.length - 1];
          if (lastWp && lastWp.kind === 'move' && lastWp.room === toyRoom) {
            lastWp.x = safeToyDestEarly.x;
            lastWp.z = safeToyDestEarly.z;
            pet.target = { ...lastWp };
            if (pet._activeAction?.type === 'toy') {
              pet._activeAction.x = pos.x;
              pet._activeAction.z = pos.z;
            } else if (pet._activeAction?.type === 'pounceToy') {
              pet._activeAction.x = safeToyDestEarly.x;
              pet._activeAction.z = safeToyDestEarly.z;
            }
            pet.stateTimer = Math.max(pet.stateTimer || 0, 2.8);
            pet._lastToyRerouteAt = this.time;
            if (firstIsDetour || sinceReroute < 0.45 || targetDelta < 1.35) {
              reactedCount++;
              continue;
            }
          }
        }
      }

      pet.isRetreating = false;
      pet._lastToyRerouteAt = this.time;

      if (matchesRequest) {
        this.fulfillPlayerRequest(pet.id);
      }

      // -----------------------------------------------------------------------
      // Wand- & Höhen-Laserpointer (100 % KI-gesteuert über den 3D-NavGraph!)
      // -----------------------------------------------------------------------
      if (isWallLaser) {
        const rb = ROOMS[toyRoom].bounds;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const spreadOffset = (idx - 0.5) * 0.42;
        const wallTarget = {
          x: pos.x,
          y: pos.y || 0,
          z: pos.z,
          onWall: Boolean(pos.onWall),
          onSurface: Boolean(pos.onSurface),
          room: toyRoom
        };
        const rawDestX = clamp(pos.x + spreadOffset, rb.minX + 0.45, rb.maxX - 0.45);
        const rawDestZ = clamp(pos.z + 0.55, rb.minZ + 0.35, rb.maxZ - 0.35);
        const safeFloorDest = this._clampSafeFloorWithFurniture(toyRoom, rawDestX, rawDestZ, petRadius, 0.30);
        const floorY = ROOMS[toyRoom].floorY ?? 0;

        if (pet.species === 'cat') {
          const bestNodeInfo = findBestNodeForTarget(
            wallTarget,
            'cat',
            allSurfaceNodes,
            this._elevatedOccupants,
            pet.id,
            pet.elevatedSpot?.id || null,
            { x: pet.x, z: pet.z, room: pet.room },
            { floorY, petRadius, roomBounds: rb }
          );

          if (bestNodeInfo && bestNodeInfo.node) {
            const targetNode = bestNodeInfo.node;
            pet.socialTarget = null;
            pet.lookAtPoint = wallTarget;
            pet._lookAtUntil = this.time + 4.2;

            // Bereits oben auf dem optimalen Knoten -> direkt `wallReach` aktivieren / verlängern!
            if (pet.elevatedSpot?.id === targetNode.id) {
              this._enterWallReach(pet, wallTarget);
              reactedCount++;
              continue;
            }

            // Schon mitten im Kletterplan genau zu diesem Knoten -> Zielpunkt live aktualisieren, nicht abbrechen!
            if (
              pet._climbPlan &&
              pet._climbPlan.targetNodeId === targetNode.id &&
              pet._climbPlan.onArrive?.type === 'wallReach'
            ) {
              pet._climbPlan.onArrive.target = wallTarget;
              reactedCount++;
              continue;
            }

            // Neuen 3D-Kletterpfad über den NavGraph starten (z. B. Boden -> shelf_low -> shelf_mid oder couch_right -> shelf_low!)
            if (bestNodeInfo.plan && bestNodeInfo.plan.length > 0) {
              pet.actionLabel = `Klettert hoch zum Lichtpunkt (${targetNode.label})`;
              pet.reason = `Berechnet den kürzesten 3D-Kletterpfad zum Lichtpunkt (${targetNode.label})`;
              if (pet.thought.until < this.time + 0.5) {
                this._setThought(
                  pet,
                  '🔴',
                  targetNode.isWallShelf ? 'Ab aufs Wandregal! Ich krieg ihn!' : `Hoch auf ${targetNode.label}!`,
                  3.0
                );
              }
              this._executeClimbPlan(pet, bestNodeInfo.plan, {
                moveState: 'gallop',
                onArrive: { type: 'wallReach', target: wallTarget }
              });
              reactedCount++;
              continue;
            }
          }

          // Fallback auf Boden (sauber VOR Couch & Möbeln!)
          const distToUnder = distXZ(pet.x, pet.z, safeFloorDest.x, safeFloorDest.z);
          if (sameRoom && !pet.elevatedSpot && distToUnder <= 0.72) {
            this._releaseFurniture(pet);
            pet.socialTarget = null;
            this._enterWallReach(pet, wallTarget);
            reactedCount++;
            continue;
          }

          // Laufenden Boden-Umweg zum Wand-Laser nicht 60×/s überschreiben!
          if (
            pet._activeAction?.type === 'startWallReach' &&
            pet.waypoints.length > 0 &&
            pet.target?.room === toyRoom
          ) {
            pet._activeAction.target = wallTarget;
            pet.lookAtPoint = wallTarget;
            pet._lookAtUntil = this.time + 4.5;
            const deltaWall = distXZ(pet.target.x, pet.target.z, safeFloorDest.x, safeFloorDest.z);
            if (deltaWall < 0.65 || pet.waypoints.length > 1) {
              const lastWp = pet.waypoints[pet.waypoints.length - 1];
              if (lastWp && lastWp.kind === 'move' && lastWp.room === toyRoom) {
                lastWp.x = safeFloorDest.x;
                lastWp.z = safeFloorDest.z;
                pet.target = { ...lastWp };
              }
              reactedCount++;
              continue;
            }
          }

          this._releaseFurniture(pet);
          pet.socialTarget = null;
          pet.lookAtPoint = wallTarget;
          pet._lookAtUntil = this.time + 4.5;
          const approachState = sameRoom && !pet.elevatedSpot && distToUnder > 2.0 ? 'stalk' : 'gallop';
          pet.actionLabel =
            approachState === 'stalk'
              ? 'Schleicht sich an den Wand-Lichtpunkt an'
              : 'Flitzt direkt unter den Wand-Lichtpunkt';
          pet.reason = 'Fixiert den tanzenden roten Lichtpunkt an der Wand';
          if (pet.thought.until < this.time + 0.5) {
            this._setThought(pet, '🔴', approachState === 'stalk' ? 'Ganz leise an die Wand…' : 'Ich krieg den Wandpunkt!', 2.8);
          }
          this._sendPetTo(
            pet,
            toyRoom,
            safeFloorDest.x,
            safeFloorDest.z,
            approachState,
            {
              type: 'startWallReach',
              target: wallTarget
            },
            { avoidFurnitureDest: true, preserveStuckTracker: pet._activeAction?.type === 'startWallReach' }
          );
          reactedCount++;
          continue;
        }

        if (pet.species === 'dog') {
          const bestNodeInfo = findBestNodeForTarget(
            wallTarget,
            'dog',
            allSurfaceNodes,
            this._elevatedOccupants,
            pet.id,
            pet.elevatedSpot?.id || null,
            { x: pet.x, z: pet.z, room: pet.room },
            { floorY, petRadius, roomBounds: rb }
          );

          if (bestNodeInfo && bestNodeInfo.node && isCouchSeatNode(bestNodeInfo.node)) {
            const targetNode = bestNodeInfo.node;
            pet.socialTarget = null;
            pet.lookAtPoint = wallTarget;
            pet._lookAtUntil = this.time + 4.2;

            if (pet.elevatedSpot?.id === targetNode.id) {
              this._enterWallReach(pet, wallTarget);
              reactedCount++;
              continue;
            }
            if (
              pet._climbPlan &&
              pet._climbPlan.targetNodeId === targetNode.id &&
              pet._climbPlan.onArrive?.type === 'wallReach'
            ) {
              pet._climbPlan.onArrive.target = wallTarget;
              reactedCount++;
              continue;
            }
            if (bestNodeInfo.plan && bestNodeInfo.plan.length > 0) {
              pet.actionLabel = `Springt auf die Couch zum Lichtpunkt!`;
              pet.reason = 'Springt begeistert auf die blaue Couch, um den Lichtpunkt anzubellen';
              if (pet.thought.until < this.time + 0.5) {
                this._setThought(pet, '🔴', 'Wuff! Rauf auf die Couch!', 2.8);
              }
              this._executeClimbPlan(pet, bestNodeInfo.plan, {
                moveState: 'gallop',
                onArrive: { type: 'wallReach', target: wallTarget }
              });
              reactedCount++;
              continue;
            }
          }

          this._releaseFurniture(pet);
          pet.socialTarget = null;
          const dogFloor = this._clampSafeFloorWithFurniture(
            toyRoom,
            rawDestX,
            clamp(rawDestZ + 0.4, rb.minZ + 0.45, rb.maxZ - 0.35),
            petRadius,
            0.30
          );
          pet.lookAtPoint = wallTarget;
          pet._lookAtUntil = this.time + 4.0;
          if (sameRoom && !pet.elevatedSpot && distXZ(pet.x, pet.z, dogFloor.x, dogFloor.z) <= 0.85) {
            this._enterWallReach(pet, wallTarget);
          } else if (
            pet._activeAction?.type === 'startWallReach' &&
            pet.waypoints.length > 0 &&
            pet.target?.room === toyRoom &&
            (distXZ(pet.target.x, pet.target.z, dogFloor.x, dogFloor.z) < 0.65 || pet.waypoints.length > 1)
          ) {
            pet._activeAction.target = wallTarget;
            const lastWp = pet.waypoints[pet.waypoints.length - 1];
            if (lastWp && lastWp.kind === 'move' && lastWp.room === toyRoom) {
              lastWp.x = dogFloor.x;
              lastWp.z = dogFloor.z;
              pet.target = { ...lastWp };
            }
          } else {
            pet.actionLabel = 'Rennt aufgeregt zur Wand!';
            pet.reason = 'Hat den roten Lichtpunkt hoch an der Wand entdeckt';
            this._setThought(pet, '🔴', 'Wuff! Da oben an der Wand!', 2.8);
            this._sendPetTo(
              pet,
              toyRoom,
              dogFloor.x,
              dogFloor.z,
              'gallop',
              {
                type: 'startWallReach',
                target: wallTarget
              },
              { avoidFurnitureDest: true, preserveStuckTracker: pet._activeAction?.type === 'startWallReach' }
            );
          }
          reactedCount++;
          continue;
        }

        if (pet.species === 'bird') {
          const bestNodeInfo = findBestNodeForTarget(
            wallTarget,
            'bird',
            allSurfaceNodes,
            this._elevatedOccupants,
            pet.id,
            pet.elevatedSpot?.id || null,
            { x: pet.x, z: pet.z, room: pet.room },
            { floorY, petRadius, roomBounds: rb }
          );
          pet.socialTarget = null;
          pet.lookAtPoint = wallTarget;
          pet._lookAtUntil = this.time + 4.0;

          if (bestNodeInfo && bestNodeInfo.node && bestNodeInfo.dist3D <= 1.8) {
            if (pet.elevatedSpot?.id === bestNodeInfo.node.id) {
              this._enterWallReach(pet, wallTarget);
            } else if (
              !(pet._climbPlan && pet._climbPlan.targetNodeId === bestNodeInfo.node.id && pet._climbPlan.onArrive?.type === 'wallReach')
            ) {
              this._setThought(pet, '🔴', 'Piep! Ein Glühpunkt!', 2.8);
              this._executeClimbPlan(pet, bestNodeInfo.plan, {
                moveState: 'fly',
                onArrive: { type: 'wallReach', target: wallTarget }
              });
            }
            reactedCount++;
            continue;
          }

          this._clearElevationRef(pet);
          this._releaseFurniture(pet);
          const hoverY = clamp(pos.y, floorY + 0.9, floorY + 2.25);
          const hoverZ = clamp(pos.z + 0.72, rb.minZ + 0.45, rb.maxZ - 0.45);
          pet.actionLabel = 'Flattert neugierig zum Wand-Lichtpunkt';
          pet.reason = 'Möchte den funkelnden roten Punkt an der Wand aus der Nähe betrachten';
          this._setThought(pet, '🔴', 'Piep! Ein Glühpunkt!', 2.8);
          this._sendPetToDirect(
            pet,
            toyRoom,
            rawDestX,
            hoverZ,
            'fly',
            { type: 'hoverWallLaser', target: wallTarget },
            hoverY,
            { allowInsideStatic: true }
          );
          reactedCount++;
          continue;
        }
      }

      this._releaseFurniture(pet);
      pet.socialTarget = null;
      const petRadius = SPECIES[pet.species]?.size ?? 0.45;
      const spreadAngle = idx * 2.15 + (pet.id.charCodeAt(0) % 5) * 0.4;
      const spreadR = tool === 'treat' ? 0.08 : 0.44;
      const dest =
        safeToyDestEarly ||
        this._clampSafeFloorWithFurniture(
          toyRoom,
          pos.x + Math.cos(spreadAngle) * spreadR,
          pos.z + Math.sin(spreadAngle) * spreadR,
          petRadius,
          0.25
        );

      // -----------------------------------------------------------------------
      // ECHTES HUNDE-APPORTIEREN vs. KATZEN-PIRSCHEN-&-KICKEN beim Hüpfball!
      // -----------------------------------------------------------------------
      if (tool === 'ball' && pet.species === 'dog') {
        if (
          pet._activeAction?.type === 'dogFetchPickup' &&
          distXZ(pet._activeAction.ballX, pet._activeAction.ballZ, pos.x, pos.z) < 0.75
        ) {
          continue;
        }
        const ballDest = this._clampSafeFloor(toyRoom, pos.x, pos.z, petRadius, 0.24);
        pet.actionLabel = 'Rennt dem Ball zum Apportieren hinterher!';
        pet.reason = 'Möchte den Hüpfball sofort schnappen und dir stolz zurückbringen';
        this._setThought(pet, '🎾', 'Wuff! Ich hol ihn!', 3.2);
        this._sendPetTo(pet, toyRoom, ballDest.x, ballDest.z, 'gallop', {
          type: 'dogFetchPickup',
          ballRoom: toyRoom,
          ballX: pos.x,
          ballZ: pos.z
        });
        pet.stateTimer = 8.0;
        reactedCount++;
        continue;
      }

      if (tool === 'ball' && pet.species === 'cat') {
        if (
          (pet._activeAction?.type === 'pounceCatKickBall' || pet._activeAction?.type === 'catKickBall') &&
          distXZ(pet._activeAction.fromX, pet._activeAction.fromZ, pos.x, pos.z) < 0.75
        ) {
          continue;
        }
        const ballDest = this._clampSafeFloor(toyRoom, pos.x, pos.z, petRadius, 0.24);
        if (sameRoom && !pet.elevatedSpot && d > 1.8) {
          const stalkStep = Math.min(0.95, d * 0.35);
          const ux = (ballDest.x - pet.x) / (d || 1);
          const uz = (ballDest.z - pet.z) / (d || 1);
          const stalkPos = this._clampSafeFloor(toyRoom, pet.x + ux * stalkStep, pet.z + uz * stalkStep, petRadius, 0.3);
          pet.yaw = Math.atan2(ballDest.x - pet.x, ballDest.z - pet.z);
          pet.actionLabel = 'Pirscht sich geduckt an den Ball an';
          pet.reason = 'Schleicht sich geduckt an den Hüpfball an, um ihn elegant wegzukicken';
          this._setThought(pet, '👀', 'Ganz leise… Popo wackeln!', 2.6);
          this._sendPetToDirect(pet, toyRoom, stalkPos.x, stalkPos.z, 'stalk', {
            type: 'pounceCatKickBall',
            room: toyRoom,
            x: ballDest.x,
            z: ballDest.z,
            fromX: pos.x,
            fromZ: pos.z
          });
          pet.stateTimer = randRange(1.0, 1.5);
        } else {
          pet.actionLabel = 'Pirscht & sprintet zum Hüpfball';
          pet.reason = 'Will den Hüpfball spielerisch mit der Pfote quer durchs Zimmer kicken';
          this._setThought(pet, '🐾', 'Den kick ich weg!', 2.6);
          this._sendPetTo(pet, toyRoom, ballDest.x, ballDest.z, 'gallop', {
            type: 'catKickBall',
            fromX: pos.x,
            fromZ: pos.z,
            room: toyRoom
          });
          pet.stateTimer = 4.5;
        }
        reactedCount++;
        continue;
      }

      // Katze schleicht sich langsam geduckt an (stalk 0.75 m/s -> gallop 4.2 m/s)!
      if (
        pet.species === 'cat' &&
        tool !== 'treat' &&
        sameRoom &&
        !pet.elevatedSpot &&
        d > 1.8 &&
        pet.state !== 'stalk' &&
        pet.state !== 'gallop' &&
        pet.state !== 'chaseToy'
      ) {
        const stalkStep = Math.min(0.95, d * 0.35);
        const ux = (dest.x - pet.x) / (d || 1);
        const uz = (dest.z - pet.z) / (d || 1);
        const stalkPos = this._clampSafeFloorWithFurniture(toyRoom, pet.x + ux * stalkStep, pet.z + uz * stalkStep, petRadius, 0.3);
        pet.yaw = Math.atan2(dest.x - pet.x, dest.z - pet.z);
        pet.actionLabel = 'Schleicht sich geduckt an';
        pet.reason = `Fixiert das Spielzeug (${tool}) für einen Sprung-Galopp`;
        this._setThought(pet, '👀', 'Ganz leise anschleichen...', 2.4);
        this._sendPetToDirect(
          pet,
          toyRoom,
          stalkPos.x,
          stalkPos.z,
          'stalk',
          {
            type: 'pounceToy',
            tool,
            room: toyRoom,
            x: dest.x,
            z: dest.z
          },
          null,
          { avoidFurnitureDest: true }
        );
        pet.stateTimer = randRange(1.2, 1.7);
        reactedCount++;
        continue;
      }

      const isNibblingTreat = tool === 'treat' && treatDesire?.level === 'nibbling';
      const moveState =
        tool === 'treat'
          ? isNibblingTreat
            ? 'walk'
            : 'chaseToy'
          : pet.species === 'cat' || pet.species === 'dog'
            ? 'gallop'
            : 'chaseToy';
      pet.actionLabel =
        tool === 'laser'
          ? 'Jagt den Lichtpunkt'
          : tool === 'ribbon'
            ? 'Jagt das rote Band'
            : tool === 'ball'
              ? 'Rennt dem Ball hinterher'
              : isNibblingTreat
                ? 'Schlendert gemütlich zum Leckerli'
                : 'Flitzt zum Leckerli!';
      pet.reason =
        tool === 'treat'
          ? isNibblingTreat
            ? treatDesire.reason
            : 'Hat ein leckeres Knusper-Leckerli entdeckt'
          : 'Kann dem Spielzeug nicht widerstehen';

      const arriveAction =
        tool === 'treat' && targetTreatId
          ? { type: 'eatTreat', treatId: targetTreatId }
          : {
              type: 'toy',
              tool,
              x: pos.x,
              z: pos.z,
              room: toyRoom
            };
      this._sendPetTo(pet, toyRoom, dest.x, dest.z, moveState, arriveAction, {
        avoidFurnitureDest: tool !== 'treat',
        preserveStuckTracker: isActivelyChasingContinuousToy
      });
      const isCrossFloorLure = toyRoom !== pet.room && (toyRoom === 'loft' || pet.room === 'loft');
      pet.stateTimer =
        tool === 'treat'
          ? isCrossFloorLure
            ? 18.0
            : isNibblingTreat
              ? 8.5
              : 6.0
          : isCrossFloorLure
            ? 16.0
            : 3.2;

      if (isNibblingTreat) {
        this._setThought(pet, '🍤', '„Ein allerletztes geht noch…“', 3.2);
      } else if (pet.thought.until < this.time + 0.5) {
        const icon = tool === 'laser' ? '🔴' : tool === 'ribbon' ? '🎀' : tool === 'ball' ? '🎾' : '🍤';
        const text =
          tool === 'treat'
            ? 'Leckerli!!'
            : tool === 'laser'
              ? 'Ich krieg den Punkt!'
              : tool === 'ball'
                ? 'Hüpfball!'
                : 'Das rote Band!';
        this._setThought(pet, icon, text, 2.8);
      }

      reactedCount++;
    }
    return reactedCount;
  }

  // ---------------------------------------------------------------------------
  // Emergente Entscheidungs-KI (decidePet)
  // ---------------------------------------------------------------------------
  decidePet(pet) {
    if (!pet) return;
    if (
      this._isRoboVacRider(pet) ||
      pet.state === 'carried' ||
      pet.state === 'petted' ||
      pet.state === 'belly' ||
      pet.state === 'stairs' ||
      pet.state === 'jump' ||
      pet.state === 'groggy' ||
      pet.state === 'wallReach' ||
      pet.state === 'fetchReturn' ||
      pet.state === 'pawWarning' ||
      pet.state === 'thump' ||
      pet.state === 'sheepish' ||
      pet.state === 'angryBark' ||
      pet.carryingBall ||
      Boolean(pet._climbPlan) ||
      Boolean(pet._poseGlide) ||
      (pet.state === 'requestPlayer' && pet.stateTimer > 0)
    ) {
      return;
    }

    const mind = pet.mind;
    const cond = mind.condition;
    const hasSplinter = cond === 'pawSplinter';
    const hasSniffles = cond === 'sniffles';
    const hasTummyAche = cond === 'tummyAche';
    const alert = mind.alertness(this.hour);
    const sleepPressure = mind.getCircadianSleepPressure(this.hour, this.timeMode);
    const isNightWindow = this.timeMode === 'night' || this.hour >= 21.0 || this.hour < 6.0;
    const isDeepNight = this.timeMode === 'night' || this.hour >= 22.5 || this.hour < 5.5;
    const isCatEveningPeak = pet.species === 'cat' && this.hour >= 18.0 && this.hour <= 22.0 && this.timeMode !== 'night';
    const isHamsterNightPeak = pet.species === 'hamster' && isNightWindow;

    // 1. Liegt ein Leckerli herum? (Satte Tiere werden in _findBestTreatFor bereits ausgeschlossen!)
    const reachableTreat = this._findBestTreatFor(pet);
    if (reachableTreat) {
      const treatDesire = mind.evaluateTreatDesire(this.time);
      const isNibbling = treatDesire.level === 'nibbling';
      this._releaseFurniture(pet);
      pet.actionLabel = isNibbling ? 'Schlendert gemütlich zum Leckerli' : 'Schnappt sich ein Leckerli';
      pet.reason = isNibbling ? treatDesire.reason : 'Hat ein duftendes Leckerli entdeckt';
      this._setThought(pet, '🍤', isNibbling ? '„Ein allerletztes geht noch…“' : 'Mmmh, Leckerli!', 3.2);
      this._sendPetTo(pet, reachableTreat.room, reachableTreat.x, reachableTreat.z, isNibbling ? 'walk' : 'chaseToy', {
        type: 'eatTreat',
        treatId: reachableTreat.id
      });
      pet.stateTimer = isNibbling ? 8.5 : 7.0;
      return;
    }

    // 2. Toilettendrang (mind.needsToilet() -> bowel >= 0.68)!
    if (mind.needsToilet()) {
      const canUseDogToilet = pet.species === 'dog' && this.unlockedRooms.has('garden');
      const canUseLitter = pet.species !== 'dog' && this.unlockedRooms.has('kitchen');
      if (!canUseDogToilet && !canUseLitter) {
        mind.bowel = clamp(mind.bowel - 0.25, 0.1, 0.45);
      } else {
        if (pet.carryingBall) {
          this._dropCarriedBall(pet, { reward: false, toPlayBow: false });
        }
        if (pet.carryingItem) {
          this._dropCarriedItem(pet, { reward: false });
        }
        this._releaseFurniture(pet);
        pet.socialTarget = null;
        if (pet.species === 'dog') {
          pet.actionLabel = 'Läuft in die Garten-Ecke';
          pet.reason = 'Muss mal kurz raus an den Gartenzaun';
          this._setThought(pet, '🌿', 'Kurz in den Garten!', 3.8);
          this._sendPetTo(pet, 'garden', DOG_TOILET_POS[0], DOG_TOILET_POS[2], 'walk', {
            type: 'useToilet',
            isLitter: false
          });
        } else if (pet.species === 'cat' && this.litterDirt >= 0.62) {
          // Stark schmutziges Katzenklo: Katze meidet es empört, Hygiene & Laune leiden!
          mind.hygiene = clamp(mind.hygiene - 0.05, 0.10, 1.0);
          mind.happiness = clamp(mind.happiness - 0.06, 0.16, 1.0);
          mind.bowel = clamp(mind.bowel - 0.16, 0.1, 0.9);
          pet.state = 'idle';
          pet.stateTimer = 3.2;
          pet.actionLabel = 'Meidet das schmutzige Katzenklo';
          pet.reason = 'Das Katzenklo ist zu schmutzig – bitte säubern!';
          this._setThought(pet, '😿', 'Das Kistchen müffelt!', 5.0);
          if (this.getMachineLevel('selfCleanLitter') < 2) {
            this.emit('litterStink', { x: LITTER_POS[0], y: LITTER_POS[1] + 0.35, z: LITTER_POS[2] });
          }
          if (pet._soundCooldown <= 0) {
            this.emit('petSound', { petId: pet.id, species: 'cat', kind: 'warn', x: pet.x, y: pet.y, z: pet.z });
            pet._soundCooldown = 7;
          }
          return;
        } else {
          pet.actionLabel = 'Geht zum Katzenklo in der Küche';
          pet.reason = 'Sucht das stille Örtchen in der Küche auf';
          this._setThought(pet, '🫧', 'Kurz aufs stille Örtchen...', 3.8);
          this._sendPetTo(pet, 'kitchen', LITTER_POS[0], LITTER_POS[2] + 0.36, 'walk', {
            type: 'useToilet',
            isLitter: true
          });
        }
        return;
      }
    }

    // 3. Hunger > 0.72 -> ab in die Küche zum Futternapf / Futterspender! (Zwischen 0.60 und 0.72 bleibt Zeit für Spieler-Fürsorge!)
    const autoFeederLvl = this.getMachineLevel('autoFeeder');
    if (this.unlockedRooms.has('kitchen') && mind.hunger > (hasTummyAche ? 0.86 : 0.72)) {
      if (autoFeederLvl >= 1 && this.bowls.food < 0.18) {
        this._refillAutoFeeder(autoFeederLvl, false);
      }
      if (this.bowls.food >= 0.12) {
        this._releaseFurniture(pet);
        const slot = this._getBowlRingSlot(pet, 'food');
        pet.actionLabel = autoFeederLvl >= 1 ? 'Geht zum Futterspender' : 'Geht zum Futternapf';
        pet.reason =
          autoFeederLvl >= 1
            ? 'Hat Appetit und steuert den automatischen Futterspender in der Küche an'
            : 'Hat Appetit und steuert die Futterbar in der Küche an';
        this._setThought(
          pet,
          autoFeederLvl >= 1 ? '🍽️' : '🍲',
          autoFeederLvl >= 1 ? 'Frisch aus dem Spender!' : 'Zeit für einen Snack!',
          4.8
        );
        this._sendPetTo(pet, 'kitchen', slot.x, slot.z, 'walk', { type: 'eatBowl', bowlSlotKey: slot.key });
        return;
      } else if (mind.hasQuirk('foodie') || mind.hunger > 0.68) {
        this._releaseFurniture(pet);
        const slot = this._getBowlRingSlot(pet, 'food');
        pet.actionLabel = 'Läuft traurig zum leeren Napf';
        pet.reason = 'Hat Hunger, aber der Futternapf ist leer';
        this._setThought(pet, '🍽️', 'Der Napf ist leer…', 5.8);
        this._sendPetTo(pet, 'kitchen', slot.x, slot.z, 'walk', {
          type: 'emptyBowlDrama',
          bowlKind: 'food',
          bowlSlotKey: slot.key
        });
        if (pet._soundCooldown <= 0) {
          this.emit('petSneeze', { pet, x: pet.x, y: pet.y, z: pet.z, kind: 'sadWhimper' });
          this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'beg', x: pet.x, y: pet.y, z: pet.z });
          pet._soundCooldown = 9;
        }
        return;
      }
    }

    // 4. Durst > 0.72 -> ab in die Küche zum Wassernapf / Trinkbrunnen! (Zwischen 0.60 und 0.72 klares Signal & Spieler-Fenster!)
    if (this.unlockedRooms.has('kitchen') && mind.thirst > 0.72) {
      if (autoFeederLvl >= 1 && this.bowls.water < 0.18) {
        this._refillAutoFeeder(autoFeederLvl, false);
      }
      if (this.bowls.water >= 0.12) {
        this._releaseFurniture(pet);
        const slot = this._getBowlRingSlot(pet, 'water');
        pet.actionLabel = autoFeederLvl >= 1 ? 'Geht zum Trinkbrunnen' : 'Geht zum Wassernapf';
        pet.reason =
          autoFeederLvl >= 1
            ? 'Hat Durst und holt sich sprudelndes Wasser am Trinkbrunnen'
            : 'Hat Durst und holt sich frisches Wasser in der Küche';
        this._setThought(
          pet,
          autoFeederLvl >= 1 ? '⛲' : '💧',
          autoFeederLvl >= 1 ? 'Sprudelndes Brunnenwasser!' : 'Erst mal was trinken!',
          4.8
        );
        this._sendPetTo(pet, 'kitchen', slot.x, slot.z, 'walk', { type: 'drinkBowl', bowlSlotKey: slot.key });
        return;
      } else if (mind.thirst > 0.68) {
        this._releaseFurniture(pet);
        const slot = this._getBowlRingSlot(pet, 'water');
        pet.actionLabel = 'Schaut traurig in den leeren Wassernapf';
        pet.reason = 'Hat Durst, aber der Wassernapf ist leer';
        this._setThought(pet, '🍽️', 'Der Napf ist leer…', 5.8);
        this._sendPetTo(pet, 'kitchen', slot.x, slot.z, 'walk', {
          type: 'emptyBowlDrama',
          bowlKind: 'water',
          bowlSlotKey: slot.key
        });
        if (pet._soundCooldown <= 0) {
          this.emit('petSneeze', { pet, x: pet.x, y: pet.y, z: pet.z, kind: 'sadWhimper' });
          this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'beg', x: pet.x, y: pet.y, z: pet.z });
          pet._soundCooldown = 9;
        }
        return;
      }
    }

    // 5. Regen-Schutz: Tiere draußen im Garten flitzen ins warme, trockene Haus!
    // (Im Winter ist Niederschlag = Schneefall -> Hunde & Kaninchen dürfen weiter draußen im Tiefschnee toben!)
    if (this._isRainBlockingPet(pet) && pet.room === 'garden') {
      this._sendPetToRainShelter(pet);
      return;
    }

    // 5a. Schnupfen-Drang ins Warme (Sofa, Körbchen, Dachboden-Tipi)!
    if (hasSniffles && pet.room === 'garden') {
      this._sendPetToWarmIndoorSpot(pet);
      return;
    }

    // 5a2. Bauchgrummeln oder Trägheit (`isLethargic`): schläft & ruht spürbar häufiger!
    if ((hasTummyAche || mind.isLethargic) && mind.energy < 0.72 && Math.random() < (mind.isLethargic ? 0.58 : 0.55)) {
      this._startSleepDecision(pet, { isDeepSleep: false });
      return;
    }

    // 5b. Natürliche Nacht-/Tag-Schlaf-Disziplin über die KI (Chronotyp + Tierart!)
    const isDayActive = pet.species === 'dog' || pet.species === 'bird';
    const inAwakeGrace = this.time < (pet._awakeGraceUntil || 0);
    const dayAnimalNightSleep = isDayActive && !inAwakeGrace && (isNightWindow || alert < 0.28) && sleepPressure >= 0.65;
    const catDeepNightSleep =
      pet.species === 'cat' &&
      !mind.hasQuirk('nightOwl') &&
      !inAwakeGrace &&
      isDeepNight &&
      (mind.energy < 0.85 || Math.random() < 0.82);
    const hamsterDaySleep =
      pet.species === 'hamster' &&
      !inAwakeGrace &&
      sleepPressure >= 0.58 &&
      (mind.energy < 0.88 || Math.random() < 0.78);
    const rabbitDeepNightSleep =
      pet.species === 'rabbit' &&
      !inAwakeGrace &&
      isDeepNight &&
      mind.energy < 0.72 &&
      Math.random() < 0.6;

    if (
      mind.energy < 0.25 ||
      (mind.energy < 0.40 && alert < 0.36) ||
      dayAnimalNightSleep ||
      catDeepNightSleep ||
      hamsterDaySleep ||
      rabbitDeepNightSleep
    ) {
      this._startSleepDecision(pet, {
        isDeepSleep: dayAnimalNightSleep || catDeepNightSleep || hamsterDaySleep || rabbitDeepNightSleep
      });
      return;
    }

    // 6. Nach dem Fressen/Spielen oder erst bei wirklich zerzaustem Fell (< 0.26) -> Sich putzen (gibt Spieler viel Raum fürs Bürsten!)
    if (mind.hygiene < 0.26 || (pet._postActivityGroom && mind.hygiene >= 0.42 && Math.random() < 0.22)) {
      pet._postActivityGroom = false;
      this._startGroom(pet, mind.hygiene < 0.26 ? 'Möchte sein Fell wieder schön sauber putzen' : 'Putzt sich kurz genüsslich nach der Aktivität');
      return;
    }

    // 6b. Echte Rückzugs-KI (vor sozialem Spiel & normalem Herumwandern!)
    const nearbyPets = this._countNearbyAwakePets(pet, 2.8);
    const retreatEval = mind.evaluateRetreatNeed(nearbyPets, this.hour, this.timeMode, {
      afterPawWarning: this.time < (pet._recentPawWarningUntil || 0),
      afterThump: this.time < (pet._recentThumpUntil || 0)
    });
    if (retreatEval.wantsRetreat && this.time >= (pet._retreatCooldownUntil || 0)) {
      if (this._startRetreatDecision(pet, retreatEval)) {
        return;
      }
    }

    // 7. Utility-Scoring aller emergenten Aktivitäten + Raumwechsel-Neugier & Obergeschoss-Anziehung!
    const candidates = [];
    const isStorm = this.weather === 'storm';
    const isWetWeather = this.weather === 'rain' || isStorm;
    const stormPersona = isStorm ? mind.getStormPersonality() : null;
    const stormTimid = Boolean(stormPersona?.isTimid) && this.time >= (pet._stormComfortedUntil || 0);
    const stormBold = Boolean(stormPersona?.isBold);
    const isSummerHeat = this.season === 'summer' && this.weather === 'sunny' && this.hour >= 10.5 && this.hour <= 17.5;
    const isWinterCat = this.season === 'winter' && pet.species === 'cat';
    const roomBoredomBonus = pet.roomStayTimer > 40 ? 0.72 : pet.roomStayTimer > 18 ? 0.44 : 0;
    const sameRoomPenalty = pet.roomStayTimer > 40 ? -0.48 : pet.roomStayTimer > 18 ? -0.24 : 0;
    const loftUnlocked = this.unlockedRooms.has('loft');
    const bedroomUnlocked = this.unlockedRooms.has('bedroom');
    const atelierUnlocked = this.unlockedRooms.has('atelier');
    const secondFloorUnlocked = bedroomUnlocked || atelierUnlocked;
    const anyPetInLoft = loftUnlocked && this._countPetsInRoom('loft', null) > 0;
    const anyPetInSecondFloor =
      secondFloorUnlocked &&
      (this._countPetsInRoom('bedroom', null) + this._countPetsInRoom('atelier', null) > 0);
    const loftAbsenceSec = Math.max(0, this.time - (this._lastLoftVisitAt ?? -60));
    const secondFloorAbsenceSec = Math.max(0, this.time - (this._lastSecondFloorVisitAt ?? -60));
    const loftFreshnessPull =
      loftUnlocked && pet.room !== 'loft'
        ? (!anyPetInLoft
            ? clamp(0.45 + Math.min(0.65, loftAbsenceSec * 0.028), 0.45, 1.10)
            : 0.24)
        : 0;
    const secondFloorFreshnessPull =
      secondFloorUnlocked && pet.room !== 'bedroom' && pet.room !== 'atelier'
        ? (!anyPetInSecondFloor
            ? clamp(0.54 + Math.min(0.72, secondFloorAbsenceSec * 0.032), 0.54, 1.24)
            : 0.30)
        : 0;
    const roomShift = (targetRoom) => {
      if (targetRoom === pet.room) return 0.04 + sameRoomPenalty;
      const upperPull =
        targetRoom === 'loft'
          ? 0.26 + loftFreshnessPull * 0.55
          : targetRoom === 'bedroom' || targetRoom === 'atelier'
            ? 0.34 + secondFloorFreshnessPull * 0.62
            : 0;
      return roomBoredomBonus + upperPull + (mind.hasQuirk('explorer') ? 0.16 : 0);
    };

    // 7-0. Aktiv Spieler-Interaktion einfordern (`requestPlayer`)!
    const activeOrPendingRequests = this.pets.filter(
      (p) => p.id !== pet.id && (Boolean(p.playerRequest) || p._activeAction?.type === 'startPlayerRequest')
    ).length;
    if (
      pet._playerRequestCooldown <= 0 &&
      (!pet._nextRequestAt || this.time >= pet._nextRequestAt) &&
      activeOrPendingRequests <= 1 &&
      !pet.playerRequest
    ) {
      const req = this._choosePlayerRequest(pet);
      if (req) {
        let reqScore = 1.02 + randRange(-0.08, 0.22);
        if (mind.affection > 0.55) reqScore += 0.36;
        if (mind.play > 0.58) reqScore += 0.32;
        if (mind.hunger > 0.45) reqScore += 0.30;
        if (mind.hygiene < 0.76) reqScore += 0.32;
        if (this.bowls.food < 0.35) reqScore += 0.38;
        if (mind.hasQuirk('treasureDigger') && req.kind === 'gift') reqScore += 0.34;
        candidates.push({ type: 'requestPlayer', request: req, score: reqScore });
      }
    }

    // 7a. Zoomies / Galopp! (Bei Pfoten-Splitter, Schnupfen, Bauchgrummeln oder Trägheit lieber ruhige Plätze!)
    if (!hasSplinter && !hasSniffles && !hasTummyAche && !mind.isLethargic && mind.energy > 0.46 && mind.play > 0.40 && this.time > pet.zoomieUntil + 16) {
      const score =
        0.24 +
        mind.interest('zoomies', this.time) * 0.78 +
        (mind.hasQuirk('zoomieFan') ? 0.22 : 0) +
        (mind.play - 0.42) * 0.52 +
        (mind.energy - 0.45) * 0.32 +
        (alert - 0.5) * 0.18 +
        roomBoredomBonus * 0.45 +
        randRange(-0.1, 0.26);
      candidates.push({ type: 'zoomies', score });
    }

    // 7a2. Autonomes Ball-Spielen (`selfBallPlay`) – Katzen & Hunde lieben das!
    if (!hasSplinter && !hasTummyAche && (pet.species === 'cat' || pet.species === 'dog') && mind.energy > 0.32 && mind.play > 0.30) {
      const score =
        0.52 +
        mind.interest('ball', this.time) * 0.66 +
        mind.play * 0.34 +
        (pet.species === 'dog' ? 0.24 : 0.18) +
        (mind.hasQuirk('zoomieFan') ? 0.14 : 0) +
        sameRoomPenalty * 0.35 +
        randRange(-0.1, 0.26);
      candidates.push({ type: 'selfBallPlay', score });
    }

    // 7a3. Sonnenstaub-/Fliegen-Jagd (`chaseSpeck`) – Katze, Vogel oder Kaninchen!
    if ((pet.species === 'cat' || pet.species === 'bird' || pet.species === 'rabbit') && mind.energy > 0.30) {
      const score =
        0.60 +
        mind.interest('butterfly', this.time) * 0.58 +
        mind.play * 0.32 +
        mind.traits.curiosity * 0.14 +
        sameRoomPenalty * 0.35 +
        randRange(-0.08, 0.28);
      candidates.push({ type: 'chaseSpeck', score });
    }

    // 7a4. Treteln / Milchtritt (`knead`) – Katze auf Teppich, Kissen oder blauer Couch!
    if (pet.species === 'cat') {
      const softSpots = [];
      for (const furn of this.furniture) {
        if (
          (furn.itemId === 'livingRug' || furn.itemId === 'cozyRug' || furn.itemId === 'sunRug') &&
          this.unlockedRooms.has(furn.room)
        ) {
          softSpots.push({
            kind: 'rug',
            room: furn.room,
            x: furn.x + randRange(-0.55, 0.55),
            z: furn.z + randRange(-0.40, 0.40),
            label: furn.itemId === 'livingRug' ? 'dem Wohnzimmer-Teppich' : 'dem Kuschelteppich'
          });
        }
      }
      const freeCouchSeats = this.getAllSurfaceNodes().filter((s) => {
        if (!isCouchSeatNode(s)) return false;
        const occ = this._elevatedOccupants.get(s.id);
        return !occ || occ === pet.id;
      });
      const couchSpot = pickRandom(freeCouchSeats);
      if (couchSpot) {
        softSpots.push({
          kind: 'couch',
          room: couchSpot.room,
          x: couchSpot.approachX,
          z: couchSpot.approachZ,
          spot: couchSpot,
          label: 'der blauen Couch'
        });
      }
      for (const furn of this.furniture) {
        if (
          (furn.itemId === 'plushBed' || furn.itemId === 'royalPillow') &&
          this.unlockedRooms.has(furn.room) &&
          (!furn.occupant || furn.occupant === pet.id)
        ) {
          softSpots.push({
            kind: 'pillow',
            room: furn.room,
            x: furn.x,
            z: furn.z,
            furn,
            label: furn.itemId === 'royalPillow' ? 'dem Sternenkissen' : 'dem Kuschelkorb'
          });
        }
      }
      const chosenSoft = pickRandom(softSpots);
      if (chosenSoft) {
        const kneadSatiation =
          typeof mind.recent.knead === 'number' ? Math.max(0, 1 - (this.time - mind.recent.knead) / 55) * 0.55 : 0;
        const score =
          0.44 +
          mind.interest('cushion', this.time) * 0.62 +
          mind.happiness * 0.22 +
          (1 - mind.energy) * 0.24 +
          (isWinterCat && chosenSoft.room !== 'garden' ? 0.32 : 0) +
          roomShift(chosenSoft.room) -
          kneadSatiation +
          randRange(-0.08, 0.26);
        candidates.push({ type: 'knead', softSpot: chosenSoft, score });
      }
    }

    // 7a5. Schwanz-Fangen (`tailChase`) – verspielter Hund oder Katze!
    if (!hasSplinter && !hasTummyAche && (pet.species === 'dog' || pet.species === 'cat') && mind.energy > 0.34 && mind.play > 0.34) {
      const score =
        0.56 +
        mind.play * 0.56 +
        mind.traits.playfulness * 0.14 +
        (pet.species === 'dog' ? 0.24 : 0.18) +
        (mind.hasQuirk('zoomieFan') ? 0.14 : 0) +
        sameRoomPenalty * 0.35 +
        randRange(-0.08, 0.28);
      candidates.push({ type: 'tailChase', score });
    }

    // 7a5b. Hunde-Signature-Verhalten: Schnüffel-Spur (`sniffTrail`) & braves „Sitz!“ (`sitWait`)!
    if (pet.species === 'dog') {
      if (mind.energy > 0.28) {
        const sniffSatiation =
          typeof mind.recent.sniff === 'number' ? Math.max(0, 1 - (this.time - mind.recent.sniff) / 45) * 0.88 : 0;
        const sniffScore =
          1.42 +
          mind.traits.curiosity * 0.18 +
          (pet.room === 'garden' ? 0.38 : 0.22) -
          sniffSatiation +
          randRange(-0.10, 0.26);
        candidates.push({ type: 'sniffTrail', score: sniffScore });
      }
      const inPlayerArea = pet.room === (this._lastPlayerRoom || 'living') || pet.room === 'living';
      if (inPlayerArea && mind.happiness >= 0.52) {
        const sitSatiation =
          typeof mind.recent.sitWait === 'number' ? Math.max(0, 1 - (this.time - mind.recent.sitWait) / 48) * 0.92 : 0;
        const sitScore =
          1.36 +
          mind.happiness * 0.30 +
          mind.affection * 0.32 -
          sitSatiation +
          randRange(-0.10, 0.26);
        candidates.push({ type: 'sitWait', score: sitScore });
      }
    }

    // 7a6. Kaninchen-Skills: Männchenmachen (`standUp`) & fröhliche Binky-Luftsprünge (`binky`)!
    if (pet.species === 'rabbit') {
      const standUpScore =
        0.58 +
        mind.traits.curiosity * 0.16 +
        Math.max(0, mind.traits.caution) * 0.12 +
        randRange(-0.08, 0.28);
      candidates.push({ type: 'standUp', score: standUpScore });

      if (!hasSplinter && !hasTummyAche && mind.happiness >= 0.60 && mind.energy >= 0.42 && (pet.room === 'garden' || pet.room === 'living')) {
        const binkyScore =
          0.66 +
          mind.happiness * 0.42 +
          mind.play * 0.36 +
          (pet.room === 'garden' ? 0.26 : 0.12) +
          randRange(-0.08, 0.28);
        candidates.push({ type: 'binky', score: binkyScore });
      }
    }

    // 7a7. Singvogel-Skill: Fröhliches Singen (`sing`) mit aufsteigenden Musiknoten!
    if (pet.species === 'bird' && !isNightWindow && mind.energy >= 0.35) {
      const singScore =
        0.68 +
        mind.happiness * 0.45 +
        (pet.elevatedSpot ? 0.38 : 0.08) +
        (this.hour >= 6 && this.hour <= 12 ? 0.24 : 0) +
        (mind.hasQuirk('earlyBird') ? 0.16 : 0) +
        randRange(-0.08, 0.26);
      candidates.push({ type: 'sing', score: singScore });
    }

    // 7b. Erhöhte Kletter- & Aussichtsplätze (Blaue Couch, Wandregale, Bücherregal, Fensterbank, Kratzbaum, Treppe, Apfelbaum, Schaukel-Ast)
    const elevatedSpots = this.getElevatedSpotsForPet(pet);
    const elevatedFurnUids = new Set();
    for (const spot of elevatedSpots) {
      if (spot.furnUid) elevatedFurnUids.add(spot.furnUid);
      if (spot.id === 'tree_branch' && (isWetWeather || isNightWindow)) continue;
      if (pet.elevatedSpot?.id === spot.id) continue;
      let score = mind.interest(spot.topic, this.time) * 0.85 + roomShift(spot.room);

      if (isCouchSeatNode(spot)) {
        const speciesCouchBoost =
          pet.species === 'dog'
            ? 0.34
            : pet.species === 'rabbit'
              ? 0.30
              : pet.species === 'cat'
                ? 0.28
                : 0.14;
        score +=
          speciesCouchBoost +
          (1 - mind.energy) * 0.3 +
          (isDeepNight ? 0.42 : 0) +
          (isWinterCat ? 0.46 : 0) +
          (hasSniffles ? 1.15 : hasSplinter || hasTummyAche ? 0.62 : 0);
        // Natürliches Hin- und Herlaufen über die Sofakissen, wenn das Tier schon auf der Couch sitzt!
        if (pet.elevatedSpot && isCouchSeatNode(pet.elevatedSpot)) {
          score += 0.34;
        }
      } else if (isCouchBackNode(spot) || isCouchArmNode(spot)) {
        score += (pet.species === 'cat' ? 0.28 : 0.22) + Math.max(0, mind.traits.curiosity) * 0.08;
      }
      if (spot.id === 'window') {
        score +=
          (stormBold ? 0.96 : isWetWeather ? 0.48 : this.hour >= 7 && this.hour <= 19 ? 0.32 : 0.12) +
          mind.traits.curiosity * 0.08;
      }
      if (spot.id === 'shelf_low' || spot.id === 'shelf_mid') {
        score += (pet.species === 'cat' ? 0.36 : 0.28) + (isCatEveningPeak ? 0.18 : 0);
      }
      if (isBookshelfTopNode(spot)) {
        score += (pet.species === 'cat' ? 0.34 : 0.32) + Math.max(0, mind.traits.curiosity) * 0.12;
      }
      if (spot.itemId === 'loftCushions') {
        score += 0.34 + (1 - mind.energy) * 0.38 + mind.solitude * 0.24 + (isDeepNight ? 0.32 : 0);
      }
      if (isKitchenCounterNode(spot) && pet.species === 'cat') {
        const isAlertAndFed = mind.energy >= 0.38 && mind.hunger < 0.66;
        const counterCuriosity = Math.max(0, mind.traits.curiosity) * 0.28;
        const counterPlay = mind.play * 0.24;
        const counterMannersPull = (1 - (mind.manners ?? 0.5)) * 0.28;
        const glassLure =
          spot.id === 'kitchen_counter_glass' && !this._hasKnockedGlassAt('kitchen') && (mind.manners ?? 0.5) < 0.85
            ? 0.32
            : 0;
        score +=
          (isAlertAndFed ? 0.64 : 0.22) +
          counterCuriosity +
          counterPlay +
          counterMannersPull +
          glassLure +
          (isCatEveningPeak ? 0.18 : 0) +
          (pet.room === 'kitchen' ? (isAlertAndFed ? 0.52 : 0.18) : isAlertAndFed ? 0.18 : 0);
        // Süßer Zwischensprung vom Kräutertisch direkt hoch auf die Küchenzeile!
        if (pet.elevatedSpot && isKitchenHerbTableNode(pet.elevatedSpot)) {
          score += 0.58;
        }
        // Natürliches Weiterstolzieren über die Küchenzeile, wenn die Katze schon oben ist!
        if (pet.elevatedSpot && isKitchenCounterNode(pet.elevatedSpot)) {
          score += 0.38 + (spot.id === 'kitchen_counter_glass' && !this._hasKnockedGlassAt('kitchen') ? 0.22 : 0);
        }
      }
      if (isKitchenHerbTableNode(spot) && pet.species === 'cat') {
        const isAlertAndFed = mind.energy >= 0.38 && mind.hunger < 0.66;
        score +=
          (isAlertAndFed ? 0.58 : 0.18) +
          Math.max(0, mind.traits.curiosity) * 0.26 +
          mind.play * 0.22 +
          (isCatEveningPeak ? 0.14 : 0) +
          (pet.room === 'kitchen' ? (isAlertAndFed ? 0.48 : 0.14) : isAlertAndFed ? 0.14 : 0);
      }
      if (spot.id === 'bedroom_bed') {
        const bedRepeatPenalty = pet._lastSecondFloorAttractionId === 'bedroom_bed' ? -0.55 : 0;
        score +=
          0.74 +
          (1 - mind.energy) * 0.85 +
          mind.affection * 0.32 +
          mind.solitude * 0.28 +
          (isNightWindow || this.hour >= 18.5 ? 0.42 : 0.14) +
          (isWinterCat ? 0.36 : 0) +
          (stormTimid ? 0.85 : 0) +
          (hasSniffles ? 0.95 : hasSplinter || hasTummyAche ? 0.55 : 0) +
          (pet.room === 'bedroom' ? 0.38 : secondFloorFreshnessPull * 0.68) +
          bedRepeatPenalty;
      }
      if (spot.id === 'atelier_skywalk') {
        const skyRepeatPenalty = pet._lastSecondFloorAttractionId === 'atelier_skywalk' ? -0.55 : 0;
        score +=
          0.86 +
          Math.max(0, mind.traits.curiosity) * 0.32 +
          mind.play * 0.24 +
          (pet.species === 'cat' ? 0.28 : 0.24) +
          (isCatEveningPeak ? 0.22 : 0) +
          (pet.room === 'atelier' ? 0.42 : secondFloorFreshnessPull * 0.72) +
          skyRepeatPenalty;
      }
      if (spot.isStairPerch) {
        // Neugieriges Treppenstufen-Erkunden (besonders charmant solange der Dachboden noch gesperrt ist!)
        score += (this.unlockedRooms.has('loft') ? 0.18 : 0.38) + Math.max(0, mind.traits.curiosity) * 0.14;
      }
      if (spot.id === 'tree_branch' && pet.species === 'bird') {
        score += 0.52 + (this.weather === 'sunny' ? 0.2 : 0);
      }
      if (spot.itemId === 'birdPerch' && pet.species === 'bird') score += 0.48;
      if (spot.itemId === 'scratchTower') {
        const comfortBonus = (spot.comfort || 0.85) * 0.42;
        const tiredBonus = (1 - mind.energy) * 0.45 + (isNightWindow ? 0.25 : 0);
        const loftPull = spot.room === 'loft' && pet.room !== 'loft' ? loftFreshnessPull * 0.45 : 0;
        score +=
          (spot.tier === 'top' ? 0.86 : 0.74) +
          comfortBonus +
          tiredBonus +
          loftPull +
          (pet.species === 'cat' ? 0.28 : 0.20) +
          (isCatEveningPeak ? 0.18 : 0);
      }
      if (spot.itemId === 'cardboardBox') {
        if (mind.hasQuirk('boxKing') || isHamsterNightPeak) score += 0.22;
        if (stormTimid) score += 0.92;
      }

      // Kletter-Ketten-Bonus! Wenn ein Tier schon erhöht sitzt, liebt es den direkten Übergang über den NavGraph!
      if (pet.elevatedSpot && this.canChainClimb(pet, pet.elevatedSpot, spot)) {
        score += pet.species === 'cat' ? 0.52 : 0.30;
      }
      score += randRange(-0.12, 0.22);
      candidates.push({ type: 'jumpSpot', spot, score });
    }

    // 7c. Krallen wetzen (`scratch`) am Kratzbaum (oder selten am Teppich)
    if (pet.species === 'cat') {
      const scratchTowers = this.furniture.filter(
        (f) => f.itemId === 'scratchTower' && this.unlockedRooms.has(f.room) && (!f.occupant || f.occupant === pet.id)
      );
      if (scratchTowers.length > 0) {
        const tower = pickRandom(scratchTowers);
        const score =
          mind.interest('scratch', this.time) * 1.15 +
          0.54 +
          (isCatEveningPeak ? 0.18 : 0) +
          roomShift(tower.room) +
          randRange(-0.08, 0.24);
        candidates.push({ type: 'scratch', furn: tower, room: tower.room, x: tower.x, z: tower.z + 0.62, score });
      } else if (Math.random() < 0.35) {
        candidates.push({
          type: 'scratch',
          furn: null,
          room: 'living',
          x: LIVING_RUG_POS.x + randRange(-0.6, 0.6),
          z: LIVING_RUG_POS.z + randRange(-0.4, 0.4),
          score: mind.interest('scratch', this.time) * 0.72 + 0.14 + roomShift('living') + randRange(-0.1, 0.16)
        });
      }
    }

    // 7d. An Gegenständen reiben (`rub`) – Karton, Couch-Ecke oder Kratzbaum!
    if (pet.species === 'cat' || pet.mind.hasQuirk('cuddleBug')) {
      const rubTargets = [];
      for (const f of this.furniture) {
        if (!this.unlockedRooms.has(f.room)) continue;
        if (f.itemId === 'plushCouch') {
          const r = Number.isFinite(f.rot) ? f.rot : 0;
          const rx = f.x + 1.45 * Math.cos(r) + 0.72 * Math.sin(r);
          const rz = f.z - 1.45 * Math.sin(r) + 0.72 * Math.cos(r);
          const clampedRub = this.clampToRoom(f.room, rx, rz, 0.32);
          rubTargets.push({
            label: 'der blauen Couch',
            room: f.room,
            x: clampedRub.x,
            z: clampedRub.z
          });
        } else if (f.itemId === 'cardboardBox' || f.itemId === 'scratchTower') {
          rubTargets.push({
            label: f.itemId === 'cardboardBox' ? 'dem Pappkarton' : 'dem Kratzbaum',
            room: f.room,
            x: f.x + 0.68,
            z: f.z + 0.48
          });
        }
      }
      const rt = pickRandom(rubTargets);
      if (rt) {
        const score =
          0.50 +
          mind.interest('rub', this.time) * 0.84 +
          mind.happiness * 0.28 +
          roomShift(rt.room) +
          randRange(-0.1, 0.26);
        candidates.push({ type: 'rub', target: rt, score });
      }
    }

    // 7e. Sich putzen (`groom`) als reguläre Wahl bei moderater Hygiene
    if (mind.hygiene < 0.86) {
      const score =
        mind.interest('groom', this.time) * 0.75 +
        (1 - mind.hygiene) * 0.95 +
        sameRoomPenalty * 0.5 +
        randRange(-0.1, 0.2);
      candidates.push({ type: 'groom', score });
    }

    // 7e-arch. Wellness-Bürstenbogen („Flausch-Spa“) im Wohnzimmer (emergent über Utility-AI!)
    const archLvl = this.getMachineLevel('groomingArch');
    if (
      archLvl >= 1 &&
      !hasSplinter &&
      !hasSniffles &&
      pet.species !== 'bird' &&
      (pet.room === 'living' || mind.hygiene < 0.55) &&
      mind.hygiene < (archLvl >= 3 ? 0.94 : 0.84) &&
      !this.pets.some((p) => p.id !== pet.id && p._activeAction?.type === 'useGroomingArch')
    ) {
      const needBonus = mind.hygiene < 0.55 ? 0.95 : 0.32;
      const score =
        needBonus +
        (1 - mind.hygiene) * 1.05 +
        (archLvl - 1) * 0.14 +
        roomShift('living') +
        randRange(-0.08, 0.22);
      candidates.push({ type: 'groomingArch', score });
    }

    // 7f. Normale Möbel-Interaktionen (Kissen, Tunnel, Laufrad, Schaukel-Ast, Katzenminze, Sonnenliege...)
    for (const furn of this.furniture) {
      if (!this.unlockedRooms.has(furn.room)) continue;
      if (furn.occupant && furn.occupant !== pet.id) continue;
      if (elevatedFurnUids.has(furn.uid)) continue;
      const item = SHOP_ITEM_MAP.get(furn.itemId);
      if (!item) continue;

      let score = mind.interest(item.topic, this.time) * 0.85 + roomShift(furn.room);

      if (furn.itemId === 'hamsterWheel' && pet.species === 'hamster') score += isHamsterNightPeak ? 0.95 : 0.55;
      if (furn.itemId === 'hamsterWheel' && pet.species !== 'hamster') score -= 0.7;
      if (furn.itemId === 'cardboardBox' && pet.species === 'hamster' && isHamsterNightPeak) score += 0.42;
      if (furn.itemId === 'birdPerch' && pet.species === 'bird') score += 0.45;
      if (furn.itemId === 'birdPerch' && pet.species !== 'bird') score -= 0.65;
      if (furn.itemId === 'cardboardBox' && stormTimid) score += 0.92;
      if (SLEEP_FURNITURE_IDS.has(furn.itemId)) {
        score += (1 - mind.energy) * 0.55;
        if (furn.itemId === 'gardenSwing' && (isWetWeather || isNightWindow || this.season === 'winter' || hasSniffles)) score -= 0.9;
        else if (stormTimid && furn.room !== 'garden') score += 0.80;
        else if (hasSniffles && furn.room !== 'garden') score += 1.25;
        else if ((hasSplinter || hasTummyAche) && furn.room !== 'garden') score += 0.68;
        else if (isDeepNight && pet.species !== 'hamster') score += 0.48;
        else if (isWinterCat && furn.room !== 'garden') score += 0.48;
        else if (isWetWeather && furn.room !== 'garden') score += 0.25;
      }

      score += randRange(-0.14, 0.16);
      candidates.push({ type: 'furniture', furn, item, score });
    }

    // 7g. Aquarium-TV schauen
    if (this.tvOn) {
      const score =
        mind.interest('tv', this.time) * 0.82 +
        (hasSplinter || hasTummyAche ? 0.35 : 0) +
        roomShift('living') +
        randRange(-0.14, 0.18);
      candidates.push({ type: 'watchTv', score });
    }

    // 7h. Schatz buddeln im Garten (deutlich höhere Priorität für Hunde & Kaninchen!)
    const maxTreasures = this.gardenUpgraded ? 6 : 4;
    if (this.unlockedRooms.has('garden') && !hasSplinter && !hasSniffles && !hasTummyAche && this.treasures.length < maxTreasures && pet.species !== 'bird' && !this._isRainBlockingPet(pet)) {
      const speciesDigBoost = pet.species === 'dog' ? 0.36 : pet.species === 'rabbit' ? 0.28 : 0;
      const score =
        mind.interest('dig', this.time) * 0.78 +
        speciesDigBoost +
        roomShift('garden') -
        (isNightWindow && pet.species !== 'hamster' ? 0.35 : 0) -
        (isWinterCat ? 0.65 : 0) +
        randRange(-0.14, 0.18);
      candidates.push({ type: 'dig', score });
    }

    // 7i. Schmetterlinge jagen im Garten (inkl. Schleichen -> Galopp bei Katzen! Im Winter ruhen Schmetterlinge)
    if (this.unlockedRooms.has('garden') && !hasSplinter && !hasSniffles && !hasTummyAche && this.season !== 'winter' && this.hour >= 6 && this.hour <= 20.5 && !isWetWeather && this.butterflies.length > 0) {
      const score =
        mind.interest('butterfly', this.time) * 0.78 +
        (mind.play - 0.4) * 0.28 +
        roomShift('garden') +
        randRange(-0.14, 0.2);
      candidates.push({ type: 'butterfly', score });
    }

    // 7j. Soziale Interaktion (Nasengruß, Gegenseitiges Putzen, Spielverbeugung/Fangspiel/Unterwerfen, Kuscheln, Grenzen!)
    if (pet.socialCooldown <= 0 && mind.solitude < 0.62 && this.pets.length > 1) {
      const partner = this._pickSocialPartner(pet);
      if (partner) {
        const friendship = mind.getFriendship(partner.id);
        const score =
          0.28 +
          mind.interest('company', this.time) * 0.92 +
          mind.affection * 0.48 +
          friendship * 0.28 +
          roomShift(partner.room) +
          (partner.room === pet.room ? 0.16 : 0.18) -
          mind.solitude * 0.36 +
          randRange(-0.08, 0.26);
        candidates.push({ type: 'social', partner, score });
      }
    }

    // 7j-nb. Nachbarschafts-Neugier: Kinder am Gartenzaun & Opa Emil am Briefkasten (emergent über Utility-AI!)
    if (this.neighborhood && !isWetWeather) {
      const nb = this.neighborhood.getState();

      // Wachhund (`guardWatch`): Wenn Nachbarschafts-Kinder, Opa Emil oder Spaziergänger aktiv sind, meldet der Hund begeistert Besuch!
      const hasImportantVisitor = nb.fenceVisitors.length > 0 || nb.mailman.active;
      const hasStreetWalker =
        (Array.isArray(nb.walkers) && nb.walkers.length > 0) ||
        (Array.isArray(nb.strollers) && nb.strollers.length > 0);
      if (
        pet.species === 'dog' &&
        (hasImportantVisitor || hasStreetWalker) &&
        (pet._neighborhoodReactCooldown || 0) <= 0 &&
        mind.energy > 0.26
      ) {
        const baseGuard = hasImportantVisitor
          ? pet.room === 'garden'
            ? 2.25
            : pet.room === 'living'
              ? 1.85
              : 1.65
          : pet.room === 'garden'
            ? 1.55
            : 1.25;
        const guardScore =
          baseGuard +
          mind.interest('company', this.time) * 0.32 +
          mind.traits.curiosity * 0.14 +
          randRange(-0.08, 0.18);
        candidates.push({ type: 'guardWatch', score: guardScore });
      }

      // Opa Emil am Briefkasten -> Hunde im Garten oder in der Küche flitzen begeistert los!
      if (
        this.unlockedRooms.has('garden') &&
        pet.species === 'dog' &&
        nb.mailman.active &&
        (nb.mailman.phase === 'at_mailbox' || (nb.mailman.phase === 'approaching' && nb.mailman.x > 0.5)) &&
        (pet.room === 'garden' || pet.room === 'kitchen') &&
        this.time - (pet._lastMailmanReactAt || -40) >= 24
      ) {
        const mailScore =
          (pet.room === 'garden' ? 2.25 : 1.85) +
          mind.interest('company', this.time) * 0.35 +
          mind.traits.curiosity * 0.14 +
          mind.traits.company * 0.14 +
          randRange(-0.05, 0.12);
        candidates.push({ type: 'greetMailman', score: mailScore });
      }

      // Kinder am Gartenzaun -> artspezifische Neugier für alle 5 Arten!
      if (
        this.unlockedRooms.has('garden') &&
        nb.fenceVisitors.length > 0 &&
        (pet._neighborhoodReactCooldown || 0) <= 0 &&
        mind.solitude < 0.62
      ) {
        const preferred =
          pet._curiousVisitorId && this.time <= (pet._curiousVisitorUntil || 0)
            ? nb.fenceVisitors.find((v) => v.id === pet._curiousVisitorId)
            : null;
        const visitor = preferred || pickRandom(nb.fenceVisitors);
        if (visitor) {
          const isCuriousBoost = Boolean(preferred);
          let roomBase = 0;
          if (pet.species === 'dog') {
            roomBase = pet.room === 'garden' ? 2.15 : pet.room === 'kitchen' ? 1.75 : 0.65;
          } else if (pet.species === 'bird') {
            roomBase = pet.room === 'garden' ? 1.92 : pet.room === 'kitchen' ? 1.35 : 0.85;
          } else if (pet.species === 'rabbit') {
            roomBase = pet.room === 'garden' ? 1.88 : pet.room === 'kitchen' ? 1.10 : 0.35;
          } else if (pet.species === 'hamster') {
            roomBase = pet.room === 'garden' ? 1.98 : pet.room === 'kitchen' ? 1.25 : 0.35;
          } else {
            // Katze: würdevolle, eigenwillige Neugier
            roomBase = pet.room === 'garden' ? 1.78 : pet.room === 'kitchen' ? 1.00 : 0.40;
          }

          const wantsAffection = mind.affection >= 0.50;
          const affectionPull = wantsAffection
            ? (mind.affection - 0.35) * 2.15 + (mind.hasQuirk('cuddleBug') ? 0.45 : 0) + (pet.species === 'dog' ? 0.30 : 0)
            : 0;

          if (roomBase > 0.32 || isCuriousBoost || wantsAffection) {
            const fenceScore =
              roomBase +
              affectionPull +
              mind.interest('company', this.time) * 0.42 +
              mind.traits.curiosity * 0.18 +
              mind.traits.company * 0.16 -
              mind.traits.caution * 0.10 -
              mind.solitude * 0.35 +
              (isCuriousBoost ? 1.45 : 0) +
              randRange(-0.08, 0.20);
            candidates.push({ type: 'greetFenceVisitor', visitor, wantsAffection, score: fenceScore });
          }
        }
      }
    }

    // 7k. Sonnenplatz genießen (im Hochsommer mittags deutlich abgewertet -> Schatten-Trieb!)
    if (this.hour >= 8 && this.hour <= 17.5 && this.weather === 'sunny') {
      const validSun = SUN_SPOTS.filter(
        (s) =>
          this.unlockedRooms.has(s.room) &&
          !(this.season === 'winter' && s.room === 'garden') &&
          !(isSummerHeat && s.room === 'garden')
      );
      const spot = pickRandom(validSun);
      if (spot) {
        const summerHeatPenalty = isSummerHeat ? -0.95 : 0;
        const score =
          mind.interest('sun', this.time) * 0.74 +
          (1 - mind.energy) * 0.22 +
          roomShift(spot.room) +
          summerHeatPenalty +
          randRange(-0.14, 0.15);
        candidates.push({ type: 'sunbathe', spot, score });
      }
    }

    // 7k-season. 4 Echte Jahreszeiten-KI-Entscheidungen (100 % emergent über Utility-AI!)
    if (this.unlockedRooms.has('garden')) {
      // 1) 🌸 Frühling: Begeistertes Schnuppern an den Ersten Frühlingsblüten
      if (
        this.season === 'spring' &&
        !isWetWeather &&
        !isNightWindow &&
        (pet.species === 'cat' || pet.species === 'dog' || pet.species === 'rabbit' || pet.species === 'bird')
      ) {
        const spot = SEASONAL_GARDEN_SPOTS.springBlossoms;
        const blossomSatiation =
          typeof mind.recent.springBlossoms === 'number'
            ? Math.max(0, 1 - (this.time - mind.recent.springBlossoms) / 48) * 1.35
            : 0;
        const blossomScore =
          1.62 +
          mind.interest('garden', this.time) * 0.45 +
          mind.traits.curiosity * 0.16 +
          (pet.room === 'garden' ? 0.36 : 0.16) +
          roomShift('garden') * 0.35 -
          blossomSatiation +
          randRange(-0.08, 0.22);
        candidates.push({ type: 'seasonSpringBlossoms', spot, score: blossomScore });
      }

      // 2) ☀️ Sommer: Starker Schatten-Trieb mittags/nachmittags (Apfelbaum oder Sonnenschirm!)
      if (
        isSummerHeat &&
        (pet.species === 'dog' || pet.species === 'cat' || pet.species === 'rabbit')
      ) {
        const shadeKeys = ['summerShadeTree', 'summerShadeUmbrella'];
        const shadeSatiation =
          typeof mind.recent.summerShade === 'number'
            ? Math.max(0, 1 - (this.time - mind.recent.summerShade) / 52) * 1.25
            : 0;
        for (const spotKey of shadeKeys) {
          const spot = SEASONAL_GARDEN_SPOTS[spotKey];
          const crowdNearSpot = this.pets.filter(
            (other) => other.id !== pet.id && other.room === 'garden' && distXZ(other.x, other.z, spot.x, spot.z) < 1.3
          ).length;
          const shadeScore =
            1.72 +
            (1 - mind.energy) * 0.48 +
            mind.thirst * 0.26 +
            (pet.room === 'garden' ? 0.34 : 0.14) -
            crowdNearSpot * 0.45 -
            shadeSatiation +
            randRange(-0.08, 0.22);
          candidates.push({ type: 'seasonSummerShade', spotKey, spot, score: shadeScore });
        }
      }

      // 3) 🍂 Herbst: Starker Spiel-Magnet raschelnder Blätterhaufen
      if (
        !hasSplinter &&
        !hasSniffles &&
        !hasTummyAche &&
        this.season === 'autumn' &&
        !isWetWeather &&
        mind.energy > 0.28 &&
        (pet.species === 'dog' || pet.species === 'cat' || pet.species === 'rabbit')
      ) {
        const spot = SEASONAL_GARDEN_SPOTS.autumnLeafPile;
        const leafSatiation =
          typeof mind.recent.autumnLeafPile === 'number'
            ? Math.max(0, 1 - (this.time - mind.recent.autumnLeafPile) / 38) * 1.35
            : 0;
        const leafScore =
          1.78 +
          mind.interest('garden', this.time) * 0.42 +
          mind.play * 0.46 +
          (pet.species === 'dog' ? 0.24 : pet.species === 'rabbit' ? 0.18 : 0.14) +
          (pet.room === 'garden' ? 0.32 : 0.16) -
          leafSatiation +
          randRange(-0.08, 0.22);
        candidates.push({ type: 'seasonLeafPile', spot, score: leafScore });
      }

      // 4) ❄️ Winter: Tiefschnee-Magnet für Hunde & Kaninchen (auch bei Schneefall, aber NIE bei Gewitter!), kurze Neugier für Katzen
      if (!hasSplinter && !hasSniffles && !hasTummyAche && !isStorm && this.season === 'winter' && mind.energy > 0.28) {
        const spot = SEASONAL_GARDEN_SPOTS.winterSnowPile;
        if (pet.species === 'dog' || pet.species === 'rabbit') {
          const snowSatiation =
            typeof mind.recent.winterSnowPile === 'number'
              ? Math.max(0, 1 - (this.time - mind.recent.winterSnowPile) / 38) * 1.35
              : 0;
          const snowScore =
            1.84 +
            mind.interest('garden', this.time) * 0.40 +
            mind.play * 0.48 +
            (pet.species === 'dog' ? 0.28 : 0.22) +
            (this.weather === 'rain' ? 0.18 : 0) +
            (pet.room === 'garden' ? 0.30 : 0.16) -
            snowSatiation +
            randRange(-0.08, 0.22);
          candidates.push({ type: 'seasonSnowPile', spot, isCuriousCat: false, score: snowScore });
        } else if (pet.species === 'cat' && this.weather !== 'rain' && mind.energy > 0.45) {
          const catSnowSatiation =
            typeof mind.recent.winterSnowPile === 'number'
              ? Math.max(0, 1 - (this.time - mind.recent.winterSnowPile) / 95) * 1.4
              : 0;
          const catSnowScore =
            0.54 +
            Math.max(0, mind.traits.curiosity) * 0.24 -
            catSnowSatiation +
            randRange(-0.10, 0.16);
          if (catSnowScore > 0.35) {
            candidates.push({ type: 'seasonSnowPile', spot, isCuriousCat: true, score: catSnowScore });
          }
        }
      }
    }

    // 7k-loft. Dachboden- & dynamische Kuschel-Attraktionen als echte KI-Magnete (Tipi, Feder-Spielbogen, Spieluhr, Giebelfenster, Kissenburg!)
    const hasDynamicLoftFurn = this.furniture.some(
      (f) =>
        f &&
        this.unlockedRooms.has(f.room) &&
        (f.itemId === 'loftTent' || f.itemId === 'loftCushions' || f.itemId === 'loftMobile')
    );
    if (loftUnlocked || hasDynamicLoftFurn) {
      const downstairsLong = pet.room !== 'loft' && pet.roomStayTimer > 16;
      const loftVarietyBase =
        pet.room === 'loft'
          ? 0.42
          : Math.min(
              0.96,
              (downstairsLong ? 0.42 + (pet.roomStayTimer > 34 ? 0.18 : 0) : 0.24) + loftFreshnessPull * 0.56
            );

      for (const attrId of Object.keys(LOFT_ATTRACTIONS)) {
        const attr = this._resolveLoftAttraction(attrId);
        if (!attr) continue;
        if (Array.isArray(attr.species) && !attr.species.includes(pet.species)) continue;
        if (pet.elevatedSpot?.id === attr.id) continue;
        const occ = this._loftAttractionOccupants.get(attr.id);
        const allowSharedMusic = attr.id === 'loft_musicbox' && this.loftMusicBoxActive;
        if (occ && occ !== pet.id && !allowSharedMusic) continue;

        const repeatPenalty = pet._lastLoftAttractionId === attr.id ? -0.58 : 0;
        const freeLoftBonus = !occ ? 0.18 : 0;
        const localRoomPull = attr.room === 'loft' ? loftVarietyBase : roomShift(attr.room);
        let attrScore = 0;

        if (attr.id === 'loft_mobile') {
          attrScore =
            0.84 +
            mind.interest('toy', this.time) * 0.66 +
            mind.play * 0.52 +
            Math.max(0, mind.traits.curiosity) * 0.24 +
            (pet.species === 'cat' ? 0.26 : pet.species === 'dog' ? 0.18 : 0.20) +
            localRoomPull +
            freeLoftBonus +
            repeatPenalty +
            randRange(-0.08, 0.26);
        } else if (attr.id === 'loft_tent') {
          attrScore =
            0.82 +
            mind.interest('loft', this.time) * 0.54 +
            mind.solitude * 0.78 +
            (1 - mind.energy) * 0.58 +
            (pet.species === 'cat' ? 0.24 : 0.18) +
            (isWinterCat ? 0.46 : 0) +
            (stormTimid ? 0.90 : 0) +
            (hasSniffles ? 1.25 : hasSplinter || hasTummyAche ? 0.62 : 0) +
            localRoomPull +
            freeLoftBonus +
            repeatPenalty +
            randRange(-0.08, 0.24);
        } else if (attr.id === 'loft_cushion_fort') {
          attrScore =
            0.80 +
            mind.interest('cushion', this.time) * 0.56 +
            (1 - mind.energy) * 0.60 +
            mind.solitude * 0.54 +
            (isDeepNight && pet.species !== 'hamster' ? 0.36 : 0) +
            (isWinterCat ? 0.46 : 0) +
            (hasSniffles ? 1.20 : hasSplinter || hasTummyAche ? 0.60 : 0) +
            localRoomPull +
            freeLoftBonus +
            repeatPenalty +
            randRange(-0.08, 0.24);
        } else if (attr.id === 'loft_window_left' || attr.id === 'loft_window_right') {
          attrScore =
            0.82 +
            mind.interest('window', this.time) * 0.64 +
            Math.max(0, mind.traits.curiosity) * 0.26 +
            (stormBold ? 0.96 : isWetWeather ? 0.38 : 0.22) +
            (pet.species === 'cat' || pet.species === 'bird' ? 0.24 : 0.14) +
            localRoomPull +
            freeLoftBonus +
            repeatPenalty +
            randRange(-0.08, 0.24);
        } else if (attr.id === 'loft_musicbox') {
          attrScore =
            0.84 +
            mind.interest('loft', this.time) * 0.54 +
            Math.max(0, mind.traits.curiosity) * 0.34 +
            (this.loftMusicBoxActive ? 1.15 : 0.28) +
            localRoomPull +
            freeLoftBonus +
            repeatPenalty +
            randRange(-0.08, 0.26);
        }

        if (attrScore > 0) {
          candidates.push({ type: 'loftAttraction', attraction: attr, score: attrScore });
        }
      }
    }

    // 7k-secondFloor. 2.-Stock-Attraktionen (Traum-Schlafzimmer & Seifenblasen-Atelier) tief in der Utility-KI!
    if (secondFloorUnlocked) {
      const isEveningOrNight = isNightWindow || this.hour >= 18.0 || this.hour < 6.5;
      const onSecondFloor = pet.room === 'bedroom' || pet.room === 'atelier';
      const upstairsPullBase = onSecondFloor
        ? 0.48
        : Math.min(
            1.06,
            0.30 + (pet.roomStayTimer > 16 ? 0.22 : 0) + secondFloorFreshnessPull * 0.60
          );

      for (const attr of Object.values(SECOND_FLOOR_ATTRACTIONS)) {
        if (!this.unlockedRooms.has(attr.room)) continue;
        if (Array.isArray(attr.species) && !attr.species.includes(pet.species)) continue;
        if (attr.id === 'atelier_bubble_machine' && this.bubbleMachineActive) continue; // Wenn aktiv, übernimmt 7k-bubbles!
        const occ = this._secondFloorAttractionOccupants?.get(attr.id);
        if (occ && occ !== pet.id) continue;

        const repeatPenalty = pet._lastSecondFloorAttractionId === attr.id ? -0.62 : 0;
        const sameRoomBoost = pet.room === attr.room ? 0.24 : 0;
        let sfScore = 0;

        if (attr.id === 'bedroom_moonlamp') {
          sfScore =
            0.70 +
            mind.interest('cushion', this.time) * 0.46 +
            (1 - mind.energy) * 0.56 +
            mind.solitude * 0.36 +
            (isEveningOrNight ? 0.62 : 0.16) +
            (hasSniffles ? 0.70 : 0) +
            upstairsPullBase +
            sameRoomBoost +
            repeatPenalty +
            randRange(-0.08, 0.24);
        } else if (attr.id === 'bedroom_closet') {
          sfScore =
            0.90 +
            mind.interest('explore', this.time) * 0.52 +
            Math.max(0, mind.traits.curiosity) * 0.36 +
            mind.play * 0.30 +
            (pet.species === 'dog' ? 0.46 : pet.species === 'cat' ? 0.38 : 0.20) +
            upstairsPullBase +
            sameRoomBoost +
            repeatPenalty +
            randRange(-0.08, 0.26);
        } else if (attr.id === 'atelier_terrarium') {
          sfScore =
            0.82 +
            mind.interest('explore', this.time) * 0.52 +
            Math.max(0, mind.traits.curiosity) * 0.36 +
            (pet.species === 'cat' || pet.species === 'bird' ? 0.36 : 0.20) +
            (isEveningOrNight ? 0.32 : 0.14) +
            upstairsPullBase +
            sameRoomBoost +
            repeatPenalty +
            randRange(-0.08, 0.26);
        } else if (attr.id === 'atelier_telescope') {
          sfScore =
            0.76 +
            mind.interest('window', this.time) * 0.56 +
            Math.max(0, mind.traits.curiosity) * 0.32 +
            (stormBold ? 0.96 : this.weather === 'sunny' || isEveningOrNight ? 0.28 : 0.12) +
            (pet.species === 'cat' || pet.species === 'bird' ? 0.22 : 0.14) +
            upstairsPullBase +
            sameRoomBoost +
            repeatPenalty +
            randRange(-0.08, 0.24);
        } else if (attr.id === 'atelier_bubble_machine') {
          sfScore =
            0.74 +
            mind.interest('toy', this.time) * 0.48 +
            Math.max(0, mind.traits.curiosity) * 0.34 +
            mind.play * 0.30 +
            upstairsPullBase +
            sameRoomBoost +
            repeatPenalty +
            randRange(-0.08, 0.24);
        }

        if (sfScore > 0) {
          candidates.push({ type: 'secondFloorAttraction', attraction: attr, score: sfScore });
        }
      }
    }

    // 7k-roboVac. Saugroboter „Brummi“ als echter artgerechter Utility-AI-Kandidat!
    const vacLvl = this.getMachineLevel('roboVac');
    if (
      vacLvl >= 1 &&
      this.roboVacState?.active &&
      !this._isRoboVacRider(pet) &&
      !hasSplinter &&
      !hasSniffles &&
      !hasTummyAche &&
      !mind.isLethargic &&
      mind.energy > 0.26 &&
      this.time >= (pet._roboVacInteractCooldownUntil || 0) &&
      (pet.room === this.roboVacState.room || pet.room === 'living' || pet.room === 'kitchen')
    ) {
      const rv = this.roboVacState;
      const sameRoomAsVac = pet.room === rv.room;
      const distToVac = sameRoomAsVac ? distXZ(pet.x, pet.z, rv.x, rv.z) : 5.5;
      const nearVacBonus = sameRoomAsVac && distToVac < 4.5 ? 0.52 : 0;

      if (pet.species === 'cat') {
        const canTaxi = !rv.riderPetId && this.time >= (pet._roboVacRideCooldownUntil || 0);
        const wantTaxi = canTaxi && (vacLvl >= 3 ? Math.random() < 0.65 : Math.random() < 0.45);
        const vacScore =
          (sameRoomAsVac ? 2.15 : 1.08) +
          nearVacBonus +
          mind.play * 0.42 +
          Math.max(0, mind.traits.curiosity) * 0.30 +
          (wantTaxi && vacLvl >= 3 ? 0.24 : 0) +
          randRange(-0.08, 0.26);
        candidates.push({ type: 'interactRoboVac', subMode: wantTaxi ? 'taxi' : 'pat', score: vacScore });
      } else if (pet.species === 'dog') {
        const vacScore =
          (sameRoomAsVac ? 2.22 : 1.15) +
          nearVacBonus +
          mind.play * 0.38 +
          Math.max(0, mind.traits.curiosity) * 0.32 +
          randRange(-0.08, 0.26);
        candidates.push({ type: 'interactRoboVac', subMode: 'escort', score: vacScore });
      } else if (pet.species === 'rabbit' || pet.species === 'hamster') {
        const quietVac = vacLvl >= 3;
        const vacScore =
          (sameRoomAsVac ? (quietVac ? 2.18 : distToVac < 3.6 ? 2.25 : 1.78) : 0.82) +
          nearVacBonus +
          (quietVac ? Math.max(0, mind.traits.curiosity) * 0.34 : Math.max(0, mind.traits.caution) * 0.30) +
          randRange(-0.08, 0.24);
        candidates.push({ type: 'interactRoboVac', subMode: quietVac ? 'sniff' : 'evade', score: vacScore });
      } else if (pet.species === 'bird') {
        const vacScore =
          (sameRoomAsVac ? 2.18 : 1.05) +
          nearVacBonus +
          Math.max(0, mind.traits.curiosity) * 0.36 +
          randRange(-0.08, 0.26);
        candidates.push({ type: 'interactRoboVac', subMode: 'chirp', score: vacScore });
      }
    }

    // 7k-carry. Herumtragbare Gegenstände (`carryItems`) – verspielte & neugierige Tiere bringen stolz Fundstücke!
    if (
      !hasSplinter &&
      !hasSniffles &&
      !hasTummyAche &&
      !mind.isLethargic &&
      !pet.carryingItem &&
      !pet.carryingBall &&
      pet.species !== 'bird' &&
      mind.energy > 0.34 &&
      Array.isArray(this.carryItems) &&
      this.carryItems.length > 0
    ) {
      const carrySatiation =
        typeof mind.recent.carryItem === 'number'
          ? Math.max(0, 1 - (this.time - mind.recent.carryItem) / 55) * 0.95
          : 0;
      const freeItems = this.carryItems.filter((it) => !it.carriedBy && this.unlockedRooms.has(it.room));
      if (freeItems.length > 0) {
        const favItems = freeItems.filter((it) => Array.isArray(it.favSpecies) && it.favSpecies.includes(pet.species));
        const chosenItem = pickRandom(favItems.length > 0 ? favItems : freeItems);
        if (chosenItem) {
          const isFav = Array.isArray(chosenItem.favSpecies) && chosenItem.favSpecies.includes(pet.species);
          const carryScore =
            0.52 +
            mind.play * 0.42 +
            Math.max(0, mind.traits.curiosity) * 0.20 +
            (isFav ? 0.32 : 0.05) +
            (chosenItem.room === pet.room ? 0.24 : 0.08) -
            carrySatiation +
            randRange(-0.08, 0.22);
          candidates.push({ type: 'carryItem', item: chosenItem, score: carryScore });
        }
      }
    }

    // 7k-bubbles. Aktive Seifenblasen-Maschine im Atelier!
    if (
      this.bubbleMachineActive &&
      this.unlockedRooms.has('atelier') &&
      !hasSplinter &&
      !hasTummyAche &&
      !mind.isLethargic &&
      mind.energy > 0.26
    ) {
      const nearAtelier = pet.room === 'atelier' || pet.room === 'bedroom' || pet.room === 'loft';
      const bubbleScore =
        (nearAtelier ? 2.15 : 1.15) +
        mind.play * 0.45 +
        Math.max(0, mind.traits.curiosity) * 0.22 +
        randRange(-0.05, 0.22);
      candidates.push({ type: 'chaseBubbles', score: bubbleScore });
    }

    // 7l. Raum wechseln / Entdecken (starker Bonus nach 18s (+0.44) & 40s (+0.72) + spürbare Dachboden-/2.-Stock-Anziehung!)
    {
      const otherRooms = [...this.unlockedRooms].filter(
        (r) => r !== pet.room && !(r === 'garden' && (this._isRainBlockingPet(pet) || hasSniffles))
      );
      if (otherRooms.length > 0) {
        let chosenRoom = pickRandom(otherRooms);
        let loftBonus = 0;
        const upperRooms = otherRooms.filter((r) => r === 'bedroom' || r === 'atelier');
        if (upperRooms.length > 0 && (Math.random() < (anyPetInSecondFloor ? 0.48 : 0.66))) {
          chosenRoom = pickRandom(upperRooms);
          loftBonus = 0.68 + secondFloorFreshnessPull * 0.62 + Math.max(0, mind.traits.curiosity) * 0.24;
        } else if (otherRooms.includes('loft') && (Math.random() < (anyPetInLoft ? 0.54 : 0.70))) {
          chosenRoom = 'loft';
          loftBonus = 0.64 + loftFreshnessPull * 0.58 + Math.max(0, mind.traits.curiosity) * 0.22;
        }
        const winterCatGardenPenalty = isWinterCat && chosenRoom === 'garden' ? -0.65 : 0;
        const score =
          0.74 +
          mind.interest('explore', this.time) * 0.52 +
          roomBoredomBonus +
          loftBonus +
          winterCatGardenPenalty +
          (this.weather === 'sunny' && chosenRoom === 'garden' && !isWinterCat ? 0.14 : 0) +
          randRange(-0.08, 0.24);
        candidates.push({ type: 'explore', targetRoom: chosenRoom, score });
      }
    }

    // 7l-mischief. Emergente Unfug-Impulse (100 % über die zentrale Utility-KI, Manieren & Cooldown!)
    const mischiefAllowed =
      !this._isOnboardingProtected() &&
      !pet.mischief &&
      !hasSplinter &&
      !hasSniffles &&
      !hasTummyAche &&
      mind.manners < 0.85 &&
      this.time >= (this._globalMischiefCooldownUntil || 0) &&
      !this.pets.some(
        (p) =>
          p._activeAction?.type === 'mischiefKnockGlassArrive' ||
          p._activeAction?.type === 'mischiefLawnHoleArrive' ||
          p._activeAction?.type === 'mischiefAngryBarkArrive' ||
          p._climbPlan?.onArrive?.type === 'mischiefKnockGlass'
      );

    if (mischiefAllowed) {
      // 1. knockGlass (Katze): stößt frech das Wasserglas auf der Wohnzimmer-Fensterbank oder oben auf der Küchenzeile um!
      const onKitchenCounter = isKitchenCounterNode(pet.elevatedSpot);
      if (
        pet.species === 'cat' &&
        this.mischiefProps.length < MISCHIEF_PROP_MAX_TOTAL &&
        (pet.elevatedSpot?.id === 'window' ||
          onKitchenCounter ||
          ((pet.room === 'living' || pet.room === 'kitchen') && mind.play > 0.45))
      ) {
        const winFree = !this._hasKnockedGlassAt('window');
        const kitFree = this.unlockedRooms.has('kitchen') && !this._hasKnockedGlassAt('kitchen');
        let chosenSpotId = null;
        if (onKitchenCounter && kitFree) {
          chosenSpotId = 'kitchen';
        } else if (pet.elevatedSpot?.id === 'window' && winFree) {
          chosenSpotId = 'window';
        } else if (pet.room === 'kitchen' && kitFree) {
          chosenSpotId = 'kitchen';
        } else if (pet.room === 'living' && winFree) {
          chosenSpotId = 'window';
        } else if (kitFree) {
          chosenSpotId = 'kitchen';
        } else if (winFree) {
          chosenSpotId = 'window';
        }
        const baseChance = mind.evaluateMischiefChance('knockGlass');
        // Wenn eine Katze ohnehin oben auf der Küchenzeile sitzt und ihre Manieren noch nicht perfekt sind,
        // bekommt sie einen spürbaren, aber natürlichen Unfug-Impuls!
        const effectiveChance =
          chosenSpotId === 'kitchen' && onKitchenCounter
            ? Math.min(0.88, baseChance * (pet.elevatedSpot?.id === 'kitchen_counter_glass' ? 2.4 : 1.75) + 0.14)
            : baseChance;
        if (chosenSpotId && Math.random() < effectiveChance) {
          const score =
            2.45 +
            (1 - mind.manners) * 0.48 +
            (pet.elevatedSpot?.id === 'window' ? 0.35 : 0) +
            (chosenSpotId === 'kitchen' && onKitchenCounter
              ? pet.elevatedSpot?.id === 'kitchen_counter_glass'
                ? 0.65
                : 0.45
              : 0) +
            randRange(0, 0.24);
          candidates.push({ type: 'mischiefKnockGlass', spotId: chosenSpotId, score });
        }
      }

      // 2. lawnHole (Hund): buddelt übermütig ein kleines Loch in den gepflegten Gartenrasen (außerhalb des Buddel-Beets!)
      if (
        pet.species === 'dog' &&
        pet.room === 'garden' &&
        !this._isRainBlockingPet(pet) &&
        this.mischiefProps.length < MISCHIEF_PROP_MAX_TOTAL &&
        mind.energy > 0.45
      ) {
        const inDigBed =
          Math.hypot((pet.x - DIG_BED_CENTER.x) / DIG_BED_CENTER.rx, (pet.z - DIG_BED_CENTER.z) / DIG_BED_CENTER.rz) <
          1.15;
        if (!inDigBed) {
          const holeSpot = this._findFreeLawnHoleSpot(SPECIES.dog.size ?? 0.52);
          if (holeSpot && Math.random() < mind.evaluateMischiefChance('lawnHole')) {
            const score = 2.45 + (1 - mind.manners) * 0.45 + randRange(0, 0.24);
            candidates.push({ type: 'mischiefLawnHole', spot: holeSpot, score });
          }
        }
      }

      // 3. angryBark (Hund): bellt Passanten/Spaziergänger/Postboten am Zaun zu wild & frech an!
      if (pet.species === 'dog' && mind.energy > 0.45 && this.neighborhood) {
        const nb = this.neighborhood.getState();
        const hasPassersby = Boolean(
          (nb.walkers && nb.walkers.length > 0) ||
            (nb.fenceVisitors && nb.fenceVisitors.length > 0) ||
            nb.mailman?.active
        );
        if (hasPassersby && Math.random() < mind.evaluateMischiefChance('angryBark')) {
          const score = 2.50 + (1 - mind.manners) * 0.45 + randRange(0, 0.22);
          candidates.push({ type: 'mischiefAngryBark', score });
        }
      }
    }

    // 7l-trick. Spontane Trick-Vorführung im Raum, wenn das Tier fröhlich ist & Tricks beherrscht!
    const learnedTricks = mind.getLearnedTricks();
    if (
      learnedTricks.length > 0 &&
      !pet.elevatedSpot &&
      !pet.mischief &&
      mind.happiness >= 0.72 &&
      mind.energy >= 0.45 &&
      !mind.isLethargic &&
      this.time - (pet._lastSpontaneousTrickAt ?? -60) >= 48
    ) {
      const score = 0.68 + mind.happiness * 0.44 + randRange(-0.08, 0.24);
      candidates.push({ type: 'spontaneousTrick', score });
    }

    // 7m. Gemütlich im aktuellen Raum umherschlendern (deutlich reduziert bei längerer Raumzeit!)
    candidates.push({
      type: 'wander',
      score: Math.max(0.08, 0.42 + sameRoomPenalty) + randRange(-0.08, 0.12)
    });

    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    if (!best) return;

    this._executeDecision(pet, best);
  }

  _choosePlayerRequest(pet) {
    const mind = pet.mind;
    const isDog = pet.species === 'dog';
    const options = [
      {
        kind: 'pet',
        icon: '💕',
        label: 'Kraul mich!',
        hint: 'Streichle mich oder klick die Sprechblase!',
        rewardCoins: 6,
        weight:
          0.42 +
          mind.affection * 0.72 +
          (mind.hasQuirk('cuddleBug') ? 0.28 : 0) +
          randRange(0, 0.24)
      },
      isDog
        ? {
            kind: 'ball',
            icon: '🎾',
            label: 'Ball werfen!',
            hint: 'Wirf mir den Ball oder klick mich an!',
            rewardCoins: 8,
            weight: 0.44 + mind.play * 0.75 + randRange(0, 0.24)
          }
        : {
            kind: 'play',
            icon: '🎀',
            label: 'Spiel mit mir!',
            hint: 'Spiele mit dem Band oder klick die Sprechblase!',
            rewardCoins: 8,
            weight:
              0.40 +
              mind.play * 0.72 +
              (mind.hasQuirk('zoomieFan') ? 0.22 : 0) +
              randRange(0, 0.24)
          },
      {
        kind: 'treat',
        icon: '🍤',
        label: 'Leckerli?',
        hint: 'Wirf mir ein knuspriges Leckerli zu!',
        rewardCoins: 6,
        weight:
          mind.evaluateTreatDesire(this.time).level === 'full'
            ? -1
            : 0.32 +
              mind.hunger * 0.78 +
              (this.bowls.food < 0.35 ? 0.45 : 0) +
              (mind.hasQuirk('foodie') ? 0.25 : 0) +
              randRange(0, 0.22)
      },
      {
        kind: 'brush',
        icon: '🪮',
        label: 'Bürsten?',
        hint: 'Bürste mein Fell schön seidig!',
        rewardCoins: 7,
        weight: 0.28 + (1 - mind.hygiene) * 1.15 + randRange(0, 0.2)
      },
      {
        kind: 'gift',
        icon: '🎁',
        label: 'Geschenk für dich!',
        hint: 'Klick mich an, um mein Geschenk anzunehmen!',
        rewardCoins: 10,
        weight:
          (mind.hasQuirk('treasureDigger') ? 0.88 : 0.26) +
          (mind.bond >= 10 ? 0.16 : 0) +
          randRange(0, 0.24)
      }
    ];

    options.sort((a, b) => b.weight - a.weight);
    const chosen = options[0];
    return {
      kind: chosen.kind,
      icon: chosen.icon,
      label: chosen.label,
      hint: chosen.hint,
      rewardCoins: chosen.rewardCoins
    };
  }

  _launchSelfBallKick(pet, bouncesLeft = 0) {
    const room = ROOMS[pet.room] || ROOMS.living;
    const b = room.bounds;
    const floorY = room.floorY ?? 0;
    let bestTarget = null;
    let bestDist = -1;
    for (let i = 0; i < 6; i++) {
      const cand = this.clampToRoom(
        pet.room,
        randRange(b.minX + 0.75, b.maxX - 0.75),
        randRange(b.minZ + 0.65, b.maxZ - 0.65),
        0.45
      );
      const d = distXZ(pet.x, pet.z, cand.x, cand.z);
      if (d > bestDist) {
        bestDist = d;
        bestTarget = cand;
      }
      if (d >= 2.6) break;
    }
    if (!bestTarget) return;

    pet.yaw = Math.atan2(bestTarget.x - pet.x, bestTarget.z - pet.z);
    pet.squash = 1.16;
    pet.actionLabel = 'Kickt den Spielball und galoppiert los!';
    pet.reason = 'Stößt selbstständig den Spielball durch den Raum und jagt hinterher';
    this._setThought(pet, '⚽', pet.species === 'dog' ? 'Ball! Ich hol ihn!' : 'Pfoten-Kick! Meiner!', 4.0);

    this.emit('kickBall', {
      petId: pet.id,
      from: [pet.x, pet.y + 0.2, pet.z],
      to: [bestTarget.x, floorY, bestTarget.z],
      room: pet.room
    });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: 'play',
      mood: 'playful',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });
    this._sendPetToDirect(pet, pet.room, bestTarget.x, bestTarget.z, 'gallop', {
      type: 'catchSelfBall',
      bouncesLeft
    });
  }

  _startKnead(pet, furnUid = null, spot = null) {
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = 'knead';
    pet.stateTimer = randRange(12.0, 18.0);
    pet._kneadPurrAcc = 0;
    pet.actionLabel = 'Tretelt selig (Milchtritt)';
    pet.reason = 'Knetet genüsslich mit den Vorderpfötchen den weichen Untergrund';
    this._setThought(pet, '🐾', 'Tretel, tretel... *schnurr*', 5.4);
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: 'purr',
      mood: 'happy',
      purr: true,
      x: pet.x,
      y: pet.y,
      z: pet.z
    });
    this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 4 });
    pet._activeAction = { type: 'finishKnead', furnUid, spot };
    this._addPetLog(pet, '🐾', 'Tretelte selig schnurrend den weichen Untergrund (Milchtritt).');
    this.unlockMoment('knead_master');
  }

  _startTailChase(pet) {
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = 'tailChase';
    pet.stateTimer = randRange(3.5, 4.5);
    pet._stepDustAcc = 0;
    pet.actionLabel = 'Fängt den eigenen Schwanz!';
    pet.reason = 'Wirbelt übermütig im Kreis und versucht den eigenen Schwanz zu erwischen';
    this._setThought(pet, '🌀', 'Bleib stehen, Schwanz!!', 4.0);
    this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.1, z: pet.z, count: 5 });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: 'play',
      mood: 'playful',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });
    pet._activeAction = { type: 'finishTailChase' };
    this._addPetLog(pet, '🌀', 'Wirbelte übermütig im Kreis und jagte den eigenen Schwanz!');
    this.unlockMoment('tail_spin');
  }

  _finishSpeckCatch(pet) {
    pet.mind.learn('explore', 0.66, this.time);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
    pet.squash = 1.18;
    pet.jumpY = 0;
    pet.state = 'idle';
    pet.stateTimer = randRange(6.0, 10.0);
    pet.actionLabel = 'Schnappt nach dem Sonnenstaubkorn!';
    pet.reason = 'Sprang vergnügt einem schimmernden Staubkorn hinterher';
    this._setThought(pet, '✨', 'Happs! Erwischt!', 3.0);
    this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.45, z: pet.z, count: 9 });
    this._addPetLog(pet, '✨', 'Schlich sich an ein schwebendes Sonnenstaubkorn an und sprang fröhlich los!');
  }

  _startGroom(pet, reasonText = 'Putzt sich gründlich das Fell') {
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = 'groom';
    pet.stateTimer = randRange(12.0, 18.0);
    pet.actionLabel = 'Putzt sich sorgfältig das Fell';
    pet.reason = reasonText;
    this._setThought(pet, '✨', 'Schön sauber putzen...', 4.2);
    pet._activeAction = { type: 'finishTopic', topic: 'groom', reward: 0.7 };
    this._addPetLog(pet, '✨', 'Hat sich gründlich und zufrieden das Fell geputzt.');
  }

  _startShakeOff(pet, reasonText = 'Schüttelt sich einmal kräftig das Fell durch') {
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = 'shakeOff';
    pet.stateTimer = 2.0;
    pet._stepDustAcc = 0;
    pet.actionLabel = 'Schüttelt sich kräftig durch!';
    pet.reason = reasonText;
    this._setThought(pet, '💦', 'Schüttel, schüttel! Alles wieder fluffig!', 3.2);
    this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.45, z: pet.z, count: 7, color: '#9ee8ff' });
    this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.2, z: pet.z, count: 5 });
    this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', x: pet.x, y: pet.y, z: pet.z });
    pet._activeAction = { type: 'finishTopic', topic: 'groom', reward: 0.65 };
    this._addPetLog(pet, '💦', 'Schüttelte sich einmal kräftig von der Nase bis zur Rute durch!');
  }

  _startStandUp(pet) {
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = 'standUp';
    pet.stateTimer = randRange(2.6, 3.6);
    pet.actionLabel = 'Macht neugierig Männchen';
    pet.reason = 'Richtet sich hoch auf den Hinterpfoten auf und späht wachsam umher';
    this._setThought(pet, '🐰', 'Mal ganz genau umschauen…', 3.4);
    pet._activeAction = { type: 'finishTopic', topic: 'explore', reward: 0.65 };
    this._addPetLog(pet, '🐰', 'Machte neugierig Männchen und spitzte aufmerksam die langen Ohren.');
  }

  _startBinky(pet) {
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = 'binky';
    pet.stateTimer = 2.2;
    pet.squash = 1.2;
    pet.actionLabel = 'Schlägt fröhliche Binky-Luftsprünge!';
    pet.reason = 'Strotzt vor Lebensfreude und springt übermütig in die Luft';
    this._setThought(pet, '✨', 'Juhuu! Binky-Sprung!', 3.2);
    this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.5, z: pet.z, count: 8 });
    this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.08, z: pet.z, count: 5 });
    this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', mood: 'playful', x: pet.x, y: pet.y, z: pet.z });
    pet._activeAction = { type: 'finishTopic', topic: 'zoomies', reward: 0.82 };
    this._addPetLog(pet, '✨', 'Schlug vor lauter Freude einen herrlichen Binky-Luftsprung!');
  }

  _startSing(pet, spot = null) {
    pet.waypoints = [];
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = 'sing';
    pet.stateTimer = randRange(12.0, 20.0);
    pet._singNoteAcc = 0.65;
    pet.actionLabel = spot ? `Singt fröhlich (${spot.label})` : 'Singt eine fröhliche Melodie';
    pet.reason = 'Zwitschert gut gelaunt eine kleine Melodie in den Raum';
    this._setThought(pet, '🎵', 'Tirili, tschilp, tirili! ♪', 4.4);
    this.emit('particles', { kind: 'note', x: pet.x, y: pet.y + 0.5, z: pet.z, count: 1 });
    this.emit('petSound', { petId: pet.id, species: 'bird', kind: 'sing', mood: 'happy', x: pet.x, y: pet.y, z: pet.z });
    pet._activeAction = spot
      ? { type: 'finishElevated', spotId: spot.id, topic: spot.topic || 'perch', itemId: spot.itemId || spot.id, furnUid: spot.furnUid || null, label: spot.label }
      : { type: 'finishTopic', topic: 'perch', reward: 0.78 };
    this._addPetLog(pet, '🎵', 'Zwitscherte eine fröhliche Melodie, die den ganzen Raum erhellte.');
  }

  _isSnowing() {
    return this.season === 'winter' && this.weather === 'rain';
  }

  _isRainBlockingPet(pet) {
    // Bei Gewitter gehen Tiere NIEMALS in den Garten!
    if (this.weather === 'storm') return true;
    if (this.weather !== 'rain') return false;
    // Im Winter bedeutet Regen -> Schneefall! Hunde & Kaninchen lieben den Schnee und bleiben draußen aktiv.
    if (this.season === 'winter') {
      return pet ? pet.species !== 'dog' && pet.species !== 'rabbit' : false;
    }
    return true;
  }

  _sendPetToRainShelter(pet) {
    this._releaseFurniture(pet);
    pet.socialTarget = null;
    pet._wasInRain = true;
    if (pet.room === 'garden' && (this.weather === 'rain' || this.weather === 'storm') && pet.state !== 'fly') {
      pet._muddyPawsUntil = Math.max(pet._muddyPawsUntil || 0, this.time + 22);
    }
    const isSnow = this._isSnowing();
    this.unlockMoment('rainy_cozy');

    const fleeState = SPECIES[pet.species]?.flies ? 'fly' : 'gallop';

    // Katzen & Vögel schauen bei Regen/Schneefall besonders gern vom warmen Fenster aus zu
    if ((pet.species === 'cat' || pet.species === 'bird') && !this._elevatedOccupants.get('window') && Math.random() < 0.45) {
      const win = STATIC_ELEVATED_SPOTS.find((s) => s.id === 'window');
      if (win) {
        pet.actionLabel = isSnow ? 'Flitzt vor dem Schneefall ans warme Fenster' : 'Flitzt vor dem Regen ans warme Fenster';
        pet.reason = isSnow
          ? 'Sucht im warmen Wohnzimmer Schutz vor den Schneeflocken und schaut hinaus'
          : 'Sucht im Wohnzimmer Schutz vor dem Regen und beobachtet die Tropfen';
        this._setThought(pet, isSnow ? '❄️' : '🌧️', isSnow ? 'Brrr, Schneeflocken! Ab ins Warme!' : 'Schnell ins Trockene!', 4.2);
        this._addPetLog(pet, isSnow ? '❄️' : '🌧️', isSnow ? 'Lief vor dem Schneefall hinein ins warme Wohnzimmer.' : 'Lief vor dem Regen hinein ins gemütliche Wohnzimmer.');
        if (pet.species === 'bird') {
          this._flyBirdToElevatedSpot(pet, win, false);
        } else {
          this._sendPetTo(pet, win.room, win.approachX, win.approachZ, fleeState, {
            type: 'jumpToSpot',
            spot: win
          });
        }
        return;
      }
    }

    // Freies Indoor-Körbchen in Wohnzimmer oder Küche?
    const indoorBeds = this.furniture.filter(
      (f) =>
        SLEEP_FURNITURE_IDS.has(f.itemId) &&
        (f.room === 'living' || f.room === 'kitchen') &&
        (!f.occupant || f.occupant === pet.id)
    );
    if (indoorBeds.length > 0 && Math.random() < 0.65 && pet.species !== 'dog') {
      const bed = pickRandom(indoorBeds);
      pet.actionLabel = isSnow ? 'Huscht vor dem Schnee ins warme Körbchen' : 'Huscht vor dem Regen ins Körbchen';
      pet.reason = isSnow ? 'Draußen schneit es – ab ins kuschelig warme Körbchen!' : 'Draußen regnet es – ab ins trockene, warme Körbchen!';
      this._setThought(pet, isSnow ? '❄️' : '🌧️', isSnow ? 'Drinnen ist es schön warm!' : 'Drinnen ist es gemütlich!', 4.2);
      this._addPetLog(pet, isSnow ? '❄️' : '🌧️', `Suchte im ${ROOMS[bed.room].name} Schutz im warmen Körbchen.`);
      this._sendPetToSleepFurniture(pet, bed, fleeState, {
        type: 'sleepOnFurniture',
        furnUid: bed.uid,
        itemId: bed.itemId
      });
      return;
    }

    const targetRoom = this.unlockedRooms.has('kitchen') && Math.random() >= 0.7 ? 'kitchen' : 'living';
    const b = ROOMS[targetRoom].bounds;
    const pos = this.clampToRoom(
      targetRoom,
      randRange(b.minX + 0.9, b.maxX - 0.9),
      randRange(b.minZ + 0.7, b.maxZ - 0.7)
    );
    pet.actionLabel = `${isSnow ? 'Flitzt vor dem Schneefall' : 'Flitzt vor dem Regen'} in ${ROOMS[targetRoom].name}`;
    pet.reason = isSnow ? 'Sucht im warmen Haus Schutz vor dem Schneegestöber' : 'Sucht im trockenen Haus gemütlich Schutz vor dem Regen';
    this._setThought(pet, isSnow ? '❄️' : '🌧️', isSnow ? 'Schnell ins Warme!' : 'Schnell ins Trockene!', 4.2);
    this._addPetLog(pet, isSnow ? '❄️' : '🌧️', `Huschte hinein in ${ROOMS[targetRoom].name}.`);
    this._sendPetTo(pet, targetRoom, pos.x, pos.z, fleeState, {
      type: pet.species === 'dog' ? 'rainShelterShake' : 'exploreDone',
      room: targetRoom
    });
  }

  _notifyRainShelter() {
    for (const pet of this.pets) {
      if (pet.room !== 'garden') continue;
      if (!this._isRainBlockingPet(pet)) continue;
      if (pet.state === 'stairs' || pet.state === 'jump' || pet.state === 'petted' || pet.state === 'belly' || pet.state === 'toilet') {
        continue;
      }
      this._sendPetToRainShelter(pet);
    }
  }

  _sendPetToStormHideout(pet) {
    if (!pet) return false;
    const fleeState = SPECIES[pet.species]?.flies ? 'fly' : 'gallop';
    this._releaseFurniture(pet);
    pet.socialTarget = null;
    pet.isRetreating = true;

    // 1. Freier Pappkarton drinnen (absoluter Favorit für schreckhafte Tiere!)
    const indoorBox = this.furniture.find(
      (f) =>
        f.itemId === 'cardboardBox' &&
        f.room !== 'garden' &&
        this.unlockedRooms.has(f.room) &&
        (!f.occupant || f.occupant === pet.id)
    );
    if (indoorBox) {
      indoorBox.occupant = pet.id;
      pet.onFurnitureUid = indoorBox.uid;
      pet.actionLabel = 'Versteckt sich im Pappkarton vor dem Gewitter';
      pet.reason = 'Hat sich vor dem Blitz erschreckt und sucht Schutz im Pappkarton';
      this._sendPetTo(pet, indoorBox.room, indoorBox.x, indoorBox.z, fleeState, {
        type: 'sleepOnFurniture',
        furnUid: indoorBox.uid,
        itemId: indoorBox.itemId
      });
      return true;
    }

    // 2. Kuschel-Tipi (falls aufgestellt in einem Indoor-Raum & frei)
    const stormTent = this._resolveLoftAttraction('loft_tent');
    if (stormTent && stormTent.room !== 'garden') {
      const tentOcc = this._loftAttractionOccupants.get(stormTent.id);
      if ((!tentOcc || tentOcc === pet.id) && (!Array.isArray(stormTent.species) || stormTent.species.includes(pet.species))) {
        pet.actionLabel = 'Versteckt sich im Kuschel-Tipi vor dem Gewitter';
        pet.reason = 'Hat sich vor dem Blitz erschreckt und verkriecht sich ins sichere Tipi';
        this._sendPetToLoftAttraction(pet, stormTent, {
          isRetreat: true,
          reason: 'Sucht im gemütlichen Tipi Schutz vor dem Gewitter'
        });
        return true;
      }
    }

    // 3. Himmelbett im Schlafzimmer (falls freigeschaltet & frei)
    if (this.unlockedRooms.has('bedroom')) {
      const bedSpot = NAV_SURFACE_NODES.find((s) => s.id === 'bedroom_bed');
      const bedOcc = this._elevatedOccupants.get('bedroom_bed');
      if (bedSpot && (!bedOcc || bedOcc === pet.id)) {
        const plan = findClimbPlan(
          pet.elevatedSpot?.id || null,
          bedSpot.id,
          pet.species,
          this.getAllSurfaceNodes(),
          this._elevatedOccupants,
          pet.id,
          { startX: pet.x, startZ: pet.z, startRoom: pet.room }
        );
        if (plan) {
          pet.actionLabel = 'Verkriecht sich im Himmelbett vor dem Gewitter';
          pet.reason = 'Sucht unter der weichen Decke Schutz vor dem Blitz';
          this._executeClimbPlan(pet, plan, {
            moveState: fleeState,
            onArrive: { type: 'landOnSpot', forceSleep: true }
          });
          return true;
        }
      }
    }

    // 4. Kuschelkorb / Samtkissen drinnen oder geschütztes Plätzchen direkt am Sofa / beim Spieler
    const indoorBed = this.furniture.find(
      (f) =>
        SLEEP_FURNITURE_IDS.has(f.itemId) &&
        f.room !== 'garden' &&
        this.unlockedRooms.has(f.room) &&
        (!f.occupant || f.occupant === pet.id)
    );
    if (indoorBed) {
      pet.actionLabel = 'Kuschelt sich geschützt vor dem Gewitter ein';
      pet.reason = 'Sucht im sicheren Kuschelkorb Schutz vor Blitz & Donner';
      this._sendPetToSleepFurniture(pet, indoorBed, fleeState, {
        type: 'sleepOnFurniture',
        furnUid: indoorBed.uid,
        itemId: indoorBed.itemId
      });
      return true;
    }

    const safeRoom =
      this._lastPlayerRoom && this._lastPlayerRoom !== 'garden' && this.unlockedRooms.has(this._lastPlayerRoom)
        ? this._lastPlayerRoom
        : 'living';
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const couchCover = safeRoom === 'living' ? { x: -6.55, z: -1.18 } : ROOM_OPEN_CENTERS[safeRoom] || { x: -5.5, z: 0.6 };
    const safePos = this._clampSafeFloor(safeRoom, couchCover.x, couchCover.z, petRadius, 0.30);
    pet.actionLabel = 'Sucht drinnen Schutz vor dem Gewitter';
    pet.reason = 'Duckt sich drinnen am Sofa / in deiner Nähe in Sicherheit';
    this._sendPetTo(pet, safeRoom, safePos.x, safePos.z, fleeState, { type: 'retreatQuietCorner' });
    return true;
  }

  _sendPetToStormWindow(pet) {
    if (!pet) return false;
    const moveState = SPECIES[pet.species]?.flies ? 'fly' : 'gallop';

    // 1. Wohnzimmer-Fensterbank (für Katzen & Vögel)
    const winSpot = NAV_SURFACE_NODES.find((s) => s.id === 'window');
    if (
      winSpot &&
      (!Array.isArray(winSpot.species) || winSpot.species.includes(pet.species)) &&
      (!this._elevatedOccupants.get('window') || this._elevatedOccupants.get('window') === pet.id)
    ) {
      if (pet.elevatedSpot?.id === 'window') {
        pet.state = 'sit';
        pet.stateTimer = randRange(7.0, 11.0);
        pet.yaw = Math.PI;
        pet.actionLabel = 'Bestaunt fasziniert das Gewitter am Fenster';
        pet.reason = 'Schaut mutig & neugierig dem Blitzspiel draußen zu';
        return true;
      }
      if (pet.species === 'bird') {
        this._flyBirdToElevatedSpot(pet, winSpot, false);
        pet.actionLabel = 'Bestaunt fasziniert das Gewitter am Fenster';
        pet.reason = 'Schaut mutig & neugierig dem Blitzspiel draußen zu';
        return true;
      }
      const plan = findClimbPlan(
        pet.elevatedSpot?.id || null,
        winSpot.id,
        pet.species,
        this.getAllSurfaceNodes(),
        this._elevatedOccupants,
        pet.id,
        { startX: pet.x, startZ: pet.z, startRoom: pet.room }
      );
      if (plan) {
        pet.actionLabel = 'Flitzt fasziniert ans Fenster zum Gewitter-Schauen';
        pet.reason = 'Schaut mutig & neugierig dem Blitzspiel draußen zu';
        this._executeClimbPlan(pet, plan, { moveState, onArrive: { type: 'landOnSpot', forceSleep: false } });
        return true;
      }
    }

    // 2. Giebelfenster im Dachboden
    if (this.unlockedRooms.has('loft')) {
      for (const attrId of ['loft_window_left', 'loft_window_right']) {
        const attr = LOFT_ATTRACTIONS[attrId];
        if (!attr) continue;
        if (Array.isArray(attr.species) && !attr.species.includes(pet.species)) continue;
        const occ = this._loftAttractionOccupants.get(attr.id);
        if (!occ || occ === pet.id) {
          pet.actionLabel = 'Beobachtet begeistert die Blitze am Giebelfenster';
          pet.reason = 'Schaut mutig & fasziniert durchs Giebelfenster ins Gewitter';
          this._sendPetToLoftAttraction(pet, attr, { isRetreat: false, reason: 'Beobachtet begeistert das Gewitter!' });
          return true;
        }
      }
    }

    // 3. Wintergarten-Fenster / Teleskop im Atelier
    if (this.unlockedRooms.has('atelier') && SECOND_FLOOR_ATTRACTIONS?.atelier_telescope) {
      const tel = SECOND_FLOOR_ATTRACTIONS.atelier_telescope;
      const occ = this._secondFloorAttractionOccupants.get(tel.id);
      if ((!occ || occ === pet.id) && (!Array.isArray(tel.species) || tel.species.includes(pet.species))) {
        pet.actionLabel = 'Schaut im Wintergarten fasziniert ins Gewitter';
        pet.reason = 'Beobachtet begeistert das Blitzspiel durch die Glasfront';
        this._sendPetToSecondFloorAttraction(pet, tel);
        return true;
      }
    }

    // 4. Fallback (z. B. mutiger Hund): direkt vors Wohnzimmerfenster laufen und neugierig rausschauen!
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const lookPos = this._clampSafeFloor('living', -7.85, -1.28, petRadius, 0.28);
    pet.actionLabel = 'Bestaunt fasziniert das Gewitter am Fenster';
    pet.reason = 'Schaut mutig & neugierig zum Wohnzimmerfenster hinaus';
    this._sendPetTo(pet, 'living', lookPos.x, lookPos.z, moveState, { type: 'exploreDone', room: 'living' });
    return true;
  }

  _notifyStormShelter() {
    for (const pet of this.pets) {
      if (pet.state === 'carried' || pet.state === 'stairs' || pet.state === 'jump' || pet.state === 'petted' || pet.state === 'belly') {
        continue;
      }
      const sp = pet.mind.getStormPersonality();
      if (pet.room === 'garden') {
        if (sp.isTimid && this.time >= (pet._stormComfortedUntil || 0)) {
          pet._stormScaredUntil = this.time + 22;
          this._setThought(pet, '⛈️', 'Huch, ein Blitz! Schnell verstecken!', 4.8);
          this._sendPetToStormHideout(pet);
        } else if (sp.isBold) {
          pet._stormWatchUntil = this.time + 18;
          this._setThought(pet, '⚡', 'Wow, schau mal den Blitz!', 4.6);
          this._sendPetToStormWindow(pet);
        } else {
          this._sendPetToRainShelter(pet);
        }
      } else if (sp.isTimid && this.time >= (pet._stormComfortedUntil || 0)) {
        pet._stormScaredUntil = this.time + 20;
        pet._decideCooldown = Math.min(pet._decideCooldown, 0.8);
      } else if (sp.isBold) {
        pet._stormWatchUntil = this.time + 16;
        pet._decideCooldown = Math.min(pet._decideCooldown, 0.8);
      }
    }
  }

  _triggerLightningStrike(intensity = null) {
    const safeIntensity =
      typeof intensity === 'number' && Number.isFinite(intensity)
        ? clamp(intensity, 0.72, 1.0)
        : Math.round(randRange(0.72, 1.0) * 100) / 100;

    this.emit('lightningStrike', { intensity: safeIntensity, time: this.time });
    this.unlockSticker('storm_brave');

    for (const pet of this.pets) {
      if (
        pet.state === 'carried' ||
        pet.state === 'stairs' ||
        pet.state === 'jump' ||
        pet.state === 'petted' ||
        pet.state === 'belly'
      ) {
        continue;
      }
      const sp = pet.mind.getStormPersonality();

      if (sp.isTimid && this.time >= (pet._stormComfortedUntil || 0)) {
        // Kurzes Zucken/Ducken + leichte Stimmungsdämpfung + sicheres Indoor-Versteck!
        pet.squash = 0.78;
        pet.jumpY = Math.max(pet.jumpY || 0, 0.08);
        pet.mind.happiness = clamp(pet.mind.happiness - 0.05, 0.20, 1.0);
        pet.mind.solitude = clamp(pet.mind.solitude + 0.06, 0, 0.88);
        pet._stormScaredUntil = this.time + 22.0;
        this._setThought(pet, '⛈️', 'Huch, ein Blitz! Schnell verstecken!', 5.0);
        if (this.time - (pet._lastStormLogAt ?? -60) >= 24) {
          pet._lastStormLogAt = this.time;
          this._addPetLog(pet, '⛈️', 'Erschrak beim Blitz und suchte schnell ein sicheres Versteck drinnen!');
        }
        // Falls noch nicht im geschützten Versteck -> sofort dorthin huschen!
        const alreadyHidden =
          (pet.onFurnitureUid && this.getFurnitureByUid(pet.onFurnitureUid)?.itemId === 'cardboardBox') ||
          pet._loftAttractionId === 'loft_tent' ||
          pet.elevatedSpot?.id === 'bedroom_bed';
        if (!alreadyHidden || pet.room === 'garden') {
          this._sendPetToStormHideout(pet);
        }
        this._syncPetExpression(pet);
        pet.earMood = 'flat';
        pet.tailMood = 'tucked';
      } else if (sp.isBold) {
        // Mutige / neugierige Tiere laufen begeistert ans Fenster und beobachten das Blitzspiel!
        pet.squash = 1.08;
        pet.mind.happiness = clamp(pet.mind.happiness + 0.03, 0.16, 1.0);
        pet.mind.learn('window', 0.48, this.time);
        pet._stormWatchUntil = this.time + 18.0;
        const [bIcon, bText] = Math.random() < 0.55
          ? ['⚡', 'Wow, schau mal den Blitz!']
          : ['👀', 'Spannendes Gewitter!'];
        this._setThought(pet, bIcon, bText, 4.8);
        if (this.time - (pet._lastStormLogAt ?? -60) >= 24) {
          pet._lastStormLogAt = this.time;
          this._addPetLog(pet, '⚡', 'Beobachtete voller Neugier und Faszination das Blitzspiel am Fenster!');
        }
        const alreadyAtWindow =
          pet.elevatedSpot?.id === 'window' ||
          pet._loftAttractionId === 'loft_window_left' ||
          pet._loftAttractionId === 'loft_window_right' ||
          pet._secondFloorAttractionId === 'atelier_telescope';
        if (!alreadyAtWindow || pet.room === 'garden') {
          this._sendPetToStormWindow(pet);
        }
        this._syncPetExpression(pet);
      } else if (pet.room === 'garden') {
        this._sendPetToRainShelter(pet);
      } else if (pet.state !== 'sleep') {
        this._setThought(pet, '⛈️', 'Ganz schön stürmisch draußen!', 3.4);
        this._syncPetExpression(pet);
      }
    }
  }

  _startSleepDecision(pet, options = {}) {
    if (pet.carryingBall) {
      this._dropCarriedBall(pet, { reward: false, toPlayBow: false });
    }
    if (pet.carryingItem) {
      this._dropCarriedItem(pet, { reward: false });
    }
    pet.kickLeg = false;
    const isNightWindow = this.timeMode === 'night' || this.hour >= 21.0 || this.hour < 6.0;
    const sleepPressure = pet.mind.getCircadianSleepPressure(this.hour, this.timeMode);
    const isDeepSleep = Boolean(options.isDeepSleep) || sleepPressure >= 0.58;
    const sleepDur = isDeepSleep ? randRange(26.0, 40.0) : randRange(14.5, 22.0);

    this._releaseFurniture(pet);

    // 1. Vögel schlafen bevorzugt hoch auf einer Sitzstange (birdPerch), Kratzbaum-Liegefläche oder einem Indoor-Wandregal!
    if (pet.species === 'bird') {
      const birdSpots = this.getElevatedSpotsForPet(pet).filter((s) => {
        if (s.room === 'garden' && (this.weather === 'rain' || this.weather === 'storm' || isNightWindow)) return false;
        return (
          s.itemId === 'birdPerch' ||
          s.itemId === 'scratchTower' ||
          s.id === 'shelf_mid' ||
          s.id === 'shelf_low' ||
          isBookshelfTopNode(s) ||
          s.id === 'tree_branch'
        );
      });
      birdSpots.sort((a, b) => {
        const rank = (s) => (s.itemId === 'birdPerch' ? 0 : s.itemId === 'scratchTower' ? 1 : 2);
        return rank(a) - rank(b);
      });
      if (birdSpots.length > 0) {
        this._flyBirdToElevatedSpot(pet, birdSpots[0], true);
        return;
      }
    }

    // 2. Hamster schlafen tagsüber tief im gemütlichen Pappkarton-Versteck oder Kuschelkorb!
    if (pet.species === 'hamster') {
      const box = this.furniture.find(
        (f) => f.itemId === 'cardboardBox' && this.unlockedRooms.has(f.room) && (!f.occupant || f.occupant === pet.id)
      );
      if (box) {
        box.occupant = pet.id;
        pet.onFurnitureUid = box.uid;
        pet.actionLabel = 'Kriecht zum Schlafen ins Versteck';
        pet.reason = 'Schläft als nachtaktiver Hamster tagsüber tief im Karton-Versteck';
        this._setThought(pet, '📦', 'Tagschlaf im Versteck… Zzz', 4.2);
        this._sendPetTo(pet, box.room, box.x, box.z, 'walk', {
          type: 'sleepOnFurniture',
          furnUid: box.uid,
          itemId: box.itemId,
          isDeepSleep
        });
        return;
      }
    }

    // 3. Katzen, Hunde, Kaninchen & Hamster schlafen müde/nachts sehr gern auf dem Himmelbett, der Kratzbaum-Liegefläche oder der blauen Couch!
    const bedroomBedFree =
      this.unlockedRooms.has('bedroom') &&
      (!this._elevatedOccupants.get('bedroom_bed') || this._elevatedOccupants.get('bedroom_bed') === pet.id);
    const allNodesForSleep = this.getAllSurfaceNodes();
    const freeScratchSleepSpots =
      pet.species === 'cat'
        ? allNodesForSleep.filter((s) => {
            if (s.itemId !== 'scratchTower') return false;
            if (!this.unlockedRooms.has(s.room)) return false;
            const occ = this._elevatedOccupants.get(s.id);
            return !occ || occ === pet.id;
          })
        : [];
    if (
      (pet.species === 'cat' || pet.species === 'dog' || pet.species === 'rabbit' || (pet.species === 'hamster' && bedroomBedFree)) &&
      Math.random() < (bedroomBedFree || freeScratchSleepSpots.length > 0 ? 0.72 : pet.species === 'cat' ? 0.58 : 0.36)
    ) {
      const freeSleepSpots = allNodesForSleep.filter((s) => {
        if (!this.unlockedRooms.has(s.room)) return false;
        if (Array.isArray(s.species) && !s.species.includes(pet.species)) return false;
        const occ = this._elevatedOccupants.get(s.id);
        if (occ && occ !== pet.id) return false;
        if (isCouchSeatNode(s) || s.id === 'bedroom_bed' || s.itemId === 'loftCushions') return true;
        return pet.species === 'cat' && (s.itemId === 'scratchTower' || s.id === 'shelf_low' || s.id === 'shelf_mid');
      });
      // Bevorzuge Himmelbett oder Kratzbaum-Liegeflächen, wenn frei!
      const canopySpot = freeSleepSpots.find((s) => s.id === 'bedroom_bed');
      const chosenScratch = freeScratchSleepSpots.length > 0 ? pickRandom(freeScratchSleepSpots) : null;
      const chosenSpot =
        chosenScratch && Math.random() < 0.45
          ? chosenScratch
          : canopySpot && Math.random() < 0.58
            ? canopySpot
            : pickRandom(freeSleepSpots);
      if (chosenSpot) {
        const plan = findClimbPlan(
          pet.elevatedSpot?.id || null,
          chosenSpot.id,
          pet.species,
          allNodesForSleep,
          this._elevatedOccupants,
          pet.id,
          { startX: pet.x, startZ: pet.z, startRoom: pet.room }
        );
        if (plan) {
          pet.actionLabel =
            chosenSpot.id === 'bedroom_bed'
              ? 'Macht sich auf den Weg ins weiche Himmelbett'
              : chosenSpot.itemId === 'scratchTower'
                ? 'Klettert zum Nickerchen auf die Kratzbaum-Liegefläche'
                : `Sucht ${chosenSpot.label} zum Schlafen`;
          pet.reason =
            chosenSpot.id === 'bedroom_bed'
              ? 'Will im Traum-Schlafzimmer auf der kuscheligen Steppdecke besonders tief schlafen'
              : chosenSpot.itemId === 'scratchTower'
                ? 'Möchte sich gemütlich auf der Kratzbaum-Liegefläche ausruhen (+25 % Energie!)'
                : `Möchte sich gemütlich ${chosenSpot.label.toLowerCase()} zusammenrollen`;
          this._setThought(
            pet,
            chosenSpot.itemId === 'scratchTower' ? '😴' : chosenSpot.icon || '💤',
            chosenSpot.id === 'bedroom_bed'
              ? 'Ab ins weiche Himmelbett!'
              : chosenSpot.itemId === 'scratchTower'
                ? 'Nickerchen auf der Liegefläche!'
                : 'Gemütliches Plätzchen…',
            4.2
          );
          this._executeClimbPlan(pet, plan, {
            moveState: 'walk',
            onArrive: { type: 'landOnSpot', forceSleep: true }
          });
          return;
        }
      }
    }

    // 4. Bestes freies Schlafmöbel suchen (Hunde lieben besonders ihr Indoor-Körbchen!)
    let bestFurn = null;
    let bestDist = Infinity;
    for (const furn of this.furniture) {
      if (!SLEEP_FURNITURE_IDS.has(furn.itemId)) continue;
      if (!this.unlockedRooms.has(furn.room)) continue;
      if (furn.occupant && furn.occupant !== pet.id) continue;
      if (furn.itemId === 'gardenSwing' && (this.weather === 'rain' || this.weather === 'storm' || isNightWindow || this.season === 'winter')) continue;
      const indoorPref = furn.room === 'garden' && isNightWindow ? 12 : 0;
      const d = distXZ(pet.x, pet.z, furn.x, furn.z) + (furn.room === pet.room ? 0 : 4) + indoorPref;
      if (d < bestDist) {
        bestDist = d;
        bestFurn = furn;
      }
    }

    if (bestFurn) {
      pet.actionLabel = isNightWindow ? 'Geht ins Körbchen zum Nachtschlaf' : 'Sucht sein Kuschelbett';
      pet.reason = isNightWindow ? 'Es ist Schlafenszeit – ab ins weiche Körbchen!' : 'Ist müde und sucht sich einen weichen Schlafplatz';
      this._setThought(pet, '💤', isNightWindow ? 'Gute Nacht… Zzz' : 'Zeit für ein Nickerchen...', 4.0);
      this._sendPetToSleepFurniture(pet, bestFurn, 'walk', {
        type: 'sleepOnFurniture',
        furnUid: bestFurn.uid,
        itemId: bestFurn.itemId,
        isDeepSleep
      });
      return;
    }

    // 5. Alternativ: sonniger Platz am Tag oder weicher freier Teppichplatz (Anti-Clipping!)
    const isSummerMidday = this.season === 'summer' && this.weather === 'sunny' && this.hour >= 10.5 && this.hour <= 17.5;
    if (!isNightWindow && !isSummerMidday && this.hour >= 8 && this.hour <= 17 && this.weather === 'sunny') {
      const spots = SUN_SPOTS.filter((s) => this.unlockedRooms.has(s.room) && !(this.season === 'winter' && s.room === 'garden'));
      const spot = pickRandom(spots);
      if (spot) {
        pet.actionLabel = 'Sucht einen Sonnenplatz';
        pet.reason = 'Möchte ein warmes Sonnen-Schläfchen halten';
        this._setThought(pet, '☀️', 'Sonnen-Schläfchen...', 3.8);
        this._sendPetTo(pet, spot.room, spot.x, spot.z, 'walk', { type: 'sleepSpot', isDeepSleep });
        return;
      }
    }

    // Direkt im Raum auf einem garantierten Freiraum einrollen (kein Clipping mit Möbeln/Tieren!)
    const startFloorSleep = () => {
      pet.state = 'sleep';
      pet.waypoints = [];
      pet.stateTimer = sleepDur;
      pet._sleepZzzAcc = 1.4;
      pet.actionLabel = isNightWindow ? 'Schläft tief & friedlich' : 'Schlummert selig';
      pet.reason = isNightWindow ? 'Schläft tief durch die Nacht und träumt süß' : 'Ruht sich aus und tankt neue Energie';
      this._setThought(pet, '💤', 'Zzz...', 4.5);
    };

    const clear = this.findClearSpotForPose(pet, 0.85);
    if (clear.moved && !pet.elevatedSpot) {
      this._startPoseGlide(pet, clear.x, clear.z, 0.25, startFloorSleep);
    } else {
      startFloorSleep();
    }
  }

  _countNearbyAwakePets(pet, radius = 2.8) {
    if (!pet) return 0;
    let count = 0;
    for (const other of this.pets) {
      if (other.id === pet.id) continue;
      if (other.room !== pet.room) continue;
      if (other.state === 'sleep' || other.state === 'stairs') continue;
      if (distXZ(pet.x, pet.z, other.x, other.z) <= radius) {
        count++;
      }
    }
    return count;
  }

  _countPetsInRoom(roomId, excludePetId = null) {
    let count = 0;
    for (const other of this.pets) {
      if (excludePetId && other.id === excludePetId) continue;
      if (other.room === roomId || other.target?.room === roomId) {
        count++;
      }
    }
    return count;
  }

  _assignStairLane(pet, dir) {
    const safeDir = dir >= 0 ? 1 : -1;
    const sameLanes = [];
    let hasOncoming = false;
    for (const other of this.pets) {
      if (other.id === pet.id) continue;
      const otherOnStairs = other.state === 'stairs' || other.waypoints[0]?.kind === 'stairs';
      if (!otherOnStairs) continue;
      const otherDir =
        other.stairDir !== 0
          ? other.stairDir
          : other.waypoints[0] && typeof other.waypoints[0].y === 'number'
            ? (other.waypoints[0].y - other.y >= 0 ? 1 : -1)
            : 0;
      if (otherDir === -safeDir) {
        hasOncoming = true;
      } else if (otherDir === safeDir) {
        sameLanes.push(other._stairLaneOffset || 0);
      }
    }

    let chosen;
    if (safeDir > 0) {
      // Aufstieg: Standard -0.16 (bei Gegenverkehr klare Gegenspur -0.18!), sonst abwechselnd -0.16 / +0.16 / 0.0
      if (hasOncoming) {
        chosen = -0.18;
      } else {
        const candidates = [-0.16, 0.16, 0.0];
        let bestLane = -0.16;
        let bestUsage = Infinity;
        for (const lane of candidates) {
          const usage = sameLanes.filter((l) => Math.abs(l - lane) < 0.09).length;
          if (usage < bestUsage) {
            bestUsage = usage;
            bestLane = lane;
          }
        }
        chosen = bestLane;
      }
    } else {
      // Abstieg: klare Gegenspur +0.20 zum Aufstieg (-0.18)!
      if (hasOncoming) {
        chosen = 0.20;
      } else {
        const candidates = [0.20, 0.0, -0.16];
        let bestLane = 0.20;
        let bestUsage = Infinity;
        for (const lane of candidates) {
          const usage = sameLanes.filter((l) => Math.abs(l - lane) < 0.09).length;
          if (usage < bestUsage) {
            bestUsage = usage;
            bestLane = lane;
          }
        }
        chosen = bestLane;
      }
    }

    pet._stairLaneOffset = chosen;
    return chosen;
  }

  _enterElevatedRetreat(pet, spot) {
    pet.isRetreating = true;
    pet._retreatSpotId = spot?.id || null;
    const dur = randRange(8.5, 13.5);
    const shouldSleep = pet.mind.energy < 0.56 || pet.mind.solitude > 0.58 || Math.random() < 0.55;
    pet.state = shouldSleep ? 'sleep' : 'idle';
    pet.stateTimer = dur;
    pet._sleepZzzAcc = 1.4;
    pet.yaw =
      spot?.id === 'window'
        ? Math.PI
        : isBookshelfTopNode(spot)
          ? Math.PI * 0.5 + (spot?.rot || 0)
          : 0;
    pet.actionLabel = 'Genießt ungestört die Ruhe hoch oben';
    pet.reason = `Erholt sich ungestört ${spot?.label ? `(${spot.label})` : 'hoch oben'}`;
    this._setThought(
      pet,
      spot?.isWallShelf || isBookshelfTopNode(spot) ? '🪵' : '🌿',
      spot?.isWallShelf || isBookshelfTopNode(spot)
        ? 'Auf dem Regal hab ich meine Ruhe!'
        : 'Endlich ganz in Ruhe durchatmen…',
      5.2
    );
    pet._activeAction = {
      type: 'finishRetreat',
      spotId: spot?.id || null,
      topic: spot?.topic || 'retreat',
      elevated: true
    };
    this._addPetLog(pet, '🌿', `Zog sich für wohlverdiente Ruhe zurück (${spot?.label || 'hoch oben'}).`);
  }

  _sendPetToLoftAttraction(pet, attr, opts = {}) {
    const resolved = this._resolveLoftAttraction(attr);
    if (!pet || !resolved) return false;
    const targetRoom = resolved.room || 'loft';
    if (!this.unlockedRooms.has(targetRoom)) return false;
    const isRetreat = Boolean(opts.isRetreat);
    const offsetX = typeof opts.offsetX === 'number' ? opts.offsetX : 0;

    this._releaseFurniture(pet);
    pet.socialTarget = null;
    pet.isRetreating = isRetreat;
    pet._loftAttractionId = resolved.id;
    pet._lastLoftAttractionId = resolved.id;
    if (!this._loftAttractionOccupants.has(resolved.id)) {
      this._loftAttractionOccupants.set(resolved.id, pet.id);
    }

    const destX =
      typeof resolved.approachX === 'number'
        ? resolved.approachX
        : resolved.x + offsetX;
    const destZ =
      typeof resolved.approachZ === 'number'
        ? resolved.approachZ
        : typeof resolved.standZ === 'number'
          ? resolved.standZ
          : resolved.z;

    if (isRetreat) {
      pet.actionLabel = 'Zieht sich in Ruhe zurück';
      pet.reason = opts.reason || `Sucht ungestörte Ruhe (${resolved.label})`;
      if (resolved.id === 'loft_tent') {
        this._setThought(pet, '🎪', 'Im Tipi ist es schön still…', 4.6);
      } else if (resolved.id === 'loft_cushion_fort') {
        this._setThought(pet, '🛋️', 'In der Kissenburg hab ich meine Ruhe…', 4.6);
      } else if (resolved.kind === 'lookout') {
        this._setThought(pet, '🪟', 'Hoch oben am Fenster durchatmen…', 4.6);
      } else {
        this._setThought(pet, '🌿', 'Brauche kurz meine Ruhe – ab nach oben!', 4.6);
      }
    } else if (resolved.id === 'loft_mobile') {
      pet.actionLabel = 'Spielt begeistert am Feder-Spielbogen';
      pet.reason = 'Möchte mit dem schwingenden Feder-Spielbogen spielen';
      this._setThought(pet, '🧶', 'Das schwingende Wollknäuel!', 4.2);
    } else if (resolved.id === 'loft_musicbox') {
      pet.actionLabel = 'Lauscht fasziniert der Spieluhr';
      pet.reason = this.loftMusicBoxActive
        ? 'Die verträumte Melodie der Dachboden-Spieluhr lockt neugierig an'
        : 'Möchte die geheimnisvolle Spieluhr im Dachboden erkunden';
      this._setThought(
        pet,
        '🎵',
        this.loftMusicBoxActive ? 'Was für eine schöne Melodie oben!' : 'Schau mal, die Spieluhr!',
        4.4
      );
    } else if (resolved.id === 'loft_tent') {
      pet.actionLabel = 'Schlüpft ins Kuschel-Tipi';
      pet.reason = 'Möchte es sich im gemütlichen Kuschel-Tipi bequem machen';
      this._setThought(pet, '🎪', 'Ab ins Kuschel-Tipi!', 4.2);
    } else if (resolved.id === 'loft_cushion_fort') {
      pet.actionLabel = 'Kuschelt sich in die Kissenburg';
      pet.reason = 'Möchte in der weichen Kuschel-Kissenburg schlummern';
      this._setThought(pet, '🛋️', 'So weiche Kissen!', 4.2);
    } else {
      pet.actionLabel = `Späht neugierig (${resolved.label})`;
      pet.reason = 'Möchte vom Giebelfenster aus hoch über die Wolken schauen';
      this._setThought(pet, '🪟', 'Beste Aussicht über den Wolken!', 4.2);
    }

    const moveState =
      !isRetreat && resolved.id === 'loft_mobile' && pet.mind.energy > 0.45 && pet.room === targetRoom
        ? 'gallop'
        : 'walk';

    this._sendPetTo(pet, targetRoom, destX, destZ, moveState, {
      type: 'loftAttractionArrive',
      attraction: resolved,
      furnUid: resolved.furnUid || null,
      isRetreat
    });
    return true;
  }

  _enterLoftAttractionPose(pet, attr, isRetreat = false) {
    const resolved = this._resolveLoftAttraction(attr);
    if (!pet || !resolved) {
      if (pet) {
        pet.isRetreating = false;
        pet._loftAttractionId = null;
        pet.state = 'idle';
        pet.stateTimer = 1.0;
      }
      return;
    }
    const targetRoom = resolved.room || 'loft';
    const floorY = resolved.floorY ?? (ROOMS[targetRoom]?.floorY ?? 0);
    pet.room = targetRoom;
    pet._loftAttractionId = resolved.id;
    pet._lastLoftAttractionId = resolved.id;
    this._loftAttractionOccupants.set(resolved.id, pet.id);
    pet.isRetreating = Boolean(isRetreat);

    const dur = isRetreat ? randRange(22.0, 34.0) : randRange(14.0, 24.0);
    const sleepDur = isRetreat ? randRange(40.0, 62.0) : randRange(35.0, 55.0);

    if (resolved.id === 'loft_window_left' || resolved.id === 'loft_window_right') {
      pet.elevatedSpot = resolved;
      this._elevatedOccupants.set(resolved.id, pet.id);
      pet.x = resolved.x;
      pet.y = resolved.y;
      pet.z = resolved.z;
      pet.yaw = resolved.id === 'loft_window_left' ? -Math.PI * 0.5 : Math.PI * 0.5;
      pet.state = isRetreat && pet.mind.energy < 0.45 ? 'sleep' : 'playObject';
      pet.stateTimer = pet.state === 'sleep' ? sleepDur : dur;
      pet.actionLabel = isRetreat
        ? `Genießt ungestört die Ruhe (${resolved.label})`
        : `Beobachtet hoch oben die Wolken (${resolved.label})`;
      pet.reason = isRetreat
        ? 'Atmet in aller Stille am hohen Giebelfenster durch'
        : 'Genießst den traumhaften Ausblick aus dem Giebelfenster';
      this._setThought(
        pet,
        '🪟',
        isRetreat ? 'Hier oben bin ich ganz für mich…' : 'So weit kann ich sehen!',
        4.8
      );
      pet._activeAction = {
        type: isRetreat ? 'finishRetreat' : 'finishLoftAttraction',
        attractionId: resolved.id,
        topic: 'window',
        elevated: true
      };
      this._addPetLog(pet, '🪟', `Genoss den hohen Ausblick: ${resolved.label}.`);
      return;
    }

    if (resolved.id === 'loft_cushion_fort') {
      pet.elevatedSpot = resolved;
      this._elevatedOccupants.set(resolved.id, pet.id);
      if (resolved.furnUid) {
        const furn = this.getFurnitureByUid(resolved.furnUid);
        if (furn) furn.occupant = pet.id;
        pet.onFurnitureUid = resolved.furnUid;
      }
      pet.x = resolved.x;
      pet.y = resolved.y;
      pet.z = resolved.z;
      pet.yaw = 0.35;
      pet.state = isRetreat || pet.mind.energy < 0.62 ? 'sleep' : 'playObject';
      pet.stateTimer = pet.state === 'sleep' ? sleepDur : dur;
      pet._sleepZzzAcc = 1.4;
      pet.actionLabel = isRetreat
        ? 'Erholt sich ungestört in der Kissenburg'
        : 'Kuschelt selig in der Kissenburg';
      pet.reason = 'Liegt weich gebettet zwischen den flauschigen Kissen';
      this._setThought(
        pet,
        '🛋️',
        isRetreat ? 'In der Kissenburg ist es so still…' : 'Flausch-Paradies! Zzz…',
        5.0
      );
      pet._activeAction = {
        type: isRetreat ? 'finishRetreat' : 'finishLoftAttraction',
        attractionId: resolved.id,
        furnUid: resolved.furnUid || null,
        topic: 'cushion',
        elevated: true
      };
      this._addPetLog(pet, '🛋️', 'Kuschelte sich selig in die Kuschel-Kissenburg.');
      return;
    }

    if (resolved.id === 'loft_tent') {
      const tentFurn = resolved.furnUid ? this.getFurnitureByUid(resolved.furnUid) : null;
      if (tentFurn) {
        tentFurn.occupant = pet.id;
        pet.onFurnitureUid = tentFurn.uid;
      }
      pet.x = resolved.x;
      pet.y = getFloorHeightAt(targetRoom, resolved.x, resolved.z, tentFurn);
      pet.z = resolved.z;
      pet.yaw = tentFurn?.rot || 0;
      pet.state = isRetreat || pet.mind.energy < 0.65 ? 'sleep' : 'idle';
      pet.stateTimer = pet.state === 'sleep' ? sleepDur : dur;
      pet._sleepZzzAcc = 1.4;
      pet.actionLabel = isRetreat ? 'Genießt die Stille im Kuschel-Tipi' : 'Kuschelt im Kuschel-Tipi';
      pet.reason = 'Fühlt sich im geschützten Kuschel-Tipi rundum geborgen';
      this._setThought(
        pet,
        '🎪',
        isRetreat ? 'Im Tipi ist es schön still…' : 'Mein gemütliches Geheim-Tipi!',
        5.0
      );
      pet._activeAction = {
        type: isRetreat ? 'finishRetreat' : 'finishLoftAttraction',
        attractionId: resolved.id,
        furnUid: resolved.furnUid || null,
        topic: 'loft',
        elevated: false
      };
      this._addPetLog(pet, '🎪', 'Schlüpfte ins Kuschel-Tipi und genoss die Ruhe.');
      return;
    }

    if (resolved.id === 'loft_mobile') {
      const mobileFurn = resolved.furnUid ? this.getFurnitureByUid(resolved.furnUid) : null;
      if (mobileFurn) {
        mobileFurn.occupant = pet.id;
        pet.onFurnitureUid = mobileFurn.uid;
      }
      pet.yaw = Math.atan2((resolved.targetX ?? resolved.x) - pet.x, (resolved.targetZ ?? resolved.z) - pet.z);
      pet.state = 'playObject';
      pet.stateTimer = randRange(12.0, 20.0);
      pet.jumpY = 0.28;
      pet.squash = 1.18;
      pet.actionLabel = 'Spielt begeistert am Feder-Spielbogen';
      pet.reason = 'Tippt voller Begeisterung die schwingenden Federn am Spielbogen an';
      this._setThought(pet, '🧶', 'Hopp! Das schwingt so toll!', 4.4);
      this.emit('loftMobileSwung', {
        petId: pet.id,
        petName: pet.name,
        furnUid: resolved.furnUid || null,
        room: targetRoom,
        x: resolved.targetX ?? resolved.x,
        y: floorY + 0.80,
        z: resolved.targetZ ?? resolved.z,
        byPlayer: false
      });
      this.emit('particles', { kind: 'sparkles', x: resolved.targetX ?? resolved.x, y: floorY + 0.70, z: resolved.targetZ ?? resolved.z, count: 8 });
      this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', mood: 'excited', x: pet.x, y: pet.y, z: pet.z });
      this.recordQuestEvent('play', 1);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.09, 0.34, 1.0);
      pet._activeAction = {
        type: 'finishLoftAttraction',
        attractionId: resolved.id,
        furnUid: resolved.furnUid || null,
        topic: 'toy',
        elevated: false
      };
      this._addPetLog(pet, '🧶', 'Spielte begeistert am Feder-Spielbogen!');
      return;
    }

    if (resolved.id === 'loft_musicbox') {
      pet.yaw = Math.atan2((resolved.targetX ?? resolved.x) - pet.x, (resolved.targetZ ?? resolved.z) - pet.z);
      pet.state = pet.species === 'dog' ? 'sitWait' : 'playObject';
      pet.stateTimer = randRange(13.0, 21.0);
      const tappedMusicBox = !this.loftMusicBoxActive && Math.random() < 0.58;
      if (tappedMusicBox) {
        this.loftMusicBoxActive = true;
        this._loftMusicBoxUntil = this.time + 10.5;
        pet.jumpY = 0.14;
        pet.squash = 1.12;
        this.emit('loftMusicBoxPlayed', {
          petId: pet.id,
          petName: pet.name,
          x: attr.targetX ?? attr.x,
          y: 4.95,
          z: attr.targetZ ?? attr.z,
          byPlayer: false
        });
      }
      pet.actionLabel = tappedMusicBox ? 'Tippt die Spieluhr an & lauscht!' : 'Lauscht fasziniert der Spieluhr';
      pet.reason = tappedMusicBox
        ? 'Hat die Dachboden-Spieluhr neugierig mit der Pfote angestupst und lauscht der Melodie'
        : 'Legt den Kopf schief und lauscht der zauberhaften Dachboden-Spieluhr';
      this._setThought(
        pet,
        '🎵',
        tappedMusicBox
          ? '*Tipp!* Kling-klang, ich hab sie gestartet!'
          : this.loftMusicBoxActive
            ? 'So eine schöne Melodie… ♪'
            : 'Kling-klang, wie zauberhaft!',
        4.8
      );
      this.emit('particles', { kind: 'note', x: attr.targetX ?? attr.x, y: 4.95, z: attr.targetZ ?? attr.z, count: tappedMusicBox ? 6 : 4 });
      pet.mind.happiness = clamp(pet.mind.happiness + (tappedMusicBox ? 0.10 : 0.07), 0.34, 1.0);
      pet._activeAction = {
        type: 'finishLoftAttraction',
        attractionId: attr.id,
        topic: 'music',
        elevated: false
      };
      this._addPetLog(
        pet,
        '🎵',
        tappedMusicBox
          ? 'Tippte neugierig die Dachboden-Spieluhr mit der Pfote an und lauschte vergnügt!'
          : 'Lauschte fasziniert an der Dachboden-Spieluhr.'
      );
    }
  }

  _sendPetToSecondFloorAttraction(pet, attr) {
    if (!pet || !attr || !this.unlockedRooms.has(attr.room)) return false;
    this._releaseFurniture(pet);
    pet.socialTarget = null;
    pet._secondFloorAttractionId = attr.id;
    pet._lastSecondFloorAttractionId = attr.id;
    if (!this._secondFloorAttractionOccupants) {
      this._secondFloorAttractionOccupants = new Map();
    }
    if (!this._secondFloorAttractionOccupants.has(attr.id)) {
      this._secondFloorAttractionOccupants.set(attr.id, pet.id);
    }

    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const dest = this._clampSafeFloor(attr.room, attr.x, attr.z, petRadius, 0.28);

    if (attr.id === 'bedroom_moonlamp') {
      pet.actionLabel = 'Geht zum warmen Halbmond-Nachtlicht';
      pet.reason = 'Möchte im Traum-Schlafzimmer neben dem sanften Mondlicht dösen & staunen';
      this._setThought(pet, '🌙', 'Ab zum warmen Mondlicht…', 4.2);
    } else if (attr.id === 'bedroom_closet') {
      pet.actionLabel = 'Schnüffelt Richtung Socken-Schrank';
      pet.reason = 'Wittert geheimnisvolle Socken im Traum-Schlafzimmer!';
      this._setThought(pet, '🧦', 'Riecht nach geheimen Socken!', 4.2);
    } else if (attr.id === 'atelier_terrarium') {
      pet.actionLabel = 'Läuft zum Glühwürmchen-Terrarium';
      pet.reason = 'Ist ganz fasziniert von den leuchtenden Glühwürmchen im Seifenblasen-Atelier';
      this._setThought(pet, '✨', 'Ooh, leuchtende Glühwürmchen!', 4.2);
    } else if (attr.id === 'atelier_telescope') {
      pet.actionLabel = 'Späht zum Wintergarten-Fenster & Teleskop';
      pet.reason = 'Möchte im 2. Stock durchs hohe Bogenfenster weit übers Tal schauen';
      this._setThought(pet, '🪟', 'Blick über die Berge!', 4.2);
    } else if (attr.id === 'atelier_bubble_machine') {
      pet.actionLabel = 'Untersucht die Seifenblasen-Maschine';
      pet.reason = 'Ist ganz neugierig auf die magische Seifenblasen-Maschine im Atelier';
      this._setThought(pet, '🫧', 'Wie funktioniert die Blasen-Maschine?', 4.2);
    } else {
      pet.actionLabel = `Erkundet ${attr.label}`;
      pet.reason = `Schaut sich neugierig um (${attr.label})`;
      this._setThought(pet, attr.icon || '✨', attr.label, 4.0);
    }

    const moveState = pet.species === 'bird' ? 'fly' : 'walk';
    this._sendPetTo(pet, attr.room, dest.x, dest.z, moveState, {
      type: 'secondFloorAttractionArrive',
      attraction: attr
    });
    return true;
  }

  _enterSecondFloorAttractionPose(pet, attr) {
    if (!pet || !attr) return;
    pet.room = attr.room;
    pet._secondFloorAttractionId = attr.id;
    pet._lastSecondFloorAttractionId = attr.id;
    if (!this._secondFloorAttractionOccupants) {
      this._secondFloorAttractionOccupants = new Map();
    }
    this._secondFloorAttractionOccupants.set(attr.id, pet.id);
    if (typeof attr.targetX === 'number' && typeof attr.targetZ === 'number') {
      pet.yaw = Math.atan2(attr.targetX - pet.x, attr.targetZ - pet.z);
    }

    if (attr.id === 'bedroom_moonlamp') {
      const doze = pet.mind.energy < 0.54 || this.timeMode === 'night' || this.hour >= 20.5 || this.hour < 6.0;
      pet.state = doze ? 'sleep' : 'sitWait';
      pet.stateTimer = doze ? randRange(35.0, 58.0) : randRange(14.0, 22.0);
      pet._sleepZzzAcc = 1.4;
      pet.actionLabel = doze ? 'Döst friedlich im Mondlicht' : 'Staunt im warmen Halbmond-Licht';
      pet.reason = 'Genießt das sanfte, goldene Leuchten des Halbmond-Nachtlichts';
      this._setThought(pet, '🌙', 'So schönes Mondlicht!', 5.0);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
      pet.mind.solitude = clamp(pet.mind.solitude - 0.14, 0, 1);
      this.emit('particles', { kind: 'sparkles', x: attr.targetX ?? -8.1, y: 9.25, z: attr.targetZ ?? -1.15, count: 6, color: '#ffe89e' });
      pet._activeAction = { type: 'finishSecondFloorAttraction', attractionId: attr.id, topic: 'cushion' };
      this._addPetLog(pet, '🌙', 'Döste und staunte selig neben dem warmen Halbmond-Nachtlicht.');
      return;
    }

    if (attr.id === 'bedroom_closet') {
      pet.state = pet.species === 'dog' ? 'sniffTrail' : 'playObject';
      pet.stateTimer = randRange(12.0, 19.0);
      pet.jumpY = 0.12;
      pet.squash = 1.12;
      pet.actionLabel = 'Schnüffelt & kratzt am Socken-Schrank';
      pet.reason = 'Hat spannende Socken-Spuren vor dem geheimen Schrank erschnüffelt!';
      this._setThought(pet, '🧦', 'Riecht nach geheimen Socken!', 4.8);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
      pet.mind.play = clamp(pet.mind.play - 0.10, 0.08, 1.0);
      this.emit('particles', { kind: 'sparkles', x: attr.targetX ?? -2.55, y: 8.85, z: -1.52, count: 6, color: '#ffd994' });
      this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', mood: 'curious', x: pet.x, y: pet.y, z: pet.z });
      pet._activeAction = { type: 'finishSecondFloorAttraction', attractionId: attr.id, topic: 'explore' };
      this._addPetLog(pet, '🧦', 'Schnüffelte neugierig am geheimen Socken-Schrank im 2. Stock.');
      return;
    }

    if (attr.id === 'atelier_terrarium') {
      pet.state = pet.species === 'dog' ? 'sitWait' : 'playObject';
      pet.stateTimer = randRange(14.0, 22.0);
      pet.actionLabel = 'Staunt über die Glühwürmchen';
      pet.reason = 'Sitzt völlig fasziniert vor der leuchtenden Glaskuppel mit den Glühwürmchen';
      this._setThought(pet, '✨', 'Faszinierende Glühwürmchen!', 5.0);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.10, 0.34, 1.0);
      pet.mind.play = clamp(pet.mind.play - 0.08, 0.08, 1.0);
      this.emit('particles', { kind: 'sparkles', x: attr.targetX ?? 5.15, y: 9.25, z: attr.targetZ ?? 0.45, count: 8, color: '#d4ff78' });
      pet._activeAction = { type: 'finishSecondFloorAttraction', attractionId: attr.id, topic: 'explore' };
      this._addPetLog(pet, '✨', 'Saß fasziniert vor dem Glühwürmchen-Terrarium im Atelier.');
      return;
    }

    if (attr.id === 'atelier_telescope') {
      pet.state = pet.species === 'bird' ? 'sing' : 'playObject';
      pet.stateTimer = randRange(14.0, 22.0);
      pet.actionLabel = 'Schaut durchs Wintergarten-Fenster';
      pet.reason = 'Genießt den weiten Panoramablick über Tal & Berge am Sternen-Teleskop';
      this._setThought(pet, '🪟', 'Blick über die Berge!', 4.8);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
      this.emit('particles', { kind: 'sparkles', x: attr.targetX ?? 3.85, y: 9.35, z: attr.targetZ ?? -1.75, count: 5, color: '#c4e8ff' });
      pet._activeAction = { type: 'finishSecondFloorAttraction', attractionId: attr.id, topic: 'window' };
      this._addPetLog(pet, '🪟', 'Blickte verträumt durchs Wintergarten-Fenster über die Berge.');
      return;
    }

    if (attr.id === 'atelier_bubble_machine') {
      pet.state = 'playObject';
      pet.stateTimer = randRange(12.0, 20.0);
      pet.jumpY = 0.14;
      pet.actionLabel = 'Beschnuppert die Seifenblasen-Maschine';
      pet.reason = 'Untersucht neugierig den glitzernden Zauberkessel der Seifenblasen-Maschine';
      this._setThought(pet, '🫧', 'Wie funktioniert die Blasen-Maschine?', 4.8);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.07, 0.34, 1.0);
      this.emit('particles', { kind: 'sparkles', x: attr.targetX ?? 1.55, y: 9.05, z: attr.targetZ ?? -1.55, count: 6, color: '#9ee8ff' });
      // Verspielte Tiere stupsen sie gelegentlich sogar kurz an -> echte emergente Seifenblasen-Party!
      if (!this.bubbleMachineActive && (pet.species === 'cat' || pet.species === 'dog') && Math.random() < 0.28) {
        this.bubbleMachineActive = true;
        this._bubbleMachineUntil = this.time + 9.0;
        this._setThought(pet, '🫧', '*Stups!* Hui, Seifenblasen!!', 4.6);
        this.emit('bubbleMachineStarted', {
          x: SECOND_FLOOR_COORDS.bubbleMachine.x,
          y: SECOND_FLOOR_COORDS.bubbleMachine.y,
          z: SECOND_FLOOR_COORDS.bubbleMachine.z,
          duration: 9.0,
          byPetId: pet.id
        });
        this.emit('stateChanged', { reason: 'bubbleMachineStarted', active: true });
      }
      pet._activeAction = { type: 'finishSecondFloorAttraction', attractionId: attr.id, topic: 'toy' };
      this._addPetLog(pet, '🫧', 'Beschnupperte neugierig die magische Seifenblasen-Maschine im Atelier.');
    }
  }

  _startRetreatDecision(pet, retreatEval = null) {
    if (!pet) return false;
    const isCat = pet.species === 'cat';
    const options = [];

    // 1. Kuschel-Rückzugsorte (Tipi, Kissenburg, Dachboden-Giebelfenster) – dynamisch nach aktuellem Raum!
    const loftAttrIds = ['loft_tent', 'loft_cushion_fort', 'loft_window_left', 'loft_window_right'];
    for (const id of loftAttrIds) {
      const attr = this._resolveLoftAttraction(id);
      if (!attr) continue;
      if ((this.weather === 'rain' || this.weather === 'storm') && attr.room === 'garden') continue;
      if (Array.isArray(attr.species) && !attr.species.includes(pet.species)) continue;
      const occ = this._loftAttractionOccupants.get(attr.id);
      if (occ && occ !== pet.id) continue;
      const attrRoomCrowd = this._countPetsInRoom(attr.room, pet.id);
      let score = 0.65 - attrRoomCrowd * 0.60 + (retreatEval?.preferLoft && attr.room === 'loft' ? 0.55 : 0.15);
      if (id === 'loft_tent') score += isCat ? 1.15 : 1.05;
      else if (id === 'loft_cushion_fort') score += isCat ? 1.05 : 1.00;
      else score += isCat ? 0.92 : pet.species === 'bird' ? 0.95 : 0.72;
      score += randRange(-0.08, 0.08);
      options.push({ kind: 'loftAttraction', attraction: attr, room: attr.room, score });
    }

    // 2. Hohe Rückzugsplätze (Wandregale, Bücherregal, Couch-Lehne, Fensterbank, Kratzbaum-Spitze)
    const elevatedSpots = this.getElevatedSpotsForPet(pet);
    const livingCrowd = this._countPetsInRoom('living', pet.id);
    for (const spot of elevatedSpots) {
      if (spot.isStairPerch) continue;
      if (spot.id === 'tree_branch' && (this.weather === 'rain' || this.weather === 'storm')) continue;
      const isCatRetreatSpot =
        spot.id === 'shelf_mid' ||
        spot.id === 'shelf_low' ||
        isBookshelfTopNode(spot) ||
        isCouchBackNode(spot) ||
        spot.id === 'window' ||
        spot.itemId === 'scratchTower';
      const isBirdRetreatSpot =
        pet.species === 'bird' &&
        (isBookshelfTopNode(spot) || spot.id === 'shelf_mid' || spot.itemId === 'birdPerch' || spot.itemId === 'scratchTower' || spot.id === 'tree_branch');
      if (!isCatRetreatSpot && !isBirdRetreatSpot) continue;

      const crowdInSpotRoom = spot.room === 'living' ? livingCrowd : this._countPetsInRoom(spot.room, pet.id);
      // Erhöhte Plätze liegen ÜBER dem Boden-Trubel -> Boden-Gedränge schmälert ihre Ruhe nur minimal!
      let score = 0.78 - crowdInSpotRoom * 0.14;
      if (spot.id === 'shelf_mid') score += 1.04;
      else if (isBookshelfTopNode(spot)) score += 1.00;
      else if (spot.itemId === 'scratchTower' && spot.tier === 'top') score += 1.06;
      else if (spot.itemId === 'scratchTower' && spot.tier === 'mid') score += 0.96;
      else if (spot.id === 'shelf_low') score += 0.90;
      else if (isCouchBackNode(spot)) score += 0.84;
      else if (spot.id === 'window') score += 0.82;
      else score += 0.90;
      score += randRange(-0.08, 0.08);
      options.push({ kind: 'elevated', spot, room: spot.room, score });
    }

    // 3. Ruhige Kissen / Körbchen / Pappkartons abseits vom Trubel
    for (const furn of this.furniture) {
      if (!this.unlockedRooms.has(furn.room)) continue;
      if ((this.weather === 'rain' || this.weather === 'storm') && furn.room === 'garden') continue;
      if (furn.occupant && furn.occupant !== pet.id) continue;
      if (!SLEEP_FURNITURE_IDS.has(furn.itemId) && furn.itemId !== 'cardboardBox') continue;
      const item = SHOP_ITEM_MAP.get(furn.itemId);
      if (!item) continue;
      const crowdInFurnRoom = this._countPetsInRoom(furn.room, pet.id);
      let score = 0.42 - crowdInFurnRoom * 0.58 + (furn.room !== pet.room ? 0.25 : 0);
      if (furn.itemId === 'cardboardBox' && (isCat || pet.species === 'rabbit' || pet.species === 'hamster')) {
        score += 0.68;
      } else {
        score += 0.62;
      }
      score += randRange(-0.08, 0.08);
      options.push({ kind: 'furniture', furn, item, room: furn.room, score });
    }

    if (options.length === 0) {
      // Fallback: ruhigste Ecke im ruhigsten Raum
      const rooms = [...this.unlockedRooms].filter((r) => !((this.weather === 'rain' || this.weather === 'storm') && r === 'garden'));
      rooms.sort((a, b) => this._countPetsInRoom(a, pet.id) - this._countPetsInRoom(b, pet.id));
      const quietRoom = rooms[0] || pet.room;
      const b = ROOMS[quietRoom].bounds;
      const petRadius = SPECIES[pet.species]?.size ?? 0.45;
      const corner = this._clampSafeFloor(quietRoom, b.minX + 0.85, b.minZ + 0.85, petRadius, 0.35);
      this._releaseFurniture(pet);
      pet.isRetreating = true;
      pet.socialTarget = null;
      pet.actionLabel = 'Zieht sich in Ruhe zurück';
      pet.reason = retreatEval?.reason || 'Sucht eine stille Ecke zum Durchatmen';
      this._setThought(pet, '🌿', 'Brauche kurz meine Ruhe…', 4.4);
      this._sendPetTo(pet, quietRoom, corner.x, corner.z, 'walk', { type: 'retreatQuietCorner' });
      return true;
    }

    options.sort((a, b) => b.score - a.score);
    const chosen = options[0];

    if (chosen.kind === 'loftAttraction') {
      return this._sendPetToLoftAttraction(pet, chosen.attraction, {
        isRetreat: true,
        reason: retreatEval?.reason
      });
    }

    if (chosen.kind === 'elevated') {
      const spot = chosen.spot;
      const keepElev = pet.elevatedSpot && this.canChainClimb(pet, pet.elevatedSpot, spot);
      if (!keepElev) {
        this._releaseFurniture(pet);
      }
      pet.socialTarget = null;
      pet.isRetreating = true;
      pet._retreatSpotId = spot.id;
      pet.actionLabel = 'Zieht sich in Ruhe zurück';
      pet.reason = retreatEval?.reason || `Sucht Ruhe hoch oben (${spot.label})`;
      this._setThought(
        pet,
        spot.isWallShelf || isBookshelfTopNode(spot) ? '🪵' : '🌿',
        spot.isWallShelf || isBookshelfTopNode(spot)
          ? 'Auf dem Regal hab ich meine Ruhe!'
          : 'Brauche kurz meine Ruhe – ab nach oben!',
        4.6
      );

      if (pet.species === 'bird') {
        this._clearElevationRef(pet);
        this._releaseFurniture(pet);
        if (spot.furnUid) {
          const furn = this.getFurnitureByUid(spot.furnUid);
          if (furn) furn.occupant = pet.id;
          pet.onFurnitureUid = spot.furnUid;
        }
        this._elevatedOccupants.set(spot.id, pet.id);
        this._sendPetToDirect(pet, spot.room, spot.x, spot.z, 'fly', { type: 'landRetreatElevated', spot }, spot.y, {
          allowInsideStatic: true
        });
        return true;
      }

      const plan = findClimbPlan(
        pet.elevatedSpot?.id || null,
        spot.id,
        pet.species,
        this.getAllSurfaceNodes(),
        this._elevatedOccupants,
        pet.id,
        { startX: pet.x, startZ: pet.z, startRoom: pet.room }
      );
      if (plan && plan.length > 0) {
        this._executeClimbPlan(pet, plan, {
          moveState: 'walk',
          onArrive: { type: 'retreatElevated', spot }
        });
        return true;
      }
      if (spot.furnUid) {
        const furn = this.getFurnitureByUid(spot.furnUid);
        if (furn) furn.occupant = pet.id;
        pet.onFurnitureUid = spot.furnUid;
      }
      this._sendPetTo(pet, spot.room, spot.approachX, spot.approachZ, 'walk', {
        type: 'jumpToRetreatSpot',
        spot
      });
      return true;
    }

    // Quiet furniture retreat
    const { furn, item } = chosen;
    this._releaseFurniture(pet);
    pet.socialTarget = null;
    pet.isRetreating = true;
    pet._retreatSpotId = furn.uid;
    pet.actionLabel = 'Zieht sich in Ruhe zurück';
    pet.reason = retreatEval?.reason || `Sucht Ruhe auf ${item.name}`;
    this._setThought(pet, '🌿', 'Brauche kurz meine Ruhe…', 4.4);
    if (SLEEP_FURNITURE_IDS.has(furn.itemId)) {
      this._sendPetToSleepFurniture(pet, furn, 'walk', {
        type: 'retreatFurniture',
        furnUid: furn.uid,
        itemId: furn.itemId,
        topic: item.topic
      });
    } else {
      furn.occupant = pet.id;
      pet.onFurnitureUid = furn.uid;
      this._sendPetTo(pet, furn.room, furn.x, furn.z, 'walk', {
        type: 'retreatFurniture',
        furnUid: furn.uid,
        itemId: furn.itemId,
        topic: item.topic
      });
    }
    return true;
  }

  _executeDecision(pet, choice) {
    pet._seasonAction = null;
    pet._inCoolShade = false;
    const keepElevatedForChain =
      choice.type === 'jumpSpot' &&
      pet.elevatedSpot &&
      this.canChainClimb(pet, pet.elevatedSpot, choice.spot);
    const keepElevatedForMischiefGlass =
      choice.type === 'mischiefKnockGlass' &&
      (choice.spotId === 'window' || choice.spotId === 'kitchen') &&
      Boolean(pet.elevatedSpot);
    if (
      choice.type !== 'groom' &&
      choice.type !== 'sing' &&
      choice.type !== 'standUp' &&
      choice.type !== 'binky' &&
      choice.type !== 'sitWait' &&
      !keepElevatedForChain &&
      !keepElevatedForMischiefGlass &&
      !(choice.type === 'knead' && isCouchSeatNode(pet.elevatedSpot) && choice.softSpot?.kind === 'couch')
    ) {
      this._releaseFurniture(pet);
    }
    pet.socialTarget = null;

    switch (choice.type) {
      case 'standUp': {
        this._startStandUp(pet);
        break;
      }

      case 'binky': {
        this._startBinky(pet);
        break;
      }

      case 'sing': {
        this._startSing(pet, pet.elevatedSpot || null);
        break;
      }

      case 'requestPlayer': {
        const req = choice.request;
        const room = ROOMS[pet.room] || ROOMS.living;
        const frontZ = clamp(room.bounds.maxZ - 0.55, 1.6, 2.3);
        const frontX = clamp(pet.x + randRange(-0.85, 0.85), room.bounds.minX + 0.85, room.bounds.maxX - 0.85);
        const safe = this.clampToRoom(pet.room, frontX, frontZ, 0.35);
        pet.actionLabel = 'Läuft nach vorn und ruft nach dir!';
        pet.reason = `Möchte deine Aufmerksamkeit (${req.label})`;
        this._setThought(pet, req.icon, 'Hey, schau mal!', 3.2);
        this._sendPetTo(pet, pet.room, safe.x, safe.z, 'walk', {
          type: 'startPlayerRequest',
          request: req
        });
        break;
      }

      case 'selfBallPlay': {
        const launchBall = () => {
          this._launchSelfBallKick(pet, Math.random() < 0.45 ? 1 : 0);
        };
        const naturalFloorY = getFloorHeightAt(pet.room, pet.x, pet.z, null);
        const raisedFurn = !pet.elevatedSpot ? this._findRaisedFurnitureUnderPet(pet) : null;
        if (pet.elevatedSpot || raisedFurn || pet.y > naturalFloorY + 0.12) {
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const land = raisedFurn
            ? this._findFurnitureEdgePoint(pet.room, raisedFurn, pet.x, pet.z + 0.8, 0.72, petRadius)
            : this._clampSafeFloor(
                pet.room,
                pet.elevatedSpot?.approachX ?? pet.x,
                pet.elevatedSpot?.approachZ ?? pet.z + 0.55,
                petRadius,
                0.35
              );
          const landY = getFloorHeightAt(pet.room, land.x, land.z, null);
          this._startJump(pet, land.x, landY, land.z, { type: 'resumeCallback', fn: launchBall }, raisedFurn ? 0.36 : 0.55);
        } else {
          launchBall();
        }
        break;
      }

      case 'chaseSpeck': {
        const startSpeck = () => {
          const b = ROOMS[pet.room].bounds;
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const speck = this._clampSafeFloor(
            pet.room,
            clamp(pet.x + randRange(-2.4, 2.4), b.minX + 0.65, b.maxX - 0.65),
            clamp(pet.z + randRange(-1.8, 1.8), b.minZ + 0.65, b.maxZ - 0.65),
            petRadius,
            0.4
          );
          pet.waypoints = [];
          pet.vx = 0;
          pet.vz = 0;
          pet.speed = 0;
          pet.yaw = Math.atan2(speck.x - pet.x, speck.z - pet.z);
          pet.state = 'stalk';
          pet.stateTimer = randRange(1.3, 1.9);
          pet.actionLabel = 'Schleicht sich an ein Sonnenstaubkorn an';
          pet.reason = 'Hat ein schwebendes Staubkorn entdeckt und wackelt geduckt mit dem Po';
          this._setThought(pet, '✨', 'Was schwebt denn da?!', 2.8);
          pet._activeAction = { type: 'pounceSpeck', room: pet.room, x: speck.x, z: speck.z };
        };
        const naturalFloorY = getFloorHeightAt(pet.room, pet.x, pet.z, null);
        const raisedFurn = !pet.elevatedSpot ? this._findRaisedFurnitureUnderPet(pet) : null;
        if (pet.elevatedSpot || raisedFurn || pet.y > naturalFloorY + 0.12) {
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const land = raisedFurn
            ? this._findFurnitureEdgePoint(pet.room, raisedFurn, pet.x, pet.z + 0.8, 0.72, petRadius)
            : this._clampSafeFloor(
                pet.room,
                pet.elevatedSpot?.approachX ?? pet.x,
                pet.elevatedSpot?.approachZ ?? pet.z + 0.55,
                petRadius,
                0.35
              );
          const landY = getFloorHeightAt(pet.room, land.x, land.z, null);
          this._startJump(pet, land.x, landY, land.z, { type: 'resumeCallback', fn: startSpeck }, raisedFurn ? 0.36 : 0.55);
        } else {
          startSpeck();
        }
        break;
      }

      case 'knead': {
        const soft = choice.softSpot;
        if (soft.kind === 'couch' && isCouchSeatNode(pet.elevatedSpot)) {
          this._startKnead(pet, null, pet.elevatedSpot);
          break;
        }
        if (soft.kind === 'couch' && soft.spot) {
          const plan = findClimbPlan(
            pet.elevatedSpot?.id || null,
            soft.spot.id,
            pet.species,
            this.getAllSurfaceNodes(),
            this._elevatedOccupants,
            pet.id,
            { startX: pet.x, startZ: pet.z, startRoom: pet.room }
          );
          if (plan) {
            pet.actionLabel = `Sucht ${soft.label} zum Treteln`;
            pet.reason = `Möchte auf ${soft.label} selig den Milchtritt machen`;
            this._setThought(pet, '🐾', 'So schön weich...', 3.4);
            this._executeClimbPlan(pet, plan, {
              moveState: 'walk',
              onArrive: { type: 'landKnead' }
            });
            break;
          }
        }
        pet.actionLabel = `Sucht ${soft.label} zum Treteln`;
        pet.reason = `Möchte auf ${soft.label} selig den Milchtritt machen`;
        this._setThought(pet, '🐾', 'So schön weich...', 3.4);
        if (soft.furn && SLEEP_FURNITURE_IDS.has(soft.furn.itemId)) {
          this._sendPetToSleepFurniture(pet, soft.furn, 'walk', {
            type: 'doKnead',
            furnUid: soft.furn.uid,
            itemId: soft.furn.itemId
          });
          break;
        }
        if (soft.furn) {
          soft.furn.occupant = pet.id;
          pet.onFurnitureUid = soft.furn.uid;
        }
        this._sendPetTo(
          pet,
          soft.room,
          soft.x,
          soft.z,
          'walk',
          soft.kind === 'couch'
            ? { type: 'jumpToKnead', spot: soft.spot }
            : { type: 'doKnead', furnUid: soft.furn?.uid || null }
        );
        break;
      }

      case 'tailChase': {
        const launchTailChase = () => this._startTailChase(pet);
        const naturalFloorY = getFloorHeightAt(pet.room, pet.x, pet.z, null);
        const raisedFurn = !pet.elevatedSpot ? this._findRaisedFurnitureUnderPet(pet) : null;
        if (pet.elevatedSpot || raisedFurn || pet.y > naturalFloorY + 0.12) {
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const land = raisedFurn
            ? this._findFurnitureEdgePoint(pet.room, raisedFurn, pet.x, pet.z + 0.8, 0.72, petRadius)
            : this._clampSafeFloor(
                pet.room,
                pet.elevatedSpot?.approachX ?? pet.x,
                pet.elevatedSpot?.approachZ ?? pet.z + 0.55,
                petRadius,
                0.35
              );
          const landY = getFloorHeightAt(pet.room, land.x, land.z, null);
          this._startJump(pet, land.x, landY, land.z, { type: 'resumeCallback', fn: launchTailChase }, raisedFurn ? 0.36 : 0.55);
        } else {
          launchTailChase();
        }
        break;
      }

      case 'zoomies': {
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const rooms = [...this.unlockedRooms];
        const otherRoom = pickRandom(rooms.filter((r) => r !== pet.room)) || pet.room;
        const r1 = ROOMS[otherRoom].bounds;
        const p1 = this._clampSafeFloor(
          otherRoom,
          randRange(r1.minX + 0.8, r1.maxX - 0.8),
          randRange(r1.minZ + 0.6, r1.maxZ - 0.6),
          petRadius
        );
        const r2 = ROOMS[pet.room].bounds;
        const p2 = this._clampSafeFloor(
          pet.room,
          randRange(r2.minX + 0.8, r2.maxX - 0.8),
          randRange(r2.minZ + 0.6, r2.maxZ - 0.6),
          petRadius
        );

        const launchZoomies = () => {
          const leg1 = this.buildWaypoints(pet, otherRoom, p1.x, p1.z);
          const dummyPet = { ...pet, room: otherRoom, x: p1.x, z: p1.z };
          const leg2 = this.buildWaypoints(dummyPet, pet.room, p2.x, p2.z);

          pet.waypoints = [...leg1, ...leg2];
          pet.target = leg2[leg2.length - 1] || leg1[leg1.length - 1];
          pet.state = pet.species === 'cat' && Math.random() < 0.45 ? 'gallop' : 'zoomies';
          pet.zoomieUntil = this.time + randRange(6.5, 9.5);
          pet.stateTimer = 9.5;
          pet._activeAction = { type: 'zoomies' };
          pet.actionLabel = pet.state === 'gallop' ? 'Galoppiert ausgelassen los!' : 'Hat wilde Zoomies!';
          pet.reason = 'Strotzt vor Energie und flitzt durch die Räume';
          this._setThought(pet, '⚡', pet.state === 'gallop' ? 'Galopp, galopp!' : 'ZOOOOMIES!!', 5.0);
          this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.1, z: pet.z, count: 8 });
          this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'zoomies', x: pet.x, y: pet.y, z: pet.z });
          this._addPetLog(pet, '⚡', `Sauste im wilden Galopp Richtung ${ROOMS[otherRoom].name}!`);
          if (Math.random() < 0.65) {
            this._addJournal('⚡', `${pet.name} bekam plötzliche Zoomies und sauste quer durchs Haus!`);
          }
        };

        const naturalFloorY = getFloorHeightAt(pet.room, pet.x, pet.z, null);
        const raisedFurn = !pet.elevatedSpot ? this._findRaisedFurnitureUnderPet(pet) : null;
        if (pet.elevatedSpot || raisedFurn || pet.y > naturalFloorY + 0.12) {
          const land = raisedFurn
            ? this._findFurnitureEdgePoint(pet.room, raisedFurn, pet.x, pet.z + 0.8, 0.72, petRadius)
            : this._clampSafeFloor(
                pet.room,
                pet.elevatedSpot?.approachX ?? pet.x,
                pet.elevatedSpot?.approachZ ?? pet.z + 0.55,
                petRadius,
                0.35
              );
          const landY = getFloorHeightAt(pet.room, land.x, land.z, null);
          this._startJump(pet, land.x, landY, land.z, { type: 'resumeCallback', fn: launchZoomies }, raisedFurn ? 0.36 : 0.55);
        } else {
          launchZoomies();
        }
        break;
      }

      case 'jumpSpot': {
        const { spot } = choice;
        // 1. Vögel fliegen direkt hoch auf Wandregale, Bücherregal, Schaukel-Ast & Apfelbaum!
        if (pet.species === 'bird' && !(pet.elevatedSpot && isCouchSeatNode(pet.elevatedSpot) && isCouchSeatNode(spot))) {
          this._flyBirdToElevatedSpot(pet, spot, false);
          break;
        }

        // 2. Mehrstufiger 3D-NavGraph-Plan (inkl. Couch-Kissen-Laufen, Wandregal-Ketten, Fensterbank -> Bücherregal, Kratzbaum -> Wandregal, Treppenstufen!)
        const plan = findClimbPlan(
          pet.elevatedSpot?.id || null,
          spot.id,
          pet.species,
          this.getAllSurfaceNodes(),
          this._elevatedOccupants,
          pet.id,
          { startX: pet.x, startZ: pet.z, startRoom: pet.room }
        );
        if (plan && plan.length > 0) {
          pet.actionLabel = `Macht sich auf den Weg (${spot.label})`;
          pet.reason = `Wählt den besten 3D-Kletterpfad (${spot.label})`;
          this._setThought(pet, spot.icon || '🦘', `${spot.label}!`, 3.4);
          this._executeClimbPlan(pet, plan, {
            moveState: 'walk',
            onArrive: { type: 'landOnSpot' }
          });
          break;
        }

        if (spot.furnUid) {
          const furn = this.getFurnitureByUid(spot.furnUid);
          if (furn) furn.occupant = pet.id;
          pet.onFurnitureUid = spot.furnUid;
        }
        pet.actionLabel = `Macht sich auf den Weg (${spot.label})`;
        pet.reason = `Möchte hoch hinauf: ${spot.label}`;
        this._setThought(pet, spot.icon || '🦘', `${spot.label}!`, 3.4);
        this._sendPetTo(pet, spot.room, spot.approachX, spot.approachZ, 'walk', {
          type: 'jumpToSpot',
          spot
        });
        break;
      }

      case 'scratch': {
        if (choice.furn) {
          choice.furn.occupant = pet.id;
          pet.onFurnitureUid = choice.furn.uid;
        }
        pet.actionLabel = 'Läuft zum Krallenwetzen';
        pet.reason = choice.furn ? 'Möchte am Kratzbaum kräftig die Krallen wetzen' : 'Hat Lust kurz am Teppich zu kratzen';
        this._setThought(pet, '🪵', 'Krallen pflegen!', 3.2);
        this._sendPetTo(pet, choice.room, choice.x, choice.z, 'walk', {
          type: 'doScratch',
          furnUid: choice.furn?.uid || null
        });
        break;
      }

      case 'rub': {
        const rt = choice.target;
        pet.actionLabel = `Läuft zu ${rt.label}`;
        pet.reason = `Möchte sich liebevoll an ${rt.label} reiben und seinen Duft verteilen`;
        this._setThought(pet, '🥰', 'Mein Lieblingsplatz!', 3.2);
        this._sendPetTo(pet, rt.room, rt.x, rt.z, 'walk', {
          type: 'doRub',
          label: rt.label
        });
        break;
      }

      case 'groom': {
        this._startGroom(pet, 'Nimmt sich entspannt Zeit für die Fellpflege');
        break;
      }

      case 'groomingArch': {
        this._sendPetToGroomingArch(pet);
        break;
      }

      case 'furniture': {
        const { furn, item } = choice;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const isSleep = SLEEP_FURNITURE_IDS.has(furn.itemId);
        pet.actionLabel = `Läuft zu ${item.name}`;
        pet.reason = isSleep
          ? `Möchte es sich auf ${item.name} gemütlich machen`
          : `Hat Lust auf ${item.name}`;
        this._setThought(pet, item.icon, item.name, 3.2);

        if (furn.itemId === 'pottedPlant') {
          furn.occupant = pet.id;
          pet.onFurnitureUid = furn.uid;
          const refPos = pet.room === furn.room ? { x: pet.x, z: pet.z } : (ROOM_OPEN_CENTERS[furn.room] || ROOMS[furn.room]?.center || { x: furn.x, z: furn.z + 1 });
          const sideSpot = this._findFurnitureEdgePoint(furn.room, furn, refPos.x, refPos.z, 0.62, petRadius);
          this._sendPetTo(pet, furn.room, sideSpot.x, sideSpot.z, 'walk', {
            type: 'useFurniture',
            furnUid: furn.uid,
            itemId: furn.itemId,
            topic: item.topic
          });
          break;
        }

        if (isSleep) {
          this._sendPetToSleepFurniture(pet, furn, 'walk', {
            type: 'sleepOnFurniture',
            furnUid: furn.uid,
            itemId: furn.itemId,
            topic: item.topic
          });
          break;
        }

        furn.occupant = pet.id;
        pet.onFurnitureUid = furn.uid;
        this._sendPetTo(pet, furn.room, furn.x, furn.z, 'walk', {
          type: 'useFurniture',
          furnUid: furn.uid,
          itemId: furn.itemId,
          topic: item.topic
        });
        break;
      }

      case 'watchTv': {
        const tx = TV_WATCH_POS.x + randRange(-0.9, 0.9);
        const tz = TV_WATCH_POS.z + randRange(-0.2, 0.55);
        pet.actionLabel = 'Läuft zum Aquarium-TV';
        pet.reason = 'Möchte den bunten Fischen im Aquarium-TV zusehen';
        this._setThought(pet, '🐠', 'Bunte Fische schauen!', 3.5);
        this._sendPetTo(pet, 'living', tx, tz, 'walk', { type: 'watchTv' });
        break;
      }

      case 'dig': {
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const digSpot = this._clampSafeFloor(
          'garden',
          DIG_BED_CENTER.x + randRange(-0.35, 0.35),
          DIG_BED_CENTER.z + randRange(-0.28, 0.28),
          petRadius,
          0.32
        );
        pet.actionLabel = 'Schnüffelt im Buddel-Beet nach Schätzen';
        pet.reason = 'Hat im sandigen Buddel-Beet eine verdächtige Schatz-Stelle gewittert';
        this._setThought(pet, '🪙', 'Im Buddel-Beet riecht’s nach Schatz!', 3.6);
        const inDigBedNow =
          pet.room === 'garden' &&
          Math.hypot((pet.x - DIG_BED_CENTER.x) / DIG_BED_CENTER.rx, (pet.z - DIG_BED_CENTER.z) / DIG_BED_CENTER.rz) < 0.92;
        if (inDigBedNow) {
          this._sendPetTo(pet, 'garden', digSpot.x, digSpot.z, 'walk', { type: 'dig', x: digSpot.x, z: digSpot.z });
        } else {
          this._sendPetTo(pet, 'garden', DIG_BED_ENTRANCE.x, DIG_BED_ENTRANCE.z, 'walk', {
            type: 'enterDigBed',
            x: digSpot.x,
            z: digSpot.z
          });
        }
        break;
      }

      case 'butterfly': {
        const bf = pickRandom(this.butterflies);
        if (!bf) return;
        pet.actionLabel = 'Pirscht sich an einen Schmetterling heran';
        pet.reason = 'Hat im Garten einen flatternden Schmetterling erspäht';
        this._setThought(pet, '🦋', 'Flatter, flatter!', 4.0);

        // Katzen schleichen sich im Garten zuerst geduckt an (`stalk` -> `gallop`)!
        if (pet.species === 'cat' && pet.room === 'garden' && !pet.elevatedSpot && !this._findRaisedFurnitureUnderPet(pet)) {
          pet.waypoints = [];
          pet.vx = 0;
          pet.vz = 0;
          pet.speed = 0;
          pet.yaw = Math.atan2(bf.x - pet.x, bf.z - pet.z);
          pet.state = 'stalk';
          pet.stateTimer = randRange(1.2, 1.8);
          pet.actionLabel = 'Schleicht sich an den Schmetterling an';
          this._setThought(pet, '👀', 'Ganz leise pirschen...', 2.6);
          pet._activeAction = { type: 'pounceButterfly', butterflyId: bf.id };
          this._addPetLog(pet, '👀', 'Schlich sich geduckt an einen Schmetterling heran.');
        } else {
          this._sendPetTo(pet, 'garden', bf.x, bf.z, pet.species === 'cat' ? 'gallop' : 'chaseButterfly', {
            type: 'chaseButterfly',
            butterflyId: bf.id
          });
          pet.stateTimer = randRange(6.5, 9.5);
        }
        break;
      }

      case 'social': {
        const partner = choice.partner;
        const friendship = pet.mind.getFriendship(partner.id);
        const relScore = this.getRelationshipScore(pet.id, partner.id);
        const isPlaymateOrBetter = relScore >= 45;
        const isBestFriend = relScore >= 72;
        let socialKind = 'noseGreet';

        if (partner.mind.solitude > 0.58 || (partner.state === 'sleep' && friendship < 0.45 && relScore < 45)) {
          socialKind = 'boundary';
        } else if (
          (isBestFriend && (pet.mind.energy < 0.68 || partner.mind.energy < 0.68 || Math.random() < 0.46)) ||
          (isPlaymateOrBetter && (pet.mind.energy < 0.58 || partner.state === 'sleep' || Math.random() < 0.30)) ||
          (friendship > 0.28 && (pet.mind.energy < 0.56 || pet.mind.hasQuirk('cuddleBug') || partner.state === 'sleep' || Math.random() < 0.24))
        ) {
          socialKind = 'cuddle';
        } else if (
          (isBestFriend && Math.random() < 0.55) ||
          (isPlaymateOrBetter && (pet.mind.hygiene < 0.88 || partner.mind.hygiene < 0.88 || Math.random() < 0.45)) ||
          (friendship > 0.20 && (pet.mind.hygiene < 0.84 || partner.mind.hygiene < 0.84 || Math.random() < 0.34))
        ) {
          socialKind = 'mutualGroom';
        } else if (pet.mind.play > 0.45 && pet.mind.energy > 0.42 && partner.mind.energy > 0.38 && Math.random() < 0.65) {
          socialKind = 'playBow';
        } else {
          socialKind = 'noseGreet';
        }

        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const angle = randRange(0, Math.PI * 2);
        const safeMeet = this._clampSafeFloor(
          partner.room,
          partner.x + Math.cos(angle) * 0.72,
          partner.z + Math.sin(angle) * 0.72,
          petRadius,
          0.32
        );
        const tx = safeMeet.x;
        const tz = safeMeet.z;
        pet.socialTarget = partner.id;
        pet.actionLabel = `Läuft zu ${partner.name}`;
        pet.reason =
          socialKind === 'cuddle'
            ? `Möchte mit ${partner.name} kuscheln`
            : socialKind === 'mutualGroom'
              ? `Möchte ${partner.name} liebevoll das Fell putzen`
              : socialKind === 'playBow'
                ? `Will ${partner.name} zum Fangspiel herausfordern`
                : `Möchte ${partner.name} mit einem Nasengruß begrüßen`;
        this._setThought(
          pet,
          socialKind === 'cuddle' ? '💕' : socialKind === 'mutualGroom' ? '💞' : socialKind === 'playBow' ? '🐾' : '👋',
          socialKind === 'cuddle'
            ? `Kuscheln mit ${partner.name}`
            : socialKind === 'mutualGroom'
              ? `Fellpflege mit ${partner.name}`
              : `Hallo ${partner.name}!`,
          3.4
        );
        this._sendPetTo(pet, partner.room, tx, tz, 'walk', {
          type: 'socialArrive',
          partnerId: partner.id,
          socialKind
        });
        break;
      }

      case 'greetMailman': {
        this._sendDogToMailman(pet);
        break;
      }

      case 'greetFenceVisitor': {
        this._sendPetToFenceVisitor(pet, choice.visitor, Boolean(choice.wantsAffection));
        break;
      }

      case 'sniffTrail': {
        const petRadius = SPECIES[pet.species]?.size ?? 0.6;
        const canGarden = this.unlockedRooms.has('garden') && !this._isRainBlockingPet(pet);
        const sniffRoom = canGarden && pet.room !== 'garden' && Math.random() < 0.35 ? 'garden' : pet.room;
        const b = ROOMS[sniffRoom].bounds;
        const wp1 = this._clampSafeFloor(
          sniffRoom,
          sniffRoom === pet.room
            ? clamp(pet.x + randRange(-2.4, 2.4), b.minX + 0.7, b.maxX - 0.7)
            : randRange(b.minX + 0.8, b.maxX - 0.8),
          sniffRoom === pet.room
            ? clamp(pet.z + randRange(-1.6, 1.6), b.minZ + 0.6, b.maxZ - 0.6)
            : randRange(b.minZ + 0.7, b.maxZ - 0.7),
          petRadius,
          0.35
        );
        const wp2 = this._clampSafeFloor(
          sniffRoom,
          clamp(wp1.x + randRange(-2.2, 2.2), b.minX + 0.7, b.maxX - 0.7),
          clamp(wp1.z + randRange(-1.5, 1.5), b.minZ + 0.6, b.maxZ - 0.6),
          petRadius,
          0.35
        );
        pet.mind.recent.sniff = this.time;
        pet.actionLabel = 'Folgt einer spannenden Schnüffel-Spur';
        pet.reason = 'Hat eine interessante Fährte am Boden gewittert und schnüffelt ihr hinterher';
        this._setThought(pet, '👃', 'Schnüffel, schnüffel… spannende Spur!', 3.6);
        this._sendPetTo(pet, sniffRoom, wp1.x, wp1.z, 'sniffTrail', {
          type: 'sniffTrailMid',
          room: sniffRoom,
          wp2
        });
        break;
      }

      case 'sitWait': {
        pet.waypoints = [];
        pet.vx = 0;
        pet.vz = 0;
        pet.speed = 0;
        pet.state = 'sitWait';
        pet.stateTimer = randRange(3.5, 5.5);
        pet.yaw = 0;
        pet.mind.recent.sitWait = this.time;
        pet.actionLabel = 'Sitzt brav & wartet erwartungsvoll';
        pet.reason = 'Sitzt aufrecht, legt den Kopf schief und wedelt freundlich';
        this._setThought(pet, '🐶', 'Braver Hund!', 3.6);
        pet._activeAction = { type: 'finishSitWait' };
        this._addPetLog(pet, '🐶', 'Setzte sich brav aufrecht hin, legte den Kopf schief und wedelte erwartungsvoll.');
        break;
      }

      case 'guardWatch': {
        this._releaseFurniture(pet);
        pet.socialTarget = null;
        pet._neighborhoodReactCooldown = 24;
        const petRadius = SPECIES[pet.species]?.size ?? 0.6;
        const useGarden = (pet.room === 'garden' || pet.room === 'kitchen') && !this._isRainBlockingPet(pet) && this.unlockedRooms.has('garden');
        const targetRoom = useGarden ? 'garden' : 'living';
        const watchSpot = useGarden
          ? this._clampSafeFloor('garden', randRange(9.2, 13.4), 3.45, petRadius, 0.32)
          : this._clampSafeFloor('living', -7.25, -1.25, petRadius, 0.32);
        const lookYaw = useGarden ? 0 : Math.PI;
        pet.actionLabel = 'Rennt wachsam zum Ausguck!';
        pet.reason = 'Hat Besuch in der Schnurr-Allee bemerkt und möchte freundlich melden';
        this._setThought(pet, '🛡️', 'Wuff! Wer kommt da draußen?!', 3.4);
        this._sendPetTo(pet, targetRoom, watchSpot.x, watchSpot.z, 'gallop', {
          type: 'guardWatchArrive',
          lookYaw
        });
        break;
      }

      case 'sunbathe': {
        const { spot } = choice;
        pet.actionLabel = 'Sucht ein Sonnenplätzchen';
        pet.reason = 'Möchte in der warmen Sonne dösen';
        this._setThought(pet, '☀️', 'Schön warm hier!', 3.6);
        this._sendPetTo(pet, spot.room, spot.x + randRange(-0.4, 0.4), spot.z + randRange(-0.4, 0.4), 'walk', {
          type: 'sunbathe'
        });
        break;
      }

      case 'seasonSpringBlossoms': {
        const spot = choice.spot || SEASONAL_GARDEN_SPOTS.springBlossoms;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const target = this._clampSafeFloor(
          'garden',
          spot.x + randRange(-0.42, 0.42),
          spot.z + randRange(-0.38, 0.38),
          petRadius,
          0.32
        );
        const moveState = SPECIES[pet.species]?.flies ? 'fly' : 'walk';
        pet.mind.recent.springBlossoms = this.time;
        pet.actionLabel = 'Läuft neugierig zu den Frühlingsblüten';
        pet.reason = 'Hat die ersten duftenden Frühlingsblüten im Garten entdeckt';
        this._setThought(pet, '🌸', 'Oh, die ersten Frühlingsblüten!', 3.8);
        this._sendPetTo(pet, 'garden', target.x, target.z, moveState, {
          type: 'seasonSpringBlossomsArrive',
          spot
        });
        break;
      }

      case 'seasonSummerShade': {
        const spotKey = choice.spotKey || 'summerShadeTree';
        const spot = choice.spot || SEASONAL_GARDEN_SPOTS[spotKey];
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        pet.mind.recent.summerShade = this.time;
        pet.actionLabel =
          spotKey === 'summerShadeTree'
            ? 'Sucht den kühlen Schatten unterm Apfelbaum'
            : 'Sucht den kühlen Schatten unterm Sonnenschirm';
        pet.reason = 'Die Sommersonne brennt – ab in den herrlich kühlen Schatten!';
        this._setThought(pet, spot.icon, 'Puh, ab in den Schatten!', 3.8);

        if (spotKey === 'summerShadeUmbrella') {
          const umbrellaSwing = this.furniture.find(
            (f) =>
              f.room === 'garden' &&
              SLEEP_FURNITURE_IDS.has(f.itemId) &&
              distXZ(f.x, f.z, spot.x, spot.z) < 0.75
          );
          if (umbrellaSwing && (!umbrellaSwing.occupant || umbrellaSwing.occupant === pet.id)) {
            this._sendPetToSleepFurniture(pet, umbrellaSwing, 'walk', {
              type: 'seasonSummerShadeOnFurniture',
              spotKey,
              spot,
              furnUid: umbrellaSwing.uid,
              itemId: umbrellaSwing.itemId
            });
            break;
          }
          const shadeEdge = umbrellaSwing
            ? this._findFurnitureEdgePoint('garden', umbrellaSwing, pet.x, pet.z, 0.88, petRadius)
            : this._clampSafeFloor('garden', spot.x + randRange(-0.42, 0.42), spot.z + randRange(-0.35, 0.35), petRadius, 0.32);
          this._sendPetTo(pet, 'garden', shadeEdge.x, shadeEdge.z, 'walk', {
            type: 'seasonSummerShadeArrive',
            spotKey,
            spot
          });
          break;
        }

        const treeShade = this._clampSafeFloor(
          'garden',
          spot.x + randRange(-0.42, 0.42),
          spot.z + randRange(-0.36, 0.36),
          petRadius,
          0.32
        );
        this._sendPetTo(pet, 'garden', treeShade.x, treeShade.z, 'walk', {
          type: 'seasonSummerShadeArrive',
          spotKey,
          spot
        });
        break;
      }

      case 'seasonLeafPile': {
        const spot = choice.spot || SEASONAL_GARDEN_SPOTS.autumnLeafPile;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const target = this._clampSafeFloor(
          'garden',
          spot.x + randRange(-0.28, 0.28),
          spot.z + randRange(-0.28, 0.28),
          petRadius,
          0.32
        );
        pet.mind.recent.autumnLeafPile = this.time;
        pet.actionLabel = 'Galoppiert zum raschelnden Blätterhaufen!';
        pet.reason = 'Will mit einem großen Satz ins bunte Herbstlaub springen';
        this._setThought(pet, '🍂', 'Auf in den Blätterhaufen!!', 3.8);
        this._sendPetTo(pet, 'garden', target.x, target.z, 'gallop', {
          type: 'seasonLeafPileArrive',
          spot
        });
        break;
      }

      case 'seasonSnowPile': {
        const spot = choice.spot || SEASONAL_GARDEN_SPOTS.winterSnowPile;
        const isCuriousCat = Boolean(choice.isCuriousCat) || pet.species === 'cat';
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        pet.mind.recent.winterSnowPile = this.time;
        if (isCuriousCat) {
          const edge = this._clampSafeFloor('garden', spot.x - 0.65, spot.z + randRange(-0.3, 0.3), petRadius, 0.32);
          pet.actionLabel = 'Schleicht neugierig zum kalten Schnee';
          pet.reason = 'Will kurz am glitzernden Schnee im Garten schnuppern';
          this._setThought(pet, '❄️', 'Was ist denn das Weiße da?', 3.8);
          this._sendPetTo(pet, 'garden', edge.x, edge.z, 'walk', {
            type: 'seasonSnowPileArrive',
            spot,
            isCuriousCat: true
          });
        } else {
          const target = this._clampSafeFloor(
            'garden',
            spot.x + randRange(-0.28, 0.28),
            spot.z + randRange(-0.28, 0.28),
            petRadius,
            0.32
          );
          pet.actionLabel = 'Stürmt hinaus in den Tiefschnee!';
          pet.reason = 'Liebt den frischen Tiefschnee und will sofort hineinhüpfen!';
          this._setThought(
            pet,
            '❄️',
            pet.species === 'rabbit' ? 'Binky im Schnee!!' : 'Wuff! Tiefschnee-Sprung!!',
            3.8
          );
          this._sendPetTo(pet, 'garden', target.x, target.z, 'gallop', {
            type: 'seasonSnowPileArrive',
            spot,
            isCuriousCat: false
          });
        }
        break;
      }

      case 'loftAttraction': {
        this._sendPetToLoftAttraction(pet, choice.attraction, { isRetreat: false });
        break;
      }

      case 'secondFloorAttraction': {
        this._sendPetToSecondFloorAttraction(pet, choice.attraction);
        break;
      }

      case 'interactRoboVac': {
        const rv = this.roboVacState;
        if (!rv?.active) break;
        const subMode = choice.subMode || 'pat';
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        pet._roboVacInteractCooldownUntil = this.time + randRange(12.0, 20.0);
        this._releaseFurniture(pet);

        if (subMode === 'evade') {
          // Kaninchen & Hamster auf St. 1–2: niedliches respektvolles Ausweich-Hoppeln!
          const awayDx = pet.x - rv.x;
          const awayDz = pet.z - rv.z;
          const awayD = Math.hypot(awayDx, awayDz) || 1;
          const nx = awayD > 0.05 ? awayDx / awayD : Math.cos(pet.yaw || 0);
          const nz = awayD > 0.05 ? awayDz / awayD : Math.sin(pet.yaw || 0);
          const safe = this._clampSafeFloor(pet.room, pet.x + nx * 1.65, pet.z + nz * 1.65, petRadius, 0.32);
          pet.jumpY = 0.18;
          pet.actionLabel = 'Hoppelt vorsichtig um Brummi herum';
          pet.reason = 'Hält mit gespitzten Ohren respektvollen Sicherheitsabstand zu Saugroboter Brummi';
          this._setThought(pet, pet.species === 'hamster' ? '🐹' : '🐰', 'Huch, Brummi kommt!', 4.2);
          this._sendPetTo(pet, pet.room, safe.x, safe.z, pet.species === 'hamster' ? 'scurry' : 'gallop', {
            type: 'roboVacArrive',
            subMode: 'evade'
          });
          break;
        }

        if (subMode === 'chirp') {
          // Vögel: kurz auffliegen & neugierig von oben auf Brummi herabzwitschern!
          const perch = this._clampSafeFloor(rv.room, rv.x + randRange(-0.7, 0.7), rv.z + randRange(-0.7, 0.7), petRadius, 0.32);
          pet.actionLabel = 'Flattert neugierig über Brummi';
          pet.reason = 'Beobachtet den flitzenden Saugroboter Brummi aus sicherer Flughöhe';
          this._setThought(pet, '🐦', 'Zwitschert Brummi an!', 4.2);
          this._sendPetToDirect(pet, rv.room, perch.x, perch.z, 'fly', {
            type: 'roboVacArrive',
            subMode: 'chirp'
          }, 1.15);
          break;
        }

        if (subMode === 'taxi' && pet.species === 'cat') {
          pet.actionLabel = 'Peilt das Brummi-Taxi an!';
          pet.reason = 'Will flink auf Saugroboter Brummi springen und eine Runde mitfahren';
          this._setThought(pet, '🚕', 'Mein Brummi-Taxi!', 4.0);
          const spot = this._clampSafeFloor(rv.room, rv.x, rv.z, petRadius, 0.30);
          this._sendPetTo(pet, rv.room, spot.x, spot.z, 'gallop', {
            type: 'roboVacArrive',
            subMode: 'taxi'
          });
          break;
        }

        // Flanken-Zielpunkt sicher neben Brummi (kein Clipping!)
        const flankAng = (rv.yaw || 0) + (subMode === 'pat' ? Math.PI : Math.PI * 0.55);
        const flankDist = subMode === 'escort' ? 0.95 : 0.85;
        const flank = this._clampSafeFloor(
          rv.room,
          rv.x + Math.sin(flankAng) * flankDist,
          rv.z + Math.cos(flankAng) * flankDist,
          petRadius,
          0.32
        );
        if (subMode === 'escort') {
          pet.actionLabel = 'Beobachtet Brummi';
          pet.reason = 'Läuft neugierig neben Saugroboter Brummi her und eskortiert ihn';
          this._setThought(pet, '🐶', Math.random() < 0.5 ? 'Wuff! Wer brummt denn da?' : 'Eskortiert Brummi!', 4.2);
          this._sendPetTo(pet, rv.room, flank.x, flank.z, 'walk', {
            type: 'roboVacArrive',
            subMode: 'escort'
          });
        } else if (subMode === 'sniff') {
          pet.actionLabel = 'Beschnuppert den leisen Brummi';
          pet.reason = 'Der flüsterleise Brummi auf Stufe 3 weckt entspannte Neugier';
          this._setThought(pet, pet.species === 'hamster' ? '🐹' : '🐰', 'Ganz schön leise, Brummi!', 4.2);
          this._sendPetTo(pet, rv.room, flank.x, flank.z, 'walk', {
            type: 'roboVacArrive',
            subMode: 'sniff'
          });
        } else {
          // Katze: hinterherpirschen & antatzen!
          pet.actionLabel = 'Pirscht sich an Brummi heran!';
          pet.reason = 'Schleicht neugierig hinter Saugroboter Brummi her, um ihn leicht anzutatzen';
          this._setThought(pet, '🐾', 'Tatzelt Brummi an!', 4.0);
          this._sendPetTo(pet, rv.room, flank.x, flank.z, 'stalk', {
            type: 'roboVacArrive',
            subMode: 'pat'
          });
        }
        break;
      }

      case 'carryItem': {
        const item = choice.item;
        if (!item || item.carriedBy || !this.unlockedRooms.has(item.room)) break;
        this._releaseFurniture(pet);
        pet.actionLabel = `Schnappt sich ${item.icon} ${item.name}`;
        pet.reason = `Möchte ${item.name} stolz durch das Haus tragen`;
        this._setThought(pet, item.icon, `Ooh, ${item.name}!`, 3.4);
        this._sendPetTo(pet, item.room, item.x, item.z, 'walk', {
          type: 'pickupCarryItem',
          itemId: item.id
        });
        break;
      }

      case 'chaseBubbles': {
        if (!this.unlockedRooms.has('atelier')) break;
        this._releaseFurniture(pet);
        const bm = SECOND_FLOOR_COORDS.bubbleMachine;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const spot = this._clampSafeFloor(
          'atelier',
          bm.x + randRange(-0.9, 1.3),
          bm.z + randRange(0.7, 2.2),
          petRadius
        );
        pet.actionLabel = 'Jagt schillernde Seifenblasen!';
        pet.reason = 'Hüpft begeistert nach den schwebenden Seifenblasen im Atelier';
        this._setThought(pet, '🫧', 'Hui! Seifenblasen fangen!!', 4.2);
        this._sendPetTo(pet, 'atelier', spot.x, spot.z, pet.species === 'bird' ? 'fly' : 'gallop', {
          type: 'chaseBubblesArrive'
        });
        break;
      }

      case 'mischiefKnockGlass': {
        let spotId = choice.spotId || 'window';
        if (spotId === 'window') {
          if (pet.elevatedSpot?.id === 'window') {
            this._performKnockGlass(pet, 'window');
            break;
          }
          const allNodes = this.getAllSurfaceNodes();
          const plan = findClimbPlan(
            pet.elevatedSpot?.id || null,
            'window',
            pet.species,
            allNodes,
            this._elevatedOccupants,
            pet.id,
            { startX: pet.x, startZ: pet.z, startRoom: pet.room }
          );
          if (plan) {
            pet.actionLabel = 'Schleicht schelmisch Richtung Fensterbank-Glas';
            pet.reason = 'Hat ein verlockendes Wasserglas auf der Fensterbank entdeckt';
            this._setThought(pet, '😼', 'Hmm… dieses Glas steht so verlockend…', 3.4);
            this._executeClimbPlan(pet, plan, {
              onArrive: { type: 'mischiefKnockGlass', spotId: 'window' }
            });
            break;
          }
          if (this.unlockedRooms.has('kitchen') && !this._hasKnockedGlassAt('kitchen')) {
            spotId = 'kitchen';
          } else {
            break;
          }
        }
        if (spotId === 'kitchen') {
          if (pet.elevatedSpot?.id === 'kitchen_counter_glass') {
            this._performKnockGlass(pet, 'kitchen');
            break;
          }
          const allNodes = this.getAllSurfaceNodes();
          const plan = findClimbPlan(
            pet.elevatedSpot?.id || null,
            'kitchen_counter_glass',
            pet.species,
            allNodes,
            this._elevatedOccupants,
            pet.id,
            { startX: pet.x, startZ: pet.z, startRoom: pet.room }
          );
          if (plan) {
            pet.actionLabel = 'Springt schelmisch hoch auf die Küchenzeile!';
            pet.reason = 'Hat das verlockende Wasserglas oben auf der Küchenzeile im Blick';
            this._setThought(pet, '😼', 'Mal schauen, was mit dem Glas passiert…', 3.6);
            this._executeClimbPlan(pet, plan, {
              onArrive: { type: 'mischiefKnockGlass', spotId: 'kitchen' }
            });
            break;
          }
        }
        break;
      }

      case 'mischiefLawnHole': {
        const spot = choice.spot || this._findFreeLawnHoleSpot(SPECIES.dog.size ?? 0.52);
        if (!spot) break;
        this._releaseFurniture(pet);
        pet.actionLabel = 'Flitzt übermütig auf den Rasen zum Buddeln!';
        pet.reason = 'Will übermütig ein kleines Loch mitten im Gartenrasen buddeln';
        this._setThought(pet, '🕳️', 'Hier buddel ich mir ein Loch!', 3.6);
        this._sendPetTo(pet, 'garden', spot.x, spot.z, 'gallop', {
          type: 'mischiefLawnHoleArrive',
          x: spot.x,
          z: spot.z
        });
        break;
      }

      case 'mischiefAngryBark': {
        this._releaseFurniture(pet);
        const nb = this.neighborhood?.getState?.();
        const dogRadius = SPECIES.dog.size ?? 0.52;
        const canGoGarden = !this._isRainBlockingPet(pet);
        if (canGoGarden && (pet.room === 'garden' || pet.room === 'kitchen' || nb?.fenceVisitors?.length > 0 || nb?.mailman?.active)) {
          let target;
          let lookAt;
          if (nb?.fenceVisitors?.length > 0) {
            const v = nb.fenceVisitors[0];
            target = this._getFenceTargetForPet(pet, v, false);
            const sp = v.spotPos || [v.x, 0, v.z];
            lookAt = { x: sp[0], y: 1.1, z: sp[2] };
          } else if (nb?.mailman?.active) {
            target = this._clampSafeFloor('garden', 7.8, 3.6, dogRadius, 0.32);
            lookAt = { x: MAILBOX_POS[0], y: 1.15, z: MAILBOX_POS[2] };
          } else {
            const w = nb?.walkers?.[0];
            const wx = Number.isFinite(w?.x) ? clamp(w.x, 8.4, 15.2) : 11.4;
            target = this._clampSafeFloor('garden', wx, 3.55, dogRadius, 0.32);
            lookAt = { x: Number.isFinite(w?.x) ? w.x : wx, y: 1.1, z: Number.isFinite(w?.z) ? w.z : 5.6 };
          }
          pet.actionLabel = 'Stürmt frech bellend zum Gartenzaun!';
          pet.reason = 'Hat draußen Passanten entdeckt und will übermütig am Zaun bellen';
          this._setThought(pet, '😠', 'Hey! Wer läuft da vorbei?!', 3.4);
          this._sendPetTo(pet, 'garden', target.x, target.z, 'gallop', {
            type: 'mischiefAngryBarkArrive',
            lookAt
          });
        } else {
          const target = this._clampSafeFloor('living', -7.35, -1.25, dogRadius, 0.32);
          const lookAt = { x: -8.20, y: 1.32, z: -3.5 };
          pet.actionLabel = 'Stürmt bellend zum Wohnzimmerfenster!';
          pet.reason = 'Hat draußen Passanten erspäht und bellt übermütig am Fenster';
          this._setThought(pet, '😠', 'Wuff! Da draußen ist jemand!', 3.4);
          this._sendPetTo(pet, 'living', target.x, target.z, 'gallop', {
            type: 'mischiefAngryBarkArrive',
            lookAt
          });
        }
        break;
      }

      case 'explore': {
        const targetRoom = choice.targetRoom;
        const b = ROOMS[targetRoom].bounds;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const pos = this._clampSafeFloor(
          targetRoom,
          randRange(b.minX + 0.7, b.maxX - 0.7),
          randRange(b.minZ + 0.6, b.maxZ - 0.6),
          petRadius
        );
        pet.actionLabel = `Erkundet ${ROOMS[targetRoom].name}`;
        pet.reason = `Ist neugierig, was in ${ROOMS[targetRoom].name} los ist`;
        this._setThought(pet, '🧭', `Auf nach ${ROOMS[targetRoom].name}!`, 3.5);
        this._sendPetTo(pet, targetRoom, pos.x, pos.z, 'walk', { type: 'exploreDone', room: targetRoom });
        break;
      }

      case 'spontaneousTrick': {
        pet._lastSpontaneousTrickAt = this.time;
        this.performTrick(pet.id, null);
        break;
      }

      case 'wander':
      default: {
        const b = ROOMS[pet.room].bounds;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const pos = this._clampSafeFloor(
          pet.room,
          randRange(b.minX + 0.6, b.maxX - 0.6),
          randRange(b.minZ + 0.6, b.maxZ - 0.6),
          petRadius
        );
        pet.actionLabel = pet.species === 'cat' ? 'Stolziert gemütlich umher' : 'Schlendert umher';
        pet.reason = `Dreht eine entspannte Runde durch ${ROOMS[pet.room].name}`;
        this._sendPetTo(pet, pet.room, pos.x, pos.z, 'walk', { type: 'idlePause' });
        break;
      }
    }
  }

  _pickSocialPartner(pet) {
    const candidates = this.pets.filter((other) => {
      if (other.id === pet.id) return false;
      if (other.isRetreating) return false;
      if (other.room === 'garden' && this._isRainBlockingPet(pet)) return false;
      if (
        other.state === 'stairs' ||
        other.state === 'jump' ||
        other.state === 'petted' ||
        other.state === 'belly' ||
        other.state === 'toilet' ||
        other.state === 'requestPlayer' ||
        other.state === 'sheepish' ||
        other.state === 'angryBark' ||
        Boolean(other.mischief)
      ) {
        return false;
      }
      if (other.elevatedSpot || other._climbPlan) return false;
      if (other.socialTarget && other.socialTarget !== pet.id) return false;
      return true;
    });
    if (candidates.length === 0) return null;

    candidates.sort((a, b) => {
      const scoreA =
        pet.mind.getFriendship(a.id) + (a.room === pet.room ? 0.3 : 0) + (a.mind.hasQuirk('cuddleBug') ? 0.15 : 0);
      const scoreB =
        pet.mind.getFriendship(b.id) + (b.room === pet.room ? 0.3 : 0) + (b.mind.hasQuirk('cuddleBug') ? 0.15 : 0);
      return scoreB - scoreA;
    });
    return candidates[0];
  }

  _findBestTreatFor(pet) {
    if (this.treats.length === 0) return null;
    const desire = pet.mind.evaluateTreatDesire(this.time);
    if (desire.level === 'full') return null;
    pet._fullLogShown = false;
    const isFoodie = pet.mind.hasQuirk('foodie');
    let best = null;
    let bestScore = Infinity;
    for (const treat of this.treats) {
      if (treat.eaten) continue;
      if (!this.unlockedRooms.has(treat.room)) continue;
      const d = distXZ(pet.x, pet.z, treat.x, treat.z);
      const floorDelta = Math.abs((ROOMS[pet.room]?.floorY ?? 0) - (ROOMS[treat.room]?.floorY ?? 0));
      const maxDist = isFoodie ? 28 : treat.room === pet.room ? 18 : floorDelta > 1 ? 18 : 16;
      if (d > maxDist) continue;
      // Leckerlis im selben Raum klar bevorzugen, andere Räume/Etagen aber zuverlässig wittern!
      const score = d + (treat.room === pet.room ? 0 : 4.5) + (floorDelta > 1 ? 3.5 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = treat;
      }
    }
    return best;
  }

  consumeTreatNear(x, z, pet) {
    if (!pet) return null;
    const desire = pet.mind.evaluateTreatDesire(this.time);
    if (desire.level === 'full') return null;
    const treat = this.treats.find(
      (t) => !t.eaten && Math.hypot(t.x - x, t.z - z) < 0.95 && Math.abs((t.y ?? 0) - (pet.y ?? 0)) < 0.8
    );
    if (!treat) return null;
    treat.eaten = true;
    pet.mind.eatTreat(0.28);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.16, 0, 1);
    pet.mind.addBond(1.6);
    this.recordQuestEvent('treat', 1);
    this.emit('treatEaten', { treatId: treat.id, x: treat.x, y: treat.y, z: treat.z, petId: pet.id });
    this.emit('stateChanged', { reason: 'treatEaten' });
    return treat;
  }

  // ---------------------------------------------------------------------------
  // Simulations-Schritt: step(dt, activeToyState)
  // ---------------------------------------------------------------------------
  step(dt, activeToyState = null) {
    const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.2);
    if (safeDt <= 0) return;

    this.time += safeDt;
    if (this._playQuestCooldown > 0) {
      this._playQuestCooldown = Math.max(0, this._playQuestCooldown - safeDt);
    }

    // Tageszeit
    if (this.timeMode === 'auto') {
      this.hour = (this.hour + safeDt * (24 / 720)) % 24;
    } else if (this.timeMode === 'morning') {
      this.hour = 8.5;
    } else if (this.timeMode === 'noon') {
      this.hour = 13.0;
    } else if (this.timeMode === 'dusk') {
      this.hour = 18.75;
    } else if (this.timeMode === 'night') {
      this.hour = 22.5;
    }

    // Automatischer Jahreszeiten-Wechsel (`seasonMode === 'auto'`, alle ~260s Spielzeit!)
    if (this.seasonMode === 'auto') {
      this._seasonTimer = (typeof this._seasonTimer === 'number' ? this._seasonTimer : 260) - safeDt;
      if (this._seasonTimer <= 0) {
        this._seasonTimer = 260;
        const idx = SEASONS.indexOf(this.season);
        const nextSeason = SEASONS[(idx + 1) % SEASONS.length];
        this.setSeason(nextSeason, { fromAuto: true });
      }
    }

    // Automatische Obergeschoss-Lichter beim Dämmerungs-/Nacht- und Morgen-Übergang
    this._syncAutoRoomLights();

    // Sanfter Wetterwechsel (inkl. Gewitter `'storm'`!)
    if (this.weatherMode === 'auto') {
      this.weatherTimer -= safeDt;
      if (this.weatherTimer <= 0) {
        const roll = Math.random();
        const nextWeather = roll < 0.48 ? 'sunny' : roll < 0.72 ? 'breeze' : roll < 0.90 ? 'rain' : 'storm';
        if (nextWeather !== this.weather) {
          this.weather = nextWeather;
          this.emit('stateChanged', { reason: 'weather', weather: this.weather, weatherMode: this.weatherMode });
          if (this.weather === 'storm') {
            this._lightningTimer = randRange(9, 18);
            this._addJournal('⛈️', 'Ein dramatisches Gewitter zieht auf – Blitze erhellen den Himmel!');
            this._notifyStormShelter();
          } else if (this.weather === 'rain') {
            if (this._isSnowing()) {
              this._addJournal('❄️', 'Leise rieseln frische Schneeflocken in den Wintergarten!');
            } else {
              this._addJournal('🌧️', 'Ein gemütlicher kleiner Regen prasselt ans Fenster.');
            }
            this._notifyRainShelter();
          } else if (this.weather === 'sunny') {
            this._addJournal('☀️', 'Die Sonne blinzelt wieder golden in den Garten!');
          }
        }
        this.weatherTimer = randRange(160, 260);
      }
    }

    // Gewitter-Blitze alle 9..18s + charakterabhängige Tier-KI-Reaktion
    if (this.weather === 'storm') {
      this._lightningTimer = (typeof this._lightningTimer === 'number' ? this._lightningTimer : randRange(9, 18)) - safeDt;
      if (this._lightningTimer <= 0) {
        this._lightningTimer = randRange(9, 18);
        this._triggerLightningStrike(Math.round(randRange(0.72, 1.0) * 100) / 100);
      }
    }

    // Schmetterlinge im Garten bewegen
    this._stepButterflies(safeDt);

    // Nachbarschafts-Simulation („Die Schnurr-Allee“): Kinder, Opa Emil, Spaziergänger, Stadt-Tiere & Saison-Szenen
    if (this.neighborhood) {
      const hasUpperFloor = this.unlockedRooms.has('bedroom') || this.unlockedRooms.has('atelier');
      const nbStep = this.neighborhood.step(safeDt, {
        hour: this.hour,
        weather: this.weather,
        pets: this.pets,
        season: this.season,
        hasUpperFloor
      });
      if (nbStep && Array.isArray(nbStep.events) && nbStep.events.length > 0) {
        this._handleNeighborhoodEvents(nbStep.events);
      }
    }

    // Abgelaufene Leckerlis aufräumen
    if (this.treats.length > 0) {
      this.treats = this.treats.filter((t) => !t.eaten && this.time - t.bornAt < 45);
    }

    // Dachboden-Spieluhr Auto-Stop nach 28s
    if (this.loftMusicBoxActive && this._loftMusicBoxUntil > 0 && this.time >= this._loftMusicBoxUntil) {
      this.loftMusicBoxActive = false;
      this._loftMusicBoxUntil = 0;
      this.emit('loftMusicBoxChanged', { active: false, duration: 0 });
      this.emit('stateChanged', { reason: 'loftMusicBoxChanged', active: false });
    }

    // Seifenblasen-Maschine Auto-Stop nach 14s
    if (this.bubbleMachineActive && this._bubbleMachineUntil > 0 && this.time >= this._bubbleMachineUntil) {
      this.bubbleMachineActive = false;
      this._bubbleMachineUntil = 0;
      this.emit('stateChanged', { reason: 'bubbleMachineStopped', active: false });
    }

    // Dynamische Haus- & Garten-Überraschungs-Events (4 Events mit Timer & Ablauf)
    // Während des Einzugs-Onboardings sanft pausiert für reine Spielfreude!
    if (this._isOnboardingProtected()) {
      if (this.activeHouseEvent) {
        this.activeHouseEvent = null;
      }
      this._nextEventAt = Math.max(this._nextEventAt ?? 55, this.time + 35);
    } else if (this.activeHouseEvent) {
      if (this.time >= this.activeHouseEvent.expiresAt) {
        const expiredId = this.activeHouseEvent.id;
        this.activeHouseEvent = null;
        this._nextEventAt = this.time + randRange(145, 200);
        this.emit('houseEventEnded', { eventId: expiredId, claimed: false });
        this.emit('stateChanged', { reason: 'houseEventEnded', eventId: expiredId });
      }
    } else if (this.time >= (this._nextEventAt ?? 55)) {
      this.triggerHouseEvent();
    }

    // Versteckspiel-Mini-Loop („Wo hat sich [Tier] versteckt?“ – alle ~210s nach dem Onboarding)
    if (this._isOnboardingProtected()) {
      this._nextHideAndSeekAt = Math.max(this._nextHideAndSeekAt ?? 210, this.time + 120);
    } else if (this.activeHideAndSeek) {
      if (this.time >= this.activeHideAndSeek.expiresAt) {
        const expired = this.activeHideAndSeek;
        const hiddenPet = this.getPetById(expired.petId);
        if (hiddenPet && hiddenPet.state === 'hiding') {
          const safePos = this._clampSafeFloorWithFurniture(hiddenPet.room, hiddenPet.x, hiddenPet.z, SPECIES[hiddenPet.species]?.size ?? 0.45);
          hiddenPet.x = safePos.x;
          hiddenPet.z = safePos.z;
          hiddenPet.y = getFloorHeightAt(hiddenPet.room, hiddenPet.x, hiddenPet.z, null);
          hiddenPet.state = 'idle';
          hiddenPet.stateTimer = 2.0;
          hiddenPet.actionLabel = 'Kommt kichernd aus dem Versteck hervor';
          this._setThought(hiddenPet, '🙈', 'Hihi, hier war ich versteckt!', 4.2);
        }
        this.activeHideAndSeek = null;
        this._nextHideAndSeekAt = this.time + 210;
        this.emit('hideAndSeekExpired', { ...expired });
        this.emit('stateChanged', { reason: 'hideAndSeekExpired', petId: expired.petId });
      }
    } else if (this.time >= (this._nextHideAndSeekAt ?? 210)) {
      const started = this.startHideAndSeek();
      if (!started?.ok) {
        this._nextHideAndSeekAt = this.time + 90;
      }
    }

    // Haus-Level-Up-Geschenk-Check (fängt zuverlässig jede XP-Quelle ab!)
    this._houseLevelCheckAcc = (this._houseLevelCheckAcc || 0) + safeDt;
    if (this._houseLevelCheckAcc >= 1.5) {
      this._houseLevelCheckAcc = 0;
      this.checkHouseLevelUp();
    }

    // Solange die Küche noch nicht offen ist (oder während Onboarding-Schutz), bleibt das Katzenklo sauber!
    if (!this.unlockedRooms.has('kitchen') || this._isOnboardingProtected()) {
      this.litterDirt = 0;
    }

    // Stark schmutziges Katzenklo: regelmäßige Stink-Wolke (alle ~8s, niemals nervig! Ab CleanBox Pro St. 2 unterdrückt!)
    if (this.unlockedRooms.has('kitchen') && this.litterDirt >= 0.62 && this.getMachineLevel('selfCleanLitter') < 2) {
      this._litterStinkAcc = (this._litterStinkAcc || 0) + safeDt;
      if (this._litterStinkAcc >= 8.0) {
        this._litterStinkAcc = 0;
        this.emit('litterStink', {
          x: LITTER_POS[0],
          y: LITTER_POS[1] + 0.35,
          z: LITTER_POS[2]
        });
      }
    } else {
      this._litterStinkAcc = 0;
    }

    // Sanfter passiver Garten-Schatz (nur wenn Sonnengarten freigeschaltet!)
    if (this.unlockedRooms.has('garden')) {
      this._treasureSpawnAcc += safeDt;
      const spawnInterval = this.gardenUpgraded ? 55 : 95;
      const maxTreasures = this.gardenUpgraded ? 6 : 4;
      if (this._treasureSpawnAcc >= spawnInterval) {
        this._treasureSpawnAcc = 0;
        if (this.treasures.length < maxTreasures) {
          const b = ROOMS.garden.bounds;
          const pos = this.clampToRoom(
            'garden',
            randRange(b.minX + 0.8, b.maxX - 1.0),
            randRange(b.minZ + 0.8, b.maxZ - 0.8),
            0.5
          );
          const kind = this.gardenUpgraded && Math.random() < 0.35 ? 'gift' : Math.random() < 0.5 ? 'coin' : 'clover';
          const amount = kind === 'gift' ? 14 : kind === 'coin' ? 8 : 6;
          this._spawnTreasureAt('garden', pos.x, pos.z, kind, amount, false);
        }
      }
    }

    // Aktives Spielzeug (rotes Band, Ball, Laserpunkt)
    if (activeToyState && activeToyState.active !== false && activeToyState.tool) {
      const pos = activeToyState.pos || {
        x: activeToyState.x,
        y: activeToyState.y || 0,
        z: activeToyState.z,
        room: activeToyState.room
      };
      if (activeToyState.tool === 'ball' && typeof pos.x === 'number' && typeof pos.z === 'number') {
        this.ball = {
          ...(this.ball || {}),
          active: true,
          x: pos.x,
          y: pos.y || 0,
          z: pos.z,
          room: pos.room || this.inferRoomAt(pos.x, pos.y || 0, pos.z),
          until: this.time + 1.2
        };
      }
      if (typeof pos.x === 'number' && typeof pos.z === 'number') {
        this.reactToToy(activeToyState.tool, pos);
      }
    }
    if (this.ball && this.ball.active && this.time >= (this.ball.until || 0) && !this.pets.some((p) => p.carryingBall)) {
      this.ball.active = false;
    }

    // Pflanzen-Aura (Katzenminze-Topf hebt Stimmung im selben Raum)
    const plantRooms = new Set(
      this.furniture.filter((f) => f.itemId === 'pottedPlant').map((f) => f.room)
    );

    // Alle Tiere aktualisieren & Etagen-Präsenz für natürliche Obergeschoss-Neugier mittracken
    for (const pet of this.pets) {
      this._stepPet(pet, safeDt, plantRooms.has(pet.room));
      if (pet.room === 'loft') {
        this._lastLoftVisitAt = this.time;
      } else if (pet.room === 'bedroom' || pet.room === 'atelier') {
        this._lastSecondFloorVisitAt = this.time;
      }
    }

    // 6 Smart-Helfer-Maschinen: Automatisierung & emergente Interaktionen (inkl. Brummi-Taxi!)
    this._tickSmartMachines(safeDt);

    // Gemütliche Gesundheits- & Routine-Kontrollen („Dr. Sonnenschein“)
    this._stepVetHealthRoutine(safeDt);

    // Kaninchen-Warn-Klopfen (`thump`): Erschrickt kurz, wenn ein Hund im Galopp/Zoomies <= 1.5m vorbeirennt!
    for (const rabbit of this.pets) {
      if (rabbit.species !== 'rabbit') continue;
      if (
        rabbit.state === 'sleep' ||
        rabbit.state === 'stairs' ||
        rabbit.state === 'jump' ||
        rabbit.state === 'petted' ||
        rabbit.state === 'belly' ||
        rabbit.state === 'thump' ||
        rabbit.elevatedSpot ||
        this.time < (rabbit._thumpCooldownUntil || 0)
      ) {
        continue;
      }
      for (const dog of this.pets) {
        if (dog.species !== 'dog' || dog.room !== rabbit.room) continue;
        const dogFast = dog.state === 'gallop' || dog.state === 'zoomies' || dog.state === 'fetchReturn';
        if (!dogFast) continue;
        if (distXZ(rabbit.x, rabbit.z, dog.x, dog.z) <= 1.5) {
          rabbit._thumpCooldownUntil = this.time + 12.0;
          rabbit._recentThumpUntil = this.time + 12.0;
          rabbit.waypoints = [];
          rabbit._climbPlan = null;
          rabbit._poseGlide = null;
          rabbit.vx = 0;
          rabbit.vz = 0;
          rabbit.speed = 0;
          rabbit.yaw = Math.atan2(dog.x - rabbit.x, dog.z - rabbit.z);
          rabbit.state = 'thump';
          rabbit.stateTimer = 1.6;
          rabbit.jumpY = 0.14;
          rabbit.actionLabel = 'Klopft wachsam mit der Hinterpfote!';
          rabbit.reason = `${dog.name} ist stürmisch vorbeigeflitzt – kurzes Warn-Klopfen!`;
          this._setThought(rabbit, '🐰', '*Klopf!* Huch, so schnell!', 2.8);
          this.emit('particles', { kind: 'dust', x: rabbit.x, y: rabbit.y + 0.08, z: rabbit.z, count: 5 });
          this.emit('petSound', { petId: rabbit.id, species: 'rabbit', kind: 'warn', x: rabbit.x, y: rabbit.y, z: rabbit.z });
          rabbit._activeAction = { type: 'afterThumpHop', awayFromX: dog.x, awayFromZ: dog.z };
          this._addPetLog(rabbit, '🐰', `Klopfte wachsam mit der Hinterpfote, als ${dog.name} vorbeisauste!`);
          this._syncPetExpression(rabbit);
          break;
        }
      }
    }

    // Emergente Nahbereichs-Reaktionen (Überraschungs-Buckel & Grenzen setzen!)
    this._proximityCheckAcc += safeDt;
    if (this._proximityCheckAcc >= 0.65) {
      this._proximityCheckAcc = 0;
      this._checkProximityReactions();
    }

    // Emergente Nachbarschafts-Reaktionen (Opa Emil am Briefkasten, Abend-Auto, Kinder am Zaun!)
    this._neighborhoodCheckAcc += safeDt;
    if (this._neighborhoodCheckAcc >= 0.75) {
      this._neighborhoodCheckAcc = 0;
      this._checkNeighborhoodReactions();
    }

    // Zuverlässige Tier-zu-Tier-Separation (auch im Spielzeug-Gewusel!)
    for (let i = 0; i < this.pets.length; i++) {
      const a = this.pets[i];
      if (this._skipSeparation(a)) continue;
      for (let j = i + 1; j < this.pets.length; j++) {
        const b = this.pets[j];
        if (b.room !== a.room || this._skipSeparation(b)) continue;
        if (
          (a.state === 'cuddle' && b.state === 'cuddle') ||
          (a.state === 'mutualGroom' && b.state === 'mutualGroom') ||
          (a.state === 'noseGreet' && b.state === 'noseGreet')
        ) {
          continue;
        }
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const d = Math.hypot(dx, dz);
        const toyScrum =
          a.state === 'chaseToy' ||
          b.state === 'chaseToy' ||
          a.state === 'gallop' ||
          b.state === 'gallop' ||
          a.state === 'wallReach' ||
          b.state === 'wallReach' ||
          a.state === 'zoomies' ||
          b.state === 'zoomies';
        const aBowlActive =
          a.room === 'kitchen' &&
          (a.state === 'eat' ||
            a.state === 'drink' ||
            ((a._activeAction?.type === 'eatBowl' || a._activeAction?.type === 'drinkBowl') &&
              distXZ(a.x, a.z, 2.3, -1.7) < 1.8));
        const bBowlActive =
          b.room === 'kitchen' &&
          (b.state === 'eat' ||
            b.state === 'drink' ||
            ((b._activeAction?.type === 'eatBowl' || b._activeAction?.type === 'drinkBowl') &&
              distXZ(b.x, b.z, 2.3, -1.7) < 1.8));
        const extraGap = toyScrum ? 0.36 : 0.26;
        const minDist =
          aBowlActive && bBowlActive
            ? 0.48
            : (SPECIES[a.species]?.size || 0.4) + (SPECIES[b.species]?.size || 0.4) + extraGap;
        if (d < minDist) {
          const nx = d > 1e-4 ? dx / d : Math.cos((i + j) * 2.1);
          const nz = d > 1e-4 ? dz / d : Math.sin((i + j) * 2.1);
          const totalPush = (minDist - d) * Math.min(1, Math.max(0.28, safeDt * 9.5));
          const aOnBed = this._isOnRaisedSleepFurniture(a) && a.waypoints.length === 0;
          const bOnBed = this._isOnRaisedSleepFurniture(b) && b.waypoints.length === 0;
          if (aOnBed && bOnBed) continue;
          const aGroundedPose =
            a.state === 'belly' || a.state === 'submit' || a.state === 'sleep' || a.state === 'eat' || a.state === 'drink';
          const bGroundedPose =
            b.state === 'belly' || b.state === 'submit' || b.state === 'sleep' || b.state === 'eat' || b.state === 'drink';
          const shareA = aOnBed ? 0 : bOnBed ? 1 : aGroundedPose && !bGroundedPose ? 0.15 : bGroundedPose && !aGroundedPose ? 0.85 : 0.5;
          const shareB = 1 - shareA;
          const bothMoving = a.waypoints.length > 0 && b.waypoints.length > 0;
          const sideX = bothMoving ? -nz * totalPush * 0.35 : 0;
          const sideZ = bothMoving ? nx * totalPush * 0.35 : 0;
          const radA = SPECIES[a.species]?.size ?? 0.45;
          const radB = SPECIES[b.species]?.size ?? 0.45;
          const ca = this._clampSafeFloor(a.room, a.x - nx * totalPush * shareA - sideX, a.z - nz * totalPush * shareA - sideZ, radA, 0.28);
          const cb = this._clampSafeFloor(b.room, b.x + nx * totalPush * shareB + sideX, b.z + nz * totalPush * shareB + sideZ, radB, 0.28);
          a.x = ca.x;
          a.z = ca.z;
          b.x = cb.x;
          b.z = cb.z;
        }
      }
    }

    // Zuverlässiges Möbel-Kollisions-Ausweichen (inkl. Pappkarton-Laschen radius + 0.22!)
    this._avoidFurniture(safeDt);

    // Dynamisches Ausweichen mit Saugroboter „Brummi“ nach Tier-/Möbel-Separation (null Clipping!)
    this._avoidRoboVac(safeDt);

    // Hausweite 3D-Boden-Höhen-Synchronisation nach Separation & Kollisionsauflösung (0 Einsink-Frames!)
    for (const pet of this.pets) {
      this._syncGroundY(pet, safeDt);
    }

    // Auto-Save alle 20 Sekunden
    this._autosaveAcc += safeDt;
    if (this._autosaveAcc >= 20) {
      this._autosaveAcc = 0;
      this.save();
    }
  }

  _skipSeparation(pet) {
    if (
      this._isRoboVacRider(pet) ||
      pet.state === 'carried' ||
      pet.state === 'hiding' ||
      pet.state === 'stairs' ||
      pet.state === 'fly' ||
      pet.state === 'jump' ||
      Boolean(pet.elevatedSpot) ||
      Boolean(pet._stairWaiting)
    ) {
      return true;
    }
    const wp = pet.waypoints[0];
    if (
      wp &&
      (wp.kind === 'portal' ||
        wp.kind === 'stairsEntry' ||
        wp.kind === 'stairsExit' ||
        wp.kind === 'stairs' ||
        wp.kind === 'surfaceWalk')
    ) {
      return true;
    }
    if (pet.waypoints.length > 0 && pet.waypoints.some((w) => w.kind === 'stairs')) {
      const nearBottom =
        pet.room === 'living' &&
        distXZ(pet.x, pet.z, WORLD_PORTALS.stairsBottom.x, WORLD_PORTALS.stairsBottom.z) <= 1.5;
      const nearTop =
        pet.room === 'loft' &&
        distXZ(pet.x, pet.z, WORLD_PORTALS.stairsTop.x, WORLD_PORTALS.stairsTop.z) <= 1.5;
      const nearUpperBottom =
        pet.room === 'loft' &&
        distXZ(pet.x, pet.z, WORLD_PORTALS.upperStairsBottom.x, WORLD_PORTALS.upperStairsBottom.z) <= 1.5;
      const nearUpperTop =
        (pet.room === 'bedroom' || pet.room === 'atelier') &&
        distXZ(pet.x, pet.z, WORLD_PORTALS.upperStairsTop.x, WORLD_PORTALS.upperStairsTop.z) <= 1.5;
      if (nearBottom || nearTop || nearUpperBottom || nearUpperTop) {
        return true;
      }
    }
    return false;
  }

  _avoidFurniture(dt) {
    for (const pet of this.pets) {
      if (
        this._isRoboVacRider(pet) ||
        pet.state === 'carried' ||
        pet.state === 'hiding' ||
        pet.state === 'jump' ||
        pet.state === 'stairs' ||
        pet.state === 'fly' ||
        Boolean(pet.elevatedSpot) ||
        Boolean(pet._poseGlide)
      ) {
        continue;
      }
      const wp0 = pet.waypoints[0];
      if (wp0 && wp0.kind === 'surfaceWalk') continue;
      if (wp0 && wp0.kind === 'portal' && distXZ(pet.x, pet.z, wp0.x, wp0.z) < 0.55) continue;
      const isStairTransition = Boolean(
        wp0 && (wp0.kind === 'stairs' || wp0.kind === 'stairsEntry' || wp0.kind === 'stairsExit')
      );

      const petRadius = SPECIES[pet.species]?.size ?? 0.45;
      const roomBounds = ROOMS[pet.room]?.bounds || null;
      const activeFurnUid =
        pet._activeAction?.furnUid ||
        pet._activeAction?.spot?.furnUid ||
        pet._activeAction?.attraction?.furnUid ||
        null;
      const isActivelyMoving =
        pet.waypoints.length > 0 &&
        pet.speed > 0.05 &&
        !(pet.state === 'scurry' && (pet._scurryPauseTimer || 0) > 0);
      const openCenter = pet.room === 'living' ? LIVING_RUG_POS : (ROOMS[pet.room]?.center || { x: 0, z: 0 });

      // 1. Statische Hausmöbel-Kollision (blaue Couch, Bücherregal, Stehlampe, Treppe, Küchenzeile, Kräutertisch, Treppenloch!)
      if (!isStairTransition) {
        const staticRes = pushOutOfStaticObstacles(pet.room, pet.x, pet.z, petRadius, roomBounds, {
          ignoreStairs: false
        });
        if (staticRes.pushed) {
          let sx = staticRes.x;
          let sz = staticRes.z;
          // Tangentiales Vorbeigleiten für laufende Tiere
          if (isActivelyMoving && (Math.abs(staticRes.nx) > 1e-4 || Math.abs(staticRes.nz) > 1e-4)) {
            const goalX = wp0 ? wp0.x : openCenter.x;
            const goalZ = wp0 ? wp0.z : openCenter.z;
            const gx = goalX - sx;
            const gz = goalZ - sz;
            let tx = -staticRes.nz;
            let tz = staticRes.nx;
            if (tx * gx + tz * gz < 0) {
              tx = -tx;
              tz = -tz;
            }
            const slide = clamp((pet.speed || 1.4) * dt * 0.72, 0.014, 0.16);
            const afterSlide = pushOutOfStaticObstacles(
              pet.room,
              sx + tx * slide,
              sz + tz * slide,
              petRadius,
              roomBounds,
              { ignoreStairs: false }
            );
            sx = afterSlide.x;
            sz = afterSlide.z;
          }
          const clampedStatic = this.clampToRoom(pet.room, sx, sz, 0.28);
          pet.x = clampedStatic.x;
          pet.z = clampedStatic.z;
        }

        // Ziel-Wegpunkt notfalls ebenfalls aus statischem Möbel herausschieben
        if (pet.waypoints.length === 1 && pet.waypoints[0].kind === 'move' && pet.waypoints[0].room === pet.room) {
          const wp = pet.waypoints[0];
          if (getPointStaticClearance(pet.room, wp.x, wp.z, petRadius) < -0.02) {
            const nudged = this._clampSafeFloor(pet.room, wp.x, wp.z, petRadius, 0.30);
            wp.x = nudged.x;
            wp.z = nudged.z;
          }
        }
      }

      // 2. Dynamische Möbel-Kollision (auch für ruhige Boden-Zustände: idle, noseGreet, groom, eat, sitWait, playBow, sniffTrail!)
      for (const furn of this.furniture) {
        if (furn.room !== pet.room) continue;
        if (SHOP_ITEM_MAP.get(furn.itemId)?.walkable) continue;
        if (pet.elevatedSpot?.furnUid === furn.uid) continue;

        const isOccupyingThis = pet.onFurnitureUid === furn.uid;
        const isTargetingThis = furn.occupant === pet.id || activeFurnUid === furn.uid;
        const isHoppingApproach = pet._activeAction?.type === 'hopOntoFurniture' && pet._activeAction.furnUid === furn.uid;

        // Katzenminze-Topf (`pottedPlant`): IMMER Außen-Abstand (>= 0.54m) einhalten, auch beim Schnuppern!
        if (furn.itemId === 'pottedPlant' && (isOccupyingThis || isTargetingThis)) {
          const hardMin = 0.54;
          const dx = pet.x - furn.x;
          const dz = pet.z - furn.z;
          const d = Math.hypot(dx, dz);
          if (d < hardMin) {
            const nx = d > 1e-4 ? dx / d : 0;
            const nz = d > 1e-4 ? dz / d : 1;
            const pushed = this._clampSafeFloor(pet.room, furn.x + nx * (hardMin + 0.02), furn.z + nz * (hardMin + 0.02), petRadius, 0.28);
            pet.x = pushed.x;
            pet.z = pushed.z;
          }
          continue;
        }

        // Auf dem eigenen belegten Möbel (z. B. plushBed, royalPillow, gardenSwing) bleiben, außer beim Anlauf um den Rand herum
        if (isOccupyingThis && !isHoppingApproach) continue;
        if (!isHoppingApproach && isTargetingThis) continue;

        const avoidInfo = this._getFurnitureAvoidRadius(furn, petRadius);
        const minDist = isHoppingApproach ? 0.56 : avoidInfo.minDist;
        const dx = pet.x - furn.x;
        const dz = pet.z - furn.z;
        const d = Math.hypot(dx, dz);
        if (d < minDist) {
          const nx = d > 1e-4 ? dx / d : Math.cos((pet.id.charCodeAt(0) || 1) * 1.7);
          const nz = d > 1e-4 ? dz / d : Math.sin((pet.id.charCodeAt(0) || 1) * 1.7);
          const pushFactor = isActivelyMoving ? Math.min(1, Math.max(0.65, dt * 18)) : 1.0;
          const push = (minDist - d) * pushFactor;

          let nextX = pet.x + nx * push;
          let nextZ = pet.z + nz * push;

          // Tangentiales Gleiten (±(-nz, nx)) für laufende Tiere, damit sie wie Wasser um Möbel herumfließen!
          if (isActivelyMoving) {
            const goalX = wp0 ? wp0.x : openCenter.x;
            const goalZ = wp0 ? wp0.z : openCenter.z;
            const gx = goalX - pet.x;
            const gz = goalZ - pet.z;
            const gLen = Math.hypot(gx, gz);

            let tx = -nz;
            let tz = nx;
            if (gLen > 1e-4) {
              const dotGoal = tx * gx + tz * gz;
              if (Math.abs(dotGoal) > 0.1 * gLen) {
                if (dotGoal < 0) {
                  tx = nz;
                  tz = -nx;
                }
              } else {
                // Fast frontal aufs Möbelzentrum -> Richtung offene Raummitte ausweichen
                const cx = openCenter.x - pet.x;
                const cz = openCenter.z - pet.z;
                if (tx * cx + tz * cz < 0) {
                  tx = nz;
                  tz = -nx;
                }
              }
            }

            // Wand-Check aus Sicht der Tier-Position: falls der Tangenten-Schritt gegen eine Wand klemmt, freie Seite wählen!
            const probeStep = 0.65;
            const probeChosen = this.clampToRoom(
              pet.room,
              pet.x + tx * probeStep,
              pet.z + tz * probeStep,
              0.3
            );
            const probeOpp = this.clampToRoom(
              pet.room,
              pet.x - tx * probeStep,
              pet.z - tz * probeStep,
              0.3
            );
            const clearChosen = distXZ(probeChosen.x, probeChosen.z, furn.x, furn.z);
            const clearOpp = distXZ(probeOpp.x, probeOpp.z, furn.x, furn.z);
            const moveChosen = distXZ(probeChosen.x, probeChosen.z, pet.x, pet.z);
            const moveOpp = distXZ(probeOpp.x, probeOpp.z, pet.x, pet.z);
            if (
              (clearChosen < minDist - 0.14 || moveChosen < probeStep * 0.55) &&
              clearOpp > clearChosen + 0.08 &&
              moveOpp > moveChosen + 0.05
            ) {
              tx = -tx;
              tz = -tz;
            }

            const slide = clamp(Math.max(push * 0.85, (pet.speed || 1.4) * dt * 0.82), 0.016, 0.22);
            nextX += tx * slide;
            nextZ += tz * slide;
          }

          const clamped = isStairTransition
            ? { x: nextX, z: nextZ }
            : this._clampSafeFloor(pet.room, nextX, nextZ, petRadius, 0.28);
          pet.x = clamped.x;
          pet.z = clamped.z;

          // Verhindert Feststecken, falls das zufällige Ziel mitten in einem Möbelstück (oder zwischen Möbel & Wand) liegt
          if (pet.waypoints.length === 1 && pet.waypoints[0].kind === 'move' && pet.waypoints[0].room === furn.room && !isHoppingApproach) {
            const wp = pet.waypoints[0];
            const wd = distXZ(wp.x, wp.z, furn.x, furn.z);
            if (wd < minDist - 0.04) {
              const nudged = this._findUnblockedPointAroundFurniture(
                furn.room,
                furn,
                wp.x,
                wp.z,
                minDist,
                petRadius
              );
              wp.x = nudged.x;
              wp.z = nudged.z;
            }
          }
        }
      }

      // 3. Finale Anti-Clipping-Sicherung gegen statische Hindernisse (falls Möbel-Ausweichen ins Hindernis geschoben hat)
      if (!isStairTransition) {
        const finalStatic = pushOutOfStaticObstacles(pet.room, pet.x, pet.z, petRadius, roomBounds, {
          ignoreStairs: false
        });
        if (finalStatic.pushed) {
          const clampedFinal = this.clampToRoom(pet.room, finalStatic.x, finalStatic.z, 0.28);
          pet.x = clampedFinal.x;
          pet.z = clampedFinal.z;
        }
      }
    }
  }

  _checkProximityReactions() {
    for (let i = 0; i < this.pets.length; i++) {
      const a = this.pets[i];
      if (a.state === 'stairs' || a.state === 'jump' || a.elevatedSpot || a.isRetreating) continue;
      if (a.waypoints.some((w) => w.kind === 'stairs' || w.kind === 'stairsEntry')) continue;
      for (let j = i + 1; j < this.pets.length; j++) {
        const b = this.pets[j];
        if (b.room !== a.room || b.state === 'stairs' || b.state === 'jump' || b.elevatedSpot || b.isRetreating) continue;
        if (b.waypoints.some((w) => w.kind === 'stairs' || w.kind === 'stairsEntry')) continue;
        const d = distXZ(a.x, a.z, b.x, b.z);

        // 0. Kleiner Zank / Streit zwischen Hund & Katze (`petSquabble`, d < 2.2) über zentrale KI & Manieren!
        if (
          !this._isOnboardingProtected() &&
          d < 2.2 &&
          this.time >= (this._globalMischiefCooldownUntil || 0) &&
          !a.mischief &&
          !b.mischief &&
          ((a.species === 'dog' && b.species === 'cat') || (a.species === 'cat' && b.species === 'dog'))
        ) {
          const dog = a.species === 'dog' ? a : b;
          const cat = a.species === 'cat' ? a : b;
          const busyForSquabble = (p) =>
            p.state === 'sleep' ||
            p.state === 'petted' ||
            p.state === 'belly' ||
            p.state === 'toilet' ||
            p.state === 'eat' ||
            p.state === 'drink' ||
            p.state === 'groggy' ||
            p.state === 'wallReach' ||
            p.state === 'requestPlayer' ||
            p.state === 'sheepish' ||
            p.state === 'angryBark' ||
            p.state === 'archBack' ||
            Boolean(p._climbPlan) ||
            Boolean(p._poseGlide) ||
            this._isMinorAilment(p.mind.condition);
          if (!busyForSquabble(dog) && !busyForSquabble(cat)) {
            const friendship = Math.min(dog.mind.getFriendship(cat.id), cat.mind.getFriendship(dog.id));
            const lowManners = dog.mind.manners < 0.60 || cat.mind.manners < 0.60;
            const notBothAngels = dog.mind.manners < 0.85 || cat.mind.manners < 0.85;
            if (notBothAngels && (friendship < 0.65 || lowManners)) {
              const chance = Math.max(
                dog.mind.evaluateMischiefChance('petSquabble'),
                cat.mind.evaluateMischiefChance('petSquabble')
              );
              if (Math.random() < chance) {
                this._startPetSquabble(dog, cat);
                continue;
              }
            }
          }
        }

        if (d > 1.25) continue;

        // 1. Plötzliche Überraschung: Ein Tier flitzt direkt an einer entspannten Katze vorbei -> kurzer Katzenbuckel (`archBack`)!
        const aFast = a.state === 'zoomies' || a.state === 'gallop';
        const bFast = b.state === 'zoomies' || b.state === 'gallop';
        if (aFast && b.species === 'cat' && (b.state === 'idle' || b.state === 'walk') && !b._climbPlan && b._surpriseCooldown <= 0) {
          b.waypoints = [];
          b._climbPlan = null;
          b.vx = 0;
          b.vz = 0;
          b.speed = 0;
          b.yaw = Math.atan2(a.x - b.x, a.z - b.z);
          b.state = 'archBack';
          b.stateTimer = 1.7;
          b._surpriseCooldown = 22;
          b.actionLabel = 'Erschrickt kurz mit Katzenbuckel!';
          b.reason = `${a.name} ist überraschend dicht vorbeigeflitzt`;
          this._setThought(b, '🐈', 'Huch! Nicht so schnell!', 2.6);
          this._addPetLog(b, '🐈', `Machte einen kurzen Überraschungs-Buckel, als ${a.name} vorbeisauste.`);
          this.unlockMoment('cat_arch');
          continue;
        }
        if (bFast && a.species === 'cat' && (a.state === 'idle' || a.state === 'walk') && !a._climbPlan && a._surpriseCooldown <= 0) {
          a.waypoints = [];
          a._climbPlan = null;
          a.vx = 0;
          a.vz = 0;
          a.speed = 0;
          a.yaw = Math.atan2(b.x - a.x, b.z - a.z);
          a.state = 'archBack';
          a.stateTimer = 1.7;
          a._surpriseCooldown = 22;
          a.actionLabel = 'Erschrickt kurz mit Katzenbuckel!';
          a.reason = `${b.name} ist überraschend dicht vorbeigeflitzt`;
          this._setThought(a, '🐈', 'Huch! Nicht so schnell!', 2.6);
          this._addPetLog(a, '🐈', `Machte einen kurzen Überraschungs-Buckel, als ${b.name} vorbeisauste.`);
          this.unlockMoment('cat_arch');
          continue;
        }

        // 2. Grenzen setzen (`warn`/`pawTap` -> `giveSpace`) wenn solitude > 0.58 oder Schlaf gestört wird
        const checkBoundary = (tiredPet, intruder) => {
          if (tiredPet._boundaryCooldown > 0 || intruder._boundaryCooldown > 0) return false;
          if (tiredPet.state === 'requestPlayer' || intruder.state === 'requestPlayer') return false;
          if (
            intruder.state === 'sleep' ||
            intruder.state === 'giveSpace' ||
            intruder.state === 'petted' ||
            intruder.state === 'belly' ||
            intruder.state === 'cuddle' ||
            intruder.state === 'mutualGroom'
          ) {
            return false;
          }
          const wantsSpace =
            tiredPet.mind.solitude > 0.58 ||
            (tiredPet.state === 'sleep' && tiredPet.mind.getFriendship(intruder.id) < 0.45);
          if (!wantsSpace) return false;
          this._triggerBoundaryExchange(tiredPet, intruder);
          return true;
        };

        if (!checkBoundary(a, b)) {
          checkBoundary(b, a);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Nachbarschafts-Integration („Die Schnurr-Allee“): Events & Emergente KI-Reaktionen
  // ---------------------------------------------------------------------------
  _handleNeighborhoodEvents(events) {
    for (const ev of events) {
      if (!ev || !ev.type) continue;

      if (ev.type === 'fenceCompliment') {
        const pet = ev.petId ? this.getPetById(ev.petId) : null;
        if (pet) {
          pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.34, 1.0);
          pet.mind.learn('company', 0.65, this.time);
          this._addPetLog(pet, ev.icon || '💕', `Bekam ein Zaun-Kompliment von ${ev.visitorName}: „${ev.text}“`);
        }
        this._addJournal(ev.icon || '💕', `${ev.visitorName}: „${ev.text}“`);
        this.emit('particles', { kind: 'hearts', x: ev.x, y: 1.25, z: ev.z, count: 6 });
        this.emit('fenceCompliment', { ...ev, coins: 0 });
        this.emit('stateChanged', { reason: 'fenceCompliment', visitorId: ev.visitorId });
      } else if (ev.type === 'mailDelivered') {
        const sender = ev.mail?.sender || 'der Nachbarschaft';
        this._addJournal('📮', `Opa Emil hat eine Postkarte von ${sender} in den Briefkasten gelegt!`);
        this.emit('particles', { kind: 'sparkles', x: MAILBOX_POS[0], y: 1.15, z: MAILBOX_POS[2], count: 8 });
        this.emit('mailDelivered', { mail: ev.mail, pos: [...MAILBOX_POS] });
        this.emit('stateChanged', { reason: 'mailDelivered' });
      } else if (ev.type === 'shopDeliveryArrived') {
        this._completeShopDelivery(ev);
      } else if (ev.type === 'roofBirdChirp') {
        this._onRoofBirdChirp(ev);
      } else if (ev.type === 'neighborCatMeow') {
        this._onNeighborCatMeow(ev);
      } else if (ev.type === 'neighborDogBark') {
        this._onNeighborDogBark(ev);
      }
    }
  }

  _emitTownAmbienceSound(soundKind, x, y, z, cooldownSec = 14.0) {
    if (!this._townAmbienceSoundCooldownUntil) {
      this._townAmbienceSoundCooldownUntil = { birdChirp: 0, catMeow: 0, dogBark: 0 };
    }
    const cdUntil = this._townAmbienceSoundCooldownUntil[soundKind] || 0;
    if (this.time < cdUntil) return false;
    this._townAmbienceSoundCooldownUntil[soundKind] = this.time + cooldownSec;
    this.emit('townAmbienceSound', { kind: soundKind, x, y, z });
    return true;
  }

  _isPetAvailableForTownLook(pet) {
    if (!pet || !pet.mind) return false;
    return !(
      pet.state === 'sleep' ||
      pet.state === 'petted' ||
      pet.state === 'belly' ||
      pet.state === 'stairs' ||
      pet.state === 'jump' ||
      pet.state === 'toilet' ||
      pet.state === 'eat' ||
      pet.state === 'drink' ||
      pet.state === 'groggy' ||
      pet.state === 'carried' ||
      pet.state === 'wallReach' ||
      pet.state === 'requestPlayer' ||
      pet.state === 'angryBark' ||
      Boolean(pet._poseGlide)
    );
  }

  _onRoofBirdChirp(ev, opts = null) {
    const x = Number.isFinite(ev.x) ? ev.x : -1.5;
    const y = Number.isFinite(ev.y) ? ev.y : 8.55;
    const z = Number.isFinite(ev.z) ? ev.z : -0.6;
    if (!opts?.skipSound) {
      this._emitTownAmbienceSound('birdChirp', x, y, z, 14.0);
    }
    this.emit('roofBirdChirp', { x, y, z });

    // Wache Katzen (besonders am Fenster, Dachboden, Obergeschoss oder Garten) schauen gebannt hoch zum Dach!
    const candidates = this.pets
      .filter((pet) => {
        if (!this._isPetAvailableForTownLook(pet)) return false;
        if ((pet._townEventReactCooldown || 0) > 0) return false;
        if (pet.species === 'cat') return true;
        if (pet.species === 'bird' && (pet.room === 'garden' || pet.room === 'loft' || pet.room === 'living')) return true;
        return false;
      })
      .sort((a, b) => {
        const prio = (p) =>
          (p.species === 'cat' ? 4 : 1) +
          (p.elevatedSpot?.id === 'window' ? 5 : 0) +
          (p.room === 'loft' || p.room === 'bedroom' || p.room === 'atelier' ? 4 : 0) +
          (p.room === 'garden' ? 3 : 0);
        return prio(b) - prio(a);
      });

    for (const pet of candidates.slice(0, 2)) {
      pet._townEventReactCooldown = 14.0;
      pet.lookAtPoint = { x, y, z, kind: 'roofBird' };
      pet._lookAtUntil = this.time + 3.8;
      if (pet.waypoints.length === 0) {
        pet.yaw = lerpAngle(pet.yaw, Math.atan2(x - pet.x, z - pet.z), 0.65);
      }
      pet.mind.happiness = clamp(pet.mind.happiness + 0.02, 0.34, 1.0);
      pet.mind.learn(pet.species === 'cat' ? 'window' : 'perch', 0.58, this.time);
      pet.earMood = 'alert';
      if (pet.species === 'bird') {
        this._setThought(pet, '🎵', 'Tschilp! Hallo Dach-Vogel!', 3.8);
      } else {
        this._setThought(pet, '👀', 'Ein Vogel auf dem Dach!!', 4.0);
        this._addPetLog(pet, '🐦', 'Richtete den Blick gebannt auf den kleinen Vogel auf dem Hausdach.');
      }
    }
  }

  _onNeighborCatMeow(ev, opts = null) {
    const x = Number.isFinite(ev.x) ? ev.x : 3.0;
    const z = Number.isFinite(ev.z) ? ev.z : 5.95;
    if (!opts?.skipSound) {
      this._emitTownAmbienceSound('catMeow', x, 0.45, z, 16.0);
    }
    this.emit('neighborCatMeow', { x, z });

    // Wache Tiere im Erdgeschoss (Wohnzimmer/Küche) oder Garten schauen neugierig zum Zaun!
    const candidates = this.pets
      .filter((pet) => {
        if (!this._isPetAvailableForTownLook(pet)) return false;
        if ((pet._townEventReactCooldown || 0) > 0) return false;
        return pet.room === 'garden' || pet.room === 'living' || pet.room === 'kitchen';
      })
      .sort((a, b) => {
        const prio = (p) => (p.room === 'garden' ? 4 : 2) + (p.species === 'cat' ? 2 : 0) + (p.elevatedSpot?.id === 'window' ? 2 : 0);
        return prio(b) - prio(a);
      });

    for (const pet of candidates.slice(0, 3)) {
      pet._townEventReactCooldown = 14.0;
      pet.lookAtPoint = { x, y: 0.45, z, kind: 'strayCat' };
      pet._lookAtUntil = this.time + 4.2;
      if (pet.waypoints.length === 0) {
        pet.yaw = lerpAngle(pet.yaw, Math.atan2(x - pet.x, z - pet.z), 0.65);
      }
      pet.mind.happiness = clamp(pet.mind.happiness + 0.02, 0.34, 1.0);
      pet.mind.learn('company', 0.56, this.time);
      pet.earMood = 'alert';
      this._setThought(pet, '👀', 'Hallo Nachbars-Katze!', 4.2);
      this._addPetLog(pet, '🐈', 'Entdeckte Nachbars-Katze Minka neugierig am Vorgartenzaun.');
    }
  }

  _onNeighborDogBark(ev, opts = null) {
    const x = Number.isFinite(ev.x) ? ev.x : 2.5;
    const z = Number.isFinite(ev.z) ? ev.z : 6.15;
    if (!opts?.skipSound) {
      this._emitTownAmbienceSound('dogBark', x, 0.55, z, 12.0);
    }
    this.emit('neighborDogBark', { x, z });

    // Wache Hunde antworten wedelnd & freundlich, wache Katzen spitzen neugierig die Ohren!
    for (const pet of this.pets) {
      if (!this._isPetAvailableForTownLook(pet)) continue;
      if ((pet._townEventReactCooldown || 0) > 0) continue;

      if (pet.species === 'dog') {
        pet._townEventReactCooldown = 14.0;
        pet.lookAtPoint = { x, y: 0.55, z, kind: 'walkerDog' };
        pet._lookAtUntil = this.time + 4.2;
        if (pet.waypoints.length === 0) {
          pet.yaw = lerpAngle(pet.yaw, Math.atan2(x - pet.x, z - pet.z), 0.72);
        }
        pet.tailMood = 'wag_fast';
        pet.earMood = 'alert';
        pet.mind.happiness = clamp(pet.mind.happiness + 0.03, 0.34, 1.0);
        pet.mind.learn('company', 0.62, this.time);
        this._setThought(pet, '🐾', 'Wuff! Hallo zurück!', 4.2);
        this._addPetLog(pet, '🐕', 'Wedelte begeistert und bellte Nachbarshund Bello freundlich zurück!');
        this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.85, z: pet.z, count: 4 });
      } else if (
        pet.species === 'cat' &&
        (pet.room === 'garden' || pet.room === 'living' || pet.room === 'kitchen' || pet.elevatedSpot?.id === 'window')
      ) {
        pet._townEventReactCooldown = 15.0;
        pet.lookAtPoint = { x, y: 0.55, z, kind: 'walkerDog' };
        pet._lookAtUntil = this.time + 3.4;
        if (pet.waypoints.length === 0) {
          pet.yaw = lerpAngle(pet.yaw, Math.atan2(x - pet.x, z - pet.z), 0.55);
        }
        pet.earMood = 'alert';
        pet.mind.learn('window', 0.54, this.time);
        this._setThought(pet, '🐱', 'Oho, da bellt ein Hund draußen…', 3.6);
      }
    }
  }

  _getFenceTargetForPet(pet, visitor, seekCuddle = false) {
    const inside = visitor?.insideFencePos || [11.8, 0, 4.15];
    const spot = visitor?.spotPos || [11.8, 0, 5.8];
    const isRightFence = spot[0] - inside[0] > 0.8;

    let tx = inside[0];
    let tz = inside[2];

    if (pet.species === 'cat' && !seekCuddle) {
      // Katzen schlendern würdevoll heran und bleiben ~1.3m vor dem Zaun sitzen (bei Schmuselust ganz dicht dran!)
      if (isRightFence) {
        tx = inside[0] - 1.3;
        tz = inside[2] + randRange(-0.35, 0.35);
      } else {
        tx = inside[0] + randRange(-0.4, 0.4);
        tz = inside[2] - 1.3;
      }
    } else if (pet.species === 'hamster') {
      if (isRightFence) {
        tx = inside[0] - 0.55;
        tz = inside[2] + randRange(-0.5, 0.5);
      } else {
        tx = inside[0] + randRange(-0.6, 0.6);
        tz = inside[2] - 0.45;
      }
    } else if (pet.species === 'rabbit') {
      if (isRightFence) {
        tx = inside[0] - 0.65;
        tz = inside[2] + randRange(-0.4, 0.4);
      } else {
        tx = inside[0] + randRange(-0.45, 0.45);
        tz = inside[2] - 0.6;
      }
    } else {
      // Hund & Singvogel ganz dicht an den Gartenzaun (sauber geclampt im Garten)
      if (isRightFence) {
        tx = inside[0] - 0.35;
        tz = inside[2] + randRange(-0.35, 0.35);
      } else {
        tx = inside[0] + randRange(-0.35, 0.35);
        tz = inside[2] - 0.25;
      }
    }

    const petRadius = SPECIES[pet.species]?.size ?? 0.48;
    return this._clampSafeFloor('garden', tx, tz, petRadius, 0.32);
  }

  _sendDogToMailman(pet) {
    this._releaseFurniture(pet);
    pet.socialTarget = null;
    pet._lastMailmanReactAt = this.time;
    pet._neighborhoodReactCooldown = 14;
    const corner = this.clampToRoom('garden', 7.4, 4.3, 0.28);
    pet.actionLabel = 'Flitzt zu Opa Emil an die Gartenecke!';
    pet.reason = 'Hat Briefträger Opa Emil am Briefkasten gehört';
    this._setThought(pet, '📮', 'Wuff! Opa Emil bringt Post!', 4.2);
    this._sendPetTo(pet, 'garden', corner.x, corner.z, 'gallop', {
      type: 'greetMailmanArrive'
    });
  }

  _sendPetToFenceVisitor(pet, visitor, wantsAffection = false) {
    if (!visitor) return;
    this._releaseFurniture(pet);
    pet.socialTarget = null;
    pet._neighborhoodReactCooldown = 18;
    pet._curiousVisitorId = null;
    pet._curiousVisitorUntil = 0;

    const seekCuddle = Boolean(wantsAffection || pet.mind.affection >= 0.50);
    const target = this._getFenceTargetForPet(pet, visitor, seekCuddle);
    const vName = visitor.name || 'dem Besuch';
    const d = distXZ(pet.x, pet.z, target.x, target.z);

    let moveState = 'walk';
    if (pet.species === 'dog') {
      moveState = d > 2.4 || pet.room !== 'garden' ? 'gallop' : 'walk';
      pet.actionLabel = seekCuddle
        ? `Flitzt zu ${vName} am Zaun für Streicheleinheiten!`
        : `Flitzt wedelnd zu ${vName} an den Zaun!`;
      pet.reason = seekCuddle
        ? `Sehnt sich nach Nähe und möchte sich von ${vName} am Zaun kraulen lassen`
        : `Möchte ${vName} am Gartenzaun begeistert begrüßen`;
      this._setThought(pet, seekCuddle ? '💕' : '🐶', seekCuddle ? `Kraule mich, ${vName}!` : 'Hallo ihr Lieben!', 3.8);
    } else if (pet.species === 'cat') {
      moveState = 'walk';
      pet.actionLabel = seekCuddle
        ? `Schlendert schmusig zu ${vName} an den Zaun`
        : `Schlendert würdevoll Richtung ${vName}`;
      pet.reason = seekCuddle
        ? `Hat Lust auf sanftes Kinnkraulen bei ${vName} am Gartenzaun`
        : `Möchte ${vName} gelassen aus sicherem Abstand beobachten`;
      this._setThought(pet, seekCuddle ? '💕' : '🐱', seekCuddle ? `Hallo ${vName}, streichel mich!` : 'Na, wer schaut denn da?', 3.6);
    } else if (pet.species === 'rabbit') {
      moveState = 'walk';
      pet.actionLabel = seekCuddle
        ? `Hoppelt verschmust zu ${vName} an den Zaun`
        : `Hoppelt neugierig zu ${vName} am Zaun`;
      pet.reason = seekCuddle
        ? `Möchte sich von ${vName} die weichen Samtohren kraulen lassen`
        : `Ist neugierig auf ${vName} und möchte am Zaun Männchen machen`;
      this._setThought(pet, seekCuddle ? '💕' : '🐰', seekCuddle ? `Kraul meine Öhrchen, ${vName}!` : `Oh, ${vName} winkt!`, 3.6);
    } else if (pet.species === 'hamster') {
      moveState = 'scurry';
      pet.actionLabel = `Wuselt neugierig Richtung Zaun zu ${vName}`;
      pet.reason = seekCuddle
        ? `Möchte lieb an ${vName}s Fingern am Zaun schnuppern`
        : `Möchte ${vName} eine schnelle Hamster-Ehrenrunde zeigen`;
      this._setThought(pet, seekCuddle ? '💕' : '🐹', seekCuddle ? `Hallo ${vName}! Schnupper!` : 'Flitz, flitz zum Zaun!', 3.6);
    } else if (pet.species === 'bird') {
      moveState = 'fly';
      pet.actionLabel = `Flattert zu ${vName} an den Gartenzaun`;
      pet.reason = `Möchte ${vName} am Zaun ein fröhliches Ständchen singen`;
      this._setThought(pet, '🐦', 'Tschilp! Besuch am Zaun!', 3.6);
    }

    this._sendPetTo(pet, 'garden', target.x, target.z, moveState, {
      type: 'fenceGreetArrive',
      visitorId: visitor.id,
      visitorName: vName,
      wantsAffection: seekCuddle,
      visitorPos: visitor.spotPos ? [...visitor.spotPos] : [visitor.x, 0, visitor.z],
      insideFencePos: visitor.insideFencePos ? [...visitor.insideFencePos] : [target.x, 0, target.z]
    });
  }

  _checkNeighborhoodReactions() {
    if (!this.neighborhood) return;
    const nb = this.neighborhood.getState();

    const isBusyForNeighborhood = (pet) =>
      pet.state === 'sleep' ||
      pet.state === 'petted' ||
      pet.state === 'belly' ||
      pet.state === 'stairs' ||
      pet.state === 'jump' ||
      pet.state === 'toilet' ||
      pet.state === 'eat' ||
      pet.state === 'drink' ||
      pet.state === 'groggy' ||
      pet.state === 'wallReach' ||
      pet.state === 'requestPlayer' ||
      pet.state === 'sheepish' ||
      pet.state === 'angryBark' ||
      Boolean(pet._poseGlide);

    // 1. Opa Emil am Briefkasten -> Hund flitzt direkt in die vordere Gartenecke & bellt freundlich!
    if (
      this.weather !== 'rain' &&
      this.weather !== 'storm' &&
      nb.mailman.active &&
      nb.mailman.phase === 'at_mailbox'
    ) {
      for (const pet of this.pets) {
        if (pet.species !== 'dog') continue;
        if (pet.room !== 'garden' && pet.room !== 'kitchen') continue;
        if (isBusyForNeighborhood(pet)) continue;
        if (this.time - (pet._lastMailmanReactAt || -40) < 24) continue;
        if (pet._activeAction?.type === 'greetMailmanArrive') continue;
        if (pet.mind.energy < 0.25) continue;
        this._sendDogToMailman(pet);
        break;
      }
    }

    // 2. Beleuchtetes Abend-/Nachtauto („Knutschkugel“) -> Katze auf Fensterbank/Garten beobachtet fasziniert per lookAtPoint!
    if (nb.vehicles.car.active && nb.vehicles.car.headlights) {
      const car = nb.vehicles.car;
      if (car.x >= -18 && car.x <= 22) {
        for (const pet of this.pets) {
          if (pet.species !== 'cat') continue;
          const onWindow = pet.elevatedSpot?.id === 'window';
          const inGarden = pet.room === 'garden';
          if (!onWindow && !inGarden) continue;
          if (pet.state === 'sleep' || pet.state === 'stairs' || pet.state === 'jump' || pet.state === 'groggy') continue;

          pet.lookAtPoint = { x: car.x, y: 0.75, z: car.z };
          pet._lookAtUntil = this.time + 2.4;
          if (pet.waypoints.length === 0) {
            pet.yaw = lerpAngle(pet.yaw, Math.atan2(car.x - pet.x, car.z - pet.z), 0.35);
            if (onWindow && pet.stateTimer < 2.0) {
              pet.stateTimer = 2.2;
            }
          }
          if ((pet._carLookCooldown || 0) <= 0) {
            pet._carLookCooldown = 18;
            this._setThought(pet, '🚗', 'Ooh, leuchtende Lichter draußen…', 3.4);
            this._addPetLog(pet, '🚗', 'Beobachtete fasziniert die Scheinwerfer der vorbeifahrenden Knutschkugel.');
          }
        }
      }
    }

    // 3. Kinder winken am Zaun -> wache, entspannte Garten-/Küchen-Tiere bemerken es & lassen die Utility-AI entscheiden!
    if (this.weather !== 'rain' && this.weather !== 'storm' && nb.fenceVisitors.length > 0) {
      for (const pet of this.pets) {
        if (isBusyForNeighborhood(pet)) continue;
        if ((pet._neighborhoodReactCooldown || 0) > 0) continue;
        if (pet._activeAction?.type === 'fenceGreetArrive' || pet._activeAction?.type === 'greetMailmanArrive') continue;
        if (pet.mind.energy < 0.30 || pet.mind.solitude >= 0.58) continue;

        const canNotice =
          pet.room === 'garden' ||
          (pet.room === 'kitchen' && (pet.species === 'dog' || pet.species === 'bird'));
        if (!canNotice) continue;

        const isCasuallyIdle =
          pet.state === 'idle' ||
          (pet.state === 'walk' && (!pet._activeAction || pet._activeAction.type === 'idlePause'));
        if (isCasuallyIdle) {
          pet.stateTimer = Math.min(pet.stateTimer, 0.2);
          pet._decideCooldown = Math.min(pet._decideCooldown, 0.12);
        }
      }
    }

    // 4. Nachbarschafts-Laden-Lieferanten am Tor/Zaun -> wache Tiere schauen neugierig hin!
    const atFenceDeliveries = Array.isArray(nb.activeDeliveries)
      ? nb.activeDeliveries.filter((d) => d.phase === 'at_fence')
      : [];
    if (atFenceDeliveries.length > 0) {
      const delivery = atFenceDeliveries[0];
      for (const pet of this.pets) {
        if (isBusyForNeighborhood(pet)) continue;
        if (pet.room !== 'garden' && pet.room !== 'kitchen' && pet.elevatedSpot?.id !== 'window') continue;
        pet.lookAtPoint = { x: delivery.x, y: 1.05, z: delivery.z };
        pet._lookAtUntil = this.time + 2.8;
        if (pet.waypoints.length === 0 && !pet.elevatedSpot) {
          pet.yaw = lerpAngle(pet.yaw, Math.atan2(delivery.x - pet.x, delivery.z - pet.z), 0.35);
        }
      }
    }

    // 5. Lebendige Stadt-Tiere (Dach-Vogel, Nachbars-Katze Minka, Nachbarshund Bello) -> Blickkontakt wacher Haustiere!
    if (nb.roofBird?.active && nb.roofBird.phase === 'perched') {
      for (const pet of this.pets) {
        if (pet.species !== 'cat' || isBusyForNeighborhood(pet)) continue;
        if (pet.elevatedSpot?.id !== 'window' && pet.room !== 'loft' && pet.room !== 'garden') continue;
        if (pet.lookAtPoint && pet.lookAtPoint.kind !== 'roofBird') continue;
        pet.lookAtPoint = { x: nb.roofBird.x, y: nb.roofBird.y, z: nb.roofBird.z, kind: 'roofBird' };
        pet._lookAtUntil = Math.max(pet._lookAtUntil || 0, this.time + 2.2);
      }
    }
    if (nb.strayCat?.active && nb.strayCat.peeking) {
      for (const pet of this.pets) {
        if (isBusyForNeighborhood(pet)) continue;
        if (pet.room !== 'garden' && pet.elevatedSpot?.id !== 'window') continue;
        if (pet.lookAtPoint && pet.lookAtPoint.kind !== 'strayCat') continue;
        pet.lookAtPoint = { x: nb.strayCat.x, y: 0.45, z: nb.strayCat.z, kind: 'strayCat' };
        pet._lookAtUntil = Math.max(pet._lookAtUntil || 0, this.time + 2.2);
      }
    }
  }

  _triggerBoundaryExchange(tiredPet, intruder) {
    const dx = intruder.x - tiredPet.x;
    const dz = intruder.z - tiredPet.z;
    const d = Math.hypot(dx, dz) || 1;
    const nx = dx / d;
    const nz = dz / d;

    tiredPet._boundaryCooldown = 16;
    intruder._boundaryCooldown = 16;

    const wasSleeping = tiredPet.state === 'sleep';
    tiredPet.waypoints = [];
    tiredPet._climbPlan = null;
    tiredPet.vx = 0;
    tiredPet.vz = 0;
    tiredPet.speed = 0;
    tiredPet.yaw = Math.atan2(dx, dz);
    tiredPet.state = tiredPet.species === 'cat' ? 'pawTap' : 'warn';
    tiredPet.stateTimer = 2.0;
    tiredPet.actionLabel = tiredPet.state === 'pawTap' ? 'Gibt sanftes Pfoten-Signal' : 'Bittet kurz um Raum';
    tiredPet.reason = wasSleeping
      ? `Möchte in Ruhe weiterschlafen (${intruder.name} war zu nah)`
      : `Ist gerade etwas überreizt und braucht einen Moment für sich`;
    this._setThought(tiredPet, '🐾', 'Hey, lass mir kurz Raum!', 3.2);
    tiredPet._activeAction = { type: 'finishBoundary', returnToSleep: wasSleeping };
    this._addPetLog(tiredPet, '🐾', `Zeigte ${intruder.name} sanft seine Grenzen.`);

    // Der andere weicht respektvoll zurück (`giveSpace`)
    const retreat = this.clampToRoom(intruder.room, intruder.x + nx * 1.45, intruder.z + nz * 1.45, 0.4);
    intruder.socialTarget = null;
    intruder.actionLabel = `Weicht ${tiredPet.name} respektvoll aus`;
    intruder.reason = `Respektiert ${tiredPet.name}s Wunsch nach etwas Abstand`;
    this._setThought(intruder, '🕊️', 'Alles klar, ich lass dich!', 3.0);
    this._sendPetToDirect(intruder, intruder.room, retreat.x, retreat.z, 'giveSpace', {
      type: 'idlePause'
    });
    intruder.stateTimer = 2.4;
    this._addPetLog(intruder, '🕊️', `Wich ${tiredPet.name} respektvoll ein Stück aus.`);
  }

  _stepButterflies(dt) {
    const b = ROOMS.garden.bounds;
    for (const bf of this.butterflies) {
      bf.phase += dt * 3.4;
      bf.vx += Math.sin(bf.phase * 0.7) * dt * 0.65;
      bf.vz += Math.cos(bf.phase * 0.55) * dt * 0.65;
      const spd = Math.hypot(bf.vx, bf.vz);
      if (spd > 1.05) {
        bf.vx = (bf.vx / spd) * 1.05;
        bf.vz = (bf.vz / spd) * 1.05;
      }
      bf.x += bf.vx * dt;
      bf.z += bf.vz * dt;
      bf.y = 1.0 + Math.sin(bf.phase * 1.8) * 0.35;

      if (bf.x < b.minX + 0.7 || bf.x > b.maxX - 0.7) bf.vx *= -1;
      if (bf.z < b.minZ + 0.7 || bf.z > b.maxZ - 0.7) bf.vz *= -1;
      bf.x = clamp(bf.x, b.minX + 0.6, b.maxX - 0.6);
      bf.z = clamp(bf.z, b.minZ + 0.6, b.maxZ - 0.6);
    }
  }

  _stepPet(pet, dt, hasPlantAura) {
    const speciesCfg = SPECIES[pet.species] || SPECIES.cat;
    const mind = pet.mind;

    // Hochgehobenes Tier am Kragen: sanftes Baumeln ohne Wegfindung oder Boden-Snap
    if (pet.state === 'carried') {
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.animationPhase += dt * 4.5;
      if (pet.thought.until > 0 && this.time > pet.thought.until) {
        pet.thought = { icon: '', text: '', until: 0 };
      }
      this._syncPetExpression(pet);
      return;
    }

    // Versteckspiel-Zustand (`hiding`): Tier kuschelt sich kichernd in sein Versteck, bis es gefunden wird!
    if (pet.state === 'hiding') {
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.animationPhase += dt * 2.2;
      if (!this.activeHideAndSeek || this.activeHideAndSeek.petId !== pet.id) {
        pet.state = 'idle';
        pet.stateTimer = 1.2;
      } else {
        if (pet.thought.until > 0 && this.time > pet.thought.until) {
          pet.thought = { icon: '', text: '', until: 0 };
        }
        if ((!pet.thought || !pet.thought.text) && Math.random() < dt * 0.08) {
          this._setThought(pet, '🙈', 'Psst… findest du mich?', 3.4);
        }
      }
      this._syncPetExpression(pet);
      return;
    }

    // Brummi-Taxi-Mitfahrer: Position & Sitz-Pose werden exakt von _tickSmartMachines gesteuert
    if (this._isRoboVacRider(pet)) {
      pet.roomStayTimer += dt;
      mind.tick(dt, 'sitWait', this.hour, {
        nearbyPets: 0,
        isRetreating: false,
        season: this.season,
        inColdGarden: false,
        inCoolShade: false,
        foodBowl: this.bowls.food,
        waterBowl: this.bowls.water,
        litterDirt: this.litterDirt,
        mischiefCount: (this.mischiefProps || []).length
      });
      if (hasPlantAura) {
        mind.happiness = clamp(mind.happiness + 0.004 * dt, 0.16, 1.0);
      }
      if (this.getMachineLevel('autoFeeder') >= 2) {
        mind.hunger = clamp(mind.hunger - 0.00085 * dt, 0.02, 0.90);
      }
      pet.animationPhase += dt * 4.2;
      if (pet.thought.until > 0 && this.time > pet.thought.until) {
        pet.thought = { icon: '', text: '', until: 0 };
      }
      this._syncPetExpression(pet);
      return;
    }

    // Raum-Verweilzeit hochzählen (treibt lebendige Raumwechsel!)
    pet.roomStayTimer += dt;

    // Bedürfnisse & Zeit (inkl. Gedränge-Wahrnehmung, Rückzugs-Erholung, Jahreszeiten-Klima & Pflege-Kontext!)
    const nearbyPets = this._countNearbyAwakePets(pet, 2.8);
    if (
      pet._seasonAction &&
      pet.state !== 'sniffTrail' &&
      pet.state !== 'sleep' &&
      pet.state !== 'sitWait' &&
      pet.state !== 'idle' &&
      pet.state !== 'playObject'
    ) {
      pet._seasonAction = null;
      pet._inCoolShade = false;
    }
    mind.tick(dt, pet.state, this.hour, {
      nearbyPets,
      isRetreating: Boolean(pet.isRetreating),
      season: this.season,
      inColdGarden: this.season === 'winter' && pet.room === 'garden',
      inCoolShade: Boolean(pet._inCoolShade),
      foodBowl: this.bowls.food,
      waterBowl: this.bowls.water,
      litterDirt: this.litterDirt,
      mischiefCount: (this.mischiefProps || []).length
    });
    if (hasPlantAura) {
      mind.happiness = clamp(mind.happiness + 0.004 * dt, 0.16, 1.0);
    }
    // Futterspender St. 2+ (Gourmet-Brunnen): sättigt ~20 % länger -> verlangsamt Hunger-Anstieg leicht
    if (this.getMachineLevel('autoFeeder') >= 2 && pet.state !== 'eat') {
      mind.hunger = clamp(mind.hunger - 0.00085 * dt, 0.02, 0.90);
    }
    // Sanfter Onboarding-Schutz: in den ersten Minuten bleiben Bedürfnisse entspannt und liebevoll!
    if (this._isOnboardingProtected()) {
      if (mind.hunger > 0.42) mind.hunger = 0.42;
      if (mind.thirst > 0.42) mind.thirst = 0.42;
      mind.neglectLevel = 0;
      mind.isLethargic = false;
      if (!this.unlockedRooms.has('kitchen') && mind.bowel > 0.45) {
        mind.bowel = 0.45;
      }
    }

    // Ruhiges, frühzeitiges Bedürfnis-Signal (Gedankenblase mit angenehmer Dauer), damit Spieler gemütlich reagieren können!
    if (
      !this._isOnboardingProtected() &&
      this.time >= (pet._needSignalCooldownUntil || 0) &&
      pet.state !== 'sleep' &&
      pet.state !== 'eat' &&
      pet.state !== 'drink' &&
      pet.state !== 'petted' &&
      pet.state !== 'belly' &&
      pet.state !== 'carried' &&
      pet.state !== 'requestPlayer' &&
      (!pet.thought || this.time >= pet.thought.until - 0.5)
    ) {
      if (mind.hunger > 0.60) {
        const foodEmpty = this.unlockedRooms.has('kitchen') && this.bowls.food < 0.12;
        this._setThought(
          pet,
          '🍽️',
          foodEmpty ? 'Mein Napf ist leer… ich hab Hunger!' : 'Mein Bäuchlein knurrt… ein Snack wär toll!',
          5.6
        );
        pet._needSignalCooldownUntil = this.time + 15.0;
      } else if (mind.thirst > 0.60) {
        const waterEmpty = this.unlockedRooms.has('kitchen') && this.bowls.water < 0.12;
        this._setThought(
          pet,
          '💧',
          waterEmpty ? 'Der Wassernapf ist leer… so durstig!' : 'Ich hab langsam Durst auf frisches Wasser…',
          5.6
        );
        pet._needSignalCooldownUntil = this.time + 15.0;
      } else if (mind.hygiene < 0.35) {
        this._setThought(pet, '🪮', 'Mein Fell ist ganz zerzaust… magst du mich bürsten?', 5.6);
        pet._needSignalCooldownUntil = this.time + 16.0;
      } else if (mind.energy < 0.30) {
        this._setThought(pet, '😴', 'Gähn… ich werde ganz schläfrig…', 5.6);
        pet._needSignalCooldownUntil = this.time + 16.0;
      }
    }

    // Getragenes Item live im Maul mitbewegen
    if (pet.carryingItem) {
      const carriedObj = (this.carryItems || []).find((i) => i.id === pet.carryingItem.id);
      if (carriedObj && carriedObj.carriedBy === pet.id) {
        carriedObj.room = pet.room;
        carriedObj.x = pet.x + Math.sin(pet.yaw || 0) * 0.36;
        carriedObj.y = pet.y + 0.24;
        carriedObj.z = pet.z + Math.cos(pet.yaw || 0) * 0.36;
      } else {
        pet.carryingItem = null;
      }
    }

    // Nasse Schlamm-Pfoten beim Herumstromern im Regen-/Gewitter-Garten
    if (pet.room === 'garden' && (this.weather === 'rain' || this.weather === 'storm') && pet.state !== 'fly') {
      pet._muddyPawsUntil = Math.max(pet._muddyPawsUntil || 0, this.time + 22);
    }

    // Im Winter/Regen/Gewitter draußen: sehr seltene Chance auf kleinen Schnupfen (geimpft kaum möglich!)
    if (pet.room === 'garden' && (this.season === 'winter' || this.weather === 'rain' || this.weather === 'storm')) {
      pet._coldExposureAcc = (pet._coldExposureAcc || 0) + dt;
      if (pet._coldExposureAcc >= 60) {
        pet._coldExposureAcc = 0;
        if (this._canGetMinorAilment(pet)) {
          const baseChance = 0.025;
          const wellnessMult = this.getMachineLevel('wellnessStation') >= 2 ? 0.5 : 1.0;
          const chance = (mind.vaccinated ? 0.004 : baseChance) * wellnessMult;
          if (Math.random() < chance) {
            this._assignVetCondition(pet, 'sniffles');
            pet._sneezeAcc = randRange(3.5, 6.5);
          }
        }
      }
    } else if ((pet._coldExposureAcc || 0) > 0) {
      pet._coldExposureAcc = Math.max(0, pet._coldExposureAcc - dt * 0.5);
    }

    // Kränkelnde oder träge Tiere: gelegentliches Niesen/Husten (mit sanftem Cooldown, niemals nervig!)
    if (mind.condition === 'sniffles' || mind.condition === 'tummyAche' || mind.isLethargic) {
      pet._sneezeAcc = (typeof pet._sneezeAcc === 'number' ? pet._sneezeAcc : randRange(7, 13)) - dt;
      if (pet._sneezeAcc <= 0) {
        pet._sneezeAcc = randRange(12, 20);
        if (pet.state !== 'stairs' && pet.state !== 'jump' && pet.state !== 'sleep') {
          this._setThought(pet, '🤧', 'Hatschi… ich fühl mich schlapp', 3.6);
          pet.squash = 0.88;
          this.emit('petSneeze', { pet, x: pet.x, y: pet.y, z: pet.z, kind: 'sneeze' });
          this.emit('particles', {
            kind: 'sparkles',
            x: pet.x,
            y: pet.y + 0.36,
            z: pet.z,
            count: 4,
            color: '#c8ecff'
          });
          if (pet._soundCooldown <= 0) {
            this.emit('petSound', {
              petId: pet.id,
              species: pet.species,
              kind: 'sneeze',
              x: pet.x,
              y: pet.y,
              z: pet.z
            });
            pet._soundCooldown = 5.0;
          }
        }
      }
    }

    // Extra schnelle Energie-Regeneration auf Himmelbett (+35 %), Kratzbaum-Liegeflächen (+25 %), Kuschelkorb / Sternenkissen / Sonnenliege / Couch
    if (
      pet.state === 'sleep' &&
      (pet.onFurnitureUid ||
        isCouchNode(pet.elevatedSpot) ||
        pet.elevatedSpot?.id === 'bedroom_bed' ||
        pet.elevatedSpot?.itemId === 'scratchTower')
    ) {
      if (pet.elevatedSpot?.id === 'bedroom_bed') {
        mind.energy = clamp(mind.energy + 0.024 * dt, 0.08, 1.0);
      } else if (pet.elevatedSpot?.itemId === 'scratchTower') {
        mind.energy = clamp(mind.energy + 0.012 * dt, 0.08, 1.0);
      } else {
        const furn = pet.onFurnitureUid ? this.getFurnitureByUid(pet.onFurnitureUid) : null;
        if (isCouchNode(pet.elevatedSpot) || (furn && SLEEP_FURNITURE_IDS.has(furn.itemId))) {
          mind.energy = clamp(mind.energy + 0.015 * dt, 0.08, 1.0);
        }
      }
    } else if (pet.state === 'sit' && pet.elevatedSpot?.itemId === 'scratchTower') {
      mind.energy = clamp(mind.energy + 0.004 * dt, 0.08, 1.0);
    }

    // Cooldowns & Timer
    if (pet.socialCooldown > 0) pet.socialCooldown = Math.max(0, pet.socialCooldown - dt);
    if (pet._playerRequestCooldown > 0) pet._playerRequestCooldown = Math.max(0, pet._playerRequestCooldown - dt);
    if (pet._soundCooldown > 0) pet._soundCooldown = Math.max(0, pet._soundCooldown - dt);
    if (pet._surpriseCooldown > 0) pet._surpriseCooldown = Math.max(0, pet._surpriseCooldown - dt);
    if (pet._boundaryCooldown > 0) pet._boundaryCooldown = Math.max(0, pet._boundaryCooldown - dt);
    if (pet._neighborhoodReactCooldown > 0) {
      pet._neighborhoodReactCooldown = Math.max(0, pet._neighborhoodReactCooldown - dt);
    }
    if (pet._townEventReactCooldown > 0) {
      pet._townEventReactCooldown = Math.max(0, pet._townEventReactCooldown - dt);
    }
    if (pet._carLookCooldown > 0) pet._carLookCooldown = Math.max(0, pet._carLookCooldown - dt);
    if (pet._curiousVisitorId && this.time > (pet._curiousVisitorUntil || 0)) {
      pet._curiousVisitorId = null;
      pet._curiousVisitorUntil = 0;
    }
    if (pet.playerRequest && this.time > pet.playerRequest.until && pet.state !== 'requestPlayer') {
      pet.playerRequest = null;
      const nextReqCooldown = randRange(60, 85);
      pet._playerRequestCooldown = nextReqCooldown;
      pet._nextRequestAt = this.time + nextReqCooldown;
      this.emit('stateChanged', { reason: 'playerRequestExpired' });
    }
    if (pet.mischief && this.time > pet.mischief.expiresAt) {
      pet.mischief = null;
      this.emit('stateChanged', { reason: 'mischiefExpired', petId: pet.id });
    }
    if (pet.thought.until > 0 && this.time > pet.thought.until) {
      pet.thought = { icon: '', text: '', until: 0 };
    }
    if (pet.lookAtPoint && pet.state !== 'wallReach' && pet._lookAtUntil > 0 && this.time > pet._lookAtUntil) {
      pet.lookAtPoint = null;
      pet._lookAtUntil = 0;
    }

    // Sanftes Squash & Stretch zurück Richtung 1.0
    pet.squash += (1 - pet.squash) * Math.min(1, dt * 8);

    // Hamster-Backentaschen (`cheekPuff`) bauen sich nach 12–20s (oder beim Auspacken in Karton/Kissen) sanft ab
    if (pet.species === 'hamster' && pet.cheekPuff > 0) {
      const furn = pet.onFurnitureUid ? this.getFurnitureByUid(pet.onFurnitureUid) : null;
      const unpackingInNest =
        (pet.state === 'playObject' || pet.state === 'sleep') &&
        furn &&
        (furn.itemId === 'cardboardBox' || furn.itemId === 'plushBed' || furn.itemId === 'royalPillow');
      if (unpackingInNest) {
        pet.cheekPuff = Math.max(0, pet.cheekPuff - dt * 0.18);
      } else if (this.time >= (pet._cheekPuffHoldUntil || 0)) {
        pet.cheekPuff = Math.max(0, pet.cheekPuff - dt * 0.08);
      }
    }

    // Hunde-Hinterbein-Kratzreflex (`kickLeg`) nur beim Kraulen / Bauchkraulen aktiv
    if (pet.kickLeg && pet.state !== 'belly' && pet.state !== 'petted' && pet.pettedTimer <= 0) {
      pet.kickLeg = false;
    }

    // Sprung-Parabel aktiv?
    if (pet.state === 'jump' && pet._jumpData) {
      this._stepJump(pet, dt);
      this._syncPetExpression(pet);
      return;
    }

    // Sanftes Freiraum-Gleiten vor Bauch-Rolle / Unterwerfen / Bodenschlaf
    if (pet._poseGlide) {
      this._stepPoseGlide(pet, dt);
      if (pet.pettedTimer > 0) {
        pet.pettedTimer = Math.max(0, pet.pettedTimer - dt);
      }
      this._syncPetExpression(pet);
      return;
    }

    // Kraul- & Bauch-Zustand
    if (pet.pettedTimer > 0) {
      pet.pettedTimer = Math.max(0, pet.pettedTimer - dt);
      pet.vx = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.animationPhase += dt * 4.5;
      pet.jumpY = 0;
      this._syncGroundY(pet, dt);
      if (pet.bellyTimer > 0) {
        pet.bellyTimer = Math.max(0, pet.bellyTimer - dt);
      }
      if (pet.pettedTimer <= 0) {
        pet.kickLeg = false;
        if (pet.species === 'dog' && pet._wasBrushed) {
          pet._wasBrushed = false;
          this._startShakeOff(pet, 'Schüttelt sich nach dem Bürsten kräftig das glänzende Fell durch');
        } else {
          pet._wasBrushed = false;
          pet.state = 'idle';
          pet.stateTimer = randRange(9.0, 13.0);
          pet._decideCooldown = Math.max(pet._decideCooldown || 0, pet.stateTimer);
          pet.actionLabel = 'Genießt die Ruhe';
          pet.reason = 'Entspannt sich nach den Streicheleinheiten';
        }
      }
      this._syncPetExpression(pet);
      return;
    }

    // Schmetterling live verfolgen (mit sauberer Möbel-/Teich-Umfahrung & Respekt für Ausweich-Wegpunkte)
    if (
      (pet.state === 'chaseButterfly' || (pet.state === 'gallop' && pet._activeAction?.type === 'chaseButterfly')) &&
      pet._activeAction?.type === 'chaseButterfly'
    ) {
      const bf = this.butterflies.find((b) => b.id === pet._activeAction.butterflyId);
      if (bf && pet.room === 'garden') {
        if (pet.waypoints[0]?.kind !== 'detour') {
          const safe = this.clampToRoom('garden', bf.x, bf.z);
          pet.waypoints = this.buildWaypoints(pet, 'garden', safe.x, safe.z);
        }
        pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 1.4)) * 0.34;
      }
    }

    // Zuverlässiger Anti-Stuck-Wächter (misst echten Fortschritt nach Separation & Möbel-Ausweichen!)
    if (
      pet.waypoints.length > 0 &&
      pet.state !== 'stairs' &&
      pet.state !== 'jump' &&
      !pet._stairWaiting &&
      pet.waypoints[0]?.kind !== 'stairs' &&
      pet.waypoints[0]?.kind !== 'stairsExit' &&
      pet.waypoints[0]?.kind !== 'surfaceWalk'
    ) {
      if (typeof pet._lastProgressX !== 'number' || typeof pet._lastProgressZ !== 'number') {
        pet._lastProgressX = pet.x;
        pet._lastProgressZ = pet.z;
        pet._progressCheckAcc = 0;
        pet._stuckTimer = 0;
        pet._stuckRecoveries = 0;
        pet._anchorX = pet.x;
        pet._anchorZ = pet.z;
        pet._anchorAge = 0;
      }

      // 1) Kurzfristiger Fortschritts-Check (< 0.12 m Fortschritt -> _stuckTimer läuft an!)
      pet._progressCheckAcc = (pet._progressCheckAcc || 0) + dt;
      if (typeof pet._anchorX !== 'number' || typeof pet._anchorZ !== 'number') {
        pet._anchorX = pet.x;
        pet._anchorZ = pet.z;
        pet._anchorAge = 0;
      }
      const progressedDist = distXZ(pet.x, pet.z, pet._lastProgressX, pet._lastProgressZ);
      const anchorDisp = distXZ(pet.x, pet.z, pet._anchorX, pet._anchorZ);
      if (progressedDist >= 0.12 && anchorDisp >= 0.22) {
        if (pet._progressCheckAcc <= 0.55) {
          pet._stuckTimer = Math.max(0, (pet._stuckTimer || 0) - 0.35);
        } else {
          pet._stuckTimer = Math.max(0, (pet._stuckTimer || 0) - 0.15);
        }
        pet._lastProgressX = pet.x;
        pet._lastProgressZ = pet.z;
        pet._progressCheckAcc = 0;
      } else if (progressedDist < 0.12 || anchorDisp < 0.22) {
        pet._stuckTimer = (pet._stuckTimer || 0) + dt;
      }

      // 2) Oszillations-/Zappel-Wächter (Netto-Verlagerung über 0.95s Fenster!):
      // Fängt JEDE Engstellen- oder Gedränge-Falle sofort ab, selbst wenn ein Tier pro Frame hin- und herprallt!
      pet._anchorAge = (pet._anchorAge || 0) + dt;
      if (pet._anchorAge >= 0.95) {
        const netDisp = distXZ(pet.x, pet.z, pet._anchorX, pet._anchorZ);
        if (netDisp < 0.24) {
          pet._stuckTimer = Math.max(pet._stuckTimer || 0, 0.96);
        } else {
          pet._stuckRecoveries = 0;
        }
        pet._anchorX = pet.x;
        pet._anchorZ = pet.z;
        pet._anchorAge = 0;
      }

      if ((pet._stuckTimer || 0) >= 0.95) {
        pet._stuckTimer = 0;
        pet._anchorX = pet.x;
        pet._anchorZ = pet.z;
        pet._anchorAge = 0;
        pet._stuckRecoveries = (pet._stuckRecoveries || 0) + 1;

        const isToyChase =
          pet.state === 'chaseToy' ||
          pet.state === 'gallop' ||
          pet.state === 'stalk' ||
          pet._activeAction?.type === 'toy' ||
          pet._activeAction?.type === 'pounceToy' ||
          pet._activeAction?.type === 'startWallReach';

        if (isToyChase && pet._stuckRecoveries >= 2) {
          // Spielzeug liegt unerreichbar hinter einem Hindernis -> elegant zu neugierigem Beobachten wechseln!
          const toyLook =
            pet.lookAtPoint ||
            (pet._activeAction?.x != null
              ? { x: pet._activeAction.x, y: pet.y + 0.15, z: pet._activeAction.z }
              : pet.target
                ? { x: pet.target.x, y: pet.y + 0.15, z: pet.target.z }
                : null);
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const safeStand = this._clampSafeFloorWithFurniture(pet.room, pet.x, pet.z, petRadius, 0.30);
          pet.x = safeStand.x;
          pet.z = safeStand.z;
          pet.waypoints = [];
          pet.target = null;
          pet._activeAction = null;
          pet._climbPlan = null;
          pet._stuckRecoveries = 0;
          pet._progressCheckAcc = 0;
          pet.vx = 0;
          pet.vy = 0;
          pet.vz = 0;
          pet.speed = 0;
          pet.state = 'sit';
          pet.stateTimer = 1.4;
          pet._decideCooldown = 1.4;
          pet._toyBlockedPauseUntil = this.time + 1.4;
          pet._toyBlockedPos = toyLook ? { x: toyLook.x, z: toyLook.z } : { x: pet.x, z: pet.z };
          if (toyLook) {
            pet.lookAtPoint = toyLook;
            pet._lookAtUntil = this.time + 2.2;
            const ldx = toyLook.x - pet.x;
            const ldz = toyLook.z - pet.z;
            if (Math.hypot(ldx, ldz) > 0.06) {
              pet.yaw = Math.atan2(ldx, ldz);
            }
          }
          pet.actionLabel = 'Beobachtet das Spielzeug neugierig';
          pet.reason = 'Hält vor dem Hindernis inne und beobachtet das Spielzeug wachsam';
          if (pet.thought.until < this.time + 0.3) {
            this._setThought(pet, '👀', 'Hmm… da komm ich drumrum!', 2.2);
          }
          pet._lastProgressX = pet.x;
          pet._lastProgressZ = pet.z;
          pet._anchorX = pet.x;
          pet._anchorZ = pet.z;
          pet._anchorAge = 0;
        } else if (pet._stuckRecoveries >= 2) {
          // Stufe 2 – Sauberer Ziel-Reset + sicheres Zurücksetzen auf den nächsten freien Bodenpunkt
          if (pet.carryingBall) {
            this._dropCarriedBall(pet, { reward: false, toPlayBow: false });
          }
          if (pet.carryingItem) {
            this._dropCarriedItem(pet, { reward: false });
          }
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const freeSpot = this.findClearSpotForPose(pet, 0.72);
          if (freeSpot && freeSpot.moved && distXZ(pet.x, pet.z, freeSpot.x, freeSpot.z) <= 2.4) {
            pet.x = freeSpot.x;
            pet.z = freeSpot.z;
          } else {
            const safePos = this._clampSafeFloorWithFurniture(pet.room, pet.x, pet.z, petRadius, 0.30);
            pet.x = safePos.x;
            pet.z = safePos.z;
          }
          pet.waypoints = [];
          pet.target = null;
          pet._activeAction = null;
          pet._climbPlan = null;
          pet.socialTarget = null;
          pet.isRetreating = false;
          pet._stairWaiting = false;
          pet._stairWaitTimer = 0;
          pet._stairLaneOffset = 0;
          this._releaseLoftAttraction(pet);
          pet._stuckRecoveries = 0;
          pet._progressCheckAcc = 0;
          pet.vx = 0;
          pet.vy = 0;
          pet.vz = 0;
          pet.stairDir = 0;
          pet.speed = 0;
          pet.state = 'idle';
          pet.stateTimer = 0.35;
          pet._decideCooldown = 0.35;
          pet._lastProgressX = pet.x;
          pet._lastProgressZ = pet.z;
          pet._anchorX = pet.x;
          pet._anchorZ = pet.z;
          pet._anchorAge = 0;
        } else {
          // Stufe 1 – Umgehungs-Manöver: garantiert freien seitlichen Ausweich-Wegpunkt vorschieben
          const escape = this._findEscapeWaypoint(pet);
          const roomFloorY = ROOMS[pet.room]?.floorY ?? 0;
          if (pet.waypoints[0]?.kind === 'detour') {
            pet.waypoints.shift();
          }
          pet.waypoints.unshift({
            x: escape.x,
            y: roomFloorY,
            z: escape.z,
            room: pet.room,
            kind: 'detour'
          });
          pet._lastProgressX = pet.x;
          pet._lastProgressZ = pet.z;
          pet._progressCheckAcc = 0;
        }
      }
    } else {
      pet._lastProgressX = pet.x;
      pet._lastProgressZ = pet.z;
      pet._progressCheckAcc = 0;
      pet._stuckTimer = 0;
      pet._stuckRecoveries = 0;
      pet._anchorX = pet.x;
      pet._anchorZ = pet.z;
      pet._anchorAge = 0;
    }

    // Selbstheilender Schutz: verwaisten _climbPlan automatisch aufräumen, falls ein externer Zustand ihn unterbrochen hat
    if (
      pet._climbPlan &&
      pet.waypoints.length === 0 &&
      pet.state !== 'jump' &&
      pet._activeAction?.type !== 'climbPlanContinue'
    ) {
      pet._climbPlan = null;
    }

    // Wegpunkte abarbeiten
    const isMoving = pet.waypoints.length > 0;
    if (isMoving) {
      this._movePetAlongWaypoints(pet, dt, speciesCfg);
    } else {
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.stairDir = 0;
      pet.speed = 0;
      this._stepStationaryPetState(pet, dt, speciesCfg);
    }

    // Teich-Schutz im Garten (elliptische Teich-Kollision, außer fliegende Vögel / Sprung)
    if (pet.room === 'garden' && pet.state !== 'fly' && pet.state !== 'jump') {
      const kPond = Math.hypot((pet.x - POND_CENTER.x) / 2.20, (pet.z - POND_CENTER.z) / 1.66);
      if (kPond < 1) {
        const safe = this._avoidPondPoint(pet.x, pet.z, 0.25);
        pet.x = safe.x;
        pet.z = safe.z;
      }
    }

    // Echte 3D-Boden-Höhe (Buddel-Beet, Tipi-Kissen, Kuschelkorb/Samtkissen/Sonnenliege) für alle Boden-Zustände synchronisieren
    this._syncGroundY(pet, dt);

    // Live-Körpersprache synchronisieren
    this._syncPetExpression(pet);

    // Entscheidungs-Takt (~0.4s staggered oder wenn Aktion fertig)
    const nowMoving = pet.waypoints.length > 0;
    pet._decideCooldown -= dt;
    if (!nowMoving && pet.state !== 'jump' && pet.stateTimer <= 0 && pet._decideCooldown <= 0) {
      pet._decideCooldown = 0.36 + Math.random() * 0.12;
      this.decidePet(pet);
      this._syncPetExpression(pet);
    } else if (
      (pet.state === 'idle' || pet.state === 'walk') &&
      !nowMoving &&
      pet._decideCooldown <= 0
    ) {
      pet._decideCooldown = 0.4;
      if (pet.stateTimer <= 0) {
        this.decidePet(pet);
        this._syncPetExpression(pet);
      }
    }
  }

  _movePetAlongWaypoints(pet, dt, speciesCfg) {
    const wp = pet.waypoints[0];
    if (!wp) return;

    const dx = wp.x - pet.x;
    const dy = (wp.y ?? ROOMS[wp.room]?.floorY ?? 0) - pet.y;
    const dz = wp.z - pet.z;

    // Echte Stufen-Treppe entlang STAIR_SPINE (gestaffelte Spuren ±0.18m, Gegenverkehr & Perlenschnur-Folgeabstand!)
    if (wp.kind === 'stairs') {
      pet._stairWaiting = false;
      pet._stairWaitTimer = 0;
      const myDir = dy >= 0 ? 1 : -1;
      if (pet.state !== 'stairs') {
        this._assignStairLane(pet, myDir);
      }

      // Dynamische Treppen-Verkehrskontrolle: Gegenverkehr auf Gegenspur, gleiche Richtung als flüssige Perlenschnur!
      let speedScale = 1.0;
      let hasOncomingOnStairs = false;
      for (const other of this.pets) {
        if (other.id === pet.id || other.state !== 'stairs') continue;
        if (other.stairDir !== 0 && other.stairDir !== myDir) {
          hasOncomingOnStairs = true;
          // Klare Gegenspur garantieren (Aufstieg -0.18 / -0.22, Abstieg +0.20 / +0.22)
          if (myDir > 0 && (pet._stairLaneOffset || 0) > -0.14) {
            pet._stairLaneOffset = -0.18;
          } else if (myDir < 0 && (pet._stairLaneOffset || 0) < 0.14) {
            pet._stairLaneOffset = 0.20;
          }
        }
      }
      for (const other of this.pets) {
        if (other.id === pet.id || other.state !== 'stairs') continue;
        if (other.stairDir === myDir) {
          const aheadY = (other.y - pet.y) * myDir;
          if (aheadY > 0.04) {
            const d3 = Math.hypot(other.x - pet.x, other.y - pet.y, other.z - pet.z);
            if (d3 < 0.72) {
              const otherLane = other._stairLaneOffset || 0;
              const myLane = pet._stairLaneOffset || 0;
              if (!hasOncomingOnStairs && Math.abs(otherLane - myLane) < 0.14) {
                pet._stairLaneOffset = otherLane <= 0 ? 0.18 : -0.18;
              }
              speedScale = Math.min(speedScale, 0.58);
            }
          }
        }
      }

      const targetX = wp.x + (pet._stairLaneOffset || 0);
      const sdx = targetX - pet.x;
      const dist3D = Math.hypot(sdx, dy, dz);
      const splinterMult = pet.mind.condition === 'pawSplinter' ? 0.74 : 1.0;
      const lethargyMult = pet.mind.isLethargic ? 0.76 : 1.0;
      const stairSpeed = 2.35 * pet.mind.traits.tempo * speedScale * splinterMult * lethargyMult;
      pet.state = 'stairs';
      pet.speed = stairSpeed;
      pet.stairDir = myDir;
      pet.vy = dist3D > 1e-4 ? (dy / dist3D) * stairSpeed : 0;
      pet.actionLabel = dy >= 0 ? 'Klettert die Holzstufen hoch' : 'Geht die Holzstufen hinunter';
      pet.reason = dy >= 0 ? 'Steigt Stufe für Stufe die Holztreppe hinauf' : 'Steigt Stufe für Stufe die Holztreppe hinab';
      pet.jumpY = 0;
      pet.animationPhase += dt * (8.2 * speedScale);

      if (dist3D <= stairSpeed * dt + 0.08) {
        pet.x = targetX;
        pet.y = wp.y;
        pet.z = wp.z;
        if (wp.room && wp.room !== pet.room && this.unlockedRooms.has(wp.room)) {
          pet.room = wp.room;
          pet.roomStayTimer = 0;
          if (wp.room === 'loft') {
            this._addPetLog(pet, '✨', 'Kletterte neugierig die Holztreppe zum Dachboden hoch!');
          } else if (wp.room === 'bedroom') {
            this._addPetLog(pet, '🛏️', 'Entdeckte stolz das Traum-Schlafzimmer im 2. Stock!');
          } else if (wp.room === 'atelier') {
            this._addPetLog(pet, '🫧', 'Flitzte begeistert ins Seifenblasen-Atelier im 2. Stock!');
          }
        }
        pet._baseY = ROOMS[pet.room]?.floorY ?? 0;
        pet.waypoints.shift();

        if (pet.waypoints.length === 0) {
          pet.vx = 0;
          pet.vy = 0;
          pet.vz = 0;
          pet.stairDir = 0;
          pet.speed = 0;
          pet._stairLaneOffset = 0;
          pet._stairWaitTimer = 0;
          pet._stairWaiting = false;
          this._onPetArrive(pet);
        } else if (pet.waypoints[0].kind !== 'stairs') {
          pet.vy = 0;
          pet.stairDir = 0;
          pet._stairLaneOffset = 0;
          pet._stairWaitTimer = 0;
          pet._stairWaiting = false;
          pet.state =
            pet._activeAction?.type === 'dogFetchDrop'
              ? 'fetchReturn'
              : pet._activeAction?.type === 'sniffTrailMid' || pet._activeAction?.type === 'sniffTrailEnd'
                ? 'sniffTrail'
                : pet._activeAction?.type === 'zoomies'
                  ? 'zoomies'
                  : pet._activeAction?.type === 'toy' || pet._activeAction?.type === 'eatTreat'
                    ? 'chaseToy'
                    : speciesCfg.flies
                      ? 'fly'
                      : 'walk';
        }
      } else {
        const inv = 1 / dist3D;
        const stepLen = stairSpeed * dt;
        pet.x += sdx * inv * stepLen;
        pet.y += dy * inv * stepLen;
        pet.z += dz * inv * stepLen;
        pet.vx = sdx * inv * stairSpeed;
        pet.vz = dz * inv * stairSpeed;
        if (Math.hypot(sdx, dz) > 0.02) {
          pet.yaw = lerpAngle(pet.yaw, Math.atan2(sdx, dz), dt * 10);
        }
      }
      return;
    }

    // Horizontales Laufen auf erhöhter Fläche (z. B. Sofakissen couch_left <-> couch_mid <-> couch_right auf y = 0.76!)
    if (wp.kind === 'surfaceWalk') {
      const dist2D = Math.hypot(dx, dz);
      const splinterMult = pet.mind.condition === 'pawSplinter' ? 0.74 : 1.0;
      const lethargyMult = pet.mind.isLethargic ? 0.76 : 1.0;
      const surfaceSpeed = 1.15 * clamp(pet.mind.traits.tempo || 1.0, 0.9, 1.12) * splinterMult * lethargyMult;
      const targetSurfY = typeof wp.y === 'number' ? wp.y : (pet.elevatedSpot?.y ?? pet.y);
      pet.state = 'walk';
      pet.speed = surfaceSpeed;
      pet.stairDir = 0;
      pet.vy = 0;
      pet.jumpY = 0;
      pet.y += (targetSurfY - pet.y) * Math.min(1, dt * 14);
      pet.animationPhase += dt * 6.2;

      if (dist2D <= surfaceSpeed * dt + 0.09) {
        pet.x = wp.x;
        pet.y = targetSurfY;
        pet.z = wp.z;
        pet.waypoints.shift();
        if (pet.waypoints.length === 0) {
          pet.vx = 0;
          pet.vz = 0;
          pet.speed = 0;
          this._onPetArrive(pet);
        }
      } else {
        const inv = 1 / dist2D;
        pet.vx = dx * inv * surfaceSpeed;
        pet.vz = dz * inv * surfaceSpeed;
        pet.x += pet.vx * dt;
        pet.z += pet.vz * dt;
        pet.yaw = lerpAngle(pet.yaw, Math.atan2(dx, dz), dt * 10);
      }
      return;
    }

    pet.stairDir = 0;
    pet.vy = 0;

    const dist2D = Math.hypot(dx, dz);
    const isStalk = pet.state === 'stalk';
    const isScurry = pet.state === 'scurry';
    const isFly = pet.state === 'fly';
    const isFetchReturn = pet.state === 'fetchReturn';
    const isSniffTrail = pet.state === 'sniffTrail';
    const isFast =
      pet.state === 'zoomies' ||
      pet.state === 'gallop' ||
      pet.state === 'run' ||
      pet.state === 'chaseToy' ||
      pet.state === 'chaseButterfly' ||
      pet.state === 'socialPlay';

    // Hamster-Signaturgangart `scurry`: Stop-and-Go-Wuseln mit kurzen Schnüffel-Pausen!
    if (isScurry) {
      if ((pet._scurryPauseTimer || 0) > 0) {
        pet._scurryPauseTimer = Math.max(0, pet._scurryPauseTimer - dt);
        pet.vx = 0;
        pet.vz = 0;
        pet.speed = 0;
        pet.animationPhase += dt * 4.0;
        return;
      }
      pet._scurryRunTimer = (pet._scurryRunTimer ?? 0.75) - dt;
      if (pet._scurryRunTimer <= 0 && dist2D > 0.65) {
        pet._scurryPauseTimer = randRange(0.22, 0.38);
        pet._scurryRunTimer = randRange(0.55, 0.95);
        pet.vx = 0;
        pet.vz = 0;
        pet.speed = 0;
        return;
      }
    }

    // Deutlich unterscheidbare Gangarten: stalk (~0.75 m/s) vs walk (~1.45 m/s) vs gallop (3.9–4.6 m/s)!
    let moveSpeed;
    const tempo = clamp(pet.mind.traits.tempo || 1.0, 0.85, 1.16);
    if (isStalk) {
      moveSpeed = 0.75 * clamp(tempo, 0.92, 1.08);
    } else if (isSniffTrail) {
      moveSpeed = 1.15 * clamp(tempo, 0.92, 1.08);
    } else if (isFetchReturn) {
      moveSpeed = clamp(3.6 * clamp(tempo, 0.92, 1.12), 3.3, 4.0);
    } else if (isFly) {
      moveSpeed = clamp((speciesCfg.runSpeed || 4.2) * tempo, 3.6, 4.5);
    } else if (isScurry) {
      moveSpeed = 2.35 * tempo;
    } else if (isFast) {
      const fastBase =
        pet.state === 'zoomies'
          ? 4.45
          : pet.state === 'gallop'
            ? 4.25
            : Math.max(3.9, speciesCfg.runSpeed || 4.1);
      moveSpeed = clamp(fastBase * tempo, 3.9, 4.6);
    } else if (pet.state === 'giveSpace') {
      moveSpeed = 1.25 * tempo;
    } else {
      // Ruhiges, elegantes Schlendern (`walk`: ~1.45 m/s)
      const walkBase =
        pet.species === 'dog'
          ? 1.52
          : pet.species === 'rabbit'
            ? 1.42
            : pet.species === 'hamster'
              ? 1.35
              : 1.45;
      moveSpeed = walkBase * clamp(tempo, 0.9, 1.1);
    }
    if (pet.mind.condition === 'pawSplinter') {
      moveSpeed *= 0.74;
    }
    if (pet.mind.isLethargic) {
      moveSpeed *= 0.76;
    }
    pet.speed = moveSpeed;

    pet.animationPhase += dt * (isFast ? 13.0 : isFetchReturn ? 11.5 : isScurry ? 15.0 : isSniffTrail ? 7.2 : isStalk ? 3.8 : 5.8);

    // Fliegen für Vögel (echter 3D-Höhenflug bis auf Wandregale, Bücherregal & Apfelbaum!)
    const floorY = ROOMS[pet.room]?.floorY ?? 0;
    if (isFly && speciesCfg.flies) {
      const wpTargetY = wp.y ?? floorY;
      const cruiseY = Math.max(floorY + 1.25, wpTargetY + 0.25) + Math.sin(pet.animationPhase * 0.85) * 0.24;
      const desiredY = dist2D < 1.35 && wpTargetY > floorY + 0.2 ? lerp(wpTargetY, cruiseY, dist2D / 1.35) : cruiseY;
      pet.y += (clamp(desiredY, floorY + 0.85, floorY + 2.95) - pet.y) * Math.min(1, dt * 6);
      pet.jumpY = 0;
    } else {
      this._syncGroundY(pet, dt);
      if (isStalk || isSniffTrail) {
        pet.jumpY = 0;
      } else if (isFetchReturn) {
        pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 1.05)) * 0.16;
      } else if (pet.species === 'rabbit') {
        pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.95)) * (isFast ? 0.34 : 0.18);
      } else if (pet.state === 'zoomies' || pet.state === 'gallop') {
        pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 1.15)) * 0.26;
      } else if (pet.state !== 'chaseButterfly') {
        pet.jumpY = Math.max(0, pet.jumpY - dt * 2.5);
      }
    }

    // Staubpartikel bei Zoomies / Galopp / Fangspiel
    if (pet.state === 'zoomies' || pet.state === 'gallop' || pet.state === 'socialPlay') {
      pet._stepDustAcc += dt;
      if (pet._stepDustAcc >= 0.24) {
        pet._stepDustAcc = 0;
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.08, z: pet.z, count: 3 });
      }
    }

    const arriveRadius =
      wp.kind === 'portal' || wp.kind === 'stairsEntry' || wp.kind === 'stairsExit'
        ? 0.24
        : pet.waypoints.length > 1 && (wp.kind === 'move' || wp.kind === 'detour')
          ? 0.38
          : 0.22;

    // Höfliches Warten am Treppeneinstieg bei Gegenverkehr (garantiert 0 Deadlocks durch 2.8s-Limit + Gegenspur ±0.22m!)
    const nextWp = pet.waypoints[1];
    if (wp.kind === 'stairsEntry' && nextWp && nextWp.kind === 'stairs' && dist2D <= moveSpeed * dt + arriveRadius + 0.14) {
      const myDir = (nextWp.y ?? 0) - (wp.y ?? pet.y) >= 0 ? 1 : -1;
      let oncomingNear = false;
      for (const other of this.pets) {
        if (other.id === pet.id || other.state !== 'stairs') continue;
        if (other.stairDir !== 0 && other.stairDir !== myDir && Math.abs(other.y - pet.y) < 2.4) {
          oncomingNear = true;
          break;
        }
      }
      if (oncomingNear) {
        if ((pet._stairWaitTimer || 0) < 2.8) {
          pet._stairWaiting = true;
          pet._stairWaitTimer = (pet._stairWaitTimer || 0) + dt;
          pet.vx = 0;
          pet.vy = 0;
          pet.vz = 0;
          pet.speed = 0;
          pet.actionLabel = 'Wartet höflich an der Treppe';
          pet.reason = 'Lässt kurz den Mitbewohner auf der Treppe vorbeikommen';
          pet.animationPhase += dt * 2.2;
          return;
        }
        // Nach 2.8s sofort auf der klaren Gegenspur (±0.22m) loslaufen -> 0 Deadlocks!
        pet._stairWaiting = false;
        pet._stairWaitTimer = 0;
        pet._stairLaneOffset = myDir > 0 ? -0.22 : 0.22;
      } else {
        pet._stairWaiting = false;
        pet._stairWaitTimer = 0;
        this._assignStairLane(pet, myDir);
      }
    } else {
      pet._stairWaiting = false;
    }

    if (dist2D <= moveSpeed * dt + arriveRadius) {
      pet.x = wp.x;
      pet.z = wp.z;
      if (wp.room && this.unlockedRooms.has(wp.room)) {
        if (wp.room !== pet.room) {
          const prevRoom = pet.room;
          pet.room = wp.room;
          pet.roomStayTimer = 0;
          if (prevRoom === 'garden' && wp.room === 'kitchen') {
            this._trySpawnMudPrints(pet);
          }
        }
        pet._baseY = ROOMS[wp.room].floorY;
      }
      const arrivedY = wp.y;
      pet.waypoints.shift();

      if (pet.waypoints.length === 0) {
        pet.vx = 0;
        pet.vz = 0;
        pet.speed = 0;
        if (pet.state === 'fly') {
          pet.y = typeof arrivedY === 'number' ? arrivedY : (ROOMS[pet.room]?.floorY ?? 0);
        }
        this._onPetArrive(pet);
      }
    } else {
      const inv = 1 / dist2D;
      pet.vx = dx * inv * moveSpeed;
      pet.vz = dz * inv * moveSpeed;
      const prevX = pet.x;
      const prevZ = pet.z;
      const intendedDx = pet.vx * dt;
      const intendedDz = pet.vz * dt;
      const intendedMove = Math.hypot(intendedDx, intendedDz);
      let nextX = prevX + intendedDx;
      let nextZ = prevZ + intendedDz;

      // Tangentiales Hindernis-Gleiten (Wall/Obstacle Sliding) direkt im Bewegungsschritt:
      // Verhindert Zappeln an Sofaecken, Bücherregal, Küchenzeile & platzierten Möbeln!
      // Wichtig: Bei Portal-Übergängen (`wp.kind === 'portal'`) darf die Raumgrenze NICHT blockieren,
      // da Portale gezielt knapp außerhalb von `bounds.minX/maxX` liegen (z. B. -1.0 / 6.5)!
      const isPortalApproach = wp.kind === 'portal';
      const isGroundSlideAllowed =
        !isFly &&
        !pet.elevatedSpot &&
        !isPortalApproach &&
        wp.kind !== 'stairsEntry' &&
        wp.kind !== 'stairsExit';

      if (isGroundSlideAllowed && intendedMove > 0.002) {
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const roomBounds = ROOMS[pet.room]?.bounds || null;
        const activeFurnUid =
        pet._activeAction?.furnUid ||
        pet._activeAction?.spot?.furnUid ||
        pet._activeAction?.attraction?.furnUid ||
        null;
        const openCenter = pet.room === 'living' ? LIVING_RUG_POS : (ROOMS[pet.room]?.center || { x: 0, z: 0 });

        const resolveGroundPoint = (qx, qz) => {
          let rx = qx;
          let rz = qz;
          let hit = false;
          let bnx = 0;
          let bnz = 0;

          const sRes = pushOutOfStaticObstacles(pet.room, rx, rz, petRadius, roomBounds, { ignoreStairs: false });
          if (sRes.pushed) {
            rx = sRes.x;
            rz = sRes.z;
            hit = true;
            bnx = sRes.nx;
            bnz = sRes.nz;
          }

          for (const furn of this.furniture) {
            if (!furn || furn.room !== pet.room) continue;
            if (SHOP_ITEM_MAP.get(furn.itemId)?.walkable) continue;
            if (pet.onFurnitureUid === furn.uid || furn.occupant === pet.id || activeFurnUid === furn.uid) continue;
            const { minDist } = this._getFurnitureAvoidRadius(furn, petRadius);
            const fdx = rx - furn.x;
            const fdz = rz - furn.z;
            const fd = Math.hypot(fdx, fdz);
            if (fd < minDist) {
              const fnx = fd > 1e-4 ? fdx / fd : 0;
              const fnz = fd > 1e-4 ? fdz / fd : 1;
              rx = furn.x + fnx * (minDist + 0.01);
              rz = furn.z + fnz * (minDist + 0.01);
              hit = true;
              bnx = fnx;
              bnz = fnz;
            }
          }

          const cl = this.clampToRoom(pet.room, rx, rz, 0.28);
          if (Math.hypot(cl.x - rx, cl.z - rz) > 0.005 && !hit) {
            const wdx = cl.x - rx;
            const wdz = cl.z - rz;
            const wd = Math.hypot(wdx, wdz) || 1;
            hit = true;
            bnx = wdx / wd;
            bnz = wdz / wd;
          }
          return { x: cl.x, z: cl.z, hit, nx: bnx, nz: bnz };
        };

        const first = resolveGroundPoint(nextX, nextZ);
        nextX = first.x;
        nextZ = first.z;
        const actualMove = Math.hypot(nextX - prevX, nextZ - prevZ);

        if (first.hit && actualMove < intendedMove * 0.45 && (Math.abs(first.nx) > 1e-4 || Math.abs(first.nz) > 1e-4)) {
          let tx = -first.nz;
          let tz = first.nx;
          const dotGoal = tx * dx + tz * dz;
          let sign = 1;
          if (Math.abs(dotGoal) > 0.08 * dist2D) {
            sign = dotGoal >= 0 ? 1 : -1;
          } else if (this.time < (pet._slideSignUntil || 0) && pet._slideSign) {
            sign = pet._slideSign;
          } else {
            const cx = openCenter.x - prevX;
            const cz = openCenter.z - prevZ;
            sign = tx * cx + tz * cz >= 0 ? 1 : -1;
          }
          pet._slideSign = sign;
          pet._slideSignUntil = this.time + 0.75;
          tx *= sign;
          tz *= sign;

          const slideStep = intendedMove * 0.90;
          const candA = resolveGroundPoint(nextX + tx * slideStep, nextZ + tz * slideStep);
          const gainA = Math.hypot(candA.x - prevX, candA.z - prevZ);
          if (gainA >= slideStep * 0.35) {
            nextX = candA.x;
            nextZ = candA.z;
          } else {
            const candB = resolveGroundPoint(nextX - tx * slideStep, nextZ - tz * slideStep);
            const gainB = Math.hypot(candB.x - prevX, candB.z - prevZ);
            if (gainB > gainA + 0.004) {
              nextX = candB.x;
              nextZ = candB.z;
              pet._slideSign = -sign;
              pet._slideSignUntil = this.time + 0.75;
            }
          }
        }
      }

      pet.x = nextX;
      pet.z = nextZ;
      const movedDx = nextX - prevX;
      const movedDz = nextZ - prevZ;
      const movedLen = Math.hypot(movedDx, movedDz);
      const steerX = movedLen > 0.004 ? movedDx : dx;
      const steerZ = movedLen > 0.004 ? movedDz : dz;
      pet.yaw = lerpAngle(pet.yaw, Math.atan2(steerX, steerZ), dt * 9);
    }

    // Timer für zeitlich begrenzte Jagden (nicht während laufender Treppen-Route ins andere Stockwerk abbrechen!)
    const hasPendingStairs = pet.waypoints.some(
      (w) => w.kind === 'stairs' || w.kind === 'stairsEntry' || w.kind === 'stairsExit'
    );
    if (
      !hasPendingStairs &&
      (pet.state === 'chaseButterfly' ||
        pet.state === 'chaseToy' ||
        pet.state === 'socialPlay' ||
        pet.state === 'giveSpace' ||
        (pet.state === 'gallop' && pet._activeAction?.type === 'chaseButterfly'))
    ) {
      pet.stateTimer -= dt;
      if (pet.stateTimer <= 0) {
        pet.waypoints = [];
        pet.vx = 0;
        pet.vz = 0;
        pet.speed = 0;
        this._finishTimedMotion(pet);
      }
    }
  }

  _onPetArrive(pet) {
    const action = pet._activeAction;
    pet._activeAction = null;
    pet.jumpY = 0;

    if (!action) {
      pet.state = 'idle';
      pet.stateTimer = randRange(1.0, 2.0);
      pet.actionLabel = 'Schaut sich um';
      return;
    }

    switch (action.type) {
      case 'climbStepArrived': {
        this._onClimbStepArrived(pet, action.step);
        break;
      }

      case 'climbStepJump': {
        const step = action.step;
        const node = step?.node;
        if (!node) {
          pet._climbPlan = null;
          pet.state = 'idle';
          pet.stateTimer = 0.8;
          break;
        }
        const occ = this._elevatedOccupants.get(node.id);
        if (occ && occ !== pet.id) {
          this._advanceClimbPlan(pet);
          break;
        }
        if (node.furnUid) {
          const furn = this.getFurnitureByUid(node.furnUid);
          if (furn) furn.occupant = pet.id;
          pet.onFurnitureUid = node.furnUid;
        }
        this._elevatedOccupants.set(node.id, pet.id);
        const d3 = Math.hypot(node.x - pet.x, node.y - pet.y, node.z - pet.z);
        const dur = clamp(0.44 + d3 * 0.08, 0.44, 0.72);
        pet.actionLabel = `Springt hoch (${node.label})`;
        pet.reason = `Federt elegant hinauf: ${node.label}`;
        this._startJump(pet, node.x, node.y, node.z, { type: 'climbStepArrived', step }, dur);
        break;
      }

      case 'climbStairPerch': {
        const step = action.step;
        this._clearElevationRef(pet);
        this._releaseFurniture(pet);
        pet.waypoints = [
          { ...STAIR_SPINE[1], kind: 'stairs' },
          { ...STAIR_SPINE[2], kind: 'stairs' }
        ];
        pet.target = { ...STAIR_SPINE[2], kind: 'stairs' };
        pet.state = 'stairs';
        pet._activeAction = { type: 'climbStepArrived', step };
        pet.actionLabel = 'Klettert neugierig auf die Holzstufen';
        pet.reason = 'Steigt Stufe für Stufe auf die Holztreppe hinauf';
        break;
      }

      case 'startWallReach': {
        this._enterWallReach(pet, action.target);
        break;
      }

      case 'hoverWallLaser': {
        const target = action.target;
        pet.state = 'wallReach';
        pet.stateTimer = randRange(2.2, 3.2);
        pet.yaw = target ? Math.atan2(target.x - pet.x, target.z - pet.z) : Math.PI;
        pet.lookAtPoint = target || null;
        pet._lookAtUntil = this.time + 3.6;
        pet.actionLabel = 'Flattert neugierig vorm Lichtpunkt';
        pet.reason = 'Beobachtet fasziniert den tanzenden Lichtpunkt an der Wand';
        this._setThought(pet, '🔴', 'Piep! Was ist das?!', 3.0);
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.25, z: pet.z, count: 5 });
        pet._activeAction = { type: 'finishWallReach', target };
        break;
      }

      case 'landBirdOnSpot': {
        const spot = action.spot;
        pet.x = spot.x;
        pet.y = spot.y;
        pet.z = spot.z;
        this._onJumpLand(pet, { type: 'landOnSpot', spot, forceSleep: Boolean(action.forceSleep) });
        break;
      }

      case 'pounceToy': {
        pet.actionLabel = 'Galoppiert auf das Spielzeug zu!';
        pet.reason = 'Schießt nach dem langsamen Anschleichen blitzschnell los';
        this._setThought(pet, '⚡', 'Sprung-Galopp!', 2.8);
        this._sendPetToDirect(pet, action.room, action.x, action.z, 'gallop', {
          type: 'toy',
          tool: action.tool,
          x: action.x,
          z: action.z,
          room: action.room
        });
        pet.stateTimer = 3.2;
        break;
      }

      case 'dogFetchPickup': {
        // Prüfen, ob nicht schon ein anderer Hund den Ball trägt
        const alreadyHeld = this.pets.some((p) => p.id !== pet.id && p.carryingBall);
        if (alreadyHeld) {
          pet.state = 'idle';
          pet.stateTimer = 1.0;
          pet.actionLabel = 'Schaut seinem Freund beim Apportieren zu';
          break;
        }
        pet.carryingBall = true;
        pet.squash = 1.18;
        this.emit('ballPickedUp', { petId: pet.id, x: pet.x, y: pet.y, z: pet.z });
        this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'happy', x: pet.x, y: pet.y, z: pet.z });
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.35, z: pet.z, count: 6 });

        const returnRoom = action.ballRoom && this.unlockedRooms.has(action.ballRoom) ? action.ballRoom : pet.room;
        const center = ROOM_OPEN_CENTERS[returnRoom] || ROOMS[returnRoom]?.center || { x: -5.5, z: 0.8 };
        const petRadius = SPECIES[pet.species]?.size ?? 0.6;
        let rx = center.x;
        let rz = center.z;
        if (distXZ(pet.x, pet.z, rx, rz) < 0.75) {
          rx += pet.x < rx ? 0.75 : -0.75;
          rz += 0.45;
        }
        const safeReturn = this._clampSafeFloor(returnRoom, rx, rz, petRadius, 0.32);
        pet.actionLabel = 'Apportiert den Ball stolz zurück!';
        pet.reason = 'Trägt den Hüpfball voller Stolz im Maul direkt zu dir zurück';
        this._setThought(pet, '🎾', 'Wuff! Ich bring ihn dir!', 4.2);
        this._sendPetToDirect(pet, returnRoom, safeReturn.x, safeReturn.z, 'fetchReturn', {
          type: 'dogFetchDrop'
        });
        break;
      }

      case 'dogFetchDrop': {
        this._dropCarriedBall(pet, { reward: true, toPlayBow: true });
        break;
      }

      case 'pounceCatKickBall': {
        pet.actionLabel = 'Schießt im Sprung-Galopp auf den Ball zu!';
        pet.reason = 'Springt nach dem geduckten Anschleichen blitzschnell los, um den Ball zu kicken';
        this._setThought(pet, '⚡', 'Zack – jetzt krieg ich ihn!', 2.4);
        this._sendPetToDirect(pet, action.room, action.x, action.z, 'gallop', {
          type: 'catKickBall',
          fromX: action.fromX,
          fromZ: action.fromZ,
          room: action.room
        });
        pet.stateTimer = 3.5;
        break;
      }

      case 'catKickBall': {
        pet.carryingBall = false;
        pet.jumpY = 0.28;
        pet.squash = 1.22;
        const roomB = ROOMS[pet.room]?.bounds || ROOMS.living.bounds;
        const centerX = (roomB.minX + roomB.maxX) * 0.5;
        const centerZ = (roomB.minZ + roomB.maxZ) * 0.5;
        let rawDx = centerX - pet.x + randRange(-1.4, 1.4);
        let rawDz = centerZ - pet.z + randRange(-1.0, 1.0);
        if (Math.hypot(rawDx, rawDz) < 0.25) {
          rawDx = Math.sin(pet.yaw + 0.55);
          rawDz = Math.cos(pet.yaw + 0.55);
        }
        const len = Math.hypot(rawDx, rawDz) || 1;
        const dirX = rawDx / len;
        const dirZ = rawDz / len;
        pet.yaw = Math.atan2(dirX, dirZ);

        this.emit('kickBall', {
          petId: pet.id,
          x: pet.x,
          z: pet.z,
          dirX,
          dirZ,
          force: 4.5,
          room: pet.room
        });
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.35, z: pet.z, count: 7 });
        this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', x: pet.x, y: pet.y, z: pet.z });
        if (this.time - (this._lastPlayerBallAt ?? -999) <= 45.0 && this.time - (pet._lastKickCoinAt ?? -30) >= 10.0) {
          pet._lastKickCoinAt = this.time;
          this.coins += 2;
          this.emit('coinGain', { amount: 2, reason: 'Pfoten-Kick!', x: pet.x, y: pet.y + 0.65, z: pet.z });
        }
        pet.mind.learn('ball', 0.75, this.time);
        pet.mind.learn('toy', 0.65, this.time);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
        const bondRes = pet.mind.addBond(1.2);
        if (bondRes.leveledUp) {
          this._onBondLevelUp(pet, bondRes.level);
        }
        this.recordQuestEvent('play', 1);
        pet._toyCooldownUntil = this.time + 2.6;
        pet.state = 'idle';
        pet.stateTimer = randRange(1.2, 1.8);
        pet.actionLabel = 'Kickt den Hüpfball spielerisch quer durchs Zimmer';
        pet.reason = 'Hat den Hüpfball elegant angepirscht und mit einer schnellen Pfote weggekickt';
        this._setThought(pet, '🐾', 'Zack! Weggekickt!', 3.0);
        this._addPetLog(pet, '🐾', 'Pirschte sich geduckt an den Hüpfball an und kickte ihn elegant quer durchs Zimmer!');
        pet._postActivityGroom = true;
        break;
      }

      case 'dogGreetSit': {
        pet.state = 'sitWait';
        pet.stateTimer = 2.6;
        pet.yaw = 0;
        pet.mind.recent.sitWait = this.time;
        pet.actionLabel = 'Macht brav „Sitz!“ und wedelt dir zu';
        pet.reason = 'Ist dir treu gefolgt und wartet aufrecht mit schiefem Kopf';
        this._setThought(pet, '🐶', 'Hier bin ich! Braver Hund!', 3.4);
        this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'greet', mood: 'happy', x: pet.x, y: pet.y, z: pet.z });
        this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.6, z: pet.z, count: 4 });
        pet.mind.learn('company', 0.72, this.time);
        pet._activeAction = { type: 'finishSitWait' };
        this._addPetLog(pet, '🐾', `Folgte dir treu in ${ROOMS[pet.room]?.name || 'den Raum'} und machte brav „Sitz!“`);
        break;
      }

      case 'sniffTrailMid': {
        const wp2 = action.wp2;
        if (wp2 && this.unlockedRooms.has(action.room)) {
          pet.actionLabel = 'Folgt intensiv einer Schnüffel-Spur';
          pet.reason = 'Schnüffelt mit der Nase tief am Boden weiter der Fährte nach';
          this._setThought(pet, '👃', 'Schnüffel, schnüffel… hier lang!', 3.2);
          this._sendPetToDirect(pet, action.room, wp2.x, wp2.z, 'sniffTrail', {
            type: 'sniffTrailEnd',
            room: action.room
          });
        } else {
          pet.state = 'sniffTrail';
          pet.stateTimer = 2.0;
          pet._activeAction = { type: 'finishSniffTrail' };
        }
        break;
      }

      case 'sniffTrailEnd': {
        pet.state = 'sniffTrail';
        pet.stateTimer = 2.0;
        pet.actionLabel = 'Schnüffelt ganz tief am Zielpunkt';
        pet.reason = 'Untersucht das Ende der spannenden Schnüffel-Fährte';
        this._setThought(pet, '👃', 'Hmm… was riecht denn hier?', 2.4);
        pet._activeAction = { type: 'finishSniffTrail' };
        break;
      }

      case 'guardWatchArrive': {
        pet.state = 'guardWatch';
        pet.stateTimer = randRange(3.0, 4.4);
        pet.yaw = typeof action.lookYaw === 'number' ? action.lookYaw : 0;
        pet.jumpY = 0.16;
        pet.actionLabel = 'Meldet freundlich Besuch in der Schnurr-Allee!';
        pet.reason = 'Steht wachsam am Ausguck und meldet fröhlich Nachbarschafts-Besuch';
        this._setThought(pet, '🛡️', 'Wuff! Besuch in der Schnurr-Allee!', 3.8);
        this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'play', mood: 'excited', x: pet.x, y: pet.y, z: pet.z });
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 5 });
        pet._activeAction = { type: 'finishGuardWatch' };
        this._addPetLog(pet, '🛡️', 'Stand wachsam am Ausguck und meldete freundlich Besuch in der Schnurr-Allee!');
        break;
      }

      case 'afterPawWarningGroom': {
        this._startGroom(pet, 'Putzt sich nach der Warn-Tatze würdevoll das Fell');
        break;
      }

      case 'rainShelterShake': {
        pet._wasInRain = false;
        this._startShakeOff(pet, 'Schüttelt sich im Trockenen den Sommerregen aus dem Fell!');
        break;
      }

      case 'startPlayerRequest': {
        const req = action.request;
        const duration = 85;
        pet.yaw = 0;
        pet.playerRequest = {
          kind: req.kind,
          icon: req.icon,
          label: req.label,
          hint: req.hint,
          until: this.time + duration,
          rewardCoins: req.rewardCoins
        };
        this._setThought(pet, req.icon, req.label, duration);
        this.emit('petSound', {
          petId: pet.id,
          species: pet.species,
          kind: req.kind === 'treat' ? 'beg' : req.kind === 'play' || req.kind === 'ball' ? 'play' : 'greet',
          mood: req.kind === 'play' || req.kind === 'ball' ? 'playful' : 'happy',
          x: pet.x,
          y: pet.y,
          z: pet.z
        });

        if (pet.species === 'dog' && (req.kind === 'ball' || req.kind === 'play')) {
          pet.state = 'playBow';
          pet.stateTimer = 1.4;
          pet.actionLabel = 'Macht eine Spielverbeugung vor dir!';
          pet.reason = `Lädt dich fröhlich ein (${req.label})`;
          pet._activeAction = { type: 'afterRequestPlayBow' };
        } else {
          pet.state = 'requestPlayer';
          pet.stateTimer = duration;
          pet.actionLabel = req.label;
          pet.reason = 'Schaut dich mit großen Augen direkt an und wünscht sich Aufmerksamkeit';
          pet._activeAction = { type: 'expirePlayerRequest' };
        }
        this.emit('playerRequest', { petId: pet.id, pet, request: pet.playerRequest });
        this.emit('stateChanged', { reason: 'playerRequest', petId: pet.id });
        break;
      }

      case 'catchSelfBall': {
        pet.squash = 1.2;
        pet.jumpY = 0.24;
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.35, z: pet.z, count: 7 });
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.08, z: pet.z, count: 4 });
        if (action.bouncesLeft > 0) {
          this._launchSelfBallKick(pet, action.bouncesLeft - 1);
          break;
        }
        pet.mind.learn('ball', 0.82, this.time);
        pet.mind.learn('toy', 0.72, this.time);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.09, 0.34, 1.0);
        pet.state = 'idle';
        pet.stateTimer = randRange(1.0, 1.8);
        pet.actionLabel = 'Hat den Spielball gefangen!';
        pet.reason = 'Freut sich riesig über das eigene Ballspiel';
        this._setThought(pet, '🎉', 'Gefangen!!', 3.0);
        pet._postActivityGroom = true;
        this._addPetLog(pet, '⚽', 'Kickte selbstständig einen Spielball durch den Raum und fing ihn!');
        if (Math.random() < 0.35) {
          this._addJournal('⚽', `${pet.name} dribbelte ganz allein begeistert einen Ball durch ${ROOMS[pet.room].name}!`);
        }
        break;
      }

      case 'caughtSpeck': {
        this._finishSpeckCatch(pet);
        break;
      }

      case 'doKnead': {
        this._startKnead(pet, action.furnUid || null, null);
        break;
      }

      case 'jumpToKnead': {
        const spot = action.spot;
        const occ = this._elevatedOccupants.get(spot.id);
        if (occ && occ !== pet.id) {
          pet.state = 'idle';
          pet.stateTimer = randRange(1.0, 1.8);
          pet.actionLabel = 'Sucht einen anderen weichen Platz';
          break;
        }
        pet.actionLabel = `Springt hoch (${spot.label})`;
        pet.reason = `Federt auf ${spot.label}, um dort selig zu treteln`;
        this._startJump(pet, spot.x, spot.y, spot.z, { type: 'landKnead', spot });
        break;
      }

      case 'useToilet': {
        pet.state = 'toilet';
        pet.stateTimer = action.isLitter ? 3.8 : 3.2;
        pet.yaw = Math.PI;
        pet.actionLabel = action.isLitter ? 'Scharrt ordentlich im Katzenklo' : 'Macht kurz im Garten';
        pet.reason = 'Erledigt ordentlich sein Geschäft';
        this._setThought(pet, '🫧', action.isLitter ? 'Scharr, scharr...' : 'Kurz erleichtern...', 3.6);
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.12, z: pet.z, count: 6 });
        pet._activeAction = { type: 'finishToilet', isLitter: action.isLitter };
        break;
      }

      case 'useGroomingArch': {
        const archLvl = Math.max(1, this.getMachineLevel('groomingArch'));
        const groomBoost = archLvl >= 3 ? 0.75 : archLvl === 2 ? 0.55 : 0.35;
        pet.mind.hygiene = clamp(pet.mind.hygiene + groomBoost, 0.10, 1.0);
        pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.18, 0, 1);
        if (archLvl >= 2) {
          pet.mind.happiness = clamp(pet.mind.happiness + (archLvl >= 3 ? 0.14 : 0.09), 0.16, 1.0);
          pet.mind.solitude = clamp(pet.mind.solitude - 0.10, 0, 0.88);
        }
        pet.state = 'rub';
        pet.stateTimer = 3.2;
        pet.yaw = Math.atan2(-8.15 - pet.x, 0.95 - pet.z);
        pet.actionLabel = 'Schnurrt selig im Bürstenbogen';
        pet.reason = 'Schlenderte durch den Wellness-Bürstenbogen „Flausch-Spa“';
        this._setThought(pet, '🪮', 'Mmmh, Flausch-Spa!', 4.2);
        this._addPetLog(pet, '🪮', 'Schlenderte durch den Wellness-Bürstenbogen und glänzt wie neu!');
        this.emit('particles', { kind: 'sparkles', x: -8.15, y: 0.45, z: 0.95, count: 10, color: '#ffb8df' });
        this.emit('petSound', { petId: pet.id, species: pet.species, kind: pet.species === 'cat' ? 'purr' : 'happy', purr: pet.species === 'cat', x: pet.x, y: pet.y, z: pet.z });
        this.emit('machineAction', {
          machineId: 'groomingArch',
          room: 'living',
          x: -8.15,
          y: 0.45,
          z: 0.95,
          icon: '🪮',
          petId: pet.id
        });
        pet._activeAction = { type: 'finishTopic', topic: 'brush', reward: 0.82 };
        break;
      }

      case 'eatBowl': {
        const bowlPos = this.bowlPositions?.food || BOWL_POSITIONS.food;
        const feederLvl = this.getMachineLevel('autoFeeder');
        if (feederLvl >= 1 && this.bowls.food <= 0.08) {
          this._refillAutoFeeder(feederLvl, false);
        }
        if (this.bowls.food > 0.04) {
          pet.state = 'eat';
          pet.stateTimer = randRange(11.0, 15.0);
          pet.yaw = Math.atan2(bowlPos[0] - pet.x, bowlPos[2] - pet.z);
          pet._bowlSlotKey = action.bowlSlotKey || pet._bowlSlotKey || null;
          pet.actionLabel = feederLvl >= 1 ? 'Frisst am Futterspender' : 'Futtert genüsslich';
          pet.reason =
            feederLvl >= 1
              ? 'Genießt frische Kroketten direkt am automatischen Futterspender'
              : 'Stillt seinen Appetit am Futternapf';
          this._setThought(
            pet,
            feederLvl >= 1 ? '🍽️' : '🍲',
            feederLvl >= 1 ? 'Frisch aus dem Spender!' : 'Mjam, lecker!',
            4.6
          );
          if (feederLvl >= 1) {
            pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.34, 1.0);
          }
          this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'eat', x: pet.x, y: pet.y, z: pet.z });
          pet.mind.eatBite(0.16);
          if (pet.species === 'hamster') {
            pet.cheekPuff = clamp((pet.cheekPuff || 0) + 0.45, 0, 1);
            pet._cheekPuffHoldUntil = this.time + randRange(12, 20);
          }
          pet._activeAction = { type: 'finishEatBowl', bowlKind: 'food' };
          this._trySpawnKibbleMess(pet, 'food');
          // Gemeinsam am Napf fressen stärkt die Tier-Freundschaft!
          for (const other of this.pets) {
            if (other.id !== pet.id && other.room === 'kitchen' && (other.state === 'eat' || other.state === 'drink') && distXZ(pet.x, pet.z, other.x, other.z) < 1.65) {
              this.addRelationship(pet.id, other.id, 2, 'sharedBowl');
            }
          }
        } else {
          pet._bowlSlotKey = null;
          pet.state = 'idle';
          pet.stateTimer = randRange(1.2, 1.8);
          pet.yaw = Math.atan2(bowlPos[0] - pet.x, bowlPos[2] - pet.z);
          this._setThought(pet, '🍤', 'Oh, schon leer!', 3.8);
        }
        break;
      }

      case 'drinkBowl': {
        const bowlPos = this.bowlPositions?.water || BOWL_POSITIONS.water;
        const feederLvl = this.getMachineLevel('autoFeeder');
        if (feederLvl >= 1 && this.bowls.water <= 0.08) {
          this._refillAutoFeeder(feederLvl, false);
        }
        if (this.bowls.water > 0.04) {
          pet.state = 'drink';
          pet.stateTimer = randRange(10.0, 14.0);
          pet.yaw = Math.atan2(bowlPos[0] - pet.x, bowlPos[2] - pet.z);
          pet._bowlSlotKey = action.bowlSlotKey || pet._bowlSlotKey || null;
          pet.actionLabel = feederLvl >= 1 ? 'Trinkt am Trinkbrunnen' : 'Schlabbert frisches Wasser';
          pet.reason =
            feederLvl >= 1
              ? 'Löscht seinen Durst mit sprudelndem Wasser am Trinkbrunnen'
              : 'Löscht seinen Durst am Wassernapf';
          this._setThought(
            pet,
            feederLvl >= 1 ? '⛲' : '💧',
            feederLvl >= 1 ? 'Sprudelndes Brunnenwasser!' : 'Schlabber, schlabber...',
            4.2
          );
          if (feederLvl >= 1) {
            pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.34, 1.0);
          }
          this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'happy', x: pet.x, y: pet.y, z: pet.z });
          pet._activeAction = { type: 'finishDrinkBowl', bowlKind: 'water' };
          this._trySpawnKibbleMess(pet, 'water');
        } else {
          pet._bowlSlotKey = null;
          pet.state = 'idle';
          pet.stateTimer = randRange(1.2, 1.8);
          pet.yaw = Math.atan2(bowlPos[0] - pet.x, bowlPos[2] - pet.z);
          this._setThought(pet, '💧', 'Wassernapf leer!', 3.6);
        }
        break;
      }

      case 'emptyBowlDrama': {
        const isWater = action.bowlKind === 'water';
        const bowlPos = isWater
          ? (this.bowlPositions?.water || BOWL_POSITIONS.water)
          : (this.bowlPositions?.food || BOWL_POSITIONS.food);
        pet._bowlSlotKey = null;
        pet.state = 'idle';
        pet.stateTimer = 2.4;
        pet.yaw = Math.atan2(bowlPos[0] - pet.x, bowlPos[2] - pet.z);
        pet.actionLabel = isWater ? 'Jammert traurig am leeren Wassernapf' : 'Jammert traurig am leeren Futternapf';
        pet.reason = isWater
          ? 'Hat Durst und hofft auf frisches Wasser im Napf'
          : 'Hat Hunger und hofft, dass bald wieder Futter nachgefüllt wird';
        this._setThought(pet, '🍽️', 'Der Napf ist leer…', 4.8);
        this.emit('petSneeze', { pet, x: pet.x, y: pet.y, z: pet.z, kind: 'sadWhimper' });
        if (Math.random() < 0.35) {
          this._addJournal('🍽️', `${pet.name} saß traurig vor dem leeren ${isWater ? 'Wassernapf' : 'Futternapf'}.`);
        }
        break;
      }

      case 'eatTreat': {
        const treat = this.treats.find((t) => t.id === action.treatId && !t.eaten);
        if (treat) {
          const desire = pet.mind.evaluateTreatDesire(this.time);
          if (desire.level === 'full') {
            // Inzwischen doch pappsatt – Leckerli höflich liegenlassen (treat.eaten bleibt false!)
            this._reactFullPetToTreat(pet, treat, true);
            break;
          }
          treat.eaten = true;
          this.emit('treatEaten', { treatId: treat.id, x: treat.x, y: treat.y, z: treat.z, petId: pet.id });
          const hasMoreTreats = this.treats.some((t) => !t.eaten && t.id !== treat.id);
          pet.state = 'eat';
          pet.stateTimer = hasMoreTreats ? randRange(2.2, 3.2) : randRange(4.8, 7.2);
          pet.squash = 1.18;
          const eatRes = pet.mind.eatTreat(0.30);
          if (this.time - (pet._lastTreatEatenAt || -999) <= 95) {
            pet._treatStreakCount = (pet._treatStreakCount || 0) + 1;
          } else {
            pet._treatStreakCount = 1;
          }
          pet._lastTreatEatenAt = this.time;
          if (pet.species === 'hamster') {
            pet.cheekPuff = clamp((pet.cheekPuff || 0) + 0.45, 0, 1);
            pet._cheekPuffHoldUntil = this.time + randRange(12, 20);
          }
          pet.mind.happiness = clamp(pet.mind.happiness + 0.20, 0, 1);
          const bondRes = pet.mind.addBond(3.0);
          pet.mind.learn('treat', 0.85, this.time);
          this.recordQuestEvent('treat', 1);
          if (eatRes.desire.level === 'full') {
            pet.actionLabel = 'Knuspert satt das letzte Leckerli';
            pet.reason = 'Bäuchlein ist jetzt kugelrund und rundum zufrieden';
            this._setThought(pet, '😋', '„Mmmh! Danke! Jetzt bin ich herrlich satt!“', 5.4);
            this._addPetLog(pet, '😋', 'Hat sich den Bauch mit Leckerlis kugelrund geknuspert – jetzt erstmal Pause!');
            this.emit('petFull', { petId: pet.id, name: pet.name, justFinished: true });
            const treatTummyChance = this.getMachineLevel('wellnessStation') >= 2 ? 0.015 : 0.04;
            if ((pet._treatStreakCount || 0) >= 4 && this._canGetMinorAilment(pet) && Math.random() < treatTummyChance) {
              this._assignVetCondition(pet, 'tummyAche');
            }
          } else {
            pet.actionLabel = 'Knuspert dankbar ein Leckerli';
            pet.reason = 'Genießt das knusprige Leckerli und bedankt sich glücklich';
            this._setThought(pet, '😋', 'Mmmh, danke für das Leckerli! 💕', 5.0);
            this._addPetLog(pet, '🍤', 'Knusperte begeistert ein Leckerli weg.');
          }
          this.emit('particles', { kind: 'crumbs', x: pet.x, y: pet.y + 0.25, z: pet.z, count: 10 });
          this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.6, z: pet.z, count: 7 });
          this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'happy', x: pet.x, y: pet.y, z: pet.z });
          pet._postActivityGroom = true;
          if (bondRes.leveledUp) {
            this._onBondLevelUp(pet, bondRes.level);
          }
          this.emit('stateChanged', { reason: 'treatEaten' });
        } else {
          pet.state = 'idle';
          pet.stateTimer = 1.5;
        }
        break;
      }

      case 'toy': {
        if ((pet._toyCooldownUntil || 0) > this.time) {
          pet.state = 'idle';
          pet.stateTimer = 0.9;
          break;
        }
        pet._toyCooldownUntil = this.time + 2.4;
        pet.squash = 1.2;
        pet.jumpY = 0.28;
        pet.mind.learn(action.tool === 'treat' ? 'treat' : 'toy', 0.72, this.time);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.12, 0, 1);
        pet.mind.affection = clamp(pet.mind.affection - 0.08, 0.08, 0.94);
        pet.mind.recordPlayerCare(0.32);
        const bondRes = pet.mind.addBond(1.1);
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.35, z: pet.z, count: 6 });
        if (pet._soundCooldown <= 0) {
          this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', x: pet.x, y: pet.y, z: pet.z });
          pet._soundCooldown = 2.6;
        }
        if (this._playQuestCooldown <= 0) {
          this._playQuestCooldown = 2.4;
          this.recordQuestEvent('play', 1);
          if (this.time >= (this._playCoinCooldownUntil || 0)) {
            this._playCoinCooldownUntil = this.time + 9.0;
            this.coins += 2;
            this.emit('coinGain', { amount: 2, reason: 'Spielspaß', x: pet.x, y: pet.y + 0.6, z: pet.z });
          }
        }
        if (bondRes.leveledUp) {
          this._onBondLevelUp(pet, bondRes.level);
        }
        pet.state = 'idle';
        pet.stateTimer = randRange(9.0, 13.0);
        pet.actionLabel = 'Hat es erwischt!';
        pet.reason = 'Hat das Spielzeug erfolgreich geschnappt';
        pet._postActivityGroom = true;
        break;
      }

      case 'jumpToSpot': {
        const spot = action.spot;
        const occ = this._elevatedOccupants.get(spot.id);
        if (occ && occ !== pet.id) {
          pet.state = 'idle';
          pet.stateTimer = 1.2;
          pet.actionLabel = 'Schaut nach einem anderen Platz';
          break;
        }
        pet.actionLabel = `Springt hoch (${spot.label})`;
        pet.reason = `Federt elegant hinauf: ${spot.label}`;
        this._startJump(pet, spot.x, spot.y, spot.z, {
          type: 'landOnSpot',
          spot,
          nextSpot: action.nextSpot || null,
          forceSleep: Boolean(action.forceSleep)
        });
        break;
      }

      case 'doScratch': {
        const scratchFurn = action.furnUid ? this.getFurnitureByUid(action.furnUid) : null;
        if (scratchFurn) {
          pet.yaw = Math.atan2(scratchFurn.x - pet.x, scratchFurn.z - pet.z);
        }
        pet.state = 'scratch';
        pet.stateTimer = randRange(12.0, 18.0);
        pet.actionLabel = scratchFurn ? 'Wetzt kräftig die Krallen am Kratzbaum' : 'Wetzt kräftig die Krallen';
        pet.reason = 'Pflegt seine Krallen am Sisalstamm und streckt dabei die Schultern';
        this._setThought(pet, '🪵', 'Kratz, kratz! Tut das gut!', 4.0);
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.35, z: pet.z, count: 6 });
        pet._activeAction = { type: 'finishScratch', furnUid: action.furnUid };
        break;
      }

      case 'doRub': {
        pet.state = 'rub';
        pet.stateTimer = randRange(12.0, 16.0);
        pet.actionLabel = `Reibt sich wohlig an ${action.label}`;
        pet.reason = `Markiert ${action.label} zufrieden als seinen Lieblingsplatz`;
        this._setThought(pet, '🥰', 'Meins! Riecht nach Zuhause!', 3.6);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
        this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.5, z: pet.z, count: 3 });
        pet._activeAction = { type: 'finishRub', label: action.label };
        break;
      }

      case 'hopOntoFurniture': {
        const furn = this.getFurnitureByUid(action.furnUid);
        if (!furn || (furn.occupant && furn.occupant !== pet.id)) {
          this._releaseFurniture(pet);
          pet.state = 'idle';
          pet.stateTimer = 1.0;
          break;
        }
        furn.occupant = pet.id;
        pet.onFurnitureUid = furn.uid;
        const baseY = ROOMS[furn.room]?.floorY ?? 0;
        const surfaceY = typeof action.surfaceY === 'number'
          ? action.surfaceY
          : baseY + (FURNITURE_SURFACE_HEIGHTS[furn.itemId] ?? 0.28);
        this._startJump(
          pet,
          furn.x,
          surfaceY,
          furn.z,
          { type: 'landOnSleepFurniture', furnUid: furn.uid, landAction: action.landAction },
          0.36
        );
        break;
      }

      case 'enterDigBed': {
        this._sendPetToDirect(pet, 'garden', action.x, action.z, 'walk', {
          type: 'dig',
          x: action.x,
          z: action.z
        });
        break;
      }

      case 'sleepOnFurniture': {
        const furn = this.getFurnitureByUid(action.furnUid);
        if (furn && SLEEP_FURNITURE_IDS.has(furn.itemId)) {
          this._landOnSleepFurniture(pet, furn, action);
          break;
        }
        const sleepPressure = pet.mind.getCircadianSleepPressure(this.hour, this.timeMode);
        const deep = Boolean(action.isDeepSleep) || sleepPressure >= 0.58;
        pet.state = 'sleep';
        pet.stateTimer = deep ? randRange(45.0, 70.0) : randRange(35.0, 55.0);
        pet._sleepZzzAcc = 1.4;
        pet.actionLabel =
          action.itemId === 'royalPillow'
            ? 'Träumt Sternenträume'
            : deep
              ? 'Schläft tief im Körbchen'
              : 'Schlummert gemütlich';
        pet.reason = deep ? 'Schläft tief und friedlich im kuscheligen Körbchen' : 'Ruht sich tief und entspannt aus';
        this._setThought(
          pet,
          action.itemId === 'royalPillow' ? '🌟' : '💤',
          action.itemId === 'royalPillow' ? 'Sternenträume...' : deep ? 'Tief und fest… Zzz' : 'So weich...',
          5.0
        );
        pet._activeAction = {
          type: 'finishFurniture',
          topic: action.itemId === 'gardenSwing' ? 'sun' : 'cushion',
          itemId: action.itemId,
          furnUid: furn?.uid || null
        };
        break;
      }

      case 'sleepSpot':
      case 'sunbathe': {
        const startSpotSleep = () => {
          const deep = Boolean(action.isDeepSleep) || pet.mind.getCircadianSleepPressure(this.hour, this.timeMode) >= 0.58;
          pet.state = 'sleep';
          pet.stateTimer = deep ? randRange(45.0, 70.0) : randRange(35.0, 55.0);
          pet._sleepZzzAcc = 1.4;
          pet.actionLabel = action.type === 'sunbathe' ? 'Sonnt sich genüsslich' : 'Schläft friedlich';
          pet.reason = action.type === 'sunbathe' ? 'Genießt die warmen Sonnenstrahlen auf dem Fell' : 'Schläft ruhig und entspannt';
          this._setThought(pet, action.type === 'sunbathe' ? '☀️' : '💤', action.type === 'sunbathe' ? 'Herrlich warm...' : 'Zzz...', 4.8);
          pet._activeAction = { type: 'finishTopic', topic: 'sun', reward: 0.65 };
        };
        const clear = this.findClearSpotForPose(pet, 0.85);
        if (clear.moved && !pet.elevatedSpot) {
          this._startPoseGlide(pet, clear.x, clear.z, 0.25, startSpotSleep);
        } else {
          startSpotSleep();
        }
        break;
      }

      case 'seasonSpringBlossomsArrive': {
        const spot = action.spot || SEASONAL_GARDEN_SPOTS.springBlossoms;
        pet.yaw = Math.atan2(spot.x - pet.x, spot.z - pet.z);
        pet.state = pet.species === 'bird' ? 'playObject' : 'sniffTrail';
        pet.stateTimer = randRange(12.0, 20.0);
        pet._seasonAction = 'springBlossoms';
        pet.mind.recent.springBlossoms = this.time;
        pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
        pet.actionLabel = 'Schnuppert an den ersten Frühlingsblüten';
        pet.reason = 'Genießt begeistert den zarten Duft der ersten Frühlingsblüten';
        this._setThought(pet, '🌸', '„Oh, die ersten Frühlingsblüten duften!“', 5.0);
        this.emit('particles', { kind: 'sparkles', x: spot.x, y: 0.42, z: spot.z, count: 8 });
        this.emit('seasonPropPlayed', { season: 'spring', prop: 'springBlossoms', petId: pet.id });
        pet._activeAction = {
          type: 'finishSeasonAction',
          seasonAction: 'springBlossoms',
          topic: 'garden',
          reward: 0.74
        };
        this._addPetLog(pet, '🌸', 'Schnupperte entzückt an den ersten Frühlingsblüten im Garten!');
        break;
      }

      case 'seasonSummerShadeArrive': {
        const spotKey = action.spotKey || 'summerShadeTree';
        const spot = action.spot || SEASONAL_GARDEN_SPOTS[spotKey];
        const enterShadeRest = () => {
          pet.state = pet.species === 'dog' && pet.mind.energy > 0.55 ? 'sitWait' : 'sleep';
          pet.stateTimer = pet.state === 'sleep' ? randRange(35.0, 55.0) : randRange(15.0, 24.0);
          pet._sleepZzzAcc = 1.4;
          pet._seasonAction = spotKey;
          pet._inCoolShade = true;
          pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
          pet.actionLabel =
            spotKey === 'summerShadeTree'
              ? 'Genießt den kühlen Schatten unterm Apfelbaum'
              : 'Genießt den kühlen Schatten unterm Sonnenschirm';
          pet.reason = 'Ruht wohlig im kühlen Sommerschatten und spart Energie';
          this._setThought(pet, spot.icon || '🌳', 'Puh, herrlich kühl hier im Schatten!', 5.2);
          pet._activeAction = {
            type: 'finishSeasonAction',
            seasonAction: spotKey,
            topic: 'garden',
            reward: 0.78
          };
          this._addPetLog(
            pet,
            spot.icon || '🌳',
            spotKey === 'summerShadeTree'
              ? 'Döste entspannt im kühlen Schatten unterm Apfelbaum.'
              : 'Ruhte sich gemütlich im kühlen Schatten unterm Sonnenschirm aus.'
          );
        };
        const clear = this.findClearSpotForPose(pet, 0.78);
        if (clear.moved && !pet.elevatedSpot) {
          this._startPoseGlide(pet, clear.x, clear.z, 0.25, enterShadeRest);
        } else {
          enterShadeRest();
        }
        break;
      }

      case 'seasonLeafPileArrive': {
        const spot = action.spot || SEASONAL_GARDEN_SPOTS.autumnLeafPile;
        pet.state = 'playObject';
        pet.stateTimer = randRange(4.0, 5.6);
        pet.jumpY = 0.56;
        pet.squash = 1.24;
        pet._seasonAction = 'autumnLeafPile';
        pet._stepDustAcc = 0;
        pet.mind.recent.autumnLeafPile = this.time;
        pet.mind.happiness = clamp(pet.mind.happiness + 0.11, 0.34, 1.0);
        pet.actionLabel = 'Tobt begeistert im raschelnden Blätterhaufen!';
        pet.reason = 'Springt mit einem großen Satz mitten ins raschelnde Herbstlaub';
        this._setThought(pet, '🍂', 'Raschel, raschel! Blätterhaufen!', 4.8);
        this.emit('particles', { kind: 'leaves', x: spot.x, y: 0.45, z: spot.z, count: 14 });
        this.emit('seasonPropPlayed', { season: 'autumn', prop: 'autumnLeafPile', petId: pet.id });
        this.emit('petSound', {
          petId: pet.id,
          species: pet.species,
          kind: 'play',
          mood: 'excited',
          x: pet.x,
          y: pet.y,
          z: pet.z
        });
        this.emit('particles', { kind: 'sparkles', x: spot.x, y: 0.55, z: spot.z, count: 6 });
        pet._activeAction = {
          type: 'finishSeasonAction',
          seasonAction: 'autumnLeafPile',
          topic: 'garden',
          reward: 0.86
        };
        this._addPetLog(pet, '🍂', 'Sprang mit einem Satz begeistert in den raschelnden Blätterhaufen!');
        break;
      }

      case 'seasonSnowPileArrive': {
        const spot = action.spot || SEASONAL_GARDEN_SPOTS.winterSnowPile;
        const isCuriousCat = Boolean(action.isCuriousCat) || pet.species === 'cat';
        pet.mind.recent.winterSnowPile = this.time;
        if (isCuriousCat) {
          pet.yaw = Math.atan2(spot.x - pet.x, spot.z - pet.z);
          pet.state = 'sniffTrail';
          pet.stateTimer = 2.6;
          pet._seasonAction = 'winterCatColdSniff';
          pet.actionLabel = 'Schnuppert kurz am kalten Schnee';
          pet.reason = 'Spürt die kühlen Schneeflocken an den Samtpfötchen und möchte bald wieder ins Warme';
          this._setThought(pet, '❄️', '„Brrr! Kalte Pfötchen!“', 3.6);
          this.emit('particles', { kind: 'snow', x: spot.x, y: 0.45, z: spot.z, count: 8 });
          this.emit('seasonPropPlayed', { season: 'winter', prop: 'winterSnowPile', petId: pet.id });
          pet._activeAction = { type: 'afterWinterCatSnowSniff' };
          this._addPetLog(pet, '❄️', 'Schnupperte kurz am kalten Schnee – brrr, kalte Pfötchen!');
        } else {
          pet.state = 'playObject';
          pet.stateTimer = randRange(3.6, 5.0);
          pet.jumpY = pet.species === 'rabbit' ? 0.62 : 0.54;
          pet.squash = 1.24;
          pet._seasonAction = 'winterSnowPile';
          pet._stepDustAcc = 0;
          pet.mind.happiness = clamp(pet.mind.happiness + 0.11, 0.34, 1.0);
          pet.actionLabel = 'Hüpft begeistert durch den Tiefschnee!';
          pet.reason = 'Tobt ausgelassen im glitzernden Tiefschnee im Garten';
          this._setThought(
            pet,
            '❄️',
            pet.species === 'rabbit' ? 'Binky im Schnee!' : 'Wuff! Tiefschnee-Sprung!!',
            4.6
          );
          this.emit('particles', { kind: 'snow', x: spot.x, y: 0.45, z: spot.z, count: 14 });
          this.emit('seasonPropPlayed', { season: 'winter', prop: 'winterSnowPile', petId: pet.id });
          this.emit('petSound', {
            petId: pet.id,
            species: pet.species,
            kind: 'play',
            mood: 'excited',
            x: pet.x,
            y: pet.y,
            z: pet.z
          });
          this.emit('particles', { kind: 'sparkles', x: spot.x, y: 0.55, z: spot.z, count: 6 });
          pet._activeAction = { type: 'afterWinterSnowPlay' };
          this._addPetLog(
            pet,
            '❄️',
            pet.species === 'rabbit'
              ? 'Schlug ausgelassene Binky-Sprünge mitten durch den Tiefschnee!'
              : 'Hüpfte voller Begeisterung durch den frischen Tiefschnee!'
          );
        }
        break;
      }

      case 'approveFurniture': {
        const furn = action.furnUid ? this.getFurnitureByUid(action.furnUid) : null;
        if (furn) {
          this._finishFurnitureApproval(pet, furn);
        } else {
          pet.state = 'idle';
          pet.stateTimer = 1.2;
        }
        break;
      }

      case 'useFurniture': {
        const furn = action.furnUid ? this.getFurnitureByUid(action.furnUid) : null;
        if (action.itemId === 'pottedPlant' && furn) {
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const dPlant = distXZ(pet.x, pet.z, furn.x, furn.z);
          if (dPlant < 0.56) {
            const side = this._findFurnitureEdgePoint(furn.room, furn, pet.x, pet.z, 0.62, petRadius);
            pet.x = side.x;
            pet.z = side.z;
          }
          pet.yaw = Math.atan2(furn.x - pet.x, furn.z - pet.z);
        }
        pet.state = 'playObject';
        pet.stateTimer = randRange(13.0, 22.0);
        pet.squash = 1.16;
        pet.jumpY = action.itemId === 'cardboardBox' || action.itemId === 'scratchTower' ? 0.32 : action.itemId === 'pottedPlant' ? 0 : 0.18;
        const labels = {
          cardboardBox: 'Sitzt stolz im Pappkarton',
          scratchTower: pet.species === 'bird' ? 'Thront auf dem Kratzbaum' : 'Kratzt & klettert am Baum',
          tunnel: 'Flitzt durch die Raschelröhre',
          hamsterWheel: 'Sprintet im Holz-Laufrad',
          birdPerch: 'Schaukelt & zwitschert am Ast',
          pottedPlant: 'Schnuppert an der Katzenminze'
        };
        const thoughts = {
          cardboardBox: ['📦', 'Wenn ich passe, sitze ich!'],
          scratchTower: ['🪵', 'Ganz oben ist es am besten!'],
          tunnel: ['🌀', 'Raschel, raschel!'],
          hamsterWheel: ['🎡', 'Vollgas voraus!'],
          birdPerch: ['🎶', 'Tschilp, tschilp!'],
          pottedPlant: ['🪴', 'Riecht himmlisch!']
        };
        const [icon, text] = thoughts[action.itemId] || ['✨', 'Macht Spaß!'];
        pet.actionLabel = labels[action.itemId] || 'Spielt fröhlich';
        pet.reason = `Hat großen Spaß mit seinem Lieblingsmöbel`;
        this._setThought(pet, icon, text, 4.8);
        this.emit('particles', { kind: 'sparkle', x: pet.x, y: pet.y + 0.4, z: pet.z, count: 5 });
        if (action.itemId === 'cardboardBox') {
          this.unlockMoment('cardboard_king');
        }
        pet._activeAction = {
          type: 'finishFurniture',
          topic: action.topic,
          itemId: action.itemId,
          furnUid: action.furnUid
        };
        break;
      }

      case 'watchTv': {
        pet.state = 'watchTv';
        pet.yaw = Math.PI;
        pet.stateTimer = randRange(14.0, 24.0);
        pet.actionLabel = 'Schaut fasziniert Aquarium-TV';
        pet.reason = 'Verfolgt gebannt jeden einzelnen Fisch auf dem Bildschirm';
        this._setThought(pet, '🐠', 'Blubb, blubb...', 5.0);
        pet._activeAction = { type: 'finishTopic', topic: 'tv', reward: 0.62 };
        break;
      }

      case 'dig': {
        pet.state = 'dig';
        pet.stateTimer = 3.2;
        pet._muddyPawsUntil = Math.max(pet._muddyPawsUntil || 0, this.time + 22);
        pet.actionLabel = 'Buddelt voller Eifer';
        pet.reason = 'Gräbt im Garten nach verborgenen Pfoten-Talern';
        this._setThought(pet, '🪙', 'Buddel, buddel!', 3.6);
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.1, z: pet.z, count: 7 });
        pet._activeAction = { type: 'finishDig', x: pet.x, z: pet.z };
        break;
      }

      case 'zoomies': {
        pet.mind.learn('zoomies', 0.75, this.time);
        pet.state = 'idle';
        pet.stateTimer = randRange(6.0, 10.0);
        pet.actionLabel = 'Verschnauft nach den Zoomies';
        pet.reason = 'Atmet nach dem wilden Sprint kurz durch';
        this._setThought(pet, '💨', 'Puh, das tat gut!', 3.4);
        pet._postActivityGroom = true;
        break;
      }

      case 'socialArrive': {
        const partner = this.getPetById(action.partnerId);
        if (
          partner &&
          !partner.isRetreating &&
          distXZ(pet.x, pet.z, partner.x, partner.z) < 2.2 &&
          partner.room === pet.room &&
          partner.state !== 'stairs' &&
          partner.state !== 'jump' &&
          !partner.elevatedSpot &&
          !partner._climbPlan
        ) {
          this._beginSocialInteraction(pet, partner, action.socialKind);
        } else {
          pet.socialTarget = null;
          pet.state = 'idle';
          pet.stateTimer = 1.4;
        }
        break;
      }

      case 'loftAttractionArrive': {
        const attr = this._resolveLoftAttraction(action.attraction);
        const isRetreat = Boolean(action.isRetreat);
        if (!attr) {
          pet.isRetreating = false;
          pet._loftAttractionId = null;
          pet.state = 'idle';
          pet.stateTimer = 1.0;
          break;
        }
        if (attr.id === 'loft_window_left' || attr.id === 'loft_window_right' || attr.id === 'loft_cushion_fort') {
          this._startJump(
            pet,
            attr.x,
            attr.y,
            attr.z,
            { type: 'landLoftAttraction', attraction: attr, isRetreat },
            0.46
          );
        } else {
          this._enterLoftAttractionPose(pet, attr, isRetreat);
        }
        break;
      }

      case 'secondFloorAttractionArrive': {
        const attr = action.attraction;
        if (!attr) {
          pet.state = 'idle';
          pet.stateTimer = 1.0;
          break;
        }
        this._enterSecondFloorAttractionPose(pet, attr);
        break;
      }

      case 'roboVacArrive': {
        const rv = this.roboVacState;
        const subMode = action.subMode || 'pat';
        if (!rv?.active) {
          pet.state = 'idle';
          pet.stateTimer = 1.0;
          break;
        }
        pet.yaw = Math.atan2(rv.x - pet.x, rv.z - pet.z);

        if (subMode === 'taxi' && pet.species === 'cat' && !rv.riderPetId) {
          this._mountCatOnRoboVac(pet);
          break;
        }

        if (subMode === 'pat') {
          pet.state = 'playObject';
          pet.stateTimer = randRange(2.8, 4.2);
          pet.jumpY = 0.16;
          pet.squash = 1.14;
          pet.mind.play = clamp(pet.mind.play - 0.16, 0.08, 1.0);
          pet.mind.happiness = clamp(pet.mind.happiness + 0.09, 0.34, 1.0);
          pet.actionLabel = 'Tatzelt Brummi neugierig an!';
          pet.reason = 'Tippt den fleißigen Saugroboter Brummi verspielt mit der Pfote an';
          this._setThought(pet, '🐾', 'Tatzelt Brummi an!', 4.2);
          this.emit('particles', { kind: 'sparkles', x: rv.x, y: 0.25, z: rv.z, count: 6, color: '#ffe07d' });
          this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', mood: 'curious', x: pet.x, y: pet.y, z: pet.z });
          pet._activeAction = { type: 'finishRoboVacInteract', subMode: 'pat' };
          this._addPetLog(pet, '🐾', 'Pirschte sich an Brummi heran und tatzelte ihn neugierig an!');
        } else if (subMode === 'escort') {
          pet.state = 'playBow';
          pet.stateTimer = randRange(3.0, 4.6);
          pet.mind.play = clamp(pet.mind.play - 0.15, 0.08, 1.0);
          pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
          pet.actionLabel = 'Beobachtet Brummi';
          pet.reason = 'Macht eine verspielte Verbeugung und eskortiert Brummi wachsam';
          this._setThought(pet, '🐕', Math.random() < 0.5 ? 'Wuff! Wer brummt denn da?' : 'Eskortiert Brummi!', 4.4);
          this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'play', mood: 'excited', x: pet.x, y: pet.y, z: pet.z });
          pet._activeAction = { type: 'finishRoboVacInteract', subMode: 'escort' };
          this._addPetLog(pet, '🐕', 'Beobachtete und eskortierte Saugroboter Brummi mit verspieltem Bellen!');
        } else if (subMode === 'evade') {
          pet.state = pet.species === 'rabbit' ? 'standUp' : 'idle';
          pet.stateTimer = randRange(2.2, 3.4);
          pet.actionLabel = 'Beobachtet Brummi aus sicherer Ferne';
          pet.reason = 'Hoppelt artig zur Seite und spitzt die Ohren Richtung Brummi';
          this._setThought(pet, pet.species === 'hamster' ? '🐹' : '🐰', 'Huch, Brummi kommt!', 3.8);
          pet._activeAction = { type: 'finishRoboVacInteract', subMode: 'evade' };
          this._addPetLog(pet, pet.species === 'hamster' ? '🐹' : '🐰', 'Hoppelte respektvoll um Saugroboter Brummi herum.');
        } else if (subMode === 'sniff') {
          pet.state = 'sniffTrail';
          pet.stateTimer = randRange(3.0, 4.4);
          pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
          pet.actionLabel = 'Beschnuppert den leisen Brummi';
          pet.reason = 'Findet den flüsterleisen Saugroboter Brummi (St. 3) gar nicht mehr gruselig';
          this._setThought(pet, pet.species === 'hamster' ? '🐹' : '🐰', 'Ganz schön leise, Brummi!', 4.4);
          pet._activeAction = { type: 'finishRoboVacInteract', subMode: 'sniff' };
          this._addPetLog(pet, pet.species === 'hamster' ? '🐹' : '🐰', 'Beschnupperte neugierig den flüsterleisen Brummi.');
        } else if (subMode === 'chirp') {
          pet.state = 'sing';
          pet.stateTimer = randRange(2.8, 4.0);
          pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
          pet.actionLabel = 'Zwitschert Brummi von oben an!';
          pet.reason = 'Schaut aus sicherer Höhe neugierig auf Saugroboter Brummi herab';
          this._setThought(pet, '🐦', 'Zwitschert Brummi an!', 4.4);
          this.emit('particles', { kind: 'note', x: pet.x, y: pet.y + 0.45, z: pet.z, count: 4 });
          this.emit('petSound', { petId: pet.id, species: 'bird', kind: 'happy', x: pet.x, y: pet.y, z: pet.z });
          pet._activeAction = { type: 'finishRoboVacInteract', subMode: 'chirp' };
          this._addPetLog(pet, '🐦', 'Flatterte über Brummi und zwitscherte ihn neugierig an!');
        }
        break;
      }

      case 'jumpToRetreatSpot': {
        const spot = action.spot;
        const occ = spot ? this._elevatedOccupants.get(spot.id) : null;
        if (!spot || (occ && occ !== pet.id)) {
          pet.isRetreating = false;
          pet.state = 'idle';
          pet.stateTimer = 1.0;
          break;
        }
        this._startJump(pet, spot.x, spot.y, spot.z, { type: 'landRetreatElevated', spot }, 0.52);
        break;
      }

      case 'retreatFurniture': {
        const furn = this.getFurnitureByUid(action.furnUid);
        pet.isRetreating = true;
        pet.state = 'sleep';
        pet.stateTimer = randRange(8.5, 13.5);
        pet._sleepZzzAcc = 1.4;
        pet.actionLabel = 'Genießt ungestört die wohlverdiente Ruhe';
        pet.reason = 'Erholt sich ruhig und ungestört abseits vom Trubel';
        this._setThought(pet, '🌿', 'Endlich schön still… Zzz', 5.0);
        pet._activeAction = {
          type: 'finishRetreat',
          furnUid: furn?.uid || null,
          topic: action.topic || 'cushion',
          elevated: false
        };
        this._addPetLog(pet, '🌿', 'Zog sich für ungestörte Ruhe in eine stille Ecke zurück.');
        break;
      }

      case 'retreatQuietCorner': {
        pet.isRetreating = true;
        pet.state = pet.mind.energy < 0.55 ? 'sleep' : 'idle';
        pet.stateTimer = randRange(8.5, 12.5);
        pet._sleepZzzAcc = 1.4;
        pet.actionLabel = 'Genießt ungestört die Ruhe';
        pet.reason = 'Atmet in einer ruhigen Ecke entspannt durch';
        this._setThought(pet, '🌿', 'Hier ist es angenehm ruhig…', 4.8);
        pet._activeAction = { type: 'finishRetreat', topic: 'retreat', elevated: false };
        break;
      }

      case 'finishSocial': {
        if (action.kind === 'socialPlay') {
          const partner = this.getPetById(action.partnerId);
          if (partner && partner.room === pet.room && pet.stateTimer > 1.2) {
            // Noch im Fangspiel -> nächste Finte / Verfolgungsrunde im Raum!
            const b = ROOMS[pet.room].bounds;
            const p = this.clampToRoom(
              pet.room,
              randRange(b.minX + 0.8, b.maxX - 0.8),
              randRange(b.minZ + 0.6, b.maxZ - 0.6)
            );
            pet.waypoints = this.buildWaypoints(pet, pet.room, p.x, p.z);
            pet._activeAction = action;
            break;
          }
          pet.state = 'socialPlay';
          this._finishTimedMotion(pet);
        } else {
          pet.socialTarget = null;
          pet.state = 'idle';
          pet.stateTimer = 1.4;
        }
        break;
      }

      case 'greetMailmanArrive': {
        const mbX = MAILBOX_POS[0];
        const mbZ = MAILBOX_POS[2];
        pet.yaw = Math.atan2(mbX - pet.x, mbZ - pet.z);
        pet.lookAtPoint = { x: mbX, y: 0.95, z: mbZ };
        pet._lookAtUntil = this.time + 4.5;
        pet.state = 'guardWatch';
        pet.stateTimer = 1.85;
        pet.jumpY = 0.2;
        pet.actionLabel = 'Meldet Opa Emil fröhlich an der Gartenecke!';
        pet.reason = 'Freut sich riesig über Briefträger Opa Emil am Briefkasten';
        this._setThought(pet, '🛡️', 'Wuff! Besuch in der Schnurr-Allee!', 4.2);
        this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'play', mood: 'excited', x: pet.x, y: pet.y, z: pet.z });
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 6 });
        pet._activeAction = { type: 'mailmanSecondBark' };
        this._addPetLog(pet, '🛡️', 'Flitzte an die Gartenecke und meldete Opa Emil freundlich!');
        break;
      }

      case 'fenceGreetArrive': {
        const vPos = action.visitorPos || [pet.x, 0, pet.z + 1.5];
        const vName = action.visitorName || 'dem Besuch';
        const wantsCuddle = Boolean(action.wantsAffection || pet.mind.affection >= 0.48);
        pet.yaw = Math.atan2(vPos[0] - pet.x, vPos[2] - pet.z);
        pet.lookAtPoint = { x: vPos[0], y: 1.05, z: vPos[2] };
        pet._lookAtUntil = this.time + 5.6;
        pet.mind.learn('company', 0.68, this.time);
        pet.mind.learn('garden', 0.35, this.time);
        pet.mind.happiness = clamp(pet.mind.happiness + (wantsCuddle ? 0.12 : 0.06), 0.34, 1.0);

        // Echtes Zaun-Streicheln, wenn das Tier Nähe sucht (über die zentrale KI!)
        if (wantsCuddle && pet.species !== 'bird') {
          pet.mind.affection = clamp(pet.mind.affection - 0.36, 0.08, 0.94);
          pet.mind.solitude = clamp(pet.mind.solitude - 0.10, 0, 0.88);
          pet.mind.learn('cuddle', 0.72, this.time);

          const nbRes = this.neighborhood?.notifyFencePetted?.(action.visitorId, pet);
          this.unlockSticker('fence_darling');
          if (nbRes?.gifted) {
            this._addJournal('💕', `${vName} streichelte ${pet.name} liebevoll am Gartenzaun!`);
          }

          if (pet.species === 'dog') {
            pet.state = 'petted';
            pet.pettedTimer = 3.8;
            pet.kickLeg = true;
            pet.actionLabel = `Lässt sich begeistert von ${vName} am Zaun kraulen!`;
            pet.reason = `Genießt ausgiebige Streicheleinheiten von ${vName} über den Gartenzaun`;
            this._setThought(pet, '💕', `Jaaa, kraul mich weiter, ${vName}!!`, 4.4);
            this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'happy', mood: 'happy', x: pet.x, y: pet.y, z: pet.z });
            this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.65, z: pet.z, count: 8 });
            this._addPetLog(pet, '💕', `Lief schmusig an den Zaun und ließ sich von ${vName} glücklich durchkraulen!`);
          } else if (pet.species === 'cat') {
            pet.state = 'rub';
            pet.stateTimer = 3.8;
            pet.actionLabel = `Schmust & schnurrt bei ${vName} am Zaun!`;
            pet.reason = `Reibt das Köpfchen am Zaun und lässt sich von ${vName} das Kinn kraulen`;
            this._setThought(pet, '💕', `Schnurrr… genau unterm Kinn, ${vName}!`, 4.4);
            this.emit('petSound', { petId: pet.id, species: 'cat', kind: 'purr', purr: true, x: pet.x, y: pet.y, z: pet.z });
            this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.6, z: pet.z, count: 7 });
            pet._activeAction = { type: 'finishTopic', topic: 'cuddle', reward: 0.78 };
            this._addPetLog(pet, '💕', `Reibte liebevoll das Köpfchen am Gartenzaun und ließ sich von ${vName} streicheln!`);
          } else if (pet.species === 'rabbit') {
            pet.state = 'petted';
            pet.pettedTimer = 3.4;
            pet.actionLabel = `Lässt sich von ${vName} die Samtohren kraulen!`;
            pet.reason = `Genießt sanftes Ohrenkraulen von ${vName} am Gartenzaun`;
            this._setThought(pet, '💕', `Oh, das kitzelt lieb, ${vName}!`, 4.2);
            this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 6 });
            this._addPetLog(pet, '💕', `Hoppelte verschmust an den Zaun und ließ sich von ${vName} kraulen.`);
          } else {
            pet.state = 'petted';
            pet.pettedTimer = 3.0;
            pet.actionLabel = `Schnuppert lieb an ${vName}s Fingern am Zaun!`;
            pet.reason = `Holt sich ganz sanft Nähe bei ${vName} am Gartenzaun`;
            this._setThought(pet, '💕', `Wie lieb, ${vName}!`, 4.0);
            this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.45, z: pet.z, count: 5 });
            this._addPetLog(pet, '💕', `Holte sich liebe Streicheleinheiten bei ${vName} am Gartenzaun.`);
          }
          break;
        }

        // Spontane Emergent-KI: Tiere mit gelernten Tricks zeigen sie stolz vor Zaungästen (+3–4 🪙 Trinkgeld!)
        const fenceTricks = pet.mind.getLearnedTricks();
        const festivalActive = this.activeHouseEvent?.id === 'fenceFestival';
        if (fenceTricks.length > 0 && (festivalActive || Math.random() < 0.55)) {
          const chosenTrick = pickRandom(fenceTricks);
          if (chosenTrick) {
            this.performTrick(pet.id, chosenTrick.id);
            pet.yaw = Math.atan2(vPos[0] - pet.x, vPos[2] - pet.z);
            this._setThought(pet, '🌟', `Schau mal, ${vName}: ${chosenTrick.name}!`, 4.4);
            this._addJournal('🌟', `${pet.name} zeigte ${vName} am Zaun stolz „${chosenTrick.name}“${tipCoins > 0 ? ` und bekam +${tipCoins} 🪙 Trinkgeld!` : '!'}`);
            this._addPetLog(pet, '🌟', `Führte „${chosenTrick.name}“ vor ${vName} am Zaun vor${tipCoins > 0 ? ` (+${tipCoins} 🪙)` : ''}!`);
            break;
          }
        }

        if (pet.species === 'dog') {
          pet.state = 'playBow';
          pet.stateTimer = 1.65;
          pet.jumpY = 0.24;
          pet.squash = 1.15;
          pet.actionLabel = `Begrüßt ${vName} wedelnd am Zaun!`;
          pet.reason = `Freut sich riesig über ${vName} am Gartenzaun`;
          this._setThought(pet, '🐶', 'Hallo ihr Lieben!', 4.4);
          this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'greet', mood: 'happy', x: pet.x, y: pet.y, z: pet.z });
          this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.6, z: pet.z, count: 5 });
          pet._activeAction = { type: 'fenceDogBounce', visitorName: vName, visitorPos: vPos };
          this._addPetLog(pet, '🐶', `Lief freudig wedelnd zu ${vName} an den Gartenzaun!`);
        } else if (pet.species === 'cat') {
          pet.state = 'groom';
          pet.stateTimer = randRange(4.2, 5.4);
          pet.actionLabel = `Beobachtet ${vName} würdevoll am Zaun`;
          pet.reason = `Sitzt gelassen vor dem Zaun, blinzelt ${vName} an und putzt sich würdevoll`;
          this._setThought(pet, '🐱', 'Na, bewundert mich ruhig.', 4.6);
          pet._activeAction = { type: 'finishTopic', topic: 'company', reward: 0.68 };
          this._addPetLog(pet, '🐱', `Setzte sich würdevoll vor den Zaun und ließ sich von ${vName} bewundern.`);
        } else if (pet.species === 'rabbit') {
          pet.state = 'standUp';
          pet.stateTimer = 2.1;
          pet.actionLabel = `Macht neugierig Männchen für ${vName}!`;
          pet.reason = `Späht mit aufgestellten Samtohren zu ${vName} am Zaun`;
          this._setThought(pet, '🐰', `Hallo ${vName}! Schau mal!`, 3.6);
          pet._activeAction = { type: 'fenceRabbitBinky', visitorName: vName, visitorPos: vPos };
          this._addPetLog(pet, '🐰', `Hoppelte neugierig an den Zaun und machte Männchen für ${vName}.`);
        } else if (pet.species === 'hamster') {
          const lapTarget = this.clampToRoom(
            'garden',
            pet.x + (pet.x > 13.5 ? -1.15 : 1.15),
            pet.z + (pet.z > 3.1 ? -0.45 : 0.45),
            0.35
          );
          pet.actionLabel = `Flitzt eine Ehrenrunde für ${vName}!`;
          pet.reason = `Zeigt ${vName} begeistert eine flinke Hamster-Ehrenrunde am Zaun`;
          this._setThought(pet, '🐹', 'Flitz-Ehrenrunde für euch!', 3.8);
          this._sendPetToDirect(pet, 'garden', lapTarget.x, lapTarget.z, 'scurry', {
            type: 'fenceHamsterWave',
            visitorName: vName,
            visitorPos: vPos
          });
          this._addPetLog(pet, '🐹', `Flitzte eine aufgeregte Ehrenrunde am Zaun für ${vName}!`);
        } else if (pet.species === 'bird') {
          this._startSing(pet, null);
          pet.yaw = Math.atan2(vPos[0] - pet.x, vPos[2] - pet.z);
          pet.lookAtPoint = { x: vPos[0], y: 1.05, z: vPos[2] };
          pet._lookAtUntil = this.time + 5.6;
          pet.actionLabel = `Singt ${vName} ein Ständchen am Zaun!`;
          pet.reason = `Flatterte an den Zaun und zwitschert für ${vName} ein fröhliches Liedchen`;
          this._setThought(pet, '🎵', `Ein Ständchen für ${vName}! ♪`, 4.8);
          this._addPetLog(pet, '🎵', `Flatterte an den Zaun und sang ${vName} ein kleines Ständchen!`);
        } else {
          pet.state = 'idle';
          pet.stateTimer = 2.6;
          pet.actionLabel = `Schaut neugierig zu ${vName}`;
        }
        break;
      }

      case 'fenceHamsterWave': {
        const vPos = action.visitorPos || [pet.x, 0, pet.z + 1.5];
        const vName = action.visitorName || 'dem Besuch';
        pet.yaw = Math.atan2(vPos[0] - pet.x, vPos[2] - pet.z);
        pet.lookAtPoint = { x: vPos[0], y: 1.05, z: vPos[2] };
        pet._lookAtUntil = this.time + 3.0;
        pet.state = 'standUp';
        pet.stateTimer = 2.0;
        pet.actionLabel = `Winkt ${vName} winzig zurück!`;
        pet.reason = `Richtet sich nach der Ehrenrunde winzig auf und piepst ${vName} fröhlich zu`;
        this._setThought(pet, '🐹', 'Piep! Hallo ihr da! 👋', 3.4);
        this.emit('petSound', { petId: pet.id, species: 'hamster', kind: 'greet', mood: 'happy', x: pet.x, y: pet.y, z: pet.z });
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.35, z: pet.z, count: 5 });
        pet._activeAction = { type: 'finishTopic', topic: 'company', reward: 0.65 };
        break;
      }

      case 'mischiefKnockGlassArrive': {
        this._performKnockGlass(pet, action.spotId || 'kitchen');
        break;
      }

      case 'mischiefLawnHoleArrive': {
        this._performLawnHole(pet, action.x, action.z);
        break;
      }

      case 'mischiefAngryBarkArrive': {
        this._performAngryBark(pet, action.lookAt || null);
        break;
      }

      case 'pickupCarryItem': {
        const item = (this.carryItems || []).find((i) => i.id === action.itemId);
        if (!item || item.carriedBy) {
          pet.state = 'idle';
          pet.stateTimer = 1.0;
          break;
        }
        item.carriedBy = pet.id;
        pet.carryingItem = {
          id: item.id,
          kind: item.kind,
          name: item.name,
          icon: item.icon,
          color: item.color
        };
        const candidateRooms = [...this.unlockedRooms].filter((r) => r !== pet.room);
        let targetRoom = pet.room;
        if (this._lastPlayerRoom && this.unlockedRooms.has(this._lastPlayerRoom) && this._lastPlayerRoom !== pet.room) {
          targetRoom = this._lastPlayerRoom;
        } else if (candidateRooms.length > 0) {
          targetRoom = pickRandom(candidateRooms);
        }
        const center = ROOM_OPEN_CENTERS[targetRoom] || ROOMS[targetRoom]?.center || { x: -5.5, z: 0.8 };
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const dest = this._clampSafeFloor(
          targetRoom,
          center.x + randRange(-0.9, 0.9),
          center.z + randRange(-0.6, 0.6),
          petRadius
        );
        pet.actionLabel = `Trägt ${item.icon} ${item.name} stolz durchs Haus`;
        pet.reason = `Möchte dir ${item.name} voller Stolz zeigen`;
        this._setThought(pet, '🎁', 'Schau mal, was ich bringe!', 5.2);
        this.emit('stateChanged', { reason: 'carryItemPickedUp', itemId: item.id, petId: pet.id });
        this._sendPetTo(pet, targetRoom, dest.x, dest.z, 'walk', {
          type: 'deliverCarryItem',
          itemId: item.id
        });
        break;
      }

      case 'deliverCarryItem': {
        const dropped = this._dropCarriedItem(pet, { reward: true });
        pet.mind.recent.carryItem = this.time;
        pet.mind.learn('toy', 0.72, this.time);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.16, 1.0);
        pet.state = pet.species === 'dog' ? 'playBow' : 'idle';
        pet.stateTimer = 2.4;
        pet.actionLabel = dropped ? `Hat ${dropped.icon} ${dropped.name} abgelegt!` : 'Zeigt stolz sein Fundstück';
        pet.reason = 'Hat dir voller Stolz ein Fundstück gebracht';
        this._setThought(pet, '🎁', 'Schau mal, für dich!', 4.2);
        break;
      }

      case 'chaseBubblesArrive': {
        pet.state = pet.species === 'rabbit' ? 'binky' : pet.species === 'bird' ? 'sing' : 'playObject';
        pet.stateTimer = randRange(3.2, 5.2);
        pet.jumpY = 0.28;
        pet.squash = 1.15;
        pet.mind.happiness = clamp(pet.mind.happiness + 0.10, 0.16, 1.0);
        pet.mind.play = clamp(pet.mind.play - 0.15, 0.08, 1.0);
        pet.mind.learn('toy', 0.78, this.time);
        pet.actionLabel = 'Lässt Seifenblasen platzen!';
        pet.reason = 'Hat riesigen Spaß mit den schillernden Seifenblasen im Atelier';
        this._setThought(pet, '🫧', '*Plopp!* Hab eine erwischt!', 4.0);
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 10, color: '#9ee8ff' });
        this._addPetLog(pet, '🫧', 'Hüpfte begeistert im Atelier nach schillernden Seifenblasen!');
        break;
      }

      case 'exploreDone': {
        pet.mind.learn('explore', 0.56, this.time);
        if (action.room === 'garden') pet.mind.learn('garden', 0.45, this.time);
        if (action.room === 'loft') pet.mind.learn('loft', 0.65, this.time);
        pet.state = 'idle';
        pet.stateTimer = randRange(1.0, 2.0);
        pet.actionLabel = `Genießt ${ROOMS[action.room]?.name || 'den Raum'}`;
        pet.reason = `Hat ${ROOMS[action.room]?.name || 'einen neuen Raum'} erkundet`;
        this._addPetLog(pet, '🧭', `Erkundete neugierig ${ROOMS[action.room]?.name || 'einen neuen Raum'}.`);
        break;
      }

      case 'idlePause':
      default: {
        pet.state = 'idle';
        pet.stateTimer = randRange(1.0, 2.2);
        pet.actionLabel = 'Schaut entspannt umher';
        pet.reason = 'Beobachtet in Ruhe das Geschehen im Haus';
        break;
      }
    }
  }

  _beginSocialInteraction(petA, petB, socialKind) {
    // Respektiere Rückzugs-Ruhe eines Mitbewohners!
    if (petB.isRetreating) {
      petA.socialTarget = null;
      petA.state = 'idle';
      petA.stateTimer = 1.2;
      petA.actionLabel = `Lässt ${petB.name} in Ruhe`;
      petA.reason = `Respektiert, dass ${petB.name} sich gerade zurückgezogen hat`;
      return;
    }
    // Grenzen setzen, falls Partner gerade Ruhe braucht oder ungestört schlafen möchte
    if (
      socialKind === 'boundary' ||
      petB.mind.solitude > 0.58 ||
      (petB.state === 'sleep' && petB.mind.getFriendship(petA.id) < 0.45)
    ) {
      this._triggerBoundaryExchange(petB, petA);
      return;
    }

    // Anti-Clipping-Treffpunkt für noseGreet, mutualGroom & cuddle (außerhalb statischer Hindernisse, Möbel & Buddelbeet-Rand!)
    if (
      (socialKind === 'cuddle' || socialKind === 'mutualGroom' || socialKind === 'noseGreet') &&
      petA.room === petB.room &&
      !petA.elevatedSpot &&
      !petB.elevatedSpot
    ) {
      const room = petA.room;
      const roomBounds = ROOMS[room]?.bounds || null;
      const radA = SPECIES[petA.species]?.size ?? 0.45;
      const radB = SPECIES[petB.species]?.size ?? 0.45;
      const maxRad = Math.max(radA, radB);
      const aLockedBed = this._isOnRaisedSleepFurniture(petA);
      const bLockedBed = this._isOnRaisedSleepFurniture(petB);

      if (!aLockedBed && !bLockedBed) {
        let mx = (petA.x + petB.x) * 0.5;
        let mz = (petA.z + petB.z) * 0.5;

        // Nicht direkt auf dem Palisaden-/Sandrand des Buddel-Beets stehen!
        if (room === 'garden') {
          const uMid = Math.hypot((mx - DIG_BED_CENTER.x) / DIG_BED_CENTER.rx, (mz - DIG_BED_CENTER.z) / DIG_BED_CENTER.rz);
          if (uMid >= 0.78 && uMid <= 1.28) {
            const angOut = Math.atan2(mz - DIG_BED_CENTER.z, mx - DIG_BED_CENTER.x);
            mx = DIG_BED_CENTER.x + Math.cos(angOut) * (DIG_BED_CENTER.rx * 1.38);
            mz = DIG_BED_CENTER.z + Math.sin(angOut) * (DIG_BED_CENTER.rz * 1.38);
          }
        }

        const pushedMid = pushOutOfStaticObstacles(room, mx, mz, maxRad + 0.12, roomBounds, { margin: 0.38 });
        const clampedMid = this.clampToRoom(room, pushedMid.x, pushedMid.z, 0.38);
        mx = clampedMid.x;
        mz = clampedMid.z;

        // Falls Möbel zu dicht am Treffpunkt liegen, nächsten freien Punkt in der Nähe suchen
        if (this._getPointFurnitureClearance(room, mx, mz, maxRad) < 0.04) {
          const clearSpot = this.findClearSpotForPose(petA, Math.max(0.75, maxRad + 0.28));
          if (clearSpot) {
            mx = clearSpot.x;
            mz = clearSpot.z;
          }
        }

        const dirX = petB.x - petA.x;
        const dirZ = petB.z - petA.z;
        const dirLen = Math.hypot(dirX, dirZ);
        const ux = dirLen > 1e-4 ? dirX / dirLen : 1;
        const uz = dirLen > 1e-4 ? dirZ / dirLen : 0;
        const halfSep = socialKind === 'cuddle' ? 0.28 : 0.36;

        const safeA = this._clampSafeFloor(room, mx - ux * halfSep, mz - uz * halfSep, radA, 0.32);
        const safeB = this._clampSafeFloor(room, mx + ux * halfSep, mz + uz * halfSep, radB, 0.32);
        petA.x = safeA.x;
        petA.z = safeA.z;
        petB.x = safeB.x;
        petB.z = safeB.z;
        this._syncGroundY(petA, 1);
        this._syncGroundY(petB, 1);
      }
    }

    const dx = petB.x - petA.x;
    const dz = petB.z - petA.z;
    petA.yaw = Math.atan2(dx, dz);
    petB.yaw = Math.atan2(-dx, -dz);

    petA.socialTarget = petB.id;
    petB.socialTarget = petA.id;
    petA.socialCooldown = randRange(11, 16);
    petB.socialCooldown = randRange(11, 16);

    if (socialKind === 'cuddle') {
      petA.mind.befriend(petB.id, 0.14);
      petB.mind.befriend(petA.id, 0.14);
      const relCuddle = this.addRelationship(petA.id, petB.id, 5, 'cuddle');
      const isClosePair = (relCuddle?.score ?? 0) >= 45;
      const isCozyNap = isClosePair && (petA.mind.energy < 0.65 || petB.mind.energy < 0.65 || (relCuddle?.score ?? 0) >= 72);
      petA.state = 'cuddle';
      petB.state = 'cuddle';
      petA.waypoints = [];
      petB.waypoints = [];
      const dur = isCozyNap ? randRange(7.0, 10.5) : randRange(5.5, 8.5);
      petA.stateTimer = dur;
      petB.stateTimer = dur;
      if (isCozyNap) {
        petA.mind.energy = clamp(petA.mind.energy + 0.12, 0.08, 1.0);
        petB.mind.energy = clamp(petB.mind.energy + 0.12, 0.08, 1.0);
      }
      petA.mind.happiness = clamp(petA.mind.happiness + 0.08, 0.16, 1.0);
      petB.mind.happiness = clamp(petB.mind.happiness + 0.08, 0.16, 1.0);
      petA.actionLabel = isCozyNap ? `Kuschel-schläft mit ${petB.name}` : `Kuschelt mit ${petB.name}`;
      petB.actionLabel = isCozyNap ? `Kuschel-schläft mit ${petA.name}` : `Kuschelt mit ${petA.name}`;
      petA.reason = isCozyNap
        ? `Schlummert Seite an Seite eng angekuschelt an ${petB.name}`
        : `Kuschelt sich eng an seinen Freund ${petB.name}`;
      petB.reason = isCozyNap
        ? `Schlummert friedlich Seite an Seite mit ${petA.name}`
        : `Genießt die warme Nähe von ${petA.name}`;
      this._setThought(petA, isCozyNap ? '😴' : '💕', isCozyNap ? `Kuschelt sich an ${petB.name}!` : `Hab dich lieb, ${petB.name}!`, 4.8);
      this._setThought(petB, isCozyNap ? '😴' : '💕', isCozyNap ? `Kuschelt sich an ${petA.name}!` : 'So schön warm!', 4.8);
      petA._activeAction = { type: 'finishSocial', partnerId: petB.id, kind: 'cuddle' };
      petB._activeAction = { type: 'finishSocial', partnerId: petA.id, kind: 'cuddle' };
      this.emit('particles', {
        kind: 'hearts',
        x: (petA.x + petB.x) * 0.5,
        y: petA.y + 0.55,
        z: (petA.z + petB.z) * 0.5,
        count: 6
      });
      this._addPetLog(petA, isCozyNap ? '😴' : '💕', isCozyNap ? `Schlummerte eng angekuschelt Seite an Seite mit ${petB.name}.` : `Kuschelte eng eingerollt mit ${petB.name}.`);
      this._addPetLog(petB, isCozyNap ? '😴' : '💕', isCozyNap ? `Schlummerte eng angekuschelt Seite an Seite mit ${petA.name}.` : `Kuschelte eng eingerollt mit ${petA.name}.`);
      if (Math.random() < 0.65) {
        this._addJournal('💕', `${petA.name} und ${petB.name} haben sich aneinandergekuschelt.`);
      }
      this.unlockMoment('best_friends');
      this.unlockSticker('cuddle_nap');
      return;
    }

    if (socialKind === 'mutualGroom') {
      petA.mind.befriend(petB.id, 0.12);
      petB.mind.befriend(petA.id, 0.12);
      this.addRelationship(petA.id, petB.id, 4, 'mutualGroom');
      petA.mind.hygiene = clamp(petA.mind.hygiene + 0.10, 0.10, 1.0);
      petB.mind.hygiene = clamp(petB.mind.hygiene + 0.14, 0.10, 1.0);
      petA.mind.happiness = clamp(petA.mind.happiness + 0.08, 0.16, 1.0);
      petB.mind.happiness = clamp(petB.mind.happiness + 0.09, 0.16, 1.0);
      petA.state = 'mutualGroom';
      petB.state = 'mutualGroom';
      petA.waypoints = [];
      petB.waypoints = [];
      const dur = randRange(4.8, 6.8);
      petA.stateTimer = dur;
      petB.stateTimer = dur;
      petA.actionLabel = `Putzt liebevoll ${petB.name}`;
      petB.actionLabel = `Wird von ${petA.name} geputzt`;
      petA.reason = `Zeigt ${petB.name} Zuneigung durch gegenseitige Fellpflege`;
      petB.reason = `Genießt die liebevolle Fellpflege von ${petA.name}`;
      this._setThought(petA, '👅', `Putzt ${petB.name} liebevoll!`, 4.6);
      this._setThought(petB, '💞', 'Hmm, das schnurrt...', 4.6);
      petA._activeAction = { type: 'finishSocial', partnerId: petB.id, kind: 'mutualGroom' };
      petB._activeAction = { type: 'finishSocial', partnerId: petA.id, kind: 'mutualGroom' };
      this.emit('particles', {
        kind: 'hearts',
        x: (petA.x + petB.x) * 0.5,
        y: petA.y + 0.58,
        z: (petA.z + petB.z) * 0.5,
        count: 7
      });
      this._addPetLog(petA, '👅', `Putzte liebevoll das Fell von ${petB.name}.`);
      this._addPetLog(petB, '💞', `Ließ sich entspannt von ${petA.name} putzen.`);
      if (Math.random() < 0.6) {
        this._addJournal('💞', `${petA.name} und ${petB.name} putzten sich gegenseitig liebevoll das Fell!`);
      }
      this.unlockMoment('best_friends');
      this.unlockSticker('cuddle_nap');
      return;
    }

    if (socialKind === 'playBow' || socialKind === 'socialPlay') {
      petA.mind.befriend(petB.id, 0.09);
      petB.mind.befriend(petA.id, 0.09);
      this.addRelationship(petA.id, petB.id, 4, 'play');
      petA.waypoints = [];
      petB.waypoints = [];
      // Einladung: Hund macht Spielverbeugung (`playBow`), Katze schleicht (`stalk`) oder macht `playBow`!
      const inviteState = petA.species === 'cat' && Math.random() < 0.45 ? 'stalk' : 'playBow';
      petA.state = inviteState;
      petB.state = 'playBow';
      petA.stateTimer = 1.65;
      petB.stateTimer = 1.65;
      petA.actionLabel = inviteState === 'stalk' ? `Pirscht sich spielerisch an ${petB.name} an` : `Macht eine Spielverbeugung vor ${petB.name}`;
      petB.actionLabel = `Nimmt ${petA.name}s Spiel-Einladung an`;
      petA.reason = `Lädt ${petB.name} voller Energie zum Fangspiel ein`;
      petB.reason = `Ist sofort bereit für eine Runde Fangen mit ${petA.name}`;
      this._setThought(petA, '🐾', 'Wollen wir Fangen spielen?', 3.0);
      this._setThought(petB, '🎉', 'Na klar, los geht’s!', 3.0);
      petA._activeAction = { type: 'launchSocialChase', partnerId: petB.id, role: 'chaser' };
      petB._activeAction = { type: 'launchSocialChase', partnerId: petA.id, role: 'runner' };
      this.emit('petSound', { petId: petA.id, species: petA.species, kind: 'play', x: petA.x, y: petA.y, z: petA.z });
      return;
    }

    // Standard: Freundlicher Nasengruß (`noseGreet`)
    petA.mind.befriend(petB.id, 0.10);
    petB.mind.befriend(petA.id, 0.10);
    this.addRelationship(petA.id, petB.id, 3, 'noseGreet');
    petA.state = 'noseGreet';
    petB.state = 'noseGreet';
    petA.waypoints = [];
    petB.waypoints = [];
    petA.stateTimer = 2.9;
    petB.stateTimer = 2.9;
    petA.actionLabel = `Gibt ${petB.name} einen Nasengruß`;
    petB.actionLabel = `Gibt ${petA.name} einen Nasengruß`;
    petA.reason = `Begrüßt ${petB.name} freundlich Nase an Nase`;
    petB.reason = `Schnuppert neugierig an ${petA.name}s Nase`;
    this._setThought(petA, '👋', `Na, ${petB.name}? *stupser*`, 3.4);
    this._setThought(petB, '✨', 'Hallo Freund!', 3.4);
    petA._activeAction = { type: 'finishSocial', partnerId: petB.id, kind: 'noseGreet' };
    petB._activeAction = { type: 'finishSocial', partnerId: petA.id, kind: 'noseGreet' };
    this.emit('petSound', { petId: petA.id, species: petA.species, kind: 'greet', x: petA.x, y: petA.y, z: petA.z });
    this._addPetLog(petA, '👋', `Begrüßte ${petB.name} mit einem freundlichen Nasengruß.`);
    this._addPetLog(petB, '👋', `Begrüßte ${petA.name} mit einem freundlichen Nasengruß.`);
  }

  _stepStationaryPetState(pet, dt, speciesCfg) {
    pet.stateTimer -= dt;
    const targetY =
      pet.elevatedSpot && typeof pet.elevatedSpot === 'object' && Number.isFinite(pet.elevatedSpot.y)
        ? pet.elevatedSpot.y
        : this._getGroundYForPet(pet);

    // Sanfte neugierige Blick-Drehung zum Spieler, wenn 3D-Fokus aktiv ist
    if (
      pet._focusTurnYaw !== null &&
      pet._focusTurnUntil > this.time &&
      pet.state !== 'sleep' &&
      pet.state !== 'groggy' &&
      pet.state !== 'wallReach' &&
      pet.state !== 'tailChase'
    ) {
      pet.yaw = lerpAngle(pet.yaw, pet._focusTurnYaw, dt * 4.5);
    }

    // Sanfte Animationen je nach Zustand
    if (pet.state === 'sleep') {
      pet.animationPhase += dt * 1.8;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
      pet._sleepZzzAcc = (pet._sleepZzzAcc || 0) + dt;
      if (pet._sleepZzzAcc >= 2.8) {
        pet._sleepZzzAcc = 0;
        this.emit('particles', { kind: 'zzz', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 1 });
      }
    } else if (pet.state === 'groggy') {
      pet.animationPhase += dt * 2.2;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.max(0, pet.jumpY - dt * 1.8);
    } else if (pet.state === 'wallReach') {
      pet.animationPhase += dt * 11.5;
      if (pet.lookAtPoint) {
        pet.yaw = lerpAngle(pet.yaw, Math.atan2(pet.lookAtPoint.x - pet.x, pet.lookAtPoint.z - pet.z), dt * 10);
      }
      if (pet.species === 'bird') {
        const hoverY = clamp(pet.lookAtPoint?.y ?? (targetY + 1.3), targetY + 0.85, targetY + 2.3);
        pet.y += (hoverY + Math.sin(pet.animationPhase * 0.9) * 0.14 - pet.y) * Math.min(1, dt * 6);
        pet.jumpY = 0;
      } else if (pet.species === 'cat') {
        pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
        const leapWave = Math.sin(pet.animationPhase * 0.52);
        const hopScale = pet.elevatedSpot ? 0.24 : 0.78;
        pet.jumpY = leapWave > 0.3 ? (leapWave - 0.3) * hopScale : 0.03;
        pet._stepDustAcc += dt;
        if (leapWave > 0.85 && pet._stepDustAcc >= 0.65) {
          pet._stepDustAcc = 0;
          this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.75, z: pet.z, count: 4 });
        }
      } else {
        // Hund bellt & hüpft aufgeregt davor (oder auf der Couch!)
        pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
        pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.65)) * (pet.elevatedSpot ? 0.10 : 0.18);
      }
    } else if (pet.state === 'shakeOff') {
      pet.animationPhase += dt * 18.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
      pet._stepDustAcc += dt;
      if (pet._stepDustAcc >= 0.45) {
        pet._stepDustAcc = 0;
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.4, z: pet.z, count: 4, color: '#9ee8ff' });
      }
    } else if (pet.state === 'standUp') {
      pet.animationPhase += dt * 3.2;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
    } else if (pet.state === 'binky') {
      pet.animationPhase += dt * 10.5;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.7)) * 0.62;
      pet.yaw = normalizeAngle(pet.yaw + Math.sin(pet.animationPhase * 0.7) * dt * 3.8);
      pet._stepDustAcc += dt;
      if (pet._stepDustAcc >= 0.55) {
        pet._stepDustAcc = 0;
        this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.5, z: pet.z, count: 5 });
      }
    } else if (pet.state === 'sing') {
      pet.animationPhase += dt * 6.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.6)) * 0.05;
      pet._singNoteAcc = (pet._singNoteAcc || 0) + dt;
      if (pet._singNoteAcc >= 0.95) {
        pet._singNoteAcc = 0;
        this.emit('particles', { kind: 'note', x: pet.x, y: pet.y + 0.52, z: pet.z, count: 1 });
        for (const other of this.pets) {
          if (other.id !== pet.id && other.room === pet.room && other.state !== 'sleep') {
            other.mind.happiness = clamp(other.mind.happiness + 0.012, 0.34, 1.0);
          }
        }
      }
    } else if (pet.state === 'knead') {
      pet.animationPhase += dt * 4.8;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
      pet._kneadPurrAcc = (pet._kneadPurrAcc || 0) + dt;
      if (pet._kneadPurrAcc >= 2.1) {
        pet._kneadPurrAcc = 0;
        this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.52, z: pet.z, count: 2 });
        this.emit('petSound', {
          petId: pet.id,
          species: pet.species,
          kind: 'purr',
          mood: 'happy',
          purr: true,
          x: pet.x,
          y: pet.y,
          z: pet.z
        });
      }
    } else if (pet.state === 'tailChase') {
      pet.yaw = normalizeAngle(pet.yaw + dt * 7.5);
      pet.animationPhase += dt * 13.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.8)) * 0.14;
      pet._stepDustAcc += dt;
      if (pet._stepDustAcc >= 0.45) {
        pet._stepDustAcc = 0;
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.08, z: pet.z, count: 3 });
      }
    } else if (pet.state === 'requestPlayer') {
      pet.yaw = lerpAngle(pet.yaw, 0, dt * 6);
      pet.animationPhase += dt * 4.2;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = pet.species === 'dog' ? Math.abs(Math.sin(pet.animationPhase * 0.6)) * 0.06 : 0;
      if (!pet.playerRequest || this.time >= pet.playerRequest.until) {
        pet.stateTimer = 0;
      }
    } else if (pet.state === 'eat') {
      pet.animationPhase += dt * 6.5;
      this.bowls.food = clamp(this.bowls.food - 0.025 * dt, 0, this.bowls.max);
      if (pet._activeAction?.type === 'finishEatBowl') {
        const bp = this.bowlPositions?.food || BOWL_POSITIONS.food;
        pet.yaw = lerpAngle(pet.yaw, Math.atan2(bp[0] - pet.x, bp[2] - pet.z), dt * 8);
      }
    } else if (pet.state === 'drink') {
      pet.animationPhase += dt * 7.2;
      this.bowls.water = clamp(this.bowls.water - 0.020 * dt, 0, this.bowls.max);
      if (pet._activeAction?.type === 'finishDrinkBowl') {
        const bp = this.bowlPositions?.water || BOWL_POSITIONS.water;
        pet.yaw = lerpAngle(pet.yaw, Math.atan2(bp[0] - pet.x, bp[2] - pet.z), dt * 8);
      }
    } else if (pet.state === 'toilet') {
      pet.animationPhase += dt * 7.5;
      pet._stepDustAcc += dt;
      if (pet._stepDustAcc >= 0.65) {
        pet._stepDustAcc = 0;
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.1, z: pet.z, count: 4 });
      }
    } else if (pet.state === 'scratch') {
      pet.animationPhase += dt * 11.5;
      pet._stepDustAcc += dt;
      if (pet._stepDustAcc >= 0.55) {
        pet._stepDustAcc = 0;
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.35, z: pet.z, count: 3 });
      }
    } else if (pet.state === 'dig') {
      pet.animationPhase += dt * 10.5;
      pet._stepDustAcc += dt;
      if (pet._stepDustAcc >= 0.45) {
        pet._stepDustAcc = 0;
        this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.1, z: pet.z, count: 4 });
      }
    } else if (pet.state === 'groom' || pet.state === 'mutualGroom') {
      pet.animationPhase += dt * 4.2;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      if (pet.state === 'mutualGroom') {
        pet._stepDustAcc += dt;
        if (pet._stepDustAcc >= 1.6) {
          pet._stepDustAcc = 0;
          this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 2 });
        }
      }
    } else if (pet.state === 'rub') {
      pet.animationPhase += dt * 5.0;
    } else if (pet.state === 'stretch' || pet.state === 'archBack') {
      pet.animationPhase += dt * 3.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
    } else if (pet.state === 'stalk' || pet.state === 'playBow' || pet.state === 'submit') {
      pet.animationPhase += dt * 6.0;
    } else if (pet.state === 'sniffTrail') {
      pet.animationPhase += dt * 8.5;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
    } else if (pet.state === 'sit') {
      pet.animationPhase += dt * 3.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
    } else if (pet.state === 'trickSpin') {
      pet.yaw = normalizeAngle(pet.yaw + dt * 7.8);
      pet.animationPhase += dt * 11.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.7)) * 0.18;
    } else if (pet.state === 'trickJump') {
      pet.animationPhase += dt * 9.5;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.55)) * 0.62;
    } else if (pet.state === 'trickRoll') {
      pet.animationPhase += dt * 8.5;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.5)) * 0.08;
    } else if (pet.state === 'trickSit' || pet.state === 'trickPaw' || pet.state === 'trickBow') {
      pet.animationPhase += dt * 5.2;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
    } else if (pet.state === 'sitWait') {
      pet.yaw = lerpAngle(pet.yaw, 0, dt * 5);
      pet.animationPhase += dt * 4.5;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
    } else if (pet.state === 'guardWatch') {
      pet.animationPhase += dt * 7.5;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.max(0, pet.jumpY - dt * 1.6);
    } else if (pet.state === 'angryBark') {
      pet.animationPhase += dt * 11.5;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.abs(Math.sin(pet.animationPhase * 0.72)) * 0.16;
      if (pet._soundCooldown <= 0) {
        this.emit('petSound', {
          petId: pet.id,
          species: pet.species,
          kind: 'play',
          x: pet.x,
          y: pet.y,
          z: pet.z
        });
        pet._soundCooldown = 2.4;
      }
    } else if (pet.state === 'sheepish') {
      pet.animationPhase += dt * 2.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.max(0, pet.jumpY - dt * 2.0);
    } else if (pet.state === 'pawWarning') {
      pet.animationPhase += dt * 9.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = 0;
    } else if (pet.state === 'thump') {
      pet.animationPhase += dt * 11.0;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.max(0, Math.sin(pet.animationPhase * 1.1) * 0.12);
    } else if (pet.state === 'playObject') {
      pet.animationPhase += dt * (pet.species === 'hamster' ? 12.0 : 5.5);
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      if (pet._seasonAction === 'autumnLeafPile' || pet._seasonAction === 'winterSnowPile') {
        pet.jumpY = Math.max(0, Math.abs(Math.sin(pet.animationPhase * 0.72)) * 0.44);
        pet._stepDustAcc += dt;
        if (pet._stepDustAcc >= 1.25) {
          pet._stepDustAcc = 0;
          const pKind = pet._seasonAction === 'autumnLeafPile' ? 'leaves' : 'snow';
          this.emit('particles', { kind: pKind, x: pet.x, y: pet.y + 0.35, z: pet.z, count: 7 });
        }
      } else {
        pet.jumpY = Math.max(0, pet.jumpY - dt * 1.4);
      }
    } else if (pet.state === 'cuddle' || pet.state === 'noseGreet' || pet.state === 'socialGreet') {
      pet.animationPhase += dt * 2.4;
      pet.jumpY = 0;
    } else if (pet.state === 'watchTv') {
      pet.animationPhase += dt * 2.4;
      if (!this.tvOn) {
        pet.stateTimer = 0;
      }
    } else {
      pet.animationPhase += dt * 2.6;
      pet.y += (targetY - pet.y) * Math.min(1, dt * 8);
      pet.jumpY = Math.max(0, pet.jumpY - dt * 2.5);
    }

    if (!pet.elevatedSpot && !(pet.state === 'wallReach' && pet.species === 'bird')) {
      this._syncGroundY(pet, dt);
    }

    if (pet.stateTimer <= 0) {
      if (pet.state === 'idle' && !pet._activeAction) {
        pet.stateTimer = 0;
      } else {
        this._finishStationaryAction(pet, speciesCfg);
      }
    }
  }

  _finishTimedMotion(pet) {
    if (pet.state === 'chaseButterfly' || (pet.state === 'gallop' && pet._activeAction?.type === 'chaseButterfly')) {
      pet.mind.learn('butterfly', 0.68, this.time);
      pet.mind.learn('garden', 0.4, this.time);
      pet._postActivityGroom = true;
      this._addPetLog(pet, '🦋', 'Hüpfte im Garten begeistert einem Schmetterling hinterher.');
      if (Math.random() < 0.35) {
        this._addJournal('🦋', `${pet.name} ist begeistert einem Schmetterling hinterhergehüpft.`);
      }
    } else if (pet.state === 'socialPlay') {
      pet.mind.learn('company', 0.75, this.time);
      const partner = pet.socialTarget ? this.getPetById(pet.socialTarget) : null;
      // Spielerische Unterwerfung (`submit`) beim Einholen / Abschluss des Fangspiels – immer mit Freiraum-Check!
      if (partner && Math.random() < 0.65 && partner.state !== 'submit') {
        const enterSubmit = () => {
          pet.state = 'submit';
          pet.stateTimer = 2.2;
          pet.jumpY = 0;
          pet.actionLabel = 'Rollt sich verspielt auf den Rücken';
          pet.reason = `Ergibt sich spielerisch nach dem Fangspiel mit ${partner.name}`;
          this._setThought(pet, '💛', 'Erwischt! Ich geb auf!', 2.6);
          pet._activeAction = { type: 'finishSocial', partnerId: partner.id, kind: 'submit' };
          this._addPetLog(pet, '💛', `Rollte sich beim Fangspiel mit ${partner.name} verspielt auf den Rücken!`);
        };
        const clear = this.findClearSpotForPose(pet, 0.85);
        if (clear.moved) {
          this._startPoseGlide(pet, clear.x, clear.z, 0.25, enterSubmit);
        } else {
          enterSubmit();
        }
        return;
      }
    } else if (pet.state === 'giveSpace') {
      pet.state = 'idle';
      pet.stateTimer = 1.6;
      pet.actionLabel = 'Lässt dem Freund ruhig Platz';
      pet._activeAction = null;
      return;
    }

    pet.socialTarget = null;
    pet.jumpY = 0;
    pet.state = 'idle';
    pet.stateTimer = 1.3;
    pet._activeAction = null;
  }

  _finishStationaryAction(pet) {
    const prevState = pet.state;
    const action = pet._activeAction;
    pet._activeAction = null;

    // 00. 3D-NavGraph Kletterplan fortsetzen (z. B. shelf_low -> shelf_mid, couch_right -> shelf_low)!
    if (action?.type === 'climbPlanContinue') {
      if (pet._climbPlan && pet._climbPlan.steps.length > 0) {
        this._advanceClimbPlan(pet);
        return;
      }
    }

    // 00a. Kletter-Kette: Direkter Weiter-Sprung auf das nächste Wandregal / erhöhte Ziel!
    if (action?.type === 'chainClimbNext' && action.spot) {
      const nextOcc = this._elevatedOccupants.get(action.spot.id);
      if (!nextOcc || nextOcc === pet.id) {
        this._startChainJumpToSpot(pet, action.spot);
        return;
      }
    }

    // 00b. Abschluss von Wand-Laserpointer (`wallReach`)
    if (action?.type === 'finishWallReach') {
      pet.lookAtPoint = null;
      pet._lookAtUntil = 0;
      pet.jumpY = 0;
      pet._toyCooldownUntil = this.time + 1.4;
      pet.mind.learn('laser', 0.84, this.time);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
      const bondRes = pet.mind.addBond(1.1);
      if (this._playQuestCooldown <= 0) {
        this._playQuestCooldown = 2.4;
        this.recordQuestEvent('play', 1);
        if (this.time >= (this._playCoinCooldownUntil || 0)) {
          this._playCoinCooldownUntil = this.time + 9.0;
          this.coins += 2;
          this.emit('coinGain', { amount: 2, reason: 'Wand-Laser-Jagd', x: pet.x, y: pet.y + 0.7, z: pet.z });
        }
      }
      if (bondRes.leveledUp) {
        this._onBondLevelUp(pet, bondRes.level);
      }
      this._addPetLog(pet, '🔴', 'Sprang begeistert an der Wand nach dem tanzenden Lichtpunkt!');
      pet.state = 'idle';
      pet.stateTimer = 1.1;
      pet.actionLabel = 'Schaut stolz zur Wand hinauf';
      pet.reason = 'Hat dem roten Wand-Lichtpunkt eine spannende Jagd geliefert';
      return;
    }

    // 00c. Nach `groggy` / Erschrecken beim Wecken -> bei Nacht/Müdigkeit wieder einrollen oder träge strecken!
    if (action?.type === 'finishGroggy') {
      const sleepPressure = pet.mind.getCircadianSleepPressure(this.hour, this.timeMode);
      const goBackToSleep = Boolean(action.returnToSleep) || sleepPressure >= 0.48 || pet.mind.energy < 0.52;
      if (goBackToSleep) {
        pet.state = 'sleep';
        pet.stateTimer = sleepPressure >= 0.55 ? randRange(18.0, 28.0) : randRange(7.5, 11.5);
        pet._sleepZzzAcc = 1.4;
        pet.actionLabel = 'Rollt sich wieder zum Weiterschlafen ein';
        pet.reason = 'Ist noch zu müde und kuschelt sich direkt wieder ein';
        this._setThought(pet, '💤', 'Noch fünf Minuten… Zzz', 3.6);
        return;
      }
      pet.state = 'stretch';
      pet.stateTimer = 2.2;
      pet.actionLabel = 'Streckt sich träge nach dem Aufwachen';
      pet.reason = 'Reibt sich verschlafen die Äuglein und streckt sich langsam';
      this._setThought(pet, '🧘', 'Na gut… erst mal strecken…', 2.8);
      return;
    }

    // 00d. Nach liebevollem Aufwachen (`stretch` -> `petted`)!
    if (action?.type === 'wakeToPetted') {
      pet.state = 'petted';
      pet.pettedTimer = 2.2;
      pet.actionLabel = 'Genießt liebevolle Streicheleinheiten';
      pet.reason = 'Ist ganz glücklich, von dir liebevoll geweckt worden zu sein';
      this._setThought(pet, '💕', pet.species === 'cat' ? 'Schnurrrr… schön, dass du da bist!' : 'Jaa, kraul mich!', 3.2);
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 5 });
      this.emit('petSound', {
        petId: pet.id,
        species: pet.species,
        kind: pet.species === 'cat' ? 'purr' : 'happy',
        mood: 'happy',
        purr: pet.species === 'cat',
        x: pet.x,
        y: pet.y,
        z: pet.z
      });
      return;
    }

    // 00e. Nachbarschafts-Folgeaktionen (Opa Emil 2. Beller, Hund-Freudenhüpfer, Kaninchen-Binky!)
    if (action?.type === 'mailmanSecondBark') {
      pet.jumpY = 0.28;
      pet.squash = 1.18;
      pet.state = 'idle';
      pet.stateTimer = 1.8;
      pet.actionLabel = 'Freut sich über die frische Dorfpost!';
      pet.reason = 'Hat Opa Emil zweimal freundlich begrüßt';
      this._setThought(pet, '🐶', 'Wuff, wuff! Danke, Opa Emil!', 3.2);
      this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'play', mood: 'happy', x: pet.x, y: pet.y, z: pet.z });
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.6, z: pet.z, count: 5 });
      pet.mind.learn('company', 0.68, this.time);
      return;
    }

    if (action?.type === 'fenceDogBounce') {
      pet.jumpY = 0.3;
      pet.squash = 1.18;
      pet.state = 'idle';
      pet.stateTimer = 2.0;
      pet.actionLabel = `Wedelt ${action.visitorName || 'dem Besuch'} selig zu!`;
      pet.reason = 'Hüpft vor Freude am Gartenzaun';
      this._setThought(pet, '🐶', 'Wuff! Kommt bald wieder!', 3.2);
      this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'play', mood: 'happy', x: pet.x, y: pet.y, z: pet.z });
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.62, z: pet.z, count: 5 });
      return;
    }

    if (action?.type === 'fenceRabbitBinky') {
      this._startBinky(pet);
      this._setThought(pet, '✨', `Juhuu! Binky für ${action.visitorName || 'euch'}!`, 3.4);
      pet.actionLabel = `Schlägt vor Freude einen Binky am Zaun!`;
      pet.reason = `Hüpft voller Begeisterung vor ${action.visitorName || 'dem Besuch'} in die Luft`;
      return;
    }

    // 0. Nach kurzer Spielverbeugung eines Hundes beim Spieler-Rufen -> requestPlayer fortsetzen!
    if (action?.type === 'afterRequestPlayBow') {
      if (pet.playerRequest && pet.playerRequest.until > this.time) {
        pet.yaw = 0;
        pet.state = 'requestPlayer';
        pet.stateTimer = Math.max(1.0, pet.playerRequest.until - this.time);
        pet.actionLabel = pet.playerRequest.label;
        pet.reason = 'Schaut dich mit großen Augen direkt an und wünscht sich Aufmerksamkeit';
        pet._activeAction = { type: 'expirePlayerRequest' };
        return;
      }
    }

    // 0b. Ablauf einer Spieler-Aufforderung ohne Klick (friedlich & ohne Strafe!)
    if (action?.type === 'expirePlayerRequest') {
      pet.playerRequest = null;
      const nextReqCooldown = randRange(60, 85);
      pet._playerRequestCooldown = nextReqCooldown;
      pet._nextRequestAt = this.time + nextReqCooldown;
      pet.state = 'idle';
      pet.stateTimer = randRange(6.0, 10.0);
      pet.actionLabel = 'Senkt friedlich den Kopf';
      pet.reason = 'Wendet sich ganz entspannt wieder seinen eigenen Ideen zu';
      this._setThought(pet, '😌', 'Na gut, vielleicht gleich!', 2.6);
      this.emit('stateChanged', { reason: 'playerRequestExpired', petId: pet.id });
      return;
    }

    // 0c. Nach sanfter Ermahnung (`sheepish`): Hund macht kurz `sitWait`, Katze putzt sich verlegen (`groom`)!
    if (action?.type === 'afterSheepish') {
      if (pet.species === 'dog') {
        pet.state = 'sitWait';
        pet.stateTimer = 2.6;
        pet.actionLabel = 'Macht brav „Sitz!“';
        pet.reason = 'Möchte nach der sanften Ermahnung zeigen, wie brav er sein kann';
        this._setThought(pet, '🐶', 'Ich mach brav Sitz!', 3.2);
      } else if (pet.species === 'cat') {
        if (isKitchenCounterNode(pet.elevatedSpot)) {
          const petRadius = SPECIES.cat?.size ?? 0.48;
          const land = this._clampSafeFloor(
            'kitchen',
            pet.elevatedSpot.approachX ?? pet.x,
            pet.elevatedSpot.approachZ ?? -2.18,
            petRadius,
            0.32
          );
          this._clearElevationRef(pet);
          this._releaseFurniture(pet);
          pet.actionLabel = 'Springt brav von der Küchenzeile herunter';
          pet.reason = 'Kommt nach der sanften Ermahnung brav von der Arbeitsplatte herunter';
          this._setThought(pet, '🐱', 'Schon gut… ich geh ja brav runter!', 3.6);
          this._startJump(pet, land.x, 0, land.z, null, 0.50);
          return;
        }
        this._startGroom(pet, 'Putzt sich nach der Ermahnung verlegen das Pfötchen');
        this._setThought(pet, '🐱', '*Putzt verlegen das Pfötchen…*', 3.2);
      } else {
        pet.state = 'idle';
        pet.stateTimer = 2.0;
        pet.actionLabel = 'Verhält sich ganz brav';
        pet.reason = 'Zeigt sich nach der Ermahnung vorbildlich ruhig';
      }
      return;
    }

    if (action?.type === 'afterKnockGlass') {
      pet.state = 'sit';
      pet.stateTimer = randRange(5.5, 8.5);
      pet.actionLabel =
        action.spotId === 'kitchen'
          ? 'Schaut unschuldig von der Küchenzeile herab'
          : 'Schaut unschuldig neben dem umgekippten Glas';
      pet.reason = 'Tut so, als wäre das Wasserglas ganz von allein umgekippt';
      this._setThought(pet, '😇', 'Ich war’s nicht…', 4.0);
      return;
    }

    if (action?.type === 'finishMischiefDig') {
      pet.state = 'idle';
      pet.stateTimer = 1.8;
      pet.actionLabel = 'Begutachtet stolz sein Rasen-Loch';
      pet.reason = 'Hat gerade ein Loch in den Gartenrasen gebuddelt';
      return;
    }

    // 00f. Saisonale Folgeaktionen (Winter-Tiefschnee -> Schnee aus dem Fell schütteln, Winter-Katze -> zurück ins Warme!)
    if (action?.type === 'afterVetCaution') {
      pet.state = 'petted';
      pet.pettedTimer = 2.0;
      pet.actionLabel = 'Schnurrt erleichtert nach Dr. Sonnenscheins Besuch';
      pet.reason = 'Genießt erleichtert das leckere Tierarzt-Leckerli von Dr. Sonnenschein';
      this._setThought(pet, '💕', 'Schnurrr… das Tierarzt-Leckerli war gar nicht schlimm!', 3.8);
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.58, z: pet.z, count: 6 });
      this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.45, z: pet.z, count: 8, color: '#7de8c2' });
      this.emit('petSound', {
        petId: pet.id,
        species: pet.species,
        kind: 'purr',
        mood: 'happy',
        purr: true,
        x: pet.x,
        y: pet.y,
        z: pet.z
      });
      return;
    }

    if (action?.type === 'afterWinterSnowPlay') {
      pet._seasonAction = null;
      pet._inCoolShade = false;
      pet.jumpY = 0;
      pet.mind.learn('garden', 0.84, this.time);
      this._startShakeOff(pet, 'Schüttelt sich den glitzernden Tiefschnee aus dem Fell!');
      this._setThought(pet, '❄️', 'Schüttel, schüttel! Schnee aus dem Fell!', 3.2);
      this.emit('particles', { kind: 'snow', x: pet.x, y: pet.y + 0.45, z: pet.z, count: 9 });
      this._tryTriggerPawSplinter(pet, 0.018);
      return;
    }

    if (action?.type === 'afterWinterCatSnowSniff') {
      pet._seasonAction = null;
      pet._inCoolShade = false;
      pet.jumpY = 0;
      this._startShakeOff(pet, 'Schüttelt sich die kalten Schneeflocken von den Samtpfötchen!');
      this._setThought(pet, '❄️', 'Brrr! Schnell den Schnee abschütteln!', 3.0);
      this.emit('particles', { kind: 'snow', x: pet.x, y: pet.y + 0.38, z: pet.z, count: 6 });
      pet._activeAction = { type: 'winterCatReturnWarm' };
      return;
    }

    if (action?.type === 'winterCatReturnWarm') {
      pet._seasonAction = null;
      pet._inCoolShade = false;
      // Vergnügt zurück ins warme Haus (freies Indoor-Körbchen oder warmes Wohnzimmer!)
      const indoorBed = this.furniture.find(
        (f) =>
          SLEEP_FURNITURE_IDS.has(f.itemId) &&
          (f.room === 'living' || f.room === 'kitchen') &&
          (!f.occupant || f.occupant === pet.id)
      );
      pet.actionLabel = 'Läuft vergnügt wieder rein ins Warme!';
      pet.reason = 'Freut sich nach dem kurzen Schnee-Abenteuer aufs kuschelig warme Wohnzimmer';
      this._setThought(pet, '🔥', 'Ab wieder rein ins Warme!', 4.2);
      this._addPetLog(pet, '🔥', 'Lief nach dem kurzen Schneeschnuppern vergnügt wieder hinein ins warme Haus.');
      if (indoorBed) {
        this._sendPetToSleepFurniture(pet, indoorBed, 'walk', {
          type: 'sleepOnFurniture',
          furnUid: indoorBed.uid,
          itemId: indoorBed.itemId
        });
      } else {
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const warmSpot = this._clampSafeFloor('living', LIVING_RUG_POS.x + randRange(-0.5, 0.5), LIVING_RUG_POS.z + randRange(-0.4, 0.4), petRadius, 0.32);
        this._sendPetTo(pet, 'living', warmSpot.x, warmSpot.z, 'walk', { type: 'exploreDone', room: 'living' });
      }
      return;
    }

    // 1. Aufwachen aus Schlaf -> bei tiefer Nacht für Tagtiere ggf. einfach weiterdösen, sonst Strecken (`stretch`)!
    if (prevState === 'sleep') {
      const sleepPressure = pet.mind.getCircadianSleepPressure(this.hour, this.timeMode);
      const urgentNeed = pet.mind.needsToilet() || pet.mind.hunger > 0.76 || pet.mind.thirst > 0.76;
      if (sleepPressure >= 0.72 && !urgentNeed && this.time >= (pet._awakeGraceUntil || 0)) {
        pet.state = 'sleep';
        pet.stateTimer = randRange(20.0, 32.0);
        pet._sleepZzzAcc = 1.4;
        pet.actionLabel = 'Schläft tief & friedlich weiter';
        pet.reason = 'Dreht sich im Schlaf kurz um und träumt friedlich durch die Nacht';
        pet._activeAction = action;
        return;
      }

      pet._seasonAction = null;
      pet._inCoolShade = false;

      if (action?.type === 'finishFurniture') {
        pet.mind.learn(action.topic || 'cushion', 0.72, this.time);
        this._releaseFurniture(pet);
      } else if (action?.type === 'finishElevated') {
        pet.mind.learn(action.topic || 'couch', 0.74, this.time);
      } else if (action?.type === 'finishSeasonAction') {
        pet.mind.learn(action.topic || 'garden', action.reward ?? 0.74, this.time);
        if (action.furnUid) {
          this._releaseFurniture(pet);
        }
      } else if (action?.type === 'finishTopic') {
        pet.mind.learn(action.topic, action.reward ?? 0.65, this.time);
      }

      if (pet.species === 'cat' || Math.random() < 0.65) {
        pet.state = 'stretch';
        pet.stateTimer = 2.6;
        pet.actionLabel = 'Streckt sich wohlig nach dem Aufwachen';
        pet.reason = 'Macht nach dem Schläfchen einen ausgiebigen Streck-Reckler';
        this._setThought(pet, '🧘', 'Ooooh, strecken!', 2.8);
        pet._activeAction = { type: 'afterStretch' };
        this._addPetLog(pet, '🧘', 'Streckte sich nach dem Nickerchen wohlig lang aus.');
        return;
      }
    }

    // 2. Nach `stretch`: Katzen machen oft noch einen großen Katzenbuckel (`archBack`)!
    if (action?.type === 'afterStretch') {
      if (pet.species === 'cat' && Math.random() < 0.85) {
        pet.state = 'archBack';
        pet.stateTimer = 1.8;
        pet.actionLabel = 'Wölbt den Rücken zum Katzenbuckel';
        pet.reason = 'Streckt die Wirbelsäule zum großen Katzenbuckel';
        this._setThought(pet, '🐈', 'Groooßer Katzenbuckel!', 2.4);
        this._addPetLog(pet, '🐈', 'Machte nach dem Strecken einen herrlichen Katzenbuckel.');
        this.unlockMoment('cat_arch');
        return;
      }
    }

    // 3. Nach `stalk`: Start in den echten Galopp (`gallop`) oder Freudensprung (`jump`)!
    if (action?.type === 'pounceSpeck') {
      const floorY = ROOMS[action.room]?.floorY ?? 0;
      const dist = distXZ(pet.x, pet.z, action.x, action.z);
      pet.actionLabel = 'Springt nach dem Sonnenstaubkorn!';
      pet.reason = 'Macht nach dem Anschleichen einen übermütigen Freudensprung';
      this._setThought(pet, '✨', 'Hopp! Ich krieg’s!', 2.6);
      if (dist <= 2.4 || Math.random() < 0.55) {
        this._startJump(pet, action.x, floorY, action.z, { type: 'caughtSpeck' }, 0.52);
      } else {
        this._sendPetToDirect(pet, action.room, action.x, action.z, 'gallop', { type: 'caughtSpeck' });
      }
      return;
    }

    if (action?.type === 'pounceButterfly') {
      const bf = this.butterflies.find((b) => b.id === action.butterflyId) || pickRandom(this.butterflies);
      if (bf) {
        pet.actionLabel = 'Galoppiert dem Schmetterling nach!';
        pet.reason = 'Startet nach dem Anschleichen im vollen Galopp';
        this._setThought(pet, '⚡', 'Jetzt hab ich dich!', 3.2);
        this._sendPetToDirect(pet, 'garden', bf.x, bf.z, 'gallop', {
          type: 'chaseButterfly',
          butterflyId: bf.id
        });
        pet.stateTimer = randRange(4.0, 6.2);
        return;
      }
    }

    if (action?.type === 'pounceCatKickBall') {
      pet.actionLabel = 'Schießt im Sprung-Galopp auf den Ball zu!';
      pet.reason = 'Springt nach dem geduckten Anschleichen blitzschnell los, um den Ball zu kicken';
      this._setThought(pet, '⚡', 'Zack – jetzt krieg ich ihn!', 2.4);
      this._sendPetToDirect(pet, action.room, action.x, action.z, 'gallop', {
        type: 'catKickBall',
        fromX: action.fromX,
        fromZ: action.fromZ,
        room: action.room
      });
      pet.stateTimer = 3.5;
      return;
    }

    if (action?.type === 'pounceToy') {
      pet.actionLabel = 'Galoppiert auf das Spielzeug zu!';
      pet.reason = 'Schießt nach dem Anschleichen blitzschnell los';
      this._setThought(pet, '⚡', 'Sprung-Galopp!', 2.8);
      this._sendPetToDirect(pet, action.room, action.x, action.z, 'gallop', {
        type: 'toy',
        tool: action.tool,
        x: action.x,
        z: action.z,
        room: action.room
      });
      pet.stateTimer = 3.2;
      return;
    }

    // 4. Nach `playBow` / Spiel-Stalk: Fangspiel (`socialPlay`) starten!
    if (action?.type === 'launchSocialChase') {
      const partner = this.getPetById(action.partnerId);
      if (partner && partner.room === pet.room) {
        const b = ROOMS[pet.room].bounds;
        const p = this.clampToRoom(pet.room, randRange(b.minX + 0.8, b.maxX - 0.8), randRange(b.minZ + 0.6, b.maxZ - 0.6));
        pet.waypoints = this.buildWaypoints(pet, pet.room, p.x, p.z);
        pet.state = 'socialPlay';
        pet.stateTimer = randRange(3.6, 5.2);
        pet.actionLabel = `Spielt Fangen mit ${partner.name}`;
        pet.reason = `Liefert sich eine fröhliche Verfolgungsjagd mit ${partner.name}`;
        this._setThought(pet, '🐾', action.role === 'chaser' ? 'Ich krieg dich!' : 'Fang mich doch!', 3.6);
        pet._activeAction = { type: 'finishSocial', partnerId: partner.id, kind: 'socialPlay' };
        if (action.role === 'chaser' && Math.random() < 0.55) {
          this._addJournal('🐾', `${pet.name} und ${partner.name} lieferten sich ein fröhliches Fangspiel!`);
        }
        return;
      }
    }

    // 5. Abschluss aller sonstigen Aktionen
    if (action) {
      if (action.type === 'finishToilet') {
        pet.mind.relieveToilet();
        if (action.isLitter) {
          this.litterDirt = clamp(this.litterDirt + 0.28, 0, 1);
          this.emit('particles', { kind: 'dust', x: LITTER_POS[0], y: 0.2, z: LITTER_POS[2], count: 8 });
          this.emit('stateChanged', { reason: 'litterUsed', litterDirt: this.litterDirt });
          this._setThought(
            pet,
            '🫧',
            this.litterDirt > 0.72 ? 'Katzenklo bald säubern!' : 'Alles ordentlich zugescharrt!',
            3.8
          );
          this._addPetLog(pet, '🫧', 'War ordentlich auf dem Katzenklo in der Küche.');
          // CleanBox Pro St. 3 (Lavendel-Spa): +0.08 Entspannung & Wohlbefinden für Katzen!
          if (pet.species === 'cat' && this.getMachineLevel('selfCleanLitter') >= 3) {
            pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
            pet.mind.solitude = clamp(pet.mind.solitude - 0.08, 0, 0.88);
            this._setThought(pet, '💜', 'Mmmh, Lavendel-Spa!', 4.0);
            this.emit('particles', {
              kind: 'sparkles',
              x: this.litterPosition[0],
              y: 0.42,
              z: this.litterPosition[2],
              count: 8,
              color: '#caa6ff'
            });
          }
        } else {
          this._setThought(pet, '🌿', 'So, wieder frisch!', 3.2);
          this._addPetLog(pet, '🌿', 'Erledigte kurz sein Geschäft in der Gartenecke.');
        }
        pet._postActivityGroom = pet.species === 'cat';
      } else if (action.type === 'finishEatBowl') {
        pet._bowlSlotKey = null;
        pet.mind.eatBite(0.14);
        if (pet.species === 'hamster') {
          pet.cheekPuff = clamp((pet.cheekPuff || 0) + 0.35, 0, 1);
          pet._cheekPuffHoldUntil = this.time + randRange(12, 20);
        }
        pet.mind.learn('bowl', 0.65, this.time);
        const feederLvl = this.getMachineLevel('autoFeeder');
        if (feederLvl >= 3) {
          pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
          this._setThought(pet, '🍽️', 'Mmmh, Gourmet-Schmaus!', 3.8);
          this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 4 });
        } else if (feederLvl >= 1) {
          pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.34, 1.0);
        }
        pet._postActivityGroom = true;
        this._addPetLog(
          pet,
          feederLvl >= 1 ? '🍽️' : '🍲',
          feederLvl >= 1
            ? 'Hat genüsslich frische Kroketten am automatischen Futterspender geschlemmt.'
            : 'Hat genüsslich aus dem Futternapf geschlemmt.'
        );
        this.emit('stateChanged', { reason: 'bowlConsumed' });
      } else if (action.type === 'finishDrinkBowl') {
        pet._bowlSlotKey = null;
        pet.mind.learn('drink', 0.65, this.time);
        const feederLvl = this.getMachineLevel('autoFeeder');
        if (feederLvl >= 1) {
          pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.34, 1.0);
        }
        this._addPetLog(
          pet,
          feederLvl >= 1 ? '⛲' : '💧',
          feederLvl >= 1
            ? 'Hat erfrischendes Wasser direkt am Trinkbrunnen geschlabbert.'
            : 'Hat frisches Wasser aus dem Napf geschlabbert.'
        );
        this.emit('stateChanged', { reason: 'waterConsumed' });
      } else if (action.type === 'finishScratch') {
        pet.mind.learn('scratch', 0.78, this.time);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
        this._addPetLog(pet, '🪵', 'Wetzte ausgiebig die Krallen.');
        this._releaseFurniture(pet);
      } else if (action.type === 'finishRub') {
        pet.mind.learn('rub', 0.76, this.time);
        this._addPetLog(pet, '🥰', `Rieb sich zufrieden an ${action.label}.`);
      } else if (action.type === 'finishElevated') {
        pet.mind.learn(action.topic || 'couch', 0.74, this.time);
        if (action.itemId === 'cardboardBox' && Math.random() < 0.45) {
          this._addJournal('📦', `${pet.name} hat sich königlich im Pappkarton eingerichtet.`);
        }
        // Nach kurzer neugieriger Schnupper-Pause auf der Küchenzeile: schelmischer Impuls (manierenabhängig!) Richtung Wasserglas
        if (
          pet.species === 'cat' &&
          this.unlockedRooms.has('kitchen') &&
          isKitchenCounterNode(pet.elevatedSpot) &&
          !this._isOnboardingProtected() &&
          !pet.mischief &&
          !this._hasKnockedGlassAt('kitchen') &&
          (pet.mind.manners ?? 0.5) < 0.85 &&
          this.mischiefProps.length < MISCHIEF_PROP_MAX_TOTAL &&
          this.time >= (this._globalMischiefCooldownUntil || 0) &&
          !this.pets.some(
            (p) =>
              p._activeAction?.type === 'mischiefKnockGlassArrive' ||
              p._climbPlan?.onArrive?.type === 'mischiefKnockGlass'
          )
        ) {
          const baseChance = pet.mind.evaluateMischiefChance('knockGlass');
          const counterChance = clamp(
            baseChance * (pet.elevatedSpot.id === 'kitchen_counter_glass' ? 2.6 : 1.9) +
              (1 - (pet.mind.manners ?? 0.5)) * 0.26,
            0.12,
            0.84
          );
          if (Math.random() < counterChance) {
            if (pet.elevatedSpot.id === 'kitchen_counter_glass') {
              this._performKnockGlass(pet, 'kitchen');
              return;
            }
            const allNodes = this.getAllSurfaceNodes();
            const plan = findClimbPlan(
              pet.elevatedSpot.id,
              'kitchen_counter_glass',
              pet.species,
              allNodes,
              this._elevatedOccupants,
              pet.id,
              { startX: pet.x, startZ: pet.z, startRoom: pet.room }
            );
            if (plan) {
              pet.actionLabel = 'Schleicht schelmisch zum Wasserglas auf der Küchenzeile!';
              pet.reason = 'Hat nach dem Schnuppern auf der Küchenzeile das verlockende Wasserglas entdeckt';
              this._setThought(pet, '😼', 'Hmm… mal schauen, was mit dem Glas passiert…', 3.6);
              this._executeClimbPlan(pet, plan, {
                onArrive: { type: 'mischiefKnockGlass', spotId: 'kitchen' }
              });
              return;
            }
          }
        }
      } else if (action.type === 'finishFurniture') {
        pet.mind.learn(action.topic || 'box', 0.72, this.time);
        if (action.itemId === 'cardboardBox' && Math.random() < 0.45) {
          this._addJournal('📦', `${pet.name} hat sich königlich im Pappkarton eingerichtet.`);
        } else if (action.itemId === 'hamsterWheel' && Math.random() < 0.5) {
          this._addJournal('🎡', `${pet.name} hat einen neuen Sprint-Rekord im Holz-Laufrad aufgestellt!`);
        } else if (action.itemId === 'birdPerch' && Math.random() < 0.5) {
          this._addJournal('🎶', `${pet.name} zwitscherte eine kleine Melodie vom Schaukel-Ast.`);
        }
        if (!this._isOnRaisedSleepFurniture(pet)) {
          this._releaseFurniture(pet);
        }
      } else if (action.type === 'finishSeasonAction') {
        pet._seasonAction = null;
        pet._inCoolShade = false;
        pet.mind.learn(action.topic || 'garden', action.reward ?? 0.74, this.time);
        if (action.furnUid && !this._isOnRaisedSleepFurniture(pet)) {
          this._releaseFurniture(pet);
        }
        if (action.seasonAction === 'autumnLeafPile') {
          this._tryTriggerPawSplinter(pet, 0.018);
        }
      } else if (action.type === 'finishTopic') {
        pet.mind.learn(action.topic, action.reward ?? 0.6, this.time);
      } else if (action.type === 'finishDig') {
        pet._muddyPawsUntil = Math.max(pet._muddyPawsUntil || 0, this.time + 22);
        pet.mind.learn('dig', 0.78, this.time);
        pet.mind.learn('garden', 0.45, this.time);
        const kind =
          pet.mind.hasQuirk('treasureDigger') && Math.random() < 0.35
            ? 'gift'
            : Math.random() < 0.6
              ? 'coin'
              : 'clover';
        const coins = kind === 'gift' ? 14 : kind === 'coin' ? 8 : 6;
        this._spawnTreasureAt(
          'garden',
          action.x + randRange(-0.25, 0.25),
          action.z + randRange(-0.25, 0.25),
          kind,
          coins,
          false
        );
        this._setThought(pet, '🪙', 'Schau mal, ein Schatz!', 4.5);
        this._addPetLog(pet, '🪙', 'Buddelte im Garten einen glitzernden Schatz aus!');
        this._addJournal('🪙', `${pet.name} hat im Garten einen glitzernden Schatz ausgebuddelt!`);
        this._tryTriggerPawSplinter(pet, 0.018);
        if (pet.species === 'dog' && Math.random() < 0.45) {
          this._startShakeOff(pet, 'Schüttelt sich nach dem Buddeln die Gartenkrümel aus dem Fell!');
          return;
        }
      } else if (action.type === 'finishSocial') {
        pet.mind.learn(action.kind === 'cuddle' ? 'cuddle' : 'company', 0.75, this.time);
        pet.socialTarget = null;
      } else if (action.type === 'finishKnead') {
        pet.mind.learn('cushion', 0.78, this.time);
        pet.mind.recent.knead = this.time;
        pet.mind.happiness = clamp(pet.mind.happiness + 0.09, 0.34, 1.0);
        if (pet.mind.energy < 0.44) {
          pet.state = 'sleep';
          pet.stateTimer = randRange(7.5, 11.5);
          pet._sleepZzzAcc = 1.4;
          pet.actionLabel = 'Rollt sich nach dem Treteln zum Schlafen ein';
          pet.reason = 'Hat sich den Platz perfekt weichgeknetet und schlummert ein';
          this._setThought(pet, '💤', 'Perfekt weich... Zzz...', 4.6);
          pet._activeAction = action.spot
            ? { type: 'finishElevated', spotId: action.spot.id, topic: action.spot.topic, label: action.spot.label }
            : action.furnUid
              ? { type: 'finishFurniture', topic: 'cushion', furnUid: action.furnUid }
              : { type: 'finishTopic', topic: 'cushion', reward: 0.75 };
          return;
        }
        if (!action.spot && !this._isOnRaisedSleepFurniture(pet)) {
          this._releaseFurniture(pet);
        }
      } else if (action.type === 'finishTailChase') {
        pet.mind.learn('zoomies', 0.72, this.time);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.34, 1.0);
        pet.jumpY = 0;
        pet._postActivityGroom = true;
      } else if (action.type === 'finishSniffTrail') {
        pet.mind.learn('explore', 0.74, this.time);
        pet.mind.recent.sniff = this.time;
        if (Math.random() < 0.25 && this.time - (pet._lastSniffCoinAt ?? -30) >= 25.0) {
          pet._lastSniffCoinAt = this.time;
          this.coins += 2;
          this.emit('coinGain', { amount: 2, reason: 'Schnüffel-Fund!', x: pet.x, y: pet.y + 0.65, z: pet.z });
          this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.3, z: pet.z, count: 6 });
          this._setThought(pet, '👃', 'Hab was erschnüffelt! (+2 🪙)', 3.6);
          this._addPetLog(pet, '👃', 'Erschnüffelte eine spannende Fährte und fand 2 Pfoten-Taler!');
        } else {
          this._setThought(pet, '👃', 'Spannende Spur verfolgt!', 3.0);
          this._addPetLog(pet, '👃', 'Folgte mit der Nase tief am Boden einer spannenden Fährte.');
        }
      } else if (action.type === 'finishSitWait') {
        pet.mind.learn('company', 0.68, this.time);
        pet.mind.recent.sitWait = this.time;
      } else if (action.type === 'finishGuardWatch') {
        pet.mind.learn('company', 0.72, this.time);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.34, 1.0);
      } else if (action.type === 'finishRetreat') {
        pet.isRetreating = false;
        pet._retreatSpotId = null;
        pet._retreatCooldownUntil = this.time + randRange(20, 32);
        pet.mind.learn('retreat', 0.85, this.time);
        if (pet.room === 'loft') {
          pet.mind.learn('loft', 0.78, this.time);
        }
        if (action.topic && action.topic !== 'retreat') {
          pet.mind.learn(action.topic, 0.72, this.time);
        }
        this._releaseLoftAttraction(pet);
        if (action.furnUid && !action.elevated && !this._isOnRaisedSleepFurniture(pet)) {
          this._releaseFurniture(pet);
        }
        this._addPetLog(pet, '🌿', 'Hat nach der ruhigen Auszeit wieder wunderbar neue Kraft getankt!');
      } else if (action.type === 'finishLoftAttraction') {
        pet.isRetreating = false;
        pet.mind.learn('loft', 0.80, this.time);
        if (action.topic) {
          pet.mind.learn(action.topic, 0.76, this.time);
        }
        this._releaseLoftAttraction(pet);
      } else if (action.type === 'finishSecondFloorAttraction') {
        pet.mind.learn(action.topic || 'explore', 0.82, this.time);
        this._releaseSecondFloorAttraction(pet);
      } else if (action.type === 'finishRoboVacInteract') {
        pet.mind.learn('toy', 0.72, this.time);
        pet.mind.learn('explore', 0.64, this.time);
      } else if (action.type === 'finishPawWarning') {
        // Nach Überreizung (Warn-Tatze) mit hoher Chance direkt einen echten Rückzug aufs Wandregal oder Dachboden-Tipi starten!
        const nearbyNow = this._countNearbyAwakePets(pet, 2.8);
        const retreatEval = pet.mind.evaluateRetreatNeed(nearbyNow, this.hour, this.timeMode, {
          afterPawWarning: true
        });
        if (retreatEval.wantsRetreat && (pet.mind.solitude >= 0.30 || this.unlockedRooms.has('loft') || Math.random() < 0.85)) {
          if (this._startRetreatDecision(pet, retreatEval)) {
            return;
          }
        }
        const petRadius = SPECIES[pet.species]?.size ?? 0.48;
        const stepAngle = pet.yaw + Math.PI + randRange(-0.55, 0.55);
        const retreat = this._clampSafeFloor(
          pet.room,
          pet.x + Math.sin(stepAngle) * 1.25,
          pet.z + Math.cos(stepAngle) * 1.25,
          petRadius,
          0.35
        );
        pet.actionLabel = 'Geht zwei Schritte weg & sammelt sich';
        pet.reason = 'Zieht sich nach der sanften Warn-Tatze würdevoll zum Putzen zurück';
        this._setThought(pet, '✨', 'Jetzt putze ich mich erstmal in Ruhe.', 3.2);
        this._sendPetToDirect(pet, pet.room, retreat.x, retreat.z, 'walk', {
          type: 'afterPawWarningGroom'
        });
        pet.stateTimer = 3.2;
        return;
      } else if (action.type === 'afterThumpHop') {
        const nearbyNow = this._countNearbyAwakePets(pet, 2.8);
        const retreatEval = pet.mind.evaluateRetreatNeed(nearbyNow, this.hour, this.timeMode, {
          afterThump: true
        });
        if (retreatEval.wantsRetreat && pet.mind.solitude >= 0.42 && this._startRetreatDecision(pet, retreatEval)) {
          return;
        }
        const petRadius = SPECIES[pet.species]?.size ?? 0.38;
        const awayDx = pet.x - (action.awayFromX ?? pet.x);
        const awayDz = pet.z - (action.awayFromZ ?? pet.z);
        const awayLen = Math.hypot(awayDx, awayDz) || 1;
        const hopDest = this._clampSafeFloor(
          pet.room,
          pet.x + (awayDx / awayLen) * 1.2,
          pet.z + (awayDz / awayLen) * 1.2,
          petRadius,
          0.35
        );
        pet.actionLabel = 'Hoppelt sicherheitshalber kurz beiseite';
        pet.reason = 'Sucht nach dem Warn-Klopfen ein ruhigeres Plätzchen';
        this._sendPetToDirect(pet, pet.room, hopDest.x, hopDest.z, 'walk', { type: 'idlePause' });
        pet.stateTimer = 2.6;
        return;
      } else if (action.type === 'finishBoundary' && action.returnToSleep) {
        pet.state = 'sleep';
        pet.stateTimer = randRange(5.0, 8.0);
        pet._sleepZzzAcc = 1.4;
        pet.actionLabel = 'Schlummert wieder ruhig weiter';
        pet.reason = 'Hat wieder seine Ruhe gefunden';
        return;
      }
    }

    pet.state = 'idle';
    pet.stateTimer = randRange(6.0, 11.0);
    pet.actionLabel = 'Entspannt sich';
    pet.reason = 'Schaut sich gemütlich um und überlegt den nächsten Schritt';
  }

  _spawnTreasureAt(room, x, z, kind = 'coin', coins = 15, silent = false) {
    const pos = this.clampToRoom(room, x, z, 0.45);
    const floorY = ROOMS[room]?.floorY ?? 0;
    const treasure = {
      id: uid('tr'),
      x: pos.x,
      y: floorY,
      z: pos.z,
      room,
      coins,
      kind,
      bornAt: this.time
    };
    this.treasures.push(treasure);
    if (!silent) {
      this.emit('treasureSpawn', { treasure });
      this.emit('particles', { kind: 'sparkle', x: treasure.x, y: treasure.y + 0.3, z: treasure.z, count: 10 });
      this.emit('stateChanged', { reason: 'treasureSpawn' });
    }
    return treasure;
  }

  _onBondLevelUp(pet, level) {
    const bonusCoins = 5 + level;
    this.coins += bonusCoins;
    this.emit('levelUp', { petId: pet.id, petName: pet.name, level, bonusCoins });
    this.emit('coinGain', {
      amount: bonusCoins,
      reason: `Bindung Lv.${level} mit ${pet.name}`,
      x: pet.x,
      y: pet.y + 0.9,
      z: pet.z
    });
    this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.7, z: pet.z, count: 12 });
    this._addPetLog(pet, '💖', `Bindung erreichte gemeinsam Stufe ${level}!`);
    this._addJournal('💖', `Deine Freundschaft mit ${pet.name} erreichte Level ${level}!`);
    this.checkMusicUnlocks();
  }

  // ---------------------------------------------------------------------------
  // Spieler-Aktionen (inkl. Spieler-Wunsch erfüllen & Katzenklo reinigen!)
  // ---------------------------------------------------------------------------
  // ---------------------------------------------------------------------------
  // Lebendige Unfug-Szenarien, sanfte Ermahnungen & Manieren-Lernen (zentrale KI!)
  // ---------------------------------------------------------------------------
  _countMischiefProps(kind = null) {
    if (!Array.isArray(this.mischiefProps)) return 0;
    if (!kind) return this.mischiefProps.length;
    return this.mischiefProps.filter((p) => p && p.kind === kind).length;
  }

  _trySpawnKibbleMess(pet, bowlKind = 'food') {
    if (!pet) return null;
    if ((this.mischiefProps || []).length >= MISCHIEF_PROP_MAX_TOTAL) return null;
    if (this._countMischiefProps('kibbleMess') >= MISCHIEF_PROP_MAX_KIBBLE) return null;

    const bowlPetsCount = this.pets.filter(
      (p) =>
        p.room === 'kitchen' &&
        (p.state === 'eat' ||
          p.state === 'drink' ||
          p._activeAction?.type === 'finishEatBowl' ||
          p._activeAction?.type === 'finishDrinkBowl')
    ).length;

    const isSwirl = bowlPetsCount >= 2;
    const isFoodie = Boolean(pet.mind?.hasQuirk?.('foodie'));
    if (!isSwirl && !isFoodie) return null;

    let chance = isSwirl ? 0.38 : 0.12;
    if (this.getMachineLevel('autoFeeder') >= 3) {
      chance *= 0.45;
    }
    if (Math.random() >= chance) return null;

    const kind = bowlKind === 'water' ? 'water' : 'food';
    const bowlPos = this.bowlPositions?.[kind] || BOWL_POSITIONS[kind];
    let kx = bowlPos[0] + randRange(-0.55, 0.55);
    let kz = bowlPos[2] + randRange(0.45, 0.92);
    for (let attempt = 0; attempt < 5; attempt++) {
      const cx = bowlPos[0] + randRange(-0.55, 0.55);
      const cz = bowlPos[2] + randRange(0.45, 0.92);
      const tooClose = (this.mischiefProps || []).some(
        (p) => p && p.kind === 'kibbleMess' && distXZ(cx, cz, p.x, p.z) < 0.42
      );
      kx = cx;
      kz = cz;
      if (!tooClose) break;
    }

    const clamped = this.clampToRoom('kitchen', kx, kz, 0.32);
    const prop = {
      id: uid('kibble'),
      kind: 'kibbleMess',
      room: 'kitchen',
      x: Math.round(clamped.x * 100) / 100,
      y: 0,
      z: Math.round(Math.max(-2.35, clamped.z) * 100) / 100,
      rot: Math.round(randRange(-Math.PI, Math.PI) * 100) / 100,
      spotId: kind,
      knocked: true,
      createdAt: this.time
    };
    this.mischiefProps.push(prop);
    this.emit('particles', {
      kind: 'crumbs',
      x: prop.x,
      y: 0.14,
      z: prop.z,
      count: 10
    });
    this._addJournal(
      '🥣',
      isSwirl
        ? 'Hui, rund um die Näpfe ist beim gemeinsamen Schlemmen ganz schön gekrümelt worden!'
        : `Hui, ${pet.name} hat beim stürmischen Schlemmen rund um die Näpfe ganz schön gekrümelt!`
    );
    this.emit('stateChanged', { reason: 'kibbleMess', propId: prop.id, petId: pet.id });
    return prop;
  }

  _trySpawnMudPrints(pet) {
    if (!pet) return null;
    if (this.time > (pet._muddyPawsUntil || 0)) return null;
    if ((this.mischiefProps || []).length >= MISCHIEF_PROP_MAX_TOTAL) return null;
    if (this._countMischiefProps('mudPrints') >= MISCHIEF_PROP_MAX_MUD) return null;

    let mx = randRange(4.1, 5.4);
    let mz = randRange(0.05, 0.85);
    for (let attempt = 0; attempt < 5; attempt++) {
      const cx = randRange(4.1, 5.4);
      const cz = randRange(0.05, 0.85);
      const tooClose = (this.mischiefProps || []).some(
        (p) => p && p.kind === 'mudPrints' && distXZ(cx, cz, p.x, p.z) < 0.45
      );
      mx = cx;
      mz = cz;
      if (!tooClose) break;
    }

    const prop = {
      id: uid('mud'),
      kind: 'mudPrints',
      room: 'kitchen',
      x: Math.round(mx * 100) / 100,
      y: 0,
      z: Math.round(mz * 100) / 100,
      rot: Math.round(randRange(-0.35, 0.35) * 100) / 100,
      spotId: null,
      knocked: true,
      createdAt: this.time
    };
    this.mischiefProps.push(prop);
    pet._muddyPawsUntil = 0;
    this._setThought(pet, '🐾', 'Ups! Nasse Pfotenabdrücke auf den Fliesen!', 4.6);
    this._addJournal('🐾', `${pet.name} hat mit nassen Pfoten niedliche Schlamm-Pfotenabdrücke auf den Küchenfliesen hinterlassen!`);
    this._addPetLog(pet, '🐾', 'Hinterließ nach dem Gartenbesuch kleine Schlamm-Pfotenabdrücke auf den Küchenfliesen.');
    this.emit('particles', { kind: 'dust', x: prop.x, y: 0.08, z: prop.z, count: 6 });
    this.emit('stateChanged', { reason: 'mudPrints', propId: prop.id, petId: pet.id });
    return prop;
  }

  _hasKnockedGlassAt(spotId) {
    return (this.mischiefProps || []).some(
      (p) => p && p.kind === 'glass' && p.spotId === spotId && p.knocked !== false
    );
  }

  _findFreeLawnHoleSpot(petRadius = 0.52) {
    const isClearLawnPoint = (x, z) => {
      // Strikt außerhalb des Buddel-Beets (DIG_BED_CENTER)
      const digDist = Math.hypot(
        (x - DIG_BED_CENTER.x) / (DIG_BED_CENTER.rx + 0.55),
        (z - DIG_BED_CENTER.z) / (DIG_BED_CENTER.rz + 0.55)
      );
      if (digDist < 1.0) return false;
      // Frei von Teich & statischen Hindernissen
      if (getPointStaticClearance('garden', x, z, petRadius) < 0.12) return false;
      // Frei von platzierten Gartenmöbeln
      if (this._getPointFurnitureClearance('garden', x, z, petRadius) < 0.12) return false;
      // Abstand zu bestehenden Rasenlöchern
      for (const prop of this.mischiefProps || []) {
        if (prop.kind === 'lawnHole' && distXZ(x, z, prop.x, prop.z) < 1.1) {
          return false;
        }
      }
      return true;
    };

    for (let attempt = 0; attempt < 18; attempt++) {
      const cx = randRange(9.0, 12.8);
      const cz = randRange(0.0, 1.4);
      if (isClearLawnPoint(cx, cz)) {
        return { x: Math.round(cx * 100) / 100, z: Math.round(cz * 100) / 100 };
      }
    }

    const fallbacks = [
      { x: 11.8, z: 0.7 },
      { x: 10.4, z: 0.4 },
      { x: 12.3, z: 0.9 },
      { x: 9.5, z: 0.5 }
    ];
    for (const fb of fallbacks) {
      if (isClearLawnPoint(fb.x, fb.z)) return fb;
    }
    return null;
  }

  _performKnockGlass(pet, spotId = 'window') {
    if (!pet) return null;
    if ((this.mischiefProps || []).length >= MISCHIEF_PROP_MAX_TOTAL || this._hasKnockedGlassAt(spotId)) {
      pet.state = 'idle';
      pet.stateTimer = 1.2;
      return null;
    }
    const spot = MISCHIEF_GLASS_SPOTS[spotId] || MISCHIEF_GLASS_SPOTS.window;
    const prop = {
      id: uid('glass'),
      kind: 'glass',
      room: spot.room,
      x: spot.x,
      y: spot.y,
      z: spot.z,
      spotId: spot.spotId,
      knocked: true,
      createdAt: this.time
    };
    this.mischiefProps.push(prop);
    this._globalMischiefCooldownUntil = this.time + 28;

    pet.waypoints = [];
    pet._climbPlan = null;
    pet.vx = 0;
    pet.vy = 0;
    pet.vz = 0;
    pet.speed = 0;
    const isKitchenGlass = spot.spotId === 'kitchen';
    pet.yaw = Math.atan2(spot.x - pet.x, spot.z - pet.z);
    pet.state = 'pawTap';
    pet.stateTimer = 2.6;
    pet.squash = 1.08;
    pet.actionLabel = isKitchenGlass
      ? 'Schubst frech das Glas von der Küchenzeile!'
      : 'Stößt frech das Wasserglas um!';
    pet.reason = isKitchenGlass
      ? 'Hat voller Übermut oben auf der Küchenzeile das Wasserglas umgestoßen'
      : `Hat voller Übermut das Wasserglas ${spot.label} umgestoßen`;
    pet.mischief = {
      kind: 'knockGlass',
      label: isKitchenGlass ? 'Hat das Glas auf der Küchenzeile umgestoßen!' : 'Hat das Glas umgestoßen!',
      buttonText: '☝️ Ermahnen!',
      partnerId: null,
      propId: prop.id,
      expiresAt: this.time + 22
    };
    pet._activeAction = { type: 'afterKnockGlass', spotId: spot.spotId };
    this._setThought(
      pet,
      '😼',
      isKitchenGlass ? 'Schubs…! Ups, umgekippt! 🥛' : 'Ups… das Glas ist wohl gefallen! 😼',
      5.5
    );
    this.emit('particles', { kind: 'dust', x: spot.x, y: spot.y + 0.08, z: spot.z, count: 8 });
    this.emit('particles', { kind: 'sparkles', x: spot.x, y: spot.y + 0.12, z: spot.z, count: 6, color: '#8bd3f7' });
    this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', x: pet.x, y: pet.y, z: pet.z });
    this._addJournal('🥛', `${pet.name} hat frech das Wasserglas ${spot.label} umgestoßen!`);
    this._addPetLog(pet, '🥛', `Stieß frech mit der Pfote das Wasserglas ${spot.label} um.`);
    this._syncPetExpression(pet);
    this.emit('mischiefStarted', { petId: pet.id, kind: 'knockGlass', prop, mischief: pet.mischief });
    this.emit('stateChanged', { reason: 'mischief', kind: 'knockGlass', petId: pet.id, propId: prop.id });
    return prop;
  }

  _performLawnHole(pet, hx = null, hz = null) {
    if (!pet) return null;
    if ((this.mischiefProps || []).length >= MISCHIEF_PROP_MAX_TOTAL) {
      pet.state = 'idle';
      pet.stateTimer = 1.2;
      return null;
    }
    const rawX = Number.isFinite(hx) ? hx : pet.x;
    const rawZ = Number.isFinite(hz) ? hz : pet.z;
    const clamped = this._clampSafeFloor('garden', rawX, rawZ, SPECIES.dog.size ?? 0.52, 0.32);
    const prop = {
      id: uid('hole'),
      kind: 'lawnHole',
      room: 'garden',
      x: Math.round(clamped.x * 100) / 100,
      y: 0,
      z: Math.round(clamped.z * 100) / 100,
      spotId: null,
      knocked: true,
      createdAt: this.time
    };
    this.mischiefProps.push(prop);
    this._globalMischiefCooldownUntil = this.time + 28;

    pet.waypoints = [];
    pet.vx = 0;
    pet.vy = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = 'dig';
    pet.stateTimer = 3.2;
    pet._muddyPawsUntil = Math.max(pet._muddyPawsUntil || 0, this.time + 22);
    pet.actionLabel = 'Buddelt übermütig ein Loch in den Rasen!';
    pet.reason = 'Hat übermütig ein kleines Loch in den gepflegten Gartenrasen gebuddelt';
    pet.mischief = {
      kind: 'lawnHole',
      label: 'Hat ein Loch in den Rasen gebuddelt!',
      buttonText: '☝️ Ermahnen!',
      partnerId: null,
      propId: prop.id,
      expiresAt: this.time + 22
    };
    pet._activeAction = { type: 'finishMischiefDig', propId: prop.id };
    this._setThought(pet, '🕳️', 'Wuff! Schau mein Rasen-Loch!', 5.5);
    this.emit('particles', { kind: 'dust', x: prop.x, y: 0.14, z: prop.z, count: 10 });
    this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'play', x: pet.x, y: pet.y, z: pet.z });
    this._addJournal('🕳️', `${pet.name} hat übermütig ein kleines Loch in den Gartenrasen gebuddelt!`);
    this._addPetLog(pet, '🕳️', 'Buddelte übermütig ein kleines Loch mitten in den Rasen.');
    this._syncPetExpression(pet);
    this.emit('mischiefStarted', { petId: pet.id, kind: 'lawnHole', prop, mischief: pet.mischief });
    this.emit('stateChanged', { reason: 'mischief', kind: 'lawnHole', petId: pet.id, propId: prop.id });
    return prop;
  }

  _performAngryBark(pet, lookAt = null) {
    if (!pet) return null;
    this._globalMischiefCooldownUntil = this.time + 28;

    pet.waypoints = [];
    pet.vx = 0;
    pet.vy = 0;
    pet.vz = 0;
    pet.speed = 0;
    if (lookAt) {
      pet.yaw = Math.atan2(lookAt.x - pet.x, lookAt.z - pet.z);
      pet.lookAtPoint = lookAt;
      pet._lookAtUntil = this.time + 7.5;
    }
    pet.state = 'angryBark';
    pet.stateTimer = 7.5;
    pet.jumpY = 0.16;
    pet.actionLabel = 'Bellt Passanten zu frech am Zaun an!';
    pet.reason = 'Bellt übermütig und frech Passanten draußen an';
    pet.mischief = {
      kind: 'angryBark',
      label: 'Bellt Passanten zu frech an!',
      buttonText: '☝️ Aus! Ermahnen',
      partnerId: null,
      propId: null,
      expiresAt: this.time + 16
    };
    this._setThought(pet, '😠', 'WUFF! WUFF! MEIN GARTEN!', 6.0);
    this.emit('petSound', { petId: pet.id, species: 'dog', kind: 'play', x: pet.x, y: pet.y, z: pet.z });
    pet._soundCooldown = 2.4;
    this.emit('particles', { kind: 'dust', x: pet.x, y: pet.y + 0.12, z: pet.z, count: 5 });
    this._addJournal('😠', `${pet.name} bellt Passanten am Zaun ganz schön frech an!`);
    this._addPetLog(pet, '😠', 'Bellte übermütig und frech Passanten draußen an.');
    this._syncPetExpression(pet);
    this.emit('mischiefStarted', { petId: pet.id, kind: 'angryBark', prop: null, mischief: pet.mischief });
    this.emit('stateChanged', { reason: 'mischief', kind: 'angryBark', petId: pet.id });
    return pet.mischief;
  }

  _startPetSquabble(dog, cat) {
    if (!dog || !cat) return false;
    this._globalMischiefCooldownUntil = this.time + 28;

    for (const p of [dog, cat]) {
      p.waypoints = [];
      p._climbPlan = null;
      p._poseGlide = null;
      p._activeAction = null;
      p.socialTarget = null;
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.speed = 0;
      p.jumpY = 0;
    }

    cat.yaw = Math.atan2(dog.x - cat.x, dog.z - cat.z);
    dog.yaw = Math.atan2(cat.x - dog.x, cat.z - dog.z);

    cat.state = 'archBack';
    cat.stateTimer = 7.0;
    cat.actionLabel = 'Faucht frech im kleinen Zank!';
    cat.reason = `Zankt sich kurz mit ${dog.name} – braucht eine liebevolle Schlichtung!`;
    cat.mischief = {
      kind: 'petSquabble',
      label: 'Kleiner Zank mit Mitbewohner!',
      buttonText: '🤝 Schlichten!',
      partnerId: dog.id,
      propId: null,
      expiresAt: this.time + 16
    };
    this._setThought(cat, '🐈', 'Fauch! Zu stürmisch!', 5.5);

    dog.state = 'angryBark';
    dog.stateTimer = 7.0;
    dog.jumpY = 0.14;
    dog.actionLabel = 'Bellt übermütig im kleinen Zank!';
    dog.reason = `Zankt sich kurz mit ${cat.name} – braucht eine liebevolle Schlichtung!`;
    dog.mischief = {
      kind: 'petSquabble',
      label: 'Kleiner Zank mit Mitbewohner!',
      buttonText: '🤝 Schlichten!',
      partnerId: cat.id,
      propId: null,
      expiresAt: this.time + 16
    };
    this._setThought(dog, '🐶', 'Wuff! Spiel doch mit!', 5.5);

    this.emit('petSound', { petId: cat.id, species: 'cat', kind: 'warn', x: cat.x, y: cat.y, z: cat.z });
    this.emit('petSound', { petId: dog.id, species: 'dog', kind: 'play', x: dog.x, y: dog.y, z: dog.z });
    dog._soundCooldown = 2.4;
    this.emit('particles', {
      kind: 'dust',
      x: (cat.x + dog.x) * 0.5,
      y: Math.max(cat.y, dog.y) + 0.25,
      z: (cat.z + dog.z) * 0.5,
      count: 7
    });
    this._addJournal('💢', `Kleiner Zank zwischen ${dog.name} und ${cat.name} – Zeit zum Schlichten!`);
    this.addRelationship(dog.id, cat.id, -3, 'squabble');
    this._addPetLog(cat, '🐈', `Fauchte kurz in einem kleinen Zank mit ${dog.name}.`);
    this._addPetLog(dog, '🐶', `Bellte übermütig in einem kleinen Zank mit ${cat.name}.`);
    this._syncPetExpression(cat);
    this._syncPetExpression(dog);
    this.emit('mischiefStarted', {
      petId: dog.id,
      partnerId: cat.id,
      kind: 'petSquabble',
      prop: null,
      mischief: dog.mischief
    });
    this.emit('stateChanged', { reason: 'mischief', kind: 'petSquabble', petId: dog.id, partnerId: cat.id });
    return true;
  }

  scoldPet(petId) {
    const pet = this.getPetById(petId);
    if (!pet || !pet.mischief) {
      return { ok: false, reason: 'no_mischief' };
    }
    if (this.time > pet.mischief.expiresAt) {
      pet.mischief = null;
      this.emit('stateChanged', { reason: 'mischiefExpired', petId: pet.id });
      return { ok: false, reason: 'no_mischief' };
    }

    const mischief = pet.mischief;
    pet.mischief = null; // Sofort leeren -> 100 % Anti-Spam!
    pet.mind.recordScold(mischief.kind, this.time);

    const applySheepish = (targetPet, isSquabblePartner = false, otherName = '') => {
      targetPet.waypoints = [];
      targetPet._climbPlan = null;
      targetPet._poseGlide = null;
      targetPet.vx = 0;
      targetPet.vy = 0;
      targetPet.vz = 0;
      targetPet.speed = 0;
      targetPet.jumpY = 0;
      targetPet.state = 'sheepish';
      targetPet.stateTimer = 2.8;
      targetPet.earMood = 'flat';
      targetPet.tailMood = 'tucked';
      targetPet.actionLabel = isSquabblePartner
        ? 'Verträgt sich wieder & gelobt Besserung'
        : 'Schämt sich kurz & gelobt Besserung';
      targetPet.reason = isSquabblePartner
        ? `Schließt nach liebevoller Schlichtung wieder Frieden mit ${otherName}`
        : 'Hat die sanfte Ermahnung verstanden und gelobt Besserung';
      targetPet._activeAction = { type: 'afterSheepish' };
      this._setThought(
        targetPet,
        mischief.kind === 'petSquabble' ? '🤝' : '🥺',
        mischief.kind === 'petSquabble'
          ? 'Schon gut… wir vertragen uns wieder! 🤝'
          : 'Tschuldigung… ich bin jetzt brav!',
        4.2
      );
      this._syncPetExpression(targetPet);
      targetPet.earMood = 'flat';
    };

    applySheepish(pet, false);

    let partner = null;
    if (mischief.kind === 'petSquabble' && mischief.partnerId) {
      partner = this.getPetById(mischief.partnerId);
      if (partner) {
        if (partner.mischief && partner.mischief.kind === 'petSquabble') {
          partner.mischief = null;
        }
        partner.mind.recordScold('petSquabble', this.time);
        pet.mind.befriend(partner.id, 0.08);
        partner.mind.befriend(pet.id, 0.08);
        this.addRelationship(pet.id, partner.id, 4, 'reconcile');
        applySheepish(partner, true, pet.name);
        this._addPetLog(partner, '🤝', `Vertrug sich nach sanfter Schlichtung wieder mit ${pet.name}.`);
      }
    }

    const rewardCoins = 4;
    this.coins += rewardCoins;
    this.emit('coinGain', {
      amount: rewardCoins,
      reason: mischief.kind === 'petSquabble' ? 'Frieden gestiftet!' : 'Sanfte Erziehung!',
      x: pet.x,
      y: pet.y + 0.72,
      z: pet.z
    });
    this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 7 });
    this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'happy', x: pet.x, y: pet.y, z: pet.z });

    const mannersLabel = pet.mind.getMannersLabel();
    if (mischief.kind === 'petSquabble' && partner) {
      this._addJournal('🤝', `Du hast liebevoll zwischen ${pet.name} und ${partner.name} geschlichtet! (+${rewardCoins} 🪙)`);
      this._addPetLog(pet, '🤝', `Schloss nach liebevoller Schlichtung wieder Frieden mit ${partner.name}.`);
    } else {
      this._addJournal('☝️', `${pet.name} wurde sanft ermahnt und gelobt Besserung (${mannersLabel}, +${rewardCoins} 🪙).`);
      this._addPetLog(pet, '🥺', `Wurde sanft ermahnt und lernte bessere Manieren (${mannersLabel}).`);
    }

    const payload = {
      petId: pet.id,
      name: pet.name,
      kind: mischief.kind,
      manners: pet.mind.manners,
      mannersLabel,
      coins: rewardCoins,
      partnerId: partner ? partner.id : null
    };
    this.emit('petScolded', payload);
    this.checkAllStickers();
    this.emit('stateChanged', { reason: 'petScolded', petId: pet.id, kind: mischief.kind });
    this.save();
    return { ok: true, ...payload };
  }

  tidyMischiefProp(propId) {
    if (!propId || !Array.isArray(this.mischiefProps)) {
      return { ok: false, reason: 'not_found' };
    }
    const idx = this.mischiefProps.findIndex((p) => p && p.id === propId);
    if (idx === -1) {
      return { ok: false, reason: 'not_found' };
    }

    const [prop] = this.mischiefProps.splice(idx, 1);
    const isKitchenMess = prop.kind === 'kibbleMess' || prop.kind === 'mudPrints';
    const rewardCoins = isKitchenMess ? 3 : 2;
    this.coins += rewardCoins;
    const coinReason =
      prop.kind === 'glass'
        ? 'Glas wieder aufgestellt!'
        : prop.kind === 'kibbleMess'
          ? 'Futterkrümel weggefegt!'
          : prop.kind === 'mudPrints'
            ? 'Pfotenabdrücke gewischt!'
            : 'Rasen geglättet!';
    this.emit('coinGain', {
      amount: rewardCoins,
      reason: coinReason,
      x: prop.x,
      y: (prop.y || 0) + 0.55,
      z: prop.z
    });
    this.emit('particles', {
      kind: 'sparkles',
      x: prop.x,
      y: (prop.y || 0) + 0.22,
      z: prop.z,
      count: isKitchenMess ? 12 : 9
    });

    if (prop.kind === 'glass') {
      this._addJournal('✨', `Das umgestoßene Wasserglas steht wieder ordentlich an seinem Platz! (+${rewardCoins} 🪙)`);
    } else if (prop.kind === 'kibbleMess') {
      this.recordQuestEvent('collect', 1);
      this._addJournal('🧹', `Die verstreuten Futterkrümel rund um die Näpfe sind wieder blitzblank weggefegt! (+${rewardCoins} 🪙)`);
    } else if (prop.kind === 'mudPrints') {
      this.recordQuestEvent('collect', 1);
      this._addJournal('🧽', `Die nassen Schlamm-Pfotenabdrücke auf den Küchenfliesen sind wieder sauber gewischt! (+${rewardCoins} 🪙)`);
    } else {
      this._addJournal('🌿', `Das kleine Rasenloch im Garten wurde wieder sauber geglättet! (+${rewardCoins} 🪙)`);
    }

    if (isKitchenMess) {
      for (const pet of this.pets) {
        if (pet.room === prop.room || pet.room === 'kitchen') {
          pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.14, 0, 1);
          pet.mind.happiness = clamp(pet.mind.happiness + 0.05, 0.16, 1.0);
        }
        if (
          pet.species === 'cat' &&
          pet.room === 'kitchen' &&
          pet.state !== 'sleep' &&
          pet.state !== 'stairs' &&
          pet.state !== 'jump' &&
          pet.state !== 'carried'
        ) {
          this._setThought(pet, '✨', 'Ah, die Küche blitzt wieder!', 4.2);
          this.emit('particles', {
            kind: 'sparkles',
            x: pet.x,
            y: pet.y + 0.48,
            z: pet.z,
            count: 5
          });
        }
      }
    } else {
      for (const pet of this.pets) {
        if (pet.room === prop.room) {
          pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.10, 0, 1);
          pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.16, 1.0);
        }
      }
    }

    const payload = {
      propId: prop.id,
      kind: prop.kind,
      room: prop.room,
      coins: rewardCoins
    };
    this.emit('mischiefPropTidied', payload);
    this.emit('stateChanged', { reason: 'mischiefPropTidied', propId: prop.id, kind: prop.kind });
    this.save();
    return { ok: true, ...payload };
  }

  fulfillPlayerRequest(petId) {
    const pet = this.getPetById(petId);
    if (!pet || !pet.playerRequest) {
      return { ok: false, reason: 'no_active_request' };
    }

    const req = pet.playerRequest;
    const { kind, rewardCoins, label, icon } = req;
    pet.playerRequest = null;
    const nextReqCooldown = randRange(60, 85);
    pet._playerRequestCooldown = nextReqCooldown;
    pet._nextRequestAt = this.time + nextReqCooldown;

    this.coins += rewardCoins;
    pet.mind.happiness = clamp(pet.mind.happiness + 0.22, 0.34, 1.0);
    pet.mind.affection = clamp(pet.mind.affection - 0.26, 0.08, 0.94);
    pet.mind.recordPlayerCare(0.65);
    if (kind === 'play' || kind === 'ball') {
      pet.mind.play = clamp(pet.mind.play - 0.16, 0.08, 1.0);
    } else if (kind === 'brush') {
      pet.mind.hygiene = clamp(pet.mind.hygiene + 0.30, 0.25, 1.0);
    } else if (kind === 'treat') {
      pet.mind.eatBite(0.22);
      if (pet.species === 'hamster') {
        pet.cheekPuff = clamp((pet.cheekPuff || 0) + 0.45, 0, 1);
        pet._cheekPuffHoldUntil = this.time + randRange(12, 20);
      }
    }

    const bondRes = pet.mind.addBond(3.5);
    const topic =
      kind === 'ball'
        ? 'ball'
        : kind === 'play'
          ? 'toy'
          : kind === 'brush'
            ? 'brush'
            : kind === 'treat'
              ? 'treat'
              : 'cuddle';
    pet.mind.learn(topic, 0.88, this.time);

    this.emit('coinGain', {
      amount: rewardCoins,
      reason: `Wunsch erfüllt: ${label}`,
      x: pet.x,
      y: pet.y + 0.85,
      z: pet.z
    });
    this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.65, z: pet.z, count: 8 });
    this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.5, z: pet.z, count: 10 });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: kind === 'pet' ? 'purr' : 'happy',
      mood: 'happy',
      purr: kind === 'pet' && pet.species === 'cat',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });

    const joyTexts = {
      pet: 'Jaa! Danke fürs Kraulen! 💕',
      play: 'Das war super!! 🎀',
      ball: 'Baaall! Noch mal! 🎾',
      treat: 'Mmmh, mein Lieblingsleckerli! 🍤',
      brush: 'So herrlich flauschig! 🪮',
      gift: 'Für meinen Lieblingsmenschen! 🎁'
    };
    this._setThought(pet, icon || '💕', joyTexts[kind] || 'Danke!! 💕', 4.0);

    if (
      pet.state === 'requestPlayer' ||
      (pet.state === 'playBow' && pet._activeAction?.type === 'afterRequestPlayBow')
    ) {
      pet.state = 'idle';
      pet.stateTimer = randRange(9.0, 13.0);
      pet._decideCooldown = Math.max(pet._decideCooldown || 0, pet.stateTimer);
      pet._activeAction = null;
      pet.squash = 1.18;
      pet.jumpY = 0.22;
      pet.actionLabel = 'Strahlt vor Freude!';
      pet.reason = `Freut sich riesig über deine Aufmerksamkeit (${label})`;
    }

    const logText =
      kind === 'gift'
        ? `Überreichte dir stolz ein kleines Geschenk (+${rewardCoins} Taler)!`
        : `Freute sich riesig, als du seinen Wunsch „${label}“ erfüllt hast!`;
    this._addPetLog(pet, icon || '💕', logText);
    this._addJournal(icon || '💕', `${pet.name} strahlte vor Glück: Wunsch „${label}“ erfüllt! (+${rewardCoins} 🪙)`);

    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._syncPetExpression(pet);
    this.emit('stateChanged', { reason: 'playerRequestFulfilled', petId: pet.id, kind, rewardCoins });
    this.save();

    return {
      ok: true,
      kind,
      rewardCoins,
      pet,
      leveledUp: bondRes.leveledUp,
      level: bondRes.level
    };
  }

  fulfillQuickWish(petId) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    const mind = pet.mind;

    // -1. Aktives Versteckspiel: Verstecktes Tier direkt angeklickt → sofort gefunden!
    if (this.activeHideAndSeek && this.activeHideAndSeek.petId === pet.id) {
      const found = this.tryFindHiddenPet(pet.x, pet.y, pet.z, pet.room, pet.id);
      if (found?.ok) {
        return { ...found, ok: true, action: 'hideAndSeekFound', petId: pet.id };
      }
    }

    // 0. Aktiver kleiner Unfug (`pet.mischief`) hat oberste Priorität → 1-Tipp sanft ermahnen!
    if (pet.mischief && this.time <= (pet.mischief.expiresAt ?? Infinity)) {
      const scoldRes = this.scoldPet(pet.id);
      if (scoldRes?.ok) {
        return { ...scoldRes, ok: true, action: 'scold', petId: pet.id };
      }
    }

    // 1. Aktiver schwebender Wunsch (`pet.playerRequest`) hat oberste Priorität
    if (pet.playerRequest) {
      const kind = pet.playerRequest.kind;
      if (kind === 'pet') {
        this.strokePet(pet.id, 1.2, 0.25);
        if (pet.playerRequest) this.fulfillPlayerRequest(pet.id);
        return { ok: true, action: 'pet', wishKind: kind, petId: pet.id };
      }
      if (kind === 'brush') {
        this.brushPet(pet.id, 0.25);
        if (pet.playerRequest) this.fulfillPlayerRequest(pet.id);
        return { ok: true, action: 'brush', wishKind: kind, petId: pet.id };
      }
      if (kind === 'treat') {
        const spot = this.clampToRoom(pet.room, pet.x + Math.sin(pet.yaw) * 0.55, pet.z + Math.cos(pet.yaw) * 0.55, 0.35);
        this.spawnTreatAt(spot.x, ROOMS[pet.room]?.floorY ?? 0, spot.z, pet.room);
        if (pet.playerRequest) this.fulfillPlayerRequest(pet.id);
        return { ok: true, action: 'treat', wishKind: kind, petId: pet.id };
      }
      if (kind === 'ball' || kind === 'play') {
        const roomBounds = ROOMS[pet.room]?.bounds || ROOMS.living.bounds;
        const targetX = clamp(pet.x + (pet.x < (roomBounds.minX + roomBounds.maxX) * 0.5 ? 1.8 : -1.8), roomBounds.minX + 0.8, roomBounds.maxX - 0.8);
        const targetZ = clamp(pet.z + randRange(-0.6, 0.6), roomBounds.minZ + 0.7, roomBounds.maxZ - 0.7);
        const floorY = ROOMS[pet.room]?.floorY ?? 0;
        this.fulfillPlayerRequest(pet.id);
        this.throwBall([pet.x, floorY + 0.45, pet.z], [targetX, floorY, targetZ], pet.room, { byPlayer: true });
        return { ok: true, action: kind, wishKind: kind, petId: pet.id };
      }
      this.fulfillPlayerRequest(pet.id);
      return { ok: true, action: kind || 'gift', wishKind: kind, petId: pet.id };
    }

    // 2. Krank oder Tierarzt-Checkup fällig → Dr. Sonnenschein öffnen
    const cond = mind?.condition || null;
    if (this._isMinorAilment(cond) || cond === 'checkupDue' || (mind && !mind.vaccinated && (mind.immunity ?? 1) < 0.55)) {
      return { ok: true, action: 'openVet', petId: pet.id, condition: cond };
    }

    // 3. Hungrig → Futternapf füllen (oder Leckerli, falls Küche noch nicht offen) & Tier zum Fressen rufen
    if (mind && mind.hunger > 0.60) {
      if (this.unlockedRooms.has('kitchen')) {
        if (this.bowls.food < 0.65) {
          this.refillBowls();
        }
        const slot = this._getBowlRingSlot(pet, 'food');
        this._releaseFurniture(pet);
        pet.actionLabel = 'Flitzt freudig zum Futternapf';
        pet.reason = 'Kommt auf deine liebe Einladung direkt zum Fressen';
        this._setThought(pet, '🍲', 'Juhu, Essen!!', 4.5);
        this._sendPetTo(pet, 'kitchen', slot.x, slot.z, 'run', { type: 'eatBowl', bowlSlotKey: slot.key });
      } else {
        const spot = this.clampToRoom(pet.room, pet.x + 0.5, pet.z + 0.3, 0.35);
        this.spawnTreatAt(spot.x, ROOMS[pet.room]?.floorY ?? 0, spot.z, pet.room);
      }
      return { ok: true, action: 'feed', petId: pet.id };
    }

    // 4. Durstig → Wassernapf füllen & Tier zum Trinken rufen
    if (mind && mind.thirst > 0.60) {
      if (this.unlockedRooms.has('kitchen')) {
        if (this.bowls.water < 0.65) {
          this.refillBowls();
        }
        const slot = this._getBowlRingSlot(pet, 'water');
        this._releaseFurniture(pet);
        pet.actionLabel = 'Flitzt zum frischen Wassernapf';
        pet.reason = 'Kommt auf deine liebe Einladung direkt zum Trinken';
        this._setThought(pet, '💧', 'Frisches Wasser!!', 4.5);
        this._sendPetTo(pet, 'kitchen', slot.x, slot.z, 'run', { type: 'drinkBowl', bowlSlotKey: slot.key });
      } else {
        mind.thirst = clamp(mind.thirst - 0.35, 0.1, 1.0);
        mind.happiness = clamp(mind.happiness + 0.1, 0.16, 1.0);
        this._setThought(pet, '💧', 'Danke fürs frische Wasser!', 4.2);
      }
      return { ok: true, action: 'water', petId: pet.id };
    }

    // 5. Fellpflege niedrig → direkt bürsten
    if (mind && mind.hygiene < 0.35) {
      this.brushPet(pet.id, 0.25);
      return { ok: true, action: 'brush', petId: pet.id };
    }

    // 6. Standard: liebevoll streicheln / kuscheln
    this.strokePet(pet.id, 1.2, 0.25);
    return { ok: true, action: 'pet', petId: pet.id };
  }

  cleanLitter() {
    if (!this.unlockedRooms.has('kitchen')) {
      return { ok: false, reason: 'room_locked' };
    }
    const prevDirt = this.litterDirt;
    if (prevDirt < 0.12) {
      return { ok: true, coins: 0, prevDirt, litterDirt: 0 };
    }
    this.litterDirt = 0;
    const reward = 8;
    this.coins += reward;

    const [lx, ly, lz] = LITTER_POS;
    this.emit('coinGain', {
      amount: reward,
      reason: 'Katzenklo gesäubert',
      x: lx,
      y: ly + 0.6,
      z: lz
    });
    this.emit('particles', {
      kind: 'sparkles',
      x: lx,
      y: ly + 0.35,
      z: lz,
      count: 14,
      color: '#9ee8ff'
    });
    this.recordQuestEvent('collect', 1);
    this._addJournal('✨', `Das Katzenklo in der Küche wurde frisch gereinigt! (+${reward} 🪙)`);

    for (const pet of this.pets) {
      pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.55, 0, 1);
      pet.mind.recordPlayerCare(0.50);
      if (pet.species === 'cat') {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.20, 0.16, 1.0);
        pet.mind.hygiene = clamp(pet.mind.hygiene + 0.14, 0.10, 1.0);
        if (pet.state !== 'sleep' && pet.state !== 'carried') {
          this._setThought(pet, '✨', 'Ahhh, so herrlich frisch! Danke! 💕', 5.2);
          this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 4 });
        }
      } else {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.12, 0.16, 1.0);
      }
    }

    this.emit('stateChanged', { reason: 'cleanLitter', prevDirt, litterDirt: 0 });
    this.save();
    return { ok: true, coins: reward, prevDirt, litterDirt: 0 };
  }

  strokePet(petId, intensity = 1.0, dt = 0.016) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    if (pet.state === 'carried') return { ok: false, reason: 'pet_carried' };

    // Direktes Antippen/Streicheln des versteckten Tieres löst das Versteckspiel jubelnd auf!
    if (this.activeHideAndSeek && this.activeHideAndSeek.petId === pet.id) {
      const found = this.tryFindHiddenPet(pet.x, pet.y, pet.z, pet.room, pet.id);
      if (found?.ok) {
        return { ok: true, pet, state: pet.state, hideAndSeekFound: found };
      }
    }

    const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0.005, 0.25);
    const power = clamp(Number.isFinite(intensity) ? intensity : 1.0, 0.2, 3.0);

    // Schritt 1/5 (Einzugs-Onboarding) sofort beim ersten liebevollen Streicheln/Antippen erfüllen!
    this._advanceOnboardingIfMatches('stroke_pet');

    // Sicherheitsnetz: Falls ein Hund beim Apportieren gestreichelt wird, Ball sauber ablegen!
    if (pet.carryingBall) {
      this._dropCarriedBall(pet, { reward: false, toPlayBow: false });
    }
    if (pet.carryingItem) {
      this._dropCarriedItem(pet, { reward: false });
    }
    if (this.roboVacState?.riderPetId === pet.id) {
      this._dismountRoboVacRider(pet, false);
    }

    // Schlafendes Tier streicheln -> zentrale KI entscheidet über Aufweck-Reaktion!
    if (pet.state === 'sleep') {
      const wake = this.reactToWakeUp(pet, 'touch');
      this._advanceOnboardingIfMatches('stroke_pet');
      return {
        ok: true,
        pet,
        state: pet.state,
        wokeUp: true,
        wakeResult: wake,
        rewarded: false,
        leveledUp: false,
        level: pet.mind.bondLevel
      };
    }

    // Katze zeigt gerade sanfte Warn-Tatze (Überreizung) -> Grenze respektieren!
    if (pet.state === 'pawWarning') {
      this._syncPetExpression(pet);
      return {
        ok: true,
        pet,
        state: pet.state,
        overstimulated: true,
        rewarded: false,
        leveledUp: false,
        level: pet.mind.bondLevel
      };
    }

    // Laufende Aufweck-Reaktion (groggy / liebevolles Strecken / Erschrecken) nicht im nächsten Frame überschreiben!
    if (
      pet.state === 'groggy' ||
      (pet.state === 'stretch' && pet._activeAction?.type === 'wakeToPetted') ||
      (pet.state === 'archBack' && pet._activeAction?.type === 'finishGroggy')
    ) {
      if (pet.state === 'stretch' && pet._activeAction?.type === 'wakeToPetted') {
        pet.mind.addBond(0.6 * safeDt);
      }
      this._syncPetExpression(pet);
      return {
        ok: true,
        pet,
        state: pet.state,
        waking: true,
        rewarded: false,
        leveledUp: false,
        level: pet.mind.bondLevel
      };
    }

    // Kraul-Serie (`_strokeStreak`) verfolgen (innerhalb 1.8s = fortlaufende Serie, sonst Reset)
    if (pet._strokeStreak > 0 && this.time - (pet._lastStrokeAt ?? 0) <= 1.8) {
      pet._strokeStreak += 1;
    } else {
      pet._strokeStreak = 1;
    }
    pet._lastStrokeAt = this.time;

    // KATZEN-ÜBERREIZUNG: Pausenloses Dauerkraulen baut sanft sensorische Überreizung (`solitude`) auf -> `pawWarning`!
    if (pet.species === 'cat') {
      const isCuddleBug = pet.mind.hasQuirk('cuddleBug');
      const warnThreshold = isCuddleBug ? 14 : 9;
      if (pet._strokeStreak >= 4) {
        const overstimStep = (isCuddleBug ? 0.025 : 0.042) + Math.max(0, pet.mind.traits.caution) * 0.008;
        pet.mind.solitude = clamp(pet.mind.solitude + overstimStep, 0, 0.88);
      } else {
        pet.mind.solitude = clamp(pet.mind.solitude - 0.06 * safeDt, 0, 0.88);
      }

      if (pet._strokeStreak >= warnThreshold && pet.mind.solitude > 0.22) {
        pet.waypoints = [];
        pet._climbPlan = null;
        pet._poseGlide = null;
        pet.pettedTimer = 0;
        pet.bellyTimer = 0;
        pet.kickLeg = false;
        pet.state = 'pawWarning';
        pet.stateTimer = 1.6;
        pet.earMood = 'airplane';
        pet.tailMood = 'whip';
        pet.actionLabel = 'Gibt eine sanfte Warn-Tatze (genug gekrault!)';
        pet.reason = 'War kurz vom Dauerkraulen überreizt und möchte einen Moment für sich';
        this._setThought(pet, '😼', 'Reicht jetzt, Mensch!', 3.2);
        pet._strokeStreak = 0;
        pet._recentPawWarningUntil = this.time + 16.0;
        pet._activeAction = { type: 'finishPawWarning' };
        this.emit('petOverstimulated', { petId: pet.id, name: pet.name });
        this._addPetLog(pet, '😼', 'Gab eine sanfte Warn-Tatze – genug gekrault für den Moment!');
        this._syncPetExpression(pet);
        return {
          ok: true,
          pet,
          state: 'pawWarning',
          overstimulated: true,
          rewarded: false,
          leveledUp: false,
          level: pet.mind.bondLevel
        };
      }
    }

    if (pet.state !== 'stairs' && pet.state !== 'jump') {
      pet.isRetreating = false;
      pet.waypoints = [];
      pet._activeAction = null;
      pet._climbPlan = null;
      pet.pettedTimer = 1.8;
    }

    // Gewitter-Trösten: Streichelt der Spieler ein verängstigtes Tier während eines Gewitters, beruhigt es sich sofort (+extra Bindungs-XP!)
    let stormComfortedNow = false;
    if (this.weather === 'storm' && (pet._stormScaredUntil || 0) > this.time) {
      stormComfortedNow = true;
      pet._stormScaredUntil = 0;
      pet._stormComfortedUntil = this.time + 36.0;
      pet.mind.happiness = clamp(pet.mind.happiness + 0.14, 0.16, 1.0);
      pet.mind.solitude = clamp(pet.mind.solitude - 0.12, 0, 0.88);
      const comfortBond = pet.mind.addBond(2.5);
      if (comfortBond.leveledUp) {
        this._onBondLevelUp(pet, comfortBond.level);
      }
      pet.actionLabel = 'Fühlt sich bei dir sicher vor dem Gewitter';
      pet.reason = 'Wurde beim Gewitter liebevoll getröstet und hat keine Angst mehr';
      this._setThought(pet, '💛', 'Bei dir hab ich keine Angst mehr!', 5.0);
      this._addPetLog(pet, '💛', 'Wurde beim Gewitter liebevoll getröstet – die Angst ist sofort verflogen!');
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.58, z: pet.z, count: 8 });
      this.emit('stormComforted', { petId: pet.id, name: pet.name });
    }

    const cuddleBonus = pet.mind.hasQuirk('cuddleBug') ? 1.3 : 1.0;
    pet.mind.happiness = clamp(pet.mind.happiness + 0.24 * power * safeDt * cuddleBonus, 0.16, 1.0);
    pet.mind.affection = clamp(pet.mind.affection - 0.22 * power * safeDt, 0.08, 0.94);
    pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.45 * power * safeDt, 0, 1);
    pet.mind.recordPlayerCare(0.18 * power * safeDt);
    if (pet.species !== 'cat') {
      pet.mind.solitude = clamp(pet.mind.solitude - (pet.species === 'dog' ? 0.15 : 0.10) * safeDt, 0, 0.88);
    }
    // Echtzeit-Schutz: Bindungszuwachs maximal proportional zur tatsächlich verstrichenen Zeit (verhindert Klick-Spam-Levelups!)
    const strokeElapsed = Math.max(0, this.time - (pet._lastBondStrokeAt ?? -1));
    const bondDt = Math.min(safeDt, strokeElapsed > 0 ? Math.min(0.25, strokeElapsed) : (pet._lastBondStrokeAt === undefined ? safeDt : 0));
    if (bondDt > 0) pet._lastBondStrokeAt = this.time;
    const bondRes = bondDt > 0 ? pet.mind.addBond(2.2 * power * bondDt * cuddleBonus) : { leveledUp: false, level: pet.mind.bondLevel };

    const shouldBelly =
      pet.species === 'dog'
        ? (pet._strokeStreak >= 2 || pet.mind.bond >= 5) && pet.mind.happiness >= 0.60
        : (pet.mind.bond >= 18 || (pet.mind.hasQuirk('cuddleBug') && pet.mind.bond >= 10)) &&
          pet.mind.happiness >= 0.74;

    if (pet.state !== 'stairs' && pet.state !== 'jump') {
      if (shouldBelly) {
        const enterBelly = () => {
          pet.state = 'belly';
          pet.bellyTimer = 2.6;
          pet.pettedTimer = Math.max(pet.pettedTimer, 2.2);
          if (pet.species === 'dog') {
            pet.kickLeg = true;
            pet.actionLabel = 'Rollt auf den Rücken & zuckt mit dem Hinterbein!';
            pet.reason = 'Genießt das Bauchkraulen ohne Ende mit wohligem Hinterbein-Kratzreflex';
            this._setThought(pet, '🐶', 'Jaaa! Genau da kraulen!!', 3.0);
          } else {
            pet.kickLeg = false;
            pet.actionLabel = 'Rollt sich auf den Rücken';
            pet.reason = 'Vertraut dir völlig und genießt Bauchkraulen';
            this._setThought(pet, '💛', 'Bauchkraulen!!', 2.8);
          }
          this.unlockMoment('belly_trust');
          this._syncPetExpression(pet);
        };

        if (pet.state === 'belly') {
          pet.bellyTimer = 2.6;
          if (!stormComfortedNow && pet.species === 'dog') {
            pet.kickLeg = true;
            this._setThought(pet, '🐶', 'Jaaa! Genau da kraulen!!', 3.0);
          }
        } else if (!pet._poseGlide) {
          // Anti-Clipping Freiraum-Check (0.85m) VOR dem Auf-den-Rücken-Rollen!
          const isInFloorBox =
            pet.onFurnitureUid &&
            this.getFurnitureByUid(pet.onFurnitureUid)?.itemId === 'cardboardBox';
          if (isInFloorBox) {
            this._clearElevationRef(pet);
            this._releaseFurniture(pet);
            pet.y = ROOMS[pet.room]?.floorY ?? 0;
          }
          const clear = pet.elevatedSpot ? { x: pet.x, z: pet.z, moved: false } : this.findClearSpotForPose(pet, 0.85);
          if (clear.moved) {
            pet.state = 'petted';
            if (pet.species === 'dog') pet.kickLeg = true;
            if (!stormComfortedNow) {
              pet.actionLabel = 'Sucht sich kurz freien Platz zum Rollen';
              pet.reason = 'Gleitet sanft ins Freie, um sich bequem auf den Rücken zu rollen';
              this._setThought(pet, '💛', 'Kurz Platz machen…', 2.4);
            }
            this._startPoseGlide(pet, clear.x, clear.z, 0.25, enterBelly);
          } else {
            enterBelly();
            if (stormComfortedNow) {
              pet.actionLabel = 'Fühlt sich bei dir sicher vor dem Gewitter';
              pet.reason = 'Wurde beim Gewitter liebevoll getröstet und hat keine Angst mehr';
              this._setThought(pet, '💛', 'Bei dir hab ich keine Angst mehr!', 5.0);
            }
          }
        }
      } else if (!pet._poseGlide) {
        pet.state = 'petted';
        pet.kickLeg = pet.species === 'dog' && pet._strokeStreak >= 2;
        if (!stormComfortedNow) {
          pet.actionLabel = pet.species === 'dog' ? 'Hechelt glücklich beim Kraulen' : 'Genießt das Kraulen';
          pet.reason = 'Schmilzt unter deinen sanften Streicheleinheiten dahin';
          this._setThought(
            pet,
            pet.species === 'dog' ? '🐶' : '💕',
            pet.species === 'dog' ? 'Jaaa! Genau da kraulen!!' : pet.species === 'cat' ? 'Schnurrrr...' : 'Oh ja, genau da!',
            2.6
          );
        }
      }
    }

    pet.squash = 0.92 + Math.sin(this.time * 12) * 0.04;
    pet._strokeRewardAcc += power * safeDt;
    if (pet.playerRequest?.kind === 'pet') {
      this.fulfillPlayerRequest(pet.id);
    }
    this._syncPetExpression(pet);

    let rewarded = false;
    if (pet._strokeRewardAcc >= 0.95) {
      pet._strokeRewardAcc = 0;
      pet.mind.learn('cuddle', 0.82, this.time);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.10, 0.16, 1.0);
      pet.mind.recordPlayerCare(0.48);
      this._setThought(
        pet,
        '💕',
        pet.species === 'dog' ? 'Wuff! Ich hab dich so lieb! 💕' : pet.species === 'cat' ? 'Schnurrrr… das tut so gut! 💕' : 'Danke fürs liebe Kraulen! 💕',
        4.6
      );
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 8 });
      this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'purr', purr: true, x: pet.x, y: pet.y, z: pet.z });
      this._addPetLog(pet, '💕', 'Wurde wunderbar gekrault und schnurrte vor Glück.');
      // Cozy Anti-Spam: maximal 1 🪙 alle 10 s (oder 16 s wenn das Tier ohnehin wunschlos glücklich ist)
      const strokeCooldown = pet.mind.happiness >= 0.94 && pet.mind.affection <= 0.18 ? 16.0 : 10.0;
      if (this.time - (pet._lastStrokeCoinAt ?? -20) >= strokeCooldown) {
        pet._lastStrokeCoinAt = this.time;
        rewarded = true;
        const coinGain = 1;
        this.coins += coinGain;
        this.recordQuestEvent('pet', 1);
        this.emit('coinGain', { amount: coinGain, reason: 'Kraul-Freude', x: pet.x, y: pet.y + 0.7, z: pet.z });
      }
      this.emit('stateChanged', { reason: 'strokePet' });
    }

    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._advanceOnboardingIfMatches('stroke_pet');

    return {
      ok: true,
      pet,
      state: pet.state,
      rewarded,
      leveledUp: bondRes.leveledUp,
      level: bondRes.level
    };
  }

  brushPet(petId, dt = 0.016) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    if (pet.state === 'carried') return { ok: false, reason: 'pet_carried' };
    if (pet.carryingBall) {
      this._dropCarriedBall(pet, { reward: false, toPlayBow: false });
    }
    if (pet.carryingItem) {
      this._dropCarriedItem(pet, { reward: false });
    }
    if (this.roboVacState?.riderPetId === pet.id) {
      this._dismountRoboVacRider(pet, false);
    }

    // Schlafendes Tier bürsten -> KI-Aufwecken!
    if (pet.state === 'sleep') {
      const wake = this.reactToWakeUp(pet, 'brush');
      return {
        ok: true,
        pet,
        state: pet.state,
        wokeUp: true,
        wakeResult: wake,
        cleanliness: pet.mind.hygiene,
        hygiene: pet.mind.hygiene,
        rewarded: false,
        leveledUp: false,
        level: pet.mind.bondLevel
      };
    }

    if (
      pet.state === 'groggy' ||
      (pet.state === 'stretch' && pet._activeAction?.type === 'wakeToPetted') ||
      (pet.state === 'archBack' && pet._activeAction?.type === 'finishGroggy')
    ) {
      return {
        ok: true,
        pet,
        state: pet.state,
        waking: true,
        cleanliness: pet.mind.hygiene,
        hygiene: pet.mind.hygiene,
        rewarded: false,
        leveledUp: false,
        level: pet.mind.bondLevel
      };
    }

    const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0.005, 0.25);
    if (pet.state !== 'stairs' && pet.state !== 'jump') {
      pet.waypoints = [];
      pet._activeAction = null;
      pet._climbPlan = null;
      pet.pettedTimer = 1.6;
      pet.state = 'petted';
      pet._wasBrushed = true;
      pet.actionLabel = 'Wird sanft gebürstet';
      pet.reason = 'Genießt die seidige Fellpflege mit der Bürste';
    }
    this._setThought(pet, '✨', 'So schön flauschig!', 2.8);

    const hygieneBefore = pet.mind.hygiene;
    pet.mind.hygiene = clamp(pet.mind.hygiene + 0.52 * safeDt, 0.10, 1.0);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.22 * safeDt, 0.16, 1.0);
    pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.50 * safeDt, 0, 1);
    pet.mind.recordPlayerCare(0.24 * safeDt);
    const brushElapsed = Math.max(0, this.time - (pet._lastBondBrushAt ?? -1));
    const brushBondDt = Math.min(safeDt, brushElapsed > 0 ? Math.min(0.25, brushElapsed) : (pet._lastBondBrushAt === undefined ? safeDt : 0));
    if (brushBondDt > 0) pet._lastBondBrushAt = this.time;
    const bondRes = brushBondDt > 0
      ? pet.mind.addBond(hygieneBefore < 0.97 ? 1.6 * brushBondDt : 0.4 * brushBondDt)
      : { leveledUp: false, level: pet.mind.bondLevel };
    if (pet.playerRequest?.kind === 'brush') {
      this.fulfillPlayerRequest(pet.id);
    }
    this._syncPetExpression(pet);

    pet._brushRewardAcc += safeDt;
    let rewarded = false;
    if (pet._brushRewardAcc >= 0.9) {
      pet._brushRewardAcc = 0;
      pet.mind.learn('brush', 0.72, this.time);
      pet.mind.hygiene = clamp(pet.mind.hygiene + 0.14, 0.10, 1.0);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.10, 0.16, 1.0);
      pet.mind.recordPlayerCare(0.58);
      this._setThought(pet, '✨', 'Danke! Mein Fell glänzt wieder seidig! ✨', 4.8);
      this.emit('particles', { kind: 'sparkle', x: pet.x, y: pet.y + 0.5, z: pet.z, count: 10 });
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.62, z: pet.z, count: 5 });
      this.emit('petSound', { petId: pet.id, species: pet.species, kind: 'happy', x: pet.x, y: pet.y, z: pet.z });
      this._addPetLog(pet, '🪮', 'Wurde seidig glänzend gebürstet.');
      // Wenn das Fell schon blitzsauber ist (>=92%), längerer Cooldown (24s) gegen Bürsten-Farming
      const brushCooldown = hygieneBefore < 0.92 ? 10.0 : 24.0;
      if (this.time - (pet._lastBrushCoinAt ?? -30) >= brushCooldown) {
        pet._lastBrushCoinAt = this.time;
        rewarded = true;
        const coinGain = hygieneBefore < 0.92 ? 2 : 1;
        this.coins += coinGain;
        this.emit('coinGain', { amount: coinGain, reason: 'Fellpflege-Glanz', x: pet.x, y: pet.y + 0.7, z: pet.z });
      }
      this.emit('stateChanged', { reason: 'brushPet' });
    }

    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._advanceOnboardingIfMatches('first_care_or_trick');

    return {
      ok: true,
      pet,
      cleanliness: pet.mind.hygiene,
      hygiene: pet.mind.hygiene,
      rewarded,
      leveledUp: bondRes.leveledUp,
      level: bondRes.level
    };
  }

  refillBowls() {
    if (!this.unlockedRooms.has('kitchen')) {
      return { ok: false, reason: 'room_locked' };
    }
    const prevFood = this.bowls.food;
    const prevWater = this.bowls.water;
    const missingFood = Math.max(0, this.bowls.max - prevFood);
    const missingWater = Math.max(0, this.bowls.max - prevWater);
    const totalMissing = missingFood + missingWater;

    // Anti-Spam: Wenn beide Näpfe bereits voll sind (< 0.08 fehlt), gibt es KEINEN Münz- oder Quest-Bonus!
    if (totalMissing < 0.08) {
      return { ok: true, coins: 0, alreadyFull: true, calledPets: 0 };
    }

    this.bowls.food = this.bowls.max;
    this.bowls.water = this.bowls.max;

    const canReward = this.time - (this._lastBowlRewardAt ?? -30) >= 24.0;
    const reward = !canReward ? 0 : totalMissing >= 0.55 ? 4 : 2;
    if (reward > 0) {
      this._lastBowlRewardAt = this.time;
      this.coins += reward;
    }

    const [fx, fy, fz] = this.bowlPositions.food;
    if (reward > 0) {
      this.emit('coinGain', { amount: reward, reason: 'Näpfe aufgefüllt', x: fx + 0.5, y: fy + 0.6, z: fz });
    }
    this.emit('particles', { kind: 'sparkle', x: fx + 0.5, y: fy + 0.3, z: fz, count: 10 });

    let called = 0;
    for (const pet of this.pets) {
      if (pet.mind.hunger > 0.45 || pet.mind.thirst > 0.45 || (pet.mind.neglectLevel || 0) > 0.15) {
        pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.55, 0, 1);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.18, 0.16, 1.0);
        pet.mind.recordPlayerCare(0.55);
      } else {
        pet.mind.recordPlayerCare(0.25);
      }
      if (
        pet.state === 'carried' ||
        pet.state === 'petted' ||
        pet.state === 'belly' ||
        pet.state === 'stairs' ||
        pet.state === 'jump'
      ) {
        continue;
      }
      if (pet.mind.hunger > 0.36 || pet.mind.thirst > 0.45 || pet.mind.hasQuirk('foodie')) {
        this._releaseFurniture(pet);
        const wantWater = pet.mind.thirst > pet.mind.hunger + 0.15;
        const slot = this._getBowlRingSlot(pet, wantWater ? 'water' : 'food');
        pet.actionLabel = wantWater ? 'Flitzt zum frischen Wassernapf' : 'Flitzt zum frischen Napf';
        pet.reason = 'Hat das Rascheln beim Auffüllen gehört und bedankt sich freudig!';
        this._setThought(pet, wantWater ? '💧' : '🍲', wantWater ? 'Danke! Frisches Wasser!! 💕' : 'Juhu! Danke fürs frische Futter!! 💕', 5.2);
        this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 4 });
        this._sendPetTo(pet, 'kitchen', slot.x, slot.z, 'run', {
          type: wantWater ? 'drinkBowl' : 'eatBowl',
          bowlSlotKey: slot.key
        });
        called++;
      }
    }

    if (reward > 0) {
      this.recordQuestEvent('feed', 1);
      this._addJournal('🍲', `Frisches Futter & Wasser in der Küche serviert! (+${reward} 🪙)`);
    }
    this._advanceOnboardingIfMatches('first_care_or_trick');
    this.emit('stateChanged', { reason: 'refillBowls' });
    this.save();
    return { ok: true, coins: reward, alreadyFull: false, calledPets: called };
  }

  spawnTreatAt(x, y = 0, z = 0, room = null) {
    // Anti-Spam: Maximal 4 ungefressene Leckerlis gleichzeitig im Haus
    const activeTreats = this.treats.filter((t) => !t.eaten);
    if (activeTreats.length >= 4) {
      return { ok: false, reason: 'too_many_treats', count: activeTreats.length };
    }
    const targetRoom = room && this.unlockedRooms.has(room) ? room : this.inferRoomAt(x, y, z);
    const safeRoom = this.unlockedRooms.has(targetRoom) ? targetRoom : 'living';
    const baseClamped = this.clampToRoom(safeRoom, x, z, 0.35);
    const pushed = pushOutOfStaticObstacles(
      safeRoom,
      baseClamped.x,
      baseClamped.z,
      0.30,
      ROOMS[safeRoom]?.bounds,
      { margin: 0.35 }
    );
    const clamped = this.clampToRoom(safeRoom, pushed.x, pushed.z, 0.35);
    const floorY = ROOMS[safeRoom].floorY;

    const treat = {
      id: uid('treat'),
      x: clamped.x,
      y: floorY,
      z: clamped.z,
      room: safeRoom,
      bornAt: this.time,
      eaten: false
    };
    this.treats.push(treat);

    this.emit('particles', { kind: 'crumbs', x: treat.x, y: treat.y + 0.2, z: treat.z, count: 6 });
    for (const pet of this.pets) {
      if (
        pet.playerRequest?.kind === 'treat' &&
        pet.mind.evaluateTreatDesire(this.time).level !== 'full' &&
        (pet.room === safeRoom || distXZ(pet.x, pet.z, treat.x, treat.z) <= 6.5)
      ) {
        this.fulfillPlayerRequest(pet.id);
      }
    }
    this.reactToToy('treat', { x: treat.x, y: treat.y, z: treat.z, room: safeRoom, treatId: treat.id });
    this._advanceOnboardingIfMatches('first_care_or_trick');
    this.emit('stateChanged', { reason: 'spawnTreat' });
    return treat;
  }

  collectTreasure(treasureId) {
    const idx = this.treasures.findIndex((t) => t.id === treasureId);
    if (idx === -1) return { ok: false, reason: 'not_found' };

    const treasure = this.treasures.splice(idx, 1)[0];
    this.coins += treasure.coins;
    let bonusBells = 0;
    if (treasure.kind === 'gift' && Math.random() < 0.18) {
      bonusBells = 1;
      this.bells += 1;
    }

    this.emit('coinGain', {
      amount: treasure.coins,
      bells: bonusBells,
      reason: 'Schatz gefunden!',
      x: treasure.x,
      y: treasure.y + 0.45,
      z: treasure.z
    });
    this.emit('particles', { kind: 'coins', x: treasure.x, y: treasure.y + 0.3, z: treasure.z, count: 12 });
    this.recordQuestEvent('collect', 1);
    this.unlockMoment('garden_treasure');
    this.emit('stateChanged', { reason: 'collectTreasure' });
    this.save();
    return { ok: true, treasure, coins: treasure.coins, bells: bonusBells };
  }

  collectMailbox() {
    if (!this.neighborhood) return { ok: false, reason: 'unavailable' };
    const res = this.neighborhood.collectMail();
    if (!res.ok) return res;

    const coins = clamp(Math.round(res.coins || 4), 3, 6);
    const happinessBonus = typeof res.happinessBonus === 'number' ? res.happinessBonus : 0.08;
    this.coins += coins;

    for (const pet of this.pets) {
      pet.mind.happiness = clamp(pet.mind.happiness + happinessBonus, 0.34, 1.0);
    }

    this._addJournal('💌', `Post von ${res.sender}: „${res.text}“ (+${coins} 🪙)`);
    this.emit('mailCollected', {
      sender: res.sender,
      text: res.text,
      coins,
      happinessBonus,
      pos: [...MAILBOX_POS]
    });
    this.emit('coinGain', {
      amount: coins,
      reason: `Post von ${res.sender}`,
      x: MAILBOX_POS[0],
      y: 1.25,
      z: MAILBOX_POS[2]
    });
    this.emit('particles', { kind: 'hearts', x: MAILBOX_POS[0], y: 1.25, z: MAILBOX_POS[2], count: 8 });
    this.emit('particles', { kind: 'coins', x: MAILBOX_POS[0], y: 1.15, z: MAILBOX_POS[2], count: 10 });
    this.emit('stateChanged', { reason: 'mailCollected' });
    this.save();

    return {
      ok: true,
      sender: res.sender,
      text: res.text,
      coins,
      happinessBonus
    };
  }

  greetNeighborhoodVisitor(visitorId) {
    if (!this.neighborhood) return { ok: false, reason: 'unavailable' };
    const res = this.neighborhood.greetVisitor(visitorId);
    if (!res.ok) return res;

    const v = res.visitor;
    this.emit('particles', { kind: 'hearts', x: v.x, y: 1.25, z: v.z, count: 6 });
    this.emit('particles', { kind: 'sparkles', x: v.x, y: 1.15, z: v.z, count: 5 });

    // Sanfte Neugier eines freien Garten- oder Küchen-Tiers Richtung Zaun wecken (über die zentrale KI!)
    if (this.weather !== 'rain') {
      const freePets = this.pets
        .filter(
          (p) =>
            (p.room === 'garden' || p.room === 'kitchen') &&
            p.state !== 'sleep' &&
            p.state !== 'petted' &&
            p.state !== 'belly' &&
            p.state !== 'stairs' &&
            p.state !== 'jump' &&
            p.state !== 'toilet' &&
            p.state !== 'eat' &&
            p.state !== 'drink' &&
            p.state !== 'groggy' &&
            p.state !== 'requestPlayer' &&
            !p._poseGlide &&
            p.mind.energy >= 0.26
        )
        .sort((a, b) => {
          const scoreA = (a.room === 'garden' ? 2 : 0) + (a.species === 'dog' ? 1 : 0);
          const scoreB = (b.room === 'garden' ? 2 : 0) + (b.species === 'dog' ? 1 : 0);
          return scoreB - scoreA;
        });

      const chosen = freePets[0];
      if (chosen) {
        chosen._neighborhoodReactCooldown = 0;
        chosen._curiousVisitorId = visitorId;
        chosen._curiousVisitorUntil = this.time + 7.0;
        chosen._decideCooldown = 0.05;
        if (
          chosen.state === 'idle' ||
          (chosen.state === 'walk' && (!chosen._activeAction || chosen._activeAction.type === 'idlePause'))
        ) {
          chosen.stateTimer = Math.min(chosen.stateTimer, 0.12);
        }
      }
    }

    this.emit('visitorGreeted', { visitor: v });
    this.emit('stateChanged', { reason: 'visitorGreeted', visitorId });
    return { ok: true, visitor: v };
  }

  interactWithTownAnimal(kind) {
    const canonical =
      kind === 'dogWalker' || kind === 'walkerDog'
        ? 'walkerDog'
        : kind === 'roofBird'
          ? 'roofBird'
          : kind === 'strayCat'
            ? 'strayCat'
            : null;

    if (!canonical || !this.neighborhood) {
      return {
        ok: false,
        kind: String(kind || ''),
        coins: 0,
        message: 'Dieses Stadt-Tierchen ist gerade nicht da.',
        x: 0,
        y: 1,
        z: 6
      };
    }

    const nb = this.neighborhood.getState();
    const stateObj =
      canonical === 'roofBird'
        ? nb.roofBird
        : canonical === 'strayCat'
          ? nb.strayCat
          : nb.dogWalker;

    if (!stateObj || !stateObj.active) {
      return {
        ok: false,
        kind: canonical,
        coins: 0,
        message: 'Das Stadt-Tierchen ist gerade schon weitergezogen!',
        x: 0,
        y: 1,
        z: 6
      };
    }

    const fallbackPos =
      canonical === 'roofBird'
        ? { x: stateObj.x, y: stateObj.y, z: stateObj.z }
        : canonical === 'strayCat'
          ? { x: stateObj.x, y: 0.45, z: stateObj.z }
          : { x: stateObj.dogX ?? stateObj.x, y: 0.55, z: stateObj.dogZ ?? stateObj.z };

    if (!this._townAnimalClickCooldownUntil) {
      this._townAnimalClickCooldownUntil = { roofBird: 0, strayCat: 0, walkerDog: 0 };
    }

    const cdUntil = this._townAnimalClickCooldownUntil[canonical] || 0;
    if (this.time < cdUntil) {
      const remainingSec = Math.max(1, Math.ceil(cdUntil - this.time));
      const cooldownMsgs = {
        roofBird: `🐦 „Tschilp! Der kleine Dach-Vogel putzt kurz sein Gefieder – in ${remainingSec} Sek. wieder bereit!“`,
        strayCat: `🐈 „Schnurr… Nachbars-Katze Minka blinzelt entspannt – in ${remainingSec} Sek. wieder bereit!“`,
        walkerDog: `🐕 „Wuff! Bello schnuppert kurz am Wegesrand – in ${remainingSec} Sek. wieder bereit!“`
      };
      return {
        ok: false,
        onCooldown: true,
        remainingSec,
        kind: canonical,
        coins: 0,
        message: cooldownMsgs[canonical],
        x: fallbackPos.x,
        y: fallbackPos.y,
        z: fallbackPos.z
      };
    }

    this._townAnimalClickCooldownUntil[canonical] = this.time + 60.0;
    const react =
      typeof this.neighborhood.reactToTownAnimalClick === 'function'
        ? this.neighborhood.reactToTownAnimalClick(canonical)
        : null;

    const x = Number.isFinite(react?.x) ? react.x : fallbackPos.x;
    const y = Number.isFinite(react?.y) ? react.y : fallbackPos.y;
    const z = Number.isFinite(react?.z) ? react.z : fallbackPos.z;
    const coins = 2;
    this.coins += coins;

    const meta = {
      roofBird: {
        soundKind: 'birdChirp',
        icon: '🐦',
        reason: 'Dach-Vogel gegrüßt',
        message: '🐦 „Tschilp! Tschilp! Der Dach-Vogel zwitschert dir ein fröhliches Lied!“ (+2 🪙)'
      },
      strayCat: {
        soundKind: 'catMeow',
        icon: '🐈',
        reason: 'Nachbars-Katze Minka gegrüßt',
        message: '🐈 „Miau! Nachbars-Katze Minka schnurrt vergnügt am Vorgarten!“ (+2 🪙)'
      },
      walkerDog: {
        soundKind: 'dogBark',
        icon: '🐕',
        reason: 'Nachbarshund Bello gegrüßt',
        message: '🐕 „Wuff! Wuff! Nachbarshund Bello wedelt fröhlich mit der Rute!“ (+2 🪙)'
      }
    }[canonical];

    this._addJournal(meta.icon, meta.message);
    this.emit('townAnimalSound', { kind: canonical, soundKind: meta.soundKind, x, y, z });
    this.emit('coinGain', {
      amount: coins,
      reason: meta.reason,
      x,
      y: y + 0.45,
      z
    });
    this.emit('particles', { kind: 'hearts', x, y: y + 0.5, z, count: 6 });
    this.emit('particles', { kind: 'coins', x, y: y + 0.4, z, count: 5 });
    this.emit('stateChanged', { reason: 'townAnimalInteracted', kind: canonical, coins });

    // Haustiere dürfen ebenfalls neugierig reagieren (über zentrale KI, falls frei!)
    if (canonical === 'roofBird') {
      this._onRoofBirdChirp({ x, y, z }, { skipSound: true });
    } else if (canonical === 'strayCat') {
      this._onNeighborCatMeow({ x, z }, { skipSound: true });
    } else if (canonical === 'walkerDog') {
      this._onNeighborDogBark({ x, z }, { skipSound: true });
    }

    return {
      ok: true,
      kind: canonical,
      coins,
      message: meta.message,
      x,
      y,
      z
    };
  }

  requestNeighborhoodShopGoodie(shopId) {
    if (!this.neighborhood || typeof this.neighborhood.triggerShopDelivery !== 'function') {
      return { ok: false, reason: 'unavailable', message: 'Die Nachbarschaft ist gerade nicht erreichbar.' };
    }

    const res = this.neighborhood.triggerShopDelivery(shopId);
    if (!res || !res.ok) {
      return {
        ok: false,
        shopId: res?.shopId || shopId,
        onCooldown: Boolean(res?.onCooldown),
        busy: Boolean(res?.busy),
        remainingSec: res?.remainingSec || 0,
        shopName: res?.shopName || '',
        senderName: res?.senderName || '',
        icon: res?.icon || '✨',
        message: res?.message || 'Dieser Laden ist gerade kurz beschäftigt.'
      };
    }

    const isWinter = this.season === 'winter';
    const previewMessages = {
      bakery: 'Bäcker Bruno macht sich mit einer ofenfrischen Überraschung auf den Weg!',
      iceCream: isWinter
        ? 'Eis-Bella macht sich mit warmen Winter-Waffeln & Schneeball-Eis auf den Weg!'
        : 'Eis-Bella macht sich mit einer kühlen Eis-Überraschung auf den Weg!',
      florist: 'Blumen-Liesl macht sich mit einem bunten Blumen-Gruß auf den Weg!'
    };
    const message = previewMessages[res.shopId] || `${res.senderName} macht sich mit einer Überraschung auf den Weg!`;

    this._addJournal(res.icon || '✨', message);
    this.emit('neighborhoodShopDeliveryStarted', {
      shopId: res.shopId,
      characterId: res.characterId,
      senderName: res.senderName,
      shopName: res.shopName,
      icon: res.icon,
      etaSec: res.etaSec,
      message
    });
    this.emit('stateChanged', { reason: 'shopDeliveryStarted', shopId: res.shopId });

    return {
      ok: true,
      shopId: res.shopId,
      characterId: res.characterId,
      senderName: res.senderName,
      shopName: res.shopName,
      icon: res.icon,
      etaSec: res.etaSec,
      message
    };
  }

  _completeShopDelivery(info) {
    if (!info || !info.shopId) return null;
    const shopId = info.shopId;
    const x = Number.isFinite(info.x) ? info.x : 4.5;
    const z = Number.isFinite(info.z) ? info.z : 5.82;

    const specs = {
      bakery: {
        senderName: info.senderName || 'Bäcker Bruno',
        icon: '🥐',
        title: 'Ofenfrischer Keks-Korb!',
        subtitle: 'Bäcker Bruno hat knusprige Tier-Kekse vorbeigebracht!',
        rewardCoins: 8,
        rewardBells: 0,
        treatsToSpawn: 3,
        accent: '#f4a84a',
        petThought: '🥐 Mmmh, ofenfrische Knusper-Kekse!'
      },
      iceCream: {
        senderName: info.senderName || 'Eis-Bella',
        icon: this.season === 'winter' ? '🧇' : '🍨',
        title: this.season === 'winter'
          ? 'Winter-Waffel & Schneeball-Eis!'
          : (this.season === 'autumn'
            ? 'Herbst-Kürbis-Eisbecher!'
            : (this.season === 'spring' ? 'Frühlings-Beeren-Eisbecher!' : 'Sommer-Tier-Eisbecher!')),
        subtitle: this.season === 'winter'
          ? 'Eis-Bella bringt duftende Winter-Waffeln & Schneeball-Eis für alle!'
          : 'Eis-Bella bringt eine kühle Schleck-Überraschung für alle!',
        rewardCoins: 6,
        rewardBells: 0,
        treatsToSpawn: 0,
        accent: '#7cc8f8',
        petThought: this.season === 'winter'
          ? '🧇 Mmmh, warme Waffel & Schneeball-Eis!'
          : '🍨 Ooh, kühles leckeres Tier-Eis!'
      },
      florist: {
        senderName: info.senderName || 'Blumen-Liesl',
        icon: '🌷',
        title: 'Bunter Blüten-Gruß!',
        subtitle: 'Blumen-Liesl hat duftende Wiesenblumen ans Tor gebracht!',
        rewardCoins: 7,
        rewardBells: Math.random() < 0.25 ? 1 : 0,
        treatsToSpawn: 0,
        accent: '#ef86b6',
        petThought: '🌷 Wie herrlich diese Wiesenblumen duften!'
      }
    };

    const goodie = specs[shopId] || specs.bakery;
    const rewardCoins = goodie.rewardCoins;
    const rewardBells = goodie.rewardBells;
    const treatsToSpawn = goodie.treatsToSpawn;

    this.coins += rewardCoins;
    if (rewardBells > 0) {
      this.bells += rewardBells;
    }

    // Liebevolle Auswirkung auf alle Tiere über Bedürfnisse, Gedächtnis & Stimmung (zentrale KI!)
    for (const pet of this.pets) {
      if (!pet || !pet.mind) continue;
      if (shopId === 'bakery') {
        if (pet.mind.hunger > 0.14) {
          pet.mind.hunger = clamp(pet.mind.hunger - 0.22, 0.04, 1.0);
        } else {
          pet.mind.hunger = clamp(pet.mind.hunger - 0.08, 0.04, 1.0);
        }
        pet.mind.happiness = clamp(pet.mind.happiness + 0.15, 0.34, 1.0);
        pet.mind.learn('treat', 0.62, this.time);
        this._addPetLog(pet, '🥐', `Freute sich riesig über die knusprigen Kekse von ${goodie.senderName}!`);
      } else if (shopId === 'iceCream') {
        pet.mind.thirst = clamp(pet.mind.thirst - 0.25, 0.02, 1.0);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.20, 0.34, 1.0);
        pet.mind.learn('treat', 0.64, this.time);
        this._addPetLog(pet, '🍨', `Genoss eine kühle Schleck-Überraschung von ${goodie.senderName}!`);
      } else if (shopId === 'florist') {
        pet.mind.energy = clamp(pet.mind.energy + 0.12, 0.08, 1.0);
        pet.mind.solitude = clamp(pet.mind.solitude - 0.22, 0.0, 1.0);
        pet.mind.happiness = clamp(pet.mind.happiness + 0.15, 0.34, 1.0);
        pet.mind.learn('garden', 0.65, this.time);
        this._addPetLog(pet, '🌷', `Schnupperte entspannt am bunten Blumen-Gruß von ${goodie.senderName}!`);
      }

      if (pet.state !== 'sleep' && pet.state !== 'carried') {
        this._setThought(pet, goodie.icon, goodie.petThought, 4.6);
        pet.lookAtPoint = { x, y: 1.05, z };
        pet._lookAtUntil = this.time + 3.6;
      }
      this._syncPetExpression(pet);
    }

    const rewardSummary = `+${rewardCoins} 🪙${rewardBells > 0 ? `, +${rewardBells} 🔔` : ''}`;
    this._addJournal(goodie.icon, `${goodie.title} ${goodie.subtitle} (${rewardSummary})`);

    const payload = {
      shopId,
      senderName: goodie.senderName,
      icon: goodie.icon,
      title: goodie.title,
      subtitle: goodie.subtitle,
      rewardCoins,
      rewardBells,
      treatsToSpawn,
      x,
      z,
      accent: goodie.accent
    };

    this.emit('coinGain', {
      amount: rewardCoins,
      reason: goodie.title,
      x,
      y: 1.25,
      z
    });
    this.emit('particles', { kind: 'sparkles', x, y: 1.25, z, count: 12 });
    this.emit('particles', { kind: 'hearts', x, y: 1.35, z, count: 8 });
    this.emit('neighborhoodShopGoodie', payload);
    this.emit('stateChanged', {
      reason: 'neighborhoodShopGoodie',
      shopId,
      rewardCoins,
      rewardBells
    });
    this.save();

    return payload;
  }

  toggleTv() {
    this.tvOn = !this.tvOn;
    if (!this.tvOn) {
      for (const pet of this.pets) {
        if (pet.state === 'watchTv') {
          pet.state = 'idle';
          pet.stateTimer = 2.0;
          pet._activeAction = null;
          pet.actionLabel = 'Schaut verdutzt';
          pet.reason = 'Wundert sich, wo die Fische hin sind';
          this._setThought(pet, '📺', 'Nanu, Fische weg?', 3.4);
        }
      }
    } else {
      for (const pet of this.pets) {
        if (
          pet.room === 'living' &&
          pet.state === 'idle' &&
          (pet.mind.hasQuirk('tvWatcher') || pet.species === 'cat')
        ) {
          this._setThought(pet, '🐠', 'Oh, Fische!', 3.2);
          pet._decideCooldown = 0.1;
        }
      }
      this.emit('particles', { kind: 'sparkle', x: -5.4, y: 1.2, z: -2.4, count: 6 });
    }
    this.emit('stateChanged', { reason: 'toggleTv', tvOn: this.tvOn });
    this.save();
    return this.tvOn;
  }

  toggleLoftMusicBox() {
    if (!this.unlockedRooms.has('loft')) {
      return { ok: false, reason: 'loft_locked', active: false };
    }
    this.loftMusicBoxActive = !this.loftMusicBoxActive;
    const attr = LOFT_ATTRACTIONS.loft_musicbox;

    if (this.loftMusicBoxActive) {
      this._loftMusicBoxUntil = this.time + 28.0;
      this.emit('particles', {
        kind: 'note',
        x: attr.targetX ?? attr.x,
        y: 5.05,
        z: attr.targetZ ?? attr.z,
        count: 6
      });
      this._addJournal('🎵', 'Die Dachboden-Spieluhr spielt eine zauberhafte Melodie!');

      // Lockt 1–2 neugierige wache Tiere sanft hoch zum Lauschen (100 % über die KI!)
      const listeners = this.pets
        .filter(
          (p) =>
            (p.room === 'loft' || p.room === 'living' || p.room === 'kitchen') &&
            p.state !== 'sleep' &&
            p.state !== 'petted' &&
            p.state !== 'belly' &&
            p.state !== 'stairs' &&
            p.state !== 'jump' &&
            p.state !== 'toilet' &&
            p.state !== 'eat' &&
            p.state !== 'drink' &&
            p.state !== 'groggy' &&
            p.state !== 'pawWarning' &&
            !p.carryingBall &&
            !p.isRetreating &&
            p.mind.energy >= 0.25
        )
        .sort((a, b) => {
          const sa = (a.room === 'loft' ? 2 : a.room === 'living' ? 1 : 0) + a.mind.traits.curiosity * 0.4;
          const sb = (b.room === 'loft' ? 2 : b.room === 'living' ? 1 : 0) + b.mind.traits.curiosity * 0.4;
          return sb - sa;
        })
        .slice(0, 2);

      listeners.forEach((pet, idx) => {
        const offsetX = idx === 0 ? -0.28 : 0.36;
        this._sendPetToLoftAttraction(pet, attr, { isRetreat: false, offsetX });
        pet.actionLabel = 'Lauscht fasziniert der Spieluhr';
        this._setThought(pet, '🎵', 'Was für eine schöne Melodie oben!', 4.8);
      });

      this.emit('loftMusicBoxChanged', {
        active: true,
        duration: 28,
        x: attr.targetX ?? attr.x,
        y: 4.95,
        z: attr.targetZ ?? attr.z,
        attracted: listeners.map((p) => p.id)
      });
    } else {
      this._loftMusicBoxUntil = 0;
      this.emit('loftMusicBoxChanged', { active: false, duration: 0 });
    }

    this.emit('stateChanged', { reason: 'loftMusicBoxChanged', active: this.loftMusicBoxActive });
    return { ok: true, active: this.loftMusicBoxActive };
  }

  triggerLoftMobile() {
    const attr = this._resolveLoftAttraction('loft_mobile');
    if (!attr) {
      return { ok: false, reason: 'not_placed', attracted: [] };
    }
    const targetRoom = attr.room || 'loft';
    const floorY = attr.floorY ?? (ROOMS[targetRoom]?.floorY ?? 0);
    this.emit('loftMobileSwung', {
      furnUid: attr.furnUid || null,
      room: targetRoom,
      x: attr.targetX ?? attr.x,
      y: floorY + 0.80,
      z: attr.targetZ ?? attr.z,
      byPlayer: true
    });
    this.emit('particles', {
      kind: 'sparkles',
      x: attr.targetX ?? attr.x,
      y: floorY + 0.75,
      z: attr.targetZ ?? attr.z,
      count: 8
    });

    const adjacentRooms = new Set([targetRoom, ...(ROOM_GRAPH[targetRoom] || [])]);
    const players = this.pets
      .filter(
        (p) =>
          (p.species === 'cat' || p.species === 'dog' || p.species === 'bird') &&
          adjacentRooms.has(p.room) &&
          p.state !== 'sleep' &&
          p.state !== 'petted' &&
          p.state !== 'belly' &&
          p.state !== 'stairs' &&
          p.state !== 'jump' &&
          p.state !== 'toilet' &&
          p.state !== 'eat' &&
          p.state !== 'drink' &&
          p.state !== 'groggy' &&
          p.state !== 'pawWarning' &&
          !p.carryingBall &&
          !p.isRetreating &&
          p.mind.energy >= 0.28
      )
      .sort((a, b) => {
        const sa =
          (a.room === targetRoom ? 2.0 : 0.8) +
          (a.species === 'cat' ? 0.5 : 0.2) +
          a.mind.play * 0.6 +
          a.mind.traits.playfulness * 0.2;
        const sb =
          (b.room === targetRoom ? 2.0 : 0.8) +
          (b.species === 'cat' ? 0.5 : 0.2) +
          b.mind.play * 0.6 +
          b.mind.traits.playfulness * 0.2;
        return sb - sa;
      })
      .slice(0, 2);

    players.forEach((pet, idx) => {
      const offsetX = idx === 0 ? 0 : 0.55;
      this._sendPetToLoftAttraction(pet, attr, { isRetreat: false, offsetX });
      pet.actionLabel = 'Spielt begeistert am Feder-Spielbogen';
      this._setThought(pet, '🧶', 'Das schwingende Wollknäuel!', 4.4);
    });

    this.emit('stateChanged', { reason: 'loftMobileSwung' });
    return { ok: true, attracted: players.map((p) => p.id) };
  }

  adoptPet(adoptId) {
    if (this.pets.some((p) => p.id === adoptId)) {
      return { ok: false, reason: 'already_adopted', message: 'Dieses Tier wohnt bereits bei dir!' };
    }
    const def = this.getAvailableAdoptionPool().find((p) => p.id === adoptId);
    if (!def) return { ok: false, reason: 'unknown_pet', message: 'Tier wurde im Tierheim nicht gefunden.' };

    const maxPets = this.getMaxPetsForUnlockedRooms();
    if (this.pets.length >= maxPets) {
      return {
        ok: false,
        reason: 'room_capacity_reached',
        currentPets: this.pets.length,
        maxPets,
        message: 'Schalte erst einen weiteren Raum frei, damit genug Kuschelplatz für ein neues Tier da ist!'
      };
    }

    if (this.coins < def.cost) {
      const missing = Math.max(1, Math.ceil(def.cost - this.coins));
      return {
        ok: false,
        reason: 'insufficient_coins',
        cost: def.cost,
        missing,
        message: `Noch ${missing} Pfoten-Taler bis ${def.name} einziehen kann!`
      };
    }

    this.coins -= def.cost;
    const spawnPos = this.clampToRoom('living', -5.2 + randRange(-1.4, 1.4), 0.3 + randRange(-0.8, 0.9));
    const petDef = { ...def, room: 'living', x: spawnPos.x, z: spawnPos.z, accessory: null, starterBond: 6 };
    const newPet = this._createPetInstance(petDef, null, this.pets.length);
    this._setThought(newPet, '🎉', 'Mein neues Zuhause!', 6.0);
    newPet.actionLabel = 'Erkundet sein neues Heim';
    newPet.reason = 'Ist frisch eingezogen und schnuppert alles neugierig ab';
    this.pets.push(newPet);
    this._initDefaultRelationships();

    for (const p of this.pets) {
      if (p.id !== newPet.id && p.room === 'living' && p.state !== 'sleep') {
        p.socialCooldown = 0;
        p._decideCooldown = 0.2;
      }
    }

    this.recordQuestEvent('adopt', 1);
    this._addJournal('🐾', `Willkommen, ${newPet.name}! Ein neuer Mitbewohner ist eingezogen.`);
    this.emit('petAdopted', { pet: newPet, cost: def.cost });
    this.emit('particles', { kind: 'hearts', x: newPet.x, y: newPet.y + 0.6, z: newPet.z, count: 14 });
    this._ensurePhotoCommission();
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.checkStoryChapters();
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'petAdopted', petId: newPet.id });
    this.save();
    return { ok: true, pet: newPet, cost: def.cost };
  }

  getRoomCapacityInfo(roomId) {
    const roomDef = ROOMS[roomId] || null;
    const max = ROOM_FURNITURE_CAP[roomId] ?? 6;
    const walkableMax = ROOM_WALKABLE_CAP;
    let used = 0;
    let walkableCount = 0;
    for (const f of this.furniture) {
      if (!f || f.room !== roomId) continue;
      if (SHOP_ITEM_MAP.get(f.itemId)?.walkable) {
        walkableCount++;
      } else {
        used++;
      }
    }
    return {
      used,
      max,
      isFull: used >= max,
      walkableCount,
      walkableMax,
      roomName: roomDef?.name || roomId
    };
  }

  getStoredFurnitureCount(itemId) {
    if (!itemId || !this.furnitureStorage) return 0;
    const n = Number(this.furnitureStorage[itemId]);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }

  getTotalStoredFurnitureCount() {
    if (!this.furnitureStorage) return 0;
    let total = 0;
    for (const val of Object.values(this.furnitureStorage)) {
      const n = Number(val);
      if (Number.isFinite(n) && n > 0) total += Math.floor(n);
    }
    return total;
  }

  storeFurniture(furnUid) {
    const idx = this.furniture.findIndex((f) => f.uid === furnUid);
    if (idx === -1) return { ok: false, reason: 'not_found' };

    const furn = this.furniture.splice(idx, 1)[0];
    if (INITIAL_FURNITURE_MAP.has(furn.uid)) {
      if (!this.spawnedStarterUids) this.spawnedStarterUids = new Set();
      this.spawnedStarterUids.add(furn.uid);
    }
    // Belegte Tiere sauber freigeben (auch falls auf elevatedSpot oder Loft-Attraktion des Möbels!)
    this._releasePetsFromFurniture(furn);

    if (!this.furnitureStorage || typeof this.furnitureStorage !== 'object') {
      this.furnitureStorage = {};
    }
    const nextCount = this.getStoredFurnitureCount(furn.itemId) + 1;
    this.furnitureStorage[furn.itemId] = nextCount;
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    const name = item?.name || furn.itemId;

    this._addJournal('📦', `${name} kostenlos ins Möbel-Lager geräumt (${nextCount}x im Lager).`);
    this.emit('furnitureChanged', { action: 'store', furniture: furn, itemId: furn.itemId, count: nextCount });
    this.emit('stateChanged', { reason: 'furnitureStored', itemId: furn.itemId, count: nextCount });
    this.save();
    return { ok: true, itemId: furn.itemId, name, count: nextCount };
  }

  _getFurnitureBoundsForRoom(roomId, itemId = null) {
    const roomDef = ROOMS[roomId] || ROOMS.living;
    const b = roomDef.bounds;
    const item = itemId ? SHOP_ITEM_MAP.get(itemId) : null;
    if (item?.walkable) {
      return {
        minX: b.minX + 0.35,
        maxX: b.maxX - 0.35,
        minZ: b.minZ + 0.35,
        maxZ: b.maxZ - 0.35
      };
    }
    if (itemId === 'bookshelf' || itemId === 'floorLamp') {
      return {
        minX: b.minX - 0.20,
        maxX: b.maxX - 0.30,
        minZ: b.minZ + 0.18,
        maxZ: b.maxZ - 0.30
      };
    }
    if (itemId === 'plushCouch') {
      return {
        minX: b.minX + 0.32,
        maxX: b.maxX - 0.32,
        minZ: b.minZ + 0.18,
        maxZ: b.maxZ - 0.35
      };
    }
    const pad = WALL_FLUSH_FURNITURE_IDS.has(itemId) ? 0.30 : 0.40;
    return {
      minX: b.minX + pad,
      maxX: b.maxX - pad,
      minZ: b.minZ + pad,
      maxZ: b.maxZ - pad
    };
  }

  _clampFurniturePos(roomId, x, z, itemId = null) {
    const roomDef = ROOMS[roomId] || ROOMS.living;
    const fb = this._getFurnitureBoundsForRoom(roomId, itemId);
    let cx = clamp(Number.isFinite(x) ? x : roomDef.center.x, fb.minX, fb.maxX);
    let cz = clamp(Number.isFinite(z) ? z : roomDef.center.z, fb.minZ, fb.maxZ);
    if (roomId === 'garden') {
      const safe = this._avoidPondPoint(cx, cz);
      cx = clamp(safe.x, fb.minX, fb.maxX);
      cz = clamp(safe.z, fb.minZ, fb.maxZ);
    }
    return { x: cx, z: cz };
  }

  _isFurnitureNearWall(roomId, x, z, threshold = 0.85) {
    const b = ROOMS[roomId]?.bounds;
    if (!b) return false;
    return (
      x <= b.minX + threshold ||
      x >= b.maxX - threshold ||
      z <= b.minZ + threshold ||
      z >= b.maxZ - threshold
    );
  }

  isFurnitureSpotClear(room, x, z, itemId = null, ignoreUid = null) {
    if (!room || !ROOMS[room] || !Number.isFinite(x) || !Number.isFinite(z)) {
      return { ok: false, reason: 'invalid_pos' };
    }
    const roomDef = ROOMS[room];
    const item = itemId ? SHOP_ITEM_MAP.get(itemId) : null;
    const isWalkable = Boolean(item?.walkable);
    const itemRadius = FURNITURE_COLLISION_RADII[itemId] ?? item?.radius ?? 0.68;

    // 1. Raumgrenzen einhalten (wandnahe Möbel wie Couch, Bücherregal & Stehlampe dürfen bündig an der Wand stehen!)
    const fb = this._getFurnitureBoundsForRoom(room, itemId);
    if (x < fb.minX - 1e-4 || x > fb.maxX + 1e-4 || z < fb.minZ - 1e-4 || z > fb.maxZ + 1e-4) {
      return { ok: false, reason: 'out_of_bounds' };
    }

    // Garten-Teich für ALLE Möbel (auch Teppiche!) freihalten
    if (room === 'garden' && distXZ(x, z, POND_CENTER.x, POND_CENTER.z) < POND_RADIUS + (isWalkable ? 0.55 : itemRadius + 0.35)) {
      return { ok: false, reason: 'pond_blocked' };
    }

    // Begehbare Teppiche (`walkable: true`): dürfen über Laufwege & Tür-Zugänge liegen,
    // nur nicht direkt auf einem anderen begehbaren Teppich im selben Raum!
    if (isWalkable) {
      for (const other of this.furniture) {
        if (!other || other.room !== room || other.uid === ignoreUid) continue;
        const otherItem = SHOP_ITEM_MAP.get(other.itemId);
        if (!otherItem?.walkable) continue;
        const otherRadius = otherItem.radius ?? 0.9;
        if (distXZ(x, z, other.x, other.z) < (itemRadius + otherRadius) * 0.72) {
          return {
            ok: false,
            reason: 'rug_overlap',
            message: '🧶 Hier liegt schon ein Teppich – lege ihn ein kleines Stück daneben!'
          };
        }
      }
      return { ok: true, reason: null };
    }

    // 2. Solide Möbel: Schutz-Zonen für Treppen-Ein-/Ausstiege & Türdurchgänge
    const zones = {
      living: [
        { minX: -3.25, maxX: -1.15, minZ: -2.65, maxZ: -0.05, reason: 'stairs_blocked' },
        { minX: -1.65, maxX: -0.15, minZ: -0.65, maxZ: 1.05, reason: 'doorway_blocked' }
      ],
      kitchen: [
        { minX: -0.65, maxX: 0.55, minZ: -0.65, maxZ: 1.05, reason: 'doorway_blocked' },
        { minX: 5.25, maxX: 6.45, minZ: -0.60, maxZ: 1.15, reason: 'doorway_blocked' }
      ],
      loft: [
        { minX: -3.95, maxX: -1.25, minZ: -3.15, maxZ: -0.40, reason: 'stairs_blocked' },
        { minX: -1.55, maxX: 0.45, minZ: -3.05, maxZ: -0.25, reason: 'stairs_blocked' }
      ],
      bedroom: [
        { minX: -1.75, maxX: 0.25, minZ: -3.05, maxZ: 0.95, reason: 'stairs_blocked' }
      ],
      atelier: [
        { minX: -0.85, maxX: 0.75, minZ: -3.05, maxZ: 0.95, reason: 'stairs_blocked' }
      ]
    };
    const roomZones = zones[room] || [];
    for (const zBox of roomZones) {
      if (x >= zBox.minX && x <= zBox.maxX && z >= zBox.minZ && z <= zBox.maxZ) {
        return { ok: false, reason: zBox.reason };
      }
    }

    // 3. Türen / Portale (`WORLD_PORTALS`) auf gleicher Etage freihalten
    const floorY = roomDef.floorY ?? 0;
    for (const portal of Object.values(WORLD_PORTALS)) {
      if (!portal || Math.abs((portal.y ?? 0) - floorY) > 1.2) continue;
      if (distXZ(x, z, portal.x, portal.z) < itemRadius + 0.75) {
        return { ok: false, reason: 'doorway_blocked' };
      }
    }

    // 4. Treppen-Zugänge (`STAIR_SPINE`, `STAIR_SPINE_UPPER`) freihalten
    for (const wp of [...STAIR_SPINE, ...STAIR_SPINE_UPPER]) {
      if (wp.room !== room) continue;
      if (distXZ(x, z, wp.x, wp.z) < itemRadius + 0.72) {
        return { ok: false, reason: 'stairs_blocked' };
      }
    }

    // 5. Futter-/Wassernäpfe & Katzenklo in der Küche freihalten
    if (room === 'kitchen') {
      const foodPos = this.bowlPositions?.food || BOWL_POSITIONS.food;
      const waterPos = this.bowlPositions?.water || BOWL_POSITIONS.water;
      const litterPos = this.litterPosition || LITTER_POS;
      if (
        distXZ(x, z, foodPos[0], foodPos[2]) < itemRadius + 0.72 ||
        distXZ(x, z, waterPos[0], waterPos[2]) < itemRadius + 0.72 ||
        distXZ(x, z, litterPos[0], litterPos[2]) < itemRadius + 0.72
      ) {
        return { ok: false, reason: 'bowl_or_litter_blocked' };
      }
    }

    // 6. Statische Haus-Hindernisse (Treppe, Küchenzeile, Himmelbett, Teich, etc.) freihalten
    if (getPointStaticClearance(room, x, z, itemRadius * 0.82, { ignoreStairs: false }) < 0.04) {
      return { ok: false, reason: 'obstacle_blocked' };
    }

    // 7. Mindest-Durchgangslücke zu allen anderen soliden Möbeln im Raum!
    // Wandbündige Eck-/Randmöbel (Couch, Regal, Stehlampe, Pflanze) blockieren keinen Durchgang hinter sich und brauchen dort nur Überlappungsschutz!
    const thisNearWall = this._isFurnitureNearWall(room, x, z, 0.85);
    const thisWallFlush = WALL_FLUSH_FURNITURE_IDS.has(itemId);
    for (const other of this.furniture) {
      if (!other || other.room !== room || other.uid === ignoreUid) continue;
      const otherItem = SHOP_ITEM_MAP.get(other.itemId);
      if (otherItem?.walkable) continue;
      const otherRadius = FURNITURE_COLLISION_RADII[other.itemId] ?? otherItem?.radius ?? 0.68;
      const otherNearWall = this._isFurnitureNearWall(room, other.x, other.z, 0.85);
      const otherWallFlush = WALL_FLUSH_FURNITURE_IDS.has(other.itemId);
      let gap = SOLID_FURNITURE_PASSAGE_GAP;
      if (thisNearWall && otherNearWall && (thisWallFlush || otherWallFlush)) {
        gap = (thisWallFlush && otherWallFlush) ? 0.02 : 0.24;
      } else if (
        (itemId === 'floorLamp' && thisNearWall) ||
        (other.itemId === 'floorLamp' && otherNearWall)
      ) {
        gap = 0.35;
      }
      const minCenterDist = itemRadius + otherRadius + gap;
      if (distXZ(x, z, other.x, other.z) < minCenterDist) {
        return {
          ok: false,
          reason: 'too_close_furniture',
          message: '🐾 Lass mindestens 0,72 m Laufweg zwischen soliden Möbeln, damit alle Tiere durchpassen!'
        };
      }
    }

    return { ok: true, reason: null };
  }

  _nudgeFurnitureOutOfKeepClear(room, x, z, itemId = null, ignoreUid = null) {
    const base = this._clampFurniturePos(room, x, z, itemId);
    if (this.isFurnitureSpotClear(room, base.x, base.z, itemId, ignoreUid).ok) {
      return base;
    }
    // Suche spiralförmig nach dem nächstgelegenen freien Platz im selben Raum
    for (let r = 0.65; r <= 4.6; r += 0.55) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const cand = this._clampFurniturePos(room, base.x + Math.cos(a) * r, base.z + Math.sin(a) * r, itemId);
        if (this.isFurnitureSpotClear(room, cand.x, cand.z, itemId, ignoreUid).ok) {
          return cand;
        }
      }
    }
    const center = ROOMS[room]?.center;
    if (center) {
      const cPos = this._clampFurniturePos(room, center.x, center.z + 0.8, itemId);
      if (this.isFurnitureSpotClear(room, cPos.x, cPos.z, itemId, ignoreUid).ok) return cPos;
    }
    return base;
  }

  placeFurniture(itemId, room, x, z, rot = 0) {
    return this.buyAndPlaceFurniture(itemId, room, x, z, rot);
  }

  buyAndPlaceFurniture(itemId, room, x, z, rot = 0) {
    const item = SHOP_ITEM_MAP.get(itemId);
    if (!item || item.category !== 'furniture') {
      return { ok: false, reason: 'invalid_item' };
    }
    if (!this.unlockedRooms.has(room)) {
      return { ok: false, reason: 'room_locked' };
    }
    const allowedForSecondFloor =
      (room === 'bedroom' || room === 'atelier') &&
      Array.isArray(item.allowedRooms) &&
      item.allowedRooms.includes('loft');
    if (Array.isArray(item.allowedRooms) && !item.allowedRooms.includes(room) && !allowedForSecondFloor) {
      return { ok: false, reason: 'room_not_allowed' };
    }

    // Raum-Kapazität prüfen (begehbare Teppiche zählen NICHT gegen die solide Kapazität, max. 2 pro Raum!)
    const capInfo = this.getRoomCapacityInfo(room);
    if (!item.walkable && capInfo.isFull) {
      return {
        ok: false,
        reason: 'room_full',
        capacity: capInfo,
        message: `🛋️ In ${capInfo.roomName} ist es schon herrlich gemütlich voll (${capInfo.used}/${capInfo.max})! Lagere ein Möbelstück kostenlos 📦 ein oder stelle es in einem anderen Zimmer auf.`
      };
    }
    if (item.walkable && capInfo.walkableCount >= capInfo.walkableMax) {
      return {
        ok: false,
        reason: 'walkable_full',
        capacity: capInfo,
        message: `🧶 In ${capInfo.roomName} liegen bereits ${capInfo.walkableCount}/${capInfo.walkableMax} Teppiche! Lagere einen Teppich kostenlos 📦 ein oder wähle ein anderes Zimmer.`
      };
    }

    const pos = this._clampFurniturePos(room, x, z, itemId);
    const spotCheck = this.isFurnitureSpotClear(room, pos.x, pos.z, itemId);
    if (!spotCheck.ok) {
      return { ok: false, reason: spotCheck.reason, message: spotCheck.message || null };
    }

    const storedCount = this.getStoredFurnitureCount(itemId);
    const fromStorage = storedCount > 0;
    const currency = item.currency === 'bells' ? 'bells' : 'coins';

    if (fromStorage) {
      const nextStored = storedCount - 1;
      if (nextStored <= 0) delete this.furnitureStorage[itemId];
      else this.furnitureStorage[itemId] = nextStored;
    } else {
      if (currency === 'bells' && this.bells < item.price) {
        return { ok: false, reason: 'insufficient_bells' };
      }
      if (currency === 'coins' && this.coins < item.price) {
        return { ok: false, reason: 'insufficient_coins' };
      }
      if (currency === 'bells') this.bells -= item.price;
      else this.coins -= item.price;
    }

    const furn = {
      uid: uid('furn'),
      itemId,
      room,
      x: pos.x,
      z: pos.z,
      rot: Number.isFinite(rot) ? rot : 0,
      occupant: null
    };
    this.furniture.push(furn);

    // Wache Tiere im Raum (und Nachbarraum gleicher Etage) kommen neugierig zum Begutachten!
    this._triggerNewFurnitureApproval(furn);

    this.recordQuestEvent('decorate', 1);
    const storageNote = fromStorage ? ' (kostenlos aus dem Lager 📦)' : '';
    this._addJournal(item.icon, `${item.name} wurde in ${ROOMS[room].name} aufgestellt${storageNote}!`);
    this.emit('furnitureChanged', { action: 'add', furniture: furn, fromStorage });
    this.emit('particles', { kind: 'sparkle', x: furn.x, y: ROOMS[room].floorY + 0.5, z: furn.z, count: 12 });
    this.checkMusicUnlocks();
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'furnitureAdded', fromStorage });
    this.save();
    return {
      ok: true,
      furniture: furn,
      fromStorage,
      cost: fromStorage ? 0 : item.price,
      currency
    };
  }

  _triggerNewFurnitureApproval(furn) {
    if (!furn) return [];
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    if (!item) return [];
    const furnFloorY = ROOMS[furn.room]?.floorY ?? 0;
    const adjacentSameFloor = new Set(
      (ROOM_GRAPH[furn.room] || []).filter(
        (rId) => this.unlockedRooms.has(rId) && Math.abs((ROOMS[rId]?.floorY ?? 0) - furnFloorY) < 0.5
      )
    );

    const busyStates = new Set([
      'sleep',
      'carried',
      'petted',
      'belly',
      'stairs',
      'jump',
      'hiding',
      'pawWarning',
      'trickSit',
      'trickPaw',
      'trickSpin',
      'trickBow',
      'trickJump',
      'trickRoll'
    ]);

    const candidates = this.pets
      .filter((pet) => {
        if (!pet || busyStates.has(pet.state) || this._isRoboVacRider(pet)) return false;
        return pet.room === furn.room || adjacentSameFloor.has(pet.room);
      })
      .sort((a, b) => {
        const aSame = a.room === furn.room ? 0 : 1;
        const bSame = b.room === furn.room ? 0 : 1;
        if (aSame !== bSame) return aSame - bSame;
        const aExp = a.mind.hasQuirk('explorer') ? 1 : 0;
        const bExp = b.mind.hasQuirk('explorer') ? 1 : 0;
        if (aExp !== bExp) return bExp - aExp;
        return distXZ(a.x, a.z, furn.x, furn.z) - distXZ(b.x, b.z, furn.x, furn.z);
      })
      .slice(0, 2);

    for (let i = 0; i < candidates.length; i++) {
      const pet = candidates[i];
      const boldness =
        typeof pet.mind?.traits?.boldness === 'number'
          ? pet.mind.traits.boldness
          : -(pet.mind?.traits?.caution || 0);
      const isShy = boldness < -0.2;
      const petRadius = SPECIES[pet.species]?.size ?? 0.45;
      const baseAngle = Math.atan2(pet.z - furn.z, pet.x - furn.x) + (i === 0 ? 0 : 0.75);
      const standDist = item.walkable ? 0.35 : (item.radius || 0.7) + petRadius * 0.58 + 0.36;
      const ignoreSet = new Set([furn.uid]);
      let targetPos = null;
      let bestMargin = -Infinity;
      for (let step = 0; step < 8; step++) {
        const ang = baseAngle + (step / 8) * Math.PI * 2;
        const cand = this.clampToRoom(
          furn.room,
          furn.x + Math.cos(ang) * standDist,
          furn.z + Math.sin(ang) * standDist,
          0.35
        );
        const margin = this._getPointFurnitureClearance(furn.room, cand.x, cand.z, petRadius, ignoreSet);
        if (margin >= 0.04) {
          targetPos = cand;
          break;
        }
        if (margin > bestMargin) {
          bestMargin = margin;
          targetPos = cand;
        }
      }
      if (!targetPos || bestMargin < 0.04) {
        const rawX = targetPos ? targetPos.x : furn.x + Math.cos(baseAngle) * standDist;
        const rawZ = targetPos ? targetPos.z : furn.z + Math.sin(baseAngle) * standDist;
        targetPos = this._clampSafeFloorWithFurniture(furn.room, rawX, rawZ, petRadius, 0.32, { ignoreFurnUids: ignoreSet });
      }

      pet.yaw = Math.atan2(furn.x - pet.x, furn.z - pet.z);
      pet.actionLabel = isShy
        ? `Nähert sich vorsichtig ${item.name}`
        : `Begutachtet neugierig ${item.name}`;
      pet.reason = `Entdeckt das neu aufgestellte Möbelstück (${item.name})`;
      this._setThought(
        pet,
        isShy ? '👀' : '✨',
        isShy ? 'Erstmal ganz vorsichtig beschnuppern…' : `Oh, neu: ${item.name}!`,
        4.4
      );
      this._sendPetTo(
        pet,
        furn.room,
        targetPos.x,
        targetPos.z,
        isShy ? 'stalk' : 'walk',
        { type: 'approveFurniture', furnUid: furn.uid }
      );
    }
    return candidates;
  }

  _finishFurnitureApproval(pet, furn) {
    if (!pet || !furn) return null;
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    const itemName = item?.name || furn.itemId;
    const favSet = SPECIES_FAVORITE_FURNITURE[pet.species] || new Set();
    const loved = favSet.has(furn.itemId);
    const boldness =
      typeof pet.mind?.traits?.boldness === 'number'
        ? pet.mind.traits.boldness
        : -(pet.mind?.traits?.caution || 0);
    const isShy = boldness < -0.2;

    pet.yaw = Math.atan2(furn.x - pet.x, furn.z - pet.z);

    let message = '';
    let thoughtIcon = '✨';

    if (loved) {
      pet.mind.happiness = clamp(pet.mind.happiness + 0.14, 0.16, 1.0);
      pet.mind.addBond(2.0);
      pet.mind.learn(item?.topic || 'explore', 0.85, this.time);

      if (isShy) {
        thoughtIcon = '👀';
        message =
          pet.species === 'cat' && furn.itemId === 'cardboardBox'
            ? '👀 Erstmal ganz vorsichtig beschnuppern… Oh! Ein Karton!! Meins!!'
            : `👀 Erstmal ganz vorsichtig beschnuppern… Oh, ${itemName} ist ja wunderbar!`;
      } else if (pet.species === 'cat') {
        thoughtIcon = '😻';
        message =
          furn.itemId === 'cardboardBox'
            ? '😻 Ooooh, ein neuer Karton!! Meins!!'
            : furn.itemId === 'scratchTower'
              ? '😻 Ein neuer Kratzbaum! Gleich ganz nach oben!!'
              : `😻 Schnurr! ${itemName} ist perfekt für mich!`;
      } else if (pet.species === 'dog') {
        thoughtIcon = '🐶';
        message = '🐶 Wuff! Mein neues Lieblingsplätzchen!';
      } else if (pet.species === 'rabbit') {
        thoughtIcon = '🐰';
        message =
          furn.itemId === 'pottedPlant' || furn.itemId === 'catPlant'
            ? '🐰 Schnupper, schnupper… Oh, wie herrlich frisch!'
            : '🐰 Hoppla! Wie kuschelig – genau mein Geschmack!';
      } else if (pet.species === 'hamster') {
        thoughtIcon = '🐹';
        message =
          furn.itemId === 'hamsterWheel'
            ? '🐹 Juhu!! Ein Laufrad! Vollgas voraus!'
            : '🐹 Quietsch! Das perfekte neue Versteck!';
      } else if (pet.species === 'bird') {
        thoughtIcon = '🐦';
        message = '🐦 Tschilp! Mein neuer Lieblings-Aussichtsplatz!';
      } else {
        thoughtIcon = '💛';
        message = `💛 Ooooh, ${itemName}!! Genau mein Ding!`;
      }

      this._setThought(pet, thoughtIcon, message, 5.2);
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 6 });
      pet.jumpY = 0.24;
      pet.squash = 1.16;

      // Falls nutzbar & frei, probiert das Tier das geliebte Möbelstück gleich begeistert aus!
      if (!furn.occupant && !item?.walkable && ['cardboardBox', 'scratchTower', 'tunnel', 'hamsterWheel', 'birdPerch', 'pottedPlant'].includes(furn.itemId)) {
        furn.occupant = pet.id;
        pet.onFurnitureUid = furn.uid;
        pet.state = 'playObject';
        pet.stateTimer = randRange(8.5, 13.5);
        pet.actionLabel = `Probiert begeistert ${itemName} aus!`;
        pet.reason = `Liebt das neue Möbelstück (${itemName})`;
        pet._activeAction = {
          type: 'finishFurniture',
          topic: item?.topic || 'explore',
          itemId: furn.itemId,
          furnUid: furn.uid
        };
      } else if (item?.walkable || SLEEP_FURNITURE_IDS.has(furn.itemId)) {
        if (!item?.walkable && !furn.occupant) {
          furn.occupant = pet.id;
          pet.onFurnitureUid = furn.uid;
        }
        pet.state = 'sit';
        pet.stateTimer = randRange(5.5, 8.5);
        pet.actionLabel = `Macht es sich bei ${itemName} gemütlich!`;
        pet.reason = `Genießt das neue Lieblingsplätzchen (${itemName})`;
      } else {
        pet.state = 'idle';
        pet.stateTimer = 3.5;
        pet.actionLabel = `Freut sich riesig über ${itemName}!`;
      }
    } else {
      pet.mind.happiness = clamp(pet.mind.happiness + 0.05, 0.16, 1.0);
      pet.mind.learn('explore', 0.55, this.time);

      if (isShy) {
        thoughtIcon = '👀';
        message = '👀 Erstmal ganz vorsichtig beschnuppern… ah, ganz harmlos!';
      } else if (furn.itemId === 'scratchTower') {
        thoughtIcon = '🤔';
        message = '🤔 Spannend – wohl eher was für die Katzen!';
      } else if (furn.itemId === 'hamsterWheel') {
        thoughtIcon = '🤔';
        message = '🤔 Winziges Rädchen – wohl eher was für Hamster!';
      } else if (furn.itemId === 'birdPerch') {
        thoughtIcon = '🤔';
        message = '🤔 Ziemlich wackelig – wohl eher was für die Vögel!';
      } else {
        thoughtIcon = '🤔';
        message = `🤔 Spannend – mal neugierig ${itemName} beschnuppern!`;
      }

      this._setThought(pet, thoughtIcon, message, 4.6);
      pet.state = 'sniffTrail';
      pet.stateTimer = 3.2;
      pet.actionLabel = `Beschnuppert neugierig ${itemName}`;
      pet.reason = `Begutachtet ${itemName} mit neugierigem Näschen`;
    }

    this._addPetLog(pet, thoughtIcon, `Begutachtete ${itemName}: ${loved ? 'Sofort verliebt!' : 'Neugierig beschnuppert.'}`);
    this._syncPetExpression(pet);

    const payload = {
      petId: pet.id,
      petName: pet.name,
      species: pet.species,
      itemId: furn.itemId,
      itemName,
      loved,
      isShy,
      message
    };
    this.emit('furnitureApproved', payload);
    this.emit('stateChanged', { reason: 'furnitureApproved', petId: pet.id, itemId: furn.itemId, loved });
    return payload;
  }

  moveFurniture(furnUid, room, x, z, rot) {
    const furn = this.getFurnitureByUid(furnUid);
    if (!furn) return { ok: false, reason: 'not_found' };
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    const targetRoom = room || furn.room;

    if (!this.unlockedRooms.has(targetRoom)) {
      return { ok: false, reason: 'room_locked' };
    }
    const allowedMoveSecondFloor =
      (targetRoom === 'bedroom' || targetRoom === 'atelier') &&
      item &&
      Array.isArray(item.allowedRooms) &&
      item.allowedRooms.includes('loft');
    if (item && Array.isArray(item.allowedRooms) && !item.allowedRooms.includes(targetRoom) && !allowedMoveSecondFloor) {
      return { ok: false, reason: 'room_not_allowed' };
    }

    // Beim Raum-Wechsel Kapazität des Zielraums prüfen!
    if (targetRoom !== furn.room) {
      const capInfo = this.getRoomCapacityInfo(targetRoom);
      if (!item?.walkable && capInfo.isFull) {
        return {
          ok: false,
          reason: 'room_full',
          capacity: capInfo,
          message: `🛋️ In ${capInfo.roomName} ist es schon herrlich gemütlich voll (${capInfo.used}/${capInfo.max})! Lagere ein Möbelstück kostenlos 📦 ein oder stelle es in einem anderen Zimmer auf.`
        };
      }
      if (item?.walkable && capInfo.walkableCount >= capInfo.walkableMax) {
        return {
          ok: false,
          reason: 'walkable_full',
          capacity: capInfo,
          message: `🧶 In ${capInfo.roomName} liegen bereits ${capInfo.walkableCount}/${capInfo.walkableMax} Teppiche! Lagere einen Teppich kostenlos 📦 ein oder wähle ein anderes Zimmer.`
        };
      }
    }

    const pos = this._clampFurniturePos(targetRoom, x, z, furn.itemId);
    const spotCheck = this.isFurnitureSpotClear(targetRoom, pos.x, pos.z, furn.itemId, furn.uid);
    if (!spotCheck.ok) {
      return { ok: false, reason: spotCheck.reason, message: spotCheck.message || null };
    }

    this._releasePetsFromFurniture(furn);

    furn.room = targetRoom;
    furn.x = pos.x;
    furn.z = pos.z;
    if (typeof rot === 'number' && Number.isFinite(rot)) {
      furn.rot = rot;
    }

    this.emit('furnitureChanged', { action: 'move', furniture: furn });
    this.emit('stateChanged', { reason: 'furnitureMoved' });
    this.save();
    return { ok: true, furniture: furn };
  }

  removeFurniture(furnUid) {
    const idx = this.furniture.findIndex((f) => f.uid === furnUid);
    if (idx === -1) return { ok: false, reason: 'not_found' };

    const furn = this.furniture.splice(idx, 1)[0];
    if (INITIAL_FURNITURE_MAP.has(furn.uid)) {
      if (!this.spawnedStarterUids) this.spawnedStarterUids = new Set();
      this.spawnedStarterUids.add(furn.uid);
    }
    this._releasePetsFromFurniture(furn);

    const item = SHOP_ITEM_MAP.get(furn.itemId);
    let refunded = 0;
    let currency = 'coins';
    if (item) {
      if (item.currency === 'bells') {
        refunded = Math.max(1, Math.floor(item.price * 0.5));
        this.bells += refunded;
        currency = 'bells';
      } else {
        refunded = Math.max(10, Math.floor(item.price * 0.5));
        this.coins += refunded;
      }
    }

    this.emit('furnitureChanged', { action: 'remove', furniture: furn });
    this.emit('stateChanged', { reason: 'furnitureRemoved' });
    this.save();
    return { ok: true, furniture: furn, refunded, currency };
  }

  buyAccessory(accessoryId) {
    const petAcc = PET_ACCESSORY_MAP.get(accessoryId);
    const shopAcc = SHOP_ITEM_MAP.get(accessoryId);
    const item = petAcc || (shopAcc && shopAcc.category === 'accessory' ? shopAcc : null);
    if (!item) {
      return { ok: false, reason: 'invalid_accessory', message: 'Unbekanntes Accessoire.' };
    }
    if (this.ownedAccessories.has(accessoryId)) {
      return { ok: false, reason: 'already_owned', message: `${item.name} gehört dir schon!` };
    }

    const requiredHouseLevel = Number.isFinite(item.minHouseLevel) ? item.minHouseLevel : 1;
    const currentHouseLevel = this.getHouseProgress().level;
    if (currentHouseLevel < requiredHouseLevel) {
      return {
        ok: false,
        reason: 'house_level_too_low',
        requiredHouseLevel,
        currentHouseLevel,
        message: `Erst ab Hausstufe ${requiredHouseLevel} freischaltbar (aktuell Stufe ${currentHouseLevel})!`
      };
    }

    const currency = item.currency === 'bells' ? 'bells' : 'coins';
    if (currency === 'bells' && this.bells < item.price) {
      return { ok: false, reason: 'insufficient_bells', price: item.price, message: 'Nicht genug goldene Glöckchen!' };
    }
    if (currency === 'coins' && this.coins < item.price) {
      const missing = Math.max(1, Math.ceil(item.price - this.coins));
      return { ok: false, reason: 'insufficient_coins', price: item.price, missing, message: `Noch ${missing} Pfoten-Taler nötig!` };
    }

    if (currency === 'bells') this.bells -= item.price;
    else this.coins -= item.price;

    this.ownedAccessories.add(accessoryId);
    this._addJournal(item.icon || '👑', `Neues Accessoire gekauft: ${item.name}!`);
    this.emit('particles', { kind: 'sparkles', x: -5.5, y: 1.2, z: 0.5, count: 12, color: '#ffe07d' });
    this.emit('accessoryBought', { accessoryId, accessory: item });
    this.emit('stateChanged', { reason: 'accessoryBought', accessoryId });
    this.save();
    return { ok: true, itemId: accessoryId, accessory: item };
  }

  equipAccessory(petId, accessoryId) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    if (!accessoryId) {
      pet.accessory = null;
      this.emit('petAccessoryChanged', { petId: pet.id, accessoryId: null });
      this.emit('stateChanged', { reason: 'accessoryEquipped', petId: pet.id, accessoryId: null });
      this.save();
      return { ok: true, pet, accessory: null, accessoryId: null };
    }

    if (!this.ownedAccessories.has(accessoryId)) {
      return { ok: false, reason: 'not_owned', message: 'Dieses Accessoire musst du erst freischalten!' };
    }

    const item = PET_ACCESSORY_MAP.get(accessoryId) || SHOP_ITEM_MAP.get(accessoryId);
    pet.accessory = accessoryId;
    this._setThought(pet, item?.icon || '✨', 'Steht mir fantastisch!', 4.5);
    this.emit('particles', { kind: 'sparkle', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 10 });
    this.emit('petAccessoryChanged', { petId: pet.id, accessoryId: pet.accessory });
    this.emit('stateChanged', { reason: 'accessoryEquipped', petId: pet.id, accessoryId: pet.accessory });
    this.save();
    return { ok: true, pet, accessory: pet.accessory, accessoryId: pet.accessory };
  }

  buyRoomStyle(styleId) {
    const style = ROOM_STYLE_MAP.get(styleId);
    if (!style) {
      return { ok: false, reason: 'invalid_style', message: 'Unbekannter Zimmer-Stil.' };
    }
    if (!this.ownedRoomStyles) {
      this.ownedRoomStyles = new Set(['classic']);
    }
    if (this.ownedRoomStyles.has(styleId)) {
      return { ok: false, reason: 'already_owned', style, message: `Stil „${style.name}“ gehört dir schon!` };
    }
    const price = Number.isFinite(style.price) ? style.price : 0;
    if (this.coins < price) {
      const missing = Math.max(1, Math.ceil(price - this.coins));
      return {
        ok: false,
        reason: 'insufficient_coins',
        price,
        missing,
        message: `Noch ${missing} Pfoten-Taler für den Stil „${style.name}“ nötig!`
      };
    }

    this.coins -= price;
    this.ownedRoomStyles.add(styleId);
    this._addJournal(style.icon || '🎨', `Neuer Zimmer-Stil freigeschaltet: ${style.name}!`);
    this.emit('roomStyleBought', { styleId, style });
    this.emit('stateChanged', { reason: 'roomStyleBought', styleId });
    this.save();
    return { ok: true, styleId, style };
  }

  applyRoomStyle(roomId, styleId) {
    const room = ROOMS[roomId];
    if (!room) {
      return { ok: false, reason: 'unknown_room', message: 'Unbekannter Raum.' };
    }
    const style = ROOM_STYLE_MAP.get(styleId);
    if (!style) {
      return { ok: false, reason: 'invalid_style', message: 'Unbekannter Zimmer-Stil.' };
    }
    if (!this.ownedRoomStyles) {
      this.ownedRoomStyles = new Set(['classic']);
    }
    if (styleId !== 'classic' && !this.ownedRoomStyles.has(styleId)) {
      return { ok: false, reason: 'not_owned', message: `Kaufe zuerst den Stil „${style.name}“!` };
    }
    if (!this.roomStyles || typeof this.roomStyles !== 'object') {
      this.roomStyles = {};
    }
    this.roomStyles[roomId] = styleId;
    this._addJournal(style.icon || '🎨', `${room.name} erstrahlt jetzt im Stil „${style.name}“!`);
    this.emit('roomStyleChanged', { roomId, styleId, style });
    this.emit('stateChanged', { reason: 'roomStyleChanged', roomId, styleId });
    this.save();
    return { ok: true, roomId, styleId, style };
  }

  getRoomUnlockBlockReason(roomId) {
    const room = ROOMS[roomId];
    if (!room) {
      return { code: 'unknown_room', reason: 'unknown_room', message: 'Unbekannter Raum.' };
    }
    if (this.unlockedRooms.has(roomId)) {
      return { code: 'already_unlocked', reason: 'already_unlocked', message: `${room.name} ist bereits freigeschaltet.` };
    }
    const reqRoomId = room.requiresRoom || room.requiredRoom || null;
    const missingRoom = Boolean(reqRoomId && !this.unlockedRooms.has(reqRoomId));
    const requiredHouseLevel = Number.isFinite(room.minHouseLevel) ? room.minHouseLevel : 1;
    const currentHouseLevel = this.getHouseProgress().level;
    const lowHouseLevel = currentHouseLevel < requiredHouseLevel;

    if (missingRoom && lowHouseLevel) {
      const reqName = ROOMS[reqRoomId]?.name || reqRoomId;
      return {
        code: 'requires_room',
        reason: 'requires_room',
        requiresRoom: reqRoomId,
        requiredHouseLevel,
        currentHouseLevel,
        message: `Schalte zuerst ${reqName} frei & erreiche Hausstufe ${requiredHouseLevel}!`
      };
    }
    if (missingRoom) {
      const reqName = ROOMS[reqRoomId]?.name || reqRoomId;
      return {
        code: 'requires_room',
        reason: 'requires_room',
        requiresRoom: reqRoomId,
        message: `Schalte zuerst ${reqName} frei!`
      };
    }
    if (lowHouseLevel) {
      return {
        code: 'house_level_too_low',
        reason: 'house_level_too_low',
        requiredHouseLevel,
        currentHouseLevel,
        message: `Erreiche zuerst Hausstufe ${requiredHouseLevel} (aktuell Stufe ${currentHouseLevel})!`
      };
    }
    if (this.coins < room.unlockCost) {
      const missing = Math.max(1, Math.ceil(room.unlockCost - this.coins));
      return {
        code: 'insufficient_coins',
        reason: 'insufficient_coins',
        cost: room.unlockCost,
        missing,
        message: `Noch ${missing} Pfoten-Taler bis zu ${room.name}!`
      };
    }
    return null;
  }

  canUnlockRoom(roomId) {
    return this.getRoomUnlockBlockReason(roomId) === null;
  }

  unlockRoom(roomId) {
    const block = this.getRoomUnlockBlockReason(roomId);
    if (block) {
      return { ok: false, ...block };
    }
    const room = ROOMS[roomId];

    this.coins -= room.unlockCost;
    this.unlockedRooms.add(roomId);

    if (roomId === 'kitchen') {
      this.bowls = { food: 0.9, water: 0.9, max: 1.0 };
      this.litterDirt = 0;
      this._ensureInitialFurniture('init-bed-dog');
      this._ensureInitialFurniture('init-herb-table');
      this._ensureCarryItem('carry_sock');
    } else if (roomId === 'garden') {
      this._ensureInitialFurniture('init-garden-liege');
      this._ensureCarryItem('carry_bone');
      if (!this.treasures.some((t) => t.room === 'garden')) {
        this._spawnTreasureAt('garden', 10.65, 2.55, 'clover', 8, true);
      }
    } else if (roomId === 'loft') {
      this._ensureInitialFurniture('init-loft-cushions');
      this._ensureInitialFurniture('init-loft-tent');
      this._ensureInitialFurniture('init-loft-mobile');
      if (!this.furniture.some((f) => f.room === 'loft' && f.itemId === 'plushBed')) {
        const loftBedPos = this._nudgeFurnitureOutOfKeepClear('loft', -3.6, 1.15, 'plushBed');
        this.furniture.push({
          uid: uid('loft-bed'),
          itemId: 'plushBed',
          room: 'loft',
          x: loftBedPos.x,
          z: loftBedPos.z,
          rot: 0.2,
          occupant: null
        });
      }
      // Start-Kratzbaum zieht beim Freischalten des 1. OG automatisch ins Loft um (oder erscheint dort neu, falls noch nicht gespawnt)!
      const initScratch = this.furniture.find((f) => f.uid === 'init-scratch');
      if (initScratch && initScratch.room === 'living') {
        this._releasePetsFromFurniture(initScratch);
        const scratchPos = this._nudgeFurnitureOutOfKeepClear('loft', -6.85, -1.45, 'scratchTower', initScratch.uid);
        initScratch.room = 'loft';
        initScratch.x = scratchPos.x;
        initScratch.z = scratchPos.z;
        initScratch.occupant = null;
        this.emit('furnitureChanged', { action: 'move', furniture: initScratch });
      } else if (!initScratch) {
        this._ensureInitialFurniture('init-scratch', { room: 'loft', x: -6.85, z: -1.45, rot: 0.1 });
      }
    }

    // Neugierige Tiere freuen sich über den neuen Raum – bis zu 2 wache Tiere erkunden ihn direkt!
    let explorers = 0;
    const isUpperFloor = roomId === 'loft' || roomId === 'bedroom' || roomId === 'atelier';
    for (const pet of this.pets) {
      if (pet.mind.hasQuirk('explorer') || pet.mind.traits.curiosity > 0.2 || explorers < 2) {
        this._setThought(pet, room.icon || '✨', `${room.name} ist offen!`, 5.5);
        pet.roomStayTimer = Math.max(pet.roomStayTimer, 30);
        pet._decideCooldown = 0.1;
        if (
          explorers < 2 &&
          pet.state !== 'sleep' &&
          pet.state !== 'stairs' &&
          pet.state !== 'carried'
        ) {
          explorers++;
          const openCenter = ROOM_OPEN_CENTERS[roomId] || room.center;
          const tx = roomId === 'loft' ? (explorers === 1 ? -1.6 : -4.2) : openCenter.x + (explorers === 1 ? -0.5 : 0.6);
          const tz = roomId === 'loft' ? (explorers === 1 ? 0.35 : 0.6) : openCenter.z + (explorers === 1 ? -0.2 : 0.3);
          pet.actionLabel = `Erkundet begeistert ${room.name}!`;
          pet.reason = isUpperFloor
            ? 'Klettert sofort neugierig die Holztreppe hinauf'
            : `Flitzt sofort neugierig hinein in ${room.name}`;
          this._sendPetTo(pet, roomId, tx, tz, 'walk', { type: 'exploreDone', room: roomId });
        }
      }
    }

    const journalSuffix =
      roomId === 'kitchen'
        ? 'Die Futterbar & Näpfe sind bereit!'
        : roomId === 'garden'
          ? 'Draußen warten Sonne, Schmetterlinge & das Buddel-Beet!'
          : 'Die Treppe ist jetzt offen.';
    this._addJournal(room.icon, `${room.name} wurde freigeschaltet! ${journalSuffix}`);
    this.emit('roomUnlocked', { roomId, room, unlockedRooms: [...this.unlockedRooms] });
    this.emit('particles', { kind: 'sparkle', x: room.center.x, y: room.floorY + 1.0, z: room.center.z, count: 16 });
    if (roomId === 'kitchen') {
      this._advanceOnboardingIfMatches('unlock_kitchen');
    } else if (roomId === 'garden') {
      this._advanceOnboardingIfMatches('unlock_garden');
    } else if (roomId === 'loft') {
      this.unlockMoment('loft_pioneer');
    }
    this._ensurePhotoCommission();
    this.checkStoryChapters();
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'roomUnlocked', roomId, unlockedRooms: [...this.unlockedRooms] });
    this.save();
    return { ok: true, roomId, room, unlockedRooms: [...this.unlockedRooms] };
  }

  // ---------------------------------------------------------------------------
  // Tiere am Kragen hochnehmen & sanft absetzen (Pick-Up & Drop)
  // ---------------------------------------------------------------------------
  pickUpPet(petId) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    if (this.carriedPetId === pet.id && pet.state === 'carried') {
      const react = pet.mind.getPickupReaction(pet.species);
      return { ok: true, pet, alreadyCarried: true, reactionText: react.pickupText, reaction: react };
    }

    if (this.carriedPetId && this.carriedPetId !== pet.id) {
      this.dropCarriedPet();
    }

    if (pet.carryingBall) {
      this._dropCarriedBall(pet, { reward: false, toPlayBow: false });
    }
    if (pet.carryingItem) {
      this._dropCarriedItem(pet, { reward: false });
    }

    this._releaseFurniture(pet);
    this._clearElevationRef(pet);
    this._releaseLoftAttraction(pet);
    if (this.roboVacState?.riderPetId === pet.id) {
      this.roboVacState.riderPetId = null;
      this.roboVacState.rideUntil = 0;
    }

    pet.waypoints = [];
    pet.target = null;
    pet._climbPlan = null;
    pet._poseGlide = null;
    pet._jumpData = null;
    pet._activeAction = null;
    pet.socialTarget = null;
    pet.vx = 0;
    pet.vy = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.stairDir = 0;
    pet.jumpY = 0;
    pet.pettedTimer = 0;
    pet.bellyTimer = 0;
    pet.kickLeg = false;
    pet.isRetreating = false;
    pet._stairWaiting = false;
    pet._stairWaitTimer = 0;
    pet._stairLaneOffset = 0;

    pet._lastValidRoom = this.unlockedRooms.has(pet.room) ? pet.room : 'living';
    pet.state = 'carried';
    pet.y = Math.max(pet.y, (ROOMS[pet._lastValidRoom]?.floorY ?? 0) + 0.65);
    this.carriedPetId = pet.id;

    const reaction = pet.mind.getPickupReaction(pet.species);
    pet.actionLabel = 'Wird sanft hochgehoben';
    pet.reason = reaction.pickupText;
    this._setThought(pet, reaction.icon, reaction.pickupText, 4.8);
    this._syncPetExpression(pet);

    this.emit('petPickedUp', {
      pet,
      petId: pet.id,
      reactionText: reaction.pickupText,
      reaction
    });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: reaction.purrs ? 'purr' : reaction.wiggles ? 'warn' : 'happy',
      purr: Boolean(reaction.purrs),
      x: pet.x,
      y: pet.y,
      z: pet.z
    });
    this.emit('stateChanged', { reason: 'petPickedUp', petId: pet.id });
    return { ok: true, pet, reactionText: reaction.pickupText, reaction };
  }

  updateCarriedPetPosition(room, x, y, z) {
    if (!this.carriedPetId) return { ok: false, reason: 'no_carried_pet' };
    const pet = this.getPetById(this.carriedPetId);
    if (!pet) {
      this.carriedPetId = null;
      return { ok: false, reason: 'pet_not_found' };
    }

    let validRoom = pet._lastValidRoom && this.unlockedRooms.has(pet._lastValidRoom) ? pet._lastValidRoom : 'living';
    if (room && this.unlockedRooms.has(room)) {
      validRoom = room;
    } else if (Number.isFinite(x) && Number.isFinite(y)) {
      const inferred = this.inferRoomAt(x, y, Number.isFinite(z) ? z : pet.z);
      if (inferred && this.unlockedRooms.has(inferred)) {
        validRoom = inferred;
      }
    }

    const roomCfg = ROOMS[validRoom] || ROOMS.living;
    const clampedXZ = this.clampToRoom(
      validRoom,
      Number.isFinite(x) ? x : pet.x,
      Number.isFinite(z) ? z : pet.z,
      0.24
    );
    const minHoverY = roomCfg.floorY + 0.55;
    const maxHoverY = roomCfg.floorY + 2.85;
    const targetY = Number.isFinite(y) ? clamp(y, minHoverY, maxHoverY) : roomCfg.floorY + 0.95;

    pet.room = validRoom;
    pet._lastValidRoom = validRoom;
    pet.x = lerp(pet.x, clampedXZ.x, 0.65);
    pet.z = lerp(pet.z, clampedXZ.z, 0.65);
    pet.y = lerp(pet.y, targetY, 0.65);
    pet._baseY = roomCfg.floorY;

    return { ok: true, pet, room: pet.room, x: pet.x, y: pet.y, z: pet.z };
  }

  dropCarriedPet(room = null, x = null, z = null, dropMeta = null) {
    if (!this.carriedPetId) return { ok: false, reason: 'no_carried_pet' };
    const pet = this.getPetById(this.carriedPetId);
    this.carriedPetId = null;
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    const meta = dropMeta && typeof dropMeta === 'object' ? dropMeta : null;
    const reaction = pet.mind.getPickupReaction(pet.species);
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;

    // 1. Absetzen direkt auf Saugroboter „Brummi“!
    if (meta?.isRoboVac && this.roboVacState?.active) {
      const rv = this.roboVacState;
      if (pet.species === 'cat') {
        if (rv.riderPetId && rv.riderPetId !== pet.id) {
          const prevRider = this.getPetById(rv.riderPetId);
          if (prevRider) this._dismountRoboVacRider(prevRider, false);
        }
        this._clearElevationRef(pet);
        this._releaseFurniture(pet);
        this._mountCatOnRoboVac(pet);
        pet.roomStayTimer = 0;
        pet.squash = 0.88;
        pet._decideCooldown = 2.0;
        pet.mind.happiness = clamp(pet.mind.happiness + 0.08, 0.16, 1.0);
        pet.mind.addBond(0.6);
        pet.actionLabel = 'Fährt direkt auf dem Brummi-Taxi mit!';
        pet.reason = 'Wurde direkt auf Saugroboter Brummi abgesetzt und genießt die Fahrt';
        this._setThought(pet, '🚕', 'Direkt aufs Brummi-Taxi!', 5.0);
        this._addPetLog(pet, '🚕', 'Wurde direkt aufs Brummi-Taxi gesetzt und schnurrte los!');
        this._syncPetExpression(pet);

        const toast = '🚕 Direkt aufs Brummi-Taxi!';
        this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.4, z: pet.z, count: 7 });
        this.emit('petDropped', {
          pet,
          petId: pet.id,
          room: pet.room,
          x: pet.x,
          y: pet.y,
          z: pet.z,
          onRoboVac: true,
          toast,
          reactionText: toast,
          reaction,
          dropMeta: meta
        });
        this.emit('stateChanged', { reason: 'petDropped', petId: pet.id, room: pet.room, onRoboVac: true });
        this.save();
        return {
          ok: true,
          pet,
          room: pet.room,
          x: pet.x,
          y: pet.y,
          z: pet.z,
          onRoboVac: true,
          toast,
          reactionText: toast,
          reaction
        };
      }

      // Andere Tierarten: sanft direkt neben Brummi absetzen mit neugieriger Reaktion!
      const sideRoom = this.unlockedRooms.has(rv.room) ? rv.room : 'kitchen';
      const sideX = rv.x + Math.cos((rv.yaw || 0) + 0.6) * 0.78;
      const sideZ = rv.z + Math.sin((rv.yaw || 0) + 0.6) * 0.78;
      const safeBeside = this._clampSafeFloor(sideRoom, sideX, sideZ, petRadius, 0.28);
      const landY = getFloorHeightAt(sideRoom, safeBeside.x, safeBeside.z, null);
      pet.room = sideRoom;
      pet._lastValidRoom = sideRoom;
      pet.x = safeBeside.x;
      pet.z = safeBeside.z;
      pet.y = landY;
      pet._baseY = ROOMS[sideRoom]?.floorY ?? 0;
      pet.yaw = Math.atan2(rv.x - pet.x, rv.z - pet.z);
      pet.roomStayTimer = 0;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.jumpY = 0;
      pet.squash = 0.88;
      pet.state = 'sit';
      pet.stateTimer = randRange(4.2, 6.2);
      pet._decideCooldown = 3.6;
      pet.actionLabel = 'Bestaunt neugierig Saugroboter Brummi';
      pet.reason = 'Wurde neben dem brummenden Saugroboter abgesetzt und schaut fasziniert zu';
      this._setThought(pet, '👀', 'Was brummt denn da?', 4.8);
      this._addPetLog(pet, '👀', 'Wurde neben Saugroboter Brummi abgesetzt und schaute ganz fasziniert zu.');
      this._syncPetExpression(pet);

      const toast = '👀 Was brummt denn da?';
      this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.35, z: pet.z, count: 6 });
      this.emit('petDropped', {
        pet,
        petId: pet.id,
        room: sideRoom,
        x: pet.x,
        y: pet.y,
        z: pet.z,
        nearRoboVac: true,
        toast,
        reactionText: toast,
        reaction,
        dropMeta: meta
      });
      this.emit('stateChanged', { reason: 'petDropped', petId: pet.id, room: sideRoom });
      this.save();
      return {
        ok: true,
        pet,
        room: sideRoom,
        x: pet.x,
        y: pet.y,
        z: pet.z,
        nearRoboVac: true,
        toast,
        reactionText: toast,
        reaction
      };
    }

    const candidateRoom = meta?.room || room;
    const validRoom =
      candidateRoom && this.unlockedRooms.has(candidateRoom)
        ? candidateRoom
        : this.unlockedRooms.has(pet.room)
          ? pet.room
          : pet._lastValidRoom && this.unlockedRooms.has(pet._lastValidRoom)
            ? pet._lastValidRoom
            : 'living';

    const roomFloorY = ROOMS[validRoom]?.floorY ?? 0;

    // 2. Absetzen direkt auf EIN MÖBELSTÜCK ODER EINE ERHÖHTE OBERFLÄCHE (Kratzbaum, Sofa, Regal, Bett, Karton, Fensterbank, Küchenzeile, Kräutertisch...)
    const placedHerbTable = this.furniture.find((f) => f && f.itemId === 'herbTable' && f.room === validRoom) || null;
    const isKitchenHerbDrop =
      (pet.species === 'cat' || pet.species === 'bird') &&
      Boolean(placedHerbTable) &&
      (meta?.spotId === 'kitchen_herb_table' ||
        meta?.kind === 'herbTable' ||
        meta?.kind === 'kitchen_herb_table' ||
        (Number.isFinite(x) && Number.isFinite(z) && Math.hypot(x - placedHerbTable.x, z - placedHerbTable.z) <= 0.58));
    const isKitchenCounterDrop =
      !isKitchenHerbDrop &&
      validRoom === 'kitchen' &&
      pet.species === 'cat' &&
      (meta?.spotId === 'kitchenCounter' ||
        meta?.kind === 'kitchenCounter' ||
        String(meta?.spotId || '').startsWith('kitchen_counter_') ||
        (Number.isFinite(x) && Number.isFinite(z) && x >= -0.75 && x <= 5.95 && z <= -2.42));
    const isExplicitFloorDrop = Boolean(
      meta && meta.kind === 'floor' && !meta.furnitureUid && !meta.spotId && !isKitchenHerbDrop && !isKitchenCounterDrop
    );
    const hasSurfaceDrop =
      !isExplicitFloorDrop &&
      Boolean(
        isKitchenHerbDrop ||
          isKitchenCounterDrop ||
          (meta && (typeof meta.surfaceY === 'number' || meta.furnitureUid || meta.spotId))
      );
    if (hasSurfaceDrop) {
      const safeMeta = meta || {};
      const furn = safeMeta.furnitureUid ? this.getFurnitureByUid(safeMeta.furnitureUid) : null;
      const allNodes = this.getAllSurfaceNodes();
      let matchedNode = safeMeta.spotId ? allNodes.find((n) => n.id === safeMeta.spotId) || null : null;
      if (!matchedNode && isKitchenHerbDrop) {
        matchedNode = allNodes.find((n) => isKitchenHerbTableNode(n) && n.room === validRoom) || null;
      }
      if (!matchedNode && (safeMeta.spotId === 'couch_mid' || safeMeta.kind === 'couch')) {
        matchedNode = allNodes.find((n) => isCouchSeatNode(n) && n.room === validRoom) || null;
      }
      if (!matchedNode && (safeMeta.spotId === 'bookshelf' || safeMeta.spotId === 'bookshelf_top' || safeMeta.kind === 'bookshelf')) {
        matchedNode = allNodes.find((n) => isBookshelfTopNode(n) && n.room === validRoom) || null;
      }
      if (!matchedNode && isKitchenCounterDrop) {
        const counterNodes = allNodes.filter((n) => isKitchenCounterNode(n));
        if (counterNodes.length > 0) {
          if (Number.isFinite(x)) {
            counterNodes.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
          }
          matchedNode = counterNodes[0];
        }
      }
      if (!matchedNode && furn) {
        const furnNodes = allNodes.filter((n) => n.furnUid === furn.uid);
        if (furnNodes.length === 1) {
          matchedNode = furnNodes[0];
        } else if (furnNodes.length > 1 && typeof safeMeta.surfaceY === 'number') {
          furnNodes.sort((a, b) => Math.abs(a.y - safeMeta.surfaceY) - Math.abs(b.y - safeMeta.surfaceY));
          matchedNode = furnNodes[0];
        }
      }

      const snappedHerb = isKitchenHerbDrop || isKitchenHerbTableNode(matchedNode);
      const snappedCounter = !snappedHerb && (isKitchenCounterDrop || isKitchenCounterNode(matchedNode));

      let rawX = Number.isFinite(x) ? x : (matchedNode?.x ?? furn?.x ?? pet.x);
      let rawZ = Number.isFinite(z) ? z : (matchedNode?.z ?? furn?.z ?? pet.z);
      if (snappedHerb) {
        rawX = matchedNode?.x ?? 0.20;
        rawZ = matchedNode?.z ?? -2.10;
      } else if (snappedCounter) {
        rawX = clamp(Number.isFinite(x) ? x : (matchedNode?.x ?? 1.78), 0.85, 3.85);
        rawZ = clamp(Number.isFinite(z) ? z : (matchedNode?.z ?? -2.96), -3.10, -2.86);
      }

      const landY = snappedHerb
        ? (matchedNode?.y ?? 0.66)
        : snappedCounter
          ? (matchedNode?.y ?? 1.045)
          : typeof safeMeta.surfaceY === 'number' && Number.isFinite(safeMeta.surfaceY)
            ? safeMeta.surfaceY
            : matchedNode && Number.isFinite(matchedNode.y)
              ? matchedNode.y
              : furn
                ? roomFloorY + (FURNITURE_SURFACE_HEIGHTS[furn.itemId] ?? 0.28)
                : getFloorHeightAt(validRoom, rawX, rawZ, furn);

      this._clearElevationRef(pet);
      this._releaseFurniture(pet);

      if (furn) {
        if (furn.occupant && furn.occupant !== pet.id && furn.itemId !== 'scratchTower') {
          const prevPet = this.getPetById(furn.occupant);
          if (prevPet && prevPet.onFurnitureUid === furn.uid) {
            prevPet.onFurnitureUid = null;
          }
        }
        furn.occupant = pet.id;
        pet.onFurnitureUid = furn.uid;
      } else {
        pet.onFurnitureUid = safeMeta.furnitureUid || null;
      }

      const kindKey = String(
        safeMeta.kind || safeMeta.itemId || furn?.itemId || matchedNode?.itemId || safeMeta.spotId || ''
      ).toLowerCase();
      const isScratch = kindKey.includes('scratch');
      const isBox = kindKey.includes('box') || kindKey.includes('tunnel');
      const isBedOrCushion =
        kindKey.includes('bed') ||
        kindKey.includes('pillow') ||
        kindKey.includes('cushion') ||
        kindKey.includes('swing') ||
        kindKey.includes('tent') ||
        kindKey.includes('fort');
      const isCouch = kindKey.includes('couch') || kindKey.includes('sofa');

      const spotId = matchedNode?.id || safeMeta.spotId || safeMeta.kind || 'placedSurface';
      const safeApproach = this._clampSafeFloor(validRoom, rawX, rawZ + 0.72, petRadius, 0.28);
      const isElevatedSurface =
        landY > roomFloorY + 0.03 ||
        Boolean(safeMeta.spotId) ||
        Boolean(matchedNode) ||
        Boolean(safeMeta.kind) ||
        Boolean(furn);

      if (isElevatedSurface) {
        const spotObj = matchedNode
          ? {
              ...matchedNode,
              x: rawX,
              y: landY,
              z: rawZ
            }
          : {
              id: spotId,
              kind: safeMeta.kind || 'placedSurface',
              room: validRoom,
              x: rawX,
              y: landY,
              z: rawZ,
              approachX: safeApproach.x,
              approachZ: safeApproach.z,
              furnUid: furn?.uid || safeMeta.furnitureUid || null,
              itemId: furn?.itemId || safeMeta.itemId || (isScratch ? 'scratchTower' : isBox ? 'cardboardBox' : null),
              label:
                safeMeta.label ||
                (snappedHerb
                  ? 'Auf dem Kräutertisch'
                  : snappedCounter
                    ? 'Auf der Küchenzeile'
                    : isScratch
                      ? 'Auf dem Kratzbaum'
                      : isBox
                        ? 'Im Pappkarton'
                        : isBedOrCushion
                          ? 'Auf dem Kuschelplatz'
                          : isCouch
                            ? 'Auf der Couch'
                            : 'Auf dem Lieblingsplatz'),
              topic: safeMeta.topic || (snappedHerb || snappedCounter ? 'kitchen' : isScratch ? 'scratch' : isBox ? 'box' : isCouch ? 'couch' : 'cushion'),
              icon: safeMeta.icon || (snappedHerb ? '🌿' : snappedCounter ? '🍳' : isScratch ? '🪵' : isBox ? '📦' : isBedOrCushion ? '🛏️' : '🛋️')
            };
        pet.elevatedSpot = spotObj;
        if (matchedNode?.id) {
          this._elevatedOccupants.set(matchedNode.id, pet.id);
        }
      }

      pet.room = validRoom;
      pet._lastValidRoom = validRoom;
      pet.x = rawX;
      pet.z = rawZ;
      pet.y = landY;
      pet._baseY = roomFloorY;
      pet.roomStayTimer = 0;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.jumpY = 0;
      pet.squash = 0.88;

      const wantSleepHere = !snappedHerb && !snappedCounter && (isBedOrCushion || (isScratch && pet.mind.energy < 0.62));
      const stayDur = snappedHerb || snappedCounter ? randRange(5.5, 9.5) : randRange(6.5, 11.5);
      pet.state = wantSleepHere ? 'sleep' : 'sit';
      pet.stateTimer = stayDur;
      pet._decideCooldown = stayDur;
      if (wantSleepHere) {
        pet._sleepZzzAcc = 1.4;
      }

      let icon = '🛋️';
      let thoughtText = 'Perfekter Logenplatz!';
      if (snappedHerb) {
        icon = '🌿';
        thoughtText = 'Mmmh, frische Küchenkräuter hier oben!';
      } else if (snappedCounter) {
        icon = matchedNode?.id === 'kitchen_counter_glass' && !this._hasKnockedGlassAt('kitchen') ? '😼' : '🍳';
        thoughtText =
          matchedNode?.id === 'kitchen_counter_glass' && !this._hasKnockedGlassAt('kitchen')
            ? 'Ooh… das Wasserglas steht so nah am Rand…'
            : 'Beste Aussicht oben auf der Küchenzeile!';
      } else if (isScratch) {
        icon = '🪵';
        thoughtText = 'Hoch hinaus auf dem Kratzbaum!';
      } else if (isBox) {
        icon = '📦';
        thoughtText = 'Mein Lieblingskarton!';
      } else if (isBedOrCushion) {
        icon = '🛏️';
        thoughtText = 'Mmmh, so schön weich!';
      } else if (isCouch) {
        icon = '🛋️';
        thoughtText = 'Perfekter Logenplatz!';
      }
      const toast = `${icon} ${thoughtText}`;

      pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.16, 1.0);
      pet.mind.addBond(0.5);
      pet.actionLabel = wantSleepHere
        ? `Kuschelt sich gemütlich ein (${pet.elevatedSpot?.label || 'Lieblingsplatz'})`
        : `Sitzt stolz (${pet.elevatedSpot?.label || 'Logenplatz'})`;
      pet.reason = thoughtText;
      this._setThought(pet, icon, thoughtText, 5.0);
      pet._activeAction = {
        type: 'finishElevated',
        spotId,
        topic: pet.elevatedSpot?.topic || 'cushion',
        itemId: pet.elevatedSpot?.itemId || null,
        furnUid: pet.onFurnitureUid || null,
        label: pet.elevatedSpot?.label || 'Lieblingsplatz'
      };
      this._addPetLog(pet, icon, `Wurde sanft abgesetzt: ${thoughtText}`);
      if (isBox) {
        this.unlockMoment('cardboard_king');
      }
      this.unlockSticker('scruff_pilot');
      if (spotId === 'bedroom_bed' || matchedNode?.id === 'bedroom_bed') {
        this.unlockSticker('canopy_napper');
      }
      this._syncPetExpression(pet);

      this.emit('particles', {
        kind: 'hearts',
        x: pet.x,
        y: pet.y + 0.38,
        z: pet.z,
        count: 6
      });
      this.emit('petDropped', {
        pet,
        petId: pet.id,
        room: validRoom,
        x: pet.x,
        y: pet.y,
        z: pet.z,
        onSurface: true,
        toast,
        reactionText: toast,
        reaction,
        dropMeta: meta
      });
      this.emit('stateChanged', { reason: 'petDropped', petId: pet.id, room: validRoom, onSurface: true });
      this.save();

      return {
        ok: true,
        pet,
        room: validRoom,
        x: pet.x,
        y: pet.y,
        z: pet.z,
        onSurface: true,
        toast,
        reactionText: toast,
        reaction
      };
    }

    // 3. Standard-Boden-Absetzen
    const rawX = Number.isFinite(x) ? x : pet.x;
    const rawZ = Number.isFinite(z) ? z : pet.z;
    const safe = this._clampSafeFloor(validRoom, rawX, rawZ, petRadius, 0.28);
    const landY = getFloorHeightAt(validRoom, safe.x, safe.z, null);

    pet.room = validRoom;
    pet._lastValidRoom = validRoom;
    pet.x = safe.x;
    pet.z = safe.z;
    pet.y = landY;
    pet._baseY = roomFloorY;
    pet.roomStayTimer = 0;
    pet.vx = 0;
    pet.vy = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.jumpY = 0;
    pet.squash = 0.86;
    pet._decideCooldown = 1.4;

    if (reaction.wiggles) {
      pet.state = 'shakeOff';
      pet.stateTimer = 1.6;
      pet.mind.solitude = clamp(pet.mind.solitude + 0.05, 0, 0.88);
    } else {
      pet.state = 'idle';
      pet.stateTimer = 1.6;
      pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.16, 1.0);
      pet.mind.addBond(0.4);
    }
    pet.actionLabel = `In ${ROOMS[validRoom]?.name || validRoom} gelandet`;
    pet.reason = reaction.dropText;
    this._setThought(pet, reaction.icon, reaction.dropText, 4.2);
    this._addPetLog(pet, reaction.icon, `Wurde sanft in ${ROOMS[validRoom]?.name || validRoom} abgesetzt.`);
    this._syncPetExpression(pet);

    this.emit('particles', {
      kind: reaction.wiggles ? 'dust' : 'hearts',
      x: pet.x,
      y: pet.y + 0.35,
      z: pet.z,
      count: 6
    });
    this.emit('petDropped', {
      pet,
      petId: pet.id,
      room: validRoom,
      x: pet.x,
      y: pet.y,
      z: pet.z,
      reactionText: reaction.dropText,
      reaction
    });
    this.emit('stateChanged', { reason: 'petDropped', petId: pet.id, room: validRoom });
    this.save();

    return {
      ok: true,
      pet,
      room: validRoom,
      x: pet.x,
      y: pet.y,
      z: pet.z,
      reactionText: reaction.dropText,
      reaction
    };
  }

  // ---------------------------------------------------------------------------
  // 2.-Stock-Überraschungen mit Anti-Spam-Cooldowns
  // ---------------------------------------------------------------------------
  triggerSecretCloset() {
    if (!this.unlockedRooms.has('bedroom')) {
      return { ok: false, reason: 'room_locked' };
    }
    if (this.time < (this._secretClosetCooldownUntil || 0)) {
      return {
        ok: false,
        reason: 'cooldown',
        remaining: Math.max(1, Math.ceil(this._secretClosetCooldownUntil - this.time))
      };
    }

    this._secretClosetCooldownUntil = this.time + 75;
    const coins = Math.floor(randRange(7, 13));
    this.coins += coins;
    const sc = SECOND_FLOOR_COORDS.secretCloset;

    this.emit('coinGain', { amount: coins, reason: 'Geheimer Socken-Schrank', x: sc.x, y: sc.y + 0.3, z: sc.z });
    this.emit('particles', { kind: 'sparkles', x: sc.x, y: sc.y, z: sc.frontZ, count: 14, color: '#ffd97d' });

    let bonusKind = 'coins';
    let bonusMessage = `Im geheimen Socken-Schrank funkelten +${coins} 🪙!`;
    const sockItem = (this.carryItems || []).find((i) => i.kind === 'cozySock');
    if (sockItem && !sockItem.carriedBy && Math.random() < 0.55) {
      sockItem.room = 'bedroom';
      sockItem.x = sc.frontX + randRange(-0.25, 0.25);
      sockItem.z = sc.frontZ + randRange(0.15, 0.45);
      sockItem.y = getFloorHeightAt('bedroom', sockItem.x, sockItem.z, null);
      bonusKind = 'cozySock';
      bonusMessage = `Plumps! Aus dem Socken-Schrank purzelten +${coins} 🪙 und die 🧦 Gemopste Kuschelsocke!`;
    } else {
      const treatSpawn = this.spawnTreatAt(sc.frontX, ROOMS.bedroom.floorY, sc.frontZ + 0.35, 'bedroom');
      if (treatSpawn?.ok) {
        bonusKind = 'treat';
        bonusMessage = `Überraschung im Socken-Schrank: +${coins} 🪙 und ein Gratis-Leckerli 🍤!`;
      }
    }

    this._addJournal('🧦', bonusMessage);
    const payload = {
      coins,
      bonusKind,
      message: bonusMessage,
      cooldown: 75,
      x: sc.x,
      y: sc.y,
      z: sc.z
    };
    this.emit('secretClosetOpened', payload);
    this.emit('stateChanged', { reason: 'secretClosetOpened' });
    this.save();
    return { ok: true, ...payload };
  }

  triggerBubbleMachine() {
    if (!this.unlockedRooms.has('atelier')) {
      return { ok: false, reason: 'room_locked' };
    }
    if (this.time < (this._bubbleMachineCooldownUntil || 0)) {
      return {
        ok: false,
        reason: 'cooldown',
        remaining: Math.max(1, Math.ceil(this._bubbleMachineCooldownUntil - this.time))
      };
    }

    this._bubbleMachineCooldownUntil = this.time + 60;
    this.bubbleMachineActive = true;
    this._bubbleMachineUntil = this.time + 14;
    const coins = 5;
    this.coins += coins;
    const bm = SECOND_FLOOR_COORDS.bubbleMachine;

    this.emit('coinGain', { amount: coins, reason: 'Seifenblasen-Zauber', x: bm.x, y: bm.y + 0.3, z: bm.z });
    this.emit('particles', { kind: 'sparkles', x: bm.x, y: bm.y, z: bm.z, count: 16, color: '#9ee8ff' });

    let calledPets = 0;
    const sortedPets = [...this.pets].sort((a, b) => {
      const rank = (r) => (r === 'atelier' ? 0 : r === 'bedroom' ? 1 : r === 'loft' ? 2 : 3);
      return rank(a.room) - rank(b.room);
    });
    for (const pet of sortedPets) {
      if (calledPets >= 3) break;
      if (
        pet.state === 'sleep' ||
        pet.state === 'carried' ||
        pet.state === 'stairs' ||
        pet.state === 'jump' ||
        pet.mind.isLethargic
      ) {
        continue;
      }
      if (pet.room === 'atelier' || pet.room === 'bedroom' || pet.room === 'loft') {
        this._releaseFurniture(pet);
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const spot = this._clampSafeFloor(
          'atelier',
          bm.x + randRange(-0.85, 1.25),
          bm.z + randRange(0.75, 2.2),
          petRadius
        );
        pet.actionLabel = 'Jagt schillernde Seifenblasen!';
        pet.reason = 'Flitzt begeistert zu den schwebenden Seifenblasen im Atelier';
        this._setThought(pet, '🫧', 'Seifenblasen!! *schnapp*', 4.6);
        this._sendPetTo(pet, 'atelier', spot.x, spot.z, pet.species === 'bird' ? 'fly' : 'gallop', {
          type: 'chaseBubblesArrive'
        });
        calledPets++;
      }
    }

    this._addJournal('🫧', `Die Seifenblasen-Maschine im Atelier schillert in Regenbogenfarben! (+${coins} 🪙)`);
    const payload = {
      coins,
      duration: 14,
      calledPets,
      cooldown: 60,
      x: bm.x,
      y: bm.y,
      z: bm.z
    };
    this.emit('bubbleMachineStarted', payload);
    this.unlockSticker('bubble_hunter');
    this.checkStoryChapters();
    this.emit('stateChanged', { reason: 'bubbleMachineStarted', active: true });
    this.save();
    return { ok: true, ...payload };
  }

  triggerStarTelescope() {
    if (!this.unlockedRooms.has('atelier')) {
      return { ok: false, reason: 'room_locked' };
    }
    if (this.time < (this._telescopeCooldownUntil || 0)) {
      return {
        ok: false,
        reason: 'cooldown',
        remaining: Math.max(1, Math.ceil(this._telescopeCooldownUntil - this.time))
      };
    }

    this._telescopeCooldownUntil = this.time + 90;
    const idx = (this._telescopeDiscoveryIndex || 0) % TELESCOPE_DISCOVERIES.length;
    this._telescopeDiscoveryIndex = idx + 1;
    const discovery = TELESCOPE_DISCOVERIES[idx];
    const coins = 5;
    this.coins += coins;
    const ts = SECOND_FLOOR_COORDS.telescope;

    this.emit('coinGain', { amount: coins, reason: 'Teleskop-Entdeckung', x: ts.x, y: ts.y + 0.3, z: ts.z });
    this.emit('particles', { kind: 'sparkles', x: ts.x, y: ts.y, z: ts.z, count: 14, color: '#d8b4fe' });
    this._addJournal(discovery.icon, `Teleskop-Entdeckung: ${discovery.title} – ${discovery.text} (+${coins} 🪙)`);

    const payload = {
      coins,
      discovery,
      icon: discovery.icon,
      title: discovery.title,
      text: discovery.text,
      cooldown: 90,
      x: ts.x,
      y: ts.y,
      z: ts.z
    };
    this.emit('telescopeUsed', payload);
    this.emit('stateChanged', { reason: 'telescopeUsed' });
    this.save();
    return { ok: true, ...payload };
  }

  // ---------------------------------------------------------------------------
  // 6 Dreistufig upgradebare Smart-Helfer-Maschinen: API, Upgrades & Emergent-KI
  // ---------------------------------------------------------------------------
  getMachineLevel(machineId) {
    if (!machineId || !SMART_MACHINE_MAP.has(machineId)) return 0;
    const raw = this.machines?.[machineId];
    return typeof raw === 'number' && Number.isFinite(raw) ? clamp(Math.floor(raw), 0, 3) : 0;
  }

  getMachineRequiredHouseLevel(machineId, targetLevel = 1) {
    const def = SMART_MACHINE_MAP.get(machineId);
    if (!def) return 3;
    const tier = Array.isArray(def.tiers) ? def.tiers[Math.max(0, targetLevel - 1)] : null;
    const baseMin = Number.isFinite(def.minHouseLevel) ? def.minHouseLevel : 3;
    const tierMin = Number.isFinite(tier?.minHouseLevel) ? tier.minHouseLevel : Math.max(3, targetLevel + 2);
    return Math.max(baseMin, tierMin);
  }

  getMachineStatus(machineId) {
    const def = SMART_MACHINE_MAP.get(machineId);
    if (!def) return null;
    const level = this.getMachineLevel(machineId);
    const maxLevel = 3;
    const tiers = Array.isArray(def.tiers) ? def.tiers : [];
    const currentTier = level > 0 ? tiers[level - 1] || null : null;
    const nextTier = level < maxLevel ? tiers[level] || null : null;
    const currentHouseLevel = this.getHouseProgress().level;
    const requiredHouseLevel = nextTier
      ? this.getMachineRequiredHouseLevel(machineId, nextTier.level)
      : (def.minHouseLevel || 3);
    const roomUnlocked = !def.room || this.unlockedRooms.has(def.room);
    const unlockedByHouseLevel = currentHouseLevel >= requiredHouseLevel && roomUnlocked;
    const canAfford = Boolean(
      nextTier &&
        roomUnlocked &&
        currentHouseLevel >= requiredHouseLevel &&
        this.coins >= (nextTier.costCoins || 0) &&
        this.bells >= (nextTier.costBells || 0)
    );
    return {
      def,
      level,
      maxLevel,
      currentTier,
      nextTier,
      roomUnlocked,
      requiredRoom: def.room || null,
      requiredHouseLevel,
      unlockedByHouseLevel,
      canAfford,
      currentHouseLevel
    };
  }

  getAllMachineStatuses() {
    return SMART_MACHINES.map((m) => this.getMachineStatus(m.id)).filter(Boolean);
  }

  upgradeMachine(machineId) {
    const def = SMART_MACHINE_MAP.get(machineId);
    if (!def) {
      return { ok: false, reason: 'not_found', message: 'Maschine nicht gefunden.' };
    }
    const level = this.getMachineLevel(machineId);
    if (level >= 3) {
      return { ok: false, reason: 'max_level', machineId, level, message: 'Bereits auf maximaler Stufe!' };
    }
    const nextLevel = level + 1;
    const nextTier = def.tiers?.[level];
    if (!nextTier) {
      return { ok: false, reason: 'invalid_tier', machineId, level };
    }

    if (def.room && !this.unlockedRooms.has(def.room)) {
      const roomName = ROOMS[def.room]?.name || def.room;
      return {
        ok: false,
        reason: 'room_locked',
        machineId,
        requiredRoom: def.room,
        message: `Schalte zuerst ${roomName} frei, um ${def.shortName || def.name} aufzustellen!`
      };
    }

    const currentHouseLevel = this.getHouseProgress().level;
    const minHouseLevel = this.getMachineRequiredHouseLevel(machineId, nextLevel);
    if (currentHouseLevel < minHouseLevel) {
      return {
        ok: false,
        reason: 'house_level_too_low',
        machineId,
        requiredHouseLevel: minHouseLevel,
        currentHouseLevel,
        message: `Erst ab Hausstufe ${minHouseLevel} baubar (aktuell Stufe ${currentHouseLevel})!`
      };
    }

    const costCoins = nextTier.costCoins || 0;
    const costBells = nextTier.costBells || 0;
    if (this.coins < costCoins) {
      const missing = Math.max(1, Math.ceil(costCoins - this.coins));
      return {
        ok: false,
        reason: 'insufficient_coins',
        machineId,
        costCoins,
        costBells,
        missing,
        message: `Noch ${missing} Pfoten-Taler nötig!`
      };
    }
    if (this.bells < costBells) {
      const missing = Math.max(1, Math.ceil(costBells - this.bells));
      return {
        ok: false,
        reason: 'insufficient_bells',
        machineId,
        costCoins,
        costBells,
        missing,
        message: `Noch ${missing} goldene Glöckchen nötig!`
      };
    }

    this.coins -= costCoins;
    this.bells -= costBells;
    this.machines[machineId] = nextLevel;

    if (machineId === 'roboVac') {
      this.roboVacState.active = true;
    }

    if (machineId === 'autoFeeder') {
      // Sofort spürbare Wirkung direkt beim Kauf/Upgrade: Futter- & Trinkbrunnen sofort auf 100 % auffüllen!
      this._refillAutoFeeder(nextLevel, true, { immediate: true });
    }

    this._addJournal('🤖', `${def.icon} ${def.name} auf Stufe ${nextLevel} (${nextTier.name}) ausgebaut!`);
    const fxX = machineId === 'selfCleanLitter' ? this.litterPosition[0] : def.x;
    const fxZ = machineId === 'selfCleanLitter' ? this.litterPosition[2] : def.z;
    this.emit('particles', { kind: 'sparkles', x: fxX, y: 0.65, z: fxZ, count: 16, color: '#ffe07d' });
    this.emit('machineUpgraded', { machineId, level: nextLevel, tier: nextTier, def });
    this.emit('stateChanged', { reason: 'machineUpgraded', machineId, level: nextLevel });
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.checkStoryChapters();
    this.save();

    return { ok: true, machineId, level: nextLevel, tier: nextTier, def };
  }

  markPlayerBallThrow() {
    this._lastPlayerBallAt = this.time;
  }

  throwBall(fromPos, toPos, room = 'garden', meta = {}) {
    const fx = Array.isArray(fromPos) ? fromPos[0] : (fromPos?.x ?? 8.65);
    const fy = Array.isArray(fromPos) ? fromPos[1] : (fromPos?.y ?? 0.45);
    const fz = Array.isArray(fromPos) ? fromPos[2] : (fromPos?.z ?? -1.15);
    const tx = Array.isArray(toPos) ? toPos[0] : (toPos?.x ?? 12.6);
    const ty = Array.isArray(toPos) ? toPos[1] : (toPos?.y ?? 0);
    const tz = Array.isArray(toPos) ? toPos[2] : (toPos?.z ?? 0.6);
    const targetRoom = room && ROOMS[room] ? room : this.inferRoomAt(tx, ty, tz);

    this.ball = {
      active: true,
      x: tx,
      y: ty,
      z: tz,
      room: targetRoom,
      launchedAt: this.time,
      until: this.time + 8.5
    };

    this.emit('kickBall', {
      from: [fx, fy, fz],
      to: [tx, ty, tz],
      room: targetRoom,
      ...meta
    });
    this.reactToToy('ball', { x: tx, y: ty, z: tz, room: targetRoom });
    if (meta?.source !== 'autoBallLauncher') {
      this._lastPlayerBallAt = this.time;
      for (const pet of this.pets) {
        if (pet.room === targetRoom && pet.state !== 'sleep' && pet.state !== 'carried') {
          pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.16, 1.0);
          pet.mind.recordPlayerCare(0.24);
        }
      }
      this._advanceOnboardingIfMatches('play_ball');
    }
    return { ok: true, from: [fx, fy, fz], to: [tx, ty, tz], room: targetRoom };
  }

  _sendPetToGroomingArch(pet) {
    if (!pet) return false;
    this._releaseFurniture(pet);
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    let destX = -8.15;
    let destZ = 0.95;
    if (this._getPointFurnitureClearance('living', destX, destZ, petRadius) < -0.05) {
      let bestSpot = null;
      let bestDist = Infinity;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const cand = this.clampToRoom('living', destX + Math.cos(ang) * 0.78, destZ + Math.sin(ang) * 0.78, 0.30);
        if (this._getPointFurnitureClearance('living', cand.x, cand.z, petRadius) >= -0.02) {
          const d = distXZ(cand.x, cand.z, destX, destZ);
          if (d < bestDist) {
            bestDist = d;
            bestSpot = cand;
          }
        }
      }
      if (bestSpot) {
        destX = bestSpot.x;
        destZ = bestSpot.z;
      } else {
        const safe = this._clampSafeFloor('living', destX, destZ, petRadius, 0.30);
        destX = safe.x;
        destZ = safe.z;
      }
    }
    pet.actionLabel = 'Schlendert zum Wellness-Bürstenbogen';
    pet.reason = 'Möchte sich im Flausch-Spa-Bürstenbogen wunderbar durchbürsten lassen';
    this._setThought(pet, '🪮', 'Ab zum Bürstenbogen!', 3.6);
    this._sendPetTo(pet, 'living', destX, destZ, 'walk', { type: 'useGroomingArch' });
    return true;
  }

  _dismountRoboVacRider(rider, putIdle = true) {
    const rv = this.roboVacState;
    if (!rv) return;
    rv.riderPetId = null;
    rv.rideUntil = 0;
    if (!rider || rider.state === 'carried') return;

    const roomId = rv.room === 'living' ? 'living' : 'kitchen';
    const petRadius = SPECIES[rider.species]?.size ?? 0.48;
    // Sauber ~0.82m NEBEN Brummi absteigen (nie mitten in den Roboter!)
    let bestDismount = null;
    let bestDismountDist = -1;
    for (let i = 0; i < 8; i++) {
      const ang = (rv.yaw || 0) + Math.PI * 0.5 + (i / 8) * Math.PI * 2;
      const cand = this._clampSafeFloor(roomId, rv.x + Math.sin(ang) * 0.85, rv.z + Math.cos(ang) * 0.85, petRadius, 0.32);
      const dVac = distXZ(cand.x, cand.z, rv.x, rv.z);
      if (dVac > bestDismountDist) {
        bestDismountDist = dVac;
        bestDismount = cand;
      }
      if (dVac >= 0.76) break;
    }
    const safe = bestDismount || this._clampSafeFloor(roomId, rv.x + 0.82, rv.z, petRadius, 0.32);
    rider.room = roomId;
    rider.x = safe.x;
    rider.z = safe.z;
    rider.y = getFloorHeightAt(roomId, safe.x, safe.z, null);
    rider.vx = 0;
    rider.vy = 0;
    rider.vz = 0;
    rider.speed = 0;
    rider.jumpY = 0;
    rider._roboVacRideCooldownUntil = this.time + 16.0;
    if (putIdle) {
      rider.state = 'idle';
      rider.stateTimer = 1.6;
      rider._decideCooldown = 1.4;
      rider.actionLabel = 'Steigt entspannt vom Brummi-Taxi ab';
      rider.reason = 'Hat eine gemütliche Taxi-Runde auf Brummi genossen';
      this._setThought(rider, '🐱', 'Schöne Fahrt, Brummi!', 3.2);
    }
    this._syncPetExpression(rider);
  }

  _pickRoboVacPatrolTarget(level) {
    const minX = level >= 2 ? -8.2 : 0.2;
    const maxX = 5.2;
    for (let attempt = 0; attempt < 8; attempt++) {
      let rx = randRange(minX, maxX);
      // Nicht genau auf der Trennwand zwischen Wohnzimmer & Küche parken
      if (rx > -1.45 && rx < -0.45) {
        rx = rx < -0.95 ? -1.85 : 0.25;
      }
      const rz = randRange(-1.45, 2.15);
      const room = rx < -1.0 ? 'living' : 'kitchen';
      const clear = getPointStaticClearance(room, rx, rz, 0.30);
      if (clear >= 0.02) {
        return { x: Math.round(rx * 100) / 100, z: Math.round(rz * 100) / 100 };
      }
    }
    return level >= 2 && Math.random() < 0.5
      ? { x: -5.2, z: 0.75 }
      : { x: 2.15, z: 0.85 };
  }

  _reactPetsToAutoFeederRefill(feederLvl = 1) {
    const foodPos = this.bowlPositions?.food || BOWL_POSITIONS.food;
    const waterPos = this.bowlPositions?.water || BOWL_POSITIONS.water;
    const midX = (foodPos[0] + waterPos[0]) * 0.5;
    const midZ = (foodPos[2] + waterPos[2]) * 0.5;
    for (const pet of this.pets) {
      if (!pet?.mind) continue;
      pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.18, 0, 1);
      if (pet.mind.hunger > 0.45 || pet.mind.thirst > 0.45) {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.05, 0.16, 1.0);
      }
      // Wache, hungrige oder neugierige Tiere in der Küche drehen begeistert den Kopf zum Futterspender!
      if (
        pet.room === 'kitchen' &&
        pet.state !== 'sleep' &&
        pet.state !== 'eat' &&
        pet.state !== 'drink' &&
        pet.state !== 'carried' &&
        pet.state !== 'stairs' &&
        pet.state !== 'jump' &&
        !this._isRoboVacRider(pet) &&
        (pet.mind.hunger > 0.32 || pet.mind.thirst > 0.32 || pet.mind.traits.curiosity > 0.15)
      ) {
        pet.lookAtPoint = { x: midX, y: 0.45, z: midZ };
        pet._lookAtUntil = this.time + 3.2;
        if (pet.waypoints.length === 0) {
          pet.yaw = Math.atan2(midX - pet.x, midZ - pet.z);
        }
        this._setThought(
          pet,
          '👀',
          pet.mind.thirst > pet.mind.hunger && feederLvl >= 2 ? 'Frisches Brunnenwasser!' : 'Kroketten rieseln!',
          3.6
        );
      }
    }
  }

  _refillAutoFeeder(feederLvl = 1, emitToast = true, meta = {}) {
    const cds = this._machineCooldowns || (this._machineCooldowns = {});
    cds.autoFeeder = this.time + 4.0;
    this.bowls.food = this.bowls.max;
    this.bowls.water = this.bowls.max;
    this._reactPetsToAutoFeederRefill(feederLvl);

    const foodPos = this.bowlPositions?.food || BOWL_POSITIONS.food;
    const waterPos = this.bowlPositions?.water || BOWL_POSITIONS.water;
    const midX = (foodPos[0] + waterPos[0]) * 0.5;
    const midZ = (foodPos[2] + waterPos[2]) * 0.5;

    this.emit('particles', { kind: 'sparkles', x: foodPos[0], y: 0.38, z: foodPos[2], count: 8, color: '#ffe07d' });
    this.emit('particles', { kind: 'sparkles', x: waterPos[0], y: 0.38, z: waterPos[2], count: 8, color: '#9ee8ff' });
    this.emit('machineAction', {
      machineId: 'autoFeeder',
      room: 'kitchen',
      x: midX,
      y: 0.45,
      z: midZ,
      icon: '🍽️',
      level: feederLvl,
      immediate: Boolean(meta.immediate),
      toast: emitToast
        ? meta.immediate
          ? '🍽️ Futter- & Trinkbrunnen sofort aktiviert & aufgefüllt!'
          : '🍽️ Futter- & Trinkbrunnen hat frisch nachgefüllt!'
        : null
    });
    this.emit('stateChanged', { reason: 'autoFeederRefill', level: feederLvl, immediate: Boolean(meta.immediate) });
  }

  _mountCatOnRoboVac(cat) {
    const rv = this.roboVacState;
    if (!cat || !rv?.active || rv.riderPetId) return false;
    this._releaseFurniture(cat);
    rv.riderPetId = cat.id;
    rv.rideUntil = this.time + randRange(7.0, 10.0);
    cat.waypoints = [];
    cat.target = null;
    cat._climbPlan = null;
    cat._activeAction = null;
    cat.room = rv.room;
    cat.x = rv.x;
    cat.y = 0.20;
    cat.z = rv.z;
    cat.yaw = rv.yaw;
    cat.state = 'sit';
    cat.stateTimer = 8.0;
    cat.actionLabel = 'Fährt königlich auf Brummi-Taxi mit!';
    cat.reason = 'Sprang vergnügt auf Saugroboter Brummi für eine Runde durchs Haus';
    this._setThought(cat, '🚕', 'Brummi-Taxi!', 4.4);
    this._addPetLog(cat, '🚕', 'Sprang auf Saugroboter Brummi und drehte stolz eine Taxi-Runde!');
    this.emit('machineAction', {
      machineId: 'roboVac',
      room: rv.room,
      x: rv.x,
      y: 0.25,
      z: rv.z,
      icon: '🚕',
      taxiRide: true,
      petId: cat.id
    });
    this.unlockSticker('brummi_taxi');
    return true;
  }

  _avoidRoboVac(dt) {
    const rv = this.roboVacState;
    if (!rv?.active) return;
    const vacLvl = this.getMachineLevel('roboVac');
    const minX = vacLvl >= 2 ? -8.2 : 0.2;
    const maxX = 5.2;

    for (const pet of this.pets) {
      if (!pet || pet.room !== rv.room) continue;
      if (
        this._isRoboVacRider(pet) ||
        pet.state === 'carried' ||
        pet.state === 'stairs' ||
        pet.state === 'fly' ||
        pet.state === 'jump' ||
        Boolean(pet.elevatedSpot)
      ) {
        continue;
      }

      // Katze, die gezielt als Taxi aufspringen will, direkt aufsitzen lassen sobald sie nah dran ist!
      const d = distXZ(pet.x, pet.z, rv.x, rv.z);
      if (
        pet.species === 'cat' &&
        !rv.riderPetId &&
        pet._activeAction?.type === 'roboVacArrive' &&
        pet._activeAction?.subMode === 'taxi' &&
        d < 0.82
      ) {
        this._mountCatOnRoboVac(pet);
        continue;
      }

      // Kaninchen & Hamster auf St. 1–2: süßes Ausweich-Hoppeln wenn Brummi < 0.95m herankommt!
      if (
        (pet.species === 'rabbit' || pet.species === 'hamster') &&
        vacLvl <= 2 &&
        d < 0.95 &&
        pet.state !== 'sleep' &&
        this.time >= (pet._roboVacEvadeToastUntil || 0)
      ) {
        pet._roboVacEvadeToastUntil = this.time + 6.0;
        pet.jumpY = Math.max(pet.jumpY || 0, 0.16);
        this._setThought(pet, pet.species === 'hamster' ? '🐹' : '🐰', 'Huch, Brummi kommt!', 3.2);
      }

      const safeGap = 0.72;
      if (d < safeGap) {
        const dx = pet.x - rv.x;
        const dz = pet.z - rv.z;
        const nx = d > 1e-4 ? dx / d : Math.cos(rv.yaw || 0);
        const nz = d > 1e-4 ? dz / d : Math.sin(rv.yaw || 0);
        const overlap = safeGap - d;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const petGrounded = pet.state === 'sleep' || pet.state === 'eat' || pet.state === 'drink' || pet.state === 'belly';
        const petShare = petGrounded ? 0.25 : 0.72;
        const vacShare = 1 - petShare;

        // Tier weicht sauber zur Seite aus (ohne in Möbel/Wände zu clippen)
        const sidestepX = -nz * overlap * 0.28;
        const sidestepZ = nx * overlap * 0.28;
        const safePet = this._clampSafeFloor(
          pet.room,
          pet.x + (nx * overlap * petShare + sidestepX),
          pet.z + (nz * overlap * petShare + sidestepZ),
          petRadius,
          0.30
        );
        pet.x = safePet.x;
        pet.z = safePet.z;

        // Brummi lenkt gleichzeitig leicht am Tier vorbei!
        const afterPetDist = distXZ(pet.x, pet.z, rv.x, rv.z);
        const remGap = Math.max(0, safeGap - afterPetDist);
        if (remGap > 0.005) {
          const rx = afterPetDist > 1e-4 ? (rv.x - pet.x) / afterPetDist : -nx;
          const rz = afterPetDist > 1e-4 ? (rv.z - pet.z) / afterPetDist : -nz;
          const nextVacX = clamp(rv.x + rx * (remGap + 0.02) - sidestepX * 0.35, minX, maxX);
          const nextVacZ = clamp(rv.z + rz * (remGap + 0.02) - sidestepZ * 0.35, -2.15, 2.15);
          if (getPointStaticClearance(rv.room, nextVacX, nextVacZ, 0.24) >= -0.02) {
            rv.x = nextVacX;
            rv.z = nextVacZ;
            rv.room = rv.x < -1.0 ? 'living' : 'kitchen';
          }
        }
      }
    }
  }

  _tickSmartMachines(dt) {
    if (!this.machines) return;
    const cds = this._machineCooldowns || (this._machineCooldowns = {});

    // 1. autoFeeder (St. 1..3): füllt Futter & Wasser zuverlässig nach (4s Cooldown, sofort spürbar!)
    const feederLvl = this.getMachineLevel('autoFeeder');
    if (feederLvl >= 1 && this.time >= (cds.autoFeeder || 0)) {
      const threshold = feederLvl >= 3 ? 0.92 : feederLvl === 2 ? 0.78 : 0.55;
      if (this.bowls.food < threshold || this.bowls.water < threshold) {
        this._refillAutoFeeder(feederLvl, true);
      }
    }

    // 2. selfCleanLitter (St. 1..3): reinigt Katzenklo automatisch
    const litterLvl = this.getMachineLevel('selfCleanLitter');
    if (litterLvl >= 1 && this.time >= (cds.selfCleanLitter || 0)) {
      const dirtThreshold = litterLvl >= 3 ? 0.08 : litterLvl === 2 ? 0.20 : 0.45;
      if (this.litterDirt >= dirtThreshold) {
        cds.selfCleanLitter = this.time + 7.0;
        this.litterDirt = 0;
        this._litterStinkAcc = 0;
        for (const pet of this.pets) {
          if (!pet?.mind) continue;
          pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.16, 0, 1);
        }
        this.emit('particles', {
          kind: 'sparkles',
          x: this.litterPosition[0],
          y: 0.45,
          z: this.litterPosition[2],
          count: 10,
          color: litterLvl >= 3 ? '#caa6ff' : '#9ee8ff'
        });
        this.emit('machineAction', {
          machineId: 'selfCleanLitter',
          room: 'living',
          x: this.litterPosition[0],
          y: 0.45,
          z: this.litterPosition[2],
          icon: '✨'
        });
        this.emit('stateChanged', { reason: 'selfCleanLitter', litterDirt: 0, level: litterLvl });
      }
    }

    // 3. roboVac „Brummi“ (St. 1..3): Patrouille, Krümel/Matsch-Saugen & Katzen-Taxi!
    const vacLvl = this.getMachineLevel('roboVac');
    if (vacLvl >= 1) {
      const rv = this.roboVacState;
      rv.active = true;
      const speed = vacLvl >= 3 ? 1.65 : vacLvl === 2 ? 1.35 : 0.85;
      const minX = vacLvl >= 2 ? -8.2 : 0.2;
      const maxX = 5.2;

      // Aktive Krümel oder Matschpfoten im Einsatzbereich suchen
      let targetMess = null;
      let bestMessDist = Infinity;
      for (const prop of this.mischiefProps || []) {
        if (!prop || (prop.kind !== 'kibbleMess' && prop.kind !== 'mudPrints')) continue;
        if (vacLvl === 1 && prop.room !== 'kitchen') continue;
        if (vacLvl >= 2 && prop.room !== 'kitchen' && prop.room !== 'living') continue;
        const d = distXZ(rv.x, rv.z, prop.x, prop.z);
        if (d < bestMessDist) {
          bestMessDist = d;
          targetMess = prop;
        }
      }

      if (targetMess) {
        rv.cleaning = true;
        rv._waitTimer = 0;
        rv.targetX = clamp(targetMess.x, minX, maxX);
        rv.targetZ = clamp(targetMess.z, -2.35, 2.2);
      } else {
        rv.cleaning = false;
        if (rv._waitTimer > 0) {
          rv._waitTimer = Math.max(0, rv._waitTimer - dt);
        } else if (distXZ(rv.x, rv.z, rv.targetX, rv.targetZ) < 0.25) {
          const nextPt = this._pickRoboVacPatrolTarget(vacLvl);
          rv.targetX = clamp(nextPt.x, minX, maxX);
          rv.targetZ = clamp(nextPt.z, -1.6, 2.2);
          rv._waitTimer = randRange(0.35, 1.15);
        }
      }

      // Sanfte Bewegung inkl. sauberer Tür-Durchfahrt bei x = -1.0, z = 0.2!
      if (rv._waitTimer <= 0 || targetMess) {
        const curSide = rv.x < -1.0 ? 'living' : 'kitchen';
        const tgtSide = rv.targetX < -1.0 ? 'living' : 'kitchen';
        let steerX = rv.targetX;
        let steerZ = rv.targetZ;
        if (curSide !== tgtSide) {
          if (Math.abs(rv.z - 0.2) > 0.28) {
            steerX = curSide === 'living' ? Math.min(rv.x, -1.55) : Math.max(rv.x, -0.45);
            steerZ = 0.2;
          } else {
            steerX = tgtSide === 'living' ? -1.6 : -0.4;
            steerZ = 0.2;
          }
        }

        const dx = steerX - rv.x;
        const dz = steerZ - rv.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.02) {
          const stepDist = Math.min(dist, speed * dt);
          rv.x = clamp(rv.x + (dx / dist) * stepDist, minX, maxX);
          rv.z = clamp(rv.z + (dz / dist) * stepDist, targetMess ? -2.35 : -1.6, 2.2);
          const desiredYaw = Math.atan2(dx, dz);
          rv.yaw = lerpAngle(rv.yaw || 0, desiredYaw, Math.min(1, dt * 7.5));
        }
      }
      rv.room = rv.x < -1.0 ? 'living' : 'kitchen';

      // Ziel-Chaos automatisch wegsaugen/wischen!
      if (targetMess && distXZ(rv.x, rv.z, targetMess.x, targetMess.z) <= 0.42) {
        const idx = this.mischiefProps.findIndex((p) => p && p.id === targetMess.id);
        if (idx !== -1) {
          const [removed] = this.mischiefProps.splice(idx, 1);
          const bonusCoins = vacLvl >= 2 ? 2 : 1;
          this.coins += bonusCoins;
          for (const pet of this.pets) {
            if (pet.room === removed.room || pet.room === 'kitchen') {
              pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.12, 0, 1);
            }
          }
          this.emit('coinGain', {
            amount: bonusCoins,
            reason: 'Brummi hat aufgeräumt!',
            x: removed.x,
            y: 0.45,
            z: removed.z
          });
          this.emit('particles', {
            kind: 'sparkles',
            x: removed.x,
            y: 0.22,
            z: removed.z,
            count: 10,
            color: '#9ee8ff'
          });
          this.emit('mischiefPropTidied', {
            propId: removed.id,
            kind: removed.kind,
            room: removed.room,
            coins: bonusCoins,
            byMachine: 'roboVac'
          });
          this.emit('machineAction', {
            machineId: 'roboVac',
            room: rv.room,
            x: rv.x,
            y: 0.2,
            z: rv.z,
            icon: '🤖',
            cleanedMess: true,
            messKind: removed.kind,
            coins: bonusCoins
          });
          this.emit('stateChanged', { reason: 'roboVacCleaned', propId: removed.id, kind: removed.kind });
          rv.cleaning = false;
          rv._waitTimer = 0.7;
        }
      }

      // Katzen-Taxi („Brummi-Taxi!“)
      if (rv.riderPetId) {
        const rider = this.getPetById(rv.riderPetId);
        const shouldDismount =
          !rider ||
          rider.state === 'carried' ||
          this.carriedPetId === rider.id ||
          rider.state === 'sleep' ||
          rider.state === 'eat' ||
          rider.state === 'drink' ||
          rider.state === 'toilet' ||
          rider.state === 'petted' ||
          rider.state === 'belly' ||
          this.time >= (rv.rideUntil || 0);

        if (shouldDismount) {
          this._dismountRoboVacRider(rider, true);
        } else {
          rider.room = rv.room;
          rider.x = rv.x;
          rider.y = 0.20;
          rider.z = rv.z;
          rider.yaw = rv.yaw;
          rider.vx = 0;
          rider.vy = 0;
          rider.vz = 0;
          rider.speed = 0;
          rider.jumpY = 0;
          rider.waypoints = [];
          rider.target = null;
          rider._climbPlan = null;
          rider.state = 'sit';
          rider.stateTimer = Math.max(rider.stateTimer || 0, 1.5);
          rider.mind.happiness = clamp(rider.mind.happiness + 0.012 * dt, 0.16, 1.0);
          rider.actionLabel = 'Fährt königlich auf Brummi-Taxi mit!';
          rider.reason = 'Genießt eine entspannte Spritztour auf Saugroboter Brummi';
          if (rider.thought.until < this.time + 0.6) {
            this._setThought(rider, '🚕', 'Brummi-Taxi!', 3.0);
          }
        }
      } else {
        // Freies Brummi-Taxi: nahe wache Katze (< 1.8m) springt mit cooler Chance auf!
        const hopRate = vacLvl >= 3 ? 0.95 : vacLvl === 2 ? 0.35 : 0.18;
        const hopChance = 1 - Math.exp(-hopRate * dt);
        for (const cat of this.pets) {
          if (
            cat.species !== 'cat' ||
            cat.state === 'carried' ||
            cat.state === 'sleep' ||
            cat.state === 'stairs' ||
            cat.state === 'jump' ||
            cat.state === 'eat' ||
            cat.state === 'drink' ||
            cat.state === 'toilet' ||
            cat.state === 'petted' ||
            cat.state === 'belly' ||
            cat.elevatedSpot ||
            cat.carryingBall ||
            this.time < (cat._roboVacRideCooldownUntil || 0) ||
            (cat.room !== 'living' && cat.room !== 'kitchen')
          ) {
            continue;
          }
          if (distXZ(cat.x, cat.z, rv.x, rv.z) < 1.8 && Math.random() < hopChance) {
            this._mountCatOnRoboVac(cat);
            break;
          }
        }
      }
    } else if (this.roboVacState?.active) {
      this.roboVacState.active = false;
      if (this.roboVacState.riderPetId) {
        const rider = this.getPetById(this.roboVacState.riderPetId);
        this._dismountRoboVacRider(rider, true);
      }
    }

    // 4. groomingArch „Flausch-Spa“ (St. 1..3): lockt wache Tiere im Wohnzimmer / mit zerzaustem Fell an
    const archLvl = this.getMachineLevel('groomingArch');
    if (archLvl >= 1 && this.time >= (cds.groomingArch || 0)) {
      cds.groomingArch = this.time + 5.0;
      const archBusy = this.pets.some(
        (p) => p._activeAction?.type === 'useGroomingArch' || (p.state === 'rub' && distXZ(p.x, p.z, -8.15, 0.95) < 1.2)
      );
      if (!archBusy) {
        const archCandidate = this.pets.find(
          (p) =>
            p &&
            p.species !== 'bird' &&
            !this._isRoboVacRider(p) &&
            (p.state === 'idle' || p.state === 'walk') &&
            !p.elevatedSpot &&
            !p.carryingBall &&
            (p.mind.hygiene < 0.55 || (p.room === 'living' && p.mind.hygiene < 0.78 && Math.random() < 0.28))
        );
        if (archCandidate) {
          this._sendPetToGroomingArch(archCandidate);
        }
      }
    }

    // 5. autoBallLauncher „Wurf-O-Mat“ (St. 1..3): wirft automatisch Spielbälle im Garten
    const launcherLvl = this.getMachineLevel('autoBallLauncher');
    if (launcherLvl >= 1 && this.time >= (cds.autoBallLauncher || 0)) {
      const awakeGardenPets = this.pets.filter(
        (p) =>
          p &&
          p.room === 'garden' &&
          p.state !== 'sleep' &&
          p.state !== 'carried' &&
          p.state !== 'stairs' &&
          p.state !== 'jump'
      );
      const ballBusy = Boolean(this.ball?.active) || this.pets.some((p) => p.carryingBall);
      if (awakeGardenPets.length > 0 && !ballBusy) {
        const interval = launcherLvl >= 3 ? 11.0 : launcherLvl === 2 ? 15.0 : 22.0;
        cds.autoBallLauncher = this.time + interval;
        const rawTx = randRange(11.5, 14.8);
        const rawTz = randRange(-0.6, 2.0);
        const safeTarget = this._avoidPondPoint(rawTx, rawTz, 0.45);
        this.throwBall([8.65, 0.45, -1.15], [safeTarget.x, 0, safeTarget.z], 'garden', {
          source: 'autoBallLauncher',
          level: launcherLvl
        });
        if (launcherLvl >= 2) {
          for (const gp of awakeGardenPets) {
            gp.mind.happiness = clamp(gp.mind.happiness + (launcherLvl >= 3 ? 0.06 : 0.03), 0.16, 1.0);
          }
        }
        this.emit('particles', { kind: 'sparkles', x: 8.65, y: 0.55, z: -1.15, count: 8, color: '#ffe07d' });
        this.emit('machineAction', {
          machineId: 'autoBallLauncher',
          room: 'garden',
          x: 8.65,
          y: 0.45,
          z: -1.15,
          icon: '🎾',
          targetX: safeTarget.x,
          targetZ: safeTarget.z
        });
      }
    }

    // 6. wellnessStation (St. 1..3): stärkt Immunität aller Tiere & heilt bei St. 3 leichte Wehwehchen sanft ab
    const wellnessLvl = this.getMachineLevel('wellnessStation');
    if (wellnessLvl >= 1) {
      for (const pet of this.pets) {
        if (!pet?.mind) continue;
        pet.mind.immunity = clamp((pet.mind.immunity ?? 0.78) + 0.004 * wellnessLvl * dt, 0.15, 1.0);
        if (pet.mind.immunity >= 0.48 && pet.mind.health >= 0.68) {
          pet.mind.isLethargic = false;
        }
        if (wellnessLvl >= 3 && (pet.mind.condition === 'sniffles' || pet.mind.condition === 'tummyAche')) {
          pet._wellnessHealAcc = (pet._wellnessHealAcc || 0) + dt;
          if (pet._wellnessHealAcc >= 25.0) {
            pet._wellnessHealAcc = 0;
            const healed = pet.mind.condition;
            pet.mind.condition = null;
            pet.mind.health = 1.0;
            pet.mind.immunity = Math.max(pet.mind.immunity || 0, 0.92);
            pet.mind.isLethargic = false;
            pet.mind.happiness = clamp(pet.mind.happiness + 0.12, 0.16, 1.0);
            pet._vetImmunityUntil = this.time + 120;
            this._setThought(pet, '🌿', 'Das Kräuter-Aroma hat mich geheilt!', 4.6);
            this._addPetLog(pet, '🩺', 'Wurde von der Dr.-Sonnenschein-Aura der Wellness-Bar sanft geheilt!');
            this._addJournal('🩺', `${pet.name} wurde von der Kräuter- & Vitamin-Wellnessbar sanft geheilt!`);
            this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.5, z: pet.z, count: 12, color: '#7de8c2' });
            this.emit('machineAction', {
              machineId: 'wellnessStation',
              room: 'kitchen',
              x: 5.15,
              y: 0.55,
              z: -1.35,
              icon: '🩺',
              healedPetId: pet.id,
              healedCondition: healed
            });
            this.emit('stateChanged', { reason: 'wellnessHealed', petId: pet.id, condition: healed });
          }
        } else if (pet._wellnessHealAcc) {
          pet._wellnessHealAcc = 0;
        }
      }
      if (this.time >= (cds.wellnessStation || 0)) {
        cds.wellnessStation = this.time + 35.0;
        this.emit('machineAction', {
          machineId: 'wellnessStation',
          room: 'kitchen',
          x: 5.15,
          y: 0.55,
          z: -1.35,
          icon: '🩺'
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Haus-Stufen-Fortschritt, Live-Status-Alerts & Tier-Pflege-Übersicht (UI 2.0)
  // ---------------------------------------------------------------------------
  getHouseProgress() {
    const completedQuests = Math.max(0, Math.floor(this.completedQuestsCount || 0));
    const totalBondLevelsGained = this.pets.reduce((sum, p) => sum + Math.max(0, (p.mind?.bondLevel || 1) - 1), 0);
    const maxBondLevel = this.pets.reduce((mx, p) => Math.max(mx, p.mind?.bondLevel || 1), 1);
    const extraFurniture = this.furniture.filter(
      (f) => f && !String(f.uid || '').startsWith('init-') && !String(f.uid || '').startsWith('loft-bed')
    ).length;
    const adoptedCount = Math.max(0, this.pets.length - 1);
    const extraTracks = Math.max(0, this.unlockedTracks.size - STARTER_TRACK_IDS.length);
    const totalCheckups = this.pets.reduce((sum, p) => sum + Math.max(0, p.mind?.vetCheckups || 0), 0);
    const vaccinatedCount = this.pets.filter((p) => p.mind?.vaccinated).length;
    const albumCount = Math.min(18, this.album.length);
    const momentsCount = this.unlockedMoments.size;
    const totalMachineLevels = SMART_MACHINES.reduce((sum, m) => sum + this.getMachineLevel(m.id), 0);
    const totalMachines = SMART_MACHINES.filter((m) => this.getMachineLevel(m.id) >= 1).length;
    const totalTrickLevels = this.pets.reduce(
      (sum, p) => sum + (p.mind?.getLearnedTricks ? p.mind.getLearnedTricks().reduce((ts, t) => ts + t.level, 0) : 0),
      0
    );
    const stickersCount = this.unlockedStickers ? this.unlockedStickers.size : 0;
    const chaptersCount = this.completedChapters ? this.completedChapters.size : 0;

    const roomXp =
      (this.unlockedRooms.has('kitchen') ? 25 : 0) +
      (this.unlockedRooms.has('garden') ? 45 : 0) +
      (this.unlockedRooms.has('loft') ? 75 : 0) +
      (this.unlockedRooms.has('bedroom') ? 105 : 0) +
      (this.unlockedRooms.has('atelier') ? 140 : 0);

    const breakdown = {
      quests: completedQuests * 12,
      bonds: totalBondLevelsGained * 12,
      rooms: roomXp,
      furniture: extraFurniture * 14,
      adopted: adoptedCount * 35,
      music: extraTracks * 16,
      vet: totalCheckups * 10 + vaccinatedCount * 20,
      album: albumCount * 4 + momentsCount * 12,
      garden: this.gardenUpgraded ? 80 : 0,
      machines: totalMachineLevels * 45,
      tricks: totalTrickLevels * 10,
      stickers: stickersCount * 14,
      chapters: chaptersCount * 25
    };

    const xp = Object.values(breakdown).reduce((a, b) => a + b, 0);

    let currentLevel = HOUSE_LEVELS[0];
    let nextLevel = null;
    for (let i = 0; i < HOUSE_LEVELS.length; i++) {
      if (xp >= HOUSE_LEVELS[i].xp) {
        currentLevel = HOUSE_LEVELS[i];
        nextLevel = HOUSE_LEVELS[i + 1] || null;
      }
    }

    const isMaxLevel = !nextLevel;
    const levelSpan = nextLevel ? Math.max(1, nextLevel.xp - currentLevel.xp) : 1;
    const xpInLevel = nextLevel ? Math.max(0, xp - currentLevel.xp) : levelSpan;
    const progressPct = isMaxLevel ? 100 : clamp(Math.round((xpInLevel / levelSpan) * 100), 0, 100);

    const makeMilestone = (id, icon, title, detail, current, target, action = null) => {
      const safeTarget = Math.max(1, target);
      const safeCurrent = clamp(current, 0, safeTarget);
      return {
        id,
        icon,
        title,
        detail,
        done: safeCurrent >= safeTarget,
        current: safeCurrent,
        target: safeTarget,
        progressPct: Math.round((safeCurrent / safeTarget) * 100),
        action
      };
    };

    const milestones = [
      makeMilestone(
        'first_quest',
        '📋',
        'Ersten Wusel-Wunsch erfüllen',
        'Schaltet den Garten-Walzer frei & bringt Pfoten-Taler',
        completedQuests,
        1,
        { type: 'modal', target: 'quests' }
      ),
      makeMilestone(
        'bond_lv2',
        '💛',
        'Bindungs-Level 2 erreichen',
        'Streichle, bürste & spiele mit deinem Lieblingstier',
        maxBondLevel,
        2,
        { type: 'pet', target: this.pets[0]?.id || 'momo' }
      ),
      makeMilestone(
        'vaccinate_all',
        '🛡️',
        'Alle Tiere impfen lassen',
        'Dr. Sonnenschein schützt deine Bande vor Schlappheit & Schnupfen',
        vaccinatedCount,
        Math.max(1, this.pets.length),
        { type: 'vet', target: this.pets.find((p) => !p.mind?.vaccinated)?.id || this.pets[0]?.id || 'momo' }
      ),
      makeMilestone(
        'unlock_loft',
        '✨',
        'Kuschel-Dachboden freischalten',
        `1. Stock mit Tipi, Spieluhr & Spielbogen (${ROOMS.loft.unlockCost} 🪙)`,
        this.unlockedRooms.has('loft') ? 1 : 0,
        1,
        { type: 'unlockRoom', target: 'loft' }
      ),
      makeMilestone(
        'adopt_4th',
        '🐾',
        'Ein 4. Haustier adoptieren',
        'Hol dir z. B. Hamster Keks, Lotti oder Pip ins Haus',
        this.pets.length,
        4,
        { type: 'modal', target: 'adopt' }
      ),
      makeMilestone(
        'decorate_8',
        '🛋️',
        'Haus liebevoll einrichten (8 Möbel)',
        'Stelle 2 neue Möbelstücke aus dem Shop auf',
        this.furniture.length,
        8,
        { type: 'modal', target: 'shop' }
      ),
      makeMilestone(
        'first_machine',
        '🤖',
        'Erste Smart-Helfer-Maschine bauen',
        'Baue deinen ersten automatischen Haus-Helfer (Futterspender, Brummi & mehr)',
        totalMachines,
        1,
        { type: 'modal', target: 'machines' }
      ),
      makeMilestone(
        'three_machines',
        '⚙️',
        '3 Helfer-Maschinen im Haus',
        'Rüste dein Tierparadies mit 3 verschiedenen Smart-Helfer-Maschinen aus',
        totalMachines,
        3,
        { type: 'modal', target: 'machines' }
      ),
      makeMilestone(
        'unlock_bedroom',
        '🛏️',
        'Traum-Schlafzimmer (2. Stock) öffnen',
        `Himmelbett & Geheimer Socken-Schrank (${ROOMS.bedroom.unlockCost} 🪙)`,
        this.unlockedRooms.has('bedroom') ? 1 : 0,
        1,
        { type: 'unlockRoom', target: 'bedroom' }
      ),
      makeMilestone(
        'unlock_atelier',
        '🫧',
        'Seifenblasen-Atelier (2. Stock) öffnen',
        `Seifenblasen-Maschine, Klettersteg & Teleskop (${ROOMS.atelier.unlockCost} 🪙)`,
        this.unlockedRooms.has('atelier') ? 1 : 0,
        1,
        { type: 'unlockRoom', target: 'atelier' }
      ),
      makeMilestone(
        'garden_upgrade',
        '🏮',
        'Baumhaus & Teich-Pavillon bauen',
        `Garten-Upgrade für mehr Schätze & Laternen (${GARDEN_UPGRADE.cost} 🪙)`,
        this.gardenUpgraded ? 1 : 0,
        1,
        { type: 'modal', target: 'progress' }
      ),
      makeMilestone(
        'all_music',
        '🎵',
        'Alle 8 Jukebox-Stücke sammeln',
        'Fülle dein ganzes Haus mit wunderbarer Musik',
        this.unlockedTracks.size,
        Math.max(1, getMusicTrackCatalog().length),
        { type: 'modal', target: 'music' }
      ),
      makeMilestone(
        'moments_5',
        '📸',
        '5 Besondere Album-Momente sammeln',
        'Entdecke Karton-König, Milchtritt, Bauchkraulen & mehr',
        momentsCount,
        5,
        { type: 'modal', target: 'album' }
      )
    ];

    const nextMilestone =
      milestones.find((m) => !m.done) || {
        id: 'paradies_complete',
        icon: '🌟',
        title: 'Tierparadies vollendet!',
        detail: 'Alle großen Meilensteine erreicht – genieße die Zeit mit deiner Bande!',
        done: true,
        current: 1,
        target: 1,
        progressPct: 100,
        action: null
      };

    return {
      level: currentLevel.level,
      title: currentLevel.title,
      icon: currentLevel.icon,
      rewardHint: currentLevel.rewardHint,
      xp,
      currentLevelXp: currentLevel.xp,
      nextLevelXp: nextLevel ? nextLevel.xp : currentLevel.xp,
      xpInLevel,
      xpNeededForNext: nextLevel ? Math.max(0, nextLevel.xp - xp) : 0,
      progressPct,
      isMaxLevel,
      nextLevel,
      nextMilestone,
      milestones,
      breakdown
    };
  }

  getProgressSummary() {
    return this.getHouseProgress();
  }

  checkHouseLevelUp({ silent = false } = {}) {
    const prog = this.getProgressSummary();
    const currentLvl = prog?.level || 1;
    const prevLvl = Math.max(1, Math.floor(this._claimedHouseLevel || 1));
    if (currentLvl <= prevLvl) return null;

    let lastGift = null;
    for (let lvl = prevLvl + 1; lvl <= currentLvl; lvl++) {
      this._claimedHouseLevel = lvl;
      if (silent) continue;

      const giftCfg = HOUSE_LEVEL_GIFTS[lvl] || { coins: 50, bells: 1, bonusAccessory: null };
      const lvlDef = HOUSE_LEVELS.find((l) => l.level === lvl) || prog;
      const coins = giftCfg.coins || 0;
      const bells = giftCfg.bells || 0;
      let bonusAccessory = null;

      if (coins > 0) this.coins += coins;
      if (bells > 0) this.bells += bells;
      if (giftCfg.bonusAccessory) {
        if (!this.ownedAccessories.has(giftCfg.bonusAccessory)) {
          this.ownedAccessories.add(giftCfg.bonusAccessory);
        }
        bonusAccessory = giftCfg.bonusAccessory;
      }

      const accMeta = bonusAccessory ? (PET_ACCESSORY_MAP.get(bonusAccessory) || SHOP_ITEM_MAP.get(bonusAccessory)) : null;
      const accLabel = accMeta ? ` + Gratis-Accessoire ${accMeta.icon || '🎀'} ${accMeta.name}` : '';
      this._addJournal(
        lvlDef.icon || '🌟',
        `Haus-Stufe ${lvl} („${lvlDef.title}“) erreicht! Geschenk: +${coins} 🪙 +${bells} 🔔${accLabel}!`
      );
      this.emit('coinGain', {
        amount: coins,
        bells,
        reason: `Haus-Stufe ${lvl}: ${lvlDef.title}`
      });
      lastGift = {
        level: lvl,
        title: lvlDef.title,
        icon: lvlDef.icon || '🌟',
        coins,
        bells,
        bonusAccessory
      };
      this.emit('houseLevelGift', lastGift);
      this.emit('houseLevelUp', lastGift);
    }

    if (lastGift) {
      this.emit('stateChanged', { reason: 'houseLevelGift', level: lastGift.level });
      this.save();
    }
    return lastGift;
  }

  // ---------------------------------------------------------------------------
  // Versteckspiel-Mini-Loop („Wo hat sich [Tier] versteckt?“)
  // ---------------------------------------------------------------------------
  startHideAndSeek(petId = null) {
    if (this.activeHideAndSeek) {
      return { ok: false, reason: 'already_active', hideAndSeek: this.activeHideAndSeek };
    }

    const unlockedSpots = (HIDE_SPOTS || []).filter((s) => this.unlockedRooms.has(s.room));
    if (unlockedSpots.length === 0) {
      return { ok: false, reason: 'no_spots' };
    }

    const ineligibleStates = new Set(['sleep', 'carried', 'petted', 'belly', 'stairs', 'jump', 'hiding']);
    let pet = null;
    if (petId) {
      const candidate = this.getPetById(petId);
      if (candidate && candidate.state !== 'carried') {
        pet = candidate;
      }
    } else {
      const awake = this.pets.filter((p) => p && !ineligibleStates.has(p.state) && !this._isRoboVacRider(p));
      pet = pickRandom(awake);
    }
    if (!pet) {
      return { ok: false, reason: 'no_pet_available' };
    }

    const petFloorY = ROOMS[pet.room]?.floorY ?? 0;
    const neighborRooms = new Set(
      (ROOM_GRAPH[pet.room] || []).filter(
        (rId) => this.unlockedRooms.has(rId) && Math.abs((ROOMS[rId]?.floorY ?? 0) - petFloorY) < 0.5
      )
    );
    const preferredSpots = unlockedSpots.filter((s) => s.room === pet.room || neighborRooms.has(s.room));
    const spot = pickRandom(preferredSpots.length > 0 ? preferredSpots : unlockedSpots);
    if (!spot) {
      return { ok: false, reason: 'no_spots' };
    }

    // Tier sauber aus aktuellem Möbel/Weg lösen und ins gemütliche Versteck schicken
    this._clearElevationRef(pet);
    this._releaseFurniture(pet);
    if (this.roboVacState?.riderPetId === pet.id) {
      this._dismountRoboVacRider(pet, false);
    }
    pet.waypoints = [];
    pet._climbPlan = null;
    pet._poseGlide = null;
    pet._jumpData = null;
    pet._activeAction = null;
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.room = spot.room;
    pet.x = spot.x;
    pet.y = spot.y;
    pet.z = spot.z;
    pet.state = 'hiding';
    pet.stateTimer = 95;
    pet.actionLabel = `Versteckt sich kichernd (${spot.label})`;
    pet.reason = 'Spielt Versteckspiel – findest du es?';
    this._setThought(pet, '🙈', 'Psst… findest du mich?', 4.6);

    const hs = {
      petId: pet.id,
      petName: pet.name,
      room: spot.room,
      spotId: spot.id,
      label: spot.label,
      hint: spot.hint,
      x: spot.x,
      y: spot.y,
      z: spot.z,
      startedAt: this.time,
      expiresAt: this.time + 95
    };
    this.activeHideAndSeek = hs;

    this._addJournal('🙈', `Versteckspiel! ${pet.name} hat sich irgendwo versteckt – ${spot.hint}`);
    this.emit('hideAndSeekStarted', { ...hs });
    this.emit('stateChanged', { reason: 'hideAndSeekStarted', petId: pet.id, room: spot.room });
    return { ok: true, hideAndSeek: hs };
  }

  tryFindHiddenPet(x, y, z, roomId = null, clickedPetId = null) {
    if (!this.activeHideAndSeek) {
      return { ok: false, reason: 'none_active' };
    }
    const hs = this.activeHideAndSeek;
    const pet = this.getPetById(hs.petId);

    const directHit = Boolean(clickedPetId && clickedPetId === hs.petId);
    let coordHit = false;
    if (!directHit && Number.isFinite(x) && Number.isFinite(z)) {
      const sameRoom = !roomId || roomId === hs.room;
      if (sameRoom) {
        const dSpot = distXZ(x, z, hs.x, hs.z);
        const dPet = pet ? distXZ(x, z, pet.x, pet.z) : Infinity;
        const dyOk = !Number.isFinite(y) || Math.abs(y - hs.y) < 2.2;
        if (dyOk && Math.min(dSpot, dPet) < 1.65) {
          coordHit = true;
        }
      }
    }

    if (!directHit && !coordHit) {
      return { ok: false, reason: 'miss' };
    }

    this.activeHideAndSeek = null;
    this._nextHideAndSeekAt = this.time + 210;
    this.hideAndSeekFoundCount = Math.max(0, Math.floor(this.hideAndSeekFoundCount || 0)) + 1;

    const coins = Math.floor(randRange(26, 43));
    const bells = this.hideAndSeekFoundCount % 3 === 0 ? 1 : 0;
    this.coins += coins;
    if (bells > 0) this.bells += bells;

    if (pet) {
      const safePos = this._clampSafeFloorWithFurniture(
        hs.room,
        hs.x,
        hs.z,
        SPECIES[pet.species]?.size ?? 0.45
      );
      pet.room = hs.room;
      pet.x = safePos.x;
      pet.z = safePos.z;
      pet.y = getFloorHeightAt(hs.room, safePos.x, safePos.z, null);
      pet.state = 'binky';
      pet.stateTimer = 2.4;
      pet.jumpY = 0.45;
      pet.squash = 1.24;
      pet.actionLabel = 'Springt jubelnd aus dem Versteck!';
      pet.reason = 'Wurde beim Versteckspiel gefunden und freut sich riesig!';
      pet.mind.addBond(6);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.16, 0.16, 1.0);
      pet.mind.play = clamp(pet.mind.play + 0.15, 0.1, 1.0);
      this._setThought(pet, '🎉', 'Hihi, du hast mich gefunden!! 💕', 5.2);
      this._addPetLog(pet, '🙈', `Wurde beim Versteckspiel (${hs.label}) gefunden!`);
      this._syncPetExpression(pet);
    }

    const result = {
      ok: true,
      petId: hs.petId,
      petName: hs.petName,
      coins,
      bells,
      x: hs.x,
      y: hs.y,
      z: hs.z,
      count: this.hideAndSeekFoundCount
    };

    this.emit('particles', { kind: 'confetti', x: hs.x, y: hs.y + 0.55, z: hs.z, count: 18 });
    this.emit('coinGain', {
      amount: coins,
      bells,
      reason: `Versteckspiel mit ${hs.petName}`,
      x: hs.x,
      y: hs.y + 0.65,
      z: hs.z
    });
    const bellTxt = bells > 0 ? ` +${bells} 🔔` : '';
    this._addJournal('🎉', `Gefunden! ${hs.petName} sprang jubelnd hervor (${hs.label})! (+${coins} 🪙${bellTxt})`);
    this.emit('hideAndSeekFound', result);
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'hideAndSeekFound', petId: hs.petId, count: this.hideAndSeekFoundCount });
    this.save();
    return result;
  }

  // ---------------------------------------------------------------------------
  // Nachbarschafts-Foto-Aufträge (`activePhotoCommission`)
  // ---------------------------------------------------------------------------
  _getEligiblePhotoCommissions() {
    return (PHOTO_COMMISSIONS || []).filter((c) => {
      if (c.requiresRoom && !this.unlockedRooms.has(c.requiresRoom)) return false;
      if (typeof c.minPets === 'number' && this.pets.length < c.minPets) return false;
      return true;
    });
  }

  _pickNextPhotoCommission(excludeId = null) {
    const eligible = this._getEligiblePhotoCommissions();
    if (eligible.length === 0) {
      this.activePhotoCommission = null;
      return null;
    }
    const pool = excludeId && eligible.length > 1
      ? eligible.filter((c) => c.id !== excludeId)
      : eligible;
    const picked = pickRandom(pool) || eligible[0];
    this.activePhotoCommission = { ...picked };
    return this.activePhotoCommission;
  }

  _ensurePhotoCommission() {
    const eligible = this._getEligiblePhotoCommissions();
    if (
      this.activePhotoCommission &&
      eligible.some((c) => c.id === this.activePhotoCommission.id)
    ) {
      return this.activePhotoCommission;
    }
    return this._pickNextPhotoCommission(this.activePhotoCommission?.id || null);
  }

  _doesPhotoMatchCommission(commission, shotPets, cameraFocusRoom) {
    if (!commission || !Array.isArray(shotPets) || shotPets.length === 0) return false;
    switch (commission.checkKind) {
      case 'happy':
        return shotPets.some((p) => (p.mind?.happiness ?? 0) >= 0.62);
      case 'elevated':
        return shotPets.some(
          (p) => Boolean(p.elevatedSpot) || p.y > (ROOMS[p.room]?.floorY ?? 0) + 0.22
        );
      case 'accessory':
        return shotPets.some((p) => Boolean(p.accessory));
      case 'room_kitchen':
        return shotPets.some((p) => p.room === 'kitchen') || (cameraFocusRoom === 'kitchen' && shotPets.length > 0);
      case 'room_garden':
        return shotPets.some((p) => p.room === 'garden') || (cameraFocusRoom === 'garden' && shotPets.length > 0);
      case 'duo':
        return shotPets.length >= 2;
      case 'room_loft':
        return shotPets.some((p) => p.room === 'loft') || (cameraFocusRoom === 'loft' && shotPets.length > 0);
      case 'sleep':
        return shotPets.some((p) => p.state === 'sleep');
      default:
        return false;
    }
  }

  getHouseholdAlerts() {
    const alerts = [];

    // 1. Kranke oder träge Tiere (höchste Priorität!)
    for (const pet of this.pets) {
      const cond = pet.mind?.condition;
      if (this._isMinorAilment(cond)) {
        const meta = VET_CONDITIONS[cond];
        alerts.push({
          id: `sick_${pet.id}`,
          severity: 'urgent',
          icon: meta?.icon || '🩺',
          label: `${pet.name}: ${meta?.shortLabel || 'Kränkelt'}`,
          detail: meta?.desc || 'Dr. Sonnenschein kann sanft helfen!',
          action: { type: 'vet', target: pet.id }
        });
      } else if (pet.mind?.isLethargic) {
        alerts.push({
          id: `lethargic_${pet.id}`,
          severity: 'urgent',
          icon: '🥱',
          label: `${pet.name} wirkt schlapp & träge`,
          detail: 'Abwehrkräfte geschwächt – Checkup oder Impfung bei Dr. Sonnenschein hilft!',
          action: { type: 'vet', target: pet.id }
        });
      }
    }

    // 2. Leere / fast leere Futter- oder Wassernäpfe (nur wenn Küche offen!)
    if (this.unlockedRooms.has('kitchen')) {
      const foodLow = this.bowls.food < 0.18;
      const waterLow = this.bowls.water < 0.18;
      if (foodLow || waterLow) {
        const both = foodLow && waterLow;
        const isUrgent = this.bowls.food < 0.08 || this.bowls.water < 0.08;
        alerts.push({
          id: 'bowls_low',
          severity: isUrgent ? 'urgent' : 'warn',
          icon: both ? '🍽️' : foodLow ? '🍲' : '💧',
          label: both ? 'Futter & Wasser fast leer!' : foodLow ? 'Futternapf ist leer!' : 'Wassernapf ist leer!',
          detail: 'In der Küche warten hungrige Näpfe aufs Auffüllen.',
          action: { type: 'focusBowl', target: 'kitchen' }
        });
      }
    }

    // 3. Dreckiges Katzenklo (nur wenn Küche offen!)
    if (this.unlockedRooms.has('kitchen') && this.litterDirt >= 0.55) {
      alerts.push({
        id: 'litter_dirty',
        severity: this.litterDirt >= 0.78 ? 'urgent' : 'warn',
        icon: '🧹',
        label: this.litterDirt >= 0.78 ? 'Katzenklo dringend säubern!' : 'Katzenklo wird schmutzig',
        detail: 'Ein sauberes Kistchen hebt Hygiene & Laune sofort (+5 🪙).',
        action: { type: 'focusLitter', target: 'living' }
      });
    }

    // 4. Küchen-Saustall / zerbrochene Gläser / Rasenlöcher (nur in freigeschalteten Räumen!)
    for (const prop of (this.mischiefProps || []).filter((p) => this.unlockedRooms.has(p.room)).slice(0, 3)) {
      const propLabel =
        prop.kind === 'glass'
          ? 'Umgestoßenes Wasserglas'
          : prop.kind === 'kibbleMess'
            ? 'Futterkrümel in der Küche'
            : prop.kind === 'mudPrints'
              ? 'Matsch-Pfotenabdrücke'
              : 'Kleines Rasenloch im Garten';
      const propIcon =
        prop.kind === 'glass' ? '🥛' : prop.kind === 'kibbleMess' ? '🧹' : prop.kind === 'mudPrints' ? '🐾' : '🕳️';
      alerts.push({
        id: `prop_${prop.id}`,
        severity: 'warn',
        icon: propIcon,
        label: propLabel,
        detail: `In ${ROOMS[prop.room]?.name || prop.room} aufräumen (+2–3 🪙).`,
        action: { type: 'room', target: prop.room }
      });
    }

    // 5. Aktiver Tier-Unfug
    for (const pet of this.pets) {
      if (pet.mischief) {
        alerts.push({
          id: `mischief_${pet.id}`,
          severity: 'warn',
          icon: '☝️',
          label: `${pet.name} stellt gerade Unfug an!`,
          detail: pet.mischief.label || 'Sanft ermahnen verbessert die Manieren!',
          action: { type: 'pet', target: pet.id }
        });
      }
    }

    // 6. Fällige Vorsorge-Checkups & fehlende Impfungen (während Onboarding sanft pausiert!)
    if (!this._isOnboardingProtected()) {
      for (const pet of this.pets) {
        if (pet.mind?.condition === 'checkupDue') {
          alerts.push({
            id: `checkup_${pet.id}`,
            severity: 'warn',
            icon: '🩺',
            label: `${pet.name}: Checkup fällig`,
            detail: 'Dr. Sonnenschein empfiehlt eine kurze Routine-Kontrolle.',
            action: { type: 'vet', target: pet.id }
          });
        } else if (!pet.mind?.vaccinated) {
          alerts.push({
            id: `unvax_${pet.id}`,
            severity: (pet.mind?.immunity ?? 1) < 0.55 ? 'warn' : 'info',
            icon: '💉',
            label: `${pet.name} ist noch ungeimpft`,
            detail: 'Schutzimpfung (25 🪙) stärkt die Abwehrkräfte dauerhaft.',
            action: { type: 'vet', target: pet.id }
          });
        }
      }
    }

    // 7. Spürbar hungrige, durstige, schläfrige, traurige oder ungebürstete Tiere (früh & klar sichtbar!)
    for (const pet of this.pets) {
      const m = pet.mind;
      if (!m) continue;
      if (m.hunger > 0.60) {
        alerts.push({
          id: `hungry_${pet.id}`,
          severity: m.hunger > 0.78 || this.bowls.food < 0.12 ? 'urgent' : 'warn',
          icon: '🍤',
          label: `${pet.name} hat Hunger`,
          detail: 'Wirf ein Leckerli oder fülle den Napf in der Küche!',
          action: { type: 'pet', target: pet.id }
        });
      } else if (m.thirst > 0.60) {
        alerts.push({
          id: `thirsty_${pet.id}`,
          severity: m.thirst > 0.78 || this.bowls.water < 0.12 ? 'urgent' : 'warn',
          icon: '💧',
          label: `${pet.name} hat Durst`,
          detail: 'Frisches Wasser in der Küche hilft sofort.',
          action: { type: 'pet', target: pet.id }
        });
      } else if (m.happiness < 0.42 || (m.neglectLevel || 0) >= 0.42) {
        alerts.push({
          id: `sad_${pet.id}`,
          severity: 'warn',
          icon: '😢',
          label: `${pet.name} wirkt traurig`,
          detail: 'Streichle & spiele kurz – die Laune erholt sich rasch!',
          action: { type: 'pet', target: pet.id }
        });
      } else if (m.hygiene < 0.35) {
        alerts.push({
          id: `fur_${pet.id}`,
          severity: 'warn',
          icon: '🪮',
          label: `${pet.name} möchte gebürstet werden`,
          detail: 'Das Fell ist zerzaust – die Bürste wirkt Wunder!',
          action: { type: 'pet', target: pet.id }
        });
      } else if (m.energy < 0.30 && pet.state !== 'sleep') {
        alerts.push({
          id: `sleepy_${pet.id}`,
          severity: m.energy < 0.20 ? 'warn' : 'info',
          icon: '😴',
          label: `${pet.name} ist müde & schläfrig`,
          detail: 'Gähnt gemütlich und freut sich über ein ruhiges Plätzchen.',
          action: { type: 'pet', target: pet.id }
        });
      }
    }

    // 8. Ungelesene Nachbarschafts-Post (nach dem Einzug)
    if (!this._isOnboardingProtected() && this.neighborhood?.mailbox?.hasUnreadMail) {
      alerts.push({
        id: 'unread_mail',
        severity: 'info',
        icon: '📬',
        label: 'Neue Post im Briefkasten!',
        detail: 'Opa Emil hat eine liebe Postkarte mit Talern gebracht.',
        action: { type: 'focusMailbox', target: 'living' }
      });
    }

    // 9. Freischaltbereite neue Zimmer (genug Taler + Raum- & Hausstufen-Voraussetzung erfüllt!)
    for (const roomId of ['kitchen', 'garden', 'loft', 'bedroom', 'atelier']) {
      if (this.unlockedRooms.has(roomId)) continue;
      const room = ROOMS[roomId];
      if (!room) continue;
      if (this.canUnlockRoom(roomId)) {
        alerts.push({
          id: `unlock_ready_${roomId}`,
          severity: 'info',
          icon: room.icon || '✨',
          label: `${room.name} bereit zum Freischalten!`,
          detail: `Du hast genug Taler (${room.unlockCost} 🪙) für das neue Zimmer!`,
          action: { type: 'modal', target: 'progress' }
        });
      }
    }

    if (alerts.length === 0) {
      return [
        {
          id: 'all_good',
          severity: 'good',
          icon: '✨',
          label: 'Alles bestens!',
          detail: 'Alle Tiere sind versorgt & fröhlich.'
        }
      ];
    }

    const order = { urgent: 0, warn: 1, info: 2, good: 3 };
    alerts.sort((a, b) => (order[a.severity] ?? 3) - (order[b.severity] ?? 3));
    return alerts;
  }

  getPetCareSummary(petOrId) {
    const pet = typeof petOrId === 'string' ? this.getPetById(petOrId) : petOrId;
    if (!pet || !pet.mind) return null;
    const mind = pet.mind;

    const mkBar = (id, label, icon, value, warnAt = 0.35, urgentAt = 0.2) => {
      const v = Math.round(clamp(Number.isFinite(value) ? value : 0.5, 0, 1) * 1000) / 1000;
      const pct = Math.round(v * 100);
      const status = v <= urgentAt ? 'urgent' : v <= warnAt ? 'warn' : 'ok';
      return { id, label, icon, value: v, pct, status };
    };

    const coreNeeds = [
      mkBar('hunger', 'Sattheit', '🍲', 1 - mind.hunger, 0.32, 0.20),
      mkBar('thirst', 'Wasser', '💧', 1 - mind.thirst, 0.32, 0.20),
      mkBar('hygiene', 'Toilette', '🫧', 1 - mind.bowel, 0.32, 0.20),
      mkBar('energy', 'Energie', '⚡', mind.energy, 0.30, 0.18)
    ];

    const wellbeingNeeds = [
      mkBar('grooming', 'Fellpflege', '🪮', mind.hygiene, 0.36, 0.22),
      mkBar('mood', 'Freude', '💕', mind.happiness, 0.45, 0.32),
      mkBar('play', 'Spiellust', '🧶', mind.play, 0.22, 0.10),
      mkBar('calm', 'Entspannung', '🌿', 1 - mind.solitude, 0.35, 0.22)
    ];

    const warnings = mind.getCareWarnings({
      foodBowl: this.bowls.food,
      waterBowl: this.bowls.water,
      litterDirt: this.litterDirt
    });

    return {
      petId: pet.id,
      name: pet.name,
      species: pet.species,
      room: pet.room,
      coreNeeds,
      wellbeingNeeds,
      warnings,
      health: mind.getHealthSummary(),
      manners: {
        value: mind.manners,
        pct: Math.round(clamp(mind.manners, 0, 1) * 100),
        label: mind.getMannersLabel(),
        scoldCount: mind.scoldCount || 0
      },
      traits: {
        axes: mind.getPersonalityAxes(),
        speciesTraits: mind.getSpeciesTraitsSummary(),
        quirks: [...mind.quirks],
        topLikes: mind.getTopLikes()
      }
    };
  }

  unlockGardenUpgrade() {
    if (this.gardenUpgraded) return { ok: false, reason: 'already_upgraded' };
    if (!this.unlockedRooms.has('garden')) {
      return {
        ok: false,
        reason: 'requires_room',
        requiresRoom: 'garden',
        message: 'Schalte zuerst den Sonnengarten frei!'
      };
    }
    if (this.coins < GARDEN_UPGRADE.cost) {
      return {
        ok: false,
        reason: 'insufficient_coins',
        cost: GARDEN_UPGRADE.cost,
        message: `Noch ${Math.ceil(GARDEN_UPGRADE.cost - this.coins)} Pfoten-Taler nötig!`
      };
    }

    this.coins -= GARDEN_UPGRADE.cost;
    this.gardenUpgraded = true;

    this._spawnTreasureAt('garden', 10.6, 1.8, 'gift', 16, false);
    this._spawnTreasureAt('garden', 12.8, 2.5, 'coin', 10, false);

    this._addJournal('🏮', `${GARDEN_UPGRADE.name} erstrahlt jetzt im Sonnengarten!`);
    this.emit('roomUnlocked', { roomId: 'garden', upgrade: GARDEN_UPGRADE.id, unlockedRooms: [...this.unlockedRooms] });
    this.checkStoryChapters();
    this.emit('stateChanged', { reason: 'gardenUpgraded' });
    this.save();
    return { ok: true };
  }

  savePhoto(dataUrl, cameraFocusRoom = 'living', visiblePetIds = []) {
    const idSet = new Set(Array.isArray(visiblePetIds) ? visiblePetIds : []);
    let shotPets = this.pets.filter((p) => idSet.has(p.id));
    if (shotPets.length === 0 && cameraFocusRoom) {
      shotPets = this.pets.filter((p) => p.room === cameraFocusRoom);
    }

    let stars = 1;
    let coins = 5;
    let highlightTitle = null;
    const bonusReasons = [];

    if (shotPets.length >= 1) {
      stars = 2;
      coins = 6;
    }
    if (shotPets.length >= 2) {
      stars = 3;
      coins = 7;
      highlightTitle = 'Gruppenbild voller Herz';
      bonusReasons.push(`${shotPets.length} Tiere im Bild`);
    }

    for (const pet of shotPets) {
      const furn = pet.onFurnitureUid ? this.getFurnitureByUid(pet.onFurnitureUid) : null;
      if (furn && furn.itemId === 'cardboardBox') {
        stars = 3;
        coins += 1;
        highlightTitle = `${pet.name} im Pappkarton!`;
        bonusReasons.push('Karton-Bonus');
      } else if (pet.state === 'zoomies' || pet.state === 'gallop') {
        stars = 3;
        coins += 1;
        highlightTitle = `${pet.name} im Flitz-Galopp!`;
        bonusReasons.push('Zoomie-Bonus');
      } else if (pet.state === 'cuddle' || pet.state === 'belly' || pet.state === 'mutualGroom' || pet.state === 'submit' || pet.state === 'knead') {
        stars = 3;
        coins += 1;
        if (!highlightTitle) highlightTitle = `Herzensmoment mit ${pet.name}`;
        bonusReasons.push('Herz-Bonus');
      } else if (
        pet.state === 'stretch' ||
        pet.state === 'archBack' ||
        pet.state === 'playBow' ||
        pet.state === 'tailChase' ||
        pet.state === 'requestPlayer' ||
        pet.state === 'wallReach' ||
        pet.state === 'binky' ||
        pet.state === 'standUp' ||
        pet.state === 'sing' ||
        pet.state === 'shakeOff'
      ) {
        stars = 3;
        coins += 1;
        if (!highlightTitle) highlightTitle = `${pet.name} in perfekter Pose!`;
        bonusReasons.push('Ausdrucks-Bonus');
      } else if (pet.elevatedSpot) {
        stars = 3;
        coins += 1;
        if (!highlightTitle) highlightTitle = `${pet.name} (${pet.elevatedSpot.label})`;
        bonusReasons.push('Aussichts-Bonus');
      } else if (pet.state === 'chaseButterfly' || pet.state === 'dig') {
        stars = Math.max(stars, 2);
        coins += 1;
        bonusReasons.push('Garten-Abenteuer');
      }
    }

    stars = clamp(stars, 1, 3);
    coins = clamp(coins, 5, 9);

    const roomName = ROOMS[cameraFocusRoom]?.name || 'Schnurr & Wusel';
    const petNames = shotPets.map((p) => p.name);
    const title =
      highlightTitle ||
      (petNames.length === 1
        ? `Porträt von ${petNames[0]}`
        : petNames.length > 1
          ? `${petNames.slice(0, 2).join(' & ')}`
          : `Gemütliches ${roomName}`);

    const subtitle =
      bonusReasons.length > 0
        ? `${roomName} · ${bonusReasons.slice(0, 2).join(' + ')}`
        : `${roomName} · ${formatGameTime(this.hour)} Uhr`;

    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}. · ${formatGameTime(this.hour)}`;

    // Anti-Spam: Foto-Münzbonus & Foto-Quest höchstens alle 60 Sekunden (Polaroids ins Album gehen immer!)
    const photoCooldownSec = 60.0;
    const elapsedSincePhotoReward = this.time - (this._lastPhotoRewardAt ?? -60);
    const canRewardPhoto = elapsedSincePhotoReward >= photoCooldownSec;
    const awardedCoins = canRewardPhoto ? coins : 0;
    const rewardCooldownLeft = canRewardPhoto ? 0 : Math.ceil(photoCooldownSec - elapsedSincePhotoReward);

    const photo = {
      id: uid('photo'),
      dataUrl: typeof dataUrl === 'string' ? dataUrl : '',
      title,
      subtitle,
      stars,
      coins: awardedCoins,
      rewardCooldownLeft,
      dateStr,
      petsInShot: petNames
    };

    this.album.unshift(photo);
    if (this.album.length > 18) {
      this.album.length = 18;
    }

    if (awardedCoins > 0) {
      this._lastPhotoRewardAt = this.time;
      this.coins += awardedCoins;
      this.emit('coinGain', { amount: awardedCoins, reason: `Polaroid: ${title}` });
      this.recordQuestEvent('photo', 1);
    }

    // Aktiven Nachbarschafts-Foto-Auftrag prüfen & belohnen!
    this._ensurePhotoCommission();
    const activeComm = this.activePhotoCommission;
    if (activeComm && this._doesPhotoMatchCommission(activeComm, shotPets, cameraFocusRoom)) {
      photo.commissionTitle = activeComm.title;
      photo.commissionFrom = activeComm.from;
      photo.commissionId = activeComm.id;
      this.completedPhotoCommissions = Math.max(0, Math.floor(this.completedPhotoCommissions || 0)) + 1;
      const commCoins = activeComm.rewardCoins || 30;
      const bonusBellEvery3 = this.completedPhotoCommissions % 3 === 0 ? 1 : 0;
      const commBells = Math.max(activeComm.rewardBells || 0, bonusBellEvery3);
      this.coins += commCoins;
      if (commBells > 0) this.bells += commBells;

      const completedCommission = { ...activeComm };
      this._pickNextPhotoCommission(completedCommission.id);

      this.emit('coinGain', {
        amount: commCoins,
        bells: commBells,
        reason: `Foto-Auftrag: ${completedCommission.title}`
      });
      const bellTxt = commBells > 0 ? ` +${commBells} 🔔` : '';
      this._addJournal(
        '📸',
        `Foto-Auftrag von ${completedCommission.from} erfüllt: „${completedCommission.title}“ (+${commCoins} 🪙${bellTxt})!`
      );
      this.emit('photoCommissionCompleted', {
        commission: completedCommission,
        coins: commCoins,
        bells: commBells,
        nextCommission: this.activePhotoCommission,
        completedCount: this.completedPhotoCommissions
      });
    }

    this.emit('photoSaved', { photo });
    this._addJournal('📸', `Neues Polaroid geknipst: „${title}“ (${'★'.repeat(stars)})!`);
    this.unlockMoment('first_photo');
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'photoSaved' });
    this.save();
    return photo;
  }

  addDemoBells(amount = 5) {
    const safeAmt = Math.max(1, Math.floor(Number.isFinite(amount) ? amount : 5));
    this.bells += safeAmt;
    this.emit('coinGain', { amount: 0, bells: safeAmt, reason: 'Geschenk-Glöckchen' });
    this.emit('stateChanged', { reason: 'demoBells' });
    this.save();
    return this.bells;
  }

  setTimeMode(mode) {
    const valid = ['auto', 'morning', 'noon', 'dusk', 'night'];
    if (!valid.includes(mode)) return this.timeMode;
    this.timeMode = mode;
    if (mode === 'morning') this.hour = 8.5;
    else if (mode === 'noon') {
      this.hour = 13.0;
      for (const pet of this.pets) {
        if (pet.species === 'hamster' && pet.state !== 'sleep' && pet.state !== 'stairs' && pet.state !== 'jump') {
          pet._decideCooldown = 0.15;
          pet.stateTimer = Math.min(pet.stateTimer, 0.6);
        }
      }
    } else if (mode === 'dusk') this.hour = 18.75;
    else if (mode === 'night') {
      this.hour = 22.5;
      for (const pet of this.pets) {
        const isDaySleeper =
          pet.species === 'dog' ||
          pet.species === 'bird' ||
          (pet.species === 'cat' && !pet.mind.hasQuirk('nightOwl'));
        if (isDaySleeper && pet.state !== 'sleep' && pet.state !== 'stairs' && pet.state !== 'jump' && pet.state !== 'petted' && pet.state !== 'belly') {
          pet._decideCooldown = 0.15;
          pet.stateTimer = Math.min(pet.stateTimer, 0.5);
          if (pet.state === 'idle' || pet.state === 'walk' || pet.state === 'playObject') {
            pet.waypoints = [];
            pet._climbPlan = null;
            pet.state = 'idle';
            pet.stateTimer = 0;
          }
        } else if (pet.species === 'hamster' && pet.state === 'sleep') {
          pet.stateTimer = Math.min(pet.stateTimer, 0.5);
          pet._decideCooldown = 0.2;
        }
      }
    }
    this._syncAutoRoomLights();
    this.emit('stateChanged', { reason: 'timeMode', timeMode: this.timeMode, hour: this.hour });
    this.save();
    return this.timeMode;
  }

  _syncAutoRoomLights() {
    if (!this.roomLights || typeof this.roomLights !== 'object') {
      this.roomLights = { loft: true, bedroom: true, atelier: true };
    }
    if (!this._roomLightsManualOff || typeof this._roomLightsManualOff !== 'object') {
      this._roomLightsManualOff = { loft: false, bedroom: false, atelier: false };
    }
    const isNightish = this.timeMode === 'night' || this.timeMode === 'dusk' || this.hour >= 19 || this.hour < 6;
    const isMorning = this.timeMode !== 'night' && this.timeMode !== 'dusk' && this.hour >= 7.5 && this.hour < 19;

    if (isNightish && this._lastLightPhase !== 'night') {
      this._lastLightPhase = 'night';
      for (const roomId of UPPER_LIGHT_ROOMS) {
        if (!this.roomLights[roomId] && !this._roomLightsManualOff[roomId]) {
          this.roomLights[roomId] = true;
          this.emit('roomLightChanged', { roomId, on: true, auto: true });
        }
      }
    } else if (isMorning && this._lastLightPhase === 'night') {
      this._lastLightPhase = 'day';
      for (const roomId of UPPER_LIGHT_ROOMS) {
        this._roomLightsManualOff[roomId] = false;
        if (this.roomLights[roomId]) {
          this.roomLights[roomId] = false;
          this.emit('roomLightChanged', { roomId, on: false, auto: true });
        }
      }
    }
  }

  toggleRoomLight(roomId, forcedOn = null) {
    if (!UPPER_LIGHT_ROOMS.includes(roomId)) {
      return { ok: false, reason: 'invalid_room' };
    }
    if (!this.roomLights || typeof this.roomLights !== 'object') {
      this.roomLights = { loft: true, bedroom: true, atelier: true };
    }
    if (!this._roomLightsManualOff || typeof this._roomLightsManualOff !== 'object') {
      this._roomLightsManualOff = { loft: false, bedroom: false, atelier: false };
    }

    const on = typeof forcedOn === 'boolean' ? forcedOn : !this.roomLights[roomId];
    this.roomLights[roomId] = on;
    this._roomLightsManualOff[roomId] = !on;

    const isEveningOrNight = this.timeMode === 'night' || this.timeMode === 'dusk' || this.hour >= 18.5 || this.hour < 6.5;
    const reactedPets = [];

    for (const pet of this.pets) {
      const sameRoom = pet.room === roomId;
      const adjacent2nd =
        (roomId === 'bedroom' && pet.room === 'atelier') ||
        (roomId === 'atelier' && pet.room === 'bedroom');
      if (!sameRoom && !adjacent2nd) continue;
      if (pet.state === 'carried' || pet.state === 'stairs' || pet.state === 'jump') continue;

      if (on) {
        if (pet.state === 'sleep') {
          pet.squash = 0.92;
          pet.actionLabel = 'Blinzelt verschlafen ins Licht';
          pet.reason = 'Das Licht ging an – kurz verschlafen blinzeln!';
          this._setThought(pet, '💡', 'Hey, Licht aus, ich schlafe!', 4.8);
          this._addPetLog(pet, '💡', 'Blinzelte verschlafen auf, als das Licht angeschaltet wurde.');
          reactedPets.push({ petId: pet.id, reaction: 'sleepyBlink', on: true });
        } else {
          pet.squash = 1.08;
          pet.mind.happiness = clamp(pet.mind.happiness + 0.03, 0.16, 1.0);
          pet.actionLabel = 'Schaut neugierig zur warmen Lampe';
          pet.reason = 'Freut sich über das warme, gemütliche Lampenlicht';
          this._setThought(pet, '✨', 'Oh, jetzt wird\'s gemütlich hell!', 4.6);
          this._addPetLog(pet, '✨', 'Schaute neugierig hinauf, als das gemütliche Licht anging.');
          reactedPets.push({ petId: pet.id, reaction: 'curiousLight', on: true });
        }
      } else {
        const isPlayfulCat =
          pet.species === 'cat' &&
          pet.state !== 'sleep' &&
          ((pet.mind.energy >= 0.42 && pet.mind.play >= 0.38) || pet.mind.hasQuirk('nightOwl'));
        if (isPlayfulCat) {
          pet.squash = 1.1;
          pet.mind.play = clamp(pet.mind.play + 0.08, 0.08, 1.0);
          pet.actionLabel = 'Aktiviert im Dunkeln den Nacht-Pirschmodus!';
          pet.reason = 'Mit ausgeschaltetem Licht erwacht die echte Katzen-Nachtsicht';
          this._setThought(pet, '👀', 'Nacht-Pirschmodus an!', 4.8);
          this._addPetLog(pet, '👀', 'Schaltete im gedimmten Zimmer begeistert den Nacht-Pirschmodus ein!');
          reactedPets.push({ petId: pet.id, reaction: 'nightStalk', on: false });
        } else {
          pet.mind.solitude = clamp(pet.mind.solitude - 0.08, 0, 0.88);
          pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.16, 1.0);
          if (pet.state === 'sleep') {
            pet.stateTimer = Math.max(pet.stateTimer, 10.0);
          }
          pet.actionLabel = 'Kuschelt sich im Dunkeln zufrieden ein';
          pet.reason = 'Seufzt entspannt im gedimmten Licht und ruht sich wohlig aus';
          this._setThought(pet, '🌙', 'Perfekt zum Schlummern!', 4.8);
          this._addPetLog(pet, '🌙', 'Seufzte zufrieden im ausgeschalteten Licht und kuschelte sich tiefer ein.');
          reactedPets.push({ petId: pet.id, reaction: 'cozyDark', on: false });
        }
      }
      this._syncPetExpression(pet);
    }

    this.emit('roomLightChanged', { roomId, on, auto: false, isEveningOrNight, reactedPets });
    this.emit('stateChanged', { reason: 'roomLightChanged', roomId, on });
    this.save();
    return { ok: true, roomId, on, isEveningOrNight, reactedPets };
  }

  setWeather(weather) {
    if (weather === 'auto') {
      this.weatherMode = 'auto';
      this.weatherTimer = 90;
    } else if (WEATHERS.includes(weather)) {
      const prevWeather = this.weather;
      this.weatherMode = weather;
      this.weather = weather;
      if (weather === 'rain') {
        this._notifyRainShelter();
      } else if (weather === 'storm') {
        this._lightningTimer = randRange(7, 13);
        if (prevWeather !== 'storm') {
          this._addJournal('⛈️', 'Ein dramatisches Gewitter zieht auf – Blitze erhellen den Himmel!');
        }
        this._notifyStormShelter();
      }
    }
    this.emit('stateChanged', { reason: 'weather', weather: this.weather, weatherMode: this.weatherMode });
    this.save();
    return this.weather;
  }

  setSeasonMode(mode) {
    if (mode !== 'auto' && mode !== 'manual') return this.seasonMode;
    this.seasonMode = mode;
    if (mode === 'auto') {
      this._seasonTimer = 260;
    }
    this.emit('stateChanged', { reason: 'seasonMode', seasonMode: this.seasonMode, season: this.season });
    this.save();
    return this.seasonMode;
  }

  setSeason(season, options = {}) {
    if (season === 'auto') {
      this.setSeasonMode('auto');
      return this.season;
    }
    if (!SEASONS.includes(season)) return this.season;
    if (!options?.fromAuto) {
      this.seasonMode = 'manual';
    }
    const prevSeason = this.season;
    this.season = season;
    if (!this.seenSeasons) {
      this.seenSeasons = new Set();
    }
    this.seenSeasons.add(season);
    const meta = SEASON_META[season];

    if (prevSeason !== season) {
      const seasonLogs = {
        spring: 'Der Frühling zieht ein – erste zarte Blüten öffnen sich im Garten!',
        summer: 'Warmer Sommer! Die Sonne strahlt und unterm Apfelbaum lockt kühler Schatten.',
        autumn: 'Goldener Herbst! Ein bunter, raschelnder Blätterhaufen lädt zum Toben ein.',
        winter: 'Zauberhafter Winter! Frischer Tiefschnee glitzert im Garten.'
      };
      this._addJournal(meta.icon, seasonLogs[season] || `${meta.name} beginnt!`);
    }

    // Wachen Tieren einen sanften Neugier-Impuls geben, damit sie sofort auf die neue Jahreszeit reagieren!
    for (const pet of this.pets) {
      if (
        pet.state !== 'sleep' &&
        pet.state !== 'stairs' &&
        pet.state !== 'jump' &&
        pet.state !== 'petted' &&
        pet.state !== 'belly' &&
        pet.state !== 'eat' &&
        pet.state !== 'drink' &&
        pet.state !== 'toilet'
      ) {
        pet._decideCooldown = Math.min(pet._decideCooldown, 1.2);
      }
    }

    this.emit('seasonChanged', {
      season: this.season,
      meta,
      seasonMode: this.seasonMode,
      auto: Boolean(options?.fromAuto)
    });
    this.checkAllStickers();
    this.emit('stateChanged', { reason: 'season', season: this.season, meta, seasonMode: this.seasonMode });
    this.save();
    return this.season;
  }

  cycleSeason() {
    const idx = SEASONS.indexOf(this.season);
    const next = SEASONS[(idx + 1) % SEASONS.length];
    return this.setSeason(next, { fromAuto: false });
  }

  dismissAwayReport() {
    this.awayReport = null;
    this.emit('stateChanged', { reason: 'awayReportDismissed' });
  }

  // ---------------------------------------------------------------------------
  // Gemütliches Tierarzt- & Gesundheitssystem („Dr. Sonnenschein“)
  // ---------------------------------------------------------------------------
  _isMinorAilment(condition) {
    return condition === 'pawSplinter' || condition === 'sniffles' || condition === 'tummyAche';
  }

  _hasAnyMinorAilment() {
    return this.pets.some((p) => this._isMinorAilment(p.mind?.condition));
  }

  _canGetMinorAilment(pet) {
    if (this._isOnboardingProtected()) return false;
    if (!pet || !pet.mind) return false;
    if (this._isMinorAilment(pet.mind.condition)) return false;
    if (this.time < (this._globalAilmentCooldownUntil || 0)) return false;
    if (this.time < (pet._vetImmunityUntil || 0)) return false;
    if (this._hasAnyMinorAilment()) return false;
    return true;
  }

  _assignVetCondition(pet, conditionId) {
    const meta = VET_CONDITIONS[conditionId];
    if (!pet || !pet.mind || !meta) return false;

    pet.mind.condition = conditionId;
    if (this._isMinorAilment(conditionId)) {
      this._globalAilmentCooldownUntil = this.time + 420;
      pet.mind.health = clamp(
        Math.min(pet.mind.health, conditionId === 'tummyAche' ? 0.84 : 0.82),
        0.58,
        1.0
      );
    }

    if (conditionId === 'pawSplinter') {
      this._setThought(pet, '🩹', 'Au… kleiner Splitter in der Pfote! 🩹', 5.2);
      this._addPetLog(pet, '🩹', 'Hat sich beim Toben einen winzigen Splitter eingetreten – läuft ganz vorsichtig.');
      this._addJournal('🩹', `${pet.name} hat sich einen kleinen Splitter eingetreten – Dr. Sonnenschein kann sanft helfen!`);
    } else if (conditionId === 'sniffles') {
      this._setThought(pet, '🤧', 'Hatschi! Kleiner Schnupfen! 🤧', 5.2);
      this._addPetLog(pet, '🤧', 'Niest niedlich und sucht ein kuschelig warmes Plätzchen drinnen.');
      this._addJournal('🤧', `${pet.name} hat einen kleinen Schnupfen – ein warmer Kräutertee von Dr. Sonnenschein hilft!`);
    } else if (conditionId === 'tummyAche') {
      this._setThought(pet, '🫄', 'Grummel… mein Bäuchlein!', 5.2);
      this._addPetLog(pet, '🫄', 'Hat ein kleines Bauchgrummeln nach vielen Snacks und ruht sich kurz aus.');
      this._addJournal('🫄', `${pet.name} hat ein kleines Bauchgrummeln – sanfte Pflege von Dr. Sonnenschein tut gut!`);
    } else if (conditionId === 'checkupDue') {
      this._setThought(pet, '🩺', 'Zeit für einen kurzen Checkup bei Dr. Sonnenschein!', 4.8);
      this._addPetLog(pet, '🩺', 'Dr. Sonnenschein empfiehlt eine gemütliche Routine-Kontrolle.');
      this._addJournal('🩺', `Für ${pet.name} steht eine freundliche Routine-Kontrolle bei Dr. Sonnenschein an.`);
    }

    this._syncPetExpression(pet);
    this.emit('stateChanged', { reason: 'vetCondition', petId: pet.id, condition: conditionId });
    return true;
  }

  _tryTriggerPawSplinter(pet, chance = 0.018) {
    if (!this._canGetMinorAilment(pet)) return false;
    if (Math.random() < chance) {
      return this._assignVetCondition(pet, 'pawSplinter');
    }
    return false;
  }

  _sendPetToWarmIndoorSpot(pet) {
    if (!pet) return false;
    this._releaseFurniture(pet);

    // 1. Bevorzugt ein freies kuscheliges Körbchen / Sternenkissen drinnen
    const indoorBed = this.furniture.find(
      (f) =>
        (f.itemId === 'plushBed' || f.itemId === 'royalPillow') &&
        f.room !== 'garden' &&
        this.unlockedRooms.has(f.room) &&
        (!f.occupant || f.occupant === pet.id)
    );
    if (indoorBed) {
      pet.actionLabel = 'Kuschelt sich verschnupft ins warme Körbchen';
      pet.reason = 'Hat einen kleinen Schnupfen und sucht ein kuschelig warmes Plätzchen drinnen';
      this._setThought(pet, '🤧', 'Hatschi! Schnell ins warme Körbchen…', 4.6);
      return this._sendPetToSleepFurniture(pet, indoorBed, 'walk', {
        type: 'sleepOnFurniture',
        furnUid: indoorBed.uid,
        itemId: indoorBed.itemId
      });
    }

    // 2. Warmes Kuschel-Tipi (falls drinnen aufgestellt & frei)
    const warmTent = this._resolveLoftAttraction('loft_tent');
    if (warmTent && warmTent.room !== 'garden') {
      const occ = this._loftAttractionOccupants.get('loft_tent');
      if (!occ || occ === pet.id) {
        pet.actionLabel = 'Schlüpft verschnupft ins warme Kuschel-Tipi';
        pet.reason = 'Hat einen kleinen Schnupfen und kuschelt sich im warmen Tipi ein';
        this._setThought(pet, '🤧', 'Hatschi! Ab ins warme Tipi…', 4.6);
        return this._sendPetToLoftAttraction(pet, warmTent, { isRetreat: false });
      }
    }

    // 3. Fallback: Warmes Wohnzimmer nahe Sofa / Teppich
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const warmSpot = this._clampSafeFloor(
      'living',
      LIVING_RUG_POS.x + randRange(-0.55, 0.55),
      LIVING_RUG_POS.z + randRange(-0.4, 0.4),
      petRadius,
      0.32
    );
    pet.actionLabel = 'Läuft verschnupft ins warme Wohnzimmer';
    pet.reason = 'Hat einen kleinen Schnupfen und möchte ins warme Wohnzimmer';
    this._setThought(pet, '🤧', 'Hatschi! Lieber rein ins Warme…', 4.6);
    this._sendPetTo(pet, 'living', warmSpot.x, warmSpot.z, 'walk', { type: 'exploreDone', room: 'living' });
    return true;
  }

  _stepVetHealthRoutine(dt) {
    if (this._isOnboardingProtected()) return;
    this._vetCheckAcc = (this._vetCheckAcc || 0) + dt;
    if (this._vetCheckAcc < 30.0) return;
    this._vetCheckAcc = 0;

    if (!Array.isArray(this.pets) || this.pets.length === 0) return;

    // Nur bei echter, anhaltender Vernachlässigung oder starker Schwächung tritt selten Unwohlsein auf!
    const wellnessRiskMult = this.getMachineLevel('wellnessStation') >= 2 ? 0.5 : 1.0;
    for (const pet of this.pets) {
      if (!this._canGetMinorAilment(pet)) continue;
      const m = pet.mind;
      if ((m.neglectLevel || 0) >= 0.78) {
        if ((m.hunger > 0.78 || this.litterDirt >= 0.65) && Math.random() < 0.06 * wellnessRiskMult) {
          this._assignVetCondition(pet, 'tummyAche');
          return;
        }
        if ((m.immunity < 0.45 || m.isLethargic) && Math.random() < 0.06 * wellnessRiskMult) {
          this._assignVetCondition(pet, 'sniffles');
          return;
        }
      } else if (m.isLethargic && !m.vaccinated && Math.random() < 0.03 * wellnessRiskMult) {
        this._assignVetCondition(pet, 'sniffles');
        return;
      }
    }

    const hasCheckupDue = this.pets.some((p) => p.mind?.condition === 'checkupDue');
    if (hasCheckupDue) return;

    // Erster sanfter Starter-Checkup frühestens nach 5 Minuten (300 s) Spielzeit
    if (!this._starterCheckupTriggered && this.time >= 300) {
      this._starterCheckupTriggered = true;
      const starter = this.pets.find(
        (p) => p.mind && !p.mind.condition && (p.mind.vetCheckups || 0) === 0 && (p.mind.lastVetAt || 0) <= 0
      );
      if (starter) {
        this._assignVetCondition(starter, 'checkupDue');
        return;
      }
    }

    // Regelmäßige Routine-Kontrolle erst nach 15 Minuten (900 s) seit `lastVetAt` (max. 1 Tier gleichzeitig)
    const overdue = this.pets
      .filter((p) => p.mind && !p.mind.condition && this.time - (p.mind.lastVetAt || 0) >= 900)
      .sort((a, b) => (a.mind.lastVetAt || 0) - (b.mind.lastVetAt || 0));

    if (overdue.length > 0) {
      this._assignVetCondition(overdue[0], 'checkupDue');
    }
  }

  visitVet(petId, service = 'checkup') {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    if (service !== 'checkup' && service !== 'vaccinate' && service !== 'treat') {
      return { ok: false, reason: 'invalid_service' };
    }

    const mind = pet.mind;
    let coinsSpent = 0;
    let bonusCoins = 0;
    let healedCondition = null;
    let message = '';
    let bondRes = { leveledUp: false, level: mind.bondLevel };

    if (service === 'treat') {
      const cond = mind.condition;
      if (!this._isMinorAilment(cond)) {
        return { ok: false, reason: 'no_ailment' };
      }
      const meta = VET_CONDITIONS[cond];
      const cost = meta?.treatCost ?? 20;
      if (this.coins < cost) {
        return { ok: false, reason: 'insufficient_coins', cost };
      }
      this.coins -= cost;
      coinsSpent = cost;
      healedCondition = cond;
      mind.condition = null;
      mind.health = 1.0;
      mind.immunity = Math.max(mind.immunity || 0, mind.vaccinated ? 1.0 : 0.88);
      mind.isLethargic = false;
      mind.neglectLevel = 0;
      mind.energy = Math.max(mind.energy, 0.75);
      mind.happiness = clamp(mind.happiness + 0.28, 0.16, 1.0);
      mind.recordPlayerCare(0.85);
      bondRes = mind.addBond(4.0);
      pet._vetImmunityUntil = this.time + 600;
      this._globalAilmentCooldownUntil = Math.max(this._globalAilmentCooldownUntil || 0, this.time + 420);
      pet._treatStreakCount = 0;
      pet._fullTreatNagCount = 0;
      pet._coldExposureAcc = 0;

      bonusCoins = 5;
      this.coins += bonusCoins;
      this.emit('coinGain', {
        amount: bonusCoins,
        reason: 'Fürsorge-Dankeschön',
        x: pet.x,
        y: pet.y + 0.72,
        z: pet.z
      });

      message = `Dr. Sonnenschein hat ${pet.name} sanft geholfen (${meta.treatLabel}) – wieder kerngesund! (+${bonusCoins} 🪙 Dankeschön)`;
      this._addPetLog(pet, '🩺', `Dr. Sonnenschein hat liebevoll geholfen (${meta.treatLabel}) – wieder rundum fit!`);
      this._addJournal('🩺', `${pet.name} wurde von Dr. Sonnenschein sanft versorgt (${meta.shortLabel} geheilt) und strahlt wieder!`);
    } else if (service === 'vaccinate') {
      if (mind.vaccinated) {
        return { ok: false, reason: 'already_vaccinated' };
      }
      const cost = 25;
      if (this.coins < cost) {
        return { ok: false, reason: 'insufficient_coins', cost };
      }
      this.coins -= cost;
      coinsSpent = cost;
      mind.vaccinated = true;
      mind.health = 1.0;
      mind.immunity = 1.0;
      mind.isLethargic = false;
      mind.neglectLevel = clamp((mind.neglectLevel || 0) - 0.60, 0, 1);
      mind.lastVetAt = this.time;
      pet._lastVetVisitAt = this.time;
      pet._vetImmunityUntil = Math.max(pet._vetImmunityUntil || 0, this.time + 600);
      if (mind.condition === 'checkupDue') {
        mind.condition = null;
      }
      bondRes = mind.addBond(3.0);
      mind.happiness = clamp(mind.happiness + 0.20, 0.16, 1.0);
      mind.recordPlayerCare(0.75);

      message = `Dr. Sonnenschein hat ${pet.name} sanft geimpft – bester Schutz für alle Jahreszeiten!`;
      this._addPetLog(pet, '🛡️', 'Bekam die sanfte Schutzimpfung von Dr. Sonnenschein und ein Extra-Leckerli!');
      this._addJournal('🛡️', `${pet.name} ist jetzt von Dr. Sonnenschein rundum geschützt (Schutzimpfung aktiv)!`);
    } else {
      // service === 'checkup'
      const effectiveLastVet =
        mind.lastVetAt > 0
          ? mind.lastVetAt
          : typeof pet._lastVetVisitAt === 'number'
            ? pet._lastVetVisitAt
            : -999;
      if (this.time - effectiveLastVet < 60 && mind.condition !== 'checkupDue' && mind.health > 0.95) {
        return { ok: false, reason: 'recently_checked' };
      }
      const cost = 15;
      if (this.coins < cost) {
        return { ok: false, reason: 'insufficient_coins', cost };
      }
      this.coins -= cost;
      coinsSpent = cost;
      mind.health = 1.0;
      mind.immunity = Math.max(mind.immunity || 0, mind.vaccinated ? 1.0 : 0.90);
      mind.isLethargic = false;
      mind.neglectLevel = clamp((mind.neglectLevel || 0) - 0.60, 0, 1);
      mind.vetCheckups = (mind.vetCheckups || 0) + 1;
      mind.lastVetAt = this.time;
      pet._lastVetVisitAt = this.time;
      pet._vetImmunityUntil = Math.max(pet._vetImmunityUntil || 0, this.time + 600);
      if (mind.condition === 'checkupDue') {
        mind.condition = null;
      }
      bondRes = mind.addBond(2.5);
      mind.happiness = clamp(mind.happiness + 0.20, 0.16, 1.0);
      mind.recordPlayerCare(0.70);

      message = `Routine-Kontrolle bei ${pet.name} abgeschlossen – Herzchen schlägt kräftig, alles topfit!`;
      this._addPetLog(pet, '🩺', `Dr. Sonnenschein war zur Routine-Kontrolle da – alles kerngesund!`);
      this._addJournal('🩺', `Dr. Sonnenschein lobt ${pet.name} nach der Routine-Kontrolle: rundum fit & munter!`);
    }

    // Charaktergerechte 3D-Reaktion beim Hausbesuch!
    if (pet.state !== 'stairs' && pet.state !== 'jump') {
      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.pettedTimer = 0;
      pet.isRetreating = false;

      const isCautiousCat = pet.species === 'cat' && mind.traits.caution > 0.1;
      const isBoldOrDog = pet.species === 'dog' || mind.traits.caution <= 0.1;

      if (isCautiousCat) {
        pet.state = 'archBack';
        pet.stateTimer = 1.5;
        pet.squash = 1.16;
        pet.actionLabel = 'Staunt kurz über das Stethoskop';
        pet.reason = 'Vorsichtige Reaktion beim Hausbesuch – gleich gibt es ein Tierarzt-Leckerli!';
        this._setThought(pet, '🩺', 'Oh nein, das Stethoskop!', 2.6);
        pet._activeAction = { type: 'afterVetCaution', service, healedCondition };
      } else if (isBoldOrDog) {
        if (pet.species === 'dog') {
          pet.state = Math.random() < 0.5 ? 'sitWait' : 'playBow';
          pet.stateTimer = 2.6;
          pet.jumpY = 0.16;
          pet.squash = 1.15;
          pet.actionLabel = 'Freut sich riesig über Dr. Sonnenschein!';
          pet.reason = 'Begrüßt Dr. Sonnenschein fröhlich und hofft auf das Tierarzt-Leckerli';
          this._setThought(pet, '🩺', 'Wuff! Dr. Sonnenschein gibt immer die besten Leckerlis!', 4.4);
        } else if (pet.species === 'rabbit') {
          pet.state = healedCondition ? 'binky' : 'standUp';
          pet.stateTimer = 2.4;
          pet.jumpY = healedCondition ? 0.45 : 0.12;
          pet.squash = 1.14;
          pet.actionLabel = 'Hüpft erleichtert nach Dr. Sonnenscheins Besuch!';
          pet.reason = 'Fühlt sich nach Dr. Sonnenscheins Besuch pudelwohl';
          this._setThought(pet, '🩺', 'Hui! Wieder ganz fit dank Dr. Sonnenschein!', 4.2);
        } else if (pet.species === 'bird') {
          pet.state = 'sing';
          pet.stateTimer = 2.6;
          pet.actionLabel = 'Zwitschert Dr. Sonnenschein ein Dankeschön!';
          pet.reason = 'Freut sich rundum fit über den sanften Besuch';
          this._setThought(pet, '🎵', 'Tschilp! Danke, Dr. Sonnenschein!', 4.2);
        } else {
          pet.state = 'sitWait';
          pet.stateTimer = 2.4;
          pet.squash = 1.12;
          pet.actionLabel = 'Lässt sich brav von Dr. Sonnenschein untersuchen';
          pet.reason = 'Fühlt sich bei Dr. Sonnenschein gut aufgehoben und genießt ein Leckerli';
          this._setThought(pet, '🩺', 'Schnurr! Dr. Sonnenschein ist super sanft!', 4.2);
        }
        pet._activeAction = null;
      } else {
        pet.state = 'sitWait';
        pet.stateTimer = 2.4;
        pet.squash = 1.1;
        pet.actionLabel = 'Lässt sich sanft von Dr. Sonnenschein helfen';
        pet.reason = 'Erst etwas schüchtern, dann ganz erleichtert durch das Tierarzt-Leckerli';
        this._setThought(pet, '🩺', 'Oh, ganz sanft… danke, Dr. Sonnenschein!', 4.2);
        pet._activeAction = null;
      }
    }

    // Herz- & Mint-Glitzer-Partikel + freundlicher Klang
    this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.62, z: pet.z, count: 6 });
    this.emit('particles', {
      kind: 'sparkles',
      x: pet.x,
      y: pet.y + 0.48,
      z: pet.z,
      count: 10,
      color: '#7de8c2'
    });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: pet.species === 'cat' ? 'purr' : 'happy',
      mood: 'happy',
      purr: pet.species === 'cat',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });

    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._syncPetExpression(pet);

    const payload = {
      petId: pet.id,
      petName: pet.name,
      service,
      healedCondition,
      coinsSpent,
      bonusCoins,
      message,
      x: pet.x,
      y: pet.y,
      z: pet.z
    };
    this.emit('vetVisit', payload);
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.checkStoryChapters();
    this.emit('stateChanged', { reason: 'vetVisit', petId: pet.id, service });
    this.save();

    return {
      ok: true,
      ...payload,
      healthSummary: mind.getHealthSummary()
    };
  }

  // ---------------------------------------------------------------------------
  // Tricks & Nachbarschafts-Talent-Show
  // ---------------------------------------------------------------------------
  completeTrickTraining(petId, trickId, hits = 3, maxHits = 3) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    const trickDef = TRICK_MAP.get(trickId);
    if (!trickDef) return { ok: false, reason: 'unknown_trick' };

    const lastTrain = typeof pet._lastTrickTrainAt === 'number' ? pet._lastTrickTrainAt : -999;
    if (this.time - lastTrain < 35) {
      return {
        ok: false,
        reason: 'cooldown',
        remaining: Math.max(1, Math.ceil(35 - (this.time - lastTrain)))
      };
    }

    const safeMax = Math.max(1, Math.floor(Number.isFinite(maxHits) ? maxHits : 3));
    const safeHits = clamp(Math.floor(Number.isFinite(hits) ? hits : 3), 0, safeMax);

    if (safeHits < 2) {
      this._setThought(pet, '🐾', 'Fast geschafft! Gleich nochmal!', 3.2);
      return {
        ok: false,
        reason: 'not_enough_hits',
        hits: safeHits,
        maxHits: safeMax,
        pet,
        trick: trickDef
      };
    }

    pet._lastTrickTrainAt = this.time;
    const quality = safeHits / safeMax;
    const adv = pet.mind.learnOrAdvanceTrick(trickId, quality);

    const startTrickPose = () => {
      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet._activeAction = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.state = trickDef.animState;
      pet.stateTimer = 2.6;
      pet._decideCooldown = 2.6;
      pet.squash = 1.16;
      pet.jumpY = trickDef.animState === 'trickJump' ? 0.52 : trickDef.animState === 'trickSpin' ? 0.14 : 0;
      pet.actionLabel = `Führt „${trickDef.name}“ vor!`;
      pet.reason = adv.isNew
        ? `Hat gerade den neuen Trick „${trickDef.name}“ gemeistert!`
        : `Trainiert voller Stolz „${trickDef.name}“ (Stufe ${adv.level})`;
      this._setThought(
        pet,
        trickDef.icon || '🌟',
        adv.isNew ? `Juhu! ${trickDef.name} gelernt!` : `🌟 ${trickDef.name} (St. ${adv.level})!`,
        4.6
      );
      this._syncPetExpression(pet);
    };

    if (trickDef.animState === 'trickRoll' && !pet.elevatedSpot) {
      const clear = this.findClearSpotForPose(pet, 0.85);
      if (clear?.moved) {
        pet.x = clear.x;
        pet.z = clear.z;
        this._syncGroundY(pet, 1);
      }
    }
    startTrickPose();

    const baseCoins = trickDef.rewardCoins || 10;
    const coins =
      adv.isNew || adv.leveledUp
        ? Math.max(4, Math.round(baseCoins * (0.6 + 0.4 * quality) + (adv.leveledUp ? 3 : 0)))
        : Math.max(3, Math.round(baseCoins * (0.45 + 0.25 * quality)));
    this.coins += coins;
    const bondRes = pet.mind.addBond(5);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.14, 0.16, 1.0);
    pet.mind.learn('toy', 0.65, this.time);
    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._addJournal(
      trickDef.icon || '🎓',
      adv.isNew
        ? `${pet.name} hat den neuen Trick „${trickDef.name}“ gelernt! (+${coins} 🪙)`
        : `${pet.name} brilliert bei „${trickDef.name}“ (Stufe ${adv.level}, +${coins} 🪙)!`
    );
    this._addPetLog(
      pet,
      trickDef.icon || '🎓',
      adv.isNew
        ? `Lernte den neuen Trick „${trickDef.name}“!`
        : `Übte erfolgreich „${trickDef.name}“ (Stufe ${adv.level}).`
    );

    this.emit('coinGain', {
      amount: coins,
      reason: `Trick: ${trickDef.name}`,
      x: pet.x,
      y: pet.y + 0.72,
      z: pet.z
    });
    this.emit('particles', {
      kind: 'sparkles',
      x: pet.x,
      y: pet.y + 0.55,
      z: pet.z,
      count: 12,
      color: '#ffe07d'
    });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: 'happy',
      mood: 'happy',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });

    this.checkAllStickers();
    this.checkMusicUnlocks();
    this._advanceOnboardingIfMatches('first_care_or_trick');
    this.checkStoryChapters();
    this.emit('trickPerformed', {
      pet,
      trick: trickDef,
      level: adv.level,
      isNew: adv.isNew,
      leveledUp: adv.leveledUp,
      coins,
      trained: true
    });
    this.emit('stateChanged', { reason: 'trickTrained', petId: pet.id, trickId });
    this.save();

    return {
      ok: true,
      pet,
      trick: trickDef,
      level: adv.level,
      xp: adv.xp,
      isNew: adv.isNew,
      leveledUp: adv.leveledUp,
      coins,
      hits: safeHits,
      maxHits: safeMax,
      trained: true
    };
  }

  performTrick(petId, trickId = null) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    const learned = pet.mind.getLearnedTricks();
    if (learned.length === 0) {
      return { ok: false, reason: 'no_learned_tricks' };
    }

    let chosen = null;
    if (trickId) {
      chosen = learned.find((t) => t.id === trickId) || null;
      if (!chosen) return { ok: false, reason: 'trick_not_learned' };
    } else {
      chosen = pickRandom(learned);
    }

    const trickDef = TRICK_MAP.get(chosen.id);
    if (!trickDef) return { ok: false, reason: 'unknown_trick' };

    if (trickDef.animState === 'trickRoll' && !pet.elevatedSpot) {
      const clear = this.findClearSpotForPose(pet, 0.85);
      if (clear?.moved) {
        pet.x = clear.x;
        pet.z = clear.z;
        this._syncGroundY(pet, 1);
      }
    }

    pet.waypoints = [];
    pet._climbPlan = null;
    pet._poseGlide = null;
    pet._activeAction = null;
    pet.vx = 0;
    pet.vy = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = trickDef.animState;
    pet.stateTimer = 2.5;
    pet._decideCooldown = 2.5;
    pet.squash = 1.14;
    pet.jumpY = trickDef.animState === 'trickJump' ? 0.50 : trickDef.animState === 'trickSpin' ? 0.14 : 0;
    pet.actionLabel = `Zeigt „${trickDef.name}“!`;
    pet.reason = `Führt stolz seinen gelernten Trick „${trickDef.name}“ vor`;
    this._setThought(pet, '🌟', `Schau mal: ${trickDef.name}!`, 4.0);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.16, 1.0);
    if (pet.mind.tricks[trickDef.id]) {
      pet.mind.tricks[trickDef.id].count = (pet.mind.tricks[trickDef.id].count || 0) + 1;
    }

    this.emit('particles', {
      kind: 'sparkles',
      x: pet.x,
      y: pet.y + 0.52,
      z: pet.z,
      count: 9,
      color: '#ffe07d'
    });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: 'happy',
      mood: 'happy',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });
    this._syncPetExpression(pet);

    this.emit('trickPerformed', {
      pet,
      trick: trickDef,
      level: chosen.level,
      isNew: false,
      leveledUp: false,
      coins: 0,
      trained: false
    });
    this.emit('stateChanged', { reason: 'trickPerformed', petId: pet.id, trickId: trickDef.id });

    return {
      ok: true,
      pet,
      trick: trickDef,
      level: chosen.level,
      trained: false
    };
  }

  enterTalentShow(petId) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    const lastShow = typeof this._lastTalentShowAt === 'number' ? this._lastTalentShowAt : -999;
    if (this.time - lastShow < 180) {
      return {
        ok: false,
        reason: 'cooldown',
        remaining: Math.max(1, Math.ceil(180 - (this.time - lastShow)))
      };
    }
    this._lastTalentShowAt = this.time;

    const mind = pet.mind;
    const learned = mind.getLearnedTricks();
    const sortedTricks = [...learned].sort((a, b) => b.level - a.level || b.difficulty - a.difficulty);
    const bestTrick = sortedTricks[0] || null;

    // Transparente, faire Bewertung (0..100 -> 1..5 Sterne)
    const trickPts = Math.min(
      45,
      learned.length * 8 + learned.reduce((sum, t) => sum + Math.max(0, t.level - 1) * 7, 0)
    );
    const bondPts = Math.min(20, (mind.bondLevel || 1) * 5);
    const groomPts = Math.round(clamp(mind.hygiene || 0.5, 0, 1) * 15);
    const healthPts = clamp(
      Math.round(clamp(mind.health || 0.5, 0, 1) * 8) +
        (mind.vaccinated ? 4 : 0) -
        (this._isMinorAilment(mind.condition) ? 4 : 0),
      0,
      12
    );
    const mannersPts = Math.round(clamp(mind.manners || 0.42, 0, 1) * 8);
    const totalScore = clamp(trickPts + bondPts + groomPts + healthPts + mannersPts, 0, 100);

    const stars =
      totalScore >= 82 ? 5 : totalScore >= 64 ? 4 : totalScore >= 46 ? 3 : totalScore >= 28 ? 2 : 1;

    const jury = [
      {
        judge: 'Oma Erna',
        icon: '👵',
        comment:
          groomPts >= 12 && bondPts >= 10
            ? `Ach herrje, was für ein seidiges Fell und so viel Liebe zu dir – ${pet.name} hat mein Herz im Sturm erobert!`
            : groomPts >= 9
              ? `Ganz bezaubernd, mein Schatz! ${pet.name} strahlt richtig viel Charme auf der Bühne aus.`
              : `So ein süßes Tierchen! Ein bisschen extra Bürsten vor der nächsten Show bringt noch mehr Glanz.`
      },
      {
        judge: 'Bäcker Klaus',
        icon: '👨‍🍳',
        comment:
          bestTrick && bestTrick.level >= 2
            ? `Sapperlot! „${bestTrick.name}“ auf Stufe ${bestTrick.level} war knusprig-perfekt – das gibt stehende Ovationen!`
            : bestTrick
              ? `Toller Auftritt mit „${bestTrick.name}“! Mit ein, zwei weiteren Tricks wird ${pet.name} ein echter Star!`
              : `Viel Naturtalent und gute Laune! Bringe ${pet.name} seinen ersten Trick bei, dann regnet es Sterne!`
      },
      {
        judge: 'Dr. Sonnenschein',
        icon: '🩺',
        comment:
          mind.vaccinated && healthPts >= 11 && mannersPts >= 5
            ? `Vorbildliche Vitalität, top Impfschutz und wunderbare Manieren – medizinisch wie charakterlich eins A!`
            : !this._isMinorAilment(mind.condition) && healthPts >= 8
              ? `Kräftiges Herzchen und prima Ausstrahlung! ${mind.vaccinated ? 'Rundum geschützt!' : 'Mit Schutzimpfung gibt es nächste Mal Extrapunkte!'}`
              : `Ein liebes Tierchen mit großem Potenzial – ein kurzer Wellness-Checkup macht ${pet.name} noch fitter für die Bühne!`
      }
    ];

    if (bestTrick) {
      this.performTrick(pet.id, bestTrick.id);
    } else {
      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.state = pet.species === 'bird' ? 'sing' : 'playBow';
      pet.stateTimer = 2.6;
      pet._decideCooldown = 2.6;
      this._setThought(pet, '🏆', 'Applaus für mich!', 4.2);
      this._syncPetExpression(pet);
    }

    const coins = 8 + stars * 4;
    const canAwardBell = stars >= 4 && this.time - (this._lastTalentBellAt ?? -999) >= 360;
    const bells = canAwardBell ? 1 : 0;
    if (bells > 0) {
      this._lastTalentBellAt = this.time;
    }
    this.coins += coins;
    this.bells += bells;
    mind.talentShowBestStars = Math.max(mind.talentShowBestStars || 0, stars);
    if (stars >= 3) {
      mind.talentShowWins = (mind.talentShowWins || 0) + 1;
    }
    mind.happiness = clamp(mind.happiness + 0.16, 0.16, 1.0);
    const bondRes = mind.addBond(3 + stars);
    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._addJournal(
      '🏆',
      `${pet.name} holte ${stars} ⭐ bei der Nachbarschafts-Talent-Show! (+${coins} 🪙${bells > 0 ? ` +${bells} 🔔` : ''})`
    );
    this._addPetLog(pet, '🏆', `Glänzte mit ${stars} Sternen bei der Nachbarschafts-Talent-Show!`);

    this.emit('coinGain', {
      amount: coins,
      reason: `Talent-Show (${stars} ⭐)`,
      x: pet.x,
      y: pet.y + 0.8,
      z: pet.z
    });
    this.emit('particles', {
      kind: 'sparkles',
      x: pet.x,
      y: pet.y + 0.65,
      z: pet.z,
      count: 16,
      color: '#ffd966'
    });

    if (stars >= 3) {
      this.unlockSticker('talent_winner');
    }
    this.checkAllStickers();
    this.checkMusicUnlocks();
    this.checkStoryChapters();

    const payload = {
      pet,
      stars,
      coins,
      bells,
      jury,
      bestTrick,
      totalScore
    };
    this.emit('talentShowResult', payload);
    this.emit('stateChanged', { reason: 'talentShowResult', petId: pet.id, stars });
    this.save();

    return { ok: true, ...payload };
  }

  // ---------------------------------------------------------------------------
  // Persistente Tier-zu-Tier-Freundschaften
  // ---------------------------------------------------------------------------
  _relKey(petIdA, petIdB) {
    return [String(petIdA), String(petIdB)].sort().join('|');
  }

  _getRelationshipTier(score) {
    const s = clamp(Number.isFinite(score) ? score : 0, 0, 100);
    const tiers = Array.isArray(RELATIONSHIP_TIERS) ? RELATIONSHIP_TIERS : [];
    for (let i = tiers.length - 1; i >= 0; i--) {
      if (s >= tiers[i].min) return tiers[i];
    }
    return tiers[0] || { min: 0, id: 'strangers', label: 'Kennenlernen', icon: '👋', color: '#9c8a79' };
  }

  _initDefaultRelationships() {
    if (!this.relationships || typeof this.relationships !== 'object') {
      this.relationships = {};
    }
    const starterWarmScores = {
      'fiete|momo': 30,
      'fiete|nori': 34,
      'momo|nori': 36
    };
    const pets = Array.isArray(this.pets) ? this.pets : [];
    for (let i = 0; i < pets.length; i++) {
      for (let j = i + 1; j < pets.length; j++) {
        const a = pets[i];
        const b = pets[j];
        const key = this._relKey(a.id, b.id);
        if (!this.relationships[key]) {
          const mindA = a.mind?.friends?.[b.id];
          const mindB = b.mind?.friends?.[a.id];
          const hasLegacy = typeof mindA === 'number' || typeof mindB === 'number';
          const legacyAvg = hasLegacy
            ? Math.round((((mindA ?? 0.2) + (mindB ?? 0.2)) * 0.5) * 100)
            : null;
          const baseScore =
            starterWarmScores[key] ??
            (legacyAvg !== null ? clamp(legacyAvg, 15, 100) : 18);
          this.relationships[key] = {
            score: baseScore,
            interactions: 0,
            lastTogetherAt: 0
          };
        }
        const sc = clamp(this.relationships[key].score, 0, 100);
        if (a.mind) a.mind.friends[b.id] = Math.round((sc / 100) * 1000) / 1000;
        if (b.mind) b.mind.friends[a.id] = Math.round((sc / 100) * 1000) / 1000;
      }
    }
  }

  getRelationshipScore(petIdA, petIdB) {
    if (!petIdA || !petIdB || petIdA === petIdB) return 0;
    const key = this._relKey(petIdA, petIdB);
    if (!this.relationships[key]) {
      this._initDefaultRelationships();
    }
    const entry = this.relationships[key];
    return entry ? clamp(entry.score, 0, 100) : 18;
  }

  addRelationship(petIdA, petIdB, delta, reason = '') {
    if (!petIdA || !petIdB || petIdA === petIdB) return null;
    const petA = this.getPetById(petIdA);
    const petB = this.getPetById(petIdB);
    const key = this._relKey(petIdA, petIdB);
    if (!this.relationships) this.relationships = {};
    if (!this.relationships[key]) {
      this.relationships[key] = { score: 20, interactions: 0, lastTogetherAt: 0 };
    }

    const entry = this.relationships[key];
    const prevScore = clamp(Number.isFinite(entry.score) ? entry.score : 20, 0, 100);
    const prevTier = this._getRelationshipTier(prevScore);
    const safeDelta = Number.isFinite(delta) ? delta : 0;
    const nextScore = Math.round(clamp(prevScore + safeDelta, 0, 100) * 10) / 10;

    entry.score = nextScore;
    entry.interactions = Math.max(0, Math.floor(entry.interactions || 0)) + 1;
    entry.lastTogetherAt = Math.round(this.time * 10) / 10;

    if (petA?.mind) petA.mind.friends[petIdB] = Math.round((nextScore / 100) * 1000) / 1000;
    if (petB?.mind) petB.mind.friends[petIdA] = Math.round((nextScore / 100) * 1000) / 1000;

    const nextTier = this._getRelationshipTier(nextScore);
    const leveledUp = nextTier.min > prevTier.min;

    if (leveledUp) {
      const nameA = petA?.name || petIdA;
      const nameB = petB?.name || petIdB;
      this._addJournal(nextTier.icon || '💕', `${nameA} & ${nameB} sind jetzt ${nextTier.label}!`);
      if (petA) this._addPetLog(petA, nextTier.icon || '💕', `Wurde mit ${nameB} zu „${nextTier.label}“!`);
      if (petB) this._addPetLog(petB, nextTier.icon || '💕', `Wurde mit ${nameA} zu „${nextTier.label}“!`);
      this.emit('relationshipLevelUp', {
        key,
        petIdA,
        petIdB,
        petA,
        petB,
        score: nextScore,
        prevTier,
        tier: nextTier,
        reason
      });
      this.emit('stateChanged', { reason: 'relationshipLevelUp', key, tier: nextTier.id });
    }

    if (nextScore >= 72) {
      this.unlockSticker('best_friends');
    }

    return {
      key,
      score: nextScore,
      prevScore,
      tier: nextTier,
      prevTier,
      leveledUp,
      interactions: entry.interactions
    };
  }

  getPetRelationships(petId) {
    const me = this.getPetById(petId);
    if (!me) return [];
    const list = [];
    for (const other of this.pets) {
      if (other.id === petId) continue;
      const key = this._relKey(petId, other.id);
      if (!this.relationships?.[key]) {
        this._initDefaultRelationships();
      }
      const entry = this.relationships[key] || { score: 20, interactions: 0, lastTogetherAt: 0 };
      const score = Math.round(clamp(entry.score, 0, 100));
      const tier = this._getRelationshipTier(score);
      list.push({
        otherPetId: other.id,
        otherName: other.name,
        otherSpecies: other.species,
        score,
        tier,
        pct: score,
        interactions: Math.max(0, Math.floor(entry.interactions || 0))
      });
    }
    list.sort((a, b) => b.score - a.score);
    return list;
  }

  // ---------------------------------------------------------------------------
  // 18 Entdecker-Sticker („Wusel-Entdeckerbuch“)
  // ---------------------------------------------------------------------------
  unlockSticker(stickerId, { silent = false } = {}) {
    const sticker = STICKER_MAP.get(stickerId);
    if (!this.unlockedStickers) this.unlockedStickers = new Set();
    if (!sticker || this.unlockedStickers.has(stickerId)) {
      return {
        ok: false,
        alreadyUnlocked: this.unlockedStickers.has(stickerId),
        unlockedCount: this.unlockedStickers.size,
        totalCount: STICKERS.length
      };
    }

    this.unlockedStickers.add(stickerId);
    const coins = silent ? 0 : (sticker.rewardCoins || 0);
    const bells = silent ? 0 : (sticker.rewardBells || 0);
    if (!silent) {
      this.coins += coins;
      this.bells += bells;
      this._addJournal(
        '🏅',
        `Neuer Entdecker-Sticker: „${sticker.title}“!${coins > 0 || bells > 0 ? ` (+${coins} 🪙${bells > 0 ? ` +${bells} 🔔` : ''})` : ''}`
      );
      this.emit('stickerUnlocked', {
        stickerId,
        sticker,
        coins,
        bells,
        unlockedCount: this.unlockedStickers.size,
        totalCount: STICKERS.length
      });
      this.checkStoryChapters();
      this.emit('stateChanged', { reason: 'stickerUnlocked', stickerId });
      this.save();
    }

    return {
      ok: true,
      sticker,
      coins,
      bells,
      unlockedCount: this.unlockedStickers.size,
      totalCount: STICKERS.length
    };
  }

  checkAllStickers({ silent = false } = {}) {
    const newlyUnlocked = [];
    const tryUnlock = (id) => {
      const res = this.unlockSticker(id, { silent });
      if (res.ok) newlyUnlocked.push(id);
    };

    const distinctTricks = new Set();
    let anyLv3Trick = false;
    let anyFourTricks = false;
    let anyTalentWin = false;
    let anyVet = false;
    let anyGoodManners = false;

    for (const pet of this.pets) {
      const m = pet.mind;
      if (!m) continue;
      const learned = m.getLearnedTricks ? m.getLearnedTricks() : [];
      if (learned.length >= 4) anyFourTricks = true;
      for (const t of learned) {
        distinctTricks.add(t.id);
        if (t.level >= 3) anyLv3Trick = true;
      }
      if ((m.talentShowBestStars || 0) >= 3) anyTalentWin = true;
      if (m.vaccinated || (m.vetCheckups || 0) >= 1) anyVet = true;
      if ((m.scoldCount || 0) >= 1 || (m.manners || 0) >= 0.85) anyGoodManners = true;
    }

    if (distinctTricks.size >= 1) tryUnlock('first_trick');
    if (anyLv3Trick || anyFourTricks || distinctTricks.size >= 4) tryUnlock('trick_master');
    if (anyTalentWin) tryUnlock('talent_winner');

    const hasBestFriends = Object.values(this.relationships || {}).some((r) => r && r.score >= 72);
    if (hasBestFriends) tryUnlock('best_friends');

    const activeMachines = SMART_MACHINES.filter((m) => this.getMachineLevel(m.id) >= 1).length;
    if (activeMachines >= 3) tryUnlock('smart_home');

    if (
      this.unlockedRooms.has('loft') &&
      this.unlockedRooms.has('bedroom') &&
      this.unlockedRooms.has('atelier')
    ) {
      tryUnlock('all_floors');
    }

    if (anyVet) tryUnlock('dr_sonnenschein');
    if (anyGoodManners) tryUnlock('master_manners');

    if (this.seenSeasons && this.seenSeasons.size >= 4) {
      tryUnlock('four_seasons');
    }

    return newlyUnlocked;
  }

  getStickerProgress() {
    const unlocked = this.unlockedStickers || new Set();
    return {
      unlockedCount: unlocked.size,
      totalCount: STICKERS.length,
      items: STICKERS.map((s) => ({
        ...s,
        unlocked: unlocked.has(s.id)
      }))
    };
  }

  // ---------------------------------------------------------------------------
  // 4 Dynamische Überraschungs-Events im Haus & Garten
  // ---------------------------------------------------------------------------
  triggerHouseEvent(eventId = null) {
    let chosenId = eventId && HOUSE_EVENTS[eventId] ? eventId : null;
    if (!chosenId) {
      const isNightish =
        this.timeMode === 'night' || this.timeMode === 'dusk' || this.hour >= 19.5 || this.hour < 5.5;
      const isNiceDay = !isNightish && this.weather !== 'storm' && this.weather !== 'rain';

      if (isNightish && this._lastHouseEventId !== 'shootingStars' && Math.random() < 0.65) {
        chosenId = 'shootingStars';
      } else if (isNiceDay && this._lastHouseEventId !== 'goldenButterflies' && Math.random() < 0.45) {
        chosenId = 'goldenButterflies';
      } else {
        const pool = ['mysteryParcel', 'fenceFestival'];
        if (isNiceDay) pool.push('goldenButterflies');
        if (isNightish) pool.push('shootingStars');
        const filtered = pool.filter((id) => id !== this._lastHouseEventId);
        chosenId = pickRandom(filtered.length > 0 ? filtered : pool) || 'mysteryParcel';
      }
    }

    const def = HOUSE_EVENTS[chosenId];
    if (!def) return { ok: false, reason: 'unknown_event' };

    const duration = def.durationSec || 60;
    this.activeHouseEvent = {
      id: chosenId,
      startedAt: Math.round(this.time * 10) / 10,
      expiresAt: Math.round((this.time + duration) * 10) / 10,
      claimed: false
    };
    this._lastHouseEventId = chosenId;
    this._nextEventAt = this.time + duration + randRange(190, 260);

    // Emergente Tier-Aufmerksamkeit beim Event-Start
    for (const pet of this.pets) {
      if (pet.state === 'sleep' || pet.state === 'carried' || pet.mind?.isLethargic) continue;
      if (chosenId === 'goldenButterflies') {
        this._setThought(pet, '🦋', 'Goldene Schmetterlinge!', 4.2);
      } else if (chosenId === 'shootingStars') {
        this._setThought(pet, '🌠', 'Schau mal, Sternschnuppen!', 4.2);
      } else if (chosenId === 'fenceFestival') {
        this._setThought(pet, '🎵', 'Zaunfest draußen!', 4.2);
      } else if (chosenId === 'mysteryParcel' && (pet.species === 'dog' || pet.mind.traits.curiosity > 0)) {
        this._setThought(pet, '📦', 'Ein Überraschungs-Paket!', 4.2);
      }
    }

    this._addJournal(def.icon || '✨', `${def.title} ${def.desc}`);
    this.emit('houseEventStarted', { event: def, state: this.activeHouseEvent });
    this.emit('stateChanged', { reason: 'houseEventStarted', eventId: chosenId });

    return { ok: true, event: def, state: this.activeHouseEvent };
  }

  claimActiveHouseEvent() {
    if (!this.activeHouseEvent) {
      return { ok: false, reason: 'no_active_event' };
    }
    if (this.activeHouseEvent.claimed) {
      return { ok: false, reason: 'already_claimed' };
    }
    if (this.time > this.activeHouseEvent.expiresAt) {
      const expiredId = this.activeHouseEvent.id;
      this.activeHouseEvent = null;
      this._nextEventAt = this.time + randRange(145, 200);
      this.emit('houseEventEnded', { eventId: expiredId, claimed: false });
      return { ok: false, reason: 'expired' };
    }

    // Sofort als beansprucht markieren -> 100 % Anti-Spam!
    this.activeHouseEvent.claimed = true;
    const eventId = this.activeHouseEvent.id;
    const def = HOUSE_EVENTS[eventId];

    let coins = 12;
    let bells = 0;
    let message = '';

    if (eventId === 'mysteryParcel') {
      coins = Math.floor(randRange(12, 17));
      bells = Math.random() < 0.25 ? 1 : 0;
      this.coins += coins;
      this.bells += bells;
      message =
        bells > 0
          ? `Überraschungs-Paket geöffnet! Darin lagen +${coins} 🪙 und +${bells} 🔔!`
          : `Überraschungs-Paket geöffnet! Darin lagen +${coins} 🪙!`;
      this.unlockSticker('mystery_parcel');
    } else if (eventId === 'shootingStars') {
      coins = 12;
      bells = 1;
      this.coins += coins;
      this.bells += bells;
      for (const pet of this.pets) {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.14, 0.16, 1.0);
        if (pet.state !== 'sleep' && pet.state !== 'carried') {
          this._setThought(pet, '🌠', 'Was für ein schöner Wunsch!', 4.2);
        }
      }
      message = `Sternschnuppen-Wunsch erfüllt! Alle Tiere strahlen vor Glück (+${coins} 🪙, +${bells} 🔔)!`;
      this.unlockSticker('shooting_star');
    } else if (eventId === 'fenceFestival') {
      coins = 12;
      bells = 0;
      this.coins += coins;
      for (const pet of this.pets) {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.12, 0.16, 1.0);
        const br = pet.mind.addBond(2.5);
        if (br.leveledUp) this._onBondLevelUp(pet, br.level);
        if (pet.state !== 'sleep' && pet.state !== 'carried') {
          this._setThought(pet, '🎵', 'Applaus am Zaun!', 4.0);
        }
      }
      message = `Großer Applaus beim Nachbarschafts-Zaunfest! +${coins} 🪙 & extra Freude für alle Tiere!`;
    } else if (eventId === 'goldenButterflies') {
      coins = 10;
      bells = 0;
      this.coins += coins;
      for (const pet of this.pets) {
        if (
          pet.state === 'sleep' ||
          pet.state === 'carried' ||
          pet.state === 'stairs' ||
          pet.state === 'jump' ||
          pet.mind.isLethargic
        ) {
          continue;
        }
        pet.mind.happiness = clamp(pet.mind.happiness + 0.10, 0.16, 1.0);
        if (!this._isRainBlockingPet(pet)) {
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const spot = this._clampSafeFloor('garden', randRange(9.2, 13.4), randRange(-0.2, 2.2), petRadius);
          this._releaseFurniture(pet);
          pet.actionLabel = 'Jagt goldene Glücks-Schmetterlinge!';
          pet.reason = 'Flitzt begeistert zum goldenen Schmetterlings-Schwarm im Garten';
          this._setThought(pet, '🦋', 'Goldene Schmetterlinge!!', 4.6);
          this._sendPetTo(pet, 'garden', spot.x, spot.z, pet.species === 'bird' ? 'fly' : 'gallop', {
            type: 'exploreDone',
            room: 'garden'
          });
        }
      }
      message = `Der goldene Schmetterlings-Schwarm verzaubert den Garten! (+${coins} 🪙)`;
    }

    this.activeHouseEvent = null;
    this._nextEventAt = this.time + randRange(190, 260);

    this._addJournal(def?.icon || '✨', message);
    this.emit('coinGain', { amount: coins, reason: def?.title || 'Haus-Event', x: 0, y: 1.2, z: 0 });
    this.emit('houseEventClaimed', { eventId, coins, bells, message });
    this.emit('houseEventEnded', { eventId, claimed: true });
    this.emit('stateChanged', { reason: 'houseEventClaimed', eventId });
    this.save();

    return { ok: true, eventId, coins, bells, message };
  }

  // ---------------------------------------------------------------------------
  // Fotomodus-Posing
  // ---------------------------------------------------------------------------
  triggerPhotoPose(roomId = null) {
    const targetRoom = roomId && ROOMS[roomId] ? roomId : (this._lastPlayerRoom || 'living');
    const posedPetIds = [];

    for (const pet of this.pets) {
      if (pet.room !== targetRoom) continue;
      if (
        pet.state === 'sleep' ||
        pet.state === 'carried' ||
        pet.state === 'stairs' ||
        pet.state === 'jump' ||
        pet.state === 'toilet' ||
        pet.state === 'groggy'
      ) {
        continue;
      }

      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet._activeAction = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.yaw = 0;
      pet._focusTurnYaw = 0;
      pet._focusTurnUntil = this.time + 3.2;
      pet.lookAtPoint = { x: pet.x, y: pet.y + 0.65, z: pet.z + 4.5 };
      pet._lookAtUntil = this.time + 3.2;

      const learned = pet.mind.getLearnedTricks ? pet.mind.getLearnedTricks() : [];
      if (learned.length > 0) {
        const chosen = pickRandom(learned);
        const trickDef = TRICK_MAP.get(chosen.id);
        if (trickDef && (trickDef.animState !== 'trickRoll' || !pet.elevatedSpot)) {
          if (trickDef.animState === 'trickRoll') {
            const clear = this.findClearSpotForPose(pet, 0.85);
            if (clear?.moved) {
              pet.x = clear.x;
              pet.z = clear.z;
              this._syncGroundY(pet, 1);
            }
          }
          pet.state = trickDef.animState;
          pet.jumpY = trickDef.animState === 'trickJump' ? 0.48 : 0;
        } else {
          pet.state = 'sitWait';
          pet.jumpY = 0;
        }
      } else {
        const poseBySpecies = {
          dog: 'sitWait',
          cat: 'sit',
          rabbit: 'standUp',
          hamster: 'standUp',
          bird: 'sing'
        };
        pet.state = poseBySpecies[pet.species] || 'sit';
        pet.jumpY = 0;
      }

      pet.stateTimer = 3.2;
      pet._decideCooldown = 3.2;
      pet.squash = 1.1;
      pet.actionLabel = 'Posiert süß für die Kamera!';
      pet.reason = 'Schaut fröhlich in die Kamera für ein Erinnerungsfoto';
      this._setThought(pet, '📸', '📸 Lächelt für die Kamera!', 3.6);
      this._syncPetExpression(pet);
      this.emit('particles', {
        kind: 'sparkles',
        x: pet.x,
        y: pet.y + 0.55,
        z: pet.z,
        count: 6,
        color: '#ffe9a8'
      });
      posedPetIds.push(pet.id);
    }

    this.emit('photoPoseTriggered', { roomId: targetRoom, posedPetIds });
    return {
      ok: true,
      roomId: targetRoom,
      posedPetIds,
      count: posedPetIds.length
    };
  }

  // ---------------------------------------------------------------------------
  // Save / Load / Offline-Fortschritt („Während du weg warst“)
  // ---------------------------------------------------------------------------
  _buildSavePayload(albumSlice = this.album) {
    return {
      version: 2,
      storyVersion: 2,
      storyStarted: Boolean(this.storyStarted),
      onboardingActive: Boolean(this.onboardingActive),
      onboardingStepIndex: clamp(Math.floor(this.onboardingStepIndex || 0), 0, ONBOARDING_STEPS.length),
      completedChapters: [...(this.completedChapters || [])],
      savedAt: Date.now(),
      time: Math.round(this.time * 10) / 10,
      hour: Math.round(this.hour * 100) / 100,
      timeMode: this.timeMode,
      weather: this.weather,
      weatherMode: this.weatherMode,
      season: this.season,
      seasonMode: this.seasonMode === 'manual' ? 'manual' : 'auto',
      roomLights: {
        loft: this.roomLights?.loft !== false,
        bedroom: this.roomLights?.bedroom !== false,
        atelier: this.roomLights?.atelier !== false
      },
      coins: Math.floor(this.coins),
      bells: Math.floor(this.bells),
      unlockedRooms: [...this.unlockedRooms],
      gardenUpgraded: this.gardenUpgraded,
      tvOn: this.tvOn,
      bowls: { ...this.bowls },
      litterDirt: Math.round(this.litterDirt * 1000) / 1000,
      machines: Object.fromEntries(
        SMART_MACHINES.map((m) => [m.id, this.getMachineLevel(m.id)])
      ),
      furniture: this.furniture.map((f) => ({
        uid: f.uid,
        itemId: f.itemId,
        room: f.room,
        x: Math.round(f.x * 100) / 100,
        z: Math.round(f.z * 100) / 100,
        rot: Math.round((f.rot || 0) * 100) / 100
      })),
      furnitureStorage: Object.fromEntries(
        Object.entries(this.furnitureStorage || {})
          .filter(([k, v]) => SHOP_ITEM_MAP.has(k) && Number.isFinite(Number(v)) && Number(v) > 0)
          .map(([k, v]) => [k, Math.floor(Number(v))])
      ),
      spawnedStarterUids: [...(this.spawnedStarterUids || [])],
      starterFurnitureMigratedV27: true,
      hideAndSeekFoundCount: Math.max(0, Math.floor(this.hideAndSeekFoundCount || 0)),
      completedPhotoCommissions: Math.max(0, Math.floor(this.completedPhotoCommissions || 0)),
      activePhotoCommissionId: this.activePhotoCommission?.id || null,
      claimedHouseLevel: Math.max(1, Math.floor(this._claimedHouseLevel || 1)),
      ownedAccessories: [...this.ownedAccessories],
      ownedRoomStyles: [...(this.ownedRoomStyles || ['classic'])],
      roomStyles: { ...(this.roomStyles || {}) },
      shopDeliveryCooldowns: this.neighborhood?.exportShopCooldowns?.() || null,
      pets: this.pets.map((p) => ({
        id: p.id,
        name: p.name,
        room: p.room,
        x: Math.round(p.x * 100) / 100,
        z: Math.round(p.z * 100) / 100,
        yaw: Math.round(p.yaw * 100) / 100,
        roomStayTimer: Math.round((p.roomStayTimer || 0) * 10) / 10,
        accessory: p.accessory || null,
        personalLog: (p.personalLog || []).slice(0, 12),
        mind: p.mind.serialize()
      })),
      treasures: this.treasures.slice(0, 8),
      carryItems: (this.carryItems || []).map((item) => ({
        id: item.id,
        room: item.room,
        x: Math.round(item.x * 100) / 100,
        z: Math.round(item.z * 100) / 100
      })),
      mischiefProps: (this.mischiefProps || []).slice(0, MISCHIEF_PROP_MAX_TOTAL).map((p) => ({
        id: p.id,
        kind: p.kind,
        room: p.room,
        x: Math.round(p.x * 100) / 100,
        y: Math.round((p.y || 0) * 100) / 100,
        z: Math.round(p.z * 100) / 100,
        rot: Number.isFinite(p.rot) ? Math.round(p.rot * 100) / 100 : 0,
        spotId: p.spotId || null,
        knocked: p.knocked !== false,
        createdAt: typeof p.createdAt === 'number' ? p.createdAt : this.time
      })),
      activeQuests: this.activeQuests.map((q) => ({
        id: q.id,
        progress: q.progress,
        completed: q.completed
      })),
      questCursor: this._questCursor,
      completedQuestsCount: Math.max(0, Math.floor(this.completedQuestsCount || 0)),
      unlockedTracks: [...this.unlockedTracks],
      musicMode: this.musicMode === 'single' ? 'single' : 'auto',
      activeTrackId: this.activeTrackId || 'pfoten_morgen',
      musicVolume: clamp(Number.isFinite(this.musicVolume) ? this.musicVolume : 0.72, 0, 1),
      journal: this.journal.slice(0, 25),
      album: albumSlice.slice(0, 18),
      unlockedMoments: [...this.unlockedMoments],
      unlockedStickers: [...(this.unlockedStickers || [])],
      seenSeasons: [...(this.seenSeasons || [this.season])],
      relationships: Object.fromEntries(
        Object.entries(this.relationships || {}).map(([k, v]) => [
          k,
          {
            score: Math.round(clamp(v?.score ?? 20, 0, 100) * 10) / 10,
            interactions: Math.max(0, Math.floor(v?.interactions || 0)),
            lastTogetherAt: typeof v?.lastTogetherAt === 'number' && Number.isFinite(v.lastTogetherAt) ? Math.round(v.lastTogetherAt * 10) / 10 : 0
          }
        ])
      ),
      mailbox: this.neighborhood ? this.neighborhood.serializeMailbox() : { hasUnreadMail: false, latestMail: null }
    };
  }

  save() {
    if (typeof localStorage === 'undefined') return false;
    let albumCopy = this.album.slice(0, 18);
    while (true) {
      try {
        const json = JSON.stringify(this._buildSavePayload(albumCopy));
        localStorage.setItem(SAVE_KEY, json);
        return true;
      } catch {
        if (albumCopy.length > 0) {
          albumCopy = albumCopy.slice(0, albumCopy.length - 1);
          this.album = albumCopy;
          continue;
        }
        return false;
      }
    }
  }

  load() {
    if (typeof localStorage === 'undefined') return false;
    let raw = null;
    try {
      raw = localStorage.getItem(SAVE_KEY);
    } catch {
      return false;
    }
    if (!raw) return false;

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return false;
    }
    if (!data || typeof data !== 'object') return false;

    this.time = typeof data.time === 'number' && Number.isFinite(data.time) ? data.time : 0;
    this.hour = typeof data.hour === 'number' && Number.isFinite(data.hour) ? ((data.hour % 24) + 24) % 24 : 10.5;
    this.timeMode = ['auto', 'morning', 'noon', 'dusk', 'night'].includes(data.timeMode) ? data.timeMode : 'auto';
    this.weather = WEATHERS.includes(data.weather) ? data.weather : 'sunny';
    this.weatherMode = data.weatherMode === 'auto' || WEATHERS.includes(data.weatherMode) ? data.weatherMode : 'auto';
    this._lightningTimer = randRange(9, 18);
    this.season = SEASONS.includes(data.season) ? data.season : 'spring';
    this.seasonMode = data.seasonMode === 'manual' ? 'manual' : 'auto';
    this._seasonTimer = 260;

    if (data.roomLights && typeof data.roomLights === 'object') {
      this.roomLights = {
        loft: typeof data.roomLights.loft === 'boolean' ? data.roomLights.loft : true,
        bedroom: typeof data.roomLights.bedroom === 'boolean' ? data.roomLights.bedroom : true,
        atelier: typeof data.roomLights.atelier === 'boolean' ? data.roomLights.atelier : true
      };
      this._roomLightsManualOff = {
        loft: !this.roomLights.loft,
        bedroom: !this.roomLights.bedroom,
        atelier: !this.roomLights.atelier
      };
    } else {
      this.roomLights = { loft: true, bedroom: true, atelier: true };
      this._roomLightsManualOff = { loft: false, bedroom: false, atelier: false };
    }
    this._lastLightPhase = (this.hour >= 19 || this.hour < 6) ? 'night' : 'day';

    this.coins = typeof data.coins === 'number' && Number.isFinite(data.coins) ? Math.max(0, Math.floor(data.coins)) : 120;
    this.bells = typeof data.bells === 'number' && Number.isFinite(data.bells) ? Math.max(0, Math.floor(data.bells)) : 5;

    const isStoryV2Save =
      typeof data.storyStarted === 'boolean' ||
      (typeof data.storyVersion === 'number' && Number.isFinite(data.storyVersion) && data.storyVersion >= 2);

    if (isStoryV2Save) {
      this.storyStarted = Boolean(data.storyStarted);
      this.onboardingStepIndex =
        typeof data.onboardingStepIndex === 'number' && Number.isFinite(data.onboardingStepIndex)
          ? clamp(Math.floor(data.onboardingStepIndex), 0, ONBOARDING_STEPS.length)
          : data.onboardingActive === false
            ? ONBOARDING_STEPS.length
            : 0;
      this.onboardingActive =
        typeof data.onboardingActive === 'boolean'
          ? data.onboardingActive && this.onboardingStepIndex < ONBOARDING_STEPS.length
          : this.onboardingStepIndex < ONBOARDING_STEPS.length;
      this.completedChapters = new Set(
        Array.isArray(data.completedChapters)
          ? data.completedChapters.filter((id) => STORY_CHAPTER_MAP.has(id))
          : []
      );
      if (Array.isArray(data.unlockedRooms)) {
        this.unlockedRooms = new Set(data.unlockedRooms.filter((r) => Boolean(ROOMS[r])));
      } else {
        this.unlockedRooms = new Set(['living']);
      }
      this.unlockedRooms.add('living');
    } else {
      // Abwärtskompatible Legacy-Save-Migration: bestehende Spielstände starten sofort ohne Intro mit allen alten Räumen!
      this.storyStarted = true;
      this.onboardingActive = false;
      this.onboardingStepIndex = ONBOARDING_STEPS.length;
      this.completedChapters = new Set();
      if (Array.isArray(data.unlockedRooms)) {
        this.unlockedRooms = new Set(data.unlockedRooms.filter((r) => Boolean(ROOMS[r])));
      } else {
        this.unlockedRooms = new Set(['living', 'kitchen', 'garden']);
      }
      this.unlockedRooms.add('living');
      this.unlockedRooms.add('kitchen');
      this.unlockedRooms.add('garden');
    }

    this.gardenUpgraded = Boolean(data.gardenUpgraded);
    this.tvOn = typeof data.tvOn === 'boolean' ? data.tvOn : true;
    this.litterDirt =
      typeof data.litterDirt === 'number' && Number.isFinite(data.litterDirt)
        ? clamp(data.litterDirt, 0, 1)
        : 0;
    this.machines = {};
    for (const m of SMART_MACHINES) {
      const savedLvl = data.machines && typeof data.machines[m.id] === 'number' && Number.isFinite(data.machines[m.id])
        ? clamp(Math.floor(data.machines[m.id]), 0, 3)
        : 0;
      this.machines[m.id] = savedLvl;
    }
    this._machineCooldowns = {};
    this.roboVacState = {
      active: (this.machines.roboVac || 0) > 0,
      room: 'kitchen',
      x: 1.15,
      z: 0.65,
      yaw: 0,
      targetX: 1.15,
      targetZ: 0.65,
      cleaning: false,
      riderPetId: null,
      rideUntil: 0,
      _waitTimer: 0
    };
    this.ball = {
      active: false,
      x: 12.5,
      y: 0,
      z: 0.5,
      room: 'garden',
      launchedAt: -99,
      until: 0
    };
    this._elevatedOccupants = new Map();
    this._loftAttractionOccupants = new Map();
    this._secondFloorAttractionOccupants = new Map();
    this._lastLoftVisitAt = -60;
    this._lastSecondFloorVisitAt = -60;

    if (data.bowls && typeof data.bowls === 'object') {
      this.bowls = {
        food: clamp(typeof data.bowls.food === 'number' ? data.bowls.food : 0.85, 0, 1),
        water: clamp(typeof data.bowls.water === 'number' ? data.bowls.water : 0.9, 0, 1),
        max: 1.0
      };
    }

    if (Array.isArray(data.ownedAccessories)) {
      this.ownedAccessories = new Set(
        data.ownedAccessories.filter((id) => PET_ACCESSORY_MAP.has(id) || SHOP_ITEM_MAP.has(id))
      );
      this.inventory.ownedAccessories = this.ownedAccessories;
    }

    if (Array.isArray(data.ownedRoomStyles)) {
      this.ownedRoomStyles = new Set([
        'classic',
        ...data.ownedRoomStyles.filter((id) => ROOM_STYLE_MAP.has(id))
      ]);
    } else {
      this.ownedRoomStyles = new Set(['classic']);
    }
    this.inventory.ownedRoomStyles = this.ownedRoomStyles;
    if (data.shopDeliveryCooldowns && this.neighborhood?.importShopCooldowns) {
      this.neighborhood.importShopCooldowns(data.shopDeliveryCooldowns);
    }

    if (data.roomStyles && typeof data.roomStyles === 'object') {
      const cleanStyles = {};
      for (const [rId, sId] of Object.entries(data.roomStyles)) {
        if (ROOMS[rId] && ROOM_STYLE_MAP.has(sId)) {
          cleanStyles[rId] = sId;
        }
      }
      this.roomStyles = cleanStyles;
    } else {
      this.roomStyles = {};
    }

    this.spawnedStarterUids = new Set(
      Array.isArray(data.spawnedStarterUids)
        ? data.spawnedStarterUids.filter((id) => typeof id === 'string' && id)
        : []
    );
    const hasMigratedV27 = Boolean(data.starterFurnitureMigratedV27);

    if (Array.isArray(data.furniture) && (hasMigratedV27 || data.furniture.length > 0)) {
      const loftUnlocked = this.unlockedRooms.has('loft');
      this.furniture = [];
      for (const f of data.furniture) {
        if (!f || !SHOP_ITEM_MAP.has(f.itemId)) continue;
        let fRoom = f.room;
        let fx = f.x;
        let fz = f.z;
        // Migration bestehender Savegames: `init-scratch` zieht automatisch ins 1. OG (`loft`, -6.85, -1.45),
        // sobald `loft` freigeschaltet ist — und wartet ansonsten sicher in `living` (-3.85, -1.65)!
        if (f.uid === 'init-scratch') {
          if (loftUnlocked && fRoom === 'living') {
            fRoom = 'loft';
            fx = -6.85;
            fz = -1.45;
          } else if (!loftUnlocked && fRoom === 'loft') {
            fRoom = 'living';
            fx = -3.85;
            fz = -1.65;
          } else if (
            fRoom === 'living' &&
            Number.isFinite(fx) &&
            Number.isFinite(fz) &&
            fx > -3.5 &&
            fz < -1.1
          ) {
            fx = -3.85;
            fz = -1.65;
          }
        }
        // Migration alter Savegames: Garten-Sonnenliege aus der Teich-Engstelle (11.4, -1.7) frei auf (9.4, -1.95) rücken
        if (
          f.uid === 'init-garden-liege' &&
          fRoom === 'garden' &&
          Number.isFinite(fx) &&
          Number.isFinite(fz) &&
          fx > 10.4 &&
          fz < -0.6
        ) {
          fx = 9.4;
          fz = -1.95;
        }
        if (!this.unlockedRooms.has(fRoom)) continue;
        // Auto-Rettung: Möbel, die versehentlich eine Treppe oder Tür blockieren, sanft 1 Schritt beiseite rücken!
        const pos = this._nudgeFurnitureOutOfKeepClear(fRoom, fx, fz, f.itemId, f.uid);
        const restoredFurn = {
          uid: f.uid || uid('furn'),
          itemId: f.itemId,
          room: fRoom,
          x: pos.x,
          z: pos.z,
          rot: Number.isFinite(f.rot) ? f.rot : 0,
          occupant: null
        };
        this.furniture.push(restoredFurn);
        if (INITIAL_FURNITURE_MAP.has(restoredFurn.uid)) {
          this.spawnedStarterUids.add(restoredFurn.uid);
        }
      }
    }

    // Verlustfreie Save-Migration V27: einmalig die 8 neuen dynamischen Start-Möbel für bereits freigeschaltete Räume ergänzen
    // und die 6 bestehenden Start-UIDs markieren, damit bereits eingelagerte/verkaufte alte Start-Möbel dauerhaft wegbleiben!
    if (!hasMigratedV27) {
      for (const legacyUid of LEGACY_STARTER_FURNITURE_UIDS) {
        const legacyDef = INITIAL_FURNITURE_MAP.get(legacyUid);
        if (!legacyDef || this.unlockedRooms.has(legacyDef.room)) {
          this.spawnedStarterUids.add(legacyUid);
        }
      }
      for (const newUid of NEW_STARTER_FURNITURE_UIDS_V27) {
        const def = INITIAL_FURNITURE_MAP.get(newUid);
        if (!def || !this.unlockedRooms.has(def.room)) continue;
        if (this.furniture.some((f) => f.uid === newUid)) {
          this.spawnedStarterUids.add(newUid);
          continue;
        }
        const pos = this.isFurnitureSpotClear(def.room, def.x, def.z, def.itemId, def.uid).ok
          ? { x: def.x, z: def.z }
          : this._nudgeFurnitureOutOfKeepClear(def.room, def.x, def.z, def.itemId, def.uid);
        this.furniture.push({
          uid: def.uid,
          itemId: def.itemId,
          room: def.room,
          x: pos.x,
          z: pos.z,
          rot: def.rot || 0,
          occupant: null
        });
        this.spawnedStarterUids.add(newUid);
      }
    }
    this._starterFurnitureMigratedV27 = true;

    // Kostenloses Möbel-Lager sauber wiederherstellen
    this.furnitureStorage = {};
    if (data.furnitureStorage && typeof data.furnitureStorage === 'object') {
      for (const [itemId, rawCount] of Object.entries(data.furnitureStorage)) {
        const item = SHOP_ITEM_MAP.get(itemId);
        const cnt = Math.floor(Number(rawCount));
        if (item && item.category === 'furniture' && Number.isFinite(cnt) && cnt > 0) {
          this.furnitureStorage[itemId] = cnt;
        }
      }
    }

    if (Array.isArray(data.pets) && data.pets.length > 0) {
      const restoredPets = [];
      data.pets.forEach((sp, idx) => {
        const def =
          (isStoryV2Save ? STARTER_CHOICE_MAP.get(sp.id) : null) ||
          STARTER_MAP.get(sp.id) ||
          ADOPTION_MAP.get(sp.id) ||
          STARTER_CHOICE_MAP.get(sp.id);
        if (def) {
          restoredPets.push(this._createPetInstance(def, sp, idx));
        }
      });
      if (restoredPets.length > 0) {
        this.pets = restoredPets;
      }
    }

    if (Array.isArray(data.treasures)) {
      this.treasures = data.treasures
        .filter((t) => t && this.unlockedRooms.has(t.room))
        .slice(0, 8)
        .map((t) => ({
          id: t.id || uid('tr'),
          x: t.x,
          y: ROOMS[t.room].floorY,
          z: t.z,
          room: t.room,
          coins: Math.max(5, Math.floor(t.coins || 15)),
          kind: ['coin', 'clover', 'gift'].includes(t.kind) ? t.kind : 'coin',
          bornAt: typeof t.bornAt === 'number' ? t.bornAt : this.time
        }));
    }

    const savedCarryMap = new Map(
      Array.isArray(data.carryItems)
        ? data.carryItems.filter((ci) => ci && typeof ci.id === 'string').map((ci) => [ci.id, ci])
        : []
    );
    this.carryItems = CARRY_ITEMS
      .filter((item) => {
        const saved = savedCarryMap.get(item.id);
        const roomId = saved && this.unlockedRooms.has(saved.room) ? saved.room : item.room;
        return this.unlockedRooms.has(roomId);
      })
      .map((item) => this._buildCarryItem(item, savedCarryMap.get(item.id) || null));
    this.carriedPetId = null;
    this.bubbleMachineActive = false;
    this._bubbleMachineUntil = 0;

    if (Array.isArray(data.mischiefProps)) {
      this.mischiefProps = data.mischiefProps
        .filter((p) => p && VALID_MISCHIEF_PROP_KINDS.has(p.kind) && this.unlockedRooms.has(p.room))
        .slice(0, MISCHIEF_PROP_MAX_TOTAL)
        .map((p) => ({
          id:
            p.id ||
            uid(
              p.kind === 'glass'
                ? 'glass'
                : p.kind === 'kibbleMess'
                  ? 'kibble'
                  : p.kind === 'mudPrints'
                    ? 'mud'
                    : 'hole'
            ),
          kind: p.kind,
          room: p.room,
          x: Number.isFinite(p.x) ? p.x : 0,
          y: Number.isFinite(p.y) ? p.y : 0,
          z: Number.isFinite(p.z) ? p.z : 0,
          rot: Number.isFinite(p.rot) ? p.rot : 0,
          spotId: p.spotId || null,
          knocked: p.knocked !== false,
          createdAt: typeof p.createdAt === 'number' ? p.createdAt : this.time
        }));
    } else {
      this.mischiefProps = [];
    }
    this._globalMischiefCooldownUntil = 0;

    this._questCursor = typeof data.questCursor === 'number' ? data.questCursor : 0;
    if (Array.isArray(data.activeQuests)) {
      const tplMap = new Map(QUEST_TEMPLATES.map((q) => [q.id, q]));
      this.activeQuests = data.activeQuests
        .map((sq) => {
          const tpl = tplMap.get(sq.id);
          if (!tpl) return null;
          const progress = clamp(Number(sq.progress) || 0, 0, tpl.target);
          return {
            ...tpl,
            progress,
            completed: Boolean(sq.completed) || progress >= tpl.target
          };
        })
        .filter(Boolean)
        .slice(0, 3);
    }
    this._refillActiveQuests();

    if (Array.isArray(data.journal)) {
      this.journal = data.journal.slice(0, 25);
    }
    if (Array.isArray(data.album)) {
      this.album = data.album.slice(0, 18);
    }
    if (Array.isArray(data.unlockedMoments)) {
      this.unlockedMoments = new Set(data.unlockedMoments.filter((id) => MOMENT_BADGE_MAP.has(id)));
    } else {
      this.unlockedMoments = new Set();
    }

    if (Array.isArray(data.unlockedStickers)) {
      this.unlockedStickers = new Set(data.unlockedStickers.filter((id) => STICKER_MAP.has(id)));
    } else {
      this.unlockedStickers = new Set();
    }

    this.seenSeasons = new Set(
      Array.isArray(data.seenSeasons) ? data.seenSeasons.filter((s) => SEASONS.includes(s)) : []
    );
    this.seenSeasons.add(this.season);

    this.relationships = {};
    if (data.relationships && typeof data.relationships === 'object') {
      for (const [k, v] of Object.entries(data.relationships)) {
        if (typeof k === 'string' && k.includes('|') && v && typeof v === 'object') {
          this.relationships[k] = {
            score: Math.round(clamp(Number.isFinite(v.score) ? v.score : 20, 0, 100) * 10) / 10,
            interactions: typeof v.interactions === 'number' && Number.isFinite(v.interactions) ? Math.max(0, Math.floor(v.interactions)) : 0,
            lastTogetherAt: typeof v.lastTogetherAt === 'number' && Number.isFinite(v.lastTogetherAt) ? Math.max(0, v.lastTogetherAt) : 0
          };
        }
      }
    }
    this._initDefaultRelationships();

    this.activeHouseEvent = null;
    this._nextEventAt = this.time + 55;
    this._lastHouseEventId = null;
    this._lastTalentShowAt = -999;

    if (this.neighborhood && data.mailbox && typeof data.mailbox === 'object') {
      this.neighborhood.restoreMailbox(data.mailbox);
    }

    if (this.storyStarted && !this.onboardingActive && typeof data.savedAt === 'number' && Number.isFinite(data.savedAt)) {
      const elapsedMs = Date.now() - data.savedAt;
      if (elapsedMs > 2 * 60 * 1000) {
        this._generateAwayReport(elapsedMs);
      }
    }

    this._vetCheckAcc = 0;
    this._starterCheckupTriggered =
      this.time >= 45 ||
      this.pets.some((p) => (p.mind?.vetCheckups || 0) > 0 || p.mind?.condition === 'checkupDue');

    const inferredQuests =
      Math.max(0, Math.floor(this._questCursor || 0) - 3) +
      this.activeQuests.filter((q) => q.completed).length;
    this.completedQuestsCount =
      typeof data.completedQuestsCount === 'number' && Number.isFinite(data.completedQuestsCount)
        ? Math.max(0, Math.floor(data.completedQuestsCount))
        : inferredQuests;

    this.unlockedTracks = new Set(STARTER_TRACK_IDS);
    if (Array.isArray(data.unlockedTracks)) {
      for (const trackId of data.unlockedTracks) {
        if (typeof trackId === 'string' && trackId) {
          this.unlockedTracks.add(trackId);
        }
      }
    }
    this.musicMode = data.musicMode === 'single' ? 'single' : 'auto';
    this.activeTrackId =
      typeof data.activeTrackId === 'string' && this.unlockedTracks.has(data.activeTrackId)
        ? data.activeTrackId
        : 'pfoten_morgen';
    this.musicVolume =
      typeof data.musicVolume === 'number' && Number.isFinite(data.musicVolume)
        ? clamp(data.musicVolume, 0, 1)
        : 0.72;
    this.unseenTrackUnlocks = 0;
    this._lastMusicReactionAt = this.time - 20;
    this.checkMusicUnlocks({ silent: true });
    this.checkAllStickers({ silent: true });
    if (!isStoryV2Save) {
      this.checkStoryChapters({ silent: true });
    }

    // Versteckspiel, Foto-Aufträge & beanspruchte Haus-Stufen-Geschenke wiederherstellen
    this.activeHideAndSeek = null;
    this._nextHideAndSeekAt = this.time + 210;
    this.hideAndSeekFoundCount =
      typeof data.hideAndSeekFoundCount === 'number' && Number.isFinite(data.hideAndSeekFoundCount)
        ? Math.max(0, Math.floor(data.hideAndSeekFoundCount))
        : 0;
    this.completedPhotoCommissions =
      typeof data.completedPhotoCommissions === 'number' && Number.isFinite(data.completedPhotoCommissions)
        ? Math.max(0, Math.floor(data.completedPhotoCommissions))
        : 0;
    if (typeof data.activePhotoCommissionId === 'string' && PHOTO_COMMISSION_MAP.has(data.activePhotoCommissionId)) {
      this.activePhotoCommission = { ...PHOTO_COMMISSION_MAP.get(data.activePhotoCommissionId) };
    } else {
      this.activePhotoCommission = null;
    }
    this._ensurePhotoCommission();

    const loadedHouseLvl = this.getHouseProgress().level || 1;
    this._claimedHouseLevel =
      typeof data.claimedHouseLevel === 'number' && Number.isFinite(data.claimedHouseLevel)
        ? Math.max(1, Math.floor(data.claimedHouseLevel))
        : loadedHouseLvl;

    this.emit('stateChanged', { reason: 'loaded' });
    return true;
  }

  _generateAwayReport(elapsedMs) {
    const minutesAway = Math.max(2, Math.round(elapsedMs / 60000));
    const bonusCoins = 0;
    const highlights = [];

    const factor = clamp(minutesAway / 60, 0.1, 1.0);
    if (this.unlockedRooms.has('kitchen')) {
      this.bowls.food = clamp(this.bowls.food - 0.12 * factor, 0.35, 1.0);
      this.bowls.water = clamp(this.bowls.water - 0.1 * factor, 0.4, 1.0);
    }

    for (const pet of this.pets) {
      pet.mind.energy = clamp(pet.mind.energy + 0.18 * factor, 0.45, 0.95);
      pet.mind.hunger = clamp(pet.mind.hunger + 0.1 * factor, 0.15, 0.58);
      pet.mind.thirst = clamp(pet.mind.thirst + 0.08 * factor, 0.12, 0.55);
      pet.mind.play = clamp(pet.mind.play + 0.14 * factor, 0.35, 0.92);
    }

    const boxPet = this.pets.find((p) => p.mind.hasQuirk('boxKing')) || this.pets[0];
    if (boxPet) {
      highlights.push(`📦 ${boxPet.name} hat ausgiebig im Pappkarton geschlummert.`);
    }

    const digPet = this.pets.find((p) => p.mind.hasQuirk('treasureDigger')) || this.pets[this.pets.length - 1];
    if (digPet && digPet.id !== boxPet?.id) {
      highlights.push(`🌿 ${digPet.name} freut sich schon auf eine Runde Spielen mit dir!`);
    }

    if (this.pets.length >= 2) {
      const a = this.pets[0];
      const b = this.pets[1];
      a.mind.befriend(b.id, 0.08);
      b.mind.befriend(a.id, 0.08);
      highlights.push(`💕 ${a.name} und ${b.name} haben gemeinsam ein gemütliches Nickerchen gehalten.`);
    }

    if (this.unlockedRooms.has('garden') && this.treasures.length < 2) {
      this._spawnTreasureAt('garden', 10.8 + randRange(-1.2, 1.6), 1.6 + randRange(-0.8, 0.8), 'coin', 8, true);
    }

    this.awayReport = {
      minutesAway,
      highlights: highlights.slice(0, 3),
      bonusCoins
    };
    this._addJournal('🌟', `Willkommen zurück nach ${minutesAway} Min. Pause – deine Tiere freuen sich auf dich!`);
  }

  resetSave() {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch {
        // ignore
      }
    }
    this._initDefaultState();
    this.emit('stateChanged', { reason: 'reset' });
    return true;
  }
}
