import * as THREE from '../vendor/three.module.min.js';
import * as Catalog from './data/catalog.js?v=40';
import { ROOMS, SHOP_ITEMS, SPECIES, TOOLS, MUSIC_TRACKS, SMART_MACHINES, TRICKS, HOUSE_EVENTS } from './data/catalog.js?v=40';
import { WorldSim } from './sim/worldSim.js?v=40';
import { HouseBuilder } from './render/houseBuilder.js?v=40';
import { NeighborhoodBuilder } from './render/neighborhoodBuilder.js?v=40';
import { optimizeStaticWorld } from './render/sceneOptimizer.js?v=40';
import * as PetMeshMod from './render/petMesh.js?v=40';
import { PetMesh } from './render/petMesh.js?v=40';
import { EffectsManager } from './render/effects.js?v=40';
import { CameraRig } from './render/cameraRig.js?v=40';
import { SoundEngine } from './audio/soundEngine.js?v=40';
import { HudController } from './ui/hud.js?v=40';
import { createIdleManager } from './app/idleManager.js?v=40';
import { SceneManager } from './app/sceneManager.js?v=40';

const FALLBACK_PET_ACCESSORIES = [
  { id: 'bow', name: 'Rosa Schleife', icon: '🎀', price: 55, currency: 'coins', minHouseLevel: 1, color: '#f08aa8', desc: 'Eine flauschige Schleife fürs Köpfchen.' },
  { id: 'scarf', name: 'Kuschel-Halstuch', icon: '🧣', price: 75, currency: 'coins', minHouseLevel: 1, color: '#e07a5f', desc: 'Warmes Filz-Halstuch für kühle Tage.' },
  { id: 'flowerCrown', name: 'Blütenkranz', icon: '🌸', price: 95, currency: 'coins', minHouseLevel: 1, color: '#f4a7c1', desc: 'Duftender Kranz aus Gänseblümchen.' },
  { id: 'sunglasses', name: 'Sonnenbrille', icon: '🕶️', price: 130, currency: 'coins', minHouseLevel: 2, color: '#3b4252', desc: 'Extra cool im Sonnengarten!' },
  { id: 'partyHat', name: 'Party-Hütchen', icon: '🎉', price: 150, currency: 'coins', minHouseLevel: 2, color: '#f2b749', desc: 'Mit kleinem Pompon für Festtage.' },
  { id: 'crown', name: 'Goldkrone', icon: '👑', price: 4, currency: 'bells', minHouseLevel: 2, color: '#f0be3c', desc: 'Für den kleinen König oder die Königin im Haus.' },
  { id: 'wizardHat', name: 'Zauberhut', icon: '🧙', price: 240, currency: 'coins', minHouseLevel: 3, color: '#5b4b8a', desc: 'Sternenhut mit magischem Glitzer.' },
  { id: 'wings', name: 'Schmetterlings-Flügel', icon: '🦋', price: 6, currency: 'bells', minHouseLevel: 3, color: '#8ac6f2', desc: 'Schimmernde Flügelchen auf dem Rücken.' }
];

const FALLBACK_ROOM_STYLES = [
  { id: 'classic', name: 'Gemütliches Zuhause', icon: '🏡', price: 0, currency: 'coins', wallHex: '#f4ead8', accentHex: '#d6b084', floorHex: '#c99b6d', desc: 'Warme Creme-Wände und helles Holz.' },
  { id: 'pastel', name: 'Pastell-Blüten', icon: '🌸', price: 120, currency: 'coins', wallHex: '#fce8ef', accentHex: '#f2b5cc', floorHex: '#e8d0ba', desc: 'Zartes Rosé mit frühlingshafter Wärme.' },
  { id: 'woodland', name: 'Waldkuschel', icon: '🌲', price: 165, currency: 'coins', wallHex: '#e6f0e4', accentHex: '#7da684', floorHex: '#a77b54', desc: 'Sanftes Salbeigrün und warmes Eichenholz.' },
  { id: 'starry', name: 'Sternennacht', icon: '🌙', price: 4, currency: 'bells', wallHex: '#dce4f7', accentHex: '#7a8cc9', floorHex: '#9d8c7a', desc: 'Verträumtes Nachtblau mit goldenem Schimmer.' },
  { id: 'ocean', name: 'Meeresbrise', icon: '🐚', price: 210, currency: 'coins', wallHex: '#e0f4f7', accentHex: '#6cb7c7', floorHex: '#d7be98', desc: 'Luftiges Türkis und heller Sandboden.' }
];

function getPetAccessoriesList() {
  const base = Array.isArray(Catalog.PET_ACCESSORIES) && Catalog.PET_ACCESSORIES.length
    ? Catalog.PET_ACCESSORIES
    : FALLBACK_PET_ACCESSORIES;
  const byId = new Map();
  for (const item of base) {
    if (item?.id) byId.set(item.id, item);
  }
  for (const item of SHOP_ITEMS) {
    if (item?.category === 'accessory' && item.id && !byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }
  return [...byId.values()];
}

function getRoomStylesList() {
  return Array.isArray(Catalog.ROOM_STYLES) && Catalog.ROOM_STYLES.length
    ? Catalog.ROOM_STYLES
    : FALLBACK_ROOM_STYLES;
}

function applyPetVisualAccessory(mesh, accessoryId) {
  if (!mesh) return;
  const nextId = accessoryId || null;
  if (typeof PetMeshMod.setPetAccessory === 'function') {
    PetMeshMod.setPetAccessory(mesh, nextId);
  } else if (typeof mesh.setAccessory === 'function') {
    mesh.setAccessory(nextId);
  }
}

const canvas = document.getElementById('scene-canvas');

// 1. Three.js Renderer (warmes Filz- & Puppenhaus-Lighting; preserveDrawingBuffer:false für Safari/Metal Fast-Path)
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: false
});
function applyRendererPixelRatio() {
  const isTouchOrSmall =
    window.innerWidth <= 1024 ||
    Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchOrSmall ? 1.5 : 2));
}
applyRendererPixelRatio();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();

// 2. Kernmodule initialisieren
const sim = new WorldSim({ autoLoad: true });
const house = new HouseBuilder(scene);
const neighborhood = new NeighborhoodBuilder(scene);
const effects = new EffectsManager(scene);
const cameraRig = new CameraRig(window.innerWidth, window.innerHeight);
const sound = new SoundEngine();

let musicBootSyncDone = false;
sound.setUnlockedTracks?.([...sim.unlockedTracks]);
sound.setPlaylistMode?.(sim.musicMode || 'auto');
sound.setMusicVolume?.(sim.musicVolume ?? 0.72);
if (sim.activeTrackId && sim.unlockedTracks.has(sim.activeTrackId)) {
  sound.setTrack?.(sim.activeTrackId, { manual: false });
}

function getMusicUiState() {
  const rawTracks = typeof sound.getTracks === 'function' ? sound.getTracks() : null;
  const fallbackTracks = Array.isArray(MUSIC_TRACKS) ? MUSIC_TRACKS : [];
  const tracks = Array.isArray(rawTracks) && rawTracks.length ? rawTracks : fallbackTracks;
  const currentTrackId =
    sound.getCurrentTrackId?.() || sim.activeTrackId || tracks[0]?.id || 'pfoten_morgen';
  const currentTrack =
    sound.getCurrentTrack?.() || tracks.find((t) => t.id === currentTrackId) || tracks[0] || null;
  const playlistMode = sound.getPlaylistMode?.() || sim.musicMode || 'auto';
  const musicVolume =
    typeof sound.getMusicVolume === 'function'
      ? sound.getMusicVolume()
      : (sim.musicVolume ?? 0.72);
  const musicEnabled = Boolean(sound.musicEnabled);
  const sfxEnabled = Boolean(sound.sfxEnabled);
  const muted = Boolean(sound.muted);
  return {
    tracks,
    currentTrackId,
    currentTrack,
    playlistMode,
    musicVolume,
    musicEnabled,
    sfxEnabled,
    muted,
    isPlaying: musicEnabled && !muted
  };
}

function syncAllRoomStates() {
  const hasKitchen = sim.unlockedRooms.has('kitchen');
  const hasGarden = sim.unlockedRooms.has('garden');
  const hasLoft = sim.unlockedRooms.has('loft');
  const hasBedroom = sim.unlockedRooms.has('bedroom');
  const hasAtelier = sim.unlockedRooms.has('atelier');
  house.setRoomUnlockStates?.({
    kitchen: hasKitchen,
    garden: hasGarden,
    loft: hasLoft,
    bedroom: hasBedroom,
    atelier: hasAtelier
  });
  house.setLoftUnlocked?.(hasLoft);
  house.setUpperRoomsUnlocked?.(hasBedroom, hasAtelier);
  cameraRig.setUpperFloorVisible?.(hasBedroom || hasAtelier);
}

function syncUpperFloorState() {
  syncAllRoomStates();
}

function syncAllRoomStyles() {
  const stylesMap = sim.roomStyles && typeof sim.roomStyles === 'object' ? sim.roomStyles : {};
  const catalog = getRoomStylesList();
  const classicDef = catalog.find((s) => s.id === 'classic') || null;
  for (const roomId of Object.keys(ROOMS)) {
    const styleId = stylesMap[roomId] || 'classic';
    const styleDef = catalog.find((s) => s.id === styleId) || classicDef;
    if (styleDef) {
      house.applyRoomStyle?.(roomId, styleDef);
    }
  }
}

function syncActiveHouseTheme() {
  const activeHouseId = sim.currentHouseId || 'home';
  house.setHouseTheme?.(activeHouseId);
  neighborhood.setHouseTheme?.(activeHouseId);
  house.syncFurniture(sim.furniture);
  syncAllRoomStyles();
  const brandBtn = document.getElementById('brand-btn');
  if (brandBtn) {
    brandBtn.title =
      activeHouseId === 'coastalVilla'
        ? '🌊 Küsten-Villa „Leuchtturm-Blick“ · Ganzes Haus zeigen'
        : activeHouseId === 'forestCabin'
          ? '🪵 Wald-Blockhaus „Moosbach“ · Ganzes Haus zeigen'
          : '🏡 Schnurr & Wusel · Gesamtes Haus & Garten zeigen';
  }
}

syncAllRoomStates();
syncActiveHouseTheme();
house.setGardenUpgraded(sim.gardenUpgraded);
house.setMusicBoxActive?.(Boolean(sim.loftMusicBoxActive));
house.setBubbleMachineActive?.(Boolean(sim.bubbleMachineActive));
house.setRoomLights?.(sim.roomLights || { loft: true, bedroom: true, atelier: true });

let lastMachinesSig = '';
function syncMachinesIfNeeded(force = false) {
  const m = sim.machines && typeof sim.machines === 'object' ? sim.machines : {};
  const sig = SMART_MACHINES.map((def) => `${def.id}:${Number(m[def.id]) || 0}`).join('|');
  if (force || sig !== lastMachinesSig) {
    lastMachinesSig = sig;
    house.syncMachines?.(sim.machines);
  }
}
syncMachinesIfNeeded(true);

let lastMischiefPropsSig = '';
function syncMischiefPropsIfNeeded(force = false) {
  const props = Array.isArray(sim.mischiefProps) ? sim.mischiefProps : [];
  const sig = props.map((p) => `${p?.id || ''}:${p?.kind || ''}:${p?.x ?? ''}:${p?.z ?? ''}:${p?.rot ?? ''}`).join('|');
  if (force || sig !== lastMischiefPropsSig) {
    lastMischiefPropsSig = sig;
    house.syncMischiefProps?.(props);
  }
}
syncMischiefPropsIfNeeded(true);

let lastCarryItemsSig = '';
function syncCarryItemsIfNeeded(force = false) {
  const items = Array.isArray(sim.carryItems) ? sim.carryItems : [];
  const sig = items
    .map((c) => `${c?.id || ''}:${c?.room || ''}:${Math.round((c?.x ?? 0) * 50)}:${Math.round((c?.y ?? 0) * 50)}:${Math.round((c?.z ?? 0) * 50)}:${c?.carriedBy || ''}`)
    .join('|');
  if (force || sig !== lastCarryItemsSig) {
    lastCarryItemsSig = sig;
    house.syncCarryItems?.(items);
  }
}
syncCarryItemsIfNeeded(true);

const SEASON_TOASTS = {
  spring: '🌸 Frühling! Die ersten Blüten sprießen im Sonnengarten.',
  summer: '☀️ Sommer! Warme Sonne – die Tiere suchen mittags gern kühlen Schatten.',
  autumn: '🍂 Herbst! Ein raschelnder Blätterhaufen wartet im Garten!',
  winter: '❄️ Winter! Tiefschnee & ein Schneehaufen glitzern draußen!'
};

function applySeasonVisuals(season) {
  const s = season || 'spring';
  house.setSeason?.(s);
  neighborhood.setSeason?.(s);
  effects.setSeason?.(s);
}
applySeasonVisuals(sim.season || 'spring');

// Statische 3D-Welt einmalig optimieren (Shadow-Pruning, Material-Dedup, Bucket-Batching, Matrix-Freeze)
const staticWorldOptStats = optimizeStaticWorld(scene, { house, neighborhood });

// 3. 3D-Tier-Meshes synchron halten
const petMeshes = new Map();

function syncPetMeshes() {
  const activeIds = new Set();
  for (const pet of sim.pets) {
    activeIds.add(pet.id);
    let mesh = petMeshes.get(pet.id);
    if (!mesh) {
      mesh = new PetMesh(pet);
      scene.add(mesh.group);
      petMeshes.set(pet.id, mesh);
    }
    applyPetVisualAccessory(mesh, pet.accessory || null);
  }
  for (const [id, mesh] of petMeshes.entries()) {
    if (!activeIds.has(id)) {
      scene.remove(mesh.group);
      petMeshes.delete(id);
    }
  }
}
syncPetMeshes();

// Hilfsfunktion: 3D-Punkt auf 2D-Bildschirmkoordinaten projizieren
const _projVec = new THREE.Vector3();
function projectToScreen(x, y, z) {
  _projVec.set(x, y, z).project(cameraRig.camera);
  return {
    x: (_projVec.x * 0.5 + 0.5) * window.innerWidth,
    y: (-_projVec.y * 0.5 + 0.5) * window.innerHeight,
    visible: _projVec.z >= -1 && _projVec.z <= 1 && _projVec.x >= -1.1 && _projVec.x <= 1.1 && _projVec.y >= -1.1 && _projVec.y <= 1.1
  };
}

// 4. Interaktions-Zustand
let activeTool = 'camera';
let toolAutoReturnAt = 0;
let toolAutoReturnDuration = 0;
let hideSeekSparkleTimer = 0;
let lastHideSeekFoundAt = 0;
let pointerDownButton = 0;
let placingItemId = null;
let movingFurnitureUid = null;
let placingValid = false;
let placingPos = null;
let placingSpotReason = null;
let touchTappedExistingPreview = false;
let touchStartedNearPreview = false;
let closedRadialOnDown = false;
let ribbonActive = false;
let ribbonPos = new THREE.Vector3(-5.5, 0.05, 0.5);
let laserActive = false;
let laserPos = new THREE.Vector3(-5.5, 0.05, 0.5);
let laserNormal = new THREE.Vector3(0, 1, 0);
let laserRoom = 'living';
let laserOnSurface = false;
let isDraggingCanvas = false;
let isStrokingCanvas = false;
let isHoverInspecting = false;
let isHoverClickable = false;
let strokeCursorTimer = null;
let lastPetDropSpot = null;
let lastSyncedWeather = sim.weather || 'sunny';
let suppressNextSeasonToast = false;

function isItemAllowedInRoom(item, roomId) {
  if (!item || !roomId || !ROOMS[roomId]) return false;
  if (!sim.unlockedRooms.has(roomId)) return false;
  if (!Array.isArray(item.allowedRooms)) return true;
  if (item.allowedRooms.includes(roomId)) return true;
  if ((roomId === 'bedroom' || roomId === 'atelier') && item.allowedRooms.includes('loft')) {
    return true;
  }
  return false;
}

function getAllowedRoomNames(item) {
  const base = Array.isArray(item?.allowedRooms) ? [...item.allowedRooms] : [];
  if (base.includes('loft')) {
    if (sim.unlockedRooms.has('bedroom') && !base.includes('bedroom')) base.push('bedroom');
    if (sim.unlockedRooms.has('atelier') && !base.includes('atelier')) base.push('atelier');
  }
  return base.map((r) => ROOMS[r]?.name).filter(Boolean);
}

const PLACEMENT_ROOM_ORDER = [
  { id: 'living', icon: '🛋️', label: 'Wohnzimmer' },
  { id: 'kitchen', icon: '🍲', label: 'Küche' },
  { id: 'loft', icon: '✨', label: '1. OG Dachboden' },
  { id: 'bedroom', icon: '🛏️', label: '2. OG Schlafzimmer' },
  { id: 'atelier', icon: '🫧', label: '2. OG Atelier' },
  { id: 'garden', icon: '🌿', label: 'Garten' }
];

const RADIAL_ROOM_ORDER = [
  { id: 'living', icon: '🛋️', label: 'Wohnz.' },
  { id: 'kitchen', icon: '🍲', label: 'Küche' },
  { id: 'garden', icon: '🌿', label: 'Garten' },
  { id: 'loft', icon: '✨', label: 'Dachb.' },
  { id: 'bedroom', icon: '🛏️', label: 'Schlafz.' },
  { id: 'atelier', icon: '🫧', label: 'Atelier' }
];

function getScreenDistToPlacementPreview(clientX, clientY) {
  if (!placingPos || !ROOMS[placingPos.room]) return Infinity;
  const floorY = ROOMS[placingPos.room]?.floorY ?? 0;
  const proj = projectToScreen(placingPos.x, floorY + 0.35, placingPos.z);
  if (!proj.visible) return Infinity;
  return Math.hypot(clientX - proj.x, clientY - proj.y);
}

function findFreeSpotInRoom(roomId, excludeUid = null, itemId = null) {
  const roomMeta = ROOMS[roomId];
  if (!roomMeta) return { x: 0, z: 0 };
  const others = (sim.furniture || []).filter((f) => f.room === roomId && f.uid !== excludeUid);
  const center = roomMeta.center || { x: 0, z: 0 };
  const baseX = center.x;
  const baseZ = center.z + 0.35;

  let bestSpot = null;
  let bestMinDist = -1;

  const evalCandidate = (rawX, rawZ) => {
    const clamped = sim.clampToRoom(roomId, rawX, rawZ, 0.75);
    const check = typeof sim.isFurnitureSpotClear === 'function'
      ? sim.isFurnitureSpotClear(roomId, clamped.x, clamped.z, itemId, excludeUid)
      : { ok: true };
    if (!check?.ok) return null;
    let minDist = Infinity;
    for (const o of others) {
      const d = Math.hypot(clamped.x - o.x, clamped.z - o.z);
      if (d < minDist) minDist = d;
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestSpot = clamped;
    }
    return minDist >= 1.35 ? clamped : null;
  };

  const centerHit = evalCandidate(baseX, baseZ);
  if (centerHit) return centerHit;

  for (let r = 0.9; r <= 4.2; r += 0.7) {
    const steps = 12;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const hit = evalCandidate(baseX + Math.cos(a) * r, baseZ + Math.sin(a) * r);
      if (hit) return hit;
    }
  }

  if (bestSpot) return bestSpot;
  return typeof sim._nudgeFurnitureOutOfKeepClear === 'function'
    ? sim._nudgeFurnitureOutOfKeepClear(roomId, baseX, baseZ)
    : sim.clampToRoom(roomId, baseX, baseZ, 0.75);
}

function checkFurniturePlacement(item, roomId, x, z) {
  const clamped = sim.clampToRoom(roomId, x, z, 0.75);
  const roomAllowed = isItemAllowedInRoom(item, roomId);
  const spotCheck = typeof sim.isFurnitureSpotClear === 'function'
    ? sim.isFurnitureSpotClear(roomId, clamped.x, clamped.z, item?.id || null, movingFurnitureUid || null)
    : { ok: true };
  const valid = Boolean(roomAllowed && spotCheck?.ok);
  return { clamped, roomAllowed, spotCheck: spotCheck || { ok: true }, valid };
}

function clearPlacementState() {
  movingFurnitureUid = null;
  placingItemId = null;
  placingValid = false;
  placingPos = null;
  placingSpotReason = null;
  touchTappedExistingPreview = false;
  touchStartedNearPreview = false;
  house.setPlacementPreview(null);
}

function getPlacementRoomsForItem(item, activeRoomId) {
  if (!item) return [];
  return PLACEMENT_ROOM_ORDER
    .filter((r) => isItemAllowedInRoom(item, r.id))
    .map((r) => ({
      id: r.id,
      icon: r.icon,
      label: r.label,
      active: Boolean(activeRoomId && r.id === activeRoomId)
    }));
}

function updatePlacementBanner() {
  if (!placingItemId) {
    hud.showContextBanner(null);
    return;
  }
  const item = SHOP_ITEMS.find((i) => i.id === placingItemId);
  if (!item) {
    hud.showContextBanner(null);
    return;
  }
  const activeRoomId = placingPos?.room || cameraRig.getActiveRoom?.() || null;
  const rooms = getPlacementRoomsForItem(item, activeRoomId);
  const actionVerb = movingFurnitureUid ? 'umstellen' : 'aufstellen';
  const title = `📍 „${item.name}“ ${actionVerb}`;
  const canConfirm = Boolean(placingPos && placingValid);

  let hint = '';
  let confirmLabel = '✓ Hier abstellen';
  if (!canConfirm) {
    if (placingSpotReason === 'room_not_allowed') {
      hint = `Erlaubt in: ${getAllowedRoomNames(item).join(', ')}`;
      confirmLabel = '🚫 Anderen Raum wählen';
    } else if (placingSpotReason === 'stairs_blocked' || placingSpotReason === 'doorway_blocked') {
      hint = '🚫 Treppen & Durchgänge müssen frei bleiben!';
      confirmLabel = '🚫 Weg blockiert';
    } else if (placingSpotReason === 'room_full') {
      hint = '🏡 Raum kuschelig voll – lagere erst ein Stück ein (📦) oder wähle einen anderen Raum.';
      confirmLabel = '🏡 Raum voll';
    } else {
      hint = 'Tippe auf den Boden oder wähle einen Raum unten.';
      confirmLabel = '🚫 Platz blockiert';
    }
  } else {
    const roomLabel = ROOMS[activeRoomId]?.name || 'diesem Raum';
    hint = `Tippen = Platz in ${roomLabel} · Wischen = Kamera scrollen`;
  }

  hud.showContextBanner(title, {
    hint,
    rooms,
    confirmLabel,
    confirmDisabled: !canConfirm,
    cancelLabel: '✕ Abbrechen',
    onSelectRoom(roomId) {
      sound.unlock();
      sound.playPop();
      focusPlacementRoom(roomId);
    },
    onConfirm() {
      sound.unlock();
      confirmCurrentPlacement();
    }
  });
}

function focusPlacementRoom(roomId) {
  if (!placingItemId || !roomId || !ROOMS[roomId]) return false;
  if (!sim.unlockedRooms.has(roomId)) return false;
  const item = SHOP_ITEMS.find((i) => i.id === placingItemId);
  if (!item) return false;

  cameraRig.focusRoom(roomId);
  sim.notifyPlayerRoomChange?.(roomId);
  hud.setActiveViewPill(roomId);
  hud.setActivePetIndicator(null);
  sim.recordQuestEvent('enter3d', 1);

  const center = ROOMS[roomId].center;
  const safePos =
    typeof sim._nudgeFurnitureOutOfKeepClear === 'function'
      ? sim._nudgeFurnitureOutOfKeepClear(roomId, center.x, center.z + 0.4)
      : sim.clampToRoom(roomId, center.x, center.z + 0.4, 0.75);
  const { clamped, roomAllowed, spotCheck, valid } = checkFurniturePlacement(item, roomId, safePos.x, safePos.z);
  placingValid = valid;
  placingPos = { room: roomId, x: clamped.x, z: clamped.z };
  placingSpotReason = !roomAllowed
    ? 'room_not_allowed'
    : (!spotCheck.ok ? (spotCheck.reason || 'blocked') : null);
  touchTappedExistingPreview = false;
  house.setPlacementPreview(placingItemId, roomId, clamped.x, clamped.z, valid);
  updatePlacementBanner();
  updateCanvasCursor();
  return true;
}

function updatePlacementPreviewAt(clientX, clientY, { keepLastOnMiss = true } = {}) {
  if (!placingItemId) return null;
  const floorHit = pickFloor(clientX, clientY);
  if (floorHit) {
    const item = SHOP_ITEMS.find((i) => i.id === placingItemId);
    const { clamped, roomAllowed, spotCheck, valid } = checkFurniturePlacement(
      item,
      floorHit.room,
      floorHit.point.x,
      floorHit.point.z
    );
    const prevRoom = placingPos?.room || null;
    const prevValid = placingValid;
    const prevReason = placingSpotReason;
    placingValid = valid;
    placingPos = { room: floorHit.room, x: clamped.x, z: clamped.z };
    placingSpotReason = !roomAllowed
      ? 'room_not_allowed'
      : (!spotCheck.ok ? (spotCheck.reason || 'blocked') : null);
    house.setPlacementPreview(placingItemId, floorHit.room, clamped.x, clamped.z, placingValid);
    if (prevRoom !== floorHit.room || prevValid !== placingValid || prevReason !== placingSpotReason) {
      updatePlacementBanner();
      if (prevRoom !== floorHit.room && ROOMS[floorHit.room]) {
        hud.setActiveViewPill(floorHit.room);
      }
    }
    return { floorHit, clamped, roomAllowed, spotCheck, valid };
  }
  if (!keepLastOnMiss) {
    const wasValid = placingValid;
    placingValid = false;
    placingSpotReason = null;
    house.setPlacementPreview(null);
    if (wasValid) updatePlacementBanner();
  }
  return null;
}

function confirmCurrentPlacement() {
  if (!placingItemId || !placingPos) return false;
  const item = SHOP_ITEMS.find((i) => i.id === placingItemId);
  if (!item) return false;

  const { room, x, z } = placingPos;
  const { clamped, roomAllowed, spotCheck, valid } = checkFurniturePlacement(item, room, x, z);
  placingValid = valid;
  placingPos = { room, x: clamped.x, z: clamped.z };
  placingSpotReason = !roomAllowed
    ? 'room_not_allowed'
    : (!spotCheck.ok ? (spotCheck.reason || 'blocked') : null);

  if (!valid) {
    sound.playPop();
    house.setPlacementPreview(placingItemId, room, clamped.x, clamped.z, false);
    updatePlacementBanner();
    if (!roomAllowed) {
      hud.toast(`Dieses Möbelstück passt besser in: ${getAllowedRoomNames(item).join(', ')}`);
    } else {
      hud.toast('🚫 Treppen & Durchgänge müssen für deine Tiere frei bleiben!');
    }
    return false;
  }

  if (movingFurnitureUid) {
    const moved = sim.moveFurniture?.(movingFurnitureUid, room, clamped.x, clamped.z);
    if (moved?.ok) {
      house.syncFurniture(sim.furniture);
      sound.playPop();
      effects.spawnSparkles([clamped.x, (ROOMS[room]?.floorY ?? 0) + 0.5, clamped.z], 12, '#ffd966');
      const roomLabel = ROOMS[room]?.name || 'deinem Haus';
      hud.toast(`📍 „${item.name}“ steht jetzt in ${roomLabel}!`, 'reward');
      clearPlacementState();
      hud.showContextBanner(null);
      updateCanvasCursor();
      hud.refreshAll();
      return true;
    }
    sound.playPop();
    placingValid = false;
    placingSpotReason = moved?.reason || 'blocked';
    house.setPlacementPreview(placingItemId, room, clamped.x, clamped.z, false);
    updatePlacementBanner();
    if (moved?.reason === 'stairs_blocked' || moved?.reason === 'doorway_blocked') {
      hud.toast('🚫 Treppen & Durchgänge müssen für deine Tiere frei bleiben!');
    } else if (moved?.reason === 'room_full') {
      hud.toast(moved?.message || '🏡 In diesem Raum ist schon kuschelig voll! Lagere ein Möbelstück kostenlos ein (📦) oder wähle einen anderen Raum.');
    } else if (moved?.reason === 'room_not_allowed') {
      hud.toast(`Dieses Möbelstück passt besser in: ${getAllowedRoomNames(item).join(', ')}`);
    } else {
      hud.toast('Hier konnte das Möbelstück leider nicht abgestellt werden.');
    }
    return false;
  }

  const placed = sim.buyAndPlaceFurniture(placingItemId, room, clamped.x, clamped.z);
  if (placed?.ok) {
    house.syncFurniture(sim.furniture);
    sound.playPop();
    effects.spawnSparkles([clamped.x, (ROOMS[room]?.floorY ?? 0) + 0.5, clamped.z], 12, '#ffd966');
    const roomLabel = ROOMS[room]?.name || 'deinem Haus';
    hud.toast(
      placed.fromStorage
        ? `📦 „${item.name}“ kostenlos aus dem Lager in ${roomLabel} aufgestellt!`
        : `🛋️ „${item.name}“ in ${roomLabel} aufgestellt! Deine Tiere schauen gleich mal nach.`,
      'reward'
    );
    clearPlacementState();
    hud.showContextBanner(null);
    updateCanvasCursor();
    hud.refreshAll();
    return true;
  }

  sound.playPop();
  if (placed?.reason === 'stairs_blocked' || placed?.reason === 'doorway_blocked') {
    placingValid = false;
    placingSpotReason = placed.reason;
    house.setPlacementPreview(placingItemId, room, clamped.x, clamped.z, false);
    updatePlacementBanner();
    hud.toast('🚫 Treppen & Durchgänge müssen für deine Tiere frei bleiben!');
  } else if (placed?.reason === 'room_full') {
    placingValid = false;
    placingSpotReason = 'room_full';
    house.setPlacementPreview(placingItemId, room, clamped.x, clamped.z, false);
    updatePlacementBanner();
    hud.toast(placed?.message || '🏡 In diesem Raum ist schon kuschelig voll! Lagere ein Möbelstück kostenlos ein (📦) oder wähle einen anderen Raum.');
  } else if (placed?.reason === 'insufficient_coins' || placed?.reason === 'insufficient_bells') {
    hud.toast(placed.reason === 'insufficient_bells' ? '🔔 Nicht genug goldene Glöckchen!' : '🪙 Nicht genug Pfoten-Taler!');
  } else if (placed?.reason === 'room_not_allowed') {
    placingValid = false;
    placingSpotReason = 'room_not_allowed';
    house.setPlacementPreview(placingItemId, room, clamped.x, clamped.z, false);
    updatePlacementBanner();
    hud.toast(`Dieses Möbelstück passt besser in: ${getAllowedRoomNames(item).join(', ')}`);
  }
  return false;
}

function updateCanvasCursor() {
  canvas.className = '';
  if (placingItemId) {
    canvas.classList.add('placing');
  } else {
    canvas.classList.add(`tool-${activeTool}`);
  }
  if (sim.carriedPetId && !placingItemId) {
    canvas.classList.add('carrying-pet');
  }
  if (isHoverInspecting && !isDraggingCanvas && !placingItemId && !sim.carriedPetId) {
    canvas.classList.add('hover-inspect');
  }
  if (isHoverClickable && !isDraggingCanvas && !placingItemId && !sim.carriedPetId) {
    canvas.classList.add('hover-clickable');
  }
  if (isStrokingCanvas && !placingItemId) {
    canvas.classList.add('stroking');
  }
  if (isDraggingCanvas) {
    canvas.classList.add('dragging');
  }
}

function updateCarriedPetDropPreview(spot) {
  if (!sim.carriedPetId) {
    lastPetDropSpot = null;
    house.setPetDropZone?.(null);
    return;
  }
  const pet = sim.getPetById(sim.carriedPetId);
  if (!pet) {
    lastPetDropSpot = null;
    house.setPetDropZone?.(null);
    return;
  }
  lastPetDropSpot = spot || null;
  if (spot) {
    const targetLabel = spot.dropMeta?.label || spot.label || ROOMS[spot.room]?.name || 'Boden';
    house.setPetDropZone?.({
      x: spot.x,
      y: spot.y,
      z: spot.z,
      valid: Boolean(spot.valid),
      label: targetLabel
    });
    if (spot.valid && spot.room && ROOMS[spot.room] && sim.unlockedRooms.has(spot.room)) {
      sim.updateCarriedPetPosition?.(spot.room, spot.x, spot.y + 0.52, spot.z);
    }
    hud.showContextBanner(`🫳 Du trägst ${pet.name} → ${targetLabel} (Klicken zum Absetzen)`);
  } else {
    house.setPetDropZone?.(null);
    hud.showContextBanner(`🫳 Du trägst ${pet.name} → Boden (Klicken zum Absetzen)`);
  }
}

function startCarryPet(petId) {
  const pet = sim.getPetById(petId);
  if (!pet) return false;
  if (typeof sim.pickUpPet !== 'function') {
    hud.toast(`🫳 ${pet.name} schnurrt – Hochnehmen wird gerade geladen!`);
    return false;
  }
  const res = sim.pickUpPet(pet.id);
  if (res && res.ok === false) {
    sound.playPop();
    hud.toast(res.message || `🫳 ${pet.name} mag gerade nicht hochgehoben werden.`);
    return false;
  }
  clearPlacementState();
  setActiveTool('pickup', { silent: true, skipDropCarry: true });
  hud.hideHoverTooltip(true);
  hud.setActivePetIndicator(pet);
  if (pet.species === 'cat') sound.playPurr(0.35);
  else sound.playPetSound(pet.species, 'happy');
  const floorY = ROOMS[pet.room]?.floorY ?? 0;
  const initLabel = ROOMS[pet.room]?.name || 'Boden';
  updateCarriedPetDropPreview({
    room: pet.room,
    x: pet.x,
    y: floorY,
    z: pet.z,
    valid: sim.unlockedRooms.has(pet.room),
    label: initLabel,
    dropMeta: { room: pet.room, kind: 'floor', label: initLabel, surfaceY: floorY }
  });
  updateCanvasCursor();
  return true;
}

function dropCarriedPetAt(roomId, x, z, dropMeta = null, surfaceY = null, { skipToolReturn = false } = {}) {
  if (!sim.carriedPetId) {
    lastPetDropSpot = null;
    house.setPetDropZone?.(null);
    return false;
  }
  const pet = sim.getPetById(sim.carriedPetId);
  const targetRoom = roomId && ROOMS[roomId] && sim.unlockedRooms.has(roomId)
    ? roomId
    : (pet?.room || 'living');
  const isObjectDrop = Boolean(dropMeta && dropMeta.kind && dropMeta.kind !== 'floor');
  const rawX = typeof x === 'number' ? x : (pet?.x ?? ROOMS[targetRoom].center.x);
  const rawZ = typeof z === 'number' ? z : (pet?.z ?? ROOMS[targetRoom].center.z);
  const clamped = sim.clampToRoom(targetRoom, rawX, rawZ, isObjectDrop ? 0.12 : 0.45);
  const floorY = ROOMS[targetRoom]?.floorY ?? 0;
  const dropY = typeof surfaceY === 'number' && Number.isFinite(surfaceY)
    ? surfaceY
    : (typeof dropMeta?.surfaceY === 'number' && Number.isFinite(dropMeta.surfaceY) ? dropMeta.surfaceY : floorY);
  const metaToSend = dropMeta
    ? { ...dropMeta, room: targetRoom, surfaceY: dropY }
    : { room: targetRoom, kind: 'floor', label: ROOMS[targetRoom]?.name || 'Boden', surfaceY: floorY };
  const res = sim.dropCarriedPet?.(targetRoom, clamped.x, clamped.z, metaToSend);
  lastPetDropSpot = null;
  house.setPetDropZone?.(null);
  sound.playPop();
  effects.spawnHearts([clamped.x, dropY + 0.55, clamped.z], 4);
  effects.spawnSparkles([clamped.x, dropY + 0.25, clamped.z], 8, '#ffe08a');
  hud.showContextBanner(null);
  if (!skipToolReturn && activeTool === 'pickup') {
    setActiveTool('camera', { silent: true, skipDropCarry: true });
  } else {
    updateCanvasCursor();
  }
  const petName = pet?.name || 'Dein Liebling';
  const targetLabel = metaToSend.label || ROOMS[targetRoom]?.name || targetRoom;
  const defaultMsg = isObjectDrop
    ? `🫳 ${petName} macht es sich auf ${targetLabel} gemütlich!`
    : `🫳 ${petName} ist sanft in ${targetLabel} gelandet!`;
  const reaction =
    (typeof res?.reactionText === 'string' && res.reactionText) ||
    (typeof res?.message === 'string' && res.message) ||
    (typeof res?.reaction === 'string' && res.reaction) ||
    (typeof res?.reaction?.dropText === 'string' && res.reaction.dropText) ||
    defaultMsg;
  hud.toast(reaction);
  hud.refreshAll();
  return true;
}

function dropCarriedPetInPlace(opts = {}) {
  lastPetDropSpot = null;
  house.setPetDropZone?.(null);
  if (!sim.carriedPetId) return false;
  const pet = sim.getPetById(sim.carriedPetId);
  const room = pet?.room || 'living';
  const floorY = ROOMS[room]?.floorY ?? 0;
  return dropCarriedPetAt(
    room,
    pet?.x,
    pet?.z,
    { room, kind: 'floor', label: ROOMS[room]?.name || 'Boden', surfaceY: floorY },
    floorY,
    opts
  );
}

function pulseStrokingCursor(durationMs = 260) {
  isStrokingCanvas = true;
  updateCanvasCursor();
  if (strokeCursorTimer) clearTimeout(strokeCursorTimer);
  strokeCursorTimer = setTimeout(() => {
    strokeCursorTimer = null;
    if (dragMode !== 'stroke') {
      isStrokingCanvas = false;
      updateCanvasCursor();
    }
  }, durationMs);
}

// Dezenter Touch-Feedback-Ring (erscheint ausschließlich bei Touch-Kontakt!)
const touchRingEl = document.getElementById('touch-feedback-ring');
const appEl = document.getElementById('app');

function getActiveToolIcon() {
  if (placingItemId) {
    return SHOP_ITEMS.find((i) => i.id === placingItemId)?.icon || '🛋️';
  }
  return TOOLS.find((t) => t.id === activeTool)?.icon || '🧭';
}

function showTouchRing(clientX, clientY) {
  if (!touchRingEl) return;
  const modeClass = placingItemId ? 'tfr-placing' : `tfr-${activeTool}`;
  touchRingEl.className = `touch-feedback-ring ${modeClass}`;
  touchRingEl.innerHTML = `<span class="tfr-badge">${getActiveToolIcon()}</span>`;
  touchRingEl.style.left = `${Math.round(clientX)}px`;
  touchRingEl.style.top = `${Math.round(clientY)}px`;
  touchRingEl.hidden = false;
  requestAnimationFrame(() => {
    if (!touchRingEl.hidden) touchRingEl.classList.add('active');
  });
}

function moveTouchRing(clientX, clientY) {
  if (!touchRingEl || touchRingEl.hidden) return;
  touchRingEl.style.left = `${Math.round(clientX)}px`;
  touchRingEl.style.top = `${Math.round(clientY)}px`;
}

function hideTouchRing() {
  if (!touchRingEl) return;
  touchRingEl.classList.remove('active');
  touchRingEl.hidden = true;
}

function spawnTouchRipple(clientX, clientY, kind = 'ball') {
  if (!appEl) return;
  const ripple = document.createElement('div');
  ripple.className = `touch-ripple ${kind}`;
  ripple.style.left = `${Math.round(clientX)}px`;
  ripple.style.top = `${Math.round(clientY)}px`;
  appEl.appendChild(ripple);
  setTimeout(() => ripple.remove(), 360);
}

function startMoveFurniture(furnUid) {
  sound.unlock();
  sound.playPop();
  hud.closeRadialMenu?.();
  if (sim.carriedPetId) {
    dropCarriedPetInPlace();
  }
  const furn = sim.getFurnitureByUid?.(furnUid);
  if (!furn) return false;
  const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
  if (!item) return false;
  hud.closeSheet();
  if (furn.room && ROOMS[furn.room]) {
    cameraRig.focusRoom(furn.room);
    sim.notifyPlayerRoomChange?.(furn.room);
    hud.setActiveViewPill(furn.room);
    hud.setActivePetIndicator(null);
  }
  movingFurnitureUid = furn.uid;
  placingItemId = furn.itemId;
  touchTappedExistingPreview = false;
  touchStartedNearPreview = false;
  isHoverInspecting = false;
  isStrokingCanvas = false;
  hud.hideHoverTooltip(true);
  const { clamped, roomAllowed, spotCheck, valid } = checkFurniturePlacement(item, furn.room, furn.x, furn.z);
  placingValid = valid;
  placingPos = { room: furn.room, x: clamped.x, z: clamped.z };
  placingSpotReason = !roomAllowed
    ? 'room_not_allowed'
    : (!spotCheck.ok ? (spotCheck.reason || 'blocked') : null);
  house.setPlacementPreview(placingItemId, furn.room, clamped.x, clamped.z, valid);
  updatePlacementBanner();
  updateCanvasCursor();
  return true;
}

function rotateFurnitureByUid(furnUid) {
  sound.unlock();
  const furn = sim.getFurnitureByUid?.(furnUid);
  if (!furn) return false;
  const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
  const nextRot = ((furn.rot || 0) + Math.PI / 2) % (Math.PI * 2);
  let moved = sim.moveFurniture?.(furn.uid, furn.room, furn.x, furn.z, nextRot);
  if (!moved?.ok && typeof sim._nudgeFurnitureOutOfKeepClear === 'function') {
    const safePos = sim._nudgeFurnitureOutOfKeepClear(furn.room, furn.x, furn.z);
    moved = sim.moveFurniture?.(furn.uid, furn.room, safePos.x, safePos.z, nextRot);
  }
  if (!moved?.ok) {
    sound.playPop();
    hud.toast('🔄 Konnte das Möbelstück hier leider nicht drehen.');
    return false;
  }
  house.syncFurniture(sim.furniture);
  sound.playPop();
  const fy = (ROOMS[furn.room]?.floorY ?? 0) + 0.45;
  effects.spawnSparkles([furn.x, fy, furn.z], 10, '#ffe07d');
  hud.toast(`🔄 „${item?.name || 'Möbelstück'}“ um 90° gedreht!`);
  hud.refreshAll();
  return true;
}

function teleportFurnitureToRoom(furnUid, targetRoomId) {
  sound.unlock();
  const furn = sim.getFurnitureByUid?.(furnUid);
  if (!furn || !targetRoomId || !ROOMS[targetRoomId]) return false;
  const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
  if (!item || !isItemAllowedInRoom(item, targetRoomId)) {
    sound.playPop();
    hud.toast(`Dieses Möbelstück passt besser in: ${getAllowedRoomNames(item).join(', ')}`);
    return false;
  }
  if (furn.room === targetRoomId) {
    sound.playPop();
    cameraRig.focusRoom(targetRoomId);
    sim.notifyPlayerRoomChange?.(targetRoomId);
    hud.setActiveViewPill(targetRoomId);
    hud.setActivePetIndicator(null);
    hud.toast(`🏠 „${item.name}“ steht bereits in ${ROOMS[targetRoomId].name}!`);
    return true;
  }
  const spot = findFreeSpotInRoom(targetRoomId, furn.uid);
  const moved = sim.moveFurniture?.(furn.uid, targetRoomId, spot.x, spot.z, furn.rot || 0);
  if (!moved?.ok) {
    sound.playPop();
    if (moved?.reason === 'room_full') {
      hud.toast(moved?.message || `🏡 In ${ROOMS[targetRoomId].name} ist schon kuschelig voll! Lagere erst ein Möbelstück kostenlos ein (📦).`);
    } else {
      hud.toast(`🚫 In ${ROOMS[targetRoomId].name} war gerade kein freier Platz frei.`);
    }
    return false;
  }
  house.syncFurniture(sim.furniture);
  cameraRig.focusRoom(targetRoomId);
  sim.notifyPlayerRoomChange?.(targetRoomId);
  hud.setActiveViewPill(targetRoomId);
  hud.setActivePetIndicator(null);
  sound.playPop();
  const fy = (ROOMS[targetRoomId]?.floorY ?? 0) + 0.55;
  effects.spawnSparkles([spot.x, fy, spot.z], 14, '#ffd966');
  hud.toast(`🏠 „${item.name}“ steht jetzt in ${ROOMS[targetRoomId].name}!`, 'reward');
  hud.refreshAll();
  return true;
}

function storeFurnitureByUid(furnUid) {
  sound.unlock();
  hud.closeRadialMenu?.();
  const furn = sim.getFurnitureByUid?.(furnUid);
  if (!furn) return false;
  const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
  if (movingFurnitureUid === furnUid) {
    clearPlacementState();
    hud.showContextBanner(null);
    updateCanvasCursor();
  }
  const res = sim.storeFurniture?.(furnUid);
  if (!res || !res.ok) {
    sound.playPop();
    hud.toast(res?.message || '📦 Einlagern ist gerade leider nicht möglich.');
    return false;
  }
  house.syncFurniture(sim.furniture);
  sound.playPop();
  if (ROOMS[furn.room]) {
    const pos = [furn.x, (ROOMS[furn.room].floorY ?? 0) + 0.5, furn.z];
    effects.spawnSparkles(pos, 12, '#9ef0c8');
    effects.spawnConfetti?.(pos, 12);
  }
  const label = res.name || item?.name || 'Möbelstück';
  hud.toast(`📦 ${label} kostenlos eingelagert – jederzeit gratis wieder aufstellbar!`, 'reward');
  hud.refreshAll();
  return true;
}

function removeFurnitureByUid(furnUid) {
  sound.unlock();
  hud.closeRadialMenu?.();
  const furn = sim.getFurnitureByUid?.(furnUid);
  if (!furn) return false;
  const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
  if (movingFurnitureUid === furnUid) {
    clearPlacementState();
    hud.showContextBanner(null);
    updateCanvasCursor();
  }
  const res = sim.removeFurniture?.(furnUid);
  if (!res || !res.ok) return false;
  house.syncFurniture(sim.furniture);
  sound.playPop();
  if (ROOMS[furn.room]) {
    effects.spawnSparkles([furn.x, (ROOMS[furn.room].floorY ?? 0) + 0.45, furn.z], 10, '#ffd966');
  }
  const refundSuffix = res.refunded > 0
    ? ` (+${res.refunded} ${res.currency === 'bells' ? '🔔' : '🪙'} zurück)`
    : '';
  if (res.refunded > 0) {
    hud.bumpCurrency?.(res.currency === 'bells' ? 'bells' : 'coins');
  }
  hud.toast(`🗑️ „${item?.name || 'Möbelstück'}“ entfernt${refundSuffix}`, res.refunded > 0 ? 'reward' : 'normal');
  hud.refreshAll();
  return true;
}

// 5. HUD & Aktionen verbinden
const hud = new HudController(sim, {
  onSelectView(viewId) {
    sound.unlock();
    sound.playPop();
    hud.closeRadialMenu?.();
    // Hinweis: placingItemId bleibt beim Raumwechsel bewusst aktiv, damit Möbel
    // samt Context-Banner & 3D-Geistervorschau flexibel in jedem Raum platziert werden können!
    if (viewId === 'overview') {
      cameraRig.setOverview();
      hud.setActiveViewPill('overview');
      hud.setActivePetIndicator(null);
      if (placingItemId) {
        updatePlacementBanner();
      }
    } else if (ROOMS[viewId]) {
      cameraRig.focusRoom(viewId);
      sim.notifyPlayerRoomChange?.(viewId);
      hud.setActiveViewPill(viewId);
      hud.setActivePetIndicator(null);
      sim.recordQuestEvent('enter3d', 1);
      if (sim.carriedPetId && sim.unlockedRooms.has(viewId)) {
        const roomCenter = ROOMS[viewId].center;
        const floorY = ROOMS[viewId].floorY ?? 0;
        const clamped = sim.clampToRoom(viewId, roomCenter.x, roomCenter.z, 0.5);
        const roomLabel = ROOMS[viewId]?.name || 'Boden';
        updateCarriedPetDropPreview({
          room: viewId,
          x: clamped.x,
          y: floorY,
          z: clamped.z,
          valid: true,
          label: roomLabel,
          dropMeta: { room: viewId, kind: 'floor', label: roomLabel, surfaceY: floorY }
        });
      }
      if (placingItemId) {
        const item = SHOP_ITEMS.find((i) => i.id === placingItemId);
        const roomCenter = ROOMS[viewId].center;
        const safePos =
          typeof sim._nudgeFurnitureOutOfKeepClear === 'function'
            ? sim._nudgeFurnitureOutOfKeepClear(viewId, roomCenter.x, roomCenter.z + 0.4)
            : sim.clampToRoom(viewId, roomCenter.x, roomCenter.z + 0.4, 0.75);
        const { clamped, roomAllowed, spotCheck, valid } = checkFurniturePlacement(item, viewId, safePos.x, safePos.z);
        placingValid = valid;
        placingPos = { room: viewId, x: clamped.x, z: clamped.z };
        placingSpotReason = !roomAllowed
          ? 'room_not_allowed'
          : (!spotCheck.ok ? (spotCheck.reason || 'blocked') : null);
        touchTappedExistingPreview = false;
        house.setPlacementPreview(placingItemId, viewId, clamped.x, clamped.z, valid);
        updatePlacementBanner();
      }
    }
    updateCanvasCursor();
  },
  onFocusMailbox() {
    sound.unlock();
    sound.playPop();
    focusMailboxPoint(9.0);
  },
  onFocusHouseEvent(eventId) {
    sound.unlock();
    sound.playPop();
    focusHouseEvent(eventId);
  },
  onStatusAlertClick(kind, target = null, meta = null) {
    sound.unlock();
    sound.playPop();
    if (kind === 'bowls') {
      cameraRig.focusWorldPoint(2.3, 0.4, -2.0, { dist: 9.5, roomId: 'kitchen' });
      sim.notifyPlayerRoomChange?.('kitchen');
      hud.setActiveViewPill('kitchen');
      hud.setActivePetIndicator(null);
      effects.spawnSparkles([2.3, 0.55, -2.0], 10, '#ffd966');
      return;
    }
    if (kind === 'litter') {
      cameraRig.focusWorldPoint(5.2, 0.35, -1.6, { dist: 9.5, roomId: 'kitchen' });
      sim.notifyPlayerRoomChange?.('kitchen');
      hud.setActiveViewPill('kitchen');
      hud.setActivePetIndicator(null);
      effects.spawnSparkles([5.2, 0.5, -1.6], 10, '#8fe3b5');
      return;
    }
    if (kind === 'mischiefProp') {
      const props = Array.isArray(sim.mischiefProps) ? sim.mischiefProps : [];
      const propId = meta?.propId || target;
      const roomHint = meta?.roomId || (ROOMS[target] ? target : null);
      const prop =
        (propId && props.find((p) => String(p.id) === String(propId))) ||
        (roomHint && props.find((p) => p.room === roomHint)) ||
        props[0] ||
        null;
      if (prop && Number.isFinite(prop.x) && Number.isFinite(prop.z)) {
        const py = Number.isFinite(prop.y) ? prop.y : (ROOMS[prop.room]?.floorY ?? 0);
        cameraRig.focusWorldPoint(prop.x, py + 0.3, prop.z, {
          dist: 9.0,
          roomId: prop.room && ROOMS[prop.room] ? prop.room : null
        });
        if (prop.room && ROOMS[prop.room]) {
          sim.notifyPlayerRoomChange?.(prop.room);
          hud.setActiveViewPill(prop.room);
        } else {
          hud.setActiveViewPill('overview');
        }
        hud.setActivePetIndicator(null);
        effects.spawnSparkles([prop.x, py + 0.45, prop.z], 14, '#ffe07d');
        hud.toast('✨ Tippe direkt auf die glitzernde Stelle, um aufzuräumen!');
      } else {
        const fallbackRoom = roomHint && ROOMS[roomHint] ? roomHint : 'living';
        cameraRig.focusRoom(fallbackRoom);
        hud.setActiveViewPill(fallbackRoom);
        hud.setActivePetIndicator(null);
      }
      return;
    }
    if (kind === 'mailbox') {
      focusMailboxPoint(9.0);
      return;
    }
    if (kind === 'vet' && target) {
      const pet = sim.getPetById(target);
      if (pet) {
        cameraRig.focusPet(pet.id, pet);
        sim.notifyPlayerFocus?.(pet.id, cameraRig.camera.position);
        hud.setActivePetIndicator(pet);
        hud.setActiveViewPill(pet.room);
      }
      return;
    }
  },
  onPickUpPet(petId) {
    sound.unlock();
    const pet = sim.getPetById(petId);
    if (!pet) return;
    if (pet.room && ROOMS[pet.room] && cameraRig.getMode() !== 'overview') {
      cameraRig.focusRoom(pet.room);
      hud.setActiveViewPill(pet.room);
    }
    startCarryPet(pet.id);
  },
  onFocusPet(petId) {
    sound.unlock();
    sound.playPop();
    const pet = sim.getPetById(petId);
    if (!pet) return;
    cameraRig.focusPet(pet.id, pet);
    sim.notifyPlayerFocus?.(pet.id, cameraRig.camera.position);
    hud.setActivePetIndicator(pet);
    hud.setActiveViewPill(pet.room);
    sim.recordQuestEvent('enter3d', 1);
  },
  onReleaseFollow() {
    sound.unlock();
    sound.playPop();
    if (cameraRig.releaseFollow) {
      cameraRig.releaseFollow();
    } else if (cameraRig._detachPetToFreeRoom) {
      cameraRig._detachPetToFreeRoom();
    } else {
      cameraRig.focusRoom(cameraRig.getActiveRoom() || 'living');
    }
    hud.updateFocusBanner(null);
    hud.setActivePetIndicator(null);
    hud.toast('🎥 Freie Kamera (Ziehen: Drehen · Rechtsklick/WASD: Bewegen · Mausrad: Zoom)');
  },
  onSelectTool(toolId) {
    sound.unlock();
    setActiveTool(toolId, { silent: false });
  },
  onReturnToCameraTool() {
    if (activeTool !== 'camera' && !sim.carriedPetId) {
      setActiveTool('camera', { silent: true });
    }
  },
  onFocusHideAndSeek(hide) {
    if (!hide) return;
    sound.unlock();
    sound.playPop();
    hud.closeRadialMenu?.();
    const targetRoom = hide.room && ROOMS[hide.room] && sim.unlockedRooms.has(hide.room) ? hide.room : null;
    if (targetRoom) {
      cameraRig.focusRoom(targetRoom);
      sim.notifyPlayerRoomChange?.(targetRoom);
      hud.setActiveViewPill(targetRoom);
      hud.setActivePetIndicator(null);
    }
    if (typeof hide.x === 'number' && typeof hide.z === 'number') {
      const fy = typeof hide.y === 'number' ? hide.y : (ROOMS[targetRoom]?.floorY ?? 0);
      effects.spawnSparkles([hide.x, fy + 0.5, hide.z], 10, '#ffe699');
    }
  },
  onStartPlace(itemId) {
    sound.unlock();
    sound.playPop();
    hud.closeRadialMenu?.();
    if (sim.carriedPetId) {
      dropCarriedPetInPlace();
    }
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return;
    movingFurnitureUid = null;
    placingItemId = itemId;
    placingSpotReason = null;
    touchTappedExistingPreview = false;
    isHoverInspecting = false;
    isStrokingCanvas = false;
    hud.hideHoverTooltip(true);

    // Kamera direkt in einen passenden, freigeschalteten Raum schwenken & 3D-Vorschau sofort sichtbar platzieren!
    const currentRoom = cameraRig.getActiveRoom?.();
    let targetRoom =
      currentRoom && sim.unlockedRooms.has(currentRoom) && isItemAllowedInRoom(item, currentRoom)
        ? currentRoom
        : null;
    if (!targetRoom) {
      const allowedCandidates = PLACEMENT_ROOM_ORDER
        .map((r) => r.id)
        .filter((r) => isItemAllowedInRoom(item, r));
      targetRoom = allowedCandidates[0] || 'living';
    }
    if (ROOMS[targetRoom]) {
      focusPlacementRoom(targetRoom);
    } else {
      updatePlacementBanner();
      updateCanvasCursor();
    }
  },
  onStartMoveFurniture(furnUid) {
    startMoveFurniture(furnUid);
  },
  onStoreFurniture(furnUid) {
    storeFurnitureByUid(furnUid);
  },
  onRemoveFurniture(furnUid) {
    removeFurnitureByUid(furnUid);
  },
  onPauseGame() {
    idleManager.enterPause('manual');
  },
  onCancelPlace() {
    if (sim.carriedPetId) {
      dropCarriedPetInPlace();
      return;
    }
    if (placingItemId) {
      lastPetDropSpot = null;
      house.setPetDropZone?.(null);
      clearPlacementState();
      hud.showContextBanner(null);
      updateCanvasCursor();
      return;
    }
    if (activeTool !== 'camera') {
      setActiveTool('camera', { silent: true });
      return;
    }
    lastPetDropSpot = null;
    house.setPetDropZone?.(null);
    clearPlacementState();
    hud.showContextBanner(null);
    updateCanvasCursor();
  },
  onTakePhoto() {
    sound.unlock();
    takePolaroidPhoto();
  },
  onToggleCozy(enabled) {
    sound.unlock();
    sound.playPop();
    cameraRig.setCozyMode(enabled);
  },
  onToggleFullscreen() {
    toggleFullscreenMode();
  },
  onToggleAudio() {
    sound.unlock();
    const nowMuted = sound.toggleMute();
    hud.refreshJukeboxIfOpen?.();
    return !nowMuted;
  },
  onToggleMusic() {
    sound.unlock();
    if (sound.muted) {
      sound.toggleMute();
      sound.setMusic(true);
      hud.syncAudioButton?.(!sound.muted);
    } else {
      sound.setMusic(!sound.musicEnabled);
    }
    hud.refreshJukeboxIfOpen?.();
    return sound.musicEnabled && !sound.muted;
  },
  onToggleSfx() {
    sound.unlock();
    sound.setSfx(!sound.sfxEnabled);
    if (sound.sfxEnabled) sound.playPop();
    hud.refreshJukeboxIfOpen?.();
    return sound.sfxEnabled;
  },
  getMusicUiState() {
    return getMusicUiState();
  },
  onOpenJukebox() {
    sound.unlock();
    sound.playPop();
    sim.markMusicUnlocksSeen?.();
    hud.updateMusicBadge?.(0);
  },
  onSelectTrack(trackId) {
    sound.unlock();
    if (!trackId || !sim.unlockedTracks.has(trackId)) return false;
    if (sound.muted) {
      sound.toggleMute();
      hud.syncAudioButton?.(!sound.muted);
    }
    if (!sound.musicEnabled) {
      sound.setMusic(true);
    }
    sound.setUnlockedTracks?.([...sim.unlockedTracks]);
    sound.setTrack?.(trackId, { manual: true });
    sim.setMusicSelection?.(trackId, sound.getPlaylistMode?.() || sim.musicMode);
    hud.refreshJukeboxIfOpen?.();
    return true;
  },
  onNextTrack() {
    sound.unlock();
    sound.playPop();
    if (sound.muted) {
      sound.toggleMute();
      hud.syncAudioButton?.(!sound.muted);
    }
    if (!sound.musicEnabled) {
      sound.setMusic(true);
    }
    sound.setUnlockedTracks?.([...sim.unlockedTracks]);
    const nextRes = sound.nextTrack?.();
    const activeId = typeof nextRes === 'string' ? nextRes : (sound.getCurrentTrackId?.() || sim.activeTrackId);
    if (activeId) {
      sim.setMusicSelection?.(activeId, sound.getPlaylistMode?.() || sim.musicMode);
    }
    hud.refreshJukeboxIfOpen?.();
  },
  onPrevTrack() {
    sound.unlock();
    sound.playPop();
    if (sound.muted) {
      sound.toggleMute();
      hud.syncAudioButton?.(!sound.muted);
    }
    if (!sound.musicEnabled) {
      sound.setMusic(true);
    }
    sound.setUnlockedTracks?.([...sim.unlockedTracks]);
    const prevRes = sound.prevTrack?.();
    const activeId = typeof prevRes === 'string' ? prevRes : (sound.getCurrentTrackId?.() || sim.activeTrackId);
    if (activeId) {
      sim.setMusicSelection?.(activeId, sound.getPlaylistMode?.() || sim.musicMode);
    }
    hud.refreshJukeboxIfOpen?.();
  },
  onSetMusicMode(mode) {
    sound.unlock();
    sound.playPop();
    const nextMode = mode === 'single' ? 'single' : 'auto';
    sound.setPlaylistMode?.(nextMode);
    sim.setMusicSelection?.(sound.getCurrentTrackId?.() || sim.activeTrackId, nextMode);
    hud.refreshJukeboxIfOpen?.();
    return nextMode;
  },
  onSetMusicVolume(vol, { persist = false } = {}) {
    sound.unlock();
    const num = Number(vol);
    if (!Number.isFinite(num)) return sim.musicVolume ?? 0.72;
    const clamped = Math.max(0, Math.min(1, num));
    sound.setMusicVolume?.(clamped);
    if (persist) {
      sim.setMusicVolume?.(clamped);
    } else {
      sim.musicVolume = Math.round(clamped * 100) / 100;
    }
    return clamped;
  },
  onRefillBowls() {
    sound.unlock();
    const res = sim.refillBowls();
    if (res && res.alreadyFull) {
      sound.playPop();
      hud.toast('🍲 Beide Näpfe sind bereits randvoll!');
      hud.refreshAll();
      return;
    }
    sound.playCrunch();
    effects.spawnSparkles([1.8, 0.45, -2.0], 8, '#ffd966');
    const p = projectToScreen(1.8, 0.8, -2.0);
    if (res && res.coins > 0) {
      if (p.visible) hud.spawnFloatingText(p.x, p.y, `+${res.coins} 🪙 Frisches Futter!`, 'coin');
      hud.toast(`🍲 Näpfe aufgefüllt! +${res.coins} 🪙`, 'reward');
    } else {
      hud.toast('🍲 Näpfe nachgefüllt! Deine Tiere freuen sich.');
    }
    hud.refreshAll();
  },
  onCleanLitter() {
    sound.unlock();
    const res = sim.cleanLitter ? sim.cleanLitter() : null;
    sound.playPop();
    effects.spawnSparkles([5.1, 0.45, -2.05], 10, '#8fe3b5');
    if (res && res.coins > 0) {
      const p = projectToScreen(5.1, 0.8, -2.05);
      if (p.visible) hud.spawnFloatingText(p.x, p.y, `+${res.coins} 🪙 Sauber!`, 'coin');
      hud.toast(`🧹 Katzenklo blitzblank gemacht! +${res.coins} 🪙`, 'reward');
    } else {
      hud.toast('🧹 Das Katzenklo ist bereits blitzsauber!');
    }
    hud.refreshAll();
  },
  onCamZoom(delta) {
    cameraRig.zoom(delta);
  },
  onCamReset() {
    sound.unlock();
    sound.playPop();
    if (cameraRig.resetView) cameraRig.resetView();
    else cameraRig.setOverview();
  },
  onTapLockedFloor(roomId) {
    sound.unlock();
    sound.playPop();
    hud.closeRadialMenu?.();
    if (cameraRig.setOverview) {
      cameraRig.setOverview();
    }
    hud.setActiveViewPill('overview');
    hud.openSheet('unlockRoom', roomId);
  },
  onTapPetWish(petId, meta = {}) {
    sound.unlock();
    const pet = sim.getPetById(petId);
    if (!pet) return;
    if (meta?.isMischief) {
      const res = sim.scoldPet?.(petId);
      if (res?.ok) {
        sound.playPop();
        effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 8, '#ffbfa3');
        if (res.coins > 0) {
          const sc = projectToScreen(pet.x, pet.y + 0.95, pet.z);
          if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, `+${res.coins} 🪙`, 'coin');
          hud.bumpCurrency('coins');
        }
        syncMischiefPropsIfNeeded(true);
        hud.refreshAll();
      }
      return;
    }

    const spawnQuickFeedback = (action, coins = 0, { throwBallVisual = false } = {}) => {
      const sc = projectToScreen(pet.x, pet.y + 0.98, pet.z);
      if (action === 'feed' || action === 'water' || action === 'treat') {
        sound.playCrunch?.();
        effects.spawnSparkles([pet.x, pet.y + 0.65, pet.z], 10, '#ffd966');
        if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, coins > 0 ? `+${coins} 🪙` : (action === 'water' ? '💧' : '🍽️'), coins > 0 ? 'coin' : 'info');
      } else if (action === 'brush') {
        sound.playPurr?.(0.42);
        effects.spawnSparkles([pet.x, pet.y + 0.68, pet.z], 10, '#fff1a8');
        if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, coins > 0 ? `+${coins} 🪙` : '✨', coins > 0 ? 'coin' : 'info');
      } else if (action === 'play' || action === 'ball') {
        if (throwBallVisual) {
          const roomMeta = ROOMS[pet.room] || ROOMS.living;
          const b = roomMeta.bounds;
          const toX = Math.max(b.minX + 0.9, Math.min(b.maxX - 0.9, pet.x + (pet.x > (b.minX + b.maxX) / 2 ? -2.0 : 2.0)));
          const target = new THREE.Vector3(toX, roomMeta.floorY ?? pet.y, Math.max(b.minZ + 0.7, Math.min(b.maxZ - 0.7, pet.z - 0.5)));
          const from = new THREE.Vector3(pet.x, (roomMeta.floorY ?? pet.y) + 1.5, pet.z + 0.9);
          effects.throwBall(from, target);
          sim.markPlayerBallThrow?.();
        }
        sound.playBounce?.();
        effects.spawnSparkles([pet.x, pet.y + 0.68, pet.z], 8, '#b5e142');
        if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, coins > 0 ? `+${coins} 🪙` : '🎾', coins > 0 ? 'coin' : 'info');
      } else if (action === 'gift') {
        sound.playBell?.();
        effects.spawnConfetti?.([pet.x, pet.y + 0.85, pet.z], 16);
        effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 10, '#ffe07d');
        if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, coins > 0 ? `+${coins} 🪙` : '🎁', 'coin');
      } else {
        if (pet.species === 'cat') sound.playPurr?.(0.45);
        else sound.playPetSound?.(pet.species, 'happy');
        effects.spawnHearts([pet.x, pet.y + 0.78, pet.z], 5);
        if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, coins > 0 ? `+${coins} 🪙` : '♥', coins > 0 ? 'coin' : 'heart');
      }
      if (coins > 0) hud.bumpCurrency('coins');
    };

    if (typeof sim.fulfillQuickWish === 'function') {
      const res = sim.fulfillQuickWish(pet.id);
      if (res?.action === 'openVet') {
        sound.playPop();
        hud.openPetProfile(pet.id, 'health');
        return;
      }
      if (res?.ok) {
        spawnQuickFeedback(res.action || meta?.statusAction || 'pet', Number(res.coins) || 0, { throwBallVisual: false });
        hud.refreshAll();
        return;
      }
    }

    // Fallback-Ausführung, falls fulfillQuickWish im Parallel-Modul noch nicht geladen ist
    const act = meta?.statusAction || (meta?.isRequest ? (pet.playerRequest?.kind || 'pet') : 'pet');
    if (act === 'vet') {
      sound.playPop();
      hud.openPetProfile(pet.id, 'health');
      return;
    }
    if (act === 'feed' || act === 'water') {
      const hasKitchen = sim.unlockedRooms instanceof Set && sim.unlockedRooms.has('kitchen');
      if (hasKitchen) {
        sim.refillBowls?.();
      } else {
        const roomMeta = ROOMS[pet.room] || ROOMS.living;
        const tx = pet.x;
        const tz = Math.min(roomMeta.bounds.maxZ - 0.35, pet.z + 0.45);
        const target = new THREE.Vector3(tx, roomMeta.floorY ?? pet.y, tz);
        effects.throwTreat(new THREE.Vector3(tx, (roomMeta.floorY ?? pet.y) + 1.5, tz + 1.0), target);
        sim.spawnTreatAt?.(tx, target.y, tz, pet.room);
      }
      sim.fulfillPlayerRequest?.(pet.id);
      spawnQuickFeedback(act);
    } else if (act === 'brush') {
      sim.brushPet?.(pet.id, 0.75);
      sim.fulfillPlayerRequest?.(pet.id);
      spawnQuickFeedback('brush');
    } else if (act === 'play' || act === 'ball') {
      sim.fulfillPlayerRequest?.(pet.id);
      sim.recordQuestEvent?.('play', 1);
      spawnQuickFeedback('play', 0, { throwBallVisual: true });
    } else if (act === 'gift') {
      sim.fulfillPlayerRequest?.(pet.id);
      spawnQuickFeedback('gift');
    } else {
      if (typeof sim.petAnimal === 'function') sim.petAnimal(pet.id);
      else sim.strokePet?.(pet.id, 1.0, 0.65);
      sim.fulfillPlayerRequest?.(pet.id);
      spawnQuickFeedback('pet');
    }
    hud.refreshAll();
  },
  onAcceptRequest(petId) {
    sound.unlock();
    const pet = sim.getPetById(petId);
    if (!pet || !pet.playerRequest) return;
    const reqKind = pet.playerRequest.kind;
    cameraRig.focusPet(pet.id, pet);
    sim.notifyPlayerFocus?.(pet.id, cameraRig.camera.position);
    hud.setActivePetIndicator(pet);
    hud.setActiveViewPill(pet.room);

    if (reqKind === 'pet') {
      sim.strokePet(pet.id, 1.0, 0.6);
      hud.toast(`💕 Du kraulst ${pet.name} genau wie gewünscht!`, 'reward');
    } else if (reqKind === 'brush') {
      sim.brushPet(pet.id, 0.7);
      effects.spawnSparkles([pet.x, pet.y + 0.65, pet.z], 10, '#fff1a8');
      hud.toast(`🪮 ${pet.name}s Fell glänzt wieder wunderbar!`, 'reward');
    } else if (reqKind === 'treat') {
      const target = new THREE.Vector3(pet.x, pet.y, Math.min(ROOMS[pet.room].bounds.maxZ - 0.3, pet.z + 0.55));
      const from = new THREE.Vector3(pet.x, pet.y + 1.8, target.z + 1.4);
      effects.throwTreat(from, target);
      sim.spawnTreatAt(target.x, target.y, target.z, pet.room);
      sound.playPop();
      hud.toast(`🍤 Knuspriges Leckerli für ${pet.name}!`, 'reward');
    } else if (reqKind === 'ball') {
      const b = ROOMS[pet.room].bounds;
      const toX = Math.max(b.minX + 1.0, Math.min(b.maxX - 1.0, pet.x + (pet.x > (b.minX + b.maxX) / 2 ? -2.2 : 2.2)));
      const target = new THREE.Vector3(toX, pet.y, Math.max(b.minZ + 0.8, pet.z - 0.8));
      const from = new THREE.Vector3(pet.x, pet.y + 1.6, pet.z + 1.0);
      effects.throwBall(from, target);
      sim.markPlayerBallThrow?.();
      sound.playBounce();
      sim.fulfillPlayerRequest?.(pet.id);
      hud.toast(`🎾 Hüpfball für ${pet.name} geworfen!`, 'reward');
    } else if (reqKind === 'play') {
      setActiveTool('ribbon', { silent: true });
      sim.fulfillPlayerRequest?.(pet.id);
      hud.toast(`🎀 Rotes Band bereit! Ziehe es über den Boden für ${pet.name}.`, 'reward');
    } else if (reqKind === 'gift') {
      sim.fulfillPlayerRequest?.(pet.id);
      sound.playBell();
      hud.toast(`🎁 ${pet.name} hat dir ein kleines Geschenk gebracht!`, 'reward');
    } else {
      sim.fulfillPlayerRequest?.(pet.id);
    }
    hud.refreshAll();
  },
  onScoldPet(petId) {
    sound.unlock();
    const res = sim.scoldPet?.(petId);
    if (!res?.ok) return;
    const pet = res.pet || sim.getPetById(petId);
    sound.playPop();
    if (pet) {
      effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 8, '#ffbfa3');
      if (res.coins > 0) {
        const sc = projectToScreen(pet.x, pet.y + 0.95, pet.z);
        if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, `+${res.coins} 🪙`, 'coin');
      }
    }
    const petName = pet?.name || 'Dein Liebling';
    const mannersLabel = res.mannersLabel || pet?.mind?.getMannersLabel?.() || 'Wohlerzogen';
    const coinsSuffix = typeof res.coins === 'number' && res.coins > 0 ? ` · +${res.coins} 🪙` : '';
    hud.toast(`☝️ Sanft ermahnt! ${petName} lernt Manieren (${mannersLabel})${coinsSuffix}`, 'reward');
    if (res.coins > 0) hud.bumpCurrency('coins');
    syncMischiefPropsIfNeeded(true);
    hud.refreshAll();
  },
  onWeatherChange(weather) {
    sound.unlock();
    sim.setWeather?.(weather);
    const activeWeather = sim.weather || (weather === 'auto' ? 'sunny' : weather);
    lastSyncedWeather = activeWeather;
    sound.setWeatherAmbience?.(activeWeather);
    sound.setAtmosphere?.(sim.hour, activeWeather);
    hud.syncWeatherButton?.();
    hud.refreshAll();
  },
  onTimeChange(mode) {
    sound.unlock();
    sim.setTimeMode(mode);
    sound.setAtmosphere?.(sim.hour, sim.weather);
    hud.refreshAll();
  },
  onCycleSeason() {
    sound.unlock();
    suppressNextSeasonToast = true;
    const nextSeason = sim.cycleSeason?.() || sim.season || 'spring';
    suppressNextSeasonToast = false;
    const activeSeason = sim.season || nextSeason || 'spring';
    sound.playPop();
    applySeasonVisuals(activeSeason);
    hud.syncSeasonButton?.();
    hud.toast(SEASON_TOASTS[activeSeason] || SEASON_TOASTS.spring);
    hud.refreshAll();
  },
  onSeasonModeChange(mode) {
    sound.unlock();
    sound.playPop();
    if (mode === 'auto') {
      if (typeof sim.setSeasonMode === 'function') {
        sim.setSeasonMode('auto');
      } else {
        sim.seasonMode = 'auto';
        sim.save?.();
      }
      hud.syncSeasonButton?.();
      hud.toast('🔄 Jahreszeiten wechseln jetzt automatisch mit der Zeit!');
      hud.refreshAll();
      return;
    }
    suppressNextSeasonToast = true;
    if (typeof sim.setSeasonMode === 'function') {
      sim.setSeasonMode('manual');
    } else {
      sim.seasonMode = 'manual';
    }
    if (typeof sim.setSeason === 'function') {
      sim.setSeason(mode);
    } else {
      sim.season = mode;
    }
    suppressNextSeasonToast = false;
    const activeSeason = sim.season || mode || 'spring';
    applySeasonVisuals(activeSeason);
    hud.syncSeasonButton?.();
    hud.toast(SEASON_TOASTS[activeSeason] || SEASON_TOASTS.spring);
    hud.refreshAll();
  },
  onToggleRoomLight(roomId) {
    sound.unlock();
    if (!roomId) return;
    const res = sim.toggleRoomLight?.(roomId);
    const isOn = typeof res === 'boolean'
      ? res
      : (typeof res?.on === 'boolean' ? res.on : Boolean(sim.roomLights?.[roomId]));
    sound.playPop();
    house.setRoomLights?.(sim.roomLights || { loft: true, bedroom: true, atelier: true });
    const roomName = ROOMS[roomId]?.name || roomId;
    hud.toast(isOn ? `💡 Licht im ${roomName} eingeschaltet!` : `🌙 Licht im ${roomName} ausgeschaltet!`);
    hud.refreshAll();
  },
  onVetVisit(petId, service) {
    sound.unlock();
    if (typeof sim.visitVet !== 'function') {
      hud.toast('🩺 Dr. Sonnenschein ist gleich wieder für euch da.');
      return;
    }
    const pet = sim.getPetById(petId);
    inVetVisitAction = true;
    let res = null;
    try {
      res = sim.visitVet(petId, service);
    } finally {
      inVetVisitAction = false;
    }
    if (res?.ok) {
      triggerVetVisitFeedback(pet, res);
      return;
    }
    sound.playPop();
    const reason = res?.reason;
    if (reason === 'not_enough_coins' || reason === 'insufficient_coins') {
      hud.toast('Nicht genug Pfoten-Taler!');
    } else if (reason === 'already_vaccinated') {
      hud.toast('🛡️ Ist bereits rundum geimpft!');
    } else if (reason === 'recently_checked') {
      hud.toast('🩺 War gerade erst bei der Kontrolle – alles kerngesund!');
    } else if (res?.message) {
      hud.toast(`🩺 ${res.message}`);
    } else {
      hud.toast('🩺 Gerade ist kein Hausbesuch nötig.');
    }
    hud.refreshAll();
  },
  onUpgradeMachine(machineId) {
    sound.unlock();
    if (typeof sim.upgradeMachine !== 'function') {
      sound.playPop();
      hud.toast('🤖 Smart-Helfer-Werkstatt wird gerade eingerichtet.');
      return { ok: false, reason: 'unavailable' };
    }
    inMachineUpgradeAction = true;
    let res = null;
    try {
      res = sim.upgradeMachine(machineId);
    } finally {
      inMachineUpgradeAction = false;
    }
    if (res?.ok) {
      const def = res.def || SMART_MACHINES.find((m) => m.id === machineId) || { id: machineId, name: 'Smart-Helfer', room: 'living', x: 0, z: 0 };
      const level = res.level ?? Number(sim.machines?.[machineId]) ?? 1;
      const tier = res.tier || def.tiers?.[level - 1] || null;
      const floorY = ROOMS[def.room]?.floorY ?? 0;
      const roomName = ROOMS[def.room]?.name || 'deinem Haus';
      const roomIcon = ROOMS[def.room]?.icon || '🏡';
      const machinePos = [def.x ?? 0, floorY + 0.85, def.z ?? 0];
      syncMachinesIfNeeded(true);
      house.pulseMachine?.(machineId);
      hud.bumpCurrency('coins');
      if ((tier?.costBells || 0) > 0) {
        hud.bumpCurrency('bells');
      }
      hud.refreshAll();
      const isNew = level <= 1;
      const revealed = hud.showCelebrationReveal?.({
        eyebrow: isNew ? '🤖 Neuer Smart-Helfer!' : `🤖 Helfer-Upgrade Stufe ${level}!`,
        icon: def.icon || '🤖',
        title: isNew ? `${def.name} gebaut!` : `${def.name} · Stufe ${level}!`,
        subtitle: tier?.perk || tier?.desc || def.desc || `Hilft ab sofort fleißig in ${roomName}!`,
        rewardPill: `📍 ${roomIcon} ${roomName} · Stufe ${level}`,
        whereHint: '📍 Steht sichtbar im Raum · Upgrades: 🛋️ Einrichten → 🤖 Helfer',
        accent: 'gold',
        primaryLabel: '👀 Helfer anschauen!',
        onPrimary: () => {
          hud.closeSheet?.();
          if (def.room && ROOMS[def.room] && sim.unlockedRooms.has(def.room)) {
            cameraRig.focusRoom(def.room);
            hud.setActiveViewPill(def.room);
            hud.setActivePetIndicator(null);
          }
          house.pulseMachine?.(machineId);
          effects.spawnSparkles?.({ x: def.x ?? 0, y: floorY + 0.65, z: def.z ?? 0 }, 16, '#ffe07d');
          effects.spawnConfetti?.(machinePos, 22);
        },
        secondaryLabel: 'Im Shop bleiben',
        confettiPos: machinePos,
        soundKind: 'fanfare'
      });
      if (!revealed) {
        sound.playBell();
        if (def.room && ROOMS[def.room] && sim.unlockedRooms.has(def.room)) {
          hud.closeSheet?.();
          cameraRig.focusRoom(def.room);
          hud.setActiveViewPill(def.room);
          hud.setActivePetIndicator(null);
        }
        effects.spawnSparkles?.({ x: def.x ?? 0, y: floorY + 0.65, z: def.z ?? 0 }, 16, '#ffe07d');
        effects.spawnConfetti?.(machinePos, 22);
        hud.toast(`🤖 ${def.name} (Stufe ${level}) steht jetzt in ${roomName}!`, 'reward');
      }
      return res;
    }
    sound.playPop();
    const reason = res?.reason;
    if (reason === 'house_level_too_low' || reason === 'locked') {
      const def = res?.def || SMART_MACHINES.find((m) => m.id === machineId);
      hud.toast(`🔒 Erst ab Haus-Stufe ${def?.minHouseLevel || 2} freischaltbar!`);
    } else if (reason === 'insufficient_bells' || reason === 'not_enough_bells') {
      hud.toast('🔔 Nicht genug Goldene Glöckchen!');
    } else if (reason === 'insufficient_coins' || reason === 'not_enough_coins') {
      hud.toast('Nicht genug Pfoten-Taler!');
    } else if (reason === 'max_level' || reason === 'already_max') {
      hud.toast('🌟 Diese Maschine ist bereits maximal ausgebaut!');
    } else if (res?.message) {
      hud.toast(`🤖 ${res.message}`);
    }
    hud.refreshAll();
    return res;
  },
  onReset() {
    sim.resetSave();
    window.location.reload();
  },
  onStartFreshStory({ starterId, customName } = {}) {
    sound.unlock();
    let handled = false;
    const prev = storyStartEventHandled;
    storyStartEventHandled = false;
    sim.startFreshStory?.({ starterId, customName });
    handled = storyStartEventHandled;
    storyStartEventHandled = prev;
    if (!handled) {
      handleStoryStarted({ mode: 'story', starterId, customName });
    }
  },
  onStartFreeSandbox() {
    sound.unlock();
    const prev = storyStartEventHandled;
    storyStartEventHandled = false;
    sim.startFreeSandbox?.();
    const handled = storyStartEventHandled;
    storyStartEventHandled = prev;
    if (!handled) {
      handleStoryStarted({ mode: 'sandbox', sandbox: true });
    }
  },
  onSkipOnboarding() {
    sound.unlock();
    sound.playPop();
    sim.skipOnboarding?.();
    hud.renderToolBar();
    hud.refreshAll();
    hud.toast('🏡 Einzugs-Guide übersprungen – alle Werkzeuge & Wusel-Wünsche sind jetzt offen!');
  },
  onResetFreshStory() {
    sound.unlock();
    sound.playPop();
    hud.closeSheet();
    if (typeof sim.resetToFreshStory === 'function') {
      sim.resetToFreshStory();
      syncActiveHouseTheme();
      syncPetMeshes();
      house.syncFurniture(sim.furniture);
      house.syncMachines?.(sim.machines);
      syncMachinesIfNeeded(true);
      syncMischiefPropsIfNeeded(true);
      syncCarryItemsIfNeeded(true);
      syncAllRoomStates();
      syncAllRoomStyles();
      house.setGardenUpgraded(sim.gardenUpgraded);
      house.setMusicBoxActive?.(Boolean(sim.loftMusicBoxActive));
      house.setBubbleMachineActive?.(Boolean(sim.bubbleMachineActive));
      house.setRoomLights?.(sim.roomLights || { loft: true, bedroom: true, atelier: true });
      cameraRig.setIntroView?.(true);
      setActiveTool('camera', { silent: true });
      hud.setActivePetIndicator(null);
      hud.syncKnownHouseLevel?.(1);
      hud.renderToolBar();
      hud.refreshAll();
      hud.showIntroModal?.();
    } else {
      sim.resetSave();
      window.location.reload();
    }
  },
  onSetHouseName(rawName) {
    sound.unlock();
    const res = sim.setHouseProfileName?.(rawName);
    if (res?.ok) {
      sound.playPop();
      hud.toast(`🏡 Hausname gespeichert: „${res.houseName}“!`, 'reward');
      hud.refreshAll();
    }
  },
  onSwitchSaveSlot(slotId) {
    sound.unlock();
    const res = sim.switchSaveSlot?.(slotId);
    if (!res?.ok) {
      sound.playPop();
      hud.toast(res?.message || 'Spielstand konnte nicht gewechselt werden.');
      return;
    }
    if (res.unchanged) return;
    hud.closeSheet();
    syncActiveHouseTheme();
    syncPetMeshes();
    house.syncFurniture(sim.furniture);
    house.syncMachines?.(sim.machines);
    syncMachinesIfNeeded(true);
    syncMischiefPropsIfNeeded(true);
    syncCarryItemsIfNeeded(true);
    syncAllRoomStates();
    syncAllRoomStyles();
    house.setGardenUpgraded(sim.gardenUpgraded);
    house.setMusicBoxActive?.(Boolean(sim.loftMusicBoxActive));
    house.setBubbleMachineActive?.(Boolean(sim.bubbleMachineActive));
    house.setRoomLights?.(sim.roomLights || { loft: true, bedroom: true, atelier: true });
    setActiveTool('camera', { silent: true });
    hud.setActivePetIndicator(null);
    hud.syncKnownHouseLevel?.();
    hud.renderToolBar();
    hud.refreshAll();
    if (res.isEmpty || sim.storyStarted === false) {
      cameraRig.setIntroView?.(true);
      hud.showIntroModal?.();
      hud.toast(`✨ Neuer Spielstand auf Platz ${res.slot} gestartet!`, 'reward');
    } else {
      cameraRig.setOverview();
      hud.setActiveViewPill('overview');
      sound.playBell();
      hud.toast(`📂 Platz ${res.slot} („${sim.houseProfile?.houseName || 'Mein Pfoten-Haus'}“) geladen!`, 'reward');
    }
  },
  onDeleteSaveSlot(slotId) {
    sound.unlock();
    const res = sim.deleteSaveSlot?.(slotId);
    if (res?.ok) {
      sound.playPop();
      hud.toast(`🗑️ Spielstand auf Platz ${res.slot} gelöscht.`);
      hud.refreshAll();
    }
  },
  onExportSaveBackup() {
    sound.unlock();
    const json = sim.exportSaveBackupJson?.();
    if (!json) {
      hud.toast('❌ Backup konnte nicht erstellt werden.');
      return;
    }
    const slot = typeof sim.getActiveSaveSlot === 'function' ? sim.getActiveSaveSlot() : 1;
    const today = new Date().toISOString().slice(0, 10);
    const filename = `schnurr-und-wusel-platz${slot}-${today}.json`;
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      sound.playBell();
      hud.toast(`⬇️ Backup gespeichert (${filename})!`, 'reward');
    } catch {
      hud.toast('❌ Download im Browser blockiert.');
    }
  },
  onImportSaveBackup(rawText) {
    sound.unlock();
    const res = sim.importSaveBackupJson?.(rawText);
    if (!res?.ok) {
      sound.playPop();
      hud.toast(res?.message || '❌ Backup konnte nicht geladen werden.');
      return false;
    }
    syncActiveHouseTheme();
    syncPetMeshes();
    house.syncFurniture(sim.furniture);
    house.syncMachines?.(sim.machines);
    syncMachinesIfNeeded(true);
    syncMischiefPropsIfNeeded(true);
    syncCarryItemsIfNeeded(true);
    syncAllRoomStates();
    syncAllRoomStyles();
    house.setGardenUpgraded(sim.gardenUpgraded);
    house.setMusicBoxActive?.(Boolean(sim.loftMusicBoxActive));
    house.setBubbleMachineActive?.(Boolean(sim.bubbleMachineActive));
    house.setRoomLights?.(sim.roomLights || { loft: true, bedroom: true, atelier: true });
    cameraRig.setOverview();
    hud.setActiveViewPill('overview');
    hud.setActivePetIndicator(null);
    hud.syncKnownHouseLevel?.();
    hud.renderToolBar();
    hud.refreshAll();
    sound.playBell();
    hud.toast(res.message || '✨ Backup erfolgreich geladen!', 'reward');
    return true;
  },
  onTrickTrainerHit(petId, quality) {
    sound.unlock();
    const pet = sim.getPetById(petId);
    if (quality === 'perfect') {
      sound.playCoin?.(2);
      if (pet) {
        effects.spawnSparkles([pet.x, pet.y + 0.78, pet.z], 8, '#ffe07d');
        const target = new THREE.Vector3(pet.x, pet.y + 0.15, pet.z);
        const from = new THREE.Vector3(pet.x, pet.y + 1.55, pet.z + 1.15);
        effects.throwTreat?.(from, target);
      }
    } else if (quality === 'good') {
      sound.playPop();
      if (pet) effects.spawnHearts([pet.x, pet.y + 0.75, pet.z], 4);
    } else {
      sound.playPop();
    }
  },
  onCompleteTrickTraining(petId, trickId, hits, maxHits) {
    sound.unlock();
    const pet = sim.getPetById(petId);
    const trickMeta = TRICKS.find((t) => t.id === trickId) || { id: trickId, name: 'Trick', icon: '🎓' };
    inTrickAction = true;
    let res = null;
    try {
      res = sim.completeTrickTraining?.(petId, trickId, hits, maxHits) || null;
    } finally {
      inTrickAction = false;
    }
    if (res && res.ok === false) {
      sound.playPop();
      if (res.cooldownSec) {
        hud.toast(`⏳ ${pet?.name || 'Dein Liebling'} braucht kurz Pause (${Math.ceil(res.cooldownSec)}s)!`);
      } else if (res.message) {
        hud.toast(res.message);
      }
      return res;
    }
    if (typeof sound.playTrickSuccess === 'function') sound.playTrickSuccess();
    else sound.playBell();
    if (pet) {
      const pos = [pet.x, pet.y + 0.85, pet.z];
      effects.spawnConfetti?.(pos, hits >= 2 ? 24 : 12);
      effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 10, '#ffe07d');
      if (res?.coins > 0) {
        const sc = projectToScreen(pet.x, pet.y + 1.05, pet.z);
        if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, `+${res.coins} 🪙`, 'coin');
      }
    }
    if (res?.coins > 0) hud.bumpCurrency('coins');
    const level = res?.level ?? (pet?.mind?.tricks?.[trickId]?.level || 1);
    const coinsSuffix = res?.coins > 0 ? ` · +${res.coins} 🪙` : '';
    const statusText = res?.isNew
      ? `hat „${trickMeta.name}“ neu gelernt!`
      : res?.leveledUp
        ? `meistert „${trickMeta.name}“ auf Stufe ${level}!`
        : `hat „${trickMeta.name}“ fleißig geübt (${hits}/${maxHits})!`;
    hud.toast(`🎓 ${pet?.name || 'Dein Liebling'} ${statusText}${coinsSuffix}`, 'reward');
    hud.refreshAll();
    return res || { ok: true, pet, trick: trickMeta, level, coins: 0 };
  },
  onPerformTrick(petId, trickId) {
    sound.unlock();
    const pet = sim.getPetById(petId);
    const trickMeta = TRICKS.find((t) => t.id === trickId) || { id: trickId, name: 'Trick', icon: '🎓' };
    inTrickAction = true;
    try {
      sim.performTrick?.(petId, trickId);
    } finally {
      inTrickAction = false;
    }
    if (typeof sound.playTrickSuccess === 'function') sound.playTrickSuccess();
    else sound.playPop();
    if (pet) {
      effects.spawnConfetti?.([pet.x, pet.y + 0.85, pet.z], 14);
      effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 10, '#ffe07d');
    }
    hud.toast(`${trickMeta.icon} ${pet?.name || 'Dein Liebling'} führt „${trickMeta.name}“ vor!`, 'reward');
    hud.refreshAll();
  },
  onEnterTalentShow(petId) {
    sound.unlock();
    const pet = sim.getPetById(petId);
    inTalentShowAction = true;
    let res = null;
    try {
      res = sim.enterTalentShow?.(petId) || null;
    } finally {
      inTalentShowAction = false;
    }
    if (!res) {
      sound.playPop();
      hud.toast('🏆 Die Talent-Show-Bühne wird gerade aufgebaut!');
      return { ok: false };
    }
    if (res.ok === false) {
      sound.playPop();
      if (res.cooldownSec) {
        hud.toast(`⏳ Nächste Talent-Show in ${Math.ceil(res.cooldownSec)}s!`);
      } else if (res.message) {
        hud.toast(res.message);
      }
      return res;
    }
    if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
    else sound.playBell();
    if (pet) {
      effects.spawnConfetti?.([pet.x, pet.y + 1.0, pet.z], 30);
      effects.spawnSparkles([pet.x, pet.y + 0.8, pet.z], 14, '#ffd966');
    }
    if (res.coins > 0) hud.bumpCurrency('coins');
    if (res.bells > 0) hud.bumpCurrency('bells');
    const rewards = [];
    if (res.coins > 0) rewards.push(`+${res.coins} 🪙`);
    if (res.bells > 0) rewards.push(`+${res.bells} 🔔`);
    const rewardSuffix = rewards.length ? ` (${rewards.join(' · ')})` : '';
    hud.toast(`🏆 ${pet?.name || 'Dein Liebling'} holt ${'★'.repeat(res.stars || 1)} bei der Talent-Show!${rewardSuffix}`, 'reward');
    hud.refreshAll();
    return res;
  },
  onClaimHouseEvent(eventId) {
    handleClaimHouseEvent(eventId);
  },
  onTryNewAccessory(petId) {
    const pet = sim.getPetById(petId);
    if (!pet) return;
    effects.spawnConfetti?.([pet.x, pet.y + 0.9, pet.z], 20);
    effects.spawnSparkles?.([pet.x, pet.y + 0.72, pet.z], 14, '#ff9ec8');
    sound.playPetSound?.(pet.species, 'happy');
  },
  onCelebrationOpen(opts = {}) {
    sound.unlock();
    const kind = opts.soundKind || 'fanfare';
    if (kind === 'track') {
      if (typeof sound.playTrackUnlockFanfare === 'function') sound.playTrackUnlockFanfare();
      else sound.playBell?.();
    } else if (kind === 'sticker') {
      if (typeof sound.playStickerChime === 'function') sound.playStickerChime();
      else sound.playBell?.();
    } else if (kind === 'wish') {
      if (typeof sound.playShootingStarWish === 'function') sound.playShootingStarWish();
      else sound.playBell?.();
    } else if (kind === 'adopt') {
      if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
      else sound.playBell?.();
      if (opts.petSpecies) sound.playPetSound?.(opts.petSpecies, 'happy');
    } else if (kind === 'levelUp') {
      if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
      else if (typeof sound.playTrackUnlockFanfare === 'function') sound.playTrackUnlockFanfare();
      else sound.playBell?.();
    } else {
      if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
      else if (typeof sound.playTrackUnlockFanfare === 'function') sound.playTrackUnlockFanfare();
      else sound.playBell?.();
    }

    let pos = Array.isArray(opts.confettiPos) ? opts.confettiPos : null;
    if (!pos) {
      const target = cameraRig.currentTarget;
      if (target && Number.isFinite(target.x)) {
        pos = [target.x, (target.y ?? 1.0) + 0.65, target.z];
      } else {
        const activeRoom = ROOMS[cameraRig.getActiveRoom?.()] || ROOMS.living;
        const c = activeRoom?.center || { x: -5.5, y: 1.2, z: 0 };
        pos = [c.x, (activeRoom?.floorY ?? 0) + 1.15, c.z];
      }
    }
    const sparkleColor =
      opts.accent === 'rose' ? '#ff9ec8' :
      opts.accent === 'mint' ? '#86ebd9' :
      '#ffe07d';
    effects.spawnConfetti?.(pos, 26);
    effects.spawnSparkles?.(pos, 14, sparkleColor);
  },
  onStartOuting(locationId, petId) {
    sound.unlock();
    if (sim.carriedPetId) dropCarriedPetInPlace({ skipToolReturn: true });
    if (placingItemId) {
      clearPlacementState();
      hud.showContextBanner(null);
    }
    ribbonActive = false;
    laserActive = false;
    laserOnSurface = false;
    sceneManager.startOuting(locationId, petId);
  },
  onReturnHome() {
    sound.unlock();
    sceneManager.returnHome({ complete: false });
  },
  onAdvanceOutingAction() {
    sound.unlock();
    sceneManager.advanceOutingAction();
  },
  onResolveOutingMischief() {
    sound.unlock();
    sceneManager.resolveOutingMischief();
  },
  onUseSouvenir(souvenirId) {
    sound.unlock();
    handleUseSouvenir(souvenirId);
  },
  onCraftDiy(recipeId) {
    sound.unlock();
    const res = sim.craftDiyRecipe?.(recipeId);
    if (!res?.ok) {
      sound.playPop();
      hud.toast(res?.message || 'Dafür fehlt noch ein Souvenir oder ein paar Taler!');
      return;
    }
    hud.closeSheet?.();
  },
  onUnlockHouse(houseId) {
    sound.unlock();
    const res = sim.unlockHouse?.(houseId);
    if (!res?.ok) {
      sound.playPop();
      hud.toast(res?.message || 'Dieses Traumhaus ist noch nicht freischaltbar.');
      return;
    }
    hud.closeSheet?.();
    hud.bumpCurrency?.('coins');
    cameraRig.setOverview();
    hud.setActiveViewPill('overview');
  },
  onSwitchHouse(houseId) {
    sound.unlock();
    const res = sim.switchHouse?.(houseId);
    if (!res?.ok) {
      sound.playPop();
      hud.toast(res?.message || 'Wechsel gerade nicht möglich.');
      return;
    }
    hud.closeSheet?.();
    cameraRig.setOverview();
    hud.setActiveViewPill('overview');
  },
  onStartFriendVisit(friendId, petId) {
    sound.unlock();
    if (sim.carriedPetId) dropCarriedPetInPlace({ skipToolReturn: true });
    if (placingItemId) {
      clearPlacementState();
      hud.showContextBanner(null);
    }
    ribbonActive = false;
    laserActive = false;
    laserOnSurface = false;
    sceneManager.startFriendVisit(friendId, petId);
  },
  onTriggerVisitEmote(emoji) {
    sound.unlock();
    sceneManager.triggerVisitEmote?.(emoji);
  },
  onSelectGuestbookSticker(stickerId) {
    sound.unlock();
    sceneManager.selectGuestbookSticker?.(stickerId);
  },
  onCopyHouseCode() {
    sound.unlock();
    const shareCode = sim.exportHouseShareCode?.() || sim.houseProfile?.houseCode || 'PFOTE-1000';
    const shortCode = sim.houseProfile?.houseCode || shareCode.split('|')[0];
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(shareCode).then(() => {
        sound.playBell();
        hud.toast(`📋 Dein Haus-Code (${shortCode}) wurde kopiert! Schick ihn einfach an Freunde.`, 'reward');
      }).catch(() => {
        sound.playPop();
        hud.toast(`🔑 Dein Haus-Code: ${shortCode}`, 'reward');
      });
    } else {
      sound.playPop();
      hud.toast(`🔑 Dein Haus-Code: ${shortCode}`, 'reward');
    }
  },
  onImportFriendCode(rawCode) {
    sound.unlock();
    const res = sim.importFriendShareCode?.(rawCode);
    if (!res?.ok) {
      sound.playPop();
      hud.toast(res?.message || 'Ungültiger Haus-Code!');
      return false;
    }
    sound.playBell();
    hud.toast(res.message || '🎉 Freundeshaus hinzugefügt!', 'reward');
    return true;
  }
});

// 5b. 3D-Szenen-Manager ('home' ↔ 'outing') & Souvenir-Reaktion
const sceneManager = new SceneManager({
  scene,
  camera: cameraRig.camera,
  cameraRig,
  house,
  neighborhood,
  effects,
  petMeshes,
  sim,
  sound,
  hud
});

function handleUseSouvenir(souvenirId) {
  const res = sim.useSouvenir?.(souvenirId);
  if (!res?.ok) {
    sound.playPop();
    hud.toast(res?.message || 'Gerade kein Mitbringsel im Korb!');
    return false;
  }
  hud.closeSheet?.();
  sound.playCrunch?.();
  sound.playBell?.();
  for (const pet of sim.pets) {
    if (!pet || pet.state === 'sleep' || pet.state === 'carried') continue;
    effects.spawnConfetti?.([pet.x, (pet.y ?? 0) + 0.65, pet.z], 14);
    effects.spawnHearts?.([pet.x, (pet.y ?? 0) + 0.78, pet.z], 6);
  }
  const souvName = res.souvenir?.name || 'Knusper-Keks-Korb';
  const souvIcon = res.souvenir?.icon || '🥐';
  const countTxt = res.petCount > 0
    ? `${res.petCount} ${res.petCount === 1 ? 'Tier knuspert' : 'Tiere knuspern'} voller Freude!`
    : 'Der herrliche Keks-Duft zieht durchs ganze Haus!';
  hud.toast(`${souvIcon} ${souvName} verteilt! ${countTxt}`, 'reward');
  hud.refreshAll();
  return true;
}

let storyStartEventHandled = false;

function handleStoryStarted(payload = {}) {
  storyStartEventHandled = true;
  hud.hideIntroModal?.();
  syncPetMeshes();
  house.syncFurniture(sim.furniture);
  house.syncMachines?.(sim.machines);
  syncMachinesIfNeeded(true);
  syncMischiefPropsIfNeeded(true);
  syncCarryItemsIfNeeded(true);
  syncAllRoomStates();
  syncAllRoomStyles();
  cameraRig.setIntroView?.(false);

  const isSandbox = Boolean(payload?.sandbox || payload?.mode === 'sandbox');
  const isTouchViewport = window.innerWidth <= 1024;
  if (isSandbox && !isTouchViewport) {
    cameraRig.setOverview();
    hud.setActiveViewPill('overview');
  } else {
    if (typeof cameraRig.setPreset === 'function') cameraRig.setPreset('living');
    else cameraRig.focusRoom('living');
    hud.setActiveViewPill('living');
  }

  setActiveTool(isSandbox ? 'camera' : 'pet', { silent: true });
  hud.setActivePetIndicator(null);

  if (typeof sound.playTrackUnlockFanfare === 'function') sound.playTrackUnlockFanfare();
  else sound.playBell();
  effects.spawnConfetti?.([-5.5, 1.4, 0], 26);
  effects.spawnSparkles?.([-5.5, 1.15, 0.2], 14, '#ffe07d');

  const starterPet = sim.pets[0];
  if (isSandbox) {
    hud.toast('🏡 Willkommen im freien Modus! Dein Erdgeschoss & 3 Tiere warten auf dich!', 'reward');
  } else if (starterPet) {
    hud.toast(`🏡 Willkommen im Puppenhaus, ${starterPet.name}! Streichle deinen neuen Mitbewohner!`, 'reward');
  } else {
    hud.toast('🏡 Willkommen in Schnurr & Wusel! Dein Einzug startet!', 'reward');
  }
  hud.syncKnownHouseLevel?.();
  hud.refreshAll();
}

// Zentrales Smart-Tool-System mit leisem Auto-Return auf 'camera'
function scheduleToolAutoReturn(durationMs) {
  if (!durationMs || durationMs <= 0) {
    toolAutoReturnAt = 0;
    toolAutoReturnDuration = 0;
    hud.updateToolTimerBar?.(0);
    return;
  }
  toolAutoReturnDuration = durationMs;
  toolAutoReturnAt = performance.now() + durationMs;
  hud.updateToolTimerBar?.(1);
}

function extendContinuousToolTimer() {
  if (activeTool === 'ribbon' || activeTool === 'laser' || activeTool === 'brush' || activeTool === 'pet') {
    scheduleToolAutoReturn(16000);
  }
}

function setActiveTool(toolId, { silent = false, skipDropCarry = false } = {}) {
  const nextTool = TOOLS.some((x) => x.id === toolId) ? toolId : 'camera';
  if (!silent || nextTool !== 'camera') {
    hud.closeRadialMenu?.();
  }
  if (sim.carriedPetId && nextTool !== 'pickup' && !skipDropCarry) {
    dropCarriedPetInPlace({ skipToolReturn: true });
  }
  activeTool = nextTool;
  hud.activeTool = nextTool;
  if (placingItemId) {
    clearPlacementState();
  }
  if (!sim.carriedPetId) {
    hud.showContextBanner(null);
  }
  hud.hideHoverTooltip(true);
  ribbonActive = false;
  laserActive = false;
  laserOnSurface = false;
  isHoverInspecting = false;
  isStrokingCanvas = false;

  if (nextTool === 'camera' || nextTool === 'pickup' || nextTool === 'ball') {
    scheduleToolAutoReturn(0);
  } else if (nextTool === 'treat') {
    scheduleToolAutoReturn(12000);
  } else {
    // ribbon, laser, brush, pet -> 16 s Inaktivitäts-Timeout
    scheduleToolAutoReturn(16000);
  }

  hud.setActiveToolUI?.(nextTool);
  updateCanvasCursor();

  if (!silent) {
    sound.playPop();
    const t = TOOLS.find((x) => x.id === nextTool);
    if (t && nextTool !== 'camera' && window.innerWidth > 900) {
      hud.toast(`${t.icon} ${t.hint}`);
    }
  }
}

// Start-Werkzeug: Standard = 'camera', nur Onboarding-Schritt 1 startet einmalig 'pet'
{
  const obState = typeof sim.getOnboardingState === 'function' ? sim.getOnboardingState() : sim.onboarding;
  const isStep1Stroke = Boolean(
    sim.storyStarted !== false &&
    obState &&
    obState.active &&
    (obState.currentStep?.id === 'stroke_pet' || obState.stepIndex === 0)
  );
  setActiveTool(isStep1Stroke ? 'pet' : 'camera', { silent: true });
}
hud.setActivePetIndicator(null);
sound.setAtmosphere?.(sim.hour, sim.weather);

if (sim.storyStarted === false) {
  cameraRig.setIntroView?.(true);
  hud.showIntroModal?.();
} else if (window.innerWidth <= 1024) {
  // Auf iPad & iPhone beim Start direkt nah ins Wohnzimmer zu den Tieren statt weit weg!
  if (typeof cameraRig.setPreset === 'function') cameraRig.setPreset('living');
  else cameraRig.focusRoom('living');
  hud.setActiveViewPill('living');
}

sound.onTrackChange?.((trackId, trackMeta) => {
  if (trackId && sim.unlockedTracks.has(trackId)) {
    sim.activeTrackId = trackId;
  }
  if (musicBootSyncDone && sound.musicEnabled && !sound.muted) {
    const fallbackTracks = Array.isArray(MUSIC_TRACKS) ? MUSIC_TRACKS : [];
    const meta = trackMeta || fallbackTracks.find((t) => t.id === trackId) || { id: trackId };
    sim.notifyMusicTrackChanged?.(meta);
  }
  hud.refreshJukeboxIfOpen?.();
});
musicBootSyncDone = true;
hud.updateMusicBadge?.(sim.unseenTrackUnlocks || 0);

// 6. Simulations-Events -> Audio, 3D-Partikel & UI-Feedback
sim.on('musicUnlocked', ({ track, unlockedCount, totalCount } = {}) => {
  if (!track) return;
  sound.setUnlockedTracks?.([...sim.unlockedTracks]);
  const title = track.title || track.name || track.id;
  hud.updateMusicBadge?.(sim.unseenTrackUnlocks);
  hud.refreshJukeboxIfOpen?.();
  const countPill = Number.isFinite(unlockedCount) && Number.isFinite(totalCount)
    ? `💿 Sammlung: ${unlockedCount}/${totalCount}`
    : '';
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🎵 Neue Schallplatte!',
    icon: track.icon || '💿',
    title: `„${title}“ freigeschaltet!`,
    subtitle: track.genre
      ? `${track.genre} · Deine Haus-Jukebox hat eine neue Lieblingsplatte!`
      : 'Eine zauberhafte neue Melodie für deine Haus-Jukebox!',
    rewardPill: countPill,
    whereHint: '📍 Zu finden in: 🎵 Musik-Button (oben) → Haus-Jukebox',
    accent: 'mint',
    primaryLabel: '🎵 Direkt anhören!',
    onPrimary: () => {
      sound.unlock();
      if (sound.muted) {
        sound.toggleMute();
        hud.syncAudioButton?.(!sound.muted);
      }
      if (!sound.musicEnabled) {
        sound.setMusic(true);
      }
      sound.setUnlockedTracks?.([...sim.unlockedTracks]);
      sound.setTrack?.(track.id, { manual: true });
      sim.setMusicSelection?.(track.id, sound.getPlaylistMode?.() || sim.musicMode);
      sim.markMusicUnlocksSeen?.();
      sim.unseenTrackUnlocks = 0;
      hud.updateMusicBadge?.(0);
      hud.refreshJukeboxIfOpen?.();
      const t = cameraRig.currentTarget;
      if (t && Number.isFinite(t.x)) {
        spawnMusicNotes([t.x, (t.y ?? 1.0) + 0.8, t.z], 5);
      }
      hud.toast(`🎶 Jetzt läuft „${title}“!`, 'reward');
    },
    secondaryLabel: '💿 Jukebox öffnen',
    onSecondary: () => hud.openSheet('jukebox'),
    soundKind: 'track'
  });
  if (!revealed) {
    sound.playTrackUnlockFanfare?.();
    hud.toast(`🎶 Neues Stück freigeschaltet: „${title}“ (${unlockedCount}/${totalCount})!`, 'reward');
  }
});
sim.on('petSound', ({ species, mood, kind, purr } = {}) => {
  if (purr || kind === 'purr') {
    sound.playPurr(0.45, { autonomous: true });
    return;
  }
  const resolvedState = kind || mood || 'happy';
  sound.playPetSound(species, resolvedState, { autonomous: true });
});

sim.on('particles', (payload) => {
  if (!payload) return;
  const { kind, count, color } = payload;
  const pos = payload.pos || (typeof payload.x === 'number' ? [payload.x, payload.y ?? 0, payload.z ?? 0] : null);
  if (!pos) return;
  if (kind === 'hearts' || kind === 'heart') effects.spawnHearts(pos, count || 4);
  else if (kind === 'confetti') effects.spawnConfetti?.(pos, count || 14);
  else if (kind === 'sparkles' || kind === 'sparkle') effects.spawnSparkles(pos, count || 6, color || '#ffd966');
  else if (kind === 'dust') effects.spawnDust(pos, count || 4);
  else if (kind === 'coins') effects.spawnCoins(pos, count || 5);
  else if (kind === 'crumbs') effects.spawnCrumbs(pos, count || 5);
  else if (kind === 'zzz') effects.spawnZzz(pos);
  else if (kind === 'note') effects.spawnNote(pos);
  else if (kind === 'leaves') effects.spawnLeaves?.(pos, count || 12);
  else if (kind === 'snow') effects.spawnSnowPuff?.(pos, count || 12);
});

sim.on('seasonChanged', ({ season, auto } = {}) => {
  const activeSeason = season || sim.season || 'spring';
  applySeasonVisuals(activeSeason);
  hud.syncSeasonButton?.();
  if (!suppressNextSeasonToast) {
    const prefix = auto ? '🔄 ' : '';
    hud.toast(`${prefix}${SEASON_TOASTS[activeSeason] || SEASON_TOASTS.spring}`);
  }
  hud.refreshAll();
});

sim.on('roomLightChanged', () => {
  house.setRoomLights?.(sim.roomLights || { loft: true, bedroom: true, atelier: true });
  hud.refreshAll();
});

sim.on('lightningStrike', ({ intensity = 0.9 } = {}) => {
  house.triggerLightningFlash?.(intensity);
  effects.spawnLightningFlash?.(intensity);
  sound.playThunder?.(intensity);
});

sim.on('seasonPropPlayed', () => {
  house.triggerSeasonPropBounce?.();
  sound.playPop();
});

sim.on('coinGain', (payload) => {
  if (!payload || !payload.amount) return;
  const { amount, label } = payload;
  const pos = payload.pos || (typeof payload.x === 'number' ? [payload.x, payload.y ?? 0, payload.z ?? 0] : null);
  sound.playCoin();
  hud.bumpCurrency('coins');
  if (pos) {
    effects.spawnCoins(pos, Math.min(7, Math.max(3, Math.ceil(amount / 6))));
    const sc = projectToScreen(pos[0] ?? pos.x, (pos[1] ?? pos.y ?? 0) + 0.8, pos[2] ?? pos.z);
    if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, label || `+${amount} 🪙`, 'coin');
  }
  hud.refreshAll();
});

sim.on('questComplete', ({ quest }) => {
  sound.playBell();
  hud.toast(`✨ Wunsch erfüllt: ${quest.title}! Tippe oben links zum Abholen.`, 'reward');
  hud.refreshAll();
});

sim.on('momentUnlocked', ({ moment, coins, bells }) => {
  if (!moment) return;
  sound.playBell();
  if (coins > 0) hud.bumpCurrency('coins');
  if (bells > 0) hud.bumpCurrency('bells');
  const rewardStr = bells > 0 ? `+${coins} 🪙 +${bells} 🔔` : `+${coins} 🪙`;
  hud.toast(`🏆 Neuer Wusel-Moment entdeckt: ${moment.icon} ${moment.name}! (${rewardStr})`, 'moment');
  hud.refreshAll();
});

sim.on('houseLevelUp', (payload = {}) => {
  const lvl = Number(payload.level || payload.houseLevel || sim.getHouseProgress?.()?.level || 1);
  const title = payload.title || sim.getHouseProgress?.()?.title || `Stufe ${lvl}`;
  const icon = payload.icon || sim.getHouseProgress?.()?.icon || '🌟';
  hud.syncKnownHouseLevel?.(lvl);
  const unlockInfo = hud.getHouseLevelUnlockSummary?.(lvl) || {
    subtitle: `Dein Puppenhaus ist jetzt „${title}“! Neue Möbel, Accessoires & Abenteuer warten auf dich.`,
    whereHint: '📍 Entdecken in: 🏆 Fortschritt (Stern oben) · 🗺️ Weltkarte · 🛋️ Einrichten',
    primaryLabel: '🏆 Neuheiten ansehen!',
    primarySheet: 'progress'
  };
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🌟 Neue Haus-Stufe!',
    icon,
    title: `Haus-Stufe ${lvl}: ${title}!`,
    subtitle: unlockInfo.subtitle,
    rewardPill: `⭐ Haus-Stufe ${lvl}`,
    whereHint: unlockInfo.whereHint,
    accent: 'gold',
    primaryLabel: unlockInfo.primaryLabel,
    onPrimary: () => hud.openSheet(unlockInfo.primarySheet || 'progress'),
    secondaryLabel: '✨ Weiter spielen',
    soundKind: 'levelUp'
  });
  if (!revealed) {
    if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
    else sound.playBell();
    hud.toast(`🌟 Haus-Stufe ${lvl} erreicht: ${title}!`, 'reward');
  }
  hud.refreshAll();
});

sim.on('levelUp', (payload) => {
  const pet = payload?.pet || sim.getPetById(payload?.petId);
  const level = payload?.level || 2;
  const name = pet?.name || payload?.petName || 'Dein Liebling';
  sound.playBell();
  if (pet) {
    effects.spawnHearts([pet.x, pet.y + 0.7, pet.z], 8);
    effects.spawnSparkles([pet.x, pet.y + 0.6, pet.z], 10, '#ff9eb5');
  }
  hud.toast(`💖 ${name} erreicht Bindungs-Stufe ${level}! (Details & Tricks: 🐾 Tiere → ${name})`, 'reward');
  hud.refreshAll();
});

sim.on('storyStarted', (payload = {}) => {
  handleStoryStarted(payload);
});

sim.on('onboardingStepDone', ({ step, nextStep, completedAll } = {}) => {
  const focusPet = sim.pets[0];
  const confettiPos = focusPet
    ? [focusPet.x, focusPet.y + 0.9, focusPet.z]
    : [-5.5, 1.4, 0];

  if (completedAll) {
    if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
    else sound.playBell();
    effects.spawnConfetti?.(confettiPos, 28);
  } else {
    if (typeof sound.playTrickSuccess === 'function') sound.playTrickSuccess();
    else sound.playBell();
    effects.spawnConfetti?.(confettiPos, 16);
  }

  const rewards = [];
  if ((step?.rewardCoins || 0) > 0) {
    hud.bumpCurrency('coins');
    rewards.push(`+${step.rewardCoins} 🪙`);
  }
  if ((step?.rewardBells || 0) > 0) {
    hud.bumpCurrency('bells');
    rewards.push(`+${step.rewardBells} 🔔`);
  }
  const rewardSuffix = rewards.length ? ` (${rewards.join(' · ')})` : '';
  if (completedAll) {
    hud.toast(`🎉 Kapitel 1 · Einzug abgeschlossen!${rewardSuffix} Dein ganzes Zuhause wartet!`, 'reward');
  } else {
    const title = step?.title || 'Einzugs-Schritt geschafft!';
    hud.toast(`✅ ${step?.icon || '✨'} ${title}${rewardSuffix}`, 'reward');
  }
  hud.renderToolBar();
  hud.refreshAll();
});

sim.on('chapterCompleted', ({ chapter, nextChapter } = {}) => {
  if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
  else sound.playBell();
  const focusPet = sim.pets[0];
  const pos = focusPet ? [focusPet.x, focusPet.y + 1.0, focusPet.z] : [-5.5, 1.5, 0];
  effects.spawnConfetti?.(pos, 32);
  effects.spawnSparkles?.(pos, 16, '#ffe07d');

  const rewards = [];
  if ((chapter?.rewardCoins || 0) > 0) {
    hud.bumpCurrency('coins');
    rewards.push(`+${chapter.rewardCoins} 🪙`);
  }
  if ((chapter?.rewardBells || 0) > 0) {
    hud.bumpCurrency('bells');
    rewards.push(`+${chapter.rewardBells} 🔔`);
  }
  const rewardSuffix = rewards.length ? ` (${rewards.join(' · ')})` : '';
  const nextSuffix = nextChapter?.title ? ` · Weiter geht’s: ${nextChapter.title}` : '';
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🏆 Kapitel abgeschlossen!',
    icon: chapter?.icon || '📖',
    title: chapter?.title || 'Kapitel geschafft!',
    subtitle: nextChapter?.title
      ? `Super gemacht! Weiter geht’s mit: ${nextChapter.icon || '✨'} ${nextChapter.title}`
      : 'Du hast alle Einzugs-Kapitel gemeistert – dein Tierparadies blüht auf!',
    rewardPill: rewards.length ? rewards.join(' · ') : '✨ Kapitel-Meilenstein!',
    whereHint: '📍 Nächste Ziele: 🏆 Fortschritt (Stern oben) & 🗺️ Weltkarte',
    accent: 'gold',
    primaryLabel: '🏆 Fortschritt ansehen',
    onPrimary: () => hud.openSheet('progress'),
    secondaryLabel: '✨ Weiter spielen',
    confettiPos: pos,
    soundKind: 'fanfare'
  });
  if (!revealed) {
    hud.toast(`🏆 ${chapter?.icon || '📖'} ${chapter?.title || 'Kapitel'} abgeschlossen!${rewardSuffix}${nextSuffix}`, 'reward');
  }
  hud.renderToolBar();
  hud.refreshAll();
});

sim.on('roomUnlocked', ({ roomId, room, upgrade } = {}) => {
  syncAllRoomStates();
  house.syncFurniture(sim.furniture);

  if (upgrade === 'treehouse') {
    house.setGardenUpgraded(true);
    cameraRig.focusRoom('garden');
    hud.setActiveViewPill('garden');
    const pos = [14.5, 1.5, 0.5];
    const revealed = hud.showCelebrationReveal?.({
      eyebrow: '🏮 Garten-Ausbau!',
      icon: '🏮',
      title: 'Baumhaus & Teich-Pavillon!',
      subtitle: 'Ein gemütliches Baumhaus und ein schimmernder Teich-Pavillon schmücken jetzt deinen Sonnengarten!',
      whereHint: '📍 Direkt erreichbar über die Raum-Leiste oben (🌿 Garten)!',
      accent: 'gold',
      primaryLabel: '🏡 Garten entdecken!',
      onPrimary: () => {
        hud.closeSheet?.();
        cameraRig.focusRoom('garden');
        hud.setActiveViewPill('garden');
        hud.setActivePetIndicator(null);
        effects.spawnConfetti?.(pos, 26);
        effects.spawnSparkles(pos, 18, '#ffd966');
      },
      confettiPos: pos,
      soundKind: 'fanfare'
    });
    if (!revealed) {
      if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
      else sound.playBell();
      effects.spawnConfetti?.(pos, 26);
      effects.spawnSparkles(pos, 18, '#ffd966');
      hud.toast('🏮 Baumhaus & Teich-Pavillon im Garten freigeschaltet!', 'reward');
    }
  } else {
    const roomMeta = room || ROOMS[roomId] || null;
    if (roomId && ROOMS[roomId]) {
      cameraRig.focusRoom(roomId);
      hud.setActiveViewPill(roomId);
    }
    const center = roomMeta?.center || { x: 0, y: 1.4, z: 0 };
    const pos = [center.x, (center.y ?? 1.2) + 0.35, center.z];
    if (roomId === 'atelier') {
      effects.spawnSoapBubbles?.([center.x, (center.y ?? 9.4) + 0.1, center.z], 12);
    }
    const revealed = hud.showCelebrationReveal?.({
      eyebrow: '🏡 Neues Zimmer!',
      icon: roomMeta?.icon || '🏡',
      title: `${roomMeta?.name || roomId} eröffnet!`,
      subtitle: roomMeta?.description || 'Ein brandneuer Bereich deines Puppenhauses wartet auf dich und deine Tiere!',
      whereHint: '📍 Direkt erreichbar über die Raum-Leiste oben!',
      accent: roomId === 'atelier' ? 'mint' : 'gold',
      primaryLabel: '🏡 Raum entdecken!',
      onPrimary: () => {
        hud.closeSheet?.();
        if (roomId && ROOMS[roomId]) {
          cameraRig.focusRoom(roomId);
          sim.notifyPlayerRoomChange?.(roomId);
          hud.setActiveViewPill(roomId);
          hud.setActivePetIndicator(null);
        }
        effects.spawnConfetti?.(pos, 24);
        effects.spawnSparkles(pos, 18, roomId === 'atelier' ? '#9ee8ff' : '#ffe07d');
        if (roomId === 'atelier') {
          effects.spawnSoapBubbles?.([center.x, (center.y ?? 9.4) + 0.1, center.z], 14);
        }
      },
      confettiPos: pos,
      soundKind: 'fanfare'
    });
    if (!revealed) {
      if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
      else sound.playBell();
      effects.spawnConfetti?.(pos, 28);
      effects.spawnSparkles([center.x, center.y ?? 1.2, center.z], 20, roomId === 'atelier' ? '#9ee8ff' : '#ffe07d');
      const label = roomMeta ? `${roomMeta.icon || '✨'} ${roomMeta.name}` : roomId;
      hud.toast(`🎉 Neues Zimmer freigeschaltet: ${label}!`, 'reward');
    }
  }
  hud.renderToolBar();
  hud.refreshAll();
});

sim.on('petSneeze', ({ pet, x, y, z } = {}) => {
  const px = typeof x === 'number' ? x : (pet?.x ?? 0);
  const py = typeof y === 'number' ? y : (pet?.y ?? 0);
  const pz = typeof z === 'number' ? z : (pet?.z ?? 0);
  effects.spawnSneezePuff?.({ x: px, y: py + 0.5, z: pz });
  if (pet?.species) {
    sound.playPetSound(pet.species, 'sad');
  }
  hud.refreshLiveStatus?.();
});

sim.on('litterStink', ({ x, y, z } = {}) => {
  const lx = typeof x === 'number' ? x : 5.1;
  const ly = typeof y === 'number' ? y : 0;
  const lz = typeof z === 'number' ? z : -2.0;
  effects.spawnStinkPuff?.({ x: lx, y: ly + 0.45, z: lz });
  hud.refreshLiveStatus?.();
});

sim.on('petAdopted', ({ pet }) => {
  syncPetMeshes();
  // Modal schließen & Kamera sofort zum brandneuen Mitbewohner schwenken, damit man den Einzug live sieht!
  hud.closeSheet?.();
  if (pet && ROOMS[pet.room]) {
    cameraRig.focusPet(pet.id, pet);
    hud.setActiveViewPill(pet.room);
    hud.setActivePetIndicator(pet);
  }
  const roomName = ROOMS[pet.room]?.name || 'deinem Haus';
  const spMeta = SPECIES[pet.species] || { icon: '🐾', label: 'Dein neuer Freund' };
  const petPos = [pet.x, pet.y + 0.85, pet.z];
  effects.spawnHearts([pet.x, pet.y + 0.7, pet.z], 10);
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🐾 Neuer Mitbewohner!',
    icon: spMeta.icon || '🐾',
    petForAvatar: pet,
    petSpecies: pet.species,
    title: `Willkommen, ${pet.name}!`,
    subtitle: `${spMeta.label} ist gerade in ${roomName} eingezogen und freut sich riesig auf dich!`,
    whereHint: `📍 Zu finden in: 🐾 Tiere & im Zimmer ${roomName}`,
    accent: 'rose',
    primaryLabel: '💛 Hallo sagen!',
    onPrimary: () => {
      cameraRig.focusPet(pet.id, pet);
      sim.notifyPlayerFocus?.(pet.id, cameraRig.camera.position);
      hud.setActiveViewPill(pet.room);
      hud.setActivePetIndicator(pet);
      sound.playPetSound?.(pet.species, 'happy');
      effects.spawnHearts([pet.x, pet.y + 0.78, pet.z], 8);
      effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 12, '#ff9ec8');
    },
    confettiPos: petPos,
    soundKind: 'adopt'
  });
  if (!revealed) {
    sound.playBell();
    sound.playPetSound(pet.species, 'happy');
    effects.spawnSparkles([pet.x, pet.y + 0.7, pet.z], 14, '#ffd966');
    effects.spawnConfetti?.(petPos, 26);
    hud.toast(`🐾 Willkommen zu Hause, ${pet.name}! Schau mal in ${roomName}!`, 'reward');
  }
  hud.refreshAll();
});

sim.on('furnitureChanged', (ev) => {
  house.syncFurniture(sim.furniture);
  syncPetMeshes();
  const furn = ev?.furniture;
  if ((ev?.action === 'add' || ev?.action === 'move') && furn?.room && ROOMS[furn.room]) {
    const activeMode = cameraRig.getMode?.();
    const activeRoom = cameraRig.getActiveRoom?.();
    if (activeMode !== 'overview' && activeRoom !== furn.room) {
      cameraRig.focusRoom(furn.room);
      hud.setActiveViewPill(furn.room);
      hud.setActivePetIndicator(null);
    }
    const fy = (ROOMS[furn.room]?.floorY ?? 0) + 0.55;
    effects.spawnSparkles?.([furn.x, fy, furn.z], 14, '#ffe07d');
  }
  hud.refreshAll();
});

// Wenn ein Tier von sich aus allein mit dem 3D-Ball spielen oder ihn anstupsen will!
sim.on('kickBall', (ev) => {
  if (!ev) return;
  if (typeof ev.dirX === 'number' && typeof ev.dirZ === 'number') {
    effects.nudgeBall?.(ev.dirX, ev.dirZ, ev.force ?? 3.2);
    sound.playBounce();
    return;
  }
  if (typeof ev.dx === 'number' && typeof ev.dz === 'number') {
    effects.nudgeBall?.(ev.dx, ev.dz, ev.force ?? 3.2);
    sound.playBounce();
    return;
  }
  const { from, to } = ev;
  if (!from || !to) return;
  const fromV = new THREE.Vector3(from[0], from[1], from[2]);
  const toV = new THREE.Vector3(to[0], to[1], to[2]);
  if (ev.nudge && effects.ball?.active && effects.nudgeBall) {
    effects.nudgeBall(toV.x - fromV.x, toV.z - fromV.z, ev.force ?? 3.4);
  } else {
    effects.throwBall(fromV, toV);
  }
  sound.playBounce();
});

// Apportier-Events (Hund nimmt Ball auf & bringt ihn zurück) & Katzen-Grenzen
sim.on('ballPickedUp', () => {
  effects.pickupBall?.();
  sound.playPop();
});

sim.on('ballDropped', (ev = {}) => {
  const x = ev.x ?? 0;
  const y = ev.y ?? 0;
  const z = ev.z ?? 0;
  effects.dropBallAt?.({ x, y, z });
  sound.playBounce();
  effects.spawnSparkles([x, y + 0.35, z], 10, '#ffd966');
  hud.toast(`🎾 ${ev.petName || 'Dein Hund'} hat den Ball apportiert! (+${ev.coins || 12} 🪙)`, 'reward');
  hud.refreshAll();
});

sim.on('petOverstimulated', (ev = {}) => {
  hud.toast(`😼 ${ev.name || ev.petName || 'Die Katze'} hat gerade genug gekrault – lieber kurz in Ruhe lassen!`);
});

// Nachbarschafts-Events („Schnurr-Allee“: Dorfpost, Zaun-Komplimente & Fahrrad-Klingel)
const onMailArrived = (payload) => {
  if (typeof sound.playMailDing === 'function') sound.playMailDing();
  else sound.playCoin(2);
  const msg = payload?.notice || 'Opa Emil hat Post in deinen Briefkasten gelegt!';
  const locSuffix = /briefkasten|zaun/i.test(msg) ? '' : ' (📍 Briefkasten am Gartenzaun)';
  hud.toast(`📮 ${msg}${locSuffix}`, 'reward');
  hud.refreshAll();
};
sim.on('mailArrived', onMailArrived);
sim.on('mailDelivered', onMailArrived);

sim.on('fenceCompliment', ({ visitorName, petName, coins, text } = {}) => {
  sound.playCoin(1);
  if (coins > 0) hud.bumpCurrency('coins');
  const body = text || `${visitorName || 'Ein Nachbar'} bewundert ${petName || 'deinen Liebling'} am Zaun!`;
  const coinStr = coins > 0 ? ` (+${coins} 🪙)` : '';
  hud.toast(`💕 ${body}${coinStr}`, 'reward');
  hud.refreshAll();
});

sim.on('bikeBell', () => {
  sound.playBikeBell?.();
});

// Dachboden-Spielzeuge: Feder-Spielbogen & Spieluhr (inkl. Schutz vor Doppel-SFX bei direktem Klick)
let lastMobileFxMs = 0;
let lastMusicBoxFxMs = 0;
let inVetVisitAction = false;
let lastVetVisitFxMs = 0;
let inMachineUpgradeAction = false;
let lastMachineSoundMs = 0;
let inTrickAction = false;
let inTalentShowAction = false;
let lastParcelVisible = null;
let lastGoldenButterfliesActive = null;

function syncHouseEventVisuals(force = false) {
  const ev = sim.activeHouseEvent;
  const isAlive = Boolean(ev && (typeof ev.expiresAt !== 'number' || ev.expiresAt > sim.time));
  const parcelVisible = Boolean(isAlive && ev.id === 'mysteryParcel' && !ev.claimed);
  if (force || parcelVisible !== lastParcelVisible) {
    lastParcelVisible = parcelVisible;
    house.setMysteryParcelVisible?.(parcelVisible);
  }
  const butterfliesActive = Boolean(isAlive && ev.id === 'goldenButterflies');
  if (force || butterfliesActive !== lastGoldenButterfliesActive) {
    lastGoldenButterfliesActive = butterfliesActive;
    effects.setGoldenButterfliesActive?.(butterfliesActive);
  }
}

function getMysteryParcelWorldPos() {
  const p = house.mysteryParcelGroup?.position || null;
  const x = Number.isFinite(p?.x) ? p.x : 4.6;
  const y = Number.isFinite(p?.y) ? Math.max(0.45, p.y + 0.4) : 0.45;
  const z = Number.isFinite(p?.z) ? p.z : 4.8;
  return { x, y, z };
}

function focusMailboxPoint(dist = 9.0) {
  const mp = sim.neighborhood?.getState?.()?.mailbox?.pos;
  const mx = Number.isFinite(mp?.x) ? mp.x : 6.15;
  const my = Number.isFinite(mp?.y) && mp.y > 0.2 ? mp.y : 1.0;
  const mz = Number.isFinite(mp?.z) ? mp.z : 5.7;
  cameraRig.focusWorldPoint(mx, my, mz, { dist });
  effects.spawnSparkles([mx, my + 0.25, mz], 10, '#ffe07d');
  hud.setActiveViewPill('overview');
  hud.setActivePetIndicator(null);
}

function focusCloseUpIfOverview(x, y, z, { dist = 9.2, roomId = null } = {}) {
  if (cameraRig.getMode?.() !== 'overview') return;
  cameraRig.focusWorldPoint(x, y, z, { dist, roomId });
  if (roomId && ROOMS[roomId]) {
    sim.notifyPlayerRoomChange?.(roomId);
    hud.setActiveViewPill(roomId);
  }
  hud.setActivePetIndicator(null);
}

function focusHouseEvent(eventIdOverride = null) {
  const ev = sim.activeHouseEvent;
  const evId = eventIdOverride || ev?.id || null;
  if (!evId) return false;
  if (evId === 'mysteryParcel') {
    const pp = getMysteryParcelWorldPos();
    cameraRig.focusWorldPoint(pp.x, pp.y, pp.z, { dist: 9.5 });
    effects.spawnSparkles([pp.x, pp.y + 0.25, pp.z], 14, '#ffe07d');
    hud.setActiveViewPill('overview');
    hud.setActivePetIndicator(null);
    return true;
  }
  if (evId === 'goldenButterflies') {
    const gardenUnlocked = Boolean(sim.unlockedRooms?.has('garden'));
    cameraRig.focusWorldPoint(13.2, 1.1, -0.4, {
      dist: 12.0,
      roomId: gardenUnlocked ? 'garden' : null
    });
    sim.notifyPlayerRoomChange?.('garden');
    hud.setActiveViewPill(gardenUnlocked ? 'garden' : 'overview');
    hud.setActivePetIndicator(null);
    return true;
  }
  if (evId === 'fenceFestival') {
    cameraRig.focusWorldPoint(11.5, 0.9, 4.6, { dist: 11.5 });
    effects.spawnSparkles([11.5, 1.2, 4.6], 10, '#ffd966');
    hud.setActiveViewPill('overview');
    hud.setActivePetIndicator(null);
    return true;
  }
  if (evId === 'shootingStars') {
    cameraRig.setPreset('house');
    hud.setActiveViewPill('overview');
    hud.setActivePetIndicator(null);
    return true;
  }
  return false;
}

function handleClaimHouseEvent(eventIdOverride = null) {
  sound.unlock();
  const ev = sim.activeHouseEvent;
  const evId = eventIdOverride || ev?.id || null;
  focusHouseEvent(evId);
  const res = sim.claimActiveHouseEvent?.();
  if (res?.ok) {
    const finalId = res.eventId || evId;
    const meta = HOUSE_EVENTS[finalId] || {};
    let confettiPos = [6.2, 1.3, 4.8];
    let soundKind = 'fanfare';
    let accent = 'gold';
    let eyebrow = '🎉 Haus-Überraschung!';
    let icon = meta.icon || '🎁';
    let title = meta.title || 'Überraschung erhalten!';
    let subtitle = res.message || meta.desc || 'Ein funkelnder Bonus für dein gemütliches Puppenhaus!';

    if (finalId === 'shootingStars') {
      effects.spawnShootingStar?.();
      confettiPos = [0, 3.0, 0];
      soundKind = 'wish';
      accent = 'mint';
      eyebrow = '🌠 Sternschnuppen-Wunsch!';
      icon = '🌠';
      title = 'Dein Wunsch wird wahr!';
      subtitle = res.message || 'Eine glitzernde Sternschnuppe hat dir ein Geschenk gebracht!';
    } else if (finalId === 'mysteryParcel') {
      const pp = getMysteryParcelWorldPos();
      house.setMysteryParcelVisible?.(false);
      confettiPos = [pp.x, pp.y + 0.55, pp.z];
      eyebrow = '🎁 Überraschungs-Paket!';
      icon = '🎁';
      title = 'Paket ausgepackt!';
      subtitle = res.message || 'Was für eine tolle Überraschung vor deiner Haustür!';
    } else if (finalId === 'goldenButterflies') {
      confettiPos = [13.2, 1.35, -0.4];
      eyebrow = '🦋 Garten-Zauber!';
      icon = meta.icon || '🦋';
      title = meta.title || 'Goldene Schmetterlinge!';
    } else if (finalId === 'fenceFestival') {
      confettiPos = [11.5, 1.35, 4.6];
    }

    const rewards = [];
    if (res.coins > 0) {
      hud.bumpCurrency('coins');
      rewards.push(`+${res.coins} 🪙`);
    }
    if (res.bells > 0) {
      hud.bumpCurrency('bells');
      rewards.push(`+${res.bells} 🔔`);
    }
    const rewardPill = rewards.length ? rewards.join(' · ') : '✨ Überraschungs-Bonus!';

    const revealed = hud.showCelebrationReveal?.({
      eyebrow,
      icon,
      title,
      subtitle,
      rewardPill,
      whereHint: '📍 Direkt auf dein Konto gutgeschrieben (Leiste oben)',
      accent,
      primaryLabel: '✨ Juhu!',
      confettiPos,
      soundKind
    });
    if (!revealed) {
      if (finalId === 'shootingStars') {
        if (typeof sound.playShootingStarWish === 'function') sound.playShootingStarWish();
        else sound.playBell();
        effects.spawnSparkles([0, 3.2, 0], 18, '#ffe985');
      } else {
        if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
        else sound.playBell();
        effects.spawnConfetti?.(confettiPos, 24);
      }
      const rewardSuffix = rewards.length ? ` (${rewards.join(' · ')})` : '';
      const baseMsg = res.message || (meta.title ? `${meta.icon} ${meta.title}` : '🎉 Event-Bonus eingesammelt!');
      hud.toast(`${baseMsg}${baseMsg.includes('🪙') || baseMsg.includes('🔔') ? '' : rewardSuffix}`, 'reward');
    }
    syncHouseEventVisuals(true);
    hud.refreshHouseEventBanner?.();
    hud.refreshAll();
    return true;
  }
  if (res?.message) {
    sound.playPop();
    hud.toast(res.message);
  }
  syncHouseEventVisuals(true);
  hud.refreshHouseEventBanner?.();
  return false;
}

syncHouseEventVisuals(true);

sim.on('trickPerformed', ({ pet, trick } = {}) => {
  if (inTrickAction || !pet) return;
  if (typeof sound.playTrickSuccess === 'function') sound.playTrickSuccess();
  else sound.playPop();
  effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 10, '#ffe07d');
  if (trick?.name) {
    hud.showTicker(trick.icon || '🎓', `${pet.name} zeigt „${trick.name}“!`);
  }
});

sim.on('talentShowResult', (ev = {}) => {
  if (inTalentShowAction) return;
  if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
  else sound.playBell();
  const pet = ev.pet || sim.getPetById(ev.petId);
  if (pet) effects.spawnConfetti?.([pet.x, pet.y + 1.0, pet.z], 26);
  if (ev.coins > 0) hud.bumpCurrency('coins');
  if (ev.bells > 0) hud.bumpCurrency('bells');
  hud.refreshAll();
});

sim.on('neighborhoodShopGoodie', (ev = {}) => {
  const gx = ev.x ?? 4.5;
  const gz = ev.z ?? 5.6;
  const rewards = [];
  if (ev.rewardCoins > 0) {
    hud.bumpCurrency('coins');
    rewards.push(`+${ev.rewardCoins} 🪙`);
  }
  if (ev.rewardBells > 0) {
    hud.bumpCurrency('bells');
    rewards.push(`+${ev.rewardBells} 🔔`);
  }
  let treatTargetRoom = null;
  if (ev.treatsToSpawn > 0) {
    rewards.push(`+${ev.treatsToSpawn} 🍪 Leckerlis`);
    treatTargetRoom = sim.unlockedRooms?.has('garden') ? 'garden' : 'living';
    const rc = ROOMS[treatTargetRoom]?.center || { x: -5.5, z: 0.4 };
    const fy = ROOMS[treatTargetRoom]?.floorY ?? 0;
    for (let i = 0; i < Math.min(3, ev.treatsToSpawn); i++) {
      const tx = rc.x + (i - 1) * 0.75;
      const tz = rc.z + 0.55;
      const spawned = sim.spawnTreatAt?.(tx, fy, tz, treatTargetRoom);
      if (spawned && spawned.ok !== false) {
        const dest = new THREE.Vector3(spawned.x ?? tx, spawned.y ?? fy, spawned.z ?? tz);
        const from = new THREE.Vector3(gx, fy + 1.9, gz);
        effects.throwTreat?.(from, dest);
      }
    }
  }
  effects.spawnSparkles([gx, 1.15, gz], 16, ev.accent || '#ffe07d');
  effects.spawnConfetti?.([gx, 1.35, gz], 22);

  const accentTheme =
    ev.shopId === 'florist' ? 'rose' : ev.shopId === 'iceCream' ? 'mint' : 'gold';
  const treatRoomMeta = treatTargetRoom ? ROOMS[treatTargetRoom] : null;
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🎁 Nachbarschafts-Überraschung!',
    icon: ev.icon || '🎁',
    title: ev.title || 'Kleine Überraschung!',
    subtitle: ev.subtitle || `${ev.senderName || 'Ein Nachbar'} hat dir etwas vorbeigebracht!`,
    rewardPill: rewards.length ? rewards.join(' · ') : '💛 Freude für alle Tiere!',
    whereHint: treatRoomMeta
      ? `📍 Leckerlis gelandet in: ${treatRoomMeta.icon || '🏡'} ${treatRoomMeta.name}`
      : '📍 Direkt auf dein Konto gutgeschrieben (Leiste oben)',
    accent: accentTheme,
    primaryLabel: treatRoomMeta ? `👀 Leckerlis in ${treatRoomMeta.name} ansehen!` : '✨ Juhu!',
    onPrimary: treatRoomMeta
      ? () => {
          hud.closeSheet?.();
          cameraRig.focusRoom(treatTargetRoom);
          sim.notifyPlayerRoomChange?.(treatTargetRoom);
          hud.setActiveViewPill(treatTargetRoom);
          hud.setActivePetIndicator(null);
          const rc = treatRoomMeta.center || { x: -5.5, z: 0.4 };
          effects.spawnSparkles([rc.x, (treatRoomMeta.floorY ?? 0) + 0.65, rc.z + 0.4], 14, '#ffe07d');
        }
      : null,
    secondaryLabel: treatRoomMeta ? '✨ Klasse!' : null,
    confettiPos: [gx, 1.4, gz],
    soundKind: 'fanfare'
  });
  if (!revealed) {
    if (typeof sound.playTalentShowFanfare === 'function') sound.playTalentShowFanfare();
    else sound.playBell();
    hud.toast(`${ev.icon || '🎁'} ${ev.title || 'Überraschung!'} (${rewards.join(' · ')})`, 'reward');
  }
  hud.refreshAll();
});

function playTownSound(kind, x = null, y = null, z = null) {
  const hasPos = typeof x === 'number' && Number.isFinite(x) && typeof z === 'number' && Number.isFinite(z);
  const py = typeof y === 'number' && Number.isFinite(y) ? y : 0;

  if (kind === 'birdChirp' || kind === 'roofBird') {
    if (typeof sound.playPetSound === 'function') sound.playPetSound('bird', 'happy');
    else sound.playBell?.();
    if (hasPos) {
      const sc = projectToScreen(x, py + 0.85, z);
      if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, '🐦 Tschilp!', 'heart');
    }
  } else if (kind === 'catMeow' || kind === 'strayCat') {
    if (typeof sound.playPetSound === 'function') sound.playPetSound('cat', 'happy');
    else sound.playPop?.();
    if (hasPos) {
      const sc = projectToScreen(x, py + 0.95, z);
      if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, '🐈 Miau!', 'heart');
    }
  } else if (kind === 'dogBark' || kind === 'walkerDog') {
    if (typeof sound.playPetSound === 'function') {
      sound.playPetSound('dog', 'excited');
      setTimeout(() => {
        sound.playPetSound('dog', 'playful');
      }, 220);
    } else {
      sound.playPop?.();
    }
    if (hasPos) {
      const sc = projectToScreen(x, py + 1.15, z);
      if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, '🐕 Wau-Wau!', 'heart');
    }
  }
}

sim.on('townAmbienceSound', ({ kind, x, y, z } = {}) => {
  playTownSound(kind, x, y, z);
});

sim.on('townAnimalSound', ({ kind, x, y, z } = {}) => {
  playTownSound(kind, x, y, z);
});

sim.on('treatEaten', ({ x, y, z } = {}) => {
  const activeToysNow = effects.getActiveToys?.();
  if (activeToysNow?.treats?.length) {
    let best = null;
    let bestD = 1.35;
    for (const t of activeToysNow.treats) {
      const d = Math.hypot((t.x ?? 0) - (x ?? 0), (t.z ?? 0) - (z ?? 0));
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    if (best) {
      effects.consumeTreat(best.id);
    }
  }
  sound.playCrunch?.();
});

sim.on('relationshipLevelUp', (ev = {}) => {
  if (typeof sound.playStickerChime === 'function') sound.playStickerChime();
  else sound.playBell();
  const petA = ev.petA || sim.getPetById(ev.petId || ev.petAId);
  const petB = ev.petB || sim.getPetById(ev.otherPetId || ev.petBId);
  if (petA) effects.spawnHearts([petA.x, petA.y + 0.8, petA.z], 6);
  if (petB) effects.spawnHearts([petB.x, petB.y + 0.8, petB.z], 6);
  const nameA = petA?.name || ev.petAName || 'Zwei Tiere';
  const nameB = petB?.name || ev.petBName || '';
  const tierIcon = ev.tier?.icon || '💕';
  const tierLabel = ev.tier?.label || 'Beste Freunde';
  const pairText = nameB ? `${nameA} & ${nameB}` : nameA;
  hud.toast(`${tierIcon} Freundschaft gewachsen: ${pairText} sind jetzt „${tierLabel}“! (📍 🐾 Tiere)`, 'reward');
  hud.refreshAll();
});

sim.on('stickerUnlocked', ({ sticker, unlockedCount, totalCount } = {}) => {
  if (!sticker) return;
  hud.markStickerUnlocked?.(1);
  if (sticker.rewardCoins > 0) hud.bumpCurrency('coins');
  if (sticker.rewardBells > 0) hud.bumpCurrency('bells');
  const rewardParts = [];
  if (sticker.rewardCoins > 0) rewardParts.push(`+${sticker.rewardCoins} 🪙`);
  if (sticker.rewardBells > 0) rewardParts.push(`+${sticker.rewardBells} 🔔`);
  if (Number.isFinite(unlockedCount) && Number.isFinite(totalCount)) {
    rewardParts.push(`🏅 ${unlockedCount}/${totalCount}`);
  }
  const rewardPill = rewardParts.join(' · ');
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🏅 Neuer Sticker!',
    icon: sticker.icon || '🏅',
    title: `${sticker.title || 'Entdecker-Sticker'} entdeckt!`,
    subtitle: sticker.desc || sticker.hint || 'Ein glänzender neuer Sticker für dein Sammel-Album!',
    rewardPill,
    whereHint: '📍 Zu finden in: 📖 Buch → 🏅 Sticker',
    accent: 'gold',
    primaryLabel: '🏅 Im Album ansehen',
    onPrimary: () => {
      hud.openSheet('album', 'stickers');
    },
    secondaryLabel: '✨ Klasse!',
    soundKind: 'sticker'
  });
  if (!revealed) {
    if (typeof sound.playStickerChime === 'function') sound.playStickerChime();
    else sound.playBell();
    const rewardStr = rewardPill ? ` (${rewardPill})` : '';
    hud.toast(`🏅 Sticker entdeckt: ${sticker.icon || '✨'} ${sticker.title}${rewardStr}`, 'moment');
  }
  hud.refreshAll();
});

sim.on('houseEventStarted', (ev = {}) => {
  syncHouseEventVisuals(true);
  sound.playBell?.();
  const evId = ev.id || ev.eventId || sim.activeHouseEvent?.id;
  const meta = HOUSE_EVENTS[evId] || {};
  const icon = meta.icon || ev.icon || '🎉';
  const title = meta.title || ev.title || 'Neues Überraschungs-Event!';
  hud.toast(`${icon} ${title}`, 'reward');
  if (evId === 'shootingStars') {
    effects.spawnShootingStar?.();
  }
  hud.refreshHouseEventBanner?.();
});

sim.on('houseEventClaimed', () => {
  syncHouseEventVisuals(true);
  hud.refreshHouseEventBanner?.();
  hud.refreshAll();
});

sim.on('houseEventEnded', () => {
  syncHouseEventVisuals(true);
  hud.refreshHouseEventBanner?.();
});

function triggerVetVisitFeedback(pet, payload = {}) {
  const now = performance.now();
  if (now - lastVetVisitFxMs < 180) return;
  lastVetVisitFxMs = now;
  if (typeof sound.playMusicBoxChime === 'function') sound.playMusicBoxChime();
  else sound.playPop();
  if (pet) {
    effects.spawnHearts([pet.x, pet.y + 0.72, pet.z], 7);
    effects.spawnSparkles([pet.x, pet.y + 0.65, pet.z], 12, '#8ee8c2');
    const sc = projectToScreen(pet.x, pet.y + 0.95, pet.z);
    if (sc.visible) {
      const popLabel = payload.healedCondition ? '🩺 Alles wieder gut!' : '🩺 Fit & munter!';
      hud.spawnFloatingText(sc.x, sc.y, popLabel, 'info');
    }
  }
  const msg = payload.message || `${pet?.name || 'Dein Liebling'} wurde liebevoll versorgt!`;
  const toastText = /^Dr\.\s*Sonnenschein/i.test(msg) ? `🩺 ${msg}` : `🩺 Dr. Sonnenschein: ${msg}`;
  hud.toast(toastText, 'reward');
  hud.bumpCurrency('coins');
  hud.refreshAll();
}

sim.on('vetVisit', (ev = {}) => {
  if (inVetVisitAction) return;
  const pet = ev.pet || sim.getPetById(ev.petId);
  triggerVetVisitFeedback(pet, ev);
});

function spawnMusicNotes(pos, count = 1) {
  if (typeof effects.spawnNotes === 'function') {
    effects.spawnNotes(pos, count);
    return;
  }
  if (typeof effects.spawnNote !== 'function') return;
  for (let i = 0; i < count; i++) {
    effects.spawnNote([
      pos[0] + (Math.random() - 0.5) * 0.34,
      pos[1] + i * 0.08,
      pos[2] + (Math.random() - 0.5) * 0.3
    ]);
  }
}

sim.on('loftMobileSwung', (ev) => {
  if (performance.now() - lastMobileFxMs < 120) return;
  lastMobileFxMs = performance.now();
  house.triggerLoftMobileSwing?.(ev?.impulse ?? 1.0);
  sound.playMobileJingle?.();
  effects.spawnSparkles([-5.25, 5.0, 0.55], 5, '#ffd978');
});

sim.on('loftMusicBoxChanged', (ev) => {
  const on = Boolean(ev?.active);
  house.setMusicBoxActive?.(on);
  if (on && performance.now() - lastMusicBoxFxMs >= 120) {
    lastMusicBoxFxMs = performance.now();
    sound.playMusicBoxChime?.();
    spawnMusicNotes([0.75, 4.95, -1.75], 4);
  }
});

sim.on('machineUpgraded', ({ machineId } = {}) => {
  syncMachinesIfNeeded(true);
  if (!inMachineUpgradeAction && machineId) {
    house.pulseMachine?.(machineId);
  }
  hud.refreshLiveStatus?.();
});

sim.on('machineAction', ({ machineId, room, x, y, z, cleanedMess } = {}) => {
  if (machineId) {
    house.pulseMachine?.(machineId);
  }
  const def = SMART_MACHINES.find((m) => m.id === machineId);
  const resolvedRoom = room || def?.room || 'living';
  const floorY = ROOMS[resolvedRoom]?.floorY ?? 0;
  const sx = typeof x === 'number' ? x : (def?.x ?? 0);
  const sy = (typeof y === 'number' ? y : floorY + 0.45) + 0.2;
  const sz = typeof z === 'number' ? z : (def?.z ?? 0);
  effects.spawnSparkles?.({ x: sx, y: sy, z: sz }, cleanedMess ? 8 : 5, cleanedMess ? '#9ef0c8' : '#ffe28a');

  const now = performance.now();
  if (now - lastMachineSoundMs >= 350) {
    if (machineId === 'autoFeeder') {
      lastMachineSoundMs = now;
      sound.playCrunch();
    } else if (machineId === 'autoBallLauncher') {
      lastMachineSoundMs = now;
      sound.playBounce();
    }
  }
});

sim.on('petAccessoryChanged', ({ petId, accessoryId } = {}) => {
  const pet = sim.getPetById(petId);
  const mesh = petMeshes.get(petId);
  if (mesh) {
    applyPetVisualAccessory(mesh, accessoryId ?? pet?.accessory ?? null);
  }
  if (pet) {
    effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 12, '#ffe07d');
  }
  if (typeof sound.playBell === 'function') sound.playBell();
  else sound.playPop();
  hud.refreshAll();
});

sim.on('roomStyleChanged', ({ roomId, styleId, style } = {}) => {
  const styleDef = style || getRoomStylesList().find((s) => s.id === styleId) || null;
  if (roomId && styleDef) {
    house.applyRoomStyle?.(roomId, styleDef);
  }
  const roomMeta = ROOMS[roomId];
  if (roomMeta?.center) {
    effects.spawnSparkles([roomMeta.center.x, (roomMeta.floorY ?? 0) + 0.9, roomMeta.center.z], 16, styleDef?.accentHex || '#ffe07d');
  }
  if (typeof sound.playBell === 'function') sound.playBell();
  else sound.playPop();
  hud.refreshAll();
});

function handleHideAndSeekFound(ev = {}) {
  const now = performance.now();
  if (now - lastHideSeekFoundAt < 600) return;
  lastHideSeekFoundAt = now;
  const pet = ev.pet || (ev.petId ? sim.getPetById(ev.petId) : null);
  const coins = Number(ev.coins || 0);
  const bells = Number(ev.bells || 0);
  const rewardParts = [];
  if (coins > 0) {
    hud.bumpCurrency?.('coins');
    rewardParts.push(`+${coins} 🪙`);
  }
  if (bells > 0) {
    hud.bumpCurrency?.('bells');
    rewardParts.push(`+${bells} 🔔`);
  }
  const confettiPos = pet ? [pet.x, (pet.y ?? 0) + 0.85, pet.z] : null;
  if (confettiPos) {
    effects.spawnConfetti?.(confettiPos, 24);
    effects.spawnHearts?.(confettiPos, 6);
  }
  const petName = pet?.name || ev.petName || 'deinen Liebling';
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🙈 Versteckspiel gewonnen!',
    icon: '🎉',
    petForAvatar: pet || null,
    title: '🎉 Gefunden!',
    subtitle: ev.message || `Du hast ${petName} im Versteck aufgespürt – was für ein Spaß!`,
    rewardPill: rewardParts.join(' · '),
    accent: 'mint',
    primaryLabel: '🥳 Juhu!',
    confettiPos,
    soundKind: 'fanfare'
  });
  if (!revealed) {
    if (typeof sound.playTrackUnlockFanfare === 'function') sound.playTrackUnlockFanfare();
    else sound.playBell();
    hud.toast(`🎉 Gefunden! ${ev.message || `${petName} freut sich riesig!`}`, 'reward');
  }
  hud.renderHideAndSeekChip?.();
  hud.refreshAll();
}

sim.on('hideAndSeekStarted', (ev = {}) => {
  const hide = ev.hideAndSeek || ev.hide || sim.activeHideAndSeek;
  hideSeekSparkleTimer = 1.4;
  hud.renderHideAndSeekChip?.();
  if (hide) {
    sound.playPop();
    hud.toast(`🙈 Kuckuck! ${hide.hint || `${hide.petName || 'Ein Tier'} hat sich versteckt!`}`);
  }
  hud.refreshAll();
});

sim.on('hideAndSeekFound', (ev = {}) => {
  handleHideAndSeekFound(ev);
});

sim.on('photoCommissionCompleted', (ev = {}) => {
  const comm = ev.commission || ev;
  const coins = Number(ev.coins ?? comm?.rewardCoins ?? 0);
  const bells = Number(ev.bells ?? comm?.rewardBells ?? 0);
  const rewardParts = [];
  if (coins > 0) {
    hud.bumpCurrency?.('coins');
    rewardParts.push(`+${coins} 🪙`);
  }
  if (bells > 0) {
    hud.bumpCurrency?.('bells');
    rewardParts.push(`+${bells} 🔔`);
  }
  const fromName = comm?.from || 'der Nachbarschaft';
  const titleText = comm?.title ? `„${comm.title}“` : 'Dein Schnappschuss';
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: `📸 Auftrag von ${fromName}`,
    icon: comm?.icon || '📸',
    title: '📸 Foto-Auftrag erfüllt!',
    subtitle: ev.message || `${titleText} – die ganze Schnurr-Allee ist begeistert!`,
    rewardPill: rewardParts.join(' · '),
    whereHint: '📍 Gespeichert in: 📖 Buch → 📷 Galerie',
    accent: 'gold',
    primaryLabel: '✨ Wunderbar!',
    secondaryLabel: '📸 Galerie öffnen',
    onSecondary: () => hud.openSheet('album', 'photos'),
    soundKind: 'fanfare'
  });
  if (!revealed) {
    sound.playBell();
    hud.toast(`📸 Foto-Auftrag erfüllt! ${rewardParts.join(' · ')}`, 'reward');
  }
  hud.refreshAll();
});

sim.on('houseLevelGift', (ev = {}) => {
  const coins = Number(ev.coins || 0);
  const bells = Number(ev.bells || 0);
  const level = ev.level || null;
  const accCatalog = getPetAccessoriesList();
  const rawAcc = ev.bonusAccessory || ev.accessory || null;
  const accId = typeof rawAcc === 'string' ? rawAcc : (rawAcc?.id || ev.accessoryId || null);
  const accObj = (rawAcc && typeof rawAcc === 'object' ? rawAcc : null)
    || (accId ? accCatalog.find((a) => a.id === accId) : null)
    || (accId ? { id: accId, name: accId, icon: '👑' } : null);

  const rewardParts = [];
  if (coins > 0) {
    hud.bumpCurrency?.('coins');
    rewardParts.push(`+${coins} 🪙`);
  }
  if (bells > 0) {
    hud.bumpCurrency?.('bells');
    rewardParts.push(`+${bells} 🔔`);
  }
  if (accObj) {
    rewardParts.push(`${accObj.icon || '👑'} ${accObj.name}`);
  }

  const targetPet = (hud.selectedPetId && sim.getPetById(hud.selectedPetId)) || sim.pets[0] || null;
  const canEquipNow = Boolean(accObj?.id && targetPet && typeof sim.equipAccessory === 'function');
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: level ? `🎁 Geschenk für Haus-Stufe ${level}!` : '🎁 Haus-Stufen-Geschenk!',
    icon: accObj?.icon || '🎁',
    title: ev.title || (level ? `Stufe ${level}-Geschenk!` : 'Überraschungs-Geschenk!'),
    subtitle: ev.message || (accObj
      ? `Als Dankeschön wartet ${accObj.icon || '👑'} ${accObj.name} auf deine Lieblinge!`
      : 'Deine Tiere feiern euer wunderschönes Zuhause!'),
    rewardPill: rewardParts.join(' · '),
    whereHint: accObj
      ? '📍 Accessoires: 🐾 Tiere → Tier wählen → Pflege'
      : '📍 Direkt auf dein Konto gutgeschrieben (Leiste oben)',
    accent: 'gold',
    primaryLabel: canEquipNow ? '👑 Direkt aufsetzen & ansehen!' : '🎁 Geschenk annehmen!',
    onPrimary: canEquipNow
      ? () => {
          sim.equipAccessory?.(targetPet.id, accObj.id);
          const mesh = petMeshes.get(targetPet.id);
          if (mesh) applyPetVisualAccessory(mesh, accObj.id);
          hud.closeSheet?.();
          cameraRig.focusPet(targetPet.id, targetPet);
          if (targetPet.room && ROOMS[targetPet.room]) hud.setActiveViewPill(targetPet.room);
          hud.setActivePetIndicator(targetPet);
          effects.spawnSparkles([targetPet.x, targetPet.y + 0.72, targetPet.z], 14, '#ffe07d');
          hud.toast(`👑 ${targetPet.name} trägt jetzt ${accObj.name}!`, 'reward');
          hud.refreshAll();
        }
      : null,
    secondaryLabel: canEquipNow ? '🐾 Im Tier-Menü ansehen' : null,
    onSecondary: canEquipNow ? () => hud.openSheet('pets', 'roster') : null,
    soundKind: 'fanfare'
  });
  if (!revealed) {
    sound.playBell();
    hud.toast(`🎁 Haus-Stufen-Geschenk! ${rewardParts.join(' · ')}`, 'reward');
  }
  hud.refreshAll();
});

sim.on('furnitureApproved', (ev = {}) => {
  const pet = ev.pet || (ev.petId ? sim.getPetById(ev.petId) : null);
  const item = ev.itemId ? SHOP_ITEMS.find((i) => i.id === ev.itemId) : null;
  const itemName = ev.itemName || item?.name || 'das neue Möbelstück';
  if (pet) {
    effects.spawnHearts([pet.x, (pet.y ?? 0) + 0.82, pet.z], 4);
    effects.spawnSparkles([pet.x, (pet.y ?? 0) + 0.62, pet.z], 6, '#ffe699');
    const sc = projectToScreen(pet.x, (pet.y ?? 0) + 1.0, pet.z);
    if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, '♥', 'heart');
  }
  const msg = ev.message || `${pet?.name || 'Dein Tier'} begutachtet „${itemName}“ und schnurrt begeistert!`;
  hud.showTicker?.('🐾', msg);
});

sim.on('outingCompleted', (ev = {}) => {
  if (!ev) return;
  const petName = ev.petName || 'Dein Liebling';
  const locId = ev.locationId || 'bakery';
  const locName = ev.locationName || 'Bäckerei Krümel';
  const stars = Math.max(1, Math.min(3, Math.round(Number(ev.stars) || 3)));
  const coins = Math.max(0, Math.floor(Number(ev.coins) || 0));
  const bells = Math.max(0, Math.floor(Number(ev.bells) || 0));
  const mischiefCount = Math.max(0, Math.floor(Number(ev.mischiefCount) || 0));
  const souvenir = ev.souvenir || null;
  const souvenirId = ev.souvenirId || souvenir?.id || null;

  if (coins > 0) hud.bumpCurrency?.('coins');
  if (bells > 0) hud.bumpCurrency?.('bells');

  const rewardParts = [];
  if (coins > 0) rewardParts.push(`+${coins} 🪙`);
  if (bells > 0) rewardParts.push(`+${bells} 🔔`);
  if (souvenir) rewardParts.push(`${souvenir.icon || '🎁'} ${souvenir.name}`);
  if (ev.favoriteBonus) rewardParts.push('💕 Lieblingsort!');

  let eyebrow = '🥐 Ausflug abgeschlossen!';
  let revealTitle = 'Ofenfrische Beute!';
  let accent = 'gold';
  let subtitle = `${petName} hat in ${locName} (${'★'.repeat(stars)}) duftende Pfoten-Kekse gebacken${mischiefCount > 0 ? ` und ${mischiefCount}× süßen Schabernack angestellt` : ''}!`;
  let primaryLabel = souvenirId ? '🐾 Keks-Korb jetzt verteilen!' : '🏡 Willkommen daheim!';

  if (locId === 'salon') {
    eyebrow = '✂️ Wohlfühl-Besuch abgeschlossen!';
    revealTitle = 'Flauschig & glänzend!';
    accent = 'rose';
    subtitle = `${petName} strahlt nach dem Besuch im ${locName} (${'★'.repeat(stars)}) mit schimmerndem Glanz-Fell${mischiefCount > 0 ? ` und ${mischiefCount}× lustigem Schaum-Spaß` : ''}!`;
    primaryLabel = souvenirId ? '🫧 Blasen-Party daheim starten!' : '🏡 Willkommen daheim!';
  } else if (locId === 'forest') {
    eyebrow = '🌲 Wald-Abenteuer abgeschlossen!';
    revealTitle = 'Geheimer Wald-Schatz!';
    accent = 'mint';
    subtitle = `${petName} hat im ${locName} (${'★'.repeat(stars)}) geheimnisvolle Spuren & Schätze entdeckt${mischiefCount > 0 ? ` und ${mischiefCount}× Wald-Freunde gegrüßt` : ''}!`;
    primaryLabel = souvenirId ? '🌲 Wald-Schatz daheim schnüffeln!' : '🏡 Willkommen daheim!';
  } else if (locId === 'beach') {
    eyebrow = '🏖️ Strand-Abenteuer abgeschlossen!';
    revealTitle = 'Muschel-Schatz vom Eis-Steg!';
    accent = 'gold';
    subtitle = `${petName} hat am ${locName} (${'★'.repeat(stars)}) eine prächtige Sandburg gebaut & schimmernde Muscheln gesammelt${mischiefCount > 0 ? ` (${mischiefCount}× Strand-Spaß!)` : ''}!`;
    primaryLabel = souvenirId ? '🐚 Muschel-Box daheim öffnen!' : '🏡 Willkommen daheim!';
  }

  const petObj = ev.petId ? sim.getPetById?.(ev.petId) : sim.pets[0];
  const confettiPos = petObj ? [petObj.x, (petObj.y ?? 0) + 0.85, petObj.z] : null;

  const revealed = hud.showCelebrationReveal?.({
    eyebrow,
    icon: souvenir?.icon || '🎁',
    title: revealTitle,
    subtitle,
    rewardPill: rewardParts.join(' · '),
    whereHint: souvenirId
      ? '📍 Mitbringsel: 🗺️ Weltkarte → 🎁 Mitbringsel & 🎨 Basteln'
      : '📍 Erinnerungen: 📖 Buch → 📷 Momente',
    accent,
    primaryLabel,
    onPrimary: souvenirId ? () => handleUseSouvenir(souvenirId) : null,
    secondaryLabel: souvenirId ? '🎨 Fürs Basteln aufheben' : null,
    soundKind: 'fanfare',
    confettiPos
  });
  if (!revealed) {
    sound.playBell();
    hud.toast(`${eyebrow} ${rewardParts.join(' · ')}`, 'reward');
  }
  hud.refreshAll();
});

sim.on('diyCrafted', (ev = {}) => {
  if (!ev) return;
  hud.bumpCurrency?.('coins');
  const itemName = ev.itemName || ev.recipe?.name || 'Selbstgebastelte Deko';
  const icon = ev.icon || ev.recipe?.icon || '🎨';
  const itemId = ev.itemId || ev.recipe?.itemId || null;
  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🎨 Mini-Bastel-Ecke',
    icon,
    title: `${itemName} fertig!`,
    subtitle: `Dein selbstgebasteltes Erinnerungsstück wartet kostenlos in deinem 📦 Möbel-Lager!`,
    rewardPill: `📦 1× im Lager · 0 🪙`,
    whereHint: '📍 Zu finden in: 🛋️ Einrichten → 📦 Lager (kostenlos!)',
    accent: 'mint',
    primaryLabel: itemId ? '📦 Direkt im Haus aufstellen!' : '✨ Wunderbar!',
    onPrimary: itemId ? () => hud.actions?.onStartPlace?.(itemId) : null,
    secondaryLabel: itemId ? '📦 Lager öffnen' : null,
    onSecondary: itemId ? () => hud.openSheet('decorate', 'furniture') : null,
    soundKind: 'fanfare'
  });
  if (!revealed) {
    sound.playBell();
    hud.toast(`🎨 ${itemName} gebastelt & kostenlos im 📦 Lager!`, 'reward');
  }
  hud.refreshAll();
});

sim.on('houseSwitched', (ev = {}) => {
  syncActiveHouseTheme();
  syncPetMeshes();
  const h = ev.house || null;
  const isCabin = ev.houseId === 'forestCabin';
  const isCoastal = ev.houseId === 'coastalVilla';
  effects.spawnConfetti?.([-5.5, 2.2, 0.2], (isCabin || isCoastal) && ev.isFirstMoveIn ? 34 : 16);
  if (ev.isFirstMoveIn && isCoastal) {
    const revealed = hud.showCelebrationReveal?.({
      eyebrow: '🌊 Willkommen in deiner Traum-Villa am Meer!',
      icon: '🌊',
      title: h?.name || 'Küsten-Villa „Leuchtturm-Blick“',
      subtitle:
        'Alle deine Tiere und dein 📦 Möbel-Lager sind ans Meer gezogen! Bewundere den rot-weißen Leuchtturm, die schaukelnden Segelboote, das Kapitäns-Regal und +3 extra Möbelplätze in jedem Raum!',
      rewardPill: '+3 Möbelplätze/Raum · 🗼 Leuchtturm · ⛵ Kapitäns-Regal',
      whereHint: '📍 Häuser wechseln jederzeit über: 🗺️ Weltkarte → 🏡 Häuser',
      accent: 'mint',
      primaryLabel: '⛵ Wohnzimmer & Kapitäns-Regal ansehen!',
      onPrimary: () => {
        cameraRig.focusRoom('living');
        sim.notifyPlayerRoomChange?.('living');
        hud.setActiveViewPill('living');
      },
      secondaryLabel: '🌊 Meer & Leuchtturm bewundern',
      soundKind: 'fanfare',
      confettiPos: [-5.5, 2.0, 0.2]
    });
    if (!revealed) {
      sound.playBell();
      hud.toast('🌊 Willkommen in der Küsten-Villa „Leuchtturm-Blick“!', 'reward');
    }
  } else if (ev.isFirstMoveIn && isCabin) {
    const revealed = hud.showCelebrationReveal?.({
      eyebrow: '🚚 Willkommen im neuen Traumhaus!',
      icon: '🪵',
      title: h?.name || 'Wald-Blockhaus „Moosbach“',
      subtitle:
        'Alle deine Tiere und dein 📦 Möbel-Lager sind sicher eingezogen! Genieße den knisternden Steinkamin, das Eichhörnchen am Fenster, den Wald-Garten und +2 extra Möbelplätze in jedem Raum!',
      rewardPill: '+2 Möbelplätze/Raum · 🔥 Steinkamin · 🌲 Wald-Garten',
      whereHint: '📍 Häuser wechseln jederzeit über: 🗺️ Weltkarte → 🏡 Häuser',
      accent: 'gold',
      primaryLabel: '🔥 Wohnzimmer & Kamin ansehen!',
      onPrimary: () => {
        cameraRig.focusRoom('living');
        sim.notifyPlayerRoomChange?.('living');
        hud.setActiveViewPill('living');
      },
      secondaryLabel: '🏡 Haus von außen bewundern',
      soundKind: 'fanfare',
      confettiPos: [-5.5, 2.0, 0.2]
    });
    if (!revealed) {
      sound.playBell();
      hud.toast('🚚 Willkommen im Wald-Blockhaus „Moosbach“!', 'reward');
    }
  } else {
    sound.playPop();
    hud.toast(`${h?.icon || '🏡'} Willkommen in ${h?.name || 'deinem Zuhause'}!`, 'reward');
  }
  hud.refreshAll();
});

sim.on('friendVisitCompleted', (ev = {}) => {
  if (!ev) return;
  const coins = Math.max(0, Math.floor(Number(ev.coins) || 0));
  const bells = Math.max(0, Math.floor(Number(ev.bells) || 0));
  if (coins > 0) hud.bumpCurrency?.('coins');
  if (bells > 0) hud.bumpCurrency?.('bells');

  const petName = ev.petName || 'Dein Liebling';
  const friendName = ev.friend?.ownerName || 'deinen Freunden';
  const hostPetName = ev.friendship?.hostPetName || ev.friend?.hostPets?.[0]?.name || friendName;
  const tierLabel = ev.friendship?.tierLabel || 'Freunde';
  const rewardParts = [];
  if (coins > 0) rewardParts.push(`+${coins} 🪙`);
  if (bells > 0) rewardParts.push(`+${bells} 🔔`);
  rewardParts.push(`💕 ${tierLabel}`);

  const petObj = ev.petId ? sim.getPetById?.(ev.petId) : sim.pets[0];
  const confettiPos = petObj ? [petObj.x, (petObj.y ?? 0) + 0.85, petObj.z] : null;

  const revealed = hud.showCelebrationReveal?.({
    eyebrow: '🤝 Wunderbarer Freunde-Besuch!',
    icon: ev.guestbookEntry?.stickerIcon || '💕',
    title: `${petName} & ${hostPetName}`,
    subtitle: `${petName} hat bei ${ev.friend?.houseName || friendName} gespielt, Blumen gegossen und einen lieben Gästebuch-Gruß hinterlassen!`,
    rewardPill: rewardParts.join(' · '),
    whereHint: '📍 Zu finden in: 📖 Buch → 📷 Chronik & 🗺️ Weltkarte → 🤝 Freunde',
    accent: 'rose',
    primaryLabel: '📖 In der Chronik ansehen',
    onPrimary: () => hud.openSheet?.('album', 'photos'),
    secondaryLabel: '🏡 Weiter spielen',
    soundKind: 'fanfare',
    confettiPos
  });
  if (!revealed) {
    sound.playBell();
    hud.toast(`🤝 Toller Besuch bei ${friendName}! ${rewardParts.join(' · ')}`, 'reward');
  }
  hud.refreshAll();
});

let hudRefreshQueued = false;
function scheduleHudRefresh() {
  if (hudRefreshQueued) return;
  hudRefreshQueued = true;
  requestAnimationFrame(() => {
    hudRefreshQueued = false;
    hud.refreshAll();
  });
}

sim.on('journal', () => scheduleHudRefresh());
sim.on('stateChanged', () => {
  syncUpperFloorState();
  syncPetMeshes();
  syncMachinesIfNeeded(false);
  syncMischiefPropsIfNeeded(false);
  syncCarryItemsIfNeeded(false);
  if (sim.roomLights) {
    house.setRoomLights?.(sim.roomLights);
  }
  if (sim.weather && sim.weather !== lastSyncedWeather) {
    lastSyncedWeather = sim.weather;
    sound.setWeatherAmbience?.(sim.weather);
    hud.syncWeatherButton?.();
  }
  scheduleHudRefresh();
});

// 7. Polaroid-Fotomodus
function takePolaroidPhoto() {
  const isOuting = Boolean(sceneManager?.isOutingActive?.());
  if (!isOuting) {
    sim.triggerPhotoPose?.(cameraRig.getActiveRoom());
    // Tiere kurz in die Foto-Pose ausrichten, damit das Polaroid ihren süßen Blick einfängt!
    for (const pet of sim.pets) {
      const mesh = petMeshes.get(pet.id);
      if (mesh) {
        mesh.update(0.016, sim.time, pet, cameraRig.camera.position);
      }
    }
  }
  sound.playShutter();
  hud.triggerFlash();

  // Einmal rendern damit das Bild 100 % aktuell ist
  renderer.render(scene, cameraRig.camera);

  // Verkleinertes Polaroid erzeugen (spart localStorage!)
  const outW = 420;
  const outH = 262;
  const tmp = document.createElement('canvas');
  tmp.width = outW;
  tmp.height = outH;
  const ctx = tmp.getContext('2d');
  const srcW = canvas.width;
  const srcH = canvas.height;
  const srcAspect = srcW / srcH;
  const dstAspect = outW / outH;
  let sx = 0, sy = 0, sw = srcW, sh = srcH;
  if (srcAspect > dstAspect) {
    sw = srcH * dstAspect;
    sx = (srcW - sw) * 0.5;
  } else {
    sh = srcW / dstAspect;
    sy = (srcH - sh) * 0.5;
  }
  ctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, outW, outH);
  const dataUrl = tmp.toDataURL('image/jpeg', 0.78);

  // Sichtbare Tiere im aktuellen Kamera-Ausschnitt finden
  const visiblePetIds = [];
  let focusRoom = 'living';
  if (isOuting) {
    const meta = sceneManager.getActiveOutingMeta?.();
    if (meta?.petId) visiblePetIds.push(meta.petId);
    focusRoom = meta?.locationId || 'bakery';
  } else {
    for (const pet of sim.pets) {
      const p = projectToScreen(pet.x, pet.y + 0.45, pet.z);
      if (p.visible && p.x > 40 && p.x < window.innerWidth - 40 && p.y > 40 && p.y < window.innerHeight - 40) {
        visiblePetIds.push(pet.id);
      }
    }
    focusRoom = cameraRig.getActiveRoom() || (visiblePetIds[0] ? sim.getPetById(visiblePetIds[0])?.room : 'living') || 'living';
  }

  const photo = sim.savePhoto(dataUrl, focusRoom, visiblePetIds);
  if (photo && isOuting) {
    const meta = sceneManager.getActiveOutingMeta?.();
    const locName = meta?.location?.name || 'Bäckerei Krümel';
    const petName = meta?.pet?.name || null;
    photo.title = petName ? `🥐 ${petName} in ${locName}` : `🥐 ${locName}`;
    photo.subtitle = `${locName} · Ausflugs-Erinnerung`;
    sim.save?.();
  }
  if (photo) {
    if (photo.coins > 0) {
      hud.bumpCurrency('coins');
      hud.toast(`📸 „${photo.title}“ (${'⭐'.repeat(photo.stars)}) · +${photo.coins} 🪙`, 'reward');
    } else {
      const wait = photo.rewardCooldownLeft ? ` (nächster Foto-Bonus in ${photo.rewardCooldownLeft}s)` : '';
      hud.toast(`📸 „${photo.title}“ im Album gespeichert!${wait}`);
    }
    hud.refreshAll();
  }
}

// 8. Raycasting & Eingabe (Maus & Touch)
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let cachedCanvasRect = canvas.getBoundingClientRect();
function refreshCanvasRect() {
  cachedCanvasRect = canvas.getBoundingClientRect();
}
window.addEventListener('scroll', refreshCanvasRect, { passive: true });

function setRayFromClient(clientX, clientY) {
  const rect =
    cachedCanvasRect && cachedCanvasRect.width > 0
      ? cachedCanvasRect
      : (cachedCanvasRect = canvas.getBoundingClientRect());
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, cameraRig.camera);
}

function pickPet(clientX, clientY) {
  setRayFromClient(clientX, clientY);
  const groups = Array.from(petMeshes.values()).map((m) => m.group);
  const hits = raycaster.intersectObjects(groups, true);
  if (hits.length) {
    let obj = hits[0].object;
    while (obj) {
      if (obj.userData?.petId) {
        return { petId: obj.userData.petId, point: hits[0].point, distance: hits[0].distance };
      }
      obj = obj.parent;
    }
  }
  // Sanfter Bildschirm-Toleranz-Fallback (hilft auf iPad & bei kleinen Tieren auf hohen Möbeln)
  const hitRadius = window.innerWidth <= 1024 ? 36 : 24;
  let bestPet = null;
  let bestDistPx = hitRadius;
  for (const pet of sim.pets) {
    if (!pet || pet.state === 'carried') continue;
    const py = (pet.y ?? 0) + 0.36;
    const proj = projectToScreen(pet.x, py, pet.z);
    if (!proj.visible) continue;
    const dPx = Math.hypot(clientX - proj.x, clientY - proj.y);
    if (dPx < bestDistPx) {
      bestDistPx = dPx;
      bestPet = pet;
    }
  }
  if (bestPet) {
    const pt = new THREE.Vector3(bestPet.x, (bestPet.y ?? 0) + 0.36, bestPet.z);
    return {
      petId: bestPet.id,
      point: pt,
      distance: cameraRig.camera.position.distanceTo(pt)
    };
  }
  return null;
}

function pickFloor(clientX, clientY) {
  setRayFromClient(clientX, clientY);
  const floors = house.getFloorMeshes();
  const hits = raycaster.intersectObjects(floors, false);
  if (!hits.length) return null;
  // Gesperrte Obergeschosse beim Raycast ignorieren
  for (const h of hits) {
    const room = h.object.userData?.floorRoom;
    if (room && ROOMS[room] && !sim.unlockedRooms.has(room)) continue;
    return { room, point: h.point, distance: h.distance };
  }
  return null;
}

function inferRoomFromPoint(pt) {
  if (!pt) return 'living';
  if (pt.y > 7.2) return pt.x < -0.7 ? 'bedroom' : 'atelier';
  if (pt.y > 3.8) return 'loft';
  if (pt.x < -1.0) return 'living';
  if (pt.x <= 6.5) return 'kitchen';
  return 'garden';
}

const _dropBox = new THREE.Box3();
const _hitMeshBox = new THREE.Box3();

function isObjectVisibleInScene(obj) {
  let cur = obj;
  while (cur) {
    if (cur.visible === false) return false;
    cur = cur.parent;
  }
  return true;
}

function pickPetDropSpot(clientX, clientY) {
  const dropTargets = house.getPetDropTargets?.() || [];
  if (dropTargets.length) {
    setRayFromClient(clientX, clientY);
    const hits = raycaster.intersectObjects(dropTargets, true);
    for (const hit of hits) {
      if (!isObjectVisibleInScene(hit.object)) continue;
      let petDrop = null;
      let dropOwner = null;
      let obj = hit.object;
      while (obj) {
        if (obj.userData?.petDrop) {
          petDrop = obj.userData.petDrop;
          dropOwner = obj;
          break;
        }
        obj = obj.parent;
      }
      if (!petDrop) continue;
      const room = petDrop.room || inferRoomFromPoint(hit.point);
      if (!room || !ROOMS[room] || !sim.unlockedRooms.has(room)) continue;

      const floorY = ROOMS[room]?.floorY ?? 0;
      let surfaceY;
      if (typeof petDrop.surfaceY === 'number' && Number.isFinite(petDrop.surfaceY)) {
        surfaceY = petDrop.surfaceY;
      } else {
        _hitMeshBox.setFromObject(hit.object);
        let boxTop = !_hitMeshBox.isEmpty() && Number.isFinite(_hitMeshBox.max.y) ? _hitMeshBox.max.y : null;
        if (boxTop === null && dropOwner) {
          _dropBox.setFromObject(dropOwner);
          if (!_dropBox.isEmpty() && Number.isFinite(_dropBox.max.y)) {
            boxTop = _dropBox.max.y;
          }
        }
        if (typeof boxTop === 'number') {
          surfaceY = Math.max(floorY, Math.min(floorY + 3.4, boxTop));
        } else {
          surfaceY = Math.max(floorY, hit.point.y);
        }
      }

      const label = petDrop.label || ROOMS[room]?.name || 'Möbelstück';
      return {
        room,
        x: hit.point.x,
        y: surfaceY,
        z: hit.point.z,
        valid: true,
        label,
        dropMeta: {
          ...petDrop,
          room,
          label,
          surfaceY
        }
      };
    }
  }

  const floorHit = pickFloor(clientX, clientY);
  if (floorHit && floorHit.room && ROOMS[floorHit.room]) {
    const room = floorHit.room;
    const valid = sim.unlockedRooms.has(room);
    const floorY = ROOMS[room]?.floorY ?? floorHit.point.y ?? 0;
    const clamped = sim.clampToRoom(room, floorHit.point.x, floorHit.point.z, 0.35);
    const label = ROOMS[room]?.name || 'Boden';
    return {
      room,
      x: clamped.x,
      y: floorY,
      z: clamped.z,
      valid,
      label,
      dropMeta: {
        room,
        kind: 'floor',
        label,
        surfaceY: floorY
      }
    };
  }
  return null;
}

function pickLaserSurface(clientX, clientY) {
  setRayFromClient(clientX, clientY);
  const targets = [
    ...house.getFloorMeshes(),
    ...(house.getWallMeshes ? house.getWallMeshes() : []),
    ...(house.getClimbableSurfaceMeshes ? house.getClimbableSurfaceMeshes() : [])
  ];
  const hits = raycaster.intersectObjects(targets, true);
  if (!hits.length) return null;
  for (const hit of hits) {
    const metaRoom =
      hit.object.userData?.surfaceRoom ||
      hit.object.userData?.floorRoom ||
      hit.object.userData?.wallRoom ||
      hit.object.userData?.room ||
      inferRoomFromPoint(hit.point);
    if (metaRoom && ROOMS[metaRoom] && !sim.unlockedRooms.has(metaRoom)) continue;
    const worldNormal = hit.face
      ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize()
      : new THREE.Vector3(0, 1, 0);
    // Normale immer zur Kamera/Rauminnenseite ausrichten
    if (worldNormal.dot(raycaster.ray.direction) > 0) {
      worldNormal.negate();
    }
    return {
      point: hit.point,
      normal: worldNormal,
      room: metaRoom,
      onWall: Math.abs(worldNormal.y) < 0.5,
      onSurface: Boolean(hit.object.userData?.climbSurface)
    };
  }
  return null;
}

function pickInteractable(clientX, clientY) {
  setRayFromClient(clientX, clientY);
  const targets = [
    ...effects.getTreasureObjects(),
    ...house.getInteractables(),
    ...(neighborhood.getInteractables ? neighborhood.getInteractables() : [])
  ];
  const hits = raycaster.intersectObjects(targets, true);
  if (!hits.length) return null;
  for (const hit of hits) {
    if (!isObjectVisibleInScene(hit.object)) continue;
    let obj = hit.object;
    while (obj) {
      if (obj.userData?.interact && obj.userData.interact !== 'furniture') {
        return { ...obj.userData, point: hit.point, distance: hit.distance };
      }
      obj = obj.parent;
    }
  }
  return null;
}

function pickFurniture(clientX, clientY) {
  setRayFromClient(clientX, clientY);
  const targets = house.furnitureGroup
    ? [house.furnitureGroup]
    : (house.getInteractables ? house.getInteractables() : []);
  if (!targets.length) return null;
  const hits = raycaster.intersectObjects(targets, true);
  for (const hit of hits) {
    if (!isObjectVisibleInScene(hit.object)) continue;
    let obj = hit.object;
    while (obj) {
      const ud = obj.userData;
      if (ud && (ud.interact === 'furniture' || ud.furnitureUid || ud.petDrop?.furnitureUid)) {
        const uid = ud.furnitureUid || ud.uid || ud.petDrop?.furnitureUid;
        if (uid) {
          const furn = sim.getFurnitureByUid?.(uid) || sim.furniture.find((f) => f.uid === uid);
          if (furn && (!furn.room || sim.unlockedRooms.has(furn.room))) {
            return {
              furnitureUid: furn.uid,
              uid: furn.uid,
              itemId: furn.itemId,
              furniture: furn,
              point: hit.point,
              distance: hit.distance
            };
          }
        }
      }
      obj = obj.parent;
    }
  }
  return null;
}

function openFurnitureRoomSubMenu(furnUid, screenX, screenY) {
  const furn = sim.getFurnitureByUid?.(furnUid);
  if (!furn) return false;
  const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
  if (!item) return false;

  const allowedRooms = RADIAL_ROOM_ORDER.filter((r) => isItemAllowedInRoom(item, r.id));
  if (!allowedRooms.length) {
    sound.playPop();
    hud.toast('🏠 Gerade ist kein weiterer freigeschalteter Raum verfügbar.');
    return false;
  }

  sound.playPop();
  return hud.openRadialMenu({
    x: screenX,
    y: screenY,
    icon: '🏠',
    title: 'Raum wählen',
    onBack: ({ x, y }) => openFurnitureRadialMenu(furnUid, x, y),
    items: allowedRooms.map((r) => ({
      icon: r.icon,
      label: r.label,
      active: r.id === furn.room,
      tone: r.id === furn.room ? 'sage' : 'accent',
      title: `Nach ${ROOMS[r.id]?.name || r.label} verschieben`,
      onClick: () => teleportFurnitureToRoom(furnUid, r.id)
    }))
  });
}

function openFurnitureRadialMenu(furnUid, screenX, screenY) {
  const furn = sim.getFurnitureByUid?.(furnUid);
  if (!furn) return false;
  const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
  if (!item) return false;

  const allowedRooms = RADIAL_ROOM_ORDER.filter((r) => isItemAllowedInRoom(item, r.id));
  sound.playPop();
  return hud.openRadialMenu({
    x: screenX,
    y: screenY,
    icon: item.icon || '🛋️',
    title: item.name || 'Möbelstück',
    items: [
      {
        icon: '📍',
        label: 'Schieben',
        tone: 'sage',
        title: `${item.name} frei verschieben`,
        onClick: () => startMoveFurniture(furn.uid)
      },
      {
        icon: '🔄',
        label: 'Drehen',
        tone: 'gold',
        title: `${item.name} um 90° drehen`,
        onClick: () => rotateFurnitureByUid(furn.uid)
      },
      {
        icon: '🏠',
        label: 'Raum',
        tone: 'accent',
        keepOpen: allowedRooms.length > 0,
        title: 'In einen anderen Raum oder ein Stockwerk versetzen',
        onClick: ({ x, y }) => openFurnitureRoomSubMenu(furn.uid, x, y)
      },
      {
        icon: '📦',
        label: 'Lager',
        tone: 'sage',
        title: `${item.name} kostenlos einlagern – jederzeit gratis wieder aufstellbar`,
        onClick: () => storeFurnitureByUid(furn.uid)
      },
      {
        icon: '🗑️',
        label: 'Verkaufen',
        tone: 'danger',
        title: 'Möbelstück verkaufen (50 % Erstattung)',
        onClick: () => removeFurnitureByUid(furn.uid)
      }
    ]
  });
}

function openPetAccessorySubMenu(petId, screenX, screenY) {
  const pet = sim.getPetById(petId);
  if (!pet) return false;
  const catalog = getPetAccessoriesList();
  const ownedSet = sim.ownedAccessories instanceof Set ? sim.ownedAccessories : new Set();
  const ownedItems = catalog.filter((item) => ownedSet.has(item.id));
  const menuItems = ownedItems.slice(0, 5).map((acc) => ({
    icon: acc.icon || '👑',
    label: acc.name.split(/[\s-]/)[0].slice(0, 9),
    active: pet.accessory === acc.id,
    tone: pet.accessory === acc.id ? 'sage' : 'gold',
    title: `${acc.name} an ${pet.name} aufsetzen`,
    onClick: () => {
      sim.equipAccessory?.(pet.id, acc.id);
      const mesh = petMeshes.get(pet.id);
      if (mesh) applyPetVisualAccessory(mesh, acc.id);
      effects.spawnSparkles([pet.x, pet.y + 0.72, pet.z], 10, '#ffe07d');
      sound.playPop();
      hud.refreshAll();
    }
  }));

  if (pet.accessory) {
    menuItems.push({
      icon: '🚫',
      label: 'Ohne',
      tone: 'accent',
      title: 'Accessoire absetzen',
      onClick: () => {
        sim.equipAccessory?.(pet.id, null);
        const mesh = petMeshes.get(pet.id);
        if (mesh) applyPetVisualAccessory(mesh, null);
        sound.playPop();
        hud.refreshAll();
      }
    });
  }

  menuItems.push({
    icon: '🛍️',
    label: 'Shop',
    tone: 'accent',
    title: 'Mehr Accessoires im Shop entdecken',
    onClick: () => {
      hud.selectedPetId = pet.id;
      hud.openSheet('decorate', 'accessories');
    }
  });

  sound.playPop();
  return hud.openRadialMenu({
    x: screenX,
    y: screenY,
    icon: '👑',
    title: `${pet.name} stylen`,
    onBack: ({ x, y }) => openPetRadialMenu(pet.id, x, y),
    items: menuItems
  });
}

function openPetRadialMenu(petId, screenX, screenY) {
  const pet = sim.getPetById(petId);
  if (!pet) return false;
  const sp = SPECIES[pet.species] || { icon: '🐾', label: 'Tier' };
  const healthSum = pet.mind?.getHealthSummary?.() || null;
  const needsVet = Boolean(
    healthSum?.needsVet ||
    ['pawSplinter', 'sniffles', 'tummyAche'].includes(healthSum?.condition ?? pet.mind?.condition)
  );

  hud.setActivePetIndicator(pet);
  sim.notifyPlayerFocus?.(pet.id, cameraRig.camera.position);
  sound.playPop();

  return hud.openRadialMenu({
    x: screenX,
    y: screenY,
    icon: sp.icon,
    title: pet.name,
    items: [
      {
        icon: '🖐️',
        label: 'Kraulen',
        tone: 'accent',
        title: `${pet.name} direkt kraulen`,
        onClick: () => {
          if (typeof sim.petAnimal === 'function') sim.petAnimal(pet.id);
          else sim.strokePet(pet.id, 1.0, 0.55);
          hud.setActivePetIndicator(pet);
          effects.spawnHearts([pet.x, pet.y + 0.78, pet.z], 5);
          if (pet.species === 'cat') sound.playPurr(0.45);
          else sound.playPetSound?.(pet.species, 'happy');
          const sc = projectToScreen(pet.x, pet.y + 0.95, pet.z);
          if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, '♥', 'heart');
          hud.toast(`🖐️ ${pet.name} genießt deine Streicheleinheit!`, 'routine');
        }
      },
      {
        icon: '🪮',
        label: 'Bürsten',
        tone: 'gold',
        title: `${pet.name} direkt bürsten`,
        onClick: () => {
          sim.brushPet(pet.id, 0.7);
          hud.setActivePetIndicator(pet);
          effects.spawnSparkles([pet.x, pet.y + 0.68, pet.z], 10, '#fff1a8');
          sound.playPurr(0.45);
          hud.toast(`🪮 ${pet.name}s Fell glänzt wieder samtweich!`, 'routine');
        }
      },
      {
        icon: '🎾',
        label: 'Spielen',
        tone: 'sage',
        title: `Sofort Ball für ${pet.name} werfen`,
        onClick: () => {
          const roomMeta = ROOMS[pet.room] || ROOMS.living;
          const b = roomMeta.bounds;
          const midX = (b.minX + b.maxX) * 0.5;
          const toX = Math.max(b.minX + 0.9, Math.min(b.maxX - 0.9, pet.x + (pet.x > midX ? -2.2 : 2.2)));
          const toZ = Math.max(b.minZ + 0.7, Math.min(b.maxZ - 0.7, pet.z + (pet.z > 0 ? -0.9 : 0.9)));
          const floorY = roomMeta.floorY ?? pet.y;
          const target = new THREE.Vector3(toX, floorY, toZ);
          const from = new THREE.Vector3(pet.x, floorY + 1.65, pet.z + 1.0);
          effects.throwBall(from, target);
          sim.markPlayerBallThrow?.();
          sound.playBounce();
          sim.recordQuestEvent('play', 1);
          sim.fulfillPlayerRequest?.(pet.id);
          const sc = projectToScreen(pet.x, pet.y + 0.95, pet.z);
          if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, '🎾', 'info');
          hud.toast(`🎾 Hüpfball für ${pet.name} geworfen!`, 'routine');
        }
      },
      {
        icon: '👑',
        label: 'Stylen',
        tone: 'gold',
        keepOpen: true,
        title: `Accessoires für ${pet.name} aussuchen`,
        onClick: ({ x, y }) => openPetAccessorySubMenu(pet.id, x, y)
      },
      {
        icon: '🫳',
        label: 'Tragen',
        tone: 'sage',
        title: `${pet.name} sanft hochnehmen`,
        onClick: () => startCarryPet(pet.id)
      },
      {
        icon: '🙈',
        label: 'Verstecken',
        tone: 'accent',
        title: `Mit ${pet.name} eine Runde Versteckspiel starten`,
        onClick: () => {
          const res = sim.startHideAndSeek?.(pet.id);
          if (res?.ok) {
            hud.renderHideAndSeekChip?.();
            if (res.message && !sim.activeHideAndSeek) hud.toast(res.message);
          } else if (res?.message) {
            sound.playPop();
            hud.toast(res.message);
          } else {
            sound.playPop();
            hud.toast(`🙈 ${pet.name} möchte erst kurz verschnaufen!`);
          }
        }
      },
      {
        icon: '🩺',
        label: 'Arzt',
        tone: needsVet ? 'danger' : 'accent',
        badge: needsVet ? '!' : '',
        title: `Gesundheitspass & Dr. Sonnenschein für ${pet.name}`,
        onClick: () => hud.openPetProfile(pet.id, 'health')
      }
    ]
  });
}

// Hilfsfunktionen für den Live-Hover-Inspektor
const HOVER_HEALTH_CONDITION_META = {
  pawSplinter: { icon: '🩹', label: 'Pfoten-Splitter', tone: 'warn' },
  sniffles: { icon: '🤧', label: 'Schnupfen', tone: 'warn' },
  tummyAche: { icon: '🤢', label: 'Bauchgrummeln', tone: 'warn' },
  checkupDue: { icon: '🩺', label: 'Checkup fällig', tone: 'warn' }
};

function buildPetHoverData(pet) {
  if (!pet) return null;
  const sp = SPECIES[pet.species] || { icon: '🐾', label: 'Tier' };
  const roomName = ROOMS[pet.room]?.name || pet.room;
  const mind = pet.mind || {};
  const emo = mind.getEmotionState
    ? mind.getEmotionState(pet.state, sim.hour)
    : (mind.getMoodSummary ? mind.getMoodSummary() : { emoji: '💛', label: 'Zufrieden' });

  // Sättigungs-Badge über getSatietySummary() mit sauberem Fallback auf hunger
  const satRaw = mind.getSatietySummary ? mind.getSatietySummary() : null;
  let satietyIcon = '🍽️';
  let satietyLabel = '';
  let satietyTone = 'good';
  if (typeof satRaw === 'string' && satRaw) {
    satietyLabel = satRaw;
  } else if (satRaw && typeof satRaw === 'object') {
    satietyLabel = satRaw.shortLabel || satRaw.label || satRaw.text || '';
    if (satRaw.icon || satRaw.emoji) {
      satietyIcon = satRaw.icon || satRaw.emoji;
    } else if (satRaw.level === 'full') {
      satietyIcon = '✨';
    } else if (satRaw.level === 'hungry') {
      satietyIcon = '😋';
    } else if (satRaw.level === 'nibbling' || satRaw.level === 'peckish') {
      satietyIcon = '🍤';
    }
    if (satRaw.tone) {
      satietyTone = satRaw.tone;
    } else if (satRaw.level === 'hungry' || satRaw.isHungry) {
      satietyTone = 'low';
    } else if (satRaw.level === 'nibbling' || satRaw.level === 'peckish' || satRaw.level === 'appetite') {
      satietyTone = 'warn';
    } else {
      satietyTone = 'good';
    }
  }
  if (!satietyLabel) {
    const hunger = typeof mind.hunger === 'number' ? mind.hunger : 0.3;
    const fullnessPct = Math.max(0, Math.min(100, Math.round((1 - hunger) * 100)));
    if (hunger >= 0.72) {
      satietyIcon = '😋';
      satietyLabel = `Hungrig (${fullnessPct}%)`;
      satietyTone = 'low';
    } else if (hunger >= 0.45) {
      satietyIcon = '🥣';
      satietyLabel = `Appetit (${fullnessPct}%)`;
      satietyTone = 'warn';
    } else if (hunger <= 0.18) {
      satietyIcon = '✨';
      satietyLabel = `Pappsatt (${fullnessPct}%)`;
      satietyTone = 'good';
    } else {
      satietyIcon = '🍽️';
      satietyLabel = `Satt (${fullnessPct}%)`;
      satietyTone = 'good';
    }
  }

  const energyPct = Math.max(0, Math.min(100, Math.round((mind.energy ?? 0.7) * 100)));
  const moodPct = Math.max(0, Math.min(100, Math.round((mind.happiness ?? 0.7) * 100)));

  const pills = [
    { icon: satietyIcon, label: satietyLabel, tone: satietyTone },
    { icon: '⚡', label: `Energie ${energyPct}%`, tone: energyPct < 30 ? 'low' : energyPct < 55 ? 'warn' : 'good' },
    { icon: emo?.emoji || '💛', label: `Laune ${moodPct}%`, tone: moodPct < 35 ? 'low' : moodPct < 60 ? 'warn' : 'good' }
  ];

  // Aktiver Unfug (Ermahnen / Schlichten)
  const hasActiveMischief = Boolean(
    pet.mischief && (typeof pet.mischief.expiresAt !== 'number' || pet.mischief.expiresAt > sim.time)
  );
  if (hasActiveMischief) {
    pills.push({ icon: '☝️', label: 'Macht Unfug!', tone: 'low' });
  }

  // Art-Signatur-Badges für besondere Live-Aktionen
  if (pet.carryingBall) {
    pills.push({ icon: '🎾', label: 'Apportiert!', tone: 'highlight' });
  }
  if (pet.state === 'sniffTrail') {
    pills.push({ icon: '👃', label: 'Fährte', tone: 'highlight' });
  } else if (pet.state === 'sitWait') {
    pills.push({ icon: '🐶', label: 'Sitz!', tone: 'highlight' });
  } else if (pet.state === 'pawWarning') {
    pills.push({ icon: '😼', label: 'Genug gekrault', tone: 'warn' });
  }
  if ((pet.cheekPuff ?? 0) > 0.25) {
    pills.push({ icon: '🐹', label: 'Backen voll', tone: 'highlight' });
  }
  if (pet.isRetreating) {
    pills.push({ icon: '🌿', label: 'Im Rückzug', tone: 'good calm' });
  }

  // Gesundheit & Impfstatus (Tierarztpraxis Dr. Sonnenschein)
  const healthSum = mind.getHealthSummary ? mind.getHealthSummary() : null;
  if (healthSum) {
    const cond = healthSum.condition;
    if (cond && HOVER_HEALTH_CONDITION_META[cond]) {
      const def = HOVER_HEALTH_CONDITION_META[cond];
      const meta = healthSum.conditionMeta;
      pills.push({
        icon: meta?.icon || meta?.emoji || def.icon,
        label: meta?.shortLabel || def.label,
        tone: healthSum.badgeTone || def.tone
      });
    } else if (healthSum.vaccinated) {
      pills.push({ icon: '🛡️', label: 'Geimpft', tone: 'good' });
    }
  }

  // Saisonales Mini-Badge bei Blüten, Schatten, Blätterhaufen oder Schnee
  const actLower = (pet.actionLabel || '').toLowerCase();
  if (actLower.includes('blüt') || actLower.includes('blume')) {
    pills.push({ icon: '🌸', label: 'Blüten', tone: 'highlight' });
  } else if (actLower.includes('schatten') || actLower.includes('abkühl')) {
    pills.push({ icon: '🌳', label: 'Schatten', tone: 'good' });
  } else if (actLower.includes('blätter') || actLower.includes('laub')) {
    pills.push({ icon: '🍂', label: 'Blätterhaufen', tone: 'highlight' });
  } else if (actLower.includes('schnee') || actLower.includes('flocke')) {
    pills.push({ icon: '❄️', label: 'Schnee', tone: 'highlight' });
  }

  return {
    id: `pet:${pet.id}`,
    kind: 'pet',
    petId: pet.id,
    pet,
    icon: sp.icon,
    title: pet.name,
    category: `${sp.icon} ${sp.label} · ${roomName}`,
    line1: pet.actionLabel || 'Schaut sich gemütlich um',
    line2: pet.bodyLanguage || emo?.bodyLanguage || '',
    pills
  };
}

function buildNeighborhoodHoverData(meta, allowAll) {
  if (!meta) return null;
  const nbState = sim.neighborhood?.getState?.() || sim.neighborhood || null;
  const info = meta.hoverInfo || {};
  const kind = info.kind || meta.interact || '';
  const id = info.id || meta.visitorId || meta.walkerId || meta.npcId || '';

  // 1) Briefkasten (immer sichtbar beim Hovern, auch außerhalb des Schauen-Modus!)
  if (meta.interact === 'mailbox' || kind === 'mailbox' || id === 'mailbox') {
    const hasUnread = Boolean(nbState?.mailbox?.hasUnreadMail || nbState?.hasUnreadMail);
    return {
      id: 'nb:mailbox',
      icon: '📬',
      title: info.title || 'Dorf-Briefkasten',
      category: 'Schnurr-Allee',
      line1: hasUnread
        ? '📬 Neue Dorfpost wartet! Zum Öffnen klicken.'
        : '📬 Dorf-Briefkasten – Opa Emil schaut regelmäßig vorbei.',
      pills: hasUnread ? [{ icon: '✉️', label: 'Neue Dorfpost!', tone: 'highlight' }] : []
    };
  }

  if (!allowAll) return null;

  // 2) Briefträger Opa Emil
  if (kind === 'mailman' || id === 'emil' || id === 'mailman' || info.role === 'mailman') {
    const mm = nbState?.mailman || nbState?.postman || nbState?.emil;
    let status = info.desc || 'Spaziert die Schnurr-Allee entlang';
    if (mm) {
      if (mm.phase === 'at_mailbox') status = 'Wirft gerade Post ein';
      else if (mm.phase === 'approaching') status = 'Bringt frische Post zum Briefkasten';
      else if (mm.phase === 'leaving') status = 'Spaziert zufrieden die Schnurr-Allee entlang';
    }
    return {
      id: 'nb:mailman',
      icon: info.icon || '📮',
      title: info.name || info.title || 'Briefträger Opa Emil',
      category: info.category || 'Dorf-Briefträger',
      line1: status,
      line2: info.role || ''
    };
  }

  // 3) Dorf-Kinder am Gartenzaun (Mina, Leo, Tobi)
  if (meta.interact === 'visitor' || kind === 'visitor' || meta.visitorId) {
    const vId = meta.visitorId || id;
    const visitor = Array.isArray(nbState?.visitors)
      ? nbState.visitors.find((v) => v.id === vId || v.name === info.name || v.name === info.title)
      : null;
    let status = info.desc || 'Bewundert die Tiere am Gartenzaun';
    if (visitor) {
      if (visitor.state === 'watching') status = 'Bewundert die Tiere am Gartenzaun';
      else if (visitor.state === 'arriving') status = 'Kommt neugierig zum Gartenzaun gelaufen';
      else if (visitor.state === 'leaving') status = 'Winkt zum Abschied und spaziert heim';
      else status = 'Spaziert die Schnurr-Allee entlang';
    }
    return {
      id: `nb:visitor:${vId || 'kid'}`,
      kind: 'neighbor',
      icon: info.icon || '👋',
      title: visitor?.name || info.name || info.title || 'Nachbarskind',
      category: 'Gartenzaun · Klick zum Winken',
      line1: status,
      line2: info.role || ''
    };
  }

  // 4) Spaziergänger (Bäckerin Clara, Nachbar Otto etc.)
  const walkers = nbState?.walkers || nbState?.pedestrians || nbState?.npcs || [];
  const matchedWalker = Array.isArray(walkers)
    ? walkers.find((w) => w && (w.id === id || w.id === meta.walkerId || w.id === meta.npcId || (info.name && w.name === info.name) || (info.title && w.name === info.title)))
    : null;
  if (matchedWalker || kind === 'walker' || kind === 'npc' || kind === 'neighbor') {
    let status = info.desc || 'Spaziert die Schnurr-Allee entlang';
    if (matchedWalker) {
      if (matchedWalker.state === 'sitting') status = 'Ruht sich auf der Parkbank aus';
      else if (matchedWalker.state === 'pausing') status = 'Plaudert kurz an der Bäckerei Krümel';
      else status = 'Spaziert die Schnurr-Allee entlang';
    }
    return {
      id: `nb:walker:${matchedWalker?.id || id || 'neighbor'}`,
      kind: 'neighbor',
      icon: info.icon || '🚶',
      title: matchedWalker?.name || info.name || info.title || 'Nachbar',
      category: info.category || 'Schnurr-Allee',
      line1: status,
      line2: info.role || ''
    };
  }

  // 5) Sonstige getaggte Nachbarschafts-Objekte (Bäckerei, Bank, Brücke, Fahrrad, Auto ...)
  if (info.title || info.name) {
    return {
      id: `nb:${id || info.title || info.name}`,
      icon: info.icon || '🏡',
      title: info.title || info.name,
      category: info.category || 'Schnurr-Allee',
      line1: info.desc || info.description || 'Ein lebendiges Detail der Schnurr-Allee'
    };
  }
  return null;
}

function buildHouseHoverData(meta) {
  if (!meta) return null;
  const info = meta.hoverInfo || {};
  const interact = info.interact || meta.interact;
  let title = info.title || '';
  let icon = info.icon || '🏡';
  let category = info.category || 'Haus';
  let desc = info.desc || info.description || '';

  if (!title && meta.itemId) {
    const shopMeta = SHOP_ITEMS.find((i) => i.id === meta.itemId);
    if (shopMeta) {
      title = shopMeta.name;
      icon = shopMeta.icon;
      desc = shopMeta.desc;
    }
  }
  if (!title && interact === 'musicbox') {
    title = 'Dachboden-Spieluhr';
    icon = '🎵';
    category = 'Dachboden';
    desc = 'Spielt eine sanfte, verträumte Spieluhr-Melodie zum Entspannen.';
  } else if (!title && interact === 'loftMobile') {
    title = 'Feder-Spielbogen';
    icon = '🧶';
    category = 'Dachboden';
    desc = 'Sanft pendelnder Feder-Spielbogen – zum Anstoßen klicken!';
  } else if (!title && interact === 'secretCloset') {
    title = 'Geheimnisvoller Socken-Schrank';
    icon = '🧦';
    category = '2. Stock · Schlafzimmer';
    desc = 'Hier verschwinden alle einzelnen Kuschelsocken! Zum Stöbern klicken.';
  } else if (!title && interact === 'bubbleMachine') {
    title = 'Seifenblasen-Maschine';
    icon = '🫧';
    category = '2. Stock · Atelier';
    desc = 'Zaubert schillernde Seifenblasen durch den Glas-Wintergarten!';
  } else if (!title && interact === 'starTelescope') {
    title = 'Sternen-Teleskop';
    icon = '🔭';
    category = '2. Stock · Atelier';
    desc = 'Blicke durch das Messing-Teleskop in den Himmel über der Schnurr-Allee!';
  } else if (!title && interact === 'roomLight') {
    const lightRoomName = ROOMS[meta.lightRoom]?.name || 'Obergeschoss';
    title = `Lampe · ${lightRoomName}`;
    icon = '💡';
    category = lightRoomName;
    desc = 'Klicken zum Ein- oder Ausschalten der gemütlichen Zimmerbeleuchtung.';
  } else if (!title && interact === 'machine') {
    const def = SMART_MACHINES.find((m) => m.id === (meta.machineId || info.machineId));
    if (def) {
      title = def.name;
      icon = def.icon || '🤖';
      category = 'Smart-Helfer';
      desc = def.desc;
    }
  } else if (!title && (interact === 'unlock_kitchen' || interact === 'unlock_garden' || interact === 'unlock_loft' || interact === 'unlockLoft' || interact === 'unlock_bedroom' || interact === 'unlock_atelier')) {
    const rId = interact === 'unlockLoft' ? 'loft' : interact.replace(/^unlock_/, '');
    const rMeta = ROOMS[rId];
    if (rMeta) {
      title = `🔒 ${rMeta.name}`;
      icon = rMeta.icon || '🔒';
      category = `Freischalten · ${rMeta.unlockCost} 🪙`;
      desc = rMeta.description || 'Klicken, um dieses neue Zimmer freizuschalten!';
    }
  } else if (!title && interact === 'mysteryParcel') {
    title = 'Geheimnisvolles Paket';
    icon = '📦';
    category = 'Live-Event';
    desc = 'Ein bunt verschnürtes Überraschungs-Paket vor deiner Haustür – zum Öffnen klicken!';
  } else if (!title && interact === 'mischiefProp') {
    const kind = meta.propKind || info.kind;
    if (kind === 'glass') {
      title = 'Umgekipptes Glas';
      icon = '🥛';
      desc = 'Ups, hier wurde geschubst! Zum Aufstellen & Aufwischen klicken.';
    } else if (kind === 'kibbleMess') {
      title = 'Futter-Krümel in der Küche';
      icon = '🧹';
      desc = 'Hier war großer Napf-Wirbel – klicken zum Zusammenfegen!';
    } else if (kind === 'mudPrints') {
      title = 'Schlamm-Pfotenabdrücke';
      icon = '🐾';
      desc = 'Mit nassen Pfoten aus dem Garten hereingetappt – klicken zum Aufwischen!';
    } else {
      title = 'Kleines Rasen-Loch';
      icon = '🕳️';
      desc = 'Hier wurde fleißig gebuddelt! Zum Glattstreichen klicken.';
    }
    category = 'Aufräumen';
  }
  if (!title) return null;

  const pills = [];
  if (interact === 'tv') {
    pills.push({
      icon: sim.tvOn ? '🐠' : '💤',
      label: sim.tvOn ? 'Aquarium aktiv' : 'Ausgeschaltet',
      tone: sim.tvOn ? 'good' : ''
    });
  } else if (interact === 'bowl') {
    const foodPct = Math.round((sim.bowls?.food ?? 1) * 100);
    const waterPct = Math.round((sim.bowls?.water ?? 1) * 100);
    pills.push(
      { icon: '🍲', label: `Futter ${foodPct}%`, tone: foodPct < 30 ? 'low' : foodPct < 55 ? 'warn' : 'good' },
      { icon: '💧', label: `Wasser ${waterPct}%`, tone: waterPct < 30 ? 'low' : waterPct < 55 ? 'warn' : 'good' }
    );
  } else if (interact === 'litter') {
    const dirty = (sim.litterDirt || 0) >= 0.25;
    pills.push({
      icon: dirty ? '🧹' : '✨',
      label: dirty ? 'Bitte säubern!' : 'Blitzsauber',
      tone: dirty ? 'warn' : 'good'
    });
  } else if (interact === 'musicbox') {
    const active = Boolean(sim.loftMusicBoxActive);
    pills.push({
      icon: active ? '🎵' : '💤',
      label: active ? 'Spielt Melodie' : 'Pausiert',
      tone: active ? 'good' : ''
    });
  } else if (interact === 'loftMobile') {
    pills.push({
      icon: '🧶',
      label: 'Zum Anstoßen klicken',
      tone: 'highlight'
    });
  } else if (interact === 'secretCloset') {
    pills.push({
      icon: '🧦',
      label: 'Klicken zum Stöbern',
      tone: 'highlight'
    });
  } else if (interact === 'bubbleMachine') {
    const active = Boolean(sim.bubbleMachineActive);
    pills.push({
      icon: '🫧',
      label: active ? 'Blasen sprudeln!' : 'Starten',
      tone: active ? 'good' : 'highlight'
    });
  } else if (interact === 'starTelescope') {
    pills.push({
      icon: '✨',
      label: 'In den Himmel spähen',
      tone: 'highlight'
    });
  } else if (interact === 'roomLight') {
    const isOn = sim.roomLights ? sim.roomLights[meta.lightRoom] !== false : true;
    pills.push({
      icon: isOn ? '💡' : '🌙',
      label: isOn ? 'Licht an · Ausschalten' : 'Licht aus · Einschalten',
      tone: isOn ? 'highlight' : ''
    });
  } else if (interact === 'machine') {
    const machineId = meta.machineId || info.machineId;
    const lvl = Number(sim.machines?.[machineId]) || 0;
    pills.push(
      { icon: lvl >= 3 ? '🌟' : '🤖', label: lvl >= 3 ? 'St. 3 MAX ★' : `Stufe ${lvl}/3`, tone: lvl >= 1 ? 'good' : '' },
      { icon: '🛠️', label: 'Klicken für Upgrades', tone: 'highlight' }
    );
  } else if (interact === 'mysteryParcel') {
    pills.push({
      icon: '🎁',
      label: 'Paket öffnen!',
      tone: 'highlight'
    });
  } else if (interact === 'mischiefProp') {
    const isKitchenMess = meta.propKind === 'kibbleMess' || meta.propKind === 'mudPrints';
    pills.push({
      icon: '✨',
      label: isKitchenMess ? 'Aufräumen (+5 🪙)' : 'Aufräumen (+4 🪙)',
      tone: 'highlight'
    });
  }

  return {
    id: `house:${info.id || meta.uid || title}`,
    icon,
    title,
    category,
    line1: desc,
    pills
  };
}

function extractHoverMeta(object) {
  let obj = object;
  let merged = null;
  while (obj) {
    const ud = obj.userData;
    if (ud && (ud.hoverInfo || ud.interact || ud.itemId || ud.visitorId || ud.walkerId || ud.npcId)) {
      if (!merged) merged = {};
      if (!merged.hoverInfo && ud.hoverInfo) merged.hoverInfo = ud.hoverInfo;
      if (!merged.interact && ud.interact) merged.interact = ud.interact;
      if (!merged.itemId && ud.itemId) merged.itemId = ud.itemId;
      if (!merged.uid && ud.uid) merged.uid = ud.uid;
      if (!merged.visitorId && ud.visitorId) merged.visitorId = ud.visitorId;
      if (!merged.walkerId && ud.walkerId) merged.walkerId = ud.walkerId;
      if (!merged.npcId && ud.npcId) merged.npcId = ud.npcId;
      if (!merged.propId && ud.propId) merged.propId = ud.propId;
      if (!merged.propKind && (ud.propKind || ud.kind)) merged.propKind = ud.propKind || ud.kind;
      if (!merged.machineId && ud.machineId) merged.machineId = ud.machineId;
      if (!merged.lightRoom && ud.lightRoom) merged.lightRoom = ud.lightRoom;
      if (merged.hoverInfo) break;
    }
    obj = obj.parent;
  }
  return merged;
}

function pickHoverInspect(clientX, clientY, includeHouseObjects = false) {
  // Priorität 1: Tiere
  const petHit = pickPet(clientX, clientY);
  if (petHit) {
    const pet = sim.getPetById(petHit.petId);
    if (pet) return buildPetHoverData(pet);
  }

  // Priorität 2: Funkelnde Garten-Schätze (in allen Modi!)
  setRayFromClient(clientX, clientY);
  const treasures = effects.getTreasureObjects();
  if (treasures.length) {
    const tHits = raycaster.intersectObjects(treasures, true);
    if (tHits.length) {
      return {
        id: 'treasure',
        icon: '🪙',
        title: 'Garten-Schatz',
        category: 'Sammeln',
        line1: 'Funkelnder Fund im Garten – klicken zum Einsammeln!',
        pills: [{ icon: '✨', label: '+Pfoten-Taler', tone: 'highlight' }]
      };
    }
  }

  // Priorität 3: Nachbarn & Briefkasten
  const nbTargets = neighborhood.getHoverTargets
    ? neighborhood.getHoverTargets()
    : (neighborhood.getInteractables ? neighborhood.getInteractables() : []);
  if (nbTargets.length) {
    const nbHits = raycaster.intersectObjects(nbTargets, true);
    for (const hit of nbHits) {
      if (!hit.object.visible) continue;
      const meta = extractHoverMeta(hit.object);
      const data = buildNeighborhoodHoverData(meta, includeHouseObjects);
      if (data) return data;
    }
  }

  // Priorität 4: Haus-Objekte & Möbel (nur im Schauen-Modus oder explizit angefordert)
  if (includeHouseObjects) {
    const houseTargets = house.getHoverTargets
      ? house.getHoverTargets()
      : house.getInteractables();
    if (houseTargets.length) {
      const hHits = raycaster.intersectObjects(houseTargets, true);
      for (const hit of hHits) {
        if (!hit.object.visible) continue;
        const meta = extractHoverMeta(hit.object);
        const data = buildHouseHoverData(meta);
        if (data) return data;
      }
    }
  }

  return null;
}

let lastHoverRaycastTime = 0;
let lastHoverData = null;
let lastHoverAnchor = { x: 0, y: 0 };
let hoverLingerUntil = 0;
let lastHoverLiveRefreshAt = 0;

function clearDesktopHover(force = true) {
  lastHoverData = null;
  hoverLingerUntil = 0;
  let cursorChanged = false;
  if (isHoverInspecting) {
    isHoverInspecting = false;
    cursorChanged = true;
  }
  if (isHoverClickable) {
    isHoverClickable = false;
    cursorChanged = true;
  }
  if (cursorChanged) {
    updateCanvasCursor();
  }
  hud.hideHoverTooltip(force);
}

function getHoverLingerMs(info) {
  if (!info) return 0;
  const isMoving = info.kind === 'pet' || info.kind === 'neighbor';
  if (activeTool === 'camera') {
    return isMoving ? 2600 : 1100;
  }
  return isMoving ? 1400 : 700;
}

function updateDesktopHover(clientX, clientY, force = false) {
  const introEl = document.getElementById('intro-backdrop');
  const celebEl = document.getElementById('celebration-backdrop');
  const uiBlocking =
    !document.getElementById('modal-backdrop').hidden ||
    !document.getElementById('pet-drawer').hidden ||
    Boolean(hud.isRadialMenuOpen?.()) ||
    Boolean(introEl && !introEl.hidden) ||
    Boolean(celebEl && !celebEl.hidden);
  if (isPointerDown || placingItemId || uiBlocking || hud.cozyMode) {
    clearDesktopHover(true);
    return;
  }

  const now = performance.now();
  if (!force && now - lastHoverRaycastTime < 45) {
    if (lastHoverData && isHoverInspecting) {
      lastHoverAnchor = { x: clientX, y: clientY };
      hud.updateHoverTooltip(lastHoverData, clientX, clientY);
    }
    return;
  }
  lastHoverRaycastTime = now;

  const includeHouse = activeTool === 'camera';
  const info = pickHoverInspect(clientX, clientY, includeHouse);
  const interHit = pickInteractable(clientX, clientY);
  const furnClickable = activeTool === 'pet' ? Boolean(pickFurniture(clientX, clientY)) : false;
  const nextClickable = Boolean((interHit && interHit.interact && interHit.interact !== 'furniture') || furnClickable);
  const prevClickable = isHoverClickable;
  isHoverClickable = nextClickable;

  if (info) {
    lastHoverData = info;
    lastHoverAnchor = { x: clientX, y: clientY };
    hoverLingerUntil = now + getHoverLingerMs(info);
    lastHoverLiveRefreshAt = now;
    hud.updateHoverTooltip(info, clientX, clientY);
    const nextInspect = activeTool === 'camera' && !nextClickable;
    if (isHoverInspecting !== nextInspect || prevClickable !== nextClickable) {
      isHoverInspecting = nextInspect;
      updateCanvasCursor();
    }
  } else if (lastHoverData && now < hoverLingerUntil) {
    // Sanftes Nachleuchten: Tooltip bleibt ruhig an Ort und Stelle stehen, damit man auch bei
    // laufenden Tieren / Passanten in Ruhe zu Ende lesen kann!
    if (isHoverInspecting || prevClickable !== nextClickable) {
      isHoverInspecting = false;
      updateCanvasCursor();
    }
  } else {
    lastHoverData = null;
    hoverLingerUntil = 0;
    hud.hideHoverTooltip(false);
    if (isHoverInspecting || prevClickable !== nextClickable) {
      isHoverInspecting = false;
      updateCanvasCursor();
    }
  }
}

function executeSpecialInteractable(inter) {
  const handled = _executeSpecialInteractableCore(inter);
  if (handled && activeTool !== 'camera' && !sim.carriedPetId) {
    setActiveTool('camera', { silent: true });
  }
  return handled;
}

function _executeSpecialInteractableCore(inter) {
  if (!inter || !inter.interact) return false;
  if (inter.interact === 'treasure') {
    sim.collectTreasure(inter.treasureId);
    return true;
  }
  if (inter.interact === 'bowl') {
    const res = sim.refillBowls();
    if (res && res.alreadyFull) {
      sound.playPop();
      hud.toast('🍲 Beide Näpfe sind bereits randvoll!');
      hud.refreshAll();
      return true;
    }
    sound.playCrunch();
    effects.spawnSparkles([1.8, 0.45, -2.0], 8, '#ffd966');
    hud.toast(res && res.coins > 0 ? `🍲 Näpfe frisch aufgefüllt! +${res.coins} 🪙` : '🍲 Näpfe frisch nachgefüllt!', res?.coins > 0 ? 'reward' : undefined);
    hud.refreshAll();
    return true;
  }
  if (inter.interact === 'tv') {
    sim.toggleTv();
    sound.playPop();
    hud.toast(sim.tvOn ? '🐠 Aquarium-TV eingeschaltet!' : '📺 Aquarium-TV ausgeschaltet.');
    return true;
  }
  if (inter.interact === 'litter') {
    const res = sim.cleanLitter ? sim.cleanLitter() : null;
    sound.playPop();
    effects.spawnSparkles([5.1, 0.45, -2.05], 10, '#8fe3b5');
    if (res && res.coins > 0) {
      hud.toast(`🧹 Katzenklo frisch gemacht! +${res.coins} 🪙`, 'reward');
    } else {
      hud.toast('🧹 Das Katzenklo ist bereits blitzsauber!');
    }
    hud.refreshAll();
    return true;
  }
  if (inter.interact === 'roomLight' && inter.lightRoom) {
    const roomId = inter.lightRoom;
    const res = sim.toggleRoomLight?.(roomId);
    const isOn = typeof res === 'boolean'
      ? res
      : (typeof res?.on === 'boolean' ? res.on : Boolean(sim.roomLights?.[roomId]));
    sound.playPop();
    house.setRoomLights?.(sim.roomLights || { loft: true, bedroom: true, atelier: true });
    const roomName = ROOMS[roomId]?.name || roomId;
    hud.toast(isOn ? `💡 Licht im ${roomName} eingeschaltet!` : `🌙 Licht im ${roomName} ausgeschaltet!`);
    hud.refreshAll();
    return true;
  }
  if (inter.interact === 'unlock_kitchen') {
    sound.playPop();
    hud.openModal('unlockRoom', 'kitchen');
    return true;
  }
  if (inter.interact === 'unlock_garden') {
    sound.playPop();
    hud.openModal('unlockRoom', 'garden');
    return true;
  }
  if (inter.interact === 'unlock_loft' || inter.interact === 'unlockLoft') {
    sound.playPop();
    hud.openModal('unlockRoom', 'loft');
    return true;
  }
  if (inter.interact === 'unlock_bedroom') {
    sound.playPop();
    hud.openModal('unlockRoom', 'bedroom');
    return true;
  }
  if (inter.interact === 'unlock_atelier') {
    sound.playPop();
    hud.openModal('unlockRoom', 'atelier');
    return true;
  }
  if (inter.interact === 'machine') {
    sound.playPop();
    hud.openSheet('decorate', 'machines');
    return true;
  }
  if (inter.interact === 'loftMobile') {
    lastMobileFxMs = performance.now();
    focusCloseUpIfOverview(-5.25, 5.05, 0.55, { dist: 9.2, roomId: 'loft' });
    sim.triggerLoftMobile?.();
    house.triggerLoftMobileSwing?.(1.1);
    sound.playMobileJingle?.();
    effects.spawnSparkles([-5.25, 5.05, 0.55], 7, '#ffcf86');
    hud.toast('🧶 Feder-Spielbogen angestoßen! Schau mal, wer neugierig wird.');
    return true;
  }
  if (inter.interact === 'musicbox') {
    lastMusicBoxFxMs = performance.now();
    focusCloseUpIfOverview(0.75, 4.95, -1.75, { dist: 9.2, roomId: 'loft' });
    const res = sim.toggleLoftMusicBox?.();
    const active = Boolean(res?.active ?? sim.loftMusicBoxActive);
    house.setMusicBoxActive?.(active);
    if (active) {
      sound.playMusicBoxChime?.();
      spawnMusicNotes([0.75, 4.95, -1.75], 4);
      hud.toast('🎵 Die Dachboden-Spieluhr spielt eine verträumte Melodie!');
    } else {
      sound.playPop();
      hud.toast('🎵 Dachboden-Spieluhr pausiert.');
    }
    return true;
  }
  if (inter.interact === 'secretCloset') {
    const res = sim.triggerSecretCloset?.();
    house.pulseSecretCloset?.();
    const pt = inter.point || { x: -7.5, y: 9.2, z: -1.8 };
    focusCloseUpIfOverview(pt.x, pt.y ?? 9.2, pt.z, { dist: 9.2, roomId: 'bedroom' });
    effects.spawnSparkles([pt.x, (pt.y ?? 9.2) + 0.3, pt.z], 14, '#ffe07d');
    sound.playBell();
    if (res?.coins > 0) {
      hud.bumpCurrency('coins');
      const sc = projectToScreen(pt.x, (pt.y ?? 9.2) + 0.7, pt.z);
      if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, `+${res.coins} 🪙`, 'coin');
    }
    const msg = res?.message || res?.text || '🧦 Geheimnisvoller Socken-Schrank! Eine kuschelige Glückssocke purzelt heraus!';
    hud.toast(msg, res?.coins > 0 ? 'reward' : 'normal');
    hud.refreshAll();
    return true;
  }
  if (inter.interact === 'bubbleMachine') {
    const res = sim.triggerBubbleMachine?.();
    const active = res?.active !== undefined ? Boolean(res.active) : Boolean(sim.bubbleMachineActive ?? true);
    house.setBubbleMachineActive?.(active);
    const pt = inter.point || { x: 2.35, y: 9.1, z: -1.35 };
    focusCloseUpIfOverview(pt.x, pt.y ?? 9.1, pt.z, { dist: 9.2, roomId: 'atelier' });
    effects.spawnSoapBubbles?.([pt.x, (pt.y ?? 9.1) + 0.35, pt.z], 10);
    sound.playPop();
    const msg = res?.message || res?.text || (active
      ? '🫧 Seifenblasen-Maschine gestartet! Schillernde Blasen tanzen durch das Atelier!'
      : '🫧 Seifenblasen-Maschine pausiert.');
    hud.toast(msg, active ? 'reward' : 'normal');
    hud.refreshAll();
    return true;
  }
  if (inter.interact === 'starTelescope') {
    const res = sim.triggerStarTelescope?.();
    const pt = inter.point || { x: 3.9, y: 9.4, z: -1.4 };
    focusCloseUpIfOverview(pt.x, pt.y ?? 9.4, pt.z, { dist: 9.2, roomId: 'atelier' });
    effects.spawnSparkles([pt.x, (pt.y ?? 9.4) + 0.4, pt.z], 16, '#b8d8ff');
    sound.playBell();
    if (res?.coins > 0) {
      hud.bumpCurrency('coins');
      const sc = projectToScreen(pt.x, (pt.y ?? 9.4) + 0.75, pt.z);
      if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, `+${res.coins} 🪙`, 'coin');
    }
    const poeticFallback = [
      '🔭 Durch das Messing-Teleskop glitzert das Sternbild des Großen Schnurrbären!',
      '🔭 Am Horizont zieht eine kleine Sternschnuppe über die Dächer der Schnurr-Allee!',
      '🔭 Du entdeckst den silbernen Pfoten-Nebel – ein stiller Moment voller Magie!',
      '🔭 Über den Baumkronen schwebt ein leuchtender Mondhof wie aus einem Bilderbuch!'
    ];
    const msg = res?.message || res?.text || poeticFallback[Math.floor(Math.random() * poeticFallback.length)];
    hud.toast(msg, 'reward');
    hud.refreshAll();
    return true;
  }
  if (inter.interact === 'townAnimal') {
    const res = sim.interactWithTownAnimal?.(inter.animalKind);
    const pt = inter.point || (res ? { x: res.x ?? 0, y: res.y ?? 1.2, z: res.z ?? 5.5 } : null);
    if (res?.ok) {
      if (pt) {
        effects.spawnSparkles([pt.x, (pt.y ?? 1.0) + 0.45, pt.z], 12, '#ffe07d');
        const sc = projectToScreen(pt.x, (pt.y ?? 1.0) + 0.9, pt.z);
        if (sc.visible && res.coins > 0) hud.spawnFloatingText(sc.x, sc.y, `+${res.coins} 🪙`, 'coin');
      }
      if (res.coins > 0) hud.bumpCurrency('coins');
      if (res.message) hud.toast(res.message, 'reward');
      hud.refreshAll();
    } else {
      playTownSound(inter.animalKind, pt?.x, pt?.y, pt?.z);
      if (res?.message) hud.toast(res.message);
    }
    return true;
  }
  if (inter.interact === 'neighborhoodShop') {
    const res = sim.requestNeighborhoodShopGoodie?.(inter.shopId);
    const pt = inter.point || { x: 0, y: 1.5, z: 4.5 };
    if (res?.ok) {
      const shopFocusMap = {
        bakery: { x: -7.5, y: 1.0, z: 3.8, dist: 16.5 },
        iceCream: { x: -9.5, y: 1.0, z: 4.5, dist: 17.5 },
        florist: { x: 20.5, y: 1.0, z: 3.5, dist: 17.5 }
      };
      const sf = shopFocusMap[inter.shopId] || {
        x: Number.isFinite(pt?.x) ? pt.x : 0,
        y: 1.0,
        z: Number.isFinite(pt?.z) ? pt.z : 4.2,
        dist: 16.5
      };
      cameraRig.focusWorldPoint(sf.x, sf.y, sf.z, { dist: sf.dist });
      hud.setActiveViewPill('overview');
      hud.setActivePetIndicator(null);
      sound.playBell();
      effects.spawnSparkles([pt.x, (pt.y ?? 1.2) + 0.6, pt.z], 14, '#ffe07d');
      hud.toast(
        res.message || `${res.icon || '🎁'} ${res.senderName || 'Jemand'} macht sich mit einer Überraschung auf den Weg!`,
        'reward'
      );
      hud.refreshAll();
    } else {
      sound.playPop();
      hud.toast(res?.message || '🥐 Gerade wird noch vorbereitet – schau gleich wieder vorbei!');
    }
    return true;
  }
  if (inter.interact === 'mailbox') {
    const res = sim.collectMailbox?.();
    const mailText =
      res?.text ||
      res?.message ||
      res?.letter?.text ||
      res?.mail?.text ||
      res?.title ||
      res?.letter?.title ||
      '';
    const hasMail = Boolean(
      res &&
      res.ok !== false &&
      res.empty !== true &&
      res.hasMail !== false &&
      (mailText || res.coins > 0 || res.bells > 0 || res.letter || res.mail || res.collected || res === true)
    );
    if (hasMail) {
      focusMailboxPoint(9.5);
      neighborhood.triggerMailboxOpen?.();
      sound.playBell();
      effects.spawnSparkles([6.15, 1.15, 5.7], 12, '#ffe07d');
      const rewards = [];
      if (res?.coins > 0) {
        hud.bumpCurrency('coins');
        rewards.push(`+${res.coins} 🪙`);
      }
      if (res?.bells > 0) {
        hud.bumpCurrency('bells');
        rewards.push(`+${res.bells} 🔔`);
      }
      const rewardSuffix = rewards.length ? ` (${rewards.join(' · ')})` : '';
      const body = mailText || 'Liebe Grüße aus der Schnurr-Allee!';
      hud.toast(`✉️ ${body}${rewardSuffix}`, 'reward');
      if (rewards.length) {
        const sc = projectToScreen(6.15, 1.55, 5.7);
        if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, rewards.join(' '), 'coin');
      }
      hud.refreshAll();
    } else {
      sound.playPop();
      hud.toast('📮 Noch keine neue Post – Opa Emil kommt bald vorbei!');
    }
    return true;
  }
  if (inter.interact === 'mysteryParcel') {
    handleClaimHouseEvent('mysteryParcel');
    return true;
  }
  if (inter.interact === 'mischiefProp') {
    const res = sim.tidyMischiefProp?.(inter.propId);
    if (res?.ok) {
      sound.playPop();
      const pt = inter.point;
      const kind = res.kind || inter.propKind;
      const defaultCoins = kind === 'kibbleMess' || kind === 'mudPrints' ? 5 : 4;
      const coinAmt = typeof res.coins === 'number' ? res.coins : defaultCoins;
      if (pt) {
        if (kind === 'kibbleMess') {
          effects.spawnSparkles([pt.x, (pt.y ?? 0) + 0.35, pt.z], 8, '#ffd966');
          effects.spawnSparkles([pt.x, (pt.y ?? 0) + 0.4, pt.z], 6, '#8fe3b5');
        } else if (kind === 'mudPrints') {
          effects.spawnSparkles([pt.x, (pt.y ?? 0) + 0.35, pt.z], 12, '#9ee8ff');
        } else {
          effects.spawnSparkles([pt.x, (pt.y ?? 0) + 0.35, pt.z], 10, '#8fe3b5');
        }
        if (coinAmt > 0) {
          const sc = projectToScreen(pt.x, (pt.y ?? 0) + 0.75, pt.z);
          if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, `+${coinAmt} 🪙`, 'coin');
        }
      }
      let toastMsg;
      if (kind === 'glass') {
        toastMsg = `🥛 Glas wieder aufgestellt & aufgewischt! +${coinAmt} 🪙`;
      } else if (kind === 'kibbleMess') {
        toastMsg = '🧹 Futter-Krümel zusammengefegt – Küche blitzt wieder! +' + (res.coins || 5) + ' 🪙';
      } else if (kind === 'mudPrints') {
        toastMsg = '🧽 Schlamm-Pfotenabdrücke sauber weggewischt! +' + (res.coins || 5) + ' 🪙';
      } else {
        toastMsg = `🌿 Rasen-Loch wieder schön glatt gemacht! +${coinAmt} 🪙`;
      }
      hud.toast(toastMsg, 'reward');
      if (coinAmt > 0) hud.bumpCurrency('coins');
      syncMischiefPropsIfNeeded(true);
      hud.refreshAll();
    }
    return true;
  }
  if (inter.interact === 'visitor') {
    const res = sim.greetNeighborhoodVisitor?.(inter.visitorId);
    sound.playPop();
    effects.spawnHearts([inter.point.x, 1.2, inter.point.z], 5);
    const visitorName = res?.visitorName || res?.name || inter.visitorName || 'Dein Nachbar';
    const greeting = res?.text || res?.message || res?.reply || `${visitorName} winkt dir fröhlich über den Gartenzaun zu!`;
    const coinSuffix = res?.coins > 0 ? ` (+${res.coins} 🪙)` : '';
    if (res?.coins > 0) {
      hud.bumpCurrency('coins');
      const sc = projectToScreen(inter.point.x, 1.65, inter.point.z);
      if (sc.visible) hud.spawnFloatingText(sc.x, sc.y, `+${res.coins} 🪙`, 'coin');
    }
    hud.toast(`👋 ${greeting}${coinSuffix}`, res?.coins > 0 ? 'reward' : 'normal');
    hud.refreshAll();
    return true;
  }
  return false;
}

function selectToolQuick(toolId, { silent = false } = {}) {
  const t = TOOLS.find((x) => x.id === toolId);
  if (!t) return;
  sound.unlock();
  setActiveTool(toolId, { silent });
}

function tryFindHiddenPetAtClick(clientX, clientY) {
  const hide = sim.activeHideAndSeek;
  if (!hide || typeof sim.tryFindHiddenPet !== 'function') return false;
  if (typeof hide.expiresAt === 'number' && hide.expiresAt <= sim.time) return false;

  // 1. Direkt auf das versteckte Tier geklickt?
  const petHit = pickPet(clientX, clientY);
  if (petHit && petHit.petId === hide.petId) {
    const res = sim.tryFindHiddenPet(hide.x, hide.y ?? 0, hide.z, hide.room, petHit.petId);
    if (res?.ok || res?.found) return true;
  }

  // 2. Nahe am projizierten Versteck auf dem Bildschirm getippt?
  const hideY = typeof hide.y === 'number' ? hide.y : (ROOMS[hide.room]?.floorY ?? 0);
  const proj = projectToScreen(hide.x, hideY + 0.45, hide.z);
  if (proj.visible && Math.hypot(clientX - proj.x, clientY - proj.y) <= 68) {
    const res = sim.tryFindHiddenPet(hide.x, hideY, hide.z, hide.room, hide.petId);
    if (res?.ok || res?.found) return true;
  }

  // 3. Auf Möbel/Boden direkt am Versteck im selben Raum geklickt?
  const furnHit = pickFurniture(clientX, clientY);
  if (furnHit?.point && Math.hypot(furnHit.point.x - hide.x, furnHit.point.z - hide.z) <= 1.55) {
    const res = sim.tryFindHiddenPet(furnHit.point.x, furnHit.point.y, furnHit.point.z, hide.room);
    if (res?.ok || res?.found) return true;
  }
  const floorHit = pickFloor(clientX, clientY);
  if (floorHit && floorHit.room === hide.room && Math.hypot(floorHit.point.x - hide.x, floorHit.point.z - hide.z) <= 1.45) {
    const res = sim.tryFindHiddenPet(floorHit.point.x, floorHit.point.y, floorHit.point.z, hide.room);
    if (res?.ok || res?.found) return true;
  }
  return false;
}

let isPointerDown = false;
let dragMode = null; // 'orbit' | 'pan' | 'stroke' | 'toy' | 'touch-pet'
let touchStrokePetId = null;
let touchDidRubPet = false;
let lastTouchPurrMs = 0;
let pointerStart = { x: 0, y: 0 };
let pointerPrev = { x: 0, y: 0 };
let pointerMoved = 0;
let pinchDist = null;
let pinchMid = null;
let activeTouchPointerId = null;
let lastClickTime = 0;
let lastClickPetId = null;
let lastFloorClickTime = 0;
let lastFloorClickRoom = null;
let strokeAccum = 0;
let lastStrokeClient = null;
let lastStrokeTime = 0;
const keysPressed = new Set();

window.addEventListener('keydown', (e) => {
  if (sceneManager.isOutingActive()) return;
  if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  const introEl = document.getElementById('intro-backdrop');
  if (introEl && !introEl.hidden) return;
  const celebEl = document.getElementById('celebration-backdrop');
  if (celebEl && !celebEl.hidden) return;
  const trainerEl = document.getElementById('trick-trainer-overlay');
  if (trainerEl && !trainerEl.hidden) return;
  keysPressed.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey) {
    cameraRig.resetView?.();
  }
  if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key >= '1' && e.key <= String(TOOLS.length)) {
    const rawUnlocked = typeof sim.getUnlockedToolIds === 'function' ? sim.getUnlockedToolIds() : null;
    const unlockedSet = rawUnlocked instanceof Set
      ? rawUnlocked
      : (Array.isArray(rawUnlocked) && rawUnlocked.length ? new Set(rawUnlocked) : null);
    const visibleTools = unlockedSet ? TOOLS.filter((t) => unlockedSet.has(t.id)) : TOOLS;
    const idx = Number(e.key) - 1;
    if (visibleTools[idx]) selectToolQuick(visibleTools[idx].id);
  }
});
window.addEventListener('keyup', (e) => {
  keysPressed.delete(e.key.toLowerCase());
});
window.addEventListener('blur', () => keysPressed.clear());
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function handlePetHoverStroke(clientX, clientY, isPressed) {
  if (placingItemId || (activeTool !== 'pet' && activeTool !== 'brush')) return false;
  const hit = pickPet(clientX, clientY);
  if (!hit) {
    lastStrokeClient = null;
    return false;
  }
  const now = performance.now();
  if (!lastStrokeClient) {
    lastStrokeClient = { x: clientX, y: clientY };
    lastStrokeTime = now;
    return true;
  }
  const dist = Math.hypot(clientX - lastStrokeClient.x, clientY - lastStrokeClient.y);
  const dt = Math.min(0.2, Math.max(0.016, (now - lastStrokeTime) / 1000));
  lastStrokeClient = { x: clientX, y: clientY };
  lastStrokeTime = now;

  // Sowohl gedrücktes Kraulen als auch sanftes Maus-Drüberstreichen zählt!
  if (dist > 3 && (isPressed || dist < 65)) {
    pulseStrokingCursor();
    strokeAccum += dist;
    if (strokeAccum > 24) {
      strokeAccum = 0;
      const pet = sim.getPetById(hit.petId);
      if (pet) {
        if (activeTool === 'brush') {
          sim.brushPet(pet.id, 0.35);
          extendContinuousToolTimer();
          effects.spawnSparkles([pet.x, pet.y + 0.65, pet.z], 4, '#fff1a8');
          sound.playPurr(0.45);
        } else {
          sim.strokePet(pet.id, isPressed ? 1.0 : 0.72, dt * 6);
          extendContinuousToolTimer();
          const sc = projectToScreen(pet.x, pet.y + 0.9, pet.z);
          if (sc.visible && Math.random() < 0.38) {
            hud.spawnFloatingText(sc.x + (Math.random() - 0.5) * 26, sc.y, '♥', 'heart');
          }
        }
      }
    }
  }
  return true;
}

let outingPointerDown = false;
let outingPointerPrev = { x: 0, y: 0 };
let outingPointerMoved = 0;

canvas.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (sceneManager.isOutingActive()) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    outingPointerDown = true;
    outingPointerPrev = { x: e.clientX, y: e.clientY };
    outingPointerMoved = 0;
    return;
  }
  if (pinchDist !== null) return;
  if (e.pointerType === 'touch') {
    if (activeTouchPointerId !== null && activeTouchPointerId !== e.pointerId) return;
    activeTouchPointerId = e.pointerId;
  }
  pointerDownButton = e.button;

  // Hover-Tooltip & offenes Kreis-Menü beim Klicken/Ziehen auf dem Canvas sofort schließen
  lastHoverData = null;
  isHoverInspecting = false;
  hud.hideHoverTooltip(true);
  closedRadialOnDown = Boolean(hud.isRadialMenuOpen?.());
  if (closedRadialOnDown) {
    hud.closeRadialMenu();
  }

  if (e.pointerType === 'touch') {
    showTouchRing(e.clientX, e.clientY);
  }

  const isTouchFirst = e.pointerType === 'touch' || window.innerWidth <= 1024;
  const isMobileToyTool = ['ball', 'treat', 'ribbon', 'laser'].includes(activeTool);

  // Tap-First Modus auf Touch & iPad/iPhone (<= 1024px) wenn kein Spielzeug aktiv ist:
  // - Auf Tier gedrückt ziehen -> direktes Kraulen mit Schnurren & Herzen!
  // - Kurz auf Tier tippen -> Popup-Kreis-Menü direkt am Tier!
  // - Auf Boden / Hintergrund ziehen -> butterweiches Kamera-Schwenken (Pan)!
  if (isTouchFirst && !placingItemId && !sim.carriedPetId && !isMobileToyTool) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isPointerDown = true;
    pointerStart = { x: e.clientX, y: e.clientY };
    pointerPrev = { x: e.clientX, y: e.clientY };
    pointerMoved = 0;
    strokeAccum = 0;
    lastStrokeClient = { x: e.clientX, y: e.clientY };
    lastStrokeTime = performance.now();
    touchDidRubPet = false;
    touchStrokePetId = null;

    const petHit = pickPet(e.clientX, e.clientY);
    if (petHit) {
      dragMode = 'touch-pet';
      touchStrokePetId = petHit.petId;
      updateCanvasCursor();
      return;
    }
    dragMode = 'pan';
    isDraggingCanvas = true;
    updateCanvasCursor();
    return;
  }

  // Im Schauen-Modus (🧭): Links-Drag / 1-Finger-Drag = direktes Kamera-Schwenken (Pan),
  // Rechtsklick / Alt+Links / Shift+Links = 3D-Orbit-Drehen!
  if (activeTool === 'camera' && !placingItemId) {
    if (e.button === 2 || (e.button === 0 && (e.altKey || e.shiftKey))) {
      isPointerDown = true;
      dragMode = 'orbit';
      pointerStart = { x: e.clientX, y: e.clientY };
      pointerPrev = { x: e.clientX, y: e.clientY };
      pointerMoved = 0;
      isDraggingCanvas = true;
      updateCanvasCursor();
      return;
    }
    if (e.button !== 0 && e.button !== 1 && e.pointerType === 'mouse') return;
    isPointerDown = true;
    dragMode = 'pan';
    pointerStart = { x: e.clientX, y: e.clientY };
    pointerPrev = { x: e.clientX, y: e.clientY };
    pointerMoved = 0;
    isDraggingCanvas = true;
    updateCanvasCursor();
    return;
  }

  // Rechtsklick, Mittelklick oder Shift+Linksklick = freies Kamera-Schwenken (Pan)
  if (e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)) {
    isPointerDown = true;
    dragMode = 'pan';
    pointerStart = { x: e.clientX, y: e.clientY };
    pointerPrev = { x: e.clientX, y: e.clientY };
    pointerMoved = 0;
    isDraggingCanvas = true;
    updateCanvasCursor();
    return;
  }
  if (e.button !== 0 && e.pointerType === 'mouse') return;

  isPointerDown = true;
  pointerStart = { x: e.clientX, y: e.clientY };
  pointerPrev = { x: e.clientX, y: e.clientY };
  pointerMoved = 0;
  lastStrokeClient = { x: e.clientX, y: e.clientY };
  lastStrokeTime = performance.now();

  if (placingItemId) {
    if (e.pointerType === 'touch') {
      // Beginnt der Finger direkt auf/nahe der 3D-Vorschau (< 75px), verschiebt er sie feinfühlig;
      // beginnt er abseits, scrollt/straft 1-Finger-Ziehen (> 12px) die Kamera frei durchs ganze Haus,
      // während ein kurzer 1-Finger-Tipp (< 12px) die Vorschau sofort an die angetippte Stelle setzt!
      const screenDist = getScreenDistToPlacementPreview(e.clientX, e.clientY);
      touchStartedNearPreview = screenDist < 75;
      touchTappedExistingPreview = Boolean(touchStartedNearPreview && placingValid);
      dragMode = touchStartedNearPreview ? 'place-drag' : 'place-pending';
      updateCanvasCursor();
      return;
    }

    // Desktop-Maus: kurzer Klick (< 12px) platziert sofort, Ziehen (> 12px) schwenkt Kamera frei!
    dragMode = 'place-mouse-pending';
    updateCanvasCursor();
    return;
  }

  if (activeTool === 'ribbon') {
    const floorHit = pickFloor(e.clientX, e.clientY);
    if (floorHit) {
      dragMode = 'toy';
      ribbonActive = true;
      ribbonPos.copy(floorHit.point);
      ribbonPos.y += 0.06;
      extendContinuousToolTimer();
      return;
    }
  } else if (activeTool === 'laser') {
    const laserHit = pickLaserSurface(e.clientX, e.clientY);
    if (laserHit) {
      dragMode = 'toy';
      laserActive = true;
      laserPos.copy(laserHit.point);
      laserNormal.copy(laserHit.normal);
      laserRoom = laserHit.room;
      laserOnSurface = Boolean(laserHit.onSurface);
      extendContinuousToolTimer();
      return;
    }
  }

  if (activeTool === 'pet' || activeTool === 'brush') {
    const petHit = pickPet(e.clientX, e.clientY);
    if (petHit) {
      dragMode = 'stroke';
      isStrokingCanvas = true;
      updateCanvasCursor();
      return;
    }
  }

  // Auf Touchscreens (iPad/iPhone): 1-Finger-Wischen im freien Raum = intuitives Scrollen/Strafen (Pan)!
  // Auf Desktop-Maus bleibt Links-Drag = 3D-Orbit (und Rechtsklick/Shift = Pan).
  dragMode = e.pointerType === 'touch' ? 'pan' : 'orbit';
  isDraggingCanvas = true;
  updateCanvasCursor();
});

canvas.addEventListener('pointermove', (e) => {
  if (sceneManager.isOutingActive()) {
    if (outingPointerDown) {
      outingPointerMoved += Math.hypot(e.clientX - outingPointerPrev.x, e.clientY - outingPointerPrev.y);
      outingPointerPrev = { x: e.clientX, y: e.clientY };
    }
    return;
  }
  if (pinchDist !== null) return;
  if (e.pointerType === 'touch' && activeTouchPointerId !== null && e.pointerId !== activeTouchPointerId) return;
  const dx = e.clientX - pointerPrev.x;
  const dy = e.clientY - pointerPrev.y;
  pointerPrev = { x: e.clientX, y: e.clientY };

  if (e.pointerType === 'touch' && isPointerDown) {
    moveTouchRing(e.clientX, e.clientY);
  }

  if (placingItemId) {
    if (e.pointerType === 'touch') {
      if (!isPointerDown) return;
      pointerMoved += Math.hypot(dx, dy);
      if (dragMode === 'place-pending') {
        if (pointerMoved > 12) {
          dragMode = 'pan';
          isDraggingCanvas = true;
          updateCanvasCursor();
          if (cameraRig.panScreen) cameraRig.panScreen(dx, dy);
          else cameraRig.pan(dx, dy);
        }
        return;
      }
      if (dragMode === 'pan') {
        if (cameraRig.panScreen) cameraRig.panScreen(dx, dy);
        else cameraRig.pan(dx, dy);
        return;
      }
      if (dragMode === 'place-drag') {
        if (pointerMoved > 12) {
          touchTappedExistingPreview = false;
          updatePlacementPreviewAt(e.clientX, e.clientY, { keepLastOnMiss: true });
        }
      }
      return;
    }
    if (isPointerDown) {
      pointerMoved += Math.hypot(dx, dy);
      if (dragMode === 'place-mouse-pending' && pointerMoved > 12) {
        dragMode = 'pan';
        isDraggingCanvas = true;
        updateCanvasCursor();
      }
      if (dragMode === 'pan') {
        if (cameraRig.panScreen) cameraRig.panScreen(dx, dy);
        else cameraRig.pan(dx, dy);
        return;
      }
    }
    updatePlacementPreviewAt(e.clientX, e.clientY, { keepLastOnMiss: true });
    return;
  }

  // Getragenes Tier samt leuchtender 3D-Dropzone über Möbel & Boden führen
  if (sim.carriedPetId && dragMode !== 'orbit' && dragMode !== 'pan') {
    const spot = pickPetDropSpot(e.clientX, e.clientY);
    updateCarriedPetDropPreview(spot);
    if (!isPointerDown) return;
  }

  if (isPointerDown) {
    pointerMoved += Math.hypot(dx, dy);
    if (dragMode === 'pan') {
      if (cameraRig.panScreen) cameraRig.panScreen(dx, dy);
      else cameraRig.pan(dx, dy);
      return;
    }
    if (dragMode === 'orbit') {
      cameraRig.orbit(dx, dy);
      return;
    }
    if (dragMode === 'touch-pet') {
      const pet = touchStrokePetId ? sim.getPetById(touchStrokePetId) : null;
      if (pet && pointerMoved > 10) {
        const now = performance.now();
        const overPet = pickPet(e.clientX, e.clientY);
        const proj = projectToScreen(pet.x, pet.y + 0.45, pet.z);
        const nearPetScreen = proj.visible && Math.hypot(e.clientX - proj.x, e.clientY - proj.y) < 110;
        if (overPet || nearPetScreen) {
          touchDidRubPet = true;
          isStrokingCanvas = true;
          strokeAccum += Math.hypot(dx, dy);
          if (strokeAccum > 26) {
            strokeAccum = 0;
            if (typeof sim.petAnimal === 'function') sim.petAnimal(pet.id);
            else sim.strokePet(pet.id, 1.0, 0.55);
            effects.spawnHearts([pet.x, pet.y + 0.78, pet.z], 3);
            if (now - lastTouchPurrMs > 520) {
              lastTouchPurrMs = now;
              if (pet.species === 'cat') sound.playPurr(0.35);
              else sound.playPetSound?.(pet.species, 'happy');
            }
            const sc = projectToScreen(pet.x, pet.y + 0.95, pet.z);
            if (sc.visible) {
              hud.spawnFloatingText(sc.x + (Math.random() - 0.5) * 26, sc.y, '♥', 'heart');
            }
          }
          return;
        }
        // Zieht der Finger weit weg vom Tier, weich ins Kamera-Panning übergehen
        if (!touchDidRubPet && pointerMoved > 38) {
          dragMode = 'pan';
          isDraggingCanvas = true;
          touchStrokePetId = null;
          updateCanvasCursor();
          if (cameraRig.panScreen) cameraRig.panScreen(dx, dy);
          else cameraRig.pan(dx, dy);
        }
      }
      return;
    }
    if (dragMode === 'stroke') {
      handlePetHoverStroke(e.clientX, e.clientY, true);
      return;
    }
    if (dragMode === 'toy') {
      const movedToy = Math.hypot(dx, dy) > 1.5;
      if (activeTool === 'ribbon') {
        const floorHit = pickFloor(e.clientX, e.clientY);
        if (floorHit) {
          ribbonActive = true;
          ribbonPos.copy(floorHit.point);
          ribbonPos.y += 0.06;
          if (movedToy) extendContinuousToolTimer();
        }
      } else if (activeTool === 'laser') {
        const laserHit = pickLaserSurface(e.clientX, e.clientY);
        if (laserHit) {
          laserActive = true;
          laserPos.copy(laserHit.point);
          laserNormal.copy(laserHit.normal);
          laserRoom = laserHit.room;
          laserOnSurface = Boolean(laserHit.onSurface);
          if (movedToy) extendContinuousToolTimer();
        } else {
          laserActive = false;
          laserOnSurface = false;
        }
      }
      return;
    }
  } else {
    // Sanftes Maus-Kraulen oder Band/Laser ohne gedrückte Maustaste
    const movedHover = Math.hypot(dx, dy) > 1.5;
    if (activeTool === 'ribbon') {
      const floorHit = pickFloor(e.clientX, e.clientY);
      if (floorHit) {
        ribbonActive = true;
        ribbonPos.copy(floorHit.point);
        ribbonPos.y += 0.06;
        if (movedHover) extendContinuousToolTimer();
      }
    } else if (activeTool === 'laser') {
      const laserHit = pickLaserSurface(e.clientX, e.clientY);
      if (laserHit) {
        laserActive = true;
        laserPos.copy(laserHit.point);
        laserNormal.copy(laserHit.normal);
        laserRoom = laserHit.room;
        laserOnSurface = Boolean(laserHit.onSurface);
        if (movedHover) extendContinuousToolTimer();
      } else {
        laserActive = false;
        laserOnSurface = false;
      }
    } else if (e.pointerType === 'mouse') {
      handlePetHoverStroke(e.clientX, e.clientY, false);
    }

    // Live-Hover-Inspektor auf Desktop (gedrosselt alle ~45ms)
    if (e.pointerType !== 'touch') {
      updateDesktopHover(e.clientX, e.clientY);
    }
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (sceneManager.isOutingActive()) {
    const wasOutingDown = outingPointerDown;
    const moved = outingPointerMoved;
    outingPointerDown = false;
    outingPointerMoved = 0;
    if (wasOutingDown && moved < 18) {
      setRayFromClient(e.clientX, e.clientY);
      sceneManager.handleCanvasClick(raycaster);
    }
    return;
  }
  if (e.pointerType === 'touch' && activeTouchPointerId !== null && e.pointerId !== activeTouchPointerId) return;
  activeTouchPointerId = null;
  const tapLimit = activeTool === 'camera' ? 7 : 10;
  const wasTap = pointerMoved < tapLimit;
  const prevDragMode = dragMode;
  isPointerDown = false;
  dragMode = null;
  isDraggingCanvas = false;
  isStrokingCanvas = false;
  hideTouchRing();
  updateCanvasCursor();
  if (activeTool === 'ribbon' && e.pointerType !== 'mouse') ribbonActive = false;
  if (activeTool === 'laser' && e.pointerType !== 'mouse') {
    laserActive = false;
    laserOnSurface = false;
  }

  if (placingItemId) {
    const wasPlaceTap = pointerMoved < 12;
    if (e.pointerType === 'touch') {
      const shouldConfirmExisting = Boolean(
        wasPlaceTap &&
        touchStartedNearPreview &&
        touchTappedExistingPreview &&
        placingValid
      );
      touchStartedNearPreview = false;
      touchTappedExistingPreview = false;
      if (shouldConfirmExisting) {
        confirmCurrentPlacement();
      } else if (wasPlaceTap) {
        const hitRes = updatePlacementPreviewAt(e.clientX, e.clientY, { keepLastOnMiss: true });
        if (hitRes) {
          if (placingValid) {
            sound.playPop();
            spawnTouchRipple(e.clientX, e.clientY, 'ball');
          } else if (placingSpotReason === 'room_not_allowed') {
            const item = SHOP_ITEMS.find((i) => i.id === placingItemId);
            sound.playPop();
            hud.toast(`Dieses Möbelstück passt besser in: ${getAllowedRoomNames(item).join(', ')}`);
          } else if (placingSpotReason === 'stairs_blocked' || placingSpotReason === 'doorway_blocked') {
            sound.playPop();
            hud.toast('🚫 Treppen & Durchgänge müssen für deine Tiere frei bleiben!');
          }
        }
      }
      return;
    }
    if (prevDragMode === 'place-mouse-pending' && wasPlaceTap) {
      const hitRes = updatePlacementPreviewAt(e.clientX, e.clientY, { keepLastOnMiss: true });
      if (hitRes) {
        confirmCurrentPlacement();
      }
    }
    return;
  }

  const dismissedRadial = closedRadialOnDown;
  closedRadialOnDown = false;

  // Kurzer Rechtsklick (button === 2 && pointerMoved < 6) -> sofort sauber zurück auf 'camera'
  if (e.button === 2 && pointerDownButton === 2 && pointerMoved < 6) {
    if (!sim.carriedPetId && activeTool !== 'camera') {
      setActiveTool('camera', { silent: true });
    }
    return;
  }

  if (!wasTap) return;
  if (dismissedRadial) return;

  // Wenn gerade ein Tier getragen wird: nächster Klick setzt es exakt auf der 3D-Dropzone ab!
  if (sim.carriedPetId) {
    const spot = pickPetDropSpot(e.clientX, e.clientY) || lastPetDropSpot;
    if (spot && spot.valid && ROOMS[spot.room] && sim.unlockedRooms.has(spot.room)) {
      dropCarriedPetAt(spot.room, spot.x, spot.z, spot.dropMeta, spot.y);
    } else {
      dropCarriedPetInPlace();
    }
    return;
  }

  // Aktives Versteckspiel: Klick aufs Versteck oder das versteckte Tier findet es sofort!
  if (sim.activeHideAndSeek && tryFindHiddenPetAtClick(e.clientX, e.clientY)) {
    return;
  }

  // Tap-First Modus auf Touch & iPad/iPhone (<= 1024px) wenn kein Spielzeug aktiv ist:
  const isTouchFirstUp = e.pointerType === 'touch' || window.innerWidth <= 1024;
  const isMobileToyToolUp = ['ball', 'treat', 'ribbon', 'laser'].includes(activeTool);
  if (isTouchFirstUp && !isMobileToyToolUp) {
    const rubbed = touchDidRubPet;
    const tappedPetId = touchStrokePetId;
    touchDidRubPet = false;
    touchStrokePetId = null;
    if (prevDragMode === 'touch-pet') {
      if (rubbed) return;
      if (tappedPetId && pointerMoved < 14) {
        openPetRadialMenu(tappedPetId, e.clientX, e.clientY);
      }
      return;
    }
    // 1. Direkte Raum-Interaktionen (Napf, Kistl, Lampe, 3D-Tür, Geheimschrank, Seifenblasen, Briefkasten)
    const inter = pickInteractable(e.clientX, e.clientY);
    if (inter && executeSpecialInteractable(inter)) {
      return;
    }
    // 2. Kurz auf ein Tier getippt -> Popup-Kreis-Menü direkt am Tier!
    const petHit = pickPet(e.clientX, e.clientY);
    if (petHit) {
      openPetRadialMenu(petHit.petId, e.clientX, e.clientY);
      return;
    }
    // 3. Auf ein 3D-Möbel getippt -> Möbel-Kreis-Menü!
    const furnHit = pickFurniture(e.clientX, e.clientY);
    if (furnHit) {
      openFurnitureRadialMenu(furnHit.furnitureUid, e.clientX, e.clientY);
      return;
    }
    hud.hideHoverTooltip(true);
    return;
  }

  // Im 🫳 Hochnehmen-Werkzeug: Klick auf Tier hebt es sanft hoch!
  if (activeTool === 'pickup') {
    const petHit = pickPet(e.clientX, e.clientY);
    if (petHit) {
      startCarryPet(petHit.petId);
      return;
    }
    const inter = pickInteractable(e.clientX, e.clientY);
    if (inter && executeSpecialInteractable(inter)) {
      return;
    }
    hud.toast('🫳 Tippe ein Tier an, um es sanft hochzunehmen!');
    return;
  }

  // Im 🧭 Schauen-Modus: sanftes Entdecken & freundliche Interaktionen ohne versehentliches Spielen!
  if (activeTool === 'camera') {
    // 1. Klickbare Interaktions-Objekte (Briefkasten, TV, Näpfe, Katzenklo, Schatz, Dachboden-Schild, Nachbar)
    const inter = pickInteractable(e.clientX, e.clientY);
    if (inter && executeSpecialInteractable(inter)) {
      return;
    }

    // 2. Tier angetippt / angeklickt -> zauberhaftes Tier-Kreis-Menü direkt rund ums Tier!
    const petHit = pickPet(e.clientX, e.clientY);
    if (petHit) {
      const pet = sim.getPetById(petHit.petId);
      if (pet) {
        openPetRadialMenu(pet.id, e.clientX, e.clientY);
        return;
      }
    }

    // 3. Aufgestelltes Möbelstück angetippt -> Objekt-Kreis-Menü (Schieben · Drehen · Raum · Weg)!
    const furnHit = pickFurniture(e.clientX, e.clientY);
    if (furnHit) {
      openFurnitureRadialMenu(furnHit.furnitureUid, e.clientX, e.clientY);
      return;
    }

    // 4. Sonstiges Deko-Detail / Nachbar bei Touch -> Inspektor-Karte für 3s anzeigen!
    if (e.pointerType === 'touch') {
      const inspectInfo = pickHoverInspect(e.clientX, e.clientY, true);
      if (inspectInfo) {
        hud.updateHoverTooltip(inspectInfo, e.clientX, e.clientY, {
          pinned: true,
          durationMs: 3000,
          abovePointer: true
        });
        sound.playPop();
        return;
      }
    }

    hud.hideHoverTooltip(true);
    return;
  }

  // 1. Wurf-Werkzeuge (Ball / Leckerli) mit Raycast-Tiefen-Priorität:
  //    Ist ein 3D-Interaktionsobjekt oder ein 3D-Möbelstück näher an der Kamera als der Boden dahinter,
  //    gewinnt das 3D-Objekt (führt Aktion aus bzw. öffnet Möbel-Kreis-Menü & kehrt still zu 'camera' zurück)!
  if (activeTool === 'ball' || activeTool === 'treat') {
    const floorHit = pickFloor(e.clientX, e.clientY);
    const interHit = pickInteractable(e.clientX, e.clientY);
    if (interHit && (!floorHit || interHit.distance <= floorHit.distance + 0.05)) {
      if (executeSpecialInteractable(interHit)) {
        return;
      }
    }
    const furnHit = pickFurniture(e.clientX, e.clientY);
    const furnItem = furnHit ? SHOP_ITEMS.find((i) => i.id === furnHit.itemId) : null;
    if (furnHit && !furnItem?.walkable && (!floorHit || furnHit.distance < floorHit.distance)) {
      setActiveTool('camera', { silent: true });
      openFurnitureRadialMenu(furnHit.furnitureUid, e.clientX, e.clientY);
      return;
    }
    if (activeTool === 'ball') {
      if (floorHit) {
        const from = cameraRig.camera.position.clone().lerp(floorHit.point, 0.45);
        from.y = Math.max(floorHit.point.y + 1.8, 2.2);
        effects.throwBall(from, floorHit.point);
        sim.markPlayerBallThrow?.();
        sound.playBounce();
        sim.recordQuestEvent('play', 1);
        if (e.pointerType === 'touch') spawnTouchRipple(e.clientX, e.clientY, 'ball');
        scheduleToolAutoReturn(450);
        return;
      }
    } else if (activeTool === 'treat') {
      if (floorHit) {
        const treatRes = sim.spawnTreatAt(floorHit.point.x, floorHit.point.y, floorHit.point.z, floorHit.room);
        if (treatRes && treatRes.ok === false && treatRes.reason === 'too_many_treats') {
          sound.playPop();
          hud.toast('🍤 Es liegen schon genug Leckerlis bereit – lass die Bande erstmal knuspern!');
          setActiveTool('camera', { silent: true });
          return;
        }
        const treatDest = new THREE.Vector3(
          treatRes?.x ?? floorHit.point.x,
          treatRes?.y ?? floorHit.point.y,
          treatRes?.z ?? floorHit.point.z
        );
        const from = cameraRig.camera.position.clone().lerp(treatDest, 0.45);
        from.y = Math.max(treatDest.y + 1.6, 2.0);
        effects.throwTreat(from, treatDest);
        sound.playPop();
        if (e.pointerType === 'touch') spawnTouchRipple(e.clientX, e.clientY, 'treat');
        scheduleToolAutoReturn(5000);
        return;
      }
    }
  }

  // 2. Einsammelbare Schätze & anklickbare Raumobjekte prüfen
  const inter = pickInteractable(e.clientX, e.clientY);
  if (inter && executeSpecialInteractable(inter)) {
    return;
  }

  // 3. Tier angetippt -> kraulen + bei Doppelklick oder im Overview sofort in 3D-Fokus!
  const petHit = pickPet(e.clientX, e.clientY);
  if (petHit) {
    const pet = sim.getPetById(petHit.petId);
    if (pet) {
      sim.strokePet(pet.id, 1.0, 0.45);
      extendContinuousToolTimer();
      const now = performance.now();
      const isDouble = lastClickPetId === pet.id && now - lastClickTime < 450;
      lastClickPetId = pet.id;
      lastClickTime = now;
      hud.setActivePetIndicator(pet);
      if (isDouble || cameraRig.getMode() === 'overview') {
        cameraRig.focusPet(pet.id, pet);
        sim.notifyPlayerFocus?.(pet.id, cameraRig.camera.position);
        hud.setActiveViewPill(pet.room);
        sim.recordQuestEvent('enter3d', 1);
      } else {
        sim.notifyPlayerFocus?.(pet.id, cameraRig.camera.position);
      }
      return;
    }
  }

  // 4. Im Streicheln-Modus: Tipp auf ein aufgestelltes Möbelstück öffnet direkt das Objekt-Kreis-Menü!
  if (activeTool === 'pet') {
    const furnHit = pickFurniture(e.clientX, e.clientY);
    if (furnHit) {
      openFurnitureRadialMenu(furnHit.furnitureUid, e.clientX, e.clientY);
      return;
    }
  }

  // 5. Im Overview: Doppelklick auf einen Raum taucht sanft in den 3D-Raum ein!
  if (cameraRig.getMode() === 'overview' && activeTool === 'pet') {
    const floorHit = pickFloor(e.clientX, e.clientY);
    if (floorHit && ROOMS[floorHit.room] && sim.unlockedRooms.has(floorHit.room)) {
      const now = performance.now();
      const isDoubleRoom = lastFloorClickRoom === floorHit.room && now - lastFloorClickTime < 450;
      lastFloorClickRoom = floorHit.room;
      lastFloorClickTime = now;
      if (isDoubleRoom) {
        cameraRig.focusRoom(floorHit.room);
        sim.notifyPlayerRoomChange?.(floorHit.room);
        hud.setActiveViewPill(floorHit.room);
        sound.playPop();
        sim.recordQuestEvent('enter3d', 1);
      }
    }
  }
});

canvas.addEventListener('pointercancel', (e) => {
  outingPointerDown = false;
  outingPointerMoved = 0;
  if (e.pointerType === 'touch' && activeTouchPointerId === e.pointerId) {
    activeTouchPointerId = null;
  }
  isPointerDown = false;
  dragMode = null;
  touchTappedExistingPreview = false;
  touchStartedNearPreview = false;
  touchDidRubPet = false;
  touchStrokePetId = null;
  closedRadialOnDown = false;
  isDraggingCanvas = false;
  isStrokingCanvas = false;
  ribbonActive = false;
  laserActive = false;
  laserOnSurface = false;
  hideTouchRing();
  hud.hideHoverTooltip(true);
  updateCanvasCursor();
});

canvas.addEventListener('pointerleave', () => {
  ribbonActive = false;
  laserActive = false;
  laserOnSurface = false;
  lastHoverData = null;
  isHoverInspecting = false;
  isStrokingCanvas = false;
  hideTouchRing();
  hud.hideHoverTooltip(true);
  updateCanvasCursor();
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (sceneManager.isOutingActive()) return;
  cameraRig.zoom(e.deltaY);
}, { passive: false });

// Echter Two-Finger-Pan (Strafen/Scrollen) + Pinch-Zoom gleichzeitig auf iPad/iPhone Touchscreens
canvas.addEventListener('touchstart', (e) => {
  if (sceneManager.isOutingActive()) {
    if (e.touches.length >= 2) e.preventDefault();
    return;
  }
  if (e.touches.length === 2) {
    e.preventDefault();
    const t0 = e.touches[0];
    const t1 = e.touches[1];
    pinchDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
    pinchMid = {
      x: (t0.clientX + t1.clientX) * 0.5,
      y: (t0.clientY + t1.clientY) * 0.5
    };
    activeTouchPointerId = null;
    isPointerDown = false;
    dragMode = null;
    touchTappedExistingPreview = false;
    touchStartedNearPreview = false;
    closedRadialOnDown = false;
    isDraggingCanvas = false;
    isStrokingCanvas = false;
    ribbonActive = false;
    laserActive = false;
    hideTouchRing();
    hud.hideHoverTooltip(true);
    hud.closeRadialMenu?.();
    updateCanvasCursor();
  }
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
  if (sceneManager.isOutingActive()) {
    e.preventDefault();
    return;
  }
  if (e.touches.length === 1) {
    // Verhindert Safari-Rubberband/Browser-Scrollen beim 1-Finger-Wischen auf dem 3D-Canvas
    e.preventDefault();
    return;
  }
  if (e.touches.length === 2) {
    e.preventDefault();
    const t0 = e.touches[0];
    const t1 = e.touches[1];
    const nextDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
    const nextMid = {
      x: (t0.clientX + t1.clientX) * 0.5,
      y: (t0.clientY + t1.clientY) * 0.5
    };
    if (pinchMid !== null) {
      const midDx = nextMid.x - pinchMid.x;
      const midDy = nextMid.y - pinchMid.y;
      if (Math.abs(midDx) > 0.25 || Math.abs(midDy) > 0.25) {
        cameraRig.panScreen?.(midDx, midDy);
      }
    }
    if (pinchDist !== null) {
      const delta = (pinchDist - nextDist) * 0.024;
      if (Math.abs(delta) > 0.002) {
        cameraRig.zoom(delta);
      }
    }
    pinchDist = nextDist;
    pinchMid = nextMid;
  }
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
  if (e.touches.length < 2) {
    pinchDist = null;
    pinchMid = null;
  }
  if (e.touches.length === 0) {
    activeTouchPointerId = null;
  }
});

canvas.addEventListener('touchcancel', () => {
  pinchDist = null;
  pinchMid = null;
  activeTouchPointerId = null;
});

window.addEventListener('resize', () => {
  applyRendererPixelRatio();
  renderer.setSize(window.innerWidth, window.innerHeight);
  cameraRig.resize(window.innerWidth, window.innerHeight);
  sceneManager.handleResize?.(window.innerWidth, window.innerHeight);
  refreshCanvasRect();
});

// 9. Haupt-Game-Loop (60 fps, stabiles dt)
let prevTime = performance.now();
let outingTime = 0;
let uiSyncTimer = 0;
let atmoSyncTimer = 0;
let mailSparkleTimer = 0;
let musicBoxNoteTimer = 0;
let lastSyncedMusicBoxActive = null;
let bubbleMachineTimer = 0;
let lastSyncedBubbleMachineActive = null;
let shootingStarTimer = 0;
const petSleepZzzTimers = new Map();

function collectNeighborhoodBubbles(nbState, simTime) {
  if (!nbState) return [];
  const bubbles = [];
  const seen = new Set();

  const pushEntity = (entity, fallbackId, defaultHeight = 1.85) => {
    if (!entity || entity.visible === false || entity.active === false) return;
    const speech = entity.speech;
    if (!speech || typeof speech.until !== 'number' || speech.until <= simTime) return;
    const id = entity.id || entity.visitorId || entity.name || fallbackId;
    if (seen.has(id)) return;
    seen.add(id);

    const px = typeof entity.x === 'number' ? entity.x : (entity.pos?.x ?? entity.position?.x);
    const pz = typeof entity.z === 'number' ? entity.z : (entity.pos?.z ?? entity.position?.z);
    if (typeof px !== 'number' || typeof pz !== 'number') return;
    const baseY = typeof entity.y === 'number' ? entity.y : (entity.pos?.y ?? entity.position?.y ?? 0);
    const height = typeof entity.bubbleHeight === 'number'
      ? entity.bubbleHeight
      : (entity.isChild ? 1.45 : defaultHeight);

    const sc = projectToScreen(px, baseY + height, pz);
    if (!sc.visible) return;
    bubbles.push({
      id,
      x: sc.x,
      y: sc.y,
      visible: sc.visible,
      icon: speech.icon || entity.icon || '',
      text: speech.text || speech.label || ''
    });
  };

  if (Array.isArray(nbState.visitors)) {
    nbState.visitors.forEach((v, i) => pushEntity(v, `visitor-${i}`, 1.6));
  }
  if (Array.isArray(nbState.pedestrians)) {
    nbState.pedestrians.forEach((p, i) => pushEntity(p, `ped-${i}`, 1.85));
  }
  if (Array.isArray(nbState.npcs)) {
    nbState.npcs.forEach((n, i) => pushEntity(n, `npc-${i}`, 1.8));
  }
  if (nbState.mailman) pushEntity(nbState.mailman, 'mailman', 1.9);
  if (nbState.postman) pushEntity(nbState.postman, 'postman', 1.9);
  if (nbState.emil) pushEntity(nbState.emil, 'emil', 1.9);
  if (nbState.roofBird) pushEntity(nbState.roofBird, 'roofBird', 0.65);
  if (nbState.strayCat) pushEntity(nbState.strayCat, 'strayCat', 0.95);
  if (nbState.dogWalker) {
    const dw = nbState.dogWalker;
    pushEntity(
      { ...dw, x: dw.barking && typeof dw.dogX === 'number' ? dw.dogX : dw.x, z: dw.barking && typeof dw.dogZ === 'number' ? dw.dogZ : dw.z },
      'dogWalker',
      dw.barking ? 1.15 : 1.9
    );
  }
  if (nbState.seasonScene?.active && nbState.seasonScene.speech) {
    pushEntity(
      { active: true, x: -0.8, y: 0, z: 12.2, speech: nbState.seasonScene.speech },
      `season-${nbState.seasonScene.season}`,
      1.65
    );
  }

  if (Array.isArray(nbState.speechBubbles)) {
    for (let i = 0; i < nbState.speechBubbles.length; i++) {
      const sb = nbState.speechBubbles[i];
      if (!sb || (typeof sb.until === 'number' && sb.until <= simTime)) continue;
      const id = sb.id || `nb-sb-${i}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const px = sb.x ?? sb.pos?.x;
      const py = sb.y ?? sb.pos?.y ?? 1.7;
      const pz = sb.z ?? sb.pos?.z;
      if (typeof px !== 'number' || typeof pz !== 'number') continue;
      const sc = projectToScreen(px, py, pz);
      if (!sc.visible) continue;
      bubbles.push({
        id,
        x: sc.x,
        y: sc.y,
        visible: sc.visible,
        icon: sb.icon || '',
        text: sb.text || sb.label || ''
      });
    }
  }

  return bubbles;
}

// Opt-in Live-Leistungsmessung (?perf=1) — 0 Overhead im Normalbetrieb
const PERF_ENABLED = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('perf') === '1';
const perfState = PERF_ENABLED
  ? {
      el: null,
      frameTimes: [],
      simMs: 0,
      worldMs: 0,
      renderMs: 0,
      hudMs: 0,
      totalMs: 0,
      maxTotalMs: 0,
      samples: 0,
      lastReportAt: 0,
      sceneStats: { meshes: 0, shadowCasters: 0, lights: 0, shadowLights: 0 },
      lastSceneScanAt: -10000
    }
  : null;

function updatePerfOverlay(now) {
  if (!perfState) return;
  if (!perfState.el) {
    const pre = document.createElement('pre');
    pre.id = 'perf-overlay';
    pre.style.cssText =
      'position:fixed;left:8px;bottom:84px;z-index:99999;margin:0;padding:8px 10px;' +
      'background:rgba(18,16,22,0.88);color:#e9ffdb;font:11px/1.38 ui-monospace,SFMono-Regular,Menlo,monospace;' +
      'border-radius:10px;border:1px solid rgba(255,255,255,0.18);pointer-events:none;white-space:pre;';
    document.body.appendChild(pre);
    perfState.el = pre;
  }
  if (now - perfState.lastSceneScanAt >= 2500) {
    perfState.lastSceneScanAt = now;
    let meshes = 0;
    let shadowCasters = 0;
    let lights = 0;
    let shadowLights = 0;
    scene.traverse((obj) => {
      if (obj.isMesh) {
        meshes++;
        if (obj.castShadow) shadowCasters++;
      } else if (obj.isLight) {
        lights++;
        if (obj.castShadow) shadowLights++;
      }
    });
    perfState.sceneStats = { meshes, shadowCasters, lights, shadowLights };
  }
  if (now - perfState.lastReportAt < 500 || perfState.samples === 0) return;
  perfState.lastReportAt = now;
  const n = perfState.samples;
  const fts = perfState.frameTimes;
  const avgFrame = fts.reduce((a, b) => a + b, 0) / Math.max(1, fts.length);
  const sorted = [...fts].sort((a, b) => b - a);
  const p1Frame = sorted[Math.max(0, Math.floor(sorted.length * 0.02))] || avgFrame;
  const fps = avgFrame > 0 ? 1000 / avgFrame : 0;
  const fps1Low = p1Frame > 0 ? 1000 / p1Frame : 0;
  const info = renderer.info;
  const ss = perfState.sceneStats;
  const mem = performance.memory ? `${(performance.memory.usedJSHeapSize / 1048576).toFixed(1)} MB` : 'n/a';
  perfState.el.textContent =
    `PERF MONITOR (M5/Browser)\n` +
    `FPS: ${fps.toFixed(1)}  |  1%-Low: ${fps1Low.toFixed(1)}  |  Frame: ${avgFrame.toFixed(2)} ms\n` +
    `JS:  ${(perfState.totalMs / n).toFixed(2)} ms (max ${perfState.maxTotalMs.toFixed(2)} ms)\n` +
    `  sim: ${(perfState.simMs / n).toFixed(2)} | world: ${(perfState.worldMs / n).toFixed(2)} | render: ${(perfState.renderMs / n).toFixed(2)} | hud: ${(perfState.hudMs / n).toFixed(2)}\n` +
    `GPU: calls=${info.render.calls}  tris=${info.render.triangles}  geo=${info.memory.geometries}  tex=${info.memory.textures}\n` +
    `SCN: meshes=${ss.meshes}  shadowCasters=${ss.shadowCasters}  lights=${ss.lights} (shadow=${ss.shadowLights})\n` +
    `RES: ${renderer.domElement.width}x${renderer.domElement.height} (dpr=${renderer.getPixelRatio().toFixed(2)})  pets=${sim.pets.length}  heap=${mem}`;
  perfState.simMs = 0;
  perfState.worldMs = 0;
  perfState.renderMs = 0;
  perfState.hudMs = 0;
  perfState.totalMs = 0;
  perfState.maxTotalMs = 0;
  perfState.samples = 0;
}

// Häufig geprüfte Overlay-DOM-Elemente einmalig cachen (kein getElementById im 120-Hz-Loop!)
const modalBackdropEl = document.getElementById('modal-backdrop');
const petDrawerEl = document.getElementById('pet-drawer');
const introBackdropEl = document.getElementById('intro-backdrop');
const celebrationBackdropEl = document.getElementById('celebration-backdrop');

// Schlummer-Pause & Tab-Wechsel-Schutz (modular ausgelagert in src/app/idleManager.js)
const idleManager = createIdleManager({
  isIntroOpen: () => Boolean(introBackdropEl && !introBackdropEl.hidden),
  onEnterPause: () => {
    ribbonActive = false;
    laserActive = false;
    laserOnSurface = false;
    if (lastHoverData) clearDesktopHover(true);
    hud.closeRadialMenu?.();
    sound.setIdlePaused?.(true);
    sim.save?.();
  },
  onResume: (wasPaused, now) => {
    prevTime = now;
    sound.unlock?.();
    sound.setIdlePaused?.(false);
    if (wasPaused) sound.playPop?.();
  },
  onTabHidden: () => {
    ribbonActive = false;
    laserActive = false;
    laserOnSurface = false;
    sound.setIdlePaused?.(true);
    sim.save?.();
  },
  onTabVisibleSeamless: (now) => {
    prevTime = now;
    sound.setIdlePaused?.(false);
  }
});

function animate(now) {
  requestAnimationFrame(animate);
  const frameDeltaMs = now - prevTime;
  const dt = Math.min(0.05, Math.max(0.001, frameDeltaMs / 1000));
  prevTime = now;

  // Bei Schlummer-Pause oder verstecktem Tab: Simulation, Bedürfnisse, Münzen & 3D-Render komplett einfrieren!
  if (idleManager.shouldSkipFrame(now)) {
    return;
  }

  // Aktiver 3D-Ausflug (z. B. 🥐 Bäckerei Krümel): NUR Ausflugs-Szene updaten & rendern!
  if (sceneManager.isOutingActive()) {
    outingTime += dt;
    sceneManager.update(dt, outingTime);
    renderer.render(scene, cameraRig.camera);
    return;
  }

  const _t0 = perfState ? performance.now() : 0;

  // Spielzeuge aktualisieren (pausiert wenn Modal/Drawer/Intro/Enthüllung offen ist)
  const uiBlocking =
    Boolean(modalBackdropEl && !modalBackdropEl.hidden) ||
    Boolean(petDrawerEl && !petDrawerEl.hidden) ||
    Boolean(hud.isRadialMenuOpen?.()) ||
    Boolean(introBackdropEl && !introBackdropEl.hidden) ||
    Boolean(celebrationBackdropEl && !celebrationBackdropEl.hidden);
  if (uiBlocking) {
    ribbonActive = false;
    laserActive = false;
    laserOnSurface = false;
    if (lastHoverData) {
      clearDesktopHover(true);
    }
  } else if (lastHoverData && !isPointerDown && !hud.cozyMode) {
    // Nachlauf-Timer für Hover-Inspektor im Frame-Loop sauber ablaufen lassen & Tier-Infos live aktuell halten
    if (!isHoverInspecting && now >= hoverLingerUntil) {
      clearDesktopHover(false);
    } else if (lastHoverData.kind === 'pet' && lastHoverData.petId && now - lastHoverLiveRefreshAt >= 180) {
      const livePet = sim.getPetById(lastHoverData.petId);
      if (livePet) {
        lastHoverData = buildPetHoverData(livePet);
        lastHoverLiveRefreshAt = now;
        hud.updateHoverTooltip(lastHoverData, lastHoverAnchor.x, lastHoverAnchor.y);
      }
    }
  }
  // Smart Tool Auto-Return Countdown & dezenter Rücklauf-Balken
  if (activeTool !== 'camera' && toolAutoReturnAt > 0 && !sim.carriedPetId && !placingItemId && !uiBlocking) {
    const remainingMs = toolAutoReturnAt - now;
    if (remainingMs <= 0) {
      setActiveTool('camera', { silent: true });
    } else if (toolAutoReturnDuration > 0) {
      hud.updateToolTimerBar?.(remainingMs / toolAutoReturnDuration);
    }
  }

  effects.updateRibbon(activeTool === 'ribbon' && ribbonActive, ribbonPos, dt);
  effects.updateLaser(activeTool === 'laser' && laserActive, laserPos, laserNormal);
  effects.syncTreasures(sim.treasures);

  // Schmetterlinge & aktive Spielzeuge an die KI übergeben
  sim.butterflies = effects.getButterflies();
  const activeToys = effects.getActiveToys();
  let simToy = null;
  if (activeToys.laser) {
    const onWall = Math.abs(laserNormal.y) < 0.5;
    simToy = {
      tool: 'laser',
      pos: {
        x: activeToys.laser.x,
        y: activeToys.laser.y,
        z: activeToys.laser.z,
        room: laserRoom,
        onWall,
        onSurface: laserOnSurface,
        normal: { x: laserNormal.x, y: laserNormal.y, z: laserNormal.z }
      },
      onWall,
      onSurface: laserOnSurface,
      normal: { x: laserNormal.x, y: laserNormal.y, z: laserNormal.z }
    };
  } else if (activeToys.ribbon) {
    simToy = { tool: 'ribbon', pos: activeToys.ribbon };
  } else if (activeToys.ball) {
    simToy = { tool: 'ball', pos: activeToys.ball };
  }

  // Prüfen ob ein hungriges/appetitliches Tier direkt über ein 3D-Leckerli läuft (synchron mit sim.treats!)
  if (activeToys.treats && activeToys.treats.length) {
    for (const t of activeToys.treats) {
      for (const pet of sim.pets) {
        if (Math.hypot(pet.x - t.x, pet.z - t.z) < 0.58 && Math.abs(pet.y - t.y) < 0.6) {
          if (pet.mind?.evaluateTreatDesire?.(sim.time)?.level === 'full') continue;
          const eaten = sim.consumeTreatNear?.(t.x, t.z, pet);
          effects.consumeTreat(t.id);
          effects.spawnCrumbs([t.x, t.y + 0.15, t.z], 6);
          sound.playCrunch();
          if (!eaten) {
            pet.mind.hunger = Math.max(0, pet.mind.hunger - 0.18);
            pet.mind.happiness = Math.min(1, pet.mind.happiness + 0.14);
            pet.mind.addBond(1.2);
          }
          break;
        }
      }
    }
  }

  // KI- & Weltsimulation einen Schritt weiterführen
  const _tSim0 = perfState ? performance.now() : 0;
  sim.step(dt, simToy);
  const _tSim1 = perfState ? performance.now() : 0;
  if (!sim.carriedPetId && lastPetDropSpot) {
    lastPetDropSpot = null;
    house.setPetDropZone?.(null);
  }
  syncMachinesIfNeeded(false);
  syncMischiefPropsIfNeeded(false);
  syncCarryItemsIfNeeded(false);

  // Haus, Nachbarschaft („Schnurr-Allee“), Licht, Wetter, TV-Fische, Katzenklo & Wand-Cutaway updaten
  const nbState = sim.neighborhood?.getState?.();
  house.update(dt, sim.time, sim.hour, sim.weather, sim.tvOn, sim.bowls, sim.litterDirt || 0, cameraRig.camera.position);
  house.updateRoboVac?.(sim.roboVacState, dt, sim.time);
  neighborhood.update(dt, sim.time, sim.hour, sim.weather, nbState);
  effects.update(dt, sim.time, sim.hour, sim.weather);

  // Dezentes Glitzern direkt am 3D-Briefkasten, wenn ungelesene Dorfpost wartet
  if (nbState?.mailbox?.hasUnreadMail) {
    mailSparkleTimer += dt;
    if (mailSparkleTimer >= 2.4) {
      mailSparkleTimer = 0;
      const mp = nbState.mailbox.pos;
      const sparklePos = mp
        ? [mp.x ?? mp[0] ?? 6.15, (mp.y ?? mp[1] ?? 1.0) + 0.22, mp.z ?? mp[2] ?? 5.7]
        : [6.15, 1.22, 5.7];
      effects.spawnSparkles(sparklePos, 3, '#ffe07d');
    }
  } else {
    mailSparkleTimer = 0;
  }

  // Laufende Dachboden-Spieluhr: sanfte Noten-Atmosphäre alle ~2.2s & 3D-Status synchron halten
  const musicBoxActive = Boolean(sim.loftMusicBoxActive);
  if (musicBoxActive !== lastSyncedMusicBoxActive) {
    lastSyncedMusicBoxActive = musicBoxActive;
    house.setMusicBoxActive?.(musicBoxActive);
  }
  if (musicBoxActive) {
    musicBoxNoteTimer += dt;
    if (musicBoxNoteTimer >= 2.2) {
      musicBoxNoteTimer = 0;
      house.setMusicBoxActive?.(true);
      spawnMusicNotes([0.75, 4.95, -1.75], 1);
    }
  } else {
    musicBoxNoteTimer = 0;
  }

  // Seifenblasen-Maschine im 2. Stock (Atelier): sanfte 3D-Seifenblasen alle ~0.45s
  const bubblesActive = Boolean(sim.bubbleMachineActive);
  if (bubblesActive !== lastSyncedBubbleMachineActive) {
    lastSyncedBubbleMachineActive = bubblesActive;
    house.setBubbleMachineActive?.(bubblesActive);
  }
  if (bubblesActive) {
    bubbleMachineTimer += dt;
    if (bubbleMachineTimer >= 0.45) {
      bubbleMachineTimer = 0;
      const bPos = sim.bubbleMachinePos || [2.35, 9.25, -1.35];
      effects.spawnSoapBubbles?.(bPos, 4);
    }
  } else {
    bubbleMachineTimer = 0;
  }

  // Versteckspiel: sanfte Raschel-Glitzer alle ~1,8 s direkt am Versteck
  const activeHide = sim.activeHideAndSeek;
  if (
    activeHide &&
    typeof activeHide.x === 'number' &&
    typeof activeHide.z === 'number' &&
    (typeof activeHide.expiresAt !== 'number' || activeHide.expiresAt > sim.time)
  ) {
    hideSeekSparkleTimer += dt;
    if (hideSeekSparkleTimer >= 1.8) {
      hideSeekSparkleTimer = 0;
      const hy = typeof activeHide.y === 'number' ? activeHide.y : (ROOMS[activeHide.room]?.floorY ?? 0);
      effects.spawnSparkles([activeHide.x, hy + 0.45, activeHide.z], 5, '#ffe699');
    }
  } else {
    hideSeekSparkleTimer = 0;
  }

  // Dynamische Haus-Events (Paket, goldene Schmetterlinge & Sternschnuppen-Schauer alle ~2.2s)
  syncHouseEventVisuals(false);
  const activeEv = sim.activeHouseEvent;
  if (
    activeEv &&
    activeEv.id === 'shootingStars' &&
    (typeof activeEv.expiresAt !== 'number' || activeEv.expiresAt > sim.time)
  ) {
    shootingStarTimer += dt;
    if (shootingStarTimer >= 2.2) {
      shootingStarTimer = 0;
      effects.spawnShootingStar?.();
    }
  } else {
    shootingStarTimer = 0;
  }

  // Tastatur-Kamera-Steuerung (WASD / Pfeiltasten)
  const keyFwd = (keysPressed.has('w') || keysPressed.has('arrowup') ? 1 : 0) -
                 (keysPressed.has('s') || keysPressed.has('arrowdown') ? 1 : 0);
  const keyRight = (keysPressed.has('d') || keysPressed.has('arrowright') ? 1 : 0) -
                   (keysPressed.has('a') || keysPressed.has('arrowleft') ? 1 : 0);
  if ((keyFwd !== 0 || keyRight !== 0) && cameraRig.moveByKeys) {
    cameraRig.moveByKeys(keyFwd, keyRight, dt);
  }

  // 3D-Tiere animieren & Gedankenblasen-Positionen sammeln
  const projections = [];
  const focusPetId = cameraRig.getMode() === 'pet' ? cameraRig.getFocusPetId() : null;
  for (const pet of sim.pets) {
    const mesh = petMeshes.get(pet.id);
    if (!mesh) continue;
    let lookTarget = null;
    if (activeTool === 'ribbon' && ribbonActive) lookTarget = ribbonPos;
    else if (activeTool === 'laser' && laserActive) lookTarget = laserPos;
    else if (focusPetId && pet.id === focusPetId) {
      lookTarget = cameraRig.camera.position;
    } else if (pet.socialTarget) {
      const other = sim.getPetById(pet.socialTarget);
      if (other) lookTarget = { x: other.x, y: other.y + 0.4, z: other.z };
    }
    mesh.update(dt, sim.time, pet, lookTarget);

    // Sanfte Sleep-Zzz über sehr müden Tieren (energy < 0.25) alle ~3.2s
    if ((pet.mind?.energy ?? 1) < 0.25) {
      const prevZ = petSleepZzzTimers.get(pet.id) || 0;
      const nextZ = prevZ + dt;
      if (nextZ >= 3.2) {
        petSleepZzzTimers.set(pet.id, 0);
        const zPos = [pet.x, pet.y + 0.78, pet.z];
        if (typeof effects.spawnSleepZzz === 'function') effects.spawnSleepZzz(zPos);
        else effects.spawnZzz?.(zPos);
      } else {
        petSleepZzzTimers.set(pet.id, nextZ);
      }
    } else if (petSleepZzzTimers.has(pet.id)) {
      petSleepZzzTimers.delete(pet.id);
    }

    const sc = projectToScreen(pet.x, pet.y + 1.05, pet.z);
    projections.push({ pet, x: sc.x, y: sc.y, visible: sc.visible });
  }

  // Kamera smooth updaten
  cameraRig.update(dt, sim.time, sim.pets);

  // Live-Körpersprache-Banner aktualisieren, wenn wir einem Tier in 3D folgen
  if (cameraRig.getMode() === 'pet') {
    const fPet = sim.getPetById(cameraRig.getFocusPetId());
    hud.updateFocusBanner(fPet);
    if (fPet) hud.setActiveViewPill(fPet.room);
  } else {
    hud.updateFocusBanner(null);
  }

  // Rendern!
  const _tRen0 = perfState ? performance.now() : 0;
  renderer.render(scene, cameraRig.camera);
  const _tRen1 = perfState ? performance.now() : 0;

  // Gedankenblasen & Nachbarschafts-Sprechblasen-Overlay aktualisieren
  const _tHud0 = perfState ? performance.now() : 0;
  const nbBubbles = collectNeighborhoodBubbles(nbState, sim.time);
  hud.updateThoughtBubbles(projections, sim.time, nbBubbles);

  // Periodischer UI-Refresh (~alle 0.8s: Live-Status-Bar, Fortschritts-Pille, Dock-Badges & Tier-Karteien)
  uiSyncTimer += dt;
  if (uiSyncTimer >= 0.8) {
    uiSyncTimer = 0;
    hud.refreshLiveStatus?.();
  }
  const _tHud1 = perfState ? performance.now() : 0;

  if (perfState) {
    if (frameDeltaMs > 0 && frameDeltaMs < 500) {
      perfState.frameTimes.push(frameDeltaMs);
      if (perfState.frameTimes.length > 120) perfState.frameTimes.shift();
    }
    const tot = _tHud1 - _t0;
    perfState.simMs += _tSim1 - _tSim0;
    perfState.worldMs += _tRen0 - _tSim1;
    perfState.renderMs += _tRen1 - _tRen0;
    perfState.hudMs += _tHud1 - _tHud0;
    perfState.totalMs += tot;
    if (tot > perfState.maxTotalMs) perfState.maxTotalMs = tot;
    perfState.samples++;
    updatePerfOverlay(now);
  }

  // Periodischer Atmosphären-Musik- & Wetter-Sync (~alle 1s)
  atmoSyncTimer += dt;
  if (atmoSyncTimer >= 1.0) {
    atmoSyncTimer = 0;
    if (sim.weather && sim.weather !== lastSyncedWeather) {
      lastSyncedWeather = sim.weather;
      sound.setWeatherAmbience?.(sim.weather);
      hud.syncWeatherButton?.();
    }
    sound.setAtmosphere?.(sim.hour, sim.weather);
  }
}

requestAnimationFrame(animate);

// Vollbild-Toggle für iPad, Desktop & Android (inkl. freundlichem Safari-Home-Screen-Tipp falls nicht unterstützt)
const fullscreenBtn = document.getElementById('btn-fullscreen');
const mqFullscreenBtn = document.getElementById('mq-btn-fullscreen');
const mqFullscreenIcon = document.getElementById('mq-fullscreen-icon');
const isStandalonePwa =
  Boolean(window.navigator?.standalone) ||
  Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches);

const getFullscreenEl = () =>
  document.fullscreenElement || document.webkitFullscreenElement || null;

function syncFullscreenBtn() {
  const active = Boolean(getFullscreenEl()) || isStandalonePwa;
  if (fullscreenBtn) {
    fullscreenBtn.classList.toggle('is-fullscreen', active);
    fullscreenBtn.textContent = active ? '🗗' : '⛶';
    fullscreenBtn.title = active ? 'Vollbild beenden' : 'Vollbild starten';
  }
  if (mqFullscreenBtn) {
    mqFullscreenBtn.classList.toggle('is-fullscreen', active);
  }
  if (mqFullscreenIcon) {
    mqFullscreenIcon.textContent = active ? '🗗' : '⛶';
  }
}

async function toggleFullscreenMode() {
  sound.unlock();
  sound.playPop();
  if (isStandalonePwa) return;
  try {
    if (getFullscreenEl()) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else {
      const targets = [document.getElementById('app'), document.documentElement].filter(Boolean);
      let tried = false;
      for (const el of targets) {
        if (typeof el.requestFullscreen === 'function') {
          tried = true;
          try {
            await el.requestFullscreen({ navigationUI: 'hide' });
            break;
          } catch {
            try {
              await el.requestFullscreen();
              break;
            } catch {
              // nächstes Ziel versuchen
            }
          }
        }
        if (typeof el.webkitRequestFullscreen === 'function') {
          tried = true;
          try {
            el.webkitRequestFullscreen();
            break;
          } catch {
            // nächstes Ziel versuchen
          }
        }
      }
      // Prüfe kurz danach, ob der Browser das Web-Vollbild tatsächlich aktiviert hat
      setTimeout(() => {
        syncFullscreenBtn();
        if (!getFullscreenEl()) {
          hud.toast('📱 Vollbild-Tipp: Im Browser-Menü „Zum Home-Bildschirm“ (oder F11 am PC) nutzen – dann startet das Spiel randlos wie eine App!');
        }
      }, tried ? 220 : 10);
    }
  } catch {
    hud.toast('📱 Vollbild-Tipp: Im Browser-Menü „Zum Home-Bildschirm“ (oder F11 am PC) nutzen – dann startet das Spiel randlos wie eine App!');
  }
  syncFullscreenBtn();
}

if (isStandalonePwa) {
  if (fullscreenBtn) fullscreenBtn.hidden = true;
  if (mqFullscreenBtn) mqFullscreenBtn.hidden = true;
} else {
  syncFullscreenBtn();
  const handleFsResize = () => {
    syncFullscreenBtn();
    setTimeout(() => {
      applyRendererPixelRatio();
      renderer.setSize(window.innerWidth, window.innerHeight);
      cameraRig.resize(window.innerWidth, window.innerHeight);
      refreshCanvasRect();
    }, 60);
  };
  document.addEventListener('fullscreenchange', handleFsResize);
  document.addEventListener('webkitfullscreenchange', handleFsResize);
  fullscreenBtn?.addEventListener('click', () => {
    toggleFullscreenMode();
  });
}

// Globale Debug-Referenz für schnelle Browser-Checks
window.__SCHNURR = { sim, house, neighborhood, effects, cameraRig, hud, sound, sceneManager, staticWorldOptStats };
