import * as THREE from '../../../vendor/three.module.min.js';
import { createFeltTexture } from '../textures.js';
import {
  tagTree,
  setShadows,
  createCanvasSignTexture,
  createDigSignTexture,
  createSkyGlowTexture,
  createStarSpriteTexture
} from './houseHelpers.js?v=41';

export const gardenMethods = {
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

    // Üppiger Hortensien-Gartenbusch auf trockenem Rasen direkt neben dem Teich (15.65, 0, 0.95) – echtes Versteckspiel-Gebüsch!
    const hideBush = new THREE.Group();
    hideBush.name = 'GardenHydrangeaBush';
    hideBush.position.set(15.65, 0, 0.95);
    const bushLobes = [
      [0, 0.42, 0, 0.56, 0.44, 0.48, 0],
      [-0.36, 0.34, 0.08, 0.38, 0.34, 0.36, 1],
      [0.35, 0.36, 0.04, 0.40, 0.35, 0.36, 1],
      [-0.14, 0.58, -0.04, 0.34, 0.28, 0.32, 0],
      [0.18, 0.56, 0.06, 0.32, 0.28, 0.30, 1]
    ];
    for (const [bx, by, bz, sx, sy, sz, mIdx] of bushLobes) {
      const lobe = new THREE.Mesh(
        foliageGeo,
        mIdx === 0
          ? (this.outdoorFoliageMats.bushA || this.sharedMaterials.leafGreen)
          : (this.outdoorFoliageMats.bushB || this.sharedMaterials.leafLight)
      );
      lobe.position.set(bx, by, bz);
      lobe.scale.set(sx, sy, sz);
      hideBush.add(lobe);
    }
    const hydrangeaBloomGeo = new THREE.SphereGeometry(0.11, 10, 8);
    const hydrangeaPositions = [
      [-0.24, 0.64, 0.26, 2],
      [0.06, 0.76, 0.18, 3],
      [0.32, 0.54, 0.24, 2],
      [-0.42, 0.42, 0.22, 0]
    ];
    for (const [hx, hy, hz, pIdx] of hydrangeaPositions) {
      const bloom = new THREE.Mesh(hydrangeaBloomGeo, petalMats[pIdx % petalMats.length]);
      bloom.position.set(hx, hy, hz);
      hideBush.add(bloom);
    }
    setShadows(hideBush, true, true);
    group.add(hideBush);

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
};
