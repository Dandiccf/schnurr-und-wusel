// Schlanke, visuelle „👤 Mein Konto & Spielstände“-Karte
// Hausname bearbeiten, Spielstand-Übersicht, 3 lokale Slots, JSON-Backup (Mac ↔ iPad) & sicherer 2-Stufen-Neustart

import {
  createPetAvatarSvg,
  escapeHtml,
  getHouseProgressData,
  getStickerProgressData
} from './hudViewModels.js?v=36';

function formatSavedTime(ts) {
  if (!ts || !Number.isFinite(ts)) return '';
  try {
    const d = new Date(ts);
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) +
      ' · ' +
      d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function renderAccountSheet(hud, bodyEl) {
  if (!hud || !bodyEl) return;
  const sim = hud.sim;
  const activeSlot = typeof sim?.getActiveSaveSlot === 'function' ? sim.getActiveSaveSlot() : 1;
  const slots = typeof sim?.getSaveSlotsSummary === 'function' ? sim.getSaveSlotsSummary() : [];
  const houseName = sim?.houseProfile?.houseName || 'Mein Pfoten-Haus';
  const houseCode = sim?.houseProfile?.houseCode || 'PFOTE-1000';
  const houseProg = getHouseProgressData(sim);
  const stickerProg = getStickerProgressData(sim);
  const petCount = Array.isArray(sim?.pets) ? sim.pets.length : 0;
  const houseCount = sim?.unlockedHouses instanceof Set ? sim.unlockedHouses.size : 1;
  const roomCount = sim?.unlockedRooms instanceof Set ? sim.unlockedRooms.size : 1;
  const resetArmed = Boolean(hud._accountResetArmed);
  const deleteArmedSlot = hud._accountDeleteArmedSlot || null;

  bodyEl.innerHTML = `
    <div class="acc-sheet">
      <!-- 1. Mein Haus-Profil -->
      <section class="detail-flat-card acc-profile-card" aria-label="Mein Haus-Profil">
        <div class="dfc-head">
          <h4>🏡 Mein Haus-Profil</h4>
          <span class="wm-code-pill" title="Dein eigener Pfoten-Haus-Code">🔑 ${escapeHtml(houseCode)}</span>
        </div>

        <div class="acc-name-row">
          <input
            type="text"
            id="acc-house-name-input"
            class="acc-name-input"
            value="${escapeHtml(houseName)}"
            placeholder="Mein Pfoten-Haus"
            maxlength="28"
            aria-label="Name deines Hauses"
          />
          <button type="button" class="sheet-btn btn-gold acc-save-name-btn" id="btn-acc-save-name">
            ✓ Speichern
          </button>
          <button type="button" class="sheet-btn btn-sage acc-share-code-btn" id="btn-acc-copy-code" title="Deinen Freunde-Haus-Code kopieren">
            📋 Code
          </button>
        </div>

        <div class="acc-stats-grid" aria-label="Dein Fortschritt">
          <div class="acc-stat-tile">
            <span class="acc-stat-icon" aria-hidden="true">⭐</span>
            <strong class="acc-stat-val">St. ${houseProg.level || 1}</strong>
            <span class="acc-stat-lbl">Haus</span>
          </div>
          <div class="acc-stat-tile">
            <span class="acc-stat-icon" aria-hidden="true">🐾</span>
            <strong class="acc-stat-val">${petCount}</strong>
            <span class="acc-stat-lbl">Tiere</span>
          </div>
          <div class="acc-stat-tile">
            <span class="acc-stat-icon" aria-hidden="true">🏡</span>
            <strong class="acc-stat-val">${houseCount}/3</strong>
            <span class="acc-stat-lbl">Häuser</span>
          </div>
          <div class="acc-stat-tile">
            <span class="acc-stat-icon" aria-hidden="true">🚪</span>
            <strong class="acc-stat-val">${roomCount}/6</strong>
            <span class="acc-stat-lbl">Räume</span>
          </div>
          <div class="acc-stat-tile">
            <span class="acc-stat-icon" aria-hidden="true">🏅</span>
            <strong class="acc-stat-val">${stickerProg.unlockedCount}/${stickerProg.totalCount}</strong>
            <span class="acc-stat-lbl">Sticker</span>
          </div>
        </div>
      </section>

      <!-- 2. 3 Lokale Spielstände (Slots) -->
      <section class="detail-flat-card acc-slots-card" aria-label="Spielstände wechseln">
        <div class="dfc-head">
          <h4>📂 Spielstände (3 Plätze)</h4>
          <span class="dfc-pill good">Platz ${activeSlot} aktiv</span>
        </div>

        <div class="acc-slots-list">
          ${slots.map((s) => {
            const isDeleteArmed = deleteArmedSlot === s.slot;
            const avatarsHtml = s.petPreviews.length
              ? `<div class="acc-slot-avatars" aria-hidden="true">${s.petPreviews.map((p) => `
                  <span class="acc-slot-avatar" style="border-color:${escapeHtml(p.coat || '#e5cba4')}" title="${escapeHtml(p.name)}">${createPetAvatarSvg(p)}</span>
                `).join('')}</div>`
              : `<span class="acc-slot-empty-icon" aria-hidden="true">${escapeHtml(s.houseIcon || '✨')}</span>`;

            return `
              <article class="acc-slot-row${s.isActive ? ' is-active' : ''}${s.isEmpty ? ' is-empty' : ''}">
                <div class="acc-slot-left">
                  ${avatarsHtml}
                  <div class="acc-slot-info">
                    <div class="acc-slot-title-line">
                      <span class="acc-slot-num">Platz ${s.slot}</span>
                      <strong class="acc-slot-name">${escapeHtml(s.isEmpty ? 'Freier Spielstand' : s.houseName)}</strong>
                    </div>
                    <div class="acc-slot-chips">
                      ${s.isEmpty
                        ? '<span class="acc-slot-chip">✨ Bereit für neuen Einzug</span>'
                        : `
                          <span class="acc-slot-chip">${escapeHtml(s.houseIcon)} ${escapeHtml(s.houseShortName)}</span>
                          <span class="acc-slot-chip">🐾 ${s.petCount}</span>
                          <span class="acc-slot-chip">🪙 ${s.coins}</span>
                          ${!s.isActive && s.savedAt ? `<span class="acc-slot-chip soft">${escapeHtml(formatSavedTime(s.savedAt))}</span>` : ''}
                        `}
                    </div>
                  </div>
                </div>
                <div class="acc-slot-actions">
                  ${s.isActive
                    ? '<span class="dfc-pill good">✓ Aktiv</span>'
                    : (isDeleteArmed
                      ? `
                        <button type="button" class="sheet-btn btn-soft acc-slot-btn" data-acc-cancel-delete="1">Abbrechen</button>
                        <button type="button" class="sheet-btn btn-coral acc-slot-btn" data-acc-confirm-delete="${s.slot}">🗑️ Löschen</button>
                      `
                      : `
                        <button type="button" class="sheet-btn ${s.isEmpty ? 'btn-sage' : 'btn-gold'} acc-slot-btn" data-acc-switch-slot="${s.slot}">
                          ${s.isEmpty ? '➕ Starten' : '▶ Laden'}
                        </button>
                        ${!s.isEmpty ? `<button type="button" class="sheet-btn btn-soft acc-slot-del-btn" data-acc-arm-delete="${s.slot}" title="Platz ${s.slot} löschen" aria-label="Platz ${s.slot} löschen">🗑️</button>` : ''}
                      `)}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>

      <!-- 3. Backup & Gerät wechseln (Mac ↔ iPad) -->
      <section class="detail-flat-card acc-backup-card" aria-label="Backup speichern und laden">
        <div class="dfc-head">
          <h4>📲 Backup · Mac ↔ iPad</h4>
          <span class="dfc-pill warm">Platz ${activeSlot}</span>
        </div>

        <div class="acc-backup-actions">
          <button type="button" class="sheet-btn btn-sage" id="btn-acc-export-backup">
            ⬇️ Backup speichern (.json)
          </button>
          <button type="button" class="sheet-btn btn-gold" id="btn-acc-import-backup">
            ⬆️ Backup laden
          </button>
          <input type="file" id="acc-backup-file-input" accept=".json,application/json" hidden />
        </div>
      </section>

      <!-- 4. Sicherer 2-Stufen-Neustart für den aktuellen Platz -->
      <section class="detail-flat-card acc-reset-card" aria-label="Neues Spiel starten">
        <div class="dfc-head">
          <h4>🔄 Neu anfangen (Platz ${activeSlot})</h4>
          <span class="dfc-pill soft">Nur Platz ${activeSlot}</span>
        </div>

        ${resetArmed
          ? `
            <div class="acc-reset-confirm">
              <strong class="acc-reset-warn">⚠️ Platz ${activeSlot} („${escapeHtml(houseName)}“) wirklich zurücksetzen?</strong>
              <div class="acc-reset-btns">
                <button type="button" class="sheet-btn btn-soft" id="btn-acc-reset-cancel">Abbrechen</button>
                <button type="button" class="sheet-btn btn-coral" id="btn-acc-reset-confirm">✨ Ja, neu einziehen!</button>
              </div>
            </div>
          `
          : `
            <button type="button" class="sheet-btn btn-coral-soft full" id="btn-acc-reset-arm">
              ✨ Neues Spiel auf Platz ${activeSlot} starten
            </button>
          `}
      </section>
    </div>
  `;

  // 1) Hausname speichern
  const saveHouseName = () => {
    const input = bodyEl.querySelector('#acc-house-name-input');
    const val = (input?.value || '').trim();
    hud.actions?.onSetHouseName?.(val);
    renderAccountSheet(hud, bodyEl);
  };
  bodyEl.querySelector('#btn-acc-save-name')?.addEventListener('click', saveHouseName);
  bodyEl.querySelector('#acc-house-name-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveHouseName();
    }
  });
  bodyEl.querySelector('#btn-acc-copy-code')?.addEventListener('click', () => {
    hud.actions?.onCopyHouseCode?.();
  });

  // 2) Spielstand-Slots wechseln / löschen
  bodyEl.querySelectorAll('[data-acc-switch-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.accSwitchSlot);
      if (!slot) return;
      hud._accountResetArmed = false;
      hud._accountDeleteArmedSlot = null;
      hud.actions?.onSwitchSaveSlot?.(slot);
    });
  });
  bodyEl.querySelectorAll('[data-acc-arm-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hud._accountDeleteArmedSlot = Number(btn.dataset.accArmDelete) || null;
      renderAccountSheet(hud, bodyEl);
    });
  });
  bodyEl.querySelectorAll('[data-acc-cancel-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hud._accountDeleteArmedSlot = null;
      renderAccountSheet(hud, bodyEl);
    });
  });
  bodyEl.querySelectorAll('[data-acc-confirm-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.accConfirmDelete);
      hud._accountDeleteArmedSlot = null;
      if (!slot) return;
      hud.actions?.onDeleteSaveSlot?.(slot);
      renderAccountSheet(hud, bodyEl);
    });
  });

  // 3) Backup exportieren & importieren
  bodyEl.querySelector('#btn-acc-export-backup')?.addEventListener('click', () => {
    hud.actions?.onExportSaveBackup?.();
  });
  const fileInput = bodyEl.querySelector('#acc-backup-file-input');
  bodyEl.querySelector('#btn-acc-import-backup')?.addEventListener('click', () => {
    fileInput?.click();
  });
  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const ok = hud.actions?.onImportSaveBackup?.(text);
      if (ok && hud.activeModal === 'account') {
        renderAccountSheet(hud, bodyEl);
      }
    };
    reader.onerror = () => {
      hud.toast?.('❌ Backup-Datei konnte nicht gelesen werden.');
    };
    reader.readAsText(file);
    fileInput.value = '';
  });

  // 4) Sicherer 2-Stufen-Neustart
  bodyEl.querySelector('#btn-acc-reset-arm')?.addEventListener('click', () => {
    hud._accountResetArmed = true;
    renderAccountSheet(hud, bodyEl);
  });
  bodyEl.querySelector('#btn-acc-reset-cancel')?.addEventListener('click', () => {
    hud._accountResetArmed = false;
    renderAccountSheet(hud, bodyEl);
  });
  bodyEl.querySelector('#btn-acc-reset-confirm')?.addEventListener('click', () => {
    hud._accountResetArmed = false;
    hud.actions?.onResetFreshStory?.();
  });
}
