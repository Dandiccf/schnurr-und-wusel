// Onboarding, Story-Kapitel, Musik-Unlocks, Smart-Maschinen, Haus-Fortschritt, Raum-Unlocks & Sticker
import {
  ROOMS,
  GARDEN_UPGRADE,
  SPECIES,
  MOMENT_BADGES,
  HOUSE_LEVELS,
  SMART_MACHINES,
  STICKERS,
  TOOLS,
  ONBOARDING_STEPS,
  STORY_CHAPTERS
} from '../../data/catalog.js?v=29';
import { VET_CONDITIONS } from '../petMind.js?v=29';
import { getFloorHeightAt, getPointStaticClearance } from '../navGraph.js?v=29';
import {
  HOUSE_LEVEL_GIFTS,
  BOWL_POSITIONS,
  ROOM_OPEN_CENTERS,
  SHOP_ITEM_MAP,
  MOMENT_BADGE_MAP,
  SMART_MACHINE_MAP,
  STICKER_MAP,
  PET_ACCESSORY_MAP,
  ROOM_STYLE_MAP,
  STARTER_TRACK_IDS,
  getMusicTrackCatalog,
  clamp,
  randRange,
  pickRandom,
  lerpAngle,
  distXZ,
  uid
} from '../simShared.js?v=29';

export const simProgressMethods = {
  // ---------------------------------------------------------------------------
  // Geführtes 5-Schritte-Onboarding, Progressive Werkzeuge & 6 Story-Kapitel
  // ---------------------------------------------------------------------------

  _isOnboardingProtected() {
    return !this.storyStarted || this.onboardingActive || !this.unlockedRooms.has('kitchen');
  },

  _advanceOnboardingIfMatches(stepId) {
    if (!this.storyStarted || !this.onboardingActive) return false;
    const idx = clamp(Math.floor(this.onboardingStepIndex || 0), 0, ONBOARDING_STEPS.length);
    const currentStep = ONBOARDING_STEPS[idx];
    if (!currentStep || currentStep.id !== stepId) return false;

    const rewardCoins = currentStep.rewardCoins || 0;
    const rewardBells = currentStep.rewardBells || 0;
    this.coins += rewardCoins;
    this.bells += rewardBells;
    this.onboardingStepIndex = idx + 1;

    const completedAll = this.onboardingStepIndex >= ONBOARDING_STEPS.length;
    if (completedAll) {
      this.onboardingActive = false;
    }
    const nextStep = completedAll ? null : (ONBOARDING_STEPS[this.onboardingStepIndex] || null);

    if (rewardCoins > 0 || rewardBells > 0) {
      this.emit('coinGain', {
        amount: rewardCoins,
        bells: rewardBells,
        reason: `Schritt ${currentStep.step}: ${currentStep.title}`
      });
    }

    this._addJournal(
      currentStep.icon || '✨',
      completedAll
        ? `Einzug abgeschlossen! ${currentStep.title} (+${rewardCoins} 🪙${rewardBells > 0 ? ` +${rewardBells} 🔔` : ''})`
        : `Schritt ${currentStep.step}/${ONBOARDING_STEPS.length} geschafft: ${currentStep.title} (+${rewardCoins} 🪙${rewardBells > 0 ? ` +${rewardBells} 🔔` : ''})`
    );

    this.emit('onboardingStepDone', {
      step: currentStep,
      nextStep,
      completedAll,
      stepIndex: this.onboardingStepIndex
    });

    this.checkStoryChapters();
    this.emit('stateChanged', {
      reason: 'onboardingStepDone',
      stepId,
      stepIndex: this.onboardingStepIndex,
      completedAll
    });
    this.save();
    return true;
  },

  getOnboardingState() {
    const totalSteps = ONBOARDING_STEPS.length;
    const idx = clamp(Math.floor(this.onboardingStepIndex || 0), 0, totalSteps);
    const active = Boolean(this.onboardingActive && idx < totalSteps);
    const currentStep = active ? (ONBOARDING_STEPS[idx] || null) : null;
    return {
      active,
      needsIntro: !this.storyStarted,
      stepIndex: idx,
      totalSteps,
      currentStep,
      steps: ONBOARDING_STEPS
    };
  },

  getUnlockedToolIds() {
    const allIds = TOOLS.map((t) => t.id);
    if (!this.onboardingActive) {
      return allIds;
    }
    if (!this.unlockedRooms.has('kitchen')) {
      return ['camera', 'pet', 'ribbon', 'ball'];
    }
    if (!this.unlockedRooms.has('garden')) {
      return ['camera', 'pet', 'ribbon', 'ball', 'treat', 'brush', 'laser'];
    }
    return allIds;
  },

  getStoryChapters() {
    const activeMachines = SMART_MACHINES.filter((m) => this.getMachineLevel(m.id) >= 1).length;
    const stickersCount = this.unlockedStickers ? this.unlockedStickers.size : 0;
    const completedQuests = Math.max(0, Math.floor(this.completedQuestsCount || 0));
    const visitedVet =
      this.pets.some(
        (p) => p.mind?.vaccinated || (p.mind?.vetCheckups || 0) >= 1 || (p.mind?.lastVetAt || 0) > 0
      ) || Boolean(this.unlockedStickers?.has('dr_sonnenschein'));
    const bestTalentStars = this.pets.reduce((mx, p) => Math.max(mx, p.mind?.talentShowBestStars || 0), 0);
    const anyTalentShow = bestTalentStars >= 1;
    const talentShow3Stars = bestTalentStars >= 3 || Boolean(this.unlockedStickers?.has('talent_winner'));
    const bubbleOrPavilion = Boolean(
      this.gardenUpgraded || this.bubbleMachineActive || this.unlockedStickers?.has('bubble_hunter')
    );

    const tasksByChapter = {
      ch1_move_in: [
        { label: 'Einzugs-Onboarding abschließen', done: Boolean(this.storyStarted && !this.onboardingActive) },
        { label: 'Küche & Futterbar öffnen', done: this.unlockedRooms.has('kitchen') },
        { label: 'Sonnengarten öffnen', done: this.unlockedRooms.has('garden') }
      ],
      ch2_new_friends: [
        { label: 'Ein 2. Haustier adoptieren', done: this.pets.length >= 2, progressText: `${Math.min(this.pets.length, 2)}/2` },
        { label: 'Mind. 1 Wusel-Wunsch erledigen', done: completedQuests >= 1, progressText: `${Math.min(completedQuests, 1)}/1` },
        { label: 'Dr. Sonnenschein besuchen', done: visitedVet }
      ],
      ch3_loft_adventure: [
        { label: 'Kuschel-Dachboden freischalten', done: this.unlockedRooms.has('loft') },
        { label: '1 Smart-Helfer-Maschine bauen', done: activeMachines >= 1, progressText: `${Math.min(activeMachines, 1)}/1` },
        { label: 'Bei der Talent-Show auftreten', done: anyTalentShow }
      ],
      ch4_dream_floor: [
        { label: 'Traum-Schlafzimmer (2. Stock) öffnen', done: this.unlockedRooms.has('bedroom') },
        { label: '5 Entdecker-Sticker sammeln', done: stickersCount >= 5, progressText: `${Math.min(stickersCount, 5)}/5` },
        { label: '2 Smart-Helfer-Maschinen nutzen', done: activeMachines >= 2, progressText: `${Math.min(activeMachines, 2)}/2` }
      ],
      ch5_bubble_atelier: [
        { label: 'Seifenblasen-Atelier (2. Stock) öffnen', done: this.unlockedRooms.has('atelier') },
        { label: 'Seifenblasen-Maschine starten oder Teich-Pavillon bauen', done: bubbleOrPavilion }
      ],
      ch6_paradise: [
        { label: '4 oder mehr Tiere im Haus', done: this.pets.length >= 4, progressText: `${Math.min(this.pets.length, 4)}/4` },
        { label: '3★+ in der Talent-Show holen', done: talentShow3Stars },
        { label: '10 Entdecker-Sticker sammeln', done: stickersCount >= 10, progressText: `${Math.min(stickersCount, 10)}/10` }
      ]
    };

    let assignedCurrent = false;
    return STORY_CHAPTERS.map((ch) => {
      const tasks = tasksByChapter[ch.id] || [];
      const doneCount = tasks.filter((t) => t.done).length;
      const totalTasks = tasks.length;
      const allTasksDone = totalTasks > 0 && doneCount >= totalTasks;
      const completed = Boolean(this.completedChapters?.has(ch.id));
      const isCurrent = !completed && !assignedCurrent;
      if (isCurrent) assignedCurrent = true;
      const progressPct = completed
        ? 100
        : totalTasks > 0
          ? Math.round((doneCount / totalTasks) * 100)
          : 0;

      return {
        ...ch,
        tasks,
        doneCount,
        totalTasks,
        progressPct,
        pct: progressPct,
        allTasksDone,
        completed,
        done: completed,
        active: isCurrent,
        isCurrent
      };
    });
  },

  checkStoryChapters({ silent = false } = {}) {
    if (!this.storyStarted || this._checkingChapters) return [];
    if (!this.completedChapters) this.completedChapters = new Set();

    this._checkingChapters = true;
    const newlyCompleted = [];
    try {
      const chapters = this.getStoryChapters();
      for (const ch of chapters) {
        if (!ch.allTasksDone || this.completedChapters.has(ch.id)) continue;
        this.completedChapters.add(ch.id);
        const nextChapter = STORY_CHAPTERS.find((c) => !this.completedChapters.has(c.id)) || null;
        newlyCompleted.push(ch.id);

        if (!silent) {
          const coins = ch.rewardCoins || 0;
          const bells = ch.rewardBells || 0;
          this.coins += coins;
          this.bells += bells;
          if (coins > 0 || bells > 0) {
            this.emit('coinGain', {
              amount: coins,
              bells,
              reason: `${ch.title} abgeschlossen!`
            });
          }
          this._addJournal(
            ch.icon || '📖',
            `${ch.title} abgeschlossen!${coins > 0 || bells > 0 ? ` (+${coins} 🪙${bells > 0 ? ` +${bells} 🔔` : ''})` : ''}`
          );
          this.emit('chapterCompleted', {
            chapter: { ...ch, completed: true, done: true, active: false, isCurrent: false, progressPct: 100, pct: 100 },
            nextChapter
          });
        }
      }

      if (newlyCompleted.length > 0 && !silent) {
        this.emit('stateChanged', { reason: 'chapterCompleted', completedIds: newlyCompleted });
        this.save();
      }
    } finally {
      this._checkingChapters = false;
    }

    return newlyCompleted;
  },

  // ---------------------------------------------------------------------------
  // Momente & Haus-Jukebox (Musik-Fortschritt, Freischaltungen & Tier-Reaktionen)
  // ---------------------------------------------------------------------------

  unlockMoment(momentId) {
    const moment = MOMENT_BADGE_MAP.get(momentId);
    if (!moment || this.unlockedMoments.has(momentId)) {
      return { ok: false, alreadyUnlocked: this.unlockedMoments.has(momentId) };
    }
    this.unlockedMoments.add(momentId);
    const coins = moment.rewardCoins || 0;
    const bells = moment.rewardBells || 0;
    this.coins += coins;
    this.bells += bells;
    this._addJournal('🏆', `Neuer Wusel-Moment entdeckt: ${moment.icon} ${moment.name}!`);
    this.emit('momentUnlocked', {
      momentId,
      moment,
      coins,
      bells,
      totalUnlocked: this.unlockedMoments.size,
      total: MOMENT_BADGES.length
    });
    this.emit('stateChanged', { reason: 'momentUnlocked', momentId });
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.save();
    return { ok: true, moment, coins, bells };
  },

  _getTrackRule(track) {
    return track?.unlock || track?.unlockRule || { type: 'starter' };
  },

  getTrackProgress(trackOrId) {
    const tracks = getMusicTrackCatalog();
    const track = typeof trackOrId === 'string'
      ? tracks.find((t) => t.id === trackOrId) || { id: trackOrId, unlock: { type: 'starter' } }
      : trackOrId;
    if (!track || !track.id) {
      return { unlocked: false, current: 0, target: 1, label: '' };
    }

    const alreadyUnlocked = this.unlockedTracks instanceof Set && this.unlockedTracks.has(track.id);
    const rule = this._getTrackRule(track);
    const type = rule?.type || 'starter';

    if (type === 'starter') {
      return { unlocked: true, current: 1, target: 1, label: 'Start-Stück' };
    }

    if (type === 'quests') {
      const target = Math.max(1, Number(rule.target) || 1);
      const count = Math.max(0, Math.floor(this.completedQuestsCount || 0));
      const reached = count >= target;
      const shown = Math.min(count, target);
      return {
        unlocked: alreadyUnlocked || reached,
        current: shown,
        target,
        label: `${shown} / ${target} ${target === 1 ? 'Aufgabe' : 'Aufgaben'}`
      };
    }

    if (type === 'bondLevel') {
      const target = Math.max(2, Number(rule.target) || 2);
      let maxLevel = 1;
      for (const pet of this.pets) {
        const lvl = pet?.mind?.bondLevel ?? (1 + Math.floor((pet?.mind?.bond || 0) / 15));
        if (lvl > maxLevel) maxLevel = lvl;
      }
      const reached = maxLevel >= target;
      const shown = Math.min(maxLevel, target);
      return {
        unlocked: alreadyUnlocked || reached,
        current: shown,
        target,
        label: `Bindung Lv. ${shown} / ${target}`
      };
    }

    if (type === 'pets') {
      const target = Math.max(1, Number(rule.target) || 4);
      const count = this.pets.length;
      const reached = count >= target;
      const shown = Math.min(count, target);
      return {
        unlocked: alreadyUnlocked || reached,
        current: shown,
        target,
        label: `${shown} / ${target} Tiere`
      };
    }

    if (type === 'furniture') {
      const target = Math.max(1, Number(rule.target) || 8);
      const count = this.furniture.length;
      const reached = count >= target;
      const shown = Math.min(count, target);
      return {
        unlocked: alreadyUnlocked || reached,
        current: shown,
        target,
        label: `${shown} / ${target} Möbel`
      };
    }

    if (type === 'loftOrVet') {
      const target = Math.max(1, Number(rule.target) || 1);
      const hasLoft = this.unlockedRooms instanceof Set && this.unlockedRooms.has('loft');
      const hasVet = this.pets.some((p) => (p?.mind?.vetCheckups || 0) >= 1 || Boolean(p?.mind?.vaccinated));
      const reached = hasLoft || hasVet;
      return {
        unlocked: alreadyUnlocked || reached,
        current: reached ? target : 0,
        target,
        label: reached
          ? (hasLoft ? 'Dachboden offen' : 'Tierarzt-Besuch erledigt')
          : 'Dachboden oder Tierarzt'
      };
    }

    if (type === 'momentsOrPets') {
      const targetMoments = Math.max(1, Number(rule.targetMoments) || 3);
      const targetPets = Math.max(1, Number(rule.targetPets) || 5);
      const moments = this.unlockedMoments instanceof Set ? this.unlockedMoments.size : 0;
      const petsCount = this.pets.length;
      const reached = moments >= targetMoments || petsCount >= targetPets;
      return {
        unlocked: alreadyUnlocked || reached,
        current: reached ? targetMoments : Math.min(moments, targetMoments),
        target: targetMoments,
        label: `${Math.min(moments, targetMoments)}/${targetMoments} Momente oder ${Math.min(petsCount, targetPets)}/${targetPets} Tiere`
      };
    }

    return {
      unlocked: alreadyUnlocked,
      current: alreadyUnlocked ? 1 : 0,
      target: 1,
      label: alreadyUnlocked ? 'Freigeschaltet' : ''
    };
  },

  checkMusicUnlocks({ silent = false } = {}) {
    if (!(this.unlockedTracks instanceof Set)) {
      this.unlockedTracks = new Set(STARTER_TRACK_IDS);
    }
    for (const id of STARTER_TRACK_IDS) {
      this.unlockedTracks.add(id);
    }

    const tracks = getMusicTrackCatalog();
    if (!tracks.length) return [];

    const newlyUnlocked = [];
    for (const track of tracks) {
      if (!track || !track.id) continue;
      if (this.unlockedTracks.has(track.id)) continue;

      const prog = this.getTrackProgress(track);
      if (prog.unlocked) {
        this.unlockedTracks.add(track.id);
        newlyUnlocked.push(track);
        if (!silent) {
          this.unseenTrackUnlocks = (this.unseenTrackUnlocks || 0) + 1;
          const title = track.title || track.name || track.id;
          this._addJournal('🎶', `Neues Musikstück freigeschaltet: „${title}“!`);
          this.emit('musicUnlocked', {
            track,
            unlockedCount: this.unlockedTracks.size,
            totalCount: tracks.length
          });
        }
      }
    }

    if (newlyUnlocked.length > 0 && !silent) {
      this.emit('stateChanged', { reason: 'musicUnlocked', tracks: newlyUnlocked });
      this.save();
    }
    return newlyUnlocked;
  },

  markMusicUnlocksSeen() {
    this.unseenTrackUnlocks = 0;
  },

  setMusicSelection(trackId, mode) {
    if (typeof trackId === 'string' && trackId) {
      const tracks = getMusicTrackCatalog();
      if (this.unlockedTracks.has(trackId) || tracks.length === 0) {
        this.activeTrackId = trackId;
      }
    }
    if (mode === 'auto' || mode === 'single') {
      this.musicMode = mode;
    }
    this.save();
    return {
      activeTrackId: this.activeTrackId,
      musicMode: this.musicMode
    };
  },

  setMusicVolume(v) {
    const num = Number(v);
    if (!Number.isFinite(num)) return this.musicVolume;
    this.musicVolume = clamp(Math.round(num * 100) / 100, 0, 1);
    this.save();
    return this.musicVolume;
  },

  notifyMusicTrackChanged(trackMeta) {
    if (!trackMeta) return false;
    if (this.time - (this._lastMusicReactionAt ?? -30) < 18) return false;

    const awakePets = this.pets.filter(
      (p) =>
        p &&
        p.state !== 'sleep' &&
        p.state !== 'stairs' &&
        p.state !== 'jump' &&
        !p.mischief &&
        !(p.playerRequest && p.playerRequest.until > this.time)
    );
    if (!awakePets.length) return false;

    const focusRoom = this._lastPlayerRoom || 'living';
    const preferred = awakePets.filter((p) => p.room === focusRoom || p.room === 'living');
    const pool = preferred.length ? preferred : awakePets;
    const pet = pickRandom(pool);
    if (!pet) return false;

    this._lastMusicReactionAt = this.time;

    const phrases =
      pet.species === 'cat'
        ? ['Schnurrt zur Melodie', 'Wippt im Takt!', 'Liebt diesen Groove!']
        : pet.species === 'bird'
          ? ['Zwitschert im Takt!', 'Singt leise mit!', 'Liebt diesen Groove!']
          : ['Wippt im Takt!', 'Liebt diesen Groove!', 'Oh, schöne Musik!'];

    this._setThought(pet, '🎵', pickRandom(phrases), 4.2);
    pet.mind.happiness = clamp(pet.mind.happiness + 0.04, 0.34, 1.0);
    this.emit('particles', { kind: 'note', x: pet.x, y: pet.y + 0.72, z: pet.z, count: 1 });
    return true;
  },

  // ---------------------------------------------------------------------------
  // Accessoires, Raum-Stile, Raum-Freischaltungen & Garten-Upgrade
  // ---------------------------------------------------------------------------

  buyAccessory(accessoryId) {
    const petAcc = PET_ACCESSORY_MAP.get(accessoryId);
    const shopAcc = SHOP_ITEM_MAP.get(accessoryId);
    const item = petAcc || (shopAcc && shopAcc.category === 'accessory' ? shopAcc : null);
    if (!item) {
      return { ok: false, reason: 'invalid_accessory', message: 'Unbekanntes Accessoire.' };
    }
    if (this.ownedAccessories.has(accessoryId)) {
      return { ok: false, reason: 'already_owned', message: `${item.name} gehört dir schon!` };
    }

    const requiredHouseLevel = Number.isFinite(item.minHouseLevel) ? item.minHouseLevel : 1;
    const currentHouseLevel = this.getHouseProgress().level;
    if (currentHouseLevel < requiredHouseLevel) {
      return {
        ok: false,
        reason: 'house_level_too_low',
        requiredHouseLevel,
        currentHouseLevel,
        message: `Erst ab Hausstufe ${requiredHouseLevel} freischaltbar (aktuell Stufe ${currentHouseLevel})!`
      };
    }

    const currency = item.currency === 'bells' ? 'bells' : 'coins';
    if (currency === 'bells' && this.bells < item.price) {
      return { ok: false, reason: 'insufficient_bells', price: item.price, message: 'Nicht genug goldene Glöckchen!' };
    }
    if (currency === 'coins' && this.coins < item.price) {
      const missing = Math.max(1, Math.ceil(item.price - this.coins));
      return { ok: false, reason: 'insufficient_coins', price: item.price, missing, message: `Noch ${missing} Pfoten-Taler nötig!` };
    }

    if (currency === 'bells') this.bells -= item.price;
    else this.coins -= item.price;

    this.ownedAccessories.add(accessoryId);
    this._addJournal(item.icon || '👑', `Neues Accessoire gekauft: ${item.name}!`);
    this.emit('particles', { kind: 'sparkles', x: -5.5, y: 1.2, z: 0.5, count: 12, color: '#ffe07d' });
    this.emit('accessoryBought', { accessoryId, accessory: item });
    this.emit('stateChanged', { reason: 'accessoryBought', accessoryId });
    this.save();
    return { ok: true, itemId: accessoryId, accessory: item };
  },

  equipAccessory(petId, accessoryId) {
    const pet = this.getPetById(petId);
    if (!pet) return { ok: false, reason: 'pet_not_found' };

    if (!accessoryId) {
      pet.accessory = null;
      this.emit('petAccessoryChanged', { petId: pet.id, accessoryId: null });
      this.emit('stateChanged', { reason: 'accessoryEquipped', petId: pet.id, accessoryId: null });
      this.save();
      return { ok: true, pet, accessory: null, accessoryId: null };
    }

    if (!this.ownedAccessories.has(accessoryId)) {
      return { ok: false, reason: 'not_owned', message: 'Dieses Accessoire musst du erst freischalten!' };
    }

    const item = PET_ACCESSORY_MAP.get(accessoryId) || SHOP_ITEM_MAP.get(accessoryId);
    pet.accessory = accessoryId;
    this._setThought(pet, item?.icon || '✨', 'Steht mir fantastisch!', 4.5);
    this.emit('particles', { kind: 'sparkle', x: pet.x, y: pet.y + 0.55, z: pet.z, count: 10 });
    this.emit('petAccessoryChanged', { petId: pet.id, accessoryId: pet.accessory });
    this.emit('stateChanged', { reason: 'accessoryEquipped', petId: pet.id, accessoryId: pet.accessory });
    this.save();
    return { ok: true, pet, accessory: pet.accessory, accessoryId: pet.accessory };
  },

  buyRoomStyle(styleId) {
    const style = ROOM_STYLE_MAP.get(styleId);
    if (!style) {
      return { ok: false, reason: 'invalid_style', message: 'Unbekannter Zimmer-Stil.' };
    }
    if (!this.ownedRoomStyles) {
      this.ownedRoomStyles = new Set(['classic']);
    }
    if (this.ownedRoomStyles.has(styleId)) {
      return { ok: false, reason: 'already_owned', style, message: `Stil „${style.name}“ gehört dir schon!` };
    }
    const price = Number.isFinite(style.price) ? style.price : 0;
    if (this.coins < price) {
      const missing = Math.max(1, Math.ceil(price - this.coins));
      return {
        ok: false,
        reason: 'insufficient_coins',
        price,
        missing,
        message: `Noch ${missing} Pfoten-Taler für den Stil „${style.name}“ nötig!`
      };
    }

    this.coins -= price;
    this.ownedRoomStyles.add(styleId);
    this._addJournal(style.icon || '🎨', `Neuer Zimmer-Stil freigeschaltet: ${style.name}!`);
    this.emit('roomStyleBought', { styleId, style });
    this.emit('stateChanged', { reason: 'roomStyleBought', styleId });
    this.save();
    return { ok: true, styleId, style };
  },

  applyRoomStyle(roomId, styleId) {
    const room = ROOMS[roomId];
    if (!room) {
      return { ok: false, reason: 'unknown_room', message: 'Unbekannter Raum.' };
    }
    const style = ROOM_STYLE_MAP.get(styleId);
    if (!style) {
      return { ok: false, reason: 'invalid_style', message: 'Unbekannter Zimmer-Stil.' };
    }
    if (!this.ownedRoomStyles) {
      this.ownedRoomStyles = new Set(['classic']);
    }
    if (styleId !== 'classic' && !this.ownedRoomStyles.has(styleId)) {
      return { ok: false, reason: 'not_owned', message: `Kaufe zuerst den Stil „${style.name}“!` };
    }
    if (!this.roomStyles || typeof this.roomStyles !== 'object') {
      this.roomStyles = {};
    }
    this.roomStyles[roomId] = styleId;
    this._addJournal(style.icon || '🎨', `${room.name} erstrahlt jetzt im Stil „${style.name}“!`);
    this.emit('roomStyleChanged', { roomId, styleId, style });
    this.emit('stateChanged', { reason: 'roomStyleChanged', roomId, styleId });
    this.save();
    return { ok: true, roomId, styleId, style };
  },

  getRoomUnlockBlockReason(roomId) {
    const room = ROOMS[roomId];
    if (!room) {
      return { code: 'unknown_room', reason: 'unknown_room', message: 'Unbekannter Raum.' };
    }
    if (this.unlockedRooms.has(roomId)) {
      return { code: 'already_unlocked', reason: 'already_unlocked', message: `${room.name} ist bereits freigeschaltet.` };
    }
    const reqRoomId = room.requiresRoom || room.requiredRoom || null;
    const missingRoom = Boolean(reqRoomId && !this.unlockedRooms.has(reqRoomId));
    const requiredHouseLevel = Number.isFinite(room.minHouseLevel) ? room.minHouseLevel : 1;
    const currentHouseLevel = this.getHouseProgress().level;
    const lowHouseLevel = currentHouseLevel < requiredHouseLevel;

    if (missingRoom && lowHouseLevel) {
      const reqName = ROOMS[reqRoomId]?.name || reqRoomId;
      return {
        code: 'requires_room',
        reason: 'requires_room',
        requiresRoom: reqRoomId,
        requiredHouseLevel,
        currentHouseLevel,
        message: `Schalte zuerst ${reqName} frei & erreiche Hausstufe ${requiredHouseLevel}!`
      };
    }
    if (missingRoom) {
      const reqName = ROOMS[reqRoomId]?.name || reqRoomId;
      return {
        code: 'requires_room',
        reason: 'requires_room',
        requiresRoom: reqRoomId,
        message: `Schalte zuerst ${reqName} frei!`
      };
    }
    if (lowHouseLevel) {
      return {
        code: 'house_level_too_low',
        reason: 'house_level_too_low',
        requiredHouseLevel,
        currentHouseLevel,
        message: `Erreiche zuerst Hausstufe ${requiredHouseLevel} (aktuell Stufe ${currentHouseLevel})!`
      };
    }
    if (this.coins < room.unlockCost) {
      const missing = Math.max(1, Math.ceil(room.unlockCost - this.coins));
      return {
        code: 'insufficient_coins',
        reason: 'insufficient_coins',
        cost: room.unlockCost,
        missing,
        message: `Noch ${missing} Pfoten-Taler bis zu ${room.name}!`
      };
    }
    return null;
  },

  canUnlockRoom(roomId) {
    return this.getRoomUnlockBlockReason(roomId) === null;
  },

  unlockRoom(roomId) {
    const block = this.getRoomUnlockBlockReason(roomId);
    if (block) {
      return { ok: false, ...block };
    }
    const room = ROOMS[roomId];

    this.coins -= room.unlockCost;
    this.unlockedRooms.add(roomId);

    if (roomId === 'kitchen') {
      this.bowls = { food: 0.9, water: 0.9, max: 1.0 };
      this.litterDirt = 0;
      this._ensureInitialFurniture('init-bed-dog');
      this._ensureInitialFurniture('init-herb-table');
      this._ensureCarryItem('carry_sock');
    } else if (roomId === 'garden') {
      this._ensureInitialFurniture('init-garden-liege');
      this._ensureCarryItem('carry_bone');
      if (!this.treasures.some((t) => t.room === 'garden')) {
        this._spawnTreasureAt('garden', 10.65, 2.55, 'clover', 8, true);
      }
    } else if (roomId === 'loft') {
      this._ensureInitialFurniture('init-loft-cushions');
      this._ensureInitialFurniture('init-loft-tent');
      this._ensureInitialFurniture('init-loft-mobile');
      if (!this.furniture.some((f) => f.room === 'loft' && f.itemId === 'plushBed')) {
        const loftBedPos = this._nudgeFurnitureOutOfKeepClear('loft', -3.6, 1.15, 'plushBed');
        this.furniture.push({
          uid: uid('loft-bed'),
          itemId: 'plushBed',
          room: 'loft',
          x: loftBedPos.x,
          z: loftBedPos.z,
          rot: 0.2,
          occupant: null
        });
      }
      // Start-Kratzbaum zieht beim Freischalten des 1. OG automatisch ins Loft um (oder erscheint dort neu, falls noch nicht gespawnt)!
      const initScratch = this.furniture.find((f) => f.uid === 'init-scratch');
      if (initScratch && initScratch.room === 'living') {
        this._releasePetsFromFurniture(initScratch);
        const scratchPos = this._nudgeFurnitureOutOfKeepClear('loft', -6.85, -1.45, 'scratchTower', initScratch.uid);
        initScratch.room = 'loft';
        initScratch.x = scratchPos.x;
        initScratch.z = scratchPos.z;
        initScratch.occupant = null;
        this.emit('furnitureChanged', { action: 'move', furniture: initScratch });
      } else if (!initScratch) {
        this._ensureInitialFurniture('init-scratch', { room: 'loft', x: -6.85, z: -1.45, rot: 0.1 });
      }
    }

    // Neugierige Tiere freuen sich über den neuen Raum – bis zu 2 wache Tiere erkunden ihn direkt!
    let explorers = 0;
    const isUpperFloor = roomId === 'loft' || roomId === 'bedroom' || roomId === 'atelier';
    for (const pet of this.pets) {
      if (pet.mind.hasQuirk('explorer') || pet.mind.traits.curiosity > 0.2 || explorers < 2) {
        this._setThought(pet, room.icon || '✨', `${room.name} ist offen!`, 5.5);
        pet.roomStayTimer = Math.max(pet.roomStayTimer, 30);
        pet._decideCooldown = 0.1;
        if (
          explorers < 2 &&
          pet.state !== 'sleep' &&
          pet.state !== 'stairs' &&
          pet.state !== 'carried'
        ) {
          explorers++;
          const openCenter = ROOM_OPEN_CENTERS[roomId] || room.center;
          const tx = roomId === 'loft' ? (explorers === 1 ? -1.6 : -4.2) : openCenter.x + (explorers === 1 ? -0.5 : 0.6);
          const tz = roomId === 'loft' ? (explorers === 1 ? 0.35 : 0.6) : openCenter.z + (explorers === 1 ? -0.2 : 0.3);
          pet.actionLabel = `Erkundet begeistert ${room.name}!`;
          pet.reason = isUpperFloor
            ? 'Klettert sofort neugierig die Holztreppe hinauf'
            : `Flitzt sofort neugierig hinein in ${room.name}`;
          this._sendPetTo(pet, roomId, tx, tz, 'walk', { type: 'exploreDone', room: roomId });
        }
      }
    }

    const journalSuffix =
      roomId === 'kitchen'
        ? 'Die Futterbar & Näpfe sind bereit!'
        : roomId === 'garden'
          ? 'Draußen warten Sonne, Schmetterlinge & das Buddel-Beet!'
          : 'Die Treppe ist jetzt offen.';
    this._addJournal(room.icon, `${room.name} wurde freigeschaltet! ${journalSuffix}`);
    this.emit('roomUnlocked', { roomId, room, unlockedRooms: [...this.unlockedRooms] });
    this.emit('particles', { kind: 'sparkle', x: room.center.x, y: room.floorY + 1.0, z: room.center.z, count: 16 });
    if (roomId === 'kitchen') {
      this._advanceOnboardingIfMatches('unlock_kitchen');
    } else if (roomId === 'garden') {
      this._advanceOnboardingIfMatches('unlock_garden');
    } else if (roomId === 'loft') {
      this.unlockMoment('loft_pioneer');
    }
    this._ensurePhotoCommission();
    this.checkStoryChapters();
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.checkHouseLevelUp();
    this.emit('stateChanged', { reason: 'roomUnlocked', roomId, unlockedRooms: [...this.unlockedRooms] });
    this.save();
    return { ok: true, roomId, room, unlockedRooms: [...this.unlockedRooms] };
  },

  unlockGardenUpgrade() {
    if (this.gardenUpgraded) return { ok: false, reason: 'already_upgraded' };
    if (!this.unlockedRooms.has('garden')) {
      return {
        ok: false,
        reason: 'requires_room',
        requiresRoom: 'garden',
        message: 'Schalte zuerst den Sonnengarten frei!'
      };
    }
    if (this.coins < GARDEN_UPGRADE.cost) {
      return {
        ok: false,
        reason: 'insufficient_coins',
        cost: GARDEN_UPGRADE.cost,
        message: `Noch ${Math.ceil(GARDEN_UPGRADE.cost - this.coins)} Pfoten-Taler nötig!`
      };
    }

    this.coins -= GARDEN_UPGRADE.cost;
    this.gardenUpgraded = true;

    this._spawnTreasureAt('garden', 10.6, 1.8, 'gift', 16, false);
    this._spawnTreasureAt('garden', 12.8, 2.5, 'coin', 10, false);

    this._addJournal('🏮', `${GARDEN_UPGRADE.name} erstrahlt jetzt im Sonnengarten!`);
    this.emit('roomUnlocked', { roomId: 'garden', upgrade: GARDEN_UPGRADE.id, unlockedRooms: [...this.unlockedRooms] });
    this.checkStoryChapters();
    this.emit('stateChanged', { reason: 'gardenUpgraded' });
    this.save();
    return { ok: true };
  },

  // ---------------------------------------------------------------------------
  // 6 Dreistufig upgradebare Smart-Helfer-Maschinen: API, Upgrades & Emergent-KI
  // ---------------------------------------------------------------------------

  getMachineLevel(machineId) {
    if (!machineId || !SMART_MACHINE_MAP.has(machineId)) return 0;
    const raw = this.machines?.[machineId];
    return typeof raw === 'number' && Number.isFinite(raw) ? clamp(Math.floor(raw), 0, 3) : 0;
  },

  getMachineRequiredHouseLevel(machineId, targetLevel = 1) {
    const def = SMART_MACHINE_MAP.get(machineId);
    if (!def) return 3;
    const tier = Array.isArray(def.tiers) ? def.tiers[Math.max(0, targetLevel - 1)] : null;
    const baseMin = Number.isFinite(def.minHouseLevel) ? def.minHouseLevel : 3;
    const tierMin = Number.isFinite(tier?.minHouseLevel) ? tier.minHouseLevel : Math.max(3, targetLevel + 2);
    return Math.max(baseMin, tierMin);
  },

  getMachineStatus(machineId) {
    const def = SMART_MACHINE_MAP.get(machineId);
    if (!def) return null;
    const level = this.getMachineLevel(machineId);
    const maxLevel = 3;
    const tiers = Array.isArray(def.tiers) ? def.tiers : [];
    const currentTier = level > 0 ? tiers[level - 1] || null : null;
    const nextTier = level < maxLevel ? tiers[level] || null : null;
    const currentHouseLevel = this.getHouseProgress().level;
    const requiredHouseLevel = nextTier
      ? this.getMachineRequiredHouseLevel(machineId, nextTier.level)
      : (def.minHouseLevel || 3);
    const roomUnlocked = !def.room || this.unlockedRooms.has(def.room);
    const unlockedByHouseLevel = currentHouseLevel >= requiredHouseLevel && roomUnlocked;
    const canAfford = Boolean(
      nextTier &&
        roomUnlocked &&
        currentHouseLevel >= requiredHouseLevel &&
        this.coins >= (nextTier.costCoins || 0) &&
        this.bells >= (nextTier.costBells || 0)
    );
    return {
      def,
      level,
      maxLevel,
      currentTier,
      nextTier,
      roomUnlocked,
      requiredRoom: def.room || null,
      requiredHouseLevel,
      unlockedByHouseLevel,
      canAfford,
      currentHouseLevel
    };
  },

  getAllMachineStatuses() {
    return SMART_MACHINES.map((m) => this.getMachineStatus(m.id)).filter(Boolean);
  },

  upgradeMachine(machineId) {
    const def = SMART_MACHINE_MAP.get(machineId);
    if (!def) {
      return { ok: false, reason: 'not_found', message: 'Maschine nicht gefunden.' };
    }
    const level = this.getMachineLevel(machineId);
    if (level >= 3) {
      return { ok: false, reason: 'max_level', machineId, level, message: 'Bereits auf maximaler Stufe!' };
    }
    const nextLevel = level + 1;
    const nextTier = def.tiers?.[level];
    if (!nextTier) {
      return { ok: false, reason: 'invalid_tier', machineId, level };
    }

    if (def.room && !this.unlockedRooms.has(def.room)) {
      const roomName = ROOMS[def.room]?.name || def.room;
      return {
        ok: false,
        reason: 'room_locked',
        machineId,
        requiredRoom: def.room,
        message: `Schalte zuerst ${roomName} frei, um ${def.shortName || def.name} aufzustellen!`
      };
    }

    const currentHouseLevel = this.getHouseProgress().level;
    const minHouseLevel = this.getMachineRequiredHouseLevel(machineId, nextLevel);
    if (currentHouseLevel < minHouseLevel) {
      return {
        ok: false,
        reason: 'house_level_too_low',
        machineId,
        requiredHouseLevel: minHouseLevel,
        currentHouseLevel,
        message: `Erst ab Hausstufe ${minHouseLevel} baubar (aktuell Stufe ${currentHouseLevel})!`
      };
    }

    const costCoins = nextTier.costCoins || 0;
    const costBells = nextTier.costBells || 0;
    if (this.coins < costCoins) {
      const missing = Math.max(1, Math.ceil(costCoins - this.coins));
      return {
        ok: false,
        reason: 'insufficient_coins',
        machineId,
        costCoins,
        costBells,
        missing,
        message: `Noch ${missing} Pfoten-Taler nötig!`
      };
    }
    if (this.bells < costBells) {
      const missing = Math.max(1, Math.ceil(costBells - this.bells));
      return {
        ok: false,
        reason: 'insufficient_bells',
        machineId,
        costCoins,
        costBells,
        missing,
        message: `Noch ${missing} goldene Glöckchen nötig!`
      };
    }

    this.coins -= costCoins;
    this.bells -= costBells;
    this.machines[machineId] = nextLevel;

    if (machineId === 'roboVac') {
      this.roboVacState.active = true;
    }

    if (machineId === 'autoFeeder') {
      // Sofort spürbare Wirkung direkt beim Kauf/Upgrade: Futter- & Trinkbrunnen sofort auf 100 % auffüllen!
      this._refillAutoFeeder(nextLevel, true, { immediate: true });
    }

    this._addJournal('🤖', `${def.icon} ${def.name} auf Stufe ${nextLevel} (${nextTier.name}) ausgebaut!`);
    const fxX = machineId === 'selfCleanLitter' ? this.litterPosition[0] : def.x;
    const fxZ = machineId === 'selfCleanLitter' ? this.litterPosition[2] : def.z;
    this.emit('particles', { kind: 'sparkles', x: fxX, y: 0.65, z: fxZ, count: 16, color: '#ffe07d' });
    this.emit('machineUpgraded', { machineId, level: nextLevel, tier: nextTier, def });
    this.emit('stateChanged', { reason: 'machineUpgraded', machineId, level: nextLevel });
    this.checkMusicUnlocks();
    this.checkAllStickers();
    this.checkStoryChapters();
    this.save();

    return { ok: true, machineId, level: nextLevel, tier: nextTier, def };
  },

  markPlayerBallThrow() {
    this._lastPlayerBallAt = this.time;
  },

  throwBall(fromPos, toPos, room = 'garden', meta = {}) {
    const fx = Array.isArray(fromPos) ? fromPos[0] : (fromPos?.x ?? 8.65);
    const fy = Array.isArray(fromPos) ? fromPos[1] : (fromPos?.y ?? 0.45);
    const fz = Array.isArray(fromPos) ? fromPos[2] : (fromPos?.z ?? -1.15);
    const tx = Array.isArray(toPos) ? toPos[0] : (toPos?.x ?? 12.6);
    const ty = Array.isArray(toPos) ? toPos[1] : (toPos?.y ?? 0);
    const tz = Array.isArray(toPos) ? toPos[2] : (toPos?.z ?? 0.6);
    const targetRoom = room && ROOMS[room] ? room : this.inferRoomAt(tx, ty, tz);

    this.ball = {
      active: true,
      x: tx,
      y: ty,
      z: tz,
      room: targetRoom,
      launchedAt: this.time,
      until: this.time + 8.5
    };

    this.emit('kickBall', {
      from: [fx, fy, fz],
      to: [tx, ty, tz],
      room: targetRoom,
      ...meta
    });
    this.reactToToy('ball', { x: tx, y: ty, z: tz, room: targetRoom });
    if (meta?.source !== 'autoBallLauncher') {
      this._lastPlayerBallAt = this.time;
      for (const pet of this.pets) {
        if (pet.room === targetRoom && pet.state !== 'sleep' && pet.state !== 'carried') {
          pet.mind.happiness = clamp(pet.mind.happiness + 0.06, 0.16, 1.0);
          pet.mind.recordPlayerCare(0.24);
        }
      }
      this._advanceOnboardingIfMatches('play_ball');
    }
    return { ok: true, from: [fx, fy, fz], to: [tx, ty, tz], room: targetRoom };
  },

  _sendPetToGroomingArch(pet) {
    if (!pet) return false;
    this._releaseFurniture(pet);
    const petRadius = SPECIES[pet.species]?.size ?? 0.45;
    let destX = -8.15;
    let destZ = 0.95;
    if (this._getPointFurnitureClearance('living', destX, destZ, petRadius) < -0.05) {
      let bestSpot = null;
      let bestDist = Infinity;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const cand = this.clampToRoom('living', destX + Math.cos(ang) * 0.78, destZ + Math.sin(ang) * 0.78, 0.30);
        if (this._getPointFurnitureClearance('living', cand.x, cand.z, petRadius) >= -0.02) {
          const d = distXZ(cand.x, cand.z, destX, destZ);
          if (d < bestDist) {
            bestDist = d;
            bestSpot = cand;
          }
        }
      }
      if (bestSpot) {
        destX = bestSpot.x;
        destZ = bestSpot.z;
      } else {
        const safe = this._clampSafeFloor('living', destX, destZ, petRadius, 0.30);
        destX = safe.x;
        destZ = safe.z;
      }
    }
    pet.actionLabel = 'Schlendert zum Wellness-Bürstenbogen';
    pet.reason = 'Möchte sich im Flausch-Spa-Bürstenbogen wunderbar durchbürsten lassen';
    this._setThought(pet, '🪮', 'Ab zum Bürstenbogen!', 3.6);
    this._sendPetTo(pet, 'living', destX, destZ, 'walk', { type: 'useGroomingArch' });
    return true;
  },

  _dismountRoboVacRider(rider, putIdle = true) {
    const rv = this.roboVacState;
    if (!rv) return;
    rv.riderPetId = null;
    rv.rideUntil = 0;
    if (!rider || rider.state === 'carried') return;

    const roomId = rv.room === 'living' ? 'living' : 'kitchen';
    const petRadius = SPECIES[rider.species]?.size ?? 0.48;
    // Sauber ~0.82m NEBEN Brummi absteigen (nie mitten in den Roboter!)
    let bestDismount = null;
    let bestDismountDist = -1;
    for (let i = 0; i < 8; i++) {
      const ang = (rv.yaw || 0) + Math.PI * 0.5 + (i / 8) * Math.PI * 2;
      const cand = this._clampSafeFloor(roomId, rv.x + Math.sin(ang) * 0.85, rv.z + Math.cos(ang) * 0.85, petRadius, 0.32);
      const dVac = distXZ(cand.x, cand.z, rv.x, rv.z);
      if (dVac > bestDismountDist) {
        bestDismountDist = dVac;
        bestDismount = cand;
      }
      if (dVac >= 0.76) break;
    }
    const safe = bestDismount || this._clampSafeFloor(roomId, rv.x + 0.82, rv.z, petRadius, 0.32);
    rider.room = roomId;
    rider.x = safe.x;
    rider.z = safe.z;
    rider.y = getFloorHeightAt(roomId, safe.x, safe.z, null);
    rider.vx = 0;
    rider.vy = 0;
    rider.vz = 0;
    rider.speed = 0;
    rider.jumpY = 0;
    rider._roboVacRideCooldownUntil = this.time + 16.0;
    if (putIdle) {
      rider.state = 'idle';
      rider.stateTimer = 1.6;
      rider._decideCooldown = 1.4;
      rider.actionLabel = 'Steigt entspannt vom Brummi-Taxi ab';
      rider.reason = 'Hat eine gemütliche Taxi-Runde auf Brummi genossen';
      this._setThought(rider, '🐱', 'Schöne Fahrt, Brummi!', 3.2);
    }
    this._syncPetExpression(rider);
  },

  _pickRoboVacPatrolTarget(level) {
    const minX = level >= 2 ? -8.2 : 0.2;
    const maxX = 5.2;
    for (let attempt = 0; attempt < 8; attempt++) {
      let rx = randRange(minX, maxX);
      // Nicht genau auf der Trennwand zwischen Wohnzimmer & Küche parken
      if (rx > -1.45 && rx < -0.45) {
        rx = rx < -0.95 ? -1.85 : 0.25;
      }
      const rz = randRange(-1.45, 2.15);
      const room = rx < -1.0 ? 'living' : 'kitchen';
      const clear = getPointStaticClearance(room, rx, rz, 0.30);
      if (clear >= 0.02) {
        return { x: Math.round(rx * 100) / 100, z: Math.round(rz * 100) / 100 };
      }
    }
    return level >= 2 && Math.random() < 0.5
      ? { x: -5.2, z: 0.75 }
      : { x: 2.15, z: 0.85 };
  },

  _reactPetsToAutoFeederRefill(feederLvl = 1) {
    const foodPos = this.bowlPositions?.food || BOWL_POSITIONS.food;
    const waterPos = this.bowlPositions?.water || BOWL_POSITIONS.water;
    const midX = (foodPos[0] + waterPos[0]) * 0.5;
    const midZ = (foodPos[2] + waterPos[2]) * 0.5;
    for (const pet of this.pets) {
      if (!pet?.mind) continue;
      pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.18, 0, 1);
      if (pet.mind.hunger > 0.45 || pet.mind.thirst > 0.45) {
        pet.mind.happiness = clamp(pet.mind.happiness + 0.05, 0.16, 1.0);
      }
      // Wache, hungrige oder neugierige Tiere in der Küche drehen begeistert den Kopf zum Futterspender!
      if (
        pet.room === 'kitchen' &&
        pet.state !== 'sleep' &&
        pet.state !== 'eat' &&
        pet.state !== 'drink' &&
        pet.state !== 'carried' &&
        pet.state !== 'stairs' &&
        pet.state !== 'jump' &&
        !this._isRoboVacRider(pet) &&
        (pet.mind.hunger > 0.32 || pet.mind.thirst > 0.32 || pet.mind.traits.curiosity > 0.15)
      ) {
        pet.lookAtPoint = { x: midX, y: 0.45, z: midZ };
        pet._lookAtUntil = this.time + 3.2;
        if (pet.waypoints.length === 0) {
          pet.yaw = Math.atan2(midX - pet.x, midZ - pet.z);
        }
        this._setThought(
          pet,
          '👀',
          pet.mind.thirst > pet.mind.hunger && feederLvl >= 2 ? 'Frisches Brunnenwasser!' : 'Kroketten rieseln!',
          3.6
        );
      }
    }
  },

  _refillAutoFeeder(feederLvl = 1, emitToast = true, meta = {}) {
    const cds = this._machineCooldowns || (this._machineCooldowns = {});
    cds.autoFeeder = this.time + 4.0;
    this.bowls.food = this.bowls.max;
    this.bowls.water = this.bowls.max;
    this._reactPetsToAutoFeederRefill(feederLvl);

    const foodPos = this.bowlPositions?.food || BOWL_POSITIONS.food;
    const waterPos = this.bowlPositions?.water || BOWL_POSITIONS.water;
    const midX = (foodPos[0] + waterPos[0]) * 0.5;
    const midZ = (foodPos[2] + waterPos[2]) * 0.5;

    this.emit('particles', { kind: 'sparkles', x: foodPos[0], y: 0.38, z: foodPos[2], count: 8, color: '#ffe07d' });
    this.emit('particles', { kind: 'sparkles', x: waterPos[0], y: 0.38, z: waterPos[2], count: 8, color: '#9ee8ff' });
    this.emit('machineAction', {
      machineId: 'autoFeeder',
      room: 'kitchen',
      x: midX,
      y: 0.45,
      z: midZ,
      icon: '🍽️',
      level: feederLvl,
      immediate: Boolean(meta.immediate),
      toast: emitToast
        ? meta.immediate
          ? '🍽️ Futter- & Trinkbrunnen sofort aktiviert & aufgefüllt!'
          : '🍽️ Futter- & Trinkbrunnen hat frisch nachgefüllt!'
        : null
    });
    this.emit('stateChanged', { reason: 'autoFeederRefill', level: feederLvl, immediate: Boolean(meta.immediate) });
  },

  _mountCatOnRoboVac(cat) {
    const rv = this.roboVacState;
    if (!cat || !rv?.active || rv.riderPetId) return false;
    this._releaseFurniture(cat);
    rv.riderPetId = cat.id;
    rv.rideUntil = this.time + randRange(7.0, 10.0);
    cat.waypoints = [];
    cat.target = null;
    cat._climbPlan = null;
    cat._activeAction = null;
    cat.room = rv.room;
    cat.x = rv.x;
    cat.y = 0.20;
    cat.z = rv.z;
    cat.yaw = rv.yaw;
    cat.state = 'sit';
    cat.stateTimer = 8.0;
    cat.actionLabel = 'Fährt königlich auf Brummi-Taxi mit!';
    cat.reason = 'Sprang vergnügt auf Saugroboter Brummi für eine Runde durchs Haus';
    this._setThought(cat, '🚕', 'Brummi-Taxi!', 4.4);
    this._addPetLog(cat, '🚕', 'Sprang auf Saugroboter Brummi und drehte stolz eine Taxi-Runde!');
    this.emit('machineAction', {
      machineId: 'roboVac',
      room: rv.room,
      x: rv.x,
      y: 0.25,
      z: rv.z,
      icon: '🚕',
      taxiRide: true,
      petId: cat.id
    });
    this.unlockSticker('brummi_taxi');
    return true;
  },

  _avoidRoboVac(dt) {
    const rv = this.roboVacState;
    if (!rv?.active) return;
    const vacLvl = this.getMachineLevel('roboVac');
    const minX = vacLvl >= 2 ? -8.2 : 0.2;
    const maxX = 5.2;

    for (const pet of this.pets) {
      if (!pet || pet.room !== rv.room) continue;
      if (
        this._isRoboVacRider(pet) ||
        pet.state === 'carried' ||
        pet.state === 'stairs' ||
        pet.state === 'fly' ||
        pet.state === 'jump' ||
        Boolean(pet.elevatedSpot)
      ) {
        continue;
      }

      // Katze, die gezielt als Taxi aufspringen will, direkt aufsitzen lassen sobald sie nah dran ist!
      const d = distXZ(pet.x, pet.z, rv.x, rv.z);
      if (
        pet.species === 'cat' &&
        !rv.riderPetId &&
        pet._activeAction?.type === 'roboVacArrive' &&
        pet._activeAction?.subMode === 'taxi' &&
        d < 0.82
      ) {
        this._mountCatOnRoboVac(pet);
        continue;
      }

      // Kaninchen & Hamster auf St. 1–2: süßes Ausweich-Hoppeln wenn Brummi < 0.95m herankommt!
      if (
        (pet.species === 'rabbit' || pet.species === 'hamster') &&
        vacLvl <= 2 &&
        d < 0.95 &&
        pet.state !== 'sleep' &&
        this.time >= (pet._roboVacEvadeToastUntil || 0)
      ) {
        pet._roboVacEvadeToastUntil = this.time + 6.0;
        pet.jumpY = Math.max(pet.jumpY || 0, 0.16);
        this._setThought(pet, pet.species === 'hamster' ? '🐹' : '🐰', 'Huch, Brummi kommt!', 3.2);
      }

      const safeGap = 0.72;
      if (d < safeGap) {
        const dx = pet.x - rv.x;
        const dz = pet.z - rv.z;
        const nx = d > 1e-4 ? dx / d : Math.cos(rv.yaw || 0);
        const nz = d > 1e-4 ? dz / d : Math.sin(rv.yaw || 0);
        const overlap = safeGap - d;
        const petRadius = SPECIES[pet.species]?.size ?? 0.45;
        const petGrounded = pet.state === 'sleep' || pet.state === 'eat' || pet.state === 'drink' || pet.state === 'belly';
        const petShare = petGrounded ? 0.25 : 0.72;
        const vacShare = 1 - petShare;

        // Tier weicht sauber zur Seite aus (ohne in Möbel/Wände zu clippen)
        const sidestepX = -nz * overlap * 0.28;
        const sidestepZ = nx * overlap * 0.28;
        const safePet = this._clampSafeFloor(
          pet.room,
          pet.x + (nx * overlap * petShare + sidestepX),
          pet.z + (nz * overlap * petShare + sidestepZ),
          petRadius,
          0.30
        );
        pet.x = safePet.x;
        pet.z = safePet.z;

        // Brummi lenkt gleichzeitig leicht am Tier vorbei!
        const afterPetDist = distXZ(pet.x, pet.z, rv.x, rv.z);
        const remGap = Math.max(0, safeGap - afterPetDist);
        if (remGap > 0.005) {
          const rx = afterPetDist > 1e-4 ? (rv.x - pet.x) / afterPetDist : -nx;
          const rz = afterPetDist > 1e-4 ? (rv.z - pet.z) / afterPetDist : -nz;
          const nextVacX = clamp(rv.x + rx * (remGap + 0.02) - sidestepX * 0.35, minX, maxX);
          const nextVacZ = clamp(rv.z + rz * (remGap + 0.02) - sidestepZ * 0.35, -2.15, 2.15);
          if (getPointStaticClearance(rv.room, nextVacX, nextVacZ, 0.24) >= -0.02) {
            rv.x = nextVacX;
            rv.z = nextVacZ;
            rv.room = rv.x < -1.0 ? 'living' : 'kitchen';
          }
        }
      }
    }
  },

  _tickSmartMachines(dt) {
    if (!this.machines) return;
    const cds = this._machineCooldowns || (this._machineCooldowns = {});

    // 1. autoFeeder (St. 1..3): füllt Futter & Wasser zuverlässig nach (4s Cooldown, sofort spürbar!)
    const feederLvl = this.getMachineLevel('autoFeeder');
    if (feederLvl >= 1 && this.time >= (cds.autoFeeder || 0)) {
      const threshold = feederLvl >= 3 ? 0.92 : feederLvl === 2 ? 0.78 : 0.55;
      if (this.bowls.food < threshold || this.bowls.water < threshold) {
        this._refillAutoFeeder(feederLvl, true);
      }
    }

    // 2. selfCleanLitter (St. 1..3): reinigt Katzenklo automatisch
    const litterLvl = this.getMachineLevel('selfCleanLitter');
    if (litterLvl >= 1 && this.time >= (cds.selfCleanLitter || 0)) {
      const dirtThreshold = litterLvl >= 3 ? 0.08 : litterLvl === 2 ? 0.20 : 0.45;
      if (this.litterDirt >= dirtThreshold) {
        cds.selfCleanLitter = this.time + 7.0;
        this.litterDirt = 0;
        this._litterStinkAcc = 0;
        for (const pet of this.pets) {
          if (!pet?.mind) continue;
          pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.16, 0, 1);
        }
        this.emit('particles', {
          kind: 'sparkles',
          x: this.litterPosition[0],
          y: 0.45,
          z: this.litterPosition[2],
          count: 10,
          color: litterLvl >= 3 ? '#caa6ff' : '#9ee8ff'
        });
        this.emit('machineAction', {
          machineId: 'selfCleanLitter',
          room: 'living',
          x: this.litterPosition[0],
          y: 0.45,
          z: this.litterPosition[2],
          icon: '✨'
        });
        this.emit('stateChanged', { reason: 'selfCleanLitter', litterDirt: 0, level: litterLvl });
      }
    }

    // 3. roboVac „Brummi“ (St. 1..3): Patrouille, Krümel/Matsch-Saugen & Katzen-Taxi!
    const vacLvl = this.getMachineLevel('roboVac');
    if (vacLvl >= 1) {
      const rv = this.roboVacState;
      rv.active = true;
      const speed = vacLvl >= 3 ? 1.65 : vacLvl === 2 ? 1.35 : 0.85;
      const minX = vacLvl >= 2 ? -8.2 : 0.2;
      const maxX = 5.2;

      // Aktive Krümel oder Matschpfoten im Einsatzbereich suchen
      let targetMess = null;
      let bestMessDist = Infinity;
      for (const prop of this.mischiefProps || []) {
        if (!prop || (prop.kind !== 'kibbleMess' && prop.kind !== 'mudPrints')) continue;
        if (vacLvl === 1 && prop.room !== 'kitchen') continue;
        if (vacLvl >= 2 && prop.room !== 'kitchen' && prop.room !== 'living') continue;
        const d = distXZ(rv.x, rv.z, prop.x, prop.z);
        if (d < bestMessDist) {
          bestMessDist = d;
          targetMess = prop;
        }
      }

      if (targetMess) {
        rv.cleaning = true;
        rv._waitTimer = 0;
        rv.targetX = clamp(targetMess.x, minX, maxX);
        rv.targetZ = clamp(targetMess.z, -2.35, 2.2);
      } else {
        rv.cleaning = false;
        if (rv._waitTimer > 0) {
          rv._waitTimer = Math.max(0, rv._waitTimer - dt);
        } else if (distXZ(rv.x, rv.z, rv.targetX, rv.targetZ) < 0.25) {
          const nextPt = this._pickRoboVacPatrolTarget(vacLvl);
          rv.targetX = clamp(nextPt.x, minX, maxX);
          rv.targetZ = clamp(nextPt.z, -1.6, 2.2);
          rv._waitTimer = randRange(0.35, 1.15);
        }
      }

      // Sanfte Bewegung inkl. sauberer Tür-Durchfahrt bei x = -1.0, z = 0.2!
      if (rv._waitTimer <= 0 || targetMess) {
        const curSide = rv.x < -1.0 ? 'living' : 'kitchen';
        const tgtSide = rv.targetX < -1.0 ? 'living' : 'kitchen';
        let steerX = rv.targetX;
        let steerZ = rv.targetZ;
        if (curSide !== tgtSide) {
          if (Math.abs(rv.z - 0.2) > 0.28) {
            steerX = curSide === 'living' ? Math.min(rv.x, -1.55) : Math.max(rv.x, -0.45);
            steerZ = 0.2;
          } else {
            steerX = tgtSide === 'living' ? -1.6 : -0.4;
            steerZ = 0.2;
          }
        }

        const dx = steerX - rv.x;
        const dz = steerZ - rv.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.02) {
          const stepDist = Math.min(dist, speed * dt);
          rv.x = clamp(rv.x + (dx / dist) * stepDist, minX, maxX);
          rv.z = clamp(rv.z + (dz / dist) * stepDist, targetMess ? -2.35 : -1.6, 2.2);
          const desiredYaw = Math.atan2(dx, dz);
          rv.yaw = lerpAngle(rv.yaw || 0, desiredYaw, Math.min(1, dt * 7.5));
        }
      }
      rv.room = rv.x < -1.0 ? 'living' : 'kitchen';

      // Ziel-Chaos automatisch wegsaugen/wischen!
      if (targetMess && distXZ(rv.x, rv.z, targetMess.x, targetMess.z) <= 0.42) {
        const idx = this.mischiefProps.findIndex((p) => p && p.id === targetMess.id);
        if (idx !== -1) {
          const [removed] = this.mischiefProps.splice(idx, 1);
          const bonusCoins = vacLvl >= 2 ? 2 : 1;
          this.coins += bonusCoins;
          for (const pet of this.pets) {
            if (pet.room === removed.room || pet.room === 'kitchen') {
              pet.mind.neglectLevel = clamp((pet.mind.neglectLevel || 0) - 0.12, 0, 1);
            }
          }
          this.emit('coinGain', {
            amount: bonusCoins,
            reason: 'Brummi hat aufgeräumt!',
            x: removed.x,
            y: 0.45,
            z: removed.z
          });
          this.emit('particles', {
            kind: 'sparkles',
            x: removed.x,
            y: 0.22,
            z: removed.z,
            count: 10,
            color: '#9ee8ff'
          });
          this.emit('mischiefPropTidied', {
            propId: removed.id,
            kind: removed.kind,
            room: removed.room,
            coins: bonusCoins,
            byMachine: 'roboVac'
          });
          this.emit('machineAction', {
            machineId: 'roboVac',
            room: rv.room,
            x: rv.x,
            y: 0.2,
            z: rv.z,
            icon: '🤖',
            cleanedMess: true,
            messKind: removed.kind,
            coins: bonusCoins
          });
          this.emit('stateChanged', { reason: 'roboVacCleaned', propId: removed.id, kind: removed.kind });
          rv.cleaning = false;
          rv._waitTimer = 0.7;
        }
      }

      // Katzen-Taxi („Brummi-Taxi!“)
      if (rv.riderPetId) {
        const rider = this.getPetById(rv.riderPetId);
        const shouldDismount =
          !rider ||
          rider.state === 'carried' ||
          this.carriedPetId === rider.id ||
          rider.state === 'sleep' ||
          rider.state === 'eat' ||
          rider.state === 'drink' ||
          rider.state === 'toilet' ||
          rider.state === 'petted' ||
          rider.state === 'belly' ||
          this.time >= (rv.rideUntil || 0);

        if (shouldDismount) {
          this._dismountRoboVacRider(rider, true);
        } else {
          rider.room = rv.room;
          rider.x = rv.x;
          rider.y = 0.20;
          rider.z = rv.z;
          rider.yaw = rv.yaw;
          rider.vx = 0;
          rider.vy = 0;
          rider.vz = 0;
          rider.speed = 0;
          rider.jumpY = 0;
          rider.waypoints = [];
          rider.target = null;
          rider._climbPlan = null;
          rider.state = 'sit';
          rider.stateTimer = Math.max(rider.stateTimer || 0, 1.5);
          rider.mind.happiness = clamp(rider.mind.happiness + 0.012 * dt, 0.16, 1.0);
          rider.actionLabel = 'Fährt königlich auf Brummi-Taxi mit!';
          rider.reason = 'Genießt eine entspannte Spritztour auf Saugroboter Brummi';
          if (rider.thought.until < this.time + 0.6) {
            this._setThought(rider, '🚕', 'Brummi-Taxi!', 3.0);
          }
        }
      } else {
        // Freies Brummi-Taxi: nahe wache Katze (< 1.8m) springt mit cooler Chance auf!
        const hopRate = vacLvl >= 3 ? 0.95 : vacLvl === 2 ? 0.35 : 0.18;
        const hopChance = 1 - Math.exp(-hopRate * dt);
        for (const cat of this.pets) {
          if (
            cat.species !== 'cat' ||
            cat.state === 'carried' ||
            cat.state === 'sleep' ||
            cat.state === 'stairs' ||
            cat.state === 'jump' ||
            cat.state === 'eat' ||
            cat.state === 'drink' ||
            cat.state === 'toilet' ||
            cat.state === 'petted' ||
            cat.state === 'belly' ||
            cat.elevatedSpot ||
            cat.carryingBall ||
            this.time < (cat._roboVacRideCooldownUntil || 0) ||
            (cat.room !== 'living' && cat.room !== 'kitchen')
          ) {
            continue;
          }
          if (distXZ(cat.x, cat.z, rv.x, rv.z) < 1.8 && Math.random() < hopChance) {
            this._mountCatOnRoboVac(cat);
            break;
          }
        }
      }
    } else if (this.roboVacState?.active) {
      this.roboVacState.active = false;
      if (this.roboVacState.riderPetId) {
        const rider = this.getPetById(this.roboVacState.riderPetId);
        this._dismountRoboVacRider(rider, true);
      }
    }

    // 4. groomingArch „Flausch-Spa“ (St. 1..3): lockt wache Tiere im Wohnzimmer / mit zerzaustem Fell an
    const archLvl = this.getMachineLevel('groomingArch');
    if (archLvl >= 1 && this.time >= (cds.groomingArch || 0)) {
      cds.groomingArch = this.time + 5.0;
      const archBusy = this.pets.some(
        (p) => p._activeAction?.type === 'useGroomingArch' || (p.state === 'rub' && distXZ(p.x, p.z, -8.15, 0.95) < 1.2)
      );
      if (!archBusy) {
        const archCandidate = this.pets.find(
          (p) =>
            p &&
            p.species !== 'bird' &&
            !this._isRoboVacRider(p) &&
            (p.state === 'idle' || p.state === 'walk') &&
            !p.elevatedSpot &&
            !p.carryingBall &&
            (p.mind.hygiene < 0.55 || (p.room === 'living' && p.mind.hygiene < 0.78 && Math.random() < 0.28))
        );
        if (archCandidate) {
          this._sendPetToGroomingArch(archCandidate);
        }
      }
    }

    // 5. autoBallLauncher „Wurf-O-Mat“ (St. 1..3): wirft automatisch Spielbälle im Garten
    const launcherLvl = this.getMachineLevel('autoBallLauncher');
    if (launcherLvl >= 1 && this.time >= (cds.autoBallLauncher || 0)) {
      const awakeGardenPets = this.pets.filter(
        (p) =>
          p &&
          p.room === 'garden' &&
          p.state !== 'sleep' &&
          p.state !== 'carried' &&
          p.state !== 'stairs' &&
          p.state !== 'jump'
      );
      const ballBusy = Boolean(this.ball?.active) || this.pets.some((p) => p.carryingBall);
      if (awakeGardenPets.length > 0 && !ballBusy) {
        const interval = launcherLvl >= 3 ? 11.0 : launcherLvl === 2 ? 15.0 : 22.0;
        cds.autoBallLauncher = this.time + interval;
        const rawTx = randRange(11.5, 14.8);
        const rawTz = randRange(-0.6, 2.0);
        const safeTarget = this._avoidPondPoint(rawTx, rawTz, 0.45);
        this.throwBall([8.65, 0.45, -1.15], [safeTarget.x, 0, safeTarget.z], 'garden', {
          source: 'autoBallLauncher',
          level: launcherLvl
        });
        if (launcherLvl >= 2) {
          for (const gp of awakeGardenPets) {
            gp.mind.happiness = clamp(gp.mind.happiness + (launcherLvl >= 3 ? 0.06 : 0.03), 0.16, 1.0);
          }
        }
        this.emit('particles', { kind: 'sparkles', x: 8.65, y: 0.55, z: -1.15, count: 8, color: '#ffe07d' });
        this.emit('machineAction', {
          machineId: 'autoBallLauncher',
          room: 'garden',
          x: 8.65,
          y: 0.45,
          z: -1.15,
          icon: '🎾',
          targetX: safeTarget.x,
          targetZ: safeTarget.z
        });
      }
    }

    // 6. wellnessStation (St. 1..3): stärkt Immunität aller Tiere & heilt bei St. 3 leichte Wehwehchen sanft ab
    const wellnessLvl = this.getMachineLevel('wellnessStation');
    if (wellnessLvl >= 1) {
      for (const pet of this.pets) {
        if (!pet?.mind) continue;
        pet.mind.immunity = clamp((pet.mind.immunity ?? 0.78) + 0.004 * wellnessLvl * dt, 0.15, 1.0);
        if (pet.mind.immunity >= 0.48 && pet.mind.health >= 0.68) {
          pet.mind.isLethargic = false;
        }
        if (wellnessLvl >= 3 && (pet.mind.condition === 'sniffles' || pet.mind.condition === 'tummyAche')) {
          pet._wellnessHealAcc = (pet._wellnessHealAcc || 0) + dt;
          if (pet._wellnessHealAcc >= 25.0) {
            pet._wellnessHealAcc = 0;
            const healed = pet.mind.condition;
            pet.mind.condition = null;
            pet.mind.health = 1.0;
            pet.mind.immunity = Math.max(pet.mind.immunity || 0, 0.92);
            pet.mind.isLethargic = false;
            pet.mind.happiness = clamp(pet.mind.happiness + 0.12, 0.16, 1.0);
            pet._vetImmunityUntil = this.time + 120;
            this._setThought(pet, '🌿', 'Das Kräuter-Aroma hat mich geheilt!', 4.6);
            this._addPetLog(pet, '🩺', 'Wurde von der Dr.-Sonnenschein-Aura der Wellness-Bar sanft geheilt!');
            this._addJournal('🩺', `${pet.name} wurde von der Kräuter- & Vitamin-Wellnessbar sanft geheilt!`);
            this.emit('particles', { kind: 'sparkles', x: pet.x, y: pet.y + 0.5, z: pet.z, count: 12, color: '#7de8c2' });
            this.emit('machineAction', {
              machineId: 'wellnessStation',
              room: 'kitchen',
              x: 5.15,
              y: 0.55,
              z: -1.35,
              icon: '🩺',
              healedPetId: pet.id,
              healedCondition: healed
            });
            this.emit('stateChanged', { reason: 'wellnessHealed', petId: pet.id, condition: healed });
          }
        } else if (pet._wellnessHealAcc) {
          pet._wellnessHealAcc = 0;
        }
      }
      if (this.time >= (cds.wellnessStation || 0)) {
        cds.wellnessStation = this.time + 35.0;
        this.emit('machineAction', {
          machineId: 'wellnessStation',
          room: 'kitchen',
          x: 5.15,
          y: 0.55,
          z: -1.35,
          icon: '🩺'
        });
      }
    }
  },

  // ---------------------------------------------------------------------------
  // Haus-Stufen-Fortschritt, Live-Status-Alerts & Tier-Pflege-Übersicht (UI 2.0)
  // ---------------------------------------------------------------------------

  getHouseProgress() {
    const completedQuests = Math.max(0, Math.floor(this.completedQuestsCount || 0));
    const totalBondLevelsGained = this.pets.reduce((sum, p) => sum + Math.max(0, (p.mind?.bondLevel || 1) - 1), 0);
    const maxBondLevel = this.pets.reduce((mx, p) => Math.max(mx, p.mind?.bondLevel || 1), 1);
    const extraFurniture = this.furniture.filter(
      (f) => f && !String(f.uid || '').startsWith('init-') && !String(f.uid || '').startsWith('loft-bed')
    ).length;
    const adoptedCount = Math.max(0, this.pets.length - 1);
    const extraTracks = Math.max(0, this.unlockedTracks.size - STARTER_TRACK_IDS.length);
    const totalCheckups = this.pets.reduce((sum, p) => sum + Math.max(0, p.mind?.vetCheckups || 0), 0);
    const vaccinatedCount = this.pets.filter((p) => p.mind?.vaccinated).length;
    const albumCount = Math.min(18, this.album.length);
    const momentsCount = this.unlockedMoments.size;
    const totalMachineLevels = SMART_MACHINES.reduce((sum, m) => sum + this.getMachineLevel(m.id), 0);
    const totalMachines = SMART_MACHINES.filter((m) => this.getMachineLevel(m.id) >= 1).length;
    const totalTrickLevels = this.pets.reduce(
      (sum, p) => sum + (p.mind?.getLearnedTricks ? p.mind.getLearnedTricks().reduce((ts, t) => ts + t.level, 0) : 0),
      0
    );
    const stickersCount = this.unlockedStickers ? this.unlockedStickers.size : 0;
    const chaptersCount = this.completedChapters ? this.completedChapters.size : 0;

    const roomXp =
      (this.unlockedRooms.has('kitchen') ? 25 : 0) +
      (this.unlockedRooms.has('garden') ? 45 : 0) +
      (this.unlockedRooms.has('loft') ? 75 : 0) +
      (this.unlockedRooms.has('bedroom') ? 105 : 0) +
      (this.unlockedRooms.has('atelier') ? 140 : 0);

    const breakdown = {
      quests: completedQuests * 12,
      bonds: totalBondLevelsGained * 12,
      rooms: roomXp,
      furniture: extraFurniture * 14,
      adopted: adoptedCount * 35,
      music: extraTracks * 16,
      vet: totalCheckups * 10 + vaccinatedCount * 20,
      album: albumCount * 4 + momentsCount * 12,
      garden: this.gardenUpgraded ? 80 : 0,
      machines: totalMachineLevels * 45,
      tricks: totalTrickLevels * 10,
      stickers: stickersCount * 14,
      chapters: chaptersCount * 25
    };

    const xp = Object.values(breakdown).reduce((a, b) => a + b, 0);

    let currentLevel = HOUSE_LEVELS[0];
    let nextLevel = null;
    for (let i = 0; i < HOUSE_LEVELS.length; i++) {
      if (xp >= HOUSE_LEVELS[i].xp) {
        currentLevel = HOUSE_LEVELS[i];
        nextLevel = HOUSE_LEVELS[i + 1] || null;
      }
    }

    const isMaxLevel = !nextLevel;
    const levelSpan = nextLevel ? Math.max(1, nextLevel.xp - currentLevel.xp) : 1;
    const xpInLevel = nextLevel ? Math.max(0, xp - currentLevel.xp) : levelSpan;
    const progressPct = isMaxLevel ? 100 : clamp(Math.round((xpInLevel / levelSpan) * 100), 0, 100);

    const makeMilestone = (id, icon, title, detail, current, target, action = null) => {
      const safeTarget = Math.max(1, target);
      const safeCurrent = clamp(current, 0, safeTarget);
      return {
        id,
        icon,
        title,
        detail,
        done: safeCurrent >= safeTarget,
        current: safeCurrent,
        target: safeTarget,
        progressPct: Math.round((safeCurrent / safeTarget) * 100),
        action
      };
    };

    const milestones = [
      makeMilestone(
        'first_quest',
        '📋',
        'Ersten Wusel-Wunsch erfüllen',
        'Schaltet den Garten-Walzer frei & bringt Pfoten-Taler',
        completedQuests,
        1,
        { type: 'modal', target: 'quests' }
      ),
      makeMilestone(
        'bond_lv2',
        '💛',
        'Bindungs-Level 2 erreichen',
        'Streichle, bürste & spiele mit deinem Lieblingstier',
        maxBondLevel,
        2,
        { type: 'pet', target: this.pets[0]?.id || 'momo' }
      ),
      makeMilestone(
        'vaccinate_all',
        '🛡️',
        'Alle Tiere impfen lassen',
        'Dr. Sonnenschein schützt deine Bande vor Schlappheit & Schnupfen',
        vaccinatedCount,
        Math.max(1, this.pets.length),
        { type: 'vet', target: this.pets.find((p) => !p.mind?.vaccinated)?.id || this.pets[0]?.id || 'momo' }
      ),
      makeMilestone(
        'unlock_loft',
        '✨',
        'Kuschel-Dachboden freischalten',
        `1. Stock mit Tipi, Spieluhr & Spielbogen (${ROOMS.loft.unlockCost} 🪙)`,
        this.unlockedRooms.has('loft') ? 1 : 0,
        1,
        { type: 'unlockRoom', target: 'loft' }
      ),
      makeMilestone(
        'adopt_4th',
        '🐾',
        'Ein 4. Haustier adoptieren',
        'Hol dir z. B. Hamster Keks, Lotti oder Pip ins Haus',
        this.pets.length,
        4,
        { type: 'modal', target: 'adopt' }
      ),
      makeMilestone(
        'decorate_8',
        '🛋️',
        'Haus liebevoll einrichten (8 Möbel)',
        'Stelle 2 neue Möbelstücke aus dem Shop auf',
        this.furniture.length,
        8,
        { type: 'modal', target: 'shop' }
      ),
      makeMilestone(
        'first_machine',
        '🤖',
        'Erste Smart-Helfer-Maschine bauen',
        'Baue deinen ersten automatischen Haus-Helfer (Futterspender, Brummi & mehr)',
        totalMachines,
        1,
        { type: 'modal', target: 'machines' }
      ),
      makeMilestone(
        'three_machines',
        '⚙️',
        '3 Helfer-Maschinen im Haus',
        'Rüste dein Tierparadies mit 3 verschiedenen Smart-Helfer-Maschinen aus',
        totalMachines,
        3,
        { type: 'modal', target: 'machines' }
      ),
      makeMilestone(
        'unlock_bedroom',
        '🛏️',
        'Traum-Schlafzimmer (2. Stock) öffnen',
        `Himmelbett & Geheimer Socken-Schrank (${ROOMS.bedroom.unlockCost} 🪙)`,
        this.unlockedRooms.has('bedroom') ? 1 : 0,
        1,
        { type: 'unlockRoom', target: 'bedroom' }
      ),
      makeMilestone(
        'unlock_atelier',
        '🫧',
        'Seifenblasen-Atelier (2. Stock) öffnen',
        `Seifenblasen-Maschine, Klettersteg & Teleskop (${ROOMS.atelier.unlockCost} 🪙)`,
        this.unlockedRooms.has('atelier') ? 1 : 0,
        1,
        { type: 'unlockRoom', target: 'atelier' }
      ),
      makeMilestone(
        'garden_upgrade',
        '🏮',
        'Baumhaus & Teich-Pavillon bauen',
        `Garten-Upgrade für mehr Schätze & Laternen (${GARDEN_UPGRADE.cost} 🪙)`,
        this.gardenUpgraded ? 1 : 0,
        1,
        { type: 'modal', target: 'progress' }
      ),
      makeMilestone(
        'all_music',
        '🎵',
        'Alle 8 Jukebox-Stücke sammeln',
        'Fülle dein ganzes Haus mit wunderbarer Musik',
        this.unlockedTracks.size,
        Math.max(1, getMusicTrackCatalog().length),
        { type: 'modal', target: 'music' }
      ),
      makeMilestone(
        'moments_5',
        '📸',
        '5 Besondere Album-Momente sammeln',
        'Entdecke Karton-König, Milchtritt, Bauchkraulen & mehr',
        momentsCount,
        5,
        { type: 'modal', target: 'album' }
      )
    ];

    const nextMilestone =
      milestones.find((m) => !m.done) || {
        id: 'paradies_complete',
        icon: '🌟',
        title: 'Tierparadies vollendet!',
        detail: 'Alle großen Meilensteine erreicht – genieße die Zeit mit deiner Bande!',
        done: true,
        current: 1,
        target: 1,
        progressPct: 100,
        action: null
      };

    return {
      level: currentLevel.level,
      title: currentLevel.title,
      icon: currentLevel.icon,
      rewardHint: currentLevel.rewardHint,
      xp,
      currentLevelXp: currentLevel.xp,
      nextLevelXp: nextLevel ? nextLevel.xp : currentLevel.xp,
      xpInLevel,
      xpNeededForNext: nextLevel ? Math.max(0, nextLevel.xp - xp) : 0,
      progressPct,
      isMaxLevel,
      nextLevel,
      nextMilestone,
      milestones,
      breakdown
    };
  },

  getProgressSummary() {
    return this.getHouseProgress();
  },

  checkHouseLevelUp({ silent = false } = {}) {
    const prog = this.getProgressSummary();
    const currentLvl = prog?.level || 1;
    const prevLvl = Math.max(1, Math.floor(this._claimedHouseLevel || 1));
    if (currentLvl <= prevLvl) return null;

    let lastGift = null;
    for (let lvl = prevLvl + 1; lvl <= currentLvl; lvl++) {
      this._claimedHouseLevel = lvl;
      if (silent) continue;

      const giftCfg = HOUSE_LEVEL_GIFTS[lvl] || { coins: 50, bells: 1, bonusAccessory: null };
      const lvlDef = HOUSE_LEVELS.find((l) => l.level === lvl) || prog;
      const coins = giftCfg.coins || 0;
      const bells = giftCfg.bells || 0;
      let bonusAccessory = null;

      if (coins > 0) this.coins += coins;
      if (bells > 0) this.bells += bells;
      if (giftCfg.bonusAccessory) {
        if (!this.ownedAccessories.has(giftCfg.bonusAccessory)) {
          this.ownedAccessories.add(giftCfg.bonusAccessory);
        }
        bonusAccessory = giftCfg.bonusAccessory;
      }

      const accMeta = bonusAccessory ? (PET_ACCESSORY_MAP.get(bonusAccessory) || SHOP_ITEM_MAP.get(bonusAccessory)) : null;
      const accLabel = accMeta ? ` + Gratis-Accessoire ${accMeta.icon || '🎀'} ${accMeta.name}` : '';
      this._addJournal(
        lvlDef.icon || '🌟',
        `Haus-Stufe ${lvl} („${lvlDef.title}“) erreicht! Geschenk: +${coins} 🪙 +${bells} 🔔${accLabel}!`
      );
      this.emit('coinGain', {
        amount: coins,
        bells,
        reason: `Haus-Stufe ${lvl}: ${lvlDef.title}`
      });
      lastGift = {
        level: lvl,
        title: lvlDef.title,
        icon: lvlDef.icon || '🌟',
        coins,
        bells,
        bonusAccessory
      };
      this.emit('houseLevelGift', lastGift);
      this.emit('houseLevelUp', lastGift);
    }

    if (lastGift) {
      this.emit('stateChanged', { reason: 'houseLevelGift', level: lastGift.level });
      this.save();
    }
    return lastGift;
  },

  getHouseholdAlerts() {
    const alerts = [];

    // 1. Kranke oder träge Tiere (höchste Priorität!)
    for (const pet of this.pets) {
      const cond = pet.mind?.condition;
      if (this._isMinorAilment(cond)) {
        const meta = VET_CONDITIONS[cond];
        alerts.push({
          id: `sick_${pet.id}`,
          severity: 'urgent',
          icon: meta?.icon || '🩺',
          label: `${pet.name}: ${meta?.shortLabel || 'Kränkelt'}`,
          detail: meta?.desc || 'Dr. Sonnenschein kann sanft helfen!',
          action: { type: 'vet', target: pet.id }
        });
      } else if (pet.mind?.isLethargic) {
        alerts.push({
          id: `lethargic_${pet.id}`,
          severity: 'urgent',
          icon: '🥱',
          label: `${pet.name} wirkt schlapp & träge`,
          detail: 'Abwehrkräfte geschwächt – Checkup oder Impfung bei Dr. Sonnenschein hilft!',
          action: { type: 'vet', target: pet.id }
        });
      }
    }

    // 2. Leere / fast leere Futter- oder Wassernäpfe (nur wenn Küche offen!)
    if (this.unlockedRooms.has('kitchen')) {
      const foodLow = this.bowls.food < 0.18;
      const waterLow = this.bowls.water < 0.18;
      if (foodLow || waterLow) {
        const both = foodLow && waterLow;
        const isUrgent = this.bowls.food < 0.08 || this.bowls.water < 0.08;
        alerts.push({
          id: 'bowls_low',
          severity: isUrgent ? 'urgent' : 'warn',
          icon: both ? '🍽️' : foodLow ? '🍲' : '💧',
          label: both ? 'Futter & Wasser fast leer!' : foodLow ? 'Futternapf ist leer!' : 'Wassernapf ist leer!',
          detail: 'In der Küche warten hungrige Näpfe aufs Auffüllen.',
          action: { type: 'focusBowl', target: 'kitchen' }
        });
      }
    }

    // 3. Dreckiges Katzenklo (nur wenn Küche offen!)
    if (this.unlockedRooms.has('kitchen') && this.litterDirt >= 0.55) {
      alerts.push({
        id: 'litter_dirty',
        severity: this.litterDirt >= 0.78 ? 'urgent' : 'warn',
        icon: '🧹',
        label: this.litterDirt >= 0.78 ? 'Katzenklo dringend säubern!' : 'Katzenklo wird schmutzig',
        detail: 'Ein sauberes Kistchen hebt Hygiene & Laune sofort (+5 🪙).',
        action: { type: 'focusLitter', target: 'living' }
      });
    }

    // 4. Küchen-Saustall / zerbrochene Gläser / Rasenlöcher (nur in freigeschalteten Räumen!)
    for (const prop of (this.mischiefProps || []).filter((p) => this.unlockedRooms.has(p.room)).slice(0, 3)) {
      const propLabel =
        prop.kind === 'glass'
          ? 'Umgestoßenes Wasserglas'
          : prop.kind === 'kibbleMess'
            ? 'Futterkrümel in der Küche'
            : prop.kind === 'mudPrints'
              ? 'Matsch-Pfotenabdrücke'
              : 'Kleines Rasenloch im Garten';
      const propIcon =
        prop.kind === 'glass' ? '🥛' : prop.kind === 'kibbleMess' ? '🧹' : prop.kind === 'mudPrints' ? '🐾' : '🕳️';
      alerts.push({
        id: `prop_${prop.id}`,
        severity: 'warn',
        icon: propIcon,
        label: propLabel,
        detail: `In ${ROOMS[prop.room]?.name || prop.room} aufräumen (+2–3 🪙).`,
        action: { type: 'room', target: prop.room }
      });
    }

    // 5. Aktiver Tier-Unfug
    for (const pet of this.pets) {
      if (pet.mischief) {
        alerts.push({
          id: `mischief_${pet.id}`,
          severity: 'warn',
          icon: '☝️',
          label: `${pet.name} stellt gerade Unfug an!`,
          detail: pet.mischief.label || 'Sanft ermahnen verbessert die Manieren!',
          action: { type: 'pet', target: pet.id }
        });
      }
    }

    // 6. Fällige Vorsorge-Checkups & fehlende Impfungen (während Onboarding sanft pausiert!)
    if (!this._isOnboardingProtected()) {
      for (const pet of this.pets) {
        if (pet.mind?.condition === 'checkupDue') {
          alerts.push({
            id: `checkup_${pet.id}`,
            severity: 'warn',
            icon: '🩺',
            label: `${pet.name}: Checkup fällig`,
            detail: 'Dr. Sonnenschein empfiehlt eine kurze Routine-Kontrolle.',
            action: { type: 'vet', target: pet.id }
          });
        } else if (!pet.mind?.vaccinated) {
          alerts.push({
            id: `unvax_${pet.id}`,
            severity: (pet.mind?.immunity ?? 1) < 0.55 ? 'warn' : 'info',
            icon: '💉',
            label: `${pet.name} ist noch ungeimpft`,
            detail: 'Schutzimpfung (25 🪙) stärkt die Abwehrkräfte dauerhaft.',
            action: { type: 'vet', target: pet.id }
          });
        }
      }
    }

    // 7. Spürbar hungrige, durstige, schläfrige, traurige oder ungebürstete Tiere (früh & klar sichtbar!)
    for (const pet of this.pets) {
      const m = pet.mind;
      if (!m) continue;
      if (m.hunger > 0.60) {
        alerts.push({
          id: `hungry_${pet.id}`,
          severity: m.hunger > 0.78 || this.bowls.food < 0.12 ? 'urgent' : 'warn',
          icon: '🍤',
          label: `${pet.name} hat Hunger`,
          detail: 'Wirf ein Leckerli oder fülle den Napf in der Küche!',
          action: { type: 'pet', target: pet.id }
        });
      } else if (m.thirst > 0.60) {
        alerts.push({
          id: `thirsty_${pet.id}`,
          severity: m.thirst > 0.78 || this.bowls.water < 0.12 ? 'urgent' : 'warn',
          icon: '💧',
          label: `${pet.name} hat Durst`,
          detail: 'Frisches Wasser in der Küche hilft sofort.',
          action: { type: 'pet', target: pet.id }
        });
      } else if (m.happiness < 0.42 || (m.neglectLevel || 0) >= 0.42) {
        alerts.push({
          id: `sad_${pet.id}`,
          severity: 'warn',
          icon: '😢',
          label: `${pet.name} wirkt traurig`,
          detail: 'Streichle & spiele kurz – die Laune erholt sich rasch!',
          action: { type: 'pet', target: pet.id }
        });
      } else if (m.hygiene < 0.35) {
        alerts.push({
          id: `fur_${pet.id}`,
          severity: 'warn',
          icon: '🪮',
          label: `${pet.name} möchte gebürstet werden`,
          detail: 'Das Fell ist zerzaust – die Bürste wirkt Wunder!',
          action: { type: 'pet', target: pet.id }
        });
      } else if (m.energy < 0.30 && pet.state !== 'sleep') {
        alerts.push({
          id: `sleepy_${pet.id}`,
          severity: m.energy < 0.20 ? 'warn' : 'info',
          icon: '😴',
          label: `${pet.name} ist müde & schläfrig`,
          detail: 'Gähnt gemütlich und freut sich über ein ruhiges Plätzchen.',
          action: { type: 'pet', target: pet.id }
        });
      }
    }

    // 8. Ungelesene Nachbarschafts-Post (nach dem Einzug)
    if (!this._isOnboardingProtected() && this.neighborhood?.mailbox?.hasUnreadMail) {
      alerts.push({
        id: 'unread_mail',
        severity: 'info',
        icon: '📬',
        label: 'Neue Post im Briefkasten!',
        detail: 'Opa Emil hat eine liebe Postkarte mit Talern gebracht.',
        action: { type: 'focusMailbox', target: 'living' }
      });
    }

    // 9. Freischaltbereite neue Zimmer (genug Taler + Raum- & Hausstufen-Voraussetzung erfüllt!)
    for (const roomId of ['kitchen', 'garden', 'loft', 'bedroom', 'atelier']) {
      if (this.unlockedRooms.has(roomId)) continue;
      const room = ROOMS[roomId];
      if (!room) continue;
      if (this.canUnlockRoom(roomId)) {
        alerts.push({
          id: `unlock_ready_${roomId}`,
          severity: 'info',
          icon: room.icon || '✨',
          label: `${room.name} bereit zum Freischalten!`,
          detail: `Du hast genug Taler (${room.unlockCost} 🪙) für das neue Zimmer!`,
          action: { type: 'modal', target: 'progress' }
        });
      }
    }

    if (alerts.length === 0) {
      return [
        {
          id: 'all_good',
          severity: 'good',
          icon: '✨',
          label: 'Alles bestens!',
          detail: 'Alle Tiere sind versorgt & fröhlich.'
        }
      ];
    }

    const order = { urgent: 0, warn: 1, info: 2, good: 3 };
    alerts.sort((a, b) => (order[a.severity] ?? 3) - (order[b.severity] ?? 3));
    return alerts;
  },

  getPetCareSummary(petOrId) {
    const pet = typeof petOrId === 'string' ? this.getPetById(petOrId) : petOrId;
    if (!pet || !pet.mind) return null;
    const mind = pet.mind;

    const mkBar = (id, label, icon, value, warnAt = 0.35, urgentAt = 0.2) => {
      const v = Math.round(clamp(Number.isFinite(value) ? value : 0.5, 0, 1) * 1000) / 1000;
      const pct = Math.round(v * 100);
      const status = v <= urgentAt ? 'urgent' : v <= warnAt ? 'warn' : 'ok';
      return { id, label, icon, value: v, pct, status };
    };

    const coreNeeds = [
      mkBar('hunger', 'Sattheit', '🍲', 1 - mind.hunger, 0.32, 0.20),
      mkBar('thirst', 'Wasser', '💧', 1 - mind.thirst, 0.32, 0.20),
      mkBar('hygiene', 'Toilette', '🫧', 1 - mind.bowel, 0.32, 0.20),
      mkBar('energy', 'Energie', '⚡', mind.energy, 0.30, 0.18)
    ];

    const wellbeingNeeds = [
      mkBar('grooming', 'Fellpflege', '🪮', mind.hygiene, 0.36, 0.22),
      mkBar('mood', 'Freude', '💕', mind.happiness, 0.45, 0.32),
      mkBar('play', 'Spiellust', '🧶', mind.play, 0.22, 0.10),
      mkBar('calm', 'Entspannung', '🌿', 1 - mind.solitude, 0.35, 0.22)
    ];

    const warnings = mind.getCareWarnings({
      foodBowl: this.bowls.food,
      waterBowl: this.bowls.water,
      litterDirt: this.litterDirt
    });

    return {
      petId: pet.id,
      name: pet.name,
      species: pet.species,
      room: pet.room,
      coreNeeds,
      wellbeingNeeds,
      warnings,
      health: mind.getHealthSummary(),
      manners: {
        value: mind.manners,
        pct: Math.round(clamp(mind.manners, 0, 1) * 100),
        label: mind.getMannersLabel(),
        scoldCount: mind.scoldCount || 0
      },
      traits: {
        axes: mind.getPersonalityAxes(),
        speciesTraits: mind.getSpeciesTraitsSummary(),
        quirks: [...mind.quirks],
        topLikes: mind.getTopLikes()
      }
    };
  },

  // ---------------------------------------------------------------------------
  // 18 Entdecker-Sticker („Wusel-Entdeckerbuch“)
  // ---------------------------------------------------------------------------

  unlockSticker(stickerId, { silent = false } = {}) {
    const sticker = STICKER_MAP.get(stickerId);
    if (!this.unlockedStickers) this.unlockedStickers = new Set();
    if (!sticker || this.unlockedStickers.has(stickerId)) {
      return {
        ok: false,
        alreadyUnlocked: this.unlockedStickers.has(stickerId),
        unlockedCount: this.unlockedStickers.size,
        totalCount: STICKERS.length
      };
    }

    this.unlockedStickers.add(stickerId);
    const coins = silent ? 0 : (sticker.rewardCoins || 0);
    const bells = silent ? 0 : (sticker.rewardBells || 0);
    if (!silent) {
      this.coins += coins;
      this.bells += bells;
      this._addJournal(
        '🏅',
        `Neuer Entdecker-Sticker: „${sticker.title}“!${coins > 0 || bells > 0 ? ` (+${coins} 🪙${bells > 0 ? ` +${bells} 🔔` : ''})` : ''}`
      );
      this.emit('stickerUnlocked', {
        stickerId,
        sticker,
        coins,
        bells,
        unlockedCount: this.unlockedStickers.size,
        totalCount: STICKERS.length
      });
      this.checkStoryChapters();
      this.emit('stateChanged', { reason: 'stickerUnlocked', stickerId });
      this.save();
    }

    return {
      ok: true,
      sticker,
      coins,
      bells,
      unlockedCount: this.unlockedStickers.size,
      totalCount: STICKERS.length
    };
  },

  checkAllStickers({ silent = false } = {}) {
    const newlyUnlocked = [];
    const tryUnlock = (id) => {
      const res = this.unlockSticker(id, { silent });
      if (res.ok) newlyUnlocked.push(id);
    };

    const distinctTricks = new Set();
    let anyLv3Trick = false;
    let anyFourTricks = false;
    let anyTalentWin = false;
    let anyVet = false;
    let anyGoodManners = false;

    for (const pet of this.pets) {
      const m = pet.mind;
      if (!m) continue;
      const learned = m.getLearnedTricks ? m.getLearnedTricks() : [];
      if (learned.length >= 4) anyFourTricks = true;
      for (const t of learned) {
        distinctTricks.add(t.id);
        if (t.level >= 3) anyLv3Trick = true;
      }
      if ((m.talentShowBestStars || 0) >= 3) anyTalentWin = true;
      if (m.vaccinated || (m.vetCheckups || 0) >= 1) anyVet = true;
      if ((m.scoldCount || 0) >= 1 || (m.manners || 0) >= 0.85) anyGoodManners = true;
    }

    if (distinctTricks.size >= 1) tryUnlock('first_trick');
    if (anyLv3Trick || anyFourTricks || distinctTricks.size >= 4) tryUnlock('trick_master');
    if (anyTalentWin) tryUnlock('talent_winner');

    const hasBestFriends = Object.values(this.relationships || {}).some((r) => r && r.score >= 72);
    if (hasBestFriends) tryUnlock('best_friends');

    const activeMachines = SMART_MACHINES.filter((m) => this.getMachineLevel(m.id) >= 1).length;
    if (activeMachines >= 3) tryUnlock('smart_home');

    if (
      this.unlockedRooms.has('loft') &&
      this.unlockedRooms.has('bedroom') &&
      this.unlockedRooms.has('atelier')
    ) {
      tryUnlock('all_floors');
    }

    if (anyVet) tryUnlock('dr_sonnenschein');
    if (anyGoodManners) tryUnlock('master_manners');

    if (this.seenSeasons && this.seenSeasons.size >= 4) {
      tryUnlock('four_seasons');
    }

    return newlyUnlocked;
  },

  getStickerProgress() {
    const unlocked = this.unlockedStickers || new Set();
    return {
      unlockedCount: unlocked.size,
      totalCount: STICKERS.length,
      items: STICKERS.map((s) => ({
        ...s,
        unlocked: unlocked.has(s.id)
      }))
    };
  }
};
