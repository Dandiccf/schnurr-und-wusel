import * as Catalog from '../data/catalog.js?v=35';
import {
  ROOMS,
  SPECIES,
  QUIRKS,
  ADOPTION_POOL,
  SHOP_ITEMS,
  GARDEN_UPGRADE,
  TOOLS,
  QUEST_TEMPLATES,
  MOMENT_BADGES,
  MUSIC_TRACKS,
  HOUSE_LEVELS,
  SMART_MACHINES,
  TRICKS,
  RELATIONSHIP_TIERS,
  STICKERS,
  HOUSE_EVENTS,
  STARTER_CHOICES,
  ONBOARDING_STEPS,
  STORY_CHAPTERS
} from '../data/catalog.js?v=35';

export const FALLBACK_PET_ACCESSORIES = [
  { id: 'bow', name: 'Rosa Schleife', icon: '🎀', price: 55, currency: 'coins', minHouseLevel: 1, color: '#f08aa8', desc: 'Eine flauschige Schleife fürs Köpfchen.' },
  { id: 'scarf', name: 'Kuschel-Halstuch', icon: '🧣', price: 75, currency: 'coins', minHouseLevel: 1, color: '#e07a5f', desc: 'Warmes Filz-Halstuch für kühle Tage.' },
  { id: 'flowerCrown', name: 'Blütenkranz', icon: '🌸', price: 95, currency: 'coins', minHouseLevel: 1, color: '#f4a7c1', desc: 'Duftender Kranz aus Gänseblümchen.' },
  { id: 'sunglasses', name: 'Sonnenbrille', icon: '🕶️', price: 130, currency: 'coins', minHouseLevel: 2, color: '#3b4252', desc: 'Extra cool im Sonnengarten!' },
  { id: 'partyHat', name: 'Party-Hütchen', icon: '🎉', price: 150, currency: 'coins', minHouseLevel: 2, color: '#f2b749', desc: 'Mit kleinem Pompon für Festtage.' },
  { id: 'crown', name: 'Goldkrone', icon: '👑', price: 4, currency: 'bells', minHouseLevel: 2, color: '#f0be3c', desc: 'Für den kleinen König oder die Königin im Haus.' },
  { id: 'wizardHat', name: 'Zauberhut', icon: '🧙', price: 240, currency: 'coins', minHouseLevel: 3, color: '#5b4b8a', desc: 'Sternenhut mit magischem Glitzer.' },
  { id: 'wings', name: 'Schmetterlings-Flügel', icon: '🦋', price: 6, currency: 'bells', minHouseLevel: 3, color: '#8ac6f2', desc: 'Schimmernde Flügelchen auf dem Rücken.' }
];

export const FALLBACK_ROOM_STYLES = [
  { id: 'classic', name: 'Gemütliches Zuhause', icon: '🏡', price: 0, currency: 'coins', wallHex: '#f4ead8', accentHex: '#d6b084', floorHex: '#c99b6d', desc: 'Warme Creme-Wände und helles Holz.' },
  { id: 'pastel', name: 'Pastell-Blüten', icon: '🌸', price: 120, currency: 'coins', wallHex: '#fce8ef', accentHex: '#f2b5cc', floorHex: '#e8d0ba', desc: 'Zartes Rosé mit frühlingshafter Wärme.' },
  { id: 'woodland', name: 'Waldkuschel', icon: '🌲', price: 165, currency: 'coins', wallHex: '#e6f0e4', accentHex: '#7da684', floorHex: '#a77b54', desc: 'Sanftes Salbeigrün und warmes Eichenholz.' },
  { id: 'starry', name: 'Sternennacht', icon: '🌙', price: 4, currency: 'bells', wallHex: '#dce4f7', accentHex: '#7a8cc9', floorHex: '#9d8c7a', desc: 'Verträumtes Nachtblau mit goldenem Schimmer.' },
  { id: 'ocean', name: 'Meeresbrise', icon: '🐚', price: 210, currency: 'coins', wallHex: '#e0f4f7', accentHex: '#6cb7c7', floorHex: '#d7be98', desc: 'Luftiges Türkis und heller Sandboden.' }
];

export function getPetAccessoriesCatalog() {
  const fromCatalog = Array.isArray(Catalog.PET_ACCESSORIES) && Catalog.PET_ACCESSORIES.length
    ? Catalog.PET_ACCESSORIES
    : FALLBACK_PET_ACCESSORIES;
  const byId = new Map();
  for (const item of fromCatalog) {
    if (item?.id) byId.set(item.id, item);
  }
  for (const item of SHOP_ITEMS) {
    if (item?.category === 'accessory' && item.id && !byId.has(item.id)) {
      byId.set(item.id, {
        minHouseLevel: 1,
        color: '#e2953d',
        ...item
      });
    }
  }
  return [...byId.values()];
}

export function getRoomStylesCatalog() {
  return Array.isArray(Catalog.ROOM_STYLES) && Catalog.ROOM_STYLES.length
    ? Catalog.ROOM_STYLES
    : FALLBACK_ROOM_STYLES;
}

export function formatFriendlyLockReason(res, fallback = 'Gerade noch nicht möglich.') {
  if (!res) return fallback;
  if (typeof res.message === 'string' && res.message.trim()) return res.message;
  const r = res.reason;
  if (r === 'insufficient_coins' || r === 'not_enough_coins') return 'Nicht genug Pfoten-Taler!';
  if (r === 'insufficient_bells' || r === 'not_enough_bells') return '🔔 Nicht genug Goldene Glöckchen!';
  if (r === 'house_level_too_low' || r === 'locked') {
    const reqLvl = res.minHouseLevel || res.requiredLevel || 2;
    return `🔒 Erst ab Haus-Stufe ${reqLvl} freischaltbar!`;
  }
  if (r === 'requires_room') {
    const reqName = ROOMS[res.requiresRoom]?.name || 'den vorherigen Raum';
    return `🔒 Schalte zuerst ${reqName} frei!`;
  }
  if (r === 'already_owned') return '✓ Gehört dir bereits!';
  if (r === 'room_full') return '🏡 In diesem Raum ist schon kuschelig voll! Lagere ein Möbelstück kostenlos ein (📦) oder wähle einen anderen Raum.';
  if (r === 'max_pets') return '🐾 Dein Haus ist schon voller kuscheliger Mitbewohner!';
  return fallback;
}

export const EXTRA_QUIRK_META = {
  boxLover: { icon: '📦', name: 'Karton-König', desc: 'Liebt Pappkartons und kuschelige Verstecke.' },
  playful: { icon: '🎾', name: 'Ball-Profi', desc: 'Immer bereit für eine fröhliche Apportier-Runde.' },
  loyal: { icon: '💛', name: 'Treues Herz', desc: 'Folgt dir freudig durchs ganze Puppenhaus.' }
};

export function getQuirkMeta(qId) {
  if (QUIRKS[qId]) return QUIRKS[qId];
  if (EXTRA_QUIRK_META[qId]) return EXTRA_QUIRK_META[qId];
  return { icon: '✨', name: String(qId || 'Eigenheit'), desc: '' };
}

export function getOnboardingData(sim) {
  const stepsCatalog = Array.isArray(ONBOARDING_STEPS) ? ONBOARDING_STEPS : [];
  const raw = typeof sim?.getOnboardingState === 'function' ? sim.getOnboardingState() : null;
  const active = Boolean(raw ? (raw.active ?? sim?.onboardingActive) : sim?.onboardingActive);
  const totalSteps = Math.max(1, Number(raw?.totalSteps || raw?.total || stepsCatalog.length) || 5);

  let completedIds = new Set();
  if (raw?.completedIds instanceof Set) completedIds = raw.completedIds;
  else if (Array.isArray(raw?.completedIds)) completedIds = new Set(raw.completedIds);
  else if (raw?.completedSteps instanceof Set) completedIds = raw.completedSteps;
  else if (Array.isArray(raw?.completedSteps)) completedIds = new Set(raw.completedSteps);

  let stepIndex = 0;
  let currentStep = null;
  if (raw?.currentStep && typeof raw.currentStep === 'object') {
    currentStep = raw.currentStep;
    const foundIdx = stepsCatalog.findIndex((s) => s.id === currentStep.id);
    stepIndex = Number.isFinite(raw.stepIndex) ? raw.stepIndex : (foundIdx >= 0 ? foundIdx : Math.max(0, (currentStep.step || 1) - 1));
  } else if (raw?.step && typeof raw.step === 'object') {
    currentStep = raw.step;
    const foundIdx = stepsCatalog.findIndex((s) => s.id === currentStep.id);
    stepIndex = Number.isFinite(raw.stepIndex) ? raw.stepIndex : (foundIdx >= 0 ? foundIdx : Math.max(0, (currentStep.step || 1) - 1));
  } else {
    const rawIdx = Number.isFinite(raw?.stepIndex)
      ? raw.stepIndex
      : (Number.isFinite(raw?.stepNumber) ? raw.stepNumber - 1 : completedIds.size);
    stepIndex = Math.max(0, Math.min(stepsCatalog.length - 1, rawIdx));
    currentStep = stepsCatalog[stepIndex] || null;
  }

  if (currentStep) {
    const fallbackStep = stepsCatalog.find((s) => s.id === currentStep.id) || stepsCatalog[stepIndex] || {};
    currentStep = {
      ...fallbackStep,
      ...currentStep,
      step: Number(currentStep.step || fallbackStep.step || stepIndex + 1)
    };
  }

  const completedCount = Number.isFinite(raw?.completedCount)
    ? raw.completedCount
    : (completedIds.size > 0 ? completedIds.size : stepIndex);

  return {
    active: active && Boolean(currentStep),
    stepIndex,
    stepNum: Math.min(totalSteps, Math.max(1, Number(currentStep?.step || stepIndex + 1))),
    totalSteps,
    completedCount: Math.max(0, Math.min(totalSteps, completedCount)),
    completedIds,
    currentStep,
    steps: stepsCatalog
  };
}

export function getStoryChaptersData(sim) {
  const catalog = Array.isArray(STORY_CHAPTERS) ? STORY_CHAPTERS : [];
  const raw = typeof sim?.getStoryChapters === 'function' ? sim.getStoryChapters() : null;
  const rawList = Array.isArray(raw)
    ? raw
    : (Array.isArray(raw?.chapters) ? raw.chapters : null);

  if (rawList && rawList.length > 0) {
    let foundActive = false;
    const chapters = rawList.map((entry, idx) => {
      const base = catalog.find((c) => c.id === entry.id) || catalog[idx] || {};
      const tasks = Array.isArray(entry.tasks)
        ? entry.tasks.map((t) => ({
            label: t.label || t.title || t.text || 'Aufgabe',
            done: Boolean(t.done ?? t.completed),
            progressText: t.progressText || t.progress || ''
          }))
        : (Array.isArray(entry.goals)
            ? entry.goals.map((t) => ({
                label: t.label || t.title || t.text || 'Aufgabe',
                done: Boolean(t.done ?? t.completed),
                progressText: t.progressText || t.progress || ''
              }))
            : []);
      const doneCount = tasks.filter((t) => t.done).length;
      const done = Boolean(entry.completed ?? entry.done ?? (tasks.length > 0 && doneCount >= tasks.length));
      let active = Boolean(entry.active ?? entry.isCurrent ?? entry.current);
      if (!done && !foundActive && !rawList.some((c) => c.active || c.isCurrent || c.current)) {
        active = true;
      }
      if (active) foundActive = true;
      const pct = typeof entry.pct === 'number'
        ? clampPct(entry.pct)
        : typeof entry.progressPct === 'number'
          ? clampPct(entry.progressPct)
          : (done ? 100 : (tasks.length > 0 ? clampPct((doneCount / tasks.length) * 100) : 0));

      return {
        id: entry.id || base.id || `ch_${idx + 1}`,
        num: Number(entry.num ?? base.num ?? idx + 1),
        icon: entry.icon || base.icon || '📖',
        title: entry.title || base.title || `Kapitel ${idx + 1}`,
        subtitle: entry.subtitle || base.subtitle || '',
        goalSummary: entry.goalSummary || base.goalSummary || '',
        rewardCoins: Number(entry.rewardCoins ?? base.rewardCoins ?? 0),
        rewardBells: Number(entry.rewardBells ?? base.rewardBells ?? 0),
        done,
        active: !done && active,
        pct,
        tasks,
        doneCount,
        totalTasks: tasks.length
      };
    });
    const completedCount = chapters.filter((c) => c.done).length;
    const currentChapter = chapters.find((c) => c.active) || chapters.find((c) => !c.done) || chapters[chapters.length - 1] || null;
    return { chapters, completedCount, totalCount: chapters.length, currentChapter };
  }

  // Zuverlässiger Fallback aus dem aktuellen Simulationsstand
  const unlocked = sim?.unlockedRooms instanceof Set ? sim.unlockedRooms : new Set(['living']);
  const pets = Array.isArray(sim?.pets) ? sim.pets : [];
  const completedQuests = Number(sim?.completedQuestsCount) || 0;
  const vaxOrVet = pets.some((p) => getPetHealthInfo(p).vaccinated || getPetHealthInfo(p).vetCheckups > 0);
  const machinesBuilt = Object.values(sim?.machines || {}).filter((lvl) => Number(lvl) >= 1).length;
  const stickerCount = sim?.unlockedStickers instanceof Set
    ? sim.unlockedStickers.size
    : (Array.isArray(sim?.unlockedStickers) ? sim.unlockedStickers.length : 0);
  const talentShows = Number(sim?.talentShowCount || sim?.talentShowsCompleted || 0);
  const bestShowStars = Number(sim?.bestTalentShowStars || 0);

  const taskDefsById = {
    ch1_move_in: [
      { label: 'Küche & Futterbar öffnen', done: unlocked.has('kitchen') },
      { label: 'Tür zum Sonnengarten öffnen', done: unlocked.has('garden') },
      { label: 'Einzugs-Onboarding abschließen', done: !sim?.onboardingActive && unlocked.has('garden') }
    ],
    ch2_new_friends: [
      { label: 'Ein 2. Tier adoptieren', done: pets.length >= 2, progressText: `${Math.min(2, pets.length)}/2` },
      { label: '1 Wusel-Wunsch erfüllen', done: completedQuests >= 1, progressText: `${Math.min(1, completedQuests)}/1` },
      { label: 'Dr. Sonnenschein besuchen', done: vaxOrVet }
    ],
    ch3_loft_adventure: [
      { label: 'Kuschel-Dachboden freischalten', done: unlocked.has('loft') },
      { label: '1 Smart-Helfer-Maschine bauen', done: machinesBuilt >= 1, progressText: `${Math.min(1, machinesBuilt)}/1` },
      { label: 'Bei der Talent-Show auftreten', done: talentShows >= 1 || bestShowStars >= 1 }
    ],
    ch4_dream_floor: [
      { label: 'Traum-Schlafzimmer (2. Stock) öffnen', done: unlocked.has('bedroom') },
      { label: '5 Entdecker-Sticker sammeln', done: stickerCount >= 5, progressText: `${Math.min(5, stickerCount)}/5` },
      { label: '2 Smart-Helfer ausbauen', done: machinesBuilt >= 2, progressText: `${Math.min(2, machinesBuilt)}/2` }
    ],
    ch5_bubble_atelier: [
      { label: 'Seifenblasen-Atelier freischalten', done: unlocked.has('atelier') },
      { label: 'Seifenblasen-Maschine oder Teich-Pavillon aktivieren', done: Boolean(sim?.bubbleMachineActive || sim?.gardenUpgraded) }
    ],
    ch6_paradise: [
      { label: '4+ tierische Mitbewohner im Haus', done: pets.length >= 4, progressText: `${Math.min(4, pets.length)}/4` },
      { label: 'Mind. 3★ in der Talent-Show holen', done: bestShowStars >= 3 },
      { label: '10+ Entdecker-Sticker sammeln', done: stickerCount >= 10, progressText: `${Math.min(10, stickerCount)}/10` }
    ]
  };

  let assignedActive = false;
  const chapters = catalog.map((ch) => {
    const tasks = taskDefsById[ch.id] || [];
    const doneCount = tasks.filter((t) => t.done).length;
    const done = tasks.length > 0 && doneCount >= tasks.length;
    const active = !done && !assignedActive;
    if (active) assignedActive = true;
    const pct = done ? 100 : (tasks.length > 0 ? clampPct((doneCount / tasks.length) * 100) : 0);
    return {
      ...ch,
      done,
      active,
      pct,
      tasks,
      doneCount,
      totalTasks: tasks.length
    };
  });
  const completedCount = chapters.filter((c) => c.done).length;
  const currentChapter = chapters.find((c) => c.active) || chapters[chapters.length - 1] || null;
  return { chapters, completedCount, totalCount: chapters.length, currentChapter };
}

export function coinIcon() {
  return '<span class="coin-inline" aria-hidden="true"></span>';
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatWithCoins(str) {
  return escapeHtml(str).replace(/🪙/g, coinIcon());
}

export const SPECIES_TRAITS_FALLBACK = {
  dog: ['🎾 Apportiert Bälle', '👃 Schnüffel-Spur', '🐾 Folgt dir treu', '🛡️ Meldet Besuch'],
  cat: ['🧗 Kletter-Akrobat', '🐾 Pirschen & Kicken', '📦 Karton-König', '😼 Eigener Kopf'],
  rabbit: ['🦘 Binky-Sprünge', '🦶 Warn-Klopfen', '🌿 Garten-Mümmler', '👂 Ohr-Radar'],
  hamster: ['🐹 Stopft Backen', '🎡 Laufrad-Sprint', '🌙 Abend-Wusler', '🕳️ Kuschel-Höhle'],
  bird: ['🪽 Echter 3D-Flug', '🎵 Lied-Gesang', '🪶 Hochsitz-Späher', '✨ Feder-Putz']
};

export const SPECIES_ADOPT_SIGNATURE = {
  dog: '🎾 Apportiert & folgt dir treu',
  cat: '🧗 Klettert & pirscht',
  rabbit: '🦘 Binky-Sprünge & Klopfen',
  hamster: '🐹 Stopft Backen & Laufrad',
  bird: '🪽 Echter 3D-Flug & Gesang'
};

export const SEASON_META = {
  spring: { icon: '🌸', label: 'Frühling', cls: 'season-spring' },
  summer: { icon: '☀️', label: 'Sommer', cls: 'season-summer' },
  autumn: { icon: '🍂', label: 'Herbst', cls: 'season-autumn' },
  winter: { icon: '❄️', label: 'Winter', cls: 'season-winter' }
};

export const ACTIVE_AILMENTS = new Set(['pawSplinter', 'sniffles', 'tummyAche']);

export const VET_CONDITION_FALLBACK = {
  pawSplinter: {
    icon: '🩹',
    label: 'Kleiner Pfoten-Splitter',
    shortLabel: 'Pfoten-Splitter',
    desc: 'Hat sich beim Toben einen winzigen Splitter eingetreten.',
    treatLabel: 'Pfote versorgen',
    treatCost: 20
  },
  sniffles: {
    icon: '🤧',
    label: 'Leichter Schnupfen',
    shortLabel: 'Schnupfen',
    desc: 'Niest ab und zu und wünscht sich eine warme Kräuter-Kur.',
    treatLabel: 'Kräuter-Kur',
    treatCost: 20
  },
  tummyAche: {
    icon: '🤢',
    label: 'Kleines Bauchgrummeln',
    shortLabel: 'Bauchgrummeln',
    desc: 'Hat etwas hastig gemümmelt und mag sanfte Schonkost.',
    treatLabel: 'Bauch beruhigen',
    treatCost: 20
  },
  checkupDue: {
    icon: '🩺',
    label: 'Vorsorge-Checkup fällig',
    shortLabel: 'Checkup fällig',
    desc: 'Zeit für eine freundliche Routine-Kontrolle bei Dr. Sonnenschein.',
    treatLabel: 'Kontrolle',
    treatCost: 15
  }
};

export function getPetHealthInfo(pet) {
  const raw = pet?.mind?.getHealthSummary?.() || null;
  const health = typeof raw?.health === 'number'
    ? Math.max(0, Math.min(1, raw.health))
    : (typeof pet?.mind?.health === 'number' ? Math.max(0, Math.min(1, pet.mind.health)) : 1);
  const healthPct = typeof raw?.healthPct === 'number'
    ? Math.max(0, Math.min(100, Math.round(raw.healthPct)))
    : Math.round(health * 100);
  const condition = raw?.condition ?? pet?.mind?.condition ?? null;
  const isAilment = ACTIVE_AILMENTS.has(condition);
  const fallbackMeta = condition ? VET_CONDITION_FALLBACK[condition] || null : null;
  const rawMeta = raw?.conditionMeta || null;
  const conditionMeta = (rawMeta || fallbackMeta)
    ? {
        icon: rawMeta?.icon || rawMeta?.emoji || fallbackMeta?.icon || '🩺',
        label: rawMeta?.label || rawMeta?.name || rawMeta?.title || fallbackMeta?.label || 'Gesundheits-Hinweis',
        shortLabel: rawMeta?.shortLabel || rawMeta?.label || rawMeta?.name || fallbackMeta?.shortLabel || 'Hinweis',
        desc: rawMeta?.desc || rawMeta?.description || rawMeta?.hint || fallbackMeta?.desc || '',
        treatLabel: rawMeta?.treatLabel || fallbackMeta?.treatLabel || 'Behandeln',
        treatCost: Number.isFinite(rawMeta?.treatCost) ? rawMeta.treatCost : (fallbackMeta?.treatCost ?? 20)
      }
    : null;
  const vaccinated = Boolean(raw?.vaccinated ?? pet?.mind?.vaccinated);
  const vetCheckups = Number.isFinite(raw?.vetCheckups)
    ? raw.vetCheckups
    : (Number.isFinite(pet?.mind?.vetCheckups) ? pet.mind.vetCheckups : 0);
  const needsVet = Boolean(raw?.needsVet ?? isAilment);
  const badgeText = raw?.badgeText || (isAilment ? conditionMeta?.shortLabel : vaccinated ? 'Geimpft' : 'Gesund');
  const badgeTone = raw?.badgeTone || (isAilment ? 'warn' : 'good');
  return {
    health,
    healthPct,
    condition,
    conditionMeta,
    vaccinated,
    vetCheckups,
    needsVet,
    isAilment,
    badgeText,
    badgeTone
  };
}

export function getSpeciesTraitBadges(pet) {
  const raw = pet?.mind?.getSpeciesTraitsSummary?.();
  if (Array.isArray(raw) && raw.length) {
    const mapped = raw
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') {
          const icon = item.icon || item.emoji || '';
          const text = item.label || item.name || item.text || '';
          return `${icon} ${text}`.trim();
        }
        return '';
      })
      .filter(Boolean);
    if (mapped.length) return mapped;
  } else if (typeof raw === 'string' && raw.trim()) {
    const parts = raw.split(/\s*·\s*/).map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts;
  }
  return SPECIES_TRAITS_FALLBACK[pet?.species] || ['🐾 Einzigartiges Wesen'];
}

export function getSpeciesAdoptSignature(species) {
  return SPECIES_ADOPT_SIGNATURE[species] || '🐾 Einzigartiges Verhalten';
}

export function getActivePetMischief(pet, time) {
  const m = pet?.mischief;
  if (!m) return null;
  if (typeof m.expiresAt === 'number' && typeof time === 'number' && m.expiresAt <= time) {
    return null;
  }
  return m;
}

export function getPetMannersInfo(pet) {
  const raw = typeof pet?.mind?.manners === 'number' ? pet.mind.manners : 0.5;
  const manners = Math.max(0, Math.min(1, raw));
  const mannersPct = Math.round(manners * 100);
  const labelFromMind = pet?.mind?.getMannersLabel?.();
  const mannersLabel = typeof labelFromMind === 'string' && labelFromMind.trim()
    ? labelFromMind.trim()
    : (mannersPct >= 80 ? 'Vorbildlich' : mannersPct >= 60 ? 'Wohlerzogen' : mannersPct >= 40 ? 'Verspielt' : 'Frechdachs');
  const tone = mannersPct >= 75 ? 'manners-good' : mannersPct >= 45 ? 'manners-mid' : 'manners-wild';
  return { manners, mannersPct, mannersLabel, tone };
}

export function getPetTrickProgress(pet, trickId) {
  const raw = pet?.mind?.tricks?.[trickId];
  if (!raw || typeof raw !== 'object') {
    return { level: 0, xp: 0, count: 0 };
  }
  return {
    level: Math.max(0, Math.min(3, Math.floor(Number(raw.level) || 0))),
    xp: Math.max(0, Number(raw.xp) || 0),
    count: Math.max(0, Math.floor(Number(raw.count) || 0))
  };
}

export function getPetLearnedTrickStats(pet) {
  const catalog = Array.isArray(TRICKS) ? TRICKS : [];
  let learnedCount = 0;
  let totalStars = 0;
  let bestTrick = null;
  let bestLevel = 0;
  for (const t of catalog) {
    const p = getPetTrickProgress(pet, t.id);
    if (p.level >= 1) {
      learnedCount++;
      totalStars += p.level;
      if (p.level > bestLevel || (p.level === bestLevel && t.difficulty > (bestTrick?.difficulty || 0))) {
        bestLevel = p.level;
        bestTrick = t;
      }
    }
  }
  const bondLvl = 1 + Math.floor(Math.max(0, Number(pet?.mind?.bond) || 0) / 15);
  const happy = Number(pet?.mind?.happiness ?? 0.75);
  const score = totalStars * 0.42 + learnedCount * 0.22 + Math.min(1.1, bondLvl * 0.18) + happy * 0.7;
  const estStars = Math.max(1, Math.min(5, Math.round(0.9 + score)));
  return { learnedCount, totalCount: catalog.length || 6, totalStars, maxStars: (catalog.length || 6) * 3, bestTrick, estStars };
}

export function formatMasteryStars(level, max = 3) {
  const n = Math.max(0, Math.min(max, Math.floor(Number(level) || 0)));
  return '★'.repeat(n) + '☆'.repeat(max - n);
}

export function getPetRelationshipsData(sim, pet) {
  if (!pet) return [];
  const raw = typeof sim?.getPetRelationships === 'function' ? sim.getPetRelationships(pet.id) : null;
  if (Array.isArray(raw)) {
    return raw.map((r) => {
      const score = Number(r?.score) || 0;
      const pct = typeof r?.pct === 'number'
        ? clampPct(r.pct)
        : clampPct(score <= 1 ? score * 100 : score);
      const tier = r?.tier && typeof r.tier === 'object'
        ? {
            label: r.tier.label || 'Bekannte',
            icon: r.tier.icon || '🙂',
            color: r.tier.color || '#6b95b5'
          }
        : _resolveRelTier(pct);
      return {
        otherPetId: r?.otherPetId || r?.petId || r?.id || '',
        otherName: r?.otherName || r?.name || 'Mitbewohner',
        otherSpecies: r?.otherSpecies || r?.species || 'cat',
        score,
        tier,
        pct
      };
    });
  }
  const others = Array.isArray(sim?.pets) ? sim.pets.filter((o) => o.id !== pet.id) : [];
  return others.map((o) => {
    const rawScore = Number(pet?.mind?.friends?.[o.id]) || 0;
    const pct = clampPct(rawScore <= 1 ? rawScore * 100 : rawScore);
    return {
      otherPetId: o.id,
      otherName: o.name,
      otherSpecies: o.species,
      score: pct,
      tier: _resolveRelTier(pct),
      pct
    };
  });
}

export function _resolveRelTier(pct) {
  const tiers = Array.isArray(RELATIONSHIP_TIERS) && RELATIONSHIP_TIERS.length
    ? RELATIONSHIP_TIERS
    : [{ min: 0, label: 'Kennenlernen', icon: '👋', color: '#9c8a79' }];
  let picked = tiers[0];
  for (const t of tiers) {
    if (pct >= (t.min || 0)) picked = t;
  }
  return { label: picked.label, icon: picked.icon, color: picked.color };
}

export function getStickerProgressData(sim) {
  const raw = typeof sim?.getStickerProgress === 'function' ? sim.getStickerProgress() : null;
  if (raw && Array.isArray(raw.items)) {
    const items = raw.items;
    const totalCount = Number.isFinite(raw.totalCount) ? raw.totalCount : items.length;
    const unlockedCount = Number.isFinite(raw.unlockedCount)
      ? raw.unlockedCount
      : items.filter((i) => i.unlocked).length;
    return { unlockedCount, totalCount, items };
  }
  const catalog = Array.isArray(STICKERS) ? STICKERS : [];
  const unlockedSet = sim?.unlockedStickers instanceof Set
    ? sim.unlockedStickers
    : new Set(Array.isArray(sim?.unlockedStickers) ? sim.unlockedStickers : []);
  const items = catalog.map((s) => ({
    ...s,
    unlocked: unlockedSet.has(s.id)
  }));
  return {
    unlockedCount: items.filter((i) => i.unlocked).length,
    totalCount: items.length,
    items
  };
}

export const STICKER_CATEGORIES = [
  { id: 'tricks', icon: '🎓', label: 'Tricks & Talent-Show' },
  { id: 'social', icon: '❤️', label: 'Freundschaft & Nachbarschaft' },
  { id: 'house', icon: '🏡', label: 'Haus & Smart-Helfer' },
  { id: 'care', icon: '🩺', label: 'Pflege & Manieren' },
  { id: 'world', icon: '✨', label: 'Welt & Überraschungen' }
];

export function getRequestActionIcon(req) {
  if (!req) return '💕';
  if (req.icon) return req.icon;
  const k = String(req.kind || req.type || '').toLowerCase();
  if (k.includes('ribbon') || k.includes('band')) return '🎀';
  if (k.includes('ball') || k.includes('play') || k.includes('laser')) return '🎾';
  if (k.includes('treat') || k.includes('snack')) return '🍤';
  if (k.includes('brush') || k.includes('groom')) return '🪮';
  if (k.includes('gift')) return '🎁';
  if (k.includes('feed') || k.includes('food')) return '🍽️';
  if (k.includes('water') || k.includes('drink')) return '💧';
  return '💕';
}

export const GENERIC_IDLE_ACTION_LABELS = new Set([
  'schaut sich um',
  'entspannt sich',
  'ruht sich aus',
  'wartet',
  'steht herum',
  'schlendert herum',
  'schlendert durchs zimmer'
]);

export function pickActionBubbleIcon(pet, label) {
  const st = String(pet?.state || '').toLowerCase();
  const low = String(label || '').toLowerCase();
  if (st === 'sleep') return '😴';
  if (st === 'eat' || low.includes('fress') || low.includes('leckerli') || low.includes('mümmel') || low.includes('futternapf')) return '🍽️';
  if (st === 'drink' || low.includes('trink') || low.includes('wassernapf')) return '💧';
  if (st === 'groom' || low.includes('putzt') || low.includes('fell')) return '✨';
  if (st === 'knead' || low.includes('tretel') || low.includes('knet')) return '🐾';
  if (st === 'carried' || low.includes('getragen')) return '🤲';
  if (st === 'watchtv' || low.includes('fernseh') || low.includes('tv')) return '📺';
  if (low.includes('spieluhr') || low.includes('melodie') || low.includes('singt') || st === 'sing') return '🎵';
  if (low.includes('flieg') || low.includes('flatter') || st === 'fly') return '🪽';
  if (low.includes('kletter') || low.includes('springt') || low.includes('treppe') || low.includes('stufen')) return '🧗';
  if (low.includes('ball') || low.includes('apportier') || low.includes('spiel') || low.includes('feder')) return '🎾';
  if (low.includes('lichtpunkt') || low.includes('laser')) return '🔴';
  if (low.includes('fenster') || low.includes('gewitter') || low.includes('regen') || low.includes('sonne')) return '🪟';
  if (low.includes('laufrad')) return '🎡';
  if (low.includes('kratz')) return '🪵';
  if (low.includes('katzenklo')) return '🧹';
  if (low.includes('freund') || low.includes('besuch') || low.includes('begrüßt') || st === 'social') return '💛';
  if (low.includes('trick') || low.includes('verbeug') || low.includes('pfote')) return '⭐';
  if (low.includes('schelm') || low.includes('unfug') || low.includes('stibitz')) return '😼';
  return '💭';
}

// Element A: Entscheidet streng & priorisiert, ob ein Tier WIRKLICH eine Spieler-Interaktion braucht (max. 1 Shortcut-Button)
export function resolvePetActionShortcut(pet, time = null, sim = null) {
  if (!pet) return null;
  const mind = pet.mind || {};
  const isSleeping = pet.state === 'sleep';
  const hInfo = getPetHealthInfo(pet);
  const hasActiveIllness = Boolean(
    hInfo.isAilment || (mind.condition && mind.condition !== 'checkupDue')
  );

  // STRENGE SCHLAF-REGEL: Im Schlaf erscheinen KEINE Spiel-/Ball-/Band-/Bürsten-/Streicheln-/Wunsch-Buttons!
  // Einzige Ausnahme: echte Krankheit/Verletzung (`mind.condition`) → 🩺, damit man immer helfen kann.
  if (isSleeping) {
    if (hasActiveIllness) {
      const condLabel = hInfo.conditionMeta?.shortLabel || 'Braucht Tierarzt';
      return {
        key: `ill:${hInfo.condition || mind.condition}`,
        icon: '🩺',
        sev: 'sev-urgent',
        tone: 'urgent',
        priority: 3,
        label: condLabel,
        title: `${pet.name}: ${condLabel} – Dr. Sonnenschein rufen!`,
        isMischief: false,
        isRequest: false,
        statusAction: 'vet'
      };
    }
    return null;
  }

  // 1. Frecher Unfug aktiv (`pet.mischief`)
  const mischief = getActivePetMischief(pet, time);
  if (mischief) {
    return {
      key: `mischief:${mischief.id || mischief.kind || 'active'}`,
      icon: '☝️',
      sev: 'sev-urgent',
      tone: 'urgent',
      priority: 3,
      label: mischief.label || 'Macht Unfug',
      title: `${pet.name}: ${mischief.label || 'Macht gerade Unfug'} – Sanft ermahnen!`,
      isMischief: true,
      isRequest: false,
      statusAction: 'scold'
    };
  }

  // 2. Krank / Verletzung (`mind.condition`)
  if (hasActiveIllness) {
    const condLabel = hInfo.conditionMeta?.shortLabel || 'Braucht Tierarzt';
    return {
      key: `ill:${hInfo.condition || mind.condition}`,
      icon: '🩺',
      sev: 'sev-urgent',
      tone: 'urgent',
      priority: 3,
      label: condLabel,
      title: `${pet.name}: ${condLabel} – Dr. Sonnenschein rufen!`,
      isMischief: false,
      isRequest: false,
      statusAction: 'vet'
    };
  }

  // 3. Dringend hungrig (`mind.hunger > 0.62`, wach)
  const hunger = Number(mind.hunger ?? 0);
  if (hunger > 0.62) {
    const urgent = hunger > 0.78;
    return {
      key: urgent ? 'hunger:urgent' : 'hunger:warn',
      icon: '🍽️',
      sev: urgent ? 'sev-urgent' : 'sev-warn',
      tone: urgent ? 'urgent' : 'warn',
      priority: urgent ? 3 : 2,
      label: urgent ? 'Sehr hungrig' : 'Hungrig',
      title: `${pet.name}: ${urgent ? 'Sehr hungrig' : 'Hungrig'} – Tippen zum Füttern!`,
      isMischief: false,
      isRequest: false,
      statusAction: 'feed'
    };
  }

  // 4. Dringend durstig (`mind.thirst > 0.62`, wach)
  const thirst = Number(mind.thirst ?? 0);
  if (thirst > 0.62) {
    const urgent = thirst > 0.78;
    return {
      key: urgent ? 'thirst:urgent' : 'thirst:warn',
      icon: '💧',
      sev: urgent ? 'sev-urgent' : 'sev-warn',
      tone: urgent ? 'urgent' : 'warn',
      priority: urgent ? 3 : 2,
      label: urgent ? 'Sehr durstig' : 'Durstig',
      title: `${pet.name}: ${urgent ? 'Sehr durstig' : 'Durstig'} – Tippen für frisches Wasser!`,
      isMischief: false,
      isRequest: false,
      statusAction: 'water'
    };
  }

  // 5. Fellpflege nötig (`mind.hygiene < 0.35`, wach)
  const hygiene = Number(mind.hygiene ?? mind.cleanliness ?? 1);
  if (hygiene < 0.35) {
    return {
      key: 'hygiene:warn',
      icon: '🪮',
      sev: 'sev-warn',
      tone: 'warn',
      priority: 2,
      label: 'Fellpflege nötig',
      title: `${pet.name}: Fellpflege nötig – Tippen zum Bürsten!`,
      isMischief: false,
      isRequest: false,
      statusAction: 'brush'
    };
  }

  // 6. Echter aktiver Tier-Wunsch (`pet.playerRequest`, wach & `until > time`)
  const req = pet.playerRequest && (time == null || pet.playerRequest.until > time)
    ? pet.playerRequest
    : null;
  if (req) {
    const icon = getRequestActionIcon(req);
    return {
      key: `req:${req.kind || req.type || 'wish'}:${icon}`,
      icon,
      sev: 'sev-wish',
      tone: 'wish',
      priority: 2,
      label: req.label || 'Hat einen Wunsch',
      title: `${pet.name}: ${req.label || 'Hat einen kleinen Wunsch'} – Tippen zum Helfen!`,
      isMischief: false,
      isRequest: true,
      statusAction: req.kind || req.type || 'pet'
    };
  }

  // 7. Impfung / Routine-Checkup fällig (NUR wenn wach, kein dringenderes Bedürfnis & erst ab sinnvoller Spielzeit)
  const simTime = Number(time ?? sim?.time ?? 0);
  const onboardingActive = Boolean(sim?.onboardingActive);
  if (!onboardingActive && simTime >= 150) {
    if (hInfo.condition === 'checkupDue') {
      return {
        key: 'vet:checkup',
        icon: '💉',
        sev: 'sev-info',
        tone: 'info',
        priority: 1,
        label: 'Checkup fällig',
        title: `${pet.name}: Vorsorge-Checkup bei Dr. Sonnenschein fällig!`,
        isMischief: false,
        isRequest: false,
        statusAction: 'vet'
      };
    }
    if (!hInfo.vaccinated) {
      return {
        key: 'vet:vax',
        icon: '💉',
        sev: 'sev-info',
        tone: 'info',
        priority: 1,
        label: 'Impfung möglich',
        title: `${pet.name}: Schutzimpfung bei Dr. Sonnenschein möglich!`,
        isMischief: false,
        isRequest: false,
        statusAction: 'vet_vax'
      };
    }
  }

  return null;
}

// Element B: Rein informative Gedanken- & Gefühls-Sprechblase („Was denkt & tut das Tier gerade?“)
export function resolvePetThoughtBubble(pet, time, isPhone) {
  if (!pet) return null;
  const isSleeping = pet.state === 'sleep';
  const rawThought = pet.thought;
  const thoughtText = typeof rawThought?.text === 'string' ? rawThought.text.trim() : '';
  const hasActiveThought = Boolean(
    thoughtText && (typeof rawThought.until !== 'number' || rawThought.until > time)
  );

  // 1. Echter aktiver Gedanke / Traum (`pet.thought`)
  if (hasActiveThought) {
    return {
      key: `T|${rawThought.icon || ''}|${thoughtText}|${isSleeping ? 'S' : 'W'}`,
      icon: rawThought.icon || (isSleeping ? '😴' : '💭'),
      text: thoughtText,
      mode: isSleeping ? 'sleep' : 'thought'
    };
  }

  // 2. Schlafendes Tier ohne eigenen Traum-Text → sanftes „😴 Zzz…“
  if (isSleeping) {
    return {
      key: 'SLEEP|Zzz',
      icon: '😴',
      text: 'Zzz…',
      mode: 'sleep'
    };
  }

  // 3. iPhone (<= 640px): nur aktive Gedanken (und sanftes Schlaf-Zzz) – kein Dauer-Idle-Text
  if (isPhone) return null;

  // 4. Desktop & iPad (> 640px): liebevolle, ruhige Gedankenblase bei interessanten Aktionen (`pet.actionLabel`)
  const actionLabel = typeof pet.actionLabel === 'string' ? pet.actionLabel.trim() : '';
  if (!actionLabel || actionLabel.length < 4) return null;
  const lowLabel = actionLabel.toLowerCase();
  if (GENERIC_IDLE_ACTION_LABELS.has(lowLabel)) return null;
  if ((pet.state === 'idle' || pet.state === 'wander') && lowLabel.startsWith('schaut sich')) return null;

  const icon = pickActionBubbleIcon(pet, actionLabel);
  return {
    key: `A|${icon}|${actionLabel}`,
    icon,
    text: actionLabel,
    mode: 'action'
  };
}

export function getPetStatusIcons(pet, time = null) {
  const shortcut = resolvePetActionShortcut(pet, time, null);
  if (!shortcut) return [];
  return [{
    key: shortcut.key,
    icon: shortcut.icon,
    tone: shortcut.tone,
    action: shortcut.statusAction,
    priority: shortcut.priority,
    label: shortcut.label
  }];
}

export function getPetUrgentStatusBadge(pet, time = null) {
  const shortcut = resolvePetActionShortcut(pet, time, null);
  if (!shortcut) return null;
  return {
    key: shortcut.key,
    icon: shortcut.icon,
    icons: [shortcut.icon],
    count: 1,
    tone: shortcut.tone,
    action: shortcut.statusAction,
    priority: shortcut.priority || 1,
    title: shortcut.title
  };
}

export function clampPct(v) {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function trafficTone(pct) {
  if (pct < 30) return 'low';
  if (pct < 60) return 'warn';
  return 'good';
}

export function getWarmBondBadge(bondVal) {
  const b = Math.max(0, Number(bondVal) || 0);
  if (b >= 250) return { icon: '✨', label: 'Herzensfreund', tone: 'gold' };
  if (b >= 150) return { icon: '💖', label: 'Seelenverwandt', tone: 'rose' };
  if (b >= 90) return { icon: '🧡', label: 'Beste Freunde', tone: 'warm' };
  if (b >= 45) return { icon: '💛', label: 'Gute Freunde', tone: 'warm' };
  if (b >= 15) return { icon: '🐾', label: 'Vertraut', tone: 'soft' };
  return { icon: '🌱', label: 'Kennenlernen', tone: 'soft' };
}

export function getPetAccessoryMeta(accId) {
  if (!accId) return null;
  return getPetAccessoriesCatalog().find((a) => a.id === accId) || null;
}

export function normalizeTraitKey(raw) {
  return String(raw || '')
    .replace(/^[^\p{L}\p{N}]+/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9äöüß]+/g, '');
}

export function getUniquePetTraits(pet, max = 3) {
  const seen = new Set();
  const out = [];
  const pushTrait = (icon, label, desc = '') => {
    const cleanLabel = String(label || '').trim();
    const key = normalizeTraitKey(cleanLabel);
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push({ icon: icon || '✨', label: cleanLabel, desc });
  };

  const quirks = Array.isArray(pet?.mind?.quirks) ? pet.mind.quirks : [];
  for (const qId of quirks) {
    const qm = getQuirkMeta(qId);
    pushTrait(qm.icon, qm.name, qm.desc || '');
    if (out.length >= max) return out;
  }

  const spTraits = getSpeciesTraitBadges(pet);
  for (const raw of spTraits) {
    const str = String(raw || '').trim();
    if (!str) continue;
    const match = str.match(/^(\S+)\s+(.+)$/);
    if (match && !/[a-zA-ZäöüÄÖÜ0-9]/.test(match[1])) {
      pushTrait(match[1], match[2]);
    } else {
      pushTrait('🐾', str);
    }
    if (out.length >= max) return out;
  }
  return out;
}

export function getPetPrimaryHighlight(sim, pet, care) {
  if (!pet || !care) return null;
  const hInfo = care.healthInfo || getPetHealthInfo(pet);
  const activeMischief = getActivePetMischief(pet, sim?.time);
  const byId = Object.fromEntries([...(care.core || []), ...(care.wellbeing || [])].map((n) => [n.id, n.pct]));
  const satiety = byId.satiety ?? 100;
  const hydration = byId.hydration ?? 100;
  const bladder = byId.bladder ?? 100;
  const energy = byId.energy ?? 100;
  const grooming = byId.grooming ?? 100;

  if (hInfo.isAilment) {
    return {
      severity: 'urgent',
      icon: hInfo.conditionMeta?.icon || '🩺',
      text: hInfo.conditionMeta?.shortLabel || 'Braucht Arzt',
      actionLabel: 'Zum Arzt',
      action: 'open-care'
    };
  }
  if (activeMischief) {
    return {
      severity: 'urgent',
      icon: '☝️',
      text: 'Macht gerade Unfug',
      actionLabel: 'Ermahnen',
      action: 'scold'
    };
  }
  if (satiety < 38) {
    return {
      severity: satiety < 25 ? 'urgent' : 'warn',
      icon: '🍽️',
      text: satiety < 25 ? 'Sehr hungrig' : 'Hungrig',
      actionLabel: 'Füttern',
      action: 'feed'
    };
  }
  if (hydration < 38) {
    return {
      severity: hydration < 25 ? 'urgent' : 'warn',
      icon: '💧',
      text: hydration < 25 ? 'Sehr durstig' : 'Durstig',
      actionLabel: 'Wasser',
      action: 'water'
    };
  }
  if (bladder < 32) {
    return {
      severity: 'warn',
      icon: '🚽',
      text: 'Kistl säubern',
      actionLabel: 'Säubern',
      action: 'litter'
    };
  }
  if (grooming < 38) {
    return {
      severity: 'warn',
      icon: '🪮',
      text: 'Fell bürsten',
      actionLabel: 'Bürsten',
      action: 'brush'
    };
  }
  if (!hInfo.vaccinated) {
    return {
      severity: 'warn',
      icon: '💉',
      text: 'Impfung fällig',
      actionLabel: 'Zum Tierarzt',
      action: 'open-care'
    };
  }
  if (hInfo.condition === 'checkupDue') {
    return {
      severity: 'warn',
      icon: '🩺',
      text: 'Check-up fällig',
      actionLabel: 'Zum Arzt',
      action: 'open-care'
    };
  }
  if (energy < 28) {
    return {
      severity: 'info',
      icon: '😴',
      text: 'Sehr müde',
      actionLabel: 'Zeigen',
      action: 'focus'
    };
  }
  return null;
}

export const SHOP_TOPIC_TAGS = {
  cushion: 'Zum Kuscheln',
  box: 'Versteck & Spiel',
  scratch: 'Kratzen & Klettern',
  wheel: 'Für Hamster',
  perch: 'Für Vögel',
  sun: 'Sonnenplatz',
  toy: 'Spielspaß',
  bowl: 'Futter & Wasser',
  litter: 'Hygiene',
  tv: 'Entspannung'
};

export function getShortShopTag(item) {
  if (!item) return '';
  if (item.shortTag) return item.shortTag;
  if (item.topic && SHOP_TOPIC_TAGS[item.topic]) return SHOP_TOPIC_TAGS[item.topic];
  const raw = String(item.desc || '').trim();
  if (!raw) return '';
  const firstClause = raw.split(/[–—.!]/)[0].trim();
  if (firstClause.length <= 34) return firstClause;
  return `${firstClause.slice(0, 32).trim()}…`;
}

export function formatChapterTitle(ch) {
  if (!ch) return '';
  const rawTitle = String(ch.title || '').trim();
  const num = Number(ch.num || 0);
  if (!rawTitle) return num ? `Kapitel ${num}` : 'Kapitel';
  if (/^kapitel\s*\d+/i.test(rawTitle)) return rawTitle;
  return num ? `Kapitel ${num}: ${rawTitle}` : rawTitle;
}

export const SHORT_MUSIC_STYLES = {
  pfoten_morgen: 'Akustik-Folk',
  kuechen_bossa: 'Bossa Nova',
  garten_walzer: 'Ghibli-Walzer',
  samtpfoten_lofi: 'Cozy Lo-Fi',
  wusel_swing: 'Swing',
  regen_cafe: 'Klavier-Ballade',
  dachboden_traum: 'Spieluhr',
  sternen_groove: 'Sternen-Funk'
};

export function getShortMusicStyle(track) {
  if (!track) return 'Cozy Mix';
  if (track.id && SHORT_MUSIC_STYLES[track.id]) return SHORT_MUSIC_STYLES[track.id];
  const raw = String(track.genre || 'Cozy Mix')
    .split('·')[0]
    .replace(/\b\d+\/\d+-?/g, '')
    .trim();
  return raw || 'Cozy Mix';
}

export function getShortTrickTag(trick) {
  const raw = String(trick?.desc || '').trim();
  if (!raw) return 'Kleiner Kunststück-Trick';
  const firstClause = raw.split(/[–—.!]/)[0].trim();
  if (firstClause.length <= 36) return firstClause;
  return `${firstClause.slice(0, 34).trim()}…`;
}

export function normalizePetDetailTab(tab) {
  const t = String(tab || '').toLowerCase();
  if (t === 'health' || t === 'care' || t === 'vet') return 'care';
  if (t === 'nature' || t === 'tricks' || t === 'traits') return 'tricks';
  if (t === 'diary' || t === 'moments' || t === 'log') return 'moments';
  return 'care';
}

export function normalizeAlbumSubTab(subTab) {
  const t = String(subTab || '').toLowerCase();
  if (t === 'quests' || t === 'goals' || t === 'ziele') return 'quests';
  if (t === 'stickers' || t === 'moments' || t === 'sticker') return 'stickers';
  if (t === 'music' || t === 'jukebox' || t === 'musik') return 'music';
  if (t === 'photos' || t === 'journal' || t === 'galerie' || t === 'gallery') return 'photos';
  return null;
}

export function getPetCareSummaryData(sim, pet) {
  if (!pet) return null;
  const raw = typeof sim?.getPetCareSummary === 'function' ? sim.getPetCareSummary(pet.id) : null;
  const mind = pet.mind || {};
  const healthInfo = getPetHealthInfo(pet);
  const activeMischief = getActivePetMischief(pet, sim?.time);

  const satietyPct = clampPct(
    typeof raw?.satietyPct === 'number' ? raw.satietyPct : (1 - (mind.hunger ?? 0.25)) * 100
  );
  const hydrationPct = clampPct(
    typeof raw?.hydrationPct === 'number' ? raw.hydrationPct : (1 - (mind.thirst ?? 0.2)) * 100
  );
  const bladderPct = clampPct(
    typeof raw?.bladderPct === 'number' ? raw.bladderPct : (1 - (mind.bowel ?? 0.15)) * 100
  );
  const energyPct = clampPct(
    typeof raw?.energyPct === 'number' ? raw.energyPct : (mind.energy ?? 0.75) * 100
  );
  const groomingPct = clampPct(
    typeof raw?.groomingPct === 'number' ? raw.groomingPct : (mind.hygiene ?? mind.cleanliness ?? 0.8) * 100
  );
  const joyPct = clampPct(
    typeof raw?.joyPct === 'number' ? raw.joyPct : (mind.happiness ?? 0.8) * 100
  );
  const playPct = clampPct(
    typeof raw?.playPct === 'number' ? raw.playPct : (mind.play ?? 0.7) * 100
  );
  const calmPct = clampPct(
    typeof raw?.calmPct === 'number' ? raw.calmPct : (1 - (mind.solitude ?? 0.2)) * 100
  );

  const isSluggish = Boolean(
    raw?.isSluggish ??
    raw?.sluggish ??
    mind.isSluggish ??
    mind.sluggish ??
    (energyPct < 24 || healthInfo.healthPct < 60)
  );
  const isVeryHungry = satietyPct < 28;
  const isVeryThirsty = hydrationPct < 28;
  const needsGrooming = groomingPct < 35;

  const warnings = [];
  if (healthInfo.isAilment) {
    warnings.push({
      severity: 'urgent',
      icon: healthInfo.conditionMeta?.icon || '🩺',
      label: healthInfo.conditionMeta?.shortLabel || 'Braucht Tierarzt',
      kind: 'vet'
    });
  }
  if (activeMischief) {
    warnings.push({
      severity: 'urgent',
      icon: '☝️',
      label: 'Macht Unfug!',
      kind: 'mischief'
    });
  }
  if (isVeryHungry) {
    warnings.push({ severity: 'urgent', icon: '🍖', label: 'Sehr hungrig', kind: 'hunger' });
  }
  if (isVeryThirsty) {
    warnings.push({ severity: 'urgent', icon: '💧', label: 'Sehr durstig', kind: 'thirst' });
  }
  if (isSluggish && !healthInfo.isAilment) {
    warnings.push({ severity: 'warn', icon: '😴', label: 'Etwas träge', kind: 'sluggish' });
  }
  if (needsGrooming) {
    warnings.push({ severity: 'warn', icon: '🪮', label: 'Fell pflegen', kind: 'groom' });
  }
  if (!healthInfo.vaccinated) {
    warnings.push({ severity: 'warn', icon: '💉', label: 'Ungeimpft', kind: 'vax' });
  } else if (healthInfo.condition === 'checkupDue') {
    warnings.push({ severity: 'warn', icon: '🩺', label: 'Checkup fällig', kind: 'checkup' });
  }

  const hasUrgent = warnings.some((w) => w.severity === 'urgent');
  const hasAttention = warnings.length > 0;

  return {
    core: [
      { id: 'satiety', icon: '🍖', label: 'Sattheit', pct: satietyPct, tone: trafficTone(satietyPct) },
      { id: 'hydration', icon: '💧', label: 'Wasser', pct: hydrationPct, tone: trafficTone(hydrationPct) },
      { id: 'bladder', icon: '🚽', label: 'Blase', pct: bladderPct, tone: trafficTone(bladderPct) },
      { id: 'energy', icon: '⚡', label: 'Energie', pct: energyPct, tone: trafficTone(energyPct) }
    ],
    wellbeing: [
      { id: 'grooming', icon: '🪮', label: 'Fellpflege', pct: groomingPct, tone: trafficTone(groomingPct) },
      { id: 'joy', icon: '😊', label: 'Freude', pct: joyPct, tone: trafficTone(joyPct) },
      { id: 'play', icon: '🧶', label: 'Spiellust', pct: playPct, tone: trafficTone(playPct) },
      { id: 'calm', icon: '🌿', label: 'Entspannung', pct: calmPct, tone: trafficTone(calmPct) }
    ],
    healthInfo,
    isSluggish,
    isVeryHungry,
    isVeryThirsty,
    needsGrooming,
    warnings,
    hasUrgent,
    hasAttention
  };
}

export function getHouseProgressData(sim) {
  const levels = Array.isArray(HOUSE_LEVELS) && HOUSE_LEVELS.length
    ? HOUSE_LEVELS
    : [{ level: 1, xp: 0, title: 'Gemütlicher Einzug', icon: '🏡', rewardHint: 'Erkunde dein Puppenhaus' }];

  const unlockedRooms = sim?.unlockedRooms instanceof Set ? sim.unlockedRooms : new Set(['living', 'kitchen', 'garden']);
  const hasKitchen = unlockedRooms.has('kitchen');
  const hasGarden = unlockedRooms.has('garden');
  const hasLoft = unlockedRooms.has('loft');
  const hasBedroom = unlockedRooms.has('bedroom');
  const hasAtelier = unlockedRooms.has('atelier');
  const gardenUp = Boolean(sim?.gardenUpgraded);
  const pets = Array.isArray(sim?.pets) ? sim.pets : [];
  const totalAdoptPool = 3 + (Array.isArray(ADOPTION_POOL) ? ADOPTION_POOL.length : 8);
  const tracksTotal = Array.isArray(MUSIC_TRACKS) && MUSIC_TRACKS.length ? MUSIC_TRACKS.length : 8;
  const tracksUnlocked = sim?.unlockedTracks instanceof Set ? sim.unlockedTracks.size : 2;
  const momentsTotal = Array.isArray(MOMENT_BADGES) && MOMENT_BADGES.length ? MOMENT_BADGES.length : 10;
  const momentsUnlocked = sim?.unlockedMoments instanceof Set ? sim.unlockedMoments.size : 0;
  const vaxCount = pets.filter((p) => getPetHealthInfo(p).vaccinated).length;
  const completedQuests = Number(sim?.completedQuestsCount) || 0;
  const furnitureCount = Array.isArray(sim?.furniture) ? sim.furniture.length : 6;
  const totalBondLevels = pets.reduce((sum, p) => sum + Math.max(0, Math.floor((p?.mind?.bond || 0) / 15)), 0);

  const raw = typeof sim?.getHouseProgress === 'function' ? sim.getHouseProgress() : null;

  const fallbackXp =
    completedQuests * 22 +
    Math.max(0, pets.length - 3) * 48 +
    Math.max(0, furnitureCount - 6) * 18 +
    (hasLoft ? 90 : 0) +
    (hasBedroom ? 120 : 0) +
    (hasAtelier ? 130 : 0) +
    (gardenUp ? 110 : 0) +
    Math.max(0, tracksUnlocked - 2) * 28 +
    momentsUnlocked * 24 +
    vaxCount * 20 +
    totalBondLevels * 16;

  const xp = typeof raw?.xp === 'number' ? Math.max(0, Math.round(raw.xp)) : fallbackXp;

  let curLevelObj = levels[0];
  let nextLevelObj = levels[1] || null;
  for (let i = 0; i < levels.length; i++) {
    if (xp >= levels[i].xp) {
      curLevelObj = levels[i];
      nextLevelObj = levels[i + 1] || null;
    }
  }

  const level = typeof raw?.level === 'number' ? raw.level : curLevelObj.level;
  const matchedLevel = levels.find((l) => l.level === level) || curLevelObj;
  const matchedIdx = levels.indexOf(matchedLevel);
  const resolvedNext = raw?.nextLevel || (matchedIdx >= 0 ? levels[matchedIdx + 1] || null : nextLevelObj);

  const baseXp = matchedLevel.xp || 0;
  const nextXp = typeof raw?.nextLevelXp === 'number'
    ? raw.nextLevelXp
    : (resolvedNext ? resolvedNext.xp : baseXp);
  const isMaxLevel = !resolvedNext || nextXp <= baseXp;
  const levelPct = typeof raw?.progressPct === 'number'
    ? clampPct(raw.progressPct)
    : typeof raw?.pct === 'number'
      ? clampPct(raw.pct)
      : (isMaxLevel ? 100 : clampPct(((xp - baseXp) / Math.max(1, nextXp - baseXp)) * 100));

  const coins = Math.floor(sim?.coins || 0);
  const sickPet = pets.find((p) => getPetHealthInfo(p).isAilment);
  const unvaxPet = pets.find((p) => !getPetHealthInfo(p).vaccinated);

  // Fallback Next Milestone berechnen
  let fallbackNext = null;
  if (sickPet) {
    fallbackNext = {
      id: 'heal_pet',
      icon: '🩺',
      title: `${sickPet.name} bei Dr. Sonnenschein versorgen`,
      desc: `${sickPet.name} fühlt sich etwas unwohl und freut sich über eine sanfte Behandlung.`,
      progressText: 'Dringend',
      pct: 20,
      actionLabel: 'Tierarzt öffnen',
      actionType: 'openPetVet',
      actionTarget: sickPet.id
    };
  } else if (!hasKitchen) {
    const cost = Number(ROOMS.kitchen?.unlockCost || 0);
    fallbackNext = {
      id: 'unlock_kitchen',
      icon: '🍲',
      title: 'Küche & Futterbar öffnen',
      desc: 'Öffnet Näpfe, Leckerli-Ecke, Katzenklo und die Tür Richtung Sonnengarten!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / Math.max(1, cost)) * 100),
      actionLabel: coins >= cost ? 'Küche öffnen' : 'Zur Küche',
      actionType: 'unlockRoom',
      actionTarget: 'kitchen'
    };
  } else if (!hasGarden) {
    const cost = Number(ROOMS.garden?.unlockCost || 0);
    fallbackNext = {
      id: 'unlock_garden',
      icon: '🌿',
      title: 'Tür zum Sonnengarten öffnen',
      desc: 'Draußen warten Schmetterlinge, Teich, Apfelbaum, 4 Jahreszeiten & Garten-Schätze!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / Math.max(1, cost)) * 100),
      actionLabel: coins >= cost ? 'Garten öffnen' : 'Zum Garten',
      actionType: 'unlockRoom',
      actionTarget: 'garden'
    };
  } else if (!hasLoft) {
    const cost = Number(ROOMS.loft?.unlockCost || 0);
    fallbackNext = {
      id: 'unlock_loft',
      icon: '✨',
      title: 'Kuschel-Dachboden freischalten',
      desc: 'Öffnet den 1. Stock mit Kuschel-Tipi, Spieluhr, Feder-Spielbogen & Weg zum 2. Stock!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / Math.max(1, cost)) * 100),
      actionLabel: coins >= cost ? 'Jetzt freischalten' : 'Zum Dachboden',
      actionType: 'unlockRoom',
      actionTarget: 'loft'
    };
  } else if (pets.length < 4) {
    fallbackNext = {
      id: 'adopt_fourth',
      icon: '🐾',
      title: 'Ein 4. Haustier adoptieren',
      desc: 'Hol einen neuen Mitbewohner ins Haus und schalte „Wusel-Swing“ in der Jukebox frei!',
      progressText: `${pets.length} / 4 Tiere`,
      pct: clampPct((pets.length / 4) * 100),
      actionLabel: 'Adoptieren',
      actionType: 'openAdopt',
      actionTarget: null
    };
  } else if (!hasBedroom) {
    const cost = Number(ROOMS.bedroom?.unlockCost || 0);
    fallbackNext = {
      id: 'unlock_bedroom',
      icon: '🛏️',
      title: '2. Stock: Traum-Schlafzimmer ausbauen',
      desc: 'Himmelbett, Mond-Nachtlicht & der geheimnisvolle Socken-Schrank warten oben!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / Math.max(1, cost)) * 100),
      actionLabel: coins >= cost ? 'Schlafzimmer öffnen' : 'Zum 2. Stock',
      actionType: 'unlockRoom',
      actionTarget: 'bedroom'
    };
  } else if (!hasAtelier) {
    const cost = Number(ROOMS.atelier?.unlockCost || 0);
    fallbackNext = {
      id: 'unlock_atelier',
      icon: '🫧',
      title: '2. Stock: Seifenblasen-Atelier freischalten',
      desc: 'Glas-Wintergarten mit Seifenblasen-Maschine, Kletterbrücke & Sternen-Teleskop!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / Math.max(1, cost)) * 100),
      actionLabel: coins >= cost ? 'Atelier öffnen' : 'Zum 2. Stock',
      actionType: 'unlockRoom',
      actionTarget: 'atelier'
    };
  } else if (!gardenUp) {
    const cost = Number(GARDEN_UPGRADE?.cost || 0);
    fallbackNext = {
      id: 'unlock_garden_pavilion',
      icon: '🏮',
      title: 'Baumhaus & Teich-Pavillon bauen',
      desc: 'Verwandelt den Sonnengarten mit Laternen, Pavillon und extra Schätzen!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / Math.max(1, cost)) * 100),
      actionLabel: 'Räume & Ausbau',
      actionType: 'openRooms',
      actionTarget: null
    };
  } else if (unvaxPet) {
    fallbackNext = {
      id: 'vaccinate_all',
      icon: '🛡️',
      title: 'Alle Tiere rundum impfen lassen',
      desc: `Noch ${pets.length - vaxCount} ${pets.length - vaxCount === 1 ? 'Tier wartet' : 'Tiere warten'} auf die Schutzimpfung bei Dr. Sonnenschein.`,
      progressText: `${vaxCount} / ${pets.length} geimpft`,
      pct: clampPct((vaxCount / Math.max(1, pets.length)) * 100),
      actionLabel: 'Tierarzt öffnen',
      actionType: 'openPetVet',
      actionTarget: unvaxPet.id
    };
  } else if (tracksUnlocked < tracksTotal) {
    fallbackNext = {
      id: 'collect_music',
      icon: '🎵',
      title: 'Alle 8 Jukebox-Schallplatten sammeln',
      desc: 'Schalte neue Cozy-Melodien im Alltag frei und lass deine Tiere dazu wippen.',
      progressText: `${tracksUnlocked} / ${tracksTotal} Stücke`,
      pct: clampPct((tracksUnlocked / tracksTotal) * 100),
      actionLabel: 'Jukebox öffnen',
      actionType: 'openJukebox',
      actionTarget: null
    };
  } else {
    fallbackNext = {
      id: 'collect_moments',
      icon: '🏆',
      title: 'Alle Wusel-Momente im Album sammeln',
      desc: 'Beobachte deine Bande genau und sammle alle besonderen Schnappschuss-Momente!',
      progressText: `${momentsUnlocked} / ${momentsTotal} Momente`,
      pct: clampPct((momentsUnlocked / momentsTotal) * 100),
      actionLabel: 'Album öffnen',
      actionType: 'openMoments',
      actionTarget: null
    };
  }

  let nextMilestone = fallbackNext;
  if (raw?.nextMilestone && typeof raw.nextMilestone === 'object') {
    const nm = raw.nextMilestone;
    nextMilestone = {
      id: nm.id || fallbackNext.id,
      icon: nm.icon || fallbackNext.icon,
      title: nm.title || nm.name || fallbackNext.title,
      desc: nm.desc || nm.description || nm.hint || fallbackNext.desc,
      progressText: nm.progressText || nm.progressLabel || fallbackNext.progressText,
      pct: typeof nm.pct === 'number' ? clampPct(nm.pct) : (typeof nm.progressPct === 'number' ? clampPct(nm.progressPct) : fallbackNext.pct),
      actionLabel: nm.actionLabel || nm.cta || fallbackNext.actionLabel,
      actionType: nm.actionType || nm.action || fallbackNext.actionType,
      actionTarget: nm.actionTarget ?? nm.target ?? fallbackNext.actionTarget
    };
  }

  const roomsUnlockedCount = [hasLoft, hasBedroom, hasAtelier].filter(Boolean).length;
  const defaultMilestones = [
    {
      id: 'ms_loft',
      icon: '✨',
      title: '1. Stock: Kuschel-Dachboden',
      done: hasLoft,
      progressText: hasLoft ? 'Freigeschaltet ✓' : `${ROOMS.loft.unlockCost} 🪙`,
      pct: hasLoft ? 100 : clampPct((coins / ROOMS.loft.unlockCost) * 100),
      actionLabel: hasLoft ? 'Besuchen' : 'Freischalten',
      actionType: hasLoft ? 'focusRoom' : 'unlockRoom',
      actionTarget: 'loft'
    },
    {
      id: 'ms_bedroom',
      icon: '🛏️',
      title: '2. Stock: Traum-Schlafzimmer',
      done: hasBedroom,
      progressText: hasBedroom ? 'Freigeschaltet ✓' : (!hasLoft ? 'Benötigt Dachboden' : `${ROOMS.bedroom.unlockCost} 🪙`),
      pct: hasBedroom ? 100 : (hasLoft ? clampPct((coins / ROOMS.bedroom.unlockCost) * 100) : 0),
      actionLabel: hasBedroom ? 'Besuchen' : 'Ansehen',
      actionType: hasBedroom ? 'focusRoom' : 'unlockRoom',
      actionTarget: 'bedroom'
    },
    {
      id: 'ms_atelier',
      icon: '🫧',
      title: '2. Stock: Seifenblasen-Atelier',
      done: hasAtelier,
      progressText: hasAtelier ? 'Freigeschaltet ✓' : (!hasLoft ? 'Benötigt Dachboden' : `${ROOMS.atelier.unlockCost} 🪙`),
      pct: hasAtelier ? 100 : (hasLoft ? clampPct((coins / ROOMS.atelier.unlockCost) * 100) : 0),
      actionLabel: hasAtelier ? 'Besuchen' : 'Ansehen',
      actionType: hasAtelier ? 'focusRoom' : 'unlockRoom',
      actionTarget: 'atelier'
    },
    {
      id: 'ms_garden',
      icon: '🏮',
      title: 'Baumhaus & Teich-Pavillon',
      done: gardenUp,
      progressText: gardenUp ? 'Ausgebaut ✓' : `${GARDEN_UPGRADE.cost} 🪙`,
      pct: gardenUp ? 100 : clampPct((coins / GARDEN_UPGRADE.cost) * 100),
      actionLabel: gardenUp ? 'Zum Garten' : 'Ausbauen',
      actionType: gardenUp ? 'focusRoom' : 'openRooms',
      actionTarget: gardenUp ? 'garden' : null
    },
    {
      id: 'ms_music',
      icon: '🎵',
      title: 'Haus-Jukebox Schallplatten',
      done: tracksUnlocked >= tracksTotal,
      progressText: `${tracksUnlocked} / ${tracksTotal} Stücke`,
      pct: clampPct((tracksUnlocked / tracksTotal) * 100),
      actionLabel: 'Jukebox',
      actionType: 'openJukebox',
      actionTarget: null
    },
    {
      id: 'ms_vax',
      icon: '🛡️',
      title: 'Impfstatus der Tier-Truppe',
      done: pets.length > 0 && vaxCount >= pets.length,
      progressText: `${vaxCount} / ${pets.length} geimpft`,
      pct: clampPct((vaxCount / Math.max(1, pets.length)) * 100),
      actionLabel: 'Tierarzt',
      actionType: 'openPetVet',
      actionTarget: unvaxPet?.id || pets[0]?.id || null
    },
    {
      id: 'ms_pets',
      icon: '🐾',
      title: 'Adoptierte Mitbewohner',
      done: pets.length >= totalAdoptPool,
      progressText: `${pets.length} / ${totalAdoptPool} Tiere`,
      pct: clampPct((pets.length / totalAdoptPool) * 100),
      actionLabel: 'Tierheim',
      actionType: 'openAdopt',
      actionTarget: null
    },
    {
      id: 'ms_moments',
      icon: '🏆',
      title: 'Wusel-Momente im Album',
      done: momentsUnlocked >= momentsTotal,
      progressText: `${momentsUnlocked} / ${momentsTotal} entdeckt`,
      pct: clampPct((momentsUnlocked / momentsTotal) * 100),
      actionLabel: 'Sammelbuch',
      actionType: 'openMoments',
      actionTarget: null
    }
  ];

  const rawMilestones = Array.isArray(raw?.milestones) && raw.milestones.length ? raw.milestones : null;
  const milestones = rawMilestones
    ? rawMilestones.map((m, idx) => ({
        id: m.id || `raw_ms_${idx}`,
        icon: m.icon || '⭐',
        title: m.title || m.label || m.name || 'Meilenstein',
        done: Boolean(m.done ?? m.completed),
        progressText: m.progressText || m.progressLabel || (m.done ? 'Erledigt ✓' : `${clampPct(m.pct ?? 0)}%`),
        pct: typeof m.pct === 'number' ? clampPct(m.pct) : (m.done ? 100 : 0),
        actionLabel: m.actionLabel || m.cta || '',
        actionType: m.actionType || m.action || '',
        actionTarget: m.actionTarget ?? m.target ?? null
      }))
    : defaultMilestones;

  return {
    level,
    title: raw?.title || matchedLevel.title,
    icon: raw?.icon || matchedLevel.icon || '⭐',
    rewardHint: raw?.rewardHint || matchedLevel.rewardHint || '',
    xp,
    baseXp,
    nextLevelXp: nextXp,
    levelPct,
    isMaxLevel,
    nextLevel: resolvedNext,
    nextMilestone,
    milestones,
    roomsUnlockedCount,
    completedQuests
  };
}

export function getMachineStatusesData(sim) {
  const catalog = Array.isArray(SMART_MACHINES) ? SMART_MACHINES : [];
  const fallbackHouseLevel = getHouseProgressData(sim).level || 1;
  const coins = Math.floor(sim?.coins || 0);
  const bells = Math.floor(sim?.bells || 0);
  const raw = typeof sim?.getAllMachineStatuses === 'function' ? sim.getAllMachineStatuses() : null;

  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((entry) => {
      const def = entry?.def || catalog.find((m) => m.id === entry?.id || m.id === entry?.machineId) || null;
      const tiers = Array.isArray(def?.tiers) ? def.tiers : [];
      const maxLevel = Number.isFinite(entry?.maxLevel) ? entry.maxLevel : (tiers.length || 3);
      const level = Math.max(0, Math.min(maxLevel, Number(entry?.level ?? sim?.machines?.[def?.id] ?? 0) || 0));
      const currentTier = entry?.currentTier ?? (level >= 1 ? (tiers[level - 1] || null) : null);
      const nextTier = entry?.nextTier ?? (level < maxLevel ? (tiers[level] || null) : null);
      const currentHouseLevel = Number.isFinite(entry?.currentHouseLevel) ? entry.currentHouseLevel : fallbackHouseLevel;
      const minHouseLevel = Number.isFinite(def?.minHouseLevel) ? def.minHouseLevel : 1;
      const unlockedByHouseLevel = typeof entry?.unlockedByHouseLevel === 'boolean'
        ? entry.unlockedByHouseLevel
        : currentHouseLevel >= minHouseLevel;
      const canAfford = typeof entry?.canAfford === 'boolean'
        ? entry.canAfford
        : Boolean(
            nextTier &&
            unlockedByHouseLevel &&
            coins >= (nextTier.costCoins || 0) &&
            bells >= (nextTier.costBells || 0)
          );
      return {
        def,
        level,
        maxLevel,
        currentTier,
        nextTier,
        unlockedByHouseLevel,
        canAfford,
        currentHouseLevel
      };
    }).filter((entry) => Boolean(entry.def));
  }

  return catalog.map((def) => {
    const tiers = Array.isArray(def.tiers) ? def.tiers : [];
    const maxLevel = tiers.length || 3;
    const level = Math.max(0, Math.min(maxLevel, Number(sim?.machines?.[def.id]) || 0));
    const currentTier = level >= 1 ? (tiers[level - 1] || null) : null;
    const nextTier = level < maxLevel ? (tiers[level] || null) : null;
    const unlockedByHouseLevel = fallbackHouseLevel >= (def.minHouseLevel || 1);
    const canAfford = Boolean(
      nextTier &&
      unlockedByHouseLevel &&
      coins >= (nextTier.costCoins || 0) &&
      bells >= (nextTier.costBells || 0)
    );
    return {
      def,
      level,
      maxLevel,
      currentTier,
      nextTier,
      unlockedByHouseLevel,
      canAfford,
      currentHouseLevel: fallbackHouseLevel
    };
  });
}

export function formatMachineCostHtml(tier) {
  if (!tier) return '';
  const parts = [];
  if ((tier.costCoins || 0) > 0) {
    parts.push(`${tier.costCoins} ${coinIcon()}`);
  }
  if ((tier.costBells || 0) > 0) {
    parts.push(`${tier.costBells} 🔔`);
  }
  return parts.join(' + ') || 'Kostenlos';
}

export function getCompactAlertLabel(alert, sim) {
  if (!alert) return '';
  if (alert.shortLabel) return String(alert.shortLabel);
  const id = String(alert.id || '');
  const target = alert.target;
  const pet = target && Array.isArray(sim?.pets) ? sim.pets.find((p) => p.id === target) : null;
  const petName = pet?.name || '';

  if (id.startsWith('sick') || id.startsWith('lethargic') || id.startsWith('checkup')) {
    return petName || 'Arzt';
  }
  if (id.startsWith('unvax') || id === 'vax_open') {
    return petName || 'Impfen';
  }
  if (id.startsWith('mischief_') || id.startsWith('mischief:')) {
    return petName ? `${petName}!` : 'Unfug!';
  }
  if (id === 'bowls_empty' || id === 'bowls_low') {
    return 'Leer';
  }
  if (id === 'litter_dirty') {
    return 'Klo';
  }
  if (id.startsWith('prop_') || id === 'mischief_props') {
    return 'Wischen';
  }
  if (id.startsWith('hungry') || id.startsWith('thirsty') || id.startsWith('sad') || id.startsWith('fur') || id.startsWith('groom')) {
    return petName || 'Pflege';
  }
  if (id === 'unread_mail' || id === 'mail_unread') {
    return 'Post!';
  }
  if (id === 'quest_ready') {
    return 'Wunsch!';
  }
  if (id.startsWith('unlock_ready_') || id.startsWith('room_ready:')) {
    const rId = target || id.replace(/^unlock_ready_|^room_ready:/, '');
    return ROOMS[rId]?.name || 'Neu!';
  }
  if (id === 'music_new') {
    return 'Musik';
  }
  if (petName) return petName;
  const words = String(alert.label || '').replace(/[:!]/g, '').trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).join(' ') || 'Hinweis';
}

export function getHouseholdAlertsData(sim) {
  const raw = typeof sim?.getHouseholdAlerts === 'function' ? sim.getHouseholdAlerts() : null;
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((a, idx) => {
      const sevRaw = String(a.severity || a.level || a.tone || 'info').toLowerCase();
      const severity =
        sevRaw === 'urgent' || sevRaw === 'critical' || sevRaw === 'danger' || sevRaw === 'red' || sevRaw === 'high'
          ? 'urgent'
          : sevRaw === 'warn' || sevRaw === 'warning' || sevRaw === 'amber' || sevRaw === 'medium'
            ? 'warn'
            : sevRaw === 'ok' || sevRaw === 'good' || sevRaw === 'calm' || sevRaw === 'green'
              ? 'ok'
              : 'info';
      const rawAction = a.action;
      const action = (rawAction && typeof rawAction === 'object')
        ? (rawAction.type || rawAction.action || rawAction.kind || 'openProgress')
        : (rawAction || a.actionType || a.kind || 'openProgress');
      const target = (rawAction && typeof rawAction === 'object' && rawAction.target != null)
        ? rawAction.target
        : (a.target ?? a.petId ?? a.roomId ?? a.room ?? null);
      return {
        id: a.id || `alert_${idx}`,
        severity,
        icon: a.icon || (severity === 'urgent' ? '🚨' : severity === 'warn' ? '⚠️' : severity === 'ok' ? '✨' : '💡'),
        label: a.label || a.shortLabel || a.title || a.text || 'Hinweis',
        shortLabel: a.mobileLabel || null,
        detail: a.detail || a.desc || a.message || '',
        action,
        target
      };
    });
  }

  const alerts = [];
  const pets = Array.isArray(sim?.pets) ? sim.pets : [];

  // 1. Urgent: kranke Tiere, Unfug, leere Näpfe, sehr hungrige/durstige Tiere
  for (const pet of pets) {
    const hInfo = getPetHealthInfo(pet);
    if (hInfo.isAilment) {
      alerts.push({
        id: `sick:${pet.id}`,
        severity: 'urgent',
        icon: hInfo.conditionMeta?.icon || '🩺',
        label: `${pet.name}: ${hInfo.conditionMeta?.shortLabel || 'Krank'}`,
        detail: `Dr. Sonnenschein kann ${pet.name} sofort behandeln.`,
        action: 'openPetVet',
        target: pet.id
      });
    }
    const mischief = getActivePetMischief(pet, sim?.time);
    if (mischief) {
      alerts.push({
        id: `mischief:${pet.id}`,
        severity: 'urgent',
        icon: '☝️',
        label: `${pet.name} macht Unfug!`,
        detail: mischief.label || 'Klicke zum Hinschauen & sanft Ermahnen.',
        action: 'focusPet',
        target: pet.id
      });
    }
  }

  const unlocked = sim?.unlockedRooms instanceof Set ? sim.unlockedRooms : new Set(['living', 'kitchen', 'garden']);
  const hasKitchen = unlocked.has('kitchen');
  const food = sim?.bowls?.food ?? 1;
  const water = sim?.bowls?.water ?? 1;
  if (hasKitchen && (food < 0.22 || water < 0.22)) {
    alerts.push({
      id: 'bowls_empty',
      severity: 'urgent',
      icon: '🥣',
      label: food < 0.22 && water < 0.22 ? 'Näpfe leer!' : food < 0.22 ? 'Futternapf leer!' : 'Wassernapf leer!',
      detail: 'Klicke, um die Näpfe in der Küche aufzufüllen.',
      action: 'focusBowls',
      target: 'kitchen'
    });
  }

  for (const pet of pets) {
    if ((pet.mind?.hunger ?? 0) > 0.78) {
      alerts.push({
        id: `hungry:${pet.id}`,
        severity: 'urgent',
        icon: '🍖',
        label: `${pet.name} hat großen Hunger`,
        detail: 'Fülle den Futternapf oder wirf ein Leckerli!',
        action: 'focusPet',
        target: pet.id
      });
    }
  }

  // 2. Warn: Katzenklo, Unfug-Spuren, Pflege, Impfung/Checkup, Näpfe bald leer
  if (hasKitchen && (sim?.litterDirt ?? 0) >= 0.35) {
    alerts.push({
      id: 'litter_dirty',
      severity: 'warn',
      icon: '🧹',
      label: 'Katzenklo säubern',
      detail: 'In der Küche wartet das Katzenklo auf Reinigung (+8 🪙).',
      action: 'focusLitter',
      target: 'kitchen'
    });
  }

  if (Array.isArray(sim?.mischiefProps) && sim.mischiefProps.length > 0) {
    const firstProp = sim.mischiefProps[0];
    const propRoom = firstProp?.room || 'living';
    alerts.push({
      id: 'mischief_props',
      severity: 'warn',
      icon: '🧽',
      label: `${sim.mischiefProps.length}× Aufräumen (${ROOMS[propRoom]?.name || propRoom})`,
      detail: 'Klicke zum Raum, um kleine Spuren für Extra-Taler wegzuwischen.',
      action: 'focusRoom',
      target: propRoom
    });
  }

  if (hasKitchen && food >= 0.22 && water >= 0.22 && (food < 0.45 || water < 0.45)) {
    alerts.push({
      id: 'bowls_low',
      severity: 'warn',
      icon: '🥣',
      label: 'Näpfe bald leer',
      detail: 'In der Küche wird es bald Zeit für Nachschub.',
      action: 'focusBowls',
      target: 'kitchen'
    });
  }

  const unvaxPets = pets.filter((p) => !getPetHealthInfo(p).vaccinated);
  const checkupPet = pets.find((p) => getPetHealthInfo(p).condition === 'checkupDue');
  if (checkupPet) {
    alerts.push({
      id: `checkup:${checkupPet.id}`,
      severity: 'warn',
      icon: '🩺',
      label: `Checkup: ${checkupPet.name}`,
      detail: 'Routine-Kontrolle bei Dr. Sonnenschein fällig.',
      action: 'openPetVet',
      target: checkupPet.id
    });
  } else if (unvaxPets.length > 0) {
    alerts.push({
      id: 'vax_open',
      severity: 'warn',
      icon: '💉',
      label: unvaxPets.length === 1 ? `${unvaxPets[0].name} ungeimpft` : `${unvaxPets.length} Impfungen offen`,
      detail: 'Schütze deine Bande bei Dr. Sonnenschein.',
      action: 'openPetVet',
      target: unvaxPets[0].id
    });
  }

  const dirtyPet = pets.find((p) => (p.mind?.hygiene ?? p.mind?.cleanliness ?? 1) < 0.35);
  if (dirtyPet) {
    alerts.push({
      id: `groom:${dirtyPet.id}`,
      severity: 'warn',
      icon: '🪮',
      label: `${dirtyPet.name} möchte gebürstet werden`,
      detail: 'Schnapp dir die Fellbürste für neuen Glanz!',
      action: 'focusPet',
      target: dirtyPet.id
    });
  }

  // 3. Info/Gold: Post, fertige Quests, freischaltbare Zimmer, neue Musik
  if (sim?.neighborhood?.getState?.()?.mailbox?.hasUnreadMail) {
    alerts.push({
      id: 'mail_unread',
      severity: 'info',
      icon: '📬',
      label: 'Neue Dorfpost!',
      detail: 'Opa Emil hat Post in den Briefkasten vor dem Garten gelegt.',
      action: 'focusMailbox',
      target: null
    });
  }

  const readyQuests = (sim?.activeQuests || []).filter((q) => q.completed);
  if (readyQuests.length > 0) {
    alerts.push({
      id: 'quest_ready',
      severity: 'info',
      icon: '🎁',
      label: readyQuests.length === 1 ? 'Wunsch abholbereit!' : `${readyQuests.length} Wünsche fertig!`,
      detail: 'Hol dir deine Pfoten-Taler oben links ab.',
      action: 'openQuests',
      target: null
    });
  }

  const coins = Math.floor(sim?.coins || 0);
  const unlockableRoomId = ['kitchen', 'garden', 'loft', 'bedroom', 'atelier'].find((rId) => {
    const r = ROOMS[rId];
    if (!r || unlocked.has(rId)) return false;
    if (r.requiresRoom && !unlocked.has(r.requiresRoom)) return false;
    return coins >= r.unlockCost;
  });
  if (unlockableRoomId) {
    const r = ROOMS[unlockableRoomId];
    alerts.push({
      id: `room_ready:${unlockableRoomId}`,
      severity: 'info',
      icon: r.icon || '✨',
      label: `${r.name} freischaltbar!`,
      detail: `Du hast genug Pfoten-Taler (${r.unlockCost} 🪙) für den Ausbau.`,
      action: 'unlockRoom',
      target: unlockableRoomId
    });
  }

  if ((sim?.unseenTrackUnlocks || 0) > 0) {
    alerts.push({
      id: 'music_new',
      severity: 'info',
      icon: '🎵',
      label: 'Neue Platte in der Jukebox!',
      detail: 'Hör dir dein neu freigeschaltetes Musikstück an.',
      action: 'openJukebox',
      target: null
    });
  }

  if (!alerts.length) {
    alerts.push({
      id: 'all_good',
      severity: 'ok',
      icon: '✨',
      label: 'Alles bestens!',
      detail: 'Alle Tiere sind satt, sauber und gut gelaunt. Klicke für deinen Haus-Fortschritt!',
      action: 'openProgress',
      target: null
    });
  }

  return alerts;
}

export function createPetAvatarSvg(pet) {
  if (!pet) return '';
  const coat = pet.coat || '#e8a45c';
  const secondary = pet.secondary || '#fff4e0';
  const stripe = pet.stripe || '#9c5a28';
  const eyeColor = pet.eyeColor || '#3a2416';
  const earInner = pet.earInner || '#f2a49c';
  const sp = pet.species || 'cat';
  const isLop = pet.id === 'krümel';

  if (sp === 'cat') {
    return `<svg class="pet-avatar-svg" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#f7ebd8"/>
      <polygon points="14,29 17,9 29,21" fill="${coat}" stroke="#5c3a28" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="50,29 47,9 35,21" fill="${coat}" stroke="#5c3a28" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="17.5,25 19,13.5 26,21" fill="${earInner}"/>
      <polygon points="46.5,25 45,13.5 38,21" fill="${earInner}"/>
      <ellipse cx="32" cy="37" rx="20" ry="18" fill="${coat}" stroke="#5c3a28" stroke-width="1.8"/>
      <path d="M26 21 Q32 25 38 21" fill="none" stroke="${stripe}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M29 19 L32 26 L35 19" fill="none" stroke="${stripe}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14 35 L20 36 M14 40 L20 40 M50 35 L44 36 M50 40 L44 40" stroke="${stripe}" stroke-width="1.7" stroke-linecap="round" opacity="0.65"/>
      <ellipse cx="32" cy="43.5" rx="11.5" ry="8.5" fill="${secondary}"/>
      <circle cx="24" cy="35" r="3.6" fill="${eyeColor}"/>
      <circle cx="40" cy="35" r="3.6" fill="${eyeColor}"/>
      <circle cx="22.9" cy="33.7" r="1.25" fill="#ffffff"/>
      <circle cx="38.9" cy="33.7" r="1.25" fill="#ffffff"/>
      <polygon points="32,42 29,39 35,39" fill="${earInner}"/>
      <path d="M28.5 44.2 Q32 47.2 32 42 Q32 47.2 35.5 44.2" fill="none" stroke="#5c3a28" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M11 41 L21 42 M12 45 L21 44.5 M53 41 L43 42 M52 45 L43 44.5" stroke="#5c3a28" stroke-width="1.15" stroke-linecap="round" opacity="0.55"/>
    </svg>`;
  }

  if (sp === 'dog') {
    return `<svg class="pet-avatar-svg" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#f7ebd8"/>
      <ellipse cx="14" cy="33" rx="6.8" ry="13.5" transform="rotate(14 14 33)" fill="${stripe}" stroke="#5c3a28" stroke-width="1.8"/>
      <ellipse cx="50" cy="33" rx="6.8" ry="13.5" transform="rotate(-14 50 33)" fill="${stripe}" stroke="#5c3a28" stroke-width="1.8"/>
      <ellipse cx="32" cy="35" rx="19" ry="18" fill="${coat}" stroke="#5c3a28" stroke-width="1.8"/>
      <ellipse cx="32" cy="42.5" rx="11.5" ry="9" fill="${secondary}"/>
      <circle cx="24" cy="31" r="2.2" fill="${secondary}" opacity="0.75"/>
      <circle cx="40" cy="31" r="2.2" fill="${secondary}" opacity="0.75"/>
      <circle cx="24.5" cy="34.5" r="3.5" fill="${eyeColor}"/>
      <circle cx="39.5" cy="34.5" r="3.5" fill="${eyeColor}"/>
      <circle cx="23.4" cy="33.3" r="1.2" fill="#ffffff"/>
      <circle cx="38.4" cy="33.3" r="1.2" fill="#ffffff"/>
      <ellipse cx="32" cy="39.5" rx="4.2" ry="3" fill="#3a2418"/>
      <path d="M27.5 44.2 Q32 48.2 36.5 44.2" fill="none" stroke="#5c3a28" stroke-width="1.7" stroke-linecap="round"/>
      <ellipse cx="32" cy="47.2" rx="2.6" ry="2.2" fill="#e87e88"/>
    </svg>`;
  }

  if (sp === 'rabbit') {
    const ears = isLop
      ? `<ellipse cx="14" cy="36" rx="5.6" ry="14" transform="rotate(16 14 36)" fill="${coat}" stroke="#5c3a28" stroke-width="1.7"/>
         <ellipse cx="50" cy="36" rx="5.6" ry="14" transform="rotate(-16 50 36)" fill="${coat}" stroke="#5c3a28" stroke-width="1.7"/>
         <ellipse cx="14.5" cy="38" rx="2.7" ry="9" transform="rotate(16 14.5 38)" fill="${earInner}"/>
         <ellipse cx="49.5" cy="38" rx="2.7" ry="9" transform="rotate(-16 49.5 38)" fill="${earInner}"/>`
      : `<ellipse cx="23" cy="18" rx="5.2" ry="14" transform="rotate(-10 23 18)" fill="${coat}" stroke="#5c3a28" stroke-width="1.7"/>
         <ellipse cx="41" cy="18" rx="5.2" ry="14" transform="rotate(10 41 18)" fill="${coat}" stroke="#5c3a28" stroke-width="1.7"/>
         <ellipse cx="23" cy="18.5" rx="2.6" ry="9.5" transform="rotate(-10 23 18.5)" fill="${earInner}"/>
         <ellipse cx="41" cy="18.5" rx="2.6" ry="9.5" transform="rotate(10 41 18.5)" fill="${earInner}"/>`;
    return `<svg class="pet-avatar-svg" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#f7ebd8"/>
      ${ears}
      <ellipse cx="32" cy="40" rx="18" ry="16" fill="${coat}" stroke="#5c3a28" stroke-width="1.8"/>
      <ellipse cx="23" cy="43" rx="6" ry="4.8" fill="${secondary}" opacity="0.85"/>
      <ellipse cx="41" cy="43" rx="6" ry="4.8" fill="${secondary}" opacity="0.85"/>
      <circle cx="24.5" cy="37.5" r="3.2" fill="${eyeColor}"/>
      <circle cx="39.5" cy="37.5" r="3.2" fill="${eyeColor}"/>
      <circle cx="23.5" cy="36.4" r="1.15" fill="#ffffff"/>
      <circle cx="38.5" cy="36.4" r="1.15" fill="#ffffff"/>
      <polygon points="32,43.2 29.2,40.8 34.8,40.8" fill="${earInner}"/>
      <path d="M29 45.8 Q32 47.6 32 43.2 Q32 47.6 35 45.8" fill="none" stroke="#5c3a28" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;
  }

  if (sp === 'hamster') {
    return `<svg class="pet-avatar-svg" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#f7ebd8"/>
      <circle cx="17" cy="22" r="7" fill="${coat}" stroke="#5c3a28" stroke-width="1.8"/>
      <circle cx="47" cy="22" r="7" fill="${coat}" stroke="#5c3a28" stroke-width="1.8"/>
      <circle cx="17" cy="22" r="3.8" fill="${earInner}"/>
      <circle cx="47" cy="22" r="3.8" fill="${earInner}"/>
      <ellipse cx="32" cy="37" rx="21" ry="18" fill="${coat}" stroke="#5c3a28" stroke-width="1.8"/>
      <path d="M32 19 L32 29" stroke="${stripe}" stroke-width="3.4" stroke-linecap="round"/>
      <ellipse cx="21" cy="42" rx="9" ry="7.2" fill="${secondary}"/>
      <ellipse cx="43" cy="42" rx="9" ry="7.2" fill="${secondary}"/>
      <ellipse cx="32" cy="44" rx="8" ry="6" fill="${secondary}"/>
      <circle cx="24" cy="35" r="3.3" fill="${eyeColor}"/>
      <circle cx="40" cy="35" r="3.3" fill="${eyeColor}"/>
      <circle cx="23" cy="33.8" r="1.15" fill="#ffffff"/>
      <circle cx="39" cy="33.8" r="1.15" fill="#ffffff"/>
      <circle cx="17.5" cy="41.5" r="2.6" fill="#f49b98" opacity="0.6"/>
      <circle cx="46.5" cy="41.5" r="2.6" fill="#f49b98" opacity="0.6"/>
      <ellipse cx="32" cy="40" rx="2.6" ry="1.9" fill="${earInner}"/>
      <path d="M29 43.2 Q32 45.8 35 43.2" fill="none" stroke="#5c3a28" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;
  }

  // bird
  return `<svg class="pet-avatar-svg" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="31" fill="#f7ebd8"/>
    <path d="M29 17 Q26 8 32 12 Q36 7 37 16" fill="${stripe}" stroke="#5c3a28" stroke-width="1.5" stroke-linejoin="round"/>
    <ellipse cx="32" cy="37" rx="19" ry="18.5" fill="${coat}" stroke="#5c3a28" stroke-width="1.8"/>
    <ellipse cx="32" cy="36" rx="14" ry="12.5" fill="${secondary}" opacity="0.92"/>
    <circle cx="20.5" cy="40.5" r="3.6" fill="${coat}" opacity="0.55"/>
    <circle cx="43.5" cy="40.5" r="3.6" fill="${coat}" opacity="0.55"/>
    <circle cx="24" cy="34.5" r="3.3" fill="${eyeColor}"/>
    <circle cx="40" cy="34.5" r="3.3" fill="${eyeColor}"/>
    <circle cx="23" cy="33.4" r="1.15" fill="#ffffff"/>
    <circle cx="39" cy="33.4" r="1.15" fill="#ffffff"/>
    <polygon points="32,44.5 26.5,37.5 37.5,37.5" fill="${earInner}" stroke="#5c3a28" stroke-width="1.4" stroke-linejoin="round"/>
  </svg>`;
}
