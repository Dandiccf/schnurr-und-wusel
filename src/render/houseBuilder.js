import * as THREE from '../../vendor/three.module.min.js';
import { ROOMS, SMART_MACHINES } from '../data/catalog.js?v=35';
import {
  createFeltTexture,
  createWoodFloorTexture,
  createKitchenTileTexture,
  createRugTexture,
  createWallpaperTexture,
  createCardboardTexture,
  createFeltBumpMap
} from './textures.js';
import {
  ITEM_MAP,
  tagTree,
  setShadows,
  disposeObject3D,
  createSkyGlowTexture,
  createDropBeamTexture,
  createStarSpriteTexture,
  createRoundedRectShape,
  createNeutralWoodFloorTexture,
  createNeutralTileFloorTexture,
  parseRoomStyleColor
} from './house/houseHelpers.js?v=35';
import { furnitureModelsMethods } from './house/furnitureModels.js?v=35';
import { groundFloorMethods } from './house/groundFloorBuilder.js?v=35';
import { upperFloorsMethods } from './house/upperFloorsBuilder.js?v=35';
import { gardenMethods } from './house/gardenBuilder.js?v=35';
import { cabinThemeMethods } from './house/cabinThemeBuilder.js?v=35';
import { coastalThemeMethods } from './house/coastalThemeBuilder.js?v=35';

export class HouseBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'SchnurrUndWuselWorld';
    this.scene.add(this.root);

    this.feltBump = createFeltBumpMap();
    this.sharedMaterials = this._createSharedMaterials();

    // Status & animierte Referenzen
    this.activeHouseId = 'home';
    this.cabinOverlayGroup = null;
    this.coastalOverlayGroup = null;
    this.currentSeason = 'spring';
    this.tvOn = true;
    this.kitchenUnlocked = true;
    this.gardenUnlocked = true;
    this.loftUnlocked = false;
    this.bedroomUnlocked = false;
    this.atelierUnlocked = false;
    this.gardenUpgraded = false;
    this.foodLevel = 1;
    this.waterLevel = 1;
    this.litterDirt = 0;

    // 3D-Raum-Freischaltung (Küche & Sonnengarten: geschlossene Türen, Vorhängeschlösser, Schilder & Schleier)
    this.kitchenLockedGroup = null;
    this.kitchenPadlockPivots = [];
    this.kitchenVeilMats = [];
    this.kitchenVeilSparkles = [];
    this._kitchenUnlockFlash = 0;

    this.gardenOpenDoorsGroup = null;
    this.gardenOpenDoorLeaves = [];
    this.gardenLockedGroup = null;
    this.gardenPadlockPivots = [];
    this.gardenLockSparkles = [];
    this._gardenUnlockFlash = 0;

    // Saisonale 3D-Referenzen (Garten, Apfelbaum, Teich, Hügel & Saison-Props)
    this.gardenGrassMat = this.sharedMaterials.grass;
    this.treeLeafMats = [];
    this.appleMeshes = [];
    this.appleBlossomGroup = null;
    this.pondWaterMat = null;
    this.pondLotusGroup = null;
    this.gardenBorderBlooms = [];
    this.outdoorFoliageMats = {};
    this.backdropSeasonMats = {
      farGround: null,
      backMeadow: null,
      hillNear: [],
      hillMid: [],
      hillFar: [],
      mountainBody: [],
      mountainSnow: [],
      cypressA: null,
      cypressB: null,
      blossom: null,
      sage: null,
      bushA: null,
      bushB: null
    };
    this.seasonPropGroups = {
      spring: null,
      summer: null,
      autumn: null,
      winter: null
    };
    this._seasonBounceTargets = {
      spring: null,
      summer: null,
      autumn: null,
      winter: null
    };
    this._seasonBounceTimer = 0;
    this._seasonBounceDuration = 0.62;

    this.furnitureMap = new Map(); // uid -> { group, itemId, animData }
    this.furnitureGroup = new THREE.Group();
    this.furnitureGroup.name = 'DynamicFurniture';
    this.root.add(this.furnitureGroup);

    // Interaktive Unfug-Props: 2 kippbare 3D-Wassergläser + dynamische Rasenlöcher, Futterkrümel & Schlammspuren
    this.glassProps = {};
    this.mischiefHoleGroup = new THREE.Group();
    this.mischiefHoleGroup.name = 'MischiefHoles';
    this.root.add(this.mischiefHoleGroup);
    this.mischiefHoleMap = new Map(); // propId -> { group, propId }
    this.mischiefKibbleGroup = new THREE.Group();
    this.mischiefKibbleGroup.name = 'MischiefKibbleMesses';
    this.root.add(this.mischiefKibbleGroup);
    this.mischiefKibbleMap = new Map(); // propId -> { group, propId }
    this.mischiefMudGroup = new THREE.Group();
    this.mischiefMudGroup.name = 'MischiefMudPrints';
    this.root.add(this.mischiefMudGroup);
    this.mischiefMudMap = new Map(); // propId -> { group, propId }

    // Herumtragbare 3D-Gegenstände (Wollknäuel, Plüschmaus, Quietsch-Knochen, Kuschelsocke)
    this.carryItemGroup = new THREE.Group();
    this.carryItemGroup.name = 'CarryItems';
    this.root.add(this.carryItemGroup);
    this.carryItemMap = new Map(); // id -> { group, kind, color }

    // 6 animierte 3D-Smart-Helfer-Maschinen (St. 1..3 + fahrender Saugroboter „Brummi“)
    this.machinesGroup = new THREE.Group();
    this.machinesGroup.name = 'SmartMachines';
    this.root.add(this.machinesGroup);
    this._machineNodes = new Map();
    this._roboVacNode = null;
    this._autoFeederFoodFill = null;
    this._autoFeederWaterFill = null;
    this._machinePulseTimers = new Map();
    this._machineAnimLastTime = -1;
    this._hasUpdated = false;

    this.floorMeshes = [];
    this.wallMeshes = [];
    this.climbableSurfaceMeshes = [];
    this.petDropStaticMeshes = [];
    this.hoverTargets = [];

    // Zimmer-Stil-Referenzen pro Innenraum (eigene Material-Instanzen pro Raum, kein Ausbluten!)
    this.roomStyleTargets = {
      living: { walls: [], accents: [], floors: [] },
      kitchen: { walls: [], accents: [], floors: [] },
      loft: { walls: [], accents: [], floors: [] },
      bedroom: { walls: [], accents: [], floors: [] },
      atelier: { walls: [], accents: [], floors: [] }
    };
    this.roomStyles = {};

    // Schaltbare Obergeschoss-Lichter (loft, bedroom, atelier)
    this.roomLights = { loft: true, bedroom: true, atelier: true };
    this._roomLightBlend = { loft: 1, bedroom: 1, atelier: 1 };
    this.loftLightSwitchGroup = null;
    this.loftLampShadeMat = null;
    this.loftLampBulbMat = null;
    this.loftLampHaloMat = null;
    this.bedroomNightstandGroup = null;
    this.bedroomStarLampGroup = null;
    this.bedroomStarLampMat = null;
    this.bedroomStarHaloMat = null;
    this.atelierLightSwitchGroup = null;
    this.atelierLanternGlassMat = null;
    this.atelierLanternBulbMat = null;
    this.atelierLanternHaloMat = null;

    // 3D-Geheimnis-Paket vor der Tür (neben Briefkasten, initial unsichtbar)
    this.mysteryParcelVisible = false;
    this.mysteryParcelGroup = null;
    this.mysteryParcelBoxPivot = null;
    this.mysteryParcelHaloRing = null;
    this.mysteryParcelHaloRingMat = null;
    this.mysteryParcelHaloSprite = null;
    this.mysteryParcelHaloMat = null;
    this._mysteryParcelHaloTex = null;
    this.mysteryParcelSparkles = [];

    // 3D-Dropzone für hochgehobene Tiere
    this.petDropZoneGroup = null;
    this._petDropValid = true;
    this.petDropRingMat = null;
    this.petDropFlatRingMat = null;
    this.petDropDotMat = null;
    this.petDropBeamMat = null;
    this.petDropBeamTex = null;
    this.petDropDotMesh = null;
    this.petDropBeamMesh = null;

    // Gewitter-Blitz-State
    this.lightningLight = null;
    this.skyFlashMat = null;
    this.skyFlashDome = null;
    this._lightningTimer = 0;
    this._lightningDuration = 0.24;
    this._lightningIntensity = 0;
    this.tvFish = [];
    this.tvBubbles = [];
    this.fairyBulbs = [];
    this.gardenLanterns = [];
    this.pondRipples = [];
    this.pondGlints = [];
    this.sunbeams = [];
    this.windowBackdrops = [];
    this.litterClumps = [];

    // Dachboden-Interaktive Referenzen (Kuschel-Tipi, Feder-Spielbogen, Spieluhr)
    this.loftTentGroup = null;
    this.loftMobileGroup = null;
    this.loftMobilePendulum = null;
    this._loftMobileSwingVel = 0;
    this._loftMobileSwingAngle = 0;
    this.loftMusicBoxGroup = null;
    this.loftMusicBoxCrank = null;
    this.loftMusicBoxDisc = null;
    this.loftMusicBoxGlowRing = null;
    this.loftMusicBoxGlowMat = null;
    this._musicBoxActive = false;

    // 2. Obergeschoss (y = 8.35): Traum-Schlafzimmer & Seifenblasen-Atelier
    this.classicLoftRoofGroup = null;
    this.loftUpperHintSign = null;
    this.upperFloorGroup = null;
    this.bedroomUnlockedGroup = null;
    this.bedroomLockedGroup = null;
    this.atelierUnlockedGroup = null;
    this.atelierLockedGroup = null;
    this.atelierGlassRoofGroup = null;
    this.atelierClosedRoofGroup = null;
    this.bedroomUnlockSign = null;
    this.atelierUnlockSign = null;
    this.bedroomMoonGlowMat = null;
    this.bedroomMoonHaloMat = null;
    this.secretClosetGroup = null;
    this.secretClosetDoorL = null;
    this.secretClosetDoorR = null;
    this._closetPulseTimer = 0;
    this.bubbleMachineGroup = null;
    this.bubbleMachineRing = null;
    this.bubbleMachineJewelMat = null;
    this.bubbleMachineLiquidMat = null;
    this._bubbleMachineActive = false;
    this.starTelescopeGroup = null;
    this.atelierHangingPlants = [];
    this.terrariumFireflies = [];
    this.bedroomFloorRaycaster = null;
    this.atelierFloorRaycaster = null;
    this.bedroomWallRaycaster = null;
    this.atelierWallRaycaster = null;

    // Sky-Dome, Wolken, Sonne, Mond & Sterne
    this.skyClouds = [];
    this.starLayers = [];
    this.skyCanvas = null;
    this.skyCtx = null;
    this.skyTexture = null;
    this.cloudMat = null;
    this.sunGroup = null;
    this.sunCoreMat = null;
    this.sunHaloMat = null;
    this.moonGroup = null;
    this.moonMat = null;
    this.moonHaloMat = null;
    this._lastSkyKey = '';

    // Auto-Cutaway Materialien für Trennwände (Die-Sims-Style)
    this.cutawayWalls = {
      livingKitchen: [],
      kitchenGarden: []
    };
    this._cutawayAlpha = {
      livingKitchen: 1.0,
      kitchenGarden: 1.0
    };

    this._skyColor = new THREE.Color('#c8e4f8');
    this._fogColor = new THREE.Color('#dce9f2');
    this._sunColor = new THREE.Color('#fff1d6');
    this._hemiSky = new THREE.Color('#d8ecff');
    this._hemiGround = new THREE.Color('#c99a6b');
    this._skyTop = new THREE.Color('#5da8e6');
    this._skyMid = new THREE.Color('#9cd1f5');
    this._skyHorizon = new THREE.Color('#faeed7');
    this._skyBottom = new THREE.Color('#e6dec9');
    this._cloudColor = new THREE.Color('#fffaf0');
    this._tmpColor = new THREE.Color();
    this._winColor = new THREE.Color();
    this._litterCleanColor = new THREE.Color('#f5ecdc');
    this._litterDirtyColor = new THREE.Color('#d4c2a3');

    this._setupSkyAndLighting();
    this._buildBaseAndBackdrop();
    this._buildLivingRoom();
    this._buildPartitionArch();
    this._buildKitchen();
    this._buildKitchenLockedOverlay();
    this._buildLoft();
    this._buildUpperFloor();
    this._buildGarden();
    this._buildGardenLockedOverlay();
    this._buildCabinThemeOverlay();
    this._buildCoastalThemeOverlay();
    this._buildMysteryParcel();
    this._buildMischiefGlassProps();
    this._buildFloorRaycasters();
    this._buildWallRaycasters();
    this._setupPlacementPreview();
    this._setupPetDropZone();

    this.setTvOn(true);
    this.setRoomUnlockStates({
      kitchen: true,
      garden: true,
      loft: false,
      bedroom: false,
      atelier: false
    });
    this.setGardenUpgraded(false);
    this.updateBowls(1, 1);
    this.updateLitter(0);
    this.setSeason('spring');
  }

  _createSharedMaterials() {
    const bump = this.feltBump;
    return {
      woodWarm: new THREE.MeshStandardMaterial({
        color: '#b67d4a',
        roughness: 0.72,
        metalness: 0.04
      }),
      woodDark: new THREE.MeshStandardMaterial({
        color: '#7d502d',
        roughness: 0.76,
        metalness: 0.05
      }),
      woodLight: new THREE.MeshStandardMaterial({
        color: '#d9b180',
        roughness: 0.7,
        metalness: 0.03
      }),
      woodFloor: new THREE.MeshStandardMaterial({
        map: createWoodFloorTexture(),
        roughness: 0.62,
        metalness: 0.04
      }),
      kitchenTile: new THREE.MeshStandardMaterial({
        map: createKitchenTileTexture(),
        roughness: 0.48,
        metalness: 0.05
      }),
      wallLiving: new THREE.MeshStandardMaterial({
        map: createWallpaperTexture('#f4e8d4'),
        roughness: 0.9,
        metalness: 0.0
      }),
      wallKitchen: new THREE.MeshStandardMaterial({
        map: createWallpaperTexture('#f6edd9'),
        roughness: 0.88,
        metalness: 0.0
      }),
      wallLoft: new THREE.MeshStandardMaterial({
        map: createWallpaperTexture('#efe0c6'),
        roughness: 0.9,
        metalness: 0.0
      }),
      roofTile: new THREE.MeshStandardMaterial({
        color: '#be6a4d',
        roughness: 0.82,
        metalness: 0.04,
        bumpMap: bump,
        bumpScale: 0.025
      }),
      rugCream: new THREE.MeshStandardMaterial({
        map: createRugTexture(),
        bumpMap: bump,
        bumpScale: 0.04,
        roughness: 0.96,
        metalness: 0.0
      }),
      grass: new THREE.MeshStandardMaterial({
        color: '#84be62',
        map: createFeltTexture('#f5f5f5', '#e4e4e4', false),
        bumpMap: bump,
        bumpScale: 0.032,
        emissive: '#182b10',
        emissiveIntensity: 0.06,
        roughness: 0.94,
        metalness: 0.0
      }),
      couchBlue: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#7a9ac2', '#5f7ea6', false),
        bumpMap: bump,
        bumpScale: 0.032,
        roughness: 0.9,
        emissive: '#22344d',
        emissiveIntensity: 0.22
      }),
      blanketBlue: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#8aa9cf', '#6a89b0', true),
        bumpMap: bump,
        bumpScale: 0.045,
        roughness: 0.92,
        emissive: '#1e304a',
        emissiveIntensity: 0.16
      }),
      pillowCream: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#f2e4cc', '#d4c0a0', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.93
      }),
      pillowOchre: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#e3a13e', '#c48024', false),
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.92
      }),
      cardboardPaw: new THREE.MeshStandardMaterial({
        map: createCardboardTexture(true),
        roughness: 0.9,
        metalness: 0.0
      }),
      cardboardPlain: new THREE.MeshStandardMaterial({
        map: createCardboardTexture(false),
        roughness: 0.9,
        metalness: 0.0
      }),
      terracotta: new THREE.MeshStandardMaterial({
        color: '#c96f4b',
        roughness: 0.78,
        metalness: 0.02
      }),
      leafGreen: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#69a653', '#4e843c', false),
        bumpMap: bump,
        bumpScale: 0.025,
        roughness: 0.86
      }),
      leafLight: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#86bf61', '#659944', false),
        bumpMap: bump,
        bumpScale: 0.025,
        roughness: 0.86
      }),
      sageCabinet: new THREE.MeshStandardMaterial({
        color: '#9db59c',
        roughness: 0.65,
        metalness: 0.04
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#e5b84b',
        roughness: 0.28,
        metalness: 0.75
      }),
      ceramicCream: new THREE.MeshStandardMaterial({
        color: '#faf1e2',
        roughness: 0.25,
        metalness: 0.05
      }),
      glass: new THREE.MeshStandardMaterial({
        color: '#dff4ff',
        transparent: true,
        opacity: 0.34,
        roughness: 0.12,
        metalness: 0.1
      }),
      stone: new THREE.MeshStandardMaterial({
        color: '#cbbba3',
        bumpMap: bump,
        bumpScale: 0.018,
        roughness: 0.88
      }),
      soil: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#ad8258', '#9c734e', false),
        bumpMap: bump,
        bumpScale: 0.036,
        emissive: '#3a2614',
        emissiveIntensity: 0.14,
        roughness: 0.94
      }),
      sisal: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#d4b483', '#b3905e', true),
        bumpMap: bump,
        bumpScale: 0.045,
        roughness: 0.95
      }),
      velvetRoyal: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#363a72', '#524b94', false),
        bumpMap: bump,
        bumpScale: 0.035,
        roughness: 0.86
      }),
      waterGlassShell: new THREE.MeshStandardMaterial({
        color: '#cdeeff',
        transparent: true,
        opacity: 0.44,
        roughness: 0.08,
        metalness: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      waterGlassFill: new THREE.MeshStandardMaterial({
        color: '#66c4ee',
        emissive: '#1e6e96',
        emissiveIntensity: 0.16,
        transparent: true,
        opacity: 0.74,
        roughness: 0.1,
        metalness: 0.08
      }),
      waterPuddle: new THREE.MeshStandardMaterial({
        color: '#5ec0ec',
        emissive: '#227aa6',
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.82,
        roughness: 0.08,
        metalness: 0.16,
        depthWrite: false
      }),
      waterHighlight: new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      }),
      lawnHolePit: new THREE.MeshStandardMaterial({
        color: '#3b2414',
        bumpMap: bump,
        bumpScale: 0.034,
        roughness: 0.98
      }),
      lawnHoleRim: new THREE.MeshStandardMaterial({
        map: createFeltTexture('#7d5434', '#634025', false),
        bumpMap: bump,
        bumpScale: 0.04,
        roughness: 0.96
      }),
      lawnHoleCrumb: new THREE.MeshStandardMaterial({
        color: '#916540',
        bumpMap: bump,
        bumpScale: 0.036,
        roughness: 0.95
      }),
      kibbleDark: new THREE.MeshStandardMaterial({
        color: '#7a4b2a',
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.88,
        metalness: 0.02
      }),
      kibbleOchre: new THREE.MeshStandardMaterial({
        color: '#b87c42',
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.86,
        metalness: 0.02
      }),
      mudPrint: new THREE.MeshStandardMaterial({
        color: '#6d4c33',
        bumpMap: bump,
        bumpScale: 0.016,
        roughness: 0.42,
        metalness: 0.06
      }),
      hitInvisible: new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      })
    };
  }

  _setupSkyAndLighting() {
    this.scene.background = this._skyColor.clone();
    this.scene.fog = new THREE.Fog(this._fogColor.clone(), 34, 94);

    this.hemiLight = new THREE.HemisphereLight('#dfeeff', '#c99b6d', 0.92);
    this.hemiLight.position.set(0, 18, 0);
    this.scene.add(this.hemiLight);

    // Direktionales Sonnen-/Mondlicht mit weichen Schatten (Desktop 2048x2048, Touch/Mobile 1024x1024)
    this.sunLight = new THREE.DirectionalLight('#fff2d6', 1.55);
    this.sunLight.position.set(-10, 17, 13);
    this.sunLight.target.position.set(4, 0, 0);
    this.sunLight.castShadow = true;
    const isTouchOrSmallShadow =
      typeof window !== 'undefined' &&
      (window.innerWidth <= 1024 || window.matchMedia?.('(pointer: coarse)')?.matches);
    const shadowMapDim = isTouchOrSmallShadow ? 1024 : 2048;
    this.sunLight.shadow.mapSize.set(shadowMapDim, shadowMapDim);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 62;
    this.sunLight.shadow.camera.left = -20;
    this.sunLight.shadow.camera.right = 20;
    this.sunLight.shadow.camera.top = 17;
    this.sunLight.shadow.camera.bottom = -11;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Sanftes Fülllicht von vorne (Puppenhaus-Front bleibt immer lesbar & warm)
    this.frontFillLight = new THREE.DirectionalLight('#ffecd2', 0.34);
    this.frontFillLight.position.set(3, 6, 16);
    this.scene.add(this.frontFillLight);

    // Gemütliche Innen- & Garten-Punktlichter (glühen abends/nachts warm auf)
    this.livingLampLight = new THREE.PointLight('#ffbe73', 0.45, 11, 1.6);
    this.livingLampLight.position.set(-7.6, 2.55, -0.4);
    this.root.add(this.livingLampLight);

    this.kitchenLampLight = new THREE.PointLight('#ffd294', 0.4, 10, 1.6);
    this.kitchenLampLight.position.set(2.6, 3.25, -0.5);
    this.root.add(this.kitchenLampLight);

    this.loftLampLight = new THREE.PointLight('#ffca82', 0.15, 13, 1.5);
    this.loftLampLight.position.set(-1.8, 6.75, -0.3);
    this.root.add(this.loftLampLight);

    this.bedroomLampLight = new THREE.PointLight('#ffd28e', 0.0, 12, 1.5);
    this.bedroomLampLight.position.set(-6.4, 10.4, -0.5);
    this.root.add(this.bedroomLampLight);

    this.atelierLampLight = new THREE.PointLight('#ffe2ad', 0.0, 12, 1.5);
    this.atelierLampLight.position.set(2.45, 10.6, -0.2);
    this.root.add(this.atelierLampLight);

    // Blitz-Licht für Gewitter-Atmosphäre (kurzes bläulich-weißes Aufblitzen)
    this.lightningLight = new THREE.DirectionalLight('#d8ebff', 0);
    this.lightningLight.position.set(10, 22, 6);
    this.scene.add(this.lightningLight);

    this.gardenLampLight = new THREE.PointLight('#ffb966', 0.0, 12, 1.6);
    this.gardenLampLight.position.set(13.8, 2.7, 0.3);
    this.root.add(this.gardenLampLight);

    this.tvGlowLight = new THREE.PointLight('#55d1ff', 0.45, 5.5, 1.8);
    this.tvGlowLight.position.set(-3.6, 2.68, -2.65);
    this.root.add(this.tvGlowLight);

    this._buildSkyDome();
  }

  _buildSkyDome() {
    const skyGroup = new THREE.Group();
    skyGroup.name = 'SkyDomeAtmosphere';
    skyGroup.position.set(3.5, 0, -2.0);

    // 1. Echte 3D-Sky-Dome-Sphäre mit dynamischem vertikalem Canvas-Gradienten
    this.skyCanvas = document.createElement('canvas');
    this.skyCanvas.width = 32;
    this.skyCanvas.height = 256;
    this.skyCtx = this.skyCanvas.getContext('2d');
    this.skyTexture = new THREE.CanvasTexture(this.skyCanvas);
    this.skyTexture.colorSpace = THREE.SRGBColorSpace;
    this.skyTexture.wrapS = THREE.ClampToEdgeWrapping;
    this.skyTexture.wrapT = THREE.ClampToEdgeWrapping;

    this._redrawSkyGradient('#5da8e6', '#9cd1f5', '#faeed7', '#e6dec9');

    const domeGeo = new THREE.SphereGeometry(75, 32, 24);
    const domeMat = new THREE.MeshBasicMaterial({
      map: this.skyTexture,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    this.skyDomeMesh = new THREE.Mesh(domeGeo, domeMat);
    this.skyDomeMesh.renderOrder = -10;
    skyGroup.add(this.skyDomeMesh);

    // Halbtransparenter Blitz-Overlay-Dome für dramatisches Gewitter-Aufleuchten am Himmel
    this.skyFlashMat = new THREE.MeshBasicMaterial({
      color: '#dceeff',
      side: THREE.BackSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    this.skyFlashDome = new THREE.Mesh(new THREE.SphereGeometry(72, 20, 14), this.skyFlashMat);
    this.skyFlashDome.visible = false;
    this.skyFlashDome.renderOrder = -9;
    skyGroup.add(this.skyFlashDome);

    // 2. 6 weiche, flauschige 3D-Filz-Wolken bewusst im oberen rechten Bilddrittel
    // (Weltkoordinaten: x ≈ 9..22, y ≈ 8.5..13.5, z ≈ -12..-22; skyGroup sitzt bei (3.5, 0, -2.0))
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: '#fffaf0',
      emissive: '#f5e8d4',
      emissiveIntensity: 0.34,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0.94,
      fog: false
    });
    const puffGeo = new THREE.SphereGeometry(1, 14, 12);
    const cloudConfigs = [
      // Direkt im oberen rechten Standard-Frame frei unter der Topbar sichtbar
      { x: 7.4, y: 7.2, z: -11.5, scale: 0.54, speed: 0.24 },
      { x: 11.8, y: 7.9, z: -15.5, scale: 0.68, speed: 0.20 },
      { x: 16.5, y: 7.4, z: -13.2, scale: 0.60, speed: 0.27 },
      { x: 18.2, y: 8.8, z: -18.8, scale: 0.78, speed: 0.18 },
      { x: 9.2, y: 9.4, z: -17.0, scale: 0.72, speed: 0.22 },
      { x: 14.2, y: 10.2, z: -19.8, scale: 0.80, speed: 0.16 }
    ];
    const puffOffsets = [
      [0, 0.28, 0, 2.25, 1.32, 1.42],
      [-1.92, -0.06, 0.14, 1.65, 1.05, 1.25],
      [1.95, -0.02, -0.1, 1.72, 1.08, 1.28],
      [-0.88, 0.72, -0.15, 1.42, 1.05, 1.18],
      [0.98, 0.62, 0.18, 1.34, 0.98, 1.12],
      [3.15, -0.28, 0.05, 1.12, 0.76, 0.96]
    ];

    for (let i = 0; i < cloudConfigs.length; i++) {
      const cfg = cloudConfigs[i];
      const cloud = new THREE.Group();
      cloud.position.set(cfg.x, cfg.y, cfg.z);
      cloud.scale.setScalar(cfg.scale);
      for (const [px, py, pz, sx, sy, sz] of puffOffsets) {
        const puff = new THREE.Mesh(puffGeo, this.cloudMat);
        puff.position.set(px, py, pz);
        puff.scale.set(sx, sy, sz);
        cloud.add(puff);
      }
      skyGroup.add(cloud);
      this.skyClouds.push({
        group: cloud,
        baseY: cfg.y,
        speed: cfg.speed,
        phase: i * 1.15
      });
    }

    // 3. Leuchtende warme Sonne mit weichem Strahlen-Halo
    this.sunGroup = new THREE.Group();
    this.sunCoreMat = new THREE.MeshBasicMaterial({
      color: '#fff4c8',
      transparent: true,
      opacity: 1.0,
      fog: false
    });
    const sunCore = new THREE.Mesh(new THREE.SphereGeometry(1.45, 20, 16), this.sunCoreMat);
    this.sunHaloMat = new THREE.SpriteMaterial({
      map: createSkyGlowTexture('rgba(255, 246, 204, 0.95)', 'rgba(255, 214, 128, 0.42)'),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sunHalo = new THREE.Sprite(this.sunHaloMat);
    sunHalo.scale.set(9.5, 9.5, 1);
    this.sunGroup.add(sunCore, sunHalo);
    this.sunGroup.position.set(13.5, 9.4, -19.5);
    skyGroup.add(this.sunGroup);

    // 4. Echte goldcreme Sichelmond-Geometrie + sanfter Mond-Halo im oberen rechten Bilddrittel
    // (Weltkoordinaten: x ≈ 16..19, y ≈ 8.7..9.3, z ≈ -18..-20)
    this.moonGroup = new THREE.Group();
    const crescentShape = new THREE.Shape();
    const outerR = 1.25;
    // Klassische Märchen-Mondsichel: links gewölbt, Öffnung nach rechts oben
    const aStart = 0.62;
    const aEnd = Math.PI * 2 - 0.72;
    crescentShape.absarc(0, 0, outerR, aStart, aEnd, false);
    const tipTopX = Math.cos(aStart) * outerR;
    const tipTopY = Math.sin(aStart) * outerR;
    crescentShape.bezierCurveTo(
      -outerR * 0.62,
      -outerR * 0.46,
      -outerR * 0.62,
      outerR * 0.42,
      tipTopX,
      tipTopY
    );
    crescentShape.closePath();

    const moonGeo = new THREE.ExtrudeGeometry(crescentShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 3
    });
    moonGeo.center();

    this.moonMat = new THREE.MeshBasicMaterial({
      color: '#fff1c4',
      transparent: true,
      opacity: 0.0,
      fog: false
    });
    const moonMesh = new THREE.Mesh(moonGeo, this.moonMat);
    moonMesh.rotation.z = -0.22;

    this.moonHaloMat = new THREE.SpriteMaterial({
      map: createSkyGlowTexture('rgba(255, 244, 198, 0.85)', 'rgba(204, 220, 255, 0.26)'),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const moonHalo = new THREE.Sprite(this.moonHaloMat);
    moonHalo.scale.set(7.6, 7.6, 1);
    moonHalo.position.z = -0.25;

    this.moonGroup.add(moonMesh, moonHalo);
    this.moonGroup.position.set(14.5, 7.45, -17.5);
    this.moonGroup.visible = false;
    skyGroup.add(this.moonGroup);

    // 5. 210 funkelnde Sterne (2 gegenphasige Layer inkl. Postkarten-Sternenfeld rund um den Sichelmond!)
    const starTex = createStarSpriteTexture();
    let seed = 918273;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const starPalette = [
      new THREE.Color('#fff9e6'),
      new THREE.Color('#ffe8ad'),
      new THREE.Color('#dceaff'),
      new THREE.Color('#ffffff')
    ];

    for (let layer = 0; layer < 2; layer++) {
      const domeCount = 85;
      const frameCount = 20;
      const count = domeCount + frameCount;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        if (i < domeCount) {
          // Über den sichtbaren Nachthimmel hinter & über dem Puppenhaus verteilt
          const theta = (rand() - 0.5) * Math.PI * 1.48;
          const elev = 0.06 + Math.pow(rand(), 0.85) * 1.15;
          const r = 64 + rand() * 5;
          const cosE = Math.cos(elev);
          positions[i * 3] = Math.sin(theta) * cosE * r;
          positions[i * 3 + 1] = Math.sin(elev) * r;
          positions[i * 3 + 2] = -Math.cos(theta) * cosE * r;
        } else {
          // Direkt im oberen rechten Standard-Frame rund um den Sichelmond funkelnd!
          positions[i * 3] = 5.5 + rand() * 19.5;
          positions[i * 3 + 1] = 5.8 + rand() * 6.8;
          positions[i * 3 + 2] = -21.0 - rand() * 8.0;
        }

        const c = starPalette[Math.floor(rand() * starPalette.length)];
        const bright = 0.72 + rand() * 0.28;
        colors[i * 3] = c.r * bright;
        colors[i * 3 + 1] = c.g * bright;
        colors[i * 3 + 2] = c.b * bright;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const starMat = new THREE.PointsMaterial({
        map: starTex,
        size: layer === 0 ? 1.55 : 1.15,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
      const points = new THREE.Points(starGeo, starMat);
      points.visible = false;
      skyGroup.add(points);
      this.starLayers.push({ points, mat: starMat, phase: layer * Math.PI * 0.95, baseSize: layer === 0 ? 1.55 : 1.15 });
    }

    this.root.add(skyGroup);
  }

  _redrawSkyGradient(topHex, midHex, horizonHex, bottomHex) {
    if (!this.skyCtx || !this.skyTexture) return;
    const ctx = this.skyCtx;
    const h = this.skyCanvas.height;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, topHex);
    grad.addColorStop(0.28, midHex);
    grad.addColorStop(0.50, horizonHex);
    grad.addColorStop(0.68, bottomHex);
    grad.addColorStop(1.0, bottomHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.skyCanvas.width, h);
    this.skyTexture.needsUpdate = true;
  }

  _buildBaseAndBackdrop() {
    const group = new THREE.Group();
    group.name = 'EnvironmentBase';

    // Warme Diorama-Plattform unter Haus & Garten
    const baseGeo = new THREE.BoxGeometry(31.4, 0.72, 11.8);
    const baseMesh = new THREE.Mesh(baseGeo, this.sharedMaterials.woodDark);
    baseMesh.position.set(4.3, -0.46, 0.15);
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    const trimGeo = new THREE.BoxGeometry(31.8, 0.14, 12.2);
    const trimMesh = new THREE.Mesh(trimGeo, this.sharedMaterials.woodWarm);
    trimMesh.position.set(4.3, -0.14, 0.15);
    trimMesh.receiveShadow = true;
    group.add(trimMesh);

    // Weiter umliegender Wiesen-Horizont
    const farGroundGeo = new THREE.CylinderGeometry(48, 52, 1.2, 48);
    const farGroundMat = new THREE.MeshStandardMaterial({
      color: '#88bc64',
      roughness: 0.96
    });
    this.backdropSeasonMats.farGround = farGroundMat;
    const farGround = new THREE.Mesh(farGroundGeo, farGroundMat);
    farGround.position.set(4, -1.42, -6);
    farGround.receiveShadow = true;
    group.add(farGround);

    // Sanft ansteigende Blumenwiese direkt hinter dem Gartenzaun (für Steg & Blumen-Inseln)
    const meadowMat = new THREE.MeshStandardMaterial({
      color: '#8ec466',
      bumpMap: this.feltBump,
      bumpScale: 0.024,
      roughness: 0.95
    });
    this.backdropSeasonMats.backMeadow = meadowMat;
    const backMeadow = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.56, 6.2), meadowMat);
    backMeadow.position.set(13.5, -0.52, -7.2);
    backMeadow.receiveShadow = true;
    group.add(backMeadow);

    // 3 farblich abgestufte Stop-Motion-Hügelketten (warmes Frühlingsgrün -> zartes Salbei -> fernes Pastell-Blaugrün)
    // Rechts deutlich niedriger & luftiger gestaffelt, damit Himmel, Wolken & Sichelmond im Standard-Frame strahlen!
    const hillGeo = new THREE.SphereGeometry(1, 24, 16);
    const hillLayers = [
      // Ebene 1 (nah, warmes Frühlingsgrün)
      { x: -16.5, y: -1.1, z: -11.5, rx: 10.5, ry: 2.9, rz: 6.0, color: '#87be61', tier: 'near' },
      { x: -3.5, y: -1.15, z: -12.5, rx: 11.5, ry: 2.6, rz: 6.2, color: '#91c66a', tier: 'near' },
      { x: 10.2, y: -1.05, z: -11.6, rx: 8.6, ry: 1.95, rz: 5.2, color: '#8ac164', tier: 'near' },
      { x: 20.8, y: -1.05, z: -11.0, rx: 9.2, ry: 2.25, rz: 5.5, color: '#82b95d', tier: 'near' },
      { x: -20.5, y: -1.1, z: -4.5, rx: 7.5, ry: 2.6, rz: 6.0, color: '#88be64', tier: 'near' },
      // Ebene 2 (mittel, zartes Salbei)
      { x: -12.0, y: -1.25, z: -18.5, rx: 13.5, ry: 3.4, rz: 7.2, color: '#7ea981', tier: 'mid' },
      { x: 3.8, y: -1.2, z: -18.2, rx: 12.2, ry: 2.95, rz: 6.8, color: '#86b289', tier: 'mid' },
      { x: 17.4, y: -1.15, z: -17.6, rx: 11.6, ry: 2.85, rz: 6.8, color: '#7ba67e', tier: 'mid' },
      { x: 28.5, y: -1.2, z: -14.5, rx: 9.8, ry: 2.75, rz: 6.5, color: '#82ad84', tier: 'mid' },
      // Ebene 3 (fern, pastelliges Blaugrün für sanfte atmosphärische Tiefe)
      { x: -14.0, y: -1.35, z: -27.5, rx: 16.5, ry: 4.3, rz: 8.5, color: '#8eb6b5', tier: 'far' },
      { x: 5.5, y: -1.3, z: -28.0, rx: 17.5, ry: 3.9, rz: 8.8, color: '#97bebd', tier: 'far' },
      { x: 23.5, y: -1.25, z: -26.5, rx: 15.5, ry: 4.1, rz: 8.4, color: '#89b1b0', tier: 'far' }
    ];
    const hillMatCache = new Map();
    for (const h of hillLayers) {
      let mat = hillMatCache.get(h.color);
      if (!mat) {
        mat = new THREE.MeshStandardMaterial({
          color: h.color,
          bumpMap: this.feltBump,
          bumpScale: 0.018,
          roughness: 0.95
        });
        hillMatCache.set(h.color, mat);
        if (h.tier === 'near') this.backdropSeasonMats.hillNear.push(mat);
        else if (h.tier === 'mid') this.backdropSeasonMats.hillMid.push(mat);
        else this.backdropSeasonMats.hillFar.push(mat);
      }
      const m = new THREE.Mesh(hillGeo, mat);
      m.position.set(h.x, h.y, h.z);
      m.scale.set(h.rx, h.ry, h.rz);
      m.receiveShadow = true;
      group.add(m);
    }

    // Eine einzige sanfte, breite Stop-Motion-Bergsilhouette am Abschluss — dahinter nur reiner, ruhiger Himmel!
    const mountainBodyMatA = new THREE.MeshStandardMaterial({
      color: '#99b5ca',
      bumpMap: this.feltBump,
      bumpScale: 0.014,
      roughness: 0.97
    });
    const mountainBodyMatB = new THREE.MeshStandardMaterial({
      color: '#8ca9c0',
      bumpMap: this.feltBump,
      bumpScale: 0.014,
      roughness: 0.97
    });
    const mountainSnowMat = new THREE.MeshStandardMaterial({
      color: '#f7f4ee',
      bumpMap: this.feltBump,
      bumpScale: 0.012,
      roughness: 0.95
    });
    this.backdropSeasonMats.mountainBody.push(mountainBodyMatA, mountainBodyMatB);
    this.backdropSeasonMats.mountainSnow.push(mountainSnowMat);

    // Sanft gerundete Filz-Berggipfel (LatheGeometry statt spitzer Kegel) — luftig & ruhig unter Sonne/Mond!
    const buildSoftMountainGeo = (radius, height, maxU = 1.0, rScale = 1.0, yOffset = 0) => {
      const steps = 14;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * maxU;
        const r = radius * u * rScale;
        const y = height * Math.pow(Math.cos(u * Math.PI * 0.5), 1.35) + yOffset;
        pts.push(new THREE.Vector2(r, y));
      }
      return new THREE.LatheGeometry(pts, 22);
    };

    const mountainSpecs = [
      { x: -27.5, z: -39.5, r: 15.0, h: 9.4, mat: mountainBodyMatA, capU: 0.42 },
      { x: -13.0, z: -42.5, r: 16.8, h: 10.8, mat: mountainBodyMatB, capU: 0.44 },
      { x: 2.0, z: -44.0, r: 15.8, h: 8.8, mat: mountainBodyMatA, capU: 0.40 },
      { x: 17.5, z: -43.0, r: 15.5, h: 8.2, mat: mountainBodyMatB, capU: 0.39 },
      { x: 31.5, z: -39.5, r: 14.8, h: 9.0, mat: mountainBodyMatA, capU: 0.41 }
    ];
    for (const mp of mountainSpecs) {
      const mPeak = new THREE.Group();
      mPeak.position.set(mp.x, -1.6, mp.z);
      mPeak.scale.set(1.0, 1.0, 0.66);

      const body = new THREE.Mesh(buildSoftMountainGeo(mp.r, mp.h, 1.0, 1.0, 0), mp.mat);
      const snowCap = new THREE.Mesh(
        buildSoftMountainGeo(mp.r, mp.h, mp.capU, 1.018, 0.06),
        mountainSnowMat
      );
      mPeak.add(body, snowCap);
      group.add(mPeak);
    }

    // Gemütlicher geschwungener Gartenweg & kleiner Holz-Steg hinter dem Gartenzaun
    const pathGroup = new THREE.Group();
    pathGroup.name = 'GardenBackPathway';
    const pathStoneMat = new THREE.MeshStandardMaterial({
      color: '#d4c3a7',
      bumpMap: this.feltBump,
      bumpScale: 0.02,
      roughness: 0.9
    });
    const pathSteps = [
      [7.8, -5.65, 0.44, 0.12],
      [8.75, -5.9, 0.4, -0.15],
      [9.65, -6.15, 0.42, 0.2],
      [15.4, -6.45, 0.44, -0.18],
      [16.35, -6.2, 0.4, 0.14],
      [17.3, -5.9, 0.42, -0.1]
    ];
    for (const [px, pz, pr, rot] of pathSteps) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(pr * 0.92, pr * 1.06, 0.06, 9), pathStoneMat);
      st.scale.set(1.22, 1, 0.86);
      st.position.set(px, -0.22, pz);
      st.rotation.y = rot;
      st.receiveShadow = true;
      pathGroup.add(st);
    }

    // Kleiner gewölbter Holz-Steg (x: 10.4..14.6, z ≈ -6.45) mit niedlichen Pföstchen
    const plankGeo = new THREE.BoxGeometry(0.32, 0.065, 0.98);
    const plankCount = 11;
    for (let i = 0; i < plankCount; i++) {
      const frac = i / (plankCount - 1);
      const bx = 10.55 + frac * 4.0;
      const archY = Math.sin(frac * Math.PI) * 0.24;
      const bz = -6.25 - Math.sin(frac * Math.PI) * 0.42;
      const plank = new THREE.Mesh(
        plankGeo,
        i % 2 === 0 ? this.sharedMaterials.woodWarm : this.sharedMaterials.woodLight
      );
      plank.position.set(bx, -0.16 + archY, bz);
      plank.rotation.y = Math.cos(frac * Math.PI) * 0.18;
      plank.rotation.z = Math.cos(frac * Math.PI) * 0.12;
      plank.castShadow = true;
      plank.receiveShadow = true;
      pathGroup.add(plank);
    }
    const railPostGeo = new THREE.CylinderGeometry(0.042, 0.05, 0.56, 8);
    for (const frac of [0.08, 0.5, 0.92]) {
      const bx = 10.55 + frac * 4.0;
      const archY = Math.sin(frac * Math.PI) * 0.24;
      const bz = -6.25 - Math.sin(frac * Math.PI) * 0.42;
      for (const side of [-0.46, 0.46]) {
        const post = new THREE.Mesh(railPostGeo, this.sharedMaterials.woodDark);
        post.position.set(bx, 0.08 + archY, bz + side);
        post.castShadow = true;
        pathGroup.add(post);
      }
    }
    // Sanfte hölzerne Geländer-Handläufe am Steg
    for (const side of [-0.46, 0.46]) {
      const railCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(10.85, 0.34, -6.34 + side),
        new THREE.Vector3(12.55, 0.54, -6.67 + side),
        new THREE.Vector3(14.25, 0.34, -6.34 + side)
      ]);
      const railMesh = new THREE.Mesh(
        new THREE.TubeGeometry(railCurve, 16, 0.026, 6, false),
        this.sharedMaterials.woodWarm
      );
      railMesh.castShadow = true;
      pathGroup.add(railMesh);
    }
    group.add(pathGroup);

    // 15 niedliche 3D-Filz-Bäumchen, Zypressen & blühende Büsche auf den gestaffelten Hügeln!
    const neutralFelt = createFeltTexture('#f5f5f5', '#e4e4e4', false);
    const cypressMatA = new THREE.MeshStandardMaterial({
      color: '#598d5d',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      roughness: 0.9
    });
    const cypressMatB = new THREE.MeshStandardMaterial({
      color: '#6b9c6e',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      roughness: 0.9
    });
    const blossomMat = new THREE.MeshStandardMaterial({
      color: '#f5c2cf',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.028,
      roughness: 0.9
    });
    const sageCanopyMat = new THREE.MeshStandardMaterial({
      color: '#74a379',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      roughness: 0.9
    });
    const outdoorBushMatA = new THREE.MeshStandardMaterial({
      color: '#69a653',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      roughness: 0.88
    });
    const outdoorBushMatB = new THREE.MeshStandardMaterial({
      color: '#86bf61',
      map: neutralFelt,
      bumpMap: this.feltBump,
      bumpScale: 0.026,
      roughness: 0.88
    });
    this.backdropSeasonMats.cypressA = cypressMatA;
    this.backdropSeasonMats.cypressB = cypressMatB;
    this.backdropSeasonMats.blossom = blossomMat;
    this.backdropSeasonMats.sage = sageCanopyMat;
    this.backdropSeasonMats.bushA = outdoorBushMatA;
    this.backdropSeasonMats.bushB = outdoorBushMatB;
    this.outdoorFoliageMats = {
      bushA: outdoorBushMatA,
      bushB: outdoorBushMatB
    };
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.17, 1.0, 9);
    const puffGeo = new THREE.SphereGeometry(1, 14, 12);
    const cypressConeGeo = new THREE.ConeGeometry(0.46, 1.35, 12);
    const bloomDotGeo = new THREE.SphereGeometry(0.085, 8, 6);
    const bloomColors = ['#fff9e6', '#ffde73', '#ffa8bf', '#d2b8ff'].map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65 })
    );

    const buildFeltTree = (x, y, z, scale, style, idx) => {
      const tree = new THREE.Group();
      tree.position.set(x, y, z);
      tree.scale.setScalar(scale);

      if (style === 'cypress') {
        const tr = new THREE.Mesh(trunkGeo, this.sharedMaterials.woodDark);
        tr.scale.set(0.75, 0.65, 0.75);
        tr.position.y = 0.32;
        const cMat = idx % 2 === 0 ? cypressMatA : cypressMatB;
        const lower = new THREE.Mesh(cypressConeGeo, cMat);
        lower.scale.set(1.05, 1.0, 1.05);
        lower.position.y = 1.15;
        const mid = new THREE.Mesh(cypressConeGeo, cMat);
        mid.scale.set(0.84, 1.05, 0.84);
        mid.position.y = 1.72;
        const tip = new THREE.Mesh(puffGeo, cMat);
        tip.scale.set(0.24, 0.42, 0.24);
        tip.position.y = 2.38;
        tree.add(tr, lower, mid, tip);
      } else if (style === 'blossom' || style === 'round') {
        const tr = new THREE.Mesh(trunkGeo, this.sharedMaterials.woodDark);
        tr.position.y = 0.5;
        const cMat =
          style === 'blossom'
            ? blossomMat
            : idx % 3 === 0
              ? outdoorBushMatA
              : idx % 3 === 1
                ? outdoorBushMatB
                : sageCanopyMat;
        const mainPuff = new THREE.Mesh(puffGeo, cMat);
        mainPuff.scale.set(0.82, 0.76, 0.8);
        mainPuff.position.set(0, 1.38, 0);
        const sideL = new THREE.Mesh(puffGeo, cMat);
        sideL.scale.set(0.56, 0.52, 0.55);
        sideL.position.set(-0.48, 1.18, 0.14);
        const sideR = new THREE.Mesh(puffGeo, cMat);
        sideR.scale.set(0.54, 0.5, 0.52);
        sideR.position.set(0.46, 1.22, -0.1);
        const topPuff = new THREE.Mesh(puffGeo, cMat);
        topPuff.scale.set(0.52, 0.48, 0.5);
        topPuff.position.set(0.06, 1.84, 0.04);
        tree.add(tr, mainPuff, sideL, sideR, topPuff);
      } else {
        // Blühender Filz-Busch
        const bMat = idx % 2 === 0 ? outdoorBushMatA : outdoorBushMatB;
        const tufts = [
          [0, 0.42, 0, 0.72, 0.54, 0.68],
          [-0.48, 0.34, 0.18, 0.48, 0.4, 0.46],
          [0.46, 0.36, -0.14, 0.5, 0.42, 0.48]
        ];
        for (const [tx, ty, tz, sx, sy, sz] of tufts) {
          const tMesh = new THREE.Mesh(puffGeo, bMat);
          tMesh.position.set(tx, ty, tz);
          tMesh.scale.set(sx, sy, sz);
          tree.add(tMesh);
        }
        const dotMat = bloomColors[idx % bloomColors.length];
        const dotPos = [
          [-0.28, 0.68, 0.48],
          [0.18, 0.8, 0.42],
          [0.45, 0.58, 0.24],
          [-0.42, 0.52, 0.32],
          [0.02, 0.9, 0.12]
        ];
        for (const [dx, dy, dz] of dotPos) {
          const dot = new THREE.Mesh(bloomDotGeo, dotMat);
          dot.position.set(dx, dy, dz);
          tree.add(dot);
        }
      }

      setShadows(tree, true, true);
      group.add(tree);
    };

    // 15 liebevoll gestaffelte Bäumchen, Zypressen & blühende Büsche über Nah-, Mittel- & Seiten-Hügel
    const landscapeTrees = [
      // Nah hinter dem Garten & Steg (z ≈ -8.2..-11.8)
      [7.8, 0.18, -9.2, 1.05, 'cypress'],
      [9.1, 0.36, -10.8, 1.25, 'round'],
      [10.9, 0.42, -10.2, 0.95, 'bush'],
      [13.4, 0.32, -9.6, 1.12, 'blossom'],
      [15.6, 0.15, -9.0, 1.02, 'cypress'],
      [17.8, 0.38, -10.4, 1.22, 'round'],
      [19.8, 0.55, -9.8, 1.15, 'bush'],
      [22.4, 0.62, -10.6, 1.32, 'cypress'],
      // Mittlere Salbei-Hügelkette (z ≈ -14.8..-17.5)
      [8.4, 1.05, -16.2, 1.28, 'round'],
      [12.4, 1.12, -15.6, 1.18, 'cypress'],
      [16.2, 1.22, -16.4, 1.36, 'round'],
      [20.2, 1.15, -15.4, 1.16, 'blossom'],
      // Flanken links & rechts des Dioramas für runde Stop-Motion-Rahmung
      [-13.0, 0.15, -4.4, 1.28, 'round'],
      [-12.4, 0.05, 1.8, 1.08, 'bush'],
      [20.6, 0.18, -2.4, 1.18, 'bush']
    ];
    for (let i = 0; i < landscapeTrees.length; i++) {
      const [tx, ty, tz, sc, style] = landscapeTrees[i];
      buildFeltTree(tx, ty, tz, sc, style, i);
    }

    // Kleine dekorative Blumen-Inseln entlang des Weges hinter dem Zaun
    const flowerIslands = [
      [8.6, -5.2], [11.4, -5.45], [14.2, -5.4], [16.9, -5.25], [12.8, -7.45]
    ];
    for (let i = 0; i < flowerIslands.length; i++) {
      const [ix, iz] = flowerIslands[i];
      const island = new THREE.Group();
      island.position.set(ix, -0.24, iz);
      const pad = new THREE.Mesh(
        puffGeo,
        i % 2 === 0 ? outdoorBushMatB : outdoorBushMatA
      );
      pad.scale.set(0.46, 0.16, 0.36);
      pad.position.y = 0.06;
      island.add(pad);
      for (let b = 0; b < 4; b++) {
        const a = (b / 4) * Math.PI * 2 + i * 0.7;
        const bl = new THREE.Mesh(bloomDotGeo, bloomColors[(i + b) % bloomColors.length]);
        bl.scale.setScalar(0.85);
        bl.position.set(Math.cos(a) * 0.24, 0.18 + (b % 2) * 0.04, Math.sin(a) * 0.18);
        island.add(bl);
        this.gardenBorderBlooms.push(bl);
      }
      setShadows(island, true, true);
      group.add(island);
    }

    this.root.add(group);
  }

  _registerHoverTarget(obj, info) {
    if (!obj || !info) return obj;
    tagTree(obj, { hoverInfo: { ...info } });
    if (!this.hoverTargets.includes(obj)) {
      this.hoverTargets.push(obj);
    }
    return obj;
  }

  _registerClimbableSurface(mesh, room = 'living', extra = null) {
    if (!mesh) return mesh;
    mesh.userData = {
      ...mesh.userData,
      surfaceRoom: room,
      climbSurface: true,
      ...(extra || {})
    };
    this.climbableSurfaceMeshes.push(mesh);
    return mesh;
  }

  _registerPetDropTarget(obj, petDrop) {
    if (!obj || !petDrop) return obj;
    const payload = { ...petDrop };
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData = {
          ...child.userData,
          petDrop: { ...payload }
        };
        if (!this.petDropStaticMeshes.includes(child)) {
          this.petDropStaticMeshes.push(child);
        }
      }
    });
    return obj;
  }

  _buildFloorRaycasters() {
    // Unsichtbare, exakt platzierte Boden-Meshes für Raycasting pro Raum
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false
    });

    const configs = [
      { room: 'living', x: -5.5, y: 0.01, z: 0, w: 9.0, d: 7.2 },
      { room: 'kitchen', x: 2.75, y: 0.01, z: 0, w: 7.5, d: 7.2 },
      { room: 'garden', x: 12.6, y: 0.01, z: 0.2, w: 12.2, d: 10.2 },
      { room: 'loft', x: -1.75, y: 4.36, z: -0.1, w: 16.5, d: 6.6 },
      { room: 'bedroom', x: -5.1, y: 8.36, z: -0.05, w: 9.2, d: 6.4, upper: true },
      { room: 'atelier', x: 3.1, y: 8.36, z: -0.05, w: 6.8, d: 6.4, upper: true }
    ];

    for (const cfg of configs) {
      const geo = new THREE.PlaneGeometry(cfg.w, cfg.d);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, hitMat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.userData = { floorRoom: cfg.room };
      mesh.name = `FloorRaycast_${cfg.room}`;
      if (cfg.upper) mesh.visible = false;
      this.root.add(mesh);
      if (cfg.room === 'bedroom') this.bedroomFloorRaycaster = mesh;
      else if (cfg.room === 'atelier') this.atelierFloorRaycaster = mesh;
      else this.floorMeshes.push(mesh);
    }
  }

  _buildWallRaycasters() {
    // Unsichtbare Wand-Raycasting-Meshes für gestochen scharfes Wand-Laserpointer-Spiel!
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false
    });

    const wallConfigs = [
      // Rückwand Wohnzimmer (x: -10..-1, y: 0..4.2, z: -3.48) -> Normale +Z
      { room: 'living', name: 'WallRaycast_living_back', w: 9.0, h: 4.2, x: -5.5, y: 2.1, z: -3.48, rotY: 0 },
      // Linke Wand Wohnzimmer (x: -9.85, y: 0..4.2, z: -3.5..3.5) -> Normale +X
      { room: 'living', name: 'WallRaycast_living_left', w: 7.0, h: 4.2, x: -9.85, y: 2.1, z: 0.0, rotY: Math.PI / 2 },
      // Rückwand Küche (x: -1..6.5, y: 0..4.2, z: -3.48) -> Normale +Z
      { room: 'kitchen', name: 'WallRaycast_kitchen_back', w: 7.5, h: 4.2, x: 2.75, y: 2.1, z: -3.48, rotY: 0 },
      // Rückwand Dachboden (x: -10..6.5, y: 4.35..7.5, z: -3.35) -> Normale +Z
      { room: 'loft', name: 'WallRaycast_loft_back', w: 16.5, h: 3.15, x: -1.75, y: 5.925, z: -3.35, rotY: 0 },
      // Rückwand 2. OG Schlafzimmer (x: -10..0, y: 8.35..11.5, z: -3.38) -> Normale +Z
      { room: 'bedroom', name: 'WallRaycast_bedroom_back', w: 9.8, h: 3.15, x: -5.0, y: 9.92, z: -3.38, rotY: 0, upper: true },
      // Rückwand 2. OG Atelier (x: 0..6.5, y: 8.35..11.5, z: -3.38) -> Normale +Z
      { room: 'atelier', name: 'WallRaycast_atelier_back', w: 6.6, h: 3.15, x: 3.2, y: 9.92, z: -3.38, rotY: 0, upper: true }
    ];

    for (const cfg of wallConfigs) {
      const geo = new THREE.PlaneGeometry(cfg.w, cfg.h);
      const mesh = new THREE.Mesh(geo, hitMat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      if (cfg.rotY) mesh.rotation.y = cfg.rotY;
      mesh.userData = { wallRoom: cfg.room };
      mesh.name = cfg.name;
      if (cfg.upper) mesh.visible = false;
      this.root.add(mesh);
      if (cfg.room === 'bedroom') this.bedroomWallRaycaster = mesh;
      else if (cfg.room === 'atelier') this.atelierWallRaycaster = mesh;
      else this.wallMeshes.push(mesh);
    }
  }

  _setupPlacementPreview() {
    this.previewGroup = new THREE.Group();
    this.previewGroup.name = 'PlacementPreview';
    this.previewGroup.visible = false;
    this.root.add(this.previewGroup);

    this.previewCurrentItemId = null;
    this.previewMat = new THREE.MeshStandardMaterial({
      color: '#4de088',
      emissive: '#22a65a',
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.52,
      roughness: 0.4,
      depthWrite: false
    });
    this.previewRingMat = new THREE.MeshBasicMaterial({
      color: '#4de088',
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.previewModelHolder = new THREE.Group();
    this.previewRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.68, 32), this.previewRingMat);
    this.previewRing.rotation.x = -Math.PI / 2;
    this.previewRing.position.y = 0.04;
    this.previewGroup.add(this.previewModelHolder, this.previewRing);
  }

  _setupPetDropZone() {
    this.petDropZoneGroup = new THREE.Group();
    this.petDropZoneGroup.name = 'PetDropZone';
    this.petDropZoneGroup.visible = false;
    this.petDropZoneGroup.renderOrder = 15;

    // 1. Leuchtender runder Zielring (Torus + flacher Boden-Ring, Radius 0.42)
    this.petDropRingMat = new THREE.MeshBasicMaterial({
      color: '#5cd68d',
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const torusRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 12, 36), this.petDropRingMat);
    torusRing.rotation.x = Math.PI / 2;
    torusRing.position.y = 0.018;

    this.petDropFlatRingMat = new THREE.MeshBasicMaterial({
      color: '#ffe082',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const flatRing = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.44, 36), this.petDropFlatRingMat);
    flatRing.rotation.x = -Math.PI / 2;
    flatRing.position.y = 0.01;

    // 2. Innerer pulsierender Zielpunkt
    this.petDropDotMat = new THREE.MeshBasicMaterial({
      color: '#ffe082',
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.petDropDotMesh = new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), this.petDropDotMat);
    this.petDropDotMesh.rotation.x = -Math.PI / 2;
    this.petDropDotMesh.position.y = 0.016;

    // 3. Zarter halbtransparenter vertikaler Zielstrahl/Lichtkegel (Höhe 0.95, depthWrite: false)
    this.petDropBeamTex = createDropBeamTexture();
    this.petDropBeamMat = new THREE.MeshBasicMaterial({
      color: '#5cd68d',
      map: this.petDropBeamTex,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.petDropBeamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.42, 0.95, 24, 1, true),
      this.petDropBeamMat
    );
    this.petDropBeamMesh.position.y = 0.475;

    this.petDropZoneGroup.add(torusRing, flatRing, this.petDropDotMesh, this.petDropBeamMesh);
    this.root.add(this.petDropZoneGroup);
  }

  /**
   * Zeigt oder versteckt die leuchtende 3D-Absetz-Zielzone für hochgehobene Tiere.
   * @param {{ x: number, y: number, z: number, valid?: boolean } | null} zone
   */
  setPetDropZone(zone) {
    if (!this.petDropZoneGroup) return;
    if (!zone) {
      this.petDropZoneGroup.visible = false;
      return;
    }
    const valid = zone.valid !== false;
    this._petDropValid = valid;

    const ringHex = valid ? '#5cd68d' : '#e86f68';
    const accentHex = valid ? '#ffe082' : '#f29a94';
    const beamHex = valid ? '#7ce6a6' : '#e86f68';

    this.petDropRingMat?.color.set(ringHex);
    this.petDropFlatRingMat?.color.set(accentHex);
    this.petDropDotMat?.color.set(accentHex);
    this.petDropBeamMat?.color.set(beamHex);

    const x = Number.isFinite(zone.x) ? zone.x : 0;
    const y = Number.isFinite(zone.y) ? zone.y : 0;
    const z = Number.isFinite(zone.z) ? zone.z : 0;
    this.petDropZoneGroup.position.set(x, y + 0.025, z);
    this.petDropZoneGroup.visible = true;
  }

  /**
   * Schaltet die Obergeschoss-Lichter (`loft`, `bedroom`, `atelier`) weich um.
   */
  setRoomLights(lights = {}) {
    if (!lights || typeof lights !== 'object') return;
    for (const key of ['loft', 'bedroom', 'atelier']) {
      if (typeof lights[key] === 'boolean') {
        this.roomLights[key] = lights[key];
      }
    }
  }

  /**
   * Löst ein kurzes realistisches Doppel-Aufblitzen (ca. 0.22–0.24s) am Gewitterhimmel & auf der Szene aus.
   */
  triggerLightningFlash(intensity = 0.9) {
    const clamped = Math.max(0.2, Math.min(1.5, Number.isFinite(Number(intensity)) ? Number(intensity) : 0.9));
    this._lightningIntensity = clamped;
    this._lightningDuration = 0.24;
    this._lightningTimer = this._lightningDuration;
  }

  // --- Öffentliche API ---

  setTvOn(isOn) {
    this.tvOn = !!isOn;
    if (this.tvContentGroup) {
      this.tvContentGroup.visible = this.tvOn;
    }
    if (this.tvScreenMat) {
      this.tvScreenMat.color.set(this.tvOn ? '#1e88b8' : '#1b242c');
      this.tvScreenMat.emissive.set(this.tvOn ? '#22a6de' : '#000000');
      this.tvScreenMat.emissiveIntensity = this.tvOn ? 0.72 : 0;
    }
    if (this.tvLedMat) {
      this.tvLedMat.color.set(this.tvOn ? '#6df593' : '#c95353');
    }
    if (this.tvGlowLight) {
      this.tvGlowLight.intensity = this.tvOn ? 0.48 : 0;
    }
  }

  updateBowls(foodLevel = 1, waterLevel = 1) {
    this.foodLevel = Math.max(0, Math.min(1, Number(foodLevel) || 0));
    this.waterLevel = Math.max(0, Math.min(1, Number(waterLevel) || 0));

    if (this.foodFillGroup) {
      if (this.foodLevel <= 0.02) {
        this.foodFillGroup.visible = false;
      } else {
        this.foodFillGroup.visible = true;
        const s = 0.55 + this.foodLevel * 0.45;
        this.foodFillGroup.scale.set(s, 0.35 + this.foodLevel * 0.75, s);
        this.foodFillGroup.position.y = 0.13 + this.foodLevel * 0.032;
      }
    }

    if (this.waterFillMesh) {
      if (this.waterLevel <= 0.02) {
        this.waterFillMesh.visible = false;
      } else {
        this.waterFillMesh.visible = true;
        this.waterFillMesh.position.y = 0.125 + this.waterLevel * 0.034;
        const r = 0.72 + this.waterLevel * 0.28;
        this.waterFillMesh.scale.set(r, 1, r);
      }
    }

    if (this._autoFeederFoodFill) {
      if (this.foodLevel <= 0.02) {
        this._autoFeederFoodFill.visible = false;
      } else {
        this._autoFeederFoodFill.visible = true;
        const s = 0.56 + this.foodLevel * 0.44;
        this._autoFeederFoodFill.scale.set(s, 0.36 + this.foodLevel * 0.72, s);
        this._autoFeederFoodFill.position.y = 0.108 + this.foodLevel * 0.032;
      }
    }

    if (this._autoFeederWaterFill) {
      if (this.waterLevel <= 0.02) {
        this._autoFeederWaterFill.visible = false;
      } else {
        this._autoFeederWaterFill.visible = true;
        this._autoFeederWaterFill.position.y = 0.112 + this.waterLevel * 0.034;
        const r = 0.74 + this.waterLevel * 0.26;
        this._autoFeederWaterFill.scale.set(r, 1, r);
      }
    }
  }

  updateLitter(dirtLevel = 0) {
    this.litterDirt = Math.max(0, Math.min(1, Number(dirtLevel) || 0));

    if (this.litterClumps && this.litterClumps.length) {
      for (const c of this.litterClumps) {
        if (this.litterDirt < c.threshold) {
          c.mesh.visible = false;
        } else {
          c.mesh.visible = true;
          const growth = Math.min(1, (this.litterDirt - c.threshold) / 0.18);
          const s = 0.55 + growth * 0.45;
          c.mesh.scale.set(c.baseScale[0] * s, c.baseScale[1] * s, c.baseScale[2] * s);
        }
      }
    }

    if (this.litterBedMat) {
      this._tmpColor.copy(this._litterCleanColor).lerp(this._litterDirtyColor, this.litterDirt * 0.65);
      this.litterBedMat.color.copy(this._tmpColor);
    }
  }

  _isRoomUnlocked(room) {
    if (room === 'kitchen') return !!this.kitchenUnlocked;
    if (room === 'garden') return !!this.gardenUnlocked;
    if (room === 'loft') return !!this.loftUnlocked;
    if (room === 'bedroom') return !!this.bedroomUnlocked;
    if (room === 'atelier') return !!this.atelierUnlocked;
    return true;
  }

  _syncKitchenInteractors() {
    const unlocked = !!this.kitchenUnlocked;
    if (this.kitchenLockedGroup) this.kitchenLockedGroup.visible = !unlocked;
    if (this.bowlsGroup) {
      this.bowlsGroup.visible = unlocked && !this._machineNodes.has('autoFeeder');
    }
    if (this.litterGroup) {
      this.litterGroup.visible = unlocked && !this._machineNodes.has('selfCleanLitter');
    }
  }

  _syncGardenLockVisuals() {
    const unlocked = !!this.gardenUnlocked;
    if (this.gardenLockedGroup) this.gardenLockedGroup.visible = !unlocked;
    if (this.gardenOpenDoorsGroup) this.gardenOpenDoorsGroup.visible = unlocked;
  }

  /**
   * Zentrale Raum-Freischaltung für alle Räume des Puppenhauses (Küche, Garten, Dachboden, Schlafzimmer, Atelier).
   * Behält `setLoftUnlocked` & `setUpperRoomsUnlocked` zu 100 % abwärtskompatibel.
   */
  setRoomUnlockStates({
    kitchen = true,
    garden = true,
    loft = false,
    bedroom = false,
    atelier = false
  } = {}) {
    const prevKitchen = this.kitchenUnlocked;
    const prevGarden = this.gardenUnlocked;

    this.kitchenUnlocked = !!kitchen;
    this.gardenUnlocked = !!garden;

    this._syncKitchenInteractors();
    this._syncGardenLockVisuals();

    // Spektakuläres Aufstrahlen & sanftes Aufschwingen beim Freischalten!
    if (!prevKitchen && this.kitchenUnlocked) {
      this._kitchenUnlockFlash = 1.6;
    }
    if (!prevGarden && this.gardenUnlocked) {
      this._gardenUnlockFlash = 1.15;
    }

    this.setLoftUnlocked(loft);
    this.setUpperRoomsUnlocked(bedroom, atelier);
    this._syncFurnitureRoomVisibility();
  }

  setLoftUnlocked(unlocked) {
    this.loftUnlocked = !!unlocked;
    if (this.loftLockedGroup) this.loftLockedGroup.visible = !this.loftUnlocked;
    if (this.loftUnlockedGroup) this.loftUnlockedGroup.visible = this.loftUnlocked;
    if (this.loftUpperHintSign) {
      this.loftUpperHintSign.visible = this.loftUnlocked && !(this.bedroomUnlocked || this.atelierUnlocked);
    }
    this._syncFurnitureRoomVisibility();
  }

  /**
   * Schaltet das neue 2. Obergeschoss (Traum-Schlafzimmer & Seifenblasen-Atelier) dynamisch frei
   * und hebt das Giebeldach sauber nach oben, sobald mindestens ein Raum im 2. Stock frei ist.
   */
  setUpperRoomsUnlocked(bedroomUnlocked = false, atelierUnlocked = false) {
    this.bedroomUnlocked = !!bedroomUnlocked;
    this.atelierUnlocked = !!atelierUnlocked;
    const hasUpper = this.bedroomUnlocked || this.atelierUnlocked;

    if (this.classicLoftRoofGroup) this.classicLoftRoofGroup.visible = !hasUpper;
    if (this.upperFloorGroup) this.upperFloorGroup.visible = hasUpper;
    if (this.loftUpperHintSign) {
      this.loftUpperHintSign.visible = this.loftUnlocked && !hasUpper;
    }

    if (this.bedroomUnlockedGroup) this.bedroomUnlockedGroup.visible = this.bedroomUnlocked;
    if (this.bedroomLockedGroup) this.bedroomLockedGroup.visible = !this.bedroomUnlocked;
    if (this.atelierUnlockedGroup) this.atelierUnlockedGroup.visible = this.atelierUnlocked;
    if (this.atelierLockedGroup) this.atelierLockedGroup.visible = !this.atelierUnlocked;

    if (this.atelierGlassRoofGroup) this.atelierGlassRoofGroup.visible = this.atelierUnlocked;
    if (this.atelierClosedRoofGroup) this.atelierClosedRoofGroup.visible = !this.atelierUnlocked;

    if (this.bedroomFloorRaycaster) this.bedroomFloorRaycaster.visible = this.bedroomUnlocked;
    if (this.atelierFloorRaycaster) this.atelierFloorRaycaster.visible = this.atelierUnlocked;
    if (this.bedroomWallRaycaster) this.bedroomWallRaycaster.visible = this.bedroomUnlocked;
    if (this.atelierWallRaycaster) this.atelierWallRaycaster.visible = this.atelierUnlocked;
    this._syncFurnitureRoomVisibility();
  }

  /**
   * Lässt die Türen des Geheimen Socken-Kleiderschranks kurz schwungvoll auf- & wieder zuschwingen!
   */
  pulseSecretCloset() {
    this._closetPulseTimer = 2.6;
  }

  /**
   * Aktiviert / deaktiviert die Magische Seifenblasen-Maschine im Atelier (drehender Ring + Leuchtjuwel).
   */
  setBubbleMachineActive(active) {
    this._bubbleMachineActive = !!active;
    if (this.bubbleMachineJewelMat && !this._bubbleMachineActive) {
      this.bubbleMachineJewelMat.emissiveIntensity = 0.25;
    }
  }

  triggerLoftMobileSwing(impulse = 1.0) {
    const imp = Number.isFinite(impulse) ? impulse : 1.0;
    this._loftMobileSwingVel = Math.max(-7.0, Math.min(7.0, this._loftMobileSwingVel + imp * 4.2));
  }

  setMusicBoxActive(active) {
    this._musicBoxActive = !!active;
    if (this.loftMusicBoxGlowRing) {
      this.loftMusicBoxGlowRing.visible = this._musicBoxActive;
    }
    if (this.loftMusicBoxGlowMat && !this._musicBoxActive) {
      this.loftMusicBoxGlowMat.opacity = 0;
      this.loftMusicBoxGlowMat.emissiveIntensity = 0;
    }
  }

  _isHierarchyVisible(obj) {
    let cur = obj;
    while (cur) {
      if (cur.visible === false) return false;
      cur = cur.parent;
    }
    return true;
  }

  setGardenUpgraded(upgraded) {
    this.gardenUpgraded = !!upgraded;
    if (this.gardenUpgradeGroup) this.gardenUpgradeGroup.visible = this.gardenUpgraded;
  }

  /**
   * Wechselt die 3D-Jahreszeit im Garten & Hintergrund-Diorama (`spring`, `summer`, `autumn`, `winter`).
   */
  setSeason(season) {
    const valid = season === 'spring' || season === 'summer' || season === 'autumn' || season === 'winter'
      ? season
      : 'spring';
    this.currentSeason = valid;

    const presets = {
      spring: {
        grass: '#84be62',
        grassEmissive: '#182c10',
        grassEmissiveInt: 0.06,
        treeLeaves: ['#7ec15c', '#99d570', '#6db250'],
        treeEmissive: '#182e10',
        treeEmissiveInt: 0.05,
        pond: '#5cc2d6',
        pondEmissive: '#1e5e78',
        pondEmissiveInt: 0.24,
        pondRoughness: 0.08,
        farGround: '#88bc64',
        backMeadow: '#8ec466',
        hillNear: ['#87be61', '#91c66a', '#8ac164', '#82b95d', '#88be64'],
        hillMid: ['#7ea981', '#86b289', '#7ba67e', '#82ad84'],
        hillFar: ['#8eb6b5', '#97bebd', '#89b1b0'],
        cypressA: '#598d5d',
        cypressB: '#6b9c6e',
        blossom: '#f5c2cf',
        sage: '#74a379',
        bushA: '#69a653',
        bushB: '#86bf61',
        bushEmissive: '#14260e',
        bushEmissiveInt: 0.05
      },
      summer: {
        grass: '#6fa94f',
        grassEmissive: '#14260c',
        grassEmissiveInt: 0.06,
        treeLeaves: ['#529640', '#6fb352', '#448236'],
        treeEmissive: '#11240a',
        treeEmissiveInt: 0.05,
        pond: '#4ab8d4',
        pondEmissive: '#175c7a',
        pondEmissiveInt: 0.28,
        pondRoughness: 0.07,
        farGround: '#72aa52',
        backMeadow: '#79b456',
        hillNear: ['#6ea84f', '#7ab558', '#72ad52', '#68a24a', '#70aa50'],
        hillMid: ['#6b9d71', '#74a67a', '#66986d', '#6fa074'],
        hillFar: ['#80adad', '#89b6b6', '#7ba7a7'],
        cypressA: '#497c4d',
        cypressB: '#598c5d',
        blossom: '#7bb563',
        sage: '#639568',
        bushA: '#549642',
        bushB: '#72b554',
        bushEmissive: '#10210a',
        bushEmissiveInt: 0.05
      },
      autumn: {
        grass: '#a19c4d',
        grassEmissive: '#2e240c',
        grassEmissiveInt: 0.08,
        treeLeaves: ['#e6ae35', '#c8582a', '#e6802e'],
        treeEmissive: '#3d1c08',
        treeEmissiveInt: 0.1,
        pond: '#5b9eb0',
        pondEmissive: '#1e4a59',
        pondEmissiveInt: 0.2,
        pondRoughness: 0.12,
        farGround: '#9f964e',
        backMeadow: '#ab9f52',
        hillNear: ['#a89a4e', '#b5a354', '#a6964b', '#9d8e47', '#ac9b50'],
        hillMid: ['#9e8958', '#a8925e', '#968253', '#a18b5a'],
        hillFar: ['#98a6a4', '#a2afac', '#919f9e'],
        cypressA: '#6c7c48',
        cypressB: '#85884a',
        blossom: '#e49642',
        sage: '#c9883b',
        bushA: '#cc682e',
        bushB: '#e3a53a',
        bushEmissive: '#381907',
        bushEmissiveInt: 0.09
      },
      winter: {
        grass: '#eef5fc',
        grassEmissive: '#bdd6f2',
        grassEmissiveInt: 0.18,
        treeLeaves: ['#f2f7fc', '#dce8f5', '#e8f1fa'],
        treeEmissive: '#b2cde8',
        treeEmissiveInt: 0.17,
        pond: '#b4e4f4',
        pondEmissive: '#6ca8cc',
        pondEmissiveInt: 0.28,
        pondRoughness: 0.16,
        farGround: '#e6f0fa',
        backMeadow: '#edf4fc',
        hillNear: ['#eaf3fc', '#f1f7fd', '#e6f0fa', '#e1ecf8', '#ecf4fc'],
        hillMid: ['#d9e7f4', '#e0ecf7', '#d2e2f1', '#dbe8f5'],
        hillFar: ['#c6d9ea', '#cfe0ef', '#bfd3e6'],
        cypressA: '#9ab5c9',
        cypressB: '#b9cfe0',
        blossom: '#eef5fc',
        sage: '#dbe8f5',
        bushA: '#e4eff9',
        bushB: '#f2f7fc',
        bushEmissive: '#b4cde8',
        bushEmissiveInt: 0.15
      }
    };

    const p = presets[valid];

    if (this.gardenGrassMat) {
      this.gardenGrassMat.color.set(p.grass);
      this.gardenGrassMat.emissive.set(p.grassEmissive);
      this.gardenGrassMat.emissiveIntensity = p.grassEmissiveInt;
      this.gardenGrassMat.needsUpdate = true;
    }

    for (let i = 0; i < this.treeLeafMats.length; i++) {
      const mat = this.treeLeafMats[i];
      if (!mat) continue;
      mat.color.set(p.treeLeaves[i % p.treeLeaves.length]);
      mat.emissive.set(p.treeEmissive);
      mat.emissiveIntensity = p.treeEmissiveInt;
      mat.needsUpdate = true;
    }

    if (this.appleBlossomGroup) {
      this.appleBlossomGroup.visible = valid === 'spring';
    }
    for (const apple of this.appleMeshes) {
      if (apple) apple.visible = valid === 'summer';
    }

    if (this.pondWaterMat) {
      this.pondWaterMat.color.set(p.pond);
      this.pondWaterMat.emissive.set(p.pondEmissive);
      this.pondWaterMat.emissiveIntensity = p.pondEmissiveInt;
      this.pondWaterMat.roughness = p.pondRoughness;
      this.pondWaterMat.needsUpdate = true;
    }
    if (this.pondLotusGroup) {
      this.pondLotusGroup.visible = valid !== 'winter';
    }

    for (const key of ['spring', 'summer', 'autumn', 'winter']) {
      if (this.seasonPropGroups[key]) {
        this.seasonPropGroups[key].visible = key === valid;
      }
    }

    const showBorderBlooms = valid !== 'winter';
    for (const bl of this.gardenBorderBlooms) {
      if (bl) bl.visible = showBorderBlooms;
    }

    // Hintergrund-Hügel, Wiesen & Außen-Büsche harmonisch mitfärben
    const bm = this.backdropSeasonMats;
    if (bm.farGround) bm.farGround.color.set(p.farGround);
    if (bm.backMeadow) bm.backMeadow.color.set(p.backMeadow);
    for (let i = 0; i < bm.hillNear.length; i++) {
      bm.hillNear[i].color.set(p.hillNear[i % p.hillNear.length]);
    }
    for (let i = 0; i < bm.hillMid.length; i++) {
      bm.hillMid[i].color.set(p.hillMid[i % p.hillMid.length]);
    }
    if (bm.hillFar.length > 0) {
      for (let i = 0; i < bm.hillFar.length; i++) {
        bm.hillFar[i].color.set(p.hillFar[i % p.hillFar.length]);
      }
    }
    const mountainPalette = {
      spring: { body: ['#99b5ca', '#8ca9c0'], snow: '#f7f4ee' },
      summer: { body: ['#8caec6', '#7fa1ba'], snow: '#faf7f0' },
      autumn: { body: ['#a4a8b8', '#9599aa'], snow: '#f5efe8' },
      winter: { body: ['#bcd0e2', '#acc2d6'], snow: '#ffffff' }
    }[valid];
    if (mountainPalette) {
      for (let i = 0; i < bm.mountainBody.length; i++) {
        bm.mountainBody[i].color.set(mountainPalette.body[i % mountainPalette.body.length]);
      }
      for (const sm of bm.mountainSnow) {
        sm.color.set(mountainPalette.snow);
      }
    }
    if (bm.cypressA) bm.cypressA.color.set(p.cypressA);
    if (bm.cypressB) bm.cypressB.color.set(p.cypressB);
    if (bm.blossom) bm.blossom.color.set(p.blossom);
    if (bm.sage) bm.sage.color.set(p.sage);
    for (const [m, hex] of [[bm.bushA, p.bushA], [bm.bushB, p.bushB]]) {
      if (m) {
        m.color.set(hex);
        m.emissive.set(p.bushEmissive);
        m.emissiveIntensity = p.bushEmissiveInt;
      }
    }

    // Laufenden Squash-Bounce beim Jahreszeitenwechsel sauber zurücksetzen
    this._seasonBounceTimer = 0;
    for (const target of Object.values(this._seasonBounceTargets)) {
      if (target) target.scale.set(1, 1, 1);
    }
  }

  /**
   * Löst einen elastischen Stop-Motion-Squash-Bounce am aktiven Saison-Prop aus (Blätterhaufen / Schneehaufen).
   */
  triggerSeasonPropBounce() {
    this._seasonBounceTimer = this._seasonBounceDuration;
  }

  _buildMischiefGlassProps() {
    // Zwei süße stehende/umkippbare 3D-Wassergläser:
    // 1) Wohnzimmer-Fensterbank (Oberfläche Kissen y = 1.248 -> Glasmitte ~1.33, x = -8.35, z = -2.96)
    // 2) Küchenzeile (Oberfläche Arbeitsplatte y = 1.045 -> sauber aufliegend, x = 3.70, z = -2.85)
    const specs = [
      { spotId: 'window', x: -8.35, y: 1.25, z: -2.96 },
      { spotId: 'kitchen', x: 3.70, y: 1.048, z: -2.85 }
    ];
    for (const spec of specs) {
      const entry = this._createWaterGlassProp(spec.spotId, spec.x, spec.y, spec.z);
      this.glassProps[spec.spotId] = entry;
      this.root.add(entry.group);
    }
  }

  _createWaterGlassProp(spotId, x, y, z) {
    const group = new THREE.Group();
    group.name = `MischiefGlass_${spotId}`;
    group.position.set(x, y, z);

    // Kippbarer Glas-Pivot
    const cupPivot = new THREE.Group();

    // Dicker glänzender Glasboden
    const glassBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.049, 0.02, 16),
      this.sharedMaterials.waterGlassShell
    );
    glassBase.position.y = 0.01;

    // Transparente hellblaue Glasschale (offener Zylinder)
    const glassWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.066, 0.052, 0.175, 18, 1, true),
      this.sharedMaterials.waterGlassShell
    );
    glassWall.position.y = 0.098;

    // Weicher abgerundeter Trinkrand
    const glassRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.066, 0.0055, 8, 20),
      this.sharedMaterials.waterGlassShell
    );
    glassRim.rotation.x = Math.PI / 2;
    glassRim.position.y = 0.185;

    // Zarter weißer Glas-Glanzstreifen für Stop-Motion-Lesbarkeit
    const glassGlint = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0045, 0.095, 4, 6),
      this.sharedMaterials.waterHighlight
    );
    glassGlint.position.set(-0.04, 0.105, 0.036);
    glassGlint.rotation.z = -0.08;

    // Blaue Wasserfüllung (sichtbar im stehenden Zustand)
    const waterGroup = new THREE.Group();
    const waterCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.057, 0.046, 0.115, 16),
      this.sharedMaterials.waterGlassFill
    );
    waterCyl.position.y = 0.078;
    const waterTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 16),
      this.sharedMaterials.waterHighlight
    );
    waterTop.rotation.x = -Math.PI / 2;
    waterTop.position.y = 0.136;
    waterGroup.add(waterCyl, waterTop);

    cupPivot.add(glassBase, glassWall, glassRim, glassGlint, waterGroup);
    group.add(cupPivot);

    // Glänzende blaue Wasserpfütze direkt vor der umgekippten Öffnung (-X bei rotation.z = +1.48)
    const puddleGroup = new THREE.Group();
    puddleGroup.position.set(-0.22, 0.005, 0.015);
    puddleGroup.visible = false;

    const puddleMain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.155, 0.009, 18),
      this.sharedMaterials.waterPuddle
    );
    puddleMain.scale.set(1.28, 1, 0.88);

    const puddleLobeA = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.092, 0.008, 14),
      this.sharedMaterials.waterPuddle
    );
    puddleLobeA.position.set(-0.11, 0, 0.055);
    puddleLobeA.scale.set(1.15, 1, 0.85);

    const puddleLobeB = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.078, 0.008, 14),
      this.sharedMaterials.waterPuddle
    );
    puddleLobeB.position.set(0.095, 0, -0.055);
    puddleLobeB.scale.set(1.1, 1, 0.92);

    // Kleine Wassertropfen + weiße Glanzpunkte auf der Pfütze
    const dropA = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 10, 8),
      this.sharedMaterials.waterPuddle
    );
    dropA.scale.set(1.1, 0.25, 1.0);
    dropA.position.set(-0.21, 0.003, -0.045);

    const dropB = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 8, 6),
      this.sharedMaterials.waterPuddle
    );
    dropB.scale.set(1.0, 0.25, 1.1);
    dropB.position.set(-0.16, 0.003, 0.13);

    const glintA = new THREE.Mesh(
      new THREE.CircleGeometry(0.028, 10),
      this.sharedMaterials.waterHighlight
    );
    glintA.rotation.x = -Math.PI / 2;
    glintA.scale.set(1.5, 0.65, 1);
    glintA.position.set(-0.03, 0.007, 0.02);

    const glintB = new THREE.Mesh(
      new THREE.CircleGeometry(0.014, 8),
      this.sharedMaterials.waterHighlight
    );
    glintB.rotation.x = -Math.PI / 2;
    glintB.position.set(0.06, 0.007, -0.03);

    puddleGroup.add(puddleMain, puddleLobeA, puddleLobeB, dropA, dropB, glintA, glintB);
    group.add(puddleGroup);

    // Großzügige unsichtbare Klick-Hilfe (nur aktiv, wenn das Glas umgekippt ist!)
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.24, 0.34),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
    );
    hitMesh.position.set(-0.12, 0.09, 0.01);
    hitMesh.visible = false;
    group.add(hitMesh);

    setShadows(cupPivot, true, true);
    puddleGroup.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = true;
      }
    });

    return {
      spotId,
      group,
      cupPivot,
      waterGroup,
      puddleGroup,
      hitMesh,
      knocked: false,
      propId: null,
      targetRotZ: 0,
      targetPivotY: 0
    };
  }

  _createLawnHoleProp(prop) {
    const holeGroup = new THREE.Group();
    holeGroup.name = `MischiefLawnHole_${prop.id}`;

    // Deterministischer Winkel pro Loch für organische Vielfalt
    const seedStr = String(prop.id || `${prop.x}_${prop.z}`);
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
    }
    const baseAngle = ((Math.abs(hash) % 360) * Math.PI) / 180;
    holeGroup.rotation.y = baseAngle;

    // Weicher aufgewühlter Erd-Rand (ovale Mulde)
    const outerRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.036, 16),
      this.sharedMaterials.lawnHoleRim
    );
    outerRim.scale.set(1.18, 1, 0.9);
    outerRim.position.y = 0.012;

    // Dunkle ovale Erd-Mulde in der Mitte
    const innerPit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.20, 0.038, 16),
      this.sharedMaterials.lawnHolePit
    );
    innerPit.scale.set(1.14, 1, 0.86);
    innerPit.position.y = 0.016;

    holeGroup.add(outerRim, innerPit);

    // 3 niedliche Erdkrümel-Häufchen drumherum (+ ein paar winzige Krümelchen)
    const moundSpecs = [
      { x: 0.34, z: 0.16, r: 0.105, sy: 0.68, mat: this.sharedMaterials.lawnHoleRim },
      { x: -0.32, z: 0.21, r: 0.092, sy: 0.64, mat: this.sharedMaterials.lawnHoleCrumb },
      { x: 0.06, z: -0.31, r: 0.098, sy: 0.62, mat: this.sharedMaterials.lawnHoleRim }
    ];
    for (const m of moundSpecs) {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(m.r, 10, 8), m.mat);
      mound.scale.set(1.16, m.sy, 0.96);
      mound.position.set(m.x, m.r * m.sy * 0.55, m.z);
      holeGroup.add(mound);

      // Kleines Nebenkrümelchen pro Häufchen
      const pebble = new THREE.Mesh(
        new THREE.SphereGeometry(m.r * 0.34, 7, 6),
        this.sharedMaterials.lawnHoleCrumb
      );
      pebble.scale.set(1.1, 0.65, 0.9);
      pebble.position.set(m.x * 1.24 + 0.04, m.r * 0.22, m.z * 1.18 - 0.03);
      holeGroup.add(pebble);
    }

    setShadows(holeGroup, true, true);
    return holeGroup;
  }

  _createKibbleMessProp(prop) {
    const messGroup = new THREE.Group();
    messGroup.name = `MischiefKibbleMess_${prop.id}`;

    // Deterministischer Seed pro Krümel-Haufen für organische Stop-Motion-Streuung
    const seedStr = String(prop.id || `${prop.x}_${prop.z}`);
    let hash = 17;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
    }
    let seed = (Math.abs(hash) % 2147483640) + 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    messGroup.rotation.y = rand() * Math.PI * 2;

    // 10 kleine warme braune & ockerfarbene Stop-Motion-Futter-Kroketten
    const kibbleSpecs = [
      { x: 0.02, z: -0.01, r: 0.035, dark: true },
      { x: -0.09, z: 0.06, r: 0.032, dark: false },
      { x: 0.11, z: 0.08, r: 0.034, dark: false },
      { x: -0.06, z: -0.11, r: 0.03, dark: true },
      { x: 0.14, z: -0.09, r: 0.033, dark: true },
      { x: -0.19, z: -0.03, r: 0.029, dark: false },
      { x: 0.04, z: 0.19, r: 0.031, dark: true },
      { x: -0.16, z: 0.17, r: 0.028, dark: true },
      { x: 0.24, z: 0.02, r: 0.029, dark: false },
      { x: -0.02, z: -0.24, r: 0.027, dark: false }
    ];

    const kibbleHolder = new THREE.Group();
    for (let i = 0; i < kibbleSpecs.length; i++) {
      const sp = kibbleSpecs[i];
      const jitterX = (rand() - 0.5) * 0.045;
      const jitterZ = (rand() - 0.5) * 0.045;
      const radius = sp.r * (0.9 + rand() * 0.22);
      const mat = sp.dark ? this.sharedMaterials.kibbleDark : this.sharedMaterials.kibbleOchre;
      const kibble = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), mat);
      const sx = 1.18 + rand() * 0.22;
      const sy = 0.54 + rand() * 0.12;
      const sz = 0.84 + rand() * 0.16;
      kibble.scale.set(sx, sy, sz);
      kibble.position.set(sp.x + jitterX, radius * sy * 0.68, sp.z + jitterZ);
      kibble.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
      kibbleHolder.add(kibble);
    }
    setShadows(kibbleHolder, true, true);
    messGroup.add(kibbleHolder);

    // 2 kleine hellblaue Wasserspritzer-Tropfen auf den Küchenfliesen
    const splashHolder = new THREE.Group();
    const splashSpecs = [
      { x: -0.22, z: -0.16, rx: 0.068, rz: 0.052, rot: 0.42 },
      { x: 0.21, z: 0.18, rx: 0.056, rz: 0.044, rot: -0.65 }
    ];
    for (const sl of splashSpecs) {
      const drop = new THREE.Mesh(
        new THREE.CylinderGeometry(sl.rx * 0.92, sl.rx, 0.006, 12),
        this.sharedMaterials.waterPuddle
      );
      drop.scale.set(1.0, 1.0, sl.rz / sl.rx);
      drop.rotation.y = sl.rot;
      drop.position.set(sl.x, 0.003, sl.z);
      splashHolder.add(drop);

      const glint = new THREE.Mesh(
        new THREE.CircleGeometry(sl.rx * 0.28, 8),
        this.sharedMaterials.waterHighlight
      );
      glint.rotation.x = -Math.PI / 2;
      glint.position.set(sl.x - sl.rx * 0.22, 0.007, sl.z - sl.rz * 0.15);
      splashHolder.add(glint);

      const microDrop = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 8, 6),
        this.sharedMaterials.waterPuddle
      );
      microDrop.scale.set(1.1, 0.28, 1.0);
      microDrop.position.set(sl.x + sl.rx * 1.18, 0.003, sl.z + sl.rz * 0.45);
      splashHolder.add(microDrop);
    }
    splashHolder.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = true;
      }
    });
    messGroup.add(splashHolder);

    // Großzügige unsichtbare Klick-Hilfe (radius ≈ 0.55)
    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.16, 16),
      this.sharedMaterials.hitInvisible
    );
    hitMesh.position.y = 0.08;
    hitMesh.castShadow = false;
    hitMesh.receiveShadow = false;
    messGroup.add(hitMesh);

    return messGroup;
  }

  _createMudPrintsProp(prop) {
    const trailGroup = new THREE.Group();
    trailGroup.name = `MischiefMudPrints_${prop.id}`;

    // Niedliche Spur aus 4 versetzten 3D-Pfotenabdrücken entlang einer 0.95m-Spur (+Z = Laufrichtung)
    const printsHolder = new THREE.Group();
    const stepSpecs = [
      { x: -0.105, z: -0.475, rotY: 0.09, scale: 1.02 },
      { x: 0.105, z: -0.158, rotY: -0.08, scale: 0.98 },
      { x: -0.1, z: 0.158, rotY: 0.07, scale: 1.0 },
      { x: 0.105, z: 0.475, rotY: -0.09, scale: 0.96 }
    ];

    const toeOffsets = [
      { x: -0.048, z: 0.064, r: 0.022 },
      { x: 0.0, z: 0.08, r: 0.024 },
      { x: 0.048, z: 0.064, r: 0.022 }
    ];

    for (let i = 0; i < stepSpecs.length; i++) {
      const st = stepSpecs[i];
      const paw = new THREE.Group();
      paw.position.set(st.x, 0, st.z);
      paw.rotation.y = st.rotY;
      paw.scale.setScalar(st.scale);

      // Flaches braunes Mittelballen-Oval (feucht glänzend, roughness 0.42)
      const mainPad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.054, 0.06, 0.008, 12),
        this.sharedMaterials.mudPrint
      );
      mainPad.scale.set(1.16, 1.0, 0.92);
      mainPad.position.y = 0.004;
      paw.add(mainPad);

      // 3 winzige Zehen-Pünktchen vorne am Abdruck
      for (const toe of toeOffsets) {
        const toeMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(toe.r * 0.92, toe.r, 0.008, 10),
          this.sharedMaterials.mudPrint
        );
        toeMesh.scale.set(0.95, 1.0, 1.15);
        toeMesh.position.set(toe.x, 0.004, toe.z);
        paw.add(toeMesh);
      }

      // Kleiner organischer Schlammspritzer neben jedem zweiten Abdruck
      if (i % 2 === 0) {
        const speck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.015, 0.006, 8),
          this.sharedMaterials.mudPrint
        );
        speck.position.set(st.x > 0 ? 0.085 : -0.085, 0.003, -0.035);
        paw.add(speck);
      }

      printsHolder.add(paw);
    }

    printsHolder.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = true;
      }
    });
    trailGroup.add(printsHolder);

    // Großzügige unsichtbare Klick-Hilfe über die gesamte 0.95m-Pfotenspur
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.16, 1.26),
      this.sharedMaterials.hitInvisible
    );
    hitMesh.position.y = 0.08;
    hitMesh.castShadow = false;
    hitMesh.receiveShadow = false;
    trailGroup.add(hitMesh);

    return trailGroup;
  }

  /**
   * Synchronisiert aktive Unfug-Props (umgekippte 3D-Gläser, Rasenlöcher, Futter-Krümel & Schlamm-Pfotenabdrücke).
   */
  syncMischiefProps(props = []) {
    const list = Array.isArray(props) ? props : [];
    const sharedSet = new Set(Object.values(this.sharedMaterials));

    // 1) Umgekippte Wassergläser ('window' & 'kitchen') synchronisieren
    const knockedBySpot = new Map();
    for (const p of list) {
      if (p && p.kind === 'glass' && p.spotId) {
        knockedBySpot.set(p.spotId, p);
      }
    }

    for (const [spotId, entry] of Object.entries(this.glassProps)) {
      const matched = knockedBySpot.get(spotId) || null;
      const shouldBeKnocked = Boolean(matched);
      entry.knocked = shouldBeKnocked;
      entry.propId = matched ? matched.id : null;
      entry.targetRotZ = shouldBeKnocked ? 1.48 : 0;
      entry.targetPivotY = shouldBeKnocked ? 0.056 : 0;
      entry.waterGroup.visible = !shouldBeKnocked;
      entry.puddleGroup.visible = shouldBeKnocked;
      entry.hitMesh.visible = shouldBeKnocked;

      // Vor dem ersten Render-Tick (Initialisierung / Headless-Check) direkt einrasten,
      // im laufenden Spiel weich animieren!
      if (!this._hasUpdated) {
        entry.cupPivot.rotation.z = entry.targetRotZ;
        entry.cupPivot.position.y = entry.targetPivotY;
      }

      if (shouldBeKnocked) {
        tagTree(entry.group, {
          interact: 'mischiefProp',
          propId: matched.id,
          propKind: 'glass',
          spotId,
          hoverInfo: {
            icon: '🥛',
            title: 'Umgekipptes Glas',
            category: 'Aufräumen',
            desc: 'Klicken zum Wiederaufstellen & Aufwischen!',
            interact: 'mischiefProp'
          }
        });
      } else {
        tagTree(entry.group, {
          interact: null,
          propId: null,
          propKind: null,
          spotId,
          hoverInfo: null
        });
      }
    }

    // 2) Dynamische Rasenlöcher ('lawnHole') spawnen, updaten & beim Aufräumen sauber entfernen
    const seenHoleIds = new Set();
    for (const p of list) {
      if (!p || p.kind !== 'lawnHole' || !p.id) continue;
      seenHoleIds.add(p.id);

      let entry = this.mischiefHoleMap.get(p.id);
      if (!entry) {
        const holeGroup = this._createLawnHoleProp(p);
        this.mischiefHoleGroup.add(holeGroup);
        entry = { group: holeGroup, propId: p.id };
        this.mischiefHoleMap.set(p.id, entry);
      }

      const hx = typeof p.x === 'number' && Number.isFinite(p.x) ? p.x : 12.0;
      const hz = typeof p.z === 'number' && Number.isFinite(p.z) ? p.z : 0.4;
      entry.group.position.set(hx, 0.02, hz);
      tagTree(entry.group, {
        interact: 'mischiefProp',
        propId: p.id,
        propKind: 'lawnHole',
        hoverInfo: {
          icon: '🕳️',
          title: 'Rasen-Loch',
          category: 'Aufräumen',
          desc: 'Klicken zum Rasen wieder glatt machen!',
          interact: 'mischiefProp'
        }
      });
    }

    for (const [id, entry] of this.mischiefHoleMap.entries()) {
      if (!seenHoleIds.has(id)) {
        this.mischiefHoleGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.mischiefHoleMap.delete(id);
      }
    }

    // 3) Verstreute Futter-Krümel in der Küche ('kibbleMess')
    const seenKibbleIds = new Set();
    for (const p of list) {
      if (!p || p.kind !== 'kibbleMess' || !p.id) continue;
      seenKibbleIds.add(p.id);

      let entry = this.mischiefKibbleMap.get(p.id);
      if (!entry) {
        const messGroup = this._createKibbleMessProp(p);
        this.mischiefKibbleGroup.add(messGroup);
        entry = { group: messGroup, propId: p.id };
        this.mischiefKibbleMap.set(p.id, entry);
      }

      const kx = typeof p.x === 'number' && Number.isFinite(p.x) ? p.x : 2.1;
      const kz = typeof p.z === 'number' && Number.isFinite(p.z) ? p.z : -1.55;
      entry.group.position.set(kx, 0.02, kz);
      tagTree(entry.group, {
        interact: 'mischiefProp',
        propId: p.id,
        propKind: 'kibbleMess',
        hoverInfo: {
          icon: '🧹',
          title: 'Futter-Krümel in der Küche',
          category: 'Aufräumen',
          desc: 'Hier war großer Napf-Wirbel – klicken zum Zusammenfegen!',
          interact: 'mischiefProp'
        }
      });
    }

    for (const [id, entry] of this.mischiefKibbleMap.entries()) {
      if (!seenKibbleIds.has(id)) {
        this.mischiefKibbleGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.mischiefKibbleMap.delete(id);
      }
    }

    // 4) Nasse Schlamm-Pfotenabdrücke in der Küche ('mudPrints')
    const seenMudIds = new Set();
    for (const p of list) {
      if (!p || p.kind !== 'mudPrints' || !p.id) continue;
      seenMudIds.add(p.id);

      let entry = this.mischiefMudMap.get(p.id);
      if (!entry) {
        const mudGroup = this._createMudPrintsProp(p);
        this.mischiefMudGroup.add(mudGroup);
        entry = { group: mudGroup, propId: p.id };
        this.mischiefMudMap.set(p.id, entry);
      }

      const mx = typeof p.x === 'number' && Number.isFinite(p.x) ? p.x : 4.2;
      const mz = typeof p.z === 'number' && Number.isFinite(p.z) ? p.z : 0.4;
      const mRot = typeof p.rot === 'number' && Number.isFinite(p.rot) ? p.rot : 0;
      entry.group.position.set(mx, 0.018, mz);
      entry.group.rotation.y = mRot;
      tagTree(entry.group, {
        interact: 'mischiefProp',
        propId: p.id,
        propKind: 'mudPrints',
        hoverInfo: {
          icon: '🐾',
          title: 'Schlamm-Pfotenabdrücke',
          category: 'Aufräumen',
          desc: 'Mit nassen Pfoten aus dem Garten hereingetappt – klicken zum Aufwischen!',
          interact: 'mischiefProp'
        }
      });
    }

    for (const [id, entry] of this.mischiefMudMap.entries()) {
      if (!seenMudIds.has(id)) {
        this.mischiefMudGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.mischiefMudMap.delete(id);
      }
    }
  }

  _createCarryItemMesh(item) {
    const kind = item.kind || 'woolBall';
    const color = item.color || null;
    const grp = new THREE.Group();
    grp.name = `CarryItem_${item.id || kind}`;
    const bump = this.feltBump;

    if (kind === 'plushMouse') {
      const bodyMat = new THREE.MeshStandardMaterial({
        color: color || '#b8b2c4',
        bumpMap: bump,
        bumpScale: 0.028,
        roughness: 0.92
      });
      const pinkMat = new THREE.MeshStandardMaterial({ color: '#f2a4b0', roughness: 0.85 });
      const eyeMat = new THREE.MeshStandardMaterial({ color: '#241b18', roughness: 0.22 });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), bodyMat);
      body.scale.set(1.36, 0.78, 0.88);
      body.position.y = 0.088;
      grp.add(body);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), bodyMat);
        ear.scale.set(0.55, 1.0, 1.0);
        ear.position.set(0.075, 0.155, s * 0.058);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), pinkMat);
        inner.position.set(0.084, 0.155, s * 0.058);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), eyeMat);
        eye.position.set(0.125, 0.112, s * 0.036);
        grp.add(ear, inner, eye);
      }
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), pinkMat);
      nose.position.set(0.152, 0.092, 0);
      grp.add(nose);

      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.13, 0.075, 0),
        new THREE.Vector3(-0.21, 0.045, 0.055),
        new THREE.Vector3(-0.27, 0.03, -0.025)
      ]);
      const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.013, 6, false), pinkMat);
      grp.add(tail);
    } else if (kind === 'squeakBone') {
      const boneMat = new THREE.MeshStandardMaterial({
        color: color || '#f5ebd6',
        bumpMap: bump,
        bumpScale: 0.022,
        roughness: 0.74
      });
      const bandMat = new THREE.MeshStandardMaterial({ color: '#e67e6e', roughness: 0.72 });

      const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.21, 6, 10), boneMat);
      shaft.rotation.z = Math.PI / 2;
      shaft.position.y = 0.058;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 12), bandMat);
      band.rotation.z = Math.PI / 2;
      band.position.y = 0.058;
      grp.add(shaft, band);

      const knobGeo = new THREE.SphereGeometry(0.054, 10, 8);
      for (const sx of [-0.132, 0.132]) {
        for (const sz of [-0.038, 0.038]) {
          const knob = new THREE.Mesh(knobGeo, boneMat);
          knob.position.set(sx, 0.058, sz);
          grp.add(knob);
        }
      }
    } else if (kind === 'cozySock') {
      const sockMat = new THREE.MeshStandardMaterial({
        color: color || '#7eb2d6',
        bumpMap: bump,
        bumpScale: 0.036,
        roughness: 0.94
      });
      const stripeMat = new THREE.MeshStandardMaterial({
        color: '#f7e6c4',
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.94
      });
      const toeMat = new THREE.MeshStandardMaterial({
        color: '#eb9696',
        bumpMap: bump,
        bumpScale: 0.03,
        roughness: 0.94
      });

      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.14, 6, 10), sockMat);
      leg.rotation.z = Math.PI / 2;
      leg.position.set(-0.075, 0.056, -0.02);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.056, 0.052, 12), stripeMat);
      cuff.rotation.z = Math.PI / 2;
      cuff.position.set(-0.155, 0.056, -0.02);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.0565, 0.0565, 0.028, 12), stripeMat);
      stripe.rotation.z = Math.PI / 2;
      stripe.position.set(-0.085, 0.056, -0.02);
      const heel = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), toeMat);
      heel.position.set(0.015, 0.056, -0.02);
      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.125, 6, 10), sockMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.set(0.04, 0.056, 0.055);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), toeMat);
      toe.position.set(0.04, 0.056, 0.128);
      grp.add(leg, cuff, stripe, heel, foot, toe);
    } else {
      // Wollknäuel ('woolBall') mit Faden
      const yarnMat = new THREE.MeshStandardMaterial({
        color: color || '#e6788e',
        bumpMap: bump,
        bumpScale: 0.04,
        roughness: 0.95
      });
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), yarnMat);
      core.position.y = 0.115;
      grp.add(core);
      const wrapGeo = new THREE.TorusGeometry(0.106, 0.026, 8, 18);
      for (const [rx, ry, rz] of [[0.35, 0, 0], [1.25, 0.72, 0.4], [-0.82, 1.35, 0.9]]) {
        const ring = new THREE.Mesh(wrapGeo, yarnMat);
        ring.position.y = 0.115;
        ring.rotation.set(rx, ry, rz);
        grp.add(ring);
      }
      const strandCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.08, 0.045, 0.04),
        new THREE.Vector3(0.18, 0.022, 0.10),
        new THREE.Vector3(0.25, 0.016, 0.02),
        new THREE.Vector3(0.32, 0.016, 0.08)
      ]);
      const strand = new THREE.Mesh(new THREE.TubeGeometry(strandCurve, 12, 0.012, 6, false), yarnMat);
      grp.add(strand);
    }

    setShadows(grp, true, true);
    const metaByKind = {
      woolBall: { icon: '🧶', title: 'Wollknäuel', desc: 'Flauschiges Wollknäuel – Tiere lieben es, es durchs Haus zu tragen!' },
      plushMouse: { icon: '🐭', title: 'Plüschmaus', desc: 'Süße handgefilzte Plüschmaus zum Apportieren & Kuscheln' },
      squeakBone: { icon: '🦴', title: 'Quietsch-Knochen', desc: 'Beliebter Hundeknochen, der gern durch Haus & Garten geschleppt wird' },
      cozySock: { icon: '🧦', title: 'Kuschelsocke', desc: 'Bunt gestreifte gemopste Socke – ein heißbegehrter Tier-Schatz!' }
    };
    const meta = metaByKind[kind] || metaByKind.woolBall;
    tagTree(grp, {
      carryItemId: item.id,
      hoverInfo: {
        id: `carry_${item.id || kind}`,
        icon: item.icon || meta.icon,
        title: item.name || meta.title,
        category: 'Spielzeug',
        desc: meta.desc
      }
    });
    return grp;
  }

  /**
   * Synchronisiert alle herumliegenden 3D-Trage-Gegenstände (item.carriedBy == null).
   */
  syncCarryItems(items = []) {
    const list = Array.isArray(items) ? items : [];
    const seenIds = new Set();
    const sharedSet = new Set(Object.values(this.sharedMaterials));

    for (const item of list) {
      if (!item || !item.id || item.carriedBy) continue;
      seenIds.add(item.id);

      const floorY =
        typeof item.y === 'number' && Number.isFinite(item.y)
          ? item.y
          : item.room && ROOMS[item.room]
            ? ROOMS[item.room].floorY
            : 0;
      const ix = typeof item.x === 'number' && Number.isFinite(item.x) ? item.x : 0;
      const iz = typeof item.z === 'number' && Number.isFinite(item.z) ? item.z : 0;

      const existing = this.carryItemMap.get(item.id);
      if (existing && existing.kind === (item.kind || 'woolBall') && existing.color === (item.color || null)) {
        existing.group.position.set(ix, floorY, iz);
        continue;
      }

      if (existing) {
        this.carryItemGroup.remove(existing.group);
        disposeObject3D(existing.group, sharedSet);
        this.carryItemMap.delete(item.id);
      }

      const grp = this._createCarryItemMesh(item);
      grp.position.set(ix, floorY, iz);
      grp.rotation.y = ((item.id.charCodeAt(item.id.length - 1) || 1) * 0.85) % (Math.PI * 2);
      this.carryItemGroup.add(grp);
      this.carryItemMap.set(item.id, {
        group: grp,
        kind: item.kind || 'woolBall',
        color: item.color || null
      });
    }

    for (const [id, entry] of this.carryItemMap.entries()) {
      if (!seenIds.has(id)) {
        this.carryItemGroup.remove(entry.group);
        disposeObject3D(entry.group, sharedSet);
        this.carryItemMap.delete(id);
      }
    }
  }

  _buildMiniCrown(scale = 1.0) {
    const crown = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#f4c74c',
      emissive: '#a87414',
      emissiveIntensity: 0.24,
      roughness: 0.26,
      metalness: 0.78
    });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.032, 14), goldMat);
    band.position.y = 0.016;
    crown.add(band);

    const pearlMat = new THREE.MeshStandardMaterial({
      color: '#fff9e6',
      emissive: '#ffe49e',
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.15
    });
    const peakCount = 5;
    for (let i = 0; i < peakCount; i++) {
      const a = (i / peakCount) * Math.PI * 2;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.036, 6), goldMat);
      peak.position.set(Math.cos(a) * 0.038, 0.046, Math.sin(a) * 0.038);
      crown.add(peak);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), pearlMat);
      pearl.position.set(Math.cos(a) * 0.038, 0.066, Math.sin(a) * 0.038);
      crown.add(pearl);
    }
    crown.scale.setScalar(scale);
    return crown;
  }

  _buildGlowAuraDisc(radius = 0.34, hexColor = '#ffe294', opacity = 0.26) {
    const auraMat = new THREE.MeshBasicMaterial({
      color: hexColor,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const disc = new THREE.Mesh(new THREE.RingGeometry(radius * 0.56, radius, 28), auraMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.012;
    return { mesh: disc, mat: auraMat, baseOpacity: opacity };
  }

  _createSmartMachineModel(machineId, level = 1) {
    const outer = new THREE.Group();
    outer.name = `SmartMachine_${machineId}_L${level}`;
    const animRoot = new THREE.Group();
    animRoot.name = `${machineId}_AnimRoot`;
    outer.add(animRoot);

    const animData = {
      statusMats: [],
      glowMats: [],
      auraMats: [],
      rotors: [],
      swayPivots: [],
      phase: (machineId.charCodeAt(0) + machineId.length * 13) * 0.37
    };

    const bump = this.feltBump;
    const chromeMat = new THREE.MeshStandardMaterial({
      color: level >= 3 ? '#f0c960' : '#dce2e8',
      roughness: level >= 3 ? 0.24 : 0.22,
      metalness: level >= 3 ? 0.78 : 0.82
    });
    const brassAccent = level >= 3
      ? new THREE.MeshStandardMaterial({
          color: '#f2c752',
          emissive: '#8f6010',
          emissiveIntensity: 0.16,
          roughness: 0.25,
          metalness: 0.78
        })
      : this.sharedMaterials.brass;

    const makeFeltColor = (hex, roughness = 0.9) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        bumpMap: bump,
        bumpScale: 0.032,
        roughness,
        metalness: 0.02
      });

    const makePastelShell = (hex, roughness = 0.42) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness,
        metalness: 0.05
      });

    const makeStatusLed = (hex, emissiveHex, baseIntensity = 0.85) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: emissiveHex,
        emissiveIntensity: baseIntensity,
        roughness: 0.2,
        metalness: 0.1
      });
      animData.statusMats.push({ mat, base: baseIntensity });
      return mat;
    };

    if (machineId === 'autoFeeder') {
      // 1. Zweiteilige Premium-Futter- & Trinkstation exakt auf den alten Napf-Positionen!
      // Gruppen-Zentrum bei (2.3, 0, -2.0):
      // - Links lokal (-0.5, 0, 0) => Welt (1.8, 0, -2.0): Automatischer Futterspender-Turm + integrierte Futterschale
      // - Rechts lokal (+0.5, 0, 0) => Welt (2.8, 0, -2.0): Sprudelnder Keramik-Trinkbrunnen
      const station = new THREE.Group();
      station.name = 'AutoFeederPremiumStation';
      animRoot.add(station);

      const creamShell = makePastelShell(level >= 3 ? '#fff8eb' : level >= 2 ? '#fbf3e4' : '#f7ecda', 0.32);
      const sageTrim = makePastelShell(level >= 2 ? '#8ebaa6' : '#a7c4b0', 0.42);
      const warmWood = this.sharedMaterials.woodWarm;
      const lightWood = this.sharedMaterials.woodLight;
      const bowlGlossMat = new THREE.MeshStandardMaterial({
        color: level >= 3 ? '#fffaf0' : '#faf2e5',
        roughness: 0.18,
        metalness: level >= 2 ? 0.16 : 0.06
      });
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: '#f3c856',
        emissive: '#a46e14',
        emissiveIntensity: 0.22,
        roughness: 0.22,
        metalness: 0.82
      });
      const warmGlowStripMat = level >= 3
        ? new THREE.MeshStandardMaterial({
            color: '#fff1c2',
            emissive: '#ffcf6e',
            emissiveIntensity: 0.78,
            roughness: 0.25,
            metalness: 0.08
          })
        : null;
      if (warmGlowStripMat) {
        animData.glowMats.push({ mat: warmGlowStripMat, base: 0.78 });
      }

      // Gemeinsame schicke Anti-Rutsch-Filzmatte unter beiden Stationen (klar vor der Küchenzeile z = -2.65)
      const matBaseShape = createRoundedRectShape(1.90, 0.92, 0.22);
      const matBaseGeo = new THREE.ExtrudeGeometry(matBaseShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.008,
        bevelSegments: 2
      });
      matBaseGeo.rotateX(Math.PI / 2);
      const antiSlipBase = new THREE.Mesh(
        matBaseGeo,
        new THREE.MeshStandardMaterial({ color: '#6b5a49', roughness: 0.92, metalness: 0.02 })
      );
      antiSlipBase.position.set(0, 0.014, -0.09);
      station.add(antiSlipBase);

      const matTopShape = createRoundedRectShape(1.84, 0.86, 0.20);
      const matTopGeo = new THREE.ExtrudeGeometry(matTopShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.008,
        bevelSegments: 2
      });
      matTopGeo.rotateX(Math.PI / 2);
      const feltMatColor = level >= 3 ? '#efe2cc' : level >= 2 ? '#e9dbc3' : '#e4d3b8';
      const feltMat = new THREE.Mesh(matTopGeo, makeFeltColor(feltMatColor, 0.94));
      feltMat.position.set(0, 0.026, -0.09);
      station.add(feltMat);

      // Gemütlicher eingefasster Rand (St. 1 Salbei-Filz, St. 2 Messing-Zierkante, St. 3 Gold-Zierleiste + Warmlicht)
      const matInsetShape = createRoundedRectShape(1.74, 0.76, 0.17);
      const matInsetGeo = new THREE.ExtrudeGeometry(matInsetShape, {
        depth: 0.006,
        bevelEnabled: false
      });
      matInsetGeo.rotateX(Math.PI / 2);
      const feltInset = new THREE.Mesh(
        matInsetGeo,
        makeFeltColor(level >= 3 ? '#f7eedc' : '#d8c5a7', 0.95)
      );
      feltInset.position.set(0, 0.031, -0.09);
      station.add(feltInset);

      if (level >= 2) {
        const edgeMat = level >= 3 ? goldTrimMat : brassAccent;
        const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.014, 0.016), edgeMat);
        frontTrim.position.set(0, 0.028, 0.34);
        station.add(frontTrim);
      }

      // -----------------------------------------------------------------------
      // LINKS bei lokal (-0.5, 0, 0) => Welt (1.8, 0, -2.0):
      // Automatischer Futterspender-Turm + integrierte glänzende Futterschale
      // -----------------------------------------------------------------------
      const foodStation = new THREE.Group();
      foodStation.name = 'AutoFeederFoodStation';
      foodStation.position.set(-0.5, 0, 0);
      station.add(foodStation);

      // Integrierte glänzende Futterschale exakt bei (1.8, 0.03, -2.0)
      const foodBowl = new THREE.Group();
      foodBowl.name = 'AutoFeederFoodBowl';
      foodBowl.position.set(0, 0.03, 0);
      foodStation.add(foodBowl);

      const bowlOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.245, 0.275, 0.135, 24),
        bowlGlossMat
      );
      bowlOuter.position.y = 0.068;
      foodBowl.add(bowlOuter);

      // Farbiges Dekorband um den Schalensockel
      const bowlBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.264, 0.276, 0.034, 24),
        level >= 3 ? goldTrimMat : level >= 2 ? brassAccent : sageTrim
      );
      bowlBand.position.y = 0.028;
      foodBowl.add(bowlBand);

      // Glänzender oberer Schalenrand
      const bowlRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.238, 0.016, 10, 26),
        level >= 3 ? goldTrimMat : level >= 2 ? chromeMat : warmWood
      );
      bowlRim.rotation.x = Math.PI / 2;
      bowlRim.position.y = 0.135;
      foodBowl.add(bowlRim);

      // Dunkler Schalenboden innen
      const bowlFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.205, 0.024, 20),
        new THREE.MeshStandardMaterial({ color: '#583423', roughness: 0.72, metalness: 0.06 })
      );
      bowlFloor.position.y = 0.112;
      foodBowl.add(bowlFloor);

      // Kleines süßes Pfoten-Emblem vorne an der Futterschale
      const badgeMat = level >= 3 ? goldTrimMat : level >= 2 ? chromeMat : warmWood;
      const pawPad = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), badgeMat);
      pawPad.scale.set(1.15, 0.9, 0.45);
      pawPad.position.set(0, 0.072, 0.264);
      foodBowl.add(pawPad);
      for (let t = -1; t <= 1; t++) {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), badgeMat);
        toe.scale.set(1, 1, 0.5);
        toe.position.set(t * 0.019, 0.098 - Math.abs(t) * 0.006, 0.262);
        foodBowl.add(toe);
      }

      // Live-Füllstand-Mesh für Futter (synchron mit bowls.food skaliert!)
      const foodFillGroup = new THREE.Group();
      foodFillGroup.name = 'AutoFeederFoodFill';
      foodFillGroup.position.y = 0.14;
      const kibblePalette = ['#8f5932', '#c7833e', '#d99a5b', '#7b9c5c', '#c96f55'];
      const kibbleMats = kibblePalette.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
      const kibbleBase = new THREE.Mesh(
        new THREE.SphereGeometry(0.205, 16, 12),
        kibbleMats[0]
      );
      kibbleBase.scale.set(1, 0.42, 1);
      foodFillGroup.add(kibbleBase);

      const bowlPebbleGeo = new THREE.SphereGeometry(0.031, 8, 6);
      const bowlKibbleDots = [
        [-0.085, 0.048, 0.045],
        [0.075, 0.056, 0.052],
        [0.0, 0.074, -0.032],
        [-0.062, 0.042, -0.078],
        [0.088, 0.042, -0.048],
        [0.015, 0.058, 0.088],
        [-0.115, 0.028, -0.012],
        [0.112, 0.03, 0.018],
        [-0.028, 0.064, 0.025]
      ];
      for (let i = 0; i < bowlKibbleDots.length; i++) {
        const [kx, ky, kz] = bowlKibbleDots[i];
        const k = new THREE.Mesh(bowlPebbleGeo, kibbleMats[i % kibbleMats.length]);
        k.scale.set(1.12, 0.76, 0.96);
        k.position.set(kx, ky, kz);
        foodFillGroup.add(k);
      }
      foodBowl.add(foodFillGroup);
      animData.foodFill = foodFillGroup;

      // Schlanker pastell-cremefarbener Futterturm direkt hinter der Schale bei lokal (-0.5, 0.03, -0.36)
      const tower = new THREE.Group();
      tower.name = 'AutoFeederTower';
      tower.position.set(0, 0.03, -0.36);
      foodStation.add(tower);

      // Solider Sockel-Übergang zur Schale
      const towerBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.152, 0.168, 0.06, 20),
        level >= 2 ? sageTrim : warmWood
      );
      towerBase.position.y = 0.03;
      tower.add(towerBase);

      // Schlanker pastell-cremefarbener Korpus
      const towerBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.136, 0.154, 0.34, 22),
        creamShell
      );
      towerBody.position.y = 0.22;
      tower.add(towerBody);

      // Dekorativer Verbindungs-Steg + schräger Ausgabeschacht direkt über die Futterschale
      const dockBridge = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.08, 0.14),
        creamShell
      );
      dockBridge.position.set(0, 0.05, 0.14);
      tower.add(dockBridge);

      const chuteHousing = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.105, 0.15),
        level >= 2 ? sageTrim : lightWood
      );
      chuteHousing.position.set(0, 0.175, 0.135);
      chuteHousing.rotation.x = 0.42;
      tower.add(chuteHousing);

      const chuteSpout = new THREE.Mesh(
        new THREE.BoxGeometry(0.095, 0.055, 0.09),
        new THREE.MeshStandardMaterial({ color: '#4b3324', roughness: 0.78 })
      );
      chuteSpout.position.set(0, 0.152, 0.178);
      chuteSpout.rotation.x = 0.42;
      tower.add(chuteSpout);

      // Transparentes Vorratsglas voller bunter Kroketten
      const hopperGlassMat = new THREE.MeshStandardMaterial({
        color: '#eef8ff',
        transparent: true,
        opacity: 0.36,
        roughness: 0.08,
        metalness: 0.14,
        depthWrite: false
      });
      const hopperGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.134, 0.134, 0.33, 22),
        hopperGlassMat
      );
      hopperGlass.position.y = 0.555;
      tower.add(hopperGlass);

      // Bunte Kroketten-Füllung im Vorratsglas
      const fillCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.108, 0.112, 0.245, 16),
        new THREE.MeshStandardMaterial({ color: '#b57b42', bumpMap: bump, bumpScale: 0.04, roughness: 0.85 })
      );
      fillCore.position.y = 0.515;
      tower.add(fillCore);

      const hopperKibbleGeo = new THREE.SphereGeometry(0.019, 7, 6);
      for (let i = 0; i < 24; i++) {
        const layer = Math.floor(i / 6);
        const ang = (i % 6) * (Math.PI / 3) + layer * 0.52;
        const rad = 0.088 + ((i * 7) % 3) * 0.011;
        const pellet = new THREE.Mesh(hopperKibbleGeo, kibbleMats[i % kibbleMats.length]);
        pellet.scale.set(1.22, 0.86, 1.12);
        pellet.position.set(Math.cos(ang) * rad, 0.42 + layer * 0.064, Math.sin(ang) * rad);
        tower.add(pellet);
      }

      // Gedrechselter Holzdeckel + Stufen-Verzierungen (St. 1 Holz/Creme, St. 2 Messing/Chrom + Frische-LED, St. 3 Gold-Smart-Chef + Warmlicht)
      const collarRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.138, 0.013, 10, 24),
        level >= 3 ? goldTrimMat : level >= 2 ? chromeMat : warmWood
      );
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.y = 0.39;
      tower.add(collarRing);

      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.146, 0.14, 0.042, 22),
        level >= 3 ? warmWood : lightWood
      );
      lid.position.y = 0.735;
      tower.add(lid);

      if (level >= 2) {
        const upperTrim = new THREE.Mesh(
          new THREE.TorusGeometry(0.142, 0.011, 8, 24),
          level >= 3 ? goldTrimMat : brassAccent
        );
        upperTrim.rotation.x = Math.PI / 2;
        upperTrim.position.y = 0.715;
        tower.add(upperTrim);

        // Leuchtende Frische-LED vorne am Turm
        const ledFrame = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.016, 14),
          level >= 3 ? goldTrimMat : chromeMat
        );
        ledFrame.rotation.x = Math.PI / 2;
        ledFrame.position.set(0, 0.30, 0.139);
        tower.add(ledFrame);

        const freshLedMat = makeStatusLed('#82f7b0', '#31db7a', 1.05);
        const freshLed = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), freshLedMat);
        freshLed.position.set(0, 0.30, 0.148);
        tower.add(freshLed);
      }

      if (level >= 3) {
        // Goldene „Smart-Chef“-Zierleiste + Mini-Krone + weiches Warmlicht-Leuchten
        const chefBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.028, 0.022),
          goldTrimMat
        );
        chefBar.position.set(0, 0.352, 0.132);
        tower.add(chefBar);

        const warmGlowRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.142, 0.008, 8, 24),
          warmGlowStripMat
        );
        warmGlowRing.rotation.x = Math.PI / 2;
        warmGlowRing.position.y = 0.376;
        tower.add(warmGlowRing);

        const crown = this._buildMiniCrown(0.96);
        crown.position.y = 0.758;
        tower.add(crown);
      } else if (level === 2) {
        const brassKnob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), brassAccent);
        brassKnob.position.y = 0.772;
        tower.add(brassKnob);
      } else {
        const woodKnob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), sageTrim);
        woodKnob.position.y = 0.772;
        tower.add(woodKnob);
      }

      // -----------------------------------------------------------------------
      // RECHTS bei lokal (+0.5, 0, 0) => Welt (2.8, 0, -2.0):
      // Sprudelnder Keramik-Trinkbrunnen mit glitzerndem Wasserbecken,
      // Mittel-Auslauf, animierten Wasserwellen & hüpfenden Wassertropfen!
      // -----------------------------------------------------------------------
      const fountain = new THREE.Group();
      fountain.name = 'AutoFeederWaterFountain';
      fountain.position.set(0.5, 0.03, 0);
      station.add(fountain);

      // Gemütliches rundes Keramik-Becken
      const basinOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.272, 0.295, 0.155, 26),
        bowlGlossMat
      );
      basinOuter.position.y = 0.078;
      fountain.add(basinOuter);

      const basinWaist = new THREE.Mesh(
        new THREE.CylinderGeometry(0.286, 0.294, 0.042, 26),
        level >= 3 ? goldTrimMat : level >= 2 ? sageTrim : makePastelShell('#8bb8c9', 0.34)
      );
      basinWaist.position.y = 0.042;
      fountain.add(basinWaist);

      const basinRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.268, 0.02, 10, 28),
        level >= 3 ? goldTrimMat : level >= 2 ? brassAccent : sageTrim
      );
      basinRim.rotation.x = Math.PI / 2;
      basinRim.position.y = 0.155;
      fountain.add(basinRim);

      // Tiefer glasierter Innenboden
      const basinFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.242, 0.236, 0.025, 22),
        new THREE.MeshStandardMaterial({ color: '#265672', roughness: 0.38, metalness: 0.06 })
      );
      basinFloor.position.y = 0.10;
      fountain.add(basinFloor);

      // Glitzerndes Live-Wasserbecken (this._autoFeederWaterFill)
      const waterMat = new THREE.MeshStandardMaterial({
        color: '#7ee0ff',
        emissive: '#1e7ba1',
        emissiveIntensity: level >= 3 ? 0.38 : 0.24,
        transparent: true,
        opacity: 0.86,
        roughness: 0.07,
        metalness: 0.14
      });
      const waterFillMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.244, 0.24, 0.022, 24),
        waterMat
      );
      waterFillMesh.name = 'AutoFeederWaterFill';
      waterFillMesh.position.y = 0.146;
      fountain.add(waterFillMesh);
      animData.waterFill = waterFillMesh;

      // Sprudelnder Mittel-Auslauf (Keramik-Blüten-Säule / Chrom-Kuppel)
      const spoutStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.056, 0.135, 16),
        level >= 2 ? chromeMat : bowlGlossMat
      );
      spoutStem.position.y = 0.16;
      fountain.add(spoutStem);

      const spoutCrown = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
        level >= 3 ? goldTrimMat : level >= 2 ? chromeMat : sageTrim
      );
      spoutCrown.position.y = 0.215;
      fountain.add(spoutCrown);

      // 3 feine kristallklare Wasserbögen vom Mittel-Auslauf ins Becken
      animData.waterArcs = [];
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + 0.35;
        const arcMat = new THREE.MeshStandardMaterial({
          color: '#b8f2ff',
          emissive: '#58c9eb',
          emissiveIntensity: 0.38,
          transparent: true,
          opacity: 0.76,
          roughness: 0.06
        });
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0085, 8, 14, Math.PI), arcMat);
        arc.position.set(Math.cos(ang) * 0.058, 0.168, Math.sin(ang) * 0.058);
        arc.rotation.y = -ang;
        fountain.add(arc);
        animData.waterArcs.push({ mesh: arc, mat: arcMat, phaseOffset: i * 0.33 });
      }

      // 2 phasenversetzte animierte Wasserwellen-Ringe auf der Wasseroberfläche
      animData.waterRipples = [];
      for (let r = 0; r < 2; r++) {
        const rippleMat = new THREE.MeshBasicMaterial({
          color: '#e8fcff',
          transparent: true,
          opacity: 0.68,
          depthWrite: false
        });
        const ripple = new THREE.Mesh(new THREE.RingGeometry(0.068, 0.084, 24), rippleMat);
        ripple.rotation.x = -Math.PI / 2;
        ripple.position.y = 0.16;
        fountain.add(ripple);
        animData.waterRipples.push({ mesh: ripple, mat: rippleMat, phaseOffset: r * 0.5 });
      }

      // 3 hüpfende glitzernde Wassertropfen rund um die Sprudel-Kuppel
      animData.waterDrops = [];
      const dropGeo = new THREE.SphereGeometry(0.017, 10, 8);
      for (let d = 0; d < 3; d++) {
        const dropMat = new THREE.MeshStandardMaterial({
          color: '#c7f5ff',
          emissive: '#6ad5f5',
          emissiveIntensity: 0.52,
          transparent: true,
          opacity: 0.9,
          roughness: 0.05
        });
        const drop = new THREE.Mesh(dropGeo, dropMat);
        const angle = (d / 3) * Math.PI * 2 + 0.5;
        drop.position.set(Math.cos(angle) * 0.045, 0.25, Math.sin(angle) * 0.045);
        fountain.add(drop);
        animData.waterDrops.push({
          mesh: drop,
          angle,
          radius: d === 0 ? 0.015 : 0.055,
          baseY: d === 0 ? 0.245 : 0.21,
          hopAmp: d === 0 ? 0.052 : 0.042,
          phaseOffset: d * 1.15
        });
      }

      // Filter-Aufsatz & Frische-LED hinten am Trinkbrunnen (ab St. 2)
      if (level >= 2) {
        const filterPod = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.12, 0.085),
          creamShell
        );
        filterPod.position.set(0, 0.075, -0.295);
        fountain.add(filterPod);

        const aquaLedMat = makeStatusLed('#80f2ff', '#2bc7e8', 0.95);
        const aquaLed = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), aquaLedMat);
        aquaLed.position.set(0, 0.115, -0.252);
        fountain.add(aquaLed);
      }

      // St. 3: Weiches Warmlicht-Leuchten unter der gesamten Smart-Chef-Station
      if (level >= 3) {
        const warmRingFountain = new THREE.Mesh(
          new THREE.TorusGeometry(0.285, 0.008, 8, 26),
          warmGlowStripMat
        );
        warmRingFountain.rotation.x = Math.PI / 2;
        warmRingFountain.position.y = 0.018;
        fountain.add(warmRingFountain);

        const warmRingBowl = new THREE.Mesh(
          new THREE.TorusGeometry(0.272, 0.008, 8, 26),
          warmGlowStripMat
        );
        warmRingBowl.rotation.x = Math.PI / 2;
        warmRingBowl.position.y = 0.018;
        foodBowl.add(warmRingBowl);

        const auraFood = this._buildGlowAuraDisc(0.42, '#ffe39c', 0.26);
        auraFood.mesh.position.set(-0.5, 0.011, -0.05);
        station.add(auraFood.mesh);
        animData.auraMats.push(auraFood);

        const auraWater = this._buildGlowAuraDisc(0.42, '#ffe39c', 0.24);
        auraWater.mesh.position.set(0.5, 0.011, 0);
        station.add(auraWater.mesh);
        animData.auraMats.push(auraWater);
      }
    } else if (machineId === 'selfCleanLitter') {
      // 2. Super-Kastenkistl „CleanBox Pro“ (ersetzt das klassische Katzenklo sauber!)
      const domeCream = makePastelShell(level >= 3 ? '#fbf4e8' : '#f4ecde', 0.34);
      const domeMint = makePastelShell(level >= 2 ? '#8bc2b5' : '#a2cdc2', 0.4);

      // Weiche Filz-Vorlegematte vor dem Einstieg
      const matShape = createRoundedRectShape(0.62, 0.32, 0.11);
      const matGeo = new THREE.ExtrudeGeometry(matShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.01,
        bevelSegments: 2
      });
      matGeo.rotateX(Math.PI / 2);
      const catchMat = new THREE.Mesh(matGeo, makeFeltColor('#e6d7c1', 0.95));
      catchMat.position.set(0, 0.018, 0.34);
      animRoot.add(catchMat);

      // Solider abgerundeter Sockel
      const baseDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.33, 0.16, 24), domeMint);
      baseDrum.position.y = 0.08;
      animRoot.add(baseDrum);

      // Gemütliche runde Smart-Kuppel
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.325, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
        domeCream
      );
      dome.scale.set(1.02, 1.06, 0.98);
      dome.position.y = 0.16;
      animRoot.add(dome);

      // Äquator-Ring (ab St. 2 glänzend verchromt / Messing)
      const waistRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.322, 0.018, 10, 28),
        level >= 2 ? chromeMat : domeMint
      );
      waistRing.rotation.x = Math.PI / 2;
      waistRing.position.y = 0.165;
      animRoot.add(waistRing);

      // Einstiegsbogen vorne mit dunklem gemütlichen Innenraum & kleiner Trittstufe
      const portalRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.145, 0.022, 10, 22, Math.PI),
        domeCream
      );
      portalRim.position.set(0, 0.165, 0.275);
      animRoot.add(portalRim);

      const portalRecess = new THREE.Mesh(
        new THREE.CircleGeometry(0.14, 18),
        new THREE.MeshStandardMaterial({ color: '#2b2421', roughness: 0.95 })
      );
      portalRecess.position.set(0, 0.19, 0.268);
      animRoot.add(portalRecess);

      const stepLip = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.02, 0.21, 6, 10),
        level >= 2 ? brassAccent : domeMint
      );
      stepLip.rotation.z = Math.PI / 2;
      stepLip.position.set(0, 0.075, 0.305);
      animRoot.add(stepLip);

      // Sanft leuchtender grüner Status-Ring um den Einstiegsbogen
      const statusRingMat = makeStatusLed('#7bf5a8', '#2be07a', level >= 2 ? 1.15 : 0.85);
      const statusRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.162, 0.011, 8, 24, Math.PI),
        statusRingMat
      );
      statusRing.position.set(0, 0.165, 0.288);
      animRoot.add(statusRing);

      // Rotierender Clean-Akzent oben auf der Kuppel (Frische-Rotor)
      const cleanHub = new THREE.Group();
      cleanHub.position.set(0, 0.505, -0.01);
      animRoot.add(cleanHub);

      const ventBezel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.11, 0.032, 18),
        level >= 2 ? chromeMat : domeMint
      );
      cleanHub.add(ventBezel);

      const cleanRotor = new THREE.Group();
      cleanRotor.position.y = 0.02;
      cleanHub.add(cleanRotor);

      const rotorRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.009, 8, 20),
        statusRingMat
      );
      rotorRing.rotation.x = Math.PI / 2;
      cleanRotor.add(rotorRing);

      const vaneMat = level >= 2 ? brassAccent : domeCream;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const vane = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.048, 4, 8), vaneMat);
        vane.rotation.z = Math.PI / 2;
        vane.rotation.y = a;
        vane.position.set(Math.cos(a) * 0.032, 0.004, Math.sin(a) * 0.032);
        cleanRotor.add(vane);
      }
      animData.rotors.push({ obj: cleanRotor, speed: level >= 3 ? 2.1 : 1.35 });

      if (level >= 2) {
        // Aktivkohle-Seiten-Badges
        for (const side of [-1, 1]) {
          const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.014, 12), chromeMat);
          badge.rotation.z = Math.PI / 2;
          badge.position.set(side * 0.315, 0.25, 0.02);
          animRoot.add(badge);
        }
      }

      if (level >= 3) {
        // St. 3: Spa-Krönchen + kleine Lavendelzweige + sanfter Spa-Glow!
        const crown = this._buildMiniCrown(0.75);
        crown.position.set(0, 0.032, 0);
        cleanHub.add(crown);

        const lavStemMat = new THREE.MeshStandardMaterial({ color: '#6b9460', roughness: 0.85 });
        const lavBloomMat = makeFeltColor('#b88ce6', 0.82);
        for (let s = 0; s < 2; s++) {
          const sprig = new THREE.Group();
          sprig.position.set(0.24 + s * 0.035, 0.16, 0.16 - s * 0.03);
          sprig.rotation.set(0.15, 0.2, -0.28 - s * 0.16);
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.15, 6), lavStemMat);
          stem.position.y = 0.075;
          sprig.add(stem);
          for (let b = 0; b < 4; b++) {
            const bud = new THREE.Mesh(new THREE.SphereGeometry(0.015 - b * 0.0015, 7, 6), lavBloomMat);
            bud.position.set(((b % 2) - 0.5) * 0.014, 0.095 + b * 0.022, 0);
            sprig.add(bud);
          }
          animRoot.add(sprig);
        }

        const aura = this._buildGlowAuraDisc(0.42, '#c8f5d4', 0.26);
        animRoot.add(aura.mesh);
        animData.auraMats.push(aura);
      }
    } else if (machineId === 'roboVac') {
      // 3. Saug- & Wischroboter „Brummi“ (r ≈ 0.34, h ≈ 0.12, Front zeigt nach +Z!)
      const chassis = new THREE.Group();
      animRoot.add(chassis);
      animData.chassis = chassis;

      const rubberMat = new THREE.MeshStandardMaterial({ color: '#4c5259', roughness: 0.85 });
      const tealBodyMat = makePastelShell(level >= 3 ? '#6ec4bd' : '#7accc4', 0.36);
      const creamTopMat = makePastelShell('#faf1e2', 0.32);

      // Unterer Soft-Bumper-Ring
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.334, 0.042, 26), rubberMat);
      skirt.position.y = 0.024;
      chassis.add(skirt);

      // Haupt-Korpus in Pastell-Türkis
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.328, 0.342, 0.068, 26), tealBodyMat);
      body.position.y = 0.072;
      chassis.add(body);

      // Cremefarbener Oberdeckel
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.278, 0.312, 0.024, 24), creamTopMat);
      topCap.position.y = 0.112;
      chassis.add(topCap);

      // Ab St. 2: verchromte/goldene Zierleiste + Wischmopp-Pad hinten
      if (level >= 2) {
        const trim = new THREE.Mesh(new THREE.TorusGeometry(0.328, 0.012, 8, 28), chromeMat);
        trim.rotation.x = Math.PI / 2;
        trim.position.y = 0.098;
        chassis.add(trim);

        const mopPad = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.23, 0.018, 18, 1, false, Math.PI * 0.65, Math.PI * 0.7),
          makeFeltColor('#a8d8e6', 0.96)
        );
        mopPad.position.set(0, 0.01, -0.09);
        chassis.add(mopPad);
      }

      // Leuchtender Status-LED-Ring auf der Oberseite
      const ledMat = new THREE.MeshStandardMaterial({
        color: '#88ffd0',
        emissive: '#34e89e',
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.1
      });
      animData.ledMat = ledMat;
      animData.statusMats.push({ mat: ledMat, base: 0.85 });

      const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.014, 10, 28), ledMat);
      ledRing.rotation.x = Math.PI / 2;
      ledRing.position.y = 0.125;
      chassis.add(ledRing);

      // St. 3: kleines goldenes Kuschel-Kissen-Pad oben drauf („Katzen-Taxi Deluxe“)!
      if (level >= 3) {
        const padMat = makeFeltColor('#f0c96e', 0.92);
        const cushionPad = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.235, 0.048, 22), padMat);
        cushionPad.position.y = 0.146;
        chassis.add(cushionPad);

        const cushionTuft = new THREE.Mesh(
          new THREE.SphereGeometry(0.215, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
          makeFeltColor('#f7d988', 0.94)
        );
        cushionTuft.scale.set(1, 0.28, 1);
        cushionTuft.position.y = 0.162;
        chassis.add(cushionTuft);

        const piping = new THREE.Mesh(new THREE.TorusGeometry(0.224, 0.012, 8, 24), brassAccent);
        piping.rotation.x = Math.PI / 2;
        piping.position.y = 0.165;
        chassis.add(piping);

        const miniCrown = this._buildMiniCrown(0.68);
        miniCrown.position.set(0, 0.172, -0.155);
        miniCrown.rotation.x = -0.18;
        chassis.add(miniCrown);

        const aura = this._buildGlowAuraDisc(0.41, '#ffe49e', 0.24);
        aura.mesh.position.y = 0.004;
        chassis.add(aura.mesh);
        animData.auraMats.push(aura);
      } else {
        const centerBtn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.044, 0.048, 0.014, 14),
          level >= 2 ? brassAccent : tealBodyMat
        );
        centerBtn.position.y = 0.128;
        chassis.add(centerBtn);
      }

      // 2 drehende kleine Seitenbürstchen vorne links & rechts
      const buildSideBrush = (side) => {
        const brush = new THREE.Group();
        brush.position.set(side * 0.255, 0.015, 0.225);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 10), rubberMat);
        brush.add(hub);
        const bristleMat = new THREE.MeshStandardMaterial({
          color: level >= 2 ? '#f5b858' : '#f2dfba',
          roughness: 0.78
        });
        for (let b = 0; b < 3; b++) {
          const a = (b / 3) * Math.PI * 2;
          const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.082, 4, 6), bristleMat);
          arm.rotation.z = Math.PI / 2;
          arm.rotation.y = a;
          arm.position.set(Math.cos(a) * 0.052, 0, Math.sin(a) * 0.052);
          brush.add(arm);
        }
        return brush;
      };
      const brushL = buildSideBrush(-1);
      const brushR = buildSideBrush(1);
      chassis.add(brushL, brushR);
      animData.brushL = brushL;
      animData.brushR = brushR;

      // 2 riesig niedliche Wackel-Äuglein vorne (+Z) + rosa Bäckchen!
      const scleraMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.18, metalness: 0.04 });
      const pupilMat = new THREE.MeshStandardMaterial({ color: '#1b1d24', roughness: 0.12, metalness: 0.08 });
      const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const blushMat = makeFeltColor('#f4a2a0', 0.92);

      const pupils = [];
      for (const side of [-1, 1]) {
        const eyeGroup = new THREE.Group();
        eyeGroup.position.set(side * 0.095, 0.118, 0.258);
        eyeGroup.rotation.x = -0.28;
        eyeGroup.rotation.y = side * 0.22;

        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), scleraMat);
        sclera.scale.set(1.0, 1.04, 0.62);
        eyeGroup.add(sclera);

        const pupil = new THREE.Group();
        pupil.position.set(0, -0.004, 0.029);
        const pupilDot = new THREE.Mesh(new THREE.SphereGeometry(0.029, 12, 10), pupilMat);
        pupilDot.scale.set(1.0, 1.0, 0.55);
        const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), glintMat);
        catchlight.position.set(0.01, 0.011, 0.013);
        pupil.add(pupilDot, catchlight);
        eyeGroup.add(pupil);
        pupils.push(pupil);

        chassis.add(eyeGroup);

        // Süßes rosa Filz-Bäckchen
        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), blushMat);
        blush.scale.set(1.2, 0.72, 0.35);
        blush.position.set(side * 0.175, 0.075, 0.292);
        blush.rotation.y = side * 0.45;
        chassis.add(blush);
      }
      animData.pupilL = pupils[0];
      animData.pupilR = pupils[1];

      // Freundliches kleines Lächeln vorne am Bumper
      const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.042, 0.006, 6, 14, Math.PI),
        new THREE.MeshStandardMaterial({ color: '#42332a', roughness: 0.7 })
      );
      smile.rotation.z = Math.PI;
      smile.position.set(0, 0.068, 0.336);
      chassis.add(smile);
    } else if (machineId === 'groomingArch') {
      // 4. Wellness-Bürstenbogen „Flausch-Spa“ (living, x: -8.15, z: 0.95)
      const woodMat = this.sharedMaterials.woodWarm;
      const feltBaseMat = makeFeltColor(level >= 3 ? '#e4daf0' : '#eadbc4', 0.95);
      const bristleBaseMat = makeFeltColor(level >= 3 ? '#d9c2ed' : '#f2dfca', 0.96);

      // Abgerundete gemütliche Filz-Matte auf flachem Holzsockel
      const baseShape = createRoundedRectShape(0.76, 0.48, 0.18);
      const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.026,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.012,
        bevelSegments: 2
      });
      baseGeo.rotateX(Math.PI / 2);
      const baseWood = new THREE.Mesh(baseGeo, woodMat);
      baseWood.position.y = 0.032;
      animRoot.add(baseWood);

      const feltShape = createRoundedRectShape(0.68, 0.41, 0.15);
      const feltGeo = new THREE.ExtrudeGeometry(feltShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.008,
        bevelSegments: 2
      });
      feltGeo.rotateX(Math.PI / 2);
      const feltMat = new THREE.Mesh(feltGeo, feltBaseMat);
      feltMat.position.y = 0.048;
      animRoot.add(feltMat);

      // Zwei kleine Holz-Sockelklötze links & rechts für den Bogen
      for (const side of [-1, 1]) {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 0.085, 14), woodMat);
        foot.position.set(side * 0.31, 0.082, 0);
        animRoot.add(foot);
        if (level >= 2) {
          const collar = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.01, 8, 16), chromeMat);
          collar.rotation.x = Math.PI / 2;
          collar.position.set(side * 0.31, 0.122, 0);
          animRoot.add(collar);
        }
      }

      // Stabiler geschwungener Holz-Bogen
      const woodArch = new THREE.Mesh(
        new THREE.TorusGeometry(0.31, 0.032, 12, 26, Math.PI),
        woodMat
      );
      woodArch.position.y = 0.12;
      animRoot.add(woodArch);

      // Weiche halbrunde Bürsten-Rolle innen im Bogen + fühlbare Borsten-Noppen
      const brushArch = new THREE.Mesh(
        new THREE.TorusGeometry(0.258, 0.046, 12, 26, Math.PI),
        bristleBaseMat
      );
      brushArch.position.y = 0.12;
      animRoot.add(brushArch);

      const tuftMat = makeFeltColor(level >= 3 ? '#f4e8ff' : '#fff5e6', 0.94);
      const tuftGeo = new THREE.CapsuleGeometry(0.013, 0.022, 4, 6);
      const tuftCount = 13;
      for (let i = 0; i < tuftCount; i++) {
        const a = 0.16 + (i / (tuftCount - 1)) * (Math.PI - 0.32);
        const r = 0.215;
        const tuft = new THREE.Mesh(tuftGeo, tuftMat);
        tuft.position.set(Math.cos(a) * r, 0.12 + Math.sin(a) * r, 0);
        tuft.rotation.z = a + Math.PI / 2;
        animRoot.add(tuft);
      }

      // Kleines schaukelndes Wohlfühl-Pompom unter dem Bogen-Scheitel
      const swayPivot = new THREE.Group();
      swayPivot.position.set(0, 0.355, 0.055);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.07, 6), this.sharedMaterials.sisal);
      cord.position.y = -0.035;
      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 8),
        makeFeltColor(level >= 3 ? '#c69df0' : '#f2a885', 0.92)
      );
      pom.position.y = -0.075;
      swayPivot.add(cord, pom);
      animRoot.add(swayPivot);
      animData.swayPivots.push({ pivot: swayPivot, amp: 0.08, freq: 2.1 });

      if (level >= 2) {
        const ledMat = makeStatusLed('#c8f7d4', '#5fe896', 0.95);
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), ledMat);
        led.position.set(0.31, 0.09, 0.058);
        animRoot.add(led);

        const brassBand = new THREE.Mesh(
          new THREE.TorusGeometry(0.342, 0.008, 8, 24, Math.PI),
          brassAccent
        );
        brassBand.position.y = 0.12;
        animRoot.add(brassBand);
      }

      if (level >= 3) {
        // St. 3: Zarter Lavendel-/Spa-Glanz & goldene Wellness-Krone!
        const lavMat = makeFeltColor('#b789eb', 0.8);
        const leafMat = makeFeltColor('#7cb372', 0.85);
        for (let i = 0; i < 7; i++) {
          const a = 0.35 + (i / 6) * (Math.PI - 0.7);
          const gx = Math.cos(a) * 0.342;
          const gy = 0.12 + Math.sin(a) * 0.342;
          const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), lavMat);
          blossom.position.set(gx, gy, 0.026);
          animRoot.add(blossom);
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.018, 7, 5), leafMat);
          leaf.scale.set(1.5, 0.55, 0.8);
          leaf.position.set(gx * 0.96, gy + 0.012, -0.022);
          leaf.rotation.z = a;
          animRoot.add(leaf);
        }

        const crown = this._buildMiniCrown(0.8);
        crown.position.set(0, 0.465, 0);
        animRoot.add(crown);

        const aura = this._buildGlowAuraDisc(0.42, '#d8b8ff', 0.28);
        animRoot.add(aura.mesh);
        animData.auraMats.push(aura);
      }
    } else if (machineId === 'autoBallLauncher') {
      // 5. Garten-Ballwerfer „Wurf-O-Mat“ (garden, x: 8.65, z: -1.15)
      const greenBodyMat = makePastelShell(level >= 3 ? '#5ca864' : '#6cb070', 0.42);
      const orangeAccentMat = makePastelShell('#f28b44', 0.38);
      const creamPanelMat = makePastelShell('#faf1e2', 0.4);

      // Standfester abgerundeter Garten-Sockel
      const baseShape = createRoundedRectShape(0.46, 0.44, 0.12);
      const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.012,
        bevelSegments: 2
      });
      baseGeo.rotateX(Math.PI / 2);
      const plinth = new THREE.Mesh(baseGeo, this.sharedMaterials.woodWarm);
      plinth.position.y = 0.055;
      animRoot.add(plinth);

      // Fröhliches abgerundetes Gehäuse
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.215, 0.31, 18), greenBodyMat);
      housing.position.set(0, 0.21, -0.02);
      animRoot.add(housing);

      const frontFace = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 18), creamPanelMat);
      frontFace.rotation.x = Math.PI / 2;
      frontFace.position.set(0, 0.20, 0.17);
      animRoot.add(frontFace);

      // Schräges Abschussrohr nach vorne-oben (+Z, +Y)
      const barrelPivot = new THREE.Group();
      barrelPivot.position.set(0, 0.24, 0.08);
      barrelPivot.rotation.x = 0.72; // ~41° nach oben-vorne geneigt
      animRoot.add(barrelPivot);

      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.098, 0.32, 18),
        orangeAccentMat
      );
      barrel.position.y = 0.15;
      barrelPivot.add(barrel);

      const muzzle = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.018, 10, 20),
        level >= 2 ? chromeMat : creamPanelMat
      );
      muzzle.rotation.x = Math.PI / 2;
      muzzle.position.y = 0.305;
      barrelPivot.add(muzzle);

      const bore = new THREE.Mesh(
        new THREE.CircleGeometry(0.076, 16),
        new THREE.MeshStandardMaterial({ color: '#2b241f', roughness: 0.92 })
      );
      bore.rotation.x = -Math.PI / 2;
      bore.position.y = 0.304;
      barrelPivot.add(bore);

      // Bereitliegender Tennisball im Abschussrohr
      const tennisMat = makeFeltColor('#d8eb46', 0.88);
      const readyBall = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), tennisMat);
      readyBall.position.y = 0.26;
      barrelPivot.add(readyBall);

      // Kleiner Ball-Korb oben auf dem Gehäuse
      const hopper = new THREE.Group();
      hopper.position.set(0, 0.365, -0.04);
      animRoot.add(hopper);

      const basketWall = new THREE.Mesh(
        new THREE.CylinderGeometry(0.165, 0.115, 0.14, 16, 1, true),
        new THREE.MeshStandardMaterial({
          color: level >= 2 ? '#e5b84b' : '#f28b44',
          roughness: 0.45,
          metalness: level >= 2 ? 0.55 : 0.05,
          side: THREE.DoubleSide
        })
      );
      basketWall.position.y = 0.07;
      hopper.add(basketWall);

      const basketRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.165, 0.014, 8, 20),
        level >= 2 ? brassAccent : creamPanelMat
      );
      basketRim.rotation.x = Math.PI / 2;
      basketRim.position.y = 0.14;
      hopper.add(basketRim);

      // Bälle im Korb (St. 3: bunte Konfetti-Farben!)
      const ballColors = level >= 3
        ? ['#d8eb46', '#ff829c', '#6ecaf5', '#ffd159', '#9ef086']
        : ['#d8eb46', '#cde63e', '#e2f05b', '#d8eb46'];
      const ballCount = level >= 2 ? 5 : 3;
      const ballPositions = [
        [-0.055, 0.085, 0.03],
        [0.055, 0.085, 0.025],
        [0.0, 0.088, -0.055],
        [-0.035, 0.148, -0.01],
        [0.042, 0.146, 0.015]
      ];
      for (let i = 0; i < ballCount; i++) {
        const bp = ballPositions[i];
        const bMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.05, 10, 8),
          makeFeltColor(ballColors[i % ballColors.length], 0.88)
        );
        bMesh.position.set(bp[0], bp[1], bp[2]);
        hopper.add(bMesh);
      }

      // Status-Lämpchen seitlich/oben
      const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.06, 8), chromeMat);
      lampStem.position.set(-0.18, 0.37, 0.06);
      animRoot.add(lampStem);

      const ledMat = makeStatusLed('#a8ff78', '#52e84a', level >= 2 ? 1.1 : 0.8);
      const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), ledMat);
      lampBulb.position.set(-0.18, 0.415, 0.06);
      animRoot.add(lampBulb);

      if (level >= 2) {
        // Verchromte Seiten-Spannringe + zweites Status-Lämpchen
        for (const side of [-1, 1]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 8, 16), chromeMat);
          ring.rotation.y = Math.PI / 2;
          ring.position.set(side * 0.205, 0.21, -0.01);
          animRoot.add(ring);
        }
        const led2 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), makeStatusLed('#ffd66b', '#ffaa2b', 0.95));
        led2.position.set(0.18, 0.39, 0.06);
        animRoot.add(led2);
      }

      if (level >= 3) {
        const crown = this._buildMiniCrown(0.88);
        crown.position.set(0, 0.56, -0.04);
        animRoot.add(crown);

        const aura = this._buildGlowAuraDisc(0.38, '#ffe07d', 0.26);
        animRoot.add(aura.mesh);
        animData.auraMats.push(aura);
      }
    } else if (machineId === 'wellnessStation') {
      // 6. Kräuter- & Vitamin-Wellnessbar (kitchen, x: 5.15, z: -1.35)
      const woodWarm = this.sharedMaterials.woodWarm;
      const woodLight = this.sharedMaterials.woodLight;

      // Schlanker gedrechselter Holzsockel (kompakte Standfläche r = 0.21)
      const footDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.215, 0.052, 20), woodWarm);
      footDisc.position.y = 0.026;
      animRoot.add(footDisc);

      const pedestalCol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.28, 18), woodLight);
      pedestalCol.position.y = 0.185;
      animRoot.add(pedestalCol);

      const waistCollar = new THREE.Mesh(
        new THREE.TorusGeometry(0.12, 0.015, 8, 20),
        level >= 2 ? brassAccent : woodWarm
      );
      waistCollar.rotation.x = Math.PI / 2;
      waistCollar.position.y = 0.185;
      animRoot.add(waistCollar);

      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.195, 0.044, 20), woodWarm);
      tableTop.position.y = 0.345;
      animRoot.add(tableTop);

      // Kleines grünes Wellness-Blatt-Emblem vorne am Sockel
      const emblem = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 8),
        makeFeltColor('#7bc47f', 0.85)
      );
      emblem.scale.set(1.1, 1.1, 0.38);
      emblem.position.set(0, 0.24, 0.125);
      animRoot.add(emblem);

      if (level >= 2) {
        const rail = new THREE.Mesh(new THREE.TorusGeometry(0.198, 0.009, 8, 24), brassAccent);
        rail.rotation.x = Math.PI / 2;
        rail.position.y = 0.385;
        animRoot.add(rail);
      }

      // Leuchtendes Kräuter-Diffusor-Glas in der Mitte des Holzsockels
      const diffuserBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.105, 0.048, 18),
        this.sharedMaterials.ceramicCream
      );
      diffuserBase.position.y = 0.39;
      animRoot.add(diffuserBase);

      // Leuchtender Kräuter-Kern (sanftes goldenes Licht!)
      const herbGlowMat = new THREE.MeshStandardMaterial({
        color: '#ffe694',
        emissive: '#ffbf47',
        emissiveIntensity: level >= 3 ? 1.25 : 0.78,
        roughness: 0.22,
        metalness: 0.05
      });
      animData.glowMats.push({ mat: herbGlowMat, base: level >= 3 ? 1.25 : 0.78 });

      const essenceCore = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.14, 16), herbGlowMat);
      essenceCore.position.y = 0.485;
      animRoot.add(essenceCore);

      const essenceOrb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), herbGlowMat);
      essenceOrb.position.y = 0.565;
      animRoot.add(essenceOrb);

      // Glasglocke rund um den Diffusor
      const bellGlassMat = new THREE.MeshStandardMaterial({
        color: '#fff9e8',
        transparent: true,
        opacity: 0.38,
        roughness: 0.08,
        metalness: 0.12,
        depthWrite: false
      });
      const bellCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.18, 18), bellGlassMat);
      bellCyl.position.y = 0.505;
      animRoot.add(bellCyl);

      const bellDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.092, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        bellGlassMat
      );
      bellDome.position.y = 0.595;
      animRoot.add(bellDome);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.04, 0.034, 12),
        level >= 2 ? brassAccent : woodWarm
      );
      cap.position.y = 0.695;
      animRoot.add(cap);

      // Frische Minzblättchen rund um den Diffusor
      const mintMatA = makeFeltColor('#5fb86d', 0.84);
      const mintMatB = makeFeltColor('#7fd482', 0.84);
      const leafGeo = new THREE.SphereGeometry(0.036, 8, 6);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? mintMatA : mintMatB);
        leaf.scale.set(1.45, 0.36, 0.78);
        leaf.position.set(Math.cos(a) * 0.125, 0.398 + (i % 2) * 0.018, Math.sin(a) * 0.125);
        leaf.rotation.set(0.28, -a, 0.35);
        animRoot.add(leaf);
      }

      // Zwei kleine Vitamin-Fläschchen am Rand der Wellnessbar
      const vialColors = ['#f5a673', '#8ad6c7'];
      for (let v = 0; v < 2; v++) {
        const vx = v === 0 ? -0.135 : 0.135;
        const vz = 0.08;
        const vial = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.022, 0.075, 10),
          makePastelShell(vialColors[v], 0.24)
        );
        vial.position.set(vx, 0.405, vz);
        const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.018, 8), woodWarm);
        cork.position.set(vx, 0.448, vz);
        animRoot.add(vial, cork);
      }

      if (level >= 2) {
        const ledMat = makeStatusLed('#a5ffbc', '#4ce07c', 0.95);
        const statusDot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), ledMat);
        statusDot.position.set(0, 0.392, 0.106);
        animRoot.add(statusDot);
      }

      if (level >= 3) {
        // St. 3: Goldene Dr.-Sonnenschein-Krone + schwebender goldener Aura-Ring + Kamillenblüten!
        const crown = this._buildMiniCrown(0.76);
        crown.position.y = 0.71;
        animRoot.add(crown);

        const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.008, 8, 26), brassAccent);
        haloRing.rotation.x = Math.PI / 2 + 0.24;
        haloRing.position.y = 0.61;
        animRoot.add(haloRing);
        animData.rotors.push({ obj: haloRing, speed: 1.15 });

        const petalMat = new THREE.MeshStandardMaterial({ color: '#fffdf2', roughness: 0.65 });
        const coreMat = new THREE.MeshStandardMaterial({ color: '#f5c242', roughness: 0.45 });
        for (let f = 0; f < 3; f++) {
          const fa = f * 2.1 + 0.5;
          const fx = Math.cos(fa) * 0.145;
          const fz = Math.sin(fa) * 0.145;
          const flower = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), petalMat);
          flower.scale.set(1.2, 0.5, 1.2);
          flower.position.set(fx, 0.425, fz);
          const fCore = new THREE.Mesh(new THREE.SphereGeometry(0.01, 7, 6), coreMat);
          fCore.position.set(fx, 0.432, fz);
          animRoot.add(flower, fCore);
        }

        const aura = this._buildGlowAuraDisc(0.34, '#ffe182', 0.32);
        animRoot.add(aura.mesh);
        animData.auraMats.push(aura);
      }
    }

    setShadows(outer, true, true);
    return { group: outer, animRoot, animData };
  }

  syncMachines(machinesObj = {}) {
    const state = machinesObj && typeof machinesObj === 'object' ? machinesObj : {};
    const sharedSet = new Set(Object.values(this.sharedMaterials));

    for (const def of SMART_MACHINES) {
      const targetLevel = Math.max(0, Math.min(3, Math.floor(Number(state[def.id]) || 0)));
      const existing = this._machineNodes.get(def.id);
      const currentLevel = existing ? existing.level : 0;

      if (currentLevel === targetLevel) {
        continue;
      }

      let preservedPos = null;
      let preservedYaw = null;
      if (existing) {
        if (def.id === 'roboVac' && existing.group) {
          preservedPos = existing.group.position.clone();
          preservedYaw = existing.group.rotation.y;
        }
        this.machinesGroup.remove(existing.group);
        disposeObject3D(existing.group, sharedSet);
        this._machineNodes.delete(def.id);
        this._machinePulseTimers.delete(def.id);
        if (def.id === 'roboVac') {
          this._roboVacNode = null;
        }
        if (def.id === 'autoFeeder') {
          this._autoFeederFoodFill = null;
          this._autoFeederWaterFill = null;
        }
      }

      if (targetLevel >= 1) {
        const { group, animRoot, animData } = this._createSmartMachineModel(def.id, targetLevel);

        if (def.id === 'autoFeeder') {
          // Exakt mittig über den alten Napf-Positionen (1.8, -2.0) & (2.8, -2.0) platzieren
          group.position.set(def.x ?? 2.3, ROOMS[def.room]?.floorY ?? 0, def.z ?? -2.0);
        } else if (def.id === 'selfCleanLitter') {
          // Exakt an der bestehenden Katzenklo-Position ausrichten und leicht in die Küche öffnen
          const lx = this.litterGroup ? this.litterGroup.position.x : def.x;
          const ly = this.litterGroup ? this.litterGroup.position.y : (ROOMS[def.room]?.floorY ?? 0);
          const lz = this.litterGroup ? this.litterGroup.position.z : def.z;
          group.position.set(lx, ly, lz);
          group.rotation.y = -0.36;
        } else if (def.id === 'roboVac') {
          if (preservedPos) {
            group.position.copy(preservedPos);
            group.position.y = 0.02;
            group.rotation.y = preservedYaw ?? 0;
          } else {
            group.position.set(def.x ?? 1.15, 0.02, def.z ?? 0.65);
            group.rotation.y = 0.25;
          }
        } else if (def.id === 'autoBallLauncher') {
          group.position.set(def.x ?? 8.65, ROOMS[def.room]?.floorY ?? 0, def.z ?? -1.15);
          group.rotation.y = 0.62;
        } else {
          group.position.set(def.x ?? 0, ROOMS[def.room]?.floorY ?? 0, def.z ?? 0);
        }

        const tierMeta = def.tiers?.find((t) => t.level === targetLevel) || def.tiers?.[targetLevel - 1];
        const tierLabel = tierMeta?.name ? ` · ${tierMeta.name}` : '';
        const perkSuffix = tierMeta?.perk ? ` — ${tierMeta.perk}` : '';
        const roomLabel = def.id === 'selfCleanLitter'
          ? (ROOMS.kitchen?.name || 'Küche')
          : (ROOMS[def.room]?.name || 'Haus');

        const tagPayload = {
          machineId: def.id,
          machineLevel: targetLevel,
          hoverInfo: {
            id: `machine_${def.id}`,
            machineId: def.id,
            level: targetLevel,
            icon: def.icon || '⚙️',
            title: `${def.name} (St. ${targetLevel}/3)`,
            category: `Smart-Helfer · ${roomLabel}${tierLabel}`,
            desc: `${def.desc}${perkSuffix}`
          }
        };
        if (def.id === 'autoFeeder') {
          tagPayload.interact = 'bowl';
          tagPayload.hoverInfo.interact = 'bowl';
        }
        if (def.id === 'selfCleanLitter') {
          tagPayload.interact = 'litter';
          tagPayload.hoverInfo.interact = 'litter';
        }
        tagTree(group, tagPayload);

        this.machinesGroup.add(group);
        const node = {
          id: def.id,
          level: targetLevel,
          group,
          animRoot,
          animData,
          meta: def
        };
        this._machineNodes.set(def.id, node);
        if (def.id === 'roboVac') {
          this._roboVacNode = node;
        }
        if (def.id === 'autoFeeder') {
          this._autoFeederFoodFill = animData.foodFill || null;
          this._autoFeederWaterFill = animData.waterFill || null;
        }
      }
    }

    // Klassische Futter- & Wasserschüsseln sauber ausblenden solange Küche gesperrt oder autoFeeder >= 1, sonst wieder zeigen
    if (this.bowlsGroup) {
      this.bowlsGroup.visible = this.kitchenUnlocked && !this._machineNodes.has('autoFeeder');
    }
    if (this._machineNodes.has('autoFeeder')) {
      this.updateBowls(this.foodLevel, this.waterLevel);
    }

    // Klassisches offenes Katzenklo sauber ausblenden solange Küche gesperrt oder selfCleanLitter >= 1, sonst wieder zeigen
    if (this.litterGroup) {
      this.litterGroup.visible = this.kitchenUnlocked && !this._machineNodes.has('selfCleanLitter');
    }
  }

  pulseMachine(machineId) {
    if (!machineId || !this._machineNodes.has(machineId)) return;
    this._machinePulseTimers.set(machineId, 0.55);
  }

  _stepMachineAnimations(dt = 0.016, time = 0) {
    const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    const pulseBoostMap = new Map();

    // 1. Fröhliche Bounce-/Glow-Impulse (0.55s) je Maschine abarbeiten
    for (const [id, remaining] of this._machinePulseTimers.entries()) {
      const node = this._machineNodes.get(id);
      const next = Math.max(0, remaining - stepDt);
      if (!node || next <= 0) {
        this._machinePulseTimers.delete(id);
        if (node?.animRoot) {
          node.animRoot.position.y = 0;
          node.animRoot.scale.set(1, 1, 1);
        }
        continue;
      }
      this._machinePulseTimers.set(id, next);
      const u = 1 - next / 0.55;
      const hop = Math.sin(u * Math.PI) * 0.11 * (1 - u * 0.25);
      const wave = Math.sin(u * Math.PI * 2.5) * Math.exp(-u * 3.0);
      const scaleY = Math.max(0.84, 1 + wave * 0.16);
      const scaleXZ = Math.max(0.88, 1 - wave * 0.08);
      node.animRoot.position.y = hop;
      node.animRoot.scale.set(scaleXZ, scaleY, scaleXZ);
      pulseBoostMap.set(id, Math.sin(u * Math.PI) * 0.95);
    }

    // 2. Sanftes Pulsieren, Sprudeln, Rotieren & Leuchten aller aktiven Maschinen
    for (const [id, node] of this._machineNodes.entries()) {
      const anim = node.animData;
      if (!anim) continue;
      const pulseBoost = pulseBoostMap.get(id) || 0;
      const ph = anim.phase || 0;

      for (const sm of anim.statusMats) {
        if (id === 'roboVac' && sm.mat === anim.ledMat) continue;
        sm.mat.emissiveIntensity = sm.base * (0.76 + 0.24 * Math.sin(time * 2.6 + ph)) + pulseBoost;
      }
      for (const gm of anim.glowMats) {
        gm.mat.emissiveIntensity = gm.base * (0.84 + 0.16 * Math.sin(time * 2.1 + ph)) + pulseBoost * 0.7;
      }
      for (const aura of anim.auraMats) {
        aura.mat.opacity = Math.min(0.65, aura.baseOpacity * (0.78 + 0.22 * Math.sin(time * 1.9 + ph)) + pulseBoost * 0.22);
      }
      for (const rot of anim.rotors) {
        rot.obj.rotation.y += stepDt * rot.speed;
      }
      for (const sp of anim.swayPivots) {
        sp.pivot.rotation.z = Math.sin(time * sp.freq + ph) * sp.amp;
      }
      const hasWater = !anim.waterFill || anim.waterFill.visible;
      const rippleY = anim.waterFill ? anim.waterFill.position.y + 0.015 : 0.16;
      if (Array.isArray(anim.waterRipples)) {
        for (const wr of anim.waterRipples) {
          wr.mesh.visible = hasWater;
          if (!hasWater) continue;
          const p = ((time * 0.62 + ph + wr.phaseOffset) % 1 + 1) % 1;
          const sc = 0.72 + p * 2.05;
          wr.mesh.position.y = rippleY;
          wr.mesh.scale.set(sc, sc, 1);
          wr.mat.opacity = Math.sin(p * Math.PI) * 0.62;
        }
      } else if (anim.waterRipple) {
        const p = ((time * 0.65 + ph) % 1 + 1) % 1;
        const sc = 0.65 + p * 1.35;
        anim.waterRipple.mesh.scale.set(sc, sc, 1);
        anim.waterRipple.mat.opacity = Math.sin(p * Math.PI) * 0.62;
      }
      if (Array.isArray(anim.waterArcs)) {
        for (const wa of anim.waterArcs) {
          wa.mesh.visible = hasWater;
          if (!hasWater) continue;
          const shimmer = 0.5 + 0.5 * Math.sin(time * 6.2 + ph + wa.phaseOffset * Math.PI * 2);
          wa.mat.opacity = 0.56 + shimmer * 0.28;
          wa.mesh.scale.set(1, 0.94 + shimmer * 0.12, 1);
        }
      }
      if (Array.isArray(anim.waterDrops)) {
        for (const wd of anim.waterDrops) {
          wd.mesh.visible = hasWater;
          if (!hasWater) continue;
          const hop = Math.abs(Math.sin(time * 3.8 + ph + wd.phaseOffset));
          const spread = wd.radius + hop * 0.022;
          wd.mesh.position.set(
            Math.cos(wd.angle) * spread,
            wd.baseY + hop * wd.hopAmp,
            Math.sin(wd.angle) * spread
          );
          wd.mesh.scale.set(0.95 - hop * 0.16, 0.88 + hop * 0.36, 0.95 - hop * 0.16);
        }
      } else if (anim.waterDrop) {
        const hop = Math.abs(Math.sin(time * 3.8 + ph));
        anim.waterDrop.position.y = 0.145 + hop * 0.048;
        anim.waterDrop.scale.set(0.95 - hop * 0.15, 0.9 + hop * 0.35, 0.95 - hop * 0.15);
      }
    }

    return pulseBoostMap;
  }

  updateRoboVac(roboVacState, dt = 0.016, time = 0) {
    const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    const shouldStepMachines = this._machineAnimLastTime !== time || time === 0;
    let pulseBoost = 0;
    if (shouldStepMachines) {
      const boostMap = this._stepMachineAnimations(stepDt, time);
      pulseBoost = boostMap.get('roboVac') || 0;
      this._machineAnimLastTime = time;
    } else if (this._machinePulseTimers.has('roboVac')) {
      const rem = this._machinePulseTimers.get('roboVac') || 0;
      const u = 1 - Math.max(0, rem) / 0.55;
      pulseBoost = Math.sin(u * Math.PI) * 0.95;
    }

    const vac = this._roboVacNode;
    if (!vac || !vac.group || !vac.group.visible) return;
    const anim = vac.animData;

    if (roboVacState && roboVacState.active) {
      if (typeof roboVacState.x === 'number' && Number.isFinite(roboVacState.x)) {
        vac.group.position.x = roboVacState.x;
      }
      vac.group.position.y = 0.02;
      if (typeof roboVacState.z === 'number' && Number.isFinite(roboVacState.z)) {
        vac.group.position.z = roboVacState.z;
      }
      if (typeof roboVacState.yaw === 'number' && Number.isFinite(roboVacState.yaw)) {
        vac.group.rotation.y = roboVacState.yaw;
      }

      // 2 kleine Seitenbürstchen drehen sich kontinuierlich
      if (anim?.brushL) anim.brushL.rotation.y += stepDt * 7.5;
      if (anim?.brushR) anim.brushR.rotation.y -= stepDt * 7.5;

      // Süßes leichtes Wackeln der großen Wackel-Äuglein beim Fahren
      const wobbleFreq = roboVacState.cleaning ? 11.5 : 5.4;
      const wobbleAmp = roboVacState.cleaning ? 0.009 : 0.005;
      if (anim?.pupilL) {
        anim.pupilL.position.x = Math.sin(time * wobbleFreq) * wobbleAmp;
        anim.pupilL.position.y = -0.004 + Math.cos(time * wobbleFreq * 1.15) * (wobbleAmp * 0.7);
      }
      if (anim?.pupilR) {
        anim.pupilR.position.x = Math.sin(time * wobbleFreq + 0.35) * wobbleAmp;
        anim.pupilR.position.y = -0.004 + Math.cos(time * wobbleFreq * 1.15 + 0.4) * (wobbleAmp * 0.7);
      }

      // Status-LED sanft pulsieren lassen (heller & schneller beim aktiven Saugen/Wischen!)
      if (anim?.ledMat) {
        if (roboVacState.cleaning) {
          const fastPulse = 0.5 + 0.5 * Math.sin(time * 9.2);
          anim.ledMat.emissiveIntensity = 1.05 + fastPulse * 0.75 + pulseBoost;
        } else {
          const calmPulse = 0.5 + 0.5 * Math.sin(time * 2.8);
          anim.ledMat.emissiveIntensity = 0.48 + calmPulse * 0.38 + pulseBoost;
        }
      }

      // Ganz dezentes Brummen beim aktiven Reinigen
      if (anim?.chassis) {
        anim.chassis.position.y = roboVacState.cleaning ? Math.sin(time * 24) * 0.003 : 0;
      }
    } else if (anim?.ledMat) {
      const idlePulse = 0.5 + 0.5 * Math.sin(time * 2.0);
      anim.ledMat.emissiveIntensity = 0.32 + idlePulse * 0.24 + pulseBoost;
      if (anim.chassis) anim.chassis.position.y = 0;
    }
  }

  getFloorMeshes() {
    const list = [...this.floorMeshes];
    if (this.bedroomUnlocked && this.bedroomFloorRaycaster) list.push(this.bedroomFloorRaycaster);
    if (this.atelierUnlocked && this.atelierFloorRaycaster) list.push(this.atelierFloorRaycaster);
    return list;
  }

  getWallMeshes() {
    const list = [...this.wallMeshes];
    if (this.bedroomUnlocked && this.bedroomWallRaycaster) list.push(this.bedroomWallRaycaster);
    if (this.atelierUnlocked && this.atelierWallRaycaster) list.push(this.atelierWallRaycaster);
    return list;
  }

  getClimbableSurfaceMeshes() {
    const list = [];
    for (const surf of this.climbableSurfaceMeshes) {
      if (surf && this._isHierarchyVisible(surf)) {
        list.push(surf);
      }
    }
    for (const entry of this.furnitureMap.values()) {
      if (Array.isArray(entry.animData?.climbSurfaces)) {
        for (const surf of entry.animData.climbSurfaces) {
          if (surf && this._isHierarchyVisible(surf)) list.push(surf);
        }
      }
    }
    return list;
  }

  /**
   * Liefert ein Array aus 3D-Meshes ALLER Möbel & Gegenstände, auf denen man ein hochgehobenes Tier
   * absetzen kann (jedes Mesh trägt `userData.petDrop = { room, label, kind, surfaceY?, furnitureUid?, spotId?, isRoboVac? }`).
   */
  getPetDropTargets() {
    const list = [];
    const seen = new Set();

    // 1. Alle fest eingebauten Möbel & Oberflächen (Couch, Fensterbank, Wandregale, Bücherregal, Küchenzeile, Tipi, Kissenburg, Himmelbett, Klettersteg)
    for (const mesh of this.petDropStaticMeshes) {
      if (mesh && mesh.isMesh && mesh.userData?.petDrop && this._isHierarchyVisible(mesh) && !seen.has(mesh)) {
        seen.add(mesh);
        list.push(mesh);
      }
    }

    // 2. Alle platzierten dynamischen Möbel (inkl. Kratzbaum-Liegefläche & Kratzbaum-Aussicht!)
    for (const entry of this.furnitureMap.values()) {
      if (!entry || !entry.group || !this._isHierarchyVisible(entry.group)) continue;
      entry.group.traverse((child) => {
        if (child.isMesh && child.userData?.petDrop && !seen.has(child)) {
          seen.add(child);
          list.push(child);
        }
      });
    }

    // 3. Saugroboter Brummi (Taxi!), sobald gebaut & sichtbar
    const vac = this._roboVacNode;
    if (vac && vac.group && this._isHierarchyVisible(vac.group)) {
      const vacRoom = vac.group.position.x >= -1.0 ? 'kitchen' : 'living';
      const vacDrop = {
        room: vacRoom,
        label: '🤖 Saugroboter Brummi (Taxi!)',
        kind: 'roboVac',
        surfaceY: 0.16,
        isRoboVac: true
      };
      vac.group.traverse((child) => {
        if (child.isMesh && !seen.has(child)) {
          child.userData = { ...child.userData, petDrop: { ...vacDrop } };
          seen.add(child);
          list.push(child);
        }
      });
    }

    return list;
  }

  getInteractables() {
    const list = [];
    for (const entry of this.furnitureMap.values()) {
      if (entry && entry.group && this._isHierarchyVisible(entry.group)) {
        list.push(entry.group);
      }
    }
    if (this.tvGroup) list.push(this.tvGroup);
    if (!this.kitchenUnlocked && this.kitchenLockedGroup) {
      list.push(this.kitchenLockedGroup);
    }
    if (this.kitchenUnlocked) {
      if (this.bowlsGroup && this.bowlsGroup.visible) list.push(this.bowlsGroup);
      const smartFeeder = this._machineNodes.get('autoFeeder');
      if (smartFeeder && smartFeeder.group && this._isHierarchyVisible(smartFeeder.group)) {
        list.push(smartFeeder.group);
      }
      if (this.litterGroup && this.litterGroup.visible) list.push(this.litterGroup);
      const smartLitter = this._machineNodes.get('selfCleanLitter');
      if (smartLitter && smartLitter.group && this._isHierarchyVisible(smartLitter.group)) {
        list.push(smartLitter.group);
      }
    }
    if (!this.gardenUnlocked && this.gardenLockedGroup) {
      list.push(this.gardenLockedGroup);
    }
    if (!this.loftUnlocked && this.loftUnlockSign) {
      list.push(this.loftUnlockSign);
    }
    if (this.loftUnlocked) {
      if (this.loftMobileGroup && !list.includes(this.loftMobileGroup)) list.push(this.loftMobileGroup);
      if (this.loftMusicBoxGroup) list.push(this.loftMusicBoxGroup);
      if (this.loftLightSwitchGroup) list.push(this.loftLightSwitchGroup);
    }
    const hasUpper = this.bedroomUnlocked || this.atelierUnlocked;
    if (hasUpper) {
      if (this.bedroomUnlocked) {
        if (this.secretClosetGroup) list.push(this.secretClosetGroup);
        if (this.bedroomStarLampGroup) list.push(this.bedroomStarLampGroup);
        if (this.bedroomNightstandGroup) list.push(this.bedroomNightstandGroup);
      } else if (this.bedroomUnlockSign) {
        list.push(this.bedroomUnlockSign);
      }
      if (this.atelierUnlocked) {
        if (this.bubbleMachineGroup) list.push(this.bubbleMachineGroup);
        if (this.starTelescopeGroup) list.push(this.starTelescopeGroup);
        if (this.atelierLightSwitchGroup) list.push(this.atelierLightSwitchGroup);
      } else if (this.atelierUnlockSign) {
        list.push(this.atelierUnlockSign);
      }
    }
    for (const glass of Object.values(this.glassProps)) {
      if (glass && glass.knocked && glass.group) {
        list.push(glass.group);
      }
    }
    for (const hole of this.mischiefHoleMap.values()) {
      if (hole && hole.group) {
        list.push(hole.group);
      }
    }
    for (const kibble of this.mischiefKibbleMap.values()) {
      if (kibble && kibble.group) {
        list.push(kibble.group);
      }
    }
    for (const mud of this.mischiefMudMap.values()) {
      if (mud && mud.group) {
        list.push(mud.group);
      }
    }
    if (this.mysteryParcelGroup && this.mysteryParcelGroup.visible) {
      list.push(this.mysteryParcelGroup);
    }
    return list;
  }

  getHoverTargets() {
    const list = [];
    for (const target of this.hoverTargets) {
      if (target && this._isHierarchyVisible(target)) {
        list.push(target);
      }
    }
    for (const entry of this.furnitureMap.values()) {
      if (entry && entry.group && this._isHierarchyVisible(entry.group)) {
        list.push(entry.group);
      }
    }
    for (const entry of this._machineNodes.values()) {
      if (!this.kitchenUnlocked && (entry?.id === 'autoFeeder' || entry?.id === 'selfCleanLitter')) {
        continue;
      }
      if (entry && entry.group && this._isHierarchyVisible(entry.group)) {
        list.push(entry.group);
      }
    }
    if (!this.kitchenUnlocked && this.kitchenLockedGroup && this._isHierarchyVisible(this.kitchenLockedGroup)) {
      list.push(this.kitchenLockedGroup);
    }
    if (!this.gardenUnlocked && this.gardenLockedGroup && this._isHierarchyVisible(this.gardenLockedGroup)) {
      list.push(this.gardenLockedGroup);
    }
    if (!this.loftUnlocked && this.loftUnlockSign && this._isHierarchyVisible(this.loftUnlockSign)) {
      list.push(this.loftUnlockSign);
    }
    const hasUpper = this.bedroomUnlocked || this.atelierUnlocked;
    if (hasUpper) {
      if (!this.bedroomUnlocked && this.bedroomUnlockSign && this._isHierarchyVisible(this.bedroomUnlockSign)) {
        list.push(this.bedroomUnlockSign);
      }
      if (!this.atelierUnlocked && this.atelierUnlockSign && this._isHierarchyVisible(this.atelierUnlockSign)) {
        list.push(this.atelierUnlockSign);
      }
    }
    for (const entry of this.carryItemMap.values()) {
      if (entry && entry.group && this._isHierarchyVisible(entry.group)) {
        list.push(entry.group);
      }
    }
    for (const glass of Object.values(this.glassProps)) {
      if (glass && glass.knocked && glass.group && this._isHierarchyVisible(glass.group)) {
        list.push(glass.group);
      }
    }
    for (const hole of this.mischiefHoleMap.values()) {
      if (hole && hole.group && this._isHierarchyVisible(hole.group)) {
        list.push(hole.group);
      }
    }
    for (const kibble of this.mischiefKibbleMap.values()) {
      if (kibble && kibble.group && this._isHierarchyVisible(kibble.group)) {
        list.push(kibble.group);
      }
    }
    for (const mud of this.mischiefMudMap.values()) {
      if (mud && mud.group && this._isHierarchyVisible(mud.group)) {
        list.push(mud.group);
      }
    }
    return list;
  }

  setPlacementPreview(itemId, room, x, z, valid = true) {
    if (!itemId) {
      this.previewGroup.visible = false;
      return;
    }

    if (this.previewCurrentItemId !== itemId) {
      const sharedSet = new Set(Object.values(this.sharedMaterials));
      sharedSet.add(this.previewMat);
      while (this.previewModelHolder.children.length > 0) {
        const child = this.previewModelHolder.children[0];
        this.previewModelHolder.remove(child);
        disposeObject3D(child, sharedSet);
      }
      const { group } = this._createFurnitureModel(itemId);
      group.traverse((child) => {
        if (child.isMesh) {
          child.material = this.previewMat;
          child.castShadow = false;
          child.receiveShadow = false;
        }
      });
      this.previewModelHolder.add(group);
      this.previewCurrentItemId = itemId;

      const meta = ITEM_MAP.get(itemId);
      const radius = meta?.radius ?? 0.72;
      this.previewRing.scale.set(radius / 0.62, radius / 0.62, 1);
    }

    const col = valid ? '#4de088' : '#f06262';
    const emi = valid ? '#1e9e54' : '#b82e2e';
    this.previewMat.color.set(col);
    this.previewMat.emissive.set(emi);
    this.previewRingMat.color.set(col);

    const floorY = ROOMS[room]?.floorY ?? 0;
    this.previewGroup.position.set(x ?? 0, floorY + 0.02, z ?? 0);
    this.previewGroup.visible = true;
  }

  _updateLightingAndSky(hour = 13, weather = 'sunny', time = 0) {
    const h = ((hour % 24) + 24) % 24;

    // Tageszeit-Keyframes (sanfte Stop-Motion-Lichtstimmung + echter Himmel-Gradient)
    const keys = [
      {
        h: 0, sky: '#182342', fog: '#202c4d', sun: '#8eb2e8', sunI: 0.36, hemiSky: '#3b4e7a', hemiG: '#33271e', hemiI: 0.46, lamp: 1.55, win: '#2c3d66', beam: 0.0,
        gradTop: '#111a38', gradMid: '#19264d', gradHor: '#24325c', gradBot: '#192444', cloud: '#495880'
      },
      {
        h: 5.5, sky: '#2a3760', fog: '#3a466d', sun: '#b5b8e6', sunI: 0.44, hemiSky: '#566494', hemiG: '#49382a', hemiI: 0.54, lamp: 1.35, win: '#4c5b8c', beam: 0.0,
        gradTop: '#18244a', gradMid: '#293968', gradHor: '#5a5a85', gradBot: '#393d60', cloud: '#6b759c'
      },
      {
        h: 7.5, sky: '#f8cfa3', fog: '#fae0c3', sun: '#ffd399', sunI: 1.25, hemiSky: '#ffe5c7', hemiG: '#b8875d', hemiI: 0.86, lamp: 0.5, win: '#ffe4b8', beam: 0.045,
        gradTop: '#76a4d8', gradMid: '#b9cde8', gradHor: '#ffdfba', gradBot: '#f0cfa8', cloud: '#fff1df'
      },
      {
        h: 12.5, sky: '#9ed3f5', fog: '#d4ecf9', sun: '#fff4d9', sunI: 1.65, hemiSky: '#e4f3ff', hemiG: '#d4a677', hemiI: 1.02, lamp: 0.25, win: '#fff4d6', beam: 0.05,
        gradTop: '#5ca9e6', gradMid: '#9cd2f6', gradHor: '#faf0db', gradBot: '#e8dfc9', cloud: '#fffbf2'
      },
      {
        h: 17.8, sky: '#f5a97f', fog: '#f7c49e', sun: '#ffb469', sunI: 1.42, hemiSky: '#ffd7b3', hemiG: '#b87f52', hemiI: 0.88, lamp: 1.05, win: '#ffc987', beam: 0.055,
        gradTop: '#5c4e8a', gradMid: '#ce7b7a', gradHor: '#ffc480', gradBot: '#e8a87e', cloud: '#ffdec4'
      },
      {
        h: 19.8, sky: '#3d3969', fog: '#52497a', sun: '#d49a96', sunI: 0.52, hemiSky: '#6b629c', hemiG: '#4d3b2d', hemiI: 0.58, lamp: 1.48, win: '#524982', beam: 0.005,
        gradTop: '#1c234d', gradMid: '#3a396e', gradHor: '#7d5b82', gradBot: '#3c375e', cloud: '#7e6c94'
      },
      {
        h: 22.0, sky: '#192545', fog: '#222e4f', sun: '#94b6eb', sunI: 0.36, hemiSky: '#405382', hemiG: '#33261d', hemiI: 0.46, lamp: 1.6, win: '#2f406b', beam: 0.0,
        gradTop: '#111a38', gradMid: '#18244a', gradHor: '#24325c', gradBot: '#192444', cloud: '#495880'
      },
      {
        h: 24.0, sky: '#182342', fog: '#202c4d', sun: '#8eb2e8', sunI: 0.36, hemiSky: '#3b4e7a', hemiG: '#33271e', hemiI: 0.46, lamp: 1.55, win: '#2c3d66', beam: 0.0,
        gradTop: '#111a38', gradMid: '#19264d', gradHor: '#24325c', gradBot: '#192444', cloud: '#495880'
      }
    ];

    let a = keys[0];
    let b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (h >= keys[i].h && h <= keys[i + 1].h) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, b.h - a.h);
    const t = Math.max(0, Math.min(1, (h - a.h) / span));

    const lerp = (v1, v2) => v1 + (v2 - v1) * t;
    this._skyColor.set(a.sky).lerp(this._tmpColor.set(b.sky), t);
    this._fogColor.set(a.fog).lerp(this._tmpColor.set(b.fog), t);
    this._sunColor.set(a.sun).lerp(this._tmpColor.set(b.sun), t);
    this._hemiSky.set(a.hemiSky).lerp(this._tmpColor.set(b.hemiSky), t);
    this._hemiGround.set(a.hemiG).lerp(this._tmpColor.set(b.hemiG), t);

    this._skyTop.set(a.gradTop).lerp(this._tmpColor.set(b.gradTop), t);
    this._skyMid.set(a.gradMid).lerp(this._tmpColor.set(b.gradMid), t);
    this._skyHorizon.set(a.gradHor).lerp(this._tmpColor.set(b.gradHor), t);
    this._skyBottom.set(a.gradBot).lerp(this._tmpColor.set(b.gradBot), t);
    this._cloudColor.set(a.cloud).lerp(this._tmpColor.set(b.cloud), t);

    let sunIntensity = lerp(a.sunI, b.sunI);
    let hemiIntensity = lerp(a.hemiI, b.hemiI);
    let lampFactor = lerp(a.lamp, b.lamp);
    let beamOpacity = lerp(a.beam, b.beam);

    // Wetter-Modulation (sanft, bleibt immer gemütlich; bei Gewitter dramatisch-gemütlich!)
    if (weather === 'storm') {
      this._skyColor.lerp(this._tmpColor.set('#384459'), 0.72);
      this._fogColor.lerp(this._tmpColor.set('#445166'), 0.68);
      this._skyTop.lerp(this._tmpColor.set('#1f283b'), 0.8);
      this._skyMid.lerp(this._tmpColor.set('#364359'), 0.76);
      this._skyHorizon.lerp(this._tmpColor.set('#566378'), 0.72);
      this._skyBottom.lerp(this._tmpColor.set('#3d485c'), 0.72);
      this._cloudColor.lerp(this._tmpColor.set('#4c586e'), 0.8);
      sunIntensity *= 0.36;
      hemiIntensity *= 0.76;
      beamOpacity = 0;
      lampFactor = Math.max(lampFactor, 1.44);
    } else if (weather === 'cloudy' || weather === 'rain') {
      const wMix = weather === 'rain' ? 0.48 : 0.3;
      this._skyColor.lerp(this._tmpColor.set('#96a8ba'), wMix);
      this._fogColor.lerp(this._tmpColor.set('#a6b6c4'), weather === 'rain' ? 0.5 : 0.32);
      this._skyTop.lerp(this._tmpColor.set('#7a8ea3'), wMix * 0.9);
      this._skyMid.lerp(this._tmpColor.set('#99aab8'), wMix);
      this._skyHorizon.lerp(this._tmpColor.set('#c4ced6'), wMix);
      this._cloudColor.lerp(this._tmpColor.set('#c7d0d9'), wMix * 0.85);
      sunIntensity *= weather === 'rain' ? 0.62 : 0.78;
      beamOpacity *= 0.2;
      lampFactor = Math.max(lampFactor, weather === 'rain' ? 1.15 : 0.75);
    }

    // Realistisches Doppel-Aufblitzen bei Gewitter (ca. 0.24s)
    let flashVal = 0;
    if (this._lightningTimer > 0 && this._lightningDuration > 0) {
      const u = 1 - this._lightningTimer / this._lightningDuration;
      const p1 = Math.exp(-Math.pow((u - 0.14) / 0.095, 2));
      const p2 = 0.84 * Math.exp(-Math.pow((u - 0.54) / 0.135, 2));
      flashVal = Math.min(1.0, p1 + p2) * this._lightningIntensity;
    }

    // Sky-Dome-Canvas nur neu zeichnen wenn sich Tageszeit/Wetter merklich ändert
    const skyKey = `${Math.round(h * 12)}|${weather}`;
    if (skyKey !== this._lastSkyKey) {
      this._lastSkyKey = skyKey;
      this._redrawSkyGradient(
        `#${this._skyTop.getHexString()}`,
        `#${this._skyMid.getHexString()}`,
        `#${this._skyHorizon.getHexString()}`,
        `#${this._skyBottom.getHexString()}`
      );
    }

    if (flashVal > 0.01) {
      this._skyColor.lerp(this._tmpColor.set('#dceeff'), Math.min(0.75, flashVal * 0.62));
      this._fogColor.lerp(this._tmpColor.set('#cfe4fa'), Math.min(0.65, flashVal * 0.52));
    }

    this.scene.background.copy(this._skyColor);
    if (this.scene.fog) this.scene.fog.color.copy(this._fogColor);

    if (this.lightningLight) {
      this.lightningLight.intensity = flashVal * 2.65;
    }
    if (this.skyFlashDome && this.skyFlashMat) {
      this.skyFlashDome.visible = flashVal > 0.015;
      this.skyFlashMat.opacity = Math.min(0.68, flashVal * 0.58);
    }

    this.sunLight.color.copy(this._sunColor);
    this.sunLight.intensity = sunIntensity;

    // Sonnen-/Mond-Bogen am Himmel
    const isDay = h >= 6 && h <= 20;
    const sunAngle = isDay
      ? ((h - 6) / 14) * Math.PI
      : (((h + 4) % 24) / 10) * Math.PI;
    const sunX = 4 - Math.cos(sunAngle) * 18;
    const sunY = 9 + Math.sin(sunAngle) * 11;
    this.sunLight.position.set(sunX, sunY, 12.5);

    // 3D-Sonne, 3D-Sichelmond & 180 funkelnde Sterne aktualisieren
    let sunVis = 0;
    if (h >= 6.0 && h <= 19.2) {
      if (h < 7.2) sunVis = (h - 6.0) / 1.2;
      else if (h > 18.0) sunVis = (19.2 - h) / 1.2;
      else sunVis = 1.0;
    }
    if (weather === 'storm') sunVis *= 0.04;
    else if (weather === 'rain') sunVis *= 0.22;
    else if (weather === 'cloudy') sunVis *= 0.55;

    if (this.sunGroup) {
      this.sunGroup.visible = sunVis > 0.02;
      if (this.sunGroup.visible) {
        const dayFrac = Math.max(0, Math.min(1, (h - 6) / 13.2));
        const arcA = dayFrac * Math.PI;
        // Im oberen rechten Postkarten-Himmel sichtbar (Welt x ≈ 9..20, y ≈ 8.5..12.2, z ≈ -20)
        this.sunGroup.position.set(11.0 - Math.cos(arcA) * 5.2, 8.6 + Math.sin(arcA) * 3.2, -18.5);
        this.sunCoreMat.opacity = sunVis;
        this.sunHaloMat.opacity = sunVis * (0.85 + Math.sin(time * 1.4) * 0.08);
      }
    }

    // Nacht-Sichtbarkeit: ab 19.5h bis 5.5h klar & strahlend sichtbar!
    let nightVis = 0;
    if (h >= 19.5 || h <= 5.5) {
      nightVis = 1.0;
    } else if (h > 18.4 && h < 19.5) {
      nightVis = (h - 18.4) / 1.1;
    } else if (h > 5.5 && h < 6.6) {
      nightVis = 1.0 - (h - 5.5) / 1.1;
    }
    if (weather === 'storm') nightVis *= 0.16;
    else if (weather === 'rain') nightVis *= 0.55;
    else if (weather === 'cloudy') nightVis *= 0.78;

    if (this.moonGroup) {
      this.moonGroup.visible = nightVis > 0.02;
      if (this.moonGroup.visible) {
        const nightH = h >= 18 ? h - 18 : h + 6; // 0..12
        const mArc = Math.max(0.12, Math.min(0.88, nightH / 12)) * Math.PI;
        // Bewusst im oberen rechten Bilddrittel platziert (Welt x ≈ 14.5..20.5, y ≈ 8.5..9.35, z ≈ -19.5)!
        this.moonGroup.position.set(14.0 + Math.cos(mArc) * 3.0, 7.25 + Math.sin(mArc) * 0.65, -17.5);
        this.moonMat.opacity = nightVis;
        this.moonHaloMat.opacity = nightVis * (0.78 + Math.sin(time * 1.1) * 0.08);
      }
    }

    for (const layer of this.starLayers) {
      layer.points.visible = nightVis > 0.02;
      if (layer.points.visible) {
        const twinkle = 0.72 + 0.28 * Math.sin(time * 2.4 + layer.phase);
        layer.mat.opacity = nightVis * twinkle;
        layer.mat.size = layer.baseSize * (0.9 + 0.16 * twinkle);
      }
    }

    // Flauschige 3D-Wolken sanft einfärben (und beim Blitz kurz von innen erleuchten!)
    if (this.cloudMat) {
      this.cloudMat.color.copy(this._cloudColor);
      this.cloudMat.emissive.copy(this._cloudColor).multiplyScalar(0.32);
      if (flashVal > 0.01) {
        this.cloudMat.emissive.lerp(this._tmpColor.set('#e8f4ff'), Math.min(0.95, flashVal * 0.85));
        this.cloudMat.emissiveIntensity = 0.34 + flashVal * 0.95;
      } else {
        this.cloudMat.emissiveIntensity = 0.34;
      }
      this.cloudMat.opacity = weather === 'storm' ? 0.96 : nightVis > 0.5 ? 0.52 : 0.94;
    }

    this.hemiLight.color.copy(this._hemiSky);
    this.hemiLight.groundColor.copy(this._hemiGround);
    this.hemiLight.intensity = hemiIntensity + flashVal * 0.55;

    // Sanftes warmes Flackern der Innenlampen am Abend/in der Nacht + schaltbare Obergeschoss-Lichter!
    const warmPulse = 1 + Math.sin(time * 2.2) * 0.03;
    const loftBlend = this._roomLightBlend.loft;
    const bedBlend = this._roomLightBlend.bedroom;
    const atBlend = this._roomLightBlend.atelier;

    const kitchenRevealBoost = this._kitchenUnlockFlash > 0
      ? Math.sin((this._kitchenUnlockFlash / 1.6) * Math.PI) * 2.1
      : 0;
    this.livingLampLight.intensity = 1.45 * lampFactor * warmPulse;
    this.kitchenLampLight.intensity = this.kitchenUnlocked
      ? 1.25 * lampFactor + kitchenRevealBoost
      : 0.25 * lampFactor;
    this.loftLampLight.intensity = this.loftUnlocked
      ? loftBlend * (0.45 + lampFactor * 1.18) * warmPulse
      : 0.95 * Math.max(0.75, lampFactor);
    if (this.loftLampShadeMat) {
      this.loftLampShadeMat.emissiveIntensity = loftBlend * (0.34 + lampFactor * 0.58) + (1 - loftBlend) * 0.03;
    }
    if (this.loftLampBulbMat) {
      this.loftLampBulbMat.emissiveIntensity = loftBlend * (0.72 + lampFactor * 0.65) + (1 - loftBlend) * 0.02;
    }
    if (this.loftLampHaloMat) {
      this.loftLampHaloMat.opacity = loftBlend * Math.min(0.92, 0.36 + lampFactor * 0.36);
    }

    if (this.bedroomLampLight) {
      this.bedroomLampLight.intensity = this.bedroomUnlocked
        ? bedBlend * (0.42 + lampFactor * 1.15) * warmPulse
        : 0;
    }
    if (this.bedroomMoonGlowMat) {
      this.bedroomMoonGlowMat.emissiveIntensity =
        bedBlend * (0.65 + lampFactor * 0.65 + Math.sin(time * 1.8) * 0.08) + (1 - bedBlend) * 0.04;
    }
    if (this.bedroomMoonHaloMat) {
      this.bedroomMoonHaloMat.opacity = bedBlend * Math.min(0.95, 0.42 + lampFactor * 0.38);
    }
    if (this.bedroomStarLampMat) {
      this.bedroomStarLampMat.emissiveIntensity =
        bedBlend * (0.58 + lampFactor * 0.62 + Math.sin(time * 2.1 + 0.6) * 0.06) + (1 - bedBlend) * 0.04;
    }
    if (this.bedroomStarHaloMat) {
      this.bedroomStarHaloMat.opacity = bedBlend * Math.min(0.94, 0.38 + lampFactor * 0.38);
    }

    if (this.atelierLampLight) {
      this.atelierLampLight.intensity = this.atelierUnlocked
        ? atBlend * (0.38 + lampFactor * 1.12) * warmPulse
        : 0;
    }
    if (this.atelierLanternGlassMat) {
      this.atelierLanternGlassMat.emissiveIntensity =
        atBlend * (0.44 + lampFactor * 0.56) + (1 - atBlend) * 0.03;
    }
    if (this.atelierLanternBulbMat) {
      this.atelierLanternBulbMat.emissiveIntensity =
        atBlend * (0.76 + lampFactor * 0.65) + (1 - atBlend) * 0.02;
    }
    if (this.atelierLanternHaloMat) {
      this.atelierLanternHaloMat.opacity = atBlend * Math.min(0.92, 0.36 + lampFactor * 0.36);
    }

    this.gardenLampLight.intensity = this.gardenUpgraded ? 1.45 * Math.max(0.25, lampFactor) : 0;

    const floorLampEmissive = 0.22 + lampFactor * 0.55;
    let updatedFloorLamp = false;
    for (const entry of this.furnitureMap.values()) {
      if (entry.animData?.floorLampShadeMat) {
        entry.animData.floorLampShadeMat.emissiveIntensity = floorLampEmissive;
        updatedFloorLamp = true;
      }
    }
    if (!updatedFloorLamp && this.floorLampShadeMat) {
      this.floorLampShadeMat.emissiveIntensity = floorLampEmissive;
    }
    if (this.kitchenShadeMat) {
      const shadeRevealBoost = this._kitchenUnlockFlash > 0
        ? Math.sin((this._kitchenUnlockFlash / 1.6) * Math.PI) * 0.95
        : 0;
      this.kitchenShadeMat.emissiveIntensity = this.kitchenUnlocked
        ? 0.2 + lampFactor * 0.5 + shadeRevealBoost
        : 0.08 + lampFactor * 0.14;
    }

    this._winColor.set(a.win).lerp(this._tmpColor.set(b.win), t);
    if (weather === 'storm') {
      this._winColor.lerp(this._tmpColor.set('#3d4b63'), 0.68);
    }
    if (flashVal > 0.01) {
      this._winColor.lerp(this._tmpColor.set('#e8f4ff'), Math.min(0.9, flashVal * 0.8));
    }
    for (const mat of this.windowBackdrops) {
      mat.color.copy(this._winColor);
    }
    for (const bm of this.sunbeams) {
      bm.opacity = beamOpacity;
    }
  }

  _updateWallCutaways(dt, cameraPos) {
    let targetLK = 1.0;
    let targetKG = 1.0;

    if (cameraPos && typeof cameraPos.x === 'number' && typeof cameraPos.z === 'number') {
      const cx = cameraPos.x;
      const cy = typeof cameraPos.y === 'number' ? cameraPos.y : 3.0;
      const cz = cameraPos.z;

      // Im Haus-Nahmodus (z < 14): seitlich störende Trennwände weich im Die-Sims-Stil ausblenden
      // Solange Küche/Garten noch verschlossen sind, bleibt die zugehörige Türwand solide sichtbar!
      if (cz < 14 && cy < 5.6) {
        if (this.kitchenUnlocked) {
          const distLK = Math.abs(cx - (-1.0));
          if (distLK < 3.4 || (cz < 8.2 && distLK < 4.4)) {
            targetLK = 0.14;
          }
        }
        if (this.gardenUnlocked) {
          const distKG = Math.abs(cx - 6.5);
          if (distKG < 3.4 || (cz < 8.2 && distKG < 4.4)) {
            targetKG = 0.14;
          }
        }
      }
    }

    const blend = 1 - Math.exp(-Math.min(Math.max(dt || 0.016, 0.001), 0.1) * 7.5);
    this._cutawayAlpha.livingKitchen += (targetLK - this._cutawayAlpha.livingKitchen) * blend;
    this._cutawayAlpha.kitchenGarden += (targetKG - this._cutawayAlpha.kitchenGarden) * blend;

    const applyAlpha = (mats, alpha) => {
      for (const m of mats) {
        m.opacity = alpha;
        m.depthWrite = alpha > 0.85;
      }
    };
    applyAlpha(this.cutawayWalls.livingKitchen, this._cutawayAlpha.livingKitchen);
    applyAlpha(this.cutawayWalls.kitchenGarden, this._cutawayAlpha.kitchenGarden);
  }

  update(dt = 0.016, time = 0, hour = 13, weather = 'sunny', tvOn, bowls, litterDirt, cameraPos = null) {
    this._hasUpdated = true;
    if (typeof tvOn === 'boolean' && tvOn !== this.tvOn) {
      this.setTvOn(tvOn);
    }
    if (bowls && typeof bowls === 'object') {
      const f = bowls.food ?? bowls.foodLevel;
      const w = bowls.water ?? bowls.waterLevel;
      if (f !== undefined || w !== undefined) {
        this.updateBowls(f ?? this.foodLevel, w ?? this.waterLevel);
      }
    }
    if (typeof litterDirt === 'number') {
      this.updateLitter(litterDirt);
    }

    const clampedStepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    const lightFade = 1 - Math.exp(-clampedStepDt * 8.5);
    for (const key of ['loft', 'bedroom', 'atelier']) {
      const target = this.roomLights[key] ? 1 : 0;
      this._roomLightBlend[key] += (target - this._roomLightBlend[key]) * lightFade;
      if (Math.abs(target - this._roomLightBlend[key]) < 0.002) {
        this._roomLightBlend[key] = target;
      }
    }
    if (this._lightningTimer > 0) {
      this._lightningTimer = Math.max(0, this._lightningTimer - clampedStepDt);
    }
    if (this._kitchenUnlockFlash > 0) {
      this._kitchenUnlockFlash = Math.max(0, this._kitchenUnlockFlash - clampedStepDt);
    }
    if (this._gardenUnlockFlash > 0) {
      this._gardenUnlockFlash = Math.max(0, this._gardenUnlockFlash - clampedStepDt);
      const u = 1 - this._gardenUnlockFlash / 1.15;
      // Elastisches Stop-Motion-Aufschwingen der Terrassentüren beim Freischalten des Gartens!
      const swingProgress = Math.min(1, u / 0.68);
      const overshoot = Math.sin(u * Math.PI * 2.2) * Math.exp(-u * 3.4) * 0.14;
      const openAngle = 0.08 + (0.55 - 0.08) * (1 - Math.pow(1 - swingProgress, 3)) + overshoot;
      for (const leaf of this.gardenOpenDoorLeaves) {
        leaf.pivot.rotation.y = leaf.side * openAngle;
      }
      if (this._gardenUnlockFlash <= 0) {
        for (const leaf of this.gardenOpenDoorLeaves) {
          leaf.pivot.rotation.y = leaf.side * 0.55;
        }
      }
    }

    // 0b. Sanftes Atmen & Funkeln für verschlossene Räume (Küche-Schleier, Vorhängeschlösser, Gartentor-Sterne)
    if (!this.kitchenUnlocked && this.kitchenLockedGroup && this.kitchenLockedGroup.visible) {
      const breathe = Math.sin(time * 1.45) * 0.045;
      for (const vm of this.kitchenVeilMats) {
        vm.mat.opacity = Math.max(0.12, vm.baseOpacity + breathe);
      }
      for (let i = 0; i < this.kitchenPadlockPivots.length; i++) {
        this.kitchenPadlockPivots[i].rotation.z = Math.sin(time * 1.85 + i * 0.9) * 0.055;
      }
      for (const sp of this.kitchenVeilSparkles) {
        const tw = 0.65 + 0.45 * Math.sin(time * 2.6 + sp.phase);
        sp.sprite.position.y = sp.by + Math.sin(time * 1.15 + sp.phase) * 0.11;
        sp.sprite.position.x = sp.bx + Math.cos(time * 0.85 + sp.phase) * 0.07;
        const sc = sp.baseScale * (0.78 + tw * 0.36);
        sp.sprite.scale.set(sc, sc, 1);
        sp.mat.opacity = 0.32 + tw * 0.46;
      }
    }
    if (!this.gardenUnlocked && this.gardenLockedGroup && this.gardenLockedGroup.visible) {
      for (let i = 0; i < this.gardenPadlockPivots.length; i++) {
        this.gardenPadlockPivots[i].rotation.z = Math.sin(time * 1.7 + i * 1.1) * 0.055;
      }
      for (const sp of this.gardenLockSparkles) {
        const tw = 0.62 + 0.45 * Math.sin(time * 2.4 + sp.phase);
        sp.sprite.position.y = sp.by + Math.sin(time * 1.25 + sp.phase) * 0.09;
        const sc = sp.baseScale * (0.8 + tw * 0.34);
        sp.sprite.scale.set(sc, sc, 1);
        sp.mat.opacity = 0.28 + tw * 0.44;
      }
    }

    this._updateLightingAndSky(hour, weather, time);
    this._updateWallCutaways(dt, cameraPos);

    // 0. Flauschige 3D-Filz-Wolken ziehen sanft durch den oberen rechten Postkarten-Himmel (bei Gewitter etwas zügiger)
    const cloudSpeedMult = weather === 'storm' ? 2.15 : weather === 'rain' ? 1.35 : 1.0;
    for (const c of this.skyClouds) {
      c.group.position.x += c.speed * cloudSpeedMult * dt;
      if (c.group.position.x > 25) {
        c.group.position.x = 1.5;
      }
      c.group.position.y = c.baseY + Math.sin(time * 0.45 + c.phase) * 0.22;
    }

    // 1. Aquarium-TV Fische & Bläschen
    if (this.tvOn) {
      for (const f of this.tvFish) {
        const theta = time * f.speed + f.phase;
        const x = Math.sin(theta) * f.ampX;
        const y = f.baseY + Math.sin(theta * 2.0) * f.ampY;
        const dir = Math.cos(theta) >= 0 ? 1 : -1;
        f.mesh.position.set(x, y, 0.01);
        f.mesh.scale.x = dir;
        f.tail.rotation.y = Math.sin(time * 9 + f.phase) * 0.4;
      }
      for (const b of this.tvBubbles) {
        const progress = ((time * b.speed + b.phase) % 1 + 1) % 1;
        b.mesh.position.y = -0.35 + progress * 0.74;
        b.mesh.position.x = b.baseX + Math.sin(time * 3 + b.phase) * 0.035;
      }
      if (this.tvGlowLight) {
        this.tvGlowLight.intensity = 0.45 + Math.sin(time * 3.1) * 0.06;
      }
    }

    // 2. Lichterkette im Dachboden schimmert sanft (reagiert auf schaltbares Dachboden-Licht!) + Feder-Spielbogen & Spieluhr
    if (this.loftUnlocked) {
      const lb = this._roomLightBlend.loft;
      for (const fb of this.fairyBulbs) {
        const onGlow = 0.88 + Math.sin(time * 2.4 + fb.phase) * 0.36;
        fb.mat.emissiveIntensity = lb * onGlow + (1 - lb) * 0.04;
      }
    }

    // 2b. Feder-Spielbogen Pendel-Physik (gedämpft + sanfter Dauer-Luftzug)
    if (this.loftMobilePendulum) {
      const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.05);
      const omega = 4.6;
      const damping = 1.35;
      const accel = -omega * omega * this._loftMobileSwingAngle - damping * this._loftMobileSwingVel;
      this._loftMobileSwingVel += accel * stepDt;
      this._loftMobileSwingAngle += this._loftMobileSwingVel * stepDt;
      if (this._loftMobileSwingAngle > 1.05) {
        this._loftMobileSwingAngle = 1.05;
        if (this._loftMobileSwingVel > 0) this._loftMobileSwingVel *= -0.4;
      } else if (this._loftMobileSwingAngle < -1.05) {
        this._loftMobileSwingAngle = -1.05;
        if (this._loftMobileSwingVel < 0) this._loftMobileSwingVel *= -0.4;
      }
      const breezeZ = Math.sin(time * 1.35) * 0.045;
      const breezeX = Math.cos(time * 1.05) * 0.032;
      const swingCoupledX =
        Math.sin(this._loftMobileSwingAngle * 1.4) * 0.16 +
        Math.sin(time * 3.1) * Math.min(0.14, Math.abs(this._loftMobileSwingVel) * 0.025);
      const rotZ = this._loftMobileSwingAngle + breezeZ;
      const rotX = breezeX + swingCoupledX;
      let animatedAnyMobile = false;
      for (const entry of this.furnitureMap.values()) {
        const pend = entry.animData?.loftMobilePendulum;
        if (pend) {
          pend.rotation.z = rotZ;
          pend.rotation.x = rotX;
          animatedAnyMobile = true;
        }
      }
      if (!animatedAnyMobile) {
        this.loftMobilePendulum.rotation.z = rotZ;
        this.loftMobilePendulum.rotation.x = rotX;
      }
    }

    // 2c. Dachboden-Spieluhr: Scheibe, Kurbel & warmer Leuchtring
    if (this._musicBoxActive) {
      const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
      if (this.loftMusicBoxDisc) {
        this.loftMusicBoxDisc.rotation.y -= stepDt * 1.85;
      }
      if (this.loftMusicBoxCrank) {
        this.loftMusicBoxCrank.rotation.x += stepDt * 3.2;
      }
      if (this.loftMusicBoxGlowRing && this.loftMusicBoxGlowMat) {
        const shimmer = 0.65 + Math.sin(time * 4.2) * 0.35;
        this.loftMusicBoxGlowRing.visible = true;
        this.loftMusicBoxGlowMat.opacity = 0.48 + shimmer * 0.38;
        this.loftMusicBoxGlowMat.emissiveIntensity = 0.75 + shimmer * 0.85;
        const ringScale = 0.97 + shimmer * 0.06;
        this.loftMusicBoxGlowRing.scale.set(ringScale, ringScale, 1);
      }
    } else if (this.loftMusicBoxGlowRing && this.loftMusicBoxGlowRing.visible) {
      this.loftMusicBoxGlowRing.visible = false;
    }

    // 3. Garten-Lampions wiegen sanft im Wind
    if (this.gardenUpgraded) {
      for (const gl of this.gardenLanterns) {
        gl.pivot.rotation.z = Math.sin(time * 1.4 + gl.phase) * 0.07;
        gl.mat.emissiveIntensity = 0.65 + Math.sin(time * 2.0 + gl.phase) * 0.25;
      }
    }

    // 4. Teich-Wellenringe & glitzernder Wasser-Schimmer
    for (const r of this.pondRipples) {
      const p = ((time * 0.35 + r.phase) % 1 + 1) % 1;
      const s = 0.6 + p * 1.8;
      r.mesh.scale.set(s, s, 1);
      r.mat.opacity = Math.sin(p * Math.PI) * 0.38;
    }
    for (const g of this.pondGlints) {
      const shimmer = 0.5 + 0.5 * Math.sin(time * 2.6 + g.phase);
      g.mat.opacity = 0.14 + shimmer * 0.42;
      const sc = g.baseScale * (0.85 + shimmer * 0.35);
      g.mesh.scale.set(sc * 1.4, 1, sc * 0.72);
    }

    // 4b. Elastischer Stop-Motion-Squash-Bounce für Saison-Props (Blätterhaufen / Schneehaufen)
    if (this._seasonBounceTimer > 0) {
      const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
      this._seasonBounceTimer = Math.max(0, this._seasonBounceTimer - stepDt);
      const target = this._seasonBounceTargets[this.currentSeason];
      if (target) {
        if (this._seasonBounceTimer <= 0) {
          target.scale.set(1, 1, 1);
        } else {
          const u = 1 - this._seasonBounceTimer / this._seasonBounceDuration;
          const wave = Math.sin(u * Math.PI * 3.0) * Math.exp(-u * 4.2);
          const scaleY = Math.max(0.72, 1 - wave * 0.28);
          const scaleXZ = 1 + wave * 0.18;
          target.scale.set(scaleXZ, scaleY, scaleXZ);
        }
      }
    }

    // 5. Dynamische Möbel-Mini-Animationen (Plüschball, Glöckchen, Laufrad)
    for (const entry of this.furnitureMap.values()) {
      const { animData, occupied } = entry;
      if (animData.swayPivot) {
        const amp = occupied ? 0.26 : 0.05;
        const freq = occupied ? 4.5 : 1.7;
        animData.swayPivot.rotation.z = Math.sin(time * freq) * amp;
      }
      if (animData.wheelRotor) {
        const spinSpeed = occupied ? 6.5 : 0.0;
        if (spinSpeed > 0) {
          animData.wheelRotor.rotation.z -= spinSpeed * dt;
        }
      }
    }

    // 6. Sanftes Pulsieren der Platzierungs-Vorschau
    if (this.previewGroup.visible) {
      const pulse = 0.46 + Math.sin(time * 5.0) * 0.14;
      this.previewMat.opacity = pulse;
      this.previewRingMat.opacity = pulse + 0.16;
    }

    // 6b. Sanftes, gemütliches Pulsieren der 3D-Tier-Dropzone (Zielpunkt, Ring & vertikaler Lichtkegel)
    if (this.petDropZoneGroup && this.petDropZoneGroup.visible) {
      const wave = 0.5 + 0.5 * Math.sin(time * 4.8);
      if (this.petDropDotMesh) {
        const dotScale = 0.84 + wave * 0.32;
        this.petDropDotMesh.scale.set(dotScale, dotScale, 1);
      }
      if (this.petDropRingMat) {
        this.petDropRingMat.opacity = 0.78 + wave * 0.2;
      }
      if (this.petDropFlatRingMat) {
        this.petDropFlatRingMat.opacity = 0.32 + wave * 0.24;
      }
      if (this.petDropDotMat) {
        this.petDropDotMat.opacity = 0.62 + wave * 0.32;
      }
      if (this.petDropBeamMat) {
        this.petDropBeamMat.opacity = (this._petDropValid ? 0.24 : 0.2) + wave * 0.16;
      }
      if (this.petDropBeamMesh) {
        const bScale = 0.96 + wave * 0.07;
        this.petDropBeamMesh.scale.set(bScale, 1, bScale);
      }
    }

    // 7. Sanftes Kippen & Aufstellen der 3D-Wassergläser + subtiles Glitzern der Wasserpfütze
    const glassBlend = 1 - Math.exp(-Math.min(Math.max(dt || 0.016, 0.001), 0.1) * 14.0);
    for (const glass of Object.values(this.glassProps)) {
      if (!glass || !glass.cupPivot) continue;
      glass.cupPivot.rotation.z += (glass.targetRotZ - glass.cupPivot.rotation.z) * glassBlend;
      glass.cupPivot.position.y += (glass.targetPivotY - glass.cupPivot.position.y) * glassBlend;
      if (glass.knocked && glass.puddleGroup) {
        const shimmer = 1.0 + Math.sin(time * 2.8 + (glass.spotId === 'window' ? 0 : 1.7)) * 0.025;
        glass.puddleGroup.scale.set(shimmer, 1, 2.0 - shimmer);
      }
    }

    // 8. 2. Obergeschoss Animationen: Geheimer Socken-Schrank, Seifenblasen-Maschine, Hängepflanzen & Terrarium!
    const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    if (this._machineNodes.size > 0 && this._machineAnimLastTime !== time) {
      this._stepMachineAnimations(stepDt, time);
      this._machineAnimLastTime = time;
    }
    if (this.secretClosetDoorL && this.secretClosetDoorR) {
      let targetOpen = 0;
      if (this._closetPulseTimer > 0) {
        this._closetPulseTimer = Math.max(0, this._closetPulseTimer - stepDt);
        const u = 1 - this._closetPulseTimer / 2.6;
        if (u < 0.22) {
          targetOpen = (u / 0.22) * 1.38;
        } else if (u < 0.72) {
          targetOpen = 1.32 + Math.sin(u * Math.PI * 6) * 0.08;
        } else {
          targetOpen = Math.max(0, (1 - (u - 0.72) / 0.28) * 1.32);
        }
      }
      const doorBlend = 1 - Math.exp(-stepDt * 12.0);
      this.secretClosetDoorL.rotation.y += (-targetOpen - this.secretClosetDoorL.rotation.y) * doorBlend;
      this.secretClosetDoorR.rotation.y += (targetOpen - this.secretClosetDoorR.rotation.y) * doorBlend;
    }

    if (this.atelierUnlocked) {
      if (this._bubbleMachineActive && this.bubbleMachineRing) {
        this.bubbleMachineRing.rotation.z -= stepDt * 3.1;
        if (this.bubbleMachineJewelMat) {
          this.bubbleMachineJewelMat.emissiveIntensity = 0.85 + Math.sin(time * 5.2) * 0.4;
        }
        if (this.bubbleMachineLiquidMat) {
          this.bubbleMachineLiquidMat.emissiveIntensity = 0.34 + Math.sin(time * 3.8) * 0.14;
        }
      }
      for (const hp of this.atelierHangingPlants) {
        hp.pivot.rotation.z = Math.sin(time * 1.15 + hp.phase) * 0.045;
        hp.pivot.rotation.x = Math.cos(time * 0.9 + hp.phase) * 0.025;
      }
      if (this.atelierLightSwitchGroup) {
        this.atelierLightSwitchGroup.rotation.z = Math.sin(time * 1.05 + 0.8) * 0.026;
      }
      for (const ff of this.terrariumFireflies) {
        const ft = time * 1.4 + ff.phase;
        ff.mesh.position.set(
          ff.bx + Math.sin(ft * 1.2) * 0.055,
          ff.by + Math.sin(ft * 1.7 + 0.8) * 0.042,
          ff.bz + Math.cos(ft * 1.0) * 0.055
        );
        ff.mat.emissiveIntensity = 0.65 + 0.85 * (0.5 + 0.5 * Math.sin(time * 2.8 + ff.phase));
      }
    }
    // 8b. Geheimnis-Paket vor der Tür: aufgeregtes Wippen & pulsierender Gold-Glitzer-Halo!
    if (this.mysteryParcelGroup && this.mysteryParcelGroup.visible) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 4.4);
      const bounceCycle = Math.abs(Math.sin(time * 3.3));
      const hop = Math.pow(bounceCycle, 2.6) * 0.095;
      const squash = Math.max(0, 1 - bounceCycle * 2.4);

      if (this.mysteryParcelBoxPivot) {
        this.mysteryParcelBoxPivot.position.y = hop;
        this.mysteryParcelBoxPivot.rotation.z = Math.sin(time * 6.6) * 0.065;
        this.mysteryParcelBoxPivot.rotation.y = -0.22 + Math.sin(time * 2.2) * 0.08;
        const sx = 1 + squash * 0.06 - hop * 0.45;
        const sy = 1 - squash * 0.07 + hop * 0.72;
        this.mysteryParcelBoxPivot.scale.set(sx, sy, sx);
      }
      if (this.mysteryParcelHaloRing && this.mysteryParcelHaloRingMat) {
        const rs = 0.94 + pulse * 0.16;
        this.mysteryParcelHaloRing.scale.set(rs, rs, 1);
        this.mysteryParcelHaloRingMat.opacity = 0.55 + pulse * 0.35;
        this.mysteryParcelHaloRingMat.emissiveIntensity = 0.75 + pulse * 0.65;
      }
      if (this.mysteryParcelHaloSprite && this.mysteryParcelHaloMat) {
        const hs = 1.22 + pulse * 0.28;
        this.mysteryParcelHaloSprite.scale.set(hs, hs, 1);
        this.mysteryParcelHaloSprite.position.y = 0.34 + hop * 0.75;
        this.mysteryParcelHaloMat.opacity = 0.54 + pulse * 0.32;
      }
      for (const sp of this.mysteryParcelSparkles) {
        const angle = time * sp.speed + sp.phase;
        sp.mesh.position.set(
          Math.cos(angle) * sp.radius,
          sp.baseY + Math.sin(time * 3.6 + sp.phase) * 0.09 + hop * 0.5,
          Math.sin(angle) * sp.radius
        );
        sp.mesh.rotation.y = time * 2.8 + sp.phase;
        sp.mesh.rotation.x = time * 1.9;
        const twinkle = 0.68 + 0.48 * Math.sin(time * 6.4 + sp.phase);
        sp.mesh.scale.setScalar(twinkle);
      }
    }

    // 9. Haus-Themen-Animationen (nur aktiv, wenn 'forestCabin' oder 'coastalVilla' gewählt ist!)
    this._updateCabinTheme?.(dt, time);
    this._updateCoastalTheme?.(dt, time);
  }

  /**
   * Zeigt oder versteckt das geheimnisvolle 3D-Überraschungs-Paket vor der Haustür.
   */
  setMysteryParcelVisible(visible) {
    this.mysteryParcelVisible = Boolean(visible);
    if (this.mysteryParcelGroup) {
      this.mysteryParcelGroup.visible = this.mysteryParcelVisible;
      if (this.mysteryParcelBoxPivot && !this.mysteryParcelVisible) {
        this.mysteryParcelBoxPivot.position.y = 0;
        this.mysteryParcelBoxPivot.rotation.set(0, -0.22, 0);
        this.mysteryParcelBoxPivot.scale.set(1, 1, 1);
      }
    }
    return this.mysteryParcelVisible;
  }

  /**
   * Registriert ein Material für Live-Zimmer-Stile (Wände, Zierleisten/Akzente, Böden)
   * und merkt sich das Original-Aussehen für sauberes Zurücksetzen.
   */
  _registerRoomStyleTarget(roomId, slot, mat) {
    const bucket = this.roomStyleTargets?.[roomId]?.[slot];
    if (!bucket || !mat) return;
    if (!mat.userData) mat.userData = {};
    if (!mat.userData._origRoomStyle) {
      mat.userData._origRoomStyle = {
        color: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
        map: mat.map || null
      };
    }
    if (!bucket.includes(mat)) {
      bucket.push(mat);
    }
  }

  /**
   * Wechselt Tapete, Zierleisten-Akzente und Bodenfarbe eines Innenraums live!
   * Unterstützte Räume: 'living', 'kitchen', 'loft', 'bedroom', 'atelier'.
   * Für unbekannte Räume (z. B. 'garden') sicherer No-Op.
   * @param {string} roomId
   * @param {{ id?: string, wallHex?: number|string, accentHex?: number|string, floorHex?: number|string } | null} styleDef
   */
  applyRoomStyle(roomId, styleDef) {
    const targets = roomId ? this.roomStyleTargets?.[roomId] : null;
    if (!targets) return false;

    const isReset =
      !styleDef ||
      (styleDef.id === 'default' &&
        styleDef.wallHex === undefined &&
        styleDef.accentHex === undefined &&
        styleDef.floorHex === undefined);

    if (isReset) {
      for (const slot of ['walls', 'accents', 'floors']) {
        for (const mat of targets[slot]) {
          const orig = mat?.userData?._origRoomStyle;
          if (!orig) continue;
          if (mat.color && orig.color) mat.color.copy(orig.color);
          if ('map' in mat) mat.map = orig.map;
          mat.needsUpdate = true;
        }
      }
      this.roomStyles[roomId] = null;
      return true;
    }

    const wallColor = parseRoomStyleColor(styleDef.wallHex);
    const accentColor = parseRoomStyleColor(styleDef.accentHex);
    const floorColor = parseRoomStyleColor(styleDef.floorHex);
    const hasDomCanvas = typeof document !== 'undefined';

    if (wallColor) {
      const wallCss = `#${wallColor.getHexString()}`;
      const wallTex = hasDomCanvas ? createWallpaperTexture(wallCss) : null;
      for (const mat of targets.walls) {
        if (!mat) continue;
        if (wallTex) {
          mat.map = wallTex;
          mat.color.setHex(0xffffff);
        } else {
          mat.color.copy(wallColor);
        }
        mat.needsUpdate = true;
      }
    }

    if (accentColor) {
      for (const mat of targets.accents) {
        if (!mat || !mat.color) continue;
        mat.color.copy(accentColor);
        mat.needsUpdate = true;
      }
    }

    if (floorColor) {
      const neutralFloorTex = hasDomCanvas
        ? (roomId === 'kitchen' ? createNeutralTileFloorTexture() : createNeutralWoodFloorTexture())
        : null;
      // Sanft aufhellen, falls ein sehr dunkler Farbton übergeben wird, damit der Boden nie matschig wirkt
      const safeFloorColor = floorColor.clone();
      const hsl = { h: 0, s: 0, l: 0 };
      safeFloorColor.getHSL(hsl);
      if (hsl.l < 0.34) {
        safeFloorColor.setHSL(hsl.h, hsl.s, 0.34 + (hsl.l / 0.34) * 0.12);
      }

      for (const mat of targets.floors) {
        if (!mat) continue;
        if (neutralFloorTex) {
          mat.map = neutralFloorTex;
          mat.color.copy(safeFloorColor);
        } else if (mat.color) {
          mat.color.copy(safeFloorColor);
        }
        mat.needsUpdate = true;
      }
    }

    this.roomStyles[roomId] = { ...styleDef };
    return true;
  }

  dispose() {
    const sharedSet = new Set(Object.values(this.sharedMaterials));
    disposeObject3D(this.root, sharedSet);
    for (const mat of sharedSet) {
      mat.dispose();
    }
    for (const m of [...this.cutawayWalls.livingKitchen, ...this.cutawayWalls.kitchenGarden]) {
      m.dispose();
    }
    this.skyTexture?.dispose();
    this.cloudMat?.dispose();
    this.skyFlashMat?.dispose();
    this.previewMat?.dispose();
    this.previewRingMat?.dispose();
    this.petDropRingMat?.dispose();
    this.petDropFlatRingMat?.dispose();
    this.petDropDotMat?.dispose();
    this.petDropBeamMat?.dispose();
    this.petDropBeamTex?.dispose();
    this._mysteryParcelHaloTex?.dispose();
    this.mysteryParcelHaloMat?.dispose();
    this.scene.remove(this.root);
    this.scene.remove(this.hemiLight);
    this.scene.remove(this.sunLight);
    this.scene.remove(this.sunLight.target);
    this.scene.remove(this.frontFillLight);
    if (this.lightningLight) this.scene.remove(this.lightningLight);
  }
}

Object.assign(
  HouseBuilder.prototype,
  furnitureModelsMethods,
  groundFloorMethods,
  upperFloorsMethods,
  gardenMethods,
  cabinThemeMethods,
  coastalThemeMethods
);
