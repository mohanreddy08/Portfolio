import { Injectable, signal } from '@angular/core';
import { SoundPreset } from '../models/portfolio.model';

import { DOCK_HOVER, LAYERED, NAV_HOVER, LayerSpec, SilkNote, buildSignatures, nodeNotes } from './anime-sounds';

type MoodTheme = 'dark' | 'light' | 'sakura' | 'cyber' | 'emerald';

interface Chord {
  bass: number;
  tones: number[];
}

interface Mood {
  step: number; // seconds per arpeggio step
  chords: Chord[];
  lead: number[]; // scale (midi) for sparse lead notes
}

const midi = (n: number): number => 440 * Math.pow(2, (n - 69) / 12);

// Original chord progressions in the warm, emotional style of anime OSTs (no copied melodies)
const MOODS: Record<MoodTheme, Mood> = {
  dark: {
    step: 0.46,
    chords: [
      { bass: 45, tones: [57, 60, 64, 67] }, // Am7
      { bass: 41, tones: [57, 60, 64, 65] }, // Fmaj7
      { bass: 48, tones: [55, 60, 64, 67] }, // C
      { bass: 43, tones: [55, 59, 62, 66] } // G
    ],
    lead: [69, 72, 74, 76, 79]
  },
  light: {
    step: 0.4,
    chords: [
      { bass: 48, tones: [60, 64, 67, 72] }, // C
      { bass: 43, tones: [59, 62, 67, 71] }, // G/B
      { bass: 45, tones: [57, 60, 64, 69] }, // Am
      { bass: 41, tones: [57, 60, 65, 69] } // F
    ],
    lead: [72, 74, 76, 79, 81]
  },
  sakura: {
    step: 0.44,
    chords: [
      { bass: 41, tones: [60, 64, 65, 69] }, // Fmaj7
      { bass: 40, tones: [59, 62, 64, 67] }, // Em7
      { bass: 38, tones: [57, 60, 62, 65] }, // Dm7
      { bass: 48, tones: [59, 64, 67, 72] } // Cmaj7
    ],
    lead: [72, 74, 77, 79, 81]
  },
  cyber: {
    step: 0.3,
    chords: [
      { bass: 40, tones: [55, 59, 64, 67] }, // Em
      { bass: 36, tones: [55, 60, 64, 67] }, // C
      { bass: 43, tones: [55, 59, 62, 67] }, // G
      { bass: 38, tones: [54, 57, 62, 66] } // D
    ],
    lead: [71, 74, 76, 79, 83]
  },
  emerald: {
    step: 0.38,
    chords: [
      { bass: 38, tones: [57, 62, 66, 69] }, // D
      { bass: 45, tones: [57, 61, 64, 69] }, // A
      { bass: 47, tones: [59, 62, 66, 69] }, // Bm
      { bass: 43, tones: [55, 59, 62, 67] } // G
    ],
    lead: [74, 76, 78, 81, 83]
  }
};

@Injectable({ providedIn: 'root' })
export class SoundService {
  private readonly storageKey = 'mohan-portfolio-sfx';
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetInput: GainNode | null = null;
  private activePhraseBus: GainNode | null = null;

  private seqCursor = 0;
  private filterCursor = 0;
  private tabCursor = 0;
  private lastHoverAt = 0;

  // Ambient anime BGM bed (lookahead scheduler)
  private mood: MoodTheme = 'dark';
  private ambientBus: GainNode | null = null;
  private ambientTimer: ReturnType<typeof setInterval> | null = null;
  private ambientNextTime = 0;
  private ambientStep = 0;
  private ambientChord = 0;
  /** AudioContext time until which a button phrase is sounding (hover glints stay silent meanwhile). */
  private busyUntil = 0;
  private readonly signatures = buildSignatures();

  readonly enabled = signal<boolean>(localStorage.getItem(this.storageKey) !== 'false');

  // Authentic Anime BGM Phrases rendered purely with warm Silk Piano, Harp, Flute & Music-Box
  private readonly tracks = {
    // 1. Naruto - Sadness and Sorrow (4 progressive interactive bars)
    narutoSorrow1: [
      { freq: 220.0, duration: 0.85, gain: 0.08, delay: 0, voice: 'warmPad' as const, pan: -0.15 },
      { freq: 440.0, duration: 0.42, gain: 0.11, delay: 0, voice: 'rhodes' as const, pan: -0.18 },
      { freq: 493.88, duration: 0.42, gain: 0.11, delay: 0.09, voice: 'rhodes' as const, pan: -0.05 },
      { freq: 523.25, duration: 0.48, gain: 0.12, delay: 0.18, voice: 'flute' as const, pan: 0.1 },
      { freq: 659.25, duration: 0.56, gain: 0.12, delay: 0.28, voice: 'flute' as const, pan: 0.2 },
      { freq: 587.33, duration: 0.62, gain: 0.11, delay: 0.4, voice: 'musicBox' as const, pan: 0.05 }
    ],
    narutoSorrow2: [
      { freq: 196.0, duration: 0.85, gain: 0.08, delay: 0, voice: 'warmPad' as const, pan: 0.15 },
      { freq: 523.25, duration: 0.42, gain: 0.11, delay: 0, voice: 'harp' as const, pan: 0.18 },
      { freq: 587.33, duration: 0.44, gain: 0.11, delay: 0.095, voice: 'flute' as const, pan: 0.05 },
      { freq: 493.88, duration: 0.48, gain: 0.11, delay: 0.19, voice: 'rhodes' as const, pan: -0.1 },
      { freq: 440.0, duration: 0.58, gain: 0.11, delay: 0.29, voice: 'rhodes' as const, pan: -0.2 },
      { freq: 329.63, duration: 0.65, gain: 0.1, delay: 0.4, voice: 'musicBox' as const, pan: 0 }
    ],
    // 2. Naruto - Raising Fighting Spirit (clean harp + flute ninja motif)
    narutoSpirit: [
      { freq: 164.81, duration: 0.78, gain: 0.085, delay: 0, voice: 'warmPad' as const },
      { freq: 329.63, duration: 0.36, gain: 0.11, delay: 0, voice: 'harp' as const, pan: -0.2 },
      { freq: 392.0, duration: 0.36, gain: 0.11, delay: 0.075, voice: 'harp' as const, pan: -0.05 },
      { freq: 440.0, duration: 0.4, gain: 0.12, delay: 0.15, voice: 'flute' as const, pan: 0.1 },
      { freq: 493.88, duration: 0.44, gain: 0.12, delay: 0.23, voice: 'flute' as const, pan: 0.22 },
      { freq: 587.33, duration: 0.54, gain: 0.12, delay: 0.32, voice: 'musicBox' as const, pan: 0 },
      { freq: 493.88, duration: 0.58, gain: 0.11, delay: 0.42, voice: 'harp' as const, pan: -0.15 }
    ],
    // 3. Naruto Shippuden - Blue Bird (soaring anime opening bars)
    shippudenBlueBird1: [
      { freq: 185.0, duration: 0.85, gain: 0.08, delay: 0, voice: 'warmPad' as const, pan: -0.1 },
      { freq: 440.0, duration: 0.4, gain: 0.11, delay: 0, voice: 'rhodes' as const, pan: -0.2 },
      { freq: 493.88, duration: 0.42, gain: 0.11, delay: 0.08, voice: 'harp' as const, pan: 0 },
      { freq: 554.37, duration: 0.46, gain: 0.12, delay: 0.16, voice: 'flute' as const, pan: 0.18 },
      { freq: 659.25, duration: 0.55, gain: 0.12, delay: 0.26, voice: 'musicBox' as const, pan: 0.24 },
      { freq: 554.37, duration: 0.62, gain: 0.11, delay: 0.37, voice: 'musicBox' as const, pan: -0.1 }
    ],
    shippudenBlueBird2: [
      { freq: 146.83, duration: 0.85, gain: 0.08, delay: 0, voice: 'warmPad' as const, pan: 0.12 },
      { freq: 554.37, duration: 0.38, gain: 0.11, delay: 0, voice: 'harp' as const, pan: -0.18 },
      { freq: 493.88, duration: 0.4, gain: 0.11, delay: 0.08, voice: 'rhodes' as const, pan: 0.05 },
      { freq: 440.0, duration: 0.44, gain: 0.11, delay: 0.165, voice: 'rhodes' as const, pan: 0.2 },
      { freq: 493.88, duration: 0.48, gain: 0.12, delay: 0.255, voice: 'flute' as const, pan: -0.12 },
      { freq: 659.25, duration: 0.62, gain: 0.12, delay: 0.355, voice: 'musicBox' as const, pan: 0.15 }
    ],
    // 4. Naruto Shippuden - Silhouette
    shippudenSilhouette: [
      { freq: 246.94, duration: 0.82, gain: 0.08, delay: 0, voice: 'warmPad' as const },
      { freq: 369.99, duration: 0.38, gain: 0.11, delay: 0, voice: 'rhodes' as const, pan: -0.2 },
      { freq: 493.88, duration: 0.4, gain: 0.11, delay: 0.075, voice: 'harp' as const, pan: 0 },
      { freq: 554.37, duration: 0.44, gain: 0.12, delay: 0.15, voice: 'harp' as const, pan: 0.15 },
      { freq: 587.33, duration: 0.48, gain: 0.12, delay: 0.23, voice: 'musicBox' as const, pan: -0.1 },
      { freq: 739.99, duration: 0.6, gain: 0.12, delay: 0.32, voice: 'musicBox' as const, pan: 0.22 }
    ],
    // 5. Demon Slayer - Kamado Tanjiro no Uta (warm ethereal anime OST)
    demonSlayerTanjiro1: [
      { freq: 130.81, duration: 0.88, gain: 0.085, delay: 0, voice: 'warmPad' as const, pan: -0.12 },
      { freq: 392.0, duration: 0.44, gain: 0.11, delay: 0, voice: 'rhodes' as const, pan: -0.22 },
      { freq: 440.0, duration: 0.46, gain: 0.11, delay: 0.085, voice: 'rhodes' as const, pan: -0.05 },
      { freq: 493.88, duration: 0.5, gain: 0.12, delay: 0.17, voice: 'harp' as const, pan: 0.15 },
      { freq: 587.33, duration: 0.54, gain: 0.12, delay: 0.26, voice: 'musicBox' as const, pan: 0.24 },
      { freq: 659.25, duration: 0.66, gain: 0.12, delay: 0.36, voice: 'musicBox' as const, pan: 0 }
    ],
    demonSlayerTanjiro2: [
      { freq: 196.0, duration: 0.88, gain: 0.08, delay: 0, voice: 'warmPad' as const, pan: 0.12 },
      { freq: 783.99, duration: 0.44, gain: 0.11, delay: 0, voice: 'musicBox' as const, pan: 0.2 },
      { freq: 739.99, duration: 0.44, gain: 0.11, delay: 0.09, voice: 'musicBox' as const, pan: 0.05 },
      { freq: 587.33, duration: 0.48, gain: 0.11, delay: 0.18, voice: 'harp' as const, pan: -0.15 },
      { freq: 493.88, duration: 0.52, gain: 0.11, delay: 0.275, voice: 'rhodes' as const, pan: -0.2 },
      { freq: 587.33, duration: 0.64, gain: 0.11, delay: 0.375, voice: 'rhodes' as const, pan: 0.1 }
    ],
    // 6. Demon Slayer - Gurenge (piano + harp adaptation)
    demonSlayerGurenge1: [
      { freq: 123.47, duration: 0.8, gain: 0.085, delay: 0, voice: 'warmPad' as const },
      { freq: 493.88, duration: 0.38, gain: 0.11, delay: 0, voice: 'harp' as const, pan: -0.2 },
      { freq: 554.37, duration: 0.38, gain: 0.11, delay: 0.075, voice: 'harp' as const, pan: 0 },
      { freq: 587.33, duration: 0.44, gain: 0.12, delay: 0.15, voice: 'rhodes' as const, pan: 0.18 },
      { freq: 739.99, duration: 0.52, gain: 0.12, delay: 0.24, voice: 'musicBox' as const, pan: -0.12 },
      { freq: 659.25, duration: 0.58, gain: 0.11, delay: 0.34, voice: 'flute' as const, pan: 0.2 }
    ],
    demonSlayerGurenge2: [
      { freq: 196.0, duration: 0.8, gain: 0.08, delay: 0, voice: 'warmPad' as const },
      { freq: 587.33, duration: 0.38, gain: 0.11, delay: 0, voice: 'harp' as const, pan: -0.18 },
      { freq: 554.37, duration: 0.38, gain: 0.11, delay: 0.075, voice: 'harp' as const, pan: 0.05 },
      { freq: 493.88, duration: 0.44, gain: 0.11, delay: 0.15, voice: 'rhodes' as const, pan: 0.2 },
      { freq: 739.99, duration: 0.48, gain: 0.12, delay: 0.235, voice: 'musicBox' as const, pan: -0.1 },
      { freq: 880.0, duration: 0.62, gain: 0.12, delay: 0.33, voice: 'musicBox' as const, pan: 0.15 }
    ],
    // 7. Jujutsu Kaisen - Kaikai Kitan (smooth melodic piano + celesta groove)
    jjkKaikaiKitan1: [
      { freq: 185.0, duration: 0.8, gain: 0.085, delay: 0, voice: 'warmPad' as const },
      { freq: 369.99, duration: 0.38, gain: 0.11, delay: 0, voice: 'rhodes' as const, pan: -0.2 },
      { freq: 440.0, duration: 0.38, gain: 0.11, delay: 0.075, voice: 'rhodes' as const, pan: 0 },
      { freq: 493.88, duration: 0.42, gain: 0.12, delay: 0.15, voice: 'harp' as const, pan: 0.18 },
      { freq: 554.37, duration: 0.46, gain: 0.12, delay: 0.23, voice: 'musicBox' as const, pan: -0.15 },
      { freq: 659.25, duration: 0.56, gain: 0.12, delay: 0.315, voice: 'musicBox' as const, pan: 0.22 }
    ],
    jjkKaikaiKitan2: [
      { freq: 146.83, duration: 0.8, gain: 0.08, delay: 0, voice: 'warmPad' as const },
      { freq: 554.37, duration: 0.38, gain: 0.11, delay: 0, voice: 'musicBox' as const, pan: 0.18 },
      { freq: 493.88, duration: 0.4, gain: 0.11, delay: 0.08, voice: 'harp' as const, pan: 0 },
      { freq: 440.0, duration: 0.44, gain: 0.11, delay: 0.16, voice: 'rhodes' as const, pan: -0.18 },
      { freq: 369.99, duration: 0.48, gain: 0.11, delay: 0.245, voice: 'rhodes' as const, pan: 0.1 },
      { freq: 440.0, duration: 0.58, gain: 0.11, delay: 0.335, voice: 'musicBox' as const, pan: 0 }
    ],
    // 8. Jujutsu Kaisen - Nocturnal Domain / Ao no Sumika twilight chime
    jjkTwilight: [
      { freq: 138.59, duration: 0.88, gain: 0.09, delay: 0, voice: 'warmPad' as const },
      { freq: 830.61, duration: 0.44, gain: 0.1, delay: 0, voice: 'musicBox' as const, pan: 0.22 },
      { freq: 987.77, duration: 0.46, gain: 0.1, delay: 0.09, voice: 'musicBox' as const, pan: -0.18 },
      { freq: 739.99, duration: 0.5, gain: 0.11, delay: 0.18, voice: 'harp' as const, pan: 0.12 },
      { freq: 554.37, duration: 0.62, gain: 0.11, delay: 0.28, voice: 'rhodes' as const, pan: 0 }
    ],
    // 9. Your Name (Kimi no Na wa) - Sparkle crystal piano arpeggio
    yourNameSparkle1: [
      { freq: 146.83, duration: 0.88, gain: 0.08, delay: 0, voice: 'warmPad' as const },
      { freq: 659.25, duration: 0.44, gain: 0.11, delay: 0, voice: 'musicBox' as const, pan: -0.2 },
      { freq: 554.37, duration: 0.44, gain: 0.11, delay: 0.075, voice: 'harp' as const, pan: 0.12 },
      { freq: 493.88, duration: 0.46, gain: 0.11, delay: 0.15, voice: 'rhodes' as const, pan: -0.1 },
      { freq: 440.0, duration: 0.48, gain: 0.11, delay: 0.225, voice: 'rhodes' as const, pan: 0.18 },
      { freq: 659.25, duration: 0.52, gain: 0.11, delay: 0.3, voice: 'musicBox' as const, pan: -0.15 },
      { freq: 739.99, duration: 0.66, gain: 0.12, delay: 0.38, voice: 'musicBox' as const, pan: 0.22 }
    ],
    // 10. Attack on Titan - Guren no Yumiya heroic piano/harp flourish
    aotGuren: [
      { freq: 146.83, duration: 0.82, gain: 0.09, delay: 0, voice: 'warmPad' as const },
      { freq: 587.33, duration: 0.38, gain: 0.11, delay: 0, voice: 'harp' as const, pan: -0.2 },
      { freq: 659.25, duration: 0.38, gain: 0.11, delay: 0.08, voice: 'harp' as const, pan: 0 },
      { freq: 698.46, duration: 0.42, gain: 0.12, delay: 0.16, voice: 'rhodes' as const, pan: 0.18 },
      { freq: 783.99, duration: 0.5, gain: 0.12, delay: 0.25, voice: 'musicBox' as const, pan: -0.12 },
      { freq: 587.33, duration: 0.62, gain: 0.12, delay: 0.35, voice: 'flute' as const, pan: 0.15 }
    ],
    // 11. One Piece - We Are! sunny adventure motif
    onePieceWeAre: [
      { freq: 130.81, duration: 0.82, gain: 0.085, delay: 0, voice: 'warmPad' as const },
      { freq: 523.25, duration: 0.38, gain: 0.11, delay: 0, voice: 'harp' as const, pan: -0.2 },
      { freq: 783.99, duration: 0.44, gain: 0.12, delay: 0.085, voice: 'musicBox' as const, pan: 0.15 },
      { freq: 698.46, duration: 0.4, gain: 0.11, delay: 0.19, voice: 'harp' as const, pan: 0.22 },
      { freq: 659.25, duration: 0.4, gain: 0.11, delay: 0.275, voice: 'rhodes' as const, pan: -0.1 },
      { freq: 587.33, duration: 0.44, gain: 0.11, delay: 0.36, voice: 'rhodes' as const, pan: 0.05 },
      { freq: 523.25, duration: 0.6, gain: 0.12, delay: 0.45, voice: 'musicBox' as const, pan: 0 }
    ]
  };

  // Continuous bar-by-bar Anime OST playlist played interactively on clicks across the portfolio
  private readonly interactivePlaylist: SilkNote[][] = [];

  // 7 Dock items mapped cleanly to iconic anime themes
  private readonly dockTracks: SilkNote[][] = [];

  constructor() {
    this.interactivePlaylist = [
      this.tracks.narutoSorrow1,
      this.tracks.narutoSorrow2,
      this.tracks.shippudenBlueBird1,
      this.tracks.shippudenBlueBird2,
      this.tracks.demonSlayerTanjiro1,
      this.tracks.demonSlayerTanjiro2,
      this.tracks.yourNameSparkle1,
      this.tracks.jjkKaikaiKitan1,
      this.tracks.jjkKaikaiKitan2,
      this.tracks.demonSlayerGurenge1,
      this.tracks.demonSlayerGurenge2
    ];

    this.dockTracks = [
      this.tracks.narutoSpirit,        // 0: Home - Naruto
      this.tracks.shippudenBlueBird1,  // 1: About - Naruto Shippuden
      this.tracks.demonSlayerGurenge1, // 2: Projects - Demon Slayer
      this.tracks.jjkKaikaiKitan1,     // 3: Experience - Jujutsu Kaisen
      this.tracks.aotGuren,            // 4: Skills - Attack on Titan
      this.tracks.yourNameSparkle1,    // 5: Credentials - Your Name
      this.tracks.onePieceWeAre        // 6: Contact - One Piece
    ];

    if (typeof document !== 'undefined') {
      const unlock = (): void => {
        const audio = this.getContext(true);
        if (audio && audio.state === 'suspended') {
          void audio.resume().then(() => this.startAmbient());
        } else if (audio) {
          this.startAmbient();
        }
      };
      ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
        document.addEventListener(evt, unlock, { capture: true, passive: true });
      });

      // Save CPU/battery: pause the ambient bed in background tabs
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.stopAmbient(0.2);
        else this.startAmbient();
      });
    }
  }

  toggle(): boolean {
    const next = !this.enabled();
    this.enabled.set(next);
    localStorage.setItem(this.storageKey, String(next));
    if (next) {
      this.play('bgmOn', 0, true);
      this.startAmbient();
    } else {
      this.stopAmbient(0.6);
      this.play('bgmOff', 0, true);
    }
    return next;
  }

  /** Switch the ambient BGM mood (chords + tempo) to match the active theme. */
  setMood(theme: MoodTheme): void {
    if (this.mood === theme) return;
    this.mood = theme;
    this.ambientChord = 0;
    this.ambientStep = 0;
    if (this.ctx) this.ambientNextTime = Math.max(this.ambientNextTime, this.ctx.currentTime + 0.35);
  }

  private startAmbient(): void {
    if (!this.enabled() || this.ambientTimer || document.hidden) return;
    const audio = this.getContext();
    if (!audio || audio.state !== 'running') return;
    if (!this.ambientBus) {
      this.ambientBus = audio.createGain();
      this.ambientBus.connect(this.dryGain ?? audio.destination);
      if (this.wetInput) this.ambientBus.connect(this.wetInput);
    }
    const t = audio.currentTime;
    this.ambientBus.gain.cancelScheduledValues(t);
    this.ambientBus.gain.setValueAtTime(0.0001, t);
    this.ambientBus.gain.linearRampToValueAtTime(0.55, t + 2.2);
    this.ambientNextTime = t + 0.2;
    this.ambientTimer = setInterval(() => this.tickAmbient(), 250);
  }

  private stopAmbient(fade = 0.6): void {
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.ctx && this.ambientBus) {
      const t = this.ctx.currentTime;
      const bus = this.ambientBus;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t);
      bus.gain.exponentialRampToValueAtTime(0.0001, t + fade);
      // Drop the bus so already-scheduled notes die with it
      this.ambientBus = null;
    }
  }

  private tickAmbient(): void {
    const audio = this.ctx;
    const bus = this.ambientBus;
    if (!audio || !bus || audio.state !== 'running') return;
    const mood = MOODS[this.mood];
    while (this.ambientNextTime < audio.currentTime + 1.2) {
      const chord = mood.chords[this.ambientChord % mood.chords.length];
      const t = this.ambientNextTime;
      const stepsPerChord = 8;
      if (this.ambientStep === 0) {
        // Pad cushion + bass on each chord change
        const len = mood.step * stepsPerChord;
        chord.tones.slice(0, 3).forEach((n, i) =>
          this.scheduleSilkNote(audio, bus, { freq: midi(n - 12), duration: len, gain: 0.02, at: t, voice: 'warmPad', pan: (i - 1) * 0.3 })
        );
        this.scheduleSilkNote(audio, bus, { freq: midi(chord.bass), duration: mood.step * 3, gain: 0.05, at: t, voice: 'rhodes', pan: 0 });
      }
      // Arpeggio: up-and-back through chord tones
      const pattern = [0, 1, 2, 3, 2, 1, 2, 1];
      const tone = chord.tones[pattern[this.ambientStep]];
      this.scheduleSilkNote(audio, bus, {
        freq: midi(tone + 12),
        duration: mood.step * 2.2,
        gain: 0.032,
        at: t,
        voice: this.ambientStep % 2 === 0 ? 'harp' : 'musicBox',
        pan: Math.sin(this.ambientStep) * 0.4
      });
      // Sparse flute/music-box melody
      if ((this.ambientStep === 0 || this.ambientStep === 4) && Math.random() < 0.7) {
        const n = mood.lead[Math.floor(Math.random() * mood.lead.length)];
        this.scheduleSilkNote(audio, bus, {
          freq: midi(n),
          duration: mood.step * 3.2,
          gain: 0.04,
          at: t + 0.02,
          voice: Math.random() < 0.5 ? 'flute' : 'musicBox',
          pan: 0.2
        });
      }
      this.ambientNextTime += mood.step;
      this.ambientStep += 1;
      if (this.ambientStep >= stepsPerChord) {
        this.ambientStep = 0;
        this.ambientChord += 1;
      }
    }
  }

  /** Interactive soft music-box preview glint when hovering dock icons or 3D orbit nodes. */
  playDockHover(index: number): void {
    if (!this.enabled() || !this.ctx || this.ctx.state !== 'running') return;
    if (this.ctx.currentTime < this.busyUntil) return;
    const now = performance.now();
    if (now - this.lastHoverAt < 95) return;
    this.lastHoverAt = now;

    // Each dock icon has its own instrument on hover
    const spec = DOCK_HOVER[Math.abs(index) % DOCK_HOVER.length];
    const audio = this.ctx;
    const bus = audio.createGain();
    bus.gain.setValueAtTime(1, audio.currentTime);
    bus.connect(this.dryGain ?? this.masterGain ?? audio.destination);
    if (this.wetInput) bus.connect(this.wetInput);
    this.scheduleSilkNote(audio, bus, {
      freq: midi(spec.midi),
      duration: spec.voice === 'gong' || spec.voice === 'bell' ? 0.5 : 0.28,
      gain: spec.voice === 'chip' || spec.voice === 'stab' || spec.voice === 'choir' ? 0.035 : 0.07,
      delay: 0,
      voice: spec.voice,
      pan: ((Math.abs(index) % 7) / 6 - 0.5) * 0.45
    });
  }

  /** Logo hover: two-note chime (bell + koto). */
  playBrandHover(): void {
    if (!this.enabled() || !this.ctx || this.ctx.state !== 'running') return;
    if (this.ctx.currentTime < this.busyUntil) return;
    const now = performance.now();
    if (now - this.lastHoverAt < 150) return;
    this.lastHoverAt = now;
    const audio = this.ctx;
    const bus = audio.createGain();
    bus.gain.setValueAtTime(1, audio.currentTime);
    bus.connect(this.dryGain ?? this.masterGain ?? audio.destination);
    if (this.wetInput) bus.connect(this.wetInput);
    this.scheduleSilkNote(audio, bus, { freq: midi(91), duration: 0.5, gain: 0.07, voice: 'bell', pan: -0.2 });
    this.scheduleSilkNote(audio, bus, { freq: midi(98), duration: 0.5, gain: 0.06, voice: 'bell', delay: 0.07, pan: 0.2 });
  }

  /** Header nav hover: a different instrument per link. */
  playNavHover(index: number): void {
    if (!this.enabled() || !this.ctx || this.ctx.state !== 'running') return;
    if (this.ctx.currentTime < this.busyUntil) return;
    const now = performance.now();
    if (now - this.lastHoverAt < 95) return;
    this.lastHoverAt = now;
    const spec = NAV_HOVER[Math.abs(index) % NAV_HOVER.length];
    const audio = this.ctx;
    const bus = audio.createGain();
    bus.gain.setValueAtTime(1, audio.currentTime);
    bus.connect(this.dryGain ?? this.masterGain ?? audio.destination);
    if (this.wetInput) bus.connect(this.wetInput);
    this.scheduleSilkNote(audio, bus, { freq: midi(spec.midi), duration: spec.dur, gain: spec.gain, voice: spec.voice, pan: (index - 2.5) * 0.12 });
  }
  playOrbitHover(index: number): void {
    if (!this.enabled() || !this.ctx || this.ctx.state !== 'running') return;
    if (this.ctx.currentTime < this.busyUntil) return;
    const now = performance.now();
    if (now - this.lastHoverAt < 95) return;
    this.lastHoverAt = now;

    const scale = this.tracks.demonSlayerTanjiro1;
    const pick = scale[1 + (Math.abs(index) % (scale.length - 1))];
    const audio = this.ctx;
    const bus = audio.createGain();
    bus.gain.setValueAtTime(1, audio.currentTime);
    bus.connect(this.dryGain ?? this.masterGain ?? audio.destination);
    if (this.wetInput) bus.connect(this.wetInput);
    this.scheduleSilkNote(audio, bus, {
      freq: pick.freq,
      duration: 0.26,
      gain: 0.045,
      delay: 0,
      voice: 'harp',
      pan: ((Math.abs(index) % 5) / 4 - 0.5) * 0.45
    });
  }

  play(preset: SoundPreset = 'click', arg = 0, force = false): void {
    if (!this.enabled() && !force) return;

    // Every button owns a unique anime-style phrase; a new press cuts the previous one (no stacking)
    if (preset === 'node') {
      this.playPhrase(nodeNotes(arg), true);
      return;
    }
    if (preset === 'dock') {
      this.playPhrase(this.signatures[`dock${Math.abs(arg) % 7}`] ?? this.dockTracks[0], true);
      return;
    }
    const sig = this.signatures[preset];
    if (sig) {
      this.playPhrase(sig, true);
      return;
    }

    switch (preset) {
      case 'ctaPrimary':
        // Naruto: Raising Fighting Spirit
        this.playPhrase(this.tracks.narutoSpirit, true);
        break;
      case 'ctaSecondary':
        // Naruto Shippuden: Blue Bird
        this.playPhrase(this.tracks.shippudenBlueBird1, true);
        break;
      case 'filter': {
        // Interactive Demon Slayer: Gurenge Bar 1 <-> Bar 2
        const bar = this.filterCursor % 2 === 0 ? this.tracks.demonSlayerGurenge1 : this.tracks.demonSlayerGurenge2;
        this.filterCursor += 1;
        this.playPhrase(bar, true);
        break;
      }
      case 'tab': {
        // Interactive Naruto Shippuden: Silhouette <-> Blue Bird
        const seq = [this.tracks.shippudenSilhouette, this.tracks.shippudenBlueBird2, this.tracks.shippudenBlueBird1];
        const bar = seq[this.tabCursor % seq.length];
        this.tabCursor += 1;
        this.playPhrase(bar, true);
        break;
      }
      case 'repo':
        // Jujutsu Kaisen: Kaikai Kitan
        this.playPhrase(this.tracks.jjkKaikaiKitan1, true);
        break;
      case 'social':
        // Your Name: Sparkle
        this.playPhrase(this.tracks.yourNameSparkle1, true);
        break;
      case 'modalOpen':
        // Attack on Titan: Guren no Yumiya
        this.playPhrase(this.tracks.aotGuren, true);
        break;
      case 'modalClose':
        // Naruto: Sadness and Sorrow Bar 2 resolve
        this.playPhrase(this.tracks.narutoSorrow2, true);
        break;
      case 'copy':
        // Your Name: Sparkle top bell notes
        this.playPhrase(this.tracks.yourNameSparkle1.slice(4), true);
        break;
      case 'toggleOn':
        // Demon Slayer: Kamado Tanjiro no Uta Chorus Bloom
        this.playPhrase(this.tracks.demonSlayerTanjiro1, force);
        break;
      case 'toggleOff':
        // Naruto: Sadness and Sorrow soft resolve
        this.playPhrase(this.tracks.narutoSorrow2, force);
        break;
      case 'fxOn':
        // Your Name: Sparkle Starlight
        this.playPhrase(this.tracks.yourNameSparkle1, true);
        break;
      case 'fxOff':
        // Naruto: Sadness and Sorrow twilight fade
        this.playPhrase(this.tracks.narutoSorrow2, true);
        break;
      case 'themeLight':
        // Pure Demon Slayer: Kamado Tanjiro no Uta Sunrise
        this.playPhrase(this.tracks.demonSlayerTanjiro2, true);
        break;
      case 'themeSakura':
        // Your Name: Sparkle Sakura Blossom
        this.playPhrase(this.tracks.yourNameSparkle1, true);
        break;
      case 'themeCyber':
        // Jujutsu Kaisen: Kaikai Kitan Neon Domain
        this.playPhrase(this.tracks.jjkKaikaiKitan1, true);
        break;
      case 'themeEmerald':
        // Naruto Shippuden: Blue Bird Wind Horizon
        this.playPhrase(this.tracks.shippudenBlueBird1, true);
        break;
      case 'themeDark':
        // Jujutsu Kaisen: Nocturnal Twilight Anime BGM
        this.playPhrase(this.tracks.jjkTwilight, true);
        break;
      case 'success':
        // One Piece: We Are! ending celebration
        this.playPhrase(this.tracks.onePieceWeAre, true);
        break;
      case 'nav':
      default: {
        // Interactive Anime OST bar-by-bar progression across every click
        const bar = this.interactivePlaylist[this.seqCursor % this.interactivePlaylist.length];
        this.seqCursor += 1;
        this.playPhrase(bar, true);
        break;
      }
    }
  }

  private getContext(allowDisabled = false): AudioContext | null {
    if (!this.enabled() && !allowDisabled) return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(3, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.008, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.2, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.92, this.ctx.currentTime);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.setValueAtTime(0.84, this.ctx.currentTime);
      this.dryGain.connect(this.compressor);

      const delay = this.ctx.createDelay(0.5);
      delay.delayTime.setValueAtTime(0.18, this.ctx.currentTime);
      const toneFilter = this.ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.frequency.setValueAtTime(2200, this.ctx.currentTime);
      const feedback = this.ctx.createGain();
      feedback.gain.setValueAtTime(0.26, this.ctx.currentTime);
      const wetOut = this.ctx.createGain();
      wetOut.gain.setValueAtTime(0.35, this.ctx.currentTime);

      this.wetInput = this.ctx.createGain();
      this.wetInput.gain.setValueAtTime(1, this.ctx.currentTime);
      this.wetInput.connect(delay);
      delay.connect(toneFilter);
      toneFilter.connect(feedback);
      feedback.connect(delay);
      toneFilter.connect(wetOut);
      wetOut.connect(this.compressor);
    }
    return this.ctx;
  }

  private playPhrase(notes: SilkNote[], allowDisabled = false): void {
    const audio = this.getContext(allowDisabled);
    if (!audio) return;

    const trigger = (): void => {
      if (this.activePhraseBus) {
        try {
          const prev = this.activePhraseBus;
          prev.gain.cancelScheduledValues(audio.currentTime);
          prev.gain.setValueAtTime(Math.max(0.0001, prev.gain.value), audio.currentTime);
          prev.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.085);
        } catch {
          // Ignore cleanup errors on already-finished nodes
        }
      }

      const phraseBus = audio.createGain();
      phraseBus.gain.setValueAtTime(1, audio.currentTime);
      phraseBus.connect(this.dryGain ?? this.masterGain ?? audio.destination);
      if (this.wetInput) {
        phraseBus.connect(this.wetInput);
      }
      this.activePhraseBus = phraseBus;

      notes.forEach((note) => this.scheduleSilkNote(audio, phraseBus, note));

      // Mark the phrase as sounding and duck the ambient bed so nothing stacks or muddies
      const t = audio.currentTime;
      const phraseEnd = notes.reduce((end, n) => Math.max(end, (n.delay ?? 0) + (n.duration ?? 0.44)), 0);
      this.busyUntil = t + Math.min(phraseEnd, 1.4);
      if (this.ambientBus) {
        const g = this.ambientBus.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(Math.max(0.0001, g.value), t);
        g.linearRampToValueAtTime(0.08, t + 0.06);
        g.setValueAtTime(0.08, t + phraseEnd);
        g.linearRampToValueAtTime(0.55, t + phraseEnd + 1.2);
      }
    };

    if (audio.state === 'suspended') {
      void audio.resume().then(trigger);
      return;
    }
    trigger();
  }

  private noiseBuffer: AudioBuffer | null = null;

  private outTo(audio: AudioContext, node: AudioNode, targetBus: GainNode, pan: number | undefined, at: number): void {
    if (typeof audio.createStereoPanner === 'function' && pan !== undefined) {
      const panner = audio.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, pan)), at);
      node.connect(panner);
      panner.connect(targetBus);
    } else {
      node.connect(targetBus);
    }
  }

  /** Sword-slash / whoosh: band-passed noise sweeping upward. */
  private scheduleSlash(audio: AudioContext, targetBus: GainNode, at: number, duration: number, gain: number, pan?: number): void {
    if (!this.noiseBuffer) {
      const len = Math.floor(audio.sampleRate * 0.5);
      const buf = audio.createBuffer(1, len, audio.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    }
    const src = audio.createBufferSource();
    src.buffer = this.noiseBuffer;
    const band = audio.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.setValueAtTime(1.1, at);
    band.frequency.setValueAtTime(900, at);
    band.frequency.exponentialRampToValueAtTime(7500, at + Math.max(0.08, duration * 0.8));
    const env = audio.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(gain, at + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    src.connect(band);
    band.connect(env);
    this.outTo(audio, env, targetBus, pan, at);
    src.start(at);
    src.stop(at + duration + 0.03);
  }

  /** Additive instruments (bell, gong, koto, chip, boom, choir, stab). */
  private scheduleLayered(
    audio: AudioContext,
    targetBus: GainNode,
    at: number,
    duration: number,
    gain: number,
    freq: number,
    layer: LayerSpec,
    pan?: number
  ): void {
    const env = audio.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(gain, at + layer.attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    const filter = audio.createBiquadFilter();
    filter.type = layer.filter[0];
    filter.Q.setValueAtTime(layer.filter[3], at);
    filter.frequency.setValueAtTime(layer.filter[1], at);
    if (layer.filter[2]) filter.frequency.exponentialRampToValueAtTime(layer.filter[2], at + Math.min(duration, 0.3));
    filter.connect(env);
    this.outTo(audio, env, targetBus, pan, at);
    for (const [mult, partGain, type, detune] of layer.parts) {
      const osc = audio.createOscillator();
      const g = audio.createGain();
      osc.type = type;
      const f = freq * mult;
      if (layer.slideFrom) {
        osc.frequency.setValueAtTime(f * layer.slideFrom, at);
        osc.frequency.exponentialRampToValueAtTime(f, at + (layer.slide ?? 0.03));
      } else {
        osc.frequency.setValueAtTime(f, at);
      }
      osc.detune.setValueAtTime(detune, at);
      g.gain.setValueAtTime(partGain, at);
      osc.connect(g);
      g.connect(filter);
      osc.start(at);
      osc.stop(at + duration + 0.03);
    }
  }

  private scheduleSilkNote(audio: AudioContext, targetBus: GainNode, note: SilkNote): void {
    const voice = note.voice ?? 'rhodes';
    const duration = note.duration ?? 0.44;
    const delay = note.delay ?? 0;
    const gain = note.gain ?? 0.11;
    const freq = Math.max(40, note.freq);
    const startAt = note.at ?? audio.currentTime + delay;

    if (voice === 'slash') {
      this.scheduleSlash(audio, targetBus, startAt, duration, gain, note.pan);
      return;
    }
    const layer = LAYERED[voice];
    if (layer) {
      this.scheduleLayered(audio, targetBus, startAt, duration, gain, freq, layer, note.pan);
      return;
    }

    const noteBus = audio.createGain();
    const attack =
      voice === 'warmPad' ? 0.065 : voice === 'flute' ? 0.036 : voice === 'brass' ? 0.04 : voice === 'taiko' || voice === 'shamisen' ? 0.004 : 0.014;
    noteBus.gain.setValueAtTime(0.0001, startAt);
    noteBus.gain.linearRampToValueAtTime(gain, startAt + attack);
    noteBus.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    const oscBody = audio.createOscillator();
    const oscShimmer = audio.createOscillator();
    const shimmerGain = audio.createGain();
    const warmthFilter = audio.createBiquadFilter();
    warmthFilter.type = 'lowpass';

    if (voice === 'flute') {
      // Smooth anime shakuhachi / concert flute
      oscBody.type = 'sine';
      oscShimmer.type = 'triangle';
      oscBody.frequency.setValueAtTime(freq * 0.985, startAt);
      oscBody.frequency.exponentialRampToValueAtTime(freq, startAt + 0.04);
      oscShimmer.frequency.setValueAtTime(freq * 2, startAt);
      shimmerGain.gain.setValueAtTime(0.14, startAt);
      warmthFilter.frequency.setValueAtTime(2400, startAt);
    } else if (voice === 'rhodes') {
      // Warm Fender Rhodes anime piano
      oscBody.type = 'sine';
      oscShimmer.type = 'sine';
      oscBody.frequency.setValueAtTime(freq, startAt);
      oscShimmer.frequency.setValueAtTime(freq * 2, startAt);
      oscShimmer.detune.setValueAtTime(-3, startAt);
      shimmerGain.gain.setValueAtTime(0.24, startAt);
      shimmerGain.gain.exponentialRampToValueAtTime(0.04, startAt + 0.11);
      warmthFilter.frequency.setValueAtTime(2100, startAt);
    } else if (voice === 'harp') {
      // Acoustic anime harp / soft koto
      oscBody.type = 'triangle';
      oscShimmer.type = 'sine';
      oscBody.frequency.setValueAtTime(freq, startAt);
      oscShimmer.frequency.setValueAtTime(freq * 2, startAt);
      oscShimmer.detune.setValueAtTime(4, startAt);
      shimmerGain.gain.setValueAtTime(0.18, startAt);
      warmthFilter.frequency.setValueAtTime(2600, startAt);
      warmthFilter.frequency.exponentialRampToValueAtTime(1100, startAt + duration);
    } else if (voice === 'musicBox') {
      // Crystalline anime music-box / celesta
      oscBody.type = 'sine';
      oscShimmer.type = 'sine';
      oscBody.frequency.setValueAtTime(freq, startAt);
      oscShimmer.frequency.setValueAtTime(freq * 3, startAt);
      oscShimmer.detune.setValueAtTime(3, startAt);
      shimmerGain.gain.setValueAtTime(0.12, startAt);
      shimmerGain.gain.exponentialRampToValueAtTime(0.015, startAt + 0.08);
      warmthFilter.frequency.setValueAtTime(3400, startAt);
    } else if (voice === 'taiko') {
      // Deep taiko drum hit: fast pitch drop + low-passed body
      oscBody.type = 'sine';
      oscShimmer.type = 'triangle';
      oscBody.frequency.setValueAtTime(freq * 2.4, startAt);
      oscBody.frequency.exponentialRampToValueAtTime(freq, startAt + 0.09);
      oscShimmer.frequency.setValueAtTime(freq * 0.5, startAt);
      shimmerGain.gain.setValueAtTime(0.3, startAt);
      warmthFilter.frequency.setValueAtTime(420, startAt);
    } else if (voice === 'shamisen') {
      // Plucked shamisen: bright saw pluck that darkens quickly
      oscBody.type = 'sawtooth';
      oscShimmer.type = 'square';
      oscBody.frequency.setValueAtTime(freq, startAt);
      oscShimmer.frequency.setValueAtTime(freq * 2, startAt);
      shimmerGain.gain.setValueAtTime(0.05, startAt);
      warmthFilter.frequency.setValueAtTime(3200, startAt);
      warmthFilter.frequency.exponentialRampToValueAtTime(800, startAt + Math.min(duration, 0.25));
    } else if (voice === 'brass') {
      // Soft heroic brass swell
      oscBody.type = 'sawtooth';
      oscShimmer.type = 'sawtooth';
      oscBody.frequency.setValueAtTime(freq, startAt);
      oscShimmer.frequency.setValueAtTime(freq, startAt);
      oscShimmer.detune.setValueAtTime(7, startAt);
      shimmerGain.gain.setValueAtTime(0.6, startAt);
      warmthFilter.frequency.setValueAtTime(700, startAt);
      warmthFilter.frequency.linearRampToValueAtTime(2300, startAt + 0.09);
    } else {
      // Warm pad root cushion
      oscBody.type = 'sine';
      oscShimmer.type = 'sine';
      oscBody.frequency.setValueAtTime(freq, startAt);
      oscShimmer.frequency.setValueAtTime(freq * 2, startAt);
      oscShimmer.detune.setValueAtTime(6, startAt);
      shimmerGain.gain.setValueAtTime(0.22, startAt);
      warmthFilter.frequency.setValueAtTime(900, startAt);
    }

    oscBody.connect(warmthFilter);
    oscShimmer.connect(shimmerGain);
    shimmerGain.connect(warmthFilter);
    warmthFilter.connect(noteBus);

    if (typeof audio.createStereoPanner === 'function' && note.pan !== undefined) {
      const panner = audio.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, note.pan)), startAt);
      noteBus.connect(panner);
      panner.connect(targetBus);
    } else {
      noteBus.connect(targetBus);
    }

    oscBody.start(startAt);
    oscShimmer.start(startAt);
    oscBody.stop(startAt + duration + 0.03);
    oscShimmer.stop(startAt + duration + 0.03);
  }
}
