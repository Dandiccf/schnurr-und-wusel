// Möbel-Lager, Raum-Kapazität, Platzierungsprüfung, Freigabe & Hindernis-Abstände für WorldSim
import {
  ROOMS,
  WORLD_PORTALS,
  STAIR_SPINE,
  STAIR_SPINE_UPPER,
  SPECIES
} from '../../data/catalog.js?v=38';
import { getFloorHeightAt, getPointStaticClearance } from '../navGraph.js?v=38';
import {
  ROOM_FURNITURE_CAP,
  ROOM_WALKABLE_CAP,
  SOLID_FURNITURE_PASSAGE_GAP,
  FURNITURE_COLLISION_RADII,
  WALL_FLUSH_FURNITURE_IDS,
  ITEM_TO_LOFT_ATTRACTION_ID,
  SPECIES_FAVORITE_FURNITURE,
  POND_CENTER,
  POND_RADIUS,
  BOWL_POSITIONS,
  LITTER_POS,
  ROOM_GRAPH,
  SLEEP_FURNITURE_IDS,
  SHOP_ITEM_MAP,
  INITIAL_FURNITURE_MAP,
  HOUSE_MAP,
  clamp,
  randRange,
  distXZ,
  uid
} from '../simShared.js?v=38';

export const simFurnitureMethods = {
  // ---------------------------------------------------------------------------
  // Möbel-Freigabe & Hindernis-Abstände
  // ---------------------------------------------------------------------------

  _releasePetsFromFurniture(furn) {
    if (!furn) return;
    const mappedLoftAttrId = ITEM_TO_LOFT_ATTRACTION_ID[furn.itemId] || null;
    if (mappedLoftAttrId) {
      this._loftAttractionOccupants.delete(mappedLoftAttrId);
    }
    for (const pet of this.pets) {
      const onThisFurn =
        pet.id === furn.occupant ||
        pet.onFurnitureUid === furn.uid ||
        pet.elevatedSpot?.furnUid === furn.uid ||
        (mappedLoftAttrId && pet._loftAttractionId === mappedLoftAttrId);
      if (!onThisFurn) continue;
      this._clearElevationRef(pet);
      pet.onFurnitureUid = null;
      if (mappedLoftAttrId && pet._loftAttractionId === mappedLoftAttrId) {
        pet._loftAttractionId = null;
      }
      pet.y = getFloorHeightAt(pet.room, pet.x, pet.z, null);
      pet.state = 'idle';
      pet.stateTimer = 1.0;
    }
    furn.occupant = null;
  },

  _getFurnitureAvoidRadius(furn, petRadius) {
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    const furnRadius = FURNITURE_COLLISION_RADII[furn.itemId] ?? item?.radius ?? 0.68;
    const flapBonus =
      furn.itemId === 'cardboardBox'
        ? 0.22
        : furn.itemId === 'plushCouch' ||
            furn.itemId === 'loftTent' ||
            furn.itemId === 'loftCushions' ||
            furn.itemId === 'floorLamp' ||
            furn.itemId === 'herbTable' ||
            furn.itemId === 'bookshelf' ||
            furn.itemId === 'loftMobile'
          ? 0.06
          : 0.12;
    return {
      furnRadius,
      flapBonus,
      blockRadius: furnRadius + flapBonus + petRadius * 0.45,
      minDist: furnRadius + flapBonus + petRadius * 0.58
    };
  },

  _getPointFurnitureClearance(roomId, x, z, petRadius, ignoreUids = null, opts = {}) {
    let minMargin = Infinity;
    const staticClear = getPointStaticClearance(roomId, x, z, petRadius, opts);
    if (staticClear < minMargin) minMargin = staticClear;
    if (roomId === 'garden') {
      const pondMargin = distXZ(x, z, POND_CENTER.x, POND_CENTER.z) - (POND_RADIUS + 0.35);
      if (pondMargin < minMargin) minMargin = pondMargin;
    }
    for (const furn of this.furniture) {
      if (furn.room !== roomId) continue;
      if (SHOP_ITEM_MAP.get(furn.itemId)?.walkable) continue;
      if (ignoreUids && ignoreUids.has(furn.uid)) continue;
      const { minDist } = this._getFurnitureAvoidRadius(furn, petRadius);
      const margin = distXZ(x, z, furn.x, furn.z) - minDist;
      if (margin < minMargin) minMargin = margin;
    }
    return minMargin;
  },

  _findUnblockedPointAroundFurniture(roomId, furn, prefX, prefZ, minDist, petRadius, ignoreUids = null) {
    const targetDist = minDist + 0.2;
    const baseAngle = Math.atan2(prefZ - furn.z, prefX - furn.x);
    let bestClear = null;
    let bestClearDist = Infinity;
    let bestFallback = null;
    let bestFallbackMargin = -Infinity;

    for (let i = 0; i < 16; i++) {
      const step = i === 0 ? 0 : (i % 2 === 1 ? Math.ceil(i / 2) : -Math.ceil(i / 2));
      const ang = baseAngle + (step / 16) * Math.PI * 2;
      const cand = this.clampToRoom(
        roomId,
        furn.x + Math.cos(ang) * targetDist,
        furn.z + Math.sin(ang) * targetDist,
        0.32
      );
      const furnMargin = distXZ(cand.x, cand.z, furn.x, furn.z) - minDist;
      const allMargin = Math.min(
        furnMargin,
        this._getPointFurnitureClearance(roomId, cand.x, cand.z, petRadius, ignoreUids)
      );
      if (allMargin > bestFallbackMargin) {
        bestFallbackMargin = allMargin;
        bestFallback = cand;
      }
      if (allMargin >= -0.02) {
        const dPref = distXZ(cand.x, cand.z, prefX, prefZ);
        if (dPref < bestClearDist) {
          bestClearDist = dPref;
          bestClear = cand;
        }
      }
    }
    return bestClear || bestFallback || this.clampToRoom(roomId, prefX, prefZ, 0.32);
  },

  // ---------------------------------------------------------------------------
  // Möbel-Lager, Raum-Kapazität, Platzieren, Verschieben & Einlagern
  // ---------------------------------------------------------------------------

  getRoomCapacityInfo(roomId) {
    const roomDef = ROOMS[roomId] || null;
    const baseMax = ROOM_FURNITURE_CAP[roomId] ?? 6;
    const houseBonus = HOUSE_MAP.get(this.currentHouseId)?.extraFurnitureSlots || 0;
    const max = baseMax + houseBonus;
    const walkableMax = ROOM_WALKABLE_CAP;
    let used = 0;
    let walkableCount = 0;
    for (const f of this.furniture) {
      if (!f || f.room !== roomId) continue;
      if (SHOP_ITEM_MAP.get(f.itemId)?.walkable) {
        walkableCount++;
      } else {
        used++;
      }
    }
    return {
      used,
      max,
      isFull: used >= max,
      walkableCount,
      walkableMax,
      roomName: roomDef?.name || roomId
    };
  },

  getStoredFurnitureCount(itemId) {
    if (!itemId || !this.furnitureStorage) return 0;
    const n = Number(this.furnitureStorage[itemId]);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  },

  getTotalStoredFurnitureCount() {
    if (!this.furnitureStorage) return 0;
    let total = 0;
    for (const val of Object.values(this.furnitureStorage)) {
      const n = Number(val);
      if (Number.isFinite(n) && n > 0) total += Math.floor(n);
    }
    return total;
  },

  storeFurniture(furnUid) {
    const idx = this.furniture.findIndex((f) => f.uid === furnUid);
    if (idx === -1) return { ok: false, reason: 'not_found' };

    const furn = this.furniture.splice(idx, 1)[0];
    if (INITIAL_FURNITURE_MAP.has(furn.uid)) {
      if (!this.spawnedStarterUids) this.spawnedStarterUids = new Set();
      this.spawnedStarterUids.add(furn.uid);
    }
    // Belegte Tiere sauber freigeben (auch falls auf elevatedSpot oder Loft-Attraktion des Möbels!)
    this._releasePetsFromFurniture(furn);

    if (!this.furnitureStorage || typeof this.furnitureStorage !== 'object') {
      this.furnitureStorage = {};
    }
    const nextCount = this.getStoredFurnitureCount(furn.itemId) + 1;
    this.furnitureStorage[furn.itemId] = nextCount;
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    const name = item?.name || furn.itemId;

    this._addJournal('📦', `${name} kostenlos ins Möbel-Lager geräumt (${nextCount}x im Lager).`);
    this.emit('furnitureChanged', { action: 'store', furniture: furn, itemId: furn.itemId, count: nextCount });
    this.emit('stateChanged', { reason: 'furnitureStored', itemId: furn.itemId, count: nextCount });
    this.save();
    return { ok: true, itemId: furn.itemId, name, count: nextCount };
  },

  _getFurnitureBoundsForRoom(roomId, itemId = null) {
    const roomDef = ROOMS[roomId] || ROOMS.living;
    const b = roomDef.bounds;
    const item = itemId ? SHOP_ITEM_MAP.get(itemId) : null;
    if (item?.walkable) {
      return {
        minX: b.minX + 0.35,
        maxX: b.maxX - 0.35,
        minZ: b.minZ + 0.35,
        maxZ: b.maxZ - 0.35
      };
    }
    if (itemId === 'bookshelf' || itemId === 'floorLamp' || itemId === 'forestLanternStand' || itemId === 'lighthouseLamp') {
      return {
        minX: b.minX - 0.20,
        maxX: b.maxX - 0.30,
        minZ: b.minZ + 0.18,
        maxZ: b.maxZ - 0.30
      };
    }
    if (itemId === 'plushCouch') {
      return {
        minX: b.minX + 0.32,
        maxX: b.maxX - 0.32,
        minZ: b.minZ + 0.18,
        maxZ: b.maxZ - 0.35
      };
    }
    const pad = WALL_FLUSH_FURNITURE_IDS.has(itemId) ? 0.30 : 0.40;
    return {
      minX: b.minX + pad,
      maxX: b.maxX - pad,
      minZ: b.minZ + pad,
      maxZ: b.maxZ - pad
    };
  },

  _clampFurniturePos(roomId, x, z, itemId = null) {
    const roomDef = ROOMS[roomId] || ROOMS.living;
    const fb = this._getFurnitureBoundsForRoom(roomId, itemId);
    let cx = clamp(Number.isFinite(x) ? x : roomDef.center.x, fb.minX, fb.maxX);
    let cz = clamp(Number.isFinite(z) ? z : roomDef.center.z, fb.minZ, fb.maxZ);
    if (roomId === 'garden') {
      const safe = this._avoidPondPoint(cx, cz);
      cx = clamp(safe.x, fb.minX, fb.maxX);
      cz = clamp(safe.z, fb.minZ, fb.maxZ);
    }
    return { x: cx, z: cz };
  },

  _isFurnitureNearWall(roomId, x, z, threshold = 0.85) {
    const b = ROOMS[roomId]?.bounds;
    if (!b) return false;
    return (
      x <= b.minX + threshold ||
      x >= b.maxX - threshold ||
      z <= b.minZ + threshold ||
      z >= b.maxZ - threshold
    );
  },

  isFurnitureSpotClear(room, x, z, itemId = null, ignoreUid = null) {
    if (!room || !ROOMS[room] || !Number.isFinite(x) || !Number.isFinite(z)) {
      return { ok: false, reason: 'invalid_pos' };
    }
    const roomDef = ROOMS[room];
    const item = itemId ? SHOP_ITEM_MAP.get(itemId) : null;
    const isWalkable = Boolean(item?.walkable);
    const itemRadius = FURNITURE_COLLISION_RADII[itemId] ?? item?.radius ?? 0.68;

    // 1. Raumgrenzen einhalten (wandnahe Möbel wie Couch, Bücherregal & Stehlampe dürfen bündig an der Wand stehen!)
    const fb = this._getFurnitureBoundsForRoom(room, itemId);
    if (x < fb.minX - 1e-4 || x > fb.maxX + 1e-4 || z < fb.minZ - 1e-4 || z > fb.maxZ + 1e-4) {
      return { ok: false, reason: 'out_of_bounds' };
    }

    // Garten-Teich für ALLE Möbel (auch Teppiche!) freihalten
    if (room === 'garden' && distXZ(x, z, POND_CENTER.x, POND_CENTER.z) < POND_RADIUS + (isWalkable ? 0.55 : itemRadius + 0.35)) {
      return { ok: false, reason: 'pond_blocked' };
    }

    // Begehbare Teppiche (`walkable: true`): dürfen über Laufwege & Tür-Zugänge liegen,
    // nur nicht direkt auf einem anderen begehbaren Teppich im selben Raum!
    if (isWalkable) {
      for (const other of this.furniture) {
        if (!other || other.room !== room || other.uid === ignoreUid) continue;
        const otherItem = SHOP_ITEM_MAP.get(other.itemId);
        if (!otherItem?.walkable) continue;
        const otherRadius = otherItem.radius ?? 0.9;
        if (distXZ(x, z, other.x, other.z) < (itemRadius + otherRadius) * 0.72) {
          return {
            ok: false,
            reason: 'rug_overlap',
            message: '🧶 Hier liegt schon ein Teppich – lege ihn ein kleines Stück daneben!'
          };
        }
      }
      return { ok: true, reason: null };
    }

    // 2. Solide Möbel: Schutz-Zonen für Treppen-Ein-/Ausstiege & Türdurchgänge
    const zones = {
      living: [
        { minX: -3.25, maxX: -1.15, minZ: -2.65, maxZ: -0.05, reason: 'stairs_blocked' },
        { minX: -1.65, maxX: -0.15, minZ: -0.65, maxZ: 1.05, reason: 'doorway_blocked' }
      ],
      kitchen: [
        { minX: -0.65, maxX: 0.55, minZ: -0.65, maxZ: 1.05, reason: 'doorway_blocked' },
        { minX: 5.25, maxX: 6.45, minZ: -0.60, maxZ: 1.15, reason: 'doorway_blocked' }
      ],
      loft: [
        { minX: -3.95, maxX: -1.25, minZ: -3.15, maxZ: -0.40, reason: 'stairs_blocked' },
        { minX: -1.55, maxX: 0.45, minZ: -3.05, maxZ: -0.25, reason: 'stairs_blocked' }
      ],
      bedroom: [
        { minX: -1.75, maxX: 0.25, minZ: -3.05, maxZ: 0.95, reason: 'stairs_blocked' }
      ],
      atelier: [
        { minX: -0.85, maxX: 0.75, minZ: -3.05, maxZ: 0.95, reason: 'stairs_blocked' }
      ]
    };
    const roomZones = zones[room] || [];
    for (const zBox of roomZones) {
      if (x >= zBox.minX && x <= zBox.maxX && z >= zBox.minZ && z <= zBox.maxZ) {
        return { ok: false, reason: zBox.reason };
      }
    }

    // 3. Türen / Portale (`WORLD_PORTALS`) auf gleicher Etage freihalten
    const floorY = roomDef.floorY ?? 0;
    for (const portal of Object.values(WORLD_PORTALS)) {
      if (!portal || Math.abs((portal.y ?? 0) - floorY) > 1.2) continue;
      if (distXZ(x, z, portal.x, portal.z) < itemRadius + 0.75) {
        return { ok: false, reason: 'doorway_blocked' };
      }
    }

    // 4. Treppen-Zugänge (`STAIR_SPINE`, `STAIR_SPINE_UPPER`) freihalten
    for (const wp of [...STAIR_SPINE, ...STAIR_SPINE_UPPER]) {
      if (wp.room !== room) continue;
      if (distXZ(x, z, wp.x, wp.z) < itemRadius + 0.72) {
        return { ok: false, reason: 'stairs_blocked' };
      }
    }

    // 5. Futter-/Wassernäpfe & Katzenklo in der Küche freihalten
    if (room === 'kitchen') {
      const foodPos = this.bowlPositions?.food || BOWL_POSITIONS.food;
      const waterPos = this.bowlPositions?.water || BOWL_POSITIONS.water;
      const litterPos = this.litterPosition || LITTER_POS;
      if (
        distXZ(x, z, foodPos[0], foodPos[2]) < itemRadius + 0.72 ||
        distXZ(x, z, waterPos[0], waterPos[2]) < itemRadius + 0.72 ||
        distXZ(x, z, litterPos[0], litterPos[2]) < itemRadius + 0.72
      ) {
        return { ok: false, reason: 'bowl_or_litter_blocked' };
      }
    }

    // 6. Statische Haus-Hindernisse (Treppe, Küchenzeile, Himmelbett, Teich, etc.) freihalten
    if (getPointStaticClearance(room, x, z, itemRadius * 0.82, { ignoreStairs: false }) < 0.04) {
      return { ok: false, reason: 'obstacle_blocked' };
    }

    // 7. Mindest-Durchgangslücke zu allen anderen soliden Möbeln im Raum!
    // Wandbündige Eck-/Randmöbel (Couch, Regal, Stehlampe, Pflanze) blockieren keinen Durchgang hinter sich und brauchen dort nur Überlappungsschutz!
    const thisNearWall = this._isFurnitureNearWall(room, x, z, 0.85);
    const thisWallFlush = WALL_FLUSH_FURNITURE_IDS.has(itemId);
    for (const other of this.furniture) {
      if (!other || other.room !== room || other.uid === ignoreUid) continue;
      const otherItem = SHOP_ITEM_MAP.get(other.itemId);
      if (otherItem?.walkable) continue;
      const otherRadius = FURNITURE_COLLISION_RADII[other.itemId] ?? otherItem?.radius ?? 0.68;
      const otherNearWall = this._isFurnitureNearWall(room, other.x, other.z, 0.85);
      const otherWallFlush = WALL_FLUSH_FURNITURE_IDS.has(other.itemId);
      let gap = SOLID_FURNITURE_PASSAGE_GAP;
      if (thisNearWall && otherNearWall && (thisWallFlush || otherWallFlush)) {
        gap = (thisWallFlush && otherWallFlush) ? 0.02 : 0.24;
      } else if (
        ((itemId === 'floorLamp' || itemId === 'forestLanternStand' || itemId === 'lighthouseLamp') && thisNearWall) ||
        ((other.itemId === 'floorLamp' || other.itemId === 'forestLanternStand' || other.itemId === 'lighthouseLamp') && otherNearWall)
      ) {
        gap = 0.35;
      }
      const minCenterDist = itemRadius + otherRadius + gap;
      if (distXZ(x, z, other.x, other.z) < minCenterDist) {
        return {
          ok: false,
          reason: 'too_close_furniture',
          message: '🐾 Lass mindestens 0,72 m Laufweg zwischen soliden Möbeln, damit alle Tiere durchpassen!'
        };
      }
    }

    return { ok: true, reason: null };
  },

  _nudgeFurnitureOutOfKeepClear(room, x, z, itemId = null, ignoreUid = null) {
    const base = this._clampFurniturePos(room, x, z, itemId);
    if (this.isFurnitureSpotClear(room, base.x, base.z, itemId, ignoreUid).ok) {
      return base;
    }
    // Suche spiralförmig nach dem nächstgelegenen freien Platz im selben Raum
    for (let r = 0.65; r <= 4.6; r += 0.55) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const cand = this._clampFurniturePos(room, base.x + Math.cos(a) * r, base.z + Math.sin(a) * r, itemId);
        if (this.isFurnitureSpotClear(room, cand.x, cand.z, itemId, ignoreUid).ok) {
          return cand;
        }
      }
    }
    const center = ROOMS[room]?.center;
    if (center) {
      const cPos = this._clampFurniturePos(room, center.x, center.z + 0.8, itemId);
      if (this.isFurnitureSpotClear(room, cPos.x, cPos.z, itemId, ignoreUid).ok) return cPos;
    }
    return base;
  },

  placeFurniture(itemId, room, x, z, rot = 0) {
    return this.buyAndPlaceFurniture(itemId, room, x, z, rot);
  },

  buyAndPlaceFurniture(itemId, room, x, z, rot = 0) {
    const item = SHOP_ITEM_MAP.get(itemId);
    if (!item || item.category !== 'furniture') {
      return { ok: false, reason: 'invalid_item' };
    }
    if (!this.unlockedRooms.has(room)) {
      return { ok: false, reason: 'room_locked' };
    }
    const allowedForSecondFloor =
      (room === 'bedroom' || room === 'atelier') &&
      Array.isArray(item.allowedRooms) &&
      item.allowedRooms.includes('loft');
    if (Array.isArray(item.allowedRooms) && !item.allowedRooms.includes(room) && !allowedForSecondFloor) {
      return { ok: false, reason: 'room_not_allowed' };
    }

    // Raum-Kapazität prüfen (begehbare Teppiche zählen NICHT gegen die solide Kapazität, max. 2 pro Raum!)
    const capInfo = this.getRoomCapacityInfo(room);
    if (!item.walkable && capInfo.isFull) {
      return {
        ok: false,
        reason: 'room_full',
        capacity: capInfo,
        message: `🛋️ In ${capInfo.roomName} ist es schon herrlich gemütlich voll (${capInfo.used}/${capInfo.max})! Lagere ein Möbelstück kostenlos 📦 ein oder stelle es in einem anderen Zimmer auf.`
      };
    }
    if (item.walkable && capInfo.walkableCount >= capInfo.walkableMax) {
      return {
        ok: false,
        reason: 'walkable_full',
        capacity: capInfo,
        message: `🧶 In ${capInfo.roomName} liegen bereits ${capInfo.walkableCount}/${capInfo.walkableMax} Teppiche! Lagere einen Teppich kostenlos 📦 ein oder wähle ein anderes Zimmer.`
      };
    }

    const pos = this._clampFurniturePos(room, x, z, itemId);
    const spotCheck = this.isFurnitureSpotClear(room, pos.x, pos.z, itemId);
    if (!spotCheck.ok) {
      return { ok: false, reason: spotCheck.reason, message: spotCheck.message || null };
    }

    const storedCount = this.getStoredFurnitureCount(itemId);
    const fromStorage = storedCount > 0;
    const currency = item.currency === 'bells' ? 'bells' : 'coins';

    if (fromStorage) {
      const nextStored = storedCount - 1;
      if (nextStored <= 0) delete this.furnitureStorage[itemId];
      else this.furnitureStorage[itemId] = nextStored;
    } else {
      if (currency === 'bells' && this.bells < item.price) {
        return { ok: false, reason: 'insufficient_bells' };
      }
      if (currency === 'coins' && this.coins < item.price) {
        return { ok: false, reason: 'insufficient_coins' };
      }
      if (currency === 'bells') this.bells -= item.price;
      else this.coins -= item.price;
    }

    const furn = {
      uid: uid('furn'),
      itemId,
      room,
      x: pos.x,
      z: pos.z,
      rot: Number.isFinite(rot) ? rot : 0,
      occupant: null
    };
    this.furniture.push(furn);

    // Wache Tiere im Raum (und Nachbarraum gleicher Etage) kommen neugierig zum Begutachten!
    this._triggerNewFurnitureApproval(furn);

    this.recordQuestEvent('decorate', 1);
    const storageNote = fromStorage ? ' (kostenlos aus dem Lager 📦)' : '';
    this._addJournal(item.icon, `${item.name} wurde in ${ROOMS[room].name} aufgestellt${storageNote}!`);
    this.emit('furnitureChanged', { action: 'add', furniture: furn, fromStorage });
    this.emit('particles', { kind: 'sparkle', x: furn.x, y: ROOMS[room].floorY + 0.5, z: furn.z, count: 12 });
    this.checkMusicUnlocks();
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'furnitureAdded', fromStorage });
    this.save();
    return {
      ok: true,
      furniture: furn,
      fromStorage,
      cost: fromStorage ? 0 : item.price,
      currency
    };
  },

  _triggerNewFurnitureApproval(furn) {
    if (!furn) return [];
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    if (!item) return [];
    const furnFloorY = ROOMS[furn.room]?.floorY ?? 0;
    const adjacentSameFloor = new Set(
      (ROOM_GRAPH[furn.room] || []).filter(
        (rId) => this.unlockedRooms.has(rId) && Math.abs((ROOMS[rId]?.floorY ?? 0) - furnFloorY) < 0.5
      )
    );

    const busyStates = new Set([
      'sleep',
      'carried',
      'petted',
      'belly',
      'stairs',
      'jump',
      'hiding',
      'pawWarning',
      'trickSit',
      'trickPaw',
      'trickSpin',
      'trickBow',
      'trickJump',
      'trickRoll'
    ]);

    const candidates = this.pets
      .filter((pet) => {
        if (!pet || busyStates.has(pet.state) || this._isRoboVacRider(pet)) return false;
        return pet.room === furn.room || adjacentSameFloor.has(pet.room);
      })
      .sort((a, b) => {
        const aSame = a.room === furn.room ? 0 : 1;
        const bSame = b.room === furn.room ? 0 : 1;
        if (aSame !== bSame) return aSame - bSame;
        const aExp = a.mind.hasQuirk('explorer') ? 1 : 0;
        const bExp = b.mind.hasQuirk('explorer') ? 1 : 0;
        if (aExp !== bExp) return bExp - aExp;
        return distXZ(a.x, a.z, furn.x, furn.z) - distXZ(b.x, b.z, furn.x, furn.z);
      })
      .slice(0, 2);

    for (let i = 0; i < candidates.length; i++) {
      const pet = candidates[i];
      const boldness =
        typeof pet.mind?.traits?.boldness === 'number'
          ? pet.mind.traits.boldness
          : -(pet.mind?.traits?.caution || 0);
      const isShy = boldness < -0.2;
      const petRadius = SPECIES[pet.species]?.size ?? 0.45;
      const baseAngle = Math.atan2(pet.z - furn.z, pet.x - furn.x) + (i === 0 ? 0 : 0.75);
      const standDist = item.walkable ? 0.35 : (item.radius || 0.7) + petRadius * 0.58 + 0.36;
      const ignoreSet = new Set([furn.uid]);
      let targetPos = null;
      let bestMargin = -Infinity;
      for (let step = 0; step < 8; step++) {
        const ang = baseAngle + (step / 8) * Math.PI * 2;
        const cand = this.clampToRoom(
          furn.room,
          furn.x + Math.cos(ang) * standDist,
          furn.z + Math.sin(ang) * standDist,
          0.35
        );
        const margin = this._getPointFurnitureClearance(furn.room, cand.x, cand.z, petRadius, ignoreSet);
        if (margin >= 0.04) {
          targetPos = cand;
          break;
        }
        if (margin > bestMargin) {
          bestMargin = margin;
          targetPos = cand;
        }
      }
      if (!targetPos || bestMargin < 0.04) {
        const rawX = targetPos ? targetPos.x : furn.x + Math.cos(baseAngle) * standDist;
        const rawZ = targetPos ? targetPos.z : furn.z + Math.sin(baseAngle) * standDist;
        targetPos = this._clampSafeFloorWithFurniture(furn.room, rawX, rawZ, petRadius, 0.32, { ignoreFurnUids: ignoreSet });
      }

      pet.yaw = Math.atan2(furn.x - pet.x, furn.z - pet.z);
      pet.actionLabel = isShy
        ? `Nähert sich vorsichtig ${item.name}`
        : `Begutachtet neugierig ${item.name}`;
      pet.reason = `Entdeckt das neu aufgestellte Möbelstück (${item.name})`;
      this._setThought(
        pet,
        isShy ? '👀' : '✨',
        isShy ? 'Erstmal ganz vorsichtig beschnuppern…' : `Oh, neu: ${item.name}!`,
        4.4
      );
      this._sendPetTo(
        pet,
        furn.room,
        targetPos.x,
        targetPos.z,
        isShy ? 'stalk' : 'walk',
        { type: 'approveFurniture', furnUid: furn.uid }
      );
    }
    return candidates;
  },

  _finishFurnitureApproval(pet, furn) {
    if (!pet || !furn) return null;
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    const itemName = item?.name || furn.itemId;
    const favSet = SPECIES_FAVORITE_FURNITURE[pet.species] || new Set();
    const loved = favSet.has(furn.itemId);
    const boldness =
      typeof pet.mind?.traits?.boldness === 'number'
        ? pet.mind.traits.boldness
        : -(pet.mind?.traits?.caution || 0);
    const isShy = boldness < -0.2;

    pet.yaw = Math.atan2(furn.x - pet.x, furn.z - pet.z);

    let message = '';
    let thoughtIcon = '✨';

    if (loved) {
      pet.mind.happiness = clamp(pet.mind.happiness + 0.14, 0.16, 1.0);
      pet.mind.addBond(2.0);
      pet.mind.learn(item?.topic || 'explore', 0.85, this.time);

      if (isShy) {
        thoughtIcon = '👀';
        message =
          pet.species === 'cat' && furn.itemId === 'cardboardBox'
            ? '👀 Erstmal ganz vorsichtig beschnuppern… Oh! Ein Karton!! Meins!!'
            : `👀 Erstmal ganz vorsichtig beschnuppern… Oh, ${itemName} ist ja wunderbar!`;
      } else if (pet.species === 'cat') {
        thoughtIcon = '😻';
        message =
          furn.itemId === 'cardboardBox'
            ? '😻 Ooooh, ein neuer Karton!! Meins!!'
            : furn.itemId === 'scratchTower'
              ? '😻 Ein neuer Kratzbaum! Gleich ganz nach oben!!'
              : `😻 Schnurr! ${itemName} ist perfekt für mich!`;
      } else if (pet.species === 'dog') {
        thoughtIcon = '🐶';
        message = '🐶 Wuff! Mein neues Lieblingsplätzchen!';
      } else if (pet.species === 'rabbit') {
        thoughtIcon = '🐰';
        message =
          furn.itemId === 'pottedPlant' || furn.itemId === 'catPlant'
            ? '🐰 Schnupper, schnupper… Oh, wie herrlich frisch!'
            : '🐰 Hoppla! Wie kuschelig – genau mein Geschmack!';
      } else if (pet.species === 'hamster') {
        thoughtIcon = '🐹';
        message =
          furn.itemId === 'hamsterWheel'
            ? '🐹 Juhu!! Ein Laufrad! Vollgas voraus!'
            : '🐹 Quietsch! Das perfekte neue Versteck!';
      } else if (pet.species === 'bird') {
        thoughtIcon = '🐦';
        message = '🐦 Tschilp! Mein neuer Lieblings-Aussichtsplatz!';
      } else {
        thoughtIcon = '💛';
        message = `💛 Ooooh, ${itemName}!! Genau mein Ding!`;
      }

      this._setThought(pet, thoughtIcon, message, 5.2);
      this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 6 });
      pet.jumpY = 0.24;
      pet.squash = 1.16;

      // Falls nutzbar & frei, probiert das Tier das geliebte Möbelstück gleich begeistert aus!
      if (!furn.occupant && !item?.walkable && ['cardboardBox', 'scratchTower', 'tunnel', 'hamsterWheel', 'birdPerch', 'pottedPlant'].includes(furn.itemId)) {
        furn.occupant = pet.id;
        pet.onFurnitureUid = furn.uid;
        pet.state = 'playObject';
        pet.stateTimer = randRange(8.5, 13.5);
        pet.actionLabel = `Probiert begeistert ${itemName} aus!`;
        pet.reason = `Liebt das neue Möbelstück (${itemName})`;
        pet._activeAction = {
          type: 'finishFurniture',
          topic: item?.topic || 'explore',
          itemId: furn.itemId,
          furnUid: furn.uid
        };
      } else if (item?.walkable || SLEEP_FURNITURE_IDS.has(furn.itemId)) {
        if (!item?.walkable && !furn.occupant) {
          furn.occupant = pet.id;
          pet.onFurnitureUid = furn.uid;
        }
        pet.state = 'sit';
        pet.stateTimer = randRange(5.5, 8.5);
        pet.actionLabel = `Macht es sich bei ${itemName} gemütlich!`;
        pet.reason = `Genießt das neue Lieblingsplätzchen (${itemName})`;
      } else {
        pet.state = 'idle';
        pet.stateTimer = 3.5;
        pet.actionLabel = `Freut sich riesig über ${itemName}!`;
      }
    } else {
      pet.mind.happiness = clamp(pet.mind.happiness + 0.05, 0.16, 1.0);
      pet.mind.learn('explore', 0.55, this.time);

      if (isShy) {
        thoughtIcon = '👀';
        message = '👀 Erstmal ganz vorsichtig beschnuppern… ah, ganz harmlos!';
      } else if (furn.itemId === 'scratchTower') {
        thoughtIcon = '🤔';
        message = '🤔 Spannend – wohl eher was für die Katzen!';
      } else if (furn.itemId === 'hamsterWheel') {
        thoughtIcon = '🤔';
        message = '🤔 Winziges Rädchen – wohl eher was für Hamster!';
      } else if (furn.itemId === 'birdPerch') {
        thoughtIcon = '🤔';
        message = '🤔 Ziemlich wackelig – wohl eher was für die Vögel!';
      } else {
        thoughtIcon = '🤔';
        message = `🤔 Spannend – mal neugierig ${itemName} beschnuppern!`;
      }

      this._setThought(pet, thoughtIcon, message, 4.6);
      pet.state = 'sniffTrail';
      pet.stateTimer = 3.2;
      pet.actionLabel = `Beschnuppert neugierig ${itemName}`;
      pet.reason = `Begutachtet ${itemName} mit neugierigem Näschen`;
    }

    this._addPetLog(pet, thoughtIcon, `Begutachtete ${itemName}: ${loved ? 'Sofort verliebt!' : 'Neugierig beschnuppert.'}`);
    this._syncPetExpression(pet);

    const payload = {
      petId: pet.id,
      petName: pet.name,
      species: pet.species,
      itemId: furn.itemId,
      itemName,
      loved,
      isShy,
      message
    };
    this.emit('furnitureApproved', payload);
    this.emit('stateChanged', { reason: 'furnitureApproved', petId: pet.id, itemId: furn.itemId, loved });
    return payload;
  },

  moveFurniture(furnUid, room, x, z, rot) {
    const furn = this.getFurnitureByUid(furnUid);
    if (!furn) return { ok: false, reason: 'not_found' };
    const item = SHOP_ITEM_MAP.get(furn.itemId);
    const targetRoom = room || furn.room;

    if (!this.unlockedRooms.has(targetRoom)) {
      return { ok: false, reason: 'room_locked' };
    }
    const allowedMoveSecondFloor =
      (targetRoom === 'bedroom' || targetRoom === 'atelier') &&
      item &&
      Array.isArray(item.allowedRooms) &&
      item.allowedRooms.includes('loft');
    if (item && Array.isArray(item.allowedRooms) && !item.allowedRooms.includes(targetRoom) && !allowedMoveSecondFloor) {
      return { ok: false, reason: 'room_not_allowed' };
    }

    // Beim Raum-Wechsel Kapazität des Zielraums prüfen!
    if (targetRoom !== furn.room) {
      const capInfo = this.getRoomCapacityInfo(targetRoom);
      if (!item?.walkable && capInfo.isFull) {
        return {
          ok: false,
          reason: 'room_full',
          capacity: capInfo,
          message: `🛋️ In ${capInfo.roomName} ist es schon herrlich gemütlich voll (${capInfo.used}/${capInfo.max})! Lagere ein Möbelstück kostenlos 📦 ein oder stelle es in einem anderen Zimmer auf.`
        };
      }
      if (item?.walkable && capInfo.walkableCount >= capInfo.walkableMax) {
        return {
          ok: false,
          reason: 'walkable_full',
          capacity: capInfo,
          message: `🧶 In ${capInfo.roomName} liegen bereits ${capInfo.walkableCount}/${capInfo.walkableMax} Teppiche! Lagere einen Teppich kostenlos 📦 ein oder wähle ein anderes Zimmer.`
        };
      }
    }

    const pos = this._clampFurniturePos(targetRoom, x, z, furn.itemId);
    const spotCheck = this.isFurnitureSpotClear(targetRoom, pos.x, pos.z, furn.itemId, furn.uid);
    if (!spotCheck.ok) {
      return { ok: false, reason: spotCheck.reason, message: spotCheck.message || null };
    }

    this._releasePetsFromFurniture(furn);

    furn.room = targetRoom;
    furn.x = pos.x;
    furn.z = pos.z;
    if (typeof rot === 'number' && Number.isFinite(rot)) {
      furn.rot = rot;
    }

    this.emit('furnitureChanged', { action: 'move', furniture: furn });
    this.emit('stateChanged', { reason: 'furnitureMoved' });
    this.save();
    return { ok: true, furniture: furn };
  },

  removeFurniture(furnUid) {
    const idx = this.furniture.findIndex((f) => f.uid === furnUid);
    if (idx === -1) return { ok: false, reason: 'not_found' };

    const furn = this.furniture.splice(idx, 1)[0];
    if (INITIAL_FURNITURE_MAP.has(furn.uid)) {
      if (!this.spawnedStarterUids) this.spawnedStarterUids = new Set();
      this.spawnedStarterUids.add(furn.uid);
    }
    this._releasePetsFromFurniture(furn);

    const item = SHOP_ITEM_MAP.get(furn.itemId);
    let refunded = 0;
    let currency = 'coins';
    if (item) {
      if (item.currency === 'bells') {
        refunded = Math.max(1, Math.floor(item.price * 0.5));
        this.bells += refunded;
        currency = 'bells';
      } else {
        refunded = Math.max(10, Math.floor(item.price * 0.5));
        this.coins += refunded;
      }
    }

    this.emit('furnitureChanged', { action: 'remove', furniture: furn });
    this.emit('stateChanged', { reason: 'furnitureRemoved' });
    this.save();
    return { ok: true, furniture: furn, refunded, currency };
  }
};
