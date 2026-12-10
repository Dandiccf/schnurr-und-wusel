// 3D-Navigation, statische Möbel-Kollisionen (AABB, Circle, Ellipse), 3D-Bodenhöhenkarte & mehrstufiger Kletter-Graph für „Schnurr & Wusel“
// Single Source of Truth für alle statischen Haus-Hindernisse, Bodenhöhen und begehbaren 3D-Flächen.

export const FLOOR_NODE_ID = '__floor__';

// Exakte Liege-/Sitzflächen-Höhen über Raumboden (Single Source of Truth mit houseBuilder.js!)
export const FURNITURE_SURFACE_HEIGHTS = {
  plushBed: 0.28,
  royalPillow: 0.36,
  gardenSwing: 0.40,
  cardboardBox: 0.04,
  hamsterWheel: 0.09,
  tunnel: 0.04,
  loftCushions: 0.34,
  loftTent: 0.11
};

// Exakte Buddel-Beet-Geometrie im Garten (Single Source of Truth mit houseBuilder.js!)
export const DIG_BED_CENTER = { x: 10.5, z: 2.5, rx: 1.22, rz: 1.00 };
export const DIG_BED_ENTRANCE = { x: 11.35, z: 3.25 };

const DIG_RIM_ANGLES = [-2.8, -2.15, -1.5, -0.85, -0.25, 1.95, 2.65];

// -----------------------------------------------------------------------------
// A) Exakte 2D/3D-Kollisions-Footprints fest verbauter Haus- & Garten-Objekte (AABB / Circle / Ellipse)
// -----------------------------------------------------------------------------
export const STATIC_OBSTACLES = [
  { id: 'staircase_body', room: 'living', type: 'aabb', minX: -2.78, maxX: -1.62, minZ: -3.35, maxZ: -1.12, ignoreWhenStairs: true },
  { id: 'kitchen_counter', room: 'kitchen', type: 'aabb', minX: -0.85, maxX: 6.10, minZ: -3.60, maxZ: -2.52 },
  { id: 'loft_stairwell', room: 'loft', type: 'aabb', minX: -2.82, maxX: -1.58, minZ: -2.92, maxZ: -1.38, ignoreWhenStairs: true },
  { id: 'loft_upper_staircase', room: 'loft', type: 'aabb', minX: -1.10, maxX: 0.0, minZ: -3.05, maxZ: -1.10, ignoreWhenStairs: true },
  { id: 'loft_musicbox_table', room: 'loft', type: 'aabb', minX: 0.45, maxX: 1.05, minZ: -2.05, maxZ: -1.45 },
  // 2. Stock links: Traum-Schlafzimmer (Himmelbett-Pfosten & Geheimer Socken-Schrank)
  { id: 'bedroom_bed_post_fl', room: 'bedroom', type: 'circle', x: -7.45, z: 0.48, r: 0.16 },
  { id: 'bedroom_bed_post_fr', room: 'bedroom', type: 'circle', x: -5.35, z: 0.48, r: 0.16 },
  { id: 'bedroom_bed_post_bl', room: 'bedroom', type: 'circle', x: -7.45, z: -1.68, r: 0.16 },
  { id: 'bedroom_bed_post_br', room: 'bedroom', type: 'circle', x: -5.35, z: -1.68, r: 0.16 },
  { id: 'bedroom_nightstand', room: 'bedroom', type: 'aabb', minX: -8.52, maxX: -7.68, minZ: -1.49, maxZ: -0.81 },
  { id: 'bedroom_secret_closet', room: 'bedroom', type: 'aabb', minX: -3.65, maxX: -2.05, minZ: -2.45, maxZ: -1.58 },
  // 2. Stock rechts: Seifenblasen-Atelier (Seifenblasen-Maschine & Sternen-Teleskop)
  { id: 'atelier_bubble_machine', room: 'atelier', type: 'circle', x: 1.55, z: -1.35, r: 0.42 },
  { id: 'atelier_telescope', room: 'atelier', type: 'circle', x: 3.85, z: -1.30, r: 0.42 },
  { id: 'apple_tree_trunk', room: 'garden', type: 'circle', x: 16.95, z: -2.95, r: 0.38 },
  { id: 'garden_pond', room: 'garden', type: 'ellipse', x: 14.2, z: -1.8, rx: 2.08, rz: 1.54 },
  { id: 'dig_sign', room: 'garden', type: 'circle', x: 9.24, z: 1.68, r: 0.34 },
  { id: 'dig_trowel', room: 'garden', type: 'circle', x: 11.45, z: 1.82, r: 0.24 },
  ...DIG_RIM_ANGLES.map((a, idx) => ({
    id: `dig_rim_arc_${idx}`,
    room: 'garden',
    type: 'circle',
    x: Number((10.5 + Math.cos(a) * 1.24).toFixed(3)),
    z: Number((2.5 + Math.sin(a) * 1.02).toFixed(3)),
    r: 0.22
  }))
];

// -----------------------------------------------------------------------------
// A1) Zentrale 3D-Boden-Höhenkarte (Single Source of Truth mit houseBuilder.js!)
// -----------------------------------------------------------------------------
export function getFloorHeightAt(room, x, z, activeFurniture = null) {
  const baseY = room === 'bedroom' || room === 'atelier' ? 8.35 : room === 'loft' ? 4.35 : 0;

  if (activeFurniture && (!activeFurniture.room || activeFurniture.room === room)) {
    const surfaceOffset = FURNITURE_SURFACE_HEIGHTS[activeFurniture.itemId];
    if (typeof surfaceOffset === 'number' && surfaceOffset > 0) {
      if (Math.hypot(x - activeFurniture.x, z - activeFurniture.z) < 0.65) {
        return baseY + surfaceOffset;
      }
    }
  }

  if (room === 'garden') {
    const u = Math.hypot((x - 10.5) / 1.22, (z - 2.5) / 1.00);
    if (u < 1.05) {
      if (u <= 0.88) {
        return baseY + 0.10 + Math.sqrt(Math.max(0, 1 - (u / 0.96) ** 2)) * 0.08;
      }
      const t = clamp((u - 0.88) / (1.05 - 0.88), 0, 1);
      return baseY + 0.10 * (1 - t);
    }
  }

  // 2. Stock links: Himmelbett-Matratze im Traum-Schlafzimmer (y = 8.92)
  if (room === 'bedroom' && x >= -7.4 && x <= -5.4 && z >= -1.65 && z <= 0.45) {
    return 8.92;
  }

  return baseY;
}

// -----------------------------------------------------------------------------
// A2) Dachboden-Attraktionen als echte KI-Magnete (Single Source of Truth mit houseBuilder.js!)
// -----------------------------------------------------------------------------
export const LOFT_ATTRACTIONS = {
  loft_tent: {
    id: 'loft_tent',
    room: 'loft',
    x: 3.15,
    y: 4.46,
    z: -0.70,
    standZ: -0.55,
    kind: 'retreat',
    label: 'Im Kuschel-Tipi',
    icon: '🎪',
    topic: 'loft',
    species: ['cat', 'dog', 'rabbit', 'hamster']
  },
  loft_mobile: {
    id: 'loft_mobile',
    room: 'loft',
    x: -5.25,
    y: 4.35,
    z: 0.95,
    targetX: -5.25,
    targetZ: 0.55,
    kind: 'play',
    label: 'Am Feder-Spielbogen',
    icon: '🧶',
    topic: 'toy',
    species: ['cat', 'dog', 'bird']
  },
  loft_musicbox: {
    id: 'loft_musicbox',
    room: 'loft',
    x: 0.75,
    y: 4.35,
    z: -1.15,
    targetX: 0.75,
    targetZ: -1.75,
    kind: 'music',
    label: 'An der Dachboden-Spieluhr',
    icon: '🎵',
    topic: 'loft',
    species: ['cat', 'dog', 'rabbit', 'hamster', 'bird']
  },
  loft_window_left: {
    id: 'loft_window_left',
    room: 'loft',
    x: -8.10,
    y: 4.58,
    z: 0.15,
    approachX: -7.25,
    approachZ: 0.15,
    kind: 'lookout',
    label: 'Am linken Giebelfenster',
    icon: '🪟',
    topic: 'window',
    species: ['cat', 'dog', 'bird']
  },
  loft_window_right: {
    id: 'loft_window_right',
    room: 'loft',
    x: 5.15,
    y: 4.58,
    z: 0.20,
    approachX: 4.35,
    approachZ: 0.20,
    kind: 'lookout',
    label: 'Am rechten Giebelfenster',
    icon: '🪟',
    topic: 'window',
    species: ['cat', 'dog', 'bird']
  },
  loft_cushion_fort: {
    id: 'loft_cushion_fort',
    room: 'loft',
    x: -6.95,
    y: 4.58,
    z: -1.10,
    approachX: -6.20,
    approachZ: -0.55,
    kind: 'retreat',
    label: 'In der Kuschel-Kissenburg',
    icon: '🛋️',
    topic: 'cushion',
    species: ['cat', 'dog', 'rabbit', 'hamster']
  }
};

// -----------------------------------------------------------------------------
// A3) 2.-Stock-Attraktionen (Traum-Schlafzimmer & Seifenblasen-Atelier) als echte KI-Magnete!
// (Single Source of Truth mit houseBuilder.js! Himmelbett & Klettersteg liegen in NAV_SURFACE_NODES.)
// -----------------------------------------------------------------------------
export const SECOND_FLOOR_ATTRACTIONS = {
  bedroom_moonlamp: {
    id: 'bedroom_moonlamp',
    room: 'bedroom',
    x: -7.80,
    y: 8.35,
    z: -0.25,
    targetX: -8.10,
    targetZ: -1.15,
    kind: 'cozy',
    label: 'Am Halbmond-Nachtlicht',
    icon: '🌙',
    topic: 'cushion',
    species: ['cat', 'dog', 'rabbit', 'hamster', 'bird']
  },
  bedroom_closet: {
    id: 'bedroom_closet',
    room: 'bedroom',
    x: -2.85,
    y: 8.35,
    z: -1.02,
    targetX: -2.55,
    targetZ: -1.95,
    kind: 'curious',
    label: 'Am geheimen Socken-Schrank',
    icon: '🧦',
    topic: 'explore',
    species: ['dog', 'cat', 'rabbit', 'hamster']
  },
  atelier_terrarium: {
    id: 'atelier_terrarium',
    room: 'atelier',
    x: 3.95,
    y: 8.35,
    z: 0.45,
    targetX: 5.15,
    targetZ: 0.45,
    kind: 'wonder',
    label: 'Am Glühwürmchen-Terrarium',
    icon: '✨',
    topic: 'explore',
    species: ['cat', 'bird', 'dog', 'rabbit', 'hamster']
  },
  atelier_telescope: {
    id: 'atelier_telescope',
    room: 'atelier',
    x: 3.60,
    y: 8.35,
    z: -0.45,
    targetX: 3.85,
    targetZ: -1.75,
    kind: 'lookout',
    label: 'Am Wintergarten-Fenster & Teleskop',
    icon: '🔭',
    topic: 'window',
    species: ['cat', 'dog', 'bird', 'rabbit']
  },
  atelier_bubble_machine: {
    id: 'atelier_bubble_machine',
    room: 'atelier',
    x: 1.55,
    y: 8.35,
    z: -0.48,
    targetX: 1.55,
    targetZ: -1.55,
    kind: 'curious',
    label: 'An der Seifenblasen-Maschine',
    icon: '🫧',
    topic: 'toy',
    species: ['cat', 'dog', 'rabbit', 'hamster', 'bird']
  }
};

// -----------------------------------------------------------------------------
// B) Exakter 3D-Kletter- & Flächen-Graph (statische Haus-Flächen)
// -----------------------------------------------------------------------------
export const NAV_SURFACE_NODES = [
  {
    id: 'window',
    room: 'living',
    x: -8.20,
    y: 1.32,
    z: -3.02,
    approachX: -7.35,
    approachZ: -1.32,
    species: ['cat', 'bird'],
    label: 'Auf der Fensterbank',
    topic: 'window',
    icon: '🪟'
  },
  {
    id: 'shelf_low',
    room: 'living',
    x: -4.85,
    y: 1.05,
    z: -3.12,
    approachX: -4.85,
    approachZ: -2.18,
    species: ['cat', 'bird'],
    label: 'Auf dem unteren Wandregal',
    topic: 'scratch',
    icon: '🪵',
    isWallShelf: true
  },
  {
    id: 'shelf_mid',
    room: 'living',
    x: -3.55,
    y: 1.62,
    z: -3.12,
    approachX: -4.40,
    approachZ: -2.15,
    species: ['cat', 'bird'],
    label: 'Auf dem hohen Wandregal',
    topic: 'scratch',
    icon: '✨',
    isWallShelf: true
  },
  {
    id: 'stair_mid',
    room: 'living',
    x: -2.20,
    y: 1.34,
    z: -1.60,
    approachX: -2.20,
    approachZ: -0.75,
    species: ['cat', 'dog'],
    label: 'Auf den Holzstufen der Treppe',
    topic: 'explore',
    icon: '🪜',
    isStairPerch: true
  },
  {
    id: 'tree_branch',
    room: 'garden',
    x: 16.48,
    y: 2.42,
    z: -2.68,
    approachX: 15.85,
    approachZ: -3.28,
    species: ['bird'],
    label: 'Im Apfelbaum',
    topic: 'perch',
    icon: '🌳'
  },
  {
    id: 'bedroom_bed',
    room: 'bedroom',
    x: -6.40,
    y: 8.92,
    z: -0.60,
    approachX: -6.40,
    approachZ: 1.05,
    species: ['cat', 'dog', 'rabbit', 'hamster', 'bird'],
    label: 'Auf dem kuscheligen Himmelbett',
    topic: 'cushion',
    icon: '🛏️'
  },
  {
    id: 'atelier_skywalk',
    room: 'atelier',
    x: 2.35,
    y: 9.85,
    z: -2.10,
    approachX: 2.35,
    approachZ: -0.95,
    species: ['cat', 'bird'],
    label: 'Auf dem Atelier-Klettersteg',
    topic: 'scratch',
    icon: '🧗',
    isWallShelf: true
  },
  {
    id: 'kitchen_counter_left',
    room: 'kitchen',
    x: 1.24,
    y: 1.045,
    z: -2.96,
    approachX: 1.24,
    approachZ: -2.18,
    species: ['cat'],
    label: 'Links auf der Küchenzeile',
    topic: 'kitchen',
    icon: '🍳',
    surfaceGroup: 'kitchen_counter'
  },
  {
    id: 'kitchen_counter_mid',
    room: 'kitchen',
    x: 1.78,
    y: 1.045,
    z: -2.96,
    approachX: 2.25,
    approachZ: -2.18,
    species: ['cat'],
    label: 'Mitten auf der Küchenzeile',
    topic: 'kitchen',
    icon: '🍳',
    surfaceGroup: 'kitchen_counter'
  },
  {
    id: 'kitchen_counter_glass',
    room: 'kitchen',
    x: 3.38,
    y: 1.045,
    z: -2.98,
    approachX: 3.45,
    approachZ: -2.18,
    species: ['cat'],
    label: 'Auf der Küchenzeile beim Wasserglas',
    topic: 'kitchen',
    icon: '🥛',
    surfaceGroup: 'kitchen_counter'
  }
];

// -----------------------------------------------------------------------------
// Interne Mathe-Helfer
// -----------------------------------------------------------------------------
function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function distXZ(ax, az, bx, bz) {
  return Math.hypot(bx - ax, bz - az);
}

function dist3D(ax, ay, az, bx, by, bz) {
  return Math.hypot(bx - ax, by - ay, bz - az);
}

function getObstaclePad(petRadius = 0.45) {
  const r = Number.isFinite(petRadius) ? petRadius : 0.45;
  return Math.max(0.14, r * 0.52);
}

export function isCouchNode(node) {
  if (!node) return false;
  const id = String(node.id || '');
  return (
    node.surfaceGroup === 'couch' ||
    node.itemId === 'plushCouch' ||
    id === 'couch' ||
    id.startsWith('couch_') ||
    id.includes('_couch_')
  );
}

export function isCouchSurfaceNode(node) {
  return isCouchNode(node);
}

export function isCouchSeatNode(node) {
  if (!node) return false;
  const id = String(node.id || '');
  return (
    node.couchRole === 'seat' ||
    id === 'couch_left' ||
    id === 'couch_mid' ||
    id === 'couch_right' ||
    id.endsWith('_couch_left') ||
    id.endsWith('_couch_mid') ||
    id.endsWith('_couch_right')
  );
}

export function isCouchBackNode(node) {
  if (!node) return false;
  const id = String(node.id || '');
  return node.couchRole === 'back' || id === 'couch_back' || id.endsWith('_couch_back');
}

export function isCouchArmNode(node) {
  if (!node) return false;
  const id = String(node.id || '');
  return node.couchRole === 'arm' || id === 'couch_arm_r' || id.endsWith('_couch_arm_r');
}

export function isBookshelfTopNode(node) {
  if (!node) return false;
  const id = String(node.id || '');
  return node.itemId === 'bookshelf' || id === 'bookshelf_top' || id.endsWith('_bookshelf_top');
}

export function isKitchenCounterNode(node) {
  if (!node) return false;
  return node.surfaceGroup === 'kitchen_counter' || String(node.id).startsWith('kitchen_counter_');
}

export function isKitchenHerbTableNode(node) {
  if (!node) return false;
  const id = String(node.id || '');
  return (
    node.itemId === 'herbTable' ||
    node.surfaceGroup === 'kitchen_herb_table' ||
    id === 'kitchen_herb_table' ||
    id.endsWith('_herb_table')
  );
}

export function isKitchenSurfaceNode(node) {
  return isKitchenCounterNode(node) || isKitchenHerbTableNode(node);
}

// -----------------------------------------------------------------------------
// AABB / Circle / Ellipse Geometrie-Hilfsfunktionen für statische Hindernisse
// -----------------------------------------------------------------------------
export function getStaticObstaclesForRoom(room, opts = {}) {
  const ignoreStairs = Boolean(opts?.ignoreStairs || opts?.isStairs || opts?.ignoreWhenStairs);
  const ignoreIds = opts?.ignoreIds || null;
  const extraObstacles = Array.isArray(opts?.extraObstacles) ? opts.extraObstacles : null;
  const result = [];
  for (const obs of STATIC_OBSTACLES) {
    if (obs.room !== room) continue;
    if (ignoreStairs && obs.ignoreWhenStairs) continue;
    if (ignoreIds) {
      if (ignoreIds instanceof Set ? ignoreIds.has(obs.id) : Array.isArray(ignoreIds) && ignoreIds.includes(obs.id)) {
        continue;
      }
    }
    result.push(obs);
  }
  if (extraObstacles && extraObstacles.length > 0) {
    for (const obs of extraObstacles) {
      if (!obs) continue;
      if (obs.room && obs.room !== room) continue;
      if (ignoreIds && obs.id) {
        if (ignoreIds instanceof Set ? ignoreIds.has(obs.id) : Array.isArray(ignoreIds) && ignoreIds.includes(obs.id)) {
          continue;
        }
      }
      result.push(obs);
    }
  }
  return result;
}

function signedDistanceToBoxXZ(x, z, obs) {
  const cx = clamp(x, obs.minX, obs.maxX);
  const cz = clamp(z, obs.minZ, obs.maxZ);
  if (x !== cx || z !== cz) {
    return Math.hypot(x - cx, z - cz);
  }
  const dLeft = x - obs.minX;
  const dRight = obs.maxX - x;
  const dBack = z - obs.minZ;
  const dFront = obs.maxZ - z;
  return -Math.min(dLeft, dRight, dBack, dFront);
}

function signedDistanceToObstacleXZ(x, z, obs) {
  if (obs.type === 'circle') {
    return Math.hypot(x - obs.x, z - obs.z) - obs.r;
  }
  if (obs.type === 'ellipse') {
    const dx = x - obs.x;
    const dz = z - obs.z;
    const rx = obs.rx;
    const rz = obs.rz;
    const k0 = Math.hypot(dx / rx, dz / rz);
    if (k0 < 1e-6) {
      return -Math.min(rx, rz);
    }
    const k1 = Math.hypot(dx / (rx * rx), dz / (rz * rz));
    return (k0 * (k0 - 1.0)) / (k1 || 1e-6);
  }
  return signedDistanceToBoxXZ(x, z, obs);
}

export function getPointStaticClearance(room, x, z, petRadius = 0.45, opts = {}) {
  const obstacles = getStaticObstaclesForRoom(room, opts);
  if (obstacles.length === 0) return Infinity;
  const pad = getObstaclePad(petRadius);
  let minMargin = Infinity;
  for (const obs of obstacles) {
    const margin = signedDistanceToObstacleXZ(x, z, obs) - pad;
    if (margin < minMargin) minMargin = margin;
  }
  return minMargin;
}

export function pushOutOfStaticObstacles(room, x, z, petRadius = 0.45, bounds = null, opts = {}) {
  const obstacles = getStaticObstaclesForRoom(room, opts);
  if (obstacles.length === 0) {
    return { x, z, pushed: false, nx: 0, nz: 0, obstacle: null };
  }

  const pad = getObstaclePad(petRadius);
  const margin = Number.isFinite(opts?.margin) ? opts.margin : 0.26;
  const minBoundX = bounds ? bounds.minX + margin : -Infinity;
  const maxBoundX = bounds ? bounds.maxX - margin : Infinity;
  const minBoundZ = bounds ? bounds.minZ + margin : -Infinity;
  const maxBoundZ = bounds ? bounds.maxZ - margin : Infinity;

  let px = x;
  let pz = z;
  let pushedAny = false;
  let lastNx = 0;
  let lastNz = 0;
  let lastObs = null;

  // Drei Durchläufe lösen auch aneinandergrenzende Hindernisse (z. B. kitchen_counter + herb_table oder dig_rim_arc + dig_sign) sauber auf
  for (let pass = 0; pass < 3; pass++) {
    let pushedPass = false;
    for (const obs of obstacles) {
      const sd = signedDistanceToObstacleXZ(px, pz, obs);
      if (sd >= pad - 1e-4) continue;

      const pushPad = pad + 0.015;

      if (obs.type === 'circle') {
        const dx = px - obs.x;
        const dz = pz - obs.z;
        const d = Math.hypot(dx, dz);
        const nx = d > 1e-4 ? dx / d : 0;
        const nz = d > 1e-4 ? dz / d : 1;
        const R = obs.r + pushPad;
        const candX = obs.x + nx * R;
        const candZ = obs.z + nz * R;
        if (candX >= minBoundX && candX <= maxBoundX && candZ >= minBoundZ && candZ <= maxBoundZ) {
          px = candX;
          pz = candZ;
          pushedAny = true;
          pushedPass = true;
          lastNx = nx;
          lastNz = nz;
          lastObs = obs;
          continue;
        }
        let best = null;
        let bestDist = Infinity;
        const baseA = Math.atan2(nz, nx);
        for (let i = 0; i < 12; i++) {
          const ang = baseA + (i / 12) * Math.PI * 2;
          const ax = Math.cos(ang);
          const az = Math.sin(ang);
          const cx = obs.x + ax * R;
          const cz = obs.z + az * R;
          if (cx < minBoundX || cx > maxBoundX || cz < minBoundZ || cz > maxBoundZ) continue;
          const moveD = Math.hypot(cx - px, cz - pz);
          if (moveD < bestDist) {
            bestDist = moveD;
            best = { x: cx, z: cz, nx: ax, nz: az };
          }
        }
        if (best) {
          px = best.x;
          pz = best.z;
          pushedAny = true;
          pushedPass = true;
          lastNx = best.nx;
          lastNz = best.nz;
          lastObs = obs;
        }
        continue;
      }

      if (obs.type === 'ellipse') {
        const dx = px - obs.x;
        const dz = pz - obs.z;
        const rx = obs.rx;
        const rz = obs.rz;
        const k0 = Math.hypot(dx / rx, dz / rz);
        const bx = k0 > 1e-5 ? obs.x + dx / k0 : obs.x - rx;
        const bz = k0 > 1e-5 ? obs.z + dz / k0 : obs.z;
        const gx = (bx - obs.x) / (rx * rx);
        const gz = (bz - obs.z) / (rz * rz);
        const gLen = Math.hypot(gx, gz) || 1;
        const nx = gx / gLen;
        const nz = gz / gLen;
        const candX = bx + nx * pushPad;
        const candZ = bz + nz * pushPad;
        if (candX >= minBoundX && candX <= maxBoundX && candZ >= minBoundZ && candZ <= maxBoundZ) {
          px = candX;
          pz = candZ;
          pushedAny = true;
          pushedPass = true;
          lastNx = nx;
          lastNz = nz;
          lastObs = obs;
          continue;
        }
        let best = null;
        let bestDist = Infinity;
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const ebx = obs.x + Math.cos(ang) * rx;
          const ebz = obs.z + Math.sin(ang) * rz;
          const egx = Math.cos(ang) / rx;
          const egz = Math.sin(ang) / rz;
          const egLen = Math.hypot(egx, egz) || 1;
          const enx = egx / egLen;
          const enz = egz / egLen;
          const cx = ebx + enx * pushPad;
          const cz = ebz + enz * pushPad;
          if (cx < minBoundX || cx > maxBoundX || cz < minBoundZ || cz > maxBoundZ) continue;
          const moveD = Math.hypot(cx - px, cz - pz);
          if (moveD < bestDist) {
            bestDist = moveD;
            best = { x: cx, z: cz, nx: enx, nz: enz };
          }
        }
        if (best) {
          px = best.x;
          pz = best.z;
          pushedAny = true;
          pushedPass = true;
          lastNx = best.nx;
          lastNz = best.nz;
          lastObs = obs;
        }
        continue;
      }

      // Standard AABB
      const cx = clamp(px, obs.minX, obs.maxX);
      const cz = clamp(pz, obs.minZ, obs.maxZ);

      // Falls außerhalb der rohen Box, aber innerhalb des Sicherheits-Paddings -> entlang normaler Richtung rausschieben
      if (px !== cx || pz !== cz) {
        const dx = px - cx;
        const dz = pz - cz;
        const d = Math.hypot(dx, dz) || 1;
        const nx = dx / d;
        const nz = dz / d;
        const candX = cx + nx * pushPad;
        const candZ = cz + nz * pushPad;
        if (candX >= minBoundX && candX <= maxBoundX && candZ >= minBoundZ && candZ <= maxBoundZ) {
          px = candX;
          pz = candZ;
          pushedAny = true;
          pushedPass = true;
          lastNx = nx;
          lastNz = nz;
          lastObs = obs;
          continue;
        }
      }

      // Punkt liegt innerhalb der Box ODER direktes Rausschieben würde an eine Wand stoßen ->
      // Beste gültige Seite der AABB wählen, die innerhalb der Raumgrenzen liegt!
      const sides = [
        { x: px, z: obs.maxZ + pushPad, nx: 0, nz: 1 },  // vorne (+Z)
        { x: px, z: obs.minZ - pushPad, nx: 0, nz: -1 }, // hinten (-Z)
        { x: obs.maxX + pushPad, z: pz, nx: 1, nz: 0 },  // rechts (+X)
        { x: obs.minX - pushPad, z: pz, nx: -1, nz: 0 }  // links (-X)
      ];

      let bestValid = null;
      let bestValidDist = Infinity;
      let bestClamped = null;
      let bestClampedDist = Infinity;

      for (const s of sides) {
        const insideBounds = s.x >= minBoundX && s.x <= maxBoundX && s.z >= minBoundZ && s.z <= maxBoundZ;
        const moveD = Math.hypot(s.x - px, s.z - pz);
        if (insideBounds) {
          if (moveD < bestValidDist) {
            bestValidDist = moveD;
            bestValid = s;
          }
        } else {
          const clX = clamp(s.x, minBoundX, maxBoundX);
          const clZ = clamp(s.z, minBoundZ, maxBoundZ);
          const clSd = signedDistanceToBoxXZ(clX, clZ, obs);
          if (clSd >= pad - 0.05 && moveD < bestClampedDist) {
            bestClampedDist = moveD;
            bestClamped = { x: clX, z: clZ, nx: s.nx, nz: s.nz };
          }
        }
      }

      const chosen = bestValid || bestClamped;
      if (chosen) {
        px = chosen.x;
        pz = chosen.z;
        pushedAny = true;
        pushedPass = true;
        lastNx = chosen.nx;
        lastNz = chosen.nz;
        lastObs = obs;
      }
    }
    if (!pushedPass) break;
  }

  return { x: px, z: pz, pushed: pushedAny, nx: lastNx, nz: lastNz, obstacle: lastObs };
}

// Segment-AABB-Schnitt (Slab-Verfahren) gegen erweiterte Box
function segmentIntersectsAABB(x1, z1, x2, z2, minX, maxX, minZ, maxZ) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  let tMin = 0;
  let tMax = 1;

  if (Math.abs(dx) < 1e-8) {
    if (x1 < minX || x1 > maxX) return null;
  } else {
    let t1 = (minX - x1) / dx;
    let t2 = (maxX - x1) / dx;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dz) < 1e-8) {
    if (z1 < minZ || z1 > maxZ) return null;
  } else {
    let t1 = (minZ - z1) / dz;
    let t2 = (maxZ - z1) / dz;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (tMax <= 0.01 || tMin >= 0.99 || tMax - tMin <= 1e-4) return null;
  return { tEnter: tMin, tExit: tMax };
}

function segmentIntersectsEllipseOrCircle(x1, z1, x2, z2, cx, cz, rx, rz) {
  const fx = (x1 - cx) / rx;
  const fz = (z1 - cz) / rz;
  const dx = (x2 - x1) / rx;
  const dz = (z2 - z1) / rz;
  const a = dx * dx + dz * dz;
  if (a < 1e-8) return null;
  const b = 2 * (fx * dx + fz * dz);
  const c = fx * fx + fz * fz - 1;
  const disc = b * b - 4 * a * c;
  if (disc <= 0) return null;
  const sqrtD = Math.sqrt(disc);
  const t1 = (-b - sqrtD) / (2 * a);
  const t2 = (-b + sqrtD) / (2 * a);
  const tEnter = Math.max(0, t1);
  const tExit = Math.min(1, t2);
  if (tExit <= 0.01 || tEnter >= 0.99 || tExit - tEnter <= 1e-4) return null;
  return { tEnter, tExit };
}

function segmentIntersectsObstacle(x1, z1, x2, z2, obs, pad) {
  if (obs.type === 'circle') {
    const r = obs.r + pad;
    return segmentIntersectsEllipseOrCircle(x1, z1, x2, z2, obs.x, obs.z, r, r);
  }
  if (obs.type === 'ellipse') {
    return segmentIntersectsEllipseOrCircle(x1, z1, x2, z2, obs.x, obs.z, obs.rx + pad, obs.rz + pad);
  }
  return segmentIntersectsAABB(
    x1,
    z1,
    x2,
    z2,
    obs.minX - pad,
    obs.maxX + pad,
    obs.minZ - pad,
    obs.maxZ + pad
  );
}

export function findStaticObstacleBlocker(room, x1, z1, x2, z2, petRadius = 0.45, opts = {}) {
  const obstacles = getStaticObstaclesForRoom(room, opts);
  if (obstacles.length === 0) return null;

  const pad = getObstaclePad(petRadius) * 0.94;
  let nearest = null;
  let bestT = Infinity;

  for (const obs of obstacles) {
    const hit = segmentIntersectsObstacle(x1, z1, x2, z2, obs, pad);
    if (!hit) continue;

    // Falls Startpunkt minimal im Randbereich liegt und sich das Segment sofort herausbewegt -> nicht blockieren
    if (hit.tEnter <= 0.001 && hit.tExit < 0.16) {
      const endClear = signedDistanceToObstacleXZ(x2, z2, obs);
      const startClear = signedDistanceToObstacleXZ(x1, z1, obs);
      if (endClear > startClear + 0.08) continue;
    }

    if (hit.tEnter < bestT) {
      bestT = hit.tEnter;
      nearest = { obstacle: obs, tEnter: hit.tEnter, tExit: hit.tExit };
    }
  }

  return nearest;
}

export function computeStaticDetour(room, x1, z1, x2, z2, petRadius = 0.45, bounds = null, opts = {}) {
  const blockerInfo = findStaticObstacleBlocker(room, x1, z1, x2, z2, petRadius, opts);
  if (!blockerInfo) return null;

  const obs = blockerInfo.obstacle;
  const pad = getObstaclePad(petRadius);
  const dPad = pad + 0.24;
  const margin = Number.isFinite(opts?.margin) ? opts.margin : 0.30;
  const minBX = bounds ? bounds.minX + margin : -Infinity;
  const maxBX = bounds ? bounds.maxX - margin : Infinity;
  const minBZ = bounds ? bounds.minZ + margin : -Infinity;
  const maxBZ = bounds ? bounds.maxZ - margin : Infinity;

  let rawCandidates;
  if (obs.type === 'circle') {
    const R = obs.r + dPad;
    const segAng = Math.atan2(z2 - z1, x2 - x1);
    rawCandidates = [];
    for (const off of [Math.PI * 0.5, -Math.PI * 0.5, Math.PI * 0.33, -Math.PI * 0.33, Math.PI * 0.67, -Math.PI * 0.67]) {
      const a = segAng + off;
      rawCandidates.push({ x: obs.x + Math.cos(a) * R, z: obs.z + Math.sin(a) * R });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      rawCandidates.push({ x: obs.x + Math.cos(a) * R, z: obs.z + Math.sin(a) * R });
    }
  } else if (obs.type === 'ellipse') {
    const Rx = obs.rx + dPad;
    const Rz = obs.rz + dPad;
    rawCandidates = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      rawCandidates.push({ x: obs.x + Math.cos(a) * Rx, z: obs.z + Math.sin(a) * Rz });
    }
  } else {
    const midX = (obs.minX + obs.maxX) * 0.5;
    const midZ = (obs.minZ + obs.maxZ) * 0.5;
    rawCandidates = [
      { x: obs.minX - dPad, z: obs.maxZ + dPad },
      { x: obs.maxX + dPad, z: obs.maxZ + dPad },
      { x: obs.minX - dPad, z: obs.minZ - dPad },
      { x: obs.maxX + dPad, z: obs.minZ - dPad },
      { x: midX, z: obs.maxZ + dPad },
      { x: midX, z: obs.minZ - dPad },
      { x: obs.minX - dPad, z: midZ },
      { x: obs.maxX + dPad, z: midZ }
    ];
  }

  let best = null;
  let bestScore = Infinity;

  const isDigPerimeterObs =
    room === 'garden' &&
    (obs.id.startsWith('dig_rim_arc') || obs.id === 'dig_sign' || obs.id === 'dig_trowel');
  const startInDig =
    isDigPerimeterObs &&
    Math.hypot((x1 - DIG_BED_CENTER.x) / DIG_BED_CENTER.rx, (z1 - DIG_BED_CENTER.z) / DIG_BED_CENTER.rz) < 0.95;
  const endInDig =
    isDigPerimeterObs &&
    Math.hypot((x2 - DIG_BED_CENTER.x) / DIG_BED_CENTER.rx, (z2 - DIG_BED_CENTER.z) / DIG_BED_CENTER.rz) < 0.95;

  for (const raw of rawCandidates) {
    const cx = clamp(raw.x, minBX, maxBX);
    const cz = clamp(raw.z, minBZ, maxBZ);
    const d1 = distXZ(x1, z1, cx, cz);
    const d2 = distXZ(cx, cz, x2, z2);
    if (d1 < 0.22 || d2 < 0.22) continue;

    // Nie beim Umfahren der Buddel-Beet-Palisaden in das Innere des Hufeisens abbiegen!
    if (isDigPerimeterObs && !startInDig && !endInDig) {
      const uCand = Math.hypot((cx - DIG_BED_CENTER.x) / DIG_BED_CENTER.rx, (cz - DIG_BED_CENTER.z) / DIG_BED_CENTER.rz);
      if (uCand < 1.05) continue;
    }

    const clr = getPointStaticClearance(room, cx, cz, petRadius, opts);
    if (clr < -0.02) continue;

    const hitA = segmentIntersectsObstacle(x1, z1, cx, cz, obs, pad * 0.85);
    const hitB = segmentIntersectsObstacle(cx, cz, x2, z2, obs, pad * 0.85);

    // Bevorzuge Umwege, bei denen beide Teilsegmente das Hindernis komplett umgehen
    const penalty = (hitA ? 3.5 : 0) + (hitB ? 2.2 : 0);
    const score = d1 + d2 + penalty;
    if (score < bestScore) {
      bestScore = score;
      best = { x: cx, z: cz, blocker: obs };
    }
  }

  return best;
}

export function computeObstacleDetour(
  room,
  x1,
  z1,
  x2,
  z2,
  petRadius = 0.45,
  bounds = null,
  extraObstacles = [],
  opts = {}
) {
  return computeStaticDetour(room, x1, z1, x2, z2, petRadius, bounds, {
    ...opts,
    extraObstacles
  });
}

// -----------------------------------------------------------------------------
// Dynamische Möbel-Knoten (Plüsch-Couch, Bücherregal, Kräutertisch, Kissenburg, Kratzbaum, Schaukel-Ast, Pappkarton)
// -----------------------------------------------------------------------------
function rotateLocalXZ(cx, cz, lx, lz, rot = 0) {
  const r = Number.isFinite(rot) ? rot : 0;
  const cosR = Math.cos(r);
  const sinR = Math.sin(r);
  return {
    x: cx + lx * cosR + lz * sinR,
    z: cz - lx * sinR + lz * cosR
  };
}

function clampApproachToBounds(pt, bounds, margin = 0.28) {
  if (!bounds) return pt;
  return {
    x: clamp(pt.x, bounds.minX + margin, bounds.maxX - margin),
    z: clamp(pt.z, bounds.minZ + margin, bounds.maxZ - margin)
  };
}

export function buildDynamicSurfaceNodes(furniture = [], unlockedRooms = null, roomsMap = {}) {
  const nodes = [];
  for (const furn of furniture) {
    if (!furn) continue;
    if (unlockedRooms && !unlockedRooms.has(furn.room)) continue;
    const roomCfg = roomsMap[furn.room] || null;
    const floorY = roomCfg?.floorY ?? 0;
    const bounds = roomCfg?.bounds || null;
    const rot = Number.isFinite(furn.rot) ? furn.rot : 0;

    if (furn.itemId === 'plushCouch') {
      const couchSpecs = [
        {
          suffix: 'couch_left',
          couchRole: 'seat',
          lx: -0.58,
          ly: 0.77,
          lz: 0.22,
          alx: -0.58,
          alz: 1.10,
          species: ['cat', 'dog', 'rabbit', 'bird'],
          label: 'Links auf der blauen Couch'
        },
        {
          suffix: 'couch_mid',
          couchRole: 'seat',
          lx: 0.0,
          ly: 0.77,
          lz: 0.22,
          alx: 0.0,
          alz: 1.10,
          species: ['cat', 'dog', 'rabbit', 'bird'],
          label: 'Auf der blauen Couch'
        },
        {
          suffix: 'couch_right',
          couchRole: 'seat',
          lx: 0.62,
          ly: 0.81,
          lz: 0.22,
          alx: 0.62,
          alz: 1.10,
          species: ['cat', 'dog', 'rabbit', 'bird'],
          label: 'Rechts auf der blauen Couch'
        },
        {
          suffix: 'couch_arm_r',
          couchRole: 'arm',
          lx: 1.24,
          ly: 1.14,
          lz: 0.07,
          alx: 1.65,
          alz: 0.87,
          species: ['cat', 'bird'],
          label: 'Auf der Couch-Armlehne'
        },
        {
          suffix: 'couch_back',
          couchRole: 'back',
          lx: 0.0,
          ly: 1.61,
          lz: -0.42,
          alx: 0.0,
          alz: 1.10,
          species: ['cat', 'bird'],
          label: 'Auf der Couch-Lehne'
        }
      ];
      for (const spec of couchSpecs) {
        const pos = rotateLocalXZ(furn.x, furn.z, spec.lx, spec.lz, rot);
        const appr = clampApproachToBounds(rotateLocalXZ(furn.x, furn.z, spec.alx, spec.alz, rot), bounds, 0.28);
        nodes.push({
          id: `${furn.uid}_${spec.suffix}`,
          furnUid: furn.uid,
          itemId: 'plushCouch',
          surfaceGroup: 'couch',
          couchRole: spec.couchRole,
          rot,
          room: furn.room,
          x: pos.x,
          y: floorY + spec.ly,
          z: pos.z,
          approachX: appr.x,
          approachZ: appr.z,
          species: spec.species,
          label: spec.label,
          topic: 'couch',
          icon: '🛋️'
        });
      }
    } else if (furn.itemId === 'bookshelf') {
      const topPos = rotateLocalXZ(furn.x, furn.z, 0.42, 0.0, rot);
      const appr = clampApproachToBounds(rotateLocalXZ(furn.x, furn.z, 1.15, 0.0, rot), bounds, 0.28);
      nodes.push({
        id: `${furn.uid}_bookshelf_top`,
        furnUid: furn.uid,
        itemId: 'bookshelf',
        rot,
        room: furn.room,
        x: topPos.x,
        y: floorY + 2.08,
        z: topPos.z,
        approachX: appr.x,
        approachZ: appr.z,
        species: ['cat', 'bird'],
        label: 'Hoch oben auf dem Bücherregal',
        topic: 'explore',
        icon: '📚'
      });
    } else if (furn.itemId === 'herbTable') {
      const appr = clampApproachToBounds(rotateLocalXZ(furn.x, furn.z, 0.0, 0.84, rot), bounds, 0.28);
      nodes.push({
        id: `${furn.uid}_herb_table`,
        furnUid: furn.uid,
        itemId: 'herbTable',
        surfaceGroup: 'kitchen_herb_table',
        rot,
        room: furn.room,
        x: furn.x,
        y: floorY + 0.66,
        z: furn.z,
        approachX: appr.x,
        approachZ: appr.z,
        species: ['cat', 'bird'],
        label: 'Auf dem Kräutertisch',
        topic: 'kitchen',
        icon: '🌿'
      });
    } else if (furn.itemId === 'loftCushions') {
      const appr = clampApproachToBounds(rotateLocalXZ(furn.x, furn.z, 0.62, 0.88, rot), bounds, 0.28);
      nodes.push({
        id: `${furn.uid}_cushions`,
        furnUid: furn.uid,
        itemId: 'loftCushions',
        rot,
        room: furn.room,
        x: furn.x,
        y: floorY + 0.34,
        z: furn.z,
        approachX: appr.x,
        approachZ: appr.z,
        species: ['cat', 'dog', 'rabbit', 'hamster', 'bird'],
        label: 'In der Kuschel-Kissenburg',
        topic: 'cushion',
        icon: '🛋️'
      });
    } else if (furn.itemId === 'scratchTower') {
      const midPos = rotateLocalXZ(furn.x, furn.z, 0.16, 0.08, rot);
      const appr = clampApproachToBounds(rotateLocalXZ(furn.x, furn.z, 0, 0.78, rot), bounds, 0.28);
      nodes.push({
        id: `scratch_mid_${furn.uid}`,
        furnUid: furn.uid,
        itemId: 'scratchTower',
        kind: 'scratchPerch',
        comfort: 0.84,
        tier: 'mid',
        room: furn.room,
        x: midPos.x,
        y: floorY + 0.96,
        z: midPos.z,
        approachX: appr.x,
        approachZ: appr.z,
        species: ['cat', 'bird'],
        label: 'Auf der mittleren Kratzbaum-Liegefläche',
        topic: 'scratch',
        icon: '🪵'
      });
      nodes.push({
        id: `scratch_top_${furn.uid}`,
        furnUid: furn.uid,
        itemId: 'scratchTower',
        kind: 'scratchLookout',
        comfort: 0.92,
        tier: 'top',
        room: furn.room,
        x: furn.x,
        y: floorY + 1.72,
        z: furn.z,
        approachX: appr.x,
        approachZ: appr.z,
        species: ['cat', 'bird'],
        label: 'Auf der oberen Kratzbaum-Liegefläche',
        topic: 'scratch',
        icon: '🪵'
      });
    } else if (furn.itemId === 'birdPerch') {
      const appr = clampApproachToBounds(rotateLocalXZ(furn.x, furn.z, 0, 0.55, rot), bounds, 0.28);
      nodes.push({
        id: `furn:${furn.uid}`,
        furnUid: furn.uid,
        itemId: 'birdPerch',
        room: furn.room,
        x: furn.x,
        y: floorY + 1.15,
        z: furn.z,
        approachX: appr.x,
        approachZ: appr.z,
        species: ['bird'],
        label: 'Auf dem Schaukel-Ast',
        topic: 'perch',
        icon: '🌿'
      });
    } else if (furn.itemId === 'cardboardBox') {
      const appr = clampApproachToBounds(rotateLocalXZ(furn.x, furn.z, 0, 0.68, rot), bounds, 0.28);
      nodes.push({
        id: `furn:${furn.uid}`,
        furnUid: furn.uid,
        itemId: 'cardboardBox',
        room: furn.room,
        x: furn.x,
        y: floorY + 0.14,
        z: furn.z,
        approachX: appr.x,
        approachZ: appr.z,
        species: ['cat', 'hamster', 'rabbit'],
        label: 'Im Pappkarton',
        topic: 'box',
        icon: '📦'
      });
    }
  }
  return nodes;
}

// -----------------------------------------------------------------------------
// C) Graph-Kanten & Shortest-Path-Suche (Dijkstra)
// -----------------------------------------------------------------------------
const WALK_SURFACE_PAIRS = [
  ['kitchen_counter_left', 'kitchen_counter_mid']
];

const CAT_FLOOR_ENTRY_IDS = new Set([
  'shelf_low',
  'bedroom_bed',
  'atelier_skywalk',
  'kitchen_counter_left',
  'kitchen_counter_mid',
  'kitchen_counter_glass'
]);

const CAT_STATIC_JUMP_PAIRS = [
  ['shelf_low', 'shelf_mid'],
  ['kitchen_counter_mid', 'kitchen_counter_glass']
];

const DOG_RABBIT_FLOOR_ENTRY_IDS = new Set(['bedroom_bed']);

function isNodeAllowedForSpecies(node, species) {
  if (!node) return false;
  if (!Array.isArray(node.species)) return true;
  return node.species.includes(species);
}

function isNodeOccupied(node, occupiedMap, petId) {
  if (!node || !occupiedMap) return false;
  const occ = occupiedMap.get(node.id);
  if (occ && occ !== petId) return true;
  return false;
}

function buildAdjacency(species, allNodes, startNodeId, occupiedMap, petId, options = {}) {
  const nodeMap = new Map();
  for (const n of allNodes) {
    if (!isNodeAllowedForSpecies(n, species)) continue;
    nodeMap.set(n.id, n);
  }

  const adj = new Map();
  adj.set(FLOOR_NODE_ID, []);
  for (const id of nodeMap.keys()) {
    adj.set(id, []);
  }

  const addEdge = (fromId, toId, mode, cost) => {
    if (!adj.has(fromId) || !adj.has(toId)) return;
    if (fromId === toId) return;
    // Zielknoten darf nicht fremd belegt sein (außer Rückkehr zum Boden)
    if (toId !== FLOOR_NODE_ID) {
      const targetNode = nodeMap.get(toId);
      if (isNodeOccupied(targetNode, occupiedMap, petId)) return;
    }
    adj.get(fromId).push({ to: toId, mode, cost });
  };

  const addBidirectional = (aId, bId, mode, costAtoB, costBtoA = costAtoB) => {
    addEdge(aId, bId, mode, costAtoB);
    addEdge(bId, aId, mode, costBtoA);
  };

  const startX = typeof options.startX === 'number' ? options.startX : null;
  const startZ = typeof options.startZ === 'number' ? options.startZ : null;
  const targetNode = options.targetId ? nodeMap.get(options.targetId) : null;

  const floorApproachCost = (node, baseJumpCost = 1.0) => {
    let walkPenalty = 0;
    if (startX !== null && startZ !== null && (!options.startRoom || options.startRoom === node.room)) {
      walkPenalty = distXZ(startX, startZ, node.approachX, node.approachZ) * 0.16;
    }
    const wallShelfAffinity = node.isWallShelf && targetNode?.isWallShelf ? -0.35 : 0;
    return Math.max(0.25, baseJumpCost + walkPenalty + wallShelfAffinity);
  };

  // Hilfsfunktion: dynamische horizontale Walk-Paare auf jeder aufgestellten Plüsch-Couch
  const couchUids = new Set();
  for (const node of nodeMap.values()) {
    if (node.itemId === 'plushCouch' && node.furnUid) {
      couchUids.add(node.furnUid);
    }
  }
  const addCouchWalkEdges = (walkScale = 0.45) => {
    for (const cUid of couchUids) {
      const pairs = [
        [`${cUid}_couch_left`, `${cUid}_couch_mid`],
        [`${cUid}_couch_mid`, `${cUid}_couch_right`]
      ];
      for (const [a, b] of pairs) {
        const na = nodeMap.get(a);
        const nb = nodeMap.get(b);
        if (na && nb) {
          const d = dist3D(na.x, na.y, na.z, nb.x, nb.y, nb.z);
          addBidirectional(a, b, 'walkSurface', 0.45 + d * walkScale);
        }
      }
    }
  };

  // 1. Vögel: direkter 3D-Flug von überall zu jedem Vogel-kompatiblen Knoten (+ horizontales Laufen auf der Couch)
  if (species === 'bird') {
    for (const [id, node] of nodeMap.entries()) {
      const dFloor = startX !== null && startZ !== null ? distXZ(startX, startZ, node.x, node.z) : 1.0;
      addEdge(FLOOR_NODE_ID, id, 'fly', 0.8 + dFloor * 0.25);
      addEdge(id, FLOOR_NODE_ID, 'fly', 0.8);
      for (const [otherId, other] of nodeMap.entries()) {
        if (id === otherId) continue;
        const d3 = dist3D(node.x, node.y, node.z, other.x, other.y, other.z);
        addEdge(id, otherId, 'fly', 0.75 + d3 * 0.28);
      }
    }
    for (const [a, b] of WALK_SURFACE_PAIRS) {
      const na = nodeMap.get(a);
      const nb = nodeMap.get(b);
      if (na && nb) {
        const d = dist3D(na.x, na.y, na.z, nb.x, nb.y, nb.z);
        addBidirectional(a, b, 'walkSurface', 0.45 + d * 0.4);
      }
    }
    addCouchWalkEdges(0.4);
    return { adj, nodeMap };
  }

  // 2. Horizontale Walk-Kanten auf dynamischen Couches & Küchenzeile
  for (const [a, b] of WALK_SURFACE_PAIRS) {
    const na = nodeMap.get(a);
    const nb = nodeMap.get(b);
    if (na && nb) {
      const d = dist3D(na.x, na.y, na.z, nb.x, nb.y, nb.z);
      addBidirectional(a, b, 'walkSurface', 0.45 + d * 0.45);
    }
  }
  addCouchWalkEdges(0.45);

  // 3. Treppen-Kanten (floor <-> stair_mid für Katze & Hund)
  if ((species === 'cat' || species === 'dog') && nodeMap.has('stair_mid')) {
    const sm = nodeMap.get('stair_mid');
    addEdge(FLOOR_NODE_ID, 'stair_mid', 'stairs', floorApproachCost(sm, 1.15));
    addEdge('stair_mid', FLOOR_NODE_ID, 'stairs', 1.15);
  }

  // 4. Katzen-Klettergraph (mehrstufige Sprung-Kanten inkl. dynamischer Möbel!)
  if (species === 'cat') {
    for (const [id, node] of nodeMap.entries()) {
      const isFloorEntry =
        CAT_FLOOR_ENTRY_IDS.has(id) ||
        isCouchSeatNode(node) ||
        isCouchArmNode(node) ||
        isKitchenHerbTableNode(node) ||
        node.itemId === 'loftCushions' ||
        (node.itemId === 'scratchTower' && node.tier === 'mid') ||
        node.itemId === 'cardboardBox';
      if (isFloorEntry) {
        const baseCost = node.itemId === 'scratchTower' ? 1.18 : 0.95;
        addEdge(FLOOR_NODE_ID, id, 'jump', floorApproachCost(node, baseCost));
        addEdge(id, FLOOR_NODE_ID, 'jump', 0.95);
      }
    }

    for (const [a, b] of CAT_STATIC_JUMP_PAIRS) {
      const na = nodeMap.get(a);
      const nb = nodeMap.get(b);
      if (!na || !nb) continue;
      const d3 = dist3D(na.x, na.y, na.z, nb.x, nb.y, nb.z);
      const bothShelves = na.isWallShelf && nb.isWallShelf;
      const isKitchenChain = isKitchenSurfaceNode(na) && isKitchenSurfaceNode(nb);
      const cost = bothShelves
        ? 0.65 + d3 * 0.35
        : isKitchenChain
          ? 0.52 + d3 * 0.28
          : 0.95 + d3 * 0.45;
      addBidirectional(a, b, 'jump', cost);
    }

    // Dynamische Plüsch-Couch-Kanten (intern + zu nahen Wandregalen / Fensterbank im selben Raum)
    const winNode = nodeMap.get('window');
    const shelfLow = nodeMap.get('shelf_low');
    const shelfMid = nodeMap.get('shelf_mid');
    for (const cUid of couchUids) {
      const cLeft = nodeMap.get(`${cUid}_couch_left`);
      const cMid = nodeMap.get(`${cUid}_couch_mid`);
      const cRight = nodeMap.get(`${cUid}_couch_right`);
      const cArm = nodeMap.get(`${cUid}_couch_arm_r`);
      const cBack = nodeMap.get(`${cUid}_couch_back`);
      const internalPairs = [
        [cRight, cArm],
        [cMid, cBack],
        [cBack, cLeft],
        [cBack, cRight]
      ];
      for (const [na, nb] of internalPairs) {
        if (!na || !nb) continue;
        const d3 = dist3D(na.x, na.y, na.z, nb.x, nb.y, nb.z);
        addBidirectional(na.id, nb.id, 'jump', 0.95 + d3 * 0.45);
      }
      if (winNode) {
        for (const cn of [cLeft, cBack]) {
          if (cn && cn.room === winNode.room && distXZ(cn.x, cn.z, winNode.x, winNode.z) <= 2.35) {
            const d3 = dist3D(cn.x, cn.y, cn.z, winNode.x, winNode.y, winNode.z);
            addBidirectional(cn.id, winNode.id, 'jump', 0.95 + d3 * 0.45);
          }
        }
      }
      if (shelfLow) {
        for (const cn of [cArm, cRight, cBack]) {
          if (cn && cn.room === shelfLow.room && distXZ(cn.x, cn.z, shelfLow.x, shelfLow.z) <= 2.35) {
            const d3 = dist3D(cn.x, cn.y, cn.z, shelfLow.x, shelfLow.y, shelfLow.z);
            addBidirectional(cn.id, shelfLow.id, 'jump', 0.95 + d3 * 0.45);
          }
        }
      }
    }

    // Dynamische Bücherregal-Kanten (zu Fensterbank / Regalen / Couch-Lehne / Kratzbaum in Reichweite + Boden-Fallback!)
    const bookshelfNodes = [...nodeMap.values()].filter((n) => isBookshelfTopNode(n));
    for (const bn of bookshelfNodes) {
      addEdge(FLOOR_NODE_ID, bn.id, 'jump', floorApproachCost(bn, 2.35));
      addEdge(bn.id, FLOOR_NODE_ID, 'jump', 1.55);
      for (const other of nodeMap.values()) {
        if (other.id === bn.id || other.room !== bn.room) continue;
        const isClimbBridge =
          other.id === 'window' ||
          other.isWallShelf ||
          isCouchBackNode(other) ||
          other.itemId === 'scratchTower';
        if (!isClimbBridge) continue;
        if (distXZ(bn.x, bn.z, other.x, other.z) <= 2.65) {
          const d3 = dist3D(bn.x, bn.y, bn.z, other.x, other.y, other.z);
          addBidirectional(bn.id, other.id, 'jump', 0.95 + d3 * 0.45);
        }
      }
    }

    // Dynamische Kräutertisch-Kanten (z. B. Sprungbrett hoch zur Küchenzeile, wenn im selben Raum in Reichweite!)
    const herbNodes = [...nodeMap.values()].filter((n) => isKitchenHerbTableNode(n));
    for (const hn of herbNodes) {
      for (const other of nodeMap.values()) {
        if (other.id === hn.id || other.room !== hn.room) continue;
        if (!isKitchenCounterNode(other)) continue;
        if (distXZ(hn.x, hn.z, other.x, other.z) <= 2.45) {
          const d3 = dist3D(hn.x, hn.y, hn.z, other.x, other.y, other.z);
          addBidirectional(hn.id, other.id, 'jump', 0.52 + d3 * 0.28);
        }
      }
    }

    // Dynamische Kratzbaum-Verbindungen (mid <-> top, Fallback floor <-> top, sowie zu shelf_mid / shelf_low / Couch in Reichweite <= 2.6m)
    const scratchNodes = [...nodeMap.values()].filter((n) => n.itemId === 'scratchTower');
    for (const sn of scratchNodes) {
      if (sn.tier === 'mid') {
        const topId = `scratch_top_${sn.furnUid}`;
        if (nodeMap.has(topId)) {
          const tn = nodeMap.get(topId);
          const d3 = dist3D(sn.x, sn.y, sn.z, tn.x, tn.y, tn.z);
          addBidirectional(sn.id, topId, 'jump', 0.85 + d3 * 0.4);
        }
      } else if (sn.tier === 'top') {
        addEdge(FLOOR_NODE_ID, sn.id, 'jump', floorApproachCost(sn, 2.45));
        addEdge(sn.id, FLOOR_NODE_ID, 'jump', 1.45);
      }

      if (shelfMid && shelfMid.room === sn.room && distXZ(sn.x, sn.z, shelfMid.x, shelfMid.z) <= 2.6) {
        const d3 = dist3D(sn.x, sn.y, sn.z, shelfMid.x, shelfMid.y, shelfMid.z);
        addBidirectional(sn.id, 'shelf_mid', 'jump', 1.25 + d3 * 0.5);
      }

      if (sn.tier === 'mid' && shelfLow && shelfLow.room === sn.room && distXZ(sn.x, sn.z, shelfLow.x, shelfLow.z) <= 2.6) {
        const d3 = dist3D(sn.x, sn.y, sn.z, shelfLow.x, shelfLow.y, shelfLow.z);
        addBidirectional(sn.id, 'shelf_low', 'jump', 1.25 + d3 * 0.5);
      }

      if (sn.tier === 'mid') {
        for (const cn of nodeMap.values()) {
          if (cn.room !== sn.room) continue;
          if (!(isCouchSeatNode(cn) || isCouchArmNode(cn))) continue;
          if (distXZ(sn.x, sn.z, cn.x, cn.z) <= 2.4) {
            const d3 = dist3D(sn.x, sn.y, sn.z, cn.x, cn.y, cn.z);
            addBidirectional(sn.id, cn.id, 'jump', 1.2 + d3 * 0.48);
          }
        }
      }
    }
  } else if (species === 'dog' || species === 'rabbit') {
    // Hunde & Kaninchen: Boden <-> blaue Couch / Kissenburg / Himmelbett (+ Kaninchen in Pappkartons)
    for (const [id, node] of nodeMap.entries()) {
      if (
        DOG_RABBIT_FLOOR_ENTRY_IDS.has(id) ||
        isCouchSeatNode(node) ||
        node.itemId === 'loftCushions' ||
        (species === 'rabbit' && node.itemId === 'cardboardBox')
      ) {
        addEdge(FLOOR_NODE_ID, id, 'jump', floorApproachCost(node, 1.0));
        addEdge(id, FLOOR_NODE_ID, 'jump', 1.0);
      }
    }
  } else if (species === 'hamster') {
    for (const [id, node] of nodeMap.entries()) {
      if (node.itemId === 'cardboardBox' || node.itemId === 'loftCushions' || id === 'bedroom_bed') {
        addEdge(FLOOR_NODE_ID, id, 'jump', floorApproachCost(node, 1.0));
        addEdge(id, FLOOR_NODE_ID, 'jump', 1.0);
      }
    }
  }

  // Sicherstellen, dass ein Tier von einem erhöhten Startknoten, der keine direkte Boden-Kante hat
  // (z. B. bookshelf_top), trotzdem über seine Nachbarn absteigen oder notfalls direkt herunterspringen kann
  if (startNodeId && startNodeId !== FLOOR_NODE_ID && adj.has(startNodeId)) {
    const edges = adj.get(startNodeId);
    const hasFloorEdge = edges.some((e) => e.to === FLOOR_NODE_ID);
    if (!hasFloorEdge && species !== 'bird') {
      edges.push({ to: FLOOR_NODE_ID, mode: 'jump', cost: 2.6 });
    }
  }

  return { adj, nodeMap };
}

export function findClimbPlan(
  startNodeId,
  targetNodeId,
  species,
  allNodes,
  occupiedMap = null,
  petId = null,
  options = {}
) {
  if (!targetNodeId || !Array.isArray(allNodes) || allNodes.length === 0) return null;
  const originId = startNodeId || FLOOR_NODE_ID;
  if (originId === targetNodeId) return [];

  const { adj, nodeMap } = buildAdjacency(species, allNodes, originId, occupiedMap, petId, {
    ...options,
    targetId: targetNodeId
  });

  if (!adj.has(originId) || !nodeMap.has(targetNodeId)) return null;
  const targetNode = nodeMap.get(targetNodeId);
  if (isNodeOccupied(targetNode, occupiedMap, petId)) return null;

  // Dijkstra über den kleinen Graphen (< 30 Knoten)
  const dist = new Map();
  const prev = new Map();
  const visited = new Set();
  dist.set(originId, 0);

  while (true) {
    let bestId = null;
    let bestCost = Infinity;
    for (const [id, c] of dist.entries()) {
      if (visited.has(id)) continue;
      if (c < bestCost) {
        bestCost = c;
        bestId = id;
      }
    }
    if (bestId === null || bestId === targetNodeId) break;
    visited.add(bestId);

    const edges = adj.get(bestId) || [];
    for (const edge of edges) {
      if (visited.has(edge.to)) continue;
      // Vermeide unnötigen Umweg runter auf den Boden und wieder hoch, wenn es einen direkten Kletterpfad gibt
      const floorPenalty = edge.to === FLOOR_NODE_ID && originId !== FLOOR_NODE_ID ? 1.4 : 0;
      const nextCost = bestCost + edge.cost + floorPenalty;
      if (nextCost < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, nextCost);
        prev.set(edge.to, { from: bestId, mode: edge.mode });
      }
    }
  }

  if (!prev.has(targetNodeId)) return null;

  const steps = [];
  let cur = targetNodeId;
  while (cur !== originId) {
    const p = prev.get(cur);
    if (!p) return null;
    if (cur !== FLOOR_NODE_ID) {
      const node = nodeMap.get(cur);
      if (node) {
        steps.unshift({ mode: p.mode, node });
      }
    } else {
      // Abstieg auf den Boden als expliziter Schritt, falls Start- und Zielknoten nicht direkt verbunden sind
      steps.unshift({ mode: p.mode, node: null, toFloor: true });
    }
    cur = p.from;
  }

  return steps;
}

export function findBestNodeForTarget(
  targetPos,
  species,
  allNodes,
  occupiedMap = null,
  petId = null,
  startNodeId = null,
  petPos = null,
  options = {}
) {
  if (!targetPos || !Array.isArray(allNodes) || allNodes.length === 0) return null;
  const targetRoom = targetPos.room || 'living';
  const targetY = Number.isFinite(targetPos.y) ? targetPos.y : 0;
  const floorY = Number.isFinite(options.floorY) ? options.floorY : 0;
  const petRadius = Number.isFinite(options.petRadius) ? options.petRadius : (species === 'dog' ? 0.6 : 0.48);
  const roomBounds = options.roomBounds || null;

  // Berechne die nächste tatsächlich erreichbare Bodenposition (außerhalb statischer Möbel!)
  let floorX = targetPos.x;
  let floorZ = targetPos.z;
  if (roomBounds) {
    floorX = clamp(floorX, roomBounds.minX + 0.3, roomBounds.maxX - 0.3);
    floorZ = clamp(floorZ, roomBounds.minZ + 0.3, roomBounds.maxZ - 0.3);
  }
  const pushedFloor = pushOutOfStaticObstacles(targetRoom, floorX, floorZ, petRadius, roomBounds);
  const floorDist3D = dist3D(pushedFloor.x, floorY, pushedFloor.z, targetPos.x, targetY, targetPos.z);

  let best = null;
  let bestScore = Infinity;

  for (const node of allNodes) {
    if (node.room !== targetRoom) continue;
    if (!isNodeAllowedForSpecies(node, species)) continue;
    if (isNodeOccupied(node, occupiedMap, petId)) continue;
    // Pappkartons sind kein sinnvoller Laser-Aussichtspunkt an hohen Wänden
    if (node.itemId === 'cardboardBox' && targetY > floorY + 0.5) continue;

    const d3 = dist3D(node.x, node.y, node.z, targetPos.x, targetY, targetPos.z);
    if (d3 > 2.45) continue;

    // Muss das Tier dem 3D-Ziel spürbar näherbringen als der Boden
    if (d3 > floorDist3D - 0.18) continue;

    const plan = findClimbPlan(startNodeId, node.id, species, allNodes, occupiedMap, petId, {
      startX: petPos?.x,
      startZ: petPos?.z,
      startRoom: petPos?.room
    });
    if (!plan) continue;

    // Tiere greifen lieber nach oben/vorne nach dem Lichtpunkt, statt hoch über ihn hinauszuklettern
    const overshootPenalty = node.y > targetY + 0.08 ? (node.y - targetY) * 2.5 : 0;
    const hopPenalty = plan.length * 0.12;
    const stayBonus = startNodeId === node.id ? -0.18 : 0;
    const score = d3 + overshootPenalty + hopPenalty + stayBonus;

    if (score < bestScore) {
      bestScore = score;
      best = {
        node,
        plan,
        dist3D: d3,
        floorDist3D,
        score
      };
    }
  }

  return best;
}
