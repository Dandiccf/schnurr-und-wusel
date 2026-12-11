import * as THREE from '../../../vendor/three.module.min.js';
import { ROOMS } from '../../data/catalog.js?v=38';
import { createFeltTexture } from '../textures.js';
import {
  ITEM_MAP,
  tagTree,
  setShadows,
  disposeObject3D,
  createRoundedRectShape,
  createSkyGlowTexture
} from './houseHelpers.js?v=38';

/**
 * Handgewebte Chalet-Teppich-Textur (Creme, Terrakotta & Tannengrün mit gesticktem Zierstich-Rand).
 */
function createChaletRugTexture() {
  if (typeof document === 'undefined') return null;
  const w = 384;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Creme-Wollgrund
  ctx.fillStyle = '#f2e4cc';
  ctx.fillRect(0, 0, w, h);

  // Feine Webstruktur
  for (let y = 0; y < h; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(176, 146, 112, 0.14)' : 'rgba(255, 250, 240, 0.2)';
    ctx.fillRect(0, y, w, 2);
  }

  const cx = w * 0.5;
  const cy = h * 0.5;

  // Konzentrische ovale Chalet-Ringe in Tannengrün & Terrakotta
  ctx.strokeStyle = '#3f6e49';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.43, h * 0.41, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#c86644';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.34, h * 0.32, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#538257';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.25, h * 0.23, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Gesticktes Rauten-Motiv im Zentrum
  ctx.fillStyle = '#c86644';
  const drawDiamond = (dx, dy, rx, ry) => {
    ctx.beginPath();
    ctx.moveTo(dx, dy - ry);
    ctx.lineTo(dx + rx, dy);
    ctx.lineTo(dx, dy + ry);
    ctx.lineTo(dx - rx, dy);
    ctx.closePath();
    ctx.fill();
  };
  drawDiamond(cx, cy, 34, 24);
  ctx.fillStyle = '#f4e6cf';
  drawDiamond(cx, cy, 18, 12);
  ctx.fillStyle = '#3f6e49';
  drawDiamond(cx - 56, cy, 14, 10);
  drawDiamond(cx + 56, cy, 14, 10);

  // Gestickte cremefarbene Zierstiche am äußeren Tannengrün-Saum
  ctx.strokeStyle = '#faf0dc';
  ctx.lineWidth = 3;
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * w * 0.4;
    const y1 = cy + Math.sin(a) * h * 0.38;
    const x2 = cx + Math.cos(a) * w * 0.46;
    const y2 = cy + Math.sin(a) * h * 0.44;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Gedrechselte Kiefern-Baumscheiben-Jahresringe für das Kuschelnest.
 */
function createTreeSliceRingsTexture() {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const c = size * 0.5;
  ctx.fillStyle = '#dfb784';
  ctx.fillRect(0, 0, size, size);

  for (let r = 120; r >= 8; r -= 11) {
    ctx.strokeStyle = r % 22 === 0 ? 'rgba(136, 86, 44, 0.34)' : 'rgba(170, 114, 62, 0.24)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(c, c, r, r * 0.96, 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Handgewebte maritime Streifen-Teppich-Textur (Marineblau, Creme & warmer Sand mit Webstruktur).
 */
function createCoastalStripedRugTexture() {
  if (typeof document === 'undefined') return null;
  const w = 384;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warmer Creme-Baumwollgrund
  ctx.fillStyle = '#f6efe0';
  ctx.fillRect(0, 0, w, h);

  // Horizontale maritime Streifenbänder (Marineblau, Sand, Creme & zartes Meerblau)
  const bands = [
    { y: 0, h: 24, col: '#2f5680' },
    { y: 24, h: 12, col: '#f6efe0' },
    { y: 36, h: 16, col: '#decba8' },
    { y: 52, h: 14, col: '#f6efe0' },
    { y: 66, h: 10, col: '#7db4c2' },
    { y: 76, h: 14, col: '#f6efe0' },
    { y: 90, h: 26, col: '#345e8a' },
    { y: 116, h: 24, col: '#e5d4b4' },
    { y: 140, h: 26, col: '#345e8a' },
    { y: 166, h: 14, col: '#f6efe0' },
    { y: 180, h: 10, col: '#7db4c2' },
    { y: 190, h: 14, col: '#f6efe0' },
    { y: 204, h: 16, col: '#decba8' },
    { y: 220, h: 12, col: '#f6efe0' },
    { y: 232, h: 24, col: '#2f5680' }
  ];
  for (const b of bands) {
    ctx.fillStyle = b.col;
    ctx.fillRect(0, b.y, w, b.h);
  }

  // Feine Kreuz-Webstruktur für haptische Stop-Motion-Textil-Optik
  for (let y = 0; y < h; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255, 250, 240, 0.16)' : 'rgba(42, 58, 76, 0.08)';
    ctx.fillRect(0, y, w, 2);
  }
  for (let x = 0; x < w; x += 8) {
    ctx.fillStyle = 'rgba(255, 252, 245, 0.1)';
    ctx.fillRect(x, 0, 2, h);
  }

  // Dekorative weiße Steppstiche entlang der oberen & unteren Marine-Kante
  ctx.strokeStyle = '#faf5e8';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(14, 14);
  ctx.lineTo(w - 14, 14);
  ctx.moveTo(14, h - 14);
  ctx.lineTo(w - 14, h - 14);
  ctx.stroke();
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const furnitureModelsMethods = {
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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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

      case 'bakeryDisplay': {
        // 🥐 Mini-Keks-Etagere: Zweistöckige gedrechselte Holz-Etagere mit Croissants, Brezeln, Pfoten-Keksen, Glashaube & Schleife
        const pastryGold = new THREE.MeshStandardMaterial({ color: '#d88d3b', roughness: 0.54 });
        const pastryCrust = new THREE.MeshStandardMaterial({ color: '#b06024', roughness: 0.58 });
        const cookieMat = new THREE.MeshStandardMaterial({ color: '#e0a552', roughness: 0.62 });
        const chocoMat = new THREE.MeshStandardMaterial({ color: '#593118', roughness: 0.36 });
        const saltMat = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.85 });
        const bowMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#ef8e86', '#d66f68', false),
          bumpMap: bump,
          bumpScale: 0.025,
          roughness: 0.88
        });
        const clocheGlass = new THREE.MeshPhysicalMaterial({
          color: '#eef8ff',
          roughness: 0.08,
          metalness: 0.02,
          transparent: true,
          opacity: 0.28,
          depthWrite: false
        });

        // Gedrechselter Holz-Standfuß & Mittel-Spindel
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.07, 18), m.woodDark);
        foot.position.y = 0.035;
        const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 18), m.woodWarm);
        footRing.rotation.x = Math.PI / 2;
        footRing.position.y = 0.07;
        const lowerSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.058, 0.16, 12), m.woodWarm);
        lowerSpindle.position.y = 0.14;
        const upperSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.22, 12), m.woodWarm);
        upperSpindle.position.y = 0.34;
        const spindleBead = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), m.woodLight);
        spindleBead.position.y = 0.33;

        // Untere & obere Holz-Servierplatten mit sanft erhöhtem Rand
        const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.29, 0.036, 22), m.woodLight);
        tier1.position.y = 0.22;
        const tier1Rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.016, 8, 24), m.woodWarm);
        tier1Rim.rotation.x = Math.PI / 2;
        tier1Rim.position.y = 0.236;

        const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.032, 20), m.woodLight);
        tier2.position.y = 0.44;
        const tier2Rim = new THREE.Mesh(new THREE.TorusGeometry(0.212, 0.014, 8, 22), m.woodWarm);
        tier2Rim.rotation.x = Math.PI / 2;
        tier2Rim.position.y = 0.454;

        group.add(foot, footRing, lowerSpindle, upperSpindle, spindleBead, tier1, tier1Rim, tier2, tier2Rim);

        // Kleine 3D-Croissant-Hilfsfunktion
        const makeMiniCroissant = (cx, cy, cz, ry) => {
          const cr = new THREE.Group();
          cr.position.set(cx, cy, cz);
          cr.rotation.y = ry;
          const mid = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), pastryGold);
          mid.scale.set(1.25, 0.78, 0.92);
          cr.add(mid);
          for (const side of [-1, 1]) {
            const horn = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), pastryGold);
            horn.scale.set(1.1, 0.7, 0.85);
            horn.position.set(side * 0.045, -0.005, 0.018);
            horn.rotation.y = side * -0.45;
            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.04, 7), pastryCrust);
            tip.position.set(side * 0.072, -0.01, 0.042);
            tip.rotation.set(0.6, side * -0.6, side * -1.1);
            cr.add(horn, tip);
          }
          return cr;
        };

        // Kleine 3D-Brezel-Hilfsfunktion
        const makeMiniPretzel = (px, py, pz, ry) => {
          const pr = new THREE.Group();
          pr.position.set(px, py, pz);
          pr.rotation.y = ry;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 7, 16), pastryCrust);
          ring.rotation.x = Math.PI / 2;
          const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.065, 4, 6), pastryCrust);
          armL.rotation.set(Math.PI / 2, 0, 0.68);
          armL.position.set(0, 0.008, 0.004);
          const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.065, 4, 6), pastryCrust);
          armR.rotation.set(Math.PI / 2, 0, -0.68);
          armR.position.set(0, 0.008, 0.004);
          pr.add(ring, armL, armR);
          for (const [sx, sz] of [[-0.025, -0.02], [0.028, -0.015], [0.0, 0.032]]) {
            const s = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.008, 0.01), saltMat);
            s.position.set(sx, 0.018, sz);
            pr.add(s);
          }
          return pr;
        };

        // Kleiner 3D-Pfoten-Keks
        const makePawCookie = (kx, ky, kz, ry) => {
          const ck = new THREE.Group();
          ck.position.set(kx, ky, kz);
          ck.rotation.y = ry;
          const biscuit = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.054, 0.018, 12), cookieMat);
          const pad = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), chocoMat);
          pad.scale.set(1.1, 0.42, 1.0);
          pad.position.set(0, 0.011, 0.008);
          ck.add(biscuit, pad);
          for (const [tx, tz] of [[-0.022, -0.018], [0, -0.025], [0.022, -0.018]]) {
            const toe = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 5), chocoMat);
            toe.scale.set(1.0, 0.45, 1.0);
            toe.position.set(tx, 0.011, tz);
            ck.add(toe);
          }
          return ck;
        };

        // Untere Platte bestücken (2 Croissants, 2 Brezeln, 2 Pfoten-Kekse)
        group.add(
          makeMiniCroissant(-0.18, 0.268, 0.09, 0.4),
          makeMiniCroissant(0.18, 0.268, -0.08, -2.2),
          makeMiniPretzel(0.16, 0.252, 0.14, 0.5),
          makeMiniPretzel(-0.17, 0.252, -0.13, -0.7),
          makePawCookie(0.0, 0.248, 0.2, 0.1),
          makePawCookie(0.01, 0.248, -0.2, 2.9)
        );

        // Obere Platte bestücken (Pfoten-Kekse & goldenes Mini-Croissant unter der Glashaube!)
        group.add(
          makeMiniCroissant(0.0, 0.486, -0.02, 0.2),
          makePawCookie(-0.095, 0.466, 0.085, 0.35),
          makePawCookie(0.098, 0.466, 0.075, -0.45)
        );

        // Durchsichtige Mini-Glashaube + gedrechselter Messing-Knauf
        const cloche = new THREE.Mesh(
          new THREE.SphereGeometry(0.195, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
          clocheGlass
        );
        cloche.position.y = 0.456;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), m.brass);
        finial.position.y = 0.662;
        const finialNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.026, 8), m.brass);
        finialNeck.position.y = 0.645;
        group.add(cloche, finialNeck, finial);

        // Süße rosa Stoff-Schleife an der Vorderseite des Holz-Ständers
        const bowGroup = new THREE.Group();
        bowGroup.position.set(0, 0.35, 0.048);
        const knot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), bowMat);
        bowGroup.add(knot);
        for (const side of [-1, 1]) {
          const loop = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), bowMat);
          loop.scale.set(1.25, 0.72, 0.45);
          loop.position.set(side * 0.038, 0.008, 0.004);
          loop.rotation.z = side * 0.28;
          const tail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.068, 0.008), bowMat);
          tail.position.set(side * 0.024, -0.042, 0.004);
          tail.rotation.z = side * 0.24;
          bowGroup.add(loop, tail);
        }
        group.add(bowGroup);
        break;
      }

      case 'bubbleFountain': {
        // 🫧 Duft-Seifenblasen-Schale: Pastell-türkise Keramik-Schale auf Holzfüßchen mit schimmerndem Wasser & 5 Mini-Seifenblasen
        const ceramicTurquoise = new THREE.MeshStandardMaterial({
          color: '#7ed3d4',
          roughness: 0.24,
          metalness: 0.06
        });
        const ceramicInner = new THREE.MeshStandardMaterial({
          color: '#b4eceb',
          roughness: 0.28,
          metalness: 0.04
        });
        const waterMat = new THREE.MeshStandardMaterial({
          color: '#9cf0f4',
          emissive: new THREE.Color('#4ab9cc'),
          emissiveIntensity: 0.34,
          roughness: 0.12,
          metalness: 0.08,
          transparent: true,
          opacity: 0.88
        });

        // 4 gedrechselte warme Holzfüßchen + kleiner Holz-Standring
        const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 8, 22), m.woodWarm);
        footRing.rotation.x = Math.PI / 2;
        footRing.position.y = 0.095;
        group.add(footRing);

        const legGeo = new THREE.CylinderGeometry(0.028, 0.022, 0.11, 10);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const leg = new THREE.Mesh(legGeo, m.woodWarm);
          leg.position.set(Math.cos(a) * 0.21, 0.055, Math.sin(a) * 0.21);
          leg.rotation.z = -Math.cos(a) * 0.14;
          leg.rotation.x = Math.sin(a) * 0.14;
          group.add(leg);
        }

        // Pastell-türkise gerundete Keramik-Schale
        const bowlOuter = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 22, 14, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58),
          ceramicTurquoise
        );
        bowlOuter.scale.set(1.06, 0.72, 1.06);
        bowlOuter.position.y = 0.31;
        const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.028, 10, 26), m.ceramicCream);
        bowlRim.rotation.x = Math.PI / 2;
        bowlRim.position.y = 0.34;
        const bowlInner = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.11, 22), ceramicInner);
        bowlInner.position.y = 0.26;
        group.add(bowlOuter, bowlRim, bowlInner);

        // Schimmernde Duft-Wasseroberfläche & sanfter Wellenring
        const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(0.295, 22), waterMat);
        waterDisc.rotation.x = -Math.PI / 2;
        waterDisc.position.y = 0.325;
        const rippleRing = new THREE.Mesh(
          new THREE.RingGeometry(0.11, 0.132, 22),
          new THREE.MeshBasicMaterial({
            color: '#e8feff',
            transparent: true,
            opacity: 0.65,
            depthWrite: false
          })
        );
        rippleRing.rotation.x = -Math.PI / 2;
        rippleRing.position.y = 0.332;
        group.add(waterDisc, rippleRing);

        // Kleine schwimmende Pastell-Blütenblättchen im Duftwasser
        const petalMat = new THREE.MeshStandardMaterial({ color: '#f8bdd0', roughness: 0.65 });
        for (const [px, pz, ry] of [[-0.14, 0.08, 0.4], [0.15, -0.06, 1.8], [0.02, 0.16, 2.6]]) {
          const pet = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), petalMat);
          pet.scale.set(1.35, 0.22, 0.85);
          pet.position.set(px, 0.334, pz);
          pet.rotation.y = ry;
          group.add(pet);
        }

        // 5 schwebende schillernde Mini-Seifenblasen-Kugeln über der Schale (sanft wiegend über swayPivot!)
        const bubblePivot = new THREE.Group();
        bubblePivot.position.set(0, 0.34, 0);
        const bubbleSpecs = [
          { pos: [-0.09, 0.14, 0.05], r: 0.068, tint: '#d4f6ff', em: '#7ce2f5' },
          { pos: [0.11, 0.21, -0.04], r: 0.056, tint: '#ffe0f2', em: '#f29ed0' },
          { pos: [-0.02, 0.31, -0.03], r: 0.074, tint: '#dcfce8', em: '#8ee6b8' },
          { pos: [0.08, 0.39, 0.06], r: 0.048, tint: '#e4deff', em: '#b3a3ff' },
          { pos: [-0.11, 0.44, -0.02], r: 0.042, tint: '#fff2cc', em: '#ffd97a' }
        ];
        const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
        for (const bs of bubbleSpecs) {
          const bMat = new THREE.MeshPhysicalMaterial({
            color: bs.tint,
            emissive: new THREE.Color(bs.em),
            emissiveIntensity: 0.28,
            roughness: 0.06,
            metalness: 0.05,
            transparent: true,
            opacity: 0.48,
            depthWrite: false
          });
          const bubble = new THREE.Mesh(new THREE.SphereGeometry(bs.r, 14, 12), bMat);
          bubble.position.set(bs.pos[0], bs.pos[1], bs.pos[2]);

          const speck = new THREE.Mesh(new THREE.SphereGeometry(bs.r * 0.22, 6, 5), glintMat);
          speck.position.set(-bs.r * 0.32, bs.r * 0.36, bs.r * 0.36);
          bubble.add(speck);
          bubblePivot.add(bubble);
        }
        group.add(bubblePivot);
        animData.swayPivot = bubblePivot;
        break;
      }

      case 'mossTerrarium': {
        // 🌿 Wald-Moos-Kugel: Gedrechselter Holz-Sockel, durchscheinende Glaskuppel, Filz-Moos, 2 rote Holz-Pilze & Glühwürmchen-Pünktchen
        const mossMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#5fa34b', '#3f7634', false),
          bumpMap: bump,
          bumpScale: 0.038,
          roughness: 0.94
        });
        const mossLightMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#7ec05a', '#5a943e', false),
          bumpMap: bump,
          bumpScale: 0.032,
          roughness: 0.92
        });
        const capRedMat = new THREE.MeshStandardMaterial({ color: '#d9483b', roughness: 0.58 });
        const stemCreamMat = new THREE.MeshStandardMaterial({ color: '#f8edd8', roughness: 0.82 });
        const domeGlassMat = new THREE.MeshPhysicalMaterial({
          color: '#ecf8f2',
          roughness: 0.08,
          metalness: 0.02,
          transparent: true,
          opacity: 0.28,
          depthWrite: false
        });
        const fireflyMat = new THREE.MeshStandardMaterial({
          color: '#fff4b0',
          emissive: new THREE.Color('#ffbe3d'),
          emissiveIntensity: 1.55,
          roughness: 0.2
        });

        // Gedrechselter warmer Holz-Sockel mit Messing-Zierring
        const baseLow = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.075, 22), m.woodDark);
        baseLow.position.y = 0.038;
        const baseMid = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.285, 0.06, 22), m.woodWarm);
        baseMid.position.y = 0.105;
        const brassRim = new THREE.Mesh(new THREE.TorusGeometry(0.258, 0.015, 8, 24), m.brass);
        brassRim.rotation.x = Math.PI / 2;
        brassRim.position.y = 0.136;
        group.add(baseLow, baseMid, brassRim);

        // Sattes weiches Filz-Moos-Hügelchen + kleine Moos-Polster & Bachkiesel innen
        const mainMoss = new THREE.Mesh(
          new THREE.SphereGeometry(0.235, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
          mossMat
        );
        mainMoss.scale.set(1.0, 0.58, 1.0);
        mainMoss.position.y = 0.132;
        group.add(mainMoss);

        for (const [mx, my, mz, r] of [
          [-0.09, 0.2, 0.08, 0.082],
          [0.1, 0.19, -0.05, 0.075],
          [0.01, 0.21, -0.09, 0.068]
        ]) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mossLightMat);
          puff.scale.set(1.15, 0.62, 1.05);
          puff.position.set(mx, my, mz);
          group.add(puff);
        }

        // Winzige Bachkiesel & Mini-Farnblättchen
        const stoneMat = new THREE.MeshStandardMaterial({ color: '#b8b0a2', roughness: 0.8 });
        for (const [px, pz, s] of [[0.12, 0.1, 0.032], [0.07, 0.14, 0.024], [-0.14, -0.04, 0.028]]) {
          const st = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 6), stoneMat);
          st.scale.set(1.25, 0.55, 0.95);
          st.position.set(px, 0.165, pz);
          group.add(st);
        }

        // 2 winzige rote Holz-Fliegenpilze mit cremefarbenen Tupfen
        const shroomSpecs = [
          { x: -0.06, y: 0.22, z: 0.03, s: 1.05, tilt: 0.1 },
          { x: 0.075, y: 0.21, z: -0.03, s: 0.78, tilt: -0.14 }
        ];
        const spotGeo = new THREE.SphereGeometry(0.011, 6, 5);
        for (const sh of shroomSpecs) {
          const mug = new THREE.Group();
          mug.position.set(sh.x, sh.y, sh.z);
          mug.scale.setScalar(sh.s);
          mug.rotation.z = sh.tilt;

          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.095, 10), stemCreamMat);
          stem.position.y = 0.045;
          const cap = new THREE.Mesh(
            new THREE.SphereGeometry(0.068, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
            capRedMat
          );
          cap.scale.set(1.06, 0.74, 1.06);
          cap.position.y = 0.088;
          mug.add(stem, cap);

          for (const [dx, dy, dz] of [[0, 0.136, 0], [0.036, 0.118, 0.02], [-0.034, 0.12, 0.018], [0.01, 0.115, -0.038]]) {
            const dot = new THREE.Mesh(spotGeo, stemCreamMat);
            dot.scale.set(1, 0.5, 1);
            dot.position.set(dx, dy, dz);
            mug.add(dot);
          }
          group.add(mug);
        }

        // Warm-emissive Glühwürmchen-Pünktchen in der Moos-Kugel (0 Lichter!)
        const ffGeo = new THREE.SphereGeometry(0.014, 7, 6);
        const fireflyPts = [
          [-0.08, 0.36, 0.07],
          [0.09, 0.42, 0.04],
          [-0.02, 0.47, -0.05],
          [0.11, 0.31, -0.07],
          [-0.12, 0.29, -0.03],
          [0.02, 0.39, 0.11]
        ];
        for (const [fx, fy, fz] of fireflyPts) {
          const ff = new THREE.Mesh(ffGeo, fireflyMat);
          ff.position.set(fx, fy, fz);
          group.add(ff);
        }

        // Sanft durchscheinende Glas-Kuppel + kleiner Messing-Ösenknauf oben
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.255, 22, 16), domeGlassMat);
        dome.scale.set(1.0, 1.06, 1.0);
        dome.position.y = 0.335;
        const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16), m.brass);
        topRing.position.y = 0.625;
        const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.022, 12), m.brass);
        topCap.position.y = 0.598;
        group.add(dome, topCap, topRing);
        break;
      }

      case 'cabinHearthRug': {
        // 🪵 Bärenfell-Webteppich: Warmer ovaler handgewebter Chalet-Teppich in Creme, Terrakotta & Tannengrün mit gesticktem Rand
        const chaletTex = createChaletRugTexture();
        const rugMat = new THREE.MeshStandardMaterial({
          map: chaletTex,
          color: chaletTex ? '#ffffff' : '#f2e4cc',
          bumpMap: bump,
          bumpScale: 0.04,
          roughness: 0.96,
          metalness: 0.0
        });
        const trimTerraMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#c86644', '#a84f32', false),
          bumpMap: bump,
          bumpScale: 0.032,
          roughness: 0.94
        });
        const trimPineMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#3f6e49', '#2f5437', false),
          bumpMap: bump,
          bumpScale: 0.032,
          roughness: 0.94
        });
        const tasselMat = new THREE.MeshStandardMaterial({
          color: '#f2e4cc',
          bumpMap: bump,
          bumpScale: 0.025,
          roughness: 0.95
        });

        // Ovaler flauschiger Webteppich-Körper (Höhe ~0.045, walkable!)
        const rugDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.03, 0.042, 32), rugMat);
        rugDisc.scale.set(1.48, 1, 1.02);
        rugDisc.position.y = 0.024;
        group.add(rugDisc);

        // Gestickter geflochtener Doppel-Saum am ovalen Rand
        const outerRim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.026, 8, 36), trimPineMat);
        outerRim.rotation.x = Math.PI / 2;
        outerRim.scale.set(1.49, 1.03, 0.72);
        outerRim.position.y = 0.026;
        const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.015, 7, 34), trimTerraMat);
        innerRim.rotation.x = Math.PI / 2;
        innerRim.scale.set(1.46, 1.0, 0.7);
        innerRim.position.y = 0.042;
        group.add(outerRim, innerRim);

        // Handgeknüpfte Creme-Quasten entlang der beiden ovalen Enden
        const tasselGeo = new THREE.CapsuleGeometry(0.015, 0.1, 4, 6);
        tasselGeo.rotateZ(Math.PI / 2);
        for (const side of [-1, 1]) {
          for (let i = -3; i <= 3; i++) {
            const ang = i * 0.14;
            const tx = side * Math.cos(ang) * 1.54;
            const tz = Math.sin(ang) * 1.04;
            const tas = new THREE.Mesh(tasselGeo, tasselMat);
            tas.position.set(tx, 0.018, tz);
            tas.rotation.y = -side * ang * 0.7;
            group.add(tas);
          }
        }
        break;
      }

      case 'pineTreeBed': {
        // 🌲 Kiefernholz-Kuschelnest: Gedrechselte Baumscheibe mit Holzrinden-Rand, moosgrünem Filzkissen & 2 Mini-Tannenzapfen
        const ringsTex = createTreeSliceRingsTexture();
        const sliceTopMat = new THREE.MeshStandardMaterial({
          map: ringsTex,
          color: ringsTex ? '#ffffff' : '#dfb784',
          bumpMap: bump,
          bumpScale: 0.02,
          roughness: 0.72
        });
        const barkMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#6c4426', '#52321b', false),
          bumpMap: bump,
          bumpScale: 0.045,
          roughness: 0.92
        });
        const mossPillowMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#64a04e', '#4b7e3a', false),
          bumpMap: bump,
          bumpScale: 0.042,
          roughness: 0.94
        });
        const mossBolsterMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#538b41', '#3f6e31', false),
          bumpMap: bump,
          bumpScale: 0.038,
          roughness: 0.94
        });
        const coneMatA = new THREE.MeshStandardMaterial({ color: '#7a4b29', roughness: 0.84 });
        const coneMatB = new THREE.MeshStandardMaterial({ color: '#99653c', roughness: 0.82 });

        // Gedrechselte Baumscheibe mit Rinden-Mantel & Jahresringen oben
        const sliceBase = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.73, 0.16, 24),
          [barkMat, sliceTopMat, barkMat]
        );
        sliceBase.scale.set(1.08, 1, 0.96);
        sliceBase.position.y = 0.08;
        group.add(sliceBase);

        // Organische Rinden-Wülste rund um den Baumscheiben-Rand
        const ridgeGeo = new THREE.CapsuleGeometry(0.032, 0.1, 5, 7);
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const ridge = new THREE.Mesh(ridgeGeo, barkMat);
          ridge.position.set(Math.cos(a) * 0.74, 0.08, Math.sin(a) * 0.66);
          ridge.rotation.y = -a;
          ridge.rotation.z = ((i % 3) - 1) * 0.08;
          group.add(ridge);
        }

        // Weiches moosgrünes Filzkissen in der Baumscheibe (Oberfläche bei y ≈ 0.24!)
        const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 14), mossPillowMat);
        cushion.scale.set(1.06, 0.2, 0.95);
        cushion.position.set(0, 0.168, 0.02);
        group.add(cushion);

        // Gemütlicher gebogener Moos-Filz-Kuschelrand hinten (lässt vorne offen zum Einsteigen!)
        const backBolster = new THREE.Mesh(
          new THREE.TorusGeometry(0.52, 0.11, 10, 24, Math.PI * 1.18),
          mossBolsterMat
        );
        backBolster.rotation.x = Math.PI / 2;
        backBolster.rotation.z = Math.PI * 0.91;
        backBolster.scale.set(1.06, 0.94, 0.95);
        backBolster.position.set(0, 0.245, -0.01);
        group.add(backBolster);

        // Kleine cremefarbene Steppknöpfe auf dem Moos-Kissen
        const tuftGeo = new THREE.SphereGeometry(0.024, 8, 6);
        for (const [tx, tz] of [[0, 0.02], [-0.22, 0.12], [0.22, 0.1]]) {
          const tuft = new THREE.Mesh(tuftGeo, m.pillowCream);
          tuft.scale.set(1, 0.45, 1);
          tuft.position.set(tx, 0.275, tz);
          group.add(tuft);
        }

        // 2 winzige Tannenzapfen + kleiner Kiefern-Zweig seitlich an der Rinde
        const makeTinyCone = (px, py, pz, s, rx, rz) => {
          const pc = new THREE.Group();
          pc.position.set(px, py, pz);
          pc.scale.setScalar(s);
          pc.rotation.set(rx, 0, rz);
          for (let t = 0; t < 3; t++) {
            const tier = new THREE.Mesh(
              new THREE.ConeGeometry(0.044 - t * 0.008, 0.042, 7),
              t % 2 === 0 ? coneMatA : coneMatB
            );
            tier.position.y = 0.025 + t * 0.032;
            pc.add(tier);
          }
          return pc;
        };
        group.add(
          makeTinyCone(0.66, 0.15, 0.34, 1.05, 0.25, -0.35),
          makeTinyCone(0.54, 0.16, 0.48, 0.82, 0.35, -0.15)
        );
        break;
      }

      case 'forestLanternStand': {
        // 🏮 Wald-Laternen-Ständer: Rustikaler Holzpfosten mit gebogenem Haken & hängender Bernstein-Laterne (0 PointLights!)
        const barkMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#744928', '#5b381e', false),
          bumpMap: bump,
          bumpScale: 0.036,
          roughness: 0.88
        });
        const ironMat = new THREE.MeshStandardMaterial({
          color: '#342f2b',
          roughness: 0.5,
          metalness: 0.48
        });
        const amberGlassMat = new THREE.MeshStandardMaterial({
          color: '#ffd984',
          emissive: new THREE.Color('#ff9d2b'),
          emissiveIntensity: 1.05,
          roughness: 0.2,
          transparent: true,
          opacity: 0.9
        });
        const candleFlameMat = new THREE.MeshBasicMaterial({ color: '#fff5bf' });
        const mossAccentMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#5c9646', '#457634', false),
          bumpMap: bump,
          bumpScale: 0.032,
          roughness: 0.94
        });

        // Rustikaler Baumscheiben-Standfuß + kleines Moos-Polster
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.075, 16), barkMat);
        foot.position.y = 0.038;
        const footCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.08, 12), m.woodWarm);
        footCollar.position.y = 0.095;
        const footMoss = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mossAccentMat);
        footMoss.scale.set(1.3, 0.45, 0.95);
        footMoss.position.set(-0.14, 0.08, 0.08);
        group.add(foot, footCollar, footMoss);

        // Haupt-Holzpfosten (Höhe 1.66) + kleine Holz-Ablagescheibe bei y = 0.65 (surfaceY!)
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.062, 1.56, 10), barkMat);
        post.position.y = 0.86;
        const perchDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.045, 14), m.woodWarm);
        perchDisc.position.set(0.04, 0.63, 0);
        const postFinial = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), m.woodLight);
        postFinial.position.y = 1.66;
        group.add(post, perchDisc, postFinial);

        // Gebogener Schmiedeeisen-Haken (CatmullRomCurve3 -> TubeGeometry)
        const hookCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 1.38, 0),
          new THREE.Vector3(0.14, 1.58, 0),
          new THREE.Vector3(0.28, 1.66, 0),
          new THREE.Vector3(0.35, 1.58, 0),
          new THREE.Vector3(0.32, 1.52, 0)
        ]);
        const hookTube = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 18, 0.017, 7, false), ironMat);
        const hookBracket = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 6, 12), ironMat);
        hookBracket.rotation.x = Math.PI / 2;
        hookBracket.position.y = 1.38;
        group.add(hookTube, hookBracket);

        // Hängende 3D-Wald-Laterne am sanft schwingenden Pivot (swayPivot!)
        const lanternPivot = new THREE.Group();
        lanternPivot.position.set(0.33, 1.52, 0);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 12), m.brass);
        ring.position.y = -0.022;
        const roofCap = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.11, 6), ironMat);
        roofCap.position.y = -0.1;
        const roofRim = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.02, 6), ironMat);
        roofRim.position.y = -0.155;
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.084, 0.22, 6), amberGlassMat);
        glass.position.y = -0.27;
        const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.075, 0.045, 6), ironMat);
        baseCap.position.y = -0.4;
        const flameCore = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), candleFlameMat);
        flameCore.scale.set(0.75, 1.35, 0.75);
        flameCore.position.y = -0.27;

        // 4 zarte Eckstreben ums Bernstein-Glas
        const strutGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.23, 5);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const strut = new THREE.Mesh(strutGeo, ironMat);
          strut.position.set(Math.cos(a) * 0.102, -0.27, Math.sin(a) * 0.102);
          lanternPivot.add(strut);
        }

        // Weicher additiver Bernstein-Halo-Sprite (0 PointLights!)
        const haloTex = createSkyGlowTexture(
          'rgba(255, 228, 146, 0.85)',
          'rgba(255, 162, 62, 0.28)'
        );
        const haloSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: haloTex,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        haloSprite.position.y = -0.27;
        haloSprite.scale.set(0.95, 0.95, 1);

        lanternPivot.add(ring, roofCap, roofRim, glass, baseCap, flameCore, haloSprite);
        group.add(lanternPivot);
        animData.swayPivot = lanternPivot;
        break;
      }

      case 'coastalStripedRug': {
        // 🌊 Küsten-Streifenteppich: Rechteckiger gewebter Strand-Teppich in Marineblau, Creme & Sand mit geknüpften Fransen (walkable!)
        const coastalTex = createCoastalStripedRugTexture();
        const rugMat = new THREE.MeshStandardMaterial({
          map: coastalTex,
          color: coastalTex ? '#ffffff' : '#e6dac4',
          bumpMap: bump,
          bumpScale: 0.04,
          roughness: 0.96,
          metalness: 0.0
        });
        const navyTrimMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#315780', '#244263', false),
          bumpMap: bump,
          bumpScale: 0.03,
          roughness: 0.94
        });
        const fringeMat = new THREE.MeshStandardMaterial({
          color: '#f5ead6',
          bumpMap: bump,
          bumpScale: 0.024,
          roughness: 0.95
        });

        // Rechteckiger weich abgerundeter Webteppich (3.0 x 2.0, Höhe ~0.048, castShadow = false, receiveShadow = true!)
        const rw = 2.95;
        const rd = 1.98;
        const rugShape = createRoundedRectShape(rw, rd, 0.14);
        const rugGeo = new THREE.ExtrudeGeometry(rugShape, {
          depth: 0.032,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.018,
          bevelSegments: 2
        });
        rugGeo.rotateX(Math.PI / 2);
        // Sauberes planares UV-Mapping für scharfe Streifen auf der Oberseite
        const posAttr = rugGeo.attributes.position;
        const uvArr = new Float32Array(posAttr.count * 2);
        for (let i = 0; i < posAttr.count; i++) {
          const px = posAttr.getX(i);
          const pz = posAttr.getZ(i);
          uvArr[i * 2] = (px + rw * 0.5) / rw;
          uvArr[i * 2 + 1] = (pz + rd * 0.5) / rd;
        }
        rugGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

        const rugMesh = new THREE.Mesh(rugGeo, rugMat);
        rugMesh.position.y = 0.044;
        group.add(rugMesh);

        // Marineblauer gewebter Saum-Abschluss an beiden kurzen Fransen-Seiten
        for (const side of [-1, 1]) {
          const endBand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, rd - 0.14), navyTrimMat);
          endBand.position.set(side * (rw * 0.5 - 0.02), 0.038, 0);
          group.add(endBand);
        }

        // Geknüpfte Creme-Fransen entlang beider Schmalseiten
        const fringeGeo = new THREE.CapsuleGeometry(0.014, 0.13, 4, 6);
        fringeGeo.rotateZ(Math.PI / 2);
        const fringeCount = 15;
        for (const side of [-1, 1]) {
          for (let i = 0; i < fringeCount; i++) {
            const frac = i / (fringeCount - 1);
            const fz = -(rd * 0.44) + frac * (rd * 0.88);
            const strand = new THREE.Mesh(fringeGeo, fringeMat);
            strand.position.set(side * (rw * 0.5 + 0.075), 0.016, fz);
            strand.rotation.y = (((i * 37) % 5) - 2) * 0.035;
            group.add(strand);
          }
        }
        break;
      }

      case 'shellCradleBed': {
        // 🐚 Muschel-Kuschelbett: Gedrechselte große Pastell-Perlmutt-Muschelschale (gerippte Rückwand!) mit himmelblauem Samtkissen & 2 kleinen Perlen
        const shellOuterMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#f5dfe4', '#e8cbd2', false),
          bumpMap: bump,
          bumpScale: 0.022,
          roughness: 0.42,
          metalness: 0.08
        });
        const shellInnerMat = new THREE.MeshStandardMaterial({
          color: '#fcf2ec',
          emissive: '#2c1e22',
          emissiveIntensity: 0.06,
          roughness: 0.34,
          metalness: 0.1
        });
        const skyVelvetMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#88c2e8', '#6ba8d1', false),
          bumpMap: bump,
          bumpScale: 0.04,
          roughness: 0.9
        });
        const skyRimMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#a6d4f2', '#82bae0', false),
          bumpMap: bump,
          bumpScale: 0.034,
          roughness: 0.9
        });
        const pearlMat = new THREE.MeshPhysicalMaterial({
          color: '#fffbf5',
          emissive: '#3a322e',
          emissiveIntensity: 0.1,
          roughness: 0.12,
          metalness: 0.18
        });

        // Gedrechselte flache Muschelschalen-Basis (untere Schale, y = 0..0.17)
        const baseBowl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.56, 0.15, 24),
          shellOuterMat
        );
        baseBowl.scale.set(1.12, 1, 0.94);
        baseBowl.position.set(0, 0.08, 0.04);
        group.add(baseBowl);

        // Plastische Perlmutt-Muschelrippen rund um den vorderen Schalenrand
        const lowerRibGeo = new THREE.CapsuleGeometry(0.052, 0.11, 6, 8);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const rib = new THREE.Mesh(lowerRibGeo, i % 2 === 0 ? shellOuterMat : shellInnerMat);
          rib.position.set(Math.cos(a) * 0.72, 0.11, 0.04 + Math.sin(a) * 0.58);
          rib.rotation.z = Math.cos(a) * 0.35;
          rib.rotation.x = Math.sin(a) * 0.35;
          group.add(rib);
        }

        // Gerippte aufgeklappte Muschel-Rückwand (9 skulpturale Perlmutt-Fächerrippen!)
        const backFan = new THREE.Group();
        backFan.position.set(0, 0.14, -0.34);
        backFan.rotation.x = -0.24; // Sanft nach hinten geöffnet wie eine echte Venusmuschel!
        const ribCount = 9;
        for (let i = 0; i < ribCount; i++) {
          const frac = i / (ribCount - 1) - 0.5; // -0.5 .. +0.5
          const ang = frac * 1.48;
          const heightScale = 1.0 - Math.abs(frac) * 0.34;
          const ribLen = 0.56 * heightScale;

          const ribPivot = new THREE.Group();
          ribPivot.rotation.z = -ang;

          const flute = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.072 * (0.92 + (1 - Math.abs(frac)) * 0.16), ribLen, 7, 10),
            i % 2 === 0 ? shellOuterMat : shellInnerMat
          );
          flute.scale.set(1.08, 1.0, 0.62);
          flute.position.set(0, ribLen * 0.56, 0);
          ribPivot.add(flute);

          // Weiche abgerundete Muschel-Kuppe oben an jeder Rippe
          const scallopTip = new THREE.Mesh(new THREE.SphereGeometry(0.076, 10, 8), shellInnerMat);
          scallopTip.scale.set(1.12, 0.78, 0.62);
          scallopTip.position.set(0, ribLen + 0.055, 0.01);
          ribPivot.add(scallopTip);

          backFan.add(ribPivot);
        }
        group.add(backFan);

        // Himmelblaues Samt-Kuschelkissen in der Muschel (Oberfläche bei y ≈ 0.24!)
        const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 14), skyVelvetMat);
        cushion.scale.set(1.08, 0.22, 0.92);
        cushion.position.set(0, 0.165, 0.06);
        group.add(cushion);

        // Weiche himmelblaue Paspel-Wulst rund ums Kissen
        const piping = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.048, 8, 28), skyRimMat);
        piping.rotation.x = Math.PI / 2;
        piping.scale.set(1.08, 0.92, 0.85);
        piping.position.set(0, 0.175, 0.06);
        group.add(piping);

        // Zarte Steppknöpfe auf dem Samtkissen
        const btnGeo = new THREE.SphereGeometry(0.022, 8, 6);
        for (const [bx, bz] of [[0, 0.08], [-0.22, 0.14], [0.22, 0.14]]) {
          const btn = new THREE.Mesh(btnGeo, pearlMat);
          btn.scale.set(1, 0.55, 1);
          btn.position.set(bx, 0.285, bz);
          group.add(btn);
        }

        // 2 kleine schimmernde Perlen links & rechts am vorderen Muschelrand
        for (const [px, py, pz, r] of [
          [-0.48, 0.22, 0.34, 0.068],
          [0.46, 0.21, 0.36, 0.056]
        ]) {
          const pearl = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), pearlMat);
          pearl.position.set(px, py, pz);
          group.add(pearl);
        }
        break;
      }

      case 'lighthouseLamp': {
        // 🗼 Mini-Leuchtturm-Lampe: Rot-weiß gestreifter Holz-Leuchtturm mit Aussichtsgalerie, roter Kuppel, warm-emissivem Leuchtglas & Halo-Sprite (0 PointLights!)
        const redWoodMat = new THREE.MeshStandardMaterial({
          color: '#d94d42',
          bumpMap: bump,
          bumpScale: 0.018,
          roughness: 0.68
        });
        const whiteWoodMat = new THREE.MeshStandardMaterial({
          color: '#faf4e8',
          bumpMap: bump,
          bumpScale: 0.016,
          roughness: 0.72
        });
        const navyAccentMat = new THREE.MeshStandardMaterial({
          color: '#325882',
          roughness: 0.68
        });
        const rockMat = new THREE.MeshStandardMaterial({
          color: '#b8ae9e',
          bumpMap: bump,
          bumpScale: 0.03,
          roughness: 0.9
        });
        const beaconGlassMat = new THREE.MeshStandardMaterial({
          color: '#ffefaa',
          emissive: new THREE.Color('#ffaf30'),
          emissiveIntensity: 1.38,
          roughness: 0.16,
          transparent: true,
          opacity: 0.92
        });

        // Abgerundeter Küstenstein- & Treibholz-Sockel (y = 0..0.10)
        const baseStone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.09, 18), rockMat);
        baseStone.position.y = 0.045;
        const baseRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.04, 18), whiteWoodMat);
        baseRim.position.y = 0.105;
        group.add(baseStone, baseRim);

        // Rot-weiß gestreifter sich verjüngender Holz-Turm (5 Segmente, y = 0.12..0.94)
        const bands = [
          { y: 0.2, h: 0.16, rBot: 0.21, rTop: 0.195, mat: whiteWoodMat },
          { y: 0.36, h: 0.16, rBot: 0.195, rTop: 0.18, mat: redWoodMat },
          { y: 0.52, h: 0.16, rBot: 0.18, rTop: 0.165, mat: whiteWoodMat },
          { y: 0.68, h: 0.16, rBot: 0.165, rTop: 0.15, mat: redWoodMat },
          { y: 0.84, h: 0.16, rBot: 0.15, rTop: 0.136, mat: whiteWoodMat }
        ];
        for (const bd of bands) {
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(bd.rTop, bd.rBot, bd.h, 18), bd.mat);
          seg.position.y = bd.y;
          group.add(seg);
        }

        // Niedliche blaue Leuchtturm-Tür unten & 2 winzige Messing-Bullaugen
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.15, 0.03), whiteWoodMat);
        doorFrame.position.set(0, 0.2, 0.195);
        const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.13, 0.035), navyAccentMat);
        doorLeaf.position.set(0, 0.198, 0.198);
        group.add(doorFrame, doorLeaf);

        for (const [py, pz] of [[0.52, 0.168], [0.76, 0.148]]) {
          const pRing = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 14), m.brass);
          pRing.position.set(0, py, pz);
          const pGlass = new THREE.Mesh(new THREE.CircleGeometry(0.026, 12), beaconGlassMat);
          pGlass.position.set(0, py, pz + 0.004);
          group.add(pRing, pGlass);
        }

        // Aussichtsgalerie mit rundem Holz-Geländer & kleinen Balustern (y = 0.94..1.04)
        const galleryDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.185, 0.045, 20), navyAccentMat);
        galleryDeck.position.y = 0.94;
        const railRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 7, 22), whiteWoodMat);
        railRing.rotation.x = Math.PI / 2;
        railRing.position.y = 1.03;
        group.add(galleryDeck, railRing);

        const balGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.085, 6);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const bal = new THREE.Mesh(balGeo, whiteWoodMat);
          bal.position.set(Math.cos(a) * 0.198, 0.99, Math.sin(a) * 0.198);
          group.add(bal);
        }

        // Warm-emissiver Leuchtglas-Raum mit Messing-Streben & hellem Glühkern (0 PointLights!)
        const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.2, 16), beaconGlassMat);
        lanternGlass.position.y = 1.06;
        const beaconCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.048, 10, 8),
          new THREE.MeshBasicMaterial({ color: '#fffbe0' })
        );
        beaconCore.position.y = 1.06;
        group.add(lanternGlass, beaconCore);

        const mullionGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.21, 6);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const mul = new THREE.Mesh(mullionGeo, m.brass);
          mul.position.set(Math.cos(a) * 0.118, 1.06, Math.sin(a) * 0.118);
          group.add(mul);
        }

        // Rote Leuchtturm-Kuppel + kleine Messing-Wetterspitze
        const domeRim = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.14, 0.026, 16), redWoodMat);
        domeRim.position.y = 1.17;
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
          redWoodMat
        );
        dome.position.y = 1.17;
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.016, 0.1, 8), m.brass);
        spire.position.y = 1.33;
        const spireBall = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), m.brass);
        spireBall.position.y = 1.385;
        group.add(domeRim, dome, spire, spireBall);

        // Sanfter additiver Licht-Halo-Sprite um das Leuchtglas (0 PointLights!)
        const lhHaloTex = createSkyGlowTexture(
          'rgba(255, 240, 168, 0.9)',
          'rgba(255, 174, 64, 0.3)'
        );
        const lhHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: lhHaloTex,
            transparent: true,
            opacity: 0.52,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        lhHalo.position.y = 1.07;
        lhHalo.scale.set(1.05, 1.05, 1);
        group.add(lhHalo);
        break;
      }

      case 'shellWindChime': {
        // 🐚 Muschel-Korallen-Ständer: Treibholz-Ständer auf Sand-Sockel mit hängenden Pastell-Muscheln, Korallen-Zweig & glitzernder Glas-Perle (sanft schwingend über swayPivot!)
        const sandBaseMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#ecdab6', '#dbc49a', false),
          bumpMap: bump,
          bumpScale: 0.036,
          roughness: 0.94
        });
        const driftwoodMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#d1bfa5', '#bba68a', false),
          bumpMap: bump,
          bumpScale: 0.032,
          roughness: 0.86
        });
        const coralMat = new THREE.MeshStandardMaterial({
          map: createFeltTexture('#f2857e', '#dc6a63', false),
          bumpMap: bump,
          bumpScale: 0.028,
          roughness: 0.78
        });
        const cordMat = new THREE.MeshStandardMaterial({ color: '#e8dcc6', roughness: 0.9 });
        const glassBeadMat = new THREE.MeshPhysicalMaterial({
          color: '#9cf2f7',
          emissive: new THREE.Color('#42c5d4'),
          emissiveIntensity: 0.55,
          roughness: 0.08,
          metalness: 0.12,
          transparent: true,
          opacity: 0.88
        });
        const shellPastelMats = [
          new THREE.MeshStandardMaterial({ color: '#f9ccd6', roughness: 0.38, metalness: 0.08 }),
          new THREE.MeshStandardMaterial({ color: '#bce8de', roughness: 0.38, metalness: 0.08 }),
          new THREE.MeshStandardMaterial({ color: '#fceab8', roughness: 0.38, metalness: 0.08 }),
          new THREE.MeshStandardMaterial({ color: '#c0dff5', roughness: 0.38, metalness: 0.08 })
        ];

        // Organischer Sand-Sockel mit 2 Kieselsteinen
        const sandBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.08, 18), sandBaseMat);
        sandBase.position.y = 0.04;
        const sandMound = new THREE.Mesh(
          new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
          sandBaseMat
        );
        sandMound.scale.set(1.05, 0.34, 1.0);
        sandMound.position.y = 0.07;
        group.add(sandBase, sandMound);

        for (const [px, pz, r] of [[-0.16, 0.14, 0.042], [0.15, 0.12, 0.034]]) {
          const peb = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m.stone);
          peb.scale.set(1.3, 0.55, 0.95);
          peb.position.set(px, 0.095, pz);
          group.add(peb);
        }

        // Geschwungener Treibholz-Ständer (CatmullRomCurve3 -> TubeGeometry)
        const driftCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.08, 0.06, -0.02),
          new THREE.Vector3(-0.14, 0.45, -0.04),
          new THREE.Vector3(-0.09, 0.92, -0.02),
          new THREE.Vector3(0.05, 1.24, 0.0),
          new THREE.Vector3(0.26, 1.22, 0.02)
        ]);
        const driftStand = new THREE.Mesh(new THREE.TubeGeometry(driftCurve, 22, 0.036, 9, false), driftwoodMat);
        group.add(driftStand);

        // Kleiner Treibholz-Seitenast bei y ≈ 0.56 (surfaceY!)
        const sideBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.24, 8), driftwoodMat);
        sideBranch.position.set(-0.22, 0.56, 0.02);
        sideBranch.rotation.z = 0.95;
        group.add(sideBranch);

        // Dekorativer rosa Korallen-Zweig neben dem Treibholz-Fuß
        const coralGroup = new THREE.Group();
        coralGroup.position.set(0.14, 0.08, -0.06);
        const coralBranches = [
          { pos: [0, 0.14, 0], rot: [0.05, 0, -0.12], r: 0.024, h: 0.28 },
          { pos: [0.06, 0.25, 0.02], rot: [0.1, 0, -0.58], r: 0.018, h: 0.18 },
          { pos: [-0.05, 0.22, -0.02], rot: [-0.12, 0, 0.52], r: 0.017, h: 0.16 },
          { pos: [0.02, 0.32, -0.04], rot: [-0.28, 0, -0.18], r: 0.014, h: 0.13 }
        ];
        for (const cb of coralBranches) {
          const br = new THREE.Mesh(new THREE.CapsuleGeometry(cb.r, cb.h, 5, 8), coralMat);
          br.position.set(...cb.pos);
          br.rotation.set(...cb.rot);
          coralGroup.add(br);
        }
        group.add(coralGroup);

        // Sanft schwingendes Muschel-Windspiel am oberen Treibholz-Arm (swayPivot!)
        const chimePivot = new THREE.Group();
        chimePivot.position.set(0.22, 1.21, 0.02);

        const topCord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.1, 5), cordMat);
        topCord.position.y = -0.05;
        const driftRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.014, 7, 18), driftwoodMat);
        driftRing.rotation.x = Math.PI / 2;
        driftRing.position.y = -0.11;
        chimePivot.add(topCord, driftRing);

        // 4 herabhängende Pastell-Muscheln an zarten Schnüren
        const strandSpecs = [
          { a: 0.0, len: 0.34, matIdx: 0 },
          { a: Math.PI * 0.5, len: 0.42, matIdx: 1 },
          { a: Math.PI, len: 0.36, matIdx: 2 },
          { a: Math.PI * 1.5, len: 0.44, matIdx: 3 }
        ];
        for (const st of strandSpecs) {
          const sx = Math.cos(st.a) * 0.125;
          const sz = Math.sin(st.a) * 0.125;
          const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, st.len, 5), cordMat);
          cord.position.set(sx, -0.11 - st.len * 0.5, sz);
          chimePivot.add(cord);

          // Kleine gerippte Pastell-Muschel am Schnurende
          const shellHang = new THREE.Mesh(
            new THREE.SphereGeometry(0.052, 10, 8),
            shellPastelMats[st.matIdx]
          );
          shellHang.scale.set(1.12, 0.95, 0.36);
          shellHang.position.set(sx, -0.11 - st.len - 0.02, sz);
          shellHang.rotation.y = st.a + 0.4;
          chimePivot.add(shellHang);
        }

        // Glitzernde türkise Glas-Perle an der Mittelschnur
        const centerCord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 5), cordMat);
        centerCord.position.y = -0.26;
        const centerBead = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 1), glassBeadMat);
        centerBead.position.y = -0.44;
        const beadRing = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.006, 6, 14), m.brass);
        beadRing.position.y = -0.44;
        chimePivot.add(centerCord, centerBead, beadRing);

        group.add(chimePivot);
        animData.swayPivot = chimePivot;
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

    setShadows(
      group,
      itemId !== 'livingRug' && itemId !== 'cabinHearthRug' && itemId !== 'coastalStripedRug',
      true
    );
    group.traverse((child) => {
      if (child.isMesh && child.material && child.material.transparent && child.material.opacity < 0.7) {
        child.castShadow = false;
      }
    });
    return { group, animData };
  },

  _syncFurnitureRoomVisibility() {
    for (const entry of this.furnitureMap.values()) {
      if (entry && entry.group) {
        entry.group.visible = this._isRoomUnlocked(entry.room);
      }
    }
  },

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
      loftMobile: { icon: '🧶', name: 'Feder-Spielbogen', desc: 'Schwingendes Wollknäuel-Mobile mit Glöckchen & Filz-Federn' },
      bakeryDisplay: { icon: '🥐', name: 'Mini-Keks-Etagere', desc: 'Zweistöckige gedrechselte Holz-Etagere mit Croissants, Brezeln & Pfoten-Keksen' },
      bubbleFountain: { icon: '🫧', name: 'Duft-Seifenblasen-Schale', desc: 'Pastell-türkise Keramik-Schale mit schimmerndem Duftwasser & schwebenden Seifenblasen' },
      mossTerrarium: { icon: '🌿', name: 'Wald-Moos-Kugel', desc: 'Glas-Kuppel auf Holz-Sockel mit Filz-Moos, roten Mini-Pilzen & warmen Glühwürmchen' },
      cabinHearthRug: { icon: '🪵', name: 'Bärenfell-Webteppich', desc: 'Warmer ovaler handgewebter Chalet-Teppich in Creme, Terrakotta & Tannengrün mit gesticktem Rand' },
      pineTreeBed: { icon: '🌲', name: 'Kiefernholz-Kuschelnest', desc: 'Gedrechselte Baumscheibe mit Holzrinden-Rand, weichem moosgrünem Filzkissen & Mini-Tannenzapfen' },
      forestLanternStand: { icon: '🏮', name: 'Wald-Laternen-Ständer', desc: 'Rustikaler Holzpfosten mit gebogenem Haken & hängender Bernstein-Laterne' },
      coastalStripedRug: { icon: '🌊', name: 'Küsten-Streifenteppich', desc: 'Gewebter Strand-Teppich in Marineblau, Creme & Sand mit handgeknüpften Fransen' },
      shellCradleBed: { icon: '🐚', name: 'Muschel-Kuschelbett', desc: 'Pastell-Perlmutt-Muschelschale mit gerippter Rückwand, himmelblauem Samtkissen & 2 Perlen' },
      lighthouseLamp: { icon: '🗼', name: 'Mini-Leuchtturm-Lampe', desc: 'Rot-weiß gestreifter Holz-Leuchtturm mit Aussichtsgalerie & warmem Leuchtglas' },
      shellWindChime: { icon: '🐚', name: 'Muschel-Korallen-Ständer', desc: 'Treibholz-Ständer auf Sand-Sockel mit Pastell-Muscheln, Korallen-Zweig & glitzernder Glas-Perle' }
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
  },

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
      loftMobile: 0.04,
      bakeryDisplay: 0.62,
      bubbleFountain: 0.42,
      mossTerrarium: 0.56,
      cabinHearthRug: 0.05,
      pineTreeBed: 0.24,
      forestLanternStand: 0.65,
      coastalStripedRug: 0.05,
      shellCradleBed: 0.24,
      lighthouseLamp: 0.68,
      shellWindChime: 0.56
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
      loftMobile: '🧶 Feder-Spielbogen',
      bakeryDisplay: '🥐 Mini-Keks-Etagere',
      bubbleFountain: '🫧 Duft-Seifenblasen-Schale',
      mossTerrarium: '🌿 Wald-Moos-Kugel',
      cabinHearthRug: '🪵 Bärenfell-Webteppich',
      pineTreeBed: '🌲 Kiefernholz-Kuschelnest',
      forestLanternStand: '🏮 Wald-Laternen-Ständer',
      coastalStripedRug: '🌊 Küsten-Streifenteppich',
      shellCradleBed: '🐚 Muschel-Kuschelbett',
      lighthouseLamp: '🗼 Mini-Leuchtturm-Lampe',
      shellWindChime: '🐚 Muschel-Korallen-Ständer'
    };
    const dropData = {
      room,
      label: labelMap[itemId] || `${meta?.icon || '🪑'} ${meta?.name || 'Möbelstück'}`,
      kind: itemId,
      surfaceY: floorY + (offsetMap[itemId] ?? 0.2),
      furnitureUid: uid,
      ...(itemId === 'cabinHearthRug' || itemId === 'livingRug' || itemId === 'coastalStripedRug'
        ? { walkable: true }
        : {})
    };
    entry.group.traverse((child) => {
      if (child.isMesh) {
        child.userData = { ...child.userData, petDrop: { ...dropData } };
      }
    });
  }
};
