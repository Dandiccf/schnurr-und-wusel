import * as THREE from '../../../vendor/three.module.min.js';
import { PetMesh } from '../petMesh.js?v=31';
import {
  createFeltTexture,
  createFeltBumpMap,
  createWallpaperTexture,
  createWoodFloorTexture,
  createSoftShadowTexture
} from '../textures.js';
import {
  tagTree,
  setShadows,
  disposeObject3D
} from '../house/houseHelpers.js?v=31';

// --- Kleine Mathe-Helfer ---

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

// --- Prozedurale Bäckerei-Texturen (warm, haptisch, 100% eigenständig entsorgbar) ---

function createBakeryTileTexture() {
  const pair = safeCreateCanvas(512, 512);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Warme helle Mörtelfugen
  ctx.fillStyle = '#d8c2a3';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const cell = 512 / tiles;
  const grout = 6;
  let seed = 7319;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const isTerracotta = (row + col) % 2 === 1;
      const x = col * cell + grout * 0.5;
      const y = row * cell + grout * 0.5;
      const w = cell - grout;
      const h = cell - grout;

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      if (isTerracotta) {
        grad.addColorStop(0, '#ecc9a2');
        grad.addColorStop(0.55, '#e2b88d');
        grad.addColorStop(1, '#d6a678');
      } else {
        grad.addColorStop(0, '#fbf3e2');
        grad.addColorStop(0.55, '#f5e8d1');
        grad.addColorStop(1, '#ebd9bd');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, 9);
      } else {
        ctx.rect(x, y, w, h);
      }
      ctx.fill();

      // Sanfte handglasierte Keramik-Sprenkel
      for (let i = 0; i < 28; i++) {
        const sx = x + 8 + rand() * (w - 16);
        const sy = y + 8 + rand() * (h - 16);
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 250, 240, 0.2)' : 'rgba(150, 108, 70, 0.11)';
        ctx.beginPath();
        ctx.arc(sx, sy, 1 + rand() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sanfter Glanzrand innen
      ctx.strokeStyle = 'rgba(255, 252, 244, 0.38)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 7);
      } else {
        ctx.rect(x + 3, y + 3, w - 6, h - 6);
      }
      ctx.stroke();
    }
  }

  return makeCanvasTex(canvas, { repeatX: 3.4, repeatY: 2.5, repeat: true });
}

function createPretzelPaintingTexture() {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Creme-Pergament Hintergrund
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#fdf5e3');
  bg.addColorStop(1, '#f2e0be');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Zarter Innenrahmen
  ctx.strokeStyle = '#d39d62';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 228, 228);

  // Warme goldene Brezel in der Mitte
  ctx.save();
  ctx.translate(128, 118);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Schatten unter der Brezel
  ctx.strokeStyle = 'rgba(110, 62, 26, 0.22)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(-48, 42);
  ctx.bezierCurveTo(-76, -12, -38, -68, 0, -56);
  ctx.bezierCurveTo(38, -68, 76, -12, 48, 42);
  ctx.bezierCurveTo(22, 62, -22, 62, -48, 42);
  ctx.stroke();

  // Brezel-Bogen (Laugenbraun)
  ctx.strokeStyle = '#b9692c';
  ctx.lineWidth = 19;
  ctx.beginPath();
  ctx.moveTo(-44, 34);
  ctx.bezierCurveTo(-78, -14, -40, -68, 0, -56);
  ctx.bezierCurveTo(40, -68, 78, -14, 44, 34);
  ctx.bezierCurveTo(18, 56, -18, 56, -44, 34);
  ctx.stroke();

  // Gekreuzte Brezel-Ärmchen
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-44, 30);
  ctx.quadraticCurveTo(-8, -8, 36, -34);
  ctx.moveTo(44, 30);
  ctx.quadraticCurveTo(8, -8, -36, -34);
  ctx.stroke();

  // Heller Backglanz
  ctx.strokeStyle = '#df9551';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -14, 46, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Grobe Salzkörnchen
  ctx.fillStyle = '#fff9ee';
  const salts = [
    [-36, -24], [-14, -52], [18, -50], [38, -18],
    [-26, 20], [28, 22], [0, 38], [6, -6]
  ];
  for (const [sx, sy] of salts) {
    ctx.fillRect(sx - 2.5, sy - 2.5, 5, 5);
  }
  ctx.restore();

  // Titel unten
  ctx.fillStyle = '#6c3e1c';
  ctx.font = 'bold 26px "Trebuchet MS", "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Bäckerei Krümel', 128, 212);

  return makeCanvasTex(canvas, { repeat: false });
}

function createBakeryChalkboardTexture() {
  const pair = safeCreateCanvas(256, 192);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Warme dunkle Schiefertafel
  ctx.fillStyle = '#33463c';
  ctx.fillRect(0, 0, 256, 192);

  // Zarte Kreide-Rahmenlinie
  ctx.strokeStyle = 'rgba(255, 246, 224, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 232, 168);

  // Kleiner Pfoten-Keks in Kreide-Gold
  ctx.fillStyle = '#f6d28b';
  ctx.beginPath();
  ctx.arc(128, 56, 13, 0, Math.PI * 2);
  ctx.fill();
  for (const [dx, dy] of [[-15, -14], [0, -20], [15, -14]]) {
    ctx.beginPath();
    ctx.arc(128 + dx, 56 + dy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 24px "Trebuchet MS", "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Heute frisch:', 128, 108);

  ctx.fillStyle = '#ffd584';
  ctx.font = 'bold 26px "Trebuchet MS", "Nunito", sans-serif';
  ctx.fillText('Pfoten-Kekse!', 128, 144);

  return makeCanvasTex(canvas, { repeat: false });
}

function createWindowSkyTexture() {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Sonniger Morgenhimmel-Verlauf
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#78c3f2');
  sky.addColorStop(0.62, '#bfe6fb');
  sky.addColorStop(1, '#fff3cf');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 256);

  // Warme strahlende Sonne
  const sunGrad = ctx.createRadialGradient(188, 62, 10, 188, 62, 62);
  sunGrad.addColorStop(0, '#fff7c2');
  sunGrad.addColorStop(0.45, 'rgba(255, 224, 126, 0.72)');
  sunGrad.addColorStop(1, 'rgba(255, 224, 126, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(188, 62, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffe999';
  ctx.beginPath();
  ctx.arc(188, 62, 22, 0, Math.PI * 2);
  ctx.fill();

  // Flauschige Stop-Motion-Wölkchen
  const drawCloud = (cx, cy, s) => {
    ctx.fillStyle = 'rgba(255, 252, 245, 0.94)';
    for (const [dx, dy, r] of [[-24, 6, 18], [0, -4, 24], [24, 6, 17], [6, 10, 18]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  drawCloud(76, 86, 0.95);
  drawCloud(164, 134, 0.72);

  // Sanfter grüner Hügel unten am Horizont
  ctx.fillStyle = '#92ca6e';
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(0, 210);
  ctx.quadraticCurveTo(92, 176, 176, 206);
  ctx.quadraticCurveTo(222, 220, 256, 198);
  ctx.lineTo(256, 256);
  ctx.closePath();
  ctx.fill();

  return makeCanvasTex(canvas, { repeat: false });
}

function createFlourDustTexture() {
  const pair = safeCreateCanvas(128, 128);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(255, 251, 242, 0.85)');
  g.addColorStop(0.55, 'rgba(252, 246, 232, 0.45)');
  g.addColorStop(1, 'rgba(252, 246, 232, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  return makeCanvasTex(canvas, { repeat: false });
}

// --- Haupt-Klasse: 3D-Innenraum-Bühne „🥐 Bäckerei Krümel“ ---

const STEP_META = [
  {
    stepTitle: 'Teig ausrollen',
    stepHint: 'Klick auf den Teig am Backtisch, um ihn schön flach auszurollen!',
    stepCta: '🪵 Teig ausrollen'
  },
  {
    stepTitle: 'Pfoten-Kekse ausstechen',
    stepHint: 'Klick auf den ausgerollten Teig, um 3 süße Pfoten-Kekse auszustechen!',
    stepCta: '🐾 Kekse ausstechen'
  },
  {
    stepTitle: 'Ab in den Steinofen!',
    stepHint: 'Klick auf das Backblech oder den warmen Steinofen, um die Kekse zu backen!',
    stepCta: '🔥 Im Ofen backen'
  },
  {
    stepTitle: 'Ofenfrisch fertig!',
    stepHint: 'Mmmh, es duftet herrlich! Bäcker Bruno hat euer Keks-Körbchen bereitgestellt.',
    stepCta: '🧺 Fertig gebacken!'
  }
];

const WAYPOINTS = {
  tableFront: { x: 0.15, z: 0.92, lookAt: [-0.1, 1.0, -0.65] },
  flourSack: { x: -1.52, z: 1.24, lookAt: [-2.35, 0.48, 1.05] },
  pastryCase: { x: 1.72, z: -0.35, lookAt: [2.35, 1.02, -1.85] },
  sunnySpot: { x: 1.38, z: 1.48, lookAt: [0.55, 1.85, -3.0] },
  ovenWarmth: { x: -1.85, z: -0.35, lookAt: [-2.8, 0.92, -2.2] }
};

export class BakeryOutingScene {
  constructor({ onStateChange = null, onSound = null } = {}) {
    this.onStateChange = typeof onStateChange === 'function' ? onStateChange : null;
    this.onSound = typeof onSound === 'function' ? onSound : null;

    this.root = null;
    this.petMesh = null;
    this.petData = null;
    this.petName = 'Dein Tier';

    // Eigene Ressourcen zum verlustfreien Dispose
    this._ownedTextures = [];
    this._dirLight = null;
    this._disposed = false;

    // Back-Fortschritt & Schabernack-Status
    this.step = 0;
    this.maxSteps = 3;
    this.mischiefState = null; // null | 'flour' | 'pastry'
    this.mischiefResolvedCount = 0;
    this.bonusCoins = 0;

    // Interne Schabernack-Trigger
    this._elapsed = 0;
    this._flourQueued = false;
    this._flourTriggered = false;
    this._flourTriggerTime = 4.6;
    this._pastryQueued = false;
    this._pastryTriggered = false;
    this._pastryTriggerDelay = -1;

    // 3D-Animations-Referenzen
    this._bruno = null;
    this._brunoCheerTimer = 0;
    this._ovenGlowMat = null;
    this._ovenFlames = [];
    this._ovenBakeBoost = 0;
    this._buntingFlags = [];
    this._rollingPinGroup = null;
    this._rollingAnimTimer = 0;
    this._tableHaloMesh = null;
    this._tableStages = null;
    this._cutoutMarkers = [];
    this._stagePopTimer = 0;
    this._flourNoseGroup = null;

    // Partikel-Pools (Dampf, Mehlwolke, Glitzer/Herzen)
    this._steamPuffs = [];
    this._steamSpawnTimer = 0;
    this._particles = [];
    this._particleShared = null;
    this._doneSparkleTimer = 0;

    // Begleit-Tier-KI
    this._petAI = {
      x: 0.45,
      z: 1.45,
      yaw: Math.PI * 0.85,
      targetKey: 'tableFront',
      waitTimer: 1.2,
      speed: 0,
      jumpTimer: 0,
      jumpDuration: 0.65,
      jumpHeight: 0.48,
      state: 'idle',
      tailMood: 'happy',
      earMood: 'forward',
      pupilScale: 1.05,
      lookTarget: new THREE.Vector3(-0.1, 1.0, -0.65)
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
      pos: [0, 5.1, 7.6],
      target: [0, 1.15, -0.55],
      fov: 40
    };
  }

  getState() {
    const clampedStep = clamp(this.step, 0, this.maxSteps);
    const meta = STEP_META[clampedStep] || STEP_META[0];
    const done = clampedStep >= this.maxSteps;

    let mischief = null;
    if (this.mischiefState === 'flour') {
      mischief = {
        kind: 'flour',
        petName: this.petName,
        text: 'Hatschi! Mehl auf der Nase!! 🐾☁️',
        actionLabel: '✨ Mehl abstauben! (+6 🪙)'
      };
    } else if (this.mischiefState === 'pastry') {
      mischief = {
        kind: 'pastry',
        petName: this.petName,
        text: 'Mmmh… nur ein klitzekleines Hörnchen? 🥐',
        actionLabel: '🥐 Kostprobe geben! (+6 🪙)'
      };
    }

    return {
      step: clampedStep,
      maxSteps: this.maxSteps,
      done,
      stepTitle: meta.stepTitle,
      stepHint: meta.stepHint,
      stepCta: meta.stepCta,
      mischief,
      mischiefResolvedCount: this.mischiefResolvedCount,
      bonusCoins: this.bonusCoins,
      stars: clampedStep
    };
  }

  init(petData = null) {
    if (this.root) {
      this.dispose();
    }
    this._disposed = false;

    this.petData = petData && typeof petData === 'object'
      ? { ...petData }
      : {
          id: 'bakery-pet',
          name: 'Mimi',
          species: 'cat',
          coat: '#e88b3c',
          secondary: '#fff0d8',
          stripe: '#a84d1e'
        };
    this.petName = this.petData.name || 'Dein Tier';

    // Zustände frisch zurücksetzen
    this.step = 0;
    this.mischiefState = null;
    this.mischiefResolvedCount = 0;
    this.bonusCoins = 0;
    this._elapsed = 0;
    this._flourQueued = false;
    this._flourTriggered = false;
    this._flourTriggerTime = 4.6;
    this._pastryQueued = false;
    this._pastryTriggered = false;
    this._pastryTriggerDelay = -1;
    this._brunoCheerTimer = 0.6;
    this._rollingAnimTimer = 0;
    this._ovenBakeBoost = 0;
    this._stagePopTimer = 0;
    this._steamPuffs = [];
    this._particles = [];
    this._buntingFlags = [];
    this._ovenFlames = [];
    this._cutoutMarkers = [];

    this.root = new THREE.Group();
    this.root.name = 'BakeryOutingScene';

    // Gemeinsame warme Materialien (Holzspielzeug & Stop-Motion-Filz)
    this._mats = this._createSharedMaterials();

    // 1. Beleuchtung (strikt 3 leichte Lichter, 0 PointLights!)
    this._buildLights();

    // 2. Puppenhaus-Diorama-Raum (9 × 6.4 m, offen nach +Z)
    this._buildRoomArchitecture();

    // 3. Requisiten
    this._buildStoneOven();
    this._buildPastryCounter();
    this._buildBakingTable();
    this._buildFlourSack();
    this._buildBakerBruno();

    // 4. Partikel-Container (Dampf + Mehlwolke + Glitzer/Herzen)
    this._buildParticleSystem();

    // 5. Echtes 3D-Begleit-Tier (PetMesh)
    this._buildCompanionPet();

    this._syncBakingStageVisuals(false);
    this._emitStateChange({ event: 'init' });
    return this.root;
  }

  _createSharedMaterials() {
    const feltBump = createFeltBumpMap();
    const woodTex = createWoodFloorTexture();
    const tileTex = this._trackTex(createBakeryTileTexture());
    const wallTex = createWallpaperTexture('#f7e7bf');

    return {
      floorTile: new THREE.MeshStandardMaterial({
        map: tileTex,
        color: tileTex ? '#ffffff' : '#f0dec0',
        roughness: 0.72,
        metalness: 0.02
      }),
      wallButter: new THREE.MeshStandardMaterial({
        map: wallTex,
        color: '#fff6de',
        roughness: 0.9,
        metalness: 0.0
      }),
      woodLight: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#e5bc86',
        roughness: 0.74,
        metalness: 0.02
      }),
      woodWarm: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#c98e54',
        roughness: 0.72,
        metalness: 0.02
      }),
      woodDark: new THREE.MeshStandardMaterial({
        color: '#8c562c',
        roughness: 0.78,
        metalness: 0.02
      }),
      creamTrim: new THREE.MeshStandardMaterial({
        color: '#fbf2df',
        roughness: 0.8,
        metalness: 0.0
      }),
      stonePlaster: new THREE.MeshStandardMaterial({
        color: '#efe2cb',
        bumpMap: feltBump,
        bumpScale: 0.018,
        roughness: 0.92
      }),
      brickTerracotta: new THREE.MeshStandardMaterial({
        color: '#c66f4b',
        bumpMap: feltBump,
        bumpScale: 0.02,
        roughness: 0.88
      }),
      ironDark: new THREE.MeshStandardMaterial({
        color: '#433b37',
        roughness: 0.52,
        metalness: 0.42
      }),
      ceramicBlue: new THREE.MeshStandardMaterial({
        color: '#7da8c4',
        roughness: 0.34,
        metalness: 0.05
      }),
      ceramicCream: new THREE.MeshStandardMaterial({
        color: '#fdf6e8',
        roughness: 0.32,
        metalness: 0.04
      }),
      copper: new THREE.MeshStandardMaterial({
        color: '#d6884c',
        roughness: 0.34,
        metalness: 0.58
      }),
      doughRaw: new THREE.MeshPhysicalMaterial({
        color: '#f5dfae',
        bumpMap: feltBump,
        bumpScale: 0.014,
        roughness: 0.78,
        sheen: 0.35,
        sheenRoughness: 0.8,
        sheenColor: new THREE.Color('#fff7e2')
      }),
      pastryGolden: new THREE.MeshStandardMaterial({
        color: '#d88b3a',
        roughness: 0.52,
        metalness: 0.04
      }),
      pastryCrust: new THREE.MeshStandardMaterial({
        color: '#b86624',
        roughness: 0.56,
        metalness: 0.04
      }),
      cookieBaked: new THREE.MeshStandardMaterial({
        color: '#d68f42',
        roughness: 0.55,
        metalness: 0.03,
        emissive: new THREE.Color('#5a2d08'),
        emissiveIntensity: 0.1
      }),
      chocoGlaze: new THREE.MeshStandardMaterial({
        color: '#5a321a',
        roughness: 0.34,
        metalness: 0.06
      }),
      feltRed: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#df6458', '#ba483d', false),
        bumpMap: feltBump,
        bumpScale: 0.025,
        roughness: 0.9,
        sheen: 0.55,
        sheenRoughness: 0.75,
        sheenColor: new THREE.Color('#ffdcd4')
      }),
      feltFlourSack: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#f4e9d3', '#dfd0b4', false),
        bumpMap: feltBump,
        bumpScale: 0.028,
        roughness: 0.92,
        sheen: 0.45,
        sheenRoughness: 0.85,
        sheenColor: new THREE.Color('#fffbf0')
      }),
      glassCase: new THREE.MeshPhysicalMaterial({
        color: '#eef8ff',
        roughness: 0.08,
        metalness: 0.02,
        transparent: true,
        opacity: 0.28,
        depthWrite: false
      }),
      shadowDisc: new THREE.MeshBasicMaterial({
        map: createSoftShadowTexture(),
        transparent: true,
        opacity: 0.5,
        depthWrite: false
      }),
      flourWhite: new THREE.MeshStandardMaterial({
        color: '#fffbf2',
        roughness: 0.95
      })
    };
  }

  _buildLights() {
    // Maximal 3 leichte Lichter in this.root (iPad 60 FPS Budget!)
    const ambient = new THREE.AmbientLight('#fff1d6', 0.64);
    const hemi = new THREE.HemisphereLight('#fff8e6', '#d8a678', 0.68);
    const dir = new THREE.DirectionalLight('#ffefd0', 1.42);
    dir.position.set(4.2, 7.2, 4.6);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 1.0;
    dir.shadow.camera.far = 18.0;
    dir.shadow.camera.left = -5.4;
    dir.shadow.camera.right = 5.4;
    dir.shadow.camera.top = 4.8;
    dir.shadow.camera.bottom = -4.2;
    dir.shadow.bias = -0.0005;
    dir.shadow.normalBias = 0.025;

    dir.target.position.set(0, 0.8, -0.6);
    this._dirLight = dir;

    this.root.add(ambient, hemi, dir, dir.target);
  }

  _buildRoomArchitecture() {
    const room = new THREE.Group();
    room.name = 'BakeryRoom';

    // Holz-Sockelplatte (Puppenhaus-Bühnenfundament 9.4 × 6.8 m)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.24, 6.8),
      this._mats.woodWarm
    );
    plinth.position.set(0, -0.14, 0);
    room.add(plinth);

    // Schachbrett-Fliesenboden (9.0 × 6.4 m, x: -4.5..4.5, z: -3.2..3.2)
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.06, 6.4),
      this._mats.floorTile
    );
    floor.position.set(0, -0.03, 0);
    floor.receiveShadow = true;
    room.add(floor);

    // Creme-buttergelbe Rückwand + linke & rechte Seitenwand (offen nach +Z)
    const wallH = 3.95;
    const wallT = 0.22;

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.22, wallH, wallT),
      this._mats.wallButter
    );
    backWall.position.set(0, wallH * 0.5, -3.2 - wallT * 0.5);
    room.add(backWall);

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, wallH, 6.4),
      this._mats.wallButter
    );
    leftWall.position.set(-4.5 - wallT * 0.5, wallH * 0.5, 0);
    room.add(leftWall);

    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, wallH, 6.4),
      this._mats.wallButter
    );
    rightWall.position.set(4.5 + wallT * 0.5, wallH * 0.5, 0);
    room.add(rightWall);

    // Gemütliche Holz-Wandvertäfelung (Wainscoting) unten + Sockelleisten
    const wainscotH = 1.02;
    const backWain = new THREE.Mesh(
      new THREE.BoxGeometry(8.98, wainscotH, 0.06),
      this._mats.woodLight
    );
    backWain.position.set(0, wainscotH * 0.5, -3.17);
    const backRail = new THREE.Mesh(
      new THREE.BoxGeometry(9.02, 0.08, 0.1),
      this._mats.woodWarm
    );
    backRail.position.set(0, wainscotH + 0.02, -3.15);
    const backBase = new THREE.Mesh(
      new THREE.BoxGeometry(9.02, 0.14, 0.1),
      this._mats.creamTrim
    );
    backBase.position.set(0, 0.07, -3.15);
    room.add(backWain, backRail, backBase);

    for (const side of [-1, 1]) {
      const wx = side * 4.47;
      const sideWain = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, wainscotH, 6.38),
        this._mats.woodLight
      );
      sideWain.position.set(wx, wainscotH * 0.5, 0);
      const sideRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.08, 6.4),
        this._mats.woodWarm
      );
      sideRail.position.set(side * 4.45, wainscotH + 0.02, 0);
      const sideBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.14, 6.4),
        this._mats.creamTrim
      );
      sideBase.position.set(side * 4.45, 0.07, 0);
      room.add(sideWain, sideRail, sideBase);

      // Warme Puppenhaus-Holzpfosten vorn an den offenen Seitenkanten
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, wallH + 0.12, 0.24),
        this._mats.woodWarm
      );
      post.position.set(side * 4.61, wallH * 0.5, 3.22);
      room.add(post);
    }

    // Deckenbalken / Gesims oben
    const topBackBeam = new THREE.Mesh(
      new THREE.BoxGeometry(9.46, 0.22, 0.3),
      this._mats.woodWarm
    );
    topBackBeam.position.set(0, wallH + 0.04, -3.22);
    const topFrontBeam = new THREE.Mesh(
      new THREE.BoxGeometry(9.46, 0.16, 0.22),
      this._mats.woodWarm
    );
    topFrontBeam.position.set(0, wallH + 0.44, 2.95);
    room.add(topBackBeam, topFrontBeam);

    // --- Großes sonniges Sprossenfenster an der Rückwand ---
    this._buildSunnyWindow(room, 0.72, 2.28, -3.14);

    // --- Bunte Wimpelkette unter der Decke ---
    this._buildBuntingGarland(room);

    // --- Gerahmtes Brezel-Wandbild (Rückwand links-mitte) ---
    this._buildPretzelPainting(room, -1.68, 2.42, -3.14);

    // --- Gemütliches Wandregal rechts & Kreidetafel links ---
    this._buildSideDecor(room);

    setShadows(room, true, true);
    // Keine Schatten auf Boden-Unterseite oder transparente Strahlen werfen
    floor.castShadow = false;
    this.root.add(room);
  }

  _buildSunnyWindow(parent, wx, wy, wz) {
    const win = new THREE.Group();
    win.name = 'BakerySunnyWindow';
    win.position.set(wx, wy, wz);

    const winW = 2.48;
    const winH = 1.62;

    // Himmel- & Sonnen-Backdrop
    const skyTex = this._trackTex(createWindowSkyTexture());
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      color: skyTex ? '#ffffff' : '#9ed7f8'
    });
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.16, winH - 0.16), skyMat);
    skyPlane.position.z = 0.02;
    win.add(skyPlane);

    // Cremeweißer Holz-Fensterrahmen
    const frameDepth = 0.14;
    const frameThick = 0.11;
    const topF = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.14, frameThick, frameDepth), this._mats.creamTrim);
    topF.position.set(0, winH * 0.5, 0.05);
    const botF = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.28, 0.12, 0.24), this._mats.creamTrim);
    botF.position.set(0, -winH * 0.5, 0.1);
    const leftF = new THREE.Mesh(new THREE.BoxGeometry(frameThick, winH, frameDepth), this._mats.creamTrim);
    leftF.position.set(-winW * 0.5, 0, 0.05);
    const rightF = new THREE.Mesh(new THREE.BoxGeometry(frameThick, winH, frameDepth), this._mats.creamTrim);
    rightF.position.set(winW * 0.5, 0, 0.05);
    win.add(topF, botF, leftF, rightF);

    // Sprossenkreuz (2 vertikal, 1 horizontal)
    for (const sx of [-winW * 0.17, winW * 0.17]) {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, winH - 0.12, 0.06), this._mats.creamTrim);
      vBar.position.set(sx, 0, 0.06);
      win.add(vBar);
    }
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(winW - 0.12, 0.05, 0.06), this._mats.creamTrim);
    hBar.position.set(0, 0.06, 0.06);
    win.add(hBar);

    // Zarte geraffte Filz-Vorhänge links & rechts
    const curtainMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#f2a596', '#d87e6e', true),
      bumpMap: createFeltBumpMap(),
      bumpScale: 0.02,
      roughness: 0.9,
      sheen: 0.5,
      sheenColor: new THREE.Color('#ffe5dc')
    });
    for (const side of [-1, 1]) {
      const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, winH + 0.18, 10), curtainMat);
      curtain.scale.set(1.0, 1.0, 0.45);
      curtain.position.set(side * (winW * 0.5 + 0.12), -0.02, 0.12);
      curtain.rotation.z = side * -0.05;
      win.add(curtain);
    }
    // Gardinenstange aus Holz
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, winW + 0.72, 10), this._mats.woodDark);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, winH * 0.5 + 0.12, 0.14);
    win.add(rod);

    // Kleiner Terrakotta-Blumentopf mit Gänseblümchen auf der Fensterbank
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.15, 12), this._mats.brickTerracotta);
    pot.position.set(0.74, -winH * 0.5 + 0.13, 0.13);
    const leafMat = new THREE.MeshStandardMaterial({ color: '#6ea85c', roughness: 0.8 });
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), leafMat);
    bush.position.set(0.74, -winH * 0.5 + 0.24, 0.13);
    const flowerMat = new THREE.MeshStandardMaterial({ color: '#fff6cc', roughness: 0.7 });
    const flowerCenterMat = new THREE.MeshStandardMaterial({ color: '#f3b73b', roughness: 0.6 });
    for (const [fx, fy, fz] of [[-0.05, 0.07, 0.06], [0.05, 0.09, 0.03], [0, 0.12, -0.02]]) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), flowerMat);
      fl.position.set(0.74 + fx, -winH * 0.5 + 0.24 + fy, 0.13 + fz);
      const fc = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), flowerCenterMat);
      fc.position.set(0.74 + fx, -winH * 0.5 + 0.25 + fy, 0.15 + fz);
      win.add(fl, fc);
    }
    win.add(pot, bush);

    // Zwei ganz weiche goldene Sonnenstrahl-Bänder (ohne Schatten)
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#ffe9a8',
      transparent: true,
      opacity: 0.075,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    for (const bx of [-0.42, 0.42]) {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 3.6), beamMat);
      beam.position.set(bx - 0.35, -0.95, 1.45);
      beam.rotation.set(-0.62, 0.18, 0.22);
      beam.castShadow = false;
      beam.receiveShadow = false;
      win.add(beam);
    }

    parent.add(win);
  }

  _buildBuntingGarland(parent) {
    const garland = new THREE.Group();
    garland.name = 'BakeryBunting';

    const flagColors = ['#f28c7d', '#f6cf65', '#88cbb2', '#8dbbe8', '#f5a9bc', '#f8e5b4'];
    const flagMats = flagColors.map(
      (hex) =>
        new THREE.MeshPhysicalMaterial({
          color: hex,
          roughness: 0.88,
          sheen: 0.45,
          sheenColor: new THREE.Color('#fff8ee'),
          side: THREE.DoubleSide
        })
    );

    const startX = -4.25;
    const endX = 4.25;
    const sag = 0.52;
    const baseY = 3.74;
    const baseZ = -2.42;

    // Geschwungene Kordel
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = lerp(startX, endX, u);
      const y = baseY - Math.sin(u * Math.PI) * sag;
      const z = baseZ + Math.sin(u * Math.PI) * 0.42;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const ropeGeo = new THREE.TubeGeometry(curve, 24, 0.016, 6, false);
    const rope = new THREE.Mesh(ropeGeo, this._mats.woodDark);
    garland.add(rope);

    // Dreieckige Wimpel-Geometrie (1× gemeinsam für alle 11 Wimpel)
    const triShape = new THREE.Shape();
    triShape.moveTo(-0.18, 0);
    triShape.lineTo(0.18, 0);
    triShape.lineTo(0, -0.34);
    triShape.closePath();
    const flagGeo = new THREE.ShapeGeometry(triShape);

    const count = 11;
    for (let i = 0; i < count; i++) {
      const u = (i + 1) / (count + 1);
      const p = curve.getPoint(u);
      const flag = new THREE.Mesh(flagGeo, flagMats[i % flagMats.length]);
      flag.position.copy(p);
      flag.rotation.x = 0.14;
      flag.userData.baseRotX = 0.14;
      flag.userData.phase = i * 0.65;
      garland.add(flag);
      this._buntingFlags.push(flag);
    }

    parent.add(garland);
  }

  _buildPretzelPainting(parent, px, py, pz) {
    const frameGroup = new THREE.Group();
    frameGroup.name = 'PretzelPainting';
    frameGroup.position.set(px, py, pz);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 1.12, 0.07),
      this._mats.woodWarm
    );
    const artTex = this._trackTex(createPretzelPaintingTexture());
    const artMat = new THREE.MeshStandardMaterial({
      map: artTex,
      color: artTex ? '#ffffff' : '#f5e4c2',
      roughness: 0.78
    });
    const canvasPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), artMat);
    canvasPlane.position.z = 0.04;

    frameGroup.add(frame, canvasPlane);
    parent.add(frameGroup);
  }

  _buildSideDecor(parent) {
    // Linke Wand: Bäckerei-Kreidetafel
    const boardGroup = new THREE.Group();
    boardGroup.position.set(-4.42, 2.22, 0.2);
    boardGroup.rotation.y = Math.PI / 2;

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.92, 0.07), this._mats.woodWarm);
    const chalkTex = this._trackTex(createBakeryChalkboardTexture());
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 0.76),
      new THREE.MeshStandardMaterial({
        map: chalkTex,
        color: chalkTex ? '#ffffff' : '#33463c',
        roughness: 0.88
      })
    );
    boardFace.position.z = 0.04;
    boardGroup.add(boardFrame, boardFace);
    parent.add(boardGroup);

    // Rechte Wand: Holz-Brotregal mit runden Brotlaiben, Honigtopf & Keramik-Kanne
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(4.24, 2.08, -0.55);
    shelfGroup.rotation.y = -Math.PI / 2;

    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.38), this._mats.woodWarm);
    shelfGroup.add(plank);
    for (const bx of [-0.62, 0.62]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.3), this._mats.woodDark);
      bracket.position.set(bx, -0.14, -0.02);
      shelfGroup.add(bracket);
    }

    // 2 runde rustikale Brotlaibe auf dem Regal
    for (const lx of [-0.52, -0.12]) {
      const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), this._mats.pastryCrust);
      loaf.scale.set(1.15, 0.68, 0.9);
      loaf.position.set(lx, 0.12, 0);
      shelfGroup.add(loaf);
    }
    // Honigtopf
    const honeyMat = new THREE.MeshStandardMaterial({ color: '#f0b63e', roughness: 0.32 });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.22, 12), honeyMat);
    jar.position.set(0.32, 0.15, 0);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), this._mats.feltRed);
    lid.position.set(0.32, 0.27, 0);
    // Blaue Keramik-Milchkanne
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.28, 12), this._mats.ceramicBlue);
    jug.position.set(0.62, 0.18, 0);
    shelfGroup.add(jar, lid, jug);

    parent.add(shelfGroup);
  }

  // --- Requisite 1: 🔥 Gemauerter Steinofen (hinten links, x: -2.8, z: -2.2) ---

  _buildStoneOven() {
    const oven = new THREE.Group();
    oven.name = 'BakeryStoneOven';
    oven.position.set(-2.8, 0, -2.2);
    oven.rotation.y = 0.38;

    // Solider Steinsockel (1.7 × 0.95 × 1.35 m)
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.96, 1.36), this._mats.stonePlaster);
    base.position.set(0, 0.48, 0);
    oven.add(base);

    // Holz-Simsplatte oben auf dem Sockel
    const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 1.48), this._mats.brickTerracotta);
    hearth.position.set(0, 0.99, 0.04);
    oven.add(hearth);

    // Unteres Brennholz-Fach (dunkle Nische + 5 runde Holzscheite)
    const niche = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.16), this._mats.ironDark);
    niche.position.set(0, 0.34, 0.63);
    oven.add(niche);

    const logGeo = new THREE.CylinderGeometry(0.085, 0.09, 0.42, 8);
    const logPositions = [
      [-0.24, 0.18, 0.68], [0, 0.18, 0.68], [0.24, 0.18, 0.68],
      [-0.12, 0.33, 0.68], [0.12, 0.33, 0.68]
    ];
    for (const [lx, ly, lz] of logPositions) {
      const log = new THREE.Mesh(logGeo, this._mats.woodDark);
      log.rotation.x = Math.PI / 2;
      log.position.set(lx, ly, lz);
      oven.add(log);
    }

    // Gewölbte Backofen-Kuppel (Hemisphäre + Zylinder-Ansatz)
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.86, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
      this._mats.stonePlaster
    );
    dome.scale.set(1.04, 1.15, 0.92);
    dome.position.set(0, 1.0, -0.05);
    oven.add(dome);

    // Kaminrohr oben nach hinten
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.05, 14), this._mats.stonePlaster);
    chimney.position.set(-0.08, 2.85, -0.18);
    const chimneyRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 16), this._mats.brickTerracotta);
    chimneyRing.rotation.x = Math.PI / 2;
    chimneyRing.position.set(-0.08, 2.05, -0.18);
    oven.add(chimney, chimneyRing);

    // Rundbogen aus Terrakotta-Backsteinen um das Ofenmaul
    const archCount = 9;
    const brickGeo = new THREE.BoxGeometry(0.14, 0.12, 0.24);
    for (let i = 0; i < archCount; i++) {
      const a = (i / (archCount - 1)) * Math.PI;
      const brick = new THREE.Mesh(brickGeo, this._mats.brickTerracotta);
      brick.position.set(Math.cos(a) * 0.42, 1.08 + Math.sin(a) * 0.42, 0.62);
      brick.rotation.z = a - Math.PI / 2;
      oven.add(brick);
    }

    // Warm leuchtende emissive Ofen-Glut (0 PointLights!)
    this._ovenGlowMat = new THREE.MeshStandardMaterial({
      color: '#ff9442',
      emissive: new THREE.Color('#ff5e14'),
      emissiveIntensity: 1.55,
      roughness: 0.4
    });
    const innerBack = new THREE.Mesh(
      new THREE.CircleGeometry(0.39, 16, 0, Math.PI),
      this._ovenGlowMat
    );
    innerBack.position.set(0, 1.05, 0.56);
    oven.add(innerBack);

    const emberBed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.38, 0.08, 12),
      this._ovenGlowMat
    );
    emberBed.position.set(0, 1.06, 0.52);
    oven.add(emberBed);

    // 3 kleine tanzende 3D-Flammen-Tropfen im Ofenmaul
    const flameMat = new THREE.MeshBasicMaterial({ color: '#ffd45c' });
    const flameSpecs = [
      { x: -0.15, z: 0.58, s: 0.85, phase: 0 },
      { x: 0.0, z: 0.54, s: 1.15, phase: 1.9 },
      { x: 0.16, z: 0.58, s: 0.82, phase: 3.7 }
    ];
    for (const fs of flameSpecs) {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 7), flameMat);
      flame.position.set(fs.x, 1.18, fs.z);
      flame.scale.setScalar(fs.s);
      flame.userData.baseScale = fs.s;
      flame.userData.phase = fs.phase;
      oven.add(flame);
      this._ovenFlames.push(flame);
    }

    // Holz-Backschieber seitlich angelehnt
    const peel = new THREE.Group();
    peel.position.set(0.95, 0.82, 0.24);
    peel.rotation.set(0.18, -0.35, -0.24);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.55, 8), this._mats.woodWarm);
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.42), this._mats.woodLight);
    paddle.position.set(0, 0.86, 0);
    paddle.rotation.x = Math.PI / 2;
    peel.add(handle, paddle);
    oven.add(peel);

    setShadows(oven, true, true);
    tagTree(oven, { bakeryInteract: 'oven' });
    this.root.add(oven);
  }

  // --- Requisite 2: 🥐 Gebäck-Theke mit Glas-Vitrine (hinten rechts, x: 2.35, z: -1.85) ---

  _buildPastryCounter() {
    const counter = new THREE.Group();
    counter.name = 'BakeryPastryCounter';
    counter.position.set(2.35, 0, -1.85);
    counter.rotation.y = -0.32;

    // Warmer Holz-Thekenkorpus
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.92, 0.98), this._mats.woodWarm);
    body.position.set(0, 0.46, 0);
    counter.add(body);

    // Cremefarbene Kassetten-Füllungen vorn
    for (const px of [-0.66, 0, 0.66]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.05), this._mats.creamTrim);
      panel.position.set(px, 0.46, 0.48);
      counter.add(panel);
    }

    // Buchenholz-Arbeitsplatte
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.09, 1.08), this._mats.woodLight);
    top.position.set(0, 0.95, 0);
    counter.add(top);

    // Glas-Vitrine (links/Mitte auf der Theke)
    const caseW = 1.62;
    const caseH = 0.62;
    const caseD = 0.72;
    const caseX = -0.22;

    // 2 Holz-Tabletts in der Vitrine
    const lowerTray = new THREE.Mesh(new THREE.BoxGeometry(caseW - 0.14, 0.04, caseD - 0.14), this._mats.creamTrim);
    lowerTray.position.set(caseX, 1.03, 0);
    const upperTray = new THREE.Mesh(new THREE.BoxGeometry(caseW - 0.2, 0.035, caseD - 0.28), this._mats.creamTrim);
    upperTray.position.set(caseX, 1.32, -0.05);
    counter.add(lowerTray, upperTray);

    // Niedliche 3D-Croissants (unten links)
    for (const cx of [-0.66, -0.36, -0.06]) {
      const cr = this._createCroissantMesh();
      cr.position.set(cx, 1.09, 0.06);
      cr.rotation.y = (cx + 0.4) * 0.4;
      counter.add(cr);
    }

    // Niedliche 3D-Brezeln (unten rechts)
    for (const bx of [0.22, 0.44]) {
      const prz = this._createPretzelMesh();
      prz.position.set(bx, 1.11, 0.08);
      prz.rotation.x = -0.38;
      counter.add(prz);
    }

    // 3D-Pfoten-Kekse & kleine Filz-Muffins (oberes Tablett)
    for (const kx of [-0.62, -0.34, -0.06]) {
      const ck = this._createPawCookieMesh(true);
      ck.scale.setScalar(0.85);
      ck.position.set(kx, 1.35, -0.04);
      counter.add(ck);
    }
    const icingMats = [
      new THREE.MeshStandardMaterial({ color: '#f7a5bd', roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: '#fff0ba', roughness: 0.7 })
    ];
    for (let i = 0; i < 2; i++) {
      const mx = 0.2 + i * 0.24;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.056, 0.09, 10), this._mats.feltRed);
      cup.position.set(mx, 1.38, -0.04);
      const topSwirl = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 8), icingMats[i]);
      topSwirl.scale.set(1, 0.78, 1);
      topSwirl.position.set(mx, 1.44, -0.04);
      counter.add(cup, topSwirl);
    }

    // Klare Glas-Haube + schlanke Holz-Eckstreben
    const glassBox = new THREE.Mesh(
      new THREE.BoxGeometry(caseW, caseH, caseD),
      this._mats.glassCase
    );
    glassBox.position.set(caseX, 1.0 + caseH * 0.5, 0);
    glassBox.castShadow = false;
    glassBox.receiveShadow = false;
    counter.add(glassBox);

    const postGeo = new THREE.BoxGeometry(0.04, caseH + 0.02, 0.04);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const p = new THREE.Mesh(postGeo, this._mats.woodWarm);
        p.position.set(caseX + sx * (caseW * 0.5), 1.0 + caseH * 0.5, sz * (caseD * 0.5));
        counter.add(p);
      }
    }
    const topRim = new THREE.Mesh(new THREE.BoxGeometry(caseW + 0.06, 0.045, caseD + 0.06), this._mats.woodWarm);
    topRim.position.set(caseX, 1.0 + caseH + 0.02, 0);
    counter.add(topRim);

    // Kleine niedliche Holz-Kasse rechts auf der Theke
    const regBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.36), this._mats.ceramicBlue);
    regBase.position.set(0.84, 1.11, -0.04);
    const regTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.2), this._mats.creamTrim);
    regTop.position.set(0.84, 1.28, -0.1);
    counter.add(regBase, regTop);

    setShadows(counter, true, true);
    glassBox.castShadow = false;
    tagTree(counter, { bakeryInteract: 'pastry' });
    this.root.add(counter);
  }

  _createCroissantMesh() {
    const g = new THREE.Group();
    const parts = [
      { x: -0.095, z: 0.04, r: 0.036, s: [0.85, 0.72, 1.15], ry: 0.6 },
      { x: -0.052, z: 0.008, r: 0.05, s: [0.95, 0.85, 1.15], ry: 0.28 },
      { x: 0, z: -0.006, r: 0.062, s: [1.05, 0.92, 1.18], ry: 0 },
      { x: 0.052, z: 0.008, r: 0.05, s: [0.95, 0.85, 1.15], ry: -0.28 },
      { x: 0.095, z: 0.04, r: 0.036, s: [0.85, 0.72, 1.15], ry: -0.6 }
    ];
    for (const p of parts) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(p.r, 10, 8), this._mats.pastryGolden);
      m.scale.set(p.s[0], p.s[1], p.s[2]);
      m.position.set(p.x, 0, p.z);
      m.rotation.y = p.ry;
      g.add(m);
    }
    return g;
  }

  _createPretzelMesh() {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.025, 7, 14), this._mats.pastryCrust);
    ring.scale.set(1.12, 0.92, 0.8);
    const arm1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.13, 4, 6), this._mats.pastryCrust);
    arm1.rotation.z = 0.65;
    arm1.position.set(0, 0.01, 0.015);
    const arm2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.13, 4, 6), this._mats.pastryCrust);
    arm2.rotation.z = -0.65;
    arm2.position.set(0, 0.01, 0.018);
    g.add(ring, arm1, arm2);
    return g;
  }

  _createPawCookieMesh(baked = false) {
    const g = new THREE.Group();
    const bodyMat = baked ? this._mats.cookieBaked : this._mats.doughRaw;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.122, 0.042, 14), bodyMat);
    base.position.y = 0.021;
    g.add(base);

    // Süßer Schoko-Pfotenabdruck oben drauf
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), this._mats.chocoGlaze);
    pad.scale.set(1.15, 0.42, 0.95);
    pad.position.set(0, 0.044, 0.024);
    g.add(pad);

    const toes = [
      [-0.046, -0.03],
      [0, -0.052],
      [0.046, -0.03]
    ];
    for (const [tx, tz] of toes) {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), this._mats.chocoGlaze);
      toe.scale.set(0.95, 0.46, 1.1);
      toe.position.set(tx, 0.045, tz);
      g.add(toe);
    }
    return g;
  }

  // --- Requisite 3: 🍪 Großer Holz-Backtisch in der Mitte (x: -0.1, z: -0.65) ---

  _buildBakingTable() {
    const table = new THREE.Group();
    table.name = 'BakeryTable';
    table.position.set(-0.1, 0, -0.65);

    const tableW = 2.38;
    const tableD = 1.28;
    const tableH = 0.92;

    // 4 gedrechselte Holz-Tischbeine
    const legGeo = new THREE.CylinderGeometry(0.068, 0.055, tableH - 0.08, 12);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(legGeo, this._mats.woodWarm);
        leg.position.set(sx * (tableW * 0.5 - 0.16), (tableH - 0.08) * 0.5, sz * (tableD * 0.5 - 0.16));
        table.add(leg);
      }
    }

    // Untere Ablage unter dem Tisch + kariertes Küchentuch
    const underShelf = new THREE.Mesh(new THREE.BoxGeometry(tableW - 0.34, 0.055, tableD - 0.36), this._mats.woodLight);
    underShelf.position.set(0, 0.28, 0);
    table.add(underShelf);

    // Dicke Buchenholz-Arbeitsplatte
    const top = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.1, tableD), this._mats.woodLight);
    top.position.set(0, tableH - 0.03, 0);
    table.add(top);

    // Zarge unter der Tischplatte
    const apron = new THREE.Mesh(new THREE.BoxGeometry(tableW - 0.16, 0.12, tableD - 0.16), this._mats.woodWarm);
    apron.position.set(0, tableH - 0.12, 0);
    table.add(apron);

    // Zarter Mehl-Staub-Kreis auf der Tischmitte
    const dustTex = this._trackTex(createFlourDustTexture());
    const dustMat = new THREE.MeshBasicMaterial({
      map: dustTex,
      color: '#fffbf0',
      transparent: true,
      opacity: dustTex ? 0.72 : 0.35,
      depthWrite: false
    });
    const tableDust = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.92), dustMat);
    tableDust.rotation.x = -Math.PI / 2;
    tableDust.position.set(0, tableH + 0.022, 0.04);
    table.add(tableDust);

    // Mehl-Schüssel (links auf dem Tisch)
    const bowlGroup = new THREE.Group();
    bowlGroup.position.set(-0.82, tableH + 0.02, -0.14);
    const bowlOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.14, 0.21, 16),
      this._mats.ceramicBlue
    );
    bowlOuter.position.y = 0.105;
    const flourMound = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      this._mats.flourWhite
    );
    flourMound.scale.set(1, 0.62, 1);
    flourMound.position.y = 0.17;
    const spoon = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.24, 4, 6), this._mats.woodWarm);
    spoon.position.set(0.1, 0.26, 0.02);
    spoon.rotation.z = -0.58;
    bowlGroup.add(bowlOuter, flourMound, spoon);
    table.add(bowlGroup);

    // Kupfer-Pfoten-Ausstecher & Ei-Schälchen (rechts auf dem Tisch)
    const cutter = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 6, 14), this._mats.copper);
    cutter.rotation.x = Math.PI / 2;
    cutter.position.set(0.84, tableH + 0.04, 0.2);
    const eggBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.11, 14), this._mats.ceramicCream);
    eggBowl.position.set(0.82, tableH + 0.075, -0.22);
    const eggMat = new THREE.MeshStandardMaterial({ color: '#f3dec0', roughness: 0.45 });
    for (const [ex, ez] of [[-0.04, 0.02], [0.045, -0.02]]) {
      const egg = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), eggMat);
      egg.scale.set(0.85, 1.15, 0.85);
      egg.position.set(0.82 + ex, tableH + 0.13, -0.22 + ez);
      table.add(egg);
    }
    table.add(cutter, eggBowl);

    // Holz-Nudelholz (ruht neben dem Teig und animiert bei Schritt 1!)
    const rollingPin = new THREE.Group();
    rollingPin.name = 'RollingPin';
    rollingPin.position.set(0.62, tableH + 0.075, 0.36);
    rollingPin.rotation.y = 0.34;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.46, 14), this._mats.woodLight);
    barrel.rotation.z = Math.PI / 2;
    rollingPin.add(barrel);
    for (const side of [-1, 1]) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.13, 10), this._mats.woodDark);
      grip.rotation.z = Math.PI / 2;
      grip.position.x = side * 0.29;
      rollingPin.add(grip);
    }
    this._rollingPinGroup = rollingPin;
    table.add(rollingPin);

    // Golden pulsierender Interaktions-Ring um den Arbeitsbereich
    const haloMat = new THREE.MeshBasicMaterial({
      color: '#ffcf54',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.54, 28), haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(0, tableH + 0.026, 0.04);
    this._tableHaloMesh = halo;
    table.add(halo);

    // --- Interaktive 4-Stufen-Teig- & Backblech-Gruppe ---
    const workArea = new THREE.Group();
    workArea.position.set(0, tableH + 0.02, 0.04);
    table.add(workArea);

    // Schritt 0: Runder flauschiger Teigklumpen
    const stage0 = new THREE.Group();
    const doughBall = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), this._mats.doughRaw);
    doughBall.scale.set(1.18, 0.78, 1.12);
    doughBall.position.y = 0.15;
    stage0.add(doughBall);
    workArea.add(stage0);

    // Schritt 1: Ausgerollter flacher Teig + 3 leuchtende Pfoten-Ausstech-Stellen
    const stage1 = new THREE.Group();
    const flatDough = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.045, 22), this._mats.doughRaw);
    flatDough.scale.set(1.18, 1, 0.88);
    flatDough.position.y = 0.024;
    stage1.add(flatDough);

    const markerMat = new THREE.MeshBasicMaterial({
      color: '#ffbe3d',
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide
    });
    const cutoutSpots = [
      [-0.24, 0.06],
      [0.02, -0.08],
      [0.26, 0.06]
    ];
    for (let i = 0; i < cutoutSpots.length; i++) {
      const [cx, cz] = cutoutSpots[i];
      const mGroup = new THREE.Group();
      mGroup.position.set(cx, 0.052, cz);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.085, 0.105, 18), markerMat);
      ring.rotation.x = -Math.PI / 2;
      const pad = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), markerMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.z = 0.02;
      mGroup.add(ring, pad);
      for (const [tx, tz] of [[-0.038, -0.028], [0, -0.045], [0.038, -0.028]]) {
        const toe = new THREE.Mesh(new THREE.CircleGeometry(0.015, 8), markerMat);
        toe.rotation.x = -Math.PI / 2;
        toe.position.set(tx, 0, tz);
        mGroup.add(toe);
      }
      mGroup.userData.phase = i * 1.4;
      stage1.add(mGroup);
      this._cutoutMarkers.push(mGroup);
    }
    workArea.add(stage1);

    // Schritt 2: Backblech mit Backpapier & 3 niedlichen 3D-Pfoten-Keksen (bereit für den Ofen!)
    const stage2 = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.035, 0.64), this._mats.ironDark);
    tray.position.y = 0.018;
    const parchment = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.01, 0.56), this._mats.creamTrim);
    parchment.position.y = 0.038;
    stage2.add(tray, parchment);

    const rawCookieSpots = [[-0.26, 0.04], [0, -0.04], [0.26, 0.04]];
    for (const [kx, kz] of rawCookieSpots) {
      const c = this._createPawCookieMesh(false);
      c.position.set(kx, 0.042, kz);
      stage2.add(c);
    }
    workArea.add(stage2);

    // Schritt 3: Fertig gebackene goldbraune Kekse im süßen Präsent-Körbchen!
    const stage3 = new THREE.Group();
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.2, 16), this._mats.woodWarm);
    basket.position.y = 0.1;
    const clothRim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 8, 18), this._mats.feltRed);
    clothRim.rotation.x = Math.PI / 2;
    clothRim.position.y = 0.19;
    const basketLiner = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.06, 16), this._mats.creamTrim);
    basketLiner.position.y = 0.16;
    const frontBow = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), this._mats.feltRed);
    frontBow.scale.set(1.4, 0.85, 0.7);
    frontBow.position.set(0, 0.12, 0.3);
    stage3.add(basket, clothRim, basketLiner, frontBow);

    const bakedSpots = [
      { pos: [-0.11, 0.22, 0.04], rot: [0.24, 0.3, 0.12] },
      { pos: [0.11, 0.23, 0.02], rot: [0.22, -0.35, -0.14] },
      { pos: [0.0, 0.26, -0.08], rot: [0.32, 0.08, 0.02] }
    ];
    for (const bs of bakedSpots) {
      const ck = this._createPawCookieMesh(true);
      ck.scale.setScalar(1.06);
      ck.position.set(bs.pos[0], bs.pos[1], bs.pos[2]);
      ck.rotation.set(bs.rot[0], bs.rot[1], bs.rot[2]);
      stage3.add(ck);
    }
    workArea.add(stage3);

    this._tableStages = { workArea, stage0, stage1, stage2, stage3 };

    setShadows(table, true, true);
    tableDust.castShadow = false;
    halo.castShadow = false;
    tagTree(table, { bakeryInteract: 'dough' });
    this.root.add(table);
  }

  // --- Requisite 4: ☁️ Verlockender Mehlsack am Boden (vorne links, x: -2.35, z: 1.05) ---

  _buildFlourSack() {
    const sackGroup = new THREE.Group();
    sackGroup.name = 'BakeryFlourSack';
    sackGroup.position.set(-2.35, 0, 1.05);
    sackGroup.rotation.y = 0.42;

    // Weicher Bodenschatten
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.01;
    sackGroup.add(shadow);

    // Bauschiger Stoffsack (LatheGeometry — weich & organisch!)
    const pts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.41, 0.12),
      new THREE.Vector2(0.44, 0.32),
      new THREE.Vector2(0.38, 0.56),
      new THREE.Vector2(0.24, 0.72),
      new THREE.Vector2(0.15, 0.79),
      new THREE.Vector2(0.24, 0.92),
      new THREE.Vector2(0.18, 0.95),
      new THREE.Vector2(0.01, 0.82)
    ];
    const sackBody = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), this._mats.feltFlourSack);
    sackBody.scale.set(1.06, 1.0, 0.92);
    sackGroup.add(sackBody);

    // Hanf-Kordel um den Hals des Sacks
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 8, 16), this._mats.woodDark);
    cord.rotation.x = Math.PI / 2;
    cord.position.y = 0.78;
    sackGroup.add(cord);

    // Kleines braunes Filz-Etikett vorn drauf
    const label = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.03), this._mats.woodWarm);
    label.position.set(0, 0.42, 0.38);
    label.rotation.x = -0.08;
    sackGroup.add(label);

    // Offener kleiner Mehl-Hügel & Mehl-Spur daneben (verlockend fürs Tier!)
    const spillTex = this._trackTex(createFlourDustTexture());
    const spillMat = new THREE.MeshBasicMaterial({
      map: spillTex,
      color: '#fffdf7',
      transparent: true,
      opacity: spillTex ? 0.9 : 0.75,
      depthWrite: false
    });
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.74), spillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(0.46, 0.012, 0.16);
    sackGroup.add(spill);

    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
      this._mats.flourWhite
    );
    mound.scale.set(1.3, 0.45, 1.1);
    mound.position.set(0.42, 0.0, 0.12);
    sackGroup.add(mound);

    setShadows(sackGroup, true, true);
    shadow.castShadow = false;
    spill.castShadow = false;
    tagTree(sackGroup, { bakeryInteract: 'flour' });
    this.root.add(sackGroup);
  }

  // --- Requisite 5: 👨‍🍳 Bäcker Bruno (Holz-Peg-Doll hinter dem Backtisch, x: -0.15, z: -1.65) ---

  _buildBakerBruno() {
    const bruno = new THREE.Group();
    bruno.name = 'BakerBruno';
    bruno.position.set(-0.15, 0, -1.65);

    const scale = 1.38;

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    bruno.add(shadow);

    const bodyPivot = new THREE.Group();
    bodyPivot.scale.setScalar(scale);
    bruno.add(bodyPivot);

    const bump = createFeltBumpMap();
    const jacketMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#f8f2e4', '#e4d7be', false),
      bumpMap: bump,
      bumpScale: 0.026,
      roughness: 0.9,
      sheen: 0.5,
      sheenColor: new THREE.Color('#fffcf2')
    });
    const apronMat = new THREE.MeshPhysicalMaterial({
      color: '#fffcf5',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.88,
      sheen: 0.45,
      sheenColor: new THREE.Color('#ffffff')
    });
    const collarMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#d97e38', '#b86220', false),
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.88,
      sheen: 0.4,
      sheenColor: new THREE.Color('#ffe0bd')
    });
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: '#f3caa9',
      roughness: 0.72,
      sheen: 0.35,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#fff2e2')
    });
    const hairMat = new THREE.MeshPhysicalMaterial({
      color: '#6e4324',
      roughness: 0.86
    });
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.08, metalness: 0.12 });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#f2989e', roughness: 0.85 });

    // Handgedrechselter Kegel-Körper (exakter Peg-Doll-Look!)
    const lathePts = [
      new THREE.Vector2(0.001, 0.02),
      new THREE.Vector2(0.23, 0.02),
      new THREE.Vector2(0.27, 0.09),
      new THREE.Vector2(0.25, 0.3),
      new THREE.Vector2(0.205, 0.56),
      new THREE.Vector2(0.148, 0.76),
      new THREE.Vector2(0.08, 0.82),
      new THREE.Vector2(0.001, 0.83)
    ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 18), jacketMat);
    bodyPivot.add(torso);

    // Weiße Bäcker-Schürze vorn + rotes Schürzenband
    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.245, 0.52, 14, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
      apronMat
    );
    apron.position.set(0, 0.4, 0.032);
    const apronBib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.03), apronMat);
    apronBib.position.set(0, 0.66, 0.175);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.02, 6, 18), this._mats.feltRed);
    belt.rotation.x = Math.PI / 2;
    belt.position.set(0, 0.54, 0.0);
    bodyPivot.add(apron, apronBib, belt);

    // Warmer orange-terrakotta Halstuch-Kragen
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.044, 8, 16), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.78;
    bodyPivot.add(collar);

    // Artikulierte Ärmchen
    const armGeo = new THREE.CapsuleGeometry(0.056, 0.19, 6, 10);
    const handGeo = new THREE.SphereGeometry(0.05, 8, 8);
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.21, 0.71, 0.04);
      const sleeve = new THREE.Mesh(armGeo, jacketMat);
      sleeve.position.set(side * 0.03, -0.12, 0.02);
      sleeve.rotation.z = side * 0.24;
      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.set(side * 0.068, -0.25, 0.04);
      pivot.add(sleeve, hand);
      return pivot;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);
    bodyPivot.add(armL, armR);

    // Kugelkopf mit freundlichem Gesicht, Schnauzbart & hoher Kochmütze!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.98, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), skinMat);
    headPivot.add(head);

    // Haaransatz hinten
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.225, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairBack.rotation.x = -0.42;
    hairBack.position.set(0, 0.02, -0.02);
    headPivot.add(hairBack);

    // Augen, Glanzpunkte & rosa Bäckchen
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 8), eyeMat);
      eye.position.set(side * 0.072, 0.02, 0.196);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), shineMat);
      shine.position.set(side * 0.064, 0.032, 0.222);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), cheekMat);
      cheek.scale.set(1.15, 0.65, 0.45);
      cheek.position.set(side * 0.12, -0.036, 0.172);
      headPivot.add(eye, shine, cheek);

      // Sympathischer kleiner Bäcker-Schnurrbart
      const stache = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), hairMat);
      stache.scale.set(1.38, 0.58, 0.68);
      stache.position.set(side * 0.042, -0.044, 0.206);
      stache.rotation.z = side * -0.22;
      headPivot.add(stache);
    }

    // Freundliches Lächeln unter dem Schnurrbart
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 6, 10, Math.PI), eyeMat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.068, 0.204);
    headPivot.add(smile);

    // Hohe bauschige Kochmütze (Toque)
    const toqueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.13, 14), apronMat);
    toqueBand.position.y = 0.2;
    const toquePuff = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 12), apronMat);
    toquePuff.scale.set(1.08, 0.88, 1.08);
    toquePuff.position.y = 0.34;
    // Zwei kleine Falten-Puffs an den Seiten der Kochmütze
    for (const side of [-1, 1]) {
      const sidePuff = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), apronMat);
      sidePuff.position.set(side * 0.13, 0.33, 0.02);
      headPivot.add(sidePuff);
    }
    headPivot.add(toqueBand, toquePuff);

    bodyPivot.add(headPivot);

    setShadows(bruno, true, true);
    shadow.castShadow = false;
    tagTree(bruno, { bakeryInteract: 'bruno' });

    this._bruno = { root: bruno, bodyPivot, headPivot, armL, armR, baseScale: scale };
    this.root.add(bruno);
  }

  // --- Echtes 3D-Begleit-Tier (PetMesh) + Mehl-Tupfer an der Nase ---

  _buildCompanionPet() {
    this.petMesh = new PetMesh(this.petData);
    if (this.petData.accessory) {
      this.petMesh.setAccessory(this.petData.accessory);
    }

    // Lustige kleine weiße Mehl-Tupfer direkt an der Nase/Schnauze (bei Mehlsack-Schabernack!)
    const flourNose = new THREE.Group();
    flourNose.name = 'PetFlourNose';
    const nosePos = this.petMesh.noseMesh
      ? this.petMesh.noseMesh.position
      : new THREE.Vector3(0, -0.015, 0.2);

    const flourDotMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: new THREE.Color('#fff6e0'),
      emissiveIntensity: 0.28,
      roughness: 0.92
    });
    const dotSpecs = [
      { pos: [0, 0.014, 0.022], r: 0.026 },
      { pos: [-0.032, -0.002, 0.01], r: 0.019 },
      { pos: [0.034, 0.004, 0.012], r: 0.018 },
      { pos: [-0.016, 0.034, 0.006], r: 0.015 },
      { pos: [0.022, 0.03, 0.004], r: 0.014 }
    ];
    for (const ds of dotSpecs) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(ds.r, 8, 6), flourDotMat);
      dot.position.set(nosePos.x + ds.pos[0], nosePos.y + ds.pos[1], nosePos.z + ds.pos[2]);
      flourNose.add(dot);
    }
    flourNose.visible = false;
    this.petMesh.headPivot.add(flourNose);
    this._flourNoseGroup = flourNose;

    // Position & Interaktions-Tag setzen
    this._petAI.x = 0.45;
    this._petAI.z = 1.45;
    this._petAI.yaw = Math.PI * 0.85;
    this._petAI.targetKey = 'tableFront';
    this._petAI.waitTimer = 0.8;

    this.petMesh.group.position.set(this._petAI.x, 0, this._petAI.z);
    this.petMesh.group.rotation.y = this._petAI.yaw;
    tagTree(this.petMesh.group, { bakeryInteract: 'pet', petId: this.petMesh.petId });

    this.root.add(this.petMesh.group);
  }

  // --- Leichtgewichtige 3D-Partikel (Ofen-Dampf, Mehlwolke, Duft-Glitzer & Herzen) ---

  _buildParticleSystem() {
    this._particleGroup = new THREE.Group();
    this._particleGroup.name = 'BakeryParticles';
    this.root.add(this._particleGroup);

    this._particleShared = {
      puffGeo: new THREE.SphereGeometry(0.11, 8, 6),
      sparkleGeo: new THREE.OctahedronGeometry(0.065, 0),
      heartGeo: new THREE.SphereGeometry(0.055, 8, 6)
    };
  }

  _spawnSteamPuff(boost = false) {
    if (!this._particleGroup || this._steamPuffs.length >= 16) return;
    const mat = new THREE.MeshBasicMaterial({
      color: '#fff8eb',
      transparent: true,
      opacity: boost ? 0.56 : 0.36,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(this._particleShared.puffGeo, mat);
    // Welt-Position leicht vor dem Ofenmaul (-2.8, 1.38, -2.2) mit Drehung 0.38
    mesh.position.set(
      -2.55 + (Math.random() - 0.5) * 0.24,
      1.36 + Math.random() * 0.1,
      -1.66 + (Math.random() - 0.5) * 0.2
    );
    const s = boost ? 0.75 + Math.random() * 0.4 : 0.45 + Math.random() * 0.3;
    mesh.scale.setScalar(s);
    this._particleGroup.add(mesh);

    this._steamPuffs.push({
      mesh,
      mat,
      age: 0,
      life: boost ? 1.9 + Math.random() * 0.7 : 2.3 + Math.random() * 0.8,
      vx: (Math.random() - 0.5) * 0.14,
      vy: boost ? 0.62 + Math.random() * 0.22 : 0.36 + Math.random() * 0.14,
      vz: 0.08 + Math.random() * 0.1,
      startScale: s,
      startOpacity: mat.opacity
    });
  }

  _spawnBurst(origin, kind = 'sparkle', count = 14) {
    if (!this._particleGroup || !this._particleShared) return;

    const paletteMap = {
      flour: ['#ffffff', '#fff8eb', '#f5ecda'],
      sparkle: ['#ffd75e', '#fff3b8', '#ffa86b', '#ff8fb1'],
      heart: ['#ff7fa5', '#ffa6c1', '#ffd75e'],
      aroma: ['#ffe69e', '#fff8de', '#f7c572']
    };
    const colors = paletteMap[kind] || paletteMap.sparkle;

    for (let i = 0; i < count; i++) {
      if (this._particles.length >= 64) break;
      const col = colors[i % colors.length];
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: kind === 'flour' ? 0.85 : 0.95,
        depthWrite: false
      });

      const geo =
        kind === 'flour' || kind === 'aroma'
          ? this._particleShared.puffGeo
          : kind === 'heart'
            ? this._particleShared.heartGeo
            : this._particleShared.sparkleGeo;

      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const rad = kind === 'flour' ? 0.12 + Math.random() * 0.22 : 0.06 + Math.random() * 0.18;
      mesh.position.set(
        origin.x + Math.cos(angle) * rad,
        origin.y + Math.random() * 0.2,
        origin.z + Math.sin(angle) * rad
      );

      const startScale =
        kind === 'flour'
          ? 0.7 + Math.random() * 0.75
          : kind === 'aroma'
            ? 0.38 + Math.random() * 0.25
            : 0.65 + Math.random() * 0.55;
      mesh.scale.setScalar(startScale);
      this._particleGroup.add(mesh);

      const speedOut = kind === 'flour' ? 0.55 + Math.random() * 0.65 : 0.7 + Math.random() * 0.9;
      this._particles.push({
        mesh,
        mat,
        kind,
        age: 0,
        life: kind === 'flour' ? 1.15 + Math.random() * 0.45 : 0.95 + Math.random() * 0.5,
        vx: Math.cos(angle) * speedOut,
        vy: kind === 'aroma' ? 0.58 + Math.random() * 0.28 : 1.05 + Math.random() * 0.95,
        vz: Math.sin(angle) * speedOut,
        gravity: kind === 'flour' || kind === 'aroma' ? -0.25 : 2.1,
        startScale,
        startOpacity: mat.opacity,
        spin: (Math.random() - 0.5) * 6
      });
    }
  }

  // --- Back-Fortschritt & Schabernack-Logik ---

  _syncBakingStageVisuals(animatePop = true) {
    if (!this._tableStages) return;
    const { stage0, stage1, stage2, stage3 } = this._tableStages;
    stage0.visible = this.step === 0;
    stage1.visible = this.step === 1;
    stage2.visible = this.step === 2;
    stage3.visible = this.step >= 3;

    if (this._tableHaloMesh) {
      this._tableHaloMesh.visible = this.step < this.maxSteps;
    }
    if (animatePop) {
      this._stagePopTimer = 0.42;
    }
  }

  advanceBakingStep() {
    if (this._disposed) return this.getState();
    if (this.step >= this.maxSteps) {
      return this.getState();
    }

    this.step += 1;
    this._syncBakingStageVisuals(true);
    this._brunoCheerTimer = 1.1;

    // Tier freut sich & springt kurz begeistert
    this._triggerPetHop(0.36, 0.55);

    const tableTopPos = new THREE.Vector3(-0.1, 1.08, -0.6);

    if (this.step === 1) {
      // Schritt 0 -> 1: Teig ausrollen!
      this._rollingAnimTimer = 1.25;
      this._spawnBurst(tableTopPos, 'flour', 12);
      this._spawnBurst(tableTopPos, 'sparkle', 8);
      this._emitSound('roll', { step: 1 });

      // Direkt nach Back-Schritt 1: Mehlsack-Schabernack anstoßen (falls noch nicht passiert)
      if (!this._flourTriggered && !this._flourQueued && this.mischiefState === null) {
        this._flourTriggerTime = Math.min(this._flourTriggerTime, this._elapsed + 0.45);
      }
    } else if (this.step === 2) {
      // Schritt 1 -> 2: 3 Pfoten-Kekse ausstechen!
      this._spawnBurst(tableTopPos, 'sparkle', 16);
      this._emitSound('cut', { step: 2 });

      // Nach Back-Schritt 2: Gebäck-Theken-Schabernack vormerken!
      if (!this._pastryTriggered && !this._pastryQueued) {
        this._pastryTriggerDelay = 0.65;
      }
    } else if (this.step >= 3) {
      // Schritt 2 -> 3: Im Steinofen backen -> fertig!
      this._ovenBakeBoost = 2.6;
      for (let i = 0; i < 6; i++) this._spawnSteamPuff(true);
      this._spawnBurst(new THREE.Vector3(-0.1, 1.24, -0.6), 'sparkle', 24);
      this._spawnBurst(new THREE.Vector3(-0.1, 1.22, -0.6), 'aroma', 10);
      this._brunoCheerTimer = 2.0;
      this._triggerPetHop(0.56, 0.72);
      this._emitSound('bakeDone', { step: 3 });
    }

    const state = this.getState();
    this._emitStateChange({
      event: state.done ? 'bakingComplete' : 'bakingStep',
      step: state.step
    });
    return state;
  }

  _activateFlourMischief() {
    if (this._flourTriggered || this.mischiefState !== null) return;
    this._flourTriggered = true;
    this._flourQueued = false;
    this.mischiefState = 'flour';

    if (this._flourNoseGroup) {
      this._flourNoseGroup.visible = true;
    }

    // POOF! Flauschige 3D-Mehlwolke am Mehlsack & um die Nase des Tieres!
    this._spawnBurst(new THREE.Vector3(-2.0, 0.55, 1.15), 'flour', 18);
    this._triggerPetHop(0.42, 0.62);
    this._petAI.state = 'shakeoff';
    this._petAI.tailMood = 'hectic';
    this._petAI.earMood = 'curious';
    this._petAI.waitTimer = 6.0;

    this._emitSound('mischief', { kind: 'flour' });
    this._emitStateChange({
      event: 'mischiefChanged',
      mischief: this.getState().mischief
    });
  }

  _activatePastryMischief() {
    if (this._pastryTriggered || this.mischiefState !== null) return;
    this._pastryTriggered = true;
    this._pastryQueued = false;
    this.mischiefState = 'pastry';

    // Kleine verlockende Duft-Herzchen von der Gebäck-Vitrine!
    this._spawnBurst(new THREE.Vector3(2.1, 1.15, -1.2), 'aroma', 10);
    this._petAI.state = 'standup';
    this._petAI.tailMood = 'wagFast';
    this._petAI.earMood = 'forward';
    this._petAI.pupilScale = 1.42;
    this._petAI.waitTimer = 6.0;

    this._emitSound('mischief', { kind: 'pastry' });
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

    if (kind === 'flour' && this._flourNoseGroup) {
      this._flourNoseGroup.visible = false;
    }

    // Glitzer- & Herz-Partikel + fröhlicher Binky-Sprung!
    const petPos = new THREE.Vector3(this._petAI.x, 0.58, this._petAI.z);
    this._spawnBurst(petPos, 'sparkle', 14);
    this._spawnBurst(petPos, 'heart', 8);
    this._triggerPetHop(0.58, 0.72);
    this._petAI.state = 'binky';
    this._petAI.tailMood = 'happy';
    this._petAI.earMood = 'forward';
    this._petAI.pupilScale = 1.18;
    this._petAI.waitTimer = 1.3;
    this._brunoCheerTimer = 1.1;

    // Falls Schritt 2 schon erreicht ist und Gebäck-Schabernack noch offen, kurz danach anstoßen
    if (kind === 'flour' && this.step >= 2 && !this._pastryTriggered && !this._pastryQueued) {
      this._pastryTriggerDelay = 1.2;
    }

    this._emitSound('sparkle', { kind, bonusCoins: 6 });
    this._emitStateChange({
      event: 'mischiefResolved',
      kind,
      bonusCoins: 6
    });

    return { ok: true, kind, bonusCoins: 6 };
  }

  _triggerPetHop(height = 0.45, duration = 0.6) {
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
        if (obj.userData && obj.userData.bakeryInteract) {
          interactKind = obj.userData.bakeryInteract;
          break;
        }
        obj = obj.parent;
      }
      if (interactKind) break;
    }

    if (!interactKind) {
      return { handled: false, kind: null };
    }

    // 1. Klick auf Begleit-Tier ODER auf die zugehörige Schabernack-Requisite
    if (
      interactKind === 'pet' ||
      (interactKind === 'flour' && this.mischiefState === 'flour') ||
      (interactKind === 'pastry' && this.mischiefState === 'pastry')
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
      // Freundliches Streicheln wenn gerade kein Schabernack aktiv ist
      const petPos = new THREE.Vector3(this._petAI.x, 0.56, this._petAI.z);
      this._spawnBurst(petPos, 'heart', 6);
      this._triggerPetHop(0.38, 0.52);
      this._petAI.state = 'binky';
      this._emitSound('pet', { petId: this.petMesh?.petId });
      return { handled: true, kind: 'pet', state: this.getState() };
    }

    // 2. Klick auf Backtisch oder Steinofen -> nächster Back-Schritt!
    if (interactKind === 'dough' || interactKind === 'oven') {
      if (this.step < this.maxSteps) {
        const state = this.advanceBakingStep();
        return {
          handled: true,
          kind: 'bake',
          step: state.step,
          done: state.done,
          state
        };
      }
      // Schon fertig gebacken: nochmal fröhlich glitzern & Bruno jubelt!
      this._spawnBurst(new THREE.Vector3(-0.1, 1.24, -0.6), 'sparkle', 14);
      this._brunoCheerTimer = 0.9;
      this._emitSound('sparkle', { kind: 'celebrate' });
      return {
        handled: true,
        kind: 'celebrate',
        step: this.step,
        done: true,
        state: this.getState()
      };
    }

    // 3. Klick auf Bäcker Bruno
    if (interactKind === 'bruno') {
      this._brunoCheerTimer = 1.0;
      this._spawnBurst(new THREE.Vector3(-0.15, 1.82, -1.55), 'sparkle', 6);
      this._emitSound('bruno', { step: this.step });
      return { handled: true, kind: 'bruno', state: this.getState() };
    }

    // 4. Klick auf Mehlsack / Vitrine außerhalb des Schabernacks (kleine neugierige Reaktion!)
    if (interactKind === 'flour' || interactKind === 'pastry') {
      this._petAI.targetKey = interactKind === 'flour' ? 'flourSack' : 'pastryCase';
      this._petAI.waitTimer = 0;
      this._emitSound('tap', { target: interactKind });
      return { handled: true, kind: interactKind, state: this.getState() };
    }

    return { handled: false, kind: null };
  }

  // --- Frame-Update (60 FPS flüssig & sauber gekappt) ---

  update(dt = 0.016, time = 0) {
    if (this._disposed || !this.root) return;

    const safeDt = Number.isFinite(dt) ? clamp(dt, 0.001, 0.08) : 0.016;
    const safeTime = Number.isFinite(time) ? time : this._elapsed;
    this._elapsed += safeDt;

    this._updateOvenAndAtmosphere(safeDt, safeTime);
    this._updateBakingTableAnimations(safeDt, safeTime);
    this._updateBakerBruno(safeDt, safeTime);
    this._updateMischiefScheduling(safeDt);
    this._updateCompanionPet(safeDt, safeTime);
    this._updateParticles(safeDt);
  }

  _updateOvenAndAtmosphere(dt, time) {
    // Pulsierende Steinofen-Glut (emissiv, 0 PointLights!)
    if (this._ovenBakeBoost > 0) {
      this._ovenBakeBoost = Math.max(0, this._ovenBakeBoost - dt);
    }
    const boostFactor = this._ovenBakeBoost > 0 ? 1.45 : this.step === 2 ? 1.18 : 1.0;
    const flicker = 0.88 + Math.sin(time * 7.2) * 0.1 + Math.sin(time * 13.4) * 0.05;
    if (this._ovenGlowMat) {
      this._ovenGlowMat.emissiveIntensity = 1.45 * flicker * boostFactor;
    }

    for (const flame of this._ovenFlames) {
      const p = flame.userData.phase || 0;
      const bs = flame.userData.baseScale || 1;
      const sy = bs * (0.85 + Math.sin(time * 9.5 + p) * 0.22) * boostFactor;
      const sx = bs * (0.95 + Math.cos(time * 7.1 + p) * 0.08);
      flame.scale.set(sx, sy, sx);
      flame.rotation.z = Math.sin(time * 6.2 + p) * 0.12;
    }

    // Sanft aufsteigende Dampf-Wölkchen aus dem Steinofen
    this._steamSpawnTimer -= dt;
    const steamInterval = this._ovenBakeBoost > 0 ? 0.22 : this.step >= 2 ? 0.55 : 0.95;
    if (this._steamSpawnTimer <= 0) {
      this._steamSpawnTimer = steamInterval;
      this._spawnSteamPuff(this._ovenBakeBoost > 0);
    }

    // Wimpelkette schaukelt ganz sanft im warmen Luftzug
    for (const flag of this._buntingFlags) {
      const baseX = flag.userData.baseRotX || 0.14;
      const ph = flag.userData.phase || 0;
      flag.rotation.x = baseX + Math.sin(time * 1.65 + ph) * 0.075;
    }
  }

  _updateBakingTableAnimations(dt, time) {
    // Sanfter goldener Puls-Ring um den Arbeitsbereich
    if (this._tableHaloMesh && this._tableHaloMesh.visible) {
      const pulse = 1 + Math.sin(time * 3.4) * 0.055;
      this._tableHaloMesh.scale.setScalar(pulse);
      this._tableHaloMesh.material.opacity = 0.44 + Math.sin(time * 3.4) * 0.2;
    }

    // Elastisches Pop-In beim Stufenwechsel
    if (this._tableStages) {
      if (this._stagePopTimer > 0) {
        this._stagePopTimer = Math.max(0, this._stagePopTimer - dt);
        const u = 1 - this._stagePopTimer / 0.42;
        const bounce = 1 + Math.sin(u * Math.PI) * 0.16;
        this._tableStages.workArea.scale.set(bounce, 1 / Math.sqrt(bounce), bounce);
      } else {
        this._tableStages.workArea.scale.setScalar(1);
      }

      // Schritt 0: Teigklumpen atmet sanft einladend
      if (this.step === 0) {
        const s = 1 + Math.sin(time * 2.8) * 0.035;
        this._tableStages.stage0.scale.set(s, 1 / Math.sqrt(s), s);
      }

      // Schritt 1: 3 leuchtende Pfoten-Ausstech-Stellen pulsieren sanft
      if (this.step === 1) {
        for (const marker of this._cutoutMarkers) {
          const ph = marker.userData.phase || 0;
          const ms = 0.94 + Math.sin(time * 4.2 + ph) * 0.1;
          marker.scale.setScalar(ms);
        }
      }
    }

    // Nudelholz-Wackel- & Roll-Animation bei Schritt 1
    if (this._rollingPinGroup) {
      if (this._rollingAnimTimer > 0) {
        this._rollingAnimTimer = Math.max(0, this._rollingAnimTimer - dt);
        const u = 1 - this._rollingAnimTimer / 1.25;
        const sweep = Math.sin(u * Math.PI * 3);
        this._rollingPinGroup.position.set(0.0, 0.92 + 0.115, 0.04 + sweep * 0.24);
        this._rollingPinGroup.rotation.y = 0.05 * Math.cos(u * Math.PI * 3);
        this._rollingPinGroup.rotation.x = sweep * 1.8;
      } else {
        // Zurück an seinen Ruheplatz auf dem Tisch
        this._rollingPinGroup.position.x = lerp(this._rollingPinGroup.position.x, 0.62, 1 - Math.exp(-7 * dt));
        this._rollingPinGroup.position.y = lerp(this._rollingPinGroup.position.y, 0.92 + 0.075, 1 - Math.exp(-7 * dt));
        this._rollingPinGroup.position.z = lerp(this._rollingPinGroup.position.z, 0.36, 1 - Math.exp(-7 * dt));
        this._rollingPinGroup.rotation.y = lerp(this._rollingPinGroup.rotation.y, 0.34, 1 - Math.exp(-7 * dt));
        this._rollingPinGroup.rotation.x = lerp(this._rollingPinGroup.rotation.x, 0, 1 - Math.exp(-7 * dt));
      }
    }

    // Schritt 3 (Fertig!): Kontinuierlich sanft aufsteigende Duft- & Glitzer-Partikel vom Keks-Körbchen!
    if (this.step >= this.maxSteps) {
      this._doneSparkleTimer -= dt;
      if (this._doneSparkleTimer <= 0) {
        this._doneSparkleTimer = 0.65;
        this._spawnBurst(new THREE.Vector3(-0.1, 1.26, -0.6), 'aroma', 2);
        this._spawnBurst(new THREE.Vector3(-0.1, 1.28, -0.6), 'sparkle', 2);
      }
    }
  }

  _updateBakerBruno(dt, time) {
    if (!this._bruno) return;
    const { bodyPivot, headPivot, armL, armR, baseScale } = this._bruno;

    let hopY = 0;
    let cheerWave = 0;
    if (this._brunoCheerTimer > 0) {
      this._brunoCheerTimer = Math.max(0, this._brunoCheerTimer - dt);
      const wave = Math.sin(this._brunoCheerTimer * Math.PI * 3.2);
      hopY = Math.abs(wave) * 0.16;
      cheerWave = 1;
    }

    // Sanftes Atmen & Nicken
    const breathe = 1 + Math.sin(time * 2.4) * 0.018;
    bodyPivot.scale.set(baseScale, baseScale * breathe, baseScale);
    bodyPivot.position.y = hopY;

    // Kopf schaut charmant abwechselnd zum Backtisch und zum wuselnden Begleit-Tier
    const targetHeadYaw = clamp((this._petAI.x - (-0.15)) * 0.14, -0.35, 0.35);
    headPivot.rotation.y = lerp(headPivot.rotation.y, targetHeadYaw, 1 - Math.exp(-4 * dt));
    headPivot.rotation.x = 0.08 + Math.sin(time * 2.1) * 0.05 - cheerWave * 0.08;
    headPivot.rotation.z = Math.sin(time * 1.4) * 0.04;

    // Arme gestikulieren freundlich oder jubeln hoch
    const armLift = cheerWave > 0 ? -1.45 - Math.sin(time * 14) * 0.22 : -0.35 + Math.sin(time * 2.4) * 0.08;
    armL.rotation.x = lerp(armL.rotation.x, armLift, 1 - Math.exp(-9 * dt));
    armR.rotation.x = lerp(armR.rotation.x, armLift + (cheerWave > 0 ? 0.15 : -0.08), 1 - Math.exp(-9 * dt));
    armL.rotation.z = lerp(armL.rotation.z, cheerWave > 0 ? -0.35 : 0.05, 1 - Math.exp(-9 * dt));
    armR.rotation.z = lerp(armR.rotation.z, cheerWave > 0 ? 0.35 : -0.05, 1 - Math.exp(-9 * dt));
  }

  _updateMischiefScheduling(dt) {
    // Event 1: Nach ~4.6 Sekunden (oder kurz nach Schritt 1) läuft das Tier zum Mehlsack!
    if (!this._flourTriggered && !this._flourQueued && this.mischiefState === null) {
      if (this._elapsed >= this._flourTriggerTime) {
        this._flourQueued = true;
        this._petAI.targetKey = 'flourSack';
        this._petAI.waitTimer = 0;
      }
    }

    // Event 2: Nach Back-Schritt 2 schnüffelt das Tier an der Gebäck-Theke!
    if (!this._pastryTriggered && !this._pastryQueued && this.mischiefState === null && this._pastryTriggerDelay >= 0) {
      this._pastryTriggerDelay -= dt;
      if (this._pastryTriggerDelay <= 0) {
        this._pastryTriggerDelay = -1;
        this._pastryQueued = true;
        this._petAI.targetKey = 'pastryCase';
        this._petAI.waitTimer = 0;
      }
    }
  }

  _updateCompanionPet(dt, time) {
    if (!this.petMesh) return;
    const ai = this._petAI;
    const wp = WAYPOINTS[ai.targetKey] || WAYPOINTS.tableFront;

    const dx = wp.x - ai.x;
    const dz = wp.z - ai.z;
    const dist = Math.hypot(dx, dz);

    // Bewegung zum aktuellen Wegpunkt
    if (dist > 0.16) {
      const moveSpeed = this._flourQueued || this._pastryQueued ? 1.85 : 1.32;
      const stepDist = Math.min(dist, moveSpeed * dt);
      ai.x += (dx / dist) * stepDist;
      ai.z += (dz / dist) * stepDist;
      const desiredYaw = Math.atan2(dx, dz);
      ai.yaw = lerpAngle(ai.yaw, desiredYaw, 1 - Math.exp(-8.5 * dt));
      ai.speed = moveSpeed;
      ai.state = 'walk';
      ai.tailMood = 'happy';
      ai.earMood = 'forward';
      ai.lookTarget.set(wp.x, 0.55, wp.z);
    } else {
      ai.speed = 0;
      // Zum Zielobjekt des Wegpunkts drehen
      const lookX = wp.lookAt[0];
      const lookY = wp.lookAt[1];
      const lookZ = wp.lookAt[2];
      const desiredYaw = Math.atan2(lookX - ai.x, lookZ - ai.z);
      ai.yaw = lerpAngle(ai.yaw, desiredYaw, 1 - Math.exp(-6.5 * dt));
      ai.lookTarget.set(lookX, lookY, lookZ);

      // Ankunft am Mehlsack -> POOF!
      if (this._flourQueued && ai.targetKey === 'flourSack') {
        this._activateFlourMischief();
      } else if (this._pastryQueued && ai.targetKey === 'pastryCase') {
        this._activatePastryMischief();
      } else if (this.mischiefState === 'flour') {
        // Lustiges Niesen/Schütteln & abwartendes Anschauen
        ai.state = Math.sin(time * 2.2) > 0.45 ? 'shakeoff' : 'sit';
        ai.tailMood = 'questionMark';
        ai.earMood = 'curious';
        ai.pupilScale = 1.24;
      } else if (this.mischiefState === 'pastry') {
        // Sehnsüchtiges Schnüffeln & Männchenmachen an der Gebäck-Vitrine
        ai.state = Math.sin(time * 1.8) > 0.0 ? 'standup' : 'sniff';
        ai.tailMood = 'wagFast';
        ai.earMood = 'forward';
        ai.pupilScale = 1.4;
      } else {
        // Normaler gemütlicher Ausflugs-Wechsel zwischen den Wegpunkten
        if (ai.jumpTimer <= 0) {
          ai.state = ai.targetKey === 'pastryCase' || ai.targetKey === 'flourSack' ? 'sniff' : 'idle';
          ai.pupilScale = 1.06;
        }
        ai.waitTimer -= dt;
        if (ai.waitTimer <= 0) {
          const roamKeys = ['tableFront', 'sunnySpot', 'ovenWarmth', 'pastryCase', 'flourSack'];
          const idx = roamKeys.indexOf(ai.targetKey);
          ai.targetKey = roamKeys[(idx + 1) % roamKeys.length];
          ai.waitTimer = 2.6 + (idx % 3) * 0.7;
        }
      }
    }

    // Sprung-Parabel berechnen
    let jumpY = 0;
    if (ai.jumpTimer > 0) {
      ai.jumpTimer = Math.max(0, ai.jumpTimer - dt);
      const u = 1 - ai.jumpTimer / Math.max(0.01, ai.jumpDuration);
      jumpY = Math.sin(u * Math.PI) * ai.jumpHeight;
      if (ai.speed < 0.05) {
        ai.state = 'binky';
      }
    }

    // Echte PetMesh-Animation (exakte Signatur: update(dt, time, petState, lookTarget)!)
    this.petMesh.update(
      dt,
      time,
      {
        x: ai.x,
        y: 0,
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
    // 1. Ofen-Dampf-Wölkchen
    for (let i = this._steamPuffs.length - 1; i >= 0; i--) {
      const p = this._steamPuffs[i];
      p.age += dt;
      const u = p.age / p.life;
      if (u >= 1) {
        this._particleGroup.remove(p.mesh);
        p.mat.dispose();
        this._steamPuffs.splice(i, 1);
        continue;
      }
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const s = p.startScale * (1 + u * 1.45);
      p.mesh.scale.setScalar(s);
      p.mat.opacity = p.startOpacity * Math.sin(u * Math.PI);
    }

    // 2. Mehlwolke, Glitzer, Duft & Herzen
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
      p.mesh.rotation.x += p.spin * 0.6 * dt;

      if (p.kind === 'flour' || p.kind === 'aroma') {
        p.mesh.scale.setScalar(p.startScale * (1 + u * 1.15));
      } else {
        p.mesh.scale.setScalar(p.startScale * (1 - u * 0.45));
      }
      p.mat.opacity = p.startOpacity * (1 - u);
    }
  }

  // --- Saubere Freigabe aller 3D-Ressourcen (0 GPU-Leaks!) ---

  dispose() {
    if (this._disposed && !this.root) return;
    this._disposed = true;

    // 1. Partikel-Materialien sauber aufräumen
    for (const p of this._steamPuffs) {
      p.mesh.parent?.remove(p.mesh);
      p.mat?.dispose();
    }
    this._steamPuffs = [];

    for (const p of this._particles) {
      p.mesh.parent?.remove(p.mesh);
      p.mat?.dispose();
    }
    this._particles = [];

    if (this._particleShared) {
      this._particleShared.puffGeo?.dispose();
      this._particleShared.sparkleGeo?.dispose();
      this._particleShared.heartGeo?.dispose();
      this._particleShared = null;
    }

    // 2. Begleit-Tier sauber entsorgen (inkl. flourNoseGroup am headPivot)
    if (this.petMesh) {
      this.petMesh.dispose();
      this.petMesh = null;
    }
    this._flourNoseGroup = null;

    // 3. Shadow-Map & Szenenbaum entsorgen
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

    // 4. Alle lokal erzeugten Materialien, die evtl. nicht am Baum hängen, vorsorglich entsorgen
    if (this._mats) {
      for (const mat of Object.values(this._mats)) {
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
        }
      }
      this._mats = null;
    }

    // 5. Nur unsere lokal erzeugten Canvas-Texturen entsorgen (gecachte textures.js-Texturen bleiben intakt!)
    for (const tex of this._ownedTextures) {
      if (tex && typeof tex.dispose === 'function') {
        tex.dispose();
      }
    }
    this._ownedTextures = [];

    this._bruno = null;
    this._ovenGlowMat = null;
    this._ovenFlames = [];
    this._buntingFlags = [];
    this._rollingPinGroup = null;
    this._tableHaloMesh = null;
    this._tableStages = null;
    this._cutoutMarkers = [];
    this._particleGroup = null;
  }
}
