import * as THREE from '../../vendor/three.module.min.js';
import {
  createFeltTexture,
  createFeltBumpMap,
  createGrassTexture,
  createSoftShadowTexture
} from './textures.js';

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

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

function drawRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function tagTree(object, data) {
  object.userData = { ...object.userData, ...data };
  object.traverse((child) => {
    child.userData = { ...child.userData, ...data };
  });
}

function setShadows(object, cast = true, receive = true) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// ---------------------------------------------------------------------------
// Prozedurale Canvas-Texturen (warm, haptisch, Stop-Motion-Diorama)
// ---------------------------------------------------------------------------

function createCobblestoneTexture() {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(44109);

  // Warmer sandgrauer Mörtel-Grund
  ctx.fillStyle = '#978d7e';
  ctx.fillRect(0, 0, size, size);

  // Feine Sandkörnung im Mörtel
  for (let i = 0; i < 1200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(235, 224, 206, 0.16)' : 'rgba(90, 80, 68, 0.18)';
    ctx.fillRect(x, y, 2, 2);
  }

  const palette = [
    '#bfb4a3',
    '#c9ba9e',
    '#b2a89a',
    '#cab696',
    '#a89e91',
    '#d2c2a7',
    '#b8aa96'
  ];

  const rows = 12;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const yBase = r * rowH;
    const cols = 8 + (r % 2);
    const colW = size / cols;
    const rowShift = (r % 2) * (colW * 0.45);

    for (let c = -1; c <= cols; c++) {
      const jitterX = (rng() - 0.5) * 4.5;
      const jitterY = (rng() - 0.5) * 3.0;
      const w = colW - 5.5 + (rng() - 0.5) * 3.5;
      const h = rowH - 5.5 + (rng() - 0.5) * 2.5;
      const x = c * colW + rowShift + 2.75 + jitterX;
      const y = yBase + 2.75 + jitterY;
      const color = palette[Math.floor(rng() * palette.length)];

      // Sanfter Schatten unter jedem Pflasterstein
      ctx.fillStyle = 'rgba(72, 62, 50, 0.34)';
      drawRoundRect(ctx, x + 1.5, y + 2.2, w, h, 8);
      ctx.fill();

      // Abgerundeter Kopfstein
      ctx.fillStyle = color;
      drawRoundRect(ctx, x, y, w, h, 8);
      ctx.fill();

      // Sonnen-Highlight oben links
      ctx.fillStyle = 'rgba(255, 248, 232, 0.22)';
      drawRoundRect(ctx, x + 3, y + 2.5, w * 0.65, h * 0.38, 5);
      ctx.fill();

      // Zarte Steinkörnung
      for (let s = 0; s < 4; s++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,250,238,0.14)' : 'rgba(84,72,58,0.14)';
        ctx.beginPath();
        ctx.arc(x + 6 + rng() * Math.max(4, w - 12), y + 6 + rng() * Math.max(4, h - 12), 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Ganz dezente warme Moos-Tupfer in wenigen Fugen
  for (let i = 0; i < 38; i++) {
    ctx.fillStyle = 'rgba(126, 158, 92, 0.22)';
    ctx.beginPath();
    ctx.arc(rng() * size, rng() * size, 2 + rng() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 2.2);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createSandstoneTexture() {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(78213);

  ctx.fillStyle = '#c8b69b';
  ctx.fillRect(0, 0, size, size);

  const tilesX = 4;
  const tilesY = 2;
  const cellW = size / tilesX;
  const cellH = size / tilesY;
  const tones = ['#dfd0b7', '#d8c7ac', '#e4d6be', '#d3c1a5'];

  for (let r = 0; r < tilesY; r++) {
    for (let c = 0; c < tilesX; c++) {
      const shift = (r % 2) * (cellW * 0.5);
      for (let rep = -1; rep <= 1; rep++) {
        const x = c * cellW + shift + rep * size + 4;
        const y = r * cellH + 4;
        if (x > size || x + cellW < 0) continue;
        const w = cellW - 8;
        const h = cellH - 8;
        ctx.fillStyle = tones[(r * 3 + c) % tones.length];
        drawRoundRect(ctx, x, y, w, h, 8);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 250, 238, 0.28)';
        ctx.lineWidth = 2;
        drawRoundRect(ctx, x + 2, y + 2, w - 4, h - 4, 6);
        ctx.stroke();
      }
    }
  }

  // Warme Sandstein-Sprenkel
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    ctx.fillStyle = rng() > 0.45 ? 'rgba(255, 249, 236, 0.16)' : 'rgba(148, 125, 96, 0.16)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 1.1);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createGravelTexture() {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(99104);

  ctx.fillStyle = '#d5c5ab';
  ctx.fillRect(0, 0, size, size);

  const pebbles = ['#e6d9c3', '#c8b79b', '#b9a68b', '#efe5d3', '#bfa989'];
  for (let i = 0; i < 1500; i++) {
    ctx.fillStyle = pebbles[Math.floor(rng() * pebbles.length)];
    ctx.beginPath();
    ctx.ellipse(
      rng() * size,
      rng() * size,
      1.2 + rng() * 2.6,
      1.0 + rng() * 2.0,
      rng() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.4, 6.5);
  tex.needsUpdate = true;
  return tex;
}

function createWaterRippleTexture() {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(55219);

  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, '#4bb3c6');
  grad.addColorStop(0.25, '#64cadb');
  grad.addColorStop(0.5, '#73d4e3');
  grad.addColorStop(0.75, '#60c6d8');
  grad.addColorStop(1, '#4bb3c6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Sanfte fließende Lichtwellen in Z-Richtung (y auf Canvas)
  ctx.lineCap = 'round';
  for (let i = 0; i < 95; i++) {
    const x = 18 + rng() * (size - 36);
    const y = rng() * size;
    const len = 18 + rng() * 44;
    ctx.strokeStyle =
      rng() > 0.35
        ? `rgba(225, 252, 255, ${0.18 + rng() * 0.24})`
        : `rgba(42, 134, 156, ${0.15 + rng() * 0.16})`;
    ctx.lineWidth = 1.6 + rng() * 2.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rng() - 0.5) * 14, y + len * 0.5, x + (rng() - 0.5) * 6, y + len);
    ctx.stroke();
  }

  // Kleine weiße Glitzer-Kringel
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = 'rgba(240, 254, 255, 0.34)';
    ctx.beginPath();
    ctx.ellipse(rng() * size, rng() * size, 2 + rng() * 3, 5 + rng() * 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 7.5);
  tex.needsUpdate = true;
  return tex;
}

function createAwningStripeTexture(colorA = '#7ea383', colorB = '#fbf3e2') {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const stripes = 8;
  const w = size / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * w, 0, w + 1, size);
  }
  // Feine Stoff-Webung
  ctx.fillStyle = 'rgba(65, 50, 34, 0.06)';
  for (let y = 0; y < size; y += 6) {
    ctx.fillRect(0, y, size, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createSignTexture(title, subtitle = '', style = 'wood') {
  const w = 512;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  if (style === 'chalk') {
    ctx.fillStyle = '#33403c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5ebcf';
    ctx.lineWidth = 8;
    drawRoundRect(ctx, 16, 16, w - 32, h - 32, 18);
    ctx.stroke();

    // Kleines Kreide-Brezel-Symbol oben
    ctx.strokeStyle = '#f5d28b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(240, 62, 22, 16, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(272, 62, 22, 16, 0.35, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fff9ea';
    ctx.font = 'bold 42px "Trebuchet MS", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, 132);

    if (subtitle) {
      ctx.fillStyle = '#f6d99a';
      ctx.font = 'bold 30px "Trebuchet MS", "Nunito", sans-serif';
      ctx.fillText(subtitle, w / 2, 192);
    }
  } else if (style === 'paw') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ddb07c');
    grad.addColorStop(1, '#be8b54');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fff4de';
    ctx.lineWidth = 8;
    drawRoundRect(ctx, 14, 14, w - 28, h - 28, 22);
    ctx.stroke();

    // Pfoten-Emblem links
    ctx.fillStyle = '#5a3519';
    ctx.beginPath();
    ctx.ellipse(98, 146, 28, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    const toes = [
      [70, 108, -0.35],
      [90, 94, -0.1],
      [112, 95, 0.12],
      [130, 110, 0.35]
    ];
    for (const [tx, ty, rot] of toes) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#4a2912';
    ctx.font = 'bold 44px "Trebuchet MS", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 314, 108);
    if (subtitle) {
      ctx.fillStyle = '#6f4120';
      ctx.font = 'bold 28px "Trebuchet MS", "Nunito", sans-serif';
      ctx.fillText(subtitle, 314, 168);
    }
  } else if (style === 'flower') {
    ctx.fillStyle = '#fbf3df';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8db4cf';
    ctx.lineWidth = 10;
    drawRoundRect(ctx, 16, 16, w - 32, h - 32, 22);
    ctx.stroke();

    // Blümchen-Ecken
    const corners = [
      [54, 54],
      [w - 54, 54],
      [54, h - 54],
      [w - 54, h - 54]
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#f2a1b3';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f3cb57';
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#4e5f73';
    ctx.font = 'bold 48px "Trebuchet MS", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, 106);
    if (subtitle) {
      ctx.fillStyle = '#738b6b';
      ctx.font = 'bold 28px "Trebuchet MS", "Nunito", sans-serif';
      ctx.fillText(subtitle, w / 2, 168);
    }
  } else {
    // Warmes Bäckerei-Holzschild
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#f8ebd2');
    grad.addColorStop(1, '#ecd6b1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8b5a34';
    ctx.lineWidth = 10;
    drawRoundRect(ctx, 14, 14, w - 28, h - 28, 22);
    ctx.stroke();

    ctx.fillStyle = '#6a3c1d';
    ctx.font = 'bold 50px "Trebuchet MS", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, 104);
    if (subtitle) {
      ctx.fillStyle = '#9c5b32';
      ctx.font = 'bold 28px "Trebuchet MS", "Nunito", sans-serif';
      ctx.fillText(subtitle, w / 2, 168);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMailboxEmblemTexture() {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f2c85b';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#3b648f';
  ctx.lineWidth = 6;
  drawRoundRect(ctx, 10, 10, size - 20, size - 20, 14);
  ctx.stroke();

  // Briefumschlag-Icon
  ctx.fillStyle = '#fffaf0';
  drawRoundRect(ctx, 26, 38, 76, 52, 6);
  ctx.fill();
  ctx.strokeStyle = '#3b648f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, 42);
  ctx.lineTo(64, 68);
  ctx.lineTo(100, 42);
  ctx.stroke();

  // Kleines rotes Herz-Siegel
  ctx.fillStyle = '#d9534f';
  ctx.beginPath();
  ctx.arc(64, 67, 6.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGlowSpriteTexture(innerRgba, midRgba) {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const c = size * 0.5;
  const g = ctx.createRadialGradient(c, c, 2, c, c, c - 2);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.4, midRgba);
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBeachBallTexture() {
  const w = 256;
  const h = 128;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const stripes = ['#f25c54', '#fffaf0', '#f7cb4d', '#fffaf0', '#54b2e8', '#fffaf0'];
  const sw = w / stripes.length;
  for (let i = 0; i < stripes.length; i++) {
    ctx.fillStyle = stripes[i];
    ctx.fillRect(i * sw, 0, sw + 1, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCoastalOceanTexture() {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(88317);

  // Türkis-aquamarines Küstenmeer
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#3da9c2');
  grad.addColorStop(0.45, '#52c0d4');
  grad.addColorStop(0.8, '#66d1de');
  grad.addColorStop(1, '#3da9c2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Sanfte gemalte Stop-Motion-Wellenlinien & weiße Schaumkronen
  ctx.lineCap = 'round';
  for (let i = 0; i < 85; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 18 + rng() * 36;
    ctx.strokeStyle =
      rng() > 0.32
        ? `rgba(232, 254, 255, ${0.22 + rng() * 0.28})`
        : `rgba(34, 128, 152, ${0.14 + rng() * 0.16})`;
    ctx.lineWidth = 1.8 + rng() * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y - 4 + rng() * 8, x + len, y);
    ctx.stroke();
  }

  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = 'rgba(245, 254, 255, 0.36)';
    ctx.beginPath();
    ctx.ellipse(rng() * size, rng() * size, 4 + rng() * 7, 1.8 + rng() * 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 5);
  tex.needsUpdate = true;
  return tex;
}

function createBoardwalkTexture() {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(61942);

  // Helles sonnengebleichtes Strandpromenaden-Holz
  ctx.fillStyle = '#e7dcc8';
  ctx.fillRect(0, 0, size, size);

  const plankCount = 10;
  const pw = size / plankCount;
  const tones = ['#ede3d0', '#e3d6be', '#f0e7d6', '#ddd0b7'];
  for (let i = 0; i < plankCount; i++) {
    const x = i * pw;
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(x + 1.5, 0, pw - 3, size);

    // Feine Holzmaserung
    ctx.fillStyle = 'rgba(150, 128, 102, 0.12)';
    for (let s = 0; s < 5; s++) {
      ctx.fillRect(x + 3 + rng() * (pw - 6), 0, 1.4, size);
    }

    // Dunkle Fuge zwischen den Planken
    ctx.fillStyle = 'rgba(116, 98, 78, 0.36)';
    ctx.fillRect(x, 0, 1.8, size);

    // Kleine Nagelpünktchen
    ctx.fillStyle = 'rgba(104, 88, 70, 0.42)';
    ctx.beginPath();
    ctx.arc(x + pw * 0.5, 28, 1.8, 0, Math.PI * 2);
    ctx.arc(x + pw * 0.5, size - 28, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 1.2);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createCoastalSignTexture(title, subtitle = '') {
  const w = 512;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Weiß gestrichenes Küsten-Holzschild mit marineblauem Rahmen & Wellen-Akzent
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fcfaf4');
  grad.addColorStop(1, '#eee7d9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#335d8a';
  ctx.lineWidth = 10;
  drawRoundRect(ctx, 14, 14, w - 28, h - 28, 22);
  ctx.stroke();

  ctx.strokeStyle = '#7bbad1';
  ctx.lineWidth = 4;
  drawRoundRect(ctx, 28, 28, w - 56, h - 56, 16);
  ctx.stroke();

  // Zarte stilisierte Wellenlinie unten
  ctx.strokeStyle = '#5bb3cc';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 76; x <= w - 76; x += 24) {
    ctx.moveTo(x, 204);
    ctx.quadraticCurveTo(x + 12, 192, x + 24, 204);
  }
  ctx.stroke();

  ctx.fillStyle = '#24486e';
  ctx.font = 'bold 46px "Trebuchet MS", "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, w / 2, 102);

  if (subtitle) {
    ctx.fillStyle = '#4e83a8';
    ctx.font = 'bold 28px "Trebuchet MS", "Nunito", sans-serif';
    ctx.fillText(subtitle, w / 2, 158);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// NeighborhoodBuilder – „Die Schnurr-Allee“
// ---------------------------------------------------------------------------

export class NeighborhoodBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'SchnurrAlleeNeighborhood';
    this.scene.add(this.root);

    this.feltBump = createFeltBumpMap();
    this.shadowTex = createSoftShadowTexture();
    this.ownedTextures = [];
    this.currentSeason = 'spring';
    this.sharedMaterials = this._createSharedMaterials();

    // Animierbare & Hover-Referenzen
    this.mailboxGroup = null;
    this.frontBenchGroup = null;
    this.eastBenchGroup = null;
    this.bikeRackGroup = null;
    this.bakeryGroup = null;
    this.iceCreamGroup = null;
    this.blumenLieslGroup = null;
    this.hoverStaticTargets = [];
    this.mailboxFlag = null;
    this.mailboxLid = null;
    this.mailboxLetter = null;
    this.mailboxHalo = null;
    this.mailboxHaloMat = null;
    this.mailboxSparkles = [];
    this._mailboxOpenTimer = 0;
    this._mailboxFlagAngle = -Math.PI * 0.48;
    this._mailboxLidAngle = 0;

    this.smokePuffs = [];
    this.creekWaterTex = null;
    this.creekWaterMat = null;
    this.creekShimmers = [];
    this.creekReeds = [];
    this.lilyPads = [];
    this.bridgeBulbs = [];
    this.bridgeLight = null;
    this.lanterns = [];
    this.eveningWindows = []; // { mat, baseIntensity, maxIntensity }

    // Ruhige, aufgeräumte Wiesen-Landschaft direkt hinter Haus & Garten (z = -12 bis -28)
    this.valleySeasonMats = {
      hillNear: [],
      hillMid: [],
      pineDark: null,
      pineLight: null
    };
    this.valleyWaterTex = null;
    this.valleyWaterMat = null;
    this.valleyWaterShimmers = [];
    this.valleyReeds = [];
    this.winterSnowMeshes = [];

    // Figuren & Fahrzeuge
    this.childrenMap = new Map(); // id -> rig
    this.strollersMap = new Map(); // id -> rig
    this.mailmanRig = null;
    this.bikeRig = null;
    this.carRig = null;

    // Lebendige Stadt-Ereignisse & Jahreszeiten-Szenen
    this.interactables = [];
    this.umbrellaShared = null;
    this.roofBirdRig = null;
    this.strayCatRig = null;
    this.dogWalkerRig = null;
    this.winterTownGroup = null;
    this.springTownGroup = null;
    this.summerTownGroup = null;
    this.autumnTownGroup = null;
    this.winterTownKids = [];
    this.seasonTownSnowballs = [];
    this.springFlowerStands = [];
    this.summerPinwheels = [];
    this.summerBeachBall = null;
    this.autumnRustleLeaves = [];
    this.autumnLanterns = [];
    this._leashScratchA = new THREE.Vector3();
    this._leashScratchB = new THREE.Vector3();

    // Haus-Theme-Umschaltung ('home' = Schnurr-Allee, 'forestCabin' = Waldlichtung, 'coastalVilla' = Küsten-Villa)
    this.activeHouseId = 'home';
    this.forestBackdropGroup = null;
    this.coastalBackdropGroup = null;
    this.coastalWaterTex = null;
    this.coastalBoats = [];
    this.coastalWaveFoams = [];
    this.coastalBeaconGlassMat = null;
    this.coastalBeaconHaloMat = null;
    this.cityStreetDecorGroup = null;
    this.leftNeighborhoodGroup = null;
    this.rightNeighborhoodGroup = null;
    this.lanternsGroup = null;
    this.valleyCottageGroups = [];
    this.charactersVehiclesGroup = null;
    this.livingTownEventsGroup = null;
    this.seasonalTownScenesGroup = null;

    // Alle Baugruppen errichten (streng nach Goldener Sichtachsen-Regel!)
    this._buildGroundAndStreets();
    this._buildFrontYardAndFence();
    this._buildMailbox();
    this._buildLeftNeighborhood();
    this._buildRightNeighborhood();
    this._buildLanternsAndFarVillage();
    this._buildValleyLandscape();
    this._buildCharactersAndVehicles();
    this._buildLivingTownEvents();
    this._buildSeasonalTownScenes();
    this._buildForestBackdrop();
    this._buildCoastalBackdrop();
    this.setSeason('spring');
  }

  _trackTex(tex) {
    if (tex) this.ownedTextures.push(tex);
    return tex;
  }

  _makeFeltPhysical(baseHex, accentHex = null, stripes = false) {
    return new THREE.MeshPhysicalMaterial({
      map: createFeltTexture(baseHex, accentHex || baseHex, stripes),
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      roughness: 0.92,
      metalness: 0.0,
      sheen: 0.72,
      sheenRoughness: 0.82,
      sheenColor: new THREE.Color('#fff1dc')
    });
  }

  _createSharedMaterials() {
    const bump = this.feltBump;
    const neutralFelt = createFeltTexture('#f5f5f5', '#e4e4e4', false);
    const cobbleTex = this._trackTex(createCobblestoneTexture());
    const sandstoneTex = this._trackTex(createSandstoneTexture());
    const gravelTex = this._trackTex(createGravelTexture());
    const awningTex = this._trackTex(createAwningStripeTexture('#7ca484', '#faf1de'));
    const flowerAwningTex = this._trackTex(createAwningStripeTexture('#ef9eb2', '#fff8ec'));
    const mintAwningTex = this._trackTex(createAwningStripeTexture('#88ccb5', '#fff8eb'));

    return {
      meadow: new THREE.MeshStandardMaterial({
        color: '#86c064',
        map: neutralFelt,
        bumpMap: bump,
        bumpScale: 0.026,
        emissive: '#182a0f',
        emissiveIntensity: 0.05,
        roughness: 0.95
      }),
      sidewalk: new THREE.MeshStandardMaterial({
        map: sandstoneTex,
        bumpMap: bump,
        bumpScale: 0.015,
        roughness: 0.88
      }),
      curb: new THREE.MeshStandardMaterial({
        color: '#d3c2a8',
        bumpMap: bump,
        bumpScale: 0.018,
        roughness: 0.86
      }),
      cobble: new THREE.MeshStandardMaterial({
        map: cobbleTex,
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.9
      }),
      gravel: new THREE.MeshStandardMaterial({
        map: gravelTex,
        bumpMap: bump,
        bumpScale: 0.024,
        roughness: 0.92
      }),
      woodWarm: new THREE.MeshStandardMaterial({
        color: '#b77f4c',
        roughness: 0.74,
        metalness: 0.04
      }),
      woodDark: new THREE.MeshStandardMaterial({
        color: '#764b2a',
        roughness: 0.78,
        metalness: 0.05
      }),
      woodLight: new THREE.MeshStandardMaterial({
        color: '#deb888',
        roughness: 0.72,
        metalness: 0.03
      }),
      woodCream: new THREE.MeshStandardMaterial({
        color: '#f6ebd6',
        bumpMap: bump,
        bumpScale: 0.014,
        roughness: 0.76
      }),
      stoneWarm: new THREE.MeshStandardMaterial({
        color: '#cab99f',
        bumpMap: bump,
        bumpScale: 0.02,
        roughness: 0.9
      }),
      stonePebble: new THREE.MeshStandardMaterial({
        color: '#b8aa97',
        bumpMap: bump,
        bumpScale: 0.02,
        roughness: 0.88
      }),
      apricotWall: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#efb98e', '#dfa072', false),
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.92
      }),
      cottageBlue: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#a9c9dd', '#8eb2ca', false),
        bumpMap: bump,
        bumpScale: 0.026,
        roughness: 0.92
      }),
      cottageYellow: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#f4dc95', '#e4c574', false),
        bumpMap: bump,
        bumpScale: 0.026,
        roughness: 0.92
      }),
      roofTerracotta: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#c56a4b', '#a85237', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.86
      }),
      roofRose: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#c97a76', '#aa5f5c', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.86
      }),
      awningSage: new THREE.MeshStandardMaterial({
        map: awningTex,
        bumpMap: bump,
        bumpScale: 0.02,
        roughness: 0.9
      }),
      awningFlower: new THREE.MeshStandardMaterial({
        map: flowerAwningTex,
        bumpMap: bump,
        bumpScale: 0.02,
        roughness: 0.9
      }),
      awningMint: new THREE.MeshStandardMaterial({
        map: mintAwningTex,
        bumpMap: bump,
        bumpScale: 0.02,
        roughness: 0.9
      }),
      leafGreen: new THREE.MeshStandardMaterial({
        color: '#6eb054',
        map: neutralFelt,
        bumpMap: bump,
        bumpScale: 0.024,
        emissive: '#14260e',
        emissiveIntensity: 0.05,
        roughness: 0.88
      }),
      leafLight: new THREE.MeshStandardMaterial({
        color: '#8dc966',
        map: neutralFelt,
        bumpMap: bump,
        bumpScale: 0.024,
        emissive: '#182b10',
        emissiveIntensity: 0.05,
        roughness: 0.88
      }),
      leafDeep: new THREE.MeshStandardMaterial({
        color: '#528a48',
        map: neutralFelt,
        bumpMap: bump,
        bumpScale: 0.024,
        emissive: '#10200c',
        emissiveIntensity: 0.05,
        roughness: 0.9
      }),
      cherryPink: new THREE.MeshStandardMaterial({
        color: '#f6bfd0',
        map: neutralFelt,
        bumpMap: bump,
        bumpScale: 0.028,
        emissive: '#381822',
        emissiveIntensity: 0.06,
        roughness: 0.9
      }),
      cherryLight: new THREE.MeshStandardMaterial({
        color: '#fbd5e1',
        map: neutralFelt,
        bumpMap: bump,
        bumpScale: 0.026,
        emissive: '#3a2029',
        emissiveIntensity: 0.06,
        roughness: 0.9
      }),
      ironDark: new THREE.MeshStandardMaterial({
        color: '#3c4542',
        roughness: 0.45,
        metalness: 0.55
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#e3b852',
        roughness: 0.3,
        metalness: 0.72
      }),
      terracottaPot: new THREE.MeshStandardMaterial({
        color: '#c96f4b',
        roughness: 0.78
      }),
      paperWhite: new THREE.MeshStandardMaterial({
        color: '#fffbf2',
        roughness: 0.85
      }),
      waxRed: new THREE.MeshStandardMaterial({
        color: '#d94d48',
        roughness: 0.42
      }),
      glassSoft: new THREE.MeshStandardMaterial({
        color: '#dff4ff',
        transparent: true,
        opacity: 0.36,
        roughness: 0.14,
        metalness: 0.08
      }),
      mintPaint: new THREE.MeshStandardMaterial({
        color: '#88ccb5',
        roughness: 0.38,
        metalness: 0.25
      }),
      rubberDark: new THREE.MeshStandardMaterial({
        color: '#34302d',
        roughness: 0.84
      }),
      tireCream: new THREE.MeshStandardMaterial({
        color: '#efe3cd',
        roughness: 0.82
      }),
      leatherBrown: new THREE.MeshStandardMaterial({
        color: '#8e5732',
        roughness: 0.72
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: '#e8e4dc',
        roughness: 0.2,
        metalness: 0.85
      }),
      shadowDisc: new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      })
    };
  }

  // -------------------------------------------------------------------------
  // 1. Boden-Plattform, Bürgersteig, Kopfsteinpflaster-Straße & Grünsaum
  //    (Keinerlei Z-Fighting mit HouseBuilder: Haus/Garten y=0, Trim y=-0.07)
  // -------------------------------------------------------------------------

  _buildGroundAndStreets() {
    const group = new THREE.Group();
    group.name = 'GroundAndStreets';

    // Nahtlose Wiesen-Terrasse auf y_top = -0.025 (Dicke 0.86 -> y = -0.455, greift sauber in farGround y = -0.82!)
    // Ausgespart sind: Haus/Garten-Kern (oben drüber auf y=0), hinterer Gartenweg (z < -4.9) & Wuselbach-Bett (x: 22.05..24.55)
    const addMeadowSlab = (xMin, xMax, zMin, zMax) => {
      const w = xMax - xMin;
      const d = zMax - zMin;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.86, d), this.sharedMaterials.meadow);
      mesh.position.set((xMin + xMax) * 0.5, -0.455, (zMin + zMax) * 0.5);
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    // Vorderer Wiesen- & Straßen-Untergrund West & Ost vom Wuselbach
    addMeadowSlab(-36.0, 22.05, 3.55, 17.5);
    addMeadowSlab(24.55, 40.0, 3.55, 17.5);
    // Linke Nachbarschaft (Bäckerei Krümel, Blumenstand, Kirschbäume)
    addMeadowSlab(-36.0, -10.06, -10.5, 3.58);
    // Rechte Nachbarschaft westlich & östlich des Wuselbachs
    addMeadowSlab(18.65, 22.05, -10.5, 3.58);
    addMeadowSlab(24.55, 40.0, -10.5, 3.58);

    // Sandstein-Bürgersteig (x: -28..34, z: 5.5..7.4, y_top = 0.05 -> sauber über -0.025 & Garten-Rand!)
    const addSidewalkSpan = (xMin, xMax) => {
      const w = xMax - xMin;
      const sw = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 1.9), this.sharedMaterials.sidewalk);
      sw.position.set((xMin + xMax) * 0.5, 0.01, 6.45);
      sw.receiveShadow = true;
      group.add(sw);

      // Feiner abgerundeter Sandstein-Bordstein zur Straße hin
      const curb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.092, 0.13), this.sharedMaterials.curb);
      curb.position.set((xMin + xMax) * 0.5, 0.016, 7.36);
      curb.receiveShadow = true;
      curb.castShadow = true;
      group.add(curb);
    };
    addSidewalkSpan(-28.0, 21.95);
    addSidewalkSpan(24.65, 34.0);

    // Kopfsteinpflaster-Straße „Schnurr-Allee“ (x: -30..36, z: 7.4..11.2, y_top = 0.015)
    const addRoadSpan = (xMin, xMax) => {
      const w = xMax - xMin;
      const road = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, 3.8), this.sharedMaterials.cobble);
      road.position.set((xMin + xMax) * 0.5, -0.015, 9.3);
      road.receiveShadow = true;
      group.add(road);

      // Südlicher leichter Bordstein-Abschluss
      const southEdge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.072, 0.12), this.sharedMaterials.curb);
      southEdge.position.set((xMin + xMax) * 0.5, -0.008, 11.22);
      southEdge.receiveShadow = true;
      group.add(southEdge);
    };
    addRoadSpan(-30.0, 22.0);
    addRoadSpan(24.6, 36.0);

    // Südlicher Wildblumen-Grünsaum (z: 11.2..16.5): flache Klee-/Blümchen-Tuffs & niedrige Holz-Poller (maxHeight <= 0.48m!)
    const rng = mulberry32(31420);
    const puffGeo = new THREE.SphereGeometry(1, 10, 8);
    const bloomGeo = new THREE.SphereGeometry(0.055, 7, 6);
    const bloomMats = ['#fffaf0', '#ffe169', '#f8a8be', '#b8c8ff', '#d6b6ff'].map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65 })
    );

    // Klee- & Wildblumen-Tuffs südlich der Straße (flach <= 0.30m)
    for (let i = 0; i < 42; i++) {
      const fx = -24 + rng() * 54;
      if (fx > 21.3 && fx < 25.3) continue; // Bachbett frei lassen
      const fz = 11.75 + rng() * 4.3;
      const cluster = new THREE.Group();
      cluster.position.set(fx, -0.02, fz);

      const pad = new THREE.Mesh(
        puffGeo,
        i % 2 === 0 ? this.sharedMaterials.leafLight : this.sharedMaterials.leafGreen
      );
      pad.scale.set(0.32 + rng() * 0.24, 0.11 + rng() * 0.06, 0.28 + rng() * 0.2);
      pad.position.y = 0.05;
      cluster.add(pad);

      const blossoms = 3 + (i % 3);
      for (let b = 0; b < blossoms; b++) {
        const a = (b / blossoms) * Math.PI * 2 + rng() * 0.6;
        const r = 0.08 + rng() * 0.18;
        const dot = new THREE.Mesh(bloomGeo, bloomMats[(i + b) % bloomMats.length]);
        dot.position.set(Math.cos(a) * r, 0.14 + rng() * 0.08, Math.sin(a) * r);
        cluster.add(dot);
      }
      setShadows(cluster, false, true);
      group.add(cluster);
    }

    // Niedrige gedrechselte Holz-Poller entlang des südlichen Straßenrands (h = 0.44m) – nur im Stadt-Theme sichtbar
    const cityStreetDecor = new THREE.Group();
    cityStreetDecor.name = 'CityStreetBollards';
    const bollardGeo = new THREE.CylinderGeometry(0.075, 0.095, 0.4, 10);
    const bollardCapGeo = new THREE.SphereGeometry(0.082, 10, 8);
    const bollardXs = [-18.5, -13.5, -8.5, -3.5, 1.5, 6.5, 11.5, 16.5, 20.5, 26.2, 30.5];
    for (const bx of bollardXs) {
      const bGroup = new THREE.Group();
      bGroup.position.set(bx, -0.02, 11.62);
      const post = new THREE.Mesh(bollardGeo, this.sharedMaterials.woodWarm);
      post.position.y = 0.2;
      const cap = new THREE.Mesh(bollardCapGeo, this.sharedMaterials.woodLight);
      cap.scale.set(1, 0.68, 1);
      cap.position.y = 0.41;
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.055, 10),
        this.sharedMaterials.woodCream
      );
      band.position.y = 0.31;
      bGroup.add(post, cap, band);
      setShadows(bGroup, true, true);
      cityStreetDecor.add(bGroup);
    }
    this.cityStreetDecorGroup = cityStreetDecor;
    group.add(cityStreetDecor);

    this.root.add(group);
  }

  // -------------------------------------------------------------------------
  // 2. Vordergrund: Vorgarten-Blumenstreifen, Trittsteine, Törchen,
  //    Garten-Guckzaun, Parkbank & Mint-Fahrrad (maxHeight <= 1.35m!)
  // -------------------------------------------------------------------------

  _buildFrontYardAndFence() {
    const group = new THREE.Group();
    group.name = 'FrontYardAndFence';

    const puffGeo = new THREE.SphereGeometry(1, 10, 8);
    const lavMat = new THREE.MeshStandardMaterial({ color: '#9c7fd1', roughness: 0.82 });
    const lavLightMat = new THREE.MeshStandardMaterial({ color: '#b79be6', roughness: 0.82 });
    const daisyMat = new THREE.MeshStandardMaterial({ color: '#fffcf2', roughness: 0.6 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#f6cb4e', roughness: 0.52 });
    const rosePinkMat = new THREE.MeshStandardMaterial({ color: '#f39bb1', roughness: 0.72 });
    const rosePeachMat = new THREE.MeshStandardMaterial({ color: '#f6b894', roughness: 0.72 });

    // Vorgarten-Blumenstreifen (x: -10.0..6.2, z: 3.6..5.2, alle h <= 0.35m!)
    const bedXs = [
      -9.3, -8.2, -7.1, -5.9, -4.7, -3.5, -2.55,
      -0.45, 0.7, 1.85, 3.0, 4.15, 5.2
    ];
    for (let i = 0; i < bedXs.length; i++) {
      const bx = bedXs[i];
      const bz = 4.25 + ((i % 3) - 1) * 0.34;
      const tuft = new THREE.Group();
      tuft.position.set(bx, -0.02, bz);

      const kind = i % 3;
      if (kind === 0) {
        // Niedriger Buchsbaum-Kissen-Tuff (h ~ 0.24m)
        const main = new THREE.Mesh(puffGeo, this.sharedMaterials.leafDeep);
        main.scale.set(0.34, 0.19, 0.3);
        main.position.y = 0.12;
        const side = new THREE.Mesh(puffGeo, this.sharedMaterials.leafGreen);
        side.scale.set(0.22, 0.15, 0.22);
        side.position.set(0.24, 0.1, 0.08);
        tuft.add(main, side);
      } else if (kind === 1) {
        // Lavendel-Büschel (h ~ 0.33m)
        const base = new THREE.Mesh(puffGeo, this.sharedMaterials.leafGreen);
        base.scale.set(0.28, 0.13, 0.26);
        base.position.y = 0.08;
        tuft.add(base);
        const spikeGeo = new THREE.CapsuleGeometry(0.028, 0.13, 4, 6);
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * Math.PI * 2 + i * 0.4;
          const sp = new THREE.Mesh(spikeGeo, s % 2 === 0 ? lavMat : lavLightMat);
          sp.position.set(Math.cos(a) * 0.14, 0.23 + (s % 2) * 0.03, Math.sin(a) * 0.12);
          sp.rotation.z = Math.cos(a) * 0.18;
          sp.rotation.x = Math.sin(a) * 0.16;
          tuft.add(sp);
        }
      } else {
        // Margeriten-Tuff (h ~ 0.26m)
        const base = new THREE.Mesh(puffGeo, this.sharedMaterials.leafLight);
        base.scale.set(0.3, 0.13, 0.26);
        base.position.y = 0.08;
        tuft.add(base);
        for (let d = 0; d < 5; d++) {
          const a = (d / 5) * Math.PI * 2 + i * 0.5;
          const dx = Math.cos(a) * 0.16;
          const dz = Math.sin(a) * 0.13;
          const dy = 0.21 + (d % 2) * 0.035;
          const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 7), daisyMat);
          fl.position.set(dx, dy, dz);
          const center = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), goldMat);
          center.position.set(dx, dy + 0.012, dz);
          tuft.add(fl, center);
        }
      }
      setShadows(tuft, true, true);
      group.add(tuft);
    }

    // Geschwungene Trittsteine zum Hauseingang (x ≈ -1.5, z: 3.75..5.35)
    const entryStones = [
      [-1.55, 3.85, 0.34, 0.12],
      [-1.38, 4.38, 0.32, -0.18],
      [-1.52, 4.92, 0.35, 0.09],
      [-1.44, 5.36, 0.3, -0.1]
    ];
    for (const [sx, sz, r, rot] of entryStones) {
      const slab = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.94, r * 1.04, 0.055, 9),
        this.sharedMaterials.stoneWarm
      );
      slab.scale.set(1.22, 1, 0.82);
      slab.position.set(sx, 0.005, sz);
      slab.rotation.y = rot;
      slab.receiveShadow = true;
      slab.castShadow = true;
      group.add(slab);
    }

    // Warmes Creme-Holz-Törchen zur Garten-Naht (x = 6.4, z = 5.2, h = 0.78m)
    const gateGroup = new THREE.Group();
    gateGroup.position.set(6.4, 0, 5.2);
    const gatePostGeo = new THREE.BoxGeometry(0.11, 0.76, 0.11);
    const finialGeo = new THREE.SphereGeometry(0.068, 10, 8);
    for (const side of [-0.46, 0.46]) {
      const post = new THREE.Mesh(gatePostGeo, this.sharedMaterials.woodCream);
      post.position.set(side, 0.38, 0);
      const finial = new THREE.Mesh(finialGeo, this.sharedMaterials.woodWarm);
      finial.position.set(side, 0.79, 0);
      gateGroup.add(post, finial);
    }
    // Leicht angelehnter cremeweißer Torflügel
    const gateLeaf = new THREE.Group();
    gateLeaf.position.set(-0.4, 0, 0);
    gateLeaf.rotation.y = -0.22;
    for (let p = 0; p < 5; p++) {
      const px = 0.08 + p * 0.16;
      const picket = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.62, 0.04),
        this.sharedMaterials.woodCream
      );
      picket.position.set(px, 0.35, 0);
      const topRound = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.04, 8),
        this.sharedMaterials.woodCream
      );
      topRound.rotation.x = Math.PI / 2;
      topRound.position.set(px, 0.66, 0);
      gateLeaf.add(picket, topRound);
    }
    for (const ry of [0.22, 0.52]) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.065, 0.05),
        this.sharedMaterials.woodLight
      );
      bar.position.set(0.4, ry, -0.02);
      gateLeaf.add(bar);
    }
    const latch = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), this.sharedMaterials.brass);
    latch.position.set(0.76, 0.46, 0.045);
    gateLeaf.add(latch);
    gateGroup.add(gateLeaf);
    setShadows(gateGroup, true, true);
    group.add(gateGroup);

    // Niedriger Garten-Guckzaun vorne (x: 6.5..18.5, z = 5.25, h = 0.72m!)
    const frontFence = new THREE.Group();
    frontFence.name = 'GardenViewingFence';
    const postGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.72, 10);
    const postCapGeo = new THREE.SphereGeometry(0.064, 10, 8);
    const picketGeo = new THREE.BoxGeometry(0.11, 0.6, 0.042);
    const picketTipGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.042, 8);
    picketTipGeo.rotateX(Math.PI / 2);

    // Pfosten von x = 7.0 bis 18.45
    const fencePosts = [7.0, 9.25, 11.55, 13.85, 16.15, 18.42];
    for (const px of fencePosts) {
      const post = new THREE.Mesh(postGeo, this.sharedMaterials.woodWarm);
      post.position.set(px, 0.36, 5.25);
      const cap = new THREE.Mesh(postCapGeo, this.sharedMaterials.woodLight);
      cap.scale.set(1, 0.72, 1);
      cap.position.set(px, 0.73, 5.25);
      frontFence.add(post, cap);
    }
    // Waagerechte Riegel
    for (const ry of [0.22, 0.54]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(11.45, 0.06, 0.05),
        this.sharedMaterials.woodWarm
      );
      rail.position.set(12.71, ry, 5.22);
      frontFence.add(rail);
    }
    // Abgerundete Latten
    for (let fx = 7.28; fx <= 18.2; fx += 0.34) {
      const picket = new THREE.Mesh(picketGeo, this.sharedMaterials.woodCream);
      picket.position.set(fx, 0.34, 5.26);
      const tip = new THREE.Mesh(picketTipGeo, this.sharedMaterials.woodCream);
      tip.position.set(fx, 0.64, 5.26);
      frontFence.add(picket, tip);
    }
    // Kleine Rankrosen am Guckzaun (flach & zart, h <= 0.75m!)
    const roseSpots = [8.2, 10.4, 13.7, 17.3];
    for (let r = 0; r < roseSpots.length; r++) {
      const rx = roseSpots[r];
      const vine = new THREE.Group();
      vine.position.set(rx, 0, 5.31);
      for (let l = 0; l < 5; l++) {
        const leaf = new THREE.Mesh(puffGeo, l % 2 === 0 ? this.sharedMaterials.leafGreen : this.sharedMaterials.leafLight);
        leaf.scale.set(0.11, 0.09, 0.07);
        leaf.position.set((l - 2) * 0.14, 0.32 + Math.sin(l * 1.4) * 0.18, 0.02);
        vine.add(leaf);
      }
      for (let b = 0; b < 4; b++) {
        const rose = new THREE.Mesh(
          new THREE.SphereGeometry(0.048, 8, 6),
          (r + b) % 2 === 0 ? rosePinkMat : rosePeachMat
        );
        rose.position.set((b - 1.5) * 0.16, 0.44 + (b % 2) * 0.18, 0.05);
        vine.add(rose);
      }
      frontFence.add(vine);
    }
    setShadows(frontFence, true, true);
    group.add(frontFence);

    // 2 flache Kinder-Trittsteine außen am Guckzaun bei x = 11.8 & x = 15.6 (z = 5.65)
    for (const kx of [11.8, 15.6]) {
      const stepGroup = new THREE.Group();
      stepGroup.position.set(kx, 0.05, 5.65);
      const step = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.42, 0.075, 10),
        this.sharedMaterials.stoneWarm
      );
      step.scale.set(1.25, 1, 0.82);
      step.position.y = 0.036;
      const miniClover = new THREE.Mesh(puffGeo, this.sharedMaterials.leafLight);
      miniClover.scale.set(0.13, 0.06, 0.11);
      miniClover.position.set(0.4, 0.03, -0.14);
      stepGroup.add(step, miniClover);
      setShadows(stepGroup, true, true);
      group.add(stepGroup);
    }

    // Gemütliche Holz-Parkbank am rückwärtigen Gehwegrand bei (-7.8, 0.05, 5.88), Blick zur Straße (+Z)
    const frontBench = this._buildParkBench(-7.8, 0.05, 5.88, 0);
    frontBench.name = 'FrontParkBench';
    tagTree(frontBench, {
      hoverInfo: {
        kind: 'object',
        title: 'Parkbank an der Schnurr-Allee',
        icon: '🪑',
        desc: 'Gemütlicher Rastplatz für Spaziergänger'
      }
    });
    this.frontBenchGroup = frontBench;
    this.hoverStaticTargets.push(frontBench);
    group.add(frontBench);

    // Fahrradständer mit parkendem Mint-Fahrrad am rückwärtigen Gehwegrand bei (-11.4, 0.05, 5.78)
    const bikeRack = this._buildParkedMintBike(-11.4, 0.05, 5.78);
    bikeRack.name = 'ParkedMintBikeRack';
    tagTree(bikeRack, {
      hoverInfo: {
        kind: 'object',
        title: 'Fahrradständer mit Mint-Fahrrad',
        icon: '🚲',
        desc: 'Gemütliches Retro-Fahrrad mit Blumenkorb am Gehwegrand'
      }
    });
    this.bikeRackGroup = bikeRack;
    this.hoverStaticTargets.push(bikeRack);
    group.add(bikeRack);

    this.root.add(group);
  }

  _buildParkBench(x, y, z, rotY = 0) {
    const bench = new THREE.Group();
    bench.position.set(x, y, z);
    bench.rotation.y = rotY;

    // 2 geschwungene Seitengestelle (dunkles Eisen / dunkles Holz)
    const legGeo = new THREE.BoxGeometry(0.07, 0.42, 0.07);
    const armGeo = new THREE.BoxGeometry(0.065, 0.055, 0.48);
    for (const sx of [-0.74, 0.74]) {
      const fLeg = new THREE.Mesh(legGeo, this.sharedMaterials.ironDark);
      fLeg.position.set(sx, 0.21, 0.2);
      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.07), this.sharedMaterials.ironDark);
      bLeg.position.set(sx, 0.39, -0.2);
      bLeg.rotation.x = -0.12;
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.46), this.sharedMaterials.ironDark);
      strut.position.set(sx, 0.39, 0.0);
      const arm = new THREE.Mesh(armGeo, this.sharedMaterials.woodDark);
      arm.position.set(sx, 0.56, 0.02);
      const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.05), this.sharedMaterials.ironDark);
      armPost.position.set(sx, 0.48, 0.2);
      bench.add(fLeg, bLeg, strut, arm, armPost);
    }

    // Sitz-Latten
    for (let i = 0; i < 3; i++) {
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(1.66, 0.048, 0.13),
        i === 1 ? this.sharedMaterials.woodLight : this.sharedMaterials.woodWarm
      );
      slat.position.set(0, 0.425, -0.14 + i * 0.145);
      bench.add(slat);
    }
    // Rückenlehnen-Latten
    for (let i = 0; i < 2; i++) {
      const back = new THREE.Mesh(
        new THREE.BoxGeometry(1.66, 0.12, 0.045),
        i === 0 ? this.sharedMaterials.woodWarm : this.sharedMaterials.woodLight
      );
      back.position.set(0, 0.58 + i * 0.155, -0.22 - i * 0.02);
      back.rotation.x = -0.14;
      bench.add(back);
    }

    setShadows(bench, true, true);
    return bench;
  }

  _buildParkedMintBike(x, y, z) {
    const rackGroup = new THREE.Group();
    rackGroup.position.set(x, y, z);

    // Fahrradständer (2 niedrige Metall-Bügel)
    const hoopGeo = new THREE.TorusGeometry(0.28, 0.022, 8, 18, Math.PI);
    for (const rx of [-0.36, 0.36]) {
      const hoop = new THREE.Mesh(hoopGeo, this.sharedMaterials.ironDark);
      hoop.position.set(rx, 0.02, 0);
      hoop.rotation.y = Math.PI / 2;
      rackGroup.add(hoop);
    }
    const baseBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.03, 0.1),
      this.sharedMaterials.ironDark
    );
    baseBar.position.set(0, 0.015, 0);
    rackGroup.add(baseBar);

    // Parkendes Mint-Fahrrad (h ≈ 0.92m), platzsparend parallel zum Gehwegrand abgestellt
    const bike = new THREE.Group();
    bike.position.set(0.02, 0.0, 0.04);
    bike.rotation.y = Math.PI / 2 - 0.16;
    bike.rotation.z = 0.07;

    const wheelRadius = 0.28;
    const wheelGeo = new THREE.TorusGeometry(wheelRadius, 0.032, 10, 22);
    const rimGeo = new THREE.TorusGeometry(wheelRadius - 0.02, 0.012, 8, 20);
    const hubGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8);
    hubGeo.rotateZ(Math.PI / 2);

    for (const wz of [-0.42, 0.42]) {
      const wGroup = new THREE.Group();
      wGroup.position.set(0, wheelRadius + 0.02, wz);
      const tire = new THREE.Mesh(wheelGeo, this.sharedMaterials.tireCream);
      tire.rotation.y = Math.PI / 2;
      const rim = new THREE.Mesh(rimGeo, this.sharedMaterials.chrome);
      rim.rotation.y = Math.PI / 2;
      const hub = new THREE.Mesh(hubGeo, this.sharedMaterials.chrome);
      wGroup.add(tire, rim, hub);
      for (let s = 0; s < 4; s++) {
        const sp = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006, 0.006, wheelRadius * 1.9, 5),
          this.sharedMaterials.chrome
        );
        sp.rotation.x = (s / 4) * Math.PI;
        wGroup.add(sp);
      }
      bike.add(wGroup);
    }

    // Mintgrüner Retro-Rahmen
    const tube = (len, r = 0.02) => new THREE.CylinderGeometry(r, r, len, 8);
    const downTube = new THREE.Mesh(tube(0.62), this.sharedMaterials.mintPaint);
    downTube.position.set(0, 0.44, 0.04);
    downTube.rotation.x = 0.92;
    const seatTube = new THREE.Mesh(tube(0.46), this.sharedMaterials.mintPaint);
    seatTube.position.set(0, 0.5, -0.18);
    seatTube.rotation.x = -0.24;
    const headTube = new THREE.Mesh(tube(0.48), this.sharedMaterials.mintPaint);
    headTube.position.set(0, 0.52, 0.34);
    headTube.rotation.x = -0.22;
    const rearStay = new THREE.Mesh(tube(0.44, 0.016), this.sharedMaterials.mintPaint);
    rearStay.position.set(0, 0.36, -0.3);
    rearStay.rotation.x = 1.15;

    // Ledersattel & geschwungener Lenker
    const saddle = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 10, 8),
      this.sharedMaterials.leatherBrown
    );
    saddle.scale.set(0.85, 0.45, 1.45);
    saddle.position.set(0, 0.74, -0.23);

    const handleBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.46, 8),
      this.sharedMaterials.chrome
    );
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 0.78, 0.28);

    // Kleiner Bastkorb vorne mit Blümchen
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.095, 0.16, 10),
      this.sharedMaterials.woodLight
    );
    basket.position.set(0, 0.66, 0.46);
    const bLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), this.sharedMaterials.leafLight);
    bLeaf.scale.set(1.1, 0.65, 1.0);
    bLeaf.position.set(0, 0.74, 0.46);
    const bBloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 7, 6),
      new THREE.MeshStandardMaterial({ color: '#ffd95e', roughness: 0.55 })
    );
    bBloom.position.set(0.03, 0.79, 0.48);

    bike.add(downTube, seatTube, headTube, rearStay, saddle, handleBar, basket, bLeaf, bBloom);
    rackGroup.add(bike);
    setShadows(rackGroup, true, true);
    return rackGroup;
  }

  // -------------------------------------------------------------------------
  // 3. Anklickbarer Retro-Briefkasten (x = 6.15, z = 5.70, h = 1.12m)
  // -------------------------------------------------------------------------

  _buildMailbox() {
    const mb = new THREE.Group();
    mb.name = 'RetroMailbox';
    mb.position.set(6.15, 0.05, 5.7);

    const postBlueMat = new THREE.MeshStandardMaterial({
      color: '#4674a6',
      roughness: 0.42,
      metalness: 0.16
    });
    const butterYellowMat = new THREE.MeshStandardMaterial({
      color: '#f2c85b',
      roughness: 0.46,
      metalness: 0.12
    });
    const flagRedMat = new THREE.MeshStandardMaterial({
      color: '#de4942',
      roughness: 0.36,
      metalness: 0.1
    });
    const emblemTex = this._trackTex(createMailboxEmblemTexture());
    const emblemMat = new THREE.MeshStandardMaterial({
      map: emblemTex,
      roughness: 0.45
    });

    // Holzpfosten mit Fuß & geschwungener Konsole (y: 0..0.82)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.09, 0.19),
      this.sharedMaterials.stoneWarm
    );
    plinth.position.y = 0.045;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.78, 0.11),
      this.sharedMaterials.woodWarm
    );
    post.position.y = 0.44;
    const bracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.055, 0.38),
      this.sharedMaterials.woodDark
    );
    bracket.position.set(0, 0.82, 0.02);
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.22, 0.06),
      this.sharedMaterials.woodWarm
    );
    strut.position.set(0, 0.73, 0.11);
    strut.rotation.x = 0.55;
    mb.add(plinth, post, bracket, strut);

    // Postblauer/buttergelber Retro-Kasten mit Tonnendach (Top bei y = 1.12m!)
    const boxY = 0.94;
    const lowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.44), postBlueMat);
    lowerBox.position.set(0, boxY - 0.02, 0.02);
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.44, 16, 1, false, 0, Math.PI),
      postBlueMat
    );
    barrel.rotation.z = Math.PI / 2;
    barrel.rotation.y = Math.PI / 2;
    barrel.position.set(0, boxY + 0.04, 0.02);
    // Buttergelber Zierrand & Seiten-Emblem
    const trimBand = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.036, 0.455), butterYellowMat);
    trimBand.position.set(0, boxY - 0.075, 0.02);
    const badgeL = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.12), emblemMat);
    badgeL.rotation.y = -Math.PI / 2;
    badgeL.position.set(-0.146, boxY + 0.01, 0.02);
    const badgeR = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.12), emblemMat);
    badgeR.rotation.y = Math.PI / 2;
    badgeR.position.set(0.146, boxY + 0.01, 0.02);
    mb.add(lowerBox, barrel, trimBand, badgeL, badgeR);

    // Klappbarer Deckel vorne (this.mailboxLid) – Scharnier unten bei z = +0.24
    this.mailboxLid = new THREE.Group();
    this.mailboxLid.position.set(0, boxY - 0.08, 0.24);
    const lidLower = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.13, 0.028), butterYellowMat);
    lidLower.position.set(0, 0.065, 0.01);
    const lidArch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.142, 0.142, 0.028, 16, 1, false, 0, Math.PI),
      butterYellowMat
    );
    lidArch.rotation.z = Math.PI / 2;
    lidArch.rotation.y = Math.PI / 2;
    lidArch.position.set(0, 0.125, 0.01);
    const lidHandle = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), this.sharedMaterials.brass);
    lidHandle.position.set(0, 0.2, 0.04);
    this.mailboxLid.add(lidLower, lidArch, lidHandle);
    mb.add(this.mailboxLid);

    // Kleiner sichtbarer weißer Brief darin (this.mailboxLetter)
    this.mailboxLetter = new THREE.Group();
    this.mailboxLetter.position.set(0, boxY - 0.01, 0.22);
    const envBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.11, 0.022),
      this.sharedMaterials.paperWhite
    );
    envBody.rotation.x = 0.22;
    const seal = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), this.sharedMaterials.waxRed);
    seal.scale.set(1, 1, 0.4);
    seal.position.set(0, 0.005, 0.016);
    this.mailboxLetter.add(envBody, seal);
    this.mailboxLetter.visible = false;
    mb.add(this.mailboxLetter);

    // Animierbare rote Post-Fahne rechts (this.mailboxFlag)
    this.mailboxFlag = new THREE.Group();
    this.mailboxFlag.position.set(0.155, boxY + 0.01, 0.05);
    const flagPivotPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8),
      this.sharedMaterials.brass
    );
    flagPivotPin.rotation.z = Math.PI / 2;
    const flagArm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.22, 0.028), flagRedMat);
    flagArm.position.set(0.012, 0.11, 0);
    const flagTab = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.075, 0.095), flagRedMat);
    flagTab.position.set(0.012, 0.195, -0.042);
    this.mailboxFlag.add(flagPivotPin, flagArm, flagTab);
    this.mailboxFlag.rotation.x = this._mailboxFlagAngle;
    mb.add(this.mailboxFlag);

    // Warmes goldenes Glüh-Halo & Glitzer-Partikel bei ungelesener Post
    const haloTex = this._trackTex(
      createGlowSpriteTexture('rgba(255, 244, 186, 0.92)', 'rgba(255, 206, 92, 0.36)')
    );
    this.mailboxHaloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.mailboxHalo = new THREE.Sprite(this.mailboxHaloMat);
    this.mailboxHalo.position.set(0, 1.02, 0.08);
    this.mailboxHalo.scale.set(1.15, 1.15, 1);
    this.mailboxHalo.visible = false;
    mb.add(this.mailboxHalo);

    const sparkMat = new THREE.MeshBasicMaterial({
      color: '#ffe685',
      transparent: true,
      opacity: 0.9
    });
    const sparkGeo = new THREE.OctahedronGeometry(0.036, 0);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(sparkGeo, sparkMat);
      sp.visible = false;
      mb.add(sp);
      this.mailboxSparkles.push({ mesh: sp, phase: i * (Math.PI * 0.5) });
    }

    setShadows(mb, true, true);
    // Alle Meshes für Raycasting & Hover-Inspektor taggen!
    tagTree(mb, {
      interact: 'mailbox',
      hoverInfo: {
        kind: 'mailbox',
        title: 'Dorf-Briefkasten',
        icon: '📬',
        desc: 'Hier wirft Opa Emil Postkarten ein'
      }
    });
    this.mailboxGroup = mb;
    this.hoverStaticTargets.push(mb);
    this.root.add(mb);
  }

  // -------------------------------------------------------------------------
  // 4. Linke Nachbarschaft – „Bäckerei Krümel“, Rankbogen, Blumenkarren & Kirschbäume
  // -------------------------------------------------------------------------

  _buildLeftNeighborhood() {
    const group = new THREE.Group();
    group.name = 'LeftNeighborhood';

    // Bäckerei Krümel bei (-15.2, -0.02, -0.2), +7° zur Straße gedreht
    const bakery = new THREE.Group();
    bakery.name = 'BakeryKruemel';
    bakery.position.set(-15.2, -0.02, -0.2);
    bakery.rotation.y = (7 * Math.PI) / 180;

    // Sockel & warmes Apricot-Filz-Mauerwerk
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(4.45, 0.45, 3.85),
      this.sharedMaterials.stoneWarm
    );
    plinth.position.y = 0.225;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(4.25, 3.3, 3.65),
      this.sharedMaterials.apricotWall
    );
    body.position.y = 1.95;
    bakery.add(plinth, body);

    // Creme-Holz-Eckbalken & Fachwerk-Zierleisten
    const cornerGeo = new THREE.BoxGeometry(0.16, 3.38, 0.16);
    for (const cx of [-2.12, 2.12]) {
      for (const cz of [-1.82, 1.82]) {
        const beam = new THREE.Mesh(cornerGeo, this.sharedMaterials.woodCream);
        beam.position.set(cx, 1.96, cz);
        bakery.add(beam);
      }
    }
    const midBeam = new THREE.Mesh(
      new THREE.BoxGeometry(4.38, 0.13, 3.76),
      this.sharedMaterials.woodCream
    );
    midBeam.position.y = 2.42;
    bakery.add(midBeam);

    // Giebeldreiecke & Terrakotta-Schindeldach
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-2.15, 0);
    gableShape.lineTo(2.15, 0);
    gableShape.lineTo(0, 1.65);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 3.62, bevelEnabled: false });
    gableGeo.translate(0, 0, -1.81);
    const gableMesh = new THREE.Mesh(gableGeo, this.sharedMaterials.apricotWall);
    gableMesh.position.y = 3.55;
    bakery.add(gableMesh);

    // 2 Dachflächen mit geschichteten Terrakotta-Schindelreihen
    const roofSlopeLen = 2.95;
    const roofAngle = Math.atan2(1.65, 2.15);
    for (const side of [-1, 1]) {
      const slopeGroup = new THREE.Group();
      slopeGroup.position.set(side * 1.15, 4.35, 0);
      slopeGroup.rotation.z = -side * roofAngle;

      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(roofSlopeLen, 0.16, 4.25),
        this.sharedMaterials.roofTerracotta
      );
      slopeGroup.add(panel);

      // Haptische Dachschindel-Reihen
      for (let row = 0; row < 4; row++) {
        const shingle = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.06, 4.18),
          this.sharedMaterials.roofTerracotta
        );
        shingle.position.set(-1.0 + row * 0.68, 0.085, 0);
        shingle.rotation.z = side * 0.06;
        slopeGroup.add(shingle);
      }
      bakery.add(slopeGroup);
    }
    const ridgeBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 4.32, 10),
      this.sharedMaterials.roofTerracotta
    );
    ridgeBeam.rotation.x = Math.PI / 2;
    ridgeBeam.position.set(0, 5.26, 0);
    bakery.add(ridgeBeam);

    // Kleiner Backstein-Schornstein mit sanft aufsteigenden weißen Rauch-Kugeln!
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 1.2, 0.52),
      this.sharedMaterials.terracottaPot
    );
    chimney.position.set(-1.15, 5.05, -0.72);
    const chimneyCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.12, 0.64),
      this.sharedMaterials.stoneWarm
    );
    chimneyCap.position.set(-1.15, 5.66, -0.72);
    bakery.add(chimney, chimneyCap);

    // Rauch-Kugeln im Welt-Koordinatensystem (über dem Schornstein)
    const smokeMat = new THREE.MeshStandardMaterial({
      color: '#fffcf5',
      roughness: 0.96,
      transparent: true,
      opacity: 0.78
    });
    const smokeGeo = new THREE.SphereGeometry(0.22, 10, 8);
    // Berechne exakte Welt-Position des Schornsteins
    const rotRad = (7 * Math.PI) / 180;
    const chWorldX = -15.2 + (-1.15 * Math.cos(rotRad) + -0.72 * Math.sin(rotRad));
    const chWorldZ = -0.2 + (1.15 * Math.sin(rotRad) + -0.72 * Math.cos(rotRad));
    for (let i = 0; i < 7; i++) {
      const puff = new THREE.Mesh(smokeGeo, smokeMat.clone());
      puff.position.set(chWorldX, 5.85, chWorldZ);
      this.root.add(puff);
      this.smokePuffs.push({
        mesh: puff,
        baseX: chWorldX,
        baseY: 5.75,
        baseZ: chWorldZ,
        phase: i / 7
      });
    }

    // Salbeigrün-creme gestreifte Markise über dem Schaufenster
    const awningGroup = new THREE.Group();
    awningGroup.position.set(-0.45, 2.28, 2.28);
    const awningSlope = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.08, 1.05),
      this.sharedMaterials.awningSage
    );
    awningSlope.rotation.x = 0.36;
    awningGroup.add(awningSlope);
    // Wellen-Volant vorne an der Markise
    for (let s = 0; s < 8; s++) {
      const scallop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.165, 0.165, 0.06, 10),
        this.sharedMaterials.awningSage
      );
      scallop.rotation.x = Math.PI / 2;
      scallop.position.set(-1.14 + s * 0.326, -0.22, 0.48);
      awningGroup.add(scallop);
    }
    bakery.add(awningGroup);

    // Bäckerei-Holzschild über der Markise
    const bakerySignTex = this._trackTex(createSignTexture('Bäckerei Krümel', 'Ofenfrisch & Fein', 'wood'));
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.25, 0.62, 0.08),
      this.sharedMaterials.woodWarm
    );
    signBoard.position.set(-0.35, 2.84, 1.88);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.12, 0.52),
      new THREE.MeshStandardMaterial({ map: bakerySignTex, roughness: 0.68 })
    );
    signFace.position.set(-0.35, 2.84, 1.925);
    bakery.add(signBoard, signFace);

    // Warmes Schaufenster mit Mini-Brezeln & Törtchen (abends gold-emissive!)
    const shopWinGroup = new THREE.Group();
    shopWinGroup.position.set(-0.55, 1.24, 1.84);

    const shopGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffe8bc',
      emissive: '#ffb84d',
      emissiveIntensity: 0.25,
      roughness: 0.55
    });
    this.eveningWindows.push({ mat: shopGlowMat, baseIntensity: 0.22, maxIntensity: 1.45 });

    const winBack = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.24, 0.12), shopGlowMat);
    winBack.position.z = -0.14;
    const winShelf = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.08, 0.38),
      this.sharedMaterials.woodLight
    );
    winShelf.position.set(0, -0.56, 0.04);
    const winFrameTop = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.11, 0.18), this.sharedMaterials.woodCream);
    winFrameTop.position.set(0, 0.64, 0.04);
    const winFrameBot = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.12, 0.26), this.sharedMaterials.woodCream);
    winFrameBot.position.set(0, -0.64, 0.08);
    for (const wx of [-1.06, 1.06]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.32, 0.18), this.sharedMaterials.woodCream);
      side.position.set(wx, 0, 0.04);
      shopWinGroup.add(side);
    }
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.02, 1.2), this.sharedMaterials.glassSoft);
    winPane.position.z = 0.12;
    shopWinGroup.add(winBack, winShelf, winFrameTop, winFrameBot, winPane);

    // Mini-Brezeln, Croissants & Beerentörtchen im Schaufenster!
    const pretzelMat = new THREE.MeshStandardMaterial({ color: '#b5672c', roughness: 0.62 });
    const cakeCreamMat = new THREE.MeshStandardMaterial({ color: '#fff4df', roughness: 0.72 });
    const berryMat = new THREE.MeshStandardMaterial({ color: '#d94d66', roughness: 0.45 });
    for (const px of [-0.66, -0.26]) {
      const pretzel = new THREE.Mesh(new THREE.TorusKnotGeometry(0.1, 0.032, 28, 6, 2, 3), pretzelMat);
      pretzel.position.set(px, -0.34, 0.02);
      pretzel.scale.set(1.15, 0.9, 0.5);
      shopWinGroup.add(pretzel);
    }
    // 2 Mini-Törtchen auf kleinen Holz-Ständern
    for (const tx of [0.22, 0.64]) {
      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.08, 0.06, 10),
        this.sharedMaterials.woodCream
      );
      stand.position.set(tx, -0.49, 0.02);
      const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.12, 12), cakeCreamMat);
      cake.position.set(tx, -0.4, 0.02);
      const icing = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), berryMat);
      icing.position.set(tx, -0.32, 0.02);
      shopWinGroup.add(stand, cake, icing);
    }
    bakery.add(shopWinGroup);

    // Gemütliche Bäckerei-Eingangstür rechts
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 1.88, 0.1),
      this.sharedMaterials.woodWarm
    );
    door.position.set(1.25, 1.18, 1.84);
    const doorWinMat = new THREE.MeshStandardMaterial({
      color: '#ffeac0',
      emissive: '#ffb84d',
      emissiveIntensity: 0.2,
      roughness: 0.5
    });
    this.eveningWindows.push({ mat: doorWinMat, baseIntensity: 0.18, maxIntensity: 1.3 });
    const doorWin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14), doorWinMat);
    doorWin.rotation.x = Math.PI / 2;
    doorWin.position.set(1.25, 1.54, 1.85);
    const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), this.sharedMaterials.brass);
    doorKnob.position.set(0.92, 1.06, 1.92);
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.52), this.sharedMaterials.stoneWarm);
    step.position.set(1.25, 0.07, 2.08);
    bakery.add(door, doorWin, doorKnob, step);

    // Obergeschoss-Fenster mit Blumenkasten
    const upperWinMat = new THREE.MeshStandardMaterial({
      color: '#ffedc9',
      emissive: '#ffbc5e',
      emissiveIntensity: 0.16,
      roughness: 0.5
    });
    this.eveningWindows.push({ mat: upperWinMat, baseIntensity: 0.15, maxIntensity: 1.35 });
    const buildWindowWithBox = (wx, wy, wz, rotY = 0) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.96, 0.12), this.sharedMaterials.woodCream);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), upperWinMat);
      pane.position.z = 0.065;
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.8, 0.04), this.sharedMaterials.woodCream);
      barV.position.z = 0.075;
      const barH = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.04), this.sharedMaterials.woodCream);
      barH.position.z = 0.075;
      // Blumenkasten darunter
      const fBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.98, 0.22, 0.26),
        this.sharedMaterials.terracottaPot
      );
      fBox.position.set(0, -0.56, 0.14);
      wg.add(frame, pane, barV, barH, fBox);
      for (let f = -1; f <= 1; f++) {
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), this.sharedMaterials.leafGreen);
        bush.position.set(f * 0.28, -0.41, 0.15);
        const bloom = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 7, 6),
          f === 0 ? this.sharedMaterials.waxRed : new THREE.MeshStandardMaterial({ color: '#ff9cb5', roughness: 0.65 })
        );
        bloom.position.set(f * 0.28, -0.32, 0.2);
        wg.add(bush, bloom);
      }
      return wg;
    };
    bakery.add(buildWindowWithBox(1.2, 3.15, 1.84, 0));
    bakery.add(buildWindowWithBox(2.14, 1.65, 0.2, Math.PI / 2));

    setShadows(bakery, true, true);
    tagTree(bakery, {
      interact: 'neighborhoodShop',
      shopId: 'bakery',
      hoverInfo: {
        kind: 'object',
        title: 'Bäckerei Krümel',
        icon: '🥐',
        desc: 'Klick für eine ofenfrische Überraschung vom Bäcker!'
      }
    });
    this.bakeryGroup = bakery;
    this.hoverStaticTargets.push(bakery);
    group.add(bakery);

    // Kleine A-Frame-Kreidetafel vor der Bäckerei bei (-12.8, -0.02, 4.6)
    const chalkboard = new THREE.Group();
    chalkboard.position.set(-12.8, -0.02, 4.6);
    chalkboard.rotation.y = 0.34;
    const chalkTex = this._trackTex(createSignTexture('Frische Brezeln', '& Törtchen!', 'chalk'));
    const chalkMat = new THREE.MeshStandardMaterial({ map: chalkTex, roughness: 0.85 });
    for (const side of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.045), this.sharedMaterials.woodWarm);
      board.position.set(0, 0.45, side * 0.14);
      board.rotation.x = side * -0.22;
      chalkboard.add(board);
      if (side === 1) {
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.72), chalkMat);
        face.position.set(0, 0.48, 0.168);
        face.rotation.x = -0.22;
        chalkboard.add(face);
      }
    }
    setShadows(chalkboard, true, true);
    group.add(chalkboard);

    // Gässchen mit Holz-Rankbogen bei (-11.0, -0.02, -1.2) zwischen Bäckerei & Puppenhaus
    const archGroup = new THREE.Group();
    archGroup.position.set(-11.0, -0.02, -1.2);
    const archPostGeo = new THREE.BoxGeometry(0.13, 2.35, 0.13);
    for (const ax of [-0.72, 0.72]) {
      const p1 = new THREE.Mesh(archPostGeo, this.sharedMaterials.woodWarm);
      p1.position.set(ax, 1.175, -0.28);
      const p2 = new THREE.Mesh(archPostGeo, this.sharedMaterials.woodWarm);
      p2.position.set(ax, 1.175, 0.28);
      archGroup.add(p1, p2);
      for (const ry of [0.65, 1.25, 1.85]) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.56), this.sharedMaterials.woodLight);
        rung.position.set(ax, ry, 0);
        archGroup.add(rung);
      }
    }
    // Geschwungener Holzbogen oben
    const archRingGeo = new THREE.TorusGeometry(0.74, 0.065, 8, 20, Math.PI);
    for (const az of [-0.26, 0.26]) {
      const arc = new THREE.Mesh(archRingGeo, this.sharedMaterials.woodWarm);
      arc.position.set(0, 2.3, az);
      archGroup.add(arc);
    }
    // Rankgrün & zarte Rosen am Bogen
    const roseMat = new THREE.MeshStandardMaterial({ color: '#f49cb2', roughness: 0.7 });
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const a = t * Math.PI;
      const lx = Math.cos(a) * 0.78;
      const ly = 2.3 + Math.sin(a) * 0.78;
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 6),
        i % 2 === 0 ? this.sharedMaterials.leafGreen : this.sharedMaterials.leafLight
      );
      puff.position.set(lx, ly, (i % 2 === 0 ? 1 : -1) * 0.18);
      archGroup.add(puff);
      if (i % 2 === 0) {
        const rose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 6), roseMat);
        rose.position.set(lx * 1.05, ly + 0.08, 0.28);
        archGroup.add(rose);
      }
    }
    setShadows(archGroup, true, true);
    group.add(archGroup);

    // Kompakte, pastellige „Eis-Bude Bella“ gut sichtbar links am Gehweg bei (-18.7, -0.02, 4.05)
    const iceCream = this._buildIceCreamStand(-18.7, -0.02, 4.05);
    tagTree(iceCream, {
      interact: 'neighborhoodShop',
      shopId: 'iceCream',
      hoverInfo: {
        kind: 'object',
        title: 'Eis-Bude Bella',
        icon: '🍨',
        desc: 'Klick für ein kühlendes Eis-Goodie!'
      }
    });
    this.iceCreamGroup = iceCream;
    this.hoverStaticTargets.push(iceCream);
    group.add(iceCream);

    // Kleiner weißer Blumenstand-Karren ganz links bei (-21.5, -0.02, 3.8)
    group.add(this._buildFlowerCart(-21.5, -0.02, 3.8));

    // 3 runde Filz-Kirschbäume links
    group.add(this._buildCherryTree(-21.2, -0.02, -2.2, 1.18));
    group.add(this._buildCherryTree(-19.5, -0.02, -6.5, 1.32));
    group.add(this._buildCherryTree(-24.8, -0.02, 1.5, 1.08));

    this.leftNeighborhoodGroup = group;
    this.root.add(group);
  }

  _buildIceCreamStand(x, y, z) {
    const stand = new THREE.Group();
    stand.name = 'IceCreamStandBella';
    stand.position.set(x, y, z);
    stand.rotation.y = 0.24;

    // Solider Steinsockel & cremefarbener Holz-Tresen mit pastell-mint Verkleidung
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(2.14, 0.14, 1.36),
      this.sharedMaterials.stoneWarm
    );
    plinth.position.y = 0.07;

    const counterBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 0.9, 1.18),
      this.sharedMaterials.woodCream
    );
    counterBody.position.y = 0.56;

    const mintPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.64, 0.06),
      this.sharedMaterials.mintPaint
    );
    mintPanel.position.set(0, 0.54, 0.59);

    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 0.09, 1.32),
      this.sharedMaterials.woodLight
    );
    counterTop.position.set(0, 1.04, 0.02);

    // Warme Rückwand mit sanftem Abend-Leuchten
    const backGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff4da',
      emissive: '#ffcb74',
      emissiveIntensity: 0.16,
      roughness: 0.65
    });
    this.eveningWindows.push({ mat: backGlowMat, baseIntensity: 0.15, maxIntensity: 1.25 });
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 1.16, 0.1),
      backGlowMat
    );
    backWall.position.set(0, 1.62, -0.54);

    stand.add(plinth, counterBody, mintPanel, counterTop, backWall);

    // 4 schlanke Creme-Eckpfosten
    const postGeo = new THREE.BoxGeometry(0.09, 1.28, 0.09);
    for (const px of [-0.94, 0.94]) {
      for (const pz of [-0.54, 0.54]) {
        const post = new THREE.Mesh(postGeo, this.sharedMaterials.woodCream);
        post.position.set(px, 1.66, pz);
        stand.add(post);
      }
    }

    // Pastell-Mint/Creme gestreifte Markise mit niedlichem Wellen-Volant
    const awningSlope = new THREE.Mesh(
      new THREE.BoxGeometry(2.36, 0.12, 1.62),
      this.sharedMaterials.awningMint
    );
    awningSlope.position.set(0, 2.34, 0.06);
    awningSlope.rotation.x = 0.16;
    stand.add(awningSlope);

    const scallopGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.06, 10);
    scallopGeo.rotateX(Math.PI / 2);
    for (let s = 0; s < 6; s++) {
      const scallop = new THREE.Mesh(scallopGeo, this.sharedMaterials.awningMint);
      scallop.position.set(-0.95 + s * 0.38, 2.16, 0.85);
      stand.add(scallop);
    }

    // Süßes Schild „Eis-Bude Bella“ vorne am Tresen
    const iceSignTex = this._trackTex(createSignTexture('Eis-Bude Bella', 'Kühles Tier-Eis!', 'wood'));
    const signFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.54, 0.05),
      this.sharedMaterials.woodWarm
    );
    signFrame.position.set(0, 0.56, 0.64);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 0.45),
      new THREE.MeshStandardMaterial({ map: iceSignTex, roughness: 0.66 })
    );
    signFace.position.set(0, 0.56, 0.67);
    stand.add(signFrame, signFace);

    // Glas-Eisvitrine auf dem Tresen mit 4 bunten Eiskugel-Schalen (Erdbeer, Vanille, Pistazie, Schoko)
    const vitrineGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.34, 0.56),
      this.sharedMaterials.glassSoft
    );
    vitrineGlass.position.set(-0.18, 1.25, 0.16);
    stand.add(vitrineGlass);

    const tubGeo = new THREE.BoxGeometry(0.26, 0.12, 0.36);
    const scoopGeo = new THREE.SphereGeometry(0.11, 10, 8);
    const flavors = ['#f48aa4', '#fff3c9', '#9ed98e', '#7a4c32']; // Erdbeer, Vanille, Pistazie, Schoko
    for (let i = 0; i < flavors.length; i++) {
      const fx = -0.63 + i * 0.3;
      const tub = new THREE.Mesh(tubGeo, this.sharedMaterials.paperWhite);
      tub.position.set(fx, 1.14, 0.16);
      const scoop = new THREE.Mesh(
        scoopGeo,
        new THREE.MeshStandardMaterial({ color: flavors[i], roughness: 0.68 })
      );
      scoop.scale.set(1.05, 0.82, 1.2);
      scoop.position.set(fx, 1.24, 0.16);
      stand.add(tub, scoop);
    }

    // Kleiner Waffelbecher-Halter rechts auf dem Tresen
    const coneCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.06, 0.18, 9),
      this.sharedMaterials.woodWarm
    );
    coneCup.position.set(0.74, 1.17, 0.22);
    stand.add(coneCup);

    // Riesiges, niedliches 3D-Waffeleis-Schild oben auf der Markise!
    const giantIce = new THREE.Group();
    giantIce.position.set(0, 2.42, 0.14);
    giantIce.rotation.z = -0.18;

    const waffleMat = new THREE.MeshStandardMaterial({ color: '#dfa662', roughness: 0.78 });
    const berryScoopMat = new THREE.MeshStandardMaterial({ color: '#f68da7', roughness: 0.64 });
    const vanillaScoopMat = new THREE.MeshStandardMaterial({ color: '#fff4d2', roughness: 0.64 });

    const bigCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 12), waffleMat);
    bigCone.rotation.x = Math.PI;
    bigCone.position.y = 0.28;

    const scoopBottom = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), berryScoopMat);
    scoopBottom.position.set(0, 0.62, 0);

    const scoopTop = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), vanillaScoopMat);
    scoopTop.position.set(0.02, 0.88, 0);

    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.068, 9, 8), this.sharedMaterials.waxRed);
    cherry.position.set(0.03, 1.08, 0.02);

    giantIce.add(bigCone, scoopBottom, scoopTop, cherry);
    stand.add(giantIce);

    setShadows(stand, true, true);
    return stand;
  }

  _buildFlowerCart(x, y, z) {
    const cart = new THREE.Group();
    cart.position.set(x, y, z);
    cart.rotation.y = 0.28;

    // Weißer Holzkorpus
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.36, 0.96),
      this.sharedMaterials.woodCream
    );
    tray.position.y = 0.72;
    cart.add(tray);

    // 2 große Holz-Speichenräder + 2 vordere Stützbeine
    const wheelGeo = new THREE.TorusGeometry(0.34, 0.04, 8, 18);
    for (const wz of [-0.52, 0.52]) {
      const wGroup = new THREE.Group();
      wGroup.position.set(-0.46, 0.36, wz);
      const rim = new THREE.Mesh(wheelGeo, this.sharedMaterials.woodWarm);
      wGroup.add(rim);
      for (let s = 0; s < 4; s++) {
        const sp = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 0.64, 6),
          this.sharedMaterials.woodLight
        );
        sp.rotation.z = (s / 4) * Math.PI;
        wGroup.add(sp);
      }
      cart.add(wGroup);
    }
    for (const lz of [-0.38, 0.38]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.08), this.sharedMaterials.woodCream);
      leg.position.set(0.64, 0.28, lz);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.62, 8), this.sharedMaterials.woodWarm);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(1.12, 0.74, lz * 0.75);
      cart.add(leg, handle);
    }

    // 4 dünne Baldachin-Stangen + gestreiftes Dach
    for (const px of [-0.78, 0.78]) {
      for (const pz of [-0.42, 0.42]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 8), this.sharedMaterials.woodCream);
        pole.position.set(px, 1.48, pz);
        cart.add(pole);
      }
    }
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.14, 1.18),
      this.sharedMaterials.awningFlower
    );
    canopy.position.set(0, 2.12, 0);
    cart.add(canopy);

    // Blumen-Eimer mit bunten Filz-Blüten
    const flowerPalette = ['#ff8fab', '#ffe066', '#b89cf2', '#fffaf0', '#ff9e75'];
    for (let i = 0; i < 5; i++) {
      const bx = -0.58 + i * 0.29;
      const bz = (i % 2 === 0 ? -0.18 : 0.18);
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.1, 0.24, 10),
        this.sharedMaterials.terracottaPot
      );
      pot.position.set(bx, 0.98, bz);
      const greens = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), this.sharedMaterials.leafGreen);
      greens.position.set(bx, 1.12, bz);
      const blossom = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 6),
        new THREE.MeshStandardMaterial({ color: flowerPalette[i], roughness: 0.68 })
      );
      blossom.position.set(bx, 1.22, bz);
      cart.add(pot, greens, blossom);
    }

    setShadows(cart, true, true);
    return cart;
  }

  _buildCherryTree(x, y, z, scale = 1.0) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.22, 1.75, 10),
      this.sharedMaterials.woodDark
    );
    trunk.position.y = 0.875;
    tree.add(trunk);

    const puffGeo = new THREE.SphereGeometry(1, 14, 12);
    const puffs = [
      [0, 2.25, 0, 1.05, 0.92, 1.02, 0],
      [-0.72, 1.98, 0.22, 0.72, 0.66, 0.7, 1],
      [0.68, 2.02, -0.18, 0.74, 0.64, 0.68, 0],
      [0.1, 2.82, 0.08, 0.66, 0.58, 0.64, 1],
      [-0.22, 2.05, -0.58, 0.62, 0.56, 0.62, 0]
    ];
    for (const [px, py, pz, sx, sy, sz, idx] of puffs) {
      const m = new THREE.Mesh(
        puffGeo,
        idx === 0 ? this.sharedMaterials.cherryPink : this.sharedMaterials.cherryLight
      );
      m.position.set(px, py, pz);
      m.scale.set(sx, sy, sz);
      tree.add(m);
    }

    // Zarte gefallene Kirschblütenblätter rund um den Stamm
    const petalGeo = new THREE.CircleGeometry(0.06, 6);
    petalGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const r = 0.45 + (i % 3) * 0.26;
      const p = new THREE.Mesh(petalGeo, this.sharedMaterials.cherryLight);
      p.position.set(Math.cos(a) * r, 0.015, Math.sin(a) * r);
      tree.add(p);
    }

    setShadows(tree, true, true);
    return tree;
  }

  // -------------------------------------------------------------------------
  // 5. Rechte Nachbarschaft – Streichel-Pfad, Wuselbach, Brücken & Blumen-Liesl
  // -------------------------------------------------------------------------

  _buildRightNeighborhood() {
    const group = new THREE.Group();
    group.name = 'RightNeighborhood';

    // Garten-Aussichtsweg („Streichel-Pfad“, x: 19.0..21.2, z: -5.5..6.8)
    const pathMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.055, 11.4),
      this.sharedMaterials.gravel
    );
    pathMesh.position.set(20.08, -0.005, 0.15);
    pathMesh.receiveShadow = true;
    group.add(pathMesh);

    // Kiesel-Randsteine entlang des Streichel-Pfads
    for (let pz = -5.2; pz <= 5.4; pz += 0.95) {
      for (const px of [18.98, 21.18]) {
        const edgeStone = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 7, 6),
          this.sharedMaterials.stonePebble
        );
        edgeStone.scale.set(1.0, 0.45, 1.3);
        edgeStone.position.set(px, 0.02, pz);
        edgeStone.receiveShadow = true;
        group.add(edgeStone);
      }
    }

    // Pfoten-Holzschild bei (19.6, 0, 4.5)
    const signGroup = new THREE.Group();
    signGroup.position.set(19.6, -0.02, 4.5);
    signGroup.rotation.y = -0.25;
    const signPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.064, 1.28, 10),
      this.sharedMaterials.woodWarm
    );
    signPost.position.y = 0.64;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.48, 0.07),
      this.sharedMaterials.woodLight
    );
    signBoard.position.set(0, 1.12, 0);
    const pawTex = this._trackTex(createSignTexture('Streichel-Pfad', 'Garten-Blick', 'paw'));
    const pawFaceF = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 0.42),
      new THREE.MeshStandardMaterial({ map: pawTex, roughness: 0.7 })
    );
    pawFaceF.position.set(0, 1.12, 0.038);
    const pawFaceB = pawFaceF.clone();
    pawFaceB.rotation.y = Math.PI;
    pawFaceB.position.z = -0.038;
    signGroup.add(signPost, signBoard, pawFaceF, pawFaceB);
    setShadows(signGroup, true, true);
    group.add(signGroup);

    // Aussichtsbank bei (20.5, 0, 0.8), Blickrichtung -X direkt in den Garten!
    const eastBench = this._buildParkBench(20.5, 0.02, 0.8, -Math.PI / 2);
    eastBench.name = 'EastViewingBench';
    tagTree(eastBench, {
      hoverInfo: {
        kind: 'object',
        title: 'Aussichtsbank am Streichel-Pfad',
        icon: '🪑',
        desc: 'Ruhiger Sitzplatz mit Blick in den Sonnengarten'
      }
    });
    this.eastBenchGroup = eastBench;
    this.hoverStaticTargets.push(eastBench);
    group.add(eastBench);

    // Plätschernder „Wuselbach“ (x: 22.0..24.6, z: -14..16)
    group.add(this._buildWuselbach());

    // Bogen-Holzbrücke über die Straße bei x = 23.2, z = 9.3 (Breite 4.0m + Lichterkette!)
    group.add(this._buildRoadBridge(23.2, 0, 9.3));

    // Kleiner Bürgersteig-Steg über den Wuselbach bei x = 23.2, z = 6.45
    group.add(this._buildFootbridge(23.25, 0.05, 6.45, 3.1, 1.75, 0.14, true));

    // Kleiner hinterer Fußgängersteg bei (23.0, 0, -6.0)
    group.add(this._buildFootbridge(23.0, -0.02, -6.0, 3.4, 1.35, 0.24, false));

    // Nachbar-Cottage „Blumen-Liesl“ bei (28.2, -0.02, -0.7), -9° gedreht + Glas-Gewächshaus & liebevolle Außendeko
    const blumenLiesl = this._buildBlumenLieslCottage(28.2, -0.02, -0.7);
    tagTree(blumenLiesl, {
      interact: 'neighborhoodShop',
      shopId: 'florist',
      hoverInfo: {
        kind: 'object',
        title: 'Blumen-Liesl',
        icon: '🌷',
        desc: 'Klick für einen bunten Blüten-Gruß!'
      }
    });
    this.blumenLieslGroup = blumenLiesl;
    this.hoverStaticTargets.push(blumenLiesl);
    group.add(blumenLiesl);

    this.rightNeighborhoodGroup = group;
    this.root.add(group);
  }

  _buildWuselbach() {
    const brook = new THREE.Group();
    brook.name = 'Wuselbach';

    // Abgesenktes sandig-steiniges Bachbett (y_top = -0.24)
    const bed = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.68, 31.0),
      new THREE.MeshStandardMaterial({
        color: '#8c9b8e',
        bumpMap: this.feltBump,
        bumpScale: 0.03,
        roughness: 0.94
      })
    );
    bed.position.set(23.3, -0.58, 1.0);
    bed.receiveShadow = true;
    brook.add(bed);

    // Schimmernde türkise Wasseroberfläche (y = -0.065, animierte UV-Strömung!)
    this.creekWaterTex = this._trackTex(createWaterRippleTexture());
    this.creekWaterMat = new THREE.MeshStandardMaterial({
      map: this.creekWaterTex,
      color: '#6ad2e2',
      emissive: '#1e697d',
      emissiveIntensity: 0.24,
      roughness: 0.12,
      metalness: 0.22,
      transparent: true,
      opacity: 0.9
    });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 30.2), this.creekWaterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(23.3, -0.065, 1.0);
    water.receiveShadow = true;
    brook.add(water);

    // Animierte weiße Wasser-Glitzerstreifen
    const shimmerMat = new THREE.MeshBasicMaterial({
      color: '#e8feff',
      transparent: true,
      opacity: 0.45
    });
    const shimmerGeo = new THREE.PlaneGeometry(0.14, 0.85);
    shimmerGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 14; i++) {
      const sh = new THREE.Mesh(shimmerGeo, shimmerMat.clone());
      const sx = 22.45 + ((i * 73) % 17) * 0.1;
      const sz = -12.5 + i * 2.1;
      sh.position.set(sx, -0.055, sz);
      brook.add(sh);
      this.creekShimmers.push({ mesh: sh, baseX: sx, z: sz, speed: 0.85 + (i % 4) * 0.22, phase: i * 0.7 });
    }

    // Runde Filz-Kiesel entlang beider Bachufer (weiche Übergänge statt harter Kanten!)
    const rng = mulberry32(82211);
    const pebbleGeo = new THREE.SphereGeometry(1, 9, 7);
    const pebbleMats = [
      this.sharedMaterials.stonePebble,
      this.sharedMaterials.stoneWarm,
      new THREE.MeshStandardMaterial({ color: '#9ca89e', bumpMap: this.feltBump, bumpScale: 0.02, roughness: 0.9 })
    ];
    for (let z = -12.8; z <= 15.2; z += 0.78) {
      // Brücke & Stege nicht vollstopfen
      if ((z > 7.2 && z < 11.4) || (z > 5.4 && z < 7.2) || (z > -6.8 && z < -5.2)) continue;
      for (const side of [22.02, 24.58]) {
        const p = new THREE.Mesh(pebbleGeo, pebbleMats[Math.floor(rng() * pebbleMats.length)]);
        const r = 0.16 + rng() * 0.16;
        p.scale.set(r * 1.15, r * 0.56, r * 1.25);
        p.position.set(side + (rng() - 0.5) * 0.24, -0.03, z + (rng() - 0.5) * 0.3);
        p.rotation.y = rng() * Math.PI;
        p.receiveShadow = true;
        p.castShadow = true;
        brook.add(p);
      }
    }

    // Schilfbüschel & Rohrkolben am Ufer (wiegen sanft im Wind!)
    const stalkGeo = new THREE.CylinderGeometry(0.015, 0.024, 0.82, 6);
    const cattailGeo = new THREE.CapsuleGeometry(0.036, 0.14, 4, 6);
    const cattailMat = new THREE.MeshStandardMaterial({ color: '#6b4226', roughness: 0.9 });
    const reedSpots = [
      [21.95, -9.4], [24.62, -8.2], [21.92, -3.2], [24.68, -2.5],
      [21.96, 2.2], [24.64, 3.4], [21.95, 12.6], [24.65, 13.8]
    ];
    for (let i = 0; i < reedSpots.length; i++) {
      const [rx, rz] = reedSpots[i];
      const clump = new THREE.Group();
      clump.position.set(rx, -0.04, rz);
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2;
        const hScale = 0.72 + (s % 3) * 0.24;
        const stalk = new THREE.Mesh(
          stalkGeo,
          s % 2 === 0 ? this.sharedMaterials.leafDeep : this.sharedMaterials.leafGreen
        );
        stalk.scale.y = hScale;
        stalk.position.set(Math.cos(a) * 0.12, 0.4 * hScale, Math.sin(a) * 0.12);
        stalk.rotation.z = (s - 2) * 0.07;
        clump.add(stalk);
        if (s < 2) {
          const head = new THREE.Mesh(cattailGeo, cattailMat);
          head.position.set(Math.cos(a) * 0.12, 0.72 * hScale, Math.sin(a) * 0.12);
          clump.add(head);
        }
      }
      setShadows(clump, true, true);
      brook.add(clump);
      this.creekReeds.push({ group: clump, phase: i * 0.95 });
    }

    // Schwimmende Seerosen-Blätter & rosa Blüten
    const lilyMat = new THREE.MeshStandardMaterial({ color: '#5fa152', roughness: 0.74 });
    const lotusMat = new THREE.MeshStandardMaterial({ color: '#f9b3c6', roughness: 0.6 });
    const lotusCoreMat = new THREE.MeshStandardMaterial({ color: '#f7d25b', roughness: 0.5 });
    const lilyCoords = [
      [22.8, -3.8, true],
      [23.75, -1.2, false],
      [23.0, 1.8, true],
      [23.8, 3.6, true],
      [22.9, 13.2, true],
      [23.7, 14.5, false]
    ];
    for (let i = 0; i < lilyCoords.length; i++) {
      const [lx, lz, hasBloom] = lilyCoords[i];
      const padGroup = new THREE.Group();
      padGroup.position.set(lx, -0.052, lz);
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.02, 14, 1, false, 0.25, Math.PI * 1.82),
        lilyMat
      );
      pad.rotation.y = i * 1.1;
      padGroup.add(pad);
      if (hasBloom) {
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          const pet = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 6), lotusMat);
          pet.scale.set(1.2, 0.65, 0.7);
          pet.position.set(Math.cos(a) * 0.055, 0.045, Math.sin(a) * 0.055);
          pet.rotation.y = -a;
          padGroup.add(pet);
        }
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 6), lotusCoreMat);
        core.position.y = 0.055;
        padGroup.add(core);
      }
      brook.add(padGroup);
      this.lilyPads.push({ group: padGroup, baseY: -0.052, phase: i * 1.25 });
    }

    return brook;
  }

  _buildRoadBridge(x, y, z) {
    const bridge = new THREE.Group();
    bridge.name = 'WuselbachRoadBridge';
    bridge.position.set(x, y, z);

    const spanX = 4.0;
    const deckDepthZ = 4.0;
    const archH = 0.34;
    const plankCount = 15;
    const plankGeo = new THREE.BoxGeometry(spanX / plankCount - 0.025, 0.1, deckDepthZ);

    // Gewölbte Holzplanken über den Wuselbach
    for (let i = 0; i < plankCount; i++) {
      const frac = i / (plankCount - 1);
      const px = -spanX * 0.5 + (i + 0.5) * (spanX / plankCount);
      const py = 0.02 + Math.sin(frac * Math.PI) * archH;
      const slope = Math.cos(frac * Math.PI) * 0.22;
      const plank = new THREE.Mesh(
        plankGeo,
        i % 2 === 0 ? this.sharedMaterials.woodWarm : this.sharedMaterials.woodLight
      );
      plank.position.set(px, py, 0);
      plank.rotation.z = slope;
      plank.castShadow = true;
      plank.receiveShadow = true;
      bridge.add(plank);
    }

    // Seitliche Bogen-Tragbalken + niedriges gemütliches Geländer (h ≈ 0.72m)
    const postGeo = new THREE.BoxGeometry(0.11, 0.76, 0.11);
    const postCapGeo = new THREE.SphereGeometry(0.072, 8, 6);
    const bulbGeo = new THREE.SphereGeometry(0.052, 8, 6);
    const haloTex = this._trackTex(
      createGlowSpriteTexture('rgba(255, 240, 180, 0.9)', 'rgba(255, 190, 88, 0.32)')
    );

    for (const sideZ of [-deckDepthZ * 0.5 + 0.08, deckDepthZ * 0.5 - 0.08]) {
      const beamPts = [];
      const railPts = [];
      const cordPts = [];
      for (let s = 0; s <= 6; s++) {
        const f = s / 6;
        const bx = -spanX * 0.5 + f * spanX;
        const by = 0.02 + Math.sin(f * Math.PI) * archH;
        beamPts.push(new THREE.Vector3(bx, by - 0.05, sideZ));
        railPts.push(new THREE.Vector3(bx, by + 0.68, sideZ));
        const sag = Math.sin((f * 3) % 1 * Math.PI) * 0.08;
        cordPts.push(new THREE.Vector3(bx, by + 0.64 - sag, sideZ));
      }

      const archBeam = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beamPts), 16, 0.085, 7, false),
        this.sharedMaterials.woodDark
      );
      const handRail = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 16, 0.048, 7, false),
        this.sharedMaterials.woodWarm
      );
      const cord = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 18, 0.012, 5, false),
        this.sharedMaterials.ironDark
      );
      bridge.add(archBeam, handRail, cord);

      for (const f of [0.04, 0.34, 0.66, 0.96]) {
        const px = -spanX * 0.5 + f * spanX;
        const py = 0.02 + Math.sin(f * Math.PI) * archH;
        const post = new THREE.Mesh(postGeo, this.sharedMaterials.woodDark);
        post.position.set(px, py + 0.34, sideZ);
        const cap = new THREE.Mesh(postCapGeo, this.sharedMaterials.woodLight);
        cap.position.set(px, py + 0.74, sideZ);
        bridge.add(post, cap);
      }

      // Warm leuchtende Brücken-Lichterkette (abends aktiv!)
      for (let b = 0; b < 7; b++) {
        const f = 0.1 + (b / 6) * 0.8;
        const bx = -spanX * 0.5 + f * spanX;
        const by = 0.02 + Math.sin(f * Math.PI) * archH + 0.57;
        const bMat = new THREE.MeshStandardMaterial({
          color: '#fff4cf',
          emissive: '#ffb84a',
          emissiveIntensity: 0.15,
          roughness: 0.3
        });
        const bulb = new THREE.Mesh(bulbGeo, bMat);
        bulb.position.set(bx, by, sideZ);
        const haloMat = new THREE.SpriteMaterial({
          map: haloTex,
          transparent: true,
          opacity: 0.0,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const halo = new THREE.Sprite(haloMat);
        halo.position.set(bx, by, sideZ);
        halo.scale.set(0.45, 0.45, 1);
        bridge.add(bulb, halo);
        this.bridgeBulbs.push({ mat: bMat, haloMat, phase: b * 0.7 });
      }
    }

    // Brücken-Lichterglanz läuft über emissive Glühbirnen + Halo-Sprites;
    // ein gemeinsames warmes Außen-PointLight in _buildLanternsAndFarVillage vermeidet Shader-Recompiles.
    setShadows(bridge, true, true);
    return bridge;
  }

  _buildFootbridge(x, y, z, spanX, depthZ, archH, lowProfile = false) {
    const fb = new THREE.Group();
    fb.position.set(x, y, z);

    const count = 11;
    const plankGeo = new THREE.BoxGeometry(spanX / count - 0.02, 0.07, depthZ);
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const px = -spanX * 0.5 + (i + 0.5) * (spanX / count);
      const py = Math.sin(f * Math.PI) * archH;
      const plank = new THREE.Mesh(
        plankGeo,
        i % 2 === 0 ? this.sharedMaterials.woodLight : this.sharedMaterials.woodWarm
      );
      plank.position.set(px, py, 0);
      plank.rotation.z = Math.cos(f * Math.PI) * (archH * 0.6);
      fb.add(plank);
    }

    const railH = lowProfile ? 0.48 : 0.68;
    const postGeo = new THREE.CylinderGeometry(0.036, 0.044, railH, 8);
    for (const sz of [-depthZ * 0.5 + 0.06, depthZ * 0.5 - 0.06]) {
      const pts = [];
      for (const f of [0.06, 0.5, 0.94]) {
        const px = -spanX * 0.5 + f * spanX;
        const py = Math.sin(f * Math.PI) * archH;
        const post = new THREE.Mesh(postGeo, this.sharedMaterials.woodDark);
        post.position.set(px, py + railH * 0.5, sz);
        fb.add(post);
        pts.push(new THREE.Vector3(px, py + railH, sz));
      }
      const rail = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.028, 6, false),
        this.sharedMaterials.woodWarm
      );
      fb.add(rail);
    }

    setShadows(fb, true, true);
    return fb;
  }

  _buildBlumenLieslCottage(x, y, z) {
    const cottage = new THREE.Group();
    cottage.name = 'BlumenLieslCottage';
    cottage.position.set(x, y, z);
    cottage.rotation.y = (-9 * Math.PI) / 180;

    // Sockel + Pastellblaues Hauptgebäude & Buttergelber Giebel
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 0.42, 3.65),
      this.sharedMaterials.stoneWarm
    );
    plinth.position.y = 0.21;
    const lowerWall = new THREE.Mesh(
      new THREE.BoxGeometry(3.9, 2.25, 3.45),
      this.sharedMaterials.cottageBlue
    );
    lowerWall.position.y = 1.52;
    const upperBand = new THREE.Mesh(
      new THREE.BoxGeometry(3.96, 0.78, 3.5),
      this.sharedMaterials.cottageYellow
    );
    upperBand.position.y = 3.0;
    cottage.add(plinth, lowerWall, upperBand);

    // Giebel & Altrosa-Terrakotta-Dach
    const gShape = new THREE.Shape();
    gShape.moveTo(-2.0, 0);
    gShape.lineTo(2.0, 0);
    gShape.lineTo(0, 1.55);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 3.48, bevelEnabled: false });
    gGeo.translate(0, 0, -1.74);
    const gable = new THREE.Mesh(gGeo, this.sharedMaterials.cottageYellow);
    gable.position.y = 3.36;
    cottage.add(gable);

    const slopeAngle = Math.atan2(1.55, 2.0);
    for (const side of [-1, 1]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(2.75, 0.16, 4.05),
        this.sharedMaterials.roofRose
      );
      panel.position.set(side * 1.08, 4.12, 0);
      panel.rotation.z = -side * slopeAngle;
      cottage.add(panel);
    }
    const ridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 4.12, 10),
      this.sharedMaterials.roofRose
    );
    ridge.rotation.x = Math.PI / 2;
    ridge.position.y = 4.98;
    cottage.add(ridge);

    // Kleiner Schornstein
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.95, 0.42), this.sharedMaterials.stoneWarm);
    ch.position.set(0.95, 4.75, -0.65);
    cottage.add(ch);

    // Eingangstür, Fenster mit Creme-Läden & Blumen-Liesl Schild
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 1.78, 0.1),
      this.sharedMaterials.woodCream
    );
    door.position.set(-0.78, 1.15, 1.74);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), this.sharedMaterials.brass);
    knob.position.set(-0.5, 1.05, 1.82);
    cottage.add(door, knob);

    const winGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffefc7',
      emissive: '#ffbc5a',
      emissiveIntensity: 0.18,
      roughness: 0.45
    });
    this.eveningWindows.push({ mat: winGlowMat, baseIntensity: 0.16, maxIntensity: 1.4 });

    const addCottageWin = (wx, wy, wz) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.12), this.sharedMaterials.woodCream);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74), winGlowMat);
      pane.position.z = 0.065;
      for (const sx of [-0.58, 0.58]) {
        const shutter = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.92, 0.06),
          this.sharedMaterials.cottageYellow
        );
        shutter.position.set(sx, 0, 0.03);
        wg.add(shutter);
      }
      wg.add(frame, pane);
      cottage.add(wg);
    };
    addCottageWin(0.85, 1.55, 1.74);
    addCottageWin(0.0, 3.05, 1.76);

    // Schild „Blumen-Liesl“
    const signTex = this._trackTex(createSignTexture('Blumen-Liesl', 'Gärtnerei', 'flower'));
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.5),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 })
    );
    sign.position.set(0.05, 2.38, 1.79);
    cottage.add(sign);

    // Süßer kleiner Glas-Gewächshaus-Anbau links (sonnenseitig Richtung Bach, leuchtet abends golden!)
    const gh = new THREE.Group();
    gh.position.set(-2.78, 0, 0.15);

    const ghBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.56, 2.35),
      this.sharedMaterials.stoneWarm
    );
    ghBase.position.y = 0.28;

    const ghGlassMat = new THREE.MeshStandardMaterial({
      color: '#e8f9ff',
      emissive: '#ffbe62',
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 0.56,
      roughness: 0.14,
      metalness: 0.08
    });
    this.eveningWindows.push({ mat: ghGlassMat, baseIntensity: 0.12, maxIntensity: 1.25 });

    const ghWalls = new THREE.Mesh(new THREE.BoxGeometry(1.64, 1.38, 2.26), ghGlassMat);
    ghWalls.position.y = 1.24;
    const ghRoof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.1, 2.36), ghGlassMat);
    ghRoof.position.set(0.04, 2.1, 0);
    ghRoof.rotation.z = 0.26;
    gh.add(ghBase, ghWalls, ghRoof);

    // Zarte cremeweiße Gewächshaus-Sprossen
    for (const gx of [-0.82, 0, 0.82]) {
      for (const gz of [-1.13, 0, 1.13]) {
        if (gx === 0 && gz === 0) continue;
        const mul = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.46, 0.055), this.sharedMaterials.woodCream);
        mul.position.set(gx, 1.26, gz);
        gh.add(mul);
      }
    }
    // Kleine Pflanztöpfe & Setzlinge im Inneren des Gewächshauses
    const benchInner = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.08, 1.8),
      this.sharedMaterials.woodLight
    );
    benchInner.position.set(0, 0.88, 0);
    gh.add(benchInner);
    for (let p = 0; p < 5; p++) {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.08, 0.18, 8),
        this.sharedMaterials.terracottaPot
      );
      const px = -0.35 + (p % 2) * 0.65;
      const pz = -0.62 + Math.floor(p / 2) * 0.6;
      pot.position.set(px, 1.01, pz);
      const plant = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 8, 6),
        p % 2 === 0 ? this.sharedMaterials.leafLight : this.sharedMaterials.leafGreen
      );
      plant.position.set(px, 1.18, pz);
      gh.add(pot, plant);
    }
    cottage.add(gh);

    // -----------------------------------------------------------------------
    // Liebevolle 3D-Außendeko direkt vor „Blumen-Liesl“ (sauber auf y=0 lokal = -0.02 Welt!)
    // -----------------------------------------------------------------------

    // Geteilte Blüten-Materialien & Geometrien für schlanke Performance
    const sunYellowMat = new THREE.MeshStandardMaterial({ color: '#f8c630', roughness: 0.62 });
    const tulipPinkMat = new THREE.MeshStandardMaterial({ color: '#f58ba8', roughness: 0.64 });
    const lavenderMat = new THREE.MeshStandardMaterial({ color: '#9f82d8', roughness: 0.72 });
    const daisyWhiteMat = new THREE.MeshStandardMaterial({ color: '#fffcf2', roughness: 0.62 });
    const zincBucketMat = new THREE.MeshStandardMaterial({ color: '#c8d2d4', roughness: 0.45, metalness: 0.35 });
    const potGeo = new THREE.CylinderGeometry(0.18, 0.13, 0.28, 10);
    const bushGeo = new THREE.SphereGeometry(0.18, 8, 6);
    const bloomClusterGeo = new THREE.SphereGeometry(0.13, 8, 6);

    // 1. Vordach über der Eingangstür + Türstufe + bunte Blüten-Girlande
    const doorStep = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.14, 0.48),
      this.sharedMaterials.stoneWarm
    );
    doorStep.position.set(-0.78, 0.07, 1.98);
    const doorCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.08, 0.72),
      this.sharedMaterials.awningFlower
    );
    doorCanopy.position.set(-0.78, 2.16, 2.06);
    doorCanopy.rotation.x = 0.28;
    cottage.add(doorStep, doorCanopy);

    for (const bx of [-1.32, -0.24]) {
      const bracket = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.07, 0.54),
        this.sharedMaterials.woodCream
      );
      bracket.position.set(bx, 1.98, 1.98);
      bracket.rotation.x = 0.35;
      cottage.add(bracket);
    }

    // Blüten-Girlande entlang der Vordach-Kante
    const garlandMats = [tulipPinkMat, sunYellowMat, lavenderMat, daisyWhiteMat, tulipPinkMat];
    for (let g = 0; g < 5; g++) {
      const gx = -1.26 + g * 0.24;
      const gy = 2.04 - Math.sin((g / 4) * Math.PI) * 0.07;
      const gBloom = new THREE.Mesh(bloomClusterGeo, garlandMats[g]);
      gBloom.scale.set(0.62, 0.62, 0.55);
      gBloom.position.set(gx, gy, 2.42);
      cottage.add(gBloom);
    }

    // 2. Blühender Blumenkasten unter dem rechten Erdgeschoss-Fenster
    const winBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.22, 0.28),
      this.sharedMaterials.terracottaPot
    );
    winBox.position.set(0.85, 0.96, 1.88);
    cottage.add(winBox);
    const wbColors = [tulipPinkMat, sunYellowMat, lavenderMat];
    for (let w = -1; w <= 1; w++) {
      const wbLeaf = new THREE.Mesh(bushGeo, this.sharedMaterials.leafGreen);
      wbLeaf.scale.set(0.85, 0.7, 0.75);
      wbLeaf.position.set(0.85 + w * 0.32, 1.12, 1.9);
      const wbFlower = new THREE.Mesh(bloomClusterGeo, wbColors[w + 1]);
      wbFlower.scale.set(0.72, 0.72, 0.72);
      wbFlower.position.set(0.85 + w * 0.32, 1.21, 1.94);
      cottage.add(wbLeaf, wbFlower);
    }

    // 3. 2-stufiges Blumen-Verkaufsregal mit 4 bunten Eimern (Sonnenblumen, Tulpen, Lavendel, Margeriten)
    const rack = new THREE.Group();
    rack.position.set(0.92, 0, 2.42);
    rack.rotation.y = -0.14;

    for (const rx of [-0.66, 0.66]) {
      const sideLeg = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.94, 0.68),
        this.sharedMaterials.woodWarm
      );
      sideLeg.position.set(rx, 0.47, 0);
      rack.add(sideLeg);
    }
    const lowShelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.06, 0.38),
      this.sharedMaterials.woodLight
    );
    lowShelf.position.set(0, 0.36, 0.16);
    const topShelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.06, 0.36),
      this.sharedMaterials.woodLight
    );
    topShelf.position.set(0, 0.76, -0.14);
    const rackBack = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.24, 0.05),
      this.sharedMaterials.woodWarm
    );
    rackBack.position.set(0, 0.92, -0.32);
    rack.add(lowShelf, topShelf, rackBack);

    const bucketGeo = new THREE.CylinderGeometry(0.14, 0.105, 0.26, 10);
    const bucketDefs = [
      // [x, shelfY, z, bloomMat, scaleY] -> Sonnenblumen, rosa Tulpen, Lavendel, weiße Margeriten
      [-0.36, 0.79, -0.14, sunYellowMat, 1.05],
      [0.36, 0.79, -0.14, tulipPinkMat, 1.12],
      [-0.36, 0.39, 0.16, lavenderMat, 1.25],
      [0.36, 0.39, 0.16, daisyWhiteMat, 0.92]
    ];
    for (const [bx, by, bz, bMat, sy] of bucketDefs) {
      const bucket = new THREE.Mesh(bucketGeo, zincBucketMat);
      bucket.position.set(bx, by + 0.13, bz);
      const greens = new THREE.Mesh(bushGeo, this.sharedMaterials.leafGreen);
      greens.scale.set(0.85, 0.75, 0.85);
      greens.position.set(bx, by + 0.3, bz);
      const bouquet = new THREE.Mesh(bloomClusterGeo, bMat);
      bouquet.scale.set(1.12, sy, 1.08);
      bouquet.position.set(bx, by + 0.42, bz);
      rack.add(bucket, greens, bouquet);
    }
    cottage.add(rack);

    // 4. Süße A-Frame-Kreidetafel vor dem Eingang („Blumen-Liesl – Frische Sträuße!“)
    const aFrame = new THREE.Group();
    aFrame.position.set(-1.82, 0, 2.98);
    aFrame.rotation.y = 0.28;
    const floralBoardTex = this._trackTex(createSignTexture('Blumen-Liesl', 'Frische Sträuße!', 'flower'));
    const floralBoardMat = new THREE.MeshStandardMaterial({ map: floralBoardTex, roughness: 0.74 });
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.92, 0.045),
        this.sharedMaterials.woodCream
      );
      leg.position.set(0, 0.45, side * 0.14);
      leg.rotation.x = side * -0.22;
      aFrame.add(leg);
      if (side === 1) {
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.72), floralBoardMat);
        face.position.set(0, 0.48, 0.168);
        face.rotation.x = -0.22;
        aFrame.add(face);
      }
    }
    cottage.add(aFrame);

    // 5. 4 Terrakotta-Blumentöpfe mit üppigen Blüten + pastellgrüne Gießkanne neben der Tür
    const potPlacements = [
      [-1.44, 0, 2.08, lavenderMat, 1.05],
      [-0.16, 0, 2.06, tulipPinkMat, 0.95],
      [1.86, 0, 2.38, sunYellowMat, 1.0],
      [-2.52, 0, 1.66, daisyWhiteMat, 0.92]
    ];
    for (const [px, py, pz, flMat, sc] of potPlacements) {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, py, pz);
      pGroup.scale.setScalar(sc);
      const pot = new THREE.Mesh(potGeo, this.sharedMaterials.terracottaPot);
      pot.position.y = 0.14;
      const foliage = new THREE.Mesh(bushGeo, this.sharedMaterials.leafLight);
      foliage.position.y = 0.34;
      const bloom = new THREE.Mesh(bloomClusterGeo, flMat);
      bloom.position.set(0, 0.48, 0.03);
      pGroup.add(pot, foliage, bloom);
      cottage.add(pGroup);
    }

    // Pastellgrüne Gießkanne direkt neben der Tür
    const wateringCan = new THREE.Group();
    wateringCan.position.set(-0.02, 0, 2.42);
    wateringCan.rotation.y = -0.65;
    const canBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.135, 0.24, 12),
      this.sharedMaterials.mintPaint
    );
    canBody.position.y = 0.12;
    const canSpout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.032, 0.28, 8),
      this.sharedMaterials.mintPaint
    );
    canSpout.position.set(0.18, 0.17, 0);
    canSpout.rotation.z = -0.82;
    const canRose = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.022, 0.045, 9),
      this.sharedMaterials.brass
    );
    canRose.position.set(0.3, 0.27, 0);
    canRose.rotation.z = -0.82;
    const canHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.016, 7, 14, Math.PI * 1.25),
      this.sharedMaterials.mintPaint
    );
    canHandle.position.set(-0.1, 0.15, 0);
    canHandle.rotation.z = Math.PI * 0.45;
    wateringCan.add(canBody, canSpout, canRose, canHandle);
    cottage.add(wateringCan);

    setShadows(cottage, true, true);
    return cottage;
  }

  // -------------------------------------------------------------------------
  // 6. 4 schlanke Vintage-Dorflaternen (h = 2.65m) & 2 Fern-Dorfhäuschen
  // -------------------------------------------------------------------------

  _buildLanternsAndFarVillage() {
    const group = new THREE.Group();
    group.name = 'LanternsAndFarVillage';

    const haloTex = this._trackTex(
      createGlowSpriteTexture('rgba(255, 240, 178, 0.95)', 'rgba(255, 186, 82, 0.36)')
    );
    const lanternCoords = [
      [-11.4, 0.05, 7.1],
      [19.3, 0.05, 7.1],
      [19.8, -0.01, -2.2],
      [-10.8, -0.02, -5.0]
    ];

    for (let i = 0; i < lanternCoords.length; i++) {
      const [lx, ly, lz] = lanternCoords[i];
      const lGroup = new THREE.Group();
      lGroup.position.set(lx, ly, lz);

      // Schlanker gedrechselter Gusseisen-Sockel & Mast (Gesamthöhe exakt 2.65m!)
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.16, 0.34, 10),
        this.sharedMaterials.ironDark
      );
      foot.position.y = 0.17;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.044, 0.068, 2.02, 10),
        this.sharedMaterials.ironDark
      );
      pole.position.y = 1.24;
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.07, 0.022, 6, 12),
        this.sharedMaterials.brass
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 2.16;

      // Sechseckige Laternen-Krone mit warmem Bernsteinglas
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#ffe3a3',
        emissive: '#ffad3b',
        emissiveIntensity: 0.25,
        roughness: 0.22,
        transparent: true,
        opacity: 0.92
      });
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.105, 0.28, 6), glassMat);
      glass.position.y = 2.34;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.16, 6), this.sharedMaterials.ironDark);
      cap.position.y = 2.54;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), this.sharedMaterials.brass);
      finial.position.y = 2.63;

      const haloMat = new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.y = 2.36;
      halo.scale.set(1.8, 1.8, 1);

      lGroup.add(foot, pole, collar, glass, cap, finial, halo);
      setShadows(lGroup, true, true);
      group.add(lGroup);
      this.lanterns.push({ glassMat, haloMat, light: null, phase: i * 1.3 });
    }

    // Ein gemeinsames warmes Abend-PointLight für Straße & Brücke (direkt an root mit visible=true -> 0 Shader-Recompiles!)
    this.bridgeLight = new THREE.PointLight('#ffbf69', 0.0, 28.0, 1.45);
    this.bridgeLight.position.set(2.5, 4.2, 7.2);
    this.bridgeLight.visible = true;
    this.root.add(this.bridgeLight);

    this.lanternsGroup = group;
    this.root.add(group);
  }

  // -------------------------------------------------------------------------
  // 6b. Ruhige, luftige Wiesen-Landschaft direkt hinter Haus & Garten (z = -12 bis -28)
  //     3 sanfte flache Wiesenhügel, schlichter Bach mit kleiner Holzbrücke,
  //     2 weit auseinander stehende kleine Häuschen & 7 locker verteilte Bäume.
  //     Hinter der sanften Berg-Silhouette (houseBuilder.js) bleibt der Himmel rein!
  // -------------------------------------------------------------------------

  _buildValleyLandscape() {
    const group = new THREE.Group();
    group.name = 'ValleyLandscapeBehindHouse';

    const bump = this.feltBump;

    // Weiche, zurückhaltende Filz-Materialien (jahreszeitenfähig)
    const hillNearA = new THREE.MeshStandardMaterial({
      color: '#86bf61',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.95
    });
    const hillNearB = new THREE.MeshStandardMaterial({
      color: '#91c66a',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.95
    });
    const hillMidA = new THREE.MeshStandardMaterial({
      color: '#7ca97c',
      bumpMap: bump,
      bumpScale: 0.018,
      roughness: 0.95
    });
    const pineDarkMat = new THREE.MeshStandardMaterial({
      color: '#4c7f52',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.9
    });
    const pineLightMat = new THREE.MeshStandardMaterial({
      color: '#609460',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.9
    });
    const winterSnowMat = new THREE.MeshStandardMaterial({
      color: '#f3f8fe',
      emissive: '#bdd6f0',
      emissiveIntensity: 0.14,
      roughness: 0.86
    });

    this.valleySeasonMats.hillNear.push(hillNearA, hillNearB);
    this.valleySeasonMats.hillMid.push(hillMidA);
    this.valleySeasonMats.pineDark = pineDarkMat;
    this.valleySeasonMats.pineLight = pineLightMat;

    // 1) Nur 3 ganz sanfte, flache Wiesenhügel direkt hinter Haus & Garten (z = -16..-27)
    const hillGeo = new THREE.SphereGeometry(1, 20, 14);
    const valleyHills = [
      { x: -29.5, y: -1.15, z: -18.5, rx: 13.5, ry: 2.55, rz: 7.0, mat: hillNearA, receive: true },
      { x: -4.5, y: -1.25, z: -23.5, rx: 13.5, ry: 2.8, rz: 5.8, mat: hillMidA, receive: false },
      { x: 34.5, y: -1.15, z: -19.5, rx: 13.0, ry: 2.5, rz: 6.8, mat: hillNearB, receive: true }
    ];
    for (const h of valleyHills) {
      const m = new THREE.Mesh(hillGeo, h.mat);
      m.position.set(h.x, h.y, h.z);
      m.scale.set(h.rx, h.ry, h.rz);
      m.castShadow = false;
      m.receiveShadow = h.receive;
      group.add(m);
    }

    // 2) Schlichter, ruhiger kleiner Bach mit hölzerner Bogenbrücke (z ≈ -13.6..-23.5)
    const brookGroup = new THREE.Group();
    brookGroup.name = 'ValleyBrookAndBridge';

    // Weich eingebettetes kleines Ufer-Becken am oberen Bachlauf (y_top ≈ 1.60)
    const basinOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 7.6, 2.45, 22),
      hillMidA
    );
    basinOuter.scale.set(1.12, 1.0, 0.62);
    basinOuter.position.set(16.2, 0.34, -21.8);
    brookGroup.add(basinOuter);

    const brookBed = new THREE.Mesh(
      new THREE.CylinderGeometry(3.85, 4.1, 0.14, 20),
      this.sharedMaterials.stoneWarm
    );
    brookBed.scale.set(1.1, 1.0, 0.56);
    brookBed.position.set(16.2, 1.56, -21.8);
    brookGroup.add(brookBed);

    this.valleyWaterTex = this._trackTex(createWaterRippleTexture());
    this.valleyWaterTex.repeat.set(2.0, 2.0);
    this.valleyWaterMat = new THREE.MeshStandardMaterial({
      map: this.valleyWaterTex,
      color: '#6ad2e2',
      emissive: '#1d687c',
      emissiveIntensity: 0.22,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.92
    });

    const pondSurface = new THREE.Mesh(
      new THREE.CircleGeometry(3.75, 22),
      this.valleyWaterMat
    );
    pondSurface.rotation.x = -Math.PI / 2;
    pondSurface.scale.set(1.1, 0.56, 1.0);
    pondSurface.position.set(16.2, 1.65, -21.8);
    brookGroup.add(pondSurface);

    // Sanft geschwungener Bachlauf hinunter zum Wuselbach
    const brookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(19.6, 1.62, -21.4),
      new THREE.Vector3(21.8, 1.24, -19.8),
      new THREE.Vector3(23.2, 0.68, -17.6),
      new THREE.Vector3(23.3, 0.14, -15.4),
      new THREE.Vector3(23.3, -0.05, -13.6)
    ]);
    const brookSamples = brookCurve.getPoints(16);
    const brookRibbonGeo = new THREE.CylinderGeometry(0.86, 0.92, 0.08, 10);
    for (let i = 0; i < brookSamples.length - 1; i++) {
      const a = brookSamples[i];
      const b = brookSamples[i + 1];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const seg = new THREE.Mesh(brookRibbonGeo, this.valleyWaterMat);
      seg.position.copy(mid);
      seg.scale.set(1.0 + Math.sin(i * 0.5) * 0.1, 1.0, 1.12);
      brookGroup.add(seg);
    }

    // 4 dezente Wasser-Glitzer
    const shimmerGeo = new THREE.PlaneGeometry(0.48, 0.1);
    shimmerGeo.rotateX(-Math.PI / 2);
    const shimmerMatBase = new THREE.MeshBasicMaterial({
      color: '#ecfeff',
      transparent: true,
      opacity: 0.42
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5;
      const sx = 16.2 + Math.cos(a) * 1.85;
      const sz = -21.8 + Math.sin(a) * 0.85;
      const sh = new THREE.Mesh(shimmerGeo, shimmerMatBase.clone());
      sh.position.set(sx, 1.675, sz);
      brookGroup.add(sh);
      this.valleyWaterShimmers.push({ mesh: sh, baseX: sx, phase: i * 1.3 });
    }

    // Schlichte hölzerne Bogenbrücke über den Bach bei (16.4, 1.64, -21.6)
    const archBridge = new THREE.Group();
    archBridge.position.set(16.4, 1.64, -21.6);
    archBridge.rotation.y = 0.22;
    const bSpan = 3.7;
    const bDepth = 1.02;
    const bArch = 0.48;
    const bPlankGeo = new THREE.BoxGeometry(0.28, 0.08, bDepth);
    for (let i = 0; i < 11; i++) {
      const f = i / 10;
      const px = -bSpan * 0.5 + f * bSpan;
      const py = Math.sin(f * Math.PI) * bArch;
      const plank = new THREE.Mesh(
        bPlankGeo,
        i % 2 === 0 ? this.sharedMaterials.woodWarm : this.sharedMaterials.woodLight
      );
      plank.position.set(px, py, 0);
      plank.rotation.z = Math.cos(f * Math.PI) * 0.36;
      archBridge.add(plank);
    }
    const bPostGeo = new THREE.CylinderGeometry(0.042, 0.052, 0.64, 7);
    for (const sz of [-bDepth * 0.46, bDepth * 0.46]) {
      const railPts = [];
      for (const f of [0.06, 0.5, 0.94]) {
        const px = -bSpan * 0.5 + f * bSpan;
        const py = Math.sin(f * Math.PI) * bArch;
        const post = new THREE.Mesh(bPostGeo, this.sharedMaterials.woodDark);
        post.position.set(px, py + 0.3, sz);
        archBridge.add(post);
        railPts.push(new THREE.Vector3(px, py + 0.6, sz));
      }
      const rail = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 12, 0.034, 6, false),
        this.sharedMaterials.woodWarm
      );
      archBridge.add(rail);
    }
    const bridgeLanternMat = new THREE.MeshStandardMaterial({
      color: '#fff1c4',
      emissive: '#ffb347',
      emissiveIntensity: 0.18,
      roughness: 0.3
    });
    this.eveningWindows.push({ mat: bridgeLanternMat, baseIntensity: 0.14, maxIntensity: 1.65 });
    const bridgeLamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), bridgeLanternMat);
    bridgeLamp.position.set(0, bArch + 0.68, bDepth * 0.46);
    archBridge.add(bridgeLamp);
    brookGroup.add(archBridge);

    // 4 ruhige kleine Schilfbüschel am Bachufer
    const reedStalkGeo = new THREE.CylinderGeometry(0.018, 0.026, 0.85, 5);
    const reedHeadGeo = new THREE.CapsuleGeometry(0.038, 0.14, 4, 5);
    const reedHeadMat = new THREE.MeshStandardMaterial({ color: '#6b4226', roughness: 0.9 });
    const brookReedSpots = [
      [13.0, 1.62, -21.2],
      [14.6, 1.62, -23.6],
      [19.2, 1.62, -22.8],
      [22.4, 0.88, -18.8]
    ];
    for (let i = 0; i < brookReedSpots.length; i++) {
      const [rx, ry, rz] = brookReedSpots[i];
      const clump = new THREE.Group();
      clump.position.set(rx, ry, rz);
      for (let s = 0; s < 4; s++) {
        const a = (s / 4) * Math.PI * 2;
        const hs = 0.76 + (s % 2) * 0.22;
        const stalk = new THREE.Mesh(
          reedStalkGeo,
          s % 2 === 0 ? this.sharedMaterials.leafDeep : this.sharedMaterials.leafGreen
        );
        stalk.scale.y = hs;
        stalk.position.set(Math.cos(a) * 0.13, 0.4 * hs, Math.sin(a) * 0.13);
        stalk.rotation.z = (s - 1.5) * 0.08;
        clump.add(stalk);
        if (s < 2) {
          const head = new THREE.Mesh(reedHeadGeo, reedHeadMat);
          head.position.set(Math.cos(a) * 0.13, 0.74 * hs, Math.sin(a) * 0.13);
          clump.add(head);
        }
      }
      brookGroup.add(clump);
      this.valleyReeds.push({ group: clump, phase: i * 1.1 });
    }

    setShadows(brookGroup, false, false);
    group.add(brookGroup);

    // 3) Nur 2 ruhige, weit auseinander stehende kleine Häuschen links & rechts im Tal
    const wallCream = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f8eedb', '#eadbc0', false),
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.92
    });
    const valleyCottages = [
      {
        x: -24.5, y: 1.18, z: -19.5, rotY: 0.28, scale: 0.74,
        wallMat: wallCream, roofMat: this.sharedMaterials.roofTerracotta,
        timber: true
      },
      {
        x: 28.5, y: 1.28, z: -20.5, rotY: -0.3, scale: 0.74,
        wallMat: this.sharedMaterials.cottageYellow, roofMat: this.sharedMaterials.roofRose,
        timber: true
      }
    ];
    for (const cfg of valleyCottages) {
      const vc = this._buildValleyCottage(cfg, winterSnowMat);
      this.valleyCottageGroups.push(vc);
      group.add(vc);
    }

    // 4) Nur 7 locker verteilte, ruhige Bäume im Hinterland (z = -16.8..-24.8)
    const sharedTrunkGeo = new THREE.CylinderGeometry(0.11, 0.18, 1.55, 7);
    const sharedPuffGeo = new THREE.SphereGeometry(1, 10, 8);
    const sharedConeGeo = new THREE.ConeGeometry(1, 1.55, 9);

    const treeEntries = [
      [-30.5, 1.22, -16.8, 1.15, 'broad'],
      [-21.2, 1.05, -21.2, 1.18, 'pine'],
      [-13.5, 2.0, -22.5, 1.22, 'broad'],
      [-2.8, 1.48, -23.2, 1.16, 'pine'],
      [7.8, 2.15, -24.8, 1.18, 'broad'],
      [23.8, 2.45, -23.8, 1.2, 'pine'],
      [34.2, 1.22, -18.5, 1.18, 'broad']
    ];

    const leafMats = [
      this.sharedMaterials.leafGreen,
      this.sharedMaterials.leafLight,
      this.sharedMaterials.leafDeep
    ];
    for (let i = 0; i < treeEntries.length; i++) {
      const [tx, ty, tz, sc, kind] = treeEntries[i];
      const tree =
        kind === 'pine'
          ? this._buildValleyPine(
              tx, ty, tz, sc, sharedTrunkGeo, sharedConeGeo,
              i % 2 === 0 ? pineDarkMat : pineLightMat,
              winterSnowMat
            )
          : this._buildValleyTree(
              tx, ty, tz, sc, sharedTrunkGeo, sharedPuffGeo,
              leafMats[i % leafMats.length],
              leafMats[(i + 1) % leafMats.length]
            );
      setShadows(tree, false, false);
      group.add(tree);
    }

    this.root.add(group);
  }

  _buildValleyCottage(cfg, winterSnowMat) {
    const cottage = new THREE.Group();
    cottage.position.set(cfg.x, cfg.y, cfg.z);
    cottage.rotation.y = cfg.rotY || 0;
    cottage.scale.setScalar(cfg.scale || 0.74);

    // Tiefer Steinsockel, damit das Häuschen auf dem Hügel satt verankert steht
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 2.4, 3.1),
      this.sharedMaterials.stoneWarm
    );
    plinth.position.y = -0.9;
    const walls = new THREE.Mesh(
      new THREE.BoxGeometry(3.55, 2.55, 2.9),
      cfg.wallMat
    );
    walls.position.y = 1.5;
    cottage.add(plinth, walls);

    if (cfg.timber) {
      const postGeo = new THREE.BoxGeometry(0.14, 2.6, 0.14);
      for (const sx of [-1.75, 1.75]) {
        for (const sz of [-1.42, 1.42]) {
          const post = new THREE.Mesh(postGeo, this.sharedMaterials.woodDark);
          post.position.set(sx, 1.52, sz);
          cottage.add(post);
        }
      }
      const belt = new THREE.Mesh(
        new THREE.BoxGeometry(3.66, 0.12, 3.0),
        this.sharedMaterials.woodDark
      );
      belt.position.y = 1.58;
      cottage.add(belt);
    }

    // Giebeldreieck & Giebeldach
    const gShape = new THREE.Shape();
    gShape.moveTo(-1.8, 0);
    gShape.lineTo(1.8, 0);
    gShape.lineTo(0, 1.48);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 2.9, bevelEnabled: false });
    gGeo.translate(0, 0, -1.45);
    const gable = new THREE.Mesh(gGeo, cfg.wallMat);
    gable.position.y = 2.75;
    cottage.add(gable);

    const roofAngle = Math.atan2(1.48, 1.8);
    for (const side of [-1, 1]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.16, 3.45),
        cfg.roofMat
      );
      panel.position.set(side * 0.96, 3.46, 0);
      panel.rotation.z = -side * roofAngle;
      cottage.add(panel);

      // Winter-Schneedecke auf den Dachflächen
      const snowPanel = new THREE.Mesh(
        new THREE.BoxGeometry(2.52, 0.1, 3.42),
        winterSnowMat
      );
      snowPanel.position.set(side * 0.98, 3.57, 0);
      snowPanel.rotation.z = -side * roofAngle;
      snowPanel.visible = false;
      cottage.add(snowPanel);
      this.winterSnowMeshes.push(snowPanel);
    }
    const ridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 3.5, 8),
      cfg.roofMat
    );
    ridge.rotation.x = Math.PI / 2;
    ridge.position.y = 4.26;
    cottage.add(ridge);

    // Schornstein (ruhig, ohne Rauch-Unruhe im Hintergrund)
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 1.05, 0.42),
      this.sharedMaterials.terracottaPot
    );
    chimney.position.set(0.85, 4.05, -0.55);
    const chCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.1, 0.52),
      this.sharedMaterials.stoneWarm
    );
    chCap.position.set(0.85, 4.6, -0.55);
    cottage.add(chimney, chCap);

    // Eingangstür & abends warm golden leuchtende Fenster
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 1.32, 0.08),
      this.sharedMaterials.woodWarm
    );
    door.position.set(-0.78, 0.88, 1.46);
    cottage.add(door);

    const winMat = new THREE.MeshStandardMaterial({
      color: '#ffedc4',
      emissive: '#ffb84d',
      emissiveIntensity: 0.16,
      roughness: 0.42
    });
    this.eveningWindows.push({ mat: winMat, baseIntensity: 0.14, maxIntensity: 1.65 });

    const winCoords = [
      [0.68, 1.18, 1.47, 0.72, 0.72],
      [0.0, 2.38, 1.47, 0.64, 0.62],
      [0.0, 3.35, 1.47, 0.48, 0.48]
    ];
    for (const [wx, wy, wz, ww, wh] of winCoords) {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(ww + 0.12, wh + 0.12, 0.06),
        this.sharedMaterials.woodCream
      );
      frame.position.set(wx, wy, wz - 0.01);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), winMat);
      pane.position.set(wx, wy, wz + 0.03);
      cottage.add(frame, pane);
    }

    setShadows(cottage, false, false);
    return cottage;
  }

  _buildValleyTree(x, y, z, scale, trunkGeo, puffGeo, matA, matB) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(trunkGeo, this.sharedMaterials.woodDark);
    trunk.position.y = 0.55;
    tree.add(trunk);

    const puffs = [
      [0, 1.72, 0, 0.86, 0.8, 0.84, matA],
      [-0.52, 1.46, 0.16, 0.56, 0.53, 0.54, matB],
      [0.5, 1.5, -0.14, 0.58, 0.52, 0.56, matA],
      [0.06, 2.18, 0.05, 0.5, 0.46, 0.5, matB]
    ];
    for (const [px, py, pz, sx, sy, sz, mat] of puffs) {
      const p = new THREE.Mesh(puffGeo, mat);
      p.position.set(px, py, pz);
      p.scale.set(sx, sy, sz);
      tree.add(p);
    }

    return tree;
  }

  _buildValleyPine(x, y, z, scale, trunkGeo, coneGeo, pineMat, winterSnowMat) {
    const pine = new THREE.Group();
    pine.position.set(x, y, z);
    pine.scale.setScalar(scale);

    const trunk = new THREE.Mesh(trunkGeo, this.sharedMaterials.woodDark);
    trunk.scale.set(0.85, 0.72, 0.85);
    trunk.position.y = 0.38;
    pine.add(trunk);

    const tiers = [
      [1.2, 0.9, 0.86],
      [1.88, 0.72, 0.76],
      [2.48, 0.5, 0.66]
    ];
    for (const [ty, rad, hScale] of tiers) {
      const cone = new THREE.Mesh(coneGeo, pineMat);
      cone.position.y = ty;
      cone.scale.set(rad, hScale, rad);
      pine.add(cone);

      const snowCap = new THREE.Mesh(coneGeo, winterSnowMat);
      snowCap.position.y = ty + 0.14 * hScale;
      snowCap.scale.set(rad * 0.86, hScale * 0.76, rad * 0.86);
      snowCap.visible = false;
      pine.add(snowCap);
      this.winterSnowMeshes.push(snowCap);
    }

    return pine;
  }

  // -------------------------------------------------------------------------
  // 7. Stop-Motion-Peg-Dolls & Mini-Fahrzeuge
  //    (Alle nach +Z ausgerichtet, MeshPhysicalMaterial + sheen!)
  // -------------------------------------------------------------------------

  _buildCharactersAndVehicles() {
    const group = new THREE.Group();
    group.name = 'NeighborhoodCharactersAndVehicles';

    // 3 Kinder-Besucher (getaggt mit interact + hoverInfo)
    const kids = [
      {
        id: 'mina',
        defaultPos: [11.8, 0.05, 5.82],
        defaultRot: Math.PI,
        hoverInfo: { kind: 'neighbor', id: 'mina', name: 'Mina', icon: '👧', role: 'Kind aus der Schnurr-Allee' }
      },
      {
        id: 'leo',
        defaultPos: [15.6, 0.05, 5.82],
        defaultRot: Math.PI,
        hoverInfo: { kind: 'neighbor', id: 'leo', name: 'Leo', icon: '👦', role: 'Kind aus der Schnurr-Allee' }
      },
      {
        id: 'tobi',
        defaultPos: [-4.2, 0.05, 6.52],
        defaultRot: 0.4,
        hoverInfo: { kind: 'neighbor', id: 'tobi', name: 'Tobi', icon: '🧒', role: 'Kind aus der Schnurr-Allee' }
      }
    ];
    for (const k of kids) {
      const rig = this._createPegDoll(k.id);
      rig.group.position.set(...k.defaultPos);
      rig.group.rotation.y = k.defaultRot;
      tagTree(rig.group, { interact: 'visitor', visitorId: k.id, hoverInfo: k.hoverInfo });
      group.add(rig.group);
      this.childrenMap.set(k.id, rig);
    }

    // Briefträger Opa Emil (mailman)
    this.mailmanRig = this._createPegDoll('mailman');
    this.mailmanRig.group.position.set(4.2, 0.05, 6.62);
    this.mailmanRig.group.rotation.y = Math.PI / 2;
    tagTree(this.mailmanRig.group, {
      hoverInfo: {
        kind: 'neighbor',
        id: 'mailman',
        name: 'Opa Emil',
        icon: '📮',
        role: 'Dorf-Briefträger der Schnurr-Allee'
      }
    });
    group.add(this.mailmanRig.group);

    // Spaziergänger Clara (Bäckerin) & Otto (Nachbar)
    const claraRig = this._createPegDoll('clara');
    claraRig.group.position.set(-13.4, 0.05, 6.72);
    claraRig.group.rotation.y = Math.PI / 2;
    tagTree(claraRig.group, {
      hoverInfo: {
        kind: 'neighbor',
        id: 'clara',
        name: 'Bäckerin Clara',
        icon: '👩‍🍳',
        role: 'Bäckerin aus der Bäckerei Krümel'
      }
    });
    group.add(claraRig.group);
    this.strollersMap.set('clara', claraRig);

    const ottoRig = this._createPegDoll('otto');
    ottoRig.group.position.set(-7.8, 0.05, 5.98);
    ottoRig.group.rotation.y = 0;
    tagTree(ottoRig.group, {
      hoverInfo: {
        kind: 'neighbor',
        id: 'otto',
        name: 'Nachbar Otto',
        icon: '👴',
        role: 'Spaziergänger aus der Schnurr-Allee'
      }
    });
    group.add(ottoRig.group);
    this.strollersMap.set('otto', ottoRig);

    // 3 liebevolle Laden-Lieferanten (Bäcker Bruno, Eis-Bella, Blumen-Liesl – erscheinen bei Laden-Klick!)
    const shopWalkers = [
      {
        id: 'bruno',
        pos: [-13.0, 0.05, 5.82],
        rot: Math.PI / 2,
        hoverInfo: { kind: 'neighbor', id: 'bruno', name: 'Bäcker Bruno', icon: '🥐', role: 'Bäcker aus der Bäckerei Krümel' }
      },
      {
        id: 'bella',
        pos: [-11.5, 0.05, 6.36],
        rot: Math.PI / 2,
        hoverInfo: { kind: 'neighbor', id: 'bella', name: 'Eis-Bella', icon: '🍨', role: 'Eismacherin von der Eis-Bude Bella' }
      },
      {
        id: 'liesl',
        pos: [24.5, 0.05, 5.82],
        rot: -Math.PI / 2,
        hoverInfo: { kind: 'neighbor', id: 'liesl', name: 'Blumen-Liesl', icon: '🌷', role: 'Gärtnerin von Blumen-Liesl' }
      }
    ];
    for (const sw of shopWalkers) {
      const rig = this._createPegDoll(sw.id);
      rig.group.position.set(sw.pos[0], sw.pos[1], sw.pos[2]);
      rig.group.rotation.y = sw.rot;
      rig.group.visible = false;
      tagTree(rig.group, { hoverInfo: sw.hoverInfo });
      group.add(rig.group);
      this.strollersMap.set(sw.id, rig);
    }

    // Pastell-Fahrrad (bike)
    this.bikeRig = this._createMovingBike();
    this.bikeRig.group.position.set(-16.0, 0.015, 8.35);
    this.bikeRig.group.rotation.y = Math.PI / 2;
    group.add(this.bikeRig.group);

    // Mini-Dorfauto „Knutschkugel“ (car)
    this.carRig = this._createKnutschkugelCar();
    this.carRig.group.position.set(16.0, 0.015, 10.15);
    this.carRig.group.rotation.y = -Math.PI / 2;
    group.add(this.carRig.group);

    this.charactersVehiclesGroup = group;
    this.root.add(group);
  }

  _getUmbrellaShared() {
    if (!this.umbrellaShared) {
      this.umbrellaShared = {
        shaftGeo: new THREE.CylinderGeometry(0.013, 0.015, 0.78, 6),
        canopyGeo: new THREE.SphereGeometry(0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
        tipGeo: new THREE.SphereGeometry(0.026, 6, 6),
        canopyMats: new Map()
      };
    }
    return this.umbrellaShared;
  }

  _createUmbrella(colorHex = '#f6c945') {
    const shared = this._getUmbrellaShared();
    let canopyMat = shared.canopyMats.get(colorHex);
    if (!canopyMat) {
      canopyMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.76,
        metalness: 0.02,
        side: THREE.DoubleSide
      });
      shared.canopyMats.set(colorHex, canopyMat);
    }

    const umbrella = new THREE.Group();
    umbrella.name = 'RainUmbrella';

    // 1. Dünner Holzgriff / Schirmstiel
    const shaft = new THREE.Mesh(shared.shaftGeo, this.sharedMaterials.woodWarm);
    shaft.position.set(0, 0.37, 0);
    shaft.castShadow = false;
    shaft.receiveShadow = false;

    // 2. Gewölbte bunte Schirm-Kuppel
    const canopy = new THREE.Mesh(shared.canopyGeo, canopyMat);
    canopy.scale.set(1.06, 0.62, 1.06);
    canopy.position.set(0, 0.74, 0);
    canopy.castShadow = false;
    canopy.receiveShadow = false;

    // 3. Kleiner Spitzen-Knubbel oben
    const tip = new THREE.Mesh(shared.tipGeo, this.sharedMaterials.woodDark);
    tip.position.set(0, 1.005, 0);
    tip.castShadow = false;
    tip.receiveShadow = false;

    umbrella.add(shaft, canopy, tip);
    umbrella.visible = false;
    umbrella.scale.setScalar(0.01);
    return umbrella;
  }

  _createPegDoll(id) {
    const isChild = id === 'mina' || id === 'leo' || id === 'tobi';
    const scale = isChild ? 0.8 : 1.02;

    const root = new THREE.Group();
    root.name = `PegDoll_${id}`;

    // Weicher Bodenschatten
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.68 * scale, 0.68 * scale), this.sharedMaterials.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    root.add(shadow);

    const bodyPivot = new THREE.Group();
    bodyPivot.scale.setScalar(scale);
    root.add(bodyPivot);

    // Farb- & Kostüm-Palette pro Charakter (MeshPhysicalMaterial + Filz-Sheen!)
    const styles = {
      mina: { coat: '#e5b13a', accent: '#c99322', skin: '#f6d4b8', hair: '#6b4226', collar: '#faf1de' },
      leo: { coat: '#4f7bab', accent: '#395d87', skin: '#f5cfb2', hair: '#8a5934', collar: '#f3d68a' },
      tobi: { coat: '#7ec4a8', accent: '#5fa388', skin: '#f2c8a8', hair: '#4a3525', collar: '#f8f0df' },
      mailman: { coat: '#3c689c', accent: '#2a4d78', skin: '#f2cab0', hair: '#ece8df', collar: '#f5cc58' },
      clara: { coat: '#c96f5b', accent: '#a85543', skin: '#f6d2b6', hair: '#734427', collar: '#fff7e8' },
      otto: { coat: '#6a845b', accent: '#4f6842', skin: '#f0c7ab', hair: '#e6e0d5', collar: '#efe3ca' },
      bruno: { coat: '#f7f1e3', accent: '#dfd3bc', skin: '#f3caa9', hair: '#704425', collar: '#d97e38', umbrella: '#b692e0' },
      bella: { coat: '#83cbb3', accent: '#62ad94', skin: '#f7d5bc', hair: '#5a3622', collar: '#f7b2c4', umbrella: '#f06c8e' },
      liesl: { coat: '#df8aa5', accent: '#bf6c87', skin: '#f6d3b6', hair: '#c99043', collar: '#eef5d8', umbrella: '#7fd1ae' },
      dogWalker: { coat: '#4b76a3', accent: '#365a80', skin: '#f3ccb0', hair: '#6a462b', collar: '#e8b85a', umbrella: '#5fa8e0', stripes: true }
    };
    const umbrellaDefaults = {
      mina: '#f6c945',
      leo: '#e85a5a',
      tobi: '#5cb3e8',
      mailman: '#f2c249',
      clara: '#f2846b',
      otto: '#7cc7a6'
    };
    const st = styles[id] || styles.mina;

    const coatMat = this._makeFeltPhysical(st.coat, st.accent, Boolean(st.stripes));
    const collarMat = this._makeFeltPhysical(st.collar, st.collar, false);
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: st.skin,
      roughness: 0.72,
      sheen: 0.35,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#fff2e2')
    });
    const hairMat = this._makeFeltPhysical(st.hair, st.hair, false);
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.08, metalness: 0.12 });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#f2989e', roughness: 0.85 });

    // Handgedrechselter, weich gerundeter Kegel-Mantel (LatheGeometry – null eckige Klötze!)
    const lathePts = [
      new THREE.Vector2(0.001, 0.02),
      new THREE.Vector2(0.22, 0.02),
      new THREE.Vector2(0.26, 0.08),
      new THREE.Vector2(0.245, 0.28),
      new THREE.Vector2(0.2, 0.56),
      new THREE.Vector2(0.145, 0.76),
      new THREE.Vector2(0.08, 0.82),
      new THREE.Vector2(0.001, 0.83)
    ];
    const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 18), coatMat);
    bodyPivot.add(bodyMesh);

    // 2 winzige gedrechselte Filz-Schühchen unten am Saum
    const shoeMat = this._makeFeltPhysical('#5e3d24', '#462b18', false);
    for (const sx of [-0.095, 0.095]) {
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), shoeMat);
      shoe.scale.set(0.95, 0.55, 1.35);
      shoe.position.set(sx, 0.036, 0.08);
      bodyPivot.add(shoe);
    }

    // Kragen / Schal
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.045, 8, 16), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.77;
    bodyPivot.add(collar);

    // Artikulierte Stummelärmchen (links & rechts)
    const armGeo = new THREE.CapsuleGeometry(0.056, 0.19, 6, 10);
    const handGeo = new THREE.SphereGeometry(0.048, 8, 8);
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.2, 0.7, 0.02);
      const sleeve = new THREE.Mesh(armGeo, coatMat);
      sleeve.position.set(side * 0.03, -0.12, 0.01);
      sleeve.rotation.z = side * 0.24;
      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.set(side * 0.065, -0.25, 0.02);
      pivot.add(sleeve, hand);
      return pivot;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);
    bodyPivot.add(armL, armR);

    // Kugelkopf mit 2 glänzenden Knopfaugen, rosa Bäckchen & zartem Lächeln
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.96, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 18, 14), skinMat);
    headPivot.add(head);

    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), eyeMat);
      eye.position.set(side * 0.072, 0.015, 0.192);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), shineMat);
      shine.position.set(side * 0.064, 0.026, 0.218);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), cheekMat);
      cheek.scale.set(1.1, 0.65, 0.45);
      cheek.position.set(side * 0.118, -0.042, 0.168);
      headPivot.add(eye, shine, cheek);
    }
    // Winziges freundliches Lächeln
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.008, 6, 10, Math.PI),
      eyeMat
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.046, 0.204);
    headPivot.add(smile);

    // Charakter-spezifische Details (Mützen, Zöpfe, Rucksack, Schürze, Schnauzbart, Brief!)
    let letterMesh = null;
    let goodieMesh = null;

    if (id === 'mina') {
      // Haare + 2 Zöpfe mit roten Schleifen + roter Rucksack
      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.224, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        hairMat
      );
      hairCap.position.y = 0.02;
      headPivot.add(hairCap);
      const ribbonMat = this._makeFeltPhysical('#de4d47', '#b83530');
      for (const side of [-1, 1]) {
        const pigtail = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.14, 6, 8), hairMat);
        pigtail.position.set(side * 0.23, -0.02, -0.04);
        pigtail.rotation.z = side * 0.42;
        const ribbon = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), ribbonMat);
        ribbon.position.set(side * 0.205, 0.04, -0.02);
        headPivot.add(pigtail, ribbon);
      }
      const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.14), ribbonMat);
      backpack.position.set(0, 0.52, -0.22);
      const bpFlap = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.09, 0.15), this._makeFeltPhysical('#f2c85b', '#d9aa3c'));
      bpFlap.position.set(0, 0.62, -0.225);
      bodyPivot.add(backpack, bpFlap);
    } else if (id === 'leo') {
      // Latzhosen-Träger + knallrote Bommelmütze!
      const strapMat = this._makeFeltPhysical('#395d87', '#2b4768');
      for (const sx of [-0.085, 0.085]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.28, 0.06), strapMat);
        strap.position.set(sx, 0.62, 0.15);
        bodyPivot.add(strap);
      }
      const beanieMat = this._makeFeltPhysical('#d94b42', '#b3342c');
      const beanie = new THREE.Mesh(
        new THREE.SphereGeometry(0.232, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        beanieMat
      );
      beanie.position.y = 0.04;
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.042, 8, 16), beanieMat);
      brim.rotation.x = Math.PI / 2;
      brim.position.y = 0.055;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), this._makeFeltPhysical('#fff7e6', '#e6d8be'));
      pom.position.set(0, 0.29, -0.02);
      headPivot.add(beanie, brim, pom);
    } else if (id === 'tobi') {
      // Hoodie-Tasche + Schirmmütze
      const pocket = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.12, 0.05),
        this._makeFeltPhysical('#68ab90', '#4f8c74')
      );
      pocket.position.set(0, 0.36, 0.22);
      bodyPivot.add(pocket);
      const capMat = this._makeFeltPhysical('#e0a63e', '#bd8628');
      const capCrown = new THREE.Mesh(
        new THREE.SphereGeometry(0.226, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
        capMat
      );
      capCrown.position.y = 0.04;
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.026, 12, 1, false, -0.8, 1.6), capMat);
      visor.position.set(0, 0.06, 0.16);
      headPivot.add(capCrown, visor);
    } else if (id === 'mailman') {
      // Blaue Schirmmütze mit gelbem Band, weißer Schnauzbart, braune Umhängetasche & Brief in der Hand!
      const capMat = this._makeFeltPhysical('#2f5887', '#214063');
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.205, 0.11, 14), capMat);
      capTop.position.y = 0.16;
      const capBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.212, 0.212, 0.042, 14),
        this._makeFeltPhysical('#f5cc58', '#d9ad3c')
      );
      capBand.position.y = 0.1;
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.025, 12), this.sharedMaterials.ironDark);
      visor.scale.set(1, 1, 0.72);
      visor.position.set(0, 0.085, 0.15);
      // Weißer Schnauzbart
      const mustacheL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), hairMat);
      mustacheL.scale.set(1.35, 0.65, 0.7);
      mustacheL.position.set(-0.048, -0.042, 0.205);
      mustacheL.rotation.z = 0.22;
      const mustacheR = mustacheL.clone();
      mustacheR.position.x = 0.048;
      mustacheR.rotation.z = -0.22;
      headPivot.add(capTop, capBand, visor, mustacheL, mustacheR);

      // Braune Post-Umhängetasche
      const satchel = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.22, 0.24),
        this.sharedMaterials.leatherBrown
      );
      satchel.position.set(-0.24, 0.4, 0.0);
      bodyPivot.add(satchel);

      // Sichtbarer weißer Brief in Opa Emils rechter Hand!
      letterMesh = new THREE.Group();
      letterMesh.position.set(0.08, -0.27, 0.09);
      const env = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.018), this.sharedMaterials.paperWhite);
      const wax = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), this.sharedMaterials.waxRed);
      wax.position.z = 0.012;
      letterMesh.add(env, wax);
      armR.add(letterMesh);
    } else if (id === 'clara') {
      // Creme-Schürze, Dutt & Einkaufskorb!
      const apron = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.255, 0.48, 12, 1, false, -0.95, 1.9),
        this._makeFeltPhysical('#fff6e6', '#e8d8bd')
      );
      apron.position.set(0, 0.34, 0.02);
      bodyPivot.add(apron);

      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.224, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        hairMat
      );
      hairCap.position.y = 0.02;
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), hairMat);
      bun.position.set(0, 0.14, -0.2);
      headPivot.add(hairCap, bun);

      // Kleiner Einkaufskorb an Claras rechtem Arm
      const basket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.085, 0.14, 10),
        this.sharedMaterials.woodLight
      );
      basket.position.set(0.07, -0.34, 0.05);
      const bread = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.036, 0.12, 4, 6),
        new THREE.MeshStandardMaterial({ color: '#c87e3c', roughness: 0.72 })
      );
      bread.position.set(0.09, -0.26, 0.05);
      bread.rotation.z = -0.35;
      armR.add(basket, bread);
    } else if (id === 'otto') {
      // Schiebermütze + Strickjacken-Knöpfe + gemütlicher Bart
      const capMat = this._makeFeltPhysical('#7d5a3c', '#5e4129');
      const flatCap = new THREE.Mesh(new THREE.SphereGeometry(0.228, 14, 10), capMat);
      flatCap.scale.set(1.04, 0.45, 1.15);
      flatCap.position.set(0, 0.16, 0.03);
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), hairMat);
      beard.scale.set(1.2, 0.85, 0.65);
      beard.position.set(0, -0.1, 0.165);
      headPivot.add(flatCap, beard);

      for (let b = 0; b < 3; b++) {
        const btn = new THREE.SphereGeometry ? new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), this.sharedMaterials.woodDark) : null;
        if (btn) {
          btn.position.set(0, 0.34 + b * 0.14, 0.22 - b * 0.025);
          bodyPivot.add(btn);
        }
      }
    } else if (id === 'bruno') {
      // Hohe weiße Bäcker-Mütze + großer, gut sichtbarer Knusper-Keks-Geschenkkorb vor der Brust!
      const toqueMat = this._makeFeltPhysical('#fffaf0', '#ebe0cc', false);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.12, 12), toqueMat);
      band.position.y = 0.19;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), toqueMat);
      puff.scale.set(1.06, 0.85, 1.06);
      puff.position.y = 0.31;
      headPivot.add(band, puff);

      goodieMesh = new THREE.Group();
      goodieMesh.position.set(0, 0.5, 0.34);
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.15, 0.19, 12), this.sharedMaterials.woodLight);
      const cloth = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.032, 6, 14), this._makeFeltPhysical('#e05b5b', '#c24343', false));
      cloth.rotation.x = Math.PI / 2;
      cloth.position.y = 0.08;
      const pastryMat = new THREE.MeshStandardMaterial({ color: '#d98c38', roughness: 0.65 });
      const pastry1 = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.032, 6, 10), pastryMat);
      pastry1.position.set(-0.06, 0.15, 0.03);
      pastry1.rotation.set(0.45, 0.3, 0);
      const pastry2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.11, 4, 8), pastryMat);
      pastry2.position.set(0.07, 0.15, -0.02);
      pastry2.rotation.set(0.2, 0.4, -0.55);
      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), this._makeFeltPhysical('#e84a5f', '#c9384c', false));
      bow.position.set(0, 0.06, 0.21);
      goodieMesh.add(basket, cloth, pastry1, pastry2, bow);
      bodyPivot.add(goodieMesh);
    } else if (id === 'bella') {
      // Pastell-Eis-Käppchen + großes Eis-Tablett mit 2 bunten Riesen-Waffeleis-Tüten vor sich!
      const capMat = this._makeFeltPhysical('#f7b2c4', '#de90a6', false);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
      cap.position.y = 0.06;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), this._makeFeltPhysical('#fff7e6', '#ebdcb8', false));
      pom.position.y = 0.28;
      headPivot.add(cap, pom);

      goodieMesh = new THREE.Group();
      goodieMesh.position.set(0, 0.52, 0.35);
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.035, 14), this._makeFeltPhysical('#fff6e8', '#e5d4bb', false));
      goodieMesh.add(tray);
      const coneMat = new THREE.MeshStandardMaterial({ color: '#d99e57', roughness: 0.78 });
      const scoopColors = [
        ['#f79ab5', '#fff2c2'],
        ['#8ee0c5', '#f5b067']
      ];
      [-0.085, 0.085].forEach((cx, idx) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.19, 8), coneMat);
        cone.rotation.x = Math.PI;
        cone.position.set(cx, 0.1, 0.02);
        const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshStandardMaterial({ color: scoopColors[idx][0], roughness: 0.55 }));
        s1.position.set(cx, 0.22, 0.02);
        const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), new THREE.MeshStandardMaterial({ color: scoopColors[idx][1], roughness: 0.55 }));
        s2.position.set(cx, 0.31, 0.02);
        const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.3 }));
        cherry.position.set(cx, 0.37, 0.02);
        goodieMesh.add(cone, s1, s2, cherry);
      });
      bodyPivot.add(goodieMesh);
    } else if (id === 'liesl') {
      // Sonniger Blumen-Stroh-Hut + großer, üppiger bunter Blumenstrauß in Papier gewickelt vor sich!
      const strawMat = this._makeFeltPhysical('#e8c77b', '#cfa957', false);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.032, 14), strawMat);
      brim.position.y = 0.14;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.12, 12), strawMat);
      crown.position.y = 0.2;
      const hatFlower = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: '#f27ca3', roughness: 0.7 }));
      hatFlower.position.set(0.16, 0.19, 0.14);
      headPivot.add(brim, crown, hatFlower);

      goodieMesh = new THREE.Group();
      goodieMesh.position.set(0, 0.52, 0.34);
      goodieMesh.rotation.x = 0.32;
      const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 10), this._makeFeltPhysical('#f2dec2', '#d9be98', false));
      wrap.rotation.x = Math.PI;
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 6, 12), this._makeFeltPhysical('#f0719b', '#d1547e', false));
      ribbon.rotation.x = Math.PI / 2;
      ribbon.position.y = -0.02;
      goodieMesh.add(wrap, ribbon);
      const flowerSpots = [
        [0, 0.2, 0, '#f7c948', 0.095],
        [-0.1, 0.16, 0.06, '#f27ca3', 0.082],
        [0.1, 0.16, 0.06, '#b48ce2', 0.082],
        [-0.07, 0.17, -0.07, '#fff7e8', 0.078],
        [0.08, 0.18, -0.06, '#ff8e72', 0.078]
      ];
      for (const [fx, fy, fz, col, rad] of flowerSpots) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 }));
        fl.position.set(fx, fy, fz);
        goodieMesh.add(fl);
      }
      bodyPivot.add(goodieMesh);
    } else if (id === 'dogWalker') {
      // Warme Strick-Mütze + gemütlicher Pulli-Karo-Look für Hundespaziergänger Karl
      const beanieMat = this._makeFeltPhysical('#785236', '#5c3c24', false);
      const beanie = new THREE.Mesh(
        new THREE.SphereGeometry(0.228, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        beanieMat
      );
      beanie.position.y = 0.04;
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.214, 0.04, 8, 14), this._makeFeltPhysical('#e8b85a', '#cc9b3e', false));
      brim.rotation.x = Math.PI / 2;
      brim.position.y = 0.055;
      const topBtn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), beanieMat);
      topBtn.position.set(0, 0.27, -0.01);
      headPivot.add(beanie, brim, topBtn);
    }

    bodyPivot.add(headPivot);
    setShadows(root, true, true);

    // Bunter 3D-Regenschirm (3 Meshes, castShadow = false, leicht seitlich über dem Kopf bei y ≈ 1.48!)
    const umbrellaColor = st.umbrella || umbrellaDefaults[id] || '#f6c945';
    const umbrella = this._createUmbrella(umbrellaColor);
    umbrella.position.set(-0.18, 0.74, 0.06);
    umbrella.rotation.set(-0.06, 0, -0.14);
    bodyPivot.add(umbrella);

    return {
      id,
      group: root,
      bodyPivot,
      headPivot,
      armL,
      armR,
      letterMesh,
      goodieMesh,
      umbrella,
      umbrellaScale: 0,
      shadow,
      scale,
      walkPhase: Math.random() * Math.PI * 2,
      lastX: root.position.x,
      lastZ: root.position.z
    };
  }

  _createMovingBike() {
    const group = new THREE.Group();
    group.name = 'MovingPastelBike';

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), this.sharedMaterials.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    group.add(shadow);

    const frameGroup = new THREE.Group();
    group.add(frameGroup);

    const bikePaint = new THREE.MeshStandardMaterial({
      color: '#a3b8df', // Pastell-Himmelblau/Lavendel
      roughness: 0.36,
      metalness: 0.24
    });

    const wheelRadius = 0.31;
    const makeWheel = (zPos) => {
      const wPivot = new THREE.Group();
      wPivot.position.set(0, wheelRadius, zPos);
      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius, 0.034, 10, 22),
        this.sharedMaterials.tireCream
      );
      tire.rotation.y = Math.PI / 2;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius - 0.022, 0.014, 8, 20),
        this.sharedMaterials.chrome
      );
      rim.rotation.y = Math.PI / 2;
      wPivot.add(tire, rim);
      for (let s = 0; s < 4; s++) {
        const sp = new THREE.Mesh(
          new THREE.CylinderGeometry(0.007, 0.007, wheelRadius * 1.9, 5),
          this.sharedMaterials.chrome
        );
        sp.rotation.x = (s / 4) * Math.PI;
        wPivot.add(sp);
      }
      return wPivot;
    };

    const frontWheel = makeWheel(0.46);
    const rearWheel = makeWheel(-0.46);
    frameGroup.add(frontWheel, rearWheel);

    // Rahmen + Sattel + Lenker + Bastkorb mit Blümchen (nach +Z ausgerichtet!)
    const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 8), bikePaint);
    downTube.position.set(0, 0.48, 0.04);
    downTube.rotation.x = 0.92;
    const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 8), bikePaint);
    seatTube.position.set(0, 0.54, -0.2);
    seatTube.rotation.x = -0.22;
    const headTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8), bikePaint);
    headTube.position.set(0, 0.56, 0.38);
    headTube.rotation.x = -0.2;
    const rearStay = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.48, 8), bikePaint);
    rearStay.position.set(0, 0.4, -0.34);
    rearStay.rotation.x = 1.12;
    const saddle = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), this.sharedMaterials.leatherBrown);
    saddle.scale.set(0.9, 0.45, 1.4);
    saddle.position.set(0, 0.8, -0.25);
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), this.sharedMaterials.chrome);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 0.86, 0.3);

    // Bastkorb mit Blümchen vorne
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.11, 0.18, 10),
      this.sharedMaterials.woodLight
    );
    basket.position.set(0, 0.72, 0.52);
    const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), this.sharedMaterials.leafLight);
    foliage.scale.set(1.1, 0.65, 1.0);
    foliage.position.set(0, 0.82, 0.52);
    for (let f = 0; f < 3; f++) {
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.044, 7, 6),
        new THREE.MeshStandardMaterial({
          color: f === 0 ? '#fffaf0' : f === 1 ? '#ffe066' : '#f7a4be',
          roughness: 0.6
        })
      );
      fl.position.set((f - 1) * 0.07, 0.88, 0.53 + (f % 2) * 0.03);
      frameGroup.add(fl);
    }

    // Radelnde Peg-Doll in Pfirsich-Strickjacke & Sonnenhut
    const rider = new THREE.Group();
    rider.position.set(0, 0.76, -0.2);
    const riderCoat = this._makeFeltPhysical('#ec9882', '#d27c66');
    const riderSkin = new THREE.MeshPhysicalMaterial({ color: '#f6d2b4', roughness: 0.72, sheen: 0.35 });
    const riderBody = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.56, 14), riderCoat);
    riderBody.position.y = 0.28;
    riderBody.rotation.x = 0.22;
    const riderHead = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), riderSkin);
    riderHead.position.set(0, 0.66, 0.08);
    // Sonnenhut
    const hatMat = this._makeFeltPhysical('#f2d99c', '#d8bd7d');
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.025, 16), hatMat);
    hatBrim.position.set(0, 0.77, 0.06);
    hatBrim.rotation.x = -0.14;
    const hatCrown = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), hatMat);
    hatCrown.position.set(0, 0.78, 0.06);
    // Ärmchen nach vorne zum Lenker
    for (const sx of [-0.15, 0.15]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.26, 6, 8), riderCoat);
      arm.position.set(sx, 0.38, 0.26);
      arm.rotation.x = Math.PI * 0.42;
      rider.add(arm);
    }
    rider.add(riderBody, riderHead, hatBrim, hatCrown);

    frameGroup.add(downTube, seatTube, headTube, rearStay, saddle, handleBar, basket, foliage, rider);
    setShadows(group, true, true);

    return {
      group,
      frameGroup,
      rider,
      wheels: [frontWheel, rearWheel],
      wheelRadius,
      lastX: group.position.x,
      lastZ: group.position.z,
      pedalPhase: 0
    };
  }

  _createKnutschkugelCar() {
    const group = new THREE.Group();
    group.name = 'MiniCarKnutschkugel';

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.55), this.sharedMaterials.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    group.add(shadow);

    const chassis = new THREE.Group();
    group.add(chassis);

    const coralMat = new THREE.MeshPhysicalMaterial({
      color: '#eb8672',
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28
    });
    const creamTrimMat = new THREE.MeshStandardMaterial({ color: '#fbf1de', roughness: 0.42 });

    // Knuffige runde Knutschkugel-Karosserie (nach +Z ausgerichtet!)
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.44, 2.02), coralMat);
    lowerBody.position.set(0, 0.44, 0);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), coralMat);
    nose.scale.set(1.02, 0.56, 0.72);
    nose.position.set(0, 0.44, 0.86);
    const rear = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), coralMat);
    rear.scale.set(1.02, 0.58, 0.65);
    rear.position.set(0, 0.46, -0.86);

    // Creme-Zierleiste + Chrom-Stoßstangen vorne & hinten
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.075, 1.98), creamTrimMat);
    stripe.position.set(0, 0.42, 0);
    for (const bz of [1.22, -1.2]) {
      const bumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.92, 6, 8), this.sharedMaterials.chrome);
      bumper.rotation.z = Math.PI / 2;
      bumper.position.set(0, 0.27, bz);
      chassis.add(bumper);
    }

    // Knuffige runde Kabine mit Panoramascheiben
    const cabin = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), coralMat);
    cabin.scale.set(0.95, 0.84, 1.12);
    cabin.position.set(0, 0.82, -0.06);
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#d8f0ff',
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.74
    });
    const windshield = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12), glassMat);
    windshield.scale.set(0.96, 0.7, 1.15);
    windshield.position.set(0, 0.82, -0.04);

    // Süßer kleiner Fahrer-Kopf innen sichtbar
    const driverHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#f4ceb0', roughness: 0.75 })
    );
    driverHead.position.set(-0.14, 0.86, 0.05);
    const driverHat = new THREE.Mesh(
      new THREE.SphereGeometry(0.165, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5),
      this._makeFeltPhysical('#5e8c78', '#466e5c')
    );
    driverHat.position.set(-0.14, 0.89, 0.05);

    // Kleiner Chrom-Dachgepäckträger mit Holzkoffer auf dem Dach!
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.64), this.sharedMaterials.chrome);
    rack.position.set(0, 1.33, -0.08);
    const suitcase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.42), this.sharedMaterials.leatherBrown);
    suitcase.position.set(0, 1.46, -0.08);
    for (const sx of [-0.15, 0.15]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.255, 0.44), creamTrimMat);
      strap.position.set(sx, 1.46, -0.08);
      chassis.add(strap);
    }

    // Scheinwerfer (vorne) & rote Rücklichter (hinten) – leuchten abends/nachts warm!
    const headlightMat = new THREE.MeshStandardMaterial({
      color: '#fff9df',
      emissive: '#ffdf8c',
      emissiveIntensity: 0.15,
      roughness: 0.2
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: '#d94545',
      emissive: '#ff3b3b',
      emissiveIntensity: 0.15,
      roughness: 0.25
    });
    const headHaloTex = this._trackTex(
      createGlowSpriteTexture('rgba(255, 248, 204, 0.92)', 'rgba(255, 214, 120, 0.34)')
    );
    const headHaloMat = new THREE.SpriteMaterial({
      map: headHaloTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#fff1b8',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    for (const hx of [-0.38, 0.38]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), headlightMat);
      lamp.position.set(hx, 0.5, 1.14);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.02, 6, 14), this.sharedMaterials.chrome);
      bezel.position.set(hx, 0.5, 1.13);
      const halo = new THREE.Sprite(headHaloMat);
      halo.position.set(hx, 0.5, 1.24);
      halo.scale.set(0.75, 0.75, 1);

      const beam = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.8, 12, 1, true), beamMat);
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(hx, 0.42, 2.08);

      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), taillightMat);
      tail.position.set(hx, 0.48, -1.16);
      chassis.add(lamp, bezel, halo, beam, tail);
    }

    chassis.add(lowerBody, nose, rear, stripe, cabin, windshield, driverHead, driverHat, rack, suitcase);

    // 4 drehende Räder mit Creme-Radkappen
    const wheelRadius = 0.24;
    const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.16, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.175, 12);
    hubGeo.rotateZ(Math.PI / 2);

    const wheels = [];
    const wheelPos = [
      [-0.6, wheelRadius, 0.64],
      [0.6, wheelRadius, 0.64],
      [-0.6, wheelRadius, -0.64],
      [0.6, wheelRadius, -0.64]
    ];
    for (const [wx, wy, wz] of wheelPos) {
      const wp = new THREE.Group();
      wp.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(wheelGeo, this.sharedMaterials.rubberDark);
      const hub = new THREE.Mesh(hubGeo, creamTrimMat);
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.04, 0.04), this.sharedMaterials.chrome);
      wp.add(tire, hub, lug);
      group.add(wp);
      wheels.push(wp);
    }

    setShadows(group, true, true);

    return {
      group,
      chassis,
      wheels,
      wheelRadius,
      headlightMat,
      taillightMat,
      headHaloMat,
      beamMat,
      lastX: group.position.x,
      lastZ: group.position.z
    };
  }

  // -------------------------------------------------------------------------
  // 8. Lebendige Stadt-Ereignisse (Dach-Vogel, Nachbars-Katze, Hundespaziergänger)
  // -------------------------------------------------------------------------

  _buildLivingTownEvents() {
    const group = new THREE.Group();
    group.name = 'LivingTownEvents';

    this.roofBirdRig = this._createRoofBird();
    this.roofBirdRig.group.visible = false;
    group.add(this.roofBirdRig.group);
    this.interactables.push(this.roofBirdRig.group);

    this.strayCatRig = this._createStrayCat();
    this.strayCatRig.group.visible = false;
    group.add(this.strayCatRig.group);
    this.interactables.push(this.strayCatRig.group);

    this.dogWalkerRig = this._createDogWalker();
    this.dogWalkerRig.group.visible = false;
    group.add(this.dogWalkerRig.group);
    this.interactables.push(this.dogWalkerRig.dogGroup);

    this.livingTownEventsGroup = group;
    this.root.add(group);
  }

  _createRoofBird() {
    const group = new THREE.Group();
    group.name = 'TownRoofBird';

    const bodyPivot = new THREE.Group();
    group.add(bodyPivot);

    const brownFelt = this._makeFeltPhysical('#8e6445', '#734e34', false);
    const breastFelt = this._makeFeltPhysical('#eb7c3b', '#d16224', false);
    const wingFelt = this._makeFeltPhysical('#785237', '#5e3e28', false);
    const beakMat = new THREE.MeshStandardMaterial({ color: '#f2a336', roughness: 0.45 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#181310', roughness: 0.08, metalness: 0.15 });

    // 1. Rundes braunes Körperchen
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), brownFelt);
    body.scale.set(0.92, 0.88, 1.24);
    body.position.set(0, 0.13, 0);
    bodyPivot.add(body);

    // 2. Warme orangefarbene Rotkehlchen-Brust
    const breast = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), breastFelt);
    breast.scale.set(0.96, 0.92, 0.72);
    breast.position.set(0, 0.118, 0.072);
    bodyPivot.add(breast);

    // 3. Köpfchen + glänzende Knopfaugen + Schnabel
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.225, 0.092);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), brownFelt);
    headPivot.add(head);

    const eyeGeo = new THREE.SphereGeometry(0.015, 6, 6);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(side * 0.048, 0.014, 0.046);
      headPivot.add(eye);
    }

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.068, 6), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.005, 0.094);
    headPivot.add(beak);
    bodyPivot.add(headPivot);

    // 4. 2 animierte Flügelchen
    const wingGeo = new THREE.SphereGeometry(0.078, 8, 6);
    const wingLPivot = new THREE.Group();
    wingLPivot.position.set(-0.088, 0.155, 0.005);
    const wingL = new THREE.Mesh(wingGeo, wingFelt);
    wingL.scale.set(0.32, 0.72, 1.32);
    wingL.position.set(-0.032, -0.02, -0.01);
    wingLPivot.add(wingL);

    const wingRPivot = new THREE.Group();
    wingRPivot.position.set(0.088, 0.155, 0.005);
    const wingR = new THREE.Mesh(wingGeo, wingFelt);
    wingR.scale.set(0.32, 0.72, 1.32);
    wingR.position.set(0.032, -0.02, -0.01);
    wingRPivot.add(wingR);
    bodyPivot.add(wingLPivot, wingRPivot);

    // 5. Schwänzchen
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.135, -0.125);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.13), wingFelt);
    tail.position.set(0, 0.012, -0.055);
    tail.rotation.x = 0.25;
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);

    // 6. 2 winzige orange Beinchen
    const legGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.075, 5);
    for (const sx of [-0.032, 0.032]) {
      const leg = new THREE.Mesh(legGeo, beakMat);
      leg.position.set(sx, 0.036, 0.01);
      bodyPivot.add(leg);
    }

    setShadows(group, false, false);
    tagTree(group, {
      interact: 'townAnimal',
      animalKind: 'roofBird',
      hoverInfo: {
        kind: 'object',
        title: 'Dach-Rotkehlchen',
        icon: '🐦',
        desc: 'Klick für ein fröhliches Zwitschern!'
      }
    });

    return {
      group,
      bodyPivot,
      headPivot,
      wingLPivot,
      wingRPivot,
      tailPivot,
      wasVisible: false
    };
  }

  _createStrayCat() {
    const group = new THREE.Group();
    group.name = 'TownStrayCatMinka';

    // Weicher Bodenschatten (castShadow = false)
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.56), this.sharedMaterials.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    group.add(shadow);

    const bodyPivot = new THREE.Group();
    group.add(bodyPivot);

    const furMat = this._makeFeltPhysical('#e5ddd0', '#b5aaa0', true);
    const headMat = this._makeFeltPhysical('#ede6da', '#d5cdc0', false);
    const earMat = this._makeFeltPhysical('#c9bfb3', '#a89e92', false);
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1612', roughness: 0.08, metalness: 0.12 });
    const noseMat = new THREE.MeshStandardMaterial({ color: '#f29aa8', roughness: 0.55 });

    // Körper
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.102, 0.24, 6, 10), furMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.22, 0);
    bodyPivot.add(body);

    // Kopf + 2 Spitzöhrchen + Augen + rosa Näschen
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.28, 0.195);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 12, 10), headMat);
    headPivot.add(head);

    const earGeo = new THREE.ConeGeometry(0.042, 0.088, 6);
    const eyeGeo = new THREE.SphereGeometry(0.02, 8, 6);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, earMat);
      ear.position.set(side * 0.066, 0.106, -0.008);
      ear.rotation.z = -side * 0.2;
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(side * 0.046, 0.016, 0.095);
      headPivot.add(ear, eye);
    }

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), noseMat);
    nose.position.set(0, -0.016, 0.112);
    headPivot.add(nose);
    bodyPivot.add(headPivot);

    // 4 Beinchen mit Lauf-Pivots
    const legGeo = new THREE.CapsuleGeometry(0.03, 0.095, 4, 8);
    const makeLeg = (lx, lz) => {
      const p = new THREE.Group();
      p.position.set(lx, 0.145, lz);
      const m = new THREE.Mesh(legGeo, headMat);
      m.position.y = -0.062;
      p.add(m);
      bodyPivot.add(p);
      return p;
    };
    const legs = {
      fl: makeLeg(-0.06, 0.115),
      fr: makeLeg(0.06, 0.115),
      bl: makeLeg(-0.06, -0.115),
      br: makeLeg(0.06, -0.115)
    };

    // Stolz schwingender Schwanz
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.255, -0.175);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.22, 5, 8), furMat);
    tail.position.set(0, 0.105, -0.055);
    tail.rotation.x = -0.45;
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);

    setShadows(group, false, false);
    tagTree(group, {
      interact: 'townAnimal',
      animalKind: 'strayCat',
      hoverInfo: {
        kind: 'object',
        title: 'Nachbars-Katze Minka',
        icon: '🐈',
        desc: 'Streift durch die Schnurr-Allee – klick zum Begrüßen!'
      }
    });

    return {
      group,
      bodyPivot,
      headPivot,
      tailPivot,
      legs,
      walkPhase: 0,
      lastX: 0,
      lastZ: 0,
      wasVisible: false
    };
  }

  _createDogWalker() {
    const group = new THREE.Group();
    group.name = 'TownDogWalkerPair';

    // 1. Freundlicher Nachbar-Peg-Doll mit warmem Blau-Karo-Pulli, Mütze & Regenschirm
    const walkerRig = this._createPegDoll('dogWalker');
    tagTree(walkerRig.group, {
      hoverInfo: {
        kind: 'neighbor',
        id: 'dogWalker',
        name: 'Nachbar Karl',
        icon: '🚶‍♂️',
        role: 'Geht mit Hund Bello durch die Schnurr-Allee'
      }
    });
    group.add(walkerRig.group);

    // 2. Niedlicher goldbrauner 3D-Hund „Bello“
    const dogGroup = new THREE.Group();
    dogGroup.name = 'TownWalkerDogBello';

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.68), this.sharedMaterials.shadowDisc);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    dogGroup.add(shadow);

    const dogBodyPivot = new THREE.Group();
    dogGroup.add(dogBodyPivot);

    const furMat = this._makeFeltPhysical('#cc8d4a', '#ad7032', false);
    const snoutMat = this._makeFeltPhysical('#e5b97d', '#cfa062', false);
    const earMat = this._makeFeltPhysical('#8e5626', '#704019', false);
    const collarMat = this._makeFeltPhysical('#d94842', '#b5342e', false);
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.08, metalness: 0.14 });

    // Körper + rotes Halsband
    const dogBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.27, 6, 10), furMat);
    dogBody.rotation.x = Math.PI / 2;
    dogBody.position.set(0, 0.255, 0);
    dogBodyPivot.add(dogBody);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 6, 12), collarMat);
    collar.position.set(0, 0.285, 0.155);
    collar.rotation.x = 0.28;
    dogBodyPivot.add(collar);

    // Kopf + Schnauze + Knopfaugen + Schlappohren
    const dogHeadPivot = new THREE.Group();
    dogHeadPivot.position.set(0, 0.34, 0.225);
    const dogHead = new THREE.Mesh(new THREE.SphereGeometry(0.122, 12, 10), furMat);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.066, 8, 8), snoutMat);
    snout.scale.set(0.96, 0.78, 1.15);
    snout.position.set(0, -0.028, 0.102);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
    nose.position.set(0, -0.008, 0.168);
    dogHeadPivot.add(dogHead, snout, nose);

    const eyeGeo = new THREE.SphereGeometry(0.021, 8, 6);
    const earGeo = new THREE.CapsuleGeometry(0.036, 0.088, 5, 8);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(side * 0.052, 0.028, 0.1);
      const ear = new THREE.Mesh(earGeo, earMat);
      ear.position.set(side * 0.112, -0.018, -0.008);
      ear.rotation.z = side * 0.24;
      dogHeadPivot.add(eye, ear);
    }
    dogBodyPivot.add(dogHeadPivot);

    // 4 Beinchen
    const legGeo = new THREE.CapsuleGeometry(0.035, 0.11, 4, 8);
    const makeDogLeg = (lx, lz) => {
      const p = new THREE.Group();
      p.position.set(lx, 0.16, lz);
      const m = new THREE.Mesh(legGeo, furMat);
      m.position.y = -0.072;
      p.add(m);
      dogBodyPivot.add(p);
      return p;
    };
    const dogLegs = {
      fl: makeDogLeg(-0.074, 0.135),
      fr: makeDogLeg(0.074, 0.135),
      bl: makeDogLeg(-0.074, -0.135),
      br: makeDogLeg(0.074, -0.135)
    };

    // Wedelnder Schwanz
    const dogTailPivot = new THREE.Group();
    dogTailPivot.position.set(0, 0.3, -0.195);
    const dogTail = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.16, 4, 8), earMat);
    dogTail.position.set(0, 0.075, -0.045);
    dogTail.rotation.x = -0.52;
    dogTailPivot.add(dogTail);
    dogBodyPivot.add(dogTailPivot);

    setShadows(dogGroup, false, false);
    tagTree(dogGroup, {
      interact: 'townAnimal',
      animalKind: 'walkerDog',
      hoverInfo: {
        kind: 'object',
        title: 'Nachbarshund Bello',
        icon: '🐕',
        desc: 'Geht Gassi & bellt fröhlich am Haus – klick zum Winken!'
      }
    });
    group.add(dogGroup);

    // 3. Sichtbare 3D-Leine (dynamisch per position + lookAt + scale.z verbunden!)
    const leashGeo = new THREE.CylinderGeometry(0.011, 0.011, 1.0, 6);
    leashGeo.rotateX(Math.PI / 2);
    leashGeo.translate(0, 0, 0.5);
    const leashMesh = new THREE.Mesh(leashGeo, collarMat);
    leashMesh.name = 'DogWalkerLeash';
    leashMesh.castShadow = false;
    leashMesh.receiveShadow = false;
    group.add(leashMesh);

    return {
      group,
      walkerRig,
      dogGroup,
      dogBodyPivot,
      dogHeadPivot,
      dogTailPivot,
      dogLegs,
      leashMesh,
      dogWalkPhase: 0,
      lastDogX: 0,
      lastDogZ: 0,
      wasVisible: false
    };
  }

  // -------------------------------------------------------------------------
  // 9. 4 Saisonale Stadt-Szenen auf der südlichen Wiese (z ≈ 11.8..13.4, niedrig!)
  // -------------------------------------------------------------------------

  _buildSeasonalTownScenes() {
    const seasonRoot = new THREE.Group();
    seasonRoot.name = 'SeasonalTownScenes';

    // --- A) WINTER: Schneemann + 2 Schneeball-Kinder + 3 fliegende Schneebälle ---
    const winterGroup = new THREE.Group();
    winterGroup.name = 'WinterTownScene';
    const snowMat = this._makeFeltPhysical('#f6faff', '#dce8f5', false);
    const coalMat = new THREE.MeshStandardMaterial({ color: '#221e1b', roughness: 0.6 });
    const carrotMat = new THREE.MeshStandardMaterial({ color: '#ef7b2d', roughness: 0.65 });
    const scarfMat = this._makeFeltPhysical('#d94842', '#b5342e', false);
    const unitSphereGeo = new THREE.SphereGeometry(1, 12, 10);

    // Kinder-Schneemann bei (-1.2, 0, 12.4)
    const snowman = new THREE.Group();
    snowman.position.set(-1.2, -0.02, 12.4);
    snowman.rotation.y = 0.14;
    const smBase = new THREE.Mesh(unitSphereGeo, snowMat);
    smBase.scale.set(0.31, 0.27, 0.31);
    smBase.position.y = 0.24;
    const smMid = new THREE.Mesh(unitSphereGeo, snowMat);
    smMid.scale.set(0.225, 0.21, 0.225);
    smMid.position.y = 0.6;
    const smHead = new THREE.Mesh(unitSphereGeo, snowMat);
    smHead.scale.set(0.155, 0.155, 0.155);
    smHead.position.y = 0.89;

    const smScarf = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.036, 6, 14), scarfMat);
    smScarf.rotation.x = Math.PI / 2;
    smScarf.position.y = 0.76;
    const smScarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.03), scarfMat);
    smScarfTail.position.set(0.1, 0.66, 0.13);
    smScarfTail.rotation.z = 0.25;

    const smNose = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 6), carrotMat);
    smNose.rotation.x = Math.PI / 2;
    smNose.position.set(0, 0.89, 0.185);

    const btnGeo = new THREE.SphereGeometry(0.02, 6, 6);
    for (const [bx, by, bz] of [
      [-0.052, 0.925, 0.138],
      [0.052, 0.925, 0.138],
      [0, 0.65, 0.215],
      [0, 0.54, 0.22]
    ]) {
      const btn = new THREE.Mesh(btnGeo, coalMat);
      btn.position.set(bx, by, bz);
      snowman.add(btn);
    }

    const twigGeo = new THREE.CylinderGeometry(0.013, 0.018, 0.34, 5);
    for (const side of [-1, 1]) {
      const twig = new THREE.Mesh(twigGeo, this.sharedMaterials.woodDark);
      twig.position.set(side * 0.28, 0.68, 0.02);
      twig.rotation.z = -side * 0.85;
      snowman.add(twig);
    }
    snowman.add(smBase, smMid, smHead, smScarf, smScarfTail, smNose);
    winterGroup.add(snowman);

    // 2 fröhliche Schneeball-Spiel-Kinder links (-4.2) & rechts (+2.4)
    const kidConeGeo = new THREE.ConeGeometry(0.19, 0.56, 12);
    const kidHeadGeo = new THREE.SphereGeometry(0.15, 10, 8);
    const kidArmGeo = new THREE.CapsuleGeometry(0.042, 0.15, 4, 6);
    const kidBeanieGeo = new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const kidPomGeo = new THREE.SphereGeometry(0.052, 6, 6);
    const kidSkinMat = new THREE.MeshStandardMaterial({ color: '#f5cfb2', roughness: 0.75 });
    const winterKidSpecs = [
      { x: -4.2, z: 12.6, rotY: Math.PI * 0.42, coat: '#4f86b8', beanie: '#e05348', phase: 0.2 },
      { x: 2.4, z: 12.5, rotY: -Math.PI * 0.42, coat: '#d9764a', beanie: '#5ba888', phase: 2.6 }
    ];
    for (const spec of winterKidSpecs) {
      const kGroup = new THREE.Group();
      kGroup.position.set(spec.x, -0.02, spec.z);
      kGroup.rotation.y = spec.rotY;

      const kPivot = new THREE.Group();
      kGroup.add(kPivot);

      const coatMat = this._makeFeltPhysical(spec.coat, spec.coat, false);
      const hatMat = this._makeFeltPhysical(spec.beanie, spec.beanie, false);

      const kBody = new THREE.Mesh(kidConeGeo, coatMat);
      kBody.position.y = 0.29;
      const kHead = new THREE.Mesh(kidHeadGeo, kidSkinMat);
      kHead.position.y = 0.68;
      const kBeanie = new THREE.Mesh(kidBeanieGeo, hatMat);
      kBeanie.position.y = 0.71;
      const kPom = new THREE.Mesh(kidPomGeo, snowMat);
      kPom.position.y = 0.89;

      const armThrow = new THREE.Group();
      armThrow.position.set(0.16, 0.5, 0.02);
      const armMeshR = new THREE.Mesh(kidArmGeo, coatMat);
      armMeshR.position.set(0.03, -0.09, 0.03);
      armThrow.add(armMeshR);

      const armOther = new THREE.Mesh(kidArmGeo, coatMat);
      armOther.position.set(-0.17, 0.43, 0.02);
      armOther.rotation.z = 0.35;

      kPivot.add(kBody, kHead, kBeanie, kPom, armThrow, armOther);
      winterGroup.add(kGroup);
      this.winterTownKids.push({ group: kGroup, pivot: kPivot, armThrow, phase: spec.phase });
    }

    // Pool aus 3 fliegenden 3D-Schneebällen
    const snowballGeo = new THREE.SphereGeometry(0.08, 8, 6);
    for (let i = 0; i < 3; i++) {
      const ball = new THREE.Mesh(snowballGeo, snowMat);
      ball.visible = false;
      winterGroup.add(ball);
      this.seasonTownSnowballs.push(ball);
    }

    setShadows(winterGroup, false, false);
    winterGroup.visible = false;
    this.winterTownGroup = winterGroup;
    seasonRoot.add(winterGroup);

    // --- B) FRÜHLING: Picknick-Decke mit Blumen-Körbchen & 3 wippende Blüten-Kranz-Stände ---
    const springGroup = new THREE.Group();
    springGroup.name = 'SpringTownScene';

    const blanketGroup = new THREE.Group();
    blanketGroup.position.set(-0.8, 0.02, 12.5);
    const blanketBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.026, 1.32),
      this._makeFeltPhysical('#fff5e6', '#f2d0d8', true)
    );
    const blanketBorder = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.018, 1.42),
      this._makeFeltPhysical('#f29eb4', '#db829a', false)
    );
    blanketBorder.position.y = -0.006;
    blanketGroup.add(blanketBorder, blanketBase);

    // 2 bunte Blumen-Körbchen auf der Picknick-Decke
    const basketGeo = new THREE.CylinderGeometry(0.16, 0.125, 0.15, 10);
    const handleGeo = new THREE.TorusGeometry(0.15, 0.018, 6, 12, Math.PI);
    const blossomGeo = new THREE.SphereGeometry(0.052, 7, 6);
    const blossomMats = ['#f79ab5', '#f7cb4d', '#b896e8', '#fff8eb', '#ff9275'].map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.68 })
    );

    const basketPositions = [
      [-0.36, 0.09, -0.18],
      [0.34, 0.09, 0.18]
    ];
    basketPositions.forEach(([bx, by, bz], bIdx) => {
      const bk = new THREE.Group();
      bk.position.set(bx, by, bz);
      const body = new THREE.Mesh(basketGeo, this.sharedMaterials.woodLight);
      const handle = new THREE.Mesh(handleGeo, this.sharedMaterials.woodWarm);
      handle.position.y = 0.06;
      bk.add(body, handle);
      for (let f = 0; f < 4; f++) {
        const a = (f / 4) * Math.PI * 2 + bIdx;
        const fl = new THREE.Mesh(blossomGeo, blossomMats[(f + bIdx * 2) % blossomMats.length]);
        fl.position.set(Math.cos(a) * 0.075, 0.095 + (f % 2) * 0.022, Math.sin(a) * 0.075);
        bk.add(fl);
      }
      blanketGroup.add(bk);
    });
    springGroup.add(blanketGroup);

    // 3 sanft wippende Frühlingsblüten-Kranz-Stände
    const stakeGeo = new THREE.CylinderGeometry(0.025, 0.03, 0.44, 6);
    const wreathGeo = new THREE.TorusGeometry(0.16, 0.042, 6, 12);
    const standSpots = [
      [-2.5, 12.6, 0.3],
      [1.1, 12.4, 1.9],
      [2.5, 12.7, 3.6]
    ];
    for (const [sx, sz, ph] of standSpots) {
      const stand = new THREE.Group();
      stand.position.set(sx, -0.02, sz);
      const stake = new THREE.Mesh(stakeGeo, this.sharedMaterials.woodWarm);
      stake.position.y = 0.22;
      const wreath = new THREE.Mesh(wreathGeo, this.sharedMaterials.leafLight);
      wreath.position.y = 0.52;
      stand.add(stake, wreath);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        const bud = new THREE.Mesh(blossomGeo, blossomMats[p % blossomMats.length]);
        bud.scale.setScalar(0.85);
        bud.position.set(Math.cos(a) * 0.16, 0.52 + Math.sin(a) * 0.16, 0.035);
        stand.add(bud);
      }
      springGroup.add(stand);
      this.springFlowerStands.push({ group: stand, phase: ph });
    }

    setShadows(springGroup, false, false);
    springGroup.visible = false;
    this.springTownGroup = springGroup;
    seasonRoot.add(springGroup);

    // --- C) SOMMER: 3 bunte drehende Windrädchen + bunter gestreifter Strandball ---
    const summerGroup = new THREE.Group();
    summerGroup.name = 'SummerTownScene';

    const pinStickGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.68, 6);
    const bladeGeo = new THREE.BoxGeometry(0.085, 0.19, 0.014);
    const hubGeo = new THREE.SphereGeometry(0.032, 6, 6);
    const bladeMats = ['#f7cb4d', '#f2746b', '#63b8eb', '#7bd4ad'].map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 })
    );
    const pinSpecs = [
      { x: -2.2, z: 12.4, speed: 3.2, phase: 0.2 },
      { x: -0.4, z: 12.7, speed: 2.6, phase: 1.4 },
      { x: 0.8, z: 12.3, speed: 3.7, phase: 2.8 }
    ];
    for (const ps of pinSpecs) {
      const pw = new THREE.Group();
      pw.position.set(ps.x, -0.02, ps.z);
      const stick = new THREE.Mesh(pinStickGeo, this.sharedMaterials.woodLight);
      stick.position.y = 0.34;
      pw.add(stick);

      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(0, 0.66, 0.032);
      for (let b = 0; b < 4; b++) {
        const a = (b / 4) * Math.PI * 2;
        const arm = new THREE.Group();
        arm.rotation.z = a;
        const blade = new THREE.Mesh(bladeGeo, bladeMats[b]);
        blade.position.set(0.032, 0.1, 0);
        blade.rotation.y = 0.38;
        arm.add(blade);
        wheelPivot.add(arm);
      }
      const hub = new THREE.Mesh(hubGeo, this.sharedMaterials.paperWhite);
      hub.position.z = 0.016;
      wheelPivot.add(hub);
      pw.add(wheelPivot);

      summerGroup.add(pw);
      this.summerPinwheels.push({ group: pw, wheelPivot, speed: ps.speed, phase: ps.phase });
    }

    // Bunter gestreifter Strandball bei (1.8, 0.28, 12.3)
    const beachTex = this._trackTex(createBeachBallTexture());
    const beachBallMat = new THREE.MeshStandardMaterial({
      map: beachTex,
      roughness: 0.34,
      metalness: 0.04
    });
    const beachBall = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), beachBallMat);
    beachBall.position.set(1.8, 0.28, 12.3);
    summerGroup.add(beachBall);
    this.summerBeachBall = beachBall;

    setShadows(summerGroup, false, false);
    summerGroup.visible = false;
    this.summerTownGroup = summerGroup;
    seasonRoot.add(summerGroup);

    // --- D) HERBST: Raschel-Laubhaufen + 2 warm leuchtende Kinder-Papierlaternen (0 Extra-Lights!) ---
    const autumnGroup = new THREE.Group();
    autumnGroup.name = 'AutumnTownScene';

    const leafColors = ['#d45437', '#eb8b34', '#f2c444', '#b24234'];
    const leafMats = leafColors.map((hex) => this._makeFeltPhysical(hex, hex, false));

    const leafPile = new THREE.Group();
    leafPile.position.set(-0.5, 0.02, 12.4);
    const moundSpots = [
      [0, 0.11, 0, 0.62, 0.22, 0.52, 0],
      [-0.36, 0.08, 0.16, 0.42, 0.15, 0.36, 1],
      [0.38, 0.08, 0.12, 0.44, 0.16, 0.38, 2],
      [-0.22, 0.12, -0.24, 0.38, 0.15, 0.34, 3],
      [0.24, 0.11, -0.22, 0.38, 0.14, 0.35, 0]
    ];
    for (const [lx, ly, lz, sx, sy, sz, mIdx] of moundSpots) {
      const mound = new THREE.Mesh(unitSphereGeo, leafMats[mIdx]);
      mound.scale.set(sx, sy, sz);
      mound.position.set(lx, ly, lz);
      leafPile.add(mound);
    }

    // 5 raschelnde Herbstblätter oben auf dem Haufen
    const rustleLeafGeo = new THREE.SphereGeometry(0.11, 7, 5);
    const rustleSpots = [
      [-0.28, 0.24, 0.18, 0.2, 1],
      [0.05, 0.31, 0.04, 1.3, 2],
      [0.32, 0.22, 0.14, 2.5, 0],
      [-0.14, 0.26, -0.18, 3.7, 3],
      [0.2, 0.25, -0.16, 4.9, 1]
    ];
    for (const [rx, ry, rz, ph, mIdx] of rustleSpots) {
      const leaf = new THREE.Mesh(rustleLeafGeo, leafMats[mIdx]);
      leaf.scale.set(1.15, 0.22, 0.85);
      leaf.position.set(rx, ry, rz);
      leafPile.add(leaf);
      this.autumnRustleLeaves.push({ mesh: leaf, baseY: ry, phase: ph });
    }
    autumnGroup.add(leafPile);

    // 2 warm leuchtende Kinder-Papierlaternen (nur warmes emissive + Glow-Sprite, 0 PointLights!)
    const lanternPoleGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.88, 6);
    const lanternArmGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.26, 5);
    const lanternGlobeGeo = new THREE.SphereGeometry(0.135, 10, 8);
    const lanternCapGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.025, 8);
    const lanternGlowTex = this._trackTex(
      createGlowSpriteTexture('rgba(255, 224, 130, 0.85)', 'rgba(255, 162, 64, 0.28)')
    );

    const lanternSpecs = [
      { x: -2.4, z: 11.85, color: '#ffd466', emissive: '#ff9d2e', phase: 0.4 },
      { x: 1.7, z: 11.85, color: '#ff9b54', emissive: '#ff6f24', phase: 2.1 }
    ];
    for (const ls of lanternSpecs) {
      const lanGroup = new THREE.Group();
      lanGroup.position.set(ls.x, -0.02, ls.z);

      const pole = new THREE.Mesh(lanternPoleGeo, this.sharedMaterials.woodDark);
      pole.position.y = 0.44;
      const arm = new THREE.Mesh(lanternArmGeo, this.sharedMaterials.woodDark);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(0.11, 0.86, 0);
      lanGroup.add(pole, arm);

      const swingPivot = new THREE.Group();
      swingPivot.position.set(0.22, 0.84, 0);

      const globeMat = new THREE.MeshStandardMaterial({
        color: ls.color,
        emissive: ls.emissive,
        emissiveIntensity: 1.65,
        roughness: 0.55
      });
      const globe = new THREE.Mesh(lanternGlobeGeo, globeMat);
      globe.scale.set(0.95, 1.16, 0.95);
      globe.position.y = -0.18;
      const capTop = new THREE.Mesh(lanternCapGeo, this.sharedMaterials.woodDark);
      capTop.position.y = -0.03;
      const capBot = new THREE.Mesh(lanternCapGeo, this.sharedMaterials.woodDark);
      capBot.position.y = -0.33;

      const glowMat = new THREE.SpriteMaterial({
        map: lanternGlowTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glow = new THREE.Sprite(glowMat);
      glow.position.y = -0.18;
      glow.scale.set(0.72, 0.72, 1);

      swingPivot.add(globe, capTop, capBot, glow);
      lanGroup.add(swingPivot);
      lanGroup.visible = false;
      autumnGroup.add(lanGroup);
      this.autumnLanterns.push({ group: lanGroup, swingPivot, globeMat, glowMat, phase: ls.phase });
    }

    setShadows(autumnGroup, false, false);
    autumnGroup.visible = false;
    this.autumnTownGroup = autumnGroup;
    seasonRoot.add(autumnGroup);

    this.seasonalTownScenesGroup = seasonRoot;
    this.root.add(seasonRoot);
  }

  // -------------------------------------------------------------------------
  // 9b. Friedliche 3D-Waldlichtungs-Kulisse für das Wald-Blockhaus „Moosbach-Hütte“
  //     (0 neue Lichter! Standardmäßig unsichtbar -> 0 Draw-Calls im Stadthaus!)
  // -------------------------------------------------------------------------

  _buildForestBackdrop() {
    const group = new THREE.Group();
    group.name = 'ForestClearingBackdrop';
    group.visible = false;
    this.forestBackdropGroup = group;

    const bump = this.feltBump;

    // 1) Moosiger Wald-Trampelpfad vorne über dem Stadt-Pflaster (receiveShadow = true)
    const mossFloorMat = new THREE.MeshStandardMaterial({
      color: '#63944c',
      map: createFeltTexture('#f2f2f2', '#dfe4d8', false),
      bumpMap: bump,
      bumpScale: 0.032,
      emissive: '#14260d',
      emissiveIntensity: 0.05,
      roughness: 0.96
    });
    const dirtPathMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#a68259', '#8e6b45', false),
      bumpMap: bump,
      bumpScale: 0.036,
      roughness: 0.94
    });
    const larchMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#74a350', '#58823c', false),
      bumpMap: bump,
      bumpScale: 0.028,
      roughness: 0.88
    });
    const pineDarkMat = this.valleySeasonMats?.pineDark || new THREE.MeshStandardMaterial({
      color: '#3c6e46',
      bumpMap: bump,
      bumpScale: 0.028,
      roughness: 0.88
    });
    const pineLightMat = this.valleySeasonMats?.pineLight || new THREE.MeshStandardMaterial({
      color: '#528654',
      bumpMap: bump,
      bumpScale: 0.028,
      roughness: 0.88
    });
    const winterSnowMat = new THREE.MeshStandardMaterial({
      color: '#f2f7fc',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.92
    });
    const forestStoneMat = new THREE.MeshStandardMaterial({
      color: '#999287',
      bumpMap: bump,
      bumpScale: 0.028,
      roughness: 0.9
    });
    const toadRedMat = new THREE.MeshStandardMaterial({ color: '#d9453b', roughness: 0.68 });
    const honeyCapMat = new THREE.MeshStandardMaterial({ color: '#c88342', roughness: 0.72 });
    const stemMat = new THREE.MeshStandardMaterial({ color: '#f6ebd4', roughness: 0.84 });

    // Breite moosige Waldlichtungs-Decke sauber knapp über Bürgersteig (y_top=0.05) & Straße (y_top=0.015)
    const clearingSlabLeft = new THREE.Mesh(new THREE.BoxGeometry(36.0, 0.04, 6.2), mossFloorMat);
    clearingSlabLeft.position.set(-12.6, 0.042, 8.45);
    clearingSlabLeft.receiveShadow = true;
    const clearingSlabRight = new THREE.Mesh(new THREE.BoxGeometry(30.0, 0.04, 6.2), mossFloorMat);
    clearingSlabRight.position.set(22.0, 0.042, 8.45);
    clearingSlabRight.receiveShadow = true;
    // Mittelstück hinter/vor dem Briefkasten (x = 5.4..7.0, Briefkasten bei x = 6.15, z = 5.7 bleibt komplett frei!)
    const clearingSlabFrontMid = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 5.2), mossFloorMat);
    clearingSlabFrontMid.position.set(6.2, 0.042, 8.95);
    clearingSlabFrontMid.receiveShadow = true;
    group.add(clearingSlabLeft, clearingSlabRight, clearingSlabFrontMid);

    // Geschwungener erdiger Wald-Trampelpfad vorne (flacher Streifen leicht über der Moosdecke, receiveShadow = true)
    const trailSegments = [
      { x: -24.0, z: 9.2, w: 7.5, d: 2.0, ry: -0.06 },
      { x: -16.8, z: 8.85, w: 7.6, d: 2.05, ry: 0.05 },
      { x: -9.5, z: 8.55, w: 7.8, d: 2.1, ry: 0.02 },
      { x: -2.0, z: 8.6, w: 8.0, d: 2.15, ry: -0.04 },
      { x: 5.5, z: 8.9, w: 8.0, d: 2.1, ry: 0.05 },
      { x: 13.0, z: 8.75, w: 8.0, d: 2.05, ry: -0.05 },
      { x: 20.5, z: 9.0, w: 8.0, d: 2.0, ry: 0.04 },
      { x: 28.0, z: 8.8, w: 8.0, d: 1.95, ry: -0.03 }
    ];
    for (const seg of trailSegments) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(seg.w, 0.024, seg.d), dirtPathMat);
      strip.position.set(seg.x, 0.066, seg.z);
      strip.rotation.y = seg.ry;
      strip.receiveShadow = true;
      group.add(strip);
    }

    // Flache moosige Trittsteine entlang des Wald-Trampelpfads
    const padStoneGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.036, 9);
    for (const [sx, sz, s] of [
      [-12.2, 8.6, 1.05], [-7.4, 8.45, 0.92], [-3.2, 8.7, 1.1], [1.4, 8.6, 0.96],
      [6.15, 7.2, 1.15], [9.8, 8.85, 1.02], [14.6, 8.6, 0.95], [18.9, 8.95, 1.08]
    ]) {
      const st = new THREE.Mesh(padStoneGeo, this.sharedMaterials.stoneWarm);
      st.position.set(sx, 0.072, sz);
      st.scale.set(s * 1.2, 1, s * 0.85);
      st.rotation.y = sx * 0.5;
      st.receiveShadow = true;
      group.add(st);
    }

    // 2) Dichtere runde Holz-Tannen & Lärchen links und rechts neben dem Haus (ersetzen optisch die Stadthäuser!)
    const leftTrees = [
      [-13.0, -0.02, 2.2, 1.22, 'spruceA'],
      [-15.6, -0.02, 4.1, 1.08, 'larch'],
      [-14.2, -0.02, -1.8, 1.48, 'spruceB'],
      [-17.5, -0.02, -0.4, 1.56, 'spruceA'],
      [-19.8, -0.02, 3.2, 1.32, 'spruceB'],
      [-21.4, -0.02, -3.5, 1.65, 'larch'],
      [-18.2, -0.02, -6.4, 1.52, 'spruceA'],
      [-13.4, -0.02, -7.2, 1.38, 'spruceB'],
      [-24.2, -0.02, 0.8, 1.46, 'spruceA'],
      [-25.6, -0.02, -5.2, 1.7, 'spruceB'],
      [-22.8, -0.02, 5.2, 1.15, 'larch']
    ];
    const rightTrees = [
      [20.4, -0.02, 2.6, 1.18, 'spruceA'],
      [22.6, -0.02, 4.4, 1.06, 'larch'],
      [21.4, -0.02, -1.6, 1.44, 'spruceB'],
      [24.8, -0.02, 0.5, 1.54, 'spruceA'],
      [26.2, -0.02, -3.6, 1.62, 'larch'],
      [23.5, -0.02, -7.8, 1.48, 'spruceA'],
      [28.8, -0.02, 2.4, 1.38, 'spruceB'],
      [30.5, -0.02, -2.0, 1.68, 'spruceA'],
      [27.4, -0.02, 5.2, 1.14, 'spruceB'],
      [32.4, -0.02, -6.2, 1.6, 'larch']
    ];
    const backTrees = [
      [-9.5, -0.02, -10.8, 1.42, 'spruceA'],
      [-3.5, -0.02, -11.4, 1.52, 'spruceB'],
      [3.2, -0.02, -11.2, 1.46, 'larch'],
      [11.8, -0.02, -10.6, 1.38, 'spruceA'],
      [17.8, -0.02, -10.4, 1.48, 'spruceB']
    ];

    for (const [tx, ty, tz, sc, kind] of [...leftTrees, ...rightTrees, ...backTrees]) {
      const matA = kind === 'larch' ? larchMat : kind === 'spruceA' ? pineDarkMat : pineLightMat;
      const matB = kind === 'larch' ? pineLightMat : kind === 'spruceA' ? pineLightMat : pineDarkMat;
      group.add(this._buildForestSpruce(tx, ty, tz, sc, matA, matB, winterSnowMat));
    }

    // 3) Kleiner hölzerner Wegweiser („🪵 Moosbach-Hütte“) vorne links am Trampelpfad
    const signGroup = new THREE.Group();
    signGroup.name = 'ForestCabinSignpost';
    signGroup.position.set(-10.85, 0.05, 6.28);
    signGroup.rotation.y = 0.28;

    const signBaseStone = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.14, 10), forestStoneMat);
    signBaseStone.position.y = 0.07;
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 1.52, 9), this.sharedMaterials.woodDark);
    signPost.position.y = 0.78;
    const signCap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.12, 8), this.sharedMaterials.woodWarm);
    signCap.position.y = 1.58;

    const signTex = this._trackTex(createSignTexture('Moosbach-Hütte', 'Wald-Blockhaus', 'wood'));
    const signFrontMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.62 });
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.5, 0.075),
      [
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        this.sharedMaterials.woodDark,
        signFrontMat,
        this.sharedMaterials.woodWarm
      ]
    );
    signBoard.position.set(0.14, 1.24, 0.05);
    signBoard.rotation.z = 0.03;

    // Kleiner spitzer Holz-Pfeil rechts an der Tafel
    const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 4), this.sharedMaterials.woodWarm);
    arrowTip.rotation.z = -Math.PI / 2;
    arrowTip.rotation.y = Math.PI / 4;
    arrowTip.scale.set(1, 1, 0.24);
    arrowTip.position.set(0.95, 1.26, 0.05);

    signGroup.add(signBaseStone, signPost, signCap, signBoard, arrowTip);
    setShadows(signGroup, true, true);
    tagTree(signGroup, {
      hoverInfo: {
        kind: 'object',
        title: 'Wegweiser „Moosbach-Hütte“',
        icon: '🪵',
        desc: 'Willkommen in deinem gemütlichen Wald-Blockhaus!'
      }
    });
    this.hoverStaticTargets.push(signGroup);
    group.add(signGroup);

    // 4) Wald-Steine, Moos-Kissen & kleine Pilzgruppen am Waldrand
    const boulderGeo = new THREE.DodecahedronGeometry(1, 1);
    const boulderSpecs = [
      [-12.4, 0.04, 5.2, 0.52, 0.34, 0.44],
      [-15.2, 0.04, 6.4, 0.66, 0.42, 0.54],
      [-18.4, 0.04, 5.8, 0.48, 0.32, 0.42],
      [19.6, 0.04, 5.4, 0.56, 0.36, 0.48],
      [22.4, 0.04, 6.5, 0.64, 0.4, 0.52],
      [17.8, 0.04, 10.6, 0.44, 0.26, 0.38],
      [-9.8, 0.04, 10.5, 0.48, 0.28, 0.4]
    ];
    for (const [bx, by, bz, sx, sy, sz] of boulderSpecs) {
      const rock = new THREE.Mesh(boulderGeo, forestStoneMat);
      rock.position.set(bx, by + sy * 0.45, bz);
      rock.scale.set(sx, sy, sz);
      rock.rotation.set(0.2, bx * 0.6, 0.1);
      rock.castShadow = true;
      rock.receiveShadow = true;
      group.add(rock);

      const mossCap = new THREE.Mesh(new THREE.SphereGeometry(0.72, 8, 6), mossFloorMat);
      mossCap.position.set(bx, by + sy * 0.82, bz);
      mossCap.scale.set(sx * 0.72, sy * 0.28, sz * 0.68);
      mossCap.receiveShadow = true;
      group.add(mossCap);
    }

    const mushroomClusters = [
      [-11.6, 0.05, 5.85, true],
      [-14.3, 0.05, 6.85, false],
      [19.2, 0.05, 6.05, true],
      [21.6, 0.05, 7.1, false],
      [-6.2, 0.05, 10.4, true]
    ];
    for (const [mx, my, mz, isRed] of mushroomClusters) {
      const cl = new THREE.Group();
      cl.position.set(mx, my, mz);
      const offsets = [
        [0, 0, 1.0, 0.08],
        [0.18, 0.1, 0.74, -0.14],
        [-0.14, 0.12, 0.62, 0.12]
      ];
      for (const [ox, oz, s, tilt] of offsets) {
        const m = new THREE.Group();
        m.position.set(ox, 0, oz);
        m.scale.setScalar(s);
        m.rotation.z = tilt;
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.05, 0.16, 8), stemMat);
        st.position.y = 0.08;
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
          isRed ? toadRedMat : honeyCapMat
        );
        cap.scale.set(1.06, 0.72, 1.06);
        cap.position.y = 0.15;
        m.add(st, cap);
        cl.add(m);
      }
      setShadows(cl, true, true);
      group.add(cl);
    }

    // 5) 2 friedliche hölzerne Wald-Reh-Figuren in der hinteren linken & rechten Ferne
    const leftDoe = this._buildForestDeer(-15.8, -0.02, -5.6, 0.58, 1.08, false);
    tagTree(leftDoe, {
      hoverInfo: {
        kind: 'object',
        title: 'Friedliches Wald-Reh',
        icon: '🦌',
        desc: 'Grast ruhig auf der hinteren Waldlichtung neben der Moosbach-Hütte.'
      }
    });
    this.hoverStaticTargets.push(leftDoe);

    const rightStag = this._buildForestDeer(22.4, -0.02, -5.9, -0.66, 1.18, true);
    tagTree(rightStag, {
      hoverInfo: {
        kind: 'object',
        title: 'Stolzer Wald-Hirsch',
        icon: '🦌',
        desc: 'Wacht sanft vom Waldrand über deine Tiere.'
      }
    });
    this.hoverStaticTargets.push(rightStag);

    group.add(leftDoe, rightStag);

    this.root.add(group);
  }

  _buildForestSpruce(x, y, z, scale, matA, matB, winterSnowMat) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.24, 1.45, 9),
      this.sharedMaterials.woodDark
    );
    trunk.position.y = 0.7;
    tree.add(trunk);

    const tiers = [
      { y: 1.65, rBot: 1.24, rTop: 0.28, h: 1.18, mat: matA },
      { y: 2.48, rBot: 0.98, rTop: 0.22, h: 1.08, mat: matB },
      { y: 3.22, rBot: 0.72, rTop: 0.14, h: 0.94, mat: matA },
      { y: 3.84, rBot: 0.42, rTop: 0.03, h: 0.78, mat: matB }
    ];
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(t.rTop, t.rBot, t.h, 11), t.mat);
      cone.position.y = t.y;
      tree.add(cone);

      const snow = new THREE.Mesh(
        new THREE.CylinderGeometry(t.rTop * 0.95, t.rBot * 0.86, t.h * 0.62, 11),
        winterSnowMat
      );
      snow.position.y = t.y + t.h * 0.22;
      snow.visible = false;
      tree.add(snow);
      this.winterSnowMeshes.push(snow);
    }

    setShadows(tree, true, true);
    return tree;
  }

  _buildForestDeer(x, y, z, rotY = 0, scale = 1.0, isBuck = false) {
    const deer = new THREE.Group();
    deer.name = isBuck ? 'ForestWoodStag' : 'ForestWoodDoe';
    deer.position.set(x, y, z);
    deer.rotation.y = rotY;
    deer.scale.setScalar(scale);

    const bump = this.feltBump;
    const coatMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture(isBuck ? '#a66d3f' : '#c08754', isBuck ? '#8a5831' : '#a66e3f', false),
      bumpMap: bump,
      bumpScale: 0.026,
      roughness: 0.88
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: '#f5e8d0',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.9
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#2b221c', roughness: 0.28 });
    const antlerMat = new THREE.MeshStandardMaterial({ color: '#e6d3b3', roughness: 0.76 });

    // Körper & cremiger Bauch
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.56, 8, 12), coatMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.84, 0);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), creamMat);
    belly.scale.set(0.88, 0.68, 1.5);
    belly.position.set(0, 0.76, 0);
    deer.add(body, belly);

    // 4 schlanke gedrechselte Holz-Beinchen mit kleinen Hufen
    const legGeo = new THREE.CylinderGeometry(0.042, 0.032, 0.72, 8);
    const hoofGeo = new THREE.CylinderGeometry(0.034, 0.038, 0.07, 8);
    for (const lx of [-0.12, 0.12]) {
      for (const lz of [-0.26, 0.28]) {
        const leg = new THREE.Mesh(legGeo, coatMat);
        leg.position.set(lx, 0.39, lz);
        const hoof = new THREE.Mesh(hoofGeo, darkMat);
        hoof.position.set(lx, 0.035, lz);
        deer.add(leg, hoof);
      }
    }

    // Zarte weiße Reh-Tupfen auf dem Rücken (bei der Hirschkuh)
    if (!isBuck) {
      const spotGeo = new THREE.SphereGeometry(0.03, 6, 5);
      for (const [sx, sy, sz] of [
        [-0.14, 1.0, -0.14], [0.14, 1.0, -0.1], [-0.16, 0.96, 0.04],
        [0.15, 0.97, 0.08], [-0.11, 1.02, -0.26], [0.12, 1.01, -0.24]
      ]) {
        const sp = new THREE.Mesh(spotGeo, creamMat);
        sp.scale.set(1, 0.45, 1.15);
        sp.position.set(sx, sy, sz);
        deer.add(sp);
      }
    }

    // Anmutiger Hals & sanft gerundeter Kopf
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.135, 0.48, 10), coatMat);
    neck.position.set(0, 1.16, 0.36);
    neck.rotation.x = 0.26;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), coatMat);
    head.scale.set(0.86, 0.88, 1.24);
    head.position.set(0, 1.4, 0.5);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), creamMat);
    muzzle.scale.set(0.92, 0.78, 1.1);
    muzzle.position.set(0, 1.35, 0.64);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), darkMat);
    nose.position.set(0, 1.36, 0.71);
    deer.add(neck, head, muzzle, nose);

    // Große blattförmige Öhrchen & glänzende Knopfaugen
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), coatMat);
      ear.scale.set(0.52, 1.35, 0.36);
      ear.position.set(side * 0.125, 1.52, 0.44);
      ear.rotation.set(-0.2, 0, side * -0.58);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), darkMat);
      eye.position.set(side * 0.1, 1.42, 0.56);
      deer.add(ear, eye);

      // Verzweigtes Holz-Geweih beim Hirsch
      if (isBuck) {
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.38, 6), antlerMat);
        beam.position.set(side * 0.11, 1.66, 0.47);
        beam.rotation.set(-0.22, 0, side * -0.34);
        const tineA = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.18, 6), antlerMat);
        tineA.position.set(side * 0.17, 1.72, 0.52);
        tineA.rotation.set(0.35, 0, side * -0.65);
        const tineB = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, 0.16, 6), antlerMat);
        tineB.position.set(side * 0.19, 1.82, 0.44);
        tineB.rotation.set(-0.35, 0, side * -0.18);
        deer.add(beam, tineA, tineB);
      }
    }

    // Kleines weißes Schwänzchen
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), creamMat);
    tail.scale.set(0.85, 1.15, 0.65);
    tail.position.set(0, 0.94, -0.45);
    tail.rotation.x = -0.35;
    deer.add(tail);

    setShadows(deer, true, true);
    return deer;
  }

  /**
   * Baut die umschaltbare 3D-Meeres- & Leuchtturm-Kulisse für die Küsten-Villa („Leuchtturm-Blick“).
   * Standardmäßig unsichtbar (0 extra Draw-Calls im Stadthaus) und mit exakt 0 neuen Lichtern!
   */
  _buildCoastalBackdrop() {
    const group = new THREE.Group();
    group.name = 'CoastalVillaBackdrop';
    group.visible = false;
    this.coastalBackdropGroup = group;

    const bump = this.feltBump;
    const oceanTex = this._trackTex(createCoastalOceanTexture());
    this.coastalWaterTex = oceanTex;
    const boardwalkTex = this._trackTex(createBoardwalkTexture());

    const oceanMat = new THREE.MeshStandardMaterial({
      map: oceanTex,
      color: '#ffffff',
      emissive: '#165f75',
      emissiveIntensity: 0.24,
      roughness: 0.22,
      metalness: 0.1
    });
    const sandMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f2e0be', '#e2caa0', false),
      bumpMap: bump,
      bumpScale: 0.032,
      roughness: 0.94
    });
    const sandLightMat = new THREE.MeshStandardMaterial({
      color: '#f7ead0',
      bumpMap: bump,
      bumpScale: 0.024,
      roughness: 0.94
    });
    const boardwalkMat = new THREE.MeshStandardMaterial({
      map: boardwalkTex,
      bumpMap: bump,
      bumpScale: 0.018,
      roughness: 0.78
    });
    const whiteWoodMat = new THREE.MeshStandardMaterial({
      color: '#faf6ee',
      bumpMap: bump,
      bumpScale: 0.014,
      roughness: 0.74
    });
    const navyMat = new THREE.MeshStandardMaterial({
      color: '#325a85',
      bumpMap: bump,
      bumpScale: 0.018,
      roughness: 0.72
    });
    const redMat = new THREE.MeshStandardMaterial({
      color: '#d94d42',
      bumpMap: bump,
      bumpScale: 0.018,
      roughness: 0.68
    });
    const coralMat = new THREE.MeshStandardMaterial({
      color: '#ec7c76',
      bumpMap: bump,
      bumpScale: 0.024,
      roughness: 0.8
    });
    const skyStripeMat = new THREE.MeshStandardMaterial({
      map: this._trackTex(createAwningStripeTexture('#4c85b8', '#fbf6ec')),
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.88
    });
    const coralStripeMat = new THREE.MeshStandardMaterial({
      map: this._trackTex(createAwningStripeTexture('#e3786f', '#fbf6ec')),
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.88
    });
    const ropeMat = new THREE.MeshStandardMaterial({
      color: '#d3b88d',
      bumpMap: bump,
      bumpScale: 0.036,
      roughness: 0.94
    });
    const cliffRockMat = new THREE.MeshStandardMaterial({
      color: '#96928c',
      bumpMap: bump,
      bumpScale: 0.036,
      roughness: 0.92
    });
    const cliffRockLightMat = new THREE.MeshStandardMaterial({
      color: '#b3ada3',
      bumpMap: bump,
      bumpScale: 0.032,
      roughness: 0.9
    });
    const foamMat = new THREE.MeshBasicMaterial({
      color: '#f2fcff',
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    const duneGrassMat = new THREE.MeshStandardMaterial({ color: '#8eb36e', roughness: 0.88 });
    const duneWheatMat = new THREE.MeshStandardMaterial({ color: '#d9c486', roughness: 0.88 });

    // 1) Heller Sandstrand links, rechts & vorne (sauber über Bürgersteig/Wiese, Briefkasten bei x=6.15, z=5.7 bleibt frei!)
    const addSandSlab = (xMin, xMax, zMin, zMax, yTop = 0.056) => {
      const w = xMax - xMin;
      const d = zMax - zMin;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), sandMat);
      slab.position.set((xMin + xMax) * 0.5, yTop - 0.04, (zMin + zMax) * 0.5);
      slab.receiveShadow = true;
      group.add(slab);
    };

    // Vorne West, Ost & schmaler Streifen vor dem Briefkasten (deckt Stadtstraße & Bürgersteig sauber ab)
    addSandSlab(-32.0, 5.4, 5.2, 17.2, 0.062);
    addSandSlab(7.0, 36.0, 5.2, 17.2, 0.062);
    addSandSlab(4.9, 7.5, 6.25, 17.2, 0.062);
    // Seitenstrände links neben dem Haus (x: -18.5..-10.15) & rechts neben dem Garten (x: 18.65..24.4)
    addSandSlab(-18.8, -10.15, -6.4, 5.4, 0.036);
    addSandSlab(18.62, 24.4, -6.4, 5.4, 0.036);

    // Sanfte kleine Sanddünen links & rechts am Strandrand
    const duneGeo = new THREE.SphereGeometry(1, 14, 10);
    for (const [dx, dz, sx, sy, sz] of [
      [-13.5, 4.1, 3.2, 0.34, 2.2],
      [-16.2, 1.4, 2.8, 0.38, 2.6],
      [21.4, 4.2, 3.0, 0.32, 2.1],
      [22.6, 0.4, 2.6, 0.36, 2.8]
    ]) {
      const dune = new THREE.Mesh(duneGeo, sandLightMat);
      dune.position.set(dx, 0.02, dz);
      dune.scale.set(sx, sy, sz);
      dune.receiveShadow = true;
      group.add(dune);
    }

    // 2) Türkises Meer links, rechts & im weiten Hintergrund
    const backOcean = new THREE.Mesh(new THREE.BoxGeometry(92, 0.18, 30), oceanMat);
    backOcean.position.set(3.5, -0.09, -21.2);
    backOcean.receiveShadow = true;
    const leftOcean = new THREE.Mesh(new THREE.BoxGeometry(26, 0.18, 25), oceanMat);
    leftOcean.position.set(-31.4, -0.07, 4.8);
    leftOcean.receiveShadow = true;
    const rightOcean = new THREE.Mesh(new THREE.BoxGeometry(24, 0.18, 25), oceanMat);
    rightOcean.position.set(36.0, -0.07, 4.8);
    rightOcean.receiveShadow = true;
    group.add(backOcean, leftOcean, rightOcean);

    // Weiße Meeres-Schaumstreifen am Übergang von Strand zu Wasser (animiert!)
    const foamConfigs = [
      { x: -18.5, z: 1.5, w: 0.48, d: 13.5, ry: 0.04, phase: 0.0 },
      { x: 24.3, z: 1.0, w: 0.48, d: 13.5, ry: -0.05, phase: 1.7 },
      { x: 3.0, z: -6.45, w: 42.0, d: 0.55, ry: 0.0, phase: 3.1 }
    ];
    for (const fc of foamConfigs) {
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(fc.w, 0.02, fc.d), foamMat.clone());
      fMesh.position.set(fc.x, 0.032, fc.z);
      fMesh.rotation.y = fc.ry;
      group.add(fMesh);
      this.coastalWaveFoams.push({ mesh: fMesh, baseZ: fc.z, baseX: fc.x, phase: fc.phase });
    }

    // 3) Helle Holz-Strandpromenade vorne (ersetzt visuell die Kopfsteinpflaster-Straße bei z = 7.4..11.2)
    //    + weiße Holzpoller mit geschwungenem Hanfseil!
    const promenadeDeck = new THREE.Mesh(new THREE.BoxGeometry(62.0, 0.06, 3.65), boardwalkMat);
    promenadeDeck.position.set(2.5, 0.056, 9.1);
    promenadeDeck.receiveShadow = true;
    group.add(promenadeDeck);

    // Helle Holz-Randbalken vorne & hinten an der Strandpromenade
    for (const edgeZ of [7.28, 10.92]) {
      const curbBeam = new THREE.Mesh(new THREE.BoxGeometry(62.0, 0.085, 0.16), whiteWoodMat);
      curbBeam.position.set(2.5, 0.072, edgeZ);
      curbBeam.receiveShadow = true;
      curbBeam.castShadow = true;
      group.add(curbBeam);
    }

    // Kleiner Holz-Steganschluss vom Briefkasten / Gartentor zur Strandpromenade
    const mailSpur = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.055, 1.35), boardwalkMat);
    mailSpur.position.set(6.15, 0.058, 6.72);
    mailSpur.receiveShadow = true;
    group.add(mailSpur);

    // Weiße Holzpoller mit marineblauem Band, Messingkappe & geschwungenen Hanfseilen entlang der Promenade (h = 0.48m!)
    const bollardGeo = new THREE.CylinderGeometry(0.082, 0.098, 0.44, 10);
    const bollardBandGeo = new THREE.CylinderGeometry(0.086, 0.086, 0.08, 10);
    const bollardCapGeo = new THREE.SphereGeometry(0.088, 10, 8);
    const coastalBollardXs = [-22.0, -17.5, -13.0, -8.5, -4.0, 0.5, 5.0, 9.5, 14.0, 18.5, 23.0, 27.5];

    for (let i = 0; i < coastalBollardXs.length; i++) {
      const bx = coastalBollardXs[i];
      const bGroup = new THREE.Group();
      bGroup.position.set(bx, 0.06, 11.12);

      const post = new THREE.Mesh(bollardGeo, whiteWoodMat);
      post.position.y = 0.22;
      const band = new THREE.Mesh(bollardBandGeo, navyMat);
      band.position.y = 0.34;
      const cap = new THREE.Mesh(bollardCapGeo, this.sharedMaterials.brass);
      cap.scale.set(1, 0.65, 1);
      cap.position.y = 0.45;
      bGroup.add(post, band, cap);
      setShadows(bGroup, true, true);
      group.add(bGroup);

      // Durchhängendes Hanfseil zum nächsten Poller
      if (i < coastalBollardXs.length - 1) {
        const nx = coastalBollardXs[i + 1];
        const ropeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(bx, 0.42, 11.12),
          new THREE.Vector3((bx + nx) * 0.5, 0.26, 11.14),
          new THREE.Vector3(nx, 0.42, 11.12)
        ]);
        const ropeMesh = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 12, 0.022, 6, false), ropeMat);
        ropeMesh.castShadow = true;
        group.add(ropeMesh);
      }
    }

    // 4) 🗼 Großer rot-weißer 3D-Leuchtturm auf einer kleinen Felsen-Klippe links hinter dem Haus (0 PointLights!)
    const lighthouseGroup = this._buildCoastalLighthouse(
      -17.2,
      -0.05,
      -9.2,
      { redMat, whiteWoodMat, navyMat, cliffRockMat, cliffRockLightMat, duneGrassMat, foamMat }
    );
    tagTree(lighthouseGroup, {
      hoverInfo: {
        kind: 'object',
        title: 'Leuchtturm „Leuchtturm-Blick“',
        icon: '🗼',
        desc: 'Strahlt warm über die Bucht und weist den kleinen Segelbooten den Weg!'
      }
    });
    this.hoverStaticTargets.push(lighthouseGroup);
    group.add(lighthouseGroup);

    // 5) ⛵ 2 niedliche 3D-Holz-Segelboote auf dem Wasser (sanft schaukelnd!)
    const boatLeft = this._buildCoastalSailboat(
      -22.4,
      0.03,
      -2.6,
      0.58,
      1.08,
      navyMat,
      whiteWoodMat,
      coralMat
    );
    tagTree(boatLeft, {
      hoverInfo: {
        kind: 'object',
        title: 'Segelboot „Möwe“',
        icon: '⛵',
        desc: 'Schaukelt gemütlich in der türkisen Bucht neben dem Leuchtturm.'
      }
    });
    this.hoverStaticTargets.push(boatLeft);
    group.add(boatLeft);
    this.coastalBoats.push({ group: boatLeft, baseY: 0.03, baseRotY: 0.58, phase: 0.0 });

    const boatRight = this._buildCoastalSailboat(
      27.8,
      0.03,
      -4.6,
      -0.68,
      1.0,
      new THREE.MeshStandardMaterial({ color: '#3b8c94', roughness: 0.72 }),
      whiteWoodMat,
      new THREE.MeshStandardMaterial({ color: '#8ac6e6', roughness: 0.84 })
    );
    tagTree(boatRight, {
      hoverInfo: {
        kind: 'object',
        title: 'Segelboot „Seestern“',
        icon: '⛵',
        desc: 'Segelt friedlich durch die sonnige Meeresbucht.'
      }
    });
    this.hoverStaticTargets.push(boatRight);
    group.add(boatRight);
    this.coastalBoats.push({ group: boatRight, baseY: 0.03, baseRotY: -0.68, phase: 2.4 });

    // 6) Weißer Küsten-Wegweiser „🌊 Küsten-Villa“ vorne links an der Strandpromenade
    const signGroup = new THREE.Group();
    signGroup.name = 'CoastalVillaSignpost';
    signGroup.position.set(-10.85, 0.05, 6.28);
    signGroup.rotation.y = 0.28;

    const signBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.12, 10), sandLightMat);
    signBase.position.y = 0.06;
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 1.54, 10), whiteWoodMat);
    signPost.position.y = 0.78;
    const signRope = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 7, 14), ropeMat);
    signRope.rotation.x = Math.PI / 2;
    signRope.position.y = 0.2;
    const signCap = new THREE.Mesh(new THREE.SphereGeometry(0.092, 10, 8), navyMat);
    signCap.position.y = 1.58;

    const coastalSignTex = this._trackTex(createCoastalSignTexture('🌊 Küsten-Villa', 'Leuchtturm-Blick'));
    const signFrontMat = new THREE.MeshStandardMaterial({ map: coastalSignTex, roughness: 0.58 });
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.52, 0.075),
      [whiteWoodMat, whiteWoodMat, whiteWoodMat, whiteWoodMat, signFrontMat, whiteWoodMat]
    );
    signBoard.position.set(0.14, 1.24, 0.05);
    signBoard.rotation.z = 0.02;

    const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.28, 4), navyMat);
    arrowTip.rotation.z = -Math.PI / 2;
    arrowTip.rotation.y = Math.PI / 4;
    arrowTip.scale.set(1, 1, 0.24);
    arrowTip.position.set(0.98, 1.26, 0.05);

    signGroup.add(signBase, signPost, signRope, signCap, signBoard, arrowTip);
    setShadows(signGroup, true, true);
    tagTree(signGroup, {
      hoverInfo: {
        kind: 'object',
        title: 'Wegweiser „🌊 Küsten-Villa“',
        icon: '🌊',
        desc: 'Willkommen in deiner sonnigen Küsten-Villa „Leuchtturm-Blick“!'
      }
    });
    this.hoverStaticTargets.push(signGroup);
    group.add(signGroup);

    // 7) 2 gemütliche gestreifte Strandkörbe + Dünengras-Büschel am Sandstrand!
    const chairLeft = this._buildBeachChair(-13.8, 0.04, 2.35, 0.65, skyStripeMat, whiteWoodMat, navyMat);
    tagTree(chairLeft, {
      hoverInfo: {
        kind: 'object',
        title: 'Blauer Strandkorb',
        icon: '🏖️',
        desc: 'Gemütlicher Strandkorb im warmen Dünensand zum Sonnenbaden!'
      }
    });
    this.hoverStaticTargets.push(chairLeft);

    const chairRight = this._buildBeachChair(21.1, 0.04, 2.55, -0.58, coralStripeMat, whiteWoodMat, coralMat);
    tagTree(chairRight, {
      hoverInfo: {
        kind: 'object',
        title: 'Korallen-Strandkorb',
        icon: '🏖️',
        desc: 'Geschützter Logenplatz mit Blick auf das glitzernde Meer!'
      }
    });
    this.hoverStaticTargets.push(chairRight);
    group.add(chairLeft, chairRight);

    // Dünengras-Büschel & abgerundete Strandsteine links, rechts & entlang der Düne
    const bladeGeo = new THREE.ConeGeometry(0.042, 0.85, 5);
    const grassSpots = [
      [-12.2, 4.4], [-15.4, 4.2], [-16.8, 0.6], [-14.8, -2.5], [-12.5, -4.6],
      [19.8, 4.5], [22.4, 4.1], [23.2, 0.8], [21.6, -2.4], [20.2, -4.8],
      [-12.0, 12.6], [-2.5, 12.8], [10.5, 12.6], [19.8, 12.5]
    ];
    for (let i = 0; i < grassSpots.length; i++) {
      const [gx, gz] = grassSpots[i];
      const tuft = new THREE.Group();
      tuft.position.set(gx, 0.04, gz);
      for (let b = 0; b < 7; b++) {
        const a = (b / 7) * Math.PI * 2;
        const sc = 0.7 + ((i + b) % 3) * 0.22;
        const blade = new THREE.Mesh(bladeGeo, b % 3 === 0 ? duneWheatMat : duneGrassMat);
        blade.scale.set(1, sc, 0.55);
        blade.position.set(Math.cos(a) * 0.1, 0.36 * sc, Math.sin(a) * 0.1);
        blade.rotation.z = -Math.cos(a) * 0.3;
        blade.rotation.x = Math.sin(a) * 0.3;
        tuft.add(blade);
      }
      setShadows(tuft, true, true);
      group.add(tuft);
    }

    this.root.add(group);
  }

  /**
   * Baut den großen rot-weißen 3D-Leuchtturm auf einer kleinen Felsen-Klippe (0 PointLights!).
   */
  _buildCoastalLighthouse(x, y, z, mats) {
    const lh = new THREE.Group();
    lh.name = 'CoastalBackdropLighthouse';
    lh.position.set(x, y, z);

    // 1. Felsen-Klippe mit kleiner Schaum-Brandung
    const rockGeo = new THREE.DodecahedronGeometry(1, 1);
    const cliffRocks = [
      [0, 0.65, 0, 3.1, 1.35, 2.7, mats.cliffRockMat],
      [-1.7, 0.35, 1.1, 1.7, 0.95, 1.5, mats.cliffRockLightMat],
      [1.9, 0.32, 0.9, 1.85, 0.88, 1.65, mats.cliffRockMat],
      [0.4, 0.25, -1.7, 2.1, 0.85, 1.5, mats.cliffRockLightMat],
      [-0.6, 1.25, -0.2, 1.85, 0.72, 1.65, mats.cliffRockLightMat]
    ];
    for (const [rx, ry, rz, sx, sy, sz, mat] of cliffRocks) {
      const rock = new THREE.Mesh(rockGeo, mat);
      rock.position.set(rx, ry, rz);
      rock.scale.set(sx, sy, sz);
      rock.rotation.set(0.15, rx * 0.7, 0.1);
      lh.add(rock);
    }

    const foamRing = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.14, 6, 26), mats.foamMat);
    foamRing.rotation.x = Math.PI / 2;
    foamRing.position.y = 0.08;
    lh.add(foamRing);

    // 2. Rot-weiß gestreifter konischer Leuchtturm-Schaft (y = 1.45..7.95)
    const bandSpecs = [
      { y: 2.05, h: 1.2, rBot: 1.32, rTop: 1.2, mat: mats.whiteWoodMat },
      { y: 3.25, h: 1.2, rBot: 1.2, rTop: 1.09, mat: mats.redMat },
      { y: 4.45, h: 1.2, rBot: 1.09, rTop: 0.98, mat: mats.whiteWoodMat },
      { y: 5.65, h: 1.2, rBot: 0.98, rTop: 0.88, mat: mats.redMat },
      { y: 6.85, h: 1.2, rBot: 0.88, rTop: 0.79, mat: mats.whiteWoodMat },
      { y: 7.7, h: 0.5, rBot: 0.79, rTop: 0.75, mat: mats.redMat }
    ];
    for (const b of bandSpecs) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(b.rTop, b.rBot, b.h, 18), b.mat);
      seg.position.y = b.y;
      lh.add(seg);
    }

    // Kleine warme Leuchtturm-Bullaugen am Turmschaft
    const winMat = new THREE.MeshStandardMaterial({
      color: '#ffebb0',
      emissive: '#ffaa38',
      emissiveIntensity: 0.85,
      roughness: 0.25
    });
    for (const [wy, wz] of [
      [3.25, 1.14],
      [5.05, 0.98],
      [6.85, 0.84]
    ]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 7, 16), mats.navyMat);
      rim.position.set(0, wy, wz);
      const pane = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), winMat);
      pane.position.set(0, wy, wz + 0.01);
      lh.add(rim, pane);
    }

    // 3. Gemütliches Leuchtturmwärter-Häuschen am Fuße des Turms
    const keeperHouse = new THREE.Group();
    keeperHouse.position.set(1.55, 1.62, 0.62);
    keeperHouse.rotation.y = -0.3;
    const khWall = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.12, 1.18), mats.whiteWoodMat);
    const khRoof = new THREE.Mesh(new THREE.ConeGeometry(1.16, 0.78, 4), mats.redMat);
    khRoof.rotation.y = Math.PI / 4;
    khRoof.position.y = 0.92;
    const khDoor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.66, 0.06), mats.navyMat);
    khDoor.position.set(-0.26, -0.22, 0.59);
    const khWin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.06), winMat);
    khWin.position.set(0.32, 0.08, 0.59);
    keeperHouse.add(khWall, khRoof, khDoor, khWin);
    lh.add(keeperHouse);

    // 4. Aussichtsgalerie mit Geländer (y = 7.98)
    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 0.92, 0.22, 20), mats.navyMat);
    gallery.position.y = 8.02;
    const railTop = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.045, 7, 24), mats.whiteWoodMat);
    railTop.rotation.x = Math.PI / 2;
    railTop.position.y = 8.48;
    lh.add(gallery, railTop);

    const postGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.38, 6);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const p = new THREE.Mesh(postGeo, mats.whiteWoodMat);
      p.position.set(Math.cos(a) * 1.06, 8.3, Math.sin(a) * 1.06);
      lh.add(p);
    }

    // 5. Warm-emissive Leuchtkuppel & Laternenraum (0 PointLights!)
    const beaconGlassMat = new THREE.MeshStandardMaterial({
      color: '#fff2b8',
      emissive: new THREE.Color('#ffb838'),
      emissiveIntensity: 1.5,
      roughness: 0.16,
      transparent: true,
      opacity: 0.92
    });
    this.coastalBeaconGlassMat = beaconGlassMat;

    const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.08, 16), beaconGlassMat);
    lanternGlass.position.y = 8.64;
    const beaconCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 10),
      new THREE.MeshBasicMaterial({ color: '#fffbe6' })
    );
    beaconCore.position.y = 8.66;
    lh.add(lanternGlass, beaconCore);

    // 6 dunkle Laternenstreben
    const strutGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.12, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const st = new THREE.Mesh(strutGeo, mats.navyMat);
      st.position.set(Math.cos(a) * 0.7, 8.64, Math.sin(a) * 0.7);
      lh.add(st);
    }

    // Rote Kuppel & goldene Wetterspitze
    const cupola = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      mats.redMat
    );
    cupola.position.y = 9.18;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.55, 8), this.sharedMaterials.brass);
    spire.position.y = 10.12;
    const spireBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), this.sharedMaterials.brass);
    spireBall.position.y = 10.42;
    lh.add(cupola, spire, spireBall);

    // Großer warmer additiver Leucht-Halo-Sprite (0 PointLights!)
    const beaconHaloTex = this._trackTex(
      createGlowSpriteTexture('rgba(255, 245, 185, 0.92)', 'rgba(255, 184, 72, 0.34)')
    );
    const beaconHaloMat = new THREE.SpriteMaterial({
      map: beaconHaloTex,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.coastalBeaconHaloMat = beaconHaloMat;
    const beaconHalo = new THREE.Sprite(beaconHaloMat);
    beaconHalo.position.y = 8.68;
    beaconHalo.scale.set(5.2, 5.2, 1);
    lh.add(beaconHalo);

    setShadows(lh, true, true);
    lanternGlass.castShadow = false;
    foamRing.castShadow = false;
    return lh;
  }

  /**
   * Baut ein niedliches 3D-Holz-Segelboot für die Meeresbucht.
   */
  _buildCoastalSailboat(x, y, z, rotY, scale, hullMat, mainSailMat, jibSailMat) {
    const boat = new THREE.Group();
    boat.name = 'CoastalWoodSailboat';
    boat.position.set(x, y, z);
    boat.rotation.y = rotY;
    boat.scale.setScalar(scale);

    // Abgerundeter Holz-Bootsrumpf mit spitzem Bug
    const hullMain = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 0.72), hullMat);
    hullMain.position.y = 0.2;
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.72, 4), hullMat);
    bow.rotation.z = -Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.scale.set(1, 1, 0.85);
    bow.position.set(1.12, 0.22, 0);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.08, 0.75), mainSailMat);
    stripe.position.y = 0.34;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 0.64), this.sharedMaterials.woodLight);
    deck.position.y = 0.42;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.44), mainSailMat);
    cabin.position.set(-0.24, 0.56, 0);
    boat.add(hullMain, bow, stripe, deck, cabin);

    // Holzmast, Baum & geblähte Filz-Segel
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 2.28, 8), this.sharedMaterials.woodWarm);
    mast.position.set(0.14, 1.54, 0);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.08, 7), this.sharedMaterials.woodWarm);
    boom.rotation.z = Math.PI / 2;
    boom.position.set(-0.38, 0.84, 0);

    const mainShape = new THREE.Shape();
    mainShape.moveTo(0, 0);
    mainShape.lineTo(-1.02, 0.04);
    mainShape.quadraticCurveTo(-0.56, 0.92, 0, 1.72);
    mainShape.closePath();
    const mainSail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(mainShape, { depth: 0.045, bevelEnabled: false }),
      mainSailMat
    );
    mainSail.position.set(0.12, 0.86, -0.022);

    const jibShape = new THREE.Shape();
    jibShape.moveTo(0.05, 0);
    jibShape.lineTo(1.06, 0.04);
    jibShape.quadraticCurveTo(0.58, 0.78, 0.05, 1.52);
    jibShape.closePath();
    const jibSail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(jibShape, { depth: 0.035, bevelEnabled: false }),
      jibSailMat
    );
    jibSail.position.set(0.16, 0.82, -0.018);

    // Kleiner Wimpel an der Mastspitze
    const topFlag = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 3), this.sharedMaterials.waxRed);
    topFlag.rotation.z = Math.PI / 2;
    topFlag.scale.set(1, 1, 0.25);
    topFlag.position.set(-0.02, 2.66, 0);

    boat.add(mast, boom, mainSail, jibSail, topFlag);
    setShadows(boat, true, true);
    return boat;
  }

  /**
   * Baut einen gemütlichen gestreiften Küsten-Strandkorb.
   */
  _buildBeachChair(x, y, z, rotY, stripeMat, whiteWoodMat, accentMat) {
    const chair = new THREE.Group();
    chair.name = 'CoastalStrandkorb';
    chair.position.set(x, y, z);
    chair.rotation.y = rotY;

    const wickerMat = new THREE.MeshStandardMaterial({
      color: '#e5d4b6',
      bumpMap: this.feltBump,
      bumpScale: 0.036,
      roughness: 0.9
    });

    // Korbsitz-Basis + Kissen + ausziehbare Fußstütze
    const baseBox = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 0.86), wickerMat);
    baseBox.position.set(0, 0.22, 0);
    const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.16, 0.76), stripeMat);
    seatCushion.position.set(0, 0.48, 0.04);
    const footrest = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 0.42), whiteWoodMat);
    footrest.position.set(0, 0.2, 0.58);
    footrest.rotation.x = 0.12;
    chair.add(baseBox, seatCushion, footrest);

    // Seitenwände & schützende gestreifte Strandkorb-Haube
    for (const side of [-1, 1]) {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.12, 0.82), wickerMat);
      sidePanel.position.set(side * 0.56, 0.84, -0.02);
      const armTrim = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.86), whiteWoodMat);
      armTrim.position.set(side * 0.56, 0.74, 0.0);
      chair.add(sidePanel, armTrim);
    }
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.18, 0.12), wickerMat);
    backWall.position.set(0, 0.88, -0.4);
    const innerBack = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.94, 0.08), stripeMat);
    innerBack.position.set(0, 0.92, -0.32);

    // Gewölbtes Strandkorb-Dach + kleine Markise vorne
    const hood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.44, 1.2, 14, 1, false, 0, Math.PI),
      stripeMat
    );
    hood.rotation.z = Math.PI / 2;
    hood.position.set(0, 1.38, -0.02);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.34), accentMat);
    visor.position.set(0, 1.48, 0.42);
    visor.rotation.x = 0.28;

    chair.add(backWall, innerBack, hood, visor);
    setShadows(chair, true, true);
    return chair;
  }

  /**
   * Schaltet die Umgebungskulisse sauber zwischen Stadthaus („Schnurr-Allee“),
   * Wald-Blockhaus („Moosbach-Hütte“) und Küsten-Villa („Leuchtturm-Blick“) um —
   * Briefkasten & Haus bleiben 100 % intakt!
   */
  setHouseTheme(houseId = 'home') {
    const valid =
      houseId === 'forestCabin' || houseId === 'coastalVilla' ? houseId : 'home';
    this.activeHouseId = valid;
    const isHome = valid === 'home';
    const isForest = valid === 'forestCabin';
    const isCoastal = valid === 'coastalVilla';

    if (this.forestBackdropGroup) {
      this.forestBackdropGroup.visible = isForest;
    }
    if (this.coastalBackdropGroup) {
      this.coastalBackdropGroup.visible = isCoastal;
    }

    // Stadt-Kulissen außerhalb des Stadthauses ausblenden, bei 'home' 100 % unverändert wiederherstellen
    if (this.leftNeighborhoodGroup) this.leftNeighborhoodGroup.visible = isHome;
    if (this.rightNeighborhoodGroup) this.rightNeighborhoodGroup.visible = isHome;
    if (this.lanternsGroup) this.lanternsGroup.visible = isHome;
    if (this.cityStreetDecorGroup) this.cityStreetDecorGroup.visible = isHome;
    if (this.charactersVehiclesGroup) this.charactersVehiclesGroup.visible = isHome;
    if (this.livingTownEventsGroup) this.livingTownEventsGroup.visible = isHome;
    if (this.seasonalTownScenesGroup) this.seasonalTownScenesGroup.visible = isHome;
    if (this.bikeRackGroup) this.bikeRackGroup.visible = isHome;
    if (this.frontBenchGroup) this.frontBenchGroup.visible = isHome;

    for (const vc of this.valleyCottageGroups) {
      if (vc) vc.visible = isHome;
    }

    // Abend-Brückenlicht außerhalb des Stadthauses sanft auf 0 dimmen (ohne visible-Toggle -> 0 Shader-Recompiles!)
    if (this.bridgeLight && !isHome) {
      this.bridgeLight.intensity = 0;
    }

    return this.activeHouseId;
  }

  _isHierarchyVisible(obj) {
    let cur = obj;
    while (cur) {
      if (cur.visible === false) return false;
      cur = cur.parent;
    }
    return true;
  }

  // -------------------------------------------------------------------------
  // Boden- & Brückenhöhen-Helfer (Fahrzeuge & Fußgänger fahren sauber ÜBER Brücken!)
  // -------------------------------------------------------------------------

  _getSurfaceHeight(x, z, baseY = 0) {
    // Straßenbrücke über Wuselbach (x: 21.2..25.2, z: 7.1..11.5)
    if (x >= 21.2 && x <= 25.2 && z >= 7.1 && z <= 11.5) {
      const f = clamp((x - 21.2) / 4.0, 0, 1);
      return {
        y: 0.06 + Math.sin(f * Math.PI) * 0.34,
        pitch: Math.cos(f * Math.PI) * 0.2
      };
    }
    // Bürgersteig-Steg über Wuselbach (x: 21.7..24.8, z: 5.5..7.3)
    if (x >= 21.7 && x <= 24.8 && z >= 5.5 && z <= 7.3) {
      const f = clamp((x - 21.7) / 3.1, 0, 1);
      return {
        y: 0.08 + Math.sin(f * Math.PI) * 0.14,
        pitch: 0
      };
    }
    // Hinterer Fußgängersteg (x: 21.3..24.7, z: -6.8..-5.2)
    if (x >= 21.3 && x <= 24.7 && z >= -6.8 && z <= -5.2) {
      const f = clamp((x - 21.3) / 3.4, 0, 1);
      return {
        y: 0.02 + Math.sin(f * Math.PI) * 0.24,
        pitch: 0
      };
    }
    // Bürgersteig-Niveau
    if (z >= 5.45 && z <= 7.42) {
      return { y: Math.max(baseY, 0.05), pitch: 0 };
    }
    // Straßen-Niveau
    if (z > 7.42 && z <= 11.25) {
      return { y: Math.max(baseY, 0.015), pitch: 0 };
    }
    return { y: baseY, pitch: 0 };
  }

  // -------------------------------------------------------------------------
  // State-Lookup-Helfer (kompatibel mit Array- & Map/Objekt-Strukturen)
  // -------------------------------------------------------------------------

  _findEntry(container, id) {
    if (!container) return null;
    if (Array.isArray(container)) {
      return container.find((item) => item && item.id === id) || null;
    }
    if (container instanceof Map) {
      return container.get(id) || null;
    }
    if (typeof container === 'object') {
      if (container[id]) return container[id];
    }
    return null;
  }

  _syncPegDoll(rig, data, dt, time, isChild = false, umbrellaActive = false) {
    if (!rig) return;

    const updateUmbrella = (wantsUmbrella, holdArmL = true) => {
      if (!rig.umbrella) return;
      if (wantsUmbrella) {
        rig.umbrella.visible = true;
        const startScale = rig.umbrellaScale > 0.02 ? rig.umbrellaScale : 0.22;
        rig.umbrellaScale = lerp(startScale, 1, Math.min(1, dt * 10));
        rig.umbrella.scale.setScalar(rig.umbrellaScale);
        rig.umbrella.rotation.z = -0.14 + Math.sin(time * 3.1 + rig.walkPhase) * 0.055;
        rig.umbrella.rotation.x = -0.06 + Math.cos(time * 2.4 + rig.walkPhase) * 0.035;
        if (holdArmL) {
          rig.armL.rotation.x = lerp(rig.armL.rotation.x, -0.58, Math.min(1, dt * 10));
          rig.armL.rotation.z = lerp(rig.armL.rotation.z, 0.14, Math.min(1, dt * 10));
        }
      } else {
        rig.umbrella.visible = false;
        rig.umbrellaScale = 0;
        rig.umbrella.scale.setScalar(0.01);
      }
    };

    if (!data) {
      // Sanfte Fallback-Ruheanimation, falls noch kein State übergeben wurde
      rig.group.visible = true;
      rig.bodyPivot.position.y = Math.sin(time * 2.1 + rig.walkPhase) * 0.015;
      rig.bodyPivot.rotation.z = Math.sin(time * 1.4 + rig.walkPhase) * 0.025;
      rig.armL.rotation.z = 0.06;
      rig.armR.rotation.z = -0.06;
      updateUmbrella(Boolean(umbrellaActive), true);
      return;
    }

    const visible = data.visible !== false && data.active !== false;
    rig.group.visible = visible;
    if (!visible) return;

    const tx = typeof data.x === 'number' ? data.x : rig.group.position.x;
    const tz = typeof data.z === 'number' ? data.z : rig.group.position.z;
    const baseY = typeof data.y === 'number' ? data.y : 0;
    const surf = this._getSurfaceHeight(tx, tz, baseY);

    const dx = tx - rig.lastX;
    const dz = tz - rig.lastZ;
    const movedDist = Math.hypot(dx, dz);
    rig.lastX = tx;
    rig.lastZ = tz;

    rig.group.position.set(tx, surf.y, tz);

    // Ziel-Drehung bestimmen
    const explicitRot =
      typeof data.rotY === 'number'
        ? data.rotY
        : typeof data.yaw === 'number'
          ? data.yaw
          : typeof data.facing === 'number'
            ? data.facing
            : null;
    if (explicitRot !== null) {
      rig.group.rotation.y = lerpAngle(rig.group.rotation.y, explicitRot, Math.min(1, dt * 10));
    } else if (movedDist > 0.002) {
      const targetYaw = Math.atan2(dx, dz);
      rig.group.rotation.y = lerpAngle(rig.group.rotation.y, targetYaw, Math.min(1, dt * 10));
    }

    const stateStr = String(data.state || '').toLowerCase();
    const isSitting = stateStr === 'sitting' || data.sitting === true;
    const isWaving = Boolean(data.waving || data.delighted || stateStr === 'waving' || stateStr === 'delighted');
    const isMoving =
      !isSitting &&
      (Boolean(data.walking) ||
        stateStr === 'walking' ||
        stateStr === 'arriving' ||
        stateStr === 'leaving' ||
        stateStr === 'delivering' ||
        (typeof data.speed === 'number' && Math.abs(data.speed) > 0.05) ||
        movedDist > 0.0025);

    if (isSitting) {
      // Gemütliche Sitzhaltung auf der Parkbank / Aussichtsbank
      rig.bodyPivot.position.y = lerp(rig.bodyPivot.position.y, 0.24, Math.min(1, dt * 8));
      rig.bodyPivot.rotation.x = lerp(rig.bodyPivot.rotation.x, -0.1, Math.min(1, dt * 8));
      rig.bodyPivot.rotation.z = lerp(rig.bodyPivot.rotation.z, 0, Math.min(1, dt * 8));
      rig.headPivot.rotation.y = Math.sin(time * 0.75 + rig.walkPhase) * 0.28;
      rig.headPivot.rotation.x = Math.sin(time * 0.5 + rig.walkPhase) * 0.06;
      rig.armL.rotation.x = lerp(rig.armL.rotation.x, -0.55, Math.min(1, dt * 8));
      rig.armR.rotation.x = lerp(rig.armR.rotation.x, -0.55, Math.min(1, dt * 8));
      rig.armL.rotation.z = lerp(rig.armL.rotation.z, 0.14, Math.min(1, dt * 8));
      rig.armR.rotation.z = lerp(rig.armR.rotation.z, -0.14, Math.min(1, dt * 8));
      rig.shadow.visible = false;
    } else {
      rig.shadow.visible = true;
      rig.bodyPivot.rotation.x = lerp(rig.bodyPivot.rotation.x, 0, Math.min(1, dt * 10));

      if (isWaving) {
        // Begeistertes Hüpfen & Winken (Kinder am Zaun!)
        const hopFreq = data.delighted ? 11.5 : 8.5;
        const hopAmp = data.delighted ? 0.14 : 0.085;
        rig.bodyPivot.position.y = Math.abs(Math.sin(time * hopFreq + rig.walkPhase)) * hopAmp;
        rig.bodyPivot.rotation.z = Math.sin(time * hopFreq * 0.5 + rig.walkPhase) * 0.09;
        rig.headPivot.rotation.y = Math.sin(time * 3.4 + rig.walkPhase) * 0.18;
        rig.headPivot.rotation.x = -0.06;
        // Rechter Arm winkt fröhlich hoch oben; bei delighted winken beide Arme!
        rig.armR.rotation.z = -2.45 + Math.sin(time * 13.0 + rig.walkPhase) * 0.42;
        rig.armR.rotation.x = -0.25;
        if (data.delighted) {
          rig.armL.rotation.z = 2.35 - Math.sin(time * 13.0 + rig.walkPhase + 0.5) * 0.42;
          rig.armL.rotation.x = -0.25;
        } else {
          rig.armL.rotation.z = lerp(rig.armL.rotation.z, 0.16, Math.min(1, dt * 10));
          rig.armL.rotation.x = lerp(rig.armL.rotation.x, 0, Math.min(1, dt * 10));
        }
      } else if (isMoving) {
        // Süßes Stop-Motion-Hüpf-Watscheln beim Gehen!
        rig.walkPhase += dt * (isChild ? 9.8 : 7.8);
        const hop = Math.abs(Math.sin(rig.walkPhase)) * 0.09;
        rig.bodyPivot.position.y = hop;
        rig.bodyPivot.rotation.z = Math.sin(rig.walkPhase) * 0.11;
        rig.headPivot.rotation.y = Math.sin(rig.walkPhase * 0.5) * 0.08;
        rig.headPivot.rotation.x = 0.03;
        rig.armL.rotation.x = Math.sin(rig.walkPhase) * 0.55;
        rig.armR.rotation.x = -Math.sin(rig.walkPhase) * 0.55;
        rig.armL.rotation.z = lerp(rig.armL.rotation.z, 0.08, Math.min(1, dt * 10));
        rig.armR.rotation.z = lerp(rig.armR.rotation.z, -0.08, Math.min(1, dt * 10));
      } else {
        // Sanftes Stehen & neugieriges Umschauen
        rig.bodyPivot.position.y = lerp(
          rig.bodyPivot.position.y,
          Math.sin(time * 2.4 + rig.walkPhase) * 0.012,
          Math.min(1, dt * 8)
        );
        rig.bodyPivot.rotation.z = lerp(rig.bodyPivot.rotation.z, 0, Math.min(1, dt * 8));
        rig.headPivot.rotation.y = Math.sin(time * 1.15 + rig.walkPhase) * 0.24;
        rig.headPivot.rotation.x = Math.sin(time * 0.8 + rig.walkPhase) * 0.05;
        rig.armL.rotation.x = lerp(rig.armL.rotation.x, 0, Math.min(1, dt * 8));
        rig.armR.rotation.x = lerp(rig.armR.rotation.x, 0, Math.min(1, dt * 8));
        rig.armL.rotation.z = lerp(rig.armL.rotation.z, 0.06, Math.min(1, dt * 8));
        rig.armR.rotation.z = lerp(rig.armR.rotation.z, -0.06, Math.min(1, dt * 8));
      }
    }

    // Briefträger-Brief in der Hand ein-/ausblenden
    if (rig.letterMesh) {
      const hasLetter =
        data.carryingMail !== undefined
          ? Boolean(data.carryingMail)
          : data.hasLetter !== undefined
            ? Boolean(data.hasLetter)
            : data.holdingLetter !== undefined
              ? Boolean(data.holdingLetter)
              : stateStr !== 'leaving' && stateStr !== 'delivered';
      rig.letterMesh.visible = hasLetter;
    }

    // Nachbarschafts-Überraschung sichtbar vor sich hertragen (Korb / Eis-Tablett / Blumenstrauß)!
    let carryingGoodie = false;
    if (rig.goodieMesh) {
      carryingGoodie = data.carryingGoodie !== undefined ? Boolean(data.carryingGoodie) : stateStr !== 'leaving';
      rig.goodieMesh.visible = carryingGoodie;
      if (carryingGoodie) {
        rig.goodieMesh.position.y = 0.51 + Math.sin(time * 5.2 + rig.walkPhase) * 0.02;
        if (!data.waving && !data.delighted) {
          rig.armL.rotation.x = -0.88;
          rig.armR.rotation.x = -0.88;
          rig.armL.rotation.z = -0.18;
          rig.armR.rotation.z = 0.18;
        }
      }
    }

    // Bunter 3D-Regenschirm bei Regen/Gewitter oder data.useUmbrella
    const wantsUmbrella = Boolean(umbrellaActive || data.useUmbrella);
    updateUmbrella(wantsUmbrella, !carryingGoodie && !data.delighted);
  }

  _syncRoofBird(data, dt, time) {
    const rig = this.roofBirdRig;
    if (!rig) return;
    if (!data || !data.active) {
      rig.group.visible = false;
      rig.wasVisible = false;
      return;
    }

    rig.group.visible = true;
    const bx = typeof data.x === 'number' ? data.x : 0;
    const by = typeof data.y === 'number' ? data.y : 4.2;
    const bz = typeof data.z === 'number' ? data.z : 0;
    rig.group.position.set(bx, by, bz);

    const targetYaw = typeof data.yaw === 'number' ? data.yaw : rig.group.rotation.y;
    rig.group.rotation.y = rig.wasVisible
      ? lerpAngle(rig.group.rotation.y, targetYaw, Math.min(1, dt * 10))
      : targetYaw;
    rig.wasVisible = true;

    const phase = String(data.phase || '').toLowerCase();
    const isFlying =
      phase === 'approaching' ||
      phase === 'leaving' ||
      phase === 'flying' ||
      (typeof data.wingFlap === 'number' && data.wingFlap > 0.25);

    if (isFlying) {
      const flap = Math.sin(time * 28.0) * 1.15;
      rig.wingLPivot.rotation.z = flap;
      rig.wingRPivot.rotation.z = -flap;
      rig.bodyPivot.position.y = Math.sin(time * 14.0) * 0.04;
      rig.bodyPivot.rotation.x = 0.16;
      rig.headPivot.rotation.set(-0.08, 0, 0);
      rig.tailPivot.rotation.x = 0.18;
    } else {
      const chirping = Boolean(data.chirping);
      rig.wingLPivot.rotation.z = 0.22 + (chirping ? Math.sin(time * 18.0) * 0.15 : 0);
      rig.wingRPivot.rotation.z = -0.22 - (chirping ? Math.sin(time * 18.0) * 0.15 : 0);
      rig.bodyPivot.position.y = chirping
        ? Math.abs(Math.sin(time * 11.0)) * 0.07
        : Math.abs(Math.sin(time * 3.2)) * 0.02;
      rig.bodyPivot.rotation.x = 0;
      rig.headPivot.rotation.z = chirping ? Math.sin(time * 7.5) * 0.28 : Math.sin(time * 1.8) * 0.12;
      rig.headPivot.rotation.x = chirping
        ? -0.16 + Math.sin(time * 16.0) * 0.14
        : Math.sin(time * 1.4) * 0.06;
      rig.headPivot.rotation.y = Math.sin(time * 2.1) * 0.34;
      rig.tailPivot.rotation.x = 0.32 + Math.sin(time * (chirping ? 12.0 : 3.5)) * 0.12;
    }
  }

  _syncStrayCat(data, dt, time) {
    const rig = this.strayCatRig;
    if (!rig) return;
    if (!data || !data.active) {
      rig.group.visible = false;
      rig.wasVisible = false;
      return;
    }

    rig.group.visible = true;
    const cx = typeof data.x === 'number' ? data.x : 0;
    const cz = typeof data.z === 'number' ? data.z : 6.4;
    const surf = this._getSurfaceHeight(cx, cz, 0);
    const movedDist = rig.wasVisible ? Math.hypot(cx - rig.lastX, cz - rig.lastZ) : 0;
    rig.lastX = cx;
    rig.lastZ = cz;

    rig.group.position.set(cx, surf.y, cz);

    const targetYaw = typeof data.yaw === 'number' ? data.yaw : rig.group.rotation.y;
    rig.group.rotation.y = rig.wasVisible
      ? lerpAngle(rig.group.rotation.y, targetYaw, Math.min(1, dt * 10))
      : targetYaw;
    rig.wasVisible = true;

    const peeking = Boolean(data.peeking);
    const isMoving = !peeking && ((typeof data.speed === 'number' && Math.abs(data.speed) > 0.05) || movedDist > 0.002);

    if (peeking) {
      rig.bodyPivot.position.y = lerp(rig.bodyPivot.position.y, Math.sin(time * 2.5) * 0.01, Math.min(1, dt * 8));
      rig.legs.fl.rotation.x = lerp(rig.legs.fl.rotation.x, 0, Math.min(1, dt * 10));
      rig.legs.fr.rotation.x = lerp(rig.legs.fr.rotation.x, 0, Math.min(1, dt * 10));
      rig.legs.bl.rotation.x = lerp(rig.legs.bl.rotation.x, 0, Math.min(1, dt * 10));
      rig.legs.br.rotation.x = lerp(rig.legs.br.rotation.x, 0, Math.min(1, dt * 10));

      // Neugierig Richtung Haus/Garten schauen
      const toGardenYaw = Math.atan2(2.0 - cx, -1.0 - cz);
      let relHeadYaw = ((toGardenYaw - rig.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (relHeadYaw < -Math.PI) relHeadYaw += Math.PI * 2;
      rig.headPivot.rotation.y = lerp(
        rig.headPivot.rotation.y,
        clamp(relHeadYaw, -0.85, 0.85) + Math.sin(time * 2.2) * 0.08,
        Math.min(1, dt * 8)
      );
      rig.headPivot.rotation.x = -0.1 + Math.sin(time * 3.0) * 0.05;
      rig.tailPivot.rotation.z = Math.sin(time * 5.2) * 0.42;
      rig.tailPivot.rotation.x = -0.25 + Math.sin(time * 2.6) * 0.08;
    } else if (isMoving) {
      rig.walkPhase += dt * 10.5;
      const swing = Math.sin(rig.walkPhase) * 0.55;
      rig.legs.fl.rotation.x = swing;
      rig.legs.br.rotation.x = swing;
      rig.legs.fr.rotation.x = -swing;
      rig.legs.bl.rotation.x = -swing;
      rig.bodyPivot.position.y = Math.abs(Math.sin(rig.walkPhase)) * 0.025;
      rig.headPivot.rotation.y = lerp(rig.headPivot.rotation.y, Math.sin(time * 1.8) * 0.12, Math.min(1, dt * 8));
      rig.headPivot.rotation.x = 0.02;
      rig.tailPivot.rotation.z = Math.sin(time * 4.2) * 0.28;
      rig.tailPivot.rotation.x = -0.35 + Math.sin(time * 2.5) * 0.1;
    } else {
      rig.bodyPivot.position.y = Math.sin(time * 2.1) * 0.01;
      rig.legs.fl.rotation.x = lerp(rig.legs.fl.rotation.x, 0, Math.min(1, dt * 10));
      rig.legs.fr.rotation.x = lerp(rig.legs.fr.rotation.x, 0, Math.min(1, dt * 10));
      rig.legs.bl.rotation.x = lerp(rig.legs.bl.rotation.x, 0, Math.min(1, dt * 10));
      rig.legs.br.rotation.x = lerp(rig.legs.br.rotation.x, 0, Math.min(1, dt * 10));
      rig.headPivot.rotation.y = Math.sin(time * 1.3) * 0.22;
      rig.headPivot.rotation.x = 0;
      rig.tailPivot.rotation.z = Math.sin(time * 3.0) * 0.25;
    }
  }

  _syncDogWalker(data, dt, time, umbrellaActive = false) {
    const rig = this.dogWalkerRig;
    if (!rig) return;
    if (!data || !data.active) {
      rig.group.visible = false;
      rig.wasVisible = false;
      return;
    }

    rig.group.visible = true;

    // 1. Spaziergänger Karl (Peg-Doll + optionaler Regenschirm)
    const walkerData = {
      active: true,
      visible: true,
      x: typeof data.x === 'number' ? data.x : 0,
      z: typeof data.z === 'number' ? data.z : 6.45,
      yaw: typeof data.yaw === 'number' ? data.yaw : Math.PI / 2,
      speed: typeof data.speed === 'number' ? data.speed : 0,
      state: data.phase || 'walking',
      useUmbrella: Boolean(data.useUmbrella)
    };
    if (!rig.wasVisible) {
      rig.walkerRig.group.position.set(walkerData.x, this._getSurfaceHeight(walkerData.x, walkerData.z, 0).y, walkerData.z);
      rig.walkerRig.group.rotation.y = walkerData.yaw;
      rig.walkerRig.lastX = walkerData.x;
      rig.walkerRig.lastZ = walkerData.z;
    }
    this._syncPegDoll(rig.walkerRig, walkerData, dt, time, false, umbrellaActive || Boolean(data.useUmbrella));
    // Rechten Arm leicht nach vorne zum Halten der Hundeleine
    rig.walkerRig.armR.rotation.x = lerp(rig.walkerRig.armR.rotation.x, -0.45, Math.min(1, dt * 10));

    // 2. Hund Bello positionieren & animieren
    const dx = typeof data.dogX === 'number' ? data.dogX : walkerData.x + 0.9;
    const dz = typeof data.dogZ === 'number' ? data.dogZ : walkerData.z + 0.35;
    const dSurf = this._getSurfaceHeight(dx, dz, 0);
    const dogMoved = rig.wasVisible ? Math.hypot(dx - rig.lastDogX, dz - rig.lastDogZ) : 0;
    rig.lastDogX = dx;
    rig.lastDogZ = dz;

    rig.dogGroup.position.set(dx, dSurf.y, dz);
    const dogYaw = typeof data.dogYaw === 'number' ? data.dogYaw : walkerData.yaw;
    rig.dogGroup.rotation.y = rig.wasVisible
      ? lerpAngle(rig.dogGroup.rotation.y, dogYaw, Math.min(1, dt * 10))
      : dogYaw;
    rig.wasVisible = true;

    const barking = Boolean(data.barking);
    const wagging = Boolean(data.wagging || barking);
    const dogMoving = !barking && ((typeof data.speed === 'number' && Math.abs(data.speed) > 0.05) || dogMoved > 0.002);

    let jumpY = 0;
    if (barking) {
      // Freudiges Hochhüpfen, Kopf-Nicken beim Bellen & Turbo-Schwanzwedeln!
      jumpY = Math.abs(Math.sin(time * 13.0)) * 0.18;
      rig.dogBodyPivot.position.y = jumpY;
      rig.dogBodyPivot.rotation.x = -0.14 - Math.abs(Math.sin(time * 13.0)) * 0.14;
      rig.dogHeadPivot.rotation.x = -0.22 + Math.sin(time * 22.0) * 0.24;
      rig.dogHeadPivot.rotation.y = Math.sin(time * 5.0) * 0.14;
      rig.dogTailPivot.rotation.z = Math.sin(time * 26.0) * 0.62;
      rig.dogLegs.fl.rotation.x = -0.35 - Math.abs(Math.sin(time * 13.0)) * 0.25;
      rig.dogLegs.fr.rotation.x = -0.35 - Math.abs(Math.sin(time * 13.0)) * 0.25;
      rig.dogLegs.bl.rotation.x = 0.2;
      rig.dogLegs.br.rotation.x = 0.2;
    } else if (dogMoving) {
      rig.dogWalkPhase += dt * 12.0;
      const swing = Math.sin(rig.dogWalkPhase) * 0.58;
      jumpY = Math.abs(Math.sin(rig.dogWalkPhase)) * 0.045;
      rig.dogBodyPivot.position.y = jumpY;
      rig.dogBodyPivot.rotation.x = lerp(rig.dogBodyPivot.rotation.x, 0, Math.min(1, dt * 10));
      rig.dogHeadPivot.rotation.x = Math.sin(rig.dogWalkPhase * 0.5) * 0.07;
      rig.dogHeadPivot.rotation.y = Math.sin(time * 2.2) * 0.14;
      rig.dogLegs.fl.rotation.x = swing;
      rig.dogLegs.br.rotation.x = swing;
      rig.dogLegs.fr.rotation.x = -swing;
      rig.dogLegs.bl.rotation.x = -swing;
      rig.dogTailPivot.rotation.z = Math.sin(time * (wagging ? 18.0 : 9.0)) * (wagging ? 0.52 : 0.34);
    } else {
      rig.dogBodyPivot.position.y = Math.sin(time * 2.6) * 0.012;
      rig.dogBodyPivot.rotation.x = lerp(rig.dogBodyPivot.rotation.x, 0, Math.min(1, dt * 10));
      rig.dogHeadPivot.rotation.x = Math.sin(time * 1.9) * 0.06;
      rig.dogHeadPivot.rotation.y = Math.sin(time * 1.5) * 0.22;
      rig.dogLegs.fl.rotation.x = lerp(rig.dogLegs.fl.rotation.x, 0, Math.min(1, dt * 10));
      rig.dogLegs.fr.rotation.x = lerp(rig.dogLegs.fr.rotation.x, 0, Math.min(1, dt * 10));
      rig.dogLegs.bl.rotation.x = lerp(rig.dogLegs.bl.rotation.x, 0, Math.min(1, dt * 10));
      rig.dogLegs.br.rotation.x = lerp(rig.dogLegs.br.rotation.x, 0, Math.min(1, dt * 10));
      rig.dogTailPivot.rotation.z = Math.sin(time * (wagging ? 16.0 : 6.0)) * (wagging ? 0.48 : 0.26);
    }

    // 3. Sichtbare 3D-Leine dynamisch zwischen rechter Hand des Spaziergängers & rotem Halsband verbinden
    const wPos = rig.walkerRig.group.position;
    const wYaw = rig.walkerRig.group.rotation.y;
    const wSin = Math.sin(wYaw);
    const wCos = Math.cos(wYaw);
    const handLocalX = 0.27;
    const handLocalY = 0.5 + rig.walkerRig.bodyPivot.position.y;
    const handLocalZ = 0.16;
    this._leashScratchA.set(
      wPos.x + handLocalX * wCos + handLocalZ * wSin,
      wPos.y + handLocalY,
      wPos.z - handLocalX * wSin + handLocalZ * wCos
    );

    const dPos = rig.dogGroup.position;
    const dYaw = rig.dogGroup.rotation.y;
    const dSin = Math.sin(dYaw);
    const dCos = Math.cos(dYaw);
    const collarLocalZ = 0.16;
    this._leashScratchB.set(
      dPos.x + collarLocalZ * dSin,
      dPos.y + 0.31 + jumpY,
      dPos.z + collarLocalZ * dCos
    );

    rig.leashMesh.position.copy(this._leashScratchA);
    rig.leashMesh.lookAt(this._leashScratchB);
    const leashDist = this._leashScratchA.distanceTo(this._leashScratchB);
    rig.leashMesh.scale.set(1, 1, Math.max(0.05, leashDist));
  }

  _syncSeasonalTownScenes(seasonScene, dt, time, eveningFactor = 0) {
    const activeSeason = seasonScene?.season || this.currentSeason;
    const enabled = seasonScene ? seasonScene.active !== false : true;

    const showWinter = enabled && activeSeason === 'winter';
    const showSpring = enabled && activeSeason === 'spring';
    const showSummer = enabled && activeSeason === 'summer';
    const showAutumn = enabled && activeSeason === 'autumn';

    if (this.winterTownGroup) this.winterTownGroup.visible = showWinter;
    if (this.springTownGroup) this.springTownGroup.visible = showSpring;
    if (this.summerTownGroup) this.summerTownGroup.visible = showSummer;
    if (this.autumnTownGroup) this.autumnTownGroup.visible = showAutumn;

    // Winter: Schneeball-Spiel-Kinder + 3 fliegende Parabel-Schneebälle
    if (showWinter) {
      const kidsActive = seasonScene?.kidsActive !== false;
      for (const kid of this.winterTownKids) {
        kid.group.visible = kidsActive;
        if (kidsActive) {
          kid.pivot.position.y = Math.abs(Math.sin(time * 6.4 + kid.phase)) * 0.085;
          kid.pivot.rotation.z = Math.sin(time * 3.2 + kid.phase) * 0.08;
          kid.armThrow.rotation.x = -0.95 + Math.sin(time * 5.6 + kid.phase) * 1.05;
        }
      }
      const snowballs = Array.isArray(seasonScene?.snowballs) ? seasonScene.snowballs : [];
      for (let i = 0; i < this.seasonTownSnowballs.length; i++) {
        const ball = this.seasonTownSnowballs[i];
        const sb = snowballs[i];
        if (sb && typeof sb.progress === 'number' && Number.isFinite(sb.progress)) {
          const p = clamp(sb.progress, 0, 1);
          const x = lerp(sb.fromX ?? -4.0, sb.toX ?? 2.2, p);
          const z = lerp(sb.fromZ ?? 12.6, sb.toZ ?? 12.5, p);
          const y = 0.7 + Math.sin(p * Math.PI) * 1.45;
          ball.position.set(x, y, z);
          ball.visible = true;
        } else {
          ball.visible = false;
        }
      }
    } else {
      for (const ball of this.seasonTownSnowballs) {
        ball.visible = false;
      }
    }

    // Frühling: 3 sanft wippende Blüten-Kranz-Stände
    if (showSpring) {
      for (const st of this.springFlowerStands) {
        st.group.rotation.z = Math.sin(time * 1.85 + st.phase) * 0.065;
        st.group.rotation.x = Math.cos(time * 1.4 + st.phase) * 0.035;
      }
    }

    // Sommer: 3 drehende Windrädchen + wippender Strandball
    if (showSummer) {
      for (const pw of this.summerPinwheels) {
        pw.wheelPivot.rotation.z -= dt * pw.speed;
        pw.group.rotation.z = Math.sin(time * 1.7 + pw.phase) * 0.04;
      }
      if (this.summerBeachBall) {
        this.summerBeachBall.position.y = 0.28 + Math.abs(Math.sin(time * 2.1)) * 0.045;
        this.summerBeachBall.rotation.y += dt * 0.45;
        this.summerBeachBall.rotation.z = Math.sin(time * 1.6) * 0.14;
      }
    }

    // Herbst: Raschel-Laubhaufen + abendliche Kinder-Papierlaternen (0 Extra-Lights!)
    if (showAutumn) {
      for (const rl of this.autumnRustleLeaves) {
        rl.mesh.position.y = rl.baseY + Math.sin(time * 3.4 + rl.phase) * 0.018;
        rl.mesh.rotation.z = Math.sin(time * 2.8 + rl.phase) * 0.16;
      }
      const lanternWalk = Boolean(seasonScene?.lanternWalk);
      for (const lan of this.autumnLanterns) {
        lan.group.visible = lanternWalk;
        if (lanternWalk) {
          lan.swingPivot.rotation.z = Math.sin(time * 2.2 + lan.phase) * 0.12;
          const pulse = 0.9 + Math.sin(time * 4.2 + lan.phase) * 0.1;
          const boost = Math.max(0.85, eveningFactor);
          lan.globeMat.emissiveIntensity = 1.45 * boost * pulse;
          lan.glowMat.opacity = 0.65 * boost * pulse;
        }
      }
    }
  }

  _syncVehicle(rig, data, dt, time, eveningFactor, isCar = false) {
    if (!rig) return;

    if (!data) {
      rig.group.visible = false;
      return;
    }

    const visible = data.visible !== false && data.active !== false;
    rig.group.visible = visible;
    if (!visible) return;

    const tx = typeof data.x === 'number' ? data.x : rig.group.position.x;
    const tz = typeof data.z === 'number' ? data.z : rig.group.position.z;
    const baseY = typeof data.y === 'number' ? data.y : 0.015;
    const surf = this._getSurfaceHeight(tx, tz, baseY);

    const dx = tx - rig.lastX;
    const dz = tz - rig.lastZ;
    const dist = Math.hypot(dx, dz);
    rig.lastX = tx;
    rig.lastZ = tz;

    rig.group.position.set(tx, surf.y, tz);

    let rotY = rig.group.rotation.y;
    if (typeof data.rotY === 'number') {
      rotY = data.rotY;
    } else if (typeof data.yaw === 'number') {
      rotY = data.yaw;
    } else if (typeof data.facing === 'number') {
      rotY = data.facing;
    } else if (typeof data.dir === 'number' || typeof data.direction === 'number') {
      const d = typeof data.dir === 'number' ? data.dir : data.direction;
      rotY = d >= 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (dist > 0.002) {
      rotY = Math.atan2(dx, dz);
    }
    rig.group.rotation.y = rotY;

    // Brücken-Neigung sauber an Fahrtrichtung anpassen
    const dirSign = Math.sin(rotY) >= 0 ? 1 : -1;
    rig.group.rotation.x = lerp(rig.group.rotation.x, -surf.pitch * dirSign, Math.min(1, dt * 10));

    // Räder proportional zur zurückgelegten Strecke drehen (kein Rutschen!)
    const travel = dist > 0.0005 ? dist : Math.abs(data.speed || 0) * dt;
    const wheelDelta = travel / rig.wheelRadius;
    for (const w of rig.wheels) {
      w.rotation.x += wheelDelta;
    }

    if (isCar) {
      // Sanftes Motor-Wippen der Knutschkugel
      const motorBounce = Math.sin(time * 22.0) * 0.009 + Math.sin(time * 9.5) * (travel > 0.001 ? 0.012 : 0.004);
      rig.chassis.position.y = motorBounce;
      rig.chassis.rotation.z = Math.sin(time * 8.0) * 0.014;

      // Abends/nachts leuchtende warme Scheinwerfer & rote Rücklichter!
      const lightsOn = clamp(eveningFactor * 1.25, 0, 1);
      rig.headlightMat.emissiveIntensity = 0.12 + lightsOn * 1.85;
      rig.taillightMat.emissiveIntensity = 0.14 + lightsOn * 1.65;
      rig.headHaloMat.opacity = lightsOn * 0.72;
      rig.beamMat.opacity = lightsOn * 0.2;
    } else {
      // Sanftes Pedal-Wippen des Pastell-Fahrrads
      rig.pedalPhase += travel * 4.2;
      rig.frameGroup.rotation.z = Math.sin(rig.pedalPhase) * 0.045;
      rig.rider.position.y = 0.76 + Math.abs(Math.sin(rig.pedalPhase)) * 0.025;
      rig.rider.rotation.z = -Math.sin(rig.pedalPhase) * 0.05;
    }
  }

  // -------------------------------------------------------------------------
  // Öffentliche Methoden: update, getInteractables, triggerMailboxOpen, dispose
  // -------------------------------------------------------------------------

  update(dt = 0.016, time = 0, hour = 12, weather = 'sunny', neighborhoodState = null) {
    const safeDt = clamp(typeof dt === 'number' && Number.isFinite(dt) ? dt : 0.016, 0, 0.1);
    const t = typeof time === 'number' && Number.isFinite(time) ? time : 0;
    const h = typeof hour === 'number' && Number.isFinite(hour) ? hour : 12;

    // Abend-/Nacht-Leuchtfaktor (sanfter Übergang 17:30..20:30 und 5:00..7:30, plus leichter Boost bei Regen)
    let eveningFactor = 0;
    if (h >= 17.5) {
      eveningFactor = clamp((h - 17.5) / 2.4, 0, 1);
    } else if (h < 7.2) {
      eveningFactor = clamp((7.2 - h) / 2.2, 0, 1);
    }
    if (weather === 'rain' || weather === 'storm') {
      eveningFactor = Math.max(eveningFactor, 0.35);
    }

    // 1. Briefkasten-Animation (Fahne, Deckel, weißer Brief & goldenes Glühen)
    const hasUnreadMail = Boolean(
      neighborhoodState &&
        (neighborhoodState.hasUnreadMail ||
          neighborhoodState.hasMail ||
          neighborhoodState.mailbox?.hasUnreadMail ||
          neighborhoodState.mailbox?.hasMail)
    );
    const flagUp =
      neighborhoodState?.mailbox?.flagUp !== undefined
        ? Boolean(neighborhoodState.mailbox.flagUp)
        : hasUnreadMail;

    const targetFlagAngle = flagUp ? 0 : -Math.PI * 0.48;
    this._mailboxFlagAngle = lerp(this._mailboxFlagAngle, targetFlagAngle, Math.min(1, safeDt * 7.5));
    if (this.mailboxFlag) {
      this.mailboxFlag.rotation.x = this._mailboxFlagAngle;
    }

    if (this._mailboxOpenTimer > 0) {
      this._mailboxOpenTimer = Math.max(0, this._mailboxOpenTimer - safeDt);
    }
    const openPulse =
      this._mailboxOpenTimer > 0
        ? Math.sin((this._mailboxOpenTimer / 0.85) * Math.PI) * 1.15
        : hasUnreadMail
          ? 0.24
          : 0;
    this._mailboxLidAngle = lerp(this._mailboxLidAngle, openPulse, Math.min(1, safeDt * 12));
    if (this.mailboxLid) {
      this.mailboxLid.rotation.x = this._mailboxLidAngle;
    }
    if (this.mailboxLetter) {
      this.mailboxLetter.visible = hasUnreadMail || this._mailboxOpenTimer > 0.25;
      this.mailboxLetter.position.z = 0.22 + (hasUnreadMail ? Math.sin(t * 3.5) * 0.01 : 0);
    }
    if (this.mailboxHalo && this.mailboxHaloMat) {
      this.mailboxHalo.visible = hasUnreadMail;
      if (hasUnreadMail) {
        const pulse = 0.65 + Math.sin(t * 3.8) * 0.25;
        this.mailboxHaloMat.opacity = pulse * 0.78;
        const sc = 1.05 + Math.sin(t * 3.8) * 0.16;
        this.mailboxHalo.scale.set(sc, sc, 1);
      }
    }
    for (const sp of this.mailboxSparkles) {
      sp.mesh.visible = hasUnreadMail;
      if (hasUnreadMail) {
        const a = t * 1.9 + sp.phase;
        sp.mesh.position.set(
          Math.cos(a) * 0.26,
          1.06 + Math.sin(t * 3.2 + sp.phase) * 0.14,
          0.08 + Math.sin(a) * 0.24
        );
        sp.mesh.rotation.y = a * 2;
        const s = 0.7 + Math.sin(t * 5.0 + sp.phase) * 0.35;
        sp.mesh.scale.setScalar(s);
      }
    }

    // 2. Bäckerei- & Cottage-Schornstein-Rauch-Kugeln (sanft aufsteigend & verwehend)
    for (const p of this.smokePuffs) {
      const cycle = (t * 0.14 + p.phase) % 1;
      const scaleMul = p.scaleMul || 1.0;
      const rise = p.rise || 2.55;
      const maxOp = p.maxOpacity || 0.72;
      const windX = Math.sin(t * 0.9 + p.phase * 5) * 0.18 + cycle * 0.55;
      const windZ = Math.cos(t * 0.7 + p.phase * 4) * 0.12 - cycle * 0.22;
      p.mesh.position.set(p.baseX + windX, p.baseY + cycle * rise, p.baseZ + windZ);
      const scale = (0.52 + cycle * 1.45) * scaleMul;
      p.mesh.scale.setScalar(scale);
      const fade = cycle < 0.15 ? cycle / 0.15 : 1 - (cycle - 0.15) / 0.85;
      p.mesh.material.opacity = clamp(fade * maxOp, 0, maxOp);
    }

    // 3. Wuselbach- & Mühlenteich-Strömung, Glitzer, Schilf & Seerosen
    const isWinter = this.currentSeason === 'winter';
    const flowScale = isWinter ? 0.18 : 1.0;
    if (this.creekWaterTex) {
      this.creekWaterTex.offset.y = -(t * 0.16 * flowScale) % 1;
    }
    if (this.valleyWaterTex) {
      this.valleyWaterTex.offset.y = -(t * 0.08 * flowScale) % 1;
      this.valleyWaterTex.offset.x = (t * 0.03 * flowScale) % 1;
    }
    for (const sh of this.creekShimmers) {
      sh.z += sh.speed * safeDt * flowScale;
      if (sh.z > 15.6) sh.z = -13.2;
      sh.mesh.position.set(sh.baseX + Math.sin(t * 1.8 + sh.phase) * 0.08, -0.055, sh.z);
      sh.mesh.material.opacity = 0.22 + (0.5 + 0.5 * Math.sin(t * 3.2 + sh.phase)) * 0.36;
    }
    for (const vsh of this.valleyWaterShimmers) {
      vsh.mesh.position.x = vsh.baseX + Math.sin(t * 0.9 + vsh.phase) * 0.24 * flowScale;
      vsh.mesh.material.opacity = 0.2 + (0.5 + 0.5 * Math.sin(t * 2.4 + vsh.phase)) * 0.34;
    }
    const windStrength = weather === 'rain' || weather === 'storm' ? 0.12 : 0.05;
    for (const reed of this.creekReeds) {
      reed.group.rotation.z = Math.sin(t * 1.7 + reed.phase) * windStrength;
      reed.group.rotation.x = Math.cos(t * 1.3 + reed.phase) * windStrength * 0.6;
    }
    for (const reed of this.valleyReeds) {
      reed.group.rotation.z = Math.sin(t * 1.55 + reed.phase) * windStrength * 1.1;
      reed.group.rotation.x = Math.cos(t * 1.2 + reed.phase) * windStrength * 0.6;
    }
    for (const pad of this.lilyPads) {
      pad.group.position.y = pad.baseY + Math.sin(t * 1.9 + pad.phase) * 0.012;
      pad.group.rotation.z = Math.sin(t * 1.3 + pad.phase) * 0.04;
    }

    // 4. Abendliche Laternen, Brücken-Lichterkette & Hausfenster (ohne light.visible-Toggeln -> 0 Shader-Recompiles!)
    for (const lan of this.lanterns) {
      const flicker = 0.94 + Math.sin(t * 4.5 + lan.phase) * 0.06;
      lan.glassMat.emissiveIntensity = 0.2 + eveningFactor * 1.85 * flicker;
      lan.haloMat.opacity = eveningFactor * 0.78 * flicker;
      if (lan.light) {
        lan.light.intensity = eveningFactor * 2.1 * flicker;
      }
    }
    for (const b of this.bridgeBulbs) {
      const twinkle = 0.88 + Math.sin(t * 3.2 + b.phase) * 0.12;
      b.mat.emissiveIntensity = 0.12 + eveningFactor * 1.7 * twinkle;
      b.haloMat.opacity = eveningFactor * 0.68 * twinkle;
    }
    if (this.bridgeLight) {
      this.bridgeLight.intensity = this.activeHouseId !== 'home' ? 0 : eveningFactor * 1.75;
    }
    for (const win of this.eveningWindows) {
      win.mat.emissiveIntensity = lerp(win.baseIntensity, win.maxIntensity, eveningFactor);
    }

    // Im Küsten-Villa-Modus: sanftes Meeresglitzern, schaukelnde Segelboote & warmes Leuchtturm-Signal (0 Stadt-CPU!)
    if (this.activeHouseId === 'coastalVilla') {
      if (this.coastalWaterTex) {
        this.coastalWaterTex.offset.x = (t * 0.035) % 1;
        this.coastalWaterTex.offset.y = -(t * 0.022) % 1;
      }
      for (const b of this.coastalBoats) {
        b.group.position.y = b.baseY + Math.sin(t * 1.45 + b.phase) * 0.055;
        b.group.rotation.z = Math.sin(t * 1.2 + b.phase) * 0.06;
        b.group.rotation.x = Math.cos(t * 0.95 + b.phase) * 0.035;
      }
      for (const wf of this.coastalWaveFoams) {
        const wave = Math.sin(t * 1.6 + wf.phase);
        wf.mesh.material.opacity = 0.44 + (0.5 + 0.5 * wave) * 0.28;
      }
      const beaconPulse = 0.92 + Math.sin(t * 2.2) * 0.14;
      const beaconBoost = 1.0 + eveningFactor * 0.65;
      if (this.coastalBeaconGlassMat) {
        this.coastalBeaconGlassMat.emissiveIntensity = 1.35 * beaconBoost * beaconPulse;
      }
      if (this.coastalBeaconHaloMat) {
        this.coastalBeaconHaloMat.opacity = clamp(0.45 + eveningFactor * 0.42, 0.35, 0.92) * beaconPulse;
      }
      return;
    }

    // Im Wald-Blockhaus-Modus sind Stadt-NPCs, Autos & Saison-Szenen ausgeblendet -> 0 unnötige CPU-Arbeit!
    if (this.activeHouseId === 'forestCabin') {
      return;
    }

    // 5. Stop-Motion-Figuren, Fahrzeuge, Regenschirme & lebendige Stadt-Ereignisse synchronisieren
    const umbrellaActive =
      Boolean(neighborhoodState?.umbrellaActive) || weather === 'rain' || weather === 'storm';

    if (neighborhoodState) {
      const visitorsSrc =
        neighborhoodState.visitors || neighborhoodState.kids || neighborhoodState.children || null;
      const npcsSrc =
        neighborhoodState.strollers ||
        neighborhoodState.walkers ||
        neighborhoodState.npcs ||
        neighborhoodState.villagers ||
        null;
      const vehiclesSrc = neighborhoodState.vehicles || null;

      // 3 Kinder (mina, leo, tobi)
      for (const [id, rig] of this.childrenMap.entries()) {
        const data =
          this._findEntry(visitorsSrc, id) ||
          this._findEntry(npcsSrc, id) ||
          neighborhoodState[id] ||
          null;
        if (visitorsSrc && !data) {
          // Wenn State eine aktive Besucher-Liste führt und das Kind nicht darin steht -> ausblenden
          rig.group.visible = false;
        } else {
          this._syncPegDoll(rig, data, safeDt, t, true, umbrellaActive);
        }
      }

      // Briefträger Opa Emil
      const mailData =
        neighborhoodState.mailman ||
        this._findEntry(npcsSrc, 'mailman') ||
        this._findEntry(visitorsSrc, 'mailman') ||
        null;
      if (mailData) {
        this._syncPegDoll(this.mailmanRig, mailData, safeDt, t, false, umbrellaActive);
      } else if ('mailman' in neighborhoodState || npcsSrc) {
        this.mailmanRig.group.visible = false;
      }

      // Spaziergänger (clara, otto, bruno, bella, liesl)
      for (const [id, rig] of this.strollersMap.entries()) {
        const data =
          this._findEntry(npcsSrc, id) ||
          this._findEntry(visitorsSrc, id) ||
          neighborhoodState[id] ||
          null;
        if (npcsSrc && !data) {
          rig.group.visible = false;
        } else {
          this._syncPegDoll(rig, data, safeDt, t, false, umbrellaActive);
        }
      }

      // Pastell-Fahrrad & Mini-Dorfauto „Knutschkugel“
      const bikeData =
        neighborhoodState.bike ||
        this._findEntry(vehiclesSrc, 'bike') ||
        null;
      this._syncVehicle(this.bikeRig, bikeData, safeDt, t, eveningFactor, false);

      const carData =
        neighborhoodState.car ||
        this._findEntry(vehiclesSrc, 'car') ||
        null;
      this._syncVehicle(this.carRig, carData, safeDt, t, eveningFactor, true);

      // Lebendige Stadt-Ereignisse & Jahreszeiten-Szenen
      this._syncRoofBird(neighborhoodState.roofBird, safeDt, t);
      this._syncStrayCat(neighborhoodState.strayCat, safeDt, t);
      this._syncDogWalker(neighborhoodState.dogWalker, safeDt, t, umbrellaActive);
      this._syncSeasonalTownScenes(neighborhoodState.seasonScene, safeDt, t, eveningFactor);
    } else {
      // Sanfter autonomer Cozy-Fallback, falls neighborhoodState (noch) null/undefined ist
      for (const rig of this.childrenMap.values()) {
        this._syncPegDoll(rig, null, safeDt, t, true, umbrellaActive);
      }
      this._syncPegDoll(this.mailmanRig, null, safeDt, t, false, umbrellaActive);
      this._syncPegDoll(
        this.strollersMap.get('otto'),
        { x: -7.8, z: 5.98, rotY: 0, state: 'sitting', visible: true },
        safeDt,
        t,
        false,
        umbrellaActive
      );
      this._syncPegDoll(this.strollersMap.get('clara'), null, safeDt, t, false, umbrellaActive);

      // Sanfte Ambient-Fahrt auf der Schnurr-Allee
      const bikeX = -26 + ((t * 2.2) % 58);
      this._syncVehicle(
        this.bikeRig,
        { x: bikeX, z: 8.35, dir: 1, speed: 2.2, visible: true },
        safeDt,
        t,
        eveningFactor,
        false
      );
      const carX = 32 - ((t * 3.1) % 62);
      this._syncVehicle(
        this.carRig,
        { x: carX, z: 10.15, dir: -1, speed: 3.1, visible: true },
        safeDt,
        t,
        eveningFactor,
        true
      );

      this._syncRoofBird(null, safeDt, t);
      this._syncStrayCat(null, safeDt, t);
      this._syncDogWalker(null, safeDt, t, umbrellaActive);
      this._syncSeasonalTownScenes(null, safeDt, t, eveningFactor);
    }
  }

  getInteractables() {
    const list = [];
    if (this.mailboxGroup && this._isHierarchyVisible(this.mailboxGroup)) {
      list.push(this.mailboxGroup);
    }
    if (this.bakeryGroup && this._isHierarchyVisible(this.bakeryGroup)) {
      list.push(this.bakeryGroup);
    }
    if (this.iceCreamGroup && this._isHierarchyVisible(this.iceCreamGroup)) {
      list.push(this.iceCreamGroup);
    }
    if (this.blumenLieslGroup && this._isHierarchyVisible(this.blumenLieslGroup)) {
      list.push(this.blumenLieslGroup);
    }
    for (const rig of this.childrenMap.values()) {
      if (rig && rig.group && this._isHierarchyVisible(rig.group)) {
        list.push(rig.group);
      }
    }
    if (this.roofBirdRig && this.roofBirdRig.group && this._isHierarchyVisible(this.roofBirdRig.group)) {
      list.push(this.roofBirdRig.group);
    }
    if (this.strayCatRig && this.strayCatRig.group && this._isHierarchyVisible(this.strayCatRig.group)) {
      list.push(this.strayCatRig.group);
    }
    if (
      this.dogWalkerRig &&
      this.dogWalkerRig.group &&
      this._isHierarchyVisible(this.dogWalkerRig.group) &&
      this.dogWalkerRig.dogGroup
    ) {
      list.push(this.dogWalkerRig.dogGroup);
    }
    return list;
  }

  getHoverTargets() {
    const targets = [];
    for (const obj of this.hoverStaticTargets) {
      if (obj && this._isHierarchyVisible(obj)) {
        targets.push(obj);
      }
    }
    for (const rig of this.childrenMap.values()) {
      if (rig && rig.group && this._isHierarchyVisible(rig.group)) {
        targets.push(rig.group);
      }
    }
    if (this.mailmanRig && this.mailmanRig.group && this._isHierarchyVisible(this.mailmanRig.group)) {
      targets.push(this.mailmanRig.group);
    }
    for (const rig of this.strollersMap.values()) {
      if (rig && rig.group && this._isHierarchyVisible(rig.group)) {
        targets.push(rig.group);
      }
    }
    if (this.roofBirdRig && this.roofBirdRig.group && this._isHierarchyVisible(this.roofBirdRig.group)) {
      targets.push(this.roofBirdRig.group);
    }
    if (this.strayCatRig && this.strayCatRig.group && this._isHierarchyVisible(this.strayCatRig.group)) {
      targets.push(this.strayCatRig.group);
    }
    if (this.dogWalkerRig && this.dogWalkerRig.group && this._isHierarchyVisible(this.dogWalkerRig.group)) {
      if (this.dogWalkerRig.walkerRig?.group) targets.push(this.dogWalkerRig.walkerRig.group);
      if (this.dogWalkerRig.dogGroup) targets.push(this.dogWalkerRig.dogGroup);
    }
    return targets;
  }

  triggerMailboxOpen() {
    this._mailboxOpenTimer = 0.85;
  }

  /**
   * Passt Wiesen, Bäume, Hecken & Bach der Schnurr-Allee harmonisch an die 4 Jahreszeiten an.
   */
  setSeason(season) {
    const valid =
      season === 'spring' || season === 'summer' || season === 'autumn' || season === 'winter'
        ? season
        : 'spring';
    this.currentSeason = valid;

    const presets = {
      spring: {
        meadow: '#86c064',
        meadowEmissive: '#182a0f',
        meadowEmissiveInt: 0.05,
        leafGreen: '#6eb054',
        leafLight: '#8dc966',
        leafDeep: '#528a48',
        leafEmissive: '#14260e',
        leafEmissiveInt: 0.05,
        cherryPink: '#f6bfd0',
        cherryLight: '#fbd5e1',
        cherryEmissive: '#381822',
        cherryEmissiveInt: 0.06,
        creekTint: '#ffffff',
        creekEmissive: '#164d5e',
        creekEmissiveInt: 0.2
      },
      summer: {
        meadow: '#6ea84e',
        meadowEmissive: '#14240c',
        meadowEmissiveInt: 0.05,
        leafGreen: '#549642',
        leafLight: '#74b856',
        leafDeep: '#3f7838',
        leafEmissive: '#10210a',
        leafEmissiveInt: 0.05,
        cherryPink: '#7ab862',
        cherryLight: '#94cc76',
        cherryEmissive: '#14260e',
        cherryEmissiveInt: 0.05,
        creekTint: '#e8fbff',
        creekEmissive: '#135269',
        creekEmissiveInt: 0.24
      },
      autumn: {
        meadow: '#a39c4e',
        meadowEmissive: '#2c230d',
        meadowEmissiveInt: 0.07,
        leafGreen: '#d4822e',
        leafLight: '#e6b33c',
        leafDeep: '#b54e2a',
        leafEmissive: '#381a07',
        leafEmissiveInt: 0.09,
        cherryPink: '#e08d3c',
        cherryLight: '#f0bc52',
        cherryEmissive: '#361b08',
        cherryEmissiveInt: 0.08,
        creekTint: '#d8eef2',
        creekEmissive: '#1a4250',
        creekEmissiveInt: 0.18
      },
      winter: {
        meadow: '#ebf3fb',
        meadowEmissive: '#bed5ef',
        meadowEmissiveInt: 0.17,
        leafGreen: '#e5eff8',
        leafLight: '#f2f7fc',
        leafDeep: '#c9dbea',
        leafEmissive: '#b4cde8',
        leafEmissiveInt: 0.15,
        cherryPink: '#e5eff8',
        cherryLight: '#f3f8fd',
        cherryEmissive: '#b6d0ea',
        cherryEmissiveInt: 0.16,
        creekTint: '#d8f3ff',
        creekEmissive: '#64a2c4',
        creekEmissiveInt: 0.28
      }
    };

    const p = presets[valid];
    const m = this.sharedMaterials;
    if (!m) return;

    const applyColor = (mat, hex, emHex, emInt) => {
      if (!mat) return;
      mat.color.set(hex);
      if (mat.emissive) {
        mat.emissive.set(emHex);
        mat.emissiveIntensity = emInt;
      }
      mat.needsUpdate = true;
    };

    applyColor(m.meadow, p.meadow, p.meadowEmissive, p.meadowEmissiveInt);
    applyColor(m.grass, p.meadow, p.meadowEmissive, p.meadowEmissiveInt);
    applyColor(m.leafGreen, p.leafGreen, p.leafEmissive, p.leafEmissiveInt);
    applyColor(m.leafLight, p.leafLight, p.leafEmissive, p.leafEmissiveInt);
    applyColor(m.leafDeep, p.leafDeep, p.leafEmissive, p.leafEmissiveInt);
    applyColor(m.cherryPink, p.cherryPink, p.cherryEmissive, p.cherryEmissiveInt);
    applyColor(m.cherryLight, p.cherryLight, p.cherryEmissive, p.cherryEmissiveInt);

    if (this.creekWaterMat) {
      this.creekWaterMat.color.set(p.creekTint);
      if (this.creekWaterMat.emissive) {
        this.creekWaterMat.emissive.set(p.creekEmissive);
        this.creekWaterMat.emissiveIntensity = p.creekEmissiveInt;
      }
      this.creekWaterMat.needsUpdate = true;
    }

    const showLilies = valid !== 'winter';
    for (const pad of this.lilyPads) {
      if (pad && pad.group) {
        pad.group.visible = showLilies;
      }
    }

    // Ruhige Wiesen-Landschaft harmonisch an die 4 Jahreszeiten anpassen
    const valleyPresets = {
      spring: {
        hillNear: ['#86bf61', '#92c76b'],
        hillMid: ['#7ca97c'],
        pineDark: '#4c7f52',
        pineLight: '#609460',
        waterTint: '#6ad2e2',
        waterEm: '#1b667a',
        waterEmInt: 0.22
      },
      summer: {
        hillNear: ['#6ea84e', '#7ab558'],
        hillMid: ['#699c6e'],
        pineDark: '#3f7247',
        pineLight: '#528754',
        waterTint: '#59cde0',
        waterEm: '#13576e',
        waterEmInt: 0.25
      },
      autumn: {
        hillNear: ['#a89a4e', '#b6a354'],
        hillMid: ['#9e8756'],
        pineDark: '#5b6e44',
        pineLight: '#7b8248',
        waterTint: '#68b2c0',
        waterEm: '#1b4754',
        waterEmInt: 0.18
      },
      winter: {
        hillNear: ['#ebf3fc', '#f2f7fd'],
        hillMid: ['#dae8f5'],
        pineDark: '#5d7e82',
        pineLight: '#76979b',
        waterTint: '#b8e7f7',
        waterEm: '#6ca8cc',
        waterEmInt: 0.3
      }
    };
    const vp = valleyPresets[valid];
    const vm = this.valleySeasonMats;
    if (vm) {
      for (let i = 0; i < vm.hillNear.length; i++) {
        vm.hillNear[i].color.set(vp.hillNear[i % vp.hillNear.length]);
      }
      for (let i = 0; i < vm.hillMid.length; i++) {
        vm.hillMid[i].color.set(vp.hillMid[i % vp.hillMid.length]);
      }
      if (vm.pineDark) vm.pineDark.color.set(vp.pineDark);
      if (vm.pineLight) vm.pineLight.color.set(vp.pineLight);
    }

    if (this.valleyWaterMat) {
      this.valleyWaterMat.color.set(vp.waterTint);
      if (this.valleyWaterMat.emissive) {
        this.valleyWaterMat.emissive.set(vp.waterEm);
        this.valleyWaterMat.emissiveIntensity = vp.waterEmInt;
      }
      this.valleyWaterMat.roughness = valid === 'winter' ? 0.18 : 0.14;
      this.valleyWaterMat.needsUpdate = true;
    }

    const isWinter = valid === 'winter';
    for (const sn of this.winterSnowMeshes) {
      if (sn) sn.visible = isWinter;
    }

    if (this.winterTownGroup) this.winterTownGroup.visible = valid === 'winter';
    if (this.springTownGroup) this.springTownGroup.visible = valid === 'spring';
    if (this.summerTownGroup) this.summerTownGroup.visible = valid === 'summer';
    if (this.autumnTownGroup) this.autumnTownGroup.visible = valid === 'autumn';
  }

  dispose() {
    const geometries = new Set();
    const materials = new Set();

    this.root.traverse((child) => {
      if (child.isMesh || child.isSprite) {
        if (child.geometry) geometries.add(child.geometry);
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const m of mats) {
          if (m) materials.add(m);
        }
      }
    });

    for (const p of this.smokePuffs) {
      if (p.mesh) {
        if (p.mesh.parent) p.mesh.parent.remove(p.mesh);
        if (p.mesh.geometry) geometries.add(p.mesh.geometry);
        if (p.mesh.material) materials.add(p.mesh.material);
      }
    }

    if (this.root.parent) {
      this.root.parent.remove(this.root);
    }

    for (const geo of geometries) geo.dispose();
    for (const mat of materials) mat.dispose();
    for (const tex of this.ownedTextures) {
      if (tex && typeof tex.dispose === 'function') tex.dispose();
    }

    this.ownedTextures.length = 0;
    this.smokePuffs.length = 0;
    this.creekShimmers.length = 0;
    this.creekReeds.length = 0;
    this.lilyPads.length = 0;
    this.bridgeBulbs.length = 0;
    this.lanterns.length = 0;
    this.eveningWindows.length = 0;
    this.mailboxSparkles.length = 0;
    this.hoverStaticTargets.length = 0;
    this.valleyWaterShimmers.length = 0;
    this.valleyReeds.length = 0;
    this.winterSnowMeshes.length = 0;
    this.interactables.length = 0;
    this.winterTownKids.length = 0;
    this.seasonTownSnowballs.length = 0;
    this.springFlowerStands.length = 0;
    this.summerPinwheels.length = 0;
    this.autumnRustleLeaves.length = 0;
    this.autumnLanterns.length = 0;
    this.valleyCottageGroups.length = 0;
    this.coastalBoats.length = 0;
    this.coastalWaveFoams.length = 0;
    if (this.umbrellaShared?.canopyMats) {
      this.umbrellaShared.canopyMats.clear();
    }
    this.childrenMap.clear();
    this.strollersMap.clear();
  }
}
