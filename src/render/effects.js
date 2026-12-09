// Visuelle Juice-Effekte, Welt-Atmosphäre, 3D-Spielzeuge & Schätze für „Schnurr & Wusel“

import * as THREE from '../../vendor/three.module.min.js';
import { ROOMS } from '../data/catalog.js';

function toVec3(pos, target = new THREE.Vector3()) {
  if (!pos) return target.set(0, 0, 0);
  if (Array.isArray(pos)) {
    return target.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
  }
  return target.set(pos.x || 0, pos.y || 0, pos.z || 0);
}

function makeCanvasTexture(size, drawFn) {
  if (typeof document === 'undefined') {
    const tex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    tex.needsUpdate = true;
    return tex;
  }
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createHeartTexture() {
  return makeCanvasTexture(128, (ctx, s) => {
    const cx = s * 0.5;
    const cy = s * 0.54;
    ctx.clearRect(0, 0, s, s);

    // Weicher äußerer Schein
    const glow = ctx.createRadialGradient(cx, cy, s * 0.08, cx, cy, s * 0.46);
    glow.addColorStop(0, 'rgba(255, 110, 140, 0.35)');
    glow.addColorStop(1, 'rgba(255, 110, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, s, s);

    // Gestochen scharfes, pummeliges süßes Herz
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.27);
    ctx.bezierCurveTo(-s * 0.42, s * 0.02, -s * 0.40, -s * 0.34, -s * 0.16, -s * 0.34);
    ctx.bezierCurveTo(-s * 0.04, -s * 0.34, 0, -s * 0.22, 0, -s * 0.17);
    ctx.bezierCurveTo(0, -s * 0.22, s * 0.04, -s * 0.34, s * 0.16, -s * 0.34);
    ctx.bezierCurveTo(s * 0.40, -s * 0.34, s * 0.42, s * 0.02, 0, s * 0.27);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, -s * 0.34, 0, s * 0.28);
    grad.addColorStop(0, '#ff85a2');
    grad.addColorStop(0.55, '#f25777');
    grad.addColorStop(1, '#d93b5c');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 240, 245, 0.85)';
    ctx.stroke();

    // Kleiner Glanzpunkt oben links
    ctx.beginPath();
    ctx.ellipse(-s * 0.14, -s * 0.16, s * 0.075, s * 0.045, -0.55, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fill();
    ctx.restore();
  });
}

function createSparkleTexture() {
  return makeCanvasTexture(128, (ctx, s) => {
    const c = s * 0.5;
    ctx.clearRect(0, 0, s, s);

    const glow = ctx.createRadialGradient(c, c, 2, c, c, s * 0.46);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(0.35, 'rgba(255, 245, 200, 0.55)');
    glow.addColorStop(1, 'rgba(255, 245, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, s, s);

    // 4-zackiger Glitzerstern
    ctx.beginPath();
    const outer = s * 0.43;
    const inner = s * 0.10;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 4;
      const x = c + Math.cos(a) * r;
      const y = c + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });
}

function createDustTexture() {
  return makeCanvasTexture(128, (ctx, s) => {
    const c = s * 0.5;
    ctx.clearRect(0, 0, s, s);
    const puffs = [
      { x: c - 14, y: c + 4, r: 26 },
      { x: c + 14, y: c + 6, r: 24 },
      { x: c, y: c - 10, r: 28 },
      { x: c, y: c + 4, r: 30 }
    ];
    for (const p of puffs) {
      const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r);
      g.addColorStop(0, 'rgba(255, 248, 236, 0.92)');
      g.addColorStop(0.65, 'rgba(242, 231, 214, 0.65)');
      g.addColorStop(1, 'rgba(242, 231, 214, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createGlyphTexture(glyph, fillColor, strokeColor) {
  return makeCanvasTexture(128, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    ctx.font = 'bold 82px "Quicksand", "Nunito", "Rounded Mplus 1c", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 12;
    ctx.strokeStyle = strokeColor;
    ctx.strokeText(glyph, s * 0.5, s * 0.54);
    ctx.fillStyle = fillColor;
    ctx.fillText(glyph, s * 0.5, s * 0.54);
  });
}

function createGlowTexture(innerRgba, midRgba) {
  return makeCanvasTexture(128, (ctx, s) => {
    const c = s * 0.5;
    const g = ctx.createRadialGradient(c, c, 2, c, c, s * 0.48);
    g.addColorStop(0, innerRgba);
    g.addColorStop(0.4, midRgba);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

function createCoinFaceTexture() {
  return makeCanvasTexture(128, (ctx, s) => {
    const c = s * 0.5;
    ctx.clearRect(0, 0, s, s);

    // Edler warmer Gold-Verlauf
    const grad = ctx.createRadialGradient(c - 12, c - 14, 4, c, c, c);
    grad.addColorStop(0, '#fff2b0');
    grad.addColorStop(0.45, '#f6c84c');
    grad.addColorStop(0.84, '#d99824');
    grad.addColorStop(1, '#b87612');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c, c, c, 0, Math.PI * 2);
    ctx.fill();

    // Erhabener glänzender Münzrand + dunklere Prägekante
    ctx.strokeStyle = '#9e620c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(c, c, c - 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 249, 214, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(c, c, c - 13, 0, Math.PI * 2);
    ctx.stroke();

    // Geprägtes dunkleres Gold-Pfoten-Relief in der Mitte
    ctx.save();
    ctx.translate(c, c + 4);
    ctx.fillStyle = '#9c6010';
    ctx.beginPath();
    ctx.ellipse(0, 9, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    const toes = [
      [-18, -9, 6.5, 8.5, -0.35],
      [-6.5, -18, 6.5, 8.8, -0.12],
      [6.5, -18, 6.5, 8.8, 0.12],
      [18, -9, 6.5, 8.5, 0.35]
    ];
    for (const [tx, ty, rx, ry, rot] of toes) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  });
}

function createBallTexture() {
  return makeCanvasTexture(256, (ctx, s) => {
    // Verspielter bunter Streifen- & Punkteball
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(0, 0, s, s);

    ctx.fillStyle = '#ef6b6b';
    ctx.fillRect(0, 0, s, s * 0.28);

    ctx.fillStyle = '#5bb8a6';
    ctx.fillRect(0, s * 0.72, s, s * 0.28);

    // Goldene Punkte auf dem Mittelstreifen
    ctx.fillStyle = '#f5c249';
    for (let i = 0; i < 6; i++) {
      const x = (i + 0.5) * (s / 6);
      ctx.beginPath();
      ctx.arc(x, s * 0.5, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createPetalTexture() {
  return makeCanvasTexture(128, (ctx, s) => {
    const c = s * 0.5;
    ctx.clearRect(0, 0, s, s);
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(-0.25);

    const grad = ctx.createRadialGradient(-6, -10, 4, 0, 0, s * 0.38);
    grad.addColorStop(0, '#fff9fb');
    grad.addColorStop(0.55, '#ffd0e0');
    grad.addColorStop(1, '#f59cb9');

    ctx.beginPath();
    ctx.moveTo(0, s * 0.34);
    ctx.bezierCurveTo(-s * 0.28, s * 0.14, -s * 0.26, -s * 0.28, -s * 0.05, -s * 0.34);
    ctx.quadraticCurveTo(0, -s * 0.25, s * 0.05, -s * 0.34);
    ctx.bezierCurveTo(s * 0.26, -s * 0.28, s * 0.28, s * 0.14, 0, s * 0.34);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  });
}

function createLeafTexture() {
  return makeCanvasTexture(128, (ctx, s) => {
    const c = s * 0.5;
    ctx.clearRect(0, 0, s, s);
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(-0.2);

    // Haptisches, knuffiges Stop-Motion-Herbstblatt (weiß-hell als Basis für kräftiges Farbtinting)
    const grad = ctx.createLinearGradient(0, -s * 0.38, 0, s * 0.38);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.6, '#f2e8dc');
    grad.addColorStop(1, '#d9c7b4');

    ctx.beginPath();
    ctx.moveTo(0, -s * 0.38);
    ctx.bezierCurveTo(s * 0.34, -s * 0.22, s * 0.36, s * 0.18, 0, s * 0.36);
    ctx.bezierCurveTo(-s * 0.36, s * 0.18, -s * 0.34, -s * 0.22, 0, -s * 0.38);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Zarte Blattader & Stielchen
    ctx.strokeStyle = 'rgba(110, 62, 24, 0.36)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.28);
    ctx.lineTo(0, s * 0.44);
    ctx.moveTo(0, -s * 0.06);
    ctx.lineTo(s * 0.14, -s * 0.16);
    ctx.moveTo(0, 0.06 * s);
    ctx.lineTo(-s * 0.15, -s * 0.04);
    ctx.stroke();
    ctx.restore();
  });
}

function createSnowflakeTexture() {
  return makeCanvasTexture(128, (ctx, s) => {
    const c = s * 0.5;
    ctx.clearRect(0, 0, s, s);

    // Flauschiger Schneeflocken-Halo
    const glow = ctx.createRadialGradient(c, c, 2, c, c, s * 0.46);
    glow.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    glow.addColorStop(0.42, 'rgba(236, 247, 255, 0.78)');
    glow.addColorStop(0.76, 'rgba(210, 232, 255, 0.24)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, s, s);

    // Sanfter 6-strahliger Schneekristall
    ctx.save();
    ctx.translate(c, c);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dx * s * 0.32, dy * s * 0.32);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function resolveFloorY(pos) {
  if (pos && pos.y > 6.6) {
    return ROOMS.bedroom ? ROOMS.bedroom.floorY : 8.35;
  }
  if (pos && pos.y > 2.6) {
    return ROOMS.loft ? ROOMS.loft.floorY : 4.35;
  }
  return 0;
}

export class EffectsManager {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'effects-root';
    this.scene.add(this.root);

    // Gemeinsame Texturen & Geometrien
    this.currentSeason = 'spring';
    this.textures = {
      heart: createHeartTexture(),
      sparkle: createSparkleTexture(),
      dust: createDustTexture(),
      zzz: createGlyphTexture('Z', '#d8d4ff', '#6a639c'),
      note: createGlyphTexture('♪', '#ffd46b', '#b85b74'),
      glowWarm: createGlowTexture('rgba(255, 245, 190, 0.95)', 'rgba(255, 224, 120, 0.4)'),
      glowFirefly: createGlowTexture('rgba(248, 255, 175, 1.0)', 'rgba(182, 245, 84, 0.45)'),
      glowLaser: createGlowTexture('rgba(255, 235, 235, 1.0)', 'rgba(255, 42, 60, 0.65)'),
      ball: createBallTexture(),
      coinFace: createCoinFaceTexture(),
      petal: createPetalTexture(),
      leaf: createLeafTexture(),
      snowflake: createSnowflakeTexture()
    };

    // Edle, zierliche 3D-Pfoten-Taler (Radius 0.085, glänzender Goldrand + geprägtes Pfoten-Relief)
    this._coinGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.022, 20);
    this._coinGeo.rotateX(Math.PI / 2);
    const coinRimMat = new THREE.MeshStandardMaterial({
      color: 0xffd75e,
      emissive: 0x7a4e08,
      emissiveIntensity: 0.32,
      metalness: 0.72,
      roughness: 0.2
    });
    const coinFaceMat = new THREE.MeshStandardMaterial({
      map: this.textures.coinFace,
      emissive: 0x5c3906,
      emissiveIntensity: 0.28,
      metalness: 0.58,
      roughness: 0.24
    });
    this._coinMat = [coinRimMat, coinFaceMat, coinFaceMat];

    this._crumbGeo = new THREE.DodecahedronGeometry(0.045, 0);
    this._crumbMats = [
      new THREE.MeshStandardMaterial({ color: 0xc88446, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0xe3a968, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0xa66530, roughness: 0.9 })
    ];

    // Schillernde 3D-Seifenblasen-Geometrie & kleiner Glanzpunkt
    this._soapBubbleGeo = new THREE.SphereGeometry(1, 18, 14);
    this._soapBubbleHighlightGeo = new THREE.SphereGeometry(0.24, 8, 6);
    this._soapBubbleHighlightMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });

    // Bunte 3D-Konfetti-Schnipsel-Geometrie
    this._confettiGeo = new THREE.PlaneGeometry(0.11, 0.068);

    // 1) 3D-Partikelsystem
    this.particleGroup = new THREE.Group();
    this.particleGroup.name = 'particles';
    this.root.add(this.particleGroup);
    this.particles = [];
    this.maxParticles = 320;

    // 2) Lebendige Welt-Atmosphäre
    this.butterflies = [];
    this._initButterflies();

    // 2a) Event: 5 glitzernde goldene 3D-Schmetterlinge (initial unsichtbar)
    this.goldenButterflies = [];
    this._goldenButterfliesActive = false;
    this._goldenSparkleTimer = 0;
    this._initGoldenButterflies();

    this.fireflies = [];
    this._initFireflies();

    this.rain = null;
    this._initRain();

    // 3D-Gewitterblitze hoch am Himmel
    this.lightningGroup = new THREE.Group();
    this.lightningGroup.name = 'storm-lightning';
    this.root.add(this.lightningGroup);
    this.lightningBolts = [];

    // 3D-Sternschnuppen am fernen Abend-/Nachthimmel
    this.shootingStarGroup = new THREE.Group();
    this.shootingStarGroup.name = 'shooting-stars';
    this.root.add(this.shootingStarGroup);
    this.shootingStars = [];

    this.sunDust = [];
    this._initSunDust();

    // 2b) Saisonale Natur-Atmosphäre (Blütenblätter, Sommer-Glitzerchen, Herbstlaub, Winter-Schneefall)
    this.springPetals = [];
    this._initSpringPetals();

    this.summerGlints = [];
    this._initSummerGlints();

    this.autumnLeaves = [];
    this._initAutumnLeaves();

    this.snowfall = null;
    this._initSnowfall();

    // 3) Interaktive 3D-Spielzeuge
    this._initRibbon();
    this._initBall();
    this.treats = [];
    this._treatCounter = 0;
    this._initLaser();

    // 4) Einsammelbare Schätze
    this.treasureGroup = new THREE.Group();
    this.treasureGroup.name = 'treasures';
    this.root.add(this.treasureGroup);
    this.treasureMeshes = new Map();

    this.setSeason('spring');
  }

  /**
   * Steuert die saisonale Natur-Atmosphäre (`spring`, `summer`, `autumn`, `winter`).
   */
  setSeason(season) {
    const valid =
      season === 'spring' || season === 'summer' || season === 'autumn' || season === 'winter'
        ? season
        : 'spring';
    this.currentSeason = valid;

    if (this.springPetalGroup) {
      this.springPetalGroup.visible = valid === 'spring';
    }
    if (this.autumnLeafGroup) {
      this.autumnLeafGroup.visible = valid === 'autumn';
    }
    if (this.summerGlintGroup && valid !== 'summer') {
      this.summerGlintGroup.visible = false;
    }
    if (this.snowfall && valid !== 'winter') {
      this.snowfall.opacity = 0;
      this.snowfall.points.visible = false;
    }
    if (this.rain && valid === 'winter') {
      this.rain.opacity = 0;
      this.rain.lines.visible = false;
    }
    for (let i = 0; i < this.butterflies.length; i++) {
      const bf = this.butterflies[i];
      if (!bf || !bf.group) continue;
      if (valid === 'winter') {
        bf.group.visible = false;
      } else if (valid === 'autumn') {
        bf.group.visible = i < 2;
      } else {
        bf.group.visible = true;
      }
    }
  }

  // ===========================================================================
  // 1. 3D-PARTIKELSYSTEM
  // ===========================================================================

  _trimParticles() {
    while (this.particles.length >= this.maxParticles) {
      const oldest = this.particles.shift();
      this._disposeParticle(oldest);
    }
  }

  _disposeParticle(p) {
    if (!p) return;
    this.particleGroup.remove(p.obj);
    if (p.ownMaterial) {
      if (p.bubbleMat) {
        p.bubbleMat.dispose();
      } else if (p.obj.material) {
        p.obj.material.dispose();
      }
    }
  }

  spawnHearts(pos, count = 4) {
    const base = toVec3(pos);
    const tints = [0xffffff, 0xffd2de, 0xffb3c6, 0xffdde5];

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const mat = new THREE.SpriteMaterial({
        map: this.textures.heart,
        color: tints[i % tints.length],
        transparent: true,
        opacity: 1,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const size = 0.24 + Math.random() * 0.14;
      sprite.position.set(
        base.x + (Math.random() - 0.5) * 0.45,
        base.y + 0.35 + Math.random() * 0.25,
        base.z + (Math.random() - 0.5) * 0.35
      );
      sprite.scale.set(0.01, 0.01, 1);
      this.particleGroup.add(sprite);

      this.particles.push({
        kind: 'heart',
        obj: sprite,
        ownMaterial: true,
        age: 0,
        life: 1.15 + Math.random() * 0.55,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.22,
          0.65 + Math.random() * 0.35,
          (Math.random() - 0.5) * 0.16
        ),
        baseSize: size,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.25 + Math.random() * 0.2
      });
    }
  }

  spawnSparkles(pos, count = 6, color = '#ffd966') {
    const base = toVec3(pos);
    const tint = new THREE.Color(color);

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const mat = new THREE.SpriteMaterial({
        map: this.textures.sparkle,
        color: tint,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const angle = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.6;
      const spread = 0.45 + Math.random() * 0.65;
      sprite.position.set(
        base.x + (Math.random() - 0.5) * 0.3,
        base.y + 0.25 + Math.random() * 0.35,
        base.z + (Math.random() - 0.5) * 0.3
      );
      const size = 0.22 + Math.random() * 0.22;
      sprite.scale.set(size, size, 1);
      this.particleGroup.add(sprite);

      this.particles.push({
        kind: 'sparkle',
        obj: sprite,
        ownMaterial: true,
        age: 0,
        life: 0.65 + Math.random() * 0.45,
        vel: new THREE.Vector3(
          Math.cos(angle) * spread,
          0.6 + Math.random() * 0.75,
          Math.sin(angle) * spread * 0.7
        ),
        baseSize: size,
        swayPhase: Math.random() * Math.PI * 2
      });
    }
  }

  spawnDust(pos, count = 4) {
    const base = toVec3(pos);

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const mat = new THREE.SpriteMaterial({
        map: this.textures.dust,
        color: 0xfff8ec,
        transparent: true,
        opacity: 0.75,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const size = 0.22 + Math.random() * 0.16;
      sprite.position.set(
        base.x + (Math.random() - 0.5) * 0.3,
        base.y + 0.08 + Math.random() * 0.08,
        base.z + (Math.random() - 0.5) * 0.26
      );
      sprite.scale.set(size * 0.7, size * 0.7, 1);
      this.particleGroup.add(sprite);

      const a = Math.random() * Math.PI * 2;
      const spd = 0.35 + Math.random() * 0.45;
      this.particles.push({
        kind: 'dust',
        obj: sprite,
        ownMaterial: true,
        age: 0,
        life: 0.55 + Math.random() * 0.35,
        vel: new THREE.Vector3(Math.cos(a) * spd, 0.28 + Math.random() * 0.24, Math.sin(a) * spd),
        baseSize: size
      });
    }
  }

  spawnCoins(pos, count = 5) {
    const base = toVec3(pos);
    const floorY = resolveFloorY(base);

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const mesh = new THREE.Mesh(this._coinGeo, this._coinMat);
      // Leicht seitlicher Start- & Flugbogen links/rechts neben dem Tier, damit Münzen nie vor dem Gesicht hängen!
      const side = i % 2 === 0 ? 1 : -1;
      const spreadFrac = count > 1 ? (i / (count - 1)) - 0.5 : 0;
      const startOffsetX = side * (0.34 + Math.random() * 0.14);
      const startOffsetZ = (Math.random() - 0.65) * 0.18;
      mesh.position.set(
        base.x + startOffsetX,
        base.y + 0.38 + Math.random() * 0.12,
        base.z + startOffsetZ
      );
      mesh.rotation.y = Math.random() * Math.PI;
      mesh.rotation.z = side * 0.18;
      this.particleGroup.add(mesh);

      const lateralSpeed = side * (1.05 + Math.abs(spreadFrac) * 0.6 + Math.random() * 0.45);
      const depthSpeed = -0.25 + (Math.random() - 0.5) * 0.48;
      this.particles.push({
        kind: 'coin',
        obj: mesh,
        ownMaterial: false,
        age: 0,
        life: 0.95 + Math.random() * 0.32,
        floorY: floorY + 0.085,
        vel: new THREE.Vector3(lateralSpeed, 2.35 + Math.random() * 0.85, depthSpeed),
        spinSpeed: 9 + Math.random() * 5
      });
    }
  }

  spawnCrumbs(pos, count = 5) {
    const base = toVec3(pos);
    const floorY = resolveFloorY(base);

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const mesh = new THREE.Mesh(
        this._crumbGeo,
        this._crumbMats[i % this._crumbMats.length]
      );
      mesh.position.set(
        base.x + (Math.random() - 0.5) * 0.16,
        base.y + 0.14,
        base.z + (Math.random() - 0.5) * 0.16
      );
      const s = 0.65 + Math.random() * 0.65;
      mesh.scale.setScalar(s);
      this.particleGroup.add(mesh);

      const a = Math.random() * Math.PI * 2;
      const spd = 0.55 + Math.random() * 0.7;
      this.particles.push({
        kind: 'crumb',
        obj: mesh,
        ownMaterial: false,
        age: 0,
        life: 0.65 + Math.random() * 0.3,
        floorY: floorY + 0.03,
        vel: new THREE.Vector3(Math.cos(a) * spd, 1.35 + Math.random() * 0.9, Math.sin(a) * spd),
        baseScale: s
      });
    }
  }

  spawnZzz(pos) {
    this._trimParticles();
    const base = toVec3(pos);
    const mat = new THREE.SpriteMaterial({
      map: this.textures.zzz,
      transparent: true,
      opacity: 0.95,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(
      base.x + (Math.random() - 0.5) * 0.18,
      base.y + 0.45,
      base.z + (Math.random() - 0.5) * 0.15
    );
    sprite.scale.set(0.14, 0.14, 1);
    this.particleGroup.add(sprite);

    this.particles.push({
      kind: 'zzz',
      obj: sprite,
      ownMaterial: true,
      age: 0,
      life: 1.9,
      vel: new THREE.Vector3(0.14, 0.48, 0.04),
      baseSize: 0.32,
      swayPhase: Math.random() * Math.PI * 2
    });
  }

  spawnNote(pos) {
    this._trimParticles();
    const base = toVec3(pos);
    const palette = [0xffd86b, 0xff9ec4, 0x9de3d0, 0xb8c5ff];
    const mat = new THREE.SpriteMaterial({
      map: this.textures.note,
      color: palette[Math.floor(Math.random() * palette.length)],
      transparent: true,
      opacity: 0.98,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(
      base.x + (Math.random() - 0.5) * 0.25,
      base.y + 0.48,
      base.z + (Math.random() - 0.5) * 0.2
    );
    sprite.scale.set(0.24, 0.24, 1);
    this.particleGroup.add(sprite);

    this.particles.push({
      kind: 'note',
      obj: sprite,
      ownMaterial: true,
      age: 0,
      life: 1.45,
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.25, 0.65, (Math.random() - 0.5) * 0.15),
      baseSize: 0.3,
      swayPhase: Math.random() * Math.PI * 2
    });
  }

  /**
   * Lässt bunte wirbelnde Herbstblätter fröhlich aufsteigen und sanft herabsegeln.
   */
  spawnLeaves(pos, count = 12) {
    const base = toVec3(pos);
    const floorY = resolveFloorY(base);
    const palette = [0xf2b838, 0xe87b2c, 0xc94828, 0xf5d04c, 0xd4622a];

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const mat = new THREE.SpriteMaterial({
        map: this.textures.leaf,
        color: palette[i % palette.length],
        transparent: true,
        opacity: 0.96,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const size = 0.2 + Math.random() * 0.15;
      sprite.position.set(
        base.x + (Math.random() - 0.5) * 0.45,
        base.y + 0.18 + Math.random() * 0.28,
        base.z + (Math.random() - 0.5) * 0.45
      );
      sprite.scale.set(size, size, 1);
      mat.rotation = Math.random() * Math.PI * 2;
      this.particleGroup.add(sprite);

      const a = (i / Math.max(1, count)) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
      const spd = 0.85 + Math.random() * 1.15;
      this.particles.push({
        kind: 'leaf',
        obj: sprite,
        ownMaterial: true,
        age: 0,
        life: 1.25 + Math.random() * 0.65,
        floorY: floorY + 0.04,
        vel: new THREE.Vector3(
          Math.cos(a) * spd,
          1.45 + Math.random() * 1.25,
          Math.sin(a) * spd
        ),
        baseSize: size,
        swayPhase: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (2.6 + Math.random() * 3.4)
      });
    }
  }

  /**
   * Erzeugt eine flauschige weiße Schneeflocken- & Schneestaub-Wolke (z. B. beim Sprung in den Schneehaufen!).
   */
  spawnSnowPuff(pos, count = 12) {
    const base = toVec3(pos);
    const floorY = resolveFloorY(base);
    const palette = [0xffffff, 0xeef7ff, 0xdceeff];

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const useFlake = i % 2 === 0;
      const mat = new THREE.SpriteMaterial({
        map: useFlake ? this.textures.snowflake : this.textures.dust,
        color: palette[i % palette.length],
        transparent: true,
        opacity: useFlake ? 0.96 : 0.82,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const size = (useFlake ? 0.18 : 0.26) + Math.random() * 0.16;
      sprite.position.set(
        base.x + (Math.random() - 0.5) * 0.42,
        base.y + 0.16 + Math.random() * 0.24,
        base.z + (Math.random() - 0.5) * 0.42
      );
      sprite.scale.set(size * 0.75, size * 0.75, 1);
      mat.rotation = Math.random() * Math.PI * 2;
      this.particleGroup.add(sprite);

      const a = (i / Math.max(1, count)) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
      const spd = 0.75 + Math.random() * 1.05;
      this.particles.push({
        kind: 'snowpuff',
        obj: sprite,
        ownMaterial: true,
        age: 0,
        life: 0.9 + Math.random() * 0.55,
        floorY: floorY + 0.04,
        vel: new THREE.Vector3(
          Math.cos(a) * spd,
          1.15 + Math.random() * 1.05,
          Math.sin(a) * spd
        ),
        baseSize: size,
        swayPhase: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.4 + Math.random() * 2.0),
        isFlake: useFlake
      });
    }
  }

  /**
   * Schillernde, halbtransparente pastellfarbene 3D-Seifenblasen (schweben 3–5s und platzen sanft!).
   */
  spawnSoapBubbles(pos, count = 8) {
    const base = toVec3(pos);
    const pastelTints = [0xffd8ee, 0xc9f3ff, 0xe4d6ff, 0xcfffe6, 0xfff0c9];
    const emissiveTints = [0xffa6d8, 0x8ae0ff, 0xc4a8ff, 0x8ef5c8, 0xffdb8a];

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const idx = i % pastelTints.length;
      const mat = new THREE.MeshPhysicalMaterial({
        color: pastelTints[idx],
        emissive: emissiveTints[idx],
        emissiveIntensity: 0.24,
        transparent: true,
        opacity: 0.44,
        roughness: 0.06,
        metalness: 0.1,
        iridescence: 0.92,
        iridescenceIOR: 1.32,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        depthWrite: false
      });

      const bubbleGroup = new THREE.Group();
      const shell = new THREE.Mesh(this._soapBubbleGeo, mat);
      const shine = new THREE.Mesh(this._soapBubbleHighlightGeo, this._soapBubbleHighlightMat);
      shine.position.set(-0.34, 0.38, 0.58);
      shine.scale.set(1.1, 0.72, 0.65);
      bubbleGroup.add(shell, shine);

      const radius = 0.065 + Math.random() * 0.085;
      bubbleGroup.position.set(
        base.x + (Math.random() - 0.5) * 0.36,
        base.y + 0.15 + Math.random() * 0.26,
        base.z + (Math.random() - 0.5) * 0.32
      );
      bubbleGroup.scale.setScalar(0.01);
      this.particleGroup.add(bubbleGroup);

      this.particles.push({
        kind: 'soapBubble',
        obj: bubbleGroup,
        bubbleMat: mat,
        ownMaterial: true,
        age: 0,
        life: 3.0 + Math.random() * 2.0,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.42,
          0.34 + Math.random() * 0.34,
          (Math.random() - 0.5) * 0.32
        ),
        baseSize: radius,
        swayPhase: Math.random() * Math.PI * 2,
        swayFreq: 1.6 + Math.random() * 1.4,
        swayAmp: 0.24 + Math.random() * 0.24
      });
    }
  }

  /**
   * Dezente kleine grünlich-olivfarbene Müffel-Wölkchen (Katzenklo / unaufgeräumte Ecke).
   */
  spawnStinkPuff(pos, count = 4) {
    const base = toVec3(pos);
    const tints = [0x93ab5a, 0x7e9649, 0xa5ba6b, 0x728a42];

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const mat = new THREE.SpriteMaterial({
        map: this.textures.dust,
        color: tints[i % tints.length],
        transparent: true,
        opacity: 0.56,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const size = 0.17 + Math.random() * 0.12;
      sprite.position.set(
        base.x + (Math.random() - 0.5) * 0.38,
        base.y + 0.16 + Math.random() * 0.14,
        base.z + (Math.random() - 0.5) * 0.32
      );
      sprite.scale.set(size * 0.65, size * 0.65, 1);
      mat.rotation = Math.random() * Math.PI * 2;
      this.particleGroup.add(sprite);

      this.particles.push({
        kind: 'stinkPuff',
        obj: sprite,
        ownMaterial: true,
        age: 0,
        life: 1.35 + Math.random() * 0.65,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.14,
          0.38 + Math.random() * 0.22,
          (Math.random() - 0.5) * 0.14
        ),
        baseSize: size,
        swayPhase: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.65 + Math.random() * 0.7)
      });
    }
  }

  /**
   * Bunte, taumelnde 3D-Konfetti-Schnipsel in warmen Pastell- & Goldfarben
   * (für Level-Up, Trick-Erfolg, Talent-Show & Sticker-Freischaltung!).
   */
  spawnConfetti(pos, count = 28) {
    const base = toVec3(pos);
    const floorY = resolveFloorY(base);
    const palette = [
      { color: 0xffd452, emissive: 0x8a5e08 }, // Warmes Gold
      { color: 0xff91ae, emissive: 0x7c223c }, // Pastell-Rosa
      { color: 0x8be2ca, emissive: 0x1c6956 }, // Sanftes Mint
      { color: 0x9ec5fe, emissive: 0x244a82 }, // Himmelblau
      { color: 0xffb36b, emissive: 0x7d4212 }, // Pfirsich-Orange
      { color: 0xdcb4ff, emissive: 0x563280 }, // Lavendel
      { color: 0xfff099, emissive: 0x786214 }  // Champagner-Gelb
    ];
    const safeCount = Math.max(1, Math.min(80, Math.floor(count || 28)));

    for (let i = 0; i < safeCount; i++) {
      this._trimParticles();
      const swatch = palette[i % palette.length];
      const mat = new THREE.MeshStandardMaterial({
        color: swatch.color,
        emissive: swatch.emissive,
        emissiveIntensity: 0.38,
        roughness: 0.42,
        metalness: i % 7 === 0 ? 0.35 : 0.06,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.98
      });
      const mesh = new THREE.Mesh(this._confettiGeo, mat);
      const scaleW = 0.78 + Math.random() * 0.56;
      const scaleH = 0.72 + Math.random() * 0.52;
      mesh.scale.set(scaleW, scaleH, 1);
      mesh.position.set(
        base.x + (Math.random() - 0.5) * 0.42,
        base.y + 0.36 + Math.random() * 0.32,
        base.z + (Math.random() - 0.5) * 0.38
      );
      mesh.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );
      this.particleGroup.add(mesh);

      const angle = (i / safeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
      const spread = 0.85 + Math.random() * 1.45;
      this.particles.push({
        kind: 'confetti',
        obj: mesh,
        ownMaterial: true,
        age: 0,
        life: 1.85 + Math.random() * 0.95,
        floorY: floorY + 0.025,
        vel: new THREE.Vector3(
          Math.cos(angle) * spread,
          2.1 + Math.random() * 1.85,
          Math.sin(angle) * spread * 0.85
        ),
        swayPhase: Math.random() * Math.PI * 2,
        swayFreq: 3.4 + Math.random() * 2.8,
        rotVelX: (Math.random() - 0.5) * 11.5,
        rotVelY: (Math.random() - 0.5) * 10.0,
        rotVelZ: (Math.random() - 0.5) * 12.0
      });
    }
  }

  /**
   * Kleine weiche schwebende blassblaue Schlaf-Kügelchen/Wölkchen über einem erschöpften Tier.
   */
  spawnSleepZzz(pos) {
    const base = toVec3(pos);
    const tints = [0xcfe8ff, 0xdff1ff, 0xb8dcff];
    const count = 3;

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const useCloud = i !== 1;
      const mat = new THREE.SpriteMaterial({
        map: useCloud ? this.textures.dust : this.textures.glowWarm,
        color: tints[i % tints.length],
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const size = (useCloud ? 0.16 : 0.13) + i * 0.035 + Math.random() * 0.04;
      sprite.position.set(
        base.x + (Math.random() - 0.5) * 0.24 + i * 0.06,
        base.y + 0.42 + i * 0.11,
        base.z + (Math.random() - 0.5) * 0.18
      );
      sprite.scale.set(size * 0.5, size * 0.5, 1);
      mat.rotation = Math.random() * Math.PI * 2;
      this.particleGroup.add(sprite);

      this.particles.push({
        kind: 'sleepZzz',
        obj: sprite,
        ownMaterial: true,
        age: 0,
        life: 1.75 + Math.random() * 0.55,
        vel: new THREE.Vector3(
          0.06 + (Math.random() - 0.5) * 0.08,
          0.34 + Math.random() * 0.16,
          (Math.random() - 0.5) * 0.06
        ),
        baseSize: size,
        swayPhase: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.5)
      });
    }
  }

  /**
   * Lässt eine leuchtende gold-weiße 3D-Sternschnuppe diagonal über den fernen Abend-/Nachthimmel ziehen!
   */
  spawnShootingStar() {
    if (!this.shootingStarGroup) return null;

    const group = new THREE.Group();
    group.name = 'shooting-star';

    const startX = -10 + Math.random() * 18;
    const startY = 14.2 + Math.random() * 3.8; // y ≈ 14.2..18.0
    const startZ = -26 - Math.random() * 8.0; // z ≈ -26..-34

    // Diagonale Flugbahn über den fernen Nachthimmel
    const dirSign = startX > 3 ? -1 : 1;
    const endX = startX + dirSign * (14.5 + Math.random() * 6.5);
    const endY = Math.max(12.2, startY - (3.8 + Math.random() * 2.8));
    const endZ = startZ + (Math.random() - 0.5) * 2.0;

    const startPos = new THREE.Vector3(startX, startY, startZ);
    const endPos = new THREE.Vector3(endX, endY, endZ);
    const flightDir = new THREE.Vector3().subVectors(endPos, startPos).normalize();
    const tailLen = 5.4 + Math.random() * 2.4;

    // Leuchtender Sternenkern + gold-weißer Strahlen-Kopf
    const headCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfffef2,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const headCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), headCoreMat);
    group.add(headCore);

    const headSparkleMat = new THREE.SpriteMaterial({
      map: this.textures.sparkle,
      color: 0xfff3b8,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const headSparkle = new THREE.Sprite(headSparkleMat);
    headSparkle.scale.set(2.3, 2.3, 1);
    group.add(headSparkle);

    const headHaloMat = new THREE.SpriteMaterial({
      map: this.textures.glowWarm,
      color: 0xffdf7a,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const headHalo = new THREE.Sprite(headHaloMat);
    headHalo.scale.set(3.4, 3.4, 1);
    group.add(headHalo);

    // Sanft verjüngte gold-weiße Lichtspur hinter dem Sternenkopf
    const tailMat = new THREE.MeshBasicMaterial({
      color: 0xffe99c,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const tailGeo = new THREE.CylinderGeometry(0.14, 0.008, tailLen, 8, 1, true);
    const tailMesh = new THREE.Mesh(tailGeo, tailMat);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), flightDir);
    tailMesh.quaternion.copy(quat);
    tailMesh.position.copy(flightDir).multiplyScalar(-tailLen * 0.5);
    group.add(tailMesh);

    // Feine nachglühende Glitzer-Pünktchen entlang der Schweifspur
    const trailSparkles = [];
    for (let i = 1; i <= 5; i++) {
      const frac = i / 6;
      const sMat = new THREE.SpriteMaterial({
        map: this.textures.sparkle,
        color: i % 2 === 0 ? 0xffd86b : 0xfff8dc,
        transparent: true,
        opacity: 0.8 * (1 - frac),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
      const sp = new THREE.Sprite(sMat);
      const sz = (1.15 - frac * 0.65);
      sp.scale.set(sz, sz, 1);
      sp.position.copy(flightDir).multiplyScalar(-tailLen * frac);
      sp.position.y += (Math.random() - 0.5) * 0.14;
      group.add(sp);
      trailSparkles.push({ sprite: sp, mat: sMat, baseFrac: frac, phase: Math.random() * Math.PI * 2 });
    }

    group.position.copy(startPos);
    this.shootingStarGroup.add(group);

    const entry = {
      group,
      startPos,
      endPos,
      headCoreMat,
      headSparkle,
      headSparkleMat,
      headHaloMat,
      tailMesh,
      tailMat,
      trailSparkles,
      age: 0,
      life: 1.45 + Math.random() * 0.45
    };
    this.shootingStars.push(entry);
    return entry;
  }

  _updateShootingStars(dt) {
    if (!this.shootingStars || this.shootingStars.length === 0) return;
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.age += dt;
      const u = s.age / s.life;
      if (u >= 1) {
        this.shootingStarGroup.remove(s.group);
        s.group.traverse((child) => {
          if (child.isMesh && child.geometry) child.geometry.dispose();
        });
        s.headCoreMat.dispose();
        s.headSparkleMat.dispose();
        s.headHaloMat.dispose();
        s.tailMat.dispose();
        for (const ts of s.trailSparkles) ts.mat.dispose();
        this.shootingStars.splice(i, 1);
        continue;
      }

      // Sanft beschleunigende Bewegung über den Himmel
      const eased = 1 - Math.pow(1 - u, 1.35);
      s.group.position.lerpVectors(s.startPos, s.endPos, eased);

      // Sanftes Einblenden (0..12 %) und weiches Ausblenden (58..100 %)
      const fadeIn = u < 0.12 ? u / 0.12 : 1.0;
      const fadeOut = u > 0.58 ? Math.max(0, 1 - (u - 0.58) / 0.42) : 1.0;
      const alpha = fadeIn * fadeOut;

      s.headCoreMat.opacity = alpha;
      s.headSparkleMat.opacity = alpha;
      s.headSparkleMat.rotation += dt * 3.6;
      const twinkle = 0.86 + Math.sin(s.age * 24) * 0.18;
      s.headSparkle.scale.set(2.3 * twinkle, 2.3 * twinkle, 1);
      s.headHaloMat.opacity = alpha * 0.82;
      s.tailMat.opacity = alpha * 0.72;
      const tailStretch = Math.min(1.0, fadeIn * 1.2) * (0.45 + 0.55 * fadeOut);
      s.tailMesh.scale.set(1, Math.max(0.05, tailStretch), 1);

      for (const ts of s.trailSparkles) {
        const spark = 0.55 + 0.45 * Math.sin(s.age * 20 + ts.phase);
        ts.mat.opacity = alpha * (1 - ts.baseFrac * 0.72) * spark;
      }
    }
  }

  /**
   * Kleine weiße Nies-/Fröstel-Wölkchen vor der Schnauze eines kränkelnden Tieres.
   */
  spawnSneezePuff(pos, count = 5) {
    const base = toVec3(pos);
    const tints = [0xffffff, 0xf2f8ff, 0xe6f1ff];

    for (let i = 0; i < count; i++) {
      this._trimParticles();
      const mat = new THREE.SpriteMaterial({
        map: this.textures.dust,
        color: tints[i % tints.length],
        transparent: true,
        opacity: 0.88,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const size = 0.12 + Math.random() * 0.11;
      sprite.position.set(
        base.x + (Math.random() - 0.5) * 0.12,
        base.y + 0.08 + (Math.random() - 0.5) * 0.08,
        base.z + (Math.random() - 0.5) * 0.12
      );
      sprite.scale.set(size * 0.55, size * 0.55, 1);
      mat.rotation = Math.random() * Math.PI * 2;
      this.particleGroup.add(sprite);

      const angle = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.5;
      const burst = 0.52 + Math.random() * 0.55;
      this.particles.push({
        kind: 'sneezePuff',
        obj: sprite,
        ownMaterial: true,
        age: 0,
        life: 0.55 + Math.random() * 0.35,
        vel: new THREE.Vector3(
          Math.cos(angle) * burst,
          0.18 + Math.random() * 0.28,
          Math.sin(angle) * burst
        ),
        baseSize: size,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * 1.8
      });
    }
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      const t = p.age / p.life;
      if (t >= 1) {
        this._disposeParticle(p);
        this.particles.splice(i, 1);
        continue;
      }

      if (p.kind === 'heart') {
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * 5.2 + p.swayPhase) * p.swayAmp * dt;
        // Hübscher Pop-In & sanftes Ausblenden
        const pop = t < 0.18 ? THREE.MathUtils.smoothstep(t / 0.18, 0, 1) * 1.15 : 1.0;
        const s = p.baseSize * pop * (1 - Math.max(0, t - 0.65) * 0.45);
        p.obj.scale.set(s, s, 1);
        p.obj.material.opacity = t > 0.6 ? Math.max(0, 1 - (t - 0.6) / 0.4) : 1;
      } else if (p.kind === 'sparkle') {
        p.vel.multiplyScalar(Math.pow(0.2, dt));
        p.obj.position.addScaledVector(p.vel, dt);
        const twinkle = 0.65 + 0.45 * Math.sin(p.age * 18 + p.swayPhase);
        const s = p.baseSize * twinkle * (1 - t * 0.55);
        p.obj.scale.set(s, s, 1);
        p.obj.material.rotation += dt * 2.4;
        p.obj.material.opacity = Math.max(0, 1 - t * t);
      } else if (p.kind === 'dust') {
        p.vel.multiplyScalar(Math.pow(0.18, dt));
        p.obj.position.addScaledVector(p.vel, dt);
        const s = p.baseSize * (0.65 + t * 0.95);
        p.obj.scale.set(s, s, 1);
        p.obj.material.opacity = Math.max(0, 0.72 * (1 - t));
      } else if (p.kind === 'coin') {
        p.vel.y -= 9.8 * dt;
        p.obj.position.addScaledVector(p.vel, dt);
        if (p.obj.position.y < p.floorY) {
          p.obj.position.y = p.floorY;
          p.vel.y = Math.abs(p.vel.y) * 0.42;
          p.vel.x *= 0.72;
          p.vel.z *= 0.72;
        }
        p.obj.rotation.y += p.spinSpeed * dt;
        const shrink = t > 0.7 ? Math.max(0.01, 1 - (t - 0.7) / 0.3) : 1;
        p.obj.scale.setScalar(shrink);
      } else if (p.kind === 'crumb') {
        p.vel.y -= 10.5 * dt;
        p.obj.position.addScaledVector(p.vel, dt);
        if (p.obj.position.y < p.floorY) {
          p.obj.position.y = p.floorY;
          p.vel.y *= -0.25;
          p.vel.x *= 0.6;
          p.vel.z *= 0.6;
        }
        p.obj.rotation.x += dt * 7;
        p.obj.rotation.z += dt * 5;
        const shrink = t > 0.65 ? Math.max(0.01, 1 - (t - 0.65) / 0.35) : 1;
        p.obj.scale.setScalar(p.baseScale * shrink);
      } else if (p.kind === 'zzz') {
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * 2.8 + p.swayPhase) * 0.22 * dt;
        const s = p.baseSize * (0.45 + t * 0.75);
        p.obj.scale.set(s, s, 1);
        p.obj.material.opacity = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.45) / 0.55);
      } else if (p.kind === 'note') {
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * 5.5 + p.swayPhase) * 0.3 * dt;
        const s = p.baseSize * (0.85 + Math.sin(p.age * 7) * 0.12);
        p.obj.scale.set(s, s, 1);
        p.obj.material.opacity = t > 0.55 ? Math.max(0, 1 - (t - 0.55) / 0.45) : 1;
      } else if (p.kind === 'leaf') {
        p.vel.y -= 3.2 * dt;
        p.vel.x *= Math.pow(0.38, dt);
        p.vel.z *= Math.pow(0.38, dt);
        if (p.vel.y < -0.65) p.vel.y = -0.65;
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * 5.4 + p.swayPhase) * 0.42 * dt;
        p.obj.position.z += Math.cos(p.age * 4.2 + p.swayPhase) * 0.28 * dt;
        if (p.obj.position.y < p.floorY) {
          p.obj.position.y = p.floorY;
          p.vel.y = 0;
          p.vel.x *= 0.4;
          p.vel.z *= 0.4;
        } else {
          p.obj.material.rotation += p.spinSpeed * dt;
        }
        const s = p.baseSize * (t < 0.12 ? 0.6 + (t / 0.12) * 0.4 : 1);
        p.obj.scale.set(s, s, 1);
        p.obj.material.opacity = t > 0.68 ? Math.max(0, 1 - (t - 0.68) / 0.32) : 0.96;
      } else if (p.kind === 'snowpuff') {
        p.vel.y -= 3.8 * dt;
        p.vel.x *= Math.pow(0.26, dt);
        p.vel.z *= Math.pow(0.26, dt);
        if (p.vel.y < -0.55) p.vel.y = -0.55;
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * 4.0 + p.swayPhase) * 0.22 * dt;
        if (p.obj.position.y < p.floorY) {
          p.obj.position.y = p.floorY;
          p.vel.y = 0;
        }
        p.obj.material.rotation += p.spinSpeed * dt;
        const grow = p.isFlake ? 0.85 + t * 0.32 : 0.72 + t * 0.85;
        const s = p.baseSize * grow;
        p.obj.scale.set(s, s, 1);
        p.obj.material.opacity = Math.max(0, (p.isFlake ? 0.95 : 0.78) * (1 - t * t));
      } else if (p.kind === 'soapBubble') {
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * p.swayFreq + p.swayPhase) * p.swayAmp * dt;
        p.obj.position.z += Math.cos(p.age * p.swayFreq * 0.85 + p.swayPhase) * p.swayAmp * 0.65 * dt;
        // Organisches Blasen-Wabern + knackiges Pop-Platzen am Ende
        const popIn = t < 0.09 ? THREE.MathUtils.smoothstep(t / 0.09, 0, 1) : 1.0;
        const popOut = t > 0.93 ? 1 + ((t - 0.93) / 0.07) * 0.42 : 1.0;
        const wobbleX = 1 + Math.sin(p.age * 4.8 + p.swayPhase) * 0.065;
        const wobbleY = 1 - Math.sin(p.age * 4.8 + p.swayPhase) * 0.055;
        const s = p.baseSize * popIn * popOut;
        p.obj.scale.set(s * wobbleX, s * wobbleY, s * wobbleX);
        if (p.bubbleMat) {
          const fade = t > 0.91 ? Math.max(0, 1 - (t - 0.91) / 0.09) : 1.0;
          p.bubbleMat.opacity = (0.38 + Math.sin(p.age * 3.5 + p.swayPhase) * 0.07) * fade;
        }
      } else if (p.kind === 'stinkPuff') {
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * 3.1 + p.swayPhase) * 0.24 * dt;
        p.obj.position.z += Math.cos(p.age * 2.5 + p.swayPhase) * 0.16 * dt;
        p.obj.material.rotation += p.spinSpeed * dt;
        const s = p.baseSize * (0.65 + t * 1.15);
        p.obj.scale.set(s, s, 1);
        const fadeIn = t < 0.18 ? t / 0.18 : 1;
        const fadeOut = t > 0.55 ? Math.max(0, 1 - (t - 0.55) / 0.45) : 1;
        p.obj.material.opacity = 0.56 * fadeIn * fadeOut;
      } else if (p.kind === 'sneezePuff') {
        p.vel.multiplyScalar(Math.pow(0.08, dt));
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.material.rotation += p.spinSpeed * dt;
        const s = p.baseSize * (0.55 + t * 1.25);
        p.obj.scale.set(s, s, 1);
        p.obj.material.opacity = Math.max(0, 0.86 * (1 - t * t));
      } else if (p.kind === 'confetti') {
        p.vel.y -= 4.4 * dt;
        p.vel.x *= Math.pow(0.28, dt);
        p.vel.z *= Math.pow(0.28, dt);
        if (p.vel.y < -0.95) p.vel.y = -0.95;
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * p.swayFreq + p.swayPhase) * 0.46 * dt;
        p.obj.position.z += Math.cos(p.age * p.swayFreq * 0.82 + p.swayPhase) * 0.34 * dt;
        if (p.obj.position.y < p.floorY) {
          p.obj.position.y = p.floorY;
          p.vel.y = 0;
          p.vel.x *= 0.35;
          p.vel.z *= 0.35;
          p.obj.rotation.x = THREE.MathUtils.lerp(p.obj.rotation.x, -Math.PI / 2, Math.min(1, dt * 8));
        } else {
          p.obj.rotation.x += p.rotVelX * dt;
          p.obj.rotation.y += p.rotVelY * dt;
          p.obj.rotation.z += p.rotVelZ * dt;
        }
        p.obj.material.opacity = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 0.98;
      } else if (p.kind === 'sleepZzz') {
        p.obj.position.addScaledVector(p.vel, dt);
        p.obj.position.x += Math.sin(p.age * 2.6 + p.swayPhase) * 0.18 * dt;
        p.obj.position.z += Math.cos(p.age * 2.1 + p.swayPhase) * 0.1 * dt;
        p.obj.material.rotation += p.spinSpeed * dt;
        const s = p.baseSize * (0.55 + t * 0.85);
        p.obj.scale.set(s, s, 1);
        const fadeIn = t < 0.18 ? t / 0.18 : 1;
        const fadeOut = t > 0.55 ? Math.max(0, 1 - (t - 0.55) / 0.45) : 1;
        p.obj.material.opacity = 0.76 * fadeIn * fadeOut;
      }
    }
  }

  // ===========================================================================
  // 2. LEBENDIGE WELT-ATMOSPHÄRE (Schmetterlinge, Glühwürmchen, Regen, Sonnenstaub)
  // ===========================================================================

  _initButterflies() {
    const configs = [
      { id: 'bf-1', color: 0xffc857, accent: 0xf08c3a, x: 9.4, y: 1.2, z: 1.1 },
      { id: 'bf-2', color: 0x7bc6f7, accent: 0x4b87d4, x: 12.6, y: 1.5, z: -1.3 },
      { id: 'bf-3', color: 0xffa6c1, accent: 0xeb678c, x: 14.8, y: 1.0, z: 1.9 },
      { id: 'bf-4', color: 0xcab3ff, accent: 0x8e6be0, x: 11.2, y: 1.7, z: -0.4 }
    ];

    const bodyGeo = new THREE.CapsuleGeometry(0.018, 0.08, 4, 6);
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b2d26, roughness: 0.7 });

    // Süße geformte Schmetterlingsflügel (Ober- & Unterflügel vereint)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.bezierCurveTo(0.08, 0.13, 0.20, 0.13, 0.19, 0.02);
    wingShape.bezierCurveTo(0.18, -0.02, 0.12, -0.03, 0.10, -0.03);
    wingShape.bezierCurveTo(0.15, -0.07, 0.13, -0.15, 0.05, -0.12);
    wingShape.bezierCurveTo(0.02, -0.10, 0.01, -0.05, 0, 0);
    const wingGeo = new THREE.ShapeGeometry(wingShape, 8);
    wingGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < configs.length; i++) {
      const cfg = configs[i];
      const group = new THREE.Group();
      group.name = cfg.id;

      const body = new THREE.Mesh(bodyGeo, bodyMat);
      group.add(body);

      const wingMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.accent,
        emissiveIntensity: 0.16,
        roughness: 0.45,
        side: THREE.DoubleSide
      });

      const rightPivot = new THREE.Group();
      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      rightPivot.add(rightWing);
      group.add(rightPivot);

      const leftPivot = new THREE.Group();
      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.scale.x = -1;
      leftPivot.add(leftWing);
      group.add(leftPivot);

      group.position.set(cfg.x, cfg.y, cfg.z);
      this.root.add(group);

      this.butterflies.push({
        id: cfg.id,
        color: cfg.color,
        group,
        leftPivot,
        rightPivot,
        target: new THREE.Vector3(cfg.x + 1.2, cfg.y, cfg.z - 0.8),
        vel: new THREE.Vector3(),
        flapSpeed: 13 + i * 1.4,
        phase: i * 1.7,
        retargetTimer: 1.5 + Math.random() * 2.5
      });
    }
  }

  _updateButterflies(dt, time, weather) {
    // Im Winter oder bei Gewitter machen die Schmetterlinge gemütlich Pause im Trockenen!
    if (this.currentSeason === 'winter' || weather === 'storm') {
      for (const bf of this.butterflies) {
        bf.group.visible = false;
      }
      return;
    }

    // Im Frühling extra aktiv, im Sommer lebhaft, im Herbst ruhiger
    const seasonMult =
      this.currentSeason === 'spring'
        ? 1.28
        : this.currentSeason === 'summer'
        ? 1.06
        : 0.62;
    const rainDim = weather === 'rain' ? 0.35 : 1.0;

    for (let i = 0; i < this.butterflies.length; i++) {
      const bf = this.butterflies[i];
      const active = this.currentSeason === 'autumn' ? i < 2 : true;
      bf.group.visible = active;
      if (!active) continue;

      bf.retargetTimer -= dt;
      if (bf.retargetTimer <= 0 || bf.group.position.distanceTo(bf.target) < 0.45) {
        bf.retargetTimer = (this.currentSeason === 'spring' ? 1.6 : 2.2) + Math.random() * 2.8;
        bf.target.set(
          8.2 + Math.random() * 8.1, // x: 8..16.5
          0.65 + Math.random() * 1.45, // y: 0.6..2.2
          -2.8 + Math.random() * 6.1 // z: -3..3.5
        );
      }

      const toTarget = bf.target.clone().sub(bf.group.position);
      const dist = toTarget.length();
      if (dist > 0.01) {
        toTarget.normalize();
        const desiredSpeed = (1.15 + 0.4 * Math.sin(time * 0.9 + bf.phase)) * rainDim * seasonMult;
        bf.vel.lerp(toTarget.multiplyScalar(desiredSpeed), Math.min(1, dt * 1.9));
      }

      bf.group.position.addScaledVector(bf.vel, dt);
      // Sanftes Auf- und Abwippen im Flügelschlag
      bf.group.position.y += Math.sin(time * 4.5 + bf.phase) * 0.22 * dt;
      bf.group.position.x = THREE.MathUtils.clamp(bf.group.position.x, 8.0, 16.5);
      bf.group.position.y = THREE.MathUtils.clamp(bf.group.position.y, 0.6, 2.2);
      bf.group.position.z = THREE.MathUtils.clamp(bf.group.position.z, -3.0, 3.5);

      if (bf.vel.lengthSq() > 0.002) {
        const yaw = Math.atan2(bf.vel.x, bf.vel.z);
        bf.group.rotation.y = yaw;
        bf.group.rotation.x = THREE.MathUtils.clamp(-bf.vel.y * 0.35, -0.35, 0.35);
      }

      const flap = Math.sin(time * bf.flapSpeed * Math.min(1.2, seasonMult) + bf.phase) * 0.92;
      bf.rightPivot.rotation.z = flap;
      bf.leftPivot.rotation.z = -flap;
    }
  }

  _initGoldenButterflies() {
    this.goldenButterflyGroup = new THREE.Group();
    this.goldenButterflyGroup.name = 'golden-butterflies';
    this.goldenButterflyGroup.visible = false;
    this.root.add(this.goldenButterflyGroup);

    const bodyGeo = new THREE.CapsuleGeometry(0.02, 0.088, 4, 6);
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x7d4c0c,
      emissive: 0x4a2904,
      emissiveIntensity: 0.25,
      roughness: 0.45
    });

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.bezierCurveTo(0.095, 0.15, 0.23, 0.15, 0.22, 0.025);
    wingShape.bezierCurveTo(0.20, -0.025, 0.135, -0.035, 0.115, -0.035);
    wingShape.bezierCurveTo(0.17, -0.085, 0.15, -0.175, 0.058, -0.14);
    wingShape.bezierCurveTo(0.022, -0.11, 0.01, -0.055, 0, 0);
    const wingGeo = new THREE.ShapeGeometry(wingShape, 8);
    wingGeo.rotateX(-Math.PI / 2);

    const configs = [
      { id: 'gold-bf-1', color: 0xffe26a, accent: 0xffa818, x: 9.2, y: 1.35, z: 0.9 },
      { id: 'gold-bf-2', color: 0xffd24c, accent: 0xf59216, x: 11.4, y: 1.65, z: -1.1 },
      { id: 'gold-bf-3', color: 0xfff08c, accent: 0xffb824, x: 13.6, y: 1.2, z: 1.6 },
      { id: 'gold-bf-4', color: 0xffd858, accent: 0xfa9c1c, x: 15.1, y: 1.85, z: -0.5 },
      { id: 'gold-bf-5', color: 0xffe878, accent: 0xffae1e, x: 10.6, y: 1.5, z: 2.1 }
    ];

    for (let i = 0; i < configs.length; i++) {
      const cfg = configs[i];
      const group = new THREE.Group();
      group.name = cfg.id;

      const body = new THREE.Mesh(bodyGeo, bodyMat);
      group.add(body);

      const wingMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.accent,
        emissiveIntensity: 0.56,
        metalness: 0.44,
        roughness: 0.22,
        side: THREE.DoubleSide
      });

      const rightPivot = new THREE.Group();
      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      rightPivot.add(rightWing);
      group.add(rightPivot);

      const leftPivot = new THREE.Group();
      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.scale.x = -1;
      leftPivot.add(leftWing);
      group.add(leftPivot);

      // Zarter goldener Glitzer-Halo um jeden goldenen Schmetterling
      const haloMat = new THREE.SpriteMaterial({
        map: this.textures.glowWarm,
        color: 0xffe680,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(0.56, 0.56, 1);
      group.add(halo);

      group.position.set(cfg.x, cfg.y, cfg.z);
      this.goldenButterflyGroup.add(group);

      this.goldenButterflies.push({
        id: cfg.id,
        color: cfg.color,
        group,
        leftPivot,
        rightPivot,
        halo,
        haloMat,
        target: new THREE.Vector3(cfg.x + 1.4, cfg.y, cfg.z - 0.9),
        vel: new THREE.Vector3(),
        flapSpeed: 15.5 + i * 1.2,
        phase: i * 1.35,
        retargetTimer: 1.1 + Math.random() * 1.8
      });
    }
  }

  /**
   * Aktiviert oder deaktiviert den Event-Schwarm aus 5 glitzernden goldenen 3D-Schmetterlingen im Sonnengarten.
   */
  setGoldenButterfliesActive(active) {
    this._goldenButterfliesActive = Boolean(active);
    if (this.goldenButterflyGroup) {
      this.goldenButterflyGroup.visible = this._goldenButterfliesActive;
    }
    for (const bf of this.goldenButterflies) {
      if (bf.group) bf.group.visible = this._goldenButterfliesActive;
    }
  }

  _updateGoldenButterflies(dt, time) {
    if (!this.goldenButterflyGroup) return;
    if (!this._goldenButterfliesActive) {
      this.goldenButterflyGroup.visible = false;
      return;
    }
    this.goldenButterflyGroup.visible = true;

    for (let i = 0; i < this.goldenButterflies.length; i++) {
      const bf = this.goldenButterflies[i];
      bf.group.visible = true;

      bf.retargetTimer -= dt;
      if (bf.retargetTimer <= 0 || bf.group.position.distanceTo(bf.target) < 0.45) {
        bf.retargetTimer = 1.4 + Math.random() * 2.1;
        bf.target.set(
          8.2 + Math.random() * 8.1,
          0.75 + Math.random() * 1.55,
          -2.8 + Math.random() * 6.0
        );
      }

      const toTarget = bf.target.clone().sub(bf.group.position);
      const dist = toTarget.length();
      if (dist > 0.01) {
        toTarget.normalize();
        const desiredSpeed = 1.45 + 0.48 * Math.sin(time * 1.2 + bf.phase);
        bf.vel.lerp(toTarget.multiplyScalar(desiredSpeed), Math.min(1, dt * 2.4));
      }

      bf.group.position.addScaledVector(bf.vel, dt);
      bf.group.position.y += Math.sin(time * 5.2 + bf.phase) * 0.28 * dt;
      bf.group.position.x = THREE.MathUtils.clamp(bf.group.position.x, 8.0, 16.5);
      bf.group.position.y = THREE.MathUtils.clamp(bf.group.position.y, 0.7, 2.35);
      bf.group.position.z = THREE.MathUtils.clamp(bf.group.position.z, -3.0, 3.5);

      if (bf.vel.lengthSq() > 0.002) {
        bf.group.rotation.y = Math.atan2(bf.vel.x, bf.vel.z);
        bf.group.rotation.x = THREE.MathUtils.clamp(-bf.vel.y * 0.35, -0.35, 0.35);
      }

      const flap = Math.sin(time * bf.flapSpeed + bf.phase) * 0.98;
      bf.rightPivot.rotation.z = flap;
      bf.leftPivot.rotation.z = -flap;

      const shimmer = 0.48 + 0.32 * Math.sin(time * 6.0 + bf.phase);
      bf.haloMat.opacity = shimmer;
      const hs = 0.48 + shimmer * 0.26;
      bf.halo.scale.set(hs, hs, 1);
    }

    // Zarte goldene Glitzer-Spur im Sonnengarten während des Events
    this._goldenSparkleTimer -= dt;
    if (this._goldenSparkleTimer <= 0 && this.goldenButterflies.length > 0) {
      this._goldenSparkleTimer = 0.42;
      const chosen = this.goldenButterflies[Math.floor(Math.random() * this.goldenButterflies.length)];
      if (chosen) {
        this.spawnSparkles(chosen.group.position, 1, '#ffe478');
      }
    }
  }

  /**
   * Liefert aktuelle Positionen der sichtbaren Garten-Schmetterlinge für die Tier-KI.
   */
  getButterflies() {
    const out = [];
    if (this.currentSeason !== 'winter') {
      for (const bf of this.butterflies) {
        if (!bf.group.visible) continue;
        out.push({
          id: bf.id,
          x: bf.group.position.x,
          y: bf.group.position.y,
          z: bf.group.position.z,
          position: bf.group.position.clone(),
          color: bf.color
        });
      }
    }
    if (this._goldenButterfliesActive) {
      for (const bf of this.goldenButterflies) {
        if (!bf.group.visible) continue;
        out.push({
          id: bf.id,
          golden: true,
          x: bf.group.position.x,
          y: bf.group.position.y,
          z: bf.group.position.z,
          position: bf.group.position.clone(),
          color: bf.color
        });
      }
    }
    return out;
  }

  _initFireflies() {
    this.fireflyGroup = new THREE.Group();
    this.fireflyGroup.name = 'fireflies';
    this.root.add(this.fireflyGroup);

    const count = 18;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.textures.glowFirefly,
        color: 0xe6ff78,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const baseX = 7.8 + Math.random() * 8.6;
      const baseY = 0.5 + Math.random() * 2.2;
      const baseZ = -3.2 + Math.random() * 6.8;
      sprite.position.set(baseX, baseY, baseZ);
      const size = 0.26 + Math.random() * 0.18;
      sprite.scale.set(size, size, 1);
      this.fireflyGroup.add(sprite);

      this.fireflies.push({
        sprite,
        baseX,
        baseY,
        baseZ,
        size,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 1.6 + Math.random() * 2.2,
        driftSpeed: 0.35 + Math.random() * 0.45
      });
    }
    this._fireflyFactor = 0;
  }

  _updateFireflies(dt, time, hour) {
    const isNight = (hour >= 19 || hour <= 5) && this.currentSeason !== 'winter';
    const targetFactor = isNight ? 1 : 0;
    this._fireflyFactor = THREE.MathUtils.lerp(
      this._fireflyFactor,
      targetFactor,
      Math.min(1, dt * 1.8)
    );

    this.fireflyGroup.visible = this._fireflyFactor > 0.01;
    if (!this.fireflyGroup.visible) return;

    for (const ff of this.fireflies) {
      const t = time * ff.driftSpeed + ff.phase;
      ff.sprite.position.set(
        ff.baseX + Math.sin(t * 1.1) * 0.65,
        ff.baseY + Math.sin(t * 1.7 + 1.0) * 0.35,
        ff.baseZ + Math.cos(t * 0.9) * 0.55
      );
      const pulse = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(time * ff.pulseSpeed + ff.phase), 1.6);
      ff.sprite.material.opacity = this._fireflyFactor * pulse;
      const s = ff.size * (0.8 + pulse * 0.38);
      ff.sprite.scale.set(s, s, 1);
    }
  }

  _initRain() {
    const dropCount = 240;
    const positions = new Float32Array(dropCount * 2 * 3);
    const speeds = new Float32Array(dropCount);

    for (let i = 0; i < dropCount; i++) {
      const x = 6.95 + Math.random() * 11.2; // strikt draußen im Garten
      const y = Math.random() * 9.5;
      const z = -4.6 + Math.random() * 9.6;
      const len = 0.36 + Math.random() * 0.22;
      const idx = i * 6;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
      positions[idx + 3] = x - 0.07;
      positions[idx + 4] = y - len;
      positions[idx + 5] = z + 0.02;
      speeds[i] = 10.5 + Math.random() * 4.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xcbe3ff,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });

    const lines = new THREE.LineSegments(geo, mat);
    lines.name = 'garden-rain';
    lines.visible = false;
    this.root.add(lines);

    this.rain = {
      lines,
      positions,
      speeds,
      count: dropCount,
      opacity: 0
    };
  }

  _updateRain(dt, weather) {
    if (!this.rain) return;
    // Im Winter fällt gemütlicher Schnee statt kaltem Regen!
    const isStorm = weather === 'storm';
    const isWet = (weather === 'rain' || isStorm) && this.currentSeason !== 'winter';
    const targetOp = !isWet ? 0 : isStorm ? 0.68 : 0.44;
    this.rain.opacity = THREE.MathUtils.lerp(this.rain.opacity, targetOp, Math.min(1, dt * 2.8));
    this.rain.lines.visible = this.rain.opacity > 0.01;
    if (!this.rain.lines.visible) return;

    const activeCount = isStorm ? this.rain.count : Math.min(150, this.rain.count);
    this.rain.lines.geometry.setDrawRange(0, activeCount * 2);
    this.rain.lines.material.opacity = this.rain.opacity;
    this.rain.lines.material.color.setHex(isStorm ? 0xd8ecff : 0xcbe3ff);

    const windX = isStorm ? -3.1 : -0.8;
    const speedMult = isStorm ? 1.48 : 1.0;
    const slantX = isStorm ? 0.21 : 0.07;
    const baseLen = isStorm ? 0.54 : 0.36;

    const pos = this.rain.positions;
    for (let i = 0; i < activeCount; i++) {
      const idx = i * 6;
      const spd = this.rain.speeds[i] * speedMult;
      const dx = windX * dt;
      const dy = -spd * dt;

      pos[idx] += dx;
      pos[idx + 1] += dy;
      pos[idx + 3] += dx;
      pos[idx + 4] += dy;

      if (pos[idx + 4] < 0.02 || pos[idx] < 6.65) {
        const x = 6.95 + Math.random() * 11.8;
        const y = 7.8 + Math.random() * 2.4;
        const z = -4.6 + Math.random() * 9.6;
        const len = baseLen + Math.random() * 0.24;
        pos[idx] = x;
        pos[idx + 1] = y;
        pos[idx + 2] = z;
        pos[idx + 3] = x - slantX;
        pos[idx + 4] = y - len;
        pos[idx + 5] = z + 0.02;
      }
    }
    this.rain.lines.geometry.attributes.position.needsUpdate = true;
  }

  /**
   * Erzeugt einen kurzen, hellen 3D-Blitzstreifen hoch am Gewitterhimmel (inkl. Verästelung & Wolken-Glow).
   */
  spawnLightningFlash(intensity = 0.9) {
    if (!this.lightningGroup) return;
    const amp = Math.max(0.25, Math.min(1.5, Number.isFinite(Number(intensity)) ? Number(intensity) : 0.9));

    const group = new THREE.Group();
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: Math.min(1.0, 0.95 * amp),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x99ccff,
      transparent: true,
      opacity: Math.min(0.85, 0.55 * amp),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });

    const upAxis = new THREE.Vector3(0, 1, 0);
    const addSegment = (pA, pB, coreR, glowR) => {
      const diff = new THREE.Vector3().subVectors(pB, pA);
      const len = diff.length();
      if (len < 0.01) return;
      const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(upAxis, diff.clone().normalize());

      const coreGeo = new THREE.CylinderGeometry(coreR * 0.85, coreR, len, 6);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.copy(mid);
      coreMesh.quaternion.copy(quat);

      const glowGeo = new THREE.CylinderGeometry(glowR * 0.85, glowR, len * 1.04, 6);
      const glowMesh = new THREE.Mesh(glowGeo, glowMat);
      glowMesh.position.copy(mid);
      glowMesh.quaternion.copy(quat);

      group.add(glowMesh, coreMesh);
    };

    // Haupt-Blitz hoch am Gewitterhimmel im oberen rechten/hinteren Bildbereich
    const startX = 7.5 + Math.random() * 11.5;
    const startY = 12.6 + Math.random() * 1.4;
    const startZ = -14.5 - Math.random() * 4.5;
    const segCount = 8;
    const pts = [new THREE.Vector3(startX, startY, startZ)];

    let curX = startX;
    let curY = startY;
    let curZ = startZ;
    for (let i = 1; i <= segCount; i++) {
      curX += (Math.random() - 0.52) * 1.35;
      curY -= 0.78 + Math.random() * 0.36;
      curZ += (Math.random() - 0.5) * 0.35;
      pts.push(new THREE.Vector3(curX, curY, curZ));
    }

    for (let i = 0; i < pts.length - 1; i++) {
      const taper = 1 - (i / pts.length) * 0.45;
      addSegment(pts[i], pts[i + 1], 0.048 * taper, 0.17 * taper);
    }

    // 1–2 kleine Blitz-Verästelungen
    const branchStartIdx = 2 + Math.floor(Math.random() * 3);
    const branchDir = Math.random() > 0.5 ? 1 : -1;
    let bPt = pts[branchStartIdx].clone();
    for (let b = 0; b < 3; b++) {
      const nextPt = bPt.clone().add(
        new THREE.Vector3(
          branchDir * (0.45 + Math.random() * 0.55),
          -(0.55 + Math.random() * 0.35),
          (Math.random() - 0.5) * 0.25
        )
      );
      const taper = 0.65 - b * 0.14;
      addSegment(bPt, nextPt, 0.032 * taper, 0.11 * taper);
      bPt = nextPt;
    }

    // Helles Wolken-Aufleuchten am Ursprung des Blitzes
    const cloudGlowMat = new THREE.SpriteMaterial({
      map: this.textures.glowWarm,
      color: 0xd6ecff,
      transparent: true,
      opacity: Math.min(0.95, 0.72 * amp),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const cloudGlow = new THREE.Sprite(cloudGlowMat);
    cloudGlow.position.set(startX, startY - 0.4, startZ + 0.2);
    cloudGlow.scale.set(6.8, 4.4, 1);
    group.add(cloudGlow);

    this.lightningGroup.add(group);
    this.lightningBolts.push({
      group,
      coreMat,
      glowMat,
      cloudGlowMat,
      age: 0,
      life: 0.26,
      intensity: amp
    });
  }

  _updateLightningBolts(dt) {
    if (!this.lightningBolts || this.lightningBolts.length === 0) return;
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      const b = this.lightningBolts[i];
      b.age += dt;
      if (b.age >= b.life) {
        this.lightningGroup.remove(b.group);
        b.group.traverse((child) => {
          if (child.isMesh && child.geometry) child.geometry.dispose();
        });
        b.coreMat.dispose();
        b.glowMat.dispose();
        b.cloudGlowMat.dispose();
        this.lightningBolts.splice(i, 1);
        continue;
      }
      const u = b.age / b.life;
      // Doppel-Aufblitzen passend zum Himmel-Flash in houseBuilder.js
      const p1 = Math.exp(-Math.pow((u - 0.14) / 0.10, 2));
      const p2 = 0.84 * Math.exp(-Math.pow((u - 0.54) / 0.15, 2));
      const flash = Math.min(1.0, p1 + p2) * b.intensity;
      b.coreMat.opacity = Math.min(1.0, flash * 1.05);
      b.glowMat.opacity = Math.min(0.85, flash * 0.62);
      b.cloudGlowMat.opacity = Math.min(0.95, flash * 0.78);
    }
  }

  _initSunDust() {
    this.sunDustGroup = new THREE.Group();
    this.sunDustGroup.name = 'living-sundust';
    this.root.add(this.sunDustGroup);

    const count = 26;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.textures.glowWarm,
        color: 0xffe8a3,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const baseX = -8.7 + Math.random() * 6.9; // Wohnzimmer
      const baseY = 0.4 + Math.random() * 2.9;
      const baseZ = -2.1 + Math.random() * 4.2;
      sprite.position.set(baseX, baseY, baseZ);
      const size = 0.09 + Math.random() * 0.09;
      sprite.scale.set(size, size, 1);
      this.sunDustGroup.add(sprite);

      this.sunDust.push({
        sprite,
        baseX,
        baseY,
        baseZ,
        phase: Math.random() * Math.PI * 2,
        speed: 0.28 + Math.random() * 0.35
      });
    }
    this._sunDustFactor = 0;
  }

  _updateSunDust(dt, time, hour, weather) {
    const isSunnyDay = weather !== 'rain' && weather !== 'storm' && hour >= 7 && hour <= 18;
    const target = isSunnyDay ? 1 : 0;
    this._sunDustFactor = THREE.MathUtils.lerp(this._sunDustFactor, target, Math.min(1, dt * 1.5));
    this.sunDustGroup.visible = this._sunDustFactor > 0.01;
    if (!this.sunDustGroup.visible) return;

    for (const d of this.sunDust) {
      const t = time * d.speed + d.phase;
      d.sprite.position.set(
        d.baseX + Math.sin(t) * 0.38,
        d.baseY + Math.cos(t * 0.75) * 0.22,
        d.baseZ + Math.sin(t * 0.6 + 1.2) * 0.28
      );
      const shimmer = 0.22 + 0.38 * (0.5 + 0.5 * Math.sin(time * 1.9 + d.phase));
      d.sprite.material.opacity = this._sunDustFactor * shimmer;
    }
  }

  // --- Saisonale Natur-Atmosphäre ---

  _initSpringPetals() {
    this.springPetalGroup = new THREE.Group();
    this.springPetalGroup.name = 'spring-blossom-petals';
    this.root.add(this.springPetalGroup);

    const tints = [0xffffff, 0xffd2e2, 0xffe6ef, 0xffbdd4];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.textures.petal,
        color: tints[i % tints.length],
        transparent: true,
        opacity: 0.85,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const x = 7.6 + Math.random() * 9.8;
      const y = 0.3 + Math.random() * 4.8;
      const z = -3.8 + Math.random() * 7.6;
      const size = 0.13 + Math.random() * 0.08;
      sprite.position.set(x, y, z);
      sprite.scale.set(size, size, 1);
      mat.rotation = Math.random() * Math.PI * 2;
      this.springPetalGroup.add(sprite);

      this.springPetals.push({
        sprite,
        fallSpeed: 0.36 + Math.random() * 0.26,
        driftSpeed: 0.45 + Math.random() * 0.45,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.9 + Math.random() * 1.2),
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  _updateSpringPetals(dt, time) {
    if (!this.springPetalGroup) return;
    const active = this.currentSeason === 'spring';
    this.springPetalGroup.visible = active;
    if (!active) return;

    for (const p of this.springPetals) {
      p.sprite.position.y -= p.fallSpeed * dt;
      p.sprite.position.x += (Math.sin(time * p.driftSpeed + p.phase) * 0.38 - 0.12) * dt;
      p.sprite.position.z += Math.cos(time * p.driftSpeed * 0.8 + p.phase) * 0.24 * dt;
      p.sprite.material.rotation += p.spinSpeed * dt;
      const fade = p.sprite.position.y < 0.65 ? Math.max(0, p.sprite.position.y / 0.65) : 1;
      p.sprite.material.opacity = 0.82 * fade;

      if (p.sprite.position.y < 0.08 || p.sprite.position.x < 7.0 || p.sprite.position.x > 18.2) {
        p.sprite.position.set(
          8.4 + Math.random() * 9.0,
          4.2 + Math.random() * 1.6,
          -3.6 + Math.random() * 7.2
        );
      }
    }
  }

  _initSummerGlints() {
    this.summerGlintGroup = new THREE.Group();
    this.summerGlintGroup.name = 'summer-garden-glints';
    this.summerGlintGroup.visible = false;
    this.root.add(this.summerGlintGroup);

    const count = 16;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: i % 2 === 0 ? this.textures.sparkle : this.textures.glowWarm,
        color: i % 3 === 0 ? 0xfff2a8 : 0xffdf78,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const baseX = 7.8 + Math.random() * 9.4;
      const baseY = 0.45 + Math.random() * 2.6;
      const baseZ = -3.4 + Math.random() * 7.0;
      const size = 0.11 + Math.random() * 0.11;
      sprite.position.set(baseX, baseY, baseZ);
      sprite.scale.set(size, size, 1);
      this.summerGlintGroup.add(sprite);

      this.summerGlints.push({
        sprite,
        baseX,
        baseY,
        baseZ,
        size,
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 0.55
      });
    }
    this._summerGlintFactor = 0;
  }

  _updateSummerGlints(dt, time, hour, weather) {
    if (!this.summerGlintGroup) return;
    const isSunnySummer =
      this.currentSeason === 'summer' && weather !== 'rain' && weather !== 'storm' && hour >= 7 && hour <= 19;
    this._summerGlintFactor = THREE.MathUtils.lerp(
      this._summerGlintFactor,
      isSunnySummer ? 1 : 0,
      Math.min(1, dt * 1.8)
    );
    this.summerGlintGroup.visible = this._summerGlintFactor > 0.01;
    if (!this.summerGlintGroup.visible) return;

    for (const g of this.summerGlints) {
      const t = time * g.speed + g.phase;
      g.sprite.position.set(
        g.baseX + Math.sin(t) * 0.32,
        g.baseY + Math.cos(t * 0.85) * 0.2,
        g.baseZ + Math.sin(t * 0.7 + 1.1) * 0.26
      );
      const twinkle = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.4 + g.phase), 1.8);
      g.sprite.material.opacity = this._summerGlintFactor * twinkle * 0.72;
      const sc = g.size * (0.78 + twinkle * 0.44);
      g.sprite.scale.set(sc, sc, 1);
    }
  }

  _initAutumnLeaves() {
    this.autumnLeafGroup = new THREE.Group();
    this.autumnLeafGroup.name = 'autumn-falling-leaves';
    this.autumnLeafGroup.visible = false;
    this.root.add(this.autumnLeafGroup);

    const palette = [0xf0b83a, 0xe67c2c, 0xc94a28, 0xf2cf4a, 0xd96628];
    const count = 26;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.textures.leaf,
        color: palette[i % palette.length],
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const x = 7.4 + Math.random() * 10.2;
      const y = 0.3 + Math.random() * 5.8;
      const z = -4.0 + Math.random() * 8.0;
      const size = 0.16 + Math.random() * 0.11;
      sprite.position.set(x, y, z);
      sprite.scale.set(size, size, 1);
      mat.rotation = Math.random() * Math.PI * 2;
      this.autumnLeafGroup.add(sprite);

      this.autumnLeaves.push({
        sprite,
        fallSpeed: 0.52 + Math.random() * 0.38,
        swayAmp: 0.45 + Math.random() * 0.45,
        swayFreq: 1.1 + Math.random() * 1.1,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 1.8),
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  _updateAutumnLeaves(dt, time) {
    if (!this.autumnLeafGroup) return;
    const active = this.currentSeason === 'autumn';
    this.autumnLeafGroup.visible = active;
    if (!active) return;

    for (const l of this.autumnLeaves) {
      l.sprite.position.y -= l.fallSpeed * dt;
      l.sprite.position.x += (Math.sin(time * l.swayFreq + l.phase) * l.swayAmp - 0.16) * dt;
      l.sprite.position.z += Math.cos(time * l.swayFreq * 0.8 + l.phase) * l.swayAmp * 0.65 * dt;
      l.sprite.material.rotation += l.spinSpeed * dt;
      const fade = l.sprite.position.y < 0.55 ? Math.max(0, l.sprite.position.y / 0.55) : 1;
      l.sprite.material.opacity = 0.92 * fade;

      if (l.sprite.position.y < 0.08 || l.sprite.position.x < 6.9 || l.sprite.position.x > 18.4) {
        l.sprite.position.set(
          7.6 + Math.random() * 10.2,
          4.8 + Math.random() * 1.8,
          -4.0 + Math.random() * 8.0
        );
      }
    }
  }

  _spawnSnowflakePosition(outArr, idx) {
    // Schnee fällt im Garten UND über der Schnurr-Allee – niemals im warmen Hausinneren!
    // 55 % Garten & rechter Hof, 35 % Vorgarten & Schnurr-Allee (z: 4.35..13.5), 10 % linker Rand (x: -18..-10)
    const r = Math.random();
    let x;
    let z;
    if (r < 0.55) {
      x = 6.9 + Math.random() * 15.5;
      z = -5.2 + Math.random() * 17.5;
    } else if (r < 0.9) {
      x = -16.5 + Math.random() * 38.0;
      z = 4.35 + Math.random() * 9.2;
    } else {
      x = -17.5 + Math.random() * 7.6;
      z = -5.2 + Math.random() * 10.5;
    }
    outArr[idx] = x;
    outArr[idx + 1] = 8.4 + Math.random() * 2.8;
    outArr[idx + 2] = z;
  }

  _initSnowfall() {
    const count = 160;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      this._spawnSnowflakePosition(positions, i * 3);
      positions[i * 3 + 1] = Math.random() * 10.5;
      speeds[i] = 0.72 + Math.random() * 0.65;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.snowflake,
      color: 0xffffff,
      size: 0.24,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });

    const points = new THREE.Points(geo, mat);
    points.name = 'winter-snowfall';
    points.visible = false;
    this.root.add(points);

    this.snowfall = {
      points,
      positions,
      speeds,
      phases,
      count,
      opacity: 0
    };
  }

  _updateSnowfall(dt, time, weather) {
    if (!this.snowfall) return;
    const isWinter = this.currentSeason === 'winter';
    const isDense = isWinter && (weather === 'rain' || weather === 'storm');
    const targetOp = !isWinter ? 0 : isDense ? 0.94 : 0.66;

    this.snowfall.opacity = THREE.MathUtils.lerp(
      this.snowfall.opacity,
      targetOp,
      Math.min(1, dt * 2.4)
    );
    this.snowfall.points.visible = this.snowfall.opacity > 0.01;
    if (!this.snowfall.points.visible) return;

    this.snowfall.points.material.opacity = this.snowfall.opacity;
    this.snowfall.points.material.size = isDense ? 0.27 : 0.22;

    const activeCount = isDense ? this.snowfall.count : Math.floor(this.snowfall.count * 0.55);
    this.snowfall.points.geometry.setDrawRange(0, activeCount);

    const pos = this.snowfall.positions;
    const speedMult = isDense ? 1.55 : 0.9;
    const windX = isDense ? -0.52 : -0.18;

    for (let i = 0; i < activeCount; i++) {
      const idx = i * 3;
      const phase = this.snowfall.phases[i];
      const spd = this.snowfall.speeds[i] * speedMult;

      pos[idx] += (windX + Math.sin(time * 1.4 + phase) * 0.34) * dt;
      pos[idx + 1] -= spd * dt;
      pos[idx + 2] += Math.cos(time * 1.15 + phase) * 0.26 * dt;

      // Falls eine Flocke ins warme Hausinnere driftet oder den Boden erreicht -> oben draußen neu starten
      const inHouse =
        pos[idx] > -9.6 && pos[idx] < 6.75 && pos[idx + 2] > -4.2 && pos[idx + 2] < 4.15;
      if (pos[idx + 1] < 0.04 || inHouse) {
        this._spawnSnowflakePosition(pos, idx);
      }
    }
    this.snowfall.points.geometry.attributes.position.needsUpdate = true;
  }

  // ===========================================================================
  // 3. INTERAKTIVE 3D-SPIELZEUGE (Rotes Band, Hüpfball, Leckerlis, Laserpunkt)
  // ===========================================================================

  _initRibbon() {
    const nodeCount = 16;
    const nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push(new THREE.Vector3(-5.5 - i * 0.1, 0.05, 0.5));
    }

    // Geschmeidiges 16-gliedriges Satin-Band als dynamischer Triangle-Strip
    const positions = new Float32Array(nodeCount * 2 * 3);
    const indices = [];
    for (let i = 0; i < nodeCount - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);

    const mat = new THREE.MeshStandardMaterial({
      color: 0xd93644,
      emissive: 0x450b12,
      emissiveIntensity: 0.2,
      roughness: 0.38,
      metalness: 0.08,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'red-ribbon';
    mesh.frustumCulled = false;

    // Kleiner verspielter Knoten / Schleifenkopf am Bandanfang
    const bowGroup = new THREE.Group();
    const knotMat = new THREE.MeshStandardMaterial({ color: 0xe63e4d, roughness: 0.35 });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), knotMat);
    bowGroup.add(knot);
    const loopGeo = new THREE.TorusGeometry(0.06, 0.018, 6, 12);
    const loopL = new THREE.Mesh(loopGeo, knotMat);
    loopL.position.x = -0.055;
    loopL.rotation.y = 0.4;
    const loopR = new THREE.Mesh(loopGeo, knotMat);
    loopR.position.x = 0.055;
    loopR.rotation.y = -0.4;
    bowGroup.add(loopL, loopR);

    const container = new THREE.Group();
    container.add(mesh, bowGroup);
    container.visible = false;
    this.root.add(container);

    this.ribbon = {
      container,
      mesh,
      bowGroup,
      nodes,
      positions,
      nodeCount,
      segmentLen: 0.115,
      active: false,
      idleFadeTimer: 0,
      lastHead: new THREE.Vector3(),
      speed: 0,
      initialized: false
    };
  }

  /**
   * Aktualisiert das 16-gliedrige rote Spielband entlang der Bodenposition.
   */
  updateRibbon(active, targetPos, dt = 0.016) {
    const r = this.ribbon;
    if (!active || !targetPos) {
      if (r.active) {
        r.active = false;
        r.idleFadeTimer = 0.3;
      }
      if (r.idleFadeTimer <= 0) {
        r.container.visible = false;
      }
      return;
    }

    const clampedDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    const target = toVec3(targetPos);
    const floorY = resolveFloorY(target);
    target.y = Math.max(target.y, floorY + 0.045);

    if (!r.active || !r.initialized) {
      for (let i = 0; i < r.nodeCount; i++) {
        r.nodes[i].set(target.x - i * r.segmentLen * 0.7, floorY + 0.045, target.z);
      }
      r.lastHead.copy(target);
      r.initialized = true;
    }

    r.active = true;
    r.idleFadeTimer = 0.3;
    r.container.visible = true;

    // Kopf folgt sanft dem Cursor/Finger
    const follow = 1 - Math.exp(-clampedDt * 24);
    r.nodes[0].lerp(target, follow);
    r.speed = r.nodes[0].distanceTo(r.lastHead) / clampedDt;
    r.lastHead.copy(r.nodes[0]);

    // 16-gliedrige physikalische Follow-Kette mit sanfter Bodenauflage & Wellenbewegung
    const nowSec = performance.now() * 0.001;
    for (let i = 1; i < r.nodeCount; i++) {
      const prev = r.nodes[i - 1];
      const curr = r.nodes[i];
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dz = curr.z - prev.z;
      const dist = Math.hypot(dx, dy, dz) || 0.0001;
      const ratio = r.segmentLen / dist;

      curr.x = prev.x + dx * ratio;
      curr.z = prev.z + dz * ratio;
      // Schwerkraft zieht den Rest des Bandes geschmeidig auf den Boden
      const desiredY = floorY + 0.03 + Math.max(0, 1 - i / 6) * 0.025;
      curr.y = THREE.MathUtils.lerp(prev.y + dy * ratio, desiredY, Math.min(1, clampedDt * 12));
      if (curr.y < floorY + 0.022) curr.y = floorY + 0.022;
    }

    // Triangle-Strip-Vertices neu berechnen
    const pos = r.positions;
    const up = new THREE.Vector3(0, 1, 0);
    const tangent = new THREE.Vector3();
    const side = new THREE.Vector3();

    for (let i = 0; i < r.nodeCount; i++) {
      const curr = r.nodes[i];
      const next = r.nodes[Math.min(r.nodeCount - 1, i + 1)];
      const prev = r.nodes[Math.max(0, i - 1)];
      tangent.subVectors(next, prev);
      if (tangent.lengthSq() < 1e-6) tangent.set(1, 0, 0);
      tangent.normalize();

      side.crossVectors(tangent, up);
      if (side.lengthSq() < 1e-6) side.set(0, 0, 1);
      side.normalize();

      const t = i / (r.nodeCount - 1);
      // Leicht verjüngendes Band mit zartem Flatter-Welle am Ende
      const halfWidth = 0.052 * (1 - t * 0.35);
      const flutter = Math.sin(nowSec * 9 - i * 0.6) * 0.015 * t * Math.min(1, r.speed * 0.3);

      const idx = i * 6;
      pos[idx] = curr.x + side.x * halfWidth;
      pos[idx + 1] = curr.y + 0.01 + flutter;
      pos[idx + 2] = curr.z + side.z * halfWidth;

      pos[idx + 3] = curr.x - side.x * halfWidth;
      pos[idx + 4] = curr.y + 0.01 - flutter;
      pos[idx + 5] = curr.z - side.z * halfWidth;
    }

    r.mesh.geometry.attributes.position.needsUpdate = true;
    r.mesh.geometry.computeVertexNormals();

    // Schleife am Kopf ausrichten
    r.bowGroup.position.copy(r.nodes[0]);
    r.bowGroup.position.y += 0.025;
    if (r.nodes.length > 1) {
      const dx = r.nodes[0].x - r.nodes[1].x;
      const dz = r.nodes[0].z - r.nodes[1].z;
      if (dx * dx + dz * dz > 1e-5) {
        r.bowGroup.rotation.y = Math.atan2(dx, dz);
      }
    }
  }

  _initBall() {
    const radius = 0.17;
    const geo = new THREE.SphereGeometry(radius, 20, 16);
    const mat = new THREE.MeshStandardMaterial({
      map: this.textures.ball,
      roughness: 0.42,
      metalness: 0.04
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'bouncy-ball';
    mesh.castShadow = true;
    mesh.visible = false;
    this.root.add(mesh);

    this.ball = {
      mesh,
      radius,
      active: false,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      floorY: 0,
      restTimer: 0,
      onBounce: null
    };
  }

  /**
   * Wirft den bunten Hüpfball von `fromPos` nach `toPos` (oder direkt zu `fromPos`, falls nur 1 Argument).
   */
  throwBall(fromPos, toPos) {
    const b = this.ball;
    const hasTwo = Boolean(toPos);
    const target = toVec3(hasTwo ? toPos : fromPos);
    const start = hasTwo
      ? toVec3(fromPos)
      : new THREE.Vector3(target.x - 1.4, target.y + 1.9, target.z + 2.4);

    b.floorY = resolveFloorY(target);
    b.pos.set(start.x, Math.max(start.y, b.floorY + 0.55), start.z);

    // Schöner Wurf-Bogen Richtung Ziel
    const flightTime = 0.58;
    const gravity = 14.5;
    const vx = THREE.MathUtils.clamp((target.x - b.pos.x) / flightTime, -9.5, 9.5);
    const vz = THREE.MathUtils.clamp((target.z - b.pos.z) / flightTime, -7.5, 7.5);
    const vy = Math.max(
      2.6,
      (b.floorY + b.radius - b.pos.y + 0.5 * gravity * flightTime * flightTime) / flightTime
    );

    b.vel.set(vx, Math.min(vy, 7.5), vz);
    b.active = true;
    b.restTimer = 0;
    b.mesh.visible = true;
    b.mesh.scale.setScalar(1);
    b.mesh.position.copy(b.pos);
    return b.pos.clone();
  }

  /**
   * Erlaubt es Tieren, den Ball anzustupsen!
   */
  nudgeBall(dirX, dirZ, force = 3.2) {
    const b = this.ball;
    if (!b.active) return;
    const len = Math.hypot(dirX, dirZ) || 1;
    b.vel.x += (dirX / len) * force;
    b.vel.z += (dirZ / len) * force;
    b.vel.y = Math.max(b.vel.y, 1.5);
    b.restTimer = 0;
  }

  /**
   * Nimmt den Bodenball auf (z. B. wenn ein Hund ihn im Maul trägt).
   */
  pickupBall() {
    if (!this.ball) return;
    this.ball.active = false;
    this.ball.mesh.visible = false;
    this.ball.restTimer = 0;
  }

  hideBall() {
    this.pickupBall();
  }

  /**
   * Legt den Hüpfball mit kleinem fröhlichem Hopser und Sparkles an einer Weltposition ab.
   */
  dropBallAt(pos) {
    const b = this.ball;
    if (!b) return null;
    const target = toVec3(pos);
    b.floorY = resolveFloorY(target);
    b.pos.set(target.x, b.floorY + b.radius + 0.18, target.z);
    b.vel.set((Math.random() - 0.5) * 0.6, 1.9, 0.5);
    b.active = true;
    b.mesh.visible = true;
    b.mesh.scale.setScalar(1);
    b.mesh.position.copy(b.pos);
    b.restTimer = 0;
    this.spawnSparkles(b.pos, 5, '#e8ff78');
    return b.pos.clone();
  }

  _updateBall(dt) {
    const b = this.ball;
    if (!b.active) return;

    const gravity = 14.5;
    b.vel.y -= gravity * dt;
    b.pos.addScaledVector(b.vel, dt);

    // Boden-Aufprall mit Elastizität
    const minY = b.floorY + b.radius;
    if (b.pos.y <= minY) {
      b.pos.y = minY;
      if (b.vel.y < -0.95) {
        b.vel.y = -b.vel.y * 0.66;
        b.vel.x *= 0.88;
        b.vel.z *= 0.88;
        this.spawnDust({ x: b.pos.x, y: b.floorY, z: b.pos.z }, 2);
      } else {
        b.vel.y = 0;
        // Sanfte Rollreibung
        const damp = Math.exp(-dt * 1.65);
        b.vel.x *= damp;
        b.vel.z *= damp;
      }
    }

    // Raum- & Weltgrenzen (Dachboden oder Erdgeschoss Haus+Garten)
    let minX = -9.1;
    let maxX = 16.5;
    let minZ = -2.55;
    let maxZ = 2.65;

    if (b.floorY > 2.5) {
      minX = ROOMS.loft.bounds.minX + b.radius;
      maxX = ROOMS.loft.bounds.maxX - b.radius;
      minZ = ROOMS.loft.bounds.minZ + b.radius;
      maxZ = ROOMS.loft.bounds.maxZ - b.radius;
    } else if (b.pos.x > 6.6) {
      minZ = ROOMS.garden.bounds.minZ + b.radius;
      maxZ = ROOMS.garden.bounds.maxZ - b.radius;
    }

    if (b.pos.x < minX) {
      b.pos.x = minX;
      b.vel.x = Math.abs(b.vel.x) * 0.72;
    } else if (b.pos.x > maxX) {
      b.pos.x = maxX;
      b.vel.x = -Math.abs(b.vel.x) * 0.72;
    }

    if (b.pos.z < minZ) {
      b.pos.z = minZ;
      b.vel.z = Math.abs(b.vel.z) * 0.72;
    } else if (b.pos.z > maxZ) {
      b.pos.z = maxZ;
      b.vel.z = -Math.abs(b.vel.z) * 0.72;
    }

    // Realistisches Rollen entsprechend der Geschwindigkeit
    const horizSpeed = Math.hypot(b.vel.x, b.vel.z);
    if (horizSpeed > 0.02) {
      b.mesh.rotation.z -= (b.vel.x * dt) / b.radius;
      b.mesh.rotation.x += (b.vel.z * dt) / b.radius;
      b.restTimer = 0;
    } else if (b.pos.y <= minY + 0.01) {
      b.restTimer += dt;
    }

    b.mesh.position.copy(b.pos);

    // Nach langer Ruhezeit sanft ausblenden
    if (b.restTimer > 20) {
      const fade = Math.max(0, 1 - (b.restTimer - 20) / 0.8);
      b.mesh.scale.setScalar(Math.max(0.01, fade));
      if (fade <= 0.01) {
        b.active = false;
        b.mesh.visible = false;
      }
    }
  }

  _buildTreatMesh(kind) {
    const group = new THREE.Group();
    if (kind === 'fish') {
      // Süßer knuspriger Fisch-Keks
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xe89454,
        roughness: 0.65
      });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), bodyMat);
      body.scale.set(1.35, 0.55, 0.75);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.11, 5), bodyMat);
      tail.rotation.z = -Math.PI / 2;
      tail.position.x = -0.13;
      tail.scale.set(1, 1, 0.45);
      group.add(body, tail);
    } else {
      // Süßer kleiner Knochen-Keks
      const boneMat = new THREE.MeshStandardMaterial({
        color: 0xe6be8a,
        roughness: 0.72
      });
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 8), boneMat);
      bar.rotation.z = Math.PI / 2;
      const knobGeo = new THREE.SphereGeometry(0.042, 8, 6);
      const offsets = [
        [-0.08, 0, -0.028],
        [-0.08, 0, 0.028],
        [0.08, 0, -0.028],
        [0.08, 0, 0.028]
      ];
      group.add(bar);
      for (const [ox, oy, oz] of offsets) {
        const knob = new THREE.Mesh(knobGeo, boneMat);
        knob.position.set(ox, oy, oz);
        group.add(knob);
      }
    }
    group.castShadow = true;
    return group;
  }

  /**
   * Wirft ein kleines fisch- oder knochenförmiges 3D-Leckerli im Bogen.
   */
  throwTreat(fromPos, toPos) {
    // Begrenze maximale aktive Leckerlis
    while (this.treats.length >= 8) {
      const old = this.treats.shift();
      this.root.remove(old.mesh);
    }

    const hasTwo = Boolean(toPos);
    const target = toVec3(hasTwo ? toPos : fromPos);
    const start = hasTwo
      ? toVec3(fromPos)
      : new THREE.Vector3(target.x - 0.8, target.y + 1.8, target.z + 1.8);

    const floorY = resolveFloorY(target);
    const id = `treat-${++this._treatCounter}`;
    const kind = this._treatCounter % 2 === 0 ? 'bone' : 'fish';
    const mesh = this._buildTreatMesh(kind);

    const startPos = new THREE.Vector3(start.x, Math.max(start.y, floorY + 0.5), start.z);
    const endPos = new THREE.Vector3(
      THREE.MathUtils.clamp(target.x, -9.1, 16.5),
      floorY + 0.055,
      THREE.MathUtils.clamp(target.z, -3.4, 3.8)
    );

    mesh.position.copy(startPos);
    this.root.add(mesh);

    const treat = {
      id,
      kind,
      mesh,
      startPos,
      endPos,
      pos: startPos.clone(),
      floorY,
      flightProgress: 0,
      flightDuration: 0.48,
      landed: false,
      age: 0
    };
    this.treats.push(treat);
    return id;
  }

  /**
   * Lässt ein Tier das Leckerli mit passender ID verspeisen (inkl. Krümel-Effekt).
   */
  consumeTreat(id) {
    const idx = this.treats.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    const [treat] = this.treats.splice(idx, 1);
    this.spawnCrumbs(treat.pos, 6);
    this.root.remove(treat.mesh);
    return true;
  }

  _updateTreats(dt, time) {
    for (let i = this.treats.length - 1; i >= 0; i--) {
      const tr = this.treats[i];
      tr.age += dt;
      if (!tr.landed) {
        tr.flightProgress = Math.min(1, tr.flightProgress + dt / tr.flightDuration);
        const u = tr.flightProgress;
        tr.pos.lerpVectors(tr.startPos, tr.endPos, u);
        // Parabel-Bogen in der Luft
        tr.pos.y += Math.sin(u * Math.PI) * 1.15;
        tr.mesh.position.copy(tr.pos);
        tr.mesh.rotation.y += dt * 7.5;
        tr.mesh.rotation.x += dt * 5.0;

        if (u >= 1) {
          tr.landed = true;
          tr.pos.copy(tr.endPos);
          tr.mesh.position.copy(tr.pos);
          tr.mesh.rotation.x = 0;
          this.spawnSparkles(tr.pos, 3, '#ffe394');
        }
      } else {
        // Zartes lockendes Wackeln am Boden
        tr.mesh.position.y = tr.endPos.y + Math.sin(time * 3.8 + i) * 0.01;
        // Alte ungefressene Leckerlis nach 45s sanft entfernen
        if (tr.age > 45) {
          this.root.remove(tr.mesh);
          this.treats.splice(i, 1);
        }
      }
    }
  }

  _initLaser() {
    const group = new THREE.Group();
    group.name = 'laser-dot';

    const coreGeo = new THREE.CircleGeometry(0.055, 16);
    coreGeo.rotateX(-Math.PI / 2);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xff2b3d,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const core = new THREE.Mesh(coreGeo, coreMat);

    const haloGeo = new THREE.PlaneGeometry(0.42, 0.42);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      map: this.textures.glowLaser,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.y = 0.004;

    group.add(core, halo);
    group.visible = false;
    this.root.add(group);

    this.laser = {
      group,
      core,
      halo,
      active: false,
      onWall: false,
      pos: new THREE.Vector3(),
      normal: new THREE.Vector3(0, 1, 0),
      _upAxis: new THREE.Vector3(0, 1, 0),
      _tmpNorm: new THREE.Vector3()
    };
  }

  /**
   * Leuchtender roter Laserpunkt mit weichem Glow auf Boden ODER Wand (mit Normalen-Ausrichtung).
   */
  updateLaser(active, pos, normal = null) {
    if (!active || !pos) {
      this.laser.active = false;
      this.laser.onWall = false;
      this.laser.group.visible = false;
      return;
    }
    const p = toVec3(pos);
    this.laser.active = true;

    if (normal) {
      const normVec = toVec3(normal, this.laser._tmpNorm);
      if (normVec.lengthSq() > 1e-6) {
        normVec.normalize();
      } else {
        normVec.set(0, 1, 0);
      }
      const onWall = Math.abs(normVec.y) < 0.5;
      this.laser.normal.copy(normVec);
      this.laser.onWall = onWall;

      // Exakt 0.025m entlang der Oberflächennormale versetzen (niemals Z-Fighting an Wänden!)
      this.laser.pos.copy(p).addScaledVector(normVec, 0.025);
      if (!onWall) {
        const floorY = resolveFloorY(p);
        if (this.laser.pos.y < floorY + 0.025) {
          this.laser.pos.y = floorY + 0.025;
        }
      }
      this.laser.group.quaternion.setFromUnitVectors(this.laser._upAxis, normVec);
    } else {
      const floorY = resolveFloorY(p);
      this.laser.normal.set(0, 1, 0);
      this.laser.onWall = false;
      this.laser.pos.set(p.x, Math.max(p.y, floorY) + 0.025, p.z);
      this.laser.group.quaternion.identity();
    }

    this.laser.group.position.copy(this.laser.pos);
    this.laser.group.visible = true;
  }

  /**
   * Gibt alle aktuell aktiven Spielzeuge für die Tier-KI zurück.
   */
  getActiveToys() {
    const r = this.ribbon;
    const b = this.ball;
    const l = this.laser;

    const ribbonHead = r.nodes[0];
    const ribbonTail = r.nodes[r.nodeCount - 1];

    return {
      ribbon: r.active
        ? {
            active: true,
            x: ribbonHead.x,
            y: ribbonHead.y,
            z: ribbonHead.z,
            pos: ribbonHead.clone(),
            position: ribbonHead.clone(),
            tailPos: ribbonTail.clone(),
            speed: r.speed
          }
        : null,
      ball: b.active
        ? {
            active: true,
            x: b.pos.x,
            y: b.pos.y,
            z: b.pos.z,
            pos: b.pos.clone(),
            position: b.pos.clone(),
            moving: b.vel.lengthSq() > 0.04,
            speed: b.vel.length()
          }
        : null,
      treats: this.treats.map((t) => ({
        id: t.id,
        kind: t.kind,
        x: t.pos.x,
        y: t.pos.y,
        z: t.pos.z,
        pos: t.pos.clone(),
        position: t.pos.clone(),
        landed: t.landed
      })),
      laser: l.active
        ? {
            active: true,
            x: l.pos.x,
            y: l.pos.y,
            z: l.pos.z,
            pos: l.pos.clone(),
            position: l.pos.clone(),
            normal: l.normal.clone(),
            onWall: Boolean(l.onWall)
          }
        : null
    };
  }

  // ===========================================================================
  // 4. EINSAMMELBARE SCHÄTZE
  // ===========================================================================

  _buildTreasureMesh(treasure) {
    const group = new THREE.Group();
    const kind = treasure.kind || treasure.type || 'coin';
    const meta = { interact: 'treasure', treasureId: treasure.id };
    group.userData = { ...meta };

    const visual = new THREE.Group();

    if (kind === 'clover') {
      // Glücksklee mit 4 herzförmigen Blättern
      const leafMat = new THREE.MeshStandardMaterial({
        color: 0x4ec96f,
        emissive: 0x1a5c2d,
        emissiveIntensity: 0.35,
        roughness: 0.35
      });
      const leafGeo = new THREE.SphereGeometry(0.11, 10, 8);
      leafGeo.scale(1.1, 0.38, 1.1);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.position.set(Math.cos(a) * 0.1, 0.24, Math.sin(a) * 0.1);
        visual.add(leaf);
      }
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.025, 0.2, 6),
        leafMat
      );
      stem.position.y = 0.12;
      visual.add(stem);
    } else if (kind === 'pouch' || kind === 'gift' || kind === 'bag') {
      // Süßes kleines Geschenk-Säckchen mit roter Schleife
      const bagMat = new THREE.MeshStandardMaterial({
        color: 0xf4c44e,
        emissive: 0x5c3e08,
        emissiveIntensity: 0.25,
        roughness: 0.55
      });
      const bag = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), bagMat);
      bag.scale.set(1, 1.12, 1);
      bag.position.y = 0.22;
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 10), bagMat);
      top.rotation.x = Math.PI;
      top.position.y = 0.39;
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(0.095, 0.024, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xd94352, roughness: 0.4 })
      );
      tie.rotation.x = Math.PI / 2;
      tie.position.y = 0.35;
      visual.add(bag, top, tie);
    } else {
      // Goldener glitzernder Pfoten-Taler
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffd54f,
        emissive: 0x8a5b08,
        emissiveIntensity: 0.38,
        metalness: 0.58,
        roughness: 0.22
      });
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20), goldMat);
      coin.rotation.x = Math.PI / 2;
      coin.position.y = 0.28;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 8, 22), goldMat);
      rim.position.y = 0.28;
      visual.add(coin, rim);
    }

    // Weicher glitzernder Boden-Halo
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textures.glowWarm,
        color: kind === 'clover' ? 0x9effa8 : 0xffe484,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.y = 0.26;
    halo.scale.set(0.82, 0.82, 1);

    // Unsichtbare etwas großzügigere Klick-Hitbox für komfortables Einsammeln
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.y = 0.28;

    group.add(visual, halo, hitSphere);
    group.traverse((child) => {
      child.userData = { ...meta };
    });

    const floorY =
      typeof treasure.y === 'number'
        ? treasure.y
        : treasure.room && ROOMS[treasure.room]
        ? ROOMS[treasure.room].floorY
        : 0;
    group.position.set(treasure.x || 0, floorY, treasure.z || 0);

    return {
      id: treasure.id,
      group,
      visual,
      halo,
      baseY: floorY,
      phase: Math.random() * Math.PI * 2
    };
  }

  /**
   * Synchronisiert die angezeigten 3D-Schätze mit der Liste aus der Simulation.
   */
  syncTreasures(treasures = []) {
    const incomingIds = new Set();

    for (const t of treasures) {
      if (!t || !t.id) continue;
      incomingIds.add(t.id);

      const existing = this.treasureMeshes.get(t.id);
      if (existing) {
        const floorY =
          typeof t.y === 'number'
            ? t.y
            : t.room && ROOMS[t.room]
            ? ROOMS[t.room].floorY
            : existing.baseY;
        existing.baseY = floorY;
        existing.group.position.set(t.x || 0, floorY, t.z || 0);
      } else {
        const entry = this._buildTreasureMesh(t);
        this.treasureGroup.add(entry.group);
        this.treasureMeshes.set(t.id, entry);
      }
    }

    for (const [id, entry] of this.treasureMeshes.entries()) {
      if (!incomingIds.has(id)) {
        this.treasureGroup.remove(entry.group);
        entry.group.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
        this.treasureMeshes.delete(id);
      }
    }
  }

  /**
   * Praktische Liste der Schatz-3D-Gruppen für Raycasting.
   */
  getTreasureObjects() {
    return Array.from(this.treasureMeshes.values()).map((e) => e.group);
  }

  _updateTreasures(dt, time) {
    for (const entry of this.treasureMeshes.values()) {
      const bob = Math.sin(time * 2.8 + entry.phase) * 0.08;
      entry.visual.position.y = bob;
      entry.visual.rotation.y += dt * 1.9;
      const pulse = 0.72 + 0.25 * Math.sin(time * 4.2 + entry.phase);
      entry.halo.scale.set(pulse * 0.9, pulse * 0.9, 1);
      entry.halo.position.y = 0.26 + bob;
    }
  }

  // ===========================================================================
  // HAUPT-UPDATE
  // ===========================================================================

  update(dt, time = 0, hour = 12, weather = 'sunny') {
    const clampedDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);

    this._updateParticles(clampedDt);
    this._updateButterflies(clampedDt, time, weather);
    this._updateGoldenButterflies(clampedDt, time);
    this._updateFireflies(clampedDt, time, hour);
    this._updateRain(clampedDt, weather);
    this._updateLightningBolts(clampedDt);
    this._updateShootingStars(clampedDt);
    this._updateSunDust(clampedDt, time, hour, weather);
    this._updateSpringPetals(clampedDt, time);
    this._updateSummerGlints(clampedDt, time, hour, weather);
    this._updateAutumnLeaves(clampedDt, time);
    this._updateSnowfall(clampedDt, time, weather);
    this._updateBall(clampedDt);
    this._updateTreats(clampedDt, time);
    this._updateTreasures(clampedDt, time);

    // Laser-Pulsieren (kreisrund in der lokalen XZ-Ebene des Laser-Punkts)
    if (this.laser.active) {
      const pulse = 0.88 + Math.sin(time * 16) * 0.16;
      this.laser.halo.scale.set(pulse, 1, pulse);
    }

    // Rotes Band nach kurzem Loslassen ausblenden
    if (!this.ribbon.active && this.ribbon.idleFadeTimer > 0) {
      this.ribbon.idleFadeTimer -= clampedDt;
      if (this.ribbon.idleFadeTimer <= 0) {
        this.ribbon.container.visible = false;
      }
    }
  }
}
