// Butterweiche 3D-Kamera-Steuerung mit 4 Modi für „Schnurr & Wusel“

import * as THREE from '../../vendor/three.module.min.js';
import { ROOMS } from '../data/catalog.js';

const OVERVIEW_BASE_TARGET = new THREE.Vector3(3.0, 2.2, -0.1);
const OVERVIEW_BASE_POS = new THREE.Vector3(3.0, 9.6, 21.8);
const OVERVIEW_BASE_OFFSET = OVERVIEW_BASE_POS.clone().sub(OVERVIEW_BASE_TARGET);
const OVERVIEW_BASE_DIST = OVERVIEW_BASE_OFFSET.length();
const OVERVIEW_BASE_PITCH = Math.atan2(
  OVERVIEW_BASE_OFFSET.y,
  Math.hypot(OVERVIEW_BASE_OFFSET.x, OVERVIEW_BASE_OFFSET.z)
);

// Erweiterte Gesamtansicht sobald das 2. Obergeschoss (Schlafzimmer / Atelier) freigeschaltet ist:
// rahmt alle 3 Etagen, den Sonnengarten und die Berg-Kulisse harmonisch ein!
const OVERVIEW_UPPER_TARGET = new THREE.Vector3(3.1, 4.35, -0.2);
const OVERVIEW_UPPER_POS = new THREE.Vector3(3.1, 11.4, 27.2);
const OVERVIEW_UPPER_OFFSET = OVERVIEW_UPPER_POS.clone().sub(OVERVIEW_UPPER_TARGET);
const OVERVIEW_UPPER_DIST = OVERVIEW_UPPER_OFFSET.length();
const OVERVIEW_UPPER_PITCH = Math.atan2(
  OVERVIEW_UPPER_OFFSET.y,
  Math.hypot(OVERVIEW_UPPER_OFFSET.x, OVERVIEW_UPPER_OFFSET.z)
);

const WORLD_TARGET_BOUNDS = {
  minX: -10.0,
  maxX: 18.0,
  minY: 0.3,
  maxY: 12.2,
  minZ: -3.0,
  maxZ: 4.0
};

// Erweiterte Overview-Pan-Grenzen für die gesamte „Schnurr-Allee“ (Bäckerei bis Blumen-Cottage & Straße)
const OVERVIEW_PAN_BOUNDS = {
  minX: -15.5,
  maxX: 18.5,
  minY: WORLD_TARGET_BOUNDS.minY - OVERVIEW_BASE_TARGET.y,
  maxY: WORLD_TARGET_BOUNDS.maxY - OVERVIEW_BASE_TARGET.y,
  minZ: -4.5,
  maxZ: 8.5
};

const PITCH_MIN = 0.10;
const PITCH_MAX = 0.95;

// Hochformat-Anpassung (Portrait Framing Adaptation):
// Ab aspect >= 1.15 bleiben Desktop & iPad Landscape zu 100 % unverändert (FOV 38°, Dist-Faktor 1.0).
// Im Hochformat (< 1.15) öffnen wir das vertikale FOV moderat (geclampt <= 51° – warm, herzlich,
// ohne riesigen leeren Himmel/Straße!) und halten Raum-Presets angenehm nah am Geschehen.
const BASE_FOV = 38;
const PORTRAIT_ASPECT_START = 1.15;
const PORTRAIT_ASPECT_MIN = 0.45;
const PORTRAIT_MAX_FOV = 51;

// Sanfte Wegpunkte für den kinematischen Cozy-Zuschau-Modus
const COZY_KEYFRAMES = [
  { pos: new THREE.Vector3(-4.8, 3.3, 8.3), target: new THREE.Vector3(-5.4, 1.05, -0.2) }, // Wohnzimmer
  { pos: new THREE.Vector3(2.5, 3.4, 8.2), target: new THREE.Vector3(2.7, 1.0, -0.1) },    // Küche
  { pos: new THREE.Vector3(11.6, 4.1, 10.1), target: new THREE.Vector3(12.0, 0.9, 0.1) },  // Sonnengarten
  { pos: new THREE.Vector3(7.2, 7.6, 17.5), target: new THREE.Vector3(4.2, 2.2, 0.0) },    // Panorama-Schwenk
  { pos: new THREE.Vector3(-1.8, 7.4, 9.2), target: new THREE.Vector3(-1.8, 4.9, -0.2) },  // Blick Richtung Dachboden
  { pos: new THREE.Vector3(-2.8, 8.6, 18.8), target: new THREE.Vector3(1.2, 2.2, 0.0) }    // Puppenhaus-Weitblick
];

const COZY_UPPER_KEYFRAMES = [
  ...COZY_KEYFRAMES.slice(0, 5),
  { pos: new THREE.Vector3(-4.9, 11.3, 8.8), target: new THREE.Vector3(-4.95, 9.2, -0.2) }, // Traum-Schlafzimmer
  { pos: new THREE.Vector3(2.4, 11.3, 8.6), target: new THREE.Vector3(2.35, 9.2, -0.2) },   // Seifenblasen-Atelier
  { pos: new THREE.Vector3(1.5, 11.2, 25.8), target: new THREE.Vector3(2.4, 4.3, -0.2) }    // 3-Etagen-Weitblick
];

function extractPetPosition(pet, out = new THREE.Vector3()) {
  if (!pet) return null;
  if (typeof pet.x === 'number' && typeof pet.z === 'number') {
    const y = typeof pet.y === 'number' ? pet.y : pet.room && ROOMS[pet.room] ? ROOMS[pet.room].floorY : 0;
    return out.set(pet.x, y, pet.z);
  }
  if (pet.pos && typeof pet.pos.x === 'number') {
    return out.set(pet.pos.x, pet.pos.y || 0, pet.pos.z || 0);
  }
  if (pet.position && typeof pet.position.x === 'number') {
    return out.set(pet.position.x, pet.position.y || 0, pet.position.z || 0);
  }
  if (pet.group && pet.group.position) {
    return out.copy(pet.group.position);
  }
  if (pet.mesh && pet.mesh.position) {
    return out.copy(pet.mesh.position);
  }
  return null;
}

function lookupPet(petsMap, petId) {
  if (!petsMap || !petId) return null;
  if (petsMap instanceof Map) {
    return petsMap.get(petId) || null;
  }
  if (Array.isArray(petsMap)) {
    return petsMap.find((p) => p && p.id === petId) || null;
  }
  if (typeof petsMap === 'object') {
    return petsMap[petId] || null;
  }
  return null;
}

export class CameraRig {
  constructor(widthOrAspect = 16 / 9, height = null) {
    let aspect = 16 / 9;
    if (
      typeof height === 'number' && Number.isFinite(height) && height > 0 &&
      typeof widthOrAspect === 'number' && Number.isFinite(widthOrAspect) && widthOrAspect > 0
    ) {
      aspect = widthOrAspect / height;
    } else if (typeof widthOrAspect === 'number' && Number.isFinite(widthOrAspect) && widthOrAspect > 0) {
      aspect = widthOrAspect;
    }

    this.aspect = aspect;
    this._viewportHeight = typeof height === 'number' && Number.isFinite(height) && height > 0 ? height : 800;
    this._viewportWidth =
      typeof height === 'number' && Number.isFinite(height) && height > 0 &&
      typeof widthOrAspect === 'number' && Number.isFinite(widthOrAspect) && widthOrAspect > 0
        ? widthOrAspect
        : (typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : Math.round(aspect * this._viewportHeight));
    // Basis-FOV 38° auf Desktop/Landscape, im Hochformat sanft erweitert (<= 51°) ohne Fischaugen-Verzerrung
    this.camera = new THREE.PerspectiveCamera(this._getPortraitFov(aspect), aspect, 0.15, 220);

    this._mode = 'overview';
    this._prevNonCozyMode = 'overview';
    this._activeRoom = null;
    this._focusPetId = null;
    this._upperFloorVisible = false;
    this._lastTime = 0;

    // Sanftes Pan-Auslaufen (Inertia/Momentum) beim Finger-Wischen & Dragging
    this._panVel = new THREE.Vector3(0, 0, 0);
    this._panActiveThisFrame = false;
    this._panLastStamp = 0;

    // Aktuelle & angestrebte Weltkoordinaten für exponentielle Dämpfung
    this.currentPos = OVERVIEW_BASE_POS.clone();
    this.currentTarget = OVERVIEW_BASE_TARGET.clone();
    this.desiredPos = OVERVIEW_BASE_POS.clone();
    this.desiredTarget = OVERVIEW_BASE_TARGET.clone();

    // Overview-Zustand
    this._overviewYaw = 0;
    this._overviewPitch = OVERVIEW_BASE_PITCH;
    this._overviewZoom = 1.0;
    this._overviewPan = new THREE.Vector3(0, 0, 0);

    // 3D-Raum-Eintauchmodus-Zustand
    this._roomBaseTarget = new THREE.Vector3();
    this._roomYaw = 0;
    this._roomPitch = 0.28;
    this._roomDist = 9.2;
    this._roomPan = new THREE.Vector3(0, 0, 0);

    // Tier-Fokus-Modus-Zustand
    this._petYaw = 0.28;
    this._petPitch = 0.22;
    this._petDist = 4.0;
    this._pendingPetFrontYaw = false;
    this._lastPetPos = new THREE.Vector3(-5.5, 0.5, 0.4);

    // Cozy-Zuschau-Modus-Zustand
    this._cozyTime = 0;
    this._cozyYawOffset = 0;
    this._cozyPitchOffset = 0;

    // Sanfte Intro-Kamera (Einzugs-Willkommensansicht)
    this._introActive = false;
    this._introTime = 0;

    // Arbeitsvektoren ohne GC-Druck
    this._tmpOffset = new THREE.Vector3();
    this._tmpTarget = new THREE.Vector3();
    this._tmpPetPos = new THREE.Vector3();

    // Auf Mobile / Hochformat (<= 900px oder aspect < 1.0) direkt nah & herzlich im Wohnzimmer starten!
    if (this._viewportWidth <= 900 || this.aspect < 1.0) {
      this.focusRoom('living');
    }

    // Sofort auf passende Startposition setzen (inkl. Aspect-Anpassung)
    this._computeDesired(0.016, 0, null);
    this.currentPos.copy(this.desiredPos);
    this.currentTarget.copy(this.desiredTarget);
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);
  }

  getCamera() {
    return this.camera;
  }

  getMode() {
    return this._mode;
  }

  getActiveRoom() {
    return this._activeRoom;
  }

  getFocusPetId() {
    return this._focusPetId;
  }

  isIntroView() {
    return this._mode === 'intro';
  }

  /**
   * Sanfte, gemütliche Intro-Kamera für die Einzugs-Willkommenskarte:
   * - active === true: fokussiert nah & warm das sonnige Wohnzimmer (`living`) mit langsamer Atem-/Orbit-Bewegung.
   * - active === false: kehrt sanft zur normalen Steuerung zurück (`focusRoom('living')`).
   */
  setIntroView(active) {
    const next = Boolean(active);
    this._panVel.set(0, 0, 0);
    if (next) {
      if (this._mode !== 'intro') {
        this._prevNonCozyMode = this._mode === 'cozy' ? this._prevNonCozyMode : this._mode;
      }
      this._introActive = true;
      this._mode = 'intro';
      this._activeRoom = 'living';
      this._focusPetId = null;
      this._introTime = 0;
    } else {
      this._introActive = false;
      if (this._mode === 'intro') {
        this.focusRoom('living');
      }
    }
  }

  /**
   * Einheitlicher Preset-Wechsel ('house'/'overview', 'living', 'kitchen', 'garden',
   * 'loft', 'bedroom', 'atelier', 'cozy').
   */
  setPreset(presetId) {
    if (!presetId || presetId === 'house' || presetId === 'overview') {
      this.setOverview();
      return;
    }
    if (presetId === 'cozy') {
      this.setCozyMode(true);
      return;
    }
    this.focusRoom(presetId);
  }

  /**
   * Schaltet die Overview-Rahmung für das 3-etagige Puppenhaus inkl. 2. Obergeschoss & Berg-Kulisse.
   */
  setUpperFloorVisible(hasUpper) {
    const next = Boolean(hasUpper);
    if (this._upperFloorVisible === next) return;
    const prevBasePitch = this._upperFloorVisible ? OVERVIEW_UPPER_PITCH : OVERVIEW_BASE_PITCH;
    this._upperFloorVisible = next;
    const nextBasePitch = this._upperFloorVisible ? OVERVIEW_UPPER_PITCH : OVERVIEW_BASE_PITCH;
    if (Math.abs(this._overviewPitch - prevBasePitch) < 0.06) {
      this._overviewPitch = nextBasePitch;
    }
  }

  _getActiveOverviewBase() {
    if (this._upperFloorVisible) {
      return {
        target: OVERVIEW_UPPER_TARGET,
        dist: OVERVIEW_UPPER_DIST,
        pitch: OVERVIEW_UPPER_PITCH
      };
    }
    return {
      target: OVERVIEW_BASE_TARGET,
      dist: OVERVIEW_BASE_DIST,
      pitch: OVERVIEW_BASE_PITCH
    };
  }

  /**
   * Puppenhaus-Übersicht über das ganze Haus & den Sonnengarten.
   */
  setOverview(hasUpper) {
    if (typeof hasUpper === 'boolean') {
      this._upperFloorVisible = hasUpper;
    }
    this._panVel.set(0, 0, 0);
    this._introActive = false;
    this._mode = 'overview';
    this._prevNonCozyMode = 'overview';
    this._activeRoom = null;
    this._focusPetId = null;

    const base = this._getActiveOverviewBase();
    this._overviewYaw = 0;
    this._overviewPitch = base.pitch;
    this._overviewZoom = 1.0;
    this._overviewPan.set(0, 0, 0);
  }

  /**
   * 3D-Raum-Eintauchmodus: gleitet direkt in `ROOMS[roomId].camera3D`.
   */
  focusRoom(roomId) {
    const room = ROOMS[roomId];
    if (!room || !room.camera3D) {
      this.setOverview();
      return;
    }

    this._panVel.set(0, 0, 0);
    this._introActive = false;
    this._mode = 'room';
    this._prevNonCozyMode = 'room';
    this._activeRoom = roomId;
    this._focusPetId = null;

    const camPos = new THREE.Vector3(...room.camera3D.pos);
    const camTarget = new THREE.Vector3(...room.camera3D.target);
    const offset = camPos.clone().sub(camTarget);
    const horiz = Math.hypot(offset.x, offset.z);

    this._roomBaseTarget.copy(camTarget);
    this._roomDist = offset.length();
    this._roomYaw = Math.atan2(offset.x, offset.z);
    this._roomPitch = THREE.MathUtils.clamp(Math.atan2(offset.y, horiz), PITCH_MIN, PITCH_MAX);
    this._roomPan.set(0, 0, 0);
  }

  /**
   * Gleitet die Kamera sanft auf einen beliebigen 3D-Weltpunkt (z. B. Paket vor der Tür,
   * Briefkasten, Futternäpfe, Katzenklo, Unfug-Spur, Nachbarschafts-Laden oder Garten-Event).
   * Bleibt im nahtlosen Zoom-Modus und skaliert im Hochformat harmonisch mit `_getRoomAspectScale()`.
   */
  focusWorldPoint(x, y, z, { dist = 10.5, roomId = null, yaw = 0, pitch = null } = {}) {
    const tx = Number(x);
    const ty = Number(y);
    const tz = Number(z);
    if (!Number.isFinite(tx) || !Number.isFinite(ty) || !Number.isFinite(tz)) {
      return false;
    }

    const reqDist = Number.isFinite(Number(dist)) ? Number(dist) : 10.5;
    const reqYaw = Number.isFinite(Number(yaw)) ? Number(yaw) : 0;

    this._panVel.set(0, 0, 0);
    this._panActiveThisFrame = false;
    this._introActive = false;
    this._focusPetId = null;
    this._pendingPetFrontYaw = false;

    const validRoom = Boolean(roomId && ROOMS[roomId] && ROOMS[roomId].camera3D);
    const insideRoomBounds =
      tx >= WORLD_TARGET_BOUNDS.minX &&
      tx <= WORLD_TARGET_BOUNDS.maxX &&
      ty >= WORLD_TARGET_BOUNDS.minY &&
      ty <= WORLD_TARGET_BOUNDS.maxY &&
      tz >= WORLD_TARGET_BOUNDS.minZ &&
      tz <= WORLD_TARGET_BOUNDS.maxZ;

    if (validRoom && insideRoomBounds && reqDist <= 15.5) {
      const room = ROOMS[roomId];
      this._mode = 'room';
      this._prevNonCozyMode = 'room';
      this._activeRoom = roomId;

      this._roomBaseTarget.set(...room.camera3D.target);
      this._roomPan.set(
        tx - this._roomBaseTarget.x,
        ty - this._roomBaseTarget.y,
        tz - this._roomBaseTarget.z
      );
      this._clampPanForBase(this._roomBaseTarget, this._roomPan);

      this._roomDist = THREE.MathUtils.clamp(reqDist, 2.6, 15.5);
      const targetPitch = Number.isFinite(Number(pitch)) ? Number(pitch) : 0.28;
      this._roomPitch = THREE.MathUtils.clamp(targetPitch, PITCH_MIN, PITCH_MAX);
      this._roomYaw = THREE.MathUtils.clamp(reqYaw, -0.58, 0.58);
      return true;
    }

    // Außenbereich / Straße / Nachbarschaft / Weiter Fokus: nahtloser Overview-Zoom auf den Weltpunkt
    const base = this._getActiveOverviewBase();
    this._mode = 'overview';
    this._prevNonCozyMode = 'overview';
    this._activeRoom = null;

    this._overviewPan.set(
      tx - base.target.x,
      ty - base.target.y,
      tz - base.target.z
    );
    this._clampOverviewPan();

    const clampedDist = THREE.MathUtils.clamp(reqDist, 4.8, 36.0);
    const desiredWorldDist = clampedDist * this._getRoomAspectScale();
    const overviewDenom = Math.max(1e-4, base.dist * this._getOverviewAspectScale());
    this._overviewZoom = THREE.MathUtils.clamp(
      desiredWorldDist / overviewDenom,
      0.20,
      1.95
    );

    const defaultPitch = clampedDist <= 13.0 ? 0.30 : 0.33;
    const targetPitch = Number.isFinite(Number(pitch)) ? Number(pitch) : defaultPitch;
    this._overviewPitch = THREE.MathUtils.clamp(targetPitch, 0.14, 0.85);
    this._overviewYaw = THREE.MathUtils.clamp(reqYaw, -0.58, 0.58);
    return true;
  }

  /**
   * Berechnet den idealen ¾-Front-Blickwinkel auf das Tier innerhalb der sicheren
   * vorderen Puppenhaus-Halbkugel (yaw ∈ [-0.85, +0.85]).
   * Steht das Tier mit dem Rücken zur offenen Hausfront, wählen wir weich seitlich-vorn
   * Richtung Raummitte (während die KI das Tier über notifyPlayerFocus zu dir dreht).
   */
  _computeSmartPetFrontYaw(pet, petPos = null) {
    let rawYaw = null;
    if (pet) {
      if (typeof pet.yaw === 'number' && Number.isFinite(pet.yaw)) rawYaw = pet.yaw;
      else if (pet.rotation && typeof pet.rotation.y === 'number' && Number.isFinite(pet.rotation.y)) rawYaw = pet.rotation.y;
      else if (pet.group && pet.group.rotation && typeof pet.group.rotation.y === 'number') rawYaw = pet.group.rotation.y;
    }
    if (rawYaw === null) return 0.28;

    // Auf [-PI, +PI] normalisieren (0 = Tier schaut direkt nach vorn +Z)
    const petYaw = Math.atan2(Math.sin(rawYaw), Math.cos(rawYaw));

    let preferredYaw;
    if (Math.abs(petYaw) <= 1.2) {
      // Bevorzugte charmante ¾-Frontansicht (~18° seitlich von der Blickrichtung, Richtung Raummitte geneigt)
      const offset = Math.abs(petYaw) < 0.2 ? 0.32 : (petYaw > 0 ? -0.30 : 0.30);
      preferredYaw = petYaw + offset;
    } else {
      // Rücken zur offenen Front: weicher seitlich-vorderer ¾-Blickwinkel (Richtung Raummitte statt harter Wand-Kante!)
      const roomId = pet?.room && ROOMS[pet.room]
        ? pet.room
        : this._inferRoomFromPos(petPos || this._lastPetPos);
      const roomCenterX = ROOMS[roomId]?.center?.x ?? 0;
      const px = petPos ? petPos.x : this._lastPetPos.x;
      const biasSide = Math.abs(px - roomCenterX) > 1.2
        ? (px < roomCenterX ? 1 : -1)
        : (petYaw >= 0 ? 1 : -1);
      preferredYaw = biasSide * 0.48;
    }

    return THREE.MathUtils.clamp(preferredYaw, -0.82, 0.82);
  }

  /**
   * Tier-Fokus-Modus: folgt einem bestimmten Tier sanft auf Augenhöhe (~4.0m) in ¾-Frontansicht.
   */
  focusPet(petId, petObj = null) {
    if (!petId) {
      this.setOverview();
      return;
    }
    this._panVel.set(0, 0, 0);
    this._introActive = false;
    this._mode = 'pet';
    this._prevNonCozyMode = 'pet';
    this._focusPetId = petId;
    this._activeRoom = null;

    this._petDist = 4.0;
    this._petPitch = 0.22;

    if (petObj) {
      const petPos = extractPetPosition(petObj, this._tmpPetPos);
      if (petPos) {
        this._lastPetPos.copy(petPos);
        this._activeRoom = petObj.room && ROOMS[petObj.room]
          ? petObj.room
          : this._inferRoomFromPos(this._lastPetPos);
      }
      this._petYaw = this._computeSmartPetFrontYaw(petObj, petPos);
      this._pendingPetFrontYaw = false;
    } else {
      this._petYaw = 0.28;
      this._pendingPetFrontYaw = true;
    }
  }

  /**
   * Löst die Kamera aus dem 'pet'-Folge-Modus sprungfrei in den freien 'room'-Modus
   * exakt an der aktuellen Kameraposition & Zielposition.
   */
  releaseFollow() {
    if (this._mode !== 'pet') return false;
    this._panVel.set(0, 0, 0);

    const roomId = this._activeRoom && ROOMS[this._activeRoom]
      ? this._activeRoom
      : this._inferRoomFromPos(this.currentTarget);
    const room = ROOMS[roomId] || ROOMS.living;

    const rel = this._tmpOffset.copy(this.currentPos).sub(this.currentTarget);
    const actualDist = rel.length();
    const horiz = Math.hypot(rel.x, rel.z);
    const actualYaw = horiz > 1e-4 ? Math.atan2(rel.x, rel.z) : this._petYaw;
    const actualPitch = actualDist > 1e-4
      ? THREE.MathUtils.clamp(Math.atan2(rel.y, horiz), PITCH_MIN, PITCH_MAX)
      : THREE.MathUtils.clamp(this._petPitch, PITCH_MIN, PITCH_MAX);
    const aspectScale = Math.max(0.5, this._getRoomAspectScale());

    this._introActive = false;
    this._mode = 'room';
    this._prevNonCozyMode = 'room';
    this._activeRoom = room.id;
    this._focusPetId = null;
    this._pendingPetFrontYaw = false;

    this._roomBaseTarget.set(...room.camera3D.target);
    this._roomPan.copy(this.currentTarget).sub(this._roomBaseTarget);
    this._clampPanForBase(this._roomBaseTarget, this._roomPan);

    this._roomYaw = actualYaw;
    this._roomPitch = actualPitch;
    this._roomDist = THREE.MathUtils.clamp(actualDist / aspectScale, 2.6, 15.5);

    // Ziel & Position sofort synchronisieren, damit beim nächsten Frame 0 Sprung entsteht
    this.desiredTarget.copy(this.currentTarget);
    this.desiredPos.copy(this.currentPos);
    return true;
  }

  /**
   * Setzt Orbit, Zoom & Pan im aktuellen Modus sanft auf den optimalen Ausgangswinkel zurück.
   */
  resetView() {
    this._panVel.set(0, 0, 0);
    if (this._mode === 'overview') {
      const base = this._getActiveOverviewBase();
      this._overviewYaw = 0;
      this._overviewPitch = base.pitch;
      this._overviewZoom = 1.0;
      this._overviewPan.set(0, 0, 0);
    } else if (this._mode === 'room') {
      if (this._activeRoom && ROOMS[this._activeRoom]) {
        this.focusRoom(this._activeRoom);
      } else {
        this.setOverview();
      }
    } else if (this._mode === 'pet') {
      this._petDist = 4.0;
      this._petPitch = 0.22;
      this._pendingPetFrontYaw = true;
    } else if (this._mode === 'cozy') {
      this._cozyYawOffset = 0;
      this._cozyPitchOffset = 0;
    } else if (this._mode === 'intro') {
      this._introTime = 0;
    }
  }

  /**
   * Gemütlicher kinematischer Zuschau-Modus durch Puppenhaus & Garten.
   */
  setCozyMode(enabled) {
    this._panVel.set(0, 0, 0);
    if (enabled) {
      this._introActive = false;
      if (this._mode !== 'cozy') {
        this._prevNonCozyMode = this._mode;
      }
      this._mode = 'cozy';
      this._cozyYawOffset = 0;
      this._cozyPitchOffset = 0;
    } else if (this._mode === 'cozy') {
      if (this._prevNonCozyMode === 'room' && this._activeRoom) {
        this.focusRoom(this._activeRoom);
      } else if (this._prevNonCozyMode === 'pet' && this._focusPetId) {
        this.focusPet(this._focusPetId);
      } else {
        this.setOverview();
      }
    }
  }

  /**
   * Freie 3D-Kamera-Rotation per Drag (dx, dy in Pixeln).
   * Ziehen nach rechts dreht die Kamera sanft um das Ziel nach links („Welt anfassen“),
   * Ziehen nach unten kippt sanft nach oben (Pitch sauber begrenzt 0.10..0.95).
   */
  orbit(dx, dy) {
    this._panVel.set(0, 0, 0);
    const sens = 0.0058;
    const dYaw = THREE.MathUtils.clamp(-(dx || 0) * sens, -0.28, 0.28);
    const dPitch = THREE.MathUtils.clamp((dy || 0) * sens, -0.22, 0.22);

    if (this._mode === 'room') {
      const target = this._getCurrentRoomTarget(this._tmpTarget);
      const dist = this._roomDist * this._getRoomAspectScale();
      const bounds = this._getSafeYawPitchBounds(target, dist, this._roomPitch);
      const baseYaw = THREE.MathUtils.clamp(this._roomYaw, bounds.minYaw, bounds.maxYaw);
      const basePitch = THREE.MathUtils.clamp(this._roomPitch, bounds.minPitch, bounds.maxPitch);
      this._roomPitch = THREE.MathUtils.clamp(basePitch + dPitch, bounds.minPitch, bounds.maxPitch);
      const updatedBounds = this._getSafeYawPitchBounds(target, dist, this._roomPitch);
      this._roomYaw = THREE.MathUtils.clamp(baseYaw + dYaw, updatedBounds.minYaw, updatedBounds.maxYaw);
    } else if (this._mode === 'pet') {
      this._pendingPetFrontYaw = false;
      const target = this._getCurrentPetTarget(this._tmpTarget);
      const petDist = this._petDist * this._getPetAspectScale();
      const bounds = this._getSafeYawPitchBounds(target, petDist, this._petPitch);
      const baseYaw = THREE.MathUtils.clamp(this._petYaw, bounds.minYaw, bounds.maxYaw);
      const basePitch = THREE.MathUtils.clamp(this._petPitch, bounds.minPitch, bounds.maxPitch);
      this._petPitch = THREE.MathUtils.clamp(basePitch + dPitch, bounds.minPitch, bounds.maxPitch);
      const updatedBounds = this._getSafeYawPitchBounds(target, petDist, this._petPitch);
      this._petYaw = THREE.MathUtils.clamp(baseYaw + dYaw, updatedBounds.minYaw, updatedBounds.maxYaw);
    } else if (this._mode === 'overview') {
      this._overviewYaw = THREE.MathUtils.clamp(this._overviewYaw + dYaw * 0.78, -0.58, 0.58);
      this._overviewPitch = THREE.MathUtils.clamp(this._overviewPitch + dPitch * 0.78, 0.12, 0.88);
    } else if (this._mode === 'cozy') {
      this._cozyYawOffset = THREE.MathUtils.clamp(this._cozyYawOffset + dYaw * 0.6, -0.5, 0.5);
      this._cozyPitchOffset = THREE.MathUtils.clamp(this._cozyPitchOffset + dPitch * 0.5, -0.18, 0.28);
    }
  }

  /**
   * Butterweiches, komplett nahtloses Rein- und Rauszoomen per Mausrad, Trackpad, Touch-Pinch oder +/- Buttons.
   * Akzeptiert rohe WheelEvent.deltaY (±100 / Trackpad ±15..60), Pinch-Deltas UND Button-Werte (±1.2).
   * Positives delta = weiter weg, negatives delta = näher ran.
   * Geht ohne jeden Kamerasprung von 'pet' → 'room' → 'overview' über und erlaubt tiefes Reinzoomen bis ins Zimmer.
   */
  zoom(delta) {
    if (!delta || !Number.isFinite(delta)) return;
    this._panVel.set(0, 0, 0);
    const rawSteps = Math.abs(delta) > 5 ? delta / 100 : delta;
    let steps = THREE.MathUtils.clamp(rawSteps, -3.5, 3.5);

    if (this._mode === 'intro' || this._mode === 'cozy') return;

    const PET_MIN_DIST = 2.0;
    const PET_MAX_DIST = 9.5;
    const PET_STEP = 0.65;
    const ROOM_MIN_DIST = 2.6;
    const ROOM_MAX_DIST = 15.5;
    const ROOM_STEP = 1.15;
    const OVERVIEW_MIN_ZOOM = 0.20;
    const OVERVIEW_MAX_ZOOM = 1.95;
    const OVERVIEW_STEP = 0.14;

    if (this._mode === 'pet') {
      const nextPetDist = this._petDist + steps * PET_STEP;
      if (nextPetDist <= PET_MAX_DIST) {
        this._petDist = Math.max(PET_MIN_DIST, nextPetDist);
        return;
      }
      // Nahtloser Übergang vom Tier-Fokus in den freien Raum-Modus beim Weiter-Rauszoomen
      const prevPetDist = this._petDist;
      const petWorldAtLimit = PET_MAX_DIST * this._getPetAspectScale();
      const stepsToLimit = Math.max(0, (PET_MAX_DIST - prevPetDist) / PET_STEP);
      const remainingSteps = Math.max(0, steps - stepsToLimit);
      const roomAspect = Math.max(0.5, this._getRoomAspectScale());

      this._detachPetToFreeRoom();
      // Distanz exakt an der Übergangsgrenze ansetzen, damit kein Rücksprung bei aktivem Damping entsteht
      this._roomDist = THREE.MathUtils.clamp(petWorldAtLimit / roomAspect, ROOM_MIN_DIST, ROOM_MAX_DIST);
      steps = remainingSteps;
      if (steps <= 1e-6) return;
    }

    if (this._mode === 'room') {
      const nextRoomDist = this._roomDist + steps * ROOM_STEP;
      if (nextRoomDist <= ROOM_MAX_DIST) {
        this._roomDist = Math.max(ROOM_MIN_DIST, nextRoomDist);
        return;
      }
      // Nahtloser Übergang vom Raum-Modus in die Gesamtansicht ('overview') ohne Kamerasprung
      const prevRoomDist = this._roomDist;
      const roomAspect = Math.max(0.5, this._getRoomAspectScale());
      const transitionWorldDist = Math.max(prevRoomDist, ROOM_MAX_DIST) * roomAspect;
      const stepsToLimit = Math.max(0, (ROOM_MAX_DIST - prevRoomDist) / ROOM_STEP);
      const remainingSteps = Math.max(0, steps - stepsToLimit);

      const base = this._getActiveOverviewBase();
      const overviewDenom = Math.max(1e-4, base.dist * this._getOverviewAspectScale());
      const exactOverviewZoom = transitionWorldDist / overviewDenom;

      const roomTarget = this._getCurrentRoomTarget(this._tmpTarget);
      this._overviewPan.copy(roomTarget).sub(base.target);
      this._clampOverviewPan();

      this._overviewYaw = THREE.MathUtils.clamp(this._roomYaw, -0.58, 0.58);
      this._overviewPitch = THREE.MathUtils.clamp(this._roomPitch, 0.12, 0.88);
      this._overviewZoom = THREE.MathUtils.clamp(exactOverviewZoom, OVERVIEW_MIN_ZOOM, OVERVIEW_MAX_ZOOM);

      this._mode = 'overview';
      this._prevNonCozyMode = 'overview';
      this._activeRoom = null;
      this._focusPetId = null;

      steps = remainingSteps;
      if (steps <= 1e-6) return;
    }

    if (this._mode === 'overview') {
      const prevZoom = this._overviewZoom;
      const nextZoom = THREE.MathUtils.clamp(
        prevZoom + steps * OVERVIEW_STEP,
        OVERVIEW_MIN_ZOOM,
        OVERVIEW_MAX_ZOOM
      );
      this._overviewZoom = nextZoom;

      // Beim weiteren Rauszoomen sanft zurück Richtung ganzer Hausansicht gleiten
      const zoomOutDelta = nextZoom - prevZoom;
      if (zoomOutDelta > 0) {
        const base = this._getActiveOverviewBase();
        const pull = 1 - Math.exp(-zoomOutDelta * 2.2);
        this._overviewPan.multiplyScalar(1 - pull);
        this._overviewYaw = THREE.MathUtils.lerp(this._overviewYaw, 0, pull * 0.55);
        this._overviewPitch = THREE.MathUtils.lerp(this._overviewPitch, base.pitch, pull * 0.45);
      }
    }
  }

  /**
   * Sanftes seitliches Verschieben innerhalb sicherer Weltgrenzen.
   */
  pan(dx, dz) {
    if (!dx && !dz) return;
    if (this._mode === 'cozy' || this._mode === 'intro') return;
    if (this._mode === 'pet') {
      this._detachPetToFreeRoom();
    }

    const moveX = THREE.MathUtils.clamp(dx || 0, -140, 140) * 0.015;
    const moveZ = THREE.MathUtils.clamp(dz || 0, -140, 140) * 0.015;

    if (this._mode === 'overview') {
      const cos = Math.cos(this._overviewYaw);
      const sin = Math.sin(this._overviewYaw);
      this._overviewPan.x -= (moveX * cos + moveZ * sin) * 1.4;
      this._overviewPan.z -= (-moveX * sin + moveZ * cos) * 1.2;
      this._clampOverviewPan();
    } else if (this._mode === 'room') {
      const cos = Math.cos(this._roomYaw);
      const sin = Math.sin(this._roomYaw);
      this._roomPan.x -= (moveX * cos + moveZ * sin) * 0.75;
      this._roomPan.z -= (-moveX * sin + moveZ * cos) * 0.75;
      this._clampPanForBase(this._roomBaseTarget, this._roomPan);
    }
  }

  /**
   * Intuitives Touch-Wischen & Rechtsklick-/Shift-Drag-Schwenken relativ zur aktuellen Kamera-Blickrichtung
   * inkl. sanftem Auslaufen (Inertia/Momentum) innerhalb aller 3 Stockwerke & des Gartens.
   */
  panByScreenDelta(dxPx, dyPx) {
    return this.panScreen(dxPx, dyPx);
  }

  panScreen(dxPx, dyPx) {
    if (!dxPx && !dyPx) return;
    if (this._mode === 'cozy' || this._mode === 'intro') return;
    if (this._mode === 'pet') {
      this._detachPetToFreeRoom();
    }

    const cx = THREE.MathUtils.clamp(dxPx || 0, -140, 140);
    const cy = THREE.MathUtils.clamp(dyPx || 0, -140, 140);

    const isOverview = this._mode === 'overview';
    const yaw = isOverview ? this._overviewYaw : this._roomYaw;
    const pitch = isOverview ? this._overviewPitch : this._roomPitch;
    const overviewBaseDist = this._getActiveOverviewBase().dist;
    const dist = isOverview
      ? overviewBaseDist * this._getOverviewAspectScale() * this._overviewZoom
      : this._roomDist * this._getRoomAspectScale();

    // Sichtbare Welthöhe in der Zielebene für direktes 1:1-"Welt anfassen"-Schwenken
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov || 38);
    const worldPerPx = (2 * dist * Math.tan(fovRad * 0.5)) / Math.max(320, this._viewportHeight);

    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);

    // Kamera-Rechtsvektor & Kamera-Hochvektor orthogonal zur aktuellen Blickrichtung
    const rightX = cosY;
    const rightZ = -sinY;
    const upX = -sinY * sinP;
    const upY = cosP;
    const upZ = -cosY * sinP;

    const deltaX = (-cx * rightX + cy * upX) * worldPerPx;
    const deltaY = (cy * upY) * worldPerPx;
    const deltaZ = (-cx * rightZ + cy * upZ) * worldPerPx;

    if (isOverview) {
      this._overviewPan.x += deltaX;
      this._overviewPan.y += deltaY;
      this._overviewPan.z += deltaZ;
      this._clampOverviewPan();
    } else if (this._mode === 'room') {
      this._roomPan.x += deltaX;
      this._roomPan.y += deltaY;
      this._roomPan.z += deltaZ;
      this._clampPanForBase(this._roomBaseTarget, this._roomPan);
    }

    // Momentane Wisch-Geschwindigkeit weich für natürliches Finger-Auslaufen mitschneiden
    const nowMs = typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now();
    const dtSec = this._panLastStamp > 0
      ? THREE.MathUtils.clamp((nowMs - this._panLastStamp) / 1000, 0.008, 0.055)
      : 0.016;
    this._panLastStamp = nowMs;
    this._panActiveThisFrame = true;

    const maxSpeed = isOverview ? 20.0 : 14.5;
    const vx = THREE.MathUtils.clamp(deltaX / dtSec, -maxSpeed, maxSpeed);
    const vy = THREE.MathUtils.clamp(deltaY / dtSec, -maxSpeed, maxSpeed);
    const vz = THREE.MathUtils.clamp(deltaZ / dtSec, -maxSpeed, maxSpeed);
    this._panVel.set(
      THREE.MathUtils.lerp(this._panVel.x, vx, 0.45),
      THREE.MathUtils.lerp(this._panVel.y, vy, 0.45),
      THREE.MathUtils.lerp(this._panVel.z, vz, 0.45)
    );
  }

  /**
   * Flüssige WASD / Pfeiltasten-Kamerabewegung in allen Modi außer 'cozy'.
   */
  moveByKeys(forward, right, dt = 0.016) {
    if (this._mode === 'cozy' || this._mode === 'intro') return;
    const f = Number(forward) || 0;
    const r = Number(right) || 0;
    if (!f && !r) return;

    if (this._mode === 'pet') {
      this._detachPetToFreeRoom();
    }

    const clampedDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    const mag = Math.hypot(f, r);
    const nf = mag > 1 ? f / mag : f;
    const nr = mag > 1 ? r / mag : r;

    const isOverview = this._mode === 'overview';
    const yaw = isOverview ? this._overviewYaw : this._roomYaw;
    const overviewBaseDist = this._getActiveOverviewBase().dist;
    const dist = isOverview
      ? overviewBaseDist * this._getOverviewAspectScale() * this._overviewZoom
      : this._roomDist * this._getRoomAspectScale();

    const speed = THREE.MathUtils.clamp(dist * 0.48, 3.4, 10.5);
    const step = speed * clampedDt;

    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    const fwdX = -sinY;
    const fwdZ = -cosY;
    const rightX = cosY;
    const rightZ = -sinY;

    const dx = (fwdX * nf + rightX * nr) * step;
    const dz = (fwdZ * nf + rightZ * nr) * step;

    if (isOverview) {
      this._overviewPan.x += dx;
      this._overviewPan.z += dz;
      this._clampOverviewPan();
    } else if (this._mode === 'room') {
      this._roomPan.x += dx;
      this._roomPan.z += dz;
      this._clampPanForBase(this._roomBaseTarget, this._roomPan);
    }
  }

  resize(width, height) {
    if (
      typeof width !== 'number' || typeof height !== 'number' ||
      !Number.isFinite(width) || !Number.isFinite(height) ||
      width <= 0 || height <= 0
    ) {
      return;
    }
    this._viewportWidth = Math.max(1, width);
    this._viewportHeight = Math.max(1, height);
    this.aspect = this._viewportWidth / this._viewportHeight;
    this._applyProjectionForAspect();
    // Zielposition sofort für das neue Seitenverhältnis (z. B. iPad Portrait <-> Landscape) nachführen
    this._computeDesired(0, this._lastTime, null);
  }

  getPortraitFactor() {
    return this._getPortraitFactor(this.aspect);
  }

  // ---------------------------------------------------------------------------
  // Interne Hilfsfunktionen & Wand-Clipping-Schutz
  // ---------------------------------------------------------------------------

  _clampOverviewPan() {
    const base = this._getActiveOverviewBase();
    const minY = WORLD_TARGET_BOUNDS.minY - base.target.y;
    const maxY = WORLD_TARGET_BOUNDS.maxY - base.target.y;
    this._overviewPan.x = THREE.MathUtils.clamp(
      this._overviewPan.x,
      OVERVIEW_PAN_BOUNDS.minX,
      OVERVIEW_PAN_BOUNDS.maxX
    );
    this._overviewPan.y = THREE.MathUtils.clamp(
      this._overviewPan.y,
      minY,
      maxY
    );
    this._overviewPan.z = THREE.MathUtils.clamp(
      this._overviewPan.z,
      OVERVIEW_PAN_BOUNDS.minZ,
      OVERVIEW_PAN_BOUNDS.maxZ
    );
  }

  _clampPanForBase(baseTarget, panVec) {
    const tx = THREE.MathUtils.clamp(
      baseTarget.x + panVec.x,
      WORLD_TARGET_BOUNDS.minX,
      WORLD_TARGET_BOUNDS.maxX
    );
    const ty = THREE.MathUtils.clamp(
      baseTarget.y + panVec.y,
      WORLD_TARGET_BOUNDS.minY,
      WORLD_TARGET_BOUNDS.maxY
    );
    const tz = THREE.MathUtils.clamp(
      baseTarget.z + panVec.z,
      WORLD_TARGET_BOUNDS.minZ,
      WORLD_TARGET_BOUNDS.maxZ
    );
    panVec.set(tx - baseTarget.x, ty - baseTarget.y, tz - baseTarget.z);
  }

  _inferRoomFromPos(pos) {
    if (!pos) return 'living';
    if (pos.y > 6.8) return pos.x < -0.7 ? 'bedroom' : 'atelier';
    if (pos.y > 2.5) return 'loft';
    if (pos.x < -1.0) return 'living';
    if (pos.x <= 6.5) return 'kitchen';
    return 'garden';
  }

  _getZoneForTarget(target) {
    if (target.y > 6.8) return target.x < -0.7 ? 'bedroom' : 'atelier';
    if (target.y > 2.5) return 'loft';
    if (target.x > 6.6) return 'garden';
    if (target.x < -1.0) return 'living';
    return 'kitchen';
  }

  _getCurrentRoomTarget(out = new THREE.Vector3()) {
    // Im Hochformat Blickziel sanft leicht anheben, damit der Raum + Tier mittig zwischen Top-HUD und Bottom-Bar sitzen!
    const p = this._getPortraitFactor(this.aspect);
    const portraitYOffset = p > 0
      ? (this._roomBaseTarget.y < 2.5 ? 0.24 * p : 0.14 * p)
      : 0;
    return out.set(
      THREE.MathUtils.clamp(this._roomBaseTarget.x + this._roomPan.x, WORLD_TARGET_BOUNDS.minX, WORLD_TARGET_BOUNDS.maxX),
      THREE.MathUtils.clamp(this._roomBaseTarget.y + portraitYOffset + this._roomPan.y, WORLD_TARGET_BOUNDS.minY, WORLD_TARGET_BOUNDS.maxY),
      THREE.MathUtils.clamp(this._roomBaseTarget.z + this._roomPan.z, WORLD_TARGET_BOUNDS.minZ, WORLD_TARGET_BOUNDS.maxZ)
    );
  }

  _getCurrentPetTarget(out = new THREE.Vector3()) {
    const floorY =
      this._lastPetPos.y > 6.8
        ? (ROOMS.bedroom?.floorY ?? 8.35)
        : this._lastPetPos.y > 2.5
          ? (ROOMS.loft?.floorY ?? 4.35)
          : 0;
    return out.set(
      this._lastPetPos.x,
      Math.max(this._lastPetPos.y, floorY) + 0.48,
      this._lastPetPos.z
    );
  }

  _detachPetToFreeRoom() {
    this.releaseFollow();
  }

  _getSafeYawPitchBounds(target, dist, pitch) {
    const zone = this._getZoneForTarget(target);
    if (zone === 'garden') {
      return {
        zone,
        minYaw: -1.35,
        maxYaw: 1.35,
        minPitch: PITCH_MIN,
        maxPitch: PITCH_MAX
      };
    }

    let minYaw = -1.05;
    let maxYaw = 1.05;
    let maxPitch = PITCH_MAX;

    const frontZ = 3.68;
    const dzToFront = Math.max(0.35, frontZ - target.z);

    if (zone === 'bedroom') {
      if (target.z < frontZ) {
        const leftAngle = Math.atan2(-9.5 - target.x, dzToFront);
        const rightAngle = Math.atan2(-0.15 - target.x, dzToFront);
        minYaw = Math.max(minYaw, Math.min(-0.08, leftAngle));
        maxYaw = Math.min(maxYaw, Math.max(0.08, rightAngle));
      }
    } else if (zone === 'atelier') {
      if (target.z < frontZ) {
        const leftAngle = Math.atan2(-1.15 - target.x, dzToFront);
        const rightAngle = Math.atan2(6.2 - target.x, dzToFront);
        minYaw = Math.max(minYaw, Math.min(-0.08, leftAngle));
        maxYaw = Math.min(maxYaw, Math.max(0.08, rightAngle));
      }
    } else if (zone === 'loft') {
      if (target.z < frontZ) {
        const leftAngle = Math.atan2(-9.5 - target.x, dzToFront);
        const rightAngle = Math.atan2(6.2 - target.x, dzToFront);
        minYaw = Math.max(minYaw, Math.min(-0.08, leftAngle));
        maxYaw = Math.min(maxYaw, Math.max(0.08, rightAngle));
      }
      if (this._upperFloorVisible && target.z < 3.45) {
        const upperPitch = Math.atan2(8.05 - target.y, Math.max(0.6, 3.45 - target.z));
        maxPitch = Math.min(maxPitch, Math.max(0.32, upperPitch));
      }
    } else if (zone === 'living') {
      if (target.z < frontZ) {
        const leftAngle = Math.atan2(-9.5 - target.x, dzToFront);
        const rightWallX = target.x < -1.1 ? -1.12 : -0.85;
        const rightAngle = Math.atan2(rightWallX - target.x, dzToFront);
        minYaw = Math.max(minYaw, Math.min(-0.06, leftAngle));
        maxYaw = Math.min(maxYaw, Math.max(0.04, rightAngle));
      }
      if (target.z < 3.45) {
        const loftPitch = Math.atan2(4.02 - target.y, Math.max(0.6, 3.45 - target.z));
        maxPitch = Math.min(maxPitch, Math.max(0.32, loftPitch));
      }
    } else if (zone === 'kitchen') {
      if (target.z < frontZ) {
        const leftWallX = target.x >= -0.9 ? -0.88 : -1.15;
        const rightWallX = target.x <= 6.4 ? 6.38 : 6.65;
        const leftAngle = Math.atan2(leftWallX - target.x, dzToFront);
        const rightAngle = Math.atan2(rightWallX - target.x, dzToFront);
        minYaw = Math.max(minYaw, Math.min(-0.04, leftAngle));
        maxYaw = Math.min(maxYaw, Math.max(0.04, rightAngle));
      }
      if (target.z < 3.45) {
        const loftPitch = Math.atan2(4.02 - target.y, Math.max(0.6, 3.45 - target.z));
        maxPitch = Math.min(maxPitch, Math.max(0.32, loftPitch));
      }
    }

    // Kamera vor der offenen Puppenhaus-Front halten durch sanfte Yaw-Begrenzung
    const minFrontZ = Math.max(target.z + 2.4, 2.8);
    const safePitch = THREE.MathUtils.clamp(pitch, PITCH_MIN, maxPitch);
    const horizDist = Math.max(0.001, dist * Math.cos(safePitch));
    const reqCosZ = (minFrontZ - target.z) / horizDist;
    if (reqCosZ > 0 && reqCosZ < 1) {
      const frontYawLimit = Math.acos(reqCosZ);
      minYaw = Math.max(minYaw, -frontYawLimit);
      maxYaw = Math.min(maxYaw, frontYawLimit);
    } else if (reqCosZ >= 1) {
      minYaw = Math.max(minYaw, -0.45);
      maxYaw = Math.min(maxYaw, 0.45);
    }

    if (minYaw > maxYaw) {
      const mid = (minYaw + maxYaw) * 0.5;
      minYaw = mid;
      maxYaw = mid;
    }

    return {
      zone,
      minYaw,
      maxYaw,
      minPitch: PITCH_MIN,
      maxPitch
    };
  }

  _applyWallAndFloorGuard(target, zone) {
    if (zone === 'garden') {
      this.desiredPos.y = Math.max(this.desiredPos.y, 0.55);
      // Nicht seitlich von außen in die rechte Küchenwand clippen
      if (this.desiredPos.z < 3.75 && this.desiredPos.x < 6.85) {
        this.desiredPos.x = 6.85;
      }
      return;
    }

    const floorY =
      zone === 'bedroom' || zone === 'atelier'
        ? (ROOMS.bedroom?.floorY ?? 8.35)
        : zone === 'loft'
          ? (ROOMS.loft?.floorY ?? 4.35)
          : 0;
    const minFrontZ = Math.max(target.z + 2.4, 2.8);
    this.desiredPos.z = Math.max(this.desiredPos.z, minFrontZ);
    this.desiredPos.y = Math.max(this.desiredPos.y, floorY + 0.55);

    if (this.desiredPos.z < 3.65) {
      if (zone === 'living' && target.x < -1.1) {
        this.desiredPos.x = THREE.MathUtils.clamp(this.desiredPos.x, -9.45, -1.12);
      } else if (zone === 'kitchen' && target.x >= -0.9 && target.x <= 6.4) {
        this.desiredPos.x = THREE.MathUtils.clamp(this.desiredPos.x, -0.88, 6.38);
      } else if (zone === 'bedroom') {
        this.desiredPos.x = THREE.MathUtils.clamp(this.desiredPos.x, -9.45, -0.15);
      } else if (zone === 'atelier') {
        this.desiredPos.x = THREE.MathUtils.clamp(this.desiredPos.x, -1.15, 6.18);
      } else if (zone === 'loft') {
        this.desiredPos.x = THREE.MathUtils.clamp(this.desiredPos.x, -9.45, 6.18);
      } else {
        this.desiredPos.x = Math.max(this.desiredPos.x, -9.45);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Interne Positionsberechnung pro Modus & Hochformat-Anpassung
  // ---------------------------------------------------------------------------

  _getPortraitFactor(aspect = this.aspect) {
    if (!Number.isFinite(aspect) || aspect >= PORTRAIT_ASPECT_START) {
      return 0;
    }
    const t = THREE.MathUtils.clamp(
      (PORTRAIT_ASPECT_START - aspect) / (PORTRAIT_ASPECT_START - PORTRAIT_ASPECT_MIN),
      0,
      1
    );
    // C1-glatter Übergang: bei >= 1.15 exakt 0, bei Hochformaten sanft bis 1
    return t * t * (3 - 2 * t);
  }

  _getPortraitFov(aspect = this.aspect) {
    const p = this._getPortraitFactor(aspect);
    return THREE.MathUtils.clamp(
      BASE_FOV + (PORTRAIT_MAX_FOV - BASE_FOV) * p,
      BASE_FOV,
      PORTRAIT_MAX_FOV
    );
  }

  _applyProjectionForAspect() {
    this.camera.aspect = this.aspect;
    this.camera.fov = this._getPortraitFov(this.aspect);
    this.camera.updateProjectionMatrix();
  }

  _getOverviewAspectScale() {
    // Auf 16:9 (~1.78) genau Faktor ~1.0; auf schmalen Screens das ganze Haus schön füllend zeigen
    // (ohne winziges Mini-Haus zwischen 35 % leerem Himmel & 35 % Straße!).
    const p = this._getPortraitFactor(this.aspect);
    if (this.aspect < 1.65) {
      if (p <= 0) {
        return THREE.MathUtils.clamp(
          Math.pow(1.65 / Math.max(this.aspect, 0.48), 0.72),
          1.0,
          1.35
        );
      }
      // Hochformat: von ~1.30 (bei aspect=1.15) sanft bis 1.78 (iPhone Portrait) – ganzes Haus groß & präsent!
      return THREE.MathUtils.clamp(1.30 + 0.48 * p, 1.0, 1.78);
    }
    if (this.aspect > 2.1) {
      return THREE.MathUtils.clamp(2.1 / this.aspect, 0.86, 1.0);
    }
    return 1.0;
  }

  _getRoomAspectScale() {
    // Desktop & iPad Landscape (aspect >= 1.15) exakt unverändert;
    // im Hochformat (iPhone & iPad Portrait) DEUTLICH NÄHER am Raum (max ~1.22 statt 1.68!),
    // damit 1 bis ~1,4 Zimmer die Breite füllen und das Tier groß & leicht antippbar im Fokus steht!
    const p = this._getPortraitFactor(this.aspect);
    if (p <= 0) {
      return this.aspect < 1.35
        ? THREE.MathUtils.clamp(1 + (1.35 - this.aspect) * 0.35, 1.0, 1.12)
        : 1.0;
    }
    return THREE.MathUtils.clamp(1.07 + 0.15 * p, 1.0, 1.22);
  }

  _getPetAspectScale() {
    const p = this._getPortraitFactor(this.aspect);
    return p > 0 ? 1 + 0.04 * p : 1.0;
  }

  _sphericalOffset(dist, yaw, pitch, out = new THREE.Vector3()) {
    const cosPitch = Math.cos(pitch);
    out.set(
      Math.sin(yaw) * cosPitch * dist,
      Math.sin(pitch) * dist,
      Math.cos(yaw) * cosPitch * dist
    );
    return out;
  }

  _computeDesired(dt, time, petsMap) {
    const offset = this._tmpOffset;

    if (this._mode === 'intro') {
      // Ruhige, nahe Einzugs-Kamera auf das sonnige Wohnzimmer mit zarter Atem-/Orbit-Bewegung
      this._introTime += dt;
      const t = this._introTime;
      const livingTarget = ROOMS.living?.camera3D?.target || [-5.5, 1.0, -0.3];
      this.desiredTarget.set(
        livingTarget[0] + 0.35 + Math.sin(t * 0.19) * 0.14,
        livingTarget[1] + 0.18 + Math.sin(t * 0.32 + 0.5) * 0.06,
        livingTarget[2] + 0.05
      );
      const baseDist = 7.45 * this._getRoomAspectScale();
      const dist = baseDist + Math.sin(t * 0.26 + 1.2) * 0.28;
      const yaw = -0.08 + Math.sin(t * 0.21) * 0.15;
      const pitch = 0.25 + Math.sin(t * 0.29 + 0.8) * 0.035;

      this._sphericalOffset(dist, yaw, pitch, offset);
      this.desiredPos.copy(this.desiredTarget).add(offset);
      this._applyWallAndFloorGuard(this.desiredTarget, 'living');
      return;
    }

    if (this._mode === 'overview') {
      const base = this._getActiveOverviewBase();
      const dist = base.dist * this._getOverviewAspectScale() * this._overviewZoom;
      this._clampOverviewPan();
      this.desiredTarget.set(
        base.target.x + this._overviewPan.x,
        base.target.y + this._overviewPan.y,
        base.target.z + this._overviewPan.z
      );
      const safePitch = THREE.MathUtils.clamp(this._overviewPitch, 0.12, 0.88);
      this._sphericalOffset(dist, this._overviewYaw, safePitch, offset);
      this.desiredPos.copy(this.desiredTarget).add(offset);
      // Niemals hinter die Puppenhaus-Rückwand oder unter den Boden clippen
      this.desiredPos.z = Math.max(this.desiredPos.z, 4.0);
      this.desiredPos.y = Math.max(this.desiredPos.y, 1.3);
      return;
    }

    if (this._mode === 'room' && this._activeRoom && ROOMS[this._activeRoom]) {
      const dist = this._roomDist * this._getRoomAspectScale();
      this._getCurrentRoomTarget(this.desiredTarget);

      const bounds = this._getSafeYawPitchBounds(this.desiredTarget, dist, this._roomPitch);
      const safePitch = THREE.MathUtils.clamp(this._roomPitch, bounds.minPitch, bounds.maxPitch);
      const safeYaw = THREE.MathUtils.clamp(this._roomYaw, bounds.minYaw, bounds.maxYaw);

      // Sanftes Zurückführen von gespeichertem Yaw/Pitch verhindert totes Spiel beim Zurückdrehen
      const relax = 1 - Math.exp(-dt * 4.5);
      this._roomYaw = THREE.MathUtils.lerp(this._roomYaw, safeYaw, relax);
      this._roomPitch = THREE.MathUtils.lerp(this._roomPitch, safePitch, relax);

      this._sphericalOffset(dist, safeYaw, safePitch, offset);
      this.desiredPos.copy(this.desiredTarget).add(offset);
      this._applyWallAndFloorGuard(this.desiredTarget, bounds.zone);
      return;
    }

    if (this._mode === 'pet') {
      const pet = lookupPet(petsMap, this._focusPetId);
      const petPos = extractPetPosition(pet, this._tmpPetPos);
      if (petPos) {
        this._lastPetPos.copy(petPos);
        if (pet.room && ROOMS[pet.room]) {
          this._activeRoom = pet.room;
        } else {
          this._activeRoom = this._inferRoomFromPos(this._lastPetPos);
        }
      }

      this._getCurrentPetTarget(this.desiredTarget);
      const petDist = this._petDist * this._getPetAspectScale();
      const bounds = this._getSafeYawPitchBounds(this.desiredTarget, petDist, this._petPitch);

      // Beim ersten Frame nach focusPet(petId) smarte ¾-Frontansicht basierend auf pet.yaw übernehmen
      if (this._pendingPetFrontYaw && pet) {
        const smartYaw = this._computeSmartPetFrontYaw(pet, petPos);
        this._petYaw = THREE.MathUtils.clamp(smartYaw, bounds.minYaw, bounds.maxYaw);
        this._pendingPetFrontYaw = false;
      }

      const safePitch = THREE.MathUtils.clamp(this._petPitch, bounds.minPitch, bounds.maxPitch);
      const safeYaw = THREE.MathUtils.clamp(this._petYaw, bounds.minYaw, bounds.maxYaw);

      const relax = 1 - Math.exp(-dt * 4.0);
      this._petYaw = THREE.MathUtils.lerp(this._petYaw, safeYaw, relax);
      this._petPitch = THREE.MathUtils.lerp(this._petPitch, safePitch, relax);

      this._sphericalOffset(petDist, safeYaw, safePitch, offset);
      this.desiredPos.copy(this.desiredTarget).add(offset);
      this._applyWallAndFloorGuard(this.desiredTarget, bounds.zone);
      return;
    }

    // 'cozy' – sanfte, langsame kinematische Kamerafahrt
    this._cozyTime += dt;
    const keyframes = this._upperFloorVisible ? COZY_UPPER_KEYFRAMES : COZY_KEYFRAMES;
    const segmentDuration = 9.5;
    const totalSegs = keyframes.length;
    const raw = (this._cozyTime / segmentDuration) % totalSegs;
    const i0 = Math.floor(raw);
    const i1 = (i0 + 1) % totalSegs;
    const localT = raw - i0;
    // Butterweicher Quintic Smoothstep zwischen Wegpunkten
    const smooth = localT * localT * localT * (localT * (localT * 6 - 15) + 10);

    const k0 = keyframes[i0];
    const k1 = keyframes[i1];

    this.desiredPos.lerpVectors(k0.pos, k1.pos, smooth);
    this.desiredTarget.lerpVectors(k0.target, k1.target, smooth);

    // Sanftes organisches Schweben
    const swayX = Math.sin(time * 0.28) * 0.55;
    const swayY = Math.sin(time * 0.42 + 0.9) * 0.22;
    this.desiredPos.x += swayX;
    this.desiredPos.y += swayY;

    // Optionaler sanfter Benutzer-Orbit im Cozy-Modus
    if (Math.abs(this._cozyYawOffset) > 0.001 || Math.abs(this._cozyPitchOffset) > 0.001) {
      const rel = this.desiredPos.clone().sub(this.desiredTarget);
      const d = rel.length();
      const baseYaw = Math.atan2(rel.x, rel.z);
      const basePitch = Math.atan2(rel.y, Math.hypot(rel.x, rel.z));
      this._sphericalOffset(
        d,
        baseYaw + this._cozyYawOffset,
        THREE.MathUtils.clamp(basePitch + this._cozyPitchOffset, PITCH_MIN, PITCH_MAX),
        offset
      );
      this.desiredPos.copy(this.desiredTarget).add(offset);
      // Langsam wieder zurückfedern
      const decay = Math.exp(-dt * 0.35);
      this._cozyYawOffset *= decay;
      this._cozyPitchOffset *= decay;
    }

    // Aspect-Anpassung auch im Cozy-Modus für schmale Screens (bei aspect >= 1.15 unverändert)
    if (this.aspect < 1.45) {
      const p = this._getPortraitFactor(this.aspect);
      const scale = p > 0
        ? THREE.MathUtils.clamp(1.10 + 0.18 * p, 1.0, 1.28)
        : THREE.MathUtils.clamp(1 + (1.45 - this.aspect) * 0.35, 1.0, 1.18);
      offset.copy(this.desiredPos).sub(this.desiredTarget).multiplyScalar(scale);
      this.desiredPos.copy(this.desiredTarget).add(offset);
    }
  }

  _stepPanInertia(dt) {
    if (this._panActiveThisFrame) {
      this._panActiveThisFrame = false;
      return;
    }
    if (this._mode !== 'overview' && this._mode !== 'room') {
      this._panVel.set(0, 0, 0);
      return;
    }
    const speedSq = this._panVel.lengthSq();
    if (speedSq < 1e-4) {
      this._panVel.set(0, 0, 0);
      return;
    }

    const stepX = this._panVel.x * dt;
    const stepY = this._panVel.y * dt;
    const stepZ = this._panVel.z * dt;

    if (this._mode === 'overview') {
      const nextX = this._overviewPan.x + stepX;
      const nextY = this._overviewPan.y + stepY;
      const nextZ = this._overviewPan.z + stepZ;
      this._overviewPan.set(nextX, nextY, nextZ);
      this._clampOverviewPan();
      if (Math.abs(this._overviewPan.x - nextX) > 1e-4) this._panVel.x = 0;
      if (Math.abs(this._overviewPan.y - nextY) > 1e-4) this._panVel.y = 0;
      if (Math.abs(this._overviewPan.z - nextZ) > 1e-4) this._panVel.z = 0;
    } else if (this._mode === 'room') {
      const nextX = this._roomPan.x + stepX;
      const nextY = this._roomPan.y + stepY;
      const nextZ = this._roomPan.z + stepZ;
      this._roomPan.set(nextX, nextY, nextZ);
      this._clampPanForBase(this._roomBaseTarget, this._roomPan);
      if (Math.abs(this._roomPan.x - nextX) > 1e-4) this._panVel.x = 0;
      if (Math.abs(this._roomPan.y - nextY) > 1e-4) this._panVel.y = 0;
      if (Math.abs(this._roomPan.z - nextZ) > 1e-4) this._panVel.z = 0;
    }

    // Sanftes exponentielles Ausgleiten (~0.35s)
    const decay = Math.exp(-dt * 6.5);
    this._panVel.multiplyScalar(decay);
    if (this._panVel.lengthSq() < 1e-4) {
      this._panVel.set(0, 0, 0);
    }
  }

  /**
   * Aktualisiert Kameraposition und Blickrichtung mit exponentieller Dämpfung.
   */
  update(dt, time = 0, petsMap = null) {
    const clampedDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    this._lastTime = Number.isFinite(time) ? time : this._lastTime;
    this._stepPanInertia(clampedDt);
    this._computeDesired(clampedDt, this._lastTime, petsMap);

    // Exponentielle Dämpfung: besonders geschmeidig im Cozy-/Intro-Modus, direkt & weich in Raum/Tier
    const posStiffness = this._mode === 'cozy' ? 2.4 : this._mode === 'intro' ? 2.8 : this._mode === 'pet' ? 6.5 : 5.8;
    const targetStiffness = this._mode === 'cozy' ? 2.6 : this._mode === 'intro' ? 3.0 : this._mode === 'pet' ? 7.8 : 6.4;

    const posAlpha = 1 - Math.exp(-clampedDt * posStiffness);
    const targetAlpha = 1 - Math.exp(-clampedDt * targetStiffness);

    this.currentPos.lerp(this.desiredPos, posAlpha);
    this.currentTarget.lerp(this.desiredTarget, targetAlpha);

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);
  }
}
