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
const SIDEWALK_DOGWALKER_Z = 6.65;
const SIDEWALK_MIN_Z = 5.68;
const SIDEWALK_MAX_Z = 7.12;
const SCENIC_PATH_X = 19.6;

const ROOF_BIRD_Y_SINGLE = 8.55;
const ROOF_BIRD_Y_UPPER = 12.65;

const WINTER_SNOW_KIDS = [
  { id: 'snowKidA', x: -4.2, z: 12.0 },
  { id: 'snowKidB', x: 3.4, z: 12.15 },
  { id: 'snowKidC', x: -0.5, z: 12.55 }
];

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
    coins: 4,
    happinessBonus: 0.08
  },
  {
    sender: 'Nachbar Otto',
    text: 'Euer Sonnengarten blüht so herrlich – da bleibt jeder an der Schnurr-Allee lächelnd stehen!',
    coins: 4,
    happinessBonus: 0.07
  },
  {
    sender: 'Oma Helga',
    text: 'Aus dem Rosengarten sende ich ganz viele Streicheleinheiten für all eure lieben Schützlinge!',
    coins: 5,
    happinessBonus: 0.09
  },
  {
    sender: 'Mina, Leo & Tobi',
    text: 'Wir haben eure Tiere mit bunter Straßenkreide gemalt – sie sind die süßesten im ganzen Dorf!',
    coins: 6,
    happinessBonus: 0.1
  },
  {
    sender: 'Bürgermeister Brummel',
    text: 'Urkunde für das gemütlichste Tierhaus der Schnurr-Allee – weiter so mit der tollen Pflege!',
    coins: 5,
    happinessBonus: 0.08
  },
  {
    sender: 'Gärtnerin Flora',
    text: 'Ein kleiner Brief mit vierblättrigem Glücksklee und sonnigen Gartengrüßen für eure Bande!',
    coins: 3,
    happinessBonus: 0.07
  },
  {
    sender: 'Dr. Sonnenschein',
    text: 'Beim Vorbeispazieren gesehen: So glänzendes Fell und fröhliche Augen – ein echtes Vorbild!',
    coins: 5,
    happinessBonus: 0.09
  },
  {
    sender: 'Briefträger Opa Emil',
    text: 'Mein liebster Stopp auf der ganzen Runde ist immer euer Gartenzaun! Herzliche Dorfgrüße!',
    coins: 3,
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
    this._hour = 10.5;
    this._weather = 'sunny';
    this._season = 'spring';
    this._hasUpperFloor = false;
    this.umbrellaActive = false;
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

    // 1. Dach-Vogel (fliegt an, landet auf dem Dachfirst, hüpft & zwitschert, fliegt weiter)
    this.roofBird = {
      active: false,
      phase: 'away', // 'away' | 'approaching' | 'perched' | 'leaving'
      x: -22.0,
      y: ROOF_BIRD_Y_SINGLE + 6.0,
      z: -1.2,
      yaw: Math.PI / 2,
      wingFlap: 0,
      chirping: false,
      hopPhase: 0,
      speech: { icon: '', text: '', until: 0 },
      _perchX: -1.5,
      _perchY: ROOF_BIRD_Y_SINGLE,
      _perchZ: -0.6,
      _startX: -22.0,
      _startY: ROOF_BIRD_Y_SINGLE + 6.0,
      _startZ: -3.5,
      _exitX: 24.0,
      _exitY: ROOF_BIRD_Y_SINGLE + 7.0,
      _exitZ: -4.0,
      _flightT: 0,
      _flightDur: 3.6,
      _perchTimer: 0,
      _chirpTimer: 0,
      _chirpDuration: 0,
      _nextVisitTimer: 10.0
    };

    // 2. Nachbars-Katze „Minka“ (wandert am Gehweg/Vorgarten entlang & schaut kurz rein)
    this.strayCat = {
      active: false,
      phase: 'away', // 'away' | 'walking' | 'peeking'
      x: -24.0,
      z: 6.12,
      yaw: Math.PI / 2,
      speed: 1.25,
      peeking: false,
      speech: { icon: '', text: '', until: 0 },
      _dir: 1,
      _baseZ: 6.12,
      _peekX: 2.4,
      _peekZ: 5.92,
      _peekDone: false,
      _peekTimer: 0,
      _nextVisitTimer: 16.0
    };

    // 3. Mann mit Hund „Bello“ an der Leine (läuft vorbei, hält vorm Haus, Bello bellt fröhlich!)
    this.dogWalker = {
      active: false,
      phase: 'away', // 'away' | 'walking' | 'stopping'
      x: -25.0,
      z: SIDEWALK_DOGWALKER_Z,
      yaw: Math.PI / 2,
      speed: 1.32,
      waving: false,
      dogX: -24.28,
      dogZ: 6.32,
      dogYaw: Math.PI / 2,
      barking: false,
      wagging: true,
      speech: { icon: '', text: '', until: 0 },
      _dir: 1,
      _stopX: 2.2,
      _stopDone: false,
      _stopTimer: 0,
      _barksRemaining: 0,
      _barkCooldown: 0,
      _barkPulse: 0,
      _nextVisitTimer: 22.0
    };

    // 4. Jahreszeiten-Szenen (Schneeballschlacht, Frühlingsblüten, Sommer-Brise, Herbstlaub & Laternen)
    this._seasonScene = {
      season: 'spring',
      active: true,
      isEvening: false,
      kidsActive: true,
      lanternWalk: false,
      snowballs: [],
      speech: { icon: '', text: '', until: 0 },
      _snowballId: 1,
      _nextSnowballTimer: 1.0,
      _speechTimer: 0.4,
      _lastModeKey: ''
    };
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

    const dw = this.dogWalker;
    if (dw && dw.active && dw.phase !== 'away') {
      list.push({
        id: 'dogWalker',
        kind: 'dogWalker',
        actor: dw,
        walking: dw.phase === 'walking',
        anchored: false,
        softAnchored: dw.phase === 'stopping',
        isSitting: false,
        isAtMailbox: false,
        baseLaneZ: SIDEWALK_DOGWALKER_Z,
        dirX: dw.phase === 'walking' ? dw._dir : 0,
        prevX: dw.x,
        prevZ: dw.z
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
            const coins = randInt(2, 3);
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

  _stepRoofBird(dt, hour, weather, hasUpperFloor, events) {
    const b = this.roofBird;
    if (!b) return;
    this._clearExpiredSpeech(b);

    const roofY = hasUpperFloor ? ROOF_BIRD_Y_UPPER : ROOF_BIRD_Y_SINGLE;
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    const birdAllowed = h >= 6.5 && h <= 20.5 && weather !== 'storm';

    if (!b.active) {
      if (birdAllowed) {
        b._nextVisitTimer -= dt;
        if (b._nextVisitTimer <= 0) {
          const perchX = randRange(-7.5, 4.5);
          const perchZ = Math.random() < 0.5 ? -0.6 : -1.2;
          const fromLeft = Math.random() < 0.5;
          b.active = true;
          b.phase = 'approaching';
          b._perchX = perchX;
          b._perchY = roofY;
          b._perchZ = perchZ;
          b._startX = fromLeft ? -22.0 : 24.0;
          b._startY = roofY + randRange(5.0, 7.2);
          b._startZ = perchZ - randRange(2.0, 4.5);
          b.x = b._startX;
          b.y = b._startY;
          b.z = b._startZ;
          b.yaw = Math.atan2(perchX - b._startX, perchZ - b._startZ);
          b._flightT = 0;
          b._flightDur = randRange(3.2, 4.2);
          b.wingFlap = 0;
          b.chirping = false;
          b.hopPhase = 0;
        }
      }
      return;
    }

    if (b.phase === 'approaching') {
      b._perchY = roofY;
      b._flightT += dt / Math.max(0.5, b._flightDur);
      const t = clamp(b._flightT, 0, 1);
      const ease = 1 - Math.pow(1 - t, 2.2);
      const arcY = Math.sin(t * Math.PI) * 1.35;
      const nx = b._startX + (b._perchX - b._startX) * ease;
      const ny = b._startY + (b._perchY - b._startY) * ease + arcY;
      const nz = b._startZ + (b._perchZ - b._startZ) * ease;
      const dx = nx - b.x;
      const dz = nz - b.z;
      if (Math.hypot(dx, dz) > 1e-4) {
        b.yaw = lerpAngle(b.yaw, Math.atan2(dx, dz), dt * 10);
      }
      b.x = nx;
      b.y = ny;
      b.z = nz;
      b.wingFlap = Math.sin(this.time * 22.0);
      b.chirping = false;

      if (t >= 1) {
        b.phase = 'perched';
        b.x = b._perchX;
        b.y = roofY;
        b.z = b._perchZ;
        b.yaw = randRange(-0.55, 0.55);
        b.wingFlap = 0;
        b.hopPhase = 0;
        b._perchTimer = randRange(8.0, 14.0);
        b.chirping = true;
        b._chirpDuration = 2.2;
        b._chirpTimer = randRange(3.4, 5.2);
        this._setSpeech(b, '🐦', 'Tschilp! Tschilp!', 3.8);
        events.push({ type: 'roofBirdChirp', x: b.x, y: b.y, z: b.z });
      }
    } else if (b.phase === 'perched') {
      b._perchY = roofY;
      b._perchTimer -= dt;
      b.hopPhase += dt * 4.2;
      const hopWave = Math.max(0, Math.sin(b.hopPhase));
      const hopOffset = hopWave * hopWave * (b.chirping ? 0.14 : 0.08);
      b.x = clamp(b._perchX + Math.sin(b.hopPhase * 0.35) * 0.22, -7.5, 4.5);
      b.y = roofY + hopOffset;
      b.z = b._perchZ;
      b.yaw = lerpAngle(b.yaw, Math.sin(b.hopPhase * 0.5) * 0.72, dt * 4);
      b.wingFlap = b.chirping ? Math.sin(this.time * 16.0) * 0.28 : 0;

      if (b._chirpDuration > 0) {
        b._chirpDuration -= dt;
        b.chirping = b._chirpDuration > 0;
      } else {
        b._chirpTimer -= dt;
        if (b._chirpTimer <= 0 && b._perchTimer > 1.5) {
          b.chirping = true;
          b._chirpDuration = 2.0;
          b._chirpTimer = randRange(3.6, 5.4);
          const chirpLines = [
            'Tschilp! Tschilp!',
            'Piep! Was für eine schöne Aussicht!',
            'Zwitscher! Hallo liebes Tierhaus!'
          ];
          this._setSpeech(b, '🐦', pickRandom(chirpLines), 3.6);
          events.push({ type: 'roofBirdChirp', x: b.x, y: b.y, z: b.z });
        }
      }

      if (b._perchTimer <= 0 || !birdAllowed) {
        b.phase = 'leaving';
        b.chirping = false;
        b._startX = b.x;
        b._startY = b.y;
        b._startZ = b.z;
        const toRight = b._perchX >= -1.5 ? Math.random() < 0.7 : Math.random() < 0.3;
        b._exitX = toRight ? 26.0 : -24.0;
        b._exitY = roofY + randRange(6.0, 8.5);
        b._exitZ = b._perchZ - randRange(2.5, 5.5);
        b._flightT = 0;
        b._flightDur = randRange(3.0, 4.0);
      }
    } else if (b.phase === 'leaving') {
      b._flightT += dt / Math.max(0.5, b._flightDur);
      const t = clamp(b._flightT, 0, 1);
      const ease = t * t * (2.2 - 1.2 * t);
      const nx = b._startX + (b._exitX - b._startX) * ease;
      const ny = b._startY + (b._exitY - b._startY) * ease + Math.sin(t * Math.PI) * 0.9;
      const nz = b._startZ + (b._exitZ - b._startZ) * ease;
      const dx = nx - b.x;
      const dz = nz - b.z;
      if (Math.hypot(dx, dz) > 1e-4) {
        b.yaw = lerpAngle(b.yaw, Math.atan2(dx, dz), dt * 10);
      }
      b.x = nx;
      b.y = ny;
      b.z = nz;
      b.wingFlap = Math.sin(this.time * 24.0);
      b.chirping = false;

      if (t >= 1) {
        b.active = false;
        b.phase = 'away';
        b.wingFlap = 0;
        b.chirping = false;
        b._nextVisitTimer = randRange(28.0, 50.0);
      }
    }
  }

  _stepStrayCat(dt, hour, weather, events) {
    const c = this.strayCat;
    if (!c) return;
    this._clearExpiredSpeech(c);

    const allowed = weather !== 'storm';
    if (!c.active) {
      if (allowed) {
        c._nextVisitTimer -= dt;
        if (c._nextVisitTimer <= 0) {
          const fromLeft = Math.random() < 0.55;
          c.active = true;
          c.phase = 'walking';
          c.peeking = false;
          c._dir = fromLeft ? 1 : -1;
          c._baseZ = randRange(6.04, 6.24);
          c.x = fromLeft ? -24.0 : 24.0;
          c.z = c._baseZ;
          c.yaw = c._dir > 0 ? Math.PI / 2 : -Math.PI / 2;
          c.speed = weather === 'rain' ? 1.55 : randRange(1.18, 1.38);
          // Freier Vorgarten-/Gartenzaun-Spot (abseits von Parkbank, Fahrrad & Briefkasten!)
          c._peekX = Math.random() < 0.5 ? randRange(0.4, 4.6) : randRange(8.2, 14.2);
          c._peekZ = randRange(5.86, 5.98);
          c._peekDone = false;
          c._peekTimer = 0;
          c._walkObsDone = false;
          const catWalkLines = [
            'Oh, hier duftet es nach Katzenminze…',
            'Schöner Garten – ob da ein Sonnenplatz frei ist?',
            'Mal schauen, wer heute am Fenster sitzt!'
          ];
          this._setSpeech(c, '🐈', pickRandom(catWalkLines), 4.6);
        }
      }
      return;
    }

    if (c.phase === 'peeking') {
      c.peeking = true;
      c.z += (c._peekZ - c.z) * Math.min(1, dt * 4.5);
      c.yaw = lerpAngle(c.yaw, Math.PI, dt * 7);
      c._peekTimer -= dt;
      if (c._peekTimer <= 0 || weather === 'storm') {
        c.phase = 'walking';
        c.peeking = false;
        c._peekDone = true;
      }
    } else if (c.phase === 'walking') {
      c.peeking = false;
      const curSpeed = weather === 'storm' ? 2.1 : weather === 'rain' ? 1.55 : c.speed;

      // Sanft um statische Hindernisse (Parkbank, Fahrrad, Briefkasten) herumschleichen
      let desiredZ = c._baseZ;
      for (const obs of NEIGHBORHOOD_OBSTACLES) {
        if (obs.type === 'aabb' && obs.minZ >= 5.0) {
          if (c.x >= obs.minX - 0.55 && c.x <= obs.maxX + 0.55) {
            desiredZ = Math.max(desiredZ, obs.maxZ + 0.16);
          }
        }
      }
      if (!c._peekDone && Math.abs(c.x - c._peekX) < 2.2) {
        const approachBlend = clamp(1 - Math.abs(c.x - c._peekX) / 2.2, 0, 1);
        desiredZ = desiredZ + (c._peekZ - desiredZ) * approachBlend;
      }

      const stepX = c._dir * curSpeed * dt;
      const stepZ = clamp((desiredZ - c.z) * Math.min(1, dt * 5.0), -curSpeed * dt * 0.7, curSpeed * dt * 0.7);
      c.x += stepX;
      c.z = clamp(c.z + stepZ, 5.82, 6.45);
      if (Math.hypot(stepX, stepZ) > 1e-4) {
        c.yaw = lerpAngle(c.yaw, Math.atan2(stepX, stepZ), dt * 8);
      }

      if (!c._peekDone && weather !== 'storm' && Math.abs(c.x - c._peekX) < 0.28) {
        c.phase = 'peeking';
        c.peeking = true;
        c._peekTimer = randRange(4.0, 7.0);
        this._setSpeech(c, '🐈', 'Miau? Wer schnurrt denn da drinnen?', 4.8);
        events.push({ type: 'neighborCatMeow', x: c.x, z: c.z });
        return;
      }

      if (c._peekDone && !c._walkObsDone && Math.abs(c.x - c._peekX) > 4.2) {
        c._walkObsDone = true;
        this._setSpeech(c, '🐈', 'Gemütliches Haus – bis bald, ihr Schnurrer!', 4.0);
      }

      if ((c._dir > 0 && c.x >= 24.5) || (c._dir < 0 && c.x <= -24.5)) {
        c.active = false;
        c.phase = 'away';
        c.peeking = false;
        c._nextVisitTimer = randRange(32.0, 55.0);
      }
    }
  }

  _syncDogWalkerLeash(dt, snap = false) {
    const dw = this.dogWalker;
    if (!dw || !dw.active) return;

    let targetDogX;
    let targetDogZ;
    let targetDogYaw;
    if (dw.phase === 'stopping') {
      targetDogX = dw.x + dw._dir * 0.52;
      targetDogZ = clamp(dw.z - 0.52, 5.86, 6.46);
      targetDogYaw = Math.PI;
    } else {
      targetDogX = dw.x + dw._dir * 0.72;
      targetDogZ = clamp(dw.z - 0.34, 5.92, 6.85);
      targetDogYaw = dw.yaw;
    }

    // Hund nicht in statische Gehweg-Hindernisse ziehen
    for (const obs of NEIGHBORHOOD_OBSTACLES) {
      if (obs.type === 'aabb' && obs.minZ >= 5.0) {
        if (targetDogX >= obs.minX - 0.22 && targetDogX <= obs.maxX + 0.22) {
          targetDogZ = Math.max(targetDogZ, obs.maxZ + 0.14);
        }
      }
    }
    targetDogZ = clamp(targetDogZ, SIDEWALK_MIN_Z + 0.14, SIDEWALK_MAX_Z - 0.08);

    if (snap) {
      dw.dogX = targetDogX;
      dw.dogZ = targetDogZ;
      dw.dogYaw = targetDogYaw;
    } else {
      const k = Math.min(1, dt * 7.5);
      dw.dogX += (targetDogX - dw.dogX) * k;
      dw.dogZ += (targetDogZ - dw.dogZ) * k;
      dw.dogYaw = lerpAngle(dw.dogYaw, targetDogYaw, Math.min(1, dt * 8.5));
    }
  }

  _stepDogWalker(dt, hour, weather, events) {
    const dw = this.dogWalker;
    if (!dw) return;
    this._clearExpiredSpeech(dw);

    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    const allowed = h >= 6.5 && h <= 21.5;

    if (!dw.active) {
      if (allowed) {
        dw._nextVisitTimer -= dt;
        if (dw._nextVisitTimer <= 0) {
          const fromLeft = Math.random() < 0.55;
          dw.active = true;
          dw.phase = 'walking';
          dw._dir = fromLeft ? 1 : -1;
          dw.x = this._findSafeSpawnX(fromLeft ? -25.0 : 28.0, SIDEWALK_DOGWALKER_Z);
          dw.z = SIDEWALK_DOGWALKER_Z;
          dw.yaw = dw._dir > 0 ? Math.PI / 2 : -Math.PI / 2;
          dw.speed = weather === 'storm' ? 1.55 : 1.32;
          dw.waving = false;
          dw.barking = false;
          dw.wagging = true;
          // Stopp vor dem Haus/Garten in [-1.5 .. 8.5], abseits vom Briefkasten (5.6..6.7)
          let stopX = randRange(-1.5, 8.5);
          if (stopX > 5.3 && stopX < 6.95) {
            stopX = Math.random() < 0.5 ? randRange(-1.5, 4.9) : randRange(7.2, 8.5);
          }
          dw._stopX = stopX;
          dw._stopDone = false;
          dw._stopTimer = 0;
          dw._barksRemaining = 0;
          dw._barkCooldown = 0;
          dw._barkPulse = 0;
          const dogWalkLines = [
            'Schnüffel… hier riecht’s nach Spielkameraden!',
            'Gleich sind wir am bunten Tierhaus!',
            'Bello zieht schon ganz aufgeregt an der Leine!'
          ];
          this._setSpeech(dw, '🐕', pickRandom(dogWalkLines), 4.6);
          this._syncDogWalkerLeash(dt, true);
        }
      }
      return;
    }

    if (dw.phase === 'stopping') {
      dw.yaw = lerpAngle(dw.yaw, Math.PI, dt * 6);
      dw.waving = true;
      dw.wagging = true;
      dw._stopTimer -= dt;

      if (dw._barkPulse > 0) {
        dw._barkPulse -= dt;
        dw.barking = dw._barkPulse > 0;
      } else if (dw._barksRemaining > 0) {
        dw._barkCooldown -= dt;
        if (dw._barkCooldown <= 0) {
          dw._barksRemaining -= 1;
          dw.barking = true;
          dw._barkPulse = 0.78;
          dw._barkCooldown = randRange(1.15, 1.65);
          this._setSpeech(dw, '🐕', 'Wau-Wau! Hallo ihr da drinnen!', 3.8);
          events.push({
            type: 'neighborDogBark',
            x: dw.dogX,
            z: dw.dogZ,
            walkerX: dw.x,
            walkerZ: dw.z
          });
        }
      }

      if (dw._stopTimer <= 0 || !allowed) {
        dw.phase = 'walking';
        dw._stopDone = true;
        dw.waving = false;
        dw.barking = false;
        this._setSpeech(dw, '🚶', 'Komm Bello, weiter geht’s!', 3.0);
      }
    } else if (dw.phase === 'walking') {
      dw.waving = false;
      dw.barking = false;
      dw.wagging = true;
      const { targetZ, speedScale } = this._computeSidewalkAvoidance(dw, SIDEWALK_DOGWALKER_Z, dw._dir, false);
      const stepX = dw._dir * dw.speed * speedScale * dt;
      const maxLat = dw.speed * dt * 0.95;
      const stepZ = clamp((targetZ - dw.z) * Math.min(1, dt * 6.5), -maxLat, maxLat);
      dw.x += stepX;
      dw.z += stepZ;
      if (Math.hypot(stepX, stepZ) > 1e-4) {
        dw.yaw = lerpAngle(dw.yaw, Math.atan2(stepX, stepZ), dt * 8);
      }

      if (!dw._stopDone && allowed && Math.abs(dw.x - dw._stopX) < 0.35) {
        dw.phase = 'stopping';
        dw._stopTimer = randRange(4.5, 6.5);
        dw._barksRemaining = randInt(2, 3);
        dw._barkCooldown = 0.25;
        dw._barkPulse = 0;
        dw.waving = true;
        dw.wagging = true;
      }

      if ((dw._dir > 0 && dw.x >= 29.0) || (dw._dir < 0 && dw.x <= -26.0)) {
        dw.active = false;
        dw.phase = 'away';
        dw.waving = false;
        dw.barking = false;
        dw._nextVisitTimer = randRange(38.0, 65.0);
      }
    }
  }

  _stepSeasonScene(dt, hour, weather, season) {
    const s = this._seasonScene;
    if (!s) return;
    this._clearExpiredSpeech(s);

    const curSeason =
      season === 'winter' || season === 'spring' || season === 'summer' || season === 'autumn'
        ? season
        : 'spring';
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    const isDay = h >= 7.0 && h <= 20.0;
    const isEvening = h >= 18.0 || h < 6.5;
    const isWet = weather === 'rain' || weather === 'storm';

    let active = false;
    let kidsActive = false;
    let lanternWalk = false;

    if (curSeason === 'winter') {
      // Schneeballschlacht & Schneemann auf der südlichen Schneewiese (pausiert bei Regen/Gewitter & nachts)
      active = isDay && !isWet;
      kidsActive = active;
    } else if (curSeason === 'spring') {
      active = isDay && !isWet;
      kidsActive = active;
    } else if (curSeason === 'summer') {
      active = isDay && !isWet;
      kidsActive = active;
    } else if (curSeason === 'autumn') {
      lanternWalk = isEvening && weather !== 'storm';
      const dayLeaves = isDay && !isEvening && !isWet;
      active = dayLeaves || lanternWalk;
      kidsActive = active;
    }

    s.season = curSeason;
    s.active = active;
    s.isEvening = isEvening;
    s.kidsActive = kidsActive;
    s.lanternWalk = lanternWalk;

    const modeKey = `${curSeason}:${active ? 1 : 0}:${lanternWalk ? 1 : 0}`;
    if (modeKey !== s._lastModeKey) {
      s._lastModeKey = modeKey;
      s._speechTimer = 0.05;
      if (curSeason === 'winter' && active) {
        s._nextSnowballTimer = Math.min(s._nextSnowballTimer, 0.8);
      }
    }

    // Schneebälle im Winter animieren & alle 2.2–3.8 s werfen
    if (curSeason === 'winter' && kidsActive) {
      for (const ball of s.snowballs) {
        ball.progress = clamp(ball.progress + dt / 1.15, 0, 1);
      }
      s.snowballs = s.snowballs.filter((ball) => ball.progress < 1);

      s._nextSnowballTimer -= dt;
      if (s._nextSnowballTimer <= 0) {
        const fromIdx = Math.floor(Math.random() * WINTER_SNOW_KIDS.length);
        let toIdx = Math.floor(Math.random() * (WINTER_SNOW_KIDS.length - 1));
        if (toIdx >= fromIdx) toIdx += 1;
        const fromKid = WINTER_SNOW_KIDS[fromIdx];
        const toKid = WINTER_SNOW_KIDS[toIdx];
        s.snowballs.push({
          id: `sb-${s._snowballId++}`,
          fromX: fromKid.x + randRange(-0.25, 0.25),
          fromZ: fromKid.z + randRange(-0.2, 0.2),
          toX: toKid.x + randRange(-0.25, 0.25),
          toZ: toKid.z + randRange(-0.2, 0.2),
          progress: 0
        });
        if (s.snowballs.length > 4) {
          s.snowballs.shift();
        }
        s._nextSnowballTimer = randRange(2.2, 3.8);
      }
    } else if (s.snowballs.length > 0) {
      s.snowballs = [];
    }

    // Saisonale Sprechblasen
    if (active) {
      s._speechTimer -= dt;
      if (s._speechTimer <= 0) {
        if (curSeason === 'winter') {
          const line =
            Math.random() < 0.6
              ? { icon: '❄️', text: 'Schneeballschlacht!!' }
              : { icon: '⛄', text: 'Unser Schneemann!' };
          this._setSpeech(s, line.icon, line.text, 5.2);
        } else if (curSeason === 'spring') {
          this._setSpeech(s, '🌸', 'Schau mal, die ersten Frühlingsblüten!', 5.2);
        } else if (curSeason === 'summer') {
          this._setSpeech(s, '☀️', 'Sommer-Brise!', 5.0);
        } else if (curSeason === 'autumn') {
          if (lanternWalk) {
            this._setSpeech(s, '🏮', 'Laterne, Laterne…', 5.5);
          } else {
            this._setSpeech(s, '🍂', 'Hui, raschelndes Herbstlaub!', 5.2);
          }
        }
        s._speechTimer = randRange(11.0, 16.0);
      }
    } else if (s.speech && s.speech.until > 0) {
      s.speech = { icon: '', text: '', until: 0 };
    }
  }

  reactToTownAnimalClick(kind) {
    const canonical = kind === 'dogWalker' ? 'walkerDog' : kind;
    if (canonical === 'roofBird') {
      const b = this.roofBird;
      if (!b || !b.active) return { ok: false, active: false, kind: 'roofBird' };
      b.chirping = true;
      b._chirpDuration = Math.max(b._chirpDuration || 0, 2.4);
      if (b.phase === 'perched') {
        b._perchTimer = Math.min(16.0, b._perchTimer + 3.0);
      }
      this._setSpeech(
        b,
        '🐦',
        pickRandom(['Tschilp! Tschilp! Hallo du da unten! ✨', 'Piep! Was für eine herrliche Aussicht! 🎵']),
        4.4
      );
      return { ok: true, active: true, kind: 'roofBird', x: b.x, y: b.y, z: b.z };
    }
    if (canonical === 'strayCat') {
      const c = this.strayCat;
      if (!c || !c.active) return { ok: false, active: false, kind: 'strayCat' };
      if (c.phase === 'peeking') {
        c._peekTimer = Math.min(9.0, c._peekTimer + 2.8);
      } else if (c.phase === 'walking' && c.x > -14 && c.x < 18) {
        c.phase = 'peeking';
        c.peeking = true;
        c._peekTimer = 3.6;
        c._peekDone = true;
      }
      c.yaw = Math.PI;
      this._setSpeech(
        c,
        '🐈',
        pickRandom(['Schnurr… Minka sagt lieb Miau! 💕', 'Miau! Euer Garten ist der gemütlichste! ✨']),
        4.5
      );
      return { ok: true, active: true, kind: 'strayCat', x: c.x, y: 0.45, z: c.z };
    }
    if (canonical === 'walkerDog') {
      const dw = this.dogWalker;
      if (!dw || !dw.active) return { ok: false, active: false, kind: 'walkerDog' };
      dw.barking = true;
      dw._barkPulse = Math.max(dw._barkPulse || 0, 1.0);
      dw.wagging = true;
      dw.waving = true;
      if (dw.phase === 'stopping') {
        dw._stopTimer = Math.min(8.5, dw._stopTimer + 2.5);
      }
      this._setSpeech(
        dw,
        '🐕',
        pickRandom(['Wuff! Wuff! Bello freut sich riesig! 🐾', 'Bello wedelt begeistert – hallo ihr Lieben! 💕']),
        4.5
      );
      return { ok: true, active: true, kind: 'walkerDog', x: dw.dogX, y: 0.55, z: dw.dogZ };
    }
    return { ok: false, active: false, kind: String(kind || '') };
  }

  step(dt, hourOrOpts = 10.5, weather = 'sunny', pets = [], extraOpts = null) {
    const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.25);
    if (safeDt <= 0) return { events: [] };

    let hour = 10.5;
    let curWeather = 'sunny';
    let curPets = [];
    let season = this._season || 'spring';
    let hasUpperFloor = Boolean(this._hasUpperFloor);

    if (hourOrOpts && typeof hourOrOpts === 'object') {
      hour = Number.isFinite(hourOrOpts.hour) ? hourOrOpts.hour : 10.5;
      curWeather = typeof hourOrOpts.weather === 'string' ? hourOrOpts.weather : 'sunny';
      curPets = Array.isArray(hourOrOpts.pets) ? hourOrOpts.pets : [];
      if (typeof hourOrOpts.season === 'string') season = hourOrOpts.season;
      if (typeof hourOrOpts.hasUpperFloor === 'boolean') hasUpperFloor = hourOrOpts.hasUpperFloor;
    } else {
      hour = Number.isFinite(hourOrOpts) ? hourOrOpts : 10.5;
      curWeather = typeof weather === 'string' ? weather : 'sunny';
      curPets = Array.isArray(pets) ? pets : [];
      if (extraOpts && typeof extraOpts === 'object') {
        if (typeof extraOpts.season === 'string') season = extraOpts.season;
        if (typeof extraOpts.hasUpperFloor === 'boolean') hasUpperFloor = extraOpts.hasUpperFloor;
      }
    }

    this._hour = hour;
    this._weather = curWeather;
    this._season = season;
    this._hasUpperFloor = hasUpperFloor;
    this.umbrellaActive = curWeather === 'rain' || curWeather === 'storm';

    this.time += safeDt;
    const events = [];

    const preSnapshots = new Map();
    for (const ped of this._collectActivePedestrians()) {
      preSnapshots.set(ped.actor, { x: ped.actor.x, z: ped.actor.z });
    }

    this._stepVisitors(safeDt, hour, curWeather, curPets, events);
    this._stepMailman(safeDt, hour, events);
    this._stepWalkers(safeDt, hour);
    this._stepShopDeliveries(safeDt, events);
    this._stepDogWalker(safeDt, hour, curWeather, events);
    this._resolvePedestrianCollisions(safeDt, preSnapshots);
    this._syncDogWalkerLeash(safeDt, false);
    this._stepStrayCat(safeDt, hour, curWeather, events);
    this._stepRoofBird(safeDt, hour, curWeather, hasUpperFloor, events);
    this._stepSeasonScene(safeDt, hour, curWeather, season);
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
        coins: clamp(Math.floor(Number(saved.latestMail.coins) || 4), 3, 6),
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
      useUmbrella: this.umbrellaActive,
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
      useUmbrella: this.umbrellaActive,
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
    const umbrellaActive = Boolean(this.umbrellaActive);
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
      yaw: w.yaw,
      useUmbrella: umbrellaActive
    }));
    const shopDeliveries = this.shopDeliveries.map((d) => this._serializeShopDelivery(d));
    const activeDeliveries = shopDeliveries.filter((d) => d.active);
    const byCharId = {};
    for (const d of shopDeliveries) {
      byCharId[d.id] = d;
    }

    const rb = this.roofBird;
    const sc = this.strayCat;
    const dw = this.dogWalker;
    const ss = this._seasonScene;

    return {
      umbrellaActive,
      visitors,
      fenceVisitors,
      mailman: {
        active: m.active,
        phase: m.phase,
        x: m.x,
        z: m.z,
        yaw: m.yaw,
        waving: m.waving,
        useUmbrella: umbrellaActive,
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
      roofBird: {
        active: rb.active,
        phase: rb.phase,
        x: rb.x,
        y: rb.y,
        z: rb.z,
        yaw: rb.yaw,
        wingFlap: rb.wingFlap,
        chirping: rb.chirping,
        hopPhase: rb.hopPhase,
        speech: {
          icon: rb.speech.icon,
          text: rb.speech.text,
          until: rb.speech.until
        }
      },
      strayCat: {
        active: sc.active,
        phase: sc.phase,
        x: sc.x,
        z: sc.z,
        yaw: sc.yaw,
        speed: sc.phase === 'walking' ? sc.speed : 0,
        peeking: sc.peeking,
        speech: {
          icon: sc.speech.icon,
          text: sc.speech.text,
          until: sc.speech.until
        }
      },
      dogWalker: {
        active: dw.active,
        phase: dw.phase,
        x: dw.x,
        z: dw.z,
        yaw: dw.yaw,
        speed: dw.phase === 'walking' ? dw.speed : 0,
        waving: dw.waving,
        dogX: dw.dogX,
        dogZ: dw.dogZ,
        dogYaw: dw.dogYaw,
        barking: dw.barking,
        wagging: dw.wagging,
        useUmbrella: umbrellaActive,
        speech: {
          icon: dw.speech.icon,
          text: dw.speech.text,
          until: dw.speech.until
        }
      },
      seasonScene: {
        season: ss.season,
        active: ss.active,
        isEvening: ss.isEvening,
        kidsActive: ss.kidsActive,
        lanternWalk: ss.lanternWalk,
        snowballs: ss.snowballs.map((ball) => ({
          id: ball.id,
          fromX: ball.fromX,
          fromZ: ball.fromZ,
          toX: ball.toX,
          toZ: ball.toZ,
          progress: ball.progress
        })),
        speech: {
          icon: ss.speech.icon,
          text: ss.speech.text,
          until: ss.speech.until
        }
      },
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
