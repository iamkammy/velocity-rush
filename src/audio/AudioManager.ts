type NoteType = OscillatorType;

interface MusicTheme {
  tempo: number;
  root: number;
  mode: 'minor' | 'major';
}

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];

class AudioManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private engineBus: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineOscA: OscillatorNode | null = null;
  private engineOscB: OscillatorNode | null = null;
  private screechGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private engineOn = false;
  private musicTimer: number | null = null;
  private step = 0;
  private nextNote = 0;
  private theme: MusicTheme = { tempo: 104, root: 45, mode: 'minor' };
  private musicActive = false;
  private volumes = { sfx: 0.75, music: 0.45, muted: false };

  init(): void {
    if (this.ctx || typeof window === 'undefined') return;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;

    const ctx = new Ctor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    this.master = master;

    const sfx = ctx.createGain();
    sfx.gain.value = this.volumes.sfx;
    sfx.connect(master);
    this.sfxBus = sfx;

    const music = ctx.createGain();
    music.gain.value = this.volumes.music;
    music.connect(master);
    this.musicBus = music;

    // Engine chain
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    filter.Q.value = 1.2;
    this.engineFilter = filter;

    const engineBus = ctx.createGain();
    engineBus.gain.value = 0;
    engineBus.connect(master);
    filter.connect(engineBus);
    this.engineBus = engineBus;

    const oscA = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscA.frequency.value = 55;
    oscA.connect(filter);
    oscA.start();
    this.engineOscA = oscA;

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = 82.5;
    oscB.connect(filter);
    oscB.start();
    this.engineOscB = oscB;

    // Noise buffer used for screech, crash and boost
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;

    // Tyre screech loop
    const screech = ctx.createBufferSource();
    screech.buffer = buffer;
    screech.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2400;
    bp.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    screech.connect(bp);
    bp.connect(gain);
    gain.connect(sfx);
    screech.start();
    this.screechGain = gain;

    this.applyVolumes();
  }

  private resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  ensure(): void {
    this.init();
    this.resume();
  }

  setVolumes(sfx: number, music: number, muted: boolean): void {
    this.volumes = { sfx, music, muted };
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.sfxBus?.gain.setTargetAtTime(this.volumes.muted ? 0 : this.volumes.sfx, t, 0.05);
    this.musicBus?.gain.setTargetAtTime(this.volumes.muted ? 0 : this.volumes.music, t, 0.05);
  }

  // ---- Engine ------------------------------------------------------------

  startEngine(): void {
    this.engineOn = true;
  }

  stopEngine(): void {
    this.engineOn = false;
    if (this.ctx && this.engineBus) {
      this.engineBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    }
  }

  setEngine(rpm01: number, throttle: boolean, boosting: boolean): void {
    if (!this.ctx || !this.engineOscA || !this.engineOscB || !this.engineFilter || !this.engineBus) return;
    const t = this.ctx.currentTime;
    const r = Math.max(0, Math.min(1.2, rpm01));
    const freq = 46 + r * 168 + (boosting ? 18 : 0);
    this.engineOscA.frequency.setTargetAtTime(freq, t, 0.05);
    this.engineOscB.frequency.setTargetAtTime(freq * 1.51, t, 0.07);
    this.engineFilter.frequency.setTargetAtTime(400 + r * 2800 + (boosting ? 700 : 0), t, 0.06);
    const target = this.engineOn ? (throttle ? 0.075 : 0.04) + r * 0.035 : 0;
    this.engineBus.gain.setTargetAtTime(target, t, 0.08);

    if (this.screechGain) {
      const screech = throttle && r > 0.55 && boosting ? 0.018 : 0;
      this.screechGain.gain.setTargetAtTime(screech, t, 0.08);
    }
  }

  setScreech(amount: number): void {
    if (!this.ctx || !this.screechGain) return;
    this.screechGain.gain.setTargetAtTime(Math.max(0, Math.min(1, amount)) * 0.05, this.ctx.currentTime, 0.06);
  }

  // ---- One-shots ---------------------------------------------------------

  private noiseBurst(duration: number, filterType: BiquadFilterType, startFreq: number, endFreq: number, gain: number, delay = 0): void {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(startFreq, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxBus);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  private tone(freq: number, duration: number, type: NoteType, gain: number, delay = 0, endFreq?: number): void {
    if (!this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  playClick(): void {
    this.ensure();
    this.tone(760, 0.07, 'sine', 0.05);
  }

  playHorn(): void {
    this.ensure();
    this.tone(392, 0.34, 'square', 0.05);
    this.tone(494, 0.34, 'square', 0.035);
  }

  playCrash(): void {
    this.noiseBurst(0.5, 'lowpass', 1800, 120, 0.4);
    this.tone(120, 0.4, 'sine', 0.25, 0, 40);
  }

  playNearMiss(): void {
    this.ensure();
    this.tone(880, 0.09, 'sine', 0.05);
    this.tone(1320, 0.12, 'sine', 0.04, 0.07);
  }

  playCheckpoint(): void {
    this.ensure();
    this.tone(660, 0.1, 'triangle', 0.06);
    this.tone(990, 0.14, 'triangle', 0.05, 0.09);
    this.tone(1320, 0.18, 'triangle', 0.04, 0.18);
  }

  playBoost(): void {
    this.ensure();
    this.noiseBurst(0.7, 'bandpass', 300, 2600, 0.22);
    this.tone(150, 0.6, 'sawtooth', 0.07, 0, 620);
  }

  playShift(): void {
    this.tone(240, 0.06, 'square', 0.03, 0, 180);
  }

  // ---- Music -------------------------------------------------------------

  startMusic(theme: MusicTheme): void {
    this.ensure();
    if (!this.ctx) return;
    this.stopMusic();
    this.theme = theme;
    this.musicActive = true;
    this.step = 0;
    this.nextNote = this.ctx.currentTime + 0.15;
    this.musicTimer = window.setInterval(() => this.scheduler(), 30);
  }

  stopMusic(): void {
    this.musicActive = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduler(): void {
    if (!this.ctx || !this.musicActive) return;
    const stepDur = 60 / this.theme.tempo / 4;
    while (this.nextNote < this.ctx.currentTime + 0.14) {
      this.scheduleStep(this.step, this.nextNote, stepDur);
      this.nextNote += stepDur;
      this.step = (this.step + 1) % 64;
    }
  }

  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private scheduleStep(step: number, time: number, stepDur: number): void {
    if (!this.ctx || !this.musicBus) return;
    const scale = this.theme.mode === 'minor' ? MINOR : MAJOR;
    const bar = Math.floor(step / 16);
    const inBar = step % 16;
    const progression = this.theme.mode === 'minor' ? [0, 5, 3, 4] : [0, 4, 5, 3];
    const degree = progression[bar % progression.length];

    const bassMidi = this.theme.root + scale[degree % 7] + (degree >= 7 ? 12 : 0);
    if (inBar % 4 === 0) {
      this.musicNote(this.midiToFreq(bassMidi), time, stepDur * 3.4, 'sawtooth', 0.06, 420);
    }

    const arpDegree = (degree + (inBar % 8 === 0 ? 0 : inBar % 4)) % 7;
    const arpMidi = this.theme.root + 12 + scale[arpDegree] + (inBar >= 8 ? 12 : 0);
    if (inBar % 2 === 0) {
      this.musicNote(this.midiToFreq(arpMidi), time, stepDur * 1.5, 'triangle', 0.022, 2600);
    }

    if (inBar === 0) {
      for (let i = 0; i < 3; i++) {
        const chordMidi = this.theme.root + 12 + scale[(degree + i * 2) % 7];
        this.musicNote(this.midiToFreq(chordMidi), time, stepDur * 15, 'sine', 0.014, 1600);
      }
    }

    if (inBar % 4 === 2) {
      this.musicNoise(time, 0.04, 0.012);
    }
  }

  private musicNote(freq: number, time: number, dur: number, type: NoteType, gain: number, cutoff: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(gain, time + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  private musicNoise(time: number, dur: number, gain: number): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicBus);
    src.start(time);
    src.stop(time + dur + 0.02);
  }
}

export const audio = new AudioManager();
