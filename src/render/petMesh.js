import * as THREE from '../../vendor/three.module.min.js';
import { SPECIES } from '../data/catalog.js';
import {
  createFeltTexture,
  createFeltBumpMap,
  createSoftShadowTexture
} from './textures.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function finiteOr(v, fallback = 0) {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function disposeGroup(group) {
  const geometries = new Set();
  const materials = new Set();
  group.traverse((child) => {
    if (child.isMesh) {
      if (child.geometry) geometries.add(child.geometry);
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (mat) materials.add(mat);
      }
    }
  });
  for (const geo of geometries) geo.dispose();
  for (const mat of materials) mat.dispose();
}

// --- 8 liebevolle 3D-Tier-Accessoires (+ Legacy-Halstücher) ---

const SPECIES_ACCESSORY_FIT = {
  cat: {
    scale: 1.0,
    bow: { pos: [-0.105, 0.172, 0.088], rot: [0.16, -0.32, 0.36], scale: 1.0 },
    scarf: { radius: 0.146, tube: 0.036, y: 0.018, z: -0.056, endY: -0.068, endZ: 0.085, scale: 1.0 },
    flowerCrown: { y: 0.0, z: 0.008, rotX: 0.08, radius: 0.112, scale: 1.0 },
    sunglasses: { eyeX: 0.086, y: 0.022, z: 0.214, lensR: 0.052, templeLen: 0.125, earSpread: 0.162, scale: 1.0 },
    partyHat: { x: 0.014, y: -0.006, z: 0.008, rotX: 0.08, rotZ: -0.18, scale: 1.0 },
    crown: { y: -0.004, z: 0.008, rotX: 0.06, scale: 1.0 },
    wizardHat: { y: -0.012, z: 0.005, rotX: 0.06, rotZ: -0.06, scale: 1.0 },
    wings: { y: 0.012, z: -0.01, spreadX: 0.042, scale: 1.0 }
  },
  dog: {
    scale: 1.14,
    bow: { pos: [-0.132, 0.202, 0.095], rot: [0.14, -0.30, 0.32], scale: 1.12 },
    scarf: { radius: 0.168, tube: 0.042, y: 0.02, z: -0.068, endY: -0.08, endZ: 0.102, scale: 1.14 },
    flowerCrown: { y: 0.002, z: 0.01, rotX: 0.08, radius: 0.128, scale: 1.12 },
    sunglasses: { eyeX: 0.092, y: 0.042, z: 0.228, lensR: 0.053, templeLen: 0.142, earSpread: 0.182, scale: 1.06 },
    partyHat: { x: 0.016, y: -0.006, z: 0.01, rotX: 0.08, rotZ: -0.17, scale: 1.12 },
    crown: { y: -0.004, z: 0.01, rotX: 0.06, scale: 1.12 },
    wizardHat: { y: -0.014, z: 0.008, rotX: 0.05, rotZ: -0.05, scale: 1.12 },
    wings: { y: 0.016, z: -0.012, spreadX: 0.048, scale: 1.15 }
  },
  rabbit: {
    scale: 0.84,
    // Bei Stehohren sitzen Kopf-Accessoires charmant leicht weiter vorn, sodass lange Ohren frei dahinter hochstehen!
    bow: { pos: [-0.088, 0.146, 0.096], rot: [0.22, -0.38, 0.34], scale: 0.88 },
    scarf: { radius: 0.124, tube: 0.031, y: 0.014, z: -0.044, endY: -0.056, endZ: 0.072, scale: 0.85 },
    flowerCrown: { y: -0.012, z: 0.044, rotX: 0.24, radius: 0.092, scale: 0.86 },
    sunglasses: { eyeX: 0.074, y: 0.024, z: 0.176, lensR: 0.043, templeLen: 0.105, earSpread: 0.138, scale: 0.86 },
    partyHat: { x: 0.01, y: -0.012, z: 0.048, rotX: 0.22, rotZ: -0.16, scale: 0.84 },
    crown: { y: -0.012, z: 0.044, rotX: 0.20, scale: 0.84 },
    wizardHat: { y: -0.016, z: 0.046, rotX: 0.20, rotZ: -0.06, scale: 0.82 },
    wings: { y: 0.01, z: -0.01, spreadX: 0.036, scale: 0.88 }
  },
  hamster: {
    scale: 0.66,
    bow: { pos: [-0.068, 0.118, 0.056], rot: [0.18, -0.3, 0.34], scale: 0.68 },
    scarf: { radius: 0.102, tube: 0.025, y: 0.01, z: -0.038, endY: -0.042, endZ: 0.058, scale: 0.68 },
    flowerCrown: { y: -0.004, z: 0.008, rotX: 0.10, radius: 0.074, scale: 0.68 },
    sunglasses: { eyeX: 0.058, y: 0.025, z: 0.140, lensR: 0.035, templeLen: 0.082, earSpread: 0.108, scale: 0.68 },
    partyHat: { x: 0.008, y: -0.005, z: 0.006, rotX: 0.08, rotZ: -0.18, scale: 0.68 },
    crown: { y: -0.004, z: 0.006, rotX: 0.06, scale: 0.68 },
    wizardHat: { y: -0.008, z: 0.004, rotX: 0.06, rotZ: -0.05, scale: 0.68 },
    wings: { y: 0.008, z: -0.008, spreadX: 0.03, scale: 0.72 }
  },
  bird: {
    scale: 0.62,
    bow: { pos: [-0.056, 0.106, 0.048], rot: [0.16, -0.28, 0.32], scale: 0.62 },
    scarf: { radius: 0.092, tube: 0.023, y: 0.008, z: -0.034, endY: -0.04, endZ: 0.052, scale: 0.62 },
    flowerCrown: { y: -0.004, z: 0.006, rotX: 0.10, radius: 0.068, scale: 0.62 },
    sunglasses: { eyeX: 0.064, y: 0.021, z: 0.118, lensR: 0.032, templeLen: 0.072, earSpread: 0.102, scale: 0.64 },
    partyHat: { x: 0.008, y: -0.004, z: 0.006, rotX: 0.08, rotZ: -0.18, scale: 0.62 },
    crown: { y: -0.004, z: 0.006, rotX: 0.06, scale: 0.62 },
    wizardHat: { y: -0.008, z: 0.005, rotX: 0.06, rotZ: -0.05, scale: 0.62 },
    wings: { y: 0.01, z: -0.012, spreadX: 0.032, scale: 0.68 }
  }
};

function createStarShape(outerR, innerR, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createFairyWingShape(upper = true) {
  const shape = new THREE.Shape();
  if (upper) {
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.055, 0.055, 0.165, 0.155, 0.235, 0.135);
    shape.bezierCurveTo(0.285, 0.12, 0.285, 0.04, 0.235, -0.005);
    shape.bezierCurveTo(0.185, -0.045, 0.085, -0.048, 0, -0.015);
    shape.closePath();
  } else {
    shape.moveTo(0, -0.012);
    shape.bezierCurveTo(0.065, -0.018, 0.165, -0.042, 0.182, -0.102);
    shape.bezierCurveTo(0.194, -0.145, 0.135, -0.172, 0.082, -0.142);
    shape.bezierCurveTo(0.038, -0.118, 0.012, -0.062, 0, -0.012);
    shape.closePath();
  }
  return shape;
}

/**
 * Erstellt alle 8 liebevollen 3D-Tier-Accessoires (+ Legacy-Halstücher) im Stop-Motion-Filz-Stil,
 * perfekt abgestimmt auf die jeweilige Tierart (Katze, Hund, Kaninchen, Hamster, Vogel).
 */
export function createAccessoryMeshes(species = 'cat', options = {}) {
  const sp = SPECIES_ACCESSORY_FIT[species] ? species : 'cat';
  const fit = SPECIES_ACCESSORY_FIT[sp];
  const isLop = Boolean(options?.isLop);
  const bump = createFeltBumpMap();
  const accessories = {};

  // 1. 🎀 'bow' — Rosa Schleife (Doppelschleife + Knoten + weiche Bändchen seitlich am Ohr/Kopf)
  {
    const group = new THREE.Group();
    group.name = 'Accessory_bow';
    const s = fit.bow.scale;

    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: '#f58db2',
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.72,
      metalness: 0.02,
      sheen: 0.75,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color('#ffd6e6')
    });
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: '#e0628f',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.68,
      sheen: 0.65,
      sheenColor: new THREE.Color('#ffc4da')
    });

    // Zwei flauschige Schleifen-Schlaufen (links & rechts leicht gekniffen)
    const loopGeo = new THREE.SphereGeometry(0.046 * s, 14, 10);
    for (const side of [-1, 1]) {
      const loop = new THREE.Mesh(loopGeo, ribbonMat);
      loop.scale.set(1.22, 0.86, 0.52);
      loop.position.set(side * 0.048 * s, 0.008 * s, 0);
      loop.rotation.z = side * -0.22;
      loop.rotation.y = side * -0.18;
      group.add(loop);

      // Kleiner Innen-Falten-Akzent
      const crease = new THREE.Mesh(new THREE.SphereGeometry(0.022 * s, 8, 8), knotMat);
      crease.scale.set(1.2, 0.42, 0.58);
      crease.position.set(side * 0.036 * s, 0.006 * s, 0.012 * s);
      crease.rotation.z = side * -0.22;
      group.add(crease);

      // Zwei süße herabhängende Schleifen-Enden
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.013 * s, 0.048 * s, 5, 8), ribbonMat);
      tail.scale.set(1.15, 1.0, 0.42);
      tail.position.set(side * 0.024 * s, -0.042 * s, 0.004 * s);
      tail.rotation.z = side * 0.34;
      group.add(tail);
    }

    // Plumper Mittelknoten
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.026 * s, 12, 10), knotMat);
    knot.scale.set(0.95, 1.08, 0.82);
    knot.position.set(0, 0.002 * s, 0.006 * s);
    group.add(knot);

    const [bx, by, bz] = fit.bow.pos;
    const [rx, ry, rz] = fit.bow.rot;
    group.position.set(bx, by, isLop && sp === 'rabbit' ? bz - 0.024 : bz);
    group.rotation.set(rx, ry, rz);
    group.visible = false;
    group.userData.mount = 'headPivot';
    accessories.bow = group;
  }

  // 2. 🧣 'scarf' — Kuschel-Schal (warmer roter Strick-Ring um den Hals + hängendes Ende mit Creme-Streifen & Fransen)
  {
    const group = new THREE.Group();
    group.name = 'Accessory_scarf';
    const sc = fit.scarf;
    const s = sc.scale;

    const scarfMat = new THREE.MeshPhysicalMaterial({
      map: createFeltTexture('#d9464f', '#b5313b', false),
      bumpMap: bump,
      bumpScale: 0.034,
      roughness: 0.92,
      sheen: 0.65,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color('#ffd9d0')
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: '#fff2d8',
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.9
    });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(sc.radius, sc.tube, 12, 24), scarfMat);
    ring.rotation.x = Math.PI / 2 + 0.28;
    ring.position.set(0, sc.y, sc.z);
    group.add(ring);

    // Kleiner kuscheliger Wickel-Knoten vorn seitlich
    const wrapKnot = new THREE.Mesh(new THREE.SphereGeometry(0.036 * s, 10, 8), scarfMat);
    wrapKnot.scale.set(1.22, 0.92, 0.88);
    wrapKnot.position.set(0.038 * s, sc.y - 0.015 * s, sc.endZ - 0.006 * s);
    group.add(wrapKnot);

    // Herunterhängendes Schal-Ende vorn
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0.044 * s, sc.endY, sc.endZ);
    tailGroup.rotation.set(-0.24, 0.16, 0.16);

    const endBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.034 * s, 0.115 * s, 6, 10), scarfMat);
    endBody.scale.set(1.28, 1.0, 0.44);
    tailGroup.add(endBody);

    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.088 * s, 0.016 * s, 0.033 * s), stripeMat);
    stripe1.position.set(0, -0.028 * s, 0);
    const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.086 * s, 0.012 * s, 0.032 * s), stripeMat);
    stripe2.position.set(0, -0.056 * s, 0);
    tailGroup.add(stripe1, stripe2);

    // 3 kleine Creme-Fransen am Schal-Ende
    const tasselGeo = new THREE.CapsuleGeometry(0.006 * s, 0.026 * s, 4, 6);
    for (const tx of [-0.024, 0, 0.024]) {
      const tassel = new THREE.Mesh(tasselGeo, stripeMat);
      tassel.position.set(tx * s, -0.088 * s, 0);
      tailGroup.add(tassel);
    }

    group.add(tailGroup);
    group.visible = false;
    group.userData.mount = 'neckMount';
    accessories.scarf = group;
  }

  // 3. 🌸 'flowerCrown' — Blütenkranz (grüner Kranz-Torus + Blättchen + 5 pastellfarbene Blüten!)
  {
    const group = new THREE.Group();
    group.name = 'Accessory_flowerCrown';
    const fc = fit.flowerCrown;
    const s = fc.scale;
    const r = fc.radius;

    const vineMat = new THREE.MeshStandardMaterial({
      color: '#5fa354',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.84
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#74b862',
      roughness: 0.78
    });
    const centerMat = new THREE.MeshStandardMaterial({
      color: '#f7c844',
      emissive: '#805c0a',
      emissiveIntensity: 0.14,
      roughness: 0.5
    });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0145 * s, 10, 24), vineMat);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    // 5 pastellfarbene Blüten (Sakura-Rosa, Butterblume, Lavendel, Mint, Pfirsich)
    const pastelHexes = ['#ffb3c9', '#ffe285', '#cbb7f7', '#a6e5d2', '#ffbfa0'];
    const petalGeo = new THREE.SphereGeometry(0.0165 * s, 8, 6);
    const coreGeo = new THREE.SphereGeometry(0.013 * s, 8, 6);
    const leafGeo = new THREE.SphereGeometry(0.02 * s, 8, 6);

    for (let i = 0; i < 5; i++) {
      // Blüten schön vorn-rundherum verteilen (vordere Blüte zentriert auf der Stirn!)
      const angle = (i / 5) * Math.PI * 2 + Math.PI * 0.5;
      const fx = Math.cos(angle) * r;
      const fz = Math.sin(angle) * r;

      const bloomGroup = new THREE.Group();
      bloomGroup.position.set(fx, 0.016 * s, fz);
      bloomGroup.rotation.y = -angle;
      bloomGroup.rotation.z = -0.22;

      const petalMat = new THREE.MeshStandardMaterial({
        color: pastelHexes[i],
        bumpMap: bump,
        bumpScale: 0.015,
        roughness: 0.62
      });
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.scale.set(1.05, 0.48, 1.05);
        petal.position.set(Math.cos(pa) * 0.017 * s, 0.002 * s, Math.sin(pa) * 0.017 * s);
        bloomGroup.add(petal);
      }
      const core = new THREE.Mesh(coreGeo, centerMat);
      core.scale.set(1.0, 0.65, 1.0);
      core.position.y = 0.008 * s;
      bloomGroup.add(core);
      group.add(bloomGroup);

      // Kleines Blättchen zwischen den Blüten
      const leafAngle = angle + Math.PI / 5;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.set(1.25, 0.35, 0.65);
      leaf.position.set(Math.cos(leafAngle) * (r + 0.01 * s), 0.006 * s, Math.sin(leafAngle) * (r + 0.01 * s));
      leaf.rotation.y = -leafAngle;
      leaf.rotation.z = 0.32;
      group.add(leaf);
    }

    const useLopAdjust = isLop && sp === 'rabbit';
    group.position.set(0, useLopAdjust ? 0.002 : fc.y, useLopAdjust ? 0.012 : fc.z);
    group.rotation.x = useLopAdjust ? 0.08 : fc.rotX;
    group.visible = false;
    group.userData.mount = 'headMount';
    accessories.flowerCrown = group;
  }

  // 4. 🕶️ 'sunglasses' — Coole Sonnenbrille (dunkle abgerundete Gläser + goldener Steg & Bügel, spezies-spezifisch!)
  {
    const group = new THREE.Group();
    group.name = 'Accessory_sunglasses';
    const sg = fit.sunglasses;
    const s = sg.scale;

    const lensMat = new THREE.MeshPhysicalMaterial({
      color: '#181c28',
      emissive: '#0c1020',
      emissiveIntensity: 0.12,
      roughness: 0.06,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#e8bc54',
      roughness: 0.26,
      metalness: 0.82
    });
    const glintMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.45
    });

    const lensGeo = new THREE.CylinderGeometry(sg.lensR, sg.lensR, 0.012 * s, 20);
    lensGeo.rotateX(Math.PI / 2);
    const rimGeo = new THREE.TorusGeometry(sg.lensR * 1.02, 0.0075 * s, 8, 22);

    for (const side of [-1, 1]) {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * sg.eyeX, 0, 0);
      // Leichte ergonomische Wölbung entlang der Kopfkontur
      eyeGroup.rotation.y = side * (sp === 'bird' ? 0.34 : 0.16);

      const lens = new THREE.Mesh(lensGeo, lensMat);
      lens.scale.set(1.06, 0.86, 1.0);
      const rim = new THREE.Mesh(rimGeo, frameMat);
      rim.scale.set(1.06, 0.86, 1.0);

      // Cooler schräger Glanzstreifen auf dem Brillenglas
      const glint = new THREE.Mesh(
        new THREE.PlaneGeometry(sg.lensR * 0.55, sg.lensR * 0.18),
        glintMat
      );
      glint.position.set(-sg.lensR * 0.2, sg.lensR * 0.22, 0.0075 * s);
      glint.rotation.z = 0.62;

      eyeGroup.add(lens, rim, glint);
      group.add(eyeGroup);

      // Dünner goldener Brillenbügel seitlich am Kopf entlang
      const outerX = side * (sg.eyeX + sg.lensR * 0.96);
      const temple = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0045 * s, 0.004 * s, sg.templeLen, 6),
        frameMat
      );
      temple.rotation.x = Math.PI / 2;
      temple.rotation.z = side * -0.14;
      temple.position.set(
        lerp(outerX, side * sg.earSpread, 0.5),
        0.008 * s,
        -sg.templeLen * 0.48
      );
      group.add(temple);
    }

    // Dünner goldener Nasensteg zwischen beiden Gläsern
    const bridgeWidth = Math.max(0.018, (sg.eyeX - sg.lensR * 0.88) * 2);
    const bridge = new THREE.Mesh(
      new THREE.TorusGeometry(bridgeWidth * 0.52, 0.0055 * s, 6, 12, Math.PI),
      frameMat
    );
    bridge.position.set(0, 0.008 * s, 0.004 * s);
    group.add(bridge);

    group.position.set(0, sg.y, sg.z);
    group.visible = false;
    group.userData.mount = 'headPivot';
    accessories.sunglasses = group;
  }

  // 5. 🎉 'partyHat' — Party-Hut (bunter Kegel mit Punkten, Rüschenrand & flauschigem weißem Bommel, leicht schräg!)
  {
    const group = new THREE.Group();
    group.name = 'Accessory_partyHat';
    const ph = fit.partyHat;
    const s = ph.scale;

    const coneMat = new THREE.MeshPhysicalMaterial({
      color: '#4fc3d9',
      bumpMap: bump,
      bumpScale: 0.022,
      roughness: 0.72,
      sheen: 0.5,
      sheenColor: new THREE.Color('#c9f6ff')
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#ffdf6b',
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.72
    });
    const pomMat = new THREE.MeshPhysicalMaterial({
      color: '#fffcf5',
      bumpMap: bump,
      bumpScale: 0.036,
      roughness: 0.94,
      sheen: 0.7,
      sheenColor: new THREE.Color('#ffffff')
    });

    const coneR = 0.072 * s;
    const coneH = 0.185 * s;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(coneR, coneH, 18), coneMat);
    cone.position.y = coneH * 0.5;
    group.add(cone);

    // Verspielter Rüschen-/Pommel-Saum am unteren Rand
    const rim = new THREE.Mesh(new THREE.TorusGeometry(coneR * 0.98, 0.013 * s, 8, 20), trimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.006 * s;
    group.add(rim);

    // Bunte Konfetti-Pünktchen rund um den Kegel
    const dotColors = ['#ff85ab', '#ffe066', '#98e67e', '#b99cff', '#ffaa6b'];
    const dotGeo = new THREE.SphereGeometry(0.0115 * s, 8, 6);
    for (let row = 0; row < 2; row++) {
      const frac = row === 0 ? 0.3 : 0.62;
      const y = frac * coneH;
      const rr = (1 - frac) * coneR + 0.004 * s;
      const count = row === 0 ? 6 : 4;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + row * 0.55;
        const dotMat = new THREE.MeshStandardMaterial({
          color: dotColors[(i + row * 2) % dotColors.length],
          roughness: 0.55
        });
        const dot = new THREE.Mesh(dotGeo, dotMat);
        dot.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
        group.add(dot);
      }
    }

    // Großer flauschiger weißer Bommel ganz oben!
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.032 * s, 12, 10), pomMat);
    pom.position.y = coneH + 0.014 * s;
    group.add(pom);

    const useLopAdjust = isLop && sp === 'rabbit';
    group.position.set(ph.x, useLopAdjust ? -0.004 : ph.y, useLopAdjust ? 0.01 : ph.z);
    group.rotation.set(useLopAdjust ? 0.08 : ph.rotX, 0, ph.rotZ);
    group.visible = false;
    group.userData.mount = 'headMount';
    accessories.partyHat = group;
  }

  // 6. 👑 'crown' — Goldkrone (glänzende goldene Zackenkrone + Samtkissen + bunte Mini-Edelsteine!)
  {
    const group = new THREE.Group();
    group.name = 'Accessory_crown';
    const cr = fit.crown;
    const s = cr.scale;

    const goldMat = new THREE.MeshStandardMaterial({
      color: '#f5c542',
      emissive: '#614306',
      emissiveIntensity: 0.16,
      roughness: 0.2,
      metalness: 0.85
    });
    const velvetMat = new THREE.MeshPhysicalMaterial({
      color: '#b02848',
      bumpMap: bump,
      bumpScale: 0.025,
      roughness: 0.9,
      sheen: 0.7,
      sheenColor: new THREE.Color('#ff8ea8')
    });

    const r = 0.072 * s;
    // Unterer Schmuckring
    const baseRim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.96, 0.01 * s, 8, 20), goldMat);
    baseRim.rotation.x = Math.PI / 2;
    baseRim.position.y = 0.006 * s;
    group.add(baseRim);

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 1.12, r * 0.94, 0.056 * s, 18),
      goldMat
    );
    band.position.y = 0.032 * s;
    group.add(band);

    // Kleines königliches Samt-Innenkissen
    const cushion = new THREE.Mesh(new THREE.SphereGeometry(r * 0.86, 12, 8), velvetMat);
    cushion.scale.set(1, 0.52, 1);
    cushion.position.y = 0.052 * s;
    group.add(cushion);

    // 5 goldene Zacken mit glänzenden Perlen + 5 bunte Mini-Edelsteine rundherum!
    const gemColors = ['#f03c62', '#3d95f5', '#3ec97c', '#b76bf5', '#ffa834'];
    const spikeGeo = new THREE.ConeGeometry(0.022 * s, 0.056 * s, 6);
    const pearlGeo = new THREE.SphereGeometry(0.0125 * s, 8, 6);
    const gemGeo = new THREE.OctahedronGeometry(0.0145 * s, 0);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI * 0.5;
      const sx = Math.cos(a) * r * 1.02;
      const sz = Math.sin(a) * r * 1.02;

      const spike = new THREE.Mesh(spikeGeo, goldMat);
      spike.position.set(sx, 0.074 * s, sz);
      const pearl = new THREE.Mesh(pearlGeo, goldMat);
      pearl.position.set(sx, 0.104 * s, sz);
      group.add(spike, pearl);

      const gemMat = new THREE.MeshStandardMaterial({
        color: gemColors[i % gemColors.length],
        emissive: gemColors[i % gemColors.length],
        emissiveIntensity: 0.28,
        roughness: 0.14,
        metalness: 0.18
      });
      const gem = new THREE.Mesh(gemGeo, gemMat);
      gem.position.set(Math.cos(a) * r * 1.08, 0.034 * s, Math.sin(a) * r * 1.08);
      gem.rotation.y = -a;
      group.add(gem);
    }

    const useLopAdjust = isLop && sp === 'rabbit';
    group.position.set(0, useLopAdjust ? -0.002 : cr.y, useLopAdjust ? 0.01 : cr.z);
    group.rotation.x = useLopAdjust ? 0.06 : cr.rotX;
    group.visible = false;
    group.userData.mount = 'headMount';
    accessories.crown = group;
  }

  // 7. 🧙 'wizardHat' — Zauberhut (violetter Filz-Spitzhut mit Krempe, goldenem Band & leuchtendem Stern!)
  {
    const group = new THREE.Group();
    group.name = 'Accessory_wizardHat';
    const wh = fit.wizardHat;
    const s = wh.scale;

    const feltMat = new THREE.MeshPhysicalMaterial({
      color: '#5c389c',
      bumpMap: bump,
      bumpScale: 0.032,
      roughness: 0.9,
      sheen: 0.7,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color('#c2a3ff')
    });
    const bandMat = new THREE.MeshStandardMaterial({
      color: '#f2c144',
      emissive: '#6e4c05',
      emissiveIntensity: 0.18,
      roughness: 0.26,
      metalness: 0.75
    });
    const starMat = new THREE.MeshStandardMaterial({
      color: '#ffe26a',
      emissive: '#d69918',
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.7
    });

    // Breite charmante Filz-Krempe
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.142 * s, 0.155 * s, 0.016 * s, 22), feltMat);
    brim.position.y = 0.008 * s;
    const brimEdge = new THREE.Mesh(new THREE.TorusGeometry(0.148 * s, 0.011 * s, 8, 24), feltMat);
    brimEdge.rotation.x = Math.PI / 2;
    brimEdge.position.y = 0.008 * s;
    group.add(brim, brimEdge);

    // Goldenes Hutband
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.082 * s, 0.092 * s, 0.034 * s, 18), bandMat);
    hatBand.position.y = 0.032 * s;
    group.add(hatBand);

    // Unterer Spitzhut-Kegel
    const lowerCone = new THREE.Mesh(new THREE.CylinderGeometry(0.044 * s, 0.084 * s, 0.115 * s, 18), feltMat);
    lowerCone.position.y = 0.102 * s;
    group.add(lowerCone);

    // Verspielt leicht abgeknickte Zauberhut-Spitze
    const tipGroup = new THREE.Group();
    tipGroup.position.set(0, 0.152 * s, 0);
    tipGroup.rotation.set(-0.34, 0, -0.26);
    const tipCone = new THREE.Mesh(new THREE.ConeGeometry(0.046 * s, 0.125 * s, 16), feltMat);
    tipCone.position.y = 0.056 * s;
    tipGroup.add(tipCone);
    group.add(tipGroup);

    // Kleiner leuchtender 5-zackiger Gold-Stern vorn am Hut!
    const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.028 * s, 0.0125 * s, 5), {
      depth: 0.009 * s,
      bevelEnabled: true,
      bevelThickness: 0.003 * s,
      bevelSize: 0.0025 * s,
      bevelSegments: 2
    });
    starGeo.center();
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.set(0, 0.088 * s, 0.074 * s);
    star.rotation.x = -0.26;
    group.add(star);

    // Zwei winzige Funkel-Sternchen seitlich am Hut
    const miniStarGeo = new THREE.OctahedronGeometry(0.0095 * s, 0);
    for (const [mx, my, mz] of [[-0.052, 0.125, 0.042], [0.054, 0.11, 0.044]]) {
      const ms = new THREE.Mesh(miniStarGeo, starMat);
      ms.position.set(mx * s, my * s, mz * s);
      group.add(ms);
    }

    const useLopAdjust = isLop && sp === 'rabbit';
    group.position.set(0, useLopAdjust ? -0.008 : wh.y, useLopAdjust ? 0.008 : wh.z);
    group.rotation.set(useLopAdjust ? 0.06 : wh.rotX, 0, wh.rotZ);
    group.visible = false;
    group.userData.mount = 'headMount';
    accessories.wizardHat = group;
  }

  // 8. 🦋 'wings' — Feenflügel (schimmernde pastellblaue/irisierende Schmetterlingsflügel am Rücken, animiert flatternd!)
  {
    const group = new THREE.Group();
    group.name = 'Accessory_wings';
    const wg = fit.wings;
    const s = wg.scale;

    const wingMainMat = new THREE.MeshPhysicalMaterial({
      color: '#a8e6ff',
      emissive: '#6cc8ff',
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.76,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide
    });
    const wingAccentMat = new THREE.MeshPhysicalMaterial({
      color: '#e6c4ff',
      emissive: '#c08cff',
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.82,
      roughness: 0.16,
      clearcoat: 1.0,
      side: THREE.DoubleSide
    });
    const claspMat = new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: '#f5d27a',
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.55
    });

    // Kleiner perlmutterfarbener Rücken-Verschluss zwischen den Flügeln
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.024 * s, 10, 8), claspMat);
    clasp.scale.set(1.0, 0.58, 1.35);
    group.add(clasp);

    const upperGeo = new THREE.ExtrudeGeometry(createFairyWingShape(true), {
      depth: 0.006,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2
    });
    const lowerGeo = new THREE.ExtrudeGeometry(createFairyWingShape(false), {
      depth: 0.005,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.0025,
      bevelSegments: 2
    });

    const wingPivots = { left: null, right: null };
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(side * wg.spreadX, wg.y, wg.z);
      // Leicht nach oben und schräg nach hinten ausgerichtet
      const baseRotY = side * -0.46;
      const baseRotZ = side * 0.34;
      pivot.rotation.set(0.18, baseRotY, baseRotZ);
      pivot.userData.baseRotY = baseRotY;
      pivot.userData.baseRotZ = baseRotZ;
      pivot.userData.side = side;

      const wingHolder = new THREE.Group();
      wingHolder.scale.set(side * s, s, s);

      const upperMesh = new THREE.Mesh(upperGeo, wingMainMat);
      upperMesh.position.set(0, 0, -0.003);
      const lowerMesh = new THREE.Mesh(lowerGeo, wingAccentMat);
      lowerMesh.position.set(0, 0, -0.002);

      // Zarte gold-irisierende Schimmer-Pünktchen auf dem Oberflügel
      const spotA = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), claspMat);
      spotA.scale.set(1.15, 0.85, 0.35);
      spotA.position.set(0.165, 0.068, 0.003);
      const spotB = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), claspMat);
      spotB.scale.set(1.0, 0.9, 0.35);
      spotB.position.set(0.115, -0.088, 0.003);

      wingHolder.add(upperMesh, lowerMesh, spotA, spotB);
      pivot.add(wingHolder);
      group.add(pivot);

      if (side < 0) wingPivots.left = pivot;
      else wingPivots.right = pivot;
    }

    group.visible = false;
    group.userData.mount = 'backMount';
    group.userData.wingPivots = wingPivots;
    accessories.wings = group;
  }

  // Legacy-Kompatibilität: 'bandanaRed' & 'bandanaMint' aus bestehenden Spielständen / Starter-Tieren!
  for (const [id, hex] of [['bandanaRed', '#c9434b'], ['bandanaMint', '#5ca894']]) {
    const group = new THREE.Group();
    group.name = `Accessory_${id}`;
    const s = fit.scale;
    const mat = new THREE.MeshStandardMaterial({
      map: createFeltTexture(hex, '#ffffff', false),
      bumpMap: bump,
      bumpScale: 0.025,
      roughness: 0.88
    });

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14 * s, 0.022 * s, 8, 18), mat);
    collar.rotation.x = Math.PI / 2 + 0.3;
    collar.position.set(0, 0.02 * s, -0.06 * s);

    const triShape = new THREE.Shape();
    const tw = 0.135 * s;
    const th = 0.155 * s;
    triShape.moveTo(-tw, 0);
    triShape.lineTo(tw, 0);
    triShape.lineTo(0, -th);
    triShape.closePath();

    const triGeo = new THREE.ExtrudeGeometry(triShape, {
      depth: 0.018 * s,
      bevelEnabled: true,
      bevelThickness: 0.008 * s,
      bevelSize: 0.008 * s,
      bevelSegments: 2
    });
    const bib = new THREE.Mesh(triGeo, mat);
    bib.position.set(0, 0.01 * s, 0.065 * s);
    bib.rotation.x = -0.22;

    group.add(collar, bib);
    group.visible = false;
    group.userData.mount = 'neckMount';
    accessories[id] = group;
  }

  return accessories;
}

/**
 * Wechselt das aktive 3D-Accessoire eines Tieres sauber und crash-frei.
 * Unterstützt alle 8 Accessoires ('bow', 'scarf', 'flowerCrown', 'sunglasses',
 * 'partyHat', 'crown', 'wizardHat', 'wings') sowie Legacy-IDs und `null` zum Abnehmen.
 */
export function setPetAccessory(petVisual, accessoryId) {
  if (!petVisual || typeof petVisual !== 'object') return false;

  let normalized = accessoryId ? String(accessoryId) : null;
  if (normalized === 'none' || normalized === '') normalized = null;
  // Alias für bestehende Shop-/Save-ID 'miniCrown' -> neue schicke Goldkrone 'crown'
  const resolvedId = normalized === 'miniCrown' ? 'crown' : normalized;

  // Lazy-Creation: erst erstellen, wenn tatsächlich ein Accessoire angezogen wird
  if (!resolvedId) {
    if (petVisual._accessoryCache) {
      for (const accGroup of Object.values(petVisual._accessoryCache)) {
        if (accGroup) accGroup.visible = false;
      }
    }
    petVisual.currentAccessory = null;
    petVisual.accessoryGroup = null;
    petVisual._fairyWingPivots = null;
    return true;
  }

  if (!petVisual._accessoryCache) {
    const species = petVisual.species || petVisual.petData?.species || 'cat';
    const cache = createAccessoryMeshes(species, { isLop: Boolean(petVisual._isLopRabbit) });

    const headPivot = petVisual.headPivot || petVisual.headGroup || petVisual.head || petVisual.root || petVisual.group;
    const headMount = petVisual.headAccessoryMount || headPivot;
    const neckMount = petVisual.neckAccessoryMount || petVisual.spineChest || petVisual.bodyGroup || headPivot;
    const backMount = petVisual.backAccessoryMount || petVisual.spineMid || petVisual.bodyGroup || petVisual.root || petVisual.group;

    for (const accGroup of Object.values(cache)) {
      const mountKey = accGroup.userData.mount;
      const targetParent =
        mountKey === 'headPivot'
          ? headPivot
          : mountKey === 'headMount'
            ? headMount
            : mountKey === 'neckMount'
              ? neckMount
              : backMount;
      if (targetParent && typeof targetParent.add === 'function') {
        targetParent.add(accGroup);
      }
      if (typeof petVisual._tagPetMeshes === 'function') {
        petVisual._tagPetMeshes(accGroup);
      }
    }
    petVisual._accessoryCache = cache;
  }

  let matchedGroup = null;
  for (const [id, accGroup] of Object.entries(petVisual._accessoryCache)) {
    const isActive = id === resolvedId;
    accGroup.visible = isActive;
    if (isActive) matchedGroup = accGroup;
  }

  petVisual.currentAccessory = matchedGroup ? normalized : null;
  petVisual.accessoryGroup = matchedGroup;
  petVisual._fairyWingPivots = matchedGroup?.userData?.wingPivots || null;
  return Boolean(matchedGroup);
}

export class PetMesh {
  constructor(petData) {
    this.petData = petData || {};
    this.petId = this.petData.id || 'pet';
    this.species = this.petData.species || 'cat';
    this.speciesMeta = SPECIES[this.species] || SPECIES.cat;

    this.group = new THREE.Group();
    this.group.name = `Pet_${this.petId}`;
    this.group.userData = { petId: this.petId };

    // Wurzel für Hüpfen, Squash & Stretch, Bauchrollen & Schlafen
    this.root = new THREE.Group();
    this.group.add(this.root);

    // Artikulierte 3-Segment-Wirbelsäule innerhalb bodyGroup
    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);

    this.spineMid = new THREE.Group();
    this.spineChest = new THREE.Group();
    this.spinePelvis = new THREE.Group();
    this.bodyGroup.add(this.spineMid);
    this.spineMid.add(this.spineChest, this.spinePelvis);

    this.midTorsoMesh = null;

    // Kopf (am Brustsegment aufgehängt, folgt jeder Wirbelsäulenbewegung!)
    this.headPivot = new THREE.Group();
    this.headGroup = this.headPivot;
    this.spineChest.add(this.headPivot);

    // Gelenk- & Ausdrucks-Referenzen
    this.earL = null;
    this.earR = null;
    this.tailPivot = null;
    this.tailMid = null;
    this.tailSegments = [];
    this.tailSegmentMeshes = [];
    this.tailFeathers = [];
    this.legs = { fl: null, fr: null, bl: null, br: null };
    this.claws = [];
    this.wings = { l: null, r: null, lOuter: null, rOuter: null };
    this.noseMesh = null;
    this.tongueMesh = null;
    this.carriedBallMesh = null;
    this.mouthItemMount = new THREE.Group();
    this._currentCarryItemKey = null;
    this._mouthCarryItemGroup = null;
    this.sniffleDetailGroup = null;
    this.sniffleScarfGroup = null;
    this.pawBandageGroup = null;
    this.tummyFeverGroup = null;
    this._scruffyTuftGroups = [];
    this.cheekL = null;
    this.cheekR = null;
    this.whiskersL = null;
    this.whiskersR = null;

    this.openEyesGroup = new THREE.Group();
    this.happyEyesGroup = new THREE.Group();
    this.pupils = [];
    this.eyeWraps = [];
    this.eyebrows = [];
    this.headAccessoryMount = new THREE.Group();
    this.neckAccessoryMount = new THREE.Group();
    this.backAccessoryMount = new THREE.Group();

    this.currentAccessory = null;
    this.accessoryGroup = null;
    this._accessoryCache = null;
    this._fairyWingPivots = null;
    this.setAccessory = (id) => setPetAccessory(this, id);

    // Animations-Zustände
    this._phase = Math.random() * Math.PI * 2;
    this._walkCycle = 0;
    this._blinkTimer = 1.8 + Math.random() * 3.0;
    this._blinkProgress = 0;
    this._isBlinking = false;
    this._slowBlinkTimer = 0.6;
    this._slowBlinkProgress = 0;
    this._isSlowBlinking = false;

    this._headYaw = 0;
    this._headPitch = 0;
    this._headRoll = 0;
    this._rootY = 0;
    this._rootRoll = 0;
    this._rootPitch = 0;
    this._rootYaw = 0;
    this._scaleX = 1;
    this._scaleY = 1;
    this._scaleZ = 1;
    this._clawExtend = 0;
    this._pupilScale = 1;
    this._pupilLookX = 0;
    this._pupilLookY = 0;
    this._tailPuff = 1;
    this._cheekPuff = 0;
    this._trickMode = null;
    this._trickElapsed = 0;
    this._tmpVec = new THREE.Vector3();

    // Basis-Parameter für jede Spezies
    this._earBaseRot = { lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0 };
    this._tailBaseRotX = -0.68;
    this._headBaseY = 0.42;
    this._bodyBaseY = 0.25;
    this._chestBasePos = { x: 0, y: 0, z: 0.11 };
    this._pelvisBasePos = { x: 0, y: 0, z: -0.11 };
    this._headBasePos = { x: 0, y: 0.16, z: 0.09 };
    this._noseBaseY = -0.015;
    this._isLopRabbit = false;

    this._createMaterials();
    this._buildShadow();

    switch (this.species) {
      case 'dog':
        this._buildDog();
        break;
      case 'rabbit':
        this._buildRabbit();
        break;
      case 'hamster':
        this._buildHamster();
        break;
      case 'bird':
        this._buildBird();
        break;
      case 'cat':
      default:
        this._buildCat();
        break;
    }

    // Wirbelsäule & Kopf auf Basis-Ruheposition setzen
    this.spineMid.position.set(0, this._bodyBaseY, 0);
    this.spineChest.position.set(this._chestBasePos.x, this._chestBasePos.y, this._chestBasePos.z);
    this.spinePelvis.position.set(this._pelvisBasePos.x, this._pelvisBasePos.y, this._pelvisBasePos.z);
    this.headPivot.position.set(this._headBasePos.x, this._headBasePos.y, this._headBasePos.z);

    this._buildMouthCarryMount();
    this._buildConditionAndGroomingDetails();
    this._tagPetMeshes(this.root);

    if (this.petData.accessory) {
      this.setAccessory(this.petData.accessory);
    }
  }

  _createMaterials() {
    const coat = this.petData.coat || '#e88b3c';
    const secondary = this.petData.secondary || '#fff0d8';
    const stripe = this.petData.stripe || '#a84d1e';
    const eyeColor = this.petData.eyeColor || '#4a2b14';
    const earInner = this.petData.earInner || '#f2a49c';
    const bump = createFeltBumpMap();

    const hasStripes = this.species === 'cat' || this.species === 'hamster';
    const feltSheenColor = new THREE.Color('#fff1dc');

    this.mats = {
      coat: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture(coat, stripe, hasStripes),
        bumpMap: bump,
        bumpScale: 0.032,
        roughness: 0.92,
        metalness: 0.0,
        sheen: 0.72,
        sheenRoughness: 0.82,
        sheenColor: feltSheenColor
      }),
      coatPlain: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture(coat, stripe, false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.92,
        metalness: 0.0,
        sheen: 0.72,
        sheenRoughness: 0.82,
        sheenColor: feltSheenColor
      }),
      secondary: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture(secondary, coat, false),
        bumpMap: bump,
        bumpScale: 0.026,
        roughness: 0.92,
        metalness: 0.0,
        sheen: 0.72,
        sheenRoughness: 0.82,
        sheenColor: feltSheenColor
      }),
      stripe: new THREE.MeshPhysicalMaterial({
        map: createFeltTexture(stripe, coat, false),
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.92,
        metalness: 0.0,
        sheen: 0.68,
        sheenRoughness: 0.84,
        sheenColor: feltSheenColor
      }),
      earInner: new THREE.MeshStandardMaterial({
        color: earInner,
        bumpMap: bump,
        bumpScale: 0.018,
        roughness: 0.88
      }),
      eyeIris: new THREE.MeshStandardMaterial({
        color: eyeColor,
        roughness: 0.1,
        metalness: 0.12
      }),
      eyePupil: new THREE.MeshStandardMaterial({
        color: '#171210',
        roughness: 0.06,
        metalness: 0.15
      }),
      eyeShine: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      happyArc: new THREE.MeshStandardMaterial({
        color: '#2d1c14',
        roughness: 0.4
      }),
      nosePink: new THREE.MeshStandardMaterial({
        color: '#ee9498',
        roughness: 0.38
      }),
      noseDark: new THREE.MeshStandardMaterial({
        color: '#2b1e19',
        roughness: 0.24
      }),
      beak: new THREE.MeshStandardMaterial({
        color: '#f2b749',
        roughness: 0.42
      }),
      claw: new THREE.MeshStandardMaterial({
        color: '#fffdf7',
        roughness: 0.25,
        metalness: 0.06
      }),
      whisker: new THREE.MeshBasicMaterial({
        color: '#fff6e8'
      })
    };
  }

  _buildShadow() {
    const shadowSize = Math.max(0.45, (this.speciesMeta.size || 0.45) * 1.48);
    const geo = new THREE.PlaneGeometry(shadowSize, shadowSize);
    geo.rotateX(-Math.PI / 2);
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    this.shadowMesh = new THREE.Mesh(geo, this.shadowMat);
    this.shadowMesh.position.y = 0.016;
    // Schatten selbst nicht fürs Klick-Raycasting verwenden
    this.shadowMesh.raycast = () => {};
    this.group.add(this.shadowMesh);
  }

  _tagPetMeshes(target) {
    target.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData = { ...child.userData, petId: this.petId };
      }
    });
  }

  _buildEyes({ xOffset = 0.085, yOffset = 0.025, zOffset = 0.165, radius = 0.044 }) {
    this.openEyesGroup = new THREE.Group();
    this.happyEyesGroup = new THREE.Group();
    this.happyEyesGroup.visible = false;
    this.pupils = [];
    this.eyeWraps = [];
    this.eyebrows = [];

    const browMat = this.species === 'bird' ? this.mats.coatPlain : this.mats.stripe;

    for (const side of [-1, 1]) {
      const eyeWrap = new THREE.Group();
      eyeWrap.position.set(side * xOffset, yOffset, zOffset);

      // Großes ausdrucksstarkes Glanzauge (Iris + skalierbare Pupille + doppelter Glanzpunkt)
      const iris = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 12), this.mats.eyeIris);
      iris.scale.set(1.0, 1.06, 0.82);

      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.64, 12, 10),
        this.mats.eyePupil
      );
      pupil.position.set(0, 0, radius * 0.44);
      pupil.scale.set(1, 1.06, 0.72);
      pupil.userData.baseZ = radius * 0.44;
      pupil.userData.radius = radius;
      this.pupils.push(pupil);

      const shineMain = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.28, 8, 8),
        this.mats.eyeShine
      );
      shineMain.position.set(side * -radius * 0.24, radius * 0.28, radius * 0.88);

      const shineTiny = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.13, 6, 6),
        this.mats.eyeShine
      );
      shineTiny.position.set(side * radius * 0.22, -radius * 0.22, radius * 0.87);

      eyeWrap.add(iris, pupil, shineMain, shineTiny);
      this.eyeWraps.push(eyeWrap);
      this.openEyesGroup.add(eyeWrap);

      // Weicher ausdrucksstarker Augenbrauen-/Lid-Bogen über jedem Auge (wie im Stop-Motion-Mockup!)
      const brow = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.94, radius * 0.17, 7, 14, Math.PI * 0.78),
        browMat
      );
      const baseY = yOffset + radius * 0.68;
      const baseRotZ = side * -0.14;
      brow.position.set(side * (xOffset * 0.98), baseY, zOffset + radius * 0.26);
      brow.rotation.z = Math.PI * 0.11 + baseRotZ;
      brow.rotation.y = side * 0.24;
      brow.rotation.x = 0.18;
      brow.scale.set(1.05, 0.72, 0.85);
      this.headPivot.add(brow);
      this.eyebrows.push({
        mesh: brow,
        side,
        baseY,
        baseRotZ: Math.PI * 0.11 + baseRotZ,
        radius
      });

      // Glückliche `^ ^` Kraul- & Schlaf-Augen als kleine Bögen
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.82, radius * 0.18, 8, 14, Math.PI),
        this.mats.happyArc
      );
      arc.position.set(side * xOffset, yOffset - radius * 0.12, zOffset + radius * 0.35);
      this.happyEyesGroup.add(arc);
    }

    this.headPivot.add(this.openEyesGroup, this.happyEyesGroup);
  }

  _addWhiskers(xBase, yBase, zBase, length = 0.14) {
    const geo = new THREE.CylinderGeometry(0.0032, 0.0018, length, 5);
    geo.rotateZ(Math.PI / 2);

    this.whiskersL = new THREE.Group();
    this.whiskersL.position.set(-xBase, yBase, zBase);
    this.whiskersR = new THREE.Group();
    this.whiskersR.position.set(xBase, yBase, zBase);

    for (const side of [-1, 1]) {
      const parent = side < 0 ? this.whiskersL : this.whiskersR;
      for (let i = -1; i <= 1; i++) {
        const w = new THREE.Mesh(geo, this.mats.whisker);
        w.position.set(side * (length * 0.46), i * 0.017, 0);
        w.rotation.y = side * -0.22;
        w.rotation.z = side * (i * 0.16);
        parent.add(w);
      }
    }

    this.headPivot.add(this.whiskersL, this.whiskersR);
  }

  /**
   * 2-teiliges gelenkiges Bein (Oberschenkel/Oberarm + Unterschenkel/Pfote)
   * Optional mit 3 einziehbaren weißen Katzenkrallen an der Vorderpfote!
   */
  _buildArticulatedLeg({
    parent,
    x,
    y,
    z,
    radius,
    height,
    pawMat,
    legMat,
    withClaws = false,
    withPads = false,
    pawScaleZ = 1.24
  }) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);

    const upperLen = height * 0.52;
    const lowerLen = height * 0.48;

    const upperMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius, Math.max(0.012, upperLen - radius * 1.15), 6, 10),
      legMat || this.mats.coatPlain
    );
    upperMesh.position.y = -upperLen * 0.5;
    pivot.add(upperMesh);

    const lower = new THREE.Group();
    lower.position.set(0, -upperLen, 0);

    const lowerRadius = radius * 0.88;
    const lowerMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(lowerRadius, Math.max(0.01, lowerLen - lowerRadius * 1.15), 6, 10),
      legMat || this.mats.coatPlain
    );
    lowerMesh.position.y = -lowerLen * 0.48;

    const paw = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.14, 10, 8),
      pawMat || this.mats.secondary
    );
    paw.scale.set(1.06, 0.72, pawScaleZ);
    paw.position.set(0, -lowerLen + radius * 0.62, radius * 0.28);

    lower.add(lowerMesh, paw);

    // Winzige rosa Pfotenballen an der Pfoten-Unterseite (super niedlich beim Winken & Bauchkraulen!)
    if (withPads) {
      const padY = -lowerLen + radius * 0.62 - radius * 0.78;
      const padZ = radius * 0.24;
      const mainPad = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.36, 8, 6),
        this.mats.earInner
      );
      mainPad.scale.set(1.18, 0.34, 1.05);
      mainPad.position.set(0, padY, padZ - radius * 0.14);
      lower.add(mainPad);

      const toeGeo = new THREE.SphereGeometry(radius * 0.175, 6, 6);
      const toeOffsets = [
        [-radius * 0.44, padZ + radius * 0.34],
        [0, padZ + radius * 0.52],
        [radius * 0.44, padZ + radius * 0.34]
      ];
      for (const [tx, tz] of toeOffsets) {
        const toeBean = new THREE.Mesh(toeGeo, this.mats.earInner);
        toeBean.scale.set(1.0, 0.38, 1.12);
        toeBean.position.set(tx, padY + radius * 0.04, tz);
        lower.add(toeBean);
      }
    }

    // 3 kleine weiße ausfahrbare Krallen-Kegel an der Vorderpfote (Katzen!)
    if (withClaws) {
      const clawGeo = new THREE.ConeGeometry(radius * 0.17, radius * 0.78, 6);
      // Spitze zeigt nach vorn (+Z) und minimal nach unten
      clawGeo.rotateX(Math.PI * 0.54);
      for (const offset of [-1, 0, 1]) {
        const clawPivot = new THREE.Group();
        clawPivot.position.set(
          offset * radius * 0.44,
          -lowerLen + radius * 0.42,
          radius * 1.02
        );
        clawPivot.rotation.y = offset * 0.22;
        const clawMesh = new THREE.Mesh(clawGeo, this.mats.claw);
        clawMesh.position.z = radius * 0.34;
        clawPivot.add(clawMesh);
        clawPivot.scale.setScalar(0);
        clawPivot.visible = false;
        lower.add(clawPivot);
        this.claws.push(clawPivot);
      }
    }

    pivot.add(lower);
    pivot.lower = lower;
    pivot.basePos = { x, y, z };
    parent.add(pivot);
    return pivot;
  }

  /**
   * 5-Segment-Stimmungsschwanz für Katze & Hund
   */
  _buildSegmentedTail({
    parent,
    x = 0,
    y = 0.04,
    z = -0.14,
    segLen = 0.092,
    baseRadius = 0.044,
    tipRadius = 0.036,
    matBody = null,
    matTip = null,
    baseRotX = -0.68
  }) {
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(x, y, z);
    this.tailPivot.rotation.x = baseRotX;
    this._tailBaseRotX = baseRotX;

    this.tailSegments = [];
    this.tailSegmentMeshes = [];

    let curParent = this.tailPivot;
    const count = 5;
    for (let i = 0; i < count; i++) {
      const segGroup = new THREE.Group();
      if (i > 0) {
        segGroup.position.set(0, segLen * 0.92, 0);
      }
      const frac = i / (count - 1);
      const r = lerp(baseRadius, tipRadius, frac);
      const isLast = i === count - 1;
      const mat = isLast ? (matTip || this.mats.secondary) : (matBody || this.mats.coat);

      const segMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(r, Math.max(0.015, segLen - r * 0.85), 6, 10),
        mat
      );
      segMesh.position.y = segLen * 0.48;
      segGroup.add(segMesh);
      this.tailSegmentMeshes.push(segMesh);

      if (isLast) {
        const tipBall = new THREE.Mesh(
          new THREE.SphereGeometry(r * 1.18, 10, 8),
          matTip || this.mats.secondary
        );
        tipBall.position.set(0, segLen * 0.96, 0.008);
        segGroup.add(tipBall);
        this.tailSegmentMeshes.push(tipBall);
      }

      curParent.add(segGroup);
      this.tailSegments.push(segGroup);
      curParent = segGroup;
    }

    this.tailMid = this.tailSegments[2];
    parent.add(this.tailPivot);
  }

  // --- 1. KATZE (Momo, Nori, Mochi, Luna) ---
  _buildCat() {
    this._bodyBaseY = 0.255;
    this._chestBasePos = { x: 0, y: 0.005, z: 0.11 };
    this._pelvisBasePos = { x: 0, y: 0.0, z: -0.115 };
    this._headBasePos = { x: 0, y: 0.165, z: 0.095 };
    this._headBaseY = this._bodyBaseY + this._chestBasePos.y + this._headBasePos.y;
    this._noseBaseY = -0.018;

    // 3-Segment-Filzkörper: weiche überlappende Kugeln für nahtlose Buckel, Strecken & Schlafkugel!
    this.midTorsoMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), this.mats.coat);
    this.midTorsoMesh.scale.set(0.94, 0.9, 1.04);
    this.spineMid.add(this.midTorsoMesh);

    const chestTorso = new THREE.Mesh(new THREE.SphereGeometry(0.174, 18, 14), this.mats.coat);
    chestTorso.scale.set(0.95, 0.93, 0.94);
    chestTorso.position.set(0, 0, 0.018);
    this.spineChest.add(chestTorso);

    // Flauschiger heller Brust-Fleck
    const chestFur = new THREE.Mesh(new THREE.SphereGeometry(0.132, 14, 10), this.mats.secondary);
    chestFur.scale.set(0.94, 0.95, 0.84);
    chestFur.position.set(0, -0.008, 0.068);
    this.spineChest.add(chestFur);

    const pelvisTorso = new THREE.Mesh(new THREE.SphereGeometry(0.178, 18, 14), this.mats.coat);
    pelvisTorso.scale.set(0.98, 0.93, 0.98);
    pelvisTorso.position.set(0, 0, -0.018);
    this.spinePelvis.add(pelvisTorso);

    // Leicht überproportionaler süßer Stop-Motion-Kopf
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.208, 20, 16), this.mats.coat);
    head.scale.set(1.08, 0.96, 1.0);
    this.headPivot.add(head);

    // Weiche cremefarbene Schnauze / Bäckchen
    const muzzleL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), this.mats.secondary);
    muzzleL.position.set(-0.045, -0.042, 0.165);
    const muzzleR = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), this.mats.secondary);
    muzzleR.position.set(0.045, -0.042, 0.165);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), this.mats.secondary);
    chin.position.set(0, -0.078, 0.148);
    this.headPivot.add(muzzleL, muzzleR, chin);

    // Kleines rosa Näschen
    this.noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), this.mats.nosePink);
    this.noseMesh.scale.set(1.2, 0.82, 0.85);
    this.noseMesh.position.set(0, -0.018, 0.214);
    this.headPivot.add(this.noseMesh);

    // Kleine rosa Hechel-Zunge (sichtbar bei starkem Durst / Trinken)
    this.tongueMesh = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), this.mats.nosePink);
    this.tongueMesh.scale.set(1.0, 1.38, 0.45);
    this.tongueMesh.position.set(0, -0.088, 0.194);
    this.tongueMesh.rotation.x = 0.22;
    this.tongueMesh.visible = false;
    this.headPivot.add(this.tongueMesh);

    // Schnurrhaare
    this._addWhiskers(0.075, -0.038, 0.16, 0.155);

    // Große Glanzaugen + skalierbare Pupillen + `^ ^` Kraul-Augen
    this._buildEyes({ xOffset: 0.088, yOffset: 0.022, zOffset: 0.162, radius: 0.047 });

    // Spitze Katzenohren mit rosa Innenohr
    const earGeo = new THREE.ConeGeometry(0.078, 0.165, 10);
    const innerGeo = new THREE.ConeGeometry(0.048, 0.115, 8);
    for (const side of [-1, 1]) {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.125, 0.145, 0.01);
      earPivot.rotation.z = side * -0.26;
      earPivot.rotation.x = 0.12;

      const outer = new THREE.Mesh(earGeo, this.mats.coatPlain);
      outer.position.y = 0.06;
      const inner = new THREE.Mesh(innerGeo, this.mats.earInner);
      inner.position.set(0, 0.052, 0.024);
      earPivot.add(outer, inner);
      this.headPivot.add(earPivot);

      if (side < 0) this.earL = earPivot;
      else this.earR = earPivot;
    }
    this._earBaseRot = { lx: 0.12, ly: 0, lz: 0.26, rx: 0.12, ry: 0, rz: -0.26 };

    // Accessoire-Anker
    this.headAccessoryMount.position.set(0, 0.195, 0.02);
    this.headPivot.add(this.headAccessoryMount);
    this.neckAccessoryMount.position.set(0, 0.05, 0.082);
    this.spineChest.add(this.neckAccessoryMount);
    this.backAccessoryMount.position.set(0, 0.145, -0.02);
    this.spineMid.add(this.backAccessoryMount);

    // 4 gelenkige Pfötchen mit hellen Söckchen, rosa Pfotenballen & 3 weißen einziehbaren Krallen!
    this.legs.fl = this._buildArticulatedLeg({
      parent: this.spineChest,
      x: -0.102,
      y: -0.078,
      z: 0.032,
      radius: 0.048,
      height: 0.18,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      withClaws: true,
      withPads: true
    });
    this.legs.fr = this._buildArticulatedLeg({
      parent: this.spineChest,
      x: 0.102,
      y: -0.078,
      z: 0.032,
      radius: 0.048,
      height: 0.18,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      withClaws: true,
      withPads: true
    });
    this.legs.bl = this._buildArticulatedLeg({
      parent: this.spinePelvis,
      x: -0.108,
      y: -0.075,
      z: -0.03,
      radius: 0.052,
      height: 0.18,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      withPads: true
    });
    this.legs.br = this._buildArticulatedLeg({
      parent: this.spinePelvis,
      x: 0.108,
      y: -0.075,
      z: -0.03,
      radius: 0.052,
      height: 0.18,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      withPads: true
    });

    // 5-Segment-Stimmungsschwanz!
    this._buildSegmentedTail({
      parent: this.spinePelvis,
      x: 0,
      y: 0.045,
      z: -0.14,
      segLen: 0.094,
      baseRadius: 0.043,
      tipRadius: 0.035,
      matBody: this.mats.coat,
      matTip: this.mats.secondary,
      baseRotX: -0.68
    });
  }

  // --- 2. HUND (Fiete, Bruno) ---
  _buildDog() {
    const isCorgi = this.petId === 'bruno';
    const legH = isCorgi ? 0.175 : 0.275;
    this._bodyBaseY = isCorgi ? 0.265 : 0.365;
    this._chestBasePos = { x: 0, y: 0.01, z: isCorgi ? 0.148 : 0.142 };
    this._pelvisBasePos = { x: 0, y: 0.0, z: isCorgi ? -0.152 : -0.144 };
    this._headBasePos = { x: 0, y: 0.19, z: 0.12 };
    this._headBaseY = this._bodyBaseY + this._chestBasePos.y + this._headBasePos.y;
    this._noseBaseY = -0.012;

    // 3-Segment-Körper: kräftigere sportliche Brust, schlankere Hunde-Taille
    this.midTorsoMesh = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 14), this.mats.coatPlain);
    this.midTorsoMesh.scale.set(0.93, 0.89, isCorgi ? 1.16 : 1.08);
    this.spineMid.add(this.midTorsoMesh);

    const chestTorso = new THREE.Mesh(new THREE.SphereGeometry(0.222, 18, 14), this.mats.coatPlain);
    chestTorso.scale.set(1.04, 1.02, 0.97);
    chestTorso.position.set(0, 0.01, 0.018);
    this.spineChest.add(chestTorso);

    const chestFur = new THREE.Mesh(new THREE.SphereGeometry(0.184, 14, 12), this.mats.secondary);
    chestFur.scale.set(0.98, 1.04, 0.88);
    chestFur.position.set(0, 0.004, 0.074);
    this.spineChest.add(chestFur);

    const pelvisTorso = new THREE.Mesh(new THREE.SphereGeometry(0.188, 18, 14), this.mats.coatPlain);
    pelvisTorso.scale.set(0.91, 0.90, 0.98);
    pelvisTorso.position.set(0, 0.003, -0.015);
    this.spinePelvis.add(pelvisTorso);

    // Kopf
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.225, 20, 16), this.mats.coatPlain);
    head.scale.set(1.04, 0.98, 1.04);
    this.headPivot.add(head);

    // Markantere Hunde-Schnauze mit größerer glänzender schwarzer Knopfnase
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), this.mats.secondary);
    snout.scale.set(1.06, 0.80, 1.32);
    snout.position.set(0, -0.042, 0.205);
    this.headPivot.add(snout);

    this.noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), this.mats.noseDark);
    this.noseMesh.scale.set(1.24, 0.9, 0.88);
    this.noseMesh.position.set(0, -0.012, 0.335);
    this.headPivot.add(this.noseMesh);

    // Lebendige, gut sichtbare rosa Hechel-Zunge
    this.tongueMesh = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), this.mats.nosePink);
    this.tongueMesh.scale.set(1.0, 1.45, 0.45);
    this.tongueMesh.position.set(0, -0.105, 0.255);
    this.tongueMesh.rotation.x = 0.2;
    this.headPivot.add(this.tongueMesh);

    // Sichtbarer 3D-Hüpfball im Maul (Tennisball-Streifen-Look, initial unsichtbar)
    const ballMat = new THREE.MeshStandardMaterial({
      color: '#c9e83e',
      roughness: 0.68,
      metalness: 0.02
    });
    const ballStripeMat = new THREE.MeshStandardMaterial({
      color: '#fff8e7',
      roughness: 0.55
    });
    this.carriedBallMesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), ballMat);
    this.carriedBallMesh.position.set(0, -0.078, 0.345);
    const seamGeo = new THREE.TorusGeometry(0.094, 0.010, 6, 20);
    const seamA = new THREE.Mesh(seamGeo, ballStripeMat);
    seamA.rotation.x = 0.52;
    seamA.rotation.y = 0.42;
    const seamB = new THREE.Mesh(seamGeo, ballStripeMat);
    seamB.rotation.x = -0.52;
    seamB.rotation.y = -0.42;
    this.carriedBallMesh.add(seamA, seamB);
    this.carriedBallMesh.visible = false;
    this.headPivot.add(this.carriedBallMesh);

    // Augen
    this._buildEyes({ xOffset: 0.092, yOffset: 0.042, zOffset: 0.175, radius: 0.046 });

    // Zwei süße hellere Hunde-Brauen-Pünktchen über den Augen (super ausdrucksstark!)
    const dotGeo = new THREE.SphereGeometry(0.022, 10, 8);
    for (const side of [-1, 1]) {
      const browDot = new THREE.Mesh(dotGeo, this.mats.secondary);
      const baseY = 0.102;
      const baseRotZ = side * -0.18;
      browDot.position.set(side * 0.088, baseY, 0.194);
      browDot.scale.set(1.24, 0.76, 0.65);
      browDot.rotation.z = baseRotZ;
      browDot.rotation.y = side * 0.24;
      this.headPivot.add(browDot);
      this.eyebrows.push({
        mesh: browDot,
        side,
        baseY,
        baseRotZ,
        radius: 0.046
      });
    }

    // Längere schwingende Schlappohren (pendeln beim Traben & Schütteln!)
    const earGeo = new THREE.CapsuleGeometry(0.064, 0.175, 6, 10);
    for (const side of [-1, 1]) {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.19, 0.085, 0.012);
      earPivot.rotation.z = side * 0.28;

      const earMesh = new THREE.Mesh(earGeo, this.mats.stripe);
      earMesh.scale.set(0.7, 1.0, 1.15);
      earMesh.position.y = -0.115;
      earPivot.add(earMesh);
      this.headPivot.add(earPivot);

      if (side < 0) this.earL = earPivot;
      else this.earR = earPivot;
    }
    this._earBaseRot = { lx: 0, ly: 0, lz: -0.28, rx: 0, ry: 0, rz: 0.28 };

    // Accessoire-Anker
    this.headAccessoryMount.position.set(0, 0.22, 0.02);
    this.headPivot.add(this.headAccessoryMount);
    this.neckAccessoryMount.position.set(0, 0.065, 0.115);
    this.spineChest.add(this.neckAccessoryMount);
    this.backAccessoryMount.position.set(0, 0.172, -0.02);
    this.spineMid.add(this.backAccessoryMount);

    // 4 gelenkige Beine mit süßen rosa Pfotenballen
    const shoulderY = legH - this._bodyBaseY - this._chestBasePos.y;
    const hipY = legH - this._bodyBaseY - this._pelvisBasePos.y;
    this.legs.fl = this._buildArticulatedLeg({
      parent: this.spineChest,
      x: -0.122,
      y: shoulderY,
      z: 0.038,
      radius: 0.056,
      height: legH,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      withPads: true
    });
    this.legs.fr = this._buildArticulatedLeg({
      parent: this.spineChest,
      x: 0.122,
      y: shoulderY,
      z: 0.038,
      radius: 0.056,
      height: legH,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      withPads: true
    });
    this.legs.bl = this._buildArticulatedLeg({
      parent: this.spinePelvis,
      x: -0.128,
      y: hipY,
      z: -0.04,
      radius: 0.06,
      height: legH,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      withPads: true
    });
    this.legs.br = this._buildArticulatedLeg({
      parent: this.spinePelvis,
      x: 0.128,
      y: hipY,
      z: -0.04,
      radius: 0.06,
      height: legH,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      withPads: true
    });

    // 5-Segment-Wedelschwanz!
    this._buildSegmentedTail({
      parent: this.spinePelvis,
      x: 0,
      y: 0.065,
      z: -0.175,
      segLen: isCorgi ? 0.055 : 0.072,
      baseRadius: 0.052,
      tipRadius: 0.042,
      matBody: this.mats.coatPlain,
      matTip: this.mats.secondary,
      baseRotX: -0.78
    });
  }

  // --- 3. KANINCHEN (Lotti, Krümel) ---
  _buildRabbit() {
    const isLop = this.petId === 'krümel' || this.petId === 'kruemel';
    this._isLopRabbit = isLop;
    this._bodyBaseY = 0.195;
    this._chestBasePos = { x: 0, y: 0.01, z: 0.075 };
    this._pelvisBasePos = { x: 0, y: -0.005, z: -0.082 };
    this._headBasePos = { x: 0, y: 0.135, z: 0.065 };
    this._headBaseY = this._bodyBaseY + this._chestBasePos.y + this._headBasePos.y;
    this._noseBaseY = -0.015;

    // 3-Segment-Körper (kugelig-weich mit extra runden Hasen-Schenkeln)
    this.midTorsoMesh = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14), this.mats.coatPlain);
    this.midTorsoMesh.scale.set(0.98, 0.94, 1.02);
    this.spineMid.add(this.midTorsoMesh);

    const chestTorso = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), this.mats.coatPlain);
    chestTorso.scale.set(0.96, 0.94, 0.92);
    this.spineChest.add(chestTorso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 10), this.mats.secondary);
    belly.position.set(0, -0.018, 0.032);
    this.spineChest.add(belly);

    const pelvisTorso = new THREE.Mesh(new THREE.SphereGeometry(0.172, 18, 14), this.mats.coatPlain);
    pelvisTorso.scale.set(1.04, 0.96, 1.0);
    this.spinePelvis.add(pelvisTorso);

    // Runder Kopf
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14), this.mats.coatPlain);
    head.scale.set(1.06, 0.98, 1.02);
    this.headPivot.add(head);

    // Flauschige Bäckchen & zuckendes rosa Näschen
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), this.mats.secondary);
      cheek.position.set(side * 0.062, -0.038, 0.125);
      this.headPivot.add(cheek);
    }
    this.noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), this.mats.nosePink);
    this.noseMesh.scale.set(1.2, 0.85, 0.9);
    this.noseMesh.position.set(0, -0.015, 0.172);
    this.headPivot.add(this.noseMesh);

    // Kleine rosa Hechel-Zunge für stark durstiges Kaninchen
    this.tongueMesh = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), this.mats.nosePink);
    this.tongueMesh.scale.set(0.96, 1.32, 0.44);
    this.tongueMesh.position.set(0, -0.072, 0.156);
    this.tongueMesh.rotation.x = 0.22;
    this.tongueMesh.visible = false;
    this.headPivot.add(this.tongueMesh);

    this._addWhiskers(0.06, -0.032, 0.125, 0.11);
    this._buildEyes({ xOffset: 0.075, yOffset: 0.024, zOffset: 0.132, radius: 0.038 });

    // Lange ausdrucksstarke Hasenohren (bei Krümel süße Schlappohren!)
    const earGeo = new THREE.CapsuleGeometry(0.044, 0.21, 6, 10);
    const innerGeo = new THREE.CapsuleGeometry(0.024, 0.15, 4, 8);
    for (const side of [-1, 1]) {
      const earPivot = new THREE.Group();
      if (isLop) {
        earPivot.position.set(side * 0.12, 0.08, 0.0);
        earPivot.rotation.z = side * 0.45;
        const outer = new THREE.Mesh(earGeo, this.mats.coatPlain);
        outer.scale.set(0.8, 1.0, 0.65);
        outer.position.y = -0.11;
        earPivot.add(outer);
      } else {
        earPivot.position.set(side * 0.072, 0.135, -0.01);
        earPivot.rotation.x = -0.28;
        earPivot.rotation.z = side * -0.18;
        const outer = new THREE.Mesh(earGeo, this.mats.coatPlain);
        outer.scale.set(0.9, 1.0, 0.62);
        outer.position.y = 0.12;
        const inner = new THREE.Mesh(innerGeo, this.mats.earInner);
        inner.scale.set(0.9, 1.0, 0.45);
        inner.position.set(0, 0.115, 0.022);
        earPivot.add(outer, inner);
      }
      this.headPivot.add(earPivot);
      if (side < 0) this.earL = earPivot;
      else this.earR = earPivot;
    }
    this._earBaseRot = isLop
      ? { lx: 0, ly: 0, lz: -0.45, rx: 0, ry: 0, rz: 0.45 }
      : { lx: -0.28, ly: 0, lz: 0.18, rx: -0.28, ry: 0, rz: -0.18 };

    this.headAccessoryMount.position.set(0, 0.165, 0.025);
    this.headPivot.add(this.headAccessoryMount);
    this.neckAccessoryMount.position.set(0, 0.04, 0.065);
    this.spineChest.add(this.neckAccessoryMount);
    this.backAccessoryMount.position.set(0, 0.142, -0.02);
    this.spineMid.add(this.backAccessoryMount);

    // Vorderpfötchen & große Hoppel-Hinterpfoten
    this.legs.fl = this._buildArticulatedLeg({
      parent: this.spineChest,
      x: -0.08,
      y: -0.095,
      z: 0.025,
      radius: 0.036,
      height: 0.11,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain
    });
    this.legs.fr = this._buildArticulatedLeg({
      parent: this.spineChest,
      x: 0.08,
      y: -0.095,
      z: 0.025,
      radius: 0.036,
      height: 0.11,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain
    });
    this.legs.bl = this._buildArticulatedLeg({
      parent: this.spinePelvis,
      x: -0.112,
      y: -0.075,
      z: -0.015,
      radius: 0.05,
      height: 0.115,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      pawScaleZ: 1.55
    });
    this.legs.br = this._buildArticulatedLeg({
      parent: this.spinePelvis,
      x: 0.112,
      y: -0.075,
      z: -0.015,
      radius: 0.05,
      height: 0.115,
      pawMat: this.mats.secondary,
      legMat: this.mats.coatPlain,
      pawScaleZ: 1.55
    });

    // Süßes weißes Puschelschwänzchen
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, -0.01, -0.155);
    this._tailBaseRotX = 0;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), this.mats.secondary);
    this.tailPivot.add(puff);
    this.spinePelvis.add(this.tailPivot);
  }

  // --- 4. HAMSTER (Keks) ---
  _buildHamster() {
    this._bodyBaseY = 0.145;
    this._chestBasePos = { x: 0, y: 0.004, z: 0.052 };
    this._pelvisBasePos = { x: 0, y: 0, z: -0.055 };
    this._headBasePos = { x: 0, y: 0.068, z: 0.048 };
    this._headBaseY = this._bodyBaseY + this._chestBasePos.y + this._headBasePos.y;
    this._noseBaseY = -0.012;

    // 3-Segment-Körper (winzig & superkugelrund!)
    this.midTorsoMesh = new THREE.Mesh(new THREE.SphereGeometry(0.142, 18, 14), this.mats.coat);
    this.midTorsoMesh.scale.set(1.06, 0.94, 1.0);
    this.spineMid.add(this.midTorsoMesh);

    const chestTorso = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 12), this.mats.coat);
    chestTorso.scale.set(1.02, 0.94, 0.92);
    this.spineChest.add(chestTorso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), this.mats.secondary);
    belly.position.set(0, -0.022, 0.02);
    this.spineChest.add(belly);

    const pelvisTorso = new THREE.Mesh(new THREE.SphereGeometry(0.132, 16, 12), this.mats.coat);
    pelvisTorso.scale.set(1.06, 0.94, 0.96);
    this.spinePelvis.add(pelvisTorso);

    // Kugeliger Kopf mit superdicken Hamsterbacken!
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.128, 18, 14), this.mats.coatPlain);
    head.scale.set(1.08, 0.98, 1.0);
    this.headPivot.add(head);

    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), this.mats.secondary);
      cheek.scale.set(1.15, 0.92, 0.95);
      cheek.position.set(side * 0.078, -0.032, 0.075);
      cheek.userData.baseScale = { x: 1.15, y: 0.92, z: 0.95 };
      cheek.userData.basePos = { x: side * 0.078, y: -0.032, z: 0.075 };
      this.headPivot.add(cheek);
      if (side < 0) this.cheekL = cheek;
      else this.cheekR = cheek;
    }

    this.noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), this.mats.nosePink);
    this.noseMesh.position.set(0, -0.012, 0.138);
    this.headPivot.add(this.noseMesh);

    // Winzige rosa Hechel-Zunge für stark durstigen Hamster
    this.tongueMesh = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), this.mats.nosePink);
    this.tongueMesh.scale.set(0.95, 1.28, 0.44);
    this.tongueMesh.position.set(0, -0.056, 0.126);
    this.tongueMesh.rotation.x = 0.22;
    this.tongueMesh.visible = false;
    this.headPivot.add(this.tongueMesh);

    this._addWhiskers(0.055, -0.024, 0.095, 0.085);
    this._buildEyes({ xOffset: 0.06, yOffset: 0.025, zOffset: 0.104, radius: 0.031 });

    // Runde kleine Öhrchen
    const earGeo = new THREE.SphereGeometry(0.042, 10, 8);
    const innerGeo = new THREE.SphereGeometry(0.025, 8, 6);
    for (const side of [-1, 1]) {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.095, 0.095, 0.0);
      const outer = new THREE.Mesh(earGeo, this.mats.coatPlain);
      outer.scale.set(1.0, 1.0, 0.5);
      const inner = new THREE.Mesh(innerGeo, this.mats.earInner);
      inner.scale.set(1.0, 1.0, 0.45);
      inner.position.z = 0.014;
      earPivot.add(outer, inner);
      this.headPivot.add(earPivot);
      if (side < 0) this.earL = earPivot;
      else this.earR = earPivot;
    }
    this._earBaseRot = { lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0 };

    this.headAccessoryMount.position.set(0, 0.13, 0.01);
    this.headPivot.add(this.headAccessoryMount);
    this.neckAccessoryMount.position.set(0, 0.005, 0.075);
    this.spineChest.add(this.neckAccessoryMount);
    this.backAccessoryMount.position.set(0, 0.122, -0.015);
    this.spineMid.add(this.backAccessoryMount);

    // Winzige gelenkige Pfötchen
    this.legs.fl = this._buildArticulatedLeg({
      parent: this.spineChest,
      x: -0.072,
      y: -0.088,
      z: 0.025,
      radius: 0.026,
      height: 0.06,
      pawMat: this.mats.nosePink,
      legMat: this.mats.secondary
    });
    this.legs.fr = this._buildArticulatedLeg({
      parent: this.spineChest,
      x: 0.072,
      y: -0.088,
      z: 0.025,
      radius: 0.026,
      height: 0.06,
      pawMat: this.mats.nosePink,
      legMat: this.mats.secondary
    });
    this.legs.bl = this._buildArticulatedLeg({
      parent: this.spinePelvis,
      x: -0.078,
      y: -0.085,
      z: -0.02,
      radius: 0.028,
      height: 0.06,
      pawMat: this.mats.nosePink,
      legMat: this.mats.secondary
    });
    this.legs.br = this._buildArticulatedLeg({
      parent: this.spinePelvis,
      x: 0.078,
      y: -0.085,
      z: -0.02,
      radius: 0.028,
      height: 0.06,
      pawMat: this.mats.nosePink,
      legMat: this.mats.secondary
    });

    // Mini-Stummelschwanz
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, -0.02, -0.12);
    this._tailBaseRotX = 0;
    const stub = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), this.mats.secondary);
    this.tailPivot.add(stub);
    this.spinePelvis.add(this.tailPivot);
  }

  // --- 5. SINGVOGEL (Pip, Kiwi) ---
  _buildBird() {
    this._bodyBaseY = 0.2;
    this._chestBasePos = { x: 0, y: 0.025, z: 0.035 };
    this._pelvisBasePos = { x: 0, y: -0.042, z: -0.14 };
    this._headBasePos = { x: 0, y: 0.115, z: 0.055 };
    this._headBaseY = this._bodyBaseY + this._chestBasePos.y + this._headBasePos.y;

    // Schwenkbarer kleiner Singvogelkörper
    this.midTorsoMesh = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), this.mats.coatPlain);
    this.midTorsoMesh.scale.set(0.95, 1.0, 1.24);
    this.midTorsoMesh.rotation.x = -0.22;
    this.spineMid.add(this.midTorsoMesh);

    // Helle Brust
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), this.mats.secondary);
    chest.scale.set(0.92, 1.0, 0.85);
    chest.position.set(0, -0.022, 0.042);
    this.spineChest.add(chest);

    // Kopf
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), this.mats.coatPlain);
    head.scale.set(1.02, 0.98, 1.02);
    this.headPivot.add(head);

    // Süßer kleiner Federschopf oben
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.075, 7), this.mats.secondary);
    tuft.position.set(0, 0.125, -0.01);
    tuft.rotation.x = -0.25;
    this.headPivot.add(tuft);

    // Niedlicher goldener Schnabel
    const beakTop = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.095, 8), this.mats.beak);
    beakTop.rotation.x = Math.PI / 2 + 0.14;
    beakTop.position.set(0, -0.012, 0.135);
    this.headPivot.add(beakTop);

    // Augen
    this._buildEyes({ xOffset: 0.068, yOffset: 0.02, zOffset: 0.082, radius: 0.029 });

    // Accessoire-Anker
    this.headAccessoryMount.position.set(0, 0.12, 0.0);
    this.headPivot.add(this.headAccessoryMount);
    this.neckAccessoryMount.position.set(0, 0.025, 0.088);
    this.spineChest.add(this.neckAccessoryMount);
    this.backAccessoryMount.position.set(0, 0.12, -0.04);
    this.spineMid.add(this.backAccessoryMount);

    // 2-teilige artikulierte Flügel (Innenflügel + klappbare Flügelspitze!)
    const innerWingGeo = new THREE.SphereGeometry(0.088, 12, 10);
    const outerWingGeo = new THREE.SphereGeometry(0.072, 10, 8);
    for (const side of [-1, 1]) {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 0.12, 0.01, -0.025);

      const innerMesh = new THREE.Mesh(innerWingGeo, this.mats.stripe);
      innerMesh.scale.set(0.36, 0.72, 1.25);
      innerMesh.position.set(side * 0.028, -0.012, -0.015);
      wingPivot.add(innerMesh);

      const outerPivot = new THREE.Group();
      outerPivot.position.set(side * 0.055, -0.02, -0.04);
      const outerMesh = new THREE.Mesh(outerWingGeo, this.mats.coatPlain);
      outerMesh.scale.set(0.28, 0.56, 1.48);
      outerMesh.position.set(side * 0.035, -0.01, -0.045);
      outerPivot.add(outerMesh);

      wingPivot.add(outerPivot);
      this.spineChest.add(wingPivot);

      if (side < 0) {
        this.wings.l = wingPivot;
        this.wings.lOuter = outerPivot;
      } else {
        this.wings.r = wingPivot;
        this.wings.rOuter = outerPivot;
      }
    }

    // Gefächerte Schwanzfedern (dynamisch fächerbar!)
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, 0, 0);
    this.tailPivot.rotation.x = -0.35;
    this._tailBaseRotX = -0.35;
    this.tailFeathers = [];
    for (const angle of [-0.22, 0, 0.22]) {
      const featherPivot = new THREE.Group();
      featherPivot.rotation.y = angle;
      featherPivot.userData.baseAngle = angle;
      const feather = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.016, 0.185), this.mats.stripe);
      feather.position.set(0, 0, -0.09);
      featherPivot.add(feather);
      this.tailPivot.add(featherPivot);
      this.tailFeathers.push(featherPivot);
    }
    this.spinePelvis.add(this.tailPivot);

    // Winzige gelenkige Beinchen & Krallen (klappen im Flug unter den Bauch!)
    const legGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.055, 6);
    const footGeo = new THREE.BoxGeometry(0.045, 0.014, 0.068);
    for (const side of [-1, 1]) {
      const lp = new THREE.Group();
      lp.position.set(side * 0.052, -0.105, 0.015);
      const leg = new THREE.Mesh(legGeo, this.mats.beak);
      leg.position.y = -0.026;
      const lower = new THREE.Group();
      lower.position.set(0, -0.052, 0);
      const ankle = new THREE.Mesh(legGeo, this.mats.beak);
      ankle.scale.y = 0.72;
      ankle.position.y = -0.018;
      const foot = new THREE.Mesh(footGeo, this.mats.beak);
      foot.position.set(0, -0.038, 0.016);
      lower.add(ankle, foot);
      lp.add(leg, lower);
      lp.lower = lower;
      this.spineMid.add(lp);
      if (side < 0) this.legs.fl = lp;
      else this.legs.fr = lp;
    }
  }

  // --- Maul-Anker für herumtragbare 3D-Gegenstände (Wollknäuel, Plüschmaus, Knochen, Socke) ---

  _buildMouthCarryMount() {
    const posBySpecies = {
      dog: [0, -0.082, 0.34],
      cat: [0, -0.068, 0.225],
      rabbit: [0, -0.056, 0.186],
      hamster: [0, -0.048, 0.148],
      bird: [0, -0.024, 0.178]
    };
    const [mx, my, mz] = posBySpecies[this.species] || posBySpecies.cat;
    this.mouthItemMount.name = 'MouthCarryItemMount';
    this.mouthItemMount.position.set(mx, my, mz);
    this.mouthItemMount.visible = false;
    this.headPivot.add(this.mouthItemMount);
  }

  _setMouthCarryItem(carryItem) {
    if (!carryItem) {
      if (this._currentCarryItemKey !== null) {
        this._currentCarryItemKey = null;
        if (this._mouthCarryItemGroup) {
          this.mouthItemMount.remove(this._mouthCarryItemGroup);
          disposeGroup(this._mouthCarryItemGroup);
          this._mouthCarryItemGroup = null;
        }
      }
      this.mouthItemMount.visible = false;
      return;
    }

    const kind = typeof carryItem === 'string'
      ? carryItem
      : (carryItem.kind || carryItem.type || carryItem.id || 'woolBall');
    const color = (typeof carryItem === 'object' && carryItem.color) ? carryItem.color : null;
    const key = `${kind}|${color || ''}`;

    if (this._currentCarryItemKey === key && this._mouthCarryItemGroup) {
      return;
    }

    if (this._mouthCarryItemGroup) {
      this.mouthItemMount.remove(this._mouthCarryItemGroup);
      disposeGroup(this._mouthCarryItemGroup);
      this._mouthCarryItemGroup = null;
    }
    this._currentCarryItemKey = key;

    const itemGroup = new THREE.Group();
    const bump = createFeltBumpMap();
    const spScale =
      this.species === 'dog'
        ? 1.12
        : this.species === 'rabbit'
          ? 0.84
          : this.species === 'hamster' || this.species === 'bird'
            ? 0.68
            : 0.96;

    if (kind === 'plushMouse' || kind === 'carry_mouse') {
      const bodyMat = new THREE.MeshStandardMaterial({
        color: color || '#b8b2c4',
        bumpMap: bump,
        bumpScale: 0.024,
        roughness: 0.92
      });
      const pinkMat = new THREE.MeshStandardMaterial({ color: '#f2a4b0', roughness: 0.85 });
      const eyeMat = new THREE.MeshStandardMaterial({ color: '#241b18', roughness: 0.25 });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), bodyMat);
      body.scale.set(1.38, 0.82, 0.88);
      itemGroup.add(body);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), bodyMat);
        ear.scale.set(0.55, 1.0, 1.0);
        ear.position.set(0.042, 0.036, s * 0.032);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), pinkMat);
        inner.position.set(0.047, 0.036, s * 0.032);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), eyeMat);
        eye.position.set(0.068, 0.012, s * 0.02);
        itemGroup.add(ear, inner, eye);
      }
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), pinkMat);
      nose.position.set(0.082, 0.0, 0);
      itemGroup.add(nose);

      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.072, -0.005, 0),
        new THREE.Vector3(-0.115, -0.022, 0.024),
        new THREE.Vector3(-0.145, -0.052, -0.012)
      ]);
      const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.007, 6, false), pinkMat);
      itemGroup.add(tail);
    } else if (kind === 'squeakBone' || kind === 'carry_bone') {
      const boneMat = new THREE.MeshStandardMaterial({
        color: color || '#f5ebd6',
        bumpMap: bump,
        bumpScale: 0.018,
        roughness: 0.72
      });
      const bandMat = new THREE.MeshStandardMaterial({ color: '#e67e6e', roughness: 0.75 });

      const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.115, 6, 10), boneMat);
      shaft.rotation.z = Math.PI / 2;
      itemGroup.add(shaft);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0265, 0.0265, 0.028, 10), bandMat);
      band.rotation.z = Math.PI / 2;
      itemGroup.add(band);

      const knobGeo = new THREE.SphereGeometry(0.029, 10, 8);
      for (const sx of [-0.072, 0.072]) {
        for (const sy of [-0.018, 0.018]) {
          const knob = new THREE.Mesh(knobGeo, boneMat);
          knob.position.set(sx, sy, 0);
          itemGroup.add(knob);
        }
      }
    } else if (kind === 'cozySock' || kind === 'carry_sock') {
      const sockMat = new THREE.MeshStandardMaterial({
        color: color || '#7eb2d6',
        bumpMap: bump,
        bumpScale: 0.032,
        roughness: 0.94
      });
      const stripeMat = new THREE.MeshStandardMaterial({
        color: '#f7e6c4',
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.94
      });
      const toeMat = new THREE.MeshStandardMaterial({
        color: '#eb9696',
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.94
      });

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.030, 0.03, 10), stripeMat);
      cuff.position.set(-0.025, 0.015, 0);
      cuff.rotation.z = 0.25;
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.068, 6, 10), sockMat);
      leg.position.set(-0.012, -0.032, 0);
      leg.rotation.z = 0.25;
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.0295, 0.0295, 0.016, 10), stripeMat);
      stripe.position.set(-0.015, -0.02, 0);
      stripe.rotation.z = 0.25;
      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.065, 6, 10), sockMat);
      foot.position.set(0.036, -0.062, 0.008);
      foot.rotation.z = -1.25;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.029, 10, 8), toeMat);
      toe.position.set(0.072, -0.072, 0.01);
      itemGroup.add(cuff, leg, stripe, foot, toe);
    } else {
      // Standard: Wollknäuel ('woolBall') mit Faden
      const yarnMat = new THREE.MeshStandardMaterial({
        color: color || '#e6788e',
        bumpMap: bump,
        bumpScale: 0.036,
        roughness: 0.95
      });
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), yarnMat);
      itemGroup.add(core);
      const wrapGeo = new THREE.TorusGeometry(0.052, 0.013, 7, 16);
      for (const [rx, ry, rz] of [[0.3, 0, 0], [1.2, 0.7, 0.4], [-0.8, 1.3, 0.9]]) {
        const ring = new THREE.Mesh(wrapGeo, yarnMat);
        ring.rotation.set(rx, ry, rz);
        itemGroup.add(ring);
      }
      const strandCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.04, -0.03, 0.02),
        new THREE.Vector3(0.085, -0.075, 0.035),
        new THREE.Vector3(0.055, -0.125, 0.01)
      ]);
      const strand = new THREE.Mesh(new THREE.TubeGeometry(strandCurve, 10, 0.0065, 6, false), yarnMat);
      itemGroup.add(strand);
    }

    itemGroup.scale.setScalar(spScale);
    this._tagPetMeshes(itemGroup);
    this.mouthItemMount.add(itemGroup);
    this._mouthCarryItemGroup = itemGroup;
  }

  // --- Sichtbare Krankheits-, Fieber-, Pflaster- & Zerzaust-Details ---

  _buildConditionAndGroomingDetails() {
    const bump = createFeltBumpMap();
    const sizeScale = clamp((this.speciesMeta.size || 0.45) / 0.48, 0.62, 1.24);

    // 1. Schnupfen-Detail ('sniffles'): deutlicher roter Nasenglanz + glitzerndes Tröpfchen + pastellblauer Kuschel-Erkältungsschal!
    this.sniffleDetailGroup = new THREE.Group();
    this.sniffleDetailGroup.name = 'ConditionSniffles';
    const nosePos = this.noseMesh
      ? this.noseMesh.position
      : new THREE.Vector3(0, this._noseBaseY, this.species === 'bird' ? 0.16 : 0.18);

    const redNoseMat = new THREE.MeshStandardMaterial({
      color: '#ff485c',
      emissive: '#d6283b',
      emissiveIntensity: 0.52,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.94
    });
    const noseRadius = (this.species === 'dog' ? 0.056 : this.species === 'hamster' ? 0.027 : 0.035) * 1.12;
    const redNose = new THREE.Mesh(new THREE.SphereGeometry(noseRadius, 12, 10), redNoseMat);
    redNose.scale.set(1.24, 0.92, 0.96);
    redNose.position.copy(nosePos);
    redNose.position.z += 0.007;

    const dropMat = new THREE.MeshPhysicalMaterial({
      color: '#dff6ff',
      emissive: '#78ccf5',
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.84,
      roughness: 0.06,
      clearcoat: 1.0
    });
    const drop = new THREE.Mesh(new THREE.SphereGeometry(noseRadius * 0.48, 8, 8), dropMat);
    drop.scale.set(0.84, 1.28, 0.84);
    drop.position.set(nosePos.x + noseRadius * 0.36, nosePos.y - noseRadius * 0.95, nosePos.z + 0.015);
    this.sniffleDetailGroup.add(redNose, drop);
    this.sniffleDetailGroup.visible = false;
    this.headPivot.add(this.sniffleDetailGroup);

    // 1b. Pastellblauer Kuschel-Erkältungsschal um den Hals (auch aus der 3-Etagen-Übersicht sofort erkennbar!)
    this.sniffleScarfGroup = new THREE.Group();
    this.sniffleScarfGroup.name = 'ConditionSnifflesScarf';
    const scarfMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture('#90c8f0', '#6faee0', false),
      bumpMap: bump,
      bumpScale: 0.032,
      emissive: '#3e7aa8',
      emissiveIntensity: 0.16,
      roughness: 0.9
    });
    const scarfStripeMat = new THREE.MeshStandardMaterial({
      color: '#fff5e0',
      bumpMap: bump,
      bumpScale: 0.024,
      roughness: 0.88
    });
    const scarfRadius = (this.species === 'bird' ? 0.105 : 0.148) * sizeScale;
    const scarfTube = 0.044 * sizeScale;
    const scarfRing = new THREE.Mesh(
      new THREE.TorusGeometry(scarfRadius, scarfTube, 10, 22),
      scarfMat
    );
    scarfRing.rotation.x = Math.PI / 2 + 0.28;
    scarfRing.position.set(0, 0.018 * sizeScale, -0.055 * sizeScale);
    this.sniffleScarfGroup.add(scarfRing);

    // Zwei weiche herabhängende Schal-Enden mit hellem Strickstreifen vorn an der Brust
    const tailMain = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036 * sizeScale, 0.135 * sizeScale, 6, 10),
      scarfMat
    );
    tailMain.scale.set(1.25, 1.0, 0.48);
    tailMain.position.set(0.055 * sizeScale, -0.068 * sizeScale, 0.088 * sizeScale);
    tailMain.rotation.set(-0.24, 0.18, 0.18);
    const tailStripeA = new THREE.Mesh(
      new THREE.BoxGeometry(0.088 * sizeScale, 0.02 * sizeScale, 0.036 * sizeScale),
      scarfStripeMat
    );
    tailStripeA.position.set(0.068 * sizeScale, -0.115 * sizeScale, 0.098 * sizeScale);
    tailStripeA.rotation.set(-0.24, 0.18, 0.18);

    const tailSide = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.03 * sizeScale, 0.095 * sizeScale, 6, 10),
      scarfMat
    );
    tailSide.scale.set(1.18, 1.0, 0.45);
    tailSide.position.set(-0.048 * sizeScale, -0.052 * sizeScale, 0.082 * sizeScale);
    tailSide.rotation.set(-0.2, -0.16, -0.22);
    const tailStripeB = new THREE.Mesh(
      new THREE.BoxGeometry(0.072 * sizeScale, 0.018 * sizeScale, 0.032 * sizeScale),
      scarfStripeMat
    );
    tailStripeB.position.set(-0.058 * sizeScale, -0.088 * sizeScale, 0.09 * sizeScale);
    tailStripeB.rotation.set(-0.2, -0.16, -0.22);

    this.sniffleScarfGroup.add(tailMain, tailStripeA, tailSide, tailStripeB);
    this.sniffleScarfGroup.visible = false;
    this.neckAccessoryMount.add(this.sniffleScarfGroup);

    // 2. Pfoten-Splitter-Detail ('pawSplinter'): größeres, sofort erkennbares weißes Pfoten-Pflaster mit rotem Kreuz!
    const pawHost = this.legs.fr?.lower || this.legs.fr;
    if (pawHost) {
      this.pawBandageGroup = new THREE.Group();
      this.pawBandageGroup.name = 'ConditionPawBandage';
      const wrapR =
        (this.species === 'dog'
          ? 0.066
          : this.species === 'hamster'
            ? 0.032
            : this.species === 'bird'
              ? 0.025
              : 0.052) * 1.24;
      const wrapY =
        this.species === 'dog'
          ? -0.075
          : this.species === 'hamster' || this.species === 'bird'
            ? -0.024
            : -0.052;
      const bandageMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#f5efe6',
        emissiveIntensity: 0.18,
        bumpMap: bump,
        bumpScale: 0.018,
        roughness: 0.78
      });
      const crossMat = new THREE.MeshStandardMaterial({
        color: '#e63946',
        emissive: '#a81c28',
        emissiveIntensity: 0.34,
        roughness: 0.45
      });
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(wrapR * 1.08, wrapR * 1.06, wrapR * 1.48, 14),
        bandageMat
      );
      wrap.position.set(0, wrapY, 0.004);
      // Rotes Kreuz vorn (+Z) UND seitlich (+X), damit es aus jedem Winkel sofort lesbar ist!
      const crossHFront = new THREE.Mesh(
        new THREE.BoxGeometry(wrapR * 0.86, wrapR * 0.28, wrapR * 0.18),
        crossMat
      );
      crossHFront.position.set(0, wrapY, wrapR * 1.06);
      const crossVFront = new THREE.Mesh(
        new THREE.BoxGeometry(wrapR * 0.28, wrapR * 0.86, wrapR * 0.18),
        crossMat
      );
      crossVFront.position.set(0, wrapY, wrapR * 1.06);

      const crossHSide = new THREE.Mesh(
        new THREE.BoxGeometry(wrapR * 0.18, wrapR * 0.28, wrapR * 0.86),
        crossMat
      );
      crossHSide.position.set(wrapR * 1.06, wrapY, 0.004);
      const crossVSide = new THREE.Mesh(
        new THREE.BoxGeometry(wrapR * 0.18, wrapR * 0.86, wrapR * 0.28),
        crossMat
      );
      crossVSide.position.set(wrapR * 1.06, wrapY, 0.004);

      this.pawBandageGroup.add(wrap, crossHFront, crossVFront, crossHSide, crossVSide);
      this.pawBandageGroup.visible = false;
      pawHost.add(this.pawBandageGroup);
    }

    // 3. Bauchweh-/Fieber-Detail ('tummyAche'): klares hellblaues Kühl-Stirnpflaster (auch aus der Ferne gut sichtbar!)
    this.tummyFeverGroup = new THREE.Group();
    this.tummyFeverGroup.name = 'ConditionTummyFever';
    const patchY = this.species === 'dog' ? 0.148 : this.species === 'hamster' ? 0.078 : this.species === 'bird' ? 0.072 : 0.118;
    const patchZ = this.species === 'dog' ? 0.182 : this.species === 'hamster' ? 0.11 : this.species === 'bird' ? 0.092 : 0.174;
    const patchW = (this.species === 'dog' ? 0.138 : this.species === 'hamster' || this.species === 'bird' ? 0.082 : 0.122) * 1.24;
    const patchMat = new THREE.MeshStandardMaterial({
      color: '#8ad8ff',
      emissive: '#3caee8',
      emissiveIntensity: 0.34,
      roughness: 0.36
    });
    const patchBorderMat = new THREE.MeshStandardMaterial({
      color: '#eef9ff',
      emissive: '#b5e7ff',
      emissiveIntensity: 0.22,
      roughness: 0.45
    });
    const patchBacking = new THREE.Mesh(
      new THREE.BoxGeometry(patchW * 1.12, patchW * 0.54, 0.016),
      patchBorderMat
    );
    patchBacking.position.set(0, patchY, patchZ - 0.003);
    patchBacking.rotation.x = -0.32;
    patchBacking.rotation.z = 0.07;

    const feverPatch = new THREE.Mesh(
      new THREE.BoxGeometry(patchW, patchW * 0.44, 0.022),
      patchMat
    );
    feverPatch.position.set(0, patchY, patchZ + 0.002);
    feverPatch.rotation.x = -0.32;
    feverPatch.rotation.z = 0.07;

    this.tummyFeverGroup.add(patchBacking, feverPatch);
    this.tummyFeverGroup.visible = false;
    this.headPivot.add(this.tummyFeverGroup);

    // 4. Klar sichtbare zerzauste Fell-Strähnchen bei ungepflegtem Fell (grooming < 0.25, sofort weg beim Bürsten!)
    const backTufts = new THREE.Group();
    backTufts.name = 'ScruffyBackTufts';
    const headTufts = new THREE.Group();
    headTufts.name = 'ScruffyHeadTufts';
    const tuftScale = (this.species === 'dog' ? 1.22 : this.species === 'hamster' || this.species === 'bird' ? 0.78 : 1.05) * 1.22;
    const tuftGeo = new THREE.ConeGeometry(0.025 * tuftScale, 0.092 * tuftScale, 6);

    const backSpecs = [
      [0.045, 0.155, -0.02, 0.26, 0, -0.48],
      [-0.065, 0.148, 0.03, -0.22, 0, 0.56],
      [0.012, 0.16, -0.08, -0.44, 0, -0.2],
      [-0.128, 0.062, -0.04, 0.16, 0, 1.18],
      [0.125, 0.068, 0.02, -0.14, 0, -1.16],
      [0.0, 0.156, 0.065, 0.36, 0, 0.18]
    ];
    for (let i = 0; i < backSpecs.length; i++) {
      const [tx, ty, tz, rx, ry, rz] = backSpecs[i];
      const tuftMat = i % 3 === 0 ? this.mats.stripe : i % 2 === 0 ? this.mats.coatPlain : this.mats.secondary;
      const tuft = new THREE.Mesh(tuftGeo, tuftMat);
      tuft.position.set(tx * (tuftScale / 1.22), ty * (tuftScale / 1.22), tz * (tuftScale / 1.22));
      tuft.rotation.set(rx, ry, rz);
      backTufts.add(tuft);
    }

    const headSpecs = [
      [-0.04, 0.175, 0.04, 0.28, 0, 0.46],
      [0.048, 0.168, 0.02, 0.18, 0, -0.62],
      [0.0, 0.182, -0.015, -0.32, 0, 0.12]
    ];
    for (let i = 0; i < headSpecs.length; i++) {
      const [tx, ty, tz, rx, ry, rz] = headSpecs[i];
      const tuftMat = i % 2 === 0 ? this.mats.stripe : this.mats.secondary;
      const tuft = new THREE.Mesh(tuftGeo, tuftMat);
      tuft.position.set(tx * (tuftScale / 1.22), ty * (tuftScale / 1.22), tz * (tuftScale / 1.22));
      tuft.rotation.set(rx, ry, rz);
      headTufts.add(tuft);
    }

    backTufts.visible = false;
    headTufts.visible = false;
    this.spineMid.add(backTufts);
    this.headPivot.add(headTufts);
    this._scruffyTuftGroups = [backTufts, headTufts];
  }

  // --- Sichtbare 3D-Accessoires ---

  setAccessory(accId) {
    return setPetAccessory(this, accId);
  }

  // --- Zustands-Auflösung ---

  _resolveState(petState) {
    if (!petState) {
      return {
        mode: 'idle',
        gait: null,
        speed: 0,
        flyHeight: 0,
        tailMood: null,
        earMood: null,
        clawsOut: false,
        pupilScale: null,
        stateProgress: null
      };
    }
    if (typeof petState === 'string') {
      return {
        mode: petState.toLowerCase(),
        gait: null,
        speed: 0,
        flyHeight: 0,
        tailMood: null,
        earMood: null,
        clawsOut: false,
        pupilScale: null,
        stateProgress: null
      };
    }
    const raw = String(petState.state || petState.action || petState.mode || 'idle').toLowerCase();
    const gait = typeof petState.gait === 'string' ? petState.gait.toLowerCase() : null;
    const speed =
      petState.speed !== undefined
        ? finiteOr(Number(petState.speed), 0)
        : Math.hypot(finiteOr(petState.vx, 0), finiteOr(petState.vz, 0));
    const flyHeight = finiteOr(Number(petState.flyHeight ?? petState.altitude ?? 0), 0);
    const tailMood = typeof petState.tailMood === 'string' ? petState.tailMood : null;
    const earMood = typeof petState.earMood === 'string' ? petState.earMood : null;
    const clawsOut = Boolean(petState.clawsOut);
    const pupilScale =
      typeof petState.pupilScale === 'number' && Number.isFinite(petState.pupilScale)
        ? clamp(petState.pupilScale, 0.65, 1.55)
        : null;
    const stateProgress =
      typeof petState.stateProgress === 'number' && Number.isFinite(petState.stateProgress)
        ? clamp(petState.stateProgress, 0, 1)
        : null;
    return { mode: raw, gait, speed, flyHeight, tailMood, earMood, clawsOut, pupilScale, stateProgress };
  }

  // --- 5-Segment-Schwanzkurve anwenden ---

  _updateTail(t, smooth, tailMood, isSleep, isCuddle, isBelly, isFly) {
    if (!this.tailPivot) return;

    // Singvogel: gefächerte Schwanzfedern
    if (this.species === 'bird') {
      const fanSpread = isFly
        ? 1.55
        : tailMood === 'sing'
          ? 1.85
          : tailMood === 'hectic' || tailMood === 'puffed' || tailMood === 'whip' || tailMood === 'wagFast'
            ? 1.68
            : tailMood === 'sheepish'
              ? 0.78
              : tailMood === 'happy' || tailMood === 'questionMark'
                ? 1.25
                : 1.0;
      const wagFreq =
        tailMood === 'hectic'
          ? 18.0
          : tailMood === 'sing'
            ? 7.5
            : tailMood === 'wagFast' || tailMood === 'whip'
              ? 12.0
              : tailMood === 'sheepish'
                ? 3.2
                : 2.5;
      const wagAmp =
        tailMood === 'hectic'
          ? 0.30
          : tailMood === 'sing'
            ? 0.16
            : tailMood === 'wagFast' || tailMood === 'whip'
              ? 0.24
              : tailMood === 'sheepish'
                ? 0.04
                : 0.08;
      const pitch = isFly
        ? this._tailBaseRotX - 0.14 + Math.sin(t * 6.5) * 0.1
        : tailMood === 'sing'
          ? this._tailBaseRotX - 0.2 + Math.sin(t * 8.5) * 0.14
          : tailMood === 'sheepish'
            ? this._tailBaseRotX + 0.28
            : this._tailBaseRotX + Math.sin(t * 3.0) * 0.08;
      this.tailPivot.rotation.x = lerp(this.tailPivot.rotation.x, pitch, smooth);
      this.tailPivot.rotation.z = lerp(this.tailPivot.rotation.z, Math.sin(t * wagFreq) * wagAmp, smooth);
      for (const f of this.tailFeathers) {
        const base = f.userData.baseAngle || 0;
        f.rotation.y = lerp(f.rotation.y, base * fanSpread, smooth);
      }
      return;
    }

    // Kaninchen & Hamster: süßes Puschel-/Stummelschwänzchen
    if (this.tailSegments.length === 0) {
      const wagSpeed =
        tailMood === 'hectic'
          ? 20.0
          : tailMood === 'wagFast' || tailMood === 'whip'
            ? 14
            : tailMood === 'sheepish'
              ? 3.4
              : 4.5;
      const wagAmp = isSleep
        ? 0.03
        : tailMood === 'hectic'
          ? 0.34
          : tailMood === 'wagFast' || tailMood === 'whip'
            ? 0.28
            : tailMood === 'twitchTip'
              ? 0.25
              : tailMood === 'sheepish'
                ? 0.045
                : 0.14;
      this.tailPivot.rotation.z = lerp(this.tailPivot.rotation.z, Math.sin(t * wagSpeed) * wagAmp, smooth);
      this.tailPivot.rotation.x = lerp(
        this.tailPivot.rotation.x,
        isSleep ? 0.2 : tailMood === 'sheepish' ? 0.28 : 0,
        smooth
      );
      return;
    }

    // Katze & Hund: echte 5-Segment-3D-Kurve!
    const mood = String(tailMood || 'relaxed').toLowerCase();
    // Ziel-Winkel [rx, ry, rz] je Segment (0..4)
    const segRx = [0, 0, 0, 0, 0];
    const segRy = [0, 0, 0, 0, 0];
    const segRz = [0, 0, 0, 0, 0];
    let targetPuff = 1.0;
    let pivotX = this._tailBaseRotX;
    let pivotY = 0;
    let pivotZ = 0;

    if (isSleep || mood === 'sleepwrap') {
      // Eng um die Schlafkugel gewickelt!
      pivotX = -1.42;
      pivotY = 0.25;
      pivotZ = 0.48;
      for (let i = 0; i < 5; i++) {
        segRx[i] = i === 0 ? 0.1 : 0.08;
        segRy[i] = 0.12;
        segRz[i] = 0.34 + i * 0.04 + Math.sin(t * 1.45) * 0.015;
      }
    } else if (isCuddle) {
      pivotX = -1.24;
      pivotZ = 0.34;
      for (let i = 0; i < 5; i++) {
        segRx[i] = 0.08;
        segRz[i] = 0.26 + Math.sin(t * 1.9 - i * 0.4) * 0.04;
      }
    } else if (mood === 'questionmark') {
      // Steil hochgestellt + niedlicher Fragezeichen-Haken an der Spitze!
      pivotX = -0.16;
      const rxCurve = [0.02, 0.12, 0.34, 0.56, 0.58];
      for (let i = 0; i < 5; i++) {
        segRx[i] = rxCurve[i];
        segRz[i] = Math.sin(t * 2.5 - i * 0.45) * (0.045 + i * 0.018);
      }
    } else if (mood === 'puffed') {
      // Gestellter, buschig aufgeplusterter Flaschenbürsten-Schwanz!
      pivotX = -0.2;
      targetPuff = 1.44;
      const rxCurve = [-0.08, -0.14, -0.18, -0.22, -0.16];
      for (let i = 0; i < 5; i++) {
        segRx[i] = rxCurve[i];
        segRz[i] = Math.sin(t * 20.0 + i * 1.1) * 0.032;
      }
    } else if (mood === 'twitchtip') {
      // Tief & ruhig gehalten, NUR die letzten 2 Segmente zucken nervös (Jagdfieber!)
      pivotX = -1.32;
      const rxCurve = [-0.08, 0.04, 0.12, 0.14, 0.12];
      const twitchBurst = Math.sin(t * 12.5) * Math.pow(Math.max(0, Math.sin(t * 2.1)), 1.5);
      for (let i = 0; i < 5; i++) {
        segRx[i] = rxCurve[i];
        segRz[i] = i >= 3 ? twitchBurst * (i === 3 ? 0.34 : 0.56) : Math.sin(t * 1.6) * 0.02;
      }
    } else if (mood === 'whip') {
      // Kraftvolles Peitschen hin und her (Genervt / Warnung!)
      pivotX = -1.12;
      const whipBase = Math.sin(t * 8.2);
      for (let i = 0; i < 5; i++) {
        const wave = Math.sin(t * 8.2 - i * 0.52);
        segRx[i] = -0.05 + Math.abs(wave) * 0.14;
        segRz[i] = wave * (0.24 + i * 0.13);
      }
      pivotZ = whipBase * 0.18;
    } else if (mood === 'wagfast') {
      // Fröhliches schnelles Hunde-Wedeln über alle 5 Segmente!
      pivotX = -0.44;
      for (let i = 0; i < 5; i++) {
        const wave = Math.sin(t * 14.0 - i * 0.34);
        segRx[i] = 0.09 + i * 0.03;
        segRz[i] = wave * (0.28 + i * 0.09);
      }
      pivotZ = Math.sin(t * 14.0) * 0.22;
    } else if (mood === 'wagslow') {
      // Warmes gemütliches Hunde-Wedeln
      pivotX = -0.68;
      for (let i = 0; i < 5; i++) {
        const wave = Math.sin(t * 5.8 - i * 0.38);
        segRx[i] = 0.08 + i * 0.025;
        segRz[i] = wave * (0.18 + i * 0.07);
      }
      pivotZ = Math.sin(t * 5.8) * 0.14;
    } else if (mood === 'hectic') {
      // Schnelle, hektische Schwanzbewegungen beim frechen Bellen / Fauchen!
      const isDog = this.species === 'dog';
      pivotX = isDog ? -0.26 : -0.88;
      targetPuff = isDog ? 1.18 : 1.38;
      const freq = isDog ? 20.5 : 14.5;
      for (let i = 0; i < 5; i++) {
        const wave = Math.sin(t * freq - i * 0.42);
        segRx[i] = isDog ? 0.06 + i * 0.02 : -0.06 + Math.abs(wave) * 0.14;
        segRz[i] = wave * (0.26 + i * (isDog ? 0.11 : 0.14));
      }
      pivotZ = Math.sin(t * freq) * 0.24;
    } else if (mood === 'sheepish') {
      // Tief zwischen die Beine eingezogen und nur an der Spitze ganz zaghaft wippend!
      pivotX = -2.06;
      for (let i = 0; i < 5; i++) {
        segRx[i] = 0.34 + i * 0.045;
        segRz[i] = Math.sin(t * 3.4 - i * 0.42) * (0.012 + i * 0.022);
      }
      pivotZ = Math.sin(t * 3.4) * 0.025;
    } else if (mood === 'carriedcurl') {
      // Beim Hochnehmen gemütlich leicht eingekringelter, sanft pendelnder Schwanz!
      pivotX = -1.68;
      pivotZ = Math.sin(t * 2.8) * 0.18;
      for (let i = 0; i < 5; i++) {
        segRx[i] = 0.24 + i * 0.06;
        segRz[i] = Math.sin(t * 2.8 - i * 0.4) * (0.09 + i * 0.035);
      }
    } else if (mood === 'droopy') {
      // Matt & hängend bei Krankheit / Trägheit
      pivotX = -1.72;
      for (let i = 0; i < 5; i++) {
        segRx[i] = 0.18 + i * 0.03;
        segRz[i] = Math.sin(t * 1.4 - i * 0.35) * (0.025 + i * 0.012);
      }
    } else if (mood === 'tucked') {
      // Eingezogen nach unten unter den Körper
      pivotX = -2.02;
      for (let i = 0; i < 5; i++) {
        segRx[i] = 0.36 + i * 0.04;
        segRz[i] = Math.sin(t * 2.0) * 0.02;
      }
    } else if (mood === 'happy') {
      // Hoch & freundlich geschwungen
      pivotX = -0.36;
      const rxCurve = [0.06, 0.14, 0.18, 0.2, 0.16];
      for (let i = 0; i < 5; i++) {
        segRx[i] = rxCurve[i];
        segRz[i] = Math.sin(t * 3.8 - i * 0.48) * (0.11 + i * 0.045);
      }
    } else {
      // 'relaxed': sanfte natürliche S-Kurve
      pivotX = isBelly ? -0.95 : -1.04;
      const rxCurve = [-0.14, 0.06, 0.16, 0.22, 0.18];
      const waveSpeed = isBelly ? 6.5 : 2.2;
      const waveMult = isBelly ? 0.18 : 0.065;
      for (let i = 0; i < 5; i++) {
        segRx[i] = rxCurve[i];
        segRz[i] = Math.sin(t * waveSpeed - i * 0.55) * (waveMult + i * 0.032);
      }
    }

    this.tailPivot.rotation.x = lerp(this.tailPivot.rotation.x, pivotX, smooth);
    this.tailPivot.rotation.y = lerp(this.tailPivot.rotation.y, pivotY, smooth);
    this.tailPivot.rotation.z = lerp(this.tailPivot.rotation.z, pivotZ, smooth);

    for (let i = 0; i < this.tailSegments.length; i++) {
      const seg = this.tailSegments[i];
      seg.rotation.x = lerp(seg.rotation.x, segRx[i], smooth);
      seg.rotation.y = lerp(seg.rotation.y, segRy[i], smooth);
      seg.rotation.z = lerp(seg.rotation.z, segRz[i], smooth);
    }

    // Aufplustern bei Schreck / Katzenbuckel
    this._tailPuff = lerp(this._tailPuff, targetPuff, smooth * 0.9);
    for (const m of this.tailSegmentMeshes) {
      m.scale.set(this._tailPuff, 1, this._tailPuff);
    }
  }

  // --- Ohren-Stimmungen anwenden ---

  _updateEars(t, smooth, earMood, earBounce) {
    if (!this.earL || !this.earR) return;

    const mood = String(earMood || 'relaxed').toLowerCase();
    const twitch = Math.sin(t * 1.9) > 0.975 ? 0.16 : 0;

    let lx = this._earBaseRot.lx;
    let ly = this._earBaseRot.ly;
    let lz = this._earBaseRot.lz;
    let rx = this._earBaseRot.rx;
    let ry = this._earBaseRot.ry;
    let rz = this._earBaseRot.rz;

    if (this.species === 'dog') {
      // Schlappohren: nach vorne spitzen, seitlich abstellen oder anlegen
      if (mood === 'forward') {
        lx += 0.22;
        rx += 0.22;
        lz -= 0.16;
        rz += 0.16;
      } else if (mood === 'curious') {
        lx += 0.18;
        lz -= 0.22;
        rz += 0.05;
      } else if (mood === 'airplane') {
        lz -= 0.45;
        rz += 0.45;
        lx -= 0.25;
        rx -= 0.25;
      } else if (mood === 'back') {
        lx -= 0.36;
        rx -= 0.36;
        lz += 0.15;
        rz -= 0.15;
      } else if (mood === 'sheepish') {
        lx -= 0.34;
        rx -= 0.34;
        lz += 0.24;
        rz -= 0.24;
      } else if (mood === 'droopy') {
        lx -= 0.22;
        rx -= 0.22;
        lz += 0.34;
        rz -= 0.34;
      }
      lz -= earBounce;
      rz += earBounce;
      lx += earBounce * 0.42;
      rx += earBounce * 0.42;
    } else if (this.species === 'rabbit' && this._isLopRabbit) {
      if (mood === 'forward') {
        lx += 0.22;
        rx += 0.22;
      } else if (mood === 'airplane') {
        lz -= 0.32;
        rz += 0.32;
      } else if (mood === 'back') {
        lx -= 0.32;
        rx -= 0.32;
      } else if (mood === 'sheepish') {
        lx -= 0.28;
        rx -= 0.28;
        lz += 0.14;
        rz -= 0.14;
      } else if (mood === 'droopy') {
        lx -= 0.2;
        rx -= 0.2;
        lz += 0.22;
        rz -= 0.22;
      }
      lz -= earBounce * 0.7;
      rz += earBounce * 0.7;
    } else if (this.species === 'rabbit') {
      // Lange stehende Hasenohren
      if (mood === 'forward') {
        lx += 0.34;
        rx += 0.34;
      } else if (mood === 'curious') {
        lx += 0.26;
        rx -= 0.12;
        lz -= 0.08;
        rz -= 0.14;
      } else if (mood === 'airplane') {
        lz += 0.72;
        rz -= 0.72;
        lx -= 0.35;
        rx -= 0.35;
      } else if (mood === 'back') {
        lx -= 0.85;
        rx -= 0.85;
      } else if (mood === 'sheepish') {
        lx -= 0.78;
        rx -= 0.78;
        lz += 0.28;
        rz -= 0.28;
      } else if (mood === 'droopy') {
        lx -= 0.64;
        rx -= 0.64;
        lz += 0.56;
        rz -= 0.56;
      }
      lx -= earBounce;
      rx -= earBounce + twitch;
    } else if (this.species === 'hamster') {
      if (mood === 'forward') {
        lx += 0.18;
        rx += 0.18;
      } else if (mood === 'airplane' || mood === 'back' || mood === 'sheepish' || mood === 'droopy') {
        lx -= 0.3;
        rx -= 0.3;
        lz += 0.28;
        rz -= 0.28;
      }
      lx -= earBounce * 0.5;
      rx -= earBounce * 0.5 + twitch * 0.5;
    } else {
      // Katze: hochexpressive spitze Ohren!
      if (mood === 'forward') {
        lx += 0.22;
        rx += 0.22;
        lz -= 0.08;
        rz += 0.08;
      } else if (mood === 'curious') {
        lx += 0.16;
        rx += 0.04;
        ly = 0.18;
        ry = -0.1;
        lz -= 0.06;
        rz -= 0.06;
      } else if (mood === 'airplane') {
        // Ikonische Flugzeug-Ohren: flach seitlich & leicht nach hinten!
        lz += 0.82;
        rz -= 0.82;
        lx -= 0.28;
        rx -= 0.28;
        ly = -0.32;
        ry = 0.32;
      } else if (mood === 'back') {
        // Angelegt bei Galopp / Schreck / Katzenbuckel
        lx -= 0.65;
        rx -= 0.65;
        lz += 0.48;
        rz -= 0.48;
        ly = -0.4;
        ry = 0.4;
      } else if (mood === 'sheepish') {
        // Flach & schüchtern seitlich-nach-hinten angelegt ("Tut mir leid!")
        lx -= 0.56;
        rx -= 0.56;
        lz += 0.72;
        rz -= 0.72;
        ly = -0.34;
        ry = 0.34;
      } else if (mood === 'droopy') {
        // Sichtbar hängende, matte Ohren bei Krankheit oder gedrückter Stimmung
        lx -= 0.32;
        rx -= 0.32;
        lz += 0.64;
        rz -= 0.64;
        ly = -0.18;
        ry = 0.18;
      }
      lx -= earBounce;
      rx -= earBounce + twitch;
    }

    this.earL.rotation.x = lerp(this.earL.rotation.x, lx, smooth);
    this.earL.rotation.y = lerp(this.earL.rotation.y, ly, smooth);
    this.earL.rotation.z = lerp(this.earL.rotation.z, lz, smooth);
    this.earR.rotation.x = lerp(this.earR.rotation.x, rx, smooth);
    this.earR.rotation.y = lerp(this.earR.rotation.y, ry, smooth);
    this.earR.rotation.z = lerp(this.earR.rotation.z, rz, smooth);
  }

  // --- Lebendige Haupt-Animation ---

  update(dt = 0.016, time = 0, petState = null, lookTarget = null) {
    const safeDt = Number.isFinite(dt) ? clamp(dt, 0.001, 0.08) : 0.016;
    const safeTime = Number.isFinite(time) ? time : 0;
    const smooth = 1 - Math.exp(-10.5 * safeDt);
    const t = safeTime + this._phase;

    let jumpOffset = 0;

    // Weltposition, Blickrichtung & optionales Accessoire-Sync
    if (petState && typeof petState === 'object') {
      if (typeof petState.x === 'number' && Number.isFinite(petState.x) &&
          typeof petState.z === 'number' && Number.isFinite(petState.z)) {
        jumpOffset = finiteOr(petState.jumpY, 0);
        const baseY = finiteOr(petState.y, 0);
        this.group.position.set(petState.x, baseY + jumpOffset, petState.z);
      }
      if (typeof petState.yaw === 'number' && Number.isFinite(petState.yaw)) {
        this.group.rotation.y = petState.yaw;
      }
      if (petState.accessory !== undefined && petState.accessory !== this.currentAccessory) {
        this.setAccessory(petState.accessory);
      }
    }

    // Leicht größere, super-knuddelige Puppenhaus-Proportionen
    if (this.group.scale.x !== 1.24) {
      this.group.scale.setScalar(1.24);
    }

    const {
      mode,
      gait,
      speed,
      flyHeight,
      tailMood: explicitTailMood,
      earMood: explicitEarMood,
      clawsOut,
      pupilScale: explicitPupilScale,
      stateProgress
    } = this._resolveState(petState);

    // Alle unterstützten Verhaltens-States klassifizieren
    const isCarried = mode === 'carried' || mode === 'pickup' || mode === 'scruff' || mode === 'held';
    const isTrickSit = mode === 'tricksit' || mode === 'trick_sit';
    const isTrickPaw = mode === 'trickpaw' || mode === 'trick_paw';
    const isTrickSpin = mode === 'trickspin' || mode === 'trick_spin';
    const isTrickBow = mode === 'trickbow' || mode === 'trick_bow';
    const isTrickJump = mode === 'trickjump' || mode === 'trick_jump';
    const isTrickRoll = mode === 'trickroll' || mode === 'trick_roll';
    const isAnyTrick = isTrickSit || isTrickPaw || isTrickSpin || isTrickBow || isTrickJump || isTrickRoll;
    const activeTrickName = isTrickSit ? 'trickSit'
      : isTrickPaw ? 'trickPaw'
      : isTrickSpin ? 'trickSpin'
      : isTrickBow ? 'trickBow'
      : isTrickJump ? 'trickJump'
      : isTrickRoll ? 'trickRoll'
      : null;
    if (activeTrickName !== this._trickMode) {
      this._trickMode = activeTrickName;
      this._trickElapsed = 0;
    } else if (activeTrickName) {
      this._trickElapsed += safeDt;
    }

    const isSleep = !isCarried && !isAnyTrick && (mode.includes('sleep') || mode === 'nap' || mode === 'rest' || mode === 'resting');
    const isCuddle = mode === 'cuddle' || mode === 'cuddling';
    const isPetted = mode === 'petted' || mode === 'purr' || mode === 'brush' || mode === 'brushed';
    const isSubmit = mode === 'submit' || mode === 'submissive';
    const isBelly = isSubmit || mode === 'belly' || mode === 'bellyrub' || mode === 'roll';
    const isArchBack = mode === 'archback' || mode === 'arch' || mode === 'hiss';
    const isGroggy = mode === 'groggy' || mode === 'startled' || mode === 'woken' || mode === 'drowsy';
    const isWallReach = mode === 'wallreach' || mode === 'reachwall' || mode === 'wallpounce' || mode === 'walllaser';
    const isBinky = mode === 'binky' || mode === 'happyjump' || mode === 'joyhop';
    const isStandUp = mode === 'standup' || mode === 'periscope' || mode === 'meerkat' || mode === 'maennchen';
    const isShakeOff = mode === 'shakeoff' || mode === 'shake' || mode === 'wetshake';
    const isSing = mode === 'sing' || mode === 'singing' || mode === 'chirp' || mode === 'trill';
    const isStretch = mode === 'stretch' || mode === 'stretching' || mode === 'wakeup';
    const isRub = mode === 'rub' || mode === 'rubbing' || mode === 'bunt';
    const isGroom = mode === 'groom' || mode === 'grooming' || mode === 'wash';
    const isMutualGroom = mode === 'mutualgroom' || mode === 'groompartner';
    const isScratch = mode === 'scratch' || mode === 'scratching';
    const isToilet = mode === 'toilet' || mode === 'litter' || mode === 'litterbox';
    const isPlayBow = mode === 'playbow' || mode === 'bow';
    const isPawWarning = mode === 'pawwarning' || mode === 'paw_warning';
    const isPawTap = isPawWarning || mode === 'pawtap' || mode === 'warn' || mode === 'warning' || mode === 'swat';
    const isFetchReturn = mode === 'fetchreturn' || mode === 'fetch_return' || mode === 'returnball';
    const isSniffTrail = mode === 'snifftrail' || mode === 'sniff_trail' || mode === 'track';
    const isSitWait = mode === 'sitwait' || mode === 'sit_wait' || mode === 'sit';
    const isGuardWatch = mode === 'guardwatch' || mode === 'guard_watch' || mode === 'bark' || mode === 'alert';
    const isSheepish = mode === 'sheepish' || mode === 'guilty' || mode === 'sorry' || mode === 'scolded';
    const isAngryBark = mode === 'angrybark' || mode === 'angry_bark' || mode === 'scoldbark' || mode === 'defiantbark';
    const isThump = mode === 'thump' || mode === 'footthump' || mode === 'stomp';
    const isNoseGreet = mode === 'nosegreet' || mode === 'socialgreet' || mode === 'greet' || mode === 'sniff';
    const kickLeg = Boolean(petState && typeof petState === 'object' && petState.kickLeg);
    const carryingBall = Boolean(petState && typeof petState === 'object' && petState.carryingBall);
    const carryingItem = petState && typeof petState === 'object' ? (petState.carryingItem || null) : null;
    const mind = petState && typeof petState === 'object' ? (petState.mind || null) : null;
    const rawCondition = petState && typeof petState === 'object'
      ? (petState.condition ?? mind?.condition ?? null)
      : null;
    const condition = typeof rawCondition === 'string'
      ? rawCondition
      : (rawCondition && typeof rawCondition === 'object'
        ? (rawCondition.id || rawCondition.type || rawCondition.kind || null)
        : null);
    const isLethargic = Boolean(petState && typeof petState === 'object' && (petState.isLethargic || mind?.isLethargic));
    const readNeed = (key, fallback) => {
      if (typeof mind?.needs?.[key] === 'number' && Number.isFinite(mind.needs[key])) return mind.needs[key];
      if (typeof mind?.[key] === 'number' && Number.isFinite(mind[key])) return mind[key];
      if (typeof petState?.[key] === 'number' && Number.isFinite(petState[key])) return petState[key];
      return fallback;
    };
    const moodVal = readNeed('mood', 1);
    const groomingVal = readNeed('grooming', 1);
    const energyVal = readNeed('energy', 1);
    const thirstVal = readNeed('thirst', 0);
    const hungerVal = readNeed('hunger', 0);
    const isVeryTired = energyVal < 0.25 && !isSleep && !isCarried && !isAnyTrick;
    const isVeryThirsty = thirstVal > 0.72 && !isSleep && !isCarried && !isAnyTrick;
    const isVeryHungry = hungerVal > 0.72 && !isSleep && !isCarried && !isAnyTrick;
    const isUnwell = Boolean(condition) || isLethargic || moodVal < 0.30;
    const unwellWalkMult = isUnwell ? 0.58 : isVeryTired ? 0.74 : 1.0;
    const isStalk =
      mode === 'stalk' || mode === 'stalking' || mode === 'sneak' || mode === 'pounceprep' || gait === 'stalk';
    const isHiding = mode === 'hiding' || mode === 'hide';
    const isScurry = mode === 'scurry' || mode === 'scurrying' || gait === 'scurry';
    const isDrink = mode === 'drink' || mode === 'drinking';
    const isEat = mode === 'eat' || mode === 'eating' || mode === 'treat';
    const isDig = mode === 'dig' || mode === 'digging';
    const isClimb = mode === 'climb' || mode === 'climbing';
    const isJump = mode === 'jump' || mode === 'jumping' || mode === 'leap' || mode === 'pounce';
    const isStairs = mode === 'stairs' || mode === 'stair';
    const isStrut = mode === 'strut' || mode === 'strutting' || mode === 'proud';
    const isWatchTv = mode === 'watchtv' || mode === 'watch';
    const isPlayObject = mode === 'playobject';
    const isKnead = mode === 'knead' || mode === 'kneading' || mode === 'biscuits';
    const isTailChase = mode === 'tailchase' || mode === 'chasetail' || mode === 'spin';
    const isRequestPlayer =
      mode === 'requestplayer' || mode === 'request' || mode === 'callplayer' || mode === 'beckon';
    const isZoomies = mode === 'zoomies' || mode === 'zoomie' || mode === 'sprint' || gait === 'zoomies';
    const isGallop =
      mode === 'gallop' ||
      mode === 'galloping' ||
      gait === 'gallop' ||
      gait === 'run' ||
      isZoomies ||
      mode === 'run' ||
      mode === 'running' ||
      mode === 'chase' ||
      mode === 'chasing' ||
      mode === 'chasetoy' ||
      mode === 'chasebutterfly' ||
      mode === 'socialplay' ||
      mode === 'play' ||
      mode === 'playing';
    const isFly =
      this.species === 'bird' &&
      (mode === 'fly' || mode === 'flying' || flyHeight > 0.06 || isZoomies || (isGallop && speed > 1.5));
    const isWalk =
      !isCarried && !isAnyTrick && !isSleep && !isCuddle && !isPetted && !isBelly && !isArchBack && !isGroggy && !isWallReach &&
      !isBinky && !isStandUp && !isShakeOff && !isSing && !isStretch &&
      !isRub && !isGroom && !isMutualGroom && !isScratch && !isToilet && !isPlayBow &&
      !isPawTap && !isFetchReturn && !isSniffTrail && !isSitWait && !isGuardWatch && !isSheepish && !isAngryBark && !isThump &&
      !isNoseGreet && !isStalk && !isHiding && !isEat && !isDrink && !isDig &&
      !isJump && !isClimb && !isFly && !isWatchTv && !isPlayObject &&
      !isKnead && !isTailChase && !isRequestPlayer && !isStairs &&
      (isScurry || isGallop || isStrut || mode === 'walk' || mode === 'walking' ||
       mode === 'wander' || mode === 'explore' || mode === 'moving' || mode === 'goto' || speed > 0.08);

    // Zielwerte für Root
    let targetY = 0;
    let targetPitch = 0;
    let targetRoll = 0;
    let targetSX = 1;
    let targetSY = 1;
    let targetSZ = 1;

    // Zielwerte für 3-Segment-Wirbelsäule (Offsets relativ zur Basis!)
    let midX = 0, midY = this._bodyBaseY, midZ = 0;
    let midRX = 0, midRY = 0, midRZ = 0;
    let midSY = 1;

    let chestX = this._chestBasePos.x, chestY = this._chestBasePos.y, chestZ = this._chestBasePos.z;
    let chestRX = 0, chestRY = 0, chestRZ = 0;

    let pelvisX = this._pelvisBasePos.x, pelvisY = this._pelvisBasePos.y, pelvisZ = this._pelvisBasePos.z;
    let pelvisRX = 0, pelvisRY = 0, pelvisRZ = 0;

    // Zielwerte für Kopf-Offset & Rotation
    let headOffX = 0, headOffY = 0, headOffZ = 0;
    let animHeadPitch = 0;
    let animHeadYaw = 0;
    let animHeadRoll = 0;

    // Zielwerte für 2-teilige Beine (Oberschenkel/Oberarm X/Z + Knie/Ellenbogen X)
    let flX = 0, flZ = 0, flLow = 0;
    let frX = 0, frZ = 0, frLow = 0;
    let blX = 0, blZ = 0, blLow = 0;
    let brX = 0, brZ = 0, brLow = 0;

    // Flügel (Vogel: innen + außen, optional asymmetrisch für trickPaw!)
    let wingAngle = 0.16;
    let wingOuterAngle = 0.08;
    let wingAngleL = null;
    let wingAngleR = null;
    let wingOuterL = null;
    let wingOuterR = null;

    // Direkte 360°-Drehwinkel für trickSpin / trickRoll & Trick-Mimik
    let trickSpinYaw = null;
    let trickRollAngle = null;
    let trickHappyEyes = false;

    // Ausdrucks-Ziele
    let earBounce = 0;
    let targetClawExtend = clawsOut ? 1.0 : 0;
    let targetWhiskerYaw = 0;
    let inferredTailMood = this.species === 'dog' ? 'wagSlow' : 'relaxed';
    let inferredEarMood = 'relaxed';

    // === STATE-SPEZIFISCHE CHOREOGRAFIE ===

    if (isCarried) {
      // Am Kragen hochgenommen: super niedliche Schwebeflug-/Kragen-Baumel-Pose!
      const sway = Math.sin(t * 2.5);
      const dangleF = Math.sin(t * 3.6);
      const dangleB = Math.sin(t * 3.6 - 0.75);

      targetY = 0.085 + Math.sin(t * 2.9) * 0.022;
      targetPitch = 0.24 + Math.sin(t * 2.1) * 0.035;
      targetRoll = sway * 0.055;
      targetSX = 0.94;
      targetSY = 1.08;
      targetSZ = 0.96;

      midY = this._bodyBaseY + 0.015;
      midRX = 0.14;
      midRZ = sway * 0.065;
      chestRX = -0.10;
      chestRZ = sway * 0.04;
      pelvisRX = 0.18;
      pelvisRZ = Math.sin(t * 2.5 - 0.55) * 0.095;

      // Neugierig & entspannt leicht gekipptes Köpfchen!
      animHeadPitch = -0.22 + Math.sin(t * 1.9) * 0.04;
      animHeadRoll = 0.17 + Math.sin(t * 1.8) * 0.11;
      animHeadYaw = Math.sin(t * 1.45) * 0.18;
      headOffY = 0.012;

      if (this.species === 'bird') {
        wingAngle = 0.42 + Math.sin(t * 8.5) * 0.26;
        wingOuterAngle = 0.2 + Math.cos(t * 8.5) * 0.15;
        flX = 0.34 + dangleF * 0.18;
        frX = 0.34 - dangleF * 0.18;
      } else {
        // Alle 4 Pfoten baumeln locker im Pendel-Rhythmus!
        flX = 0.32 + dangleF * 0.24;
        flZ = 0.09;
        flLow = 0.24 + Math.max(0, -dangleF) * 0.18;
        frX = 0.32 - dangleF * 0.20;
        frZ = -0.09;
        frLow = 0.24 + Math.max(0, dangleF) * 0.18;

        blX = 0.46 + dangleB * 0.25;
        blZ = 0.06;
        blLow = 0.20 + Math.max(0, dangleB) * 0.16;
        brX = 0.46 - dangleB * 0.21;
        brZ = -0.06;
        brLow = 0.20 + Math.max(0, -dangleB) * 0.16;
      }

      earBounce = Math.abs(sway) * 0.12;
      inferredTailMood = 'carriedCurl';
      inferredEarMood = 'curious';
    } else if (isTrickSit) {
      // TRICK 1: „Brav Sitz!“ – stolzes, besonders aufrechtes Sitzen mit erhobenem Brustkorb, wippendem Schwanz & strahlendem Kopfnicken!
      const nod = Math.sin(t * 5.2);
      const proudBreath = Math.sin(t * 3.0);

      if (this.species === 'bird') {
        targetY = Math.max(0, proudBreath) * 0.014;
        targetSY = 1.09 + proudBreath * 0.025;
        targetSX = 1.04 - proudBreath * 0.015;
        midY = this._bodyBaseY + 0.016;
        midRX = -0.28;
        chestY = this._chestBasePos.y + 0.028;
        chestRX = -0.14;
        animHeadPitch = -0.06 + nod * 0.15;
        animHeadRoll = Math.sin(t * 2.6) * 0.12;
        headOffY = 0.018;
        wingAngle = 0.24 + Math.max(0, nod) * 0.12;
        wingOuterAngle = 0.12;
      } else {
        targetY = -this._bodyBaseY * 0.22;
        targetSY = 1.07 + proudBreath * 0.022;
        targetSX = 0.96;

        midY = this._bodyBaseY + 0.004;
        midRX = -0.34;

        chestY = this._chestBasePos.y + 0.048;
        chestZ = this._chestBasePos.z * 0.9;
        chestRX = -0.32;

        pelvisY = this._pelvisBasePos.y - 0.064;
        pelvisZ = this._pelvisBasePos.z * 0.86;
        pelvisRX = 0.54;
        pelvisRY = Math.sin(t * 7.5) * 0.08;

        animHeadPitch = 0.28 + nod * 0.15;
        animHeadRoll = Math.sin(t * 2.6) * 0.11;
        headOffY = 0.026;
        headOffZ = 0.01;

        flX = 0.56; flLow = -0.04;
        frX = 0.56; frLow = -0.04;
        blX = -0.88; blLow = 1.02;
        brX = -0.88; brLow = 1.02;
      }

      earBounce = Math.abs(nod) * 0.14;
      inferredTailMood = this.species === 'dog' ? 'wagFast' : 'questionMark';
      inferredEarMood = 'forward';
    } else if (isTrickPaw) {
      // TRICK 2: „Pfötchen geben“ – aufrechtes Sitzen + vorderes rechtes Pfötchen deutlich hoch gehoben & freundlich winkend!
      const wave = Math.sin(t * 8.6);
      const liftPulse = 0.5 + 0.5 * Math.sin(t * 4.3);

      if (this.species === 'bird') {
        targetY = 0.018 + liftPulse * 0.014;
        targetSY = 1.07;
        midRX = -0.24;
        midRZ = -0.08 + wave * 0.05;
        chestRX = -0.14;
        animHeadPitch = -0.04;
        animHeadRoll = -0.18 + wave * 0.07;
        animHeadYaw = 0.1;
        // Rechter Flügel hoch & freundlich winkend + rechtes Füßchen gehoben!
        wingAngleL = 0.16;
        wingOuterL = 0.08;
        wingAngleR = 1.08 + wave * 0.34;
        wingOuterR = 0.42 + wave * 0.22;
        flX = 0.04;
        frX = -0.85 + wave * 0.24;
        frLow = 0.32;
      } else {
        targetY = -this._bodyBaseY * 0.2;
        targetSY = 1.06;
        targetSX = 0.96;

        midY = this._bodyBaseY + 0.002;
        midRX = -0.36;
        midRZ = -0.06 + wave * 0.035;

        chestY = this._chestBasePos.y + 0.044;
        chestZ = this._chestBasePos.z * 0.9;
        chestRX = -0.28;
        chestRZ = -0.08 + wave * 0.055;

        pelvisY = this._pelvisBasePos.y - 0.062;
        pelvisZ = this._pelvisBasePos.z * 0.86;
        pelvisRX = 0.52;
        pelvisRY = Math.sin(t * 8.0) * 0.08;

        animHeadPitch = 0.26 + Math.sin(t * 4.3) * 0.05;
        animHeadRoll = -0.2 + wave * 0.07;
        animHeadYaw = 0.12;
        headOffY = 0.022;

        // Linke Vorderpfote stützt stabil; rechte Vorderpfote deutlich hochgehoben & fröhlich winkend!
        flX = 0.52; flLow = -0.04;
        frX = -1.72 + wave * 0.22;
        frZ = -0.22 + wave * 0.26;
        frLow = -0.36 + wave * 0.32;
        blX = -0.86; blLow = 1.0;
        brX = -0.86; brLow = 1.0;
      }

      earBounce = Math.abs(wave) * 0.14;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isTrickSpin) {
      // TRICK 3: „Wirbel-Dreher“ – schwungvolle 360°-Pirouette um Y-Achse mit kleinem freudigen Hüpfer!
      const u = stateProgress !== null
        ? clamp(stateProgress, 0, 1)
        : (((this._trickElapsed / 1.15) % 1) + 1) % 1;
      const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const hop = Math.sin(u * Math.PI);

      trickSpinYaw = eased * Math.PI * 2;
      targetY = hop * 0.24;
      targetRoll = -hop * 0.16;
      targetSY = 1.0 + hop * 0.12 - (1 - hop) * 0.04;
      targetSX = 1.0 - hop * 0.05;
      targetSZ = 1.0 + hop * 0.04;

      midY = this._bodyBaseY + hop * 0.025;
      midRY = 0.22 * hop;
      midRX = -0.1 * hop;
      chestRY = 0.26 * hop;
      chestRX = -0.12 * hop;
      pelvisRY = -0.24 * hop;

      animHeadYaw = 0.28 * hop;
      animHeadPitch = -0.14 * hop;
      animHeadRoll = 0.14 * hop;

      if (this.species === 'bird') {
        wingAngle = 0.48 + Math.sin(t * 20.0) * 0.56;
        wingOuterAngle = 0.26 + Math.cos(t * 20.0) * 0.28;
        flX = 0.35 * hop;
        frX = -0.35 * hop;
      } else {
        flX = -0.52 * hop + Math.sin(u * Math.PI * 4) * 0.22;
        flLow = 0.36 * hop;
        frX = -0.38 * hop - Math.sin(u * Math.PI * 4) * 0.22;
        frLow = 0.36 * hop;
        blX = 0.44 * hop;
        blLow = -0.16 * hop;
        brX = 0.36 * hop;
        brLow = -0.16 * hop;
      }

      earBounce = hop * 0.42;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isTrickBow) {
      // TRICK 4: „Künstler-Verbeugung“ – tiefe, elegante Theater-Verbeugung (Vorderkörper tief, Hinterteil hoch, eleganter Schwanz-Schwung)!
      const flourish = Math.sin(t * 3.2);
      const isDog = this.species === 'dog';

      if (this.species === 'bird') {
        targetY = -0.02;
        targetSX = 1.04;
        targetSY = 0.96;
        midY = this._bodyBaseY - 0.025;
        midRX = 0.56;
        chestY = this._chestBasePos.y - 0.052;
        chestRX = -0.22;
        pelvisY = this._pelvisBasePos.y + 0.068;
        pelvisRX = -0.34;
        pelvisRY = flourish * 0.16;
        animHeadPitch = -0.28;
        animHeadRoll = 0.12 + flourish * 0.08;
        wingAngle = 0.68 + flourish * 0.14;
        wingOuterAngle = 0.36;
        flX = -0.32;
        frX = -0.32;
      } else {
        targetY = -0.022;
        midY = this._bodyBaseY - (isDog ? 0.038 : 0.028);
        midRX = isDog ? 0.54 : 0.48;

        chestY = this._chestBasePos.y - (isDog ? 0.155 : 0.115);
        chestZ = this._chestBasePos.z * 1.24;
        chestRX = -0.34;

        pelvisY = this._pelvisBasePos.y + (isDog ? 0.115 : 0.088);
        pelvisZ = this._pelvisBasePos.z * 1.06;
        pelvisRX = -0.34;
        pelvisRY = flourish * 0.15;

        animHeadPitch = -0.38;
        animHeadRoll = 0.14 + flourish * 0.08;
        headOffY = -0.024;
        headOffZ = 0.032;

        flX = isDog ? -1.28 : -1.16; flZ = -0.16; flLow = -0.34;
        frX = isDog ? -1.28 : -1.16; frZ = 0.16; frLow = -0.34;
        blX = 0.14; blLow = 0.10;
        brX = 0.14; brLow = 0.10;
      }

      earBounce = Math.abs(flourish) * 0.14;
      inferredTailMood = this.species === 'dog' ? 'wagSlow' : 'questionMark';
      inferredEarMood = 'forward';
    } else if (isTrickJump) {
      // TRICK 5: „Sternen-Sprung“ – hoher, akrobatischer Sternen-Sprung (bis +0.72) mit Schwung-Tilt in der Luft & weicher Landung!
      const u = stateProgress !== null
        ? clamp(stateProgress, 0, 1)
        : (((this._trickElapsed / 1.35) % 1) + 1) % 1;

      if (u < 0.18) {
        // Federndes Anlauf-Ducken
        const c = Math.sin((u / 0.18) * Math.PI * 0.5);
        targetY = -0.048 * c;
        targetSY = 1.0 - 0.15 * c;
        targetSX = 1.0 + 0.1 * c;
        targetSZ = 1.0 + 0.08 * c;
        midRX = 0.18 * c;
        chestY = this._chestBasePos.y - 0.03 * c;
        animHeadPitch = -0.22 * c;
        flX = -0.35 * c; flLow = 0.55 * c;
        frX = -0.35 * c; frLow = 0.55 * c;
        blX = -0.45 * c; blLow = 0.65 * c;
        brX = -0.45 * c; brLow = 0.65 * c;
        if (this.species === 'bird') {
          wingAngle = 0.25 + c * 0.35;
        }
      } else if (u < 0.84) {
        // Hoher Sternen-Sprung bis +0.72m!
        const airU = (u - 0.18) / 0.66;
        const arc = Math.sin(airU * Math.PI);
        const riseFall = Math.cos(airU * Math.PI);

        targetY = arc * 0.72;
        targetPitch = riseFall * -0.42;
        targetRoll = Math.sin(airU * Math.PI * 2) * 0.18;
        targetSY = 1.0 + arc * 0.14;
        targetSX = 1.0 - arc * 0.06;
        targetSZ = 1.0 + arc * 0.12;

        midRX = riseFall * -0.18;
        chestRX = -0.18 * arc;
        pelvisRX = 0.24 * arc;
        animHeadPitch = -0.18 * arc;
        animHeadRoll = -Math.sin(airU * Math.PI * 2) * 0.14;

        if (this.species === 'bird') {
          wingAngle = 0.4 + Math.sin(airU * Math.PI * 5) * 0.92;
          wingOuterAngle = 0.36 + Math.cos(airU * Math.PI * 5) * 0.32;
          flX = 0.65 * arc;
          frX = 0.65 * arc;
        } else {
          flX = -1.16 * arc; flZ = -0.18 * arc; flLow = 0.18 * arc;
          frX = -1.10 * arc; frZ = 0.18 * arc; frLow = 0.18 * arc;
          blX = 1.12 * arc; blZ = -0.16 * arc; blLow = -0.22 * arc;
          brX = 1.06 * arc; brZ = 0.16 * arc; brLow = -0.22 * arc;
        }
        earBounce = arc * 0.56;
      } else {
        // Weiche abgepolsterte Landung
        const landU = (u - 0.84) / 0.16;
        const squash = Math.sin(landU * Math.PI);
        targetY = -0.025 * squash;
        targetSY = 1.0 - 0.16 * squash;
        targetSX = 1.0 + 0.12 * squash;
        targetSZ = 1.0 + 0.08 * squash;
        flX = -0.22 * squash; flLow = 0.38 * squash;
        frX = -0.22 * squash; frLow = 0.38 * squash;
        blX = -0.24 * squash; blLow = 0.42 * squash;
        brX = -0.24 * squash; brLow = 0.42 * squash;
        earBounce = squash * 0.28;
      }

      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isTrickRoll) {
      // TRICK 6: „Kuller-Rolle“ – süße 360°-Drehung um die Körper-Längsachse Z auf weichem Boden-Offset, Pfötchen angezogen!
      const u = stateProgress !== null
        ? clamp(stateProgress, 0, 1)
        : (((this._trickElapsed / 1.4) % 1) + 1) % 1;
      const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const backPeak = Math.sin(u * Math.PI);

      trickRollAngle = eased * Math.PI * 2;
      // Weicher Boden-Offset, damit der Körper beim Über-den-Rücken-Kullern nie im Boden versinkt!
      targetY = this._bodyBaseY * 0.52 + backPeak * (this._bodyBaseY * 0.78);
      targetSX = 1.04 + backPeak * 0.04;
      targetSY = 0.96 - backPeak * 0.03;
      targetSZ = 0.96;

      midRY = Math.sin(u * Math.PI * 2) * 0.16;
      chestRX = 0.12 * backPeak;
      pelvisRX = -0.1 * backPeak;

      animHeadPitch = 0.16 * backPeak;
      animHeadRoll = -Math.sin(u * Math.PI * 2) * 0.22;
      headOffY = -0.015 * backPeak;

      if (this.species === 'bird') {
        wingAngle = 0.08;
        wingOuterAngle = 0.04;
        flX = -0.72; flLow = 0.85;
        frX = -0.72; frLow = 0.85;
      } else {
        // Pfötchen niedlich eng an den Körper gezogen
        flX = -0.82; flZ = 0.24; flLow = 1.18;
        frX = -0.82; frZ = -0.24; frLow = 1.18;
        blX = -0.78; blZ = 0.2; blLow = 1.12;
        brX = -0.78; brZ = -0.2; brLow = 1.12;
      }

      trickHappyEyes = backPeak > 0.22;
      earBounce = backPeak * 0.34;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'relaxed';
    } else if (isSleep) {
      // Echte seitlich zusammengerollte Schlafkugel mit ruhigem tiefen Atmen!
      const breath = Math.sin(t * 1.45);
      targetY = -this._bodyBaseY * 0.42;
      targetSX = 1.05 + breath * 0.038;
      targetSY = 0.88 - breath * 0.028;
      targetSZ = 1.02 + breath * 0.03;

      midRY = 0.24;
      midY = this._bodyBaseY - 0.02 + breath * 0.008;
      chestRY = 0.56;
      chestX = 0.038;
      chestZ = this._chestBasePos.z * 0.82;
      chestRX = 0.1;

      pelvisRY = -0.52;
      pelvisX = 0.032;
      pelvisZ = this._pelvisBasePos.z * 0.82;

      // Kopf schmiegt sich tief nach innen auf die Pfoten
      animHeadYaw = 0.58;
      animHeadPitch = 0.34 + breath * 0.025;
      animHeadRoll = 0.22;
      headOffY = -0.045;
      headOffX = 0.02;

      // Pfötchen eng unter dem Bauch / Kinn eingezogen
      flX = -0.85; flLow = 1.18;
      frX = -0.85; frLow = 1.18;
      blX = -0.82; blLow = 1.12;
      brX = -0.82; brLow = 1.12;
      inferredTailMood = 'sleepWrap';
      inferredEarMood = 'relaxed';
    } else if (isCuddle) {
      // Gemütlich eingekuschelt neben Partner
      const breath = Math.sin(t * 2.0);
      targetY = -this._bodyBaseY * 0.3;
      targetSX = 1.05 + breath * 0.03;
      targetSY = 0.91 - breath * 0.024;
      midRY = 0.16;
      chestRY = 0.32;
      chestX = 0.022;
      pelvisRY = -0.26;
      pelvisX = 0.018;
      animHeadYaw = 0.24;
      animHeadPitch = 0.14 + breath * 0.03;
      animHeadRoll = 0.2 + Math.sin(t * 1.4) * 0.06;
      headOffY = -0.025;
      flX = -0.72; flLow = 0.98;
      frX = -0.72; frLow = 0.98;
      blX = -0.72; blLow = 0.92;
      brX = -0.72; brLow = 0.92;
      inferredTailMood = this.species === 'dog' ? 'wagSlow' : 'happy';
      inferredEarMood = 'relaxed';
    } else if (isBelly) {
      // Natürliches, herzerwärmendes Bauchkraul-Räkeln: weich auf die Seite/halben Rücken gerollt,
      // leicht C-förmig eingekrümmt, kuschelig angewinkelte Pfötchen mit genüsslichem Luft-Treteln!
      const purrWave = Math.sin(t * 2.4);
      const kneadA = Math.sin(t * 4.4);
      const kneadB = Math.sin(t * 4.4 + 2.1);

      targetY = this._bodyBaseY * 1.28;
      targetRoll = 2.25 + purrWave * 0.09;
      targetSX = 1.03 + Math.sin(t * 3.1) * 0.025;
      targetSY = 0.97 - Math.sin(t * 3.1) * 0.02;

      // Sanfte C-Krümmung der Wirbelsäule wie eine wohlig schnurrende Katze
      midRY = 0.18 + purrWave * 0.05;
      chestRY = 0.28 + purrWave * 0.05;
      chestRX = -0.08;
      chestRZ = -0.1;
      pelvisRY = -0.24;
      pelvisRX = 0.1;
      pelvisRZ = 0.08;

      // Kopf entspannt zur Seite geneigt mit seligen `^ ^`-Augen
      animHeadRoll = -0.4 + Math.sin(t * 2.0) * 0.11;
      animHeadYaw = 0.26 + Math.sin(t * 1.6) * 0.08;
      animHeadPitch = -0.14 + purrWave * 0.04;
      headOffY = -0.012;

      // Vorder- & Hinterpfötchen weich angewinkelt & kuschelig eingezogen (rosa Ballen sichtbar!)
      flX = -0.68 + kneadA * 0.18;
      flZ = 0.18;
      flLow = 1.08 + kneadA * 0.2;
      frX = -0.62 + kneadB * 0.18;
      frZ = -0.18;
      frLow = 1.04 + kneadB * 0.2;
      blX = -0.58 + Math.sin(t * 3.2) * 0.14;
      blZ = 0.15;
      blLow = 0.96 + Math.cos(t * 3.2) * 0.14;
      brX = -0.52 + Math.cos(t * 3.2) * 0.14;
      brZ = -0.15;
      brLow = 0.92 + Math.sin(t * 3.2) * 0.14;

      // Typischer Hunde-Hinterbein-Kratzreflex vor lauter Wonne beim Bauchkraulen!
      if (this.species === 'dog' && (!isSubmit || kickLeg)) {
        const kick = Math.sin(t * 22.0);
        brX = -0.44 + kick * 0.42;
        brLow = 0.72 + kick * 0.42;
        pelvisRY = -0.22 + kick * 0.09;
      }

      inferredTailMood = isSubmit ? 'tucked' : (this.species === 'dog' ? 'wagSlow' : 'happy');
      inferredEarMood = isSubmit ? 'back' : 'relaxed';
    } else if (isArchBack) {
      // Echter Katzenbuckel! Brust & Becken bleiben geerdet, spineMid hebt sich spitz hoch!
      const tremble = Math.sin(t * 16.0) * 0.006;
      midY = this._bodyBaseY + 0.115 + tremble;
      midSY = 1.12;
      chestY = this._chestBasePos.y - 0.085;
      chestZ = this._chestBasePos.z * 0.72;
      chestRX = 0.56;
      pelvisY = this._pelvisBasePos.y - 0.085;
      pelvisZ = this._pelvisBasePos.z * 0.72;
      pelvisRX = -0.56;

      // Kopf bleibt waagerecht geduckt mit scharfem Blick
      animHeadPitch = -0.44;
      headOffY = -0.025;
      headOffZ = 0.015;

      // Beine steif & senkrecht zum Boden gestützt (kompensieren die Segment-Neigung)
      flX = -0.56; flLow = 0.08;
      frX = -0.56; frLow = 0.08;
      blX = 0.56; blLow = -0.08;
      brX = 0.56; brLow = -0.08;

      targetWhiskerYaw = -0.25;
      inferredTailMood = 'puffed';
      inferredEarMood = 'back';
    } else if (isWallReach) {
      // Wand-Laser jagen (sowohl am Boden als auch stabil auf schmalen Wandregalen oder der Couch!):
      // Hinterpfoten bleiben sauber geerdet (y >= 0) & zentral über der Standfläche, während sich der
      // Oberkörper aufrichtet und beide Vorderpfoten begeistert mit ausgefahrenen Krallen tatzeln!
      const onElevated = Boolean(petState && petState.elevatedSpot);
      const tap = Math.sin(t * 11.5);
      const liftL = Math.max(0, tap);
      const liftR = Math.max(0, -tap);

      targetY = (onElevated ? 0.052 : 0.078) + Math.abs(tap) * (onElevated ? 0.012 : 0.016);
      targetPitch = onElevated ? -0.34 : -0.46;
      targetSY = onElevated ? 1.05 : 1.07;
      targetSX = 0.96;

      midY = this._bodyBaseY + (onElevated ? 0.052 : 0.06);
      midZ = onElevated ? 0.075 : 0.035;
      midRX = onElevated ? -0.24 : -0.22;
      midRZ = tap * (onElevated ? 0.05 : 0.07);

      chestY = this._chestBasePos.y + (onElevated ? 0.048 : 0.055);
      chestZ = this._chestBasePos.z * 0.92;
      chestRX = onElevated ? -0.2 : -0.18;
      chestRZ = tap * (onElevated ? 0.075 : 0.1);

      pelvisY = this._pelvisBasePos.y - (onElevated ? 0.014 : 0.018);
      pelvisRX = onElevated ? 0.46 : 0.52;

      // Kopf schaut begeistert hoch zum roten Lichtpunkt
      animHeadPitch = onElevated ? -0.2 : -0.26;
      animHeadRoll = tap * (onElevated ? 0.08 : 0.1);
      headOffY = 0.022;
      headOffZ = 0.02;

      // Beide Vorderpfoten hochgestreckt & abwechselnd nach dem Punkt tapsend
      flX = -1.72 - liftL * 0.34 + liftR * 0.16;
      flZ = 0.08;
      flLow = -0.2 + liftR * 0.34;
      frX = -1.72 - liftR * 0.34 + liftL * 0.16;
      frZ = -0.08;
      frLow = -0.2 + liftL * 0.34;

      // Hinterbeine stehen exakt senkrecht & stabil auf Boden, Regal oder Sofa (targetPitch + midRX + pelvisRX + blX ≈ 0!)
      blX = onElevated ? 0.12 : 0.16;
      blLow = -0.05;
      brX = onElevated ? 0.12 : 0.16;
      brLow = -0.05;

      if (this.species === 'bird') {
        wingAngle = 0.26 + Math.abs(tap) * 0.32;
        wingOuterAngle = 0.12 + Math.abs(tap) * 0.18;
      }

      targetClawExtend = 1.15;
      targetWhiskerYaw = 0.26;
      inferredTailMood = 'twitchTip';
      inferredEarMood = 'forward';
    } else if (isGroggy) {
      // Beim Schlafen geweckt! Verschlafenes Zusammenkauern, müde halb geschlossene Lider, Flugzeug-Ohren & langsames unwilliges Kopfschütteln!
      const shake = Math.sin(t * 3.4);
      const breath = Math.sin(t * 2.0);
      targetY = -0.055;
      targetSX = 1.05 + breath * 0.02;
      targetSY = 0.91 - breath * 0.02;
      targetSZ = 1.02;

      midY = this._bodyBaseY - 0.025;
      midRX = 0.14;
      midRZ = shake * 0.04;
      chestY = this._chestBasePos.y - 0.022;
      pelvisY = this._pelvisBasePos.y - 0.024;

      animHeadYaw = shake * 0.36;
      animHeadRoll = Math.sin(t * 3.4 + 0.45) * 0.16;
      animHeadPitch = 0.2;
      headOffY = -0.025;

      flX = -0.44; flLow = 0.6;
      frX = -0.44; frLow = 0.6;
      blX = -0.5; blLow = 0.66;
      brX = -0.5; brLow = 0.66;

      targetWhiskerYaw = -0.18;
      inferredTailMood = 'tucked';
      inferredEarMood = 'airplane';
    } else if (isBinky) {
      // Kaninchen-Freudensprung (Binky!): hoher federnder Luftsprung mit übermütiger Luft-Drehung & fliegenden Hasenohren!
      const wave = Math.sin(t * 7.0);
      const air = Math.abs(wave);
      targetY = air * 0.42;
      targetRoll = wave * 0.34;
      targetSY = 0.92 + air * 0.2;
      targetSX = 1.06 - air * 0.1;

      midRY = wave * 0.52;
      midRX = -Math.cos(t * 7.0) * 0.24;
      chestRY = Math.sin(t * 7.0 + 0.5) * 0.34;
      chestRX = -air * 0.18;
      pelvisRY = -wave * 0.42;
      pelvisRX = air * 0.26;

      animHeadPitch = -0.14 - air * 0.12;
      animHeadRoll = -wave * 0.24;

      // Pfoten kicken fröhlich in der Luft
      flX = -0.35 - air * 0.72; flLow = 0.25 + air * 0.35;
      frX = -0.35 - air * 0.66; frLow = 0.25 + air * 0.35;
      blX = 0.25 + air * 0.92; blLow = -air * 0.45;
      brX = 0.25 + air * 0.84; brLow = -air * 0.45;

      earBounce = air * 0.72 + Math.sin(t * 14.0) * 0.16;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isStandUp) {
      // Kaninchen macht Männchen! Steil auf den Hinterpfoten aufgerichtet, Vorderpfötchen niedlich vor der Brust, Ohren hoch & Nase zuckt!
      const sway = Math.sin(t * 2.8);
      targetY = 0.085 + Math.abs(sway) * 0.012;
      targetPitch = -0.78;
      targetSY = 1.07 + Math.sin(t * 3.0) * 0.02;
      targetSX = 0.95;

      midY = this._bodyBaseY + 0.032;
      midRZ = sway * 0.04;
      chestY = this._chestBasePos.y + 0.025;
      chestZ = this._chestBasePos.z * 0.86;
      pelvisY = this._pelvisBasePos.y - 0.028;
      pelvisRX = 0.48;

      // Kopf blickt neugierig waagerecht in die Runde
      animHeadPitch = 0.72;
      animHeadYaw = Math.sin(t * 2.1) * 0.28;
      animHeadRoll = sway * 0.12;
      headOffY = 0.018;

      // Vorderpfötchen niedlich vor der Brust angezogen
      flX = -0.58 + Math.sin(t * 5.2) * 0.09; flZ = 0.24; flLow = 1.06;
      frX = -0.58 - Math.sin(t * 5.2) * 0.09; frZ = -0.24; frLow = 1.06;
      blX = 0.34; blLow = -0.16;
      brX = 0.34; brLow = -0.16;

      inferredTailMood = 'happy';
      inferredEarMood = 'forward';
    } else if (isShakeOff) {
      // Hund schüttelt sich! Schnelles, lustiges Hin-und-Her-Rollen von Kopf, Ohren & Wirbelsäule!
      const sh = Math.sin(t * 28.0);
      const shHead = Math.sin(t * 28.0 + 0.55);
      const shPelvis = Math.sin(t * 28.0 - 0.75);

      targetSX = 1.04 + Math.abs(sh) * 0.045;
      targetSY = 0.95;
      midRZ = sh * 0.35;
      midRY = sh * 0.1;
      chestRZ = sh * 0.35;
      pelvisRZ = shPelvis * 0.32;

      animHeadRoll = shHead * 0.42;
      animHeadYaw = shHead * 0.16;
      animHeadPitch = 0.08;

      flZ = -sh * 0.14; frZ = -sh * 0.14;
      blZ = -shPelvis * 0.12; brZ = -shPelvis * 0.12;

      earBounce = Math.abs(shHead) * 0.68;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'airplane';
    } else if (isSing) {
      // Vogel singt! Kopf stolz in den Nacken, Brust aufgeplustert, Flügel wippen im Rhythmus, Schwanzfächer spreizt sich!
      const trill = Math.sin(t * 11.5);
      const beat = Math.abs(Math.sin(t * 7.2));

      targetSX = 1.1 + trill * 0.045;
      targetSY = 1.06 + trill * 0.035;
      targetSZ = 1.08 + trill * 0.03;
      targetY = beat * 0.026;

      midRX = -0.18 - beat * 0.06;
      chestY = this._chestBasePos.y + 0.022;
      chestRX = -0.08;

      animHeadPitch = -0.36 + trill * 0.09;
      animHeadYaw = Math.sin(t * 2.4) * 0.2;
      animHeadRoll = Math.sin(t * 3.8) * 0.14;

      wingAngle = 0.24 + beat * 0.38;
      wingOuterAngle = 0.12 + Math.abs(Math.cos(t * 7.2)) * 0.24;
      inferredTailMood = this.species === 'bird' ? 'sing' : 'happy';
      inferredEarMood = 'forward';
    } else if (isStretch) {
      // Echtes Aufwachen & Durchstrecken: Brust ganz tief, Vorderbeine weit vor, Po hoch, Krallen aus!
      const breathe = Math.sin(t * 2.2) * 0.015;
      midY = this._bodyBaseY - 0.022 + breathe;
      midRX = 0.34;

      chestY = this._chestBasePos.y - 0.072;
      chestZ = this._chestBasePos.z * 1.24;
      chestRX = -0.24;

      pelvisY = this._pelvisBasePos.y + 0.055;
      pelvisZ = this._pelvisBasePos.z * 1.16;
      pelvisRX = -0.22;

      // Kopf blickt wohlig nach vorn-oben
      animHeadPitch = -0.26;
      headOffZ = 0.025;

      // Vorderbeine lang flach nach vorn ausgestreckt, Krallen fahren deutlich aus!
      flX = -1.26; flLow = -0.22;
      frX = -1.26; frLow = -0.22;
      // Hinterbeine stützen das hohe Becken
      blX = 0.14; blLow = 0.12;
      brX = 0.14; brLow = 0.12;

      targetClawExtend = 1.05;
      inferredTailMood = 'questionMark';
      inferredEarMood = 'relaxed';
    } else if (isPlayBow) {
      // Hunde-Spielverbeugung: Brust tief runter, Vorderbeine weit vorgestreckt, Po hoch & wippend, Propeller-Schwanz!
      const isDog = this.species === 'dog';
      const bounce = Math.abs(Math.sin(t * 6.8)) * (isDog ? 0.036 : 0.028);
      midY = this._bodyBaseY - (isDog ? 0.032 : 0.018) + bounce * 0.4;
      midRX = isDog ? 0.44 : 0.36;

      chestY = this._chestBasePos.y - (isDog ? 0.14 : 0.085);
      chestZ = this._chestBasePos.z * (isDog ? 1.18 : 1.12);
      chestRX = isDog ? -0.34 : -0.28;

      pelvisY = this._pelvisBasePos.y + (isDog ? 0.09 : 0.062) + bounce;
      pelvisRX = isDog ? -0.26 : -0.2;
      pelvisRY = isDog ? Math.sin(t * 12.0) * 0.16 : 0;

      animHeadPitch = isDog ? -0.40 : -0.32;
      animHeadRoll = Math.sin(t * 3.6) * 0.16;

      flX = isDog ? -1.14 : -0.86; flZ = -0.15; flLow = isDog ? -0.42 : -0.62;
      frX = isDog ? -1.14 : -0.86; frZ = 0.15; frLow = isDog ? -0.42 : -0.62;
      blX = 0.08; blLow = 0.14;
      brX = 0.08; brLow = 0.14;

      earBounce = bounce * 5.0 + (isDog ? Math.abs(Math.sin(t * 6.8)) * 0.18 : 0);
      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isFetchReturn) {
      // Stolzer, fröhlicher Hunde-Trab/Galopp mit erhobenem Kopf (Ball gut sichtbar!), kraftvollem Wiggle-Butt & wippenden Schlappohren!
      this._walkCycle += safeDt * 13.5;
      const w = this._walkCycle;

      targetY = Math.abs(Math.sin(w)) * 0.075;
      midY = this._bodyBaseY + 0.016;
      midRX = -0.06 + Math.sin(w * 2) * 0.04;
      midRY = Math.sin(t * 14.0 - 0.35) * 0.1;

      chestY = this._chestBasePos.y + 0.018;
      chestRX = -0.14;
      chestRZ = Math.sin(w) * 0.07;

      // Kraftvoller Wiggle-Butt!
      pelvisRY = Math.sin(t * 14.0) * 0.22;
      pelvisRZ = Math.sin(t * 14.0) * 0.12;
      pelvisRX = 0.05;

      // Kopf stolz erhoben, damit der Ball im Maul perfekt zu sehen ist
      animHeadPitch = -0.22 + Math.sin(w) * 0.06;
      animHeadRoll = Math.sin(w * 0.5) * 0.1;
      headOffY = 0.024;
      headOffZ = 0.01;

      // Federnder stolzer Trab
      const pFL = w;
      const pBR = w;
      const pFR = w + Math.PI;
      const pBL = w + Math.PI;

      flX = Math.sin(pFL) * 0.72;
      flLow = Math.max(0, -Math.cos(pFL)) * 0.64;
      frX = Math.sin(pFR) * 0.72;
      frLow = Math.max(0, -Math.cos(pFR)) * 0.64;
      blX = Math.sin(pBL) * 0.68;
      blLow = Math.max(0, -Math.cos(pBL)) * 0.58;
      brX = Math.sin(pBR) * 0.68;
      brLow = Math.max(0, -Math.cos(pBR)) * 0.58;

      earBounce = Math.abs(Math.sin(w)) * 0.44 + Math.sin(t * 14.0) * 0.08;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isSniffTrail) {
      // Echte Hunde-Schnüffel-Pose: Kopf tief am Boden, Nase sucht links-rechts, langsamer Schritt & konzentriert wedelnder Schwanz!
      const moving = speed > 0.04;
      this._walkCycle += safeDt * (moving ? 5.8 : 3.2);
      const w = this._walkCycle;

      midY = this._bodyBaseY - 0.018;
      midRX = 0.14;
      midRY = Math.sin(t * 4.75) * 0.06;

      chestY = this._chestBasePos.y - 0.042;
      chestZ = this._chestBasePos.z + 0.025;
      chestRX = 0.18;

      pelvisY = this._pelvisBasePos.y + 0.012;
      pelvisRX = -0.06;
      pelvisRY = Math.sin(t * 6.0) * 0.07;

      // Nase tief zum Boden & eifrig links-rechts suchend!
      animHeadPitch = 0.58 + Math.sin(t * 12.0) * 0.05;
      animHeadYaw = Math.sin(t * 9.5) * 0.32;
      animHeadRoll = Math.sin(t * 9.5) * 0.07;
      headOffY = -0.056;
      headOffZ = 0.042;

      const pBL = w;
      const pFL = w + Math.PI * 0.52;
      const pBR = w + Math.PI;
      const pFR = w + Math.PI * 1.52;
      const amp = moving ? 0.34 : 0.1;
      const knee = moving ? 0.32 : 0.12;

      flX = -0.14 + Math.sin(pFL) * amp;
      flLow = Math.max(0, -Math.cos(pFL)) * knee;
      frX = -0.14 + Math.sin(pFR) * amp;
      frLow = Math.max(0, -Math.cos(pFR)) * knee;
      blX = Math.sin(pBL) * amp;
      blLow = Math.max(0, -Math.cos(pBL)) * knee;
      brX = Math.sin(pBR) * amp;
      brLow = Math.max(0, -Math.cos(pBR)) * knee;

      earBounce = Math.abs(Math.sin(t * 9.5)) * 0.14;
      inferredTailMood = 'wagSlow';
      inferredEarMood = 'forward';
    } else if (isSitWait) {
      // Echter Hunde-„Sitz!“: Becken tief abgesetzt, Hinterbeine nach vorn angewinkelt, Brust & Vorderbeine aufrecht, Kopf charmant schräg!
      targetY = -0.09;
      midY = this._bodyBaseY - 0.012;
      midRX = -0.24;

      chestY = this._chestBasePos.y + 0.032;
      chestZ = this._chestBasePos.z * 0.92;
      chestRX = -0.30;

      pelvisY = this._pelvisBasePos.y - 0.058;
      pelvisZ = this._pelvisBasePos.z * 0.88;
      pelvisRX = 0.48;
      pelvisRY = Math.sin(t * 8.0) * 0.08;

      animHeadPitch = 0.28;
      animHeadRoll = 0.22 + Math.sin(t * 2.2) * 0.06;
      headOffY = 0.016;

      // Vorderbeine aufrecht gestreckt, Hinterbeine sauber nach vorne angewinkelt
      flX = 0.52; flLow = -0.04;
      frX = 0.52; frLow = -0.04;
      blX = -0.84; blLow = 0.98;
      brX = -0.84; brLow = 0.98;

      earBounce = Math.abs(Math.sin(t * 2.2)) * 0.08;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'curious';
    } else if (isGuardWatch) {
      // Wachsamer Hunde-Stand: Brust stolz raus, Ohren nach vorne, knackiges Bell-Nicken & hoch wedelnde Rute!
      const barkPulse = Math.pow(Math.max(0, Math.sin(t * 7.0)), 4);
      targetY = barkPulse * 0.026;
      targetSX = 1.03 + barkPulse * 0.04;
      targetSY = 1.03 + barkPulse * 0.035;

      midY = this._bodyBaseY + 0.02;
      midRX = -0.10 - barkPulse * 0.08;

      chestY = this._chestBasePos.y + 0.028;
      chestZ = this._chestBasePos.z + 0.02;
      chestRX = -0.14 - barkPulse * 0.09;

      pelvisY = this._pelvisBasePos.y - 0.008;
      pelvisRX = 0.08;

      animHeadPitch = -0.16 - barkPulse * 0.24;
      animHeadYaw = Math.sin(t * 1.9) * 0.14;
      headOffY = 0.024 + barkPulse * 0.016;
      headOffZ = 0.018 + barkPulse * 0.022;

      flX = -0.08 - barkPulse * 0.12; flLow = 0.04;
      frX = -0.08 - barkPulse * 0.12; frLow = 0.04;
      blX = 0.16; blLow = -0.06;
      brX = 0.16; brLow = -0.06;

      earBounce = barkPulse * 0.28;
      inferredTailMood = this.species === 'dog' ? 'wagFast' : 'puffed';
      inferredEarMood = 'forward';
    } else if (isSheepish) {
      // Schuldbewusst & herzerwärmend reumütig nach sanfter Ermahnung!
      const sigh = Math.sin(t * 1.8);
      targetY = -0.04;
      targetSX = 0.97 + sigh * 0.012;
      targetSY = 0.95 - sigh * 0.012;
      targetSZ = 0.98;

      midY = this._bodyBaseY - 0.018;
      midRX = 0.10;
      chestY = this._chestBasePos.y - 0.022;
      chestRX = 0.12;
      pelvisY = this._pelvisBasePos.y - 0.028;
      pelvisRX = 0.14;

      // Kopf schuldbewusst nach unten gesenkt + schüchterner Seitenblick!
      animHeadPitch = 0.42 + sigh * 0.025;
      animHeadYaw = Math.sin(t * 2.2) * 0.25;
      animHeadRoll = -0.14 + Math.sin(t * 1.6) * 0.025;
      headOffY = -0.022;
      headOffZ = -0.012;

      // Leicht geduckte, schüchtern leicht nach innen gestellte Beinchen
      flX = -0.26; flZ = 0.08; flLow = 0.42;
      frX = -0.26; frZ = -0.08; frLow = 0.42;
      blX = -0.34; blZ = 0.06; blLow = 0.50;
      brX = -0.34; brZ = -0.06; brLow = 0.50;

      if (this.species === 'bird') {
        wingAngle = 0.08;
        wingOuterAngle = 0.04;
      }

      targetWhiskerYaw = -0.22;
      inferredTailMood = 'sheepish';
      inferredEarMood = 'sheepish';
    } else if (isAngryBark) {
      // Aufgeregtes, freches Bellen (Hund) / Fauchen (Katze): breitbeiniger Stand, Brust gesenkt & vorgelehnt,
      // rhythmische kräftige Bell-Stöße mit dem Kopf, leicht gesträubter Rücken & schnelle hektische Schwanzbewegungen!
      const bark = Math.pow(Math.max(0, Math.sin(t * 9.5)), 3);
      const isCatLike = this.species === 'cat';

      targetY = bark * 0.036;
      targetSX = 1.04 + bark * 0.055;
      targetSY = 0.96 + bark * 0.07;
      targetSZ = 1.02 + bark * 0.035;

      // Leicht gesträubter Rücken + nach vorne gelehnte Brust
      midY = this._bodyBaseY + (isCatLike ? 0.056 : 0.030) + bark * 0.012;
      midSY = (isCatLike ? 1.13 : 1.09) + bark * 0.04;
      midRX = 0.14 - bark * 0.06;

      chestY = this._chestBasePos.y - 0.048 + bark * 0.014;
      chestZ = this._chestBasePos.z + 0.036 + bark * 0.024;
      chestRX = -0.18 - bark * 0.12;

      pelvisY = this._pelvisBasePos.y + 0.018;
      pelvisRX = -0.14 + bark * 0.05;

      // Kräftige rhythmische Bell-Stöße mit dem Kopf!
      animHeadPitch = -0.14 - bark * 0.34;
      animHeadYaw = Math.sin(t * 4.2) * 0.14;
      animHeadRoll = Math.sin(t * 9.5) * 0.06 * bark;
      headOffY = -0.012 + bark * 0.028;
      headOffZ = 0.034 + bark * 0.038;

      // Breitbeiniger, angespannter Stand
      flX = -0.22 - bark * 0.18; flZ = -0.20; flLow = 0.24;
      frX = -0.22 - bark * 0.18; frZ = 0.20; frLow = 0.24;
      blX = 0.20 + bark * 0.08; blZ = -0.16; blLow = -0.10;
      brX = 0.20 + bark * 0.08; brZ = 0.16; brLow = -0.10;

      if (this.species === 'bird') {
        wingAngle = 0.30 + bark * 0.48;
        wingOuterAngle = 0.16 + bark * 0.28;
      }

      if (isCatLike) {
        targetClawExtend = 0.55 + bark * 0.45;
        targetWhiskerYaw = -0.28;
      }

      earBounce = bark * (this.species === 'dog' ? 0.42 : 0.18);
      inferredTailMood = 'hectic';
      inferredEarMood = 'forward';
    } else if (isThump) {
      // Kaninchen-Klopfen: kraftvolles kurzes Hinterpfoten-Klopfen + kleines Körper-Hüpfen + hochgespitzte Ohren!
      const cycle = (((t * 1.35) % 1) + 1) % 1;
      let lift = 0;
      let slam = 0;
      if (cycle < 0.22) {
        const p = cycle / 0.22;
        lift = Math.sin(p * Math.PI * 0.5);
      } else if (cycle < 0.34) {
        const p = (cycle - 0.22) / 0.12;
        lift = 1 - p;
        slam = Math.sin(p * Math.PI);
      } else if (cycle < 0.48) {
        const p = (cycle - 0.34) / 0.14;
        slam = (1 - p) * 0.26;
      }

      targetY = lift * 0.085 - slam * 0.022;
      targetSY = 1.0 + lift * 0.08 - slam * 0.09;
      targetSX = 1.0 - lift * 0.04 + slam * 0.08;

      midY = this._bodyBaseY + 0.014 + lift * 0.024;
      midRX = -0.24 - lift * 0.18 + slam * 0.12;
      chestY = this._chestBasePos.y + 0.018;
      chestRX = -0.14;
      pelvisY = this._pelvisBasePos.y - 0.01 + lift * 0.028;
      pelvisRX = 0.22 + lift * 0.26 - slam * 0.36;

      animHeadPitch = 0.12 - lift * 0.12;
      headOffY = 0.012;

      flX = -0.24 - lift * 0.2; flLow = 0.32;
      frX = -0.24 - lift * 0.2; frLow = 0.32;
      // Schneller kraftvoller Klopf-Impuls beider Hinterpfoten auf den Boden!
      blX = -0.44 - lift * 0.68 + slam * 0.94;
      blLow = 0.62 - lift * 0.54 - slam * 0.42;
      brX = -0.44 - lift * 0.68 + slam * 0.94;
      brLow = 0.62 - lift * 0.54 - slam * 0.42;

      earBounce = lift * 0.14 + slam * 0.26;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isScratch) {
      // Aufrichten auf den Hinterpfoten & abwechselnd mit ausgefahrenen Krallen kratzen!
      const rake = Math.sin(t * 14.0);
      midY = this._bodyBaseY + 0.075;
      midRX = -0.62;
      chestY = this._chestBasePos.y + 0.048;
      chestZ = this._chestBasePos.z * 0.78;
      chestRX = -0.22;

      pelvisY = this._pelvisBasePos.y - 0.045;
      pelvisRX = 0.32;

      animHeadPitch = 0.62;
      headOffY = 0.01;

      // Hinterbeine stützen stabil am Boden
      blX = 0.32; blLow = -0.18;
      brX = 0.32; brLow = -0.18;

      // Vorderpfoten kratzen kräftig abwechselnd nach unten!
      flX = -0.82 + rake * 0.46;
      flLow = 0.38 + Math.max(0, -rake) * 0.45;
      frX = -0.82 - rake * 0.46;
      frLow = 0.38 + Math.max(0, rake) * 0.45;

      targetClawExtend = 1.1;
      inferredTailMood = 'happy';
      inferredEarMood = 'forward';
    } else if (isGroom) {
      // Sitzen, rechte Vorderpfote hoch bis vor die Wange & rhythmisch putzen!
      const wash = Math.sin(t * 5.8);
      const circle = Math.cos(t * 5.8);
      midY = this._bodyBaseY - 0.025;
      midRX = -0.34;
      chestY = this._chestBasePos.y + 0.025;
      chestRX = -0.16;
      pelvisY = this._pelvisBasePos.y - 0.068;
      pelvisRX = 0.34;

      // Kopf geht sanft mit der putzenden Pfote mit!
      animHeadPitch = 0.32 + wash * 0.14;
      animHeadYaw = -0.22 + circle * 0.08;
      animHeadRoll = 0.2 + wash * 0.09;

      // Linke Vorderpfote stützt am Boden; rechte hebt sich hoch bis vor die Wange!
      flX = 0.44; flLow = 0.05;
      frX = -1.58 + wash * 0.22;
      frZ = -0.32 + circle * 0.12;
      frLow = -1.04 + wash * 0.26;

      // Hinterbeine sauber angehockt im Sitzen
      blX = -0.78; blLow = 0.92;
      brX = -0.78; brLow = 0.92;

      inferredTailMood = 'relaxed';
      inferredEarMood = 'relaxed';
    } else if (isMutualGroom) {
      // Gemütlich sitzen, Kopf sanft vor- und zurückneigen zum Partner-Putzen, `^ ^` Augen!
      const lick = Math.sin(t * 4.4);
      midY = this._bodyBaseY - 0.02;
      midRX = -0.24;
      chestRX = -0.1;
      chestZ = this._chestBasePos.z + 0.02;
      pelvisY = this._pelvisBasePos.y - 0.055;
      pelvisRX = 0.26;

      headOffZ = 0.025 + Math.max(0, lick) * 0.022;
      animHeadPitch = 0.24 + lick * 0.22;
      animHeadRoll = Math.sin(t * 2.2) * 0.09;

      flX = 0.3; flLow = 0.04;
      frX = 0.3; frLow = 0.04;
      blX = -0.7; blLow = 0.84;
      brX = -0.7; brLow = 0.84;

      inferredTailMood = 'happy';
      inferredEarMood = 'relaxed';
    } else if (isRub) {
      // Kopf & Flanke seitlich anschmiegen, Fragezeichen-Schwanz!
      const sway = Math.sin(t * 2.7);
      const follow = Math.sin(t * 2.7 - 0.9);
      midX = sway * 0.035;
      midY = this._bodyBaseY + 0.015 + Math.max(0, follow) * 0.025;
      midRY = sway * 0.22;
      midRZ = sway * 0.14;

      chestRY = sway * 0.24;
      chestRZ = sway * 0.12;
      pelvisRY = -follow * 0.24;
      pelvisRZ = follow * 0.12;

      animHeadRoll = 0.32 + sway * 0.16;
      animHeadYaw = sway * 0.28;
      animHeadPitch = -0.06;

      flZ = -sway * 0.12;
      frZ = -sway * 0.12;
      blZ = -follow * 0.1;
      brZ = -follow * 0.1;

      inferredTailMood = 'questionMark';
      inferredEarMood = 'relaxed';
    } else if (isPawTap) {
      // Warnung / Pfoten-Tatzeln (pawWarning / pawTap): Flugzeug-Ohren, leicht gehobener Buckel, Schwanzpeitschen & flinkes Vorderpfoten-Tatzeln!
      const cycleFreq = isPawWarning ? 1.45 : 0.95;
      const cycle = (((t * cycleFreq) % 1) + 1) % 1;
      // 0..0.24 Ausholen, 0.24..0.44 schnelles Tappen nach vorn, 0.44..1.0 wachsame Haltung
      let tapExtend = 0;
      let tapLift = 0;
      if (cycle < 0.24) {
        const p = cycle / 0.24;
        tapLift = Math.sin(p * Math.PI * 0.5);
        tapExtend = -0.25 * tapLift;
      } else if (cycle < 0.44) {
        const p = (cycle - 0.24) / 0.2;
        tapLift = 1.0 - p * 0.32;
        tapExtend = lerp(-0.25, 1.05, Math.sin(p * Math.PI * 0.5));
      } else if (cycle < 0.66) {
        const p = (cycle - 0.44) / 0.22;
        tapLift = (1 - p) * 0.68;
        tapExtend = (1 - p) * 1.05;
      }

      // Leicht gehobener Katzenbuckel bei pawWarning / Katze!
      const hunch = isPawWarning || this.species === 'cat' ? 1 : 0;
      midY = this._bodyBaseY + hunch * 0.044;
      midSY = 1 + hunch * 0.06;
      midZ = -0.028;
      midRX = hunch ? -0.04 : -0.14;
      chestY = this._chestBasePos.y - hunch * 0.028;
      chestRX = hunch ? 0.18 : -0.1;
      chestRY = -0.16 * tapExtend;
      pelvisY = this._pelvisBasePos.y - hunch * 0.026;
      pelvisRX = hunch ? -0.22 : 0;

      animHeadPitch = hunch ? -0.14 : 0.18;
      animHeadYaw = 0.08 * tapExtend;

      // Rechte Vorderpfote holt flink aus und tatzelt nach vorn & zurück!
      frX = -0.26 - tapLift * 1.08 - tapExtend * 0.42;
      frZ = -0.18 * tapExtend;
      frLow = -0.74 * tapLift * (1 - Math.max(0, tapExtend) * 0.82);
      flX = hunch ? -0.16 : 0.18;
      blX = hunch ? 0.22 : 0.14;
      brX = hunch ? 0.22 : 0.14;

      targetClawExtend = tapExtend > 0.15 ? 0.92 : 0.25;
      targetWhiskerYaw = -0.22;
      inferredTailMood = 'whip';
      inferredEarMood = 'airplane';
    } else if (isNoseGreet) {
      // Kopf sanft vorstrecken, Schnuppern & langsames Blinzeln!
      const sniff = Math.sin(t * 7.8);
      chestZ = this._chestBasePos.z + 0.032;
      chestRX = 0.06;
      headOffZ = 0.036;
      headOffY = -0.01;
      animHeadPitch = -0.05 + sniff * 0.045;
      animHeadRoll = Math.sin(t * 2.1) * 0.08;
      targetWhiskerYaw = 0.22;
      inferredTailMood = this.species === 'dog' ? 'wagSlow' : 'questionMark';
      inferredEarMood = 'curious';
    } else if (isHiding) {
      // VERSTECKSPIEL („Kuckuck!“): Tief hinter der Deckung geduckt + alle ~3s vorsichtiges Hervorlugen mit zuckenden Öhrchen!
      const peekWave = Math.sin(t * 1.45);
      const peekLift = Math.pow(Math.max(0, peekWave), 1.6);
      const giggle = Math.sin(t * 9.5) * 0.008 * peekLift;

      targetY = -0.14 + peekLift * 0.055 + giggle;
      targetPitch = 0.08 - peekLift * 0.07;
      midY = this._bodyBaseY - 0.025;
      chestY = this._chestBasePos.y - 0.032 + peekLift * 0.02;
      chestZ = this._chestBasePos.z * 1.06;
      pelvisY = this._pelvisBasePos.y - 0.02;

      // Beinchen eng unter dem Körper angezogen
      flX = -0.58; flLow = 0.96;
      frX = -0.58; frLow = 0.96;
      blX = -0.62; blLow = 0.96;
      brX = -0.62; brLow = 0.96;

      // Kopf lugt beim „Kuckuck“-Zyklus frech ein Stückchen hervor und schaut seitlich um die Ecke!
      headOffY = -0.03 + peekLift * 0.09;
      headOffZ = 0.025 + peekLift * 0.04;
      animHeadPitch = -0.06 + peekLift * 0.08;
      animHeadYaw = peekWave * 0.32;
      animHeadRoll = peekWave * 0.14;
      targetWhiskerYaw = 0.24;
      inferredTailMood = 'twitch';
      inferredEarMood = 'curious';
    } else if (isStalk) {
      // SCHLEICHEN: Körper deutlich tiefer geduckt (targetY = -0.09, targetPitch = 0.14), Kopf auf Schulterhöhe,
      // super langsame bedächtige Einzelschritte (pace = 4.2), deutliches Po-Wackeln & riesige Jagd-Pupillen!
      const moving = speed > 0.04 || mode === 'stalk' || mode === 'stalking' || mode === 'sneak';
      if (moving) {
        this._walkCycle += safeDt * 4.2;
      }
      const w = this._walkCycle;

      // Typisches Katzen-Popo-Wackeln („Butt-Wiggle“) in kurzen Stößen!
      const wiggleBurst = Math.pow(0.5 + 0.5 * Math.sin(t * 2.6), 1.6);
      const buttWiggle = Math.sin(t * 18.0) * (0.35 + 0.65 * wiggleBurst);

      targetY = -0.095;
      targetPitch = 0.14;
      midY = this._bodyBaseY - 0.02;
      midRX = 0.05;
      chestY = this._chestBasePos.y - 0.036;
      chestZ = this._chestBasePos.z * 1.15;
      chestRX = -0.1;

      pelvisY = this._pelvisBasePos.y + 0.028;
      pelvisX = buttWiggle * 0.036;
      pelvisRZ = buttWiggle * 0.24;
      pelvisRY = buttWiggle * 0.20;

      // Kopf lang gestreckt auf Schulterhöhe, starrer Jagdblick voraus
      animHeadPitch = -0.15;
      headOffZ = 0.048;
      headOffY = -0.052;

      if (moving && speed > 0.04) {
        const pBL = w;
        const pFL = w + Math.PI * 0.52;
        const pBR = w + Math.PI;
        const pFR = w + Math.PI * 1.52;
        flX = -0.44 + Math.sin(pFL) * 0.28;
        flLow = 0.72 + Math.max(0, -Math.cos(pFL)) * 0.34;
        frX = -0.44 + Math.sin(pFR) * 0.28;
        frLow = 0.72 + Math.max(0, -Math.cos(pFR)) * 0.34;
        blX = -0.5 + Math.sin(pBL) * 0.28;
        blLow = 0.78 + Math.max(0, -Math.cos(pBL)) * 0.32;
        brX = -0.5 + Math.sin(pBR) * 0.28;
        brLow = 0.78 + Math.max(0, -Math.cos(pBR)) * 0.32;
      } else {
        flX = -0.52; flLow = 0.88;
        frX = -0.52; frLow = 0.88;
        blX = -0.58 + buttWiggle * 0.1; blLow = 0.88;
        brX = -0.58 - buttWiggle * 0.1; brLow = 0.88;
      }

      targetWhiskerYaw = 0.3;
      inferredTailMood = 'twitchTip';
      inferredEarMood = 'forward';
    } else if (isToilet) {
      // 3 Phasen: erst scharren -> dann leicht geduckt hocken -> dann zuscharren!
      const p = stateProgress !== null ? stateProgress : ((((t * 0.18) % 1) + 1) % 1);
      if (p < 0.28 || p > 0.74) {
        // Scharren / Zuscharren
        const digWave = Math.sin(t * 16.0);
        midRX = 0.16;
        chestY = this._chestBasePos.y - 0.02;
        animHeadPitch = 0.34;
        flX = 0.22 + digWave * 0.64;
        flLow = 0.25 + Math.max(0, -digWave) * 0.45;
        frX = 0.22 - digWave * 0.64;
        frLow = 0.25 + Math.max(0, digWave) * 0.45;
        inferredTailMood = 'relaxed';
        inferredEarMood = 'curious';
      } else {
        // Leicht geducktes Hocken
        midY = this._bodyBaseY - 0.04;
        midRX = -0.24;
        pelvisY = this._pelvisBasePos.y - 0.055;
        pelvisRX = 0.22;
        chestY = this._chestBasePos.y + 0.015;
        animHeadPitch = 0.14;
        blX = -0.68; blLow = 0.82;
        brX = -0.68; brLow = 0.82;
        flX = 0.2; flLow = 0.06;
        frX = 0.2; frLow = 0.06;
        inferredTailMood = 'questionMark';
        inferredEarMood = 'airplane';
      }
    } else if (isPetted) {
      // Wohliges Anschmiegen & leichtes Durchdrücken in die streichelnde Hand
      const purr = Math.sin(t * 4.5);
      targetSX = 1.05 + purr * 0.032;
      targetSY = 0.94 - purr * 0.03;
      targetSZ = 1.03 + purr * 0.02;
      midY = this._bodyBaseY + 0.02 + purr * 0.01;
      chestRX = 0.08;
      pelvisRX = -0.08;
      animHeadRoll = Math.sin(t * 2.6) * 0.26;
      animHeadPitch = -0.14 + purr * 0.05;
      earBounce = -0.08;

      if (this.species === 'dog') {
        // Hund beim Streicheln: deutlicher Wiggle-Butt (ganzes Hinterteil wedelt mit!) + optionaler Kratzreflex!
        const wiggle = Math.sin(t * 13.5);
        pelvisRY = wiggle * 0.28;
        pelvisRZ = wiggle * 0.14;
        midRY = wiggle * 0.11;
        earBounce = Math.abs(wiggle) * 0.22;
        if (kickLeg) {
          const kick = Math.sin(t * 22.0);
          brX = -0.38 + kick * 0.42;
          brLow = 0.68 + kick * 0.42;
        }
      }

      inferredTailMood = this.species === 'dog' ? 'wagFast' : 'happy';
      inferredEarMood = 'relaxed';
    } else if (isEat || isDrink) {
      // Fressen (rhythmisches Kauen) oder Trinken (schnelleres feines Schlabbern)
      const freq = isDrink ? 12.5 : 8.2;
      const munch = Math.sin(t * freq);
      midRX = 0.12;
      chestY = this._chestBasePos.y - (isDrink ? 0.035 : 0.022);
      chestRX = 0.12;
      animHeadPitch = (isDrink ? 0.56 : 0.44) + munch * (isDrink ? 0.11 : 0.15);
      targetSY = 0.98 + munch * 0.02;
      flX = -0.18; frX = -0.18;
      inferredTailMood = this.species === 'dog' ? 'wagSlow' : 'happy';
      inferredEarMood = 'relaxed';
    } else if (isDig) {
      // Schnelles Vorderpfoten-Scharren!
      const digWave = Math.sin(t * 18.0);
      midRX = 0.24;
      chestY = this._chestBasePos.y - 0.04;
      pelvisY = this._pelvisBasePos.y + 0.025;
      targetY = Math.abs(digWave) * 0.025;
      animHeadPitch = 0.34;
      flX = 0.3 + digWave * 0.72;
      flLow = 0.32 + Math.max(0, -digWave) * 0.48;
      frX = 0.3 - digWave * 0.72;
      frLow = 0.32 + Math.max(0, digWave) * 0.48;
      earBounce = Math.abs(digWave) * 0.18;
      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isJump || isClimb) {
      // Gestreckter Sprungbogen / Klettern mit ausgefahrenen Krallen!
      const climbWave = isClimb ? Math.sin(t * 12.0) : 0;
      midRX = isClimb ? -0.45 : -0.18;
      chestZ = this._chestBasePos.z * 1.15;
      pelvisZ = this._pelvisBasePos.z * 1.15;
      chestRX = isClimb ? -0.15 : -0.12;
      pelvisRX = 0.22;
      animHeadPitch = isClimb ? 0.35 : 0.12;
      if (isClimb) {
        flX = -1.05 + climbWave * 0.42;
        flLow = 0.4 + Math.max(0, -climbWave) * 0.35;
        frX = -1.05 - climbWave * 0.42;
        frLow = 0.4 + Math.max(0, climbWave) * 0.35;
        blX = 0.45 - climbWave * 0.35;
        brX = 0.45 + climbWave * 0.35;
        targetClawExtend = 1.05;
      } else {
        // Sprungbogen: Vorderbeine strecken voraus, Hinterbeine stoßen ab!
        flX = -0.95; flLow = 0.22;
        frX = -0.88; frLow = 0.26;
        blX = 0.92; blLow = -0.25;
        brX = 0.86; brLow = -0.25;
      }
      inferredTailMood = 'happy';
      inferredEarMood = 'forward';
    } else if (isFly) {
      // Vogel: 2-teilige Flügel klappen beim Aufschlag ein & spreizen beim Abschlag!
      const flap = Math.sin(t * 22.0);
      const flapCos = Math.cos(t * 22.0);
      wingAngle = 0.18 + flap * 1.12;
      wingOuterAngle = 0.12 + Math.max(0, -flapCos) * 0.65 - Math.max(0, flapCos) * 0.18;
      targetY = Math.max(0.18, flyHeight) + Math.sin(t * 5.5) * 0.06;
      midRX = 0.22;
      animHeadPitch = -0.16;
      // Beinchen beim Fliegen ordentlich unter den Bauch anziehen
      flX = 0.95; flLow = -0.75;
      frX = 0.95; frLow = -0.75;
      inferredTailMood = 'happy';
    } else if (isPlayObject) {
      // Verspieltes Tapsen / beim Hamster schnelles Laufrad-Trippeln!
      if (this.species === 'hamster') {
        this._walkCycle += safeDt * 18.0;
        const w = this._walkCycle;
        flX = Math.sin(w) * 0.72;
        frX = -Math.sin(w) * 0.72;
        blX = -Math.sin(w) * 0.72;
        brX = Math.sin(w) * 0.72;
        targetY = Math.abs(Math.sin(w)) * 0.03;
      } else {
        const bat = Math.sin(t * 7.5);
        midRX = -0.14;
        frX = -0.72 + bat * 0.45;
        frLow = 0.4 + Math.max(0, -bat) * 0.35;
        animHeadRoll = Math.sin(t * 3.8) * 0.18;
      }
      inferredTailMood = this.species === 'dog' ? 'wagFast' : 'happy';
      inferredEarMood = 'curious';
    } else if (isKnead) {
      // Treteln / Milchtritt: sanft ins Kissen drücken, abwechselndes Pfoten-Treteln, halb ausfahrende Krallen & `^ ^` Augen!
      const kneadWave = Math.sin(t * 4.2);
      const liftL = Math.max(0, kneadWave);
      const liftR = Math.max(0, -kneadWave);
      const pressPulse = Math.abs(kneadWave);

      targetY = -this._bodyBaseY * 0.14 - pressPulse * 0.012;
      targetSX = 1.04 + pressPulse * 0.025;
      targetSY = 0.93 - pressPulse * 0.03;
      targetSZ = 1.02 + pressPulse * 0.018;

      midY = this._bodyBaseY - 0.028;
      midRX = 0.12;
      midRZ = kneadWave * 0.045;
      chestY = this._chestBasePos.y - 0.034;
      chestRX = 0.08;
      chestRZ = kneadWave * 0.085;
      pelvisY = this._pelvisBasePos.y - 0.026;
      pelvisRX = -0.06;

      // Kopf leicht gesenkt & sanft im Tretel-Rhythmus wiegend
      headOffY = -0.022;
      animHeadPitch = 0.22 + Math.sin(t * 2.1) * 0.04;
      animHeadRoll = kneadWave * 0.13;
      animHeadYaw = Math.sin(t * 2.1) * 0.07;

      // Abwechselndes rhythmisches Hoch- und Herunterdrücken der Vorderpfoten (fl/fr)
      flX = -0.32 - liftL * 0.44 + liftR * 0.14;
      flLow = 0.24 + liftL * 0.48 - liftR * 0.18;
      frX = -0.32 - liftR * 0.44 + liftL * 0.14;
      frLow = 0.24 + liftR * 0.48 - liftL * 0.18;
      blX = -0.52; blLow = 0.68;
      brX = -0.52; brLow = 0.68;

      if (this.species === 'bird') {
        wingAngle = 0.12 + pressPulse * 0.06;
        wingOuterAngle = 0.06;
      }

      // Kleine weiße Krallen fahren sanft im Rhythmus halb aus und wieder ein
      targetClawExtend = Math.pow(pressPulse, 1.5) * 0.56;
      inferredTailMood = this.species === 'dog' ? 'wagSlow' : 'relaxed';
      inferredEarMood = 'relaxed';
    } else if (isTailChase) {
      // Schwanz-Fangen / Im-Kreis-Wirbeln: starke C-Kurve, Blick zurück zum Schwanz, flotte Laufbeine & Kreisdrehung!
      this._walkCycle += safeDt * 18.0;
      const w = this._walkCycle;

      // Starke seitliche C-Kurve der Wirbelsäule in Drehrichtung (+X)
      midRY = 0.24;
      midRZ = -0.1;
      targetRoll = -0.07;
      chestRY = 0.58;
      chestX = 0.035;
      pelvisRY = -0.56;
      pelvisX = 0.032;

      // Kopf dreht sich neugierig nach hinten zum eigenen Schwanz
      animHeadYaw = 0.92 + Math.sin(t * 9.0) * 0.14;
      animHeadPitch = 0.14 + Math.sin(t * 7.5) * 0.08;
      animHeadRoll = 0.22 + Math.sin(t * 6.0) * 0.08;

      if (this.species === 'bird') {
        const hop = Math.abs(Math.sin(w));
        targetY = hop * 0.065;
        flX = Math.sin(w) * 0.62;
        frX = -Math.sin(w) * 0.62;
        wingAngle = 0.34 + Math.abs(Math.sin(t * 18.0)) * 0.46;
        wingOuterAngle = 0.18 + Math.abs(Math.cos(t * 18.0)) * 0.28;
      } else {
        targetY = Math.abs(Math.sin(w * 2)) * 0.05;
        flX = Math.sin(w) * 0.78;
        flLow = Math.max(0, -Math.cos(w)) * 0.65;
        frX = Math.sin(w + Math.PI * 0.85) * 0.78;
        frLow = Math.max(0, -Math.cos(w + Math.PI * 0.85)) * 0.65;
        blX = Math.sin(w + Math.PI) * 0.76;
        blLow = Math.max(0, -Math.cos(w + Math.PI)) * 0.62;
        brX = Math.sin(w + Math.PI * 1.85) * 0.76;
        brLow = Math.max(0, -Math.cos(w + Math.PI * 1.85)) * 0.62;
        earBounce = Math.abs(Math.sin(w)) * (this.species === 'dog' ? 0.32 : 0.16);
      }

      inferredTailMood = 'wagFast';
      inferredEarMood = 'forward';
    } else if (isRequestPlayer) {
      // Spieler aktiv auffordern / Rufen: aufmerksam aufgerichtet, süß schiefer Kopf, artspezifische Geste!
      animHeadRoll = Math.sin(t * 2.0) * 0.22;

      if (this.species === 'dog') {
        // Hund: fröhliche Vorderpfoten Tippy-Taps, Propeller-Wedelschwanz & sichtbare Zunge!
        const tippy = Math.sin(t * 14.0);
        const tapL = Math.max(0, tippy);
        const tapR = Math.max(0, -tippy);
        targetY = Math.abs(tippy) * 0.026;
        midY = this._bodyBaseY - 0.008 + Math.abs(tippy) * 0.01;
        midRX = -0.18;
        chestY = this._chestBasePos.y + 0.018;
        chestRZ = tippy * 0.055;
        pelvisY = this._pelvisBasePos.y - 0.032;
        pelvisRX = 0.18;
        animHeadPitch = 0.12 - Math.abs(tippy) * 0.04;

        flX = 0.14 - tapL * 0.54; flLow = 0.08 + tapL * 0.56;
        frX = 0.14 - tapR * 0.54; frLow = 0.08 + tapR * 0.56;
        blX = -0.32; blLow = 0.42;
        brX = -0.32; brLow = 0.42;

        earBounce = Math.abs(tippy) * 0.22;
        inferredTailMood = 'wagFast';
        inferredEarMood = 'forward';
      } else if (this.species === 'rabbit') {
        // Kaninchen: niedliches Männchenmachen/Strecken nach oben mit zuckendem Näschen & gespitzten Ohren!
        const balance = Math.sin(t * 3.2);
        midY = this._bodyBaseY + 0.082 + Math.abs(balance) * 0.012;
        midRX = -0.78;
        chestY = this._chestBasePos.y + 0.045;
        chestZ = this._chestBasePos.z * 0.78;
        chestRX = -0.14;
        pelvisY = this._pelvisBasePos.y - 0.042;
        pelvisRX = 0.42;
        targetSY = 1.07 + Math.sin(t * 2.6) * 0.025;
        targetSX = 0.95;

        animHeadPitch = 0.82;
        headOffY = 0.018;

        flX = -0.52 + Math.sin(t * 5.0) * 0.08; flZ = 0.22; flLow = 0.86;
        frX = -0.52 - Math.sin(t * 5.0) * 0.08; frZ = -0.22; frLow = 0.86;
        blX = 0.34; blLow = -0.18;
        brX = 0.34; brLow = -0.18;

        inferredTailMood = 'happy';
        inferredEarMood = 'forward';
      } else if (this.species === 'hamster') {
        // Hamster: kleine Vorderpfötchen vor der Brust zusammen & eifriges Wackeln!
        const wiggle = Math.sin(t * 10.5);
        midY = this._bodyBaseY + 0.042 + Math.abs(wiggle) * 0.01;
        midRX = -0.62;
        midRY = Math.sin(t * 7.5) * 0.1;
        midRZ = wiggle * 0.12;
        chestY = this._chestBasePos.y + 0.025;
        chestRX = -0.12;
        pelvisY = this._pelvisBasePos.y - 0.028;
        pelvisRX = 0.36;
        targetSY = 1.05 + Math.abs(wiggle) * 0.03;

        animHeadPitch = 0.66;

        flX = -0.92 + wiggle * 0.14; flZ = 0.36; flLow = 0.58;
        frX = -0.92 - wiggle * 0.14; frZ = -0.36; frLow = 0.58;
        blX = 0.28; blLow = -0.12;
        brX = 0.28; brLow = -0.12;

        inferredTailMood = 'wagFast';
        inferredEarMood = 'forward';
      } else if (this.species === 'bird') {
        // Vogel: fröhliches Hüpfen & leichtes Flügel-Flattern!
        const hop = Math.abs(Math.sin(t * 9.5));
        const flutter = Math.sin(t * 20.0);
        targetY = hop * 0.095;
        midRX = -0.08 + hop * 0.12;
        targetSY = 1.0 + hop * 0.06;
        targetSX = 1.0 - hop * 0.03;
        animHeadPitch = -0.08;

        flX = -hop * 0.35; flLow = hop * 0.25;
        frX = -hop * 0.35; frLow = hop * 0.25;
        wingAngle = 0.28 + Math.abs(flutter) * 0.52;
        wingOuterAngle = 0.14 + Math.max(0, flutter) * 0.34;
        inferredTailMood = 'happy';
      } else {
        // Katze: aufmerksames Sitzen, rechte Vorderpfote winkt/stupst alle ~1.8s, stolzer Fragezeichen-Schwanz!
        const waveCycle = (((t / 1.8) % 1) + 1) % 1;
        let waveLift = 0;
        let waveNudge = 0;
        if (waveCycle < 0.55) {
          const p = waveCycle / 0.55;
          waveLift = Math.sin(p * Math.PI);
          waveNudge = Math.sin(p * Math.PI * 3.0) * waveLift;
        }

        midY = this._bodyBaseY - 0.015;
        midRX = -0.34;
        chestY = this._chestBasePos.y + 0.028;
        chestRX = -0.12;
        pelvisY = this._pelvisBasePos.y - 0.062;
        pelvisRX = 0.32;

        animHeadPitch = 0.34;

        flX = 0.38; flLow = 0.04;
        frX = 0.38 - waveLift * 1.48 - Math.max(0, waveNudge) * 0.24;
        frZ = -0.14 * waveLift;
        frLow = 0.04 - waveLift * 0.42 + waveNudge * 0.28;
        blX = -0.74; blLow = 0.88;
        brX = -0.74; brLow = 0.88;

        inferredTailMood = 'questionMark';
        inferredEarMood = 'forward';
      }
    } else if (isWatchTv) {
      // Aufmerksam sitzen & schauen
      midY = this._bodyBaseY - 0.02;
      midRX = -0.22;
      pelvisY = this._pelvisBasePos.y - 0.05;
      pelvisRX = 0.22;
      animHeadPitch = 0.12;
      animHeadRoll = Math.sin(t * 1.5) * 0.12;
      blX = -0.64; blLow = 0.78;
      brX = -0.64; brLow = 0.78;
      flX = 0.22; frX = 0.22;
      inferredTailMood = 'relaxed';
      inferredEarMood = 'curious';
    } else if (isStairs) {
      // Ausdrucksstarkes Treppensteigen (hoch: stairDir = +1, runter: stairDir = -1)
      // Three.js (+Z Blickrichtung): negative rotation.x hebt Kopf/Brust nach oben (+Y), positive senkt nach vorn-unten!
      const rawDir =
        petState && typeof petState.stairDir === 'number' && Number.isFinite(petState.stairDir)
          ? petState.stairDir
          : 1;
      const stairDir = rawDir < 0 ? -1 : 1;
      const goingUp = stairDir > 0;

      const pace = this.species === 'hamster' ? 14.5 : this.species === 'rabbit' ? 10.5 : 10.8;
      this._walkCycle += safeDt * pace;
      const w = this._walkCycle;

      // Körper entlang der Holztreppe neigen: beim Hochgehen Kopf klar höher als Po (-0.36), beim Runtergehen sanft nach vorn (+0.30)
      const bodySlope = goingUp ? -0.36 : 0.30;
      targetPitch = bodySlope * 0.38;
      midRX = bodySlope * 0.62 + Math.sin(w * 2) * 0.045;
      chestRX = goingUp ? -0.04 : 0.04;
      pelvisRX = goingUp ? 0.07 : -0.05;

      const stepBounce = Math.abs(Math.sin(w * 2));
      targetY = 0.028 + stepBounce * (goingUp ? 0.062 : 0.042);
      midY = this._bodyBaseY + (goingUp ? 0.012 : 0.004);
      midRY = Math.sin(w) * 0.075;
      chestRZ = Math.sin(w + Math.PI * 0.5) * 0.065;
      pelvisRZ = Math.sin(w) * 0.095;

      // Kopf blickt die Stufen hinauf bzw. vorausschauend nach vorn-unten
      animHeadPitch = (goingUp ? 0.08 : -0.06) + Math.sin(w * 2) * 0.04;
      animHeadRoll = Math.sin(w) * 0.06;
      headOffZ = goingUp ? 0.018 : 0.024;
      headOffY = goingUp ? 0.014 : -0.008;

      if (this.species === 'bird') {
        const hop = Math.abs(Math.sin(w));
        targetY = 0.04 + hop * 0.09;
        flX = Math.sin(w) * 0.55;
        frX = -Math.sin(w) * 0.55;
        wingAngle = 0.32 + hop * 0.48;
        wingOuterAngle = 0.16 + hop * 0.28;
      } else if (this.species === 'rabbit') {
        const hop = Math.max(0, Math.sin(w));
        const gather = Math.max(0, -Math.sin(w));
        targetY = 0.035 + hop * 0.14;
        flX = (goingUp ? -0.32 : 0.12) - hop * 0.65 + gather * 0.28;
        flLow = 0.35 + gather * 0.45;
        frX = (goingUp ? -0.32 : 0.12) - hop * 0.65 + gather * 0.28;
        frLow = 0.35 + gather * 0.45;
        blX = (goingUp ? 0.22 : -0.18) + hop * 0.85 - gather * 0.48;
        blLow = 0.2 + gather * 0.42;
        brX = (goingUp ? 0.22 : -0.18) + hop * 0.85 - gather * 0.48;
        brLow = 0.2 + gather * 0.42;
        earBounce = hop * 0.36;
      } else {
        // Deutlicher, taktfester Stufen-Kletter-Rhythmus für Vorder- & Hinterbeine
        const pBL = w;
        const pFL = w + Math.PI * 0.55;
        const pBR = w + Math.PI;
        const pFR = w + Math.PI * 1.55;

        const frontAmp = 0.68;
        const backAmp = 0.64;
        const frontBias = goingUp ? -0.26 : 0.18;
        const backBias = goingUp ? 0.16 : -0.14;
        const frontLift = goingUp ? 0.86 : 0.62;
        const backLift = goingUp ? 0.78 : 0.68;

        flX = frontBias + Math.sin(pFL) * frontAmp;
        flLow = Math.max(0, -Math.cos(pFL)) * frontLift + (goingUp ? 0.16 : 0.08);
        frX = frontBias + Math.sin(pFR) * frontAmp;
        frLow = Math.max(0, -Math.cos(pFR)) * frontLift + (goingUp ? 0.16 : 0.08);

        blX = backBias + Math.sin(pBL) * backAmp;
        blLow = Math.max(0, -Math.cos(pBL)) * backLift + (goingUp ? 0.12 : 0.14);
        brX = backBias + Math.sin(pBR) * backAmp;
        brLow = Math.max(0, -Math.cos(pBR)) * backLift + (goingUp ? 0.12 : 0.14);

        earBounce = stepBounce * (this.species === 'dog' ? 0.28 : 0.12);
      }

      // Balancierender Schwanz beim Treppensteigen
      inferredTailMood = this.species === 'dog' ? 'wagSlow' : 'happy';
      inferredEarMood = 'forward';
    } else if (isWalk) {
      if (isScurry || (this.species === 'hamster' && !isGallop)) {
        // HAMSTER-WUSELN ('scurry'): ultraschnelle, trippelnde Mini-Schrittchen (pace = 24) mit flitzendem rundem Körperchen!
        this._walkCycle += safeDt * 24.0 * unwellWalkMult;
        const w = this._walkCycle;

        targetY = Math.abs(Math.sin(w)) * 0.024;
        targetSX = 1.03 + Math.sin(w * 2) * 0.02;
        targetSZ = 1.04 - Math.sin(w * 2) * 0.02;

        midRY = Math.sin(w * 0.5) * 0.095;
        midRZ = Math.sin(w) * 0.065;
        chestRY = Math.sin(w * 0.5 + 0.4) * 0.07;
        pelvisRY = -Math.sin(w * 0.5) * 0.08;

        flX = Math.sin(w) * 0.58;
        flLow = Math.max(0, -Math.cos(w)) * 0.45;
        frX = Math.sin(w + Math.PI) * 0.58;
        frLow = Math.max(0, -Math.cos(w + Math.PI)) * 0.45;
        blX = Math.sin(w + Math.PI) * 0.58;
        blLow = Math.max(0, -Math.cos(w + Math.PI)) * 0.45;
        brX = Math.sin(w) * 0.58;
        brLow = Math.max(0, -Math.cos(w)) * 0.45;

        animHeadPitch = 0.05;
        earBounce = Math.abs(Math.sin(w)) * 0.1;
        inferredTailMood = 'wagFast';
        inferredEarMood = 'forward';
      } else if (this.species === 'rabbit') {
        // Kaninchen hoppeln mit kräftiger Wirbelsäulen-Biegung & Bogen!
        const pace = (isZoomies ? 16.5 : isGallop ? 14.0 : 8.2) * unwellWalkMult;
        this._walkCycle += safeDt * pace;
        const w = this._walkCycle;
        const hop = Math.max(0, Math.sin(w));
        const gather = Math.max(0, -Math.sin(w));

        targetY = hop * (isGallop ? 0.2 : 0.14);
        midRX = -Math.cos(w) * (isGallop ? 0.28 : 0.2);
        chestRX = gather * 0.24 - hop * 0.22;
        pelvisRX = -gather * 0.26 + hop * 0.26;
        flX = -hop * 0.72 + gather * 0.35;
        flLow = gather * 0.48;
        frX = -hop * 0.72 + gather * 0.35;
        frLow = gather * 0.48;
        blX = hop * 0.92 - gather * 0.58;
        blLow = -gather * 0.58;
        brX = hop * 0.92 - gather * 0.58;
        brLow = -gather * 0.58;
        earBounce = hop * 0.38;
        targetSY = 1.0 + hop * 0.08 - gather * 0.06;
        targetSX = 1.0 - hop * 0.04;
        inferredTailMood = 'happy';
        inferredEarMood = isGallop ? 'back' : 'forward';
      } else if (this.species === 'bird') {
        // Vogel hüpft flott auf beiden Beinchen mit leichtem Flügelflattern!
        const pace = (isGallop ? 14.5 : 10.0) * unwellWalkMult;
        this._walkCycle += safeDt * pace;
        const w = this._walkCycle;
        const hop = Math.abs(Math.sin(w));
        targetY = hop * (isGallop ? 0.11 : 0.065);
        midRX = 0.08 + hop * 0.1;
        flX = Math.sin(w) * 0.42;
        frX = -Math.sin(w) * 0.42;
        wingAngle = 0.2 + hop * 0.32;
        wingOuterAngle = 0.1 + hop * 0.22;
        inferredTailMood = 'happy';
      } else if (isGallop) {
        // KRAFTVOLLER SPRUNG-GALOPP ('gallop' / 'run' / 'zoomies'): pace = 16.5, Wirbelsäule krümmt & streckt sich stark (±0.28 rad),
        // Vorderbeine synchron-versetzt gegen Hinterbeine, echte sichtbare Schwebephase (+0.15m) & aerodynamische Ohren!
        const pace = 16.5 * unwellWalkMult;
        this._walkCycle += safeDt * pace;
        const w = this._walkCycle;

        const flex = Math.sin(w);
        const airborne = Math.max(0, Math.sin(w));
        const amp = isZoomies ? 0.96 : 0.88;

        targetY += airborne * 0.15;
        midY = this._bodyBaseY + Math.max(0, flex) * 0.04 - Math.max(0, -flex) * 0.015;
        midRX = Math.cos(w) * 0.26;

        chestRX = flex * 0.28;
        chestZ = this._chestBasePos.z * (1 - flex * 0.14);
        pelvisRX = -flex * 0.28;
        pelvisZ = this._pelvisBasePos.z * (1 - flex * 0.14);

        // Vorderbeine synchron-versetzt gegen die Hinterbeine (echter Drehgalopp!)
        const pFL = w;
        const pFR = w + 0.34;
        const pBL = w + Math.PI;
        const pBR = w + Math.PI + 0.34;

        flX = Math.sin(pFL) * amp;
        flLow = Math.max(0, -Math.cos(pFL)) * 0.74;
        frX = Math.sin(pFR) * amp;
        frLow = Math.max(0, -Math.cos(pFR)) * 0.74;
        blX = Math.sin(pBL) * amp;
        blLow = Math.max(0, -Math.cos(pBL)) * 0.68;
        brX = Math.sin(pBR) * amp;
        brLow = Math.max(0, -Math.cos(pBR)) * 0.68;

        animHeadPitch = -midRX * 0.55;
        earBounce = Math.abs(flex) * (this.species === 'dog' ? 0.4 : 0.16);
        inferredTailMood = this.species === 'dog' ? 'wagFast' : 'happy';
        inferredEarMood = 'back';
      } else if (this.species === 'dog') {
        // HUNDE-TRAB ('walk' / 'strut'): fröhlicher, leicht federnder Trab mit Wiggle-Butt, wippenden Schlappohren & Hechel-Zunge!
        const pace = (isStrut ? 10.6 : 9.2) * unwellWalkMult;
        this._walkCycle += safeDt * pace;
        const w = this._walkCycle;

        // Lively diagonaler Trab: FL+BR gegen FR+BL
        const pFL = w;
        const pBR = w + 0.18;
        const pFR = w + Math.PI;
        const pBL = w + Math.PI + 0.18;

        const amp = 0.56;
        const kneeLift = 0.52;

        flX = Math.sin(pFL) * amp;
        flLow = Math.max(0, -Math.cos(pFL)) * kneeLift;
        frX = Math.sin(pFR) * amp;
        frLow = Math.max(0, -Math.cos(pFR)) * kneeLift;
        blX = Math.sin(pBL) * amp;
        blLow = Math.max(0, -Math.cos(pBL)) * kneeLift;
        brX = Math.sin(pBR) * amp;
        brLow = Math.max(0, -Math.cos(pBR)) * kneeLift;

        // Federnder Gang + fröhlicher Wiggle-Butt!
        targetY = Math.abs(Math.sin(w)) * 0.044;
        midY = this._bodyBaseY + 0.01;
        midRX = -0.02 + Math.sin(w * 2) * 0.03;
        midRY = Math.sin(w - 0.35) * 0.09;
        chestRZ = Math.sin(pFL) * 0.065;
        pelvisRY = Math.sin(w) * 0.19;
        pelvisRZ = Math.sin(w) * 0.11;

        animHeadPitch = -0.10 + Math.sin(w * 2) * 0.03;
        animHeadRoll = Math.sin(w) * 0.05;
        earBounce = Math.abs(Math.sin(w)) * 0.36 + Math.sin(w) * 0.08;
        inferredTailMood = isStrut ? 'wagFast' : 'wagSlow';
        inferredEarMood = isStrut ? 'forward' : 'relaxed';
      } else {
        // KATZEN-SAMTPFOTEN-STOLZIEREN ('walk' / 'strut'): geschmeidiges, schulter-rollendes Gleiten mit hoch erhobenem Fragezeichen-Schwanz!
        const pace = 7.0 * unwellWalkMult;
        this._walkCycle += safeDt * pace;
        const w = this._walkCycle;

        // Authentische seitliche 4-Takt-Folge: BL -> FL -> BR -> FR
        const pBL = w;
        const pFL = w + Math.PI * 0.52;
        const pBR = w + Math.PI;
        const pFR = w + Math.PI * 1.52;

        const amp = 0.44;
        const kneeLift = 0.42;

        flX = Math.sin(pFL) * amp;
        flLow = Math.max(0, -Math.cos(pFL)) * kneeLift;
        frX = Math.sin(pFR) * amp;
        frLow = Math.max(0, -Math.cos(pFR)) * kneeLift;
        blX = Math.sin(pBL) * amp;
        blLow = Math.max(0, -Math.cos(pBL)) * kneeLift;
        brX = Math.sin(pBR) * amp;
        brLow = Math.max(0, -Math.cos(pBR)) * kneeLift;

        // Geschmeidiges schulter-rollendes Samtpfoten-Stolzieren
        targetY = Math.abs(Math.sin(w * 2)) * 0.015;
        midY = this._bodyBaseY + 0.012;
        midRX = 0;
        midRY = Math.sin(w) * 0.065;
        chestRY = Math.sin(pFL) * 0.065;
        chestRZ = Math.sin(pFL) * 0.095;
        pelvisRZ = Math.sin(pBL) * 0.075;

        animHeadPitch = -0.06;
        headOffZ = 0.012;
        earBounce = Math.abs(Math.sin(w)) * 0.07;
        inferredTailMood = this.species === 'cat' ? 'questionMark' : 'relaxed';
        inferredEarMood = isStrut ? 'curious' : 'relaxed';
      }
    } else {
      // Entspannter Idle-Zustand mit ruhiger Atmung
      const breath = Math.sin(t * 2.1);
      targetSY = 1 + breath * 0.022;
      targetSX = 1 - breath * 0.012;
      midY = this._bodyBaseY + breath * 0.004;
      if (this.species === 'bird') {
        wingAngle = 0.14 + breath * 0.04;
        wingOuterAngle = 0.06;
        animHeadRoll = Math.sin(t * 1.1) * 0.14;
      }
      inferredTailMood = this.species === 'dog' ? 'wagSlow' : 'relaxed';
      inferredEarMood = 'relaxed';
    }

    // Sichtbare Krankheits-, Trägheits- & Tiefstimmungs-Modulation (sanft überlagert, auch aus der Ferne klar lesbar!)
    if (isUnwell && !isSleep && !isCuddle && !isBelly && !isCarried && !isAnyTrick) {
      if (!isWallReach && !isStandUp) {
        animHeadPitch += 0.16;
        headOffY -= 0.016;
        midY -= 0.012;
      }
      if (isWalk) {
        targetY *= 0.55;
      }
      if (condition === 'pawSplinter' && this.species !== 'bird') {
        // Pfötchen mit Pflaster schonend leicht anziehen
        frX = Math.min(frX, -0.38);
        frLow = Math.max(frLow, 0.62);
      }
      if (condition === 'tummyAche') {
        // Klar erkennbarer leicht gerundeter Bauch-Buckel!
        midY += 0.042;
        midSY *= 1.13;
        midRX += 0.22;
        chestRX -= 0.12;
        pelvisRX -= 0.14;
      }
      if (condition === 'sniffles' || condition === 'tummyAche') {
        // Dezentes Fröstel-Zittern in kurzen Schauern
        const shiverBurst = Math.pow(Math.max(0, Math.sin(t * 1.45)), 6);
        const shiver = shiverBurst * Math.sin(t * 36.0) * 0.044;
        midRZ += shiver;
        chestRZ += shiver * 0.8;
        animHeadRoll += shiver * 0.7;
      }
      if (!explicitEarMood && inferredEarMood !== 'airplane' && inferredEarMood !== 'back') {
        inferredEarMood = 'droopy';
      }
      if (!explicitTailMood && (inferredTailMood === 'relaxed' || inferredTailMood === 'wagSlow' || inferredTailMood === 'questionMark' || inferredTailMood === 'happy')) {
        inferredTailMood = 'droopy';
      }
    }

    // Schlechte Kern-Parameter direkt am 3D-Tier sichtbar (Müde / Durstig / Hungrig)!
    if (isVeryTired && !isBelly && !isCuddle) {
      // Langsames müdes Kopfnicken & sanftes Gähnen
      const sleepyNod = Math.sin(t * 1.45);
      const yawnWave = Math.pow(Math.max(0, Math.sin(t * 0.92)), 8);
      animHeadPitch += 0.18 + sleepyNod * 0.12 - yawnWave * 0.28;
      headOffY -= 0.014 - yawnWave * 0.012;
      targetSY *= 1.0 - 0.025 + yawnWave * 0.065;
      targetSX *= 1.0 + 0.02 - yawnWave * 0.025;
      if (!explicitEarMood && inferredEarMood === 'relaxed') {
        inferredEarMood = 'droopy';
      }
    }
    if (isVeryThirsty && !isBelly && !isCuddle) {
      // Schnellerer Hechel-Atemrhythmus (Zunge wird unten für alle Säuger sichtbar animiert!)
      const pantBreath = Math.sin(t * 7.8);
      targetSY += pantBreath * 0.032;
      targetSX -= pantBreath * 0.018;
      animHeadPitch += 0.06 + pantBreath * 0.03;
    }
    if (isVeryHungry && !isBelly && !isCuddle && !isWallReach && !isStandUp) {
      // Spürbar leicht geduckte Haltung + dezentes Bauchgrummel-Wackeln!
      const rumbleBurst = Math.pow(Math.max(0, Math.sin(t * 1.65)), 6);
      const rumble = rumbleBurst * Math.sin(t * 32.0);
      targetY -= 0.036;
      midY -= 0.02;
      animHeadPitch += 0.14;
      headOffY -= 0.014;
      midRZ += rumble * 0.065;
      targetSX += Math.abs(rumble) * 0.045;
      targetSY -= Math.abs(rumble) * 0.035;
      if (!isWalk && this.species !== 'bird') {
        flX -= 0.14; flLow += 0.24;
        frX -= 0.14; frLow += 0.24;
        blX -= 0.16; blLow += 0.26;
        brX -= 0.16; brLow += 0.26;
      }
    }

    const activeTailMood = explicitTailMood || inferredTailMood;
    const activeEarMood = explicitEarMood || inferredEarMood;

    // Root-Transformationen weich interpolieren
    this._rootY = lerp(this._rootY, targetY, isTrickJump ? Math.min(1, smooth * 1.6) : smooth);
    this._rootPitch = lerp(this._rootPitch, targetPitch, smooth);
    if (trickRollAngle !== null) {
      this._rootRoll = trickRollAngle;
    } else {
      const wrappedRoll = (((this._rootRoll + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      this._rootRoll = lerp(wrappedRoll, targetRoll, smooth);
      if (Math.abs(this._rootRoll - targetRoll) < 0.0005) this._rootRoll = targetRoll;
    }
    if (trickSpinYaw !== null) {
      this._rootYaw = trickSpinYaw;
    } else if (isTailChase) {
      const spin = (t * 5.2) % (Math.PI * 2);
      this._rootYaw = spin < 0 ? spin + Math.PI * 2 : spin;
    } else {
      const wrapped = (((this._rootYaw + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      this._rootYaw = lerp(wrapped, 0, smooth);
      if (Math.abs(this._rootYaw) < 0.0005) this._rootYaw = 0;
    }
    this._scaleX = lerp(this._scaleX, targetSX, smooth);
    this._scaleY = lerp(this._scaleY, targetSY, smooth);
    this._scaleZ = lerp(this._scaleZ, targetSZ, smooth);

    this.root.position.y = this._rootY;
    this.root.rotation.x = this._rootPitch;
    this.root.rotation.y = this._rootYaw;
    this.root.rotation.z = this._rootRoll;
    this.root.scale.set(this._scaleX, this._scaleY, this._scaleZ);

    // 3-Segment-Wirbelsäule weich interpolieren
    this.spineMid.position.x = lerp(this.spineMid.position.x, midX, smooth);
    this.spineMid.position.y = lerp(this.spineMid.position.y, midY, smooth);
    this.spineMid.position.z = lerp(this.spineMid.position.z, midZ, smooth);
    this.spineMid.rotation.x = lerp(this.spineMid.rotation.x, midRX, smooth);
    this.spineMid.rotation.y = lerp(this.spineMid.rotation.y, midRY, smooth);
    this.spineMid.rotation.z = lerp(this.spineMid.rotation.z, midRZ, smooth);
    if (this.midTorsoMesh) {
      const baseScaleY = this.species === 'bird' ? 1.0 : this.species === 'cat' ? 0.9 : 0.94;
      this.midTorsoMesh.scale.y = lerp(this.midTorsoMesh.scale.y, baseScaleY * midSY, smooth);
    }

    this.spineChest.position.x = lerp(this.spineChest.position.x, chestX, smooth);
    this.spineChest.position.y = lerp(this.spineChest.position.y, chestY, smooth);
    this.spineChest.position.z = lerp(this.spineChest.position.z, chestZ, smooth);
    this.spineChest.rotation.x = lerp(this.spineChest.rotation.x, chestRX, smooth);
    this.spineChest.rotation.y = lerp(this.spineChest.rotation.y, chestRY, smooth);
    this.spineChest.rotation.z = lerp(this.spineChest.rotation.z, chestRZ, smooth);

    this.spinePelvis.position.x = lerp(this.spinePelvis.position.x, pelvisX, smooth);
    this.spinePelvis.position.y = lerp(this.spinePelvis.position.y, pelvisY, smooth);
    this.spinePelvis.position.z = lerp(this.spinePelvis.position.z, pelvisZ, smooth);
    this.spinePelvis.rotation.x = lerp(this.spinePelvis.rotation.x, pelvisRX, smooth);
    this.spinePelvis.rotation.y = lerp(this.spinePelvis.rotation.y, pelvisRY, smooth);
    this.spinePelvis.rotation.z = lerp(this.spinePelvis.rotation.z, pelvisRZ, smooth);

    // Bodenschatten bleibt IMMER stabil am Boden (kompensiert jumpY und bleibt bei isBelly/isTrickRoll fest drunter!)
    this.shadowMesh.position.y = 0.016 - jumpOffset / 1.24;
    const airHeight = Math.max(0, (isBelly || isTrickRoll ? 0 : this._rootY) + jumpOffset);
    const heightFactor = clamp(1 - airHeight * 0.72, 0.38, 1.06);
    this.shadowMesh.scale.set(heightFactor, heightFactor, 1);
    this.shadowMat.opacity = clamp(0.84 * heightFactor, 0.22, 0.85);

    // Hunde-Kratzreflex auch bei gesetztem kickLeg außerhalb von belly/petted
    if (this.species === 'dog' && kickLeg && !isBelly && !isPetted) {
      const kick = Math.sin(t * 22.0);
      brX = -0.40 + kick * 0.42;
      brLow = 0.70 + kick * 0.42;
    }

    // 2-teilige Beine animieren
    const applyLeg = (leg, rx, rz, lowX) => {
      if (!leg) return;
      leg.rotation.x = lerp(leg.rotation.x, rx, smooth);
      leg.rotation.z = lerp(leg.rotation.z, rz, smooth);
      if (leg.lower) {
        leg.lower.rotation.x = lerp(leg.lower.rotation.x, lowX, smooth);
      }
    };
    applyLeg(this.legs.fl, flX, flZ, flLow);
    applyLeg(this.legs.fr, frX, frZ, frLow);
    applyLeg(this.legs.bl, blX, blZ, blLow);
    applyLeg(this.legs.br, brX, brZ, brLow);

    // Ausfahrbare kleine weiße Katzenkrallen
    if (this.claws.length > 0) {
      this._clawExtend = lerp(this._clawExtend, targetClawExtend, smooth * 1.3);
      const visible = this._clawExtend > 0.025;
      for (const claw of this.claws) {
        claw.visible = visible;
        if (visible) {
          claw.scale.setScalar(this._clawExtend);
        }
      }
    }

    // 2-teilige Vogelflügel animieren (unterstützt asymmetrisches Winken bei trickPaw!)
    if (this.wings.l && this.wings.r) {
      const targetWingL = wingAngleL !== null ? wingAngleL : wingAngle;
      const targetWingR = wingAngleR !== null ? wingAngleR : wingAngle;
      const targetOuterL = wingOuterL !== null ? wingOuterL : wingOuterAngle;
      const targetOuterR = wingOuterR !== null ? wingOuterR : wingOuterAngle;
      this.wings.l.rotation.z = lerp(this.wings.l.rotation.z, targetWingL, smooth * 1.45);
      this.wings.r.rotation.z = lerp(this.wings.r.rotation.z, -targetWingR, smooth * 1.45);
      if (this.wings.lOuter && this.wings.rOuter) {
        this.wings.lOuter.rotation.z = lerp(this.wings.lOuter.rotation.z, targetOuterL, smooth * 1.45);
        this.wings.rOuter.rotation.z = lerp(this.wings.rOuter.rotation.z, -targetOuterR, smooth * 1.45);
      }
    }

    // 5-Segment-Stimmungsschwanz animieren
    this._updateTail(t, smooth, activeTailMood, isSleep, isCuddle, isBelly, isFly);

    // Ohren-Stimmung anwenden
    this._updateEars(t, smooth, activeEarMood, earBounce);

    // Schnurrhaare leicht nach vorn/hinten richten
    if (this.whiskersL && this.whiskersR) {
      this.whiskersL.rotation.y = lerp(this.whiskersL.rotation.y, targetWhiskerYaw, smooth);
      this.whiskersR.rotation.y = lerp(this.whiskersR.rotation.y, -targetWhiskerYaw, smooth);
    }

    // Zuckendes Hasen-/Hamsternäschen & Schnuppern bei noseGreet / sniffTrail / requestPlayer / standUp / scurry / thump
    if (
      this.noseMesh &&
      (this.species === 'rabbit' || this.species === 'hamster' || isNoseGreet || isStandUp || isSniffTrail || isThump)
    ) {
      const freq = isStandUp || isSniffTrail ? 20.0 : isRequestPlayer || isScurry || isThump ? 18.0 : isNoseGreet ? 12.0 : 14.0;
      const amp = isStandUp ? 0.006 : isRequestPlayer || isSniffTrail ? 0.0055 : isNoseGreet ? 0.0035 : 0.004;
      this.noseMesh.position.y = this._noseBaseY + Math.sin(t * freq) * amp;
    }

    // Sichtbarer 3D-Ball im Hundemaul & herumgetragenes 3D-Item im Maul
    if (this.carriedBallMesh) {
      this.carriedBallMesh.visible = carryingBall;
    }
    const hasMouthCarry = Boolean(carryingItem) && !carryingBall;
    if (hasMouthCarry) {
      this._setMouthCarryItem(carryingItem);
      this.mouthItemMount.visible = true;
    } else {
      if (this._currentCarryItemKey !== null) {
        this._setMouthCarryItem(null);
      }
      this.mouthItemMount.visible = false;
    }

    // Sichtbare 3D-Krankheits- & Fellpflege-Details aktualisieren
    if (this.sniffleDetailGroup) {
      this.sniffleDetailGroup.visible = condition === 'sniffles';
    }
    if (this.sniffleScarfGroup) {
      this.sniffleScarfGroup.visible = condition === 'sniffles';
    }
    if (this.pawBandageGroup) {
      this.pawBandageGroup.visible = condition === 'pawSplinter';
    }
    if (this.tummyFeverGroup) {
      this.tummyFeverGroup.visible = condition === 'tummyAche';
    }
    if (this._scruffyTuftGroups.length > 0) {
      const showScruffy = groomingVal < 0.25;
      for (const tg of this._scruffyTuftGroups) {
        tg.visible = showScruffy;
      }
    }

    // Hechel-Zunge für ALLE Säuger (Hund dauerhaft lebendig + stärker bei Durst; Katze/Kaninchen/Hamster deutlich sichtbar bei Durst/Trinken!)
    if (this.tongueMesh) {
      const canShowTongue = !carryingBall && !hasMouthCarry && !isSleep && !isSheepish;
      if (this.species === 'dog') {
        this.tongueMesh.visible = canShowTongue;
        const activePant =
          isVeryThirsty || isRequestPlayer || isSitWait || isPetted || isPlayBow || isGallop ||
          isDrink || isTailChase || isShakeOff || isGuardWatch || isAngryBark || isWalk || isAnyTrick;
        const pantFreq = isVeryThirsty ? 17.5 : isAngryBark ? 19.0 : isGallop || isPlayBow || isShakeOff ? 15.0 : isSitWait || isPetted ? 11.5 : 12.5;
        const pantAmp = isVeryThirsty ? 0.32 : isAngryBark ? 0.28 : isGallop || isPlayBow ? 0.22 : isSitWait || isPetted || isRequestPlayer ? 0.18 : 0.12;
        const pant = activePant ? (isVeryThirsty ? 1.28 : 1.12) + Math.sin(t * pantFreq) * pantAmp : 0.94;
        this.tongueMesh.scale.y = lerp(this.tongueMesh.scale.y, 1.45 * pant, smooth);
      } else {
        const showMammalTongue = canShowTongue && (isVeryThirsty || isDrink);
        this.tongueMesh.visible = showMammalTongue;
        if (showMammalTongue) {
          const pantFreq = isVeryThirsty ? 16.5 : 10.5;
          const pantAmp = isVeryThirsty ? 0.30 : 0.18;
          const pant = (isVeryThirsty ? 1.24 : 1.02) + Math.sin(t * pantFreq) * pantAmp;
          this.tongueMesh.scale.y = lerp(this.tongueMesh.scale.y, 1.35 * pant, smooth);
        }
      }
    }

    // Dehnbare Hamster-Backen (1.0 normal -> 1.65 prall vollgehamstert!)
    if (this.cheekL && this.cheekR) {
      const rawPuff = petState && typeof petState === 'object' ? finiteOr(Number(petState.cheekPuff), 0) : 0;
      const targetPuff = clamp(rawPuff, 0, 1);
      this._cheekPuff = lerp(this._cheekPuff, targetPuff, smooth * 0.65);
      const puffScale = 1.0 + this._cheekPuff * 0.65;
      const puffOutX = this._cheekPuff * 0.022;
      for (const [cheek, side] of [[this.cheekL, -1], [this.cheekR, 1]]) {
        const bs = cheek.userData.baseScale || { x: 1.15, y: 0.92, z: 0.95 };
        const bp = cheek.userData.basePos || { x: side * 0.078, y: -0.032, z: 0.075 };
        cheek.scale.set(
          bs.x * puffScale,
          bs.y * (1 + (puffScale - 1) * 0.88),
          bs.z * (1 + (puffScale - 1) * 0.92)
        );
        cheek.position.set(bp.x + side * puffOutX, bp.y - puffOutX * 0.2, bp.z + puffOutX * 0.32);
      }
    }

    // Kopf-Position & aktiver Augen-/Kopfkontakt Richtung lookTarget (z. B. Kamera im 3D-Fokus oder Wand-Laser!)
    this.headPivot.position.x = lerp(this.headPivot.position.x, this._headBasePos.x + headOffX, smooth);
    this.headPivot.position.y = lerp(this.headPivot.position.y, this._headBasePos.y + headOffY, smooth);
    this.headPivot.position.z = lerp(this.headPivot.position.z, this._headBasePos.z + headOffZ, smooth);

    let desiredYaw = animHeadYaw;
    let desiredPitch = animHeadPitch;
    let targetPupilX = isSheepish ? -Math.sin(t * 2.2) * 0.11 : 0;
    let targetPupilY = isSheepish ? 0.13 : 0;
    if (
      lookTarget &&
      !isSleep && !isEat && !isDrink && !isDig && !isGroom && !isMutualGroom && !isRub &&
      !isKnead && !isTailChase && !isGroggy && !isShakeOff && !isSing && !isSniffTrail && !isSheepish &&
      !isTrickSpin && !isTrickRoll
    ) {
      const lx = finiteOr(Array.isArray(lookTarget) ? lookTarget[0] : lookTarget.x, 0);
      const ly = finiteOr(Array.isArray(lookTarget) ? lookTarget[1] : lookTarget.y, this._headBaseY);
      const lz = finiteOr(Array.isArray(lookTarget) ? lookTarget[2] : lookTarget.z, 0);
      this.group.updateMatrixWorld(false);
      this._tmpVec.set(lx, ly, lz);
      this.group.worldToLocal(this._tmpVec);
      const dx = this._tmpVec.x;
      const dy = this._tmpVec.y - this._headBaseY;
      const dz = this._tmpVec.z - (this._chestBasePos.z + this._headBasePos.z);
      const horiz = Math.hypot(dx, dz);
      if (horiz > 0.15) {
        const lookWeight = isBelly ? 0.35 : isAngryBark ? 0.45 : 1.0;
        const rawYaw = Math.atan2(dx, dz);
        const rawPitch = -Math.atan2(dy, horiz);
        const clampedYaw = clamp(rawYaw, -0.82, 0.82);
        const minPitch = isWallReach ? -0.72 : -0.38;
        const clampedPitch = clamp(rawPitch, minPitch, 0.38);
        desiredYaw = lerp(animHeadYaw, clampedYaw + animHeadYaw * 0.25, lookWeight);
        desiredPitch = lerp(animHeadPitch, clampedPitch + animHeadPitch * 0.65, lookWeight);
        // Subtiles Pupillen-Nachziehen für echten Blickkontakt in Nahaufnahmen
        targetPupilX = clamp((rawYaw - clampedYaw * 0.72) * 0.42, -0.18, 0.18);
        targetPupilY = clamp(-(rawPitch - clampedPitch * 0.72) * 0.36, -0.14, 0.14);
      }
    }

    this._headYaw = lerp(this._headYaw, desiredYaw, smooth * 0.76);
    this._headPitch = lerp(this._headPitch, desiredPitch, smooth * 0.78);
    this._headRoll = lerp(this._headRoll, animHeadRoll, smooth * 0.75);
    this.headPivot.rotation.set(this._headPitch, this._headYaw, this._headRoll);

    // Pupillen-Weite & sanfter Blickkontakt (riesige Jagd-Pupillen 1.48 bei Stalk & 1.44 bei WallReach!)
    const isHuntingOrPlay =
      isZoomies ||
      isPlayBow ||
      isPlayObject ||
      isTailChase ||
      isJump ||
      isClimb ||
      isBinky ||
      isFetchReturn ||
      mode === 'play' ||
      mode === 'playing' ||
      mode === 'chasetoy' ||
      mode === 'chasebutterfly' ||
      mode === 'socialplay';
    const targetPupilScale = explicitPupilScale !== null
      ? explicitPupilScale
      : isStalk || isHiding
        ? 1.44
        : isWallReach
          ? 1.44
          : isHuntingOrPlay
            ? 1.38
            : isRequestPlayer || isStandUp || isSitWait || isSheepish || isAnyTrick
              ? 1.36
              : isCarried
                ? 1.24
                : isArchBack || isPawTap || isGuardWatch || isAngryBark || isThump
                  ? 1.26
                  : 1.0;

    this._pupilScale = lerp(this._pupilScale, targetPupilScale, smooth * 0.9);
    this._pupilLookX = lerp(this._pupilLookX, targetPupilX, smooth * 0.85);
    this._pupilLookY = lerp(this._pupilLookY, targetPupilY, smooth * 0.85);
    for (const pupil of this.pupils) {
      const r = pupil.userData.radius || 0.044;
      pupil.scale.set(this._pupilScale, 1.06 * this._pupilScale, 0.72);
      const baseZ = pupil.userData.baseZ || 0.018;
      pupil.position.x = this._pupilLookX * r;
      pupil.position.y = this._pupilLookY * r;
      pupil.position.z = baseZ + (this._pupilScale - 1) * 0.005;
    }

    // Augen-Ausdruck: glückliche `^ ^` Augen, verschlafene halb geschlossene Lider (groggy / sehr müde), langsames Blinzeln oder normales Blinzeln
    const showHappyEyes =
      isPetted || isCuddle || isSleep || isBelly || isMutualGroom || isRub || isKnead || trickHappyEyes ||
      (isSing && Math.sin(t * 4.5) > 0.35) ||
      (isStretch && Math.sin(t * 2.2) > 0.25);

    this.happyEyesGroup.visible = showHappyEyes;
    this.openEyesGroup.visible = !showHappyEyes;

    // Ausdrucksstarke Augenbrauen-/Lid-Bögen dynamisch nach Stimmung formen!
    if (this.eyebrows.length > 0) {
      for (const b of this.eyebrows) {
        let lift = 0;
        let tilt = 0;
        if (isGroggy || isVeryTired) {
          // Müde, halb gesenkte Lider beim Aufgewecktwerden oder tiefer Erschöpfung
          lift = -b.radius * 0.26;
          tilt = b.side * -0.18;
        } else if (showHappyEyes || isAnyTrick) {
          lift = b.radius * 0.2;
          tilt = b.side * -0.08;
        } else if (isSheepish) {
          // Herzerwärmende reumütige "Tut mir leid"-Brauen!
          lift = b.radius * 0.12;
          tilt = b.side * -0.32;
        } else if (isCarried) {
          // Neugierig-überraschte Brauen beim Schwebeflug am Kragen!
          lift = b.radius * (b.side > 0 ? 0.22 : 0.12);
          tilt = b.side * -0.14;
        } else if (isUnwell || isVeryHungry) {
          // Sanft matte, leicht besorgte / bittende Brauen bei Unwohlsein oder großem Hunger
          lift = -b.radius * 0.14;
          tilt = b.side * -0.26;
        } else if (isAngryBark) {
          // Frech-aufgeregte, zusammengekniffene Bell-Brauen!
          lift = -b.radius * 0.22;
          tilt = b.side * 0.42;
        } else if (isArchBack || isPawTap || isGuardWatch || isThump) {
          lift = -b.radius * 0.14;
          tilt = b.side * 0.34;
        } else if (isStalk || isWallReach || isPlayBow || isPlayObject) {
          // Verspielt-konzentrierter Jagdblick wie im Stop-Motion-Mockup!
          lift = -b.radius * 0.10;
          tilt = b.side * 0.24;
        } else if (isRequestPlayer || isNoseGreet || isWatchTv || isStandUp || isSitWait) {
          // Süßer neugieriger Blick (eine Braue minimal höher)
          lift = b.radius * (b.side > 0 ? 0.18 : 0.08);
          tilt = b.side * -0.10;
        } else if (isFetchReturn) {
          lift = b.radius * 0.14;
          tilt = b.side * -0.06;
        }
        b.mesh.position.y = lerp(b.mesh.position.y, b.baseY + lift, smooth * 0.85);
        b.mesh.rotation.z = lerp(b.mesh.rotation.z, b.baseRotZ + tilt, smooth * 0.85);
      }
    }

    if (!showHappyEyes) {
      if (isGroggy || isVeryTired) {
        // Sichtbar halb geschlossene müde Augenlider (groggy oder energy < 0.25)!
        const sleepyLid = (isVeryTired ? 0.42 : 0.44) + Math.sin(t * 2.0) * 0.06;
        this.openEyesGroup.scale.y = lerp(this.openEyesGroup.scale.y, sleepyLid, smooth);
      } else if (isNoseGreet || isRequestPlayer) {
        // Sanftes langsames Katzen-Blinzeln ("Ich mag dich!")
        this._slowBlinkTimer -= safeDt;
        if (this._slowBlinkTimer <= 0 && !this._isSlowBlinking) {
          this._isSlowBlinking = true;
          this._slowBlinkProgress = 0;
        }
        if (this._isSlowBlinking) {
          this._slowBlinkProgress += safeDt / 0.68;
          if (this._slowBlinkProgress >= 1) {
            this._isSlowBlinking = false;
            this._slowBlinkTimer = 1.4;
            this.openEyesGroup.scale.y = 1;
          } else {
            const slowWave = Math.sin(this._slowBlinkProgress * Math.PI);
            this.openEyesGroup.scale.y = Math.max(0.08, 1 - slowWave * 0.92);
          }
        } else {
          this.openEyesGroup.scale.y = lerp(this.openEyesGroup.scale.y, 1, smooth);
        }
      } else {
        this._isSlowBlinking = false;
        this._blinkTimer -= safeDt;
        if (this._blinkTimer <= 0 && !this._isBlinking) {
          this._isBlinking = true;
          this._blinkProgress = 0;
        }
        if (this._isBlinking) {
          this._blinkProgress += safeDt / 0.14;
          if (this._blinkProgress >= 1) {
            this._isBlinking = false;
            this._blinkTimer = 2.4 + Math.random() * 3.4;
            this.openEyesGroup.scale.y = 1;
          } else {
            const blinkWave = Math.sin(this._blinkProgress * Math.PI);
            this.openEyesGroup.scale.y = Math.max(0.08, 1 - blinkWave * 0.92);
          }
        } else {
          const restEyeOpen = isUnwell && !isCarried ? 0.68 : 1.0;
          this.openEyesGroup.scale.y = lerp(this.openEyesGroup.scale.y, restEyeOpen, smooth);
        }
      }
    }

    // Sanftes Feenflügel-Flattern im Takt von Atmung, Laufen & Freudesprüngen!
    if (this._fairyWingPivots && this.accessoryGroup && this.accessoryGroup.visible) {
      const { left, right } = this._fairyWingPivots;
      const isMoving = speed > 0.12;
      const isExcited = isBinky || isAnyTrick || jumpOffset > 0.04 || flyHeight > 0.05;
      const flutterFreq = isSleep ? 1.4 : isExcited ? 16.0 : isMoving ? 10.5 : 3.4;
      const flutterAmp = isSleep ? 0.06 : isExcited ? 0.44 : isMoving ? 0.28 : 0.14;
      const wave = Math.sin(t * flutterFreq) * flutterAmp;
      const sleepFold = isSleep ? 0.26 : 0;

      for (const pivot of [left, right]) {
        if (!pivot) continue;
        const side = pivot.userData.side || 1;
        const targetY = (pivot.userData.baseRotY || 0) + side * (wave * 0.72 - sleepFold);
        const targetZ = (pivot.userData.baseRotZ || 0) + side * (wave * 0.85 - sleepFold * 0.65);
        pivot.rotation.y = lerp(pivot.rotation.y, targetY, smooth);
        pivot.rotation.z = lerp(pivot.rotation.z, targetZ, smooth);
      }
    }
  }

  dispose() {
    disposeGroup(this.root);
    if (this.shadowMesh) {
      this.shadowMesh.geometry.dispose();
      this.shadowMat.dispose();
    }
    this.group.parent?.remove(this.group);
  }
}
