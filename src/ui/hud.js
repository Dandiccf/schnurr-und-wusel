import * as Catalog from '../data/catalog.js';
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
} from '../data/catalog.js';

const FALLBACK_PET_ACCESSORIES = [
  { id: 'bow', name: 'Rosa Schleife', icon: '🎀', price: 55, currency: 'coins', minHouseLevel: 1, color: '#f08aa8', desc: 'Eine flauschige Schleife fürs Köpfchen.' },
  { id: 'scarf', name: 'Kuschel-Halstuch', icon: '🧣', price: 75, currency: 'coins', minHouseLevel: 1, color: '#e07a5f', desc: 'Warmes Filz-Halstuch für kühle Tage.' },
  { id: 'flowerCrown', name: 'Blütenkranz', icon: '🌸', price: 95, currency: 'coins', minHouseLevel: 1, color: '#f4a7c1', desc: 'Duftender Kranz aus Gänseblümchen.' },
  { id: 'sunglasses', name: 'Sonnenbrille', icon: '🕶️', price: 130, currency: 'coins', minHouseLevel: 2, color: '#3b4252', desc: 'Extra cool im Sonnengarten!' },
  { id: 'partyHat', name: 'Party-Hütchen', icon: '🎉', price: 150, currency: 'coins', minHouseLevel: 2, color: '#f2b749', desc: 'Mit kleinem Pompon für Festtage.' },
  { id: 'crown', name: 'Goldkrone', icon: '👑', price: 4, currency: 'bells', minHouseLevel: 2, color: '#f0be3c', desc: 'Für den kleinen König oder die Königin im Haus.' },
  { id: 'wizardHat', name: 'Zauberhut', icon: '🧙', price: 240, currency: 'coins', minHouseLevel: 3, color: '#5b4b8a', desc: 'Sternenhut mit magischem Glitzer.' },
  { id: 'wings', name: 'Schmetterlings-Flügel', icon: '🦋', price: 6, currency: 'bells', minHouseLevel: 3, color: '#8ac6f2', desc: 'Schimmernde Flügelchen auf dem Rücken.' }
];

const FALLBACK_ROOM_STYLES = [
  { id: 'classic', name: 'Gemütliches Zuhause', icon: '🏡', price: 0, currency: 'coins', wallHex: '#f4ead8', accentHex: '#d6b084', floorHex: '#c99b6d', desc: 'Warme Creme-Wände und helles Holz.' },
  { id: 'pastel', name: 'Pastell-Blüten', icon: '🌸', price: 120, currency: 'coins', wallHex: '#fce8ef', accentHex: '#f2b5cc', floorHex: '#e8d0ba', desc: 'Zartes Rosé mit frühlingshafter Wärme.' },
  { id: 'woodland', name: 'Waldkuschel', icon: '🌲', price: 165, currency: 'coins', wallHex: '#e6f0e4', accentHex: '#7da684', floorHex: '#a77b54', desc: 'Sanftes Salbeigrün und warmes Eichenholz.' },
  { id: 'starry', name: 'Sternennacht', icon: '🌙', price: 4, currency: 'bells', wallHex: '#dce4f7', accentHex: '#7a8cc9', floorHex: '#9d8c7a', desc: 'Verträumtes Nachtblau mit goldenem Schimmer.' },
  { id: 'ocean', name: 'Meeresbrise', icon: '🐚', price: 210, currency: 'coins', wallHex: '#e0f4f7', accentHex: '#6cb7c7', floorHex: '#d7be98', desc: 'Luftiges Türkis und heller Sandboden.' }
];

function getPetAccessoriesCatalog() {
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

function getRoomStylesCatalog() {
  return Array.isArray(Catalog.ROOM_STYLES) && Catalog.ROOM_STYLES.length
    ? Catalog.ROOM_STYLES
    : FALLBACK_ROOM_STYLES;
}

function formatFriendlyLockReason(res, fallback = 'Gerade noch nicht möglich.') {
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
  if (r === 'max_pets') return '🐾 Dein Haus ist schon voller kuscheliger Mitbewohner!';
  return fallback;
}

const EXTRA_QUIRK_META = {
  boxLover: { icon: '📦', name: 'Karton-König', desc: 'Liebt Pappkartons und kuschelige Verstecke.' },
  playful: { icon: '🎾', name: 'Ball-Profi', desc: 'Immer bereit für eine fröhliche Apportier-Runde.' },
  loyal: { icon: '💛', name: 'Treues Herz', desc: 'Folgt dir freudig durchs ganze Puppenhaus.' }
};

function getQuirkMeta(qId) {
  if (QUIRKS[qId]) return QUIRKS[qId];
  if (EXTRA_QUIRK_META[qId]) return EXTRA_QUIRK_META[qId];
  return { icon: '✨', name: String(qId || 'Eigenheit'), desc: '' };
}

function getOnboardingData(sim) {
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

function getStoryChaptersData(sim) {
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

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatWithCoins(str) {
  return escapeHtml(str).replace(/🪙/g, coinIcon());
}

const SPECIES_TRAITS_FALLBACK = {
  dog: ['🎾 Apportiert Bälle', '👃 Schnüffel-Spur', '🐾 Folgt dir treu', '🛡️ Meldet Besuch'],
  cat: ['🧗 Kletter-Akrobat', '🐾 Pirschen & Kicken', '📦 Karton-König', '😼 Eigener Kopf'],
  rabbit: ['🦘 Binky-Sprünge', '🦶 Warn-Klopfen', '🌿 Garten-Mümmler', '👂 Ohr-Radar'],
  hamster: ['🐹 Stopft Backen', '🎡 Laufrad-Sprint', '🌙 Abend-Wusler', '🕳️ Kuschel-Höhle'],
  bird: ['🪽 Echter 3D-Flug', '🎵 Lied-Gesang', '🪶 Hochsitz-Späher', '✨ Feder-Putz']
};

const SPECIES_ADOPT_SIGNATURE = {
  dog: '🎾 Apportiert & folgt dir treu',
  cat: '🧗 Klettert & pirscht',
  rabbit: '🦘 Binky-Sprünge & Klopfen',
  hamster: '🐹 Stopft Backen & Laufrad',
  bird: '🪽 Echter 3D-Flug & Gesang'
};

const SEASON_META = {
  spring: { icon: '🌸', label: 'Frühling', cls: 'season-spring' },
  summer: { icon: '☀️', label: 'Sommer', cls: 'season-summer' },
  autumn: { icon: '🍂', label: 'Herbst', cls: 'season-autumn' },
  winter: { icon: '❄️', label: 'Winter', cls: 'season-winter' }
};

const ACTIVE_AILMENTS = new Set(['pawSplinter', 'sniffles', 'tummyAche']);

const VET_CONDITION_FALLBACK = {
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

function getPetHealthInfo(pet) {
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

function getSpeciesTraitBadges(pet) {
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

function getSpeciesAdoptSignature(species) {
  return SPECIES_ADOPT_SIGNATURE[species] || '🐾 Einzigartiges Verhalten';
}

function getActivePetMischief(pet, time) {
  const m = pet?.mischief;
  if (!m) return null;
  if (typeof m.expiresAt === 'number' && typeof time === 'number' && m.expiresAt <= time) {
    return null;
  }
  return m;
}

function getPetMannersInfo(pet) {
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

function getPetTrickProgress(pet, trickId) {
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

function getPetLearnedTrickStats(pet) {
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

function formatMasteryStars(level, max = 3) {
  const n = Math.max(0, Math.min(max, Math.floor(Number(level) || 0)));
  return '★'.repeat(n) + '☆'.repeat(max - n);
}

function getPetRelationshipsData(sim, pet) {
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

function _resolveRelTier(pct) {
  const tiers = Array.isArray(RELATIONSHIP_TIERS) && RELATIONSHIP_TIERS.length
    ? RELATIONSHIP_TIERS
    : [{ min: 0, label: 'Kennenlernen', icon: '👋', color: '#9c8a79' }];
  let picked = tiers[0];
  for (const t of tiers) {
    if (pct >= (t.min || 0)) picked = t;
  }
  return { label: picked.label, icon: picked.icon, color: picked.color };
}

function getStickerProgressData(sim) {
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

const STICKER_CATEGORIES = [
  { id: 'tricks', icon: '🎓', label: 'Tricks & Talent-Show' },
  { id: 'social', icon: '❤️', label: 'Freundschaft & Nachbarschaft' },
  { id: 'house', icon: '🏡', label: 'Haus & Smart-Helfer' },
  { id: 'care', icon: '🩺', label: 'Pflege & Manieren' },
  { id: 'world', icon: '✨', label: 'Welt & Überraschungen' }
];

function getPetStatusIcons(pet, time = null) {
  if (!pet) return [];
  const items = [];
  const hInfo = getPetHealthInfo(pet);
  const mind = pet.mind || {};
  const req = pet.playerRequest && (time == null || pet.playerRequest.until > time) ? pet.playerRequest : null;

  // 1) Krank / träge (höchste Priorität)
  if (hInfo.isAilment) {
    const condLabel = hInfo.conditionMeta?.shortLabel || 'Braucht Tierarzt';
    items.push({
      key: `vet:${hInfo.condition}`,
      icon: '🩺',
      tone: 'urgent',
      action: 'vet',
      priority: 3,
      label: condLabel
    });
  } else if (mind.isLethargic) {
    items.push({
      key: 'lethargic',
      icon: '🩺',
      tone: 'urgent',
      action: 'vet',
      priority: 3,
      label: 'Wirkt schlapp'
    });
  }

  // 2) Hungrig (> 0.62)
  if ((mind.hunger ?? 0) > 0.62) {
    const veryHungry = (mind.hunger ?? 0) > 0.78;
    items.push({
      key: 'hungry',
      icon: '🍽️',
      tone: veryHungry ? 'urgent' : 'warn',
      action: 'feed',
      priority: veryHungry ? 3 : 2,
      label: veryHungry ? 'Sehr hungrig' : 'Hungrig'
    });
  }

  // 3) Durstig (> 0.62)
  if ((mind.thirst ?? 0) > 0.62) {
    const veryThirsty = (mind.thirst ?? 0) > 0.78;
    items.push({
      key: 'thirsty',
      icon: '💧',
      tone: veryThirsty ? 'urgent' : 'info',
      action: 'water',
      priority: veryThirsty ? 3 : 2,
      label: veryThirsty ? 'Sehr durstig' : 'Durstig'
    });
  }

  // 4) Fellpflege (< 0.34)
  if ((mind.hygiene ?? mind.cleanliness ?? 1) < 0.34) {
    items.push({
      key: 'groom',
      icon: '🪮',
      tone: 'warn',
      action: 'brush',
      priority: 2,
      label: 'Fell pflegen'
    });
  }

  // 5) Sehr müde (< 0.28)
  const isTired = (mind.energy ?? 1) < 0.28 || mind.isSluggish || mind.sluggish;
  if (isTired) {
    items.push({
      key: 'tired',
      icon: '😴',
      tone: 'sleep',
      action: 'focus',
      priority: 1,
      label: 'Sehr müde'
    });
  }

  // 6) Traurig / einsam / Kuschelwunsch
  const reqKind = String(req?.kind || req?.type || '').toLowerCase();
  const wantsGiftFromReq = Boolean(req && reqKind.includes('gift'));
  const wantsPlayFromReq = Boolean(
    req && (reqKind.includes('play') || reqKind.includes('ball') || reqKind.includes('ribbon') || reqKind.includes('laser'))
  );
  const wantsCuddleFromReq = Boolean(
    req && (reqKind.includes('pet') || reqKind.includes('cuddle') || reqKind.includes('stroke') || reqKind.includes('belly'))
  );

  if (wantsGiftFromReq) {
    items.push({
      key: 'gift',
      icon: '🎁',
      tone: 'wish',
      action: 'gift',
      priority: 2,
      label: 'Kleines Geschenk'
    });
  }

  if ((mind.happiness ?? 1) < 0.42 || (mind.solitude ?? 0) > 0.65 || wantsCuddleFromReq || (mind.affection ?? 0) > 0.72) {
    const isLonely = (mind.happiness ?? 1) < 0.42 || (mind.solitude ?? 0) > 0.65;
    items.push({
      key: 'cuddle',
      icon: '💕',
      tone: isLonely ? 'warn' : 'wish',
      action: 'pet',
      priority: isLonely || wantsCuddleFromReq ? 2 : 1,
      label: isLonely ? 'Möchte getröstet werden' : 'Möchte kuscheln'
    });
  }

  if (wantsPlayFromReq || (!isTired && (mind.play ?? 0) > 0.72)) {
    items.push({
      key: 'play',
      icon: '🎾',
      tone: 'wish',
      action: 'play',
      priority: wantsPlayFromReq ? 2 : 1,
      label: 'Möchte spielen'
    });
  }

  return items.slice(0, 1);
}

function getPetUrgentStatusBadge(pet, time = null) {
  const icons = getPetStatusIcons(pet, time);
  if (!icons.length) return null;
  const primary = icons[0];
  return {
    key: primary.key,
    icon: primary.icon,
    icons: [primary.icon],
    count: 1,
    tone: primary.tone,
    action: primary.action,
    priority: primary.priority || 1,
    title: `${pet.name}: ${primary.label} – Tippen zum Helfen!`
  };
}

function clampPct(v) {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function trafficTone(pct) {
  if (pct < 35) return 'low';
  if (pct < 60) return 'warn';
  return 'good';
}

function getPetCareSummaryData(sim, pet) {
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

function getHouseProgressData(sim) {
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
    const cost = ROOMS.kitchen?.unlockCost ?? 45;
    fallbackNext = {
      id: 'unlock_kitchen',
      icon: '🍲',
      title: 'Küche & Futterbar öffnen',
      desc: 'Öffnet Näpfe, Leckerli-Ecke, Katzenklo und die Tür Richtung Sonnengarten!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / cost) * 100),
      actionLabel: coins >= cost ? 'Küche öffnen' : 'Zur Küche',
      actionType: 'unlockRoom',
      actionTarget: 'kitchen'
    };
  } else if (!hasGarden) {
    const cost = ROOMS.garden?.unlockCost ?? 95;
    fallbackNext = {
      id: 'unlock_garden',
      icon: '🌿',
      title: 'Tür zum Sonnengarten öffnen',
      desc: 'Draußen warten Schmetterlinge, Teich, Apfelbaum, 4 Jahreszeiten & Garten-Schätze!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / cost) * 100),
      actionLabel: coins >= cost ? 'Garten öffnen' : 'Zum Garten',
      actionType: 'unlockRoom',
      actionTarget: 'garden'
    };
  } else if (!hasLoft) {
    const cost = ROOMS.loft?.unlockCost ?? 140;
    fallbackNext = {
      id: 'unlock_loft',
      icon: '✨',
      title: 'Kuschel-Dachboden freischalten',
      desc: 'Öffnet den 1. Stock mit Kuschel-Tipi, Spieluhr, Feder-Spielbogen & Weg zum 2. Stock!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / cost) * 100),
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
    const cost = ROOMS.bedroom?.unlockCost ?? 220;
    fallbackNext = {
      id: 'unlock_bedroom',
      icon: '🛏️',
      title: '2. Stock: Traum-Schlafzimmer ausbauen',
      desc: 'Himmelbett, Mond-Nachtlicht & der geheimnisvolle Socken-Schrank warten oben!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / cost) * 100),
      actionLabel: coins >= cost ? 'Schlafzimmer öffnen' : 'Zum 2. Stock',
      actionType: 'unlockRoom',
      actionTarget: 'bedroom'
    };
  } else if (!hasAtelier) {
    const cost = ROOMS.atelier?.unlockCost ?? 280;
    fallbackNext = {
      id: 'unlock_atelier',
      icon: '🫧',
      title: '2. Stock: Seifenblasen-Atelier freischalten',
      desc: 'Glas-Wintergarten mit Seifenblasen-Maschine, Kletterbrücke & Sternen-Teleskop!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / cost) * 100),
      actionLabel: coins >= cost ? 'Atelier öffnen' : 'Zum 2. Stock',
      actionType: 'unlockRoom',
      actionTarget: 'atelier'
    };
  } else if (!gardenUp) {
    const cost = GARDEN_UPGRADE?.cost ?? 260;
    fallbackNext = {
      id: 'unlock_garden_pavilion',
      icon: '🏮',
      title: 'Baumhaus & Teich-Pavillon bauen',
      desc: 'Verwandelt den Sonnengarten mit Laternen, Pavillon und extra Schätzen!',
      progressText: coins >= cost ? `Bereit! (${cost} 🪙)` : `${coins} / ${cost} 🪙`,
      pct: clampPct((coins / cost) * 100),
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

function getMachineStatusesData(sim) {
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

function formatMachineCostHtml(tier) {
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

function getCompactAlertLabel(alert, sim) {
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

function getHouseholdAlertsData(sim) {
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
      detail: 'In der Küche wartet das Katzenklo auf Reinigung (+15 🪙).',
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

export class HudController {
  constructor(sim, actions) {
    this.sim = sim;
    this.actions = actions; // { onSelectView, onFocusPet, onSelectTool, onStartPlace, onStartMoveFurniture, onRemoveFurniture, onCancelPlace, onTakePhoto, onToggleCozy, onToggleAudio, onSetMusic, onSetSfx, onRefillBowls, onWeatherChange, onTimeChange, onReset }
    this.activeTool = 'pet';
    this.activeTab = 'play';
    this.selectedPetId = sim.pets[0]?.id || null;
    this.currentModal = null;
    this.modalSubTab = null;
    this.questsCollapsed = true;
    this.placedFurnitureExpanded = true;
    this.cozyMode = false;
    this._toastTimer = null;
    this._tickerHideTimer = null;
    this._lastTickerKey = null;
    this._hoverKey = null;
    this._hoverPinTimer = null;
    this._hoverPinned = false;
    this._lastAlertsSig = '';
    this.petCardTabs = new Map();
    this._pendingUnlockRoomId = null;
    this.unseenStickersCount = Number(sim?.unseenStickers || 0) || 0;
    this._lastTalentShowResult = null;
    this._trickTrainer = null;
    this._lastEventBannerSig = '';
    this._lastChapterGuideSig = '';
    this._lastChapterStepId = '';
    this._chapterGuideMobileExpanded = false;
    this._mobileMenuOpen = false;
    this._radialMenuOpen = false;
    this._radialMenuGen = 0;
    this._lastToolbarSig = '';
    this._introSelectedStarterId = STARTER_CHOICES[0]?.id || 'momo';
    this._introCustomName = STARTER_CHOICES[0]?.name || 'Momo';
    this._introNameEdited = false;
    this._currentViewId = window.innerWidth <= 1024 ? 'living' : 'overview';
    this._petFocusCycleIdx = 0;
    this._selectedStyleRoomId = 'living';
    this._mobileGoalAction = null;

    this.el = {
      app: document.getElementById('app'),
      overlay: document.getElementById('world-overlay'),
      floating: document.getElementById('floating-layer'),
      hoverTooltip: document.getElementById('hover-tooltip'),
      radialMenu: document.getElementById('radial-menu'),
      flash: document.getElementById('camera-flash'),
      roomPills: document.getElementById('room-pills'),
      pillKitchen: document.getElementById('pill-kitchen'),
      pillGarden: document.getElementById('pill-garden'),
      pillLoft: document.getElementById('pill-loft'),
      pillBedroom: document.getElementById('pill-bedroom'),
      pillAtelier: document.getElementById('pill-atelier'),
      mobileGoalChip: document.getElementById('mobile-goal-chip'),
      btnPetFocus: document.getElementById('btn-pet-focus'),
      petFocusDot: document.getElementById('pet-focus-dot'),
      floorRail: document.getElementById('floor-rail'),
      floorBtnOverview: document.getElementById('floor-btn-overview'),
      floorBtnUpper2: document.getElementById('floor-btn-upper2'),
      floorBtnLoft: document.getElementById('floor-btn-loft'),
      floorBtnGround: document.getElementById('floor-btn-ground'),
      floorBtnGarden: document.getElementById('floor-btn-garden'),
      progressPill: document.getElementById('progress-pill'),
      progressPillIcon: document.getElementById('progress-pill-icon'),
      progressPillLevel: document.getElementById('progress-pill-level'),
      progressPillFill: document.getElementById('progress-pill-fill'),
      statusAlertBar: document.getElementById('status-alert-bar'),
      coinsVal: document.getElementById('coins-value'),
      bellsVal: document.getElementById('bells-value'),
      coinsPill: document.getElementById('coins-pill'),
      bellsPill: document.getElementById('bells-pill'),
      petSwitcherBtn: document.getElementById('pet-switcher-btn'),
      activePetDot: document.getElementById('active-pet-dot'),
      activePetName: document.getElementById('active-pet-name'),
      btnPhoto: document.getElementById('btn-photo'),
      btnWeather: document.getElementById('btn-weather'),
      btnSeason: document.getElementById('btn-season'),
      btnMusic: document.getElementById('btn-music'),
      musicUnlockDot: document.getElementById('music-unlock-dot'),
      btnAudio: document.getElementById('btn-audio'),
      btnCozy: document.getElementById('btn-cozy'),
      btnMobileMenu: document.getElementById('btn-mobile-menu'),
      mobileMenuDot: document.getElementById('mobile-menu-dot'),
      mobileQuickMenu: document.getElementById('mobile-quick-menu'),
      mqWeatherIcon: document.getElementById('mq-weather-icon'),
      mqSeasonIcon: document.getElementById('mq-season-icon'),
      mqMusicDot: document.getElementById('mq-music-dot'),
      mqAudioIcon: document.getElementById('mq-audio-icon'),
      mqAudioLabel: document.getElementById('mq-audio-label'),
      mqFullscreenIcon: document.getElementById('mq-fullscreen-icon'),
      mqBtnFullscreen: document.getElementById('mq-btn-fullscreen'),
      cozyExit: document.getElementById('cozy-exit-btn'),
      chapterGuide: document.getElementById('chapter-guide'),
      chapterPillMini: document.getElementById('chapter-pill-mini'),
      questStack: document.getElementById('quest-stack'),
      questToggle: document.getElementById('quest-toggle'),
      questBadge: document.getElementById('quest-badge'),
      questList: document.getElementById('quest-list'),
      contextBanner: document.getElementById('context-banner'),
      contextText: document.getElementById('context-text'),
      contextSubhint: document.getElementById('context-subhint'),
      contextRoomChips: document.getElementById('context-room-chips'),
      contextConfirm: document.getElementById('context-confirm'),
      contextCancel: document.getElementById('context-cancel'),
      ticker: document.getElementById('moment-ticker'),
      tickerIcon: document.getElementById('ticker-icon'),
      tickerText: document.getElementById('ticker-text'),
      toolBar: document.getElementById('tool-bar'),
      tabPets: document.getElementById('tab-pets'),
      tabDecorate: document.getElementById('tab-decorate'),
      tabAlbum: document.getElementById('tab-album'),
      eventBanner: document.getElementById('event-banner'),
      trickTrainerOverlay: document.getElementById('trick-trainer-overlay'),
      petDrawer: document.getElementById('pet-drawer'),
      petChipRow: document.getElementById('pet-chip-row'),
      petDetail: document.getElementById('pet-detail'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalTitle: document.getElementById('modal-title'),
      modalTabs: document.getElementById('modal-tabs'),
      modalBody: document.getElementById('modal-body'),
      modalClose: document.getElementById('modal-close'),
      toastStack: document.getElementById('toast-stack'),
      welcomeBackdrop: document.getElementById('welcome-backdrop'),
      welcomeTitle: document.getElementById('welcome-title'),
      welcomeHighlights: document.getElementById('welcome-highlights'),
      welcomeClaim: document.getElementById('welcome-claim'),
      introBackdrop: document.getElementById('intro-backdrop'),
      introCard: document.getElementById('intro-card'),
      focusBanner: document.getElementById('pet-focus-banner'),
      pfbIcon: document.getElementById('pfb-icon'),
      pfbName: document.getElementById('pfb-name'),
      pfbRoom: document.getElementById('pfb-room'),
      pfbMood: document.getElementById('pfb-mood'),
      pfbCue: document.getElementById('pfb-cue'),
      pfbProfileBtn: document.getElementById('pfb-profile-btn'),
      pfbReleaseBtn: document.getElementById('pfb-release-btn'),
      pfbOverviewBtn: document.getElementById('pfb-overview-btn'),
      pfbFollowBadge: document.getElementById('pfb-follow-badge'),
      camZoomIn: document.getElementById('cam-zoom-in'),
      camReset: document.getElementById('cam-reset'),
      camZoomOut: document.getElementById('cam-zoom-out')
    };

    this._ensureFocusBannerControls();
    this._ensureDockVetBadge();
    this._lastModalTabKey = null;
    this.bubbleNodes = new Map();
    this.el.questList.classList.toggle('collapsed', this.questsCollapsed);
    this._bindEvents();
    this._initTopbarLayoutSync();
    this.renderToolBar();
    this.refreshAll();

    if (this.sim.awayReport && this.sim.storyStarted !== false) {
      this.showAwayReport(this.sim.awayReport);
    }
  }

  _initTopbarLayoutSync() {
    const schedule = () => {
      if (this._topbarSyncRaf) return;
      this._topbarSyncRaf = requestAnimationFrame(() => {
        this._topbarSyncRaf = null;
        this._syncTopbarOffsets();
      });
    };
    window.addEventListener('resize', () => {
      this.closeRadialMenu();
      schedule();
    }, { passive: true });
    window.addEventListener('orientationchange', () => {
      this.closeRadialMenu();
      schedule();
    }, { passive: true });
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(schedule);
      const topbarEl = document.querySelector('.topbar');
      if (topbarEl) ro.observe(topbarEl);
      if (this.el.statusAlertBar) ro.observe(this.el.statusAlertBar);
      this._topbarResizeObserver = ro;
    }
    schedule();
  }

  _syncTopbarOffsets() {
    const appEl = document.getElementById('app');
    const topbarEl = document.querySelector('.topbar');
    if (!appEl || !topbarEl) return;
    const appRect = appEl.getBoundingClientRect();
    const tbRect = topbarEl.getBoundingClientRect();
    if (!tbRect.height) return;
    const topbarBottom = Math.ceil(tbRect.bottom - appRect.top);
    const alertTop = topbarBottom + 5;
    const alertHidden = !this.el.statusAlertBar || this.el.statusAlertBar.hidden;
    const alertBarRect = alertHidden ? null : this.el.statusAlertBar.getBoundingClientRect();
    const alertBarH = alertBarRect && alertBarRect.height > 0 ? Math.ceil(alertBarRect.height) : 0;
    const belowAlertTop = alertBarH > 0 ? alertTop + alertBarH + 5 : alertTop;
    const rightRowRect = topbarEl.querySelector('.topbar-right')?.getBoundingClientRect();
    const menuTop = rightRowRect && rightRowRect.height > 0
      ? Math.ceil(rightRowRect.bottom - appRect.top) + 6
      : alertTop;
    appEl.style.setProperty('--mobile-menu-top', `${menuTop}px`);
    appEl.style.setProperty('--mobile-alert-top', `${alertTop}px`);
    appEl.style.setProperty('--mobile-below-alert-top', `${belowAlertTop}px`);
  }

  setMobileMenuOpen(open) {
    const next = Boolean(open);
    this._mobileMenuOpen = next;
    if (this.el.mobileQuickMenu) {
      this.el.mobileQuickMenu.hidden = !next;
    }
    if (this.el.btnMobileMenu) {
      this.el.btnMobileMenu.classList.toggle('open', next);
      this.el.btnMobileMenu.setAttribute('aria-expanded', next ? 'true' : 'false');
    }
    if (next) {
      this.closeRadialMenu();
      this.hideHoverTooltip(true);
      if (this.el.petDrawer) this.el.petDrawer.hidden = true;
      this._syncTopbarOffsets();
    }
  }

  closeMobileMenu() {
    if (this._mobileMenuOpen || (this.el.mobileQuickMenu && !this.el.mobileQuickMenu.hidden)) {
      this.setMobileMenuOpen(false);
    }
  }

  isRadialMenuOpen() {
    return Boolean(this._radialMenuOpen && this.el.radialMenu && !this.el.radialMenu.hidden);
  }

  openRadialMenu({ x = window.innerWidth * 0.5, y = window.innerHeight * 0.5, title = '', icon = '✨', items = [], onBack = null } = {}) {
    const el = this.el.radialMenu;
    if (!el || !Array.isArray(items) || !items.length) return false;

    this.hideHoverTooltip(true);
    this.closeMobileMenu();
    if (this.el.petDrawer) this.el.petDrawer.hidden = true;

    const gen = ++this._radialMenuGen;
    this._radialMenuOpen = true;

    const count = items.length;
    const isNarrow = window.innerWidth <= 440;
    let radius = isNarrow ? 68 : 74;
    if (count >= 6) radius = isNarrow ? 74 : 80;
    else if (count <= 4) radius = isNarrow ? 68 : 74;

    const padX = radius + 44;
    const padTop = Math.max(radius + 52, 108);
    const padBottom = Math.max(radius + 58, 126);
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 844;

    const minX = Math.min(padX, vw * 0.5);
    const maxX = Math.max(minX, vw - padX);
    const minY = Math.min(padTop, vh * 0.5);
    const maxY = Math.max(minY, vh - padBottom);

    const cx = Math.max(minX, Math.min(maxX, Number.isFinite(x) ? x : vw * 0.5));
    const cy = Math.max(minY, Math.min(maxY, Number.isFinite(y) ? y : vh * 0.5));

    el.innerHTML = '';
    el.classList.remove('open');
    el.style.left = `${Math.round(cx)}px`;
    el.style.top = `${Math.round(cy)}px`;
    el.style.setProperty('--radial-r', `${radius}px`);

    // Sanfter Hintergrund-Halo-Ring
    const halo = document.createElement('div');
    halo.className = 'radial-ring-bg';
    halo.setAttribute('aria-hidden', 'true');
    el.appendChild(halo);

    // Mittlerer charmanter Titel-Kern (Icon + kurzer Name + ✕ bzw. ←)
    const hub = document.createElement('button');
    hub.type = 'button';
    hub.className = `radial-center-hub${typeof onBack === 'function' ? ' has-back' : ''}`;
    hub.setAttribute('aria-label', typeof onBack === 'function' ? 'Zurück' : `${title || 'Menü'} schließen`);
    const shortTitle = String(title || '').length > 13 ? `${String(title).slice(0, 12)}…` : String(title || '');
    hub.innerHTML = `
      <span class="radial-hub-icon">${escapeHtml(icon)}</span>
      <span class="radial-hub-title">${escapeHtml(shortTitle)}</span>
      <span class="radial-hub-close" aria-hidden="true">${typeof onBack === 'function' ? '↩' : '✕'}</span>
    `;
    hub.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof onBack === 'function') {
        onBack({ x: cx, y: cy });
      } else {
        this.closeRadialMenu();
      }
    });
    el.appendChild(hub);

    // Harmonische Kreis-Verteilung rund um den Mittelpunkt
    const startAngle = -Math.PI / 2;
    const step = (Math.PI * 2) / count;
    items.forEach((item, idx) => {
      const angle = startAngle + idx * step;
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'menuitem');
      const toneCls = item.tone ? ` tone-${item.tone}` : '';
      const activeCls = item.active ? ' is-active' : '';
      const badgeCls = item.badge ? ' has-badge' : '';
      btn.className = `radial-item${toneCls}${activeCls}${badgeCls}`;
      btn.style.setProperty('--rx', `${Math.round(dx)}px`);
      btn.style.setProperty('--ry', `${Math.round(dy)}px`);
      btn.style.setProperty('--delay', `${idx * 24}ms`);
      if (item.disabled) btn.disabled = true;
      if (item.title) btn.title = item.title;

      btn.innerHTML = `
        <span class="radial-btn-circle">
          <span class="radial-btn-icon">${escapeHtml(item.icon || '✨')}</span>
          ${item.badge ? `<span class="radial-btn-badge">${escapeHtml(item.badge)}</span>` : ''}
        </span>
        <span class="radial-btn-label">${escapeHtml(item.label || '')}</span>
      `;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (btn.disabled) return;
        const beforeGen = this._radialMenuGen;
        if (typeof item.onClick === 'function') {
          item.onClick({ x: cx, y: cy, item });
        }
        // Wenn kein Unter-Kreis geöffnet wurde und keepOpen nicht gesetzt ist, sauber schließen!
        if (this._radialMenuGen === beforeGen && !item.keepOpen) {
          this.closeRadialMenu();
        }
      });

      el.appendChild(btn);
    });

    el.hidden = false;
    // Reflow für saubere Feder-Pop-Animation (auch bei Wechsel in 2. Ebene!)
    void el.offsetWidth;
    requestAnimationFrame(() => {
      if (this._radialMenuGen === gen && !el.hidden) {
        el.classList.add('open');
      }
    });
    return true;
  }

  closeRadialMenu() {
    this._radialMenuGen++;
    this._radialMenuOpen = false;
    const el = this.el.radialMenu;
    if (!el) return;
    el.classList.remove('open');
    el.hidden = true;
    el.innerHTML = '';
  }

  openPetProfile(petId, tab = null) {
    if (petId) {
      this.selectedPetId = petId;
      if (tab) {
        this.petCardTabs.set(petId, tab);
      }
    }
    this.openSheet('pets');
    if (petId) {
      requestAnimationFrame(() => {
        const card = this.el.modalBody?.querySelector(`[data-pet-card="${petId}"]`);
        card?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      });
    }
  }

  _ensureFocusBannerControls() {
    if (!this.el.focusBanner) return;
    const pfbTop = this.el.focusBanner.querySelector('.pfb-top');
    if (pfbTop && !this.el.pfbFollowBadge) {
      const badge = document.createElement('span');
      badge.className = 'pfb-follow-badge';
      badge.id = 'pfb-follow-badge';
      badge.textContent = '🎥 Folgt';
      pfbTop.appendChild(badge);
      this.el.pfbFollowBadge = badge;
    }
    if (!this.el.pfbReleaseBtn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-btn release';
      btn.id = 'pfb-release-btn';
      btn.textContent = '🔓 Frei';
      btn.title = 'Kamera lösen und frei bewegen';
      if (this.el.pfbOverviewBtn && this.el.pfbOverviewBtn.parentNode === this.el.focusBanner) {
        this.el.focusBanner.insertBefore(btn, this.el.pfbOverviewBtn);
      } else {
        this.el.focusBanner.appendChild(btn);
      }
      this.el.pfbReleaseBtn = btn;
    }
  }

  _ensureDockVetBadge() {
    if (this.el.tabPets && !this.el.dockVetBadge) {
      const badge = document.createElement('span');
      badge.className = 'dock-vet-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = '1';
      badge.hidden = true;
      this.el.tabPets.appendChild(badge);
      this.el.dockVetBadge = badge;
    }
    if (this.el.tabDecorate && !this.el.dockDecorateDot) {
      const dot = document.createElement('span');
      dot.className = 'dock-unlock-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.hidden = true;
      this.el.tabDecorate.appendChild(dot);
      this.el.dockDecorateDot = dot;
    }
    if (this.el.tabAlbum && !this.el.dockAlbumDot) {
      const dot = document.createElement('span');
      dot.className = 'dock-unlock-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.hidden = true;
      this.el.tabAlbum.appendChild(dot);
      this.el.dockAlbumDot = dot;
    }
  }

  _bindEvents() {
    document.getElementById('brand-btn').addEventListener('click', () => {
      this.closeRadialMenu();
      this.actions.onSelectView('overview');
    });

    this.el.roomPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.room-pill');
      if (!btn) return;
      this.closeRadialMenu();
      const view = btn.dataset.view;
      if (view !== 'overview' && ROOMS[view] && !this.sim.unlockedRooms.has(view)) {
        this._pendingUnlockRoomId = view;
        this.openSheet('unlockRoom', view);
        return;
      }
      this.actions.onSelectView(view);
    });

    this.el.progressPill?.addEventListener('click', () => this.openSheet('progress'));
    this.el.coinsPill.addEventListener('click', () => this.openSheet('decorate', 'furniture'));
    this.el.bellsPill.addEventListener('click', () => this.openSheet('decorate', 'bells'));

    this.el.petSwitcherBtn.addEventListener('click', () => {
      this.closeRadialMenu();
      this.closeMobileMenu();
      const isHidden = this.el.petDrawer.hidden;
      this.closeSheet();
      this.el.petDrawer.hidden = !isHidden;
      if (!this.el.petDrawer.hidden) {
        this.hideHoverTooltip(true);
        this.renderPetDrawer();
      }
    });

    document.querySelector('[data-close="pet-drawer"]').addEventListener('click', () => {
      this.el.petDrawer.hidden = true;
    });

    this.el.btnPhoto.addEventListener('click', () => this.actions.onTakePhoto());
    this.el.btnWeather.addEventListener('click', () => this.openSheet('atmosphere'));
    this.el.btnSeason?.addEventListener('click', () => this.actions.onCycleSeason?.());
    this.el.btnMusic?.addEventListener('click', () => this.openSheet('jukebox'));
    this.el.btnAudio.addEventListener('click', () => {
      const enabled = this.actions.onToggleAudio();
      this.syncAudioButton(enabled);
    });
    this.el.btnCozy.addEventListener('click', () => this.setCozyMode(true));
    this.el.cozyExit.addEventListener('click', () => this.setCozyMode(false));

    // Einklappbares Mobile-/Tablet-Schnellmenü (<= 1024px)
    this.el.btnMobileMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setMobileMenuOpen(!this._mobileMenuOpen);
    });

    // Touch-First Tier-Fokus-Button (🐾 oben rechts): springt sofort zum bedürftigen bzw. nächsten Tier!
    this.el.btnPetFocus?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeRadialMenu();
      this.closeMobileMenu();
      const pets = Array.isArray(this.sim.pets) ? this.sim.pets : [];
      if (!pets.length) return;
      const nowTime = Number(this.sim.time) || 0;
      const scored = pets.map((p) => {
        const mischief = getActivePetMischief(p, nowTime);
        const hInfo = getPetHealthInfo(p);
        const req = p.playerRequest && p.playerRequest.until > nowTime ? p.playerRequest : null;
        const badge = getPetUrgentStatusBadge(p, nowTime);
        let prio = 0;
        if (hInfo.isAilment || mischief) prio = 4;
        else if (badge?.tone === 'urgent') prio = 3;
        else if (req || badge?.tone === 'warn') prio = 2;
        else if (badge) prio = 1;
        return { pet: p, prio };
      });
      const needy = scored.filter((s) => s.prio > 0).sort((a, b) => b.prio - a.prio);
      let target = null;
      if (needy.length > 0) {
        const idx = this._petFocusCycleIdx % needy.length;
        target = needy[idx].pet;
        if (needy.length > 1 && target.id === this.selectedPetId) {
          target = needy[(idx + 1) % needy.length].pet;
        }
        this._petFocusCycleIdx++;
      } else {
        target = pets[this._petFocusCycleIdx % pets.length];
        this._petFocusCycleIdx++;
      }
      if (target) {
        this.actions.onFocusPet?.(target.id);
      }
    });

    // Kompakter 1-Zeilen-Ziel-Chip in der oberen Leiste (<= 1024px)
    this.el.mobileGoalChip?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeRadialMenu();
      this.closeMobileMenu();
      if (typeof this._mobileGoalAction === 'function') {
        this._mobileGoalAction();
      } else {
        this.openSheet('progress');
      }
    });

    // Schlanker vertikaler Etagen-Wechsler am rechten Rand (<= 1024px)
    this.el.floorRail?.addEventListener('click', (e) => {
      const btn = e.target.closest('.floor-btn');
      if (!btn) return;
      e.stopPropagation();
      this.closeRadialMenu();
      this.closeMobileMenu();
      const floor = btn.dataset.floor;
      const unlocked = this.sim.unlockedRooms instanceof Set ? this.sim.unlockedRooms : new Set(['living']);
      const triggerLocked = (roomId) => {
        if (typeof this.actions.onTapLockedFloor === 'function') {
          this.actions.onTapLockedFloor(roomId);
        } else {
          this._pendingUnlockRoomId = roomId;
          this.openSheet('unlockRoom', roomId);
        }
      };

      if (floor === 'overview') {
        this.actions.onSelectView?.('overview');
      } else if (floor === 'ground') {
        if (unlocked.has('kitchen') && this._currentViewId === 'living') {
          this.actions.onSelectView?.('kitchen');
        } else {
          this.actions.onSelectView?.('living');
        }
      } else if (floor === 'garden') {
        if (unlocked.has('garden')) this.actions.onSelectView?.('garden');
        else triggerLocked('garden');
      } else if (floor === 'loft') {
        if (unlocked.has('loft')) this.actions.onSelectView?.('loft');
        else triggerLocked('loft');
      } else if (floor === 'upper2') {
        const hasBed = unlocked.has('bedroom');
        const hasAt = unlocked.has('atelier');
        if (hasBed && hasAt) {
          this.actions.onSelectView?.(this._currentViewId === 'bedroom' ? 'atelier' : 'bedroom');
        } else if (hasBed) {
          this.actions.onSelectView?.('bedroom');
        } else if (hasAt) {
          this.actions.onSelectView?.('atelier');
        } else {
          triggerLocked('bedroom');
        }
      }
    });

    this.el.mobileQuickMenu?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mq-action]');
      if (!btn) return;
      e.stopPropagation();
      const action = btn.dataset.mqAction;
      this.closeMobileMenu();
      if (action === 'photo') this.actions.onTakePhoto();
      else if (action === 'weather') this.openSheet('atmosphere');
      else if (action === 'season') this.actions.onCycleSeason?.();
      else if (action === 'music') this.openSheet('jukebox');
      else if (action === 'audio') {
        const enabled = this.actions.onToggleAudio();
        this.syncAudioButton(enabled);
      } else if (action === 'fullscreen') {
        if (typeof this.actions.onToggleFullscreen === 'function') {
          this.actions.onToggleFullscreen();
        } else {
          document.getElementById('btn-fullscreen')?.click();
        }
      } else if (action === 'cozy') {
        this.setCozyMode(true);
      }
    });

    this.el.radialMenu?.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    this.el.radialMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.addEventListener('pointerdown', (e) => {
      const target = e.target;
      if (this._radialMenuOpen && !this.el.radialMenu?.contains(target)) {
        this.closeRadialMenu();
      }
      if (!this._mobileMenuOpen) return;
      if (this.el.mobileQuickMenu?.contains(target) || this.el.btnMobileMenu?.contains(target)) {
        return;
      }
      this.closeMobileMenu();
    });

    this.el.chapterPillMini?.addEventListener('click', () => {
      this.openSheet('progress');
    });

    this.el.questToggle.addEventListener('click', () => {
      this.questsCollapsed = !this.questsCollapsed;
      this.el.questList.classList.toggle('collapsed', this.questsCollapsed);
    });

    this.el.ticker.addEventListener('click', () => this.openSheet('album', 'journal'));
    this.el.contextCancel.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof this._contextBannerOptions?.onCancel === 'function') {
        this._contextBannerOptions.onCancel();
      } else {
        this.actions.onCancelPlace();
      }
    });
    this.el.contextConfirm?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.el.contextConfirm.disabled) return;
      this._contextBannerOptions?.onConfirm?.();
    });
    this.el.contextRoomChips?.addEventListener('click', (e) => {
      const chip = e.target.closest('.context-room-chip');
      if (!chip) return;
      e.stopPropagation();
      const roomId = chip.dataset.room;
      if (roomId) this._contextBannerOptions?.onSelectRoom?.(roomId);
    });

    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.setActiveTab(tab);
      });
    });

    this.el.modalClose.addEventListener('click', () => this.closeSheet());
    this.el.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.modalBackdrop) this.closeSheet();
    });

    this.el.pfbProfileBtn?.addEventListener('click', () => {
      this.openSheet('pets');
    });
    this.el.pfbReleaseBtn?.addEventListener('click', () => {
      this.actions.onReleaseFollow?.();
    });
    this.el.pfbOverviewBtn?.addEventListener('click', () => {
      this.actions.onSelectView('overview');
    });
    this.el.camZoomIn?.addEventListener('click', () => this.actions.onCamZoom?.(-1.2));
    this.el.camZoomOut?.addEventListener('click', () => this.actions.onCamZoom?.(1.2));
    this.el.camReset?.addEventListener('click', () => this.actions.onCamReset?.());

    window.addEventListener('keydown', (e) => {
      if (this._trickTrainer) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.stopTrickTrainer();
          return;
        }
        if ((e.code === 'Space' || e.key === ' ') && !this._trickTrainer.finished) {
          e.preventDefault();
          this._handleTrickTrainerThrow();
          return;
        }
      }
      if (e.key === 'Escape') {
        if (this.el.introBackdrop && !this.el.introBackdrop.hidden) return;
        if (this._radialMenuOpen) this.closeRadialMenu();
        else if (this._mobileMenuOpen) this.closeMobileMenu();
        else if (this.cozyMode) this.setCozyMode(false);
        else if (!this.el.modalBackdrop.hidden) this.closeSheet();
        else if (!this.el.petDrawer.hidden) this.el.petDrawer.hidden = true;
        else this.actions.onCancelPlace();
      }
    });
  }

  setActiveTab(tab) {
    this.closeRadialMenu();
    this.activeTab = tab;
    document.querySelectorAll('.dock-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    this.el.petDrawer.hidden = true;
    if (tab === 'play') {
      this.closeSheet();
      this.el.toolBar.hidden = false;
    } else if (tab === 'pets') {
      this.el.toolBar.hidden = true;
      this.openSheet('pets', 'roster');
    } else if (tab === 'decorate') {
      this.el.toolBar.hidden = true;
      this.openSheet('decorate', 'furniture');
    } else if (tab === 'adopt') {
      this.el.toolBar.hidden = true;
      this.openSheet('adopt');
    } else if (tab === 'album') {
      this.el.toolBar.hidden = true;
      const isCompact = window.innerWidth <= 1024;
      const hasUnseen = this.unseenStickersCount > 0 || (Number(this.sim?.unseenStickers) || 0) > 0;
      const defaultSub = isCompact ? (hasUnseen ? 'stickers' : 'quests') : 'photos';
      this.openSheet('album', defaultSub);
    }
  }

  setCozyMode(enabled) {
    this.cozyMode = enabled;
    this.el.app.classList.toggle('cozy-mode', enabled);
    this.el.cozyExit.hidden = !enabled;
    if (enabled) {
      this.closeRadialMenu();
      this.closeMobileMenu();
      this.hideHoverTooltip(true);
      this.stopTrickTrainer();
      this.closeSheet();
      this.el.petDrawer.hidden = true;
    }
    this.actions.onToggleCozy(enabled);
  }

  setActiveViewPill(viewId) {
    this._currentViewId = viewId || 'overview';
    if (viewId && viewId !== 'overview' && ROOMS[viewId] && this.sim?.unlockedRooms?.has?.(viewId)) {
      this._selectedStyleRoomId = viewId;
    }
    this.el.roomPills.querySelectorAll('.room-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.view === viewId);
    });
    this._syncFloorRail();
  }

  _syncFloorRail() {
    if (!this.el.floorRail) return;
    const unlocked = this.sim?.unlockedRooms instanceof Set ? this.sim.unlockedRooms : new Set(['living']);
    const coins = Math.floor(this.sim?.coins || 0);
    const cur = this._currentViewId || 'living';

    const setFloorState = (btn, { active, locked, canAfford }) => {
      if (!btn) return;
      btn.classList.toggle('active', Boolean(active));
      btn.classList.toggle('locked', Boolean(locked));
      btn.classList.toggle('can-afford', Boolean(locked && canAfford));
    };

    const canUnlock = (roomId) => {
      if (typeof this.sim.canUnlockRoom === 'function') return this.sim.canUnlockRoom(roomId);
      const r = ROOMS[roomId];
      if (!r || unlocked.has(roomId)) return false;
      const reqMet = !r.requiresRoom || unlocked.has(r.requiresRoom);
      return reqMet && coins >= (r.unlockCost ?? 0);
    };

    const gardenOpen = unlocked.has('garden');
    const loftOpen = unlocked.has('loft');
    const upper2Open = unlocked.has('bedroom') || unlocked.has('atelier');

    setFloorState(this.el.floorBtnOverview, {
      active: cur === 'overview',
      locked: false,
      canAfford: false
    });
    setFloorState(this.el.floorBtnGround, {
      active: cur === 'living' || cur === 'kitchen',
      locked: false,
      canAfford: false
    });
    setFloorState(this.el.floorBtnGarden, {
      active: cur === 'garden',
      locked: !gardenOpen,
      canAfford: !gardenOpen && canUnlock('garden')
    });
    setFloorState(this.el.floorBtnLoft, {
      active: cur === 'loft',
      locked: !loftOpen,
      canAfford: !loftOpen && canUnlock('loft')
    });
    setFloorState(this.el.floorBtnUpper2, {
      active: cur === 'bedroom' || cur === 'atelier',
      locked: !upper2Open,
      canAfford: !upper2Open && (canUnlock('bedroom') || canUnlock('atelier'))
    });
  }

  setActivePetIndicator(pet) {
    if (!pet) {
      this.el.activePetDot.textContent = '🐾';
      this.el.activePetName.innerHTML = `<span class="pet-all-word">Alle </span>(${this.sim.pets.length})`;
      return;
    }
    this.selectedPetId = pet.id;
    this.el.activePetDot.innerHTML = createPetAvatarSvg(pet);
    this.el.activePetName.textContent = pet.name;
  }

  showContextBanner(text, options = null) {
    if (!this.el.contextBanner) return;
    if (!text) {
      this._contextBannerOptions = null;
      this._lastContextRoomsSig = '';
      this._lastContextActiveRoom = null;
      this.el.contextBanner.hidden = true;
      this.el.contextBanner.classList.remove('expanded');
      if (this.el.contextSubhint) {
        this.el.contextSubhint.hidden = true;
        this.el.contextSubhint.textContent = '';
        this.el.contextSubhint.classList.remove('warn');
      }
      if (this.el.contextRoomChips) {
        this.el.contextRoomChips.hidden = true;
        this.el.contextRoomChips.innerHTML = '';
      }
      if (this.el.contextConfirm) {
        this.el.contextConfirm.hidden = true;
        this.el.contextConfirm.disabled = false;
        this.el.contextConfirm.classList.remove('blocked');
      }
      if (this.el.contextCancel) {
        this.el.contextCancel.textContent = 'Fertig';
      }
      return;
    }

    this.el.contextText.textContent = text;

    if (!options || typeof options !== 'object') {
      this._contextBannerOptions = null;
      this._lastContextRoomsSig = '';
      this._lastContextActiveRoom = null;
      this.el.contextBanner.classList.remove('expanded');
      if (this.el.contextSubhint) {
        this.el.contextSubhint.hidden = true;
        this.el.contextSubhint.textContent = '';
        this.el.contextSubhint.classList.remove('warn');
      }
      if (this.el.contextRoomChips) {
        this.el.contextRoomChips.hidden = true;
        this.el.contextRoomChips.innerHTML = '';
      }
      if (this.el.contextConfirm) {
        this.el.contextConfirm.hidden = true;
        this.el.contextConfirm.disabled = false;
        this.el.contextConfirm.classList.remove('blocked');
      }
      if (this.el.contextCancel) {
        this.el.contextCancel.textContent = 'Fertig';
      }
      this.el.contextBanner.hidden = false;
      return;
    }

    this._contextBannerOptions = options;
    this.el.contextBanner.classList.add('expanded');

    if (this.el.contextSubhint) {
      if (options.hint) {
        this.el.contextSubhint.textContent = options.hint;
        this.el.contextSubhint.classList.toggle('warn', Boolean(options.confirmDisabled));
        this.el.contextSubhint.hidden = false;
      } else {
        this.el.contextSubhint.hidden = true;
        this.el.contextSubhint.textContent = '';
        this.el.contextSubhint.classList.remove('warn');
      }
    }

    if (this.el.contextRoomChips) {
      const rooms = Array.isArray(options.rooms) ? options.rooms : [];
      if (rooms.length > 0) {
        const sig = rooms.map((r) => `${r.id}:${r.icon || ''}:${r.label || ''}`).join('|');
        const activeRoom = rooms.find((r) => r.active)?.id || null;
        if (sig !== this._lastContextRoomsSig) {
          this._lastContextRoomsSig = sig;
          this.el.contextRoomChips.innerHTML = rooms
            .map(
              (r) =>
                `<button type="button" class="context-room-chip${r.active ? ' active' : ''}" data-room="${escapeHtml(r.id)}" aria-pressed="${r.active ? 'true' : 'false'}">` +
                `<span class="crc-icon" aria-hidden="true">${escapeHtml(r.icon || '🏠')}</span>` +
                `<span class="crc-label">${escapeHtml(r.label || r.id)}</span>` +
                `</button>`
            )
            .join('');
        } else {
          this.el.contextRoomChips.querySelectorAll('.context-room-chip').forEach((btn) => {
            const isAct = btn.dataset.room === activeRoom;
            btn.classList.toggle('active', isAct);
            btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
          });
        }
        this.el.contextRoomChips.hidden = false;
        if (activeRoom && activeRoom !== this._lastContextActiveRoom) {
          this._lastContextActiveRoom = activeRoom;
          const activeEl = this.el.contextRoomChips.querySelector('.context-room-chip.active');
          activeEl?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        } else if (!activeRoom) {
          this._lastContextActiveRoom = null;
        }
      } else {
        this._lastContextRoomsSig = '';
        this._lastContextActiveRoom = null;
        this.el.contextRoomChips.hidden = true;
        this.el.contextRoomChips.innerHTML = '';
      }
    }

    if (this.el.contextConfirm) {
      const showConfirm = Boolean(options.onConfirm || options.confirmLabel);
      if (showConfirm) {
        const isDisabled = Boolean(options.confirmDisabled);
        this.el.contextConfirm.textContent = options.confirmLabel || '✓ Hier abstellen';
        this.el.contextConfirm.disabled = isDisabled;
        this.el.contextConfirm.classList.toggle('blocked', isDisabled);
        this.el.contextConfirm.hidden = false;
      } else {
        this.el.contextConfirm.hidden = true;
        this.el.contextConfirm.disabled = false;
        this.el.contextConfirm.classList.remove('blocked');
      }
    }

    if (this.el.contextCancel) {
      this.el.contextCancel.textContent = options.cancelLabel || '✕ Abbrechen';
    }

    this.el.contextBanner.hidden = false;
  }

  triggerFlash() {
    this.el.flash.classList.add('flash');
    requestAnimationFrame(() => {
      setTimeout(() => this.el.flash.classList.remove('flash'), 60);
    });
  }

  toast(message, kind = 'normal') {
    if (!this.el.toastStack || !message) return;
    const msgStr = String(message);
    const isCompact = window.innerWidth <= 1024;
    if (isCompact && kind === 'routine') return;
    const plainLen = msgStr.replace(/<[^>]*>/g, '').trim().length;
    // Auf Touch/iPad kürzer & ruhiger, damit nichts die 3D-Bühne blockiert; auf Desktop angenehm lesbar
    const durationMs = isCompact
      ? Math.max(3000, Math.min(4600, 2200 + plainLen * 36))
      : Math.max(6400, Math.min(9800, 4400 + plainLen * 65));
    const fadeDelaySec = Math.max(2.5, (durationMs - 400) / 1000).toFixed(2);

    // Doppelten identischen Toast nicht stapeln
    const existing = [...this.el.toastStack.children].find((el) => el.dataset.toastMsg === msgStr);
    if (existing) {
      existing.remove();
    }
    const maxVisible = isCompact ? 1 : 2;
    while (this.el.toastStack.children.length >= maxVisible) {
      const oldest = this.el.toastStack.firstElementChild;
      if (oldest?._toastTimer) clearTimeout(oldest._toastTimer);
      oldest?.remove();
    }

    const node = document.createElement('div');
    node.className = `toast ${kind}`;
    node.dataset.toastMsg = msgStr;
    node.title = 'Antippen zum Schließen';
    node.style.setProperty('--toast-fade-delay', `${fadeDelaySec}s`);
    node.innerHTML = formatWithCoins(msgStr);

    const dismiss = () => {
      if (node._toastTimer) {
        clearTimeout(node._toastTimer);
        node._toastTimer = null;
      }
      if (!node.isConnected) return;
      node.classList.add('leaving');
      setTimeout(() => node.remove(), 220);
    };
    node.addEventListener('click', dismiss);

    this.el.toastStack.appendChild(node);
    node._toastTimer = setTimeout(() => {
      node._toastTimer = null;
      node.remove();
    }, durationMs);
  }

  showTicker(icon, text) {
    if (!this.el.ticker || !text) return;
    const key = `${icon || '🐾'}|${text}`;
    if (key === this._lastTickerKey) return;
    this._lastTickerKey = key;
    this.el.tickerIcon.textContent = icon || '🐾';
    this.el.tickerText.innerHTML = formatWithCoins(text);
    this.el.ticker.classList.remove('ticker-idle');
    if (this._tickerHideTimer) {
      clearTimeout(this._tickerHideTimer);
    }
    this._tickerHideTimer = setTimeout(() => {
      this.el.ticker.classList.add('ticker-idle');
      this._tickerHideTimer = null;
    }, 6500);
  }

  spawnFloatingText(screenX, screenY, text, kind = 'coin') {
    if (this.cozyMode) return;
    const node = document.createElement('div');
    node.className = `float-pop ${kind}`;
    node.innerHTML = formatWithCoins(text);
    node.style.left = `${screenX}px`;
    node.style.top = `${screenY}px`;
    this.el.floating.appendChild(node);
    setTimeout(() => node.remove(), 1400);
  }

  bumpCurrency(type) {
    const el = type === 'bells' ? this.el.bellsPill : this.el.coinsPill;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  showIntroModal() {
    if (!this.el.introBackdrop || !this.el.introCard) return;
    this.closeRadialMenu();
    this.stopTrickTrainer();
    this.closeSheet();
    this.hideHoverTooltip(true);
    if (this.el.petDrawer) this.el.petDrawer.hidden = true;
    if (this.el.welcomeBackdrop) this.el.welcomeBackdrop.hidden = true;

    const choices = Array.isArray(STARTER_CHOICES) && STARTER_CHOICES.length ? STARTER_CHOICES : [];
    const defaultChoice = choices.find((c) => c.id === 'momo') || choices[0];
    if (!choices.some((c) => c.id === this._introSelectedStarterId) && defaultChoice) {
      this._introSelectedStarterId = defaultChoice.id;
      this._introCustomName = defaultChoice.name;
      this._introNameEdited = false;
    }

    this._renderIntroCard();
    this.el.introBackdrop.hidden = false;
    this.el.app?.classList.add('intro-open');
  }

  hideIntroModal() {
    if (!this.el.introBackdrop) return;
    this.el.introBackdrop.hidden = true;
    this.el.app?.classList.remove('intro-open');
  }

  _renderIntroCard() {
    const card = this.el.introCard;
    if (!card) return;
    const choices = Array.isArray(STARTER_CHOICES) ? STARTER_CHOICES : [];
    const activeChoice = choices.find((c) => c.id === this._introSelectedStarterId) || choices[0];
    if (!this._introNameEdited && activeChoice) {
      this._introCustomName = activeChoice.name;
    }

    card.innerHTML = `
      <div class="intro-ribbon">💌 Eine Einladung von Oma Erna</div>
      <h1 class="intro-title" id="intro-title">🏡 Willkommen in Schnurr &amp; Wusel!</h1>
      <p class="intro-story">
        Oma Erna hat dir das gemütliche Puppenhaus am Hügel überlassen.<br>
        Wähle dein erstes Herzens-Tier – und baue Zimmer für Zimmer ein echtes Tierparadies!
      </p>

      <div class="intro-starter-grid" role="radiogroup" aria-label="Wähle dein erstes Herzens-Tier">
        ${choices.map((ch) => {
          const sp = SPECIES[ch.species] || { icon: '🐾', label: ch.species };
          const isSelected = ch.id === activeChoice?.id;
          return `
            <button
              type="button"
              class="intro-starter-card${isSelected ? ' selected' : ''}"
              data-starter-id="${escapeHtml(ch.id)}"
              role="radio"
              aria-checked="${isSelected ? 'true' : 'false'}"
            >
              <span class="isc-check" aria-hidden="true">${isSelected ? '✓ Gewählt' : 'Auswählen'}</span>
              <span class="isc-avatar" style="--starter-coat:${escapeHtml(ch.coat || '#e69b54')}">${createPetAvatarSvg(ch)}</span>
              <span class="isc-name">${escapeHtml(ch.name)}</span>
              <span class="isc-species">${escapeHtml(sp.icon)} ${escapeHtml(sp.label)}</span>
              <span class="isc-tagline">${escapeHtml(ch.tagline || '')}</span>
              <span class="isc-perk">${escapeHtml(ch.perk || '')}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="intro-name-row">
        <label class="intro-name-label" for="intro-pet-name">Wie soll dein Mitbewohner heißen?</label>
        <input
          type="text"
          id="intro-pet-name"
          class="intro-name-input"
          maxlength="18"
          autocomplete="off"
          value="${escapeHtml(this._introCustomName || activeChoice?.name || 'Momo')}"
          placeholder="${escapeHtml(activeChoice?.name || 'Momo')}"
        >
      </div>

      <div class="intro-cta-wrap">
        <button type="button" class="intro-start-btn" id="btn-intro-start">
          ✨ Einzug starten!
        </button>
        <button type="button" class="intro-sandbox-link" id="btn-intro-sandbox">
          Oder direkt im freien Modus (3 Tiere &amp; offenes Erdgeschoss) starten
        </button>
      </div>
    `;

    const nameInput = card.querySelector('#intro-pet-name');
    nameInput?.addEventListener('input', () => {
      const val = nameInput.value;
      this._introCustomName = val;
      const defaultNames = choices.map((c) => c.name.toLowerCase());
      this._introNameEdited = val.trim().length > 0 && !defaultNames.includes(val.trim().toLowerCase());
    });
    nameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        card.querySelector('#btn-intro-start')?.click();
      }
    });

    card.querySelectorAll('[data-starter-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.dataset.starterId;
        const nextChoice = choices.find((c) => c.id === nextId);
        if (!nextChoice) return;
        this._introSelectedStarterId = nextChoice.id;
        if (!this._introNameEdited) {
          this._introCustomName = nextChoice.name;
        }
        this._renderIntroCard();
      });
    });

    card.querySelector('#btn-intro-start')?.addEventListener('click', () => {
      const starterId = this._introSelectedStarterId || activeChoice?.id || 'momo';
      const rawName = (card.querySelector('#intro-pet-name')?.value || '').trim();
      const customName = rawName || activeChoice?.name || 'Momo';
      this.hideIntroModal();
      if (typeof this.actions.onStartFreshStory === 'function') {
        this.actions.onStartFreshStory({ starterId, customName });
      } else {
        this.sim.startFreshStory?.({ starterId, customName });
        this.renderToolBar();
        this.refreshAll();
      }
    });

    card.querySelector('#btn-intro-sandbox')?.addEventListener('click', () => {
      this.hideIntroModal();
      if (typeof this.actions.onStartFreeSandbox === 'function') {
        this.actions.onStartFreeSandbox();
      } else {
        this.sim.startFreeSandbox?.();
        this.renderToolBar();
        this.refreshAll();
      }
    });
  }

  _handleOnboardingAction(step) {
    if (!step) return;
    const starterPet = this.sim.pets[0] || null;
    const action = step.actionType || '';
    if (action === 'focusStarter') {
      this.closeSheet();
      this.activeTool = 'pet';
      this.renderToolBar();
      this.actions.onSelectTool?.('pet');
      if (starterPet) {
        this.actions.onFocusPet?.(starterPet.id);
      } else {
        this.actions.onSelectView?.('living');
      }
      return;
    }
    if (action === 'selectBall') {
      this.closeSheet();
      this.activeTool = 'ball';
      this.renderToolBar();
      this.actions.onSelectTool?.('ball');
      this.actions.onSelectView?.('living');
      return;
    }
    if (action === 'unlockKitchen') {
      this._pendingUnlockRoomId = 'kitchen';
      this.openModal('unlockRoom', 'kitchen');
      return;
    }
    if (action === 'openTricks') {
      if (starterPet) {
        this.selectedPetId = starterPet.id;
        this.openModal('tricks', starterPet.id);
      } else {
        this.openModal('pets');
      }
      return;
    }
    if (action === 'unlockGarden') {
      this._pendingUnlockRoomId = 'garden';
      this.openModal('unlockRoom', 'garden');
      return;
    }
    this._executeGoalOrAlertAction(action, null, step);
  }

  renderChapterGuide() {
    const guideEl = this.el.chapterGuide;
    const questStackEl = this.el.questStack;
    const miniPillEl = this.el.chapterPillMini;
    if (!guideEl) return;

    if (this.cozyMode || this.sim.storyStarted === false) {
      guideEl.hidden = true;
      if (miniPillEl) miniPillEl.hidden = true;
      if (this.el.mobileGoalChip) this.el.mobileGoalChip.hidden = true;
      if (questStackEl) questStackEl.hidden = this.sim.storyStarted === false;
      this._lastChapterGuideSig = '';
      return;
    }

    const ob = getOnboardingData(this.sim);
    this._renderMobileGoalChip(ob);
    if (ob.active && ob.currentStep) {
      const step = ob.currentStep;
      if (questStackEl) questStackEl.hidden = true;
      if (miniPillEl) miniPillEl.hidden = true;

      const coinsNow = Math.floor(this.sim.coins || 0);
      const rewardParts = [];
      if ((step.rewardCoins || 0) > 0) rewardParts.push(`+${step.rewardCoins} ${coinIcon()}`);
      if ((step.rewardBells || 0) > 0) rewardParts.push(`+${step.rewardBells} 🔔`);
      const rewardHtml = rewardParts.join(' · ');

      let canHighlightCta = false;
      if (step.actionType === 'unlockKitchen') canHighlightCta = coinsNow >= (ROOMS.kitchen?.unlockCost ?? 45);
      else if (step.actionType === 'unlockGarden') canHighlightCta = coinsNow >= (ROOMS.garden?.unlockCost ?? 95);

      if (this._lastChapterStepId !== step.id) {
        this._lastChapterStepId = step.id;
        this._chapterGuideMobileExpanded = false;
      }

      const starterName = this.sim.pets[0]?.name || 'dein Tier';
      const mobileStepLabel =
        step.id === 'stroke_pet'
          ? `Streichle ${starterName}!`
          : step.id === 'play_ball'
            ? 'Hüpfball werfen!'
            : step.id === 'unlock_kitchen'
              ? `Küche öffnen (${ROOMS.kitchen?.unlockCost ?? 45} 🪙)`
              : step.id === 'first_care_or_trick'
                ? '1. Trick üben!'
                : step.id === 'unlock_garden'
                  ? `Garten öffnen (${ROOMS.garden?.unlockCost ?? 95} 🪙)`
                  : (step.actionLabel || step.title || 'Weiter');

      const sig = `ob|${step.id}|${ob.stepNum}/${ob.totalSteps}|${canHighlightCta ? 1 : 0}|${starterName}`;
      if (sig === this._lastChapterGuideSig && !guideEl.hidden) {
        guideEl.classList.toggle('mobile-expanded', this._chapterGuideMobileExpanded);
        return;
      }
      this._lastChapterGuideSig = sig;

      const dotsHtml = Array.from({ length: ob.totalSteps }, (_, idx) => {
        const cls = idx < ob.stepNum - 1 ? 'done' : idx === ob.stepNum - 1 ? 'current' : '';
        return `<span class="cg-dot ${cls}" aria-hidden="true"></span>`;
      }).join('');

      guideEl.classList.toggle('mobile-expanded', this._chapterGuideMobileExpanded);
      guideEl.innerHTML = `
        <div class="cg-mobile-pill${canHighlightCta ? ' pulse-ready' : ''}">
          <button type="button" class="cg-mobile-main" id="cg-mobile-action" title="${escapeHtml(step.title || '')}">
            <span class="cg-mobile-step">${ob.stepNum}/${ob.totalSteps}</span>
            <span class="cg-mobile-icon" aria-hidden="true">${escapeHtml(step.icon || '✨')}</span>
            <span class="cg-mobile-label">${formatWithCoins(mobileStepLabel)}</span>
            <span class="cg-mobile-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="cg-mobile-info-btn" id="cg-mobile-info" title="Erklärung ein-/ausblenden" aria-label="Details ein- oder ausblenden" aria-expanded="${this._chapterGuideMobileExpanded ? 'true' : 'false'}">i</button>
        </div>
        <div class="cg-desktop-card">
          <div class="cg-head">
            <div class="cg-head-left">
              <span class="cg-chapter-label">🏡 Kapitel 1 · Einzug (${ob.stepNum}/${ob.totalSteps})</span>
              <div class="cg-dots" aria-label="Schritt ${ob.stepNum} von ${ob.totalSteps}">${dotsHtml}</div>
            </div>
            <button type="button" class="cg-skip-btn" id="cg-skip-btn" title="Einzugs-Guide überspringen" aria-label="Einzugs-Guide überspringen">✕</button>
          </div>
          <div class="cg-step-body">
            <span class="cg-step-icon" aria-hidden="true">${escapeHtml(step.icon || '✨')}</span>
            <div class="cg-step-copy">
              <div class="cg-step-title">${escapeHtml(step.title || '')}</div>
              <div class="cg-step-hint">${formatWithCoins(step.hint || '')}</div>
            </div>
          </div>
          <div class="cg-footer">
            ${rewardHtml ? `<span class="cg-reward-pill">${rewardHtml}</span>` : '<span></span>'}
            <button type="button" class="cg-action-btn${canHighlightCta ? ' pulse-ready' : ''}" id="cg-action-btn">
              ${formatWithCoins(step.actionLabel || 'Los geht’s')}
            </button>
          </div>
        </div>
      `;
      guideEl.hidden = false;

      guideEl.querySelector('#cg-mobile-action')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this._handleOnboardingAction(step);
      });
      guideEl.querySelector('#cg-mobile-info')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this._chapterGuideMobileExpanded = !this._chapterGuideMobileExpanded;
        guideEl.classList.toggle('mobile-expanded', this._chapterGuideMobileExpanded);
        const infoBtn = guideEl.querySelector('#cg-mobile-info');
        if (infoBtn) {
          infoBtn.setAttribute('aria-expanded', this._chapterGuideMobileExpanded ? 'true' : 'false');
        }
      });
      guideEl.querySelector('#cg-action-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this._handleOnboardingAction(step);
      });
      guideEl.querySelector('#cg-skip-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof this.actions.onSkipOnboarding === 'function') {
          this.actions.onSkipOnboarding();
        } else {
          this.sim.skipOnboarding?.();
          this.renderToolBar();
          this.refreshAll();
        }
      });
      return;
    }

    // Nach dem Onboarding: #chapter-guide ausblenden, normales #quest-stack wieder einblenden
    // und eine super schlanke, motivierende Kapitel-Pille direkt oben im #quest-stack zeigen!
    guideEl.hidden = true;
    this._lastChapterGuideSig = '';
    if (questStackEl) questStackEl.hidden = false;

    if (miniPillEl) {
      const journey = getStoryChaptersData(this.sim);
      const cur = journey.currentChapter;
      if (cur) {
        const allDone = journey.completedCount >= journey.totalCount;
        const shortTitle = String(cur.title || '').replace(/^Kapitel\s*\d+\s*·\s*/i, '');
        const label = allDone
          ? `🌟 Alle 6 Kapitel gemeistert!`
          : `${cur.icon || '📖'} Kap. ${cur.num}/${journey.totalCount} · ${shortTitle}`;
        const progressTag = allDone
          ? '✓'
          : (cur.totalTasks > 0 ? `${cur.doneCount}/${cur.totalTasks}` : `${cur.pct}%`);
        const miniSig = `${label}|${progressTag}`;
        if (miniPillEl.dataset.sig !== miniSig) {
          miniPillEl.dataset.sig = miniSig;
          miniPillEl.innerHTML = `<span class="cpm-text">${escapeHtml(label)}</span><span class="cpm-badge">${escapeHtml(progressTag)}</span>`;
          miniPillEl.classList.toggle('all-done', allDone);
        }
        miniPillEl.hidden = false;
      } else {
        miniPillEl.hidden = true;
      }
    }
  }

  _renderMobileGoalChip(obOverride = null) {
    const chip = this.el.mobileGoalChip;
    if (!chip) return;
    if (this.cozyMode || this.sim.storyStarted === false) {
      chip.hidden = true;
      return;
    }
    const ob = obOverride || getOnboardingData(this.sim);
    const coinsNow = Math.floor(this.sim.coins || 0);
    const unlocked = this.sim.unlockedRooms instanceof Set ? this.sim.unlockedRooms : new Set(['living']);

    let label = '';
    let ready = false;
    let actionFn = null;

    if (ob.active && ob.currentStep) {
      const step = ob.currentStep;
      const starterName = this.sim.pets[0]?.name || 'Tier';
      if (step.id === 'stroke_pet') {
        label = `🎯 ${starterName} kraulen`;
      } else if (step.id === 'play_ball') {
        label = `🎯 Ball spielen`;
      } else if (step.id === 'unlock_kitchen') {
        const cost = ROOMS.kitchen?.unlockCost ?? 110;
        label = `🎯 Küche · ${cost} 🪙`;
        ready = coinsNow >= cost;
      } else if (step.id === 'first_care_or_trick') {
        label = `🎯 1. Trick`;
      } else if (step.id === 'unlock_garden') {
        const cost = ROOMS.garden?.unlockCost ?? 260;
        label = `🎯 Garten · ${cost} 🪙`;
        ready = coinsNow >= cost;
      } else {
        label = `🎯 ${step.actionLabel || step.title || 'Weiter'}`;
      }
      actionFn = () => this._handleOnboardingAction(step);
    } else {
      // Nächstes freischaltbares Zimmer als super-knapper, ruhiger Ziel-Chip
      const nextRoomId = ['kitchen', 'garden', 'loft', 'bedroom', 'atelier'].find((rId) => {
        const r = ROOMS[rId];
        if (!r || unlocked.has(rId)) return false;
        if (r.requiresRoom && !unlocked.has(r.requiresRoom)) return false;
        return true;
      });
      if (nextRoomId && ROOMS[nextRoomId]) {
        const r = ROOMS[nextRoomId];
        const shortName = nextRoomId === 'kitchen'
          ? 'Küche'
          : nextRoomId === 'garden'
            ? 'Garten'
            : nextRoomId === 'loft'
              ? 'Dachboden'
              : nextRoomId === 'bedroom'
                ? 'Schlafz.'
                : 'Atelier';
        label = `🎯 ${shortName} · ${r.unlockCost} 🪙`;
        ready = coinsNow >= r.unlockCost;
        actionFn = () => {
          this._pendingUnlockRoomId = nextRoomId;
          this.openSheet('unlockRoom', nextRoomId);
        };
      }
    }

    if (!label) {
      chip.hidden = true;
      this._mobileGoalAction = null;
      return;
    }

    this._mobileGoalAction = actionFn;
    const sig = `${label}|${ready ? 1 : 0}`;
    if (chip.dataset.sig !== sig) {
      chip.dataset.sig = sig;
      chip.innerHTML = formatWithCoins(label);
      chip.classList.toggle('is-ready', ready);
    }
    chip.hidden = false;
  }

  renderToolBar() {
    const rawUnlocked = typeof this.sim.getUnlockedToolIds === 'function' ? this.sim.getUnlockedToolIds() : null;
    const unlockedToolSet = rawUnlocked instanceof Set
      ? rawUnlocked
      : (Array.isArray(rawUnlocked) && rawUnlocked.length ? new Set(rawUnlocked) : null);
    const visibleTools = unlockedToolSet
      ? TOOLS.filter((t) => unlockedToolSet.has(t.id))
      : TOOLS;
    const effectiveTools = visibleTools.length ? visibleTools : TOOLS;

    if (!effectiveTools.some((t) => t.id === this.activeTool)) {
      const preferred = effectiveTools.find((t) => t.id === 'pet') || effectiveTools[0];
      if (preferred) this.activeTool = preferred.id;
    }

    const hasKitchen = this.sim.unlockedRooms instanceof Set ? this.sim.unlockedRooms.has('kitchen') : true;
    this._lastToolbarSig = `${effectiveTools.map((t) => t.id).join(',')}|k:${hasKitchen ? 1 : 0}|a:${this.activeTool}`;

    this.el.toolBar.innerHTML = '';
    for (const tool of effectiveTools) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.tool = tool.id;
      btn.className = `tool-btn tool-${tool.id}${this.activeTool === tool.id ? ' active' : ''}`;
      btn.innerHTML = `<span class="tool-icon">${tool.icon}</span><span class="tool-label">${tool.name}</span>`;
      btn.title = tool.hint;
      btn.addEventListener('click', () => {
        this.activeTool = tool.id;
        this.renderToolBar();
        this.actions.onSelectTool(tool.id);
      });
      this.el.toolBar.appendChild(btn);
    }

    if (hasKitchen) {
      const feedBtn = document.createElement('button');
      feedBtn.type = 'button';
      feedBtn.id = 'btn-refill-bowls';
      const bowlsNeedRefill = (this.sim.bowls.max - this.sim.bowls.food) + (this.sim.bowls.max - this.sim.bowls.water) >= 0.08;
      feedBtn.className = `tool-btn action-feed${bowlsNeedRefill ? ' needed' : ''}`;
      feedBtn.innerHTML = bowlsNeedRefill
        ? '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe füllen</span>'
        : '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe voll</span>';
      feedBtn.title = 'Frisches Futter & Wasser in der Küche auffüllen';
      feedBtn.addEventListener('click', () => this.actions.onRefillBowls());
      this.el.toolBar.appendChild(feedBtn);

      const litterBtn = document.createElement('button');
      litterBtn.type = 'button';
      litterBtn.id = 'btn-clean-litter';
      const isDirty = (this.sim.litterDirt || 0) >= 0.25;
      litterBtn.className = `tool-btn action-litter${isDirty ? ' dirty' : ''}`;
      litterBtn.innerHTML = isDirty
        ? '<span class="tool-icon">🧹</span><span class="tool-label">Klo säubern!</span>'
        : '<span class="tool-icon">🧹</span><span class="tool-label">Katzenklo</span>';
      litterBtn.title = 'Katzenklo in der Küche frisch machen (+15 Pfoten-Taler)';
      litterBtn.addEventListener('click', () => this.actions.onCleanLitter?.());
      this.el.toolBar.appendChild(litterBtn);
    }
  }

  _syncToolBarIfNeeded() {
    const rawUnlocked = typeof this.sim.getUnlockedToolIds === 'function' ? this.sim.getUnlockedToolIds() : null;
    const unlockedToolSet = rawUnlocked instanceof Set
      ? rawUnlocked
      : (Array.isArray(rawUnlocked) && rawUnlocked.length ? new Set(rawUnlocked) : null);
    const visibleTools = unlockedToolSet ? TOOLS.filter((t) => unlockedToolSet.has(t.id)) : TOOLS;
    const effectiveTools = visibleTools.length ? visibleTools : TOOLS;
    const hasKitchen = this.sim.unlockedRooms instanceof Set ? this.sim.unlockedRooms.has('kitchen') : true;
    const sig = `${effectiveTools.map((t) => t.id).join(',')}|k:${hasKitchen ? 1 : 0}|a:${this.activeTool}`;
    if (sig !== this._lastToolbarSig) {
      this.renderToolBar();
    }
  }

  hideHoverTooltip(force = false) {
    const tip = this.el.hoverTooltip;
    if (!tip) return;
    if (!force && this._hoverPinned) return;
    if (this._hoverPinTimer) {
      clearTimeout(this._hoverPinTimer);
      this._hoverPinTimer = null;
    }
    this._hoverPinned = false;
    this._hoverKey = null;
    tip.classList.remove('visible');
    tip.hidden = true;
  }

  updateHoverTooltip(data, clientX, clientY, options = {}) {
    const tip = this.el.hoverTooltip;
    if (!tip) return;
    const { pinned = false, durationMs = 0, abovePointer = false } = options || {};

    if (!data || this.cozyMode || this.currentModal || !this.el.petDrawer.hidden) {
      this.hideHoverTooltip(true);
      return;
    }

    if (this._hoverPinTimer) {
      clearTimeout(this._hoverPinTimer);
      this._hoverPinTimer = null;
    }
    this._hoverPinned = Boolean(pinned && durationMs > 0);

    const pills = Array.isArray(data.pills) ? data.pills : [];
    const key = [
      data.id || '',
      data.title || '',
      data.category || '',
      data.line1 || '',
      data.line2 || '',
      data.icon || '',
      pills.map((p) => `${p.icon || ''}:${p.label ?? p.text ?? ''}:${p.tone || p.cls || ''}`).join('|')
    ].join('||');

    if (this._hoverKey !== key) {
      this._hoverKey = key;
      const iconInner = data.pet ? createPetAvatarSvg(data.pet) : escapeHtml(data.icon || '✨');
      const pillsHtml = pills.length
        ? `<div class="ht-pills">${pills
            .map((p) => {
              const tone = p.tone || p.cls || '';
              const label = p.label ?? p.text ?? '';
              return `<span class="ht-pill${tone ? ` ${escapeHtml(tone)}` : ''}">${p.icon ? `<span>${escapeHtml(p.icon)}</span>` : ''}<span>${escapeHtml(label)}</span></span>`;
            })
            .join('')}</div>`
        : '';
      tip.innerHTML = `
        <div class="ht-head">
          <span class="ht-icon">${iconInner}</span>
          <div class="ht-titles">
            <div class="ht-title">${escapeHtml(data.title || '')}</div>
            ${data.category ? `<span class="ht-chip">${escapeHtml(data.category)}</span>` : ''}
          </div>
        </div>
        ${data.line1 ? `<div class="ht-line">${escapeHtml(data.line1)}</div>` : ''}
        ${data.line2 ? `<div class="ht-line ht-sub">${escapeHtml(data.line2)}</div>` : ''}
        ${pillsHtml}
      `;
    }

    tip.hidden = false;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = tip.offsetWidth || 240;
    const h = tip.offsetHeight || 90;
    const pad = 10;

    let left;
    let top;
    if (abovePointer) {
      left = clientX - w * 0.5;
      top = clientY - h - 26;
      if (top < pad) {
        top = clientY + 26;
      }
    } else {
      left = clientX + 16;
      top = clientY + 18;
      if (left + w > vw - pad) {
        left = clientX - w - 16;
      }
      if (top + h > vh - pad) {
        top = clientY - h - 16;
      }
    }

    left = Math.max(pad, Math.min(vw - w - pad, left));
    top = Math.max(pad, Math.min(vh - h - pad, top));

    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
    tip.classList.add('visible');

    if (pinned && durationMs > 0) {
      this._hoverPinTimer = setTimeout(() => {
        this.hideHoverTooltip(true);
      }, durationMs);
    }
  }

  updateFocusBanner(pet) {
    if (!this.el.focusBanner) return;
    if (!pet || this.cozyMode || this._trickTrainer) {
      this.el.focusBanner.hidden = true;
      return;
    }
    const emo = pet.mind.getEmotionState ? pet.mind.getEmotionState(pet.state, this.sim.hour) : pet.mind.getMoodSummary();
    this.el.focusBanner.hidden = false;
    if (this.el.pfbIcon.dataset.petId !== pet.id) {
      this.el.pfbIcon.dataset.petId = pet.id;
      this.el.pfbIcon.innerHTML = createPetAvatarSvg(pet);
    }
    this.el.pfbName.textContent = pet.name;
    this.el.pfbRoom.textContent = ROOMS[pet.room]?.name || pet.room;
    this.el.pfbMood.textContent = `${emo.emoji} ${emo.label}`;
    if (this.el.pfbFollowBadge) {
      this.el.pfbFollowBadge.textContent = '🎥 Folgt';
    }
    this.el.pfbCue.textContent = pet.bodyLanguage || emo.bodyLanguage || pet.actionLabel || 'Schaut sich gemütlich um.';
  }

  _syncSeasonButton() {
    const seasonKey = SEASON_META[this.sim.season] ? this.sim.season : 'spring';
    const meta = SEASON_META[seasonKey];
    const isAuto = this.sim.seasonMode === 'auto';
    if (this.el.btnSeason) {
      this.el.btnSeason.textContent = meta.icon;
      this.el.btnSeason.classList.remove('season-spring', 'season-summer', 'season-autumn', 'season-winter');
      this.el.btnSeason.classList.add(meta.cls);
      this.el.btnSeason.title = `Jahreszeit: ${meta.icon} ${meta.label}${isAuto ? ' (Auto)' : ''} – klicken zum Wechseln`;
      this.el.btnSeason.setAttribute('aria-label', `Jahreszeit wechseln – aktuell ${meta.label}${isAuto ? ' (Automatisch)' : ''}`);
    }
    if (this.el.mqSeasonIcon) {
      this.el.mqSeasonIcon.textContent = meta.icon;
    }
    return seasonKey;
  }

  syncSeasonButton() {
    return this._syncSeasonButton();
  }

  syncWeatherButton() {
    if (!this.el.btnWeather) return;
    const seasonKey = SEASON_META[this.sim.season] ? this.sim.season : 'spring';
    const w = this.sim.weather || 'sunny';
    const wIcon = w === 'storm'
      ? '⛈️'
      : w === 'rain'
        ? (seasonKey === 'winter' ? '❄️' : '🌧️')
        : this.sim.hour >= 20 || this.sim.hour < 6
          ? '🌙'
          : this.sim.hour >= 17
            ? '🌇'
            : '☀️';
    this.el.btnWeather.textContent = wIcon;
    this.el.btnWeather.classList.toggle('weather-storm', w === 'storm');
    if (this.el.mqWeatherIcon) {
      this.el.mqWeatherIcon.textContent = wIcon;
    }
    const autoSuffix = (this.sim.weatherMode || 'auto') === 'auto' ? ' (Auto)' : '';
    this.el.btnWeather.title = w === 'storm'
      ? `⛈️ Gewitter${autoSuffix} · Tageszeit, Wetter & Jahreszeit`
      : seasonKey === 'winter'
        ? `❄️ Winter-Wetter${autoSuffix} · Tageszeit & Jahreszeit`
        : `Tageszeit, Wetter${autoSuffix} & Jahreszeit`;
  }

  syncAudioButton(enabled) {
    if (this.el.btnAudio) {
      this.el.btnAudio.textContent = enabled ? '🔊' : '🔇';
      this.el.btnAudio.classList.toggle('muted', !enabled);
    }
    if (this.el.mqAudioIcon) {
      this.el.mqAudioIcon.textContent = enabled ? '🔊' : '🔇';
    }
    if (this.el.mqAudioLabel) {
      this.el.mqAudioLabel.textContent = enabled ? 'Ton' : 'Stumm';
    }
  }

  updateMusicBadge(unseenCount = 0) {
    const hasUnseen = Number(unseenCount) > 0;
    if (this.el.musicUnlockDot) {
      this.el.musicUnlockDot.hidden = !hasUnseen;
    }
    if (this.el.btnMusic) {
      this.el.btnMusic.classList.toggle('has-unlock', hasUnseen);
    }
    if (this.el.mqMusicDot) {
      this.el.mqMusicDot.hidden = !hasUnseen;
    }
    if (this.el.mobileMenuDot) {
      this.el.mobileMenuDot.hidden = !hasUnseen;
    }
  }

  refreshJukeboxIfOpen() {
    const isJukeboxOpen =
      this.currentModal === 'jukebox' ||
      (this.currentModal === 'album' && this.modalSubTab === 'jukebox');
    if (!isJukeboxOpen || this.el.modalBackdrop.hidden) return;
    if (document.activeElement && document.activeElement.id === 'jb-volume') return;
    const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
    this.renderModalContent();
    if (this.el.modalBody) {
      this.el.modalBody.scrollTop = prevScroll;
    }
  }

  _syncRoomPills() {
    const coins = Math.floor(this.sim.coins || 0);
    const unlocked = this.sim.unlockedRooms;

    const updateLockedPill = (el, roomId, icon, label) => {
      if (!el) return;
      const room = ROOMS[roomId];
      const isOpen = unlocked.has(roomId);
      const reqMet = !room?.requiresRoom || unlocked.has(room.requiresRoom);
      const canAfford = !isOpen && reqMet && coins >= (room?.unlockCost ?? 0);
      // Progressive Disclosure: zeige alle offenen Zimmer + immer genau die als Nächstes freischaltbaren Zimmer!
      el.hidden = !isOpen && !reqMet;
      el.classList.toggle('locked', !isOpen);
      el.classList.toggle('can-afford', canAfford);
      const pillIcon = isOpen ? icon : `🔒${icon}`;
      const sig = `${pillIcon}|${label}`;
      if (el.dataset.pillSig !== sig) {
        el.dataset.pillSig = sig;
        el.innerHTML = `<span class="rp-icon">${pillIcon}</span><span class="rp-label">${escapeHtml(label)}</span>`;
      }
      if (isOpen) {
        el.title = room?.description || `${icon} ${label}`;
      } else if (!reqMet) {
        const reqName = ROOMS[room.requiresRoom]?.name || room.requiresRoom;
        el.title = `Gesperrt · Benötigt zuerst ${reqName} (${room.unlockCost} Pfoten-Taler)`;
      } else {
        el.title = `Klicken zum Freischalten (${room.unlockCost} Pfoten-Taler)`;
      }
    };

    updateLockedPill(this.el.pillKitchen, 'kitchen', '🍲', 'Küche');
    updateLockedPill(this.el.pillGarden, 'garden', '🌿', 'Garten');
    updateLockedPill(this.el.pillLoft, 'loft', '✨', 'Dachboden');
    updateLockedPill(this.el.pillBedroom, 'bedroom', '🛏️', 'Schlafzimmer');
    updateLockedPill(this.el.pillAtelier, 'atelier', '🫧', 'Atelier');

    // Dezenter Post-Hinweis am Haus-Pill (kein HUD-Clutter!)
    const overviewPill = this.el.roomPills?.querySelector('[data-view="overview"]');
    if (overviewPill) {
      const hasUnreadMail = Boolean(this.sim.neighborhood?.getState?.()?.mailbox?.hasUnreadMail);
      const ovSig = hasUnreadMail ? 'ov:mail' : 'ov:clean';
      if (overviewPill.dataset.pillSig !== ovSig) {
        overviewPill.dataset.pillSig = ovSig;
        overviewPill.innerHTML = hasUnreadMail
          ? '<span class="rp-icon">🏠</span><span class="rp-label">Haus</span><span class="rp-mail" aria-hidden="true">✉️</span>'
          : '<span class="rp-icon">🏠</span><span class="rp-label">Haus</span>';
      }
      overviewPill.title = hasUnreadMail
        ? 'Neue Dorfpost wartet im Briefkasten vor dem Garten!'
        : 'Gesamtes Haus & Schnurr-Allee zeigen';
    }
    this._syncFloorRail();
  }

  renderProgressPill(prog = null) {
    if (!this.el.progressPill) return;
    const p = prog || getHouseProgressData(this.sim);
    if (this.el.progressPillIcon) this.el.progressPillIcon.textContent = p.icon || '⭐';
    if (this.el.progressPillLevel) this.el.progressPillLevel.textContent = `St. ${p.level}`;
    if (this.el.progressPillFill) this.el.progressPillFill.style.width = `${p.levelPct}%`;
    const nextHint = p.nextMilestone?.title ? ` · Nächstes Ziel: ${p.nextMilestone.title}` : '';
    this.el.progressPill.title = `Haus-Stufe ${p.level}: ${p.title} (${p.levelPct}%)${nextHint}`;
  }

  renderStatusAlerts() {
    const bar = this.el.statusAlertBar;
    if (!bar) return;
    const allAlerts = getHouseholdAlertsData(this.sim);
    // Wenn alles gut ist (nur 'ok'/'all_good'): Leiste komplett ausblenden!
    const alerts = allAlerts.filter((a) => a && a.severity !== 'ok' && a.id !== 'all_good');
    if (alerts.length === 0) {
      if (!bar.hidden || this._lastAlertsSig !== '__HIDDEN__') {
        bar.hidden = true;
        bar.innerHTML = '';
        this._lastAlertsSig = '__HIDDEN__';
        this._syncTopbarOffsets();
      }
      return;
    }

    const maxVisible = 3;
    const visible = alerts.slice(0, maxVisible);
    const overflow = Math.max(0, alerts.length - maxVisible);

    const sig =
      visible.map((a) => `${a.id}:${a.severity}:${a.icon}:${a.label}`).join('|') +
      `|ov:${overflow}`;
    if (sig === this._lastAlertsSig && !bar.hidden) return;
    this._lastAlertsSig = sig;

    bar.hidden = false;
    bar.innerHTML = '';
    for (const alert of visible) {
      const shortLabel = getCompactAlertLabel(alert, this.sim);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `status-alert-pill sev-${alert.severity}`;
      btn.title = alert.detail || alert.label;
      btn.innerHTML = `<span class="sap-dot" aria-hidden="true"></span><span class="sap-icon">${escapeHtml(alert.icon)}</span><span class="sap-label">${escapeHtml(alert.label)}</span><span class="sap-label-short">${escapeHtml(shortLabel)}</span>`;
      btn.addEventListener('click', () => this._executeGoalOrAlertAction(alert.action, alert.target, alert));
      bar.appendChild(btn);
    }

    if (overflow > 0) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'status-alert-pill sev-more';
      moreBtn.title = `Noch ${overflow} weitere Hinweise ansehen`;
      moreBtn.textContent = `+${overflow}`;
      moreBtn.addEventListener('click', () => this.openSheet('progress'));
      bar.appendChild(moreBtn);
    }
    this._syncTopbarOffsets();
  }

  _updateDockBadges() {
    let urgentCount = 0;
    let attentionCount = 0;
    const reasons = [];

    for (const pet of this.sim.pets) {
      const care = getPetCareSummaryData(this.sim, pet);
      if (!care) continue;
      if (care.hasUrgent) {
        urgentCount++;
        attentionCount++;
        const first = care.warnings[0];
        if (first) reasons.push(`${pet.name}: ${first.label}`);
      } else if (care.hasAttention) {
        attentionCount++;
        const first = care.warnings[0];
        if (first) reasons.push(`${pet.name}: ${first.label}`);
      }
    }

    if (this.el.dockVetBadge) {
      this.el.dockVetBadge.hidden = attentionCount === 0;
      this.el.dockVetBadge.textContent = attentionCount > 9 ? '9+' : String(attentionCount);
      this.el.dockVetBadge.classList.toggle('sev-urgent', urgentCount > 0);
      this.el.dockVetBadge.classList.toggle('sev-warn', urgentCount === 0 && attentionCount > 0);
    }
    if (this.el.tabPets) {
      this.el.tabPets.classList.toggle('has-vet-alert', attentionCount > 0);
      this.el.tabPets.title = reasons.length
        ? `🐾 ${reasons.slice(0, 2).join(' · ')}`
        : 'Deine Tiere, Versorgung & Gesundheitspass';
    }

    // Goldener Punkt am Einrichten-Tab, sobald ein Zimmer, Garten-Ausbau oder Smart-Helfer-Upgrade bezahlbar ist
    if (this.el.dockDecorateDot) {
      const coins = Math.floor(this.sim.coins || 0);
      const unlocked = this.sim.unlockedRooms;
      const roomReady = ['kitchen', 'garden', 'loft', 'bedroom', 'atelier'].some((rId) => {
        const r = ROOMS[rId];
        if (!r || unlocked.has(rId)) return false;
        if (r.requiresRoom && !unlocked.has(r.requiresRoom)) return false;
        return coins >= r.unlockCost;
      });
      const gardenReady = unlocked.has('garden') && !this.sim.gardenUpgraded && coins >= GARDEN_UPGRADE.cost;
      const machineReady = getMachineStatusesData(this.sim).some(
        (m) => Boolean(m.nextTier && m.unlockedByHouseLevel && m.canAfford)
      );
      this.el.dockDecorateDot.hidden = !(roomReady || gardenReady || machineReady);
    }

    // Goldener Punkt am Album-Tab, sobald neue Entdecker-Sticker ungesehen sind
    if (this.el.dockAlbumDot) {
      const hasUnseenStickers = this.unseenStickersCount > 0 || (Number(this.sim?.unseenStickers) || 0) > 0;
      this.el.dockAlbumDot.hidden = !hasUnseenStickers;
    }

    // Gelber/roter Badge-Punkt am Tier-Fokus-Button (🐾 oben rechts auf Touch/iPad)
    if (this.el.petFocusDot) {
      const nowTime = Number(this.sim?.time) || 0;
      let hasUrgentPet = false;
      let hasWishPet = false;
      for (const pet of this.sim.pets) {
        const mischief = getActivePetMischief(pet, nowTime);
        const hInfo = getPetHealthInfo(pet);
        const req = pet.playerRequest && pet.playerRequest.until > nowTime ? pet.playerRequest : null;
        const badge = getPetUrgentStatusBadge(pet, nowTime);
        if (mischief || hInfo.isAilment || badge?.tone === 'urgent') {
          hasUrgentPet = true;
          break;
        }
        if (req || badge) {
          hasWishPet = true;
        }
      }
      this.el.petFocusDot.hidden = !(hasUrgentPet || hasWishPet);
      this.el.petFocusDot.classList.toggle('urgent', hasUrgentPet);
      this.el.petFocusDot.classList.toggle('wish', !hasUrgentPet && hasWishPet);
    }
  }

  markStickerUnlocked(count = 1) {
    this.unseenStickersCount = Math.max(0, this.unseenStickersCount + Math.max(1, Number(count) || 1));
    this._updateDockBadges();
  }

  clearUnseenStickers() {
    this.unseenStickersCount = 0;
    if (typeof this.sim?.markStickersSeen === 'function') {
      this.sim.markStickersSeen();
    } else if (this.sim && typeof this.sim.unseenStickers === 'number') {
      this.sim.unseenStickers = 0;
    }
    this._updateDockBadges();
  }

  refreshHouseEventBanner() {
    const el = this.el.eventBanner;
    if (!el) return;
    const ev = this.sim?.activeHouseEvent;
    const simTime = Number(this.sim?.time) || 0;
    const expired = ev && typeof ev.expiresAt === 'number' && ev.expiresAt <= simTime;
    if (!ev || ev.claimed || expired || this.cozyMode) {
      if (!el.hidden) {
        el.hidden = true;
        el.innerHTML = '';
        this._lastEventBannerSig = '';
      }
      return;
    }

    const meta = (HOUSE_EVENTS && HOUSE_EVENTS[ev.id]) || {};
    const icon = meta.icon || ev.icon || '✨';
    const title = meta.title || ev.title || 'Überraschungs-Event!';
    const desc = meta.desc || ev.desc || 'Schau schnell vorbei und sichere dir deinen Bonus!';
    const defaultCta = ev.id === 'mysteryParcel'
      ? 'Paket öffnen'
      : ev.id === 'shootingStars'
        ? '✨ Wunsch erfüllen!'
        : ev.id === 'goldenButterflies'
          ? 'Zum Garten'
          : 'Bonus einsammeln';
    const ctaLabel = meta.ctaLabel || ev.ctaLabel || defaultCta;
    const ctaIconPrefix = ev.id === 'mysteryParcel'
      ? '📦 '
      : ev.id === 'goldenButterflies'
        ? '🦋 '
        : ev.id === 'fenceFestival'
          ? '🎵 '
          : '';
    const ctaText = ctaLabel.startsWith(icon) || ctaLabel.startsWith('✨') ? ctaLabel : `${ctaIconPrefix}${ctaLabel}`;

    const totalDur = Math.max(1, Number(meta.durationSec) || ((ev.expiresAt || 0) - (ev.startedAt || 0)) || 60);
    const remainingSec = typeof ev.expiresAt === 'number'
      ? Math.max(0, Math.ceil(ev.expiresAt - simTime))
      : Math.ceil(totalDur);
    const pct = clampPct((remainingSec / totalDur) * 100);
    const sig = `${ev.id}|${remainingSec}|${ev.claimed ? 1 : 0}`;
    if (sig === this._lastEventBannerSig && !el.hidden) return;
    this._lastEventBannerSig = sig;

    // Nur Zähler/Balken aktualisieren, falls gleiches Event schon gerendert ist (kein Klick-Verlust!)
    if (!el.hidden && el.dataset.eventId === ev.id) {
      const timerEl = el.querySelector('.eb-timer');
      const fillEl = el.querySelector('.eb-bar-fill');
      if (timerEl) timerEl.textContent = `${remainingSec}s`;
      if (fillEl) fillEl.style.width = `${pct}%`;
      return;
    }

    el.dataset.eventId = ev.id;
    el.className = `event-banner ui-chrome event-${escapeHtml(ev.id)}`;
    el.innerHTML = `
      <div class="eb-top">
        <span class="eb-icon" aria-hidden="true">${escapeHtml(icon)}</span>
        <div class="eb-copy">
          <div class="eb-head-row">
            <span class="eb-eyebrow">🎉 Live-Event</span>
            <span class="eb-timer">${remainingSec}s</span>
          </div>
          <div class="eb-title">${escapeHtml(title)}</div>
        </div>
      </div>
      <p class="eb-desc">${escapeHtml(desc)}</p>
      <div class="eb-bar" aria-hidden="true"><div class="eb-bar-fill" style="width:${pct}%"></div></div>
      <button type="button" class="eb-cta-btn" id="eb-claim-btn">${escapeHtml(ctaText)}</button>
    `;
    el.hidden = false;
    el.querySelector('#eb-claim-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onClaimHouseEvent?.(ev.id);
    });
  }

  _executeGoalOrAlertAction(actionType, target = null, meta = null) {
    const act = String(actionType || '').toLowerCase();
    if (act === 'openpetvet' || act === 'vet') {
      const petId = target || this.sim.pets.find((p) => getPetHealthInfo(p).isAilment)?.id || this.sim.pets[0]?.id;
      if (petId) {
        this.selectedPetId = petId;
        this.petCardTabs.set(petId, 'health');
      }
      this.openSheet('pets');
      if (petId) {
        requestAnimationFrame(() => {
          const card = this.el.modalBody?.querySelector(`[data-pet-card="${petId}"]`);
          card?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
        });
      }
      return;
    }
    if ((act === 'focuspet' || act === 'pet') && target) {
      this.closeSheet();
      this.actions.onFocusPet?.(target);
      return;
    }
    if (act === 'focusbowls' || act === 'focusbowl' || act === 'bowls' || act === 'refillbowls') {
      this.closeSheet();
      this.actions.onSelectView?.('kitchen');
      this.toast('🥣 Näpfe in der Küche – klicke auf die Näpfe oder unten auf „Näpfe füllen“!');
      return;
    }
    if (act === 'focuslitter' || act === 'litter' || act === 'cleanlitter') {
      this.closeSheet();
      this.actions.onSelectView?.('kitchen');
      this.toast('🧹 Das Katzenklo in der Küche wartet auf Reinigung (+15 🪙)!');
      return;
    }
    if (act === 'focusmailbox' || act === 'mailbox') {
      this.closeSheet();
      if (typeof this.actions.onFocusMailbox === 'function') {
        this.actions.onFocusMailbox();
      } else {
        this.actions.onSelectView?.('overview');
      }
      this.toast('📬 Klicke auf den Dorf-Briefkasten am Garten-Eingang, um deine Post zu öffnen!');
      return;
    }
    if (act === 'focusroom' || act === 'room') {
      const roomId = target && ROOMS[target] ? target : 'living';
      if (this.sim.unlockedRooms.has(roomId)) {
        this.closeSheet();
        this.actions.onSelectView?.(roomId);
      } else {
        this._pendingUnlockRoomId = roomId;
        this.openSheet('unlockRoom', roomId);
      }
      return;
    }
    if (act === 'unlockroom') {
      const roomId = target && ROOMS[target] ? target : 'loft';
      if (this.sim.unlockedRooms.has(roomId)) {
        this.closeSheet();
        this.actions.onSelectView?.(roomId);
      } else {
        this._pendingUnlockRoomId = roomId;
        this.openSheet('unlockRoom', roomId);
      }
      return;
    }
    if (act === 'openrooms' || act === 'rooms') {
      this.openSheet('decorate', 'rooms');
      return;
    }
    if (act === 'openmachines' || act === 'machines' || act === 'helpers' || act === 'smartmachines') {
      this.openSheet('decorate', 'machines');
      return;
    }
    if (act === 'openadopt' || act === 'adopt') {
      this.openSheet('adopt');
      return;
    }
    if (act === 'openjukebox' || act === 'jukebox' || act === 'music') {
      this.openSheet('jukebox');
      return;
    }
    if (act === 'openmoments' || act === 'moments' || act === 'album') {
      this.openSheet('album', 'moments');
      return;
    }
    if (act === 'openquests' || act === 'quests') {
      this.closeSheet();
      this.questsCollapsed = false;
      this.el.questList?.classList.remove('collapsed');
      return;
    }
    if (act === 'openprogress' || act === 'progress') {
      this.openSheet('progress');
      return;
    }
    if (meta?.detail) {
      this.toast(`${meta.icon || '✨'} ${meta.detail}`);
    } else {
      this.openSheet('progress');
    }
  }

  refreshLiveStatus() {
    this.el.coinsVal.textContent = String(Math.floor(this.sim.coins));
    this.el.bellsVal.textContent = String(Math.floor(this.sim.bells));
    this._syncRoomPills();
    this._syncSeasonButton();
    this.syncWeatherButton();
    const prog = getHouseProgressData(this.sim);
    this.renderProgressPill(prog);
    this.renderStatusAlerts();
    this.renderChapterGuide();
    this.refreshHouseEventBanner();
    this._syncToolBarIfNeeded();
    this._updateDockBadges();

    const feedBtn = document.getElementById('btn-refill-bowls');
    if (feedBtn) {
      const bowlsNeedRefill = (this.sim.bowls.max - this.sim.bowls.food) + (this.sim.bowls.max - this.sim.bowls.water) >= 0.08;
      feedBtn.classList.toggle('needed', bowlsNeedRefill);
      feedBtn.innerHTML = bowlsNeedRefill
        ? '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe füllen</span>'
        : '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe voll</span>';
    }
    const litterBtn = document.getElementById('btn-clean-litter');
    if (litterBtn) {
      const isDirty = (this.sim.litterDirt || 0) >= 0.25;
      litterBtn.classList.toggle('dirty', isDirty);
      litterBtn.innerHTML = isDirty
        ? '<span class="tool-icon">🧹</span><span class="tool-label">Klo säubern!</span>'
        : '<span class="tool-icon">🧹</span><span class="tool-label">Katzenklo</span>';
    }

    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'SELECT') return;

    if (!this.el.petDrawer.hidden) {
      const prevScroll = this.el.petDrawer.scrollTop;
      this.renderPetDrawer();
      this.el.petDrawer.scrollTop = prevScroll;
    } else if (this.currentModal === 'pets' || this.currentModal === 'progress') {
      const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
      this.renderModalContent();
      if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
    }
  }

  refreshAll() {
    this.el.coinsVal.textContent = String(Math.floor(this.sim.coins));
    this.el.bellsVal.textContent = String(Math.floor(this.sim.bells));

    this._syncRoomPills();

    // Jahreszeit-Button & Wetter-Button synchronisieren
    this._syncSeasonButton();
    this.syncWeatherButton();

    // Ticker (zeigt volle Nachricht & blendet sanft nach 6,5s aus)
    const latest = this.sim.journal[0];
    if (latest) {
      this.showTicker(latest.icon || '🐾', latest.text);
    }

    const prog = getHouseProgressData(this.sim);
    this.renderProgressPill(prog);
    this.renderStatusAlerts();
    this.renderChapterGuide();
    this.refreshHouseEventBanner();
    this.renderQuests(prog);
    this._syncToolBarIfNeeded();

    const feedBtn = document.getElementById('btn-refill-bowls');
    if (feedBtn) {
      const bowlsNeedRefill = (this.sim.bowls.max - this.sim.bowls.food) + (this.sim.bowls.max - this.sim.bowls.water) >= 0.08;
      feedBtn.classList.toggle('needed', bowlsNeedRefill);
      feedBtn.innerHTML = bowlsNeedRefill
        ? '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe füllen</span>'
        : '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe voll</span>';
    }
    const litterBtn = document.getElementById('btn-clean-litter');
    if (litterBtn) {
      const isDirty = (this.sim.litterDirt || 0) >= 0.25;
      litterBtn.classList.toggle('dirty', isDirty);
      litterBtn.innerHTML = isDirty
        ? '<span class="tool-icon">🧹</span><span class="tool-label">Klo säubern!</span>'
        : '<span class="tool-icon">🧹</span><span class="tool-label">Katzenklo</span>';
    }

    this._updateDockBadges();
    this.updateMusicBadge(this.sim.unseenTrackUnlocks || 0);
    if (!this.el.petDrawer.hidden) {
      const prevScroll = this.el.petDrawer.scrollTop;
      this.renderPetDrawer();
      this.el.petDrawer.scrollTop = prevScroll;
    }
    if (this.currentModal) {
      const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
      this.renderModalContent();
      if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
    }
  }

  _getQuestHint(q) {
    if (q?.hint) return q.hint;
    const tpl =
      QUEST_TEMPLATES.find((t) => t.id === q?.templateId || t.id === q?.id) ||
      QUEST_TEMPLATES.find((t) => t.event === q?.event);
    return tpl?.hint || 'Erledige diese Aufgabe im Haus oder Garten, um die Belohnung freizuschalten.';
  }

  renderQuests(progOverride = null) {
    const readyCount = this.sim.activeQuests.filter((q) => q.completed).length;
    this.el.questBadge.textContent = readyCount > 0 ? `${readyCount}!` : String(this.sim.activeQuests.length);
    this.el.questBadge.classList.toggle('ready', readyCount > 0);
    this.el.questToggle.classList.toggle('ready', readyCount > 0);

    this.el.questList.innerHTML = '';
    for (const q of this.sim.activeQuests) {
      const card = document.createElement('div');
      const isExpanded = !q.completed && this._expandedQuestId === q.id;
      card.className = `quest-card${q.completed ? ' ready' : ''}${isExpanded ? ' expanded' : ''}`;
      const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
      const rewardStr = q.rewardBells > 0
        ? `+${q.rewardCoins}${coinIcon()} +${q.rewardBells}🔔`
        : `+${q.rewardCoins}${coinIcon()}`;
      const hintText = this._getQuestHint(q);
      const finishText = q.completed
        ? 'Fertig! Tippe auf „Abholen!“, um die Belohnung einzusammeln.'
        : `Fortschritt: ${Math.min(q.progress, q.target)} / ${q.target} · Danach auf „Abholen!“ tippen.`;
      card.innerHTML = `
        <div class="quest-card-main">
          <span class="q-icon">${q.icon}</span>
          <div class="q-body">
            <div class="q-title">${escapeHtml(q.title)}</div>
            <div class="q-bar"><div class="q-fill" style="width:${pct}%"></div></div>
          </div>
          ${q.completed
            ? `<button type="button" class="quest-claim-btn">Abholen!</button>`
            : `<div class="q-meta"><span class="q-reward">${rewardStr}</span><span class="q-info-dot" title="Erklärung anzeigen">?</span></div>`}
        </div>
        <div class="quest-hint-panel" ${isExpanded ? '' : 'hidden'}>
          <div class="quest-hint-text">💡 ${escapeHtml(hintText)}</div>
          <div class="quest-hint-progress">${escapeHtml(finishText)}</div>
        </div>
      `;

      // Desktop-Hover zeigt Erklärung sauber im warmen Tooltip rechts neben der Karte!
      card.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        this.updateHoverTooltip(
          {
            id: `quest:${q.id}`,
            icon: q.icon || '✨',
            title: q.title,
            category: q.completed ? 'Aufgabe fertig!' : `Wunsch · ${Math.min(q.progress, q.target)}/${q.target}`,
            line1: hintText,
            line2: finishText
          },
          rect.right + 6,
          rect.top + rect.height * 0.45
        );
      });
      card.addEventListener('pointerleave', () => {
        this.hideHoverTooltip(true);
      });

      if (q.completed) {
        card.addEventListener('click', () => {
          this.hideHoverTooltip(true);
          this.sim.claimQuest(q.id);
          this.bumpCurrency('coins');
          if (q.rewardBells > 0) this.bumpCurrency('bells');
          this.refreshAll();
        });
      } else {
        // Touch & Klick klappen die Erklärung direkt in der Aufgabenkarte auf/zu!
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          this._expandedQuestId = this._expandedQuestId === q.id ? null : q.id;
          this.renderQuests();
        });
      }
      this.el.questList.appendChild(card);
    }

    // Kompakte Motivationszeile: Nächste Haus-Stufe & Ziel direkt im Wusel-Wünsche-Panel!
    const prog = progOverride || getHouseProgressData(this.sim);
    const goalRow = document.createElement('button');
    goalRow.type = 'button';
    goalRow.className = 'quest-next-goal';
    const nextGoalTitle = prog.nextMilestone?.title || (prog.nextLevel ? `Stufe ${prog.nextLevel.level}: ${prog.nextLevel.title}` : 'Haus-Meister');
    goalRow.innerHTML = `
      <div class="qng-top">
        <span class="qng-label">🎯 Ziel (St. ${prog.level}):</span>
        <span class="qng-title">${escapeHtml(nextGoalTitle)}</span>
      </div>
      <div class="qng-bar"><div class="qng-fill" style="width:${prog.nextMilestone?.pct ?? prog.levelPct}%"></div></div>
    `;
    goalRow.title = 'Haus-Fortschritt & alle Ziele öffnen';
    goalRow.addEventListener('click', () => {
      this.hideHoverTooltip(true);
      this.openSheet('progress');
    });
    this.el.questList.appendChild(goalRow);
  }

  _getPetCardTab(pet) {
    if (!pet) return 'nature';
    const saved = this.petCardTabs.get(pet.id);
    if (saved) return saved;
    const hInfo = getPetHealthInfo(pet);
    return hInfo.isAilment || hInfo.condition === 'checkupDue' ? 'health' : 'nature';
  }

  _buildPetCardHtml(pet, { isDrawer = false } = {}) {
    const mind = pet.mind;
    const care = getPetCareSummaryData(this.sim, pet);
    const healthSum = care.healthInfo;
    const emo = mind.getEmotionState ? mind.getEmotionState(pet.state, this.sim.hour) : mind.getMoodSummary();
    const bondVal = Math.max(0, Number(mind.bond) || 0);
    const level = 1 + Math.floor(bondVal / 15);
    const bondInLevel = Math.floor(bondVal % 15);
    const bondPct = clampPct((bondInLevel / 15) * 100);
    const activeTab = this._getPetCardTab(pet);
    const mannersInfo = getPetMannersInfo(pet);
    const activeMischief = getActivePetMischief(pet, this.sim.time);
    const axes = mind.getPersonalityAxes ? mind.getPersonalityAxes() : [];
    const speciesTraits = getSpeciesTraitBadges(pet);
    const likes = mind.getTopLikes ? mind.getTopLikes() : [];
    const relationships = getPetRelationshipsData(this.sim, pet);
    const trickStats = getPetLearnedTrickStats(pet);
    const logs = (pet.personalLog || []).slice(0, 6);
    const ownedAccs = getPetAccessoriesCatalog().filter(
      (i) => this.sim.ownedAccessories?.has?.(i.id)
    );

    const healthToneCls = healthSum.healthPct < 55 ? 'health-low' : healthSum.healthPct < 80 ? 'health-warn' : 'health-good';
    const healthIcon = healthSum.healthPct < 55 ? '❤️‍🩹' : healthSum.healthPct < 80 ? '💛' : '💚';
    const checkupWord = healthSum.vetCheckups === 1 ? 'Kontrolle' : 'Kontrollen';
    const condMeta = healthSum.conditionMeta;
    const treatCost = condMeta?.treatCost ?? 20;
    const treatLabel = condMeta?.treatLabel || 'Behandeln';
    const checkupDue = healthSum.condition === 'checkupDue';
    const coinsNow = Math.floor(this.sim.coins || 0);

    const warningsHtml = care.warnings.length
      ? `<div class="pet-warn-strip">${care.warnings.map((w) => `
          <span class="pet-warn-pill sev-${w.severity}">${escapeHtml(w.icon)} ${escapeHtml(w.label)}</span>
        `).join('')}</div>`
      : '';

    const coreGridHtml = `
      <section class="pet-zone" aria-label="Grundversorgung">
        <div class="pet-zone-title">Grundversorgung</div>
        <div class="core-needs-grid">
          ${care.core.map((n) => `
            <div class="core-need-tile tone-${n.tone}">
              <div class="cnt-head">
                <span class="cnt-name">${n.icon} ${n.label}</span>
                <span class="cnt-val">${n.pct}%</span>
              </div>
              <div class="cnt-track"><div class="cnt-fill tone-${n.tone}" style="width:${n.pct}%"></div></div>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    const wellbeingHtml = `
      <section class="pet-zone" aria-label="Wohlbefinden">
        <div class="pet-zone-title">Wohlbefinden</div>
        <div class="wellbeing-chips">
          ${care.wellbeing.map((w) => `
            <div class="wb-chip tone-${w.tone}" title="${w.label}: ${w.pct}%">
              <div class="wb-top"><span>${w.icon}</span><span class="wb-pct">${w.pct}%</span></div>
              <div class="wb-label">${w.label}</div>
              <div class="wb-mini-bar"><div class="wb-mini-fill tone-${w.tone}" style="width:${w.pct}%"></div></div>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    let tabBodyHtml = '';
    if (activeTab === 'health') {
      tabBodyHtml = `
        <div class="pet-tab-panel">
          <section class="vet-pass-box${healthSum.isAilment ? ' has-ailment' : checkupDue ? ' checkup-due' : ''}" aria-label="Gesundheitspass von ${escapeHtml(pet.name)}">
            <div class="vet-pass-header">
              <span class="vet-pass-title">🩺 Dr. Sonnenschein · Gesundheitspass</span>
            </div>
            <div class="vet-status-row">
              <span class="vet-stat-pill ${healthToneCls}">${healthIcon} Gesundheit ${healthSum.healthPct}%</span>
              <span class="vet-stat-pill ${healthSum.vaccinated ? 'vax-yes' : 'vax-no'}">${healthSum.vaccinated ? '🛡️ Geimpft' : '💉 Impfung offen'}</span>
              <span class="vet-stat-pill checkups">📋 ${healthSum.vetCheckups} ${checkupWord}</span>
            </div>
            ${condMeta ? `
              <div class="vet-condition-banner ${healthSum.isAilment ? 'ailment' : 'checkup'}">
                <span class="vet-cond-icon">${escapeHtml(condMeta.icon)}</span>
                <span><strong>${escapeHtml(condMeta.label)}</strong>${condMeta.desc ? ` – ${escapeHtml(condMeta.desc)}` : ''}</span>
              </div>
            ` : care.isSluggish ? `
              <div class="vet-condition-banner ailment">
                <span class="vet-cond-icon">😴</span>
                <span><strong>Etwas träge</strong> – Ein Nickerchen, frisches Futter oder ein kurzer Checkup wecken neue Energie.</span>
              </div>
            ` : `
              <div class="vet-condition-banner checkup">
                <span class="vet-cond-icon">💚</span>
                <span><strong>Pudelwohl!</strong> ${escapeHtml(pet.name)} zeigt aktuell keine Beschwerden.</span>
              </div>
            `}
            <div class="vet-actions">
              ${healthSum.isAilment ? `
                <button type="button" class="vet-btn treat${coinsNow < treatCost ? ' cant-afford' : ''}" data-vet-pet="${pet.id}" data-vet-service="treat">
                  🩹 ${escapeHtml(treatLabel)} (${treatCost} ${coinIcon()})
                </button>
              ` : ''}
              ${!healthSum.vaccinated ? `
                <button type="button" class="vet-btn vaccinate${coinsNow < 25 ? ' cant-afford' : ''}" data-vet-pet="${pet.id}" data-vet-service="vaccinate">
                  💉 Impfen (25 ${coinIcon()})
                </button>
              ` : ''}
              <button type="button" class="vet-btn checkup${checkupDue ? ' due' : ''}${coinsNow < 15 ? ' cant-afford' : ''}" data-vet-pet="${pet.id}" data-vet-service="checkup">
                🩺 Kontrolle (15 ${coinIcon()})
              </button>
            </div>
          </section>
        </div>
      `;
    } else if (activeTab === 'nature') {
      tabBodyHtml = `
        <div class="pet-tab-panel">
          <div class="body-lang-box">
            <div><strong>Gerade:</strong> ${escapeHtml(pet.actionLabel || 'Erkundet das Haus')}${pet.reason ? ` · <em>${escapeHtml(pet.reason)}</em>` : ''}</div>
            <div style="margin-top:2px"><strong>Körpersprache:</strong> ${escapeHtml(pet.bodyLanguage || emo.bodyLanguage || 'Entspannte Haltung')}</div>
          </div>
          <div class="manners-box">
            <div class="manners-row">
              <span class="manners-pill ${mannersInfo.tone}">🎓 Manieren: ${mannersInfo.mannersPct}% · ${escapeHtml(mannersInfo.mannersLabel)}</span>
              ${activeMischief ? `<button type="button" class="scold-pill-btn" data-scold-pet="${pet.id}" title="${escapeHtml(activeMischief.label || 'Sanft ermahnen')}">☝️ Sanft ermahnen</button>` : ''}
            </div>
            <div class="manners-bar"><div class="manners-fill ${mannersInfo.tone}" style="width:${mannersInfo.mannersPct}%"></div></div>
          </div>
          <div class="species-traits-row" aria-label="Art-Talente">
            <span class="species-traits-label">Art</span>
            ${speciesTraits.map((trait) => `<span class="species-trait-pill">${escapeHtml(trait)}</span>`).join('')}
          </div>
          <div class="quirk-tags" style="margin:0">
            ${mind.quirks.map((qId) => {
              const qm = getQuirkMeta(qId);
              return `<span class="quirk-tag" title="${escapeHtml(qm.desc || qm.name)}">${qm.icon} ${escapeHtml(qm.name)}</span>`;
            }).join('')}
          </div>
          ${axes.length ? `
            <div class="axis-list">
              ${axes.map((ax) => `
                <div class="axis-row">
                  <span>${escapeHtml(ax.left)}</span>
                  <div class="axis-track"><div class="axis-dot" style="left:${Math.round(ax.value * 100)}%"></div></div>
                  <span>${escapeHtml(ax.right)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
          <div class="profile-meta">
            <div><strong>Vorlieben:</strong> ${likes.length ? escapeHtml(likes.join(', ')) : 'Lernt noch…'}</div>
          </div>
          <section class="friends-section" aria-label="Freundschaften im Haus">
            <div class="friends-section-head">
              <span class="friends-section-title">❤️ Freundschaften im Haus</span>
              <span class="friends-section-count">${relationships.length} ${relationships.length === 1 ? 'Mitbewohner' : 'Mitbewohner'}</span>
            </div>
            ${relationships.length ? `
              <div class="friends-list">
                ${relationships.map((r) => {
                  const otherPet = this.sim.pets.find((p) => p.id === r.otherPetId);
                  const avatarHtml = otherPet
                    ? createPetAvatarSvg(otherPet)
                    : `<span>${SPECIES[r.otherSpecies]?.icon || '🐾'}</span>`;
                  const tierColor = r.tier?.color || '#6b95b5';
                  return `
                    <div class="friend-row" style="--rel-color:${escapeHtml(tierColor)}">
                      <span class="friend-avatar">${avatarHtml}</span>
                      <div class="friend-info">
                        <div class="friend-top">
                          <strong class="friend-name">${escapeHtml(r.otherName)}</strong>
                          <span class="friend-tier-pill">${escapeHtml(r.tier?.icon || '🙂')} ${escapeHtml(r.tier?.label || 'Bekannte')}</span>
                        </div>
                        <div class="friend-bar-row">
                          <div class="friend-bar-track"><div class="friend-bar-fill" style="width:${r.pct}%"></div></div>
                          <span class="friend-pct">♥ ${r.pct}%</span>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `<div class="friends-empty">Adoptiere weitere Tiere, damit Freundschaften entstehen!</div>`}
          </section>
          ${ownedAccs.length ? `
            <div class="acc-picker-row">
              <label for="acc-select-${pet.id}">🎀 Accessoire:</label>
              <select id="acc-select-${pet.id}" class="small-pill-btn" data-acc-pet="${pet.id}" aria-label="Accessoire für ${escapeHtml(pet.name)} wählen">
                <option value="">Kein Accessoire</option>
                ${ownedAccs.map((a) => `<option value="${a.id}" ${pet.accessory === a.id ? 'selected' : ''}>${a.icon} ${escapeHtml(a.name)}</option>`).join('')}
              </select>
            </div>
          ` : ''}
        </div>
      `;
    } else {
      tabBodyHtml = `
        <div class="pet-tab-panel">
          ${pet.bio ? `<p class="pet-bio" style="margin:0 0 6px">${escapeHtml(pet.bio)}</p>` : ''}
          ${logs.length ? `
            <ul class="mini-log">
              ${logs.map((l) => {
                if (typeof l === 'string') return `<li>🐾 ${escapeHtml(l)}</li>`;
                return `<li><span>${escapeHtml(l.icon || '🐾')} ${escapeHtml(l.text || '')}</span>${l.timeStr ? `<span class="mini-log-time">${escapeHtml(l.timeStr)}</span>` : ''}</li>`;
              }).join('')}
            </ul>
          ` : `<div class="pet-empty-log">Noch keine Tagebuch-Einträge – beobachte ${escapeHtml(pet.name)} im Alltag!</div>`}
        </div>
      `;
    }

    const healthTabDot = healthSum.isAilment
      ? '<span class="ptab-dot urgent" aria-hidden="true"></span>'
      : (!healthSum.vaccinated || checkupDue ? '<span class="ptab-dot warn" aria-hidden="true"></span>' : '');

    return `
      <article class="persona-card pet-card-v2${isDrawer ? ' in-drawer' : ''}${care.hasUrgent ? ' card-urgent' : ''}" data-pet-card="${pet.id}">
        <header class="pet-v2-header">
          <div class="pet-v2-top">
            <div class="pet-head-left">
              <span class="pet-avatar-badge lg">${createPetAvatarSvg(pet)}</span>
              <div class="pet-v2-identity">
                <div class="pet-v2-name-row">
                  <h3>${escapeHtml(pet.name)}</h3>
                  <span class="mood-pill">${emo.emoji} ${escapeHtml(emo.label)}</span>
                </div>
                <div class="pet-v2-sub">
                  ${SPECIES[pet.species]?.icon || '🐾'} ${SPECIES[pet.species]?.label || pet.species} · ${ROOMS[pet.room]?.icon || ''} ${ROOMS[pet.room]?.name || pet.room}
                </div>
                <div class="pet-bond-bar-row" title="Bindung: ${Math.floor(bondVal)} ♥">
                  <span class="bond-lvl-tag">💖 Lv.${level}</span>
                  <div class="bond-track"><div class="bond-fill" style="width:${bondPct}%"></div></div>
                  <span class="bond-num">${bondInLevel}/15</span>
                </div>
              </div>
            </div>
          </div>
          ${warningsHtml}
          <div class="pet-v2-quick-actions">
            <button type="button" class="small-pill-btn primary" data-card-follow="${pet.id}"><span class="pqa-icon">👁️</span><span class="pqa-full"> Beobachten</span><span class="pqa-short"> Fokus</span></button>
            <button type="button" class="small-pill-btn pickup-btn" data-card-pickup="${pet.id}"><span class="pqa-icon">🫳</span><span class="pqa-full"> Hochnehmen</span><span class="pqa-short"> Tragen</span></button>
            <button type="button" class="small-pill-btn tricks-btn" data-card-tricks="${pet.id}" title="Trick-Schule &amp; Talent-Show öffnen"><span class="pqa-icon">🎓</span><span class="pqa-full"> Tricks${trickStats.learnedCount > 0 ? ` (${trickStats.learnedCount})` : ''}</span><span class="pqa-short"> Tricks</span></button>
            <button type="button" class="small-pill-btn${healthSum.isAilment ? ' vet-urgent-btn' : ''}" data-card-vet-tab="${pet.id}"><span class="pqa-icon">🩺</span><span class="pqa-full"> Tierarzt</span><span class="pqa-short"> Arzt</span></button>
          </div>
        </header>

        ${coreGridHtml}
        ${wellbeingHtml}

        <section class="pet-zone pet-tabs-zone">
          <div class="pet-mini-tabs" role="tablist">
            <button type="button" role="tab" class="pet-mini-tab${activeTab === 'health' ? ' active' : ''}" data-pet-tab="${pet.id}" data-tab-name="health">
              🩺 Gesundheit ${healthTabDot}
            </button>
            <button type="button" role="tab" class="pet-mini-tab${activeTab === 'nature' ? ' active' : ''}" data-pet-tab="${pet.id}" data-tab-name="nature">
              🧠 Wesen &amp; Manieren
            </button>
            <button type="button" role="tab" class="pet-mini-tab${activeTab === 'diary' ? ' active' : ''}" data-pet-tab="${pet.id}" data-tab-name="diary">
              📖 Tagebuch
            </button>
          </div>
          ${tabBodyHtml}
        </section>
      </article>
    `;
  }

  _bindPetCardEvents(container, { isDrawer = false } = {}) {
    if (!container) return;

    container.querySelectorAll('[data-card-follow]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.cardFollow;
        if (isDrawer) this.el.petDrawer.hidden = true;
        else this.closeSheet();
        this.actions.onFocusPet?.(petId);
      });
    });

    container.querySelectorAll('[data-card-pickup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.cardPickup;
        if (isDrawer) this.el.petDrawer.hidden = true;
        else this.closeSheet();
        this.actions.onPickUpPet?.(petId);
      });
    });

    container.querySelectorAll('[data-card-tricks]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.cardTricks;
        if (isDrawer) this.el.petDrawer.hidden = true;
        this.selectedPetId = petId;
        this.openSheet('tricks', petId);
      });
    });

    container.querySelectorAll('[data-card-vet-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.cardVetTab;
        this.petCardTabs.set(petId, 'health');
        if (isDrawer) {
          this.renderPetDrawer();
        } else {
          const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
        }
      });
    });

    container.querySelectorAll('[data-pet-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petTab;
        const tabName = btn.dataset.tabName;
        this.petCardTabs.set(petId, tabName);
        if (isDrawer) {
          const prevScroll = this.el.petDrawer.scrollTop;
          this.renderPetDrawer();
          this.el.petDrawer.scrollTop = prevScroll;
        } else {
          const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
        }
      });
    });

    container.querySelectorAll('[data-vet-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onVetVisit?.(btn.dataset.vetPet, btn.dataset.vetService);
      });
    });

    container.querySelectorAll('[data-scold-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onScoldPet?.(btn.dataset.scoldPet);
      });
    });

    container.querySelectorAll('[data-acc-pet]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const petId = sel.dataset.accPet;
        const pet = this.sim.pets.find((p) => p.id === petId);
        this.sim.equipAccessory(petId, sel.value || null);
        if (pet) {
          this.toast(`${pet.name} trägt jetzt ${sel.value ? SHOP_ITEMS.find((i) => i.id === sel.value)?.name : 'kein Accessoire'}!`);
        }
      });
    });
  }

  renderPetDrawer() {
    this.el.petChipRow.innerHTML = '';
    const allChip = document.createElement('button');
    allChip.type = 'button';
    allChip.className = 'pet-chip';
    allChip.textContent = '🏠 Alle';
    allChip.addEventListener('click', () => {
      this.actions.onSelectView('overview');
      this.el.petDrawer.hidden = true;
    });
    this.el.petChipRow.appendChild(allChip);

    for (const pet of this.sim.pets) {
      const care = getPetCareSummaryData(this.sim, pet);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `pet-chip${pet.id === this.selectedPetId ? ' active' : ''}${care?.hasUrgent ? ' needs-vet' : ''}`;
      const badge = care?.healthInfo?.isAilment
        ? '<span class="pet-vet-mark" title="Dr. Sonnenschein kann helfen">🩺</span>'
        : care?.hasUrgent
          ? '<span class="pet-vet-mark" title="Braucht Aufmerksamkeit">⚠️</span>'
          : '';
      chip.innerHTML = `<span class="pet-chip-avatar">${createPetAvatarSvg(pet)}</span><span>${escapeHtml(pet.name)}</span>${badge}`;
      chip.addEventListener('click', () => {
        this.selectedPetId = pet.id;
        this.renderPetDrawer();
      });
      this.el.petChipRow.appendChild(chip);
    }

    const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0];
    if (!pet) return;

    this.el.petDetail.innerHTML = `
      ${this._buildPetCardHtml(pet, { isDrawer: true })}
      <div class="drawer-footer-row">
        <button type="button" class="small-pill-btn" id="btn-all-personas" style="width:100%">🐱 Alle Tier-Karteien öffnen</button>
      </div>
    `;
    this._bindPetCardEvents(this.el.petDetail, { isDrawer: true });
    this.el.petDetail.querySelector('#btn-all-personas')?.addEventListener('click', () => {
      this.el.petDrawer.hidden = true;
      this.openSheet('pets');
    });
  }

  openModal(kind, subTab = null) {
    return this.openSheet(kind, subTab);
  }

  openSheet(kind, subTab = null) {
    this.closeRadialMenu();
    this.closeMobileMenu();
    this.stopTrickTrainer();
    this.currentModal = kind;
    this.modalSubTab = subTab;
    this.hideHoverTooltip(true);
    this.el.petDrawer.hidden = true;
    this.el.modalBackdrop.hidden = false;
    if (kind === 'jukebox') {
      this.sim.markMusicUnlocksSeen?.();
      this.sim.unseenTrackUnlocks = 0;
      this.updateMusicBadge(0);
      this.actions.onOpenJukebox?.();
    } else if (kind === 'album' && subTab === 'stickers') {
      this.clearUnseenStickers();
    }
    this.renderModalContent();
    if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
  }

  closeSheet() {
    this.currentModal = null;
    this._lastModalTabKey = null;
    this.el.modalBackdrop.hidden = true;
    if (this.activeTab !== 'play') {
      this.activeTab = 'play';
      document.querySelectorAll('.dock-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.tab === 'play');
      });
      this.el.toolBar.hidden = false;
    }
  }

  renderModalContent() {
    const kind = this.currentModal;
    this.el.modalTabs.innerHTML = '';
    this.el.modalTabs.hidden = true;

    const addTabs = (tabs) => {
      this.el.modalTabs.hidden = false;
      for (const t of tabs) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `modal-tab${this.modalSubTab === t.id ? ' active' : ''}`;
        b.textContent = t.label;
        b.addEventListener('click', () => {
          this.modalSubTab = t.id;
          if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
        });
        this.el.modalTabs.appendChild(b);
      }
    };

    if (kind === 'pets') {
      const adoptedIds = new Set(this.sim.pets.map((p) => p.id));
      const poolFromSim = typeof this.sim.getAvailableAdoptionPool === 'function'
        ? this.sim.getAvailableAdoptionPool()
        : null;
      const availableAdopt = Array.isArray(poolFromSim)
        ? poolFromSim.filter((p) => p && !adoptedIds.has(p.id))
        : ADOPTION_POOL.filter((p) => !adoptedIds.has(p.id));
      if (this.modalSubTab !== 'roster' && this.modalSubTab !== 'adopt') {
        this.modalSubTab = 'roster';
      }
      this.el.modalTitle.textContent = this.modalSubTab === 'adopt'
        ? '💛 Tierheim & Adoption'
        : `🐾 Deine Tiere (${this.sim.pets.length})`;
      addTabs([
        { id: 'roster', label: `🐾 Meine Tiere (${this.sim.pets.length})` },
        { id: 'adopt', label: `💛 Adoptieren (${availableAdopt.length})` }
      ]);
      if (this.modalSubTab === 'adopt') {
        this._renderAdoptContent(availableAdopt);
      } else {
        this.el.modalBody.innerHTML = `
          <div class="pets-roster-grid">
            ${this.sim.pets.map((pet) => this._buildPetCardHtml(pet, { isDrawer: false })).join('')}
          </div>
        `;
        this._bindPetCardEvents(this.el.modalBody, { isDrawer: false });
      }
    } else if (kind === 'tricks') {
      this._renderTricksModal(this.modalSubTab || this.selectedPetId || this.sim.pets[0]?.id);
    } else if (kind === 'progress') {
      this._renderProgressModal();
    } else if (kind === 'unlockRoom') {
      this._renderUnlockRoomModal(this.modalSubTab || this._pendingUnlockRoomId || 'loft');
    } else if (kind === 'decorate') {
      this.el.modalTitle.textContent = '🛍️ Shop & Einrichten';
      if (!this.modalSubTab) this.modalSubTab = 'furniture';
      addTabs([
        { id: 'furniture', label: '🛋️ Möbel' },
        { id: 'accessories', label: '👑 Accessoires' },
        { id: 'styles', label: '🎨 Zimmer-Stile' },
        { id: 'machines', label: '🤖 Helfer' },
        { id: 'rooms', label: '🏡 Räume' },
        { id: 'bells', label: '🔔 Glöckchen' }
      ]);

      if (this.modalSubTab === 'machines') {
        this._renderMachinesTab();
      } else if (this.modalSubTab === 'styles') {
        this._renderRoomStylesTab();
      } else if (this.modalSubTab === 'furniture') {
        const items = SHOP_ITEMS.filter((i) => i.category === 'furniture');
        const roomOrder = ['living', 'kitchen', 'garden', 'loft', 'bedroom', 'atelier'];
        const placedList = (Array.isArray(this.sim.furniture) ? [...this.sim.furniture] : []).sort((a, b) => {
          const ia = roomOrder.indexOf(a.room);
          const ib = roomOrder.indexOf(b.room);
          return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        });
        const expanded = this.placedFurnitureExpanded !== false;
        const placedRowsHtml = placedList.length
          ? `<div class="placed-furn-grid">
              ${placedList.map((furn) => {
                const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
                const roomMeta = ROOMS[furn.room];
                const roomLabel = `${roomMeta?.icon || '🏠'} ${escapeHtml(roomMeta?.name || furn.room || 'Haus')}`;
                const itemName = escapeHtml(item?.name || furn.itemId || 'Möbelstück');
                const itemIcon = item?.icon || '🛋️';
                const isBells = item?.currency === 'bells';
                const refundAmt = item
                  ? (isBells ? Math.max(1, Math.floor(item.price * 0.5)) : Math.max(10, Math.floor(item.price * 0.5)))
                  : 0;
                const refundHint = refundAmt > 0 ? ` (+${refundAmt} ${isBells ? '🔔' : '🪙'} zurück)` : '';
                return `
                  <div class="placed-furn-row">
                    <div class="placed-furn-info">
                      <span class="placed-furn-icon" aria-hidden="true">${itemIcon}</span>
                      <div class="placed-furn-meta">
                        <strong class="placed-furn-name">${itemName}</strong>
                        <span class="placed-furn-room">${roomLabel}</span>
                      </div>
                    </div>
                    <div class="placed-furn-actions">
                      <button type="button" class="placed-furn-btn move" data-move-furn="${escapeHtml(furn.uid)}" title="Im 3D-Haus an einen neuen Platz verschieben">
                        📍 Verschieben
                      </button>
                      <button type="button" class="placed-furn-btn remove" data-remove-furn="${escapeHtml(furn.uid)}" title="Möbelstück entfernen${refundHint}">
                        🗑️ Entfernen
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>`
          : `<div class="placed-furn-empty">Noch keine Möbel aufgestellt – wähle unten dein erstes Stück aus!</div>`;

        this.el.modalBody.innerHTML = `
          <section class="placed-furniture-section ${expanded ? 'is-open' : 'is-collapsed'}" aria-label="Deine aufgestellten Möbel">
            <button type="button" class="placed-furn-header" id="toggle-placed-furn" aria-expanded="${expanded ? 'true' : 'false'}">
              <span class="placed-furn-title">🏡 Deine aufgestellten Möbel <span class="placed-furn-count">(${placedList.length})</span></span>
              <span class="placed-furn-header-right">
                <span class="placed-furn-hint">Umstellen · 50 % Erstattung</span>
                <span class="placed-furn-chevron" aria-hidden="true">${expanded ? '▾' : '▸'}</span>
              </span>
            </button>
            ${expanded ? `<div class="placed-furn-body">${placedRowsHtml}</div>` : ''}
          </section>
          <div class="furn-shop-divider">
            <h3 class="furn-shop-heading">🛍️ Neue Möbel &amp; Spielzeug</h3>
            <p class="furn-shop-sub">
              Wähle ein Möbelstück oder Spielzeug und platziere es direkt im 3D-Haus oder Garten – Treppen &amp; Durchgänge bleiben dabei automatisch frei!
            </p>
          </div>
          <div class="card-grid">
            ${items.map((item) => {
              const isBells = item.currency === 'bells';
              const canAfford = isBells ? this.sim.bells >= item.price : this.sim.coins >= item.price;
              const priceLabel = isBells ? `${item.price} 🔔` : `${item.price} ${coinIcon()}`;
              return `
                <div class="shop-card">
                  <div class="shop-card-top">
                    <div class="shop-card-icon">${item.icon}</div>
                    <div>
                      <h3>${item.name}</h3>
                      <div style="font-size:0.74rem;color:#8c6438;font-weight:750">${priceLabel}</div>
                    </div>
                  </div>
                  <p>${item.desc}</p>
                  <button type="button" class="primary-btn" data-place-item="${item.id}" ${canAfford ? '' : 'disabled'}>
                    ${canAfford ? `Platzieren (${priceLabel})` : `Zu wenig (${priceLabel})`}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `;
        this.el.modalBody.querySelector('#toggle-placed-furn')?.addEventListener('click', () => {
          this.placedFurnitureExpanded = !expanded;
          const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
        });
        this.el.modalBody.querySelectorAll('[data-move-furn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const furnUid = btn.dataset.moveFurn;
            if (!furnUid) return;
            this.closeSheet();
            this.actions.onStartMoveFurniture?.(furnUid);
          });
        });
        this.el.modalBody.querySelectorAll('[data-remove-furn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const furnUid = btn.dataset.removeFurn;
            if (!furnUid) return;
            this.actions.onRemoveFurniture?.(furnUid);
          });
        });
        this.el.modalBody.querySelectorAll('[data-place-item]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const itemId = btn.dataset.placeItem;
            this.closeSheet();
            this.actions.onStartPlace(itemId);
          });
        });
      } else if (this.modalSubTab === 'accessories') {
        const items = getPetAccessoriesCatalog();
        const prog = getHouseProgressData(this.sim);
        const houseLevel = Number(prog?.level || 1);
        const targetPet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0] || null;
        if (targetPet) this.selectedPetId = targetPet.id;
        const ownedSet = this.sim.ownedAccessories instanceof Set ? this.sim.ownedAccessories : new Set();

        const petPickerHtml = this.sim.pets.length > 0
          ? `
            <div class="shop-picker-strip" role="group" aria-label="Tier zum Anprobieren wählen">
              <span class="shop-picker-label">Für:</span>
              ${this.sim.pets.map((p) => {
                const isSel = targetPet && p.id === targetPet.id;
                const wornItem = p.accessory ? items.find((a) => a.id === p.accessory) : null;
                return `
                  <button type="button" class="shop-picker-chip${isSel ? ' active' : ''}" data-acc-pet="${escapeHtml(p.id)}">
                    <span>${escapeHtml((SPECIES[p.species] || {}).icon || '🐾')}</span>
                    <span>${escapeHtml(p.name)}</span>
                    ${wornItem ? `<span class="spc-badge">${escapeHtml(wornItem.icon)}</span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          `
          : '';

        this.el.modalBody.innerHTML = `
          ${petPickerHtml}
          <p class="shop-tab-lead">
            Süße 3D-Accessoires direkt für ${escapeHtml(targetPet?.name || 'deine Tiere')}! Einmal gekauft, kannst du sie jederzeit wechseln.
          </p>
          <div class="card-grid">
            ${items.map((item) => {
              const owned = ownedSet.has(item.id);
              const isBells = item.currency === 'bells';
              const minLvl = Number(item.minHouseLevel || 1);
              const levelLocked = !owned && houseLevel < minLvl;
              const canAfford = isBells ? this.sim.bells >= item.price : this.sim.coins >= item.price;
              const priceLabel = isBells ? `${item.price} 🔔` : `${item.price} ${coinIcon()}`;
              const isWornBySelected = Boolean(owned && targetPet && targetPet.accessory === item.id);
              let actionBtnHtml = '';
              if (owned && targetPet) {
                actionBtnHtml = isWornBySelected
                  ? `<button type="button" class="primary-btn ghost-warm" data-unequip-acc="${escapeHtml(item.id)}">✓ Getragen · Absetzen</button>`
                  : `<button type="button" class="primary-btn sage" data-equip-acc="${escapeHtml(item.id)}">✨ Aufsetzen (${escapeHtml(targetPet.name)})</button>`;
              } else if (levelLocked) {
                actionBtnHtml = `<button type="button" class="primary-btn" disabled>🔒 Ab Haus-Stufe ${minLvl}</button>`;
              } else {
                actionBtnHtml = `<button type="button" class="primary-btn" data-buy-acc="${escapeHtml(item.id)}" ${canAfford ? '' : 'disabled'}>${canAfford ? `Kaufen (${priceLabel})` : `Noch zu wenig (${priceLabel})`}</button>`;
              }
              return `
                <div class="shop-card${isWornBySelected ? ' is-equipped' : ''}">
                  <div class="shop-card-top">
                    <div class="shop-card-icon acc-swatch-icon" style="--acc-color:${escapeHtml(item.color || '#e2953d')}">${escapeHtml(item.icon || '🎀')}</div>
                    <div>
                      <h3>${escapeHtml(item.name)}</h3>
                      <div style="font-size:0.74rem;color:${owned ? '#3e705a' : levelLocked ? '#8c5338' : '#8c6438'};font-weight:750">
                        ${owned ? (isWornBySelected ? 'Gerade aufgesetzt ✓' : 'Im Besitz ✓') : levelLocked ? `🔒 Ab St. ${minLvl} · ${priceLabel}` : priceLabel}
                      </div>
                    </div>
                  </div>
                  <p>${escapeHtml(item.desc || '')}</p>
                  ${actionBtnHtml}
                </div>
              `;
            }).join('')}
          </div>
        `;
        this.el.modalBody.querySelectorAll('[data-acc-pet]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.selectedPetId = btn.dataset.accPet;
            const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
            this.renderModalContent();
            if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
          });
        });
        this.el.modalBody.querySelectorAll('[data-buy-acc]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const accId = btn.dataset.buyAcc;
            const res = this.sim.buyAccessory?.(accId);
            const ok = res === true || Boolean(res && res.ok);
            if (ok) {
              const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0];
              if (pet) this.sim.equipAccessory?.(pet.id, accId);
              const meta = items.find((i) => i.id === accId);
              this.toast(`${meta?.icon || '👑'} ${meta?.name || 'Accessoire'} gehört jetzt dir!`, 'reward');
              this.refreshAll();
            } else {
              this.toast(formatFriendlyLockReason(res, 'Dieses Accessoire ist gerade noch nicht verfügbar.'));
            }
          });
        });
        this.el.modalBody.querySelectorAll('[data-equip-acc]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const accId = btn.dataset.equipAcc;
            const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0];
            if (!pet) return;
            this.sim.equipAccessory?.(pet.id, accId);
            const meta = items.find((i) => i.id === accId);
            this.toast(`${meta?.icon || '👑'} ${pet.name} trägt jetzt ${meta?.name || 'das Accessoire'}!`, 'routine');
            this.refreshAll();
          });
        });
        this.el.modalBody.querySelectorAll('[data-unequip-acc]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0];
            if (!pet) return;
            this.sim.equipAccessory?.(pet.id, null);
            this.refreshAll();
          });
        });
      } else if (this.modalSubTab === 'rooms') {
        const coinsNow = Math.floor(this.sim.coins || 0);
        const unlocked = this.sim.unlockedRooms;
        const gardenUp = this.sim.gardenUpgraded;
        const expandableRooms = [
          { id: 'kitchen', floorTag: 'Erdgeschoss · Rechts' },
          { id: 'garden', floorTag: 'Außenbereich' },
          { id: 'loft', floorTag: '1. Obergeschoss' },
          { id: 'bedroom', floorTag: '2. Stock · Links' },
          { id: 'atelier', floorTag: '2. Stock · Rechts' }
        ];
        this.el.modalBody.innerHTML = `
          <div class="card-grid">
            ${expandableRooms.map(({ id, floorTag }) => {
              const room = ROOMS[id];
              if (!room) return '';
              const isOpen = unlocked.has(id);
              const reqId = room.requiresRoom;
              const reqMet = !reqId || unlocked.has(reqId);
              const reqName = reqId ? (ROOMS[reqId]?.name || reqId) : '';
              const minHouseLevel = Number.isFinite(room.minHouseLevel) ? room.minHouseLevel : 1;
              const curHouseLevel = getHouseProgressData(this.sim).level || 1;
              const levelMet = curHouseLevel >= minHouseLevel;
              const canAfford = coinsNow >= room.unlockCost;
              const disabled = !isOpen && (!reqMet || !levelMet || !canAfford);
              const statusText = isOpen
                ? 'Freigeschaltet ✓'
                : !reqMet
                  ? `🔒 Benötigt ${reqName}`
                  : !levelMet
                    ? `🔒 Ab Haus-Stufe ${minHouseLevel}`
                    : `${room.unlockCost} ${coinIcon()}`;
              const btnLabel = isOpen
                ? `${room.icon} Raum ansehen`
                : !reqMet
                  ? `Zuerst ${reqName}`
                  : !levelMet
                    ? `🔒 Ab St. ${minHouseLevel}`
                    : `Ausbauen (${room.unlockCost} ${coinIcon()})`;
              return `
                <div class="shop-card">
                  <div class="shop-card-top">
                    <div class="shop-card-icon">${room.icon}</div>
                    <div>
                      <div class="room-floor-tag">${escapeHtml(floorTag)}</div>
                      <h3>${escapeHtml(room.name)}</h3>
                      <div style="font-size:0.75rem;color:${isOpen ? '#3e705a' : '#8c6438'};font-weight:750">${statusText}</div>
                    </div>
                  </div>
                  <p>${escapeHtml(room.description)}</p>
                  <button type="button" class="primary-btn ${isOpen ? 'sage' : ''}" data-room-unlock-btn="${id}" ${disabled ? 'disabled' : ''}>
                    ${btnLabel}
                  </button>
                </div>
              `;
            }).join('')}
            <div class="shop-card">
              <div class="shop-card-top">
                <div class="shop-card-icon">🏮</div>
                <div>
                  <div class="room-floor-tag">Sonnengarten</div>
                  <h3>${escapeHtml(GARDEN_UPGRADE.name)}</h3>
                  <div style="font-size:0.75rem;color:${gardenUp ? '#3e705a' : '#8c6438'};font-weight:750">${gardenUp ? 'Freigeschaltet ✓' : `${GARDEN_UPGRADE.cost} ${coinIcon()}`}</div>
                </div>
              </div>
              <p>${escapeHtml(GARDEN_UPGRADE.description)}</p>
              <button type="button" class="primary-btn ${gardenUp ? 'sage' : ''}" id="btn-unlock-garden" ${!gardenUp && coinsNow < GARDEN_UPGRADE.cost ? 'disabled' : ''}>
                ${gardenUp ? '🌿 Garten ansehen' : `Ausbauen (${GARDEN_UPGRADE.cost} ${coinIcon()})`}
              </button>
            </div>
          </div>
        `;
        this.el.modalBody.querySelectorAll('[data-room-unlock-btn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const roomId = btn.dataset.roomUnlockBtn;
            if (this.sim.unlockedRooms.has(roomId)) {
              this.closeSheet();
              this.actions.onSelectView(roomId);
            } else {
              const res = this.sim.unlockRoom(roomId);
              if (res?.ok) {
                this.closeSheet();
                this.actions.onSelectView(roomId);
              } else if (res?.reason === 'requires_room') {
                const reqName = ROOMS[ROOMS[roomId]?.requiresRoom]?.name || 'Dachboden';
                this.toast(`🔒 Schalte zuerst ${reqName} frei!`);
              } else if (res?.reason === 'insufficient_coins') {
                this.toast('Nicht genug Pfoten-Taler!');
              } else if (res?.reason || res?.message) {
                this.toast(formatFriendlyLockReason(res));
              }
            }
          });
        });
        this.el.modalBody.querySelector('#btn-unlock-garden').addEventListener('click', () => {
          if (gardenUp) {
            this.closeSheet();
            this.actions.onSelectView('garden');
          } else {
            const res = this.sim.unlockGardenUpgrade();
            if (res && res.ok !== false) {
              this.closeSheet();
              this.actions.onSelectView('garden');
            }
          }
        });
      } else if (this.modalSubTab === 'bells') {
        this.el.modalBody.innerHTML = `
          <div style="background:#fffbf3;border:1.5px solid #e4cfa9;border-radius:18px;padding:16px;margin-bottom:14px">
            <h3 style="margin:0 0 6px">🔔 Fair-Play Glöckchen-Konzept</h3>
            <p style="margin:0;font-size:0.83rem;color:#6f4f39;line-height:1.45">
              <strong>Pfoten-Taler (${coinIcon()})</strong> erspielst du dir komplett frei durch Pflege, Spielen, Fotos &amp; Garten-Schätze.
              <strong>Goldene Glöckchen (🔔)</strong> erhältst du als Meilenstein-Belohnung (z. B. Fotos, Adoption, Einrichtung) – später können Unterstützer sie hier optional für rein kosmetische Deko-Sets erwerben. Kein Pay-to-Win, kein Stress!
            </p>
          </div>
          <div class="card-grid">
            <div class="shop-card">
              <div class="shop-card-top"><div class="shop-card-icon">🎁</div><div><h3>Prototyp-Geschenk</h3><div style="font-size:0.75rem;color:#3e705a;font-weight:800">Kostenlos testen</div></div></div>
              <p>Hol dir 5 kostenlose Goldene Glöckchen zum Ausprobieren des Sternenkissens &amp; der Goldkrone!</p>
              <button type="button" class="primary-btn sage" id="btn-free-bells">+5 🔔 einsammeln</button>
            </div>
            <div class="shop-card">
              <div class="shop-card-top"><div class="shop-card-icon">✨</div><div><h3>Kleines Beutelchen</h3><div style="font-size:0.75rem;color:#8c6438;font-weight:750">Später im Store · 1,99 €</div></div></div>
              <p>20 Goldene Glöckchen für exklusive Raum-Themes &amp; Accessoires (Vorschau).</p>
              <button type="button" class="primary-btn" disabled>Kommt mit Mobile/Desktop-App</button>
            </div>
          </div>
        `;
        this.el.modalBody.querySelector('#btn-free-bells').addEventListener('click', () => {
          this.sim.addDemoBells(5);
          this.bumpCurrency('bells');
          this.toast('🔔 +5 Goldene Glöckchen geschenkt!', 'reward');
          this.refreshAll();
        });
      }
    } else if (kind === 'adopt') {
      this.el.modalTitle.textContent = '🐾 Tierheim & Adoption';
      const adoptedIds = new Set(this.sim.pets.map((p) => p.id));
      const poolFromSim = typeof this.sim.getAvailableAdoptionPool === 'function'
        ? this.sim.getAvailableAdoptionPool()
        : null;
      const available = Array.isArray(poolFromSim)
        ? poolFromSim.filter((p) => p && !adoptedIds.has(p.id))
        : ADOPTION_POOL.filter((p) => !adoptedIds.has(p.id));
      this._renderAdoptContent(available);
    } else if (kind === 'album') {
      const unlockedSet = this.sim.unlockedMoments || new Set();
      const unlockedCount = unlockedSet.size;
      const stickerProg = getStickerProgressData(this.sim);
      const activeQuestsCount = Array.isArray(this.sim.quests) ? this.sim.quests.length : 0;
      this.el.modalTitle.textContent = '📖 Haus-Buch · Aufgaben, Sticker & Musik';
      if (!this.modalSubTab) this.modalSubTab = window.innerWidth <= 1024 ? 'quests' : 'photos';
      if (this.modalSubTab === 'stickers') {
        this.clearUnseenStickers();
      } else if (this.modalSubTab === 'jukebox') {
        this.sim.markMusicUnlocksSeen?.();
        this.sim.unseenTrackUnlocks = 0;
        this.updateMusicBadge(0);
      }
      addTabs([
        { id: 'quests', label: `✨ Aufgaben (${activeQuestsCount})` },
        { id: 'stickers', label: `🏅 Sticker (${stickerProg.unlockedCount}/${stickerProg.totalCount})` },
        { id: 'jukebox', label: '🎵 Musik' },
        { id: 'photos', label: `📸 Fotos (${this.sim.album.length})` },
        { id: 'moments', label: `🏆 Momente (${unlockedCount}/${MOMENT_BADGES.length})` },
        { id: 'journal', label: '📖 Tagebuch' }
      ]);

      if (this.modalSubTab === 'quests') {
        this._renderQuestsTab();
      } else if (this.modalSubTab === 'jukebox') {
        this._renderJukeboxModal({ keepTitle: true });
      } else if (this.modalSubTab === 'stickers') {
        this._renderStickersTab(stickerProg);
      } else if (this.modalSubTab === 'photos') {
        if (!this.sim.album.length) {
          this.el.modalBody.innerHTML = `
            <div style="text-align:center;padding:28px 16px">
              <div style="font-size:2.6rem;margin-bottom:8px">📸</div>
              <h3 style="margin:0 0 6px">Noch keine Polaroids</h3>
              <p style="margin:0 0 14px;font-size:0.85rem;color:#7d553d">Tippe oben rechts auf das Kamera-Symbol, um süße Momente deiner Tiere festzuhalten und Pfoten-Taler zu verdienen!</p>
              <button type="button" class="primary-btn" id="btn-snap-now">Jetzt erstes Foto knipsen</button>
            </div>
          `;
          this.el.modalBody.querySelector('#btn-snap-now').addEventListener('click', () => {
            this.closeSheet();
            setTimeout(() => this.actions.onTakePhoto(), 120);
          });
        } else {
          this.el.modalBody.innerHTML = `
            <div class="polaroid-grid">
              ${this.sim.album.map((photo, idx) => {
                const tilt = ((idx % 3) - 1) * 1.4;
                return `
                  <article class="polaroid" style="--tilt:${tilt}deg">
                    <img src="${photo.dataUrl}" alt="${photo.title}">
                    <div class="polaroid-caption">${photo.title}</div>
                    <div class="polaroid-meta">
                      <span>${'⭐'.repeat(photo.stars)} · +${photo.coins}${coinIcon()}</span>
                      <span>${photo.dateStr}</span>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `;
        }
      } else if (this.modalSubTab === 'journal') {
        this.el.modalBody.innerHTML = `
          <p style="margin:0 0 12px;font-size:0.83rem;color:#7d553d">
            Live-Chronik aller spontanen, ungeskripteten Erlebnisse in deinem Haus:
          </p>
          <ul class="journal-list">
            ${this.sim.journal.map((entry) => `
              <li>
                <span style="font-size:1.15rem">${entry.icon || '🐾'}</span>
                <span>${entry.text}</span>
                <span class="journal-time">${entry.timeStr}</span>
              </li>
            `).join('')}
          </ul>
        `;
      } else {
        const pct = Math.round((unlockedCount / MOMENT_BADGES.length) * 100);
        this.el.modalBody.innerHTML = `
          <div class="moments-summary">
            <div>
              <strong>🏆 Sammelbuch der Wusel-Momente</strong>
              <div style="font-size:0.76rem;color:#7d553d;margin-top:2px">
                Entdecke besondere, ungeskriptete Momente deiner Tiere im Alltag (${unlockedCount} von ${MOMENT_BADGES.length}).
              </div>
            </div>
            <div class="moments-progress-bar" aria-label="Sammelfortschritt ${pct}%">
              <div class="moments-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="moments-grid">
            ${MOMENT_BADGES.map((badge) => {
              const unlocked = unlockedSet.has(badge.id);
              const rewardText = badge.rewardBells > 0
                ? `+${badge.rewardCoins} ${coinIcon()} · +${badge.rewardBells} 🔔`
                : `+${badge.rewardCoins} ${coinIcon()}`;
              return `
                <article class="moment-sticker ${unlocked ? 'unlocked' : 'locked'}">
                  <div class="moment-badge-circle">${unlocked ? badge.icon : '❓'}</div>
                  <div class="moment-body">
                    <div class="moment-title">${unlocked ? badge.name : '???'}</div>
                    <div class="moment-desc">${unlocked ? badge.desc : 'Geheimnisvoller Moment – beobachte deine Tiere genau!'}</div>
                    <div class="moment-footer">
                      <span class="moment-reward-pill">${rewardText}</span>
                      ${unlocked ? '<span class="moment-stamp">✓ Entdeckt</span>' : ''}
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `;
      }
    } else if (kind === 'atmosphere' || kind === 'weather') {
      this.el.modalTitle.textContent = '🌤️ Tageszeit, Wetter & Jahreszeit';
      const hh = Math.floor(this.sim.hour);
      const mm = Math.floor((this.sim.hour - hh) * 60);
      const clock = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      const seasonKey = SEASON_META[this.sim.season] ? this.sim.season : 'spring';
      const seasonMeta = SEASON_META[seasonKey];
      const seasonMode = this.sim.seasonMode === 'auto' ? 'auto' : 'manual';
      const weatherMode = this.sim.weatherMode || 'auto';
      const activeWeather = this.sim.weather || 'sunny';
      const breezeLabel = seasonKey === 'winter'
        ? '🌬️ Winterbrise'
        : seasonKey === 'autumn'
          ? '🍂 Herbstbrise'
          : seasonKey === 'summer'
            ? '🍃 Sommerbrise'
            : '🍃 Frühlingsbrise';
      const rainLabel = seasonKey === 'winter' ? '❄️ Schneefall' : '🌧️ Regen';
      const currentWeatherLabel = activeWeather === 'storm'
        ? '⛈️ Gewitter'
        : activeWeather === 'rain'
          ? rainLabel
          : activeWeather === 'breeze'
            ? breezeLabel
            : '☀️ Sonnenschein';
      const weatherDesc = activeWeather === 'storm'
        ? 'Draußen blitzt und donnert ein gemütliches Gewitter – drinnen kuscheln sich die Tiere sicher ein!'
        : seasonKey === 'winter'
          ? 'Bei Schneefall kuscheln sich müde Tiere drinnen ein – oder toben begeistert durch die Flocken im Garten.'
          : 'Bei Regen oder Gewitter suchen Tiere gemütliche Plätze drinnen; bei Sonne wuseln alle im Gras.';
      const upperLightRooms = [
        { id: 'loft', name: 'Dachboden' },
        { id: 'bedroom', name: 'Schlafzimmer' },
        { id: 'atelier', name: 'Atelier' }
      ].filter((r) => this.sim.unlockedRooms?.has(r.id));

      this.el.modalBody.innerHTML = `
        <div class="shop-card" style="margin-bottom:12px">
          <h3>🕰️ Tageszeit (aktuell ${clock} Uhr)</h3>
          <p>Deine Tiere haben echte innere Uhren: Katzen lieben die Dämmerung, Hunde den Tag und Hamster blühen abends auf.</p>
          <div class="profile-actions">
            ${[
              ['auto', '🔄 Automatisch'],
              ['morning', '🌅 Morgen'],
              ['noon', '☀️ Mittag'],
              ['dusk', '🌇 Abendrot'],
              ['night', '🌙 Sternennacht']
            ].map(([id, label]) => `
              <button type="button" class="small-pill-btn ${this.sim.timeMode === id ? 'primary' : ''}" data-time-mode="${id}">${label}</button>
            `).join('')}
          </div>
        </div>
        <div class="shop-card" style="margin-bottom:12px">
          <h3>🌦️ Wetter im Garten <span class="atmo-live-tag">${currentWeatherLabel}${weatherMode === 'auto' ? ' · Auto' : ''}</span></h3>
          <p>${weatherDesc}</p>
          <div class="profile-actions">
            ${[
              ['auto', '🔄 Automatisch'],
              ['sunny', '☀️ Sonnenschein'],
              ['breeze', breezeLabel],
              ['rain', rainLabel],
              ['storm', '⛈️ Gewitter']
            ].map(([id, label]) => {
              const isSelected = id === 'auto'
                ? weatherMode === 'auto'
                : (weatherMode !== 'auto' && activeWeather === id);
              const isAutoCurrent = id !== 'auto' && weatherMode === 'auto' && activeWeather === id;
              const extraCls = id === 'storm' ? ' storm-btn' : '';
              return `
                <button type="button" class="small-pill-btn${extraCls}${isSelected ? ' primary' : ''}${isAutoCurrent ? ' atmo-current' : ''}" data-weather="${id}">${label}</button>
              `;
            }).join('')}
          </div>
        </div>
        <div class="shop-card" style="margin-bottom:12px">
          <h3>🌸 Jahreszeit <span class="atmo-live-tag">${seasonMeta.icon} ${seasonMeta.label}${seasonMode === 'auto' ? ' · Auto' : ''}</span></h3>
          <p>Lass Frühling, Sommer, Herbst und Winter sanft automatisch weiterziehen – oder wähle deine Lieblings-Jahreszeit direkt aus!</p>
          <div class="profile-actions">
            ${[
              ['auto', '🔄 Automatisch'],
              ['spring', '🌸 Frühling'],
              ['summer', '☀️ Sommer'],
              ['autumn', '🍂 Herbst'],
              ['winter', '❄️ Winter']
            ].map(([id, label]) => {
              const isSelected = id === 'auto'
                ? seasonMode === 'auto'
                : (seasonMode !== 'auto' && seasonKey === id);
              const isAutoCurrent = id !== 'auto' && seasonMode === 'auto' && seasonKey === id;
              return `
                <button type="button" class="small-pill-btn${isSelected ? ' primary' : ''}${isAutoCurrent ? ' atmo-current' : ''}" data-season-option="${id}">${label}</button>
              `;
            }).join('')}
          </div>
        </div>
        ${upperLightRooms.length ? `
          <div class="shop-card atmo-lights-card" style="margin-bottom:12px">
            <h3>💡 Obergeschoss-Lichter</h3>
            <p>Schalte die Zimmerlampen oben bequem um – oder klicke die 3D-Lampen direkt im Raum an!</p>
            <div class="light-toggle-row">
              ${upperLightRooms.map((r) => {
                const isOn = this.sim.roomLights ? this.sim.roomLights[r.id] !== false : true;
                return `
                  <button type="button" class="small-pill-btn light-toggle-pill ${isOn ? 'is-on' : 'is-off'}" data-room-light="${r.id}" aria-pressed="${isOn ? 'true' : 'false'}">
                    <span class="ltp-bulb">${isOn ? '💡' : '🌙'}</span>
                    <span>${r.name}</span>
                    <span class="ltp-state">${isOn ? 'An' : 'Aus'}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
        <div class="shop-card">
          <h3>⚙️ Spielstand &amp; Extras</h3>
          <div class="profile-actions">
            <button type="button" class="small-pill-btn primary" id="btn-open-jukebox">🎵 Haus-Jukebox öffnen</button>
            <button type="button" class="small-pill-btn" id="btn-toggle-tv">${this.sim.tvOn ? '📺 Aquarium-TV aus' : '📺 Aquarium-TV an'}</button>
            <button type="button" class="small-pill-btn" id="btn-toggle-music">🎵 Musik an/aus</button>
            <button type="button" class="small-pill-btn fresh-story-btn" id="btn-reset-fresh-story">✨ Neues Spiel (Einzugs-Story)</button>
            <button type="button" class="small-pill-btn" id="btn-reset-save" style="color:#a83232">🔄 Neu starten</button>
          </div>
        </div>
      `;

      this.el.modalBody.querySelectorAll('[data-time-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          this.actions.onTimeChange(b.dataset.timeMode);
          this.renderModalContent();
        });
      });
      this.el.modalBody.querySelectorAll('[data-weather]').forEach((b) => {
        b.addEventListener('click', () => {
          this.actions.onWeatherChange(b.dataset.weather);
          this.renderModalContent();
        });
      });
      this.el.modalBody.querySelectorAll('[data-season-option]').forEach((b) => {
        b.addEventListener('click', () => {
          const opt = b.dataset.seasonOption;
          if (typeof this.actions.onSeasonModeChange === 'function') {
            this.actions.onSeasonModeChange(opt);
          } else if (opt === 'auto') {
            this.sim.setSeasonMode?.('auto');
          } else {
            this.sim.setSeasonMode?.('manual');
            this.sim.setSeason?.(opt);
          }
          this.renderModalContent();
        });
      });
      this.el.modalBody.querySelectorAll('[data-room-light]').forEach((b) => {
        b.addEventListener('click', () => {
          const roomId = b.dataset.roomLight;
          if (typeof this.actions.onToggleRoomLight === 'function') {
            this.actions.onToggleRoomLight(roomId);
          } else {
            this.sim.toggleRoomLight?.(roomId);
          }
          this.renderModalContent();
        });
      });
      this.el.modalBody.querySelector('#btn-open-jukebox')?.addEventListener('click', () => {
        this.openSheet('jukebox');
      });
      this.el.modalBody.querySelector('#btn-toggle-tv').addEventListener('click', () => {
        this.sim.toggleTv();
        this.renderModalContent();
      });
      this.el.modalBody.querySelector('#btn-toggle-music').addEventListener('click', () => {
        const on = this.actions.onToggleMusic();
        this.toast(on ? '🎵 Sanfte Cozy-Musik aktiviert' : '🔇 Musik pausiert');
      });
      this.el.modalBody.querySelector('#btn-reset-fresh-story')?.addEventListener('click', () => {
        if (confirm('Eine neue Einzugs-Story mit frischem Start-Tier beginnen? Dein aktueller Spielstand wird zurückgesetzt.')) {
          if (typeof this.actions.onResetFreshStory === 'function') {
            this.actions.onResetFreshStory();
          } else if (typeof this.sim.resetToFreshStory === 'function') {
            this.sim.resetToFreshStory();
            this.closeSheet();
            this.renderToolBar();
            this.refreshAll();
            this.showIntroModal();
          } else {
            this.actions.onReset();
          }
        }
      });
      this.el.modalBody.querySelector('#btn-reset-save').addEventListener('click', () => {
        if (confirm('Wirklich einen ganz neuen Spielstand beginnen?')) {
          this.actions.onReset();
        }
      });
    } else if (kind === 'jukebox') {
      this._renderJukeboxModal();
    }

    const nextModalTabKey = `${kind || ''}:${this.modalSubTab || ''}`;
    if (this._lastModalTabKey !== nextModalTabKey) {
      this._lastModalTabKey = nextModalTabKey;
      if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
    }
  }

  _renderAdoptContent(available) {
    if (!available || !available.length) {
      this.el.modalBody.innerHTML = `<p style="text-align:center;padding:30px 10px;font-size:1rem">🎉 Alle Tiere aus dem Tierheim haben bereits ein liebevolles Zuhause bei dir gefunden!</p>`;
      return;
    }
    const prog = getHouseProgressData(this.sim);
    const houseLevel = Number(prog?.level || 1);
    this.el.modalBody.innerHTML = `
      <p class="shop-tab-lead">
        Jedes Tier hat eine eigene Persönlichkeit und echte Marotten. Adoptiere neue Freunde für noch mehr Wusel-Spaß!
      </p>
      <div class="card-grid">
        ${available.map((pet) => {
          const sp = SPECIES[pet.species] || { label: pet.species || 'Tier', icon: '🐾' };
          const petCost = Number(pet.cost ?? 95);
          const minLvl = Number(pet.minHouseLevel || 1);
          const levelLocked = houseLevel < minLvl;
          const canAfford = this.sim.coins >= petCost;
          const petQuirks = Array.isArray(pet.quirks) ? pet.quirks : [];
          return `
            <div class="shop-card">
              <div class="shop-card-top">
                <div class="pet-avatar-badge lg" style="border-color:${escapeHtml(pet.coat || '#d8be9e')}">${createPetAvatarSvg(pet)}</div>
                <div>
                  <h3>${escapeHtml(pet.name)}</h3>
                  <div style="font-size:0.74rem;color:#7d553d;font-weight:700">
                    ${escapeHtml(sp.label)} · ${petCost} ${coinIcon()}${levelLocked ? ` · 🔒 St. ${minLvl}` : ''}
                  </div>
                </div>
              </div>
              <div class="species-signature-pill species-${escapeHtml(pet.species)}">${escapeHtml(getSpeciesAdoptSignature(pet.species))}</div>
              <div class="quirk-tags" style="margin:2px 0">
                ${petQuirks.map((qId) => {
                  const qm = getQuirkMeta(qId);
                  return `<span class="quirk-tag">${qm.icon} ${escapeHtml(qm.name)}</span>`;
                }).join('')}
              </div>
              <p>${escapeHtml(pet.bio || pet.perk || '')}</p>
              <button type="button" class="primary-btn" data-adopt-id="${escapeHtml(pet.id)}" ${(!levelLocked && canAfford) ? '' : 'disabled'}>
                ${levelLocked
                  ? `🔒 Ab Haus-Stufe ${minLvl}`
                  : canAfford
                    ? `Adoptieren (${petCost} ${coinIcon()})`
                    : `Noch ${petCost - Math.floor(this.sim.coins)} ${coinIcon()} nötig`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    this.el.modalBody.querySelectorAll('[data-adopt-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = this.sim.adoptPet?.(btn.dataset.adoptId);
        const adoptedPet = res && res.id ? res : (res?.pet || null);
        if (adoptedPet) {
          this.closeSheet();
          this.actions.onFocusPet?.(adoptedPet.id);
        } else if (res && res.ok === false) {
          this.toast(formatFriendlyLockReason(res, 'Adoption gerade noch nicht möglich.'));
        }
      });
    });
  }

  _renderRoomStylesTab() {
    const styles = getRoomStylesCatalog();
    const unlocked = this.sim.unlockedRooms instanceof Set ? this.sim.unlockedRooms : new Set(['living']);
    const styleableRooms = ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'].filter((id) => unlocked.has(id) && ROOMS[id]);
    if (!styleableRooms.length) styleableRooms.push('living');
    if (!styleableRooms.includes(this._selectedStyleRoomId)) {
      this._selectedStyleRoomId = styleableRooms.includes(this._currentViewId)
        ? this._currentViewId
        : styleableRooms[0];
    }
    const targetRoomId = this._selectedStyleRoomId;
    const targetRoom = ROOMS[targetRoomId] || { name: 'Wohnzimmer', icon: '🛋️' };
    const ownedStyles = this.sim.ownedRoomStyles instanceof Set ? this.sim.ownedRoomStyles : new Set(['classic']);
    const activeStyleId = this.sim.roomStyles?.[targetRoomId] || 'classic';

    const roomPickerHtml = `
      <div class="shop-picker-strip" role="group" aria-label="Zimmer für Stil wählen">
        <span class="shop-picker-label">Zimmer:</span>
        ${styleableRooms.map((rId) => {
          const r = ROOMS[rId];
          const isSel = rId === targetRoomId;
          return `
            <button type="button" class="shop-picker-chip${isSel ? ' active' : ''}" data-style-room="${escapeHtml(rId)}">
              <span>${escapeHtml(r?.icon || '🏠')}</span>
              <span>${escapeHtml(r?.name || rId)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.innerHTML = `
      ${roomPickerHtml}
      <p class="shop-tab-lead">
        Verwandle <strong>${escapeHtml(targetRoom.name)}</strong> mit liebevollen Tapeten &amp; Bodenfarben – einmal freigeschaltet, gilt jeder Stil für alle Zimmer!
      </p>
      <div class="card-grid">
        ${styles.map((st) => {
          const isFree = Number(st.price || 0) <= 0;
          const owned = isFree || ownedStyles.has(st.id);
          const isActive = activeStyleId === st.id;
          const isBells = st.currency === 'bells';
          const canAfford = isBells ? this.sim.bells >= st.price : this.sim.coins >= st.price;
          const priceLabel = isFree ? 'Standard ✓' : (isBells ? `${st.price} 🔔` : `${st.price} ${coinIcon()}`);
          let btnHtml = '';
          if (owned) {
            btnHtml = isActive
              ? `<button type="button" class="primary-btn ghost-warm" disabled>✓ Aktiv in ${escapeHtml(targetRoom.name)}</button>`
              : `<button type="button" class="primary-btn sage" data-apply-style="${escapeHtml(st.id)}">🎨 Auf ${escapeHtml(targetRoom.name)} anwenden</button>`;
          } else {
            btnHtml = `<button type="button" class="primary-btn" data-buy-style="${escapeHtml(st.id)}" ${canAfford ? '' : 'disabled'}>${canAfford ? `Kaufen (${priceLabel})` : `Noch zu wenig (${priceLabel})`}</button>`;
          }
          return `
            <div class="shop-card${isActive ? ' is-equipped' : ''}">
              <div class="shop-card-top">
                <div class="room-style-swatch" aria-hidden="true">
                  <span class="rss-wall" style="background:${escapeHtml(st.wallHex || '#f4ead8')}"></span>
                  <span class="rss-accent" style="background:${escapeHtml(st.accentHex || '#d6b084')}"></span>
                  <span class="rss-floor" style="background:${escapeHtml(st.floorHex || '#c99b6d')}"></span>
                  <span class="rss-icon">${escapeHtml(st.icon || '🎨')}</span>
                </div>
                <div>
                  <h3>${escapeHtml(st.name)}</h3>
                  <div style="font-size:0.74rem;color:${owned ? '#3e705a' : '#8c6438'};font-weight:750">
                    ${isActive ? 'Aktiv ✓' : owned ? 'Im Besitz ✓' : priceLabel}
                  </div>
                </div>
              </div>
              <p>${escapeHtml(st.desc || '')}</p>
              ${btnHtml}
            </div>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-style-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._selectedStyleRoomId = btn.dataset.styleRoom;
        const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
        this.renderModalContent();
        if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
      });
    });

    this.el.modalBody.querySelectorAll('[data-buy-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const styleId = btn.dataset.buyStyle;
        const res = this.sim.buyRoomStyle?.(styleId);
        const ok = res === true || Boolean(res && res.ok);
        if (ok) {
          this.sim.applyRoomStyle?.(targetRoomId, styleId);
          const meta = styles.find((s) => s.id === styleId);
          this.toast(`${meta?.icon || '🎨'} Stil „${meta?.name || styleId}“ für ${targetRoom.name} aktiviert!`, 'reward');
          this.actions.onSelectView?.(targetRoomId);
          this.refreshAll();
        } else {
          this.toast(formatFriendlyLockReason(res, 'Dieser Zimmer-Stil ist gerade noch nicht verfügbar.'));
        }
      });
    });

    this.el.modalBody.querySelectorAll('[data-apply-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const styleId = btn.dataset.applyStyle;
        const res = this.sim.applyRoomStyle?.(targetRoomId, styleId);
        if (res && res.ok === false) {
          this.toast(formatFriendlyLockReason(res));
          return;
        }
        const meta = styles.find((s) => s.id === styleId);
        this.toast(`${meta?.icon || '🎨'} ${targetRoom.name} strahlt jetzt im Stil „${meta?.name || styleId}“!`, 'routine');
        this.actions.onSelectView?.(targetRoomId);
        this.refreshAll();
      });
    });
  }

  _renderQuestsTab() {
    const prog = getHouseProgressData(this.sim);
    const journey = getStoryChaptersData(this.sim);
    const curCh = journey.currentChapter;
    const quests = Array.isArray(this.sim.quests) ? this.sim.quests : [];

    this.el.modalBody.innerHTML = `
      <section class="book-level-banner">
        <div class="blb-left">
          <span class="blb-icon">${escapeHtml(prog.icon || '🏡')}</span>
          <div>
            <strong>Haus-Stufe ${prog.level} · ${escapeHtml(prog.title)}</strong>
            <div class="blb-sub">${prog.levelPct}% bis zur nächsten Stufe${prog.nextMilestone?.title ? ` · Ziel: ${escapeHtml(prog.nextMilestone.title)}` : ''}</div>
          </div>
        </div>
        <button type="button" class="small-pill-btn" id="book-open-progress">🗺️ Reise</button>
      </section>

      ${curCh ? `
        <section class="book-chapter-box">
          <div class="bcb-head">
            <span>${escapeHtml(curCh.icon || '📖')} <strong>Kapitel ${curCh.num}: ${escapeHtml(curCh.title)}</strong></span>
            <span class="bcb-pct">${curCh.doneCount}/${curCh.totalTasks || 1}</span>
          </div>
          <ul class="bcb-tasks">
            ${(curCh.tasks || []).map((t) => `
              <li class="${t.done ? 'done' : ''}">
                <span>${t.done ? '✅' : '○'}</span>
                <span>${escapeHtml(t.label)}</span>
                ${t.progressText ? `<span class="bcb-task-prog">${escapeHtml(t.progressText)}</span>` : ''}
              </li>
            `).join('')}
          </ul>
        </section>
      ` : ''}

      <h3 class="book-section-heading">✨ Aktuelle Wusel-Wünsche</h3>
      <div class="book-quests-list">
        ${quests.length ? quests.map((q) => {
          const pct = Math.min(100, Math.round(((q.progress || 0) / Math.max(1, q.target || 1)) * 100));
          const reward = q.rewardBells > 0
            ? `+${q.rewardCoins} ${coinIcon()} · +${q.rewardBells} 🔔`
            : `+${q.rewardCoins} ${coinIcon()}`;
          return `
            <div class="book-quest-card">
              <div class="bqc-top">
                <span class="bqc-icon">${escapeHtml(q.icon || '✨')}</span>
                <div class="bqc-meta">
                  <strong>${escapeHtml(q.title || 'Wunsch')}</strong>
                  <div class="bqc-hint">${escapeHtml(this._getQuestHint(q) || '')}</div>
                </div>
                <span class="bqc-reward">${reward}</span>
              </div>
              <div class="bqc-bar-row">
                <div class="bqc-track"><div class="bqc-fill" style="width:${pct}%"></div></div>
                <span class="bqc-count">${Math.min(q.progress || 0, q.target || 1)}/${q.target || 1}</span>
              </div>
            </div>
          `;
        }).join('') : `<p class="shop-tab-lead">Gerade sind alle Wusel-Wünsche erfüllt – genieße die Ruhe mit deinen Tieren!</p>`}
      </div>
    `;

    this.el.modalBody.querySelector('#book-open-progress')?.addEventListener('click', () => {
      this.openSheet('progress');
    });
  }

  _renderStickersTab(stickerProgOverride = null) {
    const prog = stickerProgOverride || getStickerProgressData(this.sim);
    const total = Math.max(1, prog.totalCount || 18);
    const unlocked = Math.max(0, prog.unlockedCount || 0);
    const pct = clampPct((unlocked / total) * 100);
    const byCategory = new Map();
    for (const cat of STICKER_CATEGORIES) byCategory.set(cat.id, []);
    for (const item of prog.items || []) {
      const key = byCategory.has(item.category) ? item.category : 'world';
      byCategory.get(key).push(item);
    }

    this.el.modalBody.innerHTML = `
      <section class="stickers-hero">
        <div class="sh-top">
          <div class="sh-medal" aria-hidden="true">🏅</div>
          <div class="sh-copy">
            <h3>Entdecker-Stickeralbum</h3>
            <p>Sammle alle 18 liebevollen Sticker durch Tricks, Freundschaften, Haus-Ausbau, Pflege &amp; Welt-Überraschungen!</p>
          </div>
          <div class="sh-counter">
            <strong>${unlocked}</strong><span>/ ${total}</span>
          </div>
        </div>
        <div class="sh-bar" aria-label="Sticker-Fortschritt ${pct}%">
          <div class="sh-bar-fill" style="width:${pct}%"></div>
        </div>
      </section>

      <div class="sticker-categories">
        ${STICKER_CATEGORIES.map((cat) => {
          const items = byCategory.get(cat.id) || [];
          if (!items.length) return '';
          const catUnlocked = items.filter((i) => i.unlocked).length;
          return `
            <section class="sticker-cat-block">
              <header class="sticker-cat-head">
                <h4>${cat.icon} ${escapeHtml(cat.label)}</h4>
                <span class="sticker-cat-count">${catUnlocked} / ${items.length}</span>
              </header>
              <div class="sticker-wall-grid">
                ${items.map((s) => {
                  const rewardParts = [];
                  if ((s.rewardCoins || 0) > 0) rewardParts.push(`+${s.rewardCoins} ${coinIcon()}`);
                  if ((s.rewardBells || 0) > 0) rewardParts.push(`+${s.rewardBells} 🔔`);
                  const rewardHtml = rewardParts.join(' · ');
                  return `
                    <article class="sticker-tile ${s.unlocked ? 'unlocked' : 'locked'}">
                      <div class="st-badge-wrap">
                        <div class="st-badge">${escapeHtml(s.icon || '🏅')}</div>
                        ${s.unlocked ? '<span class="st-check" aria-label="Gesammelt">✓</span>' : '<span class="st-lock" aria-hidden="true">🔒</span>'}
                      </div>
                      <div class="st-title">${escapeHtml(s.title)}</div>
                      <div class="st-hint">${escapeHtml(s.hint)}</div>
                      <div class="st-footer">
                        ${rewardHtml ? `<span class="st-reward">${rewardHtml}</span>` : ''}
                        ${s.unlocked ? '<span class="st-stamp">✓ Gesammelt</span>' : '<span class="st-goal-tag">Rätsel-Ziel</span>'}
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            </section>
          `;
        }).join('')}
      </div>
    `;
  }

  _renderTricksModal(petId) {
    const pet = this.sim.pets.find((p) => p.id === petId) || this.sim.pets[0];
    if (!pet) return;
    this.selectedPetId = pet.id;
    this.modalSubTab = pet.id;
    this.el.modalTitle.textContent = `🎓 Trick-Schule & Talent-Show · ${pet.name}`;

    const stats = getPetLearnedTrickStats(pet);
    const catalog = Array.isArray(TRICKS) ? TRICKS : [];
    const showRes = this._lastTalentShowResult && this._lastTalentShowResult.petId === pet.id
      ? this._lastTalentShowResult
      : null;

    const juryHtml = showRes ? (() => {
      const stars = Math.max(1, Math.min(5, Math.round(Number(showRes.stars) || 1)));
      const juryItems = Array.isArray(showRes.jury) && showRes.jury.length
        ? showRes.jury.slice(0, 3)
        : [
            { icon: '👵', name: 'Bäckerin Clara', quote: 'Einfach zuckersüß präsentiert!' },
            { icon: '📮', name: 'Opa Emil', quote: 'Da staunt die ganze Schnurr-Allee!' },
            { icon: '🩺', name: 'Dr. Sonnenschein', quote: 'Topfit, elegant und voller Freude!' }
          ];
      const bestName = typeof showRes.bestTrick === 'string'
        ? (catalog.find((t) => t.id === showRes.bestTrick)?.name || showRes.bestTrick)
        : (showRes.bestTrick?.name || stats.bestTrick?.name || 'Bühnen-Charme');
      const rewardParts = [];
      if ((showRes.coins || 0) > 0) rewardParts.push(`+${showRes.coins} ${coinIcon()}`);
      if ((showRes.bells || 0) > 0) rewardParts.push(`+${showRes.bells} 🔔`);
      return `
        <section class="talent-result-card" aria-live="polite">
          <div class="trc-head">
            <div class="trc-stars" aria-label="${stars} von 5 Sternen">${'★'.repeat(stars)}<span class="trc-stars-empty">${'☆'.repeat(5 - stars)}</span></div>
            <div class="trc-title">🏆 ${escapeHtml(pet.name)} holt ${stars} ${stars === 1 ? 'Stern' : 'Sterne'} bei der Talent-Show!</div>
            <button type="button" class="close-btn trc-close" id="btn-close-talent-result" aria-label="Ergebnis schließen">✕</button>
          </div>
          <div class="trc-meta">
            <span class="trc-pill">🌟 Highlight: ${escapeHtml(bestName)}</span>
            ${rewardParts.length ? `<span class="trc-pill reward">🎉 Gewinn: ${rewardParts.join(' · ')}</span>` : ''}
          </div>
          <div class="trc-jury-grid">
            ${juryItems.map((j, idx) => {
              if (typeof j === 'string') {
                return `<div class="trc-jury-item"><span class="trc-j-icon">${['👵', '📮', '🩺'][idx % 3]}</span><span class="trc-j-quote">„${escapeHtml(j)}“</span></div>`;
              }
              const jIcon = j.icon || j.emoji || ['👵', '📮', '🩺'][idx % 3];
              const jName = j.name || j.judge || `Jury ${idx + 1}`;
              const jQuote = j.quote || j.comment || j.text || 'Wunderbarer Auftritt!';
              const jScore = typeof j.score === 'number' ? `<span class="trc-j-score">${j.score}/10</span>` : '';
              return `
                <div class="trc-jury-item">
                  <div class="trc-j-head">
                    <span>${escapeHtml(jIcon)} <strong>${escapeHtml(jName)}</strong></span>
                    ${jScore}
                  </div>
                  <div class="trc-j-quote">„${escapeHtml(jQuote)}“</div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `;
    })() : '';

    this.el.modalBody.innerHTML = `
      ${this.sim.pets.length > 1 ? `
        <div class="tricks-pet-switcher" role="tablist" aria-label="Tier für Trick-Schule wählen">
          ${this.sim.pets.map((p) => {
            const pStats = getPetLearnedTrickStats(p);
            return `
              <button type="button" class="pet-chip${p.id === pet.id ? ' active' : ''}" data-tricks-pet="${p.id}">
                <span class="pet-chip-avatar">${createPetAvatarSvg(p)}</span>
                <span>${escapeHtml(p.name)}</span>
                <span class="tps-count">${pStats.learnedCount}/${pStats.totalCount}</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : ''}

      <section class="talent-show-banner">
        <div class="tsb-left">
          <div class="pet-avatar-badge lg">${createPetAvatarSvg(pet)}</div>
          <div class="tsb-info">
            <div class="tsb-eyebrow">🏆 Nachbarschafts-Talent-Show</div>
            <h3 class="tsb-title">${escapeHtml(pet.name)} auf der großen Bühne!</h3>
            <div class="tsb-stats">
              <span class="tsb-pill">🎓 ${stats.learnedCount}/${stats.totalCount} Tricks gelernt</span>
              <span class="tsb-pill">⭐ ${stats.totalStars}/${stats.maxStars} Meister-Sterne</span>
              <span class="tsb-pill est">Prognose: ${'★'.repeat(stats.estStars)}${'☆'.repeat(5 - stats.estStars)}</span>
            </div>
          </div>
        </div>
        <button type="button" class="talent-show-cta" id="btn-enter-talent-show">
          🏆 Bei Talent-Show auftreten!
        </button>
      </section>

      ${juryHtml}

      <div class="tricks-section-head">
        <h3>🎯 Tricks trainieren &amp; meistern</h3>
        <span>Tippe auf „Trainieren“ für das 3-Takt-Leckerli-Timing live im 3D-Raum!</span>
      </div>

      <div class="tricks-grid">
        ${catalog.map((trick) => {
          const prog = getPetTrickProgress(pet, trick.id);
          const learned = prog.level >= 1;
          const isMastered = prog.level >= 3;
          const diffLabel = trick.difficulty === 1 ? 'Leicht' : trick.difficulty === 2 ? 'Mittel' : 'Profi';
          const levelBadge = isMastered
            ? '🌟 Meister!'
            : learned
              ? `Stufe ${prog.level}/3`
              : 'Neu lernen';
          return `
            <article class="trick-card${learned ? ' learned' : ''}${isMastered ? ' mastered' : ''}">
              <div class="tc-top">
                <div class="tc-icon">${escapeHtml(trick.icon)}</div>
                <div class="tc-head-copy">
                  <div class="tc-title-row">
                    <h4>${escapeHtml(trick.name)}</h4>
                    <span class="tc-diff diff-${trick.difficulty}">${diffLabel}</span>
                  </div>
                  <div class="tc-stars-row">
                    <span class="tc-stars" aria-label="Stufe ${prog.level} von 3">${formatMasteryStars(prog.level, 3)}</span>
                    <span class="tc-level-tag">${levelBadge}</span>
                    ${prog.count > 0 ? `<span class="tc-count">${prog.count}× geübt</span>` : ''}
                  </div>
                </div>
              </div>
              <p class="tc-desc">${escapeHtml(trick.desc)}</p>
              <div class="tc-note">💡 ${escapeHtml(trick.speciesNote)}</div>
              <div class="tc-actions">
                ${learned ? `
                  <button type="button" class="small-pill-btn tc-perform-btn" data-perform-trick="${trick.id}">
                    ▶ Vorführen
                  </button>
                ` : ''}
                <button type="button" class="primary-btn tc-train-btn" data-train-trick="${trick.id}">
                  🎯 ${isMastered ? 'Weiter üben' : 'Trainieren'}
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-tricks-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.modalSubTab = btn.dataset.tricksPet;
        this._renderTricksModal(btn.dataset.tricksPet);
        if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
      });
    });

    this.el.modalBody.querySelector('#btn-close-talent-result')?.addEventListener('click', () => {
      this._lastTalentShowResult = null;
      this._renderTricksModal(pet.id);
    });

    this.el.modalBody.querySelector('#btn-enter-talent-show')?.addEventListener('click', () => {
      const res = this.actions.onEnterTalentShow?.(pet.id);
      if (res?.ok) {
        this._lastTalentShowResult = { petId: pet.id, ...res };
        this._renderTricksModal(pet.id);
      }
    });

    this.el.modalBody.querySelectorAll('[data-perform-trick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trickId = btn.dataset.performTrick;
        this.closeSheet();
        this.actions.onFocusPet?.(pet.id);
        this.actions.onPerformTrick?.(pet.id, trickId);
      });
    });

    this.el.modalBody.querySelectorAll('[data-train-trick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trickId = btn.dataset.trainTrick;
        this.startTrickTrainer(pet.id, trickId);
      });
    });
  }

  startTrickTrainer(petId, trickId) {
    const pet = this.sim.pets.find((p) => p.id === petId);
    const trick = (Array.isArray(TRICKS) ? TRICKS : []).find((t) => t.id === trickId);
    const overlay = this.el.trickTrainerOverlay;
    if (!pet || !trick || !overlay) return;

    this.stopTrickTrainer();
    this.closeSheet();
    this.el.petDrawer.hidden = true;
    this.hideHoverTooltip(true);
    this.actions.onFocusPet?.(pet.id);

    const diff = Number(trick.difficulty) || 1;
    const perfectHalf = diff === 1 ? 0.13 : diff === 2 ? 0.11 : 0.09;
    const goodHalf = diff === 1 ? 0.24 : diff === 2 ? 0.21 : 0.18;
    const speed = diff === 1 ? 0.92 : diff === 2 ? 1.15 : 1.38;

    this._trickTrainer = {
      petId: pet.id,
      trickId: trick.id,
      trick,
      petName: pet.name,
      round: 0,
      maxRounds: 3,
      hits: 0,
      results: [], // 'perfect' | 'good' | 'miss'
      phase: Math.random() * Math.PI * 2,
      pos: 0.15,
      speed,
      perfectHalf,
      goodHalf,
      pausedUntil: 0,
      finished: false,
      lastTime: performance.now(),
      rafId: null,
      autoCloseTimer: null
    };

    if (this.el.toolBar) this.el.toolBar.hidden = true;
    if (this.el.focusBanner) this.el.focusBanner.hidden = true;

    const perfLeft = Math.round((0.5 - perfectHalf) * 100);
    const perfWidth = Math.round(perfectHalf * 2 * 100);
    const goodLeft = Math.round((0.5 - goodHalf) * 100);
    const goodWidth = Math.round(goodHalf * 2 * 100);

    overlay.innerHTML = `
      <div class="tt-card">
        <div class="tt-head">
          <div class="tt-pet-wrap">
            <span class="pet-chip-avatar">${createPetAvatarSvg(pet)}</span>
            <div>
              <div class="tt-eyebrow">🎓 Trick-Training live</div>
              <div class="tt-title">${escapeHtml(pet.name)} übt „${escapeHtml(trick.icon)} ${escapeHtml(trick.name)}“</div>
            </div>
          </div>
          <div class="tt-head-right">
            <div class="tt-rounds" id="tt-rounds" aria-label="3 Durchgänge">
              <span class="tt-pip active" data-pip="0">1</span>
              <span class="tt-pip" data-pip="1">2</span>
              <span class="tt-pip" data-pip="2">3</span>
            </div>
            <button type="button" class="close-btn tt-close" id="tt-cancel-btn" aria-label="Training beenden">✕</button>
          </div>
        </div>

        <div class="tt-bar-area">
          <div class="tt-feedback" id="tt-feedback" aria-live="polite">Triff die goldene Mitte!</div>
          <div class="tt-track" id="tt-track">
            <div class="tt-zone-good" style="left:${goodLeft}%;width:${goodWidth}%"></div>
            <div class="tt-zone-perfect" style="left:${perfLeft}%;width:${perfWidth}%"></div>
            <div class="tt-center-line"></div>
            <div class="tt-marker" id="tt-marker" style="left:50%">🐾</div>
          </div>
        </div>

        <div class="tt-footer" id="tt-footer">
          <button type="button" class="tt-throw-btn" id="tt-throw-btn">
            🍤 Leckerli werfen! <span class="tt-kbd">(Leertaste)</span>
          </button>
        </div>
      </div>
    `;
    overlay.hidden = false;

    overlay.querySelector('#tt-cancel-btn')?.addEventListener('click', () => {
      this.stopTrickTrainer();
    });
    overlay.querySelector('#tt-throw-btn')?.addEventListener('click', () => {
      this._handleTrickTrainerThrow();
    });

    this._trickTrainer.rafId = requestAnimationFrame((now) => this._tickTrickTrainer(now));
  }

  _tickTrickTrainer(now) {
    const tr = this._trickTrainer;
    if (!tr || tr.finished) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - tr.lastTime) / 1000));
    tr.lastTime = now;

    if (now >= tr.pausedUntil) {
      tr.phase += dt * tr.speed * Math.PI;
      // Sanfte Hin- und Herbewegung zwischen 0.06 und 0.94
      tr.pos = 0.5 + 0.44 * Math.sin(tr.phase);
      const marker = this.el.trickTrainerOverlay?.querySelector('#tt-marker');
      if (marker) {
        marker.style.left = `${(tr.pos * 100).toFixed(2)}%`;
        const dist = Math.abs(tr.pos - 0.5);
        marker.classList.toggle('in-sweet', dist <= tr.perfectHalf);
      }
    }
    tr.rafId = requestAnimationFrame((t) => this._tickTrickTrainer(t));
  }

  _handleTrickTrainerThrow() {
    const tr = this._trickTrainer;
    if (!tr || tr.finished) return;
    const now = performance.now();
    if (now < tr.pausedUntil) return;

    const dist = Math.abs(tr.pos - 0.5);
    let quality = 'miss';
    let feedbackText = '😅 Knapp!';
    if (dist <= tr.perfectHalf) {
      quality = 'perfect';
      feedbackText = '✨ Perfekt!';
      tr.hits++;
    } else if (dist <= tr.goodHalf) {
      quality = 'good';
      feedbackText = '👍 Gut!';
      tr.hits++;
    }
    tr.results.push(quality);

    const overlay = this.el.trickTrainerOverlay;
    const fbEl = overlay?.querySelector('#tt-feedback');
    if (fbEl) {
      fbEl.textContent = feedbackText;
      fbEl.className = `tt-feedback pop-${quality}`;
    }
    const pip = overlay?.querySelector(`[data-pip="${tr.round}"]`);
    if (pip) {
      pip.classList.remove('active');
      pip.classList.add(`res-${quality}`);
      pip.textContent = quality === 'perfect' ? '★' : quality === 'good' ? '✓' : '·';
    }
    const marker = overlay?.querySelector('#tt-marker');
    if (marker) {
      marker.classList.remove('pulse-hit');
      void marker.offsetWidth;
      marker.classList.add('pulse-hit');
    }

    this.actions.onTrickTrainerHit?.(tr.petId, quality, tr.round + 1, tr.maxRounds);

    tr.round++;
    if (tr.round >= tr.maxRounds) {
      this._finishTrickTrainer();
    } else {
      const nextPip = overlay?.querySelector(`[data-pip="${tr.round}"]`);
      if (nextPip) nextPip.classList.add('active');
      tr.pausedUntil = now + 520;
    }
  }

  _finishTrickTrainer() {
    const tr = this._trickTrainer;
    if (!tr || tr.finished) return;
    tr.finished = true;
    if (tr.rafId) {
      cancelAnimationFrame(tr.rafId);
      tr.rafId = null;
    }

    const res = this.actions.onCompleteTrickTraining?.(tr.petId, tr.trickId, tr.hits, tr.maxRounds) || null;
    const overlay = this.el.trickTrainerOverlay;
    if (!overlay) return;

    const pet = this.sim.pets.find((p) => p.id === tr.petId);
    const level = res?.level ?? getPetTrickProgress(pet, tr.trickId).level;
    const coins = Number(res?.coins) || 0;
    const headline = tr.hits === 3
      ? `🌟 Perfektes Training! (${tr.hits}/3)`
      : tr.hits >= 1
        ? `🎉 Toll geübt! (${tr.hits}/3 Treffer)`
        : `💛 Guter Versuch – beim nächsten Mal klappt’s!`;
    const subParts = [];
    if (level > 0) subParts.push(`${tr.trick.name}: ${formatMasteryStars(level, 3)}`);
    if (res?.isNew) subParts.push('Neu gelernt!');
    else if (res?.leveledUp) subParts.push(`Aufgestiegen auf Stufe ${level}!`);
    if (coins > 0) subParts.push(`+${coins} ${coinIcon()}`);

    const fbEl = overlay.querySelector('#tt-feedback');
    if (fbEl) {
      fbEl.innerHTML = `${escapeHtml(headline)}${subParts.length ? `<span class="tt-sub-result"> · ${subParts.join(' · ')}</span>` : ''}`;
      fbEl.className = `tt-feedback pop-${tr.hits >= 2 ? 'perfect' : tr.hits >= 1 ? 'good' : 'miss'}`;
    }

    const footer = overlay.querySelector('#tt-footer');
    if (footer) {
      footer.innerHTML = `
        <div class="tt-done-actions">
          <button type="button" class="small-pill-btn" id="tt-back-school">🎓 Zur Trick-Schule</button>
          <button type="button" class="primary-btn" id="tt-done-btn">✓ Fertig</button>
        </div>
      `;
      footer.querySelector('#tt-back-school')?.addEventListener('click', () => {
        const pid = tr.petId;
        this.stopTrickTrainer();
        this.openSheet('tricks', pid);
      });
      footer.querySelector('#tt-done-btn')?.addEventListener('click', () => {
        this.stopTrickTrainer();
      });
    }

    tr.autoCloseTimer = setTimeout(() => {
      if (this._trickTrainer === tr) {
        this.stopTrickTrainer();
      }
    }, 4500);
  }

  stopTrickTrainer() {
    const tr = this._trickTrainer;
    if (tr) {
      if (tr.rafId) cancelAnimationFrame(tr.rafId);
      if (tr.autoCloseTimer) clearTimeout(tr.autoCloseTimer);
      this._trickTrainer = null;
    }
    if (this.el.trickTrainerOverlay) {
      this.el.trickTrainerOverlay.hidden = true;
      this.el.trickTrainerOverlay.innerHTML = '';
    }
    if (this.el.toolBar && this.activeTab === 'play' && !this.currentModal) {
      this.el.toolBar.hidden = false;
    }
  }

  _renderMachinesTab() {
    const statuses = getMachineStatusesData(this.sim);
    const builtLevels = statuses.reduce((sum, m) => sum + m.level, 0);
    const totalMaxLevels = statuses.reduce((sum, m) => sum + m.maxLevel, 0) || 18;
    const progressPct = totalMaxLevels > 0 ? clampPct((builtLevels / totalMaxLevels) * 100) : 0;
    const readyCount = statuses.filter((m) => m.nextTier && m.unlockedByHouseLevel && m.canAfford).length;
    const houseLevel = statuses[0]?.currentHouseLevel ?? getHouseProgressData(this.sim).level ?? 1;
    const coinsNow = Math.floor(this.sim.coins || 0);
    const bellsNow = Math.floor(this.sim.bells || 0);

    const roomPillMeta = (roomId) => {
      const r = ROOMS[roomId];
      if (r) return `${r.icon || '🏠'} ${r.name}`;
      if (roomId === 'kitchen') return '🍲 Küche';
      if (roomId === 'living') return '🛋️ Wohnzimmer';
      if (roomId === 'garden') return '🌿 Garten';
      return `🏠 ${roomId || 'Haus'}`;
    };

    this.el.modalBody.innerHTML = `
      <section class="machines-intro-banner">
        <div class="mib-top">
          <div class="mib-icon" aria-hidden="true">🤖</div>
          <div class="mib-copy">
            <h3>Smart-Helfer &amp; Upgrades</h3>
            <p>Baue smarte Helfer-Maschinen aus, um Routine-Aufgaben zu automatisieren – mit 3 sichtbaren Upgrade-Stufen!</p>
          </div>
        </div>
        <div class="mib-meta">
          <div class="mib-progress-wrap">
            <div class="mib-progress-labels">
              <strong>⚙️ ${builtLevels} / ${totalMaxLevels} Upgrade-Stufen ausgebaut</strong>
              <span>${progressPct}%</span>
            </div>
            <div class="mib-progress-bar">
              <div class="mib-progress-fill" style="width:${progressPct}%"></div>
            </div>
          </div>
          <div class="mib-badges">
            <span class="mib-pill house">🏡 Haus-Stufe ${houseLevel}</span>
            ${readyCount > 0 ? `<span class="mib-pill ready">✨ ${readyCount} ${readyCount === 1 ? 'Upgrade bereit' : 'Upgrades bereit'}</span>` : ''}
          </div>
        </div>
      </section>

      <div class="machines-grid">
        ${statuses.map((st) => {
          const { def, level, maxLevel, currentTier, nextTier, unlockedByHouseLevel, canAfford, currentHouseLevel } = st;
          const isMax = level >= maxLevel || !nextTier;
          const isLocked = !unlockedByHouseLevel && level === 0;
          const cardClasses = [
            'machine-card',
            isMax ? 'is-max' : level >= 1 ? 'is-active' : '',
            isLocked ? 'is-locked' : '',
            !isMax && unlockedByHouseLevel && canAfford ? 'can-upgrade' : ''
          ].filter(Boolean).join(' ');

          const tierDotsHtml = Array.from({ length: maxLevel }, (_, i) => {
            const filled = i + 1 <= level;
            return `<span class="mc-tier-dot${filled ? ' filled' : ''}" aria-hidden="true"></span>`;
          }).join('');

          const costHtml = nextTier ? formatMachineCostHtml(nextTier) : '';
          const missingParts = [];
          if (nextTier && unlockedByHouseLevel && !canAfford) {
            const needCoins = Math.max(0, (nextTier.costCoins || 0) - coinsNow);
            const needBells = Math.max(0, (nextTier.costBells || 0) - bellsNow);
            if (needCoins > 0) missingParts.push(`noch ${needCoins} ${coinIcon()}`);
            if (needBells > 0) missingParts.push(`noch ${needBells} 🔔`);
          }

          return `
            <article class="${cardClasses}" data-machine-card="${escapeHtml(def.id)}">
              <header class="mc-header">
                <div class="mc-icon">${escapeHtml(def.icon || '🤖')}</div>
                <div class="mc-head-main">
                  <div class="mc-head-top">
                    <span class="mc-room-pill">${escapeHtml(roomPillMeta(def.room))}</span>
                    <div class="mc-tier-wrap" aria-label="Stufe ${level} von ${maxLevel}">
                      <span class="mc-tier-dots">${tierDotsHtml}</span>
                      <span class="mc-tier-badge${isMax ? ' max' : ''}">${isMax ? 'MAX ★' : `St. ${level}/${maxLevel}`}</span>
                    </div>
                  </div>
                  <h4 class="mc-title">${escapeHtml(def.name)}</h4>
                </div>
              </header>

              <p class="mc-desc">${escapeHtml(def.desc)}</p>

              ${level >= 1 && currentTier ? `
                <div class="mc-active-perk">
                  <span class="mc-active-tag">✅ Aktiv · ${escapeHtml(currentTier.name)}</span>
                  <span class="mc-active-text">${formatWithCoins(currentTier.perk)}</span>
                </div>
              ` : ''}

              ${isMax ? `
                <div class="mc-max-badge">
                  <span>🌟 Maximal ausgebaut!</span>
                </div>
              ` : `
                <div class="mc-next-box${!unlockedByHouseLevel ? ' locked' : ''}">
                  <div class="mc-next-head">
                    <span class="mc-next-eyebrow">${level === 0 ? 'Freischalten' : 'Nächste Stufe'}</span>
                    <strong class="mc-next-name">St. ${nextTier.level} · ${escapeHtml(nextTier.name)}</strong>
                  </div>
                  <div class="mc-next-perk">✨ ${formatWithCoins(nextTier.perk)}</div>

                  ${!unlockedByHouseLevel ? `
                    <div class="mc-lock-notice">
                      <span>🔒 Ab Haus-Stufe ${def.minHouseLevel}</span>
                      <span class="mc-lock-cur">Aktuell: St. ${currentHouseLevel}</span>
                    </div>
                    <button type="button" class="primary-btn mc-upgrade-btn" disabled>
                      🔒 Ab Haus-Stufe ${def.minHouseLevel} (${costHtml})
                    </button>
                  ` : `
                    <button type="button" class="primary-btn mc-upgrade-btn${level >= 1 ? ' sage' : ''}" data-upgrade-machine="${escapeHtml(def.id)}" ${canAfford ? '' : 'disabled'}>
                      ${canAfford
                        ? `${level === 0 ? '🛠️ Freischalten' : `⬆️ Upgraden auf St. ${nextTier.level}`} (${costHtml})`
                        : `Zu wenig (${costHtml})`}
                    </button>
                    ${missingParts.length ? `<div class="mc-missing-hint">Es fehlen ${missingParts.join(' &amp; ')}</div>` : ''}
                  `}
                </div>
              `}
            </article>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-upgrade-machine]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const machineId = btn.dataset.upgradeMachine;
        if (!machineId) return;
        if (typeof this.actions.onUpgradeMachine === 'function') {
          this.actions.onUpgradeMachine(machineId);
        } else {
          const res = this.sim.upgradeMachine?.(machineId);
          if (res?.ok) {
            this.bumpCurrency('coins');
            if ((res.tier?.costBells || 0) > 0) this.bumpCurrency('bells');
            this.refreshAll();
          }
        }
      });
    });
  }

  _renderProgressModal() {
    this.el.modalTitle.textContent = '🏆 Haus-Fortschritt & Nächste Ziele';
    const prog = getHouseProgressData(this.sim);
    const journey = getStoryChaptersData(this.sim);
    const nm = prog.nextMilestone;
    const machineStatuses = getMachineStatusesData(this.sim);
    const machineBuilt = machineStatuses.reduce((sum, m) => sum + m.level, 0);
    const machineTotal = machineStatuses.reduce((sum, m) => sum + m.maxLevel, 0) || 18;
    const machineReadyCount = machineStatuses.filter((m) => m.nextTier && m.unlockedByHouseLevel && m.canAfford).length;
    const xpText = prog.isMaxLevel
      ? `${prog.xp} XP · Höchste Haus-Stufe erreicht! ✨`
      : `${prog.xp} / ${prog.nextLevelXp} XP bis Stufe ${prog.nextLevel.level}`;

    const journeyHtml = journey.chapters.length ? `
      <section class="story-journey-section" aria-label="Deine Haus-Reise (Kapitel 1 bis 6)">
        <div class="sjs-head">
          <div>
            <h3>📖 Deine Haus-Reise (Kapitel 1–${journey.totalCount})</h3>
            <p class="sjs-sub">Zimmer für Zimmer vom gemütlichen Einzug zum großen 3-Etagen-Tierparadies!</p>
          </div>
          <span class="sjs-counter">${journey.completedCount} / ${journey.totalCount} geschafft</span>
        </div>
        <div class="story-chapters-list">
          ${journey.chapters.map((ch) => {
            const stateCls = ch.done ? 'is-done' : ch.active ? 'is-active' : 'is-upcoming';
            const rewardParts = [];
            if (ch.rewardCoins > 0) rewardParts.push(`+${ch.rewardCoins} ${coinIcon()}`);
            if (ch.rewardBells > 0) rewardParts.push(`+${ch.rewardBells} 🔔`);
            const rewardHtml = rewardParts.join(' ');
            const tasksHtml = ch.tasks.length
              ? `<ul class="sc-task-list">
                  ${ch.tasks.map((t) => `
                    <li class="sc-task-item${t.done ? ' done' : ''}">
                      <span class="sc-task-mark" aria-hidden="true">${t.done ? '✓' : '○'}</span>
                      <span class="sc-task-label">${escapeHtml(t.label)}</span>
                      ${t.progressText ? `<span class="sc-task-prog">${escapeHtml(t.progressText)}</span>` : ''}
                    </li>
                  `).join('')}
                </ul>`
              : (ch.goalSummary ? `<p class="sc-summary">${escapeHtml(ch.goalSummary)}</p>` : '');
            return `
              <article class="story-chapter-card ${stateCls}">
                <div class="sc-top">
                  <span class="sc-icon" aria-hidden="true">${escapeHtml(ch.icon)}</span>
                  <div class="sc-titles">
                    <div class="sc-title-row">
                      <h4>${escapeHtml(ch.title)}</h4>
                      ${ch.done
                        ? '<span class="sc-status-pill done">✓ Geschafft</span>'
                        : ch.active
                          ? '<span class="sc-status-pill active">✨ Aktiv</span>'
                          : '<span class="sc-status-pill upcoming">Demnächst</span>'}
                    </div>
                    ${ch.subtitle ? `<div class="sc-subtitle">${escapeHtml(ch.subtitle)}</div>` : ''}
                  </div>
                  ${rewardHtml ? `<span class="sc-reward-pill">${rewardHtml}</span>` : ''}
                </div>
                <div class="sc-bar-row">
                  <div class="sc-bar"><div class="sc-fill" style="width:${ch.pct}%"></div></div>
                  <span class="sc-pct">${ch.pct}%</span>
                </div>
                ${tasksHtml}
              </article>
            `;
          }).join('')}
        </div>
      </section>
    ` : '';

    this.el.modalBody.innerHTML = `
      ${journeyHtml}

      <section class="progress-hero-card">
        <div class="progress-hero-top">
          <div class="progress-level-medallion">
            <span class="plm-icon">${escapeHtml(prog.icon)}</span>
            <span class="plm-lvl">St. ${prog.level}</span>
          </div>
          <div class="progress-hero-info">
            <div class="progress-eyebrow">Aktuelle Haus-Stufe</div>
            <h3 class="progress-hero-title">${escapeHtml(prog.title)}</h3>
            ${prog.rewardHint ? `<p class="progress-hero-sub">${escapeHtml(prog.rewardHint)}</p>` : ''}
          </div>
        </div>
        <div class="progress-xp-wrap">
          <div class="progress-xp-labels">
            <strong>${escapeHtml(xpText)}</strong>
            <span>${prog.levelPct}%</span>
          </div>
          <div class="progress-xp-bar">
            <div class="progress-xp-fill" style="width:${prog.levelPct}%"></div>
          </div>
          ${prog.nextLevel ? `
            <div class="progress-next-preview">
              <strong>Nächste Stufe (${prog.nextLevel.icon || '⭐'} St. ${prog.nextLevel.level} · ${escapeHtml(prog.nextLevel.title)}):</strong>
              <span>${escapeHtml(prog.nextLevel.rewardHint || 'Neue Meilensteine & Überraschungen!')}</span>
            </div>
          ` : ''}
        </div>
      </section>

      ${nm ? `
        <section class="next-goal-card">
          <div class="ngc-badge">🎯 Dein nächstes großes Ziel</div>
          <div class="ngc-main">
            <div class="ngc-icon">${escapeHtml(nm.icon || '🎯')}</div>
            <div class="ngc-body">
              <h3 class="ngc-title">${escapeHtml(nm.title)}</h3>
              ${nm.desc ? `<p class="ngc-desc">${escapeHtml(nm.desc)}</p>` : ''}
              <div class="ngc-prog-row">
                <div class="ngc-bar"><div class="ngc-fill" style="width:${nm.pct}%"></div></div>
                <span class="ngc-prog-text">${formatWithCoins(nm.progressText || `${nm.pct}%`)}</span>
              </div>
            </div>
            ${nm.actionLabel ? `
              <button type="button" class="primary-btn ngc-cta" id="btn-next-goal-cta">
                ${escapeHtml(nm.actionLabel)}
              </button>
            ` : ''}
          </div>
        </section>
      ` : ''}

      <section class="progress-machines-cta">
        <div class="pmc-info">
          <div class="pmc-icon" aria-hidden="true">🤖</div>
          <div class="pmc-text">
            <div class="pmc-title">
              Smart-Helfer-Maschinen
              <span class="pmc-count">${machineBuilt} / ${machineTotal} Stufen</span>
              ${machineReadyCount > 0 ? `<span class="pmc-ready-tag">✨ ${machineReadyCount} bereit!</span>` : ''}
            </div>
            <p class="pmc-sub">Automatisiere Näpfe, Katzenklo, Putzen, Fellpflege &amp; Ballspiele mit 3 sichtbaren Ausbau-Stufen.</p>
          </div>
        </div>
        <button type="button" class="primary-btn pmc-btn" id="btn-progress-open-machines">
          🤖 Zu den Smart-Helfer-Upgrades
        </button>
      </section>

      <section class="milestones-section">
        <div class="milestones-head">
          <h3>📋 Meilenstein-Checkliste</h3>
          <span>${prog.milestones.filter((m) => m.done).length} / ${prog.milestones.length} erreicht</span>
        </div>
        <div class="milestones-grid">
          ${prog.milestones.map((m, idx) => `
            <article class="milestone-card${m.done ? ' done' : ''}">
              <div class="ms-top">
                <span class="ms-icon">${escapeHtml(m.icon)}</span>
                <div class="ms-titles">
                  <div class="ms-title">${escapeHtml(m.title)}</div>
                  <div class="ms-status">${formatWithCoins(m.progressText)}</div>
                </div>
                ${m.done
                  ? '<span class="ms-check">✓</span>'
                  : (m.actionLabel ? `<button type="button" class="small-pill-btn ms-btn" data-ms-idx="${idx}">${escapeHtml(m.actionLabel)}</button>` : '')}
              </div>
              <div class="ms-bar"><div class="ms-fill" style="width:${m.pct}%"></div></div>
            </article>
          `).join('')}
        </div>
      </section>
    `;

    this.el.modalBody.querySelector('#btn-next-goal-cta')?.addEventListener('click', () => {
      this._executeGoalOrAlertAction(nm.actionType, nm.actionTarget, nm);
    });

    this.el.modalBody.querySelector('#btn-progress-open-machines')?.addEventListener('click', () => {
      this.openSheet('decorate', 'machines');
    });

    this.el.modalBody.querySelectorAll('[data-ms-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = prog.milestones[Number(btn.dataset.msIdx)];
        if (m) this._executeGoalOrAlertAction(m.actionType, m.actionTarget, m);
      });
    });
  }

  _renderUnlockRoomModal(roomId) {
    const room = ROOMS[roomId];
    if (!room) {
      this.openSheet('decorate', 'rooms');
      return;
    }
    const coinsNow = Math.floor(this.sim.coins || 0);
    const isOpen = this.sim.unlockedRooms.has(roomId);
    const reqId = room.requiresRoom || null;
    const reqRoom = reqId ? ROOMS[reqId] : null;
    const reqMet = !reqId || this.sim.unlockedRooms.has(reqId);
    const minHouseLevel = Number.isFinite(room.minHouseLevel) ? room.minHouseLevel : 1;
    const curHouseLevel = getHouseProgressData(this.sim).level || 1;
    const levelMet = curHouseLevel >= minHouseLevel;
    const canAfford = coinsNow >= room.unlockCost;
    const missing = Math.max(0, room.unlockCost - coinsNow);
    const blockReason = !isOpen && typeof this.sim.getRoomUnlockBlockReason === 'function'
      ? this.sim.getRoomUnlockBlockReason(roomId)
      : null;
    const floorLabel = roomId === 'kitchen'
      ? 'Erdgeschoss · Rechts'
      : roomId === 'garden'
        ? 'Außenbereich · Sonnengarten'
        : roomId === 'loft'
          ? '1. Obergeschoss'
          : roomId === 'bedroom'
            ? '2. Obergeschoss · Links'
            : roomId === 'atelier'
              ? '2. Obergeschoss · Rechts'
              : 'Etage';

    this.el.modalTitle.textContent = `${room.icon} ${room.name} freischalten`;
    this.el.modalBody.innerHTML = `
      <div class="unlock-room-card">
        <div class="urc-hero">
          <div class="urc-icon">${room.icon}</div>
          <div>
            <div class="room-floor-tag">${escapeHtml(floorLabel)}</div>
            <h3 class="urc-title">${escapeHtml(room.name)}</h3>
            <p class="urc-desc">${escapeHtml(room.description)}</p>
          </div>
        </div>

        <div class="urc-checks">
          ${reqRoom ? `
            <div class="urc-check-row ${reqMet ? 'ok' : 'locked'}">
              <span>${reqMet ? '✅' : '🔒'} Voraussetzung: <strong>${reqRoom.icon} ${escapeHtml(reqRoom.name)}</strong></span>
              <span>${reqMet ? 'Freigeschaltet' : 'Noch gesperrt'}</span>
            </div>
          ` : ''}
          ${minHouseLevel > 1 ? `
            <div class="urc-check-row ${levelMet ? 'ok' : 'locked'}">
              <span>${levelMet ? '✅' : '⭐'} Haus-Stufe: <strong>Stufe ${minHouseLevel}</strong></span>
              <span>${levelMet ? `Erreicht (St. ${curHouseLevel})` : `Aktuell St. ${curHouseLevel}`}</span>
            </div>
          ` : ''}
          <div class="urc-check-row ${canAfford ? 'ok' : 'locked'}">
            <span>${canAfford ? '✅' : '🪙'} Baukosten: <strong>${room.unlockCost} ${coinIcon()}</strong></span>
            <span>${canAfford ? `Du hast ${coinsNow} ${coinIcon()}` : `Noch ${missing} ${coinIcon()} nötig`}</span>
          </div>
        </div>

        <div class="urc-actions">
          ${isOpen ? `
            <button type="button" class="primary-btn sage" id="urc-visit-btn">${room.icon} Jetzt besuchen</button>
          ` : !reqMet && reqId ? `
            <button type="button" class="primary-btn" id="urc-req-btn">Zuerst ${reqRoom.icon} ${escapeHtml(reqRoom.name)} ansehen</button>
          ` : !levelMet ? `
            <button type="button" class="primary-btn" id="urc-unlock-btn" disabled>
              🔒 Erst ab Haus-Stufe ${minHouseLevel}
            </button>
          ` : `
            <button type="button" class="primary-btn" id="urc-unlock-btn" ${canAfford ? '' : 'disabled'}>
              ${canAfford ? `✨ Jetzt freischalten (${room.unlockCost} ${coinIcon()})` : `Noch ${missing} ${coinIcon()} sammeln`}
            </button>
          `}
          <button type="button" class="small-pill-btn" id="urc-all-rooms">🏡 Alle Räume &amp; Ausbauten</button>
        </div>
        ${blockReason?.message && !canAfford ? '' : (blockReason?.message ? `<p style="margin:8px 0 0;font-size:0.78rem;color:#8c5338;text-align:center">${escapeHtml(blockReason.message)}</p>` : '')}
      </div>
    `;

    this.el.modalBody.querySelector('#urc-visit-btn')?.addEventListener('click', () => {
      this.closeSheet();
      this.actions.onSelectView?.(roomId);
    });
    this.el.modalBody.querySelector('#urc-req-btn')?.addEventListener('click', () => {
      this._pendingUnlockRoomId = reqId;
      this.openSheet('unlockRoom', reqId);
    });
    this.el.modalBody.querySelector('#urc-unlock-btn')?.addEventListener('click', () => {
      const res = this.sim.unlockRoom?.(roomId);
      if (res?.ok) {
        this.closeSheet();
        this.actions.onSelectView?.(roomId);
      } else if (res?.message) {
        this.toast(`🔒 ${res.message}`);
      } else if (res?.reason === 'requires_room') {
        this.toast(`🔒 Bitte schalte zuerst ${reqRoom?.name || 'den Dachboden'} frei!`);
      } else if (res?.reason === 'house_level_too_low') {
        this.toast(`🔒 Erst ab Haus-Stufe ${minHouseLevel} freischaltbar!`);
      } else if (res?.reason === 'insufficient_coins') {
        this.toast('Nicht genug Pfoten-Taler!');
      }
    });
    this.el.modalBody.querySelector('#urc-all-rooms')?.addEventListener('click', () => {
      this.openSheet('decorate', 'rooms');
    });
  }

  _renderJukeboxModal({ keepTitle = false } = {}) {
    if (!keepTitle) {
      this.el.modalTitle.textContent = '🎵 Haus-Jukebox · Schallplatten & Melodien';
    }

    const state = this.actions.getMusicUiState?.() || {};
    const catalogTracks = Array.isArray(MUSIC_TRACKS) ? MUSIC_TRACKS : [];
    const tracks = Array.isArray(state.tracks) && state.tracks.length ? state.tracks : catalogTracks;
    const unlockedSet =
      this.sim.unlockedTracks instanceof Set
        ? this.sim.unlockedTracks
        : new Set(['pfoten_morgen', 'kuechen_bossa']);
    const currentTrackId = state.currentTrackId || this.sim.activeTrackId || tracks[0]?.id || 'pfoten_morgen';
    const currentTrack =
      state.currentTrack ||
      tracks.find((t) => t.id === currentTrackId) ||
      tracks[0] ||
      {
        id: currentTrackId,
        title: 'Pfoten-Morgen',
        icon: '☀️',
        genre: 'Cozy Folk',
        bpm: 96,
        timeSignature: '4/4',
        accent: '#e2953d',
        mood: 'Sanfte Morgensonne fürs Puppenhaus.'
      };

    const playlistMode = state.playlistMode === 'single' || this.sim.musicMode === 'single' ? 'single' : 'auto';
    const musicEnabled = state.musicEnabled ?? true;
    const sfxEnabled = state.sfxEnabled ?? true;
    const muted = Boolean(state.muted);
    const isPlaying = Boolean(state.isPlaying ?? (musicEnabled && !muted));
    const musicVolume =
      typeof state.musicVolume === 'number' && Number.isFinite(state.musicVolume)
        ? Math.max(0, Math.min(1, state.musicVolume))
        : (typeof this.sim.musicVolume === 'number' ? this.sim.musicVolume : 0.72);
    const volPct = Math.round(musicVolume * 100);

    const unlockedCount = tracks.length
      ? tracks.filter((t) => unlockedSet.has(t.id)).length
      : unlockedSet.size;
    const totalCount = tracks.length || Math.max(8, unlockedCount);
    const progressPct = totalCount > 0 ? Math.min(100, Math.round((unlockedCount / totalCount) * 100)) : 0;

    const getMeter = (t) =>
      t?.timeSignature ||
      t?.timeSig ||
      t?.meter ||
      (t?.beatsPerBar ? `${t.beatsPerBar}/4` : '4/4');
    const getMoodDesc = (t) =>
      t?.vibe || t?.desc || t?.description || t?.subtitle || '';

    const heroAccent = currentTrack?.accent || '#e2953d';
    const heroTitle = currentTrack?.title || currentTrack?.name || currentTrackId;
    const heroIcon = currentTrack?.icon || '🎵';
    const heroGenre = currentTrack?.genre || 'Cozy Mix';
    const heroBpm = currentTrack?.bpm ? `${currentTrack.bpm} BPM` : '';
    const heroMeter = getMeter(currentTrack);
    const heroMood = getMoodDesc(currentTrack);
    const eqClass = isPlaying ? 'playing' : 'paused';
    const statusLabel = isPlaying ? 'Läuft gerade' : muted ? 'Stummgeschaltet' : 'Pausiert';

    const eqBarsHtml = `
      <span class="jukebox-eq ${eqClass}" aria-hidden="true">
        <span class="eq-bar"></span>
        <span class="eq-bar"></span>
        <span class="eq-bar"></span>
        <span class="eq-bar"></span>
      </span>
    `;

    this.el.modalBody.innerHTML = `
      <section class="jukebox-hero" style="--track-accent:${escapeHtml(heroAccent)}">
        <div class="jukebox-hero-top">
          <div class="jukebox-vinyl ${eqClass}" aria-hidden="true">
            <span class="jukebox-vinyl-label">${escapeHtml(heroIcon)}</span>
          </div>
          <div class="jukebox-now-info">
            <div class="jukebox-eyebrow">
              <span>${escapeHtml(statusLabel)}</span>
              ${eqBarsHtml}
            </div>
            <h3 class="jukebox-now-title">${escapeHtml(heroTitle)}</h3>
            <div class="jukebox-meta-chips">
              <span class="jukebox-chip accent">${escapeHtml(heroGenre)}</span>
              ${heroBpm ? `<span class="jukebox-chip">🥁 ${escapeHtml(heroBpm)}</span>` : ''}
              <span class="jukebox-chip">🎼 ${escapeHtml(heroMeter)}</span>
            </div>
            ${heroMood ? `<p class="jukebox-now-mood">${escapeHtml(heroMood)}</p>` : ''}
          </div>
        </div>

        <div class="jukebox-controls">
          <div class="jukebox-transport">
            <button type="button" class="jb-btn" id="jb-prev" title="Vorheriges Stück" aria-label="Vorheriges Stück">⏮</button>
            <button type="button" class="jb-btn primary" id="jb-play-toggle" title="${isPlaying ? 'Musik pausieren' : 'Musik abspielen'}">
              ${isPlaying ? '⏸ Pause' : '▶ Abspielen'}
            </button>
            <button type="button" class="jb-btn" id="jb-next" title="Nächstes Stück" aria-label="Nächstes Stück">⏭</button>
          </div>
          <div class="jukebox-toggles">
            <button type="button" class="jb-pill-btn${playlistMode === 'auto' ? ' active' : ''}" id="jb-mode-toggle" title="Wiedergabemodus wechseln">
              ${playlistMode === 'auto' ? '📻 Auto-Mix' : '🔁 Endlosschleife'}
            </button>
            <button type="button" class="jb-pill-btn${sfxEnabled ? ' active' : ''}" id="jb-sfx-toggle" title="Tier- &amp; Spiel-Effekte an/aus">
              ${sfxEnabled ? '🔔 Effekte: An' : '🔕 Effekte: Aus'}
            </button>
          </div>
        </div>

        <div class="jukebox-volume">
          <label for="jb-volume">
            <span>🔊 Musik-Lautstärke</span>
            <strong id="jb-vol-label">${volPct} %</strong>
          </label>
          <input type="range" id="jb-volume" min="0" max="100" step="1" value="${volPct}" aria-label="Musik-Lautstärke">
        </div>
      </section>

      <section class="jukebox-progress" aria-label="Musik-Sammlung">
        <div class="jukebox-progress-head">
          <strong>🎶 ${unlockedCount} / ${totalCount} Stücke freigeschaltet</strong>
          <span>${unlockedCount >= totalCount ? '✨ Alle Schallplatten gesammelt!' : 'Entdecke neue Platten im Alltag!'}</span>
        </div>
        <div class="jukebox-progress-bar">
          <div class="jukebox-progress-fill" style="width:${progressPct}%"></div>
        </div>
      </section>

      <div class="jukebox-track-list">
        ${tracks.length ? tracks.map((track) => {
          const unlocked = unlockedSet.has(track.id);
          const isActive = unlocked && track.id === currentTrackId;
          const accent = track.accent || '#e2953d';
          const title = track.title || track.name || track.id;
          const genre = track.genre || 'Cozy Mix';
          const meter = getMeter(track);
          const desc = getMoodDesc(track);
          const prog = !unlocked && typeof this.sim.getTrackProgress === 'function'
            ? this.sim.getTrackProgress(track)
            : null;
          const unlockHint = track.unlockHint || track.hint || 'Spiele weiter, um dieses Stück freizuschalten.';

          if (unlocked) {
            return `
              <button type="button" class="jukebox-track-card${isActive ? ' active' : ''}" data-track-id="${escapeHtml(track.id)}" style="--track-accent:${escapeHtml(accent)}">
                <span class="jukebox-track-badge">${escapeHtml(track.icon || '🎵')}</span>
                <span class="jukebox-track-body">
                  <span class="jukebox-track-head">
                    <span class="jukebox-track-title">${escapeHtml(title)}</span>
                    <span class="jukebox-track-genre">${escapeHtml(genre)}</span>
                    ${track.bpm ? `<span class="jukebox-track-specs">${track.bpm} BPM · ${escapeHtml(meter)}</span>` : ''}
                  </span>
                  ${desc ? `<span class="jukebox-track-desc">${escapeHtml(desc)}</span>` : ''}
                </span>
                <span class="jukebox-track-right">
                  ${isActive
                    ? `<span class="jukebox-now-badge">${isPlaying ? '▶ Läuft' : '⏸ Pausiert'}</span>${isPlaying ? `<span class="jukebox-eq mini playing" aria-hidden="true"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></span>` : ''}`
                    : `<span class="jukebox-play-cue" aria-hidden="true">▶</span>`}
                </span>
              </button>
            `;
          }

          return `
            <button type="button" class="jukebox-track-card locked" data-locked-hint="${escapeHtml(unlockHint)}" style="--track-accent:${escapeHtml(accent)}">
              <span class="jukebox-track-badge locked-badge" aria-hidden="true">🔒</span>
              <span class="jukebox-track-body">
                <span class="jukebox-track-head">
                  <span class="jukebox-track-title">${escapeHtml(title)}</span>
                  <span class="jukebox-track-genre">${escapeHtml(genre)}</span>
                </span>
                <span class="jukebox-track-unlock-hint">🔓 ${escapeHtml(unlockHint)}</span>
              </span>
              <span class="jukebox-track-right">
                ${prog?.label ? `<span class="jukebox-track-progress-pill">${escapeHtml(prog.label)}</span>` : '<span class="jukebox-track-progress-pill">Gesperrt</span>'}
              </span>
            </button>
          `;
        }).join('') : `
          <div class="shop-card" style="text-align:center;padding:22px">
            <p style="margin:0">Die Schallplatten-Sammlung wird gerade gestimmt…</p>
          </div>
        `}
      </div>
    `;

    this.el.modalBody.querySelector('#jb-prev')?.addEventListener('click', () => {
      this.actions.onPrevTrack?.();
    });
    this.el.modalBody.querySelector('#jb-next')?.addEventListener('click', () => {
      this.actions.onNextTrack?.();
    });
    this.el.modalBody.querySelector('#jb-play-toggle')?.addEventListener('click', () => {
      this.actions.onToggleMusic?.();
    });
    this.el.modalBody.querySelector('#jb-mode-toggle')?.addEventListener('click', () => {
      const next = playlistMode === 'auto' ? 'single' : 'auto';
      this.actions.onSetMusicMode?.(next);
    });
    this.el.modalBody.querySelector('#jb-sfx-toggle')?.addEventListener('click', () => {
      this.actions.onToggleSfx?.();
    });

    const volInput = this.el.modalBody.querySelector('#jb-volume');
    const volLabel = this.el.modalBody.querySelector('#jb-vol-label');
    if (volInput) {
      volInput.addEventListener('input', () => {
        const pct = Math.max(0, Math.min(100, Number(volInput.value) || 0));
        if (volLabel) volLabel.textContent = `${pct} %`;
        this.actions.onSetMusicVolume?.(pct / 100, { persist: false });
      });
      volInput.addEventListener('change', () => {
        const pct = Math.max(0, Math.min(100, Number(volInput.value) || 0));
        if (volLabel) volLabel.textContent = `${pct} %`;
        this.actions.onSetMusicVolume?.(pct / 100, { persist: true });
      });
    }

    this.el.modalBody.querySelectorAll('[data-track-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onSelectTrack?.(btn.dataset.trackId);
      });
    });

    this.el.modalBody.querySelectorAll('[data-locked-hint]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hint = btn.dataset.lockedHint;
        if (hint) this.toast(`🔒 Noch gesperrt: ${hint}`);
      });
    });
  }

  showAwayReport(report) {
    this.el.welcomeTitle.textContent = `Du warst ${report.minutesAway} Min. unterwegs`;
    this.el.welcomeHighlights.innerHTML = report.highlights.map((h) => `<li>${h}</li>`).join('');
    this.el.welcomeClaim.innerHTML = `Willkommens-Bonus (+${report.bonusCoins} ${coinIcon()}) einsammeln`;
    this.el.welcomeBackdrop.hidden = false;
    this.el.welcomeClaim.onclick = () => {
      this.sim.coins += report.bonusCoins;
      this.sim.awayReport = null;
      this.sim.save();
      this.el.welcomeBackdrop.hidden = true;
      this.bumpCurrency('coins');
      this.refreshAll();
    };
  }

  // Projiziert ruhige, klare & antippbare Wunsch-Blasen über 3D-Tieren (max. 1 Symbol pro Tier!)
  updateThoughtBubbles(projections, time, extraBubbles = []) {
    if (this.cozyMode) {
      for (const node of this.bubbleNodes.values()) node.style.display = 'none';
      return;
    }

    const isCompactViewport = window.innerWidth <= 1024;
    const activeIds = new Set();
    const visibleBubbles = [];
    let passiveCount = 0;
    const maxPassiveBubbles = isCompactViewport ? 0 : 2;

    const getRequestIcon = (req) => {
      if (!req) return '💕';
      if (req.icon) return req.icon;
      const k = String(req.kind || req.type || '').toLowerCase();
      if (k.includes('ball') || k.includes('play') || k.includes('ribbon')) return '🎾';
      if (k.includes('brush') || k.includes('groom')) return '🪮';
      if (k.includes('treat') || k.includes('feed') || k.includes('food')) return '🍽️';
      if (k.includes('water') || k.includes('drink')) return '💧';
      if (k.includes('gift')) return '🎁';
      return '💕';
    };

    for (const item of projections) {
      const { pet, x, y, visible } = item;
      const mischief = getActivePetMischief(pet, time);
      const req = !mischief && pet.playerRequest && pet.playerRequest.until > time ? pet.playerRequest : null;
      const statusBadge = !mischief && !req ? getPetUrgentStatusBadge(pet, time) : null;
      // Ruhe-Prinzip: Ist das Tier glücklich & satt (kein Unfug, kein Wunsch, kein Bedürfnis), schwebt GAR NICHTS drüber!
      if (!visible || (!mischief && !req && !statusBadge)) continue;

      activeIds.add(pet.id);
      let node = this.bubbleNodes.get(pet.id);
      if (!node) {
        node = document.createElement('button');
        node.type = 'button';
        node.className = 'thought-bubble pet-status-pill pet-wish-bubble';
        node.addEventListener('click', (e) => {
          e.stopPropagation();
          const isM = node.dataset.isMischief === '1';
          const isR = node.dataset.isRequest === '1';
          const act = node.dataset.statusAction || '';
          if (typeof this.actions.onTapPetWish === 'function') {
            this.actions.onTapPetWish(pet.id, { isMischief: isM, isRequest: isR, statusAction: act });
          } else if (isM) {
            this.actions.onScoldPet?.(pet.id);
          } else if (isR) {
            this.actions.onAcceptRequest?.(pet.id);
          } else if (act === 'vet') {
            this._executeGoalOrAlertAction('openPetVet', pet.id);
          } else {
            this.actions.onFocusPet?.(pet.id);
          }
        });
        this.el.overlay.appendChild(node);
        this.bubbleNodes.set(pet.id, node);
      }

      const isMischief = Boolean(mischief);
      const isReq = !isMischief && Boolean(req);
      const isStatus = !isMischief && !isReq && Boolean(statusBadge);
      const tone = isMischief
        ? 'urgent'
        : isReq
          ? 'wish'
          : (statusBadge?.tone || 'wish');
      const icon = isMischief
        ? '☝️'
        : isReq
          ? getRequestIcon(req)
          : (statusBadge?.icon || '💕');
      const title = isMischief
        ? `${pet.name}: ${mischief.label || 'Macht Unfug'} – Tippen zum Ermahnen!`
        : isReq
          ? `${pet.name}: ${req.label || 'Wunsch'} – Tippen zum Helfen!`
          : (statusBadge?.title || `${pet.name} – Tippen zum Helfen!`);
      const key = `${isMischief ? 'M' : isReq ? 'R' : 'S'}|${icon}|${tone}|${statusBadge?.action || ''}`;

      if (node.dataset.key !== key) {
        node.dataset.key = key;
        node.dataset.isMischief = isMischief ? '1' : '0';
        node.dataset.isRequest = isReq ? '1' : '0';
        node.dataset.isStatusPill = isStatus ? '1' : '0';
        node.dataset.statusAction = isStatus ? (statusBadge?.action || '') : '';
        node.className = `thought-bubble pet-status-pill pet-wish-bubble psp-${tone}${isMischief ? ' mischief-wish' : ''}`;
        node.title = title;
        node.setAttribute('aria-label', title);
        node.innerHTML = `<span class="psp-icon" aria-hidden="true">${icon}</span>`;
      }
      visibleBubbles.push({ id: pet.id, node, x, y: y - 12 });
    }

    // Nachbarschafts-Sprechblasen nur auf Desktop (auf Touch bleibt die Bühne ruhig & aufgeräumt)
    if (!isCompactViewport && Array.isArray(extraBubbles) && extraBubbles.length) {
      for (const extra of extraBubbles) {
        if (!extra || !extra.visible || (!extra.icon && !extra.text)) continue;
        if (passiveCount >= maxPassiveBubbles) continue;
        passiveCount++;
        const bubbleId = `extra:${extra.id}`;
        activeIds.add(bubbleId);
        let node = this.bubbleNodes.get(bubbleId);
        if (!node) {
          node = document.createElement('div');
          node.className = 'thought-bubble village-bubble';
          node.style.pointerEvents = 'none';
          node.style.background = 'rgba(255, 248, 232, 0.94)';
          node.style.borderColor = '#d2aa74';
          node.style.color = '#5b3922';
          node.style.fontSize = '0.76rem';
          node.style.zIndex = '5';
          node.style.boxShadow = '0 4px 14px rgba(92, 58, 40, 0.16)';
          this.el.overlay.appendChild(node);
          this.bubbleNodes.set(bubbleId, node);
        }
        const icon = extra.icon || '';
        const text = extra.text || '';
        const key = `VILLAGE|${icon}|${text}`;
        if (node.dataset.key !== key) {
          node.dataset.key = key;
          const iconHtml = icon ? `<span class="tb-icon">${escapeHtml(icon)}</span>` : '';
          const textHtml = text ? `<span class="tb-text">${escapeHtml(text)}</span>` : '';
          node.innerHTML = `${iconHtml}${textHtml}`;
        }
        visibleBubbles.push({ id: bubbleId, node, x: extra.x, y: extra.y - 12 });
      }
    }

    // Sprechblasen-Entzerrung: überlappende Blasen im Gedränge sanft nach oben versetzen
    if (visibleBubbles.length > 1) {
      const sepX = isCompactViewport ? 56 : 92;
      visibleBubbles.sort((a, b) => b.y - a.y);
      for (let pass = 0; pass < 3; pass++) {
        let moved = false;
        for (let i = 0; i < visibleBubbles.length; i++) {
          for (let j = i + 1; j < visibleBubbles.length; j++) {
            const lower = visibleBubbles[i];
            const upper = visibleBubbles[j];
            if (Math.abs(upper.x - lower.x) < sepX && Math.abs(upper.y - lower.y) < 46) {
              upper.y = Math.max(66, upper.y - 46);
              moved = true;
            }
          }
        }
        if (!moved) break;
      }
    }

    const edgePadX = isCompactViewport ? 36 : 72;
    for (const b of visibleBubbles) {
      const clampedX = Math.max(edgePadX, Math.min(window.innerWidth - edgePadX, b.x));
      const clampedY = Math.max(62, b.y);
      b.node.style.display = 'flex';
      b.node.style.left = `${clampedX}px`;
      b.node.style.top = `${clampedY}px`;
    }

    for (const [id, node] of this.bubbleNodes.entries()) {
      if (!activeIds.has(id)) {
        node.style.display = 'none';
      }
    }
  }
}
