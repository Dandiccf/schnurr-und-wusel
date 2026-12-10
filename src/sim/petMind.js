// KI-Persönlichkeit, Bedürfnisse, Verdauung, Körpersprache, Chronotyp, Marotten & Reinforcement Learning
import { SPECIES, QUIRKS, TRICKS } from '../data/catalog.js';

const TRICK_MAP = new Map((TRICKS || []).map((t) => [t.id, t]));
const QUIRK_ALIASES = {
  boxLover: 'boxKing',
  playful: 'zoomieFan',
  loyal: 'peacekeeper'
};

function normalizeQuirkIds(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    const mapped = QUIRK_ALIASES[raw] || raw;
    if (QUIRKS[mapped] && !seen.has(mapped)) {
      seen.add(mapped);
      out.push(mapped);
    }
  }
  return out;
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function hashString(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || 'pet');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function createSeededRng(seedStr) {
  let a = hashString(seedStr) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

export const TOPIC_LABELS = {
  box: 'Pappkartons',
  cushion: 'Kuschelkissen',
  scratch: 'Kratzbäume',
  tv: 'Aquarium-TV',
  toy: 'Spielzeug',
  garden: 'Sonnengarten',
  butterfly: 'Schmetterlinge',
  sun: 'Sonnenplätze',
  bowl: 'Leckereien',
  drink: 'Frisches Wasser',
  dig: 'Schatzbuddeln',
  wheel: 'Holz-Laufrad',
  perch: 'Schaukel-Äste',
  company: 'Kuschelrunden',
  zoomies: 'Flitzrunden',
  explore: 'Entdeckungstouren',
  treat: 'Knusper-Leckerlis',
  ribbon: 'Rotes Band',
  ball: 'Hüpfball',
  laser: 'Lichtpunkte',
  brush: 'Fellpflege',
  groom: 'Sich putzen',
  rub: 'Köpfchen geben',
  cuddle: 'Schmusen',
  couch: 'Blaue Couch',
  window: 'Fensterbank',
  loft: 'Dachboden',
  sniff: 'Schnüffel-Spuren',
  retreat: 'Ruhige Rückzugsorte',
  music: 'Spieluhr-Melodien'
};

export const SPECIES_TRAITS_SUMMARY = {
  dog: ['🎾 Apportiert Bälle', '👃 Schnüffel-Spur', '🐾 Folgt dir treu', '🛡️ Meldet Besuch'],
  cat: ['🧗 Kletter-Akrobat', '🐾 Pirschen & Kicken', '📦 Karton-König', '😼 Eigener Kopf'],
  rabbit: ['🦘 Binky-Luftsprünge', '👀 Männchen-Späher', '🐾 Warn-Klopfen', '🥕 Garten-Gourmet'],
  hamster: ['🐹 Hamster-Backen', '💨 Stop-&-Go-Flitzer', '🎡 Laufrad-Profi', '🌙 Nachtaktiv'],
  bird: ['🪽 Echter 3D-Flug', '🎵 Melodischer Sänger', '🌳 Baum-Aussicht', '👀 Kopfschieflegen']
};

export const VET_CONDITIONS = {
  pawSplinter: {
    id: 'pawSplinter',
    icon: '🩹',
    label: 'Kleiner Pfoten-Splitter',
    shortLabel: 'Pfoten-Splitter',
    desc: 'Hat sich beim Toben einen winzigen Splitter eingetreten – läuft etwas vorsichtiger.',
    treatCost: 20,
    treatLabel: 'Splitter sanft entfernen'
  },
  sniffles: {
    id: 'sniffles',
    icon: '🤧',
    label: 'Kleiner Schnupfen',
    shortLabel: 'Schnupfen',
    desc: 'Niest ab und zu niedlich und kuschelt sich am liebsten ins Warme.',
    treatCost: 20,
    treatLabel: 'Warmen Kräutertee geben'
  },
  tummyAche: {
    id: 'tummyAche',
    icon: '🫄',
    label: 'Kleines Bauchgrummeln',
    shortLabel: 'Bauchgrummeln',
    desc: 'Ein paar Snacks zu viel – ruht sich lieber kurz aus.',
    treatCost: 18,
    treatLabel: 'Bauch sanft beruhigen'
  },
  checkupDue: {
    id: 'checkupDue',
    icon: '🩺',
    label: 'Routine-Check fällig',
    shortLabel: 'Checkup fällig',
    desc: 'Dr. Sonnenschein empfiehlt eine kurze Vorsorge-Kontrolle.',
    treatCost: 15,
    treatLabel: 'Routine-Kontrolle'
  }
};

export function getRelationLabel(val) {
  const v = Number.isFinite(val) ? val : 0;
  if (v < 0.16) return 'Fremd';
  if (v < 0.34) return 'Neugierig';
  if (v < 0.52) return 'Vertraut';
  if (v < 0.70) return 'Spielkameraden';
  if (v < 0.88) return 'Beste Freunde';
  return 'Unzertrennlich';
}

export class PetMind {
  constructor(def, savedState = null) {
    this.id = def?.id || 'pet';
    this.species = def?.species || 'cat';
    this.speciesCfg = SPECIES[this.species] || SPECIES.cat;
    this.quirks = normalizeQuirkIds(def?.quirks);

    // Deterministische Charakterwerte aus def.id + SPECIES
    const rng = createSeededRng(`${this.id}:${this.species}:traits`);
    const randSigned = (amp) => (rng() * 2 - 1) * amp;

    const earlyShift = this.hasQuirk('earlyBird') ? -0.55 : 0;
    const nightShift = this.hasQuirk('nightOwl') ? 0.55 : 0;

    this.traits = {
      curiosity: round3(clamp((this.speciesCfg.curiosity - 0.5) * 2.4 + randSigned(0.95), -2, 2)),
      caution: round3(clamp((this.speciesCfg.caution - 0.5) * 2.4 + randSigned(0.95), -2, 2)),
      company: round3(clamp((this.speciesCfg.sociability - 0.5) * 2.4 + randSigned(0.95), -2, 2)),
      drive: round3(clamp((this.speciesCfg.metabolism - 1.0) * 3.0 + randSigned(1.05), -2, 2)),
      playfulness: round3(clamp(((this.speciesCfg.playRecovery || 0.018) - 0.018) * 75 + randSigned(1.1), -2, 2)),
      chronotype: round3(clamp(randSigned(1.45) + earlyShift + nightShift, -2, 2)),
      tempo: round3(clamp(0.85 + rng() * (1.18 - 0.85), 0.85, 1.18))
    };

    // Vollständige Bedürfnisse (alle 0..1) mit minimaler deterministischer Streuung
    const needRng = createSeededRng(`${this.id}:needs`);
    const jitter = (center, spread) => round3(clamp(center + (needRng() * 2 - 1) * spread, 0.04, 0.96));

    this.energy = jitter(0.75, 0.05);
    this.hunger = jitter(0.28, 0.05);
    this.thirst = jitter(0.22, 0.04);
    this.bowel = jitter(0.18, 0.04);
    this.digesting = 0;
    this.treatSatiety = 0;
    this.hygiene = jitter(0.86, 0.03);
    this.happiness = jitter(0.78, 0.04);
    this.play = jitter(0.68, 0.05);
    this.affection = jitter(0.55, 0.05);
    this.solitude = jitter(0.12, 0.03);

    this.bond = typeof def?.starterBond === 'number' ? Math.max(0, def.starterBond) : 5;
    this.manners = 0.42;
    this.scoldCount = 0;
    this.health = 1.0;
    this.condition = null;
    this.vaccinated = false;
    this.vetCheckups = 0;
    this.lastVetAt = 0;
    this.immunity = 0.78;
    this.neglectLevel = 0.0;
    this.careGlow = 0.35;
    this.isLethargic = false;
    this.experience = {};
    this.recent = {};
    this.friends = {};
    this.favoriteCounts = {};
    this.tricks = {};
    this.talentShowBestStars = 0;
    this.talentShowWins = 0;

    if (savedState) {
      this.restore(savedState);
    }
  }

  // Alias/Sync zu hygiene & happiness für volle Rückwärtskompatibilität + UI 2.0
  get cleanliness() {
    return this.hygiene;
  }

  set cleanliness(val) {
    if (typeof val === 'number' && Number.isFinite(val)) {
      this.hygiene = clamp(val, 0.10, 1.0);
    }
  }

  get grooming() {
    return this.hygiene;
  }

  set grooming(val) {
    if (typeof val === 'number' && Number.isFinite(val)) {
      this.hygiene = clamp(val, 0.10, 1.0);
    }
  }

  get mood() {
    return this.happiness;
  }

  set mood(val) {
    if (typeof val === 'number' && Number.isFinite(val)) {
      this.happiness = clamp(val, 0.15, 1.0);
    }
  }

  hasQuirk(quirkId) {
    return this.quirks.includes(quirkId);
  }

  get bondLevel() {
    return 1 + Math.floor(Math.max(0, this.bond) / 15);
  }

  get bondProgress() {
    return Math.max(0, this.bond) % 15;
  }

  // Spieler-Fürsorge-Wohlfühlpuffer: hält nach aktivem Streicheln, Füttern, Bürsten & Spielen lange vor
  recordPlayerCare(amount = 0.45) {
    const safeAmt = clamp(Number.isFinite(amount) ? amount : 0.45, 0.02, 1.0);
    this.careGlow = round3(clamp((Number.isFinite(this.careGlow) ? this.careGlow : 0) + safeAmt, 0, 1.0));
    this.neglectLevel = round3(clamp((Number.isFinite(this.neglectLevel) ? this.neglectLevel : 0) - safeAmt * 0.65, 0, 1.0));
    this.happiness = round3(clamp(this.happiness + safeAmt * 0.14, 0.34, 1.0));
    return this.careGlow;
  }

  // Verdauung & Toilette
  eatBite(amount = 0.08) {
    const safeAmt = clamp(Number.isFinite(amount) ? amount : 0.08, 0.01, 0.6);
    this.hunger = round3(clamp(this.hunger - safeAmt, 0.02, 0.92));
    this.digesting = round3(clamp(this.digesting + safeAmt * 0.78, 0, 1.0));
    this.thirst = round3(clamp(this.thirst + safeAmt * 0.14, 0.02, 0.94));
    this.happiness = round3(clamp(this.happiness + safeAmt * 0.16, 0.34, 1.0));
    return {
      hunger: this.hunger,
      digesting: this.digesting,
      thirst: this.thirst
    };
  }

  eatTreat(amount = 0.30) {
    const safeAmt = clamp(Number.isFinite(amount) ? amount : 0.30, 0.01, 0.6);
    this.eatBite(safeAmt);
    this.recordPlayerCare(0.52);

    // Charaktergerechter Sättigungszuwachs:
    // - foodie (Naschkatze): +0.23 (~4-5 Leckerlis)
    // - vorsichtig / geringer Drive (drive < -0.5): +0.39 (~2-3 Leckerlis)
    // - normal: +0.33 (~3 Leckerlis)
    const satietyGain = this.hasQuirk('foodie')
      ? 0.23
      : this.traits.drive < -0.5
        ? 0.39
        : 0.33;
    this.treatSatiety = round3(clamp(this.treatSatiety + satietyGain, 0, 1.0));

    return {
      hunger: this.hunger,
      treatSatiety: this.treatSatiety,
      digesting: this.digesting,
      desire: this.evaluateTreatDesire()
    };
  }

  evaluateTreatDesire(time = 0) {
    if (this.condition === 'tummyAche') {
      return {
        level: 'full',
        score: 0.02,
        label: 'Kleines Bauchgrummeln',
        reason: 'Hat gerade kleines Bauchgrummeln und ruht sich lieber aus'
      };
    }

    const isFoodie = this.hasQuirk('foodie');
    const isLowDrive = this.traits.drive < -0.4;
    const fullThreshold = isFoodie ? 0.92 : isLowDrive ? 0.68 : 0.78;
    const nibbleThreshold = fullThreshold * 0.58;
    // Zusatz-Sättigung bei vollem Magen (z. B. direkt nach einer großen Napf-Mahlzeit)
    const digestBonus = Math.max(0, this.digesting - 0.38) * 0.35;
    const effectiveSatiety = this.treatSatiety + digestBonus;
    const fullBellyTreatThreshold = isFoodie ? 0.76 : isLowDrive ? 0.44 : 0.68;

    if (
      effectiveSatiety >= fullThreshold ||
      (this.hunger <= 0.08 && this.treatSatiety >= fullBellyTreatThreshold)
    ) {
      return {
        level: 'full',
        score: 0.05,
        label: 'Pappsatt & kugelrund',
        reason: 'Hat genug Leckerlis genascht und braucht erstmal eine Pause'
      };
    }

    if (this.treatSatiety >= nibbleThreshold || this.hunger <= 0.16) {
      return {
        level: 'nibbling',
        score: 0.48,
        label: 'Fast satt – eins geht noch',
        reason: 'Langsam satt, nascht aber gemächlich noch ein Stück'
      };
    }

    return {
      level: 'eager',
      score: 0.95,
      label: 'Lust auf Knusper-Leckerlis',
      reason: 'Freut sich riesig über ein Leckerli'
    };
  }

  getSatietySummary() {
    const desire = this.evaluateTreatDesire();
    if (desire.level === 'full') {
      return {
        level: 'full',
        shortLabel: 'Pappsatt',
        label: 'Pappsatt & kugelrund',
        treatSatiety: round3(this.treatSatiety),
        hunger: round3(this.hunger)
      };
    }
    if (this.hunger >= 0.62) {
      return {
        level: 'hungry',
        shortLabel: 'Hungrig',
        label: 'Hat richtig Appetit',
        treatSatiety: round3(this.treatSatiety),
        hunger: round3(this.hunger)
      };
    }
    if (desire.level === 'nibbling') {
      return {
        level: 'nibbling',
        shortLabel: 'Gut satt',
        label: 'Gut gesättigt',
        treatSatiety: round3(this.treatSatiety),
        hunger: round3(this.hunger)
      };
    }
    return {
      level: 'eager',
      shortLabel: 'Appetitlich',
      label: 'Freut sich über Snacks',
      treatSatiety: round3(this.treatSatiety),
      hunger: round3(this.hunger)
    };
  }

  needsToilet() {
    return this.bowel >= 0.68;
  }

  relieveToilet() {
    this.bowel = 0.05;
    this.happiness = round3(clamp(this.happiness + 0.05, 0.34, 1.0));
    return this.bowel;
  }

  getRelationLabel(val) {
    const v = typeof val === 'string' ? this.getFriendship(val) : val;
    return getRelationLabel(v);
  }

  getSpeciesTraitsSummary() {
    const list = SPECIES_TRAITS_SUMMARY[this.species] || SPECIES_TRAITS_SUMMARY.cat;
    return [...list];
  }

  getMannersLabel() {
    const m = clamp(Number.isFinite(this.manners) ? this.manners : 0.42, 0, 1);
    if (m < 0.35) return 'Frecher Wirbelwind';
    if (m < 0.65) return 'Verspielt & lernwillig';
    if (m < 0.85) return 'Gut erzogen';
    return 'Vorbildlicher Engel';
  }

  evaluateMischiefChance(kind = 'general') {
    const manners = clamp(Number.isFinite(this.manners) ? this.manners : 0.42, 0, 1);
    const play = clamp(Number.isFinite(this.play) ? this.play : 0.5, 0, 1);
    const energy = clamp(Number.isFinite(this.energy) ? this.energy : 0.5, 0, 1);
    const expKey = `mischief_${String(kind || 'general')}`;
    const learned = typeof this.experience[expKey] === 'number' ? clamp(this.experience[expKey], -1, 1) : 0;

    let chance = 0.04 + (1 - manners) * 0.16 + play * 0.055 + energy * 0.045;
    chance += learned * 0.12;
    if (manners >= 0.85) {
      chance *= 0.5;
    }
    return round3(clamp(chance, 0.04, 0.28));
  }

  recordScold(kind = 'general', time = 0) {
    const safeKind = String(kind || 'general');
    this.manners = round3(clamp((Number.isFinite(this.manners) ? this.manners : 0.42) + 0.12, 0, 1));
    this.scoldCount = Math.max(0, Math.floor(this.scoldCount || 0)) + 1;
    const exp = this.learn(`mischief_${safeKind}`, -0.78, time);
    return {
      manners: this.manners,
      mannersLabel: this.getMannersLabel(),
      scoldCount: this.scoldCount,
      experience: exp
    };
  }

  getHealthSummary() {
    const health = round3(clamp(Number.isFinite(this.health) ? this.health : 1.0, 0.48, 1.0));
    const healthPct = Math.round(health * 100);
    const immunity = round3(clamp(Number.isFinite(this.immunity) ? this.immunity : (this.vaccinated ? 1.0 : 0.78), 0, 1));
    const immunityPct = Math.round(immunity * 100);
    const neglectLevel = round3(clamp(Number.isFinite(this.neglectLevel) ? this.neglectLevel : 0, 0, 1));
    const isLethargic = Boolean(this.isLethargic || immunity < 0.45 || health < 0.65);
    const condition = this.condition && VET_CONDITIONS[this.condition] ? this.condition : null;
    const conditionMeta = condition ? VET_CONDITIONS[condition] : null;
    const vaccinated = Boolean(this.vaccinated);
    const vetCheckups = Math.max(0, Math.floor(this.vetCheckups || 0));
    const isAilment =
      condition === 'pawSplinter' || condition === 'sniffles' || condition === 'tummyAche';
    const needsVet = Boolean(condition) || health < 0.85 || isLethargic;

    let badgeText = '💚 Kerngesund';
    let badgeTone = 'ok';
    if (isAilment && conditionMeta) {
      badgeText = `${conditionMeta.icon} ${conditionMeta.shortLabel}`;
      badgeTone = 'warn';
    } else if (isLethargic) {
      badgeText = '🥱 Schlapp & geschwächt';
      badgeTone = 'warn';
    } else if (condition === 'checkupDue' && conditionMeta) {
      badgeText = `${conditionMeta.icon} ${conditionMeta.shortLabel}`;
      badgeTone = 'info';
    } else if (vaccinated) {
      badgeText = '🛡️ Topfit & geimpft';
      badgeTone = 'ok';
    }

    return {
      health,
      healthPct,
      immunity,
      immunityPct,
      neglectLevel,
      isLethargic,
      condition,
      conditionMeta,
      vaccinated,
      vetCheckups,
      needsVet,
      badgeText,
      badgeTone
    };
  }

  getCareWarnings(worldCtx = {}) {
    const ctx = worldCtx && typeof worldCtx === 'object' ? worldCtx : {};
    const warnings = [];
    const cond = this.condition && VET_CONDITIONS[this.condition] ? this.condition : null;
    const condMeta = cond ? VET_CONDITIONS[cond] : null;
    const isAilment = cond === 'pawSplinter' || cond === 'sniffles' || cond === 'tummyAche';

    if (isAilment && condMeta) {
      warnings.push({
        id: 'sick',
        severity: 'urgent',
        icon: condMeta.icon,
        label: condMeta.shortLabel,
        detail: condMeta.desc
      });
    }

    if (this.isLethargic || this.immunity < 0.45) {
      warnings.push({
        id: 'lethargic',
        severity: 'urgent',
        icon: '🥱',
        label: 'Schlapp & träge',
        detail: 'Abwehrkräfte geschwächt – ein Checkup oder eine Impfung bei Dr. Sonnenschein hilft sofort!'
      });
    }

    if (cond === 'checkupDue') {
      warnings.push({
        id: 'checkupDue',
        severity: 'warn',
        icon: '🩺',
        label: 'Vorsorge fällig',
        detail: 'Dr. Sonnenschein empfiehlt eine kurze Routine-Kontrolle.'
      });
    }

    if (!this.vaccinated) {
      warnings.push({
        id: 'unvaccinated',
        severity: this.immunity < 0.55 ? 'warn' : 'info',
        icon: '💉',
        label: 'Ungeimpft',
        detail: 'Ohne Impfschutz sinken die Abwehrkräfte mit der Zeit ab.'
      });
    }

    const foodEmpty = typeof ctx.foodBowl === 'number' && ctx.foodBowl < 0.12;
    if (this.hunger > 0.60) {
      warnings.push({
        id: 'hungry',
        severity: this.hunger > 0.78 || foodEmpty ? 'urgent' : 'warn',
        icon: '🍽️',
        label: foodEmpty ? 'Hungrig (Napf leer!)' : this.hunger > 0.75 ? 'Sehr hungrig' : 'Hat Hunger',
        detail: foodEmpty ? 'Der Futternapf in der Küche ist leer.' : 'Freut sich über ein Leckerli oder frisches Futter im Napf.'
      });
    }

    const waterEmpty = typeof ctx.waterBowl === 'number' && ctx.waterBowl < 0.12;
    if (this.thirst > 0.60) {
      warnings.push({
        id: 'thirsty',
        severity: this.thirst > 0.78 || waterEmpty ? 'urgent' : 'warn',
        icon: '💧',
        label: waterEmpty ? 'Durstig (Napf leer!)' : this.thirst > 0.75 ? 'Sehr durstig' : 'Hat Durst',
        detail: waterEmpty ? 'Der Wassernapf in der Küche ist leer.' : 'Freut sich über frisches Wasser in der Küche.'
      });
    }

    if (this.hygiene < 0.35) {
      warnings.push({
        id: 'mattedFur',
        severity: 'warn',
        icon: '🪮',
        label: 'Fell zerzaust',
        detail: 'Eine Runde mit der Fellbürste bringt sofort wieder seidigen Glanz!'
      });
    }

    if (this.energy < 0.30) {
      warnings.push({
        id: 'sleepy',
        severity: this.energy < 0.20 ? 'warn' : 'info',
        icon: '😴',
        label: 'Müde & schläfrig',
        detail: 'Gähnt gemütlich und freut sich über ein ruhiges Nickerchen.'
      });
    }

    if (this.happiness < 0.42 || this.neglectLevel >= 0.42) {
      warnings.push({
        id: 'sad',
        severity: this.happiness < 0.32 || this.neglectLevel >= 0.65 ? 'urgent' : 'warn',
        icon: '😢',
        label: 'Traurig & vernachlässigt',
        detail: 'Wünscht sich dringend liebevolle Fürsorge, Futter & Streicheleinheiten.'
      });
    }

    const order = { urgent: 0, warn: 1, info: 2 };
    warnings.sort((a, b) => (order[a.severity] ?? 3) - (order[b.severity] ?? 3));
    return warnings;
  }

  getPickupReaction(species = this.species) {
    const sp = species || this.species || 'cat';
    const highBond = this.bond >= 18;
    const medBond = this.bond >= 8;

    if (highBond) {
      if (sp === 'cat') {
        return {
          icon: '💛',
          mood: 'relaxed',
          purrs: true,
          wags: false,
          wiggles: false,
          pickupText: 'Schnurrrr… ich mach mich ganz entspannt!',
          dropText: 'Sanft gelandet, schnurr!'
        };
      }
      if (sp === 'dog') {
        return {
          icon: '🐶',
          mood: 'excited',
          purrs: false,
          wags: true,
          wiggles: false,
          pickupText: 'Juhu! Wo tragen wir mich hin?! *wedel*',
          dropText: 'Wuff! Toller neuer Platz!'
        };
      }
      if (sp === 'rabbit') {
        return {
          icon: '🐰',
          mood: 'cozy',
          purrs: true,
          wags: false,
          wiggles: false,
          pickupText: 'Oh, ganz sanft und warm gehalten…',
          dropText: 'Hoppel! Hier ist es gemütlich!'
        };
      }
      if (sp === 'hamster') {
        return {
          icon: '🐹',
          mood: 'curious',
          purrs: false,
          wags: false,
          wiggles: false,
          pickupText: 'Hui! Was für eine Aussicht von hier oben!',
          dropText: 'Wusel! Gleich mal alles beschnuppern!'
        };
      }
      return {
        icon: '🐦',
        mood: 'happy',
        purrs: false,
        wags: false,
        wiggles: false,
        pickupText: 'Tschilp! Eine gemütliche Gratis-Flugstunde!',
        dropText: 'Piep! Sanfte Landung!'
      };
    }

    if (medBond) {
      if (sp === 'dog') {
        return {
          icon: '🐶',
          mood: 'curious',
          purrs: false,
          wags: true,
          wiggles: false,
          pickupText: 'Ui! Hoch hinaus – *wedelt neugierig*',
          dropText: 'Wuff, da bin ich wieder!'
        };
      }
      if (sp === 'cat') {
        return {
          icon: '🐱',
          mood: 'curious',
          purrs: false,
          wags: false,
          wiggles: false,
          pickupText: 'Miau? Na gut, aber bitte schön vorsichtig!',
          dropText: 'Hüpf! Schon wieder auf Samtpfoten.'
        };
      }
      return {
        icon: '🐾',
        mood: 'curious',
        purrs: false,
        wags: false,
        wiggles: false,
        pickupText: 'Oh! Wo geht die Reise hin?',
        dropText: 'Wieder sicher auf dem Boden!'
      };
    }

    // Geringe Bindung: zappelt kurz und guckt empört!
    if (sp === 'cat') {
      return {
        icon: '😾',
        mood: 'indignant',
        purrs: false,
        wags: false,
        wiggles: true,
        pickupText: 'Miau! Hey, vorsichtig mit meinem Pelz!',
        dropText: 'Hmpf! *schüttelt empört das Fell zurecht*'
      };
    }
    if (sp === 'dog') {
      return {
        icon: '🐶',
        mood: 'indignant',
        purrs: false,
        wags: false,
        wiggles: true,
        pickupText: 'Huch! *zappelt kurz* Hey, ich hab eigene Pfoten!',
        dropText: 'Puh! Wieder festen Boden unter den Pfoten!'
      };
    }
    return {
      icon: '😳',
      mood: 'indignant',
      purrs: false,
      wags: false,
      wiggles: true,
      pickupText: 'Huch! *zappelt kurz* Bitte bald wieder absetzen!',
      dropText: 'Puh! *guckt kurz empört und putzt sich*'
    };
  }

  getStormPersonality() {
    const caution01 = round3(clamp(0.5 + (this.traits.caution || 0) / 4, 0.04, 0.96));
    const curiosity01 = round3(clamp(0.5 + (this.traits.curiosity || 0) / 4, 0.04, 0.96));
    const lowTrust = (this.bond || 0) < 6;
    const timidSpecies = this.species === 'rabbit' || this.species === 'hamster';

    if (timidSpecies || caution01 >= 0.55 || lowTrust) {
      return {
        profile: 'timid',
        isTimid: true,
        isBold: false,
        fearsLightning: true,
        watchesStorm: false,
        caution: caution01,
        curiosity: curiosity01,
        label: 'Schreckhaft bei Gewitter'
      };
    }

    if (curiosity01 >= 0.62 && caution01 < 0.52) {
      return {
        profile: 'bold',
        isTimid: false,
        isBold: true,
        fearsLightning: false,
        watchesStorm: true,
        caution: caution01,
        curiosity: curiosity01,
        label: 'Fasziniert vom Gewitter'
      };
    }

    return {
      profile: 'calm',
      isTimid: false,
      isBold: false,
      fearsLightning: false,
      watchesStorm: false,
      caution: caution01,
      curiosity: curiosity01,
      label: 'Gelassen bei Gewitter'
    };
  }

  getBodyLanguage(state = 'idle', context = null) {
    if (this.condition === 'pawSplinter') {
      return 'Hebt beim Gehen vorsichtig ein Pfötchen – kleiner Splitter!';
    }
    if (this.condition === 'sniffles') {
      return 'Schnieft kurz und niest ganz leise – sucht ein warmes Plätzchen';
    }
    if (this.condition === 'tummyAche') {
      return 'Liegt ruhig mit rundem Bäuchlein und wünscht sich sanfte Pflege';
    }
    if (String(state || 'idle') === 'carried') {
      const react = this.getPickupReaction(this.species);
      return react.wiggles
        ? 'Zappelt kurz überrascht in der Luft und guckt leicht empört'
        : react.purrs
          ? 'Hängt ganz entspannt und schnurrt vertrauensvoll beim Hochheben'
          : react.wags
            ? 'Wedelt begeistert in der Luft und freut sich auf den neuen Platz'
            : 'Lässt sich neugierig durch das Haus tragen';
    }
    if (this.isLethargic) {
      return 'Wirkt spürbar schlapp und träge – geschwächte Abwehrkräfte brauchen Dr. Sonnenschein!';
    }

    const hour =
      typeof context === 'number' && Number.isFinite(context)
        ? context
        : typeof context?.hour === 'number' && Number.isFinite(context.hour)
          ? context.hour
          : 12;
    const s = String(state || 'idle');
    const ctx = context && typeof context === 'object' ? context : null;
    if (s === 'sheepish') {
      return 'Senkt betreten den Kopf, legt die Ohren an und gelobt Besserung';
    }
    if (s === 'angryBark') {
      return 'Bellt übermütig und frech am Zaun – braucht eine sanfte Ermahnung!';
    }
    if (ctx?.stormScared) {
      return 'Duckt sich bei Gewitter mit angelegten Ohren und sucht ein sicheres Versteck oder deine Nähe';
    }
    if (ctx?.isRetreating) {
      return 'Genießt ungestört die wohlverdiente Ruhe hoch oben';
    }
    const seasonAction = ctx?.seasonAction || null;
    if (seasonAction) {
      const isDog = this.species === 'dog';
      const isRabbit = this.species === 'rabbit';
      const isBird = this.species === 'bird';
      if (seasonAction === 'springBlossoms') {
        return isBird
          ? 'Legt neugierig das Köpfchen schief und betrachtet die frischen Frühlingsblüten'
          : 'Steckt begeistert das Näschen in die ersten duftenden Frühlingsblüten und schnüffelt entzückt';
      }
      if (seasonAction === 'summerShadeTree') {
        return isDog
          ? 'Hechelt entspannt im kühlen Schatten unterm Apfelbaum und genießt die leichte Sommerbrise'
          : 'Döst wohlig ausgestreckt im kühlen Schatten unterm Apfelbaum';
      }
      if (seasonAction === 'summerShadeUmbrella') {
        return isDog
          ? 'Ruht gemütlich im kühlen Schatten unterm Sonnenschirm und blinzelt entspannt in den Garten'
          : 'Rekelt sich herrlich entspannt im kühlen Schatten unterm Sonnenschirm';
      }
      if (seasonAction === 'autumnLeafPile') {
        return 'Tobt mit glänzenden Augen mitten durch den raschelnden Blätterhaufen und wirbelt buntes Herbstlaub auf!';
      }
      if (seasonAction === 'winterSnowPile') {
        return isRabbit
          ? 'Schlägt ausgelassene Binky-Luftsprünge im frischen Tiefschnee, dass die Flocken nur so fliegen!'
          : 'Hüpft voller Begeisterung durch den glitzernden Tiefschnee und wirbelt Schneewolken hoch!';
      }
      if (seasonAction === 'winterCatColdSniff') {
        return 'Tippt vorsichtig mit der Pfote in den kalten Schnee, schnuppert kurz und sehnt sich schon nach dem warmen Wohnzimmer';
      }
    }
    const emotion = this.getEmotionState(s, hour);
    if (ctx?.season && (s === 'playObject' || s === 'sniffTrail')) {
      if (ctx.season === 'spring' && s === 'sniffTrail') {
        return 'Schnuppert mit wachem Näschen den frischen Frühlingsdüften hinterher';
      }
      if (ctx.season === 'autumn' && s === 'playObject') {
        return 'Stürzt sich voller Übermut ins bunte Herbstspiel';
      }
      if (ctx.season === 'winter' && s === 'playObject') {
        return 'Tobt mit aufgestellten Ohren und dampfendem Atem in der knackigen Winterluft';
      }
    }
    if (this.species === 'hamster' && ctx && (ctx.cheekPuff || 0) > 0.25 && s !== 'sleep') {
      return `${emotion.bodyLanguage} – die Backentaschen sind prall mit Vorräten gefüllt!`;
    }
    return emotion.bodyLanguage;
  }

  getPersonalityAxes() {
    const norm = (trait) => round3(clamp(0.5 + trait / 4, 0.04, 0.96));

    // 5. Achse: Nachtschwärmer ↔ Frühaufsteher (aus chronotype + species rhythm + quirks)
    const rhythm = this.speciesCfg.rhythm || 'twilight';
    const rhythmBase = rhythm === 'day' ? 0.68 : rhythm === 'night' ? 0.22 : 0.48;
    const earlyVal = clamp(
      rhythmBase -
        this.traits.chronotype * 0.16 +
        (this.hasQuirk('earlyBird') ? 0.14 : 0) -
        (this.hasQuirk('nightOwl') ? 0.14 : 0),
      0.04,
      0.96
    );

    return [
      {
        id: 'boldness',
        left: 'Vorsichtig',
        right: 'Unerschrocken',
        value: round3(clamp(1 - norm(this.traits.caution), 0.04, 0.96))
      },
      {
        id: 'sociability',
        left: 'Eigenbrötler',
        right: 'Gesellig',
        value: norm(this.traits.company)
      },
      {
        id: 'energyDrive',
        left: 'Gemütlich',
        right: 'Wirbelwind',
        value: norm(this.traits.drive)
      },
      {
        id: 'curiosity',
        left: 'Gewohnheitstier',
        right: 'Entdecker',
        value: norm(this.traits.curiosity)
      },
      {
        id: 'chronotype',
        left: 'Nachtschwärmer',
        right: 'Frühaufsteher',
        value: round3(earlyVal)
      }
    ];
  }

  getEmotionState(petState = 'idle', hour = 12) {
    const isDog = this.species === 'dog';
    const isCat = this.species === 'cat';
    const isRabbit = this.species === 'rabbit';
    const isBird = this.species === 'bird';
    const s = String(petState || 'idle');

    if (s === 'carried') {
      const react = this.getPickupReaction(this.species);
      return {
        mood: 'carried',
        emoji: react.icon || '🫳',
        label: react.wiggles ? 'Zappelt kurz!' : react.purrs ? 'Entspannt getragen' : 'Wird getragen',
        color: react.wiggles ? '#d97b59' : '#e08e3d',
        tailMood: react.wags ? 'wagFast' : react.wiggles ? 'whip' : 'relaxed',
        earMood: react.wiggles ? 'airplane' : 'relaxed',
        bodyLanguage: react.pickupText
      };
    }

    if (s === 'groggy') {
      return {
        mood: 'groggy',
        emoji: '😴',
        label: 'Verschlafen geweckt',
        color: '#8a7cc4',
        tailMood: 'tucked',
        earMood: 'airplane',
        bodyLanguage: 'Blinzelt verschlafen mit angelegten Ohren – wurde gerade aus einem schönen Traum gerissen'
      };
    }

    if (s === 'sheepish') {
      return {
        mood: 'sheepish',
        emoji: '🥺',
        label: 'Gelobt Besserung',
        color: '#9b8fb8',
        tailMood: 'tucked',
        earMood: 'flat',
        bodyLanguage: 'Senkt betreten den Kopf, legt die Ohren an und gelobt Besserung'
      };
    }

    if (s === 'angryBark') {
      return {
        mood: 'mischief',
        emoji: '😠',
        label: 'Bellt übermütig & frech!',
        color: '#d97356',
        tailMood: isDog ? 'wagFast' : 'whip',
        earMood: 'forward',
        bodyLanguage: 'Bellt übermütig und frech am Zaun – braucht eine sanfte Ermahnung!'
      };
    }

    if (s === 'fetchReturn') {
      return {
        mood: 'excited',
        emoji: '🎾',
        label: 'Apportiert den Ball!',
        color: '#e5a437',
        tailMood: 'wagFast',
        earMood: 'forward',
        bodyLanguage: 'Trägt den Ball stolz im Maul zurück und wedelt mit dem ganzen Po'
      };
    }

    if (s === 'sniffTrail') {
      return {
        mood: 'curious',
        emoji: '👃',
        label: 'Folgt einer Schnüffel-Spur',
        color: '#7aa885',
        tailMood: isDog ? 'wagSlow' : 'relaxed',
        earMood: 'forward',
        bodyLanguage: 'Folgt mit der Nase tief am Boden einer spannenden Fährte'
      };
    }

    if (s === 'trickSit' || s === 'trickPaw' || s === 'trickSpin' || s === 'trickBow' || s === 'trickJump' || s === 'trickRoll') {
      const trickLabels = {
        trickSit: { icon: '🐾', label: 'Zeigt „Brav Sitz!“', body: 'Sitzt kerzengerade und strahlt voller Stolz wie ein kleiner Star!' },
        trickPaw: { icon: '🤝', label: 'Gibt galant Pfötchen!', body: 'Hebt freundlich das Vorderpfötchen zum charmanten Gruß!' },
        trickSpin: { icon: '🌀', label: 'Wirbel-Dreher!', body: 'Dreht eine schwungvolle 360°-Pirouette voller Lebensfreude!' },
        trickBow: { icon: '🎩', label: 'Künstler-Verbeugung!', body: 'Macht eine elegante Theater-Verbeugung und wartet auf Applaus!' },
        trickJump: { icon: '⭐', label: 'Sternen-Sprung!', body: 'Springt federleicht hoch in die Luft mit akrobatischem Schwung!' },
        trickRoll: { icon: '🎪', label: 'Kuller-Rolle!', body: 'Kullert sich fröhlich einmal komplett über den kuscheligen Rücken!' }
      };
      const meta = trickLabels[s];
      return {
        mood: 'happy',
        emoji: meta.icon,
        label: meta.label,
        color: '#e5a437',
        tailMood: isDog ? 'wagFast' : 'happy',
        earMood: 'forward',
        bodyLanguage: meta.body
      };
    }

    if (s === 'sit') {
      return {
        mood: 'relaxed',
        emoji: '😌',
        label: 'Sitzt entspannt & zufrieden',
        color: '#6ba87a',
        tailMood: isDog ? 'wagSlow' : 'relaxed',
        earMood: 'curious',
        bodyLanguage: 'Sitzt gemütlich auf seinem Lieblingsplatz und schaut gelassen in die Runde'
      };
    }

    if (s === 'sitWait') {
      return {
        mood: 'happy',
        emoji: '🐶',
        label: 'Macht brav „Sitz!“',
        color: '#6ba87a',
        tailMood: isDog ? 'wagSlow' : 'relaxed',
        earMood: 'curious',
        bodyLanguage: 'Sitzt brav und aufrecht, legt den Kopf schief und wedelt erwartungsvoll'
      };
    }

    if (s === 'guardWatch') {
      return {
        mood: 'curious',
        emoji: '🛡️',
        label: 'Wachsam am Ausguck',
        color: '#d99a4e',
        tailMood: isDog ? 'wagFast' : 'relaxed',
        earMood: 'forward',
        bodyLanguage: 'Steht wachsam, lauscht nach draußen und meldet freundlich Besuch'
      };
    }

    if (s === 'pawWarning') {
      return {
        mood: 'boundary',
        emoji: '😼',
        label: 'Genug gekrault!',
        color: '#d97b59',
        tailMood: 'whip',
        earMood: 'airplane',
        bodyLanguage: 'Legt kurz die Ohren an und gibt eine sanfte Warn-Tatze – genug gekrault!'
      };
    }

    if (s === 'thump') {
      return {
        mood: 'boundary',
        emoji: '🐰',
        label: 'Klopft wachsam!',
        color: '#d97b59',
        tailMood: 'tucked',
        earMood: 'forward',
        bodyLanguage: 'Klopft wachsam mit der Hinterpfote auf den Boden'
      };
    }

    if (s === 'wallReach') {
      return {
        mood: 'excited',
        emoji: '🔴',
        label: isDog ? 'Bellt den Lichtpunkt an!' : 'Greift hoch an die Wand!',
        color: '#e56b55',
        tailMood: isDog ? 'wagFast' : 'twitchTip',
        earMood: 'forward',
        bodyLanguage: isCat
          ? 'Richtet sich steil an der Wand auf und greift mit ausgefahrenen Krallen begeistert nach dem Lichtpunkt'
          : isDog
            ? 'Wedelt stürmisch vor der Wand und bellt den tanzenden Lichtpunkt aufgeregt an'
            : 'Folgt neugierig dem funkelnden Lichtpunkt hoch oben an der Wand'
      };
    }

    if (s === 'shakeOff') {
      return {
        mood: 'active',
        emoji: '💦',
        label: 'Schüttelt sich kräftig',
        color: '#6ba8b8',
        tailMood: isDog ? 'wagFast' : 'whip',
        earMood: 'airplane',
        bodyLanguage: 'Schüttelt sich einmal kräftig von der Nase bis zur Schwanzspitze durch, bis das Fell wieder fluffig ist'
      };
    }

    if (s === 'standUp') {
      return {
        mood: 'curious',
        emoji: '🐰',
        label: 'Macht neugierig Männchen',
        color: '#7aa885',
        tailMood: 'relaxed',
        earMood: 'forward',
        bodyLanguage: 'Richtet sich hoch auf den Hinterpfoten auf, spitzt die langen Samtohren und späht neugierig umher'
      };
    }

    if (s === 'binky') {
      return {
        mood: 'excited',
        emoji: '✨',
        label: 'Fröhlicher Binky-Sprung!',
        color: '#e5a437',
        tailMood: 'happy',
        earMood: 'forward',
        bodyLanguage: 'Schlägt vor lauter Lebensfreude einen federnden Binky-Luftsprung mit vergnügter Drehung!'
      };
    }

    if (s === 'scurry') {
      return {
        mood: 'curious',
        emoji: '🐹',
        label: 'Wuselt flink umher',
        color: '#d99a4e',
        tailMood: 'relaxed',
        earMood: 'forward',
        bodyLanguage: 'Flitzt im flinken Stop-and-Go-Wuseln los, schnüffelt kurz mit zuckendem Näschen und huscht weiter'
      };
    }

    if (s === 'sing') {
      return {
        mood: 'happy',
        emoji: '🎵',
        label: 'Singt eine Melodie',
        color: '#5cc2b8',
        tailMood: 'happy',
        earMood: 'forward',
        bodyLanguage: 'Plustert das Gefieder leicht auf und zwitschert eine helle, fröhliche Melodie in den Raum'
      };
    }

    if (s === 'warn' || s === 'pawTap') {
      return {
        mood: 'boundary',
        emoji: '🐾',
        label: 'Braucht kurz Raum',
        color: '#d97b59',
        tailMood: 'whip',
        earMood: 'airplane',
        bodyLanguage:
          s === 'pawTap'
            ? 'Legt die Ohren seitlich an und gibt ein sanftes Pfoten-Signal – möchte gerade etwas Abstand'
            : 'Legt die Ohren leicht an und peitscht mit dem Schwanz – braucht gerade etwas Raum'
      };
    }

    if (s === 'archBack') {
      return {
        mood: 'archBack',
        emoji: '🐈',
        label: 'Großer Katzenbuckel',
        color: '#c9884f',
        tailMood: 'puffed',
        earMood: 'airplane',
        bodyLanguage: 'Wölbt den Rücken zum großen Streck-Buckel und sträubt kurz das flauschige Schwanzfell'
      };
    }

    if (s === 'stretch') {
      return {
        mood: 'stretch',
        emoji: '🧘',
        label: 'Streckt sich genüsslich',
        color: '#7aa885',
        tailMood: isDog ? 'wagSlow' : 'questionMark',
        earMood: 'relaxed',
        bodyLanguage: 'Streckt die Vorderpfoten weit nach vorn, hebt das Hinterteil und rekelt sich wohlig'
      };
    }

    if (s === 'stalk') {
      return {
        mood: 'stalk',
        emoji: '👀',
        label: 'Pirscht sich an',
        color: '#d49a3a',
        tailMood: 'twitchTip',
        earMood: 'forward',
        bodyLanguage: 'Zuckt mit der Schwanzspitze, duckt sich tief zum Anschleichen und fixiert das Ziel'
      };
    }

    if (s === 'gallop' || s === 'zoomies' || s === 'chaseToy' || s === 'chaseButterfly') {
      return {
        mood: 'excited',
        emoji: '⚡',
        label: s === 'zoomies' ? 'Zoomie-Wirbelwind' : s === 'gallop' ? 'Im vollen Galopp' : 'Voll im Jagdfieber',
        color: '#e5a437',
        tailMood: isDog ? 'wagFast' : 'happy',
        earMood: 'forward',
        bodyLanguage: isDog
          ? 'Wedelt stürmisch wie ein Propeller und saust voller Lebensfreude los'
          : isRabbit
            ? 'Schlägt fröhliche Luftsprünge mit wippenden Samtohren'
            : 'Schießt mit gespitzten Ohren und hoch erhobenem Schwanz im vollen Galopp davon'
      };
    }

    if (s === 'playBow') {
      return {
        mood: 'playful',
        emoji: '🐾',
        label: 'Spielverbeugung',
        color: '#e5a437',
        tailMood: isDog ? 'wagFast' : 'questionMark',
        earMood: 'curious',
        bodyLanguage: 'Geht vorn tief in die Spielverbeugung, hält den Po hoch und lädt fröhlich zum Fangspiel ein'
      };
    }

    if (s === 'submit') {
      return {
        mood: 'playful',
        emoji: '💛',
        label: 'Spielerische Rolle',
        color: '#e8b34a',
        tailMood: isDog ? 'wagSlow' : 'happy',
        earMood: 'relaxed',
        bodyLanguage: 'Rollt sich verspielt auf den Rücken und zeigt vertrauensvoll das weiche Bäuchlein'
      };
    }

    if (s === 'socialPlay') {
      return {
        mood: 'playful',
        emoji: '🎉',
        label: 'Ausgelassenes Fangspiel',
        color: '#e5a437',
        tailMood: isDog ? 'wagFast' : 'happy',
        earMood: 'forward',
        bodyLanguage: 'Tänzelt leichtfüßig mit gespitzten Ohren und liefert sich eine fröhliche Verfolgungsjagd'
      };
    }

    if (s === 'giveSpace') {
      return {
        mood: 'respectful',
        emoji: '🕊️',
        label: 'Gibt höflich Raum',
        color: '#7c9eb2',
        tailMood: 'tucked',
        earMood: 'back',
        bodyLanguage: 'Zieht sich respektvoll ein Stück zurück und lässt dem Mitbewohner in Ruhe Platz'
      };
    }

    if (s === 'noseGreet' || s === 'socialGreet') {
      return {
        mood: 'friendly',
        emoji: '👋',
        label: 'Freundlicher Nasengruß',
        color: '#6ba87a',
        tailMood: isDog ? 'wagFast' : 'questionMark',
        earMood: 'curious',
        bodyLanguage: 'Streckt neugierig das Näschen vor und begrüßt seinen Freund mit einem sanften Stupser'
      };
    }

    if (s === 'mutualGroom') {
      return {
        mood: 'affectionate',
        emoji: '💞',
        label: 'Gegenseitiges Putzen',
        color: '#e06b82',
        tailMood: isDog ? 'wagSlow' : 'relaxed',
        earMood: 'relaxed',
        bodyLanguage: 'Sitzt dicht beim Freund, blinzelt langsam und putzt ihm liebevoll das weiche Fell'
      };
    }

    if (s === 'groom') {
      return {
        mood: 'groom',
        emoji: '✨',
        label: 'Gründliche Fellpflege',
        color: '#7ba695',
        tailMood: 'relaxed',
        earMood: 'relaxed',
        bodyLanguage: 'Putzt mit ruhigen Bewegungen Pfötchen und Gesicht, bis das Fell wieder seidig glänzt'
      };
    }

    if (s === 'rub') {
      return {
        mood: 'affectionate',
        emoji: '🥰',
        label: 'Reibt sich wohlig',
        color: '#e07a90',
        tailMood: isDog ? 'wagSlow' : 'questionMark',
        earMood: 'relaxed',
        bodyLanguage: 'Reibt genüsslich Wange und Flanke am Lieblingsplatz – trägt den Schwanz hoch wie ein Fragezeichen'
      };
    }

    if (s === 'scratch') {
      return {
        mood: 'active',
        emoji: '🪵',
        label: 'Wetzt die Krallen',
        color: '#c48a4f',
        tailMood: 'happy',
        earMood: 'forward',
        bodyLanguage: 'Streckt sich lang empor und zieht zufrieden die Krallen über das griffige Sisal'
      };
    }

    if (s === 'jump') {
      return {
        mood: 'agile',
        emoji: '🦘',
        label: 'Elegantes Sprungmanöver',
        color: '#d9984a',
        tailMood: isDog ? 'wagSlow' : 'happy',
        earMood: 'forward',
        bodyLanguage: 'Peilt zielsicher den Aussichtsplatz an und federt im geschmeidigen Bogen durch die Luft'
      };
    }

    if (s === 'toilet') {
      return {
        mood: 'toilet',
        emoji: '🫧',
        label: 'Auf stillem Örtchen',
        color: '#8fa8b5',
        tailMood: 'relaxed',
        earMood: 'curious',
        bodyLanguage: isDog
          ? 'Schnüffelt gründlich an der Gartenecke und achtet sauber auf sein Revier'
          : 'Scharrt aufmerksam im Katzenklo und deckt danach alles sehr ordentlich wieder zu'
      };
    }

    if (s === 'drink') {
      return {
        mood: 'drink',
        emoji: '💧',
        label: 'Schlabbert Wasser',
        color: '#5fa3c7',
        tailMood: 'relaxed',
        earMood: 'relaxed',
        bodyLanguage: 'Beugt sich entspannt über den Wassernapf und trinkt in ruhigen, erfrischenden Zügen'
      };
    }

    if (s === 'eat') {
      return {
        mood: 'eat',
        emoji: '🍲',
        label: 'Schlemmt genüsslich',
        color: '#e08e3d',
        tailMood: isDog ? 'wagSlow' : 'happy',
        earMood: 'forward',
        bodyLanguage: 'Schmatzt genüsslich und genießt jeden Bissen'
      };
    }

    if (s === 'knead') {
      return {
        mood: 'bliss',
        emoji: '🐾',
        label: 'Tretelt selig',
        color: '#e07a90',
        tailMood: 'happy',
        earMood: 'relaxed',
        bodyLanguage: 'Knetet genüsslich mit den Vorderpfötchen den weichen Untergrund (Milchtritt)'
      };
    }

    if (s === 'tailChase') {
      return {
        mood: 'playful',
        emoji: '🌀',
        label: 'Fängt den eigenen Schwanz',
        color: '#e5a437',
        tailMood: 'wagFast',
        earMood: 'forward',
        bodyLanguage: 'Wirbelt übermütig im Kreis und versucht den eigenen Schwanz zu erwischen'
      };
    }

    if (s === 'requestPlayer') {
      return {
        mood: 'curious',
        emoji: '👀',
        label: 'Ruft nach dir!',
        color: '#e08e3d',
        tailMood: isDog ? 'wagFast' : 'questionMark',
        earMood: 'forward',
        bodyLanguage: 'Schaut dich mit großen Augen direkt an und wünscht sich deine Aufmerksamkeit'
      };
    }

    if (s === 'petted' || s === 'belly' || s === 'cuddle') {
      if (s === 'cuddle') {
        return {
          mood: 'bliss',
          emoji: '💕',
          label: 'Kuschelt eng angelehnt',
          color: '#e06b82',
          tailMood: isDog ? 'wagSlow' : 'questionMark',
          earMood: 'relaxed',
          bodyLanguage: isDog
            ? 'Lehnt sich warm und treu an und wedelt sanft im Schlaf-Rhythmus'
            : 'Trägt den Schwanz hoch wie ein Fragezeichen – fühlt sich rundum geborgen und wohl'
        };
      }
      return {
        mood: 'bliss',
        emoji: '💕',
        label: isDog
          ? s === 'belly'
            ? 'Kratzreflex-Bauchkraulen!'
            : 'Hechelt glücklich beim Kraulen'
          : s === 'belly'
            ? 'Seliges Bauchkraulen'
            : 'Schnurrt vor Glück',
        color: '#e06b82',
        tailMood: isDog ? 'wagFast' : 'questionMark',
        earMood: 'relaxed',
        bodyLanguage: isDog
          ? 'Zuckt vor Wonne mit dem Hinterbein und hechelt glücklich!'
          : isCat
            ? 'Schnurrt tief, blinzelt vertrauensvoll und tretelt sanft'
            : isRabbit
              ? 'Legt die langen Samtohren entspannt zurück und knuspert leise vor Wonne'
              : isBird
                ? 'Plustert selig das Gefieder auf und schließt zufrieden die Äuglein'
                : 'Genießt sanftes Kraulen und schnüffelt zufrieden mit zuckendem Näschen'
      };
    }

    if (s === 'sleep') {
      return {
        mood: 'sleepy',
        emoji: '😴',
        label: 'Schlummert tief',
        color: '#8a7cc4',
        tailMood: 'relaxed',
        earMood: 'relaxed',
        bodyLanguage: 'Liegt rund zusammengerollt mit sanfter Atmung und zuckt manchmal leicht im Traum'
      };
    }

    if (s === 'watchTv') {
      return {
        mood: 'curious',
        emoji: '🐠',
        label: 'Gebannt vorm Aquarium-TV',
        color: '#5ca3b8',
        tailMood: 'twitchTip',
        earMood: 'curious',
        bodyLanguage: 'Richtet die Ohren neugierig nach vorn und folgt den bunten Fischen mit zuckender Schwanzspitze'
      };
    }

    if (s === 'dig') {
      return {
        mood: 'excited',
        emoji: '🪙',
        label: 'Buddelt voller Eifer',
        color: '#c9933c',
        tailMood: isDog ? 'wagFast' : 'happy',
        earMood: 'forward',
        bodyLanguage: 'Scharrt begeistert mit den Pfoten im weichen Gras und schnüffelt nach funkelnden Schätzen'
      };
    }

    // Bedürfnis- & Stimmungs-basierter Live-Ausdruck für idle / walk / run / playObject / fly / stairs
    if (this.isLethargic) {
      return {
        mood: 'lethargic',
        emoji: '🥱',
        label: 'Schlapp & träge',
        color: '#8a8da8',
        tailMood: 'tucked',
        earMood: 'airplane',
        bodyLanguage: 'Wirkt spürbar träge und erschöpft – braucht dringend Fürsorge oder Impfschutz!'
      };
    }

    if (this.neglectLevel >= 0.42 || this.happiness < 0.38) {
      return {
        mood: 'sad',
        emoji: '😢',
        label: 'Wirkt traurig',
        color: '#7a8ca3',
        tailMood: 'tucked',
        earMood: 'flat',
        bodyLanguage: 'Lässt traurig die Ohren hängen und hofft dringend auf Futter, Sauberkeit & Liebe'
      };
    }

    if (this.solitude > 0.65) {
      return {
        mood: 'overstimulated',
        emoji: '☁️',
        label: 'Braucht etwas Ruhe',
        color: '#7c9eb2',
        tailMood: 'whip',
        earMood: 'airplane',
        bodyLanguage: 'Legt die Ohren leicht an – braucht gerade etwas Raum und eine ruhige Ecke'
      };
    }

    if (this.needsToilet()) {
      return {
        mood: 'urgent',
        emoji: '🫧',
        label: 'Muss mal kurz',
        color: '#8fa8b5',
        tailMood: 'twitchTip',
        earMood: 'curious',
        bodyLanguage: 'Trippelt etwas unruhig hin und her und schaut sich nach dem stillen Örtchen um'
      };
    }

    if (this.thirst > 0.60) {
      return {
        mood: 'thirsty',
        emoji: '💧',
        label: 'Hat Durst',
        color: '#5fa3c7',
        tailMood: 'relaxed',
        earMood: 'curious',
        bodyLanguage: 'Schleckt sich kurz über die Nase und blickt suchend Richtung Wassernapf'
      };
    }

    if (this.hunger > 0.60) {
      return {
        mood: 'hungry',
        emoji: '🍤',
        label: 'Hat Hunger',
        color: '#e08e3d',
        tailMood: isDog ? 'wagSlow' : 'questionMark',
        earMood: 'forward',
        bodyLanguage: 'Stolziert mit aufmerksamen Ohren umher und hofft auf etwas Knuspriges im Napf oder ein Leckerli'
      };
    }

    if (this.energy < 0.30 || (this.energy < 0.4 && this.alertness(hour) < 0.38)) {
      return {
        mood: 'sleepy',
        emoji: '😴',
        label: 'Müde & schläfrig',
        color: '#8a7cc4',
        tailMood: 'relaxed',
        earMood: 'relaxed',
        bodyLanguage: 'Blinzelt schläfrig mit weichen Augen und hält Ausschau nach einem warmen Kuschelplatz'
      };
    }

    if (this.hygiene < 0.35) {
      return {
        mood: 'groom',
        emoji: '🪮',
        label: 'Fell zerzaust',
        color: '#b59268',
        tailMood: 'relaxed',
        earMood: 'curious',
        bodyLanguage: 'Sträubt das zerzauste Fell und freut sich riesig über die sanfte Fellbürste'
      };
    }

    if (this.happiness >= 0.8) {
      return {
        mood: 'happy',
        emoji: '🥰',
        label: isDog ? 'Wedelt vor Glück' : isBird ? 'Zwitschert fröhlich' : 'Rundum glücklich',
        color: '#e06b82',
        tailMood: isDog ? 'wagFast' : 'questionMark',
        earMood: 'forward',
        bodyLanguage: isDog
          ? 'Wedelt beschwingt mit der Rute und schaut mit strahlenden Augen in die Runde'
          : isCat
            ? 'Trägt den Schwanz hoch wie ein Fragezeichen – fühlt sich rundum wohl'
            : 'Wirkt herrlich entspannt, neugierig und rundum zufrieden in seinem Zuhause'
      };
    }

    return {
      mood: 'curious',
      emoji: '🐾',
      label: 'Neugierig unterwegs',
      color: '#6ba87a',
      tailMood: isDog ? 'wagSlow' : 'relaxed',
      earMood: 'curious',
      bodyLanguage: isCat
        ? 'Stolziert mit geschmeidigem Schritt und aufmerksam spielenden Ohren durch den Raum'
        : 'Erkundet wach und gut gelaunt mit neugierigem Blick die Umgebung'
    };
  }

  alertness(hour) {
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    const rhythm = this.speciesCfg.rhythm || 'twilight';
    const shiftScale = rhythm === 'day' ? 0.55 : 1.05;
    const shift =
      this.traits.chronotype * shiftScale +
      (this.hasQuirk('earlyBird') ? -1.6 : 0) +
      (this.hasQuirk('nightOwl') ? 1.9 : 0);
    const sh = ((h - shift) % 24 + 24) % 24;

    let level;
    if (rhythm === 'day') {
      // Tagaktiv (Hunde & Vögel): hellwach am Tag (08–19 Uhr), starker Schlafdrang nachts (21–06 Uhr -> < 0.28!)
      level = 0.52 + 0.44 * Math.cos(((sh - 13) / 24) * Math.PI * 2);
      const isNightWindow = h >= 21 || h < 6;
      if (isNightWindow && !this.hasQuirk('nightOwl')) {
        const isDeepCore = h >= 22 || h < 5;
        const cap = isDeepCore ? 0.17 : 0.24;
        const chronoOffset = clamp(this.traits.chronotype * 0.015, -0.03, 0.025);
        level = Math.min(level, cap + chronoOffset);
      }
    } else if (rhythm === 'night') {
      // Nachtaktiv (Hamster): blüht nachts (21–06 Uhr) richtig auf, tagsüber (09:30–17:30) verschlafen!
      level = 0.56 + 0.40 * Math.cos(((sh - 1.5) / 24) * Math.PI * 2);
      if (h >= 21 || h < 6) {
        level = Math.max(level, 0.84 + clamp(-this.traits.chronotype * 0.03, -0.04, 0.08));
      } else if (h >= 9.5 && h <= 17.5 && !this.hasQuirk('earlyBird')) {
        level = Math.min(level, 0.24 + clamp(-this.traits.chronotype * 0.02, -0.04, 0.04));
      }
    } else {
      // Dämmerungsaktiv (Katzen & Kaninchen): aktiv morgens (07–10) & abends (18–22), müde tief in der Nacht (22:30–05:30)
      level =
        0.58 +
        0.31 * Math.cos(((sh - 7.5) / 12) * Math.PI * 2) -
        0.09 * Math.cos(((sh - 14) / 24) * Math.PI * 2);
      if (h >= 18 && h <= 22) {
        level = Math.max(level, 0.74);
      } else if ((h >= 22.5 || h < 5.5) && !this.hasQuirk('nightOwl')) {
        level = Math.min(level, 0.25 + clamp(this.traits.chronotype * 0.02, -0.04, 0.04));
      }
    }

    if (this.hasQuirk('earlyBird') && h >= 6 && h <= 11) {
      level += 0.16;
    }
    if (this.hasQuirk('nightOwl') && (h >= 19 || h <= 3.5)) {
      level += 0.22;
    }

    return clamp(level, 0.08, 1.0);
  }

  getCircadianSleepPressure(hour, timeMode = 'auto') {
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    const rhythm = this.speciesCfg.rhythm || 'twilight';
    const alert = this.alertness(h);
    const isNightWindow = timeMode === 'night' || h >= 21 || h < 6;
    const isDeepNight = timeMode === 'night' || h >= 22.5 || h < 5.5;
    const isBrightDay = timeMode === 'noon' || (h >= 9.5 && h <= 17.5);

    if (rhythm === 'day') {
      // Hunde & Vögel: starker Nacht-Schlafdrang
      if (isNightWindow && !this.hasQuirk('nightOwl')) {
        const base = timeMode === 'night' ? 0.94 : isDeepNight ? 0.90 : 0.78;
        return clamp(base + (0.28 - alert) * 0.5, 0.72, 1.0);
      }
      return clamp((0.36 - alert) * 1.4, 0, 0.65);
    }

    if (rhythm === 'night') {
      // Hamster: nachts hellwach (0 Schlafdrang!), tagsüber schläfrig
      if (isNightWindow) return 0;
      if (isBrightDay && !this.hasQuirk('earlyBird')) {
        const base = timeMode === 'noon' ? 0.84 : 0.72;
        return clamp(base + (0.30 - alert) * 0.45, 0.58, 0.95);
      }
      return clamp((0.34 - alert) * 1.2, 0, 0.55);
    }

    // Dämmerungstiere (Katzen & Kaninchen): abends 18-22 Uhr aktiv, tiefe Nacht 22:30-05:30 schläfrig
    if (h >= 18 && h < 22 && timeMode !== 'night') {
      return 0.05;
    }
    if (isDeepNight && !this.hasQuirk('nightOwl')) {
      const base = this.species === 'cat' ? 0.78 : 0.68;
      return clamp(base + (timeMode === 'night' ? 0.08 : 0), 0.62, 0.92);
    }
    return clamp((0.34 - alert) * 1.15, 0, 0.5);
  }

  evaluateWakeUp(stimulus = 'touch', hour = 12, timeMode = 'auto') {
    const stim = String(stimulus || 'touch');
    const isSudden = stim === 'loud' || stim === 'ball' || stim === 'toy';
    const h = ((Number.isFinite(hour) ? hour : 12) % 24 + 24) % 24;
    const sleepPressure = this.getCircadianSleepPressure(h, timeMode);
    const isMorningGrump = this.hasQuirk('nightOwl') && h >= 5 && h <= 11;

    // 1. Schreckhaft / hohe Caution bei plötzlichem/lautem Reiz -> Katzenbuckel bzw. Zusammenzucken!
    if (
      isSudden &&
      (this.traits.caution >= 0.28 ||
        this.species === 'rabbit' ||
        this.species === 'hamster' ||
        (this.species === 'cat' && this.traits.caution >= 0.05))
    ) {
      return {
        outcome: 'startled',
        state: this.species === 'cat' ? 'archBack' : 'groggy',
        returnToSleep: sleepPressure >= 0.5 || this.energy < 0.52
      };
    }

    // 2. Tiefschlaf / niedrige Energie (< 0.45) oder vorsichtig / Morgenmuffel -> groggy!
    if (
      this.energy < 0.45 ||
      this.traits.caution > 0.55 ||
      isMorningGrump ||
      this.bond < 18
    ) {
      return {
        outcome: 'groggy',
        state: 'groggy',
        returnToSleep: sleepPressure >= 0.45 || this.energy < 0.52
      };
    }

    // 3. Hohe Bindung (>= 18) & halbwegs ausgeruht (energy >= 0.45) -> liebevolles Aufwachen!
    return {
      outcome: 'happy',
      state: 'stretch',
      returnToSleep: false
    };
  }

  interest(topic, time = 0) {
    const base = this.speciesCfg.baseInterests?.[topic] ?? 0.5;
    let score = base;

    // Individuelle Trait-Prägung
    switch (topic) {
      case 'box':
      case 'explore':
      case 'butterfly':
      case 'tv':
      case 'loft':
      case 'window':
        score += this.traits.curiosity * 0.08;
        break;
      case 'toy':
      case 'ribbon':
      case 'ball':
      case 'laser':
      case 'zoomies':
      case 'wheel':
      case 'scratch':
        score += this.traits.playfulness * 0.09 + this.traits.drive * 0.04;
        break;
      case 'company':
      case 'cuddle':
      case 'rub':
        score += this.traits.company * 0.12;
        break;
      case 'cushion':
      case 'couch':
      case 'sun':
      case 'perch':
      case 'groom':
        score += this.traits.caution * 0.04 - this.traits.drive * 0.03;
        break;
      case 'bowl':
      case 'treat':
      case 'drink':
        score += this.traits.drive * 0.06;
        break;
      case 'dig':
      case 'garden':
        score += this.traits.curiosity * 0.06 + this.traits.drive * 0.05;
        break;
      default:
        break;
    }

    // Marotten-Gewichte (Quirks)
    for (const qId of this.quirks) {
      const q = QUIRKS[qId];
      if (q?.weights && typeof q.weights[topic] === 'number') {
        score += q.weights[topic];
      }
    }

    // Gelernte Erfahrung (Reinforcement Learning)
    const exp = this.experience[topic] ?? 0;
    score += exp * 0.45;

    // Kurzzeitige Sättigung (klingt über ~65 Simulationssekunden ab)
    const lastTime = this.recent[topic];
    if (typeof lastTime === 'number' && Number.isFinite(time) && time >= lastTime) {
      const elapsed = time - lastTime;
      const satiation = Math.max(0, 1 - elapsed / 65) * 0.42;
      score -= satiation;
    }

    // Leckerli-Sättigung konsistent in die zentrale Utility-KI einbinden
    if (topic === 'treat') {
      if (this.hasQuirk('foodie')) {
        score += 0.22;
      }
      const desire = this.evaluateTreatDesire(time);
      if (desire.level === 'full') {
        score *= 0.12;
      } else if (desire.level === 'nibbling') {
        score *= 0.62;
      }
    }

    // Gesundheitszustand beeinflusst Vorlieben direkt in der zentralen Utility-KI
    if (this.condition === 'pawSplinter') {
      if (topic === 'zoomies' || topic === 'dig' || topic === 'wheel') score *= 0.22;
      if (topic === 'cushion' || topic === 'couch' || topic === 'sun') score += 0.32;
    } else if (this.condition === 'sniffles') {
      if (topic === 'garden' || topic === 'dig' || topic === 'butterfly' || topic === 'zoomies') score *= 0.22;
      if (topic === 'cushion' || topic === 'couch' || topic === 'loft' || topic === 'cuddle') score += 0.42;
    } else if (this.condition === 'tummyAche') {
      if (topic === 'zoomies' || topic === 'dig' || topic === 'wheel' || topic === 'bowl') score *= 0.28;
      if (topic === 'cushion' || topic === 'couch' || topic === 'loft') score += 0.38;
    }

    // Trägheit durch schwache Immunität dämpft Spieltrieb & verstärkt Ruhebedürfnis in der Utility-KI
    if (this.isLethargic) {
      if (
        topic === 'zoomies' ||
        topic === 'toy' ||
        topic === 'ball' ||
        topic === 'ribbon' ||
        topic === 'laser' ||
        topic === 'dig' ||
        topic === 'wheel' ||
        topic === 'butterfly'
      ) {
        score *= 0.35;
      }
      if (topic === 'cushion' || topic === 'couch' || topic === 'loft' || topic === 'sun') {
        score += 0.32;
      }
    }

    return clamp(score, 0.02, 1.85);
  }

  learn(topic, reward, time = 0) {
    if (!topic) return 0;
    const rate = 0.22;
    const prev = typeof this.experience[topic] === 'number' ? this.experience[topic] : 0;
    const clampedReward = clamp(Number.isFinite(reward) ? reward : 0, -1, 1);
    const next = clamp(prev + rate * (clampedReward - prev), -1, 1);
    this.experience[topic] = round3(next);

    if (typeof time === 'number' && Number.isFinite(time)) {
      this.recent[topic] = time;
    }
    if (clampedReward > 0) {
      this.favoriteCounts[topic] = round3((this.favoriteCounts[topic] || 0) + clampedReward);
    }
    return this.experience[topic];
  }

  befriend(otherId, delta = 0.08) {
    if (!otherId || otherId === this.id) return 0;
    const prev = typeof this.friends[otherId] === 'number' ? this.friends[otherId] : 0.15;
    let mult = 1.0;
    if (delta > 0) {
      if (this.hasQuirk('peacekeeper')) mult *= 1.35;
      if (this.hasQuirk('cuddleBug')) mult *= 1.2;
    }
    const next = round3(clamp(prev + delta * mult, 0, 1));
    this.friends[otherId] = next;
    return next;
  }

  getFriendship(otherId) {
    if (!otherId || otherId === this.id) return 0;
    return typeof this.friends[otherId] === 'number' ? this.friends[otherId] : 0.15;
  }

  addBond(amount) {
    const safeAmount = Number.isFinite(amount) ? amount : 0;
    const prevLevel = 1 + Math.floor(Math.max(0, this.bond) / 15);
    this.bond = round3(Math.max(0, this.bond + safeAmount));
    const level = 1 + Math.floor(this.bond / 15);
    return {
      leveledUp: level > prevLevel,
      level
    };
  }

  learnOrAdvanceTrick(trickId, quality = 1.0) {
    const def = TRICK_MAP.get(trickId);
    if (!def) {
      return { level: 0, leveledUp: false, isNew: false, xp: 0, count: 0 };
    }
    const q = clamp(Number.isFinite(quality) ? quality : 1.0, 0.1, 1.5);
    const existing = this.tricks[trickId];

    if (!existing || existing.level < 1) {
      // Stufe 1 sofort beim ersten erfolgreichen Training; bei quality >= 0.85 kräftiger Start-XP-Schub!
      const startXp = q >= 0.85 ? Math.round(clamp(35 + (q - 0.85) * 60, 35, 55)) : Math.round(clamp(q * 25, 10, 25));
      this.tricks[trickId] = {
        level: 1,
        xp: startXp,
        count: 1
      };
      return {
        level: 1,
        leveledUp: true,
        isNew: true,
        xp: startXp,
        count: 1
      };
    }

    existing.count = Math.max(0, Math.floor(existing.count || 0)) + 1;
    if (existing.level >= 3) {
      existing.level = 3;
      existing.xp = 100;
      return {
        level: 3,
        leveledUp: false,
        isNew: false,
        xp: 100,
        count: existing.count
      };
    }

    const xpGain =
      q >= 0.85
        ? Math.round(clamp(68 + (q - 0.85) * 80, 68, 92))
        : Math.round(clamp(30 + q * 35, 32, 60));

    let nextXp = (existing.xp || 0) + xpGain;
    let nextLevel = existing.level;
    let leveledUp = false;

    while (nextXp >= 100 && nextLevel < 3) {
      nextXp -= 100;
      nextLevel += 1;
      leveledUp = true;
    }
    if (nextLevel >= 3) {
      nextLevel = 3;
      nextXp = 100;
    } else {
      nextXp = clamp(Math.round(nextXp), 0, 99);
    }

    existing.level = nextLevel;
    existing.xp = nextXp;
    return {
      level: existing.level,
      leveledUp,
      isNew: false,
      xp: existing.xp,
      count: existing.count
    };
  }

  getLearnedTricks() {
    const list = [];
    for (const def of TRICKS) {
      const entry = this.tricks[def.id];
      if (entry && entry.level >= 1) {
        list.push({
          id: def.id,
          trickId: def.id,
          name: def.name,
          icon: def.icon,
          animState: def.animState,
          difficulty: def.difficulty,
          rewardCoins: def.rewardCoins,
          level: clamp(Math.floor(entry.level), 1, 3),
          xp: clamp(Math.round(entry.xp || 0), 0, 100),
          count: Math.max(0, Math.floor(entry.count || 0))
        });
      }
    }
    return list;
  }

  getTopLikes() {
    const scored = [];
    const baseInterests = this.speciesCfg.baseInterests || {};

    for (const topic of Object.keys(TOPIC_LABELS)) {
      const base = baseInterests[topic] ?? 0;
      let quirkBonus = 0;
      for (const qId of this.quirks) {
        const w = QUIRKS[qId]?.weights?.[topic];
        if (typeof w === 'number') quirkBonus += w;
      }
      const exp = this.experience[topic] ?? 0;
      const freq = Math.min(0.45, (this.favoriteCounts[topic] || 0) * 0.09);

      if (base < 0.45 && quirkBonus <= 0 && exp <= 0.08 && freq <= 0) {
        continue;
      }
      const total = base * 0.72 + quirkBonus * 1.15 + exp * 0.85 + freq;
      scored.push({ topic, label: TOPIC_LABELS[topic], total });
    }

    scored.sort((a, b) => b.total - a.total);
    const result = [];
    for (const item of scored) {
      if (!result.includes(item.label)) {
        result.push(item.label);
        if (result.length >= 3) break;
      }
    }
    return result;
  }

  getMoodSummary() {
    if (this.condition === 'pawSplinter') {
      return { emoji: '🩹', label: 'Kleiner Pfoten-Splitter', color: '#d98a5f' };
    }
    if (this.condition === 'sniffles') {
      return { emoji: '🤧', label: 'Kleiner Schnupfen', color: '#78a6c4' };
    }
    if (this.condition === 'tummyAche') {
      return { emoji: '🫄', label: 'Kleines Bauchgrummeln', color: '#d49a56' };
    }
    if (this.isLethargic) {
      return { emoji: '🥱', label: 'Schlapp & träge', color: '#8a8da8' };
    }
    if (this.neglectLevel >= 0.45 || this.happiness < 0.38) {
      return { emoji: '😢', label: 'Traurig & vernachlässigt', color: '#7a8ca3' };
    }
    if (this.energy < 0.30) {
      return { emoji: '😴', label: 'Müde & schläfrig', color: '#8a7cc4' };
    }
    if (this.needsToilet()) {
      return { emoji: '🫧', label: 'Sucht das stille Örtchen', color: '#8fa8b5' };
    }
    if (this.hunger > 0.60) {
      return { emoji: '🍤', label: 'Hat Hunger', color: '#e08e3d' };
    }
    if (this.thirst > 0.60) {
      return { emoji: '💧', label: 'Hat Durst', color: '#5fa3c7' };
    }
    if (this.solitude > 0.72) {
      return { emoji: '☁️', label: 'Braucht kurz Ruhe', color: '#7c9eb2' };
    }
    if (this.hygiene < 0.35) {
      return { emoji: '🪮', label: 'Möchte gebürstet werden', color: '#b59268' };
    }
    if (this.happiness >= 0.84 && this.affection <= 0.62) {
      const happyBySpecies = {
        cat: 'Schnurrt selig',
        dog: 'Wedelt vor Glück',
        rabbit: 'Macht Luftsprünge',
        hamster: 'Wuselt überglücklich',
        bird: 'Zwitschert fröhlich'
      };
      return {
        emoji: '🥰',
        label: happyBySpecies[this.species] || 'Schnurrt selig',
        color: '#e06b82'
      };
    }
    if (this.play >= 0.74 && this.energy >= 0.52) {
      return { emoji: '⚡', label: 'Voller Tatendrang', color: '#e5a437' };
    }
    if (this.affection >= 0.68) {
      return { emoji: '💕', label: 'Kuschelbedürftig', color: '#d97398' };
    }
    if (this.happiness >= 0.64) {
      return { emoji: '😊', label: 'Zufrieden & entspannt', color: '#6ba87a' };
    }
    return { emoji: '🐾', label: 'Neugierig unterwegs', color: '#7b99b8' };
  }

  evaluateRetreatNeed(nearbyPetCount = 0, hour = 12, timeMode = 'day', context = null) {
    const crowd = Math.max(0, Number.isFinite(nearbyPetCount) ? nearbyPetCount : 0);
    const isCrowded = crowd >= 2;
    const afterPawWarning = Boolean(context?.afterPawWarning || context?.state === 'pawWarning');
    const afterThump = Boolean(context?.afterThump || context?.state === 'thump');
    const introversionBias = clamp(-this.traits.company * 0.04, -0.05, 0.06);
    const cautionBias = clamp(Math.max(0, this.traits.caution) * 0.03, 0, 0.05);
    const isNightish = timeMode === 'night' || hour >= 21 || hour < 6;

    if (this.species === 'cat') {
      if (afterPawWarning) {
        return {
          urgency: round3(clamp(0.90 + this.solitude * 0.1, 0.9, 1.0)),
          wantsRetreat: true,
          preferLoft: true,
          reason: 'Braucht nach Überreizung sofort ein stilles Plätzchen hoch oben'
        };
      }
      const baseThreshold = isCrowded ? 0.34 : 0.44;
      const threshold = clamp(baseThreshold - introversionBias - cautionBias, 0.28, 0.48);
      const excess = this.solitude - threshold;
      const wantsRetreat = this.solitude >= threshold;
      const urgency = round3(
        clamp(
          wantsRetreat
            ? 0.56 + excess * 1.15 + (isCrowded ? 0.16 : 0) + (this.energy < 0.42 ? 0.12 : 0)
            : (this.solitude / Math.max(0.1, threshold)) * 0.45,
          0,
          1
        )
      );
      const preferLoft = isCrowded || this.solitude >= 0.46 || this.traits.curiosity > 0.05 || isNightish;
      const reason = isCrowded
        ? 'Unten ist gerade zu viel Gewusel – zieht sich in Ruhe nach oben zurück'
        : 'Möchte ungestört hoch oben abschalten und neue Ruhe tanken';
      return { urgency, wantsRetreat, preferLoft, reason };
    }

    if (this.species === 'rabbit' || this.species === 'hamster') {
      if (afterThump) {
        return {
          urgency: 0.86,
          wantsRetreat: true,
          preferLoft: true,
          reason: 'Sucht nach dem Schreck-Klopfen ein stilles, sicheres Versteck'
        };
      }
      const threshold = clamp((isCrowded ? 0.45 : 0.52) - introversionBias * 0.6, 0.40, 0.56);
      const wantsRetreat = this.solitude >= threshold;
      const urgency = round3(
        clamp(
          wantsRetreat
            ? 0.52 + (this.solitude - threshold) * 1.1 + (isCrowded ? 0.14 : 0)
            : (this.solitude / Math.max(0.1, threshold)) * 0.4,
          0,
          1
        )
      );
      const preferLoft = isCrowded || this.solitude >= 0.56;
      const reason = isCrowded
        ? 'Zu viel Trubel ringsum – sucht ein stilles Versteck'
        : 'Möchte sich kurz in einer ruhigen Ecke einkuscheln';
      return { urgency, wantsRetreat, preferLoft, reason };
    }

    if (this.species === 'dog') {
      const tiredInCrowd = this.energy < 0.28 && isCrowded;
      const threshold = 0.70;
      const wantsRetreat = this.solitude >= threshold || tiredInCrowd;
      const urgency = round3(
        clamp(
          tiredInCrowd
            ? 0.68 + (0.28 - this.energy) * 0.9
            : wantsRetreat
              ? 0.54 + (this.solitude - threshold) * 1.2
              : (this.solitude / threshold) * 0.35,
          0,
          1
        )
      );
      const preferLoft = isCrowded || this.solitude >= 0.72;
      const reason = tiredInCrowd
        ? 'Ist im Trubel sehr müde geworden und sucht ein ruhiges Plätzchen'
        : 'Braucht ausnahmsweise kurz einen stillen Rückzugsort zum Ausruhen';
      return { urgency, wantsRetreat, preferLoft, reason };
    }

    // Singvogel
    const birdThreshold = clamp(isCrowded ? 0.44 : 0.54, 0.40, 0.58);
    const wantsRetreat = this.solitude >= birdThreshold;
    const urgency = round3(
      clamp(
        wantsRetreat
          ? 0.52 + (this.solitude - birdThreshold) * 1.1
          : (this.solitude / birdThreshold) * 0.38,
        0,
        1
      )
    );
    return {
      urgency,
      wantsRetreat,
      preferLoft: isCrowded || this.solitude >= 0.56,
      reason: 'Flattert auf der Suche nach Ruhe an einen hohen Aussichtsplatz'
    };
  }

  tick(dt, state = 'idle', hour = 12, context = null) {
    const safeDt = clamp(Number.isFinite(dt) ? dt : 0, 0, 2.0);
    if (safeDt <= 0) return;

    const nearbyPets =
      typeof context === 'number'
        ? Math.max(0, Number.isFinite(context) ? context : 0)
        : typeof context?.nearbyPets === 'number' && Number.isFinite(context.nearbyPets)
          ? Math.max(0, context.nearbyPets)
          : 0;
    const isRetreating = Boolean(context && typeof context === 'object' && context.isRetreating);
    const retreatBonus = isRetreating ? 1.45 : 1.0;
    const season = context && typeof context === 'object' ? context.season || null : null;
    const inColdGarden = Boolean(context && typeof context === 'object' && context.inColdGarden);
    const inCoolShade = Boolean(context && typeof context === 'object' && context.inCoolShade);
    const foodBowl =
      context && typeof context === 'object' && typeof context.foodBowl === 'number'
        ? context.foodBowl
        : 1.0;
    const waterBowl =
      context && typeof context === 'object' && typeof context.waterBowl === 'number'
        ? context.waterBowl
        : 1.0;
    const litterDirt =
      context && typeof context === 'object' && typeof context.litterDirt === 'number'
        ? context.litterDirt
        : 0.0;
    const mischiefCount =
      context && typeof context === 'object' && typeof context.mischiefCount === 'number'
        ? context.mischiefCount
        : 0;

    // Beim Hochheben pausieren aktive Bewegungs-Drains sanft
    if (state === 'carried') {
      this.isLethargic = this.immunity < 0.45 || this.health < 0.65;
      return;
    }

    const met = this.speciesCfg.metabolism || 1.0;
    const alert = this.alertness(hour);
    const highIntensityStates =
      state === 'zoomies' ||
      state === 'gallop' ||
      state === 'socialPlay' ||
      state === 'tailChase' ||
      state === 'binky' ||
      state === 'dig';
    const activePlayStates =
      highIntensityStates ||
      state === 'run' ||
      state === 'fetchReturn' ||
      state === 'chaseToy' ||
      state === 'chaseButterfly' ||
      state === 'wallReach' ||
      state === 'playBow' ||
      state === 'scratch' ||
      state === 'shakeOff' ||
      state === 'scurry' ||
      state === 'jump' ||
      state === 'angryBark' ||
      state === 'fly' ||
      state === 'trickSpin' ||
      state === 'trickJump' ||
      state === 'trickRoll';
    const calmStates =
      state === 'idle' ||
      state === 'sit' ||
      state === 'trickSit' ||
      state === 'trickPaw' ||
      state === 'trickBow' ||
      state === 'watchTv' ||
      state === 'petted' ||
      state === 'belly' ||
      state === 'cuddle' ||
      state === 'knead' ||
      state === 'groom' ||
      state === 'mutualGroom' ||
      state === 'rub' ||
      state === 'stretch' ||
      state === 'standUp' ||
      state === 'sitWait' ||
      state === 'sniffTrail' ||
      state === 'guardWatch' ||
      state === 'sing' ||
      state === 'groggy' ||
      state === 'sheepish' ||
      state === 'giveSpace';

    // Wohlfühl-Puffer nach Spieler-Fürsorge (klingt sanft über ~95s ab und bremst hektisches Absinken)
    this.careGlow = clamp((Number.isFinite(this.careGlow) ? this.careGlow : 0) - 0.0105 * safeDt, 0, 1.0);
    const careDrainScale = 1 - this.careGlow * 0.34;

    // Hunger (0=satt, 1=hungrig) – ruhiger, gemütlicher Cozy-Game-Rhythmus (~0.46x, gut beobachtbar!)
    if (state === 'eat') {
      const bite = 0.052 * safeDt;
      this.hunger = clamp(this.hunger - bite, 0.02, 0.92);
      this.digesting = clamp(this.digesting + bite * 0.78, 0, 1.0);
    } else {
      const hungerRate = (state === 'sleep' ? 0.0008 : activePlayStates ? 0.0030 : 0.00175) * met;
      const foodieFactor = this.hasQuirk('foodie') ? 1.15 : 1.0;
      this.hunger = clamp(this.hunger + hungerRate * foodieFactor * careDrainScale * safeDt, 0.02, 0.90);
    }

    // Durst (0=gelöscht, 1=durstig) – ruhig & spürbar, im warmen Sommer weiterhin ×1.32!
    if (state === 'drink') {
      this.thirst = clamp(this.thirst - 0.085 * safeDt, 0.02, 0.94);
    } else {
      const thirstRate =
        (state === 'sleep' ? 0.00075 : state === 'eat' ? 0.0056 : activePlayStates ? 0.0034 : 0.0019) * met;
      const seasonThirstMult = season === 'summer' ? 1.32 : 1.0;
      this.thirst = clamp(this.thirst + thirstRate * seasonThirstMult * careDrainScale * safeDt, 0.02, 0.94);
    }

    // Verdauung -> Toilettendrang (bowel)
    if (this.digesting > 0) {
      const digStep = Math.min(this.digesting, 0.0105 * met * safeDt);
      this.digesting = clamp(this.digesting - digStep, 0, 1.0);
      this.bowel = clamp(this.bowel + digStep * 1.15, 0, 1.0);
    }
    if (state !== 'toilet') {
      const bowelRate = (state === 'sleep' ? 0.00055 : 0.00175) * met;
      this.bowel = clamp(this.bowel + bowelRate * safeDt, 0, 1.0);
    }

    // Leckerli-Sättigung (treatSatiety) klingt gemütlich ab (~120-160s bis wieder Platz für Snacks ist)
    if (this.treatSatiety > 0) {
      const baseDecay = 0.0048;
      const isMovingOrPlaying =
        activePlayStates || state === 'walk' || state === 'stairs' || state === 'playObject';
      const decayMult = state === 'sleep' ? 0.65 : isMovingOrPlaying ? 1.35 : 1.0;
      this.treatSatiety = clamp(this.treatSatiety - baseDecay * decayMult * safeDt, 0, 1.0);
    }

    // Energie (1=ausgeruht, 0=müde) – ruhiges Cozy-Pacing + gemütliche, beobachtbare Nickerchen
    const lethargicEnergyMult = this.isLethargic ? 1.22 : 1.0;
    if (state === 'sleep') {
      const shadeBoost = inCoolShade ? 1.18 : 1.0;
      this.energy = clamp(this.energy + 0.024 * retreatBonus * shadeBoost * safeDt, 0.08, 1.0);
    } else if (calmStates || (isRetreating && state === 'playObject')) {
      const shadeBoost = inCoolShade ? 2.0 : 1.0;
      this.energy = clamp(this.energy + 0.0022 * retreatBonus * shadeBoost * safeDt, 0.08, 1.0);
    } else if (highIntensityStates) {
      const drain = (0.0078 + (1 - alert) * 0.0045) * met * lethargicEnergyMult;
      this.energy = clamp(this.energy - drain * safeDt, 0.08, 1.0);
    } else if (activePlayStates) {
      const drain = (0.0068 + (1 - alert) * 0.0038) * met * lethargicEnergyMult;
      this.energy = clamp(this.energy - drain * safeDt, 0.08, 1.0);
    } else {
      const drain = (0.0022 + (1 - alert) * 0.0020) * met * lethargicEnergyMult;
      this.energy = clamp(this.energy - drain * safeDt, 0.08, 1.0);
    }

    // Spiellust (play) – entspannter Rhythmus, bei Trägheit spürbar gedämpft
    const lethargicPlayMult = this.isLethargic ? 0.42 : 1.0;
    if (activePlayStates || state === 'playObject' || state === 'stalk' || state === 'submit') {
      this.play = clamp(this.play - 0.018 * safeDt, 0.08, 1.0);
    } else if (state !== 'sleep') {
      const playGain =
        (this.speciesCfg.playRecovery || 0.016) *
        0.72 *
        (0.48 + alert * 0.75) *
        clamp(1 + this.traits.playfulness * 0.18, 0.6, 1.5) *
        lethargicPlayMult;
      this.play = clamp(this.play + playGain * safeDt, 0.08, 1.0);
    } else {
      this.play = clamp(this.play + 0.004 * lethargicPlayMult * safeDt, 0.08, 1.0);
    }

    // Nähe-Wunsch (affection) – ruhige, spürbare Sehnsucht nach Kraulen & Freunden
    if (
      state === 'petted' ||
      state === 'belly' ||
      state === 'cuddle' ||
      state === 'socialGreet' ||
      state === 'noseGreet' ||
      state === 'mutualGroom' ||
      state === 'rub' ||
      state === 'submit'
    ) {
      this.affection = clamp(this.affection - 0.024 * safeDt, 0.08, 0.94);
    } else {
      const companyDrive = clamp(1 + this.traits.company * 0.22, 0.55, 1.55);
      const cuddleBoost = this.hasQuirk('cuddleBug') ? 1.25 : 1.0;
      const winterCatWarmth = season === 'winter' && this.species === 'cat' && inColdGarden ? 0.006 : 0;
      this.affection = clamp(
        this.affection + (0.0035 * companyDrive * cuddleBoost * careDrainScale + winterCatWarmth) * safeDt,
        0.08,
        0.94
      );
    }

    // Überreizung / Ruhewunsch (solitude) – inkl. echtem Gedränge-Reiz & ruhiger Rückzugs-Erholung
    if (isRetreating && state !== 'walk' && state !== 'stairs' && state !== 'jump' && state !== 'fly') {
      this.solitude = clamp(this.solitude - 0.032 * safeDt, 0.0, 0.88);
    } else if (isRetreating) {
      // Schon auf dem Weg in die Ruhe entspannt sich das Tier leicht
      this.solitude = clamp(this.solitude - 0.008 * safeDt, 0.0, 0.88);
    } else if (season === 'winter' && this.species === 'cat' && inColdGarden && state !== 'sleep') {
      // Kälte im Wintergarten weckt bei Katzen sanft den Wunsch nach einem warmen Rückzugsplatz drinnen
      this.solitude = clamp(this.solitude + 0.0065 * safeDt, 0.0, 0.88);
    } else if (nearbyPets >= 2 && state !== 'sleep') {
      const speciesCrowdMult =
        this.species === 'cat'
          ? 1.55
          : this.species === 'rabbit' || this.species === 'hamster'
            ? 1.22
            : this.species === 'bird'
              ? 1.05
              : 0.65;
      const reservedMult = clamp(1 - this.traits.company * 0.25, 0.55, 1.55);
      const cautionMult = clamp(1 + Math.max(0, this.traits.caution) * 0.18, 0.85, 1.35);
      const crowdIntensity = 1 + (nearbyPets - 2) * 0.45;
      const crowdGain = 0.0072 * crowdIntensity * speciesCrowdMult * reservedMult * cautionMult;
      this.solitude = clamp(this.solitude + crowdGain * safeDt, 0.0, 0.88);
    } else if (state === 'sleep' || state === 'idle' || state === 'watchTv' || state === 'giveSpace' || state === 'groom' || state === 'knead') {
      this.solitude = clamp(this.solitude - 0.012 * safeDt, 0.0, 0.88);
    } else if (state === 'socialPlay' || state === 'zoomies' || state === 'warn' || state === 'pawTap' || state === 'pawWarning' || state === 'thump') {
      const cautionFactor = clamp(0.8 + Math.max(0, this.traits.caution) * 0.35, 0.6, 1.6);
      this.solitude = clamp(this.solitude + 0.0032 * cautionFactor * safeDt, 0.0, 0.88);
    } else {
      this.solitude = clamp(this.solitude - 0.0035 * safeDt, 0.0, 0.88);
    }

    // Fellsauberkeit (hygiene / grooming / cleanliness) – ruhige Änderung, sodass Bürsten lange glänzt!
    if (state === 'groom' || state === 'mutualGroom') {
      this.hygiene = clamp(this.hygiene + 0.034 * safeDt, 0.10, 1.0);
    } else {
      const dirtyLitterExtra = litterDirt >= 0.65 && this.species === 'cat' ? 0.0019 : 0;
      const dirtRate =
        (state === 'dig'
          ? 0.0085
          : state === 'toilet'
            ? 0.0048
            : state === 'zoomies' || state === 'gallop' || state === 'socialPlay' || state === 'tailChase'
              ? 0.0023
              : 0.00075) + dirtyLitterExtra;
      this.hygiene = clamp(this.hygiene - dirtRate * careDrainScale * safeDt, 0.10, 1.0);
    }

    // Vernachlässigungs-Pegel (`neglectLevel`, 0..1): gemütlich genug zum Reagieren, aber spürbar bei echtem Mangel
    const foodStarved = this.hunger > 0.78 || (this.hunger > 0.68 && foodBowl < 0.12);
    const waterStarved = this.thirst > 0.78 || (this.thirst > 0.68 && waterBowl < 0.12);
    const dirtyLitterStress = litterDirt >= 0.65;
    const neglectedFur = this.hygiene < 0.24;
    const lonelyStress = this.affection > 0.84;
    const messyRoomStress = mischiefCount >= 2;

    const neglectPressure =
      (foodStarved ? 0.008 : 0) +
      (waterStarved ? 0.008 : 0) +
      (dirtyLitterStress ? (this.species === 'cat' ? 0.007 : 0.0035) : 0) +
      (neglectedFur ? 0.0055 : 0) +
      (lonelyStress ? 0.004 : 0) +
      (messyRoomStress ? 0.002 : 0);

    if (neglectPressure > 0) {
      this.neglectLevel = clamp(this.neglectLevel + neglectPressure * careDrainScale * safeDt, 0, 1.0);
    } else {
      const careRecover =
        state === 'eat' || state === 'drink' || state === 'petted' || state === 'belly' || state === 'groom'
          ? 0.058
          : 0.024;
      this.neglectLevel = clamp(this.neglectLevel - careRecover * safeDt, 0, 1.0);
    }

    // Immunität (`immunity`, 0..1) & Trägheit (`isLethargic`): realistisches, gemütliches Tempo
    // Geimpfte & gut gepflegte Tiere bleiben dauerhaft kerngesund; erst echte Vernachlässigung schwächt spürbar.
    if (this.vaccinated) {
      if (this.condition === 'checkupDue') {
        this.immunity = clamp(this.immunity - 0.00018 * safeDt, 0.72, 1.0);
      } else {
        this.immunity = clamp(this.immunity + 0.010 * safeDt, 0.90, 1.0);
      }
    } else if (this.neglectLevel < 0.25 && !inColdGarden && this.condition !== 'checkupDue' && this.careGlow > 0.20) {
      this.immunity = clamp(this.immunity + 0.00035 * safeDt, 0.15, 0.84);
    } else {
      const careShield = this.careGlow > 0.20 && this.neglectLevel < 0.35 ? 0.45 : 1.0;
      const immunityDrain =
        (0.00012 +
          (this.condition === 'checkupDue' ? 0.00018 : 0) +
          (this.neglectLevel > 0.55 ? 0.00085 : 0) +
          (inColdGarden ? 0.00030 : 0)) *
        careShield;
      this.immunity = clamp(this.immunity - immunityDrain * safeDt, 0.15, 1.0);
    }

    // Zufriedenheit (happiness / mood) – ruhiger Verlauf + langer Wohlfühl-Puffer nach Spieler-Fürsorge
    const positiveStates =
      state === 'petted' ||
      state === 'belly' ||
      state === 'cuddle' ||
      state === 'knead' ||
      state === 'tailChase' ||
      state === 'playObject' ||
      state === 'chaseToy' ||
      state === 'socialPlay' ||
      state === 'playBow' ||
      state === 'submit' ||
      state === 'noseGreet' ||
      state === 'mutualGroom' ||
      state === 'groom' ||
      state === 'rub' ||
      state === 'scratch' ||
      state === 'stretch' ||
      state === 'eat' ||
      state === 'drink' ||
      state === 'zoomies' ||
      state === 'gallop' ||
      state === 'wallReach' ||
      state === 'binky' ||
      state === 'sing' ||
      state === 'standUp' ||
      state === 'shakeOff' ||
      state === 'scurry' ||
      state === 'fetchReturn' ||
      state === 'sniffTrail' ||
      state === 'sitWait' ||
      state === 'guardWatch' ||
      state === 'watchTv' ||
      state === 'trickSit' ||
      state === 'trickPaw' ||
      state === 'trickSpin' ||
      state === 'trickBow' ||
      state === 'trickJump' ||
      state === 'trickRoll';

    const neglectMoodPenalty =
      this.neglectLevel * 0.44 +
      (this.isLethargic ? 0.12 : 0) +
      (messyRoomStress ? 0.08 : 0);
    const moodFloor = this.neglectLevel > 0.25 || this.isLethargic ? 0.16 : 0.34;

    const wellBeing = clamp(
      0.30 +
        (1 - this.hunger) * 0.18 +
        (1 - this.thirst) * 0.10 +
        (1 - this.bowel) * 0.08 +
        this.energy * 0.16 +
        this.hygiene * 0.10 +
        (1 - this.solitude) * 0.12 +
        this.careGlow * 0.14 -
        neglectMoodPenalty,
      moodFloor,
      0.99
    );

    if ((positiveStates || isRetreating || inCoolShade) && this.neglectLevel < 0.45) {
      this.happiness = clamp(this.happiness + 0.015 * retreatBonus * safeDt, moodFloor, 1.0);
    } else {
      const baseMoodSpeed = this.neglectLevel > 0.35 ? 0.024 : 0.0095;
      const dropBuffer = wellBeing < this.happiness ? (1 - this.careGlow * 0.65) : 1.0;
      this.happiness = clamp(
        this.happiness + (wellBeing - this.happiness) * baseMoodSpeed * dropBuffer * safeDt,
        moodFloor,
        1.0
      );
    }

    // Gesundheit (health, 0.48..1.0): sanft & gemütlich – bei kleiner Beschwerde bis min. 0.58, sonst Erholung Richtung 1.0
    const hasMinorAilment =
      this.condition === 'pawSplinter' ||
      this.condition === 'sniffles' ||
      this.condition === 'tummyAche';
    if (hasMinorAilment) {
      if (this.health > 0.58) {
        const gentleDrain = state === 'sleep' ? 0.0012 : 0.0024;
        this.health = clamp(this.health - gentleDrain * safeDt, 0.58, 1.0);
      }
    } else if (this.neglectLevel > 0.65 && this.immunity < 0.45) {
      this.health = clamp(this.health - 0.0016 * safeDt, 0.56, 1.0);
    } else {
      const recoverRate = state === 'sleep' ? 0.009 : 0.0045;
      this.health = clamp(this.health + recoverRate * safeDt, 0.48, 1.0);
    }

    this.isLethargic = this.immunity < 0.45 || this.health < 0.65;
  }

  stepNeeds(dt, state = 'idle', hour = 12, context = null) {
    return this.tick(dt, state, hour, context);
  }

  serialize() {
    return {
      energy: round3(this.energy),
      hunger: round3(this.hunger),
      thirst: round3(this.thirst),
      bowel: round3(this.bowel),
      digesting: round3(this.digesting),
      treatSatiety: round3(this.treatSatiety),
      hygiene: round3(this.hygiene),
      cleanliness: round3(this.hygiene),
      happiness: round3(this.happiness),
      play: round3(this.play),
      affection: round3(this.affection),
      solitude: round3(this.solitude),
      bond: round3(this.bond),
      manners: round3(clamp(Number.isFinite(this.manners) ? this.manners : 0.42, 0, 1)),
      scoldCount: Math.max(0, Math.floor(this.scoldCount || 0)),
      health: round3(clamp(Number.isFinite(this.health) ? this.health : 1.0, 0.48, 1.0)),
      condition: this.condition && VET_CONDITIONS[this.condition] ? this.condition : null,
      vaccinated: Boolean(this.vaccinated),
      vetCheckups: Math.max(0, Math.floor(this.vetCheckups || 0)),
      lastVetAt: Number.isFinite(this.lastVetAt) ? Math.round(this.lastVetAt * 10) / 10 : 0,
      immunity: round3(clamp(Number.isFinite(this.immunity) ? this.immunity : 0.78, 0, 1)),
      neglectLevel: round3(clamp(Number.isFinite(this.neglectLevel) ? this.neglectLevel : 0, 0, 1)),
      careGlow: round3(clamp(Number.isFinite(this.careGlow) ? this.careGlow : 0, 0, 1)),
      isLethargic: Boolean(this.isLethargic),
      quirks: [...this.quirks],
      experience: { ...this.experience },
      recent: { ...this.recent },
      friends: { ...this.friends },
      favoriteCounts: { ...this.favoriteCounts },
      tricks: Object.fromEntries(
        Object.entries(this.tricks || {})
          .filter(([k, v]) => TRICK_MAP.has(k) && v && v.level >= 1)
          .map(([k, v]) => [
            k,
            {
              level: clamp(Math.floor(v.level), 1, 3),
              xp: clamp(Math.round(v.xp || 0), 0, 100),
              count: Math.max(0, Math.floor(v.count || 0))
            }
          ])
      ),
      talentShowBestStars: clamp(Math.floor(this.talentShowBestStars || 0), 0, 5),
      talentShowWins: Math.max(0, Math.floor(this.talentShowWins || 0))
    };
  }

  restore(data) {
    if (!data || typeof data !== 'object') return;
    const num = (val, fallback, min = 0, max = 1) =>
      typeof val === 'number' && Number.isFinite(val) ? clamp(val, min, max) : fallback;

    this.energy = num(data.energy, this.energy, 0.08, 1);
    this.hunger = num(data.hunger, this.hunger, 0.02, 0.92);
    this.thirst = num(data.thirst, this.thirst, 0.02, 0.94);
    this.bowel = num(data.bowel, this.bowel, 0, 1);
    this.digesting = num(data.digesting, this.digesting, 0, 1);
    this.treatSatiety = num(data.treatSatiety, this.treatSatiety, 0, 1);
    const savedHygiene =
      typeof data.hygiene === 'number' && Number.isFinite(data.hygiene)
        ? data.hygiene
        : data.cleanliness;
    this.hygiene = num(savedHygiene, this.hygiene, 0.10, 1);
    this.happiness = num(data.happiness, this.happiness, 0.15, 1);
    this.play = num(data.play, this.play, 0.08, 1);
    this.affection = num(data.affection, this.affection, 0.08, 0.94);
    this.solitude = num(data.solitude, this.solitude, 0, 0.88);
    this.bond = num(data.bond, this.bond, 0, 1e6);
    this.manners = num(data.manners, this.manners, 0, 1);
    this.scoldCount =
      typeof data.scoldCount === 'number' && Number.isFinite(data.scoldCount)
        ? Math.max(0, Math.floor(data.scoldCount))
        : this.scoldCount;
    this.health = num(data.health, this.health, 0.48, 1.0);
    this.condition =
      typeof data.condition === 'string' && VET_CONDITIONS[data.condition] ? data.condition : null;
    this.vaccinated = typeof data.vaccinated === 'boolean' ? data.vaccinated : this.vaccinated;
    this.vetCheckups =
      typeof data.vetCheckups === 'number' && Number.isFinite(data.vetCheckups)
        ? Math.max(0, Math.floor(data.vetCheckups))
        : this.vetCheckups;
    this.lastVetAt =
      typeof data.lastVetAt === 'number' && Number.isFinite(data.lastVetAt)
        ? Math.max(0, data.lastVetAt)
        : this.lastVetAt;
    const defaultImmunity = this.vaccinated ? 1.0 : this.immunity;
    this.immunity = num(data.immunity, defaultImmunity, 0, 1);
    this.neglectLevel = num(data.neglectLevel, this.neglectLevel, 0, 1);
    this.careGlow = num(data.careGlow, this.careGlow, 0, 1);
    this.isLethargic =
      typeof data.isLethargic === 'boolean'
        ? data.isLethargic || this.immunity < 0.45
        : this.immunity < 0.45 || this.health < 0.65;

    if (Array.isArray(data.quirks) && data.quirks.length > 0) {
      const normalized = normalizeQuirkIds(data.quirks);
      if (normalized.length > 0) {
        this.quirks = normalized;
      }
    }
    if (data.experience && typeof data.experience === 'object') {
      this.experience = {};
      for (const [k, v] of Object.entries(data.experience)) {
        if (typeof v === 'number' && Number.isFinite(v)) {
          this.experience[k] = clamp(v, -1, 1);
        }
      }
    }
    if (data.recent && typeof data.recent === 'object') {
      this.recent = {};
      for (const [k, v] of Object.entries(data.recent)) {
        if (typeof v === 'number' && Number.isFinite(v)) {
          this.recent[k] = v;
        }
      }
    }
    if (data.friends && typeof data.friends === 'object') {
      this.friends = {};
      for (const [k, v] of Object.entries(data.friends)) {
        if (typeof v === 'number' && Number.isFinite(v)) {
          this.friends[k] = clamp(v, 0, 1);
        }
      }
    }
    if (data.favoriteCounts && typeof data.favoriteCounts === 'object') {
      this.favoriteCounts = {};
      for (const [k, v] of Object.entries(data.favoriteCounts)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          this.favoriteCounts[k] = v;
        }
      }
    }
    if (data.tricks && typeof data.tricks === 'object') {
      this.tricks = {};
      for (const [k, v] of Object.entries(data.tricks)) {
        if (TRICK_MAP.has(k) && v && typeof v === 'object') {
          const lvl = typeof v.level === 'number' && Number.isFinite(v.level) ? clamp(Math.floor(v.level), 1, 3) : 0;
          if (lvl >= 1) {
            this.tricks[k] = {
              level: lvl,
              xp: typeof v.xp === 'number' && Number.isFinite(v.xp) ? clamp(Math.round(v.xp), 0, 100) : 0,
              count: typeof v.count === 'number' && Number.isFinite(v.count) ? Math.max(0, Math.floor(v.count)) : 0
            };
          }
        }
      }
    }
    this.talentShowBestStars =
      typeof data.talentShowBestStars === 'number' && Number.isFinite(data.talentShowBestStars)
        ? clamp(Math.floor(data.talentShowBestStars), 0, 5)
        : this.talentShowBestStars;
    this.talentShowWins =
      typeof data.talentShowWins === 'number' && Number.isFinite(data.talentShowWins)
        ? Math.max(0, Math.floor(data.talentShowWins))
        : this.talentShowWins;
  }
}
