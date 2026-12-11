// Zentrale Daten-Definitionen für Schnurr & Wusel
// Alle Module (KI-Simulation, 3D-Renderer, UI, Audio) teilen sich diese Strukturen.

export const ROOMS = {
  living: {
    id: 'living',
    name: 'Wohnzimmer',
    icon: '🛋️',
    unlockedByDefault: true,
    unlockCost: 0,
    minHouseLevel: 1,
    floorY: 0,
    bounds: { minX: -9.3, maxX: -1.5, minZ: -2.7, maxZ: 2.8 },
    center: { x: -5.5, y: 1.3, z: 0 },
    camera3D: { pos: [-5.5, 3.6, 8.6], target: [-5.5, 1.0, -0.3] },
    description: 'Gemütliches Herz des Hauses mit Couch, Karton & Aquarium-TV.'
  },
  kitchen: {
    id: 'kitchen',
    name: 'Küche & Futterbar',
    icon: '🍲',
    unlockedByDefault: false,
    requiresRoom: 'living',
    minHouseLevel: 1,
    unlockCost: 105,
    floorY: 0,
    bounds: { minX: -0.4, maxX: 5.9, minZ: -2.7, maxZ: 2.8 },
    center: { x: 2.75, y: 1.3, z: 0 },
    camera3D: { pos: [2.75, 3.5, 8.4], target: [2.75, 1.0, -0.2] },
    description: 'Futter- & Wassernäpfe, Leckerli-Ecke, Katzenklo und Tür in den Garten.'
  },
  garden: {
    id: 'garden',
    name: 'Sonnengarten',
    icon: '🌿',
    unlockedByDefault: false,
    requiresRoom: 'kitchen',
    minHouseLevel: 2,
    unlockCost: 260,
    floorY: 0,
    bounds: { minX: 7.2, maxX: 16.8, minZ: -3.6, maxZ: 4.0 },
    center: { x: 12.0, y: 1.2, z: 0.2 },
    camera3D: { pos: [12.0, 4.4, 10.6], target: [12.0, 0.8, 0.0] },
    description: 'Rasen, Schmetterlinge, Teich, Apfelbaum, 4 Jahreszeiten und Buddel-Beet.'
  },
  loft: {
    id: 'loft',
    name: 'Kuschel-Dachboden',
    icon: '✨',
    unlockedByDefault: false,
    requiresRoom: 'garden',
    minHouseLevel: 3,
    unlockCost: 650,
    floorY: 4.35,
    bounds: { minX: -8.6, maxX: 4.8, minZ: -2.4, maxZ: 2.3 },
    center: { x: -1.8, y: 5.6, z: 0 },
    camera3D: { pos: [-1.8, 7.6, 8.8], target: [-1.8, 5.2, -0.2] },
    description: 'Helle Spiel- & Kletteretage mit Kratzbaum, Kuschel-Tipi, Spieluhr & Feder-Spielbogen.'
  },
  bedroom: {
    id: 'bedroom',
    name: 'Traum-Schlafzimmer',
    icon: '🛏️',
    unlockedByDefault: false,
    requiresRoom: 'loft',
    minHouseLevel: 4,
    unlockCost: 1100,
    floorY: 8.35,
    bounds: { minX: -8.6, maxX: -1.3, minZ: -2.35, maxZ: 2.25 },
    center: { x: -4.95, y: 9.6, z: 0 },
    camera3D: { pos: [-4.95, 11.4, 8.6], target: [-4.95, 9.2, -0.2] },
    description: '2. Stock links: Himmelbett, Mond-Nachtlicht & der geheimnisvolle Socken-Schrank!'
  },
  atelier: {
    id: 'atelier',
    name: 'Seifenblasen-Atelier',
    icon: '🫧',
    unlockedByDefault: false,
    requiresRoom: 'bedroom',
    minHouseLevel: 5,
    unlockCost: 1650,
    floorY: 8.35,
    bounds: { minX: -0.1, maxX: 4.8, minZ: -2.35, maxZ: 2.25 },
    center: { x: 2.35, y: 9.6, z: 0 },
    camera3D: { pos: [2.35, 11.4, 8.4], target: [2.35, 9.2, -0.2] },
    description: '2. Stock rechts: Glas-Wintergarten mit Seifenblasen-Maschine, Kletterbrücke & Sternen-Teleskop!'
  }
};

export const WORLD_PORTALS = {
  livingToKitchen: { x: -1.0, y: 0, z: 0.2 },
  kitchenToGarden: { x: 6.5, y: 0, z: 0.3 },
  stairsBottom: { x: -2.20, y: 0, z: -0.75 },
  stairsTop: { x: -2.20, y: 4.35, z: -3.12 },
  upperStairsBottom: { x: -0.55, y: 4.35, z: -0.75 },
  upperStairsTop: { x: -0.55, y: 8.35, z: -2.95 },
  bedroomToAtelier: { x: -0.70, y: 8.35, z: 0.25 }
};

// Exakte Stufen-Wegpunkte der 3D-Holztreppe (Single Source of Truth mit houseBuilder.js!)
// Zentriert bei x = -2.20, 12 Stufen, totalH = 4.35, steigt von vorne (z = -1.10) nach hinten (z = -2.95)
export const STAIR_SPINE = [
  { x: -2.20, y: 0.00, z: -0.75, room: 'living' }, // Einstieg
  { x: -2.20, y: 0.34, z: -1.10, room: 'living' }, // Stufe 1
  { x: -2.20, y: 1.34, z: -1.60, room: 'living' }, // Stufe 4
  { x: -2.20, y: 2.34, z: -2.11, room: 'living' }, // Stufe 7
  { x: -2.20, y: 3.35, z: -2.61, room: 'living' }, // Stufe 10
  { x: -2.20, y: 4.02, z: -2.95, room: 'loft' },   // Stufe 12
  { x: -2.20, y: 4.35, z: -3.12, room: 'loft' }    // oberes Podest
];

// 2. Treppe: Vom 1. Stock (Dachboden, y=4.35) ins neue 2. Obergeschoss (Schlafzimmer & Atelier, y=8.35)
export const STAIR_SPINE_UPPER = [
  { x: -0.55, y: 4.35, z: -0.75, room: 'loft' },
  { x: -0.55, y: 4.68, z: -1.08, room: 'loft' },
  { x: -0.55, y: 5.65, z: -1.56, room: 'loft' },
  { x: -0.55, y: 6.62, z: -2.04, room: 'loft' },
  { x: -0.55, y: 7.58, z: -2.52, room: 'bedroom' },
  { x: -0.55, y: 8.10, z: -2.78, room: 'bedroom' },
  { x: -0.55, y: 8.35, z: -2.95, room: 'bedroom' }
];

export const GARDEN_UPGRADE = {
  id: 'treehouse',
  name: 'Baumhaus & Teich-Pavillon',
  requiresRoom: 'garden',
  cost: 520,
  description: 'Schaltet den leuchtenden Teich-Pavillon, Laternen und extra Garten-Schätze frei.'
};

// 5 liebevoll abgestimmte Tierarten
export const SPECIES = {
  cat: {
    id: 'cat',
    label: 'Katze',
    icon: '🐱',
    rhythm: 'twilight',
    size: 0.48,
    speed: 2.25,
    runSpeed: 4.1,
    sociability: 0.68,
    curiosity: 0.76,
    caution: 0.48,
    metabolism: 1.0,
    playRecovery: 0.015,
    canClimbLoft: true,
    soundPitch: 1.0,
    baseInterests: { box: 0.96, cushion: 0.88, scratch: 0.92, tv: 0.84, toy: 0.86, garden: 0.68, butterfly: 0.94, sun: 0.92, bowl: 0.8, wheel: 0.15, perch: 0.55 }
  },
  dog: {
    id: 'dog',
    label: 'Hund',
    icon: '🐶',
    rhythm: 'day',
    size: 0.60,
    speed: 2.65,
    runSpeed: 4.6,
    sociability: 0.96,
    curiosity: 0.72,
    caution: 0.30,
    metabolism: 1.15,
    playRecovery: 0.022,
    canClimbLoft: true,
    soundPitch: 0.72,
    baseInterests: { box: 0.45, cushion: 0.86, scratch: 0.32, tv: 0.54, toy: 0.95, garden: 0.96, butterfly: 0.75, sun: 0.82, bowl: 0.95, dig: 0.94, wheel: 0.05, perch: 0.1 }
  },
  rabbit: {
    id: 'rabbit',
    label: 'Kaninchen',
    icon: '🐰',
    rhythm: 'twilight',
    size: 0.38,
    speed: 2.0,
    runSpeed: 3.7,
    sociability: 0.74,
    curiosity: 0.78,
    caution: 0.68,
    metabolism: 1.1,
    playRecovery: 0.018,
    canClimbLoft: true,
    soundPitch: 1.35,
    baseInterests: { box: 0.82, cushion: 0.85, scratch: 0.42, tv: 0.4, toy: 0.76, garden: 0.98, butterfly: 0.72, sun: 0.80, bowl: 0.88, dig: 0.85, wheel: 0.2, perch: 0.15 }
  },
  hamster: {
    id: 'hamster',
    label: 'Hamster',
    icon: '🐹',
    rhythm: 'night',
    size: 0.25,
    speed: 1.75,
    runSpeed: 3.2,
    sociability: 0.42,
    curiosity: 0.84,
    caution: 0.76,
    metabolism: 1.32,
    playRecovery: 0.025,
    canClimbLoft: true,
    soundPitch: 1.75,
    baseInterests: { box: 0.92, cushion: 0.78, scratch: 0.35, tv: 0.25, toy: 0.8, garden: 0.55, butterfly: 0.45, sun: 0.45, bowl: 0.92, dig: 0.78, wheel: 0.98, perch: 0.1 }
  },
  bird: {
    id: 'bird',
    label: 'Singvogel',
    icon: '🐦',
    rhythm: 'day',
    size: 0.28,
    speed: 2.6,
    runSpeed: 4.2,
    sociability: 0.85,
    curiosity: 0.88,
    caution: 0.55,
    metabolism: 1.05,
    playRecovery: 0.024,
    canClimbLoft: true,
    flies: true,
    soundPitch: 1.95,
    baseInterests: { box: 0.4, cushion: 0.45, scratch: 0.65, tv: 0.78, toy: 0.82, garden: 0.94, butterfly: 0.86, sun: 0.9, bowl: 0.82, dig: 0.15, wheel: 0.2, perch: 0.98 }
  }
};

// 12 echte KI-Marotten (Quirks) – beeinflussen Entscheidungen, Animationen & Geschichten!
export const QUIRKS = {
  boxKing: {
    id: 'boxKing',
    name: 'Karton-König',
    icon: '📦',
    desc: 'Liebt Pappkartons und Verstecke mehr als jedes Luxusbett.',
    weights: { box: 0.55 }
  },
  sunSeeker: {
    id: 'sunSeeker',
    name: 'Sonnenanbeter',
    icon: '☀️',
    desc: 'Sucht tagsüber gezielt sonnige Teppiche und Gartenplätze.',
    weights: { sun: 0.48, garden: 0.3 }
  },
  butterflyHunter: {
    id: 'butterflyHunter',
    name: 'Schmetterlings-Jäger',
    icon: '🦋',
    desc: 'Kann im Garten keinem flatternden Schmetterling widerstehen.',
    weights: { butterfly: 0.6, garden: 0.35 }
  },
  cuddleBug: {
    id: 'cuddleBug',
    name: 'Schmusebacke',
    icon: '💕',
    desc: 'Sucht aktiv Nähe zu anderen Tieren und schmilzt beim Kraulen dahin.',
    weights: { company: 0.45, cushion: 0.25 }
  },
  zoomieFan: {
    id: 'zoomieFan',
    name: 'Zoomie-Wirbelwind',
    icon: '⚡',
    desc: 'Bekommt spontan lustige Renn-Attacken quer durch das ganze Haus!',
    weights: { zoomies: 0.5, toy: 0.25 }
  },
  treasureDigger: {
    id: 'treasureDigger',
    name: 'Schatzsucher',
    icon: '🪙',
    desc: 'Entdeckt im Garten besonders oft versteckte Pfoten-Taler.',
    weights: { dig: 0.55, garden: 0.35 }
  },
  foodie: {
    id: 'foodie',
    name: 'Feinschmecker',
    icon: '🍤',
    desc: 'Hört jede Leckerli-Tüte aus drei Räumen Entfernung.',
    weights: { bowl: 0.38 }
  },
  tvWatcher: {
    id: 'tvWatcher',
    name: 'Aquarium-Fan',
    icon: '🐠',
    desc: 'Fasziniert von den bunten Fischen im Wohnzimmer-Fernseher.',
    weights: { tv: 0.6 }
  },
  explorer: {
    id: 'explorer',
    name: 'Weltenbummler',
    icon: '🧭',
    desc: 'Wechselt oft den Raum und inspiziert jedes neue Möbelstück sofort.',
    weights: { explore: 0.45 }
  },
  peacekeeper: {
    id: 'peacekeeper',
    name: 'Sanfter Beschützer',
    icon: '🛡️',
    desc: 'Schließt besonders schnell Freundschaften – auch mit scheuen Kleintieren.',
    weights: { company: 0.35 }
  },
  earlyBird: {
    id: 'earlyBird',
    name: 'Frühaufsteher',
    icon: '🌅',
    desc: 'Morgens hellwach und bereit für Abenteuer im Tau-Gras.',
    weights: { sun: 0.25, garden: 0.2 }
  },
  nightOwl: {
    id: 'nightOwl',
    name: 'Nachtschwärmer',
    icon: '🌙',
    desc: 'Blüht in der Abenddämmerung auf und beobachtet Glühwürmchen.',
    weights: { box: 0.2, tv: 0.2 }
  }
};

// Die geliebten Start-Tiere (Hommage an den Prototyp!)
export const STARTER_PETS = [
  {
    id: 'momo',
    name: 'Momo',
    species: 'cat',
    coat: '#f3a148',
    secondary: '#fff3de',
    stripe: '#c76424',
    eyeColor: '#5c3314',
    earInner: '#f2a49c',
    quirks: ['boxKing', 'cuddleBug'],
    bio: 'Der orangefarbene Herzenskater. Liebt das rote Band, Sonnenflecken und vor allem seinen Pappkarton.',
    room: 'living',
    x: -6.2,
    z: 0.8,
    accessory: null,
    starterBond: 12
  },
  {
    id: 'nori',
    name: 'Nori',
    species: 'cat',
    coat: '#8d9ca8',
    secondary: '#e8eef2',
    stripe: '#4f5d69',
    eyeColor: '#4c8577',
    earInner: '#dfb0b2',
    quirks: ['zoomieFan', 'tvWatcher'],
    bio: 'Elegante silbergraue Samtpfote. Neugierig, blitzschnell und völlig fasziniert vom Aquarium-TV.',
    room: 'living',
    x: -3.2,
    z: -0.6,
    accessory: null,
    starterBond: 8
  },
  {
    id: 'fiete',
    name: 'Fiete',
    species: 'dog',
    coat: '#c68f56',
    secondary: '#f6e4c8',
    stripe: '#7d502c',
    eyeColor: '#3d281a',
    earInner: '#b57b5b',
    quirks: ['treasureDigger', 'butterflyHunter'],
    bio: 'Ein herzensguter Wuschelhund mit Propeller-Schwanz. Liebt den Garten, Bälle und ausgiebiges Bauchkraulen.',
    room: 'garden',
    x: 10.2,
    z: 0.6,
    accessory: 'bandanaRed',
    starterBond: 10
  }
];

// Adoptions-Pool im Tierheim (neue Persönlichkeiten zum Freischalten!)
export const ADOPTION_POOL = [
  {
    id: 'keks',
    name: 'Keks',
    species: 'hamster',
    coat: '#e0ad6b',
    secondary: '#fff5e4',
    stripe: '#b57b3c',
    eyeColor: '#241a15',
    earInner: '#f2b1a8',
    quirks: ['foodie', 'boxKing'],
    cost: 260,
    bio: 'Kugelrunder Goldhamster mit immer vollen Backen. Baut sich heimlich Vorratslager in jedem Winkel.'
  },
  {
    id: 'hoppel',
    name: 'Lotti',
    species: 'rabbit',
    coat: '#f1e6d8',
    secondary: '#ffffff',
    stripe: '#bfa58e',
    eyeColor: '#473026',
    earInner: '#f4b6b6',
    quirks: ['sunSeeker', 'butterflyHunter'],
    cost: 420,
    bio: 'Flauschiges Zwergkaninchen mit Samtohren. Macht vor Freude kleine Luftsprünge (Binkies!) im Gras.'
  },
  {
    id: 'pip',
    name: 'Pip',
    species: 'bird',
    coat: '#5cc2b8',
    secondary: '#f7f1c6',
    stripe: '#2e7d7a',
    eyeColor: '#1f2626',
    earInner: '#f7c96e',
    quirks: ['earlyBird', 'explorer'],
    cost: 600,
    bio: 'Fröhlicher Wellensittich, der morgens kleine Melodien pfeift und am liebsten von oben alles beobachtet.'
  },
  {
    id: 'mochi',
    name: 'Mochi',
    species: 'cat',
    coat: '#f7efe3',
    secondary: '#ffffff',
    stripe: '#d98c4a',
    eyeColor: '#5c7c99',
    earInner: '#f4b4b0',
    quirks: ['cuddleBug', 'sunSeeker'],
    cost: 820,
    bio: 'Sanfte Glückskatze mit weichem Filzfell. Schläft gern eingerollt neben anderen Tieren.'
  },
  {
    id: 'bruno',
    name: 'Bruno',
    species: 'dog',
    coat: '#d9a45b',
    secondary: '#fff3dc',
    stripe: '#9c6830',
    eyeColor: '#362315',
    earInner: '#c48660',
    quirks: ['peacekeeper', 'foodie'],
    cost: 1080,
    bio: 'Kurzbeiniger Corgi-Wuschel mit riesigem Herz. Passt liebevoll auf alle kleineren Mitbewohner auf.'
  },
  {
    id: 'luna',
    name: 'Luna',
    species: 'cat',
    coat: '#3d404d',
    secondary: '#62677a',
    stripe: '#232530',
    eyeColor: '#e8c44d',
    earInner: '#9e7d82',
    quirks: ['nightOwl', 'zoomieFan'],
    cost: 1380,
    bio: 'Geheimnisvolle Samtkatze mit goldenen Augen. Liebt Glühwürmchen und abendliche Flitzrunden.'
  },
  {
    id: 'krümel',
    name: 'Krümel',
    species: 'rabbit',
    coat: '#b88b68',
    secondary: '#ebd7c3',
    stripe: '#7d593e',
    eyeColor: '#33221a',
    earInner: '#e3a8a1',
    quirks: ['treasureDigger', 'explorer'],
    cost: 1720,
    bio: 'Neugieriges Widderkaninchen mit Schlappohren. Buddelt voller Begeisterung im Garten nach Talern.'
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    species: 'bird',
    coat: '#8cc959',
    secondary: '#f9e36b',
    stripe: '#4f8530',
    eyeColor: '#1f261e',
    earInner: '#f2b857',
    quirks: ['tvWatcher', 'cuddleBug'],
    cost: 2100,
    bio: 'Frecher grüner Sittich, der gern auf dem Kratzbaum landet und mit den Fischen im TV plaudert.'
  }
];

// Shop-Katalog: Möbel, Spielzeug, Garten-Deko & Accessoires
export const SHOP_ITEMS = [
  // Möbel & Spielobjekte (platzierbar im Haus & Garten!)
  {
    id: 'cardboardBox',
    name: 'Lieblings-Pappkarton',
    category: 'furniture',
    topic: 'box',
    icon: '📦',
    price: 85,
    currency: 'coins',
    radius: 0.72,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier'],
    desc: 'Mit Pfotenabdruck! Katzen & Hamster lieben es, hinein- und hinauszuspringen.'
  },
  {
    id: 'plushBed',
    name: 'Wölkchen-Kuschelkorb',
    category: 'furniture',
    topic: 'cushion',
    icon: '🛏️',
    price: 165,
    currency: 'coins',
    radius: 0.85,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier'],
    desc: 'Superweiches Filzkissen – regeneriert Energie 40 % schneller.'
  },
  {
    id: 'scratchTower',
    name: 'Kletter- & Kratzbaum',
    category: 'furniture',
    topic: 'scratch',
    icon: '🪵',
    price: 310,
    currency: 'coins',
    radius: 0.85,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier'],
    desc: 'Sisalstamm mit Aussichtsplattform. Ideal für Katzen und Vögel.'
  },
  {
    id: 'tunnel',
    name: 'Raschel-Spielröhre',
    category: 'furniture',
    topic: 'box',
    icon: '🌀',
    price: 240,
    currency: 'coins',
    radius: 0.8,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Katzen, Kaninchen und Hamster lieben es, hindurchzuflitzen!'
  },
  {
    id: 'hamsterWheel',
    name: 'Holz-Laufrad',
    category: 'furniture',
    topic: 'wheel',
    icon: '🎡',
    price: 195,
    currency: 'coins',
    radius: 0.55,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier'],
    desc: 'Speziell für Hamster (z. B. Keks im Tierheim 🐾) – dreht sich flüsterleise beim Sprinten!'
  },
  {
    id: 'birdPerch',
    name: 'Schaukel-Ast',
    category: 'furniture',
    topic: 'perch',
    icon: '🌿',
    price: 210,
    currency: 'coins',
    radius: 0.65,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Gemütlicher Naturast mit Glöckchen – Lieblingsplatz für Vögel.'
  },
  {
    id: 'pottedPlant',
    name: 'Katzenminze-Topf',
    category: 'furniture',
    topic: 'sun',
    icon: '🪴',
    price: 105,
    currency: 'coins',
    radius: 0.55,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Duftet herrlich! Hebt die Stimmung aller Tiere im Raum.'
  },
  {
    id: 'gardenSwing',
    name: 'Blumen-Sonnenliege',
    category: 'furniture',
    topic: 'sun',
    icon: '🌼',
    price: 360,
    currency: 'coins',
    radius: 0.9,
    allowedRooms: ['garden', 'loft', 'bedroom', 'atelier'],
    desc: 'Gemütliche Garten-Liege zum Sonnenbaden und Schmetterlinge beobachten.'
  },
  {
    id: 'royalPillow',
    name: 'Sternen-Samtkissen',
    category: 'furniture',
    topic: 'cushion',
    icon: '🌟',
    price: 6,
    currency: 'bells',
    radius: 0.9,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier'],
    desc: 'Edles Samtkissen mit Goldquasten – beschert süße Sternenträume.'
  },
  {
    id: 'cozyRug',
    name: 'Kuschel-Webteppich',
    category: 'furniture',
    topic: 'cushion',
    icon: '🧶',
    price: 90,
    currency: 'coins',
    radius: 0.95,
    walkable: true,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier'],
    desc: 'Flacher, begehbarer Teppich – darf auch über Laufwegen liegen & zählt nicht zum Möbel-Limit!'
  },
  {
    id: 'sunRug',
    name: 'Sonnen-Gartenmatte',
    category: 'furniture',
    topic: 'sun',
    icon: '🌻',
    price: 115,
    currency: 'coins',
    radius: 0.95,
    walkable: true,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Begehbare, sonnige Kuschelmatte für Wohnzimmer, Dachboden und Sonnengarten.'
  },
  // 8 dynamische Start-Möbel (beweg-, dreh-, raumwechsel- & kostenlos einlagerbar!)
  {
    id: 'plushCouch',
    name: 'Blaue Plüsch-Couch',
    category: 'furniture',
    starterItem: true,
    topic: 'couch',
    icon: '🛋️',
    price: 160,
    currency: 'coins',
    radius: 1.05,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier'],
    desc: 'Gemütliche blaue Plüsch-Couch mit weichen Sitzpolstern, Strickdecke und erhöhter Lehne für Katzen & Hunde.'
  },
  {
    id: 'bookshelf',
    name: 'Bücherregal',
    category: 'furniture',
    starterItem: true,
    topic: 'explore',
    icon: '📚',
    price: 140,
    currency: 'coins',
    radius: 0.58,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier'],
    desc: 'Hohes Holz-Bücherregal mit weicher Filz-Aussichtsfläche ganz oben für Katzen und Vögel.'
  },
  {
    id: 'floorLamp',
    name: 'Gemütliche Stehlampe',
    category: 'furniture',
    starterItem: true,
    topic: 'sun',
    icon: '💡',
    price: 90,
    currency: 'coins',
    radius: 0.30,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier'],
    desc: 'Warme Holz-Stehlampe mit cremefarbenem Lampenschirm – taucht abends jedes Zimmer in goldenes Licht.'
  },
  {
    id: 'livingRug',
    name: 'Wohnzimmer-Webteppich',
    category: 'furniture',
    starterItem: true,
    topic: 'cushion',
    icon: '🧶',
    price: 95,
    currency: 'coins',
    radius: 1.15,
    walkable: true,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier'],
    desc: 'Großer, flauschiger Webteppich mit Fransen – begehbar über Laufwegen und beliebt fürs Milchtritt-Treteln.'
  },
  {
    id: 'herbTable',
    name: 'Kräutertischchen',
    category: 'furniture',
    starterItem: true,
    topic: 'kitchen',
    icon: '🌿',
    price: 85,
    currency: 'coins',
    radius: 0.42,
    allowedRooms: ['kitchen', 'living', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Duftendes Holztischchen mit frischen Küchenkräutern – ideal als Sprungbrett für neugierige Katzen.'
  },
  {
    id: 'loftCushions',
    name: 'Kuschel-Kissenburg',
    category: 'furniture',
    starterItem: true,
    topic: 'cushion',
    icon: '🛋️',
    price: 130,
    currency: 'coins',
    radius: 0.68,
    allowedRooms: ['loft', 'living', 'bedroom', 'atelier'],
    desc: 'Fluffiger Kissenstapel auf gesteppter Filz-Unterlage – ein traumhafter Rückzugs- und Schlummerplatz.'
  },
  {
    id: 'loftTent',
    name: 'Kuschel-Tipi',
    category: 'furniture',
    starterItem: true,
    topic: 'loft',
    icon: '⛺',
    price: 150,
    currency: 'coins',
    radius: 0.75,
    allowedRooms: ['loft', 'living', 'bedroom', 'atelier', 'garden'],
    desc: 'Geborgenes Stoff-Tipi mit Lichterkette – beliebtes Geheimversteck bei Ruhebedürfnis und Gewitter.'
  },
  {
    id: 'loftMobile',
    name: 'Feder-Spielbogen',
    category: 'furniture',
    starterItem: true,
    topic: 'toy',
    icon: '🧶',
    price: 110,
    currency: 'coins',
    radius: 0.48,
    allowedRooms: ['loft', 'living', 'bedroom', 'atelier'],
    desc: 'Schwingender Spielbogen mit Federn und Wollknäuel – animiert Katzen, Hunde und Vögel zum Spielen.'
  },
  // 3 exklusive selbst gebastelte DIY-Souvenir-Möbel (nur über Bastel-Werkbank aus Ausflugs-Souvenirs!)
  {
    id: 'bakeryDisplay',
    name: 'Mini-Keks-Etagere',
    category: 'furniture',
    craftOnly: true,
    topic: 'bowl',
    icon: '🥐',
    price: 90,
    currency: 'coins',
    radius: 0.42,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier'],
    desc: 'Zweistöckige Holz-Etagere mit ofenfrischen Mini-Croissants fürs Wohnzimmer – exklusiv aus dem Knusper-Keks-Korb gebastelt!'
  },
  {
    id: 'bubbleFountain',
    name: 'Duft-Seifenblasen-Schale',
    category: 'furniture',
    craftOnly: true,
    topic: 'toy',
    icon: '🫧',
    price: 90,
    currency: 'coins',
    radius: 0.42,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier'],
    desc: 'Schillernde Pastell-Spa-Schale mit schwebenden Seifenblasen – exklusiv aus dem Duft-Seifenblasen-Set gebastelt!'
  },
  {
    id: 'mossTerrarium',
    name: 'Wald-Moos-Kugel',
    category: 'furniture',
    craftOnly: true,
    topic: 'sun',
    icon: '🌿',
    price: 90,
    currency: 'coins',
    radius: 0.42,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Gemütliche Glas-Kuppel mit Filz-Moos, Mini-Pilzen & warmen Glühwürmchen – exklusiv aus dem Wald-Schatz-Beutel gebastelt!'
  },
  // 3 exklusive Wald-Blockhaus-Möbel („Moosbach“-Chalet)
  {
    id: 'cabinHearthRug',
    name: 'Bärenfell-Webteppich',
    category: 'furniture',
    topic: 'nap',
    icon: '🪵',
    price: 110,
    currency: 'coins',
    radius: 0.5,
    walkable: true,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier'],
    desc: 'Warmer handgewebter Chalet-Teppich – ideal direkt vor dem Kamin!'
  },
  {
    id: 'pineTreeBed',
    name: 'Kiefernholz-Kuschelnest',
    category: 'furniture',
    topic: 'nap',
    icon: '🌲',
    price: 125,
    currency: 'coins',
    radius: 0.48,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Geschnitztes Baumstamm-Nest mit moosgrünem Filzkissen.'
  },
  {
    id: 'forestLanternStand',
    name: 'Wald-Laternen-Ständer',
    category: 'furniture',
    topic: 'cozy',
    icon: '🏮',
    price: 115,
    currency: 'coins',
    radius: 0.34,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Rustikale Holz-Laterne mit warmem Bernstein-Schein für gemütliche Abende.'
  },
  // 4 neue Küsten-Villa- & Strand-DIY-Möbel
  {
    id: 'coastalStripedRug',
    name: 'Küsten-Streifenteppich',
    category: 'furniture',
    topic: 'nap',
    icon: '🌊',
    price: 115,
    currency: 'coins',
    radius: 0.5,
    walkable: true,
    allowedRooms: ['living', 'loft', 'bedroom', 'atelier'],
    desc: 'Sonniger blau-weiß gestreifter Strand-Teppich – begehbar und wie frisch aus der Küsten-Villa!'
  },
  {
    id: 'shellCradleBed',
    name: 'Muschel-Kuschelbett',
    category: 'furniture',
    topic: 'nap',
    icon: '🐚',
    price: 135,
    currency: 'coins',
    radius: 0.48,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Perlmuttschimmernde Riesen-Muschel mit weichem Meeres-Kissen für süße Strand-Träume.'
  },
  {
    id: 'lighthouseLamp',
    name: 'Mini-Leuchtturm-Lampe',
    category: 'furniture',
    topic: 'cozy',
    icon: '🗼',
    price: 125,
    currency: 'coins',
    radius: 0.34,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Rot-weiß gestreifte Leuchtturm-Stehlampe mit warmem Küsten-Licht für gemütliche Abende.'
  },
  {
    id: 'shellWindChime',
    name: 'Muschel-Korallen-Ständer',
    category: 'furniture',
    craftOnly: true,
    topic: 'cozy',
    icon: '🐚',
    price: 95,
    currency: 'coins',
    radius: 0.42,
    allowedRooms: ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'],
    desc: 'Maritimer Holz-Ständer mit glitzernden Strand-Muscheln & Korallen – exklusiv aus der Strand-Muschel-Box gebastelt!'
  },
  // Tier-Accessoires (direkt in 3D tragbar!)
  {
    id: 'bandanaRed',
    name: 'Rotes Halstuch',
    category: 'accessory',
    icon: '🧣',
    price: 115,
    currency: 'coins',
    color: '#c9434b',
    desc: 'Klassisches kleines Abenteurer-Halstuch.'
  },
  {
    id: 'bandanaMint',
    name: 'Minzgrünes Halstuch',
    category: 'accessory',
    icon: '🎀',
    price: 125,
    currency: 'coins',
    color: '#5ca894',
    desc: 'Frisches Pastell-Halstuch für echte Naturfreunde.'
  },
  {
    id: 'flowerCrown',
    name: 'Gänseblümchen-Kranz',
    category: 'accessory',
    icon: '🌸',
    price: 260,
    currency: 'coins',
    color: '#f5c76b',
    desc: 'Handgeflochtener Blütenkranz für den Kopf.'
  },
  {
    id: 'miniCrown',
    name: 'Kleine Goldkrone',
    category: 'accessory',
    icon: '👑',
    price: 8,
    currency: 'bells',
    color: '#f4c542',
    desc: 'Für den unbestrittenen Chef des Hauses.'
  }
];

// Standard-Startmöbel im Haus
export const INITIAL_FURNITURE = [
  { uid: 'init-box', itemId: 'cardboardBox', room: 'living', x: -4.8, z: 0.9, rot: -0.25 },
  { uid: 'init-bed-1', itemId: 'plushBed', room: 'living', x: -7.9, z: 1.4, rot: 0.3 },
  { uid: 'init-scratch', itemId: 'scratchTower', room: 'loft', x: -6.85, z: -1.45, rot: 0.1 },
  { uid: 'init-plant', itemId: 'pottedPlant', room: 'living', x: -8.6, z: -2.0, rot: 0 },
  { uid: 'init-bed-dog', itemId: 'plushBed', room: 'kitchen', x: 4.5, z: 1.7, rot: -0.4 },
  { uid: 'init-garden-liege', itemId: 'gardenSwing', room: 'garden', x: 9.4, z: -1.95, rot: 0.25 },
  // 8 dynamische Start-Möbel (beweg-, dreh-, raumwechsel- & einlagerbar)
  { uid: 'init-couch', itemId: 'plushCouch', room: 'living', x: -6.7, z: -2.42, rot: 0 },
  { uid: 'init-bookshelf', itemId: 'bookshelf', room: 'living', x: -9.42, z: -1.15, rot: 0 },
  { uid: 'init-floor-lamp', itemId: 'floorLamp', room: 'living', x: -9.35, z: 0.55, rot: 0 },
  { uid: 'init-living-rug', itemId: 'livingRug', room: 'living', x: -5.5, z: 0.4, rot: 0 },
  { uid: 'init-herb-table', itemId: 'herbTable', room: 'kitchen', x: 0.2, z: -2.1, rot: 0 },
  { uid: 'init-loft-cushions', itemId: 'loftCushions', room: 'loft', x: -7.0, z: -1.35, rot: 0 },
  { uid: 'init-loft-tent', itemId: 'loftTent', room: 'loft', x: 3.15, z: -0.95, rot: 0 },
  { uid: 'init-loft-mobile', itemId: 'loftMobile', room: 'loft', x: -5.25, z: 0.55, rot: 0 }
];

// Start-Möbel beim allerersten Einzug ins Wald-Blockhaus „Moosbach“
// (Saubere Positionen weit weg von Treppe, Türen & dem Kamin bei (-5.3, -3.28))
export const FOREST_CABIN_STARTER_FURNITURE = [
  { uid: 'cabin-rug', itemId: 'cabinHearthRug', room: 'living', x: -5.5, z: 0.55, rot: 0 },
  { uid: 'cabin-couch', itemId: 'plushCouch', room: 'living', x: -7.1, z: -2.25, rot: 0.15 },
  { uid: 'cabin-bed', itemId: 'pineTreeBed', room: 'living', x: -8.3, z: 1.45, rot: 0.3 },
  { uid: 'cabin-lantern', itemId: 'forestLanternStand', room: 'living', x: -9.2, z: -0.9, rot: 0 },
  { uid: 'cabin-box', itemId: 'cardboardBox', room: 'living', x: -4.2, z: 1.2, rot: -0.25 },
  { uid: 'cabin-herb', itemId: 'herbTable', room: 'kitchen', x: 0.2, z: -2.1, rot: 0 },
  { uid: 'cabin-kitchen-bed', itemId: 'pineTreeBed', room: 'kitchen', x: 4.4, z: 1.65, rot: -0.3 },
  { uid: 'cabin-scratch', itemId: 'scratchTower', room: 'loft', x: -6.85, z: -1.45, rot: 0.1 },
  { uid: 'cabin-tent', itemId: 'loftTent', room: 'loft', x: 3.15, z: -0.95, rot: 0 },
  { uid: 'cabin-cushions', itemId: 'loftCushions', room: 'loft', x: -7.0, z: 1.25, rot: 0.15 },
  { uid: 'cabin-garden-liege', itemId: 'gardenSwing', room: 'garden', x: 9.4, z: -1.95, rot: 0.25 },
  { uid: 'cabin-garden-lantern', itemId: 'forestLanternStand', room: 'garden', x: 8.6, z: 1.5, rot: 0 }
];

// Start-Möbel beim allerersten Einzug in die Küsten-Villa „Leuchtturm-Blick“
// (12 kollisionsfreie maritime Starter-Möbel, weit weg von Treppe, Türen & Teich)
export const COASTAL_VILLA_STARTER_FURNITURE = [
  { uid: 'villa-rug', itemId: 'coastalStripedRug', room: 'living', x: -5.5, z: 0.55, rot: 0 },
  { uid: 'villa-couch', itemId: 'plushCouch', room: 'living', x: -7.1, z: -2.25, rot: 0.15 },
  { uid: 'villa-bed', itemId: 'shellCradleBed', room: 'living', x: -8.3, z: 1.45, rot: 0.3 },
  { uid: 'villa-lamp', itemId: 'lighthouseLamp', room: 'living', x: -9.2, z: -0.9, rot: 0 },
  { uid: 'villa-box', itemId: 'cardboardBox', room: 'living', x: -4.2, z: 1.2, rot: -0.25 },
  { uid: 'villa-herb', itemId: 'herbTable', room: 'kitchen', x: 0.2, z: -2.1, rot: 0 },
  { uid: 'villa-kitchen-bed', itemId: 'shellCradleBed', room: 'kitchen', x: 4.4, z: 1.65, rot: -0.3 },
  { uid: 'villa-scratch', itemId: 'scratchTower', room: 'loft', x: -6.85, z: -1.45, rot: 0.1 },
  { uid: 'villa-tent', itemId: 'loftTent', room: 'loft', x: 3.15, z: -0.95, rot: 0 },
  { uid: 'villa-cushions', itemId: 'loftCushions', room: 'loft', x: -7.0, z: 1.25, rot: 0.15 },
  { uid: 'villa-garden-liege', itemId: 'gardenSwing', room: 'garden', x: 9.4, z: -1.95, rot: 0.25 },
  { uid: 'villa-garden-lamp', itemId: 'lighthouseLamp', room: 'garden', x: 8.6, z: 1.5, rot: 0 }
];

// Charmante laufende Wünsche / Aufgaben (Quests) für ständige Belohnungen
export const QUEST_TEMPLATES = [
  {
    id: 'pet_purr',
    title: 'Streichle ein Tier, bis es schnurrt',
    icon: '💕',
    target: 3,
    rewardCoins: 11,
    rewardBells: 0,
    event: 'pet',
    hint: 'Wähle unten „🤚 Streicheln“ und fahre sanft über ein Tier, bis Herzchen & Schnurren erscheinen.'
  },
  {
    id: 'feed_pets',
    title: 'Fülle den Futternapf in der Küche',
    icon: '🍲',
    target: 1,
    rewardCoins: 10,
    rewardBells: 0,
    event: 'feed',
    hint: 'Klicke unten auf „🥣 Näpfe füllen“ oder direkt auf die Näpfe in der Küche, sobald Futter oder Wasser fehlt.'
  },
  {
    id: 'play_toy',
    title: 'Spiele mit Band, Ball oder Laser',
    icon: '🧶',
    target: 4,
    rewardCoins: 13,
    rewardBells: 0,
    event: 'play',
    hint: 'Wähle unten „🎀 Rotes Band“, „🎾 Hüpfball“ oder „🔴 Lichtpunkt“ und spiele aktiv mit deinen Tieren.'
  },
  {
    id: 'take_photo',
    title: 'Knipse ein Polaroid fürs Album',
    icon: '📸',
    target: 1,
    rewardCoins: 10,
    rewardBells: 0,
    event: 'photo',
    hint: 'Tippe oben rechts auf das Kamera-Symbol „📸“, um ein Erinnerungsfoto für dein Polaroid-Album zu knipsen.'
  },
  {
    id: 'give_treat',
    title: 'Wirf 2 knusprige Leckerlis',
    icon: '🍤',
    target: 2,
    rewardCoins: 11,
    rewardBells: 0,
    event: 'treat',
    hint: 'Wähle unten „🍤 Leckerli“ und tippe auf den Boden neben ein hungriges Tier, bis es das Leckerli aufknuspert.'
  },
  {
    id: 'visit_3d',
    title: 'Tauche in den 3D-Raum-Modus ein',
    icon: '🏠',
    target: 1,
    rewardCoins: 10,
    rewardBells: 0,
    event: 'enter3d',
    hint: 'Klicke oben auf einen Raum-Tab („🛋️ Wohnzimmer“, „🍲 Küche“, „🌿 Garten“ oder „✨ Dachboden“) oder doppelt auf ein Tier.'
  },
  {
    id: 'decorate',
    title: 'Stelle ein neues Möbelstück auf',
    icon: '🪑',
    target: 1,
    rewardCoins: 15,
    rewardBells: 0,
    event: 'decorate',
    hint: 'Öffne unten „🛋️ Einrichten“, wähle ein Möbelstück und tippe dann in den passenden Raum, um es aufzustellen.'
  },
  {
    id: 'adopt_friend',
    title: 'Adoptiere ein weiteres Haustier',
    icon: '🐾',
    target: 1,
    rewardCoins: 16,
    rewardBells: 1,
    event: 'adopt',
    hint: 'Öffne unten „🐾 Adoptieren“ und hole dir einen neuen tierischen Mitbewohner aus dem Tierheim.'
  },
  {
    id: 'clean_litter',
    title: 'Räume kurz das Haus / die Schätze auf',
    icon: '✨',
    target: 2,
    rewardCoins: 12,
    rewardBells: 0,
    event: 'collect',
    hint: 'Sammle funkelnde Garten-Schätze per Klick ein oder reinige das „🧹 Katzenklo“ in der Küche.'
  }
];

// 10 liebevolle Neko-Atsume-artige Sammel-Momente fürs Album-Sammelbuch
export const MOMENT_BADGES = [
  {
    id: 'cardboard_king',
    icon: '📦',
    name: 'Karton-König',
    desc: 'Wenn ich passe, sitze ich!',
    rewardCoins: 15,
    rewardBells: 0
  },
  {
    id: 'cat_arch',
    icon: '🐈',
    name: 'Großer Katzenbuckel',
    desc: 'Einen echten Katzenbuckel beobachtet',
    rewardCoins: 15,
    rewardBells: 0
  },
  {
    id: 'knead_master',
    icon: '🐾',
    name: 'Milchtritt-Meister',
    desc: 'Seliges Treteln mit Schnurren',
    rewardCoins: 15,
    rewardBells: 0
  },
  {
    id: 'belly_trust',
    icon: '💛',
    name: 'Bauch-Vertrauen',
    desc: 'Ein Tier hat dir vertrauensvoll den Bauch gezeigt',
    rewardCoins: 20,
    rewardBells: 1
  },
  {
    id: 'best_friends',
    icon: '👯',
    name: 'Echte Freundschaft',
    desc: 'Zwei Tiere beim Kuscheln oder gegenseitigen Putzen',
    rewardCoins: 20,
    rewardBells: 0
  },
  {
    id: 'tail_spin',
    icon: '🌀',
    name: 'Schwanz-Wirbelwind',
    desc: 'Übermütiges Im-Kreis-Wirbeln',
    rewardCoins: 14,
    rewardBells: 0
  },
  {
    id: 'garden_treasure',
    icon: '🪙',
    name: 'Schatzfinder',
    desc: 'Einen ausgebuddelten Garten-Schatz gesammelt',
    rewardCoins: 16,
    rewardBells: 0
  },
  {
    id: 'first_photo',
    icon: '📸',
    name: 'Erinnerungs-Sammler',
    desc: 'Erstes Polaroid-Foto geknipst',
    rewardCoins: 16,
    rewardBells: 0
  },
  {
    id: 'rainy_cozy',
    icon: '🌧️',
    name: 'Regen-Gemütlichkeit',
    desc: 'Tiere suchen bei Regen gemütlich drinnen Schutz',
    rewardCoins: 16,
    rewardBells: 0
  },
  {
    id: 'loft_pioneer',
    icon: '✨',
    name: 'Dachboden-Pionier',
    desc: 'Den Kuschel-Dachboden freigeschaltet',
    rewardCoins: 30,
    rewardBells: 1
  }
];

// Interaktive Spiel-Werkzeuge im Spiel-Modus
export const TOOLS = [
  { id: 'camera', name: 'Schauen', icon: '🧭', hint: 'Ziehen zum Bewegen, Mausrad zum Zoomen, über Tiere & Möbel fahren zum Entdecken!' },
  { id: 'pet', name: 'Streicheln', icon: '🤚', hint: 'Fahre sanft über ein Tier, um es zu kraulen!' },
  { id: 'ribbon', name: 'Rotes Band', icon: '🎀', hint: 'Ziehe das rote Band über den Boden – die Tiere jagen es!' },
  { id: 'ball', name: 'Hüpfball', icon: '🎾', hint: 'Tippe auf den Boden, um den Ball zu werfen!' },
  { id: 'treat', name: 'Leckerli', icon: '🍤', hint: 'Tippe irgendwohin, um ein Leckerli zu werfen!' },
  { id: 'laser', name: 'Lichtpunkt', icon: '🔴', hint: 'Bewege den Lichtpunkt über Boden, Teppich & Wände!' },
  { id: 'brush', name: 'Fellbürste', icon: '🪮', hint: 'Bürste dein Tier für extra Glanz & Wohlgefühl!' },
  { id: 'pickup', name: 'Hochnehmen', icon: '🫳', hint: 'Klicke ein Tier an, um es sanft am Kragen hochzunehmen und woanders abzusetzen!' }
];

// Herumtragbare 3D-Gegenstände, die Tiere im Maul transportieren, verschenken & ablegen können
export const CARRY_ITEMS = [
  {
    id: 'carry_wool',
    kind: 'woolBall',
    name: 'Wollknäuel',
    icon: '🧶',
    color: '#e6788e',
    room: 'living',
    x: -7.1,
    z: 1.65,
    favSpecies: ['cat', 'hamster']
  },
  {
    id: 'carry_mouse',
    kind: 'plushMouse',
    name: 'Plüschmaus',
    icon: '🐭',
    color: '#b8b2c4',
    room: 'living',
    x: -3.6,
    z: 1.95,
    favSpecies: ['cat', 'dog']
  },
  {
    id: 'carry_bone',
    kind: 'squeakBone',
    name: 'Quietsch-Knochen',
    icon: '🦴',
    color: '#f5ebd6',
    room: 'garden',
    x: 11.1,
    z: 0.45,
    favSpecies: ['dog', 'rabbit']
  },
  {
    id: 'carry_sock',
    kind: 'cozySock',
    name: 'Gemopste Kuschelsocke',
    icon: '🧦',
    color: '#7eb2d6',
    room: 'kitchen',
    x: 1.85,
    z: 1.75,
    favSpecies: ['dog', 'cat', 'rabbit']
  }
];

// Haus-Stufen & Fortschrittspfad für spürbare Motivation & klare nächste Ziele
export const HOUSE_LEVELS = [
  { level: 1, xp: 0, title: 'Gemütlicher Einzug', icon: '🏡', rewardHint: 'Wohnzimmer & Küche (105 🪙), erste Wünsche & 2 Jukebox-Stücke' },
  { level: 2, xp: 120, title: 'Pfoten-Freund', icon: '🐾', rewardHint: 'Sonnengarten (260 🪙), 2. Tier adoptieren (ab 260 🪙) & Garten-Walzer' },
  { level: 3, xp: 320, title: 'Haus-Flüsterer', icon: '💛', rewardHint: 'Kuschel-Dachboden (650 🪙) & erste Smart-Helfer-Maschinen St. 1!' },
  { level: 4, xp: 620, title: 'Wusel-Architekt', icon: '🛋️', rewardHint: 'Traum-Schlafzimmer (1.100 🪙), Wellness-Bar & Smart-Helfer St. 2!' },
  { level: 5, xp: 1050, title: '2.-Stock-Entdecker', icon: '🛏️', rewardHint: 'Wintergarten-Atelier (1.650 🪙), Smart-Helfer St. 3 & Socken-Schrank!' },
  { level: 6, xp: 1650, title: 'Seifenblasen-Meister', icon: '🫧', rewardHint: 'Baumhaus-Pavillon (520 🪙), Teleskop & Luxus-Upgrades' },
  { level: 7, xp: 2450, title: 'Großes Tierparadies', icon: '🌟', rewardHint: 'Alle 8 Musikstücke, große Tierfamilie & 3-Etagen-Traumhaus!' }
];

// 6 freischaltbare & 3-stufig upgradebare Haus-Helfer-Maschinen für Routine-Aufgaben & Fortschritt
export const SMART_MACHINES = [
  {
    id: 'autoFeeder',
    name: 'Automatischer Futter- & Trinkbrunnen',
    shortName: 'Futterspender',
    icon: '🍽️',
    room: 'kitchen',
    x: 2.3,
    z: -2.0,
    minHouseLevel: 3,
    desc: 'Füllt Futter- und Wassernapf automatisch nach – nie wieder hungrige Blicke vor leeren Schüsseln!',
    tiers: [
      { level: 1, minHouseLevel: 3, name: 'Basis-Spender', costCoins: 550, costBells: 0, perk: 'Füllt Näpfe automatisch bei < 45 % auf' },
      { level: 2, minHouseLevel: 4, name: 'Gourmet-Brunnen', costCoins: 980, costBells: 2, perk: 'Hält Näpfe ≥ 75 % & sättigt 20 % länger' },
      { level: 3, minHouseLevel: 5, name: 'Smart-Chef-Station', costCoins: 1600, costBells: 4, perk: 'Immer frisch (≥ 90 %), kaum Krümel-Chaos & extra Freude' }
    ]
  },
  {
    id: 'selfCleanLitter',
    name: 'Super-Kastenkistl „CleanBox Pro“',
    shortName: 'Super-Kastenkistl',
    icon: '🚽',
    room: 'kitchen',
    x: 5.1,
    z: -2.05,
    minHouseLevel: 3,
    desc: 'Verwandelt das Katzenklo in ein selbstreinigendes Smart-Kistl mit Aktivkohle- & Lavendel-Frische.',
    tiers: [
      { level: 1, minHouseLevel: 3, name: 'Auto-Rechen', costCoins: 620, costBells: 0, perk: 'Reinigt sich ab 45 % Schmutz ganz von selbst' },
      { level: 2, minHouseLevel: 4, name: 'Aktivkohle-Kuppel', costCoins: 1080, costBells: 2, perk: 'Immer < 20 % Schmutz – keine Müffel-Wolken mehr' },
      { level: 3, minHouseLevel: 5, name: 'Spa-Kastenkistl', costCoins: 1750, costBells: 4, perk: 'Sofortige Reinigung + Lavendel-Entspannung für Katzen' }
    ]
  },
  {
    id: 'roboVac',
    name: 'Saug- & Wischroboter „Brummi“',
    shortName: 'Saugroboter Brummi',
    icon: '🤖',
    room: 'kitchen',
    x: 1.15,
    z: 0.65,
    minHouseLevel: 3,
    desc: 'Fährt selbstständig durch Wohnzimmer & Küche, saugt Krümel & wischt Matschpfoten – und Katzen lieben es, auf ihm mitzufahren!',
    tiers: [
      { level: 1, minHouseLevel: 3, name: 'Küchen-Sauger', costCoins: 700, costBells: 1, perk: 'Patrouilliert in der Küche & saugt Krümel/Matsch auf' },
      { level: 2, minHouseLevel: 4, name: 'Turbo-Wischmopp', costCoins: 1220, costBells: 3, perk: 'Reinigt Wohnzimmer & Küche 60 % schneller (+2 🪙 Bonus)' },
      { level: 3, minHouseLevel: 5, name: 'Katzen-Taxi Deluxe', costCoins: 2000, costBells: 5, perk: 'Flüsterleise, blitzschnell & Lieblings-Taxi für Katzen!' }
    ]
  },
  {
    id: 'groomingArch',
    name: 'Wellness-Bürstenbogen „Flausch-Spa“',
    shortName: 'Bürstenbogen',
    icon: '🪮',
    room: 'living',
    x: -8.15,
    z: 0.95,
    minHouseLevel: 3,
    desc: 'Tiere mit zerzaustem Fell schlendern selbst durch den weichen Bürstenbogen und schnurren sich ihr Fell wieder glänzend!',
    tiers: [
      { level: 1, minHouseLevel: 3, name: 'Kuschel-Borsten', costCoins: 650, costBells: 1, perk: 'Tiere bürsten sich selbstständig ab < 55 % Fellpflege' },
      { level: 2, minHouseLevel: 4, name: 'Glanz-Massage', costCoins: 1140, costBells: 2, perk: 'Doppelt so effektive Fellpflege + sanfte Entspannung' },
      { level: 3, minHouseLevel: 5, name: 'Aroma-Wellness-Bogen', costCoins: 1850, costBells: 4, perk: 'Dauerhaft glänzendes Fell & extra Freude bei jedem Durchgang' }
    ]
  },
  {
    id: 'autoBallLauncher',
    name: 'Garten-Ballwerfer „Wurf-O-Mat“',
    shortName: 'Ballwerfer',
    icon: '🎾',
    room: 'garden',
    x: 8.65,
    z: -1.15,
    minHouseLevel: 3,
    desc: 'Schießt im Sonnengarten automatisch Spielbälle für Hunde & flitzige Tiere – endlose Apportier- & Spielrunden!',
    tiers: [
      { level: 1, minHouseLevel: 3, name: 'Wiesen-Werfer', costCoins: 750, costBells: 1, perk: 'Startet automatisch Ballrunden für spiellustige Gartentiere' },
      { level: 2, minHouseLevel: 4, name: 'Doppel-Turbo', costCoins: 1320, costBells: 3, perk: 'Häufigere Würfe + extra Spiellust & +2 🪙 Apportier-Bonus' },
      { level: 3, minHouseLevel: 5, name: 'Konfetti-Champion', costCoins: 2150, costBells: 5, perk: 'Hält Gartentiere rundum ausgelastet & top-gelaunt!' }
    ]
  },
  {
    id: 'wellnessStation',
    name: 'Kräuter- & Vitamin-Wellnessbar',
    shortName: 'Wellness-Bar',
    icon: '🩺',
    room: 'kitchen',
    x: 5.15,
    z: -1.35,
    minHouseLevel: 4,
    desc: 'Verströmt warmes Kräuter-Aroma und stärkt die Abwehrkräfte aller Mitbewohner im Haus!',
    tiers: [
      { level: 1, minHouseLevel: 4, name: 'Kräuter-Diffusor', costCoins: 850, costBells: 2, perk: 'Regeneriert Abwehrkräfte aller Tiere sanft im Alltag' },
      { level: 2, minHouseLevel: 5, name: 'Vitamin-Quelle', costCoins: 1450, costBells: 3, perk: 'Halbiert Erkältungs- & Bauchgrummeln-Risiko spürbar' },
      { level: 3, minHouseLevel: 6, name: 'Dr.-Sonnenschein-Aura', costCoins: 2400, costBells: 6, perk: 'Maximale Vitalität & heilt leichte Wehwehchen sanft von selbst' }
    ]
  }
];

// 6 lernbare Tricks für das interaktive Trick-Training & die Nachbarschafts-Talent-Show
export const TRICKS = [
  {
    id: 'sit',
    name: 'Brav Sitz!',
    icon: '🐾',
    animState: 'trickSit',
    difficulty: 1,
    minBond: 1,
    rewardCoins: 6,
    desc: 'Setzt sich blitzschnell aufrecht hin und strahlt voller Stolz.',
    speciesNote: 'Alle Tierarten meistern diesen Grund-Trick besonders schnell.'
  },
  {
    id: 'paw',
    name: 'Pfötchen geben',
    icon: '🤝',
    animState: 'trickPaw',
    difficulty: 1,
    minBond: 1,
    rewardCoins: 7,
    desc: 'Hebt galant das Vorderpfötchen zum freundlichen Gruß.',
    speciesNote: 'Hunde & Katzen lieben diesen Charme-Trick!'
  },
  {
    id: 'spin',
    name: 'Wirbel-Dreher',
    icon: '🌀',
    animState: 'trickSpin',
    difficulty: 2,
    minBond: 2,
    rewardCoins: 9,
    desc: 'Dreht eine schwungvolle 360°-Pirouette voller Lebensfreude.',
    speciesNote: 'Besonders beliebt bei Zaungästen und im Fotomodus!'
  },
  {
    id: 'bow',
    name: 'Künstler-Verbeugung',
    icon: '🎩',
    animState: 'trickBow',
    difficulty: 2,
    minBond: 2,
    rewardCoins: 10,
    desc: 'Macht eine tiefe, elegante Theater-Verbeugung wie ein echter Star.',
    speciesNote: 'Bringt besonders viele Punkte in der Talent-Show!'
  },
  {
    id: 'jump',
    name: 'Sternen-Sprung',
    icon: '⭐',
    animState: 'trickJump',
    difficulty: 3,
    minBond: 3,
    rewardCoins: 12,
    desc: 'Springt federleicht hoch in die Luft mit akrobatischem Schwung.',
    speciesNote: 'Spektakulär für Katzen, Kaninchen, Vögel & sportliche Hunde!'
  },
  {
    id: 'roll',
    name: 'Kuller-Rolle',
    icon: '🎪',
    animState: 'trickRoll',
    difficulty: 3,
    minBond: 3,
    rewardCoins: 14,
    desc: 'Kullert sich fröhlich einmal komplett über den kuscheligen Rücken!',
    speciesNote: 'Der Königs-Trick für 5-Sterne-Siege bei der Talent-Show!'
  }
];

// Tier-zu-Tier-Beziehungsstufen (persistente Freundschaften)
export const RELATIONSHIP_TIERS = [
  { min: 0, id: 'strangers', label: 'Kennenlernen', icon: '👋', color: '#9c8a79' },
  { min: 20, id: 'acquaintances', label: 'Bekannte', icon: '🙂', color: '#6b95b5' },
  { min: 45, id: 'playmates', label: 'Spielkameraden', icon: '🧶', color: '#69a671' },
  { min: 72, id: 'bestFriends', label: 'Beste Freunde', icon: '💛', color: '#e2a03f' },
  { min: 92, id: 'inseparable', label: 'Unzertrennlich', icon: '💕', color: '#df6b8a' }
];

// 21 sammelbare Entdecker-Sticker für das Wusel-Stickeralbum
export const STICKERS = [
  { id: 'first_trick', category: 'tricks', icon: '🎓', title: 'Erster Trick-Star', hint: 'Bringe einem Tier seinen ersten Trick bei.', rewardCoins: 12, rewardBells: 0 },
  { id: 'trick_master', category: 'tricks', icon: '🌟', title: 'Zirkus-Direktor', hint: 'Meistere einen Trick auf Stufe 3 oder lerne 4 Tricks.', rewardCoins: 20, rewardBells: 1 },
  { id: 'talent_winner', category: 'tricks', icon: '🏆', title: 'Show-Liebling', hint: 'Gewinne mind. 3 Sterne in der Nachbarschafts-Talent-Show.', rewardCoins: 22, rewardBells: 1 },
  { id: 'best_friends', category: 'social', icon: '💕', title: 'Beste Freunde', hint: 'Zwei deiner Tiere erreichen die Stufe „Beste Freunde“.', rewardCoins: 18, rewardBells: 1 },
  { id: 'cuddle_nap', category: 'social', icon: '😴', title: 'Kuschel-Duo', hint: 'Erlebe zwei befreundete Tiere beim gemeinsamen Kuscheln oder Putzen.', rewardCoins: 14, rewardBells: 0 },
  { id: 'fence_darling', category: 'social', icon: '🥰', title: 'Zaun-Liebling', hint: 'Ein Tier lässt sich von einem Nachbarschafts-Gast am Zaun streicheln.', rewardCoins: 12, rewardBells: 0 },
  { id: 'brummi_taxi', category: 'house', icon: '🚕', title: 'Brummi-Taxi-Kapitän', hint: 'Eine Katze dreht eine Runde auf Saugroboter „Brummi“.', rewardCoins: 18, rewardBells: 1 },
  { id: 'smart_home', category: 'house', icon: '🤖', title: 'Smart-Home-Profi', hint: 'Schalte 3 verschiedene Smart-Helfer-Maschinen frei.', rewardCoins: 22, rewardBells: 1 },
  { id: 'canopy_napper', category: 'house', icon: '🛏️', title: 'Himmelbett-Träumer', hint: 'Ein Tier schlummert oder landet auf dem Traum-Himmelbett im 2. OG.', rewardCoins: 16, rewardBells: 0 },
  { id: 'bubble_hunter', category: 'house', icon: '🫧', title: 'Seifenblasen-Zauber', hint: 'Starte die magische Seifenblasen-Maschine im Wintergarten-Atelier.', rewardCoins: 16, rewardBells: 0 },
  { id: 'all_floors', category: 'house', icon: '🏡', title: '3-Etagen-Palast', hint: 'Schalte Dachboden, Traum-Schlafzimmer und Atelier frei.', rewardCoins: 24, rewardBells: 2 },
  { id: 'dr_sonnenschein', category: 'care', icon: '🩺', title: 'Gesundheits-Held', hint: 'Lasse ein Tier bei Dr. Sonnenschein impfen oder behandeln.', rewardCoins: 14, rewardBells: 0 },
  { id: 'master_manners', category: 'care', icon: '🎩', title: 'Vorbildliche Manieren', hint: 'Ermahne sanft bei Unfug oder erreiche 85 % Manieren bei einem Tier.', rewardCoins: 14, rewardBells: 0 },
  { id: 'scruff_pilot', category: 'care', icon: '🫳', title: 'Sanfter Schwebeflug', hint: 'Hebe ein Tier hoch und setze es auf einem Möbelstück ab.', rewardCoins: 12, rewardBells: 0 },
  { id: 'storm_brave', category: 'world', icon: '⚡', title: 'Gewitter-Erlebnis', hint: 'Erlebe ein echtes Gewitter mit deinen Tieren.', rewardCoins: 14, rewardBells: 0 },
  { id: 'four_seasons', category: 'world', icon: '🌸', title: 'Jahreszeiten-Sammler', hint: 'Erlebe alle 4 Jahreszeiten (Frühling, Sommer, Herbst, Winter).', rewardCoins: 20, rewardBells: 1 },
  { id: 'mystery_parcel', category: 'world', icon: '📦', title: 'Überraschungs-Post', hint: 'Öffne ein geheimnisvolles Paket vor deiner Haustür.', rewardCoins: 15, rewardBells: 0 },
  { id: 'shooting_star', category: 'world', icon: '🌠', title: 'Sternschnuppen-Wunsch', hint: 'Wünsche dir etwas während eines Sternschnuppen-Schauers!', rewardCoins: 18, rewardBells: 1 },
  { id: 'bakery_buddy', category: 'world', icon: '🥐', title: 'Kleine Bäcker-Pfote', hint: 'Deinen ersten gemeinsamen Ausflug in die Bäckerei Krümel erlebt!', rewardCoins: 20, rewardBells: 0 },
  { id: 'salon_star', category: 'world', icon: '✂️', title: 'Salon-Star', hint: 'Einen fröhlichen Wohlfühl-Besuch im Pfoten-Salon „Locke & Glanz“ erlebt!', rewardCoins: 24, rewardBells: 0 },
  { id: 'forest_explorer', category: 'world', icon: '🌲', title: 'Wald-Entdecker', hint: 'Gemeinsam den geheimnisvollen Flüsterwald & Bachlauf erkundet!', rewardCoins: 26, rewardBells: 0 },
  { id: 'cabin_mover', category: 'world', icon: '🚚', title: 'Traumhaus-Umzug', hint: 'Ins gemütliche Wald-Blockhaus „Moosbach“ eingezogen!', rewardCoins: 35, rewardBells: 1 },
  { id: 'beach_buddy', category: 'world', icon: '🏖️', title: 'Strand-Pirat', hint: 'Einen sonnigen Ausflug an den Sonnen-Strand & Eis-Steg erlebt!', rewardCoins: 28, rewardBells: 0 },
  { id: 'coastal_dreamer', category: 'world', icon: '🌊', title: 'Küsten-Traum', hint: 'In die sonnige Küsten-Villa „Leuchtturm-Blick“ eingezogen!', rewardCoins: 45, rewardBells: 1 },
  { id: 'friendly_guest', category: 'world', icon: '🤝', title: 'Herzens-Gast', hint: 'Mit deinem Begleit-Tier ein Freundeshaus besucht & Spuren hinterlassen!', rewardCoins: 30, rewardBells: 1 }
];

// 4 dynamische Überraschungs-Events im Haus & Garten
export const HOUSE_EVENTS = {
  mysteryParcel: {
    id: 'mysteryParcel',
    icon: '📦',
    title: 'Geheimnisvolles Paket vor der Tür!',
    desc: 'Am Briefkasten wartet ein bunt verschnürtes Überraschungs-Paket auf dich!',
    ctaLabel: 'Paket öffnen',
    durationSec: 75
  },
  goldenButterflies: {
    id: 'goldenButterflies',
    icon: '🦋',
    title: 'Goldener Schmetterlings-Schwarm!',
    desc: 'Seltene goldene Glücks-Schmetterlinge tanzen im Sonnengarten – deine Tiere sind begeistert!',
    ctaLabel: 'Zum Garten',
    durationSec: 55
  },
  fenceFestival: {
    id: 'fenceFestival',
    icon: '🎵',
    title: 'Nachbarschafts-Zaunfest!',
    desc: 'Freunde aus dem Viertel applaudieren am Zaun – perfekte Zeit für Tricks & Extra-Taler!',
    ctaLabel: 'Bonus einsammeln',
    durationSec: 60
  },
  shootingStars: {
    id: 'shootingStars',
    icon: '🌠',
    title: 'Sternschnuppen-Schauer!',
    desc: 'Goldene Sternschnuppen ziehen über das Tal – mach schnell deinen Glücks-Wunsch!',
    ctaLabel: '✨ Wunsch erfüllen!',
    durationSec: 50
  }
};

// 3 wählbare Herzens-Starttiere für die Einzugs-Story (3 verschiedene Arten!)
export const STARTER_CHOICES = [
  {
    id: 'momo',
    name: 'Momo',
    species: 'cat',
    tagline: 'Verschmuste Kletter-Katze',
    perk: 'Liebt Kartons, hohe Regale & schnurrt besonders schnell.',
    coat: '#e69b54',
    secondary: '#fff2dc',
    stripe: '#a65d28',
    eyeColor: '#2f4b32',
    earInner: '#f0a69d',
    quirks: ['boxLover', 'cuddleBug'],
    accessory: 'bandanaRed',
    bio: 'Warmherzige rote Schmusekatze mit weichem Schnurrmotor und großer Liebe für Kartons.'
  },
  {
    id: 'fiete',
    name: 'Fiete',
    species: 'dog',
    tagline: 'Treuer Ball-Apportierer',
    perk: 'Folgt dir fröhlich durchs Haus, bringt Bälle zurück & wedelt wie ein Propeller.',
    coat: '#8c5a37',
    secondary: '#d9b589',
    stripe: '#59361d',
    eyeColor: '#2d1c12',
    earInner: '#c88b7a',
    quirks: ['playful', 'loyal'],
    accessory: 'bandanaRed',
    bio: 'Gutgelaunter kleiner Dackel-Mix mit großen Schlappohren und einem Herzen aus Gold.'
  },
  {
    id: 'krümel',
    name: 'Krümel',
    species: 'rabbit',
    tagline: 'Fluffiges Binky-Kaninchen',
    perk: 'Macht fröhliche Freudensprünge und buddelt im Garten gern nach Talern.',
    coat: '#b88b68',
    secondary: '#ebd7c3',
    stripe: '#7d593e',
    eyeColor: '#33221a',
    earInner: '#e3a8a1',
    quirks: ['treasureDigger', 'explorer'],
    accessory: null,
    bio: 'Neugieriges Widderkaninchen mit kuscheligen Schlappohren und goldenem Entdecker-Näschen.'
  }
];

// 5 geführte, kurzweilige Onboarding-Schritte für Kapitel 1 („Dein Einzug“)
export const ONBOARDING_STEPS = [
  {
    id: 'stroke_pet',
    step: 1,
    icon: '🖐️',
    title: 'Sag Hallo & streichle dein Tier!',
    hint: 'Wähle 🖐️ Streicheln und streiche sanft über deinen neuen Mitbewohner.',
    actionLabel: 'Zum Wohnzimmer',
    actionType: 'focusStarter',
    rewardCoins: 15,
    rewardBells: 0
  },
  {
    id: 'play_ball',
    step: 2,
    icon: '🎾',
    title: 'Wirf eine Runde Hüpfball!',
    hint: 'Wähle 🎾 Hüpfball unten in der Leiste und tippe irgendwo ins Wohnzimmer.',
    actionLabel: 'Hüpfball wählen',
    actionType: 'selectBall',
    rewardCoins: 18,
    rewardBells: 0
  },
  {
    id: 'unlock_kitchen',
    step: 3,
    icon: '🍲',
    title: 'Öffne die Küche & Futterbar!',
    hint: 'Spare bis 105 🪙 (durch Kraulen, Spielen & Wünsche) und klicke auf 🔒 Küche (105 🪙) oben oder die Holztür rechts.',
    actionLabel: 'Küche öffnen (105 🪙)',
    actionType: 'unlockKitchen',
    rewardCoins: 15,
    rewardBells: 0
  },
  {
    id: 'first_care_or_trick',
    step: 4,
    icon: '🎓',
    title: 'Leckerli werfen oder 1. Trick üben!',
    hint: 'Wirf ein 🍤 Leckerli in der Küche ODER öffne 🐱 Tiere → 🎓 Tricks für das 3-Takt-Minispiel!',
    actionLabel: 'Trick-Schule öffnen',
    actionType: 'openTricks',
    rewardCoins: 17,
    rewardBells: 0
  },
  {
    id: 'unlock_garden',
    step: 5,
    icon: '🌿',
    title: 'Öffne die Tür zum Sonnengarten!',
    hint: 'Erreiche Hausstufe 2 & sammle 260 🪙 mit Pflege, Wünschen & Tricks, dann klicke auf 🔒 Garten (260 🪙) oder die Gartentür!',
    actionLabel: 'Garten öffnen (260 🪙)',
    actionType: 'unlockGarden',
    rewardCoins: 20,
    rewardBells: 1
  }
];

// 6 große Story-Kapitel von Minute 0 bis zum 3-Etagen-Tierparadies
export const STORY_CHAPTERS = [
  {
    id: 'ch1_move_in',
    num: 1,
    icon: '🏡',
    title: 'Kapitel 1 · Der Einzug',
    subtitle: 'Wohnzimmer, Küche & Gartentür öffnen',
    rewardCoins: 35,
    rewardBells: 1,
    goalSummary: 'Schließe das Einzugs-Onboarding ab & öffne Küche + Sonnengarten.'
  },
  {
    id: 'ch2_new_friends',
    num: 2,
    icon: '🐾',
    title: 'Kapitel 2 · Neue Freunde & Gartenleben',
    subtitle: '2. Tier adoptieren, pflegen & Musik entdecken',
    rewardCoins: 50,
    rewardBells: 1,
    goalSummary: 'Adoptiere ein 2. Tier, erledige 1 Wusel-Wunsch & besuche Dr. Sonnenschein.'
  },
  {
    id: 'ch3_loft_adventure',
    num: 3,
    icon: '✨',
    title: 'Kapitel 3 · Hoch hinaus in den Dachboden',
    subtitle: '1. Stock ausbauen, 1. Helfer-Maschine & Talent-Show',
    rewardCoins: 75,
    rewardBells: 1,
    goalSummary: 'Schalte den ✨ Dachboden frei, baue 1 Smart-Helfer & tritt bei der Talent-Show auf.'
  },
  {
    id: 'ch4_dream_floor',
    num: 4,
    icon: '🛏️',
    title: 'Kapitel 4 · Das Traum-Schlafzimmer',
    subtitle: '2. Stock eröffnen, Sticker sammeln & 2 Helfer ausbauen',
    rewardCoins: 95,
    rewardBells: 2,
    goalSummary: 'Schalte das 🛏️ Traum-Schlafzimmer frei, sammle 5 Sticker & nutze 2 Smart-Helfer.'
  },
  {
    id: 'ch5_bubble_atelier',
    num: 5,
    icon: '🫧',
    title: 'Kapitel 5 · Magisches Seifenblasen-Atelier',
    subtitle: 'Glas-Wintergarten, Seifenblasen & Baumhaus-Pavillon',
    rewardCoins: 120,
    rewardBells: 2,
    goalSummary: 'Schalte das 🫧 Atelier frei & starte die Seifenblasen-Maschine oder den Teich-Pavillon.'
  },
  {
    id: 'ch6_paradise',
    num: 6,
    icon: '🌟',
    title: 'Kapitel 6 · Großes Tierparadies',
    subtitle: 'Meister-Zuhause mit 3 Etagen, Musik & besten Freunden',
    rewardCoins: 160,
    rewardBells: 3,
    goalSummary: 'Erreiche 4+ Tiere, 3★+ Talent-Show & sammle 10+ Entdecker-Sticker!'
  }
];

// 8 freischaltbare, prozedural komponierte Haus-Jukebox-Musikstücke
export const MUSIC_TRACKS = [
  {
    id: 'pfoten_morgen',
    title: 'Pfoten-Morgen',
    icon: '☀️',
    genre: 'Akustik-Folk · Kalimba & Flöte',
    bpm: 98,
    timeSig: '4/4',
    mood: 'playful',
    vibe: 'Heller Morgenstart mit gezupfter Gitarre, Kalimba & fröhlicher Flöten-Melodie.',
    unlockHint: 'Von Anfang an in deiner Haus-Jukebox',
    unlockRule: { type: 'starter' },
    accent: '#f4b545'
  },
  {
    id: 'kuechen_bossa',
    title: 'Küchen-Bossa',
    icon: '☕',
    genre: 'Sonniger Bossa Nova',
    bpm: 108,
    timeSig: '4/4',
    mood: 'playful',
    vibe: 'Entspannter Nylon-Gitarren-Groove, sanfter Bossa-Bass & luftiges E-Piano.',
    unlockHint: 'Von Anfang an in deiner Haus-Jukebox',
    unlockRule: { type: 'starter' },
    accent: '#e88b4c'
  },
  {
    id: 'garten_walzer',
    title: 'Garten-Walzer',
    icon: '🌸',
    genre: '3/4-Walzer · Akkordeon & Streicher',
    bpm: 114,
    timeSig: '3/4',
    mood: 'cozy',
    vibe: 'Verträumter Ghibli-Walzer mit Pizzicato-Streichern, warmem Akkordeon & Celesta.',
    unlockHint: 'Erledige 1 Wusel-Wunsch (Aufgabe)',
    unlockRule: { type: 'quests', target: 1 },
    accent: '#e57ea5'
  },
  {
    id: 'samtpfoten_lofi',
    title: 'Samtpfoten Lo-Fi',
    icon: '🌇',
    genre: 'Chillhop · Lo-Fi Jazz Beats',
    bpm: 82,
    timeSig: '4/4',
    mood: 'cozy',
    vibe: 'Samtige Jazz7-Rhodes-Akkorde, sanfter Boom-Bap-Beat & warmer Sub-Bass.',
    unlockHint: 'Erreiche Bindungs-Level 2 bei einem Tier',
    unlockRule: { type: 'bondLevel', target: 2 },
    accent: '#c47b5a'
  },
  {
    id: 'wusel_swing',
    title: 'Wusel-Swing',
    icon: '🎷',
    genre: 'Verspielter Swing & Ragtime',
    bpm: 124,
    timeSig: '4/4',
    mood: 'playful',
    vibe: 'Flotter Walking-Bass, Swing-Besen & freche Klarinetten-Marimba-Melodie.',
    unlockHint: 'Adoptiere ein weiteres Haustier (4 Tiere im Haus)',
    unlockRule: { type: 'pets', target: 4 },
    accent: '#59a67d'
  },
  {
    id: 'regen_cafe',
    title: 'Regen-Café',
    icon: '🌧️',
    genre: 'Jazz-Piano Ballade',
    bpm: 76,
    timeSig: '4/4',
    mood: 'calm',
    vibe: 'Warmes gedämpftes Felt-Piano, gezupfter Kontrabass & feine Jazz-Besen.',
    unlockHint: 'Stelle 2 neue Möbelstücke auf (mind. 8 Möbel)',
    unlockRule: { type: 'furniture', target: 8 },
    accent: '#6395b8'
  },
  {
    id: 'dachboden_traum',
    title: 'Dachboden-Traum',
    icon: '✨',
    genre: 'Spieluhr-Fantasie · Harfe & Cello',
    bpm: 88,
    timeSig: '3/4',
    mood: 'dreamy',
    vibe: 'Magische Spieluhr-Melodie über samtigem Cello-Teppich und glitzernder Harfe.',
    unlockHint: 'Schalte den Dachboden frei ODER besuche Dr. Sonnenschein',
    unlockRule: { type: 'loftOrVet', target: 1 },
    accent: '#8f78c9'
  },
  {
    id: 'sternen_groove',
    title: 'Sternen-Groove',
    icon: '🌙',
    genre: 'Dream-Synth · Cozy Funk',
    bpm: 102,
    timeSig: '4/4',
    mood: 'playful',
    vibe: 'Warmer Analog-Synth, funkiger Bass-Groove & schimmernde Sternen-Arpeggios.',
    unlockHint: 'Sammle 3 Besondere Momente im Album ODER 5 Tiere im Haus',
    unlockRule: { type: 'momentsOrPets', targetMoments: 3, targetPets: 5 },
    accent: '#5b72bd'
  }
];

// 8 echte 3D-Tier-Accessoires zum Sammeln & Anziehen
export const PET_ACCESSORIES = [
  {
    id: 'bow',
    name: 'Rosa Schleife',
    icon: '🎀',
    price: 95,
    currency: 'coins',
    minHouseLevel: 1,
    color: 0xf27ca3,
    desc: 'Zuckersüße rosa Schleife, die charmant zwischen den Ohren sitzt.'
  },
  {
    id: 'scarf',
    name: 'Kuschel-Schal',
    icon: '🧣',
    price: 120,
    currency: 'coins',
    minHouseLevel: 1,
    color: 0xe85d52,
    desc: 'Weicher roter Strickschal für gemütliche Spaziergänge im Garten.'
  },
  {
    id: 'flowerCrown',
    name: 'Blütenkranz',
    icon: '🌸',
    price: 155,
    currency: 'coins',
    minHouseLevel: 1,
    color: 0xf7b2d9,
    desc: 'Handgeflochtener Frühlingskranz aus zarten Pastellblüten.'
  },
  {
    id: 'sunglasses',
    name: 'Coole Brille',
    icon: '🕶️',
    price: 185,
    currency: 'coins',
    minHouseLevel: 2,
    color: 0x222634,
    desc: 'Lässige Sonnenbrille für echte Garten- & Laufsteg-Stars!'
  },
  {
    id: 'partyHat',
    name: 'Party-Hut',
    icon: '🎉',
    price: 215,
    currency: 'coins',
    minHouseLevel: 2,
    color: 0xff9f43,
    desc: 'Bunter Feier-Hut mit Bommel – perfekt für Geburtstage & Talent-Shows.'
  },
  {
    id: 'crown',
    name: 'Goldkrone',
    icon: '👑',
    price: 275,
    currency: 'coins',
    minHouseLevel: 3,
    color: 0xf6c945,
    desc: 'Funkelnde kleine Goldkrone für den unbestrittenen Liebling des Hauses.'
  },
  {
    id: 'wizardHat',
    name: 'Zauberhut',
    icon: '🧙',
    price: 320,
    currency: 'coins',
    minHouseLevel: 3,
    color: 0x5b4bc4,
    desc: 'Magischer Sternen-Zauberhut für geheimnisvolle Schnurr-Abenteuer.'
  },
  {
    id: 'wings',
    name: 'Feenflügel',
    icon: '🦋',
    price: 380,
    currency: 'coins',
    minHouseLevel: 4,
    color: 0x9be7ff,
    desc: 'Schimmernde kleine Feenflügel, die im Sonnenlicht sanft glitzern.'
  }
];

// 5 wählbare Zimmer-Stile (Wände, Akzente & Böden für jeden Raum)
export const ROOM_STYLES = [
  {
    id: 'classic',
    name: 'Gemütlich',
    icon: '🏡',
    price: 0,
    currency: 'coins',
    wallHex: 0xf5eadb,
    accentHex: 0xe6d3ba,
    floorHex: 0xcfa67b,
    desc: 'Warme Creme-Töne und klassisches Honigholz für echtes Puppenhaus-Flair.'
  },
  {
    id: 'pastel',
    name: 'Pastell-Blüte',
    icon: '🌸',
    price: 180,
    currency: 'coins',
    wallHex: 0xfce8f1,
    accentHex: 0xf5cde0,
    floorHex: 0xe3c7b4,
    desc: 'Zartes Rosé, Blütenzauber und heller Birkenboden zum Träumen.'
  },
  {
    id: 'woodland',
    name: 'Waldhütte',
    icon: '🌲',
    price: 215,
    currency: 'coins',
    wallHex: 0xe6efe2,
    accentHex: 0xc4d9bd,
    floorHex: 0xb5885c,
    desc: 'Sanftes Salbeigrün und uriges Naturholz wie in einer kuscheligen Waldhütte.'
  },
  {
    id: 'starry',
    name: 'Sternennacht',
    icon: '🌙',
    price: 250,
    currency: 'coins',
    wallHex: 0xdce5f7,
    accentHex: 0xb8c8eb,
    floorHex: 0x8c7b96,
    desc: 'Verträumtes Mondlicht-Blau mit samtigen Abendtönen für ruhige Stunden.'
  },
  {
    id: 'ocean',
    name: 'Meeresbrise',
    icon: '🌊',
    price: 290,
    currency: 'coins',
    wallHex: 0xe0f3f5,
    accentHex: 0xb5e2e8,
    floorHex: 0xd9c7a6,
    desc: 'Frisches Küsten-Türkis und heller Sandholzboden wie im Sommerurlaub.'
  }
];

// Gemütliche 3D-Verstecke pro Raum für das Versteckspiel („Wo hat sich [Tier] versteckt?“)
// Gemütliche 3D-Verstecke für das Versteckspiel („Wo hat sich [Tier] versteckt?“)
// Jedes Versteck liegt exakt HINTER oder IN einem realen 3D-Objekt (aus Kamera-Sicht +Z → -Z),
// sodass die Tiere wirklich versteckt sind und nur mit Öhrchen/Näschen hervorlugen!
export const HIDE_SPOTS = [
  {
    id: 'living_couch_corner',
    room: 'living',
    furnitureItemId: 'plushCouch',
    coverMode: 'behindWorld',
    offsetX: 1.32,
    offsetZ: -0.48,
    peekYaw: 0.38,
    label: 'hinter dem blauen Sofa',
    hint: 'Ein leises Rascheln hinter dem blauen Sofa im Wohnzimmer…',
    x: -5.38,
    y: 0,
    z: -2.9
  },
  {
    id: 'living_box_spot',
    room: 'living',
    furnitureItemId: 'cardboardBox',
    coverMode: 'inside',
    offsetX: 0,
    offsetZ: -0.08,
    peekYaw: 0.12,
    label: 'im gemütlichen Pappkarton im Wohnzimmer',
    hint: 'Aus dem gemütlichen Pappkarton im Wohnzimmer spitzt verdächtig ein Öhrchen!',
    x: -4.8,
    y: 0,
    z: 0.82
  },
  {
    id: 'living_plant_hide',
    room: 'living',
    furnitureItemId: 'pottedPlant',
    coverMode: 'behindWorld',
    offsetX: 0.24,
    offsetZ: -0.46,
    peekYaw: 0.32,
    label: 'hinter der grünen Zimmerpflanze',
    hint: 'Hinter der grünen Zimmerpflanze im Wohnzimmer wackelt es geheimnisvoll…',
    x: -8.36,
    y: 0,
    z: -2.46
  },
  {
    id: 'kitchen_pantry_hide',
    room: 'kitchen',
    peekYaw: 0.45,
    label: 'hinter der Küchen-Vorratstruhe',
    hint: 'Hinter der gemütlichen Vorratstruhe in der Küche kichert jemand ganz leise…',
    x: -0.18,
    y: 0,
    z: 1.88
  },
  {
    id: 'garden_bush_nook',
    room: 'garden',
    peekYaw: -0.35,
    label: 'hinter dem Hortensien-Busch am Teich',
    hint: 'Draußen im Garten raschelt es geheimnisvoll hinter dem blühenden Busch am Teich!',
    x: 15.52,
    y: 0,
    z: 0.36
  },
  {
    id: 'garden_tree_hide',
    room: 'garden',
    peekYaw: -0.42,
    label: 'hinter dem Apfelbaum-Stamm',
    hint: 'Hinter dem dicken Apfelbaum-Stamm im Garten lugt ein neugieriges Näschen hervor!',
    x: 17.12,
    y: 0,
    z: -3.42
  },
  {
    id: 'loft_tent_hide',
    room: 'loft',
    furnitureItemId: 'loftTent',
    coverMode: 'inside',
    offsetX: 0.14,
    offsetZ: -0.3,
    peekYaw: 0.18,
    label: 'im geheimen Dachboden-Tipi',
    hint: 'Oben im 1. OG spitzt ein kleines Näschen aus dem geheimen Dachboden-Tipi!',
    x: 3.29,
    y: 4.55,
    z: -1.25
  },
  {
    id: 'loft_cushions_hide',
    room: 'loft',
    furnitureItemId: 'loftCushions',
    coverMode: 'behindWorld',
    offsetX: 0.18,
    offsetZ: -0.68,
    peekYaw: 0.22,
    label: 'hinter dem Kissen-Fort oben',
    hint: 'Hinter dem kuscheligen Kissen-Fort im Dachboden zuckt ein Schwänzchen!',
    x: -6.82,
    y: 4.55,
    z: -2.03
  },
  {
    id: 'bedroom_closet_hide',
    room: 'bedroom',
    peekYaw: 0.42,
    label: 'hinter dem geheimen Socken-Schrank',
    hint: 'Im 2. OG lugt jemand frech hinter dem geheimen Socken-Schrank hervor…',
    x: -1.96,
    y: 8.35,
    z: -2.54
  },
  {
    id: 'atelier_plants_hide',
    room: 'atelier',
    peekYaw: -0.34,
    label: 'hinter der Zauberpflanze im Atelier',
    hint: 'Im Glas-Atelier (2. OG) wackeln die Blätter der großen Zauberpflanze!',
    x: 3.48,
    y: 8.35,
    z: -0.06
  },
  {
    id: 'atelier_bubbles_hide',
    room: 'atelier',
    peekYaw: -0.36,
    label: 'hinter der Seifenblasen-Maschine',
    hint: 'Hinter der glitzernden Seifenblasen-Maschine im 2. OG kichert jemand leise!',
    x: 1.32,
    y: 8.35,
    z: -2.18
  }
];

// 8 charmante Nachbarschafts-Foto-Aufträge (filtern sich nach freigeschalteten Räumen & Tieranzahl)
export const PHOTO_COMMISSIONS = [
  {
    id: 'photo_happy',
    from: 'Oma Erna',
    icon: '😊',
    title: 'Ein fröhliches Porträt',
    hint: 'Knipse ein glückliches Tier in richtig guter Stimmung!',
    checkKind: 'happy',
    rewardCoins: 30,
    rewardBells: 0
  },
  {
    id: 'photo_elevated',
    from: 'Mina',
    icon: '🧗',
    title: 'Hoch hinaus!',
    hint: 'Knipse ein Tier oben auf Sofa, Regal, Kratzbaum oder Küchenzeile.',
    checkKind: 'elevated',
    rewardCoins: 38,
    rewardBells: 0
  },
  {
    id: 'photo_accessory',
    from: 'Blumen-Liesl',
    icon: '🎀',
    title: 'Schick gestylt!',
    hint: 'Fotografiere ein Tier mit aufgesetztem 3D-Accessoire.',
    checkKind: 'accessory',
    rewardCoins: 42,
    rewardBells: 0
  },
  {
    id: 'photo_kitchen',
    from: 'Bäcker Bruno',
    icon: '🍲',
    title: 'Küchen-Schnappschuss',
    hint: 'Knipse ein Tier in der Küche & Futterbar.',
    checkKind: 'room_kitchen',
    requiresRoom: 'kitchen',
    rewardCoins: 35,
    rewardBells: 0
  },
  {
    id: 'photo_garden',
    from: 'Nachbar Otto',
    icon: '🌿',
    title: 'Sonnen-Gartenbild',
    hint: 'Knipse ein Tier draußen im Sonnengarten!',
    checkKind: 'room_garden',
    requiresRoom: 'garden',
    rewardCoins: 38,
    rewardBells: 0
  },
  {
    id: 'photo_duo',
    from: 'Oma Erna',
    icon: '💕',
    title: 'Beste Freunde!',
    hint: 'Fang mindestens 2 Tiere gemeinsam auf demselben Foto ein.',
    checkKind: 'duo',
    minPets: 2,
    rewardCoins: 48,
    rewardBells: 1
  },
  {
    id: 'photo_loft',
    from: 'Mina',
    icon: '✨',
    title: 'Dachboden-Abenteuer!',
    hint: 'Knipse ein Tier oben im 1. OG Kuschel-Dachboden.',
    checkKind: 'room_loft',
    requiresRoom: 'loft',
    rewardCoins: 45,
    rewardBells: 0
  },
  {
    id: 'photo_sleep',
    from: 'Dr. Sonnenschein',
    icon: '😴',
    title: 'Süßes Nickerchen',
    hint: 'Knipse ein friedlich schlummerndes Tier beim Nickerchen.',
    checkKind: 'sleep',
    rewardCoins: 35,
    rewardBells: 0
  }
];

// 3 voll spielbare Häuser (Mehr-Häuser-System mit getrennten Möbel-Layouts & Raum-Kapazitätsbonus)
export const HOUSES = [
  {
    id: 'home',
    name: 'Stadthaus · Schnurr-Allee',
    shortName: 'Stadthaus',
    icon: '🏡',
    subtitle: 'Dein gemütliches Puppenhaus in der lebendigen Schnurr-Allee',
    minHouseLevel: 1,
    unlockCost: 0,
    extraFurnitureSlots: 0,
    accent: '#e59a3c',
    defaultRoomStyles: {}
  },
  {
    id: 'forestCabin',
    name: 'Wald-Blockhaus „Moosbach“',
    shortName: 'Waldhaus',
    icon: '🪵',
    subtitle: 'Warmes Holz-Chalet am Waldrand mit knisterndem Steinkamin, Wald-Garten & +2 Möbelplätzen je Raum!',
    minHouseLevel: 4,
    unlockCost: 1200,
    extraFurnitureSlots: 2,
    accent: '#8c6239',
    defaultRoomStyles: { living: 'woodland', kitchen: 'woodland', loft: 'woodland' }
  },
  {
    id: 'coastalVilla',
    name: 'Küsten-Villa „Leuchtturm-Blick“',
    shortName: 'Küsten-Villa',
    icon: '🌊',
    subtitle: 'Sonnige Strand-Villa am Meer mit Leuchtturm, Segelbooten & +3 Möbelplätzen je Raum!',
    minHouseLevel: 5,
    unlockCost: 1800,
    extraFurnitureSlots: 3,
    accent: '#3d99c7',
    defaultRoomStyles: { living: 'ocean', kitchen: 'ocean', loft: 'ocean' }
  }
];

// 8 voll spielbare Weltkarten-Orte für „Schnurr & Wusel 2.0“ (Zuhause, Ausflüge, weitere Häuser & Besuche)
export const WORLD_LOCATIONS = [
  {
    id: 'home',
    kind: 'house',
    name: 'Zuhause · Schnurr-Allee',
    shortName: 'Zuhause',
    icon: '🏡',
    subtitle: 'Dein gemütliches Puppenhaus mit 3 Etagen & Garten',
    playable: true,
    minHouseLevel: 1,
    accent: '#e59a3c'
  },
  {
    id: 'bakery',
    kind: 'outing',
    name: 'Bäckerei Krümel',
    shortName: 'Bäckerei',
    icon: '🥐',
    subtitle: 'Backe mit Bäcker Bruno Tier-Kekse – pass auf Mehl-Pfoten auf!',
    playable: true,
    minHouseLevel: 1,
    rewardHint: '24–38 🪙 · 🥐 Keks-Korb',
    accent: '#df8c3a',
    souvenirId: 'bakeryCookieBasket'
  },
  {
    id: 'salon',
    kind: 'outing',
    name: 'Pfoten-Salon „Locke & Glanz“',
    shortName: 'Friseur',
    icon: '✂️',
    subtitle: 'Schaumbad, Föhn-Wind & Glanz-Styling bei Friseurin Flora!',
    playable: true,
    minHouseLevel: 2,
    rewardHint: '28–48 🪙 · 🫧 Blasen-Set',
    accent: '#e882a8',
    souvenirId: 'salonBubbleSet'
  },
  {
    id: 'forest',
    kind: 'outing',
    name: 'Flüsterwald & Bachlauf',
    shortName: 'Flüsterwald',
    icon: '🌲',
    subtitle: 'Spuren schnüffeln, Bach-Brücke, Igel, Frosch & Glühwürmchen!',
    playable: true,
    minHouseLevel: 3,
    rewardHint: '30–50 🪙 · 🌲 Wald-Schatz',
    accent: '#5e9c6f',
    souvenirId: 'forestTreasurePouch'
  },
  {
    id: 'beach',
    kind: 'outing',
    name: 'Sonnen-Strand & Eis-Steg',
    shortName: 'Strand',
    icon: '🏖️',
    subtitle: 'Sandburg bauen, Muscheln sammeln, Krabbe, Möwe & Eis mit Bella!',
    playable: true,
    minHouseLevel: 3,
    rewardHint: '32–52 🪙 · 🐚 Muschel-Box',
    accent: '#3ca7d8',
    souvenirId: 'beachShellBox'
  },
  {
    id: 'forestCabin',
    kind: 'house',
    name: 'Wald-Blockhaus „Moosbach“',
    shortName: 'Waldhaus',
    icon: '🪵',
    subtitle: 'Warmes Holz-Chalet am Waldrand mit knisterndem Steinkamin, Eichhörnchen & mehr Platz!',
    playable: true,
    minHouseLevel: 4,
    unlockCost: 1200,
    rewardHint: '+2 Möbelplätze/Raum · 🔥 Steinkamin',
    accent: '#8c6239'
  },
  {
    id: 'coastalVilla',
    kind: 'house',
    name: 'Küsten-Villa „Leuchtturm-Blick“',
    shortName: 'Küsten-Villa',
    icon: '🌊',
    subtitle: 'Sonnige Strand-Villa am Meer mit Leuchtturm & +3 Möbelplätzen je Raum!',
    playable: true,
    minHouseLevel: 5,
    unlockCost: 1800,
    rewardHint: '+3 Möbelplätze/Raum · 🗼 Leuchtturm',
    accent: '#3d99c7'
  },
  {
    id: 'visitFriend',
    kind: 'social',
    name: 'Freunde besuchen',
    shortName: 'Besuche',
    icon: '🤝',
    subtitle: 'Besuche Freunde mit deinem Begleit-Tier, gieße Blumen & knipse gemeinsame Fotos!',
    playable: true,
    minHouseLevel: 1,
    rewardHint: '26–44 🪙 · 💕 Freundschaft',
    accent: '#6b9be0'
  }
];

// Souvenirs & Mitbringsel von gemeinsamen Ausflügen
export const SOUVENIRS = [
  {
    id: 'bakeryCookieBasket',
    name: 'Knusper-Keks-Korb',
    icon: '🥐',
    fromLocation: 'bakery',
    desc: 'Ofenfrische Pfoten-Kekse von Bäcker Bruno – alle Tiere im Haus lieben sie!',
    happinessBoost: 0.22,
    hungerReduce: 0.28,
    bondBoost: 3.5
  },
  {
    id: 'salonBubbleSet',
    name: 'Duft-Seifenblasen-Set',
    icon: '🫧',
    fromLocation: 'salon',
    desc: 'Zaubert eine schillernde Seifenblasen-Party für alle Tiere daheim – oder bastle eine Seifenblasen-Schale!',
    happinessBoost: 0.24,
    hygieneBoost: 0.30,
    bondBoost: 3.5
  },
  {
    id: 'forestTreasurePouch',
    name: 'Wald-Schatz-Beutel',
    icon: '🌲',
    fromLocation: 'forest',
    desc: 'Duftendes Moos, Eicheln & Waldblumen zum Schnüffeln daheim – oder zum Basteln einer Wald-Moos-Kugel!',
    happinessBoost: 0.24,
    playBoost: 0.28,
    bondBoost: 3.5
  },
  {
    id: 'beachShellBox',
    name: 'Strand-Muschel-Box',
    icon: '🐚',
    fromLocation: 'beach',
    desc: 'Glitzernde Muscheln & Meeresbrise für daheim – oder bastle einen Muschel-Korallen-Ständer!',
    happinessBoost: 0.25,
    playBoost: 0.26,
    bondBoost: 3.8
  }
];

// 4 klare 1-Souvenir-DIY-Bastelrezepte für exklusive Ausflugs-Möbel
export const DIY_RECIPES = [
  {
    id: 'craft_bakery_display',
    itemId: 'bakeryDisplay',
    name: 'Mini-Keks-Etagere',
    icon: '🥐',
    souvenirId: 'bakeryCookieBasket',
    souvenirCount: 1,
    coins: 25,
    desc: 'Zweistöckige Holz-Etagere mit ofenfrischen Mini-Croissants fürs Wohnzimmer!'
  },
  {
    id: 'craft_bubble_fountain',
    itemId: 'bubbleFountain',
    name: 'Duft-Seifenblasen-Schale',
    icon: '🫧',
    souvenirId: 'salonBubbleSet',
    souvenirCount: 1,
    coins: 25,
    desc: 'Schillernde Pastell-Spa-Schale mit schwebenden Seifenblasen!'
  },
  {
    id: 'craft_moss_terrarium',
    itemId: 'mossTerrarium',
    name: 'Wald-Moos-Kugel',
    icon: '🌿',
    souvenirId: 'forestTreasurePouch',
    souvenirCount: 1,
    coins: 25,
    desc: 'Gemütliche Glas-Kuppel mit Filz-Moos, Mini-Pilzen & warmen Glühwürmchen!'
  },
  {
    id: 'craft_shell_chime',
    itemId: 'shellWindChime',
    name: 'Muschel-Korallen-Ständer',
    icon: '🐚',
    souvenirId: 'beachShellBox',
    souvenirCount: 1,
    coins: 25,
    desc: 'Maritimer Holz-Ständer mit glitzernden Strand-Muscheln & Korallen!'
  }
];

// 3 liebevolle, sofort besuchbare Nachbar-Freundeshäuser (inkl. Haus-Codes & Gastgeber-Tiere)
export const FRIEND_HOUSES = [
  {
    id: 'friend_lena',
    code: 'PFOTE-1024',
    ownerName: 'Lena',
    houseName: 'Lenas Sonnen-Haus',
    icon: '🎀',
    houseTheme: 'home',
    accent: '#f08aa8',
    hostPets: [
      { id: 'host_lilly', name: 'Lilly', species: 'cat', coat: '#f7d5a8', coat2: '#ffffff', earInner: '#f4a4b8', accessory: 'flowerCrown' },
      { id: 'host_hoppel', name: 'Hoppel', species: 'rabbit', coat: '#e8d8c8', coat2: '#ffffff', earInner: '#f2b2bf', accessory: 'bow' }
    ]
  },
  {
    id: 'friend_emil',
    code: 'PFOTE-2048',
    ownerName: 'Opa Emil',
    houseName: 'Opa Emils Wald-Hütte',
    icon: '🪵',
    houseTheme: 'forestCabin',
    accent: '#8c6239',
    hostPets: [
      { id: 'host_bello', name: 'Bello', species: 'dog', coat: '#c9884c', coat2: '#f5dfc1', earInner: '#d48b7a', accessory: 'scarf' },
      { id: 'host_kruemel', name: 'Krümel', species: 'hamster', coat: '#e6b46c', coat2: '#fff4e0', earInner: '#f0a6b4', accessory: null }
    ]
  },
  {
    id: 'friend_bella',
    code: 'PFOTE-3072',
    ownerName: 'Eis-Bella',
    houseName: 'Bellas Küsten-Villa',
    icon: '🌊',
    houseTheme: 'coastalVilla',
    accent: '#3d99c7',
    hostPets: [
      { id: 'host_nori', name: 'Nori', species: 'cat', coat: '#6e7684', coat2: '#f0f2f5', earInner: '#e8a2b2', accessory: 'sunglasses' },
      { id: 'host_kiwi', name: 'Kiwi', species: 'bird', coat: '#6bc47f', coat2: '#f7e56b', earInner: '#f2b857', accessory: 'crown' }
    ]
  }
];

// 4 kindersichere vorgefertigte Gästebuch-Botschaften für Freundes-Besuche
export const GUESTBOOK_STICKERS = [
  { id: 'gb_pretty', icon: '💕', text: 'Wunderschönes Haus!' },
  { id: 'gb_cute', icon: '🐾', text: 'Deine Tiere sind so süß!' },
  { id: 'gb_play', icon: '🎉', text: 'Danke fürs tolle Spielen!' },
  { id: 'gb_soon', icon: '🌟', text: 'Bis ganz bald!' }
];
