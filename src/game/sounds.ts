// Procedural sound generator using Web Audio API
// Creates realistic Minecraft-style sounds without beeps or robotic tones

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxVolume = 0.7;
  private enabled = true;

  private walkTimer = 0;
  private walkInterval = 0.45; // seconds between footstep sounds
  private lastSurface: 'grass' | 'stone' | 'dirt' | 'sand' | 'wood' | 'gravel' | 'water' = 'grass';

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.sfxVolume;
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('Audio not available:', e);
    }
  }

  setVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) this.masterGain.gain.value = this.sfxVolume;
  }

  setEnabled(v: boolean) {
    this.enabled = v;
    if (this.masterGain) this.masterGain.gain.value = v ? this.sfxVolume : 0;
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled || !this.ctx || !this.masterGain) return null;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  // ─── FOOTSTEP SOUNDS ────────────────────────────────────────────────────────
  tickFootsteps(dt: number, isMoving: boolean, surface: typeof this.lastSurface, inWater: boolean) {
    if (!isMoving) { this.walkTimer = 0; return; }
    this.lastSurface = surface;
    this.walkTimer += dt;
    const interval = inWater ? 0.6 : this.walkInterval;
    if (this.walkTimer >= interval) {
      this.walkTimer = 0;
      if (inWater) {
        this.playWaterSplash(0.3);
      } else {
        this.playFootstep(surface);
      }
    }
  }

  playFootstep(surface: typeof this.lastSurface) {
    const ctx = this.getCtx();
    if (!ctx) return;

    switch (surface) {
      case 'grass': this.playGrassStep(ctx); break;
      case 'stone': this.playStoneStep(ctx); break;
      case 'dirt':  this.playDirtStep(ctx); break;
      case 'sand':  this.playSandStep(ctx); break;
      case 'wood':  this.playWoodStep(ctx); break;
      case 'gravel':this.playGravelStep(ctx); break;
      default:      this.playGrassStep(ctx); break;
    }
  }

  private playGrassStep(ctx: AudioContext) {
    // Soft thud + rustle: layered noise bursts
    const now = ctx.currentTime;
    const variation = 0.9 + Math.random() * 0.2;

    // Thud layer
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 40);
      data[i] = (Math.random() * 2 - 1) * env * 0.5;
      // Low frequency thud
      data[i] += Math.sin(2 * Math.PI * 120 * variation * t) * env * 0.3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 800;
    const gain = ctx.createGain();
    gain.gain.value = 0.35;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);

    // Rustle layer
    const rbuf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const rdata = rbuf.getChannelData(0);
    for (let i = 0; i < rdata.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 20) * Math.sin(Math.PI * t / 0.12);
      rdata[i] = (Math.random() * 2 - 1) * env;
    }
    const rsrc = ctx.createBufferSource();
    rsrc.buffer = rbuf;
    const rfilt = ctx.createBiquadFilter();
    rfilt.type = 'bandpass';
    rfilt.frequency.value = 1800;
    rfilt.Q.value = 0.8;
    const rgain = ctx.createGain();
    rgain.gain.value = 0.18;
    rsrc.connect(rfilt); rfilt.connect(rgain); rgain.connect(this.masterGain!);
    rsrc.start(now + 0.01);
  }

  private playStoneStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const variation = 0.85 + Math.random() * 0.3;

    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 35);
      data[i] = (Math.random() * 2 - 1) * env * 0.6;
      data[i] += Math.sin(2 * Math.PI * 200 * variation * t) * env * 0.15;
      data[i] += Math.sin(2 * Math.PI * 350 * variation * t) * env * 0.1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = 400;
    const gain = ctx.createGain();
    gain.gain.value = 0.45;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playDirtStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 30);
      data[i] = (Math.random() * 2 - 1) * env * 0.55;
      data[i] += Math.sin(2 * Math.PI * 90 * t) * env * 0.25;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 1200;
    const gain = ctx.createGain();
    gain.gain.value = 0.35;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playSandStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 18) * (1 - Math.exp(-t * 80));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 2200;
    filt.Q.value = 0.5;
    const gain = ctx.createGain();
    gain.gain.value = 0.28;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playWoodStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const variation = 0.9 + Math.random() * 0.2;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.09, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 45);
      data[i] = Math.sin(2 * Math.PI * 180 * variation * t) * env * 0.4;
      data[i] += (Math.random() * 2 - 1) * env * 0.3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = 0.4;
    src.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playGravelStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 25);
      data[i] = (Math.random() * 2 - 1) * env * 0.8;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 600;
    filt.Q.value = 1.5;
    const gain = ctx.createGain();
    gain.gain.value = 0.4;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playWaterSplash(vol = 0.5) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 12) * (1 - Math.exp(-t * 60));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 1200;
    filt.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  // ─── BLOCK BREAKING ─────────────────────────────────────────────────────────
  playBlockBreak(blockType: number) {
    const ctx = this.getCtx();
    if (!ctx) return;

    // Different sounds per block type
    const now = ctx.currentTime;

    if (blockType === 3 || blockType === 10 || blockType === 11 || blockType === 13) {
      // Stone, ores, bedrock - rocky crack
      this.playStoneCrack(ctx, now);
    } else if (blockType === 6) {
      // Log - wood crack
      this.playWoodCrack(ctx, now);
    } else if (blockType === 7) {
      // Leaves - leaf rustle
      this.playLeafRustle(ctx, now);
    } else if (blockType === 4 || blockType === 9) {
      // Sand, gravel - soft crunch
      this.playSandCrunch(ctx, now);
    } else if (blockType === 1 || blockType === 2) {
      // Grass, dirt - dirt thud
      this.playDirtCrunch(ctx, now);
    } else {
      this.playStoneCrack(ctx, now);
    }
  }

  private playStoneCrack(ctx: AudioContext, now: number) {
    // Low rock crack with debris scatter
    const variation = 0.85 + Math.random() * 0.3;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 12) * (1 - Math.exp(-t * 200));
      data[i] = (Math.random() * 2 - 1) * env * 0.9;
      data[i] += Math.sin(2 * Math.PI * 80 * variation * t) * Math.exp(-t * 30) * 0.3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 2000;
    const gain = ctx.createGain();
    gain.gain.value = 0.55;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);

    // High click for crack definition
    const hbuf = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate);
    const hdata = hbuf.getChannelData(0);
    for (let i = 0; i < hdata.length; i++) {
      const t = i / ctx.sampleRate;
      hdata[i] = (Math.random() * 2 - 1) * Math.exp(-t * 150);
    }
    const hsrc = ctx.createBufferSource();
    hsrc.buffer = hbuf;
    const hfilt = ctx.createBiquadFilter();
    hfilt.type = 'highpass';
    hfilt.frequency.value = 3000;
    const hgain = ctx.createGain();
    hgain.gain.value = 0.3;
    hsrc.connect(hfilt); hfilt.connect(hgain); hgain.connect(this.masterGain!);
    hsrc.start(now);
  }

  private playWoodCrack(ctx: AudioContext, now: number) {
    const variation = 0.9 + Math.random() * 0.2;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 15);
      data[i] = Math.sin(2 * Math.PI * 140 * variation * t) * env * 0.5;
      data[i] += Math.sin(2 * Math.PI * 280 * variation * t) * env * 0.2;
      data[i] += (Math.random() * 2 - 1) * env * 0.3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    src.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playLeafRustle(ctx: AudioContext, now: number) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.18, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.sin(Math.PI * t / 0.18) * Math.exp(-t * 8);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 2500;
    filt.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.value = 0.3;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playSandCrunch(ctx: AudioContext, now: number) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 20);
      data[i] = (Math.random() * 2 - 1) * env * 0.85;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 1800;
    filt.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.value = 0.38;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playDirtCrunch(ctx: AudioContext, now: number) {
    const variation = 0.9 + Math.random() * 0.2;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.18, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 18);
      data[i] = (Math.random() * 2 - 1) * env * 0.7;
      data[i] += Math.sin(2 * Math.PI * 70 * variation * t) * env * 0.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 1500;
    const gain = ctx.createGain();
    gain.gain.value = 0.42;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  // ─── BLOCK PLACE ────────────────────────────────────────────────────────────
  playBlockPlace(blockType: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Thud + click for placing
    const variation = 0.9 + Math.random() * 0.2;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 30) * (1 - Math.exp(-t * 300));
      const freq = blockType === 3 ? 160 : blockType === 6 ? 200 : 130;
      data[i] = Math.sin(2 * Math.PI * freq * variation * t) * env * 0.5;
      data[i] += (Math.random() * 2 - 1) * env * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.value = 0.45;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  // ─── DAMAGE ─────────────────────────────────────────────────────────────────
  playDamage() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.2);
  }

  // ─── ITEM PICKUP ────────────────────────────────────────────────────────────
  playPickup() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Pleasant chime - not robotic
    const freqs = [523, 659, 784];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0, now + i * 0.05);
      gain.gain.linearRampToValueAtTime(0.15, now + i * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.18);
      osc.connect(gain); gain.connect(this.masterGain!);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.2);
    });
  }

  destroy() {
    this.ctx?.close();
    this.ctx = null;
  }
}

export const soundEngine = new SoundEngine();
