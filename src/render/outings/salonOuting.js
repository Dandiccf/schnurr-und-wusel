import * as THREE from '../../../vendor/three.module.min.js';
import { PetMesh } from '../petMesh.js?v=34';
import {
  createFeltTexture,
  createFeltBumpMap,
  createWallpaperTexture,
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

// --- Prozedurale Salon-Texturen (Pastell-Puppenhaus, 100 % eigenständig entsorgbar) ---

function createSalonTileTexture() {
  const pair = safeCreateCanvas(512, 512);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Sanfte helle Creme-Fugen
  ctx.fillStyle = '#e7ddd0';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const cell = 512 / tiles;
  const grout = 6;
  let seed = 9421;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const isMint = (row + col) % 2 === 1;
      const x = col * cell + grout * 0.5;
      const y = row * cell + grout * 0.5;
      const w = cell - grout;
      const h = cell - grout;

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      if (isMint) {
        grad.addColorStop(0, '#d8f1e7');
        grad.addColorStop(0.55, '#c5e6da');
        grad.addColorStop(1, '#b4dacd');
      } else {
        grad.addColorStop(0, '#fffaf0');
        grad.addColorStop(0.55, '#fbf2e4');
        grad.addColorStop(1, '#f3e5d2');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, 10);
      } else {
        ctx.rect(x, y, w, h);
      }
      ctx.fill();

      // Zarte handglasierte Keramik-Sprenkel
      for (let i = 0; i < 24; i++) {
        const sx = x + 8 + rand() * (w - 16);
        const sy = y + 8 + rand() * (h - 16);
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 255, 252, 0.28)' : 'rgba(130, 155, 148, 0.1)';
        ctx.beginPath();
        ctx.arc(sx, sy, 1 + rand() * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sanfter Glanzrand innen
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 8);
      } else {
        ctx.rect(x + 3, y + 3, w - 6, h - 6);
      }
      ctx.stroke();
    }
  }

  return makeCanvasTex(canvas, { repeatX: 3.4, repeatY: 2.5, repeat: true });
}

function createSalonSignTexture() {
  const pair = safeCreateCanvas(320, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Zartrosa-Creme Hintergrund
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#fff7f8');
  bg.addColorStop(1, '#fce6eb');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 320, 256);

  // Feiner goldener Zierrahmen
  ctx.strokeStyle = '#d9ae5e';
  ctx.lineWidth = 6;
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(14, 14, 292, 228, 22);
    ctx.stroke();
  } else {
    ctx.strokeRect(14, 14, 292, 228);
  }

  // Zarter ovaler Spiegel-Glanz im Hintergrund der Pfote
  const ovalGrad = ctx.createRadialGradient(160, 102, 8, 160, 102, 72);
  ovalGrad.addColorStop(0, '#ffffff');
  ovalGrad.addColorStop(0.65, '#e2f5f2');
  ovalGrad.addColorStop(1, '#cdeae5');
  ctx.fillStyle = ovalGrad;
  ctx.beginPath();
  ctx.ellipse(160, 102, 66, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e0b868';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Diagonale Spiegel-Glanzstreifen
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(118, 86);
  ctx.lineTo(148, 60);
  ctx.moveTo(126, 106);
  ctx.lineTo(156, 80);
  ctx.stroke();

  // Niedliche rosa Pfote in der Spiegel-Mitte
  ctx.fillStyle = '#eb8aa6';
  ctx.beginPath();
  ctx.ellipse(160, 114, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  const toes = [
    [135, 92, 9],
    [151, 82, 9.5],
    [169, 82, 9.5],
    [185, 92, 9]
  ];
  for (const [tx, ty, r] of toes) {
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Funkel-Sternchen in Gold
  ctx.fillStyle = '#f2c14e';
  for (const [sx, sy, sr] of [[86, 62, 7], [236, 64, 8], [244, 128, 5.5], [78, 126, 5.5]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Schriftzug unten
  ctx.fillStyle = '#7c4e5b';
  ctx.font = 'bold 28px "Trebuchet MS", "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Locke & Glanz', 160, 186);

  ctx.fillStyle = '#b47b8c';
  ctx.font = 'bold 18px "Trebuchet MS", "Nunito", sans-serif';
  ctx.fillText('Pfoten-Salon', 160, 218);

  return makeCanvasTex(canvas, { repeat: false });
}

function createMirrorGlassTexture() {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Heller pastell-silbriger Spiegel-Verlauf
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.38, '#e3f4f6');
  grad.addColorStop(0.72, '#cfe7ee');
  grad.addColorStop(1, '#f7ebf2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Weiche diagonale Lichtreflexe
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(30, 165);
  ctx.lineTo(175, 20);
  ctx.stroke();

  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(74, 210);
  ctx.lineTo(222, 62);
  ctx.stroke();

  // Zarte Glitzer-Pünktchen
  ctx.fillStyle = 'rgba(255, 250, 232, 0.9)';
  for (const [x, y, r] of [[68, 66, 5], [192, 82, 4], [174, 178, 4.5]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeCanvasTex(canvas, { repeat: false });
}

function createSalonWindowSkyTexture() {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Sonniger Pastell-Morgenhimmel
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#85cbf5');
  sky.addColorStop(0.58, '#cbeafa');
  sky.addColorStop(1, '#fff3dc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 256);

  // Warme strahlende Sonne
  const sunGrad = ctx.createRadialGradient(184, 60, 10, 184, 60, 64);
  sunGrad.addColorStop(0, '#fff8c8');
  sunGrad.addColorStop(0.45, 'rgba(255, 226, 138, 0.72)');
  sunGrad.addColorStop(1, 'rgba(255, 226, 138, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(184, 60, 64, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffeb9e';
  ctx.beginPath();
  ctx.arc(184, 60, 22, 0, Math.PI * 2);
  ctx.fill();

  // Flauschige Stop-Motion-Wölkchen
  const drawCloud = (cx, cy, s) => {
    ctx.fillStyle = 'rgba(255, 253, 249, 0.95)';
    for (const [dx, dy, r] of [[-24, 6, 18], [0, -4, 24], [24, 6, 17], [6, 10, 18]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  drawCloud(74, 88, 0.95);
  drawCloud(166, 136, 0.72);

  // Blühender Frühlings-Hügel am Horizont
  ctx.fillStyle = '#97cf84';
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(0, 210);
  ctx.quadraticCurveTo(96, 174, 178, 206);
  ctx.quadraticCurveTo(224, 218, 256, 198);
  ctx.lineTo(256, 256);
  ctx.closePath();
  ctx.fill();

  return makeCanvasTex(canvas, { repeat: false });
}

function createSalonPosterTexture() {
  const pair = safeCreateCanvas(256, 192);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Mint-Creme Farbtafel
  ctx.fillStyle = '#e7f5f0';
  ctx.fillRect(0, 0, 256, 192);

  ctx.strokeStyle = '#d9ae5e';
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, 232, 168);

  // 3 pastellfarbene Schleifen-Symbole
  const bowColors = ['#f299b4', '#8ad6c0', '#f7cf6a'];
  for (let i = 0; i < 3; i++) {
    const cx = 62 + i * 66;
    const cy = 72;
    ctx.fillStyle = bowColors[i];
    ctx.beginPath();
    ctx.ellipse(cx - 14, cy, 14, 10, -0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + 14, cy, 14, 10, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5f8';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#6f4e5a';
  ctx.font = 'bold 22px "Trebuchet MS", "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Heute im Angebot:', 128, 124);

  ctx.fillStyle = '#c86b8b';
  ctx.font = 'bold 24px "Trebuchet MS", "Nunito", sans-serif';
  ctx.fillText('Seiden-Glanz! ✨', 128, 154);

  return makeCanvasTex(canvas, { repeat: false });
}

// --- Haupt-Klasse: 3D-Innenraum-Bühne „✂️ Pfoten-Salon Locke & Glanz“ ---

const LOCATION_TITLE = '✂️ Pfoten-Salon „Locke & Glanz“';

const STEP_META = [
  {
    stepTitle: 'Schaumbad einlassen',
    stepHint: 'Klick auf die Keramik-Schaumwanne, damit dein Tier fröhlich ins glitzernde Blubberbad hüpft!',
    stepCta: '🫧 Schaumbad einlassen'
  },
  {
    stepTitle: 'Flauschi-Föhn',
    stepHint: 'Klick auf den Styling-Tisch mit dem goldenen Föhn, um das Fell herrlich flauschig zu föhnen!',
    stepCta: '💨 Flauschi-Föhn'
  },
  {
    stepTitle: 'Glanz-Styling',
    stepHint: 'Klick auf den Styling-Tisch oder die Bürste für seidigen Glanz & süße Salon-Sternchen!',
    stepCta: '🎀 Glanz-Styling'
  },
  {
    stepTitle: '✓ Fertig (3/3)',
    stepHint: 'Was für ein flauschiger Seiden-Glanz! Friseurin Flora schenkt euch das fröhliche Blasen-Set.',
    stepCta: '🎉 Blasen-Set mitnehmen & heim!'
  }
];

const WAYPOINTS = {
  tubFront: { x: -1.42, y: 0, z: 0.72, lookAt: [-2.0, 0.65, -0.7] },
  centerRug: { x: -0.18, y: 0, z: 1.28, lookAt: [0.1, 1.15, -1.75] },
  tableFront: { x: 1.05, y: 0, z: 0.56, lookAt: [1.55, 1.05, -1.15] },
  inTub: { x: -2.0, y: 0.42, z: -0.7, lookAt: [-0.45, 0.95, 1.55] },
  onTable: { x: 1.55, y: 0.89, z: -1.15, lookAt: [0.35, 1.12, 1.8] }
};

export class SalonOutingScene {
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

    // Styling-Fortschritt & Schabernack-Status
    this.step = 0;
    this.maxSteps = 3;
    this.mischiefState = null; // null | 'bubbles' | 'blowdry'
    this.mischiefResolvedCount = 0;
    this.bonusCoins = 0;

    // Interne Schabernack-Timer
    this._elapsed = 0;
    this._bubblesTriggered = false;
    this._bubblesTriggerDelay = -1;
    this._blowdryTriggered = false;
    this._blowdryTriggerDelay = -1;

    // 3D-Animations-Referenzen
    this._flora = null;
    this._floraCheerTimer = 0;
    this._buntingFlags = [];
    this._tubHaloMesh = null;
    this._tableHaloMesh = null;
    this._tubWaterMesh = null;
    this._tubFoamCluster = null;
    this._rubberDuck = null;
    this._dryerGroup = null;
    this._dryerAnimTimer = 0;
    this._brushGroup = null;
    this._brushAnimTimer = 0;
    this._giftSetGroup = null;
    this._giftPopTimer = 0;
    this._mirrorBulbs = [];

    // Begleit-Tier-Extras (3D-Schaum-Krone & Glanz-Ring + Puff-Bounce)
    this._foamCrownGroup = null;
    this._foamCrownPop = 0;
    this._shineHaloGroup = null;
    this._shineStars = [];
    this._puffTarget = 0;
    this._puffCurrent = 0;
    this._puffVel = 0;

    // Partikel-Pools (Seifenblasen, Föhn-Wind, Glitzer & Herzen)
    this._ambientBubbles = [];
    this._bubbleSpawnTimer = 0;
    this._particles = [];
    this._particleShared = null;
    this._windSpawnTimer = 0;
    this._doneSparkleTimer = 0;

    // Begleit-Tier-KI & weiche Positions-Übergänge
    this._petAI = {
      x: -1.15,
      y: 0,
      z: 0.95,
      yaw: -0.7,
      targetKey: 'tubFront',
      waitTimer: 1.0,
      speed: 0,
      jumpTimer: 0,
      jumpDuration: 0.65,
      jumpHeight: 0.45,
      hopArc: null, // { fromX, fromY, fromZ, toX, toY, toZ, age, duration, peak }
      state: 'idle',
      tailMood: 'happy',
      earMood: 'forward',
      pupilScale: 1.06,
      lookTarget: new THREE.Vector3(-2.0, 0.65, -0.7)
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
      pos: [0, 5.0, 7.6],
      target: [0, 1.15, -0.55],
      fov: 40
    };
  }

  getState() {
    const clampedStep = clamp(this.step, 0, this.maxSteps);
    const meta = STEP_META[clampedStep] || STEP_META[0];
    const done = clampedStep >= this.maxSteps;

    let mischief = null;
    if (this.mischiefState === 'bubbles') {
      mischief = {
        kind: 'bubbles',
        petName: this.petName,
        text: 'Blubb! Eine Schaum-Krone!! 🫧',
        actionLabel: '🫧 Blasen zerplatzen! (+6 🪙)'
      };
    } else if (this.mischiefState === 'blowdry') {
      mischief = {
        kind: 'blowdry',
        petName: this.petName,
        text: 'Huch, ich bin eine kleine Wolke!! 💨',
        actionLabel: '🪮 Sanft kämmen! (+6 🪙)'
      };
    }

    return {
      step: clampedStep,
      maxSteps: this.maxSteps,
      done,
      locationTitle: LOCATION_TITLE,
      stepTitle: meta.stepTitle,
      stepHint: meta.stepHint,
      stepCta: meta.stepCta,
      mischief,
      mischiefResolvedCount: this.mischiefResolvedCount,
      bonusCoins: this.bonusCoins,
      stars: clampedStep
    };
  }

  init(petData = null, opts = {}) {
    if (this.root) {
      this.dispose();
    }
    this._disposed = false;
    this._initOpts = opts || {};

    this.petData = petData && typeof petData === 'object'
      ? { ...petData }
      : {
          id: 'salon-pet',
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
    this._bubblesTriggered = false;
    this._bubblesTriggerDelay = -1;
    this._blowdryTriggered = false;
    this._blowdryTriggerDelay = -1;
    this._floraCheerTimer = 0.7;
    this._dryerAnimTimer = 0;
    this._brushAnimTimer = 0;
    this._giftPopTimer = 0;
    this._foamCrownPop = 0;
    this._puffTarget = 0;
    this._puffCurrent = 0;
    this._puffVel = 0;
    this._ambientBubbles = [];
    this._particles = [];
    this._buntingFlags = [];
    this._mirrorBulbs = [];
    this._shineStars = [];
    this._bubbleSpawnTimer = 0;
    this._windSpawnTimer = 0;
    this._doneSparkleTimer = 0;

    this.root = new THREE.Group();
    this.root.name = 'SalonOutingScene';

    // Gemeinsame warme Pastell-, Holz- & Stop-Motion-Filz-Materialien
    this._mats = this._createSharedMaterials();

    // 1. Beleuchtung (strikt 3 leichte Lichter, 0 PointLights!)
    this._buildLights();

    // 2. Puppenhaus-Diorama-Raum (9.0 × 6.4 m, offen nach +Z)
    this._buildRoomArchitecture();

    // 3. Requisiten
    this._buildFoamBathtub();
    this._buildStylingStation();
    this._buildShampooShelf();
    this._buildStylistFlora();

    // 4. Partikel-Container (Seifenblasen, Föhn-Wind, Glitzer & Herzen)
    this._buildParticleSystem();

    // 5. Echtes 3D-Begleit-Tier (PetMesh) inkl. 3D-Schaum-Krone & Glanz-Ring
    this._buildCompanionPet();

    this._syncSalonStageVisuals();
    this._emitStateChange({ event: 'init' });
    return this.root;
  }

  _createSharedMaterials() {
    const feltBump = createFeltBumpMap();
    const woodTex = createWoodFloorTexture();
    const tileTex = this._trackTex(createSalonTileTexture());
    const wallTex = createWallpaperTexture('#faecec');

    return {
      floorTile: new THREE.MeshStandardMaterial({
        map: tileTex,
        color: tileTex ? '#ffffff' : '#d8eee6',
        roughness: 0.62,
        metalness: 0.02
      }),
      wallPastel: new THREE.MeshStandardMaterial({
        map: wallTex,
        color: '#fff6f6',
        roughness: 0.9,
        metalness: 0.0
      }),
      wainscotRose: new THREE.MeshStandardMaterial({
        color: '#f5dce0',
        roughness: 0.78,
        metalness: 0.01
      }),
      wainscotTrim: new THREE.MeshStandardMaterial({
        color: '#fff8ee',
        roughness: 0.72,
        metalness: 0.02
      }),
      woodLight: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#e8c79d',
        roughness: 0.72,
        metalness: 0.02
      }),
      woodWarm: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#cf9b68',
        roughness: 0.72,
        metalness: 0.02
      }),
      woodDark: new THREE.MeshStandardMaterial({
        color: '#936038',
        roughness: 0.76,
        metalness: 0.02
      }),
      ceramicWhite: new THREE.MeshStandardMaterial({
        color: '#fffdf9',
        roughness: 0.24,
        metalness: 0.04
      }),
      ceramicMint: new THREE.MeshStandardMaterial({
        color: '#a8ded0',
        roughness: 0.3,
        metalness: 0.04
      }),
      ceramicPink: new THREE.MeshStandardMaterial({
        color: '#f6bfd0',
        roughness: 0.32,
        metalness: 0.04
      }),
      brassGold: new THREE.MeshStandardMaterial({
        color: '#e6be62',
        roughness: 0.26,
        metalness: 0.72
      }),
      goldSoft: new THREE.MeshStandardMaterial({
        color: '#f2ce74',
        roughness: 0.32,
        metalness: 0.52,
        emissive: new THREE.Color('#6a4c10'),
        emissiveIntensity: 0.1
      }),
      waterTurquoise: new THREE.MeshPhysicalMaterial({
        color: '#7be1dc',
        roughness: 0.14,
        metalness: 0.04,
        emissive: new THREE.Color('#34a8a8'),
        emissiveIntensity: 0.24,
        transparent: true,
        opacity: 0.9
      }),
      foamWhite: new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.38,
        metalness: 0.02,
        emissive: new THREE.Color('#e6f8ff'),
        emissiveIntensity: 0.2,
        sheen: 0.55,
        sheenColor: new THREE.Color('#fff5fb')
      }),
      velvetMat: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#efa9bf', '#d7849f', false),
        bumpMap: feltBump,
        bumpScale: 0.026,
        roughness: 0.88,
        sheen: 0.65,
        sheenRoughness: 0.7,
        sheenColor: new THREE.Color('#ffe5ef')
      }),
      feltMint: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#9fdac7', '#7cc2ac', false),
        bumpMap: feltBump,
        bumpScale: 0.024,
        roughness: 0.9,
        sheen: 0.5,
        sheenColor: new THREE.Color('#e8fff7')
      }),
      feltLavender: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#cdb5e8', '#ae90cf', false),
        bumpMap: feltBump,
        bumpScale: 0.024,
        roughness: 0.9,
        sheen: 0.5,
        sheenColor: new THREE.Color('#f7eeff')
      }),
      feltCream: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#fdf4e7', '#ebdcc7', false),
        bumpMap: feltBump,
        bumpScale: 0.024,
        roughness: 0.9,
        sheen: 0.45,
        sheenColor: new THREE.Color('#fffdf8')
      }),
      feltRose: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#f29ab4', '#d67896', false),
        bumpMap: feltBump,
        bumpScale: 0.025,
        roughness: 0.88,
        sheen: 0.58,
        sheenColor: new THREE.Color('#ffe6ee')
      }),
      feltYellow: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture('#f9db7b', '#e2be56', false),
        bumpMap: feltBump,
        bumpScale: 0.022,
        roughness: 0.88,
        sheen: 0.45,
        sheenColor: new THREE.Color('#fff8dd')
      }),
      shadowDisc: new THREE.MeshBasicMaterial({
        map: createSoftShadowTexture(),
        transparent: true,
        opacity: 0.48,
        depthWrite: false
      })
    };
  }

  _buildLights() {
    // Strikt max. 3 Lichter in this.root, 0 PointLights! (iPad 60 FPS Budget)
    const ambient = new THREE.AmbientLight('#fff4f0', 0.68);
    const hemi = new THREE.HemisphereLight('#fffaf5', '#d8b8c2', 0.72);
    const dir = new THREE.DirectionalLight('#fff2da', 1.38);
    dir.position.set(4.0, 7.2, 4.6);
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

    dir.target.position.set(0, 0.85, -0.6);
    this._dirLight = dir;

    this.root.add(ambient, hemi, dir, dir.target);
  }

  _buildRoomArchitecture() {
    const room = new THREE.Group();
    room.name = 'SalonRoom';

    // Puppenhaus-Holzsockel (9.4 × 6.8 m)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.24, 6.8),
      this._mats.woodWarm
    );
    plinth.position.set(0, -0.14, 0);
    room.add(plinth);

    // Pastell-Mint & Creme Schachbrett-Fliesenboden (9.0 × 6.4 m)
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.06, 6.4),
      this._mats.floorTile
    );
    floor.position.set(0, -0.03, 0);
    floor.receiveShadow = true;
    room.add(floor);

    // Gemütlicher gefilzter Pastell-Teppich mit geflochtenem Creme-Rand vorn in der Mitte
    const rugOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.2, 0.022, 28),
      this._mats.feltCream
    );
    rugOuter.scale.set(1.22, 1, 0.88);
    rugOuter.position.set(-0.22, 0.011, 1.22);
    const rugInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.98, 0.026, 26),
      this._mats.feltRose
    );
    rugInner.scale.set(1.22, 1, 0.88);
    rugInner.position.set(-0.22, 0.013, 1.22);
    room.add(rugOuter, rugInner);

    // Wände (9.0 × 6.4 m, Höhe 3.95 m, offen nach +Z)
    const wallH = 3.95;
    const wallT = 0.22;

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.22, wallH, wallT),
      this._mats.wallPastel
    );
    backWall.position.set(0, wallH * 0.5, -3.2 - wallT * 0.5);
    room.add(backWall);

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, wallH, 6.4),
      this._mats.wallPastel
    );
    leftWall.position.set(-4.5 - wallT * 0.5, wallH * 0.5, 0);
    room.add(leftWall);

    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, wallH, 6.4),
      this._mats.wallPastel
    );
    rightWall.position.set(4.5 + wallT * 0.5, wallH * 0.5, 0);
    room.add(rightWall);

    // Rosa-Creme Holz-Vertäfelung (Wainscoting) unten + Zierleisten + Sockelleisten
    const wainscotH = 1.06;
    const backWain = new THREE.Mesh(
      new THREE.BoxGeometry(8.98, wainscotH, 0.06),
      this._mats.wainscotRose
    );
    backWain.position.set(0, wainscotH * 0.5, -3.17);
    const backRail = new THREE.Mesh(
      new THREE.BoxGeometry(9.02, 0.085, 0.1),
      this._mats.wainscotTrim
    );
    backRail.position.set(0, wainscotH + 0.02, -3.15);
    const backBase = new THREE.Mesh(
      new THREE.BoxGeometry(9.02, 0.14, 0.1),
      this._mats.wainscotTrim
    );
    backBase.position.set(0, 0.07, -3.15);
    room.add(backWain, backRail, backBase);

    // Feine cremeweiße Vertäfelungs-Latten an der Rückwand
    const slatGeo = new THREE.BoxGeometry(0.055, wainscotH - 0.16, 0.03);
    for (let sx = -4.0; sx <= 4.01; sx += 0.8) {
      const slat = new THREE.Mesh(slatGeo, this._mats.wainscotTrim);
      slat.position.set(sx, wainscotH * 0.5 + 0.03, -3.135);
      room.add(slat);
    }

    for (const side of [-1, 1]) {
      const wx = side * 4.47;
      const sideWain = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, wainscotH, 6.38),
        this._mats.wainscotRose
      );
      sideWain.position.set(wx, wainscotH * 0.5, 0);
      const sideRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.085, 6.4),
        this._mats.wainscotTrim
      );
      sideRail.position.set(side * 4.45, wainscotH + 0.02, 0);
      const sideBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.14, 6.4),
        this._mats.wainscotTrim
      );
      sideBase.position.set(side * 4.45, 0.07, 0);
      room.add(sideWain, sideRail, sideBase);

      // Warme Puppenhaus-Holzpfosten vorn an den offenen Seitenkanten
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, wallH + 0.12, 0.24),
        this._mats.woodLight
      );
      post.position.set(side * 4.61, wallH * 0.5, 3.22);
      room.add(post);
    }

    // Deckenbalken oben — vorderer Balken extra hoch (+0.44 m), damit Fenster & Schild 100 % frei sind!
    const topBackBeam = new THREE.Mesh(
      new THREE.BoxGeometry(9.46, 0.2, 0.28),
      this._mats.woodLight
    );
    topBackBeam.position.set(0, wallH + 0.04, -3.22);
    const topFrontBeam = new THREE.Mesh(
      new THREE.BoxGeometry(9.46, 0.16, 0.22),
      this._mats.woodLight
    );
    topFrontBeam.position.set(0, wallH + 0.44, 2.95);
    room.add(topBackBeam, topFrontBeam);

    // --- Sonniges Salon-Fenster an der Rückwand ---
    this._buildSunnySalonWindow(room, -0.05, 2.28, -3.14);

    // --- Bunte Pastell-Wimpelkette unter der Decke ---
    this._buildPastelBunting(room);

    // --- Gerahmtes Pfoten-Spiegel-Schild (Rückwand links) ---
    this._buildSalonSignFrame(room, -2.75, 2.38, -3.14);

    // --- Seiten-Deko (Handtuch-Regal links, Salon-Poster & Wäschekorb rechts, Pflanze) ---
    this._buildSideDecor(room);

    setShadows(room, true, true);
    floor.castShadow = false;
    rugOuter.castShadow = false;
    rugInner.castShadow = false;
    this.root.add(room);
  }

  _buildSunnySalonWindow(parent, wx, wy, wz) {
    const win = new THREE.Group();
    win.name = 'SalonSunnyWindow';
    win.position.set(wx, wy, wz);

    const winW = 2.38;
    const winH = 1.58;

    // Himmel- & Sonnen-Backdrop
    const skyTex = this._trackTex(createSalonWindowSkyTexture());
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      color: skyTex ? '#ffffff' : '#a9def9'
    });
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.16, winH - 0.16), skyMat);
    skyPlane.position.z = 0.02;
    win.add(skyPlane);

    // Cremeweißer Holz-Fensterrahmen
    const frameDepth = 0.14;
    const frameThick = 0.11;
    const topF = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.14, frameThick, frameDepth), this._mats.wainscotTrim);
    topF.position.set(0, winH * 0.5, 0.05);
    const botF = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.28, 0.12, 0.24), this._mats.wainscotTrim);
    botF.position.set(0, -winH * 0.5, 0.1);
    const leftF = new THREE.Mesh(new THREE.BoxGeometry(frameThick, winH, frameDepth), this._mats.wainscotTrim);
    leftF.position.set(-winW * 0.5, 0, 0.05);
    const rightF = new THREE.Mesh(new THREE.BoxGeometry(frameThick, winH, frameDepth), this._mats.wainscotTrim);
    rightF.position.set(winW * 0.5, 0, 0.05);
    win.add(topF, botF, leftF, rightF);

    // Sprossenkreuz
    for (const sx of [-winW * 0.17, winW * 0.17]) {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, winH - 0.12, 0.06), this._mats.wainscotTrim);
      vBar.position.set(sx, 0, 0.06);
      win.add(vBar);
    }
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(winW - 0.12, 0.05, 0.06), this._mats.wainscotTrim);
    hBar.position.set(0, 0.06, 0.06);
    win.add(hBar);

    // Zarte geraffte Pastell-Lavendel Filz-Vorhänge links & rechts + goldene Stange
    for (const side of [-1, 1]) {
      const curtain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.19, winH + 0.18, 10),
        this._mats.feltLavender
      );
      curtain.scale.set(1.0, 1.0, 0.45);
      curtain.position.set(side * (winW * 0.5 + 0.13), -0.02, 0.12);
      curtain.rotation.z = side * -0.05;
      // Kleine rosa Raff-Schleife
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 6, 12), this._mats.feltRose);
      tie.rotation.x = Math.PI / 2;
      tie.scale.set(1, 0.55, 1);
      tie.position.set(side * (winW * 0.5 + 0.13), -0.22, 0.13);
      win.add(curtain, tie);
    }

    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, winW + 0.74, 10), this._mats.brassGold);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, winH * 0.5 + 0.12, 0.14);
    win.add(rod);
    for (const side of [-1, 1]) {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), this._mats.brassGold);
      finial.position.set(side * (winW * 0.5 + 0.39), winH * 0.5 + 0.12, 0.14);
      win.add(finial);
    }

    // Kleiner Pastell-Blumentopf mit Blümchen auf der Fensterbank
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.078, 0.14, 12), this._mats.ceramicPink);
    pot.position.set(-0.68, -winH * 0.5 + 0.12, 0.13);
    const leafMat = new THREE.MeshStandardMaterial({ color: '#78b878', roughness: 0.8 });
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), leafMat);
    bush.position.set(-0.68, -winH * 0.5 + 0.23, 0.13);
    const blossomMat = new THREE.MeshStandardMaterial({ color: '#f8d2e4', roughness: 0.7 });
    const centerMat = new THREE.MeshStandardMaterial({ color: '#f7ca59', roughness: 0.6 });
    for (const [fx, fy, fz] of [[-0.05, 0.07, 0.05], [0.05, 0.09, 0.03], [0, 0.12, -0.02]]) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), blossomMat);
      fl.position.set(-0.68 + fx, -winH * 0.5 + 0.23 + fy, 0.13 + fz);
      const fc = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), centerMat);
      fc.position.set(-0.68 + fx, -winH * 0.5 + 0.24 + fy, 0.15 + fz);
      win.add(fl, fc);
    }
    win.add(pot, bush);

    // Zwei ganz zarte goldene Sonnenstrahl-Bänder (ohne Schatten)
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#ffefc2',
      transparent: true,
      opacity: 0.068,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    for (const bx of [-0.42, 0.42]) {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 3.5), beamMat);
      beam.position.set(bx - 0.28, -0.95, 1.45);
      beam.rotation.set(-0.62, 0.16, 0.2);
      beam.castShadow = false;
      beam.receiveShadow = false;
      win.add(beam);
    }

    parent.add(win);
  }

  _buildPastelBunting(parent) {
    const garland = new THREE.Group();
    garland.name = 'SalonPastelBunting';

    const flagColors = ['#f6a6c1', '#9fe0cc', '#fbe088', '#cbb5ee', '#fbc3a0', '#a6d8f5'];
    const flagMats = flagColors.map(
      (hex) =>
        new THREE.MeshPhysicalMaterial({
          color: hex,
          roughness: 0.88,
          sheen: 0.45,
          sheenColor: new THREE.Color('#ffffff'),
          side: THREE.DoubleSide
        })
    );

    const startX = -4.25;
    const endX = 4.25;
    const sag = 0.48;
    const baseY = 3.74;
    const baseZ = -2.35;

    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = lerp(startX, endX, u);
      const y = baseY - Math.sin(u * Math.PI) * sag;
      const z = baseZ + Math.sin(u * Math.PI) * 0.38;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const rope = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.015, 6, false),
      this._mats.goldSoft
    );
    garland.add(rope);

    const triShape = new THREE.Shape();
    triShape.moveTo(-0.17, 0);
    triShape.lineTo(0.17, 0);
    triShape.lineTo(0, -0.32);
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
      flag.userData.phase = i * 0.62;
      garland.add(flag);
      this._buntingFlags.push(flag);
    }

    parent.add(garland);
  }

  _buildSalonSignFrame(parent, px, py, pz) {
    const signGroup = new THREE.Group();
    signGroup.name = 'SalonMirrorSign';
    signGroup.position.set(px, py, pz);

    // Goldener Außenrahmen + creme Innenrahmen
    const outerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 1.1, 0.07),
      this._mats.brassGold
    );
    const innerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.98, 0.08),
      this._mats.wainscotTrim
    );
    const artTex = this._trackTex(createSalonSignTexture());
    const artMat = new THREE.MeshStandardMaterial({
      map: artTex,
      color: artTex ? '#ffffff' : '#fce8ee',
      roughness: 0.7
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.88), artMat);
    face.position.z = 0.044;

    // Kleine dekorative Gold-Schleife oben auf dem Rahmen
    const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), this._mats.feltRose);
    bowCenter.position.set(0, 0.56, 0.04);
    for (const side of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), this._mats.feltRose);
      loop.scale.set(1.25, 0.72, 0.55);
      loop.position.set(side * 0.09, 0.56, 0.035);
      loop.rotation.z = side * -0.22;
      signGroup.add(loop);
    }

    signGroup.add(outerFrame, innerFrame, face, bowCenter);
    parent.add(signGroup);
  }

  _buildSideDecor(parent) {
    // Linke Wand: Gemütliches Holz-Handtuchregal mit aufgerollten Pastell-Filz-Handtüchern
    const towelShelf = new THREE.Group();
    towelShelf.position.set(-4.26, 2.08, 0.15);
    towelShelf.rotation.y = Math.PI / 2;

    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.075, 0.36), this._mats.woodLight);
    towelShelf.add(plank);
    for (const bx of [-0.56, 0.56]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.28), this._mats.wainscotTrim);
      bracket.position.set(bx, -0.13, -0.02);
      towelShelf.add(bracket);
    }

    const towelMats = [this._mats.feltRose, this._mats.feltMint, this._mats.feltCream, this._mats.feltLavender];
    const rollGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.28, 12);
    const rollPos = [
      [-0.48, 0.12, 0],
      [-0.28, 0.12, 0],
      [-0.38, 0.27, 0],
      [0.02, 0.12, 0]
    ];
    for (let i = 0; i < rollPos.length; i++) {
      const [rx, ry, rz] = rollPos[i];
      const roll = new THREE.Mesh(rollGeo, towelMats[i % towelMats.length]);
      roll.rotation.x = Math.PI / 2;
      roll.position.set(rx, ry, rz);
      towelShelf.add(roll);
    }
    // Kleine Duftkerze rechts auf dem Handtuchregal
    const candleJar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.15, 12), this._mats.ceramicPink);
    candleJar.position.set(0.46, 0.11, 0);
    const candleWax = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.02, 10), this._mats.wainscotTrim);
    candleWax.position.set(0.46, 0.185, 0);
    towelShelf.add(candleJar, candleWax);
    parent.add(towelShelf);

    // Flauschige Zimmerpflanze im Mint-Keramiktopf vorne links
    const plant = new THREE.Group();
    plant.position.set(-3.78, 0, 1.92);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 14), this._mats.ceramicMint);
    pot.position.y = 0.17;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 12), this._mats.woodDark);
    soil.position.y = 0.33;
    const leafMat = new THREE.MeshStandardMaterial({ color: '#70b372', roughness: 0.8 });
    const leafSpecs = [
      [0, 0.52, 0, 0.21],
      [-0.14, 0.44, 0.08, 0.16],
      [0.14, 0.45, -0.06, 0.16],
      [0.06, 0.46, 0.14, 0.15],
      [-0.08, 0.58, -0.1, 0.14]
    ];
    for (const [lx, ly, lz, lr] of leafSpecs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(lr, 10, 8), leafMat);
      puff.scale.set(1.05, 0.85, 1.05);
      puff.position.set(lx, ly, lz);
      plant.add(puff);
    }
    plant.add(pot, soil);
    parent.add(plant);

    // Rechte Wand: Salon-Angebots-Tafel
    const posterGroup = new THREE.Group();
    posterGroup.position.set(4.42, 2.22, 0.35);
    posterGroup.rotation.y = -Math.PI / 2;

    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.9, 0.07), this._mats.brassGold);
    const posterTex = this._trackTex(createSalonPosterTexture());
    const pFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 0.76),
      new THREE.MeshStandardMaterial({
        map: posterTex,
        color: posterTex ? '#ffffff' : '#e7f5f0',
        roughness: 0.82
      })
    );
    pFace.position.z = 0.04;
    posterGroup.add(pFrame, pFace);
    parent.add(posterGroup);

    // Weicher Filz-Handtuchkorb vorne rechts
    const basket = new THREE.Group();
    basket.position.set(3.62, 0, 1.62);
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.42, 16), this._mats.woodLight);
    bBody.position.y = 0.21;
    const bRim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 8, 16), this._mats.feltCream);
    bRim.rotation.x = Math.PI / 2;
    bRim.position.y = 0.41;
    const fluff1 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), this._mats.feltRose);
    fluff1.scale.set(1.1, 0.72, 1.0);
    fluff1.position.set(-0.08, 0.44, 0.03);
    const fluff2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), this._mats.feltMint);
    fluff2.scale.set(1.05, 0.7, 1.0);
    fluff2.position.set(0.1, 0.43, -0.04);
    basket.add(bBody, bRim, fluff1, fluff2);
    parent.add(basket);
  }

  // --- Requisite 1: 🛁 Keramik-Schaumwanne (x: -2.0, z: -0.7) ---

  _buildFoamBathtub() {
    const tub = new THREE.Group();
    tub.name = 'SalonFoamBathtub';
    tub.position.set(-2.0, 0, -0.7);
    tub.rotation.y = 0.24;

    // Weicher Bodenschatten
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.65), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.01;
    tub.add(shadow);

    // 4 gedrechselte warme Holzfüßchen (Löwenpfoten-Look)
    const footPositions = [
      [-0.64, -0.34],
      [0.64, -0.34],
      [-0.64, 0.34],
      [0.64, 0.34]
    ];
    for (const [fx, fz] of footPositions) {
      const footBall = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), this._mats.woodWarm);
      footBall.scale.set(1.1, 0.82, 1.1);
      footBall.position.set(fx, 0.075, fz);
      const footCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.14, 10), this._mats.brassGold);
      footCollar.position.set(fx, 0.16, fz);
      tub.add(footBall, footCollar);
    }

    // Geschwungener Keramik-Wannenkorpus (organisch oval via skalierter Zylinder-Schale + Boden + Wulstrand!)
    const outerTub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.62, 0.56, 26, 1, true),
      this._mats.ceramicWhite
    );
    outerTub.scale.set(1.36, 1.0, 0.82);
    outerTub.position.y = 0.45;
    tub.add(outerTub);

    const innerTub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.58, 0.54, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: '#f2faf9',
        roughness: 0.28,
        side: THREE.BackSide
      })
    );
    innerTub.scale.set(1.34, 1.0, 0.8);
    innerTub.position.y = 0.46;
    tub.add(innerTub);

    const tubFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.6, 0.08, 22),
      this._mats.ceramicWhite
    );
    tubFloor.scale.set(1.34, 1.0, 0.8);
    tubFloor.position.y = 0.19;
    tub.add(tubFloor);

    // Abgerundeter Keramik-Wulstrand oben
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.068, 12, 30),
      this._mats.ceramicWhite
    );
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1.35, 0.82, 1.0);
    rim.position.y = 0.72;
    tub.add(rim);

    // Zarter rosa Keramik-Zierstreifen außen um die Wanne
    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.022, 8, 28),
      this._mats.ceramicPink
    );
    stripe.rotation.x = Math.PI / 2;
    stripe.scale.set(1.36, 0.82, 1.0);
    stripe.position.y = 0.42;
    tub.add(stripe);

    // Türkis-glitzerndes Badewasser
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(0.71, 0.66, 0.06, 24),
      this._mats.waterTurquoise
    );
    water.scale.set(1.32, 1.0, 0.79);
    water.position.y = 0.56;
    this._tubWaterMesh = water;
    tub.add(water);

    // Flauschige 3D-Schaum-Polster am Wasser- & Wannenrand
    const foamCluster = new THREE.Group();
    foamCluster.position.y = 0.6;
    const foamSpecs = [
      [-0.68, 0.05, -0.18, 0.18],
      [-0.52, 0.11, -0.26, 0.15],
      [-0.36, 0.06, -0.34, 0.14],
      [0.64, 0.08, -0.12, 0.19],
      [0.46, 0.12, -0.28, 0.14],
      [0.58, 0.06, 0.18, 0.15],
      [-0.6, 0.07, 0.2, 0.15],
      [-0.18, 0.04, 0.36, 0.13],
      [0.24, 0.05, 0.34, 0.14],
      [0.02, 0.03, -0.34, 0.15]
    ];
    for (const [fx, fy, fz, fr] of foamSpecs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(fr, 10, 8), this._mats.foamWhite);
      puff.scale.set(1.12, 0.78, 1.08);
      puff.position.set(fx, fy, fz);
      foamCluster.add(puff);
    }
    this._tubFoamCluster = foamCluster;
    tub.add(foamCluster);

    // Kleiner geschwungener Messing-Wasserhahn an der Rückseite/linken Seite der Wanne
    const faucet = new THREE.Group();
    faucet.position.set(-0.98, 0.72, -0.06);
    faucet.rotation.y = Math.PI / 2;

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.28, 10), this._mats.brassGold);
    stem.position.y = 0.14;
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.26, 0),
      new THREE.Vector3(0, 0.42, 0.08),
      new THREE.Vector3(0, 0.4, 0.22),
      new THREE.Vector3(0, 0.28, 0.28)
    ]);
    const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.026, 8, false), this._mats.brassGold);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.04, 10), this._mats.brassGold);
    nozzle.position.set(0, 0.27, 0.28);

    // Zwei niedliche Drehgriffe links & rechts
    for (const side of [-1, 1]) {
      const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.1, 8), this._mats.brassGold);
      valve.position.set(side * 0.13, 0.12, 0);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), this._mats.ceramicWhite);
      knob.position.set(side * 0.13, 0.19, 0);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 0.018), this._mats.brassGold);
      bar.position.set(side * 0.13, 0.19, 0);
      faucet.add(valve, knob, bar);
    }
    faucet.add(stem, spout, nozzle);
    tub.add(faucet);

    // Niedliche kleine gelbe Quietsche-Ente auf dem rechten Wannenrand
    const duck = new THREE.Group();
    duck.position.set(0.84, 0.81, 0.2);
    duck.rotation.y = -0.6;
    const duckMat = new THREE.MeshStandardMaterial({ color: '#ffd44c', roughness: 0.36 });
    const beakMat = new THREE.MeshStandardMaterial({ color: '#f28238', roughness: 0.45 });
    const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), duckMat);
    dBody.scale.set(1.18, 0.82, 0.95);
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), duckMat);
    dHead.position.set(0.055, 0.075, 0);
    const dBeak = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.048, 8), beakMat);
    dBeak.rotation.z = -Math.PI / 2;
    dBeak.position.set(0.112, 0.068, 0);
    duck.add(dBody, dHead, dBeak);
    this._rubberDuck = duck;
    tub.add(duck);

    // Kleiner Holz-Hocker vor der Wanne zum einfachen Hineinhüpfen
    const stoolTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.065, 0.34), this._mats.woodLight);
    stoolTop.position.set(0.1, 0.24, 0.82);
    tub.add(stoolTop);
    for (const sx of [-0.22, 0.22]) {
      for (const sz of [-0.1, 0.1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.22, 8), this._mats.woodWarm);
        leg.position.set(0.1 + sx, 0.11, 0.82 + sz);
        tub.add(leg);
      }
    }

    // Goldener Interaktions-Halo um die Schaumwanne (aktiv in Schritt 0!)
    const haloMat = new THREE.MeshBasicMaterial({
      color: '#ffd257',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const tubHalo = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.18, 32), haloMat);
    tubHalo.rotation.x = -Math.PI / 2;
    tubHalo.scale.set(1.16, 0.82, 1);
    tubHalo.position.set(0, 0.025, 0);
    this._tubHaloMesh = tubHalo;
    tub.add(tubHalo);

    setShadows(tub, true, true);
    shadow.castShadow = false;
    tubHalo.castShadow = false;
    water.castShadow = false;
    tagTree(tub, { salonInteract: 'tub' });
    this.root.add(tub);
  }

  // --- Requisite 2: 💨 Salon-Styling-Tisch mit goldenem Spiegel (x: 1.55, z: -1.15) ---

  _buildStylingStation() {
    const station = new THREE.Group();
    station.name = 'SalonStylingTable';
    station.position.set(1.55, 0, -1.15);
    station.rotation.y = -0.22;

    const tableW = 2.15;
    const tableD = 1.18;
    const tableH = 0.86;

    // 4 gedrechselte cremeweiße Tischbeine mit goldenen Füßchen
    const legGeo = new THREE.CylinderGeometry(0.062, 0.048, tableH - 0.08, 12);
    const tipGeo = new THREE.CylinderGeometry(0.049, 0.044, 0.1, 10);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const lx = sx * (tableW * 0.5 - 0.16);
        const lz = sz * (tableD * 0.5 - 0.15);
        const leg = new THREE.Mesh(legGeo, this._mats.wainscotTrim);
        leg.position.set(lx, (tableH - 0.08) * 0.5, lz);
        const tip = new THREE.Mesh(tipGeo, this._mats.brassGold);
        tip.position.set(lx, 0.05, lz);
        station.add(leg, tip);
      }
    }

    // Zarge + 2 süße pastellrosa Schubladen mit goldenen Knöpfchen
    const apron = new THREE.Mesh(new THREE.BoxGeometry(tableW - 0.14, 0.22, tableD - 0.14), this._mats.wainscotTrim);
    apron.position.set(0, tableH - 0.16, 0);
    station.add(apron);

    for (const dx of [-0.46, 0.46]) {
      const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.15, 0.04), this._mats.wainscotRose);
      drawer.position.set(dx, tableH - 0.16, tableD * 0.5 - 0.06);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), this._mats.brassGold);
      knob.position.set(dx, tableH - 0.16, tableD * 0.5 - 0.02);
      station.add(drawer, knob);
    }

    // Untere Ablage unter dem Tisch (mit Handtuch-Stapel)
    const underShelf = new THREE.Mesh(new THREE.BoxGeometry(tableW - 0.34, 0.05, tableD - 0.32), this._mats.woodLight);
    underShelf.position.set(0, 0.24, 0);
    const folded1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.34), this._mats.feltMint);
    folded1.position.set(-0.34, 0.31, 0);
    const folded2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.32), this._mats.feltCream);
    folded2.position.set(-0.34, 0.39, 0);
    station.add(underShelf, folded1, folded2);

    // Dicke helle Holz-Arbeitsplatte
    const top = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.085, tableD), this._mats.woodLight);
    top.position.set(0, tableH - 0.02, 0);
    station.add(top);

    // Weiche Samt-Pflegematte mittig auf dem Styling-Tisch (Sitzplatz fürs Tier!)
    const velvetPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.48, 0.036, 24),
      this._mats.velvetMat
    );
    velvetPad.scale.set(1.22, 1, 0.92);
    velvetPad.position.set(0, tableH + 0.032, 0.04);
    const padBorder = new THREE.Mesh(
      new THREE.TorusGeometry(0.465, 0.022, 8, 26),
      this._mats.goldSoft
    );
    padBorder.rotation.x = Math.PI / 2;
    padBorder.scale.set(1.22, 0.92, 1);
    padBorder.position.set(0, tableH + 0.038, 0.04);
    station.add(velvetPad, padBorder);

    // --- Großer ovaler goldener Salon-Spiegel hinten auf dem Styling-Tisch ---
    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(0, tableH + 0.72, -tableD * 0.5 + 0.09);

    // Zwei kleine Gold-Stützen zum Tisch
    for (const sx of [-0.52, 0.52]) {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.42, 10), this._mats.brassGold);
      stand.position.set(sx, -0.52, 0);
      mirrorGroup.add(stand);
    }

    // Ovaler Gold-Rahmen
    const mirrorFrame = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.062, 12, 32),
      this._mats.brassGold
    );
    mirrorFrame.scale.set(1.18, 0.94, 0.65);
    mirrorGroup.add(mirrorFrame);

    // Gold-Krönchen-Ornament oben am Spiegelrahmen
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), this._mats.brassGold);
    crest.scale.set(1.35, 0.8, 0.6);
    crest.position.set(0, 0.62, 0.01);
    mirrorGroup.add(crest);

    // Schimmernde Spiegelfläche (mit prozeduraler Glanz-Textur)
    const mirrorTex = this._trackTex(createMirrorGlassTexture());
    const mirrorGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.59, 28),
      new THREE.MeshStandardMaterial({
        map: mirrorTex,
        color: mirrorTex ? '#ffffff' : '#dff3f7',
        roughness: 0.14,
        metalness: 0.22
      })
    );
    mirrorGlass.scale.set(1.18, 0.94, 1);
    mirrorGlass.position.z = 0.01;
    const mirrorBack = new THREE.Mesh(
      new THREE.CircleGeometry(0.6, 24),
      this._mats.wainscotRose
    );
    mirrorBack.scale.set(1.18, 0.94, 1);
    mirrorBack.rotation.y = Math.PI;
    mirrorBack.position.z = -0.025;
    mirrorGroup.add(mirrorGlass, mirrorBack);

    // 4 warme leuchtende Spiegel-Lämpchen (rein emissiv + Halo, 0 PointLights!)
    const bulbAngles = [Math.PI * 0.16, Math.PI * 0.36, Math.PI * 0.64, Math.PI * 0.84];
    for (let i = 0; i < bulbAngles.length; i++) {
      const a = bulbAngles[i];
      const bx = Math.cos(a) * 0.72;
      const by = Math.sin(a) * 0.58;
      const bulbMat = new THREE.MeshStandardMaterial({
        color: '#fff8d6',
        emissive: new THREE.Color('#ffda7a'),
        emissiveIntensity: 1.35,
        roughness: 0.25
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), bulbMat);
      bulb.position.set(bx, by, 0.055);
      bulb.userData.phase = i * 1.1;
      mirrorGroup.add(bulb);
      this._mirrorBulbs.push(bulb);
    }
    station.add(mirrorGroup);

    // --- Holz-Fellbürste (links auf dem Styling-Tisch, animiert beim Kämmen!) ---
    const brush = new THREE.Group();
    brush.name = 'SalonWoodBrush';
    brush.position.set(-0.76, tableH + 0.055, 0.24);
    brush.rotation.y = 0.42;

    const bHandle = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.18, 6, 8), this._mats.woodWarm);
    bHandle.rotation.z = Math.PI / 2;
    bHandle.position.x = -0.14;
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 8), this._mats.woodWarm);
    bHead.scale.set(1.35, 0.42, 0.86);
    bHead.position.x = 0.05;
    const bCushion = new THREE.Mesh(new THREE.SphereGeometry(0.076, 10, 8), this._mats.feltRose);
    bCushion.scale.set(1.26, 0.26, 0.78);
    bCushion.position.set(0.05, 0.028, 0);
    // Zarte goldene Borsten-Pünktchen
    for (const [px, pz] of [[-0.02, -0.025], [0.05, -0.03], [0.11, -0.02], [-0.01, 0.025], [0.06, 0.028], [0.11, 0.02]]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.028, 5), this._mats.wainscotTrim);
      pin.position.set(px, 0.048, pz);
      brush.add(pin);
    }
    brush.add(bHandle, bHead, bCushion);
    this._brushGroup = brush;
    station.add(brush);

    // --- Niedlicher goldener 3D-Föhn (rechts auf dem Styling-Tisch, animiert bei Schritt 2!) ---
    const dryer = new THREE.Group();
    dryer.name = 'SalonGoldenDryer';
    dryer.position.set(0.76, tableH + 0.11, 0.22);
    dryer.rotation.set(0.06, -0.65, 0.14);

    const dBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.24, 14), this._mats.brassGold);
    dBarrel.rotation.z = Math.PI / 2;
    const dBackCap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), this._mats.ceramicPink);
    dBackCap.position.x = 0.12;
    const dNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.066, 0.08, 12), this._mats.wainscotTrim);
    dNozzle.rotation.z = Math.PI / 2;
    dNozzle.position.x = -0.15;
    const dGrip = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.14, 6, 10), this._mats.ceramicPink);
    dGrip.position.set(0.04, -0.12, 0);
    dGrip.rotation.z = -0.22;
    const dBtn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), this._mats.brassGold);
    dBtn.position.set(0.0, -0.08, 0.034);
    dryer.add(dBarrel, dBackCap, dNozzle, dGrip, dBtn);
    this._dryerGroup = dryer;
    station.add(dryer);

    // --- Keramik-Schale mit bunten Filz-Schleifen (links-hinten auf dem Tisch) ---
    const bowBowl = new THREE.Group();
    bowBowl.position.set(-0.76, tableH + 0.025, -0.22);
    const bowlMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.11, 16), this._mats.ceramicWhite);
    bowlMesh.position.y = 0.055;
    const bowlGoldRim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.012, 6, 18), this._mats.brassGold);
    bowlGoldRim.rotation.x = Math.PI / 2;
    bowlGoldRim.position.y = 0.11;
    bowBowl.add(bowlMesh, bowlGoldRim);

    const bowSpecs = [
      { pos: [-0.05, 0.12, 0.03], rot: [0.35, 0.4, 0.15], mat: this._mats.feltRose },
      { pos: [0.06, 0.13, -0.02], rot: [0.28, -0.5, -0.2], mat: this._mats.feltMint },
      { pos: [0.0, 0.14, -0.06], rot: [0.42, 0.1, 0.1], mat: this._mats.feltYellow },
      { pos: [0.02, 0.15, 0.05], rot: [0.22, 0.8, -0.1], mat: this._mats.feltLavender }
    ];
    for (const bs of bowSpecs) {
      const bow = this._createMiniFeltBow(bs.mat);
      bow.position.set(bs.pos[0], bs.pos[1], bs.pos[2]);
      bow.rotation.set(bs.rot[0], bs.rot[1], bs.rot[2]);
      bowBowl.add(bow);
    }
    station.add(bowBowl);

    // --- Kleines Blasen-Geschenk-Set (poppt bei Schritt 3 rechts hinten auf!) ---
    const giftSet = new THREE.Group();
    giftSet.name = 'SalonBubbleGiftSet';
    giftSet.position.set(0.74, tableH + 0.025, -0.22);
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.2, 14), this._mats.ceramicMint);
    bottle.position.y = 0.1;
    const bottleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.065, 12), this._mats.feltRose);
    bottleCap.position.y = 0.23;
    const wandStick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 6), this._mats.brassGold);
    wandStick.position.set(0.11, 0.14, 0.02);
    wandStick.rotation.z = -0.24;
    const wandLoop = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 6, 14), this._mats.brassGold);
    wandLoop.position.set(0.145, 0.27, 0.02);
    const giftBow = this._createMiniFeltBow(this._mats.feltYellow);
    giftBow.position.set(0, 0.12, 0.085);
    giftSet.add(bottle, bottleCap, wandStick, wandLoop, giftBow);
    giftSet.visible = false;
    this._giftSetGroup = giftSet;
    station.add(giftSet);

    // Goldener Interaktions-Halo auf dem Styling-Tisch (aktiv in Schritt 1 & 2!)
    const haloMat = new THREE.MeshBasicMaterial({
      color: '#ffd257',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const tableHalo = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.59, 28), haloMat);
    tableHalo.rotation.x = -Math.PI / 2;
    tableHalo.scale.set(1.2, 0.9, 1);
    tableHalo.position.set(0, tableH + 0.056, 0.04);
    this._tableHaloMesh = tableHalo;
    station.add(tableHalo);

    setShadows(station, true, true);
    tableHalo.castShadow = false;
    tagTree(station, { salonInteract: 'table' });
    this.root.add(station);
  }

  _createMiniFeltBow(mat) {
    const g = new THREE.Group();
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), mat);
    g.add(knot);
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat);
      wing.scale.set(1.25, 0.72, 0.55);
      wing.position.set(side * 0.044, 0, 0);
      wing.rotation.z = side * -0.2;
      g.add(wing);
    }
    return g;
  }

  // --- Requisite 3: 🧴 Pastell-Shampoo-Regal hinter dem Styling-Tisch (x: 2.85, z: -2.68) ---

  _buildShampooShelf() {
    const shelf = new THREE.Group();
    shelf.name = 'SalonShampooShelf';
    shelf.position.set(2.92, 0, -2.62);
    shelf.rotation.y = -0.14;

    const shelfW = 1.48;
    const shelfH = 2.18;
    const shelfD = 0.44;

    // Cremeweißer Puppenhaus-Regalrahmen
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(shelfW, shelfH, 0.04), this._mats.wainscotRose);
    backPanel.position.set(0, shelfH * 0.5, -shelfD * 0.5 + 0.02);
    shelf.add(backPanel);

    for (const side of [-1, 1]) {
      const sideBoard = new THREE.Mesh(new THREE.BoxGeometry(0.07, shelfH, shelfD), this._mats.wainscotTrim);
      sideBoard.position.set(side * (shelfW * 0.5 - 0.035), shelfH * 0.5, 0);
      shelf.add(sideBoard);
    }

    const levelYs = [0.1, 0.76, 1.38, 2.04];
    for (const ly of levelYs) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(shelfW, 0.065, shelfD), this._mats.wainscotTrim);
      board.position.set(0, ly, 0);
      shelf.add(board);
    }
    // Hübscher abgerundeter Ziergiebel oben
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 16), this._mats.wainscotTrim);
    crown.rotation.x = Math.PI / 2;
    crown.scale.set(2.1, 1, 0.42);
    crown.position.set(0, shelfH + 0.04, -0.04);
    shelf.add(crown);

    // Bunte Pastell-Shampoo-Fläschchen, Pflegedöschen & Duft-Flakons auf den Regalböden
    const bottleMats = [
      this._mats.ceramicPink,
      this._mats.ceramicMint,
      new THREE.MeshStandardMaterial({ color: '#d7c0f2', roughness: 0.32 }),
      new THREE.MeshStandardMaterial({ color: '#fce08a', roughness: 0.32 }),
      new THREE.MeshStandardMaterial({ color: '#a9dcf5', roughness: 0.32 })
    ];

    const addPumpBottle = (x, y, z, r, h, mat) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, h, 12), mat);
      body.position.set(x, y + h * 0.5, z);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.36, r * 0.46, 0.06, 8), this._mats.wainscotTrim);
      neck.position.set(x, y + h + 0.03, z);
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.024, 0.03), this._mats.brassGold);
      pump.position.set(x + 0.02, y + h + 0.07, z);
      shelf.add(body, neck, pump);
    };

    // Ebene 2 (y = 1.41)
    addPumpBottle(-0.46, 1.41, 0.02, 0.085, 0.28, bottleMats[0]);
    addPumpBottle(-0.22, 1.41, 0.04, 0.075, 0.24, bottleMats[1]);
    addPumpBottle(0.02, 1.41, 0.01, 0.082, 0.3, bottleMats[2]);
    addPumpBottle(0.28, 1.41, 0.03, 0.076, 0.23, bottleMats[3]);
    addPumpBottle(0.49, 1.41, 0.02, 0.072, 0.26, bottleMats[4]);

    // Ebene 1 (y = 0.79)
    addPumpBottle(-0.44, 0.79, 0.03, 0.09, 0.26, bottleMats[1]);
    addPumpBottle(-0.18, 0.79, 0.02, 0.08, 0.22, bottleMats[3]);
    // Runde Creme-Tiegel & kleiner Handtuch-Stapel
    const jar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.1, 0.12, 12), this._mats.ceramicWhite);
    jar1.position.set(0.14, 0.85, 0.04);
    const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), this._mats.brassGold);
    jarLid.position.set(0.14, 0.92, 0.04);
    const smallTowel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.22), this._mats.feltRose);
    smallTowel.position.set(0.45, 0.85, 0.02);
    shelf.add(jar1, jarLid, smallTowel);

    // Unterste Ebene (y = 0.13): 2 flauschige Handtuch-Körbchen
    for (const [kx, mat] of [[-0.34, this._mats.feltMint], [0.34, this._mats.feltLavender]]) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.32), this._mats.woodLight);
      box.position.set(kx, 0.3, 0.02);
      const cloth = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat);
      cloth.scale.set(1.25, 0.52, 0.8);
      cloth.position.set(kx, 0.48, 0.02);
      shelf.add(box, cloth);
    }

    setShadows(shelf, true, true);
    tagTree(shelf, { salonInteract: 'table' });
    this.root.add(shelf);
  }

  // --- Requisite 4: 💇‍♀️ Friseurin Flora (3D-Holz-Peg-Doll, x: 0.1, z: -1.75) ---

  _buildStylistFlora() {
    const flora = new THREE.Group();
    flora.name = 'StylistFlora';
    flora.position.set(0.1, 0, -1.75);

    const scale = 1.36;

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    flora.add(shadow);

    const bodyPivot = new THREE.Group();
    bodyPivot.scale.setScalar(scale);
    flora.add(bodyPivot);

    const bump = createFeltBumpMap();
    const dressMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#fff8ef', '#efe2cf', false),
      bumpMap: bump,
      bumpScale: 0.024,
      roughness: 0.88,
      sheen: 0.48,
      sheenColor: new THREE.Color('#ffffff')
    });
    const apronMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#f59cb8', '#dc7b9b', false),
      bumpMap: bump,
      bumpScale: 0.024,
      roughness: 0.88,
      sheen: 0.56,
      sheenColor: new THREE.Color('#ffe5ef')
    });
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: '#f5cfb2',
      roughness: 0.72,
      sheen: 0.35,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#fff2e4')
    });
    // Pastell-Lavendel-Rosa Haar für den niedlichen Salon-Dutt!
    const hairMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#c5a3df', '#a47ec4', false),
      bumpMap: bump,
      bumpScale: 0.026,
      roughness: 0.84,
      sheen: 0.55,
      sheenColor: new THREE.Color('#f7e8ff')
    });
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#1d1418', roughness: 0.08, metalness: 0.12 });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#f496a8', roughness: 0.82 });

    // Handgedrechselter Puppenhaus-Peg-Doll-Körper
    const lathePts = [
      new THREE.Vector2(0.001, 0.02),
      new THREE.Vector2(0.23, 0.02),
      new THREE.Vector2(0.275, 0.09),
      new THREE.Vector2(0.25, 0.3),
      new THREE.Vector2(0.2, 0.56),
      new THREE.Vector2(0.145, 0.76),
      new THREE.Vector2(0.078, 0.82),
      new THREE.Vector2(0.001, 0.83)
    ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 18), dressMat);
    bodyPivot.add(torso);

    // Rosa Salon-Schürze vorn + Schleifenband + kleine Schürzentasche mit goldenem Kamm!
    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.172, 0.246, 0.52, 14, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
      apronMat
    );
    apron.position.set(0, 0.4, 0.03);
    const apronBib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.03), apronMat);
    apronBib.position.set(0, 0.66, 0.172);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.212, 0.022, 6, 18), this._mats.feltMint);
    belt.rotation.x = Math.PI / 2;
    belt.position.set(0, 0.54, 0.0);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.024), this._mats.wainscotTrim);
    pocket.position.set(0.04, 0.4, 0.23);
    const pocketComb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.015), this._mats.brassGold);
    pocketComb.position.set(0.05, 0.46, 0.235);
    pocketComb.rotation.z = -0.18;
    bodyPivot.add(apron, apronBib, belt, pocket, pocketComb);

    // Zarter Pastell-Mint Kragen
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.04, 8, 16), this._mats.feltMint);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.78;
    bodyPivot.add(collar);

    // Artikulierte Ärmchen (rechte Hand hält ein winziges goldenes Glanz-Kämmchen!)
    const armGeo = new THREE.CapsuleGeometry(0.054, 0.185, 6, 10);
    const handGeo = new THREE.SphereGeometry(0.048, 8, 8);
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.205, 0.71, 0.04);
      const sleeve = new THREE.Mesh(armGeo, dressMat);
      sleeve.position.set(side * 0.028, -0.12, 0.02);
      sleeve.rotation.z = side * 0.24;
      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.set(side * 0.066, -0.245, 0.04);
      pivot.add(sleeve, hand);
      return pivot;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);
    const miniComb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.036, 0.014), this._mats.brassGold);
    miniComb.position.set(0.09, -0.25, 0.08);
    miniComb.rotation.z = 0.4;
    armR.add(miniComb);
    bodyPivot.add(armL, armR);

    // Kugelkopf mit freundlichem Gesicht & süßem pastellfarbenem Dutt!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.98, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), skinMat);
    headPivot.add(head);

    // Haarhaube + weicher Pony
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
      hairMat
    );
    hairCap.rotation.x = -0.34;
    hairCap.position.set(0, 0.025, -0.015);
    const bangL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), hairMat);
    bangL.scale.set(1.2, 0.68, 0.72);
    bangL.position.set(-0.095, 0.14, 0.16);
    bangL.rotation.z = 0.34;
    const bangR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), hairMat);
    bangR.scale.set(1.2, 0.68, 0.72);
    bangR.position.set(0.095, 0.14, 0.16);
    bangR.rotation.z = -0.34;
    headPivot.add(hairCap, bangL, bangR);

    // Großer pastellfarbener Dutt oben auf dem Kopf + goldenes Haarband + kleine Blüte!
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), hairMat);
    bun.scale.set(1.06, 0.92, 1.06);
    bun.position.set(0, 0.285, -0.045);
    const bunBand = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 8, 16), this._mats.brassGold);
    bunBand.rotation.x = Math.PI / 2;
    bunBand.position.set(0, 0.22, -0.04);
    const bunBow = this._createMiniFeltBow(this._mats.feltRose);
    bunBow.scale.setScalar(1.3);
    bunBow.position.set(0.09, 0.24, 0.035);
    bunBow.rotation.set(0.1, 0.5, -0.25);
    headPivot.add(bun, bunBand, bunBow);

    // Freundliche glänzende Augen, Glanzpunkte, rosa Bäckchen & Lächeln
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), eyeMat);
      eye.position.set(side * 0.072, 0.02, 0.196);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), shineMat);
      shine.position.set(side * 0.064, 0.033, 0.223);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), cheekMat);
      cheek.scale.set(1.18, 0.66, 0.45);
      cheek.position.set(side * 0.122, -0.034, 0.172);
      headPivot.add(eye, shine, cheek);
    }

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 10, Math.PI), eyeMat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.056, 0.205);
    headPivot.add(smile);

    bodyPivot.add(headPivot);

    setShadows(flora, true, true);
    shadow.castShadow = false;
    tagTree(flora, { salonInteract: 'flora' });

    this._flora = { root: flora, bodyPivot, headPivot, armL, armR, baseScale: scale };
    this.root.add(flora);
  }

  // --- Echtes 3D-Begleit-Tier (PetMesh) + 3D-Schaum-Krone & Glanz-Aura ---

  _buildCompanionPet() {
    this.petMesh = new PetMesh(this.petData);
    if (this.petData.accessory) {
      this.petMesh.setAccessory(this.petData.accessory);
    }

    // Süße 3D-Schaum-Krone (3 weiße Blasen-Kugeln + kleine Perlen direkt auf petMesh.headPivot!)
    const foamCrown = new THREE.Group();
    foamCrown.name = 'PetFoamCrown';
    const crownAnchor = this.petMesh.headAccessoryMount
      ? this.petMesh.headAccessoryMount.position
      : new THREE.Vector3(0, 0.22, 0.02);
    foamCrown.position.set(crownAnchor.x, crownAnchor.y + 0.035, crownAnchor.z + 0.01);

    const crownBubbleMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.18,
      metalness: 0.04,
      emissive: new THREE.Color('#dff7ff'),
      emissiveIntensity: 0.28,
      sheen: 0.7,
      sheenColor: new THREE.Color('#fff0f8')
    });

    // 3 Haupt-Schaumblasen als niedliches Krönchen
    const mainBubbles = [
      { pos: [0, 0.042, 0.01], r: 0.088 },
      { pos: [-0.095, 0.01, 0.015], r: 0.068 },
      { pos: [0.095, 0.01, 0.015], r: 0.068 }
    ];
    for (const mb of mainBubbles) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(mb.r, 12, 10), crownBubbleMat);
      b.position.set(mb.pos[0], mb.pos[1], mb.pos[2]);
      foamCrown.add(b);
    }
    // 3 winzige schimmernde Seifenblasen-Tupfer obendrauf
    const miniBubbles = [
      { pos: [-0.042, 0.105, 0.035], r: 0.034 },
      { pos: [0.052, 0.098, 0.025], r: 0.03 },
      { pos: [0.0, 0.02, 0.085], r: 0.028 }
    ];
    for (const sb of miniBubbles) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(sb.r, 10, 8), crownBubbleMat);
      b.position.set(sb.pos[0], sb.pos[1], sb.pos[2]);
      foamCrown.add(b);
    }
    foamCrown.visible = false;
    this.petMesh.headPivot.add(foamCrown);
    this._foamCrownGroup = foamCrown;

    // Goldener Glanz-Schimmer-Ring & 4 kreisende Sternchen rund ums Tier (für Schritt 3!)
    const shineHalo = new THREE.Group();
    shineHalo.name = 'PetSalonShineHalo';
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#ffe27a',
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 26), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    shineHalo.add(ring);

    const starGeo = new THREE.OctahedronGeometry(0.055, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: '#fff29c' });
    for (let i = 0; i < 4; i++) {
      const star = new THREE.Mesh(starGeo, starMat);
      star.userData.orbitAngle = (i / 4) * Math.PI * 2;
      star.userData.orbitY = 0.28 + (i % 2) * 0.24;
      shineHalo.add(star);
      this._shineStars.push(star);
    }
    shineHalo.visible = false;
    this.root.add(shineHalo);
    this._shineHaloGroup = shineHalo;

    // Startposition vor der Schaumwanne
    this._petAI.x = -1.15;
    this._petAI.y = 0;
    this._petAI.z = 0.95;
    this._petAI.yaw = -0.65;
    this._petAI.targetKey = 'tubFront';
    this._petAI.waitTimer = 0.9;
    this._petAI.hopArc = null;

    this.petMesh.group.position.set(this._petAI.x, this._petAI.y, this._petAI.z);
    this.petMesh.group.rotation.y = this._petAI.yaw;
    tagTree(this.petMesh.group, { salonInteract: 'pet', petId: this.petMesh.petId });

    this.root.add(this.petMesh.group);
  }

  // --- Leichtgewichtige 3D-Partikel (Seifenblasen, Föhn-Wind, Glitzer & Herzen) ---

  _buildParticleSystem() {
    this._particleGroup = new THREE.Group();
    this._particleGroup.name = 'SalonParticles';
    this.root.add(this._particleGroup);

    this._particleShared = {
      bubbleGeo: new THREE.SphereGeometry(0.095, 10, 8),
      windGeo: new THREE.CapsuleGeometry(0.022, 0.16, 4, 6),
      sparkleGeo: new THREE.OctahedronGeometry(0.062, 0),
      heartGeo: new THREE.SphereGeometry(0.052, 8, 6)
    };
  }

  _spawnTubBubble(big = false) {
    if (!this._particleGroup || !this._particleShared || this._ambientBubbles.length >= 26) return;
    const pastelColors = ['#e8faff', '#ffdcf0', '#d8fff4', '#eee0ff', '#fff7d6'];
    const col = pastelColors[Math.floor(Math.random() * pastelColors.length)];
    const mat = new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.08,
      metalness: 0.05,
      emissive: new THREE.Color(col),
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: big ? 0.72 : 0.56,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(this._particleShared.bubbleGeo, mat);
    mesh.position.set(
      -2.0 + (Math.random() - 0.5) * 1.15,
      0.66 + Math.random() * 0.16,
      -0.7 + (Math.random() - 0.5) * 0.72
    );
    const s = big ? 0.72 + Math.random() * 0.85 : 0.42 + Math.random() * 0.48;
    mesh.scale.setScalar(s);
    this._particleGroup.add(mesh);

    this._ambientBubbles.push({
      mesh,
      mat,
      age: 0,
      life: big ? 2.4 + Math.random() * 1.1 : 2.1 + Math.random() * 0.9,
      baseX: mesh.position.x,
      baseZ: mesh.position.z,
      vy: big ? 0.62 + Math.random() * 0.26 : 0.42 + Math.random() * 0.18,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp: 0.1 + Math.random() * 0.12,
      startScale: s,
      startOpacity: mat.opacity
    });
  }

  _spawnWindStreak() {
    if (!this._particleGroup || !this._particleShared || this._particles.length >= 64) return;
    const mat = new THREE.MeshBasicMaterial({
      color: '#eef9ff',
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(this._particleShared.windGeo, mat);
    mesh.rotation.z = Math.PI / 2;
    // Startet beim goldenen Föhn rechts neben dem Tier auf dem Styling-Tisch (x: ~2.18, y: ~1.25, z: ~-1.0)
    mesh.position.set(
      2.15 + (Math.random() - 0.5) * 0.12,
      1.12 + Math.random() * 0.42,
      -1.08 + (Math.random() - 0.5) * 0.36
    );
    const s = 0.75 + Math.random() * 0.55;
    mesh.scale.setScalar(s);
    this._particleGroup.add(mesh);

    this._particles.push({
      mesh,
      mat,
      kind: 'wind',
      age: 0,
      life: 0.52 + Math.random() * 0.2,
      vx: -1.85 - Math.random() * 0.55,
      vy: 0.25 + (Math.random() - 0.5) * 0.35,
      vz: 0.12 + (Math.random() - 0.5) * 0.25,
      gravity: 0,
      startScale: s,
      startOpacity: mat.opacity,
      spin: 0
    });
  }

  _spawnBurst(origin, kind = 'sparkle', count = 14) {
    if (!this._particleGroup || !this._particleShared) return;

    const paletteMap = {
      bubble: ['#e6faff', '#ffdcf0', '#d5fff3', '#eee2ff'],
      sparkle: ['#ffd85e', '#fff4bd', '#ffa6c9', '#9ef0de'],
      heart: ['#ff85ac', '#ffb3cb', '#ffd85e'],
      shine: ['#ffe784', '#fff9d2', '#ffd1e3']
    };
    const colors = paletteMap[kind] || paletteMap.sparkle;

    for (let i = 0; i < count; i++) {
      if (this._particles.length >= 64) break;
      const col = colors[i % colors.length];
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: kind === 'bubble' ? 0.76 : 0.94,
        depthWrite: false
      });

      const geo =
        kind === 'bubble'
          ? this._particleShared.bubbleGeo
          : kind === 'heart'
            ? this._particleShared.heartGeo
            : this._particleShared.sparkleGeo;

      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const rad = kind === 'bubble' ? 0.14 + Math.random() * 0.28 : 0.08 + Math.random() * 0.22;
      mesh.position.set(
        origin.x + Math.cos(angle) * rad,
        origin.y + Math.random() * 0.24,
        origin.z + Math.sin(angle) * rad
      );

      const startScale =
        kind === 'bubble'
          ? 0.55 + Math.random() * 0.7
          : kind === 'shine'
            ? 0.52 + Math.random() * 0.45
            : 0.65 + Math.random() * 0.5;
      mesh.scale.setScalar(startScale);
      this._particleGroup.add(mesh);

      const speedOut = kind === 'bubble' ? 0.48 + Math.random() * 0.55 : 0.68 + Math.random() * 0.85;
      this._particles.push({
        mesh,
        mat,
        kind,
        age: 0,
        life: kind === 'bubble' ? 1.25 + Math.random() * 0.5 : 0.92 + Math.random() * 0.48,
        vx: Math.cos(angle) * speedOut,
        vy: kind === 'bubble' ? 0.92 + Math.random() * 0.55 : 1.05 + Math.random() * 0.9,
        vz: Math.sin(angle) * speedOut,
        gravity: kind === 'bubble' ? -0.32 : kind === 'shine' ? -0.15 : 2.0,
        startScale,
        startOpacity: mat.opacity,
        spin: kind === 'bubble' ? 0.8 : (Math.random() - 0.5) * 6.0
      });
    }
  }

  // --- Styling-Fortschritt & Schabernack-Logik ---

  _syncSalonStageVisuals() {
    if (this._tubHaloMesh) {
      this._tubHaloMesh.visible = this.step === 0;
    }
    if (this._tableHaloMesh) {
      this._tableHaloMesh.visible = this.step === 1 || this.step === 2;
    }
    if (this._giftSetGroup) {
      this._giftSetGroup.visible = this.step >= 3;
    }
    if (this._shineHaloGroup) {
      this._shineHaloGroup.visible = this.step >= 3;
    }
  }

  _startPetHopArc(toWp, duration = 0.68, peak = 0.78) {
    const ai = this._petAI;
    ai.hopArc = {
      fromX: ai.x,
      fromY: ai.y,
      fromZ: ai.z,
      toX: toWp.x,
      toY: toWp.y,
      toZ: toWp.z,
      age: 0,
      duration,
      peak
    };
    ai.state = 'binky';
  }

  advanceStep() {
    return this.advanceBakingStep();
  }

  advanceBakingStep() {
    if (this._disposed) return this.getState();
    if (this.step >= this.maxSteps) {
      return this.getState();
    }

    this.step += 1;
    this._syncSalonStageVisuals();
    this._floraCheerTimer = 1.15;

    const tubPos = new THREE.Vector3(-2.0, 0.88, -0.7);
    const tablePos = new THREE.Vector3(1.55, 1.18, -1.15);

    if (this.step === 1) {
      // Schritt 0 -> 1: Schaumbad einlassen -> Tier hüpft fröhlich in die Schaumwanne!
      this._petAI.targetKey = 'inTub';
      this._startPetHopArc(WAYPOINTS.inTub, 0.65, 0.82);

      for (let i = 0; i < 10; i++) this._spawnTubBubble(true);
      this._spawnBurst(tubPos, 'bubble', 16);
      this._spawnBurst(tubPos, 'sparkle', 8);
      this._emitSound('bubbles', { step: 1 });

      // Kurz nach Schritt 1: Schabernack 1 ('bubbles' / 3D-Schaum-Krone!) vormerken
      if (!this._bubblesTriggered && this.mischiefState === null) {
        this._bubblesTriggerDelay = 0.85;
      }
    } else if (this.step === 2) {
      // Schritt 1 -> 2: Flauschi-Föhn -> Tier hüpft auf den Styling-Tisch & plustert sich auf!
      this._petAI.targetKey = 'onTable';
      this._startPetHopArc(WAYPOINTS.onTable, 0.78, 1.15);

      this._dryerAnimTimer = 2.4;
      this._puffTarget = 1.0;
      this._puffVel = 2.6; // elastischer Puff-Bounce-Impuls!
      this._spawnBurst(tablePos, 'sparkle', 14);
      for (let i = 0; i < 5; i++) this._spawnWindStreak();
      this._emitSound('blowdry', { step: 2 });

      // Kurz nach Schritt 2: Schabernack 2 ('blowdry' / kleine Wolke!) vormerken
      if (!this._blowdryTriggered) {
        this._blowdryTriggerDelay = 0.95;
      }
    } else if (this.step >= 3) {
      // Schritt 2 -> 3: Glanz-Styling fertig! Goldener Glanz-Schimmer + Sternchen + Blasen-Set!
      this._petAI.targetKey = 'onTable';
      if (Math.hypot(this._petAI.x - WAYPOINTS.onTable.x, this._petAI.z - WAYPOINTS.onTable.z) > 0.25) {
        this._startPetHopArc(WAYPOINTS.onTable, 0.55, 0.65);
      } else {
        this._triggerPetHop(0.42, 0.62);
      }

      // Falls kein blowdry-Schabernack mehr offen ist, sanft glattkämmen
      if (this.mischiefState !== 'blowdry') {
        this._puffTarget = 0;
        this._brushAnimTimer = 1.1;
      }
      this._giftPopTimer = 0.48;
      this._floraCheerTimer = 2.1;
      this._spawnBurst(tablePos, 'shine', 22);
      this._spawnBurst(tablePos, 'bubble', 12);
      this._emitSound('bakeDone', { step: 3 });
    }

    const state = this.getState();
    this._emitStateChange({
      event: state.done ? 'salonComplete' : 'salonStep',
      step: state.step
    });
    return state;
  }

  _activateBubblesMischief() {
    if (this._bubblesTriggered || this.mischiefState !== null) return;
    this._bubblesTriggered = true;
    this._bubblesTriggerDelay = -1;
    this.mischiefState = 'bubbles';

    if (this._foamCrownGroup) {
      this._foamCrownGroup.visible = true;
      this._foamCrownPop = 0.01;
    }

    const petPos = new THREE.Vector3(this._petAI.x, this._petAI.y + 0.65, this._petAI.z);
    this._spawnBurst(petPos, 'bubble', 16);
    for (let i = 0; i < 6; i++) this._spawnTubBubble(true);

    this._triggerPetHop(0.28, 0.48);
    this._petAI.state = 'shakeoff';
    this._petAI.tailMood = 'hectic';
    this._petAI.earMood = 'curious';
    this._petAI.pupilScale = 1.24;

    this._emitSound('mischief', { kind: 'bubbles' });
    this._emitStateChange({
      event: 'mischiefChanged',
      mischief: this.getState().mischief
    });
  }

  _activateBlowdryMischief() {
    if (this._blowdryTriggered || this.mischiefState !== null) return;
    this._blowdryTriggered = true;
    this._blowdryTriggerDelay = -1;
    this.mischiefState = 'blowdry';

    this._dryerAnimTimer = Math.max(this._dryerAnimTimer, 1.5);
    this._puffTarget = 1.0;
    this._puffVel = 3.2;

    const petPos = new THREE.Vector3(this._petAI.x, this._petAI.y + 0.45, this._petAI.z);
    this._spawnBurst(petPos, 'sparkle', 10);
    for (let i = 0; i < 6; i++) this._spawnWindStreak();

    this._triggerPetHop(0.34, 0.52);
    this._petAI.state = 'standup';
    this._petAI.tailMood = 'questionMark';
    this._petAI.earMood = 'curious';
    this._petAI.pupilScale = 1.38;

    this._emitSound('mischief', { kind: 'blowdry' });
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

    const petPos = new THREE.Vector3(this._petAI.x, this._petAI.y + 0.55, this._petAI.z);

    if (kind === 'bubbles') {
      if (this._foamCrownGroup) {
        this._foamCrownGroup.visible = false;
      }
      this._spawnBurst(petPos, 'bubble', 14);
      this._spawnBurst(petPos, 'sparkle', 12);
    } else if (kind === 'blowdry') {
      this._brushAnimTimer = 1.25;
      this._puffTarget = 0;
      this._puffVel = -2.2;
      this._spawnBurst(petPos, 'sparkle', 14);
      this._spawnBurst(petPos, 'heart', 8);
    }

    this._triggerPetHop(0.42, 0.62);
    this._petAI.state = 'binky';
    this._petAI.tailMood = 'happy';
    this._petAI.earMood = 'forward';
    this._petAI.pupilScale = 1.18;
    this._floraCheerTimer = 1.2;

    // Falls Schritt 2 schon aktiv ist und 'blowdry' noch nicht ausgelöst wurde, kurz danach starten
    if (kind === 'bubbles' && this.step >= 2 && !this._blowdryTriggered) {
      this._blowdryTriggerDelay = 0.85;
    }

    this._emitSound('sparkle', { kind, bonusCoins: 6 });
    this._emitStateChange({
      event: 'mischiefResolved',
      kind,
      bonusCoins: 6
    });

    return { ok: true, kind, bonusCoins: 6 };
  }

  _triggerPetHop(height = 0.4, duration = 0.58) {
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
        if (obj.userData && obj.userData.salonInteract) {
          interactKind = obj.userData.salonInteract;
          break;
        }
        obj = obj.parent;
      }
      if (interactKind) break;
    }

    if (!interactKind) {
      return { handled: false, kind: null };
    }

    // 1. Klick auf Begleit-Tier ODER zugehörige Schabernack-Station -> Schabernack auflösen!
    if (
      interactKind === 'pet' ||
      (interactKind === 'tub' && this.mischiefState === 'bubbles') ||
      (interactKind === 'table' && this.mischiefState === 'blowdry')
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
      // Freundliches Streicheln wenn kein Schabernack aktiv ist
      const petPos = new THREE.Vector3(this._petAI.x, this._petAI.y + 0.56, this._petAI.z);
      this._spawnBurst(petPos, 'heart', 6);
      this._triggerPetHop(0.32, 0.48);
      this._petAI.state = 'binky';
      this._emitSound('pet', { petId: this.petMesh?.petId });
      return { handled: true, kind: 'pet', state: this.getState() };
    }

    // 2. Klick auf Schaumwanne oder Styling-Tisch -> nächster Styling-Schritt!
    if (interactKind === 'tub' || interactKind === 'table') {
      if (this.step < this.maxSteps) {
        const state = this.advanceStep();
        return {
          handled: true,
          kind: 'salonStep',
          step: state.step,
          done: state.done,
          state
        };
      }
      // Schon fertig (3/3): nochmal funkeln & Blasen zaubern!
      const sparkPos = new THREE.Vector3(1.55, 1.25, -1.15);
      this._spawnBurst(sparkPos, 'shine', 14);
      this._spawnBurst(sparkPos, 'bubble', 8);
      this._floraCheerTimer = 1.0;
      this._emitSound('sparkle', { kind: 'celebrate' });
      return {
        handled: true,
        kind: 'celebrate',
        step: this.step,
        done: true,
        state: this.getState()
      };
    }

    // 3. Klick auf Friseurin Flora -> freudiges Winken & Glitzer!
    if (interactKind === 'flora') {
      this._floraCheerTimer = 1.05;
      this._spawnBurst(new THREE.Vector3(0.1, 1.85, -1.65), 'sparkle', 8);
      this._emitSound('flora', { step: this.step });
      return { handled: true, kind: 'flora', state: this.getState() };
    }

    return { handled: false, kind: null };
  }

  // --- Frame-Update (60 FPS flüssig & stabil gekappt) ---

  update(dt = 0.016, time = 0) {
    if (this._disposed || !this.root) return;

    const safeDt = Number.isFinite(dt) ? clamp(dt, 0.001, 0.08) : 0.016;
    const safeTime = Number.isFinite(time) ? time : this._elapsed;
    this._elapsed += safeDt;

    this._updateAtmosphereAndProps(safeDt, safeTime);
    this._updateStylistFlora(safeDt, safeTime);
    this._updateMischiefScheduling(safeDt);
    this._updateCompanionPet(safeDt, safeTime);
    this._updateParticles(safeDt, safeTime);
  }

  _updateAtmosphereAndProps(dt, time) {
    // 1. Wimpelkette schaukelt sanft
    for (const flag of this._buntingFlags) {
      const baseX = flag.userData.baseRotX || 0.14;
      const ph = flag.userData.phase || 0;
      flag.rotation.x = baseX + Math.sin(time * 1.65 + ph) * 0.072;
    }

    // 2. Glitzerndes Badewasser & Quietsche-Entchen wippen sanft
    if (this._tubWaterMesh) {
      const ripple = this.step === 1 ? 0.016 : 0.008;
      this._tubWaterMesh.position.y = 0.56 + Math.sin(time * 3.1) * ripple;
    }
    if (this._tubFoamCluster) {
      this._tubFoamCluster.position.y = 0.6 + Math.sin(time * 2.5 + 0.4) * 0.012;
      const fs = this.step === 1 ? 1.06 + Math.sin(time * 3.5) * 0.025 : 1.0;
      this._tubFoamCluster.scale.set(fs, fs, fs);
    }
    if (this._rubberDuck) {
      this._rubberDuck.rotation.z = Math.sin(time * 2.8) * 0.09;
      this._rubberDuck.position.y = 0.81 + Math.sin(time * 3.2) * 0.012;
    }

    // 3. Schwebende 3D-Seifenblasen aus der Schaumwanne (in Schritt 1 besonders zahlreich!)
    this._bubbleSpawnTimer -= dt;
    const bubbleInterval = this.step === 1 ? 0.24 : 0.68;
    if (this._bubbleSpawnTimer <= 0) {
      this._bubbleSpawnTimer = bubbleInterval;
      this._spawnTubBubble(this.step === 1);
    }

    // 4. Spiegel-Lämpchen glimmen sanft warm (emissiv, 0 PointLights!)
    for (const bulb of this._mirrorBulbs) {
      const ph = bulb.userData.phase || 0;
      if (bulb.material) {
        bulb.material.emissiveIntensity = 1.2 + Math.sin(time * 2.6 + ph) * 0.18;
      }
    }

    // 5. Pulsierende goldene Interaktions-Halos
    const pulse = 1 + Math.sin(time * 3.4) * 0.05;
    const pulseOpacity = 0.44 + Math.sin(time * 3.4) * 0.2;
    if (this._tubHaloMesh && this._tubHaloMesh.visible) {
      this._tubHaloMesh.scale.set(1.16 * pulse, 0.82 * pulse, 1);
      this._tubHaloMesh.material.opacity = pulseOpacity;
    }
    if (this._tableHaloMesh && this._tableHaloMesh.visible) {
      this._tableHaloMesh.scale.set(1.2 * pulse, 0.9 * pulse, 1);
      this._tableHaloMesh.material.opacity = pulseOpacity;
    }

    // 6. Goldener 3D-Föhn schwebt & pustet bei Schritt 2 / blowdry-Schabernack!
    if (this._dryerGroup) {
      const blowing = this._dryerAnimTimer > 0 || this.mischiefState === 'blowdry';
      if (this._dryerAnimTimer > 0) {
        this._dryerAnimTimer = Math.max(0, this._dryerAnimTimer - dt);
      }
      if (blowing) {
        const sway = Math.sin(time * 6.5);
        this._dryerGroup.position.x = lerp(this._dryerGroup.position.x, 0.68 + Math.cos(time * 5) * 0.04, 1 - Math.exp(-8 * dt));
        this._dryerGroup.position.y = lerp(this._dryerGroup.position.y, 0.86 + 0.46 + sway * 0.08, 1 - Math.exp(-8 * dt));
        this._dryerGroup.position.z = lerp(this._dryerGroup.position.z, 0.16 + sway * 0.06, 1 - Math.exp(-8 * dt));
        this._dryerGroup.rotation.y = lerp(this._dryerGroup.rotation.y, -0.12 + sway * 0.14, 1 - Math.exp(-8 * dt));
        this._dryerGroup.rotation.z = lerp(this._dryerGroup.rotation.z, 0.12 + sway * 0.12, 1 - Math.exp(-8 * dt));

        // Föhn-Wind-Partikel wirbeln am Tier vorbei!
        this._windSpawnTimer -= dt;
        if (this._windSpawnTimer <= 0) {
          this._windSpawnTimer = 0.14;
          this._spawnWindStreak();
        }
      } else {
        this._dryerGroup.position.x = lerp(this._dryerGroup.position.x, 0.76, 1 - Math.exp(-6 * dt));
        this._dryerGroup.position.y = lerp(this._dryerGroup.position.y, 0.86 + 0.11, 1 - Math.exp(-6 * dt));
        this._dryerGroup.position.z = lerp(this._dryerGroup.position.z, 0.22, 1 - Math.exp(-6 * dt));
        this._dryerGroup.rotation.y = lerp(this._dryerGroup.rotation.y, -0.65, 1 - Math.exp(-6 * dt));
        this._dryerGroup.rotation.z = lerp(this._dryerGroup.rotation.z, 0.14, 1 - Math.exp(-6 * dt));
      }
    }

    // 7. Holz-Fellbürste streicht sanft über das Tier beim Kämmen!
    if (this._brushGroup) {
      if (this._brushAnimTimer > 0) {
        this._brushAnimTimer = Math.max(0, this._brushAnimTimer - dt);
        const u = 1 - this._brushAnimTimer / 1.25;
        const stroke = Math.sin(u * Math.PI * 3.5);
        this._brushGroup.position.x = lerp(this._brushGroup.position.x, -0.05 + stroke * 0.22, 1 - Math.exp(-10 * dt));
        this._brushGroup.position.y = lerp(this._brushGroup.position.y, 0.86 + 0.56 + Math.abs(stroke) * 0.08, 1 - Math.exp(-10 * dt));
        this._brushGroup.position.z = lerp(this._brushGroup.position.z, 0.08, 1 - Math.exp(-10 * dt));
        this._brushGroup.rotation.z = stroke * 0.32;
      } else {
        this._brushGroup.position.x = lerp(this._brushGroup.position.x, -0.76, 1 - Math.exp(-7 * dt));
        this._brushGroup.position.y = lerp(this._brushGroup.position.y, 0.86 + 0.055, 1 - Math.exp(-7 * dt));
        this._brushGroup.position.z = lerp(this._brushGroup.position.z, 0.24, 1 - Math.exp(-7 * dt));
        this._brushGroup.rotation.z = lerp(this._brushGroup.rotation.z, 0, 1 - Math.exp(-7 * dt));
      }
    }

    // 8. Blasen-Geschenk-Set Pop-In & Schritt-3 Glanz-Sternchen
    if (this._giftSetGroup && this._giftSetGroup.visible) {
      if (this._giftPopTimer > 0) {
        this._giftPopTimer = Math.max(0, this._giftPopTimer - dt);
        const u = 1 - this._giftPopTimer / 0.48;
        const s = 0.2 + 0.8 * Math.min(1, u * 1.2) + Math.sin(u * Math.PI) * 0.22;
        this._giftSetGroup.scale.setScalar(s);
      } else {
        const s = 1 + Math.sin(time * 2.6) * 0.035;
        this._giftSetGroup.scale.setScalar(s);
      }
    }

    if (this.step >= this.maxSteps) {
      this._doneSparkleTimer -= dt;
      if (this._doneSparkleTimer <= 0) {
        this._doneSparkleTimer = 0.52;
        const pos = new THREE.Vector3(this._petAI.x, this._petAI.y + 0.48, this._petAI.z);
        this._spawnBurst(pos, 'shine', 3);
      }
    }
  }

  _updateStylistFlora(dt, time) {
    if (!this._flora) return;
    const { bodyPivot, headPivot, armL, armR, baseScale } = this._flora;

    let hopY = 0;
    let cheerWave = 0;
    if (this._floraCheerTimer > 0) {
      this._floraCheerTimer = Math.max(0, this._floraCheerTimer - dt);
      const wave = Math.sin(this._floraCheerTimer * Math.PI * 3.4);
      hopY = Math.abs(wave) * 0.17;
      cheerWave = 1;
    }

    // Sanftes Atmen & Hüpfen vor Freude
    const breathe = 1 + Math.sin(time * 2.3) * 0.018;
    bodyPivot.scale.set(baseScale, baseScale * breathe, baseScale);
    bodyPivot.position.y = hopY;

    // Schaut liebevoll dem Begleit-Tier hinterher (Schaumwanne links <-> Styling-Tisch rechts!)
    const targetHeadYaw = clamp((this._petAI.x - 0.1) * 0.2, -0.45, 0.45);
    headPivot.rotation.y = lerp(headPivot.rotation.y, targetHeadYaw, 1 - Math.exp(-4.5 * dt));
    headPivot.rotation.x = 0.06 + Math.sin(time * 2.1) * 0.055 - cheerWave * 0.09;
    headPivot.rotation.z = Math.sin(time * 1.5) * 0.045;

    // Freundliches Winken & Jubel-Ärmchen
    const armLift = cheerWave > 0 ? -1.48 - Math.sin(time * 14) * 0.24 : -0.32 + Math.sin(time * 2.2) * 0.08;
    armL.rotation.x = lerp(armL.rotation.x, armLift, 1 - Math.exp(-9 * dt));
    armR.rotation.x = lerp(armR.rotation.x, armLift + (cheerWave > 0 ? 0.16 : -0.1), 1 - Math.exp(-9 * dt));
    armL.rotation.z = lerp(armL.rotation.z, cheerWave > 0 ? -0.36 : 0.05, 1 - Math.exp(-9 * dt));
    armR.rotation.z = lerp(armR.rotation.z, cheerWave > 0 ? 0.36 : -0.05, 1 - Math.exp(-9 * dt));
  }

  _updateMischiefScheduling(dt) {
    // Schabernack 1 ('bubbles'): Kurz nach Schritt 1 in der Schaumwanne
    if (!this._bubblesTriggered && this.mischiefState === null && this._bubblesTriggerDelay >= 0) {
      this._bubblesTriggerDelay -= dt;
      if (this._bubblesTriggerDelay <= 0) {
        this._bubblesTriggerDelay = -1;
        this._activateBubblesMischief();
      }
    }

    // Schabernack 2 ('blowdry'): Kurz nach Schritt 2 auf dem Styling-Tisch
    if (!this._blowdryTriggered && this.mischiefState === null && this._blowdryTriggerDelay >= 0) {
      this._blowdryTriggerDelay -= dt;
      if (this._blowdryTriggerDelay <= 0) {
        this._blowdryTriggerDelay = -1;
        this._activateBlowdryMischief();
      }
    }
  }

  _updateCompanionPet(dt, time) {
    if (!this.petMesh) return;
    const ai = this._petAI;
    const wp = WAYPOINTS[ai.targetKey] || WAYPOINTS.tubFront;

    // 1. Bogen-Sprung (in die Schaumwanne oder auf den Styling-Tisch!)
    if (ai.hopArc) {
      const arc = ai.hopArc;
      arc.age += dt;
      const u = clamp(arc.age / arc.duration, 0, 1);
      const ease = u * u * (3 - 2 * u);
      ai.x = lerp(arc.fromX, arc.toX, ease);
      ai.z = lerp(arc.fromZ, arc.toZ, ease);
      ai.y = lerp(arc.fromY, arc.toY, ease) + Math.sin(u * Math.PI) * arc.peak;

      const moveYaw = Math.atan2(arc.toX - arc.fromX, arc.toZ - arc.fromZ);
      ai.yaw = lerpAngle(ai.yaw, moveYaw, 1 - Math.exp(-10 * dt));
      ai.speed = 0;
      ai.state = 'binky';
      ai.tailMood = 'happy';
      ai.earMood = 'forward';
      ai.lookTarget.set(arc.toX, arc.toY + 0.45, arc.toZ);

      if (u >= 1) {
        ai.x = arc.toX;
        ai.y = arc.toY;
        ai.z = arc.toZ;
        ai.hopArc = null;
      }
    } else if (this.step === 0) {
      // Schritt 0: Neugieriges Herumwuseln am Boden vor der Wanne & im Salon
      const dx = wp.x - ai.x;
      const dz = wp.z - ai.z;
      const dist = Math.hypot(dx, dz);
      ai.y = lerp(ai.y, 0, 1 - Math.exp(-12 * dt));

      if (dist > 0.15) {
        const moveSpeed = 1.28;
        const stepDist = Math.min(dist, moveSpeed * dt);
        ai.x += (dx / dist) * stepDist;
        ai.z += (dz / dist) * stepDist;
        const desiredYaw = Math.atan2(dx, dz);
        ai.yaw = lerpAngle(ai.yaw, desiredYaw, 1 - Math.exp(-8.5 * dt));
        ai.speed = moveSpeed;
        ai.state = 'walk';
        ai.tailMood = 'happy';
        ai.earMood = 'forward';
        ai.lookTarget.set(wp.x, 0.5, wp.z);
      } else {
        ai.speed = 0;
        const desiredYaw = Math.atan2(wp.lookAt[0] - ai.x, wp.lookAt[2] - ai.z);
        ai.yaw = lerpAngle(ai.yaw, desiredYaw, 1 - Math.exp(-6.5 * dt));
        ai.lookTarget.set(wp.lookAt[0], wp.lookAt[1], wp.lookAt[2]);
        if (ai.jumpTimer <= 0) {
          ai.state = ai.targetKey === 'tubFront' ? 'sniff' : 'idle';
          ai.pupilScale = 1.08;
        }
        ai.waitTimer -= dt;
        if (ai.waitTimer <= 0) {
          const roamKeys = ['tubFront', 'centerRug', 'tableFront'];
          const idx = roamKeys.indexOf(ai.targetKey);
          ai.targetKey = roamKeys[(idx + 1) % roamKeys.length];
          ai.waitTimer = 2.6 + (idx % 2) * 0.8;
        }
      }
    } else {
      // Schritt 1 (Schaumwanne) oder Schritt 2 & 3 (Styling-Tisch)
      ai.x = lerp(ai.x, wp.x, 1 - Math.exp(-9 * dt));
      ai.y = lerp(ai.y, wp.y, 1 - Math.exp(-9 * dt));
      ai.z = lerp(ai.z, wp.z, 1 - Math.exp(-9 * dt));
      ai.speed = 0;

      const desiredYaw = Math.atan2(wp.lookAt[0] - ai.x, wp.lookAt[2] - ai.z);
      ai.yaw = lerpAngle(ai.yaw, desiredYaw, 1 - Math.exp(-6.5 * dt));
      ai.lookTarget.set(wp.lookAt[0], wp.lookAt[1], wp.lookAt[2]);

      if (this.mischiefState === 'bubbles') {
        ai.state = Math.sin(time * 2.5) > 0.35 ? 'shakeoff' : 'sit';
        ai.tailMood = 'questionMark';
        ai.earMood = 'curious';
        ai.pupilScale = 1.24;
      } else if (this.mischiefState === 'blowdry') {
        ai.state = Math.sin(time * 2.1) > 0.1 ? 'standup' : 'sit';
        ai.tailMood = 'hectic';
        ai.earMood = 'curious';
        ai.pupilScale = 1.38;
      } else if (ai.jumpTimer <= 0) {
        if (this.step === 1) {
          ai.state = Math.sin(time * 1.9) > 0.55 ? 'petted' : 'sit';
          ai.tailMood = 'happy';
          ai.earMood = 'forward';
          ai.pupilScale = 1.12;
        } else if (this.step === 2) {
          ai.state = this._dryerAnimTimer > 0 ? 'shakeoff' : 'sit';
          ai.tailMood = 'wagFast';
          ai.earMood = 'forward';
          ai.pupilScale = 1.16;
        } else {
          // Schritt 3: Stolz glänzend posieren!
          ai.state = Math.sin(time * 1.6) > 0.35 ? 'petted' : 'sit';
          ai.tailMood = 'happy';
          ai.earMood = 'forward';
          ai.pupilScale = 1.2;
        }
      }
    }

    // 2. Sprung-Parabel berechnen
    let jumpY = 0;
    if (ai.jumpTimer > 0) {
      ai.jumpTimer = Math.max(0, ai.jumpTimer - dt);
      const u = 1 - ai.jumpTimer / Math.max(0.01, ai.jumpDuration);
      jumpY = Math.sin(u * Math.PI) * ai.jumpHeight;
      if (ai.speed < 0.05 && !ai.hopArc) {
        ai.state = 'binky';
      }
    }

    // Sanftes Plansch-Wippen in der Schaumwanne
    const tubBob = this.step === 1 && !ai.hopArc ? Math.sin(time * 3.2) * 0.02 : 0;

    // 3. Echte PetMesh-Animation aufrufen
    this.petMesh.update(
      dt,
      time,
      {
        x: ai.x,
        y: ai.y + tubBob,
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

    // 4. Elastischer Föhn-Puff-Scale-Bounce (gedämpfte Feder auf petMesh.group.scale!)
    const springK = 36;
    const damping = 6.2;
    const accel = (this._puffTarget - this._puffCurrent) * springK - this._puffVel * damping;
    this._puffVel += accel * dt;
    this._puffCurrent = clamp(this._puffCurrent + this._puffVel * dt, -0.08, 1.45);

    if (Math.abs(this._puffCurrent) > 0.004 || this._puffTarget > 0) {
      const wobble = this._puffTarget > 0 ? Math.sin(time * 9.5) * 0.032 * this._puffCurrent : 0;
      const sx = 1.24 * (1 + this._puffCurrent * 0.24 + wobble);
      const sy = 1.24 * (1 + this._puffCurrent * 0.14 - wobble * 0.7);
      const sz = 1.24 * (1 + this._puffCurrent * 0.22 + wobble);
      this.petMesh.group.scale.set(sx, sy, sz);
    }

    // 5. 3D-Schaum-Krone sanft wippen & elastisch einpoppen lassen
    if (this._foamCrownGroup && this._foamCrownGroup.visible) {
      this._foamCrownPop = Math.min(1, this._foamCrownPop + dt * 3.4);
      const popScale =
        this._foamCrownPop < 1
          ? this._foamCrownPop + Math.sin(this._foamCrownPop * Math.PI) * 0.24
          : 1 + Math.sin(time * 3.8) * 0.045;
      this._foamCrownGroup.scale.setScalar(popScale);
      this._foamCrownGroup.rotation.z = Math.sin(time * 3.1) * 0.06;
    }

    // 6. Goldener Glanz-Schimmer-Ring & kreisende Sternchen rund ums Tier (Schritt 3)
    if (this._shineHaloGroup && this._shineHaloGroup.visible) {
      this._shineHaloGroup.position.set(ai.x, ai.y + 0.02, ai.z);
      const haloPulse = 1 + Math.sin(time * 3.0) * 0.06;
      this._shineHaloGroup.scale.set(haloPulse, 1, haloPulse);
      for (const star of this._shineStars) {
        const a = (star.userData.orbitAngle || 0) + time * 1.45;
        const oy = (star.userData.orbitY || 0.35) + Math.sin(time * 3.2 + a) * 0.07;
        star.position.set(Math.cos(a) * 0.46, oy, Math.sin(a) * 0.46);
        star.rotation.y = time * 3.4;
        star.rotation.x = time * 2.1;
      }
    }
  }

  _updateParticles(dt, time) {
    // 1. Schwebende 3D-Seifenblasen aus der Wanne
    for (let i = this._ambientBubbles.length - 1; i >= 0; i--) {
      const b = this._ambientBubbles[i];
      b.age += dt;
      const u = b.age / b.life;
      if (u >= 1) {
        this._particleGroup.remove(b.mesh);
        b.mat.dispose();
        this._ambientBubbles.splice(i, 1);
        continue;
      }
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.x = b.baseX + Math.sin(time * 2.4 + b.wobblePhase) * b.wobbleAmp;
      b.mesh.position.z = b.baseZ + Math.cos(time * 1.9 + b.wobblePhase) * (b.wobbleAmp * 0.75);
      const popGrowth = u < 0.85 ? 1 + u * 0.25 : 1.21 + (u - 0.85) * 1.6;
      b.mesh.scale.setScalar(b.startScale * popGrowth);
      b.mat.opacity = b.startOpacity * Math.sin(Math.min(1, u) * Math.PI);
    }

    // 2. Burst-Partikel (Blasen, Föhn-Wind, Glitzer, Sternchen & Herzen)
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
      if (p.spin !== 0) {
        p.mesh.rotation.y += p.spin * dt;
        p.mesh.rotation.x += p.spin * 0.6 * dt;
      }

      if (p.kind === 'bubble') {
        p.mesh.scale.setScalar(p.startScale * (1 + u * 0.45));
      } else if (p.kind === 'wind') {
        p.mesh.scale.set(p.startScale * (1 + u * 0.4), p.startScale * (1 - u * 0.3), p.startScale);
      } else {
        p.mesh.scale.setScalar(p.startScale * (1 - u * 0.42));
      }
      p.mat.opacity = p.startOpacity * (1 - u);
    }
  }

  // --- Saubere Freigabe aller 3D-Ressourcen (0 GPU-Leaks, 100 % idempotent!) ---

  dispose() {
    if (this._disposed && !this.root) return;
    this._disposed = true;

    // 1. Partikel-Materialien & geteilte Geometrien aufräumen
    for (const b of this._ambientBubbles) {
      b.mesh.parent?.remove(b.mesh);
      b.mat?.dispose();
    }
    this._ambientBubbles = [];

    for (const p of this._particles) {
      p.mesh.parent?.remove(p.mesh);
      p.mat?.dispose();
    }
    this._particles = [];

    if (this._particleShared) {
      this._particleShared.bubbleGeo?.dispose();
      this._particleShared.windGeo?.dispose();
      this._particleShared.sparkleGeo?.dispose();
      this._particleShared.heartGeo?.dispose();
      this._particleShared = null;
    }

    // 2. Begleit-Tier sauber entsorgen (inkl. foamCrownGroup am headPivot)
    if (this.petMesh) {
      this.petMesh.dispose();
      this.petMesh = null;
    }
    this._foamCrownGroup = null;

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

    // 4. Lokal erzeugte Materialien entsorgen
    if (this._mats) {
      for (const mat of Object.values(this._mats)) {
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
        }
      }
      this._mats = null;
    }

    // 5. Nur lokal erzeugte Canvas-Texturen entsorgen (gecachte textures.js-Texturen bleiben unberührt!)
    for (const tex of this._ownedTextures) {
      if (tex && typeof tex.dispose === 'function') {
        tex.dispose();
      }
    }
    this._ownedTextures = [];

    this._flora = null;
    this._buntingFlags = [];
    this._tubHaloMesh = null;
    this._tableHaloMesh = null;
    this._tubWaterMesh = null;
    this._tubFoamCluster = null;
    this._rubberDuck = null;
    this._dryerGroup = null;
    this._brushGroup = null;
    this._giftSetGroup = null;
    this._mirrorBulbs = [];
    this._shineHaloGroup = null;
    this._shineStars = [];
    this._particleGroup = null;
  }
}
