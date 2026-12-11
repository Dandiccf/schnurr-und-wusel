// Versteckspiel, Foto-Aufträge, Tierarzt, Tricks & Talent-Show, Beziehungen, Haus-Events & Umweltsteuerung
import {
  ROOMS,
  SPECIES,
  RELATIONSHIP_TIERS,
  HOUSE_EVENTS,
  HIDE_SPOTS,
  PHOTO_COMMISSIONS
} from '../../data/catalog.js?v=37';
import { VET_CONDITIONS } from '../petMind.js?v=37';
import { getFloorHeightAt } from '../navGraph.js?v=37';
import {
  SEASONS,
  WEATHERS,
  UPPER_LIGHT_ROOMS,
  SEASON_META,
  ROOM_GRAPH,
  LIVING_RUG_POS,
  TRICK_MAP,
  SHOP_ITEM_MAP,
  PET_ACCESSORY_MAP,
  HOUSES,
  HOUSE_MAP,
  FOREST_CABIN_STARTER_FURNITURE,
  COASTAL_VILLA_STARTER_FURNITURE,
  WORLD_LOCATION_MAP,
  SOUVENIR_MAP,
  DIY_RECIPE_MAP,
  FRIEND_HOUSES,
  FRIEND_HOUSE_MAP,
  GUESTBOOK_STICKERS,
  GUESTBOOK_STICKER_MAP,
  clamp,
  randRange,
  pickRandom,
  formatGameTime,
  distXZ,
  uid
} from '../simShared.js?v=37';

export const simActivitiesMethods = {
  // ---------------------------------------------------------------------------
  // Versteckspiel-Mini-Loop („Wo hat sich [Tier] versteckt?“)
  // ---------------------------------------------------------------------------

  _resolveAvailableHideSpots() {
    const resolved = [];
    const furnList = Array.isArray(this.furniture) ? this.furniture : [];
    for (const def of HIDE_SPOTS || []) {
      if (!def) continue;
      if (def.furnitureItemId) {
        // Dynamisch an das TATSÄCHLICH im Haus platzierte Möbelstück binden (falls eingelagert -> überspringen!)
        const furn = furnList.find(
          (f) => f && f.itemId === def.furnitureItemId && f.room && this.unlockedRooms.has(f.room)
        );
        if (!furn) continue;
        const r = ROOMS[furn.room];
        if (!r) continue;
        const floorY = r.floorY ?? 0;
        const offX = Number(def.offsetX) || 0;
        const offZ = Number(def.offsetZ) || 0;
        let wx = furn.x;
        let wz = furn.z;
        if (def.coverMode === 'inside') {
          const c = Math.cos(furn.rot || 0);
          const s = Math.sin(furn.rot || 0);
          wx = furn.x + offX * c + offZ * s;
          wz = furn.z - offX * s + offZ * c;
        } else {
          // Immer in Welt-Richtung -Z hinter dem Möbelstück bleiben (weg von der +Z-Kamera!), selbst nach Drehen!
          wx = furn.x + offX;
          wz = furn.z + offZ;
        }
        // Sanft innerhalb der Raumgrenzen halten, ohne vor das Versteck-Möbel zu rutschen
        const minX = (r.bounds?.minX ?? -9.2) + 0.35;
        const maxX = (r.bounds?.maxX ?? 17.8) - 0.35;
        const minZ = (r.bounds?.minZ ?? -3.35) + 0.25;
        const maxZ = (r.bounds?.maxZ ?? 3.35) - 0.35;
        wx = clamp(wx, minX, maxX);
        wz = clamp(wz, minZ, maxZ);
        resolved.push({
          ...def,
          room: furn.room,
          x: Math.round(wx * 100) / 100,
          y: floorY,
          z: Math.round(wz * 100) / 100,
          peekYaw: Number.isFinite(def.peekYaw) ? def.peekYaw : 0.25
        });
      } else {
        if (!this.unlockedRooms.has(def.room)) continue;
        const floorY = ROOMS[def.room]?.floorY ?? (def.y ?? 0);
        resolved.push({
          ...def,
          y: floorY,
          peekYaw: Number.isFinite(def.peekYaw) ? def.peekYaw : 0.25
        });
      }
    }
    return resolved;
  },

  startHideAndSeek(petId = null) {
    if (this.activeHideAndSeek) {
      return { ok: false, reason: 'already_active', hideAndSeek: this.activeHideAndSeek };
    }

    const unlockedSpots = this._resolveAvailableHideSpots();
    if (unlockedSpots.length === 0) {
      return { ok: false, reason: 'no_spots' };
    }

    const ineligibleStates = new Set(['sleep', 'carried', 'petted', 'belly', 'stairs', 'jump', 'hiding']);
    let pet = null;
    if (petId) {
      const candidate = this.getPetById(petId);
      if (candidate && candidate.state !== 'carried') {
        pet = candidate;
      }
    } else {
      const awake = this.pets.filter((p) => p && !ineligibleStates.has(p.state) && !this._isRoboVacRider(p));
      pet = pickRandom(awake);
    }
    if (!pet) {
      return { ok: false, reason: 'no_pet_available' };
    }

    const petFloorY = ROOMS[pet.room]?.floorY ?? 0;
    const neighborRooms = new Set(
      (ROOM_GRAPH[pet.room] || []).filter(
        (rId) => this.unlockedRooms.has(rId) && Math.abs((ROOMS[rId]?.floorY ?? 0) - petFloorY) < 0.5
      )
    );
    const preferredSpots = unlockedSpots.filter((s) => s.room === pet.room || neighborRooms.has(s.room));
    const spot = pickRandom(preferredSpots.length > 0 ? preferredSpots : unlockedSpots);
    if (!spot) {
      return { ok: false, reason: 'no_spots' };
    }

    // Tier sauber aus aktuellem Möbel/Weg lösen und ins gemütliche Versteck schicken
    this._clearElevationRef(pet);
    this._releaseFurniture(pet);
    if (this.roboVacState?.riderPetId === pet.id) {
      this._dismountRoboVacRider(pet, false);
    }
    pet.waypoints = [];
    pet._climbPlan = null;
    pet._poseGlide = null;
    pet._jumpData = null;
    pet._activeAction = null;
    pet.vx = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.room = spot.room;
    pet.x = spot.x;
    pet.y = spot.y;
    pet.z = spot.z;
    pet.yaw = Number.isFinite(spot.peekYaw) ? spot.peekYaw : 0.25;
    pet.state = 'hiding';
    pet.stateTimer = 95;
    pet.actionLabel = `Versteckt sich kichernd (${spot.label})`;
    pet.reason = 'Spielt Versteckspiel – findest du es?';
    pet.thought = { icon: '', text: '', until: 0 };

    const hs = {
      petId: pet.id,
      petName: pet.name,
      room: spot.room,
      spotId: spot.id,
      label: spot.label,
      hint: spot.hint,
      x: spot.x,
      y: spot.y,
      z: spot.z,
      startedAt: this.time,
      expiresAt: this.time + 95
    };
    this.activeHideAndSeek = hs;

    this._addJournal('🙈', `Versteckspiel! ${pet.name} hat sich irgendwo versteckt – ${spot.hint}`);
    this.emit('hideAndSeekStarted', { ...hs });
    this.emit('stateChanged', { reason: 'hideAndSeekStarted', petId: pet.id, room: spot.room });
    return { ok: true, hideAndSeek: hs };
  },

  tryFindHiddenPet(x, y, z, roomId = null, clickedPetId = null) {
    if (!this.activeHideAndSeek) {
      return { ok: false, reason: 'none_active' };
    }
    const hs = this.activeHideAndSeek;
    const pet = this.getPetById(hs.petId);

    const directHit = Boolean(clickedPetId && clickedPetId === hs.petId);
    let coordHit = false;
    if (!directHit && Number.isFinite(x) && Number.isFinite(z)) {
      const sameRoom = !roomId || roomId === hs.room;
      if (sameRoom) {
        const dSpot = distXZ(x, z, hs.x, hs.z);
        const dPet = pet ? distXZ(x, z, pet.x, pet.z) : Infinity;
        const dyOk = !Number.isFinite(y) || Math.abs(y - hs.y) < 2.2;
        if (dyOk && Math.min(dSpot, dPet) < 1.85) {
          coordHit = true;
        }
      }
    }

    if (!directHit && !coordHit) {
      return { ok: false, reason: 'miss' };
    }

    this.activeHideAndSeek = null;
    this._nextHideAndSeekAt = this.time + 210;
    this.hideAndSeekFoundCount = Math.max(0, Math.floor(this.hideAndSeekFoundCount || 0)) + 1;

    const coins = Math.floor(randRange(26, 43));
    const bells = this.hideAndSeekFoundCount % 3 === 0 ? 1 : 0;
    this.coins += coins;
    if (bells > 0) this.bells += bells;

    if (pet) {
      const safePos = this._clampSafeFloorWithFurniture(
        hs.room,
        hs.x,
        hs.z,
        SPECIES[pet.species]?.size ?? 0.45
      );
      pet.room = hs.room;
      pet.x = safePos.x;
      pet.z = safePos.z;
      pet.y = getFloorHeightAt(hs.room, safePos.x, safePos.z, null);
      pet.state = 'binky';
      pet.stateTimer = 2.4;
      pet.jumpY = 0.45;
      pet.squash = 1.24;
      pet.actionLabel = 'Springt jubelnd aus dem Versteck!';
      pet.reason = 'Wurde beim Versteckspiel gefunden und freut sich riesig!';
      pet.mind.addBond(6);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.16, 0.16, 1.0);
      pet.mind.play = clamp(pet.mind.play + 0.15, 0.1, 1.0);
      this._setThought(pet, '🎉', 'Hihi, du hast mich gefunden!! 💕', 5.2);
      this._addPetLog(pet, '🙈', `Wurde beim Versteckspiel (${hs.label}) gefunden!`);
      this._syncPetExpression(pet);
    }

    const result = {
      ok: true,
      petId: hs.petId,
      petName: hs.petName,
      coins,
      bells,
      x: hs.x,
      y: hs.y,
      z: hs.z,
      count: this.hideAndSeekFoundCount
    };

    this.emit('particles', { kind: 'confetti', x: hs.x, y: hs.y + 0.55, z: hs.z, count: 18 });
    this.emit('coinGain', {
      amount: coins,
      bells,
      reason: `Versteckspiel mit ${hs.petName}`,
      x: hs.x,
      y: hs.y + 0.65,
      z: hs.z
    });
    const bellTxt = bells > 0 ? ` +${bells} 🔔` : '';
    this._addJournal('🎉', `Gefunden! ${hs.petName} sprang jubelnd hervor (${hs.label})! (+${coins} 🪙${bellTxt})`);
    this.emit('hideAndSeekFound', result);
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'hideAndSeekFound', petId: hs.petId, count: this.hideAndSeekFoundCount });
    this.save();
    return result;
  },

  // ---------------------------------------------------------------------------
  // Nachbarschafts-Foto-Aufträge (`activePhotoCommission`) & Fotomodus-Posing
  // ---------------------------------------------------------------------------

  _getEligiblePhotoCommissions() {
    return (PHOTO_COMMISSIONS || []).filter((c) => {
      if (c.requiresRoom && !this.unlockedRooms.has(c.requiresRoom)) return false;
      if (typeof c.minPets === 'number' && this.pets.length < c.minPets) return false;
      return true;
    });
  },

  _pickNextPhotoCommission(excludeId = null) {
    const eligible = this._getEligiblePhotoCommissions();
    if (eligible.length === 0) {
      this.activePhotoCommission = null;
      return null;
    }
    const pool = excludeId && eligible.length > 1
      ? eligible.filter((c) => c.id !== excludeId)
      : eligible;
    const picked = pickRandom(pool) || eligible[0];
    this.activePhotoCommission = { ...picked };
    return this.activePhotoCommission;
  },

  _ensurePhotoCommission() {
    const eligible = this._getEligiblePhotoCommissions();
    if (
      this.activePhotoCommission &&
      eligible.some((c) => c.id === this.activePhotoCommission.id)
    ) {
      return this.activePhotoCommission;
    }
    return this._pickNextPhotoCommission(this.activePhotoCommission?.id || null);
  },

  _doesPhotoMatchCommission(commission, shotPets, cameraFocusRoom) {
    if (!commission || !Array.isArray(shotPets) || shotPets.length === 0) return false;
    switch (commission.checkKind) {
      case 'happy':
        return shotPets.some((p) => (p.mind?.happiness ?? 0) >= 0.62);
      case 'elevated':
        return shotPets.some(
          (p) => Boolean(p.elevatedSpot) || p.y > (ROOMS[p.room]?.floorY ?? 0) + 0.22
        );
      case 'accessory':
        return shotPets.some((p) => Boolean(p.accessory));
      case 'room_kitchen':
        return shotPets.some((p) => p.room === 'kitchen') || (cameraFocusRoom === 'kitchen' && shotPets.length > 0);
      case 'room_garden':
        return shotPets.some((p) => p.room === 'garden') || (cameraFocusRoom === 'garden' && shotPets.length > 0);
      case 'duo':
        return shotPets.length >= 2;
      case 'room_loft':
        return shotPets.some((p) => p.room === 'loft') || (cameraFocusRoom === 'loft' && shotPets.length > 0);
      case 'sleep':
        return shotPets.some((p) => p.state === 'sleep');
      default:
        return false;
    }
  },

  savePhoto(dataUrl, cameraFocusRoom = 'living', visiblePetIds = []) {
    const idSet = new Set(Array.isArray(visiblePetIds) ? visiblePetIds : []);
    let shotPets = this.pets.filter((p) => idSet.has(p.id));
    if (shotPets.length === 0 && cameraFocusRoom) {
      shotPets = this.pets.filter((p) => p.room === cameraFocusRoom);
    }

    let stars = 1;
    let coins = 5;
    let highlightTitle = null;
    const bonusReasons = [];

    if (shotPets.length >= 1) {
      stars = 2;
      coins = 6;
    }
    if (shotPets.length >= 2) {
      stars = 3;
      coins = 7;
      highlightTitle = 'Gruppenbild voller Herz';
      bonusReasons.push(`${shotPets.length} Tiere im Bild`);
    }

    for (const pet of shotPets) {
      const furn = pet.onFurnitureUid ? this.getFurnitureByUid(pet.onFurnitureUid) : null;
      if (furn && furn.itemId === 'cardboardBox') {
        stars = 3;
        coins += 1;
        highlightTitle = `${pet.name} im Pappkarton!`;
        bonusReasons.push('Karton-Bonus');
      } else if (pet.state === 'zoomies' || pet.state === 'gallop') {
        stars = 3;
        coins += 1;
        highlightTitle = `${pet.name} im Flitz-Galopp!`;
        bonusReasons.push('Zoomie-Bonus');
      } else if (pet.state === 'cuddle' || pet.state === 'belly' || pet.state === 'mutualGroom' || pet.state === 'submit' || pet.state === 'knead') {
        stars = 3;
        coins += 1;
        if (!highlightTitle) highlightTitle = `Herzensmoment mit ${pet.name}`;
        bonusReasons.push('Herz-Bonus');
      } else if (
        pet.state === 'stretch' ||
        pet.state === 'archBack' ||
        pet.state === 'playBow' ||
        pet.state === 'tailChase' ||
        pet.state === 'requestPlayer' ||
        pet.state === 'wallReach' ||
        pet.state === 'binky' ||
        pet.state === 'standUp' ||
        pet.state === 'sing' ||
        pet.state === 'shakeOff'
      ) {
        stars = 3;
        coins += 1;
        if (!highlightTitle) highlightTitle = `${pet.name} in perfekter Pose!`;
        bonusReasons.push('Ausdrucks-Bonus');
      } else if (pet.elevatedSpot) {
        stars = 3;
        coins += 1;
        if (!highlightTitle) highlightTitle = `${pet.name} (${pet.elevatedSpot.label})`;
        bonusReasons.push('Aussichts-Bonus');
      } else if (pet.state === 'chaseButterfly' || pet.state === 'dig') {
        stars = Math.max(stars, 2);
        coins += 1;
        bonusReasons.push('Garten-Abenteuer');
      }
    }

    stars = clamp(stars, 1, 3);
    coins = clamp(coins, 5, 9);

    const roomName = ROOMS[cameraFocusRoom]?.name || 'Schnurr & Wusel';
    const petNames = shotPets.map((p) => p.name);
    const title =
      highlightTitle ||
      (petNames.length === 1
        ? `Porträt von ${petNames[0]}`
        : petNames.length > 1
          ? `${petNames.slice(0, 2).join(' & ')}`
          : `Gemütliches ${roomName}`);

    const subtitle =
      bonusReasons.length > 0
        ? `${roomName} · ${bonusReasons.slice(0, 2).join(' + ')}`
        : `${roomName} · ${formatGameTime(this.hour)} Uhr`;

    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}. · ${formatGameTime(this.hour)}`;

    // Anti-Spam: Foto-Münzbonus & Foto-Quest höchstens alle 60 Sekunden (Polaroids ins Album gehen immer!)
    const photoCooldownSec = 60.0;
    const elapsedSincePhotoReward = this.time - (this._lastPhotoRewardAt ?? -60);
    const canRewardPhoto = elapsedSincePhotoReward >= photoCooldownSec;
    const awardedCoins = canRewardPhoto ? coins : 0;
    const rewardCooldownLeft = canRewardPhoto ? 0 : Math.ceil(photoCooldownSec - elapsedSincePhotoReward);

    const photo = {
      id: uid('photo'),
      dataUrl: typeof dataUrl === 'string' ? dataUrl : '',
      title,
      subtitle,
      stars,
      coins: awardedCoins,
      rewardCooldownLeft,
      dateStr,
      petsInShot: petNames
    };

    this.album.unshift(photo);
    if (this.album.length > 18) {
      this.album.length = 18;
    }

    if (awardedCoins > 0) {
      this._lastPhotoRewardAt = this.time;
      this.coins += awardedCoins;
      this.emit('coinGain', { amount: awardedCoins, reason: `Polaroid: ${title}` });
      this.recordQuestEvent('photo', 1);
    }

    // Aktiven Nachbarschafts-Foto-Auftrag prüfen & belohnen!
    this._ensurePhotoCommission();
    const activeComm = this.activePhotoCommission;
    if (activeComm && this._doesPhotoMatchCommission(activeComm, shotPets, cameraFocusRoom)) {
      photo.commissionTitle = activeComm.title;
      photo.commissionFrom = activeComm.from;
      photo.commissionId = activeComm.id;
      this.completedPhotoCommissions = Math.max(0, Math.floor(this.completedPhotoCommissions || 0)) + 1;
      const commCoins = activeComm.rewardCoins || 30;
      const bonusBellEvery3 = this.completedPhotoCommissions % 3 === 0 ? 1 : 0;
      const commBells = Math.max(activeComm.rewardBells || 0, bonusBellEvery3);
      this.coins += commCoins;
      if (commBells > 0) this.bells += commBells;

      const completedCommission = { ...activeComm };
      this._pickNextPhotoCommission(completedCommission.id);

      this.emit('coinGain', {
        amount: commCoins,
        bells: commBells,
        reason: `Foto-Auftrag: ${completedCommission.title}`
      });
      const bellTxt = commBells > 0 ? ` +${commBells} 🔔` : '';
      this._addJournal(
        '📸',
        `Foto-Auftrag von ${completedCommission.from} erfüllt: „${completedCommission.title}“ (+${commCoins} 🪙${bellTxt})!`
      );
      this.emit('photoCommissionCompleted', {
        commission: completedCommission,
        coins: commCoins,
        bells: commBells,
        nextCommission: this.activePhotoCommission,
        completedCount: this.completedPhotoCommissions
      });
    }

    this.emit('photoSaved', { photo });
    this._addJournal('📸', `Neues Polaroid geknipst: „${title}“ (${'★'.repeat(stars)})!`);
    this.unlockMoment('first_photo');
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'photoSaved' });
    this.save();
    return photo;
  },

  triggerPhotoPose(roomId = null) {
    const targetRoom = roomId && ROOMS[roomId] ? roomId : (this._lastPlayerRoom || 'living');
    const posedPetIds = [];

    for (const pet of this.pets) {
      if (pet.room !== targetRoom) continue;
      if (
        pet.state === 'sleep' ||
        pet.state === 'carried' ||
        pet.state === 'stairs' ||
        pet.state === 'jump' ||
        pet.state === 'toilet' ||
        pet.state === 'groggy'
      ) {
        continue;
      }

      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet._activeAction = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.yaw = 0;
      pet._focusTurnYaw = 0;
      pet._focusTurnUntil = this.time + 3.2;
      pet.lookAtPoint = { x: pet.x, y: pet.y + 0.65, z: pet.z + 4.5 };
      pet._lookAtUntil = this.time + 3.2;

      const learned = pet.mind.getLearnedTricks ? pet.mind.getLearnedTricks() : [];
      if (learned.length > 0) {
        const chosen = pickRandom(learned);
        const trickDef = TRICK_MAP.get(chosen.id);
        if (trickDef && (trickDef.animState !== 'trickRoll' || !pet.elevatedSpot)) {
          if (trickDef.animState === 'trickRoll') {
            const clear = this.findClearSpotForPose(pet, 0.85);
            if (clear?.moved) {
              pet.x = clear.x;
              pet.z = clear.z;
              this._syncGroundY(pet, 1);
            }
          }
          pet.state = trickDef.animState;
          pet.jumpY = trickDef.animState === 'trickJump' ? 0.48 : 0;
        } else {
          pet.state = 'sitWait';
          pet.jumpY = 0;
        }
      } else {
        const poseBySpecies = {
          dog: 'sitWait',
          cat: 'sit',
          rabbit: 'standUp',
          hamster: 'standUp',
          bird: 'sing'
        };
        pet.state = poseBySpecies[pet.species] || 'sit';
        pet.jumpY = 0;
      }

      pet.stateTimer = 3.2;
      pet._decideCooldown = 3.2;
      pet.squash = 1.1;
      pet.actionLabel = 'Posiert süß für die Kamera!';
      pet.reason = 'Schaut fröhlich in die Kamera für ein Erinnerungsfoto';
      this._setThought(pet, '📸', '📸 Lächelt für die Kamera!', 3.6);
      this._syncPetExpression(pet);
      this.emit('particles', {
        kind: 'sparkles',
        x: pet.x,
        y: pet.y + 0.55,
        z: pet.z,
        count: 6,
        color: '#ffe9a8'
      });
      posedPetIds.push(pet.id);
    }

    this.emit('photoPoseTriggered', { roomId: targetRoom, posedPetIds });
    return {
      ok: true,
      roomId: targetRoom,
      posedPetIds,
      count: posedPetIds.length
    };
  },

  // ---------------------------------------------------------------------------
  // Tageszeit, Raumlichter, Wetter, Jahreszeit, Demo-Glocken & Away-Report
  // ---------------------------------------------------------------------------

  addDemoBells(amount = 5) {
    const safeAmt = Math.max(1, Math.floor(Number.isFinite(amount) ? amount : 5));
    this.bells += safeAmt;
    this.emit('coinGain', { amount: 0, bells: safeAmt, reason: 'Geschenk-Glöckchen' });
    this.emit('stateChanged', { reason: 'demoBells' });
    this.save();
    return this.bells;
  },

  setTimeMode(mode) {
    const valid = ['auto', 'morning', 'noon', 'dusk', 'night'];
    if (!valid.includes(mode)) return this.timeMode;
    this.timeMode = mode;
    if (mode === 'morning') this.hour = 8.5;
    else if (mode === 'noon') {
      this.hour = 13.0;
      for (const pet of this.pets) {
        if (pet.species === 'hamster' && pet.state !== 'sleep' && pet.state !== 'stairs' && pet.state !== 'jump') {
          pet._decideCooldown = 0.15;
          pet.stateTimer = Math.min(pet.stateTimer, 0.6);
        }
      }
    } else if (mode === 'dusk') this.hour = 18.75;
    else if (mode === 'night') {
      this.hour = 22.5;
      for (const pet of this.pets) {
        const isDaySleeper =
          pet.species === 'dog' ||
          pet.species === 'bird' ||
          (pet.species === 'cat' && !pet.mind.hasQuirk('nightOwl'));
        if (isDaySleeper && pet.state !== 'sleep' && pet.state !== 'stairs' && pet.state !== 'jump' && pet.state !== 'petted' && pet.state !== 'belly') {
          pet._decideCooldown = 0.15;
          pet.stateTimer = Math.min(pet.stateTimer, 0.5);
          if (pet.state === 'idle' || pet.state === 'walk' || pet.state === 'playObject') {
            pet.waypoints = [];
            pet._climbPlan = null;
            pet.state = 'idle';
            pet.stateTimer = 0;
          }
        } else if (pet.species === 'hamster' && pet.state === 'sleep') {
          pet.stateTimer = Math.min(pet.stateTimer, 0.5);
          pet._decideCooldown = 0.2;
        }
      }
    }
    this._syncAutoRoomLights();
    this.emit('stateChanged', { reason: 'timeMode', timeMode: this.timeMode, hour: this.hour });
    this.save();
    return this.timeMode;
  },

  _syncAutoRoomLights() {
    if (!this.roomLights || typeof this.roomLights !== 'object') {
      this.roomLights = { loft: true, bedroom: true, atelier: true };
    }
    if (!this._roomLightsManualOff || typeof this._roomLightsManualOff !== 'object') {
      this._roomLightsManualOff = { loft: false, bedroom: false, atelier: false };
    }
    const isNightish = this.timeMode === 'night' || this.timeMode === 'dusk' || this.hour >= 19 || this.hour < 6;
    const isMorning = this.timeMode !== 'night' && this.timeMode !== 'dusk' && this.hour >= 7.5 && this.hour < 19;

    if (isNightish && this._lastLightPhase !== 'night') {
      this._lastLightPhase = 'night';
      for (const roomId of UPPER_LIGHT_ROOMS) {
        if (!this.roomLights[roomId] && !this._roomLightsManualOff[roomId]) {
          this.roomLights[roomId] = true;
          this.emit('roomLightChanged', { roomId, on: true, auto: true });
        }
      }
    } else if (isMorning && this._lastLightPhase === 'night') {
      this._lastLightPhase = 'day';
      for (const roomId of UPPER_LIGHT_ROOMS) {
        this._roomLightsManualOff[roomId] = false;
        if (this.roomLights[roomId]) {
          this.roomLights[roomId] = false;
          this.emit('roomLightChanged', { roomId, on: false, auto: true });
        }
      }
    }
  },

  toggleRoomLight(roomId, forcedOn = null) {
    if (!UPPER_LIGHT_ROOMS.includes(roomId)) {
      return { ok: false, reason: 'invalid_room' };
    }
    if (!this.roomLights || typeof this.roomLights !== 'object') {
      this.roomLights = { loft: true, bedroom: true, atelier: true };
    }
    if (!this._roomLightsManualOff || typeof this._roomLightsManualOff !== 'object') {
      this._roomLightsManualOff = { loft: false, bedroom: false, atelier: false };
    }

    const on = typeof forcedOn === 'boolean' ? forcedOn : !this.roomLights[roomId];
    this.roomLights[roomId] = on;
    this._roomLightsManualOff[roomId] = !on;

    const isEveningOrNight = this.timeMode === 'night' || this.timeMode === 'dusk' || this.hour >= 18.5 || this.hour < 6.5;
    const reactedPets = [];

    for (const pet of this.pets) {
      const sameRoom = pet.room === roomId;
      const adjacent2nd =
        (roomId === 'bedroom' && pet.room === 'atelier') ||
        (roomId === 'atelier' && pet.room === 'bedroom');
      if (!sameRoom && !adjacent2nd) continue;
      if (pet.state === 'carried' || pet.state === 'stairs' || pet.state === 'jump') continue;

      if (on) {
        if (pet.state === 'sleep') {
          pet.squash = 0.92;
          pet.actionLabel = 'Blinzelt verschlafen ins Licht';
          pet.reason = 'Das Licht ging an – kurz verschlafen blinzeln!';
          this._setThought(pet, '💡', 'Hey, Licht aus, ich schlafe!', 4.8);
          this._addPetLog(pet, '💡', 'Blinzelte verschlafen auf, als das Licht angeschaltet wurde.');
          reactedPets.push({ petId: pet.id, reaction: 'sleepyBlink', on: true });
        } else {
          pet.squash = 1.08;
          pet.mind.happiness = clamp(pet.mind.happiness + 0.03, 0.16, 1.0);
          pet.actionLabel = 'Schaut neugierig zur warmen Lampe';
          pet.reason = 'Freut sich über das warme, gemütliche Lampenlicht';
          this._setThought(pet, '✨', 'Oh, jetzt wird\'s gemütlich hell!', 4.6);
          this._addPetLog(pet, '✨', 'Schaute neugierig hinauf, als das gemütliche Licht anging.');
          reactedPets.push({ petId: pet.id, reaction: 'curiousLight', on: true });
        }
      } else {
        const isPlayfulCat =
          pet.species === 'cat' &&
          pet.state !== 'sleep' &&
          ((pet.mind.energy >= 0.42 && pet.mind.play >= 0.38) || pet.mind.hasQuirk('nightOwl'));
        if (isPlayfulCat) {
          pet.squash = 1.1;
          pet.mind.play = clamp(pet.mind.play + 0.08, 0.08, 1.0);
          pet.actionLabel = 'Aktiviert im Dunkeln den Nacht-Pirschmodus!';
          pet.reason = 'Mit ausgeschaltetem Licht erwacht die echte Katzen-Nachtsicht';
          this._setThought(pet, '👀', 'Nacht-Pirschmodus an!', 4.8);
          this._addPetLog(pet, '👀', 'Schaltete im gedimmten Zimmer begeistert den Nacht-Pirschmodus ein!');
          reactedPets.push({ petId: pet.id, reaction: 'nightStalk', on: false });
        } else {
          pet.mind.solitude = clamp(pet.mind.solitude - 0.08, 0, 0.88);
          pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.16, 1.0);
          if (pet.state === 'sleep') {
            pet.stateTimer = Math.max(pet.stateTimer, 10.0);
          }
          pet.actionLabel = 'Kuschelt sich im Dunkeln zufrieden ein';
          pet.reason = 'Seufzt entspannt im gedimmten Licht und ruht sich wohlig aus';
          this._setThought(pet, '🌙', 'Perfekt zum Schlummern!', 4.8);
          this._addPetLog(pet, '🌙', 'Seufzte zufrieden im ausgeschalteten Licht und kuschelte sich tiefer ein.');
          reactedPets.push({ petId: pet.id, reaction: 'cozyDark', on: false });
        }
      }
      this._syncPetExpression(pet);
    }

    this.emit('roomLightChanged', { roomId, on, auto: false, isEveningOrNight, reactedPets });
    this.emit('stateChanged', { reason: 'roomLightChanged', roomId, on });
    this.save();
    return { ok: true, roomId, on, isEveningOrNight, reactedPets };
  },

  setWeather(weather) {
    if (weather === 'auto') {
      this.weatherMode = 'auto';
      this.weatherTimer = 90;
    } else if (WEATHERS.includes(weather)) {
      const prevWeather = this.weather;
      this.weatherMode = weather;
      this.weather = weather;
      if (weather === 'rain') {
        this._notifyRainShelter();
      } else if (weather === 'storm') {
        this._lightningTimer = randRange(7, 13);
        if (prevWeather !== 'storm') {
          this._addJournal('⛈️', 'Ein dramatisches Gewitter zieht auf – Blitze erhellen den Himmel!');
        }
        this._notifyStormShelter();
      }
    }
    this.emit('stateChanged', { reason: 'weather', weather: this.weather, weatherMode: this.weatherMode });
    this.save();
    return this.weather;
  },

  setSeasonMode(mode) {
    if (mode !== 'auto' && mode !== 'manual') return this.seasonMode;
    this.seasonMode = mode;
    if (mode === 'auto') {
      this._seasonTimer = 260;
    }
    this.emit('stateChanged', { reason: 'seasonMode', seasonMode: this.seasonMode, season: this.season });
    this.save();
    return this.seasonMode;
  },

  setSeason(season, options = {}) {
    if (season === 'auto') {
      this.setSeasonMode('auto');
      return this.season;
    }
    if (!SEASONS.includes(season)) return this.season;
    if (!options?.fromAuto) {
      this.seasonMode = 'manual';
    }
    const prevSeason = this.season;
    this.season = season;
    if (!this.seenSeasons) {
      this.seenSeasons = new Set();
    }
    this.seenSeasons.add(season);
    const meta = SEASON_META[season];

    if (prevSeason !== season) {
      const seasonLogs = {
        spring: 'Der Frühling zieht ein – erste zarte Blüten öffnen sich im Garten!',
        summer: 'Warmer Sommer! Die Sonne strahlt und unterm Apfelbaum lockt kühler Schatten.',
        autumn: 'Goldener Herbst! Ein bunter, raschelnder Blätterhaufen lädt zum Toben ein.',
        winter: 'Zauberhafter Winter! Frischer Tiefschnee glitzert im Garten.'
      };
      this._addJournal(meta.icon, seasonLogs[season] || `${meta.name} beginnt!`);
    }

    // Wachen Tieren einen sanften Neugier-Impuls geben, damit sie sofort auf die neue Jahreszeit reagieren!
    for (const pet of this.pets) {
      if (
        pet.state !== 'sleep' &&
        pet.state !== 'stairs' &&
        pet.state !== 'jump' &&
        pet.state !== 'petted' &&
        pet.state !== 'belly' &&
        pet.state !== 'eat' &&
        pet.state !== 'drink' &&
        pet.state !== 'toilet'
      ) {
        pet._decideCooldown = Math.min(pet._decideCooldown, 1.2);
      }
    }

    this.emit('seasonChanged', {
      season: this.season,
      meta,
      seasonMode: this.seasonMode,
      auto: Boolean(options?.fromAuto)
    });
    this.checkAllStickers();
    this.emit('stateChanged', { reason: 'season', season: this.season, meta, seasonMode: this.seasonMode });
    this.save();
    return this.season;
  },

  cycleSeason() {
    const idx = SEASONS.indexOf(this.season);
    const next = SEASONS[(idx + 1) % SEASONS.length];
    return this.setSeason(next, { fromAuto: false });
  },

  dismissAwayReport() {
    this.awayReport = null;
    this.emit('stateChanged', { reason: 'awayReportDismissed' });
  },

  // ---------------------------------------------------------------------------
  // Gemütliches Tierarzt- & Gesundheitssystem („Dr. Sonnenschein“)
  // ---------------------------------------------------------------------------

  _isMinorAilment(condition) {
    return condition === 'pawSplinter' || condition === 'sniffles' || condition === 'tummyAche';
  },

  _hasAnyMinorAilment() {
    return this.pets.some((p) => this._isMinorAilment(p.mind?.condition));
  },

  _canGetMinorAilment(pet) {
    if (this._isOnboardingProtected()) return false;
    if (!pet || !pet.mind) return false;
    if (this._isMinorAilment(pet.mind.condition)) return false;
    if (this.time < (this._globalAilmentCooldownUntil || 0)) return false;
    if (this.time < (pet._vetImmunityUntil || 0)) return false;
    if (this._hasAnyMinorAilment()) return false;
    return true;
  },

  _assignVetCondition(pet, conditionId) {
    const meta = VET_CONDITIONS[conditionId];
    if (!pet || !pet.mind || !meta) return false;

    pet.mind.condition = conditionId;
    if (this._isMinorAilment(conditionId)) {
      this._globalAilmentCooldownUntil = this.time + 420;
      pet.mind.health = clamp(
        Math.min(pet.mind.health, conditionId === 'tummyAche' ? 0.84 : 0.82),
        0.58,
        1.0
      );
    }

    if (conditionId === 'pawSplinter') {
      this._setThought(pet, '🩹', 'Au… kleiner Splitter in der Pfote! 🩹', 5.2);
      this._addPetLog(pet, '🩹', 'Hat sich beim Toben einen winzigen Splitter eingetreten – läuft ganz vorsichtig.');
      this._addJournal('🩹', `${pet.name} hat sich einen kleinen Splitter eingetreten – Dr. Sonnenschein kann sanft helfen!`);
    } else if (conditionId === 'sniffles') {
      this._setThought(pet, '🤧', 'Hatschi! Kleiner Schnupfen! 🤧', 5.2);
      this._addPetLog(pet, '🤧', 'Niest niedlich und sucht ein kuschelig warmes Plätzchen drinnen.');
      this._addJournal('🤧', `${pet.name} hat einen kleinen Schnupfen – ein warmer Kräutertee von Dr. Sonnenschein hilft!`);
    } else if (conditionId === 'tummyAche') {
      this._setThought(pet, '🫄', 'Grummel… mein Bäuchlein!', 5.2);
      this._addPetLog(pet, '🫄', 'Hat ein kleines Bauchgrummeln nach vielen Snacks und ruht sich kurz aus.');
      this._addJournal('🫄', `${pet.name} hat ein kleines Bauchgrummeln – sanfte Pflege von Dr. Sonnenschein tut gut!`);
    } else if (conditionId === 'checkupDue') {
      this._setThought(pet, '🩺', 'Zeit für einen kurzen Checkup bei Dr. Sonnenschein!', 4.8);
      this._addPetLog(pet, '🩺', 'Dr. Sonnenschein empfiehlt eine gemütliche Routine-Kontrolle.');
      this._addJournal('🩺', `Für ${pet.name} steht eine freundliche Routine-Kontrolle bei Dr. Sonnenschein an.`);
    }

    this._syncPetExpression(pet);
    this.emit('stateChanged', { reason: 'vetCondition', petId: pet.id, condition: conditionId });
    return true;
  },

  _tryTriggerPawSplinter(pet, chance = 0.018) {
    if (!this._canGetMinorAilment(pet)) return false;
    if (Math.random() < chance) {
      return this._assignVetCondition(pet, 'pawSplinter');
    }
    return false;
  },

  _sendPetToWarmIndoorSpot(pet) {
    if (!pet) return false;
    this._releaseFurniture(pet);

    // 1. Bevorzugt ein freies kuscheliges Körbchen / Sternenkissen drinnen
    const indoorBed = this.furniture.find(
      (f) =>
        (f.itemId === 'plushBed' || f.itemId === 'royalPillow') &&
        f.room !== 'garden' &&
        this.unlockedRooms.has(f.room) &&
        (!f.occupant || f.occupant === pet.id)
    );
    if (indoorBed) {
      pet.actionLabel = 'Kuschelt sich verschnupft ins warme Körbchen';
      pet.reason = 'Hat einen kleinen Schnupfen und sucht ein kuschelig warmes Plätzchen drinnen';
      this._setThought(pet, '🤧', 'Hatschi! Schnell ins warme Körbchen…', 4.6);
      return this._sendPetToSleepFurniture(pet, indoorBed, 'walk', {
        type: 'sleepOnFurniture',
        furnUid: indoorBed.uid,
        itemId: indoorBed.itemId
      });
    }

    // 2. Warmes Kuschel-Tipi (falls drinnen aufgestellt & frei)
    const warmTent = this._resolveLoftAttraction('loft_tent');
    if (warmTent && warmTent.room !== 'garden') {
      const occ = this._loftAttractionOccupants.get('loft_tent');
      if (!occ || occ === pet.id) {
        pet.actionLabel = 'Schlüpft verschnupft ins warme Kuschel-Tipi';
        pet.reason = 'Hat einen kleinen Schnupfen und kuschelt sich im warmen Tipi ein';
        this._setThought(pet, '🤧', 'Hatschi! Ab ins warme Tipi…', 4.6);
        return this._sendPetToLoftAttraction(pet, warmTent, { isRetreat: false });
      }
    }

    // 3. Fallback: Warmes Wohnzimmer nahe Sofa / Teppich
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    const warmSpot = this._clampSafeFloor(
      'living',
      LIVING_RUG_POS.x + randRange(-0.55, 0.55),
      LIVING_RUG_POS.z + randRange(-0.4, 0.4),
      petRadius,
      0.32
    );
    pet.actionLabel = 'Läuft verschnupft ins warme Wohnzimmer';
    pet.reason = 'Hat einen kleinen Schnupfen und möchte ins warme Wohnzimmer';
    this._setThought(pet, '🤧', 'Hatschi! Lieber rein ins Warme…', 4.6);
    this._sendPetTo(pet, 'living', warmSpot.x, warmSpot.z, 'walk', { type: 'exploreDone', room: 'living' });
    return true;
  },

  _stepVetHealthRoutine(dt) {
    if (this._isOnboardingProtected()) return;
    this._vetCheckAcc = (this._vetCheckAcc || 0) + dt;
    if (this._vetCheckAcc < 30.0) return;
    this._vetCheckAcc = 0;

    if (!Array.isArray(this.pets) || this.pets.length === 0) return;

    // Nur bei echter, anhaltender Vernachlässigung oder starker Schwächung tritt selten Unwohlsein auf!
    const wellnessRiskMult = this.getMachineLevel('wellnessStation') >= 2 ? 0.5 : 1.0;
    for (const pet of this.pets) {
      if (!this._canGetMinorAilment(pet)) continue;
      const m = pet.mind;
      if ((m.neglectLevel || 0) >= 0.78) {
        if ((m.hunger > 0.78 || this.litterDirt >= 0.65) && Math.random() < 0.06 * wellnessRiskMult) {
          this._assignVetCondition(pet, 'tummyAche');
          return;
        }
        if ((m.immunity < 0.45 || m.isLethargic) && Math.random() < 0.06 * wellnessRiskMult) {
          this._assignVetCondition(pet, 'sniffles');
          return;
        }
      } else if (m.isLethargic && !m.vaccinated && Math.random() < 0.03 * wellnessRiskMult) {
        this._assignVetCondition(pet, 'sniffles');
        return;
      }
    }

    const hasCheckupDue = this.pets.some((p) => p.mind?.condition === 'checkupDue');
    if (hasCheckupDue) return;

    // Erster sanfter Starter-Checkup frühestens nach 5 Minuten (300 s) Spielzeit
    if (!this._starterCheckupTriggered && this.time >= 300) {
      this._starterCheckupTriggered = true;
      const starter = this.pets.find(
        (p) => p.mind && !p.mind.condition && (p.mind.vetCheckups || 0) === 0 && (p.mind.lastVetAt || 0) <= 0
      );
      if (starter) {
        this._assignVetCondition(starter, 'checkupDue');
        return;
      }
    }

    // Regelmäßige Routine-Kontrolle erst nach 15 Minuten (900 s) seit `lastVetAt` (max. 1 Tier gleichzeitig)
    const overdue = this.pets
      .filter((p) => p.mind && !p.mind.condition && this.time - (p.mind.lastVetAt || 0) >= 900)
      .sort((a, b) => (a.mind.lastVetAt || 0) - (b.mind.lastVetAt || 0));

    if (overdue.length > 0) {
      this._assignVetCondition(overdue[0], 'checkupDue');
    }
  },

  visitVet(petId, service = 'checkup') {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    if (service !== 'checkup' && service !== 'vaccinate' && service !== 'treat') {
      return { ok: false, reason: 'invalid_service' };
    }

    const mind = pet.mind;
    let coinsSpent = 0;
    let bonusCoins = 0;
    let healedCondition = null;
    let message = '';
    let bondRes = { leveledUp: false, level: mind.bondLevel };

    if (service === 'treat') {
      const cond = mind.condition;
      if (!this._isMinorAilment(cond)) {
        return { ok: false, reason: 'no_ailment' };
      }
      const meta = VET_CONDITIONS[cond];
      const cost = meta?.treatCost ?? 20;
      if (this.coins < cost) {
        return { ok: false, reason: 'insufficient_coins', cost };
      }
      this.coins -= cost;
      coinsSpent = cost;
      healedCondition = cond;
      mind.condition = null;
      mind.health = 1.0;
      mind.immunity = Math.max(mind.immunity || 0, mind.vaccinated ? 1.0 : 0.88);
      mind.isLethargic = false;
      mind.neglectLevel = 0;
      mind.energy = Math.max(mind.energy, 0.75);
      mind.happiness = clamp(mind.happiness + 0.28, 0.16, 1.0);
      mind.recordPlayerCare(0.85);
      bondRes = mind.addBond(4.0);
      pet._vetImmunityUntil = this.time + 600;
      this._globalAilmentCooldownUntil = Math.max(this._globalAilmentCooldownUntil || 0, this.time + 420);
      pet._treatStreakCount = 0;
      pet._fullTreatNagCount = 0;
      pet._coldExposureAcc = 0;

      bonusCoins = 5;
      this.coins += bonusCoins;
      this.emit('coinGain', {
        amount: bonusCoins,
        reason: 'Fürsorge-Dankeschön',
        x: pet.x,
        y: pet.y + 0.72,
        z: pet.z
      });

      message = `Dr. Sonnenschein hat ${pet.name} sanft geholfen (${meta.treatLabel}) – wieder kerngesund! (+${bonusCoins} 🪙 Dankeschön)`;
      this._addPetLog(pet, '🩺', `Dr. Sonnenschein hat liebevoll geholfen (${meta.treatLabel}) – wieder rundum fit!`);
      this._addJournal('🩺', `${pet.name} wurde von Dr. Sonnenschein sanft versorgt (${meta.shortLabel} geheilt) und strahlt wieder!`);
    } else if (service === 'vaccinate') {
      if (mind.vaccinated) {
        return { ok: false, reason: 'already_vaccinated' };
      }
      const cost = 25;
      if (this.coins < cost) {
        return { ok: false, reason: 'insufficient_coins', cost };
      }
      this.coins -= cost;
      coinsSpent = cost;
      mind.vaccinated = true;
      mind.health = 1.0;
      mind.immunity = 1.0;
      mind.isLethargic = false;
      mind.neglectLevel = clamp((mind.neglectLevel || 0) - 0.60, 0, 1);
      mind.lastVetAt = this.time;
      pet._lastVetVisitAt = this.time;
      pet._vetImmunityUntil = Math.max(pet._vetImmunityUntil || 0, this.time + 600);
      if (mind.condition === 'checkupDue') {
        mind.condition = null;
      }
      bondRes = mind.addBond(3.0);
      mind.happiness = clamp(mind.happiness + 0.20, 0.16, 1.0);
      mind.recordPlayerCare(0.75);

      message = `Dr. Sonnenschein hat ${pet.name} sanft geimpft – bester Schutz für alle Jahreszeiten!`;
      this._addPetLog(pet, '🛡️', 'Bekam die sanfte Schutzimpfung von Dr. Sonnenschein und ein Extra-Leckerli!');
      this._addJournal('🛡️', `${pet.name} ist jetzt von Dr. Sonnenschein rundum geschützt (Schutzimpfung aktiv)!`);
    } else {
      // service === 'checkup'
      const effectiveLastVet =
        mind.lastVetAt > 0
          ? mind.lastVetAt
          : typeof pet._lastVetVisitAt === 'number'
            ? pet._lastVetVisitAt
            : -999;
      if (this.time - effectiveLastVet < 60 && mind.condition !== 'checkupDue' && mind.health > 0.95) {
        return { ok: false, reason: 'recently_checked' };
      }
      const cost = 15;
      if (this.coins < cost) {
        return { ok: false, reason: 'insufficient_coins', cost };
      }
      this.coins -= cost;
      coinsSpent = cost;
      mind.health = 1.0;
      mind.immunity = Math.max(mind.immunity || 0, mind.vaccinated ? 1.0 : 0.90);
      mind.isLethargic = false;
      mind.neglectLevel = clamp((mind.neglectLevel || 0) - 0.60, 0, 1);
      mind.vetCheckups = (mind.vetCheckups || 0) + 1;
      mind.lastVetAt = this.time;
      pet._lastVetVisitAt = this.time;
      pet._vetImmunityUntil = Math.max(pet._vetImmunityUntil || 0, this.time + 600);
      if (mind.condition === 'checkupDue') {
        mind.condition = null;
      }
      bondRes = mind.addBond(2.5);
      mind.happiness = clamp(mind.happiness + 0.20, 0.16, 1.0);
      mind.recordPlayerCare(0.70);

      message = `Routine-Kontrolle bei ${pet.name} abgeschlossen – Herzchen schlägt kräftig, alles topfit!`;
      this._addPetLog(pet, '🩺', `Dr. Sonnenschein war zur Routine-Kontrolle da – alles kerngesund!`);
      this._addJournal('🩺', `Dr. Sonnenschein lobt ${pet.name} nach der Routine-Kontrolle: rundum fit & munter!`);
    }

    // Charaktergerechte 3D-Reaktion beim Hausbesuch!
    if (pet.state !== 'stairs' && pet.state !== 'jump') {
      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.pettedTimer = 0;
      pet.isRetreating = false;

      const isCautiousCat = pet.species === 'cat' && mind.traits.caution > 0.1;
      const isBoldOrDog = pet.species === 'dog' || mind.traits.caution <= 0.1;

      if (isCautiousCat) {
        pet.state = 'archBack';
        pet.stateTimer = 1.5;
        pet.squash = 1.16;
        pet.actionLabel = 'Staunt kurz über das Stethoskop';
        pet.reason = 'Vorsichtige Reaktion beim Hausbesuch – gleich gibt es ein Tierarzt-Leckerli!';
        this._setThought(pet, '🩺', 'Oh nein, das Stethoskop!', 2.6);
        pet._activeAction = { type: 'afterVetCaution', service, healedCondition };
      } else if (isBoldOrDog) {
        if (pet.species === 'dog') {
          pet.state = Math.random() < 0.5 ? 'sitWait' : 'playBow';
          pet.stateTimer = 2.6;
          pet.jumpY = 0.16;
          pet.squash = 1.15;
          pet.actionLabel = 'Freut sich riesig über Dr. Sonnenschein!';
          pet.reason = 'Begrüßt Dr. Sonnenschein fröhlich und hofft auf das Tierarzt-Leckerli';
          this._setThought(pet, '🩺', 'Wuff! Dr. Sonnenschein gibt immer die besten Leckerlis!', 4.4);
        } else if (pet.species === 'rabbit') {
          pet.state = healedCondition ? 'binky' : 'standUp';
          pet.stateTimer = 2.4;
          pet.jumpY = healedCondition ? 0.45 : 0.12;
          pet.squash = 1.14;
          pet.actionLabel = 'Hüpft erleichtert nach Dr. Sonnenscheins Besuch!';
          pet.reason = 'Fühlt sich nach Dr. Sonnenscheins Besuch pudelwohl';
          this._setThought(pet, '🩺', 'Hui! Wieder ganz fit dank Dr. Sonnenschein!', 4.2);
        } else if (pet.species === 'bird') {
          pet.state = 'sing';
          pet.stateTimer = 2.6;
          pet.actionLabel = 'Zwitschert Dr. Sonnenschein ein Dankeschön!';
          pet.reason = 'Freut sich rundum fit über den sanften Besuch';
          this._setThought(pet, '🎵', 'Tschilp! Danke, Dr. Sonnenschein!', 4.2);
        } else {
          pet.state = 'sitWait';
          pet.stateTimer = 2.4;
          pet.squash = 1.12;
          pet.actionLabel = 'Lässt sich brav von Dr. Sonnenschein untersuchen';
          pet.reason = 'Fühlt sich bei Dr. Sonnenschein gut aufgehoben und genießt ein Leckerli';
          this._setThought(pet, '🩺', 'Schnurr! Dr. Sonnenschein ist super sanft!', 4.2);
        }
        pet._activeAction = null;
      } else {
        pet.state = 'sitWait';
        pet.stateTimer = 2.4;
        pet.squash = 1.1;
        pet.actionLabel = 'Lässt sich sanft von Dr. Sonnenschein helfen';
        pet.reason = 'Erst etwas schüchtern, dann ganz erleichtert durch das Tierarzt-Leckerli';
        this._setThought(pet, '🩺', 'Oh, ganz sanft… danke, Dr. Sonnenschein!', 4.2);
        pet._activeAction = null;
      }
    }

    // Herz- & Mint-Glitzer-Partikel + freundlicher Klang
    this.emit('particles', { kind: 'hearts', x: pet.x, y: pet.y + 0.62, z: pet.z, count: 6 });
    this.emit('particles', {
      kind: 'sparkles',
      x: pet.x,
      y: pet.y + 0.48,
      z: pet.z,
      count: 10,
      color: '#7de8c2'
    });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: pet.species === 'cat' ? 'purr' : 'happy',
      mood: 'happy',
      purr: pet.species === 'cat',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });

    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._syncPetExpression(pet);

    const payload = {
      petId: pet.id,
      petName: pet.name,
      service,
      healedCondition,
      coinsSpent,
      bonusCoins,
      message,
      x: pet.x,
      y: pet.y,
      z: pet.z
    };
    this.emit('vetVisit', payload);
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.checkStoryChapters();
    this.emit('stateChanged', { reason: 'vetVisit', petId: pet.id, service });
    this.save();

    return {
      ok: true,
      ...payload,
      healthSummary: mind.getHealthSummary()
    };
  },

  // ---------------------------------------------------------------------------
  // Tricks & Nachbarschafts-Talent-Show
  // ---------------------------------------------------------------------------

  completeTrickTraining(petId, trickId, hits = 3, maxHits = 3) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };
    const trickDef = TRICK_MAP.get(trickId);
    if (!trickDef) return { ok: false, reason: 'unknown_trick' };

    const lastTrain = typeof pet._lastTrickTrainAt === 'number' ? pet._lastTrickTrainAt : -999;
    if (this.time - lastTrain < 35) {
      return {
        ok: false,
        reason: 'cooldown',
        remaining: Math.max(1, Math.ceil(35 - (this.time - lastTrain)))
      };
    }

    const safeMax = Math.max(1, Math.floor(Number.isFinite(maxHits) ? maxHits : 3));
    const safeHits = clamp(Math.floor(Number.isFinite(hits) ? hits : 3), 0, safeMax);

    if (safeHits < 2) {
      this._setThought(pet, '🐾', 'Fast geschafft! Gleich nochmal!', 3.2);
      return {
        ok: false,
        reason: 'not_enough_hits',
        hits: safeHits,
        maxHits: safeMax,
        pet,
        trick: trickDef
      };
    }

    pet._lastTrickTrainAt = this.time;
    const quality = safeHits / safeMax;
    const adv = pet.mind.learnOrAdvanceTrick(trickId, quality);

    const startTrickPose = () => {
      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet._activeAction = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.state = trickDef.animState;
      pet.stateTimer = 2.6;
      pet._decideCooldown = 2.6;
      pet.squash = 1.16;
      pet.jumpY = trickDef.animState === 'trickJump' ? 0.52 : trickDef.animState === 'trickSpin' ? 0.14 : 0;
      pet.actionLabel = `Führt „${trickDef.name}“ vor!`;
      pet.reason = adv.isNew
        ? `Hat gerade den neuen Trick „${trickDef.name}“ gemeistert!`
        : `Trainiert voller Stolz „${trickDef.name}“ (Stufe ${adv.level})`;
      this._setThought(
        pet,
        trickDef.icon || '🌟',
        adv.isNew ? `Juhu! ${trickDef.name} gelernt!` : `🌟 ${trickDef.name} (St. ${adv.level})!`,
        4.6
      );
      this._syncPetExpression(pet);
    };

    if (trickDef.animState === 'trickRoll' && !pet.elevatedSpot) {
      const clear = this.findClearSpotForPose(pet, 0.85);
      if (clear?.moved) {
        pet.x = clear.x;
        pet.z = clear.z;
        this._syncGroundY(pet, 1);
      }
    }
    startTrickPose();

    const baseCoins = trickDef.rewardCoins || 10;
    const coins =
      adv.isNew || adv.leveledUp
        ? Math.max(4, Math.round(baseCoins * (0.6 + 0.4 * quality) + (adv.leveledUp ? 3 : 0)))
        : Math.max(3, Math.round(baseCoins * (0.45 + 0.25 * quality)));
    this.coins += coins;
    const bondRes = pet.mind.addBond(5);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.14, 0.16, 1.0);
    pet.mind.learn('toy', 0.65, this.time);
    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._addJournal(
      trickDef.icon || '🎓',
      adv.isNew
        ? `${pet.name} hat den neuen Trick „${trickDef.name}“ gelernt! (+${coins} 🪙)`
        : `${pet.name} brilliert bei „${trickDef.name}“ (Stufe ${adv.level}, +${coins} 🪙)!`
    );
    this._addPetLog(
      pet,
      trickDef.icon || '🎓',
      adv.isNew
        ? `Lernte den neuen Trick „${trickDef.name}“!`
        : `Übte erfolgreich „${trickDef.name}“ (Stufe ${adv.level}).`
    );

    this.emit('coinGain', {
      amount: coins,
      reason: `Trick: ${trickDef.name}`,
      x: pet.x,
      y: pet.y + 0.72,
      z: pet.z
    });
    this.emit('particles', {
      kind: 'sparkles',
      x: pet.x,
      y: pet.y + 0.55,
      z: pet.z,
      count: 12,
      color: '#ffe07d'
    });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: 'happy',
      mood: 'happy',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });

    this.checkAllStickers();
    this.checkMusicUnlocks();
    this._advanceOnboardingIfMatches('first_care_or_trick');
    this.checkStoryChapters();
    this.emit('trickPerformed', {
      pet,
      trick: trickDef,
      level: adv.level,
      isNew: adv.isNew,
      leveledUp: adv.leveledUp,
      coins,
      trained: true
    });
    this.emit('stateChanged', { reason: 'trickTrained', petId: pet.id, trickId });
    this.save();

    return {
      ok: true,
      pet,
      trick: trickDef,
      level: adv.level,
      xp: adv.xp,
      isNew: adv.isNew,
      leveledUp: adv.leveledUp,
      coins,
      hits: safeHits,
      maxHits: safeMax,
      trained: true
    };
  },

  performTrick(petId, trickId = null) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    const learned = pet.mind.getLearnedTricks();
    if (learned.length === 0) {
      return { ok: false, reason: 'no_learned_tricks' };
    }

    let chosen = null;
    if (trickId) {
      chosen = learned.find((t) => t.id === trickId) || null;
      if (!chosen) return { ok: false, reason: 'trick_not_learned' };
    } else {
      chosen = pickRandom(learned);
    }

    const trickDef = TRICK_MAP.get(chosen.id);
    if (!trickDef) return { ok: false, reason: 'unknown_trick' };

    if (trickDef.animState === 'trickRoll' && !pet.elevatedSpot) {
      const clear = this.findClearSpotForPose(pet, 0.85);
      if (clear?.moved) {
        pet.x = clear.x;
        pet.z = clear.z;
        this._syncGroundY(pet, 1);
      }
    }

    pet.waypoints = [];
    pet._climbPlan = null;
    pet._poseGlide = null;
    pet._activeAction = null;
    pet.vx = 0;
    pet.vy = 0;
    pet.vz = 0;
    pet.speed = 0;
    pet.state = trickDef.animState;
    pet.stateTimer = 2.5;
    pet._decideCooldown = 2.5;
    pet.squash = 1.14;
    pet.jumpY = trickDef.animState === 'trickJump' ? 0.50 : trickDef.animState === 'trickSpin' ? 0.14 : 0;
    pet.actionLabel = `Zeigt „${trickDef.name}“!`;
    pet.reason = `Führt stolz seinen gelernten Trick „${trickDef.name}“ vor`;
    this._setThought(pet, '🌟', `Schau mal: ${trickDef.name}!`, 4.0);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.16, 1.0);
    if (pet.mind.tricks[trickDef.id]) {
      pet.mind.tricks[trickDef.id].count = (pet.mind.tricks[trickDef.id].count || 0) + 1;
    }

    this.emit('particles', {
      kind: 'sparkles',
      x: pet.x,
      y: pet.y + 0.52,
      z: pet.z,
      count: 9,
      color: '#ffe07d'
    });
    this.emit('petSound', {
      petId: pet.id,
      species: pet.species,
      kind: 'happy',
      mood: 'happy',
      x: pet.x,
      y: pet.y,
      z: pet.z
    });
    this._syncPetExpression(pet);

    this.emit('trickPerformed', {
      pet,
      trick: trickDef,
      level: chosen.level,
      isNew: false,
      leveledUp: false,
      coins: 0,
      trained: false
    });
    this.emit('stateChanged', { reason: 'trickPerformed', petId: pet.id, trickId: trickDef.id });

    return {
      ok: true,
      pet,
      trick: trickDef,
      level: chosen.level,
      trained: false
    };
  },

  enterTalentShow(petId) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    const lastShow = typeof this._lastTalentShowAt === 'number' ? this._lastTalentShowAt : -999;
    if (this.time - lastShow < 180) {
      return {
        ok: false,
        reason: 'cooldown',
        remaining: Math.max(1, Math.ceil(180 - (this.time - lastShow)))
      };
    }
    this._lastTalentShowAt = this.time;

    const mind = pet.mind;
    const learned = mind.getLearnedTricks();
    const sortedTricks = [...learned].sort((a, b) => b.level - a.level || b.difficulty - a.difficulty);
    const bestTrick = sortedTricks[0] || null;

    // Transparente, faire Bewertung (0..100 -> 1..5 Sterne)
    const trickPts = Math.min(
      45,
      learned.length * 8 + learned.reduce((sum, t) => sum + Math.max(0, t.level - 1) * 7, 0)
    );
    const bondPts = Math.min(20, (mind.bondLevel || 1) * 5);
    const groomPts = Math.round(clamp(mind.hygiene || 0.5, 0, 1) * 15);
    const healthPts = clamp(
      Math.round(clamp(mind.health || 0.5, 0, 1) * 8) +
        (mind.vaccinated ? 4 : 0) -
        (this._isMinorAilment(mind.condition) ? 4 : 0),
      0,
      12
    );
    const mannersPts = Math.round(clamp(mind.manners || 0.42, 0, 1) * 8);
    const totalScore = clamp(trickPts + bondPts + groomPts + healthPts + mannersPts, 0, 100);

    const stars =
      totalScore >= 82 ? 5 : totalScore >= 64 ? 4 : totalScore >= 46 ? 3 : totalScore >= 28 ? 2 : 1;

    const jury = [
      {
        judge: 'Oma Erna',
        icon: '👵',
        comment:
          groomPts >= 12 && bondPts >= 10
            ? `Ach herrje, was für ein seidiges Fell und so viel Liebe zu dir – ${pet.name} hat mein Herz im Sturm erobert!`
            : groomPts >= 9
              ? `Ganz bezaubernd, mein Schatz! ${pet.name} strahlt richtig viel Charme auf der Bühne aus.`
              : `So ein süßes Tierchen! Ein bisschen extra Bürsten vor der nächsten Show bringt noch mehr Glanz.`
      },
      {
        judge: 'Bäcker Klaus',
        icon: '👨‍🍳',
        comment:
          bestTrick && bestTrick.level >= 2
            ? `Sapperlot! „${bestTrick.name}“ auf Stufe ${bestTrick.level} war knusprig-perfekt – das gibt stehende Ovationen!`
            : bestTrick
              ? `Toller Auftritt mit „${bestTrick.name}“! Mit ein, zwei weiteren Tricks wird ${pet.name} ein echter Star!`
              : `Viel Naturtalent und gute Laune! Bringe ${pet.name} seinen ersten Trick bei, dann regnet es Sterne!`
      },
      {
        judge: 'Dr. Sonnenschein',
        icon: '🩺',
        comment:
          mind.vaccinated && healthPts >= 11 && mannersPts >= 5
            ? `Vorbildliche Vitalität, top Impfschutz und wunderbare Manieren – medizinisch wie charakterlich eins A!`
            : !this._isMinorAilment(mind.condition) && healthPts >= 8
              ? `Kräftiges Herzchen und prima Ausstrahlung! ${mind.vaccinated ? 'Rundum geschützt!' : 'Mit Schutzimpfung gibt es nächste Mal Extrapunkte!'}`
              : `Ein liebes Tierchen mit großem Potenzial – ein kurzer Wellness-Checkup macht ${pet.name} noch fitter für die Bühne!`
      }
    ];

    if (bestTrick) {
      this.performTrick(pet.id, bestTrick.id);
    } else {
      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
      pet.state = pet.species === 'bird' ? 'sing' : 'playBow';
      pet.stateTimer = 2.6;
      pet._decideCooldown = 2.6;
      this._setThought(pet, '🏆', 'Applaus für mich!', 4.2);
      this._syncPetExpression(pet);
    }

    const coins = 8 + stars * 4;
    const canAwardBell = stars >= 4 && this.time - (this._lastTalentBellAt ?? -999) >= 360;
    const bells = canAwardBell ? 1 : 0;
    if (bells > 0) {
      this._lastTalentBellAt = this.time;
    }
    this.coins += coins;
    this.bells += bells;
    mind.talentShowBestStars = Math.max(mind.talentShowBestStars || 0, stars);
    if (stars >= 3) {
      mind.talentShowWins = (mind.talentShowWins || 0) + 1;
    }
    mind.happiness = clamp(mind.happiness + 0.16, 0.16, 1.0);
    const bondRes = mind.addBond(3 + stars);
    if (bondRes.leveledUp) {
      this._onBondLevelUp(pet, bondRes.level);
    }

    this._addJournal(
      '🏆',
      `${pet.name} holte ${stars} ⭐ bei der Nachbarschafts-Talent-Show! (+${coins} 🪙${bells > 0 ? ` +${bells} 🔔` : ''})`
    );
    this._addPetLog(pet, '🏆', `Glänzte mit ${stars} Sternen bei der Nachbarschafts-Talent-Show!`);

    this.emit('coinGain', {
      amount: coins,
      reason: `Talent-Show (${stars} ⭐)`,
      x: pet.x,
      y: pet.y + 0.8,
      z: pet.z
    });
    this.emit('particles', {
      kind: 'sparkles',
      x: pet.x,
      y: pet.y + 0.65,
      z: pet.z,
      count: 16,
      color: '#ffd966'
    });

    if (stars >= 3) {
      this.unlockSticker('talent_winner');
    }
    this.checkAllStickers();
    this.checkMusicUnlocks();
    this.checkStoryChapters();

    const payload = {
      pet,
      stars,
      coins,
      bells,
      jury,
      bestTrick,
      totalScore
    };
    this.emit('talentShowResult', payload);
    this.emit('stateChanged', { reason: 'talentShowResult', petId: pet.id, stars });
    this.save();

    return { ok: true, ...payload };
  },

  // ---------------------------------------------------------------------------
  // Persistente Tier-zu-Tier-Freundschaften
  // ---------------------------------------------------------------------------

  _relKey(petIdA, petIdB) {
    return [String(petIdA), String(petIdB)].sort().join('|');
  },

  _getRelationshipTier(score) {
    const s = clamp(Number.isFinite(score) ? score : 0, 0, 100);
    const tiers = Array.isArray(RELATIONSHIP_TIERS) ? RELATIONSHIP_TIERS : [];
    for (let i = tiers.length - 1; i >= 0; i--) {
      if (s >= tiers[i].min) return tiers[i];
    }
    return tiers[0] || { min: 0, id: 'strangers', label: 'Kennenlernen', icon: '👋', color: '#9c8a79' };
  },

  _initDefaultRelationships() {
    if (!this.relationships || typeof this.relationships !== 'object') {
      this.relationships = {};
    }
    const starterWarmScores = {
      'fiete|momo': 30,
      'fiete|nori': 34,
      'momo|nori': 36
    };
    const pets = Array.isArray(this.pets) ? this.pets : [];
    for (let i = 0; i < pets.length; i++) {
      for (let j = i + 1; j < pets.length; j++) {
        const a = pets[i];
        const b = pets[j];
        const key = this._relKey(a.id, b.id);
        if (!this.relationships[key]) {
          const mindA = a.mind?.friends?.[b.id];
          const mindB = b.mind?.friends?.[a.id];
          const hasLegacy = typeof mindA === 'number' || typeof mindB === 'number';
          const legacyAvg = hasLegacy
            ? Math.round((((mindA ?? 0.2) + (mindB ?? 0.2)) * 0.5) * 100)
            : null;
          const baseScore =
            starterWarmScores[key] ??
            (legacyAvg !== null ? clamp(legacyAvg, 15, 100) : 18);
          this.relationships[key] = {
            score: baseScore,
            interactions: 0,
            lastTogetherAt: 0
          };
        }
        const sc = clamp(this.relationships[key].score, 0, 100);
        if (a.mind) a.mind.friends[b.id] = Math.round((sc / 100) * 1000) / 1000;
        if (b.mind) b.mind.friends[a.id] = Math.round((sc / 100) * 1000) / 1000;
      }
    }
  },

  getRelationshipScore(petIdA, petIdB) {
    if (!petIdA || !petIdB || petIdA === petIdB) return 0;
    const key = this._relKey(petIdA, petIdB);
    if (!this.relationships[key]) {
      this._initDefaultRelationships();
    }
    const entry = this.relationships[key];
    return entry ? clamp(entry.score, 0, 100) : 18;
  },

  addRelationship(petIdA, petIdB, delta, reason = '') {
    if (!petIdA || !petIdB || petIdA === petIdB) return null;
    const petA = this.getPetById(petIdA);
    const petB = this.getPetById(petIdB);
    const key = this._relKey(petIdA, petIdB);
    if (!this.relationships) this.relationships = {};
    if (!this.relationships[key]) {
      this.relationships[key] = { score: 20, interactions: 0, lastTogetherAt: 0 };
    }

    const entry = this.relationships[key];
    const prevScore = clamp(Number.isFinite(entry.score) ? entry.score : 20, 0, 100);
    const prevTier = this._getRelationshipTier(prevScore);
    const safeDelta = Number.isFinite(delta) ? delta : 0;
    const nextScore = Math.round(clamp(prevScore + safeDelta, 0, 100) * 10) / 10;

    entry.score = nextScore;
    entry.interactions = Math.max(0, Math.floor(entry.interactions || 0)) + 1;
    entry.lastTogetherAt = Math.round(this.time * 10) / 10;

    if (petA?.mind) petA.mind.friends[petIdB] = Math.round((nextScore / 100) * 1000) / 1000;
    if (petB?.mind) petB.mind.friends[petIdA] = Math.round((nextScore / 100) * 1000) / 1000;

    const nextTier = this._getRelationshipTier(nextScore);
    const leveledUp = nextTier.min > prevTier.min;

    if (leveledUp) {
      const nameA = petA?.name || petIdA;
      const nameB = petB?.name || petIdB;
      this._addJournal(nextTier.icon || '💕', `${nameA} & ${nameB} sind jetzt ${nextTier.label}!`);
      if (petA) this._addPetLog(petA, nextTier.icon || '💕', `Wurde mit ${nameB} zu „${nextTier.label}“!`);
      if (petB) this._addPetLog(petB, nextTier.icon || '💕', `Wurde mit ${nameA} zu „${nextTier.label}“!`);
      this.emit('relationshipLevelUp', {
        key,
        petIdA,
        petIdB,
        petA,
        petB,
        score: nextScore,
        prevTier,
        tier: nextTier,
        reason
      });
      this.emit('stateChanged', { reason: 'relationshipLevelUp', key, tier: nextTier.id });
    }

    if (nextScore >= 72) {
      this.unlockSticker('best_friends');
    }

    return {
      key,
      score: nextScore,
      prevScore,
      tier: nextTier,
      prevTier,
      leveledUp,
      interactions: entry.interactions
    };
  },

  getPetRelationships(petId) {
    const me = this.getPetById(petId);
    if (!me) return [];
    const list = [];
    for (const other of this.pets) {
      if (other.id === petId) continue;
      const key = this._relKey(petId, other.id);
      if (!this.relationships?.[key]) {
        this._initDefaultRelationships();
      }
      const entry = this.relationships[key] || { score: 20, interactions: 0, lastTogetherAt: 0 };
      const score = Math.round(clamp(entry.score, 0, 100));
      const tier = this._getRelationshipTier(score);
      list.push({
        otherPetId: other.id,
        otherName: other.name,
        otherSpecies: other.species,
        score,
        tier,
        pct: score,
        interactions: Math.max(0, Math.floor(entry.interactions || 0))
      });
    }
    list.sort((a, b) => b.score - a.score);
    return list;
  },

  // ---------------------------------------------------------------------------
  // 4 Dynamische Überraschungs-Events im Haus & Garten
  // ---------------------------------------------------------------------------

  triggerHouseEvent(eventId = null) {
    let chosenId = eventId && HOUSE_EVENTS[eventId] ? eventId : null;
    if (!chosenId) {
      const isNightish =
        this.timeMode === 'night' || this.timeMode === 'dusk' || this.hour >= 19.5 || this.hour < 5.5;
      const isNiceDay = !isNightish && this.weather !== 'storm' && this.weather !== 'rain';

      if (isNightish && this._lastHouseEventId !== 'shootingStars' && Math.random() < 0.65) {
        chosenId = 'shootingStars';
      } else if (isNiceDay && this._lastHouseEventId !== 'goldenButterflies' && Math.random() < 0.45) {
        chosenId = 'goldenButterflies';
      } else {
        const pool = ['mysteryParcel', 'fenceFestival'];
        if (isNiceDay) pool.push('goldenButterflies');
        if (isNightish) pool.push('shootingStars');
        const filtered = pool.filter((id) => id !== this._lastHouseEventId);
        chosenId = pickRandom(filtered.length > 0 ? filtered : pool) || 'mysteryParcel';
      }
    }

    const def = HOUSE_EVENTS[chosenId];
    if (!def) return { ok: false, reason: 'unknown_event' };

    const duration = def.durationSec || 60;
    this.activeHouseEvent = {
      id: chosenId,
      startedAt: Math.round(this.time * 10) / 10,
      expiresAt: Math.round((this.time + duration) * 10) / 10,
      claimed: false
    };
    this._lastHouseEventId = chosenId;
    this._nextEventAt = this.time + duration + randRange(190, 260);

    // Emergente Tier-Aufmerksamkeit beim Event-Start
    for (const pet of this.pets) {
      if (pet.state === 'sleep' || pet.state === 'carried' || pet.mind?.isLethargic) continue;
      if (chosenId === 'goldenButterflies') {
        this._setThought(pet, '🦋', 'Goldene Schmetterlinge!', 4.2);
      } else if (chosenId === 'shootingStars') {
        this._setThought(pet, '🌠', 'Schau mal, Sternschnuppen!', 4.2);
      } else if (chosenId === 'fenceFestival') {
        this._setThought(pet, '🎵', 'Zaunfest draußen!', 4.2);
      } else if (chosenId === 'mysteryParcel' && (pet.species === 'dog' || pet.mind.traits.curiosity > 0)) {
        this._setThought(pet, '📦', 'Ein Überraschungs-Paket!', 4.2);
      }
    }

    this._addJournal(def.icon || '✨', `${def.title} ${def.desc}`);
    this.emit('houseEventStarted', { event: def, state: this.activeHouseEvent });
    this.emit('stateChanged', { reason: 'houseEventStarted', eventId: chosenId });

    return { ok: true, event: def, state: this.activeHouseEvent };
  },

  claimActiveHouseEvent() {
    if (!this.activeHouseEvent) {
      return { ok: false, reason: 'no_active_event' };
    }
    if (this.activeHouseEvent.claimed) {
      return { ok: false, reason: 'already_claimed' };
    }
    if (this.time > this.activeHouseEvent.expiresAt) {
      const expiredId = this.activeHouseEvent.id;
      this.activeHouseEvent = null;
      this._nextEventAt = this.time + randRange(145, 200);
      this.emit('houseEventEnded', { eventId: expiredId, claimed: false });
      return { ok: false, reason: 'expired' };
    }

    // Sofort als beansprucht markieren -> 100 % Anti-Spam!
    this.activeHouseEvent.claimed = true;
    const eventId = this.activeHouseEvent.id;
    const def = HOUSE_EVENTS[eventId];

    let coins = 12;
    let bells = 0;
    let message = '';

    if (eventId === 'mysteryParcel') {
      coins = Math.floor(randRange(12, 17));
      bells = Math.random() < 0.25 ? 1 : 0;
      this.coins += coins;
      this.bells += bells;
      message =
        bells > 0
          ? `Überraschungs-Paket geöffnet! Darin lagen +${coins} 🪙 und +${bells} 🔔!`
          : `Überraschungs-Paket geöffnet! Darin lagen +${coins} 🪙!`;
      this.unlockSticker('mystery_parcel');
    } else if (eventId === 'shootingStars') {
      coins = 12;
      bells = 1;
      this.coins += coins;
      this.bells += bells;
      for (const pet of this.pets) {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.14, 0.16, 1.0);
        if (pet.state !== 'sleep' && pet.state !== 'carried') {
          this._setThought(pet, '🌠', 'Was für ein schöner Wunsch!', 4.2);
        }
      }
      message = `Sternschnuppen-Wunsch erfüllt! Alle Tiere strahlen vor Glück (+${coins} 🪙, +${bells} 🔔)!`;
      this.unlockSticker('shooting_star');
    } else if (eventId === 'fenceFestival') {
      coins = 12;
      bells = 0;
      this.coins += coins;
      for (const pet of this.pets) {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.12, 0.16, 1.0);
        const br = pet.mind.addBond(2.5);
        if (br.leveledUp) this._onBondLevelUp(pet, br.level);
        if (pet.state !== 'sleep' && pet.state !== 'carried') {
          this._setThought(pet, '🎵', 'Applaus am Zaun!', 4.0);
        }
      }
      message = `Großer Applaus beim Nachbarschafts-Zaunfest! +${coins} 🪙 & extra Freude für alle Tiere!`;
    } else if (eventId === 'goldenButterflies') {
      coins = 10;
      bells = 0;
      this.coins += coins;
      for (const pet of this.pets) {
        if (
          pet.state === 'sleep' ||
          pet.state === 'carried' ||
          pet.state === 'stairs' ||
          pet.state === 'jump' ||
          pet.mind.isLethargic
        ) {
          continue;
        }
        pet.mind.happiness = clamp(pet.mind.happiness + 0.10, 0.16, 1.0);
        if (!this._isRainBlockingPet(pet)) {
          const petRadius = SPECIES[pet.species]?.size ?? 0.45;
          const spot = this._clampSafeFloor('garden', randRange(9.2, 13.4), randRange(-0.2, 2.2), petRadius);
          this._releaseFurniture(pet);
          pet.actionLabel = 'Jagt goldene Glücks-Schmetterlinge!';
          pet.reason = 'Flitzt begeistert zum goldenen Schmetterlings-Schwarm im Garten';
          this._setThought(pet, '🦋', 'Goldene Schmetterlinge!!', 4.6);
          this._sendPetTo(pet, 'garden', spot.x, spot.z, pet.species === 'bird' ? 'fly' : 'gallop', {
            type: 'exploreDone',
            room: 'garden'
          });
        }
      }
      message = `Der goldene Schmetterlings-Schwarm verzaubert den Garten! (+${coins} 🪙)`;
    }

    this.activeHouseEvent = null;
    this._nextEventAt = this.time + randRange(190, 260);

    this._addJournal(def?.icon || '✨', message);
    this.emit('coinGain', { amount: coins, reason: def?.title || 'Haus-Event', x: 0, y: 1.2, z: 0 });
    this.emit('houseEventClaimed', { eventId, coins, bells, message });
    this.emit('houseEventEnded', { eventId, claimed: true });
    this.emit('stateChanged', { reason: 'houseEventClaimed', eventId });
    this.save();

    return { ok: true, eventId, coins, bells, message };
  },

  // ---------------------------------------------------------------------------
  // Weltkarten-Ausflüge, Tier-Ausflugsvorlieben, Souvenirs & DIY-Basteln („Schnurr & Wusel 2.0“)
  // ---------------------------------------------------------------------------

  getPetFavoriteOuting(petOrId) {
    const pet = typeof petOrId === 'string' ? this.getPetById(petOrId) : petOrId;
    if (!pet) return null;

    const hasQ = (q) =>
      Boolean(
        pet.mind?.hasQuirk?.(q) ||
        (Array.isArray(pet.mind?.quirks) && pet.mind.quirks.includes(q)) ||
        (Array.isArray(pet.quirks) && pet.quirks.includes(q))
      );

    let locationId = 'bakery';
    if (hasQ('foodie') || hasQ('gourmet')) {
      locationId = 'bakery';
    } else if (hasQ('sunSeeker') || hasQ('earlyBird')) {
      locationId = 'beach';
    } else if (hasQ('treasureDigger') || hasQ('explorer') || hasQ('butterflyHunter') || hasQ('nightOwl')) {
      locationId = 'forest';
    } else if (hasQ('cuddleBug') || hasQ('peacekeeper')) {
      locationId = 'salon';
    } else if (pet.species === 'cat') {
      locationId = 'salon';
    } else if (pet.species === 'dog' || pet.species === 'bird') {
      locationId = 'forest';
    } else if (pet.species === 'hamster' || pet.species === 'rabbit') {
      locationId = 'bakery';
    }

    const loc = WORLD_LOCATION_MAP.get(locationId);
    const fallbackLabels = {
      bakery: 'Bäckerei Krümel',
      salon: 'Pfoten-Salon „Locke & Glanz“',
      forest: 'Flüsterwald & Bachlauf',
      beach: 'Sonnen-Strand & Eis-Steg'
    };
    const fallbackIcons = {
      bakery: '🥐',
      salon: '✂️',
      forest: '🌲',
      beach: '🏖️'
    };
    return {
      locationId,
      label: loc?.name || fallbackLabels[locationId] || 'Bäckerei Krümel',
      icon: loc?.icon || fallbackIcons[locationId] || '🥐'
    };
  },

  startOuting(locationId, petId = null) {
    const location = WORLD_LOCATION_MAP.get(locationId);
    if (!location) {
      return { ok: false, reason: 'unknown_location', message: 'Unbekannter Ausflugsort.' };
    }
    if (location.kind !== 'outing') {
      return {
        ok: false,
        reason: 'not_an_outing',
        location,
        message: `${location.name} ist kein Ausflugsziel.`
      };
    }
    if (!location.playable) {
      return {
        ok: false,
        reason: 'not_playable',
        location,
        comingPhase: location.comingPhase || null,
        message: `${location.name} öffnet bald!`
      };
    }

    const requiredHouseLevel = Number.isFinite(location.minHouseLevel) ? location.minHouseLevel : 1;
    const currentHouseLevel = this.getHouseProgress?.().level || 1;
    if (currentHouseLevel < requiredHouseLevel) {
      return {
        ok: false,
        reason: 'house_level_too_low',
        requiredHouseLevel,
        currentHouseLevel,
        location,
        message: `Erst ab Hausstufe ${requiredHouseLevel} erreichbar (aktuell Stufe ${currentHouseLevel})!`
      };
    }

    const pet = (petId ? this.getPetById(petId) : null) || this.pets[0] || null;
    if (!pet) {
      return { ok: false, reason: 'no_pet_available', message: 'Kein Haustier für den Ausflug verfügbar.' };
    }

    this.activeOuting = {
      locationId: location.id,
      petId: pet.id,
      petName: pet.name,
      startedAt: Date.now()
    };
    this.homeNeedsPaused = true;

    this.emit('outingStarted', {
      outing: { ...this.activeOuting },
      pet,
      location
    });
    this.emit('stateChanged', {
      reason: 'outingStarted',
      locationId: location.id,
      petId: pet.id
    });

    return {
      ok: true,
      outing: this.activeOuting,
      pet,
      location
    };
  },

  cancelOuting() {
    const prev = this.activeOuting ? { ...this.activeOuting } : null;
    this.activeOuting = null;
    this.homeNeedsPaused = false;

    this.emit('outingEnded', {
      cancelled: true,
      outing: prev,
      locationId: prev?.locationId || null,
      petId: prev?.petId || null
    });
    this.emit('stateChanged', {
      reason: 'outingEnded',
      cancelled: true,
      locationId: prev?.locationId || null
    });

    return { ok: true, cancelled: true, outing: prev };
  },

  completeOuting({ locationId, petId, stars = 3, mischiefCount = 0, bonusCoins = 0 } = {}) {
    const resolvedLocationId = locationId || this.activeOuting?.locationId || 'bakery';
    const loc = WORLD_LOCATION_MAP.get(resolvedLocationId);
    const resolvedPetId = petId || this.activeOuting?.petId || this.pets[0]?.id || null;

    this.activeOuting = null;
    this.homeNeedsPaused = false;

    if (!loc || loc.kind !== 'outing') {
      this.emit('outingEnded', { cancelled: true, locationId: resolvedLocationId, petId: resolvedPetId });
      this.emit('stateChanged', { reason: 'outingEnded', cancelled: true, locationId: resolvedLocationId });
      return { ok: false, reason: 'unknown_location', message: 'Unbekanntes Ausflugsziel.' };
    }

    const pet = (resolvedPetId ? this.getPetById(resolvedPetId) : null) || this.pets[0] || null;
    const safeStars = clamp(Math.round(Number.isFinite(stars) ? stars : 3), 1, 3);
    const safeMischief = Math.max(0, Math.floor(Number.isFinite(mischiefCount) ? mischiefCount : 0));
    const safeBonus = clamp(Math.floor(Number.isFinite(bonusCoins) ? bonusCoins : 0), 0, 12);

    const baseCoins = loc.id === 'beach' ? 30 : loc.id === 'forest' ? 28 : loc.id === 'salon' ? 26 : 22;
    const coins = baseCoins + safeStars * 4 + safeBonus;

    const favoriteOuting = pet ? this.getPetFavoriteOuting(pet) : null;
    const favoriteBonus = Boolean(favoriteOuting && favoriteOuting.locationId === loc.id);
    const bondGain = 5 + (favoriteBonus ? 2 : 0);

    if (!this.outingStats || typeof this.outingStats !== 'object') {
      this.outingStats = { totalOutings: 0, byLocation: {}, lastOutingAt: 0 };
    }
    if (!this.outingStats.byLocation || typeof this.outingStats.byLocation !== 'object') {
      this.outingStats.byLocation = {};
    }
    this.outingStats.totalOutings = Math.max(0, Math.floor(this.outingStats.totalOutings || 0)) + 1;
    this.outingStats.byLocation[loc.id] = Math.max(0, Math.floor(this.outingStats.byLocation[loc.id] || 0)) + 1;
    this.outingStats.lastOutingAt = Date.now();
    const totalOutings = this.outingStats.totalOutings;

    const bells = totalOutings % 3 === 0 ? 1 : 0;
    this.coins += coins;
    if (bells > 0) this.bells += bells;

    const souvenirId = loc.souvenirId && SOUVENIR_MAP.has(loc.souvenirId) ? loc.souvenirId : null;
    const souvenir = souvenirId ? SOUVENIR_MAP.get(souvenirId) : null;
    if (souvenirId) {
      if (!this.souvenirs || typeof this.souvenirs !== 'object') {
        this.souvenirs = {};
      }
      this.souvenirs[souvenirId] = Math.max(0, Math.floor(this.souvenirs[souvenirId] || 0)) + 1;
    }

    // Heimkehr-Wusel-Moment: Begleit-Tier strahlt vor Stolz!
    if (pet) {
      const bondRes = pet.mind.addBond(bondGain);
      if (bondRes?.leveledUp) this._onBondLevelUp(pet, bondRes.level);
      pet.squash = 1.18;

      if (loc.id === 'salon') {
        pet.mind.hygiene = 1.0;
        pet.mind.happiness = clamp(pet.mind.happiness + 0.24, 0.16, 1.0);
        pet.mind.play = clamp(pet.mind.play + 0.12, 0.08, 1.0);
        pet.actionLabel = 'Kommt frisch gestylt & flauschig aus dem Salon zurück!';
        pet.reason = 'Hat im Pfoten-Salon „Locke & Glanz“ ein Wellness-Schaumbad genossen!';
        this._setThought(
          pet,
          '🫧',
          '🫧 „Schau mal, wie flauschig mein Fell glänzt!!“',
          6.4
        );
        this._addPetLog(
          pet,
          '✂️',
          `Genoss ein Wohlfühl-Styling im ${loc.name} (${'★'.repeat(safeStars)})${favoriteBonus ? ' – absoluter Lieblingsort! (+2 💕)' : '!'}`
        );
      } else if (loc.id === 'forest') {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.22, 0.16, 1.0);
        pet.mind.play = clamp(pet.mind.play + 0.18, 0.08, 1.0);
        pet.actionLabel = 'Kommt voller Abenteuerlust aus dem Flüsterwald zurück!';
        pet.reason = 'Hat im Flüsterwald Spuren geschnüffelt, Igel & Frosch getroffen!';
        this._setThought(
          pet,
          '🌲',
          '🌲 „Ich hab im Flüsterwald einen Igel & Frosch getroffen!!“',
          6.4
        );
        this._addPetLog(
          pet,
          '🌲',
          `Erkundete den ${loc.name} (${'★'.repeat(safeStars)})${favoriteBonus ? ' – absoluter Lieblingsort! (+2 💕)' : '!'}`
        );
      } else if (loc.id === 'beach') {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.24, 0.16, 1.0);
        pet.mind.play = clamp(pet.mind.play + 0.20, 0.08, 1.0);
        pet.actionLabel = 'Kommt sonnengeküsst vom Sonnen-Strand zurück!';
        pet.reason = 'Hat Sandburgen gebaut, Muscheln gesammelt & Eis bei Bella genascht!';
        this._setThought(
          pet,
          '🏖️',
          '🏖️ „Ich hab Muscheln gesammelt & Eis bei Bella genascht!!“',
          6.4
        );
        this._addPetLog(
          pet,
          '🏖️',
          `Erlebte einen sonnigen Tag am ${loc.name} (${'★'.repeat(safeStars)})${favoriteBonus ? ' – absoluter Lieblingsort! (+2 💕)' : '!'}`
        );
      } else {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.20, 0.16, 1.0);
        pet.mind.play = clamp(pet.mind.play + 0.12, 0.08, 1.0);
        pet.actionLabel = loc.id === 'bakery'
          ? 'Kommt stolz aus der Bäckerei zurück!'
          : `Kommt fröhlich von ${loc.name} zurück!`;
        pet.reason = loc.id === 'bakery'
          ? 'Hat bei Bäcker Bruno duftende Tier-Kekse gebacken!'
          : `Hat ein tolles Abenteuer in ${loc.name} erlebt!`;
        this._setThought(
          pet,
          loc.icon || '🥐',
          loc.id === 'bakery'
            ? '🥐 „Mmmh, ich hab bei Bruno Kekse gebacken!!“'
            : `${loc.icon || '✨'} „Was für ein toller Ausflug!!“`,
          6.2
        );
        this._addPetLog(
          pet,
          loc.icon || '🥐',
          `War auf Ausflug in ${loc.name} (${'★'.repeat(safeStars)})${safeMischief > 0 ? ` – und machte ${safeMischief}× süßen Mehl-Unfug!` : '!'}${favoriteBonus ? ' (Lieblingsort +2 💕)' : ''}`
        );
      }

      this._syncPetExpression(pet);
      this.emit('particles', { kind: 'confetti', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 14 });
      if (favoriteBonus) {
        this.emit('particles', { kind: 'heart', x: pet.x, y: pet.y + 0.72, z: pet.z, count: 8 });
      }
    }

    // Alle anderen wachen Tiere im Haus reagieren neugierig & begrüßen den Heimkehrer!
    for (const other of this.pets) {
      if (!other || other.id === pet?.id) continue;
      if (
        other.state === 'sleep' ||
        other.state === 'carried' ||
        other.state === 'stairs' ||
        other.state === 'jump'
      ) {
        continue;
      }
      other.mind.happiness = clamp(other.mind.happiness + 0.08, 0.16, 1.0);
      other.squash = 1.12;
      other.actionLabel = `Begrüßt ${pet ? pet.name : 'den Heimkehrer'} neugierig!`;
      if (loc.id === 'salon') {
        other.reason = 'Schnuppert begeistert den frischen Schaumbad-Duft';
        this._setThought(other, '✨', '✨ „Ooh, du duftest herrlich nach Schaumbad!!“', 5.6);
      } else if (loc.id === 'forest') {
        other.reason = 'Schnuppert neugierig den geheimnisvollen Wald- & Moosduft';
        this._setThought(other, '🌿', '🌿 „Du riechst nach Abenteuer & Moos!!“', 5.6);
      } else if (loc.id === 'beach') {
        other.reason = 'Schnuppert begeistert nach Meeresbrise & Vanille-Eis';
        this._setThought(other, '🐚', '🐚 „Du riechst nach Strand, Meer & Eis!!“', 5.6);
      } else {
        other.reason = loc.id === 'bakery'
          ? 'Schnuppert begeistert den Duft ofenfrischer Kekse'
          : 'Freut sich über die fröhliche Heimkehr';
        this._setThought(
          other,
          '✨',
          loc.id === 'bakery'
            ? '✨ „Ooh, du riechst nach frischen Ofen-Keksen!!“'
            : `✨ „Ooh, erzähl von ${loc.shortName || loc.name}!!“`,
          5.4
        );
      }

      if (pet && other.room === pet.room && !other.elevatedSpot && !this._isRoboVacRider?.(other)) {
        const d = distXZ(other.x, other.z, pet.x, pet.z);
        if (d > 1.15 && d < 8.5) {
          const ang = Math.atan2(other.z - pet.z, other.x - pet.x);
          const petRadius = SPECIES[other.species]?.size ?? 0.45;
          const greetSpot = this._clampSafeFloorWithFurniture(
            pet.room,
            pet.x + Math.cos(ang) * 0.95,
            pet.z + Math.sin(ang) * 0.95,
            petRadius
          );
          this._releaseFurniture(other);
          this._sendPetTo(
            other,
            pet.room,
            greetSpot.x,
            greetSpot.z,
            other.species === 'bird' ? 'fly' : 'walk',
            { type: 'exploreDone', room: pet.room }
          );
        }
      }

      if (pet && typeof this.addRelationship === 'function') {
        this.addRelationship(pet.id, other.id, 2.5, 'Heimkehr vom Ausflug');
      }
      this._syncPetExpression(other);
      this.emit('particles', { kind: 'heart', x: other.x, y: other.y + 0.6, z: other.z, count: 4 });
    }

    // Ausflugs-Erinnerung & Haus-Journal speichern
    if (!Array.isArray(this.outingMemories)) {
      this.outingMemories = [];
    }
    const memory = {
      id: uid('outing'),
      locationId: loc.id,
      petId: pet?.id || null,
      petName: pet?.name || 'Dein Tier',
      icon: loc.icon || '🥐',
      title: `${pet ? pet.name : 'Dein Tier'} in ${loc.name} (${'★'.repeat(safeStars)})`,
      timestamp: Date.now()
    };
    this.outingMemories.unshift(memory);
    if (this.outingMemories.length > 30) {
      this.outingMemories.length = 30;
    }

    const bellTxt = bells > 0 ? ` +${bells} 🔔` : '';
    const souvTxt = souvenir ? ` · ${souvenir.icon} ${souvenir.name}` : '';
    const favTxt = favoriteBonus ? ' · 💕 Lieblingsort (+2 Bindung!)' : '';
    this._addJournal(
      loc.icon || '🥐',
      `Ausflug in ${loc.name} mit ${pet ? pet.name : 'deinem Tier'} (${'★'.repeat(safeStars)}): +${coins} 🪙${bellTxt}${souvTxt}${favTxt}!`
    );

    if (loc.id === 'bakery') {
      this.unlockSticker('bakery_buddy');
    } else if (loc.id === 'salon') {
      this.unlockSticker('salon_star');
    } else if (loc.id === 'forest') {
      this.unlockSticker('forest_explorer');
    } else if (loc.id === 'beach') {
      this.unlockSticker('beach_buddy');
    }

    this.emit('coinGain', {
      amount: coins,
      bells,
      reason: `Ausflug: ${loc.name}`,
      x: pet ? pet.x : 0,
      y: pet ? pet.y + 0.65 : 1.0,
      z: pet ? pet.z : 0
    });

    const payload = {
      ok: true,
      locationId: loc.id,
      locationName: loc.name,
      petId: pet?.id || null,
      petName: pet?.name || null,
      stars: safeStars,
      coins,
      bells,
      souvenirId,
      souvenir,
      mischiefCount: safeMischief,
      favoriteBonus,
      bondGain,
      totalOutings,
      memory
    };

    this.emit('outingCompleted', payload);
    this.emit('outingEnded', { cancelled: false, locationId: loc.id, petId: pet?.id || null });
    this.checkHouseLevelUp();
    this.emit('stateChanged', {
      reason: 'outingCompleted',
      locationId: loc.id,
      petId: pet?.id || null,
      favoriteBonus,
      totalOutings
    });
    this.save();

    return payload;
  },

  getSouvenirCount(souvenirId) {
    if (!souvenirId || !this.souvenirs || typeof this.souvenirs !== 'object') return 0;
    const cnt = Math.floor(Number(this.souvenirs[souvenirId] || 0));
    return Number.isFinite(cnt) && cnt > 0 ? cnt : 0;
  },

  getOwnedSouvenirs() {
    const owned = [];
    for (const [souvenirId, rawCount] of Object.entries(this.souvenirs || {})) {
      const count = Math.floor(Number(rawCount || 0));
      if (!Number.isFinite(count) || count <= 0) continue;
      const def = SOUVENIR_MAP.get(souvenirId);
      if (!def) continue;
      owned.push({ ...def, count });
    }
    return owned;
  },

  useSouvenir(souvenirId) {
    const souvenir = SOUVENIR_MAP.get(souvenirId);
    if (!souvenir) {
      return { ok: false, reason: 'unknown_souvenir', message: 'Unbekanntes Souvenir.' };
    }
    const currentCount = this.getSouvenirCount(souvenirId);
    if (currentCount <= 0) {
      return {
        ok: false,
        reason: 'none_owned',
        souvenir,
        remaining: 0,
        message: `Du hast gerade keinen ${souvenir.name} im Inventar.`
      };
    }

    const remaining = currentCount - 1;
    if (remaining > 0) {
      this.souvenirs[souvenirId] = remaining;
    } else {
      delete this.souvenirs[souvenirId];
    }

    const happinessBoost = Number.isFinite(souvenir.happinessBoost) ? souvenir.happinessBoost : 0.22;
    const hungerReduce = Number.isFinite(souvenir.hungerReduce) ? souvenir.hungerReduce : 0;
    const hygieneBoost = Number.isFinite(souvenir.hygieneBoost) ? souvenir.hygieneBoost : 0;
    const playBoost = Number.isFinite(souvenir.playBoost) ? souvenir.playBoost : 0;
    const bondBoost = Number.isFinite(souvenir.bondBoost) ? souvenir.bondBoost : 3.5;

    let petCount = 0;
    for (const pet of this.pets) {
      if (!pet || pet.state === 'sleep' || pet.state === 'carried') continue;
      pet.mind.happiness = clamp(pet.mind.happiness + happinessBoost, 0.16, 1.0);
      if (hungerReduce > 0) {
        pet.mind.hunger = clamp(pet.mind.hunger - hungerReduce, 0.0, 1.0);
      }
      if (hygieneBoost > 0) {
        pet.mind.hygiene = clamp(pet.mind.hygiene + hygieneBoost, 0.0, 1.0);
      }
      if (playBoost > 0) {
        pet.mind.play = clamp(pet.mind.play + playBoost, 0.08, 1.0);
      }
      const bondRes = pet.mind.addBond(bondBoost);
      if (bondRes?.leveledUp) this._onBondLevelUp(pet, bondRes.level);
      pet.squash = 1.2;

      if (souvenir.id === 'salonBubbleSet') {
        pet.actionLabel = 'Tanzt fröhlich in schillernden Seifenblasen!';
        pet.reason = `Genießt die frische Seifenblasen-Party (${souvenir.name})!`;
        this._setThought(pet, '🫧', '🫧 „Schillernde Seifenblasen überall!!“', 5.8);
        this._addPetLog(pet, '🫧', `Feierte eine glitzernde Seifenblasen-Party mit dem ${souvenir.name}!`);
      } else if (souvenir.id === 'forestTreasurePouch') {
        pet.actionLabel = 'Schnüffelt begeistert am duftenden Wald-Schatz!';
        pet.reason = `Entdeckt Moos, Eicheln & Waldblumen (${souvenir.name})!`;
        this._setThought(pet, '🌲', '🌲 „Mmmh, das riecht nach Flüsterwald!!“', 5.8);
        this._addPetLog(pet, '🌲', `Schnüffelte voller Spiellust im ${souvenir.name}!`);
      } else if (souvenir.id === 'beachShellBox') {
        pet.actionLabel = 'Lauscht begeistert dem Meeresrauschen der Muscheln!';
        pet.reason = `Entdeckt glitzernde Strand-Muscheln (${souvenir.name})!`;
        this._setThought(pet, '🐚', '🐚 „Hör mal, die Muscheln rauschen wie das Meer!!“', 5.8);
        this._addPetLog(pet, '🐚', `Lauschte voller Freude den glitzernden Muscheln aus der ${souvenir.name}!`);
      } else {
        pet.actionLabel = `Nascht begeistert ${souvenir.name}!`;
        pet.reason = `Liebt das frische Mitbringsel (${souvenir.name})!`;
        this._setThought(
          pet,
          souvenir.icon || '🥐',
          souvenir.id === 'bakeryCookieBasket'
            ? '🥐 „Leckerste Bäckerei-Kekse ever!!“'
            : `${souvenir.icon || '✨'} „Mmmh, bestes Mitbringsel ever!!“`,
          5.8
        );
        this._addPetLog(pet, souvenir.icon || '🥐', `Genoss ${souvenir.name} voller Wonne!`);
      }

      this._syncPetExpression(pet);
      this.emit('particles', {
        kind: souvenir.id === 'salonBubbleSet' ? 'sparkles' : 'confetti',
        x: pet.x,
        y: pet.y + 0.55,
        z: pet.z,
        count: 10
      });
      this.emit('particles', { kind: 'heart', x: pet.x, y: pet.y + 0.65, z: pet.z, count: 6 });
      petCount++;
    }

    const journalText = souvenir.id === 'salonBubbleSet'
      ? `${souvenir.name} gestartet! ${petCount > 0 ? `${petCount} ${petCount === 1 ? 'Tier tanzt' : 'Tiere tanzen'} fröhlich in duftenden Seifenblasen!` : 'Schillernde Seifenblasen schweben durch das ganze Haus!'}`
      : souvenir.id === 'forestTreasurePouch'
        ? `${souvenir.name} ausgepackt! ${petCount > 0 ? `${petCount} ${petCount === 1 ? 'Tier schnüffelt' : 'Tiere schnüffeln'} begeistert nach Wald-Schätzen!` : 'Der frische Duft des Flüsterwalds erfüllt das Haus!'}`
        : souvenir.id === 'beachShellBox'
          ? `${souvenir.name} geöffnet! ${petCount > 0 ? `${petCount} ${petCount === 1 ? 'Tier lauscht' : 'Tiere lauschen'} verzaubert der Meeresbrise!` : 'Frische Meeresbrise & Muschel-Glanz erfüllen das Haus!'}`
          : `${souvenir.name} aufgetischt! ${petCount > 0 ? `${petCount} ${petCount === 1 ? 'Tier schwebt' : 'Tiere schweben'} im Knusper-Himmel!` : 'Der leckere Duft zieht durch das ganze Haus!'}`;

    this._addJournal(souvenir.icon || '🥐', journalText);

    this.emit('souvenirUsed', {
      souvenirId,
      souvenir,
      remaining,
      petCount
    });
    this.emit('stateChanged', {
      reason: 'souvenirUsed',
      souvenirId,
      remaining,
      petCount
    });
    this.save();

    return {
      ok: true,
      souvenir,
      remaining,
      petCount
    };
  },

  craftDiyRecipe(recipeId) {
    const recipe = DIY_RECIPE_MAP.get(recipeId);
    if (!recipe) {
      return { ok: false, reason: 'unknown_recipe', message: 'Unbekanntes Bastelrezept.' };
    }

    const needSouvenirCount = Math.max(1, Math.floor(Number.isFinite(recipe.souvenirCount) ? recipe.souvenirCount : 1));
    const ownedSouvenirCount = this.getSouvenirCount(recipe.souvenirId);
    if (ownedSouvenirCount < needSouvenirCount) {
      const souv = SOUVENIR_MAP.get(recipe.souvenirId);
      return {
        ok: false,
        reason: 'insufficient_souvenir',
        recipe,
        souvenirId: recipe.souvenirId,
        needed: needSouvenirCount,
        owned: ownedSouvenirCount,
        message: `Du brauchst ${needSouvenirCount}× ${souv ? `${souv.icon} ${souv.name}` : recipe.souvenirId} zum Basteln!`
      };
    }

    const coinCost = Math.max(0, Math.floor(Number.isFinite(recipe.coins) ? recipe.coins : 0));
    if (this.coins < coinCost) {
      return {
        ok: false,
        reason: 'insufficient_coins',
        recipe,
        needed: coinCost,
        owned: this.coins,
        message: `Du brauchst ${coinCost} 🪙 zum Basteln (aktuell ${this.coins} 🪙).`
      };
    }

    // Souvenir & Münzen abziehen
    const nextSouvenirCount = ownedSouvenirCount - needSouvenirCount;
    if (nextSouvenirCount > 0) {
      this.souvenirs[recipe.souvenirId] = nextSouvenirCount;
    } else {
      delete this.souvenirs[recipe.souvenirId];
    }
    this.coins -= coinCost;

    // Gebasteltes Möbelstück kostenlos ins Möbel-Lager legen (+1)
    if (!this.furnitureStorage || typeof this.furnitureStorage !== 'object') {
      this.furnitureStorage = {};
    }
    const storedCount = this.getStoredFurnitureCount(recipe.itemId) + 1;
    this.furnitureStorage[recipe.itemId] = storedCount;

    const itemDef = SHOP_ITEM_MAP.get(recipe.itemId);
    const itemName = itemDef?.name || recipe.name;
    const icon = recipe.icon || itemDef?.icon || '🎨';

    this._addJournal(
      '🎨',
      `Selbst gebastelt: ${icon} ${itemName} (für ${coinCost} 🪙 & Souvenir – liegt kostenlos im Möbel-Lager bereit!)`
    );

    const payload = {
      recipe,
      itemId: recipe.itemId,
      itemName,
      icon,
      storedCount
    };

    this.save();
    this.emit('diyCrafted', payload);
    this.emit('stateChanged', {
      reason: 'diyCrafted',
      recipeId: recipe.id,
      itemId: recipe.itemId,
      storedCount
    });

    return {
      ok: true,
      recipe,
      itemId: recipe.itemId,
      itemName,
      icon,
      storedCount
    };
  },

  // ---------------------------------------------------------------------------
  // Mehr-Häuser-System (Stadthaus & Wald-Blockhaus „Moosbach“)
  // ---------------------------------------------------------------------------

  getHouseList() {
    const level = this.getHouseProgress?.().level || 1;
    const unlockedSet = this.unlockedHouses instanceof Set ? this.unlockedHouses : new Set(['home']);
    const currentId = this.currentHouseId || 'home';
    return HOUSES.map((house) => {
      const unlocked = house.id === 'home' || unlockedSet.has(house.id);
      const isCurrent = currentId === house.id;
      const minLevel = Number.isFinite(house.minHouseLevel) ? house.minHouseLevel : 1;
      const cost = Number.isFinite(house.unlockCost) ? house.unlockCost : 0;
      const levelMet = level >= minLevel;
      const canAfford = this.coins >= cost;
      return {
        ...house,
        unlocked,
        isCurrent,
        canAfford,
        levelMet
      };
    });
  },

  unlockHouse(houseId) {
    const house = HOUSE_MAP.get(houseId);
    if (!house) {
      return { ok: false, reason: 'unknown_house', message: 'Unbekanntes Haus.' };
    }
    if (!(this.unlockedHouses instanceof Set)) {
      this.unlockedHouses = new Set(['home']);
    }
    if (this.unlockedHouses.has(houseId)) {
      return {
        ok: false,
        reason: 'already_unlocked',
        houseId,
        house,
        message: `${house.name} ist bereits freigeschaltet!`
      };
    }

    const requiredLevel = Number.isFinite(house.minHouseLevel) ? house.minHouseLevel : 1;
    const currentLevel = this.getHouseProgress?.().level || 1;
    if (currentLevel < requiredLevel) {
      return {
        ok: false,
        reason: 'house_level_too_low',
        requiredHouseLevel: requiredLevel,
        currentHouseLevel: currentLevel,
        houseId,
        house,
        message: `Erst ab Hausstufe ${requiredLevel} freischaltbar (aktuell Stufe ${currentLevel})!`
      };
    }

    const cost = Math.max(0, Math.floor(Number.isFinite(house.unlockCost) ? house.unlockCost : 0));
    if (this.coins < cost) {
      return {
        ok: false,
        reason: 'insufficient_coins',
        needed: cost,
        owned: this.coins,
        houseId,
        house,
        message: `Du brauchst ${cost} 🪙 für ${house.name} (aktuell ${this.coins} 🪙).`
      };
    }

    this.coins -= cost;
    this.unlockedHouses.add(houseId);

    if (houseId === 'forestCabin') {
      this.unlockSticker('cabin_mover');
    } else if (houseId === 'coastalVilla') {
      this.unlockSticker('coastal_dreamer');
    }

    this.switchHouse(houseId, { isFirstMoveIn: true });

    this.emit('houseUnlocked', { houseId, house, cost });
    this.save();
    return { ok: true, houseId, house };
  },

  switchHouse(houseId, { isFirstMoveIn = false } = {}) {
    const house = HOUSE_MAP.get(houseId);
    if (!house) {
      return { ok: false, reason: 'unknown_house', message: 'Unbekanntes Haus.' };
    }
    if (!(this.unlockedHouses instanceof Set)) {
      this.unlockedHouses = new Set(['home']);
    }
    if (houseId !== 'home' && !this.unlockedHouses.has(houseId)) {
      return {
        ok: false,
        reason: 'house_locked',
        houseId,
        house,
        message: `${house.name} ist noch nicht freigeschaltet!`
      };
    }

    const prevHouseId = this.currentHouseId || 'home';
    if (houseId === prevHouseId) {
      return { ok: true, alreadyHere: true, houseId };
    }

    // 1. Alle Tiere sauber von alten Möbeln, elevatedSpots & Saugroboter lösen
    this.carriedPetId = null;
    if (this.activeHideAndSeek) {
      this.activeHideAndSeek = null;
    }
    for (const pet of this.pets) {
      if (!pet) continue;
      this._clearElevationRef(pet);
      this._releaseFurniture(pet);
      if (this.roboVacState?.riderPetId === pet.id) {
        this._dismountRoboVacRider(pet, false);
      }
      pet.onFurnitureUid = null;
      pet.elevatedSpot = null;
      pet._loftAttractionId = null;
      pet.waypoints = [];
      pet._climbPlan = null;
      pet._poseGlide = null;
      pet._jumpData = null;
      pet._activeAction = null;
      pet.vx = 0;
      pet.vy = 0;
      pet.vz = 0;
      pet.speed = 0;
    }
    this._elevatedOccupants?.clear();
    this._loftAttractionOccupants?.clear();
    this._secondFloorAttractionOccupants?.clear();

    // 2. Aktuelles Haus-Layout verlustfrei sichern (deep-clone ohne occupant + roomStyles-Kopie)
    if (!this.houseLayouts || typeof this.houseLayouts !== 'object') {
      this.houseLayouts = {};
    }
    this.houseLayouts[prevHouseId] = {
      furniture: (this.furniture || []).map((f) => ({
        uid: f.uid,
        itemId: f.itemId,
        room: f.room,
        x: f.x,
        z: f.z,
        rot: Number.isFinite(f.rot) ? f.rot : 0
      })),
      roomStyles: { ...(this.roomStyles || {}) }
    };

    // 3. Ziel-Layout laden (oder beim ersten Einzug ins Wald-Blockhaus Starter-Möbel + Stile aufbauen)
    const savedTargetLayout = this.houseLayouts[houseId];
    if (savedTargetLayout && Array.isArray(savedTargetLayout.furniture)) {
      this.furniture = savedTargetLayout.furniture
        .filter((f) => f && SHOP_ITEM_MAP.has(f.itemId) && this.unlockedRooms.has(f.room))
        .map((f) => ({
          uid: f.uid || uid('furn'),
          itemId: f.itemId,
          room: f.room,
          x: f.x,
          z: f.z,
          rot: Number.isFinite(f.rot) ? f.rot : 0,
          occupant: null
        }));
      this.roomStyles = { ...(savedTargetLayout.roomStyles || {}) };
    } else if (houseId === 'forestCabin') {
      this.furniture = (FOREST_CABIN_STARTER_FURNITURE || [])
        .filter((f) => f && SHOP_ITEM_MAP.has(f.itemId) && this.unlockedRooms.has(f.room))
        .map((f) => ({
          uid: f.uid,
          itemId: f.itemId,
          room: f.room,
          x: f.x,
          z: f.z,
          rot: Number.isFinite(f.rot) ? f.rot : 0,
          occupant: null
        }));
      this.roomStyles = { ...(house.defaultRoomStyles || {}) };
    } else if (houseId === 'coastalVilla') {
      this.furniture = (COASTAL_VILLA_STARTER_FURNITURE || [])
        .filter((f) => f && SHOP_ITEM_MAP.has(f.itemId) && this.unlockedRooms.has(f.room))
        .map((f) => ({
          uid: f.uid,
          itemId: f.itemId,
          room: f.room,
          x: f.x,
          z: f.z,
          rot: Number.isFinite(f.rot) ? f.rot : 0,
          occupant: null
        }));
      this.roomStyles = { ...(house.defaultRoomStyles || {}) };
    } else {
      this.furniture = [];
      this.roomStyles = { ...(house.defaultRoomStyles || {}) };
    }

    // 4. Aktives Haus umschalten
    this.currentHouseId = houseId;

    // 5. Alle Tiere sicher auf freien Boden im Zielhaus setzen + fröhliche Reaktion & Hüpf-Animation!
    const thoughtIcon = isFirstMoveIn ? (house.icon || '🪵') : (house.icon || '🏡');
    const thoughtText = isFirstMoveIn
      ? houseId === 'coastalVilla'
        ? '🌊 Ooh! Unsere neue Küsten-Villa duftet nach Meeresbrise!!'
        : houseId === 'forestCabin'
          ? '🪵 Ooh! Unser neues Wald-Blockhaus duftet nach Tannen!!'
          : `${house.icon || '🏡'} Ooh! Unser neues Zuhause ist wunderschön!!`
      : `${house.icon || '🏡'} Schön, wieder hier zu sein!`;

    for (let i = 0; i < this.pets.length; i++) {
      const pet = this.pets[i];
      if (!pet) continue;
      const targetRoom = this.unlockedRooms.has(pet.room) ? pet.room : 'living';
      pet.room = targetRoom;
      const petRadius = SPECIES[pet.species]?.size ?? 0.45;
      const safePos = this._clampSafeFloorWithFurniture(
        targetRoom,
        pet.x,
        pet.z,
        petRadius
      );
      pet.x = safePos.x;
      pet.z = safePos.z;
      pet.y = getFloorHeightAt(targetRoom, safePos.x, safePos.z, null);
      pet._baseY = ROOMS[targetRoom]?.floorY ?? 0;

      pet.mind.happiness = clamp(pet.mind.happiness + 0.14, 0.16, 1.0);
      pet.state = 'binky';
      pet.stateTimer = 2.4 + (i % 3) * 0.2;
      pet._decideCooldown = pet.stateTimer;
      pet.jumpY = 0.36;
      pet.squash = 1.2;
      pet.actionLabel = isFirstMoveIn
        ? `Erkundet begeistert ${house.name}!`
        : `Freut sich, wieder in ${house.shortName || house.name} zu sein!`;
      pet.reason = isFirstMoveIn
        ? `Ist gerade ins neue ${house.name} eingezogen`
        : `Ist zurück in ${house.name}`;
      this._setThought(pet, thoughtIcon, thoughtText, 6.2);
      this._addPetLog(
        pet,
        house.icon || '🏡',
        isFirstMoveIn
          ? `Zog voller Vorfreude ins ${house.name} ein!`
          : `Wechselte fröhlich ins ${house.name}.`
      );
      this._syncPetExpression(pet);
      this.emit('particles', {
        kind: isFirstMoveIn ? 'confetti' : 'sparkles',
        x: pet.x,
        y: pet.y + 0.55,
        z: pet.z,
        count: isFirstMoveIn ? 12 : 7
      });
    }

    // 6. Journal, Save & Events
    this._addJournal(
      house.icon || '🏡',
      isFirstMoveIn
        ? `Umzug geschafft! Willkommen in deinem neuen ${house.name}${house.extraFurnitureSlots > 0 ? ` (+${house.extraFurnitureSlots} Möbelplätze je Raum!)` : '!'}`
        : `Du bist mit deinen Tieren ins ${house.name} gewechselt.`
    );

    this.save();
    this.emit('houseSwitched', { houseId, prevHouseId, house, isFirstMoveIn });
    this.emit('furnitureChanged', { action: 'houseSwitched', houseId, prevHouseId });
    this.emit('stateChanged', { reason: 'houseSwitched', houseId, prevHouseId, isFirstMoveIn });

    return { ok: true, houseId, prevHouseId, house, isFirstMoveIn };
  },

  // ---------------------------------------------------------------------------
  // Freunde-Besuche, Tier-Freundschaften, Gästebuch & Teilbarer Haus-Code
  // ---------------------------------------------------------------------------

  _getFriendshipTier(visits = 0) {
    const v = Math.max(0, Math.floor(Number(visits) || 0));
    if (v <= 0) return { level: 1, tierLabel: 'Neu' };
    if (v === 1) return { level: 1, tierLabel: 'Bekannt' };
    if (v <= 3) return { level: 2, tierLabel: 'Spiel-Freunde' };
    return { level: 3, tierLabel: 'Beste Freunde 💕' };
  },

  _findFriendHouseById(friendId) {
    if (!friendId || typeof friendId !== 'string') return null;
    if (FRIEND_HOUSE_MAP.has(friendId)) {
      return FRIEND_HOUSE_MAP.get(friendId);
    }
    const customList = Array.isArray(this.customFriendHouses) ? this.customFriendHouses : [];
    return customList.find((h) => h && h.id === friendId) || null;
  },

  getAllFriendHouses() {
    const baseList = [
      ...(FRIEND_HOUSES || []),
      ...(Array.isArray(this.customFriendHouses) ? this.customFriendHouses : [])
    ];
    const fsMap = this.petFriendships && typeof this.petFriendships === 'object' ? this.petFriendships : {};
    return baseList.map((house) => {
      const saved = fsMap[house.id] || null;
      const visits = Math.max(0, Math.floor(Number(saved?.visits) || 0));
      const tier = this._getFriendshipTier(visits);
      return {
        ...house,
        hostPets: Array.isArray(house.hostPets) ? house.hostPets.map((hp) => ({ ...hp })) : [],
        friendship: {
          level: tier.level,
          visits,
          tierLabel: tier.tierLabel,
          lastVisitedAt: typeof saved?.lastVisitedAt === 'number' && Number.isFinite(saved.lastVisitedAt) ? saved.lastVisitedAt : 0,
          hostPetName: saved?.hostPetName || house.hostPets?.[0]?.name || null,
          guestPetName: saved?.guestPetName || null
        }
      };
    });
  },

  exportHouseShareCode() {
    if (!this.houseProfile || typeof this.houseProfile !== 'object') {
      this.houseProfile = {
        houseCode: this._generateHouseCode(),
        houseName: 'Mein Pfoten-Haus'
      };
    }
    if (!this.houseProfile.houseCode || !/^PFOTE-[A-Z0-9]{4,6}$/i.test(this.houseProfile.houseCode)) {
      this.houseProfile.houseCode = this._generateHouseCode();
    }
    const cleanPipe = (val, fallback, maxLen = 28) => {
      const s = typeof val === 'string' ? val.replace(/[|:\r\n<>]/g, '').trim() : '';
      return (s || fallback).slice(0, maxLen);
    };

    const code = this.houseProfile.houseCode.trim().toUpperCase();
    const houseName = cleanPipe(this.houseProfile.houseName, 'Mein Pfoten-Haus', 32);
    const theme = typeof this.currentHouseId === 'string' && HOUSE_MAP.has(this.currentHouseId) ? this.currentHouseId : 'home';

    const serializePet = (p, fallbackName = 'Momo') => {
      const pName = cleanPipe(p?.name, fallbackName, 18);
      const pSpecies = typeof p?.species === 'string' && SPECIES[p.species] ? p.species : 'cat';
      const pCoat = typeof p?.coat === 'string' && /^#[0-9a-f]{3,8}$/i.test(p.coat) ? p.coat : '#f3a148';
      const pAcc =
        typeof p?.accessory === 'string' && (PET_ACCESSORY_MAP.has(p.accessory) || SHOP_ITEM_MAP.has(p.accessory))
          ? p.accessory
          : 'none';
      return `${pName}:${pSpecies}:${pCoat}:${pAcc}`;
    };

    const primaryPet = this.pets?.[0] || null;
    const secondaryPet = this.pets?.[1] || null;
    const parts = [code, houseName, theme, serializePet(primaryPet, 'Momo')];
    if (secondaryPet) {
      parts.push(serializePet(secondaryPet, 'Fiete'));
    }
    return parts.join('|');
  },

  importFriendShareCode(rawCode) {
    if (typeof rawCode !== 'string' || !rawCode.trim()) {
      return {
        ok: false,
        reason: 'empty_code',
        message: 'Bitte gib einen Haus-Code (z. B. PFOTE-1024 oder einen geteilten Code) ein!'
      };
    }

    const trimmed = rawCode.trim();
    const parts = trimmed.split('|').map((s) => s.trim());
    const rawPrefix = (parts[0] || '').toUpperCase();

    if (!/^PFOTE-[A-Z0-9]{4,6}$/.test(rawPrefix)) {
      return {
        ok: false,
        reason: 'invalid_format',
        message: 'Ungültiger Haus-Code – ein Pfoten-Code startet immer mit „PFOTE-“ (z. B. PFOTE-1024)!'
      };
    }

    // Eingebaute Nachbar-Codes (PFOTE-1024, PFOTE-2048, PFOTE-3072) direkt erkennen!
    const builtin = (FRIEND_HOUSES || []).find((fh) => fh.code.toUpperCase() === rawPrefix);
    if (builtin) {
      return {
        ok: true,
        alreadyBuiltin: true,
        friend: builtin,
        message: `✨ ${builtin.houseName} (${builtin.code}) ist bereits in deiner Freundesliste – tippe gleich auf Besuchen!`
      };
    }

    // Echter Export-Code: PFOTE-XXXX|houseName|theme|pet1Name:species:coat:acc[|pet2...]
    if (parts.length < 4) {
      return {
        ok: false,
        reason: 'incomplete_code',
        message: 'Bitte kopiere den vollständigen Haus-Code deines Freundes (PFOTE-XXXX|Hausname|Haus|Tier)!'
      };
    }

    const sanitizeText = (val, fallback, maxLen = 28) => {
      const cleaned = typeof val === 'string' ? val.replace(/[<>|:\r\n]/g, '').trim() : '';
      return (cleaned || fallback).slice(0, maxLen);
    };

    const houseName = sanitizeText(parts[1], 'Freundes-Haus', 32);
    const rawTheme = parts[2] || 'home';
    const houseTheme = HOUSE_MAP.has(rawTheme) ? rawTheme : 'home';
    const themeDef = HOUSE_MAP.get(houseTheme) || HOUSE_MAP.get('home');

    const parsePetSpec = (spec, idx) => {
      if (!spec || typeof spec !== 'string') return null;
      const segs = spec.split(':').map((s) => s.trim());
      if (segs.length < 2) return null;
      const name = sanitizeText(segs[0], idx === 0 ? 'Flauschi' : 'Wusel', 18);
      const species = SPECIES[segs[1]] ? segs[1] : 'cat';
      const coat = /^#[0-9a-f]{3,8}$/i.test(segs[2] || '') ? segs[2] : '#f3a148';
      const rawAcc = segs[3] || '';
      const accessory =
        rawAcc && rawAcc !== 'none' && rawAcc !== 'null' && (PET_ACCESSORY_MAP.has(rawAcc) || SHOP_ITEM_MAP.has(rawAcc))
          ? rawAcc
          : null;
      return {
        id: `host_${rawPrefix.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${idx + 1}`,
        name,
        species,
        coat,
        coat2: '#ffffff',
        earInner: '#f4a4b8',
        accessory
      };
    };

    const rawPetSpecs = parts.slice(3).flatMap((p) => p.split(',').map((s) => s.trim())).filter(Boolean);
    const hostPets = rawPetSpecs
      .slice(0, 2)
      .map((spec, idx) => parsePetSpec(spec, idx))
      .filter(Boolean);

    if (hostPets.length === 0) {
      return {
        ok: false,
        reason: 'invalid_pet_data',
        message: 'Im Haus-Code fehlt ein gültiges Gastgeber-Tier – kopiere den Code bitte noch einmal komplett!'
      };
    }

    // Gastgeber-Namen charmant ableiten
    const possessiveMatch = houseName.match(/^([A-Za-zÄÖÜäöüß\-]{2,16})s\s+/);
    const ownerName = possessiveMatch
      ? possessiveMatch[1]
      : houseName === 'Mein Pfoten-Haus'
        ? hostPets[0].name
        : houseName.split(/\s+/)[0].slice(0, 18) || 'Freund';

    const friendId = `custom_${rawPrefix.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    const friendHouse = {
      id: friendId,
      code: rawPrefix,
      ownerName,
      houseName,
      icon: themeDef?.icon || '🏡',
      houseTheme,
      accent: themeDef?.accent || '#6b9be0',
      isCustom: true,
      hostPets
    };

    if (!Array.isArray(this.customFriendHouses)) {
      this.customFriendHouses = [];
    }
    const existingIdx = this.customFriendHouses.findIndex(
      (fh) => fh && (fh.id === friendId || (fh.code && fh.code.toUpperCase() === rawPrefix))
    );
    const updated = existingIdx !== -1;
    if (updated) {
      this.customFriendHouses[existingIdx] = friendHouse;
    } else {
      this.customFriendHouses.unshift(friendHouse);
      if (this.customFriendHouses.length > 24) {
        this.customFriendHouses.length = 24;
      }
    }

    this._addJournal(
      '🤝',
      updated
        ? `Freundeshaus aktualisiert: ${friendHouse.icon} ${friendHouse.houseName} (${friendHouse.code})!`
        : `Neues Freundeshaus hinzugefügt: ${friendHouse.icon} ${friendHouse.houseName} (${friendHouse.code})!`
    );

    this.save();
    this.emit('friendHouseImported', { friend: friendHouse, updated });
    this.emit('stateChanged', { reason: 'friendHouseImported', friendId: friendHouse.id, updated });

    return {
      ok: true,
      friend: friendHouse,
      updated,
      message: updated
        ? `✨ ${friendHouse.houseName} wurde aktualisiert und ist bereit für deinen Besuch!`
        : `🎉 ${friendHouse.houseName} (${friendHouse.code}) wurde zu deinen Freunden hinzugefügt!`
    };
  },

  startFriendVisit(friendId, petId = null) {
    const friend = this._findFriendHouseById(friendId);
    if (!friend) {
      return { ok: false, reason: 'unknown_friend', message: 'Dieses Freundeshaus wurde nicht gefunden.' };
    }
    const pet = (petId ? this.getPetById(petId) : null) || this.pets[0] || null;
    if (!pet) {
      return { ok: false, reason: 'no_pet_available', message: 'Kein Haustier für den Besuch verfügbar.' };
    }

    const location = WORLD_LOCATION_MAP.get('visitFriend') || {
      id: 'visitFriend',
      kind: 'social',
      name: 'Freunde besuchen',
      shortName: 'Besuche',
      icon: '🤝'
    };

    this.activeOuting = {
      locationId: 'visitFriend',
      friendId: friend.id,
      friend,
      petId: pet.id,
      petName: pet.name,
      startedAt: Date.now()
    };
    this.homeNeedsPaused = true;

    this.emit('outingStarted', {
      outing: { ...this.activeOuting },
      pet,
      friend,
      location
    });
    this.emit('stateChanged', {
      reason: 'outingStarted',
      locationId: 'visitFriend',
      friendId: friend.id,
      petId: pet.id
    });

    return {
      ok: true,
      outing: this.activeOuting,
      pet,
      friend
    };
  },

  completeFriendVisit({
    friendId,
    petId,
    wateredFlowers = false,
    leftTreat = false,
    stickerId = null,
    bonusCoins = 0
  } = {}) {
    const resolvedFriendId = friendId || this.activeOuting?.friendId || null;
    const resolvedPetId = petId || this.activeOuting?.petId || this.pets[0]?.id || null;

    this.activeOuting = null;
    this.homeNeedsPaused = false;

    const friend = this._findFriendHouseById(resolvedFriendId);
    if (!friend) {
      this.emit('outingEnded', { cancelled: true, locationId: 'visitFriend', friendId: resolvedFriendId, petId: resolvedPetId });
      this.emit('stateChanged', { reason: 'outingEnded', cancelled: true, locationId: 'visitFriend' });
      return { ok: false, reason: 'unknown_friend', message: 'Unbekanntes Freundeshaus.' };
    }

    const pet = (resolvedPetId ? this.getPetById(resolvedPetId) : null) || this.pets[0] || null;
    const hostPetName = friend.hostPets?.[0]?.name || friend.ownerName;

    // Tier-Freundschaft erhöhen & Stufe berechnen
    if (!this.petFriendships || typeof this.petFriendships !== 'object') {
      this.petFriendships = {};
    }
    const prevFs = this.petFriendships[friend.id] || { level: 1, visits: 0, lastVisitedAt: 0 };
    const nextVisits = Math.max(0, Math.floor(Number(prevFs.visits) || 0)) + 1;
    const tier = this._getFriendshipTier(nextVisits);
    const nowTs = Date.now();
    this.petFriendships[friend.id] = {
      level: tier.level,
      visits: nextVisits,
      lastVisitedAt: nowTs,
      hostPetName,
      guestPetName: pet?.name || 'Dein Tier'
    };
    const friendship = {
      ...this.petFriendships[friend.id],
      tierLabel: tier.tierLabel
    };

    // Besuchs-Statistiken aktualisieren
    if (!this.outingStats || typeof this.outingStats !== 'object') {
      this.outingStats = { totalOutings: 0, byLocation: {}, lastOutingAt: 0 };
    }
    if (!this.outingStats.byLocation || typeof this.outingStats.byLocation !== 'object') {
      this.outingStats.byLocation = {};
    }
    this.outingStats.totalOutings = Math.max(0, Math.floor(this.outingStats.totalOutings || 0)) + 1;
    this.outingStats.byLocation.visitFriend = Math.max(0, Math.floor(this.outingStats.byLocation.visitFriend || 0)) + 1;
    this.outingStats.lastOutingAt = nowTs;
    const totalFriendVisits = this.outingStats.byLocation.visitFriend;

    // Belohnung: 26–44 🪙 (+1 🔔 alle 3 Besuche!)
    const sticker = stickerId && GUESTBOOK_STICKER_MAP.has(stickerId) ? GUESTBOOK_STICKER_MAP.get(stickerId) : null;
    const safeBonus = clamp(Math.floor(Number.isFinite(bonusCoins) ? bonusCoins : 0), 0, 8);
    const coins = clamp(
      26 + (wateredFlowers ? 4 : 0) + (leftTreat ? 4 : 0) + (sticker ? 2 : 0) + safeBonus,
      26,
      44
    );
    const bells = totalFriendVisits % 3 === 0 ? 1 : 0;
    this.coins += coins;
    if (bells > 0) this.bells += bells;

    // Gästebuch-Eintrag speichern (max 30)
    if (!Array.isArray(this.guestbookEntries)) {
      this.guestbookEntries = [];
    }
    const guestbookEntry = {
      id: uid('gb'),
      friendId: friend.id,
      friendName: friend.ownerName,
      ownerName: friend.ownerName,
      houseName: friend.houseName,
      petId: pet?.id || null,
      petName: pet?.name || 'Dein Tier',
      hostPetName,
      stickerId: sticker?.id || null,
      stickerIcon: sticker?.icon || '🤝',
      stickerText: sticker?.text || 'Was für ein schöner Besuch!',
      wateredFlowers: Boolean(wateredFlowers),
      leftTreat: Boolean(leftTreat),
      timestamp: nowTs
    };
    this.guestbookEntries.unshift(guestbookEntry);
    if (this.guestbookEntries.length > 30) {
      this.guestbookEntries.length = 30;
    }

    // Erinnerungs-Chronik (outingMemories) aktualisieren
    if (!Array.isArray(this.outingMemories)) {
      this.outingMemories = [];
    }
    const memory = {
      id: uid('outing'),
      locationId: 'visitFriend',
      petId: pet?.id || null,
      petName: pet?.name || 'Dein Tier',
      icon: friend.icon || '🤝',
      title: `${pet ? pet.name : 'Dein Tier'} zu Besuch bei ${friend.ownerName} (${friend.houseName})`,
      timestamp: nowTs
    };
    this.outingMemories.unshift(memory);
    if (this.outingMemories.length > 30) {
      this.outingMemories.length = 30;
    }

    // Begleit-Tier freut sich riesig (+6 Bond & fröhliche Gedankenblase!)
    const bondGain = 6;
    if (pet) {
      const bondRes = pet.mind.addBond(bondGain);
      if (bondRes?.leveledUp) this._onBondLevelUp(pet, bondRes.level);
      pet.mind.happiness = clamp(pet.mind.happiness + 0.24, 0.16, 1.0);
      pet.mind.play = clamp(pet.mind.play + 0.18, 0.08, 1.0);
      pet.squash = 1.2;
      pet.actionLabel = `Kommt strahlend vom Besuch bei ${friend.ownerName} zurück!`;
      pet.reason = `Hat bei ${friend.houseName} mit ${hostPetName} gespielt!`;
      this._setThought(
        pet,
        '💕',
        `💕 „Ich hab bei ${friend.ownerName} neue Freunde gefunden!!“`,
        6.4
      );
      this._addPetLog(
        pet,
        '🤝',
        `Besuchte ${friend.houseName} bei ${friend.ownerName} & spielte mit ${hostPetName} (${friendship.tierLabel})!`
      );
      this._syncPetExpression(pet);
      this.emit('particles', { kind: 'confetti', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 14 });
      this.emit('particles', { kind: 'heart', x: pet.x, y: pet.y + 0.72, z: pet.z, count: 8 });
    }

    // Alle anderen wachen Tiere daheim begrüßen den Besucher neugierig
    for (const other of this.pets) {
      if (!other || other.id === pet?.id) continue;
      if (
        other.state === 'sleep' ||
        other.state === 'carried' ||
        other.state === 'stairs' ||
        other.state === 'jump'
      ) {
        continue;
      }
      other.mind.happiness = clamp(other.mind.happiness + 0.08, 0.16, 1.0);
      other.squash = 1.12;
      other.actionLabel = `Schnuppert neugierig an ${pet ? pet.name : 'dem Heimkehrer'}!`;
      other.reason = `Hört begeistert von den neuen Freunden bei ${friend.ownerName}`;
      this._setThought(other, '🤝', `🤝 „Ooh, wie war's bei ${friend.ownerName}?!“`, 5.4);
      if (pet && typeof this.addRelationship === 'function') {
        this.addRelationship(pet.id, other.id, 2.5, 'Heimkehr vom Freundesbesuch');
      }
      this._syncPetExpression(other);
      this.emit('particles', { kind: 'heart', x: other.x, y: other.y + 0.6, z: other.z, count: 4 });
    }

    // Sticker „Herzens-Gast“ freischalten
    this.unlockSticker('friendly_guest');

    const bellTxt = bells > 0 ? ` +${bells} 🔔` : '';
    const extraNotes = [];
    if (wateredFlowers) extraNotes.push('🌷 Blumen gegossen');
    if (leftTreat) extraNotes.push('🍤 Leckerli dagelassen');
    if (sticker) extraNotes.push(`${sticker.icon} Gästebuch`);
    const extraTxt = extraNotes.length > 0 ? ` · ${extraNotes.join(', ')}` : '';
    this._addJournal(
      '🤝',
      `Besuch bei ${friend.ownerName} (${friend.houseName}) mit ${pet ? pet.name : 'deinem Tier'}: +${coins} 🪙${bellTxt} · ${friendship.tierLabel}${extraTxt}!`
    );

    this.emit('coinGain', {
      amount: coins,
      bells,
      reason: `Freundesbesuch: ${friend.houseName}`,
      x: pet ? pet.x : 0,
      y: pet ? pet.y + 0.65 : 1.0,
      z: pet ? pet.z : 0
    });

    const payload = {
      ok: true,
      friendId: friend.id,
      friend,
      petId: pet?.id || null,
      petName: pet?.name || null,
      coins,
      bells,
      bondGain,
      friendship,
      guestbookEntry,
      memory,
      wateredFlowers: Boolean(wateredFlowers),
      leftTreat: Boolean(leftTreat),
      stickerId: sticker?.id || null,
      totalFriendVisits
    };

    this.emit('friendVisitCompleted', payload);
    this.emit('outingEnded', { cancelled: false, locationId: 'visitFriend', friendId: friend.id, petId: pet?.id || null });
    this.checkHouseLevelUp();
    this.emit('stateChanged', {
      reason: 'friendVisitCompleted',
      friendId: friend.id,
      petId: pet?.id || null,
      totalFriendVisits
    });
    this.save();

    return payload;
  }
};
