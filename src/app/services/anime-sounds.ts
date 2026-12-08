export type SilkVoice = 'rhodes' | 'harp' | 'musicBox' | 'flute' | 'warmPad' | 'taiko' | 'shamisen' | 'brass';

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
  /** Taiko hit at the start. */
  drum?: boolean;
  /** Note length as a multiple of `step` (short = staccato). */
  len?: number;
}

const midi = (n: number): number => 440 * Math.pow(2, (n - 69) / 12);

/**
 * One short, original "signature" motif per button, each in the musical flavour of a different
 * anime (Naruto, One Piece, Jujutsu Kaisen, Demon Slayer, Solo Leveling, ...). They are evocative
 * sketches, not transcriptions of the original soundtracks.
 */
const SIGNATURES: Record<string, Signature> = {
  // ---- Hero & contact buttons ----
  ctaProjects: { root: 62, degrees: [0, 3, 5, 7, 10, 12, 10, 7, 12], step: 0.07, voices: ['shamisen', 'shamisen', 'flute'], drum: true, pad: true }, // Naruto: Fighting Spirit
  ctaContact: { root: 67, degrees: [0, 4, 7, 12, 11, 7, 9, 12, 16], step: 0.08, voices: ['brass', 'harp', 'musicBox'], pad: true }, // One Piece
  chipGithub: { root: 66, degrees: [0, 6, 3, 7, 0, -5, 0], step: 0.09, voices: ['musicBox', 'rhodes'], drum: true }, // Jujutsu Kaisen
  chipLinkedin: { root: 64, degrees: [0, 2, 7, 9, 14, 12, 9, 7, 2, 0], step: 0.065, voices: ['harp', 'harp', 'flute'] }, // Demon Slayer
  chipLeetcode: { root: 57, degrees: [0, 3, 7, 12, 15, 19], step: 0.12, voices: ['musicBox', 'warmPad'], pad: true, len: 3 }, // Solo Leveling
  linkEmail: { root: 69, degrees: [0, 4, 7, 11, 14, 12, 9, 7, 4], step: 0.07, voices: ['musicBox', 'rhodes'] }, // Your Name
  linkPhone: { root: 65, degrees: [0, 0, 5, 7, 5, 0, 7, 12], step: 0.06, voices: ['harp', 'musicBox'], len: 1.3 }, // Spy x Family
  repoCard: { root: 62, degrees: [0, 0, 7, 5, 3, 7, 10, 12], step: 0.09, voices: ['brass', 'brass', 'harp'], drum: true }, // Attack on Titan
  repoList: { root: 60, degrees: [0, 4, 7, 12, 16, 19, 24], step: 0.055, voices: ['brass', 'musicBox'] }, // Dragon Ball
  repoModal: { root: 64, degrees: [0, 2, 4, 7, 11, 9, 7, 4, 2], step: 0.08, voices: ['flute', 'harp'] }, // Hunter x Hunter
  formSubmit: { root: 65, degrees: [0, 2, 4, 7, 9, 12, 9, 7, 12, 16], step: 0.07, voices: ['shamisen', 'flute', 'brass'], drum: true }, // Fairy Tail
  mailGmail: { root: 62, degrees: [12, 10, 7, 5, 3, 0], step: 0.14, voices: ['rhodes', 'musicBox'], pad: true }, // Tokyo Ghoul
  mailApp: { root: 60, degrees: [0, 7, 5, 3, 7, 12, 10], step: 0.1, voices: ['harp', 'brass'] }, // Fullmetal Alchemist
  footGithub: { root: 67, degrees: [0, 4, 7, 9, 12, 16, 12], step: 0.07, voices: ['brass', 'harp'] }, // My Hero Academia
  footLinkedin: { root: 69, degrees: [0, 2, 4, 9, 7, 4, 2, 0, 4, 9, 14], step: 0.055, voices: ['harp', 'musicBox'] }, // Haikyu!!
  footLeetcode: { root: 59, degrees: [0, 1, 3, 6, 3, 1, 0, -5], step: 0.08, voices: ['shamisen', 'rhodes'], drum: true }, // Chainsaw Man
  skip: { root: 64, degrees: [0, 3, 5, 6, 7, 10], step: 0.09, voices: ['rhodes', 'flute'] }, // Cowboy Bebop

  // ---- Menu / filters / tabs ----
  menuOpen: { root: 62, degrees: [0, 7, 9, 12, 14, 16], step: 0.1, voices: ['musicBox', 'flute'], pad: true }, // Spirited Away
  menuClose: { root: 74, degrees: [0, -2, -5, -7, -12], step: 0.1, voices: ['musicBox', 'flute'] },
  filterAll: { root: 59, degrees: [0, 3, 7, 10, 12, 15], step: 0.08, voices: ['shamisen', 'brass'] }, // Bleach
  filterAi: { root: 70, degrees: [0, 7, 12, 14, 19, 14, 12], step: 0.09, voices: ['musicBox', 'rhodes'] }, // Steins;Gate
  filterFullstack: { root: 60, degrees: [0, 5, 7, 12, 7, 12, 17], step: 0.07, voices: ['brass', 'shamisen'] }, // Black Clover
  filterFrontend: { root: 72, degrees: [0, 4, 7, 12, 16, 19, 16, 12], step: 0.07, voices: ['harp', 'musicBox'] }, // Sailor Moon
  tabCerts: { root: 64, degrees: [0, 4, 7, 4, 0, 7, 12, 7], step: 0.065, voices: ['brass', 'harp'] }, // Dr. Stone
  tabHackathons: { root: 66, degrees: [0, 3, 6, 9, 6, 3, 0, 12], step: 0.06, voices: ['rhodes', 'shamisen'] }, // Mob Psycho 100
  tabAchievements: { root: 57, degrees: [0, 7, 12, 16, 19, 16, 12], step: 0.11, voices: ['flute', 'harp'], pad: true }, // Vinland Saga

  // ---- Header navigation (one per section) ----
  navHome: { root: 69, degrees: [0, 2, 4, 7, 9, 7, 4, 2, 0], step: 0.07, voices: ['flute', 'harp'] }, // Naruto Shippuden: Blue Bird
  navAbout: { root: 67, degrees: [0, 4, 7, 11, 14, 11, 7], step: 0.12, voices: ['musicBox', 'flute'], pad: true }, // Frieren
  navProjects: { root: 62, degrees: [0, 2, 3, 7, 10, 12, 15], step: 0.07, voices: ['harp', 'shamisen'] }, // Demon Slayer: Gurenge
  navExperience: { root: 61, degrees: [0, 3, 7, 6, 10, 13], step: 0.08, voices: ['musicBox', 'rhodes'] }, // Jujutsu Kaisen
  navSkills: { root: 55, degrees: [0, 7, 12, 15, 19, 24], step: 0.1, voices: ['warmPad', 'musicBox'], pad: true, len: 3 }, // Solo Leveling
  navCreds: { root: 65, degrees: [0, 5, 9, 12, 9, 5, 12, 14, 17], step: 0.075, voices: ['brass', 'harp'] }, // One Piece
  navContact: { root: 71, degrees: [0, 5, 9, 12, 16, 12], step: 0.1, voices: ['musicBox', 'rhodes'] }, // Kimi no Na wa

  // ---- Toggles ----
  bgmOn: { root: 67, degrees: [0, 4, 7, 12, 16, 19, 24], step: 0.06, voices: ['brass', 'harp', 'musicBox'], drum: true }, // One Piece: We Are!
  bgmOff: { root: 69, degrees: [12, 10, 7, 5, 3, 0, -2, -5], step: 0.13, voices: ['flute', 'rhodes'], pad: true }, // Naruto: Sadness & Sorrow
  fxOn: { root: 55, degrees: [0, 5, 7, 12, 17, 19, 24, 29], step: 0.05, voices: ['brass', 'musicBox'], drum: true }, // Dragon Ball power-up
  fxOff: { root: 67, degrees: [24, 19, 15, 12, 7, 3, 0], step: 0.1, voices: ['musicBox', 'warmPad'], len: 2.6 }, // Solo Leveling: system down

  // ---- Utility ----
  copy: { root: 76, degrees: [0, 4, 7, 12], step: 0.06, voices: ['musicBox'] }, // Pokemon item chime
  modalOpen: { root: 62, degrees: [0, 7, 10, 14, 17, 22], step: 0.09, voices: ['brass', 'musicBox'], pad: true, drum: true }, // Evangelion
  modalClose: { root: 76, degrees: [0, -3, -5, -8, -12], step: 0.12, voices: ['musicBox', 'rhodes'] }, // Clannad
  success: { root: 65, degrees: [0, 0, 0, 5, 4, 5, 7, 12, 12, 16], step: 0.08, voices: ['brass', 'harp', 'musicBox'], drum: true, pad: true }, // One Piece victory
  click: { root: 72, degrees: [0, 7], step: 0.07, voices: ['musicBox'] },

  // ---- Theme changes ----
  themeDark: { root: 50, degrees: [0, 3, 7, 12, 15, 19, 24], step: 0.14, voices: ['warmPad', 'brass', 'musicBox'], pad: true, drum: true, len: 2.4 }, // Solo Leveling: Arise
  themeLight: { root: 69, degrees: [0, 4, 7, 9, 12, 16, 19], step: 0.09, voices: ['harp', 'flute', 'musicBox'], pad: true }, // Demon Slayer: dawn
  themeSakura: { root: 72, degrees: [0, 2, 4, 7, 4, 2, 0, -3, 0, 4, 7, 12], step: 0.09, voices: ['musicBox', 'harp'], pad: true }, // Violet Evergarden / Your Name
  themeCyber: { root: 52, degrees: [0, 1, 6, 7, 12, 13, 18, 19], step: 0.075, voices: ['shamisen', 'musicBox'], drum: true }, // Jujutsu Kaisen: domain expansion
  themeEmerald: { root: 62, degrees: [0, 2, 7, 9, 14, 16, 14, 9, 7], step: 0.07, voices: ['flute', 'harp', 'shamisen'] } // Naruto Shippuden: wind
};

/** Build the playable note lists for every signature phrase. */
export function buildSignatures(): Record<string, SilkNote[]> {
  const out: Record<string, SilkNote[]> = {};
  for (const [key, sig] of Object.entries(SIGNATURES)) {
    const notes: SilkNote[] = [];
    const lenMul = sig.len ?? 2.6;
    const total = sig.step * (sig.degrees.length - 1) + sig.step * lenMul * 1.6;
    if (sig.pad) {
      notes.push({ freq: midi(sig.root - 12), duration: total, gain: 0.07, delay: 0, voice: 'warmPad', pan: 0 });
    }
    if (sig.drum) {
      notes.push({ freq: midi(sig.root - 24), duration: 0.32, gain: 0.16, delay: 0, voice: 'taiko', pan: 0 });
    }
    sig.degrees.forEach((deg, i) => {
      const last = i === sig.degrees.length - 1;
      const voice = sig.voices[i % sig.voices.length];
      notes.push({
        freq: midi(sig.root + deg),
        duration: sig.step * lenMul * (last ? 1.6 : 1),
        gain: voice === 'brass' ? 0.07 : voice === 'shamisen' ? 0.09 : 0.11,
        delay: i * sig.step,
        voice,
        pan: ((i % 5) - 2) * 0.12
      });
    });
    out[key] = notes;
  }
  return out;
}

/** Single bell for orbit / architecture node clicks, climbing a pentatonic scale per index. */
export function nodeNotes(index: number): SilkNote[] {
  const pent = [0, 2, 4, 7, 9];
  const i = Math.abs(index);
  const n = 62 + pent[i % 5] + 12 * (Math.floor(i / 5) % 2);
  return [
    { freq: midi(n - 12), duration: 0.5, gain: 0.06, delay: 0, voice: 'warmPad' },
    { freq: midi(n), duration: 0.5, gain: 0.12, delay: 0, voice: 'musicBox', pan: ((i % 5) - 2) * 0.18 },
    { freq: midi(n + 7), duration: 0.45, gain: 0.08, delay: 0.07, voice: 'harp', pan: ((i % 5) - 2) * 0.18 }
  ];
}
