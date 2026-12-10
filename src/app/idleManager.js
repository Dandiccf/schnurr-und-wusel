// Schlummer-Pause & Tab-Wechsel-Schutz: Verhindert passives Auto-Playing & Münz-Farming ohne aktive Spieler-Interaktion

export function createIdleManager({
  idlePauseMs = 180_000,
  tabReturnPauseMs = 30_000,
  overlayEl = document.getElementById('idle-pause-overlay'),
  titleEl = document.getElementById('idle-pause-title'),
  descEl = document.getElementById('idle-pause-desc'),
  resumeBtn = document.getElementById('idle-pause-resume'),
  isIntroOpen = () => false,
  onEnterPause = () => {},
  onResume = () => {},
  onTabHidden = () => {},
  onTabVisibleSeamless = () => {}
} = {}) {
  let lastInteractionAt = performance.now();
  let lastMoveInteractionAt = lastInteractionAt;
  let idlePaused = false;
  let tabHiddenPaused = Boolean(typeof document !== 'undefined' && document.hidden);
  let tabHiddenAt = tabHiddenPaused ? performance.now() : 0;

  function markUserInteraction(fromMove = false) {
    if (idlePaused || tabHiddenPaused) return;
    const now = performance.now();
    if (fromMove && now - lastMoveInteractionAt < 350) return;
    if (fromMove) lastMoveInteractionAt = now;
    lastInteractionAt = now;
  }

  function enterPause(reason = 'idle') {
    if (idlePaused) return;
    idlePaused = true;
    onEnterPause(reason);

    if (titleEl && descEl) {
      if (reason === 'manual') {
        titleEl.textContent = 'Spiel pausiert';
        descEl.textContent =
          'Deine Tiere ruhen sich kurz aus – Bedürfnisse, Zeit und Münzen bleiben sicher stehen.';
      } else if (reason === 'tab') {
        titleEl.textContent = 'Willkommen zurück!';
        descEl.textContent =
          'Während du kurz weg warst, hat das Haus pausiert – es sind keine Bedürfnisse verfallen.';
      } else {
        titleEl.textContent = 'Kurze Schlummer-Pause';
        descEl.textContent =
          'Deine Tiere machen ein gemütliches Nickerchen, bis du wieder da bist – Bedürfnisse und Münzen bleiben sicher stehen.';
      }
    }
    if (overlayEl) {
      overlayEl.hidden = false;
    }
  }

  function resume() {
    const wasPaused = idlePaused || tabHiddenPaused;
    idlePaused = false;
    tabHiddenPaused = false;
    tabHiddenAt = 0;
    const now = performance.now();
    lastInteractionAt = now;
    lastMoveInteractionAt = now;
    if (overlayEl) {
      overlayEl.hidden = true;
    }
    onResume(wasPaused, now);
  }

  function shouldSkipFrame(now = performance.now()) {
    if (idlePaused || tabHiddenPaused) return true;
    if (!isIntroOpen() && now - lastInteractionAt >= idlePauseMs) {
      enterPause('idle');
      return true;
    }
    return false;
  }

  resumeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    resume();
  });
  overlayEl?.addEventListener('click', (e) => {
    if (e.target === overlayEl) {
      resume();
    }
  });

  // Jede echte Aktivität (auch bloßes Schauen/Wischen/Mausbewegen/Zoomen) hält das Spiel wach!
  window.addEventListener('pointerdown', () => markUserInteraction(false), { passive: true, capture: true });
  window.addEventListener('pointermove', () => markUserInteraction(true), { passive: true, capture: true });
  window.addEventListener('wheel', () => markUserInteraction(false), { passive: true, capture: true });
  window.addEventListener('touchstart', () => markUserInteraction(false), { passive: true, capture: true });
  window.addEventListener('touchmove', () => markUserInteraction(true), { passive: true, capture: true });
  window.addEventListener('click', () => markUserInteraction(false), { passive: true, capture: true });

  window.addEventListener('keydown', (e) => {
    if (idlePaused) {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        resume();
      }
      return;
    }
    markUserInteraction(false);
    const tag = (e.target?.tagName || '').toLowerCase();
    if (
      (e.key === 'p' || e.key === 'P') &&
      tag !== 'input' &&
      tag !== 'textarea' &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey
    ) {
      if (!isIntroOpen()) {
        e.preventDefault();
        enterPause('manual');
      }
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      tabHiddenPaused = true;
      tabHiddenAt = performance.now();
      onTabHidden();
    } else {
      const awayMs = tabHiddenAt > 0 ? performance.now() - tabHiddenAt : 0;
      tabHiddenPaused = false;
      tabHiddenAt = 0;
      const now = performance.now();
      if (!isIntroOpen() && (idlePaused || awayMs >= tabReturnPauseMs)) {
        enterPause('tab');
      } else if (!idlePaused) {
        lastInteractionAt = now;
        lastMoveInteractionAt = now;
        onTabVisibleSeamless(now);
      }
    }
  });

  const api = {
    enterPause,
    resume,
    shouldSkipFrame,
    isPaused: () => Boolean(idlePaused || tabHiddenPaused),
    getIdleMs: () => Math.max(0, Math.round(performance.now() - lastInteractionAt)),
    getIdleThresholdMs: () => idlePauseMs
  };

  if (typeof window !== 'undefined') {
    window.__petIdleControl = {
      enterPause: (reason = 'idle') => api.enterPause(reason),
      resume: () => api.resume(),
      isPaused: () => api.isPaused(),
      getIdleMs: () => api.getIdleMs(),
      getIdleThresholdMs: () => api.getIdleThresholdMs()
    };
  }

  return api;
}
