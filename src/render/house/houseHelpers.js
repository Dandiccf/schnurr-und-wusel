import * as THREE from '../../../vendor/three.module.min.js';
import { SHOP_ITEMS, SMART_MACHINES } from '../../data/catalog.js?v=39';

export const ITEM_MAP = new Map(SHOP_ITEMS.map((item) => [item.id, item]));
export const MACHINE_MAP = new Map(SMART_MACHINES.map((item) => [item.id, item]));

export function tagTree(object, data) {
  object.userData = { ...object.userData, ...data };
  object.traverse((child) => {
    child.userData = { ...child.userData, ...data };
  });
}

export function setShadows(object, cast = true, receive = true) {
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

export function disposeObject3D(root, skipSharedMaterials = new Set()) {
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

export function createCanvasSignTexture(title, subtitle) {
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

export function createBotanicalPaintingTexture() {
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

export function createLitterTexture() {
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

export function createDigSignTexture() {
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

export function createSkyGlowTexture(innerRgba, midRgba) {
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

export function createDropBeamTexture() {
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

export function createStarSpriteTexture() {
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

export function createStarryWallpaperTexture() {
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

export function createMysteryVeilTexture(tintHex = '#f6e4c4', glowHex = '#fff7e6') {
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

export function createRoundedRectShape(width, depth, radius) {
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

export function createNeutralWoodFloorTexture() {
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

export function createNeutralTileFloorTexture() {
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

export function parseRoomStyleColor(hexInput) {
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
