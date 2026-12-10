import * as THREE from '../../../vendor/three.module.min.js';
import { PetMesh } from '../petMesh.js?v=32';
import {
  createFeltTexture,
  createFeltBumpMap,
  createWoodFloorTexture,
  createSoftShadowTexture
} from '../textures.js';
import {
  tagTree,
  setShadows,
  disposeObject3D
} from '../house/houseHelpers.js?v=32';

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

// --- Prozedurale Wald-Texturen (weicher Stop-Motion-Filz & Glitzerbach, 100% entsorgbar) ---

function createForestMeadowTexture(isEvening = false) {
  const pair = safeCreateCanvas(512, 512);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  // Warmer moosiger Filz-Wiesen-Grundton
  const baseGrad = ctx.createRadialGradient(256, 256, 36, 256, 256, 350);
  if (isEvening) {
    baseGrad.addColorStop(0, '#5a834e');
    baseGrad.addColorStop(0.55, '#476e42');
    baseGrad.addColorStop(1, '#365636');
  } else {
    baseGrad.addColorStop(0, '#96c96c');
    baseGrad.addColorStop(0.58, '#7eb45a');
    baseGrad.addColorStop(1, '#649848');
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Deterministische weiche Moos-Flecken & Sonnenlicht-Tupfer
  let seed = 5147;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 42; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const r = 24 + rand() * 58;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    const warmSpot = i % 3 === 0;
    if (isEvening) {
      g.addColorStop(0, warmSpot ? 'rgba(116, 152, 92, 0.24)' : 'rgba(42, 72, 46, 0.28)');
      g.addColorStop(1, 'rgba(42, 72, 46, 0)');
    } else {
      g.addColorStop(0, warmSpot ? 'rgba(204, 232, 134, 0.26)' : 'rgba(72, 118, 48, 0.2)');
      g.addColorStop(1, 'rgba(120, 170, 82, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sanfter geschwungener Wald-Trampelpfad quer über die Lichtung (Baumstamm -> Brücke -> Pilze)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = isEvening ? 'rgba(138, 112, 82, 0.42)' : 'rgba(205, 174, 128, 0.48)';
  ctx.lineWidth = 44;
  ctx.beginPath();
  ctx.moveTo(118, 286);
  ctx.quadraticCurveTo(188, 276, 256, 268);
  ctx.quadraticCurveTo(332, 260, 396, 178);
  ctx.stroke();

  ctx.strokeStyle = isEvening ? 'rgba(164, 136, 98, 0.34)' : 'rgba(226, 200, 154, 0.42)';
  ctx.lineWidth = 22;
  ctx.stroke();
  ctx.restore();

  // Feine Filz-Fasern & winzige Klee-Tupfer
  for (let i = 0; i < 650; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 3 + rand() * 6;
    const ang = rand() * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0
      ? (isEvening ? 'rgba(146, 184, 118, 0.14)' : 'rgba(235, 246, 194, 0.2)')
      : (isEvening ? 'rgba(30, 52, 32, 0.18)' : 'rgba(58, 96, 38, 0.14)');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  return makeCanvasTex(canvas, { repeat: false });
}

function createCreekWaterTexture(isEvening = false) {
  const pair = safeCreateCanvas(256, 256);
  if (!pair) return null;
  const { canvas, ctx } = pair;

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  if (isEvening) {
    grad.addColorStop(0, '#367596');
    grad.addColorStop(0.5, '#4e96b8');
    grad.addColorStop(1, '#367596');
  } else {
    grad.addColorStop(0, '#5ec2d8');
    grad.addColorStop(0.5, '#8ee2ef');
    grad.addColorStop(1, '#5ec2d8');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Sanfte fließende Lichtwellen-Linien
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 47) % 220);
    const y = (i * 31) % 256;
    ctx.strokeStyle = i % 3 === 0
      ? 'rgba(255, 255, 255, 0.45)'
      : 'rgba(218, 250, 255, 0.28)';
    ctx.lineWidth = i % 3 === 0 ? 3.5 : 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8, y + 18, x - 3, y + 38);
    ctx.stroke();
  }

  return makeCanvasTex(canvas, { repeatX: 1, repeatY: 4, repeat: true });
}

function createGlowSpriteTexture(innerRgba, midRgba) {
  const pair = safeCreateCanvas(64, 64);
  if (!pair) return null;
  const { canvas, ctx } = pair;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.42, midRgba);
  g.addColorStop(1, 'rgba(255, 240, 170, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return makeCanvasTex(canvas, { repeat: false });
}

// --- Schritt-Metadaten & Wegpunkte für den 3-Schritte-Entdecker-Loop ---

const STEP_META = [
  {
    stepTitle: 'Waldspur schnüffeln',
    stepHint: 'Klick auf die leuchtenden Pfoten-Spuren am Moos-Baumstamm, um funkelnde Wald-Eicheln zu entdecken!',
    stepCta: '👃 Waldspur schnüffeln'
  },
  {
    stepTitle: 'Über die Bach-Brücke',
    stepHint: 'Klick auf die Holz-Bogenbrücke, damit dein Tier fröhlich über den glitzernden Bach flitzt!',
    stepCta: '🌉 Über die Bach-Brücke'
  },
  {
    stepTitle: 'Moos-Schatz finden',
    stepHint: 'Klick auf die roten Fliegenpilz-Hocker hinten rechts, um das Moos-Wald-Schatzkästchen zu finden!',
    stepCta: '🍄 Moos-Schatz finden'
  },
  {
    stepTitle: '✓ Fertig (3/3)',
    stepHint: 'Wundervoll! Ihr habt den funkelnden Wald-Schatz am Flüsterbach entdeckt!',
    stepCta: '🎉 Wald-Schatz mitnehmen & heim!'
  }
];

const WAYPOINTS = {
  clearingStart: { x: -1.35, z: 1.55, lookAt: [-2.2, 0.35, 0.3] },
  logTrail: { x: -1.92, z: 0.45, lookAt: [-2.85, 0.42, -0.3] },
  hedgehogSpot: { x: -1.78, z: 1.02, lookAt: [-2.4, 0.25, 0.8] },
  bridgeWest: { x: -1.38, z: 0.25, lookAt: [0.0, 0.52, 0.25] },
  bridgeEast: { x: 1.42, z: 0.25, lookAt: [2.8, 0.48, -1.4] },
  frogSpot: { x: 1.48, z: 1.15, lookAt: [2.1, 0.26, 0.7] },
  mushroomSpot: { x: 2.38, z: -1.08, lookAt: [3.1, 0.36, -1.58] },
  benchSpot: { x: -1.12, z: -1.52, lookAt: [-1.75, 0.55, -2.35] }
};

// --- Haupt-Klasse: 3D-Natur-Ausflugsbühne „🌲 Flüsterwald & Bachlauf“ ---

export class ForestOutingScene {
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

    // Entdecker-Fortschritt & Überraschungs-Status
    this.step = 0;
    this.maxSteps = 3;
    this.mischiefState = null; // null | 'hedgehog' | 'frog'
    this.mischiefResolvedCount = 0;
    this.bonusCoins = 0;

    // Interne Überraschungs-Steuerung
    this._elapsed = 0;
    this._hedgehogQueued = false;
    this._hedgehogTriggered = false;
    this._hedgehogTriggerDelay = -1;
    this._hedgehogFallbackTime = 5.4;
    this._frogQueued = false;
    this._frogTriggered = false;
    this._frogTriggerDelay = -1;

    // 3D-Animations-Referenzen
    this._creekWaterTex = null;
    this._creekWaterMat = null;
    this._waterGlints = [];
    this._trees = [];
    this._ferns = [];
    this._sunbeams = [];
    this._butterflies = [];
    this._fireflies = [];
    this._lanternMats = [];

    // 2 niedliche 3D-Waldtiere
    this._hedgehog = null;
    this._hedgehogHopTimer = 0;
    this._frog = null;
    this._frogHopTimer = 0;
    this._frogAutoHopTimer = 2.4;

    // 3-Schritte-Szenenprops & Marker
    this._pawPrints = [];
    this._acornsGroup = null;
    this._acornPopTimer = 0;
    this._bridgeHalo = null;
    this._logHalo = null;
    this._mushroomHalo = null;
    this._treasureChest = null;
    this._treasureLidPivot = null;
    this._treasureLidAngle = 0;
    this._treasureGlowMat = null;
    this._treasurePopTimer = 0;

    // Partikel-System (Blätter, Wassertröpfchen, Wald-Glitzer, Herzen)
    this._particleGroup = null;
    this._particles = [];
    this._particleShared = null;
    this._doneSparkleTimer = 0;

    // Begleit-Tier-KI (inkl. geschmeidigem Weg über die gewölbte Bach-Brücke!)
    this._petAI = {
      x: -1.35,
      z: 1.55,
      yaw: -0.6,
      targetKey: 'logTrail',
      wayQueue: [],
      waitTimer: 0.9,
      speed: 0,
      jumpTimer: 0,
      jumpDuration: 0.6,
      jumpHeight: 0.45,
      state: 'idle',
      tailMood: 'happy',
      earMood: 'forward',
      pupilScale: 1.06,
      lookTarget: new THREE.Vector3(-2.3, 0.38, 0.1)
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
      pos: [0, 5.4, 8.4],
      target: [0, 0.9, -0.4],
      fov: 42
    };
  }

  getState() {
    const clampedStep = clamp(this.step, 0, this.maxSteps);
    const meta = STEP_META[clampedStep] || STEP_META[0];
    const done = clampedStep >= this.maxSteps;

    let mischief = null;
    if (this.mischiefState === 'hedgehog') {
      mischief = {
        kind: 'hedgehog',
        petName: this.petName,
        text: 'Nanu, wer raschelt denn da im Laub? 🦔',
        actionLabel: '🦔 Freundlich grüßen! (+6 🪙)'
      };
    } else if (this.mischiefState === 'frog') {
      mischief = {
        kind: 'frog',
        petName: this.petName,
        text: 'Quak! Ein grüner Hüpf-Freund!! 🐸',
        actionLabel: '🐸 Mit-hüpfen! (+6 🪙)'
      };
    }

    return {
      step: clampedStep,
      maxSteps: this.maxSteps,
      done,
      locationTitle: '🌲 Flüsterwald & Bachlauf',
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
          id: 'forest-pet',
          name: 'Mimi',
          species: 'cat',
          coat: '#e88b3c',
          secondary: '#fff0d8',
          stripe: '#a84d1e'
        };
    this.petName = this.petData.name || 'Dein Tier';

    // Zustände sauber zurücksetzen
    this.step = 0;
    this.mischiefState = null;
    this.mischiefResolvedCount = 0;
    this.bonusCoins = 0;
    this._elapsed = 0;
    this._hedgehogQueued = false;
    this._hedgehogTriggered = false;
    this._hedgehogTriggerDelay = -1;
    this._hedgehogFallbackTime = 5.4;
    this._frogQueued = false;
    this._frogTriggered = false;
    this._frogTriggerDelay = -1;

    this._waterGlints = [];
    this._trees = [];
    this._ferns = [];
    this._sunbeams = [];
    this._butterflies = [];
    this._fireflies = [];
    this._lanternMats = [];
    this._pawPrints = [];
    this._particles = [];
    this._hedgehogHopTimer = 0;
    this._frogHopTimer = 0;
    this._frogAutoHopTimer = 2.4;
    this._acornPopTimer = 0;
    this._treasureLidAngle = 0;
    this._treasurePopTimer = 0;
    this._doneSparkleTimer = 0;

    this.root = new THREE.Group();
    this.root.name = 'ForestOutingScene';

    // Warme Stop-Motion-Filz- & Holzspielzeug-Materialien
    this._mats = this._createSharedMaterials();

    // 1. Beleuchtung (strikt max. 3 Lichter, 0 PointLights!)
    this._buildLights();

    // 2. Holzspielzeug-Waldlichtung (10.5 × 7.6 m) + glitzernder 3D-Bach
    this._buildClearingAndCreek();

    // 3. Gewölbte Holz-Bogenbrücke in der Mitte
    this._buildArchBridge();

    // 4. Bäume, Moos-Baumstamm, Fliegenpilz-Hocker, Farne & Wald-Holzbank
    this._buildForestFramingAndProps();

    // 5. 2 niedliche 3D-Waldtiere: Holz-Igel links & Holz-Frosch auf Seerosenblatt
    this._buildHedgehog();
    this._buildFrogOnLilyPad();

    // 6. Entdecker-Props (Pfoten-Spuren, Wald-Eicheln, Moos-Schatzkästchen)
    this._buildDiscoveryProps();

    // 7. Tageszeit-Zauber: Sonnenstrahlen & Schmetterlinge (Tag) vs. Glühwürmchen (Abend)
    if (this.isEvening) {
      this._buildFireflies();
    } else {
      this._buildSunbeamsAndButterflies();
    }

    // 8. Leichtgewichtiges Partikel-System
    this._buildParticleSystem();

    // 9. Echtes 3D-Begleit-Tier (PetMesh)
    this._buildCompanionPet();

    this._syncStageVisuals(false);
    this._emitStateChange({ event: 'init', isEvening: this.isEvening });
    return this.root;
  }

  _createSharedMaterials() {
    const feltBump = createFeltBumpMap();
    const woodTex = createWoodFloorTexture();
    const meadowTex = this._trackTex(createForestMeadowTexture(this.isEvening));
    const waterTex = this._trackTex(createCreekWaterTexture(this.isEvening));
    this._creekWaterTex = waterTex;

    const ev = this.isEvening;

    const waterMat = new THREE.MeshStandardMaterial({
      map: waterTex,
      color: ev ? '#6db8d8' : '#94e6f2',
      emissive: new THREE.Color(ev ? '#1b4766' : '#1b5a6b'),
      emissiveIntensity: ev ? 0.42 : 0.16,
      roughness: 0.18,
      metalness: 0.08,
      transparent: true,
      opacity: 0.88
    });
    this._creekWaterMat = waterMat;

    return {
      meadow: new THREE.MeshStandardMaterial({
        map: meadowTex,
        color: meadowTex ? '#ffffff' : (ev ? '#4d7344' : '#85ba60'),
        bumpMap: feltBump,
        bumpScale: 0.028,
        roughness: 0.94,
        metalness: 0.0
      }),
      mossLush: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture(ev ? '#4a7a44' : '#6ca84d', ev ? '#345c31' : '#4e8436', false),
        bumpMap: feltBump,
        bumpScale: 0.036,
        roughness: 0.93,
        sheen: 0.45,
        sheenRoughness: 0.8,
        sheenColor: new THREE.Color(ev ? '#7bb074' : '#c6eb94')
      }),
      mossBright: new THREE.MeshStandardMaterial({
        map: createFeltTexture(ev ? '#5c8c4f' : '#89c45d', ev ? '#436e3b' : '#639b41', false),
        bumpMap: feltBump,
        bumpScale: 0.032,
        roughness: 0.92
      }),
      pineDark: new THREE.MeshStandardMaterial({
        map: createFeltTexture(ev ? '#2b543b' : '#3d7849', ev ? '#1f3e2b' : '#2c5c37', false),
        bumpMap: feltBump,
        bumpScale: 0.03,
        roughness: 0.9
      }),
      pineMid: new THREE.MeshStandardMaterial({
        map: createFeltTexture(ev ? '#3a6c48' : '#539457', ev ? '#295236' : '#3d7442', false),
        bumpMap: feltBump,
        bumpScale: 0.03,
        roughness: 0.9
      }),
      leafWarm: new THREE.MeshStandardMaterial({
        map: createFeltTexture(ev ? '#567a44' : '#84b855', ev ? '#3f5d32' : '#64943c', false),
        bumpMap: feltBump,
        bumpScale: 0.028,
        roughness: 0.89
      }),
      woodLight: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#e0b783',
        roughness: 0.74,
        metalness: 0.02
      }),
      woodWarm: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#be844c',
        roughness: 0.76,
        metalness: 0.02
      }),
      woodBark: new THREE.MeshStandardMaterial({
        color: '#7c5132',
        bumpMap: feltBump,
        bumpScale: 0.035,
        roughness: 0.88
      }),
      woodDark: new THREE.MeshStandardMaterial({
        color: '#5b3922',
        roughness: 0.82
      }),
      creekBed: new THREE.MeshStandardMaterial({
        color: ev ? '#3c5458' : '#6d8a86',
        roughness: 0.92
      }),
      water: waterMat,
      pebbleLight: new THREE.MeshStandardMaterial({
        color: '#cfc4b0',
        roughness: 0.8
      }),
      pebbleMid: new THREE.MeshStandardMaterial({
        color: '#9e978b',
        roughness: 0.82
      }),
      pebbleWarm: new THREE.MeshStandardMaterial({
        color: '#b89d7d',
        roughness: 0.82
      }),
      mushroomRed: new THREE.MeshStandardMaterial({
        color: '#d9483b',
        bumpMap: feltBump,
        bumpScale: 0.015,
        roughness: 0.62
      }),
      mushroomStem: new THREE.MeshStandardMaterial({
        color: '#f8edd8',
        roughness: 0.82
      }),
      goldAcorn: new THREE.MeshStandardMaterial({
        color: '#eab048',
        emissive: new THREE.Color('#9c5f10'),
        emissiveIntensity: ev ? 0.55 : 0.25,
        roughness: 0.34,
        metalness: 0.28
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#e5b84b',
        roughness: 0.32,
        metalness: 0.68
      }),
      lilyPad: new THREE.MeshStandardMaterial({
        color: ev ? '#437e49' : '#5ca856',
        bumpMap: feltBump,
        bumpScale: 0.02,
        roughness: 0.82
      }),
      shadowDisc: new THREE.MeshBasicMaterial({
        map: createSoftShadowTexture(),
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      })
    };
  }

  _buildLights() {
    // Strikt max. 3 Lichter in this.root, 0 PointLights!
    const ev = this.isEvening;
    const ambient = new THREE.AmbientLight(ev ? '#8ca6db' : '#f4f7dc', ev ? 0.52 : 0.62);
    const hemi = new THREE.HemisphereLight(
      ev ? '#6e8ed6' : '#dff5ff',
      ev ? '#3b5241' : '#738f52',
      ev ? 0.62 : 0.72
    );

    const dir = new THREE.DirectionalLight(ev ? '#d8e7ff' : '#fff1cf', ev ? 0.96 : 1.48);
    dir.position.set(ev ? -4.5 : 4.8, 8.2, 4.6);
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

    dir.target.position.set(0, 0.4, -0.3);
    this._dirLight = dir;

    this.root.add(ambient, hemi, dir, dir.target);
  }

  // --- Bachlauf-Geometrie & sanfte Bogenbrücken-Höhenfunktion ---

  _getBridgeY(x, z) {
    // Die Holz-Bogenbrücke überspannt x ∈ [-1.22, 1.22] bei z ∈ [-0.36, 0.86]
    if (z < -0.4 || z > 0.9) return 0;
    const halfSpan = 1.22;
    const ax = Math.abs(x);
    if (ax >= halfSpan) return 0;
    const u = ax / halfSpan;
    return Math.cos(u * Math.PI * 0.5) * 0.44;
  }

  _buildClearingAndCreek() {
    const terrain = new THREE.Group();
    terrain.name = 'ForestClearing';

    // 1. Warmer Holzspielzeug-Diorama-Sockel (10.9 × 8.0 m)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(10.9, 0.28, 8.0),
      this._mats.woodWarm
    );
    plinth.position.set(0, -0.18, 0);
    terrain.add(plinth);

    const plinthLip = new THREE.Mesh(
      new THREE.BoxGeometry(11.06, 0.07, 8.16),
      this._mats.woodDark
    );
    plinthLip.position.set(0, -0.32, 0);
    terrain.add(plinthLip);

    // 2. Sanfte Filz-Wiese & Moos-Lichtung (10.5 × 7.6 m)
    const meadow = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.08, 7.6),
      this._mats.meadow
    );
    meadow.position.set(0, -0.04, 0);
    meadow.receiveShadow = true;
    terrain.add(meadow);

    // Sanfte organische Moos-Hügel an den Rändern für Puppenhaus-Tiefe
    const moundSpecs = [
      { pos: [-4.1, 0.04, -2.55], scale: [1.65, 0.36, 1.2], mat: this._mats.mossLush },
      { pos: [-2.4, 0.03, -3.1], scale: [1.45, 0.3, 0.95], mat: this._mats.mossBright },
      { pos: [3.7, 0.04, -2.45], scale: [1.7, 0.34, 1.25], mat: this._mats.mossLush },
      { pos: [4.3, 0.03, 1.85], scale: [1.3, 0.26, 1.1], mat: this._mats.mossBright },
      { pos: [-4.25, 0.03, 2.2], scale: [1.25, 0.24, 1.05], mat: this._mats.mossLush }
    ];
    const moundGeo = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
    for (const ms of moundSpecs) {
      const m = new THREE.Mesh(moundGeo, ms.mat);
      m.position.set(ms.pos[0], ms.pos[1], ms.pos[2]);
      m.scale.set(ms.scale[0], ms.scale[1], ms.scale[2]);
      m.receiveShadow = true;
      terrain.add(m);
    }

    // 3. Quer durchlaufender glitzernder 3D-Bach mit Biegung zum Seerosen-Teich (x: 2.1, z: 0.7)
    const creekGroup = new THREE.Group();
    creekGroup.name = 'SparklingCreek';

    // Bach-Verlauf als geschmeidiger 2D-Pfad (fließt unter der Brücke bei x=0, z=0.25 durch!)
    const creekPoints = [
      [-0.45, -3.76, 0.68],
      [-0.18, -2.5, 0.72],
      [-0.04, -1.2, 0.66],
      [0.0, 0.22, 0.68],
      [0.48, 1.05, 0.78],
      [1.35, 1.0, 0.92],
      [2.12, 0.85, 0.98],
      [2.58, 1.95, 0.82],
      [2.82, 3.76, 0.74]
    ];

    const buildRibbonShape = (widthScale = 1.0) => {
      const leftPts = [];
      const rightPts = [];
      for (let i = 0; i < creekPoints.length; i++) {
        const [px, pz, hw] = creekPoints[i];
        const prev = creekPoints[Math.max(0, i - 1)];
        const next = creekPoints[Math.min(creekPoints.length - 1, i + 1)];
        const tx = next[0] - prev[0];
        const tz = next[1] - prev[1];
        const len = Math.hypot(tx, tz) || 1;
        // Normale in XZ
        const nx = -tz / len;
        const nz = tx / len;
        const w = hw * widthScale;
        leftPts.push(new THREE.Vector2(px + nx * w, -(pz + nz * w)));
        rightPts.push(new THREE.Vector2(px - nx * w, -(pz - nz * w)));
      }
      const shape = new THREE.Shape();
      shape.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i < leftPts.length; i++) {
        shape.lineTo(leftPts[i].x, leftPts[i].y);
      }
      for (let i = rightPts.length - 1; i >= 0; i--) {
        shape.lineTo(rightPts[i].x, rightPts[i].y);
      }
      shape.closePath();
      return shape;
    };

    // Dunkleres kiesiges Bachbett knapp über der Wiese
    const bedGeo = new THREE.ShapeGeometry(buildRibbonShape(1.14), 10);
    bedGeo.rotateX(-Math.PI / 2);
    const bedMesh = new THREE.Mesh(bedGeo, this._mats.creekBed);
    bedMesh.position.y = 0.012;
    bedMesh.receiveShadow = true;
    creekGroup.add(bedMesh);

    // Glitzernde Wasseroberfläche mit UV-Skalierung für fließenden Schimmer
    const waterGeo = new THREE.ShapeGeometry(buildRibbonShape(0.96), 10);
    waterGeo.rotateX(-Math.PI / 2);
    // UVs für fließende Bewegung normalisieren
    const posAttr = waterGeo.attributes.position;
    const uvAttr = waterGeo.attributes.uv;
    if (posAttr && uvAttr) {
      for (let i = 0; i < posAttr.count; i++) {
        uvAttr.setXY(i, posAttr.getX(i) * 0.25 + 0.5, posAttr.getZ(i) * 0.22 + 0.5);
      }
      uvAttr.needsUpdate = true;
    }
    const waterMesh = new THREE.Mesh(waterGeo, this._mats.water);
    waterMesh.position.y = 0.032;
    waterMesh.receiveShadow = true;
    creekGroup.add(waterMesh);

    // Glitzernde Licht-Spiegelungen auf dem Bach
    const glintGeo = new THREE.CircleGeometry(0.11, 8);
    glintGeo.rotateX(-Math.PI / 2);
    const glintSpots = [
      [-0.2, -2.2],
      [-0.06, -0.95],
      [0.12, 0.9],
      [1.05, 1.02],
      [1.82, 0.55],
      [2.42, 1.55],
      [2.68, 2.75]
    ];
    for (let i = 0; i < glintSpots.length; i++) {
      const [gx, gz] = glintSpots[i];
      const glintMat = new THREE.MeshBasicMaterial({
        color: this.isEvening ? '#fff0b0' : '#ffffff',
        transparent: true,
        opacity: 0.5,
        depthWrite: false
      });
      const glint = new THREE.Mesh(glintGeo, glintMat);
      glint.position.set(gx, 0.042, gz);
      glint.scale.set(1.5, 1, 0.55);
      glint.userData.phase = i * 1.15;
      creekGroup.add(glint);
      this._waterGlints.push(glint);
    }

    // 4. Runde Bachkiesel entlang beider Ufer
    const pebbleGeo = new THREE.SphereGeometry(0.13, 10, 8);
    const pebbleMats = [this._mats.pebbleLight, this._mats.pebbleMid, this._mats.pebbleWarm];
    const pebbleCoords = [
      [-1.12, -3.1, 1.1], [-0.95, -1.9, 0.85], [-0.88, -0.75, 1.0],
      [0.42, -3.2, 0.95], [0.68, -2.0, 1.15], [0.76, -0.82, 0.9],
      [-0.78, 1.32, 1.05], [-0.15, 1.82, 0.9], [0.78, 1.88, 1.1],
      [1.56, 2.02, 0.95], [1.62, 3.05, 1.12],
      [1.55, 0.08, 0.85], [2.42, -0.1, 1.05], [3.15, 0.58, 1.18],
      [3.32, 1.58, 0.92], [3.55, 2.68, 1.08]
    ];
    for (let i = 0; i < pebbleCoords.length; i++) {
      const [px, pz, ps] = pebbleCoords[i];
      const p = new THREE.Mesh(pebbleGeo, pebbleMats[i % pebbleMats.length]);
      p.scale.set(ps * 1.15, ps * 0.55, ps * 0.92);
      p.position.set(px, 0.045 * ps, pz);
      p.rotation.y = i * 0.85;
      creekGroup.add(p);
    }

    // Kleine Trittsteine zum Moos-Baumstamm & den Pilzen
    const stepStones = [
      [-1.58, 0.25], [-1.92, 0.25], [1.6, -0.18], [2.05, -0.68]
    ];
    for (let i = 0; i < stepStones.length; i++) {
      const [sx, sz] = stepStones[i];
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.2, 0.04, 12),
        this._mats.pebbleLight
      );
      st.scale.set(1.15, 1, 0.85);
      st.position.set(sx, 0.02, sz);
      st.rotation.y = i * 0.6;
      creekGroup.add(st);
    }

    tagTree(creekGroup, { forestInteract: 'creek' });
    terrain.add(creekGroup);

    setShadows(terrain, false, true);
    this.root.add(terrain);
  }

  _buildArchBridge() {
    const bridge = new THREE.Group();
    bridge.name = 'WoodenArchBridge';
    bridge.position.set(0, 0, 0.25);

    const span = 2.44;
    const deckW = 1.18;
    const plankCount = 13;

    // 1. Gewölbte Holzplanken über den Bach
    const plankGeo = new THREE.BoxGeometry(0.185, 0.065, deckW);
    for (let i = 0; i < plankCount; i++) {
      const frac = i / (plankCount - 1);
      const x = -span * 0.5 + frac * span;
      const y = this._getBridgeY(x, 0.25);
      const nextX = x + 0.05;
      const slope = Math.atan2(this._getBridgeY(nextX, 0.25) - y, 0.05);

      const plank = new THREE.Mesh(
        plankGeo,
        i % 2 === 0 ? this._mats.woodLight : this._mats.woodWarm
      );
      plank.position.set(x, y + 0.035, 0);
      plank.rotation.z = slope;
      bridge.add(plank);
    }

    // 2. Zwei geschwungene Holz-Seitenträger (Bogenbalken links & rechts)
    for (const side of [-1, 1]) {
      const zOff = side * (deckW * 0.5 + 0.04);
      const archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span * 0.52, 0.02, zOff),
        new THREE.Vector3(-span * 0.26, 0.31, zOff),
        new THREE.Vector3(0, 0.44, zOff),
        new THREE.Vector3(span * 0.26, 0.31, zOff),
        new THREE.Vector3(span * 0.52, 0.02, zOff)
      ]);
      const beam = new THREE.Mesh(
        new THREE.TubeGeometry(archCurve, 22, 0.055, 8, false),
        this._mats.woodDark
      );
      bridge.add(beam);

      // 3. Gedrechselte Holz-Geländerpfosten + sanfter Handlauf
      const postXs = [-1.14, -0.58, 0.0, 0.58, 1.14];
      const railPts = [];
      for (let pIdx = 0; pIdx < postXs.length; pIdx++) {
        const px = postXs[pIdx];
        const py = this._getBridgeY(px, 0.25);
        const postH = 0.54;
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.044, postH, 10),
          this._mats.woodWarm
        );
        post.position.set(px, py + postH * 0.5, zOff);
        bridge.add(post);

        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.052, 10, 8),
          this._mats.woodLight
        );
        cap.position.set(px, py + postH + 0.02, zOff);
        bridge.add(cap);

        // Kleine warme Glüh-Laternchen an den äußeren Brückenpfosten (leuchten abends magisch!)
        if (pIdx === 0 || pIdx === postXs.length - 1) {
          const lanternMat = new THREE.MeshStandardMaterial({
            color: '#fff2c2',
            emissive: new THREE.Color('#ffbd4a'),
            emissiveIntensity: this.isEvening ? 1.55 : 0.35,
            roughness: 0.3
          });
          this._lanternMats.push(lanternMat);
          const lantern = new THREE.Mesh(
            new THREE.CylinderGeometry(0.046, 0.038, 0.1, 8),
            lanternMat
          );
          lantern.position.set(px, py + postH + 0.09, zOff);
          const roof = new THREE.Mesh(
            new THREE.ConeGeometry(0.068, 0.06, 8),
            this._mats.woodDark
          );
          roof.position.set(px, py + postH + 0.16, zOff);
          bridge.add(lantern, roof);
        }

        railPts.push(new THREE.Vector3(px, py + postH - 0.04, zOff));
      }

      const handrailCurve = new THREE.CatmullRomCurve3(railPts);
      const handrail = new THREE.Mesh(
        new THREE.TubeGeometry(handrailCurve, 20, 0.028, 8, false),
        this._mats.woodLight
      );
      bridge.add(handrail);
    }

    // Einladender Puls-Halo über der Brücke (aktiv bei Schritt 1!)
    const haloMat = new THREE.MeshBasicMaterial({
      color: '#ffe27a',
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const bridgeHalo = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.52, 24), haloMat);
    bridgeHalo.rotation.x = -Math.PI / 2;
    bridgeHalo.position.set(0, 0.51, 0);
    bridgeHalo.visible = false;
    bridge.add(bridgeHalo);
    this._bridgeHalo = bridgeHalo;

    setShadows(bridge, true, true);
    bridgeHalo.castShadow = false;
    tagTree(bridge, { forestInteract: 'bridge' });
    this.root.add(bridge);
  }

  _buildPineTree(x, z, scale = 1.0, phase = 0) {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    // Gedrechselter Holzstamm
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.16, 0.85, 10),
      this._mats.woodBark
    );
    trunk.position.y = 0.42;
    tree.add(trunk);

    // 3 weiche gerundete Holzspielzeug-Tannenstufen
    const tiers = [
      { y: 1.05, r: 0.78, h: 0.92, mat: this._mats.pineDark },
      { y: 1.62, r: 0.62, h: 0.82, mat: this._mats.pineMid },
      { y: 2.12, r: 0.44, h: 0.72, mat: this._mats.pineDark }
    ];
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 14), t.mat);
      cone.position.y = t.y;
      tree.add(cone);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(t.r * 0.86, 0.085, 8, 16), t.mat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = t.y - t.h * 0.45;
      tree.add(collar);
    }

    // Abgerundete Tannen-Spitze
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), this._mats.pineMid);
    tip.position.y = 2.46;
    tree.add(tip);

    tree.userData.phase = phase;
    this._trees.push(tree);
    setShadows(tree, true, true);
    return tree;
  }

  _buildDeciduousTree(x, z, scale = 1.0, phase = 0) {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.18, 1.32, 10),
      this._mats.woodWarm
    );
    trunk.position.y = 0.66;
    tree.add(trunk);

    // Flauschige runde Baumkronen-Kugeln
    const puffs = [
      { pos: [0, 1.72, 0], r: 0.74, mat: this._mats.leafWarm },
      { pos: [-0.46, 1.48, 0.16], r: 0.52, mat: this._mats.mossBright },
      { pos: [0.48, 1.54, -0.1], r: 0.54, mat: this._mats.mossLush },
      { pos: [0.05, 1.46, 0.42], r: 0.46, mat: this._mats.leafWarm },
      { pos: [-0.15, 2.08, -0.08], r: 0.48, mat: this._mats.mossBright }
    ];
    for (const pf of puffs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(pf.r, 14, 12), pf.mat);
      puff.position.set(pf.pos[0], pf.pos[1], pf.pos[2]);
      tree.add(puff);
    }

    tree.userData.phase = phase;
    this._trees.push(tree);
    setShadows(tree, true, true);
    return tree;
  }

  _buildFernTuft(x, z, scale = 1.0, phase = 0) {
    const fern = new THREE.Group();
    fern.position.set(x, 0.02, z);
    fern.scale.setScalar(scale);

    const frondGeo = new THREE.SphereGeometry(0.16, 8, 6);
    const frondCount = 6;
    for (let i = 0; i < frondCount; i++) {
      const a = (i / frondCount) * Math.PI * 2 + phase * 0.3;
      const frond = new THREE.Mesh(
        frondGeo,
        i % 2 === 0 ? this._mats.mossBright : this._mats.mossLush
      );
      frond.scale.set(0.58, 0.24, 1.75);
      frond.position.set(Math.sin(a) * 0.22, 0.13, Math.cos(a) * 0.22);
      frond.rotation.set(0.32, a, 0);
      fern.add(frond);
    }

    fern.userData.phase = phase;
    this._ferns.push(fern);
    setShadows(fern, true, true);
    return fern;
  }

  _buildForestFramingAndProps() {
    const propsGroup = new THREE.Group();
    propsGroup.name = 'ForestProps';

    // 1. Gerahmt von runden Holz-Tannen & Laubbäumen (Rahmen hinten, links & rechts — Blick frei!)
    const treeSpecs = [
      { kind: 'pine', x: -4.45, z: -2.65, s: 1.15 },
      { kind: 'decid', x: -3.25, z: -3.05, s: 1.05 },
      { kind: 'pine', x: -1.55, z: -3.28, s: 0.96 },
      { kind: 'pine', x: 1.35, z: -3.22, s: 1.08 },
      { kind: 'decid', x: 2.95, z: -3.05, s: 1.02 },
      { kind: 'pine', x: 4.48, z: -2.55, s: 1.18 },
      { kind: 'pine', x: -4.65, z: -0.6, s: 0.98 },
      { kind: 'decid', x: -4.55, z: 1.55, s: 0.88 },
      { kind: 'pine', x: 4.65, z: -0.35, s: 0.96 },
      { kind: 'decid', x: 4.45, z: 1.75, s: 0.86 }
    ];
    for (let i = 0; i < treeSpecs.length; i++) {
      const ts = treeSpecs[i];
      const tree = ts.kind === 'pine'
        ? this._buildPineTree(ts.x, ts.z, ts.s, i * 0.7)
        : this._buildDeciduousTree(ts.x, ts.z, ts.s, i * 0.7);
      propsGroup.add(tree);
    }

    // 2. Hohler Moos-Baumstamm links (x: -2.85, z: -0.35)
    const hollowLog = new THREE.Group();
    hollowLog.name = 'HollowMossLog';
    hollowLog.position.set(-2.85, 0, -0.35);
    hollowLog.rotation.y = 0.36;

    // Außenrinde (hohler Zylinder) + dunkle gemütliche Höhlen-Innenseite
    const outerShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.46, 1.58, 18, 1, true),
      this._mats.woodBark
    );
    outerShell.rotation.z = Math.PI / 2;
    outerShell.position.y = 0.38;

    const innerCavity = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.35, 1.52, 14, 1, false),
      this._mats.woodDark
    );
    innerCavity.rotation.z = Math.PI / 2;
    innerCavity.position.y = 0.38;

    // Abgerundete Stirnringe links & rechts
    for (const sx of [-0.78, 0.78]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.065, 8, 18),
        this._mats.woodWarm
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(sx, 0.38, 0);
      hollowLog.add(ring);
    }

    // Sattes Filz-Moospolster & winzige Pilzchen oben auf dem Baumstamm
    const mossPatches = [
      [-0.3, 0.78, 0.05, 0.46, 0.14, 0.34],
      [0.24, 0.76, -0.06, 0.38, 0.12, 0.32],
      [-0.55, 0.68, 0.18, 0.26, 0.1, 0.24]
    ];
    for (const [mx, my, mz, sx, sy, sz] of mossPatches) {
      const mp = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), this._mats.mossLush);
      mp.position.set(mx, my, mz);
      mp.scale.set(sx, sy, sz);
      hollowLog.add(mp);
    }
    // Kleiner Seitenaststummel
    const stub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 0.32, 10),
      this._mats.woodBark
    );
    stub.position.set(-0.22, 0.74, -0.24);
    stub.rotation.set(-0.55, 0, 0.25);
    hollowLog.add(outerShell, innerCavity, stub);

    setShadows(hollowLog, true, true);
    tagTree(hollowLog, { forestInteract: 'log' });
    propsGroup.add(hollowLog);

    // 3. 3 rote Fliegenpilz-Hocker hinten rechts
    const mushroomGrove = new THREE.Group();
    mushroomGrove.name = 'ToadstoolGrove';

    const stoolSpecs = [
      { x: 2.88, z: -1.78, s: 1.08, tilt: 0.06 },
      { x: 3.68, z: -1.24, s: 0.92, tilt: -0.08 },
      { x: 2.48, z: -2.35, s: 0.82, tilt: 0.05 }
    ];
    const dotGeo = new THREE.SphereGeometry(0.048, 8, 6);
    for (const st of stoolSpecs) {
      const shroom = new THREE.Group();
      shroom.position.set(st.x, 0, st.z);
      shroom.scale.setScalar(st.s);
      shroom.rotation.z = st.tilt;

      // Cremiger gedrechselter Pilzstiel
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 0.48, 14),
        this._mats.mushroomStem
      );
      stem.position.y = 0.24;
      shroom.add(stem);

      // Runder roter Fliegenpilz-Hut (Hocker-Form)
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
        this._mats.mushroomRed
      );
      cap.scale.set(1.08, 0.72, 1.08);
      cap.position.y = 0.44;
      shroom.add(cap);

      const gills = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.16, 0.06, 16),
        this._mats.mushroomStem
      );
      gills.position.y = 0.44;
      shroom.add(gills);

      // 6 plastische cremefarbene Tupfen auf dem roten Pilzhut
      const spots = [
        [0, 0.74, 0],
        [0.24, 0.62, 0.12],
        [-0.22, 0.63, 0.14],
        [0.16, 0.61, -0.22],
        [-0.18, 0.62, -0.18],
        [0.02, 0.58, 0.28]
      ];
      for (const [dx, dy, dz] of spots) {
        const dot = new THREE.Mesh(dotGeo, this._mats.mushroomStem);
        dot.scale.set(1.05, 0.48, 1.05);
        dot.position.set(dx, dy, dz);
        shroom.add(dot);
      }

      mushroomGrove.add(shroom);
    }

    setShadows(mushroomGrove, true, true);
    tagTree(mushroomGrove, { forestInteract: 'mushrooms' });
    propsGroup.add(mushroomGrove);

    // 4. Gemütliche Wald-Holzbank hinten links-mitte
    const bench = new THREE.Group();
    bench.name = 'ForestWoodenBench';
    bench.position.set(-1.72, 0, -2.35);
    bench.rotation.y = 0.28;

    // 2 runde Baumstamm-Füße
    for (const bx of [-0.52, 0.52]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 0.36, 10),
        this._mats.woodBark
      );
      leg.position.set(bx, 0.18, 0);
      bench.add(leg);

      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.045, 0.56, 8),
        this._mats.woodDark
      );
      post.position.set(bx, 0.6, -0.2);
      post.rotation.x = -0.12;
      bench.add(post);
    }

    // Sitzbrett & Rückenlehne
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 0.44), this._mats.woodLight);
    seat.position.set(0, 0.39, 0);
    const backSlat1 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.06), this._mats.woodWarm);
    backSlat1.position.set(0, 0.68, -0.22);
    backSlat1.rotation.x = -0.12;
    const backSlat2 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.11, 0.06), this._mats.woodLight);
    backSlat2.position.set(0, 0.85, -0.24);
    backSlat2.rotation.x = -0.12;
    bench.add(seat, backSlat1, backSlat2);

    // Gemütliche gefaltete Filz-Picknickdecke auf der linken Bank-Ecke
    const blanketMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#e58c73', '#f5e2c6', true),
      roughness: 0.94
    });
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.38), blanketMat);
    blanket.position.set(-0.36, 0.46, 0.02);
    blanket.rotation.y = 0.08;
    bench.add(blanket);

    setShadows(bench, true, true);
    tagTree(bench, { forestInteract: 'bench' });
    propsGroup.add(bench);

    // 5. Farn-Büschel & kleine Waldblümchen überall verteilt
    const fernSpots = [
      [-3.75, 0.72, 1.05], [-3.55, -1.42, 0.92], [-0.95, -2.55, 0.85],
      [1.82, -2.52, 0.95], [3.85, -0.22, 1.0], [3.62, 1.92, 0.88],
      [-2.95, 2.45, 0.9], [0.55, -2.65, 0.8]
    ];
    for (let i = 0; i < fernSpots.length; i++) {
      const [fx, fz, fs] = fernSpots[i];
      propsGroup.add(this._buildFernTuft(fx, fz, fs, i * 0.9));
    }

    // Bunte kleine Holzspielzeug-Blümchen auf der Wiese
    const flowerColors = ['#fff5d6', '#ffd25a', '#f6a8be', '#b8d8ff'];
    const flowerMats = flowerColors.map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7 })
    );
    const centerMat = new THREE.MeshStandardMaterial({ color: '#f2b840', roughness: 0.65 });
    const stemGeo = new THREE.CylinderGeometry(0.012, 0.014, 0.16, 6);
    const petalGeo = new THREE.SphereGeometry(0.045, 7, 6);
    const flowerSpots = [
      [-3.1, 1.85], [-1.05, 2.45], [-0.4, 2.25], [0.85, 2.55],
      [3.35, 0.45], [2.1, -1.85], [-2.2, -1.45], [1.25, -1.35]
    ];
    for (let i = 0; i < flowerSpots.length; i++) {
      const [fx, fz] = flowerSpots[i];
      const fl = new THREE.Group();
      fl.position.set(fx, 0, fz);
      const st = new THREE.Mesh(stemGeo, this._mats.mossLush);
      st.position.y = 0.08;
      const head = new THREE.Mesh(petalGeo, flowerMats[i % flowerMats.length]);
      head.scale.set(1.3, 0.52, 1.3);
      head.position.y = 0.165;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), centerMat);
      dot.position.y = 0.185;
      fl.add(st, head, dot);
      propsGroup.add(fl);
    }

    this.root.add(propsGroup);
  }

  // --- Waldtier 1: 🦔 Kleiner Holz-Igel am Moos-Baumstamm links (x: -2.4, z: 0.8) ---

  _buildHedgehog() {
    const hedgehog = new THREE.Group();
    hedgehog.name = 'ForestHedgehog';
    hedgehog.position.set(-2.4, 0, 0.8);
    hedgehog.rotation.y = 0.85;

    // Weicher Bodenschatten
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.65), this._mats.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    hedgehog.add(shadow);

    // Gemütlicher kleiner Laubhaufen um den Igel
    const leafColors = ['#d97b38', '#e6a944', '#c95c3a', '#9eb548'];
    const leafGeo = new THREE.SphereGeometry(0.09, 7, 5);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = 0.22 + (i % 2) * 0.08;
      const lm = new THREE.Mesh(
        leafGeo,
        new THREE.MeshStandardMaterial({ color: leafColors[i % leafColors.length], roughness: 0.88 })
      );
      lm.scale.set(1.25, 0.22, 0.82);
      lm.position.set(Math.cos(a) * r, 0.025, Math.sin(a) * r);
      lm.rotation.set((i % 3 - 1) * 0.15, a, 0);
      hedgehog.add(lm);
    }

    const bodyPivot = new THREE.Group();
    hedgehog.add(bodyPivot);

    const bellyMat = new THREE.MeshPhysicalMaterial({
      color: '#efd8b8',
      roughness: 0.86,
      sheen: 0.45,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color('#fff5e4')
    });
    const quillMat = new THREE.MeshStandardMaterial({
      color: '#734b2e',
      roughness: 0.84
    });
    const quillTipMat = new THREE.MeshStandardMaterial({
      color: '#9e6f49',
      roughness: 0.8
    });
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.14 });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#f2a49c', roughness: 0.85 });

    // Rundlicher Igel-Körper (cremebeige)
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), bellyMat);
    body.scale.set(1.02, 0.88, 1.24);
    body.position.set(0, 0.16, 0.02);
    bodyPivot.add(body);

    // Stachel-Mantel (warme gerundete Holz-Kuppel + stilisierte Stachel-Kegelchen)
    const mantle = new THREE.Mesh(
      new THREE.SphereGeometry(0.195, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
      quillMat
    );
    mantle.scale.set(1.06, 0.94, 1.18);
    mantle.position.set(0, 0.18, -0.05);
    mantle.rotation.x = -0.34;
    bodyPivot.add(mantle);

    const spikeGeo = new THREE.ConeGeometry(0.036, 0.11, 7);
    const spikeOffsets = [
      [0, 0.34, -0.05, -0.35, 0],
      [-0.1, 0.31, -0.04, -0.35, 0.45],
      [0.1, 0.31, -0.04, -0.35, -0.45],
      [-0.16, 0.24, -0.06, -0.3, 0.85],
      [0.16, 0.24, -0.06, -0.3, -0.85],
      [0, 0.3, -0.17, -0.78, 0],
      [-0.11, 0.27, -0.16, -0.75, 0.5],
      [0.11, 0.27, -0.16, -0.75, -0.5],
      [0, 0.2, -0.24, -1.15, 0],
      [-0.1, 0.18, -0.22, -1.1, 0.45],
      [0.1, 0.18, -0.22, -1.1, -0.45]
    ];
    for (let i = 0; i < spikeOffsets.length; i++) {
      const [sx, sy, sz, rx, rz] = spikeOffsets[i];
      const sp = new THREE.Mesh(spikeGeo, i % 2 === 0 ? quillMat : quillTipMat);
      sp.position.set(sx, sy, sz);
      sp.rotation.set(rx, 0, rz);
      bodyPivot.add(sp);
    }

    // Süßes Schnäuzchen & Kopf-Pivot
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.17, 0.16);
    bodyPivot.add(headPivot);

    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.17, 12), bellyMat);
    snout.rotation.x = Math.PI * 0.5;
    snout.position.set(0, -0.015, 0.08);
    headPivot.add(snout);

    // Glänzende schwarze Knopf-Nase
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), eyeMat);
    nose.position.set(0, -0.01, 0.165);
    const noseShine = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), shineMat);
    noseShine.position.set(0.007, 0.0, 0.188);
    headPivot.add(nose, noseShine);

    // Große glänzende Augen, Öhrchen & rosa Bäckchen
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), eyeMat);
      eye.position.set(side * 0.068, 0.036, 0.055);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 5), shineMat);
      shine.position.set(side * 0.062, 0.046, 0.078);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), cheekMat);
      cheek.scale.set(1.2, 0.65, 0.5);
      cheek.position.set(side * 0.084, -0.004, 0.052);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), bellyMat);
      ear.scale.set(0.85, 1.0, 0.45);
      ear.position.set(side * 0.105, 0.092, -0.02);
      headPivot.add(eye, shine, cheek, ear);
    }

    // 4 kleine Pfötchen
    const pawGeo = new THREE.SphereGeometry(0.042, 8, 6);
    for (const [px, pz] of [[-0.09, 0.11], [0.09, 0.11], [-0.1, -0.08], [0.1, -0.08]]) {
      const paw = new THREE.Mesh(pawGeo, quillTipMat);
      paw.scale.set(0.95, 0.65, 1.2);
      paw.position.set(px, 0.035, pz);
      bodyPivot.add(paw);
    }

    setShadows(hedgehog, true, true);
    shadow.castShadow = false;
    tagTree(hedgehog, { forestInteract: 'hedgehog' });

    this._hedgehog = { root: hedgehog, bodyPivot, headPivot };
    this.root.add(hedgehog);
  }

  // --- Waldtier 2: 🐸 Kleiner grüner Holz-Frosch auf Seerosenblatt (x: 2.1, z: 0.7) ---

  _buildFrogOnLilyPad() {
    const frogAnchor = new THREE.Group();
    frogAnchor.name = 'ForestFrog';
    frogAnchor.position.set(2.1, 0, 0.7);
    frogAnchor.rotation.y = -0.82;

    // Seerosenblatt mit typischer Kerbe auf dem Bach
    const padPivot = new THREE.Group();
    padPivot.position.y = 0.044;
    frogAnchor.add(padPivot);

    const padShape = new THREE.Shape();
    padShape.moveTo(0, 0);
    padShape.absarc(0, 0, 0.42, 0.24, Math.PI * 2 - 0.24, false);
    padShape.closePath();
    const padGeo = new THREE.ExtrudeGeometry(padShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.01,
      bevelSegments: 2
    });
    padGeo.rotateX(-Math.PI / 2);
    const lilyPad = new THREE.Mesh(padGeo, this._mats.lilyPad);
    padPivot.add(lilyPad);

    // Zarte rosa Seerosenblüte am Rand des Blattes
    const blossomGroup = new THREE.Group();
    blossomGroup.position.set(0.24, 0.04, -0.16);
    const petalMat = new THREE.MeshStandardMaterial({ color: '#f7b2c8', roughness: 0.65 });
    const pGeo = new THREE.SphereGeometry(0.048, 8, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(pGeo, petalMat);
      pet.scale.set(0.75, 0.48, 1.35);
      pet.position.set(Math.sin(a) * 0.045, 0.02, Math.cos(a) * 0.045);
      pet.rotation.set(-0.35, a, 0);
      blossomGroup.add(pet);
    }
    const pollen = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 6),
      new THREE.MeshStandardMaterial({ color: '#ffe072', roughness: 0.55 })
    );
    pollen.position.y = 0.032;
    blossomGroup.add(pollen);
    padPivot.add(blossomGroup);

    // Kleiner grüner Holz-Frosch
    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 0.042;
    padPivot.add(bodyPivot);

    const frogGreen = new THREE.MeshPhysicalMaterial({
      color: '#6ec458',
      roughness: 0.68,
      sheen: 0.35,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color('#c8f79e')
    });
    const frogBelly = new THREE.MeshStandardMaterial({
      color: '#e8f5b8',
      roughness: 0.78
    });
    const eyeWhite = new THREE.MeshStandardMaterial({ color: '#fffdf7', roughness: 0.25 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: '#1a1a18', roughness: 0.12 });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#f79e9a', roughness: 0.78 });

    // Plumpes Frosch-Bäuchlein
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 12), frogGreen);
    torso.scale.set(1.08, 0.86, 1.05);
    torso.position.set(0, 0.14, 0);
    bodyPivot.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), frogBelly);
    belly.scale.set(0.95, 0.82, 0.72);
    belly.position.set(0, 0.115, 0.088);
    bodyPivot.add(belly);

    // Kehl-Blase (atmet sanft mit!)
    const throat = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), frogBelly);
    throat.position.set(0, 0.145, 0.135);
    bodyPivot.add(throat);

    // Breite Frosch-Kopfpartie & große kullerige Frosch-Augen obenauf
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10), frogGreen);
    head.scale.set(1.18, 0.74, 0.96);
    head.position.set(0, 0.23, 0.045);
    bodyPivot.add(head);

    for (const side of [-1, 1]) {
      const eyeBump = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), frogGreen);
      eyeBump.position.set(side * 0.074, 0.315, 0.065);
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), eyeWhite);
      sclera.position.set(side * 0.078, 0.32, 0.095);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), pupilMat);
      pupil.position.set(side * 0.08, 0.322, 0.128);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), shineMat);
      shine.position.set(side * 0.072, 0.332, 0.148);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), cheekMat);
      cheek.scale.set(1.25, 0.65, 0.5);
      cheek.position.set(side * 0.115, 0.205, 0.112);
      bodyPivot.add(eyeBump, sclera, pupil, shine, cheek);

      // Angewinkelte Hinterbeinchen & kleine Vorderpfötchen
      const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), frogGreen);
      thigh.scale.set(0.85, 0.75, 1.35);
      thigh.position.set(side * 0.155, 0.08, -0.02);
      thigh.rotation.y = side * 0.3;

      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), frogGreen);
      foot.scale.set(1.2, 0.32, 1.45);
      foot.position.set(side * 0.175, 0.02, 0.06);
      foot.rotation.y = side * 0.45;

      const frontArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.085, 6, 8), frogGreen);
      frontArm.position.set(side * 0.095, 0.08, 0.115);
      frontArm.rotation.set(0.35, 0, side * 0.25);

      bodyPivot.add(thigh, foot, frontArm);
    }

    // Fröhliches breites Frosch-Lächeln
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.009, 6, 12, Math.PI), pupilMat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.215, 0.165);
    bodyPivot.add(smile);

    setShadows(frogAnchor, true, true);
    tagTree(frogAnchor, { forestInteract: 'frog' });

    this._frog = { root: frogAnchor, padPivot, bodyPivot, throat };
    this.root.add(frogAnchor);
  }

  // --- Entdecker-Requisiten (Pfoten-Spuren, funkelnde Wald-Eicheln & Moos-Schatzkästchen) ---

  _buildDiscoveryProps() {
    const discovery = new THREE.Group();
    discovery.name = 'ForestDiscoveryProps';

    // 1. Leuchtende goldene Pfoten-Spuren zum Moos-Baumstamm (Schritt 0!)
    const trailGroup = new THREE.Group();
    trailGroup.name = 'GlowingPawTrail';
    const pawCoords = [
      [-1.32, 1.08, -0.7],
      [-1.56, 0.76, -0.55],
      [-1.78, 0.42, -0.65],
      [-2.02, 0.14, -0.5]
    ];
    for (let i = 0; i < pawCoords.length; i++) {
      const [px, pz, ry] = pawCoords[i];
      const paw = new THREE.Group();
      paw.position.set(px, 0.028, pz);
      paw.rotation.y = ry;

      const glowMat = new THREE.MeshBasicMaterial({
        color: '#ffe47a',
        transparent: true,
        opacity: 0.78,
        depthWrite: false
      });

      const pad = new THREE.Mesh(new THREE.CircleGeometry(0.068, 12), glowMat);
      pad.rotation.x = -Math.PI / 2;
      paw.add(pad);

      for (const [tx, tz] of [[-0.055, -0.078], [0, -0.098], [0.055, -0.078]]) {
        const toe = new THREE.Mesh(new THREE.CircleGeometry(0.028, 10), glowMat);
        toe.rotation.x = -Math.PI / 2;
        toe.position.set(tx, 0.002, tz);
        paw.add(toe);
      }

      paw.userData.phase = i * 0.75;
      paw.userData.mat = glowMat;
      trailGroup.add(paw);
      this._pawPrints.push(paw);
    }

    // Puls-Halo am Baumstamm-Eingang (Schritt 0)
    const logHaloMat = new THREE.MeshBasicMaterial({
      color: '#ffe57f',
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const logHalo = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 24), logHaloMat);
    logHalo.rotation.x = -Math.PI / 2;
    logHalo.position.set(-2.05, 0.038, 0.12);
    trailGroup.add(logHalo);
    this._logHalo = logHalo;

    tagTree(trailGroup, { forestInteract: 'trail' });
    discovery.add(trailGroup);

    // 2. Funkelnde 3D-Wald-Eicheln (erscheinen ab Schritt 1 am Moos-Baumstamm!)
    const acornsGroup = new THREE.Group();
    acornsGroup.name = 'ForestAcorns';
    acornsGroup.position.set(-2.08, 0.02, 0.08);

    const acornOffsets = [
      { pos: [0.0, 0.08, 0.0], rot: [0.22, 0.3, 0.18], s: 1.05 },
      { pos: [0.18, 0.07, 0.14], rot: [-0.25, 0.8, 0.4], s: 0.92 },
      { pos: [-0.14, 0.07, 0.18], rot: [0.38, -0.5, -0.2], s: 0.96 },
      { pos: [0.06, 0.16, -0.04], rot: [0.1, 0.1, -0.35], s: 0.86 }
    ];
    for (const ac of acornOffsets) {
      const nut = new THREE.Group();
      nut.position.set(ac.pos[0], ac.pos[1], ac.pos[2]);
      nut.rotation.set(ac.rot[0], ac.rot[1], ac.rot[2]);
      nut.scale.setScalar(ac.s);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), this._mats.goldAcorn);
      body.scale.set(0.88, 1.15, 0.88);
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
        this._mats.woodBark
      );
      cap.position.y = 0.045;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.016, 0.06, 6),
        this._mats.woodDark
      );
      stem.position.y = 0.135;
      nut.add(body, cap, stem);
      acornsGroup.add(nut);
    }
    acornsGroup.visible = false;
    setShadows(acornsGroup, true, true);
    tagTree(acornsGroup, { forestInteract: 'trail' });
    this._acornsGroup = acornsGroup;
    discovery.add(acornsGroup);

    // 3. Moos-Wald-Schatzkästchen bei den roten Pilzen (x: 3.05, z: -1.52)
    const chest = new THREE.Group();
    chest.name = 'MossForestTreasureChest';
    chest.position.set(3.05, 0, -1.52);
    chest.rotation.y = -0.62;

    // Moos-Kissen unter dem Schatzkästchen
    const mossBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.48, 0.07, 16),
      this._mats.mossLush
    );
    mossBase.position.y = 0.035;
    chest.add(mossBase);

    // Holzkästchen-Unterteil mit Messing-Bändern
    const boxW = 0.56;
    const boxH = 0.28;
    const boxD = 0.38;
    const lowerBox = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, boxD), this._mats.woodWarm);
    lowerBox.position.y = 0.06 + boxH * 0.5;
    chest.add(lowerBox);

    for (const bx of [-0.21, 0.21]) {
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, boxH + 0.015, boxD + 0.018),
        this._mats.brass
      );
      band.position.set(bx, 0.06 + boxH * 0.5, 0);
      chest.add(band);
    }

    // Kleines Herz-/Blatt-Schloss vorne
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.035), this._mats.brass);
    clasp.position.set(0, 0.31, boxD * 0.5 + 0.012);
    chest.add(clasp);

    // Funkelnder Wald-Schatz im Inneren (goldene Eicheln, Wald-Kristalle & warmes Leuchten)
    const treasureGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffe98a',
      emissive: new THREE.Color('#ffbe3b'),
      emissiveIntensity: 1.35,
      roughness: 0.25
    });
    this._treasureGlowMat = treasureGlowMat;
    const glowBed = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.08, 0.08, boxD - 0.08), treasureGlowMat);
    glowBed.position.y = 0.33;
    chest.add(glowBed);

    const gemGeo = new THREE.OctahedronGeometry(0.062, 0);
    const gemMats = [
      this._mats.goldAcorn,
      new THREE.MeshStandardMaterial({
        color: '#88f0b8',
        emissive: new THREE.Color('#34b878'),
        emissiveIntensity: 0.5,
        roughness: 0.2
      }),
      treasureGlowMat
    ];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Mesh(gemGeo, gemMats[i % gemMats.length]);
      g.position.set(-0.15 + (i % 3) * 0.15, 0.39 + (i % 2) * 0.04, -0.06 + Math.floor(i / 3) * 0.12);
      g.rotation.set(i * 0.6, i * 0.9, 0);
      chest.add(g);
    }

    // Gewölbter aufklappbarer Schatztruhen-Deckel (Pivot hinten bei z = -boxD/2!)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.34, -boxD * 0.5);
    chest.add(lidPivot);

    const lidArch = new THREE.Mesh(
      new THREE.CylinderGeometry(boxD * 0.5, boxD * 0.5, boxW, 14, 1, false, 0, Math.PI),
      this._mats.woodWarm
    );
    lidArch.rotation.z = Math.PI / 2;
    lidArch.rotation.y = Math.PI;
    lidArch.position.set(0, 0, boxD * 0.5);
    lidPivot.add(lidArch);

    // Moos-Tupfer oben auf dem Schatz-Deckel
    const lidMoss = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), this._mats.mossBright);
    lidMoss.scale.set(1.35, 0.42, 0.9);
    lidMoss.position.set(-0.08, 0.19, boxD * 0.5);
    lidPivot.add(lidMoss);

    for (const bx of [-0.21, 0.21]) {
      const lidBand = new THREE.Mesh(
        new THREE.TorusGeometry(boxD * 0.5 + 0.008, 0.022, 6, 14, Math.PI),
        this._mats.brass
      );
      lidBand.rotation.y = Math.PI / 2;
      lidBand.position.set(bx, 0, boxD * 0.5);
      lidPivot.add(lidBand);
    }

    setShadows(chest, true, true);
    tagTree(chest, { forestInteract: 'mushrooms' });
    this._treasureChest = chest;
    this._treasureLidPivot = lidPivot;
    discovery.add(chest);

    // Puls-Halo bei den Fliegenpilzen (aktiv bei Schritt 2!)
    const mushHaloMat = new THREE.MeshBasicMaterial({
      color: '#ffe57f',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mushHalo = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.6, 24), mushHaloMat);
    mushHalo.rotation.x = -Math.PI / 2;
    mushHalo.position.set(3.05, 0.04, -1.52);
    mushHalo.visible = false;
    discovery.add(mushHalo);
    this._mushroomHalo = mushHalo;

    this.root.add(discovery);
  }

  // --- Tageszeit-Atmosphäre: Sonnenstrahlen & Schmetterlinge (Tag) vs. Glühwürmchen (Abend) ---

  _buildSunbeamsAndButterflies() {
    const atmo = new THREE.Group();
    atmo.name = 'DaylightAtmosphere';

    // 3 sanfte goldene Sonnenstrahlen schräg durchs Blätterdach (rein additiv/transparent, 0 Lichter!)
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#fff4c4',
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beamSpecs = [
      { pos: [-1.8, 2.5, -0.6], rotZ: -0.36, rTop: 0.45, rBot: 1.15, h: 5.4 },
      { pos: [0.4, 2.6, 0.1], rotZ: -0.32, rTop: 0.52, rBot: 1.32, h: 5.6 },
      { pos: [2.4, 2.45, -1.1], rotZ: -0.38, rTop: 0.4, rBot: 1.05, h: 5.2 }
    ];
    for (let i = 0; i < beamSpecs.length; i++) {
      const bs = beamSpecs[i];
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(bs.rTop, bs.rBot, bs.h, 12, 1, true),
        beamMat.clone()
      );
      beam.position.set(bs.pos[0], bs.pos[1], bs.pos[2]);
      beam.rotation.z = bs.rotZ;
      beam.userData.phase = i * 1.4;
      atmo.add(beam);
      this._sunbeams.push(beam);
    }
    beamMat.dispose();

    // 4 zarte 3D-Schmetterlinge mit flatternden Flügeln
    const bfColors = ['#ffe074', '#9ed9ff', '#ffa8c4', '#d8b4ff'];
    const wingGeo = new THREE.SphereGeometry(0.085, 8, 6);
    const bodyGeo = new THREE.CapsuleGeometry(0.012, 0.07, 4, 6);
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#4d3524', roughness: 0.7 });

    for (let i = 0; i < 4; i++) {
      const bf = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.rotation.x = Math.PI / 2;
      bf.add(body);

      const wMat = new THREE.MeshStandardMaterial({
        color: bfColors[i],
        emissive: new THREE.Color(bfColors[i]),
        emissiveIntensity: 0.18,
        roughness: 0.55
      });

      const wingL = new THREE.Group();
      const wingLMesh = new THREE.Mesh(wingGeo, wMat);
      wingLMesh.scale.set(1.25, 0.14, 1.05);
      wingLMesh.position.x = -0.075;
      wingL.add(wingLMesh);

      const wingR = new THREE.Group();
      const wingRMesh = new THREE.Mesh(wingGeo, wMat);
      wingRMesh.scale.set(1.25, 0.14, 1.05);
      wingRMesh.position.x = 0.075;
      wingR.add(wingRMesh);

      bf.add(wingL, wingR);
      atmo.add(bf);

      this._butterflies.push({
        group: bf,
        wingL,
        wingR,
        centerX: (i - 1.5) * 1.45,
        centerZ: (i % 2 === 0 ? -0.45 : 0.75),
        baseY: 1.28 + (i % 3) * 0.32,
        radX: 0.85 + (i % 2) * 0.45,
        radZ: 0.65 + ((i + 1) % 2) * 0.4,
        speed: 0.52 + i * 0.11,
        phase: i * 1.65
      });
    }

    this.root.add(atmo);
  }

  _buildFireflies() {
    const ffGroup = new THREE.Group();
    ffGroup.name = 'EveningFireflies';

    const glowTex = this._trackTex(
      createGlowSpriteTexture('rgba(255, 248, 190, 0.95)', 'rgba(255, 198, 72, 0.42)')
    );
    const coreGeo = new THREE.SphereGeometry(0.036, 8, 6);

    const anchors = [
      [-2.6, 0.95, 0.3], [-2.1, 1.35, -0.6], [-1.3, 1.15, 1.2],
      [-0.6, 0.92, -0.9], [0.0, 1.18, 0.25], [0.55, 1.45, 0.85],
      [1.3, 0.85, -0.35], [1.95, 0.95, 0.75], [2.45, 1.25, 0.2],
      [2.85, 1.05, -1.35], [3.4, 1.3, -1.65], [1.8, 1.55, -1.85],
      [-0.95, 1.65, -2.0], [0.95, 1.12, 1.85], [-2.95, 1.45, -1.6],
      [3.15, 0.88, 1.35]
    ];

    for (let i = 0; i < anchors.length; i++) {
      const [ax, ay, az] = anchors[i];
      const ff = new THREE.Group();
      ff.position.set(ax, ay, az);

      const coreMat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? '#fff5b8' : '#ffd864',
        transparent: true,
        opacity: 0.95
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      ff.add(core);

      let halo = null;
      let haloMat = null;
      if (glowTex) {
        haloMat = new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffd96a',
          transparent: true,
          opacity: 0.75,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        halo = new THREE.Sprite(haloMat);
        halo.scale.set(0.36, 0.36, 1);
        ff.add(halo);
      }

      ffGroup.add(ff);
      this._fireflies.push({
        group: ff,
        coreMat,
        halo,
        haloMat,
        ax,
        ay,
        az,
        phase: i * 1.17,
        speed: 0.75 + (i % 4) * 0.18
      });
    }

    this.root.add(ffGroup);
  }

  // --- Leichtgewichtige 3D-Partikel (Blätter, Wassertröpfchen, Wald-Glitzer & Herzen) ---

  _buildParticleSystem() {
    this._particleGroup = new THREE.Group();
    this._particleGroup.name = 'ForestParticles';
    this.root.add(this._particleGroup);

    this._particleShared = {
      sparkleGeo: new THREE.OctahedronGeometry(0.065, 0),
      dropGeo: new THREE.SphereGeometry(0.048, 8, 6),
      leafGeo: new THREE.SphereGeometry(0.075, 7, 5)
    };
  }

  _spawnBurst(origin, kind = 'sparkle', count = 14) {
    if (!this._particleGroup || !this._particleShared) return;

    const paletteMap = {
      sparkle: ['#ffe066', '#fff6bd', '#a6f28a', '#ffd080'],
      heart: ['#ff7fa5', '#ffa6c1', '#ffe072'],
      leaf: ['#8cc959', '#e6a844', '#d9783c', '#b7d968'],
      splash: ['#b5f2ff', '#ffffff', '#7fd8eb']
    };
    const colors = paletteMap[kind] || paletteMap.sparkle;

    for (let i = 0; i < count; i++) {
      if (this._particles.length >= 64) break;
      const col = colors[i % colors.length];
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.94,
        depthWrite: false
      });

      const geo =
        kind === 'leaf'
          ? this._particleShared.leafGeo
          : kind === 'splash' || kind === 'heart'
            ? this._particleShared.dropGeo
            : this._particleShared.sparkleGeo;

      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const rad = 0.08 + Math.random() * 0.22;
      mesh.position.set(
        origin.x + Math.cos(angle) * rad,
        origin.y + Math.random() * 0.18,
        origin.z + Math.sin(angle) * rad
      );

      const startScale = kind === 'leaf' ? 0.85 + Math.random() * 0.45 : 0.65 + Math.random() * 0.55;
      if (kind === 'leaf') {
        mesh.scale.set(startScale * 1.25, startScale * 0.28, startScale * 0.85);
      } else {
        mesh.scale.setScalar(startScale);
      }
      this._particleGroup.add(mesh);

      const speedOut = 0.65 + Math.random() * 0.85;
      this._particles.push({
        mesh,
        mat,
        kind,
        age: 0,
        life: 0.95 + Math.random() * 0.55,
        vx: Math.cos(angle) * speedOut,
        vy: kind === 'splash' ? 1.35 + Math.random() * 0.85 : 1.05 + Math.random() * 0.9,
        vz: Math.sin(angle) * speedOut,
        gravity: kind === 'leaf' ? 0.75 : 2.15,
        startScale,
        startOpacity: mat.opacity,
        spin: (Math.random() - 0.5) * 6.5
      });
    }
  }

  // --- Echtes 3D-Begleit-Tier (PetMesh) ---

  _buildCompanionPet() {
    this.petMesh = new PetMesh(this.petData);
    if (this.petData.accessory) {
      this.petMesh.setAccessory(this.petData.accessory);
    }

    this._petAI.x = WAYPOINTS.clearingStart.x;
    this._petAI.z = WAYPOINTS.clearingStart.z;
    this._petAI.yaw = -0.6;
    this._petAI.targetKey = 'logTrail';
    this._petAI.wayQueue = [];
    this._petAI.waitTimer = 0.75;

    this.petMesh.group.position.set(this._petAI.x, 0, this._petAI.z);
    this.petMesh.group.rotation.y = this._petAI.yaw;
    tagTree(this.petMesh.group, { forestInteract: 'pet', petId: this.petMesh.petId });

    this.root.add(this.petMesh.group);
  }

  // --- Routen-Helfer: schickt das Tier sauber über die Holzbrücke statt durch den Bach! ---

  _routePetTo(destKey) {
    const dest = WAYPOINTS[destKey];
    if (!dest) return;

    const petWest = this._petAI.x < 0;
    const destWest = dest.x < 0;

    if (petWest && !destWest) {
      this._petAI.targetKey = 'bridgeWest';
      this._petAI.wayQueue = ['bridgeEast', destKey];
    } else if (!petWest && destWest) {
      this._petAI.targetKey = 'bridgeEast';
      this._petAI.wayQueue = ['bridgeWest', destKey];
    } else {
      this._petAI.targetKey = destKey;
      this._petAI.wayQueue = [];
    }
    this._petAI.waitTimer = 0;
  }

  // --- 3-Schritte-Entdecker-Loop & Überraschungen ---

  _syncStageVisuals(animatePop = true) {
    // Schritt 0: Pfoten-Spuren & Log-Halo sichtbar
    const showTrail = this.step === 0;
    for (const paw of this._pawPrints) {
      paw.visible = showTrail;
    }
    if (this._logHalo) {
      this._logHalo.visible = showTrail;
    }

    // Ab Schritt 1: Funkelnde Wald-Eicheln am Moos-Baumstamm sichtbar!
    if (this._acornsGroup) {
      this._acornsGroup.visible = this.step >= 1;
      if (animatePop && this.step === 1) {
        this._acornPopTimer = 0.5;
      }
    }

    // Schritt 1: Holz-Bogenbrücke hervorgehoben
    if (this._bridgeHalo) {
      this._bridgeHalo.visible = this.step === 1;
    }

    // Schritt 2: Fliegenpilz-Hocker hervorgehoben, Schatzkästchen lugt aus dem Moos
    if (this._mushroomHalo) {
      this._mushroomHalo.visible = this.step === 2;
    }
    if (this._treasureChest) {
      this._treasureChest.visible = this.step >= 2;
      if (animatePop && this.step >= 2) {
        this._treasurePopTimer = 0.52;
      }
    }
  }

  advanceStep() {
    if (this._disposed) return this.getState();
    if (this.step >= this.maxSteps) {
      return this.getState();
    }

    this.step += 1;
    this._syncStageVisuals(true);
    this._triggerPetHop(0.38, 0.56);

    if (this.step === 1) {
      // Schritt 0 -> 1: Waldspur schnüffeln & funkelnde Wald-Eicheln entdecken!
      this._routePetTo('logTrail');
      this._spawnBurst(new THREE.Vector3(-2.08, 0.25, 0.08), 'leaf', 10);
      this._spawnBurst(new THREE.Vector3(-2.08, 0.32, 0.08), 'sparkle', 14);
      this._emitSound('sniff', { step: 1 });

      // Überraschung 1 ('hedgehog') kurz danach auslösen!
      if (!this._hedgehogTriggered && !this._hedgehogQueued && this.mischiefState === null) {
        this._hedgehogTriggerDelay = 0.45;
      }
    } else if (this.step === 2) {
      // Schritt 1 -> 2: Freudig über die Holz-Bogenbrücke flitzen!
      this._petAI.targetKey = 'bridgeWest';
      this._petAI.wayQueue = ['bridgeEast', 'mushroomSpot'];
      this._petAI.waitTimer = 0;
      this._spawnBurst(new THREE.Vector3(0.0, 0.65, 0.25), 'sparkle', 16);
      this._spawnBurst(new THREE.Vector3(0.0, 0.22, 0.25), 'splash', 8);
      this._emitSound('bridge', { step: 2 });

      // Überraschung 2 ('frog') kurz danach vormerken!
      if (!this._frogTriggered && !this._frogQueued) {
        this._frogTriggerDelay = 0.65;
      }
    } else if (this.step >= 3) {
      // Schritt 2 -> 3: Moos-Wald-Schatzkästchen bei den roten Pilzen öffnen!
      this._routePetTo('mushroomSpot');
      this._spawnBurst(new THREE.Vector3(3.05, 0.42, -1.52), 'leaf', 10);
      this._spawnBurst(new THREE.Vector3(3.05, 0.52, -1.52), 'sparkle', 24);
      this._triggerPetHop(0.56, 0.72);
      this._emitSound('treasureDone', { step: 3 });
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

  _activateHedgehogMischief() {
    if (this._hedgehogTriggered || this.mischiefState !== null) return;
    this._hedgehogTriggered = true;
    this._hedgehogQueued = false;
    this.mischiefState = 'hedgehog';

    this._hedgehogHopTimer = 0.85;
    this._spawnBurst(new THREE.Vector3(-2.4, 0.28, 0.8), 'leaf', 14);
    this._triggerPetHop(0.36, 0.52);
    this._petAI.state = 'sniff';
    this._petAI.tailMood = 'questionMark';
    this._petAI.earMood = 'curious';
    this._petAI.pupilScale = 1.28;
    this._petAI.waitTimer = 6.0;

    this._emitSound('mischief', { kind: 'hedgehog' });
    this._emitStateChange({
      event: 'mischiefChanged',
      mischief: this.getState().mischief
    });
  }

  _activateFrogMischief() {
    if (this._frogTriggered || this.mischiefState !== null) return;
    this._frogTriggered = true;
    this._frogQueued = false;
    this.mischiefState = 'frog';

    this._frogHopTimer = 1.1;
    this._spawnBurst(new THREE.Vector3(2.1, 0.24, 0.7), 'splash', 14);
    this._triggerPetHop(0.42, 0.56);
    this._petAI.state = 'standup';
    this._petAI.tailMood = 'wagFast';
    this._petAI.earMood = 'forward';
    this._petAI.pupilScale = 1.38;
    this._petAI.waitTimer = 6.0;

    this._emitSound('mischief', { kind: 'frog' });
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

    const petPos = new THREE.Vector3(this._petAI.x, 0.58, this._petAI.z);
    this._spawnBurst(petPos, 'sparkle', 14);
    this._spawnBurst(petPos, 'heart', 8);
    this._triggerPetHop(0.58, 0.72);
    this._petAI.state = 'binky';
    this._petAI.tailMood = 'happy';
    this._petAI.earMood = 'forward';
    this._petAI.pupilScale = 1.18;
    this._petAI.waitTimer = 1.3;

    if (kind === 'hedgehog') {
      this._hedgehogHopTimer = 1.05;
      this._spawnBurst(new THREE.Vector3(-2.4, 0.35, 0.8), 'heart', 6);
      // Falls Schritt 2 schon erreicht ist und der Frosch noch offen ist, kurz danach auslösen!
      if (this.step >= 2 && !this._frogTriggered && !this._frogQueued) {
        this._frogTriggerDelay = 0.85;
      }
    } else if (kind === 'frog') {
      this._frogHopTimer = 1.25;
      this._spawnBurst(new THREE.Vector3(2.1, 0.34, 0.7), 'splash', 10);
      this._spawnBurst(new THREE.Vector3(2.1, 0.42, 0.7), 'heart', 6);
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
        if (obj.userData && obj.userData.forestInteract) {
          interactKind = obj.userData.forestInteract;
          break;
        }
        obj = obj.parent;
      }
      if (interactKind) break;
    }

    if (!interactKind) {
      return { handled: false, kind: null };
    }

    // 1. Klick auf Begleit-Tier ODER auf das zugehörige Überraschungs-Waldtier
    if (
      interactKind === 'pet' ||
      (interactKind === 'hedgehog' && this.mischiefState === 'hedgehog') ||
      (interactKind === 'frog' && this.mischiefState === 'frog')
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
      const petPos = new THREE.Vector3(this._petAI.x, 0.56, this._petAI.z);
      this._spawnBurst(petPos, 'heart', 6);
      this._triggerPetHop(0.38, 0.52);
      this._petAI.state = 'binky';
      this._emitSound('pet', { petId: this.petMesh?.petId });
      return { handled: true, kind: 'pet', state: this.getState() };
    }

    // 2. Klick auf aktive Entdecker-Station (Spur/Baumstamm, Brücke oder Fliegenpilze/Schatz)
    if (
      (interactKind === 'trail' || interactKind === 'log') && this.step === 0 ||
      interactKind === 'bridge' && this.step === 1 ||
      interactKind === 'mushrooms' && this.step === 2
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

    // Auch Klick auf eine der Haupt-Stationen, falls bereits fertig -> Jubel-Glitzer!
    if (
      (interactKind === 'trail' || interactKind === 'log' || interactKind === 'bridge' || interactKind === 'mushrooms') &&
      this.step >= this.maxSteps
    ) {
      this._spawnBurst(new THREE.Vector3(3.05, 0.55, -1.52), 'sparkle', 14);
      this._triggerPetHop(0.42, 0.56);
      this._emitSound('sparkle', { kind: 'celebrate' });
      return {
        handled: true,
        kind: 'celebrate',
        step: this.step,
        done: true,
        state: this.getState()
      };
    }

    // 3. Freundliche Klick-Reaktionen auf Igel, Frosch, Bank oder Bach außerhalb des aktuellen Schritts
    if (interactKind === 'hedgehog') {
      this._hedgehogHopTimer = 0.72;
      this._spawnBurst(new THREE.Vector3(-2.4, 0.3, 0.8), 'leaf', 8);
      this._routePetTo('hedgehogSpot');
      this._emitSound('tap', { target: 'hedgehog' });
      return { handled: true, kind: 'hedgehog', state: this.getState() };
    }

    if (interactKind === 'frog') {
      this._frogHopTimer = 0.88;
      this._spawnBurst(new THREE.Vector3(2.1, 0.28, 0.7), 'splash', 10);
      this._routePetTo('frogSpot');
      this._emitSound('tap', { target: 'frog' });
      return { handled: true, kind: 'frog', state: this.getState() };
    }

    if (interactKind === 'bridge' || interactKind === 'trail' || interactKind === 'log' || interactKind === 'mushrooms' || interactKind === 'bench') {
      const targetMap = {
        bridge: this._petAI.x < 0 ? 'bridgeEast' : 'bridgeWest',
        trail: 'logTrail',
        log: 'logTrail',
        mushrooms: 'mushroomSpot',
        bench: 'benchSpot'
      };
      this._routePetTo(targetMap[interactKind]);
      this._emitSound('tap', { target: interactKind });
      return { handled: true, kind: interactKind, state: this.getState() };
    }

    if (interactKind === 'creek') {
      this._spawnBurst(new THREE.Vector3(0.45, 0.14, 0.95), 'splash', 8);
      this._emitSound('tap', { target: 'creek' });
      return { handled: true, kind: 'creek', state: this.getState() };
    }

    return { handled: false, kind: null };
  }

  // --- Frame-Update (60 FPS flüssig & sauber gekappt) ---

  update(dt = 0.016, time = 0) {
    if (this._disposed || !this.root) return;

    const safeDt = Number.isFinite(dt) ? clamp(dt, 0.001, 0.08) : 0.016;
    const safeTime = Number.isFinite(time) ? time : this._elapsed;
    this._elapsed += safeDt;

    this._updateCreekAndEnvironment(safeDt, safeTime);
    this._updateCritters(safeDt, safeTime);
    this._updateDiscoveryProps(safeDt, safeTime);
    this._updateMischiefScheduling(safeDt);
    this._updateCompanionPet(safeDt, safeTime);
    this._updateParticles(safeDt);
  }

  _updateCreekAndEnvironment(dt, time) {
    // 1. Fließender Bach-Schimmer
    if (this._creekWaterTex) {
      this._creekWaterTex.offset.y = (this._creekWaterTex.offset.y - dt * 0.24) % 1;
    }
    if (this._creekWaterMat) {
      const baseEm = this.isEvening ? 0.38 : 0.15;
      this._creekWaterMat.emissiveIntensity = baseEm + Math.sin(time * 2.6) * 0.06;
    }
    for (const glint of this._waterGlints) {
      const ph = glint.userData.phase || 0;
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.2 + ph);
      glint.material.opacity = (this.isEvening ? 0.22 : 0.18) + pulse * 0.48;
      const s = 0.85 + pulse * 0.4;
      glint.scale.set(1.5 * s, 1, 0.55 * s);
    }

    // 2. Sanftes Wiegen der Bäume & Farne im Waldwinde
    for (const tree of this._trees) {
      const ph = tree.userData.phase || 0;
      tree.rotation.z = Math.sin(time * 1.15 + ph) * 0.018;
      tree.rotation.x = Math.cos(time * 0.9 + ph) * 0.012;
    }
    for (const fern of this._ferns) {
      const ph = fern.userData.phase || 0;
      fern.rotation.z = Math.sin(time * 1.9 + ph) * 0.035;
    }

    // 3. Brücken-Laternchen pulsieren abends wohlig warm
    for (let i = 0; i < this._lanternMats.length; i++) {
      const mat = this._lanternMats[i];
      const base = this.isEvening ? 1.48 : 0.32;
      mat.emissiveIntensity = base + Math.sin(time * 3.1 + i * 1.3) * (this.isEvening ? 0.24 : 0.06);
    }

    // 4. Tag: Sonnenstrahlen & flatternde Schmetterlinge
    for (const beam of this._sunbeams) {
      const ph = beam.userData.phase || 0;
      beam.material.opacity = 0.08 + (0.5 + 0.5 * Math.sin(time * 1.1 + ph)) * 0.055;
    }
    for (const bf of this._butterflies) {
      const t = time * bf.speed + bf.phase;
      const x = bf.centerX + Math.sin(t) * bf.radX;
      const z = bf.centerZ + Math.sin(t * 2.0) * 0.5 * bf.radZ;
      const y = bf.baseY + Math.sin(t * 2.8) * 0.18;
      const dx = Math.cos(t) * bf.radX * bf.speed;
      const dz = Math.cos(t * 2.0) * bf.radZ * bf.speed;

      bf.group.position.set(x, y, z);
      bf.group.rotation.y = Math.atan2(dx, dz);
      const flap = Math.sin(time * 16 + bf.phase) * 0.72;
      bf.wingL.rotation.z = flap;
      bf.wingR.rotation.z = -flap;
    }

    // 5. Abend: Sanft tanzende goldene 3D-Glühwürmchen
    for (const ff of this._fireflies) {
      const t = time * ff.speed + ff.phase;
      ff.group.position.set(
        ff.ax + Math.sin(t * 1.1) * 0.34,
        ff.ay + Math.sin(t * 1.7 + 0.5) * 0.22,
        ff.az + Math.cos(t * 0.9) * 0.32
      );
      const glow = 0.45 + 0.55 * Math.sin(time * 3.4 + ff.phase * 2.1);
      ff.coreMat.opacity = 0.55 + glow * 0.45;
      if (ff.halo && ff.haloMat) {
        ff.haloMat.opacity = 0.3 + glow * 0.62;
        const hs = 0.26 + glow * 0.2;
        ff.halo.scale.set(hs, hs, 1);
      }
    }
  }

  _updateCritters(dt, time) {
    // 1. 🦔 Holz-Igel
    if (this._hedgehog) {
      const { bodyPivot, headPivot } = this._hedgehog;
      let hopY = 0;
      let wiggle = 0;
      if (this._hedgehogHopTimer > 0) {
        this._hedgehogHopTimer = Math.max(0, this._hedgehogHopTimer - dt);
        const wave = Math.sin(this._hedgehogHopTimer * Math.PI * 3.5);
        hopY = Math.abs(wave) * 0.16;
        wiggle = Math.sin(time * 18) * 0.14;
      } else if (this.mischiefState === 'hedgehog') {
        hopY = Math.abs(Math.sin(time * 4.2)) * 0.05;
        wiggle = Math.sin(time * 7.5) * 0.08;
      }
      bodyPivot.position.y = hopY;
      bodyPivot.rotation.z = wiggle;
      headPivot.rotation.x = Math.sin(time * 4.5) * 0.09;
      headPivot.rotation.y = Math.sin(time * 2.2) * 0.16;
    }

    // 2. 🐸 Holz-Frosch auf Seerosenblatt
    if (this._frog) {
      const { padPivot, bodyPivot, throat } = this._frog;
      // Sanftes Schaukeln des Seerosenblatts auf dem Bach
      padPivot.position.y = 0.044 + Math.sin(time * 2.2) * 0.008;
      padPivot.rotation.z = Math.sin(time * 1.6) * 0.03;

      // Gelegentlicher fröhlicher Frosch-Hüpfer
      this._frogAutoHopTimer -= dt;
      if (this._frogAutoHopTimer <= 0 && this._frogHopTimer <= 0) {
        this._frogAutoHopTimer = this.mischiefState === 'frog' ? 1.15 : 3.2;
        this._frogHopTimer = 0.56;
      }

      let hopY = 0;
      let stretch = 1;
      if (this._frogHopTimer > 0) {
        this._frogHopTimer = Math.max(0, this._frogHopTimer - dt);
        const u = Math.sin((this._frogHopTimer / 0.56) * Math.PI);
        hopY = Math.abs(u) * (this.mischiefState === 'frog' ? 0.34 : 0.22);
        stretch = 1 + Math.abs(u) * 0.18;
      }
      bodyPivot.position.y = 0.042 + hopY;
      bodyPivot.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));

      // Sanftes Frosch-Kehl-Quaken
      const puff = 1 + Math.sin(time * 4.8) * 0.16;
      throat.scale.set(puff, puff, puff);
    }
  }

  _updateDiscoveryProps(dt, time) {
    // 1. Leuchtende Pfoten-Spuren pulsieren wellenförmig (Schritt 0)
    if (this.step === 0) {
      for (const paw of this._pawPrints) {
        const ph = paw.userData.phase || 0;
        const pulse = 0.5 + 0.5 * Math.sin(time * 4.0 - ph);
        if (paw.userData.mat) {
          paw.userData.mat.opacity = 0.35 + pulse * 0.55;
        }
        const s = 0.92 + pulse * 0.16;
        paw.scale.setScalar(s);
      }
    }

    // 2. Puls-Halos der aktiven Entdecker-Station
    const halos = [this._logHalo, this._bridgeHalo, this._mushroomHalo];
    for (const halo of halos) {
      if (halo && halo.visible) {
        const pulse = 1 + Math.sin(time * 3.5) * 0.07;
        halo.scale.setScalar(pulse);
        halo.material.opacity = 0.38 + (0.5 + 0.5 * Math.sin(time * 3.5)) * 0.34;
      }
    }

    // 3. Pop-In der Wald-Eicheln (Schritt 1+)
    if (this._acornsGroup && this._acornsGroup.visible) {
      if (this._acornPopTimer > 0) {
        this._acornPopTimer = Math.max(0, this._acornPopTimer - dt);
        const u = 1 - this._acornPopTimer / 0.5;
        const b = 1 + Math.sin(u * Math.PI) * 0.28;
        this._acornsGroup.scale.setScalar(b);
      } else {
        this._acornsGroup.scale.setScalar(1);
      }
    }

    // 4. Moos-Wald-Schatzkästchen: Pop-In & sanftes Aufklappen ab Schritt 3!
    if (this._treasureChest && this._treasureChest.visible) {
      if (this._treasurePopTimer > 0) {
        this._treasurePopTimer = Math.max(0, this._treasurePopTimer - dt);
        const u = 1 - this._treasurePopTimer / 0.52;
        const b = 1 + Math.sin(u * Math.PI) * 0.22;
        this._treasureChest.scale.set(b, 1 / Math.sqrt(b), b);
      } else {
        this._treasureChest.scale.setScalar(1);
      }

      const targetLid = this.step >= 3 ? -1.42 : 0;
      this._treasureLidAngle = lerp(this._treasureLidAngle, targetLid, 1 - Math.exp(-6.5 * dt));
      if (this._treasureLidPivot) {
        this._treasureLidPivot.rotation.x = this._treasureLidAngle;
      }
      if (this._treasureGlowMat) {
        this._treasureGlowMat.emissiveIntensity =
          (this.step >= 3 ? 1.5 : 0.4) + Math.sin(time * 3.6) * 0.25;
      }
    }

    // 5. Schritt 3 (Fertig!): Kontinuierlich goldene Wald-Glitzer-Partikel vom offenen Schatz!
    if (this.step >= this.maxSteps) {
      this._doneSparkleTimer -= dt;
      if (this._doneSparkleTimer <= 0) {
        this._doneSparkleTimer = 0.62;
        this._spawnBurst(new THREE.Vector3(3.05, 0.54, -1.52), 'sparkle', 3);
      }
    }
  }

  _updateMischiefScheduling(dt) {
    // Überraschung 1 ('hedgehog'): kurz nach Schritt 1 ODER nach 5.4s Erkundung
    if (!this._hedgehogTriggered && !this._hedgehogQueued && this.mischiefState === null) {
      if (this._hedgehogTriggerDelay >= 0) {
        this._hedgehogTriggerDelay -= dt;
        if (this._hedgehogTriggerDelay <= 0) {
          this._hedgehogTriggerDelay = -1;
          this._hedgehogQueued = true;
          this._routePetTo('hedgehogSpot');
        }
      } else if (this._elapsed >= this._hedgehogFallbackTime) {
        this._hedgehogQueued = true;
        this._routePetTo('hedgehogSpot');
      }
    }

    // Überraschung 2 ('frog'): kurz nach Schritt 2 (wenn keine andere Überraschung aktiv ist)
    if (!this._frogTriggered && !this._frogQueued && this.mischiefState === null && this._frogTriggerDelay >= 0) {
      this._frogTriggerDelay -= dt;
      if (this._frogTriggerDelay <= 0) {
        this._frogTriggerDelay = -1;
        this._frogQueued = true;
        this._routePetTo('frogSpot');
      }
    }
  }

  _updateCompanionPet(dt, time) {
    if (!this.petMesh) return;
    const ai = this._petAI;
    const wp = WAYPOINTS[ai.targetKey] || WAYPOINTS.clearingStart;

    const dx = wp.x - ai.x;
    const dz = wp.z - ai.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.16) {
      const moveSpeed = this._hedgehogQueued || this._frogQueued || ai.wayQueue.length > 0 ? 1.92 : 1.38;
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
    } else if (ai.wayQueue.length > 0) {
      // Nächsten Zwischen-Wegpunkt (z. B. über die Holz-Bogenbrücke!) ansteuern
      ai.targetKey = ai.wayQueue.shift();
      ai.speed = 1.2;
    } else {
      ai.speed = 0;
      const [lookX, lookY, lookZ] = wp.lookAt;
      const desiredYaw = Math.atan2(lookX - ai.x, lookZ - ai.z);
      ai.yaw = lerpAngle(ai.yaw, desiredYaw, 1 - Math.exp(-6.5 * dt));
      ai.lookTarget.set(lookX, lookY, lookZ);

      // Ankunft beim Igel oder Frosch -> Überraschung auslösen!
      if (this._hedgehogQueued && ai.targetKey === 'hedgehogSpot') {
        this._activateHedgehogMischief();
      } else if (this._frogQueued && ai.targetKey === 'frogSpot') {
        this._activateFrogMischief();
      } else if (this.mischiefState === 'hedgehog') {
        ai.state = Math.sin(time * 2.4) > 0.25 ? 'sniff' : 'sit';
        ai.tailMood = 'questionMark';
        ai.earMood = 'curious';
        ai.pupilScale = 1.28;
      } else if (this.mischiefState === 'frog') {
        ai.state = Math.sin(time * 2.2) > 0.0 ? 'standup' : 'binky';
        ai.tailMood = 'wagFast';
        ai.earMood = 'forward';
        ai.pupilScale = 1.38;
      } else {
        if (ai.jumpTimer <= 0) {
          ai.state = ai.targetKey === 'logTrail' || ai.targetKey === 'mushroomSpot' ? 'sniff' : 'idle';
          ai.pupilScale = 1.06;
        }
        ai.waitTimer -= dt;
        if (ai.waitTimer <= 0) {
          const roamKeys = ['logTrail', 'benchSpot', 'bridgeWest', 'bridgeEast', 'mushroomSpot', 'frogSpot'];
          const idx = roamKeys.indexOf(ai.targetKey);
          const nextKey = roamKeys[(idx + 1) % roamKeys.length];
          this._routePetTo(nextKey);
          ai.waitTimer = 2.6 + (idx % 3) * 0.7;
        }
      }
    }

    // Brückenhöhe + Sprung-Parabel sauber kombinieren
    const groundY = this._getBridgeY(ai.x, ai.z);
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

      if (p.kind !== 'leaf') {
        p.mesh.scale.setScalar(p.startScale * (1 - u * 0.42));
      }
      p.mat.opacity = p.startOpacity * (1 - u);
    }
  }

  // --- Saubere Freigabe aller 3D-Ressourcen (idempotent, 0 GPU-Leaks!) ---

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
      this._particleShared.leafGeo?.dispose();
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

    this._creekWaterTex = null;
    this._creekWaterMat = null;
    this._waterGlints = [];
    this._trees = [];
    this._ferns = [];
    this._sunbeams = [];
    this._butterflies = [];
    this._fireflies = [];
    this._lanternMats = [];
    this._hedgehog = null;
    this._frog = null;
    this._pawPrints = [];
    this._acornsGroup = null;
    this._bridgeHalo = null;
    this._logHalo = null;
    this._mushroomHalo = null;
    this._treasureChest = null;
    this._treasureLidPivot = null;
    this._treasureGlowMat = null;
    this._particleGroup = null;
  }
}
