export type SilkVoice =
  | 'rhodes' | 'harp' | 'musicBox' | 'flute' | 'warmPad' | 'taiko' | 'shamisen' | 'brass'
  | 'bell' | 'gong' | 'koto' | 'chip' | 'boom' | 'choir' | 'stab' | 'slash' | 'cello';

export interface SilkNote {
  freq: number;
  duration?: number;
  gain?: number;
  delay?: number;
  voice?: SilkVoice;
  pan?: number;
  /** Absolute AudioContext time; overrides `delay` (used by the ambient scheduler). */
  at?: number;
}

/** Additive/layered instrument recipes for the new, very different timbres. */
export interface LayerSpec {
  /** [frequency multiple, gain, oscillator type, detune cents] */
  parts: Array<[number, number, OscillatorType, number]>;
  filter: [BiquadFilterType, number, number | null, number];
  attack: number;
  /** Start pitch multiple (slides to 1 over `slide` seconds). */
  slideFrom?: number;
  slide?: number;
}

export const LAYERED: Partial<Record<SilkVoice, LayerSpec>> = {
  // Glassy struck bell
  bell: { parts: [[1, 1, 'sine', 0], [2.01, 0.35, 'sine', 0], [4.2, 0.16, 'sine', 0]], filter: ['lowpass', 6000, null, 0.7], attack: 0.003 },
  // Temple gong: inharmonic partials, long ring
  gong: { parts: [[1, 1, 'sine', 0], [2.76, 0.55, 'sine', 0], [5.4, 0.3, 'sine', 0], [8.9, 0.12, 'sine', 0]], filter: ['lowpass', 5000, null, 0.7], attack: 0.006 },
  // Koto: bright pluck that slides in from slightly sharp
  koto: { parts: [[1, 1, 'triangle', 0], [3, 0.25, 'sine', 0], [5, 0.1, 'sine', 0]], filter: ['lowpass', 4600, 1100, 1.2], attack: 0.002, slideFrom: 1.03, slide: 0.025 },
  // 8-bit square blip
  chip: { parts: [[1, 1, 'square', 0], [2, 0.18, 'square', 0]], filter: ['lowpass', 7000, null, 0.5], attack: 0.002 },
  // Sub boom: pitch-dropping body
  boom: { parts: [[1, 1, 'sine', 0], [0.5, 0.7, 'sine', 0]], filter: ['lowpass', 260, null, 0.8], attack: 0.003, slideFrom: 2.2, slide: 0.18 },
  // Vocal-ish choir pad (detuned saws through a formant)
  choir: { parts: [[1, 0.5, 'sawtooth', -12], [1, 0.5, 'sawtooth', 0], [1, 0.5, 'sawtooth', 12], [2, 0.2, 'sine', 0]], filter: ['bandpass', 950, null, 1.6], attack: 0.14 },
  // Dark solo cello (saws through a slow-closing low-pass)
  cello: { parts: [[1, 0.6, 'sawtooth', -6], [1, 0.6, 'sawtooth', 6], [2, 0.12, 'sine', 0]], filter: ['lowpass', 1700, 650, 1.1], attack: 0.07 },
  // Hard synth stab
  stab: { parts: [[1, 0.8, 'sawtooth', -10], [1, 0.8, 'sawtooth', 10], [0.5, 0.5, 'square', 0]], filter: ['lowpass', 3800, 500, 2], attack: 0.002 }
};

type HitKind = 'taiko' | 'slash' | 'boom' | 'gong' | 'bell';

interface Signature {
  /** Root MIDI note. */
  root: number;
  /** Semitone offsets from root, one per note. */
  degrees: number[];
  /** Seconds between notes. */
  step: number;
  /** Voices cycled across the notes. */
  voices: SilkVoice[];
  /** Warm pad cushion under the phrase. */
  pad?: boolean;
  /** Impact sound at the very start (sword slash, taiko, sub boom, ...). */
  hit?: HitKind;
  /** Note length as a multiple of `step` (short = staccato). */
  len?: number;
  /** Gain multiplier. */
  vol?: number;
}

const midi = (n: number): number => 440 * Math.pow(2, (n - 69) / 12);

/**
 * One short, original "signature" sound per button. Each uses a different instrument family and
 * impact, in the flavour of a different anime (Naruto, One Piece, Jujutsu Kaisen, Demon Slayer,
 * Solo Leveling, ...). Evocative sketches, not transcriptions.
 */
const SIGNATURES: Record<string, Signature> = {
  // ---- Hero & contact buttons ----
  ctaProjects: { root: 62, degrees: [0, 3, 5, 7, 10, 12, 10, 7, 12], step: 0.07, voices: ['shamisen', 'shamisen', 'flute'], hit: 'taiko' }, // Naruto
  ctaContact: { root: 67, degrees: [0, 4, 7, 12, 11, 7, 9, 12, 16], step: 0.08, voices: ['brass', 'bell'], pad: true }, // One Piece
  chipGithub: { root: 54, degrees: [0, 6, 3, 7, 0], step: 0.16, voices: ['gong', 'koto'], hit: 'boom', len: 3.4 }, // Jujutsu Kaisen
  chipLinkedin: { root: 64, degrees: [0, 2, 7, 9, 14, 12, 9, 7], step: 0.055, voices: ['koto'], hit: 'slash' }, // Demon Slayer
  chipLeetcode: { root: 52, degrees: [0, 7, 12, 15, 19], step: 0.16, voices: ['choir', 'bell'], hit: 'boom', len: 3 }, // Solo Leveling
  linkEmail: { root: 76, degrees: [0, 4, 7, 11, 14], step: 0.08, voices: ['bell'], len: 3 }, // Your Name
  linkPhone: { root: 72, degrees: [0, 0, 7, 5, 7, 12], step: 0.075, voices: ['chip'], len: 1.1, vol: 0.7 }, // Spy x Family
  repoCard: { root: 57, degrees: [0, 0, 7, 5, 3, 7, 10, 12], step: 0.09, voices: ['brass', 'stab'], hit: 'taiko' }, // Attack on Titan
  repoList: { root: 48, degrees: [0, 7, 12, 19, 24, 28], step: 0.055, voices: ['stab', 'chip'], hit: 'boom', vol: 0.8 }, // Dragon Ball
  repoModal: { root: 64, degrees: [0, 2, 4, 7, 11, 9, 7, 4], step: 0.1, voices: ['flute', 'koto'] }, // Hunter x Hunter
  formSubmit: { root: 60, degrees: [0, 2, 4, 7, 9, 12, 16], step: 0.075, voices: ['shamisen', 'brass'], hit: 'taiko' }, // Fairy Tail
  mailGmail: { root: 62, degrees: [12, 10, 7, 5, 3, 0], step: 0.15, voices: ['rhodes', 'bell'], pad: true }, // Tokyo Ghoul
  mailApp: { root: 60, degrees: [0, 7, 5, 3, 7, 12], step: 0.12, voices: ['koto', 'choir'] }, // Fullmetal Alchemist
  footGithub: { root: 65, degrees: [0, 4, 7, 12, 16, 19], step: 0.08, voices: ['brass'], pad: true }, // My Hero Academia
  footLinkedin: { root: 69, degrees: [0, 2, 4, 9, 7, 4, 2, 0, 4, 9, 14], step: 0.05, voices: ['koto', 'chip'], vol: 0.8 }, // Haikyu!!
  footLeetcode: { root: 47, degrees: [0, 1, 3, 6, 3, 1, 0], step: 0.075, voices: ['stab'], hit: 'slash' }, // Chainsaw Man
  skip: { root: 64, degrees: [0, 3, 5, 6, 7, 10], step: 0.09, voices: ['rhodes', 'flute'] }, // Cowboy Bebop

  // ---- Menu / filters / tabs ----
  menuOpen: { root: 74, degrees: [0, 7, 9, 12, 14], step: 0.1, voices: ['bell', 'flute'] }, // Spirited Away
  menuClose: { root: 86, degrees: [0, -2, -5, -7], step: 0.09, voices: ['bell'], len: 2.4 },
  filterAll: { root: 52, degrees: [0, 3, 7, 10, 15], step: 0.08, voices: ['shamisen', 'brass'], hit: 'slash' }, // Bleach
  filterAi: { root: 76, degrees: [0, 7, 12, 14, 19], step: 0.07, voices: ['chip', 'bell'], vol: 0.75 }, // Steins;Gate
  filterFullstack: { root: 48, degrees: [0, 5, 7, 12, 17], step: 0.08, voices: ['stab', 'brass'] }, // Black Clover
  filterFrontend: { root: 72, degrees: [0, 4, 7, 12, 16, 19], step: 0.07, voices: ['koto', 'bell'] }, // Sailor Moon
  tabCerts: { root: 60, degrees: [0, 4, 7, 12], step: 0.14, voices: ['gong', 'koto'], len: 3 }, // Dr. Stone
  tabHackathons: { root: 66, degrees: [0, 3, 6, 9, 12], step: 0.06, voices: ['chip', 'stab'], vol: 0.7 }, // Mob Psycho 100
  tabAchievements: { root: 57, degrees: [0, 7, 12, 16, 19], step: 0.13, voices: ['choir', 'flute'], len: 3 }, // Vinland Saga

  // ---- Header navigation (one per section) ----
  navHome: { root: 69, degrees: [0, 2, 4, 7, 9, 7, 4], step: 0.07, voices: ['flute', 'koto'] }, // Blue Bird
  navAbout: { root: 71, degrees: [0, 3, 7, 12, 11, 7, 3, 5, 3, 0], step: 0.1, voices: ['bell', 'musicBox'], pad: true, len: 3 }, // Harry Potter-style celesta lullaby
  navProjects: { root: 34, degrees: [0, 7, 12], step: 0.07, voices: ['brass', 'stab'], hit: 'boom', len: 11 }, // Inception-style low brass BRAAAM
  navExperience: { root: 50, degrees: [0, 7, 0, 3, 5, 3, 0, -2], step: 0.12, voices: ['cello'], len: 2.3, pad: true }, // Game of Thrones-style cello theme
  navSkills: { root: 48, degrees: [0, 7, 12, 16, 12, 7, 0, 7, 12, 16, 19, 16], step: 0.055, voices: ['stab', 'chip'], len: 1.5, vol: 0.7 }, // Stranger Things-style synth arpeggio
  navCreds: { root: 55, degrees: [0, 7, 12, 11, 12, 16, 19], step: 0.09, voices: ['brass'], hit: 'taiko', pad: true }, // Star Wars-style heroic fanfare
  navContact: { root: 57, degrees: [0, 7, 12, 16, 19, 16, 12, 7], step: 0.12, voices: ['choir', 'bell'], pad: true, len: 3.4 }, // Interstellar-style organ
  // ---- Dock (7 icons) ----
  dock0: { root: 62, degrees: [0, 7, 12, 14, 19], step: 0.07, voices: ['koto', 'shamisen'], hit: 'taiko' }, // Home: Naruto
  dock1: { root: 84, degrees: [0, 4, 7, 11, 16], step: 0.07, voices: ['bell'], len: 3.2 }, // About: sparkle
  dock2: { root: 72, degrees: [0, 4, 7, 12, 7, 12, 16], step: 0.055, voices: ['chip'], vol: 0.75 }, // Projects: arcade
  dock3: { root: 50, degrees: [0, 3, 6, 10], step: 0.15, voices: ['gong', 'stab'], hit: 'slash', len: 3 }, // Experience: cursed
  dock4: { root: 55, degrees: [0, 7, 12, 19, 24], step: 0.06, voices: ['stab', 'brass'], hit: 'boom' }, // Skills: power-up
  dock5: { root: 60, degrees: [0, 7, 12, 16, 19], step: 0.13, voices: ['choir', 'bell'], len: 3 }, // Credentials: triumph
  dock6: { root: 67, degrees: [0, 4, 7, 12, 16, 12, 19], step: 0.075, voices: ['flute', 'koto', 'brass'] }, // Contact: adventure

  // ---- Toggles ----
  bgmOn: { root: 67, degrees: [0, 4, 7, 12, 16, 19, 24], step: 0.06, voices: ['brass', 'chip', 'bell'], hit: 'taiko', vol: 0.85 }, // One Piece
  bgmOff: { root: 69, degrees: [12, 10, 7, 5, 3, 0], step: 0.14, voices: ['flute', 'choir'], len: 3 }, // Naruto sadness
  fxOn: { root: 48, degrees: [0, 5, 7, 12, 17, 19, 24, 29], step: 0.045, voices: ['stab', 'chip'], hit: 'boom', vol: 0.75 }, // Dragon Ball power-up
  fxOff: { root: 84, degrees: [0, -5, -9, -12, -17, -24], step: 0.1, voices: ['bell', 'boom'], len: 2.6 }, // Solo Leveling shutdown

  // ---- Logo ----
  // Studio-ident style: two deep hits (tu-dum) then a rising shimmer
  brandIdent: { root: 36, degrees: [0, 0, 48, 55, 60, 64], step: 0.14, voices: ['boom', 'boom', 'bell', 'bell', 'bell', 'bell'], len: 3.2 },

  // ---- Window lights ----
  winClose: { root: 50, degrees: [12, 7, 3, 0], step: 0.08, voices: ['stab', 'gong'], hit: 'slash' }, // Death Note
  winMin: { root: 86, degrees: [0, -2, -5, -9], step: 0.08, voices: ['bell', 'flute'] }, // Ghibli
  winMax: { root: 52, degrees: [0, 7, 12, 19, 24, 31], step: 0.05, voices: ['stab', 'chip'], hit: 'boom', vol: 0.7 }, // Gurren Lagann

  // ---- Utility ----
  copy: { root: 83, degrees: [0, 12], step: 0.07, voices: ['chip'], len: 1.6, vol: 0.7 }, // coin pickup
  modalOpen: { root: 50, degrees: [0, 7, 10, 14, 17], step: 0.1, voices: ['choir', 'gong'], hit: 'boom', len: 3 }, // Evangelion
  modalClose: { root: 88, degrees: [0, -3, -5, -8], step: 0.1, voices: ['bell', 'rhodes'] }, // Clannad
  success: { root: 65, degrees: [0, 0, 0, 5, 4, 5, 7, 12, 12, 16], step: 0.075, voices: ['brass', 'bell', 'koto'], hit: 'taiko', pad: true }, // One Piece victory
  click: { root: 76, degrees: [0, 7], step: 0.06, voices: ['chip'], len: 1.4, vol: 0.6 },

  // ---- Theme changes ----
  themeDark: { root: 43, degrees: [0, 3, 7, 12, 15, 19, 24], step: 0.15, voices: ['choir', 'gong', 'bell'], hit: 'boom', len: 3 }, // Solo Leveling: Arise
  themeLight: { root: 72, degrees: [0, 4, 7, 9, 12, 16], step: 0.09, voices: ['koto', 'bell', 'flute'], pad: true }, // Demon Slayer dawn
  themeSakura: { root: 79, degrees: [0, 2, 4, 7, 4, 2, 0, -3, 0, 4, 7], step: 0.085, voices: ['koto', 'bell'], pad: true }, // petals
  themeCyber: { root: 45, degrees: [0, 1, 6, 7, 12, 13, 18], step: 0.07, voices: ['stab', 'chip'], hit: 'slash', vol: 0.8 }, // Domain expansion
  themeEmerald: { root: 62, degrees: [0, 2, 7, 9, 14, 16, 14, 9], step: 0.075, voices: ['flute', 'shamisen', 'koto'] } // Shippuden wind
};

const GAIN: Partial<Record<SilkVoice, number>> = {
  cello: 0.09, brass: 0.07, shamisen: 0.09, stab: 0.07, chip: 0.06, choir: 0.07, gong: 0.1, bell: 0.1, koto: 0.11, boom: 0.16
};

/** Build the playable note lists for every signature phrase. */
export function buildSignatures(): Record<string, SilkNote[]> {
  const out: Record<string, SilkNote[]> = {};
  for (const [key, sig] of Object.entries(SIGNATURES)) {
    const notes: SilkNote[] = [];
    const lenMul = sig.len ?? 2.6;
    const vol = sig.vol ?? 1;
    const total = sig.step * (sig.degrees.length - 1) + sig.step * lenMul * 1.6;
    if (sig.pad) {
      notes.push({ freq: midi(sig.root - 12), duration: total, gain: 0.06 * vol, delay: 0, voice: 'warmPad', pan: 0 });
    }
    if (sig.hit) {
      const hitNote: Record<HitKind, SilkNote> = {
        taiko: { freq: midi(sig.root - 24), duration: 0.32, gain: 0.17, voice: 'taiko' },
        slash: { freq: 2600, duration: 0.2, gain: 0.16, voice: 'slash' },
        boom: { freq: midi(sig.root - 24), duration: 0.6, gain: 0.2, voice: 'boom' },
        gong: { freq: midi(sig.root - 12), duration: 1.0, gain: 0.12, voice: 'gong' },
        bell: { freq: midi(sig.root + 12), duration: 0.7, gain: 0.1, voice: 'bell' }
      };
      notes.push({ ...hitNote[sig.hit], delay: 0, pan: 0 });
    }
    const start = sig.hit === 'slash' ? 0.07 : 0;
    sig.degrees.forEach((deg, i) => {
      const last = i === sig.degrees.length - 1;
      const voice = sig.voices[i % sig.voices.length];
      notes.push({
        freq: midi(sig.root + deg),
        duration: sig.step * lenMul * (last ? 1.7 : 1),
        gain: (GAIN[voice] ?? 0.11) * vol,
        delay: start + i * sig.step,
        voice,
        pan: ((i % 5) - 2) * 0.12
      });
    });
    out[key] = notes;
  }
  return out;
}

/** Bell clusters for orbit / architecture node clicks, climbing a pentatonic scale per index. */
export function nodeNotes(index: number): SilkNote[] {
  const pent = [0, 2, 4, 7, 9];
  const i = Math.abs(index);
  const n = 62 + pent[i % 5] + 12 * (Math.floor(i / 5) % 2);
  const voices: SilkVoice[] = ['bell', 'koto', 'chip', 'gong', 'stab', 'flute'];
  const v = voices[i % voices.length];
  return [
    { freq: midi(n - 12), duration: 0.5, gain: 0.05, delay: 0, voice: 'warmPad' },
    { freq: midi(n), duration: 0.5, gain: (GAIN[v] ?? 0.11) * 1.1, delay: 0, voice: v, pan: ((i % 5) - 2) * 0.18 },
    { freq: midi(n + 7), duration: 0.45, gain: 0.07, delay: 0.07, voice: 'bell', pan: ((i % 5) - 2) * 0.18 }
  ];
}

/** Distinct hover note per dock icon. */
export const DOCK_HOVER: Array<{ voice: SilkVoice; midi: number }> = [
  { voice: 'koto', midi: 74 },
  { voice: 'bell', midi: 88 },
  { voice: 'chip', midi: 79 },
  { voice: 'gong', midi: 62 },
  { voice: 'stab', midi: 67 },
  { voice: 'choir', midi: 72 },
  { voice: 'flute', midi: 81 }
];

/** Distinct hover tick per header nav link. */
export const NAV_HOVER: Array<{ voice: SilkVoice; midi: number; gain: number; dur: number }> = [
  { voice: 'bell', midi: 88, gain: 0.07, dur: 0.5 },
  { voice: 'boom', midi: 40, gain: 0.13, dur: 0.35 },
  { voice: 'cello', midi: 55, gain: 0.08, dur: 0.4 },
  { voice: 'chip', midi: 91, gain: 0.035, dur: 0.12 },
  { voice: 'brass', midi: 67, gain: 0.05, dur: 0.3 },
  { voice: 'choir', midi: 76, gain: 0.04, dur: 0.5 }
];