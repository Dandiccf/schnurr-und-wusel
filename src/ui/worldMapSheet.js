// Unified v16 „🗺️ Weltkarte“-Sheet: Begleit-Tier-Auswahl, Orte & Ausflüge sowie Souvenir-Korb

import { WORLD_LOCATIONS, DIY_RECIPES, SOUVENIRS } from '../data/catalog.js?v=30';
import {
  createPetAvatarSvg,
  escapeHtml,
  getPetAccessoryMeta,
  getHouseProgressData
} from './hudViewModels.js?v=30';

const SOUVENIR_CATALOG_MAP = new Map((SOUVENIRS || []).map((s) => [s.id, s]));

export function renderWorldMapSheet(hud, bodyEl) {
  if (!hud || !bodyEl) return;
  const sim = hud.sim;
  const pets = Array.isArray(sim?.pets) ? sim.pets : [];

  // Ausgewähltes Begleit-Tier robust ermitteln & merken
  let selectedPetId = hud._selectedOutingPetId || hud.selectedPetId || pets[0]?.id || null;
  if (selectedPetId && !pets.some((p) => p.id === selectedPetId)) {
    selectedPetId = pets[0]?.id || null;
  }
  hud._selectedOutingPetId = selectedPetId;
  const selectedPet = pets.find((p) => p.id === selectedPetId) || pets[0] || null;

  const houseLevel = getHouseProgressData(sim).level || 1;
  const ownedSouvenirs = typeof sim?.getOwnedSouvenirs === 'function' ? sim.getOwnedSouvenirs() : [];
  const totalOutings = Math.max(0, Math.floor(sim?.outingStats?.totalOutings || 0));

  // Abschnitt 1: Wer kommt heute mit?
  const petPickerHtml = pets.length
    ? `
      <section class="wm-section wm-pet-card" aria-label="Begleit-Tier wählen">
        <div class="wm-section-head">
          <h3 class="wm-section-title">🐾 Wer kommt heute mit?</h3>
          ${selectedPet ? `<span class="wm-selected-pill">✨ ${escapeHtml(selectedPet.name)} ist bereit!</span>` : ''}
        </div>
        <div class="wm-pet-picker" role="radiogroup" aria-label="Tier für den Ausflug auswählen">
          ${pets.map((pet) => {
            const isSelected = pet.id === selectedPetId;
            const accMeta = getPetAccessoryMeta(pet.accessory);
            const fav = typeof sim?.getPetFavoriteOuting === 'function' ? sim.getPetFavoriteOuting(pet) : null;
            return `
              <button
                type="button"
                role="radio"
                aria-checked="${isSelected ? 'true' : 'false'}"
                class="wm-pet-option${isSelected ? ' selected' : ''}"
                data-wm-pet="${escapeHtml(pet.id)}"
                title="${escapeHtml(pet.name)} mitnehmen${fav ? ` (Liebt ${fav.label})` : ''}"
              >
                <span class="wm-pet-avatar" style="border-color:${escapeHtml(pet.coat || '#e5cba4')}">
                  ${createPetAvatarSvg(pet)}
                  ${accMeta ? `<span class="wm-pet-acc" aria-hidden="true">${escapeHtml(accMeta.icon)}</span>` : ''}
                  ${isSelected ? '<span class="wm-pet-check" aria-hidden="true">✓</span>' : ''}
                </span>
                <span class="wm-pet-name">${escapeHtml(pet.name)}</span>
                ${fav ? `<span class="wm-pet-fav">♥ ${escapeHtml(fav.icon)}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </section>
    `
    : '';

  // Abschnitt 2: Orte & Ausflüge
  const locations = Array.isArray(WORLD_LOCATIONS) ? WORLD_LOCATIONS : [];
  const locationsHtml = `
    <section class="wm-section" aria-label="Orte und Ausflüge">
      <div class="wm-section-head">
        <h3 class="wm-section-title">🗺️ Orte &amp; Ausflüge</h3>
        ${totalOutings > 0 ? `<span class="wm-count-pill">🥐 ${totalOutings} ${totalOutings === 1 ? 'Ausflug' : 'Ausflüge'}</span>` : ''}
      </div>
      <div class="wm-locations-grid">
        ${locations.map((loc) => {
          const isHome = loc.id === 'home';
          const isPlayableOuting = Boolean(loc.playable && loc.kind === 'outing');
          const minLvl = Number.isFinite(loc.minHouseLevel) ? loc.minHouseLevel : 1;
          const levelLocked = isPlayableOuting && houseLevel < minLvl;

          if (isPlayableOuting) {
            return `
              <article class="wm-loc-card is-playable" style="--wm-accent:${escapeHtml(loc.accent || '#df8c3a')}">
                <div class="wm-loc-top">
                  <span class="wm-loc-icon" aria-hidden="true">${escapeHtml(loc.icon || '🥐')}</span>
                  <div class="wm-loc-meta">
                    <h4 class="wm-loc-name">${escapeHtml(loc.name)}</h4>
                    ${loc.rewardHint ? `<span class="wm-reward-pill">${escapeHtml(loc.rewardHint)}</span>` : ''}
                  </div>
                </div>
                <p class="wm-loc-desc">${escapeHtml(loc.subtitle || '')}</p>
                <div class="wm-loc-foot">
                  ${levelLocked
                    ? `<span class="wm-badge is-soon">🔒 Ab Hausstufe ${minLvl}</span>`
                    : `<button type="button" class="sheet-btn btn-gold full wm-start-btn" data-wm-start="${escapeHtml(loc.id)}" ${!selectedPet ? 'disabled' : ''}>
                        ${escapeHtml(loc.icon || '🥐')} Los geht's!
                      </button>`}
                </div>
              </article>
            `;
          }

          if (isHome) {
            return `
              <article class="wm-loc-card is-home" style="--wm-accent:${escapeHtml(loc.accent || '#e59a3c')}">
                <div class="wm-loc-top">
                  <span class="wm-loc-icon" aria-hidden="true">${escapeHtml(loc.icon || '🏡')}</span>
                  <div class="wm-loc-meta">
                    <h4 class="wm-loc-name">${escapeHtml(loc.name)}</h4>
                    <span class="wm-badge is-here">✓ Hier bist du gerade</span>
                  </div>
                </div>
                <p class="wm-loc-desc">${escapeHtml(loc.subtitle || '')}</p>
              </article>
            `;
          }

          return `
            <article class="wm-loc-card is-coming" aria-label="${escapeHtml(loc.name)} – Bald entdecken">
              <div class="wm-loc-top">
                <span class="wm-loc-icon" aria-hidden="true">${escapeHtml(loc.icon || '✨')}</span>
                <div class="wm-loc-meta">
                  <h4 class="wm-loc-name">${escapeHtml(loc.name)}</h4>
                  <span class="wm-badge is-soon">✨ Bald entdecken</span>
                </div>
              </div>
              <p class="wm-loc-desc">${escapeHtml((loc.subtitle || '').replace(/\s*\(Phase\s*\d+\)\s*/gi, '').trim())}</p>
            </article>
          `;
        }).join('')}
      </div>
    </section>
  `;

  // Abschnitt 3: Deine Mitbringsel (nur sichtbar wenn mindestens 1 Souvenir vorhanden)
  const souvenirsHtml = ownedSouvenirs.length
    ? `
      <section class="wm-section wm-souvenirs-card" aria-label="Deine Mitbringsel">
        <div class="wm-section-head">
          <h3 class="wm-section-title">🎁 Deine Mitbringsel</h3>
        </div>
        <div class="wm-souvenirs-list">
          ${ownedSouvenirs.map((s) => `
            <div class="wm-souvenir-row">
              <div class="wm-souvenir-info">
                <span class="wm-souvenir-icon" aria-hidden="true">${escapeHtml(s.icon || '🥐')}</span>
                <div class="wm-souvenir-copy">
                  <strong class="wm-souvenir-name">${escapeHtml(s.name)} <span class="wm-souvenir-qty">· ×${s.count}</span></strong>
                  <span class="wm-souvenir-desc">${escapeHtml(s.desc || '')}</span>
                </div>
              </div>
              <button type="button" class="sheet-btn btn-sage wm-use-souvenir-btn" data-wm-souvenir="${escapeHtml(s.id)}">
                🐾 Daheim verteilen
              </button>
            </div>
          `).join('')}
        </div>
      </section>
    `
    : '';

  // Abschnitt 4: Mini-Bastel-Ecke (DIY-Deko aus Ausflugs-Souvenirs)
  const recipes = Array.isArray(DIY_RECIPES) ? DIY_RECIPES : [];
  const coinsNow = Math.floor(sim?.coins || 0);
  const diyHtml = recipes.length
    ? `
      <section class="wm-section wm-diy-card" aria-label="Mini-Bastel-Ecke">
        <div class="wm-section-head">
          <h3 class="wm-section-title">🎨 Mini-Bastel-Ecke</h3>
          <span class="wm-count-pill">Souvenir → 3D-Deko</span>
        </div>
        <div class="wm-diy-grid">
          ${recipes.map((r) => {
            const reqSouvenir = SOUVENIR_CATALOG_MAP.get(r.souvenirId);
            const haveSouvenir = typeof sim?.getSouvenirCount === 'function' ? sim.getSouvenirCount(r.souvenirId) : 0;
            const needSouvenir = r.souvenirCount || 1;
            const costCoins = r.coins || 0;
            const storedCount = typeof sim?.getStoredFurnitureCount === 'function' ? sim.getStoredFurnitureCount(r.itemId) : 0;
            const canCraft = haveSouvenir >= needSouvenir && coinsNow >= costCoins;
            return `
              <article class="wm-diy-item${canCraft ? ' is-ready' : ''}">
                <div class="wm-diy-top">
                  <span class="wm-diy-icon" aria-hidden="true">${escapeHtml(r.icon || '🎨')}</span>
                  <div class="wm-diy-meta">
                    <strong class="wm-diy-name">${escapeHtml(r.name)}</strong>
                    <span class="wm-diy-req">
                      ${escapeHtml(reqSouvenir?.icon || '🎁')} ${haveSouvenir}/${needSouvenir} ${escapeHtml(reqSouvenir?.name || 'Souvenir')} · ${costCoins} 🪙
                    </span>
                  </div>
                </div>
                <p class="wm-diy-desc">${escapeHtml(r.desc || '')}</p>
                <div class="wm-diy-actions">
                  ${canCraft
                    ? `<button type="button" class="sheet-btn btn-gold full wm-craft-btn" data-wm-craft="${escapeHtml(r.id)}">🎨 Jetzt basteln!</button>`
                    : (storedCount > 0
                      ? `<button type="button" class="sheet-btn btn-sage full wm-place-diy-btn" data-wm-place="${escapeHtml(r.itemId)}">📦 Im Lager (${storedCount}) · Aufstellen</button>`
                      : `<span class="wm-badge is-soon">${haveSouvenir < needSouvenir ? `Hole ${escapeHtml(reqSouvenir?.icon || '🎁')} beim Ausflug` : `Noch ${costCoins - coinsNow} 🪙`}</span>`)}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `
    : '';

  bodyEl.innerHTML = `
    <div class="wm-sheet">
      ${petPickerHtml}
      ${locationsHtml}
      ${souvenirsHtml}
      ${diyHtml}
    </div>
  `;

  // Events binden
  bodyEl.querySelectorAll('[data-wm-pet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextPetId = btn.dataset.wmPet;
      if (!nextPetId) return;
      hud._selectedOutingPetId = nextPetId;
      hud.selectedPetId = nextPetId;
      renderWorldMapSheet(hud, bodyEl);
    });
  });

  bodyEl.querySelectorAll('[data-wm-start]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const locId = btn.dataset.wmStart;
      if (!locId) return;
      const petId = hud._selectedOutingPetId || hud.selectedPetId || sim.pets?.[0]?.id || null;
      hud.actions?.onStartOuting?.(locId, petId);
    });
  });

  bodyEl.querySelectorAll('[data-wm-souvenir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const souvenirId = btn.dataset.wmSouvenir;
      if (!souvenirId) return;
      hud.actions?.onUseSouvenir?.(souvenirId);
    });
  });

  bodyEl.querySelectorAll('[data-wm-craft]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const recipeId = btn.dataset.wmCraft;
      if (!recipeId) return;
      hud.actions?.onCraftDiy?.(recipeId);
    });
  });

  bodyEl.querySelectorAll('[data-wm-place]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.wmPlace;
      if (!itemId) return;
      hud.closeSheet?.();
      hud.actions?.onStartPlace?.(itemId);
    });
  });
}
