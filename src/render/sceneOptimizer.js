import * as THREE from '../../vendor/three.module.min.js';

const DEFAULT_SUN_BOUNDS = {
  minX: -22,
  maxX: 25,
  minZ: -12,
  maxZ: 13
};

// Bekannte reine Sichtbarkeits-Container (werden per `.visible` umgeschaltet, aber nie transformiert).
// Statische Kind-Meshes innerhalb dieser Container dürfen sauber *innerhalb* ihres jeweiligen Containers gebatcht werden.
const VISIBILITY_BUCKET_KEYS = new Set([
  'seasonPropGroups',
  'appleBlossomGroup',
  'pondLotusGroup',
  'loftLockedGroup',
  'loftUnlockedGroup',
  'classicLoftRoofGroup',
  'upperFloorGroup',
  'bedroomUnlockedGroup',
  'bedroomLockedGroup',
  'atelierUnlockedGroup',
  'atelierLockedGroup',
  'atelierGlassRoofGroup',
  'atelierClosedRoofGroup',
  'gardenUpgradeGroup',
  'gardenOpenDoorsGroup'
]);

// Statische Hover-Container (nur für Raycast-Hover-Tooltips referenziert; keine Transformation/Animation).
// Sofern nicht anderweitig animiert/interaktiv, dürfen ihre statischen Kinder *innerhalb* des jeweiligen Containers gebatcht werden.
const HOVER_BUCKET_KEYS = new Set([
  'hoverTargets',
  'hoverStaticTargets',
  'frontBenchGroup',
  'eastBenchGroup',
  'bikeRackGroup',
  'bakeryGroup',
  'blumenLieslGroup',
  'loftTentGroup'
]);

// Container, deren Gruppe selbst sanft animiert wird (z. B. Squash-Bounce, Wind-Wiegen, Wolken-Drift),
// deren Kind-Meshes aber starr relativ zum Container sind. Ihre Kinder dürfen *innerhalb*
// des Containers gebatcht werden; der Container selbst behält `matrixAutoUpdate = true`!
const RIGID_ANIMATED_BUCKET_KEYS = new Set([
  '_seasonBounceTargets',
  'skyClouds',
  'creekReeds',
  'valleyReeds',
  'lilyPads'
]);

// Statische Raycast-Array-Properties, die beim Batching automatisch aktualisiert werden (Einträge ersetzen statt überspringen)
const SYNCED_RAYCAST_ARRAY_KEYS = new Set([
  'petDropStaticMeshes',
  'climbableSurfaceMeshes'
]);

// Einheitliche Arrays aus statischen Gruppen/Meshes, bei denen ausschließlich `.visible` synchron umgeschaltet wird
// (z. B. 65 Garten-Randblümchen oder 13 Winter-Schneehauben).
const UNIFORM_TOGGLE_ARRAY_KEYS = new Set([
  'gardenBorderBlooms',
  'winterSnowMeshes'
]);
// Top-Level-Referenzen, die beim rekursiven Scan übersprungen werden
const SKIP_SCAN_KEYS = new Set([
  'scene',
  'root',
  'parent',
  'children',
  'feltBump',
  'shadowTex',
  'ownedTextures',
  'skyCanvas',
  'skyCtx',
  'skyTexture',
  'creekWaterTex',
  'valleyWaterTex',
  'petDropBeamTex',
  '_mysteryParcelHaloTex'
]);

// userData-Flags, die ein Mesh (oder dessen gesamten Teilbaum) vom Batching ausschließen
// Hinweis: `petDrop` & `climbSurface` werden gesondert über eigene Signaturen sicher pro identischer Fläche gebatcht!
const FORBIDDEN_USERDATA_KEYS = [
  'interact',
  'furnitureUid',
  'petId',
  'lightRoom',
  'room',
  'roomId',
  'noBatch',
  'floorRoom',
  'wallRoom',
  'visitorId',
  'walkerId',
  'npcId'
];

function hasForbiddenUserData(obj) {
  const ud = obj?.userData;
  if (!ud || typeof ud !== 'object') return false;
  for (let i = 0; i < FORBIDDEN_USERDATA_KEYS.length; i++) {
    const key = FORBIDDEN_USERDATA_KEYS[i];
    if (ud[key] !== undefined && ud[key] !== null && ud[key] !== false) {
      return true;
    }
  }
  return false;
}

function collectMaterialsFromObjectTree(obj, targetSet) {
  if (!obj || typeof obj.traverse !== 'function') return;
  obj.traverse((child) => {
    if (!child.material) return;
    if (Array.isArray(child.material)) {
      for (let i = 0; i < child.material.length; i++) {
        if (child.material[i]) targetSet.add(child.material[i]);
      }
    } else {
      targetSet.add(child.material);
    }
  });
}

function collectObjectsShallow(value, outSet) {
  if (!value || typeof value !== 'object') return;
  if (value.isObject3D) {
    outSet.add(value);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const item = value[i];
      if (item?.isObject3D) outSet.add(item);
      else if (item?.group?.isObject3D) outSet.add(item.group);
    }
    return;
  }
  if (value instanceof Set || value instanceof Map) {
    for (const v of value.values()) {
      if (v?.isObject3D) outSet.add(v);
      else if (v?.group?.isObject3D) outSet.add(v.group);
    }
    return;
  }
  for (const key of Object.keys(value)) {
    const v = value[key];
    if (v?.isObject3D) outSet.add(v);
    else if (v?.group?.isObject3D) outSet.add(v.group);
  }
}

function collectNoBatchMaterials(ownerObj, noBatchMaterials, protectedMaterials) {
  if (!ownerObj || typeof ownerObj !== 'object') return;
  // roomStyleTargets (Wände, Akzente, Böden pro Raum) & cutawayWalls (Die-Sims-Cutaway)
  const sources = [ownerObj.roomStyleTargets, ownerObj.cutawayWalls];
  const seen = new WeakSet();
  const walk = (val, depth) => {
    if (!val || typeof val !== 'object' || depth > 5 || seen.has(val)) return;
    seen.add(val);
    if (val.isMaterial) {
      noBatchMaterials.add(val);
      protectedMaterials.add(val);
      return;
    }
    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i++) walk(val[i], depth + 1);
      return;
    }
    if (val instanceof Map || val instanceof Set) {
      for (const v of val.values()) walk(v, depth + 1);
      return;
    }
    for (const k of Object.keys(val)) {
      walk(val[k], depth + 1);
    }
  };
  for (let i = 0; i < sources.length; i++) {
    walk(sources[i], 0);
  }
}

/**
 * Sammelt rekursiv alle dynamischen / referenzierten Object3Ds, Sichtbarkeits-Buckets
 * sowie geschützten Materialien aus einem Builder-Objekt (`house`, `neighborhood`).
 */
export function collectDynamicExclusions(ownerObj) {
  const excludeSet = new Set();
  const animatedAncestors = new Set();
  const bucketRoots = new Set();
  const rigidAnimatedBuckets = new Set();
  const hoverBucketCandidates = new Set();
  const protectedMaterials = new Set();
  const noBatchMaterials = new Set();
  const toggleArrays = [];
  const petDropOwners = [];

  if (!ownerObj || typeof ownerObj !== 'object') {
    return {
      excludeSet,
      animatedAncestors,
      bucketRoots,
      rigidAnimatedBuckets,
      protectedMaterials,
      noBatchMaterials,
      toggleArrays,
      petDropOwners
    };
  }

  collectNoBatchMaterials(ownerObj, noBatchMaterials, protectedMaterials);

  const visited = new WeakSet();
  visited.add(ownerObj);

  const walk = (value, depth) => {
    if (!value || typeof value !== 'object' || depth > 5) return;

    if (value.isMaterial) {
      protectedMaterials.add(value);
      return;
    }

    if (value.isObject3D) {
      if (value === ownerObj.root || value === ownerObj.scene) return;
      excludeSet.add(value);
      animatedAncestors.add(value);
      collectMaterialsFromObjectTree(value, protectedMaterials);
      return;
    }

    if (
      value.isTexture ||
      value.isBufferGeometry ||
      value.isColor ||
      value.isVector2 ||
      value.isVector3 ||
      value.isVector4 ||
      value.isMatrix3 ||
      value.isMatrix4 ||
      value.isQuaternion ||
      value.isEuler ||
      ArrayBuffer.isView(value)
    ) {
      return;
    }

    if (visited.has(value)) return;
    visited.add(value);

    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        walk(value[i], depth + 1);
      }
      return;
    }

    if (value instanceof Map) {
      for (const v of value.values()) {
        walk(v, depth + 1);
      }
      return;
    }

    if (value instanceof Set) {
      for (const v of value.values()) {
        walk(v, depth + 1);
      }
      return;
    }

    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (SKIP_SCAN_KEYS.has(k)) continue;
      walk(value[k], depth + 1);
    }
  };

  // Top-Level-Properties des Builders gezielt klassifizieren
  const topKeys = Object.keys(ownerObj);
  for (let i = 0; i < topKeys.length; i++) {
    const key = topKeys[i];
    if (SKIP_SCAN_KEYS.has(key)) continue;
    const val = ownerObj[key];
    if (!val || typeof val !== 'object') continue;

    if (VISIBILITY_BUCKET_KEYS.has(key)) {
      collectObjectsShallow(val, bucketRoots);
      continue;
    }
    if (RIGID_ANIMATED_BUCKET_KEYS.has(key)) {
      collectObjectsShallow(val, rigidAnimatedBuckets);
      collectObjectsShallow(val, bucketRoots);
      continue;
    }
    if (SYNCED_RAYCAST_ARRAY_KEYS.has(key) && Array.isArray(val)) {
      petDropOwners.push({ owner: ownerObj, key });
      continue;
    }
    if (UNIFORM_TOGGLE_ARRAY_KEYS.has(key) && Array.isArray(val) && val.length >= 2) {
      toggleArrays.push({ owner: ownerObj, key, items: val });
      continue;
    }
    if (HOVER_BUCKET_KEYS.has(key)) {
      collectObjectsShallow(val, hoverBucketCandidates);
      continue;
    }
    walk(val, 1);
  }

  // Statische Hover-Kandidaten (nicht interaktiv, nicht animiert/ausgeschlossen) als sichere Buckets freigeben
  for (const obj of hoverBucketCandidates) {
    if (!obj || obj === ownerObj.root || obj === ownerObj.scene) continue;
    if (excludeSet.has(obj) || animatedAncestors.has(obj)) continue;
    if (hasForbiddenUserData(obj)) {
      excludeSet.add(obj);
      animatedAncestors.add(obj);
      continue;
    }
    bucketRoots.add(obj);
  }

  // Sicherstellen, dass kein Objekt gleichzeitig Bucket-Root und animatedAncestor ist
  for (const b of bucketRoots) {
    if (animatedAncestors.has(b)) {
      bucketRoots.delete(b);
    }
  }

  return {
    excludeSet,
    animatedAncestors,
    bucketRoots,
    rigidAnimatedBuckets,
    protectedMaterials,
    noBatchMaterials,
    toggleArrays,
    petDropOwners
  };
}

function hasAncestorInSet(obj, set, stopAt = null) {
  let cur = obj;
  while (cur && cur !== stopAt) {
    if (set.has(cur)) return true;
    cur = cur.parent;
  }
  return false;
}

function hasForbiddenUserDataInChain(obj, stopAt = null) {
  let cur = obj;
  while (cur && cur !== stopAt) {
    if (hasForbiddenUserData(cur)) return true;
    cur = cur.parent;
  }
  return false;
}

/**
 * Entfernt `castShadow` von winziger Deko, flachen Böden/Teppichen und fernen Kulissen außerhalb des Sonnen-Schatten-Frustums.
 * Dynamische Haustiere (`userData.petId`) und bewegliche Objekte behalten ihren Schatten im Frustum.
 */
export function pruneShadowCasters(root, { excludeSet = new Set(), animatedAncestors = new Set(), sunBounds = DEFAULT_SUN_BOUNDS } = {}) {
  if (!root) return { pruned: 0, kept: 0 };

  const bounds = { ...DEFAULT_SUN_BOUNDS, ...(sunBounds || {}) };
  root.updateMatrixWorld(true);

  const box = new THREE.Box3();
  const sphere = new THREE.Sphere();
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();

  let pruned = 0;
  let kept = 0;

  root.traverse((obj) => {
    if (!obj.isMesh || !obj.castShadow) return;

    // Haustiere & explizit geschützte Schattenwerfer niemals anfassen
    let cur = obj;
    while (cur && cur !== root) {
      if (cur.userData?.petId || cur.userData?.keepShadow) {
        kept++;
        return;
      }
      cur = cur.parent;
    }

    // Unsichtbare Hitboxen/Transparenz-0-Meshes werfen nie Schatten
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (mat && (mat.visible === false || (mat.transparent && mat.opacity <= 0.01))) {
      obj.castShadow = false;
      pruned++;
      return;
    }

    const geo = obj.geometry;
    if (!geo || !geo.attributes?.position || geo.attributes.position.count === 0) {
      obj.castShadow = false;
      pruned++;
      return;
    }

    if (!geo.boundingBox) geo.computeBoundingBox();
    if (!geo.boundingBox || geo.boundingBox.isEmpty()) {
      kept++;
      return;
    }

    box.copy(geo.boundingBox).applyMatrix4(obj.matrixWorld);
    box.getBoundingSphere(sphere);
    box.getSize(size);
    box.getCenter(center);

    const isDynamic = excludeSet.has(obj) || hasAncestorInSet(obj, animatedAncestors, root);

    // 1. Winzige Deko (Kiesel, Blumen, Grashalme, Bücher, Tassen, Glühbirnen, Kleinteile)
    if (sphere.radius < 0.24) {
      obj.castShadow = false;
      pruned++;
      return;
    }

    // 2. Flache Boden-/Teppich-/Steinplatten & hauchdünne Auflagen (empfangen Schatten, werfen aber keine)
    const onFloorLevel =
      Math.abs(box.min.y) < 0.22 ||
      Math.abs(box.min.y - 4.25) < 0.22 ||
      Math.abs(box.min.y - 8.35) < 0.22;
    const isFloorSlab = size.y < 0.11 && Math.max(size.x, size.z) > 0.25 && onFloorLevel;
    const isPaperThinFlat = !isDynamic && size.y < 0.035 && Math.max(size.x, size.z) > 0.2;
    if (isFloorSlab || isPaperThinFlat) {
      obj.castShadow = false;
      pruned++;
      return;
    }

    // 3. Außerhalb des Sonnen-Schatten-Frustums (nur für statische Kulissen – bewegliche Fahrzeuge/Figuren fahren ins Bild!)
    if (
      !isDynamic &&
      (center.x < bounds.minX || center.x > bounds.maxX || center.z < bounds.minZ || center.z > bounds.maxZ)
    ) {
      obj.castShadow = false;
      pruned++;
      return;
    }

    kept++;
  });

  return { pruned, kept };
}

function getStaticMaterialSignature(mat) {
  if (!mat || Array.isArray(mat)) return null;
  if (mat.userData?._origRoomStyle) return null;
  if (mat.onBeforeCompile && mat.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return null;

  const t = mat.type;
  if (
    t !== 'MeshStandardMaterial' &&
    t !== 'MeshBasicMaterial' &&
    t !== 'MeshLambertMaterial' &&
    t !== 'MeshPhongMaterial' &&
    t !== 'MeshPhysicalMaterial'
  ) {
    return null;
  }

  return [
    t,
    mat.defines ? JSON.stringify(mat.defines) : '',
    mat.color ? mat.color.getHexString() : '',
    mat.emissive ? mat.emissive.getHexString() : '',
    mat.emissiveIntensity !== undefined ? Math.round(mat.emissiveIntensity * 1000) : '',
    mat.roughness !== undefined ? Math.round(mat.roughness * 1000) : '',
    mat.metalness !== undefined ? Math.round(mat.metalness * 1000) : '',
    mat.transparent ? 1 : 0,
    Math.round((mat.opacity ?? 1) * 1000),
    Math.round((mat.alphaTest ?? 0) * 1000),
    mat.side,
    mat.depthWrite ? 1 : 0,
    mat.depthTest ? 1 : 0,
    mat.flatShading ? 1 : 0,
    mat.vertexColors ? 1 : 0,
    mat.fog ? 1 : 0,
    mat.blending,
    mat.polygonOffset ? 1 : 0,
    mat.polygonOffsetFactor || 0,
    mat.polygonOffsetUnits || 0,
    mat.map ? mat.map.uuid : '',
    mat.bumpMap ? mat.bumpMap.uuid : '',
    mat.bumpScale !== undefined ? Math.round(mat.bumpScale * 10000) : '',
    mat.normalMap ? mat.normalMap.uuid : '',
    mat.roughnessMap ? mat.roughnessMap.uuid : '',
    mat.metalnessMap ? mat.metalnessMap.uuid : '',
    mat.emissiveMap ? mat.emissiveMap.uuid : '',
    mat.alphaMap ? mat.alphaMap.uuid : '',
    mat.envMap ? mat.envMap.uuid : '',
    mat.sheen !== undefined ? Math.round(mat.sheen * 1000) : '',
    mat.sheenRoughness !== undefined ? Math.round(mat.sheenRoughness * 1000) : '',
    mat.sheenColor ? mat.sheenColor.getHexString() : '',
    mat.clearcoat !== undefined ? Math.round(mat.clearcoat * 1000) : '',
    mat.clearcoatRoughness !== undefined ? Math.round(mat.clearcoatRoughness * 1000) : '',
    mat.transmission !== undefined ? Math.round(mat.transmission * 1000) : '',
    mat.ior !== undefined ? Math.round(mat.ior * 1000) : '',
    mat.thickness !== undefined ? Math.round(mat.thickness * 1000) : ''
  ].join('|');
}

/**
 * Dedupliziert ausschließlich anonyme, unreferenzierte statische Materialien mit 100 % identischen
 * visuellen Parametern (niemals Materialien aus `protectedMaterials`, `roomStyleTargets`, Saison- oder Cutaway-Listen).
 */
export function deduplicateStaticMaterials(
  roots,
  { excludeSet = new Set(), animatedAncestors = new Set(), protectedMaterials = new Set(), noBatchMaterials = new Set() } = {}
) {
  const canonicalBySig = new Map();
  const replacedMaterials = new Set();
  let remappedCount = 0;

  for (let r = 0; r < roots.length; r++) {
    const root = roots[r];
    if (!root) continue;
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.material || Array.isArray(obj.material)) return;
      if (excludeSet.has(obj) || hasAncestorInSet(obj, animatedAncestors, root)) return;
      if (hasForbiddenUserDataInChain(obj, root)) return;

      const mat = obj.material;
      if (protectedMaterials.has(mat) || noBatchMaterials.has(mat)) return;

      const sig = getStaticMaterialSignature(mat);
      if (!sig) return;

      const canonical = canonicalBySig.get(sig);
      if (!canonical) {
        canonicalBySig.set(sig, mat);
      } else if (canonical !== mat) {
        obj.material = canonical;
        replacedMaterials.add(mat);
        remappedCount++;
      }
    });
  }

  return { remappedCount, replacedMaterials };
}

/**
 * Verschmilzt mehrere BufferGeometries (indexed & non-indexed gemischt unterstützt) in den lokalen Raum von `bucketRoot`.
 */
function mergeMeshGroupToGeometry(meshes, bucketRoot, { hasUV, hasColor }) {
  const invBucket = new THREE.Matrix4().copy(bucketRoot.matrixWorld);
  if (Math.abs(invBucket.determinant()) < 1e-10) return null;
  invBucket.invert();

  const relMatrix = new THREE.Matrix4();
  const normalMatrix = new THREE.Matrix3();
  const tmpVec = new THREE.Vector3();
  const tmpNorm = new THREE.Vector3();

  // Pass 1: Gesamtzahl Vertices & Indices ermitteln + gültige Meshes validieren
  const prepared = [];
  let totalVerts = 0;
  let totalIndices = 0;
  let allHaveNormals = true;

  for (let i = 0; i < meshes.length; i++) {
    const mesh = meshes[i];
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    if (!pos || pos.count === 0) continue;

    relMatrix.multiplyMatrices(invBucket, mesh.matrixWorld);
    if (relMatrix.determinant() <= 1e-8) continue;

    if (!geo.attributes.normal) {
      allHaveNormals = false;
    }

    const vertCount = pos.count;
    const idxCount = geo.index ? geo.index.count : vertCount;
    if (idxCount === 0) continue;

    prepared.push({
      mesh,
      geo,
      relMatrix: relMatrix.clone(),
      vertCount,
      idxCount
    });
    totalVerts += vertCount;
    totalIndices += idxCount;
  }

  if (prepared.length < 2 || totalVerts === 0 || totalIndices === 0) return null;

  const positions = new Float32Array(totalVerts * 3);
  const normals = allHaveNormals ? new Float32Array(totalVerts * 3) : null;
  const uvs = hasUV ? new Float32Array(totalVerts * 2) : null;
  const colors = hasColor ? new Float32Array(totalVerts * 3) : null;
  const indices = totalVerts > 65535 ? new Uint32Array(totalIndices) : new Uint16Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  for (let p = 0; p < prepared.length; p++) {
    const { geo, relMatrix: mat, vertCount, idxCount } = prepared[p];
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;
    const colAttr = geo.attributes.color;

    if (normals) {
      normalMatrix.getNormalMatrix(mat);
    }

    for (let v = 0; v < vertCount; v++) {
      tmpVec.fromBufferAttribute(posAttr, v).applyMatrix4(mat);
      const o3 = (vOffset + v) * 3;
      positions[o3] = tmpVec.x;
      positions[o3 + 1] = tmpVec.y;
      positions[o3 + 2] = tmpVec.z;

      if (normals && normAttr) {
        tmpNorm.fromBufferAttribute(normAttr, v).applyMatrix3(normalMatrix);
        if (tmpNorm.lengthSq() > 1e-12) tmpNorm.normalize();
        normals[o3] = tmpNorm.x;
        normals[o3 + 1] = tmpNorm.y;
        normals[o3 + 2] = tmpNorm.z;
      }

      if (uvs && uvAttr) {
        const o2 = (vOffset + v) * 2;
        uvs[o2] = uvAttr.getX(v);
        uvs[o2 + 1] = uvAttr.getY(v);
      }

      if (colors && colAttr) {
        colors[o3] = colAttr.getX(v);
        colors[o3 + 1] = colAttr.getY(v);
        colors[o3 + 2] = colAttr.getZ(v);
      }
    }

    if (geo.index) {
      const srcIdx = geo.index;
      for (let k = 0; k < idxCount; k++) {
        indices[iOffset + k] = srcIdx.getX(k) + vOffset;
      }
    } else {
      for (let k = 0; k < vertCount; k++) {
        indices[iOffset + k] = vOffset + k;
      }
    }

    vOffset += vertCount;
    iOffset += idxCount;
  }

  const mergedGeo = new THREE.BufferGeometry();
  mergedGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  if (normals) {
    mergedGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  }
  if (uvs) {
    mergedGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }
  if (colors) {
    mergedGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  mergedGeo.setIndex(new THREE.BufferAttribute(indices, 1));
  if (!normals) {
    mergedGeo.computeVertexNormals();
  }
  mergedGeo.computeBoundingBox();
  mergedGeo.computeBoundingSphere();

  return { mergedGeo, usedMeshes: prepared.map((e) => e.mesh) };
}

function resolveBucketRoot(mesh, root, bucketRoots) {
  let cur = mesh.parent;
  while (cur && cur !== root) {
    if (bucketRoots.has(cur) || cur.visible === false) {
      return cur;
    }
    cur = cur.parent;
  }
  return root;
}

function getPetDropSignature(petDrop) {
  if (!petDrop || typeof petDrop !== 'object') return '';
  return `${petDrop.room || ''}|${petDrop.kind || ''}|${petDrop.label || ''}|${petDrop.surfaceY ?? ''}|${petDrop.spotId || ''}|${petDrop.furnitureUid || ''}`;
}

/**
 * Verschmilzt statische Meshes sicher innerhalb desselben Sichtbarkeits-Buckets
 * nach `(visibilityBucketRoot, material, castShadow, receiveShadow, renderOrder, hasUV, hasColor, petDropSig)`.
 */
export function batchStaticMeshes(
  root,
  {
    excludeSet = new Set(),
    animatedAncestors = new Set(),
    bucketRoots = new Set(),
    noBatchMaterials = new Set(),
    sceneRoot = null,
    petDropOwners = []
  } = {}
) {
  if (!root) {
    return { batchesCreated: 0, mergedMeshes: 0, removedGeometries: new Set() };
  }

  root.updateMatrixWorld(true);

  const buckets = new Map();

  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.isSkinnedMesh || obj.isInstancedMesh) return;
    if (obj.morphTargetInfluences && obj.morphTargetInfluences.length > 0) return;
    if (obj.visible === false) return;
    if (excludeSet.has(obj) || hasAncestorInSet(obj, animatedAncestors, root)) return;
    if (hasForbiddenUserDataInChain(obj, root)) return;

    const mat = obj.material;
    if (!mat || Array.isArray(mat) || mat.visible === false) return;
    if (noBatchMaterials.has(mat)) return;

    const geo = obj.geometry;
    if (!geo || !geo.attributes?.position || geo.attributes.position.count === 0) return;

    // Negative Matrix-Determinante (Spiegel-Winding) oder kollabierte Matrix schützen
    if (obj.matrixWorld.determinant() <= 1e-8) return;

    const bucketRoot = resolveBucketRoot(obj, root, bucketRoots);

    // Sicherstellen, dass sich hoverInfo nicht zwischen fremden Objekten mischt
    const objHover = obj.userData?.hoverInfo;
    const bucketHover = bucketRoot.userData?.hoverInfo;
    if (objHover && (!bucketHover || (objHover.id || objHover.title) !== (bucketHover.id || bucketHover.title))) {
      return;
    }

    const petDrop = obj.userData?.petDrop || null;
    const petDropSig = getPetDropSignature(petDrop);
    const climbSurface = Boolean(obj.userData?.climbSurface);
    const surfaceRoom = climbSurface ? (obj.userData?.surfaceRoom || '') : '';
    const climbSig = climbSurface ? `1|${surfaceRoom}` : '';
    const hasUV = Boolean(geo.attributes.uv);
    const hasColor = Boolean(geo.attributes.color);
    const key = `${mat.uuid}|${obj.castShadow ? 1 : 0}|${obj.receiveShadow ? 1 : 0}|${obj.renderOrder || 0}|${hasUV ? 1 : 0}|${hasColor ? 1 : 0}|${petDropSig}|${climbSig}`;

    let groupMap = buckets.get(bucketRoot);
    if (!groupMap) {
      groupMap = new Map();
      buckets.set(bucketRoot, groupMap);
    }

    let entry = groupMap.get(key);
    if (!entry) {
      entry = {
        material: mat,
        castShadow: obj.castShadow,
        receiveShadow: obj.receiveShadow,
        renderOrder: obj.renderOrder || 0,
        hasUV,
        hasColor,
        petDrop: petDrop ? { ...petDrop } : null,
        climbSurface,
        surfaceRoom,
        meshes: []
      };
      groupMap.set(key, entry);
    }
    entry.meshes.push(obj);
  });

  let batchesCreated = 0;
  let mergedMeshes = 0;
  const candidateDisposeGeos = new Set();
  const replacedRaycastMap = new Map(); // origMesh -> mergedMesh

  for (const [bucketRoot, groupMap] of buckets.entries()) {
    for (const entry of groupMap.values()) {
      if (entry.meshes.length < 2) continue;

      const result = mergeMeshGroupToGeometry(entry.meshes, bucketRoot, {
        hasUV: entry.hasUV,
        hasColor: entry.hasColor
      });
      if (!result) continue;

      const { mergedGeo, usedMeshes } = result;
      const mergedMesh = new THREE.Mesh(mergedGeo, entry.material);
      mergedMesh.name = 'BatchedStaticMesh';
      mergedMesh.castShadow = entry.castShadow;
      mergedMesh.receiveShadow = entry.receiveShadow;
      mergedMesh.renderOrder = entry.renderOrder;
      if (bucketRoot.userData?.hoverInfo) {
        mergedMesh.userData.hoverInfo = { ...bucketRoot.userData.hoverInfo };
      }
      if (entry.petDrop) {
        mergedMesh.userData.petDrop = { ...entry.petDrop };
      }
      if (entry.climbSurface) {
        mergedMesh.userData.climbSurface = true;
        if (entry.surfaceRoom) mergedMesh.userData.surfaceRoom = entry.surfaceRoom;
      }
      mergedMesh.updateMatrix();
      mergedMesh.matrixAutoUpdate = false;

      bucketRoot.add(mergedMesh);

      for (let i = 0; i < usedMeshes.length; i++) {
        const orig = usedMeshes[i];
        if (entry.petDrop || entry.climbSurface) {
          replacedRaycastMap.set(orig, mergedMesh);
        }
        if (orig.geometry) candidateDisposeGeos.add(orig.geometry);
        if (orig.parent) orig.parent.remove(orig);
      }

      batchesCreated++;
      mergedMeshes += usedMeshes.length;
    }
  }

  // `petDropStaticMeshes` & `climbableSurfaceMeshes` sauber auf die neuen gemergten Meshes umschreiben
  if (replacedRaycastMap.size > 0 && petDropOwners.length > 0) {
    for (let i = 0; i < petDropOwners.length; i++) {
      const { owner, key } = petDropOwners[i];
      const arr = owner?.[key];
      if (!Array.isArray(arr) || arr.length === 0) continue;
      const next = [];
      const seen = new Set();
      for (let j = 0; j < arr.length; j++) {
        const m = arr[j];
        const target = replacedRaycastMap.get(m) || m;
        if (target && !seen.has(target)) {
          seen.add(target);
          next.push(target);
        }
      }
      owner[key] = next;
    }
  }

  // Original-Geometrien nur entsorgen, wenn kein verbleibendes Mesh in der Szene sie noch nutzt
  if (candidateDisposeGeos.size > 0) {
    const checkRoot = sceneRoot || root;
    const stillUsedGeos = new Set();
    checkRoot.traverse((obj) => {
      if (obj.isMesh && obj.geometry) {
        stillUsedGeos.add(obj.geometry);
      }
    });
    for (const geo of candidateDisposeGeos) {
      if (!stillUsedGeos.has(geo)) {
        geo.dispose();
      }
    }
  }

  return { batchesCreated, mergedMeshes, removedGeometries: candidateDisposeGeos };
}

/**
 * Fasst gleichförmige `.visible`-Arrays (z. B. 65 Garten-Randblümchen oder 13 Winter-Schneehauben)
 * in jeweils eine gemeinsame Sichtbarkeits-Gruppe zusammen, damit sie sauber gebatcht werden können,
 * während `for (const item of owner[key]) item.visible = ...` zu 100 % weiter funktioniert.
 */
function consolidateUniformToggleArrays(toggleArrays, { excludeSet, animatedAncestors, bucketRoots, noBatchMaterials }) {
  for (let i = 0; i < toggleArrays.length; i++) {
    const { owner, key, items } = toggleArrays[i];
    if (!owner?.root || !Array.isArray(items) || items.length < 2) continue;

    // Nur Elemente anfassen, die nicht anderweitig animiert/interaktiv sind
    const movable = [];
    const keepSeparate = [];
    for (let j = 0; j < items.length; j++) {
      const it = items[j];
      if (!it || !it.isObject3D) continue;
      if (
        excludeSet.has(it) ||
        animatedAncestors.has(it) ||
        hasForbiddenUserData(it) ||
        (it.isMesh && noBatchMaterials.has(it.material))
      ) {
        keepSeparate.push(it);
      } else {
        movable.push(it);
      }
    }
    if (movable.length < 2) continue;

    owner.root.updateMatrixWorld(true);
    const wrapper = new THREE.Group();
    wrapper.name = `BatchedToggleGroup_${key}`;
    wrapper.visible = movable[0].visible;
    owner.root.add(wrapper);
    wrapper.updateMatrixWorld(true);

    for (let j = 0; j < movable.length; j++) {
      const it = movable[j];
      if (it.parent) {
        wrapper.attach(it);
        it.visible = true;
      }
    }

    bucketRoots.add(wrapper);
    owner[key] = [wrapper, ...keepSeparate];
  }
}

/**
 * Friert lokale Transformations-Matrizen auf allen statischen Objekten ein (`matrixAutoUpdate = false`).
 */
export function freezeStaticMatrices(root, { dynamicSet = new Set(), animatedAncestors = new Set(), rigidAnimatedBuckets = new Set() } = {}) {
  if (!root) return { frozen: 0 };

  root.updateMatrixWorld(true);
  let frozen = 0;

  root.traverse((obj) => {
    if (obj === root) return;
    if (obj.isLight || obj.isCamera) return;
    if (dynamicSet.has(obj) || animatedAncestors.has(obj) || rigidAnimatedBuckets.has(obj)) return;
    if (hasAncestorInSet(obj, animatedAncestors, root)) return;
    if (hasForbiddenUserData(obj)) return;

    obj.updateMatrix();
    obj.matrixAutoUpdate = false;
    frozen++;
  });

  return { frozen };
}

function measureRootStats(root) {
  let meshes = 0;
  let shadowCasters = 0;
  let lights = 0;
  if (!root) return { meshes, shadowCasters, lights };
  root.traverse((obj) => {
    if (obj.isMesh) {
      meshes++;
      if (obj.castShadow) shadowCasters++;
    } else if (obj.isLight) {
      lights++;
    }
  });
  return { meshes, shadowCasters, lights };
}

/**
 * Führt die komplette statische Szenen-Optimierung einmalig nach dem Aufbau von `house` & `neighborhood` aus:
 * 1. Dynamische Exclusions & Sichtbarkeits-Buckets ermitteln
 * 2. Schattenwerfer intelligent ausdünnen (`pruneShadowCasters`)
 * 3. Identische anonyme statische Materialien sicher deduplizieren
 * 4. Statische Meshes bucket-sicher batchen (`batchStaticMeshes`)
 * 5. Statische Matrizen einfrieren (`freezeStaticMatrices`)
 */
export function optimizeStaticWorld(scene, { house = null, neighborhood = null, sunBounds = DEFAULT_SUN_BOUNDS } = {}) {
  const before = measureRootStats(scene);

  const excludeSet = new Set();
  const animatedAncestors = new Set();
  const bucketRoots = new Set();
  const rigidAnimatedBuckets = new Set();
  const protectedMaterials = new Set();
  const noBatchMaterials = new Set();
  const toggleArrays = [];
  const petDropOwners = [];

  const mergeExclusions = (owner) => {
    if (!owner) return;
    const ex = collectDynamicExclusions(owner);
    for (const v of ex.excludeSet) excludeSet.add(v);
    for (const v of ex.animatedAncestors) animatedAncestors.add(v);
    for (const v of ex.bucketRoots) bucketRoots.add(v);
    for (const v of ex.rigidAnimatedBuckets) rigidAnimatedBuckets.add(v);
    for (const v of ex.protectedMaterials) protectedMaterials.add(v);
    for (const v of ex.noBatchMaterials) noBatchMaterials.add(v);
    for (const t of ex.toggleArrays) toggleArrays.push(t);
    for (const p of ex.petDropOwners) petDropOwners.push(p);
  };

  mergeExclusions(house);
  mergeExclusions(neighborhood);

  // 0. Gleichförmige `.visible`-Arrays (z. B. Garten-Randblümchen, Winter-Schneehauben) sauber bündeln
  consolidateUniformToggleArrays(toggleArrays, {
    excludeSet,
    animatedAncestors,
    bucketRoots,
    noBatchMaterials
  });

  const roots = [];
  if (house?.root) roots.push(house.root);
  if (neighborhood?.root) roots.push(neighborhood.root);

  // 1. Zuerst Shadow-Caster ausdünnen (dann haben zusammenpassende Meshes identisches castShadow -> besseres Batching!)
  let prunedShadows = 0;
  for (let i = 0; i < roots.length; i++) {
    const res = pruneShadowCasters(roots[i], { excludeSet, animatedAncestors, sunBounds });
    prunedShadows += res.pruned;
  }

  // 2. Anonyme identische statische Materialien zusammenführen
  const dedup = deduplicateStaticMaterials(roots, {
    excludeSet,
    animatedAncestors,
    protectedMaterials,
    noBatchMaterials
  });

  // 3. Statische Meshes bucket-sicher verschmelzen
  let batchesCreated = 0;
  let mergedMeshes = 0;
  for (let i = 0; i < roots.length; i++) {
    const res = batchStaticMeshes(roots[i], {
      excludeSet,
      animatedAncestors,
      bucketRoots,
      noBatchMaterials,
      sceneRoot: scene,
      petDropOwners
    });
    batchesCreated += res.batchesCreated;
    mergedMeshes += res.mergedMeshes;
  }

  // 4. Verwaiste anonyme Materialien sauber entsorgen
  if (dedup.replacedMaterials.size > 0 && scene) {
    const stillUsedMats = new Set();
    scene.traverse((obj) => {
      if (!obj.material) return;
      if (Array.isArray(obj.material)) {
        for (let i = 0; i < obj.material.length; i++) stillUsedMats.add(obj.material[i]);
      } else {
        stillUsedMats.add(obj.material);
      }
    });
    for (const mat of dedup.replacedMaterials) {
      if (!stillUsedMats.has(mat) && !protectedMaterials.has(mat)) {
        mat.dispose();
      }
    }
  }

  // 5. Matrizen aller statischen Meshes & Gruppen einfrieren
  let frozenObjects = 0;
  for (let i = 0; i < roots.length; i++) {
    const res = freezeStaticMatrices(roots[i], {
      dynamicSet: excludeSet,
      animatedAncestors,
      rigidAnimatedBuckets
    });
    frozenObjects += res.frozen;
  }

  if (scene) {
    scene.updateMatrixWorld(true);
  }

  const after = measureRootStats(scene);

  return {
    before,
    after,
    prunedShadows,
    dedupedMaterials: dedup.remappedCount,
    batchesCreated,
    mergedMeshes,
    frozenObjects
  };
}
