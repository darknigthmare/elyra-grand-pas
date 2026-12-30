import type { UniverseId } from "./gameData";
import { scores } from "./score";

export type SoundMix = { music: number; ambience: number; effects: number };
type Bus = keyof SoundMix;
type Cue = "step" | "encounter" | "reward" | "unlock" | "finish" | "star" | "error";
type Scene = {
  context: AudioContext;
  world: UniverseId;
  noise: AudioBuffer;
  buses: Record<Bus, GainNode>;
  sources: Set<AudioScheduledSourceNode>;
  next: number;
  bar: number;
  footsteps: number;
  star: number;
  lastStar: number;
};

const mix: SoundMix = { music: 0.45, ambience: 0.55, effects: 0.65 };
let active: Scene | undefined;
let timer: number | undefined;
const pitch = (root: number, offset: number) => root * 2 ** (offset / 12);

export function setMix(levels: SoundMix) {
  for (const bus of ["music", "ambience", "effects"] as const) {
    if (!Number.isFinite(levels[bus])) continue;
    mix[bus] = Math.min(1, Math.max(0, levels[bus]));
    if (active) {
      const gain = active.buses[bus].gain;
      const now = active.context.currentTime;
      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(mix[bus], now, 0.025);
    }
  }
}

function volume(target: AudioNode, level: number) {
  const gain = target.context.createGain();
  gain.gain.value = level;
  gain.connect(target);
  return gain;
}

function position(target: AudioNode, pan: number) {
  const panner = target.context.createStereoPanner();
  panner.pan.value = pan;
  panner.connect(target);
  return panner;
}

function start(scene: Scene, source: AudioScheduledSourceNode, time: number, duration?: number) {
  scene.sources.add(source);
  source.onended = () => scene.sources.delete(source);
  source.start(time);
  if (duration) source.stop(time + duration);
}

function envelope(target: AudioNode, time: number, length: number, level: number, attack: number) {
  const gain = volume(target, 0);
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(level, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.00001, time + length);
  return gain;
}

function tone(scene: Scene, bus: Bus, frequency: number, time: number, length: number,
  level: number, pan: number, attack = 0.012, end = frequency) {
  const voice = scene.context.createOscillator();
  voice.frequency.setValueAtTime(frequency, time);
  if (end !== frequency) voice.frequency.exponentialRampToValueAtTime(end, time + length);
  voice.connect(envelope(position(scene.buses[bus], pan), time, length, level, attack));
  start(scene, voice, time, length);
}

// A small stereo impulse with scattered early reflections, synthesized once per session.
function createMixer(context: AudioContext) {
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -9;
  limiter.ratio.value = 6;
  limiter.connect(context.destination);
  const space = context.createConvolver();
  const impulse = context.createBuffer(2, context.sampleRate * 2, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) {
      const t = i / context.sampleRate;
      if (t > 0.025) samples[i] = (Math.random() * 2 - 1) * Math.exp(-3.7 * t) * 0.01;
    }
  }
  space.normalize = false;
  space.buffer = impulse;
  space.connect(limiter);
  const buses = {
    music: volume(limiter, mix.music),
    ambience: volume(limiter, mix.ambience),
    effects: volume(limiter, mix.effects),
  };
  buses.music.connect(space);
  buses.effects.connect(volume(space, 0.55));
  const noise = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return { buses, noise, context };
}

function wind(scene: Scene) {
  const { context, world, buses } = scene;
  const [low, high, rate] = scores[world].air;
  const time = context.currentTime;
  [low, high].forEach((frequency, index) => {
    const air = context.createBufferSource();
    air.buffer = scene.noise;
    air.loop = true;
    air.playbackRate.value = index ? 1.21 : 0.87;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = world === "helios-9" ? 9 : 1.5;
    const breeze = volume(position(buses.ambience, index ? 0.55 : -0.5), 0);
    breeze.gain.setTargetAtTime(2.1 / Math.sqrt(frequency), time, 0.55);
    air.connect(filter).connect(breeze);
    const gust = context.createOscillator();
    gust.frequency.value = index ? rate * 1.64 : rate;
    const depth = context.createGain();
    depth.gain.value = frequency * 0.36;
    gust.connect(depth).connect(filter.frequency);
    start(scene, gust, time);
    start(scene, air, time);
  });
}

// Discrete calls live on the ambience bus so they survive a muted score.
function landscape(scene: Scene, time: number) {
  const pan = Math.random() * 1.5 - 0.75;
  const root = scores[scene.world].tonic;
  const call = (offset: number, from: number, to: number, length: number, level: number) =>
    tone(scene, "ambience", from, time + offset, length, level, pan, Math.min(0.36, length * 0.15), to);
  switch (scene.world) {
    case "vallee-elyra":
    case "xibalba-verte": {
      const bird = (scene.world === "vallee-elyra" ? 2250 : 1320) + Math.random() * 400;
      call(0, bird, bird * 1.45, 0.18, 0.012);
      call(0.22, bird * 1.25, bird * 0.89, 0.28, 0.009);
      break;
    }
    case "royaumes-couronne":
      call(0, root * 3, root * 3, 3.8, 0.019);
      call(0, root * 7.04, root * 7.04, 1.2, 0.007);
      break;
    case "neo-arcadia":
      for (let i = 0; i < 7; i++) call(i * 0.28 + Math.random() * 0.2, 640 + Math.random() * 700, 2350, 0.09, 0.012);
      break;
    case "noctis-hollow":
      call(0, root * 2.1, root * 1.85, 0.42, 0.035);
      call(0.6, root * 2, root * 1.61, 1.4, 0.029);
      break;
    case "helios-9":
      call(0, root * 6, root * 6, 0.45, 0.026);
      call(0.41, root * 6, root * 6, 0.55, 0.012);
      break;
    case "aetheria":
      call(0, root * 1.5, root * 3, 4.5, 0.027);
      call(0.15, root * 1.51, root * 3, 4.8, 0.021);
  }
}

function schedule() {
  const scene = active;
  if (!scene || document.hidden) return;
  const now = scene.context.currentTime;
  if (scene.next > now + 0.35) return;
  const { tonic, beat, chords, motif, instrument } = scores[scene.world];
  const [partial, brightness, length] = instrument;
  const chord = chords[scene.bar % chords.length];
  const time = Math.max(now, scene.next);
  const phrase = beat * 8;
  // Broad, slightly detuned bowed voices under a brighter plucked instrument.
  chord.forEach((offset, index) => {
    const frequency = pitch(tonic, offset);
    const pan = index % 2 ? 0.48 : -0.48;
    tone(scene, "music", frequency, time, phrase * 1.34, index ? 0.042 : 0.078, pan, beat * 1.8);
    tone(scene, "music", frequency * 1.003, time, phrase * 1.28, 0.024, -pan, beat * 2.1);
  });
  const reply = Math.floor(scene.bar / chords.length) % 2;
  motif.forEach(([at, voice], i) => {
    if (reply && i === 1) return;
    const note = reply && i === motif.length - 1 ? 5 : voice;
    const frequency = pitch(tonic, chord[note % 4] + (note >= 4 ? 12 : 0));
    const onset = time + at * beat;
    const level = i % 2 ? 0.058 : 0.077;
    const pan = Math.sin(i + scene.bar) * 0.38;
    tone(scene, "music", frequency, onset, length, level, pan);
    tone(scene, "music", frequency * partial, onset, length * 0.46, level * brightness, -pan, 0.006);
  });
  if (scene.bar % 2 === 0 || scene.world === "neo-arcadia") landscape(scene, time + (1 + Math.random() * 4) * beat);
  scene.bar++;
  scene.next = time + phrase;
}

function syncVisibility() {
  const context = active?.context;
  if (!context) return;
  window.clearInterval(timer);
  if (document.hidden) {
    void context.suspend().catch(() => undefined);
    return;
  }
  void context.resume().catch(() => undefined);
  schedule();
  timer = window.setInterval(schedule, 250);
}

/** Only the player's sound toggle creates an audio context. */
export function setAmbience(worldId: UniverseId | null): void {
  if (typeof window === "undefined" || !window.AudioContext) return;
  if (!worldId) {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", syncVisibility);
    if (active) void active.context.close().catch(() => undefined);
    active = undefined;
    return;
  }
  if (active?.world === worldId) return syncVisibility();
  let context: AudioContext | undefined;
  try {
    const previous = active;
    context = previous?.context ?? new AudioContext();
    const now = context.currentTime;
    const mixer = previous ?? createMixer(context);
    if (previous) {
      for (const node of previous.sources) node.stop(now + 0.09);
      for (const bus of Object.keys(mix) as Bus[]) {
        const gain = previous.buses[bus].gain;
        gain.cancelScheduledValues(now);
        gain.setTargetAtTime(0, now, 0.015);
        gain.setTargetAtTime(mix[bus], now + 0.1, 0.08);
      }
    }
    active = {
      context, world: worldId, noise: mixer.noise, buses: mixer.buses, sources: new Set(),
      next: now + 0.2, bar: 0, footsteps: 0, star: 0, lastStar: -Infinity,
    };
    wind(active);
    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    if (previous) playCue("unlock");
  } catch {
    // Unavailable audio must not block play in restricted webviews.
    if (!active && context) void context.close().catch(() => undefined);
    setAmbience(null);
  }
}

function footstep(scene: Scene, now: number) {
  const { beat, tonic, ground, chords } = scores[scene.world];
  const [impact, grain, duration] = ground;
  const side = ++scene.footsteps % 2 ? -0.23 : 0.23;
  const pitchShift = 0.91 + Math.random() * 0.18;
  tone(scene, "effects", impact * pitchShift, now, 0.102, 0.085, side, 0.005, 63);
  const crunch = scene.context.createBufferSource();
  crunch.buffer = scene.noise;
  crunch.playbackRate.value = pitchShift;
  const filter = scene.context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = grain * pitchShift;
  filter.Q.value = 0.75;
  crunch.connect(filter).connect(envelope(position(scene.buses.effects, side), now + 0.014, duration, 0.16, 0.007));
  start(scene, crunch, now, duration + 0.02);
  // A quiet instrumental response every fourth step follows the player's pace.
  if (scene.footsteps % 4 === 0) {
    const chord = chords[(scene.bar + chords.length - 1) % chords.length];
    const degree = (scene.footsteps / 4) % 4;
    tone(scene, "music", pitch(tonic, chord[degree] + 12), now, beat * 1.4, 0.034, -0.42);
  }
}

const intervals = {
  encounter: [7, 14, 12],
  reward: [12, 19, 26],
  unlock: [0, 14, 19, 24],
  finish: [0, 7, 14, 12, 19, 26, 31, 24],
  star: [7, 12, 14, 19, 24, 26, 31],
};

export function playCue(cue: Cue): void {
  const scene = active;
  if (!scene || document.hidden) return;
  const now = scene.context.currentTime;
  if (cue === "step") return footstep(scene, now);
  const { tonic } = scores[scene.world];
  if (cue === "error") {
    scene.star = 0;
    tone(scene, "effects", tonic * 2.1, now, 0.28, 0.099, -0.12, 0.012, tonic * 0.88);
    tone(scene, "effects", tonic * 1.5, now + 0.092, 0.3, 0.055, 0.1, 0.015, tonic);
    return;
  }
  const run = intervals[cue];
  let notes = run;
  if (cue === "star") {
    if (now - scene.lastStar > 4) scene.star = 0;
    notes = [run[scene.star++ % run.length]];
    scene.lastStar = now;
  }
  const finale = cue === "finish";
  const length = finale ? 3.2 : cue === "star" ? 0.98 : 1.6;
  notes.forEach((note, i) => {
    const frequency = pitch(tonic, note);
    const time = now + (cue === "unlock" ? 0.15 : 0) + i * (finale ? 0.205 : 0.114);
    const pan = Math.sin(i + scene.star) * 0.62;
    tone(scene, "effects", frequency, time, length, 0.108, pan);
    tone(scene, "effects", frequency * 2.003, time, length * 0.64, 0.027, -pan, 0.007);
    tone(scene, "effects", frequency, time + 0.23, length, 0.021, -pan);
  });
}
