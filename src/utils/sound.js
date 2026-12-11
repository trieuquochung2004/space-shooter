const AUDIO_PREFS_KEY = 'space_shooter_audio_prefs';

const loadAudioPrefs = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(AUDIO_PREFS_KEY));
    return {
      bgmMuted: Boolean(raw?.bgmMuted),
      sfxMuted: Boolean(raw?.sfxMuted),
    };
  } catch {
    return { bgmMuted: false, sfxMuted: false };
  }
};

class SoundManager {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    const prefs = loadAudioPrefs();
    this.bgmMuted = prefs.bgmMuted;
    this.sfxMuted = prefs.sfxMuted;
    this.bgmTimer = null;
    this.bgmMode = null; // 'menu' | 'normal' | 'boss' | null
    this.paused = false;
    this.step = 0;
  }

  init() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.noiseBuffer = this.createNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ Web Audio
    }
  }

  createNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * 0.6, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  savePrefs() {
    localStorage.setItem(
      AUDIO_PREFS_KEY,
      JSON.stringify({ bgmMuted: this.bgmMuted, sfxMuted: this.sfxMuted })
    );
  }

  getPrefs() {
    return { bgmMuted: this.bgmMuted, sfxMuted: this.sfxMuted };
  }

  toggleBgm() {
    this.bgmMuted = !this.bgmMuted;
    this.savePrefs();
    if (this.bgmMuted) {
      this.clearBgmTimer();
    } else if (this.bgmMode && !this.paused) {
      this.init();
      this.runBgmLoop(this.bgmMode);
    }
    return this.getPrefs();
  }

  toggleSfx() {
    this.sfxMuted = !this.sfxMuted;
    this.savePrefs();
    if (!this.sfxMuted) {
      this.init();
      this.playCoin(1);
    }
    return this.getPrefs();
  }

  setPaused(isPaused) {
    this.paused = isPaused;
  }

  playTone(freq, duration, type = 'square', volume = 0.07, slideTo = null, isBgm = false) {
    if (isBgm ? this.bgmMuted : this.sfxMuted) return;
    if (isBgm && (!this.ctx || this.ctx.state !== 'running')) return;
    if (!this.ctx) this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Bỏ qua lỗi audio node nếu tab vừa đóng
    }
  }

  playNoise(duration = 0.2, volume = 0.12, cutoff = 900) {
    if (this.sfxMuted) return;
    if (!this.ctx) this.init();
    if (!this.ctx || !this.noiseBuffer || this.ctx.state === 'suspended') return;

    try {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);
      filter.frequency.exponentialRampToValueAtTime(120, now + duration);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      src.start(now);
      src.stop(now + duration);
    } catch {
      // Bỏ qua
    }
  }

  // === HIỆU ỨNG ÂM THANH (SFX) ===
  playShoot(heavy = false) {
    const jitter = (Math.random() - 0.5) * 45;
    this.playTone((heavy ? 540 : 720) + jitter, 0.075, 'square', 0.045, 190);
  }

  playHitArmor() {
    this.playTone(320, 0.05, 'triangle', 0.04, 180);
  }

  playExplosion(big = false) {
    if (big) {
      this.playNoise(0.55, 0.22, 650);
      this.playTone(115, 0.5, 'sawtooth', 0.12, 28);
    } else {
      this.playNoise(0.18, 0.11, 1100);
      this.playTone(190, 0.14, 'triangle', 0.06, 55);
    }
  }

  playCoin(combo = 1) {
    const pitchBoost = Math.min(350, combo * 15);
    this.playTone(880 + pitchBoost, 0.06, 'sine', 0.065, 1280 + pitchBoost);
  }

  playPowerUp() {
    this.playTone(523, 0.09, 'triangle', 0.08, 659);
    setTimeout(() => this.playTone(659, 0.13, 'triangle', 0.08, 1046), 75);
  }

  playShieldBreak() {
    this.playTone(620, 0.22, 'sawtooth', 0.08, 140);
  }

  playPlayerHit() {
    this.playNoise(0.24, 0.16, 700);
    this.playTone(150, 0.28, 'sawtooth', 0.12, 42);
  }

  playUlt() {
    this.playNoise(0.6, 0.24, 1400);
    this.playTone(260, 0.55, 'sawtooth', 0.14, 35);
    setTimeout(() => this.playTone(520, 0.35, 'triangle', 0.09, 120), 90);
  }

  playBossWarning() {
    [0, 260, 520].forEach((delay) => {
      setTimeout(() => {
        this.playTone(440, 0.18, 'sawtooth', 0.09, 620);
      }, delay);
    });
  }

  playLevelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, idx) => {
      setTimeout(() => this.playTone(note, 0.12, 'triangle', 0.075), idx * 70);
    });
  }

  playGameOver() {
    [392, 349.2, 311.1, 261.6].forEach((note, idx) => {
      setTimeout(() => this.playTone(note, 0.22, 'sawtooth', 0.07, note * 0.92), idx * 140);
    });
  }

  // === NHẠC NỀN (MENU / NORMAL / BOSS) ===
  clearBgmTimer() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  runBgmLoop(mode) {
    this.clearBgmTimer();

    if (mode === 'menu') {
      // Nhạc nền không gian êm dịu cho Màn hình chính (Am - F - C - G)
      const menuBass = [110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0, 130.81, 0, 130.81, 0, 98.0, 0, 98.0, 0];
      const menuArp = [
        329.63, 440.0, 523.25, 440.0,
        349.23, 440.0, 523.25, 392.0,
        329.63, 392.0, 523.25, 659.25,
        392.0, 493.88, 587.33, 493.88,
      ];

      this.bgmTimer = setInterval(() => {
        if (this.bgmMuted || this.paused || document.hidden) return;
        const idx = this.step % menuArp.length;

        if (menuBass[idx] > 0) {
          this.playTone(menuBass[idx], 0.42, 'triangle', 0.028, null, true);
        }
        if (menuArp[idx] > 0) {
          this.playTone(menuArp[idx], 0.26, 'sine', 0.022, null, true);
        }
        this.step += 1;
      }, 270);
      return;
    }

    const isBoss = mode === 'boss';
    const bassLine = isBoss
      ? [98.0, 98.0, 116.5, 98.0, 130.8, 116.5, 92.5, 98.0]
      : [110.0, 110.0, 130.8, 146.8, 98.0, 98.0, 110.0, 130.8];

    const melodyLine = isBoss
      ? [293.7, 0, 349.2, 311.1, 392.0, 0, 349.2, 293.7]
      : [440.0, 0, 523.2, 0, 587.3, 523.2, 440.0, 392.0];

    const tempoMs = isBoss ? 155 : 215;

    this.bgmTimer = setInterval(() => {
      if (this.bgmMuted || this.paused || document.hidden) return;
      const idx = this.step % bassLine.length;

      const bassFreq = bassLine[idx];
      if (bassFreq > 0) {
        this.playTone(bassFreq, isBoss ? 0.12 : 0.16, isBoss ? 'sawtooth' : 'triangle', 0.032, null, true);
      }

      const melFreq = melodyLine[idx];
      if (melFreq > 0) {
        this.playTone(melFreq, 0.11, isBoss ? 'square' : 'sine', 0.022, null, true);
      }

      this.step += 1;
    }, tempoMs);
  }

  startBGM(mode = 'normal') {
    if (this.bgmMode === mode && this.bgmTimer) return;
    this.bgmMode = mode;
    this.step = 0;
    if (!this.bgmMuted) {
      this.runBgmLoop(mode);
    }
  }

  stopBGM() {
    this.clearBgmTimer();
    this.bgmMode = null;
  }
}

export const sound = new SoundManager();