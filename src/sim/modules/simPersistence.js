// Save / Load / Offline-Fortschritt („Während du weg warst“) & Reset für WorldSim
import {
  ROOMS,
  SPECIES,
  QUEST_TEMPLATES,
  CARRY_ITEMS,
  SMART_MACHINES,
  ONBOARDING_STEPS
} from '../../data/catalog.js?v=41';
import {
  LEGACY_STARTER_FURNITURE_UIDS,
  NEW_STARTER_FURNITURE_UIDS_V27,
  SAVE_KEY,
  MISCHIEF_PROP_MAX_TOTAL,
  VALID_MISCHIEF_PROP_KINDS,
  SEASONS,
  WEATHERS,
  SHOP_ITEM_MAP,
  ADOPTION_MAP,
  STARTER_MAP,
  STARTER_CHOICE_MAP,
  INITIAL_FURNITURE_MAP,
  STORY_CHAPTER_MAP,
  MOMENT_BADGE_MAP,
  STICKER_MAP,
  PET_ACCESSORY_MAP,
  ROOM_STYLE_MAP,
  PHOTO_COMMISSION_MAP,
  HOUSE_MAP,
  WORLD_LOCATION_MAP,
  SOUVENIR_MAP,
  GUESTBOOK_STICKER_MAP,
  STARTER_TRACK_IDS,
  clamp,
  randRange,
  uid
} from '../simShared.js?v=41';

const ACTIVE_SLOT_KEY = 'schnurr-wusel.v2.activeSlot';
const SAVE_SLOT_IDS = [1, 2, 3];

export const simPersistenceMethods = {
  // ---------------------------------------------------------------------------
  // Mehrere Speicher-Slots (1–3), Profilname & Backup (Export/Import)
  // ---------------------------------------------------------------------------

  getActiveSaveSlot() {
    if (typeof localStorage === 'undefined') return 1;
    try {
      const raw = Number(localStorage.getItem(ACTIVE_SLOT_KEY));
      if (SAVE_SLOT_IDS.includes(raw)) return raw;
    } catch {
      // ignore
    }
    return 1;
  },

  _getSaveKeyForSlot(slotId = 1) {
    const id = SAVE_SLOT_IDS.includes(Number(slotId)) ? Number(slotId) : 1;
    return id === 1 ? SAVE_KEY : `${SAVE_KEY}.slot${id}`;
  },

  _getActiveSaveKey() {
    return this._getSaveKeyForSlot(this.getActiveSaveSlot());
  },

  setHouseProfileName(rawName) {
    const cleaned = typeof rawName === 'string'
      ? rawName.replace(/[<>|:\r\n]/g, '').trim().slice(0, 28)
      : '';
    const finalName = cleaned || 'Mein Pfoten-Haus';
    if (!this.houseProfile || typeof this.houseProfile !== 'object') {
      this.houseProfile = {
        houseCode: this._generateHouseCode(),
        houseName: finalName
      };
    } else {
      this.houseProfile.houseName = finalName;
    }
    this.save();
    this.emit('stateChanged', { reason: 'houseProfileUpdated', houseName: finalName });
    return { ok: true, houseName: finalName };
  },

  getSaveSlotsSummary() {
    const activeSlot = this.getActiveSaveSlot();
    return SAVE_SLOT_IDS.map((slot) => {
      const isActive = slot === activeSlot;
      if (isActive) {
        const curHouse = HOUSE_MAP.get(this.currentHouseId || 'home') || HOUSE_MAP.get('home');
        const pets = Array.isArray(this.pets) ? this.pets : [];
        return {
          slot,
          isActive: true,
          isEmpty: this.storyStarted === false && pets.length === 0,
          houseName: this.houseProfile?.houseName || 'Mein Pfoten-Haus',
          houseCode: this.houseProfile?.houseCode || 'PFOTE-1000',
          currentHouseId: this.currentHouseId || 'home',
          houseIcon: curHouse?.icon || '🏡',
          houseShortName: curHouse?.shortName || 'Stadthaus',
          coins: Math.floor(this.coins || 0),
          bells: Math.floor(this.bells || 0),
          petCount: pets.length,
          petPreviews: pets.slice(0, 3).map((p) => ({
            id: p.id,
            name: p.name,
            species: p.species,
            coat: p.coat,
            coat2: p.coat2,
            earInner: p.earInner
          })),
          unlockedRoomCount: this.unlockedRooms instanceof Set ? this.unlockedRooms.size : 1,
          unlockedHouseCount: this.unlockedHouses instanceof Set ? this.unlockedHouses.size : 1,
          stickerCount: this.unlockedStickers instanceof Set ? this.unlockedStickers.size : 0,
          savedAt: Date.now()
        };
      }

      let data = null;
      if (typeof localStorage !== 'undefined') {
        try {
          const raw = localStorage.getItem(this._getSaveKeyForSlot(slot));
          if (raw) data = JSON.parse(raw);
        } catch {
          data = null;
        }
      }

      if (!data || typeof data !== 'object') {
        return {
          slot,
          isActive: false,
          isEmpty: true,
          houseName: `Spielstand ${slot}`,
          houseCode: null,
          currentHouseId: 'home',
          houseIcon: '✨',
          houseShortName: 'Freier Platz',
          coins: 0,
          bells: 0,
          petCount: 0,
          petPreviews: [],
          unlockedRoomCount: 0,
          unlockedHouseCount: 0,
          stickerCount: 0,
          savedAt: 0
        };
      }

      const hId = typeof data.currentHouseId === 'string' && HOUSE_MAP.has(data.currentHouseId) ? data.currentHouseId : 'home';
      const hDef = HOUSE_MAP.get(hId) || HOUSE_MAP.get('home');
      const rawPets = Array.isArray(data.pets) ? data.pets : [];
      return {
        slot,
        isActive: false,
        isEmpty: false,
        houseName:
          typeof data.houseProfile?.houseName === 'string' && data.houseProfile.houseName.trim()
            ? data.houseProfile.houseName.trim().slice(0, 28)
            : `Spielstand ${slot}`,
        houseCode: typeof data.houseProfile?.houseCode === 'string' ? data.houseProfile.houseCode : null,
        currentHouseId: hId,
        houseIcon: hDef?.icon || '🏡',
        houseShortName: hDef?.shortName || 'Stadthaus',
        coins: Math.max(0, Math.floor(Number(data.coins) || 0)),
        bells: Math.max(0, Math.floor(Number(data.bells) || 0)),
        petCount: rawPets.length,
        petPreviews: rawPets.slice(0, 3).map((p, idx) => ({
          id: p?.id || `pet_${idx}`,
          name: p?.name || 'Tier',
          species: p?.species && SPECIES[p.species] ? p.species : 'cat',
          coat: p?.coat || '#f3a148',
          coat2: p?.coat2 || '#ffffff',
          earInner: p?.earInner || '#f4a4b8'
        })),
        unlockedRoomCount: Array.isArray(data.unlockedRooms) ? data.unlockedRooms.length : 1,
        unlockedHouseCount: Array.isArray(data.unlockedHouses) ? data.unlockedHouses.length : 1,
        stickerCount: Array.isArray(data.unlockedStickers) ? data.unlockedStickers.length : 0,
        savedAt: typeof data.savedAt === 'number' && Number.isFinite(data.savedAt) ? data.savedAt : 0
      };
    });
  },

  switchSaveSlot(targetSlot) {
    const slot = Number(targetSlot);
    if (!SAVE_SLOT_IDS.includes(slot)) {
      return { ok: false, reason: 'invalid_slot', message: 'Ungültiger Spielstand-Platz.' };
    }
    const prevSlot = this.getActiveSaveSlot();
    if (slot === prevSlot) {
      return { ok: true, slot, unchanged: true };
    }
    // Aktuellen Spielstand sauber sichern, falls bereits begonnen
    if (this.storyStarted !== false) {
      this.save();
    }
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(ACTIVE_SLOT_KEY, String(slot));
      } catch {
        return { ok: false, reason: 'storage_error', message: 'Speicher-Wechsel konnte nicht gesichert werden.' };
      }
    }
    this._initDefaultState();
    const loaded = this.load();
    this.emit('stateChanged', { reason: 'slotSwitched', slot, isEmpty: !loaded });
    return { ok: true, slot, isEmpty: !loaded };
  },

  deleteSaveSlot(targetSlot) {
    const slot = Number(targetSlot);
    if (!SAVE_SLOT_IDS.includes(slot)) {
      return { ok: false, reason: 'invalid_slot' };
    }
    const isActive = slot === this.getActiveSaveSlot();
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(this._getSaveKeyForSlot(slot));
      } catch {
        // ignore
      }
    }
    if (isActive) {
      this._initDefaultState();
      this.emit('stateChanged', { reason: 'resetToFreshStory', slot });
    } else {
      this.emit('stateChanged', { reason: 'slotDeleted', slot });
    }
    return { ok: true, slot, wasActive: isActive };
  },

  exportSaveBackupJson() {
    const payload = this._buildSavePayload(this.album.slice(0, 18));
    return JSON.stringify(
      {
        app: 'schnurr-und-wusel',
        backupVersion: 1,
        exportedAt: Date.now(),
        slot: this.getActiveSaveSlot(),
        data: payload
      },
      null,
      2
    );
  },

  importSaveBackupJson(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return { ok: false, reason: 'empty', message: 'Die Backup-Datei ist leer.' };
    }
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { ok: false, reason: 'invalid_json', message: 'Ungültige Backup-Datei (kein gültiges JSON).' };
    }
    const payload =
      parsed && typeof parsed === 'object' && parsed.app === 'schnurr-und-wusel' && parsed.data && typeof parsed.data === 'object'
        ? parsed.data
        : parsed;

    if (
      !payload ||
      typeof payload !== 'object' ||
      (!Array.isArray(payload.pets) && !Array.isArray(payload.unlockedRooms) && typeof payload.coins !== 'number')
    ) {
      return { ok: false, reason: 'invalid_schema', message: 'Diese Datei enthält keinen gültigen Schnurr-&-Wusel-Spielstand.' };
    }

    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(this._getActiveSaveKey(), JSON.stringify(payload));
      } catch {
        return { ok: false, reason: 'quota', message: 'Speicherplatz im Browser ist voll – Backup konnte nicht eingelesen werden.' };
      }
    }
    this._initDefaultState();
    const ok = this.load();
    if (!ok) {
      return { ok: false, reason: 'load_failed', message: 'Spielstand konnte nicht geladen werden.' };
    }
    this.save();
    this.emit('stateChanged', { reason: 'backupImported' });
    return {
      ok: true,
      houseName: this.houseProfile?.houseName || 'Mein Pfoten-Haus',
      message: `✨ Spielstand „${this.houseProfile?.houseName || 'Mein Pfoten-Haus'}“ erfolgreich geladen!`
    };
  },

  // ---------------------------------------------------------------------------
  // Save / Load / Offline-Fortschritt („Während du weg warst“)
  // ---------------------------------------------------------------------------

  _buildSavePayload(albumSlice = this.album) {
    return {
      version: 2,
      saveSchemaVersion: 2,
      storyVersion: 2,
      currentHouseId:
        typeof this.currentHouseId === 'string' && HOUSE_MAP.has(this.currentHouseId)
          ? this.currentHouseId
          : 'home',
      unlockedHouses: Array.from(
        new Set([
          'home',
          ...(this.unlockedHouses instanceof Set ? [...this.unlockedHouses] : ['home']).filter((id) =>
            HOUSE_MAP.has(id)
          )
        ])
      ),
      houseLayouts: Object.fromEntries(
        Object.entries(this.houseLayouts || {})
          .filter(([hId, layout]) => HOUSE_MAP.has(hId) && layout && typeof layout === 'object')
          .map(([hId, layout]) => [
            hId,
            {
              furniture: Array.isArray(layout.furniture)
                ? layout.furniture
                    .filter((f) => f && SHOP_ITEM_MAP.has(f.itemId) && Boolean(ROOMS[f.room]))
                    .map((f) => ({
                      uid: f.uid || uid('furn'),
                      itemId: f.itemId,
                      room: f.room,
                      x: Math.round((Number.isFinite(f.x) ? f.x : 0) * 100) / 100,
                      z: Math.round((Number.isFinite(f.z) ? f.z : 0) * 100) / 100,
                      rot: Math.round((Number.isFinite(f.rot) ? f.rot : 0) * 100) / 100
                    }))
                : [],
              roomStyles:
                layout.roomStyles && typeof layout.roomStyles === 'object'
                  ? Object.fromEntries(
                      Object.entries(layout.roomStyles).filter(
                        ([rId, sId]) => Boolean(ROOMS[rId]) && ROOM_STYLE_MAP.has(sId)
                      )
                    )
                  : {}
            }
          ])
      ),
      storyStarted: Boolean(this.storyStarted),
      onboardingActive: Boolean(this.onboardingActive),
      onboardingStepIndex: clamp(Math.floor(this.onboardingStepIndex || 0), 0, ONBOARDING_STEPS.length),
      completedChapters: [...(this.completedChapters || [])],
      savedAt: Date.now(),
      time: Math.round(this.time * 10) / 10,
      hour: Math.round(this.hour * 100) / 100,
      timeMode: this.timeMode,
      weather: this.weather,
      weatherMode: this.weatherMode,
      season: this.season,
      seasonMode: this.seasonMode === 'manual' ? 'manual' : 'auto',
      roomLights: {
        loft: this.roomLights?.loft !== false,
        bedroom: this.roomLights?.bedroom !== false,
        atelier: this.roomLights?.atelier !== false
      },
      coins: Math.floor(this.coins),
      bells: Math.floor(this.bells),
      unlockedRooms: [...this.unlockedRooms],
      gardenUpgraded: this.gardenUpgraded,
      tvOn: this.tvOn,
      bowls: { ...this.bowls },
      litterDirt: Math.round(this.litterDirt * 1000) / 1000,
      machines: Object.fromEntries(
        SMART_MACHINES.map((m) => [m.id, this.getMachineLevel(m.id)])
      ),
      furniture: this.furniture.map((f) => ({
        uid: f.uid,
        itemId: f.itemId,
        room: f.room,
        x: Math.round(f.x * 100) / 100,
        z: Math.round(f.z * 100) / 100,
        rot: Math.round((f.rot || 0) * 100) / 100
      })),
      furnitureStorage: Object.fromEntries(
        Object.entries(this.furnitureStorage || {})
          .filter(([k, v]) => SHOP_ITEM_MAP.has(k) && Number.isFinite(Number(v)) && Number(v) > 0)
          .map(([k, v]) => [k, Math.floor(Number(v))])
      ),
      spawnedStarterUids: [...(this.spawnedStarterUids || [])],
      starterFurnitureMigratedV27: true,
      hideAndSeekFoundCount: Math.max(0, Math.floor(this.hideAndSeekFoundCount || 0)),
      completedPhotoCommissions: Math.max(0, Math.floor(this.completedPhotoCommissions || 0)),
      activePhotoCommissionId: this.activePhotoCommission?.id || null,
      claimedHouseLevel: Math.max(1, Math.floor(this._claimedHouseLevel || 1)),
      ownedAccessories: [...this.ownedAccessories],
      ownedRoomStyles: [...(this.ownedRoomStyles || ['classic'])],
      roomStyles: { ...(this.roomStyles || {}) },
      shopDeliveryCooldowns: this.neighborhood?.exportShopCooldowns?.() || null,
      pets: this.pets.map((p) => ({
        id: p.id,
        name: p.name,
        room: p.room,
        x: Math.round(p.x * 100) / 100,
        z: Math.round(p.z * 100) / 100,
        yaw: Math.round(p.yaw * 100) / 100,
        roomStayTimer: Math.round((p.roomStayTimer || 0) * 10) / 10,
        accessory: p.accessory || null,
        personalLog: (p.personalLog || []).slice(0, 12),
        mind: p.mind.serialize()
      })),
      treasures: this.treasures.slice(0, 8),
      carryItems: (this.carryItems || []).map((item) => ({
        id: item.id,
        room: item.room,
        x: Math.round(item.x * 100) / 100,
        z: Math.round(item.z * 100) / 100
      })),
      mischiefProps: (this.mischiefProps || []).slice(0, MISCHIEF_PROP_MAX_TOTAL).map((p) => ({
        id: p.id,
        kind: p.kind,
        room: p.room,
        x: Math.round(p.x * 100) / 100,
        y: Math.round((p.y || 0) * 100) / 100,
        z: Math.round(p.z * 100) / 100,
        rot: Number.isFinite(p.rot) ? Math.round(p.rot * 100) / 100 : 0,
        spotId: p.spotId || null,
        knocked: p.knocked !== false,
        createdAt: typeof p.createdAt === 'number' ? p.createdAt : this.time
      })),
      activeQuests: this.activeQuests.map((q) => ({
        id: q.id,
        progress: q.progress,
        completed: q.completed
      })),
      questCursor: this._questCursor,
      completedQuestsCount: Math.max(0, Math.floor(this.completedQuestsCount || 0)),
      unlockedTracks: [...this.unlockedTracks],
      musicMode: this.musicMode === 'single' ? 'single' : 'auto',
      activeTrackId: this.activeTrackId || 'pfoten_morgen',
      musicVolume: clamp(Number.isFinite(this.musicVolume) ? this.musicVolume : 0.72, 0, 1),
      journal: this.journal.slice(0, 25),
      album: albumSlice.slice(0, 18),
      unlockedMoments: [...this.unlockedMoments],
      unlockedStickers: [...(this.unlockedStickers || [])],
      seenSeasons: [...(this.seenSeasons || [this.season])],
      souvenirs: Object.fromEntries(
        Object.entries(this.souvenirs || {})
          .filter(([k, v]) => SOUVENIR_MAP.has(k) && Number.isFinite(Number(v)) && Math.floor(Number(v)) > 0)
          .map(([k, v]) => [k, Math.floor(Number(v))])
      ),
      outingStats: {
        totalOutings: Math.max(0, Math.floor(this.outingStats?.totalOutings || 0)),
        byLocation: Object.fromEntries(
          Object.entries(this.outingStats?.byLocation || {})
            .filter(([k, v]) => typeof k === 'string' && k && Number.isFinite(Number(v)) && Math.floor(Number(v)) > 0)
            .map(([k, v]) => [k, Math.floor(Number(v))])
        ),
        lastOutingAt:
          typeof this.outingStats?.lastOutingAt === 'number' && Number.isFinite(this.outingStats.lastOutingAt)
            ? Math.max(0, Math.floor(this.outingStats.lastOutingAt))
            : 0
      },
      outingMemories: (Array.isArray(this.outingMemories) ? this.outingMemories : [])
        .slice(0, 30)
        .filter((m) => m && typeof m === 'object')
        .map((m) => ({
          id: typeof m.id === 'string' && m.id ? m.id : uid('outing'),
          locationId: typeof m.locationId === 'string' ? m.locationId : 'bakery',
          petId: typeof m.petId === 'string' ? m.petId : null,
          petName: typeof m.petName === 'string' ? m.petName : 'Dein Tier',
          icon: typeof m.icon === 'string' ? m.icon : '🥐',
          title: typeof m.title === 'string' ? m.title : 'Ausflug',
          timestamp: typeof m.timestamp === 'number' && Number.isFinite(m.timestamp) ? Math.floor(m.timestamp) : 0
        })),
      houseProfile: {
        houseCode:
          typeof this.houseProfile?.houseCode === 'string' && /^PFOTE-[A-Z0-9]{4,6}$/i.test(this.houseProfile.houseCode.trim())
            ? this.houseProfile.houseCode.trim().toUpperCase()
            : this._generateHouseCode(),
        houseName:
          typeof this.houseProfile?.houseName === 'string' && this.houseProfile.houseName.trim()
            ? this.houseProfile.houseName.trim().slice(0, 32)
            : 'Mein Pfoten-Haus'
      },
      customFriendHouses: (Array.isArray(this.customFriendHouses) ? this.customFriendHouses : [])
        .slice(0, 24)
        .filter((fh) => fh && typeof fh === 'object' && typeof fh.id === 'string' && fh.id)
        .map((fh) => ({
          id: fh.id,
          code: typeof fh.code === 'string' && fh.code ? fh.code.trim().toUpperCase().slice(0, 16) : 'PFOTE-0000',
          ownerName: typeof fh.ownerName === 'string' && fh.ownerName.trim() ? fh.ownerName.trim().slice(0, 24) : 'Freund',
          houseName: typeof fh.houseName === 'string' && fh.houseName.trim() ? fh.houseName.trim().slice(0, 32) : 'Freundes-Haus',
          icon: typeof fh.icon === 'string' && fh.icon ? fh.icon : '🏡',
          houseTheme: typeof fh.houseTheme === 'string' && HOUSE_MAP.has(fh.houseTheme) ? fh.houseTheme : 'home',
          accent: typeof fh.accent === 'string' && /^#[0-9a-f]{3,8}$/i.test(fh.accent) ? fh.accent : '#6b9be0',
          isCustom: true,
          hostPets: (Array.isArray(fh.hostPets) ? fh.hostPets : [])
            .slice(0, 4)
            .filter((hp) => hp && typeof hp === 'object')
            .map((hp, idx) => ({
              id: typeof hp.id === 'string' && hp.id ? hp.id : `host_${idx + 1}`,
              name: typeof hp.name === 'string' && hp.name.trim() ? hp.name.trim().slice(0, 18) : 'Flauschi',
              species: typeof hp.species === 'string' && SPECIES[hp.species] ? hp.species : 'cat',
              coat: typeof hp.coat === 'string' && /^#[0-9a-f]{3,8}$/i.test(hp.coat) ? hp.coat : '#f3a148',
              coat2: typeof hp.coat2 === 'string' && /^#[0-9a-f]{3,8}$/i.test(hp.coat2) ? hp.coat2 : '#ffffff',
              earInner: typeof hp.earInner === 'string' && /^#[0-9a-f]{3,8}$/i.test(hp.earInner) ? hp.earInner : '#f4a4b8',
              accessory:
                typeof hp.accessory === 'string' && (PET_ACCESSORY_MAP.has(hp.accessory) || SHOP_ITEM_MAP.has(hp.accessory))
                  ? hp.accessory
                  : null
            }))
        })),
      petFriendships: Object.fromEntries(
        Object.entries(this.petFriendships || {})
          .filter(([fId, fs]) => typeof fId === 'string' && fId && fs && typeof fs === 'object')
          .map(([fId, fs]) => [
            fId,
            {
              level: clamp(Math.floor(Number(fs.level) || 1), 1, 3),
              visits: Math.max(0, Math.floor(Number(fs.visits) || 0)),
              lastVisitedAt:
                typeof fs.lastVisitedAt === 'number' && Number.isFinite(fs.lastVisitedAt)
                  ? Math.max(0, Math.floor(fs.lastVisitedAt))
                  : 0,
              hostPetName: typeof fs.hostPetName === 'string' ? fs.hostPetName.slice(0, 24) : null,
              guestPetName: typeof fs.guestPetName === 'string' ? fs.guestPetName.slice(0, 24) : null
            }
          ])
      ),
      guestbookEntries: (Array.isArray(this.guestbookEntries) ? this.guestbookEntries : [])
        .slice(0, 30)
        .filter((e) => e && typeof e === 'object')
        .map((e) => ({
          id: typeof e.id === 'string' && e.id ? e.id : uid('gb'),
          friendId: typeof e.friendId === 'string' ? e.friendId : '',
          friendName: typeof e.friendName === 'string' ? e.friendName.slice(0, 24) : 'Freund',
          ownerName: typeof e.ownerName === 'string' ? e.ownerName.slice(0, 24) : (typeof e.friendName === 'string' ? e.friendName.slice(0, 24) : 'Freund'),
          houseName: typeof e.houseName === 'string' ? e.houseName.slice(0, 32) : 'Freundes-Haus',
          petId: typeof e.petId === 'string' ? e.petId : null,
          petName: typeof e.petName === 'string' ? e.petName.slice(0, 24) : 'Dein Tier',
          hostPetName: typeof e.hostPetName === 'string' ? e.hostPetName.slice(0, 24) : null,
          stickerId: typeof e.stickerId === 'string' && GUESTBOOK_STICKER_MAP.has(e.stickerId) ? e.stickerId : null,
          stickerIcon: typeof e.stickerIcon === 'string' && e.stickerIcon ? e.stickerIcon : '🤝',
          stickerText: typeof e.stickerText === 'string' && e.stickerText ? e.stickerText.slice(0, 80) : 'Was für ein schöner Besuch!',
          wateredFlowers: Boolean(e.wateredFlowers),
          leftTreat: Boolean(e.leftTreat),
          timestamp: typeof e.timestamp === 'number' && Number.isFinite(e.timestamp) ? Math.floor(e.timestamp) : 0
        })),
      relationships: Object.fromEntries(
        Object.entries(this.relationships || {}).map(([k, v]) => [
          k,
          {
            score: Math.round(clamp(v?.score ?? 20, 0, 100) * 10) / 10,
            interactions: Math.max(0, Math.floor(v?.interactions || 0)),
            lastTogetherAt: typeof v?.lastTogetherAt === 'number' && Number.isFinite(v.lastTogetherAt) ? Math.round(v.lastTogetherAt * 10) / 10 : 0
          }
        ])
      ),
      mailbox: this.neighborhood ? this.neighborhood.serializeMailbox() : { hasUnreadMail: false, latestMail: null }
    };
  },

  save() {
    if (typeof localStorage === 'undefined') return false;
    const key = this._getActiveSaveKey();
    let albumCopy = this.album.slice(0, 18);
    while (true) {
      try {
        const json = JSON.stringify(this._buildSavePayload(albumCopy));
        localStorage.setItem(key, json);
        return true;
      } catch {
        if (albumCopy.length > 0) {
          albumCopy = albumCopy.slice(0, albumCopy.length - 1);
          this.album = albumCopy;
          continue;
        }
        return false;
      }
    }
  },

  load() {
    if (typeof localStorage === 'undefined') return false;
    const key = this._getActiveSaveKey();
    let raw = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return false;
    }
    if (!raw) return false;

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return false;
    }
    if (!data || typeof data !== 'object') return false;

    this.time = typeof data.time === 'number' && Number.isFinite(data.time) ? data.time : 0;
    this.hour = typeof data.hour === 'number' && Number.isFinite(data.hour) ? ((data.hour % 24) + 24) % 24 : 10.5;
    this.timeMode = ['auto', 'morning', 'noon', 'dusk', 'night'].includes(data.timeMode) ? data.timeMode : 'auto';
    this.weather = WEATHERS.includes(data.weather) ? data.weather : 'sunny';
    this.weatherMode = data.weatherMode === 'auto' || WEATHERS.includes(data.weatherMode) ? data.weatherMode : 'auto';
    this._lightningTimer = randRange(9, 18);
    this.season = SEASONS.includes(data.season) ? data.season : 'spring';
    this.seasonMode = data.seasonMode === 'manual' ? 'manual' : 'auto';
    this._seasonTimer = 260;

    if (data.roomLights && typeof data.roomLights === 'object') {
      this.roomLights = {
        loft: typeof data.roomLights.loft === 'boolean' ? data.roomLights.loft : true,
        bedroom: typeof data.roomLights.bedroom === 'boolean' ? data.roomLights.bedroom : true,
        atelier: typeof data.roomLights.atelier === 'boolean' ? data.roomLights.atelier : true
      };
      this._roomLightsManualOff = {
        loft: !this.roomLights.loft,
        bedroom: !this.roomLights.bedroom,
        atelier: !this.roomLights.atelier
      };
    } else {
      this.roomLights = { loft: true, bedroom: true, atelier: true };
      this._roomLightsManualOff = { loft: false, bedroom: false, atelier: false };
    }
    this._lastLightPhase = (this.hour >= 19 || this.hour < 6) ? 'night' : 'day';

    this.coins = typeof data.coins === 'number' && Number.isFinite(data.coins) ? Math.max(0, Math.floor(data.coins)) : 120;
    this.bells = typeof data.bells === 'number' && Number.isFinite(data.bells) ? Math.max(0, Math.floor(data.bells)) : 5;

    const isStoryV2Save =
      typeof data.storyStarted === 'boolean' ||
      (typeof data.storyVersion === 'number' && Number.isFinite(data.storyVersion) && data.storyVersion >= 2);

    if (isStoryV2Save) {
      this.storyStarted = Boolean(data.storyStarted);
      this.onboardingStepIndex =
        typeof data.onboardingStepIndex === 'number' && Number.isFinite(data.onboardingStepIndex)
          ? clamp(Math.floor(data.onboardingStepIndex), 0, ONBOARDING_STEPS.length)
          : data.onboardingActive === false
            ? ONBOARDING_STEPS.length
            : 0;
      this.onboardingActive =
        typeof data.onboardingActive === 'boolean'
          ? data.onboardingActive && this.onboardingStepIndex < ONBOARDING_STEPS.length
          : this.onboardingStepIndex < ONBOARDING_STEPS.length;
      this.completedChapters = new Set(
        Array.isArray(data.completedChapters)
          ? data.completedChapters.filter((id) => STORY_CHAPTER_MAP.has(id))
          : []
      );
      if (Array.isArray(data.unlockedRooms)) {
        this.unlockedRooms = new Set(data.unlockedRooms.filter((r) => Boolean(ROOMS[r])));
      } else {
        this.unlockedRooms = new Set(['living']);
      }
      this.unlockedRooms.add('living');
    } else {
      // Abwärtskompatible Legacy-Save-Migration: bestehende Spielstände starten sofort ohne Intro mit allen alten Räumen!
      this.storyStarted = true;
      this.onboardingActive = false;
      this.onboardingStepIndex = ONBOARDING_STEPS.length;
      this.completedChapters = new Set();
      if (Array.isArray(data.unlockedRooms)) {
        this.unlockedRooms = new Set(data.unlockedRooms.filter((r) => Boolean(ROOMS[r])));
      } else {
        this.unlockedRooms = new Set(['living', 'kitchen', 'garden']);
      }
      this.unlockedRooms.add('living');
      this.unlockedRooms.add('kitchen');
      this.unlockedRooms.add('garden');
    }

    this.gardenUpgraded = Boolean(data.gardenUpgraded);
    this.tvOn = typeof data.tvOn === 'boolean' ? data.tvOn : true;
    this.litterDirt =
      typeof data.litterDirt === 'number' && Number.isFinite(data.litterDirt)
        ? clamp(data.litterDirt, 0, 1)
        : 0;
    this.machines = {};
    for (const m of SMART_MACHINES) {
      const savedLvl = data.machines && typeof data.machines[m.id] === 'number' && Number.isFinite(data.machines[m.id])
        ? clamp(Math.floor(data.machines[m.id]), 0, 3)
        : 0;
      this.machines[m.id] = savedLvl;
    }
    this._machineCooldowns = {};
    this.roboVacState = {
      active: (this.machines.roboVac || 0) > 0,
      room: 'kitchen',
      x: 1.15,
      z: 0.65,
      yaw: 0,
      targetX: 1.15,
      targetZ: 0.65,
      cleaning: false,
      riderPetId: null,
      rideUntil: 0,
      _waitTimer: 0
    };
    this.ball = {
      active: false,
      x: 12.5,
      y: 0,
      z: 0.5,
      room: 'garden',
      launchedAt: -99,
      until: 0
    };
    this._elevatedOccupants = new Map();
    this._loftAttractionOccupants = new Map();
    this._secondFloorAttractionOccupants = new Map();
    this._lastLoftVisitAt = -60;
    this._lastSecondFloorVisitAt = -60;

    if (data.bowls && typeof data.bowls === 'object') {
      this.bowls = {
        food: clamp(typeof data.bowls.food === 'number' ? data.bowls.food : 0.85, 0, 1),
        water: clamp(typeof data.bowls.water === 'number' ? data.bowls.water : 0.9, 0, 1),
        max: 1.0
      };
    }

    if (Array.isArray(data.ownedAccessories)) {
      this.ownedAccessories = new Set(
        data.ownedAccessories.filter((id) => PET_ACCESSORY_MAP.has(id) || SHOP_ITEM_MAP.has(id))
      );
      this.inventory.ownedAccessories = this.ownedAccessories;
    }

    if (Array.isArray(data.ownedRoomStyles)) {
      this.ownedRoomStyles = new Set([
        'classic',
        ...data.ownedRoomStyles.filter((id) => ROOM_STYLE_MAP.has(id))
      ]);
    } else {
      this.ownedRoomStyles = new Set(['classic']);
    }
    this.inventory.ownedRoomStyles = this.ownedRoomStyles;
    if (data.shopDeliveryCooldowns && this.neighborhood?.importShopCooldowns) {
      this.neighborhood.importShopCooldowns(data.shopDeliveryCooldowns);
    }

    if (data.roomStyles && typeof data.roomStyles === 'object') {
      const cleanStyles = {};
      for (const [rId, sId] of Object.entries(data.roomStyles)) {
        if (ROOMS[rId] && ROOM_STYLE_MAP.has(sId)) {
          cleanStyles[rId] = sId;
        }
      }
      this.roomStyles = cleanStyles;
    } else {
      this.roomStyles = {};
    }

    this.spawnedStarterUids = new Set(
      Array.isArray(data.spawnedStarterUids)
        ? data.spawnedStarterUids.filter((id) => typeof id === 'string' && id)
        : []
    );
    const hasMigratedV27 = Boolean(data.starterFurnitureMigratedV27);

    if (Array.isArray(data.furniture) && (hasMigratedV27 || data.furniture.length > 0)) {
      const loftUnlocked = this.unlockedRooms.has('loft');
      this.furniture = [];
      for (const f of data.furniture) {
        if (!f || !SHOP_ITEM_MAP.has(f.itemId)) continue;
        let fRoom = f.room;
        let fx = f.x;
        let fz = f.z;
        // Migration bestehender Savegames: `init-scratch` zieht automatisch ins 1. OG (`loft`, -6.85, -1.45),
        // sobald `loft` freigeschaltet ist — und wartet ansonsten sicher in `living` (-3.85, -1.65)!
        if (f.uid === 'init-scratch') {
          if (loftUnlocked && fRoom === 'living') {
            fRoom = 'loft';
            fx = -6.85;
            fz = -1.45;
          } else if (!loftUnlocked && fRoom === 'loft') {
            fRoom = 'living';
            fx = -3.85;
            fz = -1.65;
          } else if (
            fRoom === 'living' &&
            Number.isFinite(fx) &&
            Number.isFinite(fz) &&
            fx > -3.5 &&
            fz < -1.1
          ) {
            fx = -3.85;
            fz = -1.65;
          }
        }
        // Migration alter Savegames: Garten-Sonnenliege aus der Teich-Engstelle (11.4, -1.7) frei auf (9.4, -1.95) rücken
        if (
          f.uid === 'init-garden-liege' &&
          fRoom === 'garden' &&
          Number.isFinite(fx) &&
          Number.isFinite(fz) &&
          fx > 10.4 &&
          fz < -0.6
        ) {
          fx = 9.4;
          fz = -1.95;
        }
        if (!this.unlockedRooms.has(fRoom)) continue;
        // Auto-Rettung: Möbel, die versehentlich eine Treppe oder Tür blockieren, sanft 1 Schritt beiseite rücken!
        const pos = this._nudgeFurnitureOutOfKeepClear(fRoom, fx, fz, f.itemId, f.uid);
        const restoredFurn = {
          uid: f.uid || uid('furn'),
          itemId: f.itemId,
          room: fRoom,
          x: pos.x,
          z: pos.z,
          rot: Number.isFinite(f.rot) ? f.rot : 0,
          occupant: null
        };
        this.furniture.push(restoredFurn);
        if (INITIAL_FURNITURE_MAP.has(restoredFurn.uid)) {
          this.spawnedStarterUids.add(restoredFurn.uid);
        }
      }
    }

    // Verlustfreie Save-Migration V27: einmalig die 8 neuen dynamischen Start-Möbel für bereits freigeschaltete Räume ergänzen
    // und die 6 bestehenden Start-UIDs markieren, damit bereits eingelagerte/verkaufte alte Start-Möbel dauerhaft wegbleiben!
    if (!hasMigratedV27) {
      for (const legacyUid of LEGACY_STARTER_FURNITURE_UIDS) {
        const legacyDef = INITIAL_FURNITURE_MAP.get(legacyUid);
        if (!legacyDef || this.unlockedRooms.has(legacyDef.room)) {
          this.spawnedStarterUids.add(legacyUid);
        }
      }
      for (const newUid of NEW_STARTER_FURNITURE_UIDS_V27) {
        const def = INITIAL_FURNITURE_MAP.get(newUid);
        if (!def || !this.unlockedRooms.has(def.room)) continue;
        if (this.furniture.some((f) => f.uid === newUid)) {
          this.spawnedStarterUids.add(newUid);
          continue;
        }
        const pos = this.isFurnitureSpotClear(def.room, def.x, def.z, def.itemId, def.uid).ok
          ? { x: def.x, z: def.z }
          : this._nudgeFurnitureOutOfKeepClear(def.room, def.x, def.z, def.itemId, def.uid);
        this.furniture.push({
          uid: def.uid,
          itemId: def.itemId,
          room: def.room,
          x: pos.x,
          z: pos.z,
          rot: def.rot || 0,
          occupant: null
        });
        this.spawnedStarterUids.add(newUid);
      }
    }
    this._starterFurnitureMigratedV27 = true;

    // Kostenloses Möbel-Lager sauber wiederherstellen
    this.furnitureStorage = {};
    if (data.furnitureStorage && typeof data.furnitureStorage === 'object') {
      for (const [itemId, rawCount] of Object.entries(data.furnitureStorage)) {
        const item = SHOP_ITEM_MAP.get(itemId);
        const cnt = Math.floor(Number(rawCount));
        if (item && item.category === 'furniture' && Number.isFinite(cnt) && cnt > 0) {
          this.furnitureStorage[itemId] = cnt;
        }
      }
    }

    if (Array.isArray(data.pets) && data.pets.length > 0) {
      const restoredPets = [];
      data.pets.forEach((sp, idx) => {
        const def =
          (isStoryV2Save ? STARTER_CHOICE_MAP.get(sp.id) : null) ||
          STARTER_MAP.get(sp.id) ||
          ADOPTION_MAP.get(sp.id) ||
          STARTER_CHOICE_MAP.get(sp.id);
        if (def) {
          restoredPets.push(this._createPetInstance(def, sp, idx));
        }
      });
      if (restoredPets.length > 0) {
        this.pets = restoredPets;
      }
    }

    if (Array.isArray(data.treasures)) {
      this.treasures = data.treasures
        .filter((t) => t && this.unlockedRooms.has(t.room))
        .slice(0, 8)
        .map((t) => ({
          id: t.id || uid('tr'),
          x: t.x,
          y: ROOMS[t.room].floorY,
          z: t.z,
          room: t.room,
          coins: Math.max(5, Math.floor(t.coins || 15)),
          kind: ['coin', 'clover', 'gift'].includes(t.kind) ? t.kind : 'coin',
          bornAt: typeof t.bornAt === 'number' ? t.bornAt : this.time
        }));
    }

    const savedCarryMap = new Map(
      Array.isArray(data.carryItems)
        ? data.carryItems.filter((ci) => ci && typeof ci.id === 'string').map((ci) => [ci.id, ci])
        : []
    );
    this.carryItems = CARRY_ITEMS
      .filter((item) => {
        const saved = savedCarryMap.get(item.id);
        const roomId = saved && this.unlockedRooms.has(saved.room) ? saved.room : item.room;
        return this.unlockedRooms.has(roomId);
      })
      .map((item) => this._buildCarryItem(item, savedCarryMap.get(item.id) || null));
    this.carriedPetId = null;
    this.bubbleMachineActive = false;
    this._bubbleMachineUntil = 0;

    if (Array.isArray(data.mischiefProps)) {
      this.mischiefProps = data.mischiefProps
        .filter((p) => p && VALID_MISCHIEF_PROP_KINDS.has(p.kind) && this.unlockedRooms.has(p.room))
        .slice(0, MISCHIEF_PROP_MAX_TOTAL)
        .map((p) => ({
          id:
            p.id ||
            uid(
              p.kind === 'glass'
                ? 'glass'
                : p.kind === 'kibbleMess'
                  ? 'kibble'
                  : p.kind === 'mudPrints'
                    ? 'mud'
                    : 'hole'
            ),
          kind: p.kind,
          room: p.room,
          x: Number.isFinite(p.x) ? p.x : 0,
          y: Number.isFinite(p.y) ? p.y : 0,
          z: Number.isFinite(p.z) ? p.z : 0,
          rot: Number.isFinite(p.rot) ? p.rot : 0,
          spotId: p.spotId || null,
          knocked: p.knocked !== false,
          createdAt: typeof p.createdAt === 'number' ? p.createdAt : this.time
        }));
    } else {
      this.mischiefProps = [];
    }
    this._globalMischiefCooldownUntil = 0;

    this._questCursor = typeof data.questCursor === 'number' ? data.questCursor : 0;
    if (Array.isArray(data.activeQuests)) {
      const tplMap = new Map(QUEST_TEMPLATES.map((q) => [q.id, q]));
      this.activeQuests = data.activeQuests
        .map((sq) => {
          const tpl = tplMap.get(sq.id);
          if (!tpl) return null;
          const progress = clamp(Number(sq.progress) || 0, 0, tpl.target);
          return {
            ...tpl,
            progress,
            completed: Boolean(sq.completed) || progress >= tpl.target
          };
        })
        .filter(Boolean)
        .slice(0, 3);
    }
    this._refillActiveQuests();

    if (Array.isArray(data.journal)) {
      this.journal = data.journal.slice(0, 25);
    }
    if (Array.isArray(data.album)) {
      this.album = data.album.slice(0, 18);
    }
    if (Array.isArray(data.unlockedMoments)) {
      this.unlockedMoments = new Set(data.unlockedMoments.filter((id) => MOMENT_BADGE_MAP.has(id)));
    } else {
      this.unlockedMoments = new Set();
    }

    if (Array.isArray(data.unlockedStickers)) {
      this.unlockedStickers = new Set(data.unlockedStickers.filter((id) => STICKER_MAP.has(id)));
    } else {
      this.unlockedStickers = new Set();
    }

    this.seenSeasons = new Set(
      Array.isArray(data.seenSeasons) ? data.seenSeasons.filter((s) => SEASONS.includes(s)) : []
    );
    this.seenSeasons.add(this.season);

    this.relationships = {};
    if (data.relationships && typeof data.relationships === 'object') {
      for (const [k, v] of Object.entries(data.relationships)) {
        if (typeof k === 'string' && k.includes('|') && v && typeof v === 'object') {
          this.relationships[k] = {
            score: Math.round(clamp(Number.isFinite(v.score) ? v.score : 20, 0, 100) * 10) / 10,
            interactions: typeof v.interactions === 'number' && Number.isFinite(v.interactions) ? Math.max(0, Math.floor(v.interactions)) : 0,
            lastTogetherAt: typeof v.lastTogetherAt === 'number' && Number.isFinite(v.lastTogetherAt) ? Math.max(0, v.lastTogetherAt) : 0
          };
        }
      }
    }
    this._initDefaultRelationships();

    this.activeHouseEvent = null;
    this._nextEventAt = this.time + 55;
    this._lastHouseEventId = null;
    this._lastTalentShowAt = -999;

    if (this.neighborhood && data.mailbox && typeof data.mailbox === 'object') {
      this.neighborhood.restoreMailbox(data.mailbox);
    }

    if (this.storyStarted && !this.onboardingActive && typeof data.savedAt === 'number' && Number.isFinite(data.savedAt)) {
      const elapsedMs = Date.now() - data.savedAt;
      if (elapsedMs > 2 * 60 * 1000) {
        this._generateAwayReport(elapsedMs);
      }
    }

    this._vetCheckAcc = 0;
    this._starterCheckupTriggered =
      this.time >= 45 ||
      this.pets.some((p) => (p.mind?.vetCheckups || 0) > 0 || p.mind?.condition === 'checkupDue');

    const inferredQuests =
      Math.max(0, Math.floor(this._questCursor || 0) - 3) +
      this.activeQuests.filter((q) => q.completed).length;
    this.completedQuestsCount =
      typeof data.completedQuestsCount === 'number' && Number.isFinite(data.completedQuestsCount)
        ? Math.max(0, Math.floor(data.completedQuestsCount))
        : inferredQuests;

    this.unlockedTracks = new Set(STARTER_TRACK_IDS);
    if (Array.isArray(data.unlockedTracks)) {
      for (const trackId of data.unlockedTracks) {
        if (typeof trackId === 'string' && trackId) {
          this.unlockedTracks.add(trackId);
        }
      }
    }
    this.musicMode = data.musicMode === 'single' ? 'single' : 'auto';
    this.activeTrackId =
      typeof data.activeTrackId === 'string' && this.unlockedTracks.has(data.activeTrackId)
        ? data.activeTrackId
        : 'pfoten_morgen';
    this.musicVolume =
      typeof data.musicVolume === 'number' && Number.isFinite(data.musicVolume)
        ? clamp(data.musicVolume, 0, 1)
        : 0.72;
    this.unseenTrackUnlocks = 0;
    this._lastMusicReactionAt = this.time - 20;
    this.checkMusicUnlocks({ silent: true });
    this.checkAllStickers({ silent: true });
    if (!isStoryV2Save) {
      this.checkStoryChapters({ silent: true });
    }

    // Versteckspiel, Foto-Aufträge & beanspruchte Haus-Stufen-Geschenke wiederherstellen
    this.activeHideAndSeek = null;
    this._nextHideAndSeekAt = this.time + 210;
    this.hideAndSeekFoundCount =
      typeof data.hideAndSeekFoundCount === 'number' && Number.isFinite(data.hideAndSeekFoundCount)
        ? Math.max(0, Math.floor(data.hideAndSeekFoundCount))
        : 0;
    this.completedPhotoCommissions =
      typeof data.completedPhotoCommissions === 'number' && Number.isFinite(data.completedPhotoCommissions)
        ? Math.max(0, Math.floor(data.completedPhotoCommissions))
        : 0;
    if (typeof data.activePhotoCommissionId === 'string' && PHOTO_COMMISSION_MAP.has(data.activePhotoCommissionId)) {
      this.activePhotoCommission = { ...PHOTO_COMMISSION_MAP.get(data.activePhotoCommissionId) };
    } else {
      this.activePhotoCommission = null;
    }
    this._ensurePhotoCommission();

    const loadedHouseLvl = this.getHouseProgress().level || 1;
    this._claimedHouseLevel =
      typeof data.claimedHouseLevel === 'number' && Number.isFinite(data.claimedHouseLevel)
        ? Math.max(1, Math.floor(data.claimedHouseLevel))
        : loadedHouseLvl;

    // Save-Schema v2 (Cloud- & Multi-Haus-fähig) mit 100 % verlustfreier v1-Migration
    const hasSchemaV2 =
      typeof data.saveSchemaVersion === 'number' &&
      Number.isFinite(data.saveSchemaVersion) &&
      data.saveSchemaVersion >= 2;

    this.unlockedHouses = new Set(['home']);
    if (Array.isArray(data.unlockedHouses)) {
      for (const hId of data.unlockedHouses) {
        if (typeof hId === 'string' && HOUSE_MAP.has(hId)) {
          this.unlockedHouses.add(hId);
        }
      }
    }

    const loadedHouseId =
      hasSchemaV2 && typeof data.currentHouseId === 'string' && HOUSE_MAP.has(data.currentHouseId)
        ? data.currentHouseId
        : 'home';
    this.currentHouseId = this.unlockedHouses.has(loadedHouseId) ? loadedHouseId : 'home';

    this.houseLayouts = {};
    if (data.houseLayouts && typeof data.houseLayouts === 'object') {
      for (const [hId, rawLayout] of Object.entries(data.houseLayouts)) {
        if (!HOUSE_MAP.has(hId) || !rawLayout || typeof rawLayout !== 'object') continue;
        const cleanFurniture = Array.isArray(rawLayout.furniture)
          ? rawLayout.furniture
              .filter((f) => f && SHOP_ITEM_MAP.has(f.itemId) && Boolean(ROOMS[f.room]))
              .map((f) => ({
                uid: f.uid || uid('furn'),
                itemId: f.itemId,
                room: f.room,
                x: Number.isFinite(f.x) ? f.x : (ROOMS[f.room]?.center?.x ?? 0),
                z: Number.isFinite(f.z) ? f.z : (ROOMS[f.room]?.center?.z ?? 0),
                rot: Number.isFinite(f.rot) ? f.rot : 0,
                occupant: null
              }))
          : [];
        const cleanRoomStyles = {};
        if (rawLayout.roomStyles && typeof rawLayout.roomStyles === 'object') {
          for (const [rId, sId] of Object.entries(rawLayout.roomStyles)) {
            if (ROOMS[rId] && ROOM_STYLE_MAP.has(sId)) {
              cleanRoomStyles[rId] = sId;
            }
          }
        }
        this.houseLayouts[hId] = {
          furniture: cleanFurniture,
          roomStyles: cleanRoomStyles
        };
      }
    }

    this.souvenirs = {};
    if (data.souvenirs && typeof data.souvenirs === 'object') {
      for (const [souvenirId, rawCount] of Object.entries(data.souvenirs)) {
        const cnt = Math.floor(Number(rawCount));
        if (SOUVENIR_MAP.has(souvenirId) && Number.isFinite(cnt) && cnt > 0) {
          this.souvenirs[souvenirId] = cnt;
        }
      }
    }

    this.outingStats = { totalOutings: 0, byLocation: {}, lastOutingAt: 0 };
    if (data.outingStats && typeof data.outingStats === 'object') {
      const total = Math.floor(Number(data.outingStats.totalOutings || 0));
      const lastAt = Math.floor(Number(data.outingStats.lastOutingAt || 0));
      const cleanByLoc = {};
      if (data.outingStats.byLocation && typeof data.outingStats.byLocation === 'object') {
        for (const [locId, rawVal] of Object.entries(data.outingStats.byLocation)) {
          const val = Math.floor(Number(rawVal));
          if (typeof locId === 'string' && locId && Number.isFinite(val) && val > 0) {
            cleanByLoc[locId] = val;
          }
        }
      }
      this.outingStats = {
        totalOutings: Number.isFinite(total) && total > 0 ? total : 0,
        byLocation: cleanByLoc,
        lastOutingAt: Number.isFinite(lastAt) && lastAt > 0 ? lastAt : 0
      };
    }

    this.outingMemories = [];
    if (Array.isArray(data.outingMemories)) {
      this.outingMemories = data.outingMemories
        .filter((m) => m && typeof m === 'object')
        .slice(0, 30)
        .map((m) => ({
          id: typeof m.id === 'string' && m.id ? m.id : uid('outing'),
          locationId: typeof m.locationId === 'string' ? m.locationId : 'bakery',
          petId: typeof m.petId === 'string' ? m.petId : null,
          petName: typeof m.petName === 'string' ? m.petName : 'Dein Tier',
          icon: typeof m.icon === 'string' ? m.icon : '🥐',
          title: typeof m.title === 'string' ? m.title : 'Ausflug',
          timestamp: typeof m.timestamp === 'number' && Number.isFinite(m.timestamp) ? Math.floor(m.timestamp) : 0
        }));
    }

    // Freunde-Besuche, Teilbarer Haus-Code, Tier-Freundschaften & Gästebuch wiederherstellen
    // (Alte Saves ohne houseProfile erhalten automatisch einen frischen PFOTE-XXXX-Haus-Code!)
    const savedProfile = data.houseProfile && typeof data.houseProfile === 'object' ? data.houseProfile : null;
    this.houseProfile = {
      houseCode:
        typeof savedProfile?.houseCode === 'string' && /^PFOTE-[A-Z0-9]{4,6}$/i.test(savedProfile.houseCode.trim())
          ? savedProfile.houseCode.trim().toUpperCase()
          : this._generateHouseCode(),
      houseName:
        typeof savedProfile?.houseName === 'string' && savedProfile.houseName.trim()
          ? savedProfile.houseName.trim().slice(0, 32)
          : 'Mein Pfoten-Haus'
    };

    this.customFriendHouses = [];
    if (Array.isArray(data.customFriendHouses)) {
      this.customFriendHouses = data.customFriendHouses
        .filter((fh) => fh && typeof fh === 'object' && typeof fh.id === 'string' && fh.id)
        .slice(0, 24)
        .map((fh) => ({
          id: fh.id,
          code: typeof fh.code === 'string' && fh.code ? fh.code.trim().toUpperCase().slice(0, 16) : 'PFOTE-0000',
          ownerName: typeof fh.ownerName === 'string' && fh.ownerName.trim() ? fh.ownerName.trim().slice(0, 24) : 'Freund',
          houseName: typeof fh.houseName === 'string' && fh.houseName.trim() ? fh.houseName.trim().slice(0, 32) : 'Freundes-Haus',
          icon: typeof fh.icon === 'string' && fh.icon ? fh.icon : '🏡',
          houseTheme: typeof fh.houseTheme === 'string' && HOUSE_MAP.has(fh.houseTheme) ? fh.houseTheme : 'home',
          accent: typeof fh.accent === 'string' && /^#[0-9a-f]{3,8}$/i.test(fh.accent) ? fh.accent : '#6b9be0',
          isCustom: true,
          hostPets: (Array.isArray(fh.hostPets) ? fh.hostPets : [])
            .slice(0, 4)
            .filter((hp) => hp && typeof hp === 'object')
            .map((hp, idx) => ({
              id: typeof hp.id === 'string' && hp.id ? hp.id : `host_${idx + 1}`,
              name: typeof hp.name === 'string' && hp.name.trim() ? hp.name.trim().slice(0, 18) : 'Flauschi',
              species: typeof hp.species === 'string' && SPECIES[hp.species] ? hp.species : 'cat',
              coat: typeof hp.coat === 'string' && /^#[0-9a-f]{3,8}$/i.test(hp.coat) ? hp.coat : '#f3a148',
              coat2: typeof hp.coat2 === 'string' && /^#[0-9a-f]{3,8}$/i.test(hp.coat2) ? hp.coat2 : '#ffffff',
              earInner: typeof hp.earInner === 'string' && /^#[0-9a-f]{3,8}$/i.test(hp.earInner) ? hp.earInner : '#f4a4b8',
              accessory:
                typeof hp.accessory === 'string' && (PET_ACCESSORY_MAP.has(hp.accessory) || SHOP_ITEM_MAP.has(hp.accessory))
                  ? hp.accessory
                  : null
            }))
        }));
    }

    this.petFriendships = {};
    if (data.petFriendships && typeof data.petFriendships === 'object') {
      for (const [fId, fs] of Object.entries(data.petFriendships)) {
        if (typeof fId !== 'string' || !fId || !fs || typeof fs !== 'object') continue;
        this.petFriendships[fId] = {
          level: clamp(Math.floor(Number(fs.level) || 1), 1, 3),
          visits: Math.max(0, Math.floor(Number(fs.visits) || 0)),
          lastVisitedAt:
            typeof fs.lastVisitedAt === 'number' && Number.isFinite(fs.lastVisitedAt)
              ? Math.max(0, Math.floor(fs.lastVisitedAt))
              : 0,
          hostPetName: typeof fs.hostPetName === 'string' ? fs.hostPetName.slice(0, 24) : null,
          guestPetName: typeof fs.guestPetName === 'string' ? fs.guestPetName.slice(0, 24) : null
        };
      }
    }

    this.guestbookEntries = [];
    if (Array.isArray(data.guestbookEntries)) {
      this.guestbookEntries = data.guestbookEntries
        .filter((e) => e && typeof e === 'object')
        .slice(0, 30)
        .map((e) => ({
          id: typeof e.id === 'string' && e.id ? e.id : uid('gb'),
          friendId: typeof e.friendId === 'string' ? e.friendId : '',
          friendName: typeof e.friendName === 'string' ? e.friendName.slice(0, 24) : 'Freund',
          ownerName: typeof e.ownerName === 'string' ? e.ownerName.slice(0, 24) : (typeof e.friendName === 'string' ? e.friendName.slice(0, 24) : 'Freund'),
          houseName: typeof e.houseName === 'string' ? e.houseName.slice(0, 32) : 'Freundes-Haus',
          petId: typeof e.petId === 'string' ? e.petId : null,
          petName: typeof e.petName === 'string' ? e.petName.slice(0, 24) : 'Dein Tier',
          hostPetName: typeof e.hostPetName === 'string' ? e.hostPetName.slice(0, 24) : null,
          stickerId: typeof e.stickerId === 'string' && GUESTBOOK_STICKER_MAP.has(e.stickerId) ? e.stickerId : null,
          stickerIcon: typeof e.stickerIcon === 'string' && e.stickerIcon ? e.stickerIcon : '🤝',
          stickerText: typeof e.stickerText === 'string' && e.stickerText ? e.stickerText.slice(0, 80) : 'Was für ein schöner Besuch!',
          wateredFlowers: Boolean(e.wateredFlowers),
          leftTreat: Boolean(e.leftTreat),
          timestamp: typeof e.timestamp === 'number' && Number.isFinite(e.timestamp) ? Math.floor(e.timestamp) : 0
        }));
    }

    // Ephemerer Ausflugs-Zustand startet beim Laden immer sauber im Zuhause
    this.activeOuting = null;
    this.homeNeedsPaused = false;

    this.emit('stateChanged', { reason: 'loaded' });
    return true;
  },

  _generateAwayReport(elapsedMs) {
    const minutesAway = Math.max(2, Math.round(elapsedMs / 60000));
    const bonusCoins = 0;
    const highlights = [];

    const factor = clamp(minutesAway / 60, 0.1, 1.0);
    if (this.unlockedRooms.has('kitchen')) {
      this.bowls.food = clamp(this.bowls.food - 0.12 * factor, 0.35, 1.0);
      this.bowls.water = clamp(this.bowls.water - 0.1 * factor, 0.4, 1.0);
    }

    for (const pet of this.pets) {
      pet.mind.energy = clamp(pet.mind.energy + 0.18 * factor, 0.45, 0.95);
      pet.mind.hunger = clamp(pet.mind.hunger + 0.1 * factor, 0.15, 0.58);
      pet.mind.thirst = clamp(pet.mind.thirst + 0.08 * factor, 0.12, 0.55);
      pet.mind.play = clamp(pet.mind.play + 0.14 * factor, 0.35, 0.92);
    }

    const boxPet = this.pets.find((p) => p.mind.hasQuirk('boxKing')) || this.pets[0];
    if (boxPet) {
      highlights.push(`📦 ${boxPet.name} hat ausgiebig im Pappkarton geschlummert.`);
    }

    const digPet = this.pets.find((p) => p.mind.hasQuirk('treasureDigger')) || this.pets[this.pets.length - 1];
    if (digPet && digPet.id !== boxPet?.id) {
      highlights.push(`🌿 ${digPet.name} freut sich schon auf eine Runde Spielen mit dir!`);
    }

    if (this.pets.length >= 2) {
      const a = this.pets[0];
      const b = this.pets[1];
      a.mind.befriend(b.id, 0.08);
      b.mind.befriend(a.id, 0.08);
      highlights.push(`💕 ${a.name} und ${b.name} haben gemeinsam ein gemütliches Nickerchen gehalten.`);
    }

    if (this.unlockedRooms.has('garden') && this.treasures.length < 2) {
      this._spawnTreasureAt('garden', 10.8 + randRange(-1.2, 1.6), 1.6 + randRange(-0.8, 0.8), 'coin', 8, true);
    }

    this.awayReport = {
      minutesAway,
      highlights: highlights.slice(0, 3),
      bonusCoins
    };
    this._addJournal('🌟', `Willkommen zurück nach ${minutesAway} Min. Pause – deine Tiere freuen sich auf dich!`);
  },

  resetSave() {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(this._getActiveSaveKey());
      } catch {
        // ignore
      }
    }
    this._initDefaultState();
    this.emit('stateChanged', { reason: 'reset' });
    return true;
  }
};
