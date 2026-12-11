// Sauberer 3D-Szenen-Manager für den verlustfreien Wechsel 'home' ↔ 'outing'
// Isoliert Beleuchtung, Kamera & Draw-Calls beim Ausflug (z. B. 🥐 Bäckerei Krümel) vollständig.

import * as THREE from '../../vendor/three.module.min.js';
import { BakeryOutingScene } from '../render/outings/bakeryOuting.js?v=38';
import { SalonOutingScene } from '../render/outings/salonOuting.js?v=38';
import { ForestOutingScene } from '../render/outings/forestOuting.js?v=38';
import { BeachOutingScene } from '../render/outings/beachOuting.js?v=38';
import { FriendVisitScene } from '../render/outings/friendVisitOuting.js?v=38';
import { WORLD_LOCATIONS } from '../data/catalog.js?v=38';

const LOCATION_MAP = new Map((WORLD_LOCATIONS || []).map((loc) => [loc.id, loc]));

function createOutingSceneByLocation(locationId, callbacks) {
  if (locationId === 'salon') return new SalonOutingScene(callbacks);
  if (locationId === 'forest') return new ForestOutingScene(callbacks);
  if (locationId === 'beach') return new BeachOutingScene(callbacks);
  if (locationId === 'visitFriend') return new FriendVisitScene(callbacks);
  return new BakeryOutingScene(callbacks);
}

function getOutingBackdropHex(locationId, hour = 14, houseTheme = 'home') {
  const isEvening = typeof hour === 'number' && (hour >= 18 || hour < 6);
  if (locationId === 'salon') return '#f3e9f2';
  if (locationId === 'forest') {
    return isEvening ? '#243248' : '#d6ecf4';
  }
  if (locationId === 'beach') {
    return isEvening ? '#f2c5a6' : '#cdecf7';
  }
  if (locationId === 'visitFriend') {
    if (houseTheme === 'coastalVilla') return '#d8eef8';
    if (houseTheme === 'forestCabin') return '#efe4d2';
    return '#f6ead8';
  }
  return '#f6ead8';
}

export class SceneManager {
  constructor({
    scene,
    camera,
    cameraRig,
    house,
    neighborhood,
    effects,
    petMeshes,
    sim,
    sound,
    hud,
    onOutingStateChange = null,
    onOutingComplete = null
  } = {}) {
    this.scene = scene || null;
    this.camera = camera || cameraRig?.camera || null;
    this.cameraRig = cameraRig || null;
    this.house = house || null;
    this.neighborhood = neighborhood || null;
    this.effects = effects || null;
    this.petMeshes = petMeshes || null;
    this.sim = sim || null;
    this.sound = sound || null;
    this.hud = hud || null;
    this.onOutingStateChange = typeof onOutingStateChange === 'function' ? onOutingStateChange : null;
    this.onOutingComplete = typeof onOutingComplete === 'function' ? onOutingComplete : null;

    this.mode = 'home'; // 'home' | 'outing'
    this.activeOutingScene = null;
    this.activeOutingMeta = null;
    this._lastState = null;
    this._outingElapsed = 0;

    // Gesicherter Zustand der Home-Szene für 100 % saubere Wiederherstellung
    this._savedHomeVisibility = new Map();
    this._savedBg = null;
    this._savedFog = null;
    this._savedCameraMode = 'overview';
    this._savedCameraRoom = 'living';
    this._savedCameraPetId = null;

    // Kamera-Preset-Vektoren für sanftes Bäckerei-Atmen ohne GC-Druck
    this._cameraPreset = null;
    this._camBasePos = new THREE.Vector3(0, 5.1, 7.6);
    this._camBaseTarget = new THREE.Vector3(0, 1.15, -0.55);
    this._camWorkPos = new THREE.Vector3();
    this._camWorkTarget = new THREE.Vector3();
  }

  isOutingActive() {
    return this.mode === 'outing' && Boolean(this.activeOutingScene);
  }

  getActiveOutingMeta() {
    return this.activeOutingMeta;
  }

  getActiveOutingState() {
    if (this.activeOutingScene && typeof this.activeOutingScene.getState === 'function') {
      return this.activeOutingScene.getState();
    }
    return this._lastState;
  }

  _collectHomeNodesToHide() {
    const nodes = new Set();
    if (this.scene && Array.isArray(this.scene.children)) {
      for (const child of this.scene.children) {
        if (child && child !== this.activeOutingScene?.root) {
          nodes.add(child);
        }
      }
    }
    if (this.house?.root) nodes.add(this.house.root);
    if (this.neighborhood?.root) nodes.add(this.neighborhood.root);
    if (this.effects?.root) nodes.add(this.effects.root);
    if (this.effects?.group) nodes.add(this.effects.group);
    if (this.petMeshes) {
      const iter = this.petMeshes instanceof Map ? this.petMeshes.values() : this.petMeshes;
      for (const pm of iter) {
        if (pm?.group) nodes.add(pm.group);
      }
    }
    return nodes;
  }

  _applyOutingCameraPreset(preset, width = null, height = null) {
    if (!this.camera || !preset) return;
    this._cameraPreset = preset;

    const vw = Number.isFinite(width) && width > 0 ? width : (typeof window !== 'undefined' ? window.innerWidth : 1280);
    const vh = Number.isFinite(height) && height > 0 ? height : (typeof window !== 'undefined' ? window.innerHeight : 800);
    const aspect = vw / Math.max(1, vh);

    const baseFov = Number.isFinite(preset.fov) ? preset.fov : 40;
    const basePos = Array.isArray(preset.pos) ? preset.pos : [0, 5.1, 7.6];
    const baseTarget = Array.isArray(preset.target) ? preset.target : [0, 1.15, -0.55];

    this._camBaseTarget.set(baseTarget[0] || 0, baseTarget[1] || 1.15, baseTarget[2] || -0.55);
    this._camBasePos.set(basePos[0] || 0, basePos[1] || 5.1, basePos[2] || 7.6);

    // Im schmalen Hochformat (iPad Portrait / iPhone) sanft FOV öffnen & minimal zurücktreten,
    // damit Steinofen links, Backtisch Mitte und Gebäck-Vitrine rechts komplett im Bild bleiben!
    let finalFov = baseFov;
    if (aspect < 1.18) {
      const portraitT = Math.min(1, Math.max(0, (1.18 - aspect) / 0.65));
      finalFov = baseFov + portraitT * 11;
      const pullBack = 1 + portraitT * 0.22;
      this._camWorkPos.copy(this._camBasePos).sub(this._camBaseTarget).multiplyScalar(pullBack);
      this._camBasePos.copy(this._camBaseTarget).add(this._camWorkPos);
    }

    this.camera.aspect = aspect;
    this.camera.fov = finalFov;
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this._camBasePos);
    this.camera.lookAt(this._camBaseTarget);
  }

  handleResize(width, height) {
    if (!this.isOutingActive() || !this._cameraPreset) return;
    this._applyOutingCameraPreset(this._cameraPreset, width, height);
  }

  _handleOutingSound(soundKind, payload = null) {
    if (!this.sound) return;
    const species = this.activeOutingMeta?.pet?.species || 'cat';

    if (soundKind === 'bakeDone') {
      this.sound.playBell?.();
      this.sound.playPetSound?.(species, 'happy');
      return;
    }
    if (soundKind === 'sparkle') {
      this.sound.playBell?.();
      if (payload?.bonusCoins) {
        this.sound.playPetSound?.(species, 'happy');
      }
      return;
    }
    if (soundKind === 'mischief') {
      this.sound.playPop?.();
      this.sound.playPetSound?.(species, 'curious');
      return;
    }
    if (soundKind === 'pet') {
      if (species === 'cat') this.sound.playPurr?.(0.42);
      else this.sound.playPetSound?.(species, 'happy');
      return;
    }
    this.sound.playPop?.();
  }

  _handleOutingStateChange(state, meta = null) {
    this._lastState = state;
    this.hud?.updateOutingHud?.(state, this.activeOutingMeta);
    this.onOutingStateChange?.(state, this.activeOutingMeta, meta);
  }

  _prepareEnterOutingScene(backdropHex) {
    // Offene Home-Sheets, Kreis-Menüs & Overlays sauber schließen
    this.hud?.closeSheet?.();
    this.hud?.closeRadialMenu?.();
    this.hud?.closeMobileMenu?.();
    this.hud?.closeMobileToyFab?.();
    this.hud?.hideHoverTooltip?.(true);
    this.hud?.stopTrickTrainer?.();
    if (this.hud?.el?.petDrawer) this.hud.el.petDrawer.hidden = true;
    if (this.hud?.cozyMode) this.hud.setCozyMode?.(false);

    // Vorherigen Home-Kamerazustand sichern
    this._savedCameraMode = this.cameraRig?.getMode?.() || 'overview';
    this._savedCameraRoom = this.cameraRig?.getActiveRoom?.() || 'living';
    this._savedCameraPetId = this.cameraRig?.getFocusPetId?.() || null;

    // Alle Home-Szene-Objekte & Home-Lichter sauber ausblenden (0 Doppel-Beleuchtung & 0 Home-Draw-Calls!)
    this._savedHomeVisibility.clear();
    const homeNodes = this._collectHomeNodesToHide();
    for (const node of homeNodes) {
      this._savedHomeVisibility.set(node, node.visible);
      node.visible = false;
    }

    // Hintergrund & Nebel sichern und passendes Ausflugs-Ambiente setzen
    this._savedBg = this.scene ? this.scene.background : null;
    this._savedFog = this.scene ? this.scene.fog : null;
    if (this.scene) {
      this.scene.background = new THREE.Color(backdropHex);
      this.scene.fog = null;
    }
  }

  startOuting(locationId = 'bakery', petId = null) {
    if (this.isOutingActive()) {
      return { ok: false, reason: 'outing_already_active', message: 'Du bist bereits auf einem Ausflug!' };
    }

    const res = this.sim?.startOuting?.(locationId, petId);
    if (!res || !res.ok) {
      this.hud?.toast?.(res?.message || 'Dieser Ausflug ist gerade nicht verfügbar.');
      return res || { ok: false, reason: 'start_failed' };
    }

    const simHour = Number.isFinite(this.sim?.hour) ? this.sim.hour : 14;
    this._prepareEnterOutingScene(getOutingBackdropHex(locationId, simHour));

    const location = res.location || LOCATION_MAP.get(locationId) || {
      id: locationId,
      name: 'Bäckerei Krümel',
      shortName: 'Bäckerei',
      icon: '🥐'
    };
    const pet = res.pet || (petId ? this.sim?.getPetById?.(petId) : this.sim?.pets?.[0]) || null;

    this.activeOutingMeta = {
      locationId: location.id,
      petId: pet?.id || null,
      pet,
      location,
      isFriendVisit: false
    };
    this._outingElapsed = 0;

    // Passende 3D-Ausflugs-Szene (Bäckerei, Pfoten-Salon, Flüsterwald oder Sonnen-Strand) erstellen & einhängen
    const outingScene = createOutingSceneByLocation(location.id, {
      onStateChange: (state, meta) => this._handleOutingStateChange(state, meta),
      onSound: (soundKind, payload) => this._handleOutingSound(soundKind, payload)
    });
    this.activeOutingScene = outingScene;
    this.mode = 'outing';

    outingScene.init(pet, { hour: simHour });
    if (this.scene && outingScene.root) {
      this.scene.add(outingScene.root);
    }

    // Kamera auf das Ausflugs-Preset ausrichten
    this._applyOutingCameraPreset(outingScene.getCameraPreset());

    // App-Klasse & minimales #outing-hud aktivieren
    if (typeof document !== 'undefined') {
      document.getElementById('app')?.classList.add('outing-active');
    }
    this.hud?.setOutingHudVisible?.(true);
    const initialState = outingScene.getState();
    this._lastState = initialState;
    this.hud?.updateOutingHud?.(initialState, this.activeOutingMeta);

    this.sound?.unlock?.();
    this.sound?.playBell?.();

    return res;
  }

  startFriendVisit(friendId, petId = null) {
    if (this.isOutingActive()) {
      return { ok: false, reason: 'outing_already_active', message: 'Du bist bereits unterwegs!' };
    }

    const res = this.sim?.startFriendVisit?.(friendId, petId);
    if (!res || !res.ok) {
      this.hud?.toast?.(res?.message || 'Dieses Freundeshaus ist gerade nicht erreichbar.');
      return res || { ok: false, reason: 'visit_start_failed' };
    }

    const friend = res.friend;
    const pet = res.pet || (petId ? this.sim?.getPetById?.(petId) : this.sim?.pets?.[0]) || null;
    const simHour = Number.isFinite(this.sim?.hour) ? this.sim.hour : 14;
    this._prepareEnterOutingScene(getOutingBackdropHex('visitFriend', simHour, friend?.houseTheme || 'home'));

    const location = {
      id: 'visitFriend',
      name: friend?.houseName || `Besuch bei ${friend?.ownerName || 'Freunden'}`,
      shortName: friend?.ownerName || 'Besuch',
      icon: friend?.icon || '🤝'
    };

    this.activeOutingMeta = {
      locationId: 'visitFriend',
      isFriendVisit: true,
      friendId: friend?.id || friendId,
      friend,
      petId: pet?.id || null,
      pet,
      location
    };
    this._outingElapsed = 0;

    const visitScene = new FriendVisitScene({
      onStateChange: (state, meta) => this._handleOutingStateChange(state, meta),
      onSound: (soundKind, payload) => this._handleOutingSound(soundKind, payload)
    });
    this.activeOutingScene = visitScene;
    this.mode = 'outing';

    visitScene.init(pet, { friend, hour: simHour });
    if (this.scene && visitScene.root) {
      this.scene.add(visitScene.root);
    }

    this._applyOutingCameraPreset(visitScene.getCameraPreset());

    if (typeof document !== 'undefined') {
      document.getElementById('app')?.classList.add('outing-active');
    }
    this.hud?.setOutingHudVisible?.(true);
    const initialState = visitScene.getState();
    this._lastState = initialState;
    this.hud?.updateOutingHud?.(initialState, this.activeOutingMeta);

    this.sound?.unlock?.();
    this.sound?.playBell?.();

    return res;
  }

  triggerVisitEmote(emoji = '❤️') {
    if (!this.isOutingActive() || typeof this.activeOutingScene?.triggerEmote !== 'function') {
      return null;
    }
    const res = this.activeOutingScene.triggerEmote(emoji);
    if (res?.ok && res.replyText) {
      this.hud?.toast?.(`${res.emoji} ${res.replyText}`, 'reward');
    }
    return res;
  }

  selectGuestbookSticker(stickerId) {
    if (!this.isOutingActive() || typeof this.activeOutingScene?.selectGuestbookSticker !== 'function') {
      return null;
    }
    const res = this.activeOutingScene.selectGuestbookSticker(stickerId);
    if (res?.state) {
      this._lastState = res.state;
      this.hud?.updateOutingHud?.(res.state, this.activeOutingMeta);
    }
    return res;
  }

  update(dt, time) {
    if (!this.isOutingActive()) return;
    const safeDt = Number.isFinite(dt) ? Math.min(0.05, Math.max(0.001, dt)) : 0.016;
    this._outingElapsed += safeDt;
    const t = Number.isFinite(time) ? time : this._outingElapsed;

    this.activeOutingScene.update(safeDt, t);

    // Ganz sanftes, gemütliches Kamera-Atmen um das Bäckerei-Preset (0 Wand-Clipping)
    if (this.camera) {
      const swayX = Math.sin(t * 0.36) * 0.14;
      const swayY = Math.sin(t * 0.52 + 0.7) * 0.045;
      this._camWorkPos.set(
        this._camBasePos.x + swayX,
        this._camBasePos.y + swayY,
        this._camBasePos.z
      );
      this._camWorkTarget.set(
        this._camBaseTarget.x + swayX * 0.18,
        this._camBaseTarget.y,
        this._camBaseTarget.z
      );
      const alpha = 1 - Math.exp(-safeDt * 6.5);
      this.camera.position.lerp(this._camWorkPos, alpha);
      this.camera.lookAt(this._camWorkTarget);
    }
  }

  handleCanvasClick(raycaster) {
    if (!this.isOutingActive() || !raycaster) {
      return { handled: false, kind: null };
    }
    const res = this.activeOutingScene.handleClick(raycaster);
    if (res?.handled) {
      const state = res.state || this.activeOutingScene.getState();
      this._lastState = state;
      this.hud?.updateOutingHud?.(state, this.activeOutingMeta);
      if (res.kind === 'mischief' && res.bonusCoins > 0) {
        this.hud?.toast?.(`✨ Süße Überraschung gelöst! +${res.bonusCoins} 🪙 Bonus`, 'reward');
      }
    }
    return res || { handled: false, kind: null };
  }

  advanceOutingAction() {
    if (!this.isOutingActive()) return null;
    const curState = this.activeOutingScene.getState();
    if (curState?.done) {
      return this.returnHome({ complete: true });
    }
    const nextState = this.activeOutingScene.advanceBakingStep();
    this._lastState = nextState;
    this.hud?.updateOutingHud?.(nextState, this.activeOutingMeta);
    return nextState;
  }

  resolveOutingMischief() {
    if (!this.isOutingActive()) return null;
    const res = this.activeOutingScene.resolveMischief();
    if (res?.ok) {
      const state = this.activeOutingScene.getState();
      this._lastState = state;
      this.hud?.updateOutingHud?.(state, this.activeOutingMeta);
      if (res.bonusCoins > 0) {
        this.hud?.toast?.(`✨ Prima geholfen! +${res.bonusCoins} 🪙 Bonus`, 'reward');
      }
    }
    return res;
  }

  returnHome({ complete = false } = {}) {
    if (!this.isOutingActive()) {
      return { ok: false, reason: 'no_active_outing' };
    }

    const finalState = this.activeOutingScene.getState();
    const meta = this.activeOutingMeta ? { ...this.activeOutingMeta } : null;

    // 1. Ausflugs-Szene sauber aus dem Scene-Graph entfernen & GPU-Speicher zu 100 % freigeben
    try {
      if (this.scene && this.activeOutingScene.root) {
        this.scene.remove(this.activeOutingScene.root);
      }
      this.activeOutingScene.dispose();
    } catch (_) {
      // Sicherstellen, dass die Rückkehr auch bei Teilfehlern vollständig abgeschlossen wird
    }
    this.activeOutingScene = null;
    this.mode = 'home';
    this.activeOutingMeta = null;
    this._lastState = null;
    this._cameraPreset = null;

    // 2. Home-Szene-Hintergrund, Nebel, Objekte, Lichter & PetMeshes exakt wiederherstellen
    if (this.scene) {
      this.scene.background = this._savedBg;
      this.scene.fog = this._savedFog;
    }
    for (const [node, prevVis] of this._savedHomeVisibility.entries()) {
      if (node) node.visible = prevVis;
    }
    this._savedHomeVisibility.clear();

    // Sicherheitsnetz für evtl. neu synchronisierte Home-Gruppen
    if (this.house?.root) this.house.root.visible = true;
    if (this.neighborhood?.root) this.neighborhood.root.visible = true;
    if (this.effects?.root) this.effects.root.visible = true;
    if (this.effects?.group) this.effects.group.visible = true;
    if (this.petMeshes) {
      const iter = this.petMeshes instanceof Map ? this.petMeshes.values() : this.petMeshes;
      for (const pm of iter) {
        if (pm?.group) pm.group.visible = true;
      }
    }

    // 3. Home-Kamera (FOV, Aspect & Blickwinkel) sofort sprangfrei wiederherstellen
    if (this.cameraRig) {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      this.cameraRig.resize?.(vw, vh);

      const returningPet = meta?.petId ? this.sim?.getPetById?.(meta.petId) : meta?.pet;
      if (complete && finalState?.done && returningPet?.room) {
        this.cameraRig.focusRoom?.(returningPet.room);
        this.hud?.setActiveViewPill?.(returningPet.room);
      } else if (this._savedCameraMode === 'room' && this._savedCameraRoom) {
        this.cameraRig.focusRoom?.(this._savedCameraRoom);
        this.hud?.setActiveViewPill?.(this._savedCameraRoom);
      } else if (this._savedCameraMode === 'pet' && this._savedCameraPetId) {
        const p = this.sim?.getPetById?.(this._savedCameraPetId);
        if (p) {
          this.cameraRig.focusPet?.(p.id, p);
          this.hud?.setActiveViewPill?.(p.room);
        } else {
          this.cameraRig.focusRoom?.('living');
          this.hud?.setActiveViewPill?.('living');
        }
      } else {
        this.cameraRig.setOverview?.();
        this.hud?.setActiveViewPill?.('overview');
      }

      // Sofort auf Zielkoordinaten einrasten, damit Frame 1 daheim keinen Bäckerei-Sprung zeigt
      if (typeof this.cameraRig._computeDesired === 'function') {
        this.cameraRig._computeDesired(0.016, this.sim?.time || 0, this.sim?.pets || null);
        this.cameraRig.currentPos?.copy?.(this.cameraRig.desiredPos);
        this.cameraRig.currentTarget?.copy?.(this.cameraRig.desiredTarget);
        this.camera?.position?.copy?.(this.cameraRig.currentPos);
        this.camera?.lookAt?.(this.cameraRig.currentTarget);
      }
    }

    // 4. Outing-HUD & .outing-active sauber deaktivieren
    if (typeof document !== 'undefined') {
      document.getElementById('app')?.classList.remove('outing-active');
    }
    this.hud?.setOutingHudVisible?.(false);

    // 5. Simulation abschließen oder abbrechen
    if (complete && finalState?.done) {
      if (meta?.isFriendVisit) {
        const pickedSticker =
          typeof finalState.selectedStickerId === 'string' && finalState.selectedStickerId.startsWith('gb_')
            ? finalState.selectedStickerId
            : (finalState.stickerLeft ? 'gb_pretty' : null);
        const visitRes = this.sim?.completeFriendVisit?.({
          friendId: meta.friendId || finalState.friendId || null,
          petId: meta.petId || null,
          wateredFlowers: Boolean(finalState.wateredFlowers),
          leftTreat: Boolean(finalState.leftTreat),
          stickerId: pickedSticker,
          bonusCoins: finalState.bonusCoins || 0
        });
        this.onOutingComplete?.(visitRes, finalState, meta);
        this.hud?.refreshAll?.();
        return visitRes || { ok: true };
      }

      const completionRes = this.sim?.completeOuting?.({
        locationId: meta?.locationId || 'bakery',
        petId: meta?.petId || null,
        stars: finalState.stars || 3,
        mischiefCount: finalState.mischiefResolvedCount || 0,
        bonusCoins: finalState.bonusCoins || 0
      });
      this.onOutingComplete?.(completionRes, finalState, meta);
      this.hud?.refreshAll?.();
      return completionRes || { ok: true };
    }

    const cancelRes = this.sim?.cancelOuting?.();
    this.sound?.playPop?.();
    this.hud?.toast?.('🏡 Willkommen zurück in der Schnurr-Allee!');
    this.hud?.refreshAll?.();
    return cancelRes || { ok: true, cancelled: true };
  }
}
