const MELODY = [0, 7, 12, 10, 7, 3, 5, 7, 0, 7, 15, 12, 10, 7, 5, 3,
  5, 12, 17, 15, 12, 8, 10, 12, 7, 10, 14, 12, 10, 7, 5, 2];
const ROOTS = [45, 41, 48, 43];
const frequency = (note) => 440 * 2 ** ((note - 69) / 12);

export class FlightAudio {
  constructor({ sound = true, music = true } = {}) {
    this.sound = sound;
    this.music = music;
    this.nodes = new Set();
    this.musicNodes = new Set();
    this.beat = 0;
    this.nextBeat = 0;
    this.flying = false;
  }

  wake() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio || this.unavailable || (!this.sound && !this.music)) return;
    let context;
    try {
      if (!this.context) {
        context = new Audio();
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.ratio.value = 6;
        const master = context.createGain();
        master.gain.value = 0.65;
        compressor.connect(master).connect(context.destination);
        const effects = context.createGain();
        const musicBus = context.createGain();
        effects.connect(compressor);
        musicBus.connect(compressor);
        const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
        effects.gain.value = this.sound ? 1 : 0;
        musicBus.gain.value = this.music ? 1 : 0;
        Object.assign(this, { context, effects, musicBus, noise });
      }
      if (this.context.state === "suspended") this.context.resume().catch(() => {});
    } catch {
      this.unavailable = true;
      if (context) context.close().catch(() => {});
    }
  }

  setEnabled(channel, enabled) {
    this[channel] = enabled;
    if (enabled) this.wake();
    const bus = channel === "sound" ? this.effects : this.musicBus;
    if (bus) {
      bus.gain.cancelScheduledValues(this.context.currentTime);
      bus.gain.setTargetAtTime(enabled ? 1 : 0, this.context.currentTime, 0.015);
    }
    if (channel === "music" && !enabled) this.stopNodes(this.musicNodes);
    if (channel === "sound" && !enabled) this.stopEngine();
  }

  stopNodes(nodes) {
    for (const source of [...nodes]) {
      try { source.stop(); } catch { /* Already ended. */ }
    }
    nodes.clear();
  }

  track(source, gain, filter, music) {
    const collection = music ? this.musicNodes : this.nodes;
    collection.add(source);
    source.onended = () => {
      collection.delete(source);
      source.disconnect();
      gain.disconnect();
      filter?.disconnect();
    };
  }

  note(hz, duration, volume, { type = "triangle", end = hz, when, music = false, noise = false, cutoff = 1800 } = {}) {
    const context = this.context;
    if (!context || context.state !== "running" || !(music ? this.music : this.sound)) return;
    const start = when ?? context.currentTime;
    const source = noise ? context.createBufferSource() : context.createOscillator();
    const gain = context.createGain();
    let filter;
    if (noise) {
      source.buffer = this.noise;
      filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = cutoff;
      source.connect(filter).connect(gain);
    } else {
      source.type = type;
      source.frequency.setValueAtTime(hz, start);
      source.frequency.exponentialRampToValueAtTime(Math.max(20, end), start + duration);
      source.connect(gain);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(music ? this.musicBus : this.effects);
    this.track(source, gain, filter, music);
    source.start(start);
    source.stop(start + duration + 0.01);
  }

  effect(kind) {
    const now = this.context?.currentTime ?? 0;
    const noise = (duration, volume, cutoff) => this.note(60, duration, volume, { noise: true, cutoff });
    if (kind === "shot" || kind === "enemyShot") {
      noise(0.075, kind === "shot" ? 0.12 : 0.055, 2400);
      this.note(kind === "shot" ? 150 : 100, 0.075, 0.055, { type: "square", end: 38 });
    } else if (kind === "hit") {
      noise(0.08, 0.075, 4200);
      this.note(850, 0.07, 0.035, { end: 220 });
    } else if (["kill", "victory", "damage", "defeat"].includes(kind)) {
      noise(kind === "victory" ? 0.9 : 0.45, 0.25, 800);
      this.note(100, 0.5, 0.15, { type: "sawtooth", end: 24 });
      if (kind === "victory" || kind === "defeat") {
        const notes = kind === "victory" ? [69, 72, 76, 81] : [57, 53, 50, 45];
        notes.forEach((note, i) => this.note(frequency(note), 0.4, 0.08, { when: now + i * 0.14 }));
      }
    } else if (kind === "warning") {
      this.note(660, 0.11, 0.045, { type: "square", end: 550 });
    } else if (kind === "ace") {
      [45, 48, 52].forEach((note, i) => this.note(frequency(note), 0.65, 0.065, { type: "sawtooth", when: now + i * 0.18 }));
    } else if (kind === "overheat") {
      noise(0.65, 0.12, 3500);
      this.note(220, 0.4, 0.075, { type: "square", end: 60 });
    } else if (kind === "gate") {
      this.note(784, 0.14, 0.05);
      this.note(1175, 0.22, 0.045, { when: now + 0.08 });
    } else if (kind === "gunReady") {
      this.note(660, 0.15, 0.045, { end: 990 });
    }
  }

  startEngine(jet) {
    if (this.engine || !this.sound || this.context?.state !== "running") return;
    const context = this.context;
    const source = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.type = jet ? "sine" : "sawtooth";
    source.frequency.value = 48;
    filter.type = "lowpass";
    filter.frequency.value = jet ? 700 : 160;
    gain.gain.value = 0.025;
    source.connect(filter).connect(gain).connect(this.effects);
    this.track(source, gain, filter, false);
    source.start();
    this.engine = { source, gain };
  }

  stopEngine() {
    if (!this.engine) return;
    this.engine.source.stop();
    this.engine = null;
  }

  update(game) {
    const context = this.context;
    if (!context || context.state !== "running") return;
    const flying = game.active && !game.paused;
    if (!flying) {
      if (this.flying) {
        this.stopEngine();
        this.stopNodes(this.musicNodes);
        this.stopNodes(this.nodes);
      }
      this.flying = false;
      this.nextBeat = 0;
      return;
    }
    this.flying = true;
    const jet = game.era === "desert" || game.era === "korea";
    this.startEngine(jet);
    const enginePitch = jet ? 146 : game.era === "wwii" ? 72 : 48;
    if (this.engine) this.engine.source.frequency.setTargetAtTime(enginePitch - game.player.tilt * 35, context.currentTime, 0.15);
    if (!this.music) { this.nextBeat = 0; return; }
    const duel = game.state === "boss" || game.state === "aceIntro";
    const step = 60 / ((duel ? 150 : 124) + (jet ? 10 : 0)) / 4;
    if (this.nextBeat < context.currentTime) this.nextBeat = context.currentTime;
    while (this.nextBeat < context.currentTime + 0.12) {
      const beat = this.beat++;
      const root = ROOTS[Math.floor(beat / 32) % ROOTS.length];
      const when = this.nextBeat;
      if (beat % 2 === 0) {
        const note = root + 12 + MELODY[Math.floor(beat / 2) % MELODY.length];
        this.note(frequency(note), step * 1.5, duel ? 0.032 : 0.025, { type: "square", when, music: true });
        this.note(frequency(root + (beat % 8 === 6 ? 7 : 0)), step * 1.6, 0.065, { when, music: true });
      }
      if (beat % 4 === 0) this.note(115, 0.13, 0.09, { end: 35, when, music: true });
      if (beat % 8 === 4) this.note(80, 0.09, 0.055, { noise: true, cutoff: 2100, when, music: true });
      if (duel || beat % 2 === 0) this.note(80, 0.035, 0.018, { noise: true, cutoff: 7000, when, music: true });
      this.nextBeat += step;
    }
  }
}
