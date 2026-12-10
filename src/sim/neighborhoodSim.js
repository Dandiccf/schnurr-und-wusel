// Lebendige Nachbarschafts-Simulation „Die Schnurr-Allee“
// Verwaltet Dorf-Kinder am Gartenzaun, Briefträger Opa Emil, Spaziergänger & Straßenverkehr.

export const FENCE_SPOTS = {
  spotA: {
    id: 'spotA',
    pos: [11.8, 0, 5.82],
    yaw: Math.PI,
    insideFencePos: [11.8, 0, 4.15]
  },
  spotB: {
    id: 'spotB',
    pos: [15.6, 0, 5.82],
    yaw: Math.PI,
    insideFencePos: [15.6, 0, 4.15]
  },
  spotC: {
    id: 'spotC',
    pos: [19.4, 0, 1.4],
    yaw: -Math.PI / 2,
    insideFencePos: [17.4, 0, 1.4]
  }
};

export const MAILBOX_POS = [6.15, 0, 5.7];
const MAILMAN_STAND_POS = [6.15, 0, 6.08];
export const PARK_BENCH_POS = [-7.8, 0, 5.98];
const PARK_BENCH_APPROACH_POS = [-7.8, 0, 6.52];
const PARK_BENCH_EXIT_Z = 6.55;
export const BAKERY_STOP_POS = [-14.2, 0, 6.45];

export const NEIGHBORHOOD_OBSTACLES = [
  { id: 'park_bench_front', type: 'aabb', minX: -8.72, maxX: -6.88, minZ: 5.55, maxZ: 6.24, ignoreWhenSitting: true },
  { id: 'parked_bike', type: 'aabb', minX: -12.22, maxX: -10.58, minZ: 5.45, maxZ: 6.18 },
  { id: 'mailbox_post', type: 'aabb', minX: 5.82, maxX: 6.48, minZ: 5.40, maxZ: 6.02, ignoreWhenAtMailbox: true },
  { id: 'lantern_west', type: 'circle', x: -11.4, z: 7.10, r: 0.34 },
  { id: 'lantern_east', type: 'circle', x: 19.3, z: 7.10, r: 0.34 },
  { id: 'park_bench_east', type: 'aabb', minX: 20.12, maxX: 20.88, minZ: -0.10, maxZ: 1.72 }
];

const SIDEWALK_CHILD_Z = 6.52;
const SIDEWALK_MAILMAN_Z = 6.62;
const SIDEWALK_WALKER_Z = 6.72;
const SIDEWALK_MIN_Z = 5.68;
const SIDEWALK_MAX_Z = 7.12;
const SCENIC_PATH_X = 19.6;

const PERSON_RADIUS = 0.34;
const MIN_PERSON_DIST = 0.78;
const RESOLVE_PERSON_DIST = 0.76;
const OBSTACLE_PAD = 0.06;

const CHILD_DEFS = [
  { id: 'mina', name: 'Mina', speed: 1.85 },
  { id: 'leo', name: 'Leo', speed: 1.95 },
  { id: 'tobi', name: 'Tobi', speed: 1.75 }
];

const WALKER_DEFS = [
  { id: 'clara', name: 'Bäckerin Clara', speed: 1.35 },
  { id: 'otto', name: 'Nachbar Otto', speed: 1.25 }
];

export const SHOP_DELIVERY_COOLDOWN_SEC = 360;
export const SHOP_DELIVERY_GLOBAL_COOLDOWN_SEC = 120;

function formatCooldownText(sec) {
  const s = Math.max(1, Math.ceil(sec));
  if (s >= 60) {
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${mins} Min. ${rem} Sek.` : `${mins} Min.`;
  }
  return `${s} Sek.`;
}

export const SHOP_DELIVERY_DEFS = {
  bakery: {
    shopId: 'bakery',
    characterId: 'bruno',
    senderName: 'Bäcker Bruno',
    shopName: 'Bäckerei Krümel',
    icon: '🥐',
    speechIcon: '🥐',
    walkSpeech: 'Frische Knusper-Leckerlis für euch!',
    arriveSpeech: 'Frische Knusper-Leckerlis für euch!',
    farewellSpeech: 'Lasst es euch schmecken, ihr Lieben!',
    startPos: [-13.9, 0, 1.95],
    doorExitPos: [-13.7, 0, 5.2],
    targetPos: [3.4, 0, 5.82],
    insideFencePos: [3.4, 0, 4.15],
    transitZ: 6.58,
    speed: 3.35,
    cooldownMessage: (sec) =>
      `🥐 „Bäcker Bruno schiebt gerade frische Brezeln in den Ofen – in ${formatCooldownText(sec)} wieder bereit!“`,
    busyMessage: '🥐 „Bäcker Bruno ist schon mit dem Keks-Korb zu euch unterwegs!“'
  },
  iceCream: {
    shopId: 'iceCream',
    characterId: 'bella',
    senderName: 'Eis-Bella',
    shopName: 'Eis-Bude Bella',
    icon: '🍨',
    speechIcon: '🍨',
    walkSpeech: 'Kühles Tier-Eis für die ganze Bande!',
    arriveSpeech: 'Kühles Tier-Eis für die ganze Bande!',
    farewellSpeech: 'Bis zum nächsten Schleck-Besuch!',
    startPos: [-18.4, 0, 4.95],
    doorExitPos: [-17.8, 0, 6.2],
    targetPos: [4.5, 0, 5.82],
    insideFencePos: [4.5, 0, 4.15],
    transitZ: 6.58,
    speed: 3.45,
    cooldownMessage: (sec) =>
      `🍨 „Eis-Bella rührt gerade frisches Tier-Eis an – in ${formatCooldownText(sec)} wieder bereit!“`,
    busyMessage: '🍨 „Eis-Bella ist schon mit einer kühlen Eis-Überraschung unterwegs!“'
  },
  florist: {
    shopId: 'florist',
    characterId: 'liesl',
    senderName: 'Blumen-Liesl',
    shopName: 'Blumen-Liesl',
    icon: '🌷',
    speechIcon: '💐',
    walkSpeech: 'Ein bunter Blumen-Gruß für euch!',
    arriveSpeech: 'Ein bunter Blumen-Gruß für euch!',
    farewellSpeech: 'Genießt den frischen Blütenduft!',
    startPos: [27.5, 0, 1.65],
    doorExitPos: [25.4, 0, 4.9],
    targetPos: [14.5, 0, 5.82],
    insideFencePos: [14.5, 0, 4.15],
    transitZ: 6.52,
    speed: 2.85,
    cooldownMessage: (sec) =>
      `🌷 „Blumen-Liesl bindet gerade einen frischen Wiesenstrauß – in ${formatCooldownText(sec)} wieder bereit!“`,
    busyMessage: '💐 „Blumen-Liesl spaziert schon mit ihrem Blumenstrauß über die Brücke!“'
  }
};

function normalizeShopId(shopId) {
  const key = String(shopId || '').trim();
  if (SHOP_DELIVERY_DEFS[key]) return key;
  const low = key.toLowerCase();
  if (low === 'bakery' || low === 'bäckerei' || low === 'baeckerei' || low === 'kruemel') return 'bakery';
  if (low === 'icecream' || low === 'ice_cream' || low === 'ice-cream' || low === 'eisladen' || low === 'eisbude') return 'iceCream';
  if (low === 'florist' || low === 'flowershop' || low === 'flower_shop' || low === 'flowers' || low === 'blumenladen' || low === 'blumenliesl') return 'florist';
  return null;
}

const POSTCARD_POOL = [
  {
    sender: 'Bäckerin Clara',
    text: 'Frisch aus dem Ofen der Bäckerei Krümel: liebe Grüße & ein paar Glückstaler für eure Fellnasen!',
    coins: 15,
    happinessBonus: 0.08
  },
  {
    sender: 'Nachbar Otto',
    text: 'Euer Sonnengarten blüht so herrlich – da bleibt jeder an der Schnurr-Allee lächelnd stehen!',
    coins: 14,
    happinessBonus: 0.07
  },
  {
    sender: 'Oma Helga',
    text: 'Aus dem Rosengarten sende ich ganz viele Streicheleinheiten für all eure lieben Schützlinge!',
    coins: 16,
    happinessBonus: 0.09
  },
  {
    sender: 'Mina, Leo & Tobi',
    text: 'Wir haben eure Tiere mit bunter Straßenkreide gemalt – sie sind die süßesten im ganzen Dorf!',
    coins: 18,
    happinessBonus: 0.1
  },
  {
    sender: 'Bürgermeister Brummel',
    text: 'Urkunde für das gemütlichste Tierhaus der Schnurr-Allee – weiter so mit der tollen Pflege!',
    coins: 17,
    happinessBonus: 0.08
  },
  {
    sender: 'Gärtnerin Flora',
    text: 'Ein kleiner Brief mit vierblättrigem Glücksklee und sonnigen Gartengrüßen für eure Bande!',
    coins: 13,
    happinessBonus: 0.07
  },
  {
    sender: 'Dr. Sonnenschein',
    text: 'Beim Vorbeispazieren gesehen: So glänzendes Fell und fröhliche Augen – ein echtes Vorbild!',
    coins: 15,
    happinessBonus: 0.09
  },
  {
    sender: 'Briefträger Opa Emil',
    text: 'Mein liebster Stopp auf der ganzen Runde ist immer euer Gartenzaun! Herzliche Dorfgrüße!',
    coins: 12,
    happinessBonus: 0.08
  }
];

const FENCE_COMPLIMENTS = {
  dog: [
    'Oh, wie süüüß! Der wedelt ja richtig! 💕',
    'Schau mal, ein freundlicher Wuff am Zaun! 🐶',
    'So ein braver, fröhlicher Hund! ✨'
  ],
  cat: [
    'Ooh, wie elegant die Samtpfote schaut! 💕',
    'Schau mal, sie blinzelt uns ganz lieb zu! 🐱',
    'So eine wunderschöne, stolze Katze! ✨'
  ],
  rabbit: [
    'Hihi, es hat Männchen gemacht und gehüpft! 💕',
    'Oh, diese flauschigen Samtohren! 🐰',
    'Ein echter Luftsprung direkt am Zaun! ✨'
  ],
  hamster: [
    'Wie winzig und flink! So putzig! 💕',
    'Schau mal, der kleine Wuschel flitzt los! 🐹',
    'Oh, diese knuffigen Hamsterbäckchen! ✨'
  ],
  bird: [
    'Hör mal! Ein kleines Ständchen für uns! 🎵',
    'Wie hübsch der kleine Vogel singt! 💕',
    'Tschilp, tschilp – wie zauberhaft! 🐦'
  ],
  default: [
    'Oh, wie süüüß! 💕',
    'Schau mal, wie niedlich! ✨',
    'Hallo ihr lieben Tiere! 💕'
  ]
};

const GREET_QUOTES = [
  'Juhuu! Hallo! Eure Tiere sind die allerbesten! 🌟',
  'Winke, winke! Wir kommen jeden Tag so gern vorbei! 💕',
  'Oh wie lieb! Kann ich noch kurz zuschauen? ✨',
  'Hallo! Euer Garten ist der schönste in der Schnurr-Allee! 🏡'
];

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}

function pickRandom(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

function distXZ(ax, az, bx, bz) {
  return Math.hypot(bx - ax, bz - az);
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

export class NeighborhoodSim {
  constructor() {
    this.time = 0;
    this._postcardCursor = Math.floor(Math.random() * POSTCARD_POOL.length);

    // 3 Kinder (Mina, Leo, Tobi)
    this.visitors = CHILD_DEFS.map((def, idx) => ({
      id: def.id,
      name: def.name,
      speed: def.speed,
      active: false,
      state: 'away', // 'away' | 'arriving' | 'watching' | 'leaving'
      x: -24,
      z: SIDEWALK_CHILD_Z,
      yaw: Math.PI / 2,
      waving: false,
      delighted: false,
      spotId: null,
      spotPos: null,
      insideFencePos: null,
      speech: { icon: '', text: '', until: 0 },
      _waypoints: [],
      _watchTimer: 0,
      _delightUntil: 0,
      _complimentGiven: false,
      _nextVisitCooldown: idx === 0 ? 3.8 : idx === 1 ? 16.0 : 28.0,
      _initialVisit: idx === 0
    }));

    // Briefträger Opa Emil
    this.mailman = {
      active: false,
      phase: 'away', // 'away' | 'approaching' | 'at_mailbox' | 'leaving'
      x: -25,
      z: SIDEWALK_MAILMAN_Z,
      yaw: Math.PI / 2,
      speed: 1.85,
      waving: false,
      hasLetterInHand: false,
      speech: { icon: '', text: '', until: 0 },
      _waypoints: [],
      _holdTimer: 0,
      _waveTimer: 0,
      _nextVisitTimer: 22.0,
      _deliveredThisVisit: false
    };

    // Briefkasten-Zustand
    this.mailbox = {
      hasUnreadMail: false,
      pos: [...MAILBOX_POS],
      latestMail: null
    };

    // 2 Spaziergänger (Bäckerin Clara & Nachbar Otto)
    this.walkers = WALKER_DEFS.map((def, idx) => ({
      id: def.id,
      name: def.name,
      speed: def.speed,
      active: false,
      state: 'away', // 'away' | 'walking' | 'sitting' | 'pausing'
      x: -26,
      z: SIDEWALK_WALKER_Z,
      yaw: Math.PI / 2,
      _dir: 1,
      _pauseTimer: 0,
      _plannedStop: null, // 'bench' | 'bakery' | null
      _stopDone: false,
      _benchPhase: null, // null | 'approaching' | 'sitting_down' | 'seated' | 'standing_up' | 'exiting'
      _standWaitTimer: 0,
      _nextWalkTimer: idx === 0 ? 5.5 : 22.0
    }));

    // Straßenverkehr (Pastell-Fahrrad & Mini-Dorfauto „Knutschkugel“ – sauberer Rechtsverkehr!)
    // Straße z ∈ [7.4, 11.2], Mitte 9.3: Ost (+X) = Südspur (z > 9.3), West (-X) = Nordspur (z < 9.3)
    this.vehicles = {
      bike: {
        active: false,
        x: -34,
        z: 10.65,
        dir: 1,
        speed: 2.8,
        _cooldown: 11.0
      },
      car: {
        active: false,
        x: 36,
        z: 8.45,
        dir: -1,
        speed: 2.3,
        headlights: false,
        _cooldown: 17.0
      }
    };

    // Nachbarschafts-Laden-Lieferanten (Bäcker Bruno, Eis-Bella, Blumen-Liesl)
    this.onShopDeliveryArrived = null;
    this.delivery = null;
    this._shopCooldownUntil = {
      bakery: 0,
      iceCream: 0,
      florist: 0
    };
    this._globalShopCooldownUntil = 0;
    this.shopDeliveries = Object.values(SHOP_DELIVERY_DEFS).map((def) => ({
      id: def.characterId,
      characterId: def.characterId,
      shopId: def.shopId,
      name: def.senderName,
      senderName: def.senderName,
      shopName: def.shopName,
      icon: def.icon,
      speechIcon: def.speechIcon,
      speed: def.speed,
      transitZ: def.transitZ,
      startPos: [...def.startPos],
      targetPos: [...def.targetPos],
      insideFencePos: [...def.insideFencePos],
      active: false,
      state: 'away', // 'away' | 'arriving' | 'delivering' | 'leaving'
      phase: 'away', // 'away' | 'approaching' | 'at_fence' | 'leaving'
      arrived: false,
      carryingGoodie: false,
      x: def.startPos[0],
      z: def.startPos[2],
      yaw: def.targetPos[0] >= def.startPos[0] ? Math.PI / 2 : -Math.PI / 2,
      waving: false,
      delighted: false,
      speech: { icon: '', text: '', until: 0 },
      _waypoints: [],
      _holdTimer: 0
    }));
  }

  _isDaytime(hour) {
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    return h >= 7 && h <= 20.5;
  }

  _isNightOrEveningCar(hour) {
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    return h >= 19.5 || h < 6.5;
  }

  _setSpeech(actor, icon, text, duration = 4.5) {
    actor.speech = {
      icon,
      text,
      until: this.time + duration
    };
  }

  _clearExpiredSpeech(actor) {
    if (actor.speech && actor.speech.until > 0 && this.time > actor.speech.until) {
      actor.speech = { icon: '', text: '', until: 0 };
    }
  }

  _collectActivePedestrians() {
    const list = [];

    for (const v of this.visitors) {
      if (!v.active || v.state === 'away') continue;
      let dirX = 0;
      if ((v.state === 'arriving' || v.state === 'leaving') && v._waypoints && v._waypoints.length > 0) {
        const dx = v._waypoints[0].x - v.x;
        if (Math.abs(dx) > 0.12) dirX = Math.sign(dx);
      }
      list.push({
        id: v.id,
        kind: 'visitor',
        actor: v,
        walking: v.state === 'arriving' || v.state === 'leaving',
        anchored: v.state === 'watching',
        softAnchored: false,
        isSitting: false,
        isAtMailbox: false,
        baseLaneZ: SIDEWALK_CHILD_Z,
        dirX,
        prevX: v.x,
        prevZ: v.z
      });
    }

    const m = this.mailman;
    if (m.active && m.phase !== 'away') {
      let dirX = 0;
      if ((m.phase === 'approaching' || m.phase === 'leaving') && m._waypoints && m._waypoints.length > 0) {
        const dx = m._waypoints[0].x - m.x;
        if (Math.abs(dx) > 0.12) dirX = Math.sign(dx);
      }
      list.push({
        id: 'mailman',
        kind: 'mailman',
        actor: m,
        walking: m.phase === 'approaching' || m.phase === 'leaving',
        anchored: m.phase === 'at_mailbox',
        softAnchored: false,
        isSitting: false,
        isAtMailbox: m.phase === 'at_mailbox' || (Math.abs(m.x - MAILMAN_STAND_POS[0]) < 0.45 && m.z < 6.3),
        baseLaneZ: SIDEWALK_MAILMAN_Z,
        dirX,
        prevX: m.x,
        prevZ: m.z
      });
    }

    for (const w of this.walkers) {
      if (!w.active || w.state === 'away') continue;
      list.push({
        id: w.id,
        kind: 'walker',
        actor: w,
        walking: w.state === 'walking',
        anchored: w.state === 'sitting',
        softAnchored: w.state === 'pausing',
        isSitting: w.state === 'sitting',
        isAtMailbox: false,
        baseLaneZ: SIDEWALK_WALKER_Z,
        dirX: w.state === 'walking' ? w._dir : 0,
        prevX: w.x,
        prevZ: w.z
      });
    }

    for (const d of this.shopDeliveries) {
      if (!d.active || d.phase === 'away') continue;
      let dirX = 0;
      if ((d.phase === 'approaching' || d.phase === 'leaving') && d._waypoints && d._waypoints.length > 0) {
        const dx = d._waypoints[0].x - d.x;
        if (Math.abs(dx) > 0.12) dirX = Math.sign(dx);
      }
      list.push({
        id: d.id,
        kind: 'shopDelivery',
        actor: d,
        walking: d.phase === 'approaching' || d.phase === 'leaving',
        anchored: d.phase === 'at_fence',
        softAnchored: false,
        isSitting: false,
        isAtMailbox: false,
        baseLaneZ: d.transitZ,
        dirX,
        prevX: d.x,
        prevZ: d.z
      });
    }

    return list;
  }

  _findSafeSpawnX(desiredX, z) {
    const peds = this._collectActivePedestrians();
    let x = desiredX;
    const stepDir = desiredX < 0 ? -1.15 : 1.15;
    for (let attempt = 0; attempt < 8; attempt++) {
      const blocked = peds.some((p) => distXZ(x, z, p.actor.x, p.actor.z) < MIN_PERSON_DIST + 0.35);
      if (!blocked) break;
      x += stepDir;
    }
    return x;
  }

  _getSidewalkZCorridor(x, isAtMailbox = false) {
    let minZ = SIDEWALK_MIN_Z;
    let maxZ = SIDEWALK_MAX_Z;

    for (const obs of NEIGHBORHOOD_OBSTACLES) {
      if (obs.type === 'aabb' && obs.minZ >= 5.0) {
        const marginX = OBSTACLE_PAD + 0.14;
        if (x >= obs.minX - marginX && x <= obs.maxX + marginX) {
          if (obs.ignoreWhenAtMailbox && isAtMailbox) {
            minZ = Math.max(minZ, obs.maxZ + 0.02);
          } else {
            minZ = Math.max(minZ, obs.maxZ + OBSTACLE_PAD + 0.02);
          }
        }
      } else if (obs.type === 'circle') {
        const rad = obs.r + OBSTACLE_PAD + 0.02;
        const dx = Math.abs(x - obs.x);
        if (dx < rad + 0.32) {
          const chord = dx < rad ? Math.sqrt(rad * rad - dx * dx) : 0;
          maxZ = Math.min(maxZ, obs.z - Math.max(chord, rad * 0.72));
        }
      }
    }

    if (minZ > maxZ) {
      const mid = (minZ + maxZ) * 0.5;
      return { minZ: mid, maxZ: mid };
    }
    return { minZ, maxZ };
  }

  _computeSidewalkAvoidance(actor, desiredZ, dirX, isAtMailbox = false) {
    const cNow = this._getSidewalkZCorridor(actor.x, isAtMailbox);
    const cAhead = dirX !== 0 ? this._getSidewalkZCorridor(actor.x + dirX * 0.72, isAtMailbox) : cNow;
    let safeMinZ = Math.max(cNow.minZ, cAhead.minZ);
    let safeMaxZ = Math.min(cNow.maxZ, cAhead.maxZ);
    if (safeMinZ > safeMaxZ) {
      safeMinZ = cNow.minZ;
      safeMaxZ = cNow.maxZ;
    }

    let targetZ = clamp(desiredZ, safeMinZ, safeMaxZ);
    let speedScale = 1.0;

    if (dirX === 0) {
      return { targetZ, speedScale };
    }

    const peds = this._collectActivePedestrians();
    for (const other of peds) {
      if (other.actor === actor) continue;
      if (other.actor.z < 5.35) continue;

      const dx = other.actor.x - actor.x;
      const dz = other.actor.z - actor.z;
      const absDx = Math.abs(dx);
      const absDz = Math.abs(dz);

      // Engstelle bei Fahrradständer + Laterne West (x ≈ -11.4): Gegenverkehr kurz passieren lassen!
      if (other.walking && other.dirX * dirX < 0) {
        const otherInPinch = other.actor.x >= -12.35 && other.actor.x <= -10.45;
        const approachingPinch =
          (dirX > 0 && actor.x < -12.15 && actor.x > -13.9) ||
          (dirX < 0 && actor.x > -10.65 && actor.x < -8.9);
        if (otherInPinch && approachingPinch) {
          speedScale = Math.min(speedScale, 0.08);
          targetZ = clamp(7.02, safeMinZ, safeMaxZ);
          continue;
        }
      }

      if (absDx >= 2.25) continue;

      // Vorausschauendes Rechts-Ausweichen bei Gegenverkehr auf dem Gehweg
      if (other.walking && other.dirX * dirX < 0 && dx * dirX > -0.75 && absDz < 0.95) {
        const proximity = clamp(1 - absDx / 2.25, 0.25, 1.0);
        // Rechtsverkehr: Ostwärts (+X) -> südlich (6.88..7.05), Westwärts (-X) -> nördlich (6.28..6.34 bzw. 5.84 vor Laterne Ost)
        let preferredZ;
        if (dirX > 0) {
          preferredZ = Math.min(7.05, safeMaxZ);
        } else {
          const idealNorth = safeMaxZ - (MIN_PERSON_DIST + 0.06);
          preferredZ = clamp(Math.min(6.30, idealNorth), safeMinZ, safeMaxZ);
        }
        targetZ = targetZ + (preferredZ - targetZ) * proximity;
      } else if (dx * dirX > -0.65 && absDx < 1.85 && absDz < 0.92) {
        // An stehenden Personen (Bank, Briefkasten, Zaun, Bäckerei) oder langsameren Vorausgehenden vorbeisteuern
        const southOpt = other.actor.z + MIN_PERSON_DIST + 0.08;
        const northOpt = other.actor.z - (MIN_PERSON_DIST + 0.08);
        let bypassZ = targetZ;
        if (southOpt <= safeMaxZ + 0.04) {
          bypassZ = clamp(southOpt, safeMinZ, safeMaxZ);
        } else if (northOpt >= safeMinZ - 0.04) {
          bypassZ = clamp(northOpt, safeMinZ, safeMaxZ);
        } else {
          bypassZ = Math.abs(safeMaxZ - other.actor.z) >= Math.abs(other.actor.z - safeMinZ) ? safeMaxZ : safeMinZ;
        }
        const proximity = clamp(1 - absDx / 1.85, 0.35, 1.0);
        targetZ = targetZ + (bypassZ - targetZ) * proximity;
      }
    }

    return { targetZ: clamp(targetZ, safeMinZ, safeMaxZ), speedScale };
  }

  _buildApproachWaypoints(spot, startX) {
    const wps = [];
    if (spot.id === 'spotC') {
      wps.push({ x: SCENIC_PATH_X, z: SIDEWALK_CHILD_Z, transit: true });
      wps.push({ x: SCENIC_PATH_X, z: spot.pos[2], transit: true });
      wps.push({ x: spot.pos[0], z: spot.pos[2], transit: false });
    } else {
      if (Math.abs(startX - spot.pos[0]) > 0.15) {
        wps.push({ x: spot.pos[0], z: SIDEWALK_CHILD_Z, transit: true });
      }
      wps.push({ x: spot.pos[0], z: spot.pos[2], transit: false });
    }
    return wps;
  }

  _buildLeaveWaypoints(spot, exitX) {
    const wps = [];
    if (spot && spot.id === 'spotC') {
      wps.push({ x: SCENIC_PATH_X, z: spot.pos[2], transit: true });
      wps.push({ x: SCENIC_PATH_X, z: SIDEWALK_CHILD_Z, transit: true });
      wps.push({ x: exitX, z: SIDEWALK_CHILD_Z, exit: true });
    } else {
      const curX = spot ? spot.pos[0] : 11.8;
      wps.push({ x: curX, z: SIDEWALK_CHILD_Z, transit: true });
      wps.push({ x: exitX, z: SIDEWALK_CHILD_Z, exit: true });
    }
    return wps;
  }

  _moveAlongWaypoints(actor, dt, baseLaneZ = SIDEWALK_CHILD_Z, isAtMailbox = false) {
    if (!actor._waypoints || actor._waypoints.length === 0) return true;
    const wp = actor._waypoints[0];
    const dx = wp.x - actor.x;
    const dz = wp.z - actor.z;
    const d = Math.hypot(dx, dz);
    const stepDist = actor.speed * dt;

    // Exit-Wegpunkt außerhalb der Dorf-Grenzen: X reicht zum Beenden
    if (wp.exit && Math.abs(dx) <= Math.max(0.45, stepDist + 0.12)) {
      actor._waypoints.shift();
      return actor._waypoints.length === 0;
    }

    // Transit-Wegpunkt auf dem Gehweg: flexibel umschalten, auch wenn Z kurz ausgewichen wurde
    if (wp.transit && actor._waypoints.length > 1) {
      const horizTransit = Math.abs(wp.z - baseLaneZ) < 0.35;
      if (horizTransit && Math.abs(dx) <= Math.max(0.24, stepDist + 0.1) && Math.abs(dz) <= 0.72) {
        actor._waypoints.shift();
        return actor._waypoints.length === 0;
      }
      if (!horizTransit && d <= Math.max(0.24, stepDist + 0.1)) {
        actor._waypoints.shift();
        return actor._waypoints.length === 0;
      }
    }

    // Ziel-Wegpunkt erreicht
    if (!wp.transit && !wp.exit && d <= stepDist + 0.06) {
      actor.x = wp.x;
      actor.z = wp.z;
      actor._waypoints.shift();
      return actor._waypoints.length === 0;
    }

    const isHorizontalSidewalk = actor.z >= 5.5 && wp.z >= 5.5 && Math.abs(dx) > 0.28;
    if (isHorizontalSidewalk) {
      const dirX = Math.sign(dx);
      const { targetZ, speedScale } = this._computeSidewalkAvoidance(actor, wp.z, dirX, isAtMailbox);
      const moveX = dirX * Math.min(Math.abs(dx), stepDist * speedScale);
      const maxLateral = stepDist * 0.95;
      const moveZ = clamp((targetZ - actor.z) * Math.min(1, dt * 6.5), -maxLateral, maxLateral);
      actor.x += moveX;
      actor.z += moveZ;
      if (Math.hypot(moveX, moveZ) > 1e-4) {
        actor.yaw = lerpAngle(actor.yaw, Math.atan2(moveX, moveZ), dt * 10);
      }
    } else {
      if (d > 1e-4) {
        const targetYaw = Math.atan2(dx, dz);
        actor.yaw = lerpAngle(actor.yaw, targetYaw, dt * 10);
        const step = Math.min(d, stepDist);
        actor.x += (dx / d) * step;
        actor.z += (dz / d) * step;
      }
    }
    return false;
  }

  _pickFreeSpot(preferredId = null) {
    const occupied = new Set(
      this.visitors
        .filter((v) => v.active && v.state !== 'leaving' && v.spotId)
        .map((v) => v.spotId)
    );
    if (preferredId && FENCE_SPOTS[preferredId] && !occupied.has(preferredId)) {
      return FENCE_SPOTS[preferredId];
    }
    const free = Object.values(FENCE_SPOTS).filter((s) => !occupied.has(s.id));
    return pickRandom(free);
  }

  _startChildVisit(child, preferredSpotId = null, initialStroll = false) {
    const spot = this._pickFreeSpot(preferredSpotId);
    if (!spot) return false;

    let startX;
    if (initialStroll) {
      // Mina startet sichtbar auf dem Bürgersteig Richtung Guckplatz A, damit der Spieler sie direkt erlebt!
      startX = 2.4;
    } else if (spot.id === 'spotC') {
      startX = Math.random() < 0.65 ? 27.5 : -22.5;
    } else {
      startX = Math.random() < 0.5 ? -22.5 : 27.5;
    }

    startX = this._findSafeSpawnX(startX, SIDEWALK_CHILD_Z);

    child.active = true;
    child.state = 'arriving';
    child.x = startX;
    child.z = SIDEWALK_CHILD_Z;
    child.yaw = spot.pos[0] >= startX ? Math.PI / 2 : -Math.PI / 2;
    child.waving = false;
    child.delighted = false;
    child.spotId = spot.id;
    child.spotPos = [...spot.pos];
    child.insideFencePos = [...spot.insideFencePos];
    child._waypoints = this._buildApproachWaypoints(spot, startX);
    child._watchTimer = randRange(15.0, 24.0);
    child._delightUntil = 0;
    child._complimentGiven = false;
    child._petGiftGiven = false;
    child._initialVisit = false;
    this._setSpeech(child, '🚶', 'Mal schauen, wer im Garten ist!', 3.6);
    return true;
  }

  _sendChildHome(child, reason = 'done') {
    if (child.state === 'leaving' || child.state === 'away') return;
    const spot = child.spotId ? FENCE_SPOTS[child.spotId] : null;
    const exitX = child.x >= 14 ? 29.0 : -25.0;
    child.state = 'leaving';
    child.waving = false;
    child.delighted = false;
    child._waypoints = this._buildLeaveWaypoints(spot, exitX);
    if (reason === 'night') {
      this._setSpeech(child, '🌙', 'Tschüss ihr Lieben, bis morgen!', 4.2);
    } else {
      this._setSpeech(child, '👋', 'Bis bald, ihr Süßen!', 3.6);
    }
  }

  _stepVisitors(dt, hour, weather, pets, events) {
    const isDay = this._isDaytime(hour);
    const activeCount = this.visitors.filter((v) => v.active).length;

    // 1. Bestehende Kinder updaten
    for (const v of this.visitors) {
      this._clearExpiredSpeech(v);

      if (!v.active) {
        if (isDay) {
          v._nextVisitCooldown = Math.max(0, v._nextVisitCooldown - dt);
        }
        continue;
      }

      if (!isDay && v.state !== 'leaving') {
        this._sendChildHome(v, 'night');
      }

      if (v.state === 'arriving') {
        const arrived = this._moveAlongWaypoints(v, dt, SIDEWALK_CHILD_Z, false);
        if (arrived) {
          const spot = FENCE_SPOTS[v.spotId];
          v.state = 'watching';
          v.yaw = spot ? spot.yaw : Math.PI;
          v.waving = true;
          v._watchTimer = weather === 'rain' ? randRange(11.0, 15.0) : randRange(15.0, 24.0);
          this._setSpeech(v, '👋', 'Huhu! Ist jemand im Garten?', 4.2);
          events.push({
            type: 'visitorArrived',
            visitorId: v.id,
            visitorName: v.name,
            spotId: v.spotId,
            x: v.x,
            z: v.z
          });
        }
      } else if (v.state === 'watching') {
        const spot = FENCE_SPOTS[v.spotId];
        if (spot) {
          v.yaw = lerpAngle(v.yaw, spot.yaw, dt * 6);
        }
        v.waving = true;
        v._watchTimer -= dt;

        // Prüfen, ob ein Tier im Garten nah am Zaun ist -> Begeisterung & 1x Zaun-Kompliment!
        const nearbyPet = this._findNearbyGardenPet(v, pets);
        if (nearbyPet) {
          v.delighted = true;
          v._delightUntil = Math.max(v._delightUntil, this.time + 3.2);
          if (!v._complimentGiven) {
            v._complimentGiven = true;
            const pool = FENCE_COMPLIMENTS[nearbyPet.species] || FENCE_COMPLIMENTS.default;
            const quote = pickRandom(pool);
            const coins = randInt(7, 10);
            const fullSpeech = `${v.name}: ${quote}`;
            this._setSpeech(v, '💕', fullSpeech, 5.5);
            events.push({
              type: 'fenceCompliment',
              visitorId: v.id,
              visitorName: v.name,
              petId: nearbyPet.id,
              petName: nearbyPet.name,
              petSpecies: nearbyPet.species,
              coins,
              icon: '💕',
              text: quote,
              fullText: fullSpeech,
              x: v.x,
              z: v.z
            });
          }
        } else if (this.time > v._delightUntil) {
          v.delighted = false;
        }

        if (v._watchTimer <= 0) {
          this._sendChildHome(v, 'done');
        }
      } else if (v.state === 'leaving') {
        const done = this._moveAlongWaypoints(v, dt, SIDEWALK_CHILD_Z, false);
        if (done) {
          v.active = false;
          v.state = 'away';
          v.waving = false;
          v.delighted = false;
          v.spotId = null;
          v.spotPos = null;
          v.insideFencePos = null;
          v._nextVisitCooldown = randRange(16.0, 30.0);
        }
      }
    }

    // 2. Tagsüber 1–2 Kinder gleichzeitig aktiv halten!
    if (isDay) {
      let currentActive = this.visitors.filter((v) => v.active).length;
      if (currentActive < 2) {
        const ready = this.visitors
          .filter((v) => !v.active && v._nextVisitCooldown <= 0)
          .sort((a, b) => (a._initialVisit ? -1 : b._initialVisit ? 1 : 0));

        for (const child of ready) {
          if (currentActive >= 2) break;
          // Beim ersten Start gezielt Mina zu spotA schicken!
          const prefSpot = child._initialVisit ? 'spotA' : null;
          const started = this._startChildVisit(child, prefSpot, child._initialVisit);
          if (started) {
            currentActive += 1;
          }
        }
      }
    }
  }

  _findNearbyGardenPet(visitor, pets) {
    if (!Array.isArray(pets) || pets.length === 0 || !visitor.insideFencePos) return null;
    const [ix, , iz] = visitor.insideFencePos;
    const [sx, , sz] = visitor.spotPos || [visitor.x, 0, visitor.z];
    let best = null;
    let bestDist = Infinity;

    for (const pet of pets) {
      if (!pet || pet.room !== 'garden') continue;
      if (pet.state === 'sleep' || pet.state === 'stairs') continue;
      const dInside = distXZ(pet.x, pet.z, ix, iz);
      const dSpot = distXZ(pet.x, pet.z, sx, sz);
      // Großzügiger Zaun-Radius: erfasst Hunde direkt am Zaun, Katzen (~1.5m davor) & Vögel/Kaninchen!
      if (dInside <= 2.45 || dSpot <= 3.65) {
        if (dInside < bestDist) {
          bestDist = dInside;
          best = pet;
        }
      }
    }
    return best;
  }

  _stepMailman(dt, hour, events) {
    const m = this.mailman;
    this._clearExpiredSpeech(m);
    const isDay = this._isDaytime(hour);

    if (!m.active) {
      if (isDay) {
        m._nextVisitTimer -= dt;
        if (m._nextVisitTimer <= 0) {
          m.active = true;
          m.phase = 'approaching';
          m.x = this._findSafeSpawnX(-25, SIDEWALK_MAILMAN_Z);
          m.z = SIDEWALK_MAILMAN_Z;
          m.yaw = Math.PI / 2;
          m.waving = false;
          m.hasLetterInHand = true;
          m._deliveredThisVisit = false;
          m._waypoints = [
            { x: MAILMAN_STAND_POS[0], z: SIDEWALK_MAILMAN_Z, transit: true },
            { x: MAILMAN_STAND_POS[0], z: MAILMAN_STAND_POS[2], transit: false }
          ];
          this._setSpeech(m, '📮', 'Post für die Schnurr-Allee!', 4.0);
        }
      }
      return;
    }

    if (m.phase === 'approaching') {
      const nearMailbox = Math.abs(m.x - MAILMAN_STAND_POS[0]) < 0.5;
      const arrived = this._moveAlongWaypoints(m, dt, SIDEWALK_MAILMAN_Z, nearMailbox);
      if (arrived) {
        m.phase = 'at_mailbox';
        m.x = MAILMAN_STAND_POS[0];
        m.z = MAILMAN_STAND_POS[2];
        m.yaw = Math.PI;
        m._holdTimer = 3.5;
        m.waving = false;
        this._setSpeech(m, '💌', 'Eine liebe Postkarte für euch!', 4.2);
      }
    } else if (m.phase === 'at_mailbox') {
      m.x = MAILMAN_STAND_POS[0];
      m.z = MAILMAN_STAND_POS[2];
      m.yaw = lerpAngle(m.yaw, Math.PI, dt * 8);
      m._holdTimer -= dt;

      // Im letzten Drittel des Stopps Brief einwerfen & Richtung Garten winken
      if (!m._deliveredThisVisit && m._holdTimer <= 1.1) {
        m._deliveredThisVisit = true;
        m.hasLetterInHand = false;
        m.waving = true;
        const postcard = this._nextPostcard();
        this.mailbox.hasUnreadMail = true;
        this.mailbox.latestMail = postcard;
        this._setSpeech(m, '👋', 'Schönen Tag euch und den Tierchen!', 4.5);
        events.push({
          type: 'mailDelivered',
          mail: { ...postcard },
          pos: [...MAILBOX_POS]
        });
      }

      if (m._holdTimer <= 0) {
        m.phase = 'leaving';
        m.waving = true;
        m._waveTimer = 3.0;
        m._waypoints = [
          { x: MAILMAN_STAND_POS[0], z: SIDEWALK_MAILMAN_Z, transit: true },
          { x: 32.0, z: SIDEWALK_MAILMAN_Z, exit: true }
        ];
      }
    } else if (m.phase === 'leaving') {
      if (m._waveTimer > 0) {
        m._waveTimer = Math.max(0, m._waveTimer - dt);
        if (m._waveTimer <= 0) {
          m.waving = false;
        }
      }
      const nearMailbox = Math.abs(m.x - MAILMAN_STAND_POS[0]) < 0.5;
      const done = this._moveAlongWaypoints(m, dt, SIDEWALK_MAILMAN_Z, nearMailbox);
      if (done) {
        m.active = false;
        m.phase = 'away';
        m.waving = false;
        m.hasLetterInHand = false;
        m._nextVisitTimer = randRange(75.0, 105.0);
      }
    }
  }

  _nextPostcard() {
    const card = POSTCARD_POOL[this._postcardCursor % POSTCARD_POOL.length];
    this._postcardCursor = (this._postcardCursor + 1) % POSTCARD_POOL.length;
    return {
      sender: card.sender,
      text: card.text,
      coins: card.coins,
      happinessBonus: card.happinessBonus
    };
  }

  _stepWalkers(dt, hour) {
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    const walkersAllowed = h >= 6.5 && h <= 21.5;

    for (const w of this.walkers) {
      if (!w.active) {
        if (walkersAllowed) {
          w._nextWalkTimer -= dt;
          if (w._nextWalkTimer <= 0) {
            const otherActive = this.walkers.some((o) => o.id !== w.id && o.active);
            // Gemütlich abwechselnd spazieren (manchmal begegnen sie sich auch kurz)
            if (otherActive && Math.random() < 0.45) {
              w._nextWalkTimer = randRange(8.0, 14.0);
              continue;
            }
            const fromLeft = Math.random() < 0.55;
            w.active = true;
            w.state = 'walking';
            w._dir = fromLeft ? 1 : -1;
            w.x = this._findSafeSpawnX(fromLeft ? -26.0 : 30.0, SIDEWALK_WALKER_Z);
            w.z = SIDEWALK_WALKER_Z;
            w.yaw = w._dir > 0 ? Math.PI / 2 : -Math.PI / 2;
            w._stopDone = false;
            w._benchPhase = null;
            w._standWaitTimer = 0;
            const roll = Math.random();
            w._plannedStop = roll < 0.45 ? 'bench' : roll < 0.78 ? 'bakery' : null;
          }
        }
        continue;
      }

      if (w.state === 'sitting') {
        if (w._benchPhase === 'standing_up') {
          // Erst sauber vor die Sitzkante treten (z -> 6.32), bevor auf 'walking' umgeschaltet wird
          const stepOut = Math.min(0.38, 1.15 * dt);
          w.x += (PARK_BENCH_POS[0] - w.x) * Math.min(1, dt * 8);
          w.z = Math.min(6.34, w.z + stepOut);
          w.yaw = lerpAngle(w.yaw, 0, dt * 10);
          if (w.z >= 6.32) {
            w.state = 'walking';
            w._benchPhase = 'exiting';
            w._stopDone = true;
          }
        } else {
          // Sanft auf die Sitzfläche (-7.8, 5.98) gleiten & ruhen
          const dx = PARK_BENCH_POS[0] - w.x;
          const dz = PARK_BENCH_POS[2] - w.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.015) {
            const step = Math.min(dist, 1.25 * dt);
            w.x += (dx / dist) * step;
            w.z += (dz / dist) * step;
          } else {
            w.x = PARK_BENCH_POS[0];
            w.z = PARK_BENCH_POS[2];
            w._benchPhase = 'seated';
          }
          w.yaw = lerpAngle(w.yaw, 0, dt * 8);
          w._pauseTimer -= dt;
          if (w._pauseTimer <= 0 || !walkersAllowed) {
            // Kurz prüfen, ob gerade jemand direkt vor der Bank vorbeigeht
            const peds = this._collectActivePedestrians();
            const frontBlocked = peds.some(
              (p) => p.actor !== w && Math.abs(p.actor.x - PARK_BENCH_POS[0]) < 0.92 && p.actor.z < 7.02
            );
            if (!frontBlocked || w._standWaitTimer > 3.5) {
              w._benchPhase = 'standing_up';
              w._standWaitTimer = 0;
            } else {
              w._standWaitTimer += dt;
            }
          }
        }
      } else if (w.state === 'pausing') {
        // Vor der Bäckerei verweilen (kann bei Vorbeigehenden sanft nach Norden Richtung Schaufenster ausweichen)
        w.x += (BAKERY_STOP_POS[0] - w.x) * Math.min(1, dt * 3);
        w.z += (BAKERY_STOP_POS[2] - w.z) * Math.min(1, dt * 2.5);
        w.yaw = lerpAngle(w.yaw, Math.PI, dt * 8);
        w._pauseTimer -= dt;
        if (w._pauseTimer <= 0 || !walkersAllowed) {
          w.state = 'walking';
          w._stopDone = true;
        }
      } else if (w.state === 'walking') {
        if (w._benchPhase === 'exiting') {
          // Beim Aufstehen erst sauber bis z = 6.55 auf den Gehweg vortreten, dann weiterlaufen!
          const dzExit = PARK_BENCH_EXIT_Z - w.z;
          const step = Math.min(Math.abs(dzExit), w.speed * dt);
          w.z += Math.sign(dzExit || 1) * step;
          w.yaw = lerpAngle(w.yaw, 0, dt * 8);
          if (w.z >= PARK_BENCH_EXIT_Z - 0.03) {
            w._benchPhase = null;
          }
          continue;
        }

        // Parkbank-Anlauf: erst auf Gehweg bis (-7.8, 6.52), dann sauber auf die Sitzfläche schwenken
        const benchTaken = this.walkers.some(
          (o) => o.id !== w.id && (o.state === 'sitting' || o._benchPhase === 'approaching')
        );
        if (
          !w._stopDone &&
          walkersAllowed &&
          w._plannedStop === 'bench' &&
          !benchTaken &&
          Math.abs(w.x - PARK_BENCH_APPROACH_POS[0]) < 1.35
        ) {
          w._benchPhase = 'approaching';
          const dx = PARK_BENCH_APPROACH_POS[0] - w.x;
          const dz = PARK_BENCH_APPROACH_POS[2] - w.z;
          const d = Math.hypot(dx, dz);
          const step = w.speed * dt;
          if (d <= 0.18) {
            // Sicherstellen, dass der Einstieg frei ist
            const peds = this._collectActivePedestrians();
            const crowded = peds.some((p) => p.actor !== w && distXZ(p.actor.x, p.actor.z, PARK_BENCH_POS[0], 6.28) < 0.85);
            if (!crowded) {
              w.x = PARK_BENCH_POS[0];
              w.z = 6.32;
              w.yaw = 0;
              w.state = 'sitting';
              w._benchPhase = 'sitting_down';
              w._standWaitTimer = 0;
              w._pauseTimer = randRange(12.0, 18.0);
              continue;
            }
          } else {
            const dirX = Math.abs(dx) > 0.08 ? Math.sign(dx) : 0;
            const { targetZ, speedScale } = this._computeSidewalkAvoidance(w, PARK_BENCH_APPROACH_POS[2], dirX, false);
            const moveX = (dx / d) * Math.min(d, step * speedScale);
            const moveZ = clamp((targetZ - w.z) * Math.min(1, dt * 6.5), -step, step);
            w.x += moveX;
            w.z += moveZ;
            if (Math.hypot(moveX, moveZ) > 1e-4) {
              w.yaw = lerpAngle(w.yaw, Math.atan2(moveX, moveZ), dt * 10);
            }
            continue;
          }
        } else if (w._benchPhase === 'approaching') {
          w._benchPhase = null;
        }

        const { targetZ, speedScale } = this._computeSidewalkAvoidance(w, SIDEWALK_WALKER_Z, w._dir, false);
        const stepX = w._dir * w.speed * speedScale * dt;
        const maxLat = w.speed * dt * 0.95;
        const stepZ = clamp((targetZ - w.z) * Math.min(1, dt * 6.5), -maxLat, maxLat);
        w.x += stepX;
        w.z += stepZ;
        if (Math.hypot(stepX, stepZ) > 1e-4) {
          w.yaw = lerpAngle(w.yaw, Math.atan2(stepX, stepZ), dt * 8);
        }

        // Bäckerei-Stopp (sauber frei von Laterne/Fahrrad bei (-14.2, 6.45))
        if (!w._stopDone && walkersAllowed && w._plannedStop === 'bakery') {
          const bakeryTaken = this.walkers.some((o) => o.id !== w.id && o.state === 'pausing');
          if (!bakeryTaken && Math.abs(w.x - BAKERY_STOP_POS[0]) < 0.35) {
            w.x = BAKERY_STOP_POS[0];
            w.z = BAKERY_STOP_POS[2];
            w.yaw = Math.PI;
            w.state = 'pausing';
            w._pauseTimer = randRange(5.0, 8.5);
            continue;
          }
        }

        // Außerhalb der Dorf-Grenzen -> Spaziergang beendet
        if ((w._dir > 0 && w.x >= 31.0) || (w._dir < 0 && w.x <= -27.0)) {
          w.active = false;
          w.state = 'away';
          w._benchPhase = null;
          w._nextWalkTimer = randRange(18.0, 34.0);
        }
      }
    }
  }

  _buildShopDeliveryApproachWaypoints(def) {
    const [sx, , sz] = def.startPos;
    const [tx, , tz] = def.targetPos;
    const wps = [];
    if (Array.isArray(def.doorExitPos)) {
      wps.push({ x: def.doorExitPos[0], z: def.doorExitPos[2], transit: false });
      wps.push({ x: def.doorExitPos[0], z: def.transitZ, transit: true });
    } else if (Math.abs(sz - def.transitZ) > 0.12) {
      wps.push({ x: sx, z: def.transitZ, transit: true });
    }
    wps.push({ x: tx, z: def.transitZ, transit: true });
    wps.push({ x: tx, z: tz, transit: false });
    return wps;
  }

  _buildShopDeliveryLeaveWaypoints(def) {
    const [sx, , sz] = def.startPos;
    const [tx] = def.targetPos;
    const wps = [{ x: tx, z: def.transitZ, transit: true }];
    if (Array.isArray(def.doorExitPos)) {
      wps.push({ x: def.doorExitPos[0], z: def.transitZ, transit: true });
      wps.push({ x: def.doorExitPos[0], z: def.doorExitPos[2], transit: false });
    } else {
      wps.push({ x: sx, z: def.transitZ, transit: true });
    }
    wps.push({ x: sx, z: sz, transit: false });
    return wps;
  }

  exportShopCooldowns() {
    const nowMs = Date.now();
    const out = { globalUntilMs: 0, shops: {} };
    const globalRem = Math.max(0, (this._globalShopCooldownUntil || 0) - this.time);
    if (globalRem > 0.5) out.globalUntilMs = Math.round(nowMs + globalRem * 1000);
    for (const key of Object.keys(this._shopCooldownUntil || {})) {
      const rem = Math.max(0, (this._shopCooldownUntil[key] || 0) - this.time);
      if (rem > 0.5) out.shops[key] = Math.round(nowMs + rem * 1000);
    }
    return out;
  }

  importShopCooldowns(saved) {
    if (!saved || typeof saved !== 'object') return;
    const nowMs = Date.now();
    if (typeof saved.globalUntilMs === 'number' && saved.globalUntilMs > nowMs) {
      const rem = Math.min(SHOP_DELIVERY_GLOBAL_COOLDOWN_SEC, (saved.globalUntilMs - nowMs) / 1000);
      this._globalShopCooldownUntil = this.time + rem;
    }
    if (saved.shops && typeof saved.shops === 'object') {
      for (const [key, untilMs] of Object.entries(saved.shops)) {
        if (key in this._shopCooldownUntil && typeof untilMs === 'number' && untilMs > nowMs) {
          const rem = Math.min(SHOP_DELIVERY_COOLDOWN_SEC, (untilMs - nowMs) / 1000);
          this._shopCooldownUntil[key] = this.time + rem;
        }
      }
    }
  }

  _estimateWaypointsDuration(startX, startZ, waypoints, speed) {
    let dist = 0;
    let cx = startX;
    let cz = startZ;
    for (const wp of waypoints) {
      dist += distXZ(cx, cz, wp.x, wp.z);
      cx = wp.x;
      cz = wp.z;
    }
    return dist / Math.max(0.5, speed || 2.5);
  }

  getShopCooldownRemaining(shopId) {
    const canonical = normalizeShopId(shopId);
    if (!canonical) return 0;
    return Math.max(0, (this._shopCooldownUntil[canonical] || 0) - this.time);
  }

  triggerShopDelivery(shopId) {
    const canonical = normalizeShopId(shopId);
    if (!canonical) {
      return {
        ok: false,
        onCooldown: false,
        busy: false,
        remainingSec: 0,
        shopName: '',
        message: 'Diesen Nachbarschafts-Laden kennen wir noch nicht.'
      };
    }

    const def = SHOP_DELIVERY_DEFS[canonical];
    const actor = this.shopDeliveries.find((d) => d.shopId === canonical);
    if (!actor) {
      return { ok: false, onCooldown: false, busy: false, remainingSec: 0, shopName: def.shopName, message: def.busyMessage };
    }

    const remaining = Math.max(0, (this._shopCooldownUntil[canonical] || 0) - this.time);
    const remainingSec = Math.ceil(remaining);

    // Falls der Lieferant gerade schon auf dem Hinweg oder am Zaun ist -> freundlich melden!
    if (actor.active && (actor.phase === 'approaching' || actor.phase === 'at_fence')) {
      return {
        ok: false,
        onCooldown: false,
        busy: true,
        remainingSec,
        shopId: canonical,
        characterId: def.characterId,
        senderName: def.senderName,
        shopName: def.shopName,
        icon: def.icon,
        message: def.busyMessage
      };
    }

    // Falls IRGENDEIN Lieferant gerade schon unterwegs ist -> Anti-Spam (max. 1 Lieferung gleichzeitig)
    const anyBusy = this.shopDeliveries.find(
      (d) => d.active && (d.phase === 'approaching' || d.phase === 'at_fence')
    );
    if (anyBusy && anyBusy.shopId !== canonical) {
      return {
        ok: false,
        onCooldown: false,
        busy: true,
        remainingSec: 10,
        shopId: canonical,
        characterId: def.characterId,
        senderName: def.senderName,
        shopName: def.shopName,
        icon: def.icon,
        message: `${anyBusy.icon || '🎁'} „${anyBusy.senderName} ist gerade schon auf dem Weg zu dir – warte kurz ab!“`
      };
    }

    // Gemütlicher 6-Minuten-Cooldown pro Laden + 2-Minuten-Global-Cooldown (Anti-Spam)
    if (remaining > 0) {
      return {
        ok: false,
        onCooldown: true,
        busy: false,
        remainingSec,
        shopId: canonical,
        characterId: def.characterId,
        senderName: def.senderName,
        shopName: def.shopName,
        icon: def.icon,
        message: def.cooldownMessage(remainingSec)
      };
    }

    const globalRem = Math.max(0, (this._globalShopCooldownUntil || 0) - this.time);
    if (globalRem > 0) {
      const gSec = Math.ceil(globalRem);
      return {
        ok: false,
        onCooldown: true,
        busy: false,
        remainingSec: gSec,
        shopId: canonical,
        characterId: def.characterId,
        senderName: def.senderName,
        shopName: def.shopName,
        icon: def.icon,
        message: `✨ „Gerade war schon Nachbarschafts-Besuch da – schau in ${formatCooldownText(gSec)} wieder bei ${def.shopName} vorbei!“`
      };
    }

    const wps = this._buildShopDeliveryApproachWaypoints(def);
    const etaSec = Math.max(4, Math.round(this._estimateWaypointsDuration(def.startPos[0], def.startPos[2], wps, def.speed)));

    this._shopCooldownUntil[canonical] = this.time + SHOP_DELIVERY_COOLDOWN_SEC;
    this._globalShopCooldownUntil = this.time + SHOP_DELIVERY_GLOBAL_COOLDOWN_SEC;

    actor.active = true;
    actor.phase = 'approaching';
    actor.state = 'arriving';
    actor.arrived = false;
    actor.carryingGoodie = true;
    actor.x = def.startPos[0];
    actor.z = def.startPos[2];
    actor.yaw = def.targetPos[0] >= def.startPos[0] ? Math.PI / 2 : -Math.PI / 2;
    actor.waving = false;
    actor.delighted = false;
    actor._holdTimer = 0;
    actor._waypoints = wps;
    this._setSpeech(actor, def.speechIcon, `${def.senderName}: „${def.walkSpeech}“`, etaSec + 2.5);

    this.delivery = {
      shopId: canonical,
      characterId: def.characterId,
      senderName: def.senderName,
      shopName: def.shopName,
      icon: def.icon,
      arrived: false,
      startedAt: this.time,
      etaSec
    };

    return {
      ok: true,
      shopId: canonical,
      characterId: def.characterId,
      senderName: def.senderName,
      shopName: def.shopName,
      icon: def.icon,
      etaSec
    };
  }

  _stepShopDeliveries(dt, events) {
    for (const d of this.shopDeliveries) {
      this._clearExpiredSpeech(d);
      if (!d.active || d.phase === 'away') continue;

      const def = SHOP_DELIVERY_DEFS[d.shopId];
      if (d.phase === 'approaching') {
        const arrived = this._moveAlongWaypoints(d, dt, d.transitZ, false);
        if (arrived) {
          d.phase = 'at_fence';
          d.state = 'delivering';
          d.arrived = true;
          d.x = d.targetPos[0];
          d.z = d.targetPos[2];
          d.yaw = Math.PI;
          d.waving = true;
          d.delighted = true;
          d._holdTimer = 6.0;
          this._setSpeech(d, def.speechIcon, `${def.senderName}: „${def.arriveSpeech}“`, 6.2);

          if (this.delivery && this.delivery.shopId === d.shopId) {
            this.delivery.arrived = true;
          }

          const payload = {
            shopId: d.shopId,
            characterId: d.characterId,
            senderName: d.senderName,
            shopName: d.shopName,
            icon: d.icon,
            speechIcon: d.speechIcon,
            x: d.x,
            z: d.z,
            insideFencePos: [...d.insideFencePos]
          };
          events.push({
            type: 'shopDeliveryArrived',
            ...payload
          });
          if (typeof this.onShopDeliveryArrived === 'function') {
            try {
              this.onShopDeliveryArrived(payload);
            } catch (_) {
              // Callback-Fehler dürfen die Simulation nie anhalten
            }
          }
        }
      } else if (d.phase === 'at_fence') {
        d.x = d.targetPos[0];
        d.z = d.targetPos[2];
        d.yaw = lerpAngle(d.yaw, Math.PI, dt * 8);
        d.waving = true;
        d.delighted = true;
        d._holdTimer -= dt;
        if (d._holdTimer <= 0) {
          d.phase = 'leaving';
          d.state = 'leaving';
          d.waving = false;
          d.delighted = false;
          d.carryingGoodie = false;
          d._waypoints = this._buildShopDeliveryLeaveWaypoints(def);
          this._setSpeech(d, '👋', `${def.senderName}: ${def.farewellSpeech}`, 3.8);
        }
      } else if (d.phase === 'leaving') {
        const done = this._moveAlongWaypoints(d, dt, d.transitZ, false);
        if (done) {
          d.active = false;
          d.phase = 'away';
          d.state = 'away';
          d.waving = false;
          d.delighted = false;
          d.carryingGoodie = false;
          d.x = d.startPos[0];
          d.z = d.startPos[2];
          if (this.delivery && this.delivery.shopId === d.shopId) {
            this.delivery = null;
          }
        }
      }
    }
  }

  _pushOutOfObstacles(ped) {
    if (ped.anchored && !ped.isSitting) return;
    if (ped.isSitting) return;

    const a = ped.actor;
    const onShopWalkway = Boolean(a.shopId) && (a.x <= -11.0 || a.x >= 23.0);
    const onScenic = !onShopWalkway && a.x >= 18.8 && a.z < 5.65;
    if (onShopWalkway) {
      a.z = clamp(a.z, 1.35, SIDEWALK_MAX_Z);
    } else if (onScenic) {
      a.x = clamp(a.x, 19.05, 20.95);
      a.z = clamp(a.z, -4.5, SIDEWALK_MAX_Z);
    } else {
      a.z = clamp(a.z, SIDEWALK_MIN_Z, SIDEWALK_MAX_Z);
    }

    for (const obs of NEIGHBORHOOD_OBSTACLES) {
      if (obs.ignoreWhenSitting && ped.isSitting) continue;
      const pad = obs.ignoreWhenAtMailbox && ped.isAtMailbox ? 0.02 : OBSTACLE_PAD;

      if (obs.type === 'aabb') {
        const eMinX = obs.minX - pad;
        const eMaxX = obs.maxX + pad;
        const eMinZ = obs.minZ - pad;
        const eMaxZ = obs.maxZ + pad;

        if (a.x > eMinX && a.x < eMaxX && a.z > eMinZ && a.z < eMaxZ) {
          const dLeft = a.x - eMinX;
          const dRight = obs.id === 'park_bench_east' ? Infinity : eMaxX - a.x;
          const dNorth = eMinZ < SIDEWALK_MIN_Z && !onScenic ? Infinity : a.z - eMinZ;
          const dSouth = eMaxZ > SIDEWALK_MAX_Z && !onScenic ? Infinity : eMaxZ - a.z;

          const minD = Math.min(dLeft, dRight, dNorth, dSouth);
          if (minD === dSouth) {
            a.z = eMaxZ;
          } else if (minD === dNorth) {
            a.z = eMinZ;
          } else if (minD === dLeft) {
            a.x = eMinX;
          } else {
            a.x = eMaxX;
          }
        }
      } else if (obs.type === 'circle') {
        const rad = obs.r + pad;
        const cdx = a.x - obs.x;
        const cdz = a.z - obs.z;
        const cd = Math.hypot(cdx, cdz);
        if (cd < rad) {
          if (cd < 1e-4) {
            a.z = obs.z - rad;
          } else {
            let tx = obs.x + (cdx / cd) * rad;
            let tz = obs.z + (cdz / cd) * rad;
            if (!onScenic && tz > SIDEWALK_MAX_Z) {
              const rem = rad * rad - (tx - obs.x) * (tx - obs.x);
              if (rem > 0) {
                tz = obs.z - Math.sqrt(rem) - 0.01;
              } else {
                tz = SIDEWALK_MAX_Z;
              }
            }
            a.x = tx;
            a.z = tz;
          }
        }
      }
    }

    if (!onScenic && !onShopWalkway) {
      a.z = clamp(a.z, SIDEWALK_MIN_Z, SIDEWALK_MAX_Z);
    }
  }

  _resolvePedestrianCollisions(dt, snapshots = null) {
    const peds = this._collectActivePedestrians();
    if (peds.length === 0) return;

    const iterations = 8;
    for (let iter = 0; iter < iterations; iter++) {
      // 1) Person-zu-Person-Separation
      for (let i = 0; i < peds.length; i++) {
        for (let j = i + 1; j < peds.length; j++) {
          const pA = peds[i];
          const pB = peds[j];
          const a = pA.actor;
          const b = pB.actor;

          const dx = b.x - a.x;
          const dz = b.z - a.z;
          const d = Math.hypot(dx, dz);

          if (d < RESOLVE_PERSON_DIST) {
            let wA = pA.anchored ? 0 : pA.softAnchored ? 0.28 : 1.0;
            let wB = pB.anchored ? 0 : pB.softAnchored ? 0.28 : 1.0;
            if (wA + wB <= 0) {
              wA = 0.5;
              wB = 0.5;
            }
            const sumW = wA + wB;

            let nx;
            let nz;
            const bothInWestPinch =
              a.x >= -12.35 && a.x <= -10.45 && b.x >= -12.35 && b.x <= -10.45 && !pA.anchored && !pB.anchored;

            if (bothInWestPinch) {
              // In der Engstelle zwischen Fahrradständer & Laterne primär entlang X separieren!
              const signX = Math.abs(dx) > 1e-3 ? Math.sign(dx) : pA.id < pB.id ? 1 : -1;
              nx = signX;
              nz = 0;
            } else if (d > 1e-4) {
              nx = dx / d;
              nz = dz / d;
              // Bei direktem Gegenverkehr auf gleicher Z-Linie leicht nach Z (Rechtsverkehr) auslenken
              if (pA.walking && pB.walking && pA.dirX * pB.dirX < 0 && Math.abs(nz) < 0.24) {
                const biasZ = pA.dirX > 0 ? -0.35 : 0.35;
                const len = Math.hypot(nx, nz + biasZ);
                nx /= len;
                nz = (nz + biasZ) / len;
              }
            } else {
              nx = 0;
              nz = pA.id < pB.id ? 1 : -1;
            }

            const overlap = RESOLVE_PERSON_DIST - d + 0.005;
            a.x -= nx * overlap * (wA / sumW);
            a.z -= nz * overlap * (wA / sumW);
            b.x += nx * overlap * (wB / sumW);
            b.z += nz * overlap * (wB / sumW);
          }
        }
      }

      // 2) Hindernis-Kollisionsauflösung (AABB + Circle Push-Out)
      for (const ped of peds) {
        this._pushOutOfObstacles(ped);
      }
    }

    // Natürliche Blickrichtung an tatsächliche Ausweich-Bewegung anpassen
    if (snapshots) {
      for (const ped of peds) {
        if (!ped.walking) continue;
        const snap = snapshots.get(ped.actor);
        if (!snap) continue;
        const mdx = ped.actor.x - snap.x;
        const mdz = ped.actor.z - snap.z;
        if (Math.hypot(mdx, mdz) > 0.004) {
          ped.actor.yaw = lerpAngle(ped.actor.yaw, Math.atan2(mdx, mdz), Math.min(1, dt * 8));
        }
      }
    }
  }

  _stepVehicles(dt, hour) {
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    const isDayBike = h >= 6.5 && h <= 21.0;
    const isNightCar = this._isNightOrEveningCar(h);

    // 1. Pastell-Fahrrad
    const bike = this.vehicles.bike;
    if (bike.active) {
      bike.x += bike.dir * bike.speed * dt;
      if ((bike.dir > 0 && bike.x > 34) || (bike.dir < 0 && bike.x < -34)) {
        bike.active = false;
        bike._cooldown = randRange(24.0, 40.0);
      }
    } else if (isDayBike) {
      bike._cooldown -= dt;
      if (bike._cooldown <= 0) {
        const east = Math.random() < 0.5;
        bike.active = true;
        bike.dir = east ? 1 : -1;
        bike.x = east ? -34 : 34;
        // Rechtsverkehr: Ost (+X) fährt rechts am Südrand (10.65), West (-X) rechts am Nordrand (7.95)
        bike.z = east ? 10.65 : 7.95;
        bike.speed = 2.8;
      }
    }

    // 2. Mini-Dorfauto „Knutschkugel“
    const car = this.vehicles.car;
    car.headlights = isNightCar;
    if (car.active) {
      car.speed = isNightCar ? 1.85 : 2.3;
      car.x += car.dir * car.speed * dt;
      if ((car.dir > 0 && car.x > 36) || (car.dir < 0 && car.x < -36)) {
        car.active = false;
        car._cooldown = randRange(38.0, 60.0);
      }
    } else {
      car._cooldown -= dt;
      if (car._cooldown <= 0) {
        const east = Math.random() < 0.5;
        car.active = true;
        car.dir = east ? 1 : -1;
        car.x = east ? -36 : 36;
        // Rechtsverkehr: Ost (+X) auf Südspur (10.15), West (-X) auf Nordspur (8.45)
        car.z = east ? 10.15 : 8.45;
        car.speed = isNightCar ? 1.85 : 2.3;
        car.headlights = isNightCar;
      }
    }
  }

  step(dt, hour = 10.5, weather = 'sunny', pets = []) {
    const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.25);
    if (safeDt <= 0) return { events: [] };

    this.time += safeDt;
    const events = [];

    const preSnapshots = new Map();
    for (const ped of this._collectActivePedestrians()) {
      preSnapshots.set(ped.actor, { x: ped.actor.x, z: ped.actor.z });
    }

    this._stepVisitors(safeDt, hour, weather, pets, events);
    this._stepMailman(safeDt, hour, events);
    this._stepWalkers(safeDt, hour);
    this._stepShopDeliveries(safeDt, events);
    this._resolvePedestrianCollisions(safeDt, preSnapshots);
    this._stepVehicles(safeDt, hour);

    return { events };
  }

  collectMail() {
    if (!this.mailbox.hasUnreadMail) {
      return { ok: false, reason: 'no_mail' };
    }
    const mail = this.mailbox.latestMail || this._nextPostcard();
    this.mailbox.hasUnreadMail = false;
    return {
      ok: true,
      sender: mail.sender,
      text: mail.text,
      coins: mail.coins,
      happinessBonus: mail.happinessBonus ?? 0.08
    };
  }

  greetVisitor(visitorId) {
    const v = this.visitors.find((item) => item.id === visitorId);
    if (!v || !v.active || v.state === 'away') {
      return { ok: false, reason: 'not_available' };
    }
    v.delighted = true;
    v.waving = true;
    v._delightUntil = this.time + 7.5;
    if (v.state === 'watching') {
      v._watchTimer = Math.min(28.0, v._watchTimer + 4.0);
    }
    const quote = pickRandom(GREET_QUOTES);
    this._setSpeech(v, '🌟', `${v.name}: ${quote}`, 5.2);
    return {
      ok: true,
      visitor: this._serializeVisitor(v),
      quote
    };
  }

  notifyFencePetted(visitorId, pet) {
    const v =
      this.visitors.find((item) => item.id === visitorId && item.active && item.state !== 'away') ||
      this.visitors.find((item) => item.active && item.state === 'watching');
    if (!v || !pet) return { ok: false, gifted: false };

    v.delighted = true;
    v.waving = true;
    v._delightUntil = Math.max(v._delightUntil || 0, this.time + 7.0);
    if (v.state === 'watching') {
      v._watchTimer = Math.min(30.0, Math.max(v._watchTimer, 6.5));
    }

    const name = pet.name || 'Kleiner';
    const petLines =
      pet.species === 'dog'
        ? [
            `Ohhh, ${name} lässt sich über den Zaun kraulen! 💕`,
            `Braver ${name}! *kraul kraul* So weich! 🐶`,
            `Hihi, ${name} wedelt ja mit dem ganzen Po! ✨`
          ]
        : pet.species === 'cat'
          ? [
              `Aww, ${name} schnurrt und reibt das Köpfchen am Zaun! 💕`,
              `So samtiges Fell, ${name}! *streichel* 🐱`,
              `Schau mal, ${name} blinzelt uns ganz verliebt zu! ✨`
            ]
          : pet.species === 'rabbit'
            ? [
                `Ooh, ${name} lässt sich die Samtohren kraulen! 🐰💕`,
                `So flauschig! Hallo ${name}! ✨`
              ]
            : pet.species === 'bird'
              ? [
                  `Oh wie süß, ${name} singt direkt für uns! 🎵💕`,
                  `Ein echtes Zaun-Konzert von ${name}! ✨`
                ]
              : [
                  `Hihi, ${name} schnuppert ganz lieb an meinen Fingern! 💕`,
                  `Wie putzig ${name} am Zaun wuselt! ✨`
                ];

    let gifted = false;
    let giftCoins = 0;
    if (!v._petGiftGiven && Math.random() < 0.38) {
      v._petGiftGiven = true;
      gifted = true;
      giftCoins = 6;
      this._setSpeech(v, '🎁', `${v.name}: Hier, ein kleiner Glückstaler für ${name}! ✨`, 5.4);
    } else {
      this._setSpeech(v, '💕', `${v.name}: ${pickRandom(petLines)}`, 5.0);
    }

    return {
      ok: true,
      visitorName: v.name,
      gifted,
      giftCoins
    };
  }

  serializeMailbox() {
    return {
      hasUnreadMail: Boolean(this.mailbox.hasUnreadMail),
      latestMail: this.mailbox.latestMail ? { ...this.mailbox.latestMail } : null
    };
  }

  restoreMailbox(saved) {
    if (!saved || typeof saved !== 'object') return;
    this.mailbox.hasUnreadMail = Boolean(saved.hasUnreadMail);
    if (saved.latestMail && typeof saved.latestMail === 'object' && typeof saved.latestMail.sender === 'string') {
      this.mailbox.latestMail = {
        sender: saved.latestMail.sender,
        text: String(saved.latestMail.text || ''),
        coins: clamp(Math.floor(Number(saved.latestMail.coins) || 15), 12, 18),
        happinessBonus: clamp(Number(saved.latestMail.happinessBonus) || 0.08, 0.03, 0.2)
      };
    } else if (this.mailbox.hasUnreadMail) {
      this.mailbox.latestMail = this._nextPostcard();
    } else {
      this.mailbox.latestMail = null;
    }
  }

  _serializeVisitor(v) {
    return {
      id: v.id,
      name: v.name,
      active: v.active,
      state: v.state,
      x: v.x,
      z: v.z,
      yaw: v.yaw,
      waving: v.waving,
      delighted: v.delighted,
      spotId: v.spotId,
      spotPos: v.spotPos ? [...v.spotPos] : null,
      insideFencePos: v.insideFencePos ? [...v.insideFencePos] : null,
      speech: {
        icon: v.speech.icon,
        text: v.speech.text,
        until: v.speech.until
      }
    };
  }

  _serializeShopDelivery(d) {
    return {
      id: d.id,
      characterId: d.characterId,
      shopId: d.shopId,
      name: d.name,
      senderName: d.senderName,
      shopName: d.shopName,
      icon: d.icon,
      active: d.active,
      visible: d.active,
      state: d.state,
      phase: d.phase,
      arrived: d.arrived,
      carryingGoodie: d.carryingGoodie,
      x: d.x,
      z: d.z,
      yaw: d.yaw,
      waving: d.waving,
      delighted: d.delighted,
      targetPos: [...d.targetPos],
      insideFencePos: [...d.insideFencePos],
      speech: {
        icon: d.speech.icon,
        text: d.speech.text,
        until: d.speech.until
      }
    };
  }

  getState() {
    const visitors = this.visitors.map((v) => this._serializeVisitor(v));
    const fenceVisitors = visitors.filter((v) => v.state === 'watching');
    const m = this.mailman;
    const walkers = this.walkers.map((w) => ({
      id: w.id,
      name: w.name,
      active: w.active,
      state: w.state,
      x: w.x,
      z: w.z,
      yaw: w.yaw
    }));
    const shopDeliveries = this.shopDeliveries.map((d) => this._serializeShopDelivery(d));
    const activeDeliveries = shopDeliveries.filter((d) => d.active);
    const byCharId = {};
    for (const d of shopDeliveries) {
      byCharId[d.id] = d;
    }

    return {
      visitors,
      fenceVisitors,
      mailman: {
        active: m.active,
        phase: m.phase,
        x: m.x,
        z: m.z,
        yaw: m.yaw,
        waving: m.waving,
        hasUnreadMail: this.mailbox.hasUnreadMail,
        hasLetterInHand: m.hasLetterInHand,
        speech: {
          icon: m.speech.icon,
          text: m.speech.text,
          until: m.speech.until
        }
      },
      walkers,
      npcs: [...walkers, ...shopDeliveries],
      shopDeliveries,
      deliveries: shopDeliveries,
      activeDeliveries,
      delivery: this.delivery ? { ...this.delivery } : null,
      shopCooldowns: {
        bakery: Math.ceil(this.getShopCooldownRemaining('bakery')),
        iceCream: Math.ceil(this.getShopCooldownRemaining('iceCream')),
        florist: Math.ceil(this.getShopCooldownRemaining('florist'))
      },
      ...byCharId,
      vehicles: {
        bike: {
          active: this.vehicles.bike.active,
          x: this.vehicles.bike.x,
          z: this.vehicles.bike.z,
          dir: this.vehicles.bike.dir,
          speed: this.vehicles.bike.speed
        },
        car: {
          active: this.vehicles.car.active,
          x: this.vehicles.car.x,
          z: this.vehicles.car.z,
          dir: this.vehicles.car.dir,
          speed: this.vehicles.car.speed,
          headlights: this.vehicles.car.headlights
        }
      },
      mailbox: {
        hasUnreadMail: this.mailbox.hasUnreadMail,
        pos: [...this.mailbox.pos],
        latestMail: this.mailbox.latestMail ? { ...this.mailbox.latestMail } : null
      }
    };
  }
}
