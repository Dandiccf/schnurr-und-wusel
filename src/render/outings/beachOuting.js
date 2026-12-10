import * as THREE from '../../../vendor/three.module.min.js';
import { PetMesh } from '../petMesh.js?v=34';
import {
  createFeltTexture,
  createFeltBumpMap,
  createWoodFloorTexture,
  createSoftShadowTexture
} from '../textures.js?v=34';
import {
  tagTree,
  setShadows,
  disposeObject3D
} from '../house/houseHelpers.js?v=34';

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

// --- Prozedurale Strand-Texturen (goldener Filz-Sand, türkises Meer, gestreifter Stoff) ---

function createBeachSandTexture(isEvening = false) {
  const pair = safeCreateCanvas(512, 512);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  const grad = ctx.createRadialGradient(210, 310, 30, 240, 260, 360);
  if (isEvening) {
    grad.addColorStop(0, '#d8b482');
    grad.addColorStop(0.55, '#c29868');
    grad.addColorStop(1, '#9d754c');
  } else {
    grad.addColorStop(0, '#fbe2a8');
    grad.addColorStop(0.55, '#f2cf88');
    grad.addColorStop(1, '#dfb56d');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Deterministische weiche Dünen-Wellen & Sonnen-Tupfer
  let seed = 8291;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 36; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const r = 28 + rand() * 68;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    const warm = i % 2 === 0;
    if (isEvening) {
      g.addColorStop(0, warm ? 'rgba(244, 198, 138, 0.22)' : 'rgba(130, 92, 56, 0.2)');
      g.addColorStop(1, 'rgba(190, 148, 98, 0)');
    } else {
      g.addColorStop(0, warm ? 'rgba(255, 245, 210, 0.34)' : 'rgba(214, 166, 94, 0.22)');
      g.addColorStop(1, 'rgba(242, 207, 136, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Feine goldene Filz-Sandkörner & Muschel-Splitter
  for (let i = 0; i < 720; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 2 + rand() * 4.5;
    const ang = rand() * Math.PI * 2;
    ctx.strokeStyle = i % 3 === 0
      ? (isEvening ? 'rgba(255, 232, 196, 0.18)' : 'rgba(255, 252, 234, 0.32)')
      : (isEvening ? 'rgba(116, 82, 48, 0.18)' : 'rgba(186, 138, 72, 0.18)');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  return makeCanvasTex(canvas, { repeat: false });
}

function createOceanWaterTexture(isEvening = false) {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  if (isEvening) {
    grad.addColorStop(0, '#2a6f8f');
    grad.addColorStop(0.5, '#3d8fa8');
    grad.addColorStop(1, '#265d7c');
  } else {
    grad.addColorStop(0, '#3bc5d4');
    grad.addColorStop(0.5, '#64e0e6');
    grad.addColorStop(1, '#31b6cb');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Sanfte helle Wasser-Kräuselwellen
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const x = (i * 37) % 240;
    const y = 12 + ((i * 53) % 232);
    ctx.strokeStyle = i % 3 === 0
      ? 'rgba(255, 255, 255, 0.5)'
      : 'rgba(220, 254, 255, 0.28)';
    ctx.lineWidth = i % 3 === 0 ? 3.8 : 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 24, y - 9, x + 48, y + 2);
    ctx.stroke();
  }

  return makeCanvasTex(canvas, { repeatX: 3, repeatY: 3, repeat: true });
}

function createStripedFabricTexture(colorA = '#f26d61', colorB = '#fff6e8', stripes = 8) {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  const w = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * w, 0, w + 1, 256);
  }

  // Feine Webstoff-Textur
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let y = 0; y < 256; y += 6) {
    ctx.fillRect(0, y, 256, 2);
  }
  return makeCanvasTex(canvas, { repeat: false });
}

function createSignCanvasTexture(line1, line2, bgHex = '#fff5e0', borderHex = '#e6925c') {
  const pair = safeCreateCanvas(256, 128);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.fillStyle = '#5a3622';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(line1, 128, 56);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#c85b48';
  ctx.fillText(line2, 128, 92);

  return makeCanvasTex(canvas, { repeat: false });
}

// --- Schritt-Metadaten & Wegpunkte für den 3-Schritte-Strand-Loop ---

const STEP_META = [
  {
    stepTitle: 'Sandburg bauen',
    stepHint: 'Klick auf den goldenen Sandhügel in der Mitte, um eine 3-Türme-Sandburg mit bunten Fähnchen zu bauen!',
    stepCta: '🏰 Sandburg bauen'
  },
  {
    stepTitle: 'Muscheln sammeln',
    stepHint: 'Klick auf die glitzernden Perlmutt-Muscheln am Wellen-Ufer, um sie für die Muschel-Box zu sammeln!',
    stepCta: '🐚 Muscheln sammeln'
  },
  {
    stepTitle: 'Strand-Eis am Steg',
    stepHint: 'Klick auf Eis-Bellas rosa Eis-Wagen auf dem Holzsteg für ein leckeres Strand-Eis!',
    stepCta: '🍨 Strand-Eis am Steg'
  },
  {
    stepTitle: '✓ Fertig (3/3)',
    stepHint: 'Sonnig & wundervoll! Eure glitzernde Muschel-Box ist gepackt und bereit für zuhause!',
    stepCta: '🎉 Muschel-Box mitnehmen & heim!'
  }
];

const WAYPOINTS = {
  beachStart: { x: -1.65, z: 1.72, lookAt: [-0.35, 0.45, 0.25] },
  towelSpot: { x: -2.25, z: 1.35, lookAt: [-3.1, 0.55, 0.55] },
  castleSpot: { x: -0.95, z: 1.12, lookAt: [-0.35, 0.55, 0.25] },
  crabSpot: { x: -1.08, z: 1.38, lookAt: [-1.72, 0.22, 1.02] },
  shellSpot: { x: 0.72, z: 1.48, lookAt: [1.32, 0.16, 1.12] },
  pierRamp: { x: 0.72, z: 0.18, lookAt: [2.2, 0.65, -0.35] },
  pierMid: { x: 1.88, z: 0.12, lookAt: [2.95, 0.85, -0.75] },
  seagullSpot: { x: 1.88, z: 0.34, lookAt: [1.72, 0.92, 0.72] },
  iceCreamSpot: { x: 2.38, z: -0.18, lookAt: [3.15, 0.92, -0.82] }
};

// --- Haupt-Klasse: 3D-Strand-Ausflugsbühne „🏖️ Sonnen-Strand & Eis-Steg“ ---

export class BeachOutingScene {
  constructor({ onStateChange = null, onSound = null } = {}) {
    this.onStateChange = typeof onStateChange === 'function' ? onStateChange : null;
    this.onSound = typeof onSound === 'function' ? onSound : null;

    this.root = null;
    this.petMesh = null;
    this.petData = null;
    this.petName = 'Dein Tier';
    this.isEvening = false;

    // Eigene Ressourcen zum verlustfreien Dispose
    this._ownedTextures = [];
    this._dirLight = null;
    this._disposed = false;

    // Fortschritt & Überraschungs-Status
    this.step = 0;
    this.maxSteps = 3;
    this.mischiefState = null; // null | 'crab' | 'seagull'
    this.mischiefResolvedCount = 0;
    this.bonusCoins = 0;

    // Überraschungs-Scheduling
    this._elapsed = 0;
    this._crabQueued = false;
    this._crabTriggered = false;
    this._crabTriggerDelay = -1;
    this._crabFallbackTime = 5.4;
    this._seagullQueued = false;
    this._seagullTriggered = false;
    this._seagullTriggerDelay = -1;

    // 3D-Animations-Referenzen
    this._oceanTex = null;
    this._oceanMat = null;
    this._foamWaves = [];
    this._waterGlints = [];
    this._palms = [];
    this._sunbeams = [];
    this._lanternMats = [];
    this._bella = null;
    this._bellaWaveTimer = 0;

    // 2 niedliche 3D-Strand-Tiere
    this._crab = null;
    this._crabHopTimer = 0;
    this._seagull = null;
    this._seagullFlapTimer = 0;

    // 3-Schritte-Props & Halos
    this._castleTowersGroup = null;
    this._castleFlags = [];
    this._castlePopTimer = 0;
    this._castleHalo = null;
    this._pearlShellsGroup = null;
    this._pearlShellItems = [];
    this._shellsPopTimer = 0;
    this._shellsHalo = null;
    this._iceCreamHalo = null;
    this._rewardIceCreamGroup = null;
    this._rewardPopTimer = 0;
    this._shellBoxGroup = null;

    // Leichtgewichtiges Partikel-System
    this._particleGroup = null;
    this._particles = [];
    this._particleShared = null;
    this._doneSparkleTimer = 0;

    // Begleit-Tier-KI
    this._petAI = {
      x: -1.65,
      z: 1.72,
      yaw: 0.6,
      targetKey: 'castleSpot',
      wayQueue: [],
      waitTimer: 0.8,
      speed: 0,
      jumpTimer: 0,
      jumpDuration: 0.58,
      jumpHeight: 0.44,
      state: 'idle',
      tailMood: 'happy',
      earMood: 'forward',
      pupilScale: 1.08,
      lookTarget: new THREE.Vector3(-0.35, 0.5, 0.25)
    };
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
      pos: [0, 5.2, 8.2],
      target: [0, 0.95, -0.4],
      fov: 42
    };
  }

  getState() {
    const clampedStep = clamp(this.step, 0, this.maxSteps);
    const meta = STEP_META[clampedStep] || STEP_META[0];
    const done = clampedStep >= this.maxSteps;

    let mischief = null;
    if (this.mischiefState === 'crab') {
      mischief = {
        kind: 'crab',
        petName: this.petName,
        text: 'Huch! Eine kleine rote Krabbe!! 🦀',
        actionLabel: '🦀 Winken & lachen! (+6 🪙)'
      };
    } else if (this.mischiefState === 'seagull') {
      mischief = {
        kind: 'seagull',
        petName: this.petName,
        text: 'Krah! Die Möwe will mein Eis!! 🍨',
        actionLabel: '🍨 Keks teilen! (+6 🪙)'
      };
    }

    return {
      step: clampedStep,
      maxSteps: this.maxSteps,
      done,
      locationTitle: '🏖️ Sonnen-Strand & Eis-Steg',
      stepTitle: meta.stepTitle,
      stepHint: meta.stepHint,
      stepCta: meta.stepCta,
      mischief,
      mischiefResolvedCount: this.mischiefResolvedCount,
      bonusCoins: this.bonusCoins,
      stars: clampedStep,
      isEvening: this.isEvening
    };
  }

  init(petData = null, opts = {}) {
    if (this.root) {
      this.dispose();
    }
    this._disposed = false;

    const hour = opts && Number.isFinite(opts.hour) ? opts.hour : 14;
    this.isEvening = hour >= 18 || hour < 6;

    this.petData = petData && typeof petData === 'object'
      ? { ...petData }
      : {
          id: 'beach-pet',
          name: 'Mimi',
          species: 'cat',
          coat: '#e88b3c',
          secondary: '#fff0d8',
          stripe: '#a84d1e'
        };
    this.petName = this.petData.name || 'Dein Tier';

    // Zustände zurücksetzen
    this.step = 0;
    this.mischiefState = null;
    this.mischiefResolvedCount = 0;
    this.bonusCoins = 0;
    this._elapsed = 0;
    this._crabQueued = false;
    this._crabTriggered = false;
    this._crabTriggerDelay = -1;
    this._crabFallbackTime = 5.4;
    this._seagullQueued = false;
    this._seagullTriggered = false;
    this._seagullTriggerDelay = -1;

    this._foamWaves = [];
    this._waterGlints = [];
    this._palms = [];
    this._sunbeams = [];
    this._lanternMats = [];
    this._castleFlags = [];
    this._pearlShellItems = [];
    this._particles = [];
    this._bellaWaveTimer = 0;
    this._crabHopTimer = 0;
    this._seagullFlapTimer = 0;
    this._castlePopTimer = 0;
    this._shellsPopTimer = 0;
    this._rewardPopTimer = 0;
    this._doneSparkleTimer = 0;

    this.root = new THREE.Group();
    this.root.name = 'BeachOutingScene';

    // Warme Stop-Motion-Filz- & Holzspielzeug-Materialien
    this._mats = this._createSharedMaterials();

    // 1. Beleuchtung (strikt max. 3 Lichter, 0 PointLights!)
    this._buildLights();

    // 2. 3D-Holzspielzeug-Strand-Diorama (10.5 × 7.6 m) + animiertes türkises Meer
    this._buildBeachAndOcean();

    // 3. Hölzerner Eis-Steg rechts über dem Wasser + Eis-Wagen + Eis-Bella (Peg-Doll)
    this._buildWoodenPier();
    this._buildIceCreamCart();
    this._buildEisBella();

    // 4. Bunter Sonnenschirm, Strandtuch, 2 niedliche Holz-Palmen, Deko-Muscheln & Seesterne
    this._buildUmbrellaAndTowel();
    this._buildPalmTrees();
    this._buildDecorShellsAndStarfish();

    // 5. Wachsende 3D-Sandburg in der Mitte + Perlmutt-Muscheln am Ufer
    this._buildSandcastle();
    this._buildCollectiblePearlShells();

    // 6. 2 niedliche 3D-Strand-Tiere: kleine rote Holz-Krabbe & freche weiße Holz-Möwe
    this._buildRedCrab();
    this._buildSeagull();

    // 7. Warme Sonnenstrahlen & Partikel-System
    this._buildSunbeams();
    this._buildParticleSystem();

    // 8. Echtes 3D-Begleit-Tier (PetMesh)
    this._buildCompanionPet();

    this._syncStageVisuals(false);
    this._emitStateChange({ event: 'init', isEvening: this.isEvening });
    return this.root;
  }

  _createSharedMaterials() {
    const feltBump = createFeltBumpMap();
    const woodTex = createWoodFloorTexture();
    const sandTex = this._trackTex(createBeachSandTexture(this.isEvening));
    const oceanTex = this._trackTex(createOceanWaterTexture(this.isEvening));
    const umbrellaTex = this._trackTex(createStripedFabricTexture('#f06b5c', '#fff6e6', 10));
    const awningTex = this._trackTex(createStripedFabricTexture('#f48fb1', '#fffaf4', 10));
    const towelTex = this._trackTex(createStripedFabricTexture('#5ac6d6', '#ffdf85', 8));
    this._oceanTex = oceanTex;

    const ev = this.isEvening;

    const oceanMat = new THREE.MeshStandardMaterial({
      map: oceanTex,
      color: ev ? '#4ea3bd' : '#7ae8ef',
      emissive: new THREE.Color(ev ? '#14415e' : '#126478'),
      emissiveIntensity: ev ? 0.36 : 0.14,
      roughness: 0.2,
      metalness: 0.08,
      transparent: true,
      opacity: 0.9
    });
    this._oceanMat = oceanMat;

    return {
      sand: new THREE.MeshStandardMaterial({
        map: sandTex,
        color: sandTex ? '#ffffff' : (ev ? '#c69d6d' : '#f4d38d'),
        bumpMap: feltBump,
        bumpScale: 0.026,
        roughness: 0.94,
        metalness: 0.0
      }),
      sandWet: new THREE.MeshStandardMaterial({
        color: ev ? '#9e774c' : '#d8ad66',
        bumpMap: feltBump,
        bumpScale: 0.018,
        roughness: 0.72
      }),
      sandCastle: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture(ev ? '#cfa674' : '#f2c97d', ev ? '#ad8252' : '#d4a153', false),
        bumpMap: feltBump,
        bumpScale: 0.032,
        roughness: 0.92,
        sheen: 0.35,
        sheenColor: new THREE.Color('#fff2cc')
      }),
      ocean: oceanMat,
      oceanBed: new THREE.MeshStandardMaterial({
        color: ev ? '#1f4e68' : '#2aa6ba',
        roughness: 0.9
      }),
      foam: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: new THREE.Color('#d4f8ff'),
        emissiveIntensity: 0.18,
        roughness: 0.75,
        transparent: true,
        opacity: 0.86
      }),
      woodLight: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#e8c494',
        roughness: 0.76,
        metalness: 0.02
      }),
      woodWarm: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#c78f56',
        roughness: 0.78,
        metalness: 0.02
      }),
      woodDark: new THREE.MeshStandardMaterial({
        color: '#6b4528',
        roughness: 0.84
      }),
      driftwood: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#cbb295',
        roughness: 0.82
      }),
      palmTrunk: new THREE.MeshStandardMaterial({
        color: '#a36e42',
        bumpMap: feltBump,
        bumpScale: 0.03,
        roughness: 0.88
      }),
      palmLeaf: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture(ev ? '#4d8a4b' : '#6ec25c', ev ? '#366838' : '#4a9842', false),
        bumpMap: feltBump,
        bumpScale: 0.026,
        roughness: 0.88,
        sheen: 0.42,
        sheenColor: new THREE.Color('#ccf09a')
      }),
      palmLeafBright: new THREE.MeshStandardMaterial({
        map: createFeltTexture(ev ? '#619c56' : '#8cd86c', ev ? '#45783f' : '#63ab49', false),
        bumpMap: feltBump,
        bumpScale: 0.024,
        roughness: 0.88
      }),
      umbrella: new THREE.MeshPhysicalMaterial({
        map: umbrellaTex,
        color: umbrellaTex ? '#ffffff' : '#f06b5c',
        bumpMap: feltBump,
        bumpScale: 0.022,
        roughness: 0.86,
        sheen: 0.45,
        sheenColor: new THREE.Color('#fff4e8'),
        side: THREE.DoubleSide
      }),
      towel: new THREE.MeshPhysicalMaterial({
        map: towelTex,
        color: towelTex ? '#ffffff' : '#5ac6d6',
        bumpMap: feltBump,
        bumpScale: 0.032,
        roughness: 0.92,
        sheen: 0.5,
        sheenColor: new THREE.Color('#ffffff')
      }),
      cartWhite: new THREE.MeshStandardMaterial({
        color: '#fff9f2',
        roughness: 0.62
      }),
      cartPink: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#f593b3', '#e06c92', false),
        bumpMap: feltBump,
        bumpScale: 0.018,
        roughness: 0.72,
        sheen: 0.4,
        sheenColor: new THREE.Color('#ffe0ec')
      }),
      cartAwning: new THREE.MeshPhysicalMaterial({
        map: awningTex,
        color: awningTex ? '#ffffff' : '#f48fb1',
        bumpMap: feltBump,
        bumpScale: 0.02,
        roughness: 0.82,
        side: THREE.DoubleSide
      }),
      coralRed: new THREE.MeshStandardMaterial({
        color: '#e84c3d',
        roughness: 0.44,
        metalness: 0.05
      }),
      starfishPink: new THREE.MeshPhysicalMaterial({
        color: '#f27d9b',
        bumpMap: feltBump,
        bumpScale: 0.024,
        roughness: 0.78,
        sheen: 0.35,
        sheenColor: new THREE.Color('#ffd4e0')
      }),
      pearlShell: new THREE.MeshStandardMaterial({
        color: '#fff0f5',
        emissive: new THREE.Color('#ffb8d2'),
        emissiveIntensity: 0.25,
        roughness: 0.26,
        metalness: 0.18
      }),
      gold: new THREE.MeshStandardMaterial({
        color: '#f2c14e',
        emissive: new THREE.Color('#b06c14'),
        emissiveIntensity: 0.2,
        roughness: 0.3,
        metalness: 0.45
      }),
      cream: new THREE.MeshStandardMaterial({
        color: '#fff6e4',
        roughness: 0.78
      }),
      shadowDisc: new THREE.MeshBasicMaterial({
        map: createSoftShadowTexture(),
        transparent: true,
        opacity: 0.42,
        depthWrite: false
      })
    };
  }

  _buildLights() {
    // Strikt max. 3 Lichter in this.root, 0 PointLights!
    const ev = this.isEvening;
    const ambient = new THREE.AmbientLight(ev ? '#c6a5d4' : '#fff4dc', ev ? 0.56 : 0.66);
    const hemi = new THREE.HemisphereLight(
      ev ? '#ffbe98' : '#cceeff',
      ev ? '#7a5e4b' : '#e6c286',
      ev ? 0.66 : 0.78
    );

    const dir = new THREE.DirectionalLight(ev ? '#ffbe82' : '#fff3d1', ev ? 1.18 : 1.56);
    dir.position.set(ev ? -5.2 : 4.8, 8.4, 5.2);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 1.0;
    dir.shadow.camera.far = 22.0;
    dir.shadow.camera.left = -6.4;
    dir.shadow.camera.right = 6.4;
    dir.shadow.camera.top = 5.4;
    dir.shadow.camera.bottom = -5.0;
    dir.shadow.bias = -0.0005;
    dir.shadow.normalBias = 0.028;

    dir.target.position.set(0, 0.35, -0.3);
    this._dirLight = dir;

    this.root.add(ambient, hemi, dir, dir.target);
  }

  // --- Höhenfunktion für glatten Übergang vom Sand über die Rampe auf den Holz-Eis-Steg ---

  _getGroundY(x, z) {
    // Eis-Steg-Deck: x ∈ [1.18, 4.45], z ∈ [-1.62, 0.84], Höhe 0.34
    if (x >= 1.18 && x <= 4.48 && z >= -1.64 && z <= 0.86) {
      return 0.34;
    }
    // Kurze hölzerne Steg-Rampe: x ∈ [0.62, 1.18], z ∈ [-0.42, 0.64]
    if (x >= 0.62 && x < 1.18 && z >= -0.45 && z <= 0.66) {
      const u = (x - 0.62) / (1.18 - 0.62);
      return clamp(u, 0, 1) * 0.34;
    }
    return 0;
  }

  _buildBeachAndOcean() {
    const terrain = new THREE.Group();
    terrain.name = 'BeachDioramaBase';

    // 1. Warmer Holzspielzeug-Sockel (10.9 × 8.0 m)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(10.9, 0.28, 8.0),
      this._mats.woodWarm
    );
    plinth.position.set(0, -0.22, 0);
    terrain.add(plinth);

    const plinthLip = new THREE.Mesh(
      new THREE.BoxGeometry(11.06, 0.07, 8.16),
      this._mats.woodDark
    );
    plinthLip.position.set(0, -0.36, 0);
    terrain.add(plinthLip);

    // 2. Tiefes türkises Meeresbett (volle 10.5 × 7.6 m Basis unter dem Wasser)
    const oceanBed = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.06, 7.6),
      this._mats.oceanBed
    );
    oceanBed.position.set(0, -0.09, 0);
    terrain.add(oceanBed);

    // 3. Animierte türkise Meeresfläche (hinten & rechts sichtbar!)
    const oceanSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(10.48, 7.56, 1, 1),
      this._mats.ocean
    );
    oceanSurface.rotation.x = -Math.PI / 2;
    oceanSurface.position.set(0, -0.025, 0);
    oceanSurface.receiveShadow = true;
    tagTree(oceanSurface, { beachInteract: 'ocean' });
    terrain.add(oceanSurface);

    // 4. Organisch geschwungener goldener Filz-Sandstrand (vorne & links-mittig)
    // ShapeGeometry liegt in XY -> rotation.x = -PI/2 bildet (x, y) auf (x, -y) ab!
    const beachShape = new THREE.Shape();
    beachShape.moveTo(-5.25, -3.8); // -> z = +3.8 (vorne links)
    beachShape.lineTo(2.35, -3.8);  // -> z = +3.8 (vorne rechts-mitte)
    beachShape.bezierCurveTo(1.95, -2.2, 1.62, -1.05, 1.05, 0.05);
    beachShape.bezierCurveTo(0.42, 1.25, -0.85, 2.2, -2.65, 2.65);
    beachShape.bezierCurveTo(-3.8, 2.92, -4.65, 3.05, -5.25, 3.1); // -> z = -3.1 (hinten links)
    beachShape.closePath();

    const sandGeo = new THREE.ExtrudeGeometry(beachShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.08,
      bevelSegments: 3,
      curveSegments: 18
    });
    sandGeo.rotateX(-Math.PI / 2);

    // Normierte UVs für die Sand-Filz-Textur
    const posAttr = sandGeo.attributes.position;
    const uvAttr = sandGeo.attributes.uv;
    for (let i = 0; i < posAttr.count; i++) {
      const px = posAttr.getX(i);
      const pz = posAttr.getZ(i);
      uvAttr.setXY(i, (px + 5.25) / 10.5, (pz + 3.8) / 7.6);
    }
    uvAttr.needsUpdate = true;

    const sandMesh = new THREE.Mesh(sandGeo, this._mats.sand);
    sandMesh.position.y = -0.09;
    sandMesh.receiveShadow = true;
    terrain.add(sandMesh);

    // Feuchter dunklerer Ufer-Sandstreifen entlang der Wellenkante
    const wetGeo = new THREE.ExtrudeGeometry(beachShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.24,
      bevelSegments: 2,
      curveSegments: 16
    });
    wetGeo.rotateX(-Math.PI / 2);
    const wetSand = new THREE.Mesh(wetGeo, this._mats.sandWet);
    wetSand.position.set(0.14, -0.075, -0.08);
    wetSand.receiveShadow = true;
    terrain.add(wetSand);

    // Weiche goldene Sand-Dünen an den Rändern für Puppenhaus-Tiefe
    const duneGeo = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const duneSpecs = [
      { pos: [-4.15, -0.02, -2.45], scale: [1.55, 0.34, 1.15] },
      { pos: [-2.0, -0.02, -2.55], scale: [1.35, 0.26, 0.92] },
      { pos: [-4.35, -0.02, 2.35], scale: [1.3, 0.24, 1.05] }
    ];
    for (const d of duneSpecs) {
      const dune = new THREE.Mesh(duneGeo, this._mats.sand);
      dune.position.set(d.pos[0], d.pos[1], d.pos[2]);
      dune.scale.set(d.scale[0], d.scale[1], d.scale[2]);
      dune.receiveShadow = true;
      terrain.add(dune);
    }

    // 5. Animierte weiße Schaum-Wellen am Ufer (3 geschwungene Schaum-Bänder!)
    const foamCurvePts = [
      new THREE.Vector3(-4.6, 0.008, -3.12),
      new THREE.Vector3(-2.3, 0.008, -2.72),
      new THREE.Vector3(-0.35, 0.008, -1.82),
      new THREE.Vector3(0.88, 0.008, -0.42),
      new THREE.Vector3(1.55, 0.008, 1.18),
      new THREE.Vector3(2.22, 0.008, 2.95)
    ];
    const foamCurve = new THREE.CatmullRomCurve3(foamCurvePts);
    for (let w = 0; w < 3; w++) {
      const foamMat = this._mats.foam.clone();
      foamMat.opacity = 0.78 - w * 0.16;
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(foamCurve, 28, 0.085 - w * 0.015, 7, false),
        foamMat
      );
      tube.scale.set(1, 0.25, 1);
      tube.position.set(w * 0.34, 0.004 - w * 0.002, -w * 0.26);
      tube.userData = {
        baseX: tube.position.x,
        baseZ: tube.position.z,
        phase: w * 1.45,
        baseOpacity: foamMat.opacity
      };
      this._foamWaves.push(tube);
      terrain.add(tube);
    }

    // 6. Glitzernde Sonnen-Reflexe auf dem türkisen Meer
    const glintGeo = new THREE.CircleGeometry(0.11, 8);
    glintGeo.rotateX(-Math.PI / 2);
    const glintCoords = [
      [1.2, -2.65], [2.45, -2.95], [3.85, -2.45], [0.55, -2.95],
      [3.95, 1.85], [3.1, 2.55], [4.5, 0.25], [2.4, -2.15], [4.35, -1.35]
    ];
    for (let i = 0; i < glintCoords.length; i++) {
      const [gx, gz] = glintCoords[i];
      const mat = new THREE.MeshBasicMaterial({
        color: this.isEvening ? '#ffe2b3' : '#ffffff',
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      });
      const glint = new THREE.Mesh(glintGeo, mat);
      glint.position.set(gx, -0.015, gz);
      glint.scale.set(1.8, 1, 0.65);
      glint.userData.phase = i * 0.92;
      this._waterGlints.push(glint);
      terrain.add(glint);
    }

    // 7. Kleine Sand-Fels-Ecke im Hintergrund rechts mit rosa Seestern
    const rockMat = new THREE.MeshStandardMaterial({ color: '#b5aa9c', roughness: 0.86 });
    const rockA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 1), rockMat);
    rockA.scale.set(1.25, 0.65, 0.95);
    rockA.position.set(4.15, 0.06, -2.75);
    const rockB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), rockMat);
    rockB.scale.set(1.1, 0.58, 1.0);
    rockB.position.set(3.58, 0.02, -2.92);
    setShadows(rockA, true, true);
    setShadows(rockB, true, true);
    terrain.add(rockA, rockB);

    this.root.add(terrain);
  }

  _buildWoodenPier() {
    const pier = new THREE.Group();
    pier.name = 'IceCreamPier';

    const deckY = 0.34;

    // 1. Stabile Holzpfähle im türkisen Wasser mit Seil-Wicklung
    const pilingGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.95, 10);
    const ropeMat = new THREE.MeshStandardMaterial({ color: '#d9bc8c', roughness: 0.9 });
    const ropeGeo = new THREE.TorusGeometry(0.125, 0.024, 6, 12);

    const pilingPositions = [
      [1.32, -1.52], [2.75, -1.52], [4.25, -1.52],
      [1.32, 0.72], [2.75, 0.72], [4.25, 0.72]
    ];
    for (let i = 0; i < pilingPositions.length; i++) {
      const [px, pz] = pilingPositions[i];
      const tall = i === 0 || i === 2 || i === 3 || i === 5;
      const h = tall ? 1.15 : 0.68;
      const post = new THREE.Mesh(
        tall ? new THREE.CylinderGeometry(0.11, 0.125, h, 10) : pilingGeo,
        this._mats.woodWarm
      );
      post.position.set(px, tall ? 0.34 : 0.06, pz);
      pier.add(post);

      if (tall) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), this._mats.woodLight);
        cap.scale.set(1, 0.48, 1);
        cap.position.set(px, 0.92, pz);
        pier.add(cap);

        const rope = new THREE.Mesh(ropeGeo, ropeMat);
        rope.rotation.x = Math.PI / 2;
        rope.position.set(px, 0.68, pz);
        pier.add(rope);
      }
    }

    // 2. Längsträger unter den Bohlen
    for (const tz of [-1.25, -0.4, 0.45]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.1, 0.14), this._mats.woodDark);
      beam.position.set(2.8, deckY - 0.09, tz);
      pier.add(beam);
    }

    // 3. Handgemachte Holz-Bohlen des Eis-Stegs (leicht variierende warme Holztöne)
    const plankCount = 13;
    const plankGeo = new THREE.BoxGeometry(0.22, 0.065, 2.46);
    for (let i = 0; i < plankCount; i++) {
      const px = 1.28 + i * 0.252;
      const mat = i % 3 === 0 ? this._mats.driftwood : (i % 2 === 0 ? this._mats.woodLight : this._mats.woodWarm);
      const plank = new THREE.Mesh(plankGeo, mat);
      plank.position.set(px, deckY - 0.032, -0.4);
      plank.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.008;
      plank.receiveShadow = true;
      pier.add(plank);
    }

    // 4. Kurze Holz-Rampe vom Sandstrand hinauf auf den Steg (x: 0.62 -> 1.18, z: 0.12)
    const rampGroup = new THREE.Group();
    rampGroup.position.set(0.9, 0.17, 0.12);
    rampGroup.rotation.z = Math.atan2(0.34, 0.56);
    for (let r = 0; r < 4; r++) {
      const rp = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.055, 0.98),
        r % 2 === 0 ? this._mats.woodLight : this._mats.driftwood
      );
      rp.position.set(-0.26 + r * 0.175, 0, 0);
      rp.receiveShadow = true;
      rampGroup.add(rp);
    }
    pier.add(rampGroup);

    // 5. Dekoratives Steg-Seil hinten & kleine warm leuchtende Lampion-Kugeln (0 PointLights!)
    const ropePts = [
      new THREE.Vector3(1.32, 0.72, -1.52),
      new THREE.Vector3(2.75, 0.62, -1.52),
      new THREE.Vector3(4.25, 0.72, -1.52)
    ];
    const backRope = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePts), 16, 0.022, 6, false),
      ropeMat
    );
    pier.add(backRope);

    const bulbGeo = new THREE.SphereGeometry(0.068, 10, 8);
    const bulbColors = ['#fff2a6', '#ffd1dc', '#b8f4e8', '#ffe3a8'];
    for (let b = 0; b < 4; b++) {
      const t = (b + 0.5) / 4;
      const bx = lerp(1.38, 4.18, t);
      const by = 0.65 - Math.sin(t * Math.PI) * 0.06;
      const mat = new THREE.MeshStandardMaterial({
        color: bulbColors[b],
        emissive: new THREE.Color(bulbColors[b]),
        emissiveIntensity: this.isEvening ? 1.35 : 0.45,
        roughness: 0.3
      });
      this._lanternMats.push(mat);
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(bx, by, -1.52);
      pier.add(bulb);
    }

    // 6. Rot-weißer Rettungsring an der Steg-Front
    const ringGroup = new THREE.Group();
    ringGroup.position.set(3.45, 0.25, 0.85);
    ringGroup.rotation.x = 0.18;
    const ringBase = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.062, 10, 18), this._mats.cream);
    ringGroup.add(ringBase);
    for (let s = 0; s < 4; s++) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.066, 8, 6, Math.PI * 0.22),
        this._mats.coralRed
      );
      band.rotation.z = s * (Math.PI / 2) - 0.28;
      ringGroup.add(band);
    }
    pier.add(ringGroup);

    setShadows(pier, true, true);
    tagTree(pier, { beachInteract: 'pier' });
    this.root.add(pier);
  }

  _buildIceCreamCart() {
    const cart = new THREE.Group();
    cart.name = 'IceCreamCart';
    cart.position.set(2.86, 0.34, -0.78);
    cart.rotation.y = -0.34;

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.15), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    cart.add(shadow);

    // 1. Weiß-rosa Holz-Wagen-Korpus
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.62, 0.68), this._mats.cartWhite);
    body.position.set(0, 0.46, 0);
    cart.add(body);

    const pinkPanel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.26, 0.71), this._mats.cartPink);
    pinkPanel.position.set(0, 0.34, 0);
    cart.add(pinkPanel);

    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.075, 0.78), this._mats.woodLight);
    counterTop.position.set(0, 0.8, 0);
    cart.add(counterTop);

    // Kleines Holzschild vorn am Wagen: „🍨 EIS“
    const signTex = this._trackTex(createSignCanvasTexture('EIS-STEG', '★ BELLA ★', '#fff5f8', '#f282a8'));
    const signBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.34),
      new THREE.MeshStandardMaterial({
        map: signTex,
        color: signTex ? '#ffffff' : '#fff5f8',
        roughness: 0.72
      })
    );
    signBoard.position.set(0, 0.56, 0.362);
    cart.add(signBoard);

    // 2. Zwei charmante Holz-Speichenräder + Stützfüßchen
    const wheelGeo = new THREE.TorusGeometry(0.2, 0.036, 8, 16);
    const hubGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.06, 10);
    const spokeGeo = new THREE.BoxGeometry(0.025, 0.36, 0.02);
    for (const side of [-1, 1]) {
      const wheel = new THREE.Group();
      wheel.position.set(side * 0.42, 0.21, 0.35);
      const rim = new THREE.Mesh(wheelGeo, this._mats.cartPink);
      const hub = new THREE.Mesh(hubGeo, this._mats.gold);
      hub.rotation.x = Math.PI / 2;
      wheel.add(rim, hub);
      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(spokeGeo, this._mats.woodLight);
        spoke.rotation.z = (sp * Math.PI) / 4;
        wheel.add(spoke);
      }
      cart.add(wheel);

      const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.2, 8), this._mats.woodWarm);
      backLeg.position.set(side * 0.44, 0.1, -0.24);
      cart.add(backLeg);
    }

    // 3. Bunte Eis-Sorten-Auslage oben auf dem Wagen (4 leckere Eis-Kugeln in Wannen!)
    const scoopColors = ['#fff6cc', '#ff8fb1', '#9be29b', '#ffbe66'];
    const scoopGeo = new THREE.SphereGeometry(0.088, 12, 10);
    for (let i = 0; i < scoopColors.length; i++) {
      const mat = new THREE.MeshStandardMaterial({ color: scoopColors[i], roughness: 0.55 });
      const scoop = new THREE.Mesh(scoopGeo, mat);
      scoop.scale.set(1, 0.8, 1);
      scoop.position.set(-0.36 + i * 0.22, 0.87, 0.14);
      cart.add(scoop);
    }

    // Waffel-Hörnchen-Ständer links
    const coneMat = new THREE.MeshStandardMaterial({ color: '#dfa45b', roughness: 0.78 });
    for (let c = 0; c < 3; c++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.15, 8), coneMat);
      cone.rotation.x = Math.PI;
      cone.position.set(-0.5, 0.91, -0.14 + c * 0.11);
      cart.add(cone);
    }

    // 4. Rosa-weiß gestreiftes Dach (Sonnen-Markise auf 4 Holzstangen)
    const poleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.96, 8);
    for (const sx of [-0.56, 0.56]) {
      for (const sz of [-0.32, 0.32]) {
        const pole = new THREE.Mesh(poleGeo, this._mats.woodLight);
        pole.position.set(sx, 1.28, sz);
        cart.add(pole);
      }
    }
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.88, 0.34, 4), this._mats.cartAwning);
    canopy.rotation.y = Math.PI / 4;
    canopy.scale.set(1.24, 1, 0.88);
    canopy.position.set(0, 1.86, 0);
    cart.add(canopy);

    // Dekorative Eis-Kugel oben auf der Markisen-Spitze!
    const roofCone = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 10), coneMat);
    roofCone.rotation.x = Math.PI;
    roofCone.position.set(0, 2.08, 0);
    const roofScoop = new THREE.Mesh(
      new THREE.SphereGeometry(0.092, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#ff8fb1', roughness: 0.5 })
    );
    roofScoop.position.set(0, 2.2, 0);
    cart.add(roofCone, roofScoop);

    // 5. Belohnungs-Strand-Eis & glitzernde Muschel-Box (erscheinen bei Schritt 3!)
    const rewardGroup = new THREE.Group();
    rewardGroup.position.set(0.32, 0.84, 0.18);
    rewardGroup.visible = false;

    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.068, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: '#7ad8e8', roughness: 0.5 })
    );
    cup.position.y = 0.07;
    const sc1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshStandardMaterial({ color: '#ff8fb1', roughness: 0.5 }));
    sc1.position.set(-0.035, 0.17, 0.01);
    const sc2 = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff3b8', roughness: 0.5 }));
    sc2.position.set(0.042, 0.18, -0.01);
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), this._mats.coralRed);
    cherry.position.set(0.01, 0.25, 0);
    const wafer = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.06), coneMat);
    wafer.position.set(-0.06, 0.22, -0.02);
    wafer.rotation.z = 0.35;
    rewardGroup.add(cup, sc1, sc2, cherry, wafer);
    this._rewardIceCreamGroup = rewardGroup;
    cart.add(rewardGroup);

    // Kleine Muschel-Schatz-Box neben dem Eis-Becher
    const boxGroup = new THREE.Group();
    boxGroup.position.set(-0.14, 0.84, -0.18);
    boxGroup.visible = false;
    const boxBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.14, 0.22),
      new THREE.MeshStandardMaterial({ color: '#8adbe0', roughness: 0.6 })
    );
    boxBase.position.y = 0.07;
    const boxRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.145, 0.055), this._mats.cartPink);
    boxRibbon.position.y = 0.07;
    const topShell = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), this._mats.pearlShell);
    topShell.scale.set(1.2, 0.52, 1.0);
    topShell.position.y = 0.165;
    boxGroup.add(boxBase, boxRibbon, topShell);
    this._shellBoxGroup = boxGroup;
    cart.add(boxGroup);

    // Puls-Halo für Schritt 2 (Strand-Eis am Steg)
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1.06, 28),
      new THREE.MeshBasicMaterial({
        color: '#ff9ec2',
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(-0.1, 0.022, 0.28);
    halo.visible = false;
    this._iceCreamHalo = halo;
    cart.add(halo);

    setShadows(cart, true, true);
    tagTree(cart, { beachInteract: 'icecream' });
    this.root.add(cart);
  }

  // --- 🍨 Eis-Bella (3D-Holz-Peg-Doll mit Sonnenvisier & Eis-Schürze) ---

  _buildEisBella() {
    const bella = new THREE.Group();
    bella.name = 'EisBella';
    bella.position.set(3.52, 0.34, -0.45);
    bella.rotation.y = -0.78;

    const scale = 1.24;

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    bella.add(shadow);

    const bodyPivot = new THREE.Group();
    bodyPivot.scale.setScalar(scale);
    bella.add(bodyPivot);

    const bump = createFeltBumpMap();
    const dressMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#7fd6cf', '#58b4ad', false),
      bumpMap: bump,
      bumpScale: 0.024,
      roughness: 0.88,
      sheen: 0.45,
      sheenColor: new THREE.Color('#e2fffb')
    });
    const apronMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#ffd8e6', '#f2a9c4', false),
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.86,
      sheen: 0.45,
      sheenColor: new THREE.Color('#fff5f9')
    });
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: '#f4cba8',
      roughness: 0.72,
      sheen: 0.32,
      sheenColor: new THREE.Color('#fff2e4')
    });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#7b4828', roughness: 0.84 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.08, metalness: 0.12 });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#f495a0', roughness: 0.85 });
    const visorMat = new THREE.MeshStandardMaterial({
      color: '#ff6f9c',
      roughness: 0.25,
      metalness: 0.05,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide
    });

    // Handgedrechselter Holz-Peg-Doll-Körper
    const lathePts = [
      new THREE.Vector2(0.001, 0.02),
      new THREE.Vector2(0.22, 0.02),
      new THREE.Vector2(0.26, 0.09),
      new THREE.Vector2(0.24, 0.3),
      new THREE.Vector2(0.195, 0.56),
      new THREE.Vector2(0.142, 0.75),
      new THREE.Vector2(0.078, 0.82),
      new THREE.Vector2(0.001, 0.83)
    ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 18), dressMat);
    bodyPivot.add(torso);

    // Rosa Eis-Schürze vorn + Schleifenband + winzige Eis-Brosche
    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.24, 0.5, 14, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
      apronMat
    );
    apron.position.set(0, 0.39, 0.03);
    const apronBib = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, 0.028), apronMat);
    apronBib.position.set(0, 0.65, 0.17);
    const waistRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.02, 6, 18), this._mats.cartPink);
    waistRibbon.rotation.x = Math.PI / 2;
    waistRibbon.position.set(0, 0.53, 0);
    const broochScoop = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), this._mats.cartPink);
    broochScoop.position.set(0, 0.66, 0.192);
    bodyPivot.add(apron, apronBib, waistRibbon, broochScoop);

    // Artikulierte Ärmchen (rechts mit kleiner Eis-Portionier-Kelle!)
    const armGeo = new THREE.CapsuleGeometry(0.05, 0.18, 6, 10);
    const handGeo = new THREE.SphereGeometry(0.046, 8, 8);
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.2, 0.7, 0.04);
      const sleeve = new THREE.Mesh(armGeo, dressMat);
      sleeve.position.set(side * 0.028, -0.11, 0.02);
      sleeve.rotation.z = side * 0.24;
      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.set(side * 0.062, -0.23, 0.04);
      pivot.add(sleeve, hand);
      return pivot;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);

    // Kleiner Holz-Eis-Portionierer in der rechten Hand
    const scoopHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 6), this._mats.woodLight);
    scoopHandle.position.set(0.075, -0.24, 0.11);
    scoopHandle.rotation.x = Math.PI * 0.42;
    const scoopBowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.6),
      new THREE.MeshStandardMaterial({ color: '#dbe4eb', roughness: 0.25, metalness: 0.7 })
    );
    scoopBowl.position.set(0.075, -0.22, 0.19);
    armR.add(scoopHandle, scoopBowl);
    bodyPivot.add(armL, armR);

    // Kugelkopf mit fröhlichem Gesicht, Pferdeschwanz & rosa Sonnenvisier!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.97, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 18, 14), skinMat);
    headPivot.add(head);

    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.222, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hairBack.rotation.x = -0.42;
    hairBack.position.set(0, 0.025, -0.02);
    const ponytail = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), hairMat);
    ponytail.scale.set(0.9, 1.15, 0.9);
    ponytail.position.set(0, 0.02, -0.24);
    const hairTie = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 6, 12), this._mats.cartPink);
    hairTie.position.set(0, 0.05, -0.195);
    headPivot.add(hairBack, ponytail, hairTie);

    // Augen, Glanzpunkte & rosa Bäckchen
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), eyeMat);
      eye.position.set(side * 0.07, 0.02, 0.194);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), shineMat);
      shine.position.set(side * 0.062, 0.032, 0.22);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), cheekMat);
      cheek.scale.set(1.15, 0.65, 0.45);
      cheek.position.set(side * 0.115, -0.035, 0.172);
      headPivot.add(eye, shine, cheek);
    }

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 10, Math.PI), eyeMat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.052, 0.202);
    headPivot.add(smile);

    // Buntes Strand-Sonnenvisier (Stirnband + halbtransparenter rosa Sonnenschirm!)
    const visorBand = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.028, 8, 18), this._mats.cartWhite);
    visorBand.rotation.x = Math.PI / 2 - 0.16;
    visorBand.position.set(0, 0.115, 0.01);
    const visorBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.34, 0.025, 16, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
      visorMat
    );
    visorBrim.position.set(0, 0.11, 0.065);
    visorBrim.rotation.x = 0.2;
    headPivot.add(visorBand, visorBrim);

    bodyPivot.add(headPivot);

    this._bella = {
      group: bella,
      bodyPivot,
      headPivot,
      armL,
      armR
    };

    setShadows(bella, true, true);
    tagTree(bella, { beachInteract: 'bella' });
    this.root.add(bella);
  }

  _buildUmbrellaAndTowel() {
    const corner = new THREE.Group();
    corner.name = 'BeachUmbrellaAndTowel';

    // 1. Bunt gestreiftes Strandtuch mit kleinen Fransen links
    const towelGroup = new THREE.Group();
    towelGroup.position.set(-2.95, 0.025, 0.92);
    towelGroup.rotation.y = 0.22;

    const towel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.035, 1.15), this._mats.towel);
    towel.receiveShadow = true;
    towelGroup.add(towel);

    // Fransen an beiden kurzen Enden
    const fringeGeo = new THREE.BoxGeometry(0.11, 0.018, 0.032);
    for (const side of [-1, 1]) {
      for (let f = 0; f < 9; f++) {
        const fr = new THREE.Mesh(fringeGeo, this._mats.cream);
        fr.position.set(side * 0.92, -0.004, -0.48 + f * 0.12);
        towelGroup.add(fr);
      }
    }

    // Kleines flauschiges Strand-Kissen auf dem Tuch
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.11, 0.56),
      this._mats.cartPink
    );
    pillow.position.set(-0.56, 0.06, 0);
    towelGroup.add(pillow);

    corner.add(towelGroup);

    // 2. Bunt gestreifter Strand-Sonnenschirm links (leicht geneigt!)
    const umbGroup = new THREE.Group();
    umbGroup.position.set(-3.32, 0, -0.05);
    umbGroup.rotation.z = -0.14;
    umbGroup.rotation.x = 0.08;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 2.25, 10), this._mats.woodLight);
    pole.position.y = 1.1;
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.48, 0.56, 12, 1, true), this._mats.umbrella);
    canopy.position.y = 2.08;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), this._mats.woodWarm);
    finial.position.y = 2.38;

    // Kleine weiße Bommeln rund um den Schirmrand
    const pomGeo = new THREE.SphereGeometry(0.045, 8, 6);
    for (let p = 0; p < 12; p++) {
      const a = (p / 12) * Math.PI * 2;
      const pom = new THREE.Mesh(pomGeo, this._mats.cream);
      pom.position.set(Math.cos(a) * 1.44, 1.79, Math.sin(a) * 1.44);
      umbGroup.add(pom);
    }

    umbGroup.add(pole, canopy, finial);
    corner.add(umbGroup);

    // 3. Bunter Strandball neben dem Tuch
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 12),
      this._mats.umbrella
    );
    ball.position.set(-3.88, 0.24, 1.65);
    ball.rotation.set(0.4, 0.8, 0.2);
    corner.add(ball);

    // 4. Kleines Strand-Holzschild links
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.05, 8), this._mats.woodWarm);
    post.position.set(-4.35, 0.52, -0.52);
    const boardTex = this._trackTex(createSignCanvasTexture('SONNEN-STRAND', '☀ EIS-STEG →', '#fff6e2', '#e09a52'));
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.44, 0.06),
      new THREE.MeshStandardMaterial({
        map: boardTex,
        color: boardTex ? '#ffffff' : '#fff6e2',
        roughness: 0.78
      })
    );
    board.position.set(-4.35, 0.92, -0.52);
    board.rotation.y = 0.42;
    corner.add(post, board);

    setShadows(corner, true, true);
    tagTree(corner, { beachInteract: 'umbrella' });
    this.root.add(corner);
  }

  _buildPalmTrees() {
    // 2 niedliche Holz-Palmen mit geschwungenen Segment-Stämmen, Kokosnüssen & Filz-Wedeln
    const palmSpecs = [
      { x: -4.05, z: -2.18, scale: 1.08, leanX: 0.22, leanZ: 0.14, rotY: 0.3, phase: 0.2 },
      { x: -1.18, z: -2.42, scale: 0.92, leanX: -0.16, leanZ: 0.18, rotY: 1.7, phase: 1.9 }
    ];

    const segGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.42, 9);
    const coconutGeo = new THREE.SphereGeometry(0.11, 10, 8);
    const coconutMat = new THREE.MeshStandardMaterial({ color: '#6b4226', roughness: 0.84 });

    for (const spec of palmSpecs) {
      const palm = new THREE.Group();
      palm.position.set(spec.x, 0, spec.z);
      palm.rotation.y = spec.rotY;
      palm.scale.setScalar(spec.scale);
      palm.userData.phase = spec.phase;

      // Geschwungener Holz-Stamm aus 7 warmen Segmenten
      let curX = 0;
      let curY = 0.18;
      let curZ = 0;
      for (let s = 0; s < 7; s++) {
        const t = s / 6;
        const seg = new THREE.Mesh(segGeo, s % 2 === 0 ? this._mats.palmTrunk : this._mats.woodWarm);
        const radScale = 1 - t * 0.34;
        seg.scale.set(radScale, 1, radScale);
        seg.position.set(curX, curY, curZ);
        seg.rotation.z = -spec.leanX * (0.4 + t * 0.8);
        seg.rotation.x = spec.leanZ * (0.4 + t * 0.7);
        palm.add(seg);

        curX += spec.leanX * (0.1 + t * 0.12);
        curY += 0.35;
        curZ += spec.leanZ * (0.08 + t * 0.08);
      }

      // Baumkrone (wiegt sich sanft in der Meeresbrise!)
      const crown = new THREE.Group();
      crown.position.set(curX, curY - 0.04, curZ);
      palm.userData.crown = crown;

      // 3 kleine Kokosnüsse
      for (let c = 0; c < 3; c++) {
        const a = (c / 3) * Math.PI * 2 + 0.4;
        const nut = new THREE.Mesh(coconutGeo, coconutMat);
        nut.position.set(Math.cos(a) * 0.14, -0.1, Math.sin(a) * 0.14);
        crown.add(nut);
      }

      // 7 flauschige Filz-Palmwedel rundherum
      const frondGeo = new THREE.SphereGeometry(0.46, 10, 8);
      for (let f = 0; f < 7; f++) {
        const a = (f / 7) * Math.PI * 2;
        const frondPivot = new THREE.Group();
        frondPivot.rotation.y = a;

        const leafA = new THREE.Mesh(frondGeo, f % 2 === 0 ? this._mats.palmLeaf : this._mats.palmLeafBright);
        leafA.scale.set(1.55, 0.14, 0.48);
        leafA.position.set(0.56, 0.1, 0);
        leafA.rotation.z = 0.24;

        const leafTip = new THREE.Mesh(frondGeo, this._mats.palmLeafBright);
        leafTip.scale.set(1.15, 0.11, 0.36);
        leafTip.position.set(1.22, -0.08, 0);
        leafTip.rotation.z = -0.45;

        frondPivot.add(leafA, leafTip);
        crown.add(frondPivot);
      }

      palm.add(crown);
      setShadows(palm, true, true);
      this._palms.push(palm);
      this.root.add(palm);
    }
  }

  _buildDecorShellsAndStarfish() {
    const decor = new THREE.Group();
    decor.name = 'BeachDecorShells';

    // 4 niedliche rosa Seesterne am Strand & auf dem Felsen
    const starPositions = [
      { pos: [-2.45, 0.032, 2.38], rotY: 0.4, scale: 0.95 },
      { pos: [0.42, 0.032, 2.55], rotY: 1.5, scale: 0.84 },
      { pos: [-1.72, 0.032, -1.55], rotY: 2.2, scale: 0.78 },
      { pos: [4.08, 0.35, -2.62], rotY: 0.9, scale: 0.82 }
    ];
    const armGeo = new THREE.ConeGeometry(0.072, 0.22, 6);
    for (const sp of starPositions) {
      const star = new THREE.Group();
      star.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
      star.rotation.y = sp.rotY;
      star.scale.setScalar(sp.scale);
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 6), this._mats.starfishPink);
      center.scale.set(1, 0.48, 1);
      star.add(center);
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        const arm = new THREE.Mesh(armGeo, this._mats.starfishPink);
        arm.rotation.z = -Math.PI / 2;
        arm.rotation.y = -ang;
        arm.position.set(Math.cos(ang) * 0.11, 0, Math.sin(ang) * 0.11);
        arm.scale.set(0.55, 1, 1);
        star.add(arm);
      }
      decor.add(star);
    }

    // Bunte kleine Deko-Muscheln rund um den Strand
    const shellColors = ['#ffd4dc', '#ffe8a8', '#c6efff', '#f7c59f', '#e5d4ff'];
    const shellSpots = [
      [-3.45, 2.55], [-2.12, 2.68], [-0.88, 2.22], [-0.15, 2.74],
      [-2.52, -0.95], [-0.45, -1.35], [0.22, -0.78], [1.18, 2.42]
    ];
    const shellGeo = new THREE.SphereGeometry(0.095, 10, 8);
    for (let i = 0; i < shellSpots.length; i++) {
      const [sx, sz] = shellSpots[i];
      const mat = new THREE.MeshStandardMaterial({
        color: shellColors[i % shellColors.length],
        roughness: 0.48
      });
      const sh = new THREE.Mesh(shellGeo, mat);
      sh.scale.set(1.15, 0.44, 0.92);
      sh.position.set(sx, 0.025, sz);
      sh.rotation.y = i * 1.1;
      decor.add(sh);
    }

    setShadows(decor, true, true);
    this.root.add(decor);
  }

  // --- 🏰 Wachsende 3D-Sandburg in der Mitte (Sandhaufen -> 3 Türme mit Fähnchen!) ---

  _buildSandcastle() {
    const castle = new THREE.Group();
    castle.name = 'GrowingSandcastle';
    castle.position.set(-0.35, 0, 0.25);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.0), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    castle.add(shadow);

    // 1. Basis-Sandhaufen (immer sichtbar in Schritt 0+)
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      this._mats.sandCastle
    );
    mound.scale.set(1.15, 0.48, 1.05);
    mound.position.y = -0.02;
    castle.add(mound);

    // Kleiner Holz-Sandeimer & rote Schaufel neben dem Hügel
    const bucket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.105, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: '#56c2d6', roughness: 0.52 })
    );
    bucket.position.set(0.76, 0.11, 0.36);
    const bucketHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.015, 6, 12, Math.PI),
      this._mats.cream
    );
    bucketHandle.position.set(0.76, 0.21, 0.36);
    const shovelHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.28, 6),
      this._mats.coralRed
    );
    shovelHandle.position.set(0.55, 0.12, 0.54);
    shovelHandle.rotation.z = 0.52;
    const shovelBlade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.12), this._mats.coralRed);
    shovelBlade.position.set(0.45, 0.03, 0.54);
    castle.add(bucket, bucketHandle, shovelHandle, shovelBlade);

    // 2. Die 3-Türme-Sandburg mit Zinnen, Torbogen & 3 flatternden Fähnchen (wächst ab Schritt 1!)
    const towersGroup = new THREE.Group();
    towersGroup.visible = false;

    // Zentrale Burg-Mauer
    const keepBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.72), this._mats.sandCastle);
    keepBase.position.set(0, 0.35, 0);
    towersGroup.add(keepBase);

    // Niedlicher dunkler Torbogen vorn
    const doorMat = new THREE.MeshStandardMaterial({ color: '#8f673e', roughness: 0.9 });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.06), doorMat);
    door.position.set(0, 0.24, 0.35);
    const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), doorMat);
    doorArch.rotation.x = Math.PI / 2;
    doorArch.position.set(0, 0.37, 0.35);
    towersGroup.add(door, doorArch);

    // 3 Türme (1 hoher Mittelturm + 2 Seitentürme) mit Zinnen & bunten Fähnchen!
    const towerSpecs = [
      { x: 0, y: 0.78, z: -0.05, r: 0.23, h: 0.54, flagColor: '#f26b5c' },
      { x: -0.44, y: 0.52, z: 0.16, r: 0.18, h: 0.48, flagColor: '#5ac6d6' },
      { x: 0.44, y: 0.52, z: 0.16, r: 0.18, h: 0.48, flagColor: '#f5c542' }
    ];
    const flagPoleGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.36, 6);
    const flagShape = new THREE.Shape();
    flagShape.moveTo(0, 0);
    flagShape.lineTo(0.24, -0.065);
    flagShape.lineTo(0, -0.14);
    flagShape.closePath();
    const flagGeo = new THREE.ShapeGeometry(flagShape);

    for (let t = 0; t < towerSpecs.length; t++) {
      const ts = towerSpecs[t];
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(ts.r * 0.92, ts.r, ts.h, 14),
        this._mats.sandCastle
      );
      cyl.position.set(ts.x, ts.y, ts.z);
      towersGroup.add(cyl);

      // Zinnen-Krone
      const crownRing = new THREE.Mesh(
        new THREE.CylinderGeometry(ts.r * 1.06, ts.r * 1.02, 0.08, 14),
        this._mats.sandCastle
      );
      crownRing.position.set(ts.x, ts.y + ts.h * 0.5, ts.z);
      towersGroup.add(crownRing);

      for (let m = 0; m < 6; m++) {
        const ang = (m / 6) * Math.PI * 2;
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.075), this._mats.sandCastle);
        merlon.position.set(
          ts.x + Math.cos(ang) * ts.r * 0.88,
          ts.y + ts.h * 0.5 + 0.065,
          ts.z + Math.sin(ang) * ts.r * 0.88
        );
        towersGroup.add(merlon);
      }

      // Kleines Holz-Stäbchen + flatterndes Stoff-Fähnchen
      const pole = new THREE.Mesh(flagPoleGeo, this._mats.woodLight);
      pole.position.set(ts.x, ts.y + ts.h * 0.5 + 0.2, ts.z);
      towersGroup.add(pole);

      const flagMat = new THREE.MeshStandardMaterial({
        color: ts.flagColor,
        roughness: 0.72,
        side: THREE.DoubleSide
      });
      const flag = new THREE.Mesh(flagGeo, flagMat);
      flag.position.set(ts.x + 0.01, ts.y + ts.h * 0.5 + 0.37, ts.z);
      flag.userData.phase = t * 1.3;
      this._castleFlags.push(flag);
      towersGroup.add(flag);
    }

    this._castleTowersGroup = towersGroup;
    castle.add(towersGroup);

    // Puls-Halo für Schritt 0 (Sandburg bauen)
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.15, 28),
      new THREE.MeshBasicMaterial({
        color: '#ffe078',
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.025;
    this._castleHalo = halo;
    castle.add(halo);

    setShadows(castle, true, true);
    tagTree(castle, { beachInteract: 'sandcastle' });
    this.root.add(castle);
  }

  // --- 🐚 Glitzernde Perlmutt-Muscheln am Ufer (Schritt 1 -> sammeln!) ---

  _buildCollectiblePearlShells() {
    const group = new THREE.Group();
    group.name = 'PearlShellsShore';
    group.position.set(1.22, 0.01, 1.38);

    const shellCoords = [
      { x: -0.32, z: 0.24, rot: 0.4, scale: 1.05 },
      { x: 0.08, z: -0.05, rot: -0.5, scale: 1.15 },
      { x: 0.42, z: 0.32, rot: 1.2, scale: 0.95 },
      { x: -0.06, z: 0.56, rot: 2.1, scale: 1.0 },
      { x: 0.34, z: -0.34, rot: -1.3, scale: 0.9 }
    ];

    const halfGeo = new THREE.SphereGeometry(0.14, 12, 10);
    const pearlGeo = new THREE.SphereGeometry(0.052, 10, 8);
    const pearlMat = new THREE.MeshStandardMaterial({
      color: '#fff8fc',
      emissive: new THREE.Color('#ffd4ec'),
      emissiveIntensity: 0.55,
      roughness: 0.14,
      metalness: 0.24
    });

    for (let i = 0; i < shellCoords.length; i++) {
      const sc = shellCoords[i];
      const item = new THREE.Group();
      item.position.set(sc.x, 0.03, sc.z);
      item.rotation.y = sc.rot;
      item.scale.setScalar(sc.scale);
      item.userData.phase = i * 1.15;

      const bottomValve = new THREE.Mesh(halfGeo, this._mats.pearlShell);
      bottomValve.scale.set(1.18, 0.32, 1.05);
      const topValve = new THREE.Mesh(halfGeo, this._mats.pearlShell);
      topValve.scale.set(1.14, 0.28, 1.0);
      topValve.position.set(0, 0.085, -0.07);
      topValve.rotation.x = -0.68;

      const pearl = new THREE.Mesh(pearlGeo, pearlMat);
      pearl.position.set(0, 0.06, 0.02);

      item.add(bottomValve, topValve, pearl);
      this._pearlShellItems.push(item);
      group.add(item);
    }

    // Puls-Halo für Schritt 1 (Muscheln sammeln)
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.78, 24),
      new THREE.MeshBasicMaterial({
        color: '#a8f6ff',
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(0.08, 0.02, 0.14);
    halo.visible = false;
    this._shellsHalo = halo;
    group.add(halo);

    group.visible = false;
    this._pearlShellsGroup = group;

    setShadows(group, true, true);
    tagTree(group, { beachInteract: 'shells' });
    this.root.add(group);
  }

  // --- 🦀 Niedliches 3D-Strand-Tier #1: Kleine rote Holz-Krabbe seitlich der Sandburg ---

  _buildRedCrab() {
    const crab = new THREE.Group();
    crab.name = 'RedWoodenCrab';
    crab.position.set(-1.72, 0, 1.02);
    crab.rotation.y = 0.68;

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.52), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    crab.add(shadow);

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 0.12;
    crab.add(bodyPivot);

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: '#e8483c',
      roughness: 0.36,
      sheen: 0.35,
      sheenColor: new THREE.Color('#ffaba3')
    });
    const bellyMat = new THREE.MeshStandardMaterial({ color: '#ffd5b8', roughness: 0.72 });
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: '#1a1210', roughness: 0.1 });

    // Rundlicher kleiner Holz-Krabben-Panzer
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), shellMat);
    body.scale.set(1.25, 0.66, 0.96);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), bellyMat);
    belly.scale.set(1.15, 0.42, 0.88);
    belly.position.y = -0.04;
    bodyPivot.add(body, belly);

    // Süße Stiel-Augen mit Glanzpunkten + breites Grinsen
    for (const side of [-1, 1]) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.1, 6), shellMat);
      stalk.position.set(side * 0.075, 0.12, 0.11);
      stalk.rotation.z = side * -0.18;
      const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), eyeWhiteMat);
      eyeBall.position.set(side * 0.088, 0.175, 0.12);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), pupilMat);
      pupil.position.set(side * 0.09, 0.178, 0.156);
      bodyPivot.add(stalk, eyeBall, pupil);
    }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 6, 10, Math.PI), pupilMat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.01, 0.168);
    bodyPivot.add(smile);

    // 6 kleine Holz-Beinchen
    const legGeo = new THREE.CapsuleGeometry(0.018, 0.11, 4, 6);
    for (const side of [-1, 1]) {
      for (let l = 0; l < 3; l++) {
        const leg = new THREE.Mesh(legGeo, shellMat);
        leg.position.set(side * 0.21, -0.05, -0.07 + l * 0.07);
        leg.rotation.z = side * 1.05;
        bodyPivot.add(leg);
      }
    }

    // 2 fröhlich wackelnde Krabben-Scheren!
    const makeClaw = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.19, 0.04, 0.1);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.11, 4, 8), shellMat);
      arm.position.set(side * 0.05, 0.05, 0.04);
      arm.rotation.z = side * -0.55;
      const pincerA = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), shellMat);
      pincerA.scale.set(0.9, 1.25, 0.72);
      pincerA.position.set(side * 0.11, 0.13, 0.08);
      const pincerB = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), shellMat);
      pincerB.scale.set(0.75, 1.1, 0.65);
      pincerB.position.set(side * 0.045, 0.145, 0.095);
      pincerB.rotation.z = side * 0.48;
      pivot.add(arm, pincerA, pincerB);
      return pivot;
    };
    const clawL = makeClaw(-1);
    const clawR = makeClaw(1);
    bodyPivot.add(clawL, clawR);

    this._crab = {
      group: crab,
      bodyPivot,
      clawL,
      clawR,
      baseX: crab.position.x
    };

    setShadows(crab, true, true);
    tagTree(crab, { beachInteract: 'crab' });
    this.root.add(crab);
  }

  // --- 🕊️ Niedliches 3D-Strand-Tier #2: Freche weiße Holz-Möwe auf dem Steg-Pfosten ---

  _buildSeagull() {
    const gull = new THREE.Group();
    gull.name = 'WoodenSeagull';
    gull.position.set(1.32, 0.96, 0.72);
    gull.rotation.y = 0.85;

    const bodyPivot = new THREE.Group();
    gull.add(bodyPivot);

    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: '#fffcf7',
      roughness: 0.72,
      sheen: 0.4,
      sheenColor: new THREE.Color('#ffffff')
    });
    const wingMat = new THREE.MeshStandardMaterial({ color: '#9eb2c2', roughness: 0.76 });
    const beakMat = new THREE.MeshStandardMaterial({ color: '#f5a623', roughness: 0.45 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#181414', roughness: 0.1 });

    // Kleine orange Möwen-Füßchen
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.11, 6), beakMat);
      leg.position.set(side * 0.055, 0.055, 0);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.016, 0.075), beakMat);
      foot.position.set(side * 0.055, 0.008, 0.02);
      bodyPivot.add(leg, foot);
    }

    // Rundlicher weißer Holz-Körper & Schwanzfedern
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), whiteMat);
    torso.scale.set(0.95, 0.88, 1.38);
    torso.position.set(0, 0.19, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.16), wingMat);
    tail.position.set(0, 0.22, -0.22);
    tail.rotation.x = 0.28;
    bodyPivot.add(torso, tail);

    // 2 schlagende graublaue Flügel
    const makeWing = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.12, 0.22, -0.02);
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), wingMat);
      wing.scale.set(0.28, 0.75, 1.48);
      wing.position.set(side * 0.035, -0.02, -0.04);
      pivot.add(wing);
      return pivot;
    };
    const wingL = makeWing(-1);
    const wingR = makeWing(1);
    bodyPivot.add(wingL, wingR);

    // Frecher Möwen-Kopf mit gelbem Schnabel & glänzenden Knopfaugen
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.34, 0.12);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), whiteMat);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.145, 8), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.01, 0.145);
    headPivot.add(head, beak);

    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), eyeMat);
      eye.position.set(side * 0.068, 0.025, 0.062);
      headPivot.add(eye);
    }
    bodyPivot.add(headPivot);

    this._seagull = {
      group: gull,
      bodyPivot,
      headPivot,
      wingL,
      wingR
    };

    setShadows(gull, true, true);
    tagTree(gull, { beachInteract: 'seagull' });
    this.root.add(gull);
  }

  _buildSunbeams() {
    if (this.isEvening) return;
    const beamGeo = new THREE.PlaneGeometry(1.45, 6.2);
    const beamSpecs = [
      { pos: [-2.1, 2.8, -1.2], rotZ: -0.34, phase: 0.2 },
      { pos: [0.4, 2.9, -1.6], rotZ: -0.32, phase: 1.5 },
      { pos: [2.6, 2.8, -1.4], rotZ: -0.3, phase: 2.8 }
    ];
    for (const b of beamSpecs) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#fff6cc',
        transparent: true,
        opacity: 0.085,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(beamGeo, mat);
      mesh.position.set(b.pos[0], b.pos[1], b.pos[2]);
      mesh.rotation.z = b.rotZ;
      mesh.rotation.y = 0.22;
      mesh.userData.phase = b.phase;
      this._sunbeams.push(mesh);
      this.root.add(mesh);
    }
  }

  _buildParticleSystem() {
    this._particleGroup = new THREE.Group();
    this._particleGroup.name = 'BeachParticles';
    this.root.add(this._particleGroup);

    this._particleShared = {
      sparkleGeo: new THREE.OctahedronGeometry(0.075, 0),
      dropGeo: new THREE.SphereGeometry(0.055, 8, 6),
      sandGeo: new THREE.DodecahedronGeometry(0.055, 0)
    };
  }

  _spawnBurst(origin, kind = 'sparkle', count = 10) {
    if (!this._particleGroup || !this._particleShared) return;

    const palette = {
      sparkle: ['#fff29a', '#ffd27a', '#ffffff', '#b8f7ff'],
      heart: ['#ff7da6', '#ff9ec2', '#ffb8d0'],
      splash: ['#c8fbff', '#8ae8f2', '#ffffff'],
      sand: ['#f4d188', '#e8b962', '#fff1c8']
    };
    const colors = palette[kind] || palette.sparkle;
    const geo = kind === 'splash' || kind === 'heart'
      ? this._particleShared.dropGeo
      : (kind === 'sand' ? this._particleShared.sandGeo : this._particleShared.sparkleGeo);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      const ang = (i / Math.max(1, count)) * Math.PI * 2 + (i * 0.37);
      const speed = kind === 'heart' ? 0.45 + (i % 3) * 0.16 : 0.72 + (i % 4) * 0.26;
      mesh.position.set(
        origin.x + Math.cos(ang) * 0.12,
        origin.y + 0.06,
        origin.z + Math.sin(ang) * 0.12
      );
      const startScale = kind === 'heart' ? 1.12 : 0.85 + (i % 3) * 0.2;
      mesh.scale.setScalar(startScale);
      this._particleGroup.add(mesh);

      this._particles.push({
        mesh,
        mat,
        kind,
        vx: Math.cos(ang) * speed,
        vy: kind === 'heart' ? 1.15 + (i % 3) * 0.24 : 1.45 + (i % 4) * 0.28,
        vz: Math.sin(ang) * speed,
        gravity: kind === 'heart' ? 0.55 : 2.6,
        spin: (i % 2 === 0 ? 1 : -1) * 4.5,
        age: 0,
        life: kind === 'heart' ? 1.15 : 0.82 + (i % 3) * 0.14,
        startScale,
        startOpacity: 0.92
      });
    }
  }

  _buildCompanionPet() {
    this.petMesh = new PetMesh(this.petData);
    tagTree(this.petMesh.group, { beachInteract: 'pet' });
    this.root.add(this.petMesh.group);

    this._petAI.x = WAYPOINTS.beachStart.x;
    this._petAI.z = WAYPOINTS.beachStart.z;
    this._petAI.yaw = 0.65;
    this._petAI.targetKey = 'castleSpot';
    this._petAI.wayQueue = [];
    this._petAI.waitTimer = 0.9;
    this._petAI.state = 'idle';
    this._petAI.tailMood = 'happy';
    this._petAI.earMood = 'forward';
    this._petAI.pupilScale = 1.08;
    this._petAI.lookTarget.set(-0.35, 0.52, 0.25);

    this.petMesh.update(
      0.016,
      0,
      {
        x: this._petAI.x,
        y: this._getGroundY(this._petAI.x, this._petAI.z),
        z: this._petAI.z,
        jumpY: 0,
        yaw: this._petAI.yaw,
        state: 'idle',
        speed: 0,
        tailMood: 'happy',
        earMood: 'forward',
        pupilScale: 1.08,
        accessory: this.petData?.accessory ?? null
      },
      this._petAI.lookTarget
    );
  }

  _isOnPier(keyOrX) {
    if (typeof keyOrX === 'string') {
      return keyOrX === 'pierMid' || keyOrX === 'seagullSpot' || keyOrX === 'iceCreamSpot';
    }
    return keyOrX > 1.08;
  }

  _routePetTo(targetKey) {
    if (!WAYPOINTS[targetKey]) return;
    const onPierNow = this._isOnPier(this._petAI.x);
    const onPierDest = this._isOnPier(targetKey);

    this._petAI.wayQueue = [];
    if (onPierNow !== onPierDest) {
      this._petAI.targetKey = onPierDest ? 'pierRamp' : 'pierMid';
      this._petAI.wayQueue = onPierDest
        ? (targetKey === 'pierMid' ? ['pierMid'] : ['pierMid', targetKey])
        : ['pierRamp', targetKey];
    } else {
      this._petAI.targetKey = targetKey;
    }
    this._petAI.waitTimer = 0;
  }

  _syncStageVisuals(animatePop = false) {
    // Schritt 0: Sandburg-Hügel hervorgehoben
    if (this._castleHalo) {
      this._castleHalo.visible = this.step === 0;
    }
    // Schritt 1+: 3-Türme-Sandburg mit Fähnchen sichtbar!
    if (this._castleTowersGroup) {
      this._castleTowersGroup.visible = this.step >= 1;
      if (animatePop && this.step === 1) {
        this._castlePopTimer = 0.56;
      }
    }

    // Schritt 1: Glitzernde Perlmutt-Muscheln erscheinen am Ufer!
    if (this._pearlShellsGroup) {
      this._pearlShellsGroup.visible = this.step >= 1;
      if (animatePop && this.step === 1) {
        this._shellsPopTimer = 0.5;
      }
    }
    if (this._shellsHalo) {
      this._shellsHalo.visible = this.step === 1;
    }

    // Schritt 2: Eis-Wagen am Steg hervorgehoben
    if (this._iceCreamHalo) {
      this._iceCreamHalo.visible = this.step === 2;
    }

    // Schritt 3: Strand-Eis & Muschel-Box funkeln auf dem Eis-Wagen!
    if (this._rewardIceCreamGroup) {
      this._rewardIceCreamGroup.visible = this.step >= 3;
    }
    if (this._shellBoxGroup) {
      this._shellBoxGroup.visible = this.step >= 3;
    }
    if (animatePop && this.step >= 3) {
      this._rewardPopTimer = 0.55;
    }
  }

  advanceStep() {
    if (this._disposed) return this.getState();
    if (this.step >= this.maxSteps) {
      return this.getState();
    }

    this.step += 1;
    this._syncStageVisuals(true);
    this._triggerPetHop(0.4, 0.56);

    if (this.step === 1) {
      // Schritt 0 -> 1: Sandburg wächst mit 3 Türmen, Fähnchen & Funkeln!
      this._routePetTo('castleSpot');
      this._spawnBurst(new THREE.Vector3(-0.35, 0.45, 0.25), 'sand', 12);
      this._spawnBurst(new THREE.Vector3(-0.35, 0.72, 0.25), 'sparkle', 16);
      this._emitSound('sandcastle', { step: 1 });

      // Überraschung 1 ('crab') kurz danach auslösen!
      if (!this._crabTriggered && !this._crabQueued && this.mischiefState === null) {
        this._crabTriggerDelay = 0.45;
      }
    } else if (this.step === 2) {
      // Schritt 1 -> 2: Perlmutt-Muscheln sammeln & fröhlich zu Eis-Bella auf den Holzsteg hüpfen!
      this._routePetTo('iceCreamSpot');
      this._spawnBurst(new THREE.Vector3(1.25, 0.24, 1.4), 'sparkle', 18);
      this._spawnBurst(new THREE.Vector3(1.25, 0.18, 1.4), 'splash', 8);
      this._bellaWaveTimer = 1.25;
      this._emitSound('shells', { step: 2 });

      // Überraschung 2 ('seagull') kurz danach vormerken!
      if (!this._seagullTriggered && !this._seagullQueued) {
        this._seagullTriggerDelay = 0.65;
      }
    } else if (this.step >= 3) {
      // Schritt 2 -> 3: Strand-Eis am Steg genießen & Muschel-Box erhalten!
      this._routePetTo('iceCreamSpot');
      this._bellaWaveTimer = 1.8;
      this._spawnBurst(new THREE.Vector3(2.86, 1.32, -0.68), 'sparkle', 24);
      this._spawnBurst(new THREE.Vector3(2.86, 1.25, -0.68), 'heart', 10);
      this._triggerPetHop(0.56, 0.7);
      this._emitSound('bakeDone', { step: 3 });
    }

    const state = this.getState();
    this._emitStateChange({
      event: state.done ? 'outingComplete' : 'outingStep',
      step: state.step
    });
    return state;
  }

  // Alias für 100% Schnittstellen-Kompatibilität mit BakeryOutingScene
  advanceBakingStep() {
    return this.advanceStep();
  }

  _activateCrabMischief() {
    if (this._crabTriggered || this.mischiefState !== null) return;
    this._crabTriggered = true;
    this._crabQueued = false;
    this.mischiefState = 'crab';

    this._crabHopTimer = 0.9;
    this._spawnBurst(new THREE.Vector3(-1.72, 0.26, 1.02), 'sand', 10);
    this._triggerPetHop(0.36, 0.52);
    this._petAI.state = 'sniff';
    this._petAI.tailMood = 'questionMark';
    this._petAI.earMood = 'curious';
    this._petAI.pupilScale = 1.3;
    this._petAI.waitTimer = 6.0;

    this._emitSound('mischief', { kind: 'crab' });
    this._emitStateChange({
      event: 'mischiefChanged',
      mischief: this.getState().mischief
    });
  }

  _activateSeagullMischief() {
    if (this._seagullTriggered || this.mischiefState !== null) return;
    this._seagullTriggered = true;
    this._seagullQueued = false;
    this.mischiefState = 'seagull';

    this._seagullFlapTimer = 1.2;
    this._bellaWaveTimer = 1.0;
    this._spawnBurst(new THREE.Vector3(1.32, 1.22, 0.72), 'sparkle', 10);
    this._triggerPetHop(0.42, 0.56);
    this._petAI.state = 'standup';
    this._petAI.tailMood = 'wagFast';
    this._petAI.earMood = 'forward';
    this._petAI.pupilScale = 1.36;
    this._petAI.waitTimer = 6.0;

    this._emitSound('mischief', { kind: 'seagull' });
    this._emitStateChange({
      event: 'mischiefChanged',
      mischief: this.getState().mischief
    });
  }

  resolveMischief() {
    if (this._disposed || !this.mischiefState) {
      return { ok: false, kind: null, bonusCoins: 0 };
    }

    const kind = this.mischiefState;
    this.mischiefState = null;
    this.mischiefResolvedCount += 1;
    this.bonusCoins += 6;

    const petY = this._getGroundY(this._petAI.x, this._petAI.z) + 0.56;
    const petPos = new THREE.Vector3(this._petAI.x, petY, this._petAI.z);
    this._spawnBurst(petPos, 'sparkle', 14);
    this._spawnBurst(petPos, 'heart', 8);
    this._triggerPetHop(0.56, 0.7);
    this._petAI.state = 'binky';
    this._petAI.tailMood = 'happy';
    this._petAI.earMood = 'forward';
    this._petAI.pupilScale = 1.18;
    this._petAI.waitTimer = 1.2;

    if (kind === 'crab') {
      this._crabHopTimer = 1.1;
      this._spawnBurst(new THREE.Vector3(-1.72, 0.34, 1.02), 'heart', 6);
      if (this.step >= 2 && !this._seagullTriggered && !this._seagullQueued) {
        this._seagullTriggerDelay = 0.75;
      }
    } else if (kind === 'seagull') {
      this._seagullFlapTimer = 1.25;
      this._bellaWaveTimer = 1.2;
      this._spawnBurst(new THREE.Vector3(1.32, 1.28, 0.72), 'heart', 8);
    }

    this._emitSound('sparkle', { kind, bonusCoins: 6 });
    this._emitStateChange({
      event: 'mischiefResolved',
      kind,
      bonusCoins: 6
    });

    return { ok: true, kind, bonusCoins: 6 };
  }

  _triggerPetHop(height = 0.44, duration = 0.58) {
    this._petAI.jumpHeight = height;
    this._petAI.jumpDuration = duration;
    this._petAI.jumpTimer = duration;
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
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && obj !== this.root) {
        if (obj.userData && obj.userData.beachInteract) {
          interactKind = obj.userData.beachInteract;
          break;
        }
        obj = obj.parent;
      }
      if (interactKind) break;
    }

    if (!interactKind) {
      return { handled: false, kind: null };
    }

    // 1. Klick auf Tier ODER auf das aktive Überraschungs-Strandtier
    if (
      interactKind === 'pet' ||
      (interactKind === 'crab' && this.mischiefState === 'crab') ||
      (interactKind === 'seagull' && this.mischiefState === 'seagull')
    ) {
      if (this.mischiefState) {
        const res = this.resolveMischief();
        return {
          handled: true,
          kind: 'mischief',
          mischiefKind: res.kind,
          bonusCoins: res.bonusCoins,
          state: this.getState()
        };
      }
      const petY = this._getGroundY(this._petAI.x, this._petAI.z) + 0.56;
      this._spawnBurst(new THREE.Vector3(this._petAI.x, petY, this._petAI.z), 'heart', 6);
      this._triggerPetHop(0.38, 0.52);
      this._petAI.state = 'binky';
      this._emitSound('pet', { petId: this.petMesh?.petId });
      return { handled: true, kind: 'pet', state: this.getState() };
    }

    // 2. Klick auf aktive Strand-Station (Sandburg, Perlmutt-Muscheln oder Eis-Wagen/Bella)
    if (
      (interactKind === 'sandcastle' && this.step === 0) ||
      (interactKind === 'shells' && this.step === 1) ||
      ((interactKind === 'icecream' || interactKind === 'bella') && this.step === 2)
    ) {
      const state = this.advanceStep();
      return {
        handled: true,
        kind: 'explore',
        step: state.step,
        done: state.done,
        state
      };
    }

    // 3. Jubel-Klick nach Abschluss
    if (
      (interactKind === 'sandcastle' || interactKind === 'shells' || interactKind === 'icecream' || interactKind === 'bella') &&
      this.step >= this.maxSteps
    ) {
      this._bellaWaveTimer = 1.2;
      this._spawnBurst(new THREE.Vector3(2.86, 1.32, -0.68), 'sparkle', 14);
      this._triggerPetHop(0.42, 0.56);
      this._emitSound('sparkle', { kind: 'celebrate' });
      return { handled: true, kind: 'celebrate', step: this.step, done: true, state: this.getState() };
    }

    // 4. Niedliche Neben-Reaktionen auf Krabbe, Möwe, Bella, Meer oder Sonnenschirm
    if (interactKind === 'crab') {
      this._crabHopTimer = 0.78;
      this._spawnBurst(new THREE.Vector3(-1.72, 0.28, 1.02), 'sand', 8);
      this._routePetTo('crabSpot');
      this._emitSound('tap', { target: 'crab' });
      return { handled: true, kind: 'crab', state: this.getState() };
    }

    if (interactKind === 'seagull') {
      this._seagullFlapTimer = 0.9;
      this._spawnBurst(new THREE.Vector3(1.32, 1.24, 0.72), 'sparkle', 8);
      this._routePetTo('seagullSpot');
      this._emitSound('tap', { target: 'seagull' });
      return { handled: true, kind: 'seagull', state: this.getState() };
    }

    if (interactKind === 'bella' || interactKind === 'icecream' || interactKind === 'pier') {
      this._bellaWaveTimer = 1.1;
      this._routePetTo('iceCreamSpot');
      this._emitSound('tap', { target: interactKind });
      return { handled: true, kind: interactKind, state: this.getState() };
    }

    if (interactKind === 'ocean') {
      this._spawnBurst(new THREE.Vector3(2.15, 0.14, 1.45), 'splash', 10);
      this._emitSound('tap', { target: 'ocean' });
      return { handled: true, kind: 'ocean', state: this.getState() };
    }

    if (interactKind === 'umbrella' || interactKind === 'sandcastle' || interactKind === 'shells') {
      const targetMap = {
        umbrella: 'towelSpot',
        sandcastle: 'castleSpot',
        shells: 'shellSpot'
      };
      this._routePetTo(targetMap[interactKind]);
      this._emitSound('tap', { target: interactKind });
      return { handled: true, kind: interactKind, state: this.getState() };
    }

    return { handled: false, kind: null };
  }

  // --- Frame-Update (flüssig, sauber gekappt) ---

  update(dt = 0.016, time = 0) {
    if (this._disposed || !this.root) return;

    const safeDt = Number.isFinite(dt) ? clamp(dt, 0.001, 0.08) : 0.016;
    const safeTime = Number.isFinite(time) ? time : this._elapsed;
    this._elapsed += safeDt;

    this._updateOceanAndEnvironment(safeDt, safeTime);
    this._updateBeachCharacters(safeDt, safeTime);
    this._updateStageProps(safeDt, safeTime);
    this._updateMischiefScheduling(safeDt);
    this._updateCompanionPet(safeDt, safeTime);
    this._updateParticles(safeDt);
  }

  _updateOceanAndEnvironment(dt, time) {
    // 1. Türkises Meer & sanfte Schaum-Wellen
    if (this._oceanTex) {
      this._oceanTex.offset.x = (this._oceanTex.offset.x + dt * 0.06) % 1;
      this._oceanTex.offset.y = (this._oceanTex.offset.y - dt * 0.09) % 1;
    }
    if (this._oceanMat) {
      const baseEm = this.isEvening ? 0.34 : 0.14;
      this._oceanMat.emissiveIntensity = baseEm + Math.sin(time * 2.2) * 0.05;
    }

    for (const wave of this._foamWaves) {
      const ph = wave.userData.phase || 0;
      const surge = Math.sin(time * 1.65 + ph);
      wave.position.x = wave.userData.baseX - surge * 0.14;
      wave.position.z = wave.userData.baseZ + surge * 0.1;
      wave.material.opacity = clamp(wave.userData.baseOpacity * (0.72 + 0.28 * Math.sin(time * 1.65 + ph + 0.5)), 0.18, 0.92);
    }

    for (const glint of this._waterGlints) {
      const ph = glint.userData.phase || 0;
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.1 + ph);
      glint.material.opacity = 0.16 + pulse * 0.52;
      const s = 0.8 + pulse * 0.42;
      glint.scale.set(1.8 * s, 1, 0.65 * s);
    }

    // 2. Sanftes Wiegen der 2 Holz-Palmen im Meereswind
    for (const palm of this._palms) {
      const ph = palm.userData.phase || 0;
      palm.rotation.z = Math.sin(time * 1.25 + ph) * 0.022;
      if (palm.userData.crown) {
        palm.userData.crown.rotation.z = Math.sin(time * 1.9 + ph) * 0.045;
      }
    }

    // 3. Steg-Lampion-Kugeln & Sonnenstrahlen
    for (let i = 0; i < this._lanternMats.length; i++) {
      const base = this.isEvening ? 1.35 : 0.42;
      this._lanternMats[i].emissiveIntensity = base + Math.sin(time * 2.8 + i * 1.1) * 0.16;
    }
    for (const beam of this._sunbeams) {
      const ph = beam.userData.phase || 0;
      beam.material.opacity = 0.065 + (0.5 + 0.5 * Math.sin(time * 1.05 + ph)) * 0.045;
    }
  }

  _updateBeachCharacters(dt, time) {
    // 1. 🍨 Eis-Bella (freundliches Atmen, Nicken & Winken)
    if (this._bella) {
      const { bodyPivot, headPivot, armL, armR } = this._bella;
      bodyPivot.position.y = Math.sin(time * 2.2) * 0.012;
      headPivot.rotation.y = Math.sin(time * 1.35) * 0.14;
      headPivot.rotation.z = Math.sin(time * 1.9) * 0.05;

      if (this._bellaWaveTimer > 0) {
        this._bellaWaveTimer = Math.max(0, this._bellaWaveTimer - dt);
        armL.rotation.z = 2.15 + Math.sin(time * 14) * 0.38;
        armR.rotation.z = -0.35 + Math.sin(time * 10) * 0.18;
      } else {
        armL.rotation.z = lerp(armL.rotation.z, 0.12 + Math.sin(time * 2.0) * 0.06, 1 - Math.exp(-7 * dt));
        armR.rotation.z = lerp(armR.rotation.z, -0.15 + Math.cos(time * 1.8) * 0.08, 1 - Math.exp(-7 * dt));
      }
    }

    // 2. 🦀 Kleine rote Holz-Krabbe (lustiges Scheren-Wackeln & seitliches Tippeln!)
    if (this._crab) {
      const { group, bodyPivot, clawL, clawR, baseX } = this._crab;
      let hopY = 0;
      let clawSpeed = 5.2;
      let clawAmp = 0.24;

      if (this._crabHopTimer > 0) {
        this._crabHopTimer = Math.max(0, this._crabHopTimer - dt);
        hopY = Math.abs(Math.sin(this._crabHopTimer * Math.PI * 3.5)) * 0.16;
        clawSpeed = 16;
        clawAmp = 0.42;
      } else if (this.mischiefState === 'crab') {
        hopY = Math.abs(Math.sin(time * 5.4)) * 0.065;
        clawSpeed = 12;
        clawAmp = 0.38;
      }

      group.position.x = baseX + Math.sin(time * 1.8) * 0.08;
      bodyPivot.position.y = 0.12 + hopY;
      bodyPivot.rotation.z = Math.sin(time * 5.2) * 0.06;
      clawL.rotation.z = 0.18 + Math.sin(time * clawSpeed) * clawAmp;
      clawR.rotation.z = -0.18 - Math.sin(time * clawSpeed + 0.6) * clawAmp;
    }

    // 3. 🕊️ Freche weiße Holz-Möwe auf dem Steg-Pfosten
    if (this._seagull) {
      const { bodyPivot, headPivot, wingL, wingR } = this._seagull;
      let hopY = 0;
      let flap = Math.sin(time * 2.2) * 0.06;

      if (this._seagullFlapTimer > 0) {
        this._seagullFlapTimer = Math.max(0, this._seagullFlapTimer - dt);
        hopY = Math.abs(Math.sin(this._seagullFlapTimer * Math.PI * 4)) * 0.18;
        flap = Math.sin(time * 20) * 0.85;
      } else if (this.mischiefState === 'seagull') {
        hopY = Math.abs(Math.sin(time * 5.2)) * 0.08;
        flap = Math.sin(time * 15) * 0.68;
      }

      bodyPivot.position.y = hopY;
      headPivot.rotation.y = Math.sin(time * 2.8) * 0.28;
      headPivot.rotation.z = Math.sin(time * 3.4) * 0.14;
      wingL.rotation.z = 0.18 + flap;
      wingR.rotation.z = -0.18 - flap;
    }
  }

  _updateStageProps(dt, time) {
    // 1. Puls-Halos der aktiven Strand-Station
    const halos = [this._castleHalo, this._shellsHalo, this._iceCreamHalo];
    for (const halo of halos) {
      if (halo && halo.visible) {
        const pulse = 1 + Math.sin(time * 3.5) * 0.07;
        halo.scale.setScalar(pulse);
        halo.material.opacity = 0.38 + (0.5 + 0.5 * Math.sin(time * 3.5)) * 0.34;
      }
    }

    // 2. Wachsende Sandburg: Pop-In & flatternde Fähnchen!
    if (this._castleTowersGroup && this._castleTowersGroup.visible) {
      if (this._castlePopTimer > 0) {
        this._castlePopTimer = Math.max(0, this._castlePopTimer - dt);
        const u = 1 - this._castlePopTimer / 0.56;
        const b = 1 + Math.sin(u * Math.PI) * 0.26;
        this._castleTowersGroup.scale.set(b, u < 0.25 ? lerp(0.25, 1.15, u / 0.25) : b, b);
      } else {
        this._castleTowersGroup.scale.setScalar(1);
      }
      for (const flag of this._castleFlags) {
        const ph = flag.userData.phase || 0;
        flag.rotation.y = Math.sin(time * 5.2 + ph) * 0.26;
      }
    }

    // 3. Glitzernde Perlmutt-Muscheln am Ufer
    if (this._pearlShellsGroup && this._pearlShellsGroup.visible) {
      if (this._shellsPopTimer > 0) {
        this._shellsPopTimer = Math.max(0, this._shellsPopTimer - dt);
        const u = 1 - this._shellsPopTimer / 0.5;
        const b = 1 + Math.sin(u * Math.PI) * 0.24;
        this._pearlShellsGroup.scale.setScalar(b);
      } else {
        this._pearlShellsGroup.scale.setScalar(1);
      }
      for (const item of this._pearlShellItems) {
        const ph = item.userData.phase || 0;
        item.position.y = 0.03 + (this.step === 1 ? (0.5 + 0.5 * Math.sin(time * 3.6 + ph)) * 0.045 : 0);
      }
    }

    // 4. Belohnungs-Eis & Muschel-Box bei Schritt 3
    if (this._rewardIceCreamGroup && this._rewardIceCreamGroup.visible) {
      if (this._rewardPopTimer > 0) {
        this._rewardPopTimer = Math.max(0, this._rewardPopTimer - dt);
        const u = 1 - this._rewardPopTimer / 0.55;
        const b = 1 + Math.sin(u * Math.PI) * 0.28;
        this._rewardIceCreamGroup.scale.setScalar(b);
        if (this._shellBoxGroup) this._shellBoxGroup.scale.setScalar(b);
      } else {
        this._rewardIceCreamGroup.scale.setScalar(1);
        if (this._shellBoxGroup) this._shellBoxGroup.scale.setScalar(1);
      }
    }

    // Kontinuierliche goldene Funkel-Partikel bei Abschluss
    if (this.step >= this.maxSteps) {
      this._doneSparkleTimer -= dt;
      if (this._doneSparkleTimer <= 0) {
        this._doneSparkleTimer = 0.65;
        this._spawnBurst(new THREE.Vector3(2.86, 1.32, -0.68), 'sparkle', 3);
      }
    }
  }

  _updateMischiefScheduling(dt) {
    // Überraschung 1 ('crab'): kurz nach Schritt 1 ODER nach 5.4s Erkundung
    if (!this._crabTriggered && !this._crabQueued && this.mischiefState === null) {
      if (this._crabTriggerDelay >= 0) {
        this._crabTriggerDelay -= dt;
        if (this._crabTriggerDelay <= 0) {
          this._crabTriggerDelay = -1;
          this._crabQueued = true;
          this._routePetTo('crabSpot');
        }
      } else if (this._elapsed >= this._crabFallbackTime) {
        this._crabQueued = true;
        this._routePetTo('crabSpot');
      }
    }

    // Überraschung 2 ('seagull'): kurz nach Schritt 2 (wenn keine andere Überraschung aktiv ist)
    if (!this._seagullTriggered && !this._seagullQueued && this.mischiefState === null && this._seagullTriggerDelay >= 0) {
      this._seagullTriggerDelay -= dt;
      if (this._seagullTriggerDelay <= 0) {
        this._seagullTriggerDelay = -1;
        this._seagullQueued = true;
        this._routePetTo('seagullSpot');
      }
    }
  }

  _updateCompanionPet(dt, time) {
    if (!this.petMesh) return;
    const ai = this._petAI;
    const wp = WAYPOINTS[ai.targetKey] || WAYPOINTS.beachStart;

    const dx = wp.x - ai.x;
    const dz = wp.z - ai.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.16) {
      const moveSpeed = this._crabQueued || this._seagullQueued || ai.wayQueue.length > 0 ? 1.95 : 1.42;
      const stepDist = Math.min(dist, moveSpeed * dt);
      ai.x += (dx / dist) * stepDist;
      ai.z += (dz / dist) * stepDist;
      const desiredYaw = Math.atan2(dx, dz);
      ai.yaw = lerpAngle(ai.yaw, desiredYaw, 1 - Math.exp(-8.5 * dt));
      ai.speed = moveSpeed;
      ai.state = 'walk';
      ai.tailMood = 'happy';
      ai.earMood = 'forward';
      ai.lookTarget.set(wp.x, this._getGroundY(wp.x, wp.z) + 0.55, wp.z);
    } else if (ai.wayQueue.length > 0) {
      ai.targetKey = ai.wayQueue.shift();
      ai.speed = 1.25;
    } else {
      ai.speed = 0;
      const [lookX, lookY, lookZ] = wp.lookAt;
      const desiredYaw = Math.atan2(lookX - ai.x, lookZ - ai.z);
      ai.yaw = lerpAngle(ai.yaw, desiredYaw, 1 - Math.exp(-6.5 * dt));
      ai.lookTarget.set(lookX, lookY, lookZ);

      if (this._crabQueued && ai.targetKey === 'crabSpot') {
        this._activateCrabMischief();
      } else if (this._seagullQueued && ai.targetKey === 'seagullSpot') {
        this._activateSeagullMischief();
      } else if (this.mischiefState === 'crab') {
        ai.state = Math.sin(time * 2.5) > 0.2 ? 'sniff' : 'sit';
        ai.tailMood = 'questionMark';
        ai.earMood = 'curious';
        ai.pupilScale = 1.3;
      } else if (this.mischiefState === 'seagull') {
        ai.state = Math.sin(time * 2.3) > 0 ? 'standup' : 'binky';
        ai.tailMood = 'wagFast';
        ai.earMood = 'forward';
        ai.pupilScale = 1.36;
      } else {
        if (ai.jumpTimer <= 0) {
          ai.state = ai.targetKey === 'castleSpot' || ai.targetKey === 'shellSpot' ? 'sniff' : 'idle';
          ai.pupilScale = 1.08;
        }
        ai.waitTimer -= dt;
        if (ai.waitTimer <= 0) {
          const roamKeys = ['castleSpot', 'towelSpot', 'shellSpot', 'iceCreamSpot', 'pierMid'];
          const idx = roamKeys.indexOf(ai.targetKey);
          const nextKey = roamKeys[(idx + 1) % roamKeys.length];
          this._routePetTo(nextKey);
          ai.waitTimer = 2.6 + (idx % 3) * 0.7;
        }
      }
    }

    const groundY = this._getGroundY(ai.x, ai.z);
    let jumpY = 0;
    if (ai.jumpTimer > 0) {
      ai.jumpTimer = Math.max(0, ai.jumpTimer - dt);
      const u = 1 - ai.jumpTimer / Math.max(0.01, ai.jumpDuration);
      jumpY = Math.sin(u * Math.PI) * ai.jumpHeight;
      if (ai.speed < 0.05) {
        ai.state = 'binky';
      }
    }

    this.petMesh.update(
      dt,
      time,
      {
        x: ai.x,
        y: groundY,
        z: ai.z,
        jumpY,
        yaw: ai.yaw,
        state: ai.state,
        speed: ai.speed,
        tailMood: ai.tailMood,
        earMood: ai.earMood,
        pupilScale: ai.pupilScale,
        accessory: this.petData?.accessory ?? null
      },
      ai.lookTarget
    );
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
      p.mesh.position.y = Math.max(0.04, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.y += p.spin * dt;
      p.mesh.rotation.x += p.spin * 0.55 * dt;
      p.mesh.scale.setScalar(p.startScale * (1 - u * 0.4));
      p.mat.opacity = p.startOpacity * (1 - u);
    }
  }

  // --- Vollständiges, idempotentes Dispose (0 GPU-Leaks!) ---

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
      this._particleShared.dropGeo?.dispose();
      this._particleShared.sandGeo?.dispose();
      this._particleShared = null;
    }

    if (this.petMesh) {
      this.petMesh.dispose();
      this.petMesh = null;
    }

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

    this._oceanTex = null;
    this._oceanMat = null;
    this._foamWaves = [];
    this._waterGlints = [];
    this._palms = [];
    this._sunbeams = [];
    this._lanternMats = [];
    this._bella = null;
    this._crab = null;
    this._seagull = null;
    this._castleTowersGroup = null;
    this._castleFlags = [];
    this._castleHalo = null;
    this._pearlShellsGroup = null;
    this._pearlShellItems = [];
    this._shellsHalo = null;
    this._iceCreamHalo = null;
    this._rewardIceCreamGroup = null;
    this._shellBoxGroup = null;
    this._particleGroup = null;
  }
}
