import { SoundState } from '@meadow-engine/core';
import { DAWN_SCALE, DUSK_SCALE, MASTER_VOLUME, NIGHT_PENTATONIC, PENTATONIC } from '../data/soundscape.data';

/** Synthesized ambience: wind, grass rustle, birds by day, crickets by night and a slow generative melody. */
export class Soundscape {
  private context: AudioContext | null = null;
  private master!: GainNode;
  private reverb!: ConvolverNode;
  private windFilter!: BiquadFilterNode;
  private windGain!: GainNode;
  private rustleGain!: GainNode;
  private cricketGain!: GainNode;
  private rainGain!: GainNode;
  private brookGain!: GainNode;
  private hour = 12;
  private fire = 0;
  private frogs = 0;
  private enabled = false;
  private night = 0;
  private timers: number[] = [];

  start(): void {
    if (this.context) {
      void this.context.resume();
      return;
    }
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    const context = new AudioCtor();
    this.context = context;
    this.master = context.createGain();
    this.master.gain.value = 0;
    this.master.gain.setTargetAtTime(this.enabled ? MASTER_VOLUME : 0, context.currentTime, 3);
    this.master.connect(context.destination);
    this.reverb = context.createConvolver();
    this.reverb.buffer = this.impulse(context, 4.5);
    const wet = context.createGain();
    wet.gain.value = 0.6;
    this.reverb.connect(wet).connect(this.master);

    const noise = context.createBufferSource();
    noise.buffer = this.brownNoise(context, 4);
    noise.loop = true;
    this.windFilter = context.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 420;
    this.windFilter.Q.value = 0.6;
    this.windGain = context.createGain();
    this.windGain.gain.value = 0.25;
    noise.connect(this.windFilter).connect(this.windGain).connect(this.master);
    noise.start();
    const rain = context.createBufferSource();
    rain.buffer = this.whiteNoise(context, 3);
    rain.loop = true;
    const rainHigh = context.createBiquadFilter();
    rainHigh.type = 'highpass';
    rainHigh.frequency.value = 900;
    const rainLow = context.createBiquadFilter();
    rainLow.type = 'lowpass';
    rainLow.frequency.value = 4500;
    this.rainGain = context.createGain();
    this.rainGain.gain.value = 0;
    rain.connect(rainHigh).connect(rainLow).connect(this.rainGain).connect(this.master);
    rain.start();
    const brook = context.createBufferSource();
    brook.buffer = this.brownNoise(context, 4);
    brook.loop = true;
    const brookFilter = context.createBiquadFilter();
    brookFilter.type = 'lowpass';
    brookFilter.frequency.value = 900;
    brookFilter.Q.value = 0.7;
    const bubble = context.createOscillator();
    bubble.frequency.value = 0.7;
    const bubbleDepth = context.createGain();
    bubbleDepth.gain.value = 250;
    bubble.connect(bubbleDepth).connect(brookFilter.frequency);
    bubble.start();
    this.brookGain = context.createGain();
    this.brookGain.gain.value = 0;
    brook.connect(brookFilter).connect(this.brookGain).connect(this.master);
    brook.start();

    const hiss = context.createBufferSource();
    hiss.buffer = this.whiteNoise(context, 2);
    hiss.loop = true;
    const rustleFilter = context.createBiquadFilter();
    rustleFilter.type = 'highpass';
    rustleFilter.frequency.value = 3200;
    this.rustleGain = context.createGain();
    this.rustleGain.gain.value = 0;
    hiss.connect(rustleFilter).connect(this.rustleGain).connect(this.master);
    hiss.start();

    const cricket = context.createOscillator();
    cricket.frequency.value = 4400;
    const pulse = context.createOscillator();
    pulse.type = 'square';
    pulse.frequency.value = 22;
    const pulseGain = context.createGain();
    pulseGain.gain.value = 0.5;
    const cricketAm = context.createGain();
    cricketAm.gain.value = 0.5;
    pulse.connect(pulseGain).connect(cricketAm.gain);
    this.cricketGain = context.createGain();
    this.cricketGain.gain.value = 0;
    cricket.connect(cricketAm).connect(this.cricketGain).connect(this.master);
    cricket.start();
    pulse.start();

    this.schedule(() => this.playNote(), 2200, 5200);
    this.schedule(() => this.chirp(), 1500, 4500);
    this.schedule(() => this.crackle(), 180, 900);
    this.schedule(() => this.ribbit(), 700, 2600);
    this.schedule(() => this.hoot(), 9000, 21000);
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (this.context) this.master.gain.setTargetAtTime(enabled ? MASTER_VOLUME : 0, this.context.currentTime, 0.4);
  }

  update(state: SoundState): void {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.night = state.night;
    this.windGain.gain.setTargetAtTime(0.08 + state.wind * 0.32, now, 0.4);
    this.windFilter.frequency.setTargetAtTime(260 + state.wind * 700, now, 0.5);
    this.rustleGain.gain.setTargetAtTime(Math.min(0.03, state.rustle * 0.02 + (state.walking ? 0.01 : 0)), now, 0.15);
    this.cricketGain.gain.setTargetAtTime(state.night * 0.012 * (0.6 + 0.4 * Math.sin(now * 0.7)) * (1 - state.rain), now, 0.6);
    this.rainGain.gain.setTargetAtTime(state.rain * 0.1, now, 0.8);
    this.brookGain.gain.setTargetAtTime(state.brook * 0.12, now, 0.6);
    this.hour = state.hour;
    this.fire = state.fire;
    this.frogs = state.frogs;
  }

  whoosh(strength: number): void {
    if (!this.context) return;
    const now = this.context.currentTime;
    const source = this.context.createBufferSource();
    source.buffer = this.whiteNoise(this.context, 1.6);
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(400, now + 1.4);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18 * strength, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
    source.connect(filter).connect(gain).connect(this.master);
    gain.connect(this.reverb);
    source.start(now);
  }

  dispose(): void {
    this.timers.forEach((timer) => window.clearTimeout(timer));
    void this.context?.close();
    this.context = null;
  }

  private schedule(action: () => void, min: number, max: number): void {
    const run = () => {
      action();
      this.timers.push(window.setTimeout(run, min + Math.random() * (max - min)));
    };
    this.timers.push(window.setTimeout(run, min));
  }

  private playNote(): void {
    if (!this.context) return;
    const scale = this.night > 0.5 ? NIGHT_PENTATONIC : this.hour < 9 ? DAWN_SCALE : this.hour > 17 ? DUSK_SCALE : PENTATONIC;
    const now = this.context.currentTime;
    const notes = Math.random() < 0.35 ? 2 : 1;
    for (let n = 0; n < notes; n++) {
      const note = scale[Math.floor(Math.random() * scale.length)];
      const frequency = 440 * Math.pow(2, (note - 69) / 12);
      const at = now + n * 0.18;
      const osc = this.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      const harmonic = this.context.createOscillator();
      harmonic.type = 'triangle';
      harmonic.frequency.value = frequency * 2;
      const harmonicGain = this.context.createGain();
      harmonicGain.gain.value = 0.18;
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.05, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 3.5);
      osc.connect(gain);
      harmonic.connect(harmonicGain).connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(at);
      harmonic.start(at);
      osc.stop(at + 3.6);
      harmonic.stop(at + 3.6);
    }
  }

  private chirp(): void {
    if (!this.context || this.night > 0.5) return;
    const now = this.context.currentTime;
    const pan = this.context.createStereoPanner();
    pan.pan.value = Math.random() * 2 - 1;
    pan.connect(this.master);
    pan.connect(this.reverb);
    const calls = 2 + Math.floor(Math.random() * 4);
    const base = 2600 + Math.random() * 1800;
    for (let i = 0; i < calls; i++) {
      const at = now + i * (0.09 + Math.random() * 0.05);
      const osc = this.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, at);
      osc.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.5), at + 0.05);
      osc.frequency.exponentialRampToValueAtTime(base * 0.9, at + 0.08);
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.025, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.085);
      osc.connect(gain).connect(pan);
      osc.start(at);
      osc.stop(at + 0.1);
    }
  }

  private crackle(): void {
    if (!this.context || this.fire < 0.2 || Math.random() > this.fire) return;
    const now = this.context.currentTime;
    const source = this.context.createBufferSource();
    source.buffer = this.whiteNoise(this.context, 0.06);
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900 + Math.random() * 1400;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(this.fire * (0.01 + Math.random() * 0.025), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05 + Math.random() * 0.04);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(now);
  }

  private ribbit(): void {
    if (!this.context || this.frogs < 0.05) return;
    const now = this.context.currentTime;
    const pan = this.context.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(this.master);
    const base = 180 + Math.random() * 120;
    for (let i = 0; i < 2; i++) {
      const at = now + i * 0.13;
      const osc = this.context.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(base * 1.4, at);
      osc.frequency.exponentialRampToValueAtTime(base, at + 0.09);
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.03 * this.frogs, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
      osc.connect(filter).connect(gain).connect(pan);
      osc.start(at);
      osc.stop(at + 0.12);
    }
  }

  private hoot(): void {
    if (!this.context || this.night < 0.6) return;
    const now = this.context.currentTime;
    [0, 0.42, 0.62].forEach((offset, i) => {
      const at = now + offset;
      const osc = this.context!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 420 : 380, at);
      osc.frequency.exponentialRampToValueAtTime(i === 0 ? 400 : 340, at + 0.28);
      const gain = this.context!.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.05, at + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.32);
      osc.connect(gain).connect(this.master);
      gain.connect(this.reverb);
      osc.start(at);
      osc.stop(at + 0.34);
    });
  }

  private brownNoise(context: AudioContext, seconds: number): AudioBuffer {
    const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    return buffer;
  }

  private whiteNoise(context: AudioContext, seconds: number): AudioBuffer {
    const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private impulse(context: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(context.sampleRate * seconds);
    const buffer = context.createBuffer(2, length, context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    }
    return buffer;
  }
}
