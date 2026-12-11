import * as THREE from '../../../vendor/three.module.min.js';
import { createFeltTexture } from '../textures.js';
import {
  tagTree,
  setShadows,
  createCanvasSignTexture,
  createBotanicalPaintingTexture,
  createLitterTexture,
  createSkyGlowTexture,
  createStarSpriteTexture,
  createMysteryVeilTexture,
  createRoundedRectShape
} from './houseHelpers.js?v=40';

export const groundFloorMethods = {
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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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

    // Gemütliche Küchen-Vorratstruhe mit Brotkorb in der vorderen linken Ecke (x = -0.15, z = 2.45) – ideales Versteck!
    const pantryChest = new THREE.Group();
    pantryChest.name = 'KitchenPantryChest';
    pantryChest.position.set(-0.15, 0, 2.45);
    const chestBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 0.64), this.sharedMaterials.woodWarm);
    chestBody.position.y = 0.31;
    const chestLid = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.09, 0.70), this.sharedMaterials.woodLight);
    chestLid.position.y = 0.655;
    const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.04), this.sharedMaterials.sageCabinet);
    chestStripe.position.set(0, 0.33, 0.315);
    const chestHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.20, 8), this.sharedMaterials.brass);
    chestHandle.rotation.z = Math.PI / 2;
    chestHandle.position.set(0, 0.44, 0.35);
    const breadBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.14, 14), this.sharedMaterials.cardboardPlain);
    breadBasket.position.set(-0.22, 0.77, 0.0);
    const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), this.sharedMaterials.woodWarm);
    loaf.scale.set(1.25, 0.72, 0.88);
    loaf.position.set(-0.22, 0.85, 0.0);
    const herbJar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.22, 12), this.sharedMaterials.ceramicCream);
    herbJar.position.set(0.22, 0.81, -0.04);
    pantryChest.add(chestBody, chestLid, chestStripe, chestHandle, breadBasket, loaf, herbJar);
    setShadows(pantryChest, true, true);
    group.add(pantryChest);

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
};
