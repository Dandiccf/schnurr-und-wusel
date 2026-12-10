import * as THREE from '../../vendor/three.module.min.js';
import { ROOMS, SHOP_ITEMS, SMART_MACHINES } from '../data/catalog.js?v=27';
import {
  createFeltTexture,
  createWoodFloorTexture,
  createKitchenTileTexture,
  createRugTexture,
  createWallpaperTexture,
  createGrassTexture,
  createCardboardTexture,
  createFeltBumpMap
} from './textures.js';

const ITEM_MAP = new Map(SHOP_ITEMS.map((item) => [item.id, item]));
const MACHINE_MAP = new Map(SMART_MACHINES.map((item) => [item.id, item]));

function tagTree(object, data) {
  object.userData = { ...object.userData, ...data };
  object.traverse((child) => {
    child.userData = { ...child.userData, ...data };
  });
}

function setShadows(object, cast = true, receive = true) {
  object.traverse((child) => {
    if (child.isMesh) {
      if (child.material && child.material.transparent && child.material.opacity === 0) {
        child.castShadow = false;
        child.receiveShadow = false;
        return;
      }
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function disposeObject3D(root, skipSharedMaterials = new Set()) {
  root.traverse((child) => {
    if (child.isMesh) {
      if (child.geometry) child.geometry.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (mat && !skipSharedMaterials.has(mat)) {
          mat.dispose();
        }
      }
    }
  });
}

function createCanvasSignTexture(title, subtitle) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Warmes Holzschild
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#d8a56d');
  grad.addColorStop(1, '#b67f48');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Holzmaserung
  ctx.strokeStyle = 'rgba(92, 52, 22, 0.14)';
  ctx.lineWidth = 3;
  for (let y = 18; y < 256; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(256, y + Math.sin(y) * 5, 512, y);
    ctx.stroke();
  }

  // Dekorativer Creme-Rahmen
  ctx.strokeStyle = '#fff3dc';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(18, 18, 476, 220, 22);
  ctx.stroke();

  // Titel
  ctx.fillStyle = '#4a2b14';
  ctx.font = 'bold 50px "Trebuchet MS", "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 102);

  // Untertitel
  ctx.fillStyle = '#6f4120';
  ctx.font = 'bold 30px "Trebuchet MS", "Nunito", sans-serif';
  ctx.fillText(subtitle, 256, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBotanicalPaintingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f6ecd9';
  ctx.fillRect(0, 0, 256, 256);

  // Zarte Stängel
  ctx.strokeStyle = '#6b8c6b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 222);
  ctx.quadraticCurveTo(118, 150, 96, 86);
  ctx.moveTo(128, 222);
  ctx.quadraticCurveTo(142, 160, 162, 102);
  ctx.stroke();

  // Blätter
  ctx.fillStyle = '#7ea17c';
  const leaves = [
    [104, 162, -0.6],
    [146, 174, 0.55],
    [108, 128, -0.45],
    [152, 138, 0.5]
  ];
  for (const [lx, ly, rot] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Blaue Blüten (Hommage ans Puppenhaus-Mockup!)
  const drawFlower = (fx, fy, r) => {
    ctx.fillStyle = '#5c7fa8';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f0c55b';
    ctx.beginPath();
    ctx.arc(fx, fy, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
  };
  drawFlower(94, 76, 15);
  drawFlower(162, 92, 13);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLitterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#efe5d1';
  ctx.fillRect(0, 0, 256, 256);

  // Feinkörniges helles Katzenstreu (deterministisches Muster ohne Zufallsflackern)
  const palette = ['#e4d6bd', '#f8f2e4', '#d9cab0', '#cbbba0', '#f2e8d4', '#dfd2bc'];
  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2400; i++) {
    const gx = rand() * 256;
    const gy = rand() * 256;
    const gr = 0.8 + rand() * 1.9;
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Zarte blaue/weiße Mineral-Körnchen wie echtes feines Streu
  ctx.fillStyle = 'rgba(155, 194, 206, 0.35)';
  for (let i = 0; i < 120; i++) {
    ctx.beginPath();
    ctx.arc(rand() * 256, rand() * 256, 1.1 + rand() * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createDigSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#e5c191');
  grad.addColorStop(1, '#cfa26d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#fff5e0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 108, 14);
  ctx.stroke();

  // Kleines Pfötchen- & Keimling-Symbol + freundliche Beschriftung
  ctx.fillStyle = '#5c391e';
  ctx.font = 'bold 30px "Trebuchet MS", "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Buddel-Beet', 128, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSkyGlowTexture(innerRgba, midRgba) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const c = 64;
  const g = ctx.createRadialGradient(c, c, 2, c, c, 62);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.38, midRgba);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDropBeamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.18)');
  g.addColorStop(0.78, 'rgba(255,255,255,0.62)');
  g.addColorStop(1.0, 'rgba(255,255,255,0.95)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const c = 32;
  ctx.clearRect(0, 0, 64, 64);

  // Sanfter Sternen-Halo
  const g = ctx.createRadialGradient(c, c, 1, c, c, 30);
  g.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.28, 'rgba(255, 246, 215, 0.72)');
  g.addColorStop(0.65, 'rgba(210, 228, 255, 0.16)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  // Zartes 4-zackiges Funkel-Kreuz
  ctx.fillStyle = 'rgba(255, 253, 242, 0.95)';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 25 : 5;
    const a = (i * Math.PI) / 4;
    const x = c + Math.cos(a) * r;
    const y = c + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarryWallpaperTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Warme pastellige Traum-Tapete (zartes Abend-Flieder-Creme)
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#eae0f0');
  grad.addColorStop(0.55, '#f2e6eb');
  grad.addColorStop(1, '#f5ebd9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Zarte vertikale Tapetenstreifen
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = 'rgba(255, 252, 246, 0.24)';
    ctx.fillRect(x, 0, 14, 256);
  }

  // Deterministische goldene Sternchen, Pünktchen & kleine Mondsicheln
  let seed = 9317;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 48; i++) {
    const sx = 12 + rand() * 232;
    const sy = 12 + rand() * 232;
    const r = 2.0 + rand() * 4.2;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(235, 194, 96, 0.56)' : 'rgba(255, 248, 224, 0.72)';
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const rr = k % 2 === 0 ? r : r * 0.35;
      const a = (k * Math.PI) / 4;
      const px = sx + Math.cos(a) * rr;
      const py = sy + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    const mx = 26 + rand() * 204;
    const my = 26 + rand() * 204;
    ctx.fillStyle = 'rgba(232, 188, 92, 0.42)';
    ctx.beginPath();
    ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#efe5ec';
    ctx.beginPath();
    ctx.arc(mx + 3.2, my - 1.5, 5.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.8, 1.5);
  tex.needsUpdate = true;
  return tex;
}

function createMysteryVeilTexture(tintHex = '#f6e4c4', glowHex = '#fff7e6') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Weicher, märchenhaft-warmer Creme-Schleier (dichter in der Mitte, sanft verlaufend am Rand)
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0.0, 'rgba(246, 228, 196, 0.72)');
  bg.addColorStop(0.45, 'rgba(255, 245, 224, 0.84)');
  bg.addColorStop(1.0, 'rgba(235, 206, 162, 0.76)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Sanfter goldener Geheimnis-Schimmer in der Mitte
  const rad = ctx.createRadialGradient(128, 122, 16, 128, 128, 134);
  rad.addColorStop(0.0, 'rgba(255, 249, 232, 0.42)');
  rad.addColorStop(0.6, 'rgba(246, 224, 184, 0.16)');
  rad.addColorStop(1.0, 'rgba(218, 182, 134, 0.28)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 256, 256);

  // Deterministische zarte Filz-/Nebel-Wölkchen & goldene Pünktchen
  let seed = 7129;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 28; i++) {
    const cx = rand() * 256;
    const cy = rand() * 256;
    const r = 18 + rand() * 34;
    const puff = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    puff.addColorStop(0, i % 2 === 0 ? 'rgba(255, 250, 238, 0.24)' : 'rgba(244, 219, 178, 0.18)');
    puff.addColorStop(1, 'rgba(255, 250, 238, 0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = glowHex;
  for (let i = 0; i < 36; i++) {
    const sx = 14 + rand() * 228;
    const sy = 14 + rand() * 228;
    const sr = 1.2 + rand() * 2.2;
    ctx.globalAlpha = 0.28 + rand() * 0.45;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Zarter Rahmen-Hauch in warmem Tint-Ton
  ctx.strokeStyle = tintHex;
  ctx.lineWidth = 6;
  ctx.globalAlpha = 0.32;
  ctx.strokeRect(4, 4, 248, 248);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRoundedRectShape(width, depth, radius) {
  const w = width / 2;
  const d = depth / 2;
  const r = Math.min(radius, w * 0.9, d * 0.9);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -d);
  shape.lineTo(w - r, -d);
  shape.quadraticCurveTo(w, -d, w, -d + r);
  shape.lineTo(w, d - r);
  shape.quadraticCurveTo(w, d, w - r, d);
  shape.lineTo(-w + r, d);
  shape.quadraticCurveTo(-w, d, -w, d - r);
  shape.lineTo(-w, -d + r);
  shape.quadraticCurveTo(-w, -d, -w + r, -d);
  return shape;
}

let _cachedNeutralWoodFloor = null;
let _cachedNeutralTileFloor = null;

function createNeutralWoodFloorTexture() {
  if (_cachedNeutralWoodFloor) return _cachedNeutralWoodFloor;
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const plankCount = 8;
  const plankH = size / plankCount;
  const shades = [248, 240, 252, 236, 245];

  ctx.fillStyle = 'rgb(218, 218, 218)';
  ctx.fillRect(0, 0, size, size);

  let seed = 8137;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < plankCount; row++) {
    const y0 = row * plankH;
    const splitX = ((row * 97 + 44) % (size - 64)) + 32;
    const segs = [
      { x: 0, w: splitX, v: shades[(row * 2) % shades.length] },
      { x: splitX, w: size - splitX, v: shades[(row * 2 + 1) % shades.length] }
    ];
    for (const seg of segs) {
      const grad = ctx.createLinearGradient(seg.x, y0, seg.x, y0 + plankH);
      grad.addColorStop(0, `rgb(${Math.min(255, seg.v + 5)}, ${Math.min(255, seg.v + 5)}, ${Math.min(255, seg.v + 5)})`);
      grad.addColorStop(1, `rgb(${Math.max(200, seg.v - 8)}, ${Math.max(200, seg.v - 8)}, ${Math.max(200, seg.v - 8)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(seg.x, y0, seg.w, plankH);

      // Feine Holzmaserung in sanftem Grauton (tönt später mit beliebiger floorHex sauber!)
      ctx.strokeStyle = 'rgba(150, 145, 140, 0.14)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        const gy = y0 + (g + 0.5) * (plankH / 6);
        const amp = 0.8 + rand() * 1.4;
        const phase = rand() * Math.PI * 2;
        ctx.beginPath();
        for (let x = seg.x; x <= seg.x + seg.w; x += 8) {
          const y = gy + Math.sin(x * 0.035 + phase) * amp;
          if (x === seg.x) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(135, 130, 125, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(seg.x + 0.5, y0 + 0.5, seg.w - 1, plankH - 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 2.4);
  tex.needsUpdate = true;
  _cachedNeutralWoodFloor = tex;
  return tex;
}

function createNeutralTileFloorTexture() {
  if (_cachedNeutralTileFloor) return _cachedNeutralTileFloor;
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgb(214, 214, 214)';
  ctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const checker = (tx + ty) % 2 === 0;
      const base = checker ? 250 : 234;
      ctx.fillStyle = `rgb(${base}, ${base}, ${base})`;
      ctx.fillRect(tx * step + 2, ty * step + 2, step - 4, step - 4);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(tx * step + 3, ty * step + 3, step - 6, step - 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  tex.needsUpdate = true;
  _cachedNeutralTileFloor = tex;
  return tex;
}

function parseRoomStyleColor(hexInput) {
  if (hexInput === null || hexInput === undefined) return null;
  if (hexInput instanceof THREE.Color) return hexInput.clone();
  if (typeof hexInput === 'number' && Number.isFinite(hexInput)) {
    return new THREE.Color().setHex(hexInput);
  }
  if (typeof hexInput === 'string' && hexInput.trim()) {
    try {
      return new THREE.Color(hexInput.trim());
    } catch {
      return null;
    }
  }
  return null;
}

export class HouseBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'SchnurrUndWuselWorld';
    this.scene.add(this.root);

    this.feltBump = createFeltBumpMap();
    this.sharedMaterials = this._createSharedMaterials();

    // Status & animierte Referenzen
    this.currentSeason = 'spring';
    this.tvOn = true;
    this.kitchenUnlocked = true;
    this.gardenUnlocked = true;
    this.loftUnlocked = false;
    this.bedroomUnlocked = false;
    this.atelierUnlocked = false;
    this.gardenUpgraded = false;
    this.foodLevel = 1;
    this.waterLevel = 1;
    this.litterDirt = 0;

    // 3D-Raum-Freischaltung (Küche & Sonnengarten: geschlossene Türen, Vorhängeschlösser, Schilder & Schleier)
    this.kitchenLockedGroup = null;
    this.kitchenPadlockPivots = [];
    this.kitchenVeilMats = [];
    this.kitchenVeilSparkles = [];
    this._kitchenUnlockFlash = 0;

    this.gardenOpenDoorsGroup = null;
    this.gardenOpenDoorLeaves = [];
    this.gardenLockedGroup = null;
    this.gardenPadlockPivots = [];
    this.gardenLockSparkles = [];
    this._gardenUnlockFlash = 0;

    // Saisonale 3D-Referenzen (Garten, Apfelbaum, Teich, Hügel & Saison-Props)
    this.gardenGrassMat = this.sharedMaterials.grass;
    this.treeLeafMats = [];
    this.appleMeshes = [];
    this.appleBlossomGroup = null;
    this.pondWaterMat = null;
    this.pondLotusGroup = null;
    this.gardenBorderBlooms = [];
    this.outdoorFoliageMats = {};
    this.backdropSeasonMats = {
      farGround: null,
      backMeadow: null,
      hillNear: [],
      hillMid: [],
      hillFar: [],
      mountainBody: [],
      mountainSnow: [],
      cypressA: null,
      cypressB: null,
      blossom: null,
      sage: null,
      bushA: null,
      bushB: null
    };
    this.seasonPropGroups = {
      spring: null,
      summer: null,
      autumn: null,
      winter: null
    };
    this._seasonBounceTargets = {
      spring: null,
      summer: null,
      autumn: null,
      winter: null
    };
    this._seasonBounceTimer = 0;
    this._seasonBounceDuration = 0.62;

    this.furnitureMap = new Map(); // uid -> { group, itemId, animData }
    this.furnitureGroup = new THREE.Group();
    this.furnitureGroup.name = 'DynamicFurniture';
    this.root.add(this.furnitureGroup);

    // Interaktive Unfug-Props: 2 kippbare 3D-Wassergläser + dynamische Rasenlöcher, Futterkrümel & Schlammspuren
    this.glassProps = {};
    this.mischiefHoleGroup = new THREE.Group();
    this.mischiefHoleGroup.name = 'MischiefHoles';
    this.root.add(this.mischiefHoleGroup);
    this.mischiefHoleMap = new Map(); // propId -> { group, propId }
    this.mischiefKibbleGroup = new THREE.Group();
    this.mischiefKibbleGroup.name = 'MischiefKibbleMesses';
    this.root.add(this.mischiefKibbleGroup);
    this.mischiefKibbleMap = new Map(); // propId -> { group, propId }
    this.mischiefMudGroup = new THREE.Group();
    this.mischiefMudGroup.name = 'MischiefMudPrints';
    this.root.add(this.mischiefMudGroup);
    this.mischiefMudMap = new Map(); // propId -> { group, propId }

    // Herumtragbare 3D-Gegenstände (Wollknäuel, Plüschmaus, Quietsch-Knochen, Kuschelsocke)
    this.carryItemGroup = new THREE.Group();
    this.carryItemGroup.name = 'CarryItems';
    this.root.add(this.carryItemGroup);
    this.carryItemMap = new Map(); // id -> { group, kind, color }

    // 6 animierte 3D-Smart-Helfer-Maschinen (St. 1..3 + fahrender Saugroboter „Brummi“)
    this.machinesGroup = new THREE.Group();
    this.machinesGroup.name = 'SmartMachines';
    this.root.add(this.machinesGroup);
    this._machineNodes = new Map();
    this._roboVacNode = null;
    this._autoFeederFoodFill = null;
    this._autoFeederWaterFill = null;
    this._machinePulseTimers = new Map();
    this._machineAnimLastTime = -1;
    this._hasUpdated = false;

    this.floorMeshes = [];
    this.wallMeshes = [];
    this.climbableSurfaceMeshes = [];
    this.petDropStaticMeshes = [];
    this.hoverTargets = [];

    // Zimmer-Stil-Referenzen pro Innenraum (eigene Material-Instanzen pro Raum, kein Ausbluten!)
    this.roomStyleTargets = {
      living: { walls: [], accents: [], floors: [] },
      kitchen: { walls: [], accents: [], floors: [] },
      loft: { walls: [], accents: [], floors: [] },
      bedroom: { walls: [], accents: [], floors: [] },
      atelier: { walls: [], accents: [], floors: [] }
    };
    this.roomStyles = {};

    // Schaltbare Obergeschoss-Lichter (loft, bedroom, atelier)
    this.roomLights = { loft: true, bedroom: true, atelier: true };
    this._roomLightBlend = { loft: 1, bedroom: 1, atelier: 1 };
    this.loftLightSwitchGroup = null;
    this.loftLampShadeMat = null;
    this.loftLampBulbMat = null;
    this.loftLampHaloMat = null;
    this.bedroomNightstandGroup = null;
    this.bedroomStarLampGroup = null;
    this.bedroomStarLampMat = null;
    this.bedroomStarHaloMat = null;
    this.atelierLightSwitchGroup = null;
    this.atelierLanternGlassMat = null;
    this.atelierLanternBulbMat = null;
    this.atelierLanternHaloMat = null;

    // 3D-Geheimnis-Paket vor der Tür (neben Briefkasten, initial unsichtbar)
    this.mysteryParcelVisible = false;
    this.mysteryParcelGroup = null;
    this.mysteryParcelBoxPivot = null;
    this.mysteryParcelHaloRing = null;
    this.mysteryParcelHaloRingMat = null;
    this.mysteryParcelHaloSprite = null;
    this.mysteryParcelHaloMat = null;
    this._mysteryParcelHaloTex = null;
    this.mysteryParcelSparkles = [];

    // 3D-Dropzone für hochgehobene Tiere
    this.petDropZoneGroup = null;
    this._petDropValid = true;
    this.petDropRingMat = null;
    this.petDropFlatRingMat = null;
    this.petDropDotMat = null;
    this.petDropBeamMat = null;
    this.petDropBeamTex = null;
    this.petDropDotMesh = null;
    this.petDropBeamMesh = null;

    // Gewitter-Blitz-State
    this.lightningLight = null;
    this.skyFlashMat = null;
    this.skyFlashDome = null;
    this._lightningTimer = 0;
    this._lightningDuration = 0.24;
    this._lightningIntensity = 0;
    this.tvFish = [];
    this.tvBubbles = [];
    this.fairyBulbs = [];
    this.gardenLanterns = [];
    this.pondRipples = [];
    this.pondGlints = [];
    this.sunbeams = [];
    this.windowBackdrops = [];
    this.litterClumps = [];

    // Dachboden-Interaktive Referenzen (Kuschel-Tipi, Feder-Spielbogen, Spieluhr)
    this.loftTentGroup = null;
    this.loftMobileGroup = null;
    this.loftMobilePendulum = null;
    this._loftMobileSwingVel = 0;
    this._loftMobileSwingAngle = 0;
    this.loftMusicBoxGroup = null;
    this.loftMusicBoxCrank = null;
    this.loftMusicBoxDisc = null;
    this.loftMusicBoxGlowRing = null;
    this.loftMusicBoxGlowMat = null;
    this._musicBoxActive = false;

    // 2. Obergeschoss (y = 8.35): Traum-Schlafzimmer & Seifenblasen-Atelier
    this.classicLoftRoofGroup = null;
    this.loftUpperHintSign = null;
    this.upperFloorGroup = null;
    this.bedroomUnlockedGroup = null;
    this.bedroomLockedGroup = null;
    this.atelierUnlockedGroup = null;
    this.atelierLockedGroup = null;
    this.atelierGlassRoofGroup = null;
    this.atelierClosedRoofGroup = null;
    this.bedroomUnlockSign = null;
    this.atelierUnlockSign = null;
    this.bedroomMoonGlowMat = null;
    this.bedroomMoonHaloMat = null;
    this.secretClosetGroup = null;
    this.secretClosetDoorL = null;
    this.secretClosetDoorR = null;
    this._closetPulseTimer = 0;
    this.bubbleMachineGroup = null;
    this.bubbleMachineRing = null;
    this.bubbleMachineJewelMat = null;
    this.bubbleMachineLiquidMat = null;
    this._bubbleMachineActive = false;
    this.starTelescopeGroup = null;
    this.atelierHangingPlants = [];
    this.terrariumFireflies = [];
    this.bedroomFloorRaycaster = null;
    this.atelierFloorRaycaster = null;
    this.bedroomWallRaycaster = null;
    this.atelierWallRaycaster = null;

    // Sky-Dome, Wolken, Sonne, Mond & Sterne
    this.skyClouds = [];
    this.starLayers = [];
    this.skyCanvas = null;
    this.skyCtx = null;
    this.skyTexture = null;
    this.cloudMat = null;
    this.sunGroup = null;
    this.sunCoreMat = null;
    this.sunHaloMat = null;
    this.moonGroup = null;
    this.moonMat = null;
    this.moonHaloMat = null;
    this._lastSkyKey = '';

    // Auto-Cutaway Materialien für Trennwände (Die-Sims-Style)
    this.cutawayWalls = {
      livingKitchen: [],
      kitchenGarden: []
    };
    this._cutawayAlpha = {
      livingKitchen: 1.0,
      kitchenGarden: 1.0
    };

    this._skyColor = new THREE.Color('#c8e4f8');
    this._fogColor = new THREE.Color('#dce9f2');
    this._sunColor = new THREE.Color('#fff1d6');
    this._hemiSky = new THREE.Color('#d8ecff');
    this._hemiGround = new THREE.Color('#c99a6b');
    this._skyTop = new THREE.Color('#5da8e6');
    this._skyMid = new THREE.Color('#9cd1f5');
    this._skyHorizon = new THREE.Color('#faeed7');
    this._skyBottom = new THREE.Color('#e6dec9');
    this._cloudColor = new THREE.Color('#fffaf0');
    this._tmpColor = new THREE.Color();
    this._winColor = new THREE.Color();
    this._litterCleanColor = new THREE.Color('#f5ecdc');
    this._litterDirtyColor = new THREE.Color('#d4c2a3');

    this._setupSkyAndLighting();
    this._buildBaseAndBackdrop();
    this._buildLivingRoom();
    this._buildPartitionArch();
    this._buildKitchen();
    this._buildKitchenLockedOverlay();
    this._buildLoft();
    this._buildUpperFloor();
    this._buildGarden();
    this._buildGardenLockedOverlay();
    this._buildMysteryParcel();
    this._buildMischiefGlassProps();
    this._buildFloorRaycasters();
    this._buildWallRaycasters();
    this._setupPlacementPreview();
    this._setupPetDropZone();

    this.setTvOn(true);
    this.setRoomUnlockStates({
      kitchen: true,
      garden: true,
      loft: false,
      bedroom: false,
      atelier: false
    });
    this.setGardenUpgraded(false);
    this.updateBowls(1, 1);
    this.updateLitter(0);
    this.setSeason('spring');
  }

  _createSharedMaterials() {
    const bump = this.feltBump;
    return {
      woodWarm: new THREE.MeshStandardMaterial({
        color: '#b67d4a',
        roughness: 0.72,
        metalness: 0.04
      }),
      woodDark: new THREE.MeshStandardMaterial({
        color: '#7d502d',
        roughness: 0.76,
        metalness: 0.05
      }),
      woodLight: new THREE.MeshStandardMaterial({
        color: '#d9b180',
        roughness: 0.7,
        metalness: 0.03
      }),
      woodFloor: new THREE.MeshStandardMaterial({
        map: createWoodFloorTexture(),
        roughness: 0.62,
        metalness: 0.04
      }),
      kitchenTile: new THREE.MeshStandardMaterial({
        map: createKitchenTileTexture(),
        roughness: 0.48,
        metalness: 0.05
      }),
      wallLiving: new THREE.MeshStandardMaterial({
        map: createWallpaperTexture('#f4e8d4'),
        roughness: 0.9,
        metalness: 0.0
      }),
      wallKitchen: new THREE.MeshStandardMaterial({
        map: createWallpaperTexture('#f6edd9'),
        roughness: 0.88,
        metalness: 0.0
      }),
      wallLoft: new THREE.MeshStandardMaterial({
        map: createWallpaperTexture('#efe0c6'),
        roughness: 0.9,
        metalness: 0.0
      }),
      roofTile: new THREE.MeshStandardMaterial({
        color: '#be6a4d',
        roughness: 0.82,
        metalness: 0.04,
        bumpMap: bump,
        bumpScale: 0.025
      }),
      rugCream: new THREE.MeshStandardMaterial({
        map: createRugTexture(),
        bumpMap: bump,
        bumpScale: 0.04,
        roughness: 0.96,
        metalness: 0.0
      }),
      grass: new THREE.MeshStandardMaterial({
        color: '#84be62',
        map: createFeltTexture('#f5f5f5', '#e4e4e4', false),
        bumpMap: bump,
        bumpScale: 0.032,
        emissive: '#182b10',
        emissiveIntensity: 0.06,
        roughness: 0.94,
        metalness: 0.0
      }),
      couchBlue: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#7a9ac2', '#5f7ea6', false),
        bumpMap: bump,
        bumpScale: 0.032,
        roughness: 0.9,
        emissive: '#22344d',
        emissiveIntensity: 0.22
      }),
      blanketBlue: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#8aa9cf', '#6a89b0', true),
        bumpMap: bump,
        bumpScale: 0.045,
        roughness: 0.92,
        emissive: '#1e304a',
        emissiveIntensity: 0.16
      }),
      pillowCream: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#f2e4cc', '#d4c0a0', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.93
      }),
      pillowOchre: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#e3a13e', '#c48024', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.92
      }),
      cardboardPaw: new THREE.MeshStandardMaterial({
        map: createCardboardTexture(true),
        roughness: 0.9,
        metalness: 0.0
      }),
      cardboardPlain: new THREE.MeshStandardMaterial({
        map: createCardboardTexture(false),
        roughness: 0.9,
        metalness: 0.0
      }),
      terracotta: new THREE.MeshStandardMaterial({
        color: '#c96f4b',
        roughness: 0.78,
        metalness: 0.02
      }),
      leafGreen: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#69a653', '#4e843c', false),
        bumpMap: bump,
        bumpScale: 0.025,
        roughness: 0.86
      }),
      leafLight: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#86bf61', '#659944', false),
        bumpMap: bump,
        bumpScale: 0.025,
        roughness: 0.86
      }),
      sageCabinet: new THREE.MeshStandardMaterial({
        color: '#9db59c',
        roughness: 0.65,
        metalness: 0.04
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#e5b84b',
        roughness: 0.28,
        metalness: 0.75
      }),
      ceramicCream: new THREE.MeshStandardMaterial({
        color: '#faf1e2',
        roughness: 0.25,
        metalness: 0.05
      }),
      glass: new THREE.MeshStandardMaterial({
        color: '#dff4ff',
        transparent: true,
        opacity: 0.34,
        roughness: 0.12,
        metalness: 0.1
      }),
      stone: new THREE.MeshStandardMaterial({
        color: '#cbbba3',
        bumpMap: bump,
        bumpScale: 0.018,
        roughness: 0.88
      }),
      soil: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#ad8258', '#9c734e', false),
        bumpMap: bump,
        bumpScale: 0.036,
        emissive: '#3a2614',
        emissiveIntensity: 0.14,
        roughness: 0.94
      }),
      sisal: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#d4b483', '#b3905e', true),
        bumpMap: bump,
        bumpScale: 0.045,
        roughness: 0.95
      }),
      velvetRoyal: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#363a72', '#524b94', false),
        bumpMap: bump,
        bumpScale: 0.035,
        roughness: 0.86
      }),
      waterGlassShell: new THREE.MeshStandardMaterial({
        color: '#cdeeff',
        transparent: true,
        opacity: 0.44,
        roughness: 0.08,
        metalness: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      waterGlassFill: new THREE.MeshStandardMaterial({
        color: '#66c4ee',
        emissive: '#1e6e96',
        emissiveIntensity: 0.16,
        transparent: true,
        opacity: 0.74,
        roughness: 0.1,
        metalness: 0.08
      }),
      waterPuddle: new THREE.MeshStandardMaterial({
        color: '#5ec0ec',
        emissive: '#227aa6',
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.82,
        roughness: 0.08,
        metalness: 0.16,
        depthWrite: false
      }),
      waterHighlight: new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      }),
      lawnHolePit: new THREE.MeshStandardMaterial({
        color: '#3b2414',
        bumpMap: bump,
        bumpScale: 0.034,
        roughness: 0.98
      }),
      lawnHoleRim: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#7d5434', '#634025', false),
        bumpMap: bump,
        bumpScale: 0.04,
        roughness: 0.96
      }),
      lawnHoleCrumb: new THREE.MeshStandardMaterial({
        color: '#916540',
        bumpMap: bump,
        bumpScale: 0.036,
        roughness: 0.95
      }),
      kibbleDark: new THREE.MeshStandardMaterial({
        color: '#7a4b2a',
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.88,
        metalness: 0.02
      }),
      kibbleOchre: new THREE.MeshStandardMaterial({
        color: '#b87c42',
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.86,
        metalness: 0.02
      }),
      mudPrint: new THREE.MeshStandardMaterial({
        color: '#6d4c33',
        bumpMap: bump,
        bumpScale: 0.016,
        roughness: 0.42,
        metalness: 0.06
      }),
      hitInvisible: new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      })
    };
  }

  _setupSkyAndLighting() {
    this.scene.background = this._skyColor.clone();
    this.scene.fog = new THREE.Fog(this._fogColor.clone(), 34, 94);

    this.hemiLight = new THREE.HemisphereLight('#dfeeff', '#c99b6d', 0.92);
    this.hemiLight.position.set(0, 18, 0);
    this.scene.add(this.hemiLight);

    // Direktionales Sonnen-/Mondlicht mit weichen Schatten (Desktop 2048x2048, Touch/Mobile 1024x1024)
    this.sunLight = new THREE.DirectionalLight('#fff2d6', 1.55);
    this.sunLight.position.set(-10, 17, 13);
    this.sunLight.target.position.set(4, 0, 0);
    this.sunLight.castShadow = true;
    const isTouchOrSmallShadow =
      typeof window !== 'undefined' &&
      (window.innerWidth <= 1024 || window.matchMedia?.('(pointer: coarse)')?.matches);
    const shadowMapDim = isTouchOrSmallShadow ? 1024 : 2048;
    this.sunLight.shadow.mapSize.set(shadowMapDim, shadowMapDim);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 62;
    this.sunLight.shadow.camera.left = -20;
    this.sunLight.shadow.camera.right = 20;
    this.sunLight.shadow.camera.top = 17;
    this.sunLight.shadow.camera.bottom = -11;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Sanftes Fülllicht von vorne (Puppenhaus-Front bleibt immer lesbar & warm)
    this.frontFillLight = new THREE.DirectionalLight('#ffecd2', 0.34);
    this.frontFillLight.position.set(3, 6, 16);
    this.scene.add(this.frontFillLight);

    // Gemütliche Innen- & Garten-Punktlichter (glühen abends/nachts warm auf)
    this.livingLampLight = new THREE.PointLight('#ffbe73', 0.45, 11, 1.6);
    this.livingLampLight.position.set(-7.6, 2.55, -0.4);
    this.root.add(this.livingLampLight);

    this.kitchenLampLight = new THREE.PointLight('#ffd294', 0.4, 10, 1.6);
    this.kitchenLampLight.position.set(2.6, 3.25, -0.5);
    this.root.add(this.kitchenLampLight);

    this.loftLampLight = new THREE.PointLight('#ffca82', 0.15, 13, 1.5);
    this.loftLampLight.position.set(-1.8, 6.75, -0.3);
    this.root.add(this.loftLampLight);

    this.bedroomLampLight = new THREE.PointLight('#ffd28e', 0.0, 12, 1.5);
    this.bedroomLampLight.position.set(-6.4, 10.4, -0.5);
    this.root.add(this.bedroomLampLight);

    this.atelierLampLight = new THREE.PointLight('#ffe2ad', 0.0, 12, 1.5);
    this.atelierLampLight.position.set(2.45, 10.6, -0.2);
    this.root.add(this.atelierLampLight);

    // Blitz-Licht für Gewitter-Atmosphäre (kurzes bläulich-weißes Aufblitzen)
    this.lightningLight = new THREE.DirectionalLight('#d8ebff', 0);
    this.lightningLight.position.set(10, 22, 6);
    this.scene.add(this.lightningLight);

    this.gardenLampLight = new THREE.PointLight('#ffb966', 0.0, 12, 1.6);
    this.gardenLampLight.position.set(13.8, 2.7, 0.3);
    this.root.add(this.gardenLampLight);

    this.tvGlowLight = new THREE.PointLight('#55d1ff', 0.45, 5.5, 1.8);
    this.tvGlowLight.position.set(-3.6, 2.68, -2.65);
    this.root.add(this.tvGlowLight);

    this._buildSkyDome();
  }

  _buildSkyDome() {
    const skyGroup = new THREE.Group();
    skyGroup.name = 'SkyDomeAtmosphere';
    skyGroup.position.set(3.5, 0, -2.0);

    // 1. Echte 3D-Sky-Dome-Sphäre mit dynamischem vertikalem Canvas-Gradienten
    this.skyCanvas = document.createElement('canvas');
    this.skyCanvas.width = 32;
    this.skyCanvas.height = 256;
    this.skyCtx = this.skyCanvas.getContext('2d');
    this.skyTexture = new THREE.CanvasTexture(this.skyCanvas);
    this.skyTexture.colorSpace = THREE.SRGBColorSpace;
    this.skyTexture.wrapS = THREE.ClampToEdgeWrapping;
    this.skyTexture.wrapT = THREE.ClampToEdgeWrapping;

    this._redrawSkyGradient('#5da8e6', '#9cd1f5', '#faeed7', '#e6dec9');

    const domeGeo = new THREE.SphereGeometry(75, 32, 24);
    const domeMat = new THREE.MeshBasicMaterial({
      map: this.skyTexture,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    this.skyDomeMesh = new THREE.Mesh(domeGeo, domeMat);
    this.skyDomeMesh.renderOrder = -10;
    skyGroup.add(this.skyDomeMesh);

    // Halbtransparenter Blitz-Overlay-Dome für dramatisches Gewitter-Aufleuchten am Himmel
    this.skyFlashMat = new THREE.MeshBasicMaterial({
      color: '#dceeff',
      side: THREE.BackSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    this.skyFlashDome = new THREE.Mesh(new THREE.SphereGeometry(72, 20, 14), this.skyFlashMat);
    this.skyFlashDome.visible = false;
    this.skyFlashDome.renderOrder = -9;
    skyGroup.add(this.skyFlashDome);

    // 2. 6 weiche, flauschige 3D-Filz-Wolken bewusst im oberen rechten Bilddrittel
    // (Weltkoordinaten: x ≈ 9..22, y ≈ 8.5..13.5, z ≈ -12..-22; skyGroup sitzt bei (3.5, 0, -2.0))
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: '#fffaf0',
      emissive: '#f5e8d4',
      emissiveIntensity: 0.34,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0.94,
      fog: false
    });
    const puffGeo = new THREE.SphereGeometry(1, 14, 12);
    const cloudConfigs = [
      // Direkt im oberen rechten Standard-Frame frei unter der Topbar sichtbar
      { x: 7.4, y: 7.2, z: -11.5, scale: 0.54, speed: 0.24 },
      { x: 11.8, y: 7.9, z: -15.5, scale: 0.68, speed: 0.20 },
      { x: 16.5, y: 7.4, z: -13.2, scale: 0.60, speed: 0.27 },
      { x: 18.2, y: 8.8, z: -18.8, scale: 0.78, speed: 0.18 },
      { x: 9.2, y: 9.4, z: -17.0, scale: 0.72, speed: 0.22 },
      { x: 14.2, y: 10.2, z: -19.8, scale: 0.80, speed: 0.16 }
    ];
    const puffOffsets = [
      [0, 0.28, 0, 2.25, 1.32, 1.42],
      [-1.92, -0.06, 0.14, 1.65, 1.05, 1.25],
      [1.95, -0.02, -0.1, 1.72, 1.08, 1.28],
      [-0.88, 0.72, -0.15, 1.42, 1.05, 1.18],
      [0.98, 0.62, 0.18, 1.34, 0.98, 1.12],
      [3.15, -0.28, 0.05, 1.12, 0.76, 0.96]
    ];

    for (let i = 0; i < cloudConfigs.length; i++) {
      const cfg = cloudConfigs[i];
      const cloud = new THREE.Group();
      cloud.position.set(cfg.x, cfg.y, cfg.z);
      cloud.scale.setScalar(cfg.scale);
      for (const [px, py, pz, sx, sy, sz] of puffOffsets) {
        const puff = new THREE.Mesh(puffGeo, this.cloudMat);
        puff.position.set(px, py, pz);
        puff.scale.set(sx, sy, sz);
        cloud.add(puff);
      }
      skyGroup.add(cloud);
      this.skyClouds.push({
        group: cloud,
        baseY: cfg.y,
        speed: cfg.speed,
        phase: i * 1.15
      });
    }

    // 3. Leuchtende warme Sonne mit weichem Strahlen-Halo
    this.sunGroup = new THREE.Group();
    this.sunCoreMat = new THREE.MeshBasicMaterial({
      color: '#fff4c8',
      transparent: true,
      opacity: 1.0,
      fog: false
    });
    const sunCore = new THREE.Mesh(new THREE.SphereGeometry(1.45, 20, 16), this.sunCoreMat);
    this.sunHaloMat = new THREE.SpriteMaterial({
      map: createSkyGlowTexture('rgba(255, 246, 204, 0.95)', 'rgba(255, 214, 128, 0.42)'),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sunHalo = new THREE.Sprite(this.sunHaloMat);
    sunHalo.scale.set(9.5, 9.5, 1);
    this.sunGroup.add(sunCore, sunHalo);
    this.sunGroup.position.set(13.5, 9.4, -19.5);
    skyGroup.add(this.sunGroup);

    // 4. Echte goldcreme Sichelmond-Geometrie + sanfter Mond-Halo im oberen rechten Bilddrittel
    // (Weltkoordinaten: x ≈ 16..19, y ≈ 8.7..9.3, z ≈ -18..-20)
    this.moonGroup = new THREE.Group();
    const crescentShape = new THREE.Shape();
    const outerR = 1.25;
    // Klassische Märchen-Mondsichel: links gewölbt, Öffnung nach rechts oben
    const aStart = 0.62;
    const aEnd = Math.PI * 2 - 0.72;
    crescentShape.absarc(0, 0, outerR, aStart, aEnd, false);
    const tipTopX = Math.cos(aStart) * outerR;
    const tipTopY = Math.sin(aStart) * outerR;
    crescentShape.bezierCurveTo(
      -outerR * 0.62,
      -outerR * 0.46,
      -outerR * 0.62,
      outerR * 0.42,
      tipTopX,
      tipTopY
    );
    crescentShape.closePath();

    const moonGeo = new THREE.ExtrudeGeometry(crescentShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 3
    });
    moonGeo.center();

    this.moonMat = new THREE.MeshBasicMaterial({
      color: '#fff1c4',
      transparent: true,
      opacity: 0.0,
      fog: false
    });
    const moonMesh = new THREE.Mesh(moonGeo, this.moonMat);
    moonMesh.rotation.z = -0.22;

    this.moonHaloMat = new THREE.SpriteMaterial({
      map: createSkyGlowTexture('rgba(255, 244, 198, 0.85)', 'rgba(204, 220, 255, 0.26)'),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const moonHalo = new THREE.Sprite(this.moonHaloMat);
    moonHalo.scale.set(7.6, 7.6, 1);
    moonHalo.position.z = -0.25;

    this.moonGroup.add(moonMesh, moonHalo);
    this.moonGroup.position.set(14.5, 7.45, -17.5);
    this.moonGroup.visible = false;
    skyGroup.add(this.moonGroup);

    // 5. 210 funkelnde Sterne (2 gegenphasige Layer inkl. Postkarten-Sternenfeld rund um den Sichelmond!)
    const starTex = createStarSpriteTexture();
    let seed = 918273;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const starPalette = [
      new THREE.Color('#fff9e6'),
      new THREE.Color('#ffe8ad'),
      new THREE.Color('#dceaff'),
      new THREE.Color('#ffffff')
    ];

    for (let layer = 0; layer < 2; layer++) {
      const domeCount = 85;
      const frameCount = 20;
      const count = domeCount + frameCount;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        if (i < domeCount) {
          // Über den sichtbaren Nachthimmel hinter & über dem Puppenhaus verteilt
          const theta = (rand() - 0.5) * Math.PI * 1.48;
          const elev = 0.06 + Math.pow(rand(), 0.85) * 1.15;
          const r = 64 + rand() * 5;
          const cosE = Math.cos(elev);
          positions[i * 3] = Math.sin(theta) * cosE * r;
          positions[i * 3 + 1] = Math.sin(elev) * r;
          positions[i * 3 + 2] = -Math.cos(theta) * cosE * r;
        } else {
          // Direkt im oberen rechten Standard-Frame rund um den Sichelmond funkelnd!
          positions[i * 3] = 5.5 + rand() * 19.5;
          positions[i * 3 + 1] = 5.8 + rand() * 6.8;
          positions[i * 3 + 2] = -21.0 - rand() * 8.0;
        }

        const c = starPalette[Math.floor(rand() * starPalette.length)];
        const bright = 0.72 + rand() * 0.28;
        colors[i * 3] = c.r * bright;
        colors[i * 3 + 1] = c.g * bright;
        colors[i * 3 + 2] = c.b * bright;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const starMat = new THREE.PointsMaterial({
        map: starTex,
        size: layer === 0 ? 1.55 : 1.15,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
      const points = new THREE.Points(starGeo, starMat);
      points.visible = false;
      skyGroup.add(points);
      this.starLayers.push({ points, mat: starMat, phase: layer * Math.PI * 0.95, baseSize: layer === 0 ? 1.55 : 1.15 });
    }

    this.root.add(skyGroup);
  }

  _redrawSkyGradient(topHex, midHex, horizonHex, bottomHex) {
    if (!this.skyCtx || !this.skyTexture) return;
    const ctx = this.skyCtx;
    const h = this.skyCanvas.height;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, topHex);
    grad.addColorStop(0.28, midHex);
    grad.addColorStop(0.50, horizonHex);
    grad.addColorStop(0.68, bottomHex);
    grad.addColorStop(1.0, bottomHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.skyCanvas.width, h);
    this.skyTexture.needsUpdate = true;
  }

  _buildBaseAndBackdrop() {
    const group = new THREE.Group();
    group.name = 'EnvironmentBase';

    // Warme Diorama-Plattform unter Haus & Garten
    const baseGeo = new THREE.BoxGeometry(31.4, 0.72, 11.8);
    const baseMesh = new THREE.Mesh(baseGeo, this.sharedMaterials.woodDark);
    baseMesh.position.set(4.3, -0.46, 0.15);
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    const trimGeo = new THREE.BoxGeometry(31.8, 0.14, 12.2);
    const trimMesh = new THREE.Mesh(trimGeo, this.sharedMaterials.woodWarm);
    trimMesh.position.set(4.3, -0.14, 0.15);
    trimMesh.receiveShadow = true;
    group.add(trimMesh);

    // Weiter umliegender Wiesen-Horizont
    const farGroundGeo = new THREE.CylinderGeometry(48, 52, 1.2, 48);
    const farGroundMat = new THREE.MeshStandardMaterial({
      color: '#88bc64',
      roughness: 0.96
    });
    this.backdropSeasonMats.farGround = farGroundMat;
    const farGround = new THREE.Mesh(farGroundGeo, farGroundMat);
    farGround.position.set(4, -1.42, -6);
    farGround.receiveShadow = true;
    group.add(farGround);

    // Sanft ansteigende Blumenwiese direkt hinter dem Gartenzaun (für Steg & Blumen-Inseln)
    const meadowMat = new THREE.MeshStandardMaterial({
      color: '#8ec466',
      bumpMap: this.feltBump,
      bumpScale: 0.024,
      roughness: 0.95
    });
    this.backdropSeasonMats.backMeadow = meadowMat;
    const backMeadow = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.56, 6.2), meadowMat);
    backMeadow.position.set(13.5, -0.52, -7.2);
    backMeadow.receiveShadow = true;
    group.add(backMeadow);

    // 3 farblich abgestufte Stop-Motion-Hügelketten (warmes Frühlingsgrün -> zartes Salbei -> fernes Pastell-Blaugrün)
    // Rechts deutlich niedriger & luftiger gestaffelt, damit Himmel, Wolken & Sichelmond im Standard-Frame strahlen!
    const hillGeo = new THREE.SphereGeometry(1, 24, 16);
    const hillLayers = [
      // Ebene 1 (nah, warmes Frühlingsgrün)
      { x: -16.5, y: -1.1, z: -11.5, rx: 10.5, ry: 2.9, rz: 6.0, color: '#87be61', tier: 'near' },
      { x: -3.5, y: -1.15, z: -12.5, rx: 11.5, ry: 2.6, rz: 6.2, color: '#91c66a', tier: 'near' },
      { x: 10.2, y: -1.05, z: -11.6, rx: 8.6, ry: 1.95, rz: 5.2, color: '#8ac164', tier: 'near' },
      { x: 20.8, y: -1.05, z: -11.0, rx: 9.2, ry: 2.25, rz: 5.5, color: '#82b95d', tier: 'near' },
      { x: -20.5, y: -1.1, z: -4.5, rx: 7.5, ry: 2.6, rz: 6.0, color: '#88be64', tier: 'near' },
      // Ebene 2 (mittel, zartes Salbei)
      { x: -12.0, y: -1.25, z: -18.5, rx: 13.5, ry: 3.4, rz: 7.2, color: '#7ea981', tier: 'mid' },
      { x: 3.8, y: -1.2, z: -18.2, rx: 12.2, ry: 2.95, rz: 6.8, color: '#86b289', tier: 'mid' },
      { x: 17.4, y: -1.15, z: -17.6, rx: 11.6, ry: 2.85, rz: 6.8, color: '#7ba67e', tier: 'mid' },
      { x: 28.5, y: -1.2, z: -14.5, rx: 9.8, ry: 2.75, rz: 6.5, color: '#82ad84', tier: 'mid' },
      // Ebene 3 (fern, pastelliges Blaugrün für sanfte atmosphärische Tiefe)
      { x: -14.0, y: -1.35, z: -27.5, rx: 16.5, ry: 4.3, rz: 8.5, color: '#8eb6b5', tier: 'far' },
      { x: 5.5, y: -1.3, z: -28.0, rx: 17.5, ry: 3.9, rz: 8.8, color: '#97bebd', tier: 'far' },
      { x: 23.5, y: -1.25, z: -26.5, rx: 15.5, ry: 4.1, rz: 8.4, color: '#89b1b0', tier: 'far' }
    ];
    const hillMatCache = new Map();
    for (const h of hillLayers) {
      let mat = hillMatCache.get(h.color);
      if (!mat) {
        mat = new THREE.MeshStandardMaterial({
          color: h.color,
          bumpMap: this.feltBump,
          bumpScale: 0.018,
          roughness: 0.95
        });
        hillMatCache.set(h.color, mat);
        if (h.tier === 'near') this.backdropSeasonMats.hillNear.push(mat);
        else if (h.tier === 'mid') this.backdropSeasonMats.hillMid.push(mat);
        else this.backdropSeasonMats.hillFar.push(mat);
      }
      const m = new THREE.Mesh(hillGeo, mat);
      m.position.set(h.x, h.y, h.z);
      m.scale.set(h.rx, h.ry, h.rz);
      m.receiveShadow = true;
      group.add(m);
    }

    // Eine einzige sanfte, breite Stop-Motion-Bergsilhouette am Abschluss — dahinter nur reiner, ruhiger Himmel!
    const mountainBodyMatA = new THREE.MeshStandardMaterial({
      color: '#99b5ca',
      bumpMap: this.feltBump,
      bumpScale: 0.014,
      roughness: 0.97
    });
    const mountainBodyMatB = new THREE.MeshStandardMaterial({
      color: '#8ca9c0',
      bumpMap: this.feltBump,
      bumpScale: 0.014,
      roughness: 0.97
    });
    const mountainSnowMat = new THREE.MeshStandardMaterial({
      color: '#f7f4ee',
      bumpMap: this.feltBump,
      bumpScale: 0.012,
      roughness: 0.95
    });
    this.backdropSeasonMats.mountainBody.push(mountainBodyMatA, mountainBodyMatB);
    this.backdropSeasonMats.mountainSnow.push(mountainSnowMat);

    // Sanft gerundete Filz-Berggipfel (LatheGeometry statt spitzer Kegel) — luftig & ruhig unter Sonne/Mond!
    const buildSoftMountainGeo = (radius, height, maxU = 1.0, rScale = 1.0, yOffset = 0) => {
      const steps = 14;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * maxU;
        const r = radius * u * rScale;
        const y = height * Math.pow(Math.cos(u * Math.PI * 0.5), 1.35) + yOffset;
        pts.push(new THREE.Vector2(r, y));
      }
      return new THREE.LatheGeometry(pts, 22);
    };

    const mountainSpecs = [
      { x: -27.5, z: -39.5, r: 15.0, h: 9.4, mat: mountainBodyMatA, capU: 0.42 },
      { x: -13.0, z: -42.5, r: 16.8, h: 10.8, mat: mountainBodyMatB, capU: 0.44 },
      { x: 2.0, z: -44.0, r: 15.8, h: 8.8, mat: mountainBodyMatA, capU: 0.40 },
      { x: 17.5, z: -43.0, r: 15.5, h: 8.2, mat: mountainBodyMatB, capU: 0.39 },
      { x: 31.5, z: -39.5, r: 14.8, h: 9.0, mat: mountainBodyMatA, capU: 0.41 }
    ];
    for (const mp of mountainSpecs) {
      const mPeak = new THREE.Group();
      mPeak.position.set(mp.x, -1.6, mp.z);
      mPeak.scale.set(1.0, 1.0, 0.66);

      const body = new THREE.Mesh(buildSoftMountainGeo(mp.r, mp.h, 1.0, 1.0, 0), mp.mat);
      const snowCap = new THREE.Mesh(
        buildSoftMountainGeo(mp.r, mp.h, mp.capU, 1.018, 0.06),
        mountainSnowMat
      );
      mPeak.add(body, snowCap);
      group.add(mPeak);
    }

    // Gemütlicher geschwungener Gartenweg & kleiner Holz-Steg hinter dem Gartenzaun
    const pathGroup = new THREE.Group();
    pathGroup.name = 'GardenBackPathway';
    const pathStoneMat = new THREE.MeshStandardMaterial({
      color: '#d4c3a7',
      bumpMap: this.feltBump,
      bumpScale: 0.02,
      roughness: 0.9
    });
    const pathSteps = [
      [7.8, -5.65, 0.44, 0.12],
      [8.75, -5.9, 0.4, -0.15],
      [9.65, -6.15, 0.42, 0.2],
      [15.4, -6.45, 0.44, -0.18],
      [16.35, -6.2, 0.4, 0.14],
      [17.3, -5.9, 0.42, -0.1]
    ];
    for (const [px, pz, pr, rot] of pathSteps) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(pr * 0.92, pr * 1.06, 0.06, 9), pathStoneMat);
      st.scale.set(1.22, 1, 0.86);
      st.position.set(px, -0.22, pz);
      st.rotation.y = rot;
      st.receiveShadow = true;
      pathGroup.add(st);
    }

    // Kleiner gewölbter Holz-Steg (x: 10.4..14.6, z ≈ -6.45) mit niedlichen Pföstchen
    const plankGeo = new THREE.BoxGeometry(0.32, 0.065, 0.98);
    const plankCount = 11;
    for (let i = 0; i < plankCount; i++) {
      const frac = i / (plankCount - 1);
      const bx = 10.55 + frac * 4.0;
      const archY = Math.sin(frac * Math.PI) * 0.24;
      const bz = -6.25 - Math.sin(frac * Math.PI) * 0.42;
      const plank = new THREE.Mesh(
        plankGeo,
        i % 2 === 0 ? this.sharedMaterials.woodWarm : this.sharedMaterials.woodLight
      );
      plank.position.set(bx, -0.16 + archY, bz);
      plank.rotation.y = Math.cos(frac * Math.PI) * 0.18;
      plank.rotation.z = Math.cos(frac * Math.PI) * 0.12;
      plank.castShadow = true;
      plank.receiveShadow = true;
      pathGroup.add(plank);
    }
    const railPostGeo = new THREE.CylinderGeometry(0.042, 0.05, 0.56, 8);
    for (const frac of [0.08, 0.5, 0.92]) {
      const bx = 10.55 + frac * 4.0;
      const archY = Math.sin(frac * Math.PI) * 0.24;
      const bz = -6.25 - Math.sin(frac * Math.PI) * 0.42;
      for (const side of [-0.46, 0.46]) {
        const post = new THREE.Mesh(railPostGeo, this.sharedMaterials.woodDark);
        post.position.set(bx, 0.08 + archY, bz + side);
        post.castShadow = true;
        pathGroup.add(post);
      }
    }
    // Sanfte hölzerne Geländer-Handläufe am Steg
    for (const side of [-0.46, 0.46]) {
      const railCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(10.85, 0.34, -6.34 + side),
        new THREE.Vector3(12.55, 0.54, -6.67 + side),
        new THREE.Vector3(14.25, 0.34, -6.34 + side)
      ]);
      const railMesh = new THREE.Mesh(
        new THREE.TubeGeometry(railCurve, 16, 0.026, 6, false),
        this.sharedMaterials.woodWarm
      );
      railMesh.castShadow = true;
      pathGroup.add(railMesh);
    }
    group.add(pathGroup);

    // 15 niedliche 3D-Filz-Bäumchen, Zypressen & blühende Büsche auf den gestaffelten Hügeln!
    const neutralFelt = createFeltTexture('#f5f5f5', '#e4e4e4', false);
    const cypressMatA = new THREE.MeshStandardMaterial({
      color: '#598d5d',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      roughness: 0.9
    });
    const cypressMatB = new THREE.MeshStandardMaterial({
      color: '#6b9c6e',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      roughness: 0.9
    });
    const blossomMat = new THREE.MeshStandardMaterial({
      color: '#f5c2cf',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      roughness: 0.9
    });
    const sageCanopyMat = new THREE.MeshStandardMaterial({
      color: '#74a379',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      roughness: 0.9
    });
    const outdoorBushMatA = new THREE.MeshStandardMaterial({
      color: '#69a653',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      roughness: 0.88
    });
    const outdoorBushMatB = new THREE.MeshStandardMaterial({
      color: '#86bf61',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      roughness: 0.88
    });
    this.backdropSeasonMats.cypressA = cypressMatA;
    this.backdropSeasonMats.cypressB = cypressMatB;
    this.backdropSeasonMats.blossom = blossomMat;
    this.backdropSeasonMats.sage = sageCanopyMat;
    this.backdropSeasonMats.bushA = outdoorBushMatA;
    this.backdropSeasonMats.bushB = outdoorBushMatB;
    this.outdoorFoliageMats = {
      bushA: outdoorBushMatA,
      bushB: outdoorBushMatB
    };
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.17, 1.0, 9);
    const puffGeo = new THREE.SphereGeometry(1, 14, 12);
    const cypressConeGeo = new THREE.ConeGeometry(0.46, 1.35, 12);
    const bloomDotGeo = new THREE.SphereGeometry(0.085, 8, 6);
    const bloomColors = ['#fff9e6', '#ffde73', '#ffa8bf', '#d2b8ff'].map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65 })
    );

    const buildFeltTree = (x, y, z, scale, style, idx) => {
      const tree = new THREE.Group();
      tree.position.set(x, y, z);
      tree.scale.setScalar(scale);

      if (style === 'cypress') {
        const tr = new THREE.Mesh(trunkGeo, this.sharedMaterials.woodDark);
        tr.scale.set(0.75, 0.65, 0.75);
        tr.position.y = 0.32;
        const cMat = idx % 2 === 0 ? cypressMatA : cypressMatB;
        const lower = new THREE.Mesh(cypressConeGeo, cMat);
        lower.scale.set(1.05, 1.0, 1.05);
        lower.position.y = 1.15;
        const mid = new THREE.Mesh(cypressConeGeo, cMat);
        mid.scale.set(0.84, 1.05, 0.84);
        mid.position.y = 1.72;
        const tip = new THREE.Mesh(puffGeo, cMat);
        tip.scale.set(0.24, 0.42, 0.24);
        tip.position.y = 2.38;
        tree.add(tr, lower, mid, tip);
      } else if (style === 'blossom' || style === 'round') {
        const tr = new THREE.Mesh(trunkGeo, this.sharedMaterials.woodDark);
        tr.position.y = 0.5;
        const cMat =
          style === 'blossom'
            ? blossomMat
            : idx % 3 === 0
              ? outdoorBushMatA
              : idx % 3 === 1
                ? outdoorBushMatB
                : sageCanopyMat;
        const mainPuff = new THREE.Mesh(puffGeo, cMat);
        mainPuff.scale.set(0.82, 0.76, 0.8);
        mainPuff.position.set(0, 1.38, 0);
        const sideL = new THREE.Mesh(puffGeo, cMat);
        sideL.scale.set(0.56, 0.52, 0.55);
        sideL.position.set(-0.48, 1.18, 0.14);
        const sideR = new THREE.Mesh(puffGeo, cMat);
        sideR.scale.set(0.54, 0.5, 0.52);
        sideR.position.set(0.46, 1.22, -0.1);
        const topPuff = new THREE.Mesh(puffGeo, cMat);
        topPuff.scale.set(0.52, 0.48, 0.5);
        topPuff.position.set(0.06, 1.84, 0.04);
        tree.add(tr, mainPuff, sideL, sideR, topPuff);
      } else {
        // Blühender Filz-Busch
        const bMat = idx % 2 === 0 ? outdoorBushMatA : outdoorBushMatB;
        const tufts = [
          [0, 0.42, 0, 0.72, 0.54, 0.68],
          [-0.48, 0.34, 0.18, 0.48, 0.4, 0.46],
          [0.46, 0.36, -0.14, 0.5, 0.42, 0.48]
        ];
        for (const [tx, ty, tz, sx, sy, sz] of tufts) {
          const tMesh = new THREE.Mesh(puffGeo, bMat);
          tMesh.position.set(tx, ty, tz);
          tMesh.scale.set(sx, sy, sz);
          tree.add(tMesh);
        }
        const dotMat = bloomColors[idx % bloomColors.length];
        const dotPos = [
          [-0.28, 0.68, 0.48],
          [0.18, 0.8, 0.42],
          [0.45, 0.58, 0.24],
          [-0.42, 0.52, 0.32],
          [0.02, 0.9, 0.12]
        ];
        for (const [dx, dy, dz] of dotPos) {
          const dot = new THREE.Mesh(bloomDotGeo, dotMat);
          dot.position.set(dx, dy, dz);
          tree.add(dot);
        }
      }

      setShadows(tree, true, true);
      group.add(tree);
    };

    // 15 liebevoll gestaffelte Bäumchen, Zypressen & blühende Büsche über Nah-, Mittel- & Seiten-Hügel
    const landscapeTrees = [
      // Nah hinter dem Garten & Steg (z ≈ -8.2..-11.8)
      [7.8, 0.18, -9.2, 1.05, 'cypress'],
      [9.1, 0.36, -10.8, 1.25, 'round'],
      [10.9, 0.42, -10.2, 0.95, 'bush'],
      [13.4, 0.32, -9.6, 1.12, 'blossom'],
      [15.6, 0.15, -9.0, 1.02, 'cypress'],
      [17.8, 0.38, -10.4, 1.22, 'round'],
      [19.8, 0.55, -9.8, 1.15, 'bush'],
      [22.4, 0.62, -10.6, 1.32, 'cypress'],
      // Mittlere Salbei-Hügelkette (z ≈ -14.8..-17.5)
      [8.4, 1.05, -16.2, 1.28, 'round'],
      [12.4, 1.12, -15.6, 1.18, 'cypress'],
      [16.2, 1.22, -16.4, 1.36, 'round'],
      [20.2, 1.15, -15.4, 1.16, 'blossom'],
      // Flanken links & rechts des Dioramas für runde Stop-Motion-Rahmung
      [-13.0, 0.15, -4.4, 1.28, 'round'],
      [-12.4, 0.05, 1.8, 1.08, 'bush'],
      [20.6, 0.18, -2.4, 1.18, 'bush']
    ];
    for (let i = 0; i < landscapeTrees.length; i++) {
      const [tx, ty, tz, sc, style] = landscapeTrees[i];
      buildFeltTree(tx, ty, tz, sc, style, i);
    }

    // Kleine dekorative Blumen-Inseln entlang des Weges hinter dem Zaun
    const flowerIslands = [
      [8.6, -5.2], [11.4, -5.45], [14.2, -5.4], [16.9, -5.25], [12.8, -7.45]
    ];
    for (let i = 0; i < flowerIslands.length; i++) {
      const [ix, iz] = flowerIslands[i];
      const island = new THREE.Group();
      island.position.set(ix, -0.24, iz);
      const pad = new THREE.Mesh(
        puffGeo,
        i % 2 === 0 ? outdoorBushMatB : outdoorBushMatA
      );
      pad.scale.set(0.46, 0.16, 0.36);
      pad.position.y = 0.06;
      island.add(pad);
      for (let b = 0; b < 4; b++) {
        const a = (b / 4) * Math.PI * 2 + i * 0.7;
        const bl = new THREE.Mesh(bloomDotGeo, bloomColors[(i + b) % bloomColors.length]);
        bl.scale.setScalar(0.85);
        bl.position.set(Math.cos(a) * 0.24, 0.18 + (b % 2) * 0.04, Math.sin(a) * 0.18);
        island.add(bl);
        this.gardenBorderBlooms.push(bl);
      }
      setShadows(island, true, true);
      group.add(island);
    }

    this.root.add(group);
  }

  _buildLivingRoom() {
    const group = new THREE.Group();
    group.name = 'LivingRoom';

    // Honig-Holzdielenboden (x: -10..-1, z: -3.6..3.6) – eigene Material-Instanz für Zimmer-Stile
    const livingFloorMat = this.sharedMaterials.woodFloor.clone();
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.18, 7.2),
      livingFloorMat
    );
    floor.position.set(-5.5, -0.09, 0);
    floor.receiveShadow = true;
    group.add(floor);
    this._registerRoomStyleTarget('living', 'floors', livingFloorMat);

    // Hinweis: Bouclé-Teppich (`livingRug`), Plüsch-Couch (`plushCouch`), Bücherregal (`bookshelf`)
    // und Stehlampe (`floorLamp`) sind dynamische Start-Möbel und werden über `syncFurniture()` platziert.

    // Rückwand Wohnzimmer (x: -10..-1, y: 0..4.2, z: -3.6) – eigene Material-Instanz für Zimmer-Stile
    const livingWallMat = this.sharedMaterials.wallLiving.clone();
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.1, 4.25, 0.24),
      livingWallMat
    );
    backWall.position.set(-5.5, 2.125, -3.68);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    group.add(backWall);

    // Linke Wand (x: -10, y: 0..4.2, z: -3.6..3.6)
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 4.25, 7.4),
      livingWallMat
    );
    leftWall.position.set(-10.08, 2.125, 0);
    leftWall.receiveShadow = true;
    leftWall.castShadow = true;
    group.add(leftWall);
    this._registerRoomStyleTarget('living', 'walls', livingWallMat);

    // Holz-Sockelleisten (eigene Akzent-Instanz für Zimmer-Stile)
    const livingAccentMat = this.sharedMaterials.woodWarm.clone();
    const baseboardBack = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.2, 0.08),
      livingAccentMat
    );
    baseboardBack.position.set(-5.5, 0.1, -3.53);
    group.add(baseboardBack);

    const baseboardLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.2, 7.2),
      livingAccentMat
    );
    baseboardLeft.position.set(-9.94, 0.1, 0);
    group.add(baseboardLeft);
    this._registerRoomStyleTarget('living', 'accents', livingAccentMat);

    // Warmes Holzfenster links hinten (x: -8.2, y: 2.3, z: -3.55)
    group.add(this._buildLivingWindow(-8.25, 2.32, -3.54));

    // Gemütliche verbreiterte Fensterbank + gestreiftes Filzkissen zum Hinausschauen (x: -8.2, y: 1.24, z: -3.05)
    group.add(this._buildWindowPerch(-8.2, 1.24, -3.05));

    // Gerahmtes Blumenbild an der Wand über der Couch
    const frameGroup = new THREE.Group();
    frameGroup.position.set(-6.35, 2.75, -3.53);
    const frameOuter = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.96, 0.06),
      this.sharedMaterials.woodWarm
    );
    const artPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.8),
      new THREE.MeshStandardMaterial({ map: createBotanicalPaintingTexture(), roughness: 0.7 })
    );
    artPlane.position.z = 0.035;
    frameGroup.add(frameOuter, artPlane);
    setShadows(frameGroup, true, true);
    group.add(frameGroup);

    // Vertikale Katzen-Kletterwand: 2 Holz-Wandregale mit cremefarbener Filz-Auflage & Holz-Konsolen
    group.add(this._buildCatWallShelf(-4.85, 1.05, -3.12, 1.15, 0.55, 'shelf_low', '🪵 Unteres Wandregal'));
    group.add(this._buildCatWallShelf(-3.55, 1.62, -3.12, 1.2, 0.55, 'shelf_mid', '🪵 Hohes Wandregal'));

    // Interaktiver Aquarium-Fernseher (x: -3.6, y: 2.66, z: -3.45 – komfortabel über dem oberen Katzen-Wandregal!)
    this.tvGroup = this._buildAquariumTV(-3.6, 2.66, -3.45);
    group.add(this.tvGroup);

    // Gemütliche, begehbare Puppenhaus-Holztreppe (zentriert bei x = -2.20, Stufen von z = -1.10 nach z = -2.95)
    group.add(this._buildStaircase(-2.20, 0, -2.025));

    this.root.add(group);
  }

  _buildLivingWindow(x, y, z) {
    const win = new THREE.Group();
    win.position.set(x, y, z);

    // Himmel-Leuchtfläche hinter der Scheibe
    const skyMat = new THREE.MeshBasicMaterial({ color: '#ffefc7' });
    const skyBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.56), skyMat);
    skyBackdrop.position.z = 0.01;
    win.add(skyBackdrop);
    this.windowBackdrops.push(skyMat);

    // Holzrahmen außen
    const frameThick = 0.1;
    const frameDepth = 0.14;
    const topF = new THREE.Mesh(new THREE.BoxGeometry(1.76, frameThick, frameDepth), this.sharedMaterials.woodWarm);
    topF.position.set(0, 0.82, 0.04);
    const botF = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.28), this.sharedMaterials.woodWarm);
    botF.position.set(0, -0.82, 0.1);
    this._registerPetDropTarget(botF, {
      room: 'living',
      label: '🪟 Sonnige Fensterbank',
      kind: 'windowsill',
      spotId: 'windowsill',
      surfaceY: 1.48
    });
    const leftF = new THREE.Mesh(new THREE.BoxGeometry(frameThick, 1.72, frameDepth), this.sharedMaterials.woodWarm);
    leftF.position.set(-0.83, 0, 0.04);
    const rightF = new THREE.Mesh(new THREE.BoxGeometry(frameThick, 1.72, frameDepth), this.sharedMaterials.woodWarm);
    rightF.position.set(0.83, 0, 0.04);

    // Fenstersprossen
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.56, 0.07), this.sharedMaterials.woodLight);
    vBar.position.set(0, 0, 0.05);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.055, 0.07), this.sharedMaterials.woodLight);
    hBar.position.set(0, 0.06, 0.05);

    // Glasscheibe
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.54, 1.54), this.sharedMaterials.glass);
    glass.position.z = 0.04;

    win.add(topF, botF, leftF, rightF, vBar, hBar, glass);

    // Zwei weiche cremefarbene Stoff-Vorhänge links & rechts am Wohnzimmerfenster (Mockup-Detail!)
    const curtainMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f8f0e2', '#e4d4bc', false),
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      roughness: 0.94,
      emissive: '#3d3020',
      emissiveIntensity: 0.08
    });
    const tieMat = new THREE.MeshStandardMaterial({
      color: '#d4a36e',
      roughness: 0.85
    });

    // Holz-Gardinenstange mit kleinen runden Endkugeln
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 2.28, 10),
      this.sharedMaterials.woodDark
    );
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, 0.96, 0.14);
    win.add(rod);
    for (const side of [-1, 1]) {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), this.sharedMaterials.woodWarm);
      finial.position.set(side * 1.15, 0.96, 0.14);
      win.add(finial);

      // Sanft geraffter Falten-Vorhang aus weichen überlappenden Stoff-Falten
      const drape = new THREE.Group();
      drape.position.set(side * 0.88, 0.04, 0.15);
      const foldGeo = new THREE.CylinderGeometry(0.062, 0.088, 1.84, 10);
      for (let f = 0; f < 3; f++) {
        const fold = new THREE.Mesh(foldGeo, curtainMat);
        const fx = (f - 1) * 0.075 * side;
        const fz = (f === 1 ? 0.025 : 0.0);
        fold.position.set(fx, 0, fz);
        fold.scale.set(0.85, 1.0, 0.72);
        fold.rotation.z = side * (0.045 + f * 0.015);
        drape.add(fold);
      }
      // Kleines Raffband im unteren Drittel
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 6, 14), tieMat);
      tie.rotation.x = Math.PI / 2;
      tie.scale.set(1.25, 0.72, 1);
      tie.position.set(side * 0.04, -0.34, 0.015);
      drape.add(tie);
      win.add(drape);
    }

    // Blumen-Vase auf dem Sims (wie im Mockup!)
    const vase = new THREE.Group();
    vase.position.set(-0.35, -0.76, 0.14);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.12, 0.22, 14),
      this.sharedMaterials.ceramicCream
    );
    pot.position.y = 0.11;
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.016, 8, 12, Math.PI),
      this.sharedMaterials.ceramicCream
    );
    handle.position.set(0.1, 0.12, 0);
    handle.rotation.z = -Math.PI / 2;
    vase.add(pot, handle);

    const petalMat = new THREE.MeshStandardMaterial({ color: '#fffcf2', roughness: 0.7 });
    const centerMat = new THREE.MeshStandardMaterial({ color: '#f4c64b', roughness: 0.6 });
    const stemOffsets = [
      [-0.05, 0.34, 0.02],
      [0.04, 0.38, -0.02],
      [0.0, 0.32, 0.05],
      [-0.02, 0.36, -0.05]
    ];
    for (const [sx, sy, sz] of stemOffsets) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.16, 6), this.sharedMaterials.leafGreen);
      stem.position.set(sx * 0.6, sy - 0.08, sz * 0.6);
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), petalMat);
      bloom.scale.set(1, 0.55, 1);
      bloom.position.set(sx, sy, sz);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), centerMat);
      dot.position.set(sx, sy + 0.015, sz);
      vase.add(stem, bloom, dot);
    }
    win.add(vase);

    // Halbtransparente, ganz weiche goldene Sonnenstrahlen durchs Fenster
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#ffe6a3',
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    for (let i = 0; i < 2; i++) {
      const beam = new THREE.Mesh(new THREE.ConeGeometry(1.15 + i * 0.35, 4.4, 20, 1, true), beamMat);
      beam.position.set(0.55 + i * 0.25, -1.35, 1.85);
      beam.rotation.set(0.68, 0, -0.26);
      win.add(beam);
      this.sunbeams.push(beamMat);
    }

    setShadows(win, true, true);
    return win;
  }

  _buildWindowPerch(x, y, z) {
    // Verbreiterte hölzerne Fensterbank + weiches gestreiftes Filzkissen,
    // sodass die Kissen-Oberseite exakt bei (x, y, z) = (-8.2, 1.24, -3.05) liegt.
    const perch = new THREE.Group();
    perch.name = 'LivingWindowPerch';
    perch.position.set(x, y, z);

    // Durchgehende verbreiterte Holz-Fensterbank unter dem gesamten Fenster (hinter der Couch-Lehne)
    const mainBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 0.08, 0.48),
      this.sharedMaterials.woodWarm
    );
    mainBoard.position.set(-0.05, -0.13, -0.27);
    perch.add(mainBoard);

    // Gemütliche abgerundete Katzen-Aussichts-Verbreiterung links neben der Couch
    const bayShape = createRoundedRectShape(0.94, 0.52, 0.14);
    const bayGeo = new THREE.ExtrudeGeometry(bayShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.015,
      bevelSegments: 2
    });
    bayGeo.rotateX(Math.PI / 2);
    const bayBoard = new THREE.Mesh(bayGeo, this.sharedMaterials.woodWarm);
    bayBoard.position.set(-0.27, -0.095, -0.02);
    perch.add(bayBoard);

    // Zarte helle Frontkante als Holz-Profil
    const frontTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.86, 0.028, 0.03),
      this.sharedMaterials.woodLight
    );
    frontTrim.position.set(-0.05, -0.175, -0.04);
    perch.add(frontTrim);

    // Zwei gedrechselte/geschnitzte Wand-Konsolen (Halterungen) unter der Fensterbank
    for (const bx of [-0.72, 0.56]) {
      const wallPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.34, 0.06),
        this.sharedMaterials.woodDark
      );
      wallPlate.position.set(bx, -0.34, -0.47);
      const brace = new THREE.Mesh(
        new THREE.BoxGeometry(0.075, 0.075, 0.34),
        this.sharedMaterials.woodDark
      );
      brace.position.set(bx, -0.28, -0.34);
      brace.rotation.x = 0.62;
      perch.add(wallPlate, brace);
    }

    // Weiches kleines gestreiftes Filzkissen auf der Fensterbank (Oberkante y = 0 -> Welt y = 1.24)
    const cushionMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f5dfc0', '#df9b7a', true),
      bumpMap: this.feltBump,
      bumpScale: 0.034,
      roughness: 0.94
    });
    const cushionShape = createRoundedRectShape(0.68, 0.44, 0.14);
    const cushionGeo = new THREE.ExtrudeGeometry(cushionShape, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.025,
      bevelSegments: 4
    });
    cushionGeo.rotateX(Math.PI / 2);
    const cushion = new THREE.Mesh(cushionGeo, cushionMat);
    cushion.position.set(-0.14, -0.018, -0.01);
    this._registerClimbableSurface(cushion, 'living', { surfaceKind: 'windowPerch' });
    perch.add(cushion);

    // Sanft gewölbter Filz-Kern + zwei kleine gestickte Knöpfchen
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 10), cushionMat);
    crown.scale.set(1.38, 0.18, 0.88);
    crown.position.set(-0.14, -0.032, -0.01);
    this._registerClimbableSurface(crown, 'living', { surfaceKind: 'windowPerch' });
    perch.add(crown);

    const btnGeo = new THREE.SphereGeometry(0.02, 8, 6);
    for (const bx of [-0.27, -0.01]) {
      const btn = new THREE.Mesh(btnGeo, this.sharedMaterials.pillowCream);
      btn.scale.set(1, 0.55, 1);
      btn.position.set(bx, 0.002, -0.01);
      perch.add(btn);
    }

    setShadows(perch, true, true);
    this._registerPetDropTarget(perch, {
      room: 'living',
      label: '🪟 Sonnige Fensterbank',
      kind: 'windowsill',
      spotId: 'windowsill',
      surfaceY: 1.48
    });
    this._registerHoverTarget(perch, {
      id: 'windowPerch',
      icon: '🪟',
      title: 'Sonnige Fensterbank',
      category: 'Wohnzimmer',
      desc: 'Lieblingsplatz zum Beobachten der Schnurr-Allee'
    });
    return perch;
  }

  _buildLivingRug(x = 0, y = 0, z = 0) {
    // Dicker gewebter cremefarbener Bouclé-Teppich mit handgeknüpften Fransen, zentriert um (0, 0, 0)
    const rugGroup = new THREE.Group();
    rugGroup.name = 'LivingBoucleRug';
    rugGroup.position.set(x, y, z);

    const rugShape = new THREE.Shape();
    const rw = 4.4;
    const rd = 2.9;
    const rr = 0.42;
    rugShape.moveTo(-rw / 2 + rr, -rd / 2);
    rugShape.lineTo(rw / 2 - rr, -rd / 2);
    rugShape.quadraticCurveTo(rw / 2, -rd / 2, rw / 2, -rd / 2 + rr);
    rugShape.lineTo(rw / 2, rd / 2 - rr);
    rugShape.quadraticCurveTo(rw / 2, rd / 2, rw / 2 - rr, rd / 2);
    rugShape.lineTo(-rw / 2 + rr, rd / 2);
    rugShape.quadraticCurveTo(-rw / 2, rd / 2, -rw / 2, rd / 2 - rr);
    rugShape.lineTo(-rw / 2, -rd / 2 + rr);
    rugShape.quadraticCurveTo(-rw / 2, -rd / 2, -rw / 2 + rr, -rd / 2);

    const rugGeo = new THREE.ExtrudeGeometry(rugShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.025,
      bevelSegments: 3
    });
    rugGeo.rotateX(Math.PI / 2);
    const rugMesh = new THREE.Mesh(rugGeo, this.sharedMaterials.rugCream);
    rugMesh.position.set(0, 0.045, 0);
    rugMesh.castShadow = false;
    rugMesh.receiveShadow = true;
    rugGroup.add(rugMesh);

    // Feine handgeknüpfte Teppichfransen an beiden Schmalseiten des Bouclé-Teppichs (Mockup-Detail!)
    const fringeMat = new THREE.MeshStandardMaterial({
      color: '#efe1c9',
      bumpMap: this.feltBump,
      bumpScale: 0.02,
      roughness: 0.95
    });
    const fringeGeo = new THREE.CapsuleGeometry(0.014, 0.14, 4, 6);
    fringeGeo.rotateZ(Math.PI / 2);
    const fringeCount = 19;
    for (const side of [-1, 1]) {
      for (let i = 0; i < fringeCount; i++) {
        const frac = i / (fringeCount - 1);
        const fz = -1.08 + frac * 2.16;
        const jitterX = ((i * 37) % 5 - 2) * 0.008;
        const jitterRot = ((i * 53) % 7 - 3) * 0.032;
        const strand = new THREE.Mesh(fringeGeo, fringeMat);
        strand.position.set(side * (rw * 0.5 + 0.075) + jitterX, 0.017, fz);
        strand.rotation.y = jitterRot;
        strand.scale.x = 0.92 + ((i * 19) % 4) * 0.06;
        strand.castShadow = false;
        strand.receiveShadow = true;
        rugGroup.add(strand);
      }
    }

    return rugGroup;
  }

  _buildPlushCouch(x = 0, y = 0, z = 0) {
    const couch = new THREE.Group();
    couch.name = 'PlushCouch';
    couch.position.set(x, y, z);
    const climbSurfaces = [];

    // Gedrechselte Holzfüßchen
    const legGeo = new THREE.CylinderGeometry(0.06, 0.045, 0.22, 10);
    for (const lx of [-1.18, 1.18]) {
      for (const lz of [-0.42, 0.42]) {
        const leg = new THREE.Mesh(legGeo, this.sharedMaterials.woodWarm);
        leg.position.set(lx, 0.11, lz);
        couch.add(leg);
      }
    }

    // Basis-Rahmen & dicke Plüsch-Sitzpolster
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.34, 1.12), this.sharedMaterials.couchBlue);
    base.position.set(0, 0.38, 0);
    couch.add(base);

    for (const cx of [-0.6, 0.6]) {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 0.96), this.sharedMaterials.couchBlue);
      cushion.position.set(cx, 0.64, 0.08);
      climbSurfaces.push(cushion);
      couch.add(cushion);
    }

    // Weiche, leicht gerundete Rückenlehne
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.34), this.sharedMaterials.couchBlue);
    back.position.set(0, 0.98, -0.42);
    const backTop = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.58, 14), this.sharedMaterials.couchBlue);
    backTop.rotation.z = Math.PI / 2;
    backTop.position.set(0, 1.44, -0.42);
    climbSurfaces.push(back, backTop);
    couch.add(back, backTop);

    // Flauschige runde Armlehnen
    for (const side of [-1, 1]) {
      const armBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 1.08), this.sharedMaterials.couchBlue);
      armBase.position.set(side * 1.24, 0.66, 0.02);
      const armRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.08, 14), this.sharedMaterials.couchBlue);
      armRoll.rotation.x = Math.PI / 2;
      armRoll.position.set(side * 1.24, 0.96, 0.02);
      climbSurfaces.push(armBase, armRoll);
      couch.add(armBase, armRoll);
    }

    // Cremefarbenes Kissen links & warmes Senfgelb-Kissen rechts (in die hinteren Ecken geschoben, damit Tiere frei auf den Sitzpolstern kuscheln können!)
    const pillow1 = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), this.sharedMaterials.pillowCream);
    pillow1.scale.set(1.12, 0.9, 0.42);
    pillow1.position.set(-0.96, 1.00, -0.22);
    pillow1.rotation.set(-0.24, 0.34, 0.14);

    const pillow2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), this.sharedMaterials.pillowOchre);
    pillow2.scale.set(1.08, 0.88, 0.42);
    pillow2.position.set(0.96, 1.00, -0.22);
    pillow2.rotation.set(-0.22, -0.34, -0.12);
    couch.add(pillow1, pillow2);

    // Übergeworfene blaue Strickdecke mit Fransen (Oberkante exakt bei y = 0.805!)
    const blanketSeat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.046, 0.72), this.sharedMaterials.blanketBlue);
    blanketSeat.position.set(0.62, 0.782, 0.2);
    blanketSeat.rotation.y = -0.08;
    climbSurfaces.push(blanketSeat);
    const blanketDrape = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.52, 0.1), this.sharedMaterials.blanketBlue);
    blanketDrape.position.set(0.64, 0.52, 0.56);
    blanketDrape.rotation.set(0.14, -0.08, 0);
    couch.add(blanketSeat, blanketDrape);

    // Kleine Strick-Fransen am Deckenrand
    const fringeGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.11, 6);
    for (let i = -3; i <= 3; i++) {
      const f = new THREE.Mesh(fringeGeo, this.sharedMaterials.blanketBlue);
      f.position.set(0.64 + i * 0.11, 0.24, 0.61);
      couch.add(f);
    }

    couch.userData._climbSurfaces = climbSurfaces;
    setShadows(couch, true, true);
    return couch;
  }

  _buildCatWallShelf(x, y, z, width = 1.15, depth = 0.55, spotId = 'shelf_low', label = '🪵 Katzen-Wandregal') {
    // Holz-Wandregal mit cremefarbener Filz-Auflage & Holz-Konsolen;
    // Oberkante der Filz-Auflage liegt exakt bei Welt-Y = y!
    const shelf = new THREE.Group();
    shelf.name = 'CatWallShelf';
    shelf.position.set(x, y, z);

    // Abgerundetes warmes Holz-Brett (Oberkante bei -0.032)
    const plankShape = createRoundedRectShape(width, depth, 0.09);
    const plankGeo = new THREE.ExtrudeGeometry(plankShape, {
      depth: 0.058,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.012,
      bevelSegments: 2
    });
    plankGeo.rotateX(Math.PI / 2);
    const plank = new THREE.Mesh(plankGeo, this.sharedMaterials.woodWarm);
    plank.position.set(0, -0.038, 0);
    this._registerClimbableSurface(plank, 'living', { surfaceKind: 'catShelf' });
    shelf.add(plank);

    // Wand-Abschlussleiste bündig bis zur Wohnzimmer-Rückwand (z = -3.56 => local z = -3.56 - z)
    const wallOffsetZ = -3.56 - z;
    const cleatDepth = Math.max(0.08, (-depth * 0.5) - wallOffsetZ + 0.04);
    const wallCleat = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.08, 0.09, cleatDepth),
      this.sharedMaterials.woodDark
    );
    wallCleat.position.set(0, -0.078, wallOffsetZ + cleatDepth * 0.5);
    shelf.add(wallCleat);

    // Zwei geschnitzte Holz-Konsolen (Wandplatte + schräge Stützstrebe)
    const braceOffsets = [-width * 0.34, width * 0.34];
    for (const bx of braceOffsets) {
      const wallPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.075, 0.32, 0.055),
        this.sharedMaterials.woodDark
      );
      wallPlate.position.set(bx, -0.24, wallOffsetZ + 0.028);

      const brace = new THREE.Mesh(
        new THREE.BoxGeometry(0.068, 0.068, 0.38),
        this.sharedMaterials.woodDark
      );
      brace.position.set(bx, -0.21, wallOffsetZ + 0.2);
      brace.rotation.x = 0.68;

      const knob = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 6),
        this.sharedMaterials.woodWarm
      );
      knob.position.set(bx, -0.39, wallOffsetZ + 0.04);
      shelf.add(wallPlate, brace, knob);
    }

    // Weiche cremefarbene Filz-Auflage oben (Oberkante exakt bei local y = 0 -> Welt y!)
    const padShape = createRoundedRectShape(width - 0.1, depth - 0.09, 0.08);
    const padGeo = new THREE.ExtrudeGeometry(padShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.014,
      bevelSegments: 3
    });
    padGeo.rotateX(Math.PI / 2);
    const feltPad = new THREE.Mesh(padGeo, this.sharedMaterials.pillowCream);
    feltPad.position.set(0, -0.012, 0.01);
    this._registerClimbableSurface(feltPad, 'living', { surfaceKind: 'catShelf' });
    shelf.add(feltPad);

    // Feine dekorative Filz-Steppknöpfe als handgemachtes Stop-Motion-Detail
    const stitchGeo = new THREE.SphereGeometry(0.016, 8, 6);
    for (const sx of [-width * 0.24, 0, width * 0.24]) {
      const btn = new THREE.Mesh(stitchGeo, this.sharedMaterials.woodLight);
      btn.scale.set(1, 0.45, 1);
      btn.position.set(sx, 0.001, 0.01);
      shelf.add(btn);
    }

    setShadows(shelf, true, true);
    this._registerPetDropTarget(shelf, {
      room: 'living',
      label,
      kind: 'wallShelf',
      spotId,
      surfaceY: y
    });
    this._registerHoverTarget(shelf, {
      id: 'catWallShelf',
      icon: '🪵',
      title: 'Katzen-Wandregal',
      category: 'Kletterwand',
      desc: 'Kletter-Aussichtspunkt – locke Katzen mit dem Lichtpunkt hoch!'
    });
    return shelf;
  }

  _buildBookshelf(x, y, z) {
    const shelf = new THREE.Group();
    shelf.position.set(x, y, z);
    shelf.rotation.y = Math.PI / 2; // Steht an der linken Wand, schaut ins Wohnzimmer (+X)

    const w = 1.68;
    const h = 2.08;
    const d = 0.68;

    // Stabiler Korpus bündig an der linken Wand (x = -9.42 -> Rückseite bei -9.76, Vorderkante bei -9.08)
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), this.sharedMaterials.woodDark);
    back.position.set(0, h / 2, -d / 2 - 0.04);
    const leftSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, d), this.sharedMaterials.woodWarm);
    leftSide.position.set(-w / 2 + 0.04, h / 2, 0);
    const rightSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, d), this.sharedMaterials.woodWarm);
    rightSide.position.set(w / 2 - 0.04, h / 2, 0);
    shelf.add(back, leftSide, rightSide);

    const boardYs = [0.12, 0.76, 1.4];
    for (const by of boardYs) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.07, d + 0.04), this.sharedMaterials.woodWarm);
      board.position.set(0, by, 0);
      shelf.add(board);
    }

    // Großzügige abgerundete Deckplatte als gemütliche Katzen-Aussichtsfläche bis x ≈ -8.62 (deckt x: -8.95, y: 2.12, z: -1.15 sauber ab!)
    const topShape = createRoundedRectShape(w + 0.1, d + 0.34, 0.12);
    const topGeo = new THREE.ExtrudeGeometry(topShape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.014,
      bevelSegments: 2
    });
    topGeo.rotateX(Math.PI / 2);
    const topBoard = new THREE.Mesh(topGeo, this.sharedMaterials.woodWarm);
    topBoard.position.set(0, 2.085, 0.14);
    shelf.add(topBoard);

    // Weiches cremefarbenes Filz-Deckchen oben auf der freien Aussichtsfläche (Oberkante exakt y ≈ 2.12!)
    const matShape = createRoundedRectShape(1.06, 0.78, 0.12);
    const matGeo = new THREE.ExtrudeGeometry(matShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.014,
      bevelSegments: 3
    });
    matGeo.rotateX(Math.PI / 2);
    const lookoutBlanket = new THREE.Mesh(
      matGeo,
      new THREE.MeshStandardMaterial({
        map: createFeltTexture('#f5ead6', '#e4d2b4', true),
        bumpMap: this.feltBump,
        bumpScale: 0.036,
        roughness: 0.94
      })
    );
    lookoutBlanket.position.set(0.14, 2.11, 0.19);
    shelf.add(lookoutBlanket);
    shelf.userData._climbSurfaces = [topBoard, lookoutBlanket];

    // Bunte Bücher in den 3 Fächern
    const bookColors = ['#5b7ea1', '#c76d53', '#e0a94c', '#749e74', '#9e6b83', '#d8b48c', '#67899c'];
    const rows = [0.16, 0.8, 1.44];
    let colorIdx = 0;
    for (let r = 0; r < rows.length; r++) {
      let curX = -0.68;
      const count = r === 1 ? 6 : 8;
      for (let i = 0; i < count; i++) {
        const bw = 0.08 + ((i + r) % 3) * 0.025;
        const bh = 0.34 + ((i * 2 + r) % 3) * 0.07;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, 0.32),
          new THREE.MeshStandardMaterial({
            color: bookColors[colorIdx++ % bookColors.length],
            roughness: 0.78
          })
        );
        book.position.set(curX + bw / 2, rows[r] + bh / 2, 0.08);
        if (i === count - 1 && r === 0) {
          book.rotation.z = -0.22;
          book.position.x += 0.06;
        }
        shelf.add(book);
        curX += bw + 0.015;
      }
    }

    // Kleiner Keramiktopf im mittleren Fach
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), this.sharedMaterials.ceramicCream);
    pot.scale.set(1.1, 0.82, 1.1);
    pot.position.set(0.42, 1.56, 0.08);
    shelf.add(pot);

    // Hängepflanze ganz an der vorderen/südlichen Ecke (hält den Katzen-Aussichtsplatz in der Mitte & hinten komplett frei!)
    const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.095, 0.2, 12), this.sharedMaterials.terracotta);
    plantPot.position.set(-0.62, 2.2, 0.16);
    shelf.add(plantPot);

    const leafGeo = new THREE.SphereGeometry(0.06, 8, 6);
    for (let v = 0; v < 3; v++) {
      const vx = -0.7 + v * 0.08;
      const len = 5 + (v % 2) * 2;
      for (let j = 0; j < len; j++) {
        const leaf = new THREE.Mesh(
          leafGeo,
          j % 2 === 0 ? this.sharedMaterials.leafGreen : this.sharedMaterials.leafLight
        );
        leaf.scale.set(1.1, 0.45, 0.8);
        leaf.position.set(
          vx + Math.sin(j * 0.9 + v) * 0.06,
          2.26 - j * 0.13,
          0.32 + Math.cos(j * 0.7) * 0.05
        );
        leaf.rotation.set(0.4, v * 0.5, Math.sin(j) * 0.4);
        shelf.add(leaf);
      }
    }

    setShadows(shelf, true, true);
    return shelf;
  }

  _buildFloorLamp(x = 0, y = 0, z = 0) {
    const lamp = new THREE.Group();
    lamp.name = 'FloorLamp';
    lamp.position.set(x, y, z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 16), this.sharedMaterials.woodDark);
    base.position.y = 0.04;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 2.08, 10), this.sharedMaterials.woodWarm);
    pole.position.y = 1.08;

    // Rein emissives warmes Lampenschirm-Material (keine dynamischen PointLights!)
    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#fff0d2',
      emissive: '#ffbe66',
      emissiveIntensity: 0.28,
      roughness: 0.82,
      side: THREE.DoubleSide
    });
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.34, 0.44, 18, 1, true),
      shadeMat
    );
    shade.position.y = 2.18;

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#fff4c8' })
    );
    bulb.position.y = 2.12;

    lamp.add(base, pole, shade, bulb);
    lamp.userData._shadeMat = shadeMat;
    setShadows(lamp, true, true);
    return lamp;
  }

  _buildAquariumTV(x, y, z) {
    const tv = new THREE.Group();
    tv.name = 'AquariumTV';
    tv.position.set(x, y, z);

    // Gemütliches Retro-Holzgehäuse
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.74, 1.18, 0.24), this.sharedMaterials.woodWarm);
    tv.add(cabinet);

    // Dunkler Innenrahmen
    const recess = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.94, 0.16),
      new THREE.MeshStandardMaterial({ color: '#1b354a', roughness: 0.5 })
    );
    recess.position.z = 0.06;
    tv.add(recess);

    // Leuchtender Aquarium-Hintergrund
    this.tvScreenMat = new THREE.MeshStandardMaterial({
      color: '#1e88b8',
      emissive: '#22a6de',
      emissiveIntensity: 0.72,
      roughness: 0.25
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.9), this.tvScreenMat);
    screen.position.z = 0.145;
    tv.add(screen);

    // Aquarium-Innenleben (nur sichtbar wenn TV an ist)
    this.tvContentGroup = new THREE.Group();
    this.tvContentGroup.position.z = 0.175;
    tv.add(this.tvContentGroup);

    // Sandboden & grüne Algen
    const sand = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.11, 0.05),
      new THREE.MeshStandardMaterial({ color: '#e6c88a', roughness: 0.9 })
    );
    sand.position.set(0, -0.39, 0);
    this.tvContentGroup.add(sand);

    const kelpMat = new THREE.MeshStandardMaterial({
      color: '#4ec47d',
      emissive: '#1e6e42',
      emissiveIntensity: 0.35
    });
    for (const kx of [-0.52, -0.36, 0.42, 0.56]) {
      const kelp = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.28, 4, 6), kelpMat);
      kelp.position.set(kx, -0.22, 0);
      this.tvContentGroup.add(kelp);
    }

    // 4 niedliche animierte 3D-Fische
    const fishPalette = ['#ff8547', '#ffd147', '#ff6e9c', '#7ef2c8'];
    for (let i = 0; i < fishPalette.length; i++) {
      const fish = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: fishPalette[i],
        emissive: fishPalette[i],
        emissiveIntensity: 0.35,
        roughness: 0.35
      });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), mat);
      body.scale.set(1.35, 0.85, 0.55);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 6), mat);
      tail.rotation.z = -Math.PI / 2;
      tail.position.x = -0.09;
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.014, 6, 6),
        new THREE.MeshBasicMaterial({ color: '#111111' })
      );
      eye.position.set(0.045, 0.015, 0.032);
      fish.add(body, tail, eye);
      this.tvContentGroup.add(fish);

      this.tvFish.push({
        mesh: fish,
        tail,
        speed: 0.7 + i * 0.22,
        phase: i * 1.7,
        ampX: 0.48 - i * 0.05,
        baseY: -0.14 + i * 0.14,
        ampY: 0.08 + (i % 2) * 0.04
      });
    }

    // Aufsteigende Luftbläschen
    const bubbleMat = new THREE.MeshBasicMaterial({
      color: '#d9f8ff',
      transparent: true,
      opacity: 0.72
    });
    const bubbleGeo = new THREE.SphereGeometry(0.018, 8, 8);
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Mesh(bubbleGeo, bubbleMat);
      const bx = -0.5 + (i % 4) * 0.32;
      b.position.set(bx, -0.35 + (i * 0.11), 0.01);
      this.tvContentGroup.add(b);
      this.tvBubbles.push({
        mesh: b,
        baseX: bx,
        speed: 0.26 + (i % 3) * 0.09,
        phase: i * 1.1
      });
    }

    // Scheibe davor
    const tvGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.92), this.sharedMaterials.glass);
    tvGlass.position.z = 0.21;
    tv.add(tvGlass);

    // Kleiner Power-Knopf unten rechts
    this.tvLedMat = new THREE.MeshBasicMaterial({ color: '#6df593' });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), this.tvLedMat);
    led.position.set(0.72, -0.49, 0.13);
    tv.add(led);

    setShadows(tv, true, true);
    tagTree(tv, { interact: 'tv' });
    this._registerHoverTarget(tv, {
      id: 'aquariumTv',
      icon: '📺',
      title: 'Aquarium-TV',
      category: 'Interaktiv',
      desc: 'Klicken zum Umschalten – fesselt neugierige Blicke',
      interact: 'tv'
    });
    return tv;
  }

  _registerHoverTarget(obj, info) {
    if (!obj || !info) return obj;
    tagTree(obj, { hoverInfo: { ...info } });
    if (!this.hoverTargets.includes(obj)) {
      this.hoverTargets.push(obj);
    }
    return obj;
  }

  _registerClimbableSurface(mesh, room = 'living', extra = null) {
    if (!mesh) return mesh;
    mesh.userData = {
      ...mesh.userData,
      surfaceRoom: room,
      climbSurface: true,
      ...(extra || {})
    };
    this.climbableSurfaceMeshes.push(mesh);
    return mesh;
  }

  _registerPetDropTarget(obj, petDrop) {
    if (!obj || !petDrop) return obj;
    const payload = { ...petDrop };
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData = {
          ...child.userData,
          petDrop: { ...payload }
        };
        if (!this.petDropStaticMeshes.includes(child)) {
          this.petDropStaticMeshes.push(child);
        }
      }
    });
    return obj;
  }

  _buildStaircase(x = -2.20, y = 0, z = -2.025) {
    const stairs = new THREE.Group();
    stairs.name = 'DollhouseStaircase';
    stairs.position.set(x, y, z);

    const stepCount = 12;
    const totalH = 4.35;
    const width = 1.02;
    const treadDepth = 0.34;
    const treadThick = 0.075;
    const startWorldZ = -1.10;
    const endWorldZ = -2.95;
    const runZ = Math.abs(endWorldZ - startWorldZ); // 1.85m

    const treadGeo = new THREE.BoxGeometry(width, treadThick, treadDepth);
    const runnerGeo = new THREE.BoxGeometry(0.62, 0.016, 0.24);
    const rodGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.68, 6);
    rodGeo.rotateZ(Math.PI / 2);

    // 12 begehbare Holzstufen von vorne (worldZ = -1.10) sanft nach hinten (worldZ = -2.95) hoch zum Dachboden (y = 4.35)
    for (let i = 0; i < stepCount; i++) {
      const topY = (i + 1) * (totalH / 13);
      const worldZ = startWorldZ + (i / 11) * (endWorldZ - startWorldZ);
      const localZ = worldZ - z;

      const tread = new THREE.Mesh(
        treadGeo,
        i % 2 === 0 ? this.sharedMaterials.woodWarm : this.sharedMaterials.woodLight
      );
      tread.position.set(0, topY - treadThick / 2, localZ);
      this._registerClimbableSurface(tread, 'living', { surfaceKind: 'stairs', stepIndex: i });
      stairs.add(tread);

      // Weicher cremefarbener Filz-Läuferstreifen + kleine Messing-Treppenstange für Puppenhaus-Ästhetik
      const runner = new THREE.Mesh(runnerGeo, this.sharedMaterials.pillowCream);
      runner.position.set(0, topY + 0.008, localZ + 0.01);
      this._registerClimbableSurface(runner, 'living', { surfaceKind: 'stairs', stepIndex: i });
      stairs.add(runner);

      const rod = new THREE.Mesh(rodGeo, this.sharedMaterials.brass);
      rod.position.set(0, topY + 0.012, localZ - 0.11);
      stairs.add(rod);
    }

    // Zwei stabile dunkelbraune Treppenwangen links & rechts (sx = ±0.54) mit exaktem Neigungswinkel atan2(1.85, 4.35)
    const stairAngle = Math.atan2(runZ, totalH);
    const stringerLen = Math.hypot(totalH, runZ);
    const midLocalZ = (startWorldZ + endWorldZ) * 0.5 - z;
    const botLocalZ = startWorldZ - z;
    const topLocalZ = endWorldZ - z;

    const stringerGeo = new THREE.BoxGeometry(0.075, stringerLen, 0.30);
    const finialGeo = new THREE.SphereGeometry(0.052, 10, 8);
    const botPostGeo = new THREE.CylinderGeometry(0.036, 0.044, 0.72, 8);
    const topPostGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.62, 8);

    // Geländer verbindet bottom (botLocalZ + 0.02, y = 0.70) mit oberer Dachboden-Brüstung (topLocalZ, y = totalH + 0.58 = 4.93)
    const railBotY = 0.70;
    const railTopY = totalH + 0.58;
    const railBotZ = botLocalZ + 0.02;
    const railTopZ = topLocalZ;
    const railDy = railTopY - railBotY;
    const railDz = Math.abs(railTopZ - railBotZ);
    const railLen = Math.hypot(railDy, railDz);
    const railAngle = Math.atan2(railDz, railDy);
    const handrailGeo = new THREE.CylinderGeometry(0.032, 0.032, railLen, 10);

    for (const sx of [-0.54, 0.54]) {
      const stringer = new THREE.Mesh(stringerGeo, this.sharedMaterials.woodDark);
      stringer.position.set(sx, totalH / 2 - 0.06, midLocalZ);
      stringer.rotation.x = -stairAngle;
      stairs.add(stringer);

      // Unterer & oberer Geländerpfosten mit kleiner Holz-Kugelspitze
      const postBot = new THREE.Mesh(botPostGeo, this.sharedMaterials.woodDark);
      postBot.position.set(sx, 0.36, railBotZ);
      const capBot = new THREE.Mesh(finialGeo, this.sharedMaterials.woodWarm);
      capBot.position.set(sx, 0.74, railBotZ);

      const postTop = new THREE.Mesh(topPostGeo, this.sharedMaterials.woodDark);
      postTop.position.set(sx, totalH + 0.29, railTopZ);
      const capTop = new THREE.Mesh(finialGeo, this.sharedMaterials.woodWarm);
      capTop.position.set(sx, totalH + 0.62, railTopZ);

      // Durchgehender Handlauf links & rechts
      const handrail = new THREE.Mesh(handrailGeo, this.sharedMaterials.woodDark);
      handrail.position.set(sx, (railBotY + railTopY) * 0.5, (railBotZ + railTopZ) * 0.5);
      handrail.rotation.x = -railAngle;

      stairs.add(postBot, capBot, postTop, capTop, handrail);

      // 5 gedrechselte Geländer-Sprossen zwischen Wange & Handlauf
      const balusterCount = 5;
      for (let b = 1; b <= balusterCount; b++) {
        const frac = b / (balusterCount + 1);
        const bz = railBotZ + (railTopZ - railBotZ) * frac;
        const bBotY = 0.16 + (totalH - 0.18) * frac;
        const bTopY = railBotY + (railTopY - railBotY) * frac;
        const bHeight = Math.max(0.25, bTopY - bBotY);
        const baluster = new THREE.Mesh(
          new THREE.CylinderGeometry(0.017, 0.02, bHeight, 8),
          this.sharedMaterials.woodWarm
        );
        baluster.position.set(sx, (bBotY + bTopY) * 0.5, bz);
        stairs.add(baluster);
      }
    }

    setShadows(stairs, true, true);
    this._registerHoverTarget(stairs, {
      id: 'staircase',
      icon: '🪜',
      title: 'Holztreppe zum Dachboden',
      category: 'Wohnzimmer',
      desc: '12 Stufen mit Filzläufern hinauf zum Kuschel-Dachboden'
    });
    return stairs;
  }

  _buildArchedWall({ depth = 7.2, height = 4.25, archCenterZ = 0.2, archWidth = 2.7, archHeight = 2.85, thickness = 0.26, wallMat, trimMat = null }) {
    const halfD = depth / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-halfD, 0);
    shape.lineTo(halfD, 0);
    shape.lineTo(halfD, height);
    shape.lineTo(-halfD, height);
    shape.closePath();

    // Großer runder Bogen als Loch
    const r = archWidth / 2;
    const straightH = Math.max(0.4, archHeight - r);
    const hole = new THREE.Path();
    hole.moveTo(archCenterZ - r, 0);
    hole.lineTo(archCenterZ - r, straightH);
    hole.absarc(archCenterZ, straightH, r, Math.PI, 0, true);
    hole.lineTo(archCenterZ + r, 0);
    hole.closePath();
    shape.holes.push(hole);

    const wallGeo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false
    });
    // Wand entlang Z ausrichten, Extrusion entlang X
    wallGeo.rotateY(Math.PI / 2);
    wallGeo.translate(-thickness / 2, 0, 0);

    const group = new THREE.Group();
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    group.add(wallMesh);

    // Holz-Bogenverkleidung (Pfosten + runder Holzbogen)
    const archWoodMat = trimMat || this.sharedMaterials.woodWarm;
    const trimDepth = thickness + 0.06;
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(trimDepth, straightH, 0.12),
        archWoodMat
      );
      post.position.set(0, straightH / 2, -(archCenterZ + side * r));
      group.add(post);
    }

    const archTrim = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.075, 10, 28, Math.PI),
      archWoodMat
    );
    archTrim.rotation.y = Math.PI / 2;
    archTrim.position.set(0, straightH, -archCenterZ);
    group.add(archTrim);

    // Hinweis: rotateY(PI/2) bildet Shape-X auf -Z ab; wir spiegeln Z-Koordinate des Lochs konsistent
    // Daher drehen wir die Gruppe um Y=PI damit archCenterZ direkt auf +Z liegt!
    group.rotation.y = Math.PI;
    setShadows(group, true, true);
    return group;
  }

  _buildPartitionArch() {
    // Trennwand zwischen Wohnzimmer & Küche bei x = -1.0 (Portal z = 0.2) mit eigenem Cutaway-Material
    const cutWallMat = this.sharedMaterials.wallLiving.clone();
    cutWallMat.transparent = true;
    cutWallMat.opacity = 1.0;
    const cutTrimMat = this.sharedMaterials.woodWarm.clone();
    cutTrimMat.transparent = true;
    cutTrimMat.opacity = 1.0;
    this.cutawayWalls.livingKitchen.push(cutWallMat, cutTrimMat);
    this._registerRoomStyleTarget('living', 'walls', cutWallMat);
    this._registerRoomStyleTarget('living', 'accents', cutTrimMat);

    const partition = this._buildArchedWall({
      depth: 7.2,
      height: 4.25,
      archCenterZ: 0.2,
      archWidth: 2.7,
      archHeight: 2.95,
      thickness: 0.26,
      wallMat: cutWallMat,
      trimMat: cutTrimMat
    });
    partition.position.set(-1.0, 0, 0);
    this.root.add(partition);
  }

  _buildKitchen() {
    const group = new THREE.Group();
    group.name = 'Kitchen';

    // Creme/Terrakotta-Fliesenboden (x: -1..6.5, z: -3.6..3.6) – eigene Material-Instanz
    const kitchenFloorMat = this.sharedMaterials.kitchenTile.clone();
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 0.18, 7.2),
      kitchenFloorMat
    );
    floor.position.set(2.75, -0.09, 0);
    floor.receiveShadow = true;
    group.add(floor);
    this._registerRoomStyleTarget('kitchen', 'floors', kitchenFloorMat);

    // Küchen-Rückwand (x: -1..6.5, z: -3.68) – eigene Material-Instanz
    const kitchenWallMat = this.sharedMaterials.wallKitchen.clone();
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 4.25, 0.24),
      kitchenWallMat
    );
    backWall.position.set(2.75, 2.125, -3.68);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    group.add(backWall);
    this._registerRoomStyleTarget('kitchen', 'walls', kitchenWallMat);

    // Landhaus-Küchenzeile entlang der Rückwand (mit durchgehendem Sockel sauber bis y = 0 geerdet)
    const counter = new THREE.Group();
    counter.position.set(2.75, 0, -3.12);

    // Durchgehender dunkler Holz-Sockel fest auf/im Fliesenboden (keine Schwebe-Lücke in Nahaufnahmen!)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(6.34, 0.14, 0.8),
      this.sharedMaterials.woodDark
    );
    plinth.position.set(0, 0.05, -0.01);
    counter.add(plinth);

    const cabinets = new THREE.Mesh(
      new THREE.BoxGeometry(6.32, 0.86, 0.84),
      this.sharedMaterials.sageCabinet
    );
    cabinets.position.y = 0.54;
    counter.add(cabinets);

    // Holz-Arbeitsplatte
    const worktop = new THREE.Mesh(
      new THREE.BoxGeometry(6.46, 0.09, 0.94),
      this.sharedMaterials.woodWarm
    );
    worktop.position.y = 1.0;
    this._registerPetDropTarget(worktop, {
      room: 'kitchen',
      label: '🍳 Küchenzeile',
      kind: 'kitchenCounter',
      spotId: 'kitchenCounter',
      surfaceY: 1.045
    });
    this._registerPetDropTarget(cabinets, {
      room: 'kitchen',
      label: '🍳 Küchenzeile',
      kind: 'kitchenCounter',
      spotId: 'kitchenCounter',
      surfaceY: 1.045
    });
    counter.add(worktop);

    // Schranktüren & kleine Messinggriffe
    const doorMat = new THREE.MeshStandardMaterial({ color: '#8ba68a', roughness: 0.65 });
    for (let i = 0; i < 6; i++) {
      const dx = -2.55 + i * 1.02;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.72, 0.04), doorMat);
      door.position.set(dx, 0.54, 0.43);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), this.sharedMaterials.brass);
      knob.position.set(dx + (i % 2 === 0 ? 0.3 : -0.3), 0.62, 0.47);
      counter.add(door, knob);
    }

    // Durchgehende Küchen-Sockelleiste an der Rückwand bis y = 0
    const kitchenAccentMat = this.sharedMaterials.woodWarm.clone();
    const kitchenBaseboard = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 0.18, 0.08),
      kitchenAccentMat
    );
    kitchenBaseboard.position.set(2.75, 0.08, -3.53);
    kitchenBaseboard.receiveShadow = true;
    group.add(kitchenBaseboard);
    this._registerRoomStyleTarget('kitchen', 'accents', kitchenAccentMat);

    // Kleines Waschbecken & Wasserhahn
    const sink = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.06, 0.54),
      this.sharedMaterials.ceramicCream
    );
    sink.position.set(-0.2, 1.04, 0);
    const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.28, 8), this.sharedMaterials.brass);
    faucetStem.position.set(-0.2, 1.18, -0.26);
    const faucetArc = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 12, Math.PI), this.sharedMaterials.brass);
    faucetArc.rotation.y = Math.PI / 2;
    faucetArc.position.set(-0.2, 1.32, -0.17);
    counter.add(sink, faucetStem, faucetArc);

    // Bunte Vorratsgläser & Leckerli-Keksglas auf der Arbeitsplatte
    const jarSpecs = [
      { x: -2.45, h: 0.28, r: 0.1, color: '#e8a258' },
      { x: -2.18, h: 0.22, r: 0.085, color: '#d96b6b' },
      { x: -1.94, h: 0.26, r: 0.09, color: '#8ec478' },
      { x: 1.55, h: 0.34, r: 0.14, color: '#d49a52', isTreatJar: true }, // Leckerli-Keksglas
      { x: 2.05, h: 0.24, r: 0.09, color: '#7db4c9' }
    ];
    for (const j of jarSpecs) {
      const glassBody = new THREE.Mesh(
        new THREE.CylinderGeometry(j.r, j.r, j.h, 14),
        this.sharedMaterials.glass
      );
      glassBody.position.set(j.x, 1.05 + j.h / 2, -0.05);
      const fill = new THREE.Mesh(
        new THREE.CylinderGeometry(j.r * 0.82, j.r * 0.82, j.h * 0.72, 12),
        new THREE.MeshStandardMaterial({ color: j.color, roughness: 0.75 })
      );
      fill.position.set(j.x, 1.05 + j.h * 0.38, -0.05);
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(j.r * 1.05, j.r * 1.05, 0.05, 14),
        this.sharedMaterials.woodWarm
      );
      lid.position.set(j.x, 1.05 + j.h + 0.025, -0.05);
      counter.add(glassBody, fill, lid);

      if (j.isTreatJar) {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), this.sharedMaterials.woodDark);
        knob.position.set(j.x, 1.05 + j.h + 0.075, -0.05);
        counter.add(knob);
      }
    }

    // Wandregal mit Tassen & Tellern rechts
    const wallShelf = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.3), this.sharedMaterials.woodWarm);
    wallShelf.position.set(1.9, 2.35, -0.32);
    counter.add(wallShelf);
    const mugColors = ['#e8836b', '#f2d379', '#8bb8c9'];
    for (let m = 0; m < 3; m++) {
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.065, 0.14, 12),
        new THREE.MeshStandardMaterial({ color: mugColors[m], roughness: 0.35 })
      );
      mug.position.set(1.45 + m * 0.28, 2.45, -0.3);
      counter.add(mug);
    }

    setShadows(counter, true, true);
    group.add(counter);

    // Kleines gemütliches Küchenfenster (x: 2.4, y: 2.45, z: -3.55)
    const kWin = new THREE.Group();
    kWin.position.set(2.4, 2.45, -3.54);
    const kSkyMat = new THREE.MeshBasicMaterial({ color: '#ffefc7' });
    const kSky = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.16), kSkyMat);
    kSky.position.z = 0.01;
    this.windowBackdrops.push(kSkyMat);
    const kTop = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.09, 0.14), this.sharedMaterials.woodWarm);
    kTop.position.set(0, 0.62, 0.04);
    const kBot = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 0.22), this.sharedMaterials.woodWarm);
    kBot.position.set(0, -0.62, 0.08);
    const kL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.28, 0.14), this.sharedMaterials.woodWarm);
    kL.position.set(-0.72, 0, 0.04);
    const kR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.28, 0.14), this.sharedMaterials.woodWarm);
    kR.position.set(0.72, 0, 0.04);
    const kCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.18, 0.06), this.sharedMaterials.woodLight);
    kCrossV.position.z = 0.05;
    const kCrossH = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.05, 0.06), this.sharedMaterials.woodLight);
    kCrossH.position.z = 0.05;
    kWin.add(kSky, kTop, kBot, kL, kR, kCrossV, kCrossH);
    setShadows(kWin, true, true);
    group.add(kWin);

    // Warme Hängelampe in der Küche
    const pendant = new THREE.Group();
    pendant.position.set(2.6, 4.18, -0.5);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 6), this.sharedMaterials.woodDark);
    cord.position.y = -0.36;
    this.kitchenShadeMat = new THREE.MeshStandardMaterial({
      color: '#f5dec0',
      emissive: '#ffbe66',
      emissiveIntensity: 0.25,
      roughness: 0.6,
      side: THREE.DoubleSide
    });
    const pShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.24, 18, 1, true),
      this.kitchenShadeMat
    );
    pShade.position.y = -0.78;
    pendant.add(cord, pShade);
    group.add(pendant);

    // Interaktive Futter- & Wassernäpfe bei food: (1.8, 0, -2.0) und water: (2.8, 0, -2.0)
    this.bowlsGroup = this._buildPetBowls();
    group.add(this.bowlsGroup);

    // Hinweis: Das Kräutertischchen (`herbTable`) ist ein dynamisches Start-Möbel (via `syncFurniture()`).

    // Süßes interaktives 3D-Katzenklo in der rechten hinteren Küchen-Ecke (x = 5.1, y = 0, z = -2.05)
    this.litterGroup = this._buildLitterBox(5.1, 0, -2.05);
    group.add(this.litterGroup);

    // Offene Garten-Terrassentür mit Holzbogen bei x = 6.5 (Portal z = 0.3) mit eigenem Cutaway-Material
    const gardenWallMat = this.sharedMaterials.wallKitchen.clone();
    gardenWallMat.transparent = true;
    gardenWallMat.opacity = 1.0;
    const gardenTrimMat = this.sharedMaterials.woodWarm.clone();
    gardenTrimMat.transparent = true;
    gardenTrimMat.opacity = 1.0;
    this.cutawayWalls.kitchenGarden.push(gardenWallMat, gardenTrimMat);
    this._registerRoomStyleTarget('kitchen', 'walls', gardenWallMat);
    this._registerRoomStyleTarget('kitchen', 'accents', gardenTrimMat);

    const gardenWall = this._buildArchedWall({
      depth: 7.2,
      height: 4.25,
      archCenterZ: 0.3,
      archWidth: 2.75,
      archHeight: 3.0,
      thickness: 0.26,
      wallMat: gardenWallMat,
      trimMat: gardenTrimMat
    });
    gardenWall.position.set(6.5, 0, 0);
    group.add(gardenWall);

    // Offene Terrassentür-Flügel nach außen geschwungen (blenden mit der Wand sanft aus, sichtbar sobald Garten frei ist)
    this.gardenOpenDoorsGroup = new THREE.Group();
    this.gardenOpenDoorsGroup.name = 'GardenOpenDoors';
    this.gardenOpenDoorLeaves = [];
    for (const side of [-1, 1]) {
      const doorLeaf = new THREE.Group();
      doorLeaf.position.set(6.62, 0, 0.3 + side * 1.38);
      doorLeaf.rotation.y = side * 0.55;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.72), gardenTrimMat);
      frame.position.set(0.36, 1.18, 0);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.85, 0.52), this.sharedMaterials.glass);
      pane.position.set(0.36, 1.28, 0);
      doorLeaf.add(frame, pane);
      setShadows(doorLeaf, true, true);
      this.gardenOpenDoorsGroup.add(doorLeaf);
      this.gardenOpenDoorLeaves.push({ pivot: doorLeaf, side });
    }
    group.add(this.gardenOpenDoorsGroup);

    this.root.add(group);
  }

  /**
   * Baut ein haptisches Stop-Motion-Messing-Vorhängeschloss mit Bügel, Schlüsselloch & sanftem Gold-Schimmer.
   */
  _buildBrassPadlock(scale = 1.0) {
    const padlock = new THREE.Group();
    padlock.scale.setScalar(scale);

    const brassBodyMat = new THREE.MeshStandardMaterial({
      color: '#ebb947',
      emissive: '#6e4908',
      emissiveIntensity: 0.22,
      roughness: 0.28,
      metalness: 0.78
    });
    const shackleMat = new THREE.MeshStandardMaterial({
      color: '#d8c8a8',
      roughness: 0.24,
      metalness: 0.84
    });
    const keyholeMat = new THREE.MeshStandardMaterial({
      color: '#3a2410',
      roughness: 0.85,
      metalness: 0.1
    });

    // U-förmiger Stahl-/Messingbügel oben
    const shackleArch = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.024, 10, 20, Math.PI),
      shackleMat
    );
    shackleArch.position.set(0, 0.145, 0);
    padlock.add(shackleArch);

    for (const sx of [-0.105, 0.105]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 10), shackleMat);
      leg.position.set(sx, 0.10, 0);
      padlock.add(leg);
    }

    // Abgerundeter, knuffiger Schloss-Körper (kein harter Klotz!)
    const bodyShape = createRoundedRectShape(0.30, 0.26, 0.065);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.016,
      bevelSegments: 3
    });
    bodyGeo.translate(0, 0, -0.055);
    const body = new THREE.Mesh(bodyGeo, brassBodyMat);
    body.position.set(0, -0.04, 0);
    padlock.add(body);

    // Dekorative kleine Messing-Rillen seitlich
    for (const ry of [-0.09, -0.04, 0.01]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.014, 0.125), shackleMat);
      band.position.set(0, ry, 0);
      padlock.add(band);
    }

    // Schlüsselloch vorne & hinten
    for (const fz of [0.076, -0.076]) {
      const holeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 12), keyholeMat);
      holeTop.rotation.x = Math.PI / 2;
      holeTop.position.set(0, -0.018, fz);
      const holeSlot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.062, 0.012), keyholeMat);
      holeSlot.position.set(0, -0.056, fz);
      padlock.add(holeTop, holeSlot);
    }

    // Sanfter warmer Gold-Halo hinter dem Schloss
    const haloTex = createSkyGlowTexture('rgba(255, 224, 130, 0.65)', 'rgba(255, 198, 92, 0.22)');
    const haloSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false
      })
    );
    haloSprite.scale.set(0.82, 0.82, 1);
    haloSprite.position.set(0, -0.02, 0.01);
    padlock.add(haloSprite);

    setShadows(padlock, true, true);
    return padlock;
  }

  /**
   * Baut eine charmante, geschlossene Holztür exakt passend für die Rundbogen-Durchgänge (Küche & Garten).
   */
  _buildArchedClosedDoor({
    archWidth = 2.62,
    archHeight = 2.91,
    thickness = 0.14,
    isGarden = false
  }) {
    const doorGroup = new THREE.Group();
    const r = archWidth / 2;
    const straightH = Math.max(0.4, archHeight - r);

    // Rundbogen-Türblatt exakt passend zur Bogenkontur
    const shape = new THREE.Shape();
    shape.moveTo(-r, 0);
    shape.lineTo(-r, straightH);
    shape.absarc(0, straightH, r, Math.PI, 0, true);
    shape.lineTo(r, 0);
    shape.closePath();

    const leafGeo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false
    });
    leafGeo.rotateY(Math.PI / 2);
    leafGeo.translate(-thickness / 2, 0, 0);

    const doorWoodMat = isGarden
      ? new THREE.MeshStandardMaterial({
          color: '#c99761',
          bumpMap: this.feltBump,
          bumpScale: 0.018,
          roughness: 0.74
        })
      : new THREE.MeshStandardMaterial({
          color: '#b87f49',
          bumpMap: this.feltBump,
          bumpScale: 0.02,
          roughness: 0.76
        });

    const doorPanelMat = isGarden
      ? new THREE.MeshStandardMaterial({ color: '#9ab498', roughness: 0.72 })
      : new THREE.MeshStandardMaterial({ color: '#9f6a39', roughness: 0.78 });

    const leafMesh = new THREE.Mesh(leafGeo, doorWoodMat);
    doorGroup.add(leafMesh);

    // Mittlere Doppeltür-Fuge & gemütliche Holz-Plankenleisten auf beiden Seiten
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.032, archHeight - 0.06, 0.045),
      this.sharedMaterials.woodDark
    );
    seam.position.set(0, (archHeight - 0.06) * 0.5, 0);
    doorGroup.add(seam);

    // Horizontale Landhaus-Querleisten
    for (const barY of [0.22, 1.06, 1.62]) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(thickness + 0.036, 0.095, archWidth - 0.14),
        this.sharedMaterials.woodDark
      );
      bar.position.set(0, barY, 0);
      doorGroup.add(bar);
    }

    // Dekorative Kassetten-Füllungen unten links & rechts
    for (const side of [-1, 1]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(thickness + 0.022, 0.68, archWidth * 0.36),
        doorPanelMat
      );
      panel.position.set(0, 0.64, side * (archWidth * 0.25));
      doorGroup.add(panel);
    }

    // Schmiedeeiserne/Messing-Scharnierbänder links & rechts
    const hingeMat = new THREE.MeshStandardMaterial({
      color: '#5a432d',
      roughness: 0.45,
      metalness: 0.62
    });
    for (const side of [-1, 1]) {
      for (const hy of [0.42, 1.48]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(thickness + 0.042, 0.075, 0.42), hingeMat);
        strap.position.set(0, hy, side * (r - 0.24));
        doorGroup.add(strap);
      }
    }

    // Gemütliche Sprossenfenster im oberen Türbereich (bei Gartentür heller & lichtdurchflutet!)
    const frostedWindowMat = new THREE.MeshStandardMaterial({
      color: isGarden ? '#e9f7dd' : '#fff0cf',
      emissive: isGarden ? '#c8eaa8' : '#ffd588',
      emissiveIntensity: isGarden ? 0.42 : 0.34,
      transparent: true,
      opacity: isGarden ? 0.72 : 0.66,
      roughness: 0.25
    });
    for (const side of [-1, 1]) {
      const winZ = side * 0.54;
      const winH = isGarden ? 0.92 : 0.68;
      const winW = isGarden ? 0.72 : 0.64;
      const winY = isGarden ? 2.12 : 2.04;
      const winFrame = new THREE.Mesh(
        new THREE.BoxGeometry(thickness + 0.04, winH + 0.08, winW + 0.08),
        this.sharedMaterials.woodDark
      );
      winFrame.position.set(0, winY, winZ);
      const winPane = new THREE.Mesh(
        new THREE.BoxGeometry(thickness + 0.048, winH, winW),
        frostedWindowMat
      );
      winPane.position.set(0, winY, winZ);
      const crossV = new THREE.Mesh(
        new THREE.BoxGeometry(thickness + 0.056, winH, 0.036),
        this.sharedMaterials.woodLight
      );
      crossV.position.set(0, winY, winZ);
      const crossH = new THREE.Mesh(
        new THREE.BoxGeometry(thickness + 0.056, 0.036, winW),
        this.sharedMaterials.woodLight
      );
      crossH.position.set(0, winY, winZ);
      doorGroup.add(winFrame, winPane, crossV, crossH);
    }

    // Messing-Türgriffe + Überfalle + Vorhängeschloss auf beiden Seiten (sichtbar von Wohnzimmer/Küche & außen)
    const lockPivots = [];
    for (const faceDir of [-1, 1]) {
      const faceX = faceDir * (thickness * 0.5 + 0.025);
      for (const side of [-1, 1]) {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), this.sharedMaterials.brass);
        knob.position.set(faceX + faceDir * 0.035, 1.32, side * 0.22);
        doorGroup.add(knob);
      }

      // Messing-Riegel / Überfalle über der Türfuge
      const hasp = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 0.11, 0.44),
        this.sharedMaterials.brass
      );
      hasp.position.set(faceX + faceDir * 0.015, 1.15, 0);
      doorGroup.add(hasp);

      // Großes, charmantes Messing-Vorhängeschloss
      const lockPivot = new THREE.Group();
      lockPivot.position.set(faceX + faceDir * 0.06, 1.07, 0);
      lockPivot.rotation.y = faceDir < 0 ? -Math.PI / 2 : Math.PI / 2;
      const padlock = this._buildBrassPadlock(1.05);
      padlock.position.y = -0.14;
      lockPivot.add(padlock);
      doorGroup.add(lockPivot);
      lockPivots.push(lockPivot);
    }

    setShadows(doorGroup, true, true);
    return { doorGroup, lockPivots };
  }

  /**
   * Erzeugt ein hübsches, gut lesbares hölzernes Ausbau-Schild auf Pfosten (inkl. kleinem Messing-Schloss-Charm).
   */
  _buildUnlockStandingSign(title, subtitle, { boardW = 2.18, boardH = 1.08, postH = 1.42, tiltZ = -0.025 } = {}) {
    const sign = new THREE.Group();

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.075, postH, 10),
      this.sharedMaterials.woodDark
    );
    post.position.y = postH * 0.5;
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.39, 0.11, 14),
      this.sharedMaterials.woodDark
    );
    base.position.y = 0.055;

    const signTex = createCanvasSignTexture(title, subtitle);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(boardW, boardH, 0.12),
      [
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.56 }),
        this.sharedMaterials.woodWarm
      ]
    );
    board.position.y = postH + 0.04;
    board.rotation.z = tiltZ;

    // Kleines glänzendes Messing-Vorhängeschloss als Eyecatcher oben rechts am Schild
    const charmPivot = new THREE.Group();
    charmPivot.position.set(boardW * 0.42, postH + boardH * 0.42, 0.09);
    charmPivot.rotation.z = 0.14;
    const charmLock = this._buildBrassPadlock(0.72);
    charmLock.position.y = -0.12;
    charmPivot.add(charmLock);

    sign.add(post, base, board, charmPivot);
    setShadows(sign, true, true);
    return { sign, charmPivot };
  }

  /**
   * Verschlossene 3D-Küche (geschlossene Holztür im Rundbogen x=-1.0, z=0.2 + Messing-Vorhängeschloss
   * + gut lesbares Holzschild + warmer, halbtransparenter Geheimnis-Schleier über dem Küchenraum).
   */
  _buildKitchenLockedOverlay() {
    const grp = new THREE.Group();
    grp.name = 'KitchenLockedOverlay';

    // 1. Geschlossene Holztür mit Messing-Vorhängeschloss im Rundbogen Wohnzimmer <-> Küche (x = -1.0, z = 0.2)
    const { doorGroup, lockPivots } = this._buildArchedClosedDoor({
      archWidth: 2.62,
      archHeight: 2.91,
      thickness: 0.15,
      isGarden: false
    });
    doorGroup.position.set(-1.0, 0, 0.2);
    grp.add(doorGroup);
    this.kitchenPadlockPivots.push(...lockPivots);

    // 2. Kleines hängendes Holzschild direkt am Rundbogen-Pfosten (voll sichtbar im Wohnzimmer-Bildausschnitt!)
    const archSignTex = createCanvasSignTexture('🍲 Küche', '45 Taler · Klick!');
    const archPlaque = new THREE.Group();
    archPlaque.position.set(-2.05, 2.22, 0.28);
    archPlaque.rotation.y = -0.14;
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.08), this.sharedMaterials.woodDark);
    bracket.position.set(0.56, 0.24, -0.04);
    const plaqueBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.56, 0.08),
      [
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        new THREE.MeshStandardMaterial({ map: archSignTex, roughness: 0.56 }),
        this.sharedMaterials.woodWarm
      ]
    );
    plaqueBoard.rotation.z = 0.025;
    archPlaque.add(bracket, plaqueBoard);
    setShadows(archPlaque, true, true);
    grp.add(archPlaque);

    // 3. Warmer, märchenhafter Geheimnis-Schleier über dem Küchenraum (x: -0.84..6.36, y: 0..4.2, z: -3.5..3.5)
    const veilTex = createMysteryVeilTexture('#f4dfb9', '#fff8e5');
    const frontVeilMat = new THREE.MeshBasicMaterial({
      map: veilTex,
      color: '#fff4de',
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const frontVeil = new THREE.Mesh(new THREE.PlaneGeometry(7.24, 4.18), frontVeilMat);
    frontVeil.position.set(2.75, 2.11, 3.46);
    frontVeil.renderOrder = 2;
    grp.add(frontVeil);

    const innerMistMat = new THREE.MeshBasicMaterial({
      map: veilTex,
      color: '#f8e6c6',
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const innerMist = new THREE.Mesh(new THREE.PlaneGeometry(7.14, 4.04), innerMistMat);
    innerMist.position.set(2.75, 2.04, 1.05);
    innerMist.renderOrder = 1;
    grp.add(innerMist);

    this.kitchenVeilMats.push(
      { mat: frontVeilMat, baseOpacity: 0.56 },
      { mat: innerMistMat, baseOpacity: 0.24 }
    );

    // Sanft funkelnde Geheimnis-Sternchen im Schleier
    const starTex = createStarSpriteTexture();
    const sparkleSpots = [
      [0.45, 2.85, 3.22],
      [1.75, 3.35, 3.15],
      [3.85, 3.25, 3.18],
      [5.15, 2.55, 3.22],
      [1.15, 1.15, 3.12],
      [4.55, 1.35, 3.16],
      [2.75, 3.55, 2.75]
    ];
    for (let i = 0; i < sparkleSpots.length; i++) {
      const [sx, sy, sz] = sparkleSpots[i];
      const spMat = new THREE.SpriteMaterial({
        map: starTex,
        color: i % 2 === 0 ? '#ffe599' : '#fff8dc',
        transparent: true,
        opacity: 0.68,
        depthWrite: false
      });
      const sp = new THREE.Sprite(spMat);
      sp.position.set(sx, sy, sz);
      const baseScale = 0.24 + (i % 3) * 0.08;
      sp.scale.set(baseScale, baseScale, 1);
      grp.add(sp);
      this.kitchenVeilSparkles.push({
        sprite: sp,
        mat: spMat,
        bx: sx,
        by: sy,
        bz: sz,
        baseScale,
        phase: i * 1.15
      });
    }

    // 4. Gut lesbares freistehendes Holzschild mittig vor dem Küchen-Schleier (super sichtbar in der Übersicht!)
    const { sign: standingSign, charmPivot } = this._buildUnlockStandingSign(
      '🍲 Küche',
      '45 Taler · Klick!',
      { boardW: 2.25, boardH: 1.12, postH: 1.48, tiltZ: -0.024 }
    );
    standingSign.position.set(2.75, 0, 2.45);
    grp.add(standingSign);
    this.kitchenPadlockPivots.push(charmPivot);

    tagTree(grp, {
      interact: 'unlock_kitchen',
      hoverInfo: {
        id: 'unlock_kitchen',
        icon: '🔒',
        title: '🔒 Küche & Futterbar (45 🪙)',
        category: 'Ausbau',
        desc: 'Klicke hier, um die Küche freizuschalten!',
        interact: 'unlock_kitchen'
      }
    });

    this.kitchenLockedGroup = grp;
    this.kitchenLockedGroup.visible = !this.kitchenUnlocked;
    this.root.add(grp);
  }

  _buildPetBowls() {
    const group = new THREE.Group();
    group.name = 'PetBowls';

    // Kleine gewebte Napf-Matte unter beiden Näpfen
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.025, 0.78),
      new THREE.MeshStandardMaterial({
        map: createFeltTexture('#d9c3a3', '#bfa682', true),
        bumpMap: this.feltBump,
        bumpScale: 0.02,
        roughness: 0.94
      })
    );
    mat.position.set(2.3, 0.013, -2.0);
    mat.receiveShadow = true;
    group.add(mat);

    // Futternapf (1.8, 0, -2.0) – warmes Terrakotta-Rot
    const foodBowlGroup = new THREE.Group();
    foodBowlGroup.position.set(1.8, 0.025, -2.0);
    const foodRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.33, 0.16, 20),
      new THREE.MeshStandardMaterial({ color: '#d46b52', roughness: 0.32 })
    );
    foodRim.position.y = 0.08;
    const foodInside = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.04, 18),
      new THREE.MeshStandardMaterial({ color: '#593322', roughness: 0.85 })
    );
    foodInside.position.y = 0.145;
    foodBowlGroup.add(foodRim, foodInside);

    // Dynamischer Futter-Hügel (Kibble)
    this.foodFillGroup = new THREE.Group();
    this.foodFillGroup.position.y = 0.15;
    const kibbleMat = new THREE.MeshStandardMaterial({ color: '#8f5932', roughness: 0.82 });
    const kibbleBase = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), kibbleMat);
    kibbleBase.scale.set(1, 0.42, 1);
    this.foodFillGroup.add(kibbleBase);
    const pebbleGeo = new THREE.SphereGeometry(0.036, 7, 6);
    const kibbleDots = [
      [-0.08, 0.05, 0.04],
      [0.07, 0.06, 0.05],
      [0.0, 0.08, -0.04],
      [-0.06, 0.04, -0.08],
      [0.09, 0.04, -0.05],
      [0.01, 0.06, 0.09]
    ];
    for (const [kx, ky, kz] of kibbleDots) {
      const k = new THREE.Mesh(pebbleGeo, kibbleMat);
      k.position.set(kx, ky, kz);
      this.foodFillGroup.add(k);
    }
    foodBowlGroup.add(this.foodFillGroup);
    group.add(foodBowlGroup);

    // Wassernapf (2.8, 0, -2.0) – sanftes Himmelblau
    const waterBowlGroup = new THREE.Group();
    waterBowlGroup.position.set(2.8, 0.025, -2.0);
    const waterRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.33, 0.16, 20),
      new THREE.MeshStandardMaterial({ color: '#5c9ec4', roughness: 0.28 })
    );
    waterRim.position.y = 0.08;
    const waterBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.04, 18),
      new THREE.MeshStandardMaterial({ color: '#2b5570', roughness: 0.5 })
    );
    waterBase.position.y = 0.13;
    waterBowlGroup.add(waterRim, waterBase);

    this.waterFillMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.235, 0.235, 0.02, 20),
      new THREE.MeshStandardMaterial({
        color: '#88e0ff',
        emissive: '#236e91',
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.85,
        roughness: 0.08,
        metalness: 0.12
      })
    );
    this.waterFillMesh.position.y = 0.155;
    waterBowlGroup.add(this.waterFillMesh);
    group.add(waterBowlGroup);

    setShadows(group, true, true);
    tagTree(group, { interact: 'bowl' });
    this._registerHoverTarget(group, {
      id: 'petBowls',
      icon: '🥣',
      title: 'Futter- & Wassernäpfe',
      category: 'Interaktiv',
      desc: 'Klicken zum Auffüllen für hungrige Fellnasen',
      interact: 'bowl'
    });
    return group;
  }

  _buildKitchenHerbTable(x, y, z) {
    const table = new THREE.Group();
    table.name = 'KitchenHerbSideTable';
    table.position.set(x, y, z);

    // Runde warme Landhaus-Tischplatte & untere Ablage
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.34, 0.055, 22),
      this.sharedMaterials.woodWarm
    );
    top.position.y = 0.62;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.345, 0.018, 8, 24),
      this.sharedMaterials.woodLight
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.62;

    const lowerShelf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.036, 18),
      this.sharedMaterials.woodLight
    );
    lowerShelf.position.y = 0.24;
    table.add(top, rim, lowerShelf);

    // 4 zierliche gedrechselte Holzbeine
    const legGeo = new THREE.CylinderGeometry(0.024, 0.018, 0.6, 8);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(legGeo, this.sharedMaterials.woodDark);
      leg.position.set(Math.cos(a) * 0.22, 0.3, Math.sin(a) * 0.22);
      leg.rotation.z = -Math.cos(a) * 0.05;
      leg.rotation.x = Math.sin(a) * 0.05;
      table.add(leg);
    }

    // Kleines cremefarbenes Filz-Deckchen in der Mitte
    const doily = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.01, 20),
      this.sharedMaterials.pillowCream
    );
    doily.position.y = 0.652;
    table.add(doily);

    // Kräutertopf 1: Duftender Basilikum im Terrakotta-Topf (links)
    const basil = new THREE.Group();
    basil.position.set(-0.11, 0.655, 0.04);
    const bPot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.075, 0.16, 14),
      this.sharedMaterials.terracotta
    );
    bPot.position.y = 0.08;
    const bRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.105, 0.028, 14),
      this.sharedMaterials.terracotta
    );
    bRim.position.y = 0.155;
    const bSoil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.02, 12),
      this.sharedMaterials.soil
    );
    bSoil.position.y = 0.156;
    basil.add(bPot, bRim, bSoil);

    const basilLeafGeo = new THREE.SphereGeometry(0.055, 8, 6);
    const basilLeaves = [
      [0, 0.25, 0, 1.15, 0.62, 1.0, 0.15, 0.2],
      [-0.06, 0.22, 0.04, 1.0, 0.55, 0.88, 0.35, -0.5],
      [0.065, 0.23, 0.03, 1.05, 0.58, 0.9, 0.3, 0.6],
      [-0.04, 0.24, -0.055, 0.98, 0.55, 0.88, -0.3, 0.4],
      [0.045, 0.22, -0.05, 0.95, 0.52, 0.85, -0.35, -0.4],
      [0.01, 0.31, -0.01, 0.85, 0.52, 0.8, 0.1, 0.8]
    ];
    for (let i = 0; i < basilLeaves.length; i++) {
      const [lx, ly, lz, sx, sy, sz, rx, ry] = basilLeaves[i];
      const leaf = new THREE.Mesh(
        basilLeafGeo,
        i % 2 === 0 ? this.sharedMaterials.leafGreen : this.sharedMaterials.leafLight
      );
      leaf.position.set(lx, ly, lz);
      leaf.scale.set(sx, sy, sz);
      leaf.rotation.set(rx, ry, 0);
      basil.add(leaf);
    }
    table.add(basil);

    // Kräutertopf 2: Frischer Schnittlauch im Creme-Keramiktöpfchen (rechts hinten)
    const chives = new THREE.Group();
    chives.position.set(0.11, 0.655, -0.05);
    const cPot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.072, 0.15, 14),
      this.sharedMaterials.ceramicCream
    );
    cPot.position.y = 0.075;
    const cSoil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.084, 0.084, 0.02, 12),
      this.sharedMaterials.soil
    );
    cSoil.position.y = 0.145;
    chives.add(cPot, cSoil);

    const chiveBladeGeo = new THREE.CylinderGeometry(0.006, 0.01, 0.24, 6);
    const chiveBloomMat = new THREE.MeshStandardMaterial({ color: '#c48de0', roughness: 0.68 });
    const chiveBloomGeo = new THREE.SphereGeometry(0.022, 7, 6);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const dist = 0.018 + (i % 3) * 0.018;
      const hScale = 0.85 + (i % 4) * 0.14;
      const stalk = new THREE.Mesh(
        chiveBladeGeo,
        i % 3 === 0 ? this.sharedMaterials.leafLight : this.sharedMaterials.leafGreen
      );
      stalk.scale.y = hScale;
      stalk.position.set(Math.cos(a) * dist, 0.14 + 0.12 * hScale, Math.sin(a) * dist);
      stalk.rotation.z = -Math.cos(a) * (0.12 + (i % 3) * 0.06);
      stalk.rotation.x = Math.sin(a) * (0.12 + (i % 3) * 0.06);
      chives.add(stalk);

      if (i % 4 === 0) {
        const pom = new THREE.Mesh(chiveBloomGeo, chiveBloomMat);
        pom.position.set(
          Math.cos(a) * (dist + 0.03),
          0.14 + 0.24 * hScale,
          Math.sin(a) * (dist + 0.03)
        );
        chives.add(pom);
      }
    }
    table.add(chives);

    setShadows(table, true, true);
    return table;
  }

  _buildLitterBox(x, y, z) {
    const litter = new THREE.Group();
    litter.name = 'CatLitterBox';
    litter.position.set(x, y, z);

    const pastelTrayMat = new THREE.MeshStandardMaterial({
      color: '#a8cfc7',
      roughness: 0.46,
      metalness: 0.03
    });
    const creamRimMat = new THREE.MeshStandardMaterial({
      color: '#faf2e3',
      roughness: 0.38,
      metalness: 0.04
    });
    const scoopMat = new THREE.MeshStandardMaterial({
      color: '#f0bfa4',
      roughness: 0.44,
      metalness: 0.03
    });

    // 1. Kleiner weicher Streu-Vorleger davor
    const matShape = createRoundedRectShape(0.86, 0.46, 0.14);
    const matGeo = new THREE.ExtrudeGeometry(matShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.012,
      bevelSegments: 2
    });
    matGeo.rotateX(Math.PI / 2);
    const catchMat = new THREE.Mesh(
      matGeo,
      new THREE.MeshStandardMaterial({
        map: createFeltTexture('#e6d7c1', '#d1bea2', true),
        bumpMap: this.feltBump,
        bumpScale: 0.035,
        roughness: 0.95
      })
    );
    catchMat.position.set(0, 0.022, 0.36);
    litter.add(catchMat);

    // 2. Abgerundeter Boden der Pastell-Wanne
    const baseShape = createRoundedRectShape(0.86, 0.64, 0.15);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2
    });
    baseGeo.rotateX(Math.PI / 2);
    const baseTray = new THREE.Mesh(baseGeo, pastelTrayMat);
    baseTray.position.y = 0.055;
    litter.add(baseTray);

    // 3. Umlaufender unterer Wannenrand (niedriger Einstieg vorne)
    const wallOuter = createRoundedRectShape(0.86, 0.64, 0.15);
    const wallInner = createRoundedRectShape(0.75, 0.53, 0.11);
    wallOuter.holes.push(wallInner);
    const lowerWallGeo = new THREE.ExtrudeGeometry(wallOuter, {
      depth: 0.145,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 2
    });
    lowerWallGeo.rotateX(Math.PI / 2);
    const lowerWall = new THREE.Mesh(lowerWallGeo, pastelTrayMat);
    lowerWall.position.y = 0.19;
    litter.add(lowerWall);

    // 4. Erhöhte Rückwand & seitlicher Spritzschutz (U-förmig nach hinten hochgezogen)
    const guardOuter = new THREE.Shape();
    const gw = 0.43;
    const gd = 0.32;
    const gr = 0.15;
    const sideEndZ = 0.08; // Spritzschutz verläuft von hinten bis leicht vor die Mitte
    guardOuter.moveTo(-gw, sideEndZ);
    guardOuter.lineTo(-gw, -gd + gr);
    guardOuter.quadraticCurveTo(-gw, -gd, -gw + gr, -gd);
    guardOuter.lineTo(gw - gr, -gd);
    guardOuter.quadraticCurveTo(gw, -gd, gw, -gd + gr);
    guardOuter.lineTo(gw, sideEndZ);
    guardOuter.lineTo(gw - 0.055, sideEndZ);
    guardOuter.lineTo(gw - 0.055, -gd + gr);
    guardOuter.quadraticCurveTo(gw - 0.055, -gd + 0.055, gw - gr, -gd + 0.055);
    guardOuter.lineTo(-gw + gr, -gd + 0.055);
    guardOuter.quadraticCurveTo(-gw + 0.055, -gd + 0.055, -gw + 0.055, -gd + gr);
    guardOuter.lineTo(-gw + 0.055, sideEndZ);
    guardOuter.closePath();

    const splashGeo = new THREE.ExtrudeGeometry(guardOuter, {
      depth: 0.21,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.008,
      bevelSegments: 2
    });
    splashGeo.rotateX(Math.PI / 2);
    const splashGuard = new THREE.Mesh(splashGeo, pastelTrayMat);
    splashGuard.position.y = 0.385;
    litter.add(splashGuard);

    // Cremeweißer Abdeckrand oben auf dem Spritzschutz & als Einstiegsleiste vorne
    const rimTopGeo = new THREE.ExtrudeGeometry(guardOuter, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.012,
      bevelSegments: 3
    });
    rimTopGeo.rotateX(Math.PI / 2);
    const rimTop = new THREE.Mesh(rimTopGeo, creamRimMat);
    rimTop.position.y = 0.405;
    litter.add(rimTop);

    const frontLip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.022, 0.56, 6, 12),
      creamRimMat
    );
    frontLip.rotation.z = Math.PI / 2;
    frontLip.position.set(0, 0.2, 0.295);
    litter.add(frontLip);

    // Kleines niedliches Pfoten-Emblem vorne an der Wanne
    const pawMain = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), creamRimMat);
    pawMain.scale.set(1.15, 0.9, 0.35);
    pawMain.position.set(0, 0.092, 0.326);
    litter.add(pawMain);
    for (const [px, py] of [[-0.03, 0.128], [-0.01, 0.138], [0.01, 0.138], [0.03, 0.128]]) {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), creamRimMat);
      toe.scale.set(1, 1, 0.45);
      toe.position.set(px, py, 0.328);
      litter.add(toe);
    }

    // 5. Helles feinkörniges Katzenstreu-Bett innen
    this.litterBedMat = new THREE.MeshStandardMaterial({
      map: createLitterTexture(),
      bumpMap: this.feltBump,
      bumpScale: 0.045,
      color: '#f5ecdc',
      roughness: 0.96
    });
    const bedShape = createRoundedRectShape(0.75, 0.53, 0.11);
    const bedGeo = new THREE.ExtrudeGeometry(bedShape, {
      depth: 0.075,
      bevelEnabled: false
    });
    bedGeo.rotateX(Math.PI / 2);
    const litterBed = new THREE.Mesh(bedGeo, this.litterBedMat);
    litterBed.position.y = 0.132;
    litter.add(litterBed);

    // Sanfte kleine Streu-Wellen für weiche organische Oberfläche
    const moundGeo = new THREE.SphereGeometry(0.16, 14, 8);
    const mounds = [
      [-0.18, 0.12, -0.08, 1.35, 0.22, 1.05],
      [0.14, 0.122, 0.05, 1.25, 0.24, 0.95],
      [0.02, 0.118, -0.11, 1.4, 0.2, 0.85]
    ];
    for (const [mx, my, mz, sx, sy, sz] of mounds) {
      const mound = new THREE.Mesh(moundGeo, this.litterBedMat);
      mound.position.set(mx, my, mz);
      mound.scale.set(sx, sy, sz);
      litter.add(mound);
    }

    // 6. Dynamische dunklere Streu-Klumpen (sichtbar je nach litterDirt 0..1)
    this.litterClumps = [];
    const clumpGeo = new THREE.DodecahedronGeometry(0.048, 1);
    const clumpMatA = new THREE.MeshStandardMaterial({
      color: '#ab9474',
      bumpMap: this.feltBump,
      bumpScale: 0.04,
      roughness: 0.96
    });
    const clumpMatB = new THREE.MeshStandardMaterial({
      color: '#957e5f',
      bumpMap: this.feltBump,
      bumpScale: 0.045,
      roughness: 0.97
    });
    const clumpConfigs = [
      { pos: [-0.21, 0.138, -0.07], scale: [1.08, 0.68, 0.92], rot: 0.4, threshold: 0.10 },
      { pos: [0.16, 0.140, -0.09], scale: [1.18, 0.72, 1.02], rot: 1.2, threshold: 0.22 },
      { pos: [-0.04, 0.136, 0.08], scale: [0.95, 0.64, 1.10], rot: 2.1, threshold: 0.35 },
      { pos: [0.22, 0.136, 0.09], scale: [1.05, 0.66, 0.88], rot: 0.8, threshold: 0.48 },
      { pos: [-0.24, 0.134, 0.11], scale: [0.92, 0.62, 0.96], rot: 1.7, threshold: 0.62 },
      { pos: [0.04, 0.141, -0.14], scale: [1.22, 0.74, 0.94], rot: 2.6, threshold: 0.76 },
      { pos: [0.08, 0.135, 0.01], scale: [0.98, 0.65, 1.04], rot: 0.2, threshold: 0.88 }
    ];
    for (let i = 0; i < clumpConfigs.length; i++) {
      const cfg = clumpConfigs[i];
      const clump = new THREE.Mesh(clumpGeo, i % 2 === 0 ? clumpMatA : clumpMatB);
      clump.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      clump.rotation.set(0.15, cfg.rot, 0.1);
      clump.visible = false;
      litter.add(clump);
      this.litterClumps.push({
        mesh: clump,
        threshold: cfg.threshold,
        baseScale: cfg.scale
      });
    }

    // 7. Kleine angelehnte Streu-Schaufel rechts neben der Wanne
    const scoop = new THREE.Group();
    scoop.position.set(0.51, 0.0, -0.06);
    scoop.rotation.set(0.06, -0.22, 0.24);

    // Schaufelkopf mit Siebschlitzen (steht unten auf dem Boden)
    const scoopBack = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.17, 0.016), scoopMat);
    scoopBack.position.set(0, 0.095, 0);
    const scoopLeftLip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.17, 0.055), scoopMat);
    scoopLeftLip.position.set(-0.068, 0.095, 0.024);
    const scoopRightLip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.17, 0.055), scoopMat);
    scoopRightLip.position.set(0.068, 0.095, 0.024);
    const scoopTopWall = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 0.055), scoopMat);
    scoopTopWall.position.set(0, 0.175, 0.024);
    scoop.add(scoopBack, scoopLeftLip, scoopRightLip, scoopTopWall);

    // Sieb-Streben im Schaufelblatt
    for (let s = -2; s <= 2; s++) {
      const tine = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.15, 0.024), creamRimMat);
      tine.position.set(s * 0.026, 0.092, 0.014);
      scoop.add(tine);
    }

    // Ergonomischer Griff mit kleinem Aufhängeloch oben
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.18, 6, 10), creamRimMat);
    handle.position.set(0, 0.275, 0.018);
    handle.rotation.x = -0.14;
    const loopRing = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 12), scoopMat);
    loopRing.position.set(0, 0.39, 0.002);
    scoop.add(handle, loopRing);
    litter.add(scoop);

    setShadows(litter, true, true);
    tagTree(litter, { interact: 'litter' });
    this._registerHoverTarget(litter, {
      id: 'litterBox',
      icon: '🧹',
      title: 'Katzenklo',
      category: 'Interaktiv',
      desc: 'Stilles Örtchen in der Küche – bei Bedarf anklicken zum Säubern',
      interact: 'litter'
    });
    return litter;
  }

  _buildLoft() {
    const group = new THREE.Group();
    group.name = 'Loft';

    // Dachboden-Fußbodenplatte mit echtem offenem Treppen-Durchbruch über der Holztreppe (x: -2.85..-1.55, z: -2.95..-1.35)
    const floorParts = [
      // Linker großer Dachboden-Bereich (x: -10.1..-2.85, gesamt z: -3.65..3.4)
      { w: 7.25, d: 7.05, x: -6.475, z: -0.125 },
      // Rechter großer Dachboden-Bereich (x: -1.55..6.6, gesamt z: -3.65..3.4)
      { w: 8.15, d: 7.05, x: 2.525, z: -0.125 },
      // Vorderer Steg vor dem Treppen-Durchbruch (x: -2.85..-1.55, z: -1.35..3.4)
      { w: 1.3, d: 4.75, x: -2.2, z: 1.025 },
      // Oberes Podest-Brett HINTER der obersten Stufe (x: -2.85..-1.55, z: -3.65..-2.95) für Ankunft bei (-2.20, 4.35, -3.12)!
      { w: 1.30, d: 0.70, x: -2.20, z: -3.30 }
    ];
    const loftFloorMat = this.sharedMaterials.woodFloor.clone();
    this._loftWallMat = this.sharedMaterials.wallLoft.clone();
    this._loftAccentMat = this.sharedMaterials.woodWarm.clone();
    this._registerRoomStyleTarget('loft', 'floors', loftFloorMat);
    this._registerRoomStyleTarget('loft', 'walls', this._loftWallMat);
    this._registerRoomStyleTarget('loft', 'accents', this._loftAccentMat);

    for (const fp of floorParts) {
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(fp.w, 0.24, fp.d),
        loftFloorMat
      );
      plank.position.set(fp.x, 4.23, fp.z);
      plank.castShadow = true;
      plank.receiveShadow = true;
      group.add(plank);
    }

    // Klassisches Giebeldach (sichtbar solange das 2. Obergeschoss noch nicht ausgebaut ist)
    this.classicLoftRoofGroup = new THREE.Group();
    this.classicLoftRoofGroup.name = 'ClassicLoftRoof';

    // Gemütliche Giebel-Seitenwände links (x=-10.08) und rechts (x=6.55)
    // Hinweis: rotateY(+PI/2) bildet shapeX auf -worldZ ab!
    // Hinten (worldZ = -3.65 => shapeX = +3.65) niedrige Kniestockwand, First bei worldZ = -0.15 => shapeX = +0.15.
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-3.35, 0);
    gableShape.lineTo(3.65, 0);
    gableShape.lineTo(3.65, 0.8);
    gableShape.lineTo(0.15, 3.85);
    gableShape.lineTo(-1.05, 3.05);
    gableShape.lineTo(-3.35, 0.9);
    gableShape.closePath();

    // Rundes Giebelfenster als Loch (shapeX = -0.2 => worldZ = +0.2)
    const hole = new THREE.Path();
    hole.absarc(-0.2, 1.95, 0.62, 0, Math.PI * 2, true);
    gableShape.holes.push(hole);

    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
    gableGeo.rotateY(Math.PI / 2);

    const leftGable = new THREE.Mesh(gableGeo, this._loftWallMat);
    leftGable.position.set(-10.2, 4.35, 0);
    const rightGable = new THREE.Mesh(gableGeo, this._loftWallMat);
    rightGable.position.set(6.42, 4.35, 0);
    this.classicLoftRoofGroup.add(leftGable, rightGable);

    // Runde Holzrahmen für die beiden Giebelfenster
    for (const gx of [-10.06, 6.54]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.64, 0.065, 10, 24),
        this._loftAccentMat
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(gx, 6.3, 0.2);
      const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.24, 0.05), this.sharedMaterials.woodLight);
      cross1.position.set(gx, 6.3, 0.2);
      const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.24), this.sharedMaterials.woodLight);
      cross2.position.set(gx, 6.3, 0.2);
      const skyDiskMat = new THREE.MeshBasicMaterial({ color: '#ffefc7', side: THREE.DoubleSide });
      const skyDisk = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), skyDiskMat);
      skyDisk.rotation.y = Math.PI / 2;
      skyDisk.position.set(gx, 6.3, 0.2);
      this.windowBackdrops.push(skyDiskMat);
      this.classicLoftRoofGroup.add(ring, cross1, cross2, skyDisk);
    }

    // Schräges hinteres Giebeldach: steigt von hinten (z=-3.65, y=5.15) hoch zum First (z=-0.15, y=8.20)!
    // Vorne (+Z) bleibt als Puppenhaus-Querschnitt komplett offen!
    // Hinweis Three.js: negative rotation.x kippt -Z nach unten und +Z nach oben!
    const backSlopeLen = Math.hypot(3.5, 3.05);
    const backSlopeAngle = -Math.atan2(3.05, 3.5);
    const backRoof = new THREE.Mesh(
      new THREE.BoxGeometry(17.6, 0.24, backSlopeLen + 0.45),
      this.sharedMaterials.roofTile
    );
    backRoof.position.set(-1.75, 6.76, -1.92);
    backRoof.rotation.x = backSlopeAngle;
    this.classicLoftRoofGroup.add(backRoof);

    // Helle Holz-Innenverkleidung direkt unter dem hinteren Dach
    const backCeiling = new THREE.Mesh(
      new THREE.BoxGeometry(16.7, 0.08, backSlopeLen + 0.1),
      this.sharedMaterials.woodLight
    );
    backCeiling.position.set(-1.75, 6.58, -1.86);
    backCeiling.rotation.x = backSlopeAngle;
    this.classicLoftRoofGroup.add(backCeiling);

    // Kurzer dekorativer Front-Dachüberstand oben am First (neigt sich mit +rotation.x sanft nach vorne-unten, blockiert nie die Sicht!)
    const frontOverhang = new THREE.Mesh(
      new THREE.BoxGeometry(17.6, 0.22, 1.05),
      this.sharedMaterials.roofTile
    );
    frontOverhang.position.set(-1.75, 7.95, 0.28);
    frontOverhang.rotation.x = 0.52;
    this.classicLoftRoofGroup.add(frontOverhang);

    // Firstbalken & sichtbare Holz-Dachsparren (exakt parallel zur Dachschräge!)
    const ridgeBeam = new THREE.Mesh(
      new THREE.BoxGeometry(16.9, 0.22, 0.22),
      this.sharedMaterials.woodDark
    );
    ridgeBeam.position.set(-1.75, 8.15, -0.15);
    this.classicLoftRoofGroup.add(ridgeBeam);

    for (let bx = -9.0; bx <= 5.5; bx += 2.9) {
      const rafter = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.18, backSlopeLen - 0.05),
        this.sharedMaterials.woodDark
      );
      rafter.position.set(bx, 6.49, -1.84);
      rafter.rotation.x = backSlopeAngle;
      this.classicLoftRoofGroup.add(rafter);
    }

    // Niedrige Dachboden-Kniestockwand hinten + dezente Sockelleiste
    const kneeWall = new THREE.Mesh(
      new THREE.BoxGeometry(16.7, 0.86, 0.24),
      this._loftWallMat
    );
    kneeWall.position.set(-1.75, 4.78, -3.65);
    this.classicLoftRoofGroup.add(kneeWall);

    const loftBaseboard = new THREE.Mesh(
      new THREE.BoxGeometry(16.6, 0.16, 0.08),
      this._loftAccentMat
    );
    loftBaseboard.position.set(-1.75, 4.43, -3.51);
    group.add(loftBaseboard);

    group.add(this.classicLoftRoofGroup);

    // Charmante Puppenhaus-Holzbrüstung rund um das Treppenloch (links x=-2.84, rechts x=-1.56 entlang z=-2.92..-1.35, vorne z=-1.35)
    const railBaseY = 4.35;
    const railH = 0.58;
    const sideLen = 2.92 - 1.35; // 1.57
    const sideMidZ = (-2.92 + -1.35) * 0.5; // -2.135
    const frontLen = 2.84 - 1.56; // 1.28
    const frontMidX = (-2.84 + -1.56) * 0.5; // -2.20

    const cornerPostGeo = new THREE.CylinderGeometry(0.036, 0.042, railH, 8);
    const cornerCapGeo = new THREE.SphereGeometry(0.048, 10, 8);
    const spindleGeo = new THREE.CylinderGeometry(0.017, 0.02, railH - 0.07, 8);

    // 4 Eckpfosten (hinten offen bei z = -2.95 für den Durchgang aufs obere Podest!)
    const cornerCoords = [
      [-2.84, -2.92],
      [-2.84, -1.35],
      [-1.56, -2.92],
      [-1.56, -1.35]
    ];
    for (const [px, pz] of cornerCoords) {
      const post = new THREE.Mesh(cornerPostGeo, this.sharedMaterials.woodDark);
      post.position.set(px, railBaseY + railH * 0.5, pz);
      const cap = new THREE.Mesh(cornerCapGeo, this.sharedMaterials.woodWarm);
      cap.position.set(px, railBaseY + railH + 0.025, pz);
      group.add(post, cap);
    }

    // Linke & rechte Brüstung (x = -2.84 & x = -1.56, z = -2.92..-1.35)
    for (const rx of [-2.84, -1.56]) {
      const topBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.072, 0.055, sideLen + 0.06),
        this.sharedMaterials.woodDark
      );
      topBar.position.set(rx, railBaseY + railH - 0.022, sideMidZ);
      const botBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.058, 0.05, sideLen),
        this.sharedMaterials.woodWarm
      );
      botBar.position.set(rx, railBaseY + 0.03, sideMidZ);
      group.add(topBar, botBar);

      const sideSpindles = 6;
      for (let s = 1; s <= sideSpindles; s++) {
        const sz = -2.92 + (s / (sideSpindles + 1)) * sideLen;
        const sp = new THREE.Mesh(spindleGeo, this.sharedMaterials.woodWarm);
        sp.position.set(rx, railBaseY + railH * 0.5, sz);
        group.add(sp);
      }
    }

    // Vordere Brüstung (z = -1.35, x = -2.84..-1.56)
    const frontTopBar = new THREE.Mesh(
      new THREE.BoxGeometry(frontLen + 0.06, 0.055, 0.072),
      this.sharedMaterials.woodDark
    );
    frontTopBar.position.set(frontMidX, railBaseY + railH - 0.022, -1.35);
    const frontBotBar = new THREE.Mesh(
      new THREE.BoxGeometry(frontLen, 0.05, 0.058),
      this.sharedMaterials.woodWarm
    );
    frontBotBar.position.set(frontMidX, railBaseY + 0.03, -1.35);
    group.add(frontTopBar, frontBotBar);

    const frontSpindles = 5;
    for (let s = 1; s <= frontSpindles; s++) {
      const sx = -2.84 + (s / (frontSpindles + 1)) * frontLen;
      const sp = new THREE.Mesh(spindleGeo, this.sharedMaterials.woodWarm);
      sp.position.set(sx, railBaseY + railH * 0.5, -1.35);
      group.add(sp);
    }

    setShadows(group, true, true);

    // --- ZUSTAND 1: Gesperrter Dachboden (freundliches warmes Holz, helle Tücher & gemütliche Dachboden-Lampe) ---
    this.loftLockedGroup = new THREE.Group();
    this.loftLockedGroup.name = 'LoftLocked';

    const clothMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f1e4cf', '#dfd0b8', false),
      bumpMap: this.feltBump,
      bumpScale: 0.03,
      roughness: 0.94,
      emissive: '#382a1a',
      emissiveIntensity: 0.08
    });
    const cratePositions = [
      [-6.5, 4.35, 0.75, 1.05, 0.74, 0.85, 0.16],
      [-5.1, 4.35, 0.55, 0.85, 0.6, 0.76, -0.14],
      [1.8, 4.35, 0.72, 1.08, 0.76, 0.86, -0.18],
      [3.3, 4.35, 0.9, 0.82, 0.58, 0.78, 0.24]
    ];
    for (let i = 0; i < cratePositions.length; i++) {
      const [cx, floorY, cz, sx, sy, sz, rot] = cratePositions[i];
      const cy = floorY + sy / 2;
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(sx, sy, sz),
        i % 2 === 0 ? this.sharedMaterials.woodLight : this.sharedMaterials.woodWarm
      );
      crate.position.set(cx, cy, cz);
      crate.rotation.y = rot;
      const cover = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.06, 0.08, sz + 0.06), clothMat);
      cover.position.set(cx, floorY + sy + 0.02, cz);
      cover.rotation.y = rot;
      this.loftLockedGroup.add(crate, cover);
    }

    // Gemütliche warme Hängelampe über dem Schild, damit der Dachboden einladend statt düster wirkt
    const lockedLamp = new THREE.Group();
    lockedLamp.position.set(-1.8, 7.65, -0.05);
    const lCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.85, 6), this.sharedMaterials.woodDark);
    lCord.position.y = -0.42;
    const lShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.24, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: '#f8e6c8',
        emissive: '#ffcb7a',
        emissiveIntensity: 0.55,
        roughness: 0.65,
        side: THREE.DoubleSide
      })
    );
    lShade.position.y = -0.88;
    const lBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#fff4cc' })
    );
    lBulb.position.y = -0.94;
    lockedLamp.add(lCord, lShade, lBulb);
    this.loftLockedGroup.add(lockedLamp);

    // Einladendes 3D-Holzschild (userData: { interact: 'unlock_loft' })
    this.loftUnlockSign = new THREE.Group();
    this.loftUnlockSign.position.set(-1.8, 4.35, 0.4);

    const signPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.075, 1.45, 10),
      this.sharedMaterials.woodDark
    );
    signPost.position.y = 0.72;
    const signBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.1, 14),
      this.sharedMaterials.woodDark
    );
    signBase.position.y = 0.05;

    const signTex = createCanvasSignTexture('✨ Dachboden', '140 Taler · Klick!');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.08, 0.12),
      [
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6 }),
        this.sharedMaterials.woodWarm
      ]
    );
    signBoard.position.y = 1.45;
    signBoard.rotation.z = -0.03;

    this.loftUnlockSign.add(signPost, signBase, signBoard);
    setShadows(this.loftUnlockSign, true, true);
    tagTree(this.loftUnlockSign, {
      interact: 'unlock_loft',
      hoverInfo: {
        id: 'loftUnlockSign',
        icon: '✨',
        title: '🔒 Kuschel-Dachboden (140 🪙)',
        category: 'Ausbau',
        desc: 'Klicken zum Renovieren & Freischalten der oberen Etage',
        interact: 'unlock_loft'
      }
    });

    this.loftLockedGroup.add(this.loftUnlockSign);
    setShadows(this.loftLockedGroup, true, true);
    group.add(this.loftLockedGroup);

    // --- ZUSTAND 2: Freigeschalteter Traum-Dachboden (Lichterkette, Pastell-Teppich, Kissenburg, Ausgucke, Tipi, Spielbogen, Spieluhr) ---
    this.loftUnlockedGroup = new THREE.Group();
    this.loftUnlockedGroup.name = 'LoftUnlocked';

    // Weicher Pastell-Teppich in der Mitte (-1.6, 0.65 bleibt komplett frei!)
    const pastelRug = new THREE.Mesh(
      new THREE.CylinderGeometry(2.25, 2.32, 0.055, 32),
      new THREE.MeshStandardMaterial({
        map: createFeltTexture('#f2dce4', '#d9e8e3', true),
        bumpMap: this.feltBump,
        bumpScale: 0.04,
        roughness: 0.95
      })
    );
    pastelRug.position.set(-1.6, 4.38, 0.65);
    pastelRug.scale.set(1.25, 1, 0.78);
    pastelRug.receiveShadow = true;
    this.loftUnlockedGroup.add(pastelRug);

    // Hinweis: Kuschel-Kissenburg (`loftCushions`), Kuschel-Tipi (`loftTent`) und Feder-Spielbogen (`loftMobile`)
    // sind dynamische Start-Möbel und werden über `syncFurniture()` platziert.

    // 2. Beide Giebelfenster-Aussichtskissen auf flachen Holz-Podestchen (links & rechts)
    const westLookoutMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#cde6cf', '#ffffff', false),
      bumpMap: this.feltBump,
      bumpScale: 0.035,
      roughness: 0.94
    });
    const westLookout = this._buildLoftWindowLookout(-8.3, 4.35, 0.15, {
      id: 'loftWindowLeft',
      cushionMat: westLookoutMat,
      cushionRadius: 0.62,
      cushionScaleX: 1.08,
      cushionScaleY: 0.39,
      cushionScaleZ: 1.0,
      platformW: 1.48,
      platformD: 1.38
    });
    this.loftUnlockedGroup.add(westLookout);

    const eastLookout = this._buildLoftWindowLookout(5.45, 4.35, 0.2, {
      id: 'loftWindowRight',
      cushionMat: this.sharedMaterials.pillowOchre,
      cushionRadius: 0.58,
      cushionScaleX: 1.05,
      cushionScaleY: 0.42,
      cushionScaleZ: 1.14,
      platformW: 1.38,
      platformD: 1.44
    });
    this.loftUnlockedGroup.add(eastLookout);

    // 5. Dachboden-Spieluhr / Holz-Mini-Grammophon (x: 0.75, y: 4.35, z: -1.75)
    this.loftMusicBoxGroup = this._buildLoftMusicBox(0.75, 4.35, -1.75);
    this.loftUnlockedGroup.add(this.loftMusicBoxGroup);

    // 5b. Anklickbare warme Dachboden-Stehlampe (interact: 'roomLight', lightRoom: 'loft')
    this.loftLightSwitchGroup = this._buildLoftFloorLamp(-3.85, 4.35, -1.65);
    this.loftUnlockedGroup.add(this.loftLightSwitchGroup);

    // 6. Charmanter Ausbau-Hinweis fürs 2. Obergeschoss (nur sichtbar wenn Dachboden frei, aber 2. OG noch gesperrt)
    this.loftUpperHintSign = new THREE.Group();
    this.loftUpperHintSign.name = 'LoftUpperFloorHint';
    this.loftUpperHintSign.position.set(-0.55, 4.35, -2.55);
    const hPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.04, 0.85, 8),
      this.sharedMaterials.woodDark
    );
    hPost.position.y = 0.42;
    const hBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.06, 12),
      this.sharedMaterials.woodDark
    );
    hBase.position.y = 0.03;
    const hintTex = createCanvasSignTexture('🛏️ 2. Stock', 'Ausbaubar ✨');
    const hBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.56, 0.08),
      [
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        new THREE.MeshStandardMaterial({ map: hintTex, roughness: 0.62 }),
        this.sharedMaterials.woodWarm
      ]
    );
    hBoard.position.y = 0.96;
    hBoard.rotation.z = 0.03;
    this.loftUpperHintSign.add(hPost, hBase, hBoard);
    this._registerHoverTarget(this.loftUpperHintSign, {
      id: 'loftUpperHintSign',
      icon: '🛏️',
      title: '2. Obergeschoss ausbauen',
      category: 'Ausbau',
      desc: 'Schalte im Raum-Menü das Traum-Schlafzimmer oder das Seifenblasen-Atelier frei!'
    });
    this.loftUnlockedGroup.add(this.loftUpperHintSign);

    // Bunte Lichterkette quer unterm Giebeldach!
    const fairyColors = ['#ffd970', '#ff9eb5', '#9ee6cf', '#a6d2ff', '#ffbe7d'];
    const stringPoints = [];
    const bulbCount = 17;
    for (let i = 0; i < bulbCount; i++) {
      const t = i / (bulbCount - 1);
      const bx = -9.2 + t * 14.8;
      // Sanfte Girlanden-Wellen
      const arc = Math.abs(Math.sin(t * Math.PI * 3));
      const by = 7.42 - arc * 0.48;
      const bz = -0.75 + Math.sin(t * Math.PI) * 0.2;
      stringPoints.push(new THREE.Vector3(bx, by, bz));

      const col = fairyColors[i % fairyColors.length];
      const bulbMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.0,
        roughness: 0.25
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bulbMat);
      bulb.position.set(bx, by - 0.08, bz);
      this.loftUnlockedGroup.add(bulb);
      this.fairyBulbs.push({ mat: bulbMat, phase: i * 0.65 });
    }
    const wireCurve = new THREE.CatmullRomCurve3(stringPoints);
    const wireGeo = new THREE.TubeGeometry(wireCurve, 44, 0.014, 6, false);
    const wireMesh = new THREE.Mesh(wireGeo, this.sharedMaterials.woodDark);
    this.loftUnlockedGroup.add(wireMesh);

    setShadows(this.loftUnlockedGroup, true, true);
    group.add(this.loftUnlockedGroup);

    this.root.add(group);
  }

  _buildLoftCushionFort(x, y, z) {
    const fort = new THREE.Group();
    fort.name = 'LoftCushionFort';
    fort.position.set(x, y, z);

    // Weiche gesteppte Filz-Unterlage unter der Kissenburg
    const baseMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f5ead8', '#e5d4bc', true),
      bumpMap: this.feltBump,
      bumpScale: 0.032,
      roughness: 0.95
    });
    const basePad = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.032, 24), baseMat);
    basePad.scale.set(1.14, 1, 0.86);
    basePad.position.set(0.02, 0.016, -0.02);
    fort.add(basePad);

    // Die 3 gestapelten Pastell-Kissen an den exakten Weltkoordinaten (-7.4/-6.5/-7.0)
    const cushionSpecs = [
      { ox: -0.4, oy: 0.18, oz: 0.15, r: 0.56, h: 0.28, color: '#f4c6c2' },
      { ox: 0.5, oy: 0.18, oz: -0.1, r: 0.52, h: 0.26, color: '#c8dff0' },
      { ox: 0.0, oy: 0.39, oz: 0.0, r: 0.44, h: 0.24, color: '#f7e1a0' }
    ];
    const btnGeo = new THREE.SphereGeometry(0.028, 10, 8);
    for (const c of cushionSpecs) {
      const mat = new THREE.MeshStandardMaterial({
        map: createFeltTexture(c.color, '#ffffff', false),
        bumpMap: this.feltBump,
        bumpScale: 0.036,
        roughness: 0.94
      });
      const pillow = new THREE.Mesh(new THREE.SphereGeometry(c.r, 18, 14), mat);
      pillow.scale.set(1.1, c.h / c.r, 1.0);
      pillow.position.set(c.ox, c.oy, c.oz);
      fort.add(pillow);

      // Kleiner gestickter Filz-Knopf oben auf jedem Kissen
      const btn = new THREE.Mesh(btnGeo, this.sharedMaterials.pillowCream);
      btn.scale.set(1, 0.48, 1);
      btn.position.set(c.ox, c.oy + c.h - 0.008, c.oz);
      fort.add(btn);
    }

    // Gemütliche Nackenrolle hinten an der Kissenburg (Pastell-Lavendel)
    const bolsterMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#dfd2ec', '#cbb9de', true),
      bumpMap: this.feltBump,
      bumpScale: 0.036,
      roughness: 0.94
    });
    const bolster = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.58, 8, 14), bolsterMat);
    bolster.rotation.z = Math.PI / 2;
    bolster.rotation.y = 0.12;
    bolster.position.set(0.02, 0.22, -0.52);
    fort.add(bolster);

    setShadows(fort, true, true);
    return fort;
  }

  _buildLoftWindowLookout(x, y, z, cfg) {
    const lookout = new THREE.Group();
    lookout.name = cfg.id === 'loftWindowLeft' ? 'LoftWindowLeft' : 'LoftWindowRight';
    lookout.position.set(x, y, z);

    const pw = cfg.platformW || 1.44;
    const pd = cfg.platformD || 1.4;

    // 4 kleine gedrechselte Holz-Füßchen unter dem Podestchen
    const footGeo = new THREE.CylinderGeometry(0.052, 0.044, 0.055, 10);
    for (const fx of [-pw * 0.36, pw * 0.36]) {
      for (const fz of [-pd * 0.36, pd * 0.36]) {
        const foot = new THREE.Mesh(footGeo, this.sharedMaterials.woodDark);
        foot.position.set(fx, 0.028, fz);
        lookout.add(foot);
      }
    }

    // Flaches gemütliches abgerundetes Holz-Podestchen (Oberkante lokal y ≈ 0.125 -> Welt 4.475)
    const platShape = createRoundedRectShape(pw, pd, 0.2);
    const platGeo = new THREE.ExtrudeGeometry(platShape, {
      depth: 0.064,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.015,
      bevelSegments: 3
    });
    platGeo.rotateX(Math.PI / 2);
    const platform = new THREE.Mesh(platGeo, this.sharedMaterials.woodWarm);
    platform.position.set(0, 0.112, 0);
    this._registerClimbableSurface(platform, 'loft', { surfaceKind: 'loftWindow' });
    lookout.add(platform);

    // Zarte helle Holz-Zierkante rund um das Podestchen
    const trimShape = createRoundedRectShape(pw - 0.1, pd - 0.1, 0.16);
    const trimGeo = new THREE.ExtrudeGeometry(trimShape, {
      depth: 0.016,
      bevelEnabled: false
    });
    trimGeo.rotateX(Math.PI / 2);
    const trim = new THREE.Mesh(trimGeo, this.sharedMaterials.woodLight);
    trim.position.set(0, 0.132, 0);
    this._registerClimbableSurface(trim, 'loft', { surfaceKind: 'loftWindow' });
    lookout.add(trim);

    // Flauschiges Aussichtskissen oben auf dem Podest (Mitte lokal y = 0.22 -> Welt y ≈ 4.57)
    const r = cfg.cushionRadius || 0.6;
    const cushion = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), cfg.cushionMat);
    cushion.scale.set(cfg.cushionScaleX || 1.06, cfg.cushionScaleY || 0.4, cfg.cushionScaleZ || 1.05);
    cushion.position.set(0, 0.22, 0);
    this._registerClimbableSurface(cushion, 'loft', { surfaceKind: 'loftWindow' });
    lookout.add(cushion);

    // Feine cremefarbene Kissen-Biese & Mittelknopf als Puppenhaus-Detail
    const piping = new THREE.Mesh(
      new THREE.TorusGeometry(r * 0.99, 0.022, 8, 28),
      this.sharedMaterials.pillowCream
    );
    piping.rotation.x = Math.PI / 2;
    piping.scale.set(cfg.cushionScaleX || 1.06, cfg.cushionScaleZ || 1.05, 1);
    piping.position.set(0, 0.215, 0);
    lookout.add(piping);

    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), this.sharedMaterials.pillowCream);
    btn.scale.set(1, 0.45, 1);
    btn.position.set(0, 0.22 + r * (cfg.cushionScaleY || 0.4) - 0.008, 0);
    lookout.add(btn);

    setShadows(lookout, true, true);
    this._registerPetDropTarget(lookout, {
      room: 'loft',
      label: '🪟 Giebelfenster-Ausguck',
      kind: 'loftWindow',
      spotId: cfg.id === 'loftWindowLeft' ? 'loft_window_left' : 'loft_window_right',
      surfaceY: 4.58
    });
    this._registerHoverTarget(lookout, {
      id: cfg.id,
      icon: '🪟',
      title: 'Giebelfenster-Ausguck',
      category: 'Aussicht',
      desc: 'Gemütlicher Fensterplatz mit Blick über die ganze Schnurr-Allee'
    });
    return lookout;
  }

  _buildLoftTent(x, y, z) {
    const tent = new THREE.Group();
    tent.name = 'LoftCuddleTipi';
    tent.position.set(x, y, z);

    const baseR = 0.95;
    const topR = 0.11;
    const coneH = 1.84;
    const doorHalfAngle = 0.44; // Symmetrische Öffnung nach vorne (+Z)

    const tentFeltMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f8eedb', '#e7d6ba', false),
      bumpMap: this.feltBump,
      bumpScale: 0.038,
      roughness: 0.94,
      side: THREE.DoubleSide
    });
    const hemTrimMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f2c8bc', '#e2b0a2', true),
      bumpMap: this.feltBump,
      bumpScale: 0.034,
      roughness: 0.94,
      side: THREE.DoubleSide
    });
    const flapMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f4d2cc', '#e5b9b2', true),
      bumpMap: this.feltBump,
      bumpScale: 0.036,
      roughness: 0.94
    });

    // 1. Haupt-Filzmantel des Tipis (geöffnet nach +Z)
    const canopyGeo = new THREE.CylinderGeometry(
      topR,
      baseR,
      coneH,
      24,
      3,
      true,
      doorHalfAngle,
      Math.PI * 2 - doorHalfAngle * 2
    );
    const canopy = new THREE.Mesh(canopyGeo, tentFeltMat);
    canopy.position.y = coneH * 0.5 + 0.01;
    tent.add(canopy);

    // Oberer Front-Giebel über der Eingangsöffnung (schließt das oberste Drittel zu einem gemütlichen Zelt-Tor)
    const browH = 0.68;
    const browBotR = baseR + (topR - baseR) * ((coneH - browH) / coneH);
    const browGeo = new THREE.CylinderGeometry(
      topR + 0.004,
      browBotR + 0.004,
      browH,
      10,
      1,
      true,
      -doorHalfAngle - 0.02,
      (doorHalfAngle + 0.02) * 2
    );
    const brow = new THREE.Mesh(browGeo, tentFeltMat);
    brow.position.y = 0.01 + coneH - browH * 0.5;
    tent.add(brow);

    // Liebevolle pastellrosa Filz-Borte unten am Zeltsaum
    const hemH = 0.24;
    const hemTopR = baseR + (topR - baseR) * (hemH / coneH);
    const hemGeo = new THREE.CylinderGeometry(
      hemTopR + 0.008,
      baseR + 0.008,
      hemH,
      24,
      1,
      true,
      doorHalfAngle,
      Math.PI * 2 - doorHalfAngle * 2
    );
    const hem = new THREE.Mesh(hemGeo, hemTrimMat);
    hem.position.y = hemH * 0.5 + 0.01;
    tent.add(hem);

    // 2. Aufgerollte Eingangs-Klappen links & rechts der +Z-Öffnung mit kleinen Bändern
    const upAxis = new THREE.Vector3(0, 1, 0);
    const doorTopY = 0.01 + coneH - browH; // ≈ 1.17
    const tieMat = new THREE.MeshStandardMaterial({ color: '#9ad3bf', roughness: 0.85 });
    for (const side of [-1, 1]) {
      const a = side * doorHalfAngle;
      const pBot = new THREE.Vector3(Math.sin(a) * (baseR + 0.01), 0.05, Math.cos(a) * (baseR + 0.01));
      const pTop = new THREE.Vector3(Math.sin(a) * (browBotR + 0.02), doorTopY + 0.02, Math.cos(a) * (browBotR + 0.02));
      const dir = new THREE.Vector3().subVectors(pTop, pBot);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(pBot, pTop).multiplyScalar(0.5);
      // Leicht nach außen gerollt, damit der Eingang weit einladend bleibt
      mid.x += side * 0.055;
      mid.z += 0.035;

      const flapRoll = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, Math.max(0.2, len - 0.14), 8, 12), flapMat);
      flapRoll.position.copy(mid);
      flapRoll.quaternion.setFromUnitVectors(upAxis, dir.clone().normalize());
      tent.add(flapRoll);

      for (const f of [0.32, 0.68]) {
        const tiePos = new THREE.Vector3().lerpVectors(pBot, pTop, f);
        tiePos.x += side * 0.055;
        tiePos.z += 0.035;
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 6, 14), tieMat);
        tie.position.copy(tiePos);
        tie.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize());
        tent.add(tie);
      }
    }

    // 3. 4 gekreuzte warme Holz-Zeltstangen (ragen oben dekorativ über die Spitze hinaus)
    const poleAngles = [0.56, 2.38, -2.38, -0.56];
    const poleCrossY = 1.78;
    const poleTopY = 2.12;
    const poleMat = this.sharedMaterials.woodWarm;
    const poleTipPositions = [];

    for (const pa of poleAngles) {
      const pStart = new THREE.Vector3(Math.sin(pa) * (baseR - 0.01), 0.02, Math.cos(pa) * (baseR - 0.01));
      const pCross = new THREE.Vector3(0, poleCrossY, 0);
      const dir = new THREE.Vector3().subVectors(pCross, pStart).normalize();
      const extraLen = (poleTopY - poleCrossY) / Math.max(0.2, dir.y);
      const pEnd = pCross.clone().addScaledVector(dir, extraLen);
      const fullVec = new THREE.Vector3().subVectors(pEnd, pStart);
      const poleLen = fullVec.length();

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, poleLen, 10), poleMat);
      pole.position.copy(pStart).addScaledVector(fullVec, 0.5);
      pole.quaternion.setFromUnitVectors(upAxis, dir);
      tent.add(pole);

      // Kleine abgerundete Holzkugel an jeder Stangenspitze
      const tipCap = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), this.sharedMaterials.woodLight);
      tipCap.position.copy(pEnd);
      tent.add(tipCap);
      poleTipPositions.push(pEnd);
    }

    // Filz-Schnurwicklung an der Stangenkreuzung
    const ropeMat = new THREE.MeshStandardMaterial({ color: '#d99e73', roughness: 0.88 });
    for (const ry of [1.74, 1.79, 1.84]) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 8, 18), ropeMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.y = ry;
      tent.add(wrap);
    }

    // 4. Kleine bunte Wimpel & goldene Sternchen an Spitze & Zelt-Eingang
    const pennantColors = ['#ff9eb5', '#9ee0c9', '#ffe07d', '#a6d2ff'];
    const pennantMats = pennantColors.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.84,
          side: THREE.DoubleSide
        })
    );
    const flagGeo = new THREE.ConeGeometry(0.068, 0.145, 3);
    const starGeo = new THREE.OctahedronGeometry(0.048, 0);

    // Bunte Mini-Wimpel & goldene Sternchen an den 4 Stangenspitzen
    for (let i = 0; i < poleTipPositions.length; i++) {
      const tip = poleTipPositions[i];
      const flag = new THREE.Mesh(flagGeo, pennantMats[i % pennantMats.length]);
      flag.scale.set(1.0, 1.0, 0.28);
      flag.rotation.z = Math.PI + (i % 2 === 0 ? 0.16 : -0.16);
      flag.rotation.y = i * 0.8;
      flag.position.set(tip.x * 1.12, tip.y - 0.09, tip.z * 1.12);
      tent.add(flag);

      const star = new THREE.Mesh(starGeo, this.sharedMaterials.brass);
      star.scale.set(1, 1, 0.45);
      star.position.set(tip.x, tip.y + 0.045, tip.z);
      star.rotation.y = i * 0.7;
      tent.add(star);
    }

    // Kleine Wimpel-Girlande sanft geschwungen über dem Eingangsbogen
    for (let i = 0; i < 5; i++) {
      const frac = i / 4;
      const a = -doorHalfAngle * 0.85 + frac * doorHalfAngle * 1.7;
      const sag = Math.sin(frac * Math.PI) * 0.055;
      const rFlag = browBotR + 0.045;
      const fMesh = new THREE.Mesh(flagGeo, pennantMats[i % pennantMats.length]);
      fMesh.scale.set(0.75, 0.78, 0.25);
      fMesh.rotation.x = Math.PI;
      fMesh.rotation.y = a;
      fMesh.position.set(Math.sin(a) * rFlag, doorTopY + 0.04 - sag, Math.cos(a) * rFlag);
      tent.add(fMesh);
    }

    // 5. Superweiches mint-/rosa Kuschelkissen im Inneren (Mitte bei Welt y = 4.46 => lokal y = 0.11!)
    const mintPillowMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#c7e8dc', '#aed8ca', false),
      bumpMap: this.feltBump,
      bumpScale: 0.04,
      roughness: 0.95
    });
    const pinkPillowMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f7cad3', '#eab2be', false),
      bumpMap: this.feltBump,
      bumpScale: 0.04,
      roughness: 0.95
    });

    const innerCushion = new THREE.Mesh(new THREE.SphereGeometry(0.74, 22, 14), mintPillowMat);
    innerCushion.scale.set(1.04, 0.17, 1.0);
    innerCushion.position.set(0, 0.11, -0.02);
    tent.add(innerCushion);

    const cushionTrim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.03, 8, 28), pinkPillowMat);
    cushionTrim.rotation.x = Math.PI / 2;
    cushionTrim.position.set(0, 0.105, -0.02);
    tent.add(cushionTrim);

    // Kleines flauschiges rosa Dekokissen hinten im Zelt
    const accentPillow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), pinkPillowMat);
    accentPillow.scale.set(1.22, 0.65, 0.72);
    accentPillow.position.set(-0.22, 0.25, -0.34);
    accentPillow.rotation.set(-0.32, 0.35, 0.12);
    tent.add(accentPillow);

    // Kleine Filz-Steppknöpfchen auf dem Kissen
    const tuftGeo = new THREE.SphereGeometry(0.024, 8, 6);
    for (const [tx, tz] of [[0, -0.02], [-0.26, 0.14], [0.26, 0.12]]) {
      const tuft = new THREE.Mesh(tuftGeo, this.sharedMaterials.pillowCream);
      tuft.scale.set(1, 0.45, 1);
      tuft.position.set(tx, 0.23, tz);
      tent.add(tuft);
    }

    setShadows(tent, true, true);
    return tent;
  }

  _buildLoftFloorLamp(x, y, z) {
    const lamp = new THREE.Group();
    lamp.name = 'LoftSwitchFloorLamp';
    lamp.position.set(x, y, z);

    // Gedrechselter Holzfuß + Messingring + warmer Holzschaft
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.30, 0.085, 18),
      this.sharedMaterials.woodDark
    );
    base.position.y = 0.042;
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.024, 8, 18),
      this.sharedMaterials.brass
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.10;
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.042, 1.66, 12),
      this.sharedMaterials.woodWarm
    );
    pole.position.y = 0.91;

    // Warmer gesteppter Filz-Lampenschirm mit weicher Plissee-Optik
    this.loftLampShadeMat = new THREE.MeshStandardMaterial({
      color: '#fff1d4',
      map: createFeltTexture('#fff2d9', '#f0dab5', true),
      bumpMap: this.feltBump,
      bumpScale: 0.03,
      emissive: '#ffbd5e',
      emissiveIntensity: 0.52,
      roughness: 0.84,
      side: THREE.DoubleSide
    });
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.36, 0.44, 18, 1, true),
      this.loftLampShadeMat
    );
    shade.position.y = 1.88;

    const shadeTrimTop = new THREE.Mesh(
      new THREE.TorusGeometry(0.20, 0.016, 8, 20),
      this.sharedMaterials.brass
    );
    shadeTrimTop.rotation.x = Math.PI / 2;
    shadeTrimTop.position.y = 2.10;

    const shadeTrimBot = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.018, 8, 22),
      this.sharedMaterials.woodWarm
    );
    shadeTrimBot.rotation.x = Math.PI / 2;
    shadeTrimBot.position.y = 1.66;

    // Glühbirne + kleiner goldener Zugschalter-Bömmel
    this.loftLampBulbMat = new THREE.MeshStandardMaterial({
      color: '#fff8dc',
      emissive: '#ffdf88',
      emissiveIntensity: 1.1,
      roughness: 0.22
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), this.loftLampBulbMat);
    bulb.position.y = 1.84;

    const pullCord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.26, 6),
      this.sharedMaterials.brass
    );
    pullCord.position.set(0.14, 1.56, 0.06);
    const pullBead = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), this.sharedMaterials.brass);
    pullBead.position.set(0.14, 1.42, 0.06);

    // Sanfter warmer Licht-Halo
    this.loftLampHaloMat = new THREE.SpriteMaterial({
      map: createSkyGlowTexture('rgba(255, 240, 184, 0.92)', 'rgba(255, 198, 104, 0.34)'),
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(this.loftLampHaloMat);
    halo.position.y = 1.86;
    halo.scale.set(1.25, 1.25, 1);

    // Großzügige unsichtbare Klick-Hitbox für entspanntes Schalten
    const hitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.38, 2.22, 12),
      this.sharedMaterials.hitInvisible
    );
    hitbox.position.y = 1.11;

    lamp.add(base, collar, pole, shade, shadeTrimTop, shadeTrimBot, bulb, pullCord, pullBead, halo, hitbox);
    setShadows(lamp, true, true);
    hitbox.castShadow = false;
    hitbox.receiveShadow = false;
    tagTree(lamp, { interact: 'roomLight', lightRoom: 'loft' });
    this._registerHoverTarget(lamp, {
      id: 'roomLight_loft',
      icon: '💡',
      title: '💡 Dachboden-Licht',
      category: 'Beleuchtung',
      desc: 'Klicken zum Ein- oder Ausschalten!',
      interact: 'roomLight',
      lightRoom: 'loft'
    });
    return lamp;
  }

  _buildLoftMobile(x, y, z) {
    const mobile = new THREE.Group();
    mobile.name = 'LoftFeatherMobile';
    mobile.position.set(x, y, z);

    const frameW = 1.15;
    const halfW = frameW * 0.5;
    const frameH = 1.48;
    const barY = 1.38;
    const splayZ = 0.35;
    const upAxis = new THREE.Vector3(0, 1, 0);

    // 1. Handgemachtes Holz-A-Frame-Spielgerüst links & rechts
    const footGeo = new THREE.CylinderGeometry(0.04, 0.046, 0.036, 10);
    const finialGeo = new THREE.SphereGeometry(0.044, 10, 8);

    for (const side of [-1, 1]) {
      const sx = side * halfW;
      const apex = new THREE.Vector3(sx, frameH, 0);

      for (const zDir of [-1, 1]) {
        const footPos = new THREE.Vector3(sx, 0.018, zDir * splayZ);
        const legVec = new THREE.Vector3().subVectors(apex, footPos);
        const legLen = legVec.length();

        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.026, 0.034, legLen, 10),
          this.sharedMaterials.woodWarm
        );
        leg.position.copy(footPos).addScaledVector(legVec, 0.5);
        leg.quaternion.setFromUnitVectors(upAxis, legVec.clone().normalize());
        mobile.add(leg);

        const foot = new THREE.Mesh(footGeo, this.sharedMaterials.woodDark);
        foot.position.copy(footPos);
        mobile.add(foot);
      }

      // Untere Querverstrebung pro A-Bein für stabilen Puppenhaus-Stand
      const brace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, splayZ * 1.68, 8),
        this.sharedMaterials.woodDark
      );
      brace.rotation.x = Math.PI / 2;
      brace.position.set(sx, 0.24, 0);
      mobile.add(brace);

      // Abgerundete Holzkugel oben auf der A-Spitze
      const cap = new THREE.Mesh(finialGeo, this.sharedMaterials.woodLight);
      cap.position.set(sx, frameH + 0.01, 0);
      mobile.add(cap);
    }

    // Oberer Querbalken bei lokal y = 1.38 + dekorative Holzperlen
    const crossbar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.029, 0.029, frameW + 0.16, 12),
      this.sharedMaterials.woodDark
    );
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, barY, 0);
    mobile.add(crossbar);

    for (const side of [-1, 1]) {
      const endKnob = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), this.sharedMaterials.woodWarm);
      endKnob.position.set(side * (halfW + 0.085), barY, 0);
      mobile.add(endKnob);
    }

    const beadColors = ['#f6b4bd', '#a4decb', '#fae08c', '#c2daf2'];
    const beadGeo = new THREE.SphereGeometry(0.044, 10, 8);
    const beadXs = [-0.24, -0.14, 0.14, 0.24];
    for (let i = 0; i < beadXs.length; i++) {
      const bead = new THREE.Mesh(
        beadGeo,
        new THREE.MeshStandardMaterial({ color: beadColors[i], roughness: 0.55 })
      );
      bead.position.set(beadXs[i], barY, 0);
      mobile.add(bead);
    }

    // Kleine Messing-Aufhängeöse mittig am Querbalken
    const eyelet = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 14), this.sharedMaterials.brass);
    eyelet.position.set(0, barY - 0.024, 0);
    mobile.add(eyelet);

    // 2. Animierbares Pendel (Pivot bei lokal y = 1.38 -> Welt y = 5.73; Wollknäuel bei lokal -0.78 -> Welt y = 4.95!)
    const pendulum = new THREE.Group();
    pendulum.name = 'LoftMobilePendulum';
    pendulum.position.set(0, barY, 0);

    // Feine Baumwollschnur
    const cordMat = new THREE.MeshStandardMaterial({ color: '#f2e4cc', roughness: 0.92 });
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6), cordMat);
    cord.position.y = -0.36;
    pendulum.add(cord);

    // Weiches rosa/korallenfarbenes Wollknäuel (Welt y = 5.73 - 0.78 = 4.95!)
    const yarnBallGroup = new THREE.Group();
    yarnBallGroup.position.set(0, -0.78, 0);

    const yarnCoreMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f28f88', '#df6f6a', true),
      bumpMap: this.feltBump,
      bumpScale: 0.048,
      roughness: 0.94
    });
    const yarnCore = new THREE.Mesh(new THREE.SphereGeometry(0.112, 16, 14), yarnCoreMat);
    yarnBallGroup.add(yarnCore);

    // Gewickelte Garn-Stränge rund um das Wollknäuel
    const wrapMatA = new THREE.MeshStandardMaterial({
      color: '#f6a8a0',
      bumpMap: this.feltBump,
      bumpScale: 0.03,
      roughness: 0.93
    });
    const wrapMatB = new THREE.MeshStandardMaterial({
      color: '#e57771',
      bumpMap: this.feltBump,
      bumpScale: 0.03,
      roughness: 0.93
    });
    const wrapGeo = new THREE.TorusGeometry(0.106, 0.017, 7, 20);
    const wrapRotations = [
      [0.4, 0.2, 0.1],
      [1.35, -0.5, 0.7],
      [0.85, 1.15, -0.4],
      [-0.55, 0.65, 1.25]
    ];
    for (let i = 0; i < wrapRotations.length; i++) {
      const [rx, ry, rz] = wrapRotations[i];
      const wrap = new THREE.Mesh(wrapGeo, i % 2 === 0 ? wrapMatA : wrapMatB);
      wrap.rotation.set(rx, ry, rz);
      yarnBallGroup.add(wrap);
    }
    pendulum.add(yarnBallGroup);

    // Kurzes Schnürchen + kleines goldenes Glöckchen unter dem Wollknäuel
    const subCord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), cordMat);
    subCord.position.y = -0.90;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), this.sharedMaterials.brass);
    bell.position.y = -0.94;
    const bellBand = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 14), this.sharedMaterials.brass);
    bellBand.rotation.x = Math.PI / 2;
    bellBand.position.y = -0.94;
    const bellClapper = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), this.sharedMaterials.woodDark);
    bellClapper.position.y = -0.972;
    pendulum.add(subCord, bell, bellBand, bellClapper);

    // Zwei weiche Filz-Federchen (Pastell-Mint & warmes Aprikosen-Creme)
    const featherConfigs = [
      { colorA: '#9fe0ca', colorB: '#7dc9b0', rotZ: -0.34, rotY: 0.25, ox: -0.025 },
      { colorA: '#ffd89e', colorB: '#f2ba74', rotZ: 0.36, rotY: -0.28, ox: 0.025 }
    ];
    for (const fc of featherConfigs) {
      const feather = new THREE.Group();
      feather.position.set(fc.ox, -0.965, 0);
      feather.rotation.set(0.08, fc.rotY, fc.rotZ);

      const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0035, 0.16, 6), cordMat);
      quill.position.y = -0.08;
      const plumeMat = new THREE.MeshStandardMaterial({
        map: createFeltTexture(fc.colorA, fc.colorB, false),
        bumpMap: this.feltBump,
        bumpScale: 0.03,
        roughness: 0.94
      });
      const plumeMain = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), plumeMat);
      plumeMain.scale.set(0.74, 2.05, 0.22);
      plumeMain.position.y = -0.105;
      const plumeTip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), plumeMat);
      plumeTip.scale.set(0.65, 1.35, 0.2);
      plumeTip.position.y = -0.175;
      feather.add(quill, plumeMain, plumeTip);
      pendulum.add(feather);
    }

    mobile.add(pendulum);
    mobile.userData._pendulum = pendulum;

    setShadows(mobile, true, true);
    return mobile;
  }

  _buildLoftMusicBox(x, y, z) {
    const musicBox = new THREE.Group();
    musicBox.name = 'LoftMusicBox';
    musicBox.position.set(x, y, z);

    // 1. Niedliches rundes Holz-Hockerchen (height = 0.44)
    const stoolH = 0.44;
    const seatTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.32, 0.054, 24),
      this.sharedMaterials.woodWarm
    );
    seatTop.position.y = stoolH - 0.027;
    const seatLip = new THREE.Mesh(
      new THREE.TorusGeometry(0.326, 0.02, 8, 24),
      this.sharedMaterials.woodLight
    );
    seatLip.rotation.x = Math.PI / 2;
    seatLip.position.y = stoolH - 0.026;
    musicBox.add(seatTop, seatLip);

    // 4 leicht ausgestellte gedrechselte Hocker-Beinchen + Fußring
    const legGeo = new THREE.CylinderGeometry(0.026, 0.019, 0.425, 10);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(legGeo, this.sharedMaterials.woodDark);
      leg.position.set(Math.cos(a) * 0.205, 0.21, Math.sin(a) * 0.205);
      leg.rotation.z = -Math.cos(a) * 0.1;
      leg.rotation.x = Math.sin(a) * 0.1;
      musicBox.add(leg);
    }
    const legRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.185, 0.013, 8, 20),
      this.sharedMaterials.woodWarm
    );
    legRing.rotation.x = Math.PI / 2;
    legRing.position.y = 0.145;
    musicBox.add(legRing);

    // Kleines cremefarbenes Filz-Deckchen oben auf dem Hocker
    const doily = new THREE.Mesh(
      new THREE.CylinderGeometry(0.275, 0.28, 0.01, 22),
      this.sharedMaterials.pillowCream
    );
    doily.position.y = stoolH + 0.005;
    musicBox.add(doily);

    // 2. Handgeschnitzte Holz-Spieluhr auf dem Hockerchen
    const boxBaseY = stoolH + 0.01; // 0.45
    const footBallGeo = new THREE.SphereGeometry(0.018, 8, 6);
    for (const fx of [-0.16, 0.16]) {
      for (const fz of [-0.14, 0.14]) {
        const fb = new THREE.Mesh(footBallGeo, this.sharedMaterials.brass);
        fb.position.set(fx, boxBaseY + 0.01, fz);
        musicBox.add(fb);
      }
    }

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(0.41, 0.036, 0.37),
      this.sharedMaterials.woodDark
    );
    plinth.position.y = boxBaseY + 0.032;

    const cabinet = new THREE.Mesh(
      new THREE.BoxGeometry(0.37, 0.175, 0.33),
      this.sharedMaterials.woodWarm
    );
    cabinet.position.y = boxBaseY + 0.132;

    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(0.40, 0.028, 0.36),
      this.sharedMaterials.woodLight
    );
    cornice.position.y = boxBaseY + 0.228;
    musicBox.add(plinth, cabinet, cornice);

    // Kleines goldenes Front-Emblem / Spieluhr-Schlösschen
    const emblemPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.012, 16),
      this.sharedMaterials.brass
    );
    emblemPlate.rotation.x = Math.PI / 2;
    emblemPlate.position.set(0, boxBaseY + 0.132, 0.168);
    const emblemDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 8, 6),
      this.sharedMaterials.ceramicCream
    );
    emblemDot.position.set(0, boxBaseY + 0.132, 0.176);
    musicBox.add(emblemPlate, emblemDot);

    // 3. Warmer schimmernder Leuchtring rund um die Spieluhr-Walze (sichtbar wenn aktiv!)
    const deckY = boxBaseY + 0.244; // 0.694
    this.loftMusicBoxGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffe694',
      emissive: '#ffbe4a',
      emissiveIntensity: 0.0,
      transparent: true,
      opacity: 0.0,
      roughness: 0.25,
      depthWrite: false
    });
    this.loftMusicBoxGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.162, 0.014, 10, 28),
      this.loftMusicBoxGlowMat
    );
    this.loftMusicBoxGlowRing.rotation.x = Math.PI / 2;
    this.loftMusicBoxGlowRing.position.set(0, deckY + 0.008, 0.01);
    this.loftMusicBoxGlowRing.visible = false;
    musicBox.add(this.loftMusicBoxGlowRing);

    // 4. Sich drehende pastellfarbene Musik-Walze / Schallplatte (this.loftMusicBoxDisc)
    const discGroup = new THREE.Group();
    discGroup.name = 'LoftMusicBoxDisc';
    discGroup.position.set(0, deckY + 0.004, 0.01);

    const platter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.156, 0.016, 24),
      this.sharedMaterials.brass
    );
    platter.position.y = 0.008;

    const recordMat = new THREE.MeshStandardMaterial({
      color: '#a3dad1',
      roughness: 0.36,
      metalness: 0.08
    });
    const record = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.014, 24), recordMat);
    record.position.y = 0.02;

    const grooveMat = new THREE.MeshStandardMaterial({ color: '#78b8ae', roughness: 0.45 });
    for (const gr of [0.115, 0.086]) {
      const groove = new THREE.Mesh(new THREE.TorusGeometry(gr, 0.0035, 6, 24), grooveMat);
      groove.rotation.x = Math.PI / 2;
      groove.position.y = 0.028;
      discGroup.add(groove);
    }

    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.016, 18),
      new THREE.MeshStandardMaterial({ color: '#f7b8c6', roughness: 0.55 })
    );
    label.position.y = 0.022;

    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.013, 0.052, 8),
      this.sharedMaterials.brass
    );
    spindle.position.y = 0.042;

    // 3 kleine goldene Musik-Stifte auf der Scheibe, damit die Drehung wunderbar lesbar ist!
    const pinGeo = new THREE.SphereGeometry(0.011, 8, 6);
    for (let i = 0; i < 3; i++) {
      const pa = (i / 3) * Math.PI * 2 + 0.35;
      const pin = new THREE.Mesh(pinGeo, this.sharedMaterials.brass);
      pin.position.set(Math.cos(pa) * 0.102, 0.032, Math.sin(pa) * 0.102);
      discGroup.add(pin);
    }

    discGroup.add(platter, record, label, spindle);
    musicBox.add(discGroup);
    this.loftMusicBoxDisc = discGroup;

    // 5. Kleine sich drehende Messing-Kurbel rechts am Gehäuse (this.loftMusicBoxCrank)
    const crankGroup = new THREE.Group();
    crankGroup.name = 'LoftMusicBoxCrank';
    crankGroup.position.set(0.188, boxBaseY + 0.135, 0);

    const axle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.072, 8),
      this.sharedMaterials.brass
    );
    axle.rotation.z = Math.PI / 2;
    axle.position.x = 0.032;

    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0095, 0.0095, 0.095, 8),
      this.sharedMaterials.brass
    );
    arm.position.set(0.064, 0.046, 0);

    const knob = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.015, 0.032, 6, 8),
      this.sharedMaterials.woodDark
    );
    knob.rotation.z = Math.PI / 2;
    knob.position.set(0.092, 0.092, 0);

    crankGroup.add(axle, arm, knob);
    musicBox.add(crankGroup);
    this.loftMusicBoxCrank = crankGroup;

    // 6. Kleiner warmgoldener Schalltrichter (Mini-Grammophon-Horn) hinten links
    const hornBrassMat = new THREE.MeshStandardMaterial({
      color: '#ecc054',
      emissive: '#4d3208',
      emissiveIntensity: 0.14,
      roughness: 0.26,
      metalness: 0.78,
      side: THREE.DoubleSide
    });

    const bracket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.034, 0.055, 10),
      this.sharedMaterials.brass
    );
    bracket.position.set(-0.12, deckY + 0.024, -0.105);
    musicBox.add(bracket);

    // Kleiner Abtastarm zur Schallplatte
    const toneArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.007, 0.14, 6),
      this.sharedMaterials.brass
    );
    toneArm.rotation.z = Math.PI / 2;
    toneArm.rotation.y = -0.68;
    toneArm.position.set(-0.075, deckY + 0.052, -0.055);
    musicBox.add(toneArm);

    // Geschwungener Messing-Schwanenhals
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.12, deckY + 0.045, -0.105),
      new THREE.Vector3(-0.135, deckY + 0.145, -0.125),
      new THREE.Vector3(-0.105, deckY + 0.235, -0.085),
      new THREE.Vector3(-0.062, deckY + 0.265, -0.025)
    ]);
    const neckMesh = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 16, 0.019, 8, false), hornBrassMat);
    musicBox.add(neckMesh);

    // Geschwungener goldener Schalltrichter via LatheGeometry
    const hornPoints = [
      new THREE.Vector2(0.019, 0.0),
      new THREE.Vector2(0.028, 0.05),
      new THREE.Vector2(0.048, 0.105),
      new THREE.Vector2(0.082, 0.16),
      new THREE.Vector2(0.132, 0.215),
      new THREE.Vector2(0.168, 0.255)
    ];
    const hornGeo = new THREE.LatheGeometry(hornPoints, 20);
    const hornGroup = new THREE.Group();
    hornGroup.position.set(-0.062, deckY + 0.265, -0.025);
    // Trichter schaut freundlich nach vorne (+Z) & leicht nach rechts oben!
    hornGroup.rotation.set(1.16, 0.34, -0.14);

    const hornBell = new THREE.Mesh(hornGeo, hornBrassMat);
    const hornRim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.012, 8, 22), hornBrassMat);
    hornRim.rotation.x = Math.PI / 2;
    hornRim.position.y = 0.255;
    hornGroup.add(hornBell, hornRim);
    musicBox.add(hornGroup);

    this._musicBoxActive = false;

    setShadows(musicBox, true, true);
    tagTree(musicBox, { interact: 'musicbox' });
    this._registerHoverTarget(musicBox, {
      id: 'loftMusicBox',
      icon: '🎵',
      title: 'Dachboden-Spieluhr',
      category: 'Interaktiv',
      desc: 'Klicken für eine sanfte Spieluhr-Melodie – lockt neugierige Tiere nach oben!',
      interact: 'musicbox'
    });
    return musicBox;
  }

  // ===========================================================================
  // 2. OBERGESCHOSS (y = 8.35): Traum-Schlafzimmer & Seifenblasen-Atelier
  // ===========================================================================

  _buildUpperFloor() {
    this.upperFloorGroup = new THREE.Group();
    this.upperFloorGroup.name = 'UpperFloorSecondStory';
    this.upperFloorGroup.visible = false;

    const floorY = 8.35;

    // 1. Volle Dachboden-Wände (y = 4.35..8.35), sobald der 2. Stock aufgesetzt ist
    const loftWallMat = this._loftWallMat || this.sharedMaterials.wallLoft;
    const loftAccentMat = this._loftAccentMat || this.sharedMaterials.woodWarm;
    const loftBackWall = new THREE.Mesh(
      new THREE.BoxGeometry(16.7, 4.0, 0.24),
      loftWallMat
    );
    loftBackWall.position.set(-1.75, 6.35, -3.65);
    this.upperFloorGroup.add(loftBackWall);

    // Linke & rechte 1.-OG-Außenwände mit kleinem rundem Fenster
    const loftSideShape = new THREE.Shape();
    loftSideShape.moveTo(-3.35, 0);
    loftSideShape.lineTo(3.65, 0);
    loftSideShape.lineTo(3.65, 4.0);
    loftSideShape.lineTo(-3.35, 4.0);
    loftSideShape.closePath();
    const sideHole = new THREE.Path();
    sideHole.absarc(-0.2, 2.05, 0.62, 0, Math.PI * 2, true);
    loftSideShape.holes.push(sideHole);
    const loftSideGeo = new THREE.ExtrudeGeometry(loftSideShape, { depth: 0.24, bevelEnabled: false });
    loftSideGeo.rotateY(Math.PI / 2);

    const loftLeftWall = new THREE.Mesh(loftSideGeo, loftWallMat);
    loftLeftWall.position.set(-10.2, 4.35, 0);
    const loftRightWall = new THREE.Mesh(loftSideGeo, loftWallMat);
    loftRightWall.position.set(6.42, 4.35, 0);
    this.upperFloorGroup.add(loftLeftWall, loftRightWall);

    for (const gx of [-10.06, 6.54]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.64, 0.065, 10, 24),
        loftAccentMat
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(gx, 6.4, 0.2);
      const skyDiskMat = new THREE.MeshBasicMaterial({ color: '#ffefc7', side: THREE.DoubleSide });
      const skyDisk = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), skyDiskMat);
      skyDisk.rotation.y = Math.PI / 2;
      skyDisk.position.set(gx, 6.4, 0.2);
      this.windowBackdrops.push(skyDiskMat);
      this.upperFloorGroup.add(ring, skyDisk);
    }

    // 2. 2.-OG-Fußbodenplatte (top y = 8.35) mit echtem Treppen-Durchbruch über x = -0.55 (x: -1.12..0.02, z: -2.78..-1.12)
    const upperFloorParts = [
      // Linker Schlafzimmer-Bereich (x: -10.1..-1.12, z: -3.65..3.4)
      { w: 8.98, d: 7.05, x: -5.61, z: -0.125 },
      // Rechter Atelier-Bereich (x: 0.02..6.6, z: -3.65..3.4)
      { w: 6.58, d: 7.05, x: 3.31, z: -0.125 },
      // Vorderer Verbindungs-Steg vor der oberen Treppe (x: -1.12..0.02, z: -1.12..3.4)
      { w: 1.14, d: 4.52, x: -0.55, z: 1.14 },
      // Oberes Treppen-Podest hinter der obersten Stufe (x: -1.12..0.02, z: -3.65..-2.78)
      { w: 1.14, d: 0.87, x: -0.55, z: -3.215 }
    ];
    const bedroomFloorMat = this.sharedMaterials.woodFloor.clone();
    const atelierFloorMat = this.sharedMaterials.woodFloor.clone();
    this._registerRoomStyleTarget('bedroom', 'floors', bedroomFloorMat);
    this._registerRoomStyleTarget('atelier', 'floors', atelierFloorMat);

    for (let idx = 0; idx < upperFloorParts.length; idx++) {
      const fp = upperFloorParts[idx];
      const plankMat = idx === 1 ? atelierFloorMat : bedroomFloorMat;
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(fp.w, 0.24, fp.d),
        plankMat
      );
      plank.position.set(fp.x, floorY - 0.12, fp.z);
      plank.castShadow = true;
      plank.receiveShadow = true;
      this.upperFloorGroup.add(plank);
    }

    // Holzbrüstung rund um das obere Treppenloch (x: -1.10..0.00, z: -2.78..-1.14, hinten offen fürs Podest!)
    const railH = 0.56;
    const cornerPostGeo = new THREE.CylinderGeometry(0.032, 0.038, railH, 8);
    const cornerCapGeo = new THREE.SphereGeometry(0.044, 10, 8);
    const spindleGeo = new THREE.CylinderGeometry(0.015, 0.018, railH - 0.06, 8);
    for (const [px, pz] of [[-1.10, -2.76], [-1.10, -1.14], [0.00, -2.76], [0.00, -1.14]]) {
      const post = new THREE.Mesh(cornerPostGeo, this.sharedMaterials.woodDark);
      post.position.set(px, floorY + railH * 0.5, pz);
      const cap = new THREE.Mesh(cornerCapGeo, this.sharedMaterials.woodWarm);
      cap.position.set(px, floorY + railH + 0.022, pz);
      this.upperFloorGroup.add(post, cap);
    }
    const uSideLen = 2.76 - 1.14;
    const uSideMidZ = (-2.76 + -1.14) * 0.5;
    for (const rx of [-1.10, 0.00]) {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.05, uSideLen + 0.05), this.sharedMaterials.woodDark);
      topBar.position.set(rx, floorY + railH - 0.02, uSideMidZ);
      this.upperFloorGroup.add(topBar);
      for (let s = 1; s <= 5; s++) {
        const sz = -2.76 + (s / 6) * uSideLen;
        const sp = new THREE.Mesh(spindleGeo, this.sharedMaterials.woodWarm);
        sp.position.set(rx, floorY + railH * 0.5, sz);
        this.upperFloorGroup.add(sp);
      }
    }
    const uFrontBar = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.05, 0.065), this.sharedMaterials.woodDark);
    uFrontBar.position.set(-0.55, floorY + railH - 0.02, -1.14);
    this.upperFloorGroup.add(uFrontBar);
    for (let s = 1; s <= 4; s++) {
      const sx = -1.10 + (s / 5) * 1.10;
      const sp = new THREE.Mesh(spindleGeo, this.sharedMaterials.woodWarm);
      sp.position.set(sx, floorY + railH * 0.5, -1.14);
      this.upperFloorGroup.add(sp);
    }

    // 3. 2. Holztreppe vom Dachboden (y = 4.35) ins 2. OG (y = 8.35) bei x = -0.55 (passend zu STAIR_SPINE_UPPER!)
    const upperStairs = this._buildUpperStaircase(-0.55, 4.35, -1.93);
    this.upperFloorGroup.add(upperStairs);

    // 4. Nach oben versetztes 2.-OG-Giebeldach (links Terrakotta über Schlafzimmer, rechts Glas-Oberlicht fürs Atelier!)
    const starryWallMat = new THREE.MeshStandardMaterial({
      map: createStarryWallpaperTexture(),
      roughness: 0.9,
      metalness: 0.0
    });
    const conservatoryWallMat = new THREE.MeshStandardMaterial({
      map: createWallpaperTexture('#edf3e6'),
      roughness: 0.86,
      metalness: 0.0
    });
    const bedroomAccentMat = this.sharedMaterials.woodLight.clone();
    const bedroomWinAccentMat = this.sharedMaterials.woodWarm.clone();
    const atelierAccentMat = this.sharedMaterials.ceramicCream.clone();
    const atelierDividerTrimMat = this.sharedMaterials.woodLight.clone();

    this._registerRoomStyleTarget('bedroom', 'walls', starryWallMat);
    this._registerRoomStyleTarget('bedroom', 'accents', bedroomAccentMat);
    this._registerRoomStyleTarget('bedroom', 'accents', bedroomWinAccentMat);
    this._registerRoomStyleTarget('atelier', 'walls', conservatoryWallMat);
    this._registerRoomStyleTarget('atelier', 'accents', atelierAccentMat);
    this._registerRoomStyleTarget('atelier', 'accents', atelierDividerTrimMat);

    // Linke Giebelwand (Traum-Schlafzimmer) mit rundem Sternen-Fenster
    const upperGableShape = new THREE.Shape();
    upperGableShape.moveTo(-3.35, 0);
    upperGableShape.lineTo(3.65, 0);
    upperGableShape.lineTo(3.65, 1.85);
    upperGableShape.lineTo(0.15, 3.95);
    upperGableShape.lineTo(-1.05, 3.18);
    upperGableShape.lineTo(-3.35, 1.35);
    upperGableShape.closePath();

    const leftUpperHole = new THREE.Path();
    leftUpperHole.absarc(-0.2, 2.05, 0.58, 0, Math.PI * 2, true);
    upperGableShape.holes.push(leftUpperHole);

    const leftUpperGableGeo = new THREE.ExtrudeGeometry(upperGableShape, { depth: 0.24, bevelEnabled: false });
    leftUpperGableGeo.rotateY(Math.PI / 2);
    const leftUpperGable = new THREE.Mesh(leftUpperGableGeo, starryWallMat);
    leftUpperGable.position.set(-10.2, floorY, 0);
    this.upperFloorGroup.add(leftUpperGable);

    // Rundes Schlafzimmer-Giebelfenster
    const lRing = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.06, 10, 24), bedroomWinAccentMat);
    lRing.rotation.y = Math.PI / 2;
    lRing.position.set(-10.06, floorY + 2.05, 0.2);
    const lSkyMat = new THREE.MeshBasicMaterial({ color: '#ffefc7', side: THREE.DoubleSide });
    const lSky = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), lSkyMat);
    lSky.rotation.y = Math.PI / 2;
    lSky.position.set(-10.06, floorY + 2.05, 0.2);
    this.windowBackdrops.push(lSkyMat);
    this.upperFloorGroup.add(lRing, lSky);

    // Rechte Giebelwand (Wintergarten-Atelier) mit großem verglastem Bogenfenster!
    const rightGableShape = new THREE.Shape();
    rightGableShape.moveTo(-3.35, 0);
    rightGableShape.lineTo(3.65, 0);
    rightGableShape.lineTo(3.65, 1.85);
    rightGableShape.lineTo(0.15, 3.95);
    rightGableShape.lineTo(-1.05, 3.18);
    rightGableShape.lineTo(-3.35, 1.35);
    rightGableShape.closePath();
    const archWinHole = new THREE.Path();
    archWinHole.moveTo(-1.25, 0.72);
    archWinHole.lineTo(1.25, 0.72);
    archWinHole.lineTo(1.25, 1.78);
    archWinHole.absarc(0, 1.78, 1.25, 0, Math.PI, false);
    archWinHole.lineTo(-1.25, 0.72);
    rightGableShape.holes.push(archWinHole);

    const rightUpperGableGeo = new THREE.ExtrudeGeometry(rightGableShape, { depth: 0.24, bevelEnabled: false });
    rightUpperGableGeo.rotateY(Math.PI / 2);
    const rightUpperGable = new THREE.Mesh(rightUpperGableGeo, conservatoryWallMat);
    rightUpperGable.position.set(6.42, floorY, 0);
    this.upperFloorGroup.add(rightUpperGable);

    // Verglasung + weiße Landhaus-Sprossen für das rechte Wintergarten-Bogenfenster
    const rightArchSkyMat = new THREE.MeshBasicMaterial({ color: '#ffefc7', side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
    const rightArchSky = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 2.25), rightArchSkyMat);
    rightArchSky.rotation.y = Math.PI / 2;
    rightArchSky.position.set(6.54, floorY + 1.85, 0.0);
    this.windowBackdrops.push(rightArchSkyMat);
    const rMullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.06), atelierAccentMat);
    rMullionV.position.set(6.52, floorY + 1.82, 0.0);
    const rMullionH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.48), atelierAccentMat);
    rMullionH.position.set(6.52, floorY + 1.78, 0.0);
    this.upperFloorGroup.add(rightArchSky, rMullionV, rMullionH);

    // Hintere 2.-OG-Wand (links Sternen-Tapete bis x=-0.1, rechts Wintergarten-Wand mit Bogenfenstern)
    const bedroomBackWall = new THREE.Mesh(new THREE.BoxGeometry(10.05, 1.98, 0.24), starryWallMat);
    bedroomBackWall.position.set(-5.12, floorY + 0.99, -3.65);
    const bedroomTrim = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.14, 0.28), bedroomAccentMat);
    bedroomTrim.position.set(-5.12, floorY + 0.08, -3.61);
    this.upperFloorGroup.add(bedroomBackWall, bedroomTrim);

    const atelierBackLow = new THREE.Mesh(new THREE.BoxGeometry(6.72, 0.78, 0.24), conservatoryWallMat);
    atelierBackLow.position.set(3.26, floorY + 0.39, -3.65);
    const atelierTrim = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.1, 0.3), atelierAccentMat);
    atelierTrim.position.set(3.26, floorY + 0.78, -3.61);
    this.upperFloorGroup.add(atelierBackLow, atelierTrim);

    // 4 Stützen zwischen den 3 großen Wintergarten-Bogenfenstern hinten
    for (const px of [0.02, 2.02, 4.18, 6.45]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.98, 0.24), conservatoryWallMat);
      pillar.position.set(px, floorY + 0.99, -3.65);
      this.upperFloorGroup.add(pillar);
    }

    // Dachschräge 2. OG: steigt von hinten (z=-3.65, y=floorY+1.85) zum First (z=-0.15, y=floorY+3.95)
    const uRunZ = 3.5;
    const uRiseY = 2.1;
    const uSlopeLen = Math.hypot(uRunZ, uRiseY);
    const uSlopeAngle = -Math.atan2(uRiseY, uRunZ);

    // Linke Dachhälfte (Schlafzimmer, x: -10.5..-0.1) — klassische Terrakotta-Ziegel
    const leftRoof = new THREE.Mesh(
      new THREE.BoxGeometry(10.45, 0.24, uSlopeLen + 0.45),
      this.sharedMaterials.roofTile
    );
    leftRoof.position.set(-5.32, floorY + 2.98, -1.92);
    leftRoof.rotation.x = uSlopeAngle;
    const leftCeiling = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.08, uSlopeLen + 0.1),
      this.sharedMaterials.woodLight
    );
    leftCeiling.position.set(-5.15, floorY + 2.82, -1.86);
    leftCeiling.rotation.x = uSlopeAngle;
    const leftFrontOver = new THREE.Mesh(
      new THREE.BoxGeometry(10.45, 0.22, 1.0),
      this.sharedMaterials.roofTile
    );
    leftFrontOver.position.set(-5.32, floorY + 3.74, 0.26);
    leftFrontOver.rotation.x = 0.48;
    this.upperFloorGroup.add(leftRoof, leftCeiling, leftFrontOver);

    // Firstbalken quer über das ganze 2. OG
    const uRidge = new THREE.Mesh(new THREE.BoxGeometry(17.1, 0.20, 0.20), this.sharedMaterials.woodDark);
    uRidge.position.set(-1.75, floorY + 3.92, -0.15);
    this.upperFloorGroup.add(uRidge);

    for (let bx = -9.2; bx <= -0.5; bx += 2.8) {
      const rafter = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.17, uSlopeLen - 0.04),
        this.sharedMaterials.woodDark
      );
      rafter.position.set(bx, floorY + 2.76, -1.84);
      rafter.rotation.x = uSlopeAngle;
      this.upperFloorGroup.add(rafter);
    }

    // Rechte Dachhälfte A: Geschlossenes Terrakotta-Dach (wenn Atelier noch gesperrt)
    this.atelierClosedRoofGroup = new THREE.Group();
    this.atelierClosedRoofGroup.name = 'AtelierClosedRoof';
    const rightClosedRoof = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.24, uSlopeLen + 0.45),
      this.sharedMaterials.roofTile
    );
    rightClosedRoof.position.set(3.48, floorY + 2.98, -1.92);
    rightClosedRoof.rotation.x = uSlopeAngle;
    const rightClosedOver = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.22, 1.0),
      this.sharedMaterials.roofTile
    );
    rightClosedOver.position.set(3.48, floorY + 3.74, 0.26);
    rightClosedOver.rotation.x = 0.48;
    this.atelierClosedRoofGroup.add(rightClosedRoof, rightClosedOver);
    this.upperFloorGroup.add(this.atelierClosedRoofGroup);

    // Rechte Dachhälfte B: Gläserner Wintergarten-Oberlicht-Dachrahmen (wenn Atelier frei!)
    this.atelierGlassRoofGroup = new THREE.Group();
    this.atelierGlassRoofGroup.name = 'AtelierSkylightRoof';
    const skylightGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#e5f8ff',
      emissive: '#bde8ff',
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const skylightPane = new THREE.Mesh(
      new THREE.BoxGeometry(6.75, 0.05, uSlopeLen + 0.25),
      skylightGlassMat
    );
    skylightPane.position.set(3.32, floorY + 2.92, -1.90);
    skylightPane.rotation.x = uSlopeAngle;
    this.atelierGlassRoofGroup.add(skylightPane);

    // Warme weiße/creme Wintergarten-Dachsprossen
    for (const sx of [0.0, 1.65, 3.3, 4.95, 6.55]) {
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.15, uSlopeLen + 0.3),
        atelierAccentMat
      );
      mullion.position.set(sx, floorY + 2.90, -1.90);
      mullion.rotation.x = uSlopeAngle;
      this.atelierGlassRoofGroup.add(mullion);
    }
    for (const frac of [0.1, 0.5, 0.92]) {
      const bz = -3.65 + frac * uRunZ;
      const by = floorY + 1.88 + frac * uRiseY;
      const purlin = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.10, 0.10),
        atelierAccentMat
      );
      purlin.position.set(3.32, by, bz);
      this.atelierGlassRoofGroup.add(purlin);
    }
    // Zierlicher Glas-Dachüberstand vorne
    const frontGlassOver = new THREE.Mesh(
      new THREE.BoxGeometry(6.85, 0.06, 0.85),
      skylightGlassMat
    );
    frontGlassOver.position.set(3.32, floorY + 3.74, 0.22);
    frontGlassOver.rotation.x = 0.48;
    const frontGlassEdge = new THREE.Mesh(
      new THREE.BoxGeometry(6.95, 0.09, 0.09),
      atelierAccentMat
    );
    frontGlassEdge.position.set(3.32, floorY + 3.55, 0.62);
    this.atelierGlassRoofGroup.add(frontGlassOver, frontGlassEdge);
    this.upperFloorGroup.add(this.atelierGlassRoofGroup);

    // Offener Durchgangs-Bogen zwischen Traum-Schlafzimmer & Seifenblasen-Atelier (bei x = 0.08, Durchgang bei z = 0.25!)
    const upperDivider = this._buildArchedWall({
      depth: 4.55,
      height: 3.15,
      archCenterZ: 0.05,
      archWidth: 2.35,
      archHeight: 2.45,
      thickness: 0.20,
      wallMat: conservatoryWallMat,
      trimMat: atelierDividerTrimMat
    });
    upperDivider.position.set(0.08, floorY, 0.95);
    this.upperFloorGroup.add(upperDivider);

    // 5. Zimmer links: Traum-Schlafzimmer (Gesperrt + Freigeschaltet)
    this.bedroomLockedGroup = this._buildUpperRoomLockedState({
      name: 'BedroomLocked',
      x: -5.2,
      y: floorY,
      z: 0.3,
      signTitle: '🛏️ Schlafzimmer',
      signSubtitle: 'Freischalten',
      interact: 'unlockBedroom',
      hoverTitle: 'Traum-Schlafzimmer',
      hoverDesc: '2. Stock links: Himmelbett, Mond-Nachtlicht & Geheimer Socken-Schrank freischalten!'
    });
    this.bedroomUnlockedGroup = this._buildBedroomContent(floorY);
    this.upperFloorGroup.add(this.bedroomLockedGroup, this.bedroomUnlockedGroup);

    // 6. Zimmer rechts: Seifenblasen-Atelier / Wintergarten (Gesperrt + Freigeschaltet)
    this.atelierLockedGroup = this._buildUpperRoomLockedState({
      name: 'AtelierLocked',
      x: 3.0,
      y: floorY,
      z: 0.3,
      signTitle: '🫧 Atelier',
      signSubtitle: 'Freischalten',
      interact: 'unlockAtelier',
      hoverTitle: 'Seifenblasen-Atelier',
      hoverDesc: '2. Stock rechts: Wintergarten mit Seifenblasen-Maschine, Klettersteg & Sternen-Teleskop!'
    });
    this.atelierUnlockedGroup = this._buildAtelierContent(floorY);
    this.upperFloorGroup.add(this.atelierLockedGroup, this.atelierUnlockedGroup);

    setShadows(this.upperFloorGroup, true, true);
    this.root.add(this.upperFloorGroup);
  }

  _buildUpperRoomLockedState({ name, x, y, z, signTitle, signSubtitle, interact, hoverTitle, hoverDesc }) {
    const grp = new THREE.Group();
    grp.name = name;

    const clothMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#efe3d0', '#dfd0b8', false),
      bumpMap: this.feltBump,
      bumpScale: 0.03,
      roughness: 0.94
    });
    for (const [ox, oz, sx, sy, sz, rot] of [
      [-1.5, -0.8, 0.95, 0.65, 0.78, 0.18],
      [1.35, -0.95, 0.85, 0.58, 0.72, -0.22]
    ]) {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), this.sharedMaterials.woodLight);
      crate.position.set(x + ox, y + sy * 0.5, z + oz);
      crate.rotation.y = rot;
      const cover = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.05, 0.07, sz + 0.05), clothMat);
      cover.position.set(x + ox, y + sy + 0.02, z + oz);
      cover.rotation.y = rot;
      grp.add(crate, cover);
    }

    const sign = new THREE.Group();
    sign.position.set(x, y, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 1.32, 10), this.sharedMaterials.woodDark);
    post.position.y = 0.66;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.09, 12), this.sharedMaterials.woodDark);
    base.position.y = 0.045;
    const tex = createCanvasSignTexture(signTitle, signSubtitle);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.95, 0.98, 0.11),
      [
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }),
        this.sharedMaterials.woodWarm
      ]
    );
    board.position.y = 1.35;
    board.rotation.z = -0.025;
    sign.add(post, base, board);
    tagTree(sign, {
      interact,
      hoverInfo: {
        id: interact,
        icon: signTitle.slice(0, 2),
        title: hoverTitle,
        category: 'Ausbau',
        desc: hoverDesc,
        interact
      }
    });
    grp.add(sign);
    if (interact === 'unlockBedroom') this.bedroomUnlockSign = sign;
    if (interact === 'unlockAtelier') this.atelierUnlockSign = sign;
    return grp;
  }

  _buildUpperStaircase(x = -0.55, y = 4.35, z = -1.93) {
    const stairs = new THREE.Group();
    stairs.name = 'UpperDollhouseStaircase';
    stairs.position.set(x, y, z);

    // 12 Stufen von z = -1.08 bis z = -2.78 (exakt passend zu STAIR_SPINE_UPPER, totalH = 4.00m!)
    const stepCount = 12;
    const totalH = 4.00;
    const width = 0.94;
    const treadDepth = 0.32;
    const treadThick = 0.07;
    const startWorldZ = -1.08;
    const endWorldZ = -2.78;
    const runZ = Math.abs(endWorldZ - startWorldZ); // 1.70m

    const treadGeo = new THREE.BoxGeometry(width, treadThick, treadDepth);
    const runnerGeo = new THREE.BoxGeometry(0.56, 0.016, 0.22);
    const runnerMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#e6d6eb', '#d2c0de', false),
      bumpMap: this.feltBump,
      bumpScale: 0.036,
      roughness: 0.94
    });
    const rodGeo = new THREE.CylinderGeometry(0.0075, 0.0075, 0.62, 6);
    rodGeo.rotateZ(Math.PI / 2);

    for (let i = 0; i < stepCount; i++) {
      const topY = (i + 1) * (totalH / 13);
      const worldZ = startWorldZ + (i / 11) * (endWorldZ - startWorldZ);
      const localZ = worldZ - z;

      const tread = new THREE.Mesh(
        treadGeo,
        i % 2 === 0 ? this.sharedMaterials.woodWarm : this.sharedMaterials.woodLight
      );
      tread.position.set(0, topY - treadThick / 2, localZ);
      this._registerClimbableSurface(tread, 'loft', { surfaceKind: 'upperStairs', stepIndex: i });
      stairs.add(tread);

      const runner = new THREE.Mesh(runnerGeo, runnerMat);
      runner.position.set(0, topY + 0.008, localZ + 0.01);
      this._registerClimbableSurface(runner, 'loft', { surfaceKind: 'upperStairs', stepIndex: i });
      stairs.add(runner);

      const rod = new THREE.Mesh(rodGeo, this.sharedMaterials.brass);
      rod.position.set(0, topY + 0.012, localZ - 0.10);
      stairs.add(rod);
    }

    const stairAngle = Math.atan2(runZ, totalH);
    const stringerLen = Math.hypot(totalH, runZ);
    const midLocalZ = (startWorldZ + endWorldZ) * 0.5 - z;
    const botLocalZ = startWorldZ - z;
    const topLocalZ = endWorldZ - z;

    const stringerGeo = new THREE.BoxGeometry(0.07, stringerLen, 0.28);
    const finialGeo = new THREE.SphereGeometry(0.046, 10, 8);
    const botPostGeo = new THREE.CylinderGeometry(0.032, 0.04, 0.68, 8);
    const topPostGeo = new THREE.CylinderGeometry(0.032, 0.038, 0.56, 8);

    const railBotY = 0.66;
    const railTopY = totalH + 0.54;
    const railBotZ = botLocalZ + 0.02;
    const railTopZ = topLocalZ;
    const railDy = railTopY - railBotY;
    const railDz = Math.abs(railTopZ - railBotZ);
    const railLen = Math.hypot(railDy, railDz);
    const railAngle = Math.atan2(railDz, railDy);
    const handrailGeo = new THREE.CylinderGeometry(0.028, 0.028, railLen, 10);

    for (const sx of [-0.50, 0.50]) {
      const stringer = new THREE.Mesh(stringerGeo, this.sharedMaterials.woodDark);
      stringer.position.set(sx, totalH * 0.5 - 0.05, midLocalZ);
      stringer.rotation.x = -stairAngle;
      stairs.add(stringer);

      const postBot = new THREE.Mesh(botPostGeo, this.sharedMaterials.woodDark);
      postBot.position.set(sx, 0.34, railBotZ);
      const capBot = new THREE.Mesh(finialGeo, this.sharedMaterials.woodWarm);
      capBot.position.set(sx, 0.70, railBotZ);

      const postTop = new THREE.Mesh(topPostGeo, this.sharedMaterials.woodDark);
      postTop.position.set(sx, totalH + 0.27, railTopZ);
      const capTop = new THREE.Mesh(finialGeo, this.sharedMaterials.woodWarm);
      capTop.position.set(sx, totalH + 0.58, railTopZ);

      const handrail = new THREE.Mesh(handrailGeo, this.sharedMaterials.woodDark);
      handrail.position.set(sx, (railBotY + railTopY) * 0.5, (railBotZ + railTopZ) * 0.5);
      handrail.rotation.x = -railAngle;
      stairs.add(postBot, capBot, postTop, capTop, handrail);

      for (let b = 1; b <= 5; b++) {
        const frac = b / 6;
        const bz = railBotZ + (railTopZ - railBotZ) * frac;
        const bBotY = 0.14 + (totalH - 0.16) * frac;
        const bTopY = railBotY + (railTopY - railBotY) * frac;
        const bHeight = Math.max(0.24, bTopY - bBotY);
        const baluster = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.018, bHeight, 8),
          this.sharedMaterials.woodWarm
        );
        baluster.position.set(sx, (bBotY + bTopY) * 0.5, bz);
        stairs.add(baluster);
      }
    }

    this._registerHoverTarget(stairs, {
      id: 'upperStaircase',
      icon: '🪜',
      title: 'Holztreppe ins 2. Obergeschoss',
      category: 'Dachboden',
      desc: '12 gemütliche Stufen hinauf ins Traum-Schlafzimmer & Seifenblasen-Atelier'
    });
    return stairs;
  }

  _buildBedroomContent(floorY) {
    const group = new THREE.Group();
    group.name = 'BedroomUnlocked';

    // 1. Weicher runder Webteppich mit Filz-Fransen
    const rugGroup = new THREE.Group();
    rugGroup.position.set(-4.75, floorY + 0.025, 0.72);
    const rugBaseMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f2e3df', '#e3c8d2', true),
      bumpMap: this.feltBump,
      bumpScale: 0.042,
      roughness: 0.96
    });
    const rugRingMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#d9c7e6', '#c5b0d6', false),
      bumpMap: this.feltBump,
      bumpScale: 0.036,
      roughness: 0.96
    });
    const rugDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.84, 0.048, 32), rugBaseMat);
    const rugOuter = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.045, 8, 36), rugRingMat);
    rugOuter.rotation.x = Math.PI / 2;
    rugOuter.position.y = 0.005;
    rugGroup.add(rugDisc, rugOuter);
    const tasselGeo = new THREE.SphereGeometry(0.055, 7, 6);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const tassel = new THREE.Mesh(tasselGeo, this.sharedMaterials.pillowCream);
      tassel.scale.set(1.2, 0.45, 0.85);
      tassel.position.set(Math.cos(a) * 1.87, -0.005, Math.sin(a) * 1.87);
      tassel.rotation.y = -a;
      rugGroup.add(tassel);
    }
    group.add(rugGroup);

    // 2. Gemütliches Himmelbett mit Steppdecke, Kissen & Vorhängen (x ≈ -6.4, z ≈ -0.6)
    const bed = new THREE.Group();
    bed.name = 'CanopyBed';
    bed.position.set(-6.4, floorY, -0.6);

    const bedW = 2.05;
    const bedD = 2.55;
    const postH = 2.18;

    // Holzrahmen & Bettfüße
    const frame = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.24, bedD), this.sharedMaterials.woodWarm);
    frame.position.y = 0.34;
    bed.add(frame);

    // Kopfteil hinten (-Z) aus einem einzigen sauber abgerundeten Holz-Bogen (0 % Z-Fighting!)
    const hbHalfW = (bedW - 0.16) * 0.5; // passt sauber zwischen die hinteren Pfosten (±0.975)
    const hbShape = new THREE.Shape();
    hbShape.moveTo(-hbHalfW, 0);
    hbShape.lineTo(hbHalfW, 0);
    hbShape.lineTo(hbHalfW, 0.66);
    hbShape.quadraticCurveTo(0, 1.04, -hbHalfW, 0.66);
    hbShape.closePath();

    const hbDepth = 0.06;
    const hbGeo = new THREE.ExtrudeGeometry(hbShape, {
      depth: hbDepth,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
      curveSegments: 20
    });
    hbGeo.translate(0, 0, -hbDepth * 0.5);
    const headboard = new THREE.Mesh(hbGeo, this.sharedMaterials.woodWarm);
    // Ruht bündig auf dem Bettrahmen (y = 0.46), klar hinter der Matratze (-1.165): Z = [-1.268..-1.192]
    headboard.position.set(0, 0.462, -bedD * 0.5 + 0.045);

    // Fein abgesetztes helleres Holz-Inlay auf der Vorderseite (deutlich versetzte Z-Ebene, keine koplanaren Flächen!)
    const inlayHalfW = hbHalfW - 0.16;
    const inlayShape = new THREE.Shape();
    inlayShape.moveTo(-inlayHalfW, 0.14);
    inlayShape.lineTo(inlayHalfW, 0.14);
    inlayShape.lineTo(inlayHalfW, 0.56);
    inlayShape.quadraticCurveTo(0, 0.88, -inlayHalfW, 0.56);
    inlayShape.closePath();

    const inlayGeo = new THREE.ExtrudeGeometry(inlayShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 1,
      curveSegments: 18
    });
    inlayGeo.translate(0, 0, -0.011);
    const headArch = new THREE.Mesh(inlayGeo, this.sharedMaterials.woodLight);
    // Z = [-1.206..-1.176]: Rückseite tief im Kopfteil, Vorderseite 1.6 cm sauber vor dem Kopfteil & klar hinter Matratze (-1.165)
    headArch.position.set(0, 0.462, -bedD * 0.5 + 0.084);
    bed.add(headboard, headArch);

    // 4 gedrechselte Himmelbett-Pfosten + oberer Baldachin-Rahmen
    const postGeo = new THREE.CylinderGeometry(0.045, 0.052, postH, 10);
    const finialGeo = new THREE.SphereGeometry(0.065, 10, 8);
    for (const sx of [-bedW * 0.5 + 0.05, bedW * 0.5 - 0.05]) {
      for (const sz of [-bedD * 0.5 + 0.05, bedD * 0.5 - 0.05]) {
        const post = new THREE.Mesh(postGeo, this.sharedMaterials.woodDark);
        post.position.set(sx, postH * 0.5 + 0.02, sz);
        const knob = new THREE.Mesh(finialGeo, this.sharedMaterials.brass);
        knob.position.set(sx, postH + 0.06, sz);
        bed.add(post, knob);
      }
    }
    const barSideGeo = new THREE.BoxGeometry(0.065, 0.065, bedD - 0.12);
    const barEndGeo = new THREE.BoxGeometry(bedW - 0.14, 0.065, 0.065);
    for (const sx of [-bedW * 0.5 + 0.05, bedW * 0.5 - 0.05]) {
      const sideBar = new THREE.Mesh(barSideGeo, this.sharedMaterials.woodDark);
      sideBar.position.set(sx, postH - 0.02, 0);
      bed.add(sideBar);
    }
    for (const sz of [-bedD * 0.5 + 0.05, bedD * 0.5 - 0.05]) {
      const endBar = new THREE.Mesh(barEndGeo, this.sharedMaterials.woodDark);
      endBar.position.set(0, postH - 0.02, sz);
      bed.add(endBar);
    }

    // Zarter halbtransparenter Himmelbett-Baldachin & geraffte Vorhänge (depthWrite: false, sauber vor dem Kopfteil!)
    const sheerMat = new THREE.MeshStandardMaterial({
      color: '#fff5ec',
      transparent: true,
      opacity: 0.72,
      roughness: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.12, 0.036, bedD - 0.14), sheerMat);
    canopyTop.position.set(0, postH + 0.032, 0);
    bed.add(canopyTop);

    const drapeGeo = new THREE.CylinderGeometry(0.085, 0.115, 1.7, 10, 1, true);
    for (const [dx, dz] of [
      [-bedW * 0.5 + 0.11, -bedD * 0.5 + 0.24],
      [bedW * 0.5 - 0.11, -bedD * 0.5 + 0.24],
      [-bedW * 0.5 + 0.11, bedD * 0.5 - 0.14],
      [bedW * 0.5 - 0.11, bedD * 0.5 - 0.14]
    ]) {
      const drape = new THREE.Mesh(drapeGeo, sheerMat);
      drape.position.set(dx, 1.29, dz);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.02, 6, 14), this.sharedMaterials.pillowOchre);
      tie.rotation.x = Math.PI / 2;
      tie.position.set(dx, 1.05, dz);
      bed.add(drape, tie);
    }

    // Matratze + weiche pastellige Steppdecke mit Stepp-Knöpfchen
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.16, 0.24, bedD - 0.18), this.sharedMaterials.pillowCream);
    mattress.position.set(0, 0.54, 0.02);
    this._registerClimbableSurface(mattress, 'bedroom', { surfaceKind: 'canopyBed' });
    bed.add(mattress);

    const duvetMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#efb7be', '#e29ba6', false),
      bumpMap: this.feltBump,
      bumpScale: 0.042,
      roughness: 0.94
    });
    const duvet = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.08, 0.18, bedD * 0.68), duvetMat);
    duvet.position.set(0, 0.67, 0.34);
    this._registerClimbableSurface(duvet, 'bedroom', { surfaceKind: 'canopyBed' });
    bed.add(duvet);

    // Umgeschlagene cremefarbene Deckenkante + gestrickte Fußdecke
    const cuff = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, bedW - 0.22, 6, 10), this.sharedMaterials.pillowCream);
    cuff.rotation.z = Math.PI / 2;
    cuff.position.set(0, 0.72, -0.52);
    const knitThrowMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#b8c9e6', '#99afd4', true),
      bumpMap: this.feltBump,
      bumpScale: 0.045,
      roughness: 0.95
    });
    const knitThrow = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.04, 0.08, 0.62), knitThrowMat);
    knitThrow.position.set(0, 0.76, 0.88);
    bed.add(cuff, knitThrow);

    // 2 flauschige Kopfkissen + kleines goldenes Sternkissen
    const pillowGeo = new THREE.SphereGeometry(0.32, 14, 10);
    for (const px of [-0.46, 0.46]) {
      const p = new THREE.Mesh(pillowGeo, this.sharedMaterials.pillowCream);
      p.scale.set(1.25, 0.52, 0.86);
      p.position.set(px, 0.74, -0.84);
      p.rotation.x = 0.22;
      bed.add(p);
    }
    const starPillow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.09, 5),
      this.sharedMaterials.pillowOchre
    );
    starPillow.rotation.x = Math.PI / 2 - 0.25;
    starPillow.position.set(0, 0.80, -0.68);
    bed.add(starPillow);

    this._registerPetDropTarget(bed, {
      room: 'bedroom',
      label: '🛏️ Traum-Himmelbett',
      kind: 'bedroom_bed',
      spotId: 'bedroom_bed',
      surfaceY: 8.92
    });
    this._registerHoverTarget(bed, {
      id: 'canopyBed',
      icon: '🛏️',
      title: 'Kuschel-Himmelbett',
      category: 'Traum-Schlafzimmer',
      desc: 'Fluffige Steppdecke, geraffte Vorhänge & Sternenkissen für tiefe Träume'
    });
    group.add(bed);

    // 3. Nachttischchen + warm leuchtendes Halbmond-Nachtlicht (x = -8.1, z = -1.15)
    const nightstand = new THREE.Group();
    nightstand.name = 'MoonNightstand';
    nightstand.position.set(-8.1, floorY, -1.15);

    const nsBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.62), this.sharedMaterials.woodWarm);
    nsBody.position.y = 0.36;
    const nsTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.68), this.sharedMaterials.woodLight);
    nsTop.position.y = 0.72;
    const nsDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.04), this.sharedMaterials.pillowCream);
    nsDrawer.position.set(0, 0.46, 0.31);
    const nsKnob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), this.sharedMaterials.brass);
    nsKnob.position.set(0, 0.46, 0.34);
    nightstand.add(nsBody, nsTop, nsDrawer, nsKnob);

    // Skulpturales Halbmond-Nachtlicht (ExtrudeGeometry) + sanfter warmer Halo!
    const moonStand = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.05, 14), this.sharedMaterials.brass);
    moonStand.position.set(0, 0.77, 0);
    const moonShape = new THREE.Shape();
    moonShape.absarc(0, 0, 0.24, Math.PI * 0.22, Math.PI * 1.78, false);
    moonShape.absarc(0.095, 0.02, 0.185, Math.PI * 1.68, Math.PI * 0.32, true);
    moonShape.closePath();
    const moonGeo = new THREE.ExtrudeGeometry(moonShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 4
    });
    moonGeo.center();
    this.bedroomMoonGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff2bd',
      emissive: '#ffcb5c',
      emissiveIntensity: 1.05,
      roughness: 0.26
    });
    const moonMesh = new THREE.Mesh(moonGeo, this.bedroomMoonGlowMat);
    moonMesh.position.set(0, 1.05, 0);
    moonMesh.rotation.z = -0.18;

    const tinyStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), this.bedroomMoonGlowMat);
    tinyStar.position.set(0.11, 1.02, 0.01);

    const moonHaloTex = createSkyGlowTexture('rgba(255, 240, 175, 0.9)', 'rgba(255, 200, 100, 0.35)');
    this.bedroomMoonHaloMat = new THREE.SpriteMaterial({
      map: moonHaloTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const moonHalo = new THREE.Sprite(this.bedroomMoonHaloMat);
    moonHalo.position.set(0, 1.05, 0.05);
    moonHalo.scale.set(0.95, 0.95, 1);

    nightstand.add(moonStand, moonMesh, tinyStar, moonHalo);
    const nsHit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 1.38, 10),
      this.sharedMaterials.hitInvisible
    );
    nsHit.position.y = 0.69;
    nightstand.add(nsHit);
    tagTree(nightstand, { interact: 'roomLight', lightRoom: 'bedroom' });
    this._registerHoverTarget(nightstand, {
      id: 'roomLight_bedroom_moon',
      icon: '💡',
      title: '💡 Schlafzimmer-Licht',
      category: 'Beleuchtung',
      desc: 'Halbmond-Nachtlicht – Klicken zum Ein- oder Ausschalten!',
      interact: 'roomLight',
      lightRoom: 'bedroom'
    });
    this.bedroomNightstandGroup = nightstand;
    group.add(nightstand);

    // 3b. Hübsche warme Decken-Sternenlampe (interact: 'roomLight', lightRoom: 'bedroom')
    this.bedroomStarLampGroup = this._buildBedroomStarLamp(-4.4, floorY + 3.45, -0.35);
    group.add(this.bedroomStarLampGroup);

    // 4. Kleines gemütliches Schlafzimmer-Fenster an der Rückwand (x = -4.55, z = -3.51)
    const bWin = new THREE.Group();
    bWin.position.set(-4.55, floorY + 1.25, -3.51);
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.18, 0.12), this.sharedMaterials.woodLight);
    const wSkyMat = new THREE.MeshBasicMaterial({ color: '#ffefc7' });
    const wSky = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.98), wSkyMat);
    wSky.position.z = 0.068;
    this.windowBackdrops.push(wSkyMat);
    const wCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.08), this.sharedMaterials.ceramicCream);
    wCrossV.position.z = 0.07;
    const wCrossH = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.06, 0.08), this.sharedMaterials.ceramicCream);
    wCrossH.position.z = 0.07;
    const wSill = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 0.24), this.sharedMaterials.woodWarm);
    wSill.position.set(0, -0.61, 0.07);
    const curtainMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#d9c4e3', '#c2a8cf', false),
      bumpMap: this.feltBump,
      bumpScale: 0.03,
      roughness: 0.94
    });
    for (const side of [-1, 1]) {
      const cPanel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.24, 0.09), curtainMat);
      cPanel.position.set(side * 0.72, 0, 0.10);
      bWin.add(cPanel);
    }
    bWin.add(wFrame, wSky, wCrossV, wCrossH, wSill);
    group.add(bWin);

    // 5. 🎁 ÜBERRASCHUNG #1: Geheimer Socken-Kleiderschrank (interact: 'secretCloset', x = -2.4, z = -2.05)
    this.secretClosetGroup = this._buildSecretCloset(-2.4, floorY, -2.05);
    group.add(this.secretClosetGroup);

    return group;
  }

  _buildBedroomStarLamp(x, y, z) {
    const lamp = new THREE.Group();
    lamp.name = 'BedroomStarCeilingLamp';
    lamp.position.set(x, y, z);

    // Messing-Baldachin & Aufhängekordel
    const canopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.06, 14),
      this.sharedMaterials.brass
    );
    canopy.position.y = 0.02;
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.62, 6),
      this.sharedMaterials.woodDark
    );
    cord.position.y = -0.31;
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 0.08, 12),
      this.sharedMaterials.brass
    );
    cap.position.y = -0.62;

    // Handgefertigte 5-zackige Stop-Motion-Sternenlaterne (ExtrudeGeometry)
    const starShape = new THREE.Shape();
    const outerR = 0.30;
    const innerR = 0.145;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(px, py);
      else starShape.lineTo(px, py);
    }
    starShape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.022,
      bevelSegments: 3
    });
    starGeo.center();

    this.bedroomStarLampMat = new THREE.MeshStandardMaterial({
      color: '#fff2c4',
      map: createFeltTexture('#fff5d4', '#f6dc9b', false),
      bumpMap: this.feltBump,
      bumpScale: 0.024,
      emissive: '#ffc964',
      emissiveIntensity: 0.92,
      roughness: 0.42
    });
    const starBody = new THREE.Mesh(starGeo, this.bedroomStarLampMat);
    starBody.position.y = -0.90;

    // 3 zarte baumelnde Messing-Sternchen unter der Lampe
    const charmGeo = new THREE.OctahedronGeometry(0.034, 0);
    for (const [cx, cy, cz] of [[-0.14, -1.24, 0.02], [0.0, -1.32, 0], [0.14, -1.23, -0.02]]) {
      const thread = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.16, 4),
        this.sharedMaterials.brass
      );
      thread.position.set(cx, cy + 0.09, cz);
      const charm = new THREE.Mesh(charmGeo, this.sharedMaterials.brass);
      charm.position.set(cx, cy, cz);
      lamp.add(thread, charm);
    }

    // Weicher goldener Sternen-Halo
    this.bedroomStarHaloMat = new THREE.SpriteMaterial({
      map: createSkyGlowTexture('rgba(255, 244, 192, 0.94)', 'rgba(255, 206, 110, 0.36)'),
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(this.bedroomStarHaloMat);
    halo.position.y = -0.90;
    halo.scale.set(1.35, 1.35, 1);

    // Großzügige unsichtbare Klick-Hitbox
    const hitbox = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 10, 8),
      this.sharedMaterials.hitInvisible
    );
    hitbox.position.y = -0.90;

    lamp.add(canopy, cord, cap, starBody, halo, hitbox);
    tagTree(lamp, { interact: 'roomLight', lightRoom: 'bedroom' });
    this._registerHoverTarget(lamp, {
      id: 'roomLight_bedroom',
      icon: '💡',
      title: '💡 Schlafzimmer-Licht',
      category: 'Beleuchtung',
      desc: 'Klicken zum Ein- oder Ausschalten!',
      interact: 'roomLight',
      lightRoom: 'bedroom'
    });
    return lamp;
  }

  _buildSecretCloset(x, y, z) {
    const closet = new THREE.Group();
    closet.name = 'SecretSockCloset';
    closet.position.set(x, y, z);

    const w = 1.26;
    const h = 2.05;
    const d = 0.72;

    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#9db8a8',
      bumpMap: this.feltBump,
      bumpScale: 0.018,
      roughness: 0.68
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: '#e8d4b7',
      roughness: 0.82
    });

    // Hohlkörper-Schrank (Rückwand, Seiten, Boden, Dach + geschwungener Kranz), damit man beim Öffnen hineinschauen kann!
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), bodyMat);
    back.position.set(0, h * 0.5, -d * 0.5 + 0.035);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, d), bodyMat);
    sideL.position.set(-w * 0.5 + 0.04, h * 0.5, 0);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, d), bodyMat);
    sideR.position.set(w * 0.5 - 0.04, h * 0.5, 0);
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), this.sharedMaterials.woodWarm);
    bottom.position.set(0, 0.06, 0);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.12, d + 0.1), this.sharedMaterials.woodWarm);
    top.position.set(0, h + 0.04, 0.02);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 16), bodyMat);
    crown.rotation.x = Math.PI / 2;
    crown.scale.set(1.4, 1, 0.45);
    crown.position.set(0, h + 0.16, 0.02);
    closet.add(back, sideL, sideR, bottom, top, crown);

    // 2 Innenregale vollgepackt mit bunten gemopsten Filz-Socken!
    for (const sy of [0.72, 1.32]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.05, d - 0.16), innerMat);
      shelf.position.set(0, sy, -0.02);
      closet.add(shelf);
    }
    const sockColors = ['#ef8295', '#7eb2d6', '#f2c45a', '#9cd498', '#c69ce6', '#f29a63'];
    for (let i = 0; i < 6; i++) {
      const row = i < 3 ? 0 : 1;
      const col = i % 3;
      const sock = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.072, 0.14, 6, 8),
        new THREE.MeshStandardMaterial({
          color: sockColors[i],
          bumpMap: this.feltBump,
          bumpScale: 0.032,
          roughness: 0.94
        })
      );
      sock.rotation.z = 0.8 + (i % 2) * 0.5;
      sock.position.set(-0.34 + col * 0.34, row === 0 ? 0.84 : 1.44, -0.04);
      closet.add(sock);
    }

    // Goldener Überraschungs-Stern innen
    const surpriseStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({
        color: '#ffe27a',
        emissive: '#ffb838',
        emissiveIntensity: 0.75,
        roughness: 0.25
      })
    );
    surpriseStar.position.set(0, 0.42, -0.04);
    closet.add(surpriseStar);

    // 2 schwingende Schranktüren mit Scharnier-Pivots links & rechts!
    const doorW = (w - 0.16) * 0.5;
    const doorH = h - 0.16;
    const doorGeo = new THREE.BoxGeometry(doorW, doorH, 0.055);
    const panelGeo = new THREE.BoxGeometry(doorW - 0.14, doorH - 0.28, 0.025);

    this.secretClosetDoorL = new THREE.Group();
    this.secretClosetDoorL.position.set(-w * 0.5 + 0.08, 0.12 + doorH * 0.5, d * 0.5 - 0.02);
    const meshL = new THREE.Mesh(doorGeo, bodyMat);
    meshL.position.x = doorW * 0.5;
    const panelL = new THREE.Mesh(panelGeo, this.sharedMaterials.pillowCream);
    panelL.position.set(doorW * 0.5, 0, 0.025);
    const knobL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), this.sharedMaterials.brass);
    knobL.position.set(doorW - 0.08, 0, 0.06);
    this.secretClosetDoorL.add(meshL, panelL, knobL);

    this.secretClosetDoorR = new THREE.Group();
    this.secretClosetDoorR.position.set(w * 0.5 - 0.08, 0.12 + doorH * 0.5, d * 0.5 - 0.02);
    const meshR = new THREE.Mesh(doorGeo, bodyMat);
    meshR.position.x = -doorW * 0.5;
    const panelR = new THREE.Mesh(panelGeo, this.sharedMaterials.pillowCream);
    panelR.position.set(-doorW * 0.5, 0, 0.025);
    const knobR = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), this.sharedMaterials.brass);
    knobR.position.set(-doorW + 0.08, 0, 0.06);
    this.secretClosetDoorR.add(meshR, panelR, knobR);

    closet.add(this.secretClosetDoorL, this.secretClosetDoorR);

    tagTree(closet, { interact: 'secretCloset' });
    this._registerHoverTarget(closet, {
      id: 'secretCloset',
      icon: '🧦',
      title: 'Geheimer Socken-Schrank',
      category: 'Überraschung',
      desc: 'Geheimer Socken-Schrank · Klicke für eine Überraschung!',
      interact: 'secretCloset'
    });
    return closet;
  }

  _buildAtelierContent(floorY) {
    const group = new THREE.Group();
    group.name = 'AtelierUnlocked';

    // 1. Heller Wintergarten-Fliesen-/Holz-Teppichboden-Belag
    const floorMat = new THREE.MeshStandardMaterial({
      map: createKitchenTileTexture(),
      color: '#fbf5e8',
      roughness: 0.45,
      metalness: 0.04
    });
    const atelierFloor = new THREE.Mesh(new THREE.BoxGeometry(6.25, 0.03, 6.75), floorMat);
    atelierFloor.position.set(3.22, floorY + 0.015, -0.12);
    atelierFloor.receiveShadow = true;
    group.add(atelierFloor);

    // 2. 3 große verglaste Wintergarten-Bogenfenster an der Rückwand (z = -3.55)
    for (const wx of [1.02, 3.10, 5.30]) {
      const win = new THREE.Group();
      win.position.set(wx, floorY + 1.38, -3.55);
      const skyMat = new THREE.MeshBasicMaterial({ color: '#ffefc7' });
      const skyRect = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.12), skyMat);
      const skyArch = new THREE.Mesh(new THREE.CircleGeometry(0.83, 20, 0, Math.PI), skyMat);
      skyArch.position.y = 0.56;
      this.windowBackdrops.push(skyMat);

      const archRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.84, 0.055, 8, 20, Math.PI),
        this.sharedMaterials.ceramicCream
      );
      archRing.position.set(0, 0.56, 0.03);
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.9, 0.06), this.sharedMaterials.ceramicCream);
      barV.position.set(0, 0.4, 0.03);
      const barH = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.055, 0.06), this.sharedMaterials.ceramicCream);
      barH.position.set(0, 0.56, 0.03);
      win.add(skyRect, skyArch, archRing, barV, barH);
      group.add(win);
    }

    // 3. 3 gemütliche Hängepflanzen unter dem Glas-Oberlicht
    this.atelierHangingPlants = [];
    for (let i = 0; i < 3; i++) {
      const hx = 1.15 + i * 1.95;
      const hz = i === 1 ? -0.45 : -1.05;
      const plantPivot = new THREE.Group();
      plantPivot.position.set(hx, floorY + 3.25 - (i === 1 ? 0.0 : 0.25), hz);

      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.72, 6),
        this.sharedMaterials.sisal
      );
      cord.position.y = -0.36;
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.13, 0.22, 12),
        this.sharedMaterials.terracotta
      );
      pot.position.y = -0.80;
      plantPivot.add(cord, pot);

      const foliage = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 8),
        i % 2 === 0 ? this.sharedMaterials.leafGreen : this.sharedMaterials.leafLight
      );
      foliage.scale.set(1.15, 0.75, 1.15);
      foliage.position.y = -0.68;
      plantPivot.add(foliage);

      // Herabhängende Filz-Ranken
      for (let v = 0; v < 4; v++) {
        const va = (v / 4) * Math.PI * 2 + i * 0.4;
        for (let b = 0; b < 4; b++) {
          const leaf = new THREE.Mesh(
            new THREE.SphereGeometry(0.048 - b * 0.005, 7, 6),
            b % 2 === 0 ? this.sharedMaterials.leafLight : this.sharedMaterials.leafGreen
          );
          leaf.position.set(
            Math.cos(va) * (0.16 + b * 0.025),
            -0.78 - b * 0.11,
            Math.sin(va) * (0.16 + b * 0.025)
          );
          plantPivot.add(leaf);
        }
      }
      group.add(plantPivot);
      this.atelierHangingPlants.push({ pivot: plantPivot, phase: i * 1.9 });
    }

    // 4. Erhöhter Katzen-Klettersteg an der Rückwand (y = floorY + 1.72, x: 0.8..4.5, z = -2.85)
    const catwalk = this._buildAtelierCatwalk(floorY);
    group.add(catwalk);

    // 5. Leuchtendes Glühwürmchen-Terrarium (x = 5.15, z = 0.45)
    const terrarium = this._buildFireflyTerrarium(5.15, floorY, 0.45);
    group.add(terrarium);

    // 6. 🎁 ÜBERRASCHUNG #2: Magische Seifenblasen-Maschine (interact: 'bubbleMachine', x = 1.4, z = -1.65)
    this.bubbleMachineGroup = this._buildBubbleMachine(1.4, floorY, -1.65);
    group.add(this.bubbleMachineGroup);

    // 7. 🎁 ÜBERRASCHUNG #3: Sternen-Teleskop (interact: 'starTelescope', x = 3.85, z = -1.75)
    this.starTelescopeGroup = this._buildStarTelescope(3.85, floorY, -1.75);
    group.add(this.starTelescopeGroup);

    // 8. Hübsche Wintergarten-Hängelaterne (interact: 'roomLight', lightRoom: 'atelier')
    this.atelierLightSwitchGroup = this._buildAtelierLantern(2.45, floorY + 3.35, -0.15);
    group.add(this.atelierLightSwitchGroup);

    return group;
  }

  _buildAtelierLantern(x, y, z) {
    const lantern = new THREE.Group();
    lantern.name = 'AtelierHangingLantern';
    lantern.position.set(x, y, z);

    // Zierliche Messing-Aufhängung & Kette
    const mount = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.05, 14),
      this.sharedMaterials.brass
    );
    const chain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.66, 8),
      this.sharedMaterials.brass
    );
    chain.position.y = -0.33;

    // Geschwungene Laternen-Haube & Boden-Knauf
    const hood = new THREE.Mesh(
      new THREE.ConeGeometry(0.27, 0.18, 6),
      this.sharedMaterials.brass
    );
    hood.position.y = -0.70;
    const crownRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.014, 6, 12),
      this.sharedMaterials.brass
    );
    crownRing.position.y = -0.60;

    // Warmes sechseckiges Milchglas-Laternengehäuse
    this.atelierLanternGlassMat = new THREE.MeshStandardMaterial({
      color: '#fff6e0',
      emissive: '#ffcf76',
      emissiveIntensity: 0.78,
      transparent: true,
      opacity: 0.88,
      roughness: 0.34,
      metalness: 0.06
    });
    const glassBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.185, 0.40, 6),
      this.atelierLanternGlassMat
    );
    glassBody.position.y = -0.98;

    // 6 feine Messing-Streben & unterer Abschluss
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.42, 6),
        this.sharedMaterials.brass
      );
      rib.position.set(Math.cos(a) * 0.21, -0.98, Math.sin(a) * 0.21);
      rib.rotation.z = Math.cos(a) * 0.10;
      rib.rotation.x = -Math.sin(a) * 0.10;
      lantern.add(rib);
    }

    const baseRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.16, 0.05, 6),
      this.sharedMaterials.brass
    );
    baseRim.position.y = -1.20;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), this.sharedMaterials.brass);
    finial.position.y = -1.27;

    // Warme Innen-Glühbirne + weicher Halo
    this.atelierLanternBulbMat = new THREE.MeshStandardMaterial({
      color: '#fff9e6',
      emissive: '#ffe08a',
      emissiveIntensity: 1.2,
      roughness: 0.2
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), this.atelierLanternBulbMat);
    bulb.position.y = -0.96;

    this.atelierLanternHaloMat = new THREE.SpriteMaterial({
      map: createSkyGlowTexture('rgba(255, 245, 200, 0.94)', 'rgba(255, 212, 124, 0.36)'),
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(this.atelierLanternHaloMat);
    halo.position.y = -0.98;
    halo.scale.set(1.38, 1.38, 1);

    const hitbox = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 10, 8),
      this.sharedMaterials.hitInvisible
    );
    hitbox.position.y = -0.96;

    lantern.add(mount, chain, hood, crownRing, glassBody, baseRim, finial, bulb, halo, hitbox);
    tagTree(lantern, { interact: 'roomLight', lightRoom: 'atelier' });
    this._registerHoverTarget(lantern, {
      id: 'roomLight_atelier',
      icon: '💡',
      title: '💡 Atelier-Licht',
      category: 'Beleuchtung',
      desc: 'Klicken zum Ein- oder Ausschalten!',
      interact: 'roomLight',
      lightRoom: 'atelier'
    });
    return lantern;
  }

  _buildAtelierCatwalk(floorY) {
    const grp = new THREE.Group();
    grp.name = 'AtelierCatwalkBridge';

    // Aufstiegs-Podest links (x = 0.52, y = floorY + 0.92, z = -2.75)
    const stepBoard = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.56), this.sharedMaterials.woodWarm);
    stepBoard.position.set(0.52, floorY + 0.92, -2.75);
    const stepPad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.48), this.sharedMaterials.sisal);
    stepPad.position.set(0.52, floorY + 0.98, -2.75);
    this._registerClimbableSurface(stepPad, 'atelier', { surfaceKind: 'catwalk' });
    grp.add(stepBoard, stepPad);

    // Erhöhter Klettersteg (x = 2.75, Breite 3.7m, y = floorY + 1.68, z = -2.88)
    const bridgeW = 3.7;
    const bridgeY = floorY + 1.68;
    const bridgeZ = -2.88;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.10, 0.62), this.sharedMaterials.woodLight);
    plank.position.set(2.75, bridgeY, bridgeZ);
    const mintPadMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#c5e3cf', '#a6ceb4', false),
      bumpMap: this.feltBump,
      bumpScale: 0.038,
      roughness: 0.95
    });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(bridgeW - 0.14, 0.038, 0.52), mintPadMat);
    pad.position.set(2.75, bridgeY + 0.068, bridgeZ);
    this._registerClimbableSurface(pad, 'atelier', { surfaceKind: 'catwalk' });
    grp.add(plank, pad);

    // Konsolen & kleine Holzpföstchen mit Hanfseil-Geländer
    for (const bx of [1.05, 2.75, 4.45]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 0.46), this.sharedMaterials.woodDark);
      bracket.position.set(bx, bridgeY - 0.22, bridgeZ - 0.06);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 8), this.sharedMaterials.woodWarm);
      post.position.set(bx, bridgeY + 0.20, bridgeZ + 0.26);
      grp.add(bracket, post);
    }
    const ropeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.05, bridgeY + 0.34, bridgeZ + 0.26),
      new THREE.Vector3(1.90, bridgeY + 0.27, bridgeZ + 0.28),
      new THREE.Vector3(2.75, bridgeY + 0.34, bridgeZ + 0.26),
      new THREE.Vector3(3.60, bridgeY + 0.27, bridgeZ + 0.28),
      new THREE.Vector3(4.45, bridgeY + 0.34, bridgeZ + 0.26)
    ]);
    const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 24, 0.016, 6, false), this.sharedMaterials.sisal);
    grp.add(rope);

    this._registerPetDropTarget(grp, {
      room: 'atelier',
      label: '🧗 Katzen-Klettersteg',
      kind: 'atelier_skywalk',
      spotId: 'atelier_skywalk',
      surfaceY: 9.85
    });
    this._registerHoverTarget(grp, {
      id: 'atelierCatwalk',
      icon: '🐾',
      title: 'Katzen-Klettersteg',
      category: 'Seifenblasen-Atelier',
      desc: 'Erhöhter Aussichtssteg direkt vor den Wintergarten-Bogenfenstern'
    });
    return grp;
  }

  _buildFireflyTerrarium(x, y, z) {
    const grp = new THREE.Group();
    grp.name = 'FireflyTerrarium';
    grp.position.set(x, y, z);

    // Kleines rundes Holz-Blumenpodest
    const standTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.07, 16), this.sharedMaterials.woodWarm);
    standTop.position.y = 0.66;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.66, 8), this.sharedMaterials.woodDark);
      leg.position.set(Math.cos(a) * 0.26, 0.33, Math.sin(a) * 0.26);
      leg.rotation.z = -Math.cos(a) * 0.08;
      leg.rotation.x = Math.sin(a) * 0.08;
      grp.add(leg);
    }
    grp.add(standTop);

    // Kork-Sockel + Moos-Hügelchen + winzige leuchtende Pilze
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.08, 18), this.sharedMaterials.woodDark);
    base.position.y = 0.74;
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), this.sharedMaterials.leafGreen);
    moss.scale.set(1.0, 0.48, 1.0);
    moss.position.y = 0.80;
    grp.add(base, moss);

    const mushCapMat = new THREE.MeshStandardMaterial({
      color: '#ff9eb5',
      emissive: '#f06a8a',
      emissiveIntensity: 0.35,
      roughness: 0.55
    });
    for (const [mx, mz, ms] of [[-0.08, 0.05, 1.0], [0.09, -0.04, 0.78]]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018 * ms, 0.022 * ms, 0.09 * ms, 8), this.sharedMaterials.pillowCream);
      stem.position.set(mx, 0.90, mz);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.055 * ms, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mushCapMat);
      cap.position.set(mx, 0.94, mz);
      grp.add(stem, cap);
    }

    // 6 schwebende, pulsierende Glühwürmchen-Lichter im Glasdom!
    this.terrariumFireflies = [];
    const ffGeo = new THREE.SphereGeometry(0.024, 8, 6);
    for (let i = 0; i < 6; i++) {
      const ffMat = new THREE.MeshStandardMaterial({
        color: '#f2ff9e',
        emissive: '#c8ff52',
        emissiveIntensity: 1.4,
        roughness: 0.2
      });
      const ff = new THREE.Mesh(ffGeo, ffMat);
      const bx = Math.cos(i * 1.15) * 0.14;
      const by = 1.02 + (i % 3) * 0.11;
      const bz = Math.sin(i * 1.15) * 0.14;
      ff.position.set(bx, by, bz);
      grp.add(ff);
      this.terrariumFireflies.push({ mesh: ff, mat: ffMat, bx, by, bz, phase: i * 1.35 });
    }

    // Glasglocke (Cloche) mit Messing-Knauf
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: '#e6faff',
      transparent: true,
      opacity: 0.30,
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1.0,
      depthWrite: false
    });
    const clocheBody = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.42, 20, 1, true), domeMat);
    clocheBody.position.y = 0.99;
    const clocheTop = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat);
    clocheTop.position.y = 1.20;
    const clocheKnob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), this.sharedMaterials.brass);
    clocheKnob.position.y = 1.52;
    grp.add(clocheBody, clocheTop, clocheKnob);

    this._registerHoverTarget(grp, {
      id: 'fireflyTerrarium',
      icon: '✨',
      title: 'Glühwürmchen-Terrarium',
      category: 'Seifenblasen-Atelier',
      desc: 'Leuchtende kleine Glühwürmchen & Moos-Pilze unter einer Glasglocke'
    });
    return grp;
  }

  _buildBubbleMachine(x, y, z) {
    const grp = new THREE.Group();
    grp.name = 'MagicBubbleMachine';
    grp.position.set(x, y, z);

    // Runder Holzsockel
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.42, 16), this.sharedMaterials.woodWarm);
    pedestal.position.y = 0.21;
    const pedRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 20), this.sharedMaterials.brass);
    pedRim.rotation.x = Math.PI / 2;
    pedRim.position.y = 0.42;
    grp.add(pedestal, pedRim);

    // Pastell-Mint-Emaille-Kessel + Messingbänder
    const pastelTealMat = new THREE.MeshStandardMaterial({
      color: '#8fd1c8',
      roughness: 0.34,
      metalness: 0.16
    });
    const pastelPinkMat = new THREE.MeshStandardMaterial({
      color: '#f2b2c8',
      roughness: 0.38,
      metalness: 0.1
    });
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.33, 0.42, 18), pastelTealMat);
    tank.position.y = 0.64;
    const brassBand = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.022, 8, 22), this.sharedMaterials.brass);
    brassBand.rotation.x = Math.PI / 2;
    brassBand.position.y = 0.64;
    grp.add(tank, brassBand);

    // Schillernde Glaskuppel mit bunter Seifenlauge
    this.bubbleMachineLiquidMat = new THREE.MeshPhysicalMaterial({
      color: '#c9e8ff',
      emissive: '#94c8ff',
      emissiveIntensity: 0.26,
      transparent: true,
      opacity: 0.56,
      roughness: 0.08,
      iridescence: 0.85,
      clearcoat: 1.0
    });
    const soapDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), this.bubbleMachineLiquidMat);
    soapDome.position.y = 0.92;
    grp.add(soapDome);

    // Leuchtendes Anzeige-Juwel vorne
    this.bubbleMachineJewelMat = new THREE.MeshStandardMaterial({
      color: '#ffdf85',
      emissive: '#ffb84d',
      emissiveIntensity: 0.4,
      roughness: 0.22
    });
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), this.bubbleMachineJewelMat);
    jewel.position.set(0, 0.64, 0.32);
    const jewelRing = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.015, 8, 16), this.sharedMaterials.brass);
    jewelRing.position.set(0, 0.64, 0.31);
    grp.add(jewel, jewelRing);

    // Messing-Blasdüse + drehendes Seifenblasen-Ringrad!
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.095, 0.26, 12), this.sharedMaterials.brass);
    nozzle.rotation.x = Math.PI / 2 - 0.32;
    nozzle.position.set(0, 0.98, 0.24);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10), pastelPinkMat);
    collar.position.set(0, 1.18, 0.08);
    grp.add(nozzle, collar);

    // Drehender Messing-Seifenblasen-Ring (rotiert bei setBubbleMachineActive(true)!)
    this.bubbleMachineRing = new THREE.Group();
    this.bubbleMachineRing.name = 'BubbleMachineSpinner';
    this.bubbleMachineRing.position.set(0, 1.24, 0.32);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 10), this.sharedMaterials.brass);
    hub.rotation.x = Math.PI / 2;
    this.bubbleMachineRing.add(hub);

    const filmMat = new THREE.MeshPhysicalMaterial({
      color: '#f2d9ff',
      emissive: '#b5dfff',
      emissiveIntensity: 0.32,
      transparent: true,
      opacity: 0.42,
      roughness: 0.06,
      iridescence: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const wandCount = 6;
    for (let i = 0; i < wandCount; i++) {
      const a = (i / wandCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.15, 6), this.sharedMaterials.brass);
      spoke.position.set(Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0);
      spoke.rotation.z = a - Math.PI / 2;
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.010, 7, 14), this.sharedMaterials.brass);
      loop.position.set(Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0);
      const film = new THREE.Mesh(new THREE.CircleGeometry(0.048, 12), filmMat);
      film.position.copy(loop.position);
      this.bubbleMachineRing.add(spoke, loop, film);
    }
    grp.add(this.bubbleMachineRing);

    tagTree(grp, { interact: 'bubbleMachine' });
    this._registerHoverTarget(grp, {
      id: 'bubbleMachine',
      icon: '🫧',
      title: 'Magische Seifenblasen-Maschine',
      category: 'Überraschung',
      desc: 'Klicken zum Ein- & Ausschalten – schickt schillernde Seifenblasen durchs Atelier!',
      interact: 'bubbleMachine'
    });
    return grp;
  }

  _buildStarTelescope(x, y, z) {
    const grp = new THREE.Group();
    grp.name = 'StarTelescope';
    grp.position.set(x, y, z);

    // Eleganter 3-Bein-Holz-Stativfuß mit Messing-Kappe
    const hubY = 1.02;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 12), this.sharedMaterials.brass);
    hub.position.y = hubY;
    grp.add(hub);

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.35;
      const legPivot = new THREE.Group();
      legPivot.position.set(0, hubY, 0);
      legPivot.rotation.y = a;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.018, 1.12, 8), this.sharedMaterials.woodDark);
      leg.position.set(0, -0.52, 0.18);
      leg.rotation.x = -0.34;
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), this.sharedMaterials.brass);
      foot.position.set(0, -1.01, 0.36);
      legPivot.add(leg, foot);
      grp.add(legPivot);
    }

    // Messing-Teleskop-Tubus Richtung Wintergarten-Fenster & Berge (-Z / +X leicht nach oben!)
    const tubePivot = new THREE.Group();
    tubePivot.position.set(0, hubY + 0.18, 0);
    tubePivot.rotation.y = -0.52;
    tubePivot.rotation.x = 0.38;

    const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.055, 1.12, 16), this.sharedMaterials.brass);
    mainTube.rotation.x = Math.PI / 2;
    const woodGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.42, 14), this.sharedMaterials.woodWarm);
    woodGrip.rotation.x = Math.PI / 2;
    woodGrip.position.z = 0.04;
    const frontHood = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.084, 0.22, 16), this.sharedMaterials.brass);
    frontHood.rotation.x = Math.PI / 2;
    frontHood.position.z = -0.58;
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: '#7ac8ff',
      emissive: '#3578b8',
      emissiveIntensity: 0.35,
      roughness: 0.06,
      metalness: 0.2,
      clearcoat: 1.0
    });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.084, 16), lensMat);
    lens.position.z = -0.68;
    lens.rotation.y = Math.PI;
    const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.20, 12), this.sharedMaterials.woodDark);
    eyepiece.rotation.x = Math.PI / 2;
    eyepiece.position.z = 0.62;
    const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.36, 10), this.sharedMaterials.brass);
    finder.rotation.x = Math.PI / 2;
    finder.position.set(0.065, 0.085, -0.10);

    tubePivot.add(mainTube, woodGrip, frontHood, lens, eyepiece, finder);
    grp.add(tubePivot);

    // Winziger Messing-Stern-Anhänger unter dem Stativkopf
    const charm = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), this.sharedMaterials.brass);
    charm.position.set(0, hubY - 0.16, 0);
    grp.add(charm);

    tagTree(grp, { interact: 'starTelescope' });
    this._registerHoverTarget(grp, {
      id: 'starTelescope',
      icon: '🔭',
      title: 'Sternen-Teleskop',
      category: 'Überraschung',
      desc: 'Klicken zum Sternegucken – blickt weit über die Berge & den Nachthimmel!',
      interact: 'starTelescope'
    });
    return grp;
  }

  _buildGarden() {
    const group = new THREE.Group();
    group.name = 'Garden';

    // Weicher Filz-Rasen (x: 6.5..18.5, z: -4.8..5.2)
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.2, 10.2),
      this.sharedMaterials.grass
    );
    lawn.position.set(12.6, -0.1, 0.2);
    lawn.receiveShadow = true;
    group.add(lawn);

    // Organischer, geschwungener Naturstein-Trittstein-Pfad in warmem Sandton (#cbbba3)
    const stoneTones = [
      this.sharedMaterials.stone,
      new THREE.MeshStandardMaterial({ color: '#d4c4ac', bumpMap: this.feltBump, bumpScale: 0.016, roughness: 0.88 }),
      new THREE.MeshStandardMaterial({ color: '#c1b096', bumpMap: this.feltBump, bumpScale: 0.02, roughness: 0.9 })
    ];
    const stones = [
      [7.3, 0.28, 0.42, 7, 1.24, 0.82],
      [8.2, 0.16, 0.38, 8, 1.12, 0.92],
      [9.12, -0.14, 0.44, 9, 1.28, 0.78],
      [10.05, -0.52, 0.4, 7, 1.16, 0.88],
      [10.98, -0.84, 0.39, 8, 1.22, 0.84],
      [11.88, -1.12, 0.43, 9, 1.15, 0.9],
      [8.68, -0.68, 0.34, 7, 1.18, 0.82],
      [9.08, -1.32, 0.36, 8, 1.15, 0.85]
    ];
    for (let i = 0; i < stones.length; i++) {
      const [sx, sz, sr, sides, scX, scZ] = stones[i];
      const stoneGroup = new THREE.Group();
      stoneGroup.position.set(sx, 0.0, sz);
      stoneGroup.rotation.y = sx * 0.7 + i * 0.45;
      const mat = stoneTones[i % stoneTones.length];
      const slab = new THREE.Mesh(
        new THREE.CylinderGeometry(sr * 0.94, sr * 1.06, 0.052, sides),
        mat
      );
      slab.scale.set(scX, 1, scZ);
      slab.position.y = 0.026;
      slab.receiveShadow = true;
      slab.castShadow = true;
      stoneGroup.add(slab);
      // Kleiner organischer Seitenkiesel neben jedem zweiten Stein
      if (i % 2 === 0) {
        const pebble = new THREE.Mesh(new THREE.SphereGeometry(sr * 0.24, 8, 6), stoneTones[(i + 1) % stoneTones.length]);
        pebble.scale.set(1.2, 0.45, 0.9);
        pebble.position.set(sr * 0.95, 0.018, sr * 0.42);
        pebble.receiveShadow = true;
        stoneGroup.add(pebble);
      }
      group.add(stoneGroup);
    }

    // Gemütlicher Holzzaun hinten (z = -4.65) und rechts (x = 18.35)
    const fenceGroup = new THREE.Group();
    const postGeo = new THREE.BoxGeometry(0.14, 1.15, 0.14);
    const picketGeo = new THREE.BoxGeometry(0.16, 0.96, 0.05);
    // Rück-Zaun
    for (let fx = 7.0; fx <= 18.2; fx += 0.45) {
      const picket = new THREE.Mesh(picketGeo, this.sharedMaterials.woodLight);
      picket.position.set(fx, 0.48, -4.62);
      fenceGroup.add(picket);
    }
    for (const railY of [0.28, 0.74]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.09, 0.07), this.sharedMaterials.woodWarm);
      rail.position.set(12.6, railY, -4.66);
      fenceGroup.add(rail);
    }
    for (let px = 6.9; px <= 18.4; px += 2.85) {
      const post = new THREE.Mesh(postGeo, this.sharedMaterials.woodWarm);
      post.position.set(px, 0.56, -4.65);
      fenceGroup.add(post);
    }
    // Rechter Zaun
    for (let fz = -4.3; fz <= 4.7; fz += 0.46) {
      const picket = new THREE.Mesh(picketGeo, this.sharedMaterials.woodLight);
      picket.rotation.y = Math.PI / 2;
      picket.position.set(18.35, 0.48, fz);
      fenceGroup.add(picket);
    }
    for (const railY of [0.28, 0.74]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 9.4), this.sharedMaterials.woodWarm);
      rail.position.set(18.4, railY, 0.2);
      fenceGroup.add(rail);
    }
    setShadows(fenceGroup, true, true);
    group.add(fenceGroup);

    // Mehrstufige organische Büsche & echte 5-Blütenblatt-Blümchen entlang des Zauns & am Haus
    const petalPalette = ['#fffaf0', '#ffe066', '#ff9db6', '#c6a6ff'];
    const petalMats = petalPalette.map((hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62 }));
    const flowerCenterMat = new THREE.MeshStandardMaterial({ color: '#f7c948', roughness: 0.5 });
    const stemMat = new THREE.MeshStandardMaterial({ color: '#5c9448', roughness: 0.82 });
    const petalGeo = new THREE.SphereGeometry(0.036, 7, 6);
    const centerGeo = new THREE.SphereGeometry(0.024, 7, 6);
    const stemGeo = new THREE.CylinderGeometry(0.011, 0.014, 0.24, 6);
    const foliageGeo = new THREE.SphereGeometry(1, 12, 10);

    const flowerSpots = [
      [7.6, -3.9], [8.3, -4.1], [9.1, -3.8], [9.9, -4.0],
      [11.4, -4.1], [12.3, -3.95], [16.1, -4.05], [17.65, -2.05],
      [17.55, -0.5], [17.55, 2.2], [17.4, 3.6], [7.8, 3.7], [8.6, 4.0]
    ];
    for (let i = 0; i < flowerSpots.length; i++) {
      const [fx, fz] = flowerSpots[i];
      const cluster = new THREE.Group();
      cluster.position.set(fx, 0, fz);

      // Mehrstufige weiche Filz-Blattbüschel statt einzelner Kugeln
      const bushTufts = [
        [0, 0.13, 0, 0.25 + (i % 3) * 0.035, 0.16, 0.23, 0],
        [-0.18, 0.11, 0.08, 0.18, 0.13, 0.17, 1],
        [0.17, 0.12, -0.07, 0.19, 0.14, 0.18, 1],
        [0.04, 0.19, 0.05, 0.16, 0.13, 0.15, 0]
      ];
      for (const [bx, by, bz, sx, sy, sz, mIdx] of bushTufts) {
        const tuft = new THREE.Mesh(
          foliageGeo,
          (i + mIdx) % 2 === 0
            ? (this.outdoorFoliageMats.bushA || this.sharedMaterials.leafGreen)
            : (this.outdoorFoliageMats.bushB || this.sharedMaterials.leafLight)
        );
        tuft.position.set(bx, by, bz);
        tuft.scale.set(sx, sy, sz);
        cluster.add(tuft);
      }

      // 3–4 mehrstufige Blümchen mit grünem Stängel & 5 sternförmigen Blütenblättern
      const bloomCount = 3 + (i % 2);
      for (let b = 0; b < bloomCount; b++) {
        const a = (b / bloomCount) * Math.PI * 2 + i * 0.85;
        const dist = 0.09 + (b % 2) * 0.09;
        const stemH = 0.22 + (b % 3) * 0.065;
        const flower = new THREE.Group();
        flower.position.set(Math.cos(a) * dist, 0.11, Math.sin(a) * dist);
        flower.rotation.z = (b % 2 === 0 ? 1 : -1) * 0.12;
        flower.rotation.x = Math.sin(a) * 0.1;

        const stem = new THREE.Mesh(stemGeo, stemMat);
        stem.scale.y = stemH / 0.24;
        stem.position.y = stemH * 0.5;
        flower.add(stem);

        const head = new THREE.Group();
        head.position.y = stemH;
        const pMat = petalMats[(i + b) % petalMats.length];
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          const petal = new THREE.Mesh(petalGeo, pMat);
          petal.scale.set(1.25, 0.42, 0.72);
          petal.position.set(Math.cos(pa) * 0.046, 0.0, Math.sin(pa) * 0.046);
          petal.rotation.y = -pa;
          head.add(petal);
        }
        const core = new THREE.Mesh(centerGeo, flowerCenterMat);
        core.scale.set(1, 0.65, 1);
        core.position.y = 0.01;
        head.add(core);

        flower.add(head);
        cluster.add(flower);
        this.gardenBorderBlooms.push(flower);
      }
      setShadows(cluster, true, true);
      group.add(cluster);
    }

    // Gartenteich bei (14.2, 0.02, -1.8)
    group.add(this._buildPond(14.2, 0.02, -1.8));

    // Flauschiger Apfelbaum harmonisch an der hinteren rechten Gartenecke (16.95, 0, -2.95)
    group.add(this._buildAppleTree(16.95, 0, -2.95));

    // Buddel-Ecke bei (10.5, 0, 2.5)
    group.add(this._buildDigSpot(10.5, 0, 2.5));

    // Saisonale 3D-Garten-Props (Frühlingsblüten, Sommerschatten, Herbst-Blätterhaufen, Winter-Schneehaufen & Schneemann)
    this._buildSeasonalGardenProps(group);

    // Garten-Upgrade: Holz-Pavillon/Baumhaus-Aussichtspunkt + leuchtende Lampions
    this.gardenUpgradeGroup = this._buildGardenUpgrade();
    group.add(this.gardenUpgradeGroup);

    this.root.add(group);
  }

  /**
   * Verschlossener 3D-Sonnengarten: geschlossene Gartentür mit Messing-Vorhängeschloss bei x=6.5, z=0.3
   * + dezentes charmantes Holztor & gut lesbares Ausbau-Schild am Eingang (lässt die schöne Landschaft frei!).
   */
  _buildGardenLockedOverlay() {
    const grp = new THREE.Group();
    grp.name = 'GardenLockedOverlay';

    // 1. Geschlossene Gartentür im Rundbogen zwischen Küche & Garten (x = 6.5, z = 0.3)
    const { doorGroup, lockPivots } = this._buildArchedClosedDoor({
      archWidth: 2.67,
      archHeight: 2.96,
      thickness: 0.15,
      isGarden: true
    });
    doorGroup.position.set(6.5, 0, 0.3);
    grp.add(doorGroup);
    this.gardenPadlockPivots.push(...lockPivots);

    // 2. Kleines hängendes Holzschild direkt an der Gartentür (voll sichtbar im Küchen-Bildausschnitt!)
    const doorSignTex = createCanvasSignTexture('🌿 Garten', '95 Taler · Klick!');
    const doorPlaque = new THREE.Group();
    doorPlaque.position.set(5.42, 2.22, 0.32);
    doorPlaque.rotation.y = -0.14;
    const doorBracket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.08), this.sharedMaterials.woodDark);
    doorBracket.position.set(0.56, 0.24, -0.04);
    const doorBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.14, 0.56, 0.08),
      [
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        new THREE.MeshStandardMaterial({ map: doorSignTex, roughness: 0.56 }),
        this.sharedMaterials.woodWarm
      ]
    );
    doorBoard.rotation.z = 0.02;
    doorPlaque.add(doorBracket, doorBoard);
    setShadows(doorPlaque, true, true);
    grp.add(doorPlaque);

    // 3. Gemütliches geschlossenes Vorgarten-Holztor am Trittstein-Eingang (x = 7.75, z = -1.25..1.85)
    //    — zeigt sofort „hier noch abgesperrt“, lässt aber Rasen, Teich & Apfelbaum strahlend schön!
    const gateGroup = new THREE.Group();
    gateGroup.position.set(7.72, 0, 0.3);

    const postGeo = new THREE.BoxGeometry(0.16, 1.32, 0.16);
    const finialGeo = new THREE.SphereGeometry(0.105, 12, 10);
    for (const pz of [-1.45, 1.45]) {
      const post = new THREE.Mesh(postGeo, this.sharedMaterials.woodWarm);
      post.position.set(0, 0.66, pz);
      const finial = new THREE.Mesh(finialGeo, this.sharedMaterials.woodLight);
      finial.position.set(0, 1.38, pz);
      gateGroup.add(post, finial);
    }

    // Niedrige geschlossene Latten-Torflügel mit sanftem Bogenprofil
    for (let i = -5; i <= 5; i++) {
      const lz = i * 0.24;
      const archBoost = Math.cos((i / 6) * Math.PI * 0.5) * 0.18;
      const h = 0.86 + archBoost;
      const picket = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, h, 0.14),
        this.sharedMaterials.woodLight
      );
      picket.position.set(0, h * 0.5 + 0.08, lz);
      gateGroup.add(picket);
    }
    for (const ry of [0.34, 0.82]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.085, 2.82), this.sharedMaterials.woodWarm);
      rail.position.set(0, ry, 0);
      gateGroup.add(rail);
    }

    // Kleines dekoratives Filz-Sperrband in warmem Creme-Terrakotta quer über das Gartentor
    const ropeMat = new THREE.MeshStandardMaterial({
      color: '#d97856',
      bumpMap: this.feltBump,
      bumpScale: 0.03,
      roughness: 0.9
    });
    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.07, 1.12, -1.42),
      new THREE.Vector3(0.14, 0.94, 0),
      new THREE.Vector3(0.07, 1.12, 1.42)
    ]);
    const ribbonMesh = new THREE.Mesh(new THREE.TubeGeometry(ribbonCurve, 16, 0.032, 8, false), ropeMat);
    gateGroup.add(ribbonMesh);

    // Messing-Vorhängeschloss auch außen mittig am Gartentor
    const gateLockPivot = new THREE.Group();
    gateLockPivot.position.set(0.12, 0.94, 0);
    gateLockPivot.rotation.y = Math.PI / 2;
    const gateLock = this._buildBrassPadlock(0.86);
    gateLock.position.y = -0.12;
    gateLockPivot.add(gateLock);
    gateGroup.add(gateLockPivot);
    this.gardenPadlockPivots.push(gateLockPivot);

    setShadows(gateGroup, true, true);
    grp.add(gateGroup);

    // 4. Gut lesbares freistehendes Holzschild direkt am Gartenzaun/Durchgang (x = 9.05, z = 2.55)
    const { sign: gardenSign, charmPivot } = this._buildUnlockStandingSign(
      '🌿 Sonnengarten',
      '95 Taler · Klick!',
      { boardW: 2.34, boardH: 1.14, postH: 1.48, tiltZ: 0.022 }
    );
    gardenSign.position.set(9.05, 0, 2.55);
    gardenSign.rotation.y = -0.18;
    grp.add(gardenSign);
    this.gardenPadlockPivots.push(charmPivot);

    // Dezente goldene Funkel-Sternchen rund um Gartentor & Schild
    const starTex = createStarSpriteTexture();
    const gardenSparkles = [
      [7.85, 1.55, 0.3],
      [8.35, 2.15, 2.3],
      [9.95, 2.05, 2.5],
      [7.45, 2.35, 1.1],
      [9.1, 2.45, 2.7]
    ];
    for (let i = 0; i < gardenSparkles.length; i++) {
      const [sx, sy, sz] = gardenSparkles[i];
      const spMat = new THREE.SpriteMaterial({
        map: starTex,
        color: i % 2 === 0 ? '#ffe599' : '#e6ffbf',
        transparent: true,
        opacity: 0.62,
        depthWrite: false
      });
      const sp = new THREE.Sprite(spMat);
      sp.position.set(sx, sy, sz);
      const baseScale = 0.22 + (i % 3) * 0.06;
      sp.scale.set(baseScale, baseScale, 1);
      grp.add(sp);
      this.gardenLockSparkles.push({
        sprite: sp,
        mat: spMat,
        bx: sx,
        by: sy,
        bz: sz,
        baseScale,
        phase: i * 1.3 + 0.5
      });
    }

    tagTree(grp, {
      interact: 'unlock_garden',
      hoverInfo: {
        id: 'unlock_garden',
        icon: '🔒',
        title: '🔒 Sonnengarten (95 🪙)',
        category: 'Ausbau',
        desc: 'Klicke hier, um den Sonnengarten freizuschalten!',
        interact: 'unlock_garden'
      }
    });

    this.gardenLockedGroup = grp;
    this.gardenLockedGroup.visible = !this.gardenUnlocked;
    this.root.add(grp);
  }

  _buildSeasonalGardenProps(gardenGroup) {
    const neutralFelt = createFeltTexture('#f6f6f6', '#e3e3e3', false);
    const makeFeltMat = (hex, emissiveHex = '#000000', emissiveInt = 0, roughness = 0.9) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        map: neutralFelt,
        bumpMap: this.feltBump,
        bumpScale: 0.028,
        emissive: emissiveHex,
        emissiveIntensity: emissiveInt,
        roughness,
        metalness: 0.0
      });

    // -----------------------------------------------------------------------
    // 1. FRÜHLING: Üppige Frühlingsblüten-Oase bei (9.8, 0, 0.55)
    // -----------------------------------------------------------------------
    const springGroup = new THREE.Group();
    springGroup.name = 'SeasonPropsSpring';

    const springOasis = new THREE.Group();
    springOasis.name = 'SpringBlossomOasis';
    springOasis.position.set(9.8, 0, 0.55);

    const springInner = new THREE.Group();
    springOasis.add(springInner);
    this._seasonBounceTargets.spring = springInner;

    const freshGreenMat = makeFeltMat('#7ac15a', '#1b3612', 0.07, 0.9);
    const brightLeafMat = makeFeltMat('#95d46e', '#223d14', 0.06, 0.88);
    const stemGreenMat = new THREE.MeshStandardMaterial({ color: '#5fa144', roughness: 0.82 });
    const tulipMats = [
      makeFeltMat('#ff7ca8', '#421426', 0.08, 0.78),
      makeFeltMat('#ffd854', '#402c08', 0.08, 0.78),
      makeFeltMat('#ff9f6e', '#401e0c', 0.08, 0.78),
      makeFeltMat('#cfa6ff', '#281740', 0.08, 0.78)
    ];
    const crocusMats = [
      makeFeltMat('#b889f7', '#261442', 0.08, 0.76),
      makeFeltMat('#fff9ea', '#383020', 0.06, 0.8)
    ];
    const daisyPetalMat = new THREE.MeshStandardMaterial({ color: '#fffcf2', roughness: 0.65 });
    const daisyCoreMat = new THREE.MeshStandardMaterial({ color: '#f7c944', roughness: 0.5 });

    // Weiche moosig-frische Filz-Graskissen als Oasen-Basis
    const puffGeo = new THREE.SphereGeometry(1, 12, 10);
    const oasisPads = [
      [0, 0.04, 0, 0.78, 0.11, 0.68, freshGreenMat],
      [-0.42, 0.04, 0.24, 0.42, 0.09, 0.36, brightLeafMat],
      [0.44, 0.04, -0.2, 0.44, 0.1, 0.38, brightLeafMat],
      [0.12, 0.05, 0.38, 0.36, 0.08, 0.32, freshGreenMat]
    ];
    for (const [ox, oy, oz, sx, sy, sz, mat] of oasisPads) {
      const pad = new THREE.Mesh(puffGeo, mat);
      pad.position.set(ox, oy, oz);
      pad.scale.set(sx, sy, sz);
      springInner.add(pad);
    }

    // Bunte Stop-Motion-Tulpen mit geschwungenen Blättern
    const tulipStemGeo = new THREE.CylinderGeometry(0.015, 0.019, 0.36, 6);
    const tulipLeafGeo = new THREE.SphereGeometry(0.085, 8, 6);
    const tulipCupGeo = new THREE.SphereGeometry(0.068, 10, 8);
    const tulipCoords = [
      [-0.36, 0.1, 0.08, 0.38, 0.14, 0],
      [-0.14, 0.1, -0.26, 0.42, -0.1, 1],
      [0.16, 0.1, -0.14, 0.45, 0.08, 2],
      [0.36, 0.1, 0.16, 0.37, -0.15, 3],
      [-0.04, 0.1, 0.24, 0.4, 0.06, 0],
      [0.42, 0.09, -0.22, 0.34, -0.12, 1],
      [-0.45, 0.09, -0.14, 0.35, 0.16, 3]
    ];
    for (let i = 0; i < tulipCoords.length; i++) {
      const [tx, ty, tz, h, tilt, cIdx] = tulipCoords[i];
      const tulip = new THREE.Group();
      tulip.position.set(tx, ty, tz);
      tulip.rotation.z = tilt;
      tulip.rotation.y = i * 0.95;

      const stem = new THREE.Mesh(tulipStemGeo, stemGreenMat);
      stem.scale.y = h / 0.36;
      stem.position.y = h * 0.5;
      tulip.add(stem);

      for (const side of [-1, 1]) {
        const leaf = new THREE.Mesh(tulipLeafGeo, brightLeafMat);
        leaf.scale.set(0.45, 1.85, 0.28);
        leaf.position.set(side * 0.045, h * 0.32, 0);
        leaf.rotation.z = -side * 0.42;
        tulip.add(leaf);
      }

      const cupMat = tulipMats[cIdx % tulipMats.length];
      for (let p = 0; p < 3; p++) {
        const pa = (p / 3) * Math.PI * 2;
        const pet = new THREE.Mesh(tulipCupGeo, cupMat);
        pet.scale.set(0.76, 1.32, 0.72);
        pet.position.set(Math.cos(pa) * 0.026, h + 0.055, Math.sin(pa) * 0.026);
        pet.rotation.z = -Math.cos(pa) * 0.16;
        pet.rotation.x = Math.sin(pa) * 0.16;
        tulip.add(pet);
      }
      springInner.add(tulip);
    }

    // Zarte Krokusse & fröhliche Gänseblümchen rund um die Tulpen
    const daisyStemGeo = new THREE.CylinderGeometry(0.011, 0.013, 0.2, 6);
    const daisyPetalGeo = new THREE.SphereGeometry(0.032, 7, 5);
    const daisyCoreGeo = new THREE.SphereGeometry(0.024, 7, 5);
    const lowBlooms = [
      [-0.56, 0.32, 'daisy'], [-0.26, 0.44, 'crocus'], [0.22, 0.42, 'daisy'],
      [0.54, 0.3, 'crocus'], [0.62, -0.05, 'daisy'], [-0.6, -0.28, 'crocus'],
      [0.02, -0.44, 'daisy'], [0.34, -0.42, 'crocus'], [-0.28, -0.4, 'daisy']
    ];
    for (let i = 0; i < lowBlooms.length; i++) {
      const [bx, bz, kind] = lowBlooms[i];
      const bGroup = new THREE.Group();
      bGroup.position.set(bx, 0.06, bz);
      if (kind === 'crocus') {
        const cMat = crocusMats[i % crocusMats.length];
        for (let p = 0; p < 4; p++) {
          const pa = (p / 4) * Math.PI * 2 + 0.3;
          const pet = new THREE.Mesh(tulipCupGeo, cMat);
          pet.scale.set(0.45, 0.95, 0.42);
          pet.position.set(Math.cos(pa) * 0.024, 0.12, Math.sin(pa) * 0.024);
          pet.rotation.z = -Math.cos(pa) * 0.28;
          pet.rotation.x = Math.sin(pa) * 0.28;
          bGroup.add(pet);
        }
        const core = new THREE.Mesh(daisyCoreGeo, daisyCoreMat);
        core.position.y = 0.11;
        bGroup.add(core);
      } else {
        const stem = new THREE.Mesh(daisyStemGeo, stemGreenMat);
        stem.position.y = 0.1;
        bGroup.add(stem);
        const head = new THREE.Group();
        head.position.y = 0.2;
        for (let p = 0; p < 6; p++) {
          const pa = (p / 6) * Math.PI * 2;
          const pet = new THREE.Mesh(daisyPetalGeo, daisyPetalMat);
          pet.scale.set(1.25, 0.36, 0.65);
          pet.position.set(Math.cos(pa) * 0.044, 0, Math.sin(pa) * 0.044);
          pet.rotation.y = -pa;
          head.add(pet);
        }
        const core = new THREE.Mesh(daisyCoreGeo, daisyCoreMat);
        core.scale.set(1, 0.62, 1);
        core.position.y = 0.01;
        head.add(core);
        bGroup.add(head);
      }
      springInner.add(bGroup);
    }

    setShadows(springOasis, true, true);
    this._registerHoverTarget(springOasis, {
      id: 'springBlossoms',
      icon: '🌸',
      title: 'Erste Frühlingsblüten',
      category: 'Frühling',
      desc: 'Duften herrlich nach frischem Frühling!'
    });
    springGroup.add(springOasis);
    this.seasonPropGroups.spring = springGroup;
    gardenGroup.add(springGroup);

    // -----------------------------------------------------------------------
    // 2. SOMMER: Kühler Baumschatten bei (15.75, 0.028, -3.35) unterm Apfelbaum + Sommerblumen
    // -----------------------------------------------------------------------
    const summerGroup = new THREE.Group();
    summerGroup.name = 'SeasonPropsSummer';

    const summerShadeGroup = new THREE.Group();
    summerShadeGroup.name = 'SummerShadeSpot';
    summerShadeGroup.position.set(15.75, 0, -3.35);

    const summerInner = new THREE.Group();
    summerShadeGroup.add(summerInner);
    this._seasonBounceTargets.summer = summerInner;

    const shadeCoreMat = new THREE.MeshBasicMaterial({
      color: '#2a4a24',
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    const shadeCore = new THREE.Mesh(new THREE.CircleGeometry(1.18, 32), shadeCoreMat);
    shadeCore.rotation.x = -Math.PI / 2;
    shadeCore.scale.set(1.16, 0.78, 1);
    shadeCore.position.set(0.32, 0.028, 0.1);
    summerInner.add(shadeCore);

    const shadeFeatherMat = new THREE.MeshBasicMaterial({
      color: '#2a4a24',
      transparent: true,
      opacity: 0.12,
      depthWrite: false
    });
    const shadeFeather = new THREE.Mesh(new THREE.CircleGeometry(1.42, 32), shadeFeatherMat);
    shadeFeather.rotation.x = -Math.PI / 2;
    shadeFeather.scale.set(1.16, 0.8, 1);
    shadeFeather.position.set(0.32, 0.024, 0.1);
    summerInner.add(shadeFeather);

    // Bunte Sommerblumen am sonnigen Rand des Schattenplatzes (Mitte bleibt gemütlich frei zum Liegen)
    const summerPetalMats = [
      new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.58 }),
      new THREE.MeshStandardMaterial({ color: '#ff7d57', roughness: 0.6 }),
      new THREE.MeshStandardMaterial({ color: '#b58eff', roughness: 0.62 }),
      new THREE.MeshStandardMaterial({ color: '#fff3cf', roughness: 0.62 })
    ];
    const summerCoreMat = new THREE.MeshStandardMaterial({ color: '#7a451d', roughness: 0.72 });
    const summerLeafMat = makeFeltMat('#589b44', '#14290d', 0.05, 0.88);
    const summerFlowerOffsets = [
      [-1.08, -0.42, 0.32, 0], [-0.88, -0.78, 0.28, 1], [-0.32, -0.88, 0.31, 2],
      [0.34, -0.86, 0.29, 3], [0.92, -0.76, 0.32, 0], [1.46, -0.45, 0.29, 1],
      [-1.14, 0.14, 0.28, 2], [0.82, 0.86, 0.3, 0]
    ];
    for (let i = 0; i < summerFlowerOffsets.length; i++) {
      const [fx, fz, h, cIdx] = summerFlowerOffsets[i];
      const fGroup = new THREE.Group();
      fGroup.position.set(fx, 0, fz);

      const bush = new THREE.Mesh(puffGeo, summerLeafMat);
      bush.position.y = 0.08;
      bush.scale.set(0.2, 0.11, 0.19);
      fGroup.add(bush);

      const stem = new THREE.Mesh(tulipStemGeo, stemGreenMat);
      stem.scale.y = h / 0.36;
      stem.position.y = h * 0.5 + 0.04;
      fGroup.add(stem);

      const head = new THREE.Group();
      head.position.y = h + 0.05;
      const pMat = summerPetalMats[cIdx % summerPetalMats.length];
      for (let p = 0; p < 7; p++) {
        const pa = (p / 7) * Math.PI * 2;
        const pet = new THREE.Mesh(daisyPetalGeo, pMat);
        pet.scale.set(1.45, 0.38, 0.75);
        pet.position.set(Math.cos(pa) * 0.058, 0, Math.sin(pa) * 0.058);
        pet.rotation.y = -pa;
        head.add(pet);
      }
      const core = new THREE.Mesh(daisyCoreGeo, summerCoreMat);
      core.scale.set(1.4, 0.72, 1.4);
      core.position.y = 0.012;
      head.add(core);
      fGroup.add(head);
      summerInner.add(fGroup);
    }

    setShadows(summerShadeGroup, false, true);
    this._registerHoverTarget(summerShadeGroup, {
      id: 'summerShadeTree',
      icon: '🌳',
      title: 'Kühler Sommerschatten',
      category: 'Sommer',
      desc: 'Beliebter Schattenplatz an warmen Tagen!'
    });
    summerGroup.add(summerShadeGroup);
    summerGroup.visible = false;
    this.seasonPropGroups.summer = summerGroup;
    gardenGroup.add(summerGroup);

    // -----------------------------------------------------------------------
    // 3. HERBST: Großer knuffiger 3D-Blätterhaufen bei (12.55, 0, 0.85)
    // -----------------------------------------------------------------------
    const autumnGroup = new THREE.Group();
    autumnGroup.name = 'SeasonPropsAutumn';

    const autumnPileGroup = new THREE.Group();
    autumnPileGroup.name = 'AutumnLeafPile';
    autumnPileGroup.position.set(12.55, 0, 0.85);

    const autumnBounce = new THREE.Group();
    autumnPileGroup.add(autumnBounce);
    this._seasonBounceTargets.autumn = autumnBounce;

    const leafOrangeMat = makeFeltMat('#e67b2e', '#451d08', 0.1, 0.9);
    const leafGoldMat = makeFeltMat('#edb63b', '#422c08', 0.1, 0.9);
    const leafRustMat = makeFeltMat('#c44d2b', '#3d1208', 0.1, 0.92);
    const leafAmberMat = makeFeltMat('#dc9234', '#3d2208', 0.09, 0.9);
    const leafPalette = [leafOrangeMat, leafGoldMat, leafRustMat, leafAmberMat];

    // Überlappende weiche Filz-Laub-Kissen (knuffige Stop-Motion-Haufen-Silhouette)
    const leafCushions = [
      [0, 0.24, 0, 0.76, 0.36, 0.72, 0],
      [-0.46, 0.17, 0.24, 0.48, 0.25, 0.44, 1],
      [0.48, 0.18, 0.2, 0.46, 0.26, 0.45, 2],
      [0.12, 0.19, -0.45, 0.5, 0.26, 0.44, 3],
      [-0.38, 0.16, -0.34, 0.44, 0.24, 0.42, 2],
      [0.44, 0.16, -0.28, 0.42, 0.23, 0.4, 1],
      [-0.12, 0.15, 0.48, 0.45, 0.22, 0.38, 3],
      [0.06, 0.44, 0.04, 0.46, 0.24, 0.44, 1],
      [-0.22, 0.36, -0.1, 0.34, 0.2, 0.32, 0],
      [0.24, 0.35, 0.12, 0.32, 0.19, 0.32, 2]
    ];
    for (const [cx, cy, cz, sx, sy, sz, mIdx] of leafCushions) {
      const cushion = new THREE.Mesh(puffGeo, leafPalette[mIdx % leafPalette.length]);
      cushion.position.set(cx, cy, cz);
      cushion.scale.set(sx, sy, sz);
      autumnBounce.add(cushion);
    }

    // Verstreute einzelne 3D-Filzblätter auf dem Haufen & rundherum am Boden
    const singleLeafGeo = new THREE.SphereGeometry(0.11, 7, 5);
    const leafSpots = [
      // Auf dem Haufen sitzend
      [0.02, 0.62, 0.08, 0.3, 0.4, 0.2, 0],
      [-0.28, 0.5, 0.18, -0.35, 1.1, 0.25, 1],
      [0.32, 0.48, -0.06, 0.28, 2.2, -0.3, 2],
      [-0.08, 0.52, -0.28, -0.22, 0.8, -0.2, 3],
      [0.46, 0.36, 0.32, 0.42, 1.7, 0.15, 1],
      [-0.52, 0.34, 0.02, -0.38, 2.8, 0.22, 0],
      [0.14, 0.42, 0.42, 0.32, 0.5, -0.25, 2],
      [0.52, 0.32, -0.34, -0.3, 1.9, 0.3, 3],
      // Verspielt rundherum verstreute Einzelblätter
      [-0.98, 0.032, 0.42, 0.06, 0.4, 0.05, 0],
      [-0.86, 0.032, -0.52, -0.05, 1.3, 0.04, 1],
      [0.92, 0.032, 0.58, 0.04, 2.1, -0.06, 2],
      [1.04, 0.032, -0.22, -0.06, 0.9, 0.05, 3],
      [0.24, 0.032, 0.98, 0.05, 1.6, 0.04, 1],
      [-0.36, 0.032, 0.92, -0.04, 2.6, -0.05, 2],
      [-0.18, 0.032, -0.96, 0.05, 0.2, 0.04, 0],
      [0.62, 0.032, -0.88, -0.05, 1.9, -0.04, 1],
      [-1.18, 0.032, -0.06, 0.04, 2.9, 0.05, 3],
      [0.84, 0.032, 0.14, -0.05, 0.7, 0.04, 0]
    ];
    for (const [lx, ly, lz, rx, ry, rz, mIdx] of leafSpots) {
      const leaf = new THREE.Mesh(singleLeafGeo, leafPalette[mIdx % leafPalette.length]);
      leaf.scale.set(1.35, 0.16, 0.82);
      leaf.position.set(lx, ly, lz);
      leaf.rotation.set(rx, ry, rz);
      autumnBounce.add(leaf);
    }

    setShadows(autumnPileGroup, true, true);
    this._registerHoverTarget(autumnPileGroup, {
      id: 'autumnLeafPile',
      icon: '🍂',
      title: 'Raschelnder Blätterhaufen',
      category: 'Herbst',
      desc: 'Hunde, Katzen & Kaninchen springen begeistert hinein!'
    });
    autumnGroup.add(autumnPileGroup);

    // Zusätzliche dekorative Herbstblätter unter dem Apfelbaum (16.95, -2.95) & sanft über den Rasen geweht
    const underTreeLeaves = [
      [15.9, 0.032, -3.45, 0.5, 0], [16.55, 0.032, -3.72, 1.4, 1],
      [17.55, 0.032, -2.35, 2.3, 2], [16.25, 0.032, -2.42, 0.9, 3],
      [17.45, 0.032, -3.55, 2.7, 1], [14.35, 0.032, 0.42, 1.1, 0],
      [14.95, 0.032, 1.75, 2.0, 2], [11.35, 0.032, -0.35, 0.6, 1]
    ];
    for (const [lx, ly, lz, rot, mIdx] of underTreeLeaves) {
      const leaf = new THREE.Mesh(singleLeafGeo, leafPalette[mIdx % leafPalette.length]);
      leaf.scale.set(1.35, 0.15, 0.85);
      leaf.position.set(lx, ly, lz);
      leaf.rotation.y = rot;
      autumnGroup.add(leaf);
    }

    autumnGroup.visible = false;
    this.seasonPropGroups.autumn = autumnGroup;
    gardenGroup.add(autumnGroup);

    // -----------------------------------------------------------------------
    // 4. WINTER: Schneehaufen bei (12.55, 0, 0.85) + stolzer Schneemann bei (14.55, 0, 2.35) + Verwehungen
    // -----------------------------------------------------------------------
    const winterGroup = new THREE.Group();
    winterGroup.name = 'SeasonPropsWinter';

    const snowBrightMat = makeFeltMat('#f6faff', '#c4daf5', 0.18, 0.92);
    const snowShadeMat = makeFeltMat('#e3eef9', '#b0cce8', 0.16, 0.94);

    // Großer, weicher 3D-Schneehaufen bei (12.55, 0, 0.85) – sauber frei im Zentrum des Gartens
    const winterPileAnchor = new THREE.Group();
    winterPileAnchor.name = 'WinterSnowPile';
    winterPileAnchor.position.set(12.55, 0, 0.85);
    const winterBounce = new THREE.Group();
    winterPileAnchor.add(winterBounce);
    this._seasonBounceTargets.winter = winterBounce;

    const snowMounds = [
      [0, 0.21, 0, 0.74, 0.34, 0.68, snowBrightMat],
      [-0.44, 0.15, 0.2, 0.44, 0.23, 0.42, snowShadeMat],
      [0.42, 0.14, 0.22, 0.4, 0.21, 0.4, snowBrightMat],
      [0.08, 0.17, -0.42, 0.46, 0.24, 0.4, snowShadeMat],
      [-0.34, 0.14, -0.3, 0.4, 0.21, 0.36, snowBrightMat],
      [0.04, 0.39, 0.03, 0.42, 0.22, 0.4, snowBrightMat],
      [-0.18, 0.32, 0.14, 0.3, 0.18, 0.28, snowShadeMat]
    ];
    for (const [sx, sy, sz, scx, scy, scz, mat] of snowMounds) {
      const m = new THREE.Mesh(puffGeo, mat);
      m.position.set(sx, sy, sz);
      m.scale.set(scx, scy, scz);
      winterBounce.add(m);
    }
    // Niedliche kleine gestapelte Schneebälle neben dem Haufen
    const miniBallGeo = new THREE.SphereGeometry(0.11, 10, 8);
    for (const [bx, by, bz, sc] of [
      [-0.76, 0.09, 0.36, 1.0],
      [-0.62, 0.08, 0.5, 0.88],
      [-0.69, 0.2, 0.42, 0.82]
    ]) {
      const sb = new THREE.Mesh(miniBallGeo, snowBrightMat);
      sb.position.set(bx, by, bz);
      sb.scale.setScalar(sc);
      winterBounce.add(sb);
    }
    setShadows(winterPileAnchor, true, true);
    this._registerHoverTarget(winterPileAnchor, {
      id: 'winterSnowPile',
      icon: '❄️',
      title: 'Schneehaufen & Tiefschnee',
      category: 'Winter',
      desc: 'Hunde & Kaninchen lieben wilde Schneesprünge!'
    });
    winterGroup.add(winterPileAnchor);

    // Stolzer, liebevoll modellierter 3-Kugel-Stop-Motion-Schneemann komplett frei sichtbar bei (14.55, 0, 2.35)
    const snowman = new THREE.Group();
    snowman.name = 'GardenMiniSnowman';
    snowman.position.set(14.55, 0, 2.35);
    snowman.rotation.y = -0.34;

    // Sanftes Schneekissen am Sockel für festen Stand im Pulverschnee
    const baseDrift = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 10), snowShadeMat);
    baseDrift.scale.set(1.12, 0.16, 1.08);
    baseDrift.position.y = 0.04;
    snowman.add(baseDrift);

    // 3 weich abgestufte, knuffige Filz-Schneekugeln (Sockel, Bauch, Kopf)
    const bottomBall = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), snowBrightMat);
    bottomBall.scale.set(1.06, 0.9, 1.04);
    bottomBall.position.y = 0.3;
    snowman.add(bottomBall);

    const torsoBall = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), snowBrightMat);
    torsoBall.scale.set(1.04, 0.92, 1.02);
    torsoBall.position.y = 0.7;
    snowman.add(torsoBall);

    const headBall = new THREE.Mesh(new THREE.SphereGeometry(0.195, 18, 14), snowBrightMat);
    headBall.scale.set(1.02, 0.97, 1.0);
    headBall.position.y = 1.05;
    snowman.add(headBall);

    // Glänzende Knopfaugen mit feinen Lichtreflexen, 5-Punkt-Lächeln & 3 Bauchknöpfen
    const coalMat = new THREE.MeshStandardMaterial({ color: '#262120', roughness: 0.36 });
    const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const eyeGeo = new THREE.SphereGeometry(0.025, 10, 8);
    const glintGeo = new THREE.SphereGeometry(0.008, 6, 5);
    for (const ex of [-0.068, 0.068]) {
      const eye = new THREE.Mesh(eyeGeo, coalMat);
      eye.position.set(ex, 1.095, 0.172);
      snowman.add(eye);
      const glint = new THREE.Mesh(glintGeo, glintMat);
      glint.position.set(ex + 0.008, 1.104, 0.192);
      snowman.add(glint);
    }
    const smileGeo = new THREE.SphereGeometry(0.012, 7, 5);
    for (const [mx, my, mz] of [
      [-0.062, 1.012, 0.172],
      [-0.032, 0.996, 0.184],
      [0.0, 0.991, 0.188],
      [0.032, 0.996, 0.184],
      [0.062, 1.012, 0.172]
    ]) {
      const dot = new THREE.Mesh(smileGeo, coalMat);
      dot.position.set(mx, my, mz);
      snowman.add(dot);
    }
    const btnGeo = new THREE.SphereGeometry(0.024, 9, 7);
    for (const [by, bz] of [[0.8, 0.242], [0.7, 0.264], [0.6, 0.248]]) {
      const btn = new THREE.Mesh(btnGeo, coalMat);
      btn.position.set(0, by, bz);
      snowman.add(btn);
    }

    // Rosige Filz-Bäckchen
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#f5a3b0', roughness: 0.85 });
    const cheekGeo = new THREE.SphereGeometry(0.029, 8, 6);
    for (const cx of [-0.112, 0.112]) {
      const cheek = new THREE.Mesh(cheekGeo, cheekMat);
      cheek.scale.set(1.12, 0.72, 0.45);
      cheek.position.set(cx, 1.042, 0.156);
      snowman.add(cheek);
    }

    // Leuchtend orange Möhrchen-Nase
    const carrotMat = new THREE.MeshStandardMaterial({ color: '#f07c2b', roughness: 0.58 });
    const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.175, 10), carrotMat);
    carrot.rotation.x = Math.PI / 2 + 0.05;
    carrot.position.set(0, 1.048, 0.255);
    snowman.add(carrot);

    // Gemütlicher roter Strick-Schal mit cremefarbenen Streifen & flatternden Schal-Enden
    const scarfMat = makeFeltMat('#d94448', '#401014', 0.12, 0.88);
    const scarfStripeMat = makeFeltMat('#fff3de', '#3d3326', 0.06, 0.88);
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.044, 10, 20), scarfMat);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 0.89;
    snowman.add(scarfRing);

    const scarfTailA = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.23, 0.032), scarfMat);
    scarfTailA.position.set(0.115, 0.765, 0.185);
    scarfTailA.rotation.set(-0.22, 0.24, 0.22);
    const scarfStripeA = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.028, 0.035), scarfStripeMat);
    scarfStripeA.position.set(0, -0.07, 0);
    scarfTailA.add(scarfStripeA);

    const scarfTailB = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.17, 0.028), scarfMat);
    scarfTailB.position.set(0.168, 0.79, 0.148);
    scarfTailB.rotation.set(-0.18, 0.42, 0.46);
    const scarfStripeB = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.024, 0.031), scarfStripeMat);
    scarfStripeB.position.set(0, -0.048, 0);
    scarfTailB.add(scarfStripeB);
    snowman.add(scarfTailA, scarfTailB);

    // Kecker kleiner Filz-Zylinder mit rotem Hutband & Stechpalmen-Beere
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0.02, 1.215, -0.01);
    hatGroup.rotation.set(-0.06, 0.12, -0.11);
    const hatFeltMat = makeFeltMat('#38343c', '#141218', 0.08, 0.9);
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.032, 18), hatFeltMat);
    hatBrim.position.y = 0.015;
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.145, 0.22, 16), hatFeltMat);
    hatCrown.position.y = 0.135;
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.149, 0.048, 16), scarfMat);
    hatBand.position.y = 0.052;
    const hollyLeafMat = new THREE.MeshStandardMaterial({ color: '#468a4d', roughness: 0.72 });
    const hollyBerryMat = new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.35 });
    for (const s of [-1, 1]) {
      const hLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 5), hollyLeafMat);
      hLeaf.scale.set(1.4, 0.35, 0.75);
      hLeaf.position.set(-0.125 + s * 0.024, 0.062, 0.105);
      hLeaf.rotation.set(0.2, s * 0.45, s * 0.25);
      hatGroup.add(hLeaf);
    }
    const hBerry = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), hollyBerryMat);
    hBerry.position.set(-0.125, 0.068, 0.12);
    hatGroup.add(hatBrim, hatCrown, hatBand, hBerry);
    snowman.add(hatGroup);

    // Freundliche gegabelte Ast-Ärmchen mit kleinen Zweig-Fingerchen
    const twigGeo = new THREE.CylinderGeometry(0.012, 0.017, 0.35, 7);
    const fingerTwigGeo = new THREE.CylinderGeometry(0.008, 0.011, 0.12, 6);
    for (const side of [-1, 1]) {
      const armGroup = new THREE.Group();
      armGroup.position.set(side * 0.25, 0.74, 0.02);
      armGroup.rotation.z = -side * 1.08;
      armGroup.rotation.y = side * 0.24;

      const mainTwig = new THREE.Mesh(twigGeo, this.sharedMaterials.woodDark);
      mainTwig.position.y = 0.16;
      armGroup.add(mainTwig);

      const forkA = new THREE.Mesh(fingerTwigGeo, this.sharedMaterials.woodDark);
      forkA.position.set(side * 0.036, 0.32, 0.01);
      forkA.rotation.z = -side * 0.55;
      armGroup.add(forkA);

      const forkB = new THREE.Mesh(fingerTwigGeo, this.sharedMaterials.woodDark);
      forkB.position.set(-side * 0.03, 0.3, -0.01);
      forkB.rotation.z = side * 0.52;
      armGroup.add(forkB);

      snowman.add(armGroup);
    }

    setShadows(snowman, true, true);
    this._registerHoverTarget(snowman, {
      id: 'winterSnowman',
      icon: '⛄',
      title: 'Garten-Schneemann',
      category: 'Winter',
      desc: 'Stolzer Winterfreund mit Möhrchennase, Strick-Schal & keckem Zylinder!'
    });
    winterGroup.add(snowman);

    // Sanfte Schneeverwehungen entlang des Rück- & Rechts-Gartenzauns
    const fenceDrifts = [
      // Rück-Zaun (z ≈ -4.25)
      [8.1, 0.12, -4.25, 1.35, 0.28, 0.62, snowBrightMat],
      [10.4, 0.14, -4.3, 1.55, 0.32, 0.66, snowShadeMat],
      [13.0, 0.11, -4.28, 1.45, 0.26, 0.58, snowBrightMat],
      [15.8, 0.14, -4.24, 1.65, 0.34, 0.68, snowBrightMat],
      [17.6, 0.13, -4.1, 0.95, 0.3, 0.85, snowShadeMat],
      // Rechter Zaun (x ≈ 17.92)
      [17.92, 0.13, -2.2, 0.64, 0.3, 1.45, snowBrightMat],
      [17.94, 0.14, 0.5, 0.66, 0.32, 1.55, snowShadeMat],
      [17.9, 0.12, 3.1, 0.62, 0.28, 1.35, snowBrightMat]
    ];
    for (const [dx, dy, dz, sx, sy, sz, mat] of fenceDrifts) {
      const drift = new THREE.Mesh(puffGeo, mat);
      drift.position.set(dx, dy, dz);
      drift.scale.set(sx, sy, sz);
      drift.castShadow = true;
      drift.receiveShadow = true;
      winterGroup.add(drift);
    }

    winterGroup.visible = false;
    this.seasonPropGroups.winter = winterGroup;
    gardenGroup.add(winterGroup);
  }

  _buildPond(x, y, z) {
    const pond = new THREE.Group();
    pond.name = 'GardenPond';
    pond.position.set(x, y, z);

    // Glänzende Wasseroberfläche mit sanftem Himmel-Reflex
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#5cc2d6',
      emissive: '#1e5e78',
      emissiveIntensity: 0.24,
      roughness: 0.08,
      metalness: 0.22
    });
    this.pondWaterMat = waterMat;
    const water = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.78, 0.06, 28), waterMat);
    water.scale.set(1.18, 1, 0.86);
    water.position.y = 0.01;
    water.receiveShadow = true;
    pond.add(water);

    // Zarter, leicht glitzernder Wasser-Schimmer auf dem Teich
    const glintTex = createSkyGlowTexture('rgba(255, 254, 244, 0.92)', 'rgba(204, 246, 255, 0.35)');
    const glintCoords = [
      [-0.82, 0.34, 0.24], [-0.18, -0.32, 0.28], [0.42, 0.14, 0.22],
      [0.95, -0.28, 0.25], [-0.45, 0.68, 0.20], [0.16, 0.62, 0.22],
      [0.88, 0.44, 0.18], [-1.05, -0.14, 0.21], [0.35, -0.72, 0.24]
    ];
    const glintGeo = new THREE.PlaneGeometry(1, 1);
    glintGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < glintCoords.length; i++) {
      const [gx, gz, gs] = glintCoords[i];
      const gMat = new THREE.MeshBasicMaterial({
        map: glintTex,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glint = new THREE.Mesh(glintGeo, gMat);
      glint.position.set(gx, 0.047, gz);
      glint.scale.set(gs * 1.4, 1, gs * 0.72);
      pond.add(glint);
      this.pondGlints.push({ mesh: glint, mat: gMat, baseScale: gs, phase: i * 1.35 });
    }

    // Animierte sanfte Wasser-Wellenringe
    for (let i = 0; i < 2; i++) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: '#c9f6ff',
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(i === 0 ? -0.35 : 0.48, 0.048, i === 0 ? 0.15 : -0.22);
      pond.add(ring);
      this.pondRipples.push({ mesh: ring, mat: ringMat, phase: i * Math.PI });
    }

    // Ring aus glatten Flusssteinen
    const stoneCount = 22;
    const pebbleGeo = new THREE.SphereGeometry(0.2, 10, 8);
    for (let i = 0; i < stoneCount; i++) {
      const a = (i / stoneCount) * Math.PI * 2;
      const rVar = 0.96 + (i % 3) * 0.05;
      const sx = Math.cos(a) * 1.98 * rVar;
      const sz = Math.sin(a) * 1.46 * rVar;
      const pebble = new THREE.Mesh(
        pebbleGeo,
        new THREE.MeshStandardMaterial({
          color: i % 3 === 0 ? '#a8a095' : i % 3 === 1 ? '#c4baa8' : '#8f8b82',
          roughness: 0.86
        })
      );
      pebble.scale.set(1.25, 0.58 + (i % 2) * 0.18, 1.05);
      pebble.position.set(sx, 0.07, sz);
      pebble.rotation.y = a;
      pebble.castShadow = true;
      pebble.receiveShadow = true;
      pond.add(pebble);
    }

    // Seerosenblätter & rosa/weiße Blüten
    const lotusGroup = new THREE.Group();
    this.pondLotusGroup = lotusGroup;
    const pads = [
      [-0.75, -0.25, 0.32, 0.4, true],
      [0.65, 0.35, 0.28, 2.2, true],
      [0.12, -0.58, 0.24, 1.3, false],
      [-0.25, 0.48, 0.22, 4.1, false]
    ];
    const lotusPink = new THREE.MeshStandardMaterial({ color: '#ffb5c9', roughness: 0.55 });
    const lotusCenter = new THREE.MeshStandardMaterial({ color: '#ffe169', roughness: 0.5 });

    for (const [px, pz, pr, rot, hasFlower] of pads) {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(pr, pr, 0.025, 16, 1, false, 0.25, Math.PI * 1.85),
        this.sharedMaterials.leafGreen
      );
      pad.position.set(px, 0.05, pz);
      pad.rotation.y = rot;
      lotusGroup.add(pad);

      if (hasFlower) {
        const flower = new THREE.Group();
        flower.position.set(px, 0.08, pz);
        for (let p = 0; p < 6; p++) {
          const pa = (p / 6) * Math.PI * 2;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), lotusPink);
          petal.scale.set(1.3, 0.55, 0.7);
          petal.position.set(Math.cos(pa) * 0.07, 0.02, Math.sin(pa) * 0.07);
          petal.rotation.y = -pa;
          flower.add(petal);
        }
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), lotusCenter);
        core.position.y = 0.035;
        flower.add(core);
        lotusGroup.add(flower);
      }
    }
    pond.add(lotusGroup);

    this._registerHoverTarget(pond, {
      id: 'gardenPond',
      icon: '🪷',
      title: 'Gartenteich',
      category: 'Garten',
      desc: 'Glitzerndes Wasser mit Seerosen & Flusssteinen'
    });
    return pond;
  }

  _buildAppleTree(x, y, z) {
    const tree = new THREE.Group();
    tree.name = 'GardenAppleTree';
    tree.position.set(x, y, z);

    // Schlanker, organischer Baumstamm mit sanft geschwungenen Wurzelansätzen
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.31, 2.55, 14),
      this.sharedMaterials.woodDark
    );
    trunk.position.y = 1.27;
    trunk.rotation.z = -0.04;
    tree.add(trunk);

    const rootGeo = new THREE.CylinderGeometry(0.065, 0.105, 0.46, 8);
    for (const [ra, rt] of [[0.45, 0.92], [2.45, 0.98], [4.55, 0.9]]) {
      const root = new THREE.Mesh(rootGeo, this.sharedMaterials.woodDark);
      root.position.set(Math.cos(ra) * 0.26, 0.11, Math.sin(ra) * 0.26);
      root.rotation.set(Math.sin(ra) * rt, 0, -Math.cos(ra) * rt);
      tree.add(root);
    }

    // Drei luftige Äste (linker Vorderast dient als eleganter Sitzast für Vögel!)
    const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.125, 1.15, 10), this.sharedMaterials.woodDark);
    branch1.position.set(-0.42, 2.25, 0.22);
    branch1.rotation.set(0.24, -0.35, 0.72);
    const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 1.05, 10), this.sharedMaterials.woodDark);
    branch2.position.set(0.38, 2.34, -0.18);
    branch2.rotation.set(-0.18, 0.3, -0.62);
    const branch3 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.105, 0.85, 8), this.sharedMaterials.woodDark);
    branch3.position.set(0.06, 2.58, -0.06);
    branch3.rotation.set(-0.15, 0, -0.16);
    tree.add(branch1, branch2, branch3);

    // Luftige, hoch angesetzte Stop-Motion-Blätterkrone (lässt Teich, Pavillon & Rasen frei!)
    const neutralFelt = createFeltTexture('#f5f5f5', '#e3e3e3', false);
    const leafMatPrimary = new THREE.MeshStandardMaterial({
      color: '#7ec15c',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      emissive: '#182e10',
      emissiveIntensity: 0.05,
      roughness: 0.88
    });
    const leafMatSecondary = new THREE.MeshStandardMaterial({
      color: '#98d46f',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      emissive: '#1c3312',
      emissiveIntensity: 0.05,
      roughness: 0.88
    });
    const leafMatAccent = new THREE.MeshStandardMaterial({
      color: '#6eb352',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      emissive: '#162b0e',
      emissiveIntensity: 0.05,
      roughness: 0.88
    });
    this.treeLeafMats = [leafMatPrimary, leafMatSecondary, leafMatAccent];

    const canopyPuffs = [
      [0.0, 3.32, -0.04, 1.06, 0.8, 0.98, 0],
      [-0.86, 3.02, 0.22, 0.76, 0.62, 0.72, 1],
      [0.78, 3.06, -0.16, 0.78, 0.64, 0.74, 2],
      [0.16, 2.98, 0.72, 0.68, 0.56, 0.64, 1],
      [-0.28, 3.12, -0.74, 0.74, 0.6, 0.68, 0],
      [-0.36, 3.68, 0.08, 0.64, 0.52, 0.6, 1],
      [0.24, 3.74, -0.1, 0.6, 0.48, 0.56, 2]
    ];
    const puffGeo = new THREE.SphereGeometry(1, 16, 14);
    for (const [cx, cy, cz, rx, ry, rz, matIdx] of canopyPuffs) {
      const puff = new THREE.Mesh(puffGeo, this.treeLeafMats[matIdx % this.treeLeafMats.length]);
      puff.position.set(cx, cy, cz);
      puff.scale.set(rx, ry, rz);
      tree.add(puff);
    }

    // Rosa-weiße Frühlings-Apfelblüten-Gruppe harmonisch auf der luftigen Krone verteilt
    const blossomGroup = new THREE.Group();
    blossomGroup.name = 'AppleTreeSpringBlossoms';
    const blPinkMat = new THREE.MeshStandardMaterial({
      color: '#ffc6da',
      emissive: '#4d1f30',
      emissiveIntensity: 0.14,
      roughness: 0.72
    });
    const blWhiteMat = new THREE.MeshStandardMaterial({
      color: '#fff6fa',
      emissive: '#45353c',
      emissiveIntensity: 0.12,
      roughness: 0.72
    });
    const blCoreMat = new THREE.MeshStandardMaterial({ color: '#ffd966', roughness: 0.55 });
    const blPetalGeo = new THREE.SphereGeometry(0.052, 7, 5);
    const blCoreGeo = new THREE.SphereGeometry(0.032, 7, 5);
    const blossomCoords = [
      [-1.08, 3.1, 0.78], [-0.62, 3.44, 0.88], [0.16, 3.24, 1.24],
      [0.72, 3.06, 0.96], [1.14, 2.98, 0.42], [-1.36, 2.96, 0.12],
      [-0.68, 3.84, 0.52], [0.42, 4.02, 0.36], [-0.08, 4.14, 0.12],
      [1.06, 3.46, -0.26], [-0.94, 3.48, -0.46], [0.24, 2.66, 1.18],
      [-0.46, 2.64, 0.86], [0.68, 2.74, 0.74], [-1.18, 3.36, -0.14],
      [0.78, 3.68, 0.22]
    ];
    for (let i = 0; i < blossomCoords.length; i++) {
      const [bx, by, bz] = blossomCoords[i];
      const cluster = new THREE.Group();
      cluster.position.set(bx, by, bz);
      const pMat = i % 2 === 0 ? blPinkMat : blWhiteMat;
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * Math.PI * 2 + i * 0.5;
        const pet = new THREE.Mesh(blPetalGeo, pMat);
        pet.scale.set(1.15, 0.65, 1.05);
        pet.position.set(Math.cos(a) * 0.052, Math.sin(a) * 0.03, Math.sin(a) * 0.042);
        cluster.add(pet);
      }
      const core = new THREE.Mesh(blCoreGeo, blCoreMat);
      cluster.add(core);
      blossomGroup.add(cluster);
    }
    this.appleBlossomGroup = blossomGroup;
    tree.add(blossomGroup);

    // Kleine glänzende rote Äpfelchen mit winzigem Stiel (im Sommer sichtbar!)
    const appleMat = new THREE.MeshStandardMaterial({ color: '#d94545', roughness: 0.32 });
    const appleGeo = new THREE.SphereGeometry(0.105, 10, 8);
    const appleStemGeo = new THREE.CylinderGeometry(0.01, 0.012, 0.075, 5);
    const appleCoords = [
      [-0.92, 2.78, 0.72],
      [0.54, 2.76, 0.92],
      [-0.14, 3.16, 1.16],
      [1.02, 2.86, 0.38],
      [-1.16, 3.12, -0.18],
      [0.36, 3.66, 0.56],
      [-0.56, 3.58, 0.58],
      [0.82, 3.36, -0.32]
    ];
    this.appleMeshes = [];
    for (const [ax, ay, az] of appleCoords) {
      const appleGroup = new THREE.Group();
      appleGroup.position.set(ax, ay, az);
      const fruit = new THREE.Mesh(appleGeo, appleMat);
      fruit.scale.set(1.04, 0.94, 1.04);
      const stem = new THREE.Mesh(appleStemGeo, this.sharedMaterials.woodDark);
      stem.position.set(0, 0.11, 0);
      stem.rotation.z = 0.22;
      appleGroup.add(fruit, stem);
      tree.add(appleGroup);
      this.appleMeshes.push(appleGroup);
    }

    setShadows(tree, true, true);
    this._registerHoverTarget(tree, {
      id: 'gardenAppleTree',
      icon: '🍎',
      title: 'Apfelbaum',
      category: 'Garten',
      desc: 'Schattiger Gartenbaum mit flauschiger Krone & roten Äpfeln'
    });
    return tree;
  }

  _buildDigSpot(x, y, z) {
    const dig = new THREE.Group();
    dig.name = 'GardenDigSpot';
    dig.position.set(x, y, z);

    // Warmes, einladendes Garten-Sand-/Lehm-Beet (#9c734e, weich & sonnig statt pechschwarz!)
    const sandMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#b5895e', '#9c734e', false),
      bumpMap: this.feltBump,
      bumpScale: 0.032,
      color: '#ffffff',
      emissive: '#422c18',
      emissiveIntensity: 0.16,
      roughness: 0.94
    });
    const sandLightMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#c79d72', '#a87d56', false),
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      emissive: '#3d2815',
      emissiveIntensity: 0.14,
      roughness: 0.94
    });

    // Sanfte, exakt definierte Sand-Oberfläche (Rand y = 0.10, Kuppe y = 0.18)
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.08, 1.14, 0.10, 24),
      sandMat
    );
    bed.scale.set(1.14, 1, 0.94);
    bed.position.y = 0.05;
    dig.add(bed);

    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.96, 18, 12),
      sandLightMat
    );
    mound.scale.set(1.12, 0.10, 0.92);
    mound.position.y = 0.085;
    dig.add(mound);

    // Helle freundliche Holz-Einfassung rund um das Sand-Beet mit offenem Einstieg Richtung Rasen
    const logGeo = new THREE.CylinderGeometry(0.082, 0.088, 0.18, 10);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      if (a >= 0.25 && a <= 1.35) continue;
      const log = new THREE.Mesh(
        logGeo,
        i % 2 === 0 ? this.sharedMaterials.woodLight : this.sharedMaterials.woodWarm
      );
      log.position.set(Math.cos(a) * 1.24, 0.09, Math.sin(a) * 1.02);
      dig.add(log);
    }

    // 2 flache helle Holz-/Stein-Trittplatten (y = 0.03) als einladender Eingang
    const stepPlateGeo = new THREE.CylinderGeometry(0.22, 0.25, 0.056, 14);
    const stepAngles = [0.58, 1.02];
    for (let i = 0; i < stepAngles.length; i++) {
      const a = stepAngles[i];
      const plate = new THREE.Mesh(
        stepPlateGeo,
        i === 0 ? this.sharedMaterials.stone : this.sharedMaterials.woodLight
      );
      plate.scale.set(1.18, 1, 0.84);
      plate.position.set(Math.cos(a) * 1.32, 0.03, Math.sin(a) * 1.08);
      plate.rotation.y = -a;
      dig.add(plate);
    }

    // Weiche flache Sand- & Lehmhäufchen (y = 0.145, max 0.17) + helle Kieselchen (y = 0.135)
    const clodGeo = new THREE.SphereGeometry(0.12, 10, 8);
    for (const [cx, cz, sc] of [[-0.54, 0.22, 1.12], [0.56, -0.32, 1.0], [0.22, 0.56, 0.92], [-0.42, -0.48, 0.86]]) {
      const clod = new THREE.Mesh(clodGeo, sandLightMat);
      clod.scale.set(sc * 1.18, sc * 0.18, sc * 1.0);
      clod.position.set(cx, 0.145, cz);
      dig.add(clod);
    }
    const pebbleGeo = new THREE.SphereGeometry(0.048, 8, 6);
    for (const [px, pz] of [[-0.74, -0.22], [0.72, 0.16], [-0.22, 0.66]]) {
      const peb = new THREE.Mesh(pebbleGeo, this.sharedMaterials.stone);
      peb.scale.set(1.3, 0.55, 1.0);
      peb.position.set(px, 0.135, pz);
      dig.add(peb);
    }

    // Niedliches kleines Holzschildchen am hinteren linken Außenrand (komplett außerhalb des Sandbeets)
    const signGroup = new THREE.Group();
    signGroup.position.set(-1.26, 0, -0.82);
    signGroup.rotation.y = 0.45;
    const signStake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.03, 0.52, 8),
      this.sharedMaterials.woodWarm
    );
    signStake.position.y = 0.26;
    const signPlaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.28, 0.045),
      [
        this.sharedMaterials.woodWarm,
        this.sharedMaterials.woodWarm,
        this.sharedMaterials.woodWarm,
        this.sharedMaterials.woodWarm,
        new THREE.MeshStandardMaterial({ map: createDigSignTexture(), roughness: 0.65 }),
        this.sharedMaterials.woodLight
      ]
    );
    signPlaque.position.set(0, 0.48, 0.01);
    signPlaque.rotation.z = -0.05;
    signGroup.add(signStake, signPlaque);
    dig.add(signGroup);

    // Süße Mini-Gartenschaufel sauber am hinteren rechten Rand direkt neben den Pfählen
    const trowel = new THREE.Group();
    trowel.position.set(0.95, 0.12, -0.68);
    trowel.rotation.set(0.18, -0.35, -0.44);
    const trowelHandle = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.026, 0.22, 6, 8),
      this.sharedMaterials.woodLight
    );
    trowelHandle.position.y = 0.22;
    const trowelNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.016, 0.1, 6),
      this.sharedMaterials.sageCabinet
    );
    trowelNeck.position.y = 0.08;
    const trowelBlade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.042, 0.18, 10, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#7fa898', roughness: 0.42, metalness: 0.18, side: THREE.DoubleSide })
    );
    trowelBlade.position.y = -0.02;
    trowel.add(trowelHandle, trowelNeck, trowelBlade);
    dig.add(trowel);

    setShadows(dig, true, true);
    this._registerHoverTarget(dig, {
      id: 'gardenDigSpot',
      icon: '🐾',
      title: 'Buddel-Beet',
      category: 'Garten',
      desc: 'Weiches Sand-Beet mit offenem Einstieg zum Buddeln & Schnüffeln'
    });
    return dig;
  }

  _buildGardenUpgrade() {
    const upg = new THREE.Group();
    upg.name = 'GardenUpgrade';

    // Zauberhafter Holz-Pavillon / Baumhaus-Aussichtspunkt neben Teich & Apfelbaum
    const pav = new THREE.Group();
    pav.position.set(16.4, 0, -0.3);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 2.0), this.sharedMaterials.woodWarm);
    deck.position.y = 0.22;
    pav.add(deck);

    for (const px of [-0.95, 0.95]) {
      for (const pz of [-0.85, 0.85]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.075, 2.35, 8),
          this.sharedMaterials.woodDark
        );
        post.position.set(px, 1.38, pz);
        pav.add(post);
      }
    }

    // Kleines Giebeldach auf dem Pavillon
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 2.3), this.sharedMaterials.roofTile);
    roofL.position.set(-0.56, 2.8, 0);
    roofL.rotation.z = 0.42;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 2.3), this.sharedMaterials.roofTile);
    roofR.position.set(0.56, 2.8, 0);
    roofR.rotation.z = -0.42;
    pav.add(roofL, roofR);

    // Kuschelkissen auf der Pavillon-Plattform
    const pavPillow = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 14, 10),
      this.sharedMaterials.pillowCream
    );
    pavPillow.scale.set(1.2, 0.36, 1.1);
    pavPillow.position.set(0, 0.44, 0);
    pav.add(pavPillow);

    // Kleine Holzleiter Richtung Apfelbaum-Krone
    for (const lx of [-0.22, 0.22]) {
      const sideRail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6),
        this.sharedMaterials.woodLight
      );
      sideRail.position.set(-0.45 + lx, 1.15, 1.12);
      sideRail.rotation.x = 0.32;
      pav.add(sideRail);
    }
    for (let r = 0; r < 5; r++) {
      const rung = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.48, 6),
        this.sharedMaterials.woodLight
      );
      rung.rotation.z = Math.PI / 2;
      rung.position.set(-0.45, 0.48 + r * 0.34, 1.32 - r * 0.11);
      pav.add(rung);
    }
    upg.add(pav);

    // Leuchtende Garten-Lampions an einer Lichterkette zwischen Haus, Pavillon & Apfelbaum
    const lanternColors = ['#ffbe6b', '#ff8ea1', '#ffe885', '#9ce6c8', '#ffc478'];
    const lanternPoints = [
      new THREE.Vector3(6.8, 3.25, 0.3),
      new THREE.Vector3(9.4, 2.72, -0.35),
      new THREE.Vector3(12.3, 2.48, -0.85),
      new THREE.Vector3(15.45, 2.55, -1.05),
      new THREE.Vector3(16.85, 3.05, -2.75)
    ];
    const cordCurve = new THREE.CatmullRomCurve3(lanternPoints);
    const cordMesh = new THREE.Mesh(
      new THREE.TubeGeometry(cordCurve, 32, 0.016, 6, false),
      this.sharedMaterials.woodDark
    );
    upg.add(cordMesh);

    const lanternCount = 7;
    for (let i = 1; i <= lanternCount; i++) {
      const t = i / (lanternCount + 1);
      const pos = cordCurve.getPoint(t);
      const col = lanternColors[i % lanternColors.length];
      const lanternPivot = new THREE.Group();
      lanternPivot.position.copy(pos);

      const lanternMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.75,
        roughness: 0.55
      });
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), lanternMat);
      globe.scale.set(1, 1.12, 1);
      globe.position.y = -0.24;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), this.sharedMaterials.woodDark);
      cap.position.y = -0.05;
      lanternPivot.add(globe, cap);
      upg.add(lanternPivot);
      this.gardenLanterns.push({ pivot: lanternPivot, mat: lanternMat, phase: i * 0.9 });
    }

    setShadows(upg, true, true);
    return upg;
  }

  _buildFloorRaycasters() {
    // Unsichtbare, exakt platzierte Boden-Meshes für Raycasting pro Raum
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false
    });

    const configs = [
      { room: 'living', x: -5.5, y: 0.01, z: 0, w: 9.0, d: 7.2 },
      { room: 'kitchen', x: 2.75, y: 0.01, z: 0, w: 7.5, d: 7.2 },
      { room: 'garden', x: 12.6, y: 0.01, z: 0.2, w: 12.2, d: 10.2 },
      { room: 'loft', x: -1.75, y: 4.36, z: -0.1, w: 16.5, d: 6.6 },
      { room: 'bedroom', x: -5.1, y: 8.36, z: -0.05, w: 9.2, d: 6.4, upper: true },
      { room: 'atelier', x: 3.1, y: 8.36, z: -0.05, w: 6.8, d: 6.4, upper: true }
    ];

    for (const cfg of configs) {
      const geo = new THREE.PlaneGeometry(cfg.w, cfg.d);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, hitMat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.userData = { floorRoom: cfg.room };
      mesh.name = `FloorRaycast_${cfg.room}`;
      if (cfg.upper) mesh.visible = false;
      this.root.add(mesh);
      if (cfg.room === 'bedroom') this.bedroomFloorRaycaster = mesh;
      else if (cfg.room === 'atelier') this.atelierFloorRaycaster = mesh;
      else this.floorMeshes.push(mesh);
    }
  }

  _buildWallRaycasters() {
    // Unsichtbare Wand-Raycasting-Meshes für gestochen scharfes Wand-Laserpointer-Spiel!
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false
    });

    const wallConfigs = [
      // Rückwand Wohnzimmer (x: -10..-1, y: 0..4.2, z: -3.48) -> Normale +Z
      { room: 'living', name: 'WallRaycast_living_back', w: 9.0, h: 4.2, x: -5.5, y: 2.1, z: -3.48, rotY: 0 },
      // Linke Wand Wohnzimmer (x: -9.85, y: 0..4.2, z: -3.5..3.5) -> Normale +X
      { room: 'living', name: 'WallRaycast_living_left', w: 7.0, h: 4.2, x: -9.85, y: 2.1, z: 0.0, rotY: Math.PI / 2 },
      // Rückwand Küche (x: -1..6.5, y: 0..4.2, z: -3.48) -> Normale +Z
      { room: 'kitchen', name: 'WallRaycast_kitchen_back', w: 7.5, h: 4.2, x: 2.75, y: 2.1, z: -3.48, rotY: 0 },
      // Rückwand Dachboden (x: -10..6.5, y: 4.35..7.5, z: -3.35) -> Normale +Z
      { room: 'loft', name: 'WallRaycast_loft_back', w: 16.5, h: 3.15, x: -1.75, y: 5.925, z: -3.35, rotY: 0 },
      // Rückwand 2. OG Schlafzimmer (x: -10..0, y: 8.35..11.5, z: -3.38) -> Normale +Z
      { room: 'bedroom', name: 'WallRaycast_bedroom_back', w: 9.8, h: 3.15, x: -5.0, y: 9.92, z: -3.38, rotY: 0, upper: true },
      // Rückwand 2. OG Atelier (x: 0..6.5, y: 8.35..11.5, z: -3.38) -> Normale +Z
      { room: 'atelier', name: 'WallRaycast_atelier_back', w: 6.6, h: 3.15, x: 3.2, y: 9.92, z: -3.38, rotY: 0, upper: true }
    ];

    for (const cfg of wallConfigs) {
      const geo = new THREE.PlaneGeometry(cfg.w, cfg.h);
      const mesh = new THREE.Mesh(geo, hitMat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      if (cfg.rotY) mesh.rotation.y = cfg.rotY;
      mesh.userData = { wallRoom: cfg.room };
      mesh.name = cfg.name;
      if (cfg.upper) mesh.visible = false;
      this.root.add(mesh);
      if (cfg.room === 'bedroom') this.bedroomWallRaycaster = mesh;
      else if (cfg.room === 'atelier') this.atelierWallRaycaster = mesh;
      else this.wallMeshes.push(mesh);
    }
  }

  // --- Dynamische Möbel-Erzeugung ---

  _createFurnitureModel(itemId) {
    const group = new THREE.Group();
    const animData = {};
    const m = this.sharedMaterials;
    const bump = this.feltBump;

    switch (itemId) {
      case 'cardboardBox': {
        // Geräumiger, aufklappbarer Wellpapp-Karton mit rundem Guckloch & Pfotenabdruck!
        const w = 1.08;
        const h = 0.66;
        const d = 0.92;
        const t = 0.035;

        // Boden & dunkler Innenraum
        const bottom = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), m.cardboardPlain);
        bottom.position.y = t / 2;
        const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), m.cardboardPlain);
        back.position.set(0, h / 2, -d / 2 + t / 2);
        const front = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), m.cardboardPaw);
        front.position.set(0, h / 2, d / 2 - t / 2);
        const right = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), m.cardboardPaw);
        right.position.set(w / 2 - t / 2, h / 2, 0);

        // Linke Wand mit echtem rundem Guckloch (ExtrudeGeometry!)
        const sideShape = new THREE.Shape();
        sideShape.moveTo(-d / 2, 0);
        sideShape.lineTo(d / 2, 0);
        sideShape.lineTo(d / 2, h);
        sideShape.lineTo(-d / 2, h);
        sideShape.closePath();
        const peephole = new THREE.Path();
        peephole.absarc(0, h * 0.44, 0.21, 0, Math.PI * 2, true);
        sideShape.holes.push(peephole);
        const leftGeo = new THREE.ExtrudeGeometry(sideShape, { depth: t, bevelEnabled: false });
        leftGeo.rotateY(Math.PI / 2);
        const left = new THREE.Mesh(leftGeo, m.cardboardPlain);
        left.position.set(-w / 2, 0, 0);

        // Dunkle Schatten-Innenseite für Tiefe
        const darkFloor = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 0.08, d - 0.08),
          new THREE.MeshStandardMaterial({ color: '#4d321c', roughness: 0.95 })
        );
        darkFloor.rotation.x = -Math.PI / 2;
        darkFloor.position.y = t + 0.005;

        // Steil nach oben geklappte Deckel-Laschen (sauber am Rand gescharniert, clippen nie in vorbeigehende Tiere!)
        const flapDepthFB = 0.25;
        const flapF = new THREE.Group();
        flapF.position.set(0, h, d / 2 - t * 0.5);
        flapF.rotation.x = 1.24;
        const flapFMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, flapDepthFB), m.cardboardPlain);
        flapFMesh.position.z = flapDepthFB * 0.5;
        flapF.add(flapFMesh);

        const flapB = new THREE.Group();
        flapB.position.set(0, h, -d / 2 + t * 0.5);
        flapB.rotation.x = -1.28;
        const flapBMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, flapDepthFB), m.cardboardPlain);
        flapBMesh.position.z = -flapDepthFB * 0.5;
        flapB.add(flapBMesh);

        const flapWidthLR = 0.22;
        const flapL = new THREE.Group();
        flapL.position.set(-w / 2 + t * 0.5, h, 0);
        flapL.rotation.z = -1.2;
        const flapLMesh = new THREE.Mesh(new THREE.BoxGeometry(flapWidthLR, 0.025, d), m.cardboardPlain);
        flapLMesh.position.x = -flapWidthLR * 0.5;
        flapL.add(flapLMesh);

        const flapR = new THREE.Group();
        flapR.position.set(w / 2 - t * 0.5, h, 0);
        flapR.rotation.z = 1.22;
        const flapRMesh = new THREE.Mesh(new THREE.BoxGeometry(flapWidthLR, 0.025, d), m.cardboardPlain);
        flapRMesh.position.x = flapWidthLR * 0.5;
        flapR.add(flapRMesh);

        group.add(bottom, back, front, right, left, darkFloor, flapF, flapB, flapL, flapR);
        break;
      }

      case 'plushBed': {
        // Runder geflochtener Korb mit dickem bauschigem Filzkissen
        const basketMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#c89c67', '#9c7141', true),
          bumpMap: bump,
          bumpScale: 0.045,
          roughness: 0.92
        });
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.12, 12, 26), basketMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.14;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.14, 24), basketMat);
        base.position.y = 0.07;

        const pillowMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#f5e5cf', '#e8ccb2', false),
          bumpMap: bump,
          bumpScale: 0.04,
          roughness: 0.95
        });
        const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 12), pillowMat);
        pillow.scale.set(1.0, 0.27, 1.0);
        pillow.position.y = 0.14;

        group.add(base, rim, pillow);
        break;
      }

      case 'scratchTower': {
        // Mehrstufiger Sisal-Kratzbaum mit flachen gepolsterten Liege-Pads (y ≈ 0.96 & y ≈ 1.72) & baumelndem Plüschball
        const plushMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#ebd8be', '#d6bea0', false),
          bumpMap: bump,
          bumpScale: 0.038,
          roughness: 0.95
        });
        const padMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#f8eee0', '#e8d7be', true),
          bumpMap: bump,
          bumpScale: 0.042,
          roughness: 0.96
        });
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.12, 22), plushMat);
        base.position.y = 0.06;

        const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.84, 14), m.sisal);
        post1.position.set(-0.2, 0.49, 0);
        const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 1.54, 14), m.sisal);
        post2.position.set(0.22, 0.86, -0.05);

        // Mittlere Liegefläche (flache gepolsterte Liege-Auflage, Oberkante exakt y ≈ 0.96!)
        const midPlat = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.075, 22), plushMat);
        midPlat.position.set(-0.2, 0.90, 0);
        const midPad = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.395, 0.042, 22), padMat);
        midPad.position.set(-0.2, 0.942, 0);
        const midPadPiping = new THREE.Mesh(new THREE.TorusGeometry(0.382, 0.022, 8, 24), padMat);
        midPadPiping.rotation.x = Math.PI / 2;
        midPadPiping.position.set(-0.2, 0.945, 0);
        const midBtn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), m.woodLight);
        midBtn.scale.set(1, 0.45, 1);
        midBtn.position.set(-0.2, 0.964, 0);

        // Obere Aussichtsplattform (flaches gemütliches Liege-Pad + weicher Kuschelrand, Oberkante exakt y ≈ 1.72!)
        const topPlat = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.08, 24), plushMat);
        topPlat.position.set(0.22, 1.655, -0.05);
        const topPad = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.445, 0.046, 24), padMat);
        topPad.position.set(0.22, 1.70, -0.05);
        const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.445, 0.054, 10, 26), plushMat);
        topRim.rotation.x = Math.PI / 2;
        topRim.position.set(0.22, 1.735, -0.05);
        const topBtn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), m.woodLight);
        topBtn.scale.set(1, 0.45, 1);
        topBtn.position.set(0.22, 1.724, -0.05);

        // Baumelnder Plüschball
        const danglePivot = new THREE.Group();
        danglePivot.position.set(0.22, 1.62, 0.36);
        const string = new THREE.Mesh(
          new THREE.CylinderGeometry(0.009, 0.009, 0.34, 6),
          m.woodLight
        );
        string.position.y = -0.17;
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 12, 10),
          new THREE.MeshStandardMaterial({
            map: createFeltTexture('#d95757', '#b33d3d', false),
            bumpMap: bump,
            bumpScale: 0.03,
            roughness: 0.9
          })
        );
        ball.position.y = -0.36;
        danglePivot.add(string, ball);
        animData.swayPivot = danglePivot;
        animData.climbSurfaces = [midPlat, midPad, topPlat, topPad, topRim];
        animData.midDropMeshes = [base, post1, midPlat, midPad, midPadPiping, midBtn];
        animData.topDropMeshes = [post2, topPlat, topPad, topRim, topBtn];

        group.add(
          base,
          post1,
          post2,
          midPlat,
          midPad,
          midPadPiping,
          midBtn,
          topPlat,
          topPad,
          topRim,
          topBtn,
          danglePivot
        );
        break;
      }

      case 'tunnel': {
        // Gestreifte Stoff-Spielröhre mit abgerundeten Öffnungen
        const tunnelMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#79a89d', '#f0dec2', true),
          bumpMap: bump,
          bumpScale: 0.035,
          roughness: 0.92,
          side: THREE.DoubleSide
        });
        const tube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, 1.38, 24, 1, true),
          tunnelMat
        );
        tube.rotation.z = Math.PI / 2;
        tube.position.y = 0.45;

        const ringMat = new THREE.MeshStandardMaterial({
          color: '#e6a563',
          roughness: 0.86
        });
        for (const rx of [-0.69, 0.69]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.048, 10, 24), ringMat);
          ring.rotation.y = Math.PI / 2;
          ring.position.set(rx, 0.45, 0);
          group.add(ring);
        }
        group.add(tube);
        break;
      }

      case 'hamsterWheel': {
        // Süßes Holz-Laufrad auf Ständer (dreht sich wenn besetzt!)
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.42), m.woodWarm);
        base.position.y = 0.03;
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.46, 0.09), m.woodDark);
        stand.position.set(0, 0.26, -0.14);
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 10), m.woodDark);
        axle.rotation.x = Math.PI / 2;
        axle.position.set(0, 0.44, -0.05);

        const rotor = new THREE.Group();
        rotor.position.set(0, 0.44, 0.03);
        const drum = new THREE.Mesh(
          new THREE.CylinderGeometry(0.34, 0.34, 0.24, 22, 1, true),
          new THREE.MeshStandardMaterial({ color: '#deb887', roughness: 0.72, side: THREE.DoubleSide })
        );
        drum.rotation.x = Math.PI / 2;
        const backDisk = new THREE.Mesh(new THREE.CircleGeometry(0.34, 22), m.woodLight);
        backDisk.position.z = -0.12;
        const frontRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 8, 24), m.woodWarm);
        frontRim.position.z = 0.12;
        rotor.add(drum, backDisk, frontRim);

        // Kleine Holzsprossen innen
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const rung = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.22), m.woodWarm);
          rung.position.set(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0);
          rung.rotation.z = a;
          rotor.add(rung);
        }

        animData.wheelRotor = rotor;
        group.add(base, stand, axle, rotor);
        break;
      }

      case 'birdPerch': {
        // Natur-Holzast auf Ständer mit kleinem goldenem Glöckchen
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.09, 18), m.woodWarm);
        base.position.y = 0.045;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.12, 10), m.woodDark);
        stem.position.y = 0.6;
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.86, 10), m.woodDark);
        branch.rotation.z = Math.PI / 2 - 0.1;
        branch.position.set(0.05, 1.12, 0);
        const sideTwig = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.42, 8), m.woodDark);
        sideTwig.rotation.z = 0.72;
        sideTwig.position.set(-0.22, 0.88, 0.04);

        // Kleines goldenes Glöckchen
        const bellPivot = new THREE.Group();
        bellPivot.position.set(0.34, 1.14, 0);
        const bellCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), m.woodLight);
        bellCord.position.y = -0.09;
        const bellBody = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.11, 12), m.brass);
        bellBody.position.y = -0.22;
        const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), m.brass);
        clapper.position.y = -0.28;
        bellPivot.add(bellCord, bellBody, clapper);
        animData.swayPivot = bellPivot;

        // Zwei kleine Blätter am Ast
        const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), m.leafLight);
        leaf1.scale.set(1.4, 0.4, 0.75);
        leaf1.position.set(-0.36, 1.03, 0.05);
        group.add(base, stem, branch, sideTwig, bellPivot, leaf1);
        break;
      }

      case 'pottedPlant': {
        // Terrakotta-Topf mit buschiger grüner Katzenminze & winzigen lila Blüten
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.19, 0.36, 16), m.terracotta);
        pot.position.y = 0.18;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.07, 16), m.terracotta);
        rim.position.y = 0.36;
        const dirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 14), m.soil);
        dirt.position.y = 0.35;
        group.add(pot, rim, dirt);

        // Buschige Blätter
        const leafGeo = new THREE.SphereGeometry(0.14, 10, 8);
        const foliageOffsets = [
          [0, 0.56, 0, 1.1],
          [-0.17, 0.5, 0.1, 0.95],
          [0.18, 0.52, -0.08, 0.95],
          [0.05, 0.5, 0.18, 0.9],
          [-0.08, 0.54, -0.16, 0.92]
        ];
        for (let i = 0; i < foliageOffsets.length; i++) {
          const [fx, fy, fz, fs] = foliageOffsets[i];
          const puff = new THREE.Mesh(leafGeo, i % 2 === 0 ? m.leafGreen : m.leafLight);
          puff.position.set(fx, fy, fz);
          puff.scale.set(fs, fs * 0.95, fs);
          group.add(puff);
        }

        // Winzige lila Katzenminze-Blüten
        const bloomMat = new THREE.MeshStandardMaterial({ color: '#b58be8', roughness: 0.6 });
        const bloomGeo = new THREE.SphereGeometry(0.042, 8, 6);
        const blooms = [
          [0.0, 0.76, 0.02],
          [-0.19, 0.68, 0.12],
          [0.2, 0.7, -0.06],
          [0.08, 0.69, 0.19],
          [-0.1, 0.71, -0.15]
        ];
        for (const [bx, by, bz] of blooms) {
          const bl = new THREE.Mesh(bloomGeo, bloomMat);
          bl.position.set(bx, by, bz);
          group.add(bl);
        }
        break;
      }

      case 'gardenSwing': {
        // Gemütliche Holz-Sonnenliege mit pastellfarbenem Kissen & kleinem Sonnenschirmchen
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.1, 0.76), m.woodWarm);
        frame.position.y = 0.24;
        for (const lx of [-0.58, 0.58]) {
          for (const lz of [-0.3, 0.3]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8), m.woodDark);
            leg.position.set(lx, 0.12, lz);
            group.add(leg);
          }
        }
        // Schräge Rückenlehne
        const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.72), m.woodWarm);
        backRest.position.set(-0.56, 0.44, 0);
        backRest.rotation.z = 0.55;

        // Pastellfarbenes gestreiftes Kissen
        const matTex = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#f5d7b8', '#f2a79e', true),
          bumpMap: bump,
          bumpScale: 0.03,
          roughness: 0.92
        });
        const padSeat = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.12, 0.68), matTex);
        padSeat.position.set(0.14, 0.34, 0);
        const padBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.66), matTex);
        padBack.position.set(-0.52, 0.5, 0);
        padBack.rotation.z = 0.55;

        // Süßes kleines Sonnenschirmchen an der Ecke
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.38, 8), m.woodLight);
        pole.position.set(-0.62, 0.86, -0.34);
        pole.rotation.z = -0.12;
        const canopy = new THREE.Mesh(
          new THREE.ConeGeometry(0.68, 0.28, 10),
          new THREE.MeshStandardMaterial({
            map: createFeltTexture('#fce397', '#f4a98c', true),
            roughness: 0.88,
            side: THREE.DoubleSide
          })
        );
        canopy.position.set(-0.54, 1.54, -0.34);
        canopy.rotation.z = -0.12;

        group.add(frame, backRest, padSeat, padBack, pole, canopy);
        break;
      }

      case 'royalPillow': {
        // Edles dunkelblaues/violettes Samtkissen mit 4 goldenen Eck-Quasten!
        const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 14), m.velvetRoyal);
        cushion.scale.set(1.12, 0.28, 1.02);
        cushion.position.y = 0.17;
        group.add(cushion);

        // Goldener Mittelknopf & gestickte Sternchen-Akzente
        const button = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), m.brass);
        button.scale.set(1, 0.5, 1);
        button.position.y = 0.365;
        group.add(button);

        const starGeo = new THREE.OctahedronGeometry(0.036, 0);
        for (const [sx, sz] of [[-0.28, -0.22], [0.28, -0.2], [-0.24, 0.25], [0.26, 0.22]]) {
          const star = new THREE.Mesh(starGeo, m.brass);
          star.scale.set(1, 0.35, 1);
          star.position.set(sx, 0.345, sz);
          group.add(star);
        }

        // 4 glänzende goldene Eck-Quasten
        const corners = [
          [-0.64, -0.58],
          [0.64, -0.58],
          [-0.64, 0.58],
          [0.64, 0.58]
        ];
        for (const [cx, cz] of corners) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), m.brass);
          bead.position.set(cx, 0.17, cz);
          const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.15, 8), m.brass);
          tassel.position.set(cx * 1.07, 0.08, cz * 1.07);
          group.add(bead, tassel);
        }
        break;
      }

      case 'plushCouch': {
        const couch = this._buildPlushCouch(0, 0, 0);
        if (Array.isArray(couch.userData?._climbSurfaces)) {
          animData.climbSurfaces = couch.userData._climbSurfaces;
        }
        group.add(couch);
        break;
      }

      case 'bookshelf': {
        const shelf = this._buildBookshelf(0, 0, 0);
        if (Array.isArray(shelf.userData?._climbSurfaces)) {
          animData.climbSurfaces = shelf.userData._climbSurfaces;
        }
        group.add(shelf);
        break;
      }

      case 'floorLamp': {
        const lamp = this._buildFloorLamp(0, 0, 0);
        if (lamp.userData?._shadeMat) {
          animData.floorLampShadeMat = lamp.userData._shadeMat;
        }
        group.add(lamp);
        break;
      }

      case 'livingRug': {
        const rug = this._buildLivingRug(0, 0, 0);
        group.add(rug);
        break;
      }

      case 'herbTable': {
        const herbTable = this._buildKitchenHerbTable(0, 0, 0);
        group.add(herbTable);
        break;
      }

      case 'loftCushions': {
        const cushionFort = this._buildLoftCushionFort(0, 0, 0);
        group.add(cushionFort);
        break;
      }

      case 'loftTent': {
        const tent = this._buildLoftTent(0, 0, 0);
        group.add(tent);
        break;
      }

      case 'loftMobile': {
        const mobile = this._buildLoftMobile(0, 0, 0);
        if (mobile.userData?._pendulum) {
          animData.loftMobilePendulum = mobile.userData._pendulum;
        }
        group.add(mobile);
        break;
      }

      default: {
        // Fallback für unbekannte Item-IDs
        const fallback = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.7), m.pillowCream);
        fallback.position.y = 0.25;
        group.add(fallback);
        break;
      }
    }

    setShadows(group, itemId !== 'livingRug', true);
    return { group, animData };
  }

  _setupPlacementPreview() {
    this.previewGroup = new THREE.Group();
    this.previewGroup.name = 'PlacementPreview';
    this.previewGroup.visible = false;
    this.root.add(this.previewGroup);

    this.previewCurrentItemId = null;
    this.previewMat = new THREE.MeshStandardMaterial({
      color: '#4de088',
      emissive: '#22a65a',
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.52,
      roughness: 0.4,
      depthWrite: false
    });
    this.previewRingMat = new THREE.MeshBasicMaterial({
      color: '#4de088',
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.previewModelHolder = new THREE.Group();
    this.previewRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.68, 32), this.previewRingMat);
    this.previewRing.rotation.x = -Math.PI / 2;
    this.previewRing.position.y = 0.04;
    this.previewGroup.add(this.previewModelHolder, this.previewRing);
  }

  _setupPetDropZone() {
    this.petDropZoneGroup = new THREE.Group();
    this.petDropZoneGroup.name = 'PetDropZone';
    this.petDropZoneGroup.visible = false;
    this.petDropZoneGroup.renderOrder = 15;

    // 1. Leuchtender runder Zielring (Torus + flacher Boden-Ring, Radius 0.42)
    this.petDropRingMat = new THREE.MeshBasicMaterial({
      color: '#5cd68d',
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const torusRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 12, 36), this.petDropRingMat);
    torusRing.rotation.x = Math.PI / 2;
    torusRing.position.y = 0.018;

    this.petDropFlatRingMat = new THREE.MeshBasicMaterial({
      color: '#ffe082',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const flatRing = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.44, 36), this.petDropFlatRingMat);
    flatRing.rotation.x = -Math.PI / 2;
    flatRing.position.y = 0.01;

    // 2. Innerer pulsierender Zielpunkt
    this.petDropDotMat = new THREE.MeshBasicMaterial({
      color: '#ffe082',
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.petDropDotMesh = new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), this.petDropDotMat);
    this.petDropDotMesh.rotation.x = -Math.PI / 2;
    this.petDropDotMesh.position.y = 0.016;

    // 3. Zarter halbtransparenter vertikaler Zielstrahl/Lichtkegel (Höhe 0.95, depthWrite: false)
    this.petDropBeamTex = createDropBeamTexture();
    this.petDropBeamMat = new THREE.MeshBasicMaterial({
      color: '#5cd68d',
      map: this.petDropBeamTex,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.petDropBeamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.42, 0.95, 24, 1, true),
      this.petDropBeamMat
    );
    this.petDropBeamMesh.position.y = 0.475;

    this.petDropZoneGroup.add(torusRing, flatRing, this.petDropDotMesh, this.petDropBeamMesh);
    this.root.add(this.petDropZoneGroup);
  }

  /**
   * Zeigt oder versteckt die leuchtende 3D-Absetz-Zielzone für hochgehobene Tiere.
   * @param {{ x: number, y: number, z: number, valid?: boolean } | null} zone
   */
  setPetDropZone(zone) {
    if (!this.petDropZoneGroup) return;
    if (!zone) {
      this.petDropZoneGroup.visible = false;
      return;
    }
    const valid = zone.valid !== false;
    this._petDropValid = valid;

    const ringHex = valid ? '#5cd68d' : '#e86f68';
    const accentHex = valid ? '#ffe082' : '#f29a94';
    const beamHex = valid ? '#7ce6a6' : '#e86f68';

    this.petDropRingMat?.color.set(ringHex);
    this.petDropFlatRingMat?.color.set(accentHex);
    this.petDropDotMat?.color.set(accentHex);
    this.petDropBeamMat?.color.set(beamHex);

    const x = Number.isFinite(zone.x) ? zone.x : 0;
    const y = Number.isFinite(zone.y) ? zone.y : 0;
    const z = Number.isFinite(zone.z) ? zone.z : 0;
    this.petDropZoneGroup.position.set(x, y + 0.025, z);
    this.petDropZoneGroup.visible = true;
  }

  /**
   * Schaltet die Obergeschoss-Lichter (`loft`, `bedroom`, `atelier`) weich um.
   */
  setRoomLights(lights = {}) {
    if (!lights || typeof lights !== 'object') return;
    for (const key of ['loft', 'bedroom', 'atelier']) {
      if (typeof lights[key] === 'boolean') {
        this.roomLights[key] = lights[key];
      }
    }
  }

  /**
   * Löst ein kurzes realistisches Doppel-Aufblitzen (ca. 0.22–0.24s) am Gewitterhimmel & auf der Szene aus.
   */
  triggerLightningFlash(intensity = 0.9) {
    const clamped = Math.max(0.2, Math.min(1.5, Number.isFinite(Number(intensity)) ? Number(intensity) : 0.9));
    this._lightningIntensity = clamped;
    this._lightningDuration = 0.24;
    this._lightningTimer = this._lightningDuration;
  }

  // --- Öffentliche API ---

  setTvOn(isOn) {
    this.tvOn = !!isOn;
    if (this.tvContentGroup) {
      this.tvContentGroup.visible = this.tvOn;
    }
    if (this.tvScreenMat) {
      this.tvScreenMat.color.set(this.tvOn ? '#1e88b8' : '#1b242c');
      this.tvScreenMat.emissive.set(this.tvOn ? '#22a6de' : '#000000');
      this.tvScreenMat.emissiveIntensity = this.tvOn ? 0.72 : 0;
    }
    if (this.tvLedMat) {
      this.tvLedMat.color.set(this.tvOn ? '#6df593' : '#c95353');
    }
    if (this.tvGlowLight) {
      this.tvGlowLight.intensity = this.tvOn ? 0.48 : 0;
    }
  }

  updateBowls(foodLevel = 1, waterLevel = 1) {
    this.foodLevel = Math.max(0, Math.min(1, Number(foodLevel) || 0));
    this.waterLevel = Math.max(0, Math.min(1, Number(waterLevel) || 0));

    if (this.foodFillGroup) {
      if (this.foodLevel <= 0.02) {
        this.foodFillGroup.visible = false;
      } else {
        this.foodFillGroup.visible = true;
        const s = 0.55 + this.foodLevel * 0.45;
        this.foodFillGroup.scale.set(s, 0.35 + this.foodLevel * 0.75, s);
        this.foodFillGroup.position.y = 0.13 + this.foodLevel * 0.032;
      }
    }

    if (this.waterFillMesh) {
      if (this.waterLevel <= 0.02) {
        this.waterFillMesh.visible = false;
      } else {
        this.waterFillMesh.visible = true;
        this.waterFillMesh.position.y = 0.125 + this.waterLevel * 0.034;
        const r = 0.72 + this.waterLevel * 0.28;
        this.waterFillMesh.scale.set(r, 1, r);
      }
    }

    if (this._autoFeederFoodFill) {
      if (this.foodLevel <= 0.02) {
        this._autoFeederFoodFill.visible = false;
      } else {
        this._autoFeederFoodFill.visible = true;
        const s = 0.56 + this.foodLevel * 0.44;
        this._autoFeederFoodFill.scale.set(s, 0.36 + this.foodLevel * 0.72, s);
        this._autoFeederFoodFill.position.y = 0.108 + this.foodLevel * 0.032;
      }
    }

    if (this._autoFeederWaterFill) {
      if (this.waterLevel <= 0.02) {
        this._autoFeederWaterFill.visible = false;
      } else {
        this._autoFeederWaterFill.visible = true;
        this._autoFeederWaterFill.position.y = 0.112 + this.waterLevel * 0.034;
        const r = 0.74 + this.waterLevel * 0.26;
        this._autoFeederWaterFill.scale.set(r, 1, r);
      }
    }
  }

  updateLitter(dirtLevel = 0) {
    this.litterDirt = Math.max(0, Math.min(1, Number(dirtLevel) || 0));

    if (this.litterClumps && this.litterClumps.length) {
      for (const c of this.litterClumps) {
        if (this.litterDirt < c.threshold) {
          c.mesh.visible = false;
        } else {
          c.mesh.visible = true;
          const growth = Math.min(1, (this.litterDirt - c.threshold) / 0.18);
          const s = 0.55 + growth * 0.45;
          c.mesh.scale.set(c.baseScale[0] * s, c.baseScale[1] * s, c.baseScale[2] * s);
        }
      }
    }

    if (this.litterBedMat) {
      this._tmpColor.copy(this._litterCleanColor).lerp(this._litterDirtyColor, this.litterDirt * 0.65);
      this.litterBedMat.color.copy(this._tmpColor);
    }
  }

  _isRoomUnlocked(room) {
    if (room === 'kitchen') return !!this.kitchenUnlocked;
    if (room === 'garden') return !!this.gardenUnlocked;
    if (room === 'loft') return !!this.loftUnlocked;
    if (room === 'bedroom') return !!this.bedroomUnlocked;
    if (room === 'atelier') return !!this.atelierUnlocked;
    return true;
  }

  _syncFurnitureRoomVisibility() {
    for (const entry of this.furnitureMap.values()) {
      if (entry && entry.group) {
        entry.group.visible = this._isRoomUnlocked(entry.room);
      }
    }
  }

  _syncKitchenInteractors() {
    const unlocked = !!this.kitchenUnlocked;
    if (this.kitchenLockedGroup) this.kitchenLockedGroup.visible = !unlocked;
    if (this.bowlsGroup) {
      this.bowlsGroup.visible = unlocked && !this._machineNodes.has('autoFeeder');
    }
    if (this.litterGroup) {
      this.litterGroup.visible = unlocked && !this._machineNodes.has('selfCleanLitter');
    }
  }

  _syncGardenLockVisuals() {
    const unlocked = !!this.gardenUnlocked;
    if (this.gardenLockedGroup) this.gardenLockedGroup.visible = !unlocked;
    if (this.gardenOpenDoorsGroup) this.gardenOpenDoorsGroup.visible = unlocked;
  }

  /**
   * Zentrale Raum-Freischaltung für alle Räume des Puppenhauses (Küche, Garten, Dachboden, Schlafzimmer, Atelier).
   * Behält `setLoftUnlocked` & `setUpperRoomsUnlocked` zu 100 % abwärtskompatibel.
   */
  setRoomUnlockStates({
    kitchen = true,
    garden = true,
    loft = false,
    bedroom = false,
    atelier = false
  } = {}) {
    const prevKitchen = this.kitchenUnlocked;
    const prevGarden = this.gardenUnlocked;

    this.kitchenUnlocked = !!kitchen;
    this.gardenUnlocked = !!garden;

    this._syncKitchenInteractors();
    this._syncGardenLockVisuals();

    // Spektakuläres Aufstrahlen & sanftes Aufschwingen beim Freischalten!
    if (!prevKitchen && this.kitchenUnlocked) {
      this._kitchenUnlockFlash = 1.6;
    }
    if (!prevGarden && this.gardenUnlocked) {
      this._gardenUnlockFlash = 1.15;
    }

    this.setLoftUnlocked(loft);
    this.setUpperRoomsUnlocked(bedroom, atelier);
    this._syncFurnitureRoomVisibility();
  }

  setLoftUnlocked(unlocked) {
    this.loftUnlocked = !!unlocked;
    if (this.loftLockedGroup) this.loftLockedGroup.visible = !this.loftUnlocked;
    if (this.loftUnlockedGroup) this.loftUnlockedGroup.visible = this.loftUnlocked;
    if (this.loftUpperHintSign) {
      this.loftUpperHintSign.visible = this.loftUnlocked && !(this.bedroomUnlocked || this.atelierUnlocked);
    }
    this._syncFurnitureRoomVisibility();
  }

  /**
   * Schaltet das neue 2. Obergeschoss (Traum-Schlafzimmer & Seifenblasen-Atelier) dynamisch frei
   * und hebt das Giebeldach sauber nach oben, sobald mindestens ein Raum im 2. Stock frei ist.
   */
  setUpperRoomsUnlocked(bedroomUnlocked = false, atelierUnlocked = false) {
    this.bedroomUnlocked = !!bedroomUnlocked;
    this.atelierUnlocked = !!atelierUnlocked;
    const hasUpper = this.bedroomUnlocked || this.atelierUnlocked;

    if (this.classicLoftRoofGroup) this.classicLoftRoofGroup.visible = !hasUpper;
    if (this.upperFloorGroup) this.upperFloorGroup.visible = hasUpper;
    if (this.loftUpperHintSign) {
      this.loftUpperHintSign.visible = this.loftUnlocked && !hasUpper;
    }

    if (this.bedroomUnlockedGroup) this.bedroomUnlockedGroup.visible = this.bedroomUnlocked;
    if (this.bedroomLockedGroup) this.bedroomLockedGroup.visible = !this.bedroomUnlocked;
    if (this.atelierUnlockedGroup) this.atelierUnlockedGroup.visible = this.atelierUnlocked;
    if (this.atelierLockedGroup) this.atelierLockedGroup.visible = !this.atelierUnlocked;

    if (this.atelierGlassRoofGroup) this.atelierGlassRoofGroup.visible = this.atelierUnlocked;
    if (this.atelierClosedRoofGroup) this.atelierClosedRoofGroup.visible = !this.atelierUnlocked;

    if (this.bedroomFloorRaycaster) this.bedroomFloorRaycaster.visible = this.bedroomUnlocked;
    if (this.atelierFloorRaycaster) this.atelierFloorRaycaster.visible = this.atelierUnlocked;
    if (this.bedroomWallRaycaster) this.bedroomWallRaycaster.visible = this.bedroomUnlocked;
    if (this.atelierWallRaycaster) this.atelierWallRaycaster.visible = this.atelierUnlocked;
    this._syncFurnitureRoomVisibility();
  }

  /**
   * Lässt die Türen des Geheimen Socken-Kleiderschranks kurz schwungvoll auf- & wieder zuschwingen!
   */
  pulseSecretCloset() {
    this._closetPulseTimer = 2.6;
  }

  /**
   * Aktiviert / deaktiviert die Magische Seifenblasen-Maschine im Atelier (drehender Ring + Leuchtjuwel).
   */
  setBubbleMachineActive(active) {
    this._bubbleMachineActive = !!active;
    if (this.bubbleMachineJewelMat && !this._bubbleMachineActive) {
      this.bubbleMachineJewelMat.emissiveIntensity = 0.25;
    }
  }

  triggerLoftMobileSwing(impulse = 1.0) {
    const imp = Number.isFinite(impulse) ? impulse : 1.0;
    this._loftMobileSwingVel = Math.max(-7.0, Math.min(7.0, this._loftMobileSwingVel + imp * 4.2));
  }

  setMusicBoxActive(active) {
    this._musicBoxActive = !!active;
    if (this.loftMusicBoxGlowRing) {
      this.loftMusicBoxGlowRing.visible = this._musicBoxActive;
    }
    if (this.loftMusicBoxGlowMat && !this._musicBoxActive) {
      this.loftMusicBoxGlowMat.opacity = 0;
      this.loftMusicBoxGlowMat.emissiveIntensity = 0;
    }
  }

  _isHierarchyVisible(obj) {
    let cur = obj;
    while (cur) {
      if (cur.visible === false) return false;
      cur = cur.parent;
    }
    return true;
  }

  setGardenUpgraded(upgraded) {
    this.gardenUpgraded = !!upgraded;
    if (this.gardenUpgradeGroup) this.gardenUpgradeGroup.visible = this.gardenUpgraded;
  }

  /**
   * Wechselt die 3D-Jahreszeit im Garten & Hintergrund-Diorama (`spring`, `summer`, `autumn`, `winter`).
   */
  setSeason(season) {
    const valid = season === 'spring' || season === 'summer' || season === 'autumn' || season === 'winter'
      ? season
      : 'spring';
    this.currentSeason = valid;

    const presets = {
      spring: {
        grass: '#84be62',
        grassEmissive: '#182c10',
        grassEmissiveInt: 0.06,
        treeLeaves: ['#7ec15c', '#99d570', '#6db250'],
        treeEmissive: '#182e10',
        treeEmissiveInt: 0.05,
        pond: '#5cc2d6',
        pondEmissive: '#1e5e78',
        pondEmissiveInt: 0.24,
        pondRoughness: 0.08,
        farGround: '#88bc64',
        backMeadow: '#8ec466',
        hillNear: ['#87be61', '#91c66a', '#8ac164', '#82b95d', '#88be64'],
        hillMid: ['#7ea981', '#86b289', '#7ba67e', '#82ad84'],
        hillFar: ['#8eb6b5', '#97bebd', '#89b1b0'],
        cypressA: '#598d5d',
        cypressB: '#6b9c6e',
        blossom: '#f5c2cf',
        sage: '#74a379',
        bushA: '#69a653',
        bushB: '#86bf61',
        bushEmissive: '#14260e',
        bushEmissiveInt: 0.05
      },
      summer: {
        grass: '#6fa94f',
        grassEmissive: '#14260c',
        grassEmissiveInt: 0.06,
        treeLeaves: ['#529640', '#6fb352', '#448236'],
        treeEmissive: '#11240a',
        treeEmissiveInt: 0.05,
        pond: '#4ab8d4',
        pondEmissive: '#175c7a',
        pondEmissiveInt: 0.28,
        pondRoughness: 0.07,
        farGround: '#72aa52',
        backMeadow: '#79b456',
        hillNear: ['#6ea84f', '#7ab558', '#72ad52', '#68a24a', '#70aa50'],
        hillMid: ['#6b9d71', '#74a67a', '#66986d', '#6fa074'],
        hillFar: ['#80adad', '#89b6b6', '#7ba7a7'],
        cypressA: '#497c4d',
        cypressB: '#598c5d',
        blossom: '#7bb563',
        sage: '#639568',
        bushA: '#549642',
        bushB: '#72b554',
        bushEmissive: '#10210a',
        bushEmissiveInt: 0.05
      },
      autumn: {
        grass: '#a19c4d',
        grassEmissive: '#2e240c',
        grassEmissiveInt: 0.08,
        treeLeaves: ['#e6ae35', '#c8582a', '#e6802e'],
        treeEmissive: '#3d1c08',
        treeEmissiveInt: 0.1,
        pond: '#5b9eb0',
        pondEmissive: '#1e4a59',
        pondEmissiveInt: 0.2,
        pondRoughness: 0.12,
        farGround: '#9f964e',
        backMeadow: '#ab9f52',
        hillNear: ['#a89a4e', '#b5a354', '#a6964b', '#9d8e47', '#ac9b50'],
        hillMid: ['#9e8958', '#a8925e', '#968253', '#a18b5a'],
        hillFar: ['#98a6a4', '#a2afac', '#919f9e'],
        cypressA: '#6c7c48',
        cypressB: '#85884a',
        blossom: '#e49642',
        sage: '#c9883b',
        bushA: '#cc682e',
        bushB: '#e3a53a',
        bushEmissive: '#381907',
        bushEmissiveInt: 0.09
      },
      winter: {
        grass: '#eef5fc',
        grassEmissive: '#bdd6f2',
        grassEmissiveInt: 0.18,
        treeLeaves: ['#f2f7fc', '#dce8f5', '#e8f1fa'],
        treeEmissive: '#b2cde8',
        treeEmissiveInt: 0.17,
        pond: '#b4e4f4',
        pondEmissive: '#6ca8cc',
        pondEmissiveInt: 0.28,
        pondRoughness: 0.16,
        farGround: '#e6f0fa',
        backMeadow: '#edf4fc',
        hillNear: ['#eaf3fc', '#f1f7fd', '#e6f0fa', '#e1ecf8', '#ecf4fc'],
        hillMid: ['#d9e7f4', '#e0ecf7', '#d2e2f1', '#dbe8f5'],
        hillFar: ['#c6d9ea', '#cfe0ef', '#bfd3e6'],
        cypressA: '#9ab5c9',
        cypressB: '#b9cfe0',
        blossom: '#eef5fc',
        sage: '#dbe8f5',
        bushA: '#e4eff9',
        bushB: '#f2f7fc',
        bushEmissive: '#b4cde8',
        bushEmissiveInt: 0.15
      }
    };

    const p = presets[valid];

    if (this.gardenGrassMat) {
      this.gardenGrassMat.color.set(p.grass);
      this.gardenGrassMat.emissive.set(p.grassEmissive);
      this.gardenGrassMat.emissiveIntensity = p.grassEmissiveInt;
      this.gardenGrassMat.needsUpdate = true;
    }

    for (let i = 0; i < this.treeLeafMats.length; i++) {
      const mat = this.treeLeafMats[i];
      if (!mat) continue;
      mat.color.set(p.treeLeaves[i % p.treeLeaves.length]);
      mat.emissive.set(p.treeEmissive);
      mat.emissiveIntensity = p.treeEmissiveInt;
      mat.needsUpdate = true;
    }

    if (this.appleBlossomGroup) {
      this.appleBlossomGroup.visible = valid === 'spring';
    }
    for (const apple of this.appleMeshes) {
      if (apple) apple.visible = valid === 'summer';
    }

    if (this.pondWaterMat) {
      this.pondWaterMat.color.set(p.pond);
      this.pondWaterMat.emissive.set(p.pondEmissive);
      this.pondWaterMat.emissiveIntensity = p.pondEmissiveInt;
      this.pondWaterMat.roughness = p.pondRoughness;
      this.pondWaterMat.needsUpdate = true;
    }
    if (this.pondLotusGroup) {
      this.pondLotusGroup.visible = valid !== 'winter';
    }

    for (const key of ['spring', 'summer', 'autumn', 'winter']) {
      if (this.seasonPropGroups[key]) {
        this.seasonPropGroups[key].visible = key === valid;
      }
    }

    const showBorderBlooms = valid !== 'winter';
    for (const bl of this.gardenBorderBlooms) {
      if (bl) bl.visible = showBorderBlooms;
    }

    // Hintergrund-Hügel, Wiesen & Außen-Büsche harmonisch mitfärben
    const bm = this.backdropSeasonMats;
    if (bm.farGround) bm.farGround.color.set(p.farGround);
    if (bm.backMeadow) bm.backMeadow.color.set(p.backMeadow);
    for (let i = 0; i < bm.hillNear.length; i++) {
      bm.hillNear[i].color.set(p.hillNear[i % p.hillNear.length]);
    }
    for (let i = 0; i < bm.hillMid.length; i++) {
      bm.hillMid[i].color.set(p.hillMid[i % p.hillMid.length]);
    }
    if (bm.hillFar.length > 0) {
      for (let i = 0; i < bm.hillFar.length; i++) {
        bm.hillFar[i].color.set(p.hillFar[i % p.hillFar.length]);
      }
    }
    const mountainPalette = {
      spring: { body: ['#99b5ca', '#8ca9c0'], snow: '#f7f4ee' },
      summer: { body: ['#8caec6', '#7fa1ba'], snow: '#faf7f0' },
      autumn: { body: ['#a4a8b8', '#9599aa'], snow: '#f5efe8' },
      winter: { body: ['#bcd0e2', '#acc2d6'], snow: '#ffffff' }
    }[valid];
    if (mountainPalette) {
      for (let i = 0; i < bm.mountainBody.length; i++) {
        bm.mountainBody[i].color.set(mountainPalette.body[i % mountainPalette.body.length]);
      }
      for (const sm of bm.mountainSnow) {
        sm.color.set(mountainPalette.snow);
      }
    }
    if (bm.cypressA) bm.cypressA.color.set(p.cypressA);
    if (bm.cypressB) bm.cypressB.color.set(p.cypressB);
    if (bm.blossom) bm.blossom.color.set(p.blossom);
    if (bm.sage) bm.sage.color.set(p.sage);
    for (const [m, hex] of [[bm.bushA, p.bushA], [bm.bushB, p.bushB]]) {
      if (m) {
        m.color.set(hex);
        m.emissive.set(p.bushEmissive);
        m.emissiveIntensity = p.bushEmissiveInt;
      }
    }

    // Laufenden Squash-Bounce beim Jahreszeitenwechsel sauber zurücksetzen
    this._seasonBounceTimer = 0;
    for (const target of Object.values(this._seasonBounceTargets)) {
      if (target) target.scale.set(1, 1, 1);
    }
  }

  /**
   * Löst einen elastischen Stop-Motion-Squash-Bounce am aktiven Saison-Prop aus (Blätterhaufen / Schneehaufen).
   */
  triggerSeasonPropBounce() {
    this._seasonBounceTimer = this._seasonBounceDuration;
  }

  syncFurniture(furnitureList = []) {
    const list = Array.isArray(furnitureList) ? furnitureList : [];
    const seenUids = new Set();
    const sharedSet = new Set(Object.values(this.sharedMaterials));
    const starterFallbacks = {
      plushCouch: { icon: '🛋️', name: 'Blaue Plüsch-Couch', desc: 'Bequeme Sitzpolster & Strickdecke für alle Tiere' },
      bookshelf: { icon: '📚', name: 'Bücherregal', desc: 'Hoher Katzen-Aussichtsplatz unter der Zimmerdecke' },
      floorLamp: { icon: '💡', name: 'Gemütliche Stehlampe', desc: 'Warmes Licht für gemütliche Abende im Puppenhaus' },
      livingRug: { icon: '🧶', name: 'Bouclé-Teppich', desc: 'Handgewebter cremefarbener Teppich mit feinen Fransen' },
      herbTable: { icon: '🌿', name: 'Kräutertischchen', desc: 'Runder Landhaus-Beistelltisch mit Basilikum & Schnittlauch' },
      loftCushions: { icon: '🛋️', name: 'Kuschel-Kissenburg', desc: 'Weiche Pastell-Kissenburg zum Entspannen' },
      loftTent: { icon: '🎪', name: 'Kuschel-Tipi', desc: 'Ruhiges Versteck-Zelt für Katzen & müde Entdecker' },
      loftMobile: { icon: '🧶', name: 'Feder-Spielbogen', desc: 'Schwingendes Wollknäuel-Mobile mit Glöckchen & Filz-Federn' }
    };

    for (const item of list) {
      if (!item || !item.uid) continue;
      seenUids.add(item.uid);

      const nextRoom = item.room || 'living';
      const floorY = ROOMS[nextRoom]?.floorY ?? 0;
      let entry = this.furnitureMap.get(item.uid);

      // Wenn itemId gewechselt hat, neu bauen
      if (entry && entry.itemId !== item.itemId) {
        this.furnitureGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.furnitureMap.delete(item.uid);
        entry = null;
      }

      const needsTagRefresh = !entry || entry.room !== nextRoom;
      if (!entry) {
        const { group, animData } = this._createFurnitureModel(item.itemId);
        this.furnitureGroup.add(group);
        entry = { group, itemId: item.itemId, room: nextRoom, animData, occupied: false };
        this.furnitureMap.set(item.uid, entry);
      }

      entry.room = nextRoom;
      if (needsTagRefresh) {
        const meta = ITEM_MAP.get(item.itemId) || starterFallbacks[item.itemId];
        const roomName = ROOMS[nextRoom]?.name || 'Haus';
        // Überschreibt auch etwaige ältere feste interact-Tags sauber mit interact: 'furniture'
        tagTree(entry.group, {
          interact: 'furniture',
          uid: item.uid,
          furnitureUid: item.uid,
          itemId: item.itemId,
          hoverInfo: {
            id: item.uid,
            itemId: item.itemId,
            icon: meta?.icon || '🪑',
            title: meta?.name || 'Möbelstück',
            category: roomName,
            desc: meta?.desc || 'Gemütlicher Lieblingsplatz für deine Tiere'
          }
        });
      }

      if (Array.isArray(entry.animData?.climbSurfaces)) {
        for (const surf of entry.animData.climbSurfaces) {
          if (!surf) continue;
          surf.userData = {
            ...surf.userData,
            surfaceRoom: entry.room,
            room: entry.room,
            climbSurface: true,
            surfaceKind: item.itemId
          };
        }
      }

      entry.group.position.set(item.x ?? 0, floorY, item.z ?? 0);
      entry.group.rotation.y = item.rot ?? 0;
      entry.occupied = Boolean(item.occupied || item.active || item.inUse);
      this._tagFurnitureDropMeta(entry, item.uid, floorY);
    }

    // Gelöschte Möbel sauber entfernen & disposen
    for (const [uid, entry] of this.furnitureMap.entries()) {
      if (!seenUids.has(uid)) {
        this.furnitureGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.furnitureMap.delete(uid);
      }
    }

    // Dynamische Spezial-Referenzen (Pendel-Mobile, Kuschel-Tipi, Stehlampe) aktuell halten
    let activeLoftMobileGroup = null;
    let activeLoftMobilePendulum = null;
    let activeLoftTentGroup = null;
    let activeFloorLampShadeMat = null;
    for (const entry of this.furnitureMap.values()) {
      if (entry.itemId === 'loftMobile' && !activeLoftMobileGroup) {
        activeLoftMobileGroup = entry.group;
        activeLoftMobilePendulum = entry.animData?.loftMobilePendulum || null;
      } else if (entry.itemId === 'loftTent' && !activeLoftTentGroup) {
        activeLoftTentGroup = entry.group;
      } else if (entry.itemId === 'floorLamp' && !activeFloorLampShadeMat) {
        activeFloorLampShadeMat = entry.animData?.floorLampShadeMat || null;
      }
    }
    this.loftMobileGroup = activeLoftMobileGroup;
    this.loftMobilePendulum = activeLoftMobilePendulum;
    if (!activeLoftMobilePendulum) {
      this._loftMobileSwingVel = 0;
      this._loftMobileSwingAngle = 0;
    }
    this.loftTentGroup = activeLoftTentGroup;
    this.floorLampShadeMat = activeFloorLampShadeMat;

    this._syncFurnitureRoomVisibility();
  }

  _tagFurnitureDropMeta(entry, uid, floorY) {
    if (!entry || !entry.group) return;
    const room = entry.room || 'living';
    const itemId = entry.itemId;
    const meta = ITEM_MAP.get(itemId);

    if (itemId === 'scratchTower') {
      const midDrop = {
        room,
        label: '🪵 Kratzbaum-Liegefläche',
        kind: 'scratchTower_mid',
        surfaceY: floorY + 0.96,
        furnitureUid: uid,
        spotId: `${uid}_mid`
      };
      const topDrop = {
        room,
        label: '🪵 Kratzbaum-Aussicht',
        kind: 'scratchTower_top',
        surfaceY: floorY + 1.72,
        furnitureUid: uid,
        spotId: `${uid}_top`
      };
      // Standard-Fallback auf dem ganzen Baum, dann präzise Zuweisung für Mitte & Spitze
      entry.group.traverse((child) => {
        if (child.isMesh) {
          child.userData = { ...child.userData, petDrop: { ...midDrop } };
        }
      });
      if (Array.isArray(entry.animData?.midDropMeshes)) {
        for (const mesh of entry.animData.midDropMeshes) {
          if (mesh && mesh.isMesh) {
            mesh.userData = { ...mesh.userData, petDrop: { ...midDrop } };
          }
        }
      }
      if (Array.isArray(entry.animData?.topDropMeshes)) {
        for (const mesh of entry.animData.topDropMeshes) {
          if (mesh && mesh.isMesh) {
            mesh.userData = { ...mesh.userData, petDrop: { ...topDrop } };
          }
        }
      }
      return;
    }

    const offsetMap = {
      cardboardBox: 0.06,
      plushBed: 0.24,
      royalPillow: 0.34,
      gardenSwing: 0.42,
      tunnel: 0.08,
      hamsterWheel: 0.14,
      birdPerch: 1.14,
      pottedPlant: 0.04,
      plushCouch: 0.54,
      bookshelf: 2.08,
      floorLamp: 0.08,
      livingRug: 0.05,
      herbTable: 0.66,
      loftCushions: 0.34,
      loftTent: 0.11,
      loftMobile: 0.04
    };
    const labelMap = {
      cardboardBox: '📦 Lieblings-Pappkarton',
      plushBed: '🛏️ Wölkchen-Kuschelkorb',
      royalPillow: '🌟 Sternen-Samtkissen',
      gardenSwing: '🌼 Blumen-Sonnenliege',
      tunnel: '🌀 Raschel-Spielröhre',
      hamsterWheel: '🎡 Holz-Laufrad',
      birdPerch: '🌿 Schaukel-Ast',
      pottedPlant: '🪴 Katzenminze-Topf',
      plushCouch: '🛋️ Blaue Plüsch-Couch',
      bookshelf: '📚 Bücherregal',
      floorLamp: '💡 Gemütliche Stehlampe',
      livingRug: '🧶 Bouclé-Teppich',
      herbTable: '🌿 Kräutertischchen',
      loftCushions: '🛋️ Kuschel-Kissenburg',
      loftTent: '🎪 Kuschel-Tipi',
      loftMobile: '🧶 Feder-Spielbogen'
    };
    const dropData = {
      room,
      label: labelMap[itemId] || `${meta?.icon || '🪑'} ${meta?.name || 'Möbelstück'}`,
      kind: itemId,
      surfaceY: floorY + (offsetMap[itemId] ?? 0.2),
      furnitureUid: uid
    };
    entry.group.traverse((child) => {
      if (child.isMesh) {
        child.userData = { ...child.userData, petDrop: { ...dropData } };
      }
    });
  }

  _buildMischiefGlassProps() {
    // Zwei süße stehende/umkippbare 3D-Wassergläser:
    // 1) Wohnzimmer-Fensterbank (Oberfläche Kissen y = 1.248 -> Glasmitte ~1.33, x = -8.35, z = -2.96)
    // 2) Küchenzeile (Oberfläche Arbeitsplatte y = 1.045 -> sauber aufliegend, x = 3.70, z = -2.85)
    const specs = [
      { spotId: 'window', x: -8.35, y: 1.25, z: -2.96 },
      { spotId: 'kitchen', x: 3.70, y: 1.048, z: -2.85 }
    ];
    for (const spec of specs) {
      const entry = this._createWaterGlassProp(spec.spotId, spec.x, spec.y, spec.z);
      this.glassProps[spec.spotId] = entry;
      this.root.add(entry.group);
    }
  }

  _createWaterGlassProp(spotId, x, y, z) {
    const group = new THREE.Group();
    group.name = `MischiefGlass_${spotId}`;
    group.position.set(x, y, z);

    // Kippbarer Glas-Pivot
    const cupPivot = new THREE.Group();

    // Dicker glänzender Glasboden
    const glassBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.049, 0.02, 16),
      this.sharedMaterials.waterGlassShell
    );
    glassBase.position.y = 0.01;

    // Transparente hellblaue Glasschale (offener Zylinder)
    const glassWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.066, 0.052, 0.175, 18, 1, true),
      this.sharedMaterials.waterGlassShell
    );
    glassWall.position.y = 0.098;

    // Weicher abgerundeter Trinkrand
    const glassRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.066, 0.0055, 8, 20),
      this.sharedMaterials.waterGlassShell
    );
    glassRim.rotation.x = Math.PI / 2;
    glassRim.position.y = 0.185;

    // Zarter weißer Glas-Glanzstreifen für Stop-Motion-Lesbarkeit
    const glassGlint = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0045, 0.095, 4, 6),
      this.sharedMaterials.waterHighlight
    );
    glassGlint.position.set(-0.04, 0.105, 0.036);
    glassGlint.rotation.z = -0.08;

    // Blaue Wasserfüllung (sichtbar im stehenden Zustand)
    const waterGroup = new THREE.Group();
    const waterCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.057, 0.046, 0.115, 16),
      this.sharedMaterials.waterGlassFill
    );
    waterCyl.position.y = 0.078;
    const waterTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 16),
      this.sharedMaterials.waterHighlight
    );
    waterTop.rotation.x = -Math.PI / 2;
    waterTop.position.y = 0.136;
    waterGroup.add(waterCyl, waterTop);

    cupPivot.add(glassBase, glassWall, glassRim, glassGlint, waterGroup);
    group.add(cupPivot);

    // Glänzende blaue Wasserpfütze direkt vor der umgekippten Öffnung (-X bei rotation.z = +1.48)
    const puddleGroup = new THREE.Group();
    puddleGroup.position.set(-0.22, 0.005, 0.015);
    puddleGroup.visible = false;

    const puddleMain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.155, 0.009, 18),
      this.sharedMaterials.waterPuddle
    );
    puddleMain.scale.set(1.28, 1, 0.88);

    const puddleLobeA = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.092, 0.008, 14),
      this.sharedMaterials.waterPuddle
    );
    puddleLobeA.position.set(-0.11, 0, 0.055);
    puddleLobeA.scale.set(1.15, 1, 0.85);

    const puddleLobeB = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.078, 0.008, 14),
      this.sharedMaterials.waterPuddle
    );
    puddleLobeB.position.set(0.095, 0, -0.055);
    puddleLobeB.scale.set(1.1, 1, 0.92);

    // Kleine Wassertropfen + weiße Glanzpunkte auf der Pfütze
    const dropA = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 10, 8),
      this.sharedMaterials.waterPuddle
    );
    dropA.scale.set(1.1, 0.25, 1.0);
    dropA.position.set(-0.21, 0.003, -0.045);

    const dropB = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 8, 6),
      this.sharedMaterials.waterPuddle
    );
    dropB.scale.set(1.0, 0.25, 1.1);
    dropB.position.set(-0.16, 0.003, 0.13);

    const glintA = new THREE.Mesh(
      new THREE.CircleGeometry(0.028, 10),
      this.sharedMaterials.waterHighlight
    );
    glintA.rotation.x = -Math.PI / 2;
    glintA.scale.set(1.5, 0.65, 1);
    glintA.position.set(-0.03, 0.007, 0.02);

    const glintB = new THREE.Mesh(
      new THREE.CircleGeometry(0.014, 8),
      this.sharedMaterials.waterHighlight
    );
    glintB.rotation.x = -Math.PI / 2;
    glintB.position.set(0.06, 0.007, -0.03);

    puddleGroup.add(puddleMain, puddleLobeA, puddleLobeB, dropA, dropB, glintA, glintB);
    group.add(puddleGroup);

    // Großzügige unsichtbare Klick-Hilfe (nur aktiv, wenn das Glas umgekippt ist!)
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.24, 0.34),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
    );
    hitMesh.position.set(-0.12, 0.09, 0.01);
    hitMesh.visible = false;
    group.add(hitMesh);

    setShadows(cupPivot, true, true);
    puddleGroup.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = true;
      }
    });

    return {
      spotId,
      group,
      cupPivot,
      waterGroup,
      puddleGroup,
      hitMesh,
      knocked: false,
      propId: null,
      targetRotZ: 0,
      targetPivotY: 0
    };
  }

  _createLawnHoleProp(prop) {
    const holeGroup = new THREE.Group();
    holeGroup.name = `MischiefLawnHole_${prop.id}`;

    // Deterministischer Winkel pro Loch für organische Vielfalt
    const seedStr = String(prop.id || `${prop.x}_${prop.z}`);
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
    }
    const baseAngle = ((Math.abs(hash) % 360) * Math.PI) / 180;
    holeGroup.rotation.y = baseAngle;

    // Weicher aufgewühlter Erd-Rand (ovale Mulde)
    const outerRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.036, 16),
      this.sharedMaterials.lawnHoleRim
    );
    outerRim.scale.set(1.18, 1, 0.9);
    outerRim.position.y = 0.012;

    // Dunkle ovale Erd-Mulde in der Mitte
    const innerPit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.20, 0.038, 16),
      this.sharedMaterials.lawnHolePit
    );
    innerPit.scale.set(1.14, 1, 0.86);
    innerPit.position.y = 0.016;

    holeGroup.add(outerRim, innerPit);

    // 3 niedliche Erdkrümel-Häufchen drumherum (+ ein paar winzige Krümelchen)
    const moundSpecs = [
      { x: 0.34, z: 0.16, r: 0.105, sy: 0.68, mat: this.sharedMaterials.lawnHoleRim },
      { x: -0.32, z: 0.21, r: 0.092, sy: 0.64, mat: this.sharedMaterials.lawnHoleCrumb },
      { x: 0.06, z: -0.31, r: 0.098, sy: 0.62, mat: this.sharedMaterials.lawnHoleRim }
    ];
    for (const m of moundSpecs) {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(m.r, 10, 8), m.mat);
      mound.scale.set(1.16, m.sy, 0.96);
      mound.position.set(m.x, m.r * m.sy * 0.55, m.z);
      holeGroup.add(mound);

      // Kleines Nebenkrümelchen pro Häufchen
      const pebble = new THREE.Mesh(
        new THREE.SphereGeometry(m.r * 0.34, 7, 6),
        this.sharedMaterials.lawnHoleCrumb
      );
      pebble.scale.set(1.1, 0.65, 0.9);
      pebble.position.set(m.x * 1.24 + 0.04, m.r * 0.22, m.z * 1.18 - 0.03);
      holeGroup.add(pebble);
    }

    setShadows(holeGroup, true, true);
    return holeGroup;
  }

  _createKibbleMessProp(prop) {
    const messGroup = new THREE.Group();
    messGroup.name = `MischiefKibbleMess_${prop.id}`;

    // Deterministischer Seed pro Krümel-Haufen für organische Stop-Motion-Streuung
    const seedStr = String(prop.id || `${prop.x}_${prop.z}`);
    let hash = 17;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
    }
    let seed = (Math.abs(hash) % 2147483640) + 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    messGroup.rotation.y = rand() * Math.PI * 2;

    // 10 kleine warme braune & ockerfarbene Stop-Motion-Futter-Kroketten
    const kibbleSpecs = [
      { x: 0.02, z: -0.01, r: 0.035, dark: true },
      { x: -0.09, z: 0.06, r: 0.032, dark: false },
      { x: 0.11, z: 0.08, r: 0.034, dark: false },
      { x: -0.06, z: -0.11, r: 0.03, dark: true },
      { x: 0.14, z: -0.09, r: 0.033, dark: true },
      { x: -0.19, z: -0.03, r: 0.029, dark: false },
      { x: 0.04, z: 0.19, r: 0.031, dark: true },
      { x: -0.16, z: 0.17, r: 0.028, dark: true },
      { x: 0.24, z: 0.02, r: 0.029, dark: false },
      { x: -0.02, z: -0.24, r: 0.027, dark: false }
    ];

    const kibbleHolder = new THREE.Group();
    for (let i = 0; i < kibbleSpecs.length; i++) {
      const sp = kibbleSpecs[i];
      const jitterX = (rand() - 0.5) * 0.045;
      const jitterZ = (rand() - 0.5) * 0.045;
      const radius = sp.r * (0.9 + rand() * 0.22);
      const mat = sp.dark ? this.sharedMaterials.kibbleDark : this.sharedMaterials.kibbleOchre;
      const kibble = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), mat);
      const sx = 1.18 + rand() * 0.22;
      const sy = 0.54 + rand() * 0.12;
      const sz = 0.84 + rand() * 0.16;
      kibble.scale.set(sx, sy, sz);
      kibble.position.set(sp.x + jitterX, radius * sy * 0.68, sp.z + jitterZ);
      kibble.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
      kibbleHolder.add(kibble);
    }
    setShadows(kibbleHolder, true, true);
    messGroup.add(kibbleHolder);

    // 2 kleine hellblaue Wasserspritzer-Tropfen auf den Küchenfliesen
    const splashHolder = new THREE.Group();
    const splashSpecs = [
      { x: -0.22, z: -0.16, rx: 0.068, rz: 0.052, rot: 0.42 },
      { x: 0.21, z: 0.18, rx: 0.056, rz: 0.044, rot: -0.65 }
    ];
    for (const sl of splashSpecs) {
      const drop = new THREE.Mesh(
        new THREE.CylinderGeometry(sl.rx * 0.92, sl.rx, 0.006, 12),
        this.sharedMaterials.waterPuddle
      );
      drop.scale.set(1.0, 1.0, sl.rz / sl.rx);
      drop.rotation.y = sl.rot;
      drop.position.set(sl.x, 0.003, sl.z);
      splashHolder.add(drop);

      const glint = new THREE.Mesh(
        new THREE.CircleGeometry(sl.rx * 0.28, 8),
        this.sharedMaterials.waterHighlight
      );
      glint.rotation.x = -Math.PI / 2;
      glint.position.set(sl.x - sl.rx * 0.22, 0.007, sl.z - sl.rz * 0.15);
      splashHolder.add(glint);

      const microDrop = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 8, 6),
        this.sharedMaterials.waterPuddle
      );
      microDrop.scale.set(1.1, 0.28, 1.0);
      microDrop.position.set(sl.x + sl.rx * 1.18, 0.003, sl.z + sl.rz * 0.45);
      splashHolder.add(microDrop);
    }
    splashHolder.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = true;
      }
    });
    messGroup.add(splashHolder);

    // Großzügige unsichtbare Klick-Hilfe (radius ≈ 0.55)
    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.16, 16),
      this.sharedMaterials.hitInvisible
    );
    hitMesh.position.y = 0.08;
    hitMesh.castShadow = false;
    hitMesh.receiveShadow = false;
    messGroup.add(hitMesh);

    return messGroup;
  }

  _createMudPrintsProp(prop) {
    const trailGroup = new THREE.Group();
    trailGroup.name = `MischiefMudPrints_${prop.id}`;

    // Niedliche Spur aus 4 versetzten 3D-Pfotenabdrücken entlang einer 0.95m-Spur (+Z = Laufrichtung)
    const printsHolder = new THREE.Group();
    const stepSpecs = [
      { x: -0.105, z: -0.475, rotY: 0.09, scale: 1.02 },
      { x: 0.105, z: -0.158, rotY: -0.08, scale: 0.98 },
      { x: -0.1, z: 0.158, rotY: 0.07, scale: 1.0 },
      { x: 0.105, z: 0.475, rotY: -0.09, scale: 0.96 }
    ];

    const toeOffsets = [
      { x: -0.048, z: 0.064, r: 0.022 },
      { x: 0.0, z: 0.08, r: 0.024 },
      { x: 0.048, z: 0.064, r: 0.022 }
    ];

    for (let i = 0; i < stepSpecs.length; i++) {
      const st = stepSpecs[i];
      const paw = new THREE.Group();
      paw.position.set(st.x, 0, st.z);
      paw.rotation.y = st.rotY;
      paw.scale.setScalar(st.scale);

      // Flaches braunes Mittelballen-Oval (feucht glänzend, roughness 0.42)
      const mainPad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.054, 0.06, 0.008, 12),
        this.sharedMaterials.mudPrint
      );
      mainPad.scale.set(1.16, 1.0, 0.92);
      mainPad.position.y = 0.004;
      paw.add(mainPad);

      // 3 winzige Zehen-Pünktchen vorne am Abdruck
      for (const toe of toeOffsets) {
        const toeMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(toe.r * 0.92, toe.r, 0.008, 10),
          this.sharedMaterials.mudPrint
        );
        toeMesh.scale.set(0.95, 1.0, 1.15);
        toeMesh.position.set(toe.x, 0.004, toe.z);
        paw.add(toeMesh);
      }

      // Kleiner organischer Schlammspritzer neben jedem zweiten Abdruck
      if (i % 2 === 0) {
        const speck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.015, 0.006, 8),
          this.sharedMaterials.mudPrint
        );
        speck.position.set(st.x > 0 ? 0.085 : -0.085, 0.003, -0.035);
        paw.add(speck);
      }

      printsHolder.add(paw);
    }

    printsHolder.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = true;
      }
    });
    trailGroup.add(printsHolder);

    // Großzügige unsichtbare Klick-Hilfe über die gesamte 0.95m-Pfotenspur
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.16, 1.26),
      this.sharedMaterials.hitInvisible
    );
    hitMesh.position.y = 0.08;
    hitMesh.castShadow = false;
    hitMesh.receiveShadow = false;
    trailGroup.add(hitMesh);

    return trailGroup;
  }

  /**
   * Synchronisiert aktive Unfug-Props (umgekippte 3D-Gläser, Rasenlöcher, Futter-Krümel & Schlamm-Pfotenabdrücke).
   */
  syncMischiefProps(props = []) {
    const list = Array.isArray(props) ? props : [];
    const sharedSet = new Set(Object.values(this.sharedMaterials));

    // 1) Umgekippte Wassergläser ('window' & 'kitchen') synchronisieren
    const knockedBySpot = new Map();
    for (const p of list) {
      if (p && p.kind === 'glass' && p.spotId) {
        knockedBySpot.set(p.spotId, p);
      }
    }

    for (const [spotId, entry] of Object.entries(this.glassProps)) {
      const matched = knockedBySpot.get(spotId) || null;
      const shouldBeKnocked = Boolean(matched);
      entry.knocked = shouldBeKnocked;
      entry.propId = matched ? matched.id : null;
      entry.targetRotZ = shouldBeKnocked ? 1.48 : 0;
      entry.targetPivotY = shouldBeKnocked ? 0.056 : 0;
      entry.waterGroup.visible = !shouldBeKnocked;
      entry.puddleGroup.visible = shouldBeKnocked;
      entry.hitMesh.visible = shouldBeKnocked;

      // Vor dem ersten Render-Tick (Initialisierung / Headless-Check) direkt einrasten,
      // im laufenden Spiel weich animieren!
      if (!this._hasUpdated) {
        entry.cupPivot.rotation.z = entry.targetRotZ;
        entry.cupPivot.position.y = entry.targetPivotY;
      }

      if (shouldBeKnocked) {
        tagTree(entry.group, {
          interact: 'mischiefProp',
          propId: matched.id,
          propKind: 'glass',
          spotId,
          hoverInfo: {
            icon: '🥛',
            title: 'Umgekipptes Glas',
            category: 'Aufräumen',
            desc: 'Klicken zum Wiederaufstellen & Aufwischen!',
            interact: 'mischiefProp'
          }
        });
      } else {
        tagTree(entry.group, {
          interact: null,
          propId: null,
          propKind: null,
          spotId,
          hoverInfo: null
        });
      }
    }

    // 2) Dynamische Rasenlöcher ('lawnHole') spawnen, updaten & beim Aufräumen sauber entfernen
    const seenHoleIds = new Set();
    for (const p of list) {
      if (!p || p.kind !== 'lawnHole' || !p.id) continue;
      seenHoleIds.add(p.id);

      let entry = this.mischiefHoleMap.get(p.id);
      if (!entry) {
        const holeGroup = this._createLawnHoleProp(p);
        this.mischiefHoleGroup.add(holeGroup);
        entry = { group: holeGroup, propId: p.id };
        this.mischiefHoleMap.set(p.id, entry);
      }

      const hx = typeof p.x === 'number' && Number.isFinite(p.x) ? p.x : 12.0;
      const hz = typeof p.z === 'number' && Number.isFinite(p.z) ? p.z : 0.4;
      entry.group.position.set(hx, 0.02, hz);
      tagTree(entry.group, {
        interact: 'mischiefProp',
        propId: p.id,
        propKind: 'lawnHole',
        hoverInfo: {
          icon: '🕳️',
          title: 'Rasen-Loch',
          category: 'Aufräumen',
          desc: 'Klicken zum Rasen wieder glatt machen!',
          interact: 'mischiefProp'
        }
      });
    }

    for (const [id, entry] of this.mischiefHoleMap.entries()) {
      if (!seenHoleIds.has(id)) {
        this.mischiefHoleGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.mischiefHoleMap.delete(id);
      }
    }

    // 3) Verstreute Futter-Krümel in der Küche ('kibbleMess')
    const seenKibbleIds = new Set();
    for (const p of list) {
      if (!p || p.kind !== 'kibbleMess' || !p.id) continue;
      seenKibbleIds.add(p.id);

      let entry = this.mischiefKibbleMap.get(p.id);
      if (!entry) {
        const messGroup = this._createKibbleMessProp(p);
        this.mischiefKibbleGroup.add(messGroup);
        entry = { group: messGroup, propId: p.id };
        this.mischiefKibbleMap.set(p.id, entry);
      }

      const kx = typeof p.x === 'number' && Number.isFinite(p.x) ? p.x : 2.1;
      const kz = typeof p.z === 'number' && Number.isFinite(p.z) ? p.z : -1.55;
      entry.group.position.set(kx, 0.02, kz);
      tagTree(entry.group, {
        interact: 'mischiefProp',
        propId: p.id,
        propKind: 'kibbleMess',
        hoverInfo: {
          icon: '🧹',
          title: 'Futter-Krümel in der Küche',
          category: 'Aufräumen',
          desc: 'Hier war großer Napf-Wirbel – klicken zum Zusammenfegen!',
          interact: 'mischiefProp'
        }
      });
    }

    for (const [id, entry] of this.mischiefKibbleMap.entries()) {
      if (!seenKibbleIds.has(id)) {
        this.mischiefKibbleGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.mischiefKibbleMap.delete(id);
      }
    }

    // 4) Nasse Schlamm-Pfotenabdrücke in der Küche ('mudPrints')
    const seenMudIds = new Set();
    for (const p of list) {
      if (!p || p.kind !== 'mudPrints' || !p.id) continue;
      seenMudIds.add(p.id);

      let entry = this.mischiefMudMap.get(p.id);
      if (!entry) {
        const mudGroup = this._createMudPrintsProp(p);
        this.mischiefMudGroup.add(mudGroup);
        entry = { group: mudGroup, propId: p.id };
        this.mischiefMudMap.set(p.id, entry);
      }

      const mx = typeof p.x === 'number' && Number.isFinite(p.x) ? p.x : 4.2;
      const mz = typeof p.z === 'number' && Number.isFinite(p.z) ? p.z : 0.4;
      const mRot = typeof p.rot === 'number' && Number.isFinite(p.rot) ? p.rot : 0;
      entry.group.position.set(mx, 0.018, mz);
      entry.group.rotation.y = mRot;
      tagTree(entry.group, {
        interact: 'mischiefProp',
        propId: p.id,
        propKind: 'mudPrints',
        hoverInfo: {
          icon: '🐾',
          title: 'Schlamm-Pfotenabdrücke',
          category: 'Aufräumen',
          desc: 'Mit nassen Pfoten aus dem Garten hereingetappt – klicken zum Aufwischen!',
          interact: 'mischiefProp'
        }
      });
    }

    for (const [id, entry] of this.mischiefMudMap.entries()) {
      if (!seenMudIds.has(id)) {
        this.mischiefMudGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.mischiefMudMap.delete(id);
      }
    }
  }

  _createCarryItemMesh(item) {
    const kind = item.kind || 'woolBall';
    const color = item.color || null;
    const grp = new THREE.Group();
    grp.name = `CarryItem_${item.id || kind}`;
    const bump = this.feltBump;

    if (kind === 'plushMouse') {
      const bodyMat = new THREE.MeshStandardMaterial({
        color: color || '#b8b2c4',
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.92
      });
      const pinkMat = new THREE.MeshStandardMaterial({ color: '#f2a4b0', roughness: 0.85 });
      const eyeMat = new THREE.MeshStandardMaterial({ color: '#241b18', roughness: 0.22 });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), bodyMat);
      body.scale.set(1.36, 0.78, 0.88);
      body.position.y = 0.088;
      grp.add(body);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), bodyMat);
        ear.scale.set(0.55, 1.0, 1.0);
        ear.position.set(0.075, 0.155, s * 0.058);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), pinkMat);
        inner.position.set(0.084, 0.155, s * 0.058);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), eyeMat);
        eye.position.set(0.125, 0.112, s * 0.036);
        grp.add(ear, inner, eye);
      }
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), pinkMat);
      nose.position.set(0.152, 0.092, 0);
      grp.add(nose);

      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.13, 0.075, 0),
        new THREE.Vector3(-0.21, 0.045, 0.055),
        new THREE.Vector3(-0.27, 0.03, -0.025)
      ]);
      const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.013, 6, false), pinkMat);
      grp.add(tail);
    } else if (kind === 'squeakBone') {
      const boneMat = new THREE.MeshStandardMaterial({
        color: color || '#f5ebd6',
        bumpMap: bump,
        bumpScale: 0.022,
        roughness: 0.74
      });
      const bandMat = new THREE.MeshStandardMaterial({ color: '#e67e6e', roughness: 0.72 });

      const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.21, 6, 10), boneMat);
      shaft.rotation.z = Math.PI / 2;
      shaft.position.y = 0.058;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 12), bandMat);
      band.rotation.z = Math.PI / 2;
      band.position.y = 0.058;
      grp.add(shaft, band);

      const knobGeo = new THREE.SphereGeometry(0.054, 10, 8);
      for (const sx of [-0.132, 0.132]) {
        for (const sz of [-0.038, 0.038]) {
          const knob = new THREE.Mesh(knobGeo, boneMat);
          knob.position.set(sx, 0.058, sz);
          grp.add(knob);
        }
      }
    } else if (kind === 'cozySock') {
      const sockMat = new THREE.MeshStandardMaterial({
        color: color || '#7eb2d6',
        bumpMap: bump,
        bumpScale: 0.036,
        roughness: 0.94
      });
      const stripeMat = new THREE.MeshStandardMaterial({
        color: '#f7e6c4',
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.94
      });
      const toeMat = new THREE.MeshStandardMaterial({
        color: '#eb9696',
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.94
      });

      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.14, 6, 10), sockMat);
      leg.rotation.z = Math.PI / 2;
      leg.position.set(-0.075, 0.056, -0.02);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.056, 0.052, 12), stripeMat);
      cuff.rotation.z = Math.PI / 2;
      cuff.position.set(-0.155, 0.056, -0.02);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.0565, 0.0565, 0.028, 12), stripeMat);
      stripe.rotation.z = Math.PI / 2;
      stripe.position.set(-0.085, 0.056, -0.02);
      const heel = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), toeMat);
      heel.position.set(0.015, 0.056, -0.02);
      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.125, 6, 10), sockMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.set(0.04, 0.056, 0.055);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), toeMat);
      toe.position.set(0.04, 0.056, 0.128);
      grp.add(leg, cuff, stripe, heel, foot, toe);
    } else {
      // Wollknäuel ('woolBall') mit Faden
      const yarnMat = new THREE.MeshStandardMaterial({
        color: color || '#e6788e',
        bumpMap: bump,
        bumpScale: 0.04,
        roughness: 0.95
      });
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), yarnMat);
      core.position.y = 0.115;
      grp.add(core);
      const wrapGeo = new THREE.TorusGeometry(0.106, 0.026, 8, 18);
      for (const [rx, ry, rz] of [[0.35, 0, 0], [1.25, 0.72, 0.4], [-0.82, 1.35, 0.9]]) {
        const ring = new THREE.Mesh(wrapGeo, yarnMat);
        ring.position.y = 0.115;
        ring.rotation.set(rx, ry, rz);
        grp.add(ring);
      }
      const strandCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.08, 0.045, 0.04),
        new THREE.Vector3(0.18, 0.022, 0.10),
        new THREE.Vector3(0.25, 0.016, 0.02),
        new THREE.Vector3(0.32, 0.016, 0.08)
      ]);
      const strand = new THREE.Mesh(new THREE.TubeGeometry(strandCurve, 12, 0.012, 6, false), yarnMat);
      grp.add(strand);
    }

    setShadows(grp, true, true);
    const metaByKind = {
      woolBall: { icon: '🧶', title: 'Wollknäuel', desc: 'Flauschiges Wollknäuel – Tiere lieben es, es durchs Haus zu tragen!' },
      plushMouse: { icon: '🐭', title: 'Plüschmaus', desc: 'Süße handgefilzte Plüschmaus zum Apportieren & Kuscheln' },
      squeakBone: { icon: '🦴', title: 'Quietsch-Knochen', desc: 'Beliebter Hundeknochen, der gern durch Haus & Garten geschleppt wird' },
      cozySock: { icon: '🧦', title: 'Kuschelsocke', desc: 'Bunt gestreifte gemopste Socke – ein heißbegehrter Tier-Schatz!' }
    };
    const meta = metaByKind[kind] || metaByKind.woolBall;
    tagTree(grp, {
      carryItemId: item.id,
      hoverInfo: {
        id: `carry_${item.id || kind}`,
        icon: item.icon || meta.icon,
        title: item.name || meta.title,
        category: 'Spielzeug',
        desc: meta.desc
      }
    });
    return grp;
  }

  /**
   * Synchronisiert alle herumliegenden 3D-Trage-Gegenstände (item.carriedBy == null).
   */
  syncCarryItems(items = []) {
    const list = Array.isArray(items) ? items : [];
    const seenIds = new Set();
    const sharedSet = new Set(Object.values(this.sharedMaterials));

    for (const item of list) {
      if (!item || !item.id || item.carriedBy) continue;
      seenIds.add(item.id);

      const floorY =
        typeof item.y === 'number' && Number.isFinite(item.y)
          ? item.y
          : item.room && ROOMS[item.room]
            ? ROOMS[item.room].floorY
            : 0;
      const ix = typeof item.x === 'number' && Number.isFinite(item.x) ? item.x : 0;
      const iz = typeof item.z === 'number' && Number.isFinite(item.z) ? item.z : 0;

      const existing = this.carryItemMap.get(item.id);
      if (existing && existing.kind === (item.kind || 'woolBall') && existing.color === (item.color || null)) {
        existing.group.position.set(ix, floorY, iz);
        continue;
      }

      if (existing) {
        this.carryItemGroup.remove(existing.group);
        disposeObject3D(existing.group, sharedSet);
        this.carryItemMap.delete(item.id);
      }

      const grp = this._createCarryItemMesh(item);
      grp.position.set(ix, floorY, iz);
      grp.rotation.y = ((item.id.charCodeAt(item.id.length - 1) || 1) * 0.85) % (Math.PI * 2);
      this.carryItemGroup.add(grp);
      this.carryItemMap.set(item.id, {
        group: grp,
        kind: item.kind || 'woolBall',
        color: item.color || null
      });
    }

    for (const [id, entry] of this.carryItemMap.entries()) {
      if (!seenIds.has(id)) {
        this.carryItemGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.carryItemMap.delete(id);
      }
    }
  }

  _buildMiniCrown(scale = 1.0) {
    const crown = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#f4c74c',
      emissive: '#a87414',
      emissiveIntensity: 0.24,
      roughness: 0.26,
      metalness: 0.78
    });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.032, 14), goldMat);
    band.position.y = 0.016;
    crown.add(band);

    const pearlMat = new THREE.MeshStandardMaterial({
      color: '#fff9e6',
      emissive: '#ffe49e',
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.15
    });
    const peakCount = 5;
    for (let i = 0; i < peakCount; i++) {
      const a = (i / peakCount) * Math.PI * 2;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.036, 6), goldMat);
      peak.position.set(Math.cos(a) * 0.038, 0.046, Math.sin(a) * 0.038);
      crown.add(peak);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), pearlMat);
      pearl.position.set(Math.cos(a) * 0.038, 0.066, Math.sin(a) * 0.038);
      crown.add(pearl);
    }
    crown.scale.setScalar(scale);
    return crown;
  }

  _buildGlowAuraDisc(radius = 0.34, hexColor = '#ffe294', opacity = 0.26) {
    const auraMat = new THREE.MeshBasicMaterial({
      color: hexColor,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const disc = new THREE.Mesh(new THREE.RingGeometry(radius * 0.56, radius, 28), auraMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.012;
    return { mesh: disc, mat: auraMat, baseOpacity: opacity };
  }

  _createSmartMachineModel(machineId, level = 1) {
    const outer = new THREE.Group();
    outer.name = `SmartMachine_${machineId}_L${level}`;
    const animRoot = new THREE.Group();
    animRoot.name = `${machineId}_AnimRoot`;
    outer.add(animRoot);

    const animData = {
      statusMats: [],
      glowMats: [],
      auraMats: [],
      rotors: [],
      swayPivots: [],
      phase: (machineId.charCodeAt(0) + machineId.length * 13) * 0.37
    };

    const bump = this.feltBump;
    const chromeMat = new THREE.MeshStandardMaterial({
      color: level >= 3 ? '#f0c960' : '#dce2e8',
      roughness: level >= 3 ? 0.24 : 0.22,
      metalness: level >= 3 ? 0.78 : 0.82
    });
    const brassAccent = level >= 3
      ? new THREE.MeshStandardMaterial({
          color: '#f2c752',
          emissive: '#8f6010',
          emissiveIntensity: 0.16,
          roughness: 0.25,
          metalness: 0.78
        })
      : this.sharedMaterials.brass;

    const makeFeltColor = (hex, roughness = 0.9) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        bumpMap: bump,
        bumpScale: 0.032,
        roughness,
        metalness: 0.02
      });

    const makePastelShell = (hex, roughness = 0.42) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness,
        metalness: 0.05
      });

    const makeStatusLed = (hex, emissiveHex, baseIntensity = 0.85) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: emissiveHex,
        emissiveIntensity: baseIntensity,
        roughness: 0.2,
        metalness: 0.1
      });
      animData.statusMats.push({ mat, base: baseIntensity });
      return mat;
    };

    if (machineId === 'autoFeeder') {
      // 1. Zweiteilige Premium-Futter- & Trinkstation exakt auf den alten Napf-Positionen!
      // Gruppen-Zentrum bei (2.3, 0, -2.0):
      // - Links lokal (-0.5, 0, 0) => Welt (1.8, 0, -2.0): Automatischer Futterspender-Turm + integrierte Futterschale
      // - Rechts lokal (+0.5, 0, 0) => Welt (2.8, 0, -2.0): Sprudelnder Keramik-Trinkbrunnen
      const station = new THREE.Group();
      station.name = 'AutoFeederPremiumStation';
      animRoot.add(station);

      const creamShell = makePastelShell(level >= 3 ? '#fff8eb' : level >= 2 ? '#fbf3e4' : '#f7ecda', 0.32);
      const sageTrim = makePastelShell(level >= 2 ? '#8ebaa6' : '#a7c4b0', 0.42);
      const warmWood = this.sharedMaterials.woodWarm;
      const lightWood = this.sharedMaterials.woodLight;
      const bowlGlossMat = new THREE.MeshStandardMaterial({
        color: level >= 3 ? '#fffaf0' : '#faf2e5',
        roughness: 0.18,
        metalness: level >= 2 ? 0.16 : 0.06
      });
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: '#f3c856',
        emissive: '#a46e14',
        emissiveIntensity: 0.22,
        roughness: 0.22,
        metalness: 0.82
      });
      const warmGlowStripMat = level >= 3
        ? new THREE.MeshStandardMaterial({
            color: '#fff1c2',
            emissive: '#ffcf6e',
            emissiveIntensity: 0.78,
            roughness: 0.25,
            metalness: 0.08
          })
        : null;
      if (warmGlowStripMat) {
        animData.glowMats.push({ mat: warmGlowStripMat, base: 0.78 });
      }

      // Gemeinsame schicke Anti-Rutsch-Filzmatte unter beiden Stationen (klar vor der Küchenzeile z = -2.65)
      const matBaseShape = createRoundedRectShape(1.90, 0.92, 0.22);
      const matBaseGeo = new THREE.ExtrudeGeometry(matBaseShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.008,
        bevelSegments: 2
      });
      matBaseGeo.rotateX(Math.PI / 2);
      const antiSlipBase = new THREE.Mesh(
        matBaseGeo,
        new THREE.MeshStandardMaterial({ color: '#6b5a49', roughness: 0.92, metalness: 0.02 })
      );
      antiSlipBase.position.set(0, 0.014, -0.09);
      station.add(antiSlipBase);

      const matTopShape = createRoundedRectShape(1.84, 0.86, 0.20);
      const matTopGeo = new THREE.ExtrudeGeometry(matTopShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.008,
        bevelSegments: 2
      });
      matTopGeo.rotateX(Math.PI / 2);
      const feltMatColor = level >= 3 ? '#efe2cc' : level >= 2 ? '#e9dbc3' : '#e4d3b8';
      const feltMat = new THREE.Mesh(matTopGeo, makeFeltColor(feltMatColor, 0.94));
      feltMat.position.set(0, 0.026, -0.09);
      station.add(feltMat);

      // Gemütlicher eingefasster Rand (St. 1 Salbei-Filz, St. 2 Messing-Zierkante, St. 3 Gold-Zierleiste + Warmlicht)
      const matInsetShape = createRoundedRectShape(1.74, 0.76, 0.17);
      const matInsetGeo = new THREE.ExtrudeGeometry(matInsetShape, {
        depth: 0.006,
        bevelEnabled: false
      });
      matInsetGeo.rotateX(Math.PI / 2);
      const feltInset = new THREE.Mesh(
        matInsetGeo,
        makeFeltColor(level >= 3 ? '#f7eedc' : '#d8c5a7', 0.95)
      );
      feltInset.position.set(0, 0.031, -0.09);
      station.add(feltInset);

      if (level >= 2) {
        const edgeMat = level >= 3 ? goldTrimMat : brassAccent;
        const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.014, 0.016), edgeMat);
        frontTrim.position.set(0, 0.028, 0.34);
        station.add(frontTrim);
      }

      // -----------------------------------------------------------------------
      // LINKS bei lokal (-0.5, 0, 0) => Welt (1.8, 0, -2.0):
      // Automatischer Futterspender-Turm + integrierte glänzende Futterschale
      // -----------------------------------------------------------------------
      const foodStation = new THREE.Group();
      foodStation.name = 'AutoFeederFoodStation';
      foodStation.position.set(-0.5, 0, 0);
      station.add(foodStation);

      // Integrierte glänzende Futterschale exakt bei (1.8, 0.03, -2.0)
      const foodBowl = new THREE.Group();
      foodBowl.name = 'AutoFeederFoodBowl';
      foodBowl.position.set(0, 0.03, 0);
      foodStation.add(foodBowl);

      const bowlOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.245, 0.275, 0.135, 24),
        bowlGlossMat
      );
      bowlOuter.position.y = 0.068;
      foodBowl.add(bowlOuter);

      // Farbiges Dekorband um den Schalensockel
      const bowlBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.264, 0.276, 0.034, 24),
        level >= 3 ? goldTrimMat : level >= 2 ? brassAccent : sageTrim
      );
      bowlBand.position.y = 0.028;
      foodBowl.add(bowlBand);

      // Glänzender oberer Schalenrand
      const bowlRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.238, 0.016, 10, 26),
        level >= 3 ? goldTrimMat : level >= 2 ? chromeMat : warmWood
      );
      bowlRim.rotation.x = Math.PI / 2;
      bowlRim.position.y = 0.135;
      foodBowl.add(bowlRim);

      // Dunkler Schalenboden innen
      const bowlFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.205, 0.024, 20),
        new THREE.MeshStandardMaterial({ color: '#583423', roughness: 0.72, metalness: 0.06 })
      );
      bowlFloor.position.y = 0.112;
      foodBowl.add(bowlFloor);

      // Kleines süßes Pfoten-Emblem vorne an der Futterschale
      const badgeMat = level >= 3 ? goldTrimMat : level >= 2 ? chromeMat : warmWood;
      const pawPad = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), badgeMat);
      pawPad.scale.set(1.15, 0.9, 0.45);
      pawPad.position.set(0, 0.072, 0.264);
      foodBowl.add(pawPad);
      for (let t = -1; t <= 1; t++) {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), badgeMat);
        toe.scale.set(1, 1, 0.5);
        toe.position.set(t * 0.019, 0.098 - Math.abs(t) * 0.006, 0.262);
        foodBowl.add(toe);
      }

      // Live-Füllstand-Mesh für Futter (synchron mit bowls.food skaliert!)
      const foodFillGroup = new THREE.Group();
      foodFillGroup.name = 'AutoFeederFoodFill';
      foodFillGroup.position.y = 0.14;
      const kibblePalette = ['#8f5932', '#c7833e', '#d99a5b', '#7b9c5c', '#c96f55'];
      const kibbleMats = kibblePalette.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
      const kibbleBase = new THREE.Mesh(
        new THREE.SphereGeometry(0.205, 16, 12),
        kibbleMats[0]
      );
      kibbleBase.scale.set(1, 0.42, 1);
      foodFillGroup.add(kibbleBase);

      const bowlPebbleGeo = new THREE.SphereGeometry(0.031, 8, 6);
      const bowlKibbleDots = [
        [-0.085, 0.048, 0.045],
        [0.075, 0.056, 0.052],
        [0.0, 0.074, -0.032],
        [-0.062, 0.042, -0.078],
        [0.088, 0.042, -0.048],
        [0.015, 0.058, 0.088],
        [-0.115, 0.028, -0.012],
        [0.112, 0.03, 0.018],
        [-0.028, 0.064, 0.025]
      ];
      for (let i = 0; i < bowlKibbleDots.length; i++) {
        const [kx, ky, kz] = bowlKibbleDots[i];
        const k = new THREE.Mesh(bowlPebbleGeo, kibbleMats[i % kibbleMats.length]);
        k.scale.set(1.12, 0.76, 0.96);
        k.position.set(kx, ky, kz);
        foodFillGroup.add(k);
      }
      foodBowl.add(foodFillGroup);
      animData.foodFill = foodFillGroup;

      // Schlanker pastell-cremefarbener Futterturm direkt hinter der Schale bei lokal (-0.5, 0.03, -0.36)
      const tower = new THREE.Group();
      tower.name = 'AutoFeederTower';
      tower.position.set(0, 0.03, -0.36);
      foodStation.add(tower);

      // Solider Sockel-Übergang zur Schale
      const towerBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.152, 0.168, 0.06, 20),
        level >= 2 ? sageTrim : warmWood
      );
      towerBase.position.y = 0.03;
      tower.add(towerBase);

      // Schlanker pastell-cremefarbener Korpus
      const towerBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.136, 0.154, 0.34, 22),
        creamShell
      );
      towerBody.position.y = 0.22;
      tower.add(towerBody);

      // Dekorativer Verbindungs-Steg + schräger Ausgabeschacht direkt über die Futterschale
      const dockBridge = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.08, 0.14),
        creamShell
      );
      dockBridge.position.set(0, 0.05, 0.14);
      tower.add(dockBridge);

      const chuteHousing = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.105, 0.15),
        level >= 2 ? sageTrim : lightWood
      );
      chuteHousing.position.set(0, 0.175, 0.135);
      chuteHousing.rotation.x = 0.42;
      tower.add(chuteHousing);

      const chuteSpout = new THREE.Mesh(
        new THREE.BoxGeometry(0.095, 0.055, 0.09),
        new THREE.MeshStandardMaterial({ color: '#4b3324', roughness: 0.78 })
      );
      chuteSpout.position.set(0, 0.152, 0.178);
      chuteSpout.rotation.x = 0.42;
      tower.add(chuteSpout);

      // Transparentes Vorratsglas voller bunter Kroketten
      const hopperGlassMat = new THREE.MeshStandardMaterial({
        color: '#eef8ff',
        transparent: true,
        opacity: 0.36,
        roughness: 0.08,
        metalness: 0.14,
        depthWrite: false
      });
      const hopperGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.134, 0.134, 0.33, 22),
        hopperGlassMat
      );
      hopperGlass.position.y = 0.555;
      tower.add(hopperGlass);

      // Bunte Kroketten-Füllung im Vorratsglas
      const fillCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.108, 0.112, 0.245, 16),
        new THREE.MeshStandardMaterial({ color: '#b57b42', bumpMap: bump, bumpScale: 0.04, roughness: 0.85 })
      );
      fillCore.position.y = 0.515;
      tower.add(fillCore);

      const hopperKibbleGeo = new THREE.SphereGeometry(0.019, 7, 6);
      for (let i = 0; i < 24; i++) {
        const layer = Math.floor(i / 6);
        const ang = (i % 6) * (Math.PI / 3) + layer * 0.52;
        const rad = 0.088 + ((i * 7) % 3) * 0.011;
        const pellet = new THREE.Mesh(hopperKibbleGeo, kibbleMats[i % kibbleMats.length]);
        pellet.scale.set(1.22, 0.86, 1.12);
        pellet.position.set(Math.cos(ang) * rad, 0.42 + layer * 0.064, Math.sin(ang) * rad);
        tower.add(pellet);
      }

      // Gedrechselter Holzdeckel + Stufen-Verzierungen (St. 1 Holz/Creme, St. 2 Messing/Chrom + Frische-LED, St. 3 Gold-Smart-Chef + Warmlicht)
      const collarRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.138, 0.013, 10, 24),
        level >= 3 ? goldTrimMat : level >= 2 ? chromeMat : warmWood
      );
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.y = 0.39;
      tower.add(collarRing);

      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.146, 0.14, 0.042, 22),
        level >= 3 ? warmWood : lightWood
      );
      lid.position.y = 0.735;
      tower.add(lid);

      if (level >= 2) {
        const upperTrim = new THREE.Mesh(
          new THREE.TorusGeometry(0.142, 0.011, 8, 24),
          level >= 3 ? goldTrimMat : brassAccent
        );
        upperTrim.rotation.x = Math.PI / 2;
        upperTrim.position.y = 0.715;
        tower.add(upperTrim);

        // Leuchtende Frische-LED vorne am Turm
        const ledFrame = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.016, 14),
          level >= 3 ? goldTrimMat : chromeMat
        );
        ledFrame.rotation.x = Math.PI / 2;
        ledFrame.position.set(0, 0.30, 0.139);
        tower.add(ledFrame);

        const freshLedMat = makeStatusLed('#82f7b0', '#31db7a', 1.05);
        const freshLed = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), freshLedMat);
        freshLed.position.set(0, 0.30, 0.148);
        tower.add(freshLed);
      }

      if (level >= 3) {
        // Goldene „Smart-Chef“-Zierleiste + Mini-Krone + weiches Warmlicht-Leuchten
        const chefBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.028, 0.022),
          goldTrimMat
        );
        chefBar.position.set(0, 0.352, 0.132);
        tower.add(chefBar);

        const warmGlowRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.142, 0.008, 8, 24),
          warmGlowStripMat
        );
        warmGlowRing.rotation.x = Math.PI / 2;
        warmGlowRing.position.y = 0.376;
        tower.add(warmGlowRing);

        const crown = this._buildMiniCrown(0.96);
        crown.position.y = 0.758;
        tower.add(crown);
      } else if (level === 2) {
        const brassKnob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), brassAccent);
        brassKnob.position.y = 0.772;
        tower.add(brassKnob);
      } else {
        const woodKnob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), sageTrim);
        woodKnob.position.y = 0.772;
        tower.add(woodKnob);
      }

      // -----------------------------------------------------------------------
      // RECHTS bei lokal (+0.5, 0, 0) => Welt (2.8, 0, -2.0):
      // Sprudelnder Keramik-Trinkbrunnen mit glitzerndem Wasserbecken,
      // Mittel-Auslauf, animierten Wasserwellen & hüpfenden Wassertropfen!
      // -----------------------------------------------------------------------
      const fountain = new THREE.Group();
      fountain.name = 'AutoFeederWaterFountain';
      fountain.position.set(0.5, 0.03, 0);
      station.add(fountain);

      // Gemütliches rundes Keramik-Becken
      const basinOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.272, 0.295, 0.155, 26),
        bowlGlossMat
      );
      basinOuter.position.y = 0.078;
      fountain.add(basinOuter);

      const basinWaist = new THREE.Mesh(
        new THREE.CylinderGeometry(0.286, 0.294, 0.042, 26),
        level >= 3 ? goldTrimMat : level >= 2 ? sageTrim : makePastelShell('#8bb8c9', 0.34)
      );
      basinWaist.position.y = 0.042;
      fountain.add(basinWaist);

      const basinRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.268, 0.02, 10, 28),
        level >= 3 ? goldTrimMat : level >= 2 ? brassAccent : sageTrim
      );
      basinRim.rotation.x = Math.PI / 2;
      basinRim.position.y = 0.155;
      fountain.add(basinRim);

      // Tiefer glasierter Innenboden
      const basinFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.242, 0.236, 0.025, 22),
        new THREE.MeshStandardMaterial({ color: '#265672', roughness: 0.38, metalness: 0.06 })
      );
      basinFloor.position.y = 0.10;
      fountain.add(basinFloor);

      // Glitzerndes Live-Wasserbecken (this._autoFeederWaterFill)
      const waterMat = new THREE.MeshStandardMaterial({
        color: '#7ee0ff',
        emissive: '#1e7ba1',
        emissiveIntensity: level >= 3 ? 0.38 : 0.24,
        transparent: true,
        opacity: 0.86,
        roughness: 0.07,
        metalness: 0.14
      });
      const waterFillMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.244, 0.24, 0.022, 24),
        waterMat
      );
      waterFillMesh.name = 'AutoFeederWaterFill';
      waterFillMesh.position.y = 0.146;
      fountain.add(waterFillMesh);
      animData.waterFill = waterFillMesh;

      // Sprudelnder Mittel-Auslauf (Keramik-Blüten-Säule / Chrom-Kuppel)
      const spoutStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.056, 0.135, 16),
        level >= 2 ? chromeMat : bowlGlossMat
      );
      spoutStem.position.y = 0.16;
      fountain.add(spoutStem);

      const spoutCrown = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
        level >= 3 ? goldTrimMat : level >= 2 ? chromeMat : sageTrim
      );
      spoutCrown.position.y = 0.215;
      fountain.add(spoutCrown);

      // 3 feine kristallklare Wasserbögen vom Mittel-Auslauf ins Becken
      animData.waterArcs = [];
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + 0.35;
        const arcMat = new THREE.MeshStandardMaterial({
          color: '#b8f2ff',
          emissive: '#58c9eb',
          emissiveIntensity: 0.38,
          transparent: true,
          opacity: 0.76,
          roughness: 0.06
        });
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0085, 8, 14, Math.PI), arcMat);
        arc.position.set(Math.cos(ang) * 0.058, 0.168, Math.sin(ang) * 0.058);
        arc.rotation.y = -ang;
        fountain.add(arc);
        animData.waterArcs.push({ mesh: arc, mat: arcMat, phaseOffset: i * 0.33 });
      }

      // 2 phasenversetzte animierte Wasserwellen-Ringe auf der Wasseroberfläche
      animData.waterRipples = [];
      for (let r = 0; r < 2; r++) {
        const rippleMat = new THREE.MeshBasicMaterial({
          color: '#e8fcff',
          transparent: true,
          opacity: 0.68,
          depthWrite: false
        });
        const ripple = new THREE.Mesh(new THREE.RingGeometry(0.068, 0.084, 24), rippleMat);
        ripple.rotation.x = -Math.PI / 2;
        ripple.position.y = 0.16;
        fountain.add(ripple);
        animData.waterRipples.push({ mesh: ripple, mat: rippleMat, phaseOffset: r * 0.5 });
      }

      // 3 hüpfende glitzernde Wassertropfen rund um die Sprudel-Kuppel
      animData.waterDrops = [];
      const dropGeo = new THREE.SphereGeometry(0.017, 10, 8);
      for (let d = 0; d < 3; d++) {
        const dropMat = new THREE.MeshStandardMaterial({
          color: '#c7f5ff',
          emissive: '#6ad5f5',
          emissiveIntensity: 0.52,
          transparent: true,
          opacity: 0.9,
          roughness: 0.05
        });
        const drop = new THREE.Mesh(dropGeo, dropMat);
        const angle = (d / 3) * Math.PI * 2 + 0.5;
        drop.position.set(Math.cos(angle) * 0.045, 0.25, Math.sin(angle) * 0.045);
        fountain.add(drop);
        animData.waterDrops.push({
          mesh: drop,
          angle,
          radius: d === 0 ? 0.015 : 0.055,
          baseY: d === 0 ? 0.245 : 0.21,
          hopAmp: d === 0 ? 0.052 : 0.042,
          phaseOffset: d * 1.15
        });
      }

      // Filter-Aufsatz & Frische-LED hinten am Trinkbrunnen (ab St. 2)
      if (level >= 2) {
        const filterPod = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.12, 0.085),
          creamShell
        );
        filterPod.position.set(0, 0.075, -0.295);
        fountain.add(filterPod);

        const aquaLedMat = makeStatusLed('#80f2ff', '#2bc7e8', 0.95);
        const aquaLed = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), aquaLedMat);
        aquaLed.position.set(0, 0.115, -0.252);
        fountain.add(aquaLed);
      }

      // St. 3: Weiches Warmlicht-Leuchten unter der gesamten Smart-Chef-Station
      if (level >= 3) {
        const warmRingFountain = new THREE.Mesh(
          new THREE.TorusGeometry(0.285, 0.008, 8, 26),
          warmGlowStripMat
        );
        warmRingFountain.rotation.x = Math.PI / 2;
        warmRingFountain.position.y = 0.018;
        fountain.add(warmRingFountain);

        const warmRingBowl = new THREE.Mesh(
          new THREE.TorusGeometry(0.272, 0.008, 8, 26),
          warmGlowStripMat
        );
        warmRingBowl.rotation.x = Math.PI / 2;
        warmRingBowl.position.y = 0.018;
        foodBowl.add(warmRingBowl);

        const auraFood = this._buildGlowAuraDisc(0.42, '#ffe39c', 0.26);
        auraFood.mesh.position.set(-0.5, 0.011, -0.05);
        station.add(auraFood.mesh);
        animData.auraMats.push(auraFood);

        const auraWater = this._buildGlowAuraDisc(0.42, '#ffe39c', 0.24);
        auraWater.mesh.position.set(0.5, 0.011, 0);
        station.add(auraWater.mesh);
        animData.auraMats.push(auraWater);
      }
    } else if (machineId === 'selfCleanLitter') {
      // 2. Super-Kastenkistl „CleanBox Pro“ (ersetzt das klassische Katzenklo sauber!)
      const domeCream = makePastelShell(level >= 3 ? '#fbf4e8' : '#f4ecde', 0.34);
      const domeMint = makePastelShell(level >= 2 ? '#8bc2b5' : '#a2cdc2', 0.4);

      // Weiche Filz-Vorlegematte vor dem Einstieg
      const matShape = createRoundedRectShape(0.62, 0.32, 0.11);
      const matGeo = new THREE.ExtrudeGeometry(matShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.01,
        bevelSegments: 2
      });
      matGeo.rotateX(Math.PI / 2);
      const catchMat = new THREE.Mesh(matGeo, makeFeltColor('#e6d7c1', 0.95));
      catchMat.position.set(0, 0.018, 0.34);
      animRoot.add(catchMat);

      // Solider abgerundeter Sockel
      const baseDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.33, 0.16, 24), domeMint);
      baseDrum.position.y = 0.08;
      animRoot.add(baseDrum);

      // Gemütliche runde Smart-Kuppel
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.325, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
        domeCream
      );
      dome.scale.set(1.02, 1.06, 0.98);
      dome.position.y = 0.16;
      animRoot.add(dome);

      // Äquator-Ring (ab St. 2 glänzend verchromt / Messing)
      const waistRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.322, 0.018, 10, 28),
        level >= 2 ? chromeMat : domeMint
      );
      waistRing.rotation.x = Math.PI / 2;
      waistRing.position.y = 0.165;
      animRoot.add(waistRing);

      // Einstiegsbogen vorne mit dunklem gemütlichen Innenraum & kleiner Trittstufe
      const portalRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.145, 0.022, 10, 22, Math.PI),
        domeCream
      );
      portalRim.position.set(0, 0.165, 0.275);
      animRoot.add(portalRim);

      const portalRecess = new THREE.Mesh(
        new THREE.CircleGeometry(0.14, 18),
        new THREE.MeshStandardMaterial({ color: '#2b2421', roughness: 0.95 })
      );
      portalRecess.position.set(0, 0.19, 0.268);
      animRoot.add(portalRecess);

      const stepLip = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.02, 0.21, 6, 10),
        level >= 2 ? brassAccent : domeMint
      );
      stepLip.rotation.z = Math.PI / 2;
      stepLip.position.set(0, 0.075, 0.305);
      animRoot.add(stepLip);

      // Sanft leuchtender grüner Status-Ring um den Einstiegsbogen
      const statusRingMat = makeStatusLed('#7bf5a8', '#2be07a', level >= 2 ? 1.15 : 0.85);
      const statusRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.162, 0.011, 8, 24, Math.PI),
        statusRingMat
      );
      statusRing.position.set(0, 0.165, 0.288);
      animRoot.add(statusRing);

      // Rotierender Clean-Akzent oben auf der Kuppel (Frische-Rotor)
      const cleanHub = new THREE.Group();
      cleanHub.position.set(0, 0.505, -0.01);
      animRoot.add(cleanHub);

      const ventBezel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.11, 0.032, 18),
        level >= 2 ? chromeMat : domeMint
      );
      cleanHub.add(ventBezel);

      const cleanRotor = new THREE.Group();
      cleanRotor.position.y = 0.02;
      cleanHub.add(cleanRotor);

      const rotorRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.009, 8, 20),
        statusRingMat
      );
      rotorRing.rotation.x = Math.PI / 2;
      cleanRotor.add(rotorRing);

      const vaneMat = level >= 2 ? brassAccent : domeCream;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const vane = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.048, 4, 8), vaneMat);
        vane.rotation.z = Math.PI / 2;
        vane.rotation.y = a;
        vane.position.set(Math.cos(a) * 0.032, 0.004, Math.sin(a) * 0.032);
        cleanRotor.add(vane);
      }
      animData.rotors.push({ obj: cleanRotor, speed: level >= 3 ? 2.1 : 1.35 });

      if (level >= 2) {
        // Aktivkohle-Seiten-Badges
        for (const side of [-1, 1]) {
          const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.014, 12), chromeMat);
          badge.rotation.z = Math.PI / 2;
          badge.position.set(side * 0.315, 0.25, 0.02);
          animRoot.add(badge);
        }
      }

      if (level >= 3) {
        // St. 3: Spa-Krönchen + kleine Lavendelzweige + sanfter Spa-Glow!
        const crown = this._buildMiniCrown(0.75);
        crown.position.set(0, 0.032, 0);
        cleanHub.add(crown);

        const lavStemMat = new THREE.MeshStandardMaterial({ color: '#6b9460', roughness: 0.85 });
        const lavBloomMat = makeFeltColor('#b88ce6', 0.82);
        for (let s = 0; s < 2; s++) {
          const sprig = new THREE.Group();
          sprig.position.set(0.24 + s * 0.035, 0.16, 0.16 - s * 0.03);
          sprig.rotation.set(0.15, 0.2, -0.28 - s * 0.16);
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.15, 6), lavStemMat);
          stem.position.y = 0.075;
          sprig.add(stem);
          for (let b = 0; b < 4; b++) {
            const bud = new THREE.Mesh(new THREE.SphereGeometry(0.015 - b * 0.0015, 7, 6), lavBloomMat);
            bud.position.set(((b % 2) - 0.5) * 0.014, 0.095 + b * 0.022, 0);
            sprig.add(bud);
          }
          animRoot.add(sprig);
        }

        const aura = this._buildGlowAuraDisc(0.42, '#c8f5d4', 0.26);
        animRoot.add(aura.mesh);
        animData.auraMats.push(aura);
      }
    } else if (machineId === 'roboVac') {
      // 3. Saug- & Wischroboter „Brummi“ (r ≈ 0.34, h ≈ 0.12, Front zeigt nach +Z!)
      const chassis = new THREE.Group();
      animRoot.add(chassis);
      animData.chassis = chassis;

      const rubberMat = new THREE.MeshStandardMaterial({ color: '#4c5259', roughness: 0.85 });
      const tealBodyMat = makePastelShell(level >= 3 ? '#6ec4bd' : '#7accc4', 0.36);
      const creamTopMat = makePastelShell('#faf1e2', 0.32);

      // Unterer Soft-Bumper-Ring
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.334, 0.042, 26), rubberMat);
      skirt.position.y = 0.024;
      chassis.add(skirt);

      // Haupt-Korpus in Pastell-Türkis
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.328, 0.342, 0.068, 26), tealBodyMat);
      body.position.y = 0.072;
      chassis.add(body);

      // Cremefarbener Oberdeckel
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.278, 0.312, 0.024, 24), creamTopMat);
      topCap.position.y = 0.112;
      chassis.add(topCap);

      // Ab St. 2: verchromte/goldene Zierleiste + Wischmopp-Pad hinten
      if (level >= 2) {
        const trim = new THREE.Mesh(new THREE.TorusGeometry(0.328, 0.012, 8, 28), chromeMat);
        trim.rotation.x = Math.PI / 2;
        trim.position.y = 0.098;
        chassis.add(trim);

        const mopPad = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.23, 0.018, 18, 1, false, Math.PI * 0.65, Math.PI * 0.7),
          makeFeltColor('#a8d8e6', 0.96)
        );
        mopPad.position.set(0, 0.01, -0.09);
        chassis.add(mopPad);
      }

      // Leuchtender Status-LED-Ring auf der Oberseite
      const ledMat = new THREE.MeshStandardMaterial({
        color: '#88ffd0',
        emissive: '#34e89e',
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.1
      });
      animData.ledMat = ledMat;
      animData.statusMats.push({ mat: ledMat, base: 0.85 });

      const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.014, 10, 28), ledMat);
      ledRing.rotation.x = Math.PI / 2;
      ledRing.position.y = 0.125;
      chassis.add(ledRing);

      // St. 3: kleines goldenes Kuschel-Kissen-Pad oben drauf („Katzen-Taxi Deluxe“)!
      if (level >= 3) {
        const padMat = makeFeltColor('#f0c96e', 0.92);
        const cushionPad = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.235, 0.048, 22), padMat);
        cushionPad.position.y = 0.146;
        chassis.add(cushionPad);

        const cushionTuft = new THREE.Mesh(
          new THREE.SphereGeometry(0.215, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
          makeFeltColor('#f7d988', 0.94)
        );
        cushionTuft.scale.set(1, 0.28, 1);
        cushionTuft.position.y = 0.162;
        chassis.add(cushionTuft);

        const piping = new THREE.Mesh(new THREE.TorusGeometry(0.224, 0.012, 8, 24), brassAccent);
        piping.rotation.x = Math.PI / 2;
        piping.position.y = 0.165;
        chassis.add(piping);

        const miniCrown = this._buildMiniCrown(0.68);
        miniCrown.position.set(0, 0.172, -0.155);
        miniCrown.rotation.x = -0.18;
        chassis.add(miniCrown);

        const aura = this._buildGlowAuraDisc(0.41, '#ffe49e', 0.24);
        aura.mesh.position.y = 0.004;
        chassis.add(aura.mesh);
        animData.auraMats.push(aura);
      } else {
        const centerBtn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.044, 0.048, 0.014, 14),
          level >= 2 ? brassAccent : tealBodyMat
        );
        centerBtn.position.y = 0.128;
        chassis.add(centerBtn);
      }

      // 2 drehende kleine Seitenbürstchen vorne links & rechts
      const buildSideBrush = (side) => {
        const brush = new THREE.Group();
        brush.position.set(side * 0.255, 0.015, 0.225);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 10), rubberMat);
        brush.add(hub);
        const bristleMat = new THREE.MeshStandardMaterial({
          color: level >= 2 ? '#f5b858' : '#f2dfba',
          roughness: 0.78
        });
        for (let b = 0; b < 3; b++) {
          const a = (b / 3) * Math.PI * 2;
          const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.082, 4, 6), bristleMat);
          arm.rotation.z = Math.PI / 2;
          arm.rotation.y = a;
          arm.position.set(Math.cos(a) * 0.052, 0, Math.sin(a) * 0.052);
          brush.add(arm);
        }
        return brush;
      };
      const brushL = buildSideBrush(-1);
      const brushR = buildSideBrush(1);
      chassis.add(brushL, brushR);
      animData.brushL = brushL;
      animData.brushR = brushR;

      // 2 riesig niedliche Wackel-Äuglein vorne (+Z) + rosa Bäckchen!
      const scleraMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.18, metalness: 0.04 });
      const pupilMat = new THREE.MeshStandardMaterial({ color: '#1b1d24', roughness: 0.12, metalness: 0.08 });
      const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const blushMat = makeFeltColor('#f4a2a0', 0.92);

      const pupils = [];
      for (const side of [-1, 1]) {
        const eyeGroup = new THREE.Group();
        eyeGroup.position.set(side * 0.095, 0.118, 0.258);
        eyeGroup.rotation.x = -0.28;
        eyeGroup.rotation.y = side * 0.22;

        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), scleraMat);
        sclera.scale.set(1.0, 1.04, 0.62);
        eyeGroup.add(sclera);

        const pupil = new THREE.Group();
        pupil.position.set(0, -0.004, 0.029);
        const pupilDot = new THREE.Mesh(new THREE.SphereGeometry(0.029, 12, 10), pupilMat);
        pupilDot.scale.set(1.0, 1.0, 0.55);
        const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), glintMat);
        catchlight.position.set(0.01, 0.011, 0.013);
        pupil.add(pupilDot, catchlight);
        eyeGroup.add(pupil);
        pupils.push(pupil);

        chassis.add(eyeGroup);

        // Süßes rosa Filz-Bäckchen
        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), blushMat);
        blush.scale.set(1.2, 0.72, 0.35);
        blush.position.set(side * 0.175, 0.075, 0.292);
        blush.rotation.y = side * 0.45;
        chassis.add(blush);
      }
      animData.pupilL = pupils[0];
      animData.pupilR = pupils[1];

      // Freundliches kleines Lächeln vorne am Bumper
      const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.042, 0.006, 6, 14, Math.PI),
        new THREE.MeshStandardMaterial({ color: '#42332a', roughness: 0.7 })
      );
      smile.rotation.z = Math.PI;
      smile.position.set(0, 0.068, 0.336);
      chassis.add(smile);
    } else if (machineId === 'groomingArch') {
      // 4. Wellness-Bürstenbogen „Flausch-Spa“ (living, x: -8.15, z: 0.95)
      const woodMat = this.sharedMaterials.woodWarm;
      const feltBaseMat = makeFeltColor(level >= 3 ? '#e4daf0' : '#eadbc4', 0.95);
      const bristleBaseMat = makeFeltColor(level >= 3 ? '#d9c2ed' : '#f2dfca', 0.96);

      // Abgerundete gemütliche Filz-Matte auf flachem Holzsockel
      const baseShape = createRoundedRectShape(0.76, 0.48, 0.18);
      const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.026,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.012,
        bevelSegments: 2
      });
      baseGeo.rotateX(Math.PI / 2);
      const baseWood = new THREE.Mesh(baseGeo, woodMat);
      baseWood.position.y = 0.032;
      animRoot.add(baseWood);

      const feltShape = createRoundedRectShape(0.68, 0.41, 0.15);
      const feltGeo = new THREE.ExtrudeGeometry(feltShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.008,
        bevelSegments: 2
      });
      feltGeo.rotateX(Math.PI / 2);
      const feltMat = new THREE.Mesh(feltGeo, feltBaseMat);
      feltMat.position.y = 0.048;
      animRoot.add(feltMat);

      // Zwei kleine Holz-Sockelklötze links & rechts für den Bogen
      for (const side of [-1, 1]) {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 0.085, 14), woodMat);
        foot.position.set(side * 0.31, 0.082, 0);
        animRoot.add(foot);
        if (level >= 2) {
          const collar = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.01, 8, 16), chromeMat);
          collar.rotation.x = Math.PI / 2;
          collar.position.set(side * 0.31, 0.122, 0);
          animRoot.add(collar);
        }
      }

      // Stabiler geschwungener Holz-Bogen
      const woodArch = new THREE.Mesh(
        new THREE.TorusGeometry(0.31, 0.032, 12, 26, Math.PI),
        woodMat
      );
      woodArch.position.y = 0.12;
      animRoot.add(woodArch);

      // Weiche halbrunde Bürsten-Rolle innen im Bogen + fühlbare Borsten-Noppen
      const brushArch = new THREE.Mesh(
        new THREE.TorusGeometry(0.258, 0.046, 12, 26, Math.PI),
        bristleBaseMat
      );
      brushArch.position.y = 0.12;
      animRoot.add(brushArch);

      const tuftMat = makeFeltColor(level >= 3 ? '#f4e8ff' : '#fff5e6', 0.94);
      const tuftGeo = new THREE.CapsuleGeometry(0.013, 0.022, 4, 6);
      const tuftCount = 13;
      for (let i = 0; i < tuftCount; i++) {
        const a = 0.16 + (i / (tuftCount - 1)) * (Math.PI - 0.32);
        const r = 0.215;
        const tuft = new THREE.Mesh(tuftGeo, tuftMat);
        tuft.position.set(Math.cos(a) * r, 0.12 + Math.sin(a) * r, 0);
        tuft.rotation.z = a + Math.PI / 2;
        animRoot.add(tuft);
      }

      // Kleines schaukelndes Wohlfühl-Pompom unter dem Bogen-Scheitel
      const swayPivot = new THREE.Group();
      swayPivot.position.set(0, 0.355, 0.055);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.07, 6), this.sharedMaterials.sisal);
      cord.position.y = -0.035;
      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 8),
        makeFeltColor(level >= 3 ? '#c69df0' : '#f2a885', 0.92)
      );
      pom.position.y = -0.075;
      swayPivot.add(cord, pom);
      animRoot.add(swayPivot);
      animData.swayPivots.push({ pivot: swayPivot, amp: 0.08, freq: 2.1 });

      if (level >= 2) {
        const ledMat = makeStatusLed('#c8f7d4', '#5fe896', 0.95);
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), ledMat);
        led.position.set(0.31, 0.09, 0.058);
        animRoot.add(led);

        const brassBand = new THREE.Mesh(
          new THREE.TorusGeometry(0.342, 0.008, 8, 24, Math.PI),
          brassAccent
        );
        brassBand.position.y = 0.12;
        animRoot.add(brassBand);
      }

      if (level >= 3) {
        // St. 3: Zarter Lavendel-/Spa-Glanz & goldene Wellness-Krone!
        const lavMat = makeFeltColor('#b789eb', 0.8);
        const leafMat = makeFeltColor('#7cb372', 0.85);
        for (let i = 0; i < 7; i++) {
          const a = 0.35 + (i / 6) * (Math.PI - 0.7);
          const gx = Math.cos(a) * 0.342;
          const gy = 0.12 + Math.sin(a) * 0.342;
          const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), lavMat);
          blossom.position.set(gx, gy, 0.026);
          animRoot.add(blossom);
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.018, 7, 5), leafMat);
          leaf.scale.set(1.5, 0.55, 0.8);
          leaf.position.set(gx * 0.96, gy + 0.012, -0.022);
          leaf.rotation.z = a;
          animRoot.add(leaf);
        }

        const crown = this._buildMiniCrown(0.8);
        crown.position.set(0, 0.465, 0);
        animRoot.add(crown);

        const aura = this._buildGlowAuraDisc(0.42, '#d8b8ff', 0.28);
        animRoot.add(aura.mesh);
        animData.auraMats.push(aura);
      }
    } else if (machineId === 'autoBallLauncher') {
      // 5. Garten-Ballwerfer „Wurf-O-Mat“ (garden, x: 8.65, z: -1.15)
      const greenBodyMat = makePastelShell(level >= 3 ? '#5ca864' : '#6cb070', 0.42);
      const orangeAccentMat = makePastelShell('#f28b44', 0.38);
      const creamPanelMat = makePastelShell('#faf1e2', 0.4);

      // Standfester abgerundeter Garten-Sockel
      const baseShape = createRoundedRectShape(0.46, 0.44, 0.12);
      const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.012,
        bevelSegments: 2
      });
      baseGeo.rotateX(Math.PI / 2);
      const plinth = new THREE.Mesh(baseGeo, this.sharedMaterials.woodWarm);
      plinth.position.y = 0.055;
      animRoot.add(plinth);

      // Fröhliches abgerundetes Gehäuse
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.215, 0.31, 18), greenBodyMat);
      housing.position.set(0, 0.21, -0.02);
      animRoot.add(housing);

      const frontFace = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 18), creamPanelMat);
      frontFace.rotation.x = Math.PI / 2;
      frontFace.position.set(0, 0.20, 0.17);
      animRoot.add(frontFace);

      // Schräges Abschussrohr nach vorne-oben (+Z, +Y)
      const barrelPivot = new THREE.Group();
      barrelPivot.position.set(0, 0.24, 0.08);
      barrelPivot.rotation.x = 0.72; // ~41° nach oben-vorne geneigt
      animRoot.add(barrelPivot);

      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.098, 0.32, 18),
        orangeAccentMat
      );
      barrel.position.y = 0.15;
      barrelPivot.add(barrel);

      const muzzle = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.018, 10, 20),
        level >= 2 ? chromeMat : creamPanelMat
      );
      muzzle.rotation.x = Math.PI / 2;
      muzzle.position.y = 0.305;
      barrelPivot.add(muzzle);

      const bore = new THREE.Mesh(
        new THREE.CircleGeometry(0.076, 16),
        new THREE.MeshStandardMaterial({ color: '#2b241f', roughness: 0.92 })
      );
      bore.rotation.x = -Math.PI / 2;
      bore.position.y = 0.304;
      barrelPivot.add(bore);

      // Bereitliegender Tennisball im Abschussrohr
      const tennisMat = makeFeltColor('#d8eb46', 0.88);
      const readyBall = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), tennisMat);
      readyBall.position.y = 0.26;
      barrelPivot.add(readyBall);

      // Kleiner Ball-Korb oben auf dem Gehäuse
      const hopper = new THREE.Group();
      hopper.position.set(0, 0.365, -0.04);
      animRoot.add(hopper);

      const basketWall = new THREE.Mesh(
        new THREE.CylinderGeometry(0.165, 0.115, 0.14, 16, 1, true),
        new THREE.MeshStandardMaterial({
          color: level >= 2 ? '#e5b84b' : '#f28b44',
          roughness: 0.45,
          metalness: level >= 2 ? 0.55 : 0.05,
          side: THREE.DoubleSide
        })
      );
      basketWall.position.y = 0.07;
      hopper.add(basketWall);

      const basketRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.165, 0.014, 8, 20),
        level >= 2 ? brassAccent : creamPanelMat
      );
      basketRim.rotation.x = Math.PI / 2;
      basketRim.position.y = 0.14;
      hopper.add(basketRim);

      // Bälle im Korb (St. 3: bunte Konfetti-Farben!)
      const ballColors = level >= 3
        ? ['#d8eb46', '#ff829c', '#6ecaf5', '#ffd159', '#9ef086']
        : ['#d8eb46', '#cde63e', '#e2f05b', '#d8eb46'];
      const ballCount = level >= 2 ? 5 : 3;
      const ballPositions = [
        [-0.055, 0.085, 0.03],
        [0.055, 0.085, 0.025],
        [0.0, 0.088, -0.055],
        [-0.035, 0.148, -0.01],
        [0.042, 0.146, 0.015]
      ];
      for (let i = 0; i < ballCount; i++) {
        const bp = ballPositions[i];
        const bMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.05, 10, 8),
          makeFeltColor(ballColors[i % ballColors.length], 0.88)
        );
        bMesh.position.set(bp[0], bp[1], bp[2]);
        hopper.add(bMesh);
      }

      // Status-Lämpchen seitlich/oben
      const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.06, 8), chromeMat);
      lampStem.position.set(-0.18, 0.37, 0.06);
      animRoot.add(lampStem);

      const ledMat = makeStatusLed('#a8ff78', '#52e84a', level >= 2 ? 1.1 : 0.8);
      const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), ledMat);
      lampBulb.position.set(-0.18, 0.415, 0.06);
      animRoot.add(lampBulb);

      if (level >= 2) {
        // Verchromte Seiten-Spannringe + zweites Status-Lämpchen
        for (const side of [-1, 1]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 8, 16), chromeMat);
          ring.rotation.y = Math.PI / 2;
          ring.position.set(side * 0.205, 0.21, -0.01);
          animRoot.add(ring);
        }
        const led2 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), makeStatusLed('#ffd66b', '#ffaa2b', 0.95));
        led2.position.set(0.18, 0.39, 0.06);
        animRoot.add(led2);
      }

      if (level >= 3) {
        const crown = this._buildMiniCrown(0.88);
        crown.position.set(0, 0.56, -0.04);
        animRoot.add(crown);

        const aura = this._buildGlowAuraDisc(0.38, '#ffe07d', 0.26);
        animRoot.add(aura.mesh);
        animData.auraMats.push(aura);
      }
    } else if (machineId === 'wellnessStation') {
      // 6. Kräuter- & Vitamin-Wellnessbar (kitchen, x: 5.15, z: -1.35)
      const woodWarm = this.sharedMaterials.woodWarm;
      const woodLight = this.sharedMaterials.woodLight;

      // Schlanker gedrechselter Holzsockel (kompakte Standfläche r = 0.21)
      const footDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.215, 0.052, 20), woodWarm);
      footDisc.position.y = 0.026;
      animRoot.add(footDisc);

      const pedestalCol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.28, 18), woodLight);
      pedestalCol.position.y = 0.185;
      animRoot.add(pedestalCol);

      const waistCollar = new THREE.Mesh(
        new THREE.TorusGeometry(0.12, 0.015, 8, 20),
        level >= 2 ? brassAccent : woodWarm
      );
      waistCollar.rotation.x = Math.PI / 2;
      waistCollar.position.y = 0.185;
      animRoot.add(waistCollar);

      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.195, 0.044, 20), woodWarm);
      tableTop.position.y = 0.345;
      animRoot.add(tableTop);

      // Kleines grünes Wellness-Blatt-Emblem vorne am Sockel
      const emblem = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 8),
        makeFeltColor('#7bc47f', 0.85)
      );
      emblem.scale.set(1.1, 1.1, 0.38);
      emblem.position.set(0, 0.24, 0.125);
      animRoot.add(emblem);

      if (level >= 2) {
        const rail = new THREE.Mesh(new THREE.TorusGeometry(0.198, 0.009, 8, 24), brassAccent);
        rail.rotation.x = Math.PI / 2;
        rail.position.y = 0.385;
        animRoot.add(rail);
      }

      // Leuchtendes Kräuter-Diffusor-Glas in der Mitte des Holzsockels
      const diffuserBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.105, 0.048, 18),
        this.sharedMaterials.ceramicCream
      );
      diffuserBase.position.y = 0.39;
      animRoot.add(diffuserBase);

      // Leuchtender Kräuter-Kern (sanftes goldenes Licht!)
      const herbGlowMat = new THREE.MeshStandardMaterial({
        color: '#ffe694',
        emissive: '#ffbf47',
        emissiveIntensity: level >= 3 ? 1.25 : 0.78,
        roughness: 0.22,
        metalness: 0.05
      });
      animData.glowMats.push({ mat: herbGlowMat, base: level >= 3 ? 1.25 : 0.78 });

      const essenceCore = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.14, 16), herbGlowMat);
      essenceCore.position.y = 0.485;
      animRoot.add(essenceCore);

      const essenceOrb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), herbGlowMat);
      essenceOrb.position.y = 0.565;
      animRoot.add(essenceOrb);

      // Glasglocke rund um den Diffusor
      const bellGlassMat = new THREE.MeshStandardMaterial({
        color: '#fff9e8',
        transparent: true,
        opacity: 0.38,
        roughness: 0.08,
        metalness: 0.12,
        depthWrite: false
      });
      const bellCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.18, 18), bellGlassMat);
      bellCyl.position.y = 0.505;
      animRoot.add(bellCyl);

      const bellDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.092, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        bellGlassMat
      );
      bellDome.position.y = 0.595;
      animRoot.add(bellDome);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.04, 0.034, 12),
        level >= 2 ? brassAccent : woodWarm
      );
      cap.position.y = 0.695;
      animRoot.add(cap);

      // Frische Minzblättchen rund um den Diffusor
      const mintMatA = makeFeltColor('#5fb86d', 0.84);
      const mintMatB = makeFeltColor('#7fd482', 0.84);
      const leafGeo = new THREE.SphereGeometry(0.036, 8, 6);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? mintMatA : mintMatB);
        leaf.scale.set(1.45, 0.36, 0.78);
        leaf.position.set(Math.cos(a) * 0.125, 0.398 + (i % 2) * 0.018, Math.sin(a) * 0.125);
        leaf.rotation.set(0.28, -a, 0.35);
        animRoot.add(leaf);
      }

      // Zwei kleine Vitamin-Fläschchen am Rand der Wellnessbar
      const vialColors = ['#f5a673', '#8ad6c7'];
      for (let v = 0; v < 2; v++) {
        const vx = v === 0 ? -0.135 : 0.135;
        const vz = 0.08;
        const vial = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.022, 0.075, 10),
          makePastelShell(vialColors[v], 0.24)
        );
        vial.position.set(vx, 0.405, vz);
        const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.018, 8), woodWarm);
        cork.position.set(vx, 0.448, vz);
        animRoot.add(vial, cork);
      }

      if (level >= 2) {
        const ledMat = makeStatusLed('#a5ffbc', '#4ce07c', 0.95);
        const statusDot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), ledMat);
        statusDot.position.set(0, 0.392, 0.106);
        animRoot.add(statusDot);
      }

      if (level >= 3) {
        // St. 3: Goldene Dr.-Sonnenschein-Krone + schwebender goldener Aura-Ring + Kamillenblüten!
        const crown = this._buildMiniCrown(0.76);
        crown.position.y = 0.71;
        animRoot.add(crown);

        const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.008, 8, 26), brassAccent);
        haloRing.rotation.x = Math.PI / 2 + 0.24;
        haloRing.position.y = 0.61;
        animRoot.add(haloRing);
        animData.rotors.push({ obj: haloRing, speed: 1.15 });

        const petalMat = new THREE.MeshStandardMaterial({ color: '#fffdf2', roughness: 0.65 });
        const coreMat = new THREE.MeshStandardMaterial({ color: '#f5c242', roughness: 0.45 });
        for (let f = 0; f < 3; f++) {
          const fa = f * 2.1 + 0.5;
          const fx = Math.cos(fa) * 0.145;
          const fz = Math.sin(fa) * 0.145;
          const flower = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), petalMat);
          flower.scale.set(1.2, 0.5, 1.2);
          flower.position.set(fx, 0.425, fz);
          const fCore = new THREE.Mesh(new THREE.SphereGeometry(0.01, 7, 6), coreMat);
          fCore.position.set(fx, 0.432, fz);
          animRoot.add(flower, fCore);
        }

        const aura = this._buildGlowAuraDisc(0.34, '#ffe182', 0.32);
        animRoot.add(aura.mesh);
        animData.auraMats.push(aura);
      }
    }

    setShadows(outer, true, true);
    return { group: outer, animRoot, animData };
  }

  syncMachines(machinesObj = {}) {
    const state = machinesObj && typeof machinesObj === 'object' ? machinesObj : {};
    const sharedSet = new Set(Object.values(this.sharedMaterials));

    for (const def of SMART_MACHINES) {
      const targetLevel = Math.max(0, Math.min(3, Math.floor(Number(state[def.id]) || 0)));
      const existing = this._machineNodes.get(def.id);
      const currentLevel = existing ? existing.level : 0;

      if (currentLevel === targetLevel) {
        continue;
      }

      let preservedPos = null;
      let preservedYaw = null;
      if (existing) {
        if (def.id === 'roboVac' && existing.group) {
          preservedPos = existing.group.position.clone();
          preservedYaw = existing.group.rotation.y;
        }
        this.machinesGroup.remove(existing.group);
        disposeObject3D(existing.group, sharedSet);
        this._machineNodes.delete(def.id);
        this._machinePulseTimers.delete(def.id);
        if (def.id === 'roboVac') {
          this._roboVacNode = null;
        }
        if (def.id === 'autoFeeder') {
          this._autoFeederFoodFill = null;
          this._autoFeederWaterFill = null;
        }
      }

      if (targetLevel >= 1) {
        const { group, animRoot, animData } = this._createSmartMachineModel(def.id, targetLevel);

        if (def.id === 'autoFeeder') {
          // Exakt mittig über den alten Napf-Positionen (1.8, -2.0) & (2.8, -2.0) platzieren
          group.position.set(def.x ?? 2.3, ROOMS[def.room]?.floorY ?? 0, def.z ?? -2.0);
        } else if (def.id === 'selfCleanLitter') {
          // Exakt an der bestehenden Katzenklo-Position ausrichten und leicht in die Küche öffnen
          const lx = this.litterGroup ? this.litterGroup.position.x : def.x;
          const ly = this.litterGroup ? this.litterGroup.position.y : (ROOMS[def.room]?.floorY ?? 0);
          const lz = this.litterGroup ? this.litterGroup.position.z : def.z;
          group.position.set(lx, ly, lz);
          group.rotation.y = -0.36;
        } else if (def.id === 'roboVac') {
          if (preservedPos) {
            group.position.copy(preservedPos);
            group.position.y = 0.02;
            group.rotation.y = preservedYaw ?? 0;
          } else {
            group.position.set(def.x ?? 1.15, 0.02, def.z ?? 0.65);
            group.rotation.y = 0.25;
          }
        } else if (def.id === 'autoBallLauncher') {
          group.position.set(def.x ?? 8.65, ROOMS[def.room]?.floorY ?? 0, def.z ?? -1.15);
          group.rotation.y = 0.62;
        } else {
          group.position.set(def.x ?? 0, ROOMS[def.room]?.floorY ?? 0, def.z ?? 0);
        }

        const tierMeta = def.tiers?.find((t) => t.level === targetLevel) || def.tiers?.[targetLevel - 1];
        const tierLabel = tierMeta?.name ? ` · ${tierMeta.name}` : '';
        const perkSuffix = tierMeta?.perk ? ` — ${tierMeta.perk}` : '';
        const roomLabel = def.id === 'selfCleanLitter'
          ? (ROOMS.kitchen?.name || 'Küche')
          : (ROOMS[def.room]?.name || 'Haus');

        const tagPayload = {
          machineId: def.id,
          machineLevel: targetLevel,
          hoverInfo: {
            id: `machine_${def.id}`,
            machineId: def.id,
            level: targetLevel,
            icon: def.icon || '⚙️',
            title: `${def.name} (St. ${targetLevel}/3)`,
            category: `Smart-Helfer · ${roomLabel}${tierLabel}`,
            desc: `${def.desc}${perkSuffix}`
          }
        };
        if (def.id === 'autoFeeder') {
          tagPayload.interact = 'bowl';
          tagPayload.hoverInfo.interact = 'bowl';
        }
        if (def.id === 'selfCleanLitter') {
          tagPayload.interact = 'litter';
          tagPayload.hoverInfo.interact = 'litter';
        }
        tagTree(group, tagPayload);

        this.machinesGroup.add(group);
        const node = {
          id: def.id,
          level: targetLevel,
          group,
          animRoot,
          animData,
          meta: def
        };
        this._machineNodes.set(def.id, node);
        if (def.id === 'roboVac') {
          this._roboVacNode = node;
        }
        if (def.id === 'autoFeeder') {
          this._autoFeederFoodFill = animData.foodFill || null;
          this._autoFeederWaterFill = animData.waterFill || null;
        }
      }
    }

    // Klassische Futter- & Wasserschüsseln sauber ausblenden solange Küche gesperrt oder autoFeeder >= 1, sonst wieder zeigen
    if (this.bowlsGroup) {
      this.bowlsGroup.visible = this.kitchenUnlocked && !this._machineNodes.has('autoFeeder');
    }
    if (this._machineNodes.has('autoFeeder')) {
      this.updateBowls(this.foodLevel, this.waterLevel);
    }

    // Klassisches offenes Katzenklo sauber ausblenden solange Küche gesperrt oder selfCleanLitter >= 1, sonst wieder zeigen
    if (this.litterGroup) {
      this.litterGroup.visible = this.kitchenUnlocked && !this._machineNodes.has('selfCleanLitter');
    }
  }

  pulseMachine(machineId) {
    if (!machineId || !this._machineNodes.has(machineId)) return;
    this._machinePulseTimers.set(machineId, 0.55);
  }

  _stepMachineAnimations(dt = 0.016, time = 0) {
    const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    const pulseBoostMap = new Map();

    // 1. Fröhliche Bounce-/Glow-Impulse (0.55s) je Maschine abarbeiten
    for (const [id, remaining] of this._machinePulseTimers.entries()) {
      const node = this._machineNodes.get(id);
      const next = Math.max(0, remaining - stepDt);
      if (!node || next <= 0) {
        this._machinePulseTimers.delete(id);
        if (node?.animRoot) {
          node.animRoot.position.y = 0;
          node.animRoot.scale.set(1, 1, 1);
        }
        continue;
      }
      this._machinePulseTimers.set(id, next);
      const u = 1 - next / 0.55;
      const hop = Math.sin(u * Math.PI) * 0.11 * (1 - u * 0.25);
      const wave = Math.sin(u * Math.PI * 2.5) * Math.exp(-u * 3.0);
      const scaleY = Math.max(0.84, 1 + wave * 0.16);
      const scaleXZ = Math.max(0.88, 1 - wave * 0.08);
      node.animRoot.position.y = hop;
      node.animRoot.scale.set(scaleXZ, scaleY, scaleXZ);
      pulseBoostMap.set(id, Math.sin(u * Math.PI) * 0.95);
    }

    // 2. Sanftes Pulsieren, Sprudeln, Rotieren & Leuchten aller aktiven Maschinen
    for (const [id, node] of this._machineNodes.entries()) {
      const anim = node.animData;
      if (!anim) continue;
      const pulseBoost = pulseBoostMap.get(id) || 0;
      const ph = anim.phase || 0;

      for (const sm of anim.statusMats) {
        if (id === 'roboVac' && sm.mat === anim.ledMat) continue;
        sm.mat.emissiveIntensity = sm.base * (0.76 + 0.24 * Math.sin(time * 2.6 + ph)) + pulseBoost;
      }
      for (const gm of anim.glowMats) {
        gm.mat.emissiveIntensity = gm.base * (0.84 + 0.16 * Math.sin(time * 2.1 + ph)) + pulseBoost * 0.7;
      }
      for (const aura of anim.auraMats) {
        aura.mat.opacity = Math.min(0.65, aura.baseOpacity * (0.78 + 0.22 * Math.sin(time * 1.9 + ph)) + pulseBoost * 0.22);
      }
      for (const rot of anim.rotors) {
        rot.obj.rotation.y += stepDt * rot.speed;
      }
      for (const sp of anim.swayPivots) {
        sp.pivot.rotation.z = Math.sin(time * sp.freq + ph) * sp.amp;
      }
      const hasWater = !anim.waterFill || anim.waterFill.visible;
      const rippleY = anim.waterFill ? anim.waterFill.position.y + 0.015 : 0.16;
      if (Array.isArray(anim.waterRipples)) {
        for (const wr of anim.waterRipples) {
          wr.mesh.visible = hasWater;
          if (!hasWater) continue;
          const p = ((time * 0.62 + ph + wr.phaseOffset) % 1 + 1) % 1;
          const sc = 0.72 + p * 2.05;
          wr.mesh.position.y = rippleY;
          wr.mesh.scale.set(sc, sc, 1);
          wr.mat.opacity = Math.sin(p * Math.PI) * 0.62;
        }
      } else if (anim.waterRipple) {
        const p = ((time * 0.65 + ph) % 1 + 1) % 1;
        const sc = 0.65 + p * 1.35;
        anim.waterRipple.mesh.scale.set(sc, sc, 1);
        anim.waterRipple.mat.opacity = Math.sin(p * Math.PI) * 0.62;
      }
      if (Array.isArray(anim.waterArcs)) {
        for (const wa of anim.waterArcs) {
          wa.mesh.visible = hasWater;
          if (!hasWater) continue;
          const shimmer = 0.5 + 0.5 * Math.sin(time * 6.2 + ph + wa.phaseOffset * Math.PI * 2);
          wa.mat.opacity = 0.56 + shimmer * 0.28;
          wa.mesh.scale.set(1, 0.94 + shimmer * 0.12, 1);
        }
      }
      if (Array.isArray(anim.waterDrops)) {
        for (const wd of anim.waterDrops) {
          wd.mesh.visible = hasWater;
          if (!hasWater) continue;
          const hop = Math.abs(Math.sin(time * 3.8 + ph + wd.phaseOffset));
          const spread = wd.radius + hop * 0.022;
          wd.mesh.position.set(
            Math.cos(wd.angle) * spread,
            wd.baseY + hop * wd.hopAmp,
            Math.sin(wd.angle) * spread
          );
          wd.mesh.scale.set(0.95 - hop * 0.16, 0.88 + hop * 0.36, 0.95 - hop * 0.16);
        }
      } else if (anim.waterDrop) {
        const hop = Math.abs(Math.sin(time * 3.8 + ph));
        anim.waterDrop.position.y = 0.145 + hop * 0.048;
        anim.waterDrop.scale.set(0.95 - hop * 0.15, 0.9 + hop * 0.35, 0.95 - hop * 0.15);
      }
    }

    return pulseBoostMap;
  }

  updateRoboVac(roboVacState, dt = 0.016, time = 0) {
    const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    const shouldStepMachines = this._machineAnimLastTime !== time || time === 0;
    let pulseBoost = 0;
    if (shouldStepMachines) {
      const boostMap = this._stepMachineAnimations(stepDt, time);
      pulseBoost = boostMap.get('roboVac') || 0;
      this._machineAnimLastTime = time;
    } else if (this._machinePulseTimers.has('roboVac')) {
      const rem = this._machinePulseTimers.get('roboVac') || 0;
      const u = 1 - Math.max(0, rem) / 0.55;
      pulseBoost = Math.sin(u * Math.PI) * 0.95;
    }

    const vac = this._roboVacNode;
    if (!vac || !vac.group || !vac.group.visible) return;
    const anim = vac.animData;

    if (roboVacState && roboVacState.active) {
      if (typeof roboVacState.x === 'number' && Number.isFinite(roboVacState.x)) {
        vac.group.position.x = roboVacState.x;
      }
      vac.group.position.y = 0.02;
      if (typeof roboVacState.z === 'number' && Number.isFinite(roboVacState.z)) {
        vac.group.position.z = roboVacState.z;
      }
      if (typeof roboVacState.yaw === 'number' && Number.isFinite(roboVacState.yaw)) {
        vac.group.rotation.y = roboVacState.yaw;
      }

      // 2 kleine Seitenbürstchen drehen sich kontinuierlich
      if (anim?.brushL) anim.brushL.rotation.y += stepDt * 7.5;
      if (anim?.brushR) anim.brushR.rotation.y -= stepDt * 7.5;

      // Süßes leichtes Wackeln der großen Wackel-Äuglein beim Fahren
      const wobbleFreq = roboVacState.cleaning ? 11.5 : 5.4;
      const wobbleAmp = roboVacState.cleaning ? 0.009 : 0.005;
      if (anim?.pupilL) {
        anim.pupilL.position.x = Math.sin(time * wobbleFreq) * wobbleAmp;
        anim.pupilL.position.y = -0.004 + Math.cos(time * wobbleFreq * 1.15) * (wobbleAmp * 0.7);
      }
      if (anim?.pupilR) {
        anim.pupilR.position.x = Math.sin(time * wobbleFreq + 0.35) * wobbleAmp;
        anim.pupilR.position.y = -0.004 + Math.cos(time * wobbleFreq * 1.15 + 0.4) * (wobbleAmp * 0.7);
      }

      // Status-LED sanft pulsieren lassen (heller & schneller beim aktiven Saugen/Wischen!)
      if (anim?.ledMat) {
        if (roboVacState.cleaning) {
          const fastPulse = 0.5 + 0.5 * Math.sin(time * 9.2);
          anim.ledMat.emissiveIntensity = 1.05 + fastPulse * 0.75 + pulseBoost;
        } else {
          const calmPulse = 0.5 + 0.5 * Math.sin(time * 2.8);
          anim.ledMat.emissiveIntensity = 0.48 + calmPulse * 0.38 + pulseBoost;
        }
      }

      // Ganz dezentes Brummen beim aktiven Reinigen
      if (anim?.chassis) {
        anim.chassis.position.y = roboVacState.cleaning ? Math.sin(time * 24) * 0.003 : 0;
      }
    } else if (anim?.ledMat) {
      const idlePulse = 0.5 + 0.5 * Math.sin(time * 2.0);
      anim.ledMat.emissiveIntensity = 0.32 + idlePulse * 0.24 + pulseBoost;
      if (anim.chassis) anim.chassis.position.y = 0;
    }
  }

  getFloorMeshes() {
    const list = [...this.floorMeshes];
    if (this.bedroomUnlocked && this.bedroomFloorRaycaster) list.push(this.bedroomFloorRaycaster);
    if (this.atelierUnlocked && this.atelierFloorRaycaster) list.push(this.atelierFloorRaycaster);
    return list;
  }

  getWallMeshes() {
    const list = [...this.wallMeshes];
    if (this.bedroomUnlocked && this.bedroomWallRaycaster) list.push(this.bedroomWallRaycaster);
    if (this.atelierUnlocked && this.atelierWallRaycaster) list.push(this.atelierWallRaycaster);
    return list;
  }

  getClimbableSurfaceMeshes() {
    const list = [];
    for (const surf of this.climbableSurfaceMeshes) {
      if (surf && this._isHierarchyVisible(surf)) {
        list.push(surf);
      }
    }
    for (const entry of this.furnitureMap.values()) {
      if (Array.isArray(entry.animData?.climbSurfaces)) {
        for (const surf of entry.animData.climbSurfaces) {
          if (surf && this._isHierarchyVisible(surf)) list.push(surf);
        }
      }
    }
    return list;
  }

  /**
   * Liefert ein Array aus 3D-Meshes ALLER Möbel & Gegenstände, auf denen man ein hochgehobenes Tier
   * absetzen kann (jedes Mesh trägt `userData.petDrop = { room, label, kind, surfaceY?, furnitureUid?, spotId?, isRoboVac? }`).
   */
  getPetDropTargets() {
    const list = [];
    const seen = new Set();

    // 1. Alle fest eingebauten Möbel & Oberflächen (Couch, Fensterbank, Wandregale, Bücherregal, Küchenzeile, Tipi, Kissenburg, Himmelbett, Klettersteg)
    for (const mesh of this.petDropStaticMeshes) {
      if (mesh && mesh.isMesh && mesh.userData?.petDrop && this._isHierarchyVisible(mesh) && !seen.has(mesh)) {
        seen.add(mesh);
        list.push(mesh);
      }
    }

    // 2. Alle platzierten dynamischen Möbel (inkl. Kratzbaum-Liegefläche & Kratzbaum-Aussicht!)
    for (const entry of this.furnitureMap.values()) {
      if (!entry || !entry.group || !this._isHierarchyVisible(entry.group)) continue;
      entry.group.traverse((child) => {
        if (child.isMesh && child.userData?.petDrop && !seen.has(child)) {
          seen.add(child);
          list.push(child);
        }
      });
    }

    // 3. Saugroboter Brummi (Taxi!), sobald gebaut & sichtbar
    const vac = this._roboVacNode;
    if (vac && vac.group && this._isHierarchyVisible(vac.group)) {
      const vacRoom = vac.group.position.x >= -1.0 ? 'kitchen' : 'living';
      const vacDrop = {
        room: vacRoom,
        label: '🤖 Saugroboter Brummi (Taxi!)',
        kind: 'roboVac',
        surfaceY: 0.16,
        isRoboVac: true
      };
      vac.group.traverse((child) => {
        if (child.isMesh && !seen.has(child)) {
          child.userData = { ...child.userData, petDrop: { ...vacDrop } };
          seen.add(child);
          list.push(child);
        }
      });
    }

    return list;
  }

  getInteractables() {
    const list = [];
    for (const entry of this.furnitureMap.values()) {
      if (entry && entry.group && this._isHierarchyVisible(entry.group)) {
        list.push(entry.group);
      }
    }
    if (this.tvGroup) list.push(this.tvGroup);
    if (!this.kitchenUnlocked && this.kitchenLockedGroup) {
      list.push(this.kitchenLockedGroup);
    }
    if (this.kitchenUnlocked) {
      if (this.bowlsGroup && this.bowlsGroup.visible) list.push(this.bowlsGroup);
      const smartFeeder = this._machineNodes.get('autoFeeder');
      if (smartFeeder && smartFeeder.group && this._isHierarchyVisible(smartFeeder.group)) {
        list.push(smartFeeder.group);
      }
      if (this.litterGroup && this.litterGroup.visible) list.push(this.litterGroup);
      const smartLitter = this._machineNodes.get('selfCleanLitter');
      if (smartLitter && smartLitter.group && this._isHierarchyVisible(smartLitter.group)) {
        list.push(smartLitter.group);
      }
    }
    if (!this.gardenUnlocked && this.gardenLockedGroup) {
      list.push(this.gardenLockedGroup);
    }
    if (!this.loftUnlocked && this.loftUnlockSign) {
      list.push(this.loftUnlockSign);
    }
    if (this.loftUnlocked) {
      if (this.loftMobileGroup && !list.includes(this.loftMobileGroup)) list.push(this.loftMobileGroup);
      if (this.loftMusicBoxGroup) list.push(this.loftMusicBoxGroup);
      if (this.loftLightSwitchGroup) list.push(this.loftLightSwitchGroup);
    }
    const hasUpper = this.bedroomUnlocked || this.atelierUnlocked;
    if (hasUpper) {
      if (this.bedroomUnlocked) {
        if (this.secretClosetGroup) list.push(this.secretClosetGroup);
        if (this.bedroomStarLampGroup) list.push(this.bedroomStarLampGroup);
        if (this.bedroomNightstandGroup) list.push(this.bedroomNightstandGroup);
      } else if (this.bedroomUnlockSign) {
        list.push(this.bedroomUnlockSign);
      }
      if (this.atelierUnlocked) {
        if (this.bubbleMachineGroup) list.push(this.bubbleMachineGroup);
        if (this.starTelescopeGroup) list.push(this.starTelescopeGroup);
        if (this.atelierLightSwitchGroup) list.push(this.atelierLightSwitchGroup);
      } else if (this.atelierUnlockSign) {
        list.push(this.atelierUnlockSign);
      }
    }
    for (const glass of Object.values(this.glassProps)) {
      if (glass && glass.knocked && glass.group) {
        list.push(glass.group);
      }
    }
    for (const hole of this.mischiefHoleMap.values()) {
      if (hole && hole.group) {
        list.push(hole.group);
      }
    }
    for (const kibble of this.mischiefKibbleMap.values()) {
      if (kibble && kibble.group) {
        list.push(kibble.group);
      }
    }
    for (const mud of this.mischiefMudMap.values()) {
      if (mud && mud.group) {
        list.push(mud.group);
      }
    }
    if (this.mysteryParcelGroup && this.mysteryParcelGroup.visible) {
      list.push(this.mysteryParcelGroup);
    }
    return list;
  }

  getHoverTargets() {
    const list = [];
    for (const target of this.hoverTargets) {
      if (target && this._isHierarchyVisible(target)) {
        list.push(target);
      }
    }
    for (const entry of this.furnitureMap.values()) {
      if (entry && entry.group && this._isHierarchyVisible(entry.group)) {
        list.push(entry.group);
      }
    }
    for (const entry of this._machineNodes.values()) {
      if (!this.kitchenUnlocked && (entry?.id === 'autoFeeder' || entry?.id === 'selfCleanLitter')) {
        continue;
      }
      if (entry && entry.group && this._isHierarchyVisible(entry.group)) {
        list.push(entry.group);
      }
    }
    if (!this.kitchenUnlocked && this.kitchenLockedGroup && this._isHierarchyVisible(this.kitchenLockedGroup)) {
      list.push(this.kitchenLockedGroup);
    }
    if (!this.gardenUnlocked && this.gardenLockedGroup && this._isHierarchyVisible(this.gardenLockedGroup)) {
      list.push(this.gardenLockedGroup);
    }
    if (!this.loftUnlocked && this.loftUnlockSign && this._isHierarchyVisible(this.loftUnlockSign)) {
      list.push(this.loftUnlockSign);
    }
    const hasUpper = this.bedroomUnlocked || this.atelierUnlocked;
    if (hasUpper) {
      if (!this.bedroomUnlocked && this.bedroomUnlockSign && this._isHierarchyVisible(this.bedroomUnlockSign)) {
        list.push(this.bedroomUnlockSign);
      }
      if (!this.atelierUnlocked && this.atelierUnlockSign && this._isHierarchyVisible(this.atelierUnlockSign)) {
        list.push(this.atelierUnlockSign);
      }
    }
    for (const entry of this.carryItemMap.values()) {
      if (entry && entry.group && this._isHierarchyVisible(entry.group)) {
        list.push(entry.group);
      }
    }
    for (const glass of Object.values(this.glassProps)) {
      if (glass && glass.knocked && glass.group && this._isHierarchyVisible(glass.group)) {
        list.push(glass.group);
      }
    }
    for (const hole of this.mischiefHoleMap.values()) {
      if (hole && hole.group && this._isHierarchyVisible(hole.group)) {
        list.push(hole.group);
      }
    }
    for (const kibble of this.mischiefKibbleMap.values()) {
      if (kibble && kibble.group && this._isHierarchyVisible(kibble.group)) {
        list.push(kibble.group);
      }
    }
    for (const mud of this.mischiefMudMap.values()) {
      if (mud && mud.group && this._isHierarchyVisible(mud.group)) {
        list.push(mud.group);
      }
    }
    return list;
  }

  setPlacementPreview(itemId, room, x, z, valid = true) {
    if (!itemId) {
      this.previewGroup.visible = false;
      return;
    }

    if (this.previewCurrentItemId !== itemId) {
      const sharedSet = new Set(Object.values(this.sharedMaterials));
      sharedSet.add(this.previewMat);
      while (this.previewModelHolder.children.length > 0) {
        const child = this.previewModelHolder.children[0];
        this.previewModelHolder.remove(child);
        disposeObject3D(child, sharedSet);
      }
      const { group } = this._createFurnitureModel(itemId);
      group.traverse((child) => {
        if (child.isMesh) {
          child.material = this.previewMat;
          child.castShadow = false;
          child.receiveShadow = false;
        }
      });
      this.previewModelHolder.add(group);
      this.previewCurrentItemId = itemId;

      const meta = ITEM_MAP.get(itemId);
      const radius = meta?.radius ?? 0.72;
      this.previewRing.scale.set(radius / 0.62, radius / 0.62, 1);
    }

    const col = valid ? '#4de088' : '#f06262';
    const emi = valid ? '#1e9e54' : '#b82e2e';
    this.previewMat.color.set(col);
    this.previewMat.emissive.set(emi);
    this.previewRingMat.color.set(col);

    const floorY = ROOMS[room]?.floorY ?? 0;
    this.previewGroup.position.set(x ?? 0, floorY + 0.02, z ?? 0);
    this.previewGroup.visible = true;
  }

  _updateLightingAndSky(hour = 13, weather = 'sunny', time = 0) {
    const h = ((hour % 24) + 24) % 24;

    // Tageszeit-Keyframes (sanfte Stop-Motion-Lichtstimmung + echter Himmel-Gradient)
    const keys = [
      {
        h: 0, sky: '#182342', fog: '#202c4d', sun: '#8eb2e8', sunI: 0.36, hemiSky: '#3b4e7a', hemiG: '#33271e', hemiI: 0.46, lamp: 1.55, win: '#2c3d66', beam: 0.0,
        gradTop: '#111a38', gradMid: '#19264d', gradHor: '#24325c', gradBot: '#192444', cloud: '#495880'
      },
      {
        h: 5.5, sky: '#2a3760', fog: '#3a466d', sun: '#b5b8e6', sunI: 0.44, hemiSky: '#566494', hemiG: '#49382a', hemiI: 0.54, lamp: 1.35, win: '#4c5b8c', beam: 0.0,
        gradTop: '#18244a', gradMid: '#293968', gradHor: '#5a5a85', gradBot: '#393d60', cloud: '#6b759c'
      },
      {
        h: 7.5, sky: '#f8cfa3', fog: '#fae0c3', sun: '#ffd399', sunI: 1.25, hemiSky: '#ffe5c7', hemiG: '#b8875d', hemiI: 0.86, lamp: 0.5, win: '#ffe4b8', beam: 0.045,
        gradTop: '#76a4d8', gradMid: '#b9cde8', gradHor: '#ffdfba', gradBot: '#f0cfa8', cloud: '#fff1df'
      },
      {
        h: 12.5, sky: '#9ed3f5', fog: '#d4ecf9', sun: '#fff4d9', sunI: 1.65, hemiSky: '#e4f3ff', hemiG: '#d4a677', hemiI: 1.02, lamp: 0.25, win: '#fff4d6', beam: 0.05,
        gradTop: '#5ca9e6', gradMid: '#9cd2f6', gradHor: '#faf0db', gradBot: '#e8dfc9', cloud: '#fffbf2'
      },
      {
        h: 17.8, sky: '#f5a97f', fog: '#f7c49e', sun: '#ffb469', sunI: 1.42, hemiSky: '#ffd7b3', hemiG: '#b87f52', hemiI: 0.88, lamp: 1.05, win: '#ffc987', beam: 0.055,
        gradTop: '#5c4e8a', gradMid: '#ce7b7a', gradHor: '#ffc480', gradBot: '#e8a87e', cloud: '#ffdec4'
      },
      {
        h: 19.8, sky: '#3d3969', fog: '#52497a', sun: '#d49a96', sunI: 0.52, hemiSky: '#6b629c', hemiG: '#4d3b2d', hemiI: 0.58, lamp: 1.48, win: '#524982', beam: 0.005,
        gradTop: '#1c234d', gradMid: '#3a396e', gradHor: '#7d5b82', gradBot: '#3c375e', cloud: '#7e6c94'
      },
      {
        h: 22.0, sky: '#192545', fog: '#222e4f', sun: '#94b6eb', sunI: 0.36, hemiSky: '#405382', hemiG: '#33261d', hemiI: 0.46, lamp: 1.6, win: '#2f406b', beam: 0.0,
        gradTop: '#111a38', gradMid: '#18244a', gradHor: '#24325c', gradBot: '#192444', cloud: '#495880'
      },
      {
        h: 24.0, sky: '#182342', fog: '#202c4d', sun: '#8eb2e8', sunI: 0.36, hemiSky: '#3b4e7a', hemiG: '#33271e', hemiI: 0.46, lamp: 1.55, win: '#2c3d66', beam: 0.0,
        gradTop: '#111a38', gradMid: '#19264d', gradHor: '#24325c', gradBot: '#192444', cloud: '#495880'
      }
    ];

    let a = keys[0];
    let b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (h >= keys[i].h && h <= keys[i + 1].h) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, b.h - a.h);
    const t = Math.max(0, Math.min(1, (h - a.h) / span));

    const lerp = (v1, v2) => v1 + (v2 - v1) * t;
    this._skyColor.set(a.sky).lerp(this._tmpColor.set(b.sky), t);
    this._fogColor.set(a.fog).lerp(this._tmpColor.set(b.fog), t);
    this._sunColor.set(a.sun).lerp(this._tmpColor.set(b.sun), t);
    this._hemiSky.set(a.hemiSky).lerp(this._tmpColor.set(b.hemiSky), t);
    this._hemiGround.set(a.hemiG).lerp(this._tmpColor.set(b.hemiG), t);

    this._skyTop.set(a.gradTop).lerp(this._tmpColor.set(b.gradTop), t);
    this._skyMid.set(a.gradMid).lerp(this._tmpColor.set(b.gradMid), t);
    this._skyHorizon.set(a.gradHor).lerp(this._tmpColor.set(b.gradHor), t);
    this._skyBottom.set(a.gradBot).lerp(this._tmpColor.set(b.gradBot), t);
    this._cloudColor.set(a.cloud).lerp(this._tmpColor.set(b.cloud), t);

    let sunIntensity = lerp(a.sunI, b.sunI);
    let hemiIntensity = lerp(a.hemiI, b.hemiI);
    let lampFactor = lerp(a.lamp, b.lamp);
    let beamOpacity = lerp(a.beam, b.beam);

    // Wetter-Modulation (sanft, bleibt immer gemütlich; bei Gewitter dramatisch-gemütlich!)
    if (weather === 'storm') {
      this._skyColor.lerp(this._tmpColor.set('#384459'), 0.72);
      this._fogColor.lerp(this._tmpColor.set('#445166'), 0.68);
      this._skyTop.lerp(this._tmpColor.set('#1f283b'), 0.8);
      this._skyMid.lerp(this._tmpColor.set('#364359'), 0.76);
      this._skyHorizon.lerp(this._tmpColor.set('#566378'), 0.72);
      this._skyBottom.lerp(this._tmpColor.set('#3d485c'), 0.72);
      this._cloudColor.lerp(this._tmpColor.set('#4c586e'), 0.8);
      sunIntensity *= 0.36;
      hemiIntensity *= 0.76;
      beamOpacity = 0;
      lampFactor = Math.max(lampFactor, 1.44);
    } else if (weather === 'cloudy' || weather === 'rain') {
      const wMix = weather === 'rain' ? 0.48 : 0.3;
      this._skyColor.lerp(this._tmpColor.set('#96a8ba'), wMix);
      this._fogColor.lerp(this._tmpColor.set('#a6b6c4'), weather === 'rain' ? 0.5 : 0.32);
      this._skyTop.lerp(this._tmpColor.set('#7a8ea3'), wMix * 0.9);
      this._skyMid.lerp(this._tmpColor.set('#99aab8'), wMix);
      this._skyHorizon.lerp(this._tmpColor.set('#c4ced6'), wMix);
      this._cloudColor.lerp(this._tmpColor.set('#c7d0d9'), wMix * 0.85);
      sunIntensity *= weather === 'rain' ? 0.62 : 0.78;
      beamOpacity *= 0.2;
      lampFactor = Math.max(lampFactor, weather === 'rain' ? 1.15 : 0.75);
    }

    // Realistisches Doppel-Aufblitzen bei Gewitter (ca. 0.24s)
    let flashVal = 0;
    if (this._lightningTimer > 0 && this._lightningDuration > 0) {
      const u = 1 - this._lightningTimer / this._lightningDuration;
      const p1 = Math.exp(-Math.pow((u - 0.14) / 0.095, 2));
      const p2 = 0.84 * Math.exp(-Math.pow((u - 0.54) / 0.135, 2));
      flashVal = Math.min(1.0, p1 + p2) * this._lightningIntensity;
    }

    // Sky-Dome-Canvas nur neu zeichnen wenn sich Tageszeit/Wetter merklich ändert
    const skyKey = `${Math.round(h * 12)}|${weather}`;
    if (skyKey !== this._lastSkyKey) {
      this._lastSkyKey = skyKey;
      this._redrawSkyGradient(
        `#${this._skyTop.getHexString()}`,
        `#${this._skyMid.getHexString()}`,
        `#${this._skyHorizon.getHexString()}`,
        `#${this._skyBottom.getHexString()}`
      );
    }

    if (flashVal > 0.01) {
      this._skyColor.lerp(this._tmpColor.set('#dceeff'), Math.min(0.75, flashVal * 0.62));
      this._fogColor.lerp(this._tmpColor.set('#cfe4fa'), Math.min(0.65, flashVal * 0.52));
    }

    this.scene.background.copy(this._skyColor);
    if (this.scene.fog) this.scene.fog.color.copy(this._fogColor);

    if (this.lightningLight) {
      this.lightningLight.intensity = flashVal * 2.65;
    }
    if (this.skyFlashDome && this.skyFlashMat) {
      this.skyFlashDome.visible = flashVal > 0.015;
      this.skyFlashMat.opacity = Math.min(0.68, flashVal * 0.58);
    }

    this.sunLight.color.copy(this._sunColor);
    this.sunLight.intensity = sunIntensity;

    // Sonnen-/Mond-Bogen am Himmel
    const isDay = h >= 6 && h <= 20;
    const sunAngle = isDay
      ? ((h - 6) / 14) * Math.PI
      : (((h + 4) % 24) / 10) * Math.PI;
    const sunX = 4 - Math.cos(sunAngle) * 18;
    const sunY = 9 + Math.sin(sunAngle) * 11;
    this.sunLight.position.set(sunX, sunY, 12.5);

    // 3D-Sonne, 3D-Sichelmond & 180 funkelnde Sterne aktualisieren
    let sunVis = 0;
    if (h >= 6.0 && h <= 19.2) {
      if (h < 7.2) sunVis = (h - 6.0) / 1.2;
      else if (h > 18.0) sunVis = (19.2 - h) / 1.2;
      else sunVis = 1.0;
    }
    if (weather === 'storm') sunVis *= 0.04;
    else if (weather === 'rain') sunVis *= 0.22;
    else if (weather === 'cloudy') sunVis *= 0.55;

    if (this.sunGroup) {
      this.sunGroup.visible = sunVis > 0.02;
      if (this.sunGroup.visible) {
        const dayFrac = Math.max(0, Math.min(1, (h - 6) / 13.2));
        const arcA = dayFrac * Math.PI;
        // Im oberen rechten Postkarten-Himmel sichtbar (Welt x ≈ 9..20, y ≈ 8.5..12.2, z ≈ -20)
        this.sunGroup.position.set(11.0 - Math.cos(arcA) * 5.2, 8.6 + Math.sin(arcA) * 3.2, -18.5);
        this.sunCoreMat.opacity = sunVis;
        this.sunHaloMat.opacity = sunVis * (0.85 + Math.sin(time * 1.4) * 0.08);
      }
    }

    // Nacht-Sichtbarkeit: ab 19.5h bis 5.5h klar & strahlend sichtbar!
    let nightVis = 0;
    if (h >= 19.5 || h <= 5.5) {
      nightVis = 1.0;
    } else if (h > 18.4 && h < 19.5) {
      nightVis = (h - 18.4) / 1.1;
    } else if (h > 5.5 && h < 6.6) {
      nightVis = 1.0 - (h - 5.5) / 1.1;
    }
    if (weather === 'storm') nightVis *= 0.16;
    else if (weather === 'rain') nightVis *= 0.55;
    else if (weather === 'cloudy') nightVis *= 0.78;

    if (this.moonGroup) {
      this.moonGroup.visible = nightVis > 0.02;
      if (this.moonGroup.visible) {
        const nightH = h >= 18 ? h - 18 : h + 6; // 0..12
        const mArc = Math.max(0.12, Math.min(0.88, nightH / 12)) * Math.PI;
        // Bewusst im oberen rechten Bilddrittel platziert (Welt x ≈ 14.5..20.5, y ≈ 8.5..9.35, z ≈ -19.5)!
        this.moonGroup.position.set(14.0 + Math.cos(mArc) * 3.0, 7.25 + Math.sin(mArc) * 0.65, -17.5);
        this.moonMat.opacity = nightVis;
        this.moonHaloMat.opacity = nightVis * (0.78 + Math.sin(time * 1.1) * 0.08);
      }
    }

    for (const layer of this.starLayers) {
      layer.points.visible = nightVis > 0.02;
      if (layer.points.visible) {
        const twinkle = 0.72 + 0.28 * Math.sin(time * 2.4 + layer.phase);
        layer.mat.opacity = nightVis * twinkle;
        layer.mat.size = layer.baseSize * (0.9 + 0.16 * twinkle);
      }
    }

    // Flauschige 3D-Wolken sanft einfärben (und beim Blitz kurz von innen erleuchten!)
    if (this.cloudMat) {
      this.cloudMat.color.copy(this._cloudColor);
      this.cloudMat.emissive.copy(this._cloudColor).multiplyScalar(0.32);
      if (flashVal > 0.01) {
        this.cloudMat.emissive.lerp(this._tmpColor.set('#e8f4ff'), Math.min(0.95, flashVal * 0.85));
        this.cloudMat.emissiveIntensity = 0.34 + flashVal * 0.95;
      } else {
        this.cloudMat.emissiveIntensity = 0.34;
      }
      this.cloudMat.opacity = weather === 'storm' ? 0.96 : nightVis > 0.5 ? 0.52 : 0.94;
    }

    this.hemiLight.color.copy(this._hemiSky);
    this.hemiLight.groundColor.copy(this._hemiGround);
    this.hemiLight.intensity = hemiIntensity + flashVal * 0.55;

    // Sanftes warmes Flackern der Innenlampen am Abend/in der Nacht + schaltbare Obergeschoss-Lichter!
    const warmPulse = 1 + Math.sin(time * 2.2) * 0.03;
    const loftBlend = this._roomLightBlend.loft;
    const bedBlend = this._roomLightBlend.bedroom;
    const atBlend = this._roomLightBlend.atelier;

    const kitchenRevealBoost = this._kitchenUnlockFlash > 0
      ? Math.sin((this._kitchenUnlockFlash / 1.6) * Math.PI) * 2.1
      : 0;
    this.livingLampLight.intensity = 1.45 * lampFactor * warmPulse;
    this.kitchenLampLight.intensity = this.kitchenUnlocked
      ? 1.25 * lampFactor + kitchenRevealBoost
      : 0.25 * lampFactor;
    this.loftLampLight.intensity = this.loftUnlocked
      ? loftBlend * (0.45 + lampFactor * 1.18) * warmPulse
      : 0.95 * Math.max(0.75, lampFactor);
    if (this.loftLampShadeMat) {
      this.loftLampShadeMat.emissiveIntensity = loftBlend * (0.34 + lampFactor * 0.58) + (1 - loftBlend) * 0.03;
    }
    if (this.loftLampBulbMat) {
      this.loftLampBulbMat.emissiveIntensity = loftBlend * (0.72 + lampFactor * 0.65) + (1 - loftBlend) * 0.02;
    }
    if (this.loftLampHaloMat) {
      this.loftLampHaloMat.opacity = loftBlend * Math.min(0.92, 0.36 + lampFactor * 0.36);
    }

    if (this.bedroomLampLight) {
      this.bedroomLampLight.intensity = this.bedroomUnlocked
        ? bedBlend * (0.42 + lampFactor * 1.15) * warmPulse
        : 0;
    }
    if (this.bedroomMoonGlowMat) {
      this.bedroomMoonGlowMat.emissiveIntensity =
        bedBlend * (0.65 + lampFactor * 0.65 + Math.sin(time * 1.8) * 0.08) + (1 - bedBlend) * 0.04;
    }
    if (this.bedroomMoonHaloMat) {
      this.bedroomMoonHaloMat.opacity = bedBlend * Math.min(0.95, 0.42 + lampFactor * 0.38);
    }
    if (this.bedroomStarLampMat) {
      this.bedroomStarLampMat.emissiveIntensity =
        bedBlend * (0.58 + lampFactor * 0.62 + Math.sin(time * 2.1 + 0.6) * 0.06) + (1 - bedBlend) * 0.04;
    }
    if (this.bedroomStarHaloMat) {
      this.bedroomStarHaloMat.opacity = bedBlend * Math.min(0.94, 0.38 + lampFactor * 0.38);
    }

    if (this.atelierLampLight) {
      this.atelierLampLight.intensity = this.atelierUnlocked
        ? atBlend * (0.38 + lampFactor * 1.12) * warmPulse
        : 0;
    }
    if (this.atelierLanternGlassMat) {
      this.atelierLanternGlassMat.emissiveIntensity =
        atBlend * (0.44 + lampFactor * 0.56) + (1 - atBlend) * 0.03;
    }
    if (this.atelierLanternBulbMat) {
      this.atelierLanternBulbMat.emissiveIntensity =
        atBlend * (0.76 + lampFactor * 0.65) + (1 - atBlend) * 0.02;
    }
    if (this.atelierLanternHaloMat) {
      this.atelierLanternHaloMat.opacity = atBlend * Math.min(0.92, 0.36 + lampFactor * 0.36);
    }

    this.gardenLampLight.intensity = this.gardenUpgraded ? 1.45 * Math.max(0.25, lampFactor) : 0;

    const floorLampEmissive = 0.22 + lampFactor * 0.55;
    let updatedFloorLamp = false;
    for (const entry of this.furnitureMap.values()) {
      if (entry.animData?.floorLampShadeMat) {
        entry.animData.floorLampShadeMat.emissiveIntensity = floorLampEmissive;
        updatedFloorLamp = true;
      }
    }
    if (!updatedFloorLamp && this.floorLampShadeMat) {
      this.floorLampShadeMat.emissiveIntensity = floorLampEmissive;
    }
    if (this.kitchenShadeMat) {
      const shadeRevealBoost = this._kitchenUnlockFlash > 0
        ? Math.sin((this._kitchenUnlockFlash / 1.6) * Math.PI) * 0.95
        : 0;
      this.kitchenShadeMat.emissiveIntensity = this.kitchenUnlocked
        ? 0.2 + lampFactor * 0.5 + shadeRevealBoost
        : 0.08 + lampFactor * 0.14;
    }

    this._winColor.set(a.win).lerp(this._tmpColor.set(b.win), t);
    if (weather === 'storm') {
      this._winColor.lerp(this._tmpColor.set('#3d4b63'), 0.68);
    }
    if (flashVal > 0.01) {
      this._winColor.lerp(this._tmpColor.set('#e8f4ff'), Math.min(0.9, flashVal * 0.8));
    }
    for (const mat of this.windowBackdrops) {
      mat.color.copy(this._winColor);
    }
    for (const bm of this.sunbeams) {
      bm.opacity = beamOpacity;
    }
  }

  _updateWallCutaways(dt, cameraPos) {
    let targetLK = 1.0;
    let targetKG = 1.0;

    if (cameraPos && typeof cameraPos.x === 'number' && typeof cameraPos.z === 'number') {
      const cx = cameraPos.x;
      const cy = typeof cameraPos.y === 'number' ? cameraPos.y : 3.0;
      const cz = cameraPos.z;

      // Im Haus-Nahmodus (z < 14): seitlich störende Trennwände weich im Die-Sims-Stil ausblenden
      // Solange Küche/Garten noch verschlossen sind, bleibt die zugehörige Türwand solide sichtbar!
      if (cz < 14 && cy < 5.6) {
        if (this.kitchenUnlocked) {
          const distLK = Math.abs(cx - (-1.0));
          if (distLK < 3.4 || (cz < 8.2 && distLK < 4.4)) {
            targetLK = 0.14;
          }
        }
        if (this.gardenUnlocked) {
          const distKG = Math.abs(cx - 6.5);
          if (distKG < 3.4 || (cz < 8.2 && distKG < 4.4)) {
            targetKG = 0.14;
          }
        }
      }
    }

    const blend = 1 - Math.exp(-Math.min(Math.max(dt || 0.016, 0.001), 0.1) * 7.5);
    this._cutawayAlpha.livingKitchen += (targetLK - this._cutawayAlpha.livingKitchen) * blend;
    this._cutawayAlpha.kitchenGarden += (targetKG - this._cutawayAlpha.kitchenGarden) * blend;

    const applyAlpha = (mats, alpha) => {
      for (const m of mats) {
        m.opacity = alpha;
        m.depthWrite = alpha > 0.85;
      }
    };
    applyAlpha(this.cutawayWalls.livingKitchen, this._cutawayAlpha.livingKitchen);
    applyAlpha(this.cutawayWalls.kitchenGarden, this._cutawayAlpha.kitchenGarden);
  }

  update(dt = 0.016, time = 0, hour = 13, weather = 'sunny', tvOn, bowls, litterDirt, cameraPos = null) {
    this._hasUpdated = true;
    if (typeof tvOn === 'boolean' && tvOn !== this.tvOn) {
      this.setTvOn(tvOn);
    }
    if (bowls && typeof bowls === 'object') {
      const f = bowls.food ?? bowls.foodLevel;
      const w = bowls.water ?? bowls.waterLevel;
      if (f !== undefined || w !== undefined) {
        this.updateBowls(f ?? this.foodLevel, w ?? this.waterLevel);
      }
    }
    if (typeof litterDirt === 'number') {
      this.updateLitter(litterDirt);
    }

    const clampedStepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    const lightFade = 1 - Math.exp(-clampedStepDt * 8.5);
    for (const key of ['loft', 'bedroom', 'atelier']) {
      const target = this.roomLights[key] ? 1 : 0;
      this._roomLightBlend[key] += (target - this._roomLightBlend[key]) * lightFade;
      if (Math.abs(target - this._roomLightBlend[key]) < 0.002) {
        this._roomLightBlend[key] = target;
      }
    }
    if (this._lightningTimer > 0) {
      this._lightningTimer = Math.max(0, this._lightningTimer - clampedStepDt);
    }
    if (this._kitchenUnlockFlash > 0) {
      this._kitchenUnlockFlash = Math.max(0, this._kitchenUnlockFlash - clampedStepDt);
    }
    if (this._gardenUnlockFlash > 0) {
      this._gardenUnlockFlash = Math.max(0, this._gardenUnlockFlash - clampedStepDt);
      const u = 1 - this._gardenUnlockFlash / 1.15;
      // Elastisches Stop-Motion-Aufschwingen der Terrassentüren beim Freischalten des Gartens!
      const swingProgress = Math.min(1, u / 0.68);
      const overshoot = Math.sin(u * Math.PI * 2.2) * Math.exp(-u * 3.4) * 0.14;
      const openAngle = 0.08 + (0.55 - 0.08) * (1 - Math.pow(1 - swingProgress, 3)) + overshoot;
      for (const leaf of this.gardenOpenDoorLeaves) {
        leaf.pivot.rotation.y = leaf.side * openAngle;
      }
      if (this._gardenUnlockFlash <= 0) {
        for (const leaf of this.gardenOpenDoorLeaves) {
          leaf.pivot.rotation.y = leaf.side * 0.55;
        }
      }
    }

    // 0b. Sanftes Atmen & Funkeln für verschlossene Räume (Küche-Schleier, Vorhängeschlösser, Gartentor-Sterne)
    if (!this.kitchenUnlocked && this.kitchenLockedGroup && this.kitchenLockedGroup.visible) {
      const breathe = Math.sin(time * 1.45) * 0.045;
      for (const vm of this.kitchenVeilMats) {
        vm.mat.opacity = Math.max(0.12, vm.baseOpacity + breathe);
      }
      for (let i = 0; i < this.kitchenPadlockPivots.length; i++) {
        this.kitchenPadlockPivots[i].rotation.z = Math.sin(time * 1.85 + i * 0.9) * 0.055;
      }
      for (const sp of this.kitchenVeilSparkles) {
        const tw = 0.65 + 0.45 * Math.sin(time * 2.6 + sp.phase);
        sp.sprite.position.y = sp.by + Math.sin(time * 1.15 + sp.phase) * 0.11;
        sp.sprite.position.x = sp.bx + Math.cos(time * 0.85 + sp.phase) * 0.07;
        const sc = sp.baseScale * (0.78 + tw * 0.36);
        sp.sprite.scale.set(sc, sc, 1);
        sp.mat.opacity = 0.32 + tw * 0.46;
      }
    }
    if (!this.gardenUnlocked && this.gardenLockedGroup && this.gardenLockedGroup.visible) {
      for (let i = 0; i < this.gardenPadlockPivots.length; i++) {
        this.gardenPadlockPivots[i].rotation.z = Math.sin(time * 1.7 + i * 1.1) * 0.055;
      }
      for (const sp of this.gardenLockSparkles) {
        const tw = 0.62 + 0.45 * Math.sin(time * 2.4 + sp.phase);
        sp.sprite.position.y = sp.by + Math.sin(time * 1.25 + sp.phase) * 0.09;
        const sc = sp.baseScale * (0.8 + tw * 0.34);
        sp.sprite.scale.set(sc, sc, 1);
        sp.mat.opacity = 0.28 + tw * 0.44;
      }
    }

    this._updateLightingAndSky(hour, weather, time);
    this._updateWallCutaways(dt, cameraPos);

    // 0. Flauschige 3D-Filz-Wolken ziehen sanft durch den oberen rechten Postkarten-Himmel (bei Gewitter etwas zügiger)
    const cloudSpeedMult = weather === 'storm' ? 2.15 : weather === 'rain' ? 1.35 : 1.0;
    for (const c of this.skyClouds) {
      c.group.position.x += c.speed * cloudSpeedMult * dt;
      if (c.group.position.x > 25) {
        c.group.position.x = 1.5;
      }
      c.group.position.y = c.baseY + Math.sin(time * 0.45 + c.phase) * 0.22;
    }

    // 1. Aquarium-TV Fische & Bläschen
    if (this.tvOn) {
      for (const f of this.tvFish) {
        const theta = time * f.speed + f.phase;
        const x = Math.sin(theta) * f.ampX;
        const y = f.baseY + Math.sin(theta * 2.0) * f.ampY;
        const dir = Math.cos(theta) >= 0 ? 1 : -1;
        f.mesh.position.set(x, y, 0.01);
        f.mesh.scale.x = dir;
        f.tail.rotation.y = Math.sin(time * 9 + f.phase) * 0.4;
      }
      for (const b of this.tvBubbles) {
        const progress = ((time * b.speed + b.phase) % 1 + 1) % 1;
        b.mesh.position.y = -0.35 + progress * 0.74;
        b.mesh.position.x = b.baseX + Math.sin(time * 3 + b.phase) * 0.035;
      }
      if (this.tvGlowLight) {
        this.tvGlowLight.intensity = 0.45 + Math.sin(time * 3.1) * 0.06;
      }
    }

    // 2. Lichterkette im Dachboden schimmert sanft (reagiert auf schaltbares Dachboden-Licht!) + Feder-Spielbogen & Spieluhr
    if (this.loftUnlocked) {
      const lb = this._roomLightBlend.loft;
      for (const fb of this.fairyBulbs) {
        const onGlow = 0.88 + Math.sin(time * 2.4 + fb.phase) * 0.36;
        fb.mat.emissiveIntensity = lb * onGlow + (1 - lb) * 0.04;
      }
    }

    // 2b. Feder-Spielbogen Pendel-Physik (gedämpft + sanfter Dauer-Luftzug)
    if (this.loftMobilePendulum) {
      const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.05);
      const omega = 4.6;
      const damping = 1.35;
      const accel = -omega * omega * this._loftMobileSwingAngle - damping * this._loftMobileSwingVel;
      this._loftMobileSwingVel += accel * stepDt;
      this._loftMobileSwingAngle += this._loftMobileSwingVel * stepDt;
      if (this._loftMobileSwingAngle > 1.05) {
        this._loftMobileSwingAngle = 1.05;
        if (this._loftMobileSwingVel > 0) this._loftMobileSwingVel *= -0.4;
      } else if (this._loftMobileSwingAngle < -1.05) {
        this._loftMobileSwingAngle = -1.05;
        if (this._loftMobileSwingVel < 0) this._loftMobileSwingVel *= -0.4;
      }
      const breezeZ = Math.sin(time * 1.35) * 0.045;
      const breezeX = Math.cos(time * 1.05) * 0.032;
      const swingCoupledX =
        Math.sin(this._loftMobileSwingAngle * 1.4) * 0.16 +
        Math.sin(time * 3.1) * Math.min(0.14, Math.abs(this._loftMobileSwingVel) * 0.025);
      const rotZ = this._loftMobileSwingAngle + breezeZ;
      const rotX = breezeX + swingCoupledX;
      let animatedAnyMobile = false;
      for (const entry of this.furnitureMap.values()) {
        const pend = entry.animData?.loftMobilePendulum;
        if (pend) {
          pend.rotation.z = rotZ;
          pend.rotation.x = rotX;
          animatedAnyMobile = true;
        }
      }
      if (!animatedAnyMobile) {
        this.loftMobilePendulum.rotation.z = rotZ;
        this.loftMobilePendulum.rotation.x = rotX;
      }
    }

    // 2c. Dachboden-Spieluhr: Scheibe, Kurbel & warmer Leuchtring
    if (this._musicBoxActive) {
      const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
      if (this.loftMusicBoxDisc) {
        this.loftMusicBoxDisc.rotation.y -= stepDt * 1.85;
      }
      if (this.loftMusicBoxCrank) {
        this.loftMusicBoxCrank.rotation.x += stepDt * 3.2;
      }
      if (this.loftMusicBoxGlowRing && this.loftMusicBoxGlowMat) {
        const shimmer = 0.65 + Math.sin(time * 4.2) * 0.35;
        this.loftMusicBoxGlowRing.visible = true;
        this.loftMusicBoxGlowMat.opacity = 0.48 + shimmer * 0.38;
        this.loftMusicBoxGlowMat.emissiveIntensity = 0.75 + shimmer * 0.85;
        const ringScale = 0.97 + shimmer * 0.06;
        this.loftMusicBoxGlowRing.scale.set(ringScale, ringScale, 1);
      }
    } else if (this.loftMusicBoxGlowRing && this.loftMusicBoxGlowRing.visible) {
      this.loftMusicBoxGlowRing.visible = false;
    }

    // 3. Garten-Lampions wiegen sanft im Wind
    if (this.gardenUpgraded) {
      for (const gl of this.gardenLanterns) {
        gl.pivot.rotation.z = Math.sin(time * 1.4 + gl.phase) * 0.07;
        gl.mat.emissiveIntensity = 0.65 + Math.sin(time * 2.0 + gl.phase) * 0.25;
      }
    }

    // 4. Teich-Wellenringe & glitzernder Wasser-Schimmer
    for (const r of this.pondRipples) {
      const p = ((time * 0.35 + r.phase) % 1 + 1) % 1;
      const s = 0.6 + p * 1.8;
      r.mesh.scale.set(s, s, 1);
      r.mat.opacity = Math.sin(p * Math.PI) * 0.38;
    }
    for (const g of this.pondGlints) {
      const shimmer = 0.5 + 0.5 * Math.sin(time * 2.6 + g.phase);
      g.mat.opacity = 0.14 + shimmer * 0.42;
      const sc = g.baseScale * (0.85 + shimmer * 0.35);
      g.mesh.scale.set(sc * 1.4, 1, sc * 0.72);
    }

    // 4b. Elastischer Stop-Motion-Squash-Bounce für Saison-Props (Blätterhaufen / Schneehaufen)
    if (this._seasonBounceTimer > 0) {
      const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
      this._seasonBounceTimer = Math.max(0, this._seasonBounceTimer - stepDt);
      const target = this._seasonBounceTargets[this.currentSeason];
      if (target) {
        if (this._seasonBounceTimer <= 0) {
          target.scale.set(1, 1, 1);
        } else {
          const u = 1 - this._seasonBounceTimer / this._seasonBounceDuration;
          const wave = Math.sin(u * Math.PI * 3.0) * Math.exp(-u * 4.2);
          const scaleY = Math.max(0.72, 1 - wave * 0.28);
          const scaleXZ = 1 + wave * 0.18;
          target.scale.set(scaleXZ, scaleY, scaleXZ);
        }
      }
    }

    // 5. Dynamische Möbel-Mini-Animationen (Plüschball, Glöckchen, Laufrad)
    for (const entry of this.furnitureMap.values()) {
      const { animData, occupied } = entry;
      if (animData.swayPivot) {
        const amp = occupied ? 0.26 : 0.05;
        const freq = occupied ? 4.5 : 1.7;
        animData.swayPivot.rotation.z = Math.sin(time * freq) * amp;
      }
      if (animData.wheelRotor) {
        const spinSpeed = occupied ? 6.5 : 0.0;
        if (spinSpeed > 0) {
          animData.wheelRotor.rotation.z -= spinSpeed * dt;
        }
      }
    }

    // 6. Sanftes Pulsieren der Platzierungs-Vorschau
    if (this.previewGroup.visible) {
      const pulse = 0.46 + Math.sin(time * 5.0) * 0.14;
      this.previewMat.opacity = pulse;
      this.previewRingMat.opacity = pulse + 0.16;
    }

    // 6b. Sanftes, gemütliches Pulsieren der 3D-Tier-Dropzone (Zielpunkt, Ring & vertikaler Lichtkegel)
    if (this.petDropZoneGroup && this.petDropZoneGroup.visible) {
      const wave = 0.5 + 0.5 * Math.sin(time * 4.8);
      if (this.petDropDotMesh) {
        const dotScale = 0.84 + wave * 0.32;
        this.petDropDotMesh.scale.set(dotScale, dotScale, 1);
      }
      if (this.petDropRingMat) {
        this.petDropRingMat.opacity = 0.78 + wave * 0.2;
      }
      if (this.petDropFlatRingMat) {
        this.petDropFlatRingMat.opacity = 0.32 + wave * 0.24;
      }
      if (this.petDropDotMat) {
        this.petDropDotMat.opacity = 0.62 + wave * 0.32;
      }
      if (this.petDropBeamMat) {
        this.petDropBeamMat.opacity = (this._petDropValid ? 0.24 : 0.2) + wave * 0.16;
      }
      if (this.petDropBeamMesh) {
        const bScale = 0.96 + wave * 0.07;
        this.petDropBeamMesh.scale.set(bScale, 1, bScale);
      }
    }

    // 7. Sanftes Kippen & Aufstellen der 3D-Wassergläser + subtiles Glitzern der Wasserpfütze
    const glassBlend = 1 - Math.exp(-Math.min(Math.max(dt || 0.016, 0.001), 0.1) * 14.0);
    for (const glass of Object.values(this.glassProps)) {
      if (!glass || !glass.cupPivot) continue;
      glass.cupPivot.rotation.z += (glass.targetRotZ - glass.cupPivot.rotation.z) * glassBlend;
      glass.cupPivot.position.y += (glass.targetPivotY - glass.cupPivot.position.y) * glassBlend;
      if (glass.knocked && glass.puddleGroup) {
        const shimmer = 1.0 + Math.sin(time * 2.8 + (glass.spotId === 'window' ? 0 : 1.7)) * 0.025;
        glass.puddleGroup.scale.set(shimmer, 1, 2.0 - shimmer);
      }
    }

    // 8. 2. Obergeschoss Animationen: Geheimer Socken-Schrank, Seifenblasen-Maschine, Hängepflanzen & Terrarium!
    const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    if (this._machineNodes.size > 0 && this._machineAnimLastTime !== time) {
      this._stepMachineAnimations(stepDt, time);
      this._machineAnimLastTime = time;
    }
    if (this.secretClosetDoorL && this.secretClosetDoorR) {
      let targetOpen = 0;
      if (this._closetPulseTimer > 0) {
        this._closetPulseTimer = Math.max(0, this._closetPulseTimer - stepDt);
        const u = 1 - this._closetPulseTimer / 2.6;
        if (u < 0.22) {
          targetOpen = (u / 0.22) * 1.38;
        } else if (u < 0.72) {
          targetOpen = 1.32 + Math.sin(u * Math.PI * 6) * 0.08;
        } else {
          targetOpen = Math.max(0, (1 - (u - 0.72) / 0.28) * 1.32);
        }
      }
      const doorBlend = 1 - Math.exp(-stepDt * 12.0);
      this.secretClosetDoorL.rotation.y += (-targetOpen - this.secretClosetDoorL.rotation.y) * doorBlend;
      this.secretClosetDoorR.rotation.y += (targetOpen - this.secretClosetDoorR.rotation.y) * doorBlend;
    }

    if (this.atelierUnlocked) {
      if (this._bubbleMachineActive && this.bubbleMachineRing) {
        this.bubbleMachineRing.rotation.z -= stepDt * 3.1;
        if (this.bubbleMachineJewelMat) {
          this.bubbleMachineJewelMat.emissiveIntensity = 0.85 + Math.sin(time * 5.2) * 0.4;
        }
        if (this.bubbleMachineLiquidMat) {
          this.bubbleMachineLiquidMat.emissiveIntensity = 0.34 + Math.sin(time * 3.8) * 0.14;
        }
      }
      for (const hp of this.atelierHangingPlants) {
        hp.pivot.rotation.z = Math.sin(time * 1.15 + hp.phase) * 0.045;
        hp.pivot.rotation.x = Math.cos(time * 0.9 + hp.phase) * 0.025;
      }
      if (this.atelierLightSwitchGroup) {
        this.atelierLightSwitchGroup.rotation.z = Math.sin(time * 1.05 + 0.8) * 0.026;
      }
      for (const ff of this.terrariumFireflies) {
        const ft = time * 1.4 + ff.phase;
        ff.mesh.position.set(
          ff.bx + Math.sin(ft * 1.2) * 0.055,
          ff.by + Math.sin(ft * 1.7 + 0.8) * 0.042,
          ff.bz + Math.cos(ft * 1.0) * 0.055
        );
        ff.mat.emissiveIntensity = 0.65 + 0.85 * (0.5 + 0.5 * Math.sin(time * 2.8 + ff.phase));
      }
    }
    // 8b. Geheimnis-Paket vor der Tür: aufgeregtes Wippen & pulsierender Gold-Glitzer-Halo!
    if (this.mysteryParcelGroup && this.mysteryParcelGroup.visible) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 4.4);
      const bounceCycle = Math.abs(Math.sin(time * 3.3));
      const hop = Math.pow(bounceCycle, 2.6) * 0.095;
      const squash = Math.max(0, 1 - bounceCycle * 2.4);

      if (this.mysteryParcelBoxPivot) {
        this.mysteryParcelBoxPivot.position.y = hop;
        this.mysteryParcelBoxPivot.rotation.z = Math.sin(time * 6.6) * 0.065;
        this.mysteryParcelBoxPivot.rotation.y = -0.22 + Math.sin(time * 2.2) * 0.08;
        const sx = 1 + squash * 0.06 - hop * 0.45;
        const sy = 1 - squash * 0.07 + hop * 0.72;
        this.mysteryParcelBoxPivot.scale.set(sx, sy, sx);
      }
      if (this.mysteryParcelHaloRing && this.mysteryParcelHaloRingMat) {
        const rs = 0.94 + pulse * 0.16;
        this.mysteryParcelHaloRing.scale.set(rs, rs, 1);
        this.mysteryParcelHaloRingMat.opacity = 0.55 + pulse * 0.35;
        this.mysteryParcelHaloRingMat.emissiveIntensity = 0.75 + pulse * 0.65;
      }
      if (this.mysteryParcelHaloSprite && this.mysteryParcelHaloMat) {
        const hs = 1.22 + pulse * 0.28;
        this.mysteryParcelHaloSprite.scale.set(hs, hs, 1);
        this.mysteryParcelHaloSprite.position.y = 0.34 + hop * 0.75;
        this.mysteryParcelHaloMat.opacity = 0.54 + pulse * 0.32;
      }
      for (const sp of this.mysteryParcelSparkles) {
        const angle = time * sp.speed + sp.phase;
        sp.mesh.position.set(
          Math.cos(angle) * sp.radius,
          sp.baseY + Math.sin(time * 3.6 + sp.phase) * 0.09 + hop * 0.5,
          Math.sin(angle) * sp.radius
        );
        sp.mesh.rotation.y = time * 2.8 + sp.phase;
        sp.mesh.rotation.x = time * 1.9;
        const twinkle = 0.68 + 0.48 * Math.sin(time * 6.4 + sp.phase);
        sp.mesh.scale.setScalar(twinkle);
      }
    }
  }

  _buildMysteryParcel() {
    const group = new THREE.Group();
    group.name = 'MysteryParcel';
    group.position.set(6.3, 0.05, 4.35);

    const boxPivot = new THREE.Group();
    boxPivot.name = 'MysteryParcelBoxPivot';
    boxPivot.rotation.y = -0.22;
    group.add(boxPivot);

    // Warmes festliches Stop-Motion-Geschenkpapier (Honig-Creme + sanfter Filz-Bump)
    const wrapMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f8dfa6', '#e8b964', false),
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      emissive: '#4d320e',
      emissiveIntensity: 0.16,
      roughness: 0.84
    });
    const lidMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#98d8c4', '#75baa6', false),
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      emissive: '#1e4a3d',
      emissiveIntensity: 0.14,
      roughness: 0.82
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: '#da3c4c',
      emissive: '#59101a',
      emissiveIntensity: 0.24,
      roughness: 0.38,
      metalness: 0.08
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#ffe066',
      emissive: '#d69014',
      emissiveIntensity: 0.52,
      metalness: 0.55,
      roughness: 0.24
    });

    // Haupt-Paketkörper & bunter Deckel
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.44), wrapMat);
    body.position.y = 0.17;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.48), lidMat);
    lid.position.y = 0.365;
    boxPivot.add(body, lid);

    // Kreuzweise verschnürtes rotes Satin-Geschenkband
    const bandA = new THREE.Mesh(new THREE.BoxGeometry(0.535, 0.425, 0.085), ribbonMat);
    bandA.position.y = 0.21;
    const bandB = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.425, 0.495), ribbonMat);
    bandB.position.y = 0.21;
    boxPivot.add(bandA, bandB);

    // Bunte dekorative Punkte auf dem Geschenkpapier
    const dotGeo = new THREE.SphereGeometry(0.026, 8, 6);
    const dotPinkMat = new THREE.MeshStandardMaterial({ color: '#f28ca8', roughness: 0.6 });
    const dotBlueMat = new THREE.MeshStandardMaterial({ color: '#7cb8e8', roughness: 0.6 });
    const dotSpecs = [
      [-0.14, 0.14, 0.222, dotPinkMat],
      [0.14, 0.24, 0.222, dotBlueMat],
      [-0.15, 0.25, -0.222, dotBlueMat],
      [0.14, 0.13, -0.222, dotPinkMat],
      [0.242, 0.16, 0.13, dotPinkMat],
      [-0.242, 0.22, -0.12, dotBlueMat]
    ];
    for (const [dx, dy, dz, mat] of dotSpecs) {
      const dot = new THREE.Mesh(dotGeo, mat);
      dot.scale.set(1, 1, 0.4);
      if (Math.abs(dx) > 0.23) dot.rotation.y = Math.PI / 2;
      dot.position.set(dx, dy, dz);
      boxPivot.add(dot);
    }

    // Große flauschige rote 3D-Schleife oben drauf
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.435, 0);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), ribbonMat);
    bowGroup.add(knot);

    const loopGeo = new THREE.TorusGeometry(0.082, 0.024, 8, 16);
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const loop = new THREE.Mesh(loopGeo, ribbonMat);
      loop.position.set(Math.cos(angle) * 0.072, 0.025, Math.sin(angle) * 0.072);
      loop.rotation.y = -angle;
      loop.rotation.z = 0.42;
      loop.scale.set(1.15, 0.82, 0.72);
      bowGroup.add(loop);
    }

    // Zwei niedliche herabhängende Schleifen-Enden + goldener Geschenkanhänger
    const tailGeo = new THREE.BoxGeometry(0.055, 0.16, 0.014);
    for (const side of [-1, 1]) {
      const tail = new THREE.Mesh(tailGeo, ribbonMat);
      tail.position.set(side * 0.055, -0.055, 0.14);
      tail.rotation.set(-0.55, side * 0.18, side * 0.28);
      bowGroup.add(tail);
    }
    const tagCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.08, 0.014),
      this.sharedMaterials.pillowCream
    );
    tagCard.position.set(0.12, -0.03, 0.19);
    tagCard.rotation.set(-0.22, 0.26, -0.24);
    const tagStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), goldMat);
    tagStar.position.set(0.125, -0.03, 0.205);
    bowGroup.add(tagCard, tagStar);
    boxPivot.add(bowGroup);

    // Goldener Glitzer-Halo am Boden + weicher leuchtender Gold-Schein
    this.mysteryParcelHaloRingMat = new THREE.MeshStandardMaterial({
      color: '#ffdf6b',
      emissive: '#ffb824',
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.76,
      roughness: 0.25,
      depthWrite: false
    });
    this.mysteryParcelHaloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.032, 8, 28),
      this.mysteryParcelHaloRingMat
    );
    this.mysteryParcelHaloRing.rotation.x = Math.PI / 2;
    this.mysteryParcelHaloRing.position.y = 0.02;
    group.add(this.mysteryParcelHaloRing);

    if (typeof document !== 'undefined') {
      this._mysteryParcelHaloTex = createSkyGlowTexture(
        'rgba(255, 246, 186, 0.96)',
        'rgba(255, 206, 72, 0.44)'
      );
    }
    this.mysteryParcelHaloMat = new THREE.SpriteMaterial({
      map: this._mysteryParcelHaloTex || null,
      color: '#ffe680',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.mysteryParcelHaloSprite = new THREE.Sprite(this.mysteryParcelHaloMat);
    this.mysteryParcelHaloSprite.position.set(0, 0.34, 0);
    this.mysteryParcelHaloSprite.scale.set(1.3, 1.3, 1);
    group.add(this.mysteryParcelHaloSprite);

    // 4 kreisende goldene Mini-Glitzersternchen um das Geheimnis-Paket
    const starGeo = new THREE.OctahedronGeometry(0.036, 0);
    this.mysteryParcelSparkles = [];
    for (let i = 0; i < 4; i++) {
      const spMesh = new THREE.Mesh(starGeo, goldMat);
      const phase = (i / 4) * Math.PI * 2;
      const radius = 0.46 + (i % 2) * 0.08;
      const baseY = 0.26 + (i % 3) * 0.14;
      spMesh.position.set(Math.cos(phase) * radius, baseY, Math.sin(phase) * radius);
      group.add(spMesh);
      this.mysteryParcelSparkles.push({
        mesh: spMesh,
        phase,
        radius,
        baseY,
        speed: 1.35 + i * 0.22
      });
    }

    // Großzügige unsichtbare Klick-Hitbox für müheloses Anklicken
    const hitBox = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 0.28;
    group.add(hitBox);

    setShadows(boxPivot, true, true);
    tagTree(group, { interact: 'mysteryParcel' });
    this._registerHoverTarget(group, {
      id: 'mysteryParcel',
      icon: '📦',
      title: 'Geheimnis-Paket',
      category: 'Überraschung',
      desc: 'Ein bunt verschnürtes Überraschungs-Paket vor der Tür – klicken zum Öffnen!',
      interact: 'mysteryParcel'
    });

    group.visible = false;
    this.mysteryParcelGroup = group;
    this.mysteryParcelBoxPivot = boxPivot;
    this.mysteryParcelVisible = false;
    this.root.add(group);
  }

  /**
   * Zeigt oder versteckt das geheimnisvolle 3D-Überraschungs-Paket vor der Haustür.
   */
  setMysteryParcelVisible(visible) {
    this.mysteryParcelVisible = Boolean(visible);
    if (this.mysteryParcelGroup) {
      this.mysteryParcelGroup.visible = this.mysteryParcelVisible;
      if (this.mysteryParcelBoxPivot && !this.mysteryParcelVisible) {
        this.mysteryParcelBoxPivot.position.y = 0;
        this.mysteryParcelBoxPivot.rotation.set(0, -0.22, 0);
        this.mysteryParcelBoxPivot.scale.set(1, 1, 1);
      }
    }
    return this.mysteryParcelVisible;
  }

  /**
   * Registriert ein Material für Live-Zimmer-Stile (Wände, Zierleisten/Akzente, Böden)
   * und merkt sich das Original-Aussehen für sauberes Zurücksetzen.
   */
  _registerRoomStyleTarget(roomId, slot, mat) {
    const bucket = this.roomStyleTargets?.[roomId]?.[slot];
    if (!bucket || !mat) return;
    if (!mat.userData) mat.userData = {};
    if (!mat.userData._origRoomStyle) {
      mat.userData._origRoomStyle = {
        color: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
        map: mat.map || null
      };
    }
    if (!bucket.includes(mat)) {
      bucket.push(mat);
    }
  }

  /**
   * Wechselt Tapete, Zierleisten-Akzente und Bodenfarbe eines Innenraums live!
   * Unterstützte Räume: 'living', 'kitchen', 'loft', 'bedroom', 'atelier'.
   * Für unbekannte Räume (z. B. 'garden') sicherer No-Op.
   * @param {string} roomId
   * @param {{ id?: string, wallHex?: number|string, accentHex?: number|string, floorHex?: number|string } | null} styleDef
   */
  applyRoomStyle(roomId, styleDef) {
    const targets = roomId ? this.roomStyleTargets?.[roomId] : null;
    if (!targets) return false;

    const isReset =
      !styleDef ||
      (styleDef.id === 'default' &&
        styleDef.wallHex === undefined &&
        styleDef.accentHex === undefined &&
        styleDef.floorHex === undefined);

    if (isReset) {
      for (const slot of ['walls', 'accents', 'floors']) {
        for (const mat of targets[slot]) {
          const orig = mat?.userData?._origRoomStyle;
          if (!orig) continue;
          if (mat.color && orig.color) mat.color.copy(orig.color);
          if ('map' in mat) mat.map = orig.map;
          mat.needsUpdate = true;
        }
      }
      this.roomStyles[roomId] = null;
      return true;
    }

    const wallColor = parseRoomStyleColor(styleDef.wallHex);
    const accentColor = parseRoomStyleColor(styleDef.accentHex);
    const floorColor = parseRoomStyleColor(styleDef.floorHex);
    const hasDomCanvas = typeof document !== 'undefined';

    if (wallColor) {
      const wallCss = `#${wallColor.getHexString()}`;
      const wallTex = hasDomCanvas ? createWallpaperTexture(wallCss) : null;
      for (const mat of targets.walls) {
        if (!mat) continue;
        if (wallTex) {
          mat.map = wallTex;
          mat.color.setHex(0xffffff);
        } else {
          mat.color.copy(wallColor);
        }
        mat.needsUpdate = true;
      }
    }

    if (accentColor) {
      for (const mat of targets.accents) {
        if (!mat || !mat.color) continue;
        mat.color.copy(accentColor);
        mat.needsUpdate = true;
      }
    }

    if (floorColor) {
      const neutralFloorTex = hasDomCanvas
        ? (roomId === 'kitchen' ? createNeutralTileFloorTexture() : createNeutralWoodFloorTexture())
        : null;
      // Sanft aufhellen, falls ein sehr dunkler Farbton übergeben wird, damit der Boden nie matschig wirkt
      const safeFloorColor = floorColor.clone();
      const hsl = { h: 0, s: 0, l: 0 };
      safeFloorColor.getHSL(hsl);
      if (hsl.l < 0.34) {
        safeFloorColor.setHSL(hsl.h, hsl.s, 0.34 + (hsl.l / 0.34) * 0.12);
      }

      for (const mat of targets.floors) {
        if (!mat) continue;
        if (neutralFloorTex) {
          mat.map = neutralFloorTex;
          mat.color.copy(safeFloorColor);
        } else if (mat.color) {
          mat.color.copy(safeFloorColor);
        }
        mat.needsUpdate = true;
      }
    }

    this.roomStyles[roomId] = { ...styleDef };
    return true;
  }

  dispose() {
    const sharedSet = new Set(Object.values(this.sharedMaterials));
    disposeObject3D(this.root, sharedSet);
    for (const mat of sharedSet) {
      mat.dispose();
    }
    for (const m of [...this.cutawayWalls.livingKitchen, ...this.cutawayWalls.kitchenGarden]) {
      m.dispose();
    }
    this.skyTexture?.dispose();
    this.cloudMat?.dispose();
    this.skyFlashMat?.dispose();
    this.previewMat?.dispose();
    this.previewRingMat?.dispose();
    this.petDropRingMat?.dispose();
    this.petDropFlatRingMat?.dispose();
    this.petDropDotMat?.dispose();
    this.petDropBeamMat?.dispose();
    this.petDropBeamTex?.dispose();
    this._mysteryParcelHaloTex?.dispose();
    this.mysteryParcelHaloMat?.dispose();
    this.scene.remove(this.root);
    this.scene.remove(this.hemiLight);
    this.scene.remove(this.sunLight);
    this.scene.remove(this.sunLight.target);
    this.scene.remove(this.frontFillLight);
    if (this.lightningLight) this.scene.remove(this.lightningLight);
  }
}
