export type SoundscapeMode =
  | 'off'
  | 'rain'
  | 'ocean'
  | 'harmony'
  | 'campfire'
  | 'wind';

const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private crackleTimer: number | null = null;
  private currentMode: SoundscapeMode = 'off';
  private volume = 0.45;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private clearActiveNodes() {
    if (this.crackleTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.activeNodes = [];
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 5): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private createCracklePopBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.035);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.0045));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    return buffer;
  }

  public setMode(mode: SoundscapeMode) {
    if (mode === this.currentMode) return;
    this.currentMode = mode;

    if (mode === 'off') {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0, now + 0.45);
        window.setTimeout(() => {
          if (this.currentMode === 'off') {
            this.clearActiveNodes();
          }
        }, 500);
      } else {
        this.clearActiveNodes();
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.clearActiveNodes();
    const now = ctx.currentTime;

    if (mode === 'rain') {
      const source = ctx.createBufferSource();
      source.buffer = this.createPinkNoiseBuffer(ctx, 5);
      source.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(950, now);

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(180, now);

      const layerGain = ctx.createGain();
      layerGain.gain.setValueAtTime(0.65, now);

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(layerGain);
      layerGain.connect(this.masterGain);

      source.start(now);
      this.activeNodes.push(source, highpass, lowpass, layerGain);
    } else if (mode === 'ocean') {
      const source = ctx.createBufferSource();
      source.buffer = this.createPinkNoiseBuffer(ctx, 6);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, now);
      filter.Q.setValueAtTime(0.7, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.11, now);

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(260, now);

      const layerGain = ctx.createGain();
      layerGain.gain.setValueAtTime(0.75, now);

      lfo.connect(lfoDepth);
      lfoDepth.connect(filter.frequency);

      source.connect(filter);
      filter.connect(layerGain);
      layerGain.connect(this.masterGain);

      source.start(now);
      lfo.start(now);
      this.activeNodes.push(source, filter, lfo, lfoDepth, layerGain);
    } else if (mode === 'harmony') {
      const freqs = [174.61, 261.63, 329.63, 392.0];
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(620, now);

      const layerGain = ctx.createGain();
      layerGain.gain.setValueAtTime(0.28, now);

      padFilter.connect(layerGain);
      layerGain.connect(this.masterGain);
      this.activeNodes.push(padFilter, layerGain);

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 1.5) * 4, now);

        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(0.25 / freqs.length, now);

        osc.connect(oscGain);
        oscGain.connect(padFilter);
        osc.start(now);
        this.activeNodes.push(osc, oscGain);
      });
    } else if (mode === 'campfire') {
      // Warm low ember bed
      const emberSource = ctx.createBufferSource();
      emberSource.buffer = this.createPinkNoiseBuffer(ctx, 5);
      emberSource.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(240, now);

      const emberGain = ctx.createGain();
      emberGain.gain.setValueAtTime(0.72, now);

      emberSource.connect(lowpass);
      lowpass.connect(emberGain);
      emberGain.connect(this.masterGain);
      emberSource.start(now);
      this.activeNodes.push(emberSource, lowpass, emberGain);

      // Gentle wood crackle bursts
      const popBuffer = this.createCracklePopBuffer(ctx);
      const crackleFilter = ctx.createBiquadFilter();
      crackleFilter.type = 'bandpass';
      crackleFilter.frequency.setValueAtTime(1650, now);
      crackleFilter.Q.setValueAtTime(1.4, now);

      const crackleBus = ctx.createGain();
      crackleBus.gain.setValueAtTime(0.22, now);
      crackleFilter.connect(crackleBus);
      crackleBus.connect(this.masterGain);
      this.activeNodes.push(crackleFilter, crackleBus);

      this.crackleTimer = window.setInterval(() => {
        if (this.currentMode !== 'campfire' || !this.ctx || this.ctx.state !== 'running') {
          return;
        }
        if (Math.random() > 0.62) return;
        const t = this.ctx.currentTime;
        const pop = this.ctx.createBufferSource();
        pop.buffer = popBuffer;
        pop.playbackRate.setValueAtTime(0.75 + Math.random() * 0.9, t);

        const popGain = this.ctx.createGain();
        popGain.gain.setValueAtTime(0.08 + Math.random() * 0.25, t);
        pop.connect(popGain);
        popGain.connect(crackleFilter);
        pop.start(t);
      }, 150);
    } else if (mode === 'wind') {
      const source = ctx.createBufferSource();
      source.buffer = this.createPinkNoiseBuffer(ctx, 6);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(380, now);
      filter.Q.setValueAtTime(2.2, now);

      const lfoA = ctx.createOscillator();
      lfoA.type = 'sine';
      lfoA.frequency.setValueAtTime(0.075, now);

      const lfoADepth = ctx.createGain();
      lfoADepth.gain.setValueAtTime(180, now);

      const lfoB = ctx.createOscillator();
      lfoB.type = 'sine';
      lfoB.frequency.setValueAtTime(0.17, now);

      const lfoBDepth = ctx.createGain();
      lfoBDepth.gain.setValueAtTime(70, now);

      const layerGain = ctx.createGain();
      layerGain.gain.setValueAtTime(0.55, now);

      lfoA.connect(lfoADepth);
      lfoADepth.connect(filter.frequency);
      lfoB.connect(lfoBDepth);
      lfoBDepth.connect(filter.frequency);

      source.connect(filter);
      filter.connect(layerGain);
      layerGain.connect(this.masterGain);

      source.start(now);
      lfoA.start(now);
      lfoB.start(now);
      this.activeNodes.push(
        source,
        filter,
        lfoA,
        lfoADepth,
        lfoB,
        lfoBDepth,
        layerGain
      );
    }

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.001, now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.8);
  }

  public setVolume(value: number) {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.ctx && this.masterGain && this.currentMode !== 'off') {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume, now, 0.08);
    }
  }

  public playRippleChime() {
    if (this.currentMode === 'off') return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const freq = PENTATONIC_HZ[Math.floor(Math.random() * PENTATONIC_HZ.length)];

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const chimeGain = ctx.createGain();
    chimeGain.gain.setValueAtTime(0.001, now);
    chimeGain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(chimeGain);
    chimeGain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.65);
  }

  public playBowlChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bowlGain = ctx.createGain();
    bowlGain.gain.setValueAtTime(0.001, now);
    bowlGain.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
    bowlGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
    bowlGain.connect(ctx.destination);

    [396, 594].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const partialGain = ctx.createGain();
      partialGain.gain.setValueAtTime(i === 0 ? 0.75 : 0.25, now);

      osc.connect(partialGain);
      partialGain.connect(bowlGain);
      osc.start(now);
      osc.stop(now + 3.9);
    });
  }

  public dispose() {
    this.clearActiveNodes();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
