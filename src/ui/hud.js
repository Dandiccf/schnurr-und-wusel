import {
  ROOMS,
  SPECIES,
  GARDEN_UPGRADE,
  TOOLS,
  QUEST_TEMPLATES,
  HOUSE_EVENTS,
  HOUSE_LEVELS,
  STARTER_CHOICES,
  GUESTBOOK_STICKERS
} from '../data/catalog.js?v=40';
import {
  getOnboardingData,
  coinIcon,
  escapeHtml,
  formatWithCoins,
  SEASON_META,
  getPetHealthInfo,
  getActivePetMischief,
  resolvePetActionShortcut,
  resolvePetThoughtBubble,
  getPetUrgentStatusBadge,
  clampPct,
  normalizePetDetailTab,
  normalizeAlbumSubTab,
  getPetCareSummaryData,
  getHouseProgressData,
  getMachineStatusesData,
  getCompactAlertLabel,
  getHouseholdAlertsData,
  createPetAvatarSvg
} from './hudViewModels.js?v=40';
import { hudSheetMethods } from './hudSheets.js?v=40';

export { coinIcon, createPetAvatarSvg };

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
    this._selectedOutingPetId = sim.pets[0]?.id || null;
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
      btnWorldMap: document.getElementById('btn-world-map'),
      mobileGoalChip: document.getElementById('mobile-goal-chip'),
      btnPetFocus: document.getElementById('btn-pet-focus'),
      petFocusDot: document.getElementById('pet-focus-dot'),
      floorRail: document.getElementById('floor-rail'),
      floorBtnOverview: document.getElementById('floor-btn-overview'),
      floorBtnUpper2: document.getElementById('floor-btn-upper2'),
      floorBtnLoft: document.getElementById('floor-btn-loft'),
      floorBtnGround: document.getElementById('floor-btn-ground'),
      floorBtnGarden: document.getElementById('floor-btn-garden'),
      floorBtnWorld: document.getElementById('floor-btn-world'),
      outingHud: document.getElementById('outing-hud'),
      outingBtnHome: document.getElementById('outing-btn-home'),
      outingBtnPhoto: document.getElementById('outing-btn-photo'),
      outingStagePill: document.getElementById('outing-stage-pill'),
      outingLocLabel: document.getElementById('outing-loc-label'),
      outingStepLabel: document.getElementById('outing-step-label'),
      outingStepHint: document.getElementById('outing-step-hint'),
      outingMischiefBanner: document.getElementById('outing-mischief-banner'),
      outingMischiefPet: document.getElementById('outing-mischief-pet'),
      outingMischiefText: document.getElementById('outing-mischief-text'),
      outingMischiefBtn: document.getElementById('outing-mischief-btn'),
      outingStickerBar: document.getElementById('outing-sticker-bar'),
      outingEmoteBar: document.getElementById('outing-emote-bar'),
      outingCtaBtn: document.getElementById('outing-cta-btn'),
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
      mqAccountSub: document.getElementById('mq-account-sub'),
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
      if (this.el.mqAccountSub) {
        const hName = this.sim?.houseProfile?.houseName || 'Mein Pfoten-Haus';
        const slot = typeof this.sim?.getActiveSaveSlot === 'function' ? this.sim.getActiveSaveSlot() : 1;
        this.el.mqAccountSub.textContent = `${hName} · Platz ${slot}`;
      }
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
      if (btn.id === 'btn-world-map' || btn.classList.contains('world-map-pill')) {
        this.openSheet('worldMap');
        return;
      }
      const view = btn.dataset.view;
      if (view !== 'overview' && ROOMS[view] && !this.sim.unlockedRooms.has(view)) {
        this._pendingUnlockRoomId = view;
        this.openSheet('unlockRoom', view);
        return;
      }
      this.actions.onSelectView(view);
    });

    this.el.btnWorldMap?.addEventListener('click', () => {
      this.closeRadialMenu();
      this.openSheet('worldMap');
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
      if (btn.id === 'floor-btn-world' || btn.classList.contains('floor-world-btn')) {
        this.openSheet('worldMap');
        return;
      }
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
      if (action === 'account') {
        this._accountResetArmed = false;
        this._accountDeleteArmedSlot = null;
        this.openSheet('account');
      } else if (action === 'photo') this.actions.onTakePhoto();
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

    // Minimales Ausflugs-HUD (#outing-hud)
    this.el.outingBtnHome?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onReturnHome?.();
    });
    this.el.outingBtnPhoto?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onTakePhoto?.();
    });
    this.el.outingMischiefBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onResolveOutingMischief?.();
    });
    this.el.outingCtaBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onAdvanceOutingAction?.();
    });
    this.el.outingEmoteBar?.addEventListener('click', (e) => {
      const btn = e.target?.closest?.('[data-visit-emote]');
      if (!btn) return;
      e.stopPropagation();
      btn.classList.remove('emote-pop');
      void btn.offsetWidth;
      btn.classList.add('emote-pop');
      this.actions.onTriggerVisitEmote?.(btn.dataset.visitEmote);
    });
    this.el.outingStickerBar?.addEventListener('click', (e) => {
      const btn = e.target?.closest?.('[data-visit-sticker]');
      if (!btn) return;
      e.stopPropagation();
      this.actions.onSelectGuestbookSticker?.(btn.dataset.visitSticker);
    });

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

  setOutingHudVisible(visible) {
    const show = Boolean(visible);
    if (this.el.outingHud) {
      this.el.outingHud.hidden = !show;
    }
    if (!show) {
      if (this.el.outingMischiefBanner) this.el.outingMischiefBanner.hidden = true;
      if (this.el.outingEmoteBar) this.el.outingEmoteBar.hidden = true;
      if (this.el.outingStickerBar) this.el.outingStickerBar.hidden = true;
    }
  }

  updateOutingHud(state, meta = null) {
    if (!this.el.outingHud || !state) return;
    const locIcon = meta?.location?.icon || '🥐';
    const locName = meta?.location?.name || 'Bäckerei Krümel';
    const maxSteps = Math.max(1, Number(state.maxSteps) || 3);
    const step = Math.max(0, Math.min(maxSteps, Number(state.step) || 0));
    const isDone = Boolean(state.done || step >= maxSteps);
    const isFriendVisit = Boolean(state.isFriendVisit || meta?.isFriendVisit);

    if (this.el.outingLocLabel) {
      this.el.outingLocLabel.textContent = state.locationTitle || `${locIcon} ${locName}`;
    }
    if (this.el.outingStepLabel) {
      this.el.outingStepLabel.textContent = isDone
        ? `✓ Fertig (${maxSteps}/${maxSteps})`
        : `Schritt ${Math.min(maxSteps, step + 1)}/${maxSteps}`;
    }
    if (this.el.outingStepHint) {
      this.el.outingStepHint.textContent = state.stepHint || state.stepTitle || '';
    }
    if (this.el.outingStagePill) {
      this.el.outingStagePill.classList.toggle('is-done', isDone);
    }

    // Kontextuelle Schabernack-Karte
    const mischief = state.mischief || null;
    if (this.el.outingMischiefBanner) {
      this.el.outingMischiefBanner.hidden = !mischief;
      if (mischief) {
        if (this.el.outingMischiefPet) {
          this.el.outingMischiefPet.textContent = mischief.petName || meta?.pet?.name || 'Dein Tier';
        }
        if (this.el.outingMischiefText) {
          this.el.outingMischiefText.textContent = mischief.text || 'Hatschi! Mehl auf der Nase!! 🐾☁️';
        }
        if (this.el.outingMischiefBtn) {
          this.el.outingMischiefBtn.textContent = mischief.actionLabel || '✨ Mehl abstauben! (+6 🪙)';
        }
      }
    }

    // Sicheres Emote-Rad (nur bei 3D-Freunde-Besuchen)
    if (this.el.outingEmoteBar) {
      this.el.outingEmoteBar.hidden = !isFriendVisit;
    }

    // Kindersichere Gästebuch-Sticker-Auswahl (in Besuchs-Schritt 2 vor dem Anpinnen)
    if (this.el.outingStickerBar) {
      const showStickers = isFriendVisit && step === 2 && !isDone;
      this.el.outingStickerBar.hidden = !showStickers;
      if (showStickers && !this.el.outingStickerBar.dataset.rendered) {
        this.el.outingStickerBar.innerHTML = (GUESTBOOK_STICKERS || []).map((st) => `
          <button type="button" class="outing-sticker-chip" data-visit-sticker="${escapeHtml(st.id)}" title="${escapeHtml(st.text)}">
            <span aria-hidden="true">${escapeHtml(st.icon)}</span>
            <span>${escapeHtml(st.text)}</span>
          </button>
        `).join('');
        this.el.outingStickerBar.dataset.rendered = '1';
      }
    }

    // Großer taktiler Haupt-Aktions-Button
    if (this.el.outingCtaBtn) {
      const ctaText = state.stepCta || (isDone
        ? '🎉 Mitbringsel mitnehmen & heim!'
        : '✨ Weiter');
      this.el.outingCtaBtn.textContent = ctaText;
      this.el.outingCtaBtn.classList.toggle('is-done', isDone);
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
      const lockBadge = isOpen ? '' : '<span class="rp-lock" aria-hidden="true">🔒</span>';
      const sig = `${isOpen ? 'open' : 'locked'}|${icon}|${label}`;
      if (el.dataset.pillSig !== sig) {
        el.dataset.pillSig = sig;
        el.innerHTML = `<span class="rp-icon">${icon}</span>${lockBadge}<span class="rp-label">${escapeHtml(label)}</span>`;
      }
      el.dataset.tip = isOpen ? label : `${label} (${room?.unlockCost ?? 0} 🪙)`;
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

  getHouseLevelUnlockSummary(lvl) {
    const level = Math.max(1, Number(lvl) || 1);
    const def = Array.isArray(HOUSE_LEVELS) ? HOUSE_LEVELS.find((h) => h.level === level) : null;
    const worldExtras = {
      2: '✂️ Pfoten-Salon auf der Weltkarte',
      3: '🌲 Flüsterwald auf der Weltkarte',
      4: '🪵 Waldhaus & 🏖️ Sonnen-Strand',
      5: '🌊 Küsten-Villa am Meer'
    };
    const parts = [];
    if (def?.rewardHint) parts.push(def.rewardHint);
    if (worldExtras[level]) parts.push(`Neu: ${worldExtras[level]}`);
    const hasWorldUnlock = Boolean(worldExtras[level]);
    return {
      subtitle: parts.length
        ? parts.join(' · ')
        : 'Neue Möbel, Accessoires & Abenteuer warten auf dich.',
      whereHint: hasWorldUnlock
        ? '📍 Entdecken in: 🗺️ Weltkarte · 🛋️ Einrichten · 🏆 Fortschritt'
        : '📍 Entdecken in: 🏆 Fortschritt (Stern oben) · 🛋️ Einrichten',
      primaryLabel: hasWorldUnlock ? '🗺️ Neuheiten auf Weltkarte!' : '🏆 Neuheiten ansehen!',
      primarySheet: hasWorldUnlock ? 'worldMap' : 'progress'
    };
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
      whereHint: opts.whereHint ? String(opts.whereHint) : '',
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
          ${item.whereHint ? `<div class="celeb-where-hint">${formatWithCoins(item.whereHint)}</div>` : ''}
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
        const unlockInfo = this.getHouseLevelUnlockSummary(curLvl);
        this.showCelebrationReveal({
          eyebrow: '🌟 Neue Haus-Stufe!',
          icon: p.icon || '🌟',
          title: `Haus-Stufe ${curLvl}: ${p.title}!`,
          subtitle: unlockInfo.subtitle,
          rewardPill: p.nextMilestone?.title
            ? `🎯 Nächstes Ziel: ${p.nextMilestone.title}`
            : `⭐ Stufe ${prevLvl} → Stufe ${curLvl}`,
          whereHint: unlockInfo.whereHint,
          accent: 'gold',
          primaryLabel: unlockInfo.primaryLabel,
          onPrimary: () => this.openSheet(unlockInfo.primarySheet),
          secondaryLabel: '✨ Weiter spielen',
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
      // Während des Versteckspiels keine verräterische Sprechblase oder Action-Pille direkt über dem Tier zeigen!
      if (pet.state === 'hiding') continue;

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

Object.assign(HudController.prototype, hudSheetMethods);
