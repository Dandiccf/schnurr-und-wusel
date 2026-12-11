import * as THREE from '../../../vendor/three.module.min.js';
import { createFeltTexture } from '../textures.js';
import { setShadows, createSkyGlowTexture } from './houseHelpers.js?v=37';

/**
 * Prozedurale blau-weiß gestreifte Hängematten- & Küstenstoff-Textur.
 */
function createCoastalStripeClothTexture(colorA = '#35608c', colorB = '#faf5ea', accent = '#d95b52') {
  if (typeof document === 'undefined') return null;
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = colorB;
  ctx.fillRect(0, 0, w, h);

  const stripeH = 16;
  for (let y = 0; y < h; y += stripeH * 2) {
    ctx.fillStyle = colorA;
    ctx.fillRect(0, y, w, stripeH);
    ctx.fillStyle = accent;
    ctx.fillRect(0, y + stripeH + 4, w, 3);
  }

  // Feine Stoff-Webstruktur
  ctx.fillStyle = 'rgba(255, 252, 245, 0.14)';
  for (let x = 0; x < w; x += 6) {
    ctx.fillRect(x, 0, 2, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Erzeugt einen kleinen 5-armigen rosa Stop-Motion-Seestern (ohne Lichter!).
 */
function buildStarfishMesh(radius, thickness, mat, dotMat) {
  const starGroup = new THREE.Group();
  const armGeo = new THREE.CapsuleGeometry(radius * 0.19, radius * 0.56, 5, 8);
  armGeo.rotateZ(Math.PI / 2);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(armGeo, mat);
    arm.scale.set(1, thickness / (radius * 0.38), 0.92);
    arm.position.set(Math.cos(a) * radius * 0.42, 0, Math.sin(a) * radius * 0.42);
    arm.rotation.y = -a;
    starGroup.add(arm);

    if (dotMat) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.065, 6, 5), dotMat);
      dot.scale.set(1, 0.45, 1);
      dot.position.set(Math.cos(a) * radius * 0.48, thickness * 0.48, Math.sin(a) * radius * 0.48);
      starGroup.add(dot);
    }
  }

  const hub = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.28, 10, 8), mat);
  hub.scale.set(1, thickness / (radius * 0.42), 1);
  starGroup.add(hub);

  return starGroup;
}

export const coastalThemeMethods = {
  /**
   * Baut das umschaltbare 3D-Küsten-Villa-Overlay („Leuchtturm-Blick“).
   * Standardmäßig unsichtbar (0 extra Draw-Calls im Stadthaus) und komplett mit 0 PointLights!
   */
  _buildCoastalThemeOverlay() {
    const overlay = new THREE.Group();
    overlay.name = 'CoastalVillaThemeOverlay';
    overlay.visible = false;

    this.coastalOverlayGroup = overlay;
    this._coastalLoftRaftersGroup = null;
    this._coastalGullGroup = null;
    this._coastalGullBody = null;
    this._coastalGullHead = null;
    this._coastalGullWingL = null;
    this._coastalGullWingR = null;
    this._coastalLanternGlassMat = null;
    this._coastalLanternHaloMat = null;
    this._coastalLanterns = [];
    this._coastalPennants = [];
    this._coastalHammockPivot = null;
    this._coastalDuneGrasses = [];

    // Originalfarben der geteilten Holz-/Dachmaterialien sichern (falls noch nicht von Cabin gesichert)
    if (!this._cabinOrigColors) {
      this._cabinOrigColors = {
        roofTile: this.sharedMaterials.roofTile?.color?.clone() || null,
        woodWarm: this.sharedMaterials.woodWarm?.color?.clone() || null,
        woodLight: this.sharedMaterials.woodLight?.color?.clone() || null
      };
    }

    const bump = this.feltBump;
    const cm = {
      whiteWood: new THREE.MeshStandardMaterial({
        color: '#faf6ee',
        bumpMap: bump,
        bumpScale: 0.014,
        roughness: 0.72,
        metalness: 0.02
      }),
      creamWood: new THREE.MeshStandardMaterial({
        color: '#f0e8d8',
        bumpMap: bump,
        bumpScale: 0.016,
        roughness: 0.76,
        metalness: 0.02
      }),
      seafoam: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#b9dcd3', '#a0cabf', false),
        bumpMap: bump,
        bumpScale: 0.02,
        roughness: 0.82
      }),
      seafoamLight: new THREE.MeshStandardMaterial({
        color: '#d4ece5',
        bumpMap: bump,
        bumpScale: 0.016,
        roughness: 0.8
      }),
      navyBlue: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#355d87', '#294b70', false),
        bumpMap: bump,
        bumpScale: 0.022,
        roughness: 0.76
      }),
      skyBlue: new THREE.MeshStandardMaterial({
        color: '#88bede',
        bumpMap: bump,
        bumpScale: 0.018,
        roughness: 0.78
      }),
      driftwood: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#d3c1a7', '#bea98d', false),
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.84
      }),
      driftwoodLight: new THREE.MeshStandardMaterial({
        color: '#e5d8c3',
        bumpMap: bump,
        bumpScale: 0.022,
        roughness: 0.82
      }),
      driftwoodDark: new THREE.MeshStandardMaterial({
        color: '#a8947a',
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.86
      }),
      rope: new THREE.MeshStandardMaterial({
        color: '#d4ba90',
        bumpMap: bump,
        bumpScale: 0.04,
        roughness: 0.94
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#e3b84f',
        roughness: 0.26,
        metalness: 0.78
      }),
      coralPink: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#f28f9d', '#df7686', false),
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.84
      }),
      coralRed: new THREE.MeshStandardMaterial({
        color: '#dc5b50',
        roughness: 0.74
      }),
      shellPearl: new THREE.MeshStandardMaterial({
        color: '#faf0e8',
        emissive: '#332826',
        emissiveIntensity: 0.08,
        roughness: 0.32,
        metalness: 0.12
      }),
      shellBlush: new THREE.MeshStandardMaterial({
        color: '#f8d8de',
        emissive: '#342026',
        emissiveIntensity: 0.08,
        roughness: 0.34,
        metalness: 0.1
      }),
      palmFrondA: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#6ca95e', '#528b46', false),
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.86
      }),
      palmFrondB: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#86bf6b', '#69a050', false),
        bumpMap: bump,
        bumpScale: 0.026,
        roughness: 0.86
      }),
      duneGrass: new THREE.MeshStandardMaterial({
        color: '#9db874',
        roughness: 0.88
      }),
      duneWheat: new THREE.MeshStandardMaterial({
        color: '#d8c589',
        roughness: 0.88
      }),
      sand: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#f0dfbe', '#dfcaa3', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.94
      })
    };

    // 1. Weiße & meergrüne Küsten-Vertäfelung, nautische Eck-Säulen, Messing-Bullaugen & Treibholz-Sparren
    this._buildCoastalArchitecture(overlay, cm);

    // 2. Maritimer Boots-Dekoschrank & Leucht-Laternen-Nische im Wohnzimmer (x: -5.35, y: 0, z: -3.28)
    this._buildCoastalCaptainShelf(overlay, cm);

    // 3. Gemütliche 3D-Möwe am Wohnzimmer-Fenster (x: -8.2, y: 1.62, z: -3.72)
    this._buildCoastalWindowGull(overlay, cm);

    // 4. Küsten-Garten-Details (Palmen, Dünengräser, Wimpel, Muscheln/Seesterne, Sonnendeck + Hängematte, 2 Hafen-Poller-Laternen)
    this._buildCoastalGardenDetails(overlay, cm);

    this.root.add(overlay);
  },

  /**
   * 1. Shiplap-Akzentleisten, meergrüne Vertäfelung, nautische Eck-Säulen,
   *    Messing-Bullaugen an den Giebeln & gebleichte Treibholz-Dachsparren.
   */
  _buildCoastalArchitecture(parent, cm) {
    const archGroup = new THREE.Group();
    archGroup.name = 'CoastalVillaArchitecture';

    const addShiplapPlank = (xStart, xEnd, y, z, h, mat) => {
      const len = xEnd - xStart;
      if (len <= 0.12) return;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(len, h, 0.036), mat);
      plank.position.set((xStart + xEnd) * 0.5, y, z);
      plank.receiveShadow = true;
      plank.castShadow = false;
      archGroup.add(plank);
    };

    // a) Wohnzimmer-Rückwand (x: -9.94..-1.16, Fenster bei x: -9.16..-7.34, y: 1.38..3.24)
    //    Unten meergrüne Küsten-Vertäfelung (y = 0.24..1.24) + weiße Zierleiste + oben helle Shiplap-Latten
    addShiplapPlank(-9.94, -1.16, 0.74, -3.54, 1.0, cm.seafoam);
    // Feine vertikale Vertäfelungs-Leisten in der unteren Wohnzimmer-Wand
    const beadGeo = new THREE.BoxGeometry(0.038, 0.96, 0.044);
    for (let bx = -9.6; bx <= -1.4; bx += 0.55) {
      const bead = new THREE.Mesh(beadGeo, cm.seafoamLight);
      bead.position.set(bx, 0.74, -3.532);
      bead.receiveShadow = true;
      archGroup.add(bead);
    }
    // Weiße Brustleiste (Chair Rail)
    addShiplapPlank(-9.94, -1.16, 1.27, -3.522, 0.085, cm.whiteWood);

    // Obere horizontale Shiplap-Bretter (Wohnzimmer)
    for (let r = 0; r < 11; r++) {
      const ly = 1.46 + r * 0.24;
      const mat = r % 2 === 0 ? cm.whiteWood : cm.creamWood;
      const inLivingWinY = ly > 1.36 && ly < 3.26;
      if (inLivingWinY) {
        addShiplapPlank(-9.94, -9.16, ly, -3.538, 0.205, mat);
        addShiplapPlank(-7.34, -1.16, ly, -3.538, 0.205, mat);
      } else {
        addShiplapPlank(-9.94, -1.16, ly, -3.538, 0.205, mat);
      }
    }

    // b) Küchen-Rückwand (x: -0.84..6.42, Fenster bei x: 1.66..3.14, y: 1.76..3.12)
    addShiplapPlank(-0.84, 6.42, 0.74, -3.54, 1.0, cm.seafoam);
    for (let bx = -0.55; bx <= 6.15; bx += 0.55) {
      const bead = new THREE.Mesh(beadGeo, cm.seafoamLight);
      bead.position.set(bx, 0.74, -3.532);
      bead.receiveShadow = true;
      archGroup.add(bead);
    }
    addShiplapPlank(-0.84, 6.42, 1.27, -3.522, 0.085, cm.whiteWood);

    for (let r = 0; r < 11; r++) {
      const ly = 1.46 + r * 0.24;
      const mat = r % 2 === 0 ? cm.creamWood : cm.whiteWood;
      const inKitchenWinY = ly > 1.74 && ly < 3.14;
      if (inKitchenWinY) {
        addShiplapPlank(-0.84, 1.66, ly, -3.538, 0.205, mat);
        addShiplapPlank(3.14, 6.42, ly, -3.538, 0.205, mat);
      } else {
        addShiplapPlank(-0.84, 6.42, ly, -3.538, 0.205, mat);
      }
    }

    // c) Helle Shiplap-Akzentleisten an der oberen linken Wohnzimmer-Wand (über dem Bücherregal)
    for (let r = 0; r < 7; r++) {
      const ly = 2.4 + r * 0.245;
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, 0.205, 7.04),
        r % 2 === 0 ? cm.whiteWood : cm.creamWood
      );
      slat.position.set(-9.94, ly, -0.05);
      slat.receiveShadow = true;
      archGroup.add(slat);
    }

    // d) Weiße Küsten-Kranzgesims-Leiste oben entlang der Rückwand (Wohnzimmer & Küche)
    const crownMolding = new THREE.Mesh(new THREE.BoxGeometry(16.62, 0.14, 0.18), cm.whiteWood);
    crownMolding.position.set(-1.75, 4.12, -3.48);
    crownMolding.castShadow = true;
    crownMolding.receiveShadow = true;
    const crownAccent = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.05, 0.12), cm.seafoam);
    crownAccent.position.set(-1.75, 4.03, -3.5);
    archGroup.add(crownMolding, crownAccent);

    // e) Nautische Eck-Säulen links (x = -10.22) und rechts (x = 6.60), vorne & hinten
    const cornerCoords = [
      [-10.22, -3.6],
      [-10.22, 3.5],
      [6.6, -3.6],
      [6.6, 3.5]
    ];
    const shaftGeo = new THREE.CylinderGeometry(0.135, 0.15, 4.16, 12);
    const plinthGeo = new THREE.BoxGeometry(0.36, 0.28, 0.36);
    const capGeo = new THREE.BoxGeometry(0.38, 0.2, 0.38);
    const bandGeo = new THREE.TorusGeometry(0.148, 0.026, 8, 16);
    bandGeo.rotateX(Math.PI / 2);

    for (const [cx, cz] of cornerCoords) {
      const col = new THREE.Group();
      col.position.set(cx, 0, cz);

      const plinth = new THREE.Mesh(plinthGeo, cm.whiteWood);
      plinth.position.y = 0.14;
      const shaft = new THREE.Mesh(shaftGeo, cm.whiteWood);
      shaft.position.y = 2.14;
      const capital = new THREE.Mesh(capGeo, cm.whiteWood);
      capital.position.y = 4.15;
      const seaBandLow = new THREE.Mesh(bandGeo, cm.seafoam);
      seaBandLow.position.y = 0.36;
      const seaBandHigh = new THREE.Mesh(bandGeo, cm.navyBlue);
      seaBandHigh.position.y = 3.92;
      const ropeWrap = new THREE.Mesh(bandGeo, cm.rope);
      ropeWrap.position.y = 3.84;

      col.add(plinth, shaft, capital, seaBandLow, seaBandHigh, ropeWrap);
      setShadows(col, true, true);
      archGroup.add(col);
    }

    // f) Dachboden-Kniestock-Shiplap hinten (immer sauber sichtbar)
    for (let r = 0; r < 3; r++) {
      const ly = 4.54 + r * 0.24;
      addShiplapPlank(-9.94, 6.42, ly, -3.505, 0.2, r % 2 === 0 ? cm.whiteWood : cm.seafoamLight);
    }

    // g) Helle gebleichte Treibholz-Dachsparren & runde Messing-Bullaugen an den Giebelwänden
    //    (Synchronisiert mit classicLoftRoofGroup.visible!)
    const raftersGroup = new THREE.Group();
    raftersGroup.name = 'CoastalLoftRaftersAndPortholes';
    const backSlopeLen = Math.hypot(3.5, 3.05);
    const backSlopeAngle = -Math.atan2(3.05, 3.5);

    // Heller gebleichter Treibholz-Firstbalken
    const ridgeGeo = new THREE.CylinderGeometry(0.135, 0.135, 17.5, 12);
    ridgeGeo.rotateZ(Math.PI / 2);
    const ridgeBeam = new THREE.Mesh(ridgeGeo, cm.driftwood);
    ridgeBeam.position.set(-1.75, 7.98, -0.18);
    ridgeBeam.castShadow = true;
    raftersGroup.add(ridgeBeam);

    // 2 gebleichte Treibholz-Pfetten entlang der hinteren Dachschräge
    for (const [py, pz] of [
      [5.72, -2.78],
      [6.82, -1.52]
    ]) {
      const purlinGeo = new THREE.CylinderGeometry(0.088, 0.088, 16.5, 10);
      purlinGeo.rotateZ(Math.PI / 2);
      const purlin = new THREE.Mesh(purlinGeo, cm.driftwoodLight);
      purlin.position.set(-1.75, py, pz);
      purlin.castShadow = true;
      raftersGroup.add(purlin);
    }

    // 6 helle Treibholz-Dachsparren + weiß gestrichene Küsten-Kniestreben
    const rafterGeo = new THREE.BoxGeometry(0.15, 0.16, backSlopeLen - 0.08);
    for (let bx = -9.0; bx <= 5.55; bx += 2.9) {
      const spar = new THREE.Mesh(rafterGeo, cm.driftwood);
      spar.position.set(bx, 6.44, -1.81);
      spar.rotation.x = backSlopeAngle;
      spar.castShadow = true;
      raftersGroup.add(spar);

      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.09), cm.whiteWood);
      brace.position.set(bx, 5.14, -3.28);
      brace.rotation.x = 0.62;
      raftersGroup.add(brace);
    }

    // Dekorative runde Messing-Bullaugen-Rahmen an beiden Giebelwänden (x = -10.06 & x = 6.54, y = 6.3, z = 0.2)
    const portholeRingGeo = new THREE.TorusGeometry(0.66, 0.072, 12, 28);
    const portholeInnerGeo = new THREE.TorusGeometry(0.56, 0.028, 8, 24);
    const rivetGeo = new THREE.SphereGeometry(0.026, 7, 6);
    const dogGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.12, 6);

    for (const [gx, inwardSign] of [
      [-10.06, 1],
      [6.54, -1]
    ]) {
      const porthole = new THREE.Group();
      porthole.position.set(gx, 6.3, 0.2);

      const outerRing = new THREE.Mesh(portholeRingGeo, cm.brass);
      outerRing.rotation.y = Math.PI / 2;
      const innerRing = new THREE.Mesh(portholeInnerGeo, cm.whiteWood);
      innerRing.rotation.y = Math.PI / 2;
      porthole.add(outerRing, innerRing);

      // 8 glänzende Messing-Nieten rund um den Bullaugen-Rahmen (innen & außen sichtbar!)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const ry = Math.sin(a) * 0.66;
        const rz = Math.cos(a) * 0.66;
        for (const sideOff of [-0.072, 0.072]) {
          const rivet = new THREE.Mesh(rivetGeo, cm.brass);
          rivet.position.set(sideOff, ry, rz);
          porthole.add(rivet);
        }
      }

      // 2 kleine Bullaugen-Knebelverschlüsse (Wing-Nuts) auf der Innenseite
      for (const dogAngle of [0.35, -0.35]) {
        const dog = new THREE.Mesh(dogGeo, cm.brass);
        dog.position.set(inwardSign * 0.085, Math.sin(dogAngle) * 0.62, Math.cos(dogAngle) * 0.62);
        dog.rotation.x = dogAngle + Math.PI / 2;
        porthole.add(dog);
      }

      // Zier-Seilring um das Bullauge innen
      const ropeTrim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.024, 7, 26), cm.rope);
      ropeTrim.rotation.y = Math.PI / 2;
      ropeTrim.position.x = inwardSign * 0.06;
      porthole.add(ropeTrim);

      raftersGroup.add(porthole);
    }

    this._coastalLoftRaftersGroup = raftersGroup;
    archGroup.add(raftersGroup);

    parent.add(archGroup);
  },

  /**
   * 2. Maritimer Boots-Dekoschrank & Leucht-Laternen-Nische im Wohnzimmer (x: -5.35, y: 0, z: -3.28) — 0 PointLights!
   */
  _buildCoastalCaptainShelf(parent, cm) {
    const shelf = new THREE.Group();
    shelf.name = 'CoastalCaptainBoatShelf';
    shelf.position.set(-5.35, 0, -3.28);

    // a) Blau-weißes Holz-Bücherboot-Regal (aufrecht stehende halbe Ruderboot-Silhouette!)
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-0.44, 0);
    hullShape.lineTo(0.44, 0);
    hullShape.bezierCurveTo(0.54, 0.56, 0.52, 1.32, 0.0, 1.88);
    hullShape.bezierCurveTo(-0.52, 1.32, -0.54, 0.56, -0.44, 0);
    hullShape.closePath();

    // Marineblauer Boots-Korpus hinten
    const outerHullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.022,
      bevelSegments: 2
    });
    const outerHull = new THREE.Mesh(outerHullGeo, cm.navyBlue);
    outerHull.position.set(0, 0.02, -0.22);
    shelf.add(outerHull);

    // Heller cremeweißer Innenraum-Einsatz (bündig nach vorne leicht abgesetzt -> Tiefe für Regalfächer!)
    const innerShape = new THREE.Shape();
    innerShape.moveTo(-0.37, 0.06);
    innerShape.lineTo(0.37, 0.06);
    innerShape.bezierCurveTo(0.45, 0.56, 0.43, 1.25, 0.0, 1.76);
    innerShape.bezierCurveTo(-0.43, 1.25, -0.45, 0.56, -0.37, 0.06);
    innerShape.closePath();

    const innerBackGeo = new THREE.ExtrudeGeometry(innerShape, {
      depth: 0.04,
      bevelEnabled: false
    });
    const innerBack = new THREE.Mesh(innerBackGeo, cm.whiteWood);
    innerBack.position.set(0, 0.02, 0.13);
    shelf.add(innerBack);

    // Weißer Boots-Rand (Süllrand/Gunwale) als plastischer Bogen entlang der Vorderkante
    const gunwalePts = hullShape.getPoints(28).map((p) => new THREE.Vector3(p.x, p.y + 0.02, 0.165));
    const gunwaleCurve = new THREE.CatmullRomCurve3(gunwalePts, true);
    const gunwaleRim = new THREE.Mesh(new THREE.TubeGeometry(gunwaleCurve, 44, 0.032, 8, true), cm.whiteWood);
    shelf.add(gunwaleRim);

    // Stabiler Treibholz-Sockel unten
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.44), cm.driftwood);
    plinth.position.set(0, 0.04, -0.02);
    shelf.add(plinth);

    // 3 Treibholz-Regalböden (verjüngen sich harmonisch zur Bootsspitze)
    const shelfSpecs = [
      { y: 0.46, w: 0.84, d: 0.32 },
      { y: 0.94, w: 0.78, d: 0.3 },
      { y: 1.38, w: 0.54, d: 0.25 }
    ];
    for (const ss of shelfSpecs) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(ss.w, 0.046, ss.d), cm.driftwoodLight);
      board.position.set(0, ss.y, 0.06);
      shelf.add(board);
    }

    // b) Unteres Fach (y = 0.08..0.44): Gestapelte Meeres-Bücher & eingerollte Küsten-Decke
    const bookColors = ['#4673a0', '#e5b869', '#88c5be', '#dc6a5e', '#f5ebd8'];
    let bx = -0.34;
    for (let i = 0; i < bookColors.length; i++) {
      const bw = 0.055 + (i % 2) * 0.015;
      const bh = 0.24 + (i % 3) * 0.035;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 0.18),
        new THREE.MeshStandardMaterial({ color: bookColors[i], roughness: 0.76 })
      );
      book.position.set(bx + bw * 0.5, 0.08 + bh * 0.5, 0.12);
      shelf.add(book);
      bx += bw + 0.01;
    }

    // Kleine Flaschenpost im unteren Fach rechts
    const bottleGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#bfe8e2',
      transparent: true,
      opacity: 0.58,
      roughness: 0.14
    });
    const bottle = new THREE.Group();
    bottle.position.set(0.22, 0.08, 0.13);
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.16, 10), bottleGlassMat);
    bBody.position.y = 0.08;
    const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.036, 0.08, 8), bottleGlassMat);
    bNeck.position.y = 0.19;
    const bCork = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.035, 8), cm.driftwoodDark);
    bCork.position.y = 0.24;
    const bScroll = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 6), cm.creamWood);
    bScroll.position.set(0.005, 0.08, 0);
    bScroll.rotation.z = 0.28;
    bottle.add(bBody, bNeck, bCork, bScroll);
    shelf.add(bottle);

    // c) Mittleres Fach (y = 0.48..0.92): Kleines Holz-Modell-Segelboot + rosa Seestern!
    const modelBoat = new THREE.Group();
    modelBoat.position.set(-0.14, 0.49, 0.12);
    modelBoat.rotation.y = 0.22;

    // Rumpf des Mini-Segelboots (warmes Holz + blauer Streifen)
    const mbHull = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.11), cm.navyBlue);
    mbHull.position.y = 0.038;
    const mbBow = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 4), cm.navyBlue);
    mbBow.rotation.z = -Math.PI / 2;
    mbBow.rotation.y = Math.PI / 4;
    mbBow.scale.set(1, 1, 0.72);
    mbBow.position.set(0.19, 0.04, 0);
    const mbDeck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.018, 0.1), cm.driftwoodLight);
    mbDeck.position.y = 0.078;
    const mbMast = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.34, 6), cm.driftwoodDark);
    mbMast.position.set(0.01, 0.24, 0);
    const mbFinial = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 5), cm.brass);
    mbFinial.position.set(0.01, 0.415, 0);

    // Großsegel (Creme-Filz) & Focksegel (Himmelblau)
    const mainSailShape = new THREE.Shape();
    mainSailShape.moveTo(0, 0);
    mainSailShape.lineTo(-0.15, 0.02);
    mainSailShape.quadraticCurveTo(-0.08, 0.15, 0, 0.27);
    mainSailShape.closePath();
    const mainSail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(mainSailShape, { depth: 0.012, bevelEnabled: false }),
      cm.whiteWood
    );
    mainSail.position.set(0.0, 0.12, -0.006);

    const jibShape = new THREE.Shape();
    jibShape.moveTo(0.02, 0);
    jibShape.lineTo(0.16, 0.01);
    jibShape.quadraticCurveTo(0.09, 0.13, 0.02, 0.24);
    jibShape.closePath();
    const jibSail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(jibShape, { depth: 0.01, bevelEnabled: false }),
      cm.skyBlue
    );
    jibSail.position.set(0.0, 0.11, -0.005);

    modelBoat.add(mbHull, mbBow, mbDeck, mbMast, mbFinial, mainSail, jibSail);
    shelf.add(modelBoat);

    // Rosa Seestern dekorativ rechts neben dem Segelboot angelehnt
    const shelfStarfish = buildStarfishMesh(0.135, 0.042, cm.coralPink, cm.creamWood);
    shelfStarfish.position.set(0.24, 0.6, 0.13);
    shelfStarfish.rotation.set(Math.PI * 0.42, 0.15, -0.25);
    shelf.add(shelfStarfish);

    // d) Oberes Fach (y = 0.96..1.36): Leuchtende Bernstein-Sturm-Laterne (rein emissiv + Halo-Sprite, 0 PointLights!)
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(0, 0.97, 0.12);

    const lanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.055, 14), cm.brass);
    lanBase.position.y = 0.028;
    const lanGlassMat = new THREE.MeshStandardMaterial({
      color: '#ffe49e',
      emissive: new THREE.Color('#ffaa32'),
      emissiveIntensity: 1.35,
      roughness: 0.18,
      transparent: true,
      opacity: 0.92
    });
    this._coastalLanternGlassMat = lanGlassMat;
    const lanGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.082, 0.21, 14), lanGlassMat);
    lanGlass.position.y = 0.155;
    const lanCandle = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 6),
      new THREE.MeshBasicMaterial({ color: '#fff8cf' })
    );
    lanCandle.scale.set(0.75, 1.35, 0.75);
    lanCandle.position.y = 0.15;
    const lanCap = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.085, 14), cm.brass);
    lanCap.position.y = 0.295;
    const lanBail = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 12), cm.brass);
    lanBail.position.y = 0.355;

    // 4 zarte Messing-Schutzbügel um das Laternen-Glas
    const cageGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.22, 6);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const rod = new THREE.Mesh(cageGeo, cm.brass);
      rod.position.set(Math.cos(a) * 0.095, 0.155, Math.sin(a) * 0.095);
      lanternGroup.add(rod);
    }

    // Sanfter additiver Bernstein-Lichtschein-Sprite (0 PointLights!)
    const lanternHaloTex = createSkyGlowTexture(
      'rgba(255, 224, 138, 0.85)',
      'rgba(255, 152, 48, 0.26)'
    );
    const lanternHaloMat = new THREE.SpriteMaterial({
      map: lanternHaloTex,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this._coastalLanternHaloMat = lanternHaloMat;
    const lanternHalo = new THREE.Sprite(lanternHaloMat);
    lanternHalo.position.set(0, 0.17, 0.06);
    lanternHalo.scale.set(0.88, 0.88, 1);

    lanternGroup.add(lanBase, lanGlass, lanCandle, lanCap, lanBail, lanternHalo);
    shelf.add(lanternGroup);

    // Kleine perlmuttfarbene Muschel in der obersten Bootsspitze (y = 1.42)
    const topShell = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), cm.shellBlush);
    topShell.scale.set(1.15, 0.92, 0.45);
    topShell.position.set(0, 1.47, 0.12);
    shelf.add(topShell);

    // e) Rundes Holz-Schiffs-Steuerrad dekorativ über dem Kapitäns-Regal an der Wand (y = 2.42)
    const wheelGroup = new THREE.Group();
    wheelGroup.name = 'ShipSteeringWheel';
    wheelGroup.position.set(0, 2.42, -0.18);

    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.036, 10, 26), cm.driftwoodDark);
    const wheelInnerRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 8, 22), cm.driftwood);
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.08, 14), cm.brass);
    wheelHub.rotation.x = Math.PI / 2;
    const wheelCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), cm.brass);
    wheelCap.position.z = 0.04;
    wheelGroup.add(wheelRim, wheelInnerRim, wheelHub, wheelCap);

    const spokeGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.96, 8);
    const handleBallGeo = new THREE.SphereGeometry(0.026, 8, 6);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      const spoke = new THREE.Mesh(spokeGeo, cm.driftwoodDark);
      spoke.rotation.z = a;
      wheelGroup.add(spoke);

      for (const dir of [-1, 1]) {
        const knob = new THREE.Mesh(handleBallGeo, cm.brass);
        knob.position.set(
          -Math.sin(a) * 0.49 * dir,
          Math.cos(a) * 0.49 * dir,
          0
        );
        wheelGroup.add(knob);
      }
    }
    shelf.add(wheelGroup);

    setShadows(shelf, true, true);
    lanGlass.castShadow = false;

    this._registerHoverTarget(shelf, {
      id: 'coastalCaptainShelf',
      icon: '⛵',
      title: 'Kapitäns-Regal',
      category: 'Küsten-Villa',
      desc: 'Mit kleinem Holz-Segelboot & leuchtender Sturm-Laterne!'
    });

    parent.add(shelf);
  },

  /**
   * 3. Gemütliche 3D-Möwe am Wohnzimmer-Fenster (x: -8.2, y: 1.62, z: -3.72).
   *    Weiße Holz-Möwe mit gelbem Schnabel & blauem Halstuch, die sanft wippt!
   */
  _buildCoastalWindowGull(parent, cm) {
    const gullRoot = new THREE.Group();
    gullRoot.name = 'CoastalWindowGull';
    gullRoot.position.set(-8.2, 1.62, -3.72);

    const bump = this.feltBump;
    const featherWhiteMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#fbf8f2', '#ebe4d8', false),
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.84
    });
    const wingGreyMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#90a6b8', '#788fa3', false),
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.84
    });
    const wingTipMat = new THREE.MeshStandardMaterial({
      color: '#424e5a',
      roughness: 0.78
    });
    const beakYellowMat = new THREE.MeshStandardMaterial({
      color: '#f5b838',
      roughness: 0.42
    });
    const beakDotMat = new THREE.MeshStandardMaterial({
      color: '#df4d3f',
      roughness: 0.5
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: '#191716',
      roughness: 0.12,
      metalness: 0.1
    });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const cheekMat = new THREE.MeshStandardMaterial({ color: '#f2a1a8', roughness: 0.78 });

    // Kleines gebleichtes Treibholz-Fensterbrett (reicht bis z = -3.38 direkt ins Fenster!)
    const sillPlank = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.44), cm.driftwoodLight);
    sillPlank.position.set(0.16, -0.02, 0.16);
    gullRoot.add(sillPlank);

    // Möwen-Körper sitzt gemütlich auf dem Fensterbrett (lokal z = 0.29 => Welt z = -3.43, direkt sichtbar im Fenster!)
    const gullBody = new THREE.Group();
    gullBody.position.set(0.18, 0.0, 0.29);
    gullBody.rotation.y = -0.38; // Schaut freundlich schräg ins Wohnzimmer hinein!

    // Niedliche gelbe Schwimmfüßchen & Beinchen
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.085, 6), beakYellowMat);
      leg.position.set(side * 0.04, 0.044, 0.0);
      const foot = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.055, 3), beakYellowMat);
      foot.rotation.x = Math.PI / 2;
      foot.scale.set(1.0, 1.0, 0.25);
      foot.position.set(side * 0.04, 0.008, 0.032);
      gullBody.add(leg, foot);
    }

    // Plumper, runder weißer Holz-Möwenkörper
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 12), featherWhiteMat);
    torso.scale.set(0.95, 0.92, 1.34);
    torso.position.set(0, 0.135, -0.01);
    const tailFan = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.11), featherWhiteMat);
    tailFan.position.set(0, 0.125, -0.15);
    tailFan.rotation.x = 0.22;
    gullBody.add(torso, tailFan);

    // 2 sanft angelegte grau-weiße Flügel mit dunkler Spitze (animierbar!)
    const wingPivots = [];
    for (const side of [-1, 1]) {
      const wPivot = new THREE.Group();
      wPivot.position.set(side * 0.082, 0.155, 0.01);

      const wingMain = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), wingGreyMat);
      wingMain.scale.set(0.42, 0.78, 1.65);
      wingMain.position.set(side * 0.012, -0.015, -0.035);
      const wingTip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 8), wingTipMat);
      wingTip.rotation.x = -Math.PI / 2;
      wingTip.scale.set(0.55, 1.0, 0.85);
      wingTip.position.set(side * 0.014, -0.025, -0.155);

      wPivot.add(wingMain, wingTip);
      gullBody.add(wPivot);
      wingPivots.push(wPivot);
    }

    // Maritimes blaues Halstuch (mit kleinem Knoten & herabhängendem Zipfel!)
    const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.022, 8, 16), cm.navyBlue);
    scarfCollar.rotation.x = Math.PI / 2 + 0.18;
    scarfCollar.position.set(0, 0.195, 0.048);
    const scarfBib = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.088, 4), cm.navyBlue);
    scarfBib.rotation.z = Math.PI;
    scarfBib.rotation.y = Math.PI / 4;
    scarfBib.scale.set(1.1, 1.0, 0.35);
    scarfBib.position.set(0, 0.145, 0.105);
    const scarfStripe = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.012, 0.016), cm.whiteWood);
    scarfStripe.position.set(0, 0.165, 0.115);
    gullBody.add(scarfCollar, scarfBib, scarfStripe);

    // Kopf-Pivot (für neugieriges Nicken & Köpfchen-Drehen!)
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.245, 0.055);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.076, 14, 12), featherWhiteMat);
    head.scale.set(0.98, 0.96, 1.06);
    headPivot.add(head);

    // Gelber Möwen-Schnabel mit typischem kleinem rotem Fleckchen
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.11, 10), beakYellowMat);
    beak.rotation.x = Math.PI / 2 + 0.12;
    beak.position.set(0, -0.008, 0.115);
    const beakDot = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), beakDotMat);
    beakDot.position.set(0, -0.018, 0.142);
    headPivot.add(beak, beakDot);

    // Große glänzende Knopfaugen + rosa Bäckchen
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), eyeMat);
      eye.position.set(side * 0.052, 0.016, 0.05);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 5), shineMat);
      shine.position.set(side * 0.058, 0.022, 0.062);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), cheekMat);
      cheek.scale.set(0.6, 0.72, 1.05);
      cheek.position.set(side * 0.062, -0.012, 0.038);
      headPivot.add(eye, shine, cheek);
    }

    gullBody.add(headPivot);
    gullRoot.add(gullBody);

    setShadows(gullRoot, true, true);
    this._coastalGullGroup = gullRoot;
    this._coastalGullBody = gullBody;
    this._coastalGullHead = headPivot;
    this._coastalGullWingL = wingPivots[0];
    this._coastalGullWingR = wingPivots[1];

    this._registerHoverTarget(gullRoot, {
      id: 'coastalWindowGull',
      icon: '🕊️',
      title: 'Küsten-Möwe',
      category: 'Küsten-Villa',
      desc: 'Sitzt mit ihrem blauen Halstuch am Fensterbrett und lauscht der Meeresbrise!'
    });

    parent.add(gullRoot);
  },

  /**
   * 4. Küsten-Garten-Details (im rechten Gartenbereich):
   *    - 2 niedliche Holz-Küstenpalmen & Dünengräser hinter dem Zaun
   *    - Strand-Sonnenschirm & bunte maritime Wimpel
   *    - Glitzernde Muscheln & rosa Seesterne rund um den Teich
   *    - Weiß-blaues Holz-Sonnendeck mit maritimer Hängematte hinten am Gartenrand (z ≈ -3.68, außerhalb Tier-Laufwege!)
   *    - 2 weiße Holz-Poller mit warmen Hafen-Laternen (emissiv, 0 PointLights!)
   */
  _buildCoastalGardenDetails(parent, cm) {
    const gardenDetails = new THREE.Group();
    gardenDetails.name = 'CoastalGardenDetails';

    // a) 2 niedliche Holz-Küstenpalmen hinter dem Gartenzaun (z = -5.65..-5.85)
    const buildWoodPalm = (x, z, scale, leanDir = 1) => {
      const palm = new THREE.Group();
      palm.position.set(x, -0.05, z);
      palm.scale.setScalar(scale);

      // Gebogener, segmentierter Treibholz-Palmenstamm (8 gedrechselte Segmente)
      const segCount = 8;
      let topX = 0;
      let topY = 0;
      for (let i = 0; i < segCount; i++) {
        const u = i / (segCount - 1);
        const rBot = 0.22 - u * 0.08;
        const rTop = 0.2 - u * 0.075;
        const h = 0.48;
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(rTop, rBot, h, 9),
          i % 2 === 0 ? cm.driftwood : cm.driftwoodDark
        );
        const cx = Math.sin(u * 1.15) * 0.65 * leanDir;
        const cy = 0.22 + i * 0.43;
        seg.position.set(cx, cy, 0);
        seg.rotation.z = -leanDir * (0.08 + u * 0.24);
        palm.add(seg);
        topX = cx;
        topY = cy + 0.24;
      }

      // 3 kleine Kokosnüsse unter der Krone
      const cocoMat = new THREE.MeshStandardMaterial({ color: '#785032', roughness: 0.86 });
      for (let c = 0; c < 3; c++) {
        const ca = (c / 3) * Math.PI * 2 + 0.4;
        const coco = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 7), cocoMat);
        coco.position.set(topX + Math.cos(ca) * 0.14, topY - 0.1, Math.sin(ca) * 0.14);
        palm.add(coco);
      }

      // 7 weich gebogene Filz-Palmenwedel
      const frondCount = 7;
      for (let f = 0; f < frondCount; f++) {
        const fa = (f / frondCount) * Math.PI * 2 + 0.25;
        const frondGroup = new THREE.Group();
        frondGroup.position.set(topX, topY, 0);
        frondGroup.rotation.y = fa;
        const fMat = f % 2 === 0 ? cm.palmFrondA : cm.palmFrondB;

        const segments = [
          { x: 0.42, y: 0.14, rx: 0, rz: 0.22, sx: 0.48, sy: 0.08, sz: 0.22 },
          { x: 0.96, y: 0.08, rx: 0, rz: -0.22, sx: 0.52, sy: 0.075, sz: 0.25 },
          { x: 1.44, y: -0.18, rx: 0, rz: -0.58, sx: 0.42, sy: 0.065, sz: 0.18 }
        ];
        for (const sg of segments) {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 9, 7), fMat);
          leaf.position.set(sg.x, sg.y, 0);
          leaf.rotation.set(sg.rx, 0, sg.rz);
          leaf.scale.set(sg.sx, sg.sy, sg.sz);
          frondGroup.add(leaf);
        }
        palm.add(frondGroup);
      }

      setShadows(palm, true, true);
      return palm;
    };

    gardenDetails.add(
      buildWoodPalm(8.45, -5.68, 1.05, 1),
      buildWoodPalm(15.2, -5.78, 1.12, -1)
    );

    // Dünengras-Büschel entlang der hinteren Zaunlinie (sanft im Meereswind wiegend!)
    const bladeGeo = new THREE.ConeGeometry(0.036, 0.72, 5);
    const duneSpots = [
      [7.4, -5.15],
      [9.9, -5.28],
      [11.6, -5.2],
      [13.4, -5.25],
      [16.8, -5.18],
      [18.85, -4.8]
    ];
    for (let i = 0; i < duneSpots.length; i++) {
      const [dx, dz] = duneSpots[i];
      const tuft = new THREE.Group();
      tuft.position.set(dx, -0.02, dz);
      for (let b = 0; b < 7; b++) {
        const a = (b / 7) * Math.PI * 2;
        const blade = new THREE.Mesh(bladeGeo, b % 3 === 0 ? cm.duneWheat : cm.duneGrass);
        const hScale = 0.78 + (b % 3) * 0.24;
        blade.scale.set(1, hScale, 0.6);
        blade.position.set(Math.cos(a) * 0.08, 0.34 * hScale, Math.sin(a) * 0.08);
        blade.rotation.z = -Math.cos(a) * 0.28;
        blade.rotation.x = Math.sin(a) * 0.28;
        tuft.add(blade);
      }
      setShadows(tuft, true, true);
      gardenDetails.add(tuft);
      this._coastalDuneGrasses.push({ group: tuft, phase: i * 1.15 });
    }

    // b) Glitzernde Muscheln, Sandflecken & rosa Seesterne rund um den Gartenteich (Teich bei 14.2, 0.02, -1.8)
    const sandPatchGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.03, 14);
    for (const [sx, sz, scX, scZ] of [
      [12.3, -2.35, 1.15, 0.85],
      [15.8, -2.38, 1.05, 0.9],
      [13.15, -0.36, 1.2, 0.78],
      [15.55, -0.58, 0.95, 0.82]
    ]) {
      const patch = new THREE.Mesh(sandPatchGeo, cm.sand);
      patch.scale.set(scX, 1, scZ);
      patch.position.set(sx, 0.022, sz);
      patch.receiveShadow = true;
      gardenDetails.add(patch);
    }

    const buildScallopShell = (x, y, z, scale, rotY, mat) => {
      const sh = new THREE.Group();
      sh.position.set(x, y, z);
      sh.rotation.y = rotY;
      sh.scale.setScalar(scale);

      // Fächer aus 5 zarten gerippten Muschel-Wulsten
      const ribGeo = new THREE.CapsuleGeometry(0.028, 0.11, 5, 7);
      ribGeo.rotateX(Math.PI / 2);
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.22;
        const rib = new THREE.Mesh(ribGeo, mat);
        rib.scale.set(0.85, 0.52, 1.0);
        rib.position.set(Math.sin(a) * 0.065, 0.018, Math.cos(a) * 0.055);
        rib.rotation.y = a;
        sh.add(rib);
      }
      const pearlGlint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), cm.shellPearl);
      pearlGlint.position.set(0, 0.036, 0.02);
      sh.add(pearlGlint);
      setShadows(sh, true, true);
      return sh;
    };

    gardenDetails.add(
      buildScallopShell(12.16, 0.035, -2.26, 1.15, 0.6, cm.shellPearl),
      buildScallopShell(12.52, 0.035, -2.52, 0.92, -0.9, cm.shellBlush),
      buildScallopShell(15.92, 0.035, -2.28, 1.08, -2.1, cm.shellPearl),
      buildScallopShell(13.38, 0.035, -0.34, 0.96, 1.4, cm.shellBlush),
      buildScallopShell(15.46, 0.035, -0.52, 1.02, -0.4, cm.shellPearl)
    );

    // 3 liebevolle rosa Seesterne am Teichrand
    const starSpots = [
      [12.36, 0.048, -2.38, 0.17, 0.4],
      [15.72, 0.048, -2.44, 0.15, 1.8],
      [13.02, 0.048, -0.42, 0.145, -0.9]
    ];
    for (const [sx, sy, sz, rad, ry] of starSpots) {
      const star = buildStarfishMesh(rad, 0.042, cm.coralPink, cm.creamWood);
      star.position.set(sx, sy, sz);
      star.rotation.y = ry;
      setShadows(star, true, true);
      gardenDetails.add(star);
    }

    // c) Weiß-blaues Holz-Sonnendeck mit maritimer Hängematte & Sonnenschirm-Wimpeln
    //    hinten am Gartenrand (x = 10.65, y = 0, z = -3.68, außerhalb der Tier-Laufwege!)
    const deckGroup = new THREE.Group();
    deckGroup.name = 'CoastalSunDeckAndHammock';
    deckGroup.position.set(10.65, 0, -3.68);

    // Erhöhte weiß-blaue Holzterrasse (3.7m x 1.18m x 0.22m)
    const deckBase = new THREE.Mesh(new THREE.BoxGeometry(3.74, 0.18, 1.2), cm.navyBlue);
    deckBase.position.set(0, 0.09, 0);
    deckGroup.add(deckBase);

    // 14 helle Treibholz-/Weißholz-Planken oben auf dem Sonnendeck
    for (let i = 0; i < 14; i++) {
      const px = -1.7 + i * (3.4 / 13);
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(0.23, 0.045, 1.16),
        i % 2 === 0 ? cm.whiteWood : cm.driftwoodLight
      );
      plank.position.set(px, 0.205, 0);
      deckGroup.add(plank);
    }

    // Hinteres weißes Küsten-Geländer mit marineblauen Zierkugeln
    for (const px of [-1.72, -0.58, 0.58, 1.72]) {
      const rPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.11), cm.whiteWood);
      rPost.position.set(px, 0.56, -0.5);
      const rBall = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), cm.navyBlue);
      rBall.position.set(px, 0.99, -0.5);
      deckGroup.add(rPost, rBall);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(3.58, 0.075, 0.09), cm.whiteWood);
    topRail.position.set(0, 0.86, -0.5);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.055, 0.06), cm.skyBlue);
    midRail.position.set(0, 0.52, -0.5);
    deckGroup.add(topRail, midRail);

    // 2 leicht nach außen geneigte weiße Hängematten-Pfosten links & rechts
    for (const side of [-1, 1]) {
      const hPost = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.078, 1.48, 10), cm.whiteWood);
      hPost.position.set(side * 1.48, 0.92, 0.08);
      hPost.rotation.z = side * -0.16;
      const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 8), cm.brass);
      hCap.position.set(side * 1.59, 1.65, 0.08);
      const hHook = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.01, 6, 12), cm.brass);
      hHook.position.set(side * 1.45, 1.42, 0.08);
      deckGroup.add(hPost, hCap, hHook);
    }

    // Maritime Hängematte am sanft schwingenden Pivot (this._coastalHammockPivot!)
    const hammockPivot = new THREE.Group();
    hammockPivot.position.set(0, 1.42, 0.08);

    const stripeTex = createCoastalStripeClothTexture('#345e8a', '#faf5ea', '#dc5b50');
    const hammockMat = new THREE.MeshStandardMaterial({
      map: stripeTex,
      color: stripeTex ? '#ffffff' : '#8cbcd9',
      bumpMap: this.feltBump,
      bumpScale: 0.032,
      roughness: 0.92,
      side: THREE.DoubleSide
    });

    // Geschwungenes Hängematten-Tuch aus 9 sanft durchhängenden Segmenten + Holz-Spreizstäben
    const segN = 9;
    for (let i = 0; i < segN; i++) {
      const u = i / (segN - 1);
      const hx = -0.92 + u * 1.84;
      const sag = Math.sin(u * Math.PI) * 0.42;
      const sl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.68), hammockMat);
      sl.position.set(hx, -0.22 - sag, 0);
      sl.rotation.z = Math.cos(u * Math.PI) * -0.42;
      hammockPivot.add(sl);
    }

    // Holz-Spreizstäbe & Seile zu beiden Pfosten-Haken
    for (const side of [-1, 1]) {
      const spreader = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 8), cm.driftwood);
      spreader.rotation.x = Math.PI / 2;
      spreader.position.set(side * 1.0, -0.22, 0);
      hammockPivot.add(spreader);

      for (const rz of [-0.28, 0, 0.28]) {
        const ropeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 1.44, 0.0, 0),
          new THREE.Vector3(side * 1.22, -0.12, rz * 0.55),
          new THREE.Vector3(side * 1.0, -0.22, rz)
        ]);
        const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 8, 0.011, 5, false), cm.rope);
        hammockPivot.add(rope);
      }
    }

    // Flauschiges korallenrotes Kuschelkissen in der Hängematte
    const hamPillow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), cm.coralPink);
    hamPillow.scale.set(1.15, 0.52, 0.95);
    hamPillow.position.set(-0.46, -0.51, 0);
    hamPillow.rotation.z = -0.26;
    hammockPivot.add(hamPillow);

    this._coastalHammockPivot = hammockPivot;
    deckGroup.add(hammockPivot);

    // d) Strand-Sonnenschirm rechts neben dem Deck + bunte Wimpelkette oben zwischen den Pfosten!
    const parasol = new THREE.Group();
    parasol.position.set(2.05, 0.0, -0.22);
    parasol.rotation.z = -0.12;
    const pStand = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 12), cm.whiteWood);
    pStand.position.y = 0.04;
    const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.98, 8), cm.driftwoodLight);
    pPole.position.y = 1.02;
    const pCap = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 6), cm.brass);
    pCap.position.y = 2.04;

    // 8 abwechselnd himmelblaue & weiße Sonnenschirm-Segmente
    const segWedgeGeo = new THREE.ConeGeometry(0.84, 0.36, 8, 1, false, 0, Math.PI / 4);
    for (let s = 0; s < 8; s++) {
      const wedge = new THREE.Mesh(segWedgeGeo, s % 2 === 0 ? cm.skyBlue : cm.whiteWood);
      wedge.position.y = 1.88;
      wedge.rotation.y = (s / 8) * Math.PI * 2;
      parasol.add(wedge);
    }
    parasol.add(pStand, pPole, pCap);
    deckGroup.add(parasol);

    // Bunte maritime Wimpel-Girlande zwischen den beiden Hängematten-Pfosten & zum Sonnenschirm
    const pennantCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.56, 1.62, 0.08),
      new THREE.Vector3(-0.35, 1.44, -0.14),
      new THREE.Vector3(0.85, 1.46, -0.12),
      new THREE.Vector3(1.58, 1.62, 0.08)
    ]);
    const pennantLine = new THREE.Mesh(new THREE.TubeGeometry(pennantCurve, 22, 0.009, 5, false), cm.rope);
    deckGroup.add(pennantLine);

    const pennantMats = [cm.navyBlue, cm.whiteWood, cm.coralRed, cm.skyBlue];
    const pennantGeo = new THREE.ConeGeometry(0.075, 0.165, 3);
    const pennantCount = 10;
    for (let i = 0; i < pennantCount; i++) {
      const u = (i + 0.5) / pennantCount;
      const pt = pennantCurve.getPoint(u);
      const pPivot = new THREE.Group();
      pPivot.position.copy(pt);
      const flag = new THREE.Mesh(pennantGeo, pennantMats[i % pennantMats.length]);
      flag.scale.set(1.0, 1.0, 0.22);
      flag.rotation.z = Math.PI;
      flag.position.y = -0.085;
      pPivot.add(flag);
      deckGroup.add(pPivot);
      this._coastalPennants.push({ pivot: pPivot, phase: i * 0.65 });
    }

    setShadows(deckGroup, true, true);
    this._registerHoverTarget(deckGroup, {
      id: 'coastalHammockDeck',
      icon: '🏖️',
      title: 'Küsten-Sonnendeck',
      category: 'Küsten-Villa',
      desc: 'Weiß-blaues Holzdeck mit gemütlicher maritimer Hängematte & Strand-Wimpeln!'
    });
    gardenDetails.add(deckGroup);

    // e) 2 weiße Holz-Poller mit warmen Hafen-Laternen (rein emissiv + Halo-Sprite, 0 PointLights!)
    const harborHaloTex = createSkyGlowTexture(
      'rgba(255, 232, 158, 0.88)',
      'rgba(255, 166, 62, 0.28)'
    );
    const bollardSpots = [
      { x: 7.55, z: 1.95, phase: 0.0 },
      { x: 16.45, z: 2.15, phase: 2.1 }
    ];

    for (const bs of bollardSpots) {
      const bollard = new THREE.Group();
      bollard.position.set(bs.x, 0, bs.z);

      // Weißer Hafen-Poller mit blauem Zierband & aufgewickeltem Hanfseil
      const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.1, 12), cm.driftwood);
      basePlinth.position.y = 0.05;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.94, 12), cm.whiteWood);
      post.position.y = 0.56;
      const navyBand = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.14, 12), cm.navyBlue);
      navyBand.position.y = 0.84;
      const ropeCoilA = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.028, 7, 16), cm.rope);
      ropeCoilA.rotation.x = Math.PI / 2;
      ropeCoilA.position.y = 0.26;
      const ropeCoilB = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.026, 7, 16), cm.rope);
      ropeCoilB.rotation.x = Math.PI / 2;
      ropeCoilB.position.y = 0.31;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.135, 0.06, 12), cm.whiteWood);
      collar.position.y = 1.04;
      bollard.add(basePlinth, post, navyBand, ropeCoilA, ropeCoilB, collar);

      // Messing-Hafen-Laterne oben auf dem Poller (emissiv, 0 PointLights!)
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#ffe198',
        emissive: new THREE.Color('#ff9f2e'),
        emissiveIntensity: 1.1,
        roughness: 0.2,
        transparent: true,
        opacity: 0.92
      });
      const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.24, 8), glassMat);
      lanternGlass.position.y = 1.19;
      const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.12, 8), cm.navyBlue);
      lanternCap.position.y = 1.37;
      const lanternFinial = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), cm.brass);
      lanternFinial.position.y = 1.44;

      const strutGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.24, 5);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const strut = new THREE.Mesh(strutGeo, cm.brass);
        strut.position.set(Math.cos(a) * 0.105, 1.19, Math.sin(a) * 0.105);
        bollard.add(strut);
      }

      const haloMat = new THREE.SpriteMaterial({
        map: harborHaloTex,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.y = 1.19;
      halo.scale.set(1.05, 1.05, 1);

      bollard.add(lanternGlass, lanternCap, lanternFinial, halo);
      setShadows(bollard, true, true);
      lanternGlass.castShadow = false;
      gardenDetails.add(bollard);

      this._coastalLanterns.push({
        glassMat,
        haloMat,
        phase: bs.phase
      });
    }

    parent.add(gardenDetails);
  },

  /**
   * Schaltet das Haus-Thema live zwischen allen 3 Häusern um:
   * 'home' (Stadthaus), 'forestCabin' (Wald-Blockhaus) und 'coastalVilla' (Küsten-Villa „Leuchtturm-Blick“).
   * Lässt spielergewählte roomStyles 100 % unangetastet und stellt bei 'home' exakt die Originalfarben wieder her!
   */
  setHouseTheme(houseId = 'home') {
    const valid =
      houseId === 'forestCabin' || houseId === 'coastalVilla' ? houseId : 'home';
    this.activeHouseId = valid;
    const isCabin = valid === 'forestCabin';
    const isCoastal = valid === 'coastalVilla';

    if (this.cabinOverlayGroup) {
      this.cabinOverlayGroup.visible = isCabin;
    }
    if (this.coastalOverlayGroup) {
      this.coastalOverlayGroup.visible = isCoastal;
    }

    const classicRoofVisible = this.classicLoftRoofGroup
      ? Boolean(this.classicLoftRoofGroup.visible)
      : true;
    if (this._cabinLoftRaftersGroup) {
      this._cabinLoftRaftersGroup.visible = classicRoofVisible;
    }
    if (this._coastalLoftRaftersGroup) {
      this._coastalLoftRaftersGroup.visible = classicRoofVisible;
    }

    // Dachziegel & Holzrahmen harmonisch an das aktive Haus-Thema anpassen (ohne roomStyles anzufassen!)
    const orig = this._cabinOrigColors;
    if (orig) {
      if (this.sharedMaterials.roofTile && orig.roofTile) {
        if (isCabin) {
          this.sharedMaterials.roofTile.color.set('#7d4d32'); // Warme Wald-Holzschindeln
        } else if (isCoastal) {
          this.sharedMaterials.roofTile.color.set('#6e94b5'); // Helles Küsten-Schieferblau
        } else {
          this.sharedMaterials.roofTile.color.copy(orig.roofTile);
        }
        this.sharedMaterials.roofTile.needsUpdate = true;
      }
      if (this.sharedMaterials.woodWarm && orig.woodWarm) {
        if (isCabin) {
          this.sharedMaterials.woodWarm.color.set('#a86b36'); // Satter Honigkiefer-Ton
        } else if (isCoastal) {
          this.sharedMaterials.woodWarm.color.set('#c4ab8e'); // Helles Treibholz
        } else {
          this.sharedMaterials.woodWarm.color.copy(orig.woodWarm);
        }
        this.sharedMaterials.woodWarm.needsUpdate = true;
      }
      if (this.sharedMaterials.woodLight && orig.woodLight) {
        if (isCabin) {
          this.sharedMaterials.woodLight.color.set('#ce9d66'); // Warmes Kiefernholz
        } else if (isCoastal) {
          this.sharedMaterials.woodLight.color.set('#ebe2d3'); // Sonnengebleichtes Küstenholz
        } else {
          this.sharedMaterials.woodLight.color.copy(orig.woodLight);
        }
        this.sharedMaterials.woodLight.needsUpdate = true;
      }
    }

    return this.activeHouseId;
  },

  /**
   * Animiert Fenster-Möwe, Sturm-Laternen-Schimmer, Hafen-Laternen, Wimpel, Hängematte & Dünengras.
   * Läuft NUR, wenn die Küsten-Villa aktiv ist (0 CPU-Kosten im Stadthaus oder Blockhaus!).
   */
  _updateCoastalTheme(dt, time) {
    if (
      this.activeHouseId !== 'coastalVilla' ||
      !this.coastalOverlayGroup ||
      !this.coastalOverlayGroup.visible
    ) {
      return;
    }

    if (this._coastalLoftRaftersGroup && this.classicLoftRoofGroup) {
      this._coastalLoftRaftersGroup.visible = Boolean(this.classicLoftRoofGroup.visible);
    }

    const t = Number.isFinite(time) ? time : 0;

    // 1. Gemütliches Wippen & neugieriges Köpfchen-Drehen der Fenster-Möwe
    if (this._coastalGullBody) {
      this._coastalGullBody.position.y = Math.abs(Math.sin(t * 1.65)) * 0.015;
      this._coastalGullBody.rotation.z = Math.sin(t * 1.1) * 0.045;
    }
    if (this._coastalGullHead) {
      this._coastalGullHead.rotation.x = Math.sin(t * 2.05) * 0.09 + Math.sin(t * 4.2) * 0.025;
      this._coastalGullHead.rotation.y = Math.sin(t * 0.92) * 0.22;
      this._coastalGullHead.rotation.z = Math.sin(t * 1.35) * 0.09;
    }
    if (this._coastalGullWingL && this._coastalGullWingR) {
      const ruffle = Math.max(0, Math.sin(t * 1.45 - 0.6)) * 0.08;
      this._coastalGullWingL.rotation.z = -ruffle;
      this._coastalGullWingR.rotation.z = ruffle;
    }

    // 2. Sanftes Flackern der Sturm-Laterne im Kapitäns-Regal
    if (this._coastalLanternGlassMat) {
      this._coastalLanternGlassMat.emissiveIntensity =
        1.28 + Math.sin(t * 4.4) * 0.18 + Math.cos(t * 7.6) * 0.08;
    }
    if (this._coastalLanternHaloMat) {
      this._coastalLanternHaloMat.opacity =
        0.5 + Math.sin(t * 4.4) * 0.08 + Math.cos(t * 7.1) * 0.04;
    }

    // 3. Warme Hafen-Poller-Laternen im Garten
    if (Array.isArray(this._coastalLanterns)) {
      for (const lan of this._coastalLanterns) {
        const pulse = 0.94 + Math.sin(t * 3.4 + lan.phase) * 0.09;
        lan.glassMat.emissiveIntensity = 1.1 * pulse;
        lan.haloMat.opacity = 0.42 * pulse;
      }
    }

    // 4. Maritime Wimpel-Girlande flattert sanft in der Meeresbrise
    if (Array.isArray(this._coastalPennants)) {
      for (const pen of this._coastalPennants) {
        pen.pivot.rotation.x = Math.sin(t * 2.9 + pen.phase) * 0.18;
        pen.pivot.rotation.z = Math.cos(t * 2.2 + pen.phase) * 0.09;
      }
    }

    // 5. Hängematte & Dünengräser wiegen sanft im Küstenwind
    if (this._coastalHammockPivot) {
      this._coastalHammockPivot.rotation.x = Math.sin(t * 1.15) * 0.055;
    }
    if (Array.isArray(this._coastalDuneGrasses)) {
      for (const dg of this._coastalDuneGrasses) {
        dg.group.rotation.z = Math.sin(t * 1.65 + dg.phase) * 0.065;
        dg.group.rotation.x = Math.cos(t * 1.25 + dg.phase) * 0.035;
      }
    }
  }
};
