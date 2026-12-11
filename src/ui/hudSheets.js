import {
  ROOMS,
  SPECIES,
  ADOPTION_POOL,
  SHOP_ITEMS,
  GARDEN_UPGRADE,
  MUSIC_TRACKS,
  TRICKS
} from '../data/catalog.js?v=41';
import {
  getPetAccessoriesCatalog,
  getRoomStylesCatalog,
  formatFriendlyLockReason,
  getQuirkMeta,
  getStoryChaptersData,
  coinIcon,
  escapeHtml,
  formatWithCoins,
  SEASON_META,
  getActivePetMischief,
  getPetMannersInfo,
  getPetTrickProgress,
  getPetLearnedTrickStats,
  formatMasteryStars,
  getStickerProgressData,
  clampPct,
  trafficTone,
  getWarmBondBadge,
  getPetAccessoryMeta,
  getUniquePetTraits,
  getPetPrimaryHighlight,
  getShortShopTag,
  formatChapterTitle,
  getShortMusicStyle,
  getShortTrickTag,
  normalizePetDetailTab,
  normalizeAlbumSubTab,
  getPetCareSummaryData,
  getHouseProgressData,
  getMachineStatusesData,
  formatMachineCostHtml,
  createPetAvatarSvg
} from './hudViewModels.js?v=41';
import { renderWorldMapSheet } from './worldMapSheet.js?v=41';
import { renderAccountSheet } from './accountSheet.js?v=41';
import {
  getVetBadgeArtSvg,
  getCompactConditionLabel,
  getRoomPictogramsHtml,
  renderMasterPathHtml,
  getTrickArtSvg
} from './cardArt.js?v=41';

const SHORT_ACCESSORY_NAMES = {
  bow: 'Schleife',
  scarf: 'Schal',
  flowerCrown: 'Blüten',
  sunglasses: 'Brille',
  partyHat: 'Party',
  crown: 'Krone',
  wizardHat: 'Zauber',
  wings: 'Flügel',
  bandanaRed: 'Halstuch',
  bandanaMint: 'Minztuch',
  miniCrown: 'Krone'
};

const SHORT_TREAT_ACTION = {
  tummyAche: { icon: '💊', label: 'Beruhigen' },
  sniffles: { icon: '🍵', label: 'Kräuter-Kur' },
  pawSplinter: { icon: '🩹', label: 'Versorgen' }
};

const SHORT_MACHINE_PERKS = {
  autoFeeder: 'Füllt Näpfe automatisch',
  selfCleanLitter: 'Reinigt Kistl automatisch',
  roboVac: 'Saugt & fährt Katzen',
  groomingArch: 'Bürstet Fell automatisch',
  autoBallLauncher: 'Wirft Garten-Bälle',
  wellnessStation: 'Stärkt die Gesundheit'
};

const ROOM_ICON_HIGHLIGHTS = {
  kitchen: '🍲 💧 🧹',
  garden: '🦋 🌼 🌳',
  loft: '🪵 ⛺ 🧶',
  bedroom: '🛏️ 🌙 🧦',
  atelier: '🫧 🔭 🌿',
  treehouse: '🏮 🌳 ✨'
};

function getShortAccessoryLabel(acc) {
  if (!acc) return 'Extra';
  if (SHORT_ACCESSORY_NAMES[acc.id]) return SHORT_ACCESSORY_NAMES[acc.id];
  const raw = String(acc.name || '').trim();
  const words = raw.split(/[\s-]+/).filter(Boolean);
  return words[words.length - 1] || raw || 'Extra';
}

function getShortMachinePerk(def, tier) {
  if (def?.id && SHORT_MACHINE_PERKS[def.id]) return SHORT_MACHINE_PERKS[def.id];
  const raw = String(tier?.perk || def?.desc || '').trim();
  const short = raw.split(/[–—.!]/)[0].trim();
  return short.length <= 28 ? short : `${short.slice(0, 26).trim()}…`;
}

function renderLevelPipsHtml(level, maxLevel = 3) {
  const max = Math.max(1, Number(maxLevel) || 3);
  const cur = Math.max(0, Math.min(max, Number(level) || 0));
  return `
    <span class="level-pips" aria-label="Stufe ${cur} von ${max}">
      ${Array.from({ length: max }, (_, idx) => `<span class="level-pip${idx < cur ? ' filled' : ''}" aria-hidden="true"></span>`).join('')}
    </span>
  `;
}

export const hudSheetMethods = {
  _getPetCardTab(pet) {
    if (!pet) return 'care';
    const saved = this.petCardTabs.get(pet.id);
    if (saved) return normalizePetDetailTab(saved);
    return 'care';
  },

  _buildPetSummaryCardHtml(pet, { isDrawer = false } = {}) {
    const mind = pet.mind || {};
    const care = getPetCareSummaryData(this.sim, pet);
    const healthSum = care.healthInfo;
    const bondBadge = getWarmBondBadge(mind.bond);
    const accMeta = getPetAccessoryMeta(pet.accessory);
    const highlight = getPetPrimaryHighlight(this.sim, pet, care);
    const speciesLabel = SPECIES[pet.species]?.label || pet.species;
    const roomName = ROOMS[pet.room]?.name || pet.room || 'Haus';
    const needsVetBtn = healthSum.isAilment || !healthSum.vaccinated;

    const byId = Object.fromEntries([...(care.core || []), ...(care.wellbeing || [])].map((n) => [n.id, n]));
    const fourBars = [
      { icon: '🍗', label: 'Satt', pct: byId.satiety?.pct ?? 80 },
      { icon: '💧', label: 'Wasser', pct: byId.hydration?.pct ?? 80 },
      { icon: '⚡', label: 'Energie', pct: byId.energy?.pct ?? 80 },
      { icon: '💛', label: 'Laune', pct: byId.joy?.pct ?? 80 }
    ];

    const statusStripHtml = highlight
      ? `
        <div class="pet-lite-alert sev-${escapeHtml(highlight.severity)}">
          <div class="pla-copy">
            <span class="pla-icon" aria-hidden="true">${escapeHtml(highlight.icon)}</span>
            <span class="pla-text">${escapeHtml(highlight.text)}</span>
          </div>
          <button type="button" class="pla-action-btn" data-pet-quick-help="${escapeHtml(pet.id)}" data-help-action="${escapeHtml(highlight.action)}">
            ${escapeHtml(highlight.actionLabel)}
          </button>
        </div>
      `
      : `
        <div class="pet-lite-ok-row">
          <span class="pet-lite-ok-chip">✨ Rundum glücklich</span>
        </div>
      `;

    return `
      <article class="pet-lite-card${isDrawer ? ' in-drawer' : ''}${highlight?.severity === 'urgent' ? ' is-urgent' : ''}" data-pet-card="${escapeHtml(pet.id)}">
        <header class="pet-lite-head">
          <div class="pet-lite-avatar" style="border-color:${escapeHtml(pet.coat || '#e8d8c3')}">
            ${createPetAvatarSvg(pet)}
            ${accMeta ? `<span class="pet-lite-acc" title="${escapeHtml(accMeta.name)}" aria-label="Trägt ${escapeHtml(accMeta.name)}">${escapeHtml(accMeta.icon)}</span>` : ''}
          </div>
          <div class="pet-lite-id">
            <h3 class="pet-lite-name">${escapeHtml(pet.name)}</h3>
            <div class="pet-lite-sub">${escapeHtml(speciesLabel)} · ${escapeHtml(roomName)}</div>
          </div>
          <span class="pet-bond-badge tone-${bondBadge.tone}">${bondBadge.icon} ${escapeHtml(bondBadge.label)}</span>
        </header>

        ${statusStripHtml}

        <div class="pet-lite-bars" aria-label="Bedürfnisse von ${escapeHtml(pet.name)}">
          ${fourBars.map((b) => {
            const tone = trafficTone(b.pct);
            return `
              <div class="plb-item tone-${tone}" title="${b.label}: ${b.pct}%">
                <div class="plb-top">
                  <span class="plb-icon" aria-hidden="true">${b.icon}</span>
                  <span class="plb-pct">${b.pct}%</span>
                </div>
                <div class="plb-track"><div class="plb-fill tone-${tone}" style="width:${b.pct}%"></div></div>
              </div>
            `;
          }).join('')}
        </div>

        <footer class="pet-lite-actions">
          <button type="button" class="sheet-btn btn-soft" data-pet-show="${escapeHtml(pet.id)}">👁️ Zeigen</button>
          ${needsVetBtn
            ? `<button type="button" class="sheet-btn btn-coral" data-pet-vet="${escapeHtml(pet.id)}">🩺 Arzt</button>`
            : `<button type="button" class="sheet-btn btn-gold-soft" data-pet-style="${escapeHtml(pet.id)}">👑 Stylen</button>`}
          <button type="button" class="sheet-btn btn-soft-accent" data-pet-details="${escapeHtml(pet.id)}">Details ›</button>
        </footer>
      </article>
    `;
  },

  _buildPetCardHtml(pet, opts = {}) {
    return this._buildPetSummaryCardHtml(pet, opts);
  },

  _buildPetDetailViewHtml(pet) {
    const mind = pet.mind || {};
    const care = getPetCareSummaryData(this.sim, pet);
    const healthSum = care.healthInfo;
    const bondBadge = getWarmBondBadge(mind.bond);
    const accMeta = getPetAccessoryMeta(pet.accessory);
    const speciesLabel = SPECIES[pet.species]?.label || pet.species;
    const roomName = ROOMS[pet.room]?.name || pet.room || 'Haus';
    const activeTab = normalizePetDetailTab(this.petDetailTab || 'care');
    this.petDetailTab = activeTab;

    const condMeta = healthSum.conditionMeta;
    const treatCost = condMeta?.treatCost ?? 20;
    const treatAction = SHORT_TREAT_ACTION[healthSum.condition] || {
      icon: '💊',
      label: (condMeta?.treatLabel || 'Behandeln').split(/\s+/).slice(-1)[0] || 'Behandeln'
    };
    const checkupDue = healthSum.condition === 'checkupDue';
    const coinsNow = Math.floor(this.sim.coins || 0);
    const vetTone = healthSum.isAilment
      ? 'urgent'
      : (!healthSum.vaccinated || checkupDue || healthSum.healthPct < 70)
        ? 'warn'
        : 'ok';
    const condBadgeLabel = getCompactConditionLabel(healthSum);
    const careDot = healthSum.isAilment
      ? '<span class="pdp-dot urgent" aria-hidden="true"></span>'
      : (!healthSum.vaccinated || checkupDue ? '<span class="pdp-dot warn" aria-hidden="true"></span>' : '');

    let panelHtml = '';
    if (activeTab === 'care') {
      const allAccs = getPetAccessoriesCatalog();
      const ownedAccSet = this.sim.ownedAccessories instanceof Set ? this.sim.ownedAccessories : new Set();

      panelHtml = `
        <section class="detail-flat-card pet-vet-card tone-${vetTone}">
          <div class="pet-vet-visual-row">
            <div class="pet-vet-art" aria-hidden="true">${getVetBadgeArtSvg(vetTone)}</div>
            <div class="pet-vet-info">
              <div class="dfc-head">
                <h4>🩺 Dr. Sonnenschein</h4>
                <span class="dfc-pill ${healthSum.vaccinated ? 'good' : 'warn'}">${healthSum.vaccinated ? '🛡️ Geimpft' : '💉 Offen'}</span>
              </div>
              <div class="pet-vet-badges">
                <span class="pet-cond-badge tone-${vetTone}">${escapeHtml(condBadgeLabel)}</span>
                <span class="dfc-pill ${vetTone === 'ok' ? 'good' : 'warn'}">${vetTone === 'urgent' ? '❤️‍🩹' : '💚'} ${healthSum.healthPct}%</span>
              </div>
              <div class="pet-health-meter" role="meter" aria-label="Gesundheit ${healthSum.healthPct} Prozent" aria-valuenow="${healthSum.healthPct}" aria-valuemin="0" aria-valuemax="100">
                <span class="phm-icon" aria-hidden="true">${vetTone === 'urgent' ? '❤️‍🩹' : '💚'}</span>
                <div class="phm-track">
                  <div class="phm-fill tone-${vetTone}" style="width:${healthSum.healthPct}%"></div>
                </div>
              </div>
            </div>
          </div>
          <div class="dfc-btn-stack">
            ${healthSum.isAilment ? `
              <button type="button" class="sheet-btn btn-coral full" data-vet-pet="${escapeHtml(pet.id)}" data-vet-service="treat" ${coinsNow < treatCost ? 'disabled' : ''}>
                ${escapeHtml(treatAction.icon)} ${escapeHtml(treatAction.label)} · ${treatCost} ${coinIcon()}
              </button>
            ` : ''}
            ${!healthSum.vaccinated ? `
              <button type="button" class="sheet-btn btn-gold full" data-vet-pet="${escapeHtml(pet.id)}" data-vet-service="vaccinate" ${coinsNow < 25 ? 'disabled' : ''}>
                💉 Impfen · 25 ${coinIcon()}
              </button>
            ` : ''}
            <button type="button" class="sheet-btn ${checkupDue ? 'btn-gold' : 'btn-soft'} full" data-vet-pet="${escapeHtml(pet.id)}" data-vet-service="checkup" ${coinsNow < 15 ? 'disabled' : ''}>
              🩺 Check-up · 15 ${coinIcon()}
            </button>
          </div>
        </section>

        <section class="detail-flat-card">
          <div class="dfc-head">
            <h4>✨ Pflege &amp; Nähe</h4>
          </div>
          <div class="pet-action-tiles">
            <button type="button" class="pet-action-tile" data-detail-brush="${escapeHtml(pet.id)}">
              <span class="pat-icon" aria-hidden="true">🪮</span>
              <span class="pat-label">Bürsten</span>
            </button>
            <button type="button" class="pet-action-tile" data-detail-pickup="${escapeHtml(pet.id)}">
              <span class="pat-icon" aria-hidden="true">🫳</span>
              <span class="pat-label">Tragen</span>
            </button>
            <button type="button" class="pet-action-tile" data-detail-style="${escapeHtml(pet.id)}">
              <span class="pat-icon" aria-hidden="true">👑</span>
              <span class="pat-label">Stylen</span>
            </button>
            <button type="button" class="pet-action-tile" data-detail-show="${escapeHtml(pet.id)}">
              <span class="pat-icon" aria-hidden="true">👁️</span>
              <span class="pat-label">Zeigen</span>
            </button>
          </div>
          ${allAccs.length ? `
            <div class="pet-acc-block">
              <div class="dfc-head pet-acc-head">
                <h4>🎀 Accessoire</h4>
                ${accMeta ? `<span class="dfc-pill warm">${escapeHtml(accMeta.icon)} ${escapeHtml(getShortAccessoryLabel(accMeta))}</span>` : '<span class="dfc-pill soft">✨ Ohne</span>'}
              </div>
              <div class="pet-acc-strip" role="listbox" aria-label="Accessoire für ${escapeHtml(pet.name)}">
                <button
                  type="button"
                  class="pet-acc-tile${!pet.accessory ? ' active' : ''}"
                  data-acc-tile-pet="${escapeHtml(pet.id)}"
                  data-acc-tile-id=""
                  aria-selected="${!pet.accessory ? 'true' : 'false'}"
                >
                  <span class="pet-acc-icon" aria-hidden="true">✨</span>
                  <span class="pet-acc-name">Ohne</span>
                </button>
                ${allAccs.map((a) => {
                  const isOwned = ownedAccSet.has(a.id);
                  const isActive = isOwned && pet.accessory === a.id;
                  const shortName = getShortAccessoryLabel(a);
                  if (isOwned) {
                    return `
                      <button
                        type="button"
                        class="pet-acc-tile${isActive ? ' active' : ''}"
                        data-acc-tile-pet="${escapeHtml(pet.id)}"
                        data-acc-tile-id="${escapeHtml(a.id)}"
                        aria-selected="${isActive ? 'true' : 'false'}"
                        title="${escapeHtml(a.name)}"
                      >
                        <span class="pet-acc-icon" aria-hidden="true">${escapeHtml(a.icon || '🎀')}</span>
                        <span class="pet-acc-name">${escapeHtml(shortName)}</span>
                      </button>
                    `;
                  }
                  return `
                    <button
                      type="button"
                      class="pet-acc-tile locked"
                      data-acc-shop-pet="${escapeHtml(pet.id)}"
                      data-acc-shop-id="${escapeHtml(a.id)}"
                      title="${escapeHtml(a.name)} im Shop ansehen"
                    >
                      <span class="pet-acc-lock" aria-hidden="true">🔒</span>
                      <span class="pet-acc-icon" aria-hidden="true">${escapeHtml(a.icon || '🎀')}</span>
                      <span class="pet-acc-name">${escapeHtml(shortName)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </section>
      `;
    } else if (activeTab === 'tricks') {
      const catalog = Array.isArray(TRICKS) ? TRICKS : [];
      const learnedTricks = catalog
        .map((t) => ({ trick: t, prog: getPetTrickProgress(pet, t.id) }))
        .filter((entry) => entry.prog.level >= 1);
      const uniqueTraits = getUniquePetTraits(pet, 3);
      const mannersInfo = getPetMannersInfo(pet);
      const activeMischief = getActivePetMischief(pet, this.sim.time);
      const nowShort = pet.actionLabel || roomName;

      panelHtml = `
        <section class="detail-flat-card">
          <div class="dfc-head">
            <h4>🎓 Tricks</h4>
            <span class="dfc-pill warm">⭐ ${learnedTricks.length}/${catalog.length || 6}</span>
          </div>
          <div class="detail-tricks-grid" role="list" aria-label="Tricks von ${escapeHtml(pet.name)}">
            ${catalog.map((trick) => {
              const prog = getPetTrickProgress(pet, trick.id);
              const lvl = prog.level || 0;
              const learned = lvl >= 1;
              const mastered = lvl >= 3;
              const stateCls = mastered ? ' is-mastered' : (learned ? ' is-learned' : '');
              const artSvg = getTrickArtSvg(trick.id, {
                coat: pet.coat,
                species: pet.species,
                level: lvl
              });
              return `
                <article class="detail-trick-card${stateCls}" role="listitem" title="${escapeHtml(trick.desc || trick.name)}">
                  <button type="button" class="dtc-stage-btn" data-detail-trick-tap="${escapeHtml(trick.id)}" data-detail-trick-mode="${mastered ? 'perform' : 'train'}" aria-label="${escapeHtml(trick.name)} ${mastered ? 'vorführen' : 'üben'}">
                    <span class="trick-art-stage">${artSvg}</span>
                    ${mastered ? '<span class="dtc-master-badge" aria-hidden="true">★</span>' : ''}
                  </button>
                  <div class="dtc-meta">
                    <strong class="dtc-name">${escapeHtml(trick.name)}</strong>
                    <span class="dtc-stars" aria-label="Stufe ${lvl} von 3">${formatMasteryStars(lvl, 3)}</span>
                  </div>
                  <div class="dtc-actions">
                    ${mastered ? `
                      <button type="button" class="dtc-action-btn is-show" data-detail-perform-trick="${escapeHtml(trick.id)}">✨ Zeigen</button>
                    ` : learned ? `
                      <button type="button" class="dtc-action-btn is-train" data-detail-train-trick="${escapeHtml(trick.id)}">🎓 Üben</button>
                      <button type="button" class="dtc-action-btn is-play" data-detail-perform-trick="${escapeHtml(trick.id)}" title="In 3D vorführen" aria-label="${escapeHtml(trick.name)} vorführen">▶</button>
                    ` : `
                      <button type="button" class="dtc-action-btn is-start" data-detail-train-trick="${escapeHtml(trick.id)}">🎓 Üben</button>
                    `}
                  </div>
                </article>
              `;
            }).join('')}
          </div>
          <button type="button" class="sheet-btn btn-gold full" data-detail-tricks="${escapeHtml(pet.id)}">
            🏆 Talent-Show &amp; Trick-Studio
          </button>
        </section>

        <section class="detail-flat-card">
          <div class="dfc-head">
            <h4>💭 Art &amp; Stimmung</h4>
            <span class="dfc-pill soft">🐾 ${escapeHtml(nowShort)}</span>
          </div>
          ${uniqueTraits.length ? `
            <div class="detail-traits-row" aria-label="Eigenheiten">
              ${uniqueTraits.map((tr) => `
                <span class="detail-trait-chip" title="${escapeHtml(tr.desc || tr.label)}">${escapeHtml(tr.icon)} ${escapeHtml(tr.label)}</span>
              `).join('')}
            </div>
          ` : ''}
          <div class="detail-manners-row">
            <div class="dmr-top">
              <span>✨ ${escapeHtml(mannersInfo.mannersLabel)}</span>
              <span class="dmr-pct">${mannersInfo.mannersPct}%</span>
            </div>
            <div class="dmr-track"><div class="dmr-fill ${mannersInfo.tone}" style="width:${mannersInfo.mannersPct}%"></div></div>
            ${activeMischief ? `
              <button type="button" class="sheet-btn btn-coral full" style="margin-top:8px" data-scold-pet="${escapeHtml(pet.id)}">
                ☝️ Ermahnen
              </button>
            ` : ''}
          </div>
        </section>
      `;
    } else {
      const logs = (pet.personalLog || []).slice(0, 6);
      panelHtml = `
        <section class="detail-flat-card">
          ${logs.length ? `
            <ul class="detail-moments-list">
              ${logs.map((l) => {
                if (typeof l === 'string') {
                  return `<li><span class="dml-icon">🐾</span><span class="dml-text">${escapeHtml(l)}</span></li>`;
                }
                return `
                  <li>
                    <span class="dml-icon">${escapeHtml(l.icon || '🐾')}</span>
                    <span class="dml-text">${escapeHtml(l.text || '')}</span>
                    ${l.timeStr ? `<span class="dml-time">${escapeHtml(l.timeStr)}</span>` : ''}
                  </li>
                `;
              }).join('')}
            </ul>
          ` : `
            <div class="detail-traits-row">
              <span class="detail-trait-chip">📖 Noch keine Momente</span>
            </div>
          `}
        </section>
      `;
    }

    return `
      <div class="pet-detail-view" data-pet-detail-id="${escapeHtml(pet.id)}">
        <div class="pet-detail-nav">
          <button type="button" class="pet-detail-back" id="btn-pet-detail-back">← Alle Tiere</button>
          <div class="pet-detail-identity">
            <div class="pet-lite-avatar sm" style="border-color:${escapeHtml(pet.coat || '#e8d8c3')}">
              ${createPetAvatarSvg(pet)}
              ${accMeta ? `<span class="pet-lite-acc">${escapeHtml(accMeta.icon)}</span>` : ''}
            </div>
            <div class="pdi-copy">
              <strong>${escapeHtml(pet.name)}</strong>
              <span>${escapeHtml(speciesLabel)} · ${escapeHtml(roomName)}</span>
            </div>
          </div>
          <span class="pet-bond-badge tone-${bondBadge.tone} compact">${bondBadge.icon} ${escapeHtml(bondBadge.label)}</span>
        </div>

        <div class="pet-detail-pills" role="tablist" aria-label="Details zu ${escapeHtml(pet.name)}">
          <button type="button" role="tab" class="pdp-pill${activeTab === 'care' ? ' active' : ''}" data-detail-tab="care">
            🩺 Pflege &amp; Arzt ${careDot}
          </button>
          <button type="button" role="tab" class="pdp-pill${activeTab === 'tricks' ? ' active' : ''}" data-detail-tab="tricks">
            🎓 Tricks &amp; Art
          </button>
          <button type="button" role="tab" class="pdp-pill${activeTab === 'moments' ? ' active' : ''}" data-detail-tab="moments">
            📖 Momente
          </button>
        </div>

        <div class="pet-detail-content">
          ${panelHtml}
        </div>
      </div>
    `;
  },

  _handlePetQuickHelp(pet, action, { isDrawer = false } = {}) {
    if (!pet) return;
    if (action === 'open-care') {
      if (isDrawer) {
        this.el.petDrawer.hidden = true;
        this.openPetProfile(pet.id, 'care');
      } else {
        this.selectedPetId = pet.id;
        this.petDetailId = pet.id;
        this.petDetailTab = 'care';
        this.renderModalContent();
        if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
      }
      return;
    }
    if (action === 'focus') {
      if (isDrawer) this.el.petDrawer.hidden = true;
      else this.closeSheet();
      this.actions.onFocusPet?.(pet.id);
      return;
    }
    if (action === 'scold') {
      this.actions.onScoldPet?.(pet.id);
      this.refreshAll();
      return;
    }
    if (action === 'litter') {
      if (typeof this.actions.onCleanLitter === 'function') {
        this.actions.onCleanLitter();
      } else {
        this.sim.cleanLitter?.();
      }
      this.toast(`✨ Kistl für ${pet.name} frisch gemacht!`);
      this.refreshAll();
      return;
    }
    if (action === 'feed' || action === 'water') {
      const hasKitchen = this.sim.unlockedRooms instanceof Set && this.sim.unlockedRooms.has('kitchen');
      if (hasKitchen && typeof this.actions.onRefillBowls === 'function') {
        this.actions.onRefillBowls();
        this.toast(action === 'water' ? '💧 Wassernapf frisch aufgefüllt!' : '🍽️ Futternäpfe frisch aufgefüllt!');
      } else if (typeof this.actions.onTapPetWish === 'function') {
        this.actions.onTapPetWish(pet.id, { statusAction: action });
      } else {
        this.sim.refillBowls?.();
      }
      this.refreshAll();
      return;
    }
    if (action === 'brush') {
      if (typeof this.actions.onTapPetWish === 'function') {
        this.actions.onTapPetWish(pet.id, { statusAction: 'brush' });
      } else {
        this.sim.brushPet?.(pet.id, 0.85);
      }
      this.toast(`🪮 ${pet.name} glänzt wieder!`);
      this.refreshAll();
    }
  },

  _bindPetCardEvents(container, { isDrawer = false } = {}) {
    if (!container) return;

    container.querySelectorAll('[data-pet-quick-help]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pet = this.sim.pets.find((p) => p.id === btn.dataset.petQuickHelp);
        this._handlePetQuickHelp(pet, btn.dataset.helpAction, { isDrawer });
      });
    });

    container.querySelectorAll('[data-pet-show]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petShow;
        if (isDrawer) this.el.petDrawer.hidden = true;
        else this.closeSheet();
        this.actions.onFocusPet?.(petId);
      });
    });

    container.querySelectorAll('[data-pet-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petStyle;
        this.selectedPetId = petId;
        if (isDrawer) this.el.petDrawer.hidden = true;
        this.openSheet('decorate', 'accessories');
      });
    });

    container.querySelectorAll('[data-pet-vet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petVet;
        if (isDrawer) {
          this.el.petDrawer.hidden = true;
          this.openPetProfile(petId, 'care');
        } else {
          this.selectedPetId = petId;
          this.petDetailId = petId;
          this.petDetailTab = 'care';
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
        }
      });
    });

    container.querySelectorAll('[data-pet-details]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const petId = btn.dataset.petDetails;
        if (isDrawer) {
          this.el.petDrawer.hidden = true;
          this.openPetProfile(petId, 'care');
        } else {
          this.selectedPetId = petId;
          this.petDetailId = petId;
          this.petDetailTab = 'care';
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
        }
      });
    });
  },

  _bindPetDetailEvents(container, pet) {
    if (!container || !pet) return;

    container.querySelector('#btn-pet-detail-back')?.addEventListener('click', () => {
      this.petDetailId = null;
      this.renderModalContent();
      if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
    });

    container.querySelectorAll('[data-detail-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.petDetailTab = normalizePetDetailTab(btn.dataset.detailTab);
        this.renderModalContent();
      });
    });

    container.querySelectorAll('[data-vet-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onVetVisit?.(btn.dataset.vetPet, btn.dataset.vetService);
      });
    });

    container.querySelectorAll('[data-detail-brush]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._handlePetQuickHelp(pet, 'brush');
      });
    });

    container.querySelectorAll('[data-detail-pickup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.closeSheet();
        this.actions.onPickUpPet?.(pet.id);
      });
    });

    container.querySelectorAll('[data-detail-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedPetId = pet.id;
        this.openSheet('decorate', 'accessories');
      });
    });

    container.querySelectorAll('[data-detail-show]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.closeSheet();
        this.actions.onFocusPet?.(pet.id);
      });
    });

    container.querySelectorAll('[data-detail-tricks]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedPetId = pet.id;
        this.openSheet('tricks', pet.id);
      });
    });

    container.querySelectorAll('[data-detail-train-trick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trickId = btn.dataset.detailTrainTrick;
        this.selectedPetId = pet.id;
        this.startTrickTrainer(pet.id, trickId);
      });
    });

    container.querySelectorAll('[data-detail-perform-trick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trickId = btn.dataset.detailPerformTrick;
        this.selectedPetId = pet.id;
        this.closeSheet();
        this.actions.onFocusPet?.(pet.id);
        this.actions.onPerformTrick?.(pet.id, trickId);
      });
    });

    container.querySelectorAll('[data-detail-trick-tap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trickId = btn.dataset.detailTrickTap;
        const mode = btn.dataset.detailTrickMode;
        this.selectedPetId = pet.id;
        if (mode === 'perform') {
          this.closeSheet();
          this.actions.onFocusPet?.(pet.id);
          this.actions.onPerformTrick?.(pet.id, trickId);
        } else {
          this.startTrickTrainer(pet.id, trickId);
        }
      });
    });

    container.querySelectorAll('[data-scold-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onScoldPet?.(btn.dataset.scoldPet);
      });
    });

    container.querySelectorAll('[data-acc-tile-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const accId = btn.dataset.accTileId || null;
        this.sim.equipAccessory?.(pet.id, accId);
        const meta = getPetAccessoryMeta(accId);
        this.toast(`${pet.name} trägt jetzt ${meta ? meta.name : 'kein Accessoire'}!`);
        this.refreshAll();
      });
    });

    container.querySelectorAll('[data-acc-shop-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedPetId = pet.id;
        this.openSheet('decorate', 'accessories');
      });
    });

    container.querySelectorAll('[data-acc-pet]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const accId = sel.value || null;
        this.sim.equipAccessory?.(pet.id, accId);
        const meta = getPetAccessoryMeta(accId);
        this.toast(`${pet.name} trägt jetzt ${meta ? meta.name : 'kein Accessoire'}!`);
        this.refreshAll();
      });
    });
  },

  renderPetDrawer() {
    this.el.petChipRow.innerHTML = '';
    const allChip = document.createElement('button');
    allChip.type = 'button';
    allChip.className = 'pet-chip';
    allChip.textContent = '🏠 Alle';
    allChip.addEventListener('click', () => {
      this.actions.onSelectView('overview');
      this.el.petDrawer.hidden = true;
    });
    this.el.petChipRow.appendChild(allChip);

    for (const pet of this.sim.pets) {
      const care = getPetCareSummaryData(this.sim, pet);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `pet-chip${pet.id === this.selectedPetId ? ' active' : ''}${care?.hasUrgent ? ' needs-vet' : ''}`;
      const badge = care?.healthInfo?.isAilment
        ? '<span class="pet-vet-mark" title="Dr. Sonnenschein kann helfen">🩺</span>'
        : care?.hasUrgent
          ? '<span class="pet-vet-mark" title="Braucht Aufmerksamkeit">⚠️</span>'
          : '';
      chip.innerHTML = `<span class="pet-chip-avatar">${createPetAvatarSvg(pet)}</span><span>${escapeHtml(pet.name)}</span>${badge}`;
      chip.addEventListener('click', () => {
        this.selectedPetId = pet.id;
        this.renderPetDrawer();
      });
      this.el.petChipRow.appendChild(chip);
    }

    const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0];
    if (!pet) return;

    this.el.petDetail.innerHTML = `
      ${this._buildPetSummaryCardHtml(pet, { isDrawer: true })}
      <div class="drawer-footer-row">
        <button type="button" class="sheet-btn btn-soft full" id="btn-all-personas">🐾 Alle Tiere öffnen</button>
      </div>
    `;
    this._bindPetCardEvents(this.el.petDetail, { isDrawer: true });
    this.el.petDetail.querySelector('#btn-all-personas')?.addEventListener('click', () => {
      this.el.petDrawer.hidden = true;
      this.openSheet('pets', 'roster');
    });
  },

  _renderModalTabs(tabs, { onSelect } = {}) {
    this.el.modalTabs.hidden = false;
    for (const t of tabs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `modal-tab${this.modalSubTab === t.id ? ' active' : ''}`;
      b.textContent = t.label;
      b.addEventListener('click', () => {
        this.modalSubTab = t.id;
        if (typeof onSelect === 'function') onSelect(t.id);
        if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
        this.renderModalContent();
        if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
      });
      this.el.modalTabs.appendChild(b);
    }
  },

  renderModalContent() {
    const kind = this.currentModal;
    this.el.modalTabs.innerHTML = '';
    this.el.modalTabs.hidden = true;

    if (kind === 'pets') {
      this.renderPetsSheet();
    } else if (kind === 'tricks') {
      this.renderTrickStudio(this.modalSubTab || this.selectedPetId || this.sim.pets[0]?.id);
    } else if (kind === 'progress') {
      this.renderProgressSheet();
    } else if (kind === 'unlockRoom') {
      this._renderUnlockRoomModal(this.modalSubTab || this._pendingUnlockRoomId || 'loft');
    } else if (kind === 'decorate') {
      this.renderDecorateSheet();
    } else if (kind === 'adopt') {
      this.renderAdoptSheet();
    } else if (kind === 'album') {
      this.renderAlbumSheet();
    } else if (kind === 'atmosphere' || kind === 'weather') {
      this.renderWeatherSheet();
    } else if (kind === 'jukebox') {
      this.renderMusicSheet();
    } else if (kind === 'worldMap') {
      this.el.modalTitle.textContent = '🗺️ Weltkarte';
      renderWorldMapSheet(this, this.el.modalBody);
    } else if (kind === 'account') {
      this.el.modalTitle.textContent = '👤 Mein Konto';
      renderAccountSheet(this, this.el.modalBody);
    }

    const nextModalTabKey = `${kind || ''}:${this.modalSubTab || ''}:${this.petDetailId || ''}:${this.petDetailTab || ''}`;
    if (this._lastModalTabKey !== nextModalTabKey) {
      this._lastModalTabKey = nextModalTabKey;
      if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
    }
  },

  renderPetsSheet() {
    const adoptedIds = new Set(this.sim.pets.map((p) => p.id));
    const poolFromSim = typeof this.sim.getAvailableAdoptionPool === 'function'
      ? this.sim.getAvailableAdoptionPool()
      : null;
    const availableAdopt = Array.isArray(poolFromSim)
      ? poolFromSim.filter((p) => p && !adoptedIds.has(p.id))
      : ADOPTION_POOL.filter((p) => !adoptedIds.has(p.id));
    if (this.modalSubTab !== 'roster' && this.modalSubTab !== 'adopt') {
      this.modalSubTab = 'roster';
    }
    if (this.modalSubTab === 'adopt') {
      this.petDetailId = null;
    }
    const detailPet = this.modalSubTab === 'roster' && this.petDetailId
      ? this.sim.pets.find((p) => p.id === this.petDetailId) || null
      : null;
    if (this.petDetailId && !detailPet) {
      this.petDetailId = null;
    }
    this.el.modalTitle.textContent = this.modalSubTab === 'adopt'
      ? '💛 Tierheim'
      : detailPet
        ? `🐾 ${detailPet.name}`
        : `🐾 Deine Tiere (${this.sim.pets.length})`;
    if (!detailPet) {
      this._renderModalTabs([
        { id: 'roster', label: `🐾 Meine Tiere (${this.sim.pets.length})` },
        { id: 'adopt', label: `💛 Adoptieren (${availableAdopt.length})` }
      ], {
        onSelect: () => {
          this.petDetailId = null;
        }
      });
    }
    if (this.modalSubTab === 'adopt') {
      this._renderAdoptContent(availableAdopt);
    } else if (detailPet) {
      this.el.modalBody.innerHTML = this._buildPetDetailViewHtml(detailPet);
      this._bindPetDetailEvents(this.el.modalBody, detailPet);
    } else {
      this.el.modalBody.innerHTML = `
        <div class="pets-lite-grid">
          ${this.sim.pets.map((pet) => this._buildPetSummaryCardHtml(pet, { isDrawer: false })).join('')}
        </div>
      `;
      this._bindPetCardEvents(this.el.modalBody, { isDrawer: false });
    }
    this._lastLiveModalSig = this._buildLiveModalSignature();
  },

  renderTrickStudio(petId) {
    return this._renderTricksModal(petId || this.modalSubTab || this.selectedPetId || this.sim.pets[0]?.id);
  },

  renderProgressSheet() {
    this._renderProgressModal();
    this._lastLiveModalSig = this._buildLiveModalSignature();
  },

  renderDecorateSheet() {
    this.el.modalTitle.textContent = '🛍️ Shop & Einrichten';
    if (!this.modalSubTab) this.modalSubTab = 'furniture';
    this._renderModalTabs([
      { id: 'furniture', label: '🛋️ Möbel' },
      { id: 'accessories', label: '👑 Accessoires' },
      { id: 'styles', label: '🎨 Zimmer-Stile' },
      { id: 'machines', label: '🤖 Helfer' },
      { id: 'rooms', label: '🏡 Räume' },
      { id: 'bells', label: '🔔 Glöckchen' }
    ]);

    if (this.modalSubTab === 'machines') {
      this._renderMachinesTab();
    } else if (this.modalSubTab === 'styles') {
      this._renderRoomStylesTab();
    } else if (this.modalSubTab === 'furniture') {
      const items = SHOP_ITEMS.filter((i) => {
        if (i.category !== 'furniture') return false;
        if (i.craftOnly) {
          return (this.sim.getStoredFurnitureCount?.(i.id) || 0) > 0;
        }
        return true;
      });
      const roomOrder = ['living', 'kitchen', 'garden', 'loft', 'bedroom', 'atelier'];
      const placedList = (Array.isArray(this.sim.furniture) ? [...this.sim.furniture] : []).sort((a, b) => {
        const ia = roomOrder.indexOf(a.room);
        const ib = roomOrder.indexOf(b.room);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
      const capRoomId = (this._currentViewId && ROOMS[this._currentViewId] && this.sim.unlockedRooms?.has?.(this._currentViewId))
        ? this._currentViewId
        : 'living';
      const capInfo = typeof this.sim.getRoomCapacityInfo === 'function'
        ? this.sim.getRoomCapacityInfo(capRoomId)
        : null;
      const totalStored = typeof this.sim.getTotalStoredFurnitureCount === 'function'
        ? (Number(this.sim.getTotalStoredFurnitureCount()) || 0)
        : 0;
      const capPillHtml = capInfo
        ? `
          <div class="room-capacity-pill${capInfo.isFull ? ' is-full' : ''}" aria-live="polite">
            <span>🛋️ <strong>${escapeHtml(capInfo.roomName || ROOMS[capRoomId]?.name || 'Raum')}</strong>: <strong>${capInfo.used}/${capInfo.max}</strong></span>
            ${totalStored > 0 ? `<span class="rcp-sep" aria-hidden="true">·</span><span class="rcp-stored">📦 ${totalStored}</span>` : ''}
          </div>
        `
        : (totalStored > 0
          ? `<div class="room-capacity-pill"><span class="rcp-stored">📦 ${totalStored} im Lager</span></div>`
          : '');
      const expanded = this.placedFurnitureExpanded === true;
      const placedRowsHtml = placedList.length
        ? `<div class="placed-furn-grid">
            ${placedList.map((furn) => {
              const item = SHOP_ITEMS.find((i) => i.id === furn.itemId);
              const roomMeta = ROOMS[furn.room];
              const roomLabel = `${roomMeta?.icon || '🏠'} ${escapeHtml(roomMeta?.name || furn.room || 'Haus')}`;
              const itemName = escapeHtml(item?.name || furn.itemId || 'Möbelstück');
              const itemIcon = item?.icon || '🛋️';
              const isBells = item?.currency === 'bells';
              const refundAmt = item
                ? (isBells ? Math.max(1, Math.floor(item.price * 0.5)) : Math.max(10, Math.floor(item.price * 0.5)))
                : 0;
              const refundHint = refundAmt > 0 ? ` (+${refundAmt} ${isBells ? '🔔' : '🪙'})` : '';
              return `
                <div class="placed-furn-row">
                  <div class="placed-furn-info">
                    <span class="placed-furn-icon" aria-hidden="true">${itemIcon}</span>
                    <div class="placed-furn-meta">
                      <strong class="placed-furn-name">${itemName}</strong>
                      <span class="placed-furn-room">${roomLabel}</span>
                    </div>
                  </div>
                  <div class="placed-furn-actions">
                    <button type="button" class="sheet-btn btn-soft placed-furn-btn move" data-move-furn="${escapeHtml(furn.uid)}" title="Verschieben">
                      📍 Schieben
                    </button>
                    ${typeof this.sim.storeFurniture === 'function' ? `
                      <button type="button" class="sheet-btn btn-sage-soft placed-furn-btn store" data-store-furn="${escapeHtml(furn.uid)}" title="Einlagern">
                        📦 Lager
                      </button>
                    ` : ''}
                    <button type="button" class="sheet-btn btn-coral-soft placed-furn-btn remove" data-remove-furn="${escapeHtml(furn.uid)}" title="Verkaufen${refundHint}">
                      🗑️ Weg
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>`
        : `<div class="placed-furn-empty">🛋️ Noch keine Möbel aufgestellt</div>`;

      this.el.modalBody.innerHTML = `
        ${capPillHtml}
        ${placedList.length ? `
          <section class="placed-furniture-section flat-card ${expanded ? 'is-open' : 'is-collapsed'}" aria-label="Deine aufgestellten Möbel">
            <button type="button" class="placed-furn-header" id="toggle-placed-furn" aria-expanded="${expanded ? 'true' : 'false'}">
              <span class="placed-furn-title">🏡 Aufgestellt <span class="placed-furn-count">(${placedList.length})</span></span>
              <span class="placed-furn-header-right">
                <span class="placed-furn-hint">📍 📦</span>
                <span class="placed-furn-chevron" aria-hidden="true">${expanded ? '▾' : '▸'}</span>
              </span>
            </button>
            ${expanded ? `<div class="placed-furn-body">${placedRowsHtml}</div>` : ''}
          </section>
        ` : ''}
        <div class="shop-grid-2col">
          ${items.map((item) => {
            const storedCount = typeof this.sim.getStoredFurnitureCount === 'function'
              ? (Number(this.sim.getStoredFurnitureCount(item.id)) || 0)
              : 0;
            const isStored = storedCount > 0;
            const isBells = item.currency === 'bells';
            const canAfford = isStored || (isBells ? this.sim.bells >= item.price : this.sim.coins >= item.price);
            const priceLabel = isBells ? `${item.price} 🔔` : `${item.price} ${coinIcon()}`;
            const roomChipsHtml = getRoomPictogramsHtml(item.allowedRooms || item.rooms || []);
            return `
              <article class="shop-tile${isStored ? ' has-stored' : ''}" title="${escapeHtml(item.desc || item.name)}">
                ${isStored ? `<span class="shop-stored-badge">📦 Im Lager ×${storedCount}</span>` : (item.walkable ? '<span class="shop-walk-badge">✓ Begehbar</span>' : '')}
                <div class="shop-icon-stage shop-tile-visual" aria-hidden="true">
                  <span class="shop-icon-float">${escapeHtml(item.icon || '🛋️')}</span>
                </div>
                <h3 class="shop-tile-title">${escapeHtml(item.name)}</h3>
                <div class="shop-tile-sub">
                  ${roomChipsHtml ? `<span class="room-picto-row">${roomChipsHtml}</span>` : ''}
                  ${item.walkable ? ' <span class="dfc-pill good">✓ Begehbar</span>' : ''}
                </div>
                <button type="button" class="sheet-btn ${isStored ? 'btn-sage' : 'btn-gold'} full" data-place-item="${escapeHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
                  ${isStored ? '📦 Aufstellen' : priceLabel}
                </button>
              </article>
            `;
          }).join('')}
        </div>
      `;
      this.el.modalBody.querySelector('#toggle-placed-furn')?.addEventListener('click', () => {
        this.placedFurnitureExpanded = !expanded;
        const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
        this.renderModalContent();
        if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
      });
      this.el.modalBody.querySelectorAll('[data-move-furn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const furnUid = btn.dataset.moveFurn;
          if (!furnUid) return;
          this.closeSheet();
          this.actions.onStartMoveFurniture?.(furnUid);
        });
      });
      this.el.modalBody.querySelectorAll('[data-store-furn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const furnUid = btn.dataset.storeFurn;
          if (!furnUid) return;
          this.actions.onStoreFurniture?.(furnUid);
        });
      });
      this.el.modalBody.querySelectorAll('[data-remove-furn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const furnUid = btn.dataset.removeFurn;
          if (!furnUid) return;
          this.actions.onRemoveFurniture?.(furnUid);
        });
      });
      this.el.modalBody.querySelectorAll('[data-place-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const itemId = btn.dataset.placeItem;
          this.closeSheet();
          this.actions.onStartPlace(itemId);
        });
      });
    } else if (this.modalSubTab === 'accessories') {
      const items = getPetAccessoriesCatalog();
      const prog = getHouseProgressData(this.sim);
      const houseLevel = Number(prog?.level || 1);
      const targetPet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0] || null;
      if (targetPet) this.selectedPetId = targetPet.id;
      const ownedSet = this.sim.ownedAccessories instanceof Set ? this.sim.ownedAccessories : new Set();

      const petPickerHtml = this.sim.pets.length > 0
        ? `
          <div class="shop-picker-strip" role="group" aria-label="Tier zum Anprobieren wählen">
            <span class="shop-picker-label">Für:</span>
            ${this.sim.pets.map((p) => {
              const isSel = targetPet && p.id === targetPet.id;
              const wornItem = p.accessory ? items.find((a) => a.id === p.accessory) : null;
              return `
                <button type="button" class="shop-picker-chip${isSel ? ' active' : ''}" data-acc-pet="${escapeHtml(p.id)}">
                  <span>${escapeHtml((SPECIES[p.species] || {}).icon || '🐾')}</span>
                  <span>${escapeHtml(p.name)}</span>
                  ${wornItem ? `<span class="spc-badge">${escapeHtml(wornItem.icon)}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        `
        : '';

      this.el.modalBody.innerHTML = `
        ${petPickerHtml}
        <div class="shop-grid-2col">
          ${items.map((item) => {
            const owned = ownedSet.has(item.id);
            const isBells = item.currency === 'bells';
            const minLvl = Number(item.minHouseLevel || 1);
            const levelLocked = !owned && houseLevel < minLvl;
            const canAfford = isBells ? this.sim.bells >= item.price : this.sim.coins >= item.price;
            const priceLabel = isBells ? `${item.price} 🔔` : `${item.price} ${coinIcon()}`;
            const isWornBySelected = Boolean(owned && targetPet && targetPet.accessory === item.id);
            const badgeHtml = isWornBySelected
              ? `<span class="dfc-pill good">✓ ${escapeHtml(targetPet.name)}</span>`
              : owned
                ? '<span class="dfc-pill soft">✓ Besitz</span>'
                : levelLocked
                  ? `<span class="dfc-pill soft">🔒 St. ${minLvl}</span>`
                  : '';
            let actionBtnHtml = '';
            if (owned && targetPet) {
              actionBtnHtml = isWornBySelected
                ? `<button type="button" class="sheet-btn btn-sage-soft full" data-unequip-acc="${escapeHtml(item.id)}">✓ Aktiv · Ab</button>`
                : `<button type="button" class="sheet-btn btn-sage full" data-equip-acc="${escapeHtml(item.id)}">Anziehen</button>`;
            } else if (levelLocked) {
              actionBtnHtml = `<button type="button" class="sheet-btn btn-soft full" disabled>🔒 St. ${minLvl}</button>`;
            } else {
              actionBtnHtml = `<button type="button" class="sheet-btn btn-gold full" data-buy-acc="${escapeHtml(item.id)}" ${canAfford ? '' : 'disabled'}>${priceLabel}</button>`;
            }
            return `
              <article class="shop-tile${isWornBySelected ? ' is-equipped' : ''}${levelLocked ? ' is-locked' : ''}" title="${escapeHtml(item.desc || item.name)}">
                <div class="shop-icon-stage shop-tile-visual acc-swatch-icon" style="--acc-color:${escapeHtml(item.color || '#e2953d')}" aria-hidden="true">
                  <span class="shop-icon-float">${escapeHtml(item.icon || '🎀')}</span>
                </div>
                <h3 class="shop-tile-title">${escapeHtml(item.name)}</h3>
                ${badgeHtml ? `<div class="shop-tile-sub">${badgeHtml}</div>` : ''}
                ${actionBtnHtml}
              </article>
            `;
          }).join('')}
        </div>
      `;
      this.el.modalBody.querySelectorAll('[data-acc-pet]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedPetId = btn.dataset.accPet;
          const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
          this.renderModalContent();
          if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
        });
      });
      this.el.modalBody.querySelectorAll('[data-buy-acc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const accId = btn.dataset.buyAcc;
          const res = this.sim.buyAccessory?.(accId);
          const ok = res === true || Boolean(res && res.ok);
          if (ok) {
            const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0] || null;
            const meta = items.find((i) => i.id === accId);
            if (meta?.currency === 'bells') this.bumpCurrency('bells');
            else this.bumpCurrency('coins');
            this.refreshAll();
            const revealed = this.showCelebrationReveal({
              eyebrow: '✨ Neues 3D-Accessoire!',
              icon: meta?.icon || '👑',
              title: `${meta?.name || 'Accessoire'} erhalten!`,
              subtitle: pet
                ? `${meta?.desc || 'Ein schickes neues Extra!'} Direkt an ${pet.name} ausprobieren?`
                : (meta?.desc || 'Ein zauberhaftes Accessoire für deine Tiere!'),
              whereHint: '📍 Zu finden in: 🐾 Tiere → Tier wählen → Accessoires',
              accent: 'rose',
              primaryLabel: pet ? `${meta?.icon || '👑'} Direkt aufsetzen!` : '✨ Super!',
              onPrimary: pet
                ? () => {
                    this.sim.equipAccessory?.(pet.id, accId);
                    this.closeSheet();
                    this.actions.onFocusPet?.(pet.id);
                    this.actions.onTryNewAccessory?.(pet.id, accId);
                    this.refreshAll();
                  }
                : null,
              secondaryLabel: pet ? 'Später' : null,
              soundKind: 'fanfare'
            });
            if (!revealed) {
              if (pet) this.sim.equipAccessory?.(pet.id, accId);
              this.toast(`${meta?.icon || '👑'} ${meta?.name || 'Accessoire'} gehört jetzt dir!`, 'reward');
              this.refreshAll();
            }
          } else {
            this.toast(formatFriendlyLockReason(res, 'Dieses Accessoire ist gerade noch nicht verfügbar.'));
          }
        });
      });
      this.el.modalBody.querySelectorAll('[data-equip-acc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const accId = btn.dataset.equipAcc;
          const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0];
          if (!pet) return;
          this.sim.equipAccessory?.(pet.id, accId);
          const meta = items.find((i) => i.id === accId);
          this.toast(`${meta?.icon || '👑'} ${pet.name} trägt jetzt ${meta?.name || 'das Accessoire'}!`, 'routine');
          this.refreshAll();
        });
      });
      this.el.modalBody.querySelectorAll('[data-unequip-acc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pet = this.sim.pets.find((p) => p.id === this.selectedPetId) || this.sim.pets[0];
          if (!pet) return;
          this.sim.equipAccessory?.(pet.id, null);
          this.refreshAll();
        });
      });
    } else if (this.modalSubTab === 'rooms') {
      const coinsNow = Math.floor(this.sim.coins || 0);
      const unlocked = this.sim.unlockedRooms;
      const gardenUp = this.sim.gardenUpgraded;
      const expandableRooms = [
        { id: 'kitchen', floorTag: 'EG' },
        { id: 'garden', floorTag: 'Draußen' },
        { id: 'loft', floorTag: '1. OG' },
        { id: 'bedroom', floorTag: '2. OG' },
        { id: 'atelier', floorTag: '2. OG' }
      ];
      this.el.modalBody.innerHTML = `
        <div class="shop-grid-2col">
          ${expandableRooms.map(({ id, floorTag }) => {
            const room = ROOMS[id];
            if (!room) return '';
            const isOpen = unlocked.has(id);
            const reqId = room.requiresRoom;
            const reqMet = !reqId || unlocked.has(reqId);
            const reqIcon = reqId ? (ROOMS[reqId]?.icon || '🔒') : '';
            const reqName = reqId ? (ROOMS[reqId]?.name || reqId) : '';
            const minHouseLevel = Number.isFinite(room.minHouseLevel) ? room.minHouseLevel : 1;
            const curHouseLevel = getHouseProgressData(this.sim).level || 1;
            const levelMet = curHouseLevel >= minHouseLevel;
            const canAfford = coinsNow >= room.unlockCost;
            const disabled = !isOpen && (!reqMet || !levelMet || !canAfford);
            const badgeHtml = isOpen
              ? '<span class="hc-badge good">✓ Offen</span>'
              : !reqMet
                ? `<span class="hc-badge lock">🔒 ${escapeHtml(reqIcon)}</span>`
                : !levelMet
                  ? `<span class="hc-badge lock">🔒 St. ${minHouseLevel}</span>`
                  : `<span class="hc-badge warm">${escapeHtml(floorTag)}</span>`;
            const btnLabel = isOpen
              ? `${room.icon} Ansehen`
              : !reqMet
                ? `🔒 Erst ${escapeHtml(reqName)}`
                : !levelMet
                  ? `🔒 St. ${minHouseLevel}`
                  : `${room.unlockCost} ${coinIcon()}`;
            const iconsLine = ROOM_ICON_HIGHLIGHTS[id] || room.icon;
            return `
              <article class="shop-tile room-visual-tile${isOpen ? ' is-equipped' : (!reqMet || !levelMet) ? ' is-locked' : ''}" title="${escapeHtml(room.description || room.name)}">
                <div class="shop-icon-stage shop-tile-visual" aria-hidden="true">
                  <span class="shop-icon-float">${room.icon}</span>
                </div>
                <h3 class="shop-tile-title">${escapeHtml(room.name)}</h3>
                <div class="shop-tile-sub">
                  ${badgeHtml}
                  <span class="room-picto-row" aria-hidden="true">${iconsLine}</span>
                </div>
                <button type="button" class="sheet-btn ${isOpen ? 'btn-sage' : (!reqMet || !levelMet) ? 'btn-soft' : 'btn-gold'} full" data-room-unlock-btn="${id}" ${disabled ? 'disabled' : ''}>
                  ${btnLabel}
                </button>
              </article>
            `;
          }).join('')}
          <article class="shop-tile room-visual-tile${gardenUp ? ' is-equipped' : ''}" title="${escapeHtml(GARDEN_UPGRADE.description || GARDEN_UPGRADE.name)}">
            <div class="shop-icon-stage shop-tile-visual" aria-hidden="true">
              <span class="shop-icon-float">🏮</span>
            </div>
            <h3 class="shop-tile-title">${escapeHtml(GARDEN_UPGRADE.name)}</h3>
            <div class="shop-tile-sub">
              <span class="hc-badge ${gardenUp ? 'good' : 'warm'}">${gardenUp ? '✓ Offen' : '🌿 Garten'}</span>
              <span class="room-picto-row" aria-hidden="true">${ROOM_ICON_HIGHLIGHTS.treehouse}</span>
            </div>
            <button type="button" class="sheet-btn ${gardenUp ? 'btn-sage' : 'btn-gold'} full" id="btn-unlock-garden" ${!gardenUp && coinsNow < GARDEN_UPGRADE.cost ? 'disabled' : ''}>
              ${gardenUp ? '🌿 Ansehen' : `${GARDEN_UPGRADE.cost} ${coinIcon()}`}
            </button>
          </article>
        </div>
      `;
      this.el.modalBody.querySelectorAll('[data-room-unlock-btn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const roomId = btn.dataset.roomUnlockBtn;
          if (this.sim.unlockedRooms.has(roomId)) {
            this.closeSheet();
            this.actions.onSelectView(roomId);
          } else {
            const res = this.sim.unlockRoom(roomId);
            if (res?.ok) {
              this.closeSheet();
              this.actions.onSelectView(roomId);
            } else if (res?.reason === 'requires_room') {
              const reqName = ROOMS[ROOMS[roomId]?.requiresRoom]?.name || 'Dachboden';
              this.toast(`🔒 Schalte zuerst ${reqName} frei!`);
            } else if (res?.reason === 'insufficient_coins') {
              this.toast('Nicht genug Pfoten-Taler!');
            } else if (res?.reason || res?.message) {
              this.toast(formatFriendlyLockReason(res));
            }
          }
        });
      });
      this.el.modalBody.querySelector('#btn-unlock-garden').addEventListener('click', () => {
        if (gardenUp) {
          this.closeSheet();
          this.actions.onSelectView('garden');
        } else {
          const res = this.sim.unlockGardenUpgrade();
          if (res && res.ok !== false) {
            this.closeSheet();
            this.actions.onSelectView('garden');
          }
        }
      });
    } else if (this.modalSubTab === 'bells') {
      this.renderBellsSheet();
    }
  },

  renderBellsSheet() {
    this.el.modalBody.innerHTML = `
      <div class="shop-grid-2col">
        <article class="shop-tile is-equipped">
          <div class="shop-icon-stage shop-tile-visual" aria-hidden="true"><span class="shop-icon-float">🎁</span></div>
          <h3 class="shop-tile-title">Gratis-Test</h3>
          <div class="shop-tile-sub"><span class="dfc-pill good">+5 🔔 Gratis</span></div>
          <button type="button" class="sheet-btn btn-sage full" id="btn-free-bells">+5 🔔 holen</button>
        </article>
        <article class="shop-tile is-locked">
          <div class="shop-icon-stage shop-tile-visual" aria-hidden="true"><span class="shop-icon-float">🔔</span></div>
          <h3 class="shop-tile-title">20 Glöckchen</h3>
          <div class="shop-tile-sub"><span class="dfc-pill soft">✨ Bald</span></div>
          <button type="button" class="sheet-btn btn-soft full" disabled>Bald im Store</button>
        </article>
      </div>
    `;
    this.el.modalBody.querySelector('#btn-free-bells').addEventListener('click', () => {
      this.sim.addDemoBells(5);
      this.bumpCurrency('bells');
      this.toast('🔔 +5 Goldene Glöckchen geschenkt!', 'reward');
      this.refreshAll();
    });
  },

  renderAdoptSheet() {
    this.el.modalTitle.textContent = '🐾 Tierheim & Adoption';
    const adoptedIds = new Set(this.sim.pets.map((p) => p.id));
    const poolFromSim = typeof this.sim.getAvailableAdoptionPool === 'function'
      ? this.sim.getAvailableAdoptionPool()
      : null;
    const available = Array.isArray(poolFromSim)
      ? poolFromSim.filter((p) => p && !adoptedIds.has(p.id))
      : ADOPTION_POOL.filter((p) => !adoptedIds.has(p.id));
    this._renderAdoptContent(available);
  },

  renderAlbumSheet() {
    const stickerProg = getStickerProgressData(this.sim);
    this.el.modalTitle.textContent = '📖 Haus-Buch';
    const normalized = normalizeAlbumSubTab(this.modalSubTab);
    this.modalSubTab = normalized || 'quests';
    if (this.modalSubTab === 'stickers') {
      this.clearUnseenStickers();
    } else if (this.modalSubTab === 'music') {
      this.sim.markMusicUnlocksSeen?.();
      this.sim.unseenTrackUnlocks = 0;
      this.updateMusicBadge(0);
    }
    this._renderModalTabs([
      { id: 'quests', label: '🎯 Ziele' },
      { id: 'stickers', label: `🏅 Sticker (${stickerProg.unlockedCount}/${stickerProg.totalCount})` },
      { id: 'music', label: '🎵 Musik' },
      { id: 'photos', label: `📸 Galerie${this.sim.album.length ? ` (${this.sim.album.length})` : ''}` }
    ]);

    if (this.modalSubTab === 'quests') {
      this._renderQuestsTab();
    } else if (this.modalSubTab === 'music') {
      this._renderJukeboxModal({ keepTitle: true });
    } else if (this.modalSubTab === 'stickers') {
      this._renderStickersTab(stickerProg);
    } else {
      const recentJournal = (this.sim.journal || []).slice(0, 6);
      const comm = this.sim?.activePhotoCommission || null;
      const commRewardParts = [];
      if (comm && (Number(comm.rewardCoins) || 0) > 0) commRewardParts.push(`+${comm.rewardCoins} ${coinIcon()}`);
      if (comm && (Number(comm.rewardBells) || 0) > 0) commRewardParts.push(`+${comm.rewardBells} 🔔`);
      const commissionCardHtml = comm
        ? `
          <section class="photo-commission-card" aria-label="Foto-Auftrag" title="${escapeHtml(comm.hint || '')}">
            <div class="pcc-top">
              <span class="pcc-badge">${escapeHtml(comm.icon || '📸')} ${escapeHtml(comm.from || 'Nachbarn')}</span>
              ${commRewardParts.length ? `<span class="pcc-reward">${commRewardParts.join(' · ')}</span>` : ''}
            </div>
            <h4 class="pcc-title">${escapeHtml(comm.title || 'Schnappschuss')}</h4>
            <button type="button" class="sheet-btn btn-gold pcc-cta" id="btn-commission-snap">📸 Knipsen</button>
          </section>
        `
        : '';
      const photosHtml = !this.sim.album.length
        ? `
          <section class="detail-flat-card gallery-empty-card">
            <div class="gec-icon">📸</div>
            <h4>Dein Foto-Album</h4>
            <button type="button" class="sheet-btn btn-gold" id="btn-snap-now">📸 Foto knipsen</button>
          </section>
        `
        : `
          <div class="polaroid-grid">
            ${this.sim.album.map((photo, idx) => {
              const tilt = ((idx % 3) - 1) * 1.1;
              return `
                <article class="polaroid" style="--tilt:${tilt}deg">
                  <img src="${photo.dataUrl}" alt="${escapeHtml(photo.title)}">
                  <div class="polaroid-caption">${escapeHtml(photo.title)}</div>
                  <div class="polaroid-meta">
                    <span>${'⭐'.repeat(photo.stars)} · +${photo.coins}${coinIcon()}</span>
                    <span>${escapeHtml(photo.dateStr)}</span>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `;
      const outingMemories = Array.isArray(this.sim.outingMemories) ? this.sim.outingMemories.slice(0, 8) : [];
      const guestbookEntries = Array.isArray(this.sim.guestbookEntries) ? this.sim.guestbookEntries.slice(0, 6) : [];
      const chronicleCards = [
        ...outingMemories.map((m) => ({
          icon: m.icon || '🗺️',
          title: m.title || 'Schöner Ausflug',
          badge: m.petName ? `🐾 ${m.petName}` : '✨ Erlebnis',
          ts: Number(m.timestamp) || 0
        })),
        ...guestbookEntries.map((g) => ({
          icon: g.stickerIcon || '🤝',
          title: `${g.houseName || g.friendName || 'Freunde'}: ${g.stickerText || 'Toller Besuch!'}`,
          badge: g.petName && g.hostPetName ? `${g.petName} & ${g.hostPetName}` : '💕 Gästebuch',
          ts: Number(g.timestamp) || 0
        }))
      ]
        .sort((a, b) => b.ts - a.ts)
        .slice(0, 8);

      const chronicleHtml = chronicleCards.length
        ? `
          <section class="detail-flat-card chronicle-card-wrap" style="margin-top:12px" aria-label="Erinnerungs-Chronik">
            <div class="dfc-head">
              <h4>📖 Erinnerungs-Chronik</h4>
              <span class="dfc-pill warm">⭐ ${chronicleCards.length}</span>
            </div>
            <div class="chronicle-grid">
              ${chronicleCards.map((c) => `
                <article class="chronicle-tile">
                  <span class="chronicle-icon" aria-hidden="true">${escapeHtml(c.icon)}</span>
                  <div class="chronicle-body">
                    <strong class="chronicle-title">${escapeHtml(c.title)}</strong>
                    <span class="chronicle-badge">${escapeHtml(c.badge)}</span>
                  </div>
                </article>
              `).join('')}
            </div>
          </section>
        `
        : '';

      const momentsHtml = recentJournal.length
        ? `
          <section class="detail-flat-card" style="margin-top:12px">
            <div class="dfc-head"><h4>📖 Letzte Haus-Momente</h4></div>
            <ul class="detail-moments-list">
              ${recentJournal.map((entry) => `
                <li>
                  <span class="dml-icon">${escapeHtml(entry.icon || '🐾')}</span>
                  <span class="dml-text">${escapeHtml(entry.text || '')}</span>
                  ${entry.timeStr ? `<span class="dml-time">${escapeHtml(entry.timeStr)}</span>` : ''}
                </li>
              `).join('')}
            </ul>
          </section>
        `
        : '';
      this.el.modalBody.innerHTML = `${commissionCardHtml}${photosHtml}${chronicleHtml}${momentsHtml}`;
      const triggerSnap = () => {
        this.closeSheet();
        setTimeout(() => this.actions.onTakePhoto(), 120);
      };
      this.el.modalBody.querySelector('#btn-commission-snap')?.addEventListener('click', triggerSnap);
      this.el.modalBody.querySelector('#btn-snap-now')?.addEventListener('click', triggerSnap);
    }
  },

  renderWeatherSheet() {
    this.el.modalTitle.textContent = '🌤️ Wetter & Jahreszeit';
    const hh = Math.floor(this.sim.hour);
    const mm = Math.floor((this.sim.hour - hh) * 60);
    const clock = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    const seasonKey = SEASON_META[this.sim.season] ? this.sim.season : 'spring';
    const seasonMeta = SEASON_META[seasonKey];
    const seasonMode = this.sim.seasonMode === 'auto' ? 'auto' : 'manual';
    const weatherMode = this.sim.weatherMode || 'auto';
    const activeWeather = this.sim.weather || 'sunny';
    const breezeIcon = seasonKey === 'winter' ? '🌬️' : seasonKey === 'autumn' ? '🍂' : '🍃';
    const rainIcon = seasonKey === 'winter' ? '❄️' : '🌧️';
    const rainName = seasonKey === 'winter' ? 'Schnee' : 'Regen';
    const currentWeatherLabel = activeWeather === 'storm'
      ? '⛈️ Gewitter'
      : activeWeather === 'rain'
        ? `${rainIcon} ${rainName}`
        : activeWeather === 'breeze'
          ? `${breezeIcon} Brise`
          : '☀️ Sonne';
    const upperLightRooms = [
      { id: 'loft', icon: '✨', name: 'Dachboden' },
      { id: 'bedroom', icon: '🛏️', name: 'Schlafzimmer' },
      { id: 'atelier', icon: '🫧', name: 'Atelier' }
    ].filter((r) => this.sim.unlockedRooms?.has(r.id));

    this.el.modalBody.innerHTML = `
      <div class="atmo-stack">
        <section class="detail-flat-card atmo-card">
          <div class="dfc-head">
            <h4>🕰️ Tageszeit</h4>
            <span class="dfc-pill warm">${clock}${this.sim.timeMode === 'auto' ? ' · Auto' : ''}</span>
          </div>
          <div class="atmo-tile-grid">
            ${[
              ['auto', '🔄', 'Auto'],
              ['morning', '🌅', 'Morgen'],
              ['noon', '☀️', 'Mittag'],
              ['dusk', '🌇', 'Abend'],
              ['night', '🌙', 'Nacht']
            ].map(([id, icon, label]) => `
              <button type="button" class="atmo-tile${this.sim.timeMode === id ? ' active' : ''}" data-time-mode="${id}">
                <span class="atmo-tile-icon" aria-hidden="true">${icon}</span>
                <span class="atmo-tile-label">${label}</span>
              </button>
            `).join('')}
          </div>
        </section>

        <section class="detail-flat-card atmo-card">
          <div class="dfc-head">
            <h4>🌦️ Wetter</h4>
            <span class="dfc-pill warm">${currentWeatherLabel}${weatherMode === 'auto' ? ' · Auto' : ''}</span>
          </div>
          <div class="atmo-tile-grid">
            ${[
              ['auto', '🔄', 'Auto'],
              ['sunny', '☀️', 'Sonne'],
              ['breeze', breezeIcon, 'Brise'],
              ['rain', rainIcon, rainName],
              ['storm', '⛈️', 'Gewitter']
            ].map(([id, icon, label]) => {
              const isSelected = id === 'auto'
                ? weatherMode === 'auto'
                : (weatherMode !== 'auto' && activeWeather === id);
              const isAutoCurrent = id !== 'auto' && weatherMode === 'auto' && activeWeather === id;
              return `
                <button type="button" class="atmo-tile${isSelected ? ' active' : ''}${isAutoCurrent ? ' atmo-current' : ''}" data-weather="${id}">
                  <span class="atmo-tile-icon" aria-hidden="true">${icon}</span>
                  <span class="atmo-tile-label">${label}</span>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <section class="detail-flat-card atmo-card">
          <div class="dfc-head">
            <h4>🌸 Jahreszeit</h4>
            <span class="dfc-pill good">${seasonMeta.icon} ${seasonMeta.label}${seasonMode === 'auto' ? ' · Auto' : ''}</span>
          </div>
          <div class="atmo-tile-grid">
            ${[
              ['auto', '🔄', 'Auto'],
              ['spring', '🌸', 'Frühling'],
              ['summer', '☀️', 'Sommer'],
              ['autumn', '🍂', 'Herbst'],
              ['winter', '❄️', 'Winter']
            ].map(([id, icon, label]) => {
              const isSelected = id === 'auto'
                ? seasonMode === 'auto'
                : (seasonMode !== 'auto' && seasonKey === id);
              const isAutoCurrent = id !== 'auto' && seasonMode === 'auto' && seasonKey === id;
              return `
                <button type="button" class="atmo-tile${isSelected ? ' active' : ''}${isAutoCurrent ? ' atmo-current' : ''}" data-season-option="${id}">
                  <span class="atmo-tile-icon" aria-hidden="true">${icon}</span>
                  <span class="atmo-tile-label">${label}</span>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        ${upperLightRooms.length ? `
          <section class="detail-flat-card atmo-card">
            <div class="dfc-head">
              <h4>💡 Lampen</h4>
            </div>
            <div class="atmo-tile-grid atmo-lights-grid">
              ${upperLightRooms.map((r) => {
                const isOn = this.sim.roomLights ? this.sim.roomLights[r.id] !== false : true;
                return `
                  <button type="button" class="atmo-tile${isOn ? ' active-soft' : ''}" data-room-light="${r.id}" aria-pressed="${isOn ? 'true' : 'false'}">
                    <span class="atmo-tile-icon" aria-hidden="true">${isOn ? '💡' : '🌙'}</span>
                    <span class="atmo-tile-label">${r.name}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </section>
        ` : ''}

        <section class="detail-flat-card atmo-card">
          <div class="dfc-head">
            <h4>✨ Extras</h4>
          </div>
          <div class="atmo-extras-grid">
            <button type="button" class="sheet-btn btn-gold" id="btn-open-jukebox">🎵 Jukebox</button>
            <button type="button" class="sheet-btn ${this.sim.tvOn ? 'btn-sage-soft' : 'btn-soft'}" id="btn-toggle-tv">${this.sim.tvOn ? '📺 TV: An' : '📺 TV: Aus'}</button>
            <button type="button" class="sheet-btn btn-soft full atmo-reset-btn" id="btn-open-account-from-weather">👤 Konto &amp; Spielstand</button>
          </div>
        </section>
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-time-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        this.actions.onTimeChange(b.dataset.timeMode);
        this.renderModalContent();
      });
    });
    this.el.modalBody.querySelectorAll('[data-weather]').forEach((b) => {
      b.addEventListener('click', () => {
        this.actions.onWeatherChange(b.dataset.weather);
        this.renderModalContent();
      });
    });
    this.el.modalBody.querySelectorAll('[data-season-option]').forEach((b) => {
      b.addEventListener('click', () => {
        const opt = b.dataset.seasonOption;
        if (typeof this.actions.onSeasonModeChange === 'function') {
          this.actions.onSeasonModeChange(opt);
        } else if (opt === 'auto') {
          this.sim.setSeasonMode?.('auto');
        } else {
          this.sim.setSeasonMode?.('manual');
          this.sim.setSeason?.(opt);
        }
        this.renderModalContent();
      });
    });
    this.el.modalBody.querySelectorAll('[data-room-light]').forEach((b) => {
      b.addEventListener('click', () => {
        const roomId = b.dataset.roomLight;
        if (typeof this.actions.onToggleRoomLight === 'function') {
          this.actions.onToggleRoomLight(roomId);
        } else {
          this.sim.toggleRoomLight?.(roomId);
        }
        this.renderModalContent();
      });
    });
    this.el.modalBody.querySelector('#btn-open-jukebox')?.addEventListener('click', () => {
      this.openSheet('jukebox');
    });
    this.el.modalBody.querySelector('#btn-toggle-tv')?.addEventListener('click', () => {
      this.sim.toggleTv();
      this.renderModalContent();
    });
    this.el.modalBody.querySelector('#btn-open-account-from-weather')?.addEventListener('click', () => {
      this._accountResetArmed = false;
      this._accountDeleteArmedSlot = null;
      this.openSheet('account');
    });
  },

  renderMusicSheet({ keepTitle = false } = {}) {
    return this._renderJukeboxModal({ keepTitle });
  },

  _renderAdoptContent(available) {
    if (!available || !available.length) {
      this.el.modalBody.innerHTML = `<section class="detail-flat-card gallery-empty-card"><div class="gec-icon">🎉</div><h4>Alle Tiere eingezogen!</h4></section>`;
      return;
    }
    const prog = getHouseProgressData(this.sim);
    const houseLevel = Number(prog?.level || 1);
    this.el.modalBody.innerHTML = `
      <div class="shop-grid-2col">
        ${available.map((pet) => {
          const sp = SPECIES[pet.species] || { label: pet.species || 'Tier', icon: '🐾' };
          const petCost = Number(pet.cost ?? 95);
          const minLvl = Number(pet.minHouseLevel || 1);
          const levelLocked = houseLevel < minLvl;
          const canAfford = this.sim.coins >= petCost;
          const firstQuirkId = Array.isArray(pet.quirks) ? pet.quirks[0] : null;
          const qMeta = firstQuirkId ? getQuirkMeta(firstQuirkId) : null;
          return `
            <article class="shop-tile${levelLocked ? ' is-locked' : ''}" title="${escapeHtml(pet.bio || pet.name)}">
              <div class="shop-tile-avatar" style="border-color:${escapeHtml(pet.coat || '#e8d8c3')}">
                ${createPetAvatarSvg(pet)}
              </div>
              <h3 class="shop-tile-title">${escapeHtml(pet.name)}</h3>
              <div class="shop-tile-sub">
                <span class="dfc-pill soft">${escapeHtml(sp.icon || '🐾')} ${escapeHtml(sp.label)}</span>
                ${qMeta ? ` <span class="dfc-pill warm" title="${escapeHtml(qMeta.name)}">${escapeHtml(qMeta.icon || '✨')}</span>` : ''}
              </div>
              <button type="button" class="sheet-btn ${levelLocked ? 'btn-soft' : 'btn-gold'} full" data-adopt-id="${escapeHtml(pet.id)}" ${(!levelLocked && canAfford) ? '' : 'disabled'}>
                ${levelLocked ? `🔒 St. ${minLvl}` : `${petCost} ${coinIcon()}`}
              </button>
            </article>
          `;
        }).join('')}
      </div>
    `;
    this.el.modalBody.querySelectorAll('[data-adopt-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = this.sim.adoptPet?.(btn.dataset.adoptId);
        const adoptedPet = res && res.id ? res : (res?.pet || null);
        if (adoptedPet) {
          this.closeSheet();
          this.actions.onFocusPet?.(adoptedPet.id);
        } else if (res && res.ok === false) {
          this.toast(formatFriendlyLockReason(res, 'Adoption gerade noch nicht möglich.'));
        }
      });
    });
  },

  _renderRoomStylesTab() {
    const styles = getRoomStylesCatalog();
    const unlocked = this.sim.unlockedRooms instanceof Set ? this.sim.unlockedRooms : new Set(['living']);
    const styleableRooms = ['living', 'kitchen', 'loft', 'bedroom', 'atelier', 'garden'].filter((id) => unlocked.has(id) && ROOMS[id]);
    if (!styleableRooms.length) styleableRooms.push('living');
    if (!styleableRooms.includes(this._selectedStyleRoomId)) {
      this._selectedStyleRoomId = styleableRooms.includes(this._currentViewId)
        ? this._currentViewId
        : styleableRooms[0];
    }
    const targetRoomId = this._selectedStyleRoomId;
    const targetRoom = ROOMS[targetRoomId] || { name: 'Wohnzimmer', icon: '🛋️' };
    const ownedStyles = this.sim.ownedRoomStyles instanceof Set ? this.sim.ownedRoomStyles : new Set(['classic']);
    const activeStyleId = this.sim.roomStyles?.[targetRoomId] || 'classic';

    const roomPickerHtml = `
      <div class="shop-picker-strip" role="group" aria-label="Zimmer für Stil wählen">
        <span class="shop-picker-label">Zimmer:</span>
        ${styleableRooms.map((rId) => {
          const r = ROOMS[rId];
          const isSel = rId === targetRoomId;
          return `
            <button type="button" class="shop-picker-chip${isSel ? ' active' : ''}" data-style-room="${escapeHtml(rId)}">
              <span>${escapeHtml(r?.icon || '🏠')}</span>
              <span>${escapeHtml(r?.name || rId)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.innerHTML = `
      ${roomPickerHtml}
      <div class="shop-grid-2col">
        ${styles.map((st) => {
          const isFree = Number(st.price || 0) <= 0;
          const owned = isFree || ownedStyles.has(st.id);
          const isActive = activeStyleId === st.id;
          const isBells = st.currency === 'bells';
          const canAfford = isBells ? this.sim.bells >= st.price : this.sim.coins >= st.price;
          const priceLabel = isFree ? 'Gratis' : (isBells ? `${st.price} 🔔` : `${st.price} ${coinIcon()}`);
          let btnHtml = '';
          if (owned) {
            btnHtml = isActive
              ? `<button type="button" class="sheet-btn btn-sage-soft full" disabled>✓ Aktiv</button>`
              : `<button type="button" class="sheet-btn btn-sage full" data-apply-style="${escapeHtml(st.id)}">Anwenden</button>`;
          } else {
            btnHtml = `<button type="button" class="sheet-btn btn-gold full" data-buy-style="${escapeHtml(st.id)}" ${canAfford ? '' : 'disabled'}>${priceLabel}</button>`;
          }
          return `
            <article class="shop-tile room-style-tile${isActive ? ' is-equipped' : ''}" title="${escapeHtml(st.desc || st.name)}">
              <div class="shop-tile-swatch room-style-stage" aria-hidden="true">
                <span class="rss-wall" style="background:${escapeHtml(st.wallHex || '#f4ead8')}"></span>
                <span class="rss-accent" style="background:${escapeHtml(st.accentHex || '#d6b084')}"></span>
                <span class="rss-floor" style="background:${escapeHtml(st.floorHex || '#c99b6d')}"></span>
                <span class="rss-icon">${escapeHtml(st.icon || '🎨')}</span>
              </div>
              <h3 class="shop-tile-title">${escapeHtml(st.name)}</h3>
              ${btnHtml}
            </article>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-style-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._selectedStyleRoomId = btn.dataset.styleRoom;
        const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
        this.renderModalContent();
        if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
      });
    });

    this.el.modalBody.querySelectorAll('[data-buy-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const styleId = btn.dataset.buyStyle;
        const res = this.sim.buyRoomStyle?.(styleId);
        const ok = res === true || Boolean(res && res.ok);
        if (ok) {
          const meta = styles.find((s) => s.id === styleId);
          if (meta?.currency === 'bells') this.bumpCurrency('bells');
          else this.bumpCurrency('coins');
          this.refreshAll();
          const revealed = this.showCelebrationReveal({
            eyebrow: '🎨 Neuer Zimmer-Stil!',
            icon: meta?.icon || '🎨',
            swatch: meta
              ? { wallHex: meta.wallHex, accentHex: meta.accentHex, floorHex: meta.floorHex }
              : null,
            title: `${meta?.name || styleId} erhalten!`,
            subtitle: `${meta?.desc || 'Ein frischer neuer Look für dein Puppenhaus!'} Direkt in ${targetRoom.name} ausprobieren?`,
            whereHint: '📍 Zu finden in: 🛋️ Einrichten → 🎨 Stile',
            accent: 'mint',
            primaryLabel: '🎨 Direkt anwenden!',
            onPrimary: () => {
              this.sim.applyRoomStyle?.(targetRoomId, styleId);
              this.closeSheet();
              this.actions.onSelectView?.(targetRoomId);
              this.refreshAll();
            },
            secondaryLabel: 'Später',
            soundKind: 'fanfare'
          });
          if (!revealed) {
            this.sim.applyRoomStyle?.(targetRoomId, styleId);
            this.toast(`${meta?.icon || '🎨'} Stil „${meta?.name || styleId}“ für ${targetRoom.name} aktiviert!`, 'reward');
            this.actions.onSelectView?.(targetRoomId);
            this.refreshAll();
          }
        } else {
          this.toast(formatFriendlyLockReason(res, 'Dieser Zimmer-Stil ist gerade noch nicht verfügbar.'));
        }
      });
    });

    this.el.modalBody.querySelectorAll('[data-apply-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const styleId = btn.dataset.applyStyle;
        const res = this.sim.applyRoomStyle?.(targetRoomId, styleId);
        if (res && res.ok === false) {
          this.toast(formatFriendlyLockReason(res));
          return;
        }
        const meta = styles.find((s) => s.id === styleId);
        this.toast(`${meta?.icon || '🎨'} ${targetRoom.name} strahlt jetzt im Stil „${meta?.name || styleId}“!`, 'routine');
        this.actions.onSelectView?.(targetRoomId);
        this.refreshAll();
      });
    });
  },

  _renderQuestsTab() {
    const prog = getHouseProgressData(this.sim);
    const journey = getStoryChaptersData(this.sim);
    const curCh = journey.currentChapter;
    const quests = Array.isArray(this.sim.activeQuests) ? this.sim.activeQuests : [];

    this.el.modalBody.innerHTML = `
      <section class="detail-flat-card book-level-row">
        <div class="blb-left">
          <span class="blb-icon">${escapeHtml(prog.icon || '🏡')}</span>
          <div class="blb-copy">
            <strong>Stufe ${prog.level} · ${escapeHtml(prog.title)}</strong>
            <div class="blb-bar-row">
              <div class="bqc-track"><div class="bqc-fill" style="width:${prog.levelPct}%"></div></div>
              <span class="bqc-count">${prog.levelPct}%</span>
            </div>
          </div>
        </div>
        <button type="button" class="sheet-btn btn-soft" id="book-open-progress">🗺️ Reise</button>
      </section>

      ${curCh ? `
        <section class="detail-flat-card book-chapter-lite">
          <div class="bcb-head">
            <span>${escapeHtml(curCh.icon || '📖')} <strong>${escapeHtml(formatChapterTitle(curCh))}</strong></span>
            <span class="bcb-pct">${curCh.doneCount}/${curCh.totalTasks || 1}</span>
          </div>
          <ul class="bcb-tasks">
            ${(curCh.tasks || []).map((t) => `
              <li class="${t.done ? 'done' : ''}">
                <span>${t.done ? '✅' : '○'}</span>
                <span>${escapeHtml(t.label)}</span>
                ${t.progressText ? `<span class="bcb-task-prog">${escapeHtml(t.progressText)}</span>` : ''}
              </li>
            `).join('')}
          </ul>
        </section>
      ` : ''}

      <div class="book-quests-list">
        ${quests.length ? quests.map((q) => {
          const pct = Math.min(100, Math.round(((q.progress || 0) / Math.max(1, q.target || 1)) * 100));
          const reward = q.rewardBells > 0
            ? `+${q.rewardCoins} ${coinIcon()} · +${q.rewardBells} 🔔`
            : `+${q.rewardCoins} ${coinIcon()}`;
          const canClaim = Boolean(q.completed && !q.claimed);
          return `
            <article class="book-quest-lite${canClaim ? ' is-ready' : ''}" title="${escapeHtml(q.hint || q.title || '')}">
              <div class="bql-top">
                <span class="bql-icon">${escapeHtml(q.icon || '🎯')}</span>
                <strong class="bql-title">${escapeHtml(q.title || 'Wunsch')}</strong>
                <span class="bql-reward">${reward}</span>
              </div>
              ${canClaim ? `
                <button type="button" class="sheet-btn btn-gold full bql-claim-btn" data-claim-quest="${escapeHtml(q.id)}">
                  ✨ Abholen (${reward})
                </button>
              ` : `
                <div class="bqc-bar-row">
                  <div class="bqc-track"><div class="bqc-fill" style="width:${pct}%"></div></div>
                  <span class="bqc-count">${Math.min(q.progress || 0, q.target || 1)}/${q.target || 1}</span>
                </div>
              `}
            </article>
          `;
        }).join('') : `<section class="detail-flat-card gallery-empty-card"><div class="gec-icon">✨</div><h4>Alle Ziele geschafft!</h4></section>`}
      </div>
    `;

    this.el.modalBody.querySelector('#book-open-progress')?.addEventListener('click', () => {
      this.openSheet('progress');
    });

    this.el.modalBody.querySelectorAll('[data-claim-quest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.claimQuest;
        const target = (this.sim.activeQuests || []).find((item) => item.id === qId);
        const res = this.sim.claimQuest?.(qId);
        if (res && res.ok === false) return;
        this.bumpCurrency('coins');
        if ((target?.rewardBells || 0) > 0) this.bumpCurrency('bells');
        this.refreshAll();
      });
    });
  },

  _renderStickersTab(stickerProgOverride = null) {
    const prog = stickerProgOverride || getStickerProgressData(this.sim);
    const total = Math.max(1, prog.totalCount || 18);
    const unlocked = Math.max(0, prog.unlockedCount || 0);
    const pct = clampPct((unlocked / total) * 100);
    const allItems = Array.isArray(prog.items) ? [...prog.items] : [];
    // Gesammelte Sticker zuerst für ein stolzes Sammel-Gefühl!
    allItems.sort((a, b) => Number(Boolean(b.unlocked)) - Number(Boolean(a.unlocked)));

    this.el.modalBody.innerHTML = `
      <section class="detail-flat-card sticker-summary-strip">
        <div class="sss-top">
          <span>🏅 <strong>Sticker-Album</strong></span>
          <span class="sss-count">${unlocked} / ${total}</span>
        </div>
        <div class="bqc-track"><div class="bqc-fill" style="width:${pct}%"></div></div>
      </section>

      <div class="sticker-album-grid">
        ${allItems.map((s) => {
          const rewardText = (s.rewardBells || 0) > 0
            ? `+${s.rewardBells} 🔔`
            : (s.rewardCoins || 0) > 0
              ? `+${s.rewardCoins} ${coinIcon()}`
              : '';
          return `
            <button
              type="button"
              class="sticker-visual-card ${s.unlocked ? 'unlocked' : 'locked'}"
              data-sticker-hint="${escapeHtml(s.hint || s.title || '')}"
              data-sticker-title="${escapeHtml(s.title || '')}"
              data-sticker-unlocked="${s.unlocked ? '1' : '0'}"
              title="${escapeHtml(s.hint || s.title || '')}"
            >
              ${s.unlocked ? '<span class="sticker-visual-sparkle" aria-hidden="true">✨</span>' : ''}
              <span class="sticker-visual-icon">
                <span>${escapeHtml(s.icon || '🏅')}</span>
                ${s.unlocked ? '<span class="sat-badge ok" aria-hidden="true">✓</span>' : '<span class="sat-badge lock" aria-hidden="true">🔒</span>'}
              </span>
              <span class="sticker-visual-title">${escapeHtml(s.title || 'Sticker')}</span>
              <span class="sticker-visual-meta">${s.unlocked ? '✓ Gesammelt' : (rewardText || '❓')}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-sticker-hint]').forEach((tile) => {
      tile.addEventListener('click', () => {
        const title = tile.dataset.stickerTitle || 'Sticker';
        const hint = tile.dataset.stickerHint || '';
        const isUnlocked = tile.dataset.stickerUnlocked === '1';
        if (hint) {
          this.toast(isUnlocked ? `🏅 ${title}: ${hint}` : `🔒 ${title} – ${hint}`);
        }
      });
    });
  },

  _renderTricksModal(petId) {
    const pet = this.sim.pets.find((p) => p.id === petId) || this.sim.pets[0];
    if (!pet) return;
    this.selectedPetId = pet.id;
    this.modalSubTab = pet.id;
    this.el.modalTitle.textContent = `🎓 Trick-Studio · ${pet.name}`;

    const stats = getPetLearnedTrickStats(pet);
    const catalog = Array.isArray(TRICKS) ? TRICKS : [];
    const showRes = this._lastTalentShowResult && this._lastTalentShowResult.petId === pet.id
      ? this._lastTalentShowResult
      : null;

    const resultStripHtml = showRes ? (() => {
      const stars = Math.max(1, Math.min(5, Math.round(Number(showRes.stars) || 1)));
      const firstJury = Array.isArray(showRes.jury) && showRes.jury.length ? showRes.jury[0] : null;
      const quoteText = typeof firstJury === 'string'
        ? firstJury
        : (firstJury?.quote || firstJury?.comment || firstJury?.text || 'Wunderbarer Auftritt!');
      const rewardParts = [];
      if ((showRes.coins || 0) > 0) rewardParts.push(`+${showRes.coins} ${coinIcon()}`);
      if ((showRes.bells || 0) > 0) rewardParts.push(`+${showRes.bells} 🔔`);
      return `
        <div class="talent-result-strip" aria-live="polite">
          <div class="trs-top">
            <span class="trs-stars" aria-label="${stars} von 5 Sternen">${'★'.repeat(stars)}<span class="trc-stars-empty">${'☆'.repeat(5 - stars)}</span></span>
            ${rewardParts.length ? `<span class="dfc-pill good">🎉 ${rewardParts.join(' · ')}</span>` : ''}
            <button type="button" class="close-btn trs-close" id="btn-close-talent-result" aria-label="Ergebnis schließen">✕</button>
          </div>
          <p class="trs-quote">„${escapeHtml(quoteText)}“</p>
        </div>
      `;
    })() : '';

    this.el.modalBody.innerHTML = `
      ${this.sim.pets.length > 1 ? `
        <div class="shop-picker-strip" role="tablist" aria-label="Tier für Trick-Studio wählen">
          <span class="shop-picker-label">Tier:</span>
          ${this.sim.pets.map((p) => {
            const pStats = getPetLearnedTrickStats(p);
            const spIcon = (SPECIES[p.species] || {}).icon || '🐾';
            return `
              <button type="button" class="shop-picker-chip${p.id === pet.id ? ' active' : ''}" data-tricks-pet="${escapeHtml(p.id)}">
                <span>${escapeHtml(spIcon)}</span>
                <span>${escapeHtml(p.name)}</span>
                <span class="spc-count">${pStats.learnedCount}/${pStats.totalCount}</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : ''}

      <section class="detail-flat-card talent-card-v16">
        <div class="tcv-top">
          <div class="pet-lite-avatar" style="border-color:${escapeHtml(pet.coat || '#e8d8c3')}">
            ${createPetAvatarSvg(pet)}
          </div>
          <div class="tcv-info">
            <h3 class="tcv-title">🏆 Talent-Show</h3>
            <div class="tcv-pills">
              <span class="dfc-pill warm">🎓 ${stats.learnedCount}/${stats.totalCount} Tricks</span>
              <span class="dfc-pill good">⭐ ${stats.totalStars}/${stats.maxStars}</span>
            </div>
          </div>
        </div>
        ${resultStripHtml}
        <button type="button" class="sheet-btn btn-gold full tcv-cta" id="btn-enter-talent-show">
          🏆 Mit ${escapeHtml(pet.name)} auftreten!
        </button>
      </section>

      <div class="shop-grid-2col tricks-grid-v16">
        ${catalog.map((trick) => {
          const prog = getPetTrickProgress(pet, trick.id);
          const learned = prog.level >= 1;
          const isMastered = prog.level >= 3;
          const rewardCoins = Number(trick.rewardCoins) || 8;
          return `
            <article class="shop-tile trick-tile-v16${isMastered ? ' is-equipped' : (learned ? ' is-learned' : '')}" title="${escapeHtml(trick.desc || trick.name)}">
              <div class="trick-art-stage trick-studio-art" aria-hidden="true">
                ${getTrickArtSvg(trick.id, { coat: pet.coat, species: pet.species, level: prog.level })}
              </div>
              <h3 class="shop-tile-title">${escapeHtml(trick.name)}</h3>
              <div class="trick-tile-stars" aria-label="Stufe ${prog.level} von 3">${formatMasteryStars(prog.level, 3)}</div>
              <div class="shop-tile-sub">
                <span class="dfc-pill warm">+${rewardCoins} ${coinIcon()}</span>
              </div>
              <div class="trick-tile-actions">
                ${isMastered ? `
                  <button type="button" class="sheet-btn btn-sage full" data-perform-trick="${escapeHtml(trick.id)}">✨ Show</button>
                  <button type="button" class="sheet-btn btn-soft trick-tile-sub-btn" data-train-trick="${escapeHtml(trick.id)}" title="Weiter üben" aria-label="${escapeHtml(trick.name)} weiter üben">🎓</button>
                ` : learned ? `
                  <button type="button" class="sheet-btn btn-gold full" data-train-trick="${escapeHtml(trick.id)}">🎓 Üben</button>
                  <button type="button" class="sheet-btn btn-sage-soft trick-tile-sub-btn" data-perform-trick="${escapeHtml(trick.id)}" title="Trick vorführen" aria-label="${escapeHtml(trick.name)} vorführen">✨</button>
                ` : `
                  <button type="button" class="sheet-btn btn-gold full" data-train-trick="${escapeHtml(trick.id)}">🎓 Üben</button>
                `}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-tricks-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.modalSubTab = btn.dataset.tricksPet;
        this._renderTricksModal(btn.dataset.tricksPet);
        if (this.el.modalBody) this.el.modalBody.scrollTop = 0;
      });
    });

    this.el.modalBody.querySelector('#btn-close-talent-result')?.addEventListener('click', () => {
      this._lastTalentShowResult = null;
      this._renderTricksModal(pet.id);
    });

    this.el.modalBody.querySelector('#btn-enter-talent-show')?.addEventListener('click', () => {
      const res = this.actions.onEnterTalentShow?.(pet.id);
      if (res?.ok) {
        this._lastTalentShowResult = { petId: pet.id, ...res };
        this._renderTricksModal(pet.id);
      }
    });

    this.el.modalBody.querySelectorAll('[data-perform-trick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trickId = btn.dataset.performTrick;
        this.closeSheet();
        this.actions.onFocusPet?.(pet.id);
        this.actions.onPerformTrick?.(pet.id, trickId);
      });
    });

    this.el.modalBody.querySelectorAll('[data-train-trick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trickId = btn.dataset.trainTrick;
        this.startTrickTrainer(pet.id, trickId);
      });
    });
  },

  startTrickTrainer(petId, trickId) {
    const pet = this.sim.pets.find((p) => p.id === petId);
    const trick = (Array.isArray(TRICKS) ? TRICKS : []).find((t) => t.id === trickId);
    const overlay = this.el.trickTrainerOverlay;
    if (!pet || !trick || !overlay) return;

    this.stopTrickTrainer();
    this.closeSheet();
    this.el.petDrawer.hidden = true;
    this.hideHoverTooltip(true);
    this.actions.onFocusPet?.(pet.id);

    const diff = Number(trick.difficulty) || 1;
    const perfectHalf = diff === 1 ? 0.13 : diff === 2 ? 0.11 : 0.09;
    const goodHalf = diff === 1 ? 0.24 : diff === 2 ? 0.21 : 0.18;
    const speed = diff === 1 ? 0.92 : diff === 2 ? 1.15 : 1.38;

    this._trickTrainer = {
      petId: pet.id,
      trickId: trick.id,
      trick,
      petName: pet.name,
      round: 0,
      maxRounds: 3,
      hits: 0,
      results: [], // 'perfect' | 'good' | 'miss'
      phase: Math.random() * Math.PI * 2,
      pos: 0.15,
      speed,
      perfectHalf,
      goodHalf,
      pausedUntil: 0,
      finished: false,
      lastTime: performance.now(),
      rafId: null,
      autoCloseTimer: null
    };

    if (this.el.toolBar) this.el.toolBar.hidden = true;
    if (this.el.focusBanner) this.el.focusBanner.hidden = true;

    const perfLeft = Math.round((0.5 - perfectHalf) * 100);
    const perfWidth = Math.round(perfectHalf * 2 * 100);
    const goodLeft = Math.round((0.5 - goodHalf) * 100);
    const goodWidth = Math.round(goodHalf * 2 * 100);

    overlay.innerHTML = `
      <div class="tt-card">
        <div class="tt-head">
          <div class="tt-pet-wrap">
            <span class="pet-chip-avatar">${createPetAvatarSvg(pet)}</span>
            <div>
              <div class="tt-eyebrow">🎓 Trick-Training live</div>
              <div class="tt-title">${escapeHtml(pet.name)} übt „${escapeHtml(trick.icon)} ${escapeHtml(trick.name)}“</div>
            </div>
          </div>
          <div class="tt-head-right">
            <div class="tt-rounds" id="tt-rounds" aria-label="3 Durchgänge">
              <span class="tt-pip active" data-pip="0">1</span>
              <span class="tt-pip" data-pip="1">2</span>
              <span class="tt-pip" data-pip="2">3</span>
            </div>
            <button type="button" class="close-btn tt-close" id="tt-cancel-btn" aria-label="Training beenden">✕</button>
          </div>
        </div>

        <div class="tt-bar-area">
          <div class="tt-feedback" id="tt-feedback" aria-live="polite">Triff die goldene Mitte!</div>
          <div class="tt-track" id="tt-track">
            <div class="tt-zone-good" style="left:${goodLeft}%;width:${goodWidth}%"></div>
            <div class="tt-zone-perfect" style="left:${perfLeft}%;width:${perfWidth}%"></div>
            <div class="tt-center-line"></div>
            <div class="tt-marker" id="tt-marker" style="left:50%">🐾</div>
          </div>
        </div>

        <div class="tt-footer" id="tt-footer">
          <button type="button" class="sheet-btn btn-gold full tt-throw-btn" id="tt-throw-btn">
            🍤 Leckerli werfen! <span class="tt-kbd">(Leertaste)</span>
          </button>
        </div>
      </div>
    `;
    overlay.hidden = false;

    overlay.querySelector('#tt-cancel-btn')?.addEventListener('click', () => {
      this.stopTrickTrainer();
    });
    overlay.querySelector('#tt-throw-btn')?.addEventListener('click', () => {
      this._handleTrickTrainerThrow();
    });

    this._trickTrainer.rafId = requestAnimationFrame((now) => this._tickTrickTrainer(now));
  },

  _tickTrickTrainer(now) {
    const tr = this._trickTrainer;
    if (!tr || tr.finished) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - tr.lastTime) / 1000));
    tr.lastTime = now;

    if (now >= tr.pausedUntil) {
      tr.phase += dt * tr.speed * Math.PI;
      // Sanfte Hin- und Herbewegung zwischen 0.06 und 0.94
      tr.pos = 0.5 + 0.44 * Math.sin(tr.phase);
      const marker = this.el.trickTrainerOverlay?.querySelector('#tt-marker');
      if (marker) {
        marker.style.left = `${(tr.pos * 100).toFixed(2)}%`;
        const dist = Math.abs(tr.pos - 0.5);
        marker.classList.toggle('in-sweet', dist <= tr.perfectHalf);
      }
    }
    tr.rafId = requestAnimationFrame((t) => this._tickTrickTrainer(t));
  },

  _handleTrickTrainerThrow() {
    const tr = this._trickTrainer;
    if (!tr || tr.finished) return;
    const now = performance.now();
    if (now < tr.pausedUntil) return;

    const dist = Math.abs(tr.pos - 0.5);
    let quality = 'miss';
    let feedbackText = '😅 Knapp!';
    if (dist <= tr.perfectHalf) {
      quality = 'perfect';
      feedbackText = '✨ Perfekt!';
      tr.hits++;
    } else if (dist <= tr.goodHalf) {
      quality = 'good';
      feedbackText = '👍 Gut!';
      tr.hits++;
    }
    tr.results.push(quality);

    const overlay = this.el.trickTrainerOverlay;
    const fbEl = overlay?.querySelector('#tt-feedback');
    if (fbEl) {
      fbEl.textContent = feedbackText;
      fbEl.className = `tt-feedback pop-${quality}`;
    }
    const pip = overlay?.querySelector(`[data-pip="${tr.round}"]`);
    if (pip) {
      pip.classList.remove('active');
      pip.classList.add(`res-${quality}`);
      pip.textContent = quality === 'perfect' ? '★' : quality === 'good' ? '✓' : '·';
    }
    const marker = overlay?.querySelector('#tt-marker');
    if (marker) {
      marker.classList.remove('pulse-hit');
      void marker.offsetWidth;
      marker.classList.add('pulse-hit');
    }

    this.actions.onTrickTrainerHit?.(tr.petId, quality, tr.round + 1, tr.maxRounds);

    tr.round++;
    if (tr.round >= tr.maxRounds) {
      this._finishTrickTrainer();
    } else {
      const nextPip = overlay?.querySelector(`[data-pip="${tr.round}"]`);
      if (nextPip) nextPip.classList.add('active');
      tr.pausedUntil = now + 520;
    }
  },

  _finishTrickTrainer() {
    const tr = this._trickTrainer;
    if (!tr || tr.finished) return;
    tr.finished = true;
    if (tr.rafId) {
      cancelAnimationFrame(tr.rafId);
      tr.rafId = null;
    }

    const res = this.actions.onCompleteTrickTraining?.(tr.petId, tr.trickId, tr.hits, tr.maxRounds) || null;
    const overlay = this.el.trickTrainerOverlay;
    if (!overlay) return;

    const pet = this.sim.pets.find((p) => p.id === tr.petId);
    const level = res?.level ?? getPetTrickProgress(pet, tr.trickId).level;
    const coins = Number(res?.coins) || 0;
    const headline = tr.hits === 3
      ? `🌟 Perfektes Training! (${tr.hits}/3)`
      : tr.hits >= 1
        ? `🎉 Toll geübt! (${tr.hits}/3 Treffer)`
        : `💛 Guter Versuch – beim nächsten Mal klappt’s!`;
    const subParts = [];
    if (level > 0) subParts.push(`${tr.trick.name}: ${formatMasteryStars(level, 3)}`);
    if (res?.isNew) subParts.push('Neu gelernt!');
    else if (res?.leveledUp) subParts.push(`Aufgestiegen auf Stufe ${level}!`);
    if (coins > 0) subParts.push(`+${coins} ${coinIcon()}`);

    const fbEl = overlay.querySelector('#tt-feedback');
    if (fbEl) {
      fbEl.innerHTML = `${escapeHtml(headline)}${subParts.length ? `<span class="tt-sub-result"> · ${subParts.join(' · ')}</span>` : ''}`;
      fbEl.className = `tt-feedback pop-${tr.hits >= 2 ? 'perfect' : tr.hits >= 1 ? 'good' : 'miss'}`;
    }

    const footer = overlay.querySelector('#tt-footer');
    if (footer) {
      footer.innerHTML = `
        <div class="tt-done-actions">
          <button type="button" class="sheet-btn btn-soft" id="tt-back-school">🎓 Trick-Studio</button>
          <button type="button" class="sheet-btn btn-gold" id="tt-done-btn">✓ Fertig</button>
        </div>
      `;
      footer.querySelector('#tt-back-school')?.addEventListener('click', () => {
        const pid = tr.petId;
        this.stopTrickTrainer();
        this.openSheet('tricks', pid);
      });
      footer.querySelector('#tt-done-btn')?.addEventListener('click', () => {
        this.stopTrickTrainer();
      });
    }

    tr.autoCloseTimer = setTimeout(() => {
      if (this._trickTrainer === tr) {
        this.stopTrickTrainer();
      }
    }, 4500);
  },

  stopTrickTrainer() {
    const tr = this._trickTrainer;
    if (tr) {
      if (tr.rafId) cancelAnimationFrame(tr.rafId);
      if (tr.autoCloseTimer) clearTimeout(tr.autoCloseTimer);
      this._trickTrainer = null;
    }
    if (this.el.trickTrainerOverlay) {
      this.el.trickTrainerOverlay.hidden = true;
      this.el.trickTrainerOverlay.innerHTML = '';
    }
    if (this.el.toolBar && this.activeTab === 'play' && !this.currentModal) {
      this.el.toolBar.hidden = false;
    }
  },

  _renderMachinesTab() {
    const statuses = getMachineStatusesData(this.sim);
    const builtLevels = statuses.reduce((sum, m) => sum + m.level, 0);
    const totalMaxLevels = statuses.reduce((sum, m) => sum + m.maxLevel, 0) || 18;
    const progressPct = totalMaxLevels > 0 ? clampPct((builtLevels / totalMaxLevels) * 100) : 0;

    this.el.modalBody.innerHTML = `
      <section class="detail-flat-card sticker-summary-strip">
        <div class="sss-top">
          <span>🤖 <strong>Smart-Helfer</strong></span>
          <span class="sss-count">${builtLevels} / ${totalMaxLevels} Stufen</span>
        </div>
        <div class="bqc-track"><div class="bqc-fill" style="width:${progressPct}%"></div></div>
      </section>

      <div class="helper-list-grid">
        ${statuses.map((st) => {
          const { def, level, maxLevel, currentTier, nextTier, unlockedByHouseLevel, canAfford } = st;
          const isMax = level >= maxLevel || !nextTier;
          const isLocked = !unlockedByHouseLevel && level === 0;
          const costHtml = nextTier ? formatMachineCostHtml(nextTier) : '';
          const shortPerk = getShortMachinePerk(def, isMax ? currentTier : nextTier);
          const roomPictoHtml = getRoomPictogramsHtml(def.room ? [def.room] : []);

          let btnHtml = '';
          if (isMax) {
            btnHtml = `<button type="button" class="sheet-btn btn-sage-soft full" disabled>🌟 MAX</button>`;
          } else if (!unlockedByHouseLevel) {
            btnHtml = `<button type="button" class="sheet-btn btn-soft full" disabled>🔒 St. ${def.minHouseLevel}</button>`;
          } else {
            btnHtml = `
              <button type="button" class="sheet-btn ${level >= 1 ? 'btn-sage' : 'btn-gold'} full" data-upgrade-machine="${escapeHtml(def.id)}" ${canAfford ? '' : 'disabled'}>
                ${level === 0 ? `Bauen · ${costHtml}` : `St. ${nextTier.level} · ${costHtml}`}
              </button>
            `;
          }

          return `
            <article class="helper-card helper-visual-card${level >= 1 ? ' is-active' : ''}${isLocked ? ' is-locked' : ''}" data-machine-card="${escapeHtml(def.id)}" title="${escapeHtml(def.desc || def.name)}">
              <div class="hc-top">
                <div class="shop-icon-stage hc-icon" aria-hidden="true">
                  <span class="shop-icon-float">${escapeHtml(def.icon || '🤖')}</span>
                </div>
                <div class="hc-info">
                  <div class="hc-title-row">
                    <h4>${escapeHtml(def.shortName || def.name)}</h4>
                    ${roomPictoHtml ? `<span class="room-picto-row">${roomPictoHtml}</span>` : ''}
                  </div>
                  <div class="hc-title-row">
                    ${renderLevelPipsHtml(level, maxLevel)}
                    ${isMax ? '<span class="hc-badge good">MAX ★</span>' : (isLocked ? `<span class="hc-badge lock">🔒 St. ${def.minHouseLevel}</span>` : '')}
                  </div>
                  <p class="hc-desc">${escapeHtml(shortPerk)}</p>
                </div>
              </div>
              ${btnHtml}
            </article>
          `;
        }).join('')}
      </div>
    `;

    this.el.modalBody.querySelectorAll('[data-upgrade-machine]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const machineId = btn.dataset.upgradeMachine;
        if (!machineId) return;
        if (typeof this.actions.onUpgradeMachine === 'function') {
          this.actions.onUpgradeMachine(machineId);
        } else {
          const res = this.sim.upgradeMachine?.(machineId);
          if (res?.ok) {
            this.bumpCurrency('coins');
            if ((res.tier?.costBells || 0) > 0) this.bumpCurrency('bells');
            this.refreshAll();
          }
        }
      });
    });
  },

  _renderProgressModal() {
    this.el.modalTitle.textContent = '🏆 Haus-Fortschritt';
    const prog = getHouseProgressData(this.sim);
    const journey = getStoryChaptersData(this.sim);
    const nm = prog.nextMilestone;
    const xpText = prog.isMaxLevel
      ? `${prog.xp} XP · Maximalstufe`
      : `${prog.xp} / ${prog.nextLevelXp} XP`;
    const activeChapterId = journey.currentChapter?.id || journey.chapters.find((c) => c.active)?.id || journey.chapters[0]?.id || null;
    const openChapterId = this._expandedProgressChapterId !== undefined
      ? this._expandedProgressChapterId
      : activeChapterId;
    const doneMilestones = prog.milestones.filter((m) => m.done).length;

    this.el.modalBody.innerHTML = `
      <div class="progress-stack-v16">
        <section class="detail-flat-card prog-summary-card">
          <div class="psc-head">
            <div class="psc-badge">
              <span class="psc-icon">${escapeHtml(prog.icon || '🏡')}</span>
              <span class="psc-lvl">St. ${prog.level}</span>
            </div>
            <div class="psc-copy">
              <div class="psc-title-row">
                <h3>${escapeHtml(prog.title)}</h3>
                <span class="dfc-pill warm">${escapeHtml(xpText)}</span>
              </div>
              <div class="blb-bar-row">
                <div class="bqc-track"><div class="bqc-fill" style="width:${prog.levelPct}%"></div></div>
                <span class="bqc-count">${prog.levelPct}%</span>
              </div>
            </div>
          </div>
          ${nm ? `
            <div class="psc-next-goal">
              <div class="psc-ng-head">
                <span class="psc-ng-icon" aria-hidden="true">${escapeHtml(nm.icon || '🎯')}</span>
                <div class="psc-ng-info">
                  <div class="psc-ng-eyebrow">🎯 Nächstes Ziel</div>
                  <strong>${escapeHtml(nm.title)}</strong>
                </div>
                <span class="psc-ng-prog">${formatWithCoins(nm.progressText || `${nm.pct}%`)}</span>
              </div>
              <div class="bqc-track"><div class="bqc-fill" style="width:${nm.pct}%"></div></div>
              ${nm.actionLabel ? `
                <button type="button" class="sheet-btn btn-gold full" id="btn-next-goal-cta">
                  ${escapeHtml(nm.actionLabel)}
                </button>
              ` : ''}
            </div>
          ` : ''}
        </section>

        ${renderMasterPathHtml(this.sim, {
          houseLevel: prog.level || 1,
          petAvatarSvg: this.sim.pets?.[0] ? createPetAvatarSvg(this.sim.pets[0]) : '',
          compact: true
        })}

        ${journey.chapters.length ? `
          <section class="detail-flat-card prog-chapters-card" aria-label="Deine Haus-Reise">
            <div class="dfc-head">
              <h4>📖 Haus-Reise</h4>
              <span class="dfc-pill good">${journey.completedCount}/${journey.totalCount} geschafft</span>
            </div>
            <div class="prog-chapter-list">
              ${journey.chapters.map((ch) => {
                const isOpen = openChapterId === ch.id;
                const statusPill = ch.done
                  ? '<span class="dfc-pill good">✓ Fertig</span>'
                  : ch.active
                    ? '<span class="dfc-pill warm">✨ Aktiv</span>'
                    : `<span class="dfc-pill soft">${ch.pct}%</span>`;
                return `
                  <div class="prog-ch-item${isOpen ? ' is-open' : ''}${ch.done ? ' is-done' : ''}${ch.active ? ' is-active' : ''}">
                    <button type="button" class="prog-ch-toggle" data-toggle-chapter="${escapeHtml(ch.id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                      <span class="pch-icon" aria-hidden="true">${escapeHtml(ch.icon || '📖')}</span>
                      <span class="pch-title">${escapeHtml(formatChapterTitle(ch))}</span>
                      ${statusPill}
                      <span class="pch-chev" aria-hidden="true">${isOpen ? '▾' : '▸'}</span>
                    </button>
                    ${isOpen ? `
                      <div class="prog-ch-body">
                        ${ch.tasks.length ? `
                          <ul class="bcb-tasks">
                            ${ch.tasks.map((t) => `
                              <li class="${t.done ? 'done' : ''}">
                                <span>${t.done ? '✅' : '○'}</span>
                                <span>${escapeHtml(t.label)}</span>
                                ${t.progressText ? `<span class="bcb-task-prog">${escapeHtml(t.progressText)}</span>` : ''}
                              </li>
                            `).join('')}
                          </ul>
                        ` : `<span class="dfc-pill good">✨ Geschafft</span>`}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        ` : ''}

        <section class="detail-flat-card prog-milestones-card">
          <div class="dfc-head">
            <h4>🏅 Meilensteine</h4>
            <span class="dfc-pill soft">${doneMilestones}/${prog.milestones.length}</span>
          </div>
          <div class="prog-ms-list">
            ${prog.milestones.map((m, idx) => `
              <div class="prog-ms-row${m.done ? ' done' : ''}">
                <span class="pms-icon" aria-hidden="true">${escapeHtml(m.icon || '🏅')}</span>
                <div class="pms-body">
                  <div class="pms-top">
                    <strong class="pms-title">${escapeHtml(m.title)}</strong>
                    <span class="pms-status">${formatWithCoins(m.progressText)}</span>
                  </div>
                  <div class="bqc-track"><div class="bqc-fill" style="width:${m.pct}%"></div></div>
                </div>
                ${m.done
                  ? '<span class="pms-done-badge" aria-label="Erreicht">✓</span>'
                  : (m.actionLabel ? `<button type="button" class="sheet-btn btn-soft pms-btn" data-ms-idx="${idx}">${escapeHtml(m.actionLabel)}</button>` : '')}
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    this.el.modalBody.querySelector('#btn-next-goal-cta')?.addEventListener('click', () => {
      this._executeGoalOrAlertAction(nm.actionType, nm.actionTarget, nm);
    });

    this.el.modalBody.querySelectorAll('[data-mp-open-map]').forEach((btn) => {
      btn.addEventListener('click', () => this.openSheet('worldMap'));
    });

    this.el.modalBody.querySelectorAll('[data-mp-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.mpAction || '';
        const hint = btn.dataset.mpHint || '';
        const [kind, target] = action.split(':');
        if (kind === 'outing' && target) {
          this.actions?.onStartOuting?.(target, this.selectedPetId || this.sim.pets?.[0]?.id || null);
        } else if (kind === 'house' && target) {
          if (target === (this.sim.currentHouseId || 'home')) {
            this.closeSheet?.();
          } else if (this.sim.unlockedHouses?.has?.(target)) {
            this.actions?.onSwitchHouse?.(target);
          } else {
            this.openSheet('worldMap');
          }
        } else if (kind === 'social') {
          this.openSheet('worldMap');
          setTimeout(() => {
            const sec = this.el.modalBody?.querySelector?.('#wm-friends-section');
            sec?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
          }, 80);
        } else if (kind === 'rooms') {
          this.openSheet('decorate', 'rooms');
        } else if (kind === 'future') {
          this.toast?.(hint || '✨ Diese Station wartet schon bald auf deiner Reise!');
        }
      });
    });

    this.el.modalBody.querySelectorAll('[data-toggle-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chId = btn.dataset.toggleChapter;
        this._expandedProgressChapterId = openChapterId === chId ? null : chId;
        const prevScroll = this.el.modalBody ? this.el.modalBody.scrollTop : 0;
        this._renderProgressModal();
        if (this.el.modalBody) this.el.modalBody.scrollTop = prevScroll;
      });
    });

    this.el.modalBody.querySelectorAll('[data-ms-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = prog.milestones[Number(btn.dataset.msIdx)];
        if (m) this._executeGoalOrAlertAction(m.actionType, m.actionTarget, m);
      });
    });
  },

  _renderUnlockRoomModal(roomId) {
    const room = ROOMS[roomId];
    if (!room) {
      this.openSheet('decorate', 'rooms');
      return;
    }
    const coinsNow = Math.floor(this.sim.coins || 0);
    const isOpen = this.sim.unlockedRooms.has(roomId);
    const reqId = room.requiresRoom || null;
    const reqRoom = reqId ? ROOMS[reqId] : null;
    const reqMet = !reqId || this.sim.unlockedRooms.has(reqId);
    const minHouseLevel = Number.isFinite(room.minHouseLevel) ? room.minHouseLevel : 1;
    const curHouseLevel = getHouseProgressData(this.sim).level || 1;
    const levelMet = curHouseLevel >= minHouseLevel;
    const canAfford = coinsNow >= room.unlockCost;
    const missing = Math.max(0, room.unlockCost - coinsNow);
    const floorLabel = roomId === 'kitchen'
      ? 'Erdgeschoss · Rechts'
      : roomId === 'garden'
        ? 'Außenbereich'
        : roomId === 'loft'
          ? '1. Obergeschoss'
          : roomId === 'bedroom'
            ? '2. Stock · Links'
            : roomId === 'atelier'
              ? '2. Stock · Rechts'
              : 'Etage';

    this.el.modalTitle.textContent = `${room.icon} ${room.name}`;
    this.el.modalBody.innerHTML = `
      <section class="detail-flat-card unlock-room-v16">
        <div class="urv-hero">
          <div class="shop-icon-stage hc-icon urv-icon" aria-hidden="true">
            <span class="shop-icon-float">${room.icon}</span>
          </div>
          <div class="urv-copy">
            <span class="dfc-pill warm">${escapeHtml(floorLabel)}</span>
            <h3 class="urv-title">${escapeHtml(room.name)}</h3>
            <div class="room-picto-row" aria-hidden="true">${ROOM_ICON_HIGHLIGHTS[roomId] || room.icon}</div>
          </div>
        </div>

        <ul class="urv-check-list">
          ${reqRoom ? `
            <li class="urv-check-row ${reqMet ? 'ok' : 'locked'}">
              <span>${reqMet ? '✅' : '🔒'} ${reqRoom.icon} ${escapeHtml(reqRoom.name)}</span>
              <strong>${reqMet ? 'Freigeschaltet' : 'Zuerst öffnen'}</strong>
            </li>
          ` : ''}
          ${minHouseLevel > 1 ? `
            <li class="urv-check-row ${levelMet ? 'ok' : 'locked'}">
              <span>${levelMet ? '✅' : '⭐'} Haus-Stufe ${minHouseLevel}</span>
              <strong>${levelMet ? `Erreicht (St. ${curHouseLevel})` : `Aktuell St. ${curHouseLevel}`}</strong>
            </li>
          ` : ''}
          <li class="urv-check-row ${canAfford ? 'ok' : 'locked'}">
            <span>${canAfford ? '✅' : '🪙'} Baukosten</span>
            <strong>${room.unlockCost} ${coinIcon()}${canAfford ? '' : ` · noch ${missing}`}</strong>
          </li>
        </ul>

        <div class="urv-actions">
          ${isOpen ? `
            <button type="button" class="sheet-btn btn-sage full urv-btn" id="urc-visit-btn">${room.icon} Jetzt besuchen</button>
          ` : !reqMet && reqId ? `
            <button type="button" class="sheet-btn btn-gold full urv-btn" id="urc-req-btn">Zuerst ${reqRoom.icon} ${escapeHtml(reqRoom.name)}</button>
          ` : !levelMet ? `
            <button type="button" class="sheet-btn btn-gold full urv-btn" id="urc-unlock-btn" disabled>
              🔒 Ab Haus-Stufe ${minHouseLevel}
            </button>
          ` : `
            <button type="button" class="sheet-btn btn-gold full urv-btn" id="urc-unlock-btn" ${canAfford ? '' : 'disabled'}>
              ${canAfford ? `✨ Freischalten · ${room.unlockCost} ${coinIcon()}` : `Noch ${missing} ${coinIcon()} sammeln`}
            </button>
          `}
          <button type="button" class="sheet-btn btn-soft full urv-btn" id="urc-all-rooms">🏡 Alle Räume ansehen</button>
        </div>
      </section>
    `;

    this.el.modalBody.querySelector('#urc-visit-btn')?.addEventListener('click', () => {
      this.closeSheet();
      this.actions.onSelectView?.(roomId);
    });
    this.el.modalBody.querySelector('#urc-req-btn')?.addEventListener('click', () => {
      this._pendingUnlockRoomId = reqId;
      this.openSheet('unlockRoom', reqId);
    });
    this.el.modalBody.querySelector('#urc-unlock-btn')?.addEventListener('click', () => {
      const res = this.sim.unlockRoom?.(roomId);
      if (res?.ok) {
        this.closeSheet();
        this.actions.onSelectView?.(roomId);
      } else if (res?.message) {
        this.toast(`🔒 ${res.message}`);
      } else if (res?.reason === 'requires_room') {
        this.toast(`🔒 Bitte schalte zuerst ${reqRoom?.name || 'den Dachboden'} frei!`);
      } else if (res?.reason === 'house_level_too_low') {
        this.toast(`🔒 Erst ab Haus-Stufe ${minHouseLevel} freischaltbar!`);
      } else if (res?.reason === 'insufficient_coins') {
        this.toast('Nicht genug Pfoten-Taler!');
      }
    });
    this.el.modalBody.querySelector('#urc-all-rooms')?.addEventListener('click', () => {
      this.openSheet('decorate', 'rooms');
    });
  },

  _renderJukeboxModal({ keepTitle = false } = {}) {
    if (!keepTitle) {
      this.el.modalTitle.textContent = '🎵 Haus-Jukebox';
    }

    const state = this.actions.getMusicUiState?.() || {};
    const catalogTracks = Array.isArray(MUSIC_TRACKS) ? MUSIC_TRACKS : [];
    const tracks = Array.isArray(state.tracks) && state.tracks.length ? state.tracks : catalogTracks;
    const unlockedSet =
      this.sim.unlockedTracks instanceof Set
        ? this.sim.unlockedTracks
        : new Set(['pfoten_morgen', 'kuechen_bossa']);
    const currentTrackId = state.currentTrackId || this.sim.activeTrackId || tracks[0]?.id || 'pfoten_morgen';
    const currentTrack =
      state.currentTrack ||
      tracks.find((t) => t.id === currentTrackId) ||
      tracks[0] ||
      {
        id: currentTrackId,
        title: 'Pfoten-Morgen',
        icon: '☀️',
        genre: 'Akustik-Folk',
        accent: '#e2953d'
      };

    const playlistMode = state.playlistMode === 'single' || this.sim.musicMode === 'single' ? 'single' : 'auto';
    const musicEnabled = state.musicEnabled ?? true;
    const sfxEnabled = state.sfxEnabled ?? true;
    const muted = Boolean(state.muted);
    const isPlaying = Boolean(state.isPlaying ?? (musicEnabled && !muted));
    const musicVolume =
      typeof state.musicVolume === 'number' && Number.isFinite(state.musicVolume)
        ? Math.max(0, Math.min(1, state.musicVolume))
        : (typeof this.sim.musicVolume === 'number' ? this.sim.musicVolume : 0.72);
    const volPct = Math.round(musicVolume * 100);

    const unlockedCount = tracks.length
      ? tracks.filter((t) => unlockedSet.has(t.id)).length
      : unlockedSet.size;
    const totalCount = tracks.length || Math.max(8, unlockedCount);
    const progressPct = totalCount > 0 ? Math.min(100, Math.round((unlockedCount / totalCount) * 100)) : 0;

    const heroAccent = currentTrack?.accent || '#e2953d';
    const heroTitle = currentTrack?.title || currentTrack?.name || currentTrackId;
    const heroIcon = currentTrack?.icon || '🎵';
    const heroStyle = getShortMusicStyle(currentTrack);
    const eqClass = isPlaying ? 'playing is-playing' : 'paused';
    const statusLabel = isPlaying ? '▶ Läuft' : muted ? '🔇 Stumm' : '⏸ Pause';

    this.el.modalBody.innerHTML = `
      <div class="jukebox-stack-v16">
        <section class="detail-flat-card jb-hero-v16" style="--track-accent:${escapeHtml(heroAccent)}">
          <div class="jbh-top">
            <div class="jukebox-vinyl ${eqClass}" aria-hidden="true">
              <span class="jukebox-vinyl-label">${escapeHtml(heroIcon)}</span>
            </div>
            <div class="jbh-info">
              <div class="jbh-eyebrow">
                <span class="dfc-pill ${isPlaying ? 'good' : 'soft'}">${escapeHtml(statusLabel)}</span>
                <span class="dfc-pill warm">${escapeHtml(heroStyle)}</span>
                <span class="jukebox-eq ${eqClass}" aria-hidden="true">
                  <span class="eq-bar"></span>
                  <span class="eq-bar"></span>
                  <span class="eq-bar"></span>
                  <span class="eq-bar"></span>
                </span>
              </div>
              <h3 class="jbh-title">${escapeHtml(heroTitle)}</h3>
            </div>
          </div>

          <div class="jbh-transport">
            <button type="button" class="sheet-btn btn-soft jbh-skip" id="jb-prev" title="Vorheriges Stück" aria-label="Vorheriges Stück">⏮</button>
            <button type="button" class="sheet-btn btn-gold jbh-play" id="jb-play-toggle" title="${isPlaying ? 'Musik pausieren' : 'Musik abspielen'}">
              ${isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            <button type="button" class="sheet-btn btn-soft jbh-skip" id="jb-next" title="Nächstes Stück" aria-label="Nächstes Stück">⏭</button>
          </div>

          <div class="jbh-volume">
            <label for="jb-volume">
              <span>🔊</span>
              <strong id="jb-vol-label">${volPct} %</strong>
            </label>
            <input type="range" id="jb-volume" min="0" max="100" step="1" value="${volPct}" aria-label="Musik-Lautstärke">
          </div>

          <div class="jbh-toggles">
            <button type="button" class="atmo-pill${playlistMode === 'auto' ? ' active-soft' : ''}" id="jb-mode-toggle">
              ${playlistMode === 'auto' ? '📻 Mix' : '🔁 Loop'}
            </button>
            <button type="button" class="atmo-pill${sfxEnabled ? ' active-soft' : ''}" id="jb-sfx-toggle">
              ${sfxEnabled ? '🔔 Effekte' : '🔕 Stumm'}
            </button>
          </div>
        </section>

        <section class="detail-flat-card sticker-summary-strip jb-coll-strip" aria-label="Musik-Sammlung">
          <div class="sss-top">
            <span>🎶 <strong>Platten</strong></span>
            <span class="sss-count">${unlockedCount} / ${totalCount}</span>
          </div>
          <div class="bqc-track"><div class="bqc-fill" style="width:${progressPct}%"></div></div>
        </section>

        <div class="jb-track-list-v16">
          ${tracks.length ? tracks.map((track) => {
            const unlocked = unlockedSet.has(track.id);
            const isActive = unlocked && track.id === currentTrackId;
            const accent = track.accent || '#e2953d';
            const title = track.title || track.name || track.id;
            const styleLabel = getShortMusicStyle(track);
            const prog = !unlocked && typeof this.sim.getTrackProgress === 'function'
              ? this.sim.getTrackProgress(track)
              : null;
            const unlockHint = track.unlockHint || track.hint || 'Spiele weiter, um dieses Stück freizuschalten.';
            const lockBadge = prog?.label ? `🔒 ${prog.label}` : '🔒';

            if (unlocked) {
              return `
                <div class="jb-track-row${isActive ? ' active' : ''}${isActive && isPlaying ? ' is-playing' : ''}" style="--track-accent:${escapeHtml(accent)}">
                  <span class="jb-tr-icon${isActive && isPlaying ? ' is-playing' : ''}" aria-hidden="true">${escapeHtml(track.icon || '🎵')}</span>
                  <div class="jb-tr-meta">
                    <strong class="jb-tr-title">${escapeHtml(title)}</strong>
                    <span class="jb-tr-style">${escapeHtml(styleLabel)}</span>
                  </div>
                  <button
                    type="button"
                    class="sheet-btn ${isActive ? 'btn-gold' : 'btn-soft'} jb-tr-btn"
                    data-track-id="${escapeHtml(track.id)}"
                    aria-label="${isActive && isPlaying ? `${escapeHtml(title)} pausieren` : `${escapeHtml(title)} abspielen`}"
                  >${isActive && isPlaying ? '⏸' : '▶'}</button>
                </div>
              `;
            }

            return `
              <button type="button" class="jb-track-row locked" data-locked-hint="${escapeHtml(unlockHint)}" title="${escapeHtml(unlockHint)}" style="--track-accent:${escapeHtml(accent)}">
                <span class="jb-tr-icon locked" aria-hidden="true">🔒</span>
                <div class="jb-tr-meta">
                  <strong class="jb-tr-title">${escapeHtml(title)}</strong>
                  <span class="jb-tr-style">${escapeHtml(styleLabel)}</span>
                </div>
                <span class="jb-tr-lock-pill">${escapeHtml(lockBadge)}</span>
              </button>
            `;
          }).join('') : `
            <section class="detail-flat-card gallery-empty-card">
              <div class="gec-icon">🎵</div>
            </section>
          `}
        </div>
      </div>
    `;

    this.el.modalBody.querySelector('#jb-prev')?.addEventListener('click', () => {
      this.actions.onPrevTrack?.();
    });
    this.el.modalBody.querySelector('#jb-next')?.addEventListener('click', () => {
      this.actions.onNextTrack?.();
    });
    this.el.modalBody.querySelector('#jb-play-toggle')?.addEventListener('click', () => {
      this.actions.onToggleMusic?.();
    });
    this.el.modalBody.querySelector('#jb-mode-toggle')?.addEventListener('click', () => {
      const next = playlistMode === 'auto' ? 'single' : 'auto';
      this.actions.onSetMusicMode?.(next);
    });
    this.el.modalBody.querySelector('#jb-sfx-toggle')?.addEventListener('click', () => {
      this.actions.onToggleSfx?.();
    });

    const volInput = this.el.modalBody.querySelector('#jb-volume');
    const volLabel = this.el.modalBody.querySelector('#jb-vol-label');
    if (volInput) {
      volInput.addEventListener('input', () => {
        const pct = Math.max(0, Math.min(100, Number(volInput.value) || 0));
        if (volLabel) volLabel.textContent = `${pct} %`;
        this.actions.onSetMusicVolume?.(pct / 100, { persist: false });
      });
      volInput.addEventListener('change', () => {
        const pct = Math.max(0, Math.min(100, Number(volInput.value) || 0));
        if (volLabel) volLabel.textContent = `${pct} %`;
        this.actions.onSetMusicVolume?.(pct / 100, { persist: true });
      });
    }

    this.el.modalBody.querySelectorAll('[data-track-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.trackId;
        if (tid === currentTrackId && isPlaying) {
          this.actions.onToggleMusic?.();
        } else {
          this.actions.onSelectTrack?.(tid);
        }
      });
    });

    this.el.modalBody.querySelectorAll('[data-locked-hint]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hint = btn.dataset.lockedHint;
        if (hint) this.toast(`🔒 Noch gesperrt: ${hint}`);
      });
    });
  }
};
