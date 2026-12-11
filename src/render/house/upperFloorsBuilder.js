import * as THREE from '../../../vendor/three.module.min.js';
import {
  createFeltTexture,
  createKitchenTileTexture,
  createWallpaperTexture
} from '../textures.js';
import {
  tagTree,
  setShadows,
  createCanvasSignTexture,
  createSkyGlowTexture,
  createStarryWallpaperTexture,
  createRoundedRectShape
} from './houseHelpers.js?v=37';

export const upperFloorsMethods = {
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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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

    // 7b. Üppige Wintergarten-Zauberpflanze im großen Terrakotta-Kübel am Boden (x = 3.45, z = 0.35) – echtes Versteck!
    const atelierPlanter = new THREE.Group();
    atelierPlanter.name = 'AtelierFloorPlanter';
    atelierPlanter.position.set(3.45, floorY, 0.35);
    const planterPot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.44, 16), this.sharedMaterials.terracotta);
    planterPot.position.y = 0.22;
    const planterRim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.43, 0.07, 16), this.sharedMaterials.terracotta);
    planterRim.position.y = 0.44;
    const planterSoil = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.04, 14), this.sharedMaterials.soil);
    planterSoil.position.y = 0.43;
    atelierPlanter.add(planterPot, planterRim, planterSoil);
    const fernGeo = new THREE.SphereGeometry(0.26, 10, 8);
    const leafPositions = [
      [0, 0.66, 0, 1.35, 0.95, 1.15],
      [-0.28, 0.58, 0.10, 1.05, 0.72, 0.92],
      [0.28, 0.60, 0.08, 1.08, 0.75, 0.92],
      [0.02, 0.84, -0.04, 0.95, 0.85, 0.90]
    ];
    for (let li = 0; li < leafPositions.length; li++) {
      const [lx, ly, lz, sx, sy, sz] = leafPositions[li];
      const tuft = new THREE.Mesh(fernGeo, li % 2 === 0 ? this.sharedMaterials.leafGreen : this.sharedMaterials.leafLight);
      tuft.position.set(lx, ly, lz);
      tuft.scale.set(sx, sy, sz);
      atelierPlanter.add(tuft);
    }
    setShadows(atelierPlanter, true, true);
    group.add(atelierPlanter);

    // 8. Hübsche Wintergarten-Hängelaterne (interact: 'roomLight', lightRoom: 'atelier')
    this.atelierLightSwitchGroup = this._buildAtelierLantern(2.45, floorY + 3.35, -0.15);
    group.add(this.atelierLightSwitchGroup);

    return group;
  },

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
  },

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
  },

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
  },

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
  },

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
};
