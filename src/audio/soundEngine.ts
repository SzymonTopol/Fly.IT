export const DEFAULT_RADIO_STREAM_URL = 'https://stream.srg-ssr.ch/m/rsj/mp3_128';

class SoundEngine {
  private audioEl: HTMLAudioElement | null = null;
  private currentUrl = '';

  private audioCtx: AudioContext | null = null;
  private cabinMasterGain: GainNode | null = null;
  private isCabinRunning = false;
  private suspendTimeout: number | null = null;

  public async syncRadio(enabled: boolean, volume: number, url: string): Promise<boolean> {
    const clampedVolume = Math.min(1, Math.max(0, volume));

    if (!enabled) {
      if (this.audioEl) {
        if (!this.audioEl.paused) this.audioEl.pause();
        this.audioEl.removeAttribute('src');
        this.audioEl.load();
      }
      this.currentUrl = '';
      return false;
    }

    const cleanUrl = url.trim() || DEFAULT_RADIO_STREAM_URL;
    const audio = this.ensureAudioElement(cleanUrl);
    audio.volume = clampedVolume;

    try {
      if (audio.paused) {
        await audio.play();
      }
      return true;
    } catch (err) {
      console.error('Radio stream playback error:', err);
      this.currentUrl = '';
      return false;
    }
  }

  public async syncCabin(enabled: boolean, volume: number): Promise<void> {
    if (!enabled && !this.audioCtx) return;

    this.initCabinGraph();
    if (!this.audioCtx || !this.cabinMasterGain) return;

    if (enabled) {
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      this.isCabinRunning = true;
      const targetGain = Math.min(1, Math.max(0, volume)) * 0.65;
      this.cabinMasterGain.gain
        .cancelScheduledValues(this.audioCtx.currentTime)
        .setTargetAtTime(targetGain, this.audioCtx.currentTime, 0.25);

      if (this.suspendTimeout !== null) {
        window.clearTimeout(this.suspendTimeout);
        this.suspendTimeout = null;
      }
    } else if (this.isCabinRunning) {
      this.isCabinRunning = false;
      this.cabinMasterGain.gain
        .cancelScheduledValues(this.audioCtx.currentTime)
        .setTargetAtTime(0, this.audioCtx.currentTime, 0.2);

      this.suspendTimeout = window.setTimeout(() => {
        if (!this.isCabinRunning && this.audioCtx?.state === 'running') {
          void this.audioCtx.suspend();
        }
      }, 650);
    }
  }

  public stopAll(): void {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.removeAttribute('src');
      this.audioEl.load();
      this.currentUrl = '';
    }

    if (this.suspendTimeout !== null) {
      window.clearTimeout(this.suspendTimeout);
      this.suspendTimeout = null;
    }

    if (this.audioCtx && this.cabinMasterGain) {
      this.isCabinRunning = false;
      this.cabinMasterGain.gain
        .cancelScheduledValues(this.audioCtx.currentTime)
        .setTargetAtTime(0, this.audioCtx.currentTime, 0.05);
    }
  }

  private ensureAudioElement(url: string): HTMLAudioElement {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'none';
    }

    if (this.currentUrl !== url) {
      this.audioEl.src = url;
      this.currentUrl = url;
      this.audioEl.load();
    }

    return this.audioEl;
  }

  private initCabinGraph(): void {
    if (this.audioCtx) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    this.audioCtx = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);
    this.cabinMasterGain = masterGain;

    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 2.8;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 260;
    airFilter.Q.value = 0.7;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.55;

    whiteNoise.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(masterGain);

    const oscLow = ctx.createOscillator();
    oscLow.type = 'sine';
    oscLow.frequency.value = 58;

    const oscHarmonic = ctx.createOscillator();
    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.value = 116;

    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 160;

    const humGain = ctx.createGain();
    humGain.gain.value = 0.14;

    oscLow.connect(humFilter);
    oscHarmonic.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(masterGain);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.03;

    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 45;

    lfo.connect(lfoDepth);
    lfoDepth.connect(airFilter.frequency);

    whiteNoise.start();
    oscLow.start();
    oscHarmonic.start();
    lfo.start();
  }
}

export const soundEngine = new SoundEngine();