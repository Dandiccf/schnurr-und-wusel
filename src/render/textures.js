import * as THREE from '../../vendor/three.module.min.js';

// Caches, um identische Canvas-Texturen wiederzuverwenden und GPU-Speicher zu schonen
const feltCache = new Map();
const wallpaperCache = new Map();
const cardboardCache = new Map();
let cachedWoodFloor = null;
let cachedKitchenTile = null;
let cachedRug = null;
let cachedGrass = null;
let cachedFeltBump = null;
let cachedSoftShadow = null;

// Deterministischer Pseudo-Zufallsgenerator für reproduzierbare, ruhige Texturen
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hexToRgb(hex) {
  const c = new THREE.Color(hex || '#d8a06a');
  return {
    r: Math.round(c.r * 255),
    g: Math.round(c.g * 255),
    b: Math.round(c.b * 255)
  };
}

function shiftRgb(rgb, delta) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(rgb.r + delta)}, ${clamp(rgb.g + delta)}, ${clamp(rgb.b + delta)})`;
}

function rgbaStr(rgb, alpha, delta = 0) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgba(${clamp(rgb.r + delta)}, ${clamp(rgb.g + delta)}, ${clamp(rgb.b + delta)}, ${alpha})`;
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true, repeat = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Warme Stop-Motion-Filz- & Wollfaser-Textur mit optionalen sanften Streifen.
 */
export function createFeltTexture(baseHex = '#e88b3c', accentHex = '#a84d1e', stripes = false) {
  const key = `${baseHex}|${accentHex || ''}|${stripes ? 1 : 0}`;
  if (feltCache.has(key)) return feltCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(hashString(key) || 1337);

  const baseRgb = hexToRgb(baseHex);
  const accentRgb = hexToRgb(accentHex || baseHex);

  // Grundfläche mit sanftem warmem Filz-Farbverlauf
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, shiftRgb(baseRgb, 10));
  grad.addColorStop(0.5, shiftRgb(baseRgb, 2));
  grad.addColorStop(1, shiftRgb(baseRgb, -10));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Dezente weiche Tabby-/Woll-Streifen (organisch verblendet wie eingefilzte Wolle)
  if (stripes && accentHex) {
    const bandCount = 6;
    for (let i = 0; i < bandCount; i++) {
      const yCenter = (i + 0.5) * (size / bandCount);
      const bandHeight = 15 + rng() * 10;
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const wave = Math.sin((x / size) * Math.PI * 2 + i * 1.4) * 5.2;
        const y = yCenter + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      // Breiter weicher Übergangs-Saum
      ctx.strokeStyle = rgbaStr(accentRgb, 0.16);
      ctx.lineWidth = bandHeight * 1.38;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Mittlerer Streifen
      ctx.strokeStyle = rgbaStr(accentRgb, 0.28);
      ctx.lineWidth = bandHeight * 0.92;
      ctx.stroke();

      // Weicher Kernstreifen
      ctx.strokeStyle = rgbaStr(accentRgb, 0.2, -10);
      ctx.lineWidth = bandHeight * 0.44;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Wolkige, mehrschichtige Filz-Tiefenschattierung & warme Woll-Büschel
  for (let i = 0; i < 130; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 8 + rng() * 26;
    const isLight = rng() > 0.46;
    const delta = isLight ? 14 + rng() * 10 : -(12 + rng() * 12);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgbaStr(baseRgb, 0.085, delta));
    g.addColorStop(0.55, rgbaStr(baseRgb, 0.035, delta));
    g.addColorStop(1, rgbaStr(baseRgb, 0, delta));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Feine gebogene Wollfasern für echten Stop-Motion-Nadelfilz-Look
  ctx.lineCap = 'round';
  for (let i = 0; i < 1850; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 3.5 + rng() * 12.5;
    const angle = rng() * Math.PI * 2;
    const bend = (rng() - 0.5) * 5.2;
    const useAccent = stripes && rng() < 0.18;
    const col = useAccent ? accentRgb : baseRgb;
    const delta = rng() > 0.42 ? 20 + rng() * 22 : -(14 + rng() * 18);

    ctx.strokeStyle = rgbaStr(col, 0.15 + rng() * 0.17, delta);
    ctx.lineWidth = 0.55 + rng() * 0.85;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(angle) * len * 0.5 - Math.sin(angle) * bend,
      y + Math.sin(angle) * len * 0.5 + Math.cos(angle) * bend,
      x + Math.cos(angle) * len,
      y + Math.sin(angle) * len
    );
    ctx.stroke();
  }

  // Zarte gekräuselte Mikro-Wollhärchen & weiche Lichtspitzen (handgefilzte Haptik)
  for (let i = 0; i < 360; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1.6 + rng() * 2.8;
    const startA = rng() * Math.PI * 2;
    const arcLen = 1.1 + rng() * 1.8;
    ctx.strokeStyle =
      rng() > 0.35
        ? `rgba(255, 246, 232, ${0.11 + rng() * 0.12})`
        : rgbaStr(baseRgb, 0.16, 36);
    ctx.lineWidth = 0.65 + rng() * 0.55;
    ctx.beginPath();
    ctx.arc(x, y, r, startA, startA + arcLen);
    ctx.stroke();
  }

  const tex = finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, repeat: true });
  feltCache.set(key, tex);
  return tex;
}

/**
 * Warme Honig-Holzdielen mit sanfter Maserung für Wohnzimmer & Dachboden.
 */
export function createWoodFloorTexture() {
  if (cachedWoodFloor) return cachedWoodFloor;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(42071);

  const plankCount = 8;
  const plankH = size / plankCount;
  const palette = ['#cc9257', '#c2854b', '#d49c62', '#ba7e45', '#c88c52'];

  ctx.fillStyle = '#a86f3c';
  ctx.fillRect(0, 0, size, size);

  for (let row = 0; row < plankCount; row++) {
    const y0 = row * plankH;
    const splitX = ((row * 167 + 90) % (size - 120)) + 60;
    const segments = [
      { x: 0, w: splitX, color: palette[(row * 2) % palette.length] },
      { x: splitX, w: size - splitX, color: palette[(row * 2 + 1) % palette.length] }
    ];

    for (const seg of segments) {
      const rgb = hexToRgb(seg.color);
      const grad = ctx.createLinearGradient(seg.x, y0, seg.x, y0 + plankH);
      grad.addColorStop(0, shiftRgb(rgb, 10));
      grad.addColorStop(0.5, shiftRgb(rgb, 0));
      grad.addColorStop(1, shiftRgb(rgb, -10));
      ctx.fillStyle = grad;
      ctx.fillRect(seg.x, y0, seg.w, plankH);

      // Sanfte Holzmaserung
      ctx.save();
      ctx.beginPath();
      ctx.rect(seg.x, y0, seg.w, plankH);
      ctx.clip();

      for (let g = 0; g < 16; g++) {
        const gy = y0 + (g + 0.5) * (plankH / 16) + (rng() - 0.5) * 2;
        const amp = 1.2 + rng() * 2.8;
        const freq = 0.012 + rng() * 0.018;
        const phase = rng() * Math.PI * 2;
        ctx.strokeStyle = rgbaStr(rgb, 0.14 + rng() * 0.12, rng() > 0.4 ? -28 : 16);
        ctx.lineWidth = 0.8 + rng() * 1.6;
        ctx.beginPath();
        for (let x = seg.x; x <= seg.x + seg.w; x += 8) {
          const y = gy + Math.sin(x * freq + phase) * amp;
          if (x === seg.x) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Gelegentlicher sanfter Holz-Ast
      if (rng() < 0.35) {
        const kx = seg.x + 28 + rng() * Math.max(20, seg.w - 56);
        const ky = y0 + 14 + rng() * (plankH - 28);
        ctx.fillStyle = rgbaStr(rgb, 0.25, -45);
        ctx.beginPath();
        ctx.ellipse(kx, ky, 7 + rng() * 5, 3 + rng() * 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Senkrechte Dielenfuge
      ctx.fillStyle = 'rgba(74, 42, 18, 0.36)';
      ctx.fillRect(seg.x, y0, 2, plankH);
      ctx.fillStyle = 'rgba(255, 228, 186, 0.14)';
      ctx.fillRect(seg.x + 2, y0, 1.5, plankH);
    }

    // Waagerechte Dielenfuge
    ctx.fillStyle = 'rgba(74, 42, 18, 0.42)';
    ctx.fillRect(0, y0, size, 2.2);
    ctx.fillStyle = 'rgba(255, 232, 196, 0.15)';
    ctx.fillRect(0, y0 + 2.2, size, 1.5);
  }

  cachedWoodFloor = finalizeTexture(canvas, { repeatX: 2.5, repeatY: 2, srgb: true, repeat: true });
  return cachedWoodFloor;
}

/**
 * Warme Landhausküche mit sanften Creme-/Sand- & Pastell-Terrakotta-Keramikfliesen.
 */
export function createKitchenTileTexture() {
  if (cachedKitchenTile) return cachedKitchenTile;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(99123);

  // Weiche warme Landhaus-Fugen (#d5bfa0)
  ctx.fillStyle = '#d5bfa0';
  ctx.fillRect(0, 0, size, size);

  // Zarte körnige Mörtel-Struktur in den Fugen
  for (let i = 0; i < 320; i++) {
    const fx = rng() * size;
    const fy = rng() * size;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(250, 240, 224, 0.16)' : 'rgba(156, 128, 96, 0.15)';
    ctx.fillRect(fx, fy, 1.6, 1.6);
  }

  const tiles = 4;
  const cell = size / tiles;
  const grout = 6;

  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const isWarmSand = (row + col) % 2 === 1;
      // Sanfte Creme- (#f4e8d4) & warme Sand-/Terrakotta-Pastell-Fliesen (#e7d5bc)
      const baseHex = isWarmSand ? '#e7d5bc' : '#f4e8d4';
      const rgb = hexToRgb(baseHex);
      const jitter = Math.round((rng() - 0.5) * 7);

      const x = col * cell + grout * 0.5;
      const y = row * cell + grout * 0.5;
      const w = cell - grout;
      const h = cell - grout;

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, shiftRgb(rgb, 7 + jitter));
      grad.addColorStop(0.55, shiftRgb(rgb, jitter));
      grad.addColorStop(1, shiftRgb(rgb, -8 + jitter));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 9);
      ctx.fill();

      // Zarte handglasierte Keramik-Wolken innerhalb der Fliese
      for (let m = 0; m < 6; m++) {
        const mx = x + 14 + rng() * (w - 28);
        const my = y + 14 + rng() * (h - 28);
        const mr = 14 + rng() * 22;
        const delta = rng() > 0.45 ? 10 : -11;
        const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
        mg.addColorStop(0, rgbaStr(rgb, 0.12, delta));
        mg.addColorStop(1, rgbaStr(rgb, 0, delta));
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Feine handgemachte Keramik-Sprenkel
      for (let s = 0; s < 42; s++) {
        const sx = x + 7 + rng() * (w - 14);
        const sy = y + 7 + rng() * (h - 14);
        ctx.fillStyle = rgbaStr(rgb, 0.13, rng() > 0.5 ? 16 : -20);
        ctx.beginPath();
        ctx.arc(sx, sy, 0.8 + rng() * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warmer subtiler Terrakotta-Pastell-Hauch an den Fliesenrändern (wie handgebrannte Steingut-Fliesen)
      ctx.strokeStyle = isWarmSand ? 'rgba(202, 152, 118, 0.22)' : 'rgba(213, 191, 160, 0.24)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 8);
      ctx.stroke();

      // Sanfter Keramik-Glanzrand innen
      ctx.strokeStyle = 'rgba(255, 251, 242, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, 6.5);
      ctx.stroke();

      // Ganz zartes Landhaus-Keramik-Ornament in den Creme-Fliesen
      if (!isWarmSand) {
        const cx = x + w * 0.5;
        const cy = y + h * 0.5;
        ctx.fillStyle = 'rgba(206, 156, 122, 0.16)';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 10);
        ctx.lineTo(cx + 10, cy);
        ctx.lineTo(cx, cy + 10);
        ctx.lineTo(cx - 10, cy);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 250, 240, 0.38)';
        ctx.beginPath();
        ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  cachedKitchenTile = finalizeTexture(canvas, { repeatX: 2.2, repeatY: 2.2, srgb: true, repeat: true });
  return cachedKitchenTile;
}

/**
 * Gewebter cremefarbener Bouclé-Teppich (wie in den Puppenhaus- & Stop-Motion-Mockups!).
 */
export function createRugTexture() {
  if (cachedRug) return cachedRug;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(55109);

  // Cremige Woll-Basis
  ctx.fillStyle = '#eadbc3';
  ctx.fillRect(0, 0, size, size);

  // Gewebte Reihen mit weichen Bouclé-Schlingen
  const stepY = 10;
  const stepX = 11;
  for (let y = 0; y < size; y += stepY) {
    const rowShift = ((y / stepY) % 2) * (stepX * 0.5);
    // Zarte Web-Zeile
    ctx.fillStyle = y % 20 === 0 ? 'rgba(255, 249, 238, 0.25)' : 'rgba(189, 165, 132, 0.18)';
    ctx.fillRect(0, y, size, stepY * 0.5);

    for (let x = -stepX; x < size + stepX; x += stepX) {
      const px = x + rowShift + (rng() - 0.5) * 2.6;
      const py = y + (rng() - 0.5) * 2.4;
      const r = 3.2 + rng() * 2.2;

      // Schattierte Unterseite der Schlinge
      ctx.fillStyle = `rgba(168, 141, 108, ${0.24 + rng() * 0.14})`;
      ctx.beginPath();
      ctx.arc(px + 1.1, py + 1.4, r, 0, Math.PI * 2);
      ctx.fill();

      // Flauschige cremefarbene Schlinge
      const shade = Math.round(234 + (rng() - 0.35) * 20);
      ctx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 26})`;
      ctx.beginPath();
      ctx.arc(px, py, r * 0.92, 0, Math.PI * 2);
      ctx.fill();

      // Heller Woll-Glanzpunkt
      ctx.fillStyle = 'rgba(255, 252, 245, 0.45)';
      ctx.beginPath();
      ctx.arc(px - 0.9, py - 1.0, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Feine Querfäden
  for (let i = 0; i < 600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    ctx.strokeStyle = rng() > 0.5 ? 'rgba(255,250,242,0.22)' : 'rgba(176,149,116,0.18)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rng() - 0.5) * 10, y + (rng() - 0.5) * 6);
    ctx.stroke();
  }

  cachedRug = finalizeTexture(canvas, { repeatX: 2.2, repeatY: 1.5, srgb: true, repeat: true });
  return cachedRug;
}

/**
 * Sanfte, warme Putz- & Tapetenstruktur für die Puppenhaus-Wände.
 */
export function createWallpaperTexture(tintHex = '#f5ead6') {
  const key = String(tintHex || '#f5ead6');
  if (wallpaperCache.has(key)) return wallpaperCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(hashString(key) ^ 0x51a7);
  const rgb = hexToRgb(key);

  ctx.fillStyle = shiftRgb(rgb, 0);
  ctx.fillRect(0, 0, size, size);

  // Sanfte vertikale Landhaus-Tapetenstreifen
  for (let x = 0; x < size; x += 32) {
    ctx.fillStyle = rgbaStr(rgb, 0.16, 10);
    ctx.fillRect(x, 0, 14, size);
    ctx.fillStyle = rgbaStr(rgb, 0.08, -12);
    ctx.fillRect(x + 14, 0, 2, size);
  }

  // Warme Putz-Wolken
  for (let i = 0; i < 80; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 14 + rng() * 34;
    const delta = rng() > 0.5 ? 10 : -12;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgbaStr(rgb, 0.09, delta));
    g.addColorStop(1, rgbaStr(rgb, 0, delta));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Feine Leinen-/Putz-Körnung
  for (let i = 0; i < 750; i++) {
    const x = rng() * size;
    const y = rng() * size;
    ctx.fillStyle = rgbaStr(rgb, 0.12, rng() > 0.5 ? 18 : -18);
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = finalizeTexture(canvas, { repeatX: 3, repeatY: 1.5, srgb: true, repeat: true });
  wallpaperCache.set(key, tex);
  return tex;
}

/**
 * Weicher, sonniger Filz-Rasen mit kleinen Klee- & Blümchen-Farbtupfern.
 */
export function createGrassTexture() {
  if (cachedGrass) return cachedGrass;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(77331);

  ctx.fillStyle = '#7bb857';
  ctx.fillRect(0, 0, size, size);

  // Weiche sonnige Rasen-Flecken
  const greens = ['#8ac663', '#6da74a', '#95cd69', '#649d44'];
  for (let i = 0; i < 120; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 18 + rng() * 48;
    const rgb = hexToRgb(greens[Math.floor(rng() * greens.length)]);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgbaStr(rgb, 0.24));
    g.addColorStop(1, rgbaStr(rgb, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Feine Gras- & Filz-Halme
  ctx.lineCap = 'round';
  for (let i = 0; i < 2200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const h = 4 + rng() * 9;
    const lean = (rng() - 0.5) * 4;
    const shade = rng();
    ctx.strokeStyle =
      shade < 0.45
        ? 'rgba(164, 214, 108, 0.34)'
        : shade < 0.8
          ? 'rgba(84, 140, 56, 0.28)'
          : 'rgba(202, 232, 134, 0.26)';
    ctx.lineWidth = 0.9 + rng() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y - h);
    ctx.stroke();
  }

  // Winzige Gänseblümchen- & Butterblumen-Tupfer im Gras
  for (let i = 0; i < 36; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const isDaisy = rng() > 0.35;
    ctx.fillStyle = isDaisy ? 'rgba(255, 252, 240, 0.72)' : 'rgba(252, 224, 102, 0.72)';
    ctx.beginPath();
    ctx.arc(x, y, 2.2 + rng() * 1.4, 0, Math.PI * 2);
    ctx.fill();
    if (isDaisy) {
      ctx.fillStyle = 'rgba(242, 198, 72, 0.85)';
      ctx.beginPath();
      ctx.arc(x, y, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  cachedGrass = finalizeTexture(canvas, { repeatX: 3.2, repeatY: 2.6, srgb: true, repeat: true });
  return cachedGrass;
}

/**
 * Wellpappe-Textur mit optionalem niedlichem dunklem Pfotenabdruck (Hommage an die Mockups!).
 */
export function createCardboardTexture(withPaw = true) {
  const key = withPaw ? 'paw' : 'plain';
  if (cardboardCache.has(key)) return cardboardCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(withPaw ? 88101 : 88102);

  // Kraftkarton-Grundton
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#c89762');
  grad.addColorStop(0.5, '#be8c57');
  grad.addColorStop(1, '#b17f4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Feine Wellpappe-Rillen (vertikal)
  for (let x = 0; x < size; x += 6) {
    ctx.fillStyle = 'rgba(116, 76, 38, 0.08)';
    ctx.fillRect(x, 0, 2.2, size);
    ctx.fillStyle = 'rgba(242, 206, 160, 0.07)';
    ctx.fillRect(x + 2.2, 0, 1.8, size);
  }

  // Recycling-Papierfasern & Sprenkel
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 1 + rng() * 5;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(112, 72, 34, 0.14)' : 'rgba(240, 208, 166, 0.14)';
    ctx.fillRect(x, y, w, 1.1);
  }

  // Sanfter Falz-Rand oben und unten
  ctx.fillStyle = 'rgba(92, 56, 26, 0.16)';
  ctx.fillRect(0, 0, size, 12);
  ctx.fillRect(0, size - 10, size, 10);

  // Niedlicher dunkelbrauner Pfotenabdruck in der Mitte
  if (withPaw) {
    ctx.save();
    ctx.translate(size * 0.5, size * 0.54);
    ctx.fillStyle = 'rgba(110, 68, 34, 0.68)';

    // Hauptballen (weiche Herz-/Bohnenform)
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.bezierCurveTo(38, -34, 62, 4, 52, 34);
    ctx.bezierCurveTo(44, 54, 18, 46, 0, 42);
    ctx.bezierCurveTo(-18, 46, -44, 54, -52, 34);
    ctx.bezierCurveTo(-62, 4, -38, -34, 0, -34);
    ctx.closePath();
    ctx.fill();

    // 4 runde Zehenballen
    const toes = [
      { x: -64, y: -44, rx: 19, ry: 25, rot: -0.34 },
      { x: -24, y: -74, rx: 20, ry: 27, rot: -0.12 },
      { x: 24, y: -74, rx: 20, ry: 27, rot: 0.12 },
      { x: 64, y: -44, rx: 19, ry: 25, rot: 0.34 }
    ];
    for (const toe of toes) {
      ctx.save();
      ctx.translate(toe.x, toe.y);
      ctx.rotate(toe.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, toe.rx, toe.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  const tex = finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true, repeat: false });
  cardboardCache.set(key, tex);
  return tex;
}

/**
 * Feine prozedurale Bump-Map für echte Stop-Motion-Filz- & Stoff-Haptik.
 */
export function createFeltBumpMap() {
  if (cachedFeltBump) return cachedFeltBump;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(314159);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Sanfte Woll-Unebenheiten
  for (let i = 0; i < 200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 6 + rng() * 14;
    const v = rng() > 0.5 ? 175 : 85;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${v},${v},${v},0.18)`);
    g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Feine wirre Filz-Fasern in Graustufen
  ctx.lineCap = 'round';
  for (let i = 0; i < 2000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 3 + rng() * 9;
    const a = rng() * Math.PI * 2;
    const v = rng() > 0.5 ? 210 + Math.floor(rng() * 40) : 45 + Math.floor(rng() * 40);
    ctx.strokeStyle = `rgba(${v},${v},${v},0.34)`;
    ctx.lineWidth = 0.8 + rng() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  cachedFeltBump = finalizeTexture(canvas, { repeatX: 2, repeatY: 2, srgb: false, repeat: true });
  return cachedFeltBump;
}

/**
 * Weiche runde Bodenschatten-Textur für Tiere & Objekte.
 */
export function createSoftShadowTexture() {
  if (cachedSoftShadow) return cachedSoftShadow;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
  grad.addColorStop(0, 'rgba(42, 26, 14, 0.42)');
  grad.addColorStop(0.55, 'rgba(42, 26, 14, 0.22)');
  grad.addColorStop(1, 'rgba(42, 26, 14, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  cachedSoftShadow = finalizeTexture(canvas, { srgb: true, repeat: false });
  return cachedSoftShadow;
}
