import * as Catalog from '../data/catalog.js?v=26';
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
} from '../data/catalog.js?v=26';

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
  if (r === 'room_full') return '🏡 In diesem Raum ist schon kuschelig voll! Lagere ein Möbelstück kostenlos ein (📦) oder wähle einen anderen Raum.';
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

function getRequestActionIcon(req) {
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

const GENERIC_IDLE_ACTION_LABELS = new Set([
  'schaut sich um',
  'entspannt sich',
  'ruht sich aus',
  'wartet',
  'steht herum',
  'schlendert herum',
  'schlendert durchs zimmer'
]);

function pickActionBubbleIcon(pet, label) {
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
function resolvePetActionShortcut(pet, time = null, sim = null) {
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
function resolvePetThoughtBubble(pet, time, isPhone) {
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

function getPetStatusIcons(pet, time = null) {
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

function getPetUrgentStatusBadge(pet, time = null) {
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

function clampPct(v) {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function trafficTone(pct) {
  if (pct < 30) return 'low';
  if (pct < 60) return 'warn';
  return 'good';
}

function getWarmBondBadge(bondVal) {
  const b = Math.max(0, Number(bondVal) || 0);
  if (b >= 250) return { icon: '✨', label: 'Herzensfreund', tone: 'gold' };
  if (b >= 150) return { icon: '💖', label: 'Seelenverwandt', tone: 'rose' };
  if (b >= 90) return { icon: '🧡', label: 'Beste Freunde', tone: 'warm' };
  if (b >= 45) return { icon: '💛', label: 'Gute Freunde', tone: 'warm' };
  if (b >= 15) return { icon: '🐾', label: 'Vertraut', tone: 'soft' };
  return { icon: '🌱', label: 'Kennenlernen', tone: 'soft' };
}

function getPetAccessoryMeta(accId) {
  if (!accId) return null;
  return getPetAccessoriesCatalog().find((a) => a.id === accId) || null;
}

function normalizeTraitKey(raw) {
  return String(raw || '')
    .replace(/^[^\p{L}\p{N}]+/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9äöüß]+/g, '');
}

function getUniquePetTraits(pet, max = 3) {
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

function getPetPrimaryHighlight(sim, pet, care) {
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

const SHOP_TOPIC_TAGS = {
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

function getShortShopTag(item) {
  if (!item) return '';
  if (item.shortTag) return item.shortTag;
  if (item.topic && SHOP_TOPIC_TAGS[item.topic]) return SHOP_TOPIC_TAGS[item.topic];
  const raw = String(item.desc || '').trim();
  if (!raw) return '';
  const firstClause = raw.split(/[–—.!]/)[0].trim();
  if (firstClause.length <= 34) return firstClause;
  return `${firstClause.slice(0, 32).trim()}…`;
}

function formatChapterTitle(ch) {
  if (!ch) return '';
  const rawTitle = String(ch.title || '').trim();
  const num = Number(ch.num || 0);
  if (!rawTitle) return num ? `Kapitel ${num}` : 'Kapitel';
  if (/^kapitel\s*\d+/i.test(rawTitle)) return rawTitle;
  return num ? `Kapitel ${num}: ${rawTitle}` : rawTitle;
}

const SHORT_MUSIC_STYLES = {
  pfoten_morgen: 'Akustik-Folk',
  kuechen_bossa: 'Bossa Nova',
  garten_walzer: 'Ghibli-Walzer',
  samtpfoten_lofi: 'Cozy Lo-Fi',
  wusel_swing: 'Swing',
  regen_cafe: 'Klavier-Ballade',
  dachboden_traum: 'Spieluhr',
  sternen_groove: 'Sternen-Funk'
};

function getShortMusicStyle(track) {
  if (!track) return 'Cozy Mix';
  if (track.id && SHORT_MUSIC_STYLES[track.id]) return SHORT_MUSIC_STYLES[track.id];
  const raw = String(track.genre || 'Cozy Mix')
    .split('·')[0]
    .replace(/\b\d+\/\d+-?/g, '')
    .trim();
  return raw || 'Cozy Mix';
}

function getShortTrickTag(trick) {
  const raw = String(trick?.desc || '').trim();
  if (!raw) return 'Kleiner Kunststück-Trick';
  const firstClause = raw.split(/[–—.!]/)[0].trim();
  if (firstClause.length <= 36) return firstClause;
  return `${firstClause.slice(0, 34).trim()}…`;
}

function normalizePetDetailTab(tab) {
  const t = String(tab || '').toLowerCase();
  if (t === 'health' || t === 'care' || t === 'vet') return 'care';
  if (t === 'nature' || t === 'tricks' || t === 'traits') return 'tricks';
  if (t === 'diary' || t === 'moments' || t === 'log') return 'moments';
  return 'care';
}

function normalizeAlbumSubTab(subTab) {
  const t = String(subTab || '').toLowerCase();
  if (t === 'quests' || t === 'goals' || t === 'ziele') return 'quests';
  if (t === 'stickers' || t === 'moments' || t === 'sticker') return 'stickers';
  if (t === 'music' || t === 'jukebox' || t === 'musik') return 'music';
  if (t === 'photos' || t === 'journal' || t === 'galerie' || t === 'gallery') return 'photos';
  return null;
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

export class HudController {
  constructor(sim, actions) {
    this.sim = sim;
    this.actions = actions; // { onSelectView, onFocusPet, onSelectTool, onStartPlace, onStartMoveFurniture, onRemoveFurniture, onCancelPlace, onTakePhoto, onToggleCozy, onToggleAudio, onSetMusic, onSetSfx, onRefillBowls, onWeatherChange, onTimeChange, onReset }
    this.callbacks = actions;
    this._bootAt = performance.now();
    this._celebrationQueue = [];
    this._activeCelebration = null;
    this._celebrationCloseTimer = null;
    this._celebrationNextTimer = null;
    this._lastKnownHouseLevel = getHouseProgressData(sim).level || 1;
    this.activeTool = 'camera';
    this.activeTab = 'play';
    this.selectedPetId = sim.pets[0]?.id || null;
    this.petDetailId = null;
    this.petDetailTab = 'care';
    this._preservePetDetailOnOpen = false;
    this.currentModal = null;
    this.modalSubTab = null;
    this.questsCollapsed = true;
    this.placedFurnitureExpanded = false;
    this.cozyMode = false;
    this._toastTimer = null;
    this._tickerHideTimer = null;
    this._lastTickerKey = null;
    this._hoverKey = null;
    this._hoverTipW = 0;
    this._hoverTipH = 0;
    this._hoverTipX = null;
    this._hoverTipY = null;
    this._hoverPinTimer = null;
    this._hoverPinned = false;
    this._lastAlertsSig = '';
    this._lastActiveViewId = null;
    this._lastFocusBannerSig = '';
    this._lastLiveModalSig = '';
    this._viewportW = window.innerWidth || 1280;
    this._viewportH = window.innerHeight || 800;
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
    this._mobileToyFabOpen = false;
    this._lastHideSeekSig = '';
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
      hideSeekChip: document.getElementById('hide-seek-chip'),
      mobileToyFab: document.getElementById('mobile-toy-fab'),
      mtfToggle: document.getElementById('mtf-toggle'),
      mtfIcon: document.getElementById('mtf-icon'),
      mtfFan: document.getElementById('mtf-fan'),
      coinsVal: document.getElementById('coins-value'),
      bellsVal: document.getElementById('bells-value'),
      coinsPill: document.getElementById('coins-pill'),
      bellsPill: document.getElementById('bells-pill'),
      petSwitcherBtn: document.getElementById('pet-switcher-btn'),
      activePetDot: document.getElementById('active-pet-dot'),
      activePetName: document.getElementById('active-pet-name'),
      btnPhoto: document.getElementById('btn-photo'),
      photoCommissionDot: document.getElementById('photo-commission-dot'),
      mqPhotoDot: document.getElementById('mq-photo-dot'),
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
      celebrationBackdrop: document.getElementById('celebration-backdrop'),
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
      this._viewportW = window.innerWidth || 1280;
      this._viewportH = window.innerHeight || 800;
      this.closeRadialMenu();
      schedule();
    }, { passive: true });
    window.addEventListener('orientationchange', () => {
      this._viewportW = window.innerWidth || 1280;
      this._viewportH = window.innerHeight || 800;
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
    if (count >= 7) radius = isNarrow ? 78 : 86;
    else if (count >= 6) radius = isNarrow ? 74 : 80;
    else if (count <= 4) radius = isNarrow ? 68 : 74;

    const padX = radius + 44;
    const padTop = Math.max(radius + 52, 108);
    const focusVisible = this.el?.petFocusBanner && !this.el.petFocusBanner.hidden;
    const padBottom = Math.max(radius + 64, focusVisible ? 204 : 132);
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
    const resolvedId = petId || this.selectedPetId || this.sim.pets[0]?.id || null;
    if (resolvedId) {
      this.selectedPetId = resolvedId;
      this.petDetailId = resolvedId;
      this.petDetailTab = tab ? normalizePetDetailTab(tab) : 'care';
      this._preservePetDetailOnOpen = true;
    }
    this.openSheet('pets', 'roster');
  }

  _ensureFocusBannerControls() {
    if (!this.el.focusBanner) return;
    // Einheitlicher rechter Aktions-Block (.pfb-actions) – kein doppeltes „🎥 Folgt“ links + „🔓 Frei“ rechts!
    let actionsWrap = this.el.focusBanner.querySelector('.pfb-actions');
    if (!actionsWrap) {
      actionsWrap = document.createElement('div');
      actionsWrap.className = 'pfb-actions';
      this.el.focusBanner.appendChild(actionsWrap);
    }
    if (this.el.pfbProfileBtn) {
      this.el.pfbProfileBtn.textContent = '📋 Steckbrief';
      if (this.el.pfbProfileBtn.parentNode !== actionsWrap) {
        actionsWrap.appendChild(this.el.pfbProfileBtn);
      }
    }
    if (!this.el.pfbReleaseBtn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-btn release';
      btn.id = 'pfb-release-btn';
      btn.textContent = '🎥 Lösen';
      btn.title = 'Kamera folgt diesem Tier – klicken zum freien Bewegen';
      actionsWrap.appendChild(btn);
      this.el.pfbReleaseBtn = btn;
    } else if (this.el.pfbReleaseBtn.parentNode !== actionsWrap) {
      actionsWrap.appendChild(this.el.pfbReleaseBtn);
    }
    if (this.el.pfbOverviewBtn && this.el.pfbOverviewBtn.parentNode !== actionsWrap) {
      actionsWrap.appendChild(this.el.pfbOverviewBtn);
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
      } else if (action === 'pause') {
        this.actions.onPauseGame?.();
      }
    });

    // Kompakter Versteckspiel-Hinweis-Chip
    this.el.hideSeekChip?.addEventListener('click', (e) => {
      e.stopPropagation();
      const hide = this.sim?.activeHideAndSeek;
      if (hide) {
        this.actions.onFocusHideAndSeek?.(hide);
      }
    });

    // Kompakter Touch-Spielzeug-FAB (<= 1024px)
    this.el.mtfToggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isToyActive = ['ball', 'treat', 'ribbon', 'laser'].includes(this.activeTool);
      if (isToyActive) {
        this.closeMobileToyFab();
        this.actions.onReturnToCameraTool?.();
        return;
      }
      this._setMobileToyFabOpen(!this._mobileToyFabOpen);
    });

    this.el.mtfFan?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toy]');
      if (!btn) return;
      e.stopPropagation();
      const toyId = btn.dataset.toy;
      if (!toyId) return;
      this.closeMobileToyFab();
      this.activeTool = toyId;
      this.actions.onSelectTool?.(toyId);
      this.setActiveToolUI(toyId);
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
      if (this._mobileToyFabOpen && !this.el.mobileToyFab?.contains(target)) {
        this.closeMobileToyFab();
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
    this.el.celebrationBackdrop?.addEventListener('click', (e) => {
      if (e.target === this.el.celebrationBackdrop) this.closeCelebrationReveal();
    });

    this.el.pfbProfileBtn?.addEventListener('click', () => {
      if (this.selectedPetId) {
        this.openPetProfile(this.selectedPetId, 'care');
      } else {
        this.openSheet('pets', 'roster');
      }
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
        if (this.isCelebrationOpen()) {
          e.preventDefault();
          this.closeCelebrationReveal();
          return;
        }
        if (this._radialMenuOpen) this.closeRadialMenu();
        else if (this._mobileToyFabOpen) this.closeMobileToyFab();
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
    this.closeMobileToyFab();
    this.activeTab = tab;
    if (tab !== 'play') {
      this.actions.onReturnToCameraTool?.();
    }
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
      this.closeMobileToyFab();
      this.hideHoverTooltip(true);
      this.stopTrickTrainer();
      this.closeSheet();
      this.el.petDrawer.hidden = true;
    }
    this.actions.onToggleCozy(enabled);
  }

  setActiveViewPill(viewId) {
    const normalized = viewId || 'overview';
    if (this._lastActiveViewId === normalized) return;
    this._lastActiveViewId = normalized;
    this._currentViewId = normalized;
    if (normalized !== 'overview' && ROOMS[normalized] && this.sim?.unlockedRooms?.has?.(normalized)) {
      this._selectedStyleRoomId = normalized;
    }
    this.el.roomPills.querySelectorAll('.room-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.view === normalized);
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
      <div class="intro-ribbon">💌 Einladung von Oma Erna</div>
      <h1 class="intro-title" id="intro-title">🏡 Willkommen in Schnurr &amp; Wusel!</h1>
      <p class="intro-story">Wähle dein erstes Herzens-Tier für dein eigenes kleines Tierparadies.</p>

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
              <span class="isc-check" aria-hidden="true">${isSelected ? '✓' : ''}</span>
              <span class="isc-avatar" style="--starter-coat:${escapeHtml(ch.coat || '#e69b54')}">${createPetAvatarSvg(ch)}</span>
              <span class="isc-meta">
                <span class="isc-name-line">
                  <span class="isc-name">${escapeHtml(ch.name)}</span>
                  <span class="isc-species">${escapeHtml(sp.icon)} ${escapeHtml(sp.label)}</span>
                </span>
                <span class="isc-tagline">${escapeHtml(ch.tagline || '')}</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="intro-name-row">
        <label class="intro-name-label" for="intro-pet-name">Name deines Tiers:</label>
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
        <button type="button" class="sheet-btn btn-gold intro-start-btn" id="btn-intro-start">
          ✨ Einzug starten!
        </button>
        <button type="button" class="intro-sandbox-link" id="btn-intro-sandbox">
          Freier Modus (3 Tiere direkt im Haus)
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
      this.activeTool = 'camera';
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
      if (step.actionType === 'unlockKitchen') canHighlightCta = coinsNow >= Number(ROOMS.kitchen?.unlockCost || 0);
      else if (step.actionType === 'unlockGarden') canHighlightCta = coinsNow >= Number(ROOMS.garden?.unlockCost || 0);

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
              ? `Küche öffnen (${ROOMS.kitchen.unlockCost} 🪙)`
              : step.id === 'first_care_or_trick'
                ? '1. Trick üben!'
                : step.id === 'unlock_garden'
                  ? `Garten öffnen (${ROOMS.garden.unlockCost} 🪙)`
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
      // Ruhig & aufgeräumt: Kapitel-Fortschritt lebt sauber in „St. X“ & im Haus-Buch – keine zweite gestapelte Pille über Wusel-Wünschen!
      miniPillEl.hidden = true;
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
        const cost = Number(ROOMS.kitchen?.unlockCost || 0);
        label = `🎯 Küche · ${cost} 🪙`;
        ready = coinsNow >= cost;
      } else if (step.id === 'first_care_or_trick') {
        label = `🎯 1. Trick`;
      } else if (step.id === 'unlock_garden') {
        const cost = Number(ROOMS.garden?.unlockCost || 0);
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
      const preferred = effectiveTools.find((t) => t.id === 'camera') || effectiveTools[0];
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
      const timerBarHtml = tool.id !== 'camera' ? '<span class="tool-timer-bar" aria-hidden="true"></span>' : '';
      btn.innerHTML = `<span class="tool-icon">${tool.icon}</span><span class="tool-label">${tool.name}</span>${timerBarHtml}`;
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
      litterBtn.title = 'Katzenklo in der Küche frisch machen (+8 🪙)';
      litterBtn.addEventListener('click', () => this.actions.onCleanLitter?.());
      this.el.toolBar.appendChild(litterBtn);
    }
    this._syncMobileToyFabUI();
  }

  _setMobileToyFabOpen(open) {
    this._mobileToyFabOpen = Boolean(open);
    if (this.el.mtfFan) this.el.mtfFan.hidden = !this._mobileToyFabOpen;
    if (this.el.mobileToyFab) this.el.mobileToyFab.classList.toggle('is-open', this._mobileToyFabOpen);
    if (this.el.mtfToggle) {
      this.el.mtfToggle.setAttribute('aria-expanded', this._mobileToyFabOpen ? 'true' : 'false');
    }
  }

  closeMobileToyFab() {
    if (this._mobileToyFabOpen) {
      this._setMobileToyFabOpen(false);
    }
  }

  _syncMobileToyFabUI() {
    const fab = this.el.mobileToyFab;
    const toggle = this.el.mtfToggle;
    const icon = this.el.mtfIcon;
    if (!fab || !toggle || !icon) return;
    const isToyActive = ['ball', 'treat', 'ribbon', 'laser'].includes(this.activeTool);
    fab.classList.toggle('is-active-toy', isToyActive);
    toggle.classList.toggle('is-active-toy', isToyActive);
    if (isToyActive) {
      this.closeMobileToyFab();
      icon.textContent = '✕';
      toggle.title = 'Spielzeug beenden';
      toggle.setAttribute('aria-label', 'Spielzeug beenden');
    } else {
      icon.textContent = '🧸';
      toggle.title = 'Spielzeug wählen';
      toggle.setAttribute('aria-label', 'Spielzeug wählen');
    }
    this.el.mtfFan?.querySelectorAll('.mtf-item').forEach((itemBtn) => {
      itemBtn.classList.toggle('active', itemBtn.dataset.toy === this.activeTool);
    });
  }

  setActiveToolUI(toolId) {
    this.activeTool = toolId || 'camera';
    const buttons = this.el.toolBar?.querySelectorAll('.tool-btn[data-tool]');
    let found = false;
    if (buttons && buttons.length) {
      buttons.forEach((btn) => {
        const isMatch = btn.dataset.tool === this.activeTool;
        if (isMatch) found = true;
        btn.classList.toggle('active', isMatch);
        const bar = btn.querySelector('.tool-timer-bar');
        if (bar) {
          bar.style.transform = isMatch ? 'scaleX(1)' : 'scaleX(0)';
          bar.classList.toggle('is-running', false);
        }
      });
    }
    if (!found) {
      this.renderToolBar();
    } else {
      this._syncToolBarSigOnly();
      this._syncMobileToyFabUI();
    }
  }

  _syncToolBarSigOnly() {
    const rawUnlocked = typeof this.sim.getUnlockedToolIds === 'function' ? this.sim.getUnlockedToolIds() : null;
    const unlockedToolSet = rawUnlocked instanceof Set
      ? rawUnlocked
      : (Array.isArray(rawUnlocked) && rawUnlocked.length ? new Set(rawUnlocked) : null);
    const visibleTools = unlockedToolSet ? TOOLS.filter((t) => unlockedToolSet.has(t.id)) : TOOLS;
    const effectiveTools = visibleTools.length ? visibleTools : TOOLS;
    const hasKitchen = this.sim.unlockedRooms instanceof Set ? this.sim.unlockedRooms.has('kitchen') : true;
    this._lastToolbarSig = `${effectiveTools.map((t) => t.id).join(',')}|k:${hasKitchen ? 1 : 0}|a:${this.activeTool}`;
  }

  updateToolTimerBar(ratio) {
    const activeBtn = this.el.toolBar?.querySelector('.tool-btn.active');
    const bar = activeBtn?.querySelector('.tool-timer-bar');
    if (!bar) return;
    if (ratio === null || ratio === undefined || ratio <= 0) {
      bar.style.transform = 'scaleX(0)';
      bar.classList.remove('is-running');
      return;
    }
    const clamped = Math.max(0, Math.min(1, ratio));
    bar.classList.add('is-running');
    bar.style.transform = `scaleX(${clamped.toFixed(3)})`;
  }

  renderHideAndSeekChip() {
    const chip = this.el.hideSeekChip;
    if (!chip) return;
    const hide = this.sim?.activeHideAndSeek || null;
    const expired = hide && typeof hide.expiresAt === 'number' && hide.expiresAt <= (this.sim?.time || 0);
    if (!hide || expired || this.cozyMode || this.sim?.storyStarted === false) {
      if (!chip.hidden) chip.hidden = true;
      this._lastHideSeekSig = '';
      return;
    }
    const hintText = hide.hint || `${hide.petName || 'Ein Liebling'} hat sich versteckt!`;
    const sig = `${hide.petId || ''}|${hide.room || ''}|${hide.spotId || ''}|${hintText}`;
    if (sig !== this._lastHideSeekSig || chip.hidden) {
      this._lastHideSeekSig = sig;
      chip.innerHTML = `<span class="hsc-icon" aria-hidden="true">🙈</span><span class="hsc-text"><strong>Kuckuck!</strong> ${escapeHtml(hintText)}</span><span class="hsc-cta">👀 Hinzeigen</span>`;
      chip.hidden = false;
    }
  }

  _syncPhotoCommissionBadge() {
    const comm = this.sim?.activePhotoCommission || null;
    const hasComm = Boolean(comm);
    if (this.el.photoCommissionDot) {
      this.el.photoCommissionDot.hidden = !hasComm;
    }
    if (this.el.mqPhotoDot) {
      this.el.mqPhotoDot.hidden = !hasComm;
    }
    if (this.el.btnPhoto) {
      this.el.btnPhoto.classList.toggle('has-commission', hasComm);
      this.el.btnPhoto.title = hasComm
        ? `📸 Foto-Auftrag von ${comm.from || 'Nachbarschaft'}: ${comm.title || ''}${comm.hint ? ` — ${comm.hint}` : ''}`
        : 'Polaroid-Foto knipsen';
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
    if (tip.hidden && this._hoverKey === null) return;
    this._hoverKey = null;
    this._hoverTipW = 0;
    this._hoverTipH = 0;
    this._hoverTipX = null;
    this._hoverTipY = null;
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

    const contentChanged = this._hoverKey !== key;
    if (contentChanged) {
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

    if (tip.hidden) {
      tip.hidden = false;
    }
    if (contentChanged || !this._hoverTipW || !this._hoverTipH) {
      this._hoverTipW = tip.offsetWidth || 240;
      this._hoverTipH = tip.offsetHeight || 90;
    }
    const vw = this._viewportW || window.innerWidth;
    const vh = this._viewportH || window.innerHeight;
    const w = this._hoverTipW;
    const h = this._hoverTipH;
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

    const tx = Math.round(Math.max(pad, Math.min(vw - w - pad, left)));
    const ty = Math.round(Math.max(pad, Math.min(vh - h - pad, top)));

    if (tx !== this._hoverTipX || ty !== this._hoverTipY) {
      this._hoverTipX = tx;
      this._hoverTipY = ty;
      tip.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }
    if (!tip.classList.contains('visible')) {
      tip.classList.add('visible');
    }

    if (pinned && durationMs > 0) {
      this._hoverPinTimer = setTimeout(() => {
        this.hideHoverTooltip(true);
      }, durationMs);
    }
  }

  updateFocusBanner(pet) {
    if (!this.el.focusBanner) return;
    if (!pet || this.cozyMode || this._trickTrainer) {
      if (this._lastFocusBannerSig !== '') {
        this._lastFocusBannerSig = '';
        this.el.focusBanner.hidden = true;
        this.el.momentTicker?.classList.remove('hidden-by-focus');
      }
      return;
    }
    const emo = pet.mind.getEmotionState ? pet.mind.getEmotionState(pet.state, this.sim.hour) : pet.mind.getMoodSummary();
    const roomName = ROOMS[pet.room]?.name || pet.room;
    const moodText = `${emo.emoji} ${emo.label}`;
    const cueText = pet.bodyLanguage || emo.bodyLanguage || pet.actionLabel || 'Schaut sich gemütlich um.';
    const sig = `${pet.id}|${pet.name}|${pet.room}|${moodText}|${cueText}`;
    if (this._lastFocusBannerSig === sig) return;
    this._lastFocusBannerSig = sig;

    if (this.el.focusBanner.hidden) {
      this.el.focusBanner.hidden = false;
      this.el.momentTicker?.classList.add('hidden-by-focus');
    }
    if (this.el.pfbIcon.dataset.petId !== pet.id) {
      this.el.pfbIcon.dataset.petId = pet.id;
      this.el.pfbIcon.innerHTML = createPetAvatarSvg(pet);
    }
    this.el.pfbName.textContent = pet.name;
    this.el.pfbRoom.textContent = roomName;
    this.el.pfbMood.textContent = moodText;
    if (this.el.pfbFollowBadge && this.el.pfbFollowBadge.textContent !== followState) {
      this.el.pfbFollowBadge.textContent = followState;
    }
    this.el.pfbCue.textContent = cueText;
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

  syncKnownHouseLevel(levelOverride = null) {
    const lvl = Number.isFinite(levelOverride)
      ? Math.max(1, Math.floor(levelOverride))
      : (getHouseProgressData(this.sim).level || 1);
    this._lastKnownHouseLevel = lvl;
  }

  isCelebrationOpen() {
    return Boolean(this._activeCelebration && this.el.celebrationBackdrop && !this.el.celebrationBackdrop.hidden);
  }

  showCelebrationReveal(opts = {}) {
    const el = this.el.celebrationBackdrop;
    if (!el || !opts || !opts.title) return false;
    if (!opts.force && (performance.now() - this._bootAt < 2000)) return false;
    if (this.sim?.storyStarted === false) return false;
    if (this.el.introBackdrop && !this.el.introBackdrop.hidden) return false;

    const accent = opts.accent === 'rose' || opts.accent === 'mint' ? opts.accent : 'gold';
    const item = {
      eyebrow: opts.eyebrow || '✨ Neu erhalten!',
      icon: opts.icon || '🎁',
      avatarHtml: opts.avatarHtml || (opts.petForAvatar ? createPetAvatarSvg(opts.petForAvatar) : null),
      swatch: opts.swatch && typeof opts.swatch === 'object' ? opts.swatch : null,
      title: String(opts.title),
      subtitle: opts.subtitle ? String(opts.subtitle) : '',
      rewardPill: opts.rewardPill ? String(opts.rewardPill) : '',
      accent,
      primaryLabel: opts.primaryLabel || '✨ Super!',
      onPrimary: typeof opts.onPrimary === 'function' ? opts.onPrimary : null,
      secondaryLabel: opts.secondaryLabel ? String(opts.secondaryLabel) : null,
      onSecondary: typeof opts.onSecondary === 'function' ? opts.onSecondary : null,
      soundKind: opts.soundKind || 'fanfare',
      confettiPos: Array.isArray(opts.confettiPos) ? opts.confettiPos : null,
      petSpecies: opts.petSpecies || opts.petForAvatar?.species || null
    };

    this._celebrationQueue.push(item);
    if (!this._activeCelebration) {
      this._showNextCelebration();
    } else {
      this._updateCelebrationQueueHint();
    }
    return true;
  }

  _updateCelebrationQueueHint() {
    const hintEl = this.el.celebrationBackdrop?.querySelector('.celeb-queue-hint');
    if (!hintEl) return;
    const more = this._celebrationQueue.length;
    if (more > 0) {
      hintEl.hidden = false;
      hintEl.textContent = more === 1
        ? '✨ Noch 1 weitere Überraschung wartet!'
        : `✨ Noch ${more} weitere Überraschungen warten!`;
    } else {
      hintEl.hidden = true;
      hintEl.textContent = '';
    }
  }

  _showNextCelebration() {
    const el = this.el.celebrationBackdrop;
    if (!el) return;
    if (this._celebrationNextTimer) {
      clearTimeout(this._celebrationNextTimer);
      this._celebrationNextTimer = null;
    }
    if (this._celebrationCloseTimer) {
      clearTimeout(this._celebrationCloseTimer);
      this._celebrationCloseTimer = null;
    }
    const item = this._celebrationQueue.shift();
    if (!item) {
      this._activeCelebration = null;
      el.hidden = true;
      el.classList.remove('is-open', 'is-closing');
      el.innerHTML = '';
      return;
    }

    this._activeCelebration = item;
    this.closeRadialMenu?.();
    this.closeMobileMenu?.();
    this.hideHoverTooltip?.(true);

    const sparkles = [
      { ch: '✨', tx: '-74px', ty: '-54px', rot: '-18deg', sc: 1.08, delay: '0.03s' },
      { ch: '⭐', tx: '72px', ty: '-58px', rot: '22deg', sc: 1.0, delay: '0.06s' },
      { ch: '🌟', tx: '-84px', ty: '6px', rot: '-26deg', sc: 1.12, delay: '0.09s' },
      { ch: '✨', tx: '86px', ty: '8px', rot: '16deg', sc: 0.96, delay: '0.05s' },
      { ch: '⭐', tx: '-56px', ty: '54px', rot: '-14deg', sc: 0.92, delay: '0.12s' },
      { ch: '🌟', tx: '58px', ty: '52px', rot: '24deg', sc: 1.04, delay: '0.10s' },
      { ch: '✦', tx: '0px', ty: '-72px', rot: '0deg', sc: 1.15, delay: '0.02s' },
      { ch: '✨', tx: '-34px', ty: '-66px', rot: '-12deg', sc: 0.85, delay: '0.14s' },
      { ch: '✦', tx: '36px', ty: '-64px', rot: '15deg', sc: 0.88, delay: '0.11s' },
      { ch: '⭐', tx: '0px', ty: '66px', rot: '10deg', sc: 0.86, delay: '0.15s' }
    ];

    const medallionInner = item.avatarHtml
      ? item.avatarHtml
      : `<span aria-hidden="true">${escapeHtml(item.icon)}</span>`;

    const swatchHtml = item.swatch
      ? `
        <div class="celeb-swatch-bar" aria-hidden="true">
          <span class="celeb-swatch-dot" style="background:${escapeHtml(item.swatch.wallHex || '#f4ead8')}"></span>
          <span class="celeb-swatch-dot" style="background:${escapeHtml(item.swatch.accentHex || '#d6b084')}"></span>
          <span class="celeb-swatch-dot" style="background:${escapeHtml(item.swatch.floorHex || '#c99b6d')}"></span>
        </div>
      `
      : '';

    const moreCount = this._celebrationQueue.length;
    const queueHintText = moreCount === 1
      ? '✨ Noch 1 weitere Überraschung wartet!'
      : moreCount > 1
        ? `✨ Noch ${moreCount} weitere Überraschungen warten!`
        : '';

    el.innerHTML = `
      <div class="celeb-stage celeb-accent-${escapeHtml(item.accent)}">
        <div class="celeb-card">
          <div class="celeb-eyebrow">${escapeHtml(item.eyebrow)}</div>
          <div class="celeb-hero" aria-hidden="true">
            <div class="celeb-sunrays"></div>
            <div class="celeb-sparkles">
              ${sparkles.map((s) => `<span class="celeb-spark" style="--tx:${s.tx};--ty:${s.ty};--rot:${s.rot};--sc:${s.sc};--delay:${s.delay}">${s.ch}</span>`).join('')}
            </div>
            <div class="celeb-medallion${item.avatarHtml ? ' has-avatar' : ''}">${medallionInner}</div>
          </div>
          <h2 class="celeb-title" id="celeb-title">${escapeHtml(item.title)}</h2>
          ${item.subtitle ? `<p class="celeb-subtitle">${formatWithCoins(item.subtitle)}</p>` : ''}
          ${swatchHtml}
          ${item.rewardPill ? `<div class="celeb-reward-pill">${formatWithCoins(item.rewardPill)}</div>` : ''}
          <div class="celeb-actions">
            <button type="button" class="sheet-btn btn-gold full celeb-primary-btn" id="celeb-primary-btn">${formatWithCoins(item.primaryLabel)}</button>
            ${item.secondaryLabel ? `<button type="button" class="sheet-btn btn-soft full celeb-secondary-btn" id="celeb-secondary-btn">${formatWithCoins(item.secondaryLabel)}</button>` : ''}
          </div>
          <div class="celeb-queue-hint"${moreCount > 0 ? '' : ' hidden'}>${escapeHtml(queueHintText)}</div>
        </div>
      </div>
    `;

    el.querySelector('#celeb-primary-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeCelebrationReveal({ runCallback: item.onPrimary });
    });
    el.querySelector('#celeb-secondary-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeCelebrationReveal({ runCallback: item.onSecondary });
    });

    el.classList.remove('is-open', 'is-closing');
    el.hidden = false;
    void el.offsetWidth;
    requestAnimationFrame(() => {
      if (this._activeCelebration === item && !el.hidden) {
        el.classList.add('is-open');
      }
    });

    this.callbacks?.onCelebrationOpen?.(item);
  }

  closeCelebrationReveal({ runCallback = null } = {}) {
    const el = this.el.celebrationBackdrop;
    if (!el || !this._activeCelebration) return;
    if (this._celebrationCloseTimer) {
      clearTimeout(this._celebrationCloseTimer);
      this._celebrationCloseTimer = null;
    }

    const cb = typeof runCallback === 'function' ? runCallback : null;
    this._activeCelebration = null;
    el.classList.remove('is-open');
    el.classList.add('is-closing');

    if (cb) {
      try {
        cb();
      } catch (err) {
        console.warn('Celebration callback error:', err);
      }
    }

    const hasNext = this._celebrationQueue.length > 0;
    this._celebrationCloseTimer = setTimeout(() => {
      this._celebrationCloseTimer = null;
      if (this._activeCelebration) return;
      el.hidden = true;
      el.classList.remove('is-closing', 'is-open');
      el.innerHTML = '';
      if (hasNext || this._celebrationQueue.length > 0) {
        this._celebrationNextTimer = setTimeout(() => {
          this._celebrationNextTimer = null;
          if (!this._activeCelebration && this._celebrationQueue.length > 0) {
            this._showNextCelebration();
          }
        }, 120);
      }
    }, 170);
  }

  renderProgressPill(prog = null) {
    if (!this.el.progressPill) return;
    const p = prog || getHouseProgressData(this.sim);
    const curLvl = Number(p.level || 1);
    if (curLvl < this._lastKnownHouseLevel) {
      this._lastKnownHouseLevel = curLvl;
    } else if (curLvl > this._lastKnownHouseLevel) {
      const prevLvl = this._lastKnownHouseLevel;
      this._lastKnownHouseLevel = curLvl;
      if (this.sim?.storyStarted !== false && (performance.now() - this._bootAt >= 2000)) {
        this.showCelebrationReveal({
          eyebrow: '🌟 Neue Haus-Stufe!',
          icon: p.icon || '🌟',
          title: `Haus-Stufe ${curLvl} erreicht!`,
          subtitle: `Dein Puppenhaus ist jetzt „${p.title}“! Neue Möbel, Accessoires & Abenteuer warten auf dich.`,
          rewardPill: p.nextMilestone?.title
            ? `🎯 Nächstes Ziel: ${p.nextMilestone.title}`
            : `⭐ Stufe ${prevLvl} → Stufe ${curLvl}`,
          accent: 'gold',
          primaryLabel: '✨ Weiter!',
          secondaryLabel: '🏆 Fortschritt ansehen',
          onSecondary: () => this.openSheet('progress'),
          soundKind: 'levelUp'
        });
      }
    }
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
      this._statusAlertsExpanded = false;
      if (!bar.hidden || this._lastAlertsSig !== '__HIDDEN__') {
        bar.hidden = true;
        bar.innerHTML = '';
        this._lastAlertsSig = '__HIDDEN__';
        this._syncTopbarOffsets();
      }
      return;
    }

    // Maximal 1 ruhige Prioritäts-Pille + kompaktes „+N“-Aufklapp-Badge (kein Überladen / kein Überlappen!)
    const primary = alerts[0];
    const rest = alerts.slice(1);
    const overflow = rest.length;
    if (overflow === 0) this._statusAlertsExpanded = false;
    const expanded = Boolean(this._statusAlertsExpanded && overflow > 0);

    const sig =
      alerts.map((a) => `${a.id}:${a.severity}:${a.icon}:${a.label}`).join('|') +
      `|exp:${expanded ? 1 : 0}`;
    if (sig === this._lastAlertsSig && !bar.hidden) return;
    this._lastAlertsSig = sig;

    bar.hidden = false;
    bar.innerHTML = '';

    const row = document.createElement('div');
    row.className = 'status-alert-row';

    const shortLabel = getCompactAlertLabel(primary, this.sim);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `status-alert-pill sev-${primary.severity}`;
    btn.title = primary.detail || primary.label;
    btn.innerHTML = `<span class="sap-dot" aria-hidden="true"></span><span class="sap-icon">${escapeHtml(primary.icon)}</span><span class="sap-label">${escapeHtml(shortLabel || primary.label)}</span><span class="sap-label-short">${escapeHtml(shortLabel)}</span>`;
    btn.addEventListener('click', () => {
      this._statusAlertsExpanded = false;
      this._executeGoalOrAlertAction(primary.action, primary.target, primary);
    });
    row.appendChild(btn);

    if (overflow > 0) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = `status-alert-pill sev-more${expanded ? ' active' : ''}`;
      moreBtn.title = expanded
        ? 'Weitere Hinweise einklappen'
        : `Noch ${overflow} weitere Hinweise anzeigen`;
      moreBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      moreBtn.textContent = expanded ? '✕' : `+${overflow}`;
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._statusAlertsExpanded = !this._statusAlertsExpanded;
        this._lastAlertsSig = '';
        this.renderStatusAlerts();
      });
      row.appendChild(moreBtn);
    }

    bar.appendChild(row);

    if (expanded && rest.length > 0) {
      const list = document.createElement('div');
      list.className = 'status-alert-dropdown';
      for (const alert of rest) {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = `status-alert-drop-item sev-${alert.severity}`;
        item.title = alert.detail || alert.label;
        item.innerHTML = `<span class="sap-dot" aria-hidden="true"></span><span class="sap-icon">${escapeHtml(alert.icon)}</span><span class="sadi-label">${escapeHtml(alert.label)}</span>`;
        item.addEventListener('click', () => {
          this._statusAlertsExpanded = false;
          this._lastAlertsSig = '';
          this.renderStatusAlerts();
          this._executeGoalOrAlertAction(alert.action, alert.target, alert);
        });
        list.appendChild(item);
      }
      bar.appendChild(list);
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
    el.title = 'Klicken, um mit der Kamera direkt hinzufliegen';
    el.innerHTML = `
      <div class="eb-top">
        <span class="eb-icon" aria-hidden="true">${escapeHtml(icon)}</span>
        <div class="eb-copy">
          <div class="eb-head-row">
            <span class="eb-eyebrow">🎉 Live-Event · 👀 Hinsehen</span>
            <span class="eb-timer">${remainingSec}s</span>
          </div>
          <div class="eb-title">${escapeHtml(title)}</div>
        </div>
      </div>
      <p class="eb-desc">${escapeHtml(desc)}</p>
      <div class="eb-bar" aria-hidden="true"><div class="eb-bar-fill" style="width:${pct}%"></div></div>
      <button type="button" class="sheet-btn btn-gold full eb-cta-btn" id="eb-claim-btn">${escapeHtml(ctaText)}</button>
    `;
    el.hidden = false;
    el.onclick = (e) => {
      if (e.target.closest('#eb-claim-btn')) return;
      e.stopPropagation();
      this.actions.onFocusHouseEvent?.(ev.id);
    };
    el.querySelector('#eb-claim-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onClaimHouseEvent?.(ev.id);
    });
  }

  _executeGoalOrAlertAction(actionType, target = null, meta = null) {
    const act = String(actionType || '').toLowerCase();
    const metaId = String(meta?.id || '');

    if (
      act === 'focusmischiefprop' ||
      act === 'mischiefprop' ||
      metaId.startsWith('prop_') ||
      metaId === 'mischief_props'
    ) {
      this.closeSheet();
      const propId = metaId.startsWith('prop_') ? metaId.slice(5) : null;
      if (typeof this.actions.onStatusAlertClick === 'function') {
        this.actions.onStatusAlertClick('mischiefProp', propId || target, {
          ...(meta || {}),
          propId,
          roomId: target
        });
      } else {
        const roomId = target && ROOMS[target] ? target : 'living';
        this.actions.onSelectView?.(roomId);
      }
      return;
    }
    if (act === 'focusevent' || act === 'event') {
      this.closeSheet();
      this.actions.onFocusHouseEvent?.(target || this.sim?.activeHouseEvent?.id || null);
      return;
    }
    if (act === 'openpetvet' || act === 'vet') {
      const petId = target || this.sim.pets.find((p) => getPetHealthInfo(p).isAilment)?.id || this.sim.pets[0]?.id;
      if (petId) {
        if (typeof this.actions.onStatusAlertClick === 'function') {
          this.actions.onStatusAlertClick('vet', petId, meta);
        } else {
          this.actions.onFocusPet?.(petId);
        }
        this.openPetProfile(petId, 'care');
      } else {
        this.openSheet('pets', 'roster');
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
      if (typeof this.actions.onStatusAlertClick === 'function') {
        this.actions.onStatusAlertClick('bowls', target || 'kitchen', meta);
      } else {
        this.actions.onSelectView?.('kitchen');
      }
      this.toast('🥣 Näpfe in der Küche – klicke auf die Näpfe oder unten auf „Näpfe füllen“!');
      return;
    }
    if (act === 'focuslitter' || act === 'litter' || act === 'cleanlitter') {
      this.closeSheet();
      if (typeof this.actions.onStatusAlertClick === 'function') {
        this.actions.onStatusAlertClick('litter', target || 'kitchen', meta);
      } else {
        this.actions.onSelectView?.('kitchen');
      }
      this.toast('🧹 Das Katzenklo in der Küche wartet auf Reinigung (+8 🪙)!');
      return;
    }
    if (act === 'focusmailbox' || act === 'mailbox') {
      this.closeSheet();
      if (typeof this.actions.onStatusAlertClick === 'function') {
        this.actions.onStatusAlertClick('mailbox', target, meta);
      } else if (typeof this.actions.onFocusMailbox === 'function') {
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

  _buildLiveModalSignature(progOverride = null) {
    const kind = this.currentModal;
    if (kind !== 'pets' && kind !== 'progress') return '';
    const coins = Math.floor(this.sim.coins || 0);
    const bells = Math.floor(this.sim.bells || 0);
    if (kind === 'pets') {
      const petsSig = this.sim.pets.map((p) => {
        const m = p.mind || {};
        const h = getPetHealthInfo(p);
        return [
          p.id,
          p.name,
          p.room,
          p.accessory || '',
          Math.round((1 - (m.hunger ?? 0.25)) * 100),
          Math.round((1 - (m.thirst ?? 0.2)) * 100),
          Math.round((m.energy ?? 0.75) * 100),
          Math.round((m.happiness ?? 0.8) * 100),
          Math.round((m.hygiene ?? m.cleanliness ?? 0.8) * 100),
          Math.round((1 - (m.bowel ?? 0.15)) * 100),
          Math.round((m.bond ?? 0) * 100),
          p.state || '',
          h.healthPct,
          h.condition || '',
          h.vaccinated ? 1 : 0,
          h.vetCheckups
        ].join(':');
      }).join(',');
      return `pets|${this.modalSubTab || ''}|${this.petDetailId || ''}|${this.petDetailTab || ''}|${coins}|${bells}|${this.sim.unlockedRooms?.size || 0}|${petsSig}`;
    }
    const p = progOverride || getHouseProgressData(this.sim);
    const questsSig = (this.sim.activeQuests || [])
      .map((q) => `${q.id}:${Math.floor(q.progress || 0)}:${q.completed ? 1 : 0}`)
      .join(',');
    const msDone = (p.milestones || []).filter((m) => m.done).length;
    const nm = p.nextMilestone;
    const nmSig = nm ? `${nm.id || nm.title}:${nm.pct}:${nm.progressText || ''}` : '';
    return `progress|${coins}|${bells}|${p.level}|${p.xp}|${p.levelPct}|${msDone}|${nmSig}|${this._expandedProgressChapterId ?? ''}|${this.sim.unlockedRooms?.size || 0}|${this.sim.pets.length}|${questsSig}`;
  }

  refreshLiveStatus() {
    const coinsStr = String(Math.floor(this.sim.coins));
    if (this.el.coinsVal.textContent !== coinsStr) this.el.coinsVal.textContent = coinsStr;
    const bellsStr = String(Math.floor(this.sim.bells));
    if (this.el.bellsVal.textContent !== bellsStr) this.el.bellsVal.textContent = bellsStr;
    this._syncRoomPills();
    this._syncSeasonButton();
    this.syncWeatherButton();
    const prog = getHouseProgressData(this.sim);
    this.renderProgressPill(prog);
    this.renderStatusAlerts();
    this.renderHideAndSeekChip();
    this._syncPhotoCommissionBadge();
    this.renderChapterGuide();
    this.refreshHouseEventBanner();
    this._syncToolBarIfNeeded();
    this._updateDockBadges();

    const feedBtn = document.getElementById('btn-refill-bowls');
    if (feedBtn) {
      const bowlsNeedRefill = (this.sim.bowls.max - this.sim.bowls.food) + (this.sim.bowls.max - this.sim.bowls.water) >= 0.08;
      const feedSig = bowlsNeedRefill ? '1' : '0';
      if (feedBtn.dataset.lastSig !== feedSig) {
        feedBtn.dataset.lastSig = feedSig;
        feedBtn.classList.toggle('needed', bowlsNeedRefill);
        feedBtn.innerHTML = bowlsNeedRefill
          ? '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe füllen</span>'
          : '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe voll</span>';
      }
    }
    const litterBtn = document.getElementById('btn-clean-litter');
    if (litterBtn) {
      const isDirty = (this.sim.litterDirt || 0) >= 0.25;
      const litterSig = isDirty ? '1' : '0';
      if (litterBtn.dataset.lastSig !== litterSig) {
        litterBtn.dataset.lastSig = litterSig;
        litterBtn.classList.toggle('dirty', isDirty);
        litterBtn.innerHTML = isDirty
          ? '<span class="tool-icon">🧹</span><span class="tool-label">Klo säubern!</span>'
          : '<span class="tool-icon">🧹</span><span class="tool-label">Katzenklo</span>';
      }
    }

    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'SELECT') return;

    if (!this.el.petDrawer.hidden) {
      const prevScroll = this.el.petDrawer.scrollTop;
      this.renderPetDrawer();
      this.el.petDrawer.scrollTop = prevScroll;
    } else if (this.currentModal === 'pets' || this.currentModal === 'progress') {
      const liveSig = this._buildLiveModalSignature(prog);
      if (liveSig !== this._lastLiveModalSig) {
        this._lastLiveModalSig = liveSig;
        const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
        this.renderModalContent();
        if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
      }
    }
  }

  refreshAll() {
    const coinsStr = String(Math.floor(this.sim.coins));
    if (this.el.coinsVal.textContent !== coinsStr) this.el.coinsVal.textContent = coinsStr;
    const bellsStr = String(Math.floor(this.sim.bells));
    if (this.el.bellsVal.textContent !== bellsStr) this.el.bellsVal.textContent = bellsStr;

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
    this.renderHideAndSeekChip();
    this._syncPhotoCommissionBadge();
    this.renderChapterGuide();
    this.refreshHouseEventBanner();
    this.renderQuests(prog);
    this._syncToolBarIfNeeded();

    const feedBtn = document.getElementById('btn-refill-bowls');
    if (feedBtn) {
      const bowlsNeedRefill = (this.sim.bowls.max - this.sim.bowls.food) + (this.sim.bowls.max - this.sim.bowls.water) >= 0.08;
      const feedSig = bowlsNeedRefill ? '1' : '0';
      if (feedBtn.dataset.lastSig !== feedSig) {
        feedBtn.dataset.lastSig = feedSig;
        feedBtn.classList.toggle('needed', bowlsNeedRefill);
        feedBtn.innerHTML = bowlsNeedRefill
          ? '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe füllen</span>'
          : '<span class="tool-icon">🥣</span><span class="tool-label">Näpfe voll</span>';
      }
    }
    const litterBtn = document.getElementById('btn-clean-litter');
    if (litterBtn) {
      const isDirty = (this.sim.litterDirt || 0) >= 0.25;
      const litterSig = isDirty ? '1' : '0';
      if (litterBtn.dataset.lastSig !== litterSig) {
        litterBtn.dataset.lastSig = litterSig;
        litterBtn.classList.toggle('dirty', isDirty);
        litterBtn.innerHTML = isDirty
          ? '<span class="tool-icon">🧹</span><span class="tool-label">Klo säubern!</span>'
          : '<span class="tool-icon">🧹</span><span class="tool-label">Katzenklo</span>';
      }
    }

    this._updateDockBadges();
    this.updateMusicBadge(this.sim.unseenTrackUnlocks || 0);
    if (!this.el.petDrawer.hidden) {
      const prevScroll = this.el.petDrawer.scrollTop;
      this.renderPetDrawer();
      this.el.petDrawer.scrollTop = prevScroll;
    }
    if (this.currentModal) {
      this._lastLiveModalSig = '';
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
    if (!pet) return 'care';
    const saved = this.petCardTabs.get(pet.id);
    if (saved) return normalizePetDetailTab(saved);
    return 'care';
  }

  _buildPetSummaryCardHtml(pet, { isDrawer = false } = {}) {
    const mind = pet.mind || {};
    const care = getPetCareSummaryData(this.sim, pet);
    const healthSum = care.healthInfo;
    const bondBadge = getWarmBondBadge(mind.bond);
    const accMeta = getPetAccessoryMeta(pet.accessory);
    const highlight = getPetPrimaryHighlight(this.sim, pet, care);
    const speciesLabel = SPECIES[pet.species]?.label || pet.species;
    const roomName = ROOMS[pet.room]?.name || pet.room || 'Haus';
    const needsVetBtn = healthSum.isAilment || !healthSum.vaccinated;

    const byId = Object.fromEntries([...(care.core || []), ...(care.wellbeing || [])].map((n) => [n.id, n]));
    const fourBars = [
      { icon: '🍗', label: 'Satt', pct: byId.satiety?.pct ?? 80 },
      { icon: '💧', label: 'Wasser', pct: byId.hydration?.pct ?? 80 },
      { icon: '⚡', label: 'Energie', pct: byId.energy?.pct ?? 80 },
      { icon: '💛', label: 'Laune', pct: byId.joy?.pct ?? 80 }
    ];

    const statusStripHtml = highlight
      ? `
        <div class="pet-lite-alert sev-${escapeHtml(highlight.severity)}">
          <div class="pla-copy">
            <span class="pla-icon" aria-hidden="true">${escapeHtml(highlight.icon)}</span>
            <span class="pla-text">${escapeHtml(highlight.text)}</span>
          </div>
          <button type="button" class="pla-action-btn" data-pet-quick-help="${escapeHtml(pet.id)}" data-help-action="${escapeHtml(highlight.action)}">
            ${escapeHtml(highlight.actionLabel)}
          </button>
        </div>
      `
      : `
        <div class="pet-lite-ok-row">
          <span class="pet-lite-ok-chip">✨ Rundum glücklich</span>
        </div>
      `;

    return `
      <article class="pet-lite-card${isDrawer ? ' in-drawer' : ''}${highlight?.severity === 'urgent' ? ' is-urgent' : ''}" data-pet-card="${escapeHtml(pet.id)}">
        <header class="pet-lite-head">
          <div class="pet-lite-avatar" style="border-color:${escapeHtml(pet.coat || '#e8d8c3')}">
            ${createPetAvatarSvg(pet)}
            ${accMeta ? `<span class="pet-lite-acc" title="${escapeHtml(accMeta.name)}" aria-label="Trägt ${escapeHtml(accMeta.name)}">${escapeHtml(accMeta.icon)}</span>` : ''}
          </div>
          <div class="pet-lite-id">
            <h3 class="pet-lite-name">${escapeHtml(pet.name)}</h3>
            <div class="pet-lite-sub">${escapeHtml(speciesLabel)} · ${escapeHtml(roomName)}</div>
          </div>
          <span class="pet-bond-badge tone-${bondBadge.tone}">${bondBadge.icon} ${escapeHtml(bondBadge.label)}</span>
        </header>

        ${statusStripHtml}

        <div class="pet-lite-bars" aria-label="Bedürfnisse von ${escapeHtml(pet.name)}">
          ${fourBars.map((b) => {
            const tone = trafficTone(b.pct);
            return `
              <div class="plb-item tone-${tone}" title="${b.label}: ${b.pct}%">
                <div class="plb-top">
                  <span class="plb-icon" aria-hidden="true">${b.icon}</span>
                  <span class="plb-pct">${b.pct}%</span>
                </div>
                <div class="plb-track"><div class="plb-fill tone-${tone}" style="width:${b.pct}%"></div></div>
              </div>
            `;
          }).join('')}
        </div>

        <footer class="pet-lite-actions">
          <button type="button" class="sheet-btn btn-soft" data-pet-show="${escapeHtml(pet.id)}">👁️ Zeigen</button>
          ${needsVetBtn
            ? `<button type="button" class="sheet-btn btn-coral" data-pet-vet="${escapeHtml(pet.id)}">🩺 Arzt</button>`
            : `<button type="button" class="sheet-btn btn-gold-soft" data-pet-style="${escapeHtml(pet.id)}">👑 Stylen</button>`}
          <button type="button" class="sheet-btn btn-soft-accent" data-pet-details="${escapeHtml(pet.id)}">Details ›</button>
        </footer>
      </article>
    `;
  }

  _buildPetCardHtml(pet, opts = {}) {
    return this._buildPetSummaryCardHtml(pet, opts);
  }

  _buildPetDetailViewHtml(pet) {
    const mind = pet.mind || {};
    const care = getPetCareSummaryData(this.sim, pet);
    const healthSum = care.healthInfo;
    const bondBadge = getWarmBondBadge(mind.bond);
    const accMeta = getPetAccessoryMeta(pet.accessory);
    const speciesLabel = SPECIES[pet.species]?.label || pet.species;
    const roomName = ROOMS[pet.room]?.name || pet.room || 'Haus';
    const activeTab = normalizePetDetailTab(this.petDetailTab || 'care');
    this.petDetailTab = activeTab;

    const condMeta = healthSum.conditionMeta;
    const treatCost = condMeta?.treatCost ?? 20;
    const treatLabel = condMeta?.treatLabel || 'Behandeln';
    const checkupDue = healthSum.condition === 'checkupDue';
    const coinsNow = Math.floor(this.sim.coins || 0);
    const careDot = healthSum.isAilment
      ? '<span class="pdp-dot urgent" aria-hidden="true"></span>'
      : (!healthSum.vaccinated || checkupDue ? '<span class="pdp-dot warn" aria-hidden="true"></span>' : '');

    let panelHtml = '';
    if (activeTab === 'care') {
      const statusText = condMeta
        ? `${condMeta.icon} ${condMeta.label}${condMeta.desc ? ` – ${condMeta.desc}` : ''}`
        : !healthSum.vaccinated
          ? `💉 ${pet.name} freut sich auf die Schutzimpfung bei Dr. Sonnenschein.`
          : `💚 Pudelwohl! ${pet.name} ist topfit und gesund.`;
      const ownedAccs = getPetAccessoriesCatalog().filter((i) => this.sim.ownedAccessories?.has?.(i.id));

      panelHtml = `
        <section class="detail-flat-card">
          <div class="dfc-head">
            <h4>🩺 Dr. Sonnenschein</h4>
            <div class="dfc-pills">
              <span class="dfc-pill ${healthSum.healthPct < 60 ? 'warn' : 'good'}">💚 ${healthSum.healthPct}%</span>
              <span class="dfc-pill ${healthSum.vaccinated ? 'good' : 'warn'}">${healthSum.vaccinated ? '🛡️ Geimpft' : '💉 Offen'}</span>
            </div>
          </div>
          <p class="dfc-note">${escapeHtml(statusText)}</p>
          <div class="dfc-btn-stack">
            ${healthSum.isAilment ? `
              <button type="button" class="sheet-btn btn-coral full" data-vet-pet="${escapeHtml(pet.id)}" data-vet-service="treat" ${coinsNow < treatCost ? 'disabled' : ''}>
                🩹 ${escapeHtml(treatLabel)} · ${treatCost} ${coinIcon()}
              </button>
            ` : ''}
            ${!healthSum.vaccinated ? `
              <button type="button" class="sheet-btn btn-gold full" data-vet-pet="${escapeHtml(pet.id)}" data-vet-service="vaccinate" ${coinsNow < 25 ? 'disabled' : ''}>
                💉 Impfen · 25 ${coinIcon()}
              </button>
            ` : ''}
            <button type="button" class="sheet-btn ${checkupDue ? 'btn-gold' : 'btn-soft'} full" data-vet-pet="${escapeHtml(pet.id)}" data-vet-service="checkup" ${coinsNow < 15 ? 'disabled' : ''}>
              🩺 Check-up · 15 ${coinIcon()}
            </button>
          </div>
        </section>

        <section class="detail-flat-card">
          <div class="dfc-head">
            <h4>✨ Pflege &amp; Nähe</h4>
          </div>
          <div class="dfc-btn-grid">
            <button type="button" class="sheet-btn btn-soft" data-detail-brush="${escapeHtml(pet.id)}">🪮 Fell bürsten</button>
            <button type="button" class="sheet-btn btn-soft" data-detail-pickup="${escapeHtml(pet.id)}">🫳 Tragen</button>
            <button type="button" class="sheet-btn btn-soft" data-detail-style="${escapeHtml(pet.id)}">👑 Stylen</button>
            <button type="button" class="sheet-btn btn-soft" data-detail-show="${escapeHtml(pet.id)}">👁️ Zeigen</button>
          </div>
          ${ownedAccs.length ? `
            <div class="dfc-acc-row">
              <label for="detail-acc-select">🎀 Accessoire</label>
              <select id="detail-acc-select" class="dfc-select" data-acc-pet="${escapeHtml(pet.id)}">
                <option value="">Keines</option>
                ${ownedAccs.map((a) => `<option value="${escapeHtml(a.id)}" ${pet.accessory === a.id ? 'selected' : ''}>${a.icon} ${escapeHtml(a.name)}</option>`).join('')}
              </select>
            </div>
          ` : ''}
        </section>
      `;
    } else if (activeTab === 'tricks') {
      const catalog = Array.isArray(TRICKS) ? TRICKS : [];
      const learnedTricks = catalog
        .map((t) => ({ trick: t, prog: getPetTrickProgress(pet, t.id) }))
        .filter((entry) => entry.prog.level >= 1);
      const uniqueTraits = getUniquePetTraits(pet, 3);
      const mannersInfo = getPetMannersInfo(pet);
      const activeMischief = getActivePetMischief(pet, this.sim.time);
      const nowSentence = pet.actionLabel
        ? `${pet.name}: ${pet.actionLabel}.`
        : `${pet.name} erkundet entspannt das ${roomName}.`;

      panelHtml = `
        <section class="detail-flat-card">
          <div class="dfc-head">
            <h4>🎓 Tricks (${learnedTricks.length}/${catalog.length || 6})</h4>
          </div>
          ${learnedTricks.length ? `
            <div class="detail-trick-chips">
              ${learnedTricks.map(({ trick, prog }) => `
                <span class="detail-trick-chip">
                  <span>${escapeHtml(trick.icon)} ${escapeHtml(trick.name)}</span>
                  <span class="dtc-stars">${formatMasteryStars(prog.level, 3)}</span>
                </span>
              `).join('')}
            </div>
          ` : `<p class="dfc-note">${escapeHtml(pet.name)} hat noch keinen Trick gelernt – probiert den ersten aus!</p>`}
          <button type="button" class="sheet-btn btn-gold full" data-detail-tricks="${escapeHtml(pet.id)}">
            🎓 Trick üben &amp; Talent-Show
          </button>
        </section>

        <section class="detail-flat-card">
          <div class="dfc-head">
            <h4>💭 Was macht ${escapeHtml(pet.name)} gerade?</h4>
          </div>
          <p class="dfc-note">${escapeHtml(nowSentence)}</p>
          ${uniqueTraits.length ? `
            <div class="detail-traits-row" aria-label="Eigenheiten">
              ${uniqueTraits.map((tr) => `
                <span class="detail-trait-chip" title="${escapeHtml(tr.desc || tr.label)}">${escapeHtml(tr.icon)} ${escapeHtml(tr.label)}</span>
              `).join('')}
            </div>
          ` : ''}
          <div class="detail-manners-row">
            <div class="dmr-top">
              <span>✨ Manieren: <strong>${escapeHtml(mannersInfo.mannersLabel)}</strong></span>
              <span class="dmr-pct">${mannersInfo.mannersPct}%</span>
            </div>
            <div class="dmr-track"><div class="dmr-fill ${mannersInfo.tone}" style="width:${mannersInfo.mannersPct}%"></div></div>
            ${activeMischief ? `
              <button type="button" class="sheet-btn btn-coral full" style="margin-top:8px" data-scold-pet="${escapeHtml(pet.id)}">
                ☝️ Sanft ermahnen
              </button>
            ` : ''}
          </div>
        </section>
      `;
    } else {
      const logs = (pet.personalLog || []).slice(0, 6);
      panelHtml = `
        <section class="detail-flat-card">
          ${pet.bio ? `<p class="dfc-bio">${escapeHtml(pet.bio)}</p>` : ''}
          ${logs.length ? `
            <ul class="detail-moments-list">
              ${logs.map((l) => {
                if (typeof l === 'string') {
                  return `<li><span class="dml-icon">🐾</span><span class="dml-text">${escapeHtml(l)}</span></li>`;
                }
                return `
                  <li>
                    <span class="dml-icon">${escapeHtml(l.icon || '🐾')}</span>
                    <span class="dml-text">${escapeHtml(l.text || '')}</span>
                    ${l.timeStr ? `<span class="dml-time">${escapeHtml(l.timeStr)}</span>` : ''}
                  </li>
                `;
              }).join('')}
            </ul>
          ` : `<p class="dfc-note">Noch keine Einträge – beobachte ${escapeHtml(pet.name)} im Alltag!</p>`}
        </section>
      `;
    }

    return `
      <div class="pet-detail-view" data-pet-detail-id="${escapeHtml(pet.id)}">
        <div class="pet-detail-nav">
          <button type="button" class="pet-detail-back" id="btn-pet-detail-back">← Alle Tiere</button>
          <div class="pet-detail-identity">
            <div class="pet-lite-avatar sm" style="border-color:${escapeHtml(pet.coat || '#e8d8c3')}">
              ${createPetAvatarSvg(pet)}
              ${accMeta ? `<span class="pet-lite-acc">${escapeHtml(accMeta.icon)}</span>` : ''}
            </div>
            <div class="pdi-copy">
              <strong>${escapeHtml(pet.name)}</strong>
              <span>${escapeHtml(speciesLabel)} · ${escapeHtml(roomName)}</span>
            </div>
          </div>
          <span class="pet-bond-badge tone-${bondBadge.tone} compact">${bondBadge.icon} ${escapeHtml(bondBadge.label)}</span>
        </div>

        <div class="pet-detail-pills" role="tablist" aria-label="Details zu ${escapeHtml(pet.name)}">
          <button type="button" role="tab" class="pdp-pill${activeTab === 'care' ? ' active' : ''}" data-detail-tab="care">
            🩺 Pflege &amp; Arzt ${careDot}
          </button>
          <button type="button" role="tab" class="pdp-pill${activeTab === 'tricks' ? ' active' : ''}" data-detail-tab="tricks">
            🎓 Tricks &amp; Art
          </button>
          <button type="button" role="tab" class="pdp-pill${activeTab === 'moments' ? ' active' : ''}" data-detail-tab="moments">
            📖 Momente
          </button>
        </div>

        <div class="pet-detail-content">
          ${panelHtml}
        </div>
      </div>
    `;
  }

  _handlePetQuickHelp(pet, action, { isDrawer = false } = {}) {
    if (!pet) return;
    if (action === 'open-care') {
      if (isDrawer) {
        this.el.petDrawer.hidden = true;
        this.openPetProfile(pet.id, 'care');
      } else {
        this.selectedPetId = pet.id;
        this.petDetailId = pet.id;
        this.petDetailTab = 'care';
        this.renderModalContent();
        if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
      }
      return;
    }
    if (action === 'focus') {
      if (isDrawer) this.el.petDrawer.hidden = true;
      else this.closeSheet();
      this.actions.onFocusPet?.(pet.id);
      return;
    }
    if (action === 'scold') {
      this.actions.onScoldPet?.(pet.id);
      this.refreshAll();
      return;
    }
    if (action === 'litter') {
      if (typeof this.actions.onCleanLitter === 'function') {
        this.actions.onCleanLitter();
      } else {
        this.sim.cleanLitter?.();
      }
      this.toast(`✨ Kistl für ${pet.name} frisch gemacht!`);
      this.refreshAll();
      return;
    }
    if (action === 'feed' || action === 'water') {
      const hasKitchen = this.sim.unlockedRooms instanceof Set && this.sim.unlockedRooms.has('kitchen');
      if (hasKitchen && typeof this.actions.onRefillBowls === 'function') {
        this.actions.onRefillBowls();
        this.toast(action === 'water' ? '💧 Wassernapf frisch aufgefüllt!' : '🍽️ Futternäpfe frisch aufgefüllt!');
      } else if (typeof this.actions.onTapPetWish === 'function') {
        this.actions.onTapPetWish(pet.id, { statusAction: action });
      } else {
        this.sim.refillBowls?.();
      }
      this.refreshAll();
      return;
    }
    if (action === 'brush') {
      if (typeof this.actions.onTapPetWish === 'function') {
        this.actions.onTapPetWish(pet.id, { statusAction: 'brush' });
      } else {
        this.sim.brushPet?.(pet.id, 0.85);
      }
      this.toast(`🪮 ${pet.name} glänzt wieder!`);
      this.refreshAll();
    }
  }

  _bindPetCardEvents(container, { isDrawer = false } = {}) {
    if (!container) return;

    container.querySelectorAll('[data-pet-quick-help]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pet = this.sim.pets.find((p) => p.id === btn.dataset.petQuickHelp);
        this._handlePetQuickHelp(pet, btn.dataset.helpAction, { isDrawer });
      });
    });

    container.querySelectorAll('[data-pet-show]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petShow;
        if (isDrawer) this.el.petDrawer.hidden = true;
        else this.closeSheet();
        this.actions.onFocusPet?.(petId);
      });
    });

    container.querySelectorAll('[data-pet-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petStyle;
        this.selectedPetId = petId;
        if (isDrawer) this.el.petDrawer.hidden = true;
        this.openSheet('decorate', 'accessories');
      });
    });

    container.querySelectorAll('[data-pet-vet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petVet;
        if (isDrawer) {
          this.el.petDrawer.hidden = true;
          this.openPetProfile(petId, 'care');
        } else {
          this.selectedPetId = petId;
          this.petDetailId = petId;
          this.petDetailTab = 'care';
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
        }
      });
    });

    container.querySelectorAll('[data-pet-details]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petDetails;
        if (isDrawer) {
          this.el.petDrawer.hidden = true;
          this.openPetProfile(petId, 'care');
        } else {
          this.selectedPetId = petId;
          this.petDetailId = petId;
          this.petDetailTab = 'care';
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
        }
      });
    });
  }

  _bindPetDetailEvents(container, pet) {
    if (!container || !pet) return;

    container.querySelector('#btn-pet-detail-back')?.addEventListener('click', () => {
      this.petDetailId = null;
      this.renderModalContent();
      if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
    });

    container.querySelectorAll('[data-detail-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.petDetailTab = normalizePetDetailTab(btn.dataset.detailTab);
        this.renderModalContent();
      });
    });

    container.querySelectorAll('[data-vet-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onVetVisit?.(btn.dataset.vetPet, btn.dataset.vetService);
      });
    });

    container.querySelectorAll('[data-detail-brush]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._handlePetQuickHelp(pet, 'brush');
      });
    });

    container.querySelectorAll('[data-detail-pickup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.closeSheet();
        this.actions.onPickUpPet?.(pet.id);
      });
    });

    container.querySelectorAll('[data-detail-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedPetId = pet.id;
        this.openSheet('decorate', 'accessories');
      });
    });

    container.querySelectorAll('[data-detail-show]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.closeSheet();
        this.actions.onFocusPet?.(pet.id);
      });
    });

    container.querySelectorAll('[data-detail-tricks]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedPetId = pet.id;
        this.openSheet('tricks', pet.id);
      });
    });

    container.querySelectorAll('[data-scold-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onScoldPet?.(btn.dataset.scoldPet);
      });
    });

    container.querySelectorAll('[data-acc-pet]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const accId = sel.value || null;
        this.sim.equipAccessory?.(pet.id, accId);
        const meta = getPetAccessoryMeta(accId);
        this.toast(`${pet.name} trägt jetzt ${meta ? meta.name : 'kein Accessoire'}!`);
        this.refreshAll();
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
      ${this._buildPetSummaryCardHtml(pet, { isDrawer: true })}
      <div class="drawer-footer-row">
        <button type="button" class="sheet-btn btn-soft full" id="btn-all-personas">🐾 Alle Tiere öffnen</button>
      </div>
    `;
    this._bindPetCardEvents(this.el.petDetail, { isDrawer: true });
    this.el.petDetail.querySelector('#btn-all-personas')?.addEventListener('click', () => {
      this.el.petDrawer.hidden = true;
      this.openSheet('pets', 'roster');
    });
  }

  openModal(kind, subTab = null) {
    return this.openSheet(kind, subTab);
  }

  openSheet(kind, subTab = null) {
    this.closeRadialMenu();
    this.closeMobileMenu();
    this.closeMobileToyFab();
    this.stopTrickTrainer();
    this.actions.onReturnToCameraTool?.();
    this.currentModal = kind;
    this._lastLiveModalSig = '';
    if (kind === 'album' && subTab) {
      this.modalSubTab = normalizeAlbumSubTab(subTab) || subTab;
    } else {
      this.modalSubTab = subTab;
    }
    if (kind === 'progress') {
      this._expandedProgressChapterId = undefined;
    }
    if (kind === 'pets' && this._preservePetDetailOnOpen) {
      this._preservePetDetailOnOpen = false;
    } else {
      this.petDetailId = null;
      this._preservePetDetailOnOpen = false;
    }
    this.hideHoverTooltip(true);
    this.el.petDrawer.hidden = true;
    this.el.modalBackdrop.hidden = false;
    if (kind === 'jukebox' || (kind === 'album' && this.modalSubTab === 'music')) {
      this.sim.markMusicUnlocksSeen?.();
      this.sim.unseenTrackUnlocks = 0;
      this.updateMusicBadge(0);
      this.actions.onOpenJukebox?.();
    } else if (kind === 'album' && this.modalSubTab === 'stickers') {
      this.clearUnseenStickers();
    }
    this.renderModalContent();
    if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
  }

  closeSheet() {
    this.currentModal = null;
    this.petDetailId = null;
    this._preservePetDetailOnOpen = false;
    this._expandedProgressChapterId = undefined;
    this._lastModalTabKey = null;
    this._lastLiveModalSig = '';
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

    const addTabs = (tabs, { onSelect } = {}) => {
      this.el.modalTabs.hidden = false;
      for (const t of tabs) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `modal-tab${this.modalSubTab === t.id ? ' active' : ''}`;
        b.textContent = t.label;
        b.addEventListener('click', () => {
          this.modalSubTab = t.id;
          if (typeof onSelect === 'function') onSelect(t.id);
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
      if (this.modalSubTab === 'adopt') {
        this.petDetailId = null;
      }
      const detailPet = this.modalSubTab === 'roster' && this.petDetailId
        ? this.sim.pets.find((p) => p.id === this.petDetailId) || null
        : null;
      if (this.petDetailId && !detailPet) {
        this.petDetailId = null;
      }
      this.el.modalTitle.textContent = this.modalSubTab === 'adopt'
        ? '💛 Tierheim'
        : detailPet
          ? `🐾 ${detailPet.name}`
          : `🐾 Deine Tiere (${this.sim.pets.length})`;
      if (!detailPet) {
        addTabs([
          { id: 'roster', label: `🐾 Meine Tiere (${this.sim.pets.length})` },
          { id: 'adopt', label: `💛 Adoptieren (${availableAdopt.length})` }
        ], {
          onSelect: () => {
            this.petDetailId = null;
          }
        });
      }
      if (this.modalSubTab === 'adopt') {
        this._renderAdoptContent(availableAdopt);
      } else if (detailPet) {
        this.el.modalBody.innerHTML = this._buildPetDetailViewHtml(detailPet);
        this._bindPetDetailEvents(this.el.modalBody, detailPet);
      } else {
        this.el.modalBody.innerHTML = `
          <div class="pets-lite-grid">
            ${this.sim.pets.map((pet) => this._buildPetSummaryCardHtml(pet, { isDrawer: false })).join('')}
          </div>
        `;
        this._bindPetCardEvents(this.el.modalBody, { isDrawer: false });
      }
      this._lastLiveModalSig = this._buildLiveModalSignature();
    } else if (kind === 'tricks') {
      this._renderTricksModal(this.modalSubTab || this.selectedPetId || this.sim.pets[0]?.id);
    } else if (kind === 'progress') {
      this._renderProgressModal();
      this._lastLiveModalSig = this._buildLiveModalSignature();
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
        const capRoomId = (this._currentViewId && ROOMS[this._currentViewId] && this.sim.unlockedRooms?.has?.(this._currentViewId))
          ? this._currentViewId
          : 'living';
        const capInfo = typeof this.sim.getRoomCapacityInfo === 'function'
          ? this.sim.getRoomCapacityInfo(capRoomId)
          : null;
        const totalStored = typeof this.sim.getTotalStoredFurnitureCount === 'function'
          ? (Number(this.sim.getTotalStoredFurnitureCount()) || 0)
          : 0;
        const capPillHtml = capInfo
          ? `
            <div class="room-capacity-pill${capInfo.isFull ? ' is-full' : ''}" aria-live="polite">
              <span>🛋️ Platz im <strong>${escapeHtml(capInfo.roomName || ROOMS[capRoomId]?.name || 'Raum')}</strong>: <strong>${capInfo.used} / ${capInfo.max}</strong> Möbel</span>
              ${totalStored > 0 ? `<span class="rcp-sep" aria-hidden="true">·</span><span class="rcp-stored">📦 ${totalStored} im Lager</span>` : ''}
            </div>
          `
          : (totalStored > 0
            ? `<div class="room-capacity-pill"><span class="rcp-stored">📦 ${totalStored} Möbel kostenlos im Lager bereit</span></div>`
            : '');
        const expanded = this.placedFurnitureExpanded === true;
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
                      <button type="button" class="sheet-btn btn-soft placed-furn-btn move" data-move-furn="${escapeHtml(furn.uid)}" title="Im 3D-Haus an einen neuen Platz verschieben">
                        📍 Schieben
                      </button>
                      ${typeof this.sim.storeFurniture === 'function' ? `
                        <button type="button" class="sheet-btn btn-sage-soft placed-furn-btn store" data-store-furn="${escapeHtml(furn.uid)}" title="Kostenlos einlagern – jederzeit gratis wieder aufstellbar">
                          📦 Lager
                        </button>
                      ` : ''}
                      <button type="button" class="sheet-btn btn-coral-soft placed-furn-btn remove" data-remove-furn="${escapeHtml(furn.uid)}" title="Möbelstück verkaufen${refundHint}">
                        🗑️ Verkaufen
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>`
          : `<div class="placed-furn-empty">Noch keine Möbel aufgestellt – wähle unten dein erstes Stück aus!</div>`;

        this.el.modalBody.innerHTML = `
          ${capPillHtml}
          ${placedList.length ? `
            <section class="placed-furniture-section flat-card ${expanded ? 'is-open' : 'is-collapsed'}" aria-label="Deine aufgestellten Möbel">
              <button type="button" class="placed-furn-header" id="toggle-placed-furn" aria-expanded="${expanded ? 'true' : 'false'}">
                <span class="placed-furn-title">🏡 Aufgestellt <span class="placed-furn-count">(${placedList.length})</span></span>
                <span class="placed-furn-header-right">
                  <span class="placed-furn-hint">Umstellen &amp; Lager</span>
                  <span class="placed-furn-chevron" aria-hidden="true">${expanded ? '▾' : '▸'}</span>
                </span>
              </button>
              ${expanded ? `<div class="placed-furn-body">${placedRowsHtml}</div>` : ''}
            </section>
          ` : ''}
          <div class="shop-grid-2col">
            ${items.map((item) => {
              const storedCount = typeof this.sim.getStoredFurnitureCount === 'function'
                ? (Number(this.sim.getStoredFurnitureCount(item.id)) || 0)
                : 0;
              const isStored = storedCount > 0;
              const isBells = item.currency === 'bells';
              const canAfford = isStored || (isBells ? this.sim.bells >= item.price : this.sim.coins >= item.price);
              const priceLabel = isBells ? `${item.price} 🔔` : `${item.price} ${coinIcon()}`;
              const shortTag = getShortShopTag(item);
              return `
                <article class="shop-tile${isStored ? ' has-stored' : ''}">
                  ${isStored ? `<span class="shop-stored-badge">📦 ${storedCount} im Lager</span>` : ''}
                  <div class="shop-tile-visual">${escapeHtml(item.icon || '🛋️')}</div>
                  <h3 class="shop-tile-title">${escapeHtml(item.name)}</h3>
                  <div class="shop-tile-sub">${escapeHtml(shortTag)}</div>
                  <button type="button" class="sheet-btn ${isStored ? 'btn-sage' : 'btn-gold'} full" data-place-item="${escapeHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
                    ${isStored ? '📦 Kostenlos aufstellen' : priceLabel}
                  </button>
                </article>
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
        this.el.modalBody.querySelectorAll('[data-store-furn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const furnUid = btn.dataset.storeFurn;
            if (!furnUid) return;
            this.actions.onStoreFurniture?.(furnUid);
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
          <div class="shop-grid-2col">
            ${items.map((item) => {
              const owned = ownedSet.has(item.id);
              const isBells = item.currency === 'bells';
              const minLvl = Number(item.minHouseLevel || 1);
              const levelLocked = !owned && houseLevel < minLvl;
              const canAfford = isBells ? this.sim.bells >= item.price : this.sim.coins >= item.price;
              const priceLabel = isBells ? `${item.price} 🔔` : `${item.price} ${coinIcon()}`;
              const isWornBySelected = Boolean(owned && targetPet && targetPet.accessory === item.id);
              const subText = isWornBySelected
                ? `Trägt ${targetPet.name}`
                : owned
                  ? 'Im Besitz'
                  : getShortShopTag(item);
              let actionBtnHtml = '';
              if (owned && targetPet) {
                actionBtnHtml = isWornBySelected
                  ? `<button type="button" class="sheet-btn btn-sage-soft full" data-unequip-acc="${escapeHtml(item.id)}">✓ Aktiv · Ab</button>`
                  : `<button type="button" class="sheet-btn btn-sage full" data-equip-acc="${escapeHtml(item.id)}">Aufsetzen</button>`;
              } else if (levelLocked) {
                actionBtnHtml = `<button type="button" class="sheet-btn btn-soft full" disabled>🔒 St. ${minLvl}</button>`;
              } else {
                actionBtnHtml = `<button type="button" class="sheet-btn btn-gold full" data-buy-acc="${escapeHtml(item.id)}" ${canAfford ? '' : 'disabled'}>${priceLabel}</button>`;
              }
              return `
                <article class="shop-tile${isWornBySelected ? ' is-equipped' : ''}${levelLocked ? ' is-locked' : ''}">
                  <div class="shop-tile-visual acc-swatch-icon" style="--acc-color:${escapeHtml(item.color || '#e2953d')}">${escapeHtml(item.icon || '🎀')}</div>
                  <h3 class="shop-tile-title">${escapeHtml(item.name)}</h3>
                  <div class="shop-tile-sub">${escapeHtml(subText)}</div>
                  ${actionBtnHtml}
                </article>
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
              const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0] || null;
              const meta = items.find((i) => i.id === accId);
              if (meta?.currency === 'bells') this.bumpCurrency('bells');
              else this.bumpCurrency('coins');
              this.refreshAll();
              const revealed = this.showCelebrationReveal({
                eyebrow: '✨ Neues 3D-Accessoire!',
                icon: meta?.icon || '👑',
                title: `${meta?.name || 'Accessoire'} erhalten!`,
                subtitle: pet
                  ? `${meta?.desc || 'Ein schickes neues Extra!'} Direkt an ${pet.name} ausprobieren?`
                  : (meta?.desc || 'Ein zauberhaftes Accessoire für deine Tiere!'),
                accent: 'rose',
                primaryLabel: pet ? `${meta?.icon || '👑'} Direkt aufsetzen!` : '✨ Super!',
                onPrimary: pet
                  ? () => {
                      this.sim.equipAccessory?.(pet.id, accId);
                      this.closeSheet();
                      this.actions.onFocusPet?.(pet.id);
                      this.actions.onTryNewAccessory?.(pet.id, accId);
                      this.refreshAll();
                    }
                  : null,
                secondaryLabel: pet ? 'Später' : null,
                soundKind: 'fanfare'
              });
              if (!revealed) {
                if (pet) this.sim.equipAccessory?.(pet.id, accId);
                this.toast(`${meta?.icon || '👑'} ${meta?.name || 'Accessoire'} gehört jetzt dir!`, 'reward');
                this.refreshAll();
              }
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
          <div class="helper-list-grid">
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
              const badgeHtml = isOpen
                ? '<span class="hc-badge good">Freigeschaltet ✓</span>'
                : !reqMet
                  ? `<span class="hc-badge lock">🔒 Zuerst ${escapeHtml(reqName)}</span>`
                  : !levelMet
                    ? `<span class="hc-badge lock">🔒 Ab St. ${minHouseLevel}</span>`
                    : `<span class="hc-badge warm">${escapeHtml(floorTag)}</span>`;
              const btnLabel = isOpen
                ? `${room.icon} Ansehen`
                : !reqMet
                  ? `🔒 Benötigt ${escapeHtml(reqName)}`
                  : !levelMet
                    ? `🔒 Ab St. ${minHouseLevel}`
                    : `Ausbauen · ${room.unlockCost} ${coinIcon()}`;
              return `
                <article class="helper-card${isOpen ? ' is-active' : (!reqMet || !levelMet) ? ' is-locked' : ''}">
                  <div class="hc-top">
                    <div class="hc-icon">${room.icon}</div>
                    <div class="hc-info">
                      <div class="hc-title-row">
                        <h4>${escapeHtml(room.name)}</h4>
                        ${badgeHtml}
                      </div>
                      <p class="hc-desc">${escapeHtml(room.description)}</p>
                    </div>
                  </div>
                  <button type="button" class="sheet-btn ${isOpen ? 'btn-sage' : (!reqMet || !levelMet) ? 'btn-soft' : 'btn-gold'} full" data-room-unlock-btn="${id}" ${disabled ? 'disabled' : ''}>
                    ${btnLabel}
                  </button>
                </article>
              `;
            }).join('')}
            <article class="helper-card${gardenUp ? ' is-active' : ''}">
              <div class="hc-top">
                <div class="hc-icon">🏮</div>
                <div class="hc-info">
                  <div class="hc-title-row">
                    <h4>${escapeHtml(GARDEN_UPGRADE.name)}</h4>
                    <span class="hc-badge ${gardenUp ? 'good' : 'warm'}">${gardenUp ? 'Freigeschaltet ✓' : 'Sonnengarten'}</span>
                  </div>
                  <p class="hc-desc">${escapeHtml(GARDEN_UPGRADE.description)}</p>
                </div>
              </div>
              <button type="button" class="sheet-btn ${gardenUp ? 'btn-sage' : 'btn-gold'} full" id="btn-unlock-garden" ${!gardenUp && coinsNow < GARDEN_UPGRADE.cost ? 'disabled' : ''}>
                ${gardenUp ? '🌿 Garten ansehen' : `Ausbauen · ${GARDEN_UPGRADE.cost} ${coinIcon()}`}
              </button>
            </article>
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
          <section class="detail-flat-card" style="margin-bottom:12px">
            <div class="dfc-head"><h4>🔔 Fair-Play Glöckchen</h4></div>
            <p class="dfc-note">Pfoten-Taler (${coinIcon()}) erspielst du komplett frei. Goldene Glöckchen (🔔) sind Belohnungen für besondere Meilensteine &amp; Deko.</p>
          </section>
          <div class="shop-grid-2col">
            <article class="shop-tile is-equipped">
              <div class="shop-tile-visual">🎁</div>
              <h3 class="shop-tile-title">Gratis-Test</h3>
              <div class="shop-tile-sub">5 Glöckchen geschenkt</div>
              <button type="button" class="sheet-btn btn-sage full" id="btn-free-bells">+5 🔔 holen</button>
            </article>
            <article class="shop-tile is-locked">
              <div class="shop-tile-visual">✨</div>
              <h3 class="shop-tile-title">20 Glöckchen</h3>
              <div class="shop-tile-sub">Vorschau · 1,99 €</div>
              <button type="button" class="sheet-btn btn-soft full" disabled>Bald im Store</button>
            </article>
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
      const stickerProg = getStickerProgressData(this.sim);
      this.el.modalTitle.textContent = '📖 Haus-Buch';
      const normalized = normalizeAlbumSubTab(this.modalSubTab);
      this.modalSubTab = normalized || 'quests';
      if (this.modalSubTab === 'stickers') {
        this.clearUnseenStickers();
      } else if (this.modalSubTab === 'music') {
        this.sim.markMusicUnlocksSeen?.();
        this.sim.unseenTrackUnlocks = 0;
        this.updateMusicBadge(0);
      }
      addTabs([
        { id: 'quests', label: '🎯 Ziele' },
        { id: 'stickers', label: `🏅 Sticker (${stickerProg.unlockedCount}/${stickerProg.totalCount})` },
        { id: 'music', label: '🎵 Musik' },
        { id: 'photos', label: `📸 Galerie${this.sim.album.length ? ` (${this.sim.album.length})` : ''}` }
      ]);

      if (this.modalSubTab === 'quests') {
        this._renderQuestsTab();
      } else if (this.modalSubTab === 'music') {
        this._renderJukeboxModal({ keepTitle: true });
      } else if (this.modalSubTab === 'stickers') {
        this._renderStickersTab(stickerProg);
      } else {
        const recentJournal = (this.sim.journal || []).slice(0, 6);
        const comm = this.sim?.activePhotoCommission || null;
        const commRewardParts = [];
        if (comm && (Number(comm.rewardCoins) || 0) > 0) commRewardParts.push(`+${comm.rewardCoins} ${coinIcon()}`);
        if (comm && (Number(comm.rewardBells) || 0) > 0) commRewardParts.push(`+${comm.rewardBells} 🔔`);
        const commissionCardHtml = comm
          ? `
            <section class="photo-commission-card" aria-label="Nachbarschafts-Foto-Auftrag">
              <div class="pcc-top">
                <span class="pcc-badge">${escapeHtml(comm.icon || '📸')} Foto-Auftrag von ${escapeHtml(comm.from || 'Nachbarn')}</span>
                ${commRewardParts.length ? `<span class="pcc-reward">${commRewardParts.join(' · ')}</span>` : ''}
              </div>
              <h4 class="pcc-title">${escapeHtml(comm.title || 'Besonderer Schnappschuss')}</h4>
              ${comm.hint ? `<p class="pcc-hint">${escapeHtml(comm.hint)}</p>` : ''}
              <button type="button" class="sheet-btn btn-gold pcc-cta" id="btn-commission-snap">📸 Jetzt knipsen</button>
            </section>
          `
          : '';
        const photosHtml = !this.sim.album.length
          ? `
            <section class="detail-flat-card gallery-empty-card">
              <div class="gec-icon">📸</div>
              <h4>Noch keine Fotos</h4>
              <p class="dfc-note">Knipse süße Momente deiner Tiere für dein Polaroid-Album!</p>
              <button type="button" class="sheet-btn btn-gold" id="btn-snap-now">📸 Erstes Foto knipsen</button>
            </section>
          `
          : `
            <div class="polaroid-grid">
              ${this.sim.album.map((photo, idx) => {
                const tilt = ((idx % 3) - 1) * 1.1;
                return `
                  <article class="polaroid" style="--tilt:${tilt}deg">
                    <img src="${photo.dataUrl}" alt="${escapeHtml(photo.title)}">
                    <div class="polaroid-caption">${escapeHtml(photo.title)}</div>
                    <div class="polaroid-meta">
                      <span>${'⭐'.repeat(photo.stars)} · +${photo.coins}${coinIcon()}</span>
                      <span>${escapeHtml(photo.dateStr)}</span>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `;
        const momentsHtml = recentJournal.length
          ? `
            <section class="detail-flat-card" style="margin-top:12px">
              <div class="dfc-head"><h4>📖 Letzte Haus-Momente</h4></div>
              <ul class="detail-moments-list">
                ${recentJournal.map((entry) => `
                  <li>
                    <span class="dml-icon">${escapeHtml(entry.icon || '🐾')}</span>
                    <span class="dml-text">${escapeHtml(entry.text || '')}</span>
                    ${entry.timeStr ? `<span class="dml-time">${escapeHtml(entry.timeStr)}</span>` : ''}
                  </li>
                `).join('')}
              </ul>
            </section>
          `
          : '';
        this.el.modalBody.innerHTML = `${commissionCardHtml}${photosHtml}${momentsHtml}`;
        const triggerSnap = () => {
          this.closeSheet();
          setTimeout(() => this.actions.onTakePhoto(), 120);
        };
        this.el.modalBody.querySelector('#btn-commission-snap')?.addEventListener('click', triggerSnap);
        this.el.modalBody.querySelector('#btn-snap-now')?.addEventListener('click', triggerSnap);
      }
    } else if (kind === 'atmosphere' || kind === 'weather') {
      this.el.modalTitle.textContent = '🌤️ Wetter & Jahreszeit';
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
      const upperLightRooms = [
        { id: 'loft', name: 'Dachboden' },
        { id: 'bedroom', name: 'Schlafzimmer' },
        { id: 'atelier', name: 'Atelier' }
      ].filter((r) => this.sim.unlockedRooms?.has(r.id));

      this.el.modalBody.innerHTML = `
        <div class="atmo-stack">
          <section class="detail-flat-card atmo-card">
            <div class="dfc-head">
              <h4>🕰️ Tageszeit</h4>
              <span class="dfc-pill warm">${clock} Uhr${this.sim.timeMode === 'auto' ? ' · Auto' : ''}</span>
            </div>
            <div class="atmo-pills-row">
              ${[
                ['auto', '🔄 Auto'],
                ['morning', '🌅 Morgen'],
                ['noon', '☀️ Mittag'],
                ['dusk', '🌇 Abend'],
                ['night', '🌙 Nacht']
              ].map(([id, label]) => `
                <button type="button" class="atmo-pill${this.sim.timeMode === id ? ' active' : ''}" data-time-mode="${id}">${label}</button>
              `).join('')}
            </div>
          </section>

          <section class="detail-flat-card atmo-card">
            <div class="dfc-head">
              <h4>🌦️ Wetter</h4>
              <span class="dfc-pill warm">${currentWeatherLabel}${weatherMode === 'auto' ? ' · Auto' : ''}</span>
            </div>
            <div class="atmo-pills-row">
              ${[
                ['auto', '🔄 Auto'],
                ['sunny', '☀️ Sonne'],
                ['breeze', breezeLabel],
                ['rain', rainLabel],
                ['storm', '⛈️ Gewitter']
              ].map(([id, label]) => {
                const isSelected = id === 'auto'
                  ? weatherMode === 'auto'
                  : (weatherMode !== 'auto' && activeWeather === id);
                const isAutoCurrent = id !== 'auto' && weatherMode === 'auto' && activeWeather === id;
                return `
                  <button type="button" class="atmo-pill${isSelected ? ' active' : ''}${isAutoCurrent ? ' atmo-current' : ''}" data-weather="${id}">${label}</button>
                `;
              }).join('')}
            </div>
          </section>

          <section class="detail-flat-card atmo-card">
            <div class="dfc-head">
              <h4>🌸 Jahreszeit</h4>
              <span class="dfc-pill good">${seasonMeta.icon} ${seasonMeta.label}${seasonMode === 'auto' ? ' · Auto' : ''}</span>
            </div>
            <div class="atmo-pills-row">
              ${[
                ['auto', '🔄 Auto'],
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
                  <button type="button" class="atmo-pill${isSelected ? ' active' : ''}${isAutoCurrent ? ' atmo-current' : ''}" data-season-option="${id}">${label}</button>
                `;
              }).join('')}
            </div>
          </section>

          ${upperLightRooms.length ? `
            <section class="detail-flat-card atmo-card">
              <div class="dfc-head">
                <h4>💡 Zimmerlampen oben</h4>
              </div>
              <div class="atmo-pills-row">
                ${upperLightRooms.map((r) => {
                  const isOn = this.sim.roomLights ? this.sim.roomLights[r.id] !== false : true;
                  return `
                    <button type="button" class="atmo-pill${isOn ? ' active-soft' : ''}" data-room-light="${r.id}" aria-pressed="${isOn ? 'true' : 'false'}">
                      <span>${isOn ? '💡' : '🌙'} ${r.name}</span>
                      <span class="atmo-pill-state">${isOn ? 'An' : 'Aus'}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </section>
          ` : ''}

          <section class="detail-flat-card atmo-card">
            <div class="dfc-head">
              <h4>✨ Extras</h4>
            </div>
            <div class="atmo-extras-grid">
              <button type="button" class="sheet-btn btn-gold" id="btn-open-jukebox">🎵 Jukebox öffnen</button>
              <button type="button" class="sheet-btn ${this.sim.tvOn ? 'btn-sage-soft' : 'btn-soft'}" id="btn-toggle-tv">${this.sim.tvOn ? '📺 Aquarium-TV: An' : '📺 Aquarium-TV: Aus'}</button>
              <button type="button" class="sheet-btn btn-coral-soft full atmo-reset-btn" id="btn-reset-fresh-story">✨ Neues Spiel starten</button>
            </div>
          </section>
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
      this.el.modalBody.querySelector('#btn-toggle-tv')?.addEventListener('click', () => {
        this.sim.toggleTv();
        this.renderModalContent();
      });
      this.el.modalBody.querySelector('#btn-reset-fresh-story')?.addEventListener('click', () => {
        if (confirm('Wirklich ein ganz neues Spiel starten? Dein aktueller Spielstand wird dabei zurückgesetzt.')) {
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
    } else if (kind === 'jukebox') {
      this._renderJukeboxModal();
    }

    const nextModalTabKey = `${kind || ''}:${this.modalSubTab || ''}:${this.petDetailId || ''}:${this.petDetailTab || ''}`;
    if (this._lastModalTabKey !== nextModalTabKey) {
      this._lastModalTabKey = nextModalTabKey;
      if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
    }
  }

  _renderAdoptContent(available) {
    if (!available || !available.length) {
      this.el.modalBody.innerHTML = `<section class="detail-flat-card gallery-empty-card"><div class="gec-icon">🎉</div><h4>Alle Tiere eingezogen!</h4><p class="dfc-note">Alle Freunde aus dem Tierheim wohnen bereits glücklich bei dir.</p></section>`;
      return;
    }
    const prog = getHouseProgressData(this.sim);
    const houseLevel = Number(prog?.level || 1);
    this.el.modalBody.innerHTML = `
      <div class="shop-grid-2col">
        ${available.map((pet) => {
          const sp = SPECIES[pet.species] || { label: pet.species || 'Tier', icon: '🐾' };
          const petCost = Number(pet.cost ?? 95);
          const minLvl = Number(pet.minHouseLevel || 1);
          const levelLocked = houseLevel < minLvl;
          const canAfford = this.sim.coins >= petCost;
          const firstQuirkId = Array.isArray(pet.quirks) ? pet.quirks[0] : null;
          const quirkName = firstQuirkId ? getQuirkMeta(firstQuirkId).name : '';
          const subLine = quirkName ? `${quirkName} · ${sp.label}` : sp.label;
          return `
            <article class="shop-tile${levelLocked ? ' is-locked' : ''}">
              <div class="shop-tile-avatar" style="border-color:${escapeHtml(pet.coat || '#e8d8c3')}">
                ${createPetAvatarSvg(pet)}
              </div>
              <h3 class="shop-tile-title">${escapeHtml(pet.name)}</h3>
              <div class="shop-tile-sub">${escapeHtml(subLine)}</div>
              <button type="button" class="sheet-btn ${levelLocked ? 'btn-soft' : 'btn-gold'} full" data-adopt-id="${escapeHtml(pet.id)}" ${(!levelLocked && canAfford) ? '' : 'disabled'}>
                ${levelLocked ? `🔒 St. ${minLvl}` : `${petCost} ${coinIcon()}`}
              </button>
            </article>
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
      <div class="shop-grid-2col">
        ${styles.map((st) => {
          const isFree = Number(st.price || 0) <= 0;
          const owned = isFree || ownedStyles.has(st.id);
          const isActive = activeStyleId === st.id;
          const isBells = st.currency === 'bells';
          const canAfford = isBells ? this.sim.bells >= st.price : this.sim.coins >= st.price;
          const priceLabel = isFree ? 'Standard' : (isBells ? `${st.price} 🔔` : `${st.price} ${coinIcon()}`);
          const subText = isActive
            ? `Aktiv in ${targetRoom.name}`
            : owned
              ? 'Freigeschaltet'
              : getShortShopTag(st);
          let btnHtml = '';
          if (owned) {
            btnHtml = isActive
              ? `<button type="button" class="sheet-btn btn-sage-soft full" disabled>✓ Aktiv</button>`
              : `<button type="button" class="sheet-btn btn-sage full" data-apply-style="${escapeHtml(st.id)}">Anwenden</button>`;
          } else {
            btnHtml = `<button type="button" class="sheet-btn btn-gold full" data-buy-style="${escapeHtml(st.id)}" ${canAfford ? '' : 'disabled'}>${priceLabel}</button>`;
          }
          return `
            <article class="shop-tile${isActive ? ' is-equipped' : ''}">
              <div class="shop-tile-swatch" aria-hidden="true">
                <span class="rss-wall" style="background:${escapeHtml(st.wallHex || '#f4ead8')}"></span>
                <span class="rss-accent" style="background:${escapeHtml(st.accentHex || '#d6b084')}"></span>
                <span class="rss-floor" style="background:${escapeHtml(st.floorHex || '#c99b6d')}"></span>
                <span class="rss-icon">${escapeHtml(st.icon || '🎨')}</span>
              </div>
              <h3 class="shop-tile-title">${escapeHtml(st.name)}</h3>
              <div class="shop-tile-sub">${escapeHtml(subText)}</div>
              ${btnHtml}
            </article>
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
          const meta = styles.find((s) => s.id === styleId);
          if (meta?.currency === 'bells') this.bumpCurrency('bells');
          else this.bumpCurrency('coins');
          this.refreshAll();
          const revealed = this.showCelebrationReveal({
            eyebrow: '🎨 Neuer Zimmer-Stil!',
            icon: meta?.icon || '🎨',
            swatch: meta
              ? { wallHex: meta.wallHex, accentHex: meta.accentHex, floorHex: meta.floorHex }
              : null,
            title: `${meta?.name || styleId} erhalten!`,
            subtitle: `${meta?.desc || 'Ein frischer neuer Look für dein Puppenhaus!'} Direkt in ${targetRoom.name} ausprobieren?`,
            accent: 'mint',
            primaryLabel: '🎨 Direkt anwenden!',
            onPrimary: () => {
              this.sim.applyRoomStyle?.(targetRoomId, styleId);
              this.closeSheet();
              this.actions.onSelectView?.(targetRoomId);
              this.refreshAll();
            },
            secondaryLabel: 'Später',
            soundKind: 'fanfare'
          });
          if (!revealed) {
            this.sim.applyRoomStyle?.(targetRoomId, styleId);
            this.toast(`${meta?.icon || '🎨'} Stil „${meta?.name || styleId}“ für ${targetRoom.name} aktiviert!`, 'reward');
            this.actions.onSelectView?.(targetRoomId);
            this.refreshAll();
          }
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
    const quests = Array.isArray(this.sim.activeQuests) ? this.sim.activeQuests : [];

    this.el.modalBody.innerHTML = `
      <section class="detail-flat-card book-level-row">
        <div class="blb-left">
          <span class="blb-icon">${escapeHtml(prog.icon || '🏡')}</span>
          <div class="blb-copy">
            <strong>Haus-Stufe ${prog.level} · ${escapeHtml(prog.title)}</strong>
            <div class="blb-bar-row">
              <div class="bqc-track"><div class="bqc-fill" style="width:${prog.levelPct}%"></div></div>
              <span class="bqc-count">${prog.levelPct}%</span>
            </div>
          </div>
        </div>
        <button type="button" class="sheet-btn btn-soft" id="book-open-progress">🗺️ Reise</button>
      </section>

      ${curCh ? `
        <section class="detail-flat-card book-chapter-lite">
          <div class="bcb-head">
            <span>${escapeHtml(curCh.icon || '📖')} <strong>${escapeHtml(formatChapterTitle(curCh))}</strong></span>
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

      <div class="book-quests-list">
        ${quests.length ? quests.map((q) => {
          const pct = Math.min(100, Math.round(((q.progress || 0) / Math.max(1, q.target || 1)) * 100));
          const reward = q.rewardBells > 0
            ? `+${q.rewardCoins} ${coinIcon()} · +${q.rewardBells} 🔔`
            : `+${q.rewardCoins} ${coinIcon()}`;
          const canClaim = Boolean(q.completed && !q.claimed);
          return `
            <article class="book-quest-lite${canClaim ? ' is-ready' : ''}">
              <div class="bql-top">
                <span class="bql-icon">${escapeHtml(q.icon || '🎯')}</span>
                <strong class="bql-title">${escapeHtml(q.title || 'Wunsch')}</strong>
                <span class="bql-reward">${reward}</span>
              </div>
              ${canClaim ? `
                <button type="button" class="sheet-btn btn-gold full bql-claim-btn" data-claim-quest="${escapeHtml(q.id)}">
                  ✨ Belohnung abholen (${reward})
                </button>
              ` : `
                <div class="bqc-bar-row">
                  <div class="bqc-track"><div class="bqc-fill" style="width:${pct}%"></div></div>
                  <span class="bqc-count">${Math.min(q.progress || 0, q.target || 1)}/${q.target || 1}</span>
                </div>
              `}
            </article>
          `;
        }).join('') : `<section class="detail-flat-card gallery-empty-card"><div class="gec-icon">✨</div><h4>Alle Ziele geschafft!</h4><p class="dfc-note">Genieße die gemeinsame Zeit mit deinen Tieren.</p></section>`}
      </div>
    `;

    this.el.modalBody.querySelector('#book-open-progress')?.addEventListener('click', () => {
      this.openSheet('progress');
    });

    this.el.modalBody.querySelectorAll('[data-claim-quest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.claimQuest;
        const target = (this.sim.activeQuests || []).find((item) => item.id === qId);
        const res = this.sim.claimQuest?.(qId);
        if (res && res.ok === false) return;
        this.bumpCurrency('coins');
        if ((target?.rewardBells || 0) > 0) this.bumpCurrency('bells');
        this.refreshAll();
      });
    });
  }

  _renderStickersTab(stickerProgOverride = null) {
    const prog = stickerProgOverride || getStickerProgressData(this.sim);
    const total = Math.max(1, prog.totalCount || 18);
    const unlocked = Math.max(0, prog.unlockedCount || 0);
    const pct = clampPct((unlocked / total) * 100);
    const allItems = Array.isArray(prog.items) ? [...prog.items] : [];
    // Gesammelte Sticker zuerst für ein stolzes Sammel-Gefühl!
    allItems.sort((a, b) => Number(Boolean(b.unlocked)) - Number(Boolean(a.unlocked)));

    this.el.modalBody.innerHTML = `
      <section class="detail-flat-card sticker-summary-strip">
        <div class="sss-top">
          <span>🏅 <strong>Sticker-Album</strong></span>
          <span class="sss-count">${unlocked} / ${total}</span>
        </div>
        <div class="bqc-track"><div class="bqc-fill" style="width:${pct}%"></div></div>
      </section>

      <div class="sticker-album-grid">
        ${allItems.map((s) => {
          const rewardText = (s.rewardBells || 0) > 0
            ? `+${s.rewardBells} 🔔`
            : (s.rewardCoins || 0) > 0
              ? `+${s.rewardCoins} ${coinIcon()}`
              : '';
          return `
            <button type="button" class="sticker-album-tile ${s.unlocked ? 'unlocked' : 'locked'}" data-sticker-hint="${escapeHtml(s.hint || s.title || '')}" data-sticker-title="${escapeHtml(s.title || '')}" data-sticker-unlocked="${s.unlocked ? '1' : '0'}">
              <span class="sat-medal">
                <span class="sat-icon">${escapeHtml(s.icon || '🏅')}</span>
                ${s.unlocked ? '<span class="sat-badge ok" aria-hidden="true">✓</span>' : '<span class="sat-badge lock" aria-hidden="true">🔒</span>'}
              </span>
              <span class="sat-title">${escapeHtml(s.title || 'Sticker')}</span>
              <span class="sat-meta">${s.unlocked ? 'Gesammelt' : (rewardText || 'Tipp ansehen')}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-sticker-hint]').forEach((tile) => {
      tile.addEventListener('click', () => {
        const title = tile.dataset.stickerTitle || 'Sticker';
        const hint = tile.dataset.stickerHint || '';
        const isUnlocked = tile.dataset.stickerUnlocked === '1';
        if (hint) {
          this.toast(isUnlocked ? `🏅 ${title}: ${hint}` : `🔒 ${title} – ${hint}`);
        }
      });
    });
  }

  _renderTricksModal(petId) {
    const pet = this.sim.pets.find((p) => p.id === petId) || this.sim.pets[0];
    if (!pet) return;
    this.selectedPetId = pet.id;
    this.modalSubTab = pet.id;
    this.el.modalTitle.textContent = `🎓 Trick-Studio · ${pet.name}`;

    const stats = getPetLearnedTrickStats(pet);
    const catalog = Array.isArray(TRICKS) ? TRICKS : [];
    const showRes = this._lastTalentShowResult && this._lastTalentShowResult.petId === pet.id
      ? this._lastTalentShowResult
      : null;

    const resultStripHtml = showRes ? (() => {
      const stars = Math.max(1, Math.min(5, Math.round(Number(showRes.stars) || 1)));
      const firstJury = Array.isArray(showRes.jury) && showRes.jury.length ? showRes.jury[0] : null;
      const quoteText = typeof firstJury === 'string'
        ? firstJury
        : (firstJury?.quote || firstJury?.comment || firstJury?.text || 'Wunderbarer Auftritt!');
      const rewardParts = [];
      if ((showRes.coins || 0) > 0) rewardParts.push(`+${showRes.coins} ${coinIcon()}`);
      if ((showRes.bells || 0) > 0) rewardParts.push(`+${showRes.bells} 🔔`);
      return `
        <div class="talent-result-strip" aria-live="polite">
          <div class="trs-top">
            <span class="trs-stars" aria-label="${stars} von 5 Sternen">${'★'.repeat(stars)}<span class="trc-stars-empty">${'☆'.repeat(5 - stars)}</span></span>
            ${rewardParts.length ? `<span class="dfc-pill good">🎉 ${rewardParts.join(' · ')}</span>` : ''}
            <button type="button" class="close-btn trs-close" id="btn-close-talent-result" aria-label="Ergebnis schließen">✕</button>
          </div>
          <p class="trs-quote">„${escapeHtml(quoteText)}“</p>
        </div>
      `;
    })() : '';

    this.el.modalBody.innerHTML = `
      ${this.sim.pets.length > 1 ? `
        <div class="shop-picker-strip" role="tablist" aria-label="Tier für Trick-Studio wählen">
          <span class="shop-picker-label">Tier:</span>
          ${this.sim.pets.map((p) => {
            const pStats = getPetLearnedTrickStats(p);
            const spIcon = (SPECIES[p.species] || {}).icon || '🐾';
            return `
              <button type="button" class="shop-picker-chip${p.id === pet.id ? ' active' : ''}" data-tricks-pet="${escapeHtml(p.id)}">
                <span>${escapeHtml(spIcon)}</span>
                <span>${escapeHtml(p.name)}</span>
                <span class="spc-count">${pStats.learnedCount}/${pStats.totalCount}</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : ''}

      <section class="detail-flat-card talent-card-v16">
        <div class="tcv-top">
          <div class="pet-lite-avatar" style="border-color:${escapeHtml(pet.coat || '#e8d8c3')}">
            ${createPetAvatarSvg(pet)}
          </div>
          <div class="tcv-info">
            <h3 class="tcv-title">🏆 Talent-Show</h3>
            <div class="tcv-pills">
              <span class="dfc-pill warm">🎓 ${stats.learnedCount}/${stats.totalCount} Tricks</span>
              <span class="dfc-pill good">⭐ ${stats.totalStars}/${stats.maxStars}</span>
            </div>
          </div>
        </div>
        ${resultStripHtml}
        <button type="button" class="sheet-btn btn-gold full tcv-cta" id="btn-enter-talent-show">
          🏆 Mit ${escapeHtml(pet.name)} auftreten!
        </button>
      </section>

      <div class="shop-grid-2col tricks-grid-v16">
        ${catalog.map((trick) => {
          const prog = getPetTrickProgress(pet, trick.id);
          const learned = prog.level >= 1;
          const isMastered = prog.level >= 3;
          const shortDesc = getShortTrickTag(trick);
          return `
            <article class="shop-tile trick-tile-v16${isMastered ? ' is-equipped' : ''}">
              <div class="shop-tile-visual">${escapeHtml(trick.icon)}</div>
              <h3 class="shop-tile-title">${escapeHtml(trick.name)}</h3>
              <div class="trick-tile-stars" aria-label="Stufe ${prog.level} von 3">${formatMasteryStars(prog.level, 3)}</div>
              <div class="shop-tile-sub">${escapeHtml(shortDesc)}</div>
              <div class="trick-tile-actions">
                ${isMastered ? `
                  <button type="button" class="sheet-btn btn-sage full" data-perform-trick="${escapeHtml(trick.id)}">✨ Vorführen</button>
                  <button type="button" class="sheet-btn btn-soft trick-tile-sub-btn" data-train-trick="${escapeHtml(trick.id)}" title="Weiter üben" aria-label="${escapeHtml(trick.name)} weiter üben">🎓</button>
                ` : learned ? `
                  <button type="button" class="sheet-btn btn-gold full" data-train-trick="${escapeHtml(trick.id)}">🎓 Üben</button>
                  <button type="button" class="sheet-btn btn-sage-soft trick-tile-sub-btn" data-perform-trick="${escapeHtml(trick.id)}" title="Trick vorführen" aria-label="${escapeHtml(trick.name)} vorführen">✨</button>
                ` : `
                  <button type="button" class="sheet-btn btn-gold full" data-train-trick="${escapeHtml(trick.id)}">🎓 Üben</button>
                `}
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
          <button type="button" class="sheet-btn btn-gold full tt-throw-btn" id="tt-throw-btn">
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
          <button type="button" class="sheet-btn btn-soft" id="tt-back-school">🎓 Trick-Studio</button>
          <button type="button" class="sheet-btn btn-gold" id="tt-done-btn">✓ Fertig</button>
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

    this.el.modalBody.innerHTML = `
      <section class="detail-flat-card sticker-summary-strip">
        <div class="sss-top">
          <span>🤖 <strong>Smart-Helfer</strong></span>
          <span class="sss-count">${builtLevels} / ${totalMaxLevels} Stufen</span>
        </div>
        <div class="bqc-track"><div class="bqc-fill" style="width:${progressPct}%"></div></div>
      </section>

      <div class="helper-list-grid">
        ${statuses.map((st) => {
          const { def, level, maxLevel, currentTier, nextTier, unlockedByHouseLevel, canAfford } = st;
          const isMax = level >= maxLevel || !nextTier;
          const isLocked = !unlockedByHouseLevel && level === 0;
          const costHtml = nextTier ? formatMachineCostHtml(nextTier) : '';
          const badgeHtml = isMax
            ? '<span class="hc-badge good">MAX ★</span>'
            : level >= 1
              ? `<span class="hc-badge good">Stufe ${level}/${maxLevel}</span>`
              : isLocked
                ? `<span class="hc-badge lock">🔒 Ab St. ${def.minHouseLevel}</span>`
                : '<span class="hc-badge warm">Neu</span>';
          const perkLine = isMax
            ? (currentTier?.perk || def.desc)
            : (nextTier?.perk || def.desc);

          let btnHtml = '';
          if (isMax) {
            btnHtml = `<button type="button" class="sheet-btn btn-sage-soft full" disabled>🌟 Maximal ausgebaut</button>`;
          } else if (!unlockedByHouseLevel) {
            btnHtml = `<button type="button" class="sheet-btn btn-soft full" disabled>🔒 Ab Haus-Stufe ${def.minHouseLevel}</button>`;
          } else {
            btnHtml = `
              <button type="button" class="sheet-btn ${level >= 1 ? 'btn-sage' : 'btn-gold'} full" data-upgrade-machine="${escapeHtml(def.id)}" ${canAfford ? '' : 'disabled'}>
                ${level === 0 ? `Freischalten · ${costHtml}` : `Stufe ${nextTier.level} · ${costHtml}`}
              </button>
            `;
          }

          return `
            <article class="helper-card${level >= 1 ? ' is-active' : ''}${isLocked ? ' is-locked' : ''}" data-machine-card="${escapeHtml(def.id)}">
              <div class="hc-top">
                <div class="hc-icon">${escapeHtml(def.icon || '🤖')}</div>
                <div class="hc-info">
                  <div class="hc-title-row">
                    <h4>${escapeHtml(def.name)}</h4>
                    ${badgeHtml}
                  </div>
                  <p class="hc-desc">${formatWithCoins(perkLine)}</p>
                </div>
              </div>
              ${btnHtml}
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
    this.el.modalTitle.textContent = '🏆 Haus-Fortschritt';
    const prog = getHouseProgressData(this.sim);
    const journey = getStoryChaptersData(this.sim);
    const nm = prog.nextMilestone;
    const xpText = prog.isMaxLevel
      ? `${prog.xp} XP · Maximalstufe`
      : `${prog.xp} / ${prog.nextLevelXp} XP`;
    const activeChapterId = journey.currentChapter?.id || journey.chapters.find((c) => c.active)?.id || journey.chapters[0]?.id || null;
    const openChapterId = this._expandedProgressChapterId !== undefined
      ? this._expandedProgressChapterId
      : activeChapterId;
    const doneMilestones = prog.milestones.filter((m) => m.done).length;

    this.el.modalBody.innerHTML = `
      <div class="progress-stack-v16">
        <section class="detail-flat-card prog-summary-card">
          <div class="psc-head">
            <div class="psc-badge">
              <span class="psc-icon">${escapeHtml(prog.icon || '🏡')}</span>
              <span class="psc-lvl">St. ${prog.level}</span>
            </div>
            <div class="psc-copy">
              <div class="psc-title-row">
                <h3>${escapeHtml(prog.title)}</h3>
                <span class="dfc-pill warm">${escapeHtml(xpText)}</span>
              </div>
              <div class="blb-bar-row">
                <div class="bqc-track"><div class="bqc-fill" style="width:${prog.levelPct}%"></div></div>
                <span class="bqc-count">${prog.levelPct}%</span>
              </div>
            </div>
          </div>
          ${nm ? `
            <div class="psc-next-goal">
              <div class="psc-ng-head">
                <span class="psc-ng-icon" aria-hidden="true">${escapeHtml(nm.icon || '🎯')}</span>
                <div class="psc-ng-info">
                  <div class="psc-ng-eyebrow">🎯 Nächstes Ziel</div>
                  <strong>${escapeHtml(nm.title)}</strong>
                </div>
                <span class="psc-ng-prog">${formatWithCoins(nm.progressText || `${nm.pct}%`)}</span>
              </div>
              <div class="bqc-track"><div class="bqc-fill" style="width:${nm.pct}%"></div></div>
              ${nm.actionLabel ? `
                <button type="button" class="sheet-btn btn-gold full" id="btn-next-goal-cta">
                  ${escapeHtml(nm.actionLabel)}
                </button>
              ` : ''}
            </div>
          ` : ''}
        </section>

        ${journey.chapters.length ? `
          <section class="detail-flat-card prog-chapters-card" aria-label="Deine Haus-Reise">
            <div class="dfc-head">
              <h4>📖 Haus-Reise</h4>
              <span class="dfc-pill good">${journey.completedCount}/${journey.totalCount} geschafft</span>
            </div>
            <div class="prog-chapter-list">
              ${journey.chapters.map((ch) => {
                const isOpen = openChapterId === ch.id;
                const statusPill = ch.done
                  ? '<span class="dfc-pill good">✓ Fertig</span>'
                  : ch.active
                    ? '<span class="dfc-pill warm">✨ Aktiv</span>'
                    : `<span class="dfc-pill soft">${ch.pct}%</span>`;
                return `
                  <div class="prog-ch-item${isOpen ? ' is-open' : ''}${ch.done ? ' is-done' : ''}${ch.active ? ' is-active' : ''}">
                    <button type="button" class="prog-ch-toggle" data-toggle-chapter="${escapeHtml(ch.id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                      <span class="pch-icon" aria-hidden="true">${escapeHtml(ch.icon || '📖')}</span>
                      <span class="pch-title">${escapeHtml(formatChapterTitle(ch))}</span>
                      ${statusPill}
                      <span class="pch-chev" aria-hidden="true">${isOpen ? '▾' : '▸'}</span>
                    </button>
                    ${isOpen ? `
                      <div class="prog-ch-body">
                        ${ch.tasks.length ? `
                          <ul class="bcb-tasks">
                            ${ch.tasks.map((t) => `
                              <li class="${t.done ? 'done' : ''}">
                                <span>${t.done ? '✅' : '○'}</span>
                                <span>${escapeHtml(t.label)}</span>
                                ${t.progressText ? `<span class="bcb-task-prog">${escapeHtml(t.progressText)}</span>` : ''}
                              </li>
                            `).join('')}
                          </ul>
                        ` : (ch.goalSummary ? `<p class="dfc-note" style="margin:0">${escapeHtml(ch.goalSummary)}</p>` : '')}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        ` : ''}

        <section class="detail-flat-card prog-milestones-card">
          <div class="dfc-head">
            <h4>🏅 Meilensteine</h4>
            <span class="dfc-pill soft">${doneMilestones}/${prog.milestones.length}</span>
          </div>
          <div class="prog-ms-list">
            ${prog.milestones.map((m, idx) => `
              <div class="prog-ms-row${m.done ? ' done' : ''}">
                <span class="pms-icon" aria-hidden="true">${escapeHtml(m.icon || '🏅')}</span>
                <div class="pms-body">
                  <div class="pms-top">
                    <strong class="pms-title">${escapeHtml(m.title)}</strong>
                    <span class="pms-status">${formatWithCoins(m.progressText)}</span>
                  </div>
                  <div class="bqc-track"><div class="bqc-fill" style="width:${m.pct}%"></div></div>
                </div>
                ${m.done
                  ? '<span class="pms-done-badge" aria-label="Erreicht">✓</span>'
                  : (m.actionLabel ? `<button type="button" class="sheet-btn btn-soft pms-btn" data-ms-idx="${idx}">${escapeHtml(m.actionLabel)}</button>` : '')}
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    this.el.modalBody.querySelector('#btn-next-goal-cta')?.addEventListener('click', () => {
      this._executeGoalOrAlertAction(nm.actionType, nm.actionTarget, nm);
    });

    this.el.modalBody.querySelectorAll('[data-toggle-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chId = btn.dataset.toggleChapter;
        this._expandedProgressChapterId = openChapterId === chId ? null : chId;
        const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
        this._renderProgressModal();
        if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
      });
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
    const floorLabel = roomId === 'kitchen'
      ? 'Erdgeschoss · Rechts'
      : roomId === 'garden'
        ? 'Außenbereich'
        : roomId === 'loft'
          ? '1. Obergeschoss'
          : roomId === 'bedroom'
            ? '2. Stock · Links'
            : roomId === 'atelier'
              ? '2. Stock · Rechts'
              : 'Etage';

    this.el.modalTitle.textContent = `${room.icon} ${room.name}`;
    this.el.modalBody.innerHTML = `
      <section class="detail-flat-card unlock-room-v16">
        <div class="urv-hero">
          <div class="hc-icon urv-icon">${room.icon}</div>
          <div class="urv-copy">
            <span class="dfc-pill warm">${escapeHtml(floorLabel)}</span>
            <h3 class="urv-title">${escapeHtml(room.name)}</h3>
            <p class="urv-desc">${escapeHtml(room.description)}</p>
          </div>
        </div>

        <ul class="urv-check-list">
          ${reqRoom ? `
            <li class="urv-check-row ${reqMet ? 'ok' : 'locked'}">
              <span>${reqMet ? '✅' : '🔒'} ${reqRoom.icon} ${escapeHtml(reqRoom.name)}</span>
              <strong>${reqMet ? 'Freigeschaltet' : 'Zuerst öffnen'}</strong>
            </li>
          ` : ''}
          ${minHouseLevel > 1 ? `
            <li class="urv-check-row ${levelMet ? 'ok' : 'locked'}">
              <span>${levelMet ? '✅' : '⭐'} Haus-Stufe ${minHouseLevel}</span>
              <strong>${levelMet ? `Erreicht (St. ${curHouseLevel})` : `Aktuell St. ${curHouseLevel}`}</strong>
            </li>
          ` : ''}
          <li class="urv-check-row ${canAfford ? 'ok' : 'locked'}">
            <span>${canAfford ? '✅' : '🪙'} Baukosten</span>
            <strong>${room.unlockCost} ${coinIcon()}${canAfford ? '' : ` · noch ${missing}`}</strong>
          </li>
        </ul>

        <div class="urv-actions">
          ${isOpen ? `
            <button type="button" class="sheet-btn btn-sage full urv-btn" id="urc-visit-btn">${room.icon} Jetzt besuchen</button>
          ` : !reqMet && reqId ? `
            <button type="button" class="sheet-btn btn-gold full urv-btn" id="urc-req-btn">Zuerst ${reqRoom.icon} ${escapeHtml(reqRoom.name)}</button>
          ` : !levelMet ? `
            <button type="button" class="sheet-btn btn-gold full urv-btn" id="urc-unlock-btn" disabled>
              🔒 Ab Haus-Stufe ${minHouseLevel}
            </button>
          ` : `
            <button type="button" class="sheet-btn btn-gold full urv-btn" id="urc-unlock-btn" ${canAfford ? '' : 'disabled'}>
              ${canAfford ? `✨ Freischalten · ${room.unlockCost} ${coinIcon()}` : `Noch ${missing} ${coinIcon()} sammeln`}
            </button>
          `}
          <button type="button" class="sheet-btn btn-soft full urv-btn" id="urc-all-rooms">🏡 Alle Räume ansehen</button>
        </div>
      </section>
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
      this.el.modalTitle.textContent = '🎵 Haus-Jukebox';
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
        genre: 'Akustik-Folk',
        accent: '#e2953d'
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

    const heroAccent = currentTrack?.accent || '#e2953d';
    const heroTitle = currentTrack?.title || currentTrack?.name || currentTrackId;
    const heroIcon = currentTrack?.icon || '🎵';
    const heroStyle = getShortMusicStyle(currentTrack);
    const eqClass = isPlaying ? 'playing' : 'paused';
    const statusLabel = isPlaying ? 'Läuft' : muted ? 'Stumm' : 'Pausiert';

    this.el.modalBody.innerHTML = `
      <div class="jukebox-stack-v16">
        <section class="detail-flat-card jb-hero-v16" style="--track-accent:${escapeHtml(heroAccent)}">
          <div class="jbh-top">
            <div class="jukebox-vinyl ${eqClass}" aria-hidden="true">
              <span class="jukebox-vinyl-label">${escapeHtml(heroIcon)}</span>
            </div>
            <div class="jbh-info">
              <div class="jbh-eyebrow">
                <span class="dfc-pill ${isPlaying ? 'good' : 'soft'}">${escapeHtml(statusLabel)}</span>
                <span class="dfc-pill warm">${escapeHtml(heroStyle)}</span>
                <span class="jukebox-eq ${eqClass}" aria-hidden="true">
                  <span class="eq-bar"></span>
                  <span class="eq-bar"></span>
                  <span class="eq-bar"></span>
                  <span class="eq-bar"></span>
                </span>
              </div>
              <h3 class="jbh-title">${escapeHtml(heroTitle)}</h3>
            </div>
          </div>

          <div class="jbh-transport">
            <button type="button" class="sheet-btn btn-soft jbh-skip" id="jb-prev" title="Vorheriges Stück" aria-label="Vorheriges Stück">⏮</button>
            <button type="button" class="sheet-btn btn-gold jbh-play" id="jb-play-toggle" title="${isPlaying ? 'Musik pausieren' : 'Musik abspielen'}">
              ${isPlaying ? '⏸ Pause' : '▶ Abspielen'}
            </button>
            <button type="button" class="sheet-btn btn-soft jbh-skip" id="jb-next" title="Nächstes Stück" aria-label="Nächstes Stück">⏭</button>
          </div>

          <div class="jbh-volume">
            <label for="jb-volume">
              <span>🔊 Lautstärke</span>
              <strong id="jb-vol-label">${volPct} %</strong>
            </label>
            <input type="range" id="jb-volume" min="0" max="100" step="1" value="${volPct}" aria-label="Musik-Lautstärke">
          </div>

          <div class="jbh-toggles">
            <button type="button" class="atmo-pill${playlistMode === 'auto' ? ' active-soft' : ''}" id="jb-mode-toggle">
              ${playlistMode === 'auto' ? '📻 Auto-Mix' : '🔁 Wiederholen'}
            </button>
            <button type="button" class="atmo-pill${sfxEnabled ? ' active-soft' : ''}" id="jb-sfx-toggle">
              ${sfxEnabled ? '🔔 Effekte: An' : '🔕 Effekte: Aus'}
            </button>
          </div>
        </section>

        <section class="detail-flat-card sticker-summary-strip jb-coll-strip" aria-label="Musik-Sammlung">
          <div class="sss-top">
            <span>🎶 <strong>Schallplatten</strong></span>
            <span class="sss-count">${unlockedCount} / ${totalCount}</span>
          </div>
          <div class="bqc-track"><div class="bqc-fill" style="width:${progressPct}%"></div></div>
        </section>

        <div class="jb-track-list-v16">
          ${tracks.length ? tracks.map((track) => {
            const unlocked = unlockedSet.has(track.id);
            const isActive = unlocked && track.id === currentTrackId;
            const accent = track.accent || '#e2953d';
            const title = track.title || track.name || track.id;
            const styleLabel = getShortMusicStyle(track);
            const prog = !unlocked && typeof this.sim.getTrackProgress === 'function'
              ? this.sim.getTrackProgress(track)
              : null;
            const unlockHint = track.unlockHint || track.hint || 'Spiele weiter, um dieses Stück freizuschalten.';
            const lockBadge = prog?.label ? `🔒 ${prog.label}` : '🔒 Gesperrt';

            if (unlocked) {
              return `
                <div class="jb-track-row${isActive ? ' active' : ''}" style="--track-accent:${escapeHtml(accent)}">
                  <span class="jb-tr-icon" aria-hidden="true">${escapeHtml(track.icon || '🎵')}</span>
                  <div class="jb-tr-meta">
                    <strong class="jb-tr-title">${escapeHtml(title)}</strong>
                    <span class="jb-tr-style">${escapeHtml(styleLabel)}</span>
                  </div>
                  <button
                    type="button"
                    class="sheet-btn ${isActive ? 'btn-gold' : 'btn-soft'} jb-tr-btn"
                    data-track-id="${escapeHtml(track.id)}"
                    aria-label="${isActive && isPlaying ? `${escapeHtml(title)} pausieren` : `${escapeHtml(title)} abspielen`}"
                  >${isActive && isPlaying ? '⏸' : '▶'}</button>
                </div>
              `;
            }

            return `
              <button type="button" class="jb-track-row locked" data-locked-hint="${escapeHtml(unlockHint)}" style="--track-accent:${escapeHtml(accent)}">
                <span class="jb-tr-icon locked" aria-hidden="true">🔒</span>
                <div class="jb-tr-meta">
                  <strong class="jb-tr-title">${escapeHtml(title)}</strong>
                  <span class="jb-tr-style">${escapeHtml(styleLabel)}</span>
                </div>
                <span class="jb-tr-lock-pill">${escapeHtml(lockBadge)}</span>
              </button>
            `;
          }).join('') : `
            <section class="detail-flat-card gallery-empty-card">
              <p class="dfc-note" style="margin:0">Die Schallplatten werden gerade gestimmt…</p>
            </section>
          `}
        </div>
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
        const tid = btn.dataset.trackId;
        if (tid === currentTrackId && isPlaying) {
          this.actions.onToggleMusic?.();
        } else {
          this.actions.onSelectTrack?.(tid);
        }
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
    const bonusCoins = Math.max(0, Math.floor(report.bonusCoins || 0));
    this.el.welcomeClaim.innerHTML = bonusCoins > 0
      ? `Willkommens-Bonus (+${bonusCoins} ${coinIcon()}) einsammeln`
      : '☀️ Schön, wieder da zu sein!';
    this.el.welcomeBackdrop.hidden = false;
    this.el.welcomeClaim.onclick = () => {
      if (bonusCoins > 0) {
        this.sim.coins += bonusCoins;
        this.bumpCurrency('coins');
      }
      this.sim.awayReport = null;
      this.sim.save();
      this.el.welcomeBackdrop.hidden = true;
      this.refreshAll();
    };
  }

  // Projiziert pro Tier sauber getrennt:
  // - Oben (Element B): 💭 Gedanken- & Gefühls-Sprechblase (rein informativ, pointer-events: none)
  // - Unten (Element A): 🎯 Antippbarer Bedürfnis-/Interaktions-Shortcut (nur wenn wirklich nötig, strenge Schlaf-Regel!)
  updateThoughtBubbles(projections, time, extraBubbles = []) {
    if (this.cozyMode) {
      for (const node of this.bubbleNodes.values()) {
        if (node._isVisible !== false) {
          node._isVisible = false;
          node.style.display = 'none';
        }
      }
      return;
    }

    const viewportW = this._viewportW || window.innerWidth;
    const isPhone = viewportW <= 640;
    const isTablet = viewportW > 640 && viewportW <= 1024;
    const activeIds = new Set();
    const visibleBubbles = [];
    let passiveCount = 0;
    const maxPassiveBubbles = isPhone ? 1 : (isTablet ? 2 : 4);

    for (const item of projections) {
      const { pet, x, y, visible } = item;
      if (!visible || !pet) continue;

      const actionShortcut = resolvePetActionShortcut(pet, time, this.sim);
      const thoughtData = resolvePetThoughtBubble(pet, time, isPhone);

      if (!actionShortcut && !thoughtData) continue;

      activeIds.add(pet.id);
      let stack = this.bubbleNodes.get(pet.id);
      if (!stack) {
        stack = document.createElement('div');
        stack.className = 'pet-overhead-stack';
        stack.dataset.petId = pet.id;

        // Element B (oben): rein informative Gedankenblase
        const thoughtEl = document.createElement('div');
        thoughtEl.className = 'pet-thought-text';
        thoughtEl.hidden = true;
        thoughtEl.setAttribute('aria-hidden', 'true');

        // Element A (darunter, näher am Tier): antippbarer Shortcut-Button
        const actionBtn = document.createElement('button');
        actionBtn.type = 'button';
        actionBtn.className = 'pet-action-shortcut';
        actionBtn.hidden = true;
        actionBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const isM = actionBtn.dataset.isMischief === '1';
          const isR = actionBtn.dataset.isRequest === '1';
          const act = actionBtn.dataset.statusAction || '';
          if (act === 'vet_vax') {
            this._executeGoalOrAlertAction('openPetVet', pet.id);
          } else if (typeof this.actions.onTapPetWish === 'function') {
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

        stack.appendChild(thoughtEl);
        stack.appendChild(actionBtn);
        stack._thoughtEl = thoughtEl;
        stack._actionBtn = actionBtn;
        stack._thoughtKey = '';
        stack._actionKey = '';
        stack._hasAction = false;

        this.el.overlay.appendChild(stack);
        this.bubbleNodes.set(pet.id, stack);
      }

      const thoughtEl = stack._thoughtEl;
      const actionBtn = stack._actionBtn;

      // DOM-Signatur-Check für Element B (Gedankenblase)
      const nextThoughtKey = thoughtData ? `${thoughtData.key}|${thoughtData.mode}` : '';
      if (stack._thoughtKey !== nextThoughtKey) {
        stack._thoughtKey = nextThoughtKey;
        if (thoughtData) {
          thoughtEl.className = `pet-thought-text mode-${thoughtData.mode}`;
          const iconHtml = thoughtData.icon
            ? `<span class="ptt-icon" aria-hidden="true">${escapeHtml(thoughtData.icon)}</span>`
            : '';
          thoughtEl.innerHTML = `${iconHtml}<span class="ptt-body">${escapeHtml(thoughtData.text)}</span>`;
          thoughtEl.hidden = false;
        } else {
          thoughtEl.hidden = true;
        }
      }

      // DOM-Signatur-Check für Element A (Action-Shortcut-Button)
      const nextActionKey = actionShortcut
        ? `${actionShortcut.key}|${actionShortcut.icon}|${actionShortcut.sev}|${actionShortcut.statusAction}`
        : '';
      if (stack._actionKey !== nextActionKey) {
        stack._actionKey = nextActionKey;
        if (actionShortcut) {
          actionBtn.dataset.isMischief = actionShortcut.isMischief ? '1' : '0';
          actionBtn.dataset.isRequest = actionShortcut.isRequest ? '1' : '0';
          actionBtn.dataset.statusAction = actionShortcut.statusAction || '';
          actionBtn.className = `pet-action-shortcut ${actionShortcut.sev}${actionShortcut.isMischief ? ' is-mischief' : ''}`;
          actionBtn.title = actionShortcut.title;
          actionBtn.setAttribute('aria-label', actionShortcut.title);
          actionBtn.innerHTML =
            `<span class="pas-icon" aria-hidden="true">${escapeHtml(actionShortcut.icon)}</span>` +
            '<span class="pas-pulse-dot" aria-hidden="true"></span>';
          actionBtn.hidden = false;
        } else {
          actionBtn.hidden = true;
        }
      }

      const hasAction = Boolean(actionShortcut);
      const hasThought = Boolean(thoughtData);
      if (stack._hasAction !== hasAction) {
        stack._hasAction = hasAction;
        stack.classList.toggle('has-action', hasAction);
      }

      const estW = hasThought ? (isPhone ? 148 : 196) : 52;
      const estH = (hasThought ? (isPhone ? 34 : 46) : 0) + (hasAction ? 48 : 0) + (hasThought && hasAction ? 10 : 0);
      visibleBubbles.push({
        id: pet.id,
        node: stack,
        x,
        y: y - 10,
        estW,
        estH,
        padX: hasThought ? (isPhone ? 84 : 116) : 32,
        minY: hasThought && hasAction ? 102 : 66
      });
    }

    // Nachbarschafts-Sprechblasen (Dachvogel, Streunerkatze, Gassi-Geher, Postbote, Jahreszeiten-Szenen etc.)
    if (Array.isArray(extraBubbles) && extraBubbles.length) {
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
        visibleBubbles.push({
          id: bubbleId,
          node,
          x: extra.x,
          y: extra.y - 12,
          estW: isPhone ? 148 : 190,
          estH: 38,
          padX: isPhone ? 86 : 114,
          minY: 66
        });
      }
    }

    // Sprechblasen-Entzerrung (rein rechnerisch ohne DOM-Reflow!): überlappende Blasen sanft nach oben versetzen
    if (visibleBubbles.length > 1) {
      visibleBubbles.sort((a, b) => b.y - a.y);
      for (let pass = 0; pass < 3; pass++) {
        let moved = false;
        for (let i = 0; i < visibleBubbles.length; i++) {
          for (let j = i + 1; j < visibleBubbles.length; j++) {
            const lower = visibleBubbles[i];
            const upper = visibleBubbles[j];
            const minDx = Math.min(185, (lower.estW + upper.estW) * 0.44);
            const minDy = Math.max(44, lower.estH + 6);
            if (Math.abs(upper.x - lower.x) < minDx && Math.abs(upper.y - lower.y) < minDy) {
              upper.y = Math.max(upper.minY || 66, lower.y - minDy);
              moved = true;
            }
          }
        }
        if (!moved) break;
      }
    }

    for (const b of visibleBubbles) {
      const padX = b.padX || (isPhone ? 42 : 76);
      const nx = Math.max(padX, Math.min(viewportW - padX, b.x));
      const ny = Math.max(b.minY || 64, b.y);
      if (b.node._isVisible !== true) {
        b.node._isVisible = true;
        b.node.style.display = 'flex';
      }
      if (
        b.node._lastX === undefined ||
        Math.abs(nx - b.node._lastX) >= 0.5 ||
        Math.abs(ny - b.node._lastY) >= 0.5
      ) {
        b.node._lastX = nx;
        b.node._lastY = ny;
        b.node.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    }

    for (const [id, node] of this.bubbleNodes.entries()) {
      if (!activeIds.has(id) && node._isVisible !== false) {
        node._isVisible = false;
        node.style.display = 'none';
      }
    }
  }
}
