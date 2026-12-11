// Prozedurale WebAudio-Sound- & Cozy-Musik-Engine für „Schnurr & Wusel“
// 100 % WebAudio API – keine externen Audiodateien, startet erst nach User-Gesture.

import { MUSIC_TRACKS } from '../data/catalog.js';
import { COMPOSITIONS, noteToFreq } from './compositions.js';

const STARTER_TRACK_IDS = ['pfoten_morgen', 'kuechen_bossa'];

const NOTE_FREQ = {
  F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, Bb5: 932.33, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98, A6: 1760.00
};

// 5 liebevoll komponierte prozedurale Cozy-Arrangements je Tageszeit & Wetter
const ATMOSPHERE_COMPOSITIONS = {
  // 1. Morgen (6–11 Uhr): Helle Kalimba-/Harfen-Arpeggios in C-Dur & G-Dur
  morning: {
    intervalMs: 2450,
    chords: [
      ['C4', 'E4', 'G4', 'B4', 'D5', 'G5'],
      ['G3', 'B3', 'D4', 'Fs4', 'A4', 'D5'],
      ['A3', 'C4', 'E4', 'G4', 'B4', 'E5'],
      ['F3', 'A3', 'C4', 'E4', 'G4', 'C5'],
      ['C4', 'G4', 'D5', 'E5', 'G5', 'C6'],
      ['G3', 'D4', 'G4', 'A4', 'B4', 'D5'],
      ['D4', 'F4', 'A4', 'C5', 'E5', 'A5'],
      ['G3', 'B3', 'D4', 'G4', 'A4', 'B4']
    ],
    melody: ['G5', 'A5', 'B5', 'C6', 'D6', 'E5', 'G5', 'D5']
  },

  // 2. Tag (11–17 Uhr): Beschwingter Marimba- & Soft-Rhodes-Groove in F-Dur / F-Lydisch
  day: {
    intervalMs: 2600,
    chords: [
      ['F3', 'A3', 'C4', 'E4', 'G4'],
      ['G3', 'B3', 'D4', 'G4', 'A4'],
      ['A3', 'C4', 'E4', 'G4', 'C5'],
      ['F3', 'C4', 'E4', 'A4', 'B4'],
      ['F3', 'A3', 'C4', 'D4', 'G4'],
      ['C3', 'G3', 'C4', 'E4', 'G4'],
      ['D3', 'A3', 'C4', 'F4', 'A4'],
      ['G3', 'D4', 'E4', 'A4', 'B4']
    ],
    melody: ['A5', 'G5', 'F5', 'E5', 'C5', 'D5', 'B5', 'C6', 'G5']
  },

  // 3. Abendrot (17–21 Uhr): Warme goldene Lo-Fi-Jazz7-Akkorde (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
  dusk: {
    intervalMs: 3150,
    chords: [
      ['F3', 'A3', 'C4', 'E4', 'G4'], // Fmaj7(9)
      ['E3', 'G3', 'B3', 'D4', 'G4'], // Em7
      ['D3', 'F3', 'A3', 'C4', 'E4'], // Dm9
      ['C3', 'G3', 'B3', 'D4', 'E4'], // Cmaj7(9)
      ['F3', 'A3', 'C4', 'E4', 'A4'], // Fmaj7
      ['E3', 'G3', 'B3', 'D4', 'Fs4'], // Em9
      ['D3', 'F3', 'A3', 'C4', 'E4'], // Dm9
      ['G2', 'F3', 'A3', 'B3', 'E4']  // G13
    ],
    melody: ['E5', 'D5', 'C5', 'B4', 'A4', 'G4', 'E5', 'G5']
  },

  // 4. Nacht (21–6 Uhr): Verträumtes Celesta-/Spieluhr-Wiegenlied (langsam ~3.8s)
  night: {
    intervalMs: 3800,
    chords: [
      ['C4', 'G4', 'E5', 'B5'],
      ['A3', 'E4', 'C5', 'G5'],
      ['F3', 'C4', 'A4', 'E5'],
      ['G3', 'D4', 'B4', 'D5'],
      ['C4', 'E4', 'G4', 'D5'],
      ['A3', 'E4', 'B4', 'C5'],
      ['F3', 'C4', 'G4', 'A4'],
      ['G3', 'D4', 'A4', 'B4']
    ],
    melody: ['C6', 'B5', 'G5', 'E5', 'D6', 'A5', 'G5', 'E6']
  },

  // 5. Regen: Gemütliche gedämpfte Felt-Piano-Akkorde am warmen Fenster
  rain: {
    intervalMs: 3000,
    chords: [
      ['C3', 'G3', 'D4', 'E4', 'B4'], // Cmaj9
      ['A2', 'E3', 'B3', 'C4', 'G4'], // Am9
      ['F2', 'C3', 'G3', 'A3', 'E4'], // Fmaj9
      ['G2', 'D3', 'A3', 'B3', 'E4'], // G6/9
      ['E3', 'B3', 'D4', 'G4', 'A4'], // Em11
      ['A2', 'E3', 'G3', 'B3', 'C4'], // Am9
      ['D3', 'A3', 'C4', 'E4', 'F4'], // Dm9
      ['G2', 'D3', 'F3', 'A3', 'C4']  // G9sus4
    ],
    melody: ['E5', 'D5', 'B4', 'A4', 'G4', 'C5', 'D5', 'G5']
  }
};

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.ambienceGain = null;
    this.compressor = null;

    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.volume = 0.56;
    this.musicVolume = 0.54;
    this.muted = false;

    this._unlocked = false;
    this._tabHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    this._weather = 'sunny';
    this._hour = 12;
    this._energyMood = 'calm';
    this._atmosphere = 'day';

    // Haus-Jukebox & Multi-Track-Sequenzer-State
    this._playlistMode = 'auto'; // 'auto' | 'single'
    this._unlockedTrackIds = new Set(STARTER_TRACK_IDS);
    this._currentTrackId = STARTER_TRACK_IDS[0];
    this._trackChangeListeners = [];
    this._musicTimer = null;
    this._musicStartTimeout = null;
    this._chordIndex = 0;
    this._barIndex = 0;
    this._cycleCount = 0;
    this._manualTrackLockUntil = 0;

    // Stereo-Raumhall & Musik-Bus Nodes (algorithmischer Convolver-Reverb)
    this._musicBus = null;
    this._musicDryGain = null;
    this._musicReverb = null;
    this._musicReverbSend = null;
    this._musicReverbFilter = null;
    this._reverbImpulse = null;

    // Regen-Ambience Nodes
    this._noiseBuffer = null;
    this._pinkNoiseBuffer = null;
    this._rainSource = null;
    this._rainGain = null;
    this._rainLowpass = null;

    // Rate-Limiting für sanfte, ermüdungsfreie Effekte
    this._lastPurrMs = 0;
    this._lastPetSoundMs = 0;
    this._lastAutoPetSoundMs = 0;
    this._lastPopMs = 0;
    this._lastCoinMs = 0;
    this._voiceVariantCounter = 0;
    this._musicPauseAfterBar = false;

    this._idlePaused = false;

    this._onVisibilityChange = () => {
      this._tabHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
      this._syncGains();
      this._updateRainGain();
      if (this._tabHidden || this._idlePaused) {
        this._stopMusicLoop();
      } else if (this._unlocked && this.musicEnabled && !this.muted) {
        this._startMusicLoop();
      }
    };

    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }
  }

  /**
   * Muss nach einem User-Gesture (Klick / Touch / Keydown) aufgerufen werden.
   * Stürzt niemals ab, falls WebAudio nicht verfügbar oder blockiert ist.
   */
  unlock() {
    try {
      const AudioCtx =
        (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) ||
        null;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();

        // Sanfter Master-Kompressor verhindert Übersteuerung bei vielen Effekten
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -16;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.006;
        this.compressor.release.value = 0.18;

        this.masterGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.ambienceGain = this.ctx.createGain();

        // Musik-Bus mit warmem „Filz & Holz“-Tape-Filter (entfernt alles Schrille) + seidigem Raumhall
        this._musicBus = this.ctx.createGain();
        this._musicBus.gain.value = 1.0;

        this._musicWarmShelf = this.ctx.createBiquadFilter();
        this._musicWarmShelf.type = 'lowshelf';
        this._musicWarmShelf.frequency.value = 230;
        this._musicWarmShelf.gain.value = 2.4;

        this._musicWarmLP = this.ctx.createBiquadFilter();
        this._musicWarmLP.type = 'lowpass';
        this._musicWarmLP.frequency.value = 1680;
        this._musicWarmLP.Q.value = 0.52;

        this._musicDryGain = this.ctx.createGain();
        this._musicDryGain.gain.value = 0.76;

        this._musicBus.connect(this._musicWarmShelf);
        this._musicWarmShelf.connect(this._musicWarmLP);
        this._musicWarmLP.connect(this._musicDryGain);
        this._musicDryGain.connect(this.musicGain);

        // SFX-Bus über samtigen Holzspielzeug-Warmth-Filter (nie wieder grelles Piepen!)
        this._sfxWarmLP = this.ctx.createBiquadFilter();
        this._sfxWarmLP.type = 'lowpass';
        this._sfxWarmLP.frequency.value = 2350;
        this._sfxWarmLP.Q.value = 0.55;
        this.sfxGain.connect(this._sfxWarmLP);
        this._sfxWarmLP.connect(this.masterGain);

        this.musicGain.connect(this.masterGain);
        this.ambienceGain.connect(this.masterGain);
        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);

        this._createNoiseBuffers();
        this._setupMusicReverb();
        this._setupRainAmbience();
      }

      if (this.ctx.state === 'suspended') {
        const p = this.ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }

      this._unlocked = true;
      this._syncGains();
      this._updateRainGain();

      if (this.musicEnabled && !this.muted && !this._tabHidden && !this._idlePaused) {
        this._startMusicLoop();
      }
      return true;
    } catch {
      return false;
    }
  }

  setSfx(enabled) {
    this.sfxEnabled = Boolean(enabled);
    this._syncGains();
  }

  setMusic(enabled) {
    this.musicEnabled = Boolean(enabled);
    this._syncGains();
    if (this.musicEnabled && this._unlocked && !this.muted && !this._tabHidden && !this._idlePaused) {
      this._startMusicLoop();
    } else {
      this._stopMusicLoop();
    }
  }

  setVolume(vol) {
    const v = Number(vol);
    if (!Number.isFinite(v)) return;
    this.volume = Math.max(0, Math.min(1, v));
    this._syncGains();
  }

  toggleMute() {
    this.muted = !this.muted;
    this._syncGains();
    if (this.muted) {
      this._stopMusicLoop();
    } else if (this._unlocked && this.musicEnabled && !this._tabHidden && !this._idlePaused) {
      this._startMusicLoop();
    }
    return this.muted;
  }

  setIdlePaused(paused) {
    const next = Boolean(paused);
    if (this._idlePaused === next) return;
    this._idlePaused = next;
    this._syncGains();
    this._updateRainGain();
    if (this._idlePaused || this._tabHidden) {
      this._stopMusicLoop();
    } else if (this._unlocked && this.musicEnabled && !this.muted) {
      this._startMusicLoop();
    }
  }

  isMuted() {
    return this.muted;
  }

  setWeatherAmbience(weather) {
    this._weather = weather || 'sunny';
    this._updateRainGain();
    this.setAtmosphere(this._hour, this._weather, this._energyMood);
  }

  /**
   * Steuert die dynamische Tageszeit- & Wetter-Musik mit weichem Stimmungswechsel:
   * - rain    (weather === 'rain'): Gedämpftes Felt-Piano + Regenprasseln ans Fenster
   * - morning (6–11 Uhr):           Helle Kalimba-/Harfen-Arpeggios + Vogelzwitschern
   * - day     (11–17 Uhr):          Beschwingter Marimba- & Soft-Rhodes-Groove (F-Dur/Lydisch)
   * - dusk    (17–21 Uhr):          Warme Lo-Fi-Jazz7-Akkorde (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
   * - night   (21–6 Uhr):           Verträumtes Celesta-/Spieluhr-Wiegenlied + Grillen-Zirpen
   */
  setAtmosphere(hour, weather, energyMood = 'calm') {
    if (typeof hour === 'number' && Number.isFinite(hour)) {
      this._hour = ((hour % 24) + 24) % 24;
    }
    if (typeof weather === 'string' && weather) {
      this._weather = weather;
    }
    this._energyMood = energyMood || 'calm';
    this._updateRainGain();

    let nextMood = 'day';
    if (this._weather === 'rain' || this._weather === 'storm') {
      nextMood = 'rain';
    } else if (this._hour >= 6 && this._hour < 11) {
      nextMood = 'morning';
    } else if (this._hour >= 11 && this._hour < 17) {
      nextMood = 'day';
    } else if (this._hour >= 17 && this._hour < 21) {
      nextMood = 'dusk';
    } else {
      nextMood = 'night';
    }

    if (nextMood !== this._atmosphere) {
      this._atmosphere = nextMood;
      // Im Auto-Modus ggf. ein passendes freigeschaltetes Stück bevorzugen (nur ohne frische manuelle Auswahl)
      if (this._playlistMode === 'auto' && Date.now() >= this._manualTrackLockUntil) {
        const preferred = this._pickTrackForAtmosphere(nextMood);
        if (preferred && preferred !== this._currentTrackId && this._unlockedTrackIds.has(preferred)) {
          this.setTrack(preferred, { manual: false });
        }
      }
    }
    return this._atmosphere;
  }

  getAtmosphere() {
    return this._atmosphere;
  }

  // ---------------------------------------------------------------------------
  // Haus-Jukebox API (8 freischaltbare Musikstücke, Auto-Mix & Einzelstück)
  // ---------------------------------------------------------------------------

  getTracks() {
    return Array.isArray(MUSIC_TRACKS) ? MUSIC_TRACKS : [];
  }

  setUnlockedTracks(trackIds) {
    const next = new Set(STARTER_TRACK_IDS);
    if (Array.isArray(trackIds) || trackIds instanceof Set) {
      for (const id of trackIds) {
        if (COMPOSITIONS[id]) next.add(id);
      }
    }
    this._unlockedTrackIds = next;
    if (!this._unlockedTrackIds.has(this._currentTrackId)) {
      this._currentTrackId = STARTER_TRACK_IDS[0];
    }
  }

  _getOrderedUnlockedIds() {
    const ordered = [];
    for (const t of this.getTracks()) {
      if (this._unlockedTrackIds.has(t.id) && COMPOSITIONS[t.id]) {
        ordered.push(t.id);
      }
    }
    return ordered.length ? ordered : [STARTER_TRACK_IDS[0]];
  }

  getCurrentTrackId() {
    return this._currentTrackId;
  }

  getCurrentTrack() {
    return this.getTracks().find((t) => t.id === this._currentTrackId) || this.getTracks()[0] || null;
  }

  setPlaylistMode(mode) {
    this._playlistMode = mode === 'single' ? 'single' : 'auto';
    return this._playlistMode;
  }

  getPlaylistMode() {
    return this._playlistMode;
  }

  setMusicVolume(vol) {
    const v = Number(vol);
    if (!Number.isFinite(v)) return this.musicVolume;
    this.musicVolume = Math.max(0, Math.min(1, v));
    this._syncGains();
    return this.musicVolume;
  }

  getMusicVolume() {
    return this.musicVolume;
  }

  onTrackChange(cb) {
    if (typeof cb === 'function') {
      this._trackChangeListeners.push(cb);
    }
  }

  _notifyTrackChange() {
    const meta = this.getCurrentTrack();
    for (const cb of this._trackChangeListeners) {
      try {
        cb(this._currentTrackId, meta);
      } catch {
        // ignorieren
      }
    }
  }

  setTrack(trackId, { manual = false } = {}) {
    if (!trackId || !COMPOSITIONS[trackId]) return false;
    if (!this._unlockedTrackIds.has(trackId)) return false;

    const changed = trackId !== this._currentTrackId;
    this._currentTrackId = trackId;
    this._barIndex = 0;
    this._cycleCount = 0;
    if (manual) {
      this._manualTrackLockUntil = Date.now() + 90000;
    }

    if (this.ctx && this.musicGain && this.musicEnabled && !this.muted && !this._tabHidden) {
      try {
        const now = this.ctx.currentTime;
        const targetGain = this._getMusicTargetGain();
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setTargetAtTime(Math.min(0.08, targetGain * 0.2), now, 0.08);
        this.musicGain.gain.setTargetAtTime(targetGain, now + 0.22, 0.18);
      } catch {
        // ignorieren
      }
      this._stopMusicLoop();
      this._startMusicLoop(260);
    }

    if (changed || manual) {
      this._notifyTrackChange();
    }
    return true;
  }

  nextTrack() {
    const list = this._getOrderedUnlockedIds();
    const idx = list.indexOf(this._currentTrackId);
    const nextId = list[(idx + 1) % list.length];
    this.setTrack(nextId, { manual: true });
    return nextId;
  }

  prevTrack() {
    const list = this._getOrderedUnlockedIds();
    const idx = list.indexOf(this._currentTrackId);
    const prevId = list[(idx - 1 + list.length) % list.length];
    this.setTrack(prevId, { manual: true });
    return prevId;
  }

  _pickTrackForAtmosphere(mood) {
    const prefMap = {
      rain: ['regen_cafe', 'samtpfoten_lofi', 'dachboden_traum'],
      morning: ['pfoten_morgen', 'garten_walzer', 'kuechen_bossa'],
      day: ['kuechen_bossa', 'wusel_swing', 'pfoten_morgen', 'garten_walzer'],
      dusk: ['samtpfoten_lofi', 'sternen_groove', 'regen_cafe'],
      night: ['dachboden_traum', 'sternen_groove', 'samtpfoten_lofi']
    };
    const prefs = prefMap[mood] || prefMap.day;
    for (const id of prefs) {
      if (this._unlockedTrackIds.has(id)) return id;
    }
    return null;
  }

  _pickNextAutoTrack() {
    const list = this._getOrderedUnlockedIds();
    if (list.length <= 1) return list[0];
    const candidates = list.filter((id) => id !== this._currentTrackId);
    // Leichte Bevorzugung atmosphärischer Tracks, aber echte Rotation durch alle freigeschalteten Stücke!
    const preferred = this._pickTrackForAtmosphere(this._atmosphere);
    if (preferred && candidates.includes(preferred) && Math.random() < 0.4) {
      return preferred;
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  playTrackUnlockFanfare() {
    if (!this._canPlaySfx()) return;
    try {
      const now = this.ctx.currentTime + 0.02;
      const notes = ['C5', 'E5', 'G5', 'B5', 'C6', 'E6'];
      notes.forEach((n, i) => {
        const f = noteToFreq(n);
        if (!f) return;
        const t = now + i * 0.085;
        const osc = this.ctx.createOscillator();
        const over = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const overG = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        over.type = 'sine';
        over.frequency.setValueAtTime(f * 2, t);
        const dur = i === notes.length - 1 ? 0.95 : 0.42;
        const peak = i === notes.length - 1 ? 0.12 : 0.085;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(peak, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        overG.gain.setValueAtTime(0.0001, t);
        overG.gain.linearRampToValueAtTime(peak * 0.35, t + 0.01);
        overG.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.55);
        osc.connect(gain);
        over.connect(overG);
        overG.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        over.start(t);
        osc.stop(t + dur + 0.04);
        over.stop(t + dur * 0.6 + 0.04);
      });
    } catch {
      // ignorieren
    }
  }

  dispose() {
    this._stopMusicLoop();
    if (typeof document !== 'undefined' && document.removeEventListener) {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
    try {
      if (this._rainSource) this._rainSource.stop();
      if (this.ctx && this.ctx.state !== 'closed') {
        this.ctx.close().catch(() => {});
      }
    } catch {
      // ignorieren
    }
  }

  // ---------------------------------------------------------------------------
  // Interne Hilfsmethoden
  // ---------------------------------------------------------------------------

  _canPlaySfx() {
    if (!this.sfxEnabled || this.muted || this._tabHidden) return false;
    if (!this.ctx || !this.sfxGain) return false;
    if (this.ctx.state === 'suspended') {
      try {
        this.ctx.resume().catch(() => {});
      } catch {
        return false;
      }
    }
    return this.ctx.state === 'running';
  }

  _canPlayAmbience() {
    if (this.muted || this._tabHidden || this._idlePaused) return false;
    if (!this.sfxEnabled && !this.musicEnabled) return false;
    if (!this.ctx || !this.ambienceGain || this.ctx.state !== 'running') return false;
    return true;
  }

  _getMusicTargetGain() {
    return this.musicEnabled ? 0.44 * Math.max(0, Math.min(1, this.musicVolume)) : 0.0;
  }

  _syncGains() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const masterTarget = this.muted || this._tabHidden || this._idlePaused ? 0 : this.volume;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(masterTarget, now, 0.04);

      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.64 : 0.0, now, 0.03);

      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(this._getMusicTargetGain(), now, 0.12);

      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.setTargetAtTime(this.sfxEnabled || this.musicEnabled ? 0.78 : 0.0, now, 0.2);
    } catch {
      // ignorieren
    }
  }

  _createNoiseBuffers() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;

    // Weißes Rauschen (1.5 Sekunden)
    const whiteLen = Math.floor(sr * 1.5);
    const whiteBuf = this.ctx.createBuffer(1, whiteLen, sr);
    const whiteData = whiteBuf.getChannelData(0);
    for (let i = 0; i < whiteLen; i++) {
      whiteData[i] = Math.random() * 2 - 1;
    }
    this._noiseBuffer = whiteBuf;

    // Warmes Rosa-Rauschen (3 Sekunden, nahtlos loopbar) für Regen & Rascheln
    const pinkLen = Math.floor(sr * 3.0);
    const pinkBuf = this.ctx.createBuffer(1, pinkLen, sr);
    const pinkData = pinkBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < pinkLen; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.055;
      b6 = w * 0.115926;
      pinkData[i] = Math.max(-1, Math.min(1, sample));
    }
    // Weiches Crossfade an den Loop-Rändern gegen Knackser
    const fadeSamples = Math.min(2048, Math.floor(pinkLen * 0.05));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      const endIdx = pinkLen - fadeSamples + i;
      pinkData[endIdx] = pinkData[endIdx] * (1 - t) + pinkData[i] * t;
    }
    this._pinkNoiseBuffer = pinkBuf;
  }

  /**
   * Erzeugt einmalig eine warme, seidige 1.85s-Stereo-Raumhall-Impulsantwort
   * (Holz-Wohnzimmer / intimer Kammermusik-Saal) mit sicherem Fallback für Mocks.
   */
  _setupMusicReverb() {
    if (!this.ctx || !this._musicBus || !this.musicGain || this._musicReverb) return;
    if (typeof this.ctx.createConvolver !== 'function' || typeof this.ctx.createBuffer !== 'function') {
      return;
    }
    try {
      const sr = this.ctx.sampleRate || 44100;
      const dur = 1.85;
      const len = Math.max(1024, Math.floor(sr * dur));
      const impulse = this.ctx.createBuffer(2, len, sr);
      const chL = impulse.getChannelData(0);
      const chR = impulse.getChannelData(1);

      // Asymmetrische frühe Reflexionen eines warmen Holzzimmers (9–54 ms)
      const earlyTapsL = [
        [0.011, 0.22], [0.019, 0.16], [0.029, 0.12], [0.041, 0.09], [0.053, 0.06]
      ];
      const earlyTapsR = [
        [0.014, 0.21], [0.023, 0.15], [0.033, 0.11], [0.046, 0.08], [0.057, 0.06]
      ];

      // Diffuser, natürlich gedämpfter Nachhall (Höhen klingen weicher & schneller ab als warme Mitten)
      let lpL = 0;
      let lpR = 0;
      let lpL2 = 0;
      let lpR2 = 0;
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const norm = i / len;
        const fadeIn = Math.min(1, t / 0.032);
        const env = fadeIn * Math.pow(1 - norm, 2.3) * Math.exp(-2.65 * norm);

        // Dekorrelierte Stereo-Hallfahne mit progressiver Höhen-Dämpfung
        const rawL = (Math.random() * 2 - 1) * env;
        const rawR = (Math.random() * 2 - 1) * env;
        const alpha = 0.36 - 0.22 * norm; // wird über die Halldauer immer wärmer & samtiger
        lpL += alpha * (rawL - lpL);
        lpR += alpha * (rawR - lpR);
        lpL2 += (alpha * 0.85) * (lpL - lpL2);
        lpR2 += (alpha * 0.85) * (lpR - lpR2);

        chL[i] = lpL2 * 0.58;
        chR[i] = lpR2 * 0.58;
      }

      // Frühe Raumreflexionen weich einmischen
      for (const [sec, amp] of earlyTapsL) {
        const idx = Math.floor(sec * sr);
        if (idx > 0 && idx < len - 2) {
          chL[idx] += amp * 0.5;
          chL[idx + 1] += amp * 0.32;
        }
      }
      for (const [sec, amp] of earlyTapsR) {
        const idx = Math.floor(sec * sr);
        if (idx > 0 && idx < len - 2) {
          chR[idx] += amp * 0.5;
          chR[idx + 1] += amp * 0.32;
        }
      }

      const convolver = this.ctx.createConvolver();
      convolver.buffer = impulse;

      const send = this.ctx.createGain();
      send.gain.value = 0.38; // ~38 % samtiger Wohnzimmer-Hall für weichen Klang

      const wetLP = this.ctx.createBiquadFilter();
      wetLP.type = 'lowpass';
      wetLP.frequency.value = 1950;
      wetLP.Q.value = 0.5;

      (this._musicWarmLP || this._musicBus).connect(send);
      send.connect(convolver);
      convolver.connect(wetLP);
      wetLP.connect(this.musicGain);

      // Dezenter Raumhall-Anteil (~14 %) auch für SFX, damit sie im selben Holzhaus wohnen
      if (this._sfxWarmLP) {
        const sfxRevSend = this.ctx.createGain();
        sfxRevSend.gain.value = 0.14;
        this._sfxWarmLP.connect(sfxRevSend);
        sfxRevSend.connect(convolver);
        this._sfxReverbSend = sfxRevSend;
      }

      this._reverbImpulse = impulse;
      this._musicReverb = convolver;
      this._musicReverbSend = send;
      this._musicReverbFilter = wetLP;
    } catch {
      // Sicherer Fallback auf trockenen Bus ohne Reverb
    }
  }

  /**
   * Routet ein Musik-Instrument ins Stereo-Panorama & auf den Raumhall-Bus.
   * Bass & Kick nutzen dryOnly = true für straffes, warmes Fundament ohne Hall-Matsch.
   */
  _routeMusicNode(node, pan = 0, dryOnly = false) {
    const dest = dryOnly ? this.musicGain : (this._musicBus || this.musicGain);
    if (!node || !dest) return;
    if (
      pan &&
      Math.abs(pan) > 0.004 &&
      this.ctx &&
      typeof this.ctx.createStereoPanner === 'function'
    ) {
      try {
        const panner = this.ctx.createStereoPanner();
        if (panner && panner.pan) {
          panner.pan.value = Math.max(-0.9, Math.min(0.9, pan));
          node.connect(panner);
          panner.connect(dest);
          return;
        }
      } catch {
        // Fallback auf direktes Routing
      }
    }
    node.connect(dest);
  }

  /**
   * Mikro-Timing-Humanizing (±6–12 ms) für lebendiges akustisches Spielgefühl.
   */
  _humanizeTime(t, spreadMs = 8) {
    const minT = this.ctx ? this.ctx.currentTime + 0.004 : 0.004;
    const jitter = ((Math.random() * 2 - 1) * spreadMs) / 1000;
    return Math.max(minT, t + jitter);
  }

  _humanizeVel(amp, pct = 0.055) {
    return Math.max(0.0005, amp * (1 + (Math.random() * 2 - 1) * pct));
  }

  /**
   * Zarter akustischer Geräusch-Transient (Filzhammer, Nylon-Zupfer, Flöten-Atem, Holz-Klopfer).
   */
  _playNoiseTransient(start, dur, filterType, freq, q, peak, pan = 0, dryOnly = false) {
    const buf = this._pinkNoiseBuffer || this._noiseBuffer;
    if (!this.ctx || !buf || !Number.isFinite(freq) || freq <= 20 || peak <= 0.00008 || dur <= 0.002) {
      return;
    }
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(Math.min(12000, Math.max(80, freq)), start);
      if (flt.Q && Number.isFinite(q)) flt.Q.value = q;
      const g = this.ctx.createGain();
      const atk = Math.min(0.008, dur * 0.35);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(peak, start + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      src.connect(flt);
      flt.connect(g);
      this._routeMusicNode(g, pan, dryOnly);
      src.start(start);
      src.stop(start + dur + 0.02);
    } catch {
      // ignorieren
    }
  }

  _setupRainAmbience() {
    if (!this.ctx || !this._pinkNoiseBuffer || this._rainSource) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this._pinkNoiseBuffer;
      src.loop = true;

      // Warmes, gemütliches Regenprasseln ans Fenster (sanft gefiltertes Pink-Noise)
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 190;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1480;
      lp.Q.value = 0.75;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.0;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      gain.connect(this.ambienceGain);
      src.start();

      this._rainSource = src;
      this._rainGain = gain;
      this._rainLowpass = lp;
    } catch {
      // ignorieren
    }
  }

  _updateRainGain() {
    if (!this.ctx || !this._rainGain) return;
    const now = this.ctx.currentTime;
    const isStorm = this._weather === 'storm';
    const wantRain = (this._weather === 'rain' || isStorm) && !this.muted && !this._tabHidden;
    const target = !wantRain ? 0.0 : isStorm ? 0.34 : 0.22;
    try {
      this._rainGain.gain.cancelScheduledValues(now);
      this._rainGain.gain.setTargetAtTime(target, now, 0.45);
      if (this._rainLowpass && this._rainLowpass.frequency) {
        const cutoff = isStorm ? 1850 : 1480;
        this._rainLowpass.frequency.cancelScheduledValues(now);
        this._rainLowpass.frequency.setTargetAtTime(cutoff, now, 0.45);
      }
    } catch {
      // ignorieren
    }
  }

  // ---------------------------------------------------------------------------
  // Mehrstimmiger 8-Track-Cozy-Musik-Sequenzer (A - A' - B - A'' Arrangements)
  // ---------------------------------------------------------------------------

  _getBarDurationMs(comp) {
    const bpm = comp?.bpm || 100;
    const beats = comp?.beatsPerBar || 4;
    // Sanft 14 % gemächlicher für echte Cozy-Entspannung (kein gehetztes Gedudel!)
    return Math.round(((60 / bpm) * 1.14 * beats) * 1000);
  }

  _startMusicLoop(initialDelayMs = 650) {
    if (this._musicTimer !== null || this._musicStartTimeout !== null) return;
    const stepBar = () => {
      if (!this.musicEnabled || this.muted || this._tabHidden) return;
      const comp = COMPOSITIONS[this._currentTrackId] || COMPOSITIONS.pfoten_morgen;
      const barDurMs = this._getBarDurationMs(comp);
      this._musicPauseAfterBar = false;
      if (this.ctx && this.ctx.state === 'running') {
        this._playCurrentTrackBar();
      }
      if (this.musicEnabled && !this.muted && !this._tabHidden) {
        // Nach einem abgeschlossenen 16-Takt-Stück 8 Sek. ruhige Atempause (wie Minecraft / Stardew Valley!)
        const nextDelay = this._musicPauseAfterBar ? barDurMs + 7500 : barDurMs;
        this._musicTimer = setTimeout(() => {
          this._musicTimer = null;
          stepBar();
        }, nextDelay);
      }
    };

    this._musicStartTimeout = setTimeout(() => {
      this._musicStartTimeout = null;
      stepBar();
    }, initialDelayMs);
  }

  _stopMusicLoop() {
    if (this._musicStartTimeout !== null) {
      clearTimeout(this._musicStartTimeout);
      this._musicStartTimeout = null;
    }
    if (this._musicTimer !== null) {
      clearTimeout(this._musicTimer);
      this._musicTimer = null;
    }
  }

  _playCurrentTrackBar() {
    if (!this.ctx || !this.musicGain) return;
    try {
      const comp = COMPOSITIONS[this._currentTrackId] || COMPOSITIONS.pfoten_morgen;
      const bars = comp.bars || [];
      if (!bars.length) return;

      const idx = this._barIndex % bars.length;
      const bar = bars[idx];
      const beatSec = (60 / (comp.bpm || 100)) * 1.14;
      const now = this.ctx.currentTime + 0.04;

      switch (comp.style) {
        case 'folk':
          this._renderFolkBar(now, beatSec, bar, idx);
          break;
        case 'bossa':
          this._renderBossaBar(now, beatSec, bar, idx);
          break;
        case 'waltz':
          this._renderWaltzBar(now, beatSec, bar, idx);
          break;
        case 'lofi':
          this._renderLofiBar(now, beatSec, bar, idx);
          break;
        case 'swing':
          this._renderSwingBar(now, beatSec, bar, idx);
          break;
        case 'jazzBallad':
          this._renderJazzBalladBar(now, beatSec, bar, idx);
          break;
        case 'musicbox':
          this._renderMusicboxBar(now, beatSec, bar, idx);
          break;
        case 'dreamSynth':
          this._renderDreamSynthBar(now, beatSec, bar, idx);
          break;
        default:
          this._renderFolkBar(now, beatSec, bar, idx);
          break;
      }

      // Dezente passende Natur-Ambience
      if (comp.ambience === 'morningBirds' && idx % 4 === 1 && Math.random() < 0.45 && this._canPlayAmbience()) {
        this._playAmbientBirdChirp(now + beatSec * 1.4);
      } else if (comp.ambience === 'nightCrickets' && idx % 4 === 2 && Math.random() < 0.45 && this._canPlayAmbience()) {
        this._playAmbientCricket(now + beatSec * 0.9);
      } else if (comp.ambience === 'softDrops' && Math.random() < 0.45 && this._canPlayAmbience()) {
        this._playRaindropTap(now + beatSec * (0.6 + Math.random() * 2.2));
      }

      this._barIndex = (this._barIndex + 1) % bars.length;
      if (this._barIndex === 0) {
        this._cycleCount += 1;
        this._musicPauseAfterBar = true;
        // Im Auto-Mix nach 1 ruhigen Durchlauf + Atempause sanft zum nächsten freigeschalteten Stück wechseln
        if (this._playlistMode === 'auto' && this._cycleCount >= 1 && this._getOrderedUnlockedIds().length > 1) {
          const nextId = this._pickNextAutoTrack();
          if (nextId && nextId !== this._currentTrackId) {
            this._currentTrackId = nextId;
            this._cycleCount = 0;
            this._notifyTrackChange();
          }
        }
      }
    } catch {
      // ignorieren
    }
  }

  // 1. PFOTEN-MORGEN: Nylon-Akustikgitarre, Konzertharfe, Kalimba, Holzflöten-Duett, Kammerstreicher & Upright-Bass
  _renderFolkBar(now, beat, bar, barIdx) {
    const dyn = bar.dyn || 1.0;

    // Kontrabass (warm mittig, straffes Fundament)
    for (const [b, n, dur, vel = 1] of bar.bass) {
      const f = noteToFreq(n);
      if (f) {
        this._playBass(
          this._humanizeTime(now + b * beat, 5),
          f,
          this._humanizeVel(0.052 * dyn * vel),
          Math.max(0.18, dur * beat),
          'upright'
        );
      }
    }

    // Nylon-Akustikgitarre (luftiges, ruhiges Viertel-Fingerpicking statt dichtem Achtel-Gedudel)
    const pickPattern = [0, 2, 3, 4];
    for (let i = 0; i < 4; i++) {
      const noteName = bar.chord[pickPattern[i] % bar.chord.length];
      const f = noteToFreq(noteName);
      if (f) {
        const baseAmp = i === 0 ? 0.024 : 0.017;
        this._playAcousticGuitar(
          this._humanizeTime(now + i * beat, 9),
          f,
          this._humanizeVel(baseAmp * dyn),
          beat * 1.45,
          -0.24 + (i % 3) * 0.03
        );
      }
    }

    // Warme Kammerstreicher-Schwellungen im A'-, B- & A''-Teil (breites Stereo!)
    if (Array.isArray(bar.pad) && bar.pad.length) {
      bar.pad.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        const pan = bar.pad.length === 1 ? 0 : -0.36 + (idx / Math.max(1, bar.pad.length - 1)) * 0.72;
        this._playStringEnsemble(
          now + idx * 0.035,
          f,
          0.014 * dyn,
          beat * 4.15,
          pan
        );
      });
    }

    // Kalimba-Glitzer & Konzertharfen-Akzente rechts
    if (barIdx >= 4 && bar.chord.length >= 4) {
      const kf = noteToFreq(bar.chord[bar.chord.length - 1]);
      if (kf) {
        this._pluckKalimba(
          this._humanizeTime(now + 1.5 * beat, 9),
          kf * 2,
          this._humanizeVel(0.018 * dyn),
          0.95,
          0.30
        );
      }
      const kf2 = noteToFreq(bar.chord[2]);
      if (kf2) {
        this._pluckKalimba(
          this._humanizeTime(now + 3.5 * beat, 9),
          kf2 * 2,
          this._humanizeVel(0.015 * dyn),
          0.85,
          0.26
        );
      }
    }

    // Fließende Konzertharfen-Fills & Übergangsläufe (rechts)
    if (Array.isArray(bar.fill)) {
      bar.fill.forEach(([b, n, dur, vel = 0.72], idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._playConcertHarp(
            this._humanizeTime(now + b * beat, 7),
            f,
            this._humanizeVel(0.020 * dyn * vel),
            Math.max(0.4, dur * beat * 1.6),
            0.24 + (idx % 3) * 0.05
          );
        }
      });
    }

    // Nur noch 2 hauchzarte Holz-Akzente statt dauerhaftem Achtel-Shaker-Zischen
    if (barIdx >= 4 && barIdx < 14) {
      this._playShaker(this._humanizeTime(now + 1 * beat, 8), 0.005 * dyn, 0.22);
      this._playShaker(this._humanizeTime(now + 3 * beat, 8), 0.006 * dyn, 0.22);
    }
    if (barIdx >= 4 && barIdx < 15) {
      this._playSoftKick(this._humanizeTime(now, 4), 0.024 * dyn);
      if (barIdx >= 8 && barIdx <= 12) {
        this._playSoftKick(this._humanizeTime(now + 2.5 * beat, 5), 0.017 * dyn);
      }
    }

    // Singende Holzflöten-Hauptmelodie (warm zentral-links, Legato!)
    for (const [b, n, dur, vel = 1] of bar.melody) {
      const f = noteToFreq(n);
      if (f) {
        this._playFlute(
          this._humanizeTime(now + b * beat, 8),
          f,
          this._humanizeVel(0.032 * dyn * vel),
          Math.max(0.24, dur * beat * 1.06),
          -0.06
        );
      }
    }

    // Zweite Gegenstimme / Harmonie-Duett (sanft rechts als musikalischer Dialog)
    if (Array.isArray(bar.counter)) {
      for (const [b, n, dur, vel = 0.76] of bar.counter) {
        const f = noteToFreq(n);
        if (!f) continue;
        if (barIdx >= 8) {
          // Im B-Teil & Finale warmes Holzflöten-Duett!
          this._playFlute(
            this._humanizeTime(now + b * beat, 10),
            f,
            this._humanizeVel(0.020 * dyn * vel),
            Math.max(0.24, dur * beat * 1.04),
            0.18
          );
        } else {
          // Im A- & A'-Teil perlendes Harfen-/Okarina-Echo
          this._playConcertHarp(
            this._humanizeTime(now + b * beat, 9),
            f,
            this._humanizeVel(0.017 * dyn * vel),
            Math.max(0.35, dur * beat * 1.25),
            0.22
          );
        }
      }
    }
  }

  // 2. KÜCHEN-BOSSA: Nylon-Bossa-Gitarre, Warmer Suitcase-Rhodes, Vibraphon, Holzflöte & Bossa-Bass
  _renderBossaBar(now, beat, bar, barIdx) {
    const dyn = bar.dyn || 1.0;

    // Bossa-Akustikbass (mittig, trocken & rund)
    for (const [b, n, dur, vel = 1] of bar.bass) {
      const f = noteToFreq(n);
      if (f) {
        this._playBass(
          this._humanizeTime(now + b * beat, 5),
          f,
          this._humanizeVel(0.052 * dyn * vel),
          Math.max(0.18, dur * beat),
          'bossa'
        );
      }
    }

    // Bossa-Clave-Comping auf warmer Nylon-Gitarre (links)
    const compBeats = barIdx % 2 === 0 ? [0, 1.5, 3.0] : [0.5, 2.0, 3.5];
    for (const cb of compBeats) {
      bar.chord.slice(1).forEach((n, idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._playAcousticGuitar(
            this._humanizeTime(now + cb * beat + idx * 0.014, 7),
            f,
            this._humanizeVel(0.018 * dyn),
            beat * 0.92,
            -0.28 + idx * 0.03
          );
        }
      });
    }

    // Samtiger Rhodes-Teppich (leicht rechts)
    bar.chord.slice(0, 4).forEach((n, idx) => {
      const f = noteToFreq(n);
      if (f) {
        this._playRhodes(
          this._humanizeTime(now + idx * 0.022, 6),
          f,
          this._humanizeVel(0.015 * dyn),
          beat * 3.55,
          1320,
          0.20 + idx * 0.03
        );
      }
    });

    // Zarte Kammerstreicher-Wärme im B-Teil & A''
    if (Array.isArray(bar.pad) && bar.pad.length) {
      bar.pad.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        const pan = bar.pad.length === 1 ? 0 : -0.34 + (idx / Math.max(1, bar.pad.length - 1)) * 0.68;
        this._playStringEnsemble(now + idx * 0.03, f, 0.012 * dyn, beat * 4.1, pan);
      });
    }

    // Cozy Bossa Percussion: Soft Cajon-Kick + warmer Holz-Rim-Click + weicher Rosa-Rauschen-Shaker
    [0, 1.5, 2.0, 3.5].forEach((b) => {
      this._playSoftKick(this._humanizeTime(now + b * beat, 5), (b % 2 === 0 ? 0.034 : 0.021) * dyn);
    });
    const rimBeats = barIdx % 2 === 0 ? [0, 1.5, 3.0] : [1.0, 2.5];
    rimBeats.forEach((b) => {
      this._playRimClick(this._humanizeTime(now + b * beat, 6), 0.020 * dyn, -0.16);
    });
    for (let i = 0; i < 8; i++) {
      this._playShaker(
        this._humanizeTime(now + i * 0.5 * beat, 6),
        (i % 2 === 1 ? 0.011 : 0.0065) * dyn,
        0.24
      );
    }

    // Sonnige Hauptmelodie: Luftige Holzflöte + samtiges Vibraphon/Rhodes
    for (const [b, n, dur, vel = 1] of bar.melody) {
      const f = noteToFreq(n);
      if (!f) continue;
      const t = this._humanizeTime(now + b * beat, 8);
      this._playFlute(t, f, this._humanizeVel(0.026 * dyn * vel), Math.max(0.22, dur * beat * 1.04), -0.05);
      this._playVibraphone(t, f, this._humanizeVel(0.017 * dyn * vel), Math.max(0.28, dur * beat * 1.15), 0.08);
    }

    // Seelenwarme Gegenstimme (Rhodes / Nylon-Echo rechts)
    if (Array.isArray(bar.counter)) {
      for (const [b, n, dur, vel = 0.76] of bar.counter) {
        const f = noteToFreq(n);
        if (f) {
          this._playRhodes(
            this._humanizeTime(now + b * beat, 9),
            f,
            this._humanizeVel(0.016 * dyn * vel),
            Math.max(0.28, dur * beat * 1.1),
            1240,
            0.22
          );
        }
      }
    }

    // Übergangs-Fills (glitzernde Konzertharfe / Vibraphon)
    if (Array.isArray(bar.fill)) {
      bar.fill.forEach(([b, n, dur, vel = 0.72], idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._playVibraphone(
            this._humanizeTime(now + b * beat, 7),
            f,
            this._humanizeVel(0.016 * dyn * vel),
            Math.max(0.35, dur * beat * 1.45),
            0.26 + (idx % 2) * 0.06
          );
        }
      });
    }
  }

  // 3. GARTEN-WALZER: 3/4-Studio-Ghibli-Walzer · Kontrabass, warmes Musette-Akkordeon, Pizzicato, Kammerstreicher, Harfe & Flöte
  _renderWaltzBar(now, beat, bar, barIdx) {
    const dyn = bar.dyn || 1.0;

    // 1: Warmer Kontrabass mittig
    for (const [b, n, dur, vel = 1] of bar.bass) {
      const f = noteToFreq(n);
      if (f) {
        this._playBass(
          this._humanizeTime(now + b * beat, 5),
          f,
          this._humanizeVel(0.055 * dyn * vel),
          Math.max(0.25, dur * beat * 1.15),
          'upright'
        );
      }
    }

    // 2 & 3: Luftiger 3/4-Walzer-Puls — Musette-Akkordeon links + Kammer-Pizzicato rechts
    [1, 2].forEach((wb) => {
      const ampScale = (wb === 1 ? 1.0 : 0.8) * dyn;
      bar.chord.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        this._playAccordion(
          this._humanizeTime(now + wb * beat + idx * 0.01, 7),
          f,
          this._humanizeVel(0.014 * ampScale),
          beat * 0.78,
          -0.26 + idx * 0.03
        );
        this._playPizzicato(
          this._humanizeTime(now + wb * beat + idx * 0.008, 7),
          f * (idx === 0 ? 1 : 2),
          this._humanizeVel(0.013 * ampScale),
          beat * 0.52,
          0.26 + idx * 0.03
        );
      });
    });

    // Blühendes Ghibli-Kammerstreicher-Ensemble (ab A' und voll im B-Teil)
    if (Array.isArray(bar.pad) && bar.pad.length) {
      bar.pad.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        const pan = bar.pad.length === 1 ? 0 : -0.38 + (idx / Math.max(1, bar.pad.length - 1)) * 0.76;
        this._playStringEnsemble(now + idx * 0.03, f, 0.015 * dyn, beat * 3.15, pan);
      });
    }

    // Singende Walzer-Melodie: Warme Holzflöte + zarte Celesta
    for (const [b, n, dur, vel = 1] of bar.melody) {
      const f = noteToFreq(n);
      if (!f) continue;
      const t = this._humanizeTime(now + b * beat, 8);
      this._playFlute(t, f, this._humanizeVel(0.029 * dyn * vel), Math.max(0.24, dur * beat * 1.06), -0.05);
      this._ringCelesta(t, f, this._humanizeVel(0.016 * dyn * vel), Math.min(1.8, dur * beat * 1.25), 0.14);
    }

    // Lyrische Gegenstimme (warme Holz-Klarinette / 2. Streicherstimme rechts)
    if (Array.isArray(bar.counter)) {
      for (const [b, n, dur, vel = 0.78] of bar.counter) {
        const f = noteToFreq(n);
        if (!f) continue;
        const t = this._humanizeTime(now + b * beat, 10);
        if (barIdx >= 8) {
          this._playClarinet(t, f, this._humanizeVel(0.019 * dyn * vel), Math.max(0.26, dur * beat * 1.05), 0.20);
        } else {
          this._playStringEnsemble(t, f, this._humanizeVel(0.015 * dyn * vel), Math.max(0.35, dur * beat * 1.1), 0.20);
        }
      }
    }

    // Schwebende Konzertharfen-Walzer-Fills
    if (Array.isArray(bar.fill)) {
      bar.fill.forEach(([b, n, dur, vel = 0.72], idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._playConcertHarp(
            this._humanizeTime(now + b * beat, 7),
            f,
            this._humanizeVel(0.020 * dyn * vel),
            Math.max(0.45, dur * beat * 1.75),
            0.22 + (idx % 3) * 0.06
          );
        }
      });
    }
  }

  // 4. SAMTPFOTEN LO-FI: Samtige Jazz7-Rhodes, Felt-Piano, Vibraphon, Holzflöte, Boom-Bap-Besen & Sub-Bass
  _renderLofiBar(now, beat, bar, barIdx) {
    const dyn = bar.dyn || 1.0;

    // Warmer Sub-Bass (mittig, tief & weich)
    for (const [b, n, dur, vel = 1] of bar.bass) {
      const f = noteToFreq(n);
      if (f) {
        this._playBass(
          this._humanizeTime(now + b * beat, 5),
          f,
          this._humanizeVel(0.056 * dyn * vel),
          Math.max(0.25, dur * beat),
          'sub'
        );
      }
    }

    // Samtige Jazz7-Rhodes (verträumt gerollt, leicht links)
    bar.chord.forEach((n, idx) => {
      const f = noteToFreq(n);
      if (f) {
        this._playRhodes(
          this._humanizeTime(now + idx * 0.036, 7),
          f,
          this._humanizeVel(0.023 * dyn),
          beat * 3.8,
          980,
          -0.24 + idx * 0.04
        );
      }
    });

    // Zweiter intimer Felt-Piano-Akzent auf Beat 2.75 (leicht rechts)
    bar.chord.slice(1).forEach((n, idx) => {
      const f = noteToFreq(n);
      if (f) {
        this._playFeltPiano(
          this._humanizeTime(now + 2.75 * beat + idx * 0.024, 7),
          f,
          this._humanizeVel(0.014 * dyn),
          beat * 1.25,
          0.22 + idx * 0.03
        );
      }
    });

    // Seidige warme Kammerstreicher im A'-, B- & A''-Teil
    if (Array.isArray(bar.pad) && bar.pad.length) {
      bar.pad.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        const pan = bar.pad.length === 1 ? 0 : -0.35 + (idx / Math.max(1, bar.pad.length - 1)) * 0.7;
        this._playStringEnsemble(now + idx * 0.04, f, 0.013 * dyn, beat * 4.15, pan);
      });
    }

    // Cozy Boom-Bap Groove mit weichem Cajon-Kick & echten Rosa-Rauschen-Besen
    [0, 2.5].forEach((b) => this._playSoftKick(this._humanizeTime(now + b * beat, 5), 0.040 * dyn));
    [1.0, 3.0].forEach((b) => this._playBrushSnare(this._humanizeTime(now + b * beat, 7), 0.023 * dyn, 0.10));
    [0, 0.56, 1.0, 1.56, 2.0, 2.56, 3.0, 3.56].forEach((b, i) => {
      this._playShaker(this._humanizeTime(now + b * beat, 6), (i % 2 === 0 ? 0.009 : 0.0055) * dyn, 0.24);
    });

    // Ausdrucksstarker Lo-Fi-Hook: Warmes Vibraphon + samtiges Rhodes
    for (const [b, n, dur, vel = 1] of bar.melody) {
      const f = noteToFreq(n);
      if (!f) continue;
      const t = this._humanizeTime(now + b * beat, 9);
      this._playRhodes(t, f, this._humanizeVel(0.023 * dyn * vel), Math.max(0.32, dur * beat * 1.12), 1200, -0.06);
      this._playVibraphone(t, f, this._humanizeVel(0.014 * dyn * vel), Math.max(0.35, dur * beat * 1.15), 0.10);
    }

    // Luftige Holzflöten- / Felt-Piano-Gegenstimme (rechts)
    if (Array.isArray(bar.counter)) {
      for (const [b, n, dur, vel = 0.76] of bar.counter) {
        const f = noteToFreq(n);
        if (!f) continue;
        const t = this._humanizeTime(now + b * beat, 10);
        if (barIdx >= 4) {
          this._playFlute(t, f, this._humanizeVel(0.017 * dyn * vel), Math.max(0.3, dur * beat * 1.06), 0.20);
        } else {
          this._playFeltPiano(t, f, this._humanizeVel(0.016 * dyn * vel), Math.max(0.35, dur * beat * 1.15), 0.22);
        }
      }
    }

    // Zarte Harfen- / Celesta-Tupfer am Phrasenende
    if (Array.isArray(bar.fill)) {
      bar.fill.forEach(([b, n, dur, vel = 0.68], idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._ringCelesta(
            this._humanizeTime(now + b * beat, 8),
            f,
            this._humanizeVel(0.014 * dyn * vel),
            Math.max(0.45, dur * beat * 1.5),
            0.24 + (idx % 2) * 0.08
          );
        }
      });
    }
  }

  // 5. WUSEL-SWING: Walking-Kontrabass, Swing-Besen, Felt-Piano & Nylon-Comping, Holz-Klarinette, Marimba & Vibraphon
  _renderSwingBar(now, beat, bar, barIdx) {
    const dyn = bar.dyn || 1.0;

    // Durchlaufender akustischer Walking-Bass (mittig)
    for (const [b, n, dur, vel = 1] of bar.bass) {
      const f = noteToFreq(n);
      if (f) {
        this._playBass(
          this._humanizeTime(now + b * beat, 5),
          f,
          this._humanizeVel(0.055 * dyn * vel),
          Math.max(0.18, dur * beat * 0.94),
          'upright'
        );
      }
    }

    // Swing-Comping: Felt-Piano links + Gypsy-Nylon-Gitarre auf 2 & 4
    [1.0, 2.66].forEach((cb) => {
      bar.chord.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._playFeltPiano(
            this._humanizeTime(now + cb * beat + idx * 0.009, 7),
            f,
            this._humanizeVel(0.017 * dyn),
            beat * 0.62,
            -0.26 + idx * 0.03
          );
        }
      });
    });
    [1.0, 3.0].forEach((gb) => {
      bar.chord.slice(1).forEach((n, idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._playAcousticGuitar(
            this._humanizeTime(now + gb * beat + idx * 0.008, 6),
            f,
            this._humanizeVel(0.013 * dyn),
            beat * 0.42,
            0.24
          );
        }
      });
    });

    // Dezenter Streicher-Glanz im B-Teil
    if (Array.isArray(bar.pad) && bar.pad.length) {
      bar.pad.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        const pan = bar.pad.length === 1 ? 0 : -0.34 + (idx / Math.max(1, bar.pad.length - 1)) * 0.68;
        this._playStringEnsemble(now + idx * 0.025, f, 0.011 * dyn, beat * 4.0, pan);
      });
    }

    // Triolischer Jazz-Besen-Swing (seidiges Pink-Noise!) + Holz-Rim-Click
    [0, 1.0, 1.66, 2.0, 3.0, 3.66].forEach((b, i) => {
      this._playBrushRide(
        this._humanizeTime(now + b * beat, 6),
        (i % 3 === 1 ? 0.016 : 0.011) * dyn,
        0.22
      );
    });
    [1.0, 3.0].forEach((b) => this._playRimClick(this._humanizeTime(now + b * beat, 5), 0.014 * dyn, -0.14));

    // Freche warme Holz-Klarinette (kein 8-Bit-Square!) + Palisander-Marimba
    for (const [b, n, dur, vel = 1] of bar.melody) {
      const f = noteToFreq(n);
      if (!f) continue;
      const t = this._humanizeTime(now + b * beat, 8);
      this._playClarinet(t, f, this._humanizeVel(0.028 * dyn * vel), Math.max(0.18, dur * beat * 0.98), -0.06);
      this._strikeMarimba(t, f, this._humanizeVel(0.016 * dyn * vel), 0.24);
    }

    // Swing-Duett-Gegenstimme (Vibraphon / Holzflöte rechts)
    if (Array.isArray(bar.counter)) {
      for (const [b, n, dur, vel = 0.78] of bar.counter) {
        const f = noteToFreq(n);
        if (!f) continue;
        const t = this._humanizeTime(now + b * beat, 9);
        if (barIdx >= 8) {
          this._playFlute(t, f, this._humanizeVel(0.018 * dyn * vel), Math.max(0.2, dur * beat * 0.96), 0.18);
        } else {
          this._playVibraphone(t, f, this._humanizeVel(0.015 * dyn * vel), Math.max(0.24, dur * beat * 1.05), 0.20);
        }
      }
    }

    // Verspielte Swing-Turnaround-Fills
    if (Array.isArray(bar.fill)) {
      bar.fill.forEach(([b, n, dur, vel = 0.74]) => {
        const f = noteToFreq(n);
        if (f) {
          this._playVibraphone(
            this._humanizeTime(now + b * beat, 7),
            f,
            this._humanizeVel(0.016 * dyn * vel),
            Math.max(0.24, dur * beat * 1.25),
            0.26
          );
        }
      });
    }
  }

  // 6. REGEN-CAFÉ: Konzert-Felt-Piano-Ballade, Kontrabass, Jazz-Besen, Cello & Vibraphon-Duett
  _renderJazzBalladBar(now, beat, bar, barIdx) {
    const dyn = bar.dyn || 1.0;

    // Resonanter gezupfter Kontrabass (mittig)
    for (const [b, n, dur, vel = 1] of bar.bass) {
      const f = noteToFreq(n);
      if (f) {
        this._playBass(
          this._humanizeTime(now + b * beat, 6),
          f,
          this._humanizeVel(0.048 * dyn * vel),
          Math.max(0.3, dur * beat),
          'upright'
        );
      }
    }

    // Warm gerolltes Konzert-Felt-Piano-Voicing (leicht links, lebendiger Anschlag)
    bar.chord.forEach((n, idx) => {
      const f = noteToFreq(n);
      if (f) {
        this._playFeltPiano(
          this._humanizeTime(now + idx * 0.052, 7),
          f,
          this._humanizeVel((idx === 0 ? 0.026 : 0.020) * dyn),
          beat * 3.9,
          -0.25 + idx * 0.045
        );
      }
    });

    // Intimes Kammer-Cello & Streicher-Wärme ab A' und im B-Teil
    if (Array.isArray(bar.pad) && bar.pad.length) {
      bar.pad.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        const pan = bar.pad.length === 1 ? -0.22 : -0.34 + (idx / Math.max(1, bar.pad.length - 1)) * 0.68;
        if (idx === 0 && f < 260) {
          this._playCelloPad(now + 0.03, f, 0.016 * dyn, beat * 4.1, pan);
        } else {
          this._playStringEnsemble(now + idx * 0.04, f, 0.013 * dyn, beat * 4.15, pan);
        }
      });
    }

    // Flüsterzarte Jazz-Besen (echtes gefiltertes Pink-Noise)
    [0, 1.0, 2.0, 3.0].forEach((b, idx) => {
      this._playBrushRide(
        this._humanizeTime(now + b * beat, 8),
        (idx % 2 === 1 ? 0.0095 : 0.007) * dyn,
        0.20
      );
    });
    if (barIdx >= 4 && barIdx < 15) {
      this._playBrushSnare(this._humanizeTime(now + 2.0 * beat, 9), 0.011 * dyn, 0.14);
    }

    // Romantische Konzert-Felt-Piano-Obermelodie (warm zentral, Legato)
    for (const [b, n, dur, vel = 1] of bar.melody) {
      const f = noteToFreq(n);
      if (f) {
        this._playFeltPiano(
          this._humanizeTime(now + b * beat, 9),
          f,
          this._humanizeVel(0.033 * dyn * vel),
          Math.max(0.35, dur * beat * 1.25),
          -0.04
        );
      }
    }

    // Gefühlvolle Gegenstimme: Zartes Vibraphon (A/A') & warme Holzflöte im B-Teil
    if (Array.isArray(bar.counter)) {
      for (const [b, n, dur, vel = 0.74] of bar.counter) {
        const f = noteToFreq(n);
        if (!f) continue;
        const t = this._humanizeTime(now + b * beat, 10);
        if (barIdx >= 8 && barIdx <= 12) {
          this._playFlute(t, f, this._humanizeVel(0.017 * dyn * vel), Math.max(0.35, dur * beat * 1.08), 0.22);
        } else {
          this._playVibraphone(t, f, this._humanizeVel(0.015 * dyn * vel), Math.max(0.4, dur * beat * 1.2), 0.22);
        }
      }
    }

    // Zarte Klavier-/Harfen-Regentropfen-Fills
    if (Array.isArray(bar.fill)) {
      bar.fill.forEach(([b, n, dur, vel = 0.65], idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._playConcertHarp(
            this._humanizeTime(now + b * beat, 8),
            f,
            this._humanizeVel(0.016 * dyn * vel),
            Math.max(0.5, dur * beat * 1.6),
            0.24 + (idx % 2) * 0.07
          );
        }
      });
    }
  }

  // 7. DACHBODEN-TRAUM: 3/4-Spieluhr-Fantasie · 3-stimmiges Kammer-Cello, Konzertharfe, Celesta, Holzflöte & Streicher
  _renderMusicboxBar(now, beat, bar, barIdx) {
    const dyn = bar.dyn || 1.0;

    // Warmes mehrstimmiges Kammer-Cello-Fundament (kein Sawtooth!)
    for (const [b, n, dur, vel = 1] of bar.bass) {
      const f = noteToFreq(n);
      if (f) {
        this._playCelloPad(
          now + b * beat,
          f,
          0.032 * dyn * vel,
          Math.max(0.5, dur * beat * 1.08),
          -0.22
        );
      }
    }

    // Fließendes 6-Achtel-Konzertharfen-Arpeggio über den Akkord (schimmernd rechts)
    for (let i = 0; i < 6; i++) {
      const n = bar.chord[i % bar.chord.length];
      const f = noteToFreq(n);
      if (f) {
        this._playConcertHarp(
          this._humanizeTime(now + i * 0.5 * beat, 8),
          f,
          this._humanizeVel((i === 0 ? 0.022 : 0.017) * dyn),
          beat * 1.65,
          0.22 + (i % 3) * 0.05
        );
      }
    }

    // Ätherische Kammerstreicher im A'-, B- & A''-Teil (breites Stereo)
    if (Array.isArray(bar.pad) && bar.pad.length) {
      bar.pad.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        const pan = bar.pad.length === 1 ? 0 : -0.38 + (idx / Math.max(1, bar.pad.length - 1)) * 0.76;
        this._playStringEnsemble(now + idx * 0.04, f, 0.013 * dyn, beat * 3.2, pan);
      });
    }

    // Kristalline Spieluhr-Celesta-Melodie (warm zentral)
    for (const [b, n, dur, vel = 1] of bar.melody) {
      const f = noteToFreq(n);
      if (f) {
        this._ringCelesta(
          this._humanizeTime(now + b * beat, 7),
          f,
          this._humanizeVel(0.028 * dyn * vel),
          Math.min(2.6, Math.max(0.45, dur * beat * 1.45)),
          -0.05
        );
      }
    }

    // Träumerische Gegenstimme: Warme Holzflöte (B/A'') & zartes Felt-Piano (A/A')
    if (Array.isArray(bar.counter)) {
      for (const [b, n, dur, vel = 0.74] of bar.counter) {
        const f = noteToFreq(n);
        if (!f) continue;
        const t = this._humanizeTime(now + b * beat, 10);
        if (barIdx >= 4) {
          this._playFlute(t, f, this._humanizeVel(0.016 * dyn * vel), Math.max(0.35, dur * beat * 1.08), 0.18);
        } else {
          this._playFeltPiano(t, f, this._humanizeVel(0.015 * dyn * vel), Math.max(0.4, dur * beat * 1.25), -0.18);
        }
      }
    }

    // Glitzernde Sternen-Harfen-Verzierungen
    if (Array.isArray(bar.fill)) {
      bar.fill.forEach(([b, n, dur, vel = 0.65], idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._ringCelesta(
            this._humanizeTime(now + b * beat, 8),
            f,
            this._humanizeVel(0.015 * dyn * vel),
            Math.max(0.5, dur * beat * 1.65),
            0.26 + (idx % 2) * 0.07
          );
        }
      });
    }
  }

  // 8. STERNEN-GROOVE: Seidiger Neo-Soul / Cozy Rhodes & Warm Pad Groove (Stardew Valley / Coffee Talk / Animal Crossing)
  _renderDreamSynthBar(now, beat, bar, barIdx) {
    const dyn = bar.dyn || 1.0;

    // Warmer Neo-Soul Finger-Bass (mittig, punchy & rund — kein Sawtooth!)
    for (const [b, n, dur, vel = 1] of bar.bass) {
      const f = noteToFreq(n);
      if (f) {
        this._playBass(
          this._humanizeTime(now + b * beat, 5),
          f,
          this._humanizeVel(0.052 * dyn * vel),
          Math.max(0.18, dur * beat * 0.94),
          'funk'
        );
      }
    }

    // Seidiger, warmer Neo-Soul-Pad-Teppich (breit im Stereo-Raum, Null Retro-Piepsen!)
    bar.chord.forEach((n, idx) => {
      const f = noteToFreq(n);
      if (!f) return;
      const pan = -0.34 + (idx / Math.max(1, bar.chord.length - 1)) * 0.68;
      this._playDreamSynth(now + idx * 0.02, f, 0.014 * dyn, beat * 4.05, false, pan);
    });

    // Gefühlsbetontes Suitcase-Rhodes-Comping (links, sanft synkopiert)
    [0, 2.5].forEach((rb, rIdx) => {
      bar.chord.slice(1).forEach((n, idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._playRhodes(
            this._humanizeTime(now + rb * beat + idx * 0.016, 7),
            f,
            this._humanizeVel((rIdx === 0 ? 0.016 : 0.012) * dyn),
            beat * (rIdx === 0 ? 1.85 : 1.3),
            1280,
            -0.24 + idx * 0.03
          );
        }
      });
    });

    // Zusätzlicher seidiger Kammerstreicher-Glanz im A'-, B- & A''-Teil
    if (Array.isArray(bar.pad) && bar.pad.length) {
      bar.pad.forEach((n, idx) => {
        const f = noteToFreq(n);
        if (!f) return;
        const pan = bar.pad.length === 1 ? 0 : -0.36 + (idx / Math.max(1, bar.pad.length - 1)) * 0.72;
        this._playStringEnsemble(now + idx * 0.035, f, 0.011 * dyn, beat * 4.15, pan);
      });
    }

    // Zartes Sternen-Harfen-/Kalimba-Arpeggio (rechts, dezent & funkelnd)
    const arpSteps = barIdx >= 4 ? 8 : 4;
    const arpStepBeats = 4 / arpSteps;
    for (let i = 0; i < arpSteps; i++) {
      const n = bar.chord[i % bar.chord.length];
      const f = noteToFreq(n);
      if (f) {
        this._playConcertHarp(
          this._humanizeTime(now + i * arpStepBeats * beat, 7),
          f * 2,
          this._humanizeVel(0.0105 * dyn),
          beat * 0.85,
          0.26 + (i % 3) * 0.04
        );
      }
    }

    // Cozy Neo-Soul Groove: Weicher Cajon-Kick, seidige Besen-Snare & sanfter Shaker
    [0, 2.0].forEach((b) => this._playSoftKick(this._humanizeTime(now + b * beat, 5), 0.040 * dyn));
    if (barIdx >= 4) {
      this._playSoftKick(this._humanizeTime(now + 2.75 * beat, 6), 0.022 * dyn);
    }
    [1.0, 3.0].forEach((b) => this._playBrushSnare(this._humanizeTime(now + b * beat, 6), 0.020 * dyn, 0.12));
    for (let i = 0; i < 8; i++) {
      this._playShaker(
        this._humanizeTime(now + i * 0.5 * beat, 6),
        (i % 2 === 1 ? 0.010 : 0.0055) * dyn,
        0.24
      );
    }

    // Seidige Neo-Soul-Melodie: Warmes Rhodes/Vibraphon-Lead (warm zentral)
    for (const [b, n, dur, vel = 1] of bar.melody) {
      const f = noteToFreq(n);
      if (!f) continue;
      const t = this._humanizeTime(now + b * beat, 8);
      this._playDreamSynth(t, f, this._humanizeVel(0.024 * dyn * vel), Math.max(0.24, dur * beat * 1.08), true, -0.05);
      this._playVibraphone(t, f, this._humanizeVel(0.013 * dyn * vel), Math.max(0.3, dur * beat * 1.15), 0.09);
    }

    // Harmonische Neo-Soul-Gegenstimme (luftige Holzflöte / Rhodes rechts)
    if (Array.isArray(bar.counter)) {
      for (const [b, n, dur, vel = 0.78] of bar.counter) {
        const f = noteToFreq(n);
        if (!f) continue;
        const t = this._humanizeTime(now + b * beat, 9);
        if (barIdx >= 8) {
          this._playFlute(t, f, this._humanizeVel(0.017 * dyn * vel), Math.max(0.28, dur * beat * 1.06), 0.20);
        } else {
          this._playRhodes(t, f, this._humanizeVel(0.015 * dyn * vel), Math.max(0.3, dur * beat * 1.1), 1340, 0.20);
        }
      }
    }

    // Schimmernde Sternen-Fills
    if (Array.isArray(bar.fill)) {
      bar.fill.forEach(([b, n, dur, vel = 0.7], idx) => {
        const f = noteToFreq(n);
        if (f) {
          this._ringCelesta(
            this._humanizeTime(now + b * beat, 7),
            f,
            this._humanizeVel(0.014 * dyn * vel),
            Math.max(0.4, dur * beat * 1.45),
            0.24 + (idx % 2) * 0.08
          );
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Warme Studio-Akustik-Instrumente & Cozy-Percussion (Null 8-Bit-Wellenformen!)
  // ---------------------------------------------------------------------------

  // Nylon-Akustikgitarre: Warmer Zupf-Transient, additive Obertöne & hölzerner Resonanzkörper
  _playAcousticGuitar(start, freq, peak, dur, pan = -0.25) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    const g3 = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, start);
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, start);

    const startCut = Math.min(2600, Math.max(920, freq * 4.2));
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(startCut, start);
    lp.frequency.exponentialRampToValueAtTime(Math.max(360, Math.min(540, startCut * 0.45)), start + dur);
    lp.Q.value = 0.7;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    // Obertöne klingen schneller aus als der hölzerne Grundton (wie echte Nylon-Saite)
    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(0.38, start + 0.006);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.08, dur * 0.48));

    g3.gain.setValueAtTime(0.0001, start);
    g3.gain.linearRampToValueAtTime(0.12, start + 0.005);
    g3.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.05, dur * 0.22));

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    osc3.connect(g3);
    g3.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    osc1.start(start);
    osc2.start(start);
    osc3.start(start);
    osc1.stop(start + dur + 0.04);
    osc2.stop(start + Math.max(0.1, dur * 0.52) + 0.04);
    osc3.stop(start + Math.max(0.07, dur * 0.26) + 0.04);

    // Zarter Nylon-Fingerzupf-Transient
    this._playNoiseTransient(start, 0.014, 'bandpass', Math.min(2200, freq * 2.8 + 520), 1.3, peak * 0.14, pan);
  }

  // Konzertharfe: Perlender Harfen-Zupfer, reine schimmernde Harmonische & langes warmes Nachklingen
  _playConcertHarp(start, freq, peak, dur, pan = 0.28) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    const g3 = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, start);
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, start);

    const startCut = Math.min(3400, Math.max(1200, freq * 4.8));
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(startCut, start);
    lp.frequency.exponentialRampToValueAtTime(Math.max(520, startCut * 0.34), start + dur);
    lp.Q.value = 0.6;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.011);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(0.28, start + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.1, dur * 0.45));

    g3.gain.setValueAtTime(0.0001, start);
    g3.gain.linearRampToValueAtTime(0.10, start + 0.006);
    g3.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.06, dur * 0.24));

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    osc3.connect(g3);
    g3.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    osc1.start(start);
    osc2.start(start);
    osc3.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + Math.max(0.12, dur * 0.5) + 0.04);
    osc3.stop(start + Math.max(0.08, dur * 0.28) + 0.04);

    this._playNoiseTransient(start, 0.011, 'bandpass', Math.min(2800, freq * 2.6 + 700), 1.5, peak * 0.09, pan);
  }

  // Warme Holzflöte / Alt-Okarina: Keine schrillen Pieps-Höhen (>680 Hz eine warme Oktave tiefer!)
  _playFlute(start, freq, peak, dur, pan = -0.05) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const warmFreq = freq > 680 ? freq * 0.5 : freq;
    const osc = this.ctx.createOscillator();
    const warm2 = this.ctx.createOscillator();
    const warm2G = this.ctx.createGain();
    const vib = this.ctx.createOscillator();
    const vibG = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(warmFreq, start);

    // Sanfter hölzerner 2. Oberton für runden Querflöten-/Okarina-Körper
    warm2.type = 'sine';
    warm2.frequency.setValueAtTime(warmFreq * 2, start);
    warm2G.gain.value = 0.09;

    // Sanftes musikalisches Vibrato setzt erst nach ~180 ms ein
    vib.type = 'sine';
    vib.frequency.setValueAtTime(4.6, start);
    const vibDelay = Math.min(0.18, dur * 0.42);
    const vibBloom = Math.min(dur * 0.85, vibDelay + 0.24);
    vibG.gain.setValueAtTime(0.0001, start);
    vibG.gain.setValueAtTime(0.0001, start + vibDelay);
    vibG.gain.linearRampToValueAtTime(warmFreq * 0.0032, start + vibBloom);
    vib.connect(vibG);
    vibG.connect(osc.frequency);
    vibG.connect(warm2.frequency);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(1850, Math.max(950, warmFreq * 2.8)), start);
    lp.Q.value = 0.6;

    const atk = Math.min(0.085, dur * 0.25);
    const relStart = Math.min(dur * 0.9, Math.max(atk + 0.01, dur * 0.72));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + atk);
    gain.gain.setValueAtTime(peak * 0.86, start + relStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(lp);
    warm2.connect(warm2G);
    warm2G.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    osc.start(start);
    warm2.start(start);
    vib.start(start);
    osc.stop(start + dur + 0.04);
    warm2.stop(start + dur + 0.04);
    vib.stop(start + dur + 0.04);

    // Zartes, luftiges Anblasgeräusch (Bandpass-gefiltertes Rosa-Rauschen -> echte Breathiness!)
    const breathFreq = Math.min(3400, Math.max(900, freq * 1.85));
    this._playNoiseTransient(start, Math.min(0.11, dur * 0.45), 'bandpass', breathFreq, 2.6, peak * 0.11, pan);
  }

  // Kontrabass / Akustik-Bass / Neo-Soul-Bass (Null Sawtooth! Sattes warmes Fundament)
  _playBass(start, freq, peak, dur, style = 'upright') {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = style === 'sub' ? 'sine' : 'triangle';
    osc2.frequency.setValueAtTime(style === 'funk' ? freq * 2 : freq, start);

    lp.type = 'lowpass';
    if (style === 'funk') {
      // Warmer Neo-Soul-Fingerbass mit elastischem Filter-Pluck (ohne harsche Sägezahn-Welle!)
      lp.frequency.setValueAtTime(740, start);
      lp.frequency.exponentialRampToValueAtTime(215, start + Math.min(0.32, dur));
      lp.Q.value = 1.45;
      g2.gain.setValueAtTime(0.0001, start);
      g2.gain.linearRampToValueAtTime(0.42, start + 0.01);
      g2.gain.exponentialRampToValueAtTime(0.05, start + Math.min(0.35, dur));
    } else if (style === 'sub') {
      lp.frequency.setValueAtTime(260, start);
      lp.Q.value = 0.6;
      g2.gain.value = 0.16;
      osc2.frequency.setValueAtTime(freq * 2, start);
    } else if (style === 'bossa') {
      lp.frequency.setValueAtTime(420, start);
      lp.frequency.exponentialRampToValueAtTime(175, start + dur);
      lp.Q.value = 0.7;
      g2.gain.value = 0.28;
    } else {
      // Kontrabass (upright): Holzig-warmer Resonanzkörper + weicher Fingerzupf
      lp.frequency.setValueAtTime(480, start);
      lp.frequency.exponentialRampToValueAtTime(180, start + dur);
      lp.Q.value = 0.75;
      g2.gain.setValueAtTime(0.0001, start);
      g2.gain.linearRampToValueAtTime(0.40, start + 0.012);
      g2.gain.exponentialRampToValueAtTime(0.08, start + Math.min(0.55, dur));
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(gain);
    // Bass immer zentriert & direkt (dryOnly = true) für klares, straffes Fundament
    this._routeMusicNode(gain, 0, true);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.04);
    osc2.stop(start + dur + 0.04);

    if (style === 'upright' || style === 'bossa') {
      this._playNoiseTransient(start, 0.018, 'lowpass', 260, 0.8, peak * 0.15, 0, true);
    }
  }

  // Warmer Suitcase-Rhodes mit Glocken-Tine & sanftem Stereo-Tremolo
  _playRhodes(start, freq, peak, dur, cutoff = 1480, pan = 0.18) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const osc = this.ctx.createOscillator();
    const tine = this.ctx.createOscillator();
    const chime = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const tineG = this.ctx.createGain();
    const chimeG = this.ctx.createGain();
    const tremG = this.ctx.createGain();
    const tremOsc = this.ctx.createOscillator();
    const tremDepth = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    tine.type = 'triangle';
    tine.frequency.setValueAtTime(freq * 2, start);
    chime.type = 'sine';
    chime.frequency.setValueAtTime(freq * 3, start);

    const safeCut = Math.max(480, cutoff || 1480);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(safeCut, start);
    lp.frequency.exponentialRampToValueAtTime(Math.max(360, safeCut * 0.42), start + dur);
    lp.Q.value = 0.7;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    tineG.gain.setValueAtTime(0.0001, start);
    tineG.gain.linearRampToValueAtTime(peak * 0.26, start + 0.009);
    tineG.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.42, dur * 0.42));

    chimeG.gain.setValueAtTime(0.0001, start);
    chimeG.gain.linearRampToValueAtTime(peak * 0.07, start + 0.006);
    chimeG.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.16, dur * 0.2));

    // Sanftes Rhodes-Tremolo (~4.6 Hz, ±10 %)
    tremG.gain.setValueAtTime(0.92, start);
    tremOsc.type = 'sine';
    tremOsc.frequency.setValueAtTime(4.6, start);
    tremDepth.gain.setValueAtTime(0.09, start);
    tremOsc.connect(tremDepth);
    tremDepth.connect(tremG.gain);

    osc.connect(lp);
    tine.connect(tineG);
    tineG.connect(lp);
    chime.connect(chimeG);
    chimeG.connect(lp);
    lp.connect(gain);
    gain.connect(tremG);
    this._routeMusicNode(tremG, pan);

    osc.start(start);
    tine.start(start);
    chime.start(start);
    tremOsc.start(start);
    osc.stop(start + dur + 0.04);
    tine.stop(start + Math.min(0.48, dur) + 0.04);
    chime.stop(start + Math.min(0.22, dur) + 0.04);
    tremOsc.stop(start + dur + 0.04);
  }

  // Warmes Vibraphon mit weichem Filzschlägel & schwebendem Motor-Tremolo
  _playVibraphone(start, freq, peak, dur, pan = 0.14) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const osc = this.ctx.createOscillator();
    const harm2 = this.ctx.createOscillator();
    const mallet = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    const mG = this.ctx.createGain();
    const gain = this.ctx.createGain();
    const tremG = this.ctx.createGain();
    const tremOsc = this.ctx.createOscillator();
    const tremDepth = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    harm2.type = 'sine';
    harm2.frequency.setValueAtTime(freq * 2, start);
    mallet.type = 'sine';
    mallet.frequency.setValueAtTime(freq * 4, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.011);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(peak * 0.12, start + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.35, dur * 0.35));

    mG.gain.setValueAtTime(0.0001, start);
    mG.gain.linearRampToValueAtTime(peak * 0.11, start + 0.005);
    mG.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.1, dur * 0.18));

    tremG.gain.setValueAtTime(0.90, start);
    tremOsc.type = 'sine';
    tremOsc.frequency.setValueAtTime(5.0, start);
    tremDepth.gain.setValueAtTime(0.11, start);
    tremOsc.connect(tremDepth);
    tremDepth.connect(tremG.gain);

    osc.connect(gain);
    harm2.connect(g2);
    g2.connect(gain);
    mallet.connect(mG);
    mG.connect(gain);
    gain.connect(tremG);
    this._routeMusicNode(tremG, pan);

    osc.start(start);
    harm2.start(start);
    mallet.start(start);
    tremOsc.start(start);
    osc.stop(start + dur + 0.05);
    harm2.stop(start + Math.min(0.4, dur) + 0.04);
    mallet.stop(start + Math.min(0.14, dur) + 0.04);
    tremOsc.stop(start + dur + 0.05);
  }

  // Warmes Pariser Musette-Akkordeon / Harmonium (Null Sawtooth! 3 sanft schwebende Zungen-Sinus/Dreieck-Stimmen)
  _playAccordion(start, freq, peak, dur, pan = -0.25) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const reedCenter = this.ctx.createOscillator();
    const reedLow = this.ctx.createOscillator();
    const reedHigh = this.ctx.createOscillator();
    const reedOct = this.ctx.createOscillator();
    const octG = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    reedCenter.type = 'triangle';
    reedLow.type = 'sine';
    reedHigh.type = 'sine';
    reedOct.type = 'sine';

    reedCenter.frequency.setValueAtTime(freq, start);
    reedLow.frequency.setValueAtTime(freq * 0.9972, start);
    reedHigh.frequency.setValueAtTime(freq * 1.0028, start);
    reedOct.frequency.setValueAtTime(freq * 2, start);
    octG.gain.value = 0.16;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1120, start);
    lp.Q.value = 0.72;

    const atk = Math.min(0.06, dur * 0.28);
    const relStart = Math.min(dur * 0.9, Math.max(atk + 0.01, dur * 0.72));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + atk);
    gain.gain.setValueAtTime(peak * 0.84, start + relStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    reedCenter.connect(lp);
    reedLow.connect(lp);
    reedHigh.connect(lp);
    reedOct.connect(octG);
    octG.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    reedCenter.start(start);
    reedLow.start(start);
    reedHigh.start(start);
    reedOct.start(start);
    reedCenter.stop(start + dur + 0.04);
    reedLow.stop(start + dur + 0.04);
    reedHigh.stop(start + dur + 0.04);
    reedOct.stop(start + dur + 0.04);
  }

  // Kammer-Pizzicato-Streicher mit weichem Fingerzupf-Impuls
  _playPizzicato(start, freq, peak, dur, pan = 0.26) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, start);
    g2.gain.value = 0.45;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1680, start);
    lp.frequency.exponentialRampToValueAtTime(410, start + dur);
    lp.Q.value = 0.7;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.03);
    osc2.stop(start + dur + 0.03);

    this._playNoiseTransient(start, 0.010, 'bandpass', 960, 1.3, peak * 0.14, pan);
  }

  // Warme Holz-Klarinette (Null Square-Wave! Additive ungerade Sinus-Obertöne + Rohrblatt-Formant + verzögertes Vibrato)
  _playClarinet(start, freq, peak, dur, pan = -0.06) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const f1 = this.ctx.createOscillator();
    const f3 = this.ctx.createOscillator();
    const f5 = this.ctx.createOscillator();
    const g3 = this.ctx.createGain();
    const g5 = this.ctx.createGain();
    const vib = this.ctx.createOscillator();
    const vibG = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    // Typisch hohler, warmer Klarinetten-Holzklang: Grundton + weiche 3. & zarte 5. Harmonische
    f1.type = 'sine';
    f1.frequency.setValueAtTime(freq, start);
    f3.type = 'sine';
    f3.frequency.setValueAtTime(freq * 3, start);
    f5.type = 'sine';
    f5.frequency.setValueAtTime(freq * 5, start);

    g3.gain.value = 0.24;
    g5.gain.value = 0.045;

    // Verzögertes musikalisches Vibrato nach ~150 ms
    vib.type = 'sine';
    vib.frequency.setValueAtTime(4.9, start);
    const vibDelay = Math.min(0.15, dur * 0.38);
    const vibBloom = Math.min(dur * 0.85, vibDelay + 0.20);
    vibG.gain.setValueAtTime(0.0001, start);
    vibG.gain.setValueAtTime(0.0001, start + vibDelay);
    vibG.gain.linearRampToValueAtTime(freq * 0.0038, start + vibBloom);
    vib.connect(vibG);
    vibG.connect(f1.frequency);
    vibG.connect(f3.frequency);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2100, Math.max(1150, freq * 2.6)), start);
    lp.Q.value = 1.05;

    const atk = Math.min(0.048, dur * 0.22);
    const relStart = Math.min(dur * 0.9, Math.max(atk + 0.01, dur * 0.72));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + atk);
    gain.gain.setValueAtTime(peak * 0.84, start + relStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    f1.connect(lp);
    f3.connect(g3);
    g3.connect(lp);
    f5.connect(g5);
    g5.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    f1.start(start);
    f3.start(start);
    f5.start(start);
    vib.start(start);
    f1.stop(start + dur + 0.04);
    f3.stop(start + dur + 0.04);
    f5.stop(start + dur + 0.04);
    vib.stop(start + dur + 0.04);

    // Feiner hölzerner Rohrblatt-Atem beim Anspielen
    this._playNoiseTransient(start, 0.028, 'bandpass', Math.min(2000, freq * 1.9 + 300), 2.1, peak * 0.09, pan);
  }

  // Warmes Konzert-/Felt-Piano: Grundton + 2./3. Harmonische + gedämpfter Hammer-Filz-Klick & Körper-Wärme
  _playFeltPiano(start, freq, peak, dur, pan = -0.22) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const body = this.ctx.createOscillator();
    const wood = this.ctx.createOscillator();
    const harm2 = this.ctx.createOscillator();
    const harm3 = this.ctx.createOscillator();
    const woodG = this.ctx.createGain();
    const h2G = this.ctx.createGain();
    const h3G = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    body.type = 'sine';
    body.frequency.setValueAtTime(freq, start);
    wood.type = 'triangle';
    wood.frequency.setValueAtTime(freq, start);
    woodG.gain.value = 0.36;

    harm2.type = 'sine';
    harm2.frequency.setValueAtTime(freq * 2, start);
    harm3.type = 'sine';
    harm3.frequency.setValueAtTime(freq * 3, start);

    const cutStart = Math.min(2100, Math.max(820, freq * 3.1));
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutStart, start);
    lp.frequency.exponentialRampToValueAtTime(Math.max(310, Math.min(540, cutStart * 0.38)), start + dur);
    lp.Q.value = 0.62;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.017);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    h2G.gain.setValueAtTime(0.0001, start);
    h2G.gain.linearRampToValueAtTime(0.24, start + 0.011);
    h2G.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.65, Math.max(0.12, dur * 0.48)));

    h3G.gain.setValueAtTime(0.0001, start);
    h3G.gain.linearRampToValueAtTime(0.08, start + 0.009);
    h3G.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.32, Math.max(0.08, dur * 0.24)));

    body.connect(lp);
    wood.connect(woodG);
    woodG.connect(lp);
    harm2.connect(h2G);
    h2G.connect(lp);
    harm3.connect(h3G);
    h3G.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    body.start(start);
    wood.start(start);
    harm2.start(start);
    harm3.start(start);
    body.stop(start + dur + 0.05);
    wood.stop(start + dur + 0.05);
    harm2.stop(start + Math.min(0.7, dur) + 0.05);
    harm3.stop(start + Math.min(0.38, dur) + 0.05);

    // Authentischer, samtiger Filzhammer-Anschlag (tiefpassgefilterter Mini-Impuls)
    this._playNoiseTransient(start, 0.017, 'lowpass', 760, 0.7, peak * 0.14, pan);
  }

  // Warmes Kammer-Cello-Pad (Null Sawtooth! 3 leicht verstimmte, samtig tiefpassgefilterte Stimmen mit langsamem Bogen-Anschlag)
  _playCelloPad(start, freq, peak, dur, pan = -0.22) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.04) return;
    const v1 = this.ctx.createOscillator();
    const v2 = this.ctx.createOscillator();
    const v3 = this.ctx.createOscillator();
    const bowHarm = this.ctx.createOscillator();
    const bowHarmG = this.ctx.createGain();
    const vib = this.ctx.createOscillator();
    const vibG = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    // 3 samtige Chor-Stimmen für echtes Kammerorchester-Schweben
    v1.type = 'triangle';
    v2.type = 'sine';
    v3.type = 'triangle';
    bowHarm.type = 'sine';

    v1.frequency.setValueAtTime(freq * 0.9968, start);
    v2.frequency.setValueAtTime(freq, start);
    v3.frequency.setValueAtTime(freq * 1.0034, start);
    bowHarm.frequency.setValueAtTime(freq * 2.001, start);
    bowHarmG.gain.value = 0.20;

    // Sanftes verzögertes Bogen-Vibrato
    vib.type = 'sine';
    vib.frequency.setValueAtTime(4.6, start);
    const vDelay = Math.min(0.24, dur * 0.35);
    vibG.gain.setValueAtTime(0.0001, start);
    vibG.gain.setValueAtTime(0.0001, start + vDelay);
    vibG.gain.linearRampToValueAtTime(freq * 0.0036, start + Math.min(dur * 0.85, vDelay + 0.32));
    vib.connect(vibG);
    vibG.connect(v1.frequency);
    vibG.connect(v3.frequency);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(680, Math.max(360, freq * 3.2)), start);
    lp.Q.value = 0.65;

    // Langsamer Bogen-Anschlag (Attack >= 0.35s bei langen Noten)
    const atk = Math.min(Math.max(0.35, dur * 0.32), dur * 0.55);
    const susEnd = Math.min(dur * 0.9, Math.max(atk + 0.01, dur * 0.74));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + atk);
    gain.gain.setValueAtTime(peak * 0.84, start + susEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    v1.connect(lp);
    v2.connect(lp);
    v3.connect(lp);
    bowHarm.connect(bowHarmG);
    bowHarmG.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    v1.start(start);
    v2.start(start);
    v3.start(start);
    bowHarm.start(start);
    vib.start(start);
    v1.stop(start + dur + 0.06);
    v2.stop(start + dur + 0.06);
    v3.stop(start + dur + 0.06);
    bowHarm.stop(start + dur + 0.06);
    vib.stop(start + dur + 0.06);
  }

  // Seidiges Ghibli-Kammerstreicher-Ensemble (Viola / Violine, 3 verstimmte Stimmen, sanfter Bogen-Attack)
  _playStringEnsemble(start, freq, peak, dur, pan = 0) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.04) return;
    const v1 = this.ctx.createOscillator();
    const v2 = this.ctx.createOscillator();
    const v3 = this.ctx.createOscillator();
    const shimmer = this.ctx.createOscillator();
    const shimG = this.ctx.createGain();
    const vib = this.ctx.createOscillator();
    const vibG = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    v1.type = 'triangle';
    v2.type = 'sine';
    v3.type = 'triangle';
    shimmer.type = 'sine';

    v1.frequency.setValueAtTime(freq * 0.9964, start);
    v2.frequency.setValueAtTime(freq, start);
    v3.frequency.setValueAtTime(freq * 1.0036, start);
    shimmer.frequency.setValueAtTime(freq * 2.002, start);
    shimG.gain.value = 0.14;

    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.0, start);
    const vDelay = Math.min(0.25, dur * 0.35);
    vibG.gain.setValueAtTime(0.0001, start);
    vibG.gain.setValueAtTime(0.0001, start + vDelay);
    vibG.gain.linearRampToValueAtTime(freq * 0.0038, start + Math.min(dur * 0.85, vDelay + 0.3));
    vib.connect(vibG);
    vibG.connect(v1.frequency);
    vibG.connect(v3.frequency);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(1550, Math.max(760, freq * 2.8)), start);
    lp.frequency.exponentialRampToValueAtTime(Math.max(540, Math.min(980, freq * 1.9)), start + dur);
    lp.Q.value = 0.58;

    const atk = Math.min(Math.max(0.38, dur * 0.36), dur * 0.58);
    const susEnd = Math.min(dur * 0.9, Math.max(atk + 0.01, dur * 0.76));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + atk);
    gain.gain.setValueAtTime(peak * 0.85, start + susEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    v1.connect(lp);
    v2.connect(lp);
    v3.connect(lp);
    shimmer.connect(shimG);
    shimG.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    v1.start(start);
    v2.start(start);
    v3.start(start);
    shimmer.start(start);
    vib.start(start);
    v1.stop(start + dur + 0.06);
    v2.stop(start + dur + 0.06);
    v3.stop(start + dur + 0.06);
    shimmer.stop(start + dur + 0.06);
    vib.stop(start + dur + 0.06);
  }

  // Seidiger Neo-Soul Warm Pad & Cozy Rhodes/Vibe-Lead (Null Retro-Sawtooth!)
  _playDreamSynth(start, freq, peak, dur, isLead = false, pan = 0) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    if (isLead) {
      // Warmer Neo-Soul Rhodes-/Celesta-Lead mit samtigem Tremolo
      this._playRhodes(start, freq, peak * 0.95, dur, 1850, pan);
      return;
    }

    // Seidiges 3-stimmiges Neo-Soul Warm-Pad (Sine + Triangle Chorus-Schweben)
    const v1 = this.ctx.createOscillator();
    const v2 = this.ctx.createOscillator();
    const v3 = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    v1.type = 'sine';
    v2.type = 'triangle';
    v3.type = 'sine';
    v1.frequency.setValueAtTime(freq * 0.9966, start);
    v2.frequency.setValueAtTime(freq, start);
    v3.frequency.setValueAtTime(freq * 1.0034, start);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(940, start);
    lp.frequency.exponentialRampToValueAtTime(490, start + dur);
    lp.Q.value = 0.68;

    const atk = Math.min(0.32, dur * 0.30);
    const susEnd = Math.min(dur * 0.9, Math.max(atk + 0.01, dur * 0.74));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + atk);
    gain.gain.setValueAtTime(peak * 0.82, start + susEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    v1.connect(lp);
    v2.connect(lp);
    v3.connect(lp);
    lp.connect(gain);
    this._routeMusicNode(gain, pan);

    v1.start(start);
    v2.start(start);
    v3.start(start);
    v1.stop(start + dur + 0.06);
    v2.stop(start + dur + 0.06);
    v3.stop(start + dur + 0.06);
  }

  // Warmes Cajon / Soft-Acoustic-Kick (mittig, trocken + zarter hölzerner Hand-Slap)
  _playSoftKick(start, peak) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(108, start);
    osc.frequency.exponentialRampToValueAtTime(45, start + 0.125);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.17);
    osc.connect(gain);
    this._routeMusicNode(gain, 0, true);
    osc.start(start);
    osc.stop(start + 0.19);

    // Dezenter warmer Cajon-Holz-Anschlag
    this._playNoiseTransient(start, 0.016, 'lowpass', 310, 0.8, peak * 0.22, 0, true);
  }

  // Echte weiche Jazz-Besen auf Snare (gefiltertes Rosa-Rauschen statt harschem White-Noise!)
  _playBrushSnare(start, peak, pan = 0.12) {
    const buf = this._pinkNoiseBuffer || this._noiseBuffer;
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1480, start);
    bp.Q.value = 0.85;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak * 1.45, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.165);
    src.connect(bp);
    bp.connect(gain);
    this._routeMusicNode(gain, pan);
    src.start(start);
    src.stop(start + 0.185);
  }

  // Warmer hölzerner Rim-Click (Cross-Stick)
  _playRimClick(start, peak, pan = -0.16) {
    const osc = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, start);
    osc.frequency.exponentialRampToValueAtTime(390, start + 0.024);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1120, start);
    bp.Q.value = 1.6;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.042);
    osc.connect(bp);
    bp.connect(gain);
    this._routeMusicNode(gain, pan);
    osc.start(start);
    osc.stop(start + 0.055);

    this._playNoiseTransient(start, 0.012, 'bandpass', 1550, 1.8, peak * 0.25, pan);
  }

  // Hauchzarter, gedämpfter Holz-Besen (kein Zisch-Shaker!)
  _playShaker(start, peak, pan = 0.24) {
    const buf = this._pinkNoiseBuffer || this._noiseBuffer;
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1850, start);
    bp.Q.value = 1.0;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak * 0.42, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.055);
    src.connect(bp);
    bp.connect(gain);
    this._routeMusicNode(gain, pan);
    src.start(start);
    src.stop(start + 0.075);
  }

  // Samtiger, sehr leiser Jazz-Besen (ohne grelles Zischen)
  _playBrushRide(start, peak, pan = 0.22) {
    const buf = this._pinkNoiseBuffer || this._noiseBuffer;
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1750, start);
    bp.Q.value = 0.95;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak * 0.45, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
    src.connect(bp);
    bp.connect(gain);
    this._routeMusicNode(gain, pan);
    src.start(start);
    src.stop(start + 0.145);
  }

  // Legacy-Wrapper für Kompatibilität
  _playCozyChord() {
    this._playCurrentTrackBar();
  }

  // 1. MORGEN (6–11 Uhr): Helle Kalimba-/Harfen-Arpeggios + dezentes Vogelzwitschern
  _playMorningKalimbaBar(now, chord, melody) {
    // Sanftes Harfen-Arpeggio über alle Töne des Akkords
    chord.forEach((noteName, idx) => {
      const freq = NOTE_FREQ[noteName];
      if (!freq) return;
      const start = now + idx * 0.22 + Math.random() * 0.018;
      this._pluckKalimba(start, freq, 0.036, 1.35);
    });

    // Kleiner beschwingter Rückwärts-Zupfer am Taktende
    const topNote = chord[chord.length - 1];
    const midNote = chord[Math.max(1, chord.length - 3)];
    if (NOTE_FREQ[topNote] && Math.random() < 0.72) {
      this._pluckKalimba(now + 1.52, NOTE_FREQ[topNote], 0.028, 1.0);
    }
    if (NOTE_FREQ[midNote] && Math.random() < 0.65) {
      this._pluckKalimba(now + 1.85, NOTE_FREQ[midNote], 0.025, 0.95);
    }

    // Fröhliche hohe Harfen-Verzierung
    if (Math.random() < 0.65) {
      const pick = melody[Math.floor(Math.random() * melody.length)];
      const f = NOTE_FREQ[pick];
      if (f) this._pluckKalimba(now + 1.1 + Math.random() * 0.35, f, 0.024, 1.25);
    }

    // Dezentes gelegentliches Vogelzwitschern aus dem Garten!
    if (Math.random() < 0.42 && this._canPlayAmbience()) {
      this._playAmbientBirdChirp(now + 0.55 + Math.random() * 1.15);
    }
  }

  _pluckKalimba(start, freq, peak, dur, pan = 0.28) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const warmFreq = freq > 760 ? freq * 0.5 : freq;
    const osc = this.ctx.createOscillator();
    const tine = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const tineGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(warmFreq, start);

    // Holziger Kalimba-Zungen-Oberton (warm & weich statt metallisch)
    tine.type = 'sine';
    tine.frequency.setValueAtTime(warmFreq * 2.0, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1750, start);
    filter.frequency.exponentialRampToValueAtTime(620, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak * 0.85, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    tineGain.gain.setValueAtTime(0.0001, start);
    tineGain.gain.linearRampToValueAtTime(peak * 0.18, start + 0.008);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);

    osc.connect(filter);
    tine.connect(tineGain);
    tineGain.connect(filter);
    filter.connect(gain);
    this._routeMusicNode(gain, pan);

    osc.start(start);
    tine.start(start);
    osc.stop(start + dur + 0.04);
    tine.stop(start + 0.2);

    this._playNoiseTransient(start, 0.009, 'bandpass', 1750, 1.8, peak * 0.12, pan);
  }

  // 2. TAG (11–17 Uhr): Beschwingter Marimba- & Soft-Rhodes-Groove in F-Dur/Lydisch
  _playDayMarimbaBar(now, chord, melody) {
    // Warmes Soft-Rhodes-Fundament (untere 4 Stimmen)
    chord.slice(0, 4).forEach((noteName, idx) => {
      const freq = NOTE_FREQ[noteName];
      if (!freq) return;
      const start = now + idx * 0.055;
      const dur = 2.15;

      const osc = this.ctx.createOscillator();
      const bell = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      const bellGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(freq * 2, start);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, start);
      filter.frequency.exponentialRampToValueAtTime(680, start + dur);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.026, start + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      bellGain.gain.setValueAtTime(0.0001, start);
      bellGain.gain.linearRampToValueAtTime(0.007, start + 0.015);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

      osc.connect(filter);
      bell.connect(bellGain);
      bellGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(start);
      bell.start(start);
      osc.stop(start + dur + 0.04);
      bell.stop(start + 0.5);
    });

    // Beschwingter Marimba-Groove (synkopierte Holzschläge)
    const pattern = [
      { t: 0.0, idx: 0, amp: 0.034 },
      { t: 0.42, idx: 2, amp: 0.028 },
      { t: 0.84, idx: 4, amp: 0.030 },
      { t: 1.26, idx: 1, amp: 0.026 },
      { t: 1.62, idx: 3, amp: 0.030 },
      { t: 2.08, idx: 2, amp: 0.024 }
    ];
    for (const hit of pattern) {
      const nName = chord[hit.idx % chord.length];
      const f = NOTE_FREQ[nName];
      if (!f) continue;
      // Eine Oktave höher für warmen Marimba-Glanz bei tiefen Basstönen
      const marimbaFreq = f < 240 ? f * 2 : f;
      this._strikeMarimba(now + hit.t, marimbaFreq, hit.amp);
    }

    // Kleine verspielte lydische Obermelodie (2–3 leichte Noten)
    if (Math.random() < 0.78) {
      const m1 = NOTE_FREQ[melody[Math.floor(Math.random() * melody.length)]];
      const m2 = NOTE_FREQ[melody[Math.floor(Math.random() * melody.length)]];
      if (m1) this._strikeMarimba(now + 0.62, m1, 0.024);
      if (m2 && Math.random() < 0.75) this._strikeMarimba(now + 1.44, m2, 0.022);
    }
  }

  _strikeMarimba(start, freq, peak, pan = 0.24) {
    if (!Number.isFinite(freq) || freq <= 20) return;
    const dur = 0.56;
    const osc = this.ctx.createOscillator();
    const wood = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const woodGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    // Typischer Palisander-Marimba-Oberton (~4x Grundfrequenz, kurz & warm)
    wood.type = 'sine';
    wood.frequency.setValueAtTime(freq * 4, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    woodGain.gain.setValueAtTime(0.0001, start);
    woodGain.gain.linearRampToValueAtTime(peak * 0.22, start + 0.004);
    woodGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.055);

    osc.connect(gain);
    wood.connect(woodGain);
    woodGain.connect(gain);
    this._routeMusicNode(gain, pan);

    osc.start(start);
    wood.start(start);
    osc.stop(start + dur + 0.03);
    wood.stop(start + 0.07);

    this._playNoiseTransient(start, 0.011, 'lowpass', 920, 0.8, peak * 0.14, pan);
  }

  // 3. ABENDROT (17–21 Uhr): Warme goldene Lo-Fi-Jazz7-Akkorde (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
  _playDuskLofiJazzBar(now, chord, melody) {
    // Sanftes, warmes Lowpass-Filter für goldenen Lo-Fi-Rhodes-Charakter
    const chordFilter = this.ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.setValueAtTime(1020, now);
    chordFilter.frequency.exponentialRampToValueAtTime(390, now + 2.95);
    chordFilter.Q.value = 0.85;
    chordFilter.connect(this.musicGain);

    chord.forEach((noteName, idx) => {
      const freq = NOTE_FREQ[noteName];
      if (!freq) return;
      const start = now + idx * 0.07 + Math.random() * 0.015;
      const dur = 2.85;

      // Leicht verstimmtes Doppel-Oszillator-Paar für seidige Lo-Fi-Wärme
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      oscA.type = 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq * 0.9982, start);
      oscB.frequency.setValueAtTime(freq * 1.0018, start);

      const peak = idx === 0 ? 0.034 : 0.025;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.09);
      gain.gain.setValueAtTime(peak * 0.78, start + 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      oscA.connect(gain);
      oscB.connect(gain);
      gain.connect(chordFilter);

      oscA.start(start);
      oscB.start(start);
      oscA.stop(start + dur + 0.05);
      oscB.stop(start + dur + 0.05);
    });

    // Sanfter verzögerter Lo-Fi-Jazz-Akzent (sanfte zweite Anschlagswelle auf „und“)
    const topFreq = NOTE_FREQ[melody[Math.floor(Math.random() * melody.length)]];
    if (topFreq && Math.random() < 0.7) {
      const t0 = now + 1.35 + Math.random() * 0.45;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(topFreq, t0);
      lp.type = 'lowpass';
      lp.frequency.value = 1200;

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.024, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.45);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.musicGain);
      osc.start(t0);
      osc.stop(t0 + 1.5);
    }
  }

  // 4. NACHT (21–6 Uhr): Super ruhiges Celesta-/Spieluhr-Wiegenlied (~3.8s) + Grillen-Zirpen
  _playNightCelestaBar(now, chord, melody) {
    // Zarter warmer Wiegenlied-Schleier (Grundton ganz leise)
    const rootFreq = NOTE_FREQ[chord[0]];
    if (rootFreq) {
      const pad = this.ctx.createOscillator();
      const padGain = this.ctx.createGain();
      pad.type = 'sine';
      pad.frequency.setValueAtTime(rootFreq * 0.5, now);
      padGain.gain.setValueAtTime(0.0001, now);
      padGain.gain.linearRampToValueAtTime(0.022, now + 0.45);
      padGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
      pad.connect(padGain);
      padGain.connect(this.musicGain);
      pad.start(now);
      pad.stop(now + 3.5);
    }

    // Zarte, hohe Celesta-Glöckchen im Wiegenlied-Takt
    chord.forEach((noteName, idx) => {
      const freq = NOTE_FREQ[noteName];
      if (!freq) return;
      const start = now + idx * 0.56 + Math.random() * 0.02;
      this._ringCelesta(start, freq, 0.024, 2.2);
    });

    // Gelegentliches verträumtes hohes Sternen-Glöckchen
    if (Math.random() < 0.72) {
      const pick = melody[Math.floor(Math.random() * melody.length)];
      const f = NOTE_FREQ[pick];
      if (f) this._ringCelesta(now + 2.35 + Math.random() * 0.55, f, 0.019, 1.85);
    }

    // Ganz leises, friedliches Grillen-Zirpen draußen in der Nacht
    if (Math.random() < 0.52 && this._canPlayAmbience()) {
      this._playAmbientCricket(now + 0.8 + Math.random() * 1.4);
    }
  }

  _ringCelesta(start, freq, peak, dur, pan = 0.12) {
    if (!Number.isFinite(freq) || freq <= 20 || !Number.isFinite(dur) || dur <= 0.02) return;
    const osc = this.ctx.createOscillator();
    const over2 = this.ctx.createOscillator();
    const chime = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const over2G = this.ctx.createGain();
    const chimeGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    over2.type = 'sine';
    over2.frequency.setValueAtTime(freq * 2.0, start);

    // Kristalliner Spieluhr-Oberton (sehr zart)
    chime.type = 'sine';
    chime.frequency.setValueAtTime(freq * 3.0, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.011);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    over2G.gain.setValueAtTime(0.0001, start);
    over2G.gain.linearRampToValueAtTime(peak * 0.18, start + 0.008);
    over2G.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.08, dur * 0.42));

    chimeGain.gain.setValueAtTime(0.0001, start);
    chimeGain.gain.linearRampToValueAtTime(peak * 0.12, start + 0.006);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.06, dur * 0.30));

    osc.connect(gain);
    over2.connect(over2G);
    over2G.connect(gain);
    chime.connect(chimeGain);
    chimeGain.connect(gain);
    this._routeMusicNode(gain, pan);

    osc.start(start);
    over2.start(start);
    chime.start(start);
    osc.stop(start + dur + 0.05);
    over2.stop(start + Math.max(0.1, dur * 0.46) + 0.04);
    chime.stop(start + Math.max(0.08, dur * 0.35) + 0.04);
  }

  // 5. REGEN: Gemütliche gedämpfte Felt-Piano-Akkorde + Regenprasseln ans Fenster
  _playRainPianoBar(now, chord, melody) {
    const feltFilter = this.ctx.createBiquadFilter();
    feltFilter.type = 'lowpass';
    feltFilter.frequency.setValueAtTime(860, now);
    feltFilter.frequency.exponentialRampToValueAtTime(340, now + 2.75);
    feltFilter.Q.value = 0.65;
    feltFilter.connect(this.musicGain);

    // Gedämpfter Felt-Piano-Akkord (weicher Anschlag, warmes Ausklingen)
    chord.forEach((noteName, idx) => {
      const freq = NOTE_FREQ[noteName];
      if (!freq) return;
      const start = now + idx * 0.065 + Math.random() * 0.018;
      const dur = 2.75;

      const body = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const harmGain = this.ctx.createGain();

      body.type = 'triangle';
      body.frequency.setValueAtTime(freq, start);

      harm.type = 'sine';
      harm.frequency.setValueAtTime(freq * 2, start);

      const peak = idx === 0 ? 0.036 : 0.028;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      harmGain.gain.setValueAtTime(0.0001, start);
      harmGain.gain.linearRampToValueAtTime(peak * 0.2, start + 0.015);
      harmGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);

      body.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(feltFilter);

      body.start(start);
      harm.start(start);
      body.stop(start + dur + 0.05);
      harm.stop(start + 0.6);
    });

    // Einzelner weicher Klavier-Tropfen in der oberen Lage
    if (Math.random() < 0.72) {
      const pick = melody[Math.floor(Math.random() * melody.length)];
      const f = NOTE_FREQ[pick];
      if (f) {
        const t0 = now + 1.25 + Math.random() * 0.55;
        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t0);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1100, t0);
        lp.frequency.exponentialRampToValueAtTime(420, t0 + 1.4);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.025, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.45);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.musicGain);
        osc.start(t0);
        osc.stop(t0 + 1.5);
      }
    }

    // Subtile kleine Regentropfen-Tupfer an der Fensterscheibe
    if (this._canPlayAmbience() && Math.random() < 0.65) {
      this._playRaindropTap(now + 0.4 + Math.random() * 1.9);
      if (Math.random() < 0.5) {
        this._playRaindropTap(now + 1.1 + Math.random() * 1.4);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Dezente Natur-Ambience (Vogelzwitschern am Morgen, Grillen nachts, Tropfen)
  // ---------------------------------------------------------------------------

  _playAmbientBirdChirp(start) {
    try {
      const notes = 2 + Math.floor(Math.random() * 2);
      const baseFreq = 2350 + Math.random() * 750;
      for (let i = 0; i < notes; i++) {
        const s = start + i * (0.11 + Math.random() * 0.05);
        const dur = 0.085 + Math.random() * 0.04;
        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = 'sine';
        const f0 = baseFreq * (i % 2 === 0 ? 1.0 : 1.18);
        osc.frequency.setValueAtTime(f0, s);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.32, s + dur * 0.48);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.94, s + dur);

        lp.type = 'lowpass';
        lp.frequency.value = 3600;

        g.gain.setValueAtTime(0.0001, s);
        g.gain.linearRampToValueAtTime(0.024, s + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, s + dur);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.ambienceGain);
        osc.start(s);
        osc.stop(s + dur + 0.02);
      }
    } catch {
      // ignorieren
    }
  }

  _playAmbientCricket(start) {
    try {
      // 3 winzige, friedliche Zirp-Impulse weit draußen im Garten
      const baseFreq = 4150 + Math.random() * 260;
      for (let i = 0; i < 3; i++) {
        const s = start + i * 0.095;
        const dur = 0.055;
        const osc = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, s);

        bp.type = 'bandpass';
        bp.frequency.value = baseFreq;
        bp.Q.value = 6.0;

        g.gain.setValueAtTime(0.0001, s);
        g.gain.linearRampToValueAtTime(0.014, s + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, s + dur);

        osc.connect(bp);
        bp.connect(g);
        g.connect(this.ambienceGain);
        osc.start(s);
        osc.stop(s + dur + 0.015);
      }
    } catch {
      // ignorieren
    }
  }

  _playRaindropTap(start) {
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const f = 900 + Math.random() * 900;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      osc.frequency.exponentialRampToValueAtTime(f * 0.52, start + 0.045);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.016, start + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.05);

      osc.connect(g);
      g.connect(this.ambienceGain);
      osc.start(start);
      osc.stop(start + 0.06);
    } catch {
      // ignorieren
    }
  }

  // ---------------------------------------------------------------------------
  // Liebevolle prozedurale Tier- & Interaktions-Sounds
  // ---------------------------------------------------------------------------

  /**
   * Ausdrucksstarke, zustandsabhängige Tierstimmen mit echter Varianz:
   * - happy / greet: kurzes fröhliches Begrüßungs-„Mrrp?“ (3 Varianten)
   * - play / excited / zoomies: verspieltes Doppel-Trillern / Chirpen
   * - beg / hungry / sad: sanft fallendes fragendes „Miau…“
   * - curious: zartes kurzes Aufmerksamkeits-„Müp?“
   * - sleepy / tired / sleep: leiser gemütlicher Seufzer
   * - eat: sanftes Schmatz-/Knusper-Geräusch (statt Dauer-Miauen!)
   * - warn / sick / scolded: kurzes dunkles Brummen
   */
  playPetSound(species, moodOrKind = 'happy', opts = null) {
    if (!this._canPlaySfx()) return;
    const nowMs = performance.now();
    const isAutonomous = Boolean(opts && opts.autonomous);

    // Autonome Hintergrund-Laute streng drosseln (mind. 4,8 s Ruhe dazwischen!), direkte Spieler-Aktionen sofort reagieren lassen
    if (isAutonomous) {
      if (nowMs - this._lastAutoPetSoundMs < 4800) return;
      if (nowMs - this._lastPetSoundMs < 1400) return;
      this._lastAutoPetSoundMs = nowMs;
    } else {
      if (nowMs - this._lastPetSoundMs < 360) return;
    }
    this._lastPetSoundMs = nowMs;

    const raw = String(moodOrKind || 'happy').toLowerCase();
    const state =
      raw === 'eat' || raw === 'treat' ? 'eat'
      : raw === 'beg' || raw === 'hungry' || raw === 'thirsty' || raw === 'sad' ? 'beg'
      : raw === 'play' || raw === 'playful' || raw === 'excited' || raw === 'zoomies' || raw === 'sing' ? 'play'
      : raw === 'curious' || raw === 'sniff' ? 'curious'
      : raw === 'sleepy' || raw === 'tired' || raw === 'sleep' ? 'sleepy'
      : raw === 'warn' || raw === 'angry' || raw === 'scolded' || raw === 'sick' ? 'warn'
      : raw === 'greet' ? 'greet'
      : 'happy';

    // Beim Fressen immer ein weiches Knuspern statt Miauen spielen!
    if (state === 'eat') {
      this.playCrunch();
      return;
    }

    const variant = (this._voiceVariantCounter = (this._voiceVariantCounter + 1) % 3);
    const volScale = isAutonomous ? 0.72 : 1.0;

    try {
      const moodFactor =
        state === 'play' ? 1.12
        : state === 'curious' ? 1.06
        : state === 'sleepy' ? 0.84
        : state === 'beg' ? 0.94
        : state === 'warn' ? 0.78
        : 1.0;

      switch (species) {
        case 'cat':
          this._playCatMeow(moodFactor, state, variant, volScale);
          break;
        case 'dog':
          this._playDogWoof(moodFactor, state, variant, volScale);
          break;
        case 'rabbit':
          this._playRabbitSniffle(moodFactor, state, variant, volScale);
          break;
        case 'hamster':
          this._playHamsterSqueak(moodFactor, state, variant, volScale);
          break;
        case 'bird':
          this._playBirdTrill(moodFactor, state, variant, volScale);
          break;
        default:
          this._playCatMeow(moodFactor, state, variant, volScale);
          break;
      }
    } catch {
      // ignorieren
    }
  }

  _playCatMeow(moodFactor, state = 'happy', variant = 0, volScale = 1.0) {
    const t = this.ctx.currentTime;
    const jitter = 0.93 + Math.random() * 0.14;
    const pitchShift = variant === 0 ? 1.0 : variant === 1 ? 1.09 : 0.92;
    const fBase = 360 * moodFactor * jitter * pitchShift;

    // 1) SPIELEN / AUFGEREGT: Typisches kurzes Katzen-Chirpen / Trillern („Brr-ip!“ — zwei schnelle spritzige Hüpfer!)
    if (state === 'play') {
      const chirps = variant === 2 ? [0, 0.11, 0.21] : [0, 0.115];
      chirps.forEach((off, i) => {
        const s = t + off;
        const dur = 0.085;
        const f = fBase * (1.12 + i * 0.12);
        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f * 0.85, s);
        osc.frequency.exponentialRampToValueAtTime(f * 1.42, s + dur);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1350, s);
        g.gain.setValueAtTime(0.0001, s);
        g.gain.linearRampToValueAtTime(0.09 * volScale, s + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        osc.start(s);
        osc.stop(s + dur + 0.02);
      });
      return;
    }

    // 2) MÜDE / SCHLÄFRIG: Ganz leiser, weicher Ausatem-Seufzer („Hmm…“)
    if (state === 'sleepy') {
      const dur = 0.34;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fBase * 0.82, t);
      osc.frequency.exponentialRampToValueAtTime(fBase * 0.62, t + dur);
      lp.type = 'lowpass';
      lp.frequency.value = 540;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055 * volScale, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.03);
      return;
    }

    // 3) WARNUNG / ERMAHNT / KRANK: Kurzes, tiefes, warmes Brummeln („Mrr…“)
    if (state === 'warn') {
      const dur = 0.24;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(215 * jitter, t);
      osc.frequency.exponentialRampToValueAtTime(165 * jitter, t + dur);
      lfo.type = 'sine';
      lfo.frequency.value = 24;
      lfoG.gain.value = 14;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.095 * volScale, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + dur + 0.03);
      lfo.stop(t + dur + 0.03);
      return;
    }

    // 4) NEUGIERIG / BEGRÜSSUNG: Knackiges, freundliches Frage-Trillerchen („Mrrp?“)
    if (state === 'curious' || state === 'greet') {
      const dur = 0.16;
      const osc = this.ctx.createOscillator();
      const tr = this.ctx.createOscillator();
      const trG = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fBase * 0.88, t);
      osc.frequency.exponentialRampToValueAtTime(fBase * 1.38, t + dur);
      tr.type = 'sine';
      tr.frequency.value = 28;
      trG.gain.value = 18;
      tr.connect(trG);
      trG.connect(osc.frequency);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1150, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.085 * volScale, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      tr.start(t);
      osc.stop(t + dur + 0.03);
      tr.stop(t + dur + 0.03);
      return;
    }

    // 5) HUNGRIG / BETTELN / TRAURIG: Sanft fallendes, weiches „Mi-au…“ (deutlich erkennbare Bitte)
    if (state === 'beg') {
      const dur = 0.34;
      const osc = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fBase * 1.18, t);
      osc.frequency.exponentialRampToValueAtTime(fBase * 1.26, t + dur * 0.25);
      osc.frequency.exponentialRampToValueAtTime(fBase * 0.78, t + dur);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1120, t);
      bp.frequency.exponentialRampToValueAtTime(660, t + dur);
      bp.Q.value = 1.15;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.10 * volScale, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.03);
      return;
    }

    // 6) FRÖHLICH (happy): 3 unterschiedliche freundliche Varianten (kurzes Mrrp, Doppel-Miep oder sanfter Gurr-Ton)
    if (variant === 1) {
      // Kurzes zartes „Miep!“
      const dur = 0.14;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fBase * 1.02, t);
      osc.frequency.exponentialRampToValueAtTime(fBase * 1.32, t + dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(fBase * 1.12, t + dur);
      lp.type = 'lowpass';
      lp.frequency.value = 1150;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.085 * volScale, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      return;
    }

    // Variante 0 & 2: Sanftes musikalisches Triller-Gurr („Prr-mrrp!“)
    const dur = variant === 2 ? 0.24 : 0.20;
    const osc = this.ctx.createOscillator();
    const tr = this.ctx.createOscillator();
    const trG = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(fBase * 0.82, t);
    osc.frequency.exponentialRampToValueAtTime(fBase * (variant === 2 ? 1.28 : 1.18), t + dur * 0.72);
    osc.frequency.exponentialRampToValueAtTime(fBase * 1.04, t + dur);
    tr.type = 'sine';
    tr.frequency.value = variant === 2 ? 25 : 30;
    trG.gain.value = 15;
    tr.connect(trG);
    trG.connect(osc.frequency);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1020, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.09 * volScale, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    tr.start(t);
    osc.stop(t + dur + 0.03);
    tr.stop(t + dur + 0.03);
  }

  _playDogWoof(moodFactor, state = 'happy', variant = 0, volScale = 1.0) {
    const t = this.ctx.currentTime;
    const barks = state === 'play' ? 2 : 1;
    const pitchShift = variant === 0 ? 1.0 : variant === 1 ? 1.08 : 0.93;

    // Müde oder bettelnd: sanftes kleines Winsel-/Seufz-Brummen statt Bellen
    if (state === 'sleepy' || state === 'beg') {
      const dur = 0.24;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const f = (state === 'beg' ? 320 : 210) * pitchShift;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * (state === 'beg' ? 1.18 : 0.76), t + dur);
      lp.type = 'lowpass';
      lp.frequency.value = 620;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.08 * volScale, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.03);
      return;
    }

    for (let i = 0; i < barks; i++) {
      const start = t + i * 0.18;
      const jitter = 0.94 + Math.random() * 0.12;
      const dur = state === 'warn' ? 0.18 : 0.13;

      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const baseF = (state === 'warn' ? 175 : 225) * moodFactor * jitter * pitchShift * (i === 1 ? 1.12 : 1.0);
      osc.frequency.setValueAtTime(baseF, start);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.52, start + dur);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(state === 'warn' ? 420 : 540, start);
      lp.frequency.exponentialRampToValueAtTime(240, start + dur);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.13 * volScale, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(start);
      osc.stop(start + dur + 0.03);

      // Weicher Noise-Burst für luftiges „Wuff!“
      if (this._noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this._noiseBuffer;
        const nFilter = this.ctx.createBiquadFilter();
        nFilter.type = 'bandpass';
        nFilter.frequency.setValueAtTime(640, start);
        nFilter.Q.value = 1.4;

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, start);
        nGain.gain.linearRampToValueAtTime(0.11, start + 0.015);
        nGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

        noise.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(this.sfxGain);

        noise.start(start, Math.random() * 0.6, 0.13);
      }
    }
  }

  _playRabbitSniffle(moodFactor, state = 'happy', variant = 0, volScale = 1.0) {
    const t = this.ctx.currentTime;
    const pitchShift = variant === 0 ? 1.0 : variant === 1 ? 1.08 : 0.93;

    // Warnung beim Kaninchen: weiches kleines Aufstampfen („Klopf!“)
    if (state === 'warn') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.08);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14 * volScale, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.11);
      return;
    }

    // Zartes kleines „Müp“ (variierend je nach Zustand)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const f = 540 * moodFactor * pitchShift * (0.95 + Math.random() * 0.1);
    const dur = state === 'sleepy' ? 0.16 : 0.11;
    osc.frequency.setValueAtTime(f * (state === 'beg' ? 1.05 : 0.9), t);
    osc.frequency.exponentialRampToValueAtTime(f * (state === 'play' ? 1.32 : state === 'sleepy' ? 0.8 : 1.18), t + dur * 0.55);
    osc.frequency.exponentialRampToValueAtTime(f * (state === 'beg' ? 0.82 : 0.96), t + dur);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.085 * volScale, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);

    // Zwei winzige Schnüffel-Laute bei neugierig/fröhlich
    if (this._noiseBuffer && state !== 'sleepy') {
      for (let i = 0; i < 2; i++) {
        const s = t + 0.08 + i * 0.08;
        const n = this.ctx.createBufferSource();
        n.buffer = this._noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1750 + i * 220;
        bp.Q.value = 2.4;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, s);
        g.gain.linearRampToValueAtTime(0.045 * volScale, s + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.05);

        n.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        n.start(s, Math.random() * 0.5, 0.06);
      }
    }
  }

  _playHamsterSqueak(moodFactor, state = 'happy', variant = 0, volScale = 1.0) {
    const t = this.ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;
    const pitchShift = variant === 0 ? 1.0 : variant === 1 ? 1.07 : 0.93;

    const notes =
      state === 'sleepy'
        ? [{ offset: 0, startF: 680, peakF: 720, endF: 580, dur: 0.12 }]
        : state === 'beg'
          ? [{ offset: 0, startF: 900, peakF: 980, endF: 740, dur: 0.11 }]
          : state === 'play'
            ? [
                { offset: 0, startF: 840, peakF: 1120, endF: 960, dur: 0.065 },
                { offset: 0.085, startF: 960, peakF: 1240, endF: 1080, dur: 0.07 }
              ]
            : [{ offset: 0, startF: 820, peakF: 1050, endF: 900, dur: 0.08 }];

    for (const n of notes) {
      const s = t + n.offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.startF * moodFactor * jitter * pitchShift, s);
      osc.frequency.exponentialRampToValueAtTime(n.peakF * moodFactor * jitter * pitchShift, s + n.dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(n.endF * moodFactor * jitter * pitchShift, s + n.dur);

      gain.gain.setValueAtTime(0.0001, s);
      gain.gain.linearRampToValueAtTime(0.075 * volScale, s + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(s);
      osc.stop(s + n.dur + 0.02);
    }
  }

  _playBirdTrill(moodFactor, state = 'happy', variant = 0, volScale = 1.0) {
    const t = this.ctx.currentTime;
    const jitter = 0.95 + Math.random() * 0.1;
    const pitchShift = variant === 0 ? 1.0 : variant === 1 ? 1.08 : 0.92;

    const pattern =
      state === 'sleepy'
        ? [920]
        : state === 'beg'
          ? [1080, 940]
          : state === 'play'
            ? [1020, 1220, 1360]
            : [1040, 1180];

    pattern.forEach((baseRaw, i) => {
      const s = t + i * 0.125;
      const dur = state === 'sleepy' ? 0.14 : 0.095;
      const base = baseRaw * moodFactor * jitter * pitchShift;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, s);
      osc.frequency.exponentialRampToValueAtTime(base * (state === 'beg' ? 0.88 : 1.22), s + dur * 0.52);
      osc.frequency.exponentialRampToValueAtTime(base * (state === 'beg' ? 0.84 : 1.04), s + dur);

      gain.gain.setValueAtTime(0.0001, s);
      gain.gain.linearRampToValueAtTime(0.072 * volScale, s + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, s + dur);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(s);
      osc.stop(s + dur + 0.02);
    });
  }

  /**
   * Warmes, wohliges, tiefes Katzen-Schnurren (ohne hartes Sägezahn-Rasseln, mit Anti-Spam-Cooldown).
   */
  playPurr(intensity = 0.5, opts = null) {
    if (!this._canPlaySfx()) return;
    const nowMs = performance.now();
    const isAutonomous = Boolean(opts && opts.autonomous);
    const minGap = isAutonomous ? 4200 : 750;
    if (nowMs - this._lastPurrMs < minGap) return;
    this._lastPurrMs = nowMs;

    try {
      const t = this.ctx.currentTime;
      const amt = Math.max(0.2, Math.min(0.9, intensity)) * (isAutonomous ? 0.65 : 0.85);
      const dur = 0.56 + amt * 0.2;

      const oscLow = this.ctx.createOscillator();
      const oscHarm = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const amGain = this.ctx.createGain();
      const envGain = this.ctx.createGain();
      const lfo = this.ctx.createOscillator();
      const lfoDepth = this.ctx.createGain();

      oscLow.type = 'triangle';
      oscLow.frequency.setValueAtTime(50 + Math.random() * 6, t);
      oscHarm.type = 'sine';
      oscHarm.frequency.setValueAtTime(102 + Math.random() * 8, t);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(185 + amt * 45, t);
      lp.Q.value = 0.9;

      // ~24 Hz sanftes organisches Schnurr-Pulsieren
      amGain.gain.setValueAtTime(0.62, t);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(24, t);
      lfoDepth.gain.setValueAtTime(0.32, t);
      lfo.connect(lfoDepth);
      lfoDepth.connect(amGain.gain);

      envGain.gain.setValueAtTime(0.0001, t);
      envGain.gain.linearRampToValueAtTime(0.105 * amt, t + 0.14);
      envGain.gain.setValueAtTime(0.095 * amt, t + dur * 0.6);
      envGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      const harmMix = this.ctx.createGain();
      harmMix.gain.value = 0.35;

      oscLow.connect(lp);
      oscHarm.connect(harmMix);
      harmMix.connect(lp);
      lp.connect(amGain);
      amGain.connect(envGain);
      envGain.connect(this.sfxGain);

      oscLow.start(t);
      oscHarm.start(t);
      lfo.start(t);
      oscLow.stop(t + dur + 0.04);
      oscHarm.stop(t + dur + 0.04);
      lfo.stop(t + dur + 0.04);
    } catch {
      // ignorieren
    }
  }

  /**
   * Samtiger Holz-Marimba-Zweiklang für Pfoten-Taler (warm & tief statt grellem Arcade-Pling!).
   */
  playCoin(pitchStep = 0) {
    if (!this._canPlaySfx()) return;
    const nowMs = performance.now();
    if (nowMs - this._lastCoinMs < 85) return;
    this._lastCoinMs = nowMs;
    try {
      const t = this.ctx.currentTime;
      const step = Math.max(-4, Math.min(8, pitchStep || 0));
      const semiRatio = Math.pow(2, step / 12);
      const jitter = 0.985 + Math.random() * 0.03;
      const freqs = [392.0 * semiRatio * jitter, 587.33 * semiRatio * jitter]; // G4 -> D5 (warme Holz-Marimba)

      freqs.forEach((f, idx) => {
        const s = t + idx * 0.068;
        const dur = idx === 0 ? 0.14 : 0.28;

        const osc = this.ctx.createOscillator();
        const woodBody = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const bodyGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, s);
        woodBody.type = 'sine';
        woodBody.frequency.setValueAtTime(f * 2.0, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(0.14, s + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + dur);

        bodyGain.gain.setValueAtTime(0.0001, s);
        bodyGain.gain.linearRampToValueAtTime(0.028, s + 0.005);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, s + 0.045);

        osc.connect(gain);
        woodBody.connect(bodyGain);
        bodyGain.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(s);
        woodBody.start(s);
        osc.stop(s + dur + 0.03);
        woodBody.stop(s + 0.06);
      });
    } catch {
      // ignorieren
    }
  }

  /**
   * Warmer Harfen-/Marimba-Maj9-Akkord (Unlocks, Adoption, Level-Up, Quests — nie wieder schrilles D7!).
   */
  playBell() {
    if (!this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.0, 493.88, 587.33]; // C4 E4 G4 B4 D5 (samtige Konzertharfe)

      notes.forEach((freq, i) => {
        const s = t + i * 0.062;
        const dur = 0.72 - i * 0.05;

        const osc = this.ctx.createOscillator();
        const softHarm = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const harmGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, s);
        softHarm.type = 'sine';
        softHarm.frequency.setValueAtTime(freq * 2.0, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(0.105, s + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + dur);

        harmGain.gain.setValueAtTime(0.0001, s);
        harmGain.gain.linearRampToValueAtTime(0.02, s + 0.008);
        harmGain.gain.exponentialRampToValueAtTime(0.0001, s + dur * 0.28);

        osc.connect(gain);
        softHarm.connect(harmGain);
        harmGain.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(s);
        softHarm.start(s);
        osc.stop(s + dur + 0.04);
        softHarm.stop(s + dur * 0.32 + 0.04);
      });
    } catch {
      // ignorieren
    }
  }

  /**
   * Taktiler, winziger Holz-Klick (wie Nintendo Switch / Animal Crossing — warm & unaufdringlich!).
   */
  playPop() {
    if (!this._canPlaySfx()) return;
    const nowMs = performance.now();
    if (nowMs - this._lastPopMs < 55) return;
    this._lastPopMs = nowMs;
    try {
      const t = this.ctx.currentTime;
      const jitter = 0.94 + Math.random() * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Kurzer, runder Holz-Tap (28 ms, kein Gummi-Blubb!)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(390 * jitter, t);
      osc.frequency.exponentialRampToValueAtTime(245 * jitter, t + 0.028);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.105, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.042);
    } catch {
      // ignorieren
    }
  }

  /**
   * Sanftes Knuspern beim Leckerli-Naschen.
   */
  playCrunch() {
    if (!this._canPlaySfx() || !this._noiseBuffer) return;
    try {
      const t = this.ctx.currentTime;
      const bites = [0, 0.085, 0.17];

      bites.forEach((offset, idx) => {
        const s = t + offset;
        const src = this.ctx.createBufferSource();
        src.buffer = this._noiseBuffer;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1180 + idx * 180 + Math.random() * 140, s);
        bp.Q.value = 1.3;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(0.11, s + 0.009);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + 0.048);

        src.connect(bp);
        bp.connect(gain);
        gain.connect(this.sfxGain);

        src.start(s, Math.random() * 0.7, 0.06);
      });
    } catch {
      // ignorieren
    }
  }

  /**
   * Weiches Filzball-Aufspringen auf Holzboden.
   */
  playBounce() {
    if (!this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime;
      const jitter = 0.94 + Math.random() * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(145 * jitter, t);
      osc.frequency.exponentialRampToValueAtTime(215 * jitter, t + 0.038);
      osc.frequency.exponentialRampToValueAtTime(115 * jitter, t + 0.12);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.135);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.15);
    } catch {
      // ignorieren
    }
  }

  /**
   * Authentisches Polaroid-Kamera *Klick-Zisch*!
   */
  playShutter() {
    if (!this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime;

      // 1) Mechanischer Verschluss-Klick
      if (this._noiseBuffer) {
        const clickSrc = this.ctx.createBufferSource();
        clickSrc.buffer = this._noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1900;
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(0.0001, t);
        cg.gain.linearRampToValueAtTime(0.32, t + 0.003);
        cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

        clickSrc.connect(hp);
        hp.connect(cg);
        cg.connect(this.sfxGain);
        clickSrc.start(t, 0.1, 0.04);
      }

      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(1150, t);
      snapOsc.frequency.exponentialRampToValueAtTime(320, t + 0.028);
      snapGain.gain.setValueAtTime(0.22, t);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
      snapOsc.connect(snapGain);
      snapGain.connect(this.sfxGain);
      snapOsc.start(t);
      snapOsc.stop(t + 0.04);

      // 2) Polaroid-Bildauswurf *Zisch / Surr*
      const ejectStart = t + 0.065;
      if (this._pinkNoiseBuffer) {
        const zisch = this.ctx.createBufferSource();
        zisch.buffer = this._pinkNoiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1400, ejectStart);
        bp.frequency.exponentialRampToValueAtTime(2800, ejectStart + 0.28);
        bp.Q.value = 2.2;

        const zg = this.ctx.createGain();
        zg.gain.setValueAtTime(0.0001, ejectStart);
        zg.gain.linearRampToValueAtTime(0.18, ejectStart + 0.035);
        zg.gain.setValueAtTime(0.15, ejectStart + 0.22);
        zg.gain.exponentialRampToValueAtTime(0.0001, ejectStart + 0.34);

        zisch.connect(bp);
        bp.connect(zg);
        zg.connect(this.sfxGain);
        zisch.start(ejectStart, 0.2, 0.36);
      }

      const motor = this.ctx.createOscillator();
      const motorGain = this.ctx.createGain();
      motor.type = 'sawtooth';
      motor.frequency.setValueAtTime(145, ejectStart);
      motor.frequency.linearRampToValueAtTime(185, ejectStart + 0.26);
      const mlp = this.ctx.createBiquadFilter();
      mlp.type = 'lowpass';
      mlp.frequency.value = 420;
      motorGain.gain.setValueAtTime(0.0001, ejectStart);
      motorGain.gain.linearRampToValueAtTime(0.055, ejectStart + 0.03);
      motorGain.gain.exponentialRampToValueAtTime(0.0001, ejectStart + 0.31);

      motor.connect(mlp);
      mlp.connect(motorGain);
      motorGain.connect(this.sfxGain);
      motor.start(ejectStart);
      motor.stop(ejectStart + 0.34);
    } catch {
      // ignorieren
    }
  }

  /**
   * Sanftes Rascheln / Buddeln / Planschen.
   */
  playSplash() {
    if (!this._canPlaySfx() || !this._pinkNoiseBuffer) return;
    try {
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this._pinkNoiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620, t);
      bp.frequency.exponentialRampToValueAtTime(1450, t + 0.11);
      bp.frequency.exponentialRampToValueAtTime(480, t + 0.26);
      bp.Q.value = 1.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.sfxGain);

      src.start(t, Math.random() * 1.2, 0.3);
    } catch {
      // ignorieren
    }
  }

  /**
   * Sanftes zweistimmiges Post-Glöckchen (wenn Opa Emil Post in den Briefkasten legt).
   */
  playMailDing() {
    if (!this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime;
      const voices = [
        { offset: 0.0, freq: 783.99, dur: 0.48, peak: 0.13 },   // G5
        { offset: 0.11, freq: 1046.50, dur: 0.72, peak: 0.15 }  // C6
      ];

      for (const v of voices) {
        const s = t + v.offset;
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const overGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(v.freq, s);

        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(v.freq * 2.0, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(v.peak, s + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + v.dur);

        overGain.gain.setValueAtTime(0.0001, s);
        overGain.gain.linearRampToValueAtTime(v.peak * 0.28, s + 0.006);
        overGain.gain.exponentialRampToValueAtTime(0.0001, s + v.dur * 0.42);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(s);
        overtone.start(s);
        osc.stop(s + v.dur + 0.04);
        overtone.stop(s + v.dur * 0.48 + 0.04);
      }
    } catch {
      // ignorieren
    }
  }

  /**
   * Zartes, kurzes Fahrrad-Klingeln (*Ring-Ring!*, super leise & charmant).
   */
  playBikeBell() {
    if (!this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime;
      const rings = [
        { offset: 0.0, dur: 0.24, peak: 0.072 },
        { offset: 0.13, dur: 0.36, peak: 0.082 }
      ];

      for (const r of rings) {
        const s = t + r.offset;
        const base = 1760; // A6
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 5200;
        lp.connect(this.sfxGain);

        const partials = [
          { ratio: 1.0, amp: 1.0, decay: 1.0 },
          { ratio: 2.42, amp: 0.36, decay: 0.58 },
          { ratio: 3.85, amp: 0.14, decay: 0.35 }
        ];

        for (const p of partials) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const pDur = r.dur * p.decay;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(base * p.ratio, s);

          gain.gain.setValueAtTime(0.0001, s);
          gain.gain.linearRampToValueAtTime(r.peak * p.amp, s + 0.004);
          gain.gain.exponentialRampToValueAtTime(0.0001, s + pDur);

          osc.connect(gain);
          gain.connect(lp);

          osc.start(s);
          osc.stop(s + pDur + 0.03);
        }
      }
    } catch {
      // ignorieren
    }
  }

  /**
   * Warme, zarte, verträumte Dachboden-Spieluhr (6-Ton-Arpeggio in F-Dur / C-Dur).
   */
  playMusicBoxChime() {
    if (this.muted || !this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime + 0.015;
      // Verträumte Spieluhr-Figur in Fmaj7 / C-Dur (C5 -> F5 -> A5 -> C6 -> E6 -> C6)
      const notes = [
        { offset: 0.0, freq: NOTE_FREQ.C5, dur: 1.25, peak: 0.072 },
        { offset: 0.155, freq: NOTE_FREQ.F5, dur: 1.32, peak: 0.078 },
        { offset: 0.31, freq: NOTE_FREQ.A5, dur: 1.38, peak: 0.082 },
        { offset: 0.47, freq: NOTE_FREQ.C6, dur: 1.48, peak: 0.086 },
        { offset: 0.635, freq: NOTE_FREQ.E6, dur: 1.55, peak: 0.078 },
        { offset: 0.82, freq: NOTE_FREQ.C6, dur: 1.75, peak: 0.074 }
      ];

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3800, t);
      lp.Q.value = 0.6;
      lp.connect(this.sfxGain);

      for (const n of notes) {
        const s = t + n.offset;
        const osc = this.ctx.createOscillator();
        const over2 = this.ctx.createOscillator();
        const over3 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const g2 = this.ctx.createGain();
        const g3 = this.ctx.createGain();

        // Kristallklarer Sinuston (Spieluhr-Zunge)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, s);

        // Feine Glocken-Obertöne (Oktave + 3. Teilton, kurz & perlend)
        over2.type = 'sine';
        over2.frequency.setValueAtTime(n.freq * 2.0, s);
        over3.type = 'sine';
        over3.frequency.setValueAtTime(n.freq * 3.0, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(n.peak, s + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur);

        g2.gain.setValueAtTime(0.0001, s);
        g2.gain.linearRampToValueAtTime(n.peak * 0.24, s + 0.005);
        g2.gain.exponentialRampToValueAtTime(0.0001, s + n.dur * 0.34);

        g3.gain.setValueAtTime(0.0001, s);
        g3.gain.linearRampToValueAtTime(n.peak * 0.1, s + 0.004);
        g3.gain.exponentialRampToValueAtTime(0.0001, s + 0.17);

        osc.connect(gain);
        over2.connect(g2);
        g2.connect(gain);
        over3.connect(g3);
        g3.connect(gain);
        gain.connect(lp);

        osc.start(s);
        over2.start(s);
        over3.start(s);
        osc.stop(s + n.dur + 0.05);
        over2.stop(s + n.dur * 0.38 + 0.04);
        over3.stop(s + 0.22);
      }
    } catch {
      // ignorieren
    }
  }

  /**
   * Kurzes, verspieltes Glöckchen-Klingeln (2 sanfte helle Glocken-Töne) für den Feder-Spielbogen.
   */
  playMobileJingle() {
    if (this.muted || !this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime + 0.005;
      const jitter = 0.985 + Math.random() * 0.03;
      const chimes = [
        { offset: 0.0, freq: NOTE_FREQ.E6 * jitter, dur: 0.34, peak: 0.082 },
        { offset: 0.095, freq: NOTE_FREQ.A6 * jitter, dur: 0.44, peak: 0.088 }
      ];

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 5000;
      lp.connect(this.sfxGain);

      for (const c of chimes) {
        const s = t + c.offset;
        const osc = this.ctx.createOscillator();
        const bell = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const bellGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(c.freq, s);

        bell.type = 'sine';
        bell.frequency.setValueAtTime(c.freq * 2.756, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(c.peak, s + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + c.dur);

        bellGain.gain.setValueAtTime(0.0001, s);
        bellGain.gain.linearRampToValueAtTime(c.peak * 0.22, s + 0.004);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, s + c.dur * 0.36);

        osc.connect(gain);
        bell.connect(bellGain);
        bellGain.connect(gain);
        gain.connect(lp);

        osc.start(s);
        bell.start(s);
        osc.stop(s + c.dur + 0.04);
        bell.stop(s + c.dur * 0.4 + 0.03);
      }
    } catch {
      // ignorieren
    }
  }

  /**
   * Warmes, tiefes, gemütlich-atmosphärisches Gewitter-Donnergrollen (gefiltertes Pink-Noise
   * mit tiefem Lowpass-Sweep 220 Hz -> 55 Hz, sanftem Nachgrollen & weichem Envelope).
   */
  playThunder(intensity = 0.85) {
    if (this.muted || !this._canPlaySfx()) return;
    const buf = this._pinkNoiseBuffer || this._noiseBuffer;
    if (!buf) return;
    try {
      const amp = Math.max(0.15, Math.min(1.2, Number.isFinite(Number(intensity)) ? Number(intensity) : 0.85));
      const now = this.ctx.currentTime + 0.02;
      const bufDur = buf.duration || 3.0;

      // 1. Haupt-Donnerrollen (tiefer Lowpass-Sweep 220 Hz -> 55 Hz + sanfter Sub-Wärme-Peak)
      const src1 = this.ctx.createBufferSource();
      src1.buffer = buf;
      src1.loop = true;

      const hp1 = this.ctx.createBiquadFilter();
      hp1.type = 'highpass';
      hp1.frequency.setValueAtTime(28, now);

      const lp1 = this.ctx.createBiquadFilter();
      lp1.type = 'lowpass';
      lp1.Q.value = 1.35;
      lp1.frequency.setValueAtTime(220, now);
      lp1.frequency.exponentialRampToValueAtTime(115, now + 0.55);
      lp1.frequency.exponentialRampToValueAtTime(55, now + 2.35);

      const g1 = this.ctx.createGain();
      g1.gain.setValueAtTime(0.0001, now);
      g1.gain.linearRampToValueAtTime(0.36 * amp, now + 0.16);
      g1.gain.linearRampToValueAtTime(0.21 * amp, now + 0.52);
      g1.gain.linearRampToValueAtTime(0.28 * amp, now + 0.92);
      g1.gain.exponentialRampToValueAtTime(0.0001, now + 2.95);

      src1.connect(hp1);
      hp1.connect(lp1);
      lp1.connect(g1);
      g1.connect(this.sfxGain);

      const offset1 = Math.random() * Math.max(0.1, bufDur * 0.6);
      src1.start(now, offset1);
      src1.stop(now + 3.05);

      // 2. Sanftes fernes Nachgrollen (+0.52s versetzt, noch tiefer & runder)
      const t2 = now + 0.52;
      const src2 = this.ctx.createBufferSource();
      src2.buffer = buf;
      src2.loop = true;

      const lp2 = this.ctx.createBiquadFilter();
      lp2.type = 'lowpass';
      lp2.Q.value = 1.05;
      lp2.frequency.setValueAtTime(165, t2);
      lp2.frequency.exponentialRampToValueAtTime(48, t2 + 2.35);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.0001, t2);
      g2.gain.linearRampToValueAtTime(0.20 * amp, t2 + 0.34);
      g2.gain.exponentialRampToValueAtTime(0.0001, t2 + 2.75);

      src2.connect(lp2);
      lp2.connect(g2);
      g2.connect(this.sfxGain);

      const offset2 = (offset1 + bufDur * 0.43) % Math.max(0.2, bufDur);
      src2.start(t2, offset2);
      src2.stop(t2 + 2.85);
    } catch {
      // ignorieren
    }
  }

  /**
   * Fröhlicher, warmer 4-Noten-Harfen-/Marimba-Aufschwung für erfolgreich ausgeführte Tricks!
   * (Nur weiche Sine-/Triangle-Wellen, 0 Square-Wellen.)
   */
  playTrickSuccess() {
    if (this.muted || !this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime + 0.01;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3600, t);
      lp.Q.value = 0.65;
      lp.connect(this.sfxGain);

      // 4 beschwingte Töne in G-Dur: G4 -> B4 -> D5 -> G5
      const notes = [
        { offset: 0.0, freq: NOTE_FREQ.G4, dur: 0.34, peak: 0.11 },
        { offset: 0.085, freq: NOTE_FREQ.B4, dur: 0.36, peak: 0.115 },
        { offset: 0.17, freq: NOTE_FREQ.D5, dur: 0.40, peak: 0.12 },
        { offset: 0.26, freq: NOTE_FREQ.G5, dur: 0.72, peak: 0.135 }
      ];

      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        const s = t + n.offset;
        const body = this.ctx.createOscillator();
        const over = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const overGain = this.ctx.createGain();

        body.type = 'triangle';
        body.frequency.setValueAtTime(n.freq, s);

        over.type = 'sine';
        over.frequency.setValueAtTime(n.freq * 2.0, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(n.peak, s + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur);

        overGain.gain.setValueAtTime(0.0001, s);
        overGain.gain.linearRampToValueAtTime(n.peak * (i === 3 ? 0.38 : 0.24), s + 0.007);
        overGain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur * 0.48);

        body.connect(gain);
        over.connect(overGain);
        overGain.connect(gain);
        gain.connect(lp);

        body.start(s);
        over.start(s);
        body.stop(s + n.dur + 0.04);
        over.stop(s + n.dur * 0.52 + 0.04);
      }
    } catch {
      // ignorieren
    }
  }

  /**
   * Festliche, warme 6-Noten-Talent-Show-Fanfare mit leuchtendem Harfen-/Celesta-Schluss-Akkord!
   * (Nur weiche Sine-/Triangle-Wellen, 0 Square-Wellen.)
   */
  playTalentShowFanfare() {
    if (this.muted || !this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime + 0.015;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(4200, t);
      lp.Q.value = 0.6;
      lp.connect(this.sfxGain);

      // 6 festliche Fanfaren-Töne: C5 -> E5 -> G5 -> A5 -> B5 -> C6
      const melody = [
        { offset: 0.0, freq: NOTE_FREQ.C5, dur: 0.34, peak: 0.10 },
        { offset: 0.095, freq: NOTE_FREQ.E5, dur: 0.34, peak: 0.105 },
        { offset: 0.19, freq: NOTE_FREQ.G5, dur: 0.36, peak: 0.11 },
        { offset: 0.285, freq: NOTE_FREQ.A5, dur: 0.34, peak: 0.11 },
        { offset: 0.375, freq: NOTE_FREQ.B5, dur: 0.36, peak: 0.115 },
        { offset: 0.47, freq: NOTE_FREQ.C6, dur: 0.95, peak: 0.135 }
      ];

      for (const n of melody) {
        const s = t + n.offset;
        const osc = this.ctx.createOscillator();
        const bell = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const bellGain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.freq, s);

        bell.type = 'sine';
        bell.frequency.setValueAtTime(n.freq * 2.0, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(n.peak, s + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur);

        bellGain.gain.setValueAtTime(0.0001, s);
        bellGain.gain.linearRampToValueAtTime(n.peak * 0.30, s + 0.008);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur * 0.5);

        osc.connect(gain);
        bell.connect(bellGain);
        bellGain.connect(gain);
        gain.connect(lp);

        osc.start(s);
        bell.start(s);
        osc.stop(s + n.dur + 0.05);
        bell.stop(s + n.dur * 0.55 + 0.04);
      }

      // Warmer, strahlender Cmaj9-Schluss-Akkord (sanft aufgerollt wie eine Konzertharfe)
      const chordFreqs = [NOTE_FREQ.C4, NOTE_FREQ.G4, NOTE_FREQ.D5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C6];
      chordFreqs.forEach((freq, idx) => {
        const s = t + 0.50 + idx * 0.028;
        const dur = 1.25;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = idx < 2 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(idx === chordFreqs.length - 1 ? 0.085 : 0.064, s + 0.022);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + dur);

        osc.connect(gain);
        gain.connect(lp);

        osc.start(s);
        osc.stop(s + dur + 0.06);
      });
    } catch {
      // ignorieren
    }
  }

  /**
   * Magisches, kristallines Celesta-Glitzern für freigeschaltete Sticker & Entdeckungen!
   * (Nur weiche Sine-Wellen, 0 Square-Wellen.)
   */
  playStickerChime() {
    if (this.muted || !this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime + 0.01;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(5400, t);
      lp.Q.value = 0.55;
      lp.connect(this.sfxGain);

      // Kristalline F-Lydisch-Celesta-Perlen: F5 -> A5 -> C6 -> E6 -> G6
      const sparkles = [
        { offset: 0.0, freq: NOTE_FREQ.F5, dur: 0.55, peak: 0.082 },
        { offset: 0.065, freq: NOTE_FREQ.A5, dur: 0.60, peak: 0.088 },
        { offset: 0.13, freq: NOTE_FREQ.C6, dur: 0.68, peak: 0.095 },
        { offset: 0.20, freq: NOTE_FREQ.E6, dur: 0.80, peak: 0.092 },
        { offset: 0.275, freq: NOTE_FREQ.G6, dur: 1.05, peak: 0.098 }
      ];

      for (const sp of sparkles) {
        const s = t + sp.offset;
        const osc = this.ctx.createOscillator();
        const over2 = this.ctx.createOscillator();
        const over3 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const g2 = this.ctx.createGain();
        const g3 = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(sp.freq, s);
        over2.type = 'sine';
        over2.frequency.setValueAtTime(sp.freq * 2.0, s);
        over3.type = 'sine';
        over3.frequency.setValueAtTime(sp.freq * 3.0, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(sp.peak, s + 0.007);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + sp.dur);

        g2.gain.setValueAtTime(0.0001, s);
        g2.gain.linearRampToValueAtTime(sp.peak * 0.28, s + 0.005);
        g2.gain.exponentialRampToValueAtTime(0.0001, s + sp.dur * 0.36);

        g3.gain.setValueAtTime(0.0001, s);
        g3.gain.linearRampToValueAtTime(sp.peak * 0.12, s + 0.004);
        g3.gain.exponentialRampToValueAtTime(0.0001, s + 0.16);

        osc.connect(gain);
        over2.connect(g2);
        g2.connect(gain);
        over3.connect(g3);
        g3.connect(gain);
        gain.connect(lp);

        osc.start(s);
        over2.start(s);
        over3.start(s);
        osc.stop(s + sp.dur + 0.04);
        over2.stop(s + sp.dur * 0.4 + 0.04);
        over3.stop(s + 0.2);
      }
    } catch {
      // ignorieren
    }
  }

  /**
   * Verträumtes, glitzerndes Abwärts- & Aufwärts-Sternen-Arpeggio für Sternschnuppen-Wünsche!
   * (Nur weiche Sine-/Triangle-Wellen, 0 Square-Wellen.)
   */
  playShootingStarWish() {
    if (this.muted || !this._canPlaySfx()) return;
    try {
      const t = this.ctx.currentTime + 0.015;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(5200, t);
      lp.Q.value = 0.55;
      lp.connect(this.sfxGain);

      // Zuerst glitzernder Sternenstaub-Abstieg, dann hoffnungsvoller Wunsch-Aufschwung!
      const notes = [
        // Abwärts-Glitzern (A6 -> G6 -> E6 -> D6 -> C6)
        { offset: 0.0, freq: NOTE_FREQ.A6, dur: 0.45, peak: 0.062, wave: 'sine' },
        { offset: 0.06, freq: NOTE_FREQ.G6, dur: 0.46, peak: 0.068, wave: 'sine' },
        { offset: 0.12, freq: NOTE_FREQ.E6, dur: 0.48, peak: 0.072, wave: 'sine' },
        { offset: 0.18, freq: NOTE_FREQ.D6, dur: 0.50, peak: 0.074, wave: 'sine' },
        { offset: 0.245, freq: NOTE_FREQ.C6, dur: 0.56, peak: 0.076, wave: 'triangle' },
        // Verträumter Wunsch-Aufstieg (G5 -> C6 -> E6 -> G6 -> C7)
        { offset: 0.34, freq: NOTE_FREQ.G5, dur: 0.68, peak: 0.078, wave: 'triangle' },
        { offset: 0.425, freq: NOTE_FREQ.C6, dur: 0.76, peak: 0.084, wave: 'sine' },
        { offset: 0.51, freq: NOTE_FREQ.E6, dur: 0.88, peak: 0.088, wave: 'sine' },
        { offset: 0.60, freq: NOTE_FREQ.G6, dur: 1.05, peak: 0.090, wave: 'sine' },
        { offset: 0.70, freq: NOTE_FREQ.C6 * 2.0, dur: 1.35, peak: 0.078, wave: 'sine' }
      ];

      for (const n of notes) {
        const s = t + n.offset;
        const osc = this.ctx.createOscillator();
        const shimmer = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const shimmerGain = this.ctx.createGain();

        osc.type = n.wave;
        osc.frequency.setValueAtTime(n.freq, s);

        shimmer.type = 'sine';
        shimmer.frequency.setValueAtTime(n.freq * 2.0, s);

        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.linearRampToValueAtTime(n.peak, s + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur);

        shimmerGain.gain.setValueAtTime(0.0001, s);
        shimmerGain.gain.linearRampToValueAtTime(n.peak * 0.2, s + 0.006);
        shimmerGain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur * 0.34);

        osc.connect(gain);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(gain);
        gain.connect(lp);

        osc.start(s);
        shimmer.start(s);
        osc.stop(s + n.dur + 0.05);
        shimmer.stop(s + n.dur * 0.38 + 0.04);
      }
    } catch {
      // ignorieren
    }
  }
}
