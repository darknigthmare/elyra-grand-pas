import type { UniverseId } from "./gameData";

type Score = {
  tonic: number; // Hz
  beat: number; // Seconds per pulse, eight pulses per phrase
  chords: [number, number, number, number][]; // Semitones above the tonic, bass first
  motif: [beat: number, voice: number][]; // Higher voices repeat an octave up
  instrument: [partial: number, brightness: number, sustain: number];
  air: [low: number, high: number, rate: number];
  ground: [impact: number, grain: number, duration: number];
};

// Each place has its own harmony, rhythm and materials. The same voicings
// accompany footsteps and discoveries, even between phrases.
export const scores: Record<UniverseId, Score> = {
  "vallee-elyra": {
    tonic: 146.83, beat: 0.88,
    chords: [[0, 7, 14, 16], [-7, 0, 9, 16], [-3, 4, 12, 19], [-5, 2, 11, 14]],
    motif: [[0.5, 2], [1.25, 3], [3, 5], [4.5, 4], [5, 2], [6.75, 1]],
    instrument: [3.01, 0.19, 2.8], air: [440, 2400, 0.19], ground: [142, 2450, 0.15],
  },
  "royaumes-couronne": {
    tonic: 164.81, beat: 0.78,
    chords: [[0, 7, 12, 16], [-5, 2, 9, 14], [-7, 0, 9, 12], [-3, 4, 12, 16]],
    motif: [[0, 1], [1.5, 5], [2, 3], [3.5, 4], [5.5, 2], [6, 3]],
    instrument: [2, 0.32, 2.1], air: [240, 1100, 0.09], ground: [214, 1430, 0.082],
  },
  "neo-arcadia": {
    tonic: 123.47, beat: 0.59,
    chords: [[0, 7, 10, 15], [-4, 3, 10, 14], [-2, 5, 12, 17], [-5, 2, 10, 14]],
    motif: [[0.25, 1], [0.75, 3], [2.5, 5], [3.25, 6], [4.75, 5], [5, 3], [7, 2]],
    instrument: [4, 0.21, 1.1], air: [1200, 5400, 0.41], ground: [265, 3880, 0.105],
  },
  "noctis-hollow": {
    tonic: 130.81, beat: 1.14,
    chords: [[0, 7, 12, 15], [-4, 3, 7, 12], [-7, 0, 8, 15], [-2, 5, 12, 14]],
    motif: [[1.75, 3], [2.5, 1], [4, 2], [6.75, 5]],
    instrument: [2.72, 0.17, 4.5], air: [135, 340, 0.055], ground: [116, 780, 0.21],
  },
  "helios-9": {
    tonic: 110, beat: 0.91,
    chords: [[0, 7, 14, 19], [-2, 5, 12, 19], [-4, 3, 10, 17], [0, 7, 15, 22]],
    motif: [[0, 6], [1.5, 2], [3.25, 3], [3.75, 1], [6.5, 7]],
    instrument: [5.02, 0.09, 3.9], air: [180, 1600, 0.31], ground: [192, 1060, 0.115],
  },
  "xibalba-verte": {
    tonic: 155.56, beat: 0.7,
    chords: [[0, 7, 12, 15], [-5, 2, 10, 14], [-2, 5, 12, 17], [-7, 0, 10, 15]],
    motif: [[0, 1], [0.5, 2], [2, 5], [3.5, 3], [4, 2], [5.5, 1], [6.75, 4]],
    instrument: [2.98, 0.38, 1.45], air: [720, 3400, 0.26], ground: [119, 3280, 0.185],
  },
  aetheria: {
    tonic: 174.61, beat: 1.04,
    chords: [[0, 7, 11, 16], [-3, 4, 11, 19], [-7, 0, 7, 16], [-5, 2, 9, 14]],
    motif: [[0.75, 3], [2.25, 6], [2.75, 5], [4.5, 1], [6.25, 2], [7.25, 4]],
    instrument: [2.01, 0.22, 4.7], air: [380, 4200, 0.11], ground: [186, 4880, 0.14],
  },
};
