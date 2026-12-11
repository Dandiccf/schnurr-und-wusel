import * as THREE from '../../../vendor/three.module.min.js';
import { createFeltTexture } from '../textures.js';
import { tagTree, setShadows, createSkyGlowTexture } from './houseHelpers.js?v=40';

/**
 * Prozedurales kleines gerahmtes Tannen-Bildchen für die Kaminkonsole.
 */
function createCabinPineArtTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warmer Abendhimmel-Gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 192);
  sky.addColorStop(0, '#f7d8a8');
  sky.addColorStop(0.55, '#fae8c8');
  sky.addColorStop(1, '#dce5c8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 192, 192);

  // Sanfte goldene Abendsonne
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(138, 46, 20, 0, Math.PI * 2);
  ctx.fill();

  // Ferne grüne Hügelwelle
  ctx.fillStyle = '#8aa884';
  ctx.beginPath();
  ctx.moveTo(0, 138);
  ctx.quadraticCurveTo(64, 102, 128, 126);
  ctx.quadraticCurveTo(164, 112, 192, 134);
  ctx.lineTo(192, 192);
  ctx.lineTo(0, 192);
  ctx.closePath();
  ctx.fill();

  // Vordergrund-Wiese
  ctx.fillStyle = '#6c925b';
  ctx.fillRect(0, 148, 192, 44);

  // Drei kleine gezeichnete Tannen
  const drawPine = (px, py, s, col) => {
    ctx.fillStyle = '#6e4526';
    ctx.fillRect(px - 3 * s, py - 12 * s, 6 * s, 14 * s);
    ctx.fillStyle = col;
    for (let t = 0; t < 3; t++) {
      const topY = py - (52 - t * 13) * s;
      const baseY = topY + 24 * s;
      const halfW = (11 + t * 5.5) * s;
      ctx.beginPath();
      ctx.moveTo(px, topY);
      ctx.lineTo(px - halfW, baseY);
      ctx.lineTo(px + halfW, baseY);
      ctx.closePath();
      ctx.fill();
    }
  };
  drawPine(54, 154, 1.05, '#3b6d43');
  drawPine(98, 160, 1.32, '#2f5c37');
  drawPine(144, 152, 0.92, '#477a4d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const cabinThemeMethods = {
  /**
   * Baut das umschaltbare 3D-Wald-Blockhaus-Overlay („Moosbach-Hütte“).
   * Standardmäßig unsichtbar (0 extra Draw-Calls im Stadthaus) und komplett ohne PointLights!
   */
  _buildCabinThemeOverlay() {
    const overlay = new THREE.Group();
    overlay.name = 'ForestCabinThemeOverlay';
    overlay.visible = false;

    this.cabinOverlayGroup = overlay;
    this._cabinFlames = [];
    this._cabinSparks = [];
    this._cabinEmberMat = null;
    this._cabinHearthHaloMat = null;
    this._cabinSquirrelGroup = null;
    this._cabinSquirrelHead = null;
    this._cabinSquirrelTail = null;
    this._cabinSquirrelBody = null;
    this._cabinLanterns = [];
    this._cabinLoftRaftersGroup = null;

    // Originalfarben der geteilten Holz-/Dachmaterialien sichern (lässt roomStyles 100 % intakt!)
    if (!this._cabinOrigColors) {
      this._cabinOrigColors = {
        roofTile: this.sharedMaterials.roofTile?.color?.clone() || null,
        woodWarm: this.sharedMaterials.woodWarm?.color?.clone() || null,
        woodLight: this.sharedMaterials.woodLight?.color?.clone() || null
      };
    }

    const bump = this.feltBump;
    const cabinMats = {
      pineA: new THREE.MeshStandardMaterial({
        color: '#c98c4b',
        bumpMap: bump,
        bumpScale: 0.024,
        roughness: 0.78,
        metalness: 0.03
      }),
      pineB: new THREE.MeshStandardMaterial({
        color: '#b87a3d',
        bumpMap: bump,
        bumpScale: 0.026,
        roughness: 0.8,
        metalness: 0.03
      }),
      pineEnd: new THREE.MeshStandardMaterial({
        color: '#e5c18d',
        bumpMap: bump,
        bumpScale: 0.018,
        roughness: 0.76
      }),
      pineBark: new THREE.MeshStandardMaterial({
        color: '#734828',
        bumpMap: bump,
        bumpScale: 0.034,
        roughness: 0.88
      }),
      chink: new THREE.MeshStandardMaterial({
        color: '#6b492c',
        roughness: 0.92
      }),
      mossDark: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#4f8b42', '#3c6f33', false),
        bumpMap: bump,
        bumpScale: 0.036,
        roughness: 0.94
      }),
      mossLight: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#74b456', '#568f3e', false),
        bumpMap: bump,
        bumpScale: 0.034,
        roughness: 0.92
      }),
      spruceA: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#3e7347', '#2f5c37', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.88
      }),
      spruceB: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#4e8754', '#3b6c41', false),
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.88
      }),
      spruceDark: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#2f5d3a', '#23492c', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.9
      }),
      toadRed: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#d9453a', '#b8322a', false),
        bumpMap: bump,
        bumpScale: 0.026,
        roughness: 0.78
      }),
      toadCream: new THREE.MeshStandardMaterial({
        color: '#f8edd8',
        bumpMap: bump,
        bumpScale: 0.02,
        roughness: 0.86
      })
    };

    // 1. Blockhaus-Balken-Architektur (Rückwände, Eck-Verzahnungen, Dachsparren)
    this._buildCabinLogArchitecture(overlay, cabinMats);

    // 2. Knisternder 3D-Steinkamin im Wohnzimmer (x: -5.35, y: 0, z: -3.26)
    this._buildCabinFireplace(overlay, cabinMats);

    // 3. Neugieriges 3D-Eichhörnchen am Wohnzimmer-Fenster (x: -8.2, y: 1.58, z: -3.72)
    this._buildCabinWindowSquirrel(overlay);

    // 4. Wald-Garten-Details (4 Tannen hinterm Zaun, Moos & 3 Fliegenpilze am Teich, Baumhaus-Brücke, 2 Weglaternen)
    this._buildCabinForestGardenDetails(overlay, cabinMats);

    this.root.add(overlay);
  },

  /**
   * 1. Honigkiefer-Rundholz-Balken entlang der Rückwände, Eck-Blockhaus-Verzahnungen & Dachsparren.
   */
  _buildCabinLogArchitecture(parent, cm) {
    const archGroup = new THREE.Group();
    archGroup.name = 'CabinLogArchitecture';

    const logRadius = 0.112;
    const addHorizLog = (xStart, xEnd, y, z, mat) => {
      const len = xEnd - xStart;
      if (len <= 0.12) return;
      const geo = new THREE.CylinderGeometry(logRadius, logRadius, len, 10);
      geo.rotateZ(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.scale.set(1, 1, 0.52); // Halbrund an die Rückwand geschmiegt -> blockiert keine Möbel!
      mesh.position.set((xStart + xEnd) * 0.5, y, z);
      mesh.receiveShadow = true;
      mesh.castShadow = false;
      archGroup.add(mesh);
    };

    // a) Wohnzimmer-Rückwand (x: -9.96..-1.14, Fenster bei x: -9.16..-7.34, y: 1.44..3.22)
    //    Spaltet Balken sauber um das Fenster herum!
    const livingRows = 16;
    const rowStep = 0.245;
    for (let r = 0; r < livingRows; r++) {
      const ly = 0.34 + r * rowStep;
      const mat = r % 2 === 0 ? cm.pineA : cm.pineB;
      const inLivingWinY = ly > 1.38 && ly < 3.24;
      if (inLivingWinY) {
        addHorizLog(-9.94, -9.16, ly, -3.535, mat);
        addHorizLog(-7.34, -1.16, ly, -3.535, mat);
      } else {
        addHorizLog(-9.94, -1.16, ly, -3.535, mat);
      }
    }

    // b) Küchen-Rückwand (x: -0.84..6.42, Fenster bei x: 1.66..3.14, y: 1.80..3.10)
    for (let r = 0; r < livingRows; r++) {
      const ly = 0.34 + r * rowStep;
      const mat = r % 2 === 0 ? cm.pineB : cm.pineA;
      const inKitchenWinY = ly > 1.76 && ly < 3.12;
      if (inKitchenWinY) {
        addHorizLog(-0.84, 1.66, ly, -3.535, mat);
        addHorizLog(3.14, 6.42, ly, -3.535, mat);
      } else {
        addHorizLog(-0.84, 6.42, ly, -3.535, mat);
      }
    }

    // c) Obere Rundholz-Balken an der linken Wohnzimmer-Wand (über dem Bücherregal, y = 2.34..4.05)
    for (let r = 0; r < 7; r++) {
      const ly = 2.38 + r * rowStep;
      const geo = new THREE.CylinderGeometry(logRadius * 0.92, logRadius * 0.92, 7.05, 10);
      geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, r % 2 === 0 ? cm.pineA : cm.pineB);
      mesh.scale.set(0.46, 1, 1);
      mesh.position.set(-9.935, ly, -0.05);
      mesh.receiveShadow = true;
      archGroup.add(mesh);
    }

    // d) Kräftige horizontale Decken-Abschlussbalken (Wohnzimmer & Küche oben an der Rückwand)
    const crownBeam = new THREE.Mesh(
      new THREE.BoxGeometry(16.6, 0.16, 0.22),
      cm.pineBark
    );
    crownBeam.position.set(-1.75, 4.12, -3.48);
    crownBeam.castShadow = true;
    crownBeam.receiveShadow = true;
    archGroup.add(crownBeam);

    // e) Sichtbare Eck-Blockhaus-Verzahnungen links (x = -10.16) und rechts (x = 6.58)
    //    Echte überstehende Rundholz-Köpfe mit heller Schnittfläche & Jahresring!
    const notchGeoX = new THREE.CylinderGeometry(0.118, 0.118, 0.44, 10);
    notchGeoX.rotateZ(Math.PI / 2);
    const notchEndGeoX = new THREE.CircleGeometry(0.104, 10);
    notchEndGeoX.rotateY(Math.PI / 2);
    const notchRingGeoX = new THREE.RingGeometry(0.036, 0.056, 10);
    notchRingGeoX.rotateY(Math.PI / 2);

    const notchGeoZ = new THREE.CylinderGeometry(0.115, 0.115, 0.36, 10);
    notchGeoZ.rotateX(Math.PI / 2);
    const notchEndGeoZ = new THREE.CircleGeometry(0.1, 10);

    const cornerSpecs = [
      { x: -10.24, z: -3.62, dirX: -1, dirZ: -1 },
      { x: -10.24, z: 3.52, dirX: -1, dirZ: 1 },
      { x: 6.62, z: -3.62, dirX: 1, dirZ: -1 },
      { x: 6.62, z: 3.52, dirX: 1, dirZ: 1 }
    ];

    for (const cs of cornerSpecs) {
      for (let r = 0; r < 16; r++) {
        const ly = 0.24 + r * 0.248;
        // X-überstehender Blockhaus-Balkenkopf
        const stubX = new THREE.Mesh(notchGeoX, r % 2 === 0 ? cm.pineA : cm.pineB);
        stubX.position.set(cs.x, ly, cs.z);
        stubX.castShadow = true;
        stubX.receiveShadow = true;
        archGroup.add(stubX);

        const capX = new THREE.Mesh(notchEndGeoX, cm.pineEnd);
        capX.position.set(cs.x + cs.dirX * 0.223, ly, cs.z);
        if (cs.dirX < 0) capX.rotation.y = Math.PI;
        archGroup.add(capX);

        const ringX = new THREE.Mesh(notchRingGeoX, cm.chink);
        ringX.position.set(cs.x + cs.dirX * 0.226, ly, cs.z);
        if (cs.dirX < 0) ringX.rotation.y = Math.PI;
        archGroup.add(ringX);

        // Versetzter Z-Balkenkopf (klassische Überblattung/Verzahnung)
        if (r < 15) {
          const stubZ = new THREE.Mesh(notchGeoZ, r % 2 === 0 ? cm.pineB : cm.pineA);
          stubZ.position.set(cs.x - cs.dirX * 0.12, ly + 0.124, cs.z + cs.dirZ * 0.14);
          stubZ.castShadow = true;
          archGroup.add(stubZ);

          const capZ = new THREE.Mesh(notchEndGeoZ, cm.pineEnd);
          capZ.position.set(cs.x - cs.dirX * 0.12, ly + 0.124, cs.z + cs.dirZ * 0.323);
          if (cs.dirZ < 0) capZ.rotation.y = Math.PI;
          archGroup.add(capZ);
        }
      }
    }

    // f) Dachboden-Kniestock-Rundhölzer hinten (immer sauber sichtbar, blockieren nichts!)
    for (let r = 0; r < 3; r++) {
      const ly = 4.54 + r * 0.24;
      addHorizLog(-9.94, 6.42, ly, -3.505, r % 2 === 0 ? cm.pineA : cm.pineB);
    }

    // g) Rustikale Holz-Dachsparren & Rundholz-Firstbalken im klassischen Giebel-Dachboden
    const raftersGroup = new THREE.Group();
    raftersGroup.name = 'CabinLoftRafters';
    const backSlopeLen = Math.hypot(3.5, 3.05);
    const backSlopeAngle = -Math.atan2(3.05, 3.5);

    // Massiver Rundholz-Firstbalken direkt unter dem Giebel
    const logRidgeGeo = new THREE.CylinderGeometry(0.14, 0.14, 17.5, 12);
    logRidgeGeo.rotateZ(Math.PI / 2);
    const logRidge = new THREE.Mesh(logRidgeGeo, cm.pineBark);
    logRidge.position.set(-1.75, 7.98, -0.18);
    logRidge.castShadow = true;
    raftersGroup.add(logRidge);

    // 2 rustikale Horizontal-Pfetten entlang der hinteren Dachschräge
    for (const [py, pz] of [
      [5.72, -2.78],
      [6.82, -1.52]
    ]) {
      const purlinGeo = new THREE.CylinderGeometry(0.095, 0.095, 16.5, 10);
      purlinGeo.rotateZ(Math.PI / 2);
      const purlin = new THREE.Mesh(purlinGeo, cm.pineA);
      purlin.position.set(-1.75, py, pz);
      purlin.castShadow = true;
      raftersGroup.add(purlin);
    }

    // 6 runde Holz-Dachsparren parallel zur Dachschräge
    const rafterGeo = new THREE.CylinderGeometry(0.088, 0.095, backSlopeLen - 0.1, 10);
    rafterGeo.rotateX(Math.PI / 2);
    for (let bx = -9.0; bx <= 5.55; bx += 2.9) {
      const spar = new THREE.Mesh(rafterGeo, cm.pineB);
      spar.position.set(bx, 6.43, -1.8);
      spar.rotation.x = backSlopeAngle;
      spar.castShadow = true;
      raftersGroup.add(spar);

      // Kleiner geschwungener Holzbügel / Knie-Strebe am unteren Sparrenende
      const brace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.062, 0.72, 8),
        cm.pineBark
      );
      brace.position.set(bx, 5.14, -3.28);
      brace.rotation.x = 0.62;
      raftersGroup.add(brace);
    }

    this._cabinLoftRaftersGroup = raftersGroup;
    archGroup.add(raftersGroup);

    parent.add(archGroup);
  },

  /**
   * 2. Knisternder 3D-Steinkamin im Wohnzimmer (x: -5.35, y: 0, z: -3.26) — 0 PointLights!
   */
  _buildCabinFireplace(parent, cm) {
    const fp = new THREE.Group();
    fp.name = 'CabinStoneFireplace';
    fp.position.set(-5.35, 0, -3.26);

    const bump = this.feltBump;
    const stoneMats = [
      new THREE.MeshStandardMaterial({ color: '#a89c8c', bumpMap: bump, bumpScale: 0.032, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: '#8f8476', bumpMap: bump, bumpScale: 0.035, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ color: '#bdb19f', bumpMap: bump, bumpScale: 0.028, roughness: 0.88 }),
      new THREE.MeshStandardMaterial({ color: '#7c7368', bumpMap: bump, bumpScale: 0.034, roughness: 0.93 })
    ];
    const sootMat = new THREE.MeshStandardMaterial({
      color: '#2a221d',
      emissive: '#3d1605',
      emissiveIntensity: 0.35,
      roughness: 0.96
    });
    const ironMat = new THREE.MeshStandardMaterial({
      color: '#343230',
      roughness: 0.56,
      metalness: 0.45
    });

    // a) Abgerundete Naturstein-Herdplatte (Basis y = 0..0.095)
    const hearthSlab = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.09, 0.58),
      stoneMats[1]
    );
    hearthSlab.position.set(0, 0.045, 0.06);
    fp.add(hearthSlab);

    const hearthFrontLip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.05, 1.16, 10),
      stoneMats[2]
    );
    hearthFrontLip.rotation.z = Math.PI / 2;
    hearthFrontLip.position.set(0, 0.046, 0.34);
    fp.add(hearthFrontLip);

    // b) Kamin-Korpus links/rechts & über dem Feuerstellen-Bogen (Öffnung mittig: x = -0.28..0.28, y = 0.09..0.72)
    const leftPier = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.06, 0.44), stoneMats[0]);
    leftPier.position.set(-0.41, 0.61, -0.02);
    const rightPier = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.06, 0.44), stoneMats[0]);
    rightPier.position.set(0.41, 0.61, -0.02);
    const lintelBlock = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.38, 0.44), stoneMats[1]);
    lintelBlock.position.set(0, 0.95, -0.02);
    const fireboxBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.08), sootMat);
    fireboxBack.position.set(0, 0.45, -0.2);
    const fireboxFloor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.38), sootMat);
    fireboxFloor.position.set(0, 0.1, -0.01);
    fp.add(leftPier, rightPier, lintelBlock, fireboxBack, fireboxFloor);

    // c) Geschwungener Naturstein-Bogen über der Feuerstelle (7 keilförmige Bogensteine)
    const archStoneGeo = new THREE.BoxGeometry(0.115, 0.11, 0.14);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + (i / 6) * 0.76);
      const ax = Math.cos(a) * 0.31;
      const ay = 0.56 + Math.sin(a) * 0.25;
      const archStone = new THREE.Mesh(archStoneGeo, stoneMats[i % stoneMats.length]);
      archStone.position.set(ax, ay, 0.175);
      archStone.rotation.z = a - Math.PI * 0.5;
      fp.add(archStone);
    }

    // d) Organische plastische Naturstein-Quader an beiden Pfeilern & am Schornstein (Stop-Motion-Haptik!)
    const cobbleGeo = new THREE.SphereGeometry(1, 9, 7);
    const pierStoneRows = [0.22, 0.42, 0.62, 0.82, 1.0];
    for (let r = 0; r < pierStoneRows.length; r++) {
      const sy = pierStoneRows[r];
      for (const side of [-1, 1]) {
        const st = new THREE.Mesh(cobbleGeo, stoneMats[(r + (side > 0 ? 1 : 0)) % stoneMats.length]);
        st.scale.set(0.135, 0.085, 0.075);
        st.position.set(side * (0.4 + (r % 2) * 0.02), sy, 0.195);
        fp.add(st);

        const sideSt = new THREE.Mesh(cobbleGeo, stoneMats[(r + 2) % stoneMats.length]);
        sideSt.scale.set(0.065, 0.082, 0.14);
        sideSt.position.set(side * 0.535, sy, -0.01 + ((r % 2) - 0.5) * 0.08);
        fp.add(sideSt);
      }
    }

    // e) Rustikale Holz-Kaminkonsole (y = 1.18) mit 2 geschwungenen Konsol-Stützen
    const mantel = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.11, 0.52), cm.pineBark);
    mantel.position.set(0, 1.175, 0.03);
    const mantelTrim = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.055, 0.48), cm.pineA);
    mantelTrim.position.set(0, 1.11, 0.02);
    fp.add(mantel, mantelTrim);

    for (const side of [-1, 1]) {
      const corbel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.18), cm.pineBark);
      corbel.position.set(side * 0.42, 1.04, 0.18);
      corbel.rotation.x = 0.25;
      fp.add(corbel);
    }

    // f) Schornstein verjüngt bis zur Zimmerdecke (y = 1.23..4.18) mit Naturstein-Relief
    const chimneyLower = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.15, 0.34), stoneMats[0]);
    chimneyLower.position.set(0, 1.78, -0.08);
    const chimneyUpper = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.85, 0.3), stoneMats[1]);
    chimneyUpper.position.set(0, 3.24, -0.09);
    const chimneyCollar = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.1, 0.36), cm.pineBark);
    chimneyCollar.position.set(0, 4.12, -0.09);
    fp.add(chimneyLower, chimneyUpper, chimneyCollar);

    const chimStones = [
      [-0.2, 1.46, 0.09, 0.13, 0.08],
      [0.16, 1.56, 0.09, 0.15, 0.085],
      [-0.08, 1.84, 0.09, 0.16, 0.08],
      [0.2, 2.06, 0.09, 0.12, 0.08],
      [-0.18, 2.18, 0.09, 0.13, 0.085],
      [0.08, 2.52, 0.065, 0.14, 0.08],
      [-0.14, 2.86, 0.065, 0.13, 0.08],
      [0.14, 3.18, 0.065, 0.12, 0.08],
      [-0.06, 3.55, 0.065, 0.14, 0.08],
      [0.12, 3.88, 0.065, 0.11, 0.075]
    ];
    for (let i = 0; i < chimStones.length; i++) {
      const [cx, cy, cz, sx, sy] = chimStones[i];
      const cs = new THREE.Mesh(cobbleGeo, stoneMats[(i + 1) % stoneMats.length]);
      cs.scale.set(sx, sy, 0.045);
      cs.position.set(cx, cy, cz);
      fp.add(cs);
    }

    // g) Dekoration auf der Kaminkonsole: 2 Mini-Tannenzapfen links + gerahmtes Tannen-Bildchen rechts
    const coneMatA = new THREE.MeshStandardMaterial({ color: '#784a28', roughness: 0.84 });
    const coneMatB = new THREE.MeshStandardMaterial({ color: '#94613a', roughness: 0.82 });
    const buildMiniPinecone = (px, py, pz, s, tiltZ) => {
      const pc = new THREE.Group();
      pc.position.set(px, py, pz);
      pc.scale.setScalar(s);
      pc.rotation.z = tiltZ;
      const tiers = [
        [0.032, 0.044, 0.036, 0],
        [0.07, 0.05, 0.044, 1],
        [0.108, 0.04, 0.04, 0],
        [0.14, 0.025, 0.032, 1]
      ];
      for (const [ty, rad, h, mIdx] of tiers) {
        const tier = new THREE.Mesh(
          new THREE.ConeGeometry(rad, h, 7),
          mIdx === 0 ? coneMatA : coneMatB
        );
        tier.position.y = ty;
        pc.add(tier);
      }
      return pc;
    };
    fp.add(
      buildMiniPinecone(-0.44, 1.23, 0.14, 1.05, 0.08),
      buildMiniPinecone(-0.31, 1.23, 0.18, 0.82, -0.18)
    );

    // Gerahmtes Tannen-Bildchen leicht angelehnt auf der Kaminkonsole
    const artGroup = new THREE.Group();
    artGroup.position.set(0.35, 1.39, 0.12);
    artGroup.rotation.set(-0.14, -0.22, 0);
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.032), cm.pineA);
    const pineTex = createCabinPineArtTexture();
    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.26),
      new THREE.MeshStandardMaterial({
        map: pineTex,
        color: pineTex ? '#ffffff' : '#dce5c8',
        roughness: 0.65
      })
    );
    artCanvas.position.z = 0.018;
    artGroup.add(artFrame, artCanvas);
    fp.add(artGroup);

    // h) Feuerbock, gestapelte Holzscheite & warm-emissive Glut (#ff7a22)
    for (const side of [-1, 1]) {
      const dog = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.055, 0.24), ironMat);
      dog.position.set(side * 0.16, 0.14, 0.01);
      fp.add(dog);
    }

    const logSpecs = [
      { pos: [-0.08, 0.18, 0.03], rot: [0.1, 0.28, Math.PI / 2 - 0.14], r: 0.048, l: 0.36 },
      { pos: [0.09, 0.185, -0.02], rot: [-0.08, -0.35, Math.PI / 2 + 0.12], r: 0.046, l: 0.35 },
      { pos: [0.0, 0.24, 0.01], rot: [0.18, 0.06, Math.PI / 2 - 0.22], r: 0.042, l: 0.32 }
    ];
    for (const ls of logSpecs) {
      const logMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(ls.r, ls.r * 1.06, ls.l, 8),
        cm.pineBark
      );
      logMesh.position.set(...ls.pos);
      logMesh.rotation.set(...ls.rot);
      fp.add(logMesh);
    }

    const emberMat = new THREE.MeshStandardMaterial({
      color: '#ff6e1a',
      emissive: new THREE.Color('#ff7a22'),
      emissiveIntensity: 1.55,
      roughness: 0.52
    });
    this._cabinEmberMat = emberMat;
    const emberGeo = new THREE.SphereGeometry(0.042, 8, 6);
    const emberPts = [
      [-0.14, 0.135, 0.04, 1.3],
      [-0.04, 0.145, 0.06, 1.4],
      [0.07, 0.14, 0.05, 1.25],
      [0.15, 0.135, 0.0, 1.15],
      [0.01, 0.15, -0.04, 1.5],
      [-0.1, 0.14, -0.05, 1.2]
    ];
    for (const [ex, ey, ez, sc] of emberPts) {
      const em = new THREE.Mesh(emberGeo, emberMat);
      em.position.set(ex, ey, ez);
      em.scale.set(sc, 0.52, sc);
      fp.add(em);
    }

    // Sanfter additiver Kamin-Wärmeschimmer-Sprite (0 PointLights!)
    const hearthHaloTex = createSkyGlowTexture(
      'rgba(255, 184, 88, 0.78)',
      'rgba(255, 114, 34, 0.24)'
    );
    const hearthHaloMat = new THREE.SpriteMaterial({
      map: hearthHaloTex,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this._cabinHearthHaloMat = hearthHaloMat;
    const hearthHalo = new THREE.Sprite(hearthHaloMat);
    hearthHalo.position.set(0, 0.36, 0.12);
    hearthHalo.scale.set(0.95, 0.85, 1);
    fp.add(hearthHalo);

    // i) 3 animierte tanzende 3D-Flammen-Tropfen (LatheGeometry für organische Tropfenform!)
    const flamePts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const r = Math.sin(u * Math.PI) * (1 - u * 0.45) * 0.088;
      const y = u * 0.28;
      flamePts.push(new THREE.Vector2(Math.max(0.002, r), y));
    }
    const flameGeo = new THREE.LatheGeometry(flamePts, 10);

    const flameSpecs = [
      { x: -0.09, y: 0.21, z: 0.02, scale: 0.92, col: '#ff6e1a', em: '#ff5e12', phase: 0.0, speed: 7.4 },
      { x: 0.01, y: 0.22, z: 0.035, scale: 1.22, col: '#ffb22e', em: '#ff9618', phase: 2.1, speed: 6.2 },
      { x: 0.1, y: 0.21, z: 0.015, scale: 0.86, col: '#ffe26a', em: '#ffc433', phase: 4.3, speed: 8.1 }
    ];
    for (const fs of flameSpecs) {
      const fMat = new THREE.MeshStandardMaterial({
        color: fs.col,
        emissive: new THREE.Color(fs.em),
        emissiveIntensity: 1.65,
        roughness: 0.2,
        transparent: true,
        opacity: 0.94
      });
      const flame = new THREE.Mesh(flameGeo, fMat);
      flame.position.set(fs.x, fs.y, fs.z);
      flame.scale.setScalar(fs.scale);
      flame.castShadow = false;
      fp.add(flame);
      this._cabinFlames.push({
        mesh: flame,
        mat: fMat,
        baseX: fs.x,
        baseY: fs.y,
        baseScale: fs.scale,
        phase: fs.phase,
        speed: fs.speed
      });
    }

    // j) 6 sanft aufsteigende Kamin-Funken
    const sparkGeo = new THREE.SphereGeometry(0.013, 6, 5);
    for (let i = 0; i < 6; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#ffd266' : '#ff8c2e',
        transparent: true,
        opacity: 0.85,
        depthWrite: false
      });
      const sp = new THREE.Mesh(sparkGeo, sMat);
      const bx = ((i % 3) - 1) * 0.09;
      sp.position.set(bx, 0.28 + i * 0.05, 0.04);
      fp.add(sp);
      this._cabinSparks.push({
        mesh: sp,
        mat: sMat,
        baseX: bx,
        baseZ: 0.02 + (i % 2) * 0.04,
        phase: i * 0.17,
        speed: 0.42 + (i % 3) * 0.11
      });
    }

    setShadows(fp, true, true);
    // Flammen, Funken & Halo werfen keine Schatten
    for (const fl of this._cabinFlames) fl.mesh.castShadow = false;
    for (const sp of this._cabinSparks) sp.mesh.castShadow = false;

    this._registerHoverTarget(fp, {
      id: 'cabinFireplace',
      icon: '🔥',
      title: 'Knisternder Steinkamin',
      category: 'Moosbach-Hütte',
      desc: 'Hier wärmen sich deine Tiere an gemütlichen Wald-Abenden!'
    });

    parent.add(fp);
  },

  /**
   * 3. Neugieriges 3D-Eichhörnchen am Wohnzimmer-Fenster (x: -8.2, y: 1.58, z: -3.72).
   *    Mit kleinem Fensterbrett, buschigem Schwanz & Eichel — sanft nickend/wackelnd!
   */
  _buildCabinWindowSquirrel(parent) {
    const sqRoot = new THREE.Group();
    sqRoot.name = 'CabinWindowSquirrel';
    sqRoot.position.set(-8.2, 1.58, -3.72);

    const bump = this.feltBump;
    const furMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#b56330', '#964e22', false),
      bumpMap: bump,
      bumpScale: 0.026,
      roughness: 0.86
    });
    const bellyMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#f5e5cc', '#e3cba8', false),
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.9
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: '#1b1614',
      roughness: 0.12,
      metalness: 0.1
    });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#e68c7e', roughness: 0.78 });
    const acornNutMat = new THREE.MeshStandardMaterial({ color: '#a87b44', roughness: 0.56 });
    const acornCapMat = new THREE.MeshStandardMaterial({
      color: '#634020',
      bumpMap: bump,
      bumpScale: 0.032,
      roughness: 0.88
    });

    // Kleines sichtbares Fensterbrett-Podest (reicht von -3.72 sauber bis an den inneren Fenstersims bei -3.38!)
    const perchPlank = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.04, 0.44),
      this.sharedMaterials.woodWarm
    );
    perchPlank.position.set(0.18, -0.02, 0.16);
    sqRoot.add(perchPlank);

    // Eichhörnchen-Körper sitzt gemütlich am Fenstersims (lokal z = 0.29 => Welt z = -3.43, direkt sichtbar im Fenster!)
    const sqBody = new THREE.Group();
    sqBody.position.set(0.2, 0.0, 0.29);
    sqBody.rotation.y = -0.35; // Schaut neugierig schräg ins Wohnzimmer hinein!

    // Rundlicher Stop-Motion-Körper & cremiger Bauch
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), furMat);
    torso.scale.set(0.92, 1.18, 0.98);
    torso.position.set(0, 0.11, 0);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), bellyMat);
    belly.scale.set(0.84, 1.05, 0.55);
    belly.position.set(0, 0.105, 0.06);
    sqBody.add(torso, belly);

    // Hinterbeinchen & süße Pfötchen
    for (const side of [-1, 1]) {
      const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), furMat);
      haunch.scale.set(0.75, 0.95, 1.15);
      haunch.position.set(side * 0.068, 0.052, -0.01);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), furMat);
      foot.scale.set(0.8, 0.5, 1.45);
      foot.position.set(side * 0.065, 0.016, 0.048);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.052, 5, 8), furMat);
      arm.position.set(side * 0.052, 0.145, 0.068);
      arm.rotation.set(0.88, 0, side * -0.32);
      sqBody.add(haunch, foot, arm);
    }

    // Lieblings-Eichel zwischen den Vorderpfötchen
    const acorn = new THREE.Group();
    acorn.position.set(0, 0.138, 0.105);
    acorn.rotation.x = 0.28;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), acornNutMat);
    nut.scale.set(0.88, 1.15, 0.88);
    const nutCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
      acornCapMat
    );
    nutCap.position.y = 0.012;
    const nutStem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.028, 6), acornCapMat);
    nutStem.position.y = 0.052;
    acorn.add(nut, nutCap, nutStem);
    sqBody.add(acorn);

    // Kopf-Pivot (für neugieriges Nicken & Köpfchen-Schieflegen!)
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.215, 0.025);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 12), furMat);
    head.scale.set(1.02, 0.95, 1.05);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), bellyMat);
    snout.scale.set(1.05, 0.78, 0.9);
    snout.position.set(0, -0.012, 0.062);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), eyeMat);
    nose.position.set(0, -0.002, 0.095);
    headPivot.add(head, snout, nose);

    // Spitze puschelige Öhrchen + große glänzende Augen + rosa Bäckchen
    const earGeo = new THREE.ConeGeometry(0.026, 0.066, 8);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, furMat);
      ear.position.set(side * 0.048, 0.074, -0.012);
      ear.rotation.z = side * -0.18;
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.024, 6), acornCapMat);
      tuft.position.set(side * 0.052, 0.11, -0.012);
      tuft.rotation.z = side * -0.18;

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), eyeMat);
      eye.position.set(side * 0.042, 0.014, 0.064);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 5), shineMat);
      shine.position.set(side * 0.045, 0.02, 0.078);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), cheekMat);
      cheek.scale.set(1.15, 0.65, 0.5);
      cheek.position.set(side * 0.052, -0.014, 0.058);

      headPivot.add(ear, tuft, eye, shine, cheek);
    }
    sqBody.add(headPivot);

    // Buschiger S-förmiger Filz-Schwanz (4 flauschige Segmente)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.065, -0.075);
    const tailPuffs = [
      [0, 0.04, -0.035, 0.052, 0.062, 0.055],
      [0, 0.12, -0.078, 0.068, 0.082, 0.072],
      [0, 0.22, -0.072, 0.078, 0.092, 0.076],
      [0, 0.30, -0.025, 0.064, 0.072, 0.062]
    ];
    for (const [tx, ty, tz, sx, sy, sz] of tailPuffs) {
      const tp = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), furMat);
      tp.position.set(tx, ty, tz);
      tp.scale.set(sx, sy, sz);
      tailPivot.add(tp);
    }
    sqBody.add(tailPivot);
    sqRoot.add(sqBody);

    setShadows(sqRoot, true, true);
    this._cabinSquirrelGroup = sqRoot;
    this._cabinSquirrelBody = sqBody;
    this._cabinSquirrelHead = headPivot;
    this._cabinSquirrelTail = tailPivot;

    this._registerHoverTarget(sqRoot, {
      id: 'cabinWindowSquirrel',
      icon: '🐿️',
      title: 'Neugieriges Eichhörnchen',
      category: 'Moosbach-Hütte',
      desc: 'Sitzt mit seiner Lieblings-Eichel am Fenster und winkt deinen Tieren zu!'
    });

    parent.add(sqRoot);
  },

  /**
   * 4. Wald-Garten-Details (im rechten Gartenbereich):
   *    - 4 knuffige Holz-Tannen hinter dem Zaun
   *    - Moos-Kissen & 3 kleine rote Filz-Fliegenpilze rund um den Teich
   *    - Holz-Baumhaus-Brücke / Aussichtsplattform hinten am Gartenrand (z ≈ -3.6)
   *    - 2 warme Wald-Weglaternen (emissiv, 0 PointLights!)
   */
  _buildCabinForestGardenDetails(parent, cm) {
    const gardenDetails = new THREE.Group();
    gardenDetails.name = 'CabinForestGardenDetails';

    // a) 4 zusätzliche knuffige Holz-Tannen direkt hinter dem Gartenzaun (z = -5.5..-6.2)
    const buildWoodPine = (x, z, scale, matA, matB) => {
      const pine = new THREE.Group();
      pine.position.set(x, -0.05, z);
      pine.scale.setScalar(scale);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.24, 1.35, 10),
        cm.pineBark
      );
      trunk.position.y = 0.65;
      pine.add(trunk);

      // 4 weich abgerundete Stop-Motion-Tannen-Etagen
      const tiers = [
        { y: 1.55, rBot: 1.18, rTop: 0.26, h: 1.12, mat: matA },
        { y: 2.32, rBot: 0.96, rTop: 0.2, h: 1.02, mat: matB },
        { y: 3.02, rBot: 0.72, rTop: 0.14, h: 0.92, mat: matA },
        { y: 3.64, rBot: 0.44, rTop: 0.03, h: 0.78, mat: matB }
      ];
      for (const t of tiers) {
        const cone = new THREE.Mesh(
          new THREE.CylinderGeometry(t.rTop, t.rBot, t.h, 12),
          t.mat
        );
        cone.position.y = t.y;
        pine.add(cone);

        // Weicher flauschiger Nadel-Saum unten an jeder Etage
        const skirt = new THREE.Mesh(new THREE.TorusGeometry(t.rBot * 0.88, 0.1, 7, 14), t.mat);
        skirt.rotation.x = Math.PI / 2;
        skirt.position.y = t.y - t.h * 0.46;
        pine.add(skirt);
      }

      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), matB);
      tip.position.y = 4.04;
      pine.add(tip);

      setShadows(pine, true, true);
      return pine;
    };

    const pineSpots = [
      [8.25, -5.65, 1.18, cm.spruceA, cm.spruceB],
      [11.05, -5.95, 1.32, cm.spruceDark, cm.spruceA],
      [14.25, -5.85, 1.24, cm.spruceA, cm.spruceB],
      [18.85, -5.4, 1.12, cm.spruceDark, cm.spruceB]
    ];
    for (const [px, pz, sc, mA, mB] of pineSpots) {
      gardenDetails.add(buildWoodPine(px, pz, sc, mA, mB));
    }

    // b) Moos-Kissen & 3 kleine rote Filz-Fliegenpilze rund um den Gartenteich (Teich bei 14.2, 0.02, -1.8)
    const mossGeo = new THREE.SphereGeometry(1, 12, 8);
    const mossSpots = [
      [12.18, 0.02, -2.35, 0.44, 0.13, 0.36, 0],
      [12.48, 0.02, -2.62, 0.3, 0.11, 0.28, 1],
      [15.86, 0.02, -2.42, 0.42, 0.14, 0.34, 0],
      [15.62, 0.02, -0.58, 0.38, 0.11, 0.3, 1],
      [13.05, 0.02, -0.34, 0.46, 0.12, 0.34, 0]
    ];
    for (const [mx, my, mz, sx, sy, sz, idx] of mossSpots) {
      const cushion = new THREE.Mesh(mossGeo, idx === 0 ? cm.mossDark : cm.mossLight);
      cushion.position.set(mx, my + sy * 0.35, mz);
      cushion.scale.set(sx, sy, sz);
      cushion.castShadow = true;
      cushion.receiveShadow = true;
      gardenDetails.add(cushion);
    }

    const spotGeo = new THREE.SphereGeometry(0.022, 6, 5);
    const buildToadstool = (tx, ty, tz, s, tiltZ) => {
      const sh = new THREE.Group();
      sh.position.set(tx, ty, tz);
      sh.scale.setScalar(s);
      sh.rotation.z = tiltZ;

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.062, 0.2, 10), cm.toadCream);
      stem.position.y = 0.1;
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.145, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        cm.toadRed
      );
      cap.scale.set(1.06, 0.72, 1.06);
      cap.position.y = 0.185;
      const gill = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.018, 14), cm.toadCream);
      gill.position.y = 0.182;
      sh.add(stem, gill, cap);

      const dots = [
        [0, 0.285, 0],
        [0.082, 0.242, 0.048],
        [-0.078, 0.245, 0.042],
        [0.024, 0.238, -0.088],
        [-0.045, 0.255, -0.065]
      ];
      for (const [dx, dy, dz] of dots) {
        const dot = new THREE.Mesh(spotGeo, cm.toadCream);
        dot.scale.set(1.1, 0.45, 1.1);
        dot.position.set(dx, dy, dz);
        sh.add(dot);
      }
      setShadows(sh, true, true);
      return sh;
    };

    gardenDetails.add(
      buildToadstool(12.24, 0.06, -2.32, 1.05, 0.08),
      buildToadstool(15.84, 0.06, -2.4, 0.92, -0.11),
      buildToadstool(13.12, 0.05, -0.36, 0.84, 0.07)
    );

    // c) Charmante Holz-Baumhaus-Brücke / Aussichtsplattform hinten am Gartenrand (z ≈ -3.65, außerhalb Tier-Laufwege!)
    const bridgeGroup = new THREE.Group();
    bridgeGroup.name = 'CabinTreehouseBridge';
    bridgeGroup.position.set(10.55, 0, -3.72);

    const deckY = 1.24;
    // Zwei rustikale Aussichtsplattformen links (x = -1.6) & rechts (x = +1.55)
    for (const px of [-1.6, 1.55]) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 1.04), cm.pineA);
      deck.position.set(px, deckY, 0);
      bridgeGroup.add(deck);

      // 4 Rundholz-Stelzen pro Plattform
      for (const ox of [-0.46, 0.46]) {
        for (const oz of [-0.4, 0.4]) {
          const postH = deckY + (oz < 0 ? 0.68 : 0.42);
          const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.068, postH, 8),
            cm.pineBark
          );
          post.position.set(px + ox, postH * 0.5, oz);
          bridgeGroup.add(post);
        }
      }

      // Hinteres Schutzgeländer auf jeder Plattform
      const backRail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.04, 8), cm.pineB);
      backRail.rotation.z = Math.PI / 2;
      backRail.position.set(px, deckY + 0.56, -0.4);
      bridgeGroup.add(backRail);

      // Kleine diagonale Verstrebung
      const diag = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 6), cm.pineBark);
      diag.position.set(px, 0.78, -0.38);
      diag.rotation.z = px < 0 ? 0.68 : -0.68;
      bridgeGroup.add(diag);
    }

    // Kleines Holzschindel-Giebeldach über der linken Aussichtsplattform
    for (const side of [-1, 1]) {
      const roofSlope = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 1.26), cm.pineBark);
      roofSlope.position.set(-1.6 + side * 0.34, deckY + 1.04, -0.02);
      roofSlope.rotation.z = side * -0.46;
      bridgeGroup.add(roofSlope);
    }
    // Zwei hintere Dachstützen auf der linken Plattform
    for (const ox of [-0.46, 0.46]) {
      const roofPost = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.85, 8), cm.pineBark);
      roofPost.position.set(-1.6 + ox, deckY + 0.52, 0.4);
      bridgeGroup.add(roofPost);
    }

    // Geschwungene Holzplanken-Hängebrücke dazwischen (x = -1.0..+0.95)
    const plankCount = 9;
    for (let i = 0; i < plankCount; i++) {
      const u = i / (plankCount - 1);
      const bx = -0.96 + u * 1.92;
      const sag = Math.sin(u * Math.PI) * 0.14;
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.055, 0.78),
        i % 2 === 0 ? cm.pineA : cm.pineB
      );
      plank.position.set(bx, deckY - sag, 0);
      plank.rotation.z = Math.cos(u * Math.PI) * -0.14;
      bridgeGroup.add(plank);
    }

    // Geschwungene Hanfseil-Geländer vorne & hinten entlang der Hängebrücke
    const ropeMat = new THREE.MeshStandardMaterial({ color: '#c9a675', roughness: 0.92 });
    for (const rz of [-0.38, 0.38]) {
      const ropeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.14, deckY + 0.44, rz),
        new THREE.Vector3(-0.02, deckY + 0.24, rz),
        new THREE.Vector3(1.1, deckY + 0.44, rz)
      ]);
      const ropeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(ropeCurve, 18, 0.024, 6, false),
        ropeMat
      );
      bridgeGroup.add(ropeMesh);

      // Vertikale Seilstreben
      for (const sx of [-0.62, -0.02, 0.56]) {
        const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), ropeMat);
        drop.position.set(sx, deckY + 0.14, rz);
        bridgeGroup.add(drop);
      }
    }

    // Kleine Holzleiter an der linken Plattform
    for (const lx of [-0.18, 0.18]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.38, 6), cm.pineB);
      rail.position.set(-2.22, 0.65, lx);
      rail.rotation.z = -0.22;
      bridgeGroup.add(rail);
    }
    for (let r = 0; r < 4; r++) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 6), cm.pineEnd);
      rung.rotation.x = Math.PI / 2;
      rung.position.set(-2.34 + r * 0.065, 0.28 + r * 0.28, 0);
      bridgeGroup.add(rung);
    }

    setShadows(bridgeGroup, true, true);
    this._registerHoverTarget(bridgeGroup, {
      id: 'cabinTreehouseBridge',
      icon: '🌉',
      title: 'Wald-Baumhaus-Brücke',
      category: 'Moosbach-Hütte',
      desc: 'Gemütliche Holz-Hängebrücke & Aussichtsplattform am hinteren Waldrand!'
    });
    gardenDetails.add(bridgeGroup);

    // d) 2 warme Wald-Weglaternen (rein emissiv + Halo-Sprite, 0 PointLights!)
    const lanternHaloTex = createSkyGlowTexture(
      'rgba(255, 232, 158, 0.9)',
      'rgba(255, 166, 66, 0.28)'
    );
    const ironDark = new THREE.MeshStandardMaterial({
      color: '#3a342f',
      roughness: 0.58,
      metalness: 0.38
    });
    const lanternPositions = [
      { x: 7.55, z: 1.95, rotY: 0.45, phase: 0.0 },
      { x: 16.45, z: 2.15, rotY: -0.6, phase: 2.3 }
    ];

    for (const lp of lanternPositions) {
      const lan = new THREE.Group();
      lan.position.set(lp.x, 0, lp.z);
      lan.rotation.y = lp.rotY;

      // Moosiger Stein-Sockel + gedrechselter Holzpfosten + gebogener Ausleger
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.12, 10), cm.mossDark);
      plinth.position.y = 0.06;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 1.72, 9), cm.pineBark);
      post.position.y = 0.92;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.065), cm.pineBark);
      arm.position.set(0.18, 1.72, 0);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.05), cm.pineB);
      brace.position.set(0.11, 1.56, 0);
      brace.rotation.z = 0.72;
      lan.add(plinth, post, arm, brace);

      // Hängende Laterne an leicht schwingendem Pivot
      const hangPivot = new THREE.Group();
      hangPivot.position.set(0.35, 1.69, 0);

      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12), ironDark);
      hook.position.y = -0.03;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 6), ironDark);
      cap.position.y = -0.11;
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#ffdf94',
        emissive: new THREE.Color('#ff9d2e'),
        emissiveIntensity: 1.05,
        roughness: 0.24,
        transparent: true,
        opacity: 0.92
      });
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.088, 0.22, 6), glassMat);
      glass.position.y = -0.25;
      const bottomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.04, 6), ironDark);
      bottomCap.position.y = -0.37;

      const haloMat = new THREE.SpriteMaterial({
        map: lanternHaloTex,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.y = -0.24;
      halo.scale.set(1.15, 1.15, 1);

      hangPivot.add(hook, cap, glass, bottomCap, halo);
      lan.add(hangPivot);

      setShadows(lan, true, true);
      glass.castShadow = false;
      gardenDetails.add(lan);
      this._cabinLanterns.push({
        pivot: hangPivot,
        glassMat,
        haloMat,
        phase: lp.phase
      });
    }

    parent.add(gardenDetails);
  },

  /**
   * Schaltet das Haus-Thema live zwischen Stadthaus ('home') und Wald-Blockhaus ('forestCabin') um.
   * Lässt spielergewählte roomStyles 100 % unangetastet!
   */
  setHouseTheme(houseId = 'home') {
    this.activeHouseId = houseId === 'forestCabin' ? 'forestCabin' : 'home';
    const isCabin = this.activeHouseId === 'forestCabin';

    if (this.cabinOverlayGroup) {
      this.cabinOverlayGroup.visible = isCabin;
    }
    if (this._cabinLoftRaftersGroup && this.classicLoftRoofGroup) {
      this._cabinLoftRaftersGroup.visible = Boolean(this.classicLoftRoofGroup.visible);
    }

    // Dachziegel & Holzrahmen dezent in warmen Blockhaus-Honigkiefer-Ton verwandeln (ohne roomStyles anzufassen!)
    const orig = this._cabinOrigColors;
    if (orig) {
      if (this.sharedMaterials.roofTile && orig.roofTile) {
        if (isCabin) {
          this.sharedMaterials.roofTile.color.set('#7d4d32'); // Warme Wald-Holzschindeln
        } else {
          this.sharedMaterials.roofTile.color.copy(orig.roofTile);
        }
        this.sharedMaterials.roofTile.needsUpdate = true;
      }
      if (this.sharedMaterials.woodWarm && orig.woodWarm) {
        if (isCabin) {
          this.sharedMaterials.woodWarm.color.set('#a86b36'); // Satter Honigkiefer-Ton
        } else {
          this.sharedMaterials.woodWarm.color.copy(orig.woodWarm);
        }
        this.sharedMaterials.woodWarm.needsUpdate = true;
      }
      if (this.sharedMaterials.woodLight && orig.woodLight) {
        if (isCabin) {
          this.sharedMaterials.woodLight.color.set('#ce9d66'); // Warmes Kiefernholz
        } else {
          this.sharedMaterials.woodLight.color.copy(orig.woodLight);
        }
        this.sharedMaterials.woodLight.needsUpdate = true;
      }
    }

    return this.activeHouseId;
  },

  /**
   * Animiert Kaminflammen, Glut, Funken, Eichhörnchen & Wald-Weglaternen.
   * Läuft NUR, wenn das Wald-Blockhaus aktiv ist (0 CPU-Kosten im Stadthaus!).
   */
  _updateCabinTheme(dt, time) {
    if (this.activeHouseId !== 'forestCabin' || !this.cabinOverlayGroup || !this.cabinOverlayGroup.visible) {
      return;
    }

    if (this._cabinLoftRaftersGroup && this.classicLoftRoofGroup) {
      this._cabinLoftRaftersGroup.visible = Boolean(this.classicLoftRoofGroup.visible);
    }

    const t = Number.isFinite(time) ? time : 0;

    // 1. 3 tanzende Kaminflammen-Tropfen
    if (Array.isArray(this._cabinFlames)) {
      for (const fl of this._cabinFlames) {
        const waveA = Math.sin(t * fl.speed + fl.phase);
        const waveB = Math.cos(t * (fl.speed * 1.45) + fl.phase * 1.3);
        const sy = fl.baseScale * (0.88 + waveA * 0.22 + waveB * 0.08);
        const sxz = fl.baseScale * (0.96 - waveA * 0.09);
        fl.mesh.scale.set(sxz, Math.max(0.45, sy), sxz);
        fl.mesh.rotation.z = waveB * 0.16;
        fl.mesh.rotation.x = waveA * 0.08;
        fl.mesh.position.x = fl.baseX + waveB * 0.014;
        fl.mat.emissiveIntensity = 1.45 + waveA * 0.35 + waveB * 0.15;
      }
    }

    // 2. Knisternde Kamin-Glut & warmer Halo-Schimmer
    if (this._cabinEmberMat) {
      this._cabinEmberMat.emissiveIntensity = 1.35 + Math.sin(t * 4.2) * 0.28 + Math.sin(t * 7.8) * 0.12;
    }
    if (this._cabinHearthHaloMat) {
      this._cabinHearthHaloMat.opacity = 0.52 + Math.sin(t * 5.6) * 0.1 + Math.cos(t * 9.1) * 0.04;
    }

    // 3. Sanft aufsteigende Kamin-Funken
    if (Array.isArray(this._cabinSparks)) {
      for (const sp of this._cabinSparks) {
        const p = ((t * sp.speed + sp.phase) % 1 + 1) % 1;
        sp.mesh.position.set(
          sp.baseX + Math.sin(t * 3.8 + sp.phase * 12) * 0.045,
          0.26 + p * 0.42,
          sp.baseZ + Math.cos(t * 3.1 + sp.phase * 9) * 0.022
        );
        const fade = p < 0.18 ? p / 0.18 : 1 - (p - 0.18) / 0.82;
        sp.mat.opacity = Math.max(0, Math.min(0.9, fade * 0.9));
        const sc = 0.65 + (1 - p) * 0.55;
        sp.mesh.scale.setScalar(sc);
      }
    }

    // 4. Neugieriges Fenster-Eichhörnchen (sanftes Nicken, Köpfchen-Neigen & Schwanz-Wackeln!)
    if (this._cabinSquirrelHead) {
      this._cabinSquirrelHead.rotation.x = Math.sin(t * 2.1) * 0.1 + Math.sin(t * 5.2) * 0.03;
      this._cabinSquirrelHead.rotation.z = Math.sin(t * 1.15) * 0.11;
      this._cabinSquirrelHead.rotation.y = Math.sin(t * 0.85) * 0.14;
    }
    if (this._cabinSquirrelTail) {
      this._cabinSquirrelTail.rotation.x = -0.06 + Math.sin(t * 2.6 + 0.5) * 0.12;
      this._cabinSquirrelTail.rotation.z = Math.sin(t * 1.9) * 0.08;
    }
    if (this._cabinSquirrelBody) {
      this._cabinSquirrelBody.position.y = Math.abs(Math.sin(t * 1.4)) * 0.012;
    }

    // 5. Warme Wald-Weglaternen (sanftes Wiegen & warmes Schimmern)
    if (Array.isArray(this._cabinLanterns)) {
      for (const lan of this._cabinLanterns) {
        lan.pivot.rotation.z = Math.sin(t * 1.35 + lan.phase) * 0.055;
        lan.pivot.rotation.x = Math.cos(t * 1.05 + lan.phase) * 0.025;
        const glow = 0.94 + Math.sin(t * 3.8 + lan.phase) * 0.1;
        lan.glassMat.emissiveIntensity = 1.05 * glow;
        lan.haloMat.opacity = 0.38 * glow;
      }
    }
  }
};
