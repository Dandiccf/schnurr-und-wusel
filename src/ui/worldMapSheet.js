// Unified v16 „🗺️ Weltkarte“-Sheet: Begleit-Tier-Auswahl, illustrierte Orts-Postkarten, Mitbringsel & Bastel-Ecke

import { WORLD_LOCATIONS, DIY_RECIPES, SOUVENIRS } from '../data/catalog.js?v=38';
import {
  createPetAvatarSvg,
  escapeHtml,
  getPetAccessoryMeta,
  getHouseProgressData
} from './hudViewModels.js?v=38';
import {
  getWorldLocationArtSvg,
  getDiyRecipeArtSvg,
  renderMasterPathHtml
} from './cardArt.js?v=38';

const SOUVENIR_CATALOG_MAP = new Map((SOUVENIRS || []).map((s) => [s.id, s]));

const COMPACT_LOCATION_PILLS = {
  home: '🏡 3 Etagen · 🌿',
  bakery: '24–38 🪙 · 🥐',
  salon: '28–48 🪙 · 🫧',
  forest: '30–50 🪙 · 🌲',
  beach: '30–50 🪙 · 🐚',
  forestCabin: '+2 🛋️ · 🔥 Kamin',
  coastalVilla: '+3 🛋️ · 🗼 Meerblick',
  visitFriend: '26–44 🪙 · 💕 Freunde'
};

function getCompactLocationPill(loc) {
  if (!loc) return '';
  if (COMPACT_LOCATION_PILLS[loc.id]) return COMPACT_LOCATION_PILLS[loc.id];
  return loc.rewardHint || '';
}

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
  const coinsNow = Math.floor(sim?.coins || 0);
  const ownedSouvenirs = typeof sim?.getOwnedSouvenirs === 'function' ? sim.getOwnedSouvenirs() : [];
  const totalOutings = Math.max(0, Math.floor(sim?.outingStats?.totalOutings || 0));
  const houseList = typeof sim?.getHouseList === 'function' ? sim.getHouseList() : [];
  const houseStateMap = new Map(houseList.map((h) => [h.id, h]));

  // Abschnitt 1: Begleit-Tier-Auswahl
  const petPickerHtml = pets.length
    ? `
      <section class="wm-section wm-pet-card" aria-label="Begleit-Tier wählen">
        <div class="wm-section-head">
          <h3 class="wm-section-title">🐾 Wer kommt mit?</h3>
          ${selectedPet ? `<span class="wm-selected-pill">✨ ${escapeHtml(selectedPet.name)}</span>` : ''}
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
                title="${escapeHtml(pet.name)}${fav ? ` · ♥ ${fav.label}` : ''}"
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

  // Abschnitt 2: Illustrierte Orts-Postkarten
  const locations = Array.isArray(WORLD_LOCATIONS) ? WORLD_LOCATIONS : [];
  const locationsHtml = `
    <section class="wm-section" aria-label="Orte und Ausflüge">
      <div class="wm-section-head">
        <h3 class="wm-section-title">🗺️ Orte &amp; Ausflüge</h3>
        ${totalOutings > 0 ? `<span class="wm-count-pill">🥐 ${totalOutings}</span>` : ''}
      </div>
      <div class="wm-locations-grid">
        ${locations.map((loc) => {
          const isPlayableHouse = Boolean(loc.playable && loc.kind === 'house');
          const isPlayableOuting = Boolean(loc.playable && loc.kind === 'outing');
          const minLvl = Number.isFinite(loc.minHouseLevel) ? loc.minHouseLevel : 1;
          const levelLocked = (isPlayableOuting || isPlayableHouse) && houseLevel < minLvl;
          const artSvg = getWorldLocationArtSvg(loc.id);
          const pillText = getCompactLocationPill(loc);

          if (isPlayableHouse) {
            const hInfo = houseStateMap.get(loc.id);
            const isCurrent = hInfo ? Boolean(hInfo.isCurrent) : (sim?.currentHouseId || 'home') === loc.id;
            const isUnlocked = hInfo ? Boolean(hInfo.unlocked) : (loc.id === 'home' || Boolean(sim?.unlockedHouses?.has?.(loc.id)));
            const cost = Number.isFinite(loc.unlockCost) ? loc.unlockCost : (hInfo?.unlockCost || 0);
            const canAfford = coinsNow >= cost;
            return `
              <article class="wm-loc-card wm-loc-visual ${isCurrent ? 'is-home' : 'is-playable'}" style="--wm-accent:${escapeHtml(loc.accent || '#8c6239')}" title="${escapeHtml(loc.subtitle || loc.name)}">
                <div class="wm-art-banner" aria-hidden="true">
                  ${artSvg}
                  ${isCurrent ? '<span class="wm-art-chip is-here">✓ Hier</span>' : ''}
                </div>
                <div class="wm-loc-body">
                  <div class="wm-loc-meta">
                    <h4 class="wm-loc-name">${escapeHtml(loc.icon || '🏡')} ${escapeHtml(loc.shortName || loc.name)}</h4>
                    ${isCurrent
                      ? '<span class="wm-badge is-here">✓ Zuhause</span>'
                      : (pillText ? `<span class="wm-reward-pill">${escapeHtml(pillText)}</span>` : '<span class="wm-badge is-here">🏡 Bereit</span>')}
                  </div>
                  ${isCurrent ? '' : `
                    <div class="wm-loc-foot">
                      ${isUnlocked
                        ? `<button type="button" class="sheet-btn btn-sage full wm-switch-house-btn" data-wm-switch-house="${escapeHtml(loc.id)}">${escapeHtml(loc.icon || '🏡')} Wechseln</button>`
                        : (levelLocked
                          ? `<span class="wm-badge is-soon">🔒 St. ${minLvl}</span>`
                          : (canAfford
                            ? `<button type="button" class="sheet-btn btn-gold full wm-unlock-house-btn" data-wm-unlock-house="${escapeHtml(loc.id)}">🚚 ${cost} 🪙</button>`
                            : `<span class="wm-badge is-soon">🔒 ${cost} 🪙</span>`))}
                    </div>
                  `}
                </div>
              </article>
            `;
          }

          if (isPlayableOuting) {
            return `
              <article class="wm-loc-card wm-loc-visual is-playable${levelLocked ? ' is-locked' : ''}" style="--wm-accent:${escapeHtml(loc.accent || '#df8c3a')}" title="${escapeHtml(loc.subtitle || loc.name)}">
                <div class="wm-art-banner" aria-hidden="true">
                  ${artSvg}
                  ${levelLocked ? `<span class="wm-art-chip is-lock">🔒 St. ${minLvl}</span>` : ''}
                </div>
                <div class="wm-loc-body">
                  <div class="wm-loc-meta">
                    <h4 class="wm-loc-name">${escapeHtml(loc.icon || '🥐')} ${escapeHtml(loc.shortName || loc.name)}</h4>
                    ${pillText ? `<span class="wm-reward-pill">${escapeHtml(pillText)}</span>` : ''}
                  </div>
                  <div class="wm-loc-foot">
                    ${levelLocked
                      ? `<span class="wm-badge is-soon">🔒 Ab St. ${minLvl}</span>`
                      : `<button type="button" class="sheet-btn btn-gold full wm-start-btn" data-wm-start="${escapeHtml(loc.id)}" ${!selectedPet ? 'disabled' : ''}>
                          ${escapeHtml(loc.icon || '🥐')} Los geht's!
                        </button>`}
                  </div>
                </div>
              </article>
            `;
          }

          if (loc.kind === 'social' && loc.playable) {
            const friendCount = typeof sim?.getAllFriendHouses === 'function' ? sim.getAllFriendHouses().length : 3;
            return `
              <article class="wm-loc-card wm-loc-visual is-playable" style="--wm-accent:${escapeHtml(loc.accent || '#6b9be0')}" title="${escapeHtml(loc.subtitle || loc.name)}">
                <div class="wm-art-banner" aria-hidden="true">
                  ${artSvg}
                  <span class="wm-art-chip is-here">🤝 ${friendCount} Häuser</span>
                </div>
                <div class="wm-loc-body">
                  <div class="wm-loc-meta">
                    <h4 class="wm-loc-name">${escapeHtml(loc.icon || '🤝')} ${escapeHtml(loc.shortName || loc.name)}</h4>
                    ${pillText ? `<span class="wm-reward-pill">${escapeHtml(pillText)}</span>` : ''}
                  </div>
                  <div class="wm-loc-foot">
                    <button type="button" class="sheet-btn btn-sage full wm-scroll-friends-btn" data-wm-scroll-friends="1">
                      🤝 Freunde wählen
                    </button>
                  </div>
                </div>
              </article>
            `;
          }

          return `
            <article class="wm-loc-card wm-loc-visual is-coming" aria-label="${escapeHtml(loc.name)} – Bald" title="${escapeHtml((loc.subtitle || '').replace(/\s*\(Phase\s*\d+\)\s*/gi, '').trim())}">
              <div class="wm-art-banner" aria-hidden="true">
                ${artSvg}
                <span class="wm-art-chip is-soon">✨ Bald</span>
              </div>
              <div class="wm-loc-body">
                <div class="wm-loc-meta">
                  <h4 class="wm-loc-name">${escapeHtml(loc.icon || '✨')} ${escapeHtml(loc.shortName || loc.name)}</h4>
                  <span class="wm-badge is-soon">✨ Bald da</span>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </section>
  `;

  // Abschnitt 3: Mitbringsel (kompakte Ein-Zeilen-Karten ohne Fließtext)
  const souvenirsHtml = ownedSouvenirs.length
    ? `
      <section class="wm-section wm-souvenirs-card" aria-label="Deine Mitbringsel">
        <div class="wm-section-head">
          <h3 class="wm-section-title">🎁 Mitbringsel</h3>
        </div>
        <div class="wm-souvenirs-list">
          ${ownedSouvenirs.map((s) => `
            <div class="wm-souvenir-row" title="${escapeHtml(s.desc || '')}">
              <div class="wm-souvenir-info">
                <span class="wm-souvenir-icon" aria-hidden="true">${escapeHtml(s.icon || '🥐')}</span>
                <strong class="wm-souvenir-name">${escapeHtml(s.name)} <span class="wm-souvenir-qty">×${s.count}</span></strong>
              </div>
              <button type="button" class="sheet-btn btn-sage wm-use-souvenir-btn" data-wm-souvenir="${escapeHtml(s.id)}">
                🐾 Verteilen
              </button>
            </div>
          `).join('')}
        </div>
      </section>
    `
    : '';

  // Abschnitt 4: Mini-Bastel-Ecke (DIY-Medaillon + visuelle Rezept-Gleichung)
  const recipes = Array.isArray(DIY_RECIPES) ? DIY_RECIPES : [];
  const diyHtml = recipes.length
    ? `
      <section class="wm-section wm-diy-card" aria-label="Mini-Bastel-Ecke">
        <div class="wm-section-head">
          <h3 class="wm-section-title">🎨 Mini-Bastel-Ecke</h3>
          <span class="wm-count-pill">🎁 → 🛋️</span>
        </div>
        <div class="wm-diy-grid">
          ${recipes.map((r) => {
            const reqSouvenir = SOUVENIR_CATALOG_MAP.get(r.souvenirId);
            const haveSouvenir = typeof sim?.getSouvenirCount === 'function' ? sim.getSouvenirCount(r.souvenirId) : 0;
            const needSouvenir = r.souvenirCount || 1;
            const costCoins = r.coins || 0;
            const storedCount = typeof sim?.getStoredFurnitureCount === 'function' ? sim.getStoredFurnitureCount(r.itemId) : 0;
            const hasSouvenir = haveSouvenir >= needSouvenir;
            const hasCoins = coinsNow >= costCoins;
            const canCraft = hasSouvenir && hasCoins;
            const reqIcon = reqSouvenir?.icon || '🎁';
            return `
              <article class="wm-diy-item${canCraft ? ' is-ready' : ''}" title="${escapeHtml(r.desc || r.name)}">
                <div class="wm-diy-top">
                  <div class="wm-diy-art" aria-hidden="true">${getDiyRecipeArtSvg(r.id)}</div>
                  <div class="wm-diy-meta">
                    <strong class="wm-diy-name">${escapeHtml(r.name)}</strong>
                    <div class="wm-diy-formula${canCraft ? ' is-ready' : ' is-missing'}" aria-label="${needSouvenir}× ${escapeHtml(reqSouvenir?.name || 'Souvenir')} plus ${costCoins} Taler">
                      <span class="wm-formula-pill${hasSouvenir ? ' ok' : ''}">${needSouvenir}× ${escapeHtml(reqIcon)}</span>
                      <span class="wm-formula-op" aria-hidden="true">+</span>
                      <span class="wm-formula-pill${hasCoins ? ' ok' : ''}">${costCoins} 🪙</span>
                    </div>
                  </div>
                </div>
                <div class="wm-diy-actions">
                  ${canCraft
                    ? `<button type="button" class="sheet-btn btn-gold full wm-craft-btn" data-wm-craft="${escapeHtml(r.id)}">🎨 Basteln!</button>`
                    : (storedCount > 0
                      ? `<button type="button" class="sheet-btn btn-sage full wm-place-diy-btn" data-wm-place="${escapeHtml(r.itemId)}">📦 Aufstellen (${storedCount})</button>`
                      : `<span class="wm-badge is-soon">${!hasSouvenir ? `🔒 ${haveSouvenir}/${needSouvenir} ${escapeHtml(reqIcon)}` : `🔒 −${costCoins - coinsNow} 🪙`}</span>`)}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `
    : '';

  // Abschnitt 2b: Kindersichere 3D-Freunde-Besuche & Teilbarer Haus-Code
  const friendHouses = typeof sim?.getAllFriendHouses === 'function' ? sim.getAllFriendHouses() : [];
  const ownHouseCode = sim?.houseProfile?.houseCode || 'PFOTE-1000';
  const friendsHtml = friendHouses.length
    ? `
      <section class="wm-section wm-friends-section" id="wm-friends-section" aria-label="Freunde besuchen und Haus-Code teilen">
        <div class="wm-section-head">
          <h3 class="wm-section-title">🤝 Freunde besuchen</h3>
          <span class="wm-code-pill" title="Dein eigener Pfoten-Haus-Code">🔑 ${escapeHtml(ownHouseCode)}</span>
        </div>

        <div class="wm-share-bar">
          <button type="button" class="sheet-btn btn-sage wm-copy-code-btn" id="btn-wm-copy-code" title="Deinen Haus-Code kopieren & an Freunde schicken">
            📋 Haus-Code teilen
          </button>
          <div class="wm-import-row">
            <input
              type="text"
              class="wm-code-input"
              id="wm-import-code-input"
              placeholder="PFOTE-XXXX oder Code einfügen"
              aria-label="Freunde-Haus-Code eingeben"
              maxlength="220"
            />
            <button type="button" class="sheet-btn btn-gold wm-import-code-btn" id="btn-wm-import-code">
              ➕ Hinzu
            </button>
          </div>
        </div>

        <div class="wm-friends-grid">
          ${friendHouses.map((fh) => {
            const fs = fh.friendship || { level: 1, visits: 0, tierLabel: 'Neu' };
            const hostPets = Array.isArray(fh.hostPets) ? fh.hostPets : [];
            const themePill =
              fh.houseTheme === 'coastalVilla' ? '🌊 Küste' :
              fh.houseTheme === 'forestCabin' ? '🪵 Wald' :
              '🏡 Stadt';
            const tierClass = fs.level >= 4 ? 'is-best' : fs.level >= 2 ? 'is-warm' : 'is-new';
            return `
              <article class="wm-friend-card" style="--wm-friend-accent:${escapeHtml(fh.accent || '#6b9be0')}" title="${escapeHtml(fh.houseName)} (${escapeHtml(fh.code || '')})">
                <div class="wm-friend-top">
                  <div class="wm-friend-avatars" aria-hidden="true">
                    ${hostPets.slice(0, 2).map((hp) => `
                      <span class="wm-friend-avatar" style="border-color:${escapeHtml(hp.coat || '#e5cba4')}" title="${escapeHtml(hp.name || '')}">
                        ${createPetAvatarSvg(hp)}
                      </span>
                    `).join('')}
                  </div>
                  <div class="wm-friend-meta">
                    <h4 class="wm-friend-name">${escapeHtml(fh.icon || '🏡')} ${escapeHtml(fh.houseName)}</h4>
                    <div class="wm-friend-chips">
                      <span class="wm-friend-chip">${themePill}</span>
                      <span class="wm-friend-chip is-tier ${tierClass}">${escapeHtml(fs.tierLabel || 'Neu')}${fs.visits > 0 ? ` · ${fs.visits}×` : ''}</span>
                    </div>
                  </div>
                </div>
                <div class="wm-friend-foot">
                  <span class="wm-friend-pets-line">🐾 ${escapeHtml(hostPets.map((hp) => hp.name).join(' & ') || fh.ownerName)}</span>
                  <button
                    type="button"
                    class="sheet-btn btn-gold wm-visit-friend-btn"
                    data-wm-visit-friend="${escapeHtml(fh.id)}"
                    ${!selectedPet ? 'disabled' : ''}
                  >
                    🤝 Besuchen!
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `
    : '';

  const petAvatarForPath = selectedPet ? createPetAvatarSvg(selectedPet) : '';
  const masterPathHtml = renderMasterPathHtml(sim, {
    houseLevel,
    petAvatarSvg: petAvatarForPath,
    compact: false
  });

  bodyEl.innerHTML = `
    <div class="wm-sheet">
      ${masterPathHtml}
      ${petPickerHtml}
      ${locationsHtml}
      ${friendsHtml}
      ${souvenirsHtml}
      ${diyHtml}
    </div>
  `;

  // Events binden (100 % abwärtskompatibel)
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

  bodyEl.querySelectorAll('[data-wm-unlock-house]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const houseId = btn.dataset.wmUnlockHouse;
      if (!houseId) return;
      hud.actions?.onUnlockHouse?.(houseId);
    });
  });

  bodyEl.querySelectorAll('[data-wm-switch-house]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const houseId = btn.dataset.wmSwitchHouse;
      if (!houseId) return;
      hud.actions?.onSwitchHouse?.(houseId);
    });
  });

  const scrollToFriends = () => {
    const sec = bodyEl.querySelector('#wm-friends-section');
    if (sec) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      sec.classList.remove('wm-highlight-pulse');
      void sec.offsetWidth;
      sec.classList.add('wm-highlight-pulse');
    }
  };

  bodyEl.querySelectorAll('[data-wm-scroll-friends]').forEach((btn) => {
    btn.addEventListener('click', scrollToFriends);
  });

  bodyEl.querySelectorAll('[data-wm-visit-friend]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const friendId = btn.dataset.wmVisitFriend;
      if (!friendId) return;
      const petId = hud._selectedOutingPetId || hud.selectedPetId || sim.pets?.[0]?.id || null;
      hud.actions?.onStartFriendVisit?.(friendId, petId);
    });
  });

  bodyEl.querySelector('#btn-wm-copy-code')?.addEventListener('click', () => {
    hud.actions?.onCopyHouseCode?.();
  });

  const submitImportCode = () => {
    const input = bodyEl.querySelector('#wm-import-code-input');
    const raw = (input?.value || '').trim();
    if (!raw) {
      hud.toast?.('🔑 Gib einen Haus-Code ein (z. B. PFOTE-1024 oder einen geteilten Code)!');
      return;
    }
    const ok = hud.actions?.onImportFriendCode?.(raw);
    if (ok && input) {
      input.value = '';
      renderWorldMapSheet(hud, bodyEl);
    }
  };
  bodyEl.querySelector('#btn-wm-import-code')?.addEventListener('click', submitImportCode);
  bodyEl.querySelector('#wm-import-code-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitImportCode();
    }
  });

  // Interaktiver Master-Weg: 1 Tap auf eine Station springt direkt hin!
  bodyEl.querySelectorAll('[data-mp-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.mpAction || '';
      const hint = btn.dataset.mpHint || '';
      const [kind, target] = action.split(':');
      const petId = hud._selectedOutingPetId || hud.selectedPetId || sim.pets?.[0]?.id || null;
      if (kind === 'outing' && target) {
        hud.actions?.onStartOuting?.(target, petId);
      } else if (kind === 'house' && target) {
        if (target === (sim.currentHouseId || 'home')) {
          hud.closeSheet?.();
        } else if (sim.unlockedHouses?.has?.(target)) {
          hud.actions?.onSwitchHouse?.(target);
        } else {
          hud.actions?.onUnlockHouse?.(target);
        }
      } else if (kind === 'social') {
        scrollToFriends();
      } else if (kind === 'rooms') {
        hud.openSheet?.('decorate', 'rooms');
      } else if (kind === 'future') {
        hud.toast?.(hint || '✨ Diese Station wartet schon bald auf deiner Reise!');
      }
    });
  });
}
