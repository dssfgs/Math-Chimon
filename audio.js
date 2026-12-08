// audio.js — Web Audio API 8-bit 復古掌機音效合成器

const MUTE_STORAGE_KEY = 'chinesemon_muted_v1';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    this.unlocked = false;
  }

  async ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.unlocked = true;
  }

  setMuted(muted) {
    this.muted = muted;
    localStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  playTone(freq, duration, type = 'square', volume = 0.08) {
    if (this.muted || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playCorrect() {
    this.playTone(523, 0.08);
    setTimeout(() => this.playTone(659, 0.1), 60);
  }

  playWrong() {
    this.playTone(220, 0.15, 'sawtooth', 0.06);
  }

  playAttack() {
    this.playTone(180, 0.05, 'square', 0.05);
  }

  playCapture() {
    [440, 554, 659, 880].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.12), i * 80);
    });
  }
}

export const audio = new AudioManager();
