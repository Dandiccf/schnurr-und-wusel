import * as THREE from '../../../vendor/three.module.min.js';
import { PetMesh } from '../petMesh.js?v=38';
import {
  createFeltTexture,
  createFeltBumpMap,
  createWallpaperTexture,
  createWoodFloorTexture,
  createRugTexture,
  createSoftShadowTexture
} from '../textures.js?v=38';
import {
  tagTree,
  setShadows,
  disposeObject3D
} from '../house/houseHelpers.js?v=38';

// --- Kleine Mathe- & Canvas-Helfer ---

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(current, target, t) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

function safeCreateCanvas(width, height) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
  if (!ctx) return null;
  return { canvas, ctx };
}

function makeCanvasTex(canvas, { repeatX = 1, repeatY = 1, repeat = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

// --- Prozedurale Themen-Texturen (Home, Wald-Blockhaus, Küsten-Villa) ---

function createStripedRugTexture(colorA, colorB, accent, stripes = 10) {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  const h = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(0, i * h, 256, h + 1);
  }

  // Zarte eingewebte Bordüre
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 232, 232);

  // Feine Webstruktur
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let x = 0; x < 256; x += 6) {
    ctx.fillRect(x, 0, 2, 256);
  }
  return makeCanvasTex(canvas, { repeat: false });
}

function createShiplapWallTexture(baseHex = '#f5fbff', stripeHex = '#dceef9') {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, y, 256, 3);
    ctx.fillStyle = 'rgba(130, 175, 205, 0.14)';
    ctx.fillRect(0, y + 3, 256, 2);
  }
  return makeCanvasTex(canvas, { repeatX: 3, repeatY: 2, repeat: true });
}

function createPinePaintingTexture() {
  const pair = safeCreateCanvas(256, 192);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  const sky = ctx.createLinearGradient(0, 0, 0, 192);
  sky.addColorStop(0, '#f8d7a4');
  sky.addColorStop(0.6, '#d9e8c8');
  sky.addColorStop(1, '#7ea862');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 192);

  // Kleine warme Sonne
  ctx.fillStyle = '#fff3bf';
  ctx.beginPath();
  ctx.arc(198, 44, 22, 0, Math.PI * 2);
  ctx.fill();

  // 3 handgemalte Tannen
  const drawPine = (x, baseY, s, col) => {
    ctx.fillStyle = '#6c4427';
    ctx.fillRect(x - 5 * s, baseY - 22 * s, 10 * s, 24 * s);
    ctx.fillStyle = col;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(x, baseY - (85 - k * 18) * s);
      ctx.lineTo(x - (24 + k * 7) * s, baseY - (48 - k * 18) * s);
      ctx.lineTo(x + (24 + k * 7) * s, baseY - (48 - k * 18) * s);
      ctx.closePath();
      ctx.fill();
    }
  };
  drawPine(64, 168, 0.9, '#3e7348');
  drawPine(124, 174, 1.15, '#2f5f3c');
  drawPine(186, 166, 0.85, '#4c8652');

  return makeCanvasTex(canvas, { repeat: false });
}

function createWindowBackdropTexture(theme = 'home', isEvening = false) {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (theme === 'coastalVilla') {
    grad.addColorStop(0, isEvening ? '#4c75a8' : '#8fd8fa');
    grad.addColorStop(0.55, isEvening ? '#ffb88c' : '#d6f4ff');
    grad.addColorStop(0.56, isEvening ? '#2c7696' : '#3ec7d6');
    grad.addColorStop(1, isEvening ? '#1c4d6e' : '#26a0ba');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Weiße Wellenlinien & winziges Segelboot am Horizont
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(22 + i * 38, 165 + (i % 3) * 22, 26, 4);
    }
    ctx.fillStyle = '#fffcf5';
    ctx.beginPath();
    ctx.moveTo(156, 136);
    ctx.lineTo(156, 98);
    ctx.lineTo(182, 134);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c45946';
    ctx.fillRect(148, 136, 36, 8);
  } else if (theme === 'forestCabin') {
    grad.addColorStop(0, isEvening ? '#2e4163' : '#b7e3f2');
    grad.addColorStop(0.62, isEvening ? '#4e6878' : '#ddf0d4');
    grad.addColorStop(1, isEvening ? '#2c4c34' : '#6ea858');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Tannen-Silhouetten vor dem Blockhaus-Fenster
    ctx.fillStyle = isEvening ? '#1f3a2a' : '#3b7346';
    for (const tx of [48, 118, 198]) {
      ctx.beginPath();
      ctx.moveTo(tx, 92);
      ctx.lineTo(tx - 38, 205);
      ctx.lineTo(tx + 38, 205);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    grad.addColorStop(0, isEvening ? '#45598a' : '#9ee0ff');
    grad.addColorStop(0.64, isEvening ? '#e8a27c' : '#e8f8ff');
    grad.addColorStop(0.65, isEvening ? '#4f7a44' : '#8ed06c');
    grad.addColorStop(1, isEvening ? '#3c5e35' : '#6fb252');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Flauschige Wolke
    ctx.fillStyle = 'rgba(255, 252, 245, 0.9)';
    ctx.beginPath();
    ctx.arc(82, 68, 22, 0, Math.PI * 2);
    ctx.arc(106, 62, 26, 0, Math.PI * 2);
    ctx.arc(132, 70, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeCanvasTex(canvas, { repeat: false });
}

function createGuestbookBoardTexture(ownerName = 'Freundin') {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  ctx.fillStyle = '#d4a373';
  ctx.fillRect(0, 0, 256, 256);

  // Kork-Tupfer
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 82, 42, 0.16)' : 'rgba(255, 236, 204, 0.18)';
    ctx.fillRect((i * 37) % 248, (i * 53) % 248, 6, 4);
  }

  // Überschrift-Zettel oben
  ctx.fillStyle = '#fff9ee';
  ctx.fillRect(24, 20, 208, 56);
  ctx.fillStyle = '#6b4226';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GÄSTEBUCH', 128, 48);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#c46c50';
  ctx.fillText(`bei ${String(ownerName).slice(0, 14)}`, 128, 68);

  // Zwei kleine Polaroid-Kärtchen
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(28, 96, 78, 86);
  ctx.fillStyle = '#ffd6e0';
  ctx.fillRect(35, 103, 64, 56);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(148, 108, 78, 86);
  ctx.fillStyle = '#c8f0f7';
  ctx.fillRect(155, 115, 64, 56);

  return makeCanvasTex(canvas, { repeat: false });
}

// --- Themen-Konfiguration, Besuchs-Schritte & Emote-Antworten ---

const THEME_CONFIG = {
  home: {
    wallTint: '#f9ecd8',
    floorTint: '#e2b982',
    trimColor: '#d9b07c',
    sofaColor: '#f2a2a8',
    sofaDark: '#d87d86',
    pillowColors: ['#ffe28a', '#9ad9e8', '#c6e6a8'],
    ambientDay: '#fff3de',
    hemiSky: '#fff8ec',
    hemiGround: '#d4b48c',
    dirDay: '#fff2d2'
  },
  forestCabin: {
    wallTint: '#b47c4c',
    floorTint: '#9c663c',
    trimColor: '#694123',
    sofaColor: '#6b9468',
    sofaDark: '#4d734b',
    pillowColors: ['#d97d54', '#f2d398', '#8ab084'],
    ambientDay: '#ffebd0',
    hemiSky: '#ffe7c4',
    hemiGround: '#8c623d',
    dirDay: '#ffdfa8'
  },
  coastalVilla: {
    wallTint: '#f2f9fd',
    floorTint: '#e3d4be',
    trimColor: '#8ebcd9',
    sofaColor: '#8fd0dc',
    sofaDark: '#68b0bf',
    pillowColors: ['#fff4d2', '#f79894', '#b4e4ed'],
    ambientDay: '#f0f8ff',
    hemiSky: '#dcf3ff',
    hemiGround: '#d8ccb8',
    dirDay: '#fff9e6'
  }
};

const STICKER_STYLES = {
  heart: { color: '#ff6b98', emissive: '#ff427b', label: 'Herz-Sticker' },
  star: { color: '#ffd147', emissive: '#f5a623', label: 'Stern-Sticker' },
  paw: { color: '#7cc6f2', emissive: '#459ed6', label: 'Pfoten-Sticker' },
  flower: { color: '#b988f2', emissive: '#8f5cd4', label: 'Blumen-Sticker' },
  crown: { color: '#f7b955', emissive: '#e08b19', label: 'Kronen-Sticker' }
};

const EMOTE_REPLIES = {
  '👋': (name) => `${name} winkt fröhlich zurück! 👋💕`,
  '❤️': (name) => `${name} schnurrt & schickt dir Herzen! ❤️✨`,
  '😂': (name) => `${name} kugelt sich vor Lachen! 😂🐾`,
  '🐾': (name) => `${name} klatscht High-Five mit der Pfote! 🐾💛`,
  '🎉': (name) => `${name} macht einen riesigen Jubel-Hüpfer! 🎉⭐`
};

const STEP_META = [
  {
    stepTitle: 'Blumen gießen',
    stepHint: 'Klick auf den Blumen-Topf am linken Fenster, um die Blumen deiner Freundin zum Erblühen zu bringen! (+8 🪙)',
    stepCta: '🌷 Blumen gießen'
  },
  {
    stepTitle: 'Leckerli hinlegen',
    stepHint: 'Klick auf den kleinen Holz-Tisch in der Mitte, um einen Geschenk-Leckerli-Korb abzustellen! (+8 🪙)',
    stepCta: '🎁 Leckerli hinlegen'
  },
  {
    stepTitle: 'Gästebuch-Sticker',
    stepHint: 'Klick auf die Holz-Gästebuch-Tafel rechts, um ein funkelndes Holz-Herz-Abzeichen anzupinnen!',
    stepCta: '⭐ Gästebuch-Sticker'
  },
  {
    stepTitle: '✓ Besuch wunderbar!',
    stepHint: 'Was für ein herzlicher Besuch! Eure Tiere sind richtig dicke Freunde geworden!',
    stepCta: '🏡 Mit Freundschafts-Erinnerung heim!'
  }
];

function normalizeFriend(rawFriend) {
  const f = rawFriend && typeof rawFriend === 'object' ? rawFriend : {};
  const validThemes = ['home', 'forestCabin', 'coastalVilla'];
  const houseTheme = validThemes.includes(f.houseTheme) ? f.houseTheme : 'home';

  const defaultHostPets = [
    {
      id: 'host-lilly',
      name: 'Lilly',
      species: 'cat',
      coat: '#f5d4a6',
      secondary: '#fffaf0',
      stripe: '#c98c4b',
      accessory: 'bow'
    }
  ];

  const hostPets = Array.isArray(f.hostPets) && f.hostPets.length > 0
    ? f.hostPets.slice(0, 2).map((p, idx) => ({
        id: p?.id || `host-pet-${idx}`,
        name: p?.name || (idx === 0 ? 'Lilly' : 'Bello'),
        species: p?.species || (idx === 0 ? 'cat' : 'dog'),
        coat: p?.coat || (idx === 0 ? '#f5d4a6' : '#c98e5b'),
        secondary: p?.secondary || '#fff7eb',
        stripe: p?.stripe || '#8f5a30',
        accessory: p?.accessory ?? null
      }))
    : defaultHostPets;

  return {
    id: f.id || 'friend-default',
    ownerName: f.ownerName || 'Lina',
    houseName: f.houseName || 'Sonnen-Häuschen',
    icon: f.icon || '🏡',
    houseTheme,
    accent: f.accent || '#e59a3c',
    hostPets
  };
}

// --- Haupt-Klasse: 3D-Freunde-Haus-Besuch (Station 8) ---

export class FriendVisitScene {
  constructor({ onStateChange = null, onSound = null } = {}) {
    this.onStateChange = typeof onStateChange === 'function' ? onStateChange : null;
    this.onSound = typeof onSound === 'function' ? onSound : null;

    this.root = null;
    this.guestPetMesh = null;
    this.guestPetData = null;
    this.hostPetMeshes = [];
    this.friend = null;
    this.isEvening = false;

    // Eigene Ressourcen zum verlustfreien Dispose
    this._ownedTextures = [];
    this._dirLight = null;
    this._disposed = false;

    // Besuchs-Fortschritt
    this.step = 0;
    this.maxSteps = 3;
    this.wateredFlowers = false;
    this.leftTreat = false;
    this.stickerLeft = false;
    this.bonusCoins = 0;
    this.selectedStickerId = 'heart';
    this.lastEmoteReply = null;

    // 3D-Animations-Referenzen
    this._elapsed = 0;
    this._fireFlames = [];
    this._buntingFlags = [];
    this._sailboat = null;
    this._lampGlowMat = null;

    // 3 interaktive Besuchs-Requisiten
    this._flowersBloomGroup = null;
    this._flowersBudGroup = null;
    this._flowersGrowT = 0;
    this._flowersHalo = null;

    this._treatBasketGroup = null;
    this._treatPopTimer = 0;
    this._treatHalo = null;

    this._guestbookBadge = null;
    this._guestbookBadgeMat = null;
    this._guestbookPopTimer = 0;
    this._guestbookHalo = null;

    // Partikel-System
    this._particleGroup = null;
    this._particles = [];
    this._particleShared = null;
    this._doneSparkleTimer = 0;

    // Emergente Wusel-KI für Gast-Tier + 1–2 Gastgeber-Tiere
    this._actors = [];
    this._socialPhase = 'meet'; // 'meet' | 'sniff' | 'playHop' | 'roam' | 'treat'
    this._socialTimer = 2.6;
    this._socialHeartCooldown = 0;
  }

  _trackTex(tex) {
    if (tex) this._ownedTextures.push(tex);
    return tex;
  }

  _emitSound(name, payload = null) {
    if (this.onSound) {
      try {
        this.onSound(name, payload);
      } catch (_) {
        // Sound-Callback-Fehler dürfen die 3D-Szene nie unterbrechen
      }
    }
  }

  _emitStateChange(meta = null) {
    if (this.onStateChange) {
      try {
        this.onStateChange(this.getState(), meta);
      } catch (_) {
        // UI-Callback-Fehler dürfen die 3D-Szene nie unterbrechen
      }
    }
  }

  getCameraPreset() {
    return {
      pos: [0, 5.1, 7.8],
      target: [0, 1.1, -0.5],
      fov: 40
    };
  }

  getState() {
    const clampedStep = clamp(this.step, 0, this.maxSteps);
    const meta = STEP_META[clampedStep] || STEP_META[0];
    const done = clampedStep >= this.maxSteps;
    const ownerName = this.friend?.ownerName || 'Lina';
    const hostPetNames = (this.friend?.hostPets || []).map((p) => p.name);

    return {
      step: clampedStep,
      maxSteps: this.maxSteps,
      done,
      locationTitle: `🤝 Besuch bei ${ownerName}`,
      stepTitle: meta.stepTitle,
      stepHint: meta.stepHint,
      stepCta: meta.stepCta,
      mischief: null,
      wateredFlowers: this.wateredFlowers,
      leftTreat: this.leftTreat,
      stickerLeft: this.stickerLeft,
      bonusCoins: this.bonusCoins,
      stars: 3,
      hostPetNames,
      isFriendVisit: true,
      friendId: this.friend?.id || null,
      ownerName,
      houseName: this.friend?.houseName || 'Freunde-Haus',
      houseTheme: this.friend?.houseTheme || 'home',
      selectedStickerId: this.selectedStickerId,
      lastEmoteReply: this.lastEmoteReply
    };
  }

  init(guestPetData = null, opts = {}) {
    if (this.root) {
      this.dispose();
    }
    this._disposed = false;

    const hour = opts && Number.isFinite(opts.hour) ? opts.hour : 14;
    this.isEvening = hour >= 18 || hour < 6;
    this.friend = normalizeFriend(opts?.friend);

    this.guestPetData = guestPetData && typeof guestPetData === 'object'
      ? { ...guestPetData }
      : {
          id: 'guest-pet',
          name: 'Mimi',
          species: 'cat',
          coat: '#e88b3c',
          secondary: '#fff0d8',
          stripe: '#a84d1e'
        };

    // Besuchs-Status sauber zurücksetzen
    this.step = 0;
    this.wateredFlowers = false;
    this.leftTreat = false;
    this.stickerLeft = false;
    this.bonusCoins = 0;
    this.selectedStickerId = 'heart';
    this.lastEmoteReply = null;
    this._elapsed = 0;

    this._fireFlames = [];
    this._buntingFlags = [];
    this._sailboat = null;
    this._lampGlowMat = null;
    this._flowersGrowT = 0;
    this._treatPopTimer = 0;
    this._guestbookPopTimer = 0;
    this._doneSparkleTimer = 0;
    this._particles = [];
    this._actors = [];
    this._socialPhase = 'meet';
    this._socialTimer = 2.6;
    this._socialHeartCooldown = 0;

    this.root = new THREE.Group();
    this.root.name = `FriendVisitScene_${this.friend.houseTheme}`;

    this._mats = this._createThemeMaterials(this.friend.houseTheme);

    // 1. Beleuchtung (strikt 3 Lichter, 0 PointLights!)
    this._buildLights(this.friend.houseTheme);

    // 2. Themen-angepasstes 3D-Gastgeber-Wohnzimmer (home | forestCabin | coastalVilla)
    this._buildLivingRoomShell(this.friend.houseTheme);
    this._buildThemeDecor(this.friend.houseTheme);

    // 3. Drei interaktive 3D-Besuchs-Requisiten (Blumen links, Tisch Mitte, Gästebuch rechts)
    this._buildFlowersProp();
    this._buildTreatTableProp();
    this._buildGuestbookProp();

    // 4. Partikel-System (Wassertröpfchen, Herzen, Glitzer, Emote-Funken)
    this._buildParticleSystem();

    // 5. Echte Begegnung von 2–3 3D-Tieren (Gast-PetMesh + Gastgeber-PetMeshes!)
    this._buildPetActors();

    this._syncStageVisuals(false);
    this._emitStateChange({ event: 'init', houseTheme: this.friend.houseTheme });
    return this.root;
  }

  _createThemeMaterials(theme) {
    const cfg = THEME_CONFIG[theme] || THEME_CONFIG.home;
    const feltBump = createFeltBumpMap();
    const woodTex = createWoodFloorTexture();

    let wallMap = null;
    if (theme === 'coastalVilla') {
      wallMap = this._trackTex(createShiplapWallTexture('#f4fbff', '#d5ebf7'));
    } else if (theme === 'home') {
      wallMap = createWallpaperTexture(cfg.wallTint);
    }

    let rugMap = null;
    if (theme === 'coastalVilla') {
      rugMap = this._trackTex(createStripedRugTexture('#3c78a8', '#fff8eb', '#e8786d', 10));
    } else if (theme === 'forestCabin') {
      rugMap = this._trackTex(createStripedRugTexture('#5f875c', '#e6caa0', '#b85c3c', 8));
    } else {
      rugMap = createRugTexture();
    }

    return {
      wall: new THREE.MeshStandardMaterial({
        map: wallMap,
        color: wallMap ? '#ffffff' : cfg.wallTint,
        bumpMap: theme === 'forestCabin' ? feltBump : null,
        bumpScale: 0.025,
        roughness: 0.9
      }),
      floor: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: cfg.floorTint,
        roughness: 0.78,
        metalness: 0.02
      }),
      woodTrim: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: cfg.trimColor,
        roughness: 0.74
      }),
      woodWarm: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#b87d48',
        roughness: 0.76
      }),
      woodDark: new THREE.MeshStandardMaterial({
        color: '#5a3820',
        roughness: 0.84
      }),
      rug: new THREE.MeshPhysicalMaterial({
        map: rugMap,
        color: rugMap ? '#ffffff' : '#f2d8b6',
        bumpMap: feltBump,
        bumpScale: 0.032,
        roughness: 0.93,
        sheen: 0.45,
        sheenColor: new THREE.Color('#fff7eb')
      }),
      sofa: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture(cfg.sofaColor, cfg.sofaDark, false),
        bumpMap: feltBump,
        bumpScale: 0.03,
        roughness: 0.92,
        sheen: 0.5,
        sheenColor: new THREE.Color('#fff5f0')
      }),
      cream: new THREE.MeshStandardMaterial({
        color: '#fff8ec',
        roughness: 0.8
      }),
      terracotta: new THREE.MeshStandardMaterial({
        color: '#d47452',
        roughness: 0.78
      }),
      leafGreen: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#66b054', '#46843c', false),
        bumpMap: feltBump,
        bumpScale: 0.022,
        roughness: 0.86,
        sheen: 0.35,
        sheenColor: new THREE.Color('#c8f2a2')
      }),
      gold: new THREE.MeshStandardMaterial({
        color: '#f2c14e',
        emissive: new THREE.Color('#a86812'),
        emissiveIntensity: 0.22,
        roughness: 0.3,
        metalness: 0.48
      }),
      shadowDisc: new THREE.MeshBasicMaterial({
        map: createSoftShadowTexture(),
        transparent: true,
        opacity: 0.4,
        depthWrite: false
      })
    };
  }

  _buildLights(theme) {
    // Strikt max. 3 Lichter in this.root, 0 PointLights!
    const cfg = THEME_CONFIG[theme] || THEME_CONFIG.home;
    const ev = this.isEvening;

    const ambient = new THREE.AmbientLight(ev ? '#bba6cc' : cfg.ambientDay, ev ? 0.55 : 0.66);
    const hemi = new THREE.HemisphereLight(
      ev ? '#9cb2db' : cfg.hemiSky,
      ev ? '#59463c' : cfg.hemiGround,
      ev ? 0.6 : 0.74
    );

    const dir = new THREE.DirectionalLight(ev ? '#ffd2a3' : cfg.dirDay, ev ? 1.12 : 1.48);
    dir.position.set(4.2, 8.2, 5.8);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 1.0;
    dir.shadow.camera.far = 20.0;
    dir.shadow.camera.left = -5.6;
    dir.shadow.camera.right = 5.6;
    dir.shadow.camera.top = 5.0;
    dir.shadow.camera.bottom = -4.6;
    dir.shadow.bias = -0.0005;
    dir.shadow.normalBias = 0.026;

    dir.target.position.set(0, 0.55, -0.5);
    this._dirLight = dir;

    this.root.add(ambient, hemi, dir, dir.target);
  }

  _buildLivingRoomShell(theme) {
    const shell = new THREE.Group();
    shell.name = 'HostLivingRoomShell';

    // 1. Warmer Puppenhaus-Holzsockel (9.2 × 6.6 m)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.28, 6.6), this._mats.woodWarm);
    plinth.position.set(0, -0.18, -0.2);
    const plinthLip = new THREE.Mesh(new THREE.BoxGeometry(9.36, 0.07, 6.76), this._mats.woodDark);
    plinthLip.position.set(0, -0.32, -0.2);
    shell.add(plinth, plinthLip);

    // 2. Gemütlicher Holzboden (8.8 × 6.2 m)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 6.2), this._mats.floor);
    floor.position.set(0, -0.04, -0.2);
    floor.receiveShadow = true;
    shell.add(floor);

    // 3. Rückwand & leicht abgeschrägte Puppenhaus-Seitenwände (offene Front für freie Kamerasicht!)
    const wallH = 3.35;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, wallH, 0.18), this._mats.wall);
    backWall.position.set(0, wallH * 0.5, -3.22);
    backWall.receiveShadow = true;
    shell.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, wallH, 5.2), this._mats.wall);
    leftWall.position.set(-4.32, wallH * 0.5, -0.7);
    leftWall.receiveShadow = true;
    shell.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, wallH, 5.2), this._mats.wall);
    rightWall.position.set(4.32, wallH * 0.5, -0.7);
    rightWall.receiveShadow = true;
    shell.add(rightWall);

    // Bei forestCabin: plastische runde Blockhaus-Holzstämme an der Rückwand!
    if (theme === 'forestCabin') {
      const logGeo = new THREE.CylinderGeometry(0.16, 0.16, 8.76, 10);
      logGeo.rotateZ(Math.PI / 2);
      const logMatA = new THREE.MeshStandardMaterial({ color: '#9c683d', roughness: 0.86 });
      const logMatB = new THREE.MeshStandardMaterial({ color: '#875731', roughness: 0.88 });
      for (let i = 0; i < 10; i++) {
        const log = new THREE.Mesh(logGeo, i % 2 === 0 ? logMatA : logMatB);
        log.position.set(0, 0.22 + i * 0.32, -3.08);
        shell.add(log);
      }
    }

    // Fußleisten & Dach-Abschluss-Zierleiste
    const baseBack = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.18, 0.08), this._mats.woodTrim);
    baseBack.position.set(0, 0.09, -3.09);
    const crownBack = new THREE.Mesh(new THREE.BoxGeometry(8.92, 0.14, 0.28), this._mats.woodTrim);
    crownBack.position.set(0, wallH + 0.05, -3.18);
    shell.add(baseBack, crownBack);

    // 4. Gemütlicher Wohnzimmer-Teppich in der Mitte (mit weichen Fransen!)
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.032, 3.15), this._mats.rug);
    rug.position.set(0, 0.016, 0.18);
    rug.receiveShadow = true;
    shell.add(rug);

    const fringeGeo = new THREE.BoxGeometry(0.12, 0.016, 0.045);
    for (const side of [-1, 1]) {
      for (let f = 0; f < 16; f++) {
        const fr = new THREE.Mesh(fringeGeo, this._mats.cream);
        fr.position.set(side * 2.36, 0.01, -1.25 + f * 0.19);
        shell.add(fr);
      }
    }

    // 5. Sonniges Fenster an der linken Rückwand (Blick je nach Theme!)
    const winGroup = new THREE.Group();
    winGroup.position.set(-2.55, 1.98, -3.05);

    const winTex = this._trackTex(createWindowBackdropTexture(theme, this.isEvening));
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.68, 1.38),
      new THREE.MeshBasicMaterial({
        map: winTex,
        color: winTex ? '#ffffff' : '#bfe8ff'
      })
    );
    pane.position.z = 0.02;
    winGroup.add(pane);

    // Holz-Fensterrahmen & Sprossenkreuz + Fensterbank
    const frameH = new THREE.BoxGeometry(1.88, 0.11, 0.14);
    const frameV = new THREE.BoxGeometry(0.11, 1.54, 0.14);
    const topF = new THREE.Mesh(frameH, this._mats.cream);
    topF.position.y = 0.74;
    const botF = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 0.24), this._mats.cream);
    botF.position.set(0, -0.74, 0.05);
    const leftF = new THREE.Mesh(frameV, this._mats.cream);
    leftF.position.x = -0.88;
    const rightF = new THREE.Mesh(frameV, this._mats.cream);
    rightF.position.x = 0.88;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.055, 0.08), this._mats.cream);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.4, 0.08), this._mats.cream);
    crossH.position.z = 0.05;
    crossV.position.z = 0.05;
    winGroup.add(topF, botF, leftF, rightF, crossH, crossV);

    // Weiche Vorhänge links & rechts am Fenster
    const curtainColor = theme === 'coastalVilla' ? '#d4f0fa' : (theme === 'forestCabin' ? '#e8caa0' : '#ffd8dc');
    const curtainMat = new THREE.MeshPhysicalMaterial({
      color: curtainColor,
      roughness: 0.88,
      sheen: 0.45,
      sheenColor: new THREE.Color('#ffffff')
    });
    for (const side of [-1, 1]) {
      const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.62, 10), curtainMat);
      curtain.scale.set(1, 1, 0.48);
      curtain.position.set(side * 1.02, -0.02, 0.08);
      winGroup.add(curtain);
    }
    shell.add(winGroup);

    // 6. Flauschiges Puppenhaus-Sofa hinten mittig-rechts
    const sofa = this._buildCozySofa(theme);
    sofa.position.set(0.35, 0, -2.28);
    shell.add(sofa);

    setShadows(shell, true, true);
    this.root.add(shell);
  }

  _buildCozySofa(theme) {
    const cfg = THEME_CONFIG[theme] || THEME_CONFIG.home;
    const sofa = new THREE.Group();
    sofa.name = 'HostSofa';

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.25), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.014;
    sofa.add(shadow);

    // Gedrechselte Holz-Füßchen
    const legGeo = new THREE.CylinderGeometry(0.055, 0.04, 0.2, 8);
    for (const lx of [-1.06, 1.06]) {
      for (const lz of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(legGeo, this._mats.woodWarm);
        leg.position.set(lx, 0.1, lz);
        sofa.add(leg);
      }
    }

    // Weiche gepolsterte Sitzfläche, Rückenlehne & gerundete Armlehnen
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.36, 0.92), this._mats.sofa);
    base.position.set(0, 0.36, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.72, 0.26), this._mats.sofa);
    back.position.set(0, 0.78, -0.35);
    sofa.add(base, back);

    const armGeo = new THREE.CapsuleGeometry(0.16, 0.68, 6, 10);
    armGeo.rotateX(Math.PI / 2);
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(armGeo, this._mats.sofa);
      arm.position.set(side * 1.15, 0.62, 0.02);
      sofa.add(arm);
    }

    // 3 knuddelige bunte Deko-Kissen + übergeworfene Strickdecke
    for (let i = 0; i < 3; i++) {
      const pilMat = new THREE.MeshPhysicalMaterial({
        color: cfg.pillowColors[i % cfg.pillowColors.length],
        roughness: 0.9,
        sheen: 0.45,
        sheenColor: new THREE.Color('#ffffff')
      });
      const pil = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), pilMat);
      pil.scale.set(1.08, 0.92, 0.48);
      pil.position.set(-0.68 + i * 0.68, 0.72, -0.14);
      pil.rotation.z = (i - 1) * 0.14;
      sofa.add(pil);
    }

    const throwBlanket = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.42, 0.56),
      new THREE.MeshPhysicalMaterial({
        color: '#fff3d6',
        bumpMap: createFeltBumpMap(),
        bumpScale: 0.03,
        roughness: 0.92
      })
    );
    throwBlanket.position.set(0.84, 0.46, 0.22);
    throwBlanket.rotation.z = -0.12;
    sofa.add(throwBlanket);

    return sofa;
  }

  _buildThemeDecor(theme) {
    const decor = new THREE.Group();
    decor.name = `ThemeDecor_${theme}`;

    if (theme === 'home') {
      // 1. Bunte Stoff-Wimpelkette quer an der Rückwand!
      const stringPts = [
        new THREE.Vector3(-3.8, 2.95, -2.96),
        new THREE.Vector3(-1.8, 2.58, -2.96),
        new THREE.Vector3(0.0, 2.74, -2.96),
        new THREE.Vector3(1.9, 2.56, -2.96),
        new THREE.Vector3(3.8, 2.95, -2.96)
      ];
      const curve = new THREE.CatmullRomCurve3(stringPts);
      const stringMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 28, 0.018, 6, false),
        this._mats.cream
      );
      decor.add(stringMesh);

      const flagShape = new THREE.Shape();
      flagShape.moveTo(-0.14, 0);
      flagShape.lineTo(0.14, 0);
      flagShape.lineTo(0, -0.32);
      flagShape.closePath();
      const flagGeo = new THREE.ShapeGeometry(flagShape);
      const flagColors = ['#ff8598', '#ffd86b', '#88d8c0', '#8ec7f2', '#c89cf2'];

      for (let i = 0; i < 11; i++) {
        const u = (i + 0.5) / 11;
        const pt = curve.getPoint(u);
        const fMat = new THREE.MeshStandardMaterial({
          color: flagColors[i % flagColors.length],
          roughness: 0.8,
          side: THREE.DoubleSide
        });
        const flag = new THREE.Mesh(flagGeo, fMat);
        flag.position.copy(pt);
        flag.userData.phase = i * 0.7;
        this._buntingFlags.push(flag);
        decor.add(flag);
      }

      // 2. Gemütliche Stehlampe mit warmem Schirm-Leuchten (0 PointLights!)
      const lamp = new THREE.Group();
      lamp.position.set(2.35, 0, -2.42);
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 12), this._mats.woodWarm);
      lBase.position.y = 0.04;
      const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.72, 8), this._mats.woodLight || this._mats.woodTrim);
      lPole.position.y = 0.9;
      const shadeMat = new THREE.MeshStandardMaterial({
        color: '#fff1c9',
        emissive: new THREE.Color('#ffcf75'),
        emissiveIntensity: this.isEvening ? 1.15 : 0.45,
        roughness: 0.65,
        side: THREE.DoubleSide
      });
      this._lampGlowMat = shadeMat;
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 0.44, 14, 1, true), shadeMat);
      shade.position.y = 1.76;
      lamp.add(lBase, lPole, shade);
      decor.add(lamp);
    } else if (theme === 'forestCabin') {
      // 1. Kleiner knisternder Steinkamin hinten rechts-mitte (mit animierten 3D-Flammen, 0 PointLights!)
      const fireplace = new THREE.Group();
      fireplace.position.set(2.38, 0, -2.58);

      const stoneMatA = new THREE.MeshStandardMaterial({ color: '#9c958c', roughness: 0.92 });
      const stoneMatB = new THREE.MeshStandardMaterial({ color: '#827b73', roughness: 0.94 });
      const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.16, 0.92), stoneMatB);
      hearth.position.y = 0.08;
      const chimneyBody = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.38, 0.72), stoneMatA);
      chimneyBody.position.set(0, 0.84, -0.04);
      const chimneyFlue = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.75, 0.56), stoneMatA);
      chimneyFlue.position.set(0, 2.38, -0.08);
      const firebox = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.66, 0.42),
        new THREE.MeshStandardMaterial({ color: '#2b1c15', roughness: 0.95 })
      );
      firebox.position.set(0, 0.49, 0.16);
      const mantel = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.14, 0.88), this._mats.woodDark);
      mantel.position.set(0, 1.54, 0.02);
      fireplace.add(hearth, chimneyBody, chimneyFlue, firebox, mantel);

      // Kleine dekorative Kamin-Steine vorn
      for (let s = 0; s < 6; s++) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.08), s % 2 === 0 ? stoneMatB : stoneMatA);
        st.position.set(s < 3 ? -0.52 : 0.52, 0.35 + (s % 3) * 0.34, 0.33);
        fireplace.add(st);
      }

      // Holzscheite + tanzende warme 3D-Flammen (rein emissiv!)
      const logMat = new THREE.MeshStandardMaterial({ color: '#5c361d', roughness: 0.9 });
      for (const ang of [-0.35, 0.35]) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.54, 8), logMat);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = ang;
        log.position.set(0, 0.24, 0.22);
        fireplace.add(log);
      }

      const flameSpecs = [
        { x: 0, y: 0.36, s: 0.18, col: '#ff7b24', phase: 0 },
        { x: -0.13, y: 0.33, s: 0.13, col: '#ffae2b', phase: 1.4 },
        { x: 0.12, y: 0.34, s: 0.14, col: '#ffe052', phase: 2.7 }
      ];
      for (const fl of flameSpecs) {
        const fMat = new THREE.MeshBasicMaterial({ color: fl.col });
        const flame = new THREE.Mesh(new THREE.ConeGeometry(fl.s * 0.68, fl.s * 2.1, 7), fMat);
        flame.position.set(fl.x, fl.y, 0.24);
        flame.userData = { baseY: fl.y, phase: fl.phase };
        this._fireFlames.push(flame);
        fireplace.add(flame);
      }
      decor.add(fireplace);

      // 2. Gerahmtes Tannen-Bild über dem Sofa
      const frame = new THREE.Group();
      frame.position.set(0.32, 2.15, -3.02);
      const artTex = this._trackTex(createPinePaintingTexture());
      const artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.06, 0.08), this._mats.woodDark);
      const artCanvas = new THREE.Mesh(
        new THREE.PlaneGeometry(1.22, 0.9),
        new THREE.MeshStandardMaterial({
          map: artTex,
          color: artTex ? '#ffffff' : '#8cb87a',
          roughness: 0.8
        })
      );
      artCanvas.position.z = 0.045;
      frame.add(artFrame, artCanvas);
      decor.add(frame);
    } else if (theme === 'coastalVilla') {
      // 1. Maritimes Holz-Sideboard rechts hinten + niedliches kleines Holz-Segelboot!
      const shelf = new THREE.Group();
      shelf.position.set(2.38, 0, -2.52);

      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.78, 0.56), this._mats.cream);
      cabinet.position.y = 0.39;
      const topBoard = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.08, 0.64), this._mats.woodTrim);
      topBoard.position.y = 0.82;
      shelf.add(cabinet, topBoard);

      // Kleines Holz-Segelboot oben drauf!
      const boat = new THREE.Group();
      boat.position.set(0, 0.88, 0.02);
      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.14, 0.24),
        new THREE.MeshStandardMaterial({ color: '#3c78a8', roughness: 0.6 })
      );
      hull.position.y = 0.07;
      const hullStripe = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.045, 0.25), this._mats.cream);
      hullStripe.position.y = 0.11;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.74, 8), this._mats.woodWarm);
      mast.position.set(-0.02, 0.48, 0);

      const sailShape = new THREE.Shape();
      sailShape.moveTo(0, 0);
      sailShape.lineTo(0.34, 0);
      sailShape.lineTo(0, 0.54);
      sailShape.closePath();
      const sailMat = new THREE.MeshStandardMaterial({ color: '#fffcf7', roughness: 0.78, side: THREE.DoubleSide });
      const mainSail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), sailMat);
      mainSail.position.set(0.01, 0.2, 0);

      const jibShape = new THREE.Shape();
      jibShape.moveTo(0, 0);
      jibShape.lineTo(-0.24, 0);
      jibShape.lineTo(0, 0.44);
      jibShape.closePath();
      const jibSail = new THREE.Mesh(
        new THREE.ShapeGeometry(jibShape),
        new THREE.MeshStandardMaterial({ color: '#f2786d', roughness: 0.78, side: THREE.DoubleSide })
      );
      jibSail.position.set(-0.04, 0.2, 0);

      boat.add(hull, hullStripe, mast, mainSail, jibSail);
      this._sailboat = boat;
      shelf.add(boat);
      decor.add(shelf);

      // 2. Dekorativer maritimer Rettungsring an der Rückwand über dem Sofa
      const ring = new THREE.Group();
      ring.position.set(0.35, 2.15, -3.08);
      const ringBase = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.095, 10, 20), this._mats.cream);
      ring.add(ringBase);
      const redMat = new THREE.MeshStandardMaterial({ color: '#e65c52', roughness: 0.72 });
      for (let s = 0; s < 4; s++) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 8, 6, Math.PI * 0.22), redMat);
        band.rotation.z = s * (Math.PI / 2) - 0.28;
        ring.add(band);
      }
      decor.add(ring);
    }

    setShadows(decor, true, true);
    this.root.add(decor);
  }

  // --- Interaktive Besuchs-Requisite 1: 🌷 Blumen-Topf am Fenster links ---

  _buildFlowersProp() {
    const group = new THREE.Group();
    group.name = 'VisitFlowersPot';
    group.position.set(-2.78, 0, -1.62);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.014;
    group.add(shadow);

    // Kleiner gedrechselter Holz-Pflanzenhocker
    const standTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.06, 14), this._mats.woodTrim);
    standTop.position.y = 0.36;
    group.add(standTop);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.36, 8), this._mats.woodWarm);
      leg.position.set(Math.cos(a) * 0.24, 0.18, Math.sin(a) * 0.24);
      group.add(leg);
    }

    // Terrakotta-Blumentopf + Erde
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.38, 14), this._mats.terracotta);
    pot.position.y = 0.58;
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.042, 8, 16), this._mats.terracotta);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.77;
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.24, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.95 })
    );
    soil.position.y = 0.76;
    group.add(pot, potRim, soil);

    // Kleine unbewässerte Knospen (Schritt 0)
    const budGroup = new THREE.Group();
    budGroup.position.y = 0.78;
    const stemGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.22, 6);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const st = new THREE.Mesh(stemGeo, this._mats.leafGreen);
      st.position.set(Math.cos(a) * 0.09, 0.1, Math.sin(a) * 0.09);
      st.rotation.z = (i - 1) * 0.18;
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), this._mats.leafGreen);
      bud.position.set(Math.cos(a) * 0.1, 0.21, Math.sin(a) * 0.1);
      budGroup.add(st, bud);
    }
    this._flowersBudGroup = budGroup;
    group.add(budGroup);

    // Prächtig wachsende & erblühende 3D-Tulpen (wachsen ab Schritt 1!)
    const bloomGroup = new THREE.Group();
    bloomGroup.position.y = 0.78;
    bloomGroup.scale.setScalar(0.01);
    bloomGroup.visible = false;

    const tulipSpecs = [
      { x: 0, z: 0, h: 0.52, col: '#ff6f9c', tiltX: 0, tiltZ: 0 },
      { x: -0.14, z: 0.08, h: 0.42, col: '#ffcf54', tiltX: 0.12, tiltZ: 0.2 },
      { x: 0.15, z: 0.06, h: 0.44, col: '#ff8a6b', tiltX: 0.1, tiltZ: -0.22 },
      { x: -0.09, z: -0.12, h: 0.46, col: '#c788f5', tiltX: -0.16, tiltZ: 0.14 },
      { x: 0.11, z: -0.11, h: 0.4, col: '#ff9ec2', tiltX: -0.14, tiltZ: -0.18 }
    ];
    for (const ts of tulipSpecs) {
      const flower = new THREE.Group();
      flower.position.set(ts.x, 0, ts.z);
      flower.rotation.set(ts.tiltX, 0, ts.tiltZ);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, ts.h, 6), this._mats.leafGreen);
      stem.position.y = ts.h * 0.5;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), this._mats.leafGreen);
      leaf.scale.set(0.45, 1.4, 0.22);
      leaf.position.set(0.05, ts.h * 0.35, 0);
      leaf.rotation.z = -0.45;

      const petalMat = new THREE.MeshPhysicalMaterial({
        color: ts.col,
        roughness: 0.62,
        sheen: 0.4,
        sheenColor: new THREE.Color('#ffffff')
      });
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), petalMat);
      cup.scale.set(0.95, 1.18, 0.95);
      cup.position.y = ts.h + 0.05;
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), this._mats.gold);
      center.position.y = ts.h + 0.12;

      flower.add(stem, leaf, cup, center);
      bloomGroup.add(flower);
    }
    this._flowersBloomGroup = bloomGroup;
    group.add(bloomGroup);

    // Puls-Halo für Schritt 0 (Blumen gießen)
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.72, 24),
      new THREE.MeshBasicMaterial({
        color: '#88e8ff',
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.028;
    this._flowersHalo = halo;
    group.add(halo);

    setShadows(group, true, true);
    tagTree(group, { visitInteract: 'flowers' });
    this.root.add(group);
  }

  // --- Interaktive Besuchs-Requisite 2: 🎁 Kleiner Holz-Tisch in der Mitte + Geschenk-Leckerli-Korb ---

  _buildTreatTableProp() {
    const group = new THREE.Group();
    group.name = 'VisitTreatTable';
    group.position.set(0, 0, -0.18);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.018;
    group.add(shadow);

    // Runder handgedrechselter Wohnzimmer-Holztisch
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.58, 0.08, 18), this._mats.woodTrim);
    top.position.y = 0.54;
    const runner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.014, 16),
      this._mats.cream
    );
    runner.position.y = 0.586;
    group.add(top, runner);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.52, 8), this._mats.woodWarm);
      leg.position.set(Math.cos(a) * 0.4, 0.26, Math.sin(a) * 0.4);
      group.add(leg);
    }

    // Geschenk-Leckerli-Korb (erscheint ab Schritt 2!)
    const basket = new THREE.Group();
    basket.position.y = 0.59;
    basket.visible = false;

    const wovenMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#d9a466', '#b37a3d', false),
      bumpMap: createFeltBumpMap(),
      bumpScale: 0.032,
      roughness: 0.88
    });
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.22, 14), wovenMat);
    bowl.position.y = 0.11;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.028, 8, 18, Math.PI), wovenMat);
    handle.position.y = 0.22;

    // Rosa Geschenk-Schleife am Korb-Henkel
    const ribbonMat = new THREE.MeshStandardMaterial({ color: '#ff6f9c', roughness: 0.55 });
    const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), ribbonMat);
    bowCenter.position.set(0, 0.49, 0);
    for (const side of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), ribbonMat);
      loop.scale.set(1.3, 0.72, 0.55);
      loop.position.set(side * 0.085, 0.49, 0);
      loop.rotation.z = side * -0.22;
      basket.add(loop);
    }

    // Leckere bunte Tier-Kekse & Snacks im Korb!
    const treatColors = ['#f5c26b', '#ff99a8', '#e69f54', '#ffe594', '#a8d888'];
    for (let t = 0; t < 5; t++) {
      const a = (t / 5) * Math.PI * 2;
      const cookie = new THREE.Mesh(
        new THREE.SphereGeometry(0.078, 10, 8),
        new THREE.MeshStandardMaterial({ color: treatColors[t], roughness: 0.65 })
      );
      cookie.scale.set(1.15, 0.55, 0.9);
      cookie.position.set(Math.cos(a) * 0.11, 0.24 + (t % 2) * 0.04, Math.sin(a) * 0.11);
      basket.add(cookie);
    }

    basket.add(bowl, handle, bowCenter);
    this._treatBasketGroup = basket;
    group.add(basket);

    // Puls-Halo für Schritt 1 (Leckerli hinlegen)
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.72, 0.88, 28),
      new THREE.MeshBasicMaterial({
        color: '#ffd970',
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.036;
    halo.visible = false;
    this._treatHalo = halo;
    group.add(halo);

    setShadows(group, true, true);
    tagTree(group, { visitInteract: 'treat' });
    this.root.add(group);
  }

  // --- Interaktive Besuchs-Requisite 3: 📌 Holz-Gästebuch-Tafel rechts ---

  _buildGuestbookProp() {
    const group = new THREE.Group();
    group.name = 'VisitGuestbookBoard';
    group.position.set(2.92, 0, -1.35);
    group.rotation.y = -0.46;

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.85), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.014;
    group.add(shadow);

    // Charmante Holz-Staffelei mit Gästebuch-Tafel!
    const legGeo = new THREE.CylinderGeometry(0.032, 0.036, 1.56, 8);
    const legL = new THREE.Mesh(legGeo, this._mats.woodWarm);
    legL.position.set(-0.36, 0.74, 0.08);
    legL.rotation.z = -0.1;
    legL.rotation.x = -0.14;
    const legR = new THREE.Mesh(legGeo, this._mats.woodWarm);
    legR.position.set(0.36, 0.74, 0.08);
    legR.rotation.z = 0.1;
    legR.rotation.x = -0.14;
    const legBack = new THREE.Mesh(legGeo, this._mats.woodWarm);
    legBack.position.set(0, 0.72, -0.28);
    legBack.rotation.x = 0.34;
    group.add(legL, legR, legBack);

    // Holz-Tafelrahmen + Kork-Fläche
    const boardPivot = new THREE.Group();
    boardPivot.position.set(0, 1.15, 0.04);
    boardPivot.rotation.x = -0.14;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.12, 0.075), this._mats.woodDark);
    const boardTex = this._trackTex(createGuestbookBoardTexture(this.friend?.ownerName || 'Lina'));
    const cork = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.98),
      new THREE.MeshStandardMaterial({
        map: boardTex,
        color: boardTex ? '#ffffff' : '#d4a373',
        roughness: 0.88
      })
    );
    cork.position.z = 0.042;
    boardPivot.add(frame, cork);

    // Funkelndes Holz-Herz-Abzeichen (leuchtet nach dem Sticker-Kleben auf!)
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.18);
    heartShape.bezierCurveTo(-0.22, -0.02, -0.24, 0.18, -0.11, 0.21);
    heartShape.bezierCurveTo(-0.03, 0.23, 0, 0.14, 0, 0.11);
    heartShape.bezierCurveTo(0, 0.14, 0.03, 0.23, 0.11, 0.21);
    heartShape.bezierCurveTo(0.24, 0.18, 0.22, -0.02, 0, -0.18);

    const badgeGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 2
    });
    const style = STICKER_STYLES[this.selectedStickerId] || STICKER_STYLES.heart;
    const badgeMat = new THREE.MeshStandardMaterial({
      color: style.color,
      emissive: new THREE.Color(style.emissive),
      emissiveIntensity: 0.72,
      roughness: 0.3,
      metalness: 0.15
    });
    this._guestbookBadgeMat = badgeMat;

    const badge = new THREE.Mesh(badgeGeo, badgeMat);
    badge.position.set(0.02, -0.14, 0.05);
    badge.visible = false;
    this._guestbookBadge = badge;
    boardPivot.add(badge);

    group.add(boardPivot);

    // Puls-Halo für Schritt 2 (Gästebuch-Sticker)
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.78, 24),
      new THREE.MeshBasicMaterial({
        color: '#ff9ec2',
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.028;
    halo.visible = false;
    this._guestbookHalo = halo;
    group.add(halo);

    setShadows(group, true, true);
    tagTree(group, { visitInteract: 'guestbook' });
    this.root.add(group);
  }

  _buildParticleSystem() {
    this._particleGroup = new THREE.Group();
    this._particleGroup.name = 'FriendVisitParticles';
    this.root.add(this._particleGroup);

    this._particleShared = {
      sparkleGeo: new THREE.OctahedronGeometry(0.075, 0),
      heartGeo: new THREE.SphereGeometry(0.062, 10, 8),
      dropGeo: new THREE.SphereGeometry(0.048, 8, 6)
    };
  }

  _spawnBurst(origin, kind = 'sparkle', count = 10) {
    if (!this._particleGroup || !this._particleShared) return;

    const palette = {
      sparkle: ['#ffe885', '#ffd1f2', '#ffffff', '#a8f2ff'],
      heart: ['#ff6b98', '#ff9ec2', '#ffb8d4'],
      water: ['#7adfff', '#b8f2ff', '#ffffff'],
      confetti: ['#ff7b9c', '#ffd859', '#7be0c3', '#8cc8ff', '#c994ff']
    };
    const colors = palette[kind] || palette.sparkle;
    const geo = kind === 'heart'
      ? this._particleShared.heartGeo
      : (kind === 'water' ? this._particleShared.dropGeo : this._particleShared.sparkleGeo);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        transparent: true,
        opacity: 0.94,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      const ang = (i / Math.max(1, count)) * Math.PI * 2 + i * 0.41;
      const speed = kind === 'heart' ? 0.36 + (i % 3) * 0.14 : 0.72 + (i % 4) * 0.24;

      mesh.position.set(
        origin.x + Math.cos(ang) * 0.12,
        origin.y + 0.06,
        origin.z + Math.sin(ang) * 0.12
      );
      const startScale = kind === 'heart' ? 1.15 : 0.88 + (i % 3) * 0.2;
      mesh.scale.setScalar(startScale);
      this._particleGroup.add(mesh);

      this._particles.push({
        mesh,
        mat,
        kind,
        vx: Math.cos(ang) * speed,
        vy: kind === 'heart' ? 1.18 + (i % 3) * 0.22 : (kind === 'water' ? 0.95 + (i % 3) * 0.2 : 1.48 + (i % 4) * 0.28),
        vz: Math.sin(ang) * speed,
        gravity: kind === 'heart' ? 0.42 : 2.55,
        spin: (i % 2 === 0 ? 1 : -1) * 4.2,
        age: 0,
        life: kind === 'heart' ? 1.2 : 0.85 + (i % 3) * 0.15,
        startScale,
        startOpacity: 0.94
      });
    }
  }

  // --- Echte Begegnung von 2–3 3D-Tieren (Gast + 1–2 Gastgeber-PetMesh inkl. Accessoires!) ---

  _buildPetActors() {
    this._actors = [];
    this.hostPetMeshes = [];

    // 1. Dein Gast-Begleit-Tier (links-vorne auf dem Teppich)
    const guestMesh = new PetMesh(this.guestPetData);
    tagTree(guestMesh.group, { visitInteract: 'pet', petRole: 'guest' });
    this.root.add(guestMesh.group);
    this.guestPetMesh = guestMesh;

    this._actors.push({
      role: 'guest',
      mesh: guestMesh,
      data: this.guestPetData,
      x: -1.42,
      z: 1.05,
      yaw: 1.15,
      targetX: -0.62,
      targetZ: 0.82,
      speed: 0,
      jumpTimer: 0,
      jumpDuration: 0.56,
      jumpHeight: 0.42,
      state: 'idle',
      tailMood: 'happy',
      earMood: 'forward',
      pupilScale: 1.12,
      lookTarget: new THREE.Vector3(0.65, 0.5, 0.82)
    });

    // 2. Echte Gastgeber-Tiere (1–2 aus friend.hostPets)
    const hostSpawns = [
      { x: 1.38, z: 0.95, yaw: -1.15, tx: 0.58, tz: 0.82 },
      { x: 1.65, z: -0.92, yaw: -0.85, tx: 1.32, tz: -0.58 }
    ];
    const hostList = (this.friend?.hostPets || []).slice(0, 2);

    for (let i = 0; i < hostList.length; i++) {
      const hp = hostList[i];
      const sp = hostSpawns[i] || hostSpawns[0];
      const pm = new PetMesh(hp);
      tagTree(pm.group, { visitInteract: 'hostPet', petIndex: i });
      this.root.add(pm.group);
      this.hostPetMeshes.push(pm);

      this._actors.push({
        role: i === 0 ? 'hostMain' : 'hostSide',
        mesh: pm,
        data: hp,
        x: sp.x,
        z: sp.z,
        yaw: sp.yaw,
        targetX: sp.tx,
        targetZ: sp.tz,
        speed: 0,
        jumpTimer: 0,
        jumpDuration: 0.56,
        jumpHeight: 0.42,
        state: 'idle',
        tailMood: 'happy',
        earMood: 'forward',
        pupilScale: 1.12,
        lookTarget: new THREE.Vector3(-0.62, 0.5, 0.82)
      });
    }

    // Initiales Pose-Update für sofortige sichtbare Darstellung ab Frame 0
    for (const actor of this._actors) {
      actor.mesh.update(
        0.016,
        0,
        {
          x: actor.x,
          y: 0,
          z: actor.z,
          jumpY: 0,
          yaw: actor.yaw,
          state: actor.state,
          speed: 0,
          tailMood: actor.tailMood,
          earMood: actor.earMood,
          pupilScale: actor.pupilScale,
          accessory: actor.data?.accessory ?? null
        },
        actor.lookTarget
      );
    }
  }

  _triggerActorHop(actor, height = 0.45, duration = 0.58) {
    if (!actor) return;
    actor.jumpHeight = height;
    actor.jumpDuration = duration;
    actor.jumpTimer = duration;
  }

  _triggerAllPetsHop(height = 0.5, duration = 0.64) {
    for (const actor of this._actors) {
      this._triggerActorHop(actor, height, duration);
      actor.state = 'binky';
      actor.tailMood = 'wagFast';
    }
  }

  _applyStickerVisual(stickerId) {
    const id = STICKER_STYLES[stickerId] ? stickerId : 'heart';
    this.selectedStickerId = id;
    const style = STICKER_STYLES[id];
    if (this._guestbookBadgeMat) {
      this._guestbookBadgeMat.color.set(style.color);
      this._guestbookBadgeMat.emissive.set(style.emissive);
    }
  }

  _syncStageVisuals(animatePop = false) {
    // Schritt 0: Blumen-Topf hervorgehoben
    if (this._flowersHalo) {
      this._flowersHalo.visible = this.step === 0;
    }
    if (this._flowersBloomGroup) {
      this._flowersBloomGroup.visible = this.wateredFlowers || this.step >= 1;
    }
    if (this._flowersBudGroup) {
      this._flowersBudGroup.visible = !(this.wateredFlowers || this.step >= 1);
    }

    // Schritt 1: Tisch in der Mitte hervorgehoben
    if (this._treatHalo) {
      this._treatHalo.visible = this.step === 1;
    }
    if (this._treatBasketGroup) {
      this._treatBasketGroup.visible = this.leftTreat || this.step >= 2;
      if (animatePop && this.step === 2) {
        this._treatPopTimer = 0.55;
      }
    }

    // Schritt 2: Gästebuch-Tafel rechts hervorgehoben
    if (this._guestbookHalo) {
      this._guestbookHalo.visible = this.step === 2;
    }
    if (this._guestbookBadge) {
      this._guestbookBadge.visible = this.stickerLeft || this.step >= 3;
      if (animatePop && this.step >= 3) {
        this._guestbookPopTimer = 0.58;
      }
    }
  }

  // --- 3 spielerische Besuchs-Schritte ---

  advanceStep() {
    if (this._disposed) return this.getState();
    if (this.step >= this.maxSteps) {
      return this.getState();
    }

    this.step += 1;

    if (this.step === 1) {
      // Schritt 0 -> 1: 🌷 Blumen gießen (+8 🪙 Bonus, Blüten wachsen & glitzern!)
      this.wateredFlowers = true;
      this.bonusCoins += 8;
      this._flowersGrowT = 0.05;
      this._syncStageVisuals(true);

      this._spawnBurst(new THREE.Vector3(-2.78, 1.35, -1.62), 'water', 14);
      this._spawnBurst(new THREE.Vector3(-2.78, 1.22, -1.62), 'sparkle', 14);
      if (this._actors[0]) {
        this._actors[0].targetX = -1.78;
        this._actors[0].targetZ = -0.95;
        this._triggerActorHop(this._actors[0], 0.42, 0.56);
      }
      this._emitSound('sparkle', { step: 1, bonusCoins: 8 });
    } else if (this.step === 2) {
      // Schritt 1 -> 2: 🎁 Leckerli hinlegen (+8 🪙 Bonus, beide Tiere stürmen fröhlich zum Tisch!)
      this.leftTreat = true;
      this.bonusCoins += 8;
      this._syncStageVisuals(true);

      this._socialPhase = 'treat';
      this._socialTimer = 4.2;
      const tableSpots = [
        { x: -0.92, z: 0.35 },
        { x: 0.92, z: 0.35 },
        { x: 0.05, z: 0.96 }
      ];
      for (let i = 0; i < this._actors.length; i++) {
        const sp = tableSpots[i] || tableSpots[0];
        this._actors[i].targetX = sp.x;
        this._actors[i].targetZ = sp.z;
      }
      this._triggerAllPetsHop(0.46, 0.58);
      this._spawnBurst(new THREE.Vector3(0, 0.92, -0.18), 'sparkle', 16);
      this._spawnBurst(new THREE.Vector3(0, 1.05, -0.18), 'heart', 10);
      this._emitSound('sparkle', { step: 2, bonusCoins: 8 });
    } else if (this.step >= 3) {
      // Schritt 2 -> 3: ⭐ Gästebuch-Sticker ankleben -> alle Tiere jubeln zusammen!
      this.stickerLeft = true;
      this._applyStickerVisual(this.selectedStickerId);
      this._syncStageVisuals(true);

      this._socialPhase = 'playHop';
      this._socialTimer = 3.5;
      this._triggerAllPetsHop(0.58, 0.72);
      this._spawnBurst(new THREE.Vector3(2.92, 1.18, -1.25), 'sparkle', 20);
      this._spawnBurst(new THREE.Vector3(2.92, 1.24, -1.25), 'heart', 12);
      this._spawnBurst(new THREE.Vector3(0, 1.15, 0.45), 'confetti', 18);
      this._emitSound('bakeDone', { step: 3 });
    }

    const state = this.getState();
    this._emitStateChange({
      event: state.done ? 'outingComplete' : 'outingStep',
      step: state.step
    });
    return state;
  }

  // Alias für 100% Schnittstellen-Kompatibilität mit SceneManager / BakeryOutingScene
  advanceBakingStep() {
    return this.advanceStep();
  }

  resolveMischief() {
    return { ok: false, kind: null, bonusCoins: 0 };
  }

  // --- Besuchs-Extra 1: Sicheres Emote-Reaktions-System ---

  triggerEmote(emoji = '❤️') {
    if (this._disposed) {
      return { ok: false, emoji, replyText: '' };
    }
    const cleanEmoji = typeof emoji === 'string' && emoji.trim() ? emoji.trim() : '❤️';
    const mainHostName = this.friend?.hostPets?.[0]?.name || this.friend?.ownerName || 'Lilly';
    const replyBuilder = EMOTE_REPLIES[cleanEmoji];
    const replyText = replyBuilder
      ? replyBuilder(mainHostName)
      : `${mainHostName} freut sich riesig über ${cleanEmoji}! 💕`;
    this.lastEmoteReply = replyText;

    // Synchroner fröhlicher Hüpfer + 3D-Partikel bei Gast- UND Gastgeber-Tieren!
    const particleKind = cleanEmoji === '❤️'
      ? 'heart'
      : (cleanEmoji === '🎉' ? 'confetti' : 'sparkle');

    this._triggerAllPetsHop(0.52, 0.64);
    for (const actor of this._actors) {
      const pos = new THREE.Vector3(actor.x, 0.72, actor.z);
      this._spawnBurst(pos, particleKind, 8);
      if (particleKind !== 'heart') {
        this._spawnBurst(pos, 'heart', 4);
      }
    }

    this._emitSound('pet', { emoji: cleanEmoji });
    this._emitStateChange({
      event: 'emote',
      emoji: cleanEmoji,
      replyText
    });

    return { ok: true, emoji: cleanEmoji, replyText };
  }

  // --- Besuchs-Extra 2: Gästebuch-Sticker auswählen (und in Schritt 2 direkt anpinnen!) ---

  selectGuestbookSticker(stickerId = 'heart') {
    if (this._disposed) {
      return { ok: false, stickerId: this.selectedStickerId, applied: false };
    }

    this._applyStickerVisual(stickerId);
    this._spawnBurst(new THREE.Vector3(2.92, 1.18, -1.25), 'sparkle', 10);

    let applied = this.stickerLeft;
    if (this.step === 2 && !this.stickerLeft) {
      this.advanceStep();
      applied = true;
    } else {
      if (this.stickerLeft) {
        this._guestbookPopTimer = 0.48;
      }
      this._emitSound('tap', { stickerId: this.selectedStickerId });
      this._emitStateChange({
        event: 'stickerSelected',
        stickerId: this.selectedStickerId
      });
    }

    return {
      ok: true,
      stickerId: this.selectedStickerId,
      applied,
      state: this.getState()
    };
  }

  // --- Interaktive Klick-Auswertung per Raycaster ---

  handleClick(raycaster) {
    if (this._disposed || !this.root || !raycaster) {
      return { handled: false, kind: null };
    }

    const hits = raycaster.intersectObjects(this.root.children, true);
    if (!hits || hits.length === 0) {
      return { handled: false, kind: null };
    }

    let interactKind = null;
    let petIndex = 0;
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && obj !== this.root) {
        if (obj.userData && obj.userData.visitInteract) {
          interactKind = obj.userData.visitInteract;
          if (typeof obj.userData.petIndex === 'number') {
            petIndex = obj.userData.petIndex;
          }
          break;
        }
        obj = obj.parent;
      }
      if (interactKind) break;
    }

    if (!interactKind) {
      return { handled: false, kind: null };
    }

    // 1. Klick auf aktive Besuchs-Station (Blumen -> Tisch -> Gästebuch)
    if (
      (interactKind === 'flowers' && this.step === 0) ||
      (interactKind === 'treat' && this.step === 1) ||
      (interactKind === 'guestbook' && this.step === 2)
    ) {
      const state = this.advanceStep();
      return {
        handled: true,
        kind: interactKind,
        step: state.step,
        done: state.done,
        state
      };
    }

    // 2. Klick auf Gast- oder Gastgeber-Tier -> niedliches Kuschel-Hüpfen & Herzen!
    if (interactKind === 'pet' || interactKind === 'hostPet') {
      const actor = interactKind === 'pet'
        ? this._actors[0]
        : (this._actors[1 + petIndex] || this._actors[1] || this._actors[0]);
      if (actor) {
        this._triggerActorHop(actor, 0.44, 0.56);
        actor.state = 'binky';
        this._spawnBurst(new THREE.Vector3(actor.x, 0.65, actor.z), 'heart', 8);
      }
      this._emitSound('pet', { role: interactKind });
      return { handled: true, kind: interactKind, state: this.getState() };
    }

    // 3. Klick auf bereits erledigte oder noch kommende Station -> freundliches Feedback
    if (interactKind === 'flowers') {
      this._spawnBurst(new THREE.Vector3(-2.78, 1.25, -1.62), 'sparkle', 8);
      this._emitSound('tap', { target: 'flowers' });
      return { handled: true, kind: 'flowers', state: this.getState() };
    }
    if (interactKind === 'treat') {
      this._spawnBurst(new THREE.Vector3(0, 0.92, -0.18), 'heart', 6);
      this._triggerAllPetsHop(0.36, 0.5);
      this._emitSound('tap', { target: 'treat' });
      return { handled: true, kind: 'treat', state: this.getState() };
    }
    if (interactKind === 'guestbook') {
      this._spawnBurst(new THREE.Vector3(2.92, 1.18, -1.25), 'sparkle', 10);
      this._emitSound('tap', { target: 'guestbook' });
      return { handled: true, kind: 'guestbook', state: this.getState() };
    }

    return { handled: false, kind: null };
  }

  // --- Frame-Update (60 FPS flüssig & sauber gekappt) ---

  update(dt = 0.016, time = 0) {
    if (this._disposed || !this.root) return;

    const safeDt = Number.isFinite(dt) ? clamp(dt, 0.001, 0.08) : 0.016;
    const safeTime = Number.isFinite(time) ? time : this._elapsed;
    this._elapsed += safeDt;

    this._updateRoomEnvironment(safeDt, safeTime);
    this._updateVisitProps(safeDt, safeTime);
    this._updateSocialPetActors(safeDt, safeTime);
    this._updateParticles(safeDt);
  }

  _updateRoomEnvironment(dt, time) {
    // 1. Home: Sanftes Wiegen der Wimpelkette & Lampen-Schimmer
    for (const flag of this._buntingFlags) {
      const ph = flag.userData.phase || 0;
      flag.rotation.x = Math.sin(time * 2.2 + ph) * 0.14;
    }
    if (this._lampGlowMat) {
      const base = this.isEvening ? 1.15 : 0.45;
      this._lampGlowMat.emissiveIntensity = base + Math.sin(time * 2.5) * 0.08;
    }

    // 2. ForestCabin: Knisternde tanzende 3D-Kaminflammen!
    for (const fl of this._fireFlames) {
      const ph = fl.userData.phase || 0;
      const flicker = 0.85 + Math.sin(time * 12.5 + ph) * 0.22 + Math.cos(time * 7.8 + ph) * 0.1;
      fl.scale.set(0.92 + Math.sin(time * 9 + ph) * 0.12, flicker, 0.92 + Math.cos(time * 8 + ph) * 0.12);
      fl.position.y = fl.userData.baseY + (flicker - 1) * 0.05;
    }

    // 3. CoastalVilla: Sanftes Wiegen des kleinen Holz-Segelboots
    if (this._sailboat) {
      this._sailboat.rotation.z = Math.sin(time * 1.8) * 0.045;
    }
  }

  _updateVisitProps(dt, time) {
    // Puls-Halos der aktiven Besuchs-Station
    const halos = [this._flowersHalo, this._treatHalo, this._guestbookHalo];
    for (const halo of halos) {
      if (halo && halo.visible) {
        const pulse = 1 + Math.sin(time * 3.6) * 0.075;
        halo.scale.setScalar(pulse);
        halo.material.opacity = 0.4 + (0.5 + 0.5 * Math.sin(time * 3.6)) * 0.34;
      }
    }

    // 1. Wachsende & erblühende Blumen links
    if (this._flowersBloomGroup && this._flowersBloomGroup.visible) {
      if (this._flowersGrowT < 1) {
        this._flowersGrowT = Math.min(1, this._flowersGrowT + dt * 2.1);
        const overshoot = this._flowersGrowT < 0.8
          ? lerp(0.1, 1.14, this._flowersGrowT / 0.8)
          : lerp(1.14, 1.0, (this._flowersGrowT - 0.8) / 0.2);
        this._flowersBloomGroup.scale.setScalar(overshoot);
      } else {
        this._flowersBloomGroup.scale.setScalar(1);
        this._flowersBloomGroup.rotation.z = Math.sin(time * 1.8) * 0.035;
      }
    }

    // 2. Pop-In Geschenk-Leckerli-Korb auf dem Holztisch
    if (this._treatBasketGroup && this._treatBasketGroup.visible) {
      if (this._treatPopTimer > 0) {
        this._treatPopTimer = Math.max(0, this._treatPopTimer - dt);
        const u = 1 - this._treatPopTimer / 0.55;
        const b = 1 + Math.sin(u * Math.PI) * 0.28;
        this._treatBasketGroup.scale.setScalar(b);
      } else {
        this._treatBasketGroup.scale.setScalar(1);
      }
    }

    // 3. Funkelndes Holz-Herz-Abzeichen am Gästebuch
    if (this._guestbookBadge && this._guestbookBadge.visible) {
      if (this._guestbookPopTimer > 0) {
        this._guestbookPopTimer = Math.max(0, this._guestbookPopTimer - dt);
        const u = 1 - this._guestbookPopTimer / 0.58;
        const b = 1 + Math.sin(u * Math.PI) * 0.34;
        this._guestbookBadge.scale.setScalar(b);
      } else {
        this._guestbookBadge.scale.setScalar(1 + Math.sin(time * 3.2) * 0.05);
      }
      if (this._guestbookBadgeMat) {
        this._guestbookBadgeMat.emissiveIntensity = 0.65 + Math.sin(time * 3.6) * 0.28;
      }
    }

    // Kontinuierliche feierliche Glitzer-Partikel nach Schritt 3
    if (this.step >= this.maxSteps) {
      this._doneSparkleTimer -= dt;
      if (this._doneSparkleTimer <= 0) {
        this._doneSparkleTimer = 0.7;
        this._spawnBurst(new THREE.Vector3(2.92, 1.18, -1.25), 'sparkle', 3);
      }
    }
  }

  _updateSocialPetActors(dt, time) {
    if (this._actors.length === 0) return;

    const guest = this._actors[0];
    const hostMain = this._actors[1] || null;
    const hostSide = this._actors[2] || null;

    // Sozialer Wusel-Zyklus zwischen Gast-Tier & Haupt-Gastgeber-Tier!
    this._socialTimer -= dt;
    if (this._socialHeartCooldown > 0) {
      this._socialHeartCooldown = Math.max(0, this._socialHeartCooldown - dt);
    }

    if (this._socialTimer <= 0) {
      if (this._socialPhase === 'meet') {
        this._socialPhase = 'sniff';
        this._socialTimer = 2.0;
      } else if (this._socialPhase === 'sniff') {
        this._socialPhase = 'playHop';
        this._socialTimer = 2.1;
        this._triggerActorHop(guest, 0.46, 0.58);
        if (hostMain) this._triggerActorHop(hostMain, 0.46, 0.58);
        if (guest && hostMain) {
          const mid = new THREE.Vector3((guest.x + hostMain.x) * 0.5, 0.72, (guest.z + hostMain.z) * 0.5);
          this._spawnBurst(mid, 'heart', 6);
        }
      } else if (this._socialPhase === 'playHop' || this._socialPhase === 'treat') {
        this._socialPhase = 'roam';
        this._socialTimer = 3.2;
        const angle = (time * 0.7) % (Math.PI * 2);
        guest.targetX = clamp(Math.cos(angle) * 1.45, -2.4, 2.2);
        guest.targetZ = clamp(0.95 + Math.sin(angle) * 0.55, 0.45, 1.65);
        if (hostMain) {
          hostMain.targetX = clamp(-Math.cos(angle) * 1.35, -2.2, 2.2);
          hostMain.targetZ = clamp(0.85 + Math.cos(angle) * 0.5, 0.35, 1.6);
        }
        if (hostSide) {
          hostSide.targetX = clamp(1.35 + Math.sin(angle) * 0.65, 0.75, 2.25);
          hostSide.targetZ = clamp(-0.55 + Math.cos(angle) * 0.5, -1.15, 0.2);
        }
      } else {
        this._socialPhase = 'meet';
        this._socialTimer = 3.0;
        const centerShift = Math.sin(time * 0.4) * 0.45;
        guest.targetX = -0.52 + centerShift;
        guest.targetZ = 0.92;
        if (hostMain) {
          hostMain.targetX = 0.52 + centerShift;
          hostMain.targetZ = 0.92;
        }
      }
    }

    // Bewegung, Kollisionsschutz um den runden Tisch (0, -0.18) & Animation jedes Tieres
    for (let i = 0; i < this._actors.length; i++) {
      const a = this._actors[i];
      const dx = a.targetX - a.x;
      const dz = a.targetZ - a.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.14) {
        const moveSpeed = this._socialPhase === 'treat' ? 1.85 : 1.28;
        const stepDist = Math.min(dist, moveSpeed * dt);
        let nx = a.x + (dx / dist) * stepDist;
        let nz = a.z + (dz / dist) * stepDist;

        // Sanftes Umgehen des runden Holztischs in der Mitte (x: 0, z: -0.18, r ~ 0.85)
        const tx = nx;
        const tz = nz + 0.18;
        const tDist = Math.hypot(tx, tz);
        if (tDist < 0.88 && tDist > 0.001) {
          nx = (tx / tDist) * 0.88;
          nz = -0.18 + (tz / tDist) * 0.88;
        }

        a.x = clamp(nx, -3.2, 3.2);
        a.z = clamp(nz, -1.4, 2.0);
        const desiredYaw = Math.atan2(dx, dz);
        a.yaw = lerpAngle(a.yaw, desiredYaw, 1 - Math.exp(-8.5 * dt));
        a.speed = moveSpeed;
        a.state = 'walk';
        a.tailMood = 'happy';
        a.earMood = 'forward';
        a.lookTarget.set(a.targetX, 0.5, a.targetZ);
      } else {
        a.speed = 0;
        // Blickrichtung: bei Begegnung schauen sich die Tiere liebevoll an, bei Leckerli auf den Tisch!
        if (this._socialPhase === 'treat') {
          a.lookTarget.set(0, 0.72, -0.18);
          a.state = a.jumpTimer > 0 ? 'binky' : 'standup';
          a.tailMood = 'wagFast';
          a.pupilScale = 1.3;
        } else if (i === 0 && hostMain) {
          a.lookTarget.set(hostMain.x, 0.48, hostMain.z);
          a.state = this._socialPhase === 'sniff' ? 'sniff' : (a.jumpTimer > 0 ? 'binky' : 'idle');
          a.tailMood = this._socialPhase === 'playHop' ? 'wagFast' : 'happy';
          a.pupilScale = 1.18;
        } else if (i === 1 && guest) {
          a.lookTarget.set(guest.x, 0.48, guest.z);
          a.state = this._socialPhase === 'sniff' ? 'sniff' : (a.jumpTimer > 0 ? 'binky' : 'idle');
          a.tailMood = this._socialPhase === 'playHop' ? 'wagFast' : 'happy';
          a.pupilScale = 1.18;
        } else {
          a.lookTarget.set(0, 0.52, 0.5);
          a.state = a.jumpTimer > 0 ? 'binky' : 'sit';
          a.tailMood = 'happy';
          a.pupilScale = 1.1;
        }

        const desiredYaw = Math.atan2(a.lookTarget.x - a.x, a.lookTarget.z - a.z);
        a.yaw = lerpAngle(a.yaw, desiredYaw, 1 - Math.exp(-6.5 * dt));
      }

      // Kleines extra Herzchen, wenn beide sich ganz nah beschnuppern
      if (
        i === 0 &&
        hostMain &&
        this._socialPhase === 'sniff' &&
        this._socialHeartCooldown <= 0 &&
        Math.hypot(guest.x - hostMain.x, guest.z - hostMain.z) < 1.3
      ) {
        this._socialHeartCooldown = 1.8;
        const mid = new THREE.Vector3((guest.x + hostMain.x) * 0.5, 0.68, (guest.z + hostMain.z) * 0.5);
        this._spawnBurst(mid, 'heart', 3);
      }

      // Sprung-Parabel
      let jumpY = 0;
      if (a.jumpTimer > 0) {
        a.jumpTimer = Math.max(0, a.jumpTimer - dt);
        const u = 1 - a.jumpTimer / Math.max(0.01, a.jumpDuration);
        jumpY = Math.sin(u * Math.PI) * a.jumpHeight;
        if (a.speed < 0.05) {
          a.state = 'binky';
        }
      }

      a.mesh.update(
        dt,
        time + i * 0.75,
        {
          x: a.x,
          y: 0,
          z: a.z,
          jumpY,
          yaw: a.yaw,
          state: a.state,
          speed: a.speed,
          tailMood: a.tailMood,
          earMood: a.earMood,
          pupilScale: a.pupilScale,
          accessory: a.data?.accessory ?? null
        },
        a.lookTarget
      );
    }
  }

  _updateParticles(dt) {
    for (let i = this._particles.length - 1; i >= 0; i--) {
      const p = this._particles[i];
      p.age += dt;
      const u = p.age / p.life;
      if (u >= 1) {
        this._particleGroup.remove(p.mesh);
        p.mat.dispose();
        this._particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.y += p.spin * dt;
      p.mesh.rotation.x += p.spin * 0.5 * dt;
      p.mesh.scale.setScalar(p.startScale * (1 - u * 0.42));
      p.mat.opacity = p.startOpacity * (1 - u);
    }
  }

  // --- Vollständiges, idempotentes Dispose aller 3D-Ressourcen (0 GPU-Leaks!) ---

  dispose() {
    if (this._disposed && !this.root) return;
    this._disposed = true;

    for (const p of this._particles) {
      p.mesh.parent?.remove(p.mesh);
      p.mat?.dispose();
    }
    this._particles = [];

    if (this._particleShared) {
      this._particleShared.sparkleGeo?.dispose();
      this._particleShared.heartGeo?.dispose();
      this._particleShared.dropGeo?.dispose();
      this._particleShared = null;
    }

    if (this.guestPetMesh) {
      this.guestPetMesh.dispose();
      this.guestPetMesh = null;
    }
    for (const pm of this.hostPetMeshes) {
      pm?.dispose?.();
    }
    this.hostPetMeshes = [];
    this._actors = [];

    if (this._dirLight && this._dirLight.shadow && this._dirLight.shadow.map) {
      this._dirLight.shadow.map.dispose();
      this._dirLight.shadow.map = null;
    }
    this._dirLight = null;

    if (this.root) {
      disposeObject3D(this.root);
      this.root.parent?.remove(this.root);
      this.root.clear();
      this.root = null;
    }

    if (this._mats) {
      for (const mat of Object.values(this._mats)) {
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
        }
      }
      this._mats = null;
    }

    for (const tex of this._ownedTextures) {
      if (tex && typeof tex.dispose === 'function') {
        tex.dispose();
      }
    }
    this._ownedTextures = [];

    this._fireFlames = [];
    this._buntingFlags = [];
    this._sailboat = null;
    this._lampGlowMat = null;
    this._flowersBloomGroup = null;
    this._flowersBudGroup = null;
    this._flowersHalo = null;
    this._treatBasketGroup = null;
    this._treatHalo = null;
    this._guestbookBadge = null;
    this._guestbookBadgeMat = null;
    this._guestbookHalo = null;
    this._particleGroup = null;
  }
}
