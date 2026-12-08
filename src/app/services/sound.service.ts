import { Injectable, signal } from '@angular/core';
import { SoundPreset } from '../models/portfolio.model';

interface AnimeNote {
  freq: number;
  duration?: number;
  gain?: number;
  delay?: number;
  voice?: 'piano' | 'celesta' | 'pad' | 'pluck';
  detune?: number;
}

@Injectable({ providedIn: 'root' })
export class SoundService {
  private readonly storageKey = 'mohan-portfolio-sfx';
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetInput: GainNode | null = null;

  // Japanese Hirajoshi / Yo pentatonic + bright anime octave notes for the macOS dock
  private readonly dockNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  readonly enabled = signal<boolean>(localStorage.getItem(this.storageKey) !== 'false');

  constructor() {
    if (typeof document !== 'undefined') {
      const unlock = (): void => {
        const audio = this.getContext();
        if (audio && audio.state === 'suspended') {
          void audio.resume();
        }
      };
      ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
        document.addEventListener(evt, unlock, { capture: true, passive: true });
      });
    }
  }

  toggle(): boolean {
    const next = !this.enabled();
    this.enabled.set(next);
    localStorage.setItem(this.storageKey, String(next));
    if (next) {
      this.play('toggleOn');
    }
    return next;
  }

  play(preset: SoundPreset = 'click', arg = 0): void {
    if (!this.enabled()) return;

    switch (preset) {
      case 'ctaPrimary':
        // Uplifting anime opening Fmaj9 rising arpeggio + warm pad
        this.playPhrase([
          { freq: 349.23, duration: 0.42, gain: 0.08, delay: 0, voice: 'pad' },
          { freq: 523.25, duration: 0.24, gain: 0.14, delay: 0, voice: 'piano' },
          { freq: 659.25, duration: 0.26, gain: 0.13, delay: 0.055, voice: 'piano' },
          { freq: 783.99, duration: 0.28, gain: 0.12, delay: 0.11, voice: 'celesta' },
          { freq: 1046.5, duration: 0.42, gain: 0.13, delay: 0.165, voice: 'celesta' }
        ]);
        break;
      case 'ctaSecondary':
        // Gentle slice-of-life anime piano fifth + ninth
        this.playPhrase([
          { freq: 392.0, duration: 0.28, gain: 0.13, delay: 0, voice: 'piano' },
          { freq: 587.33, duration: 0.3, gain: 0.12, delay: 0.06, voice: 'piano' },
          { freq: 880.0, duration: 0.36, gain: 0.1, delay: 0.12, voice: 'celesta' }
        ]);
        break;
      case 'nav':
        // Delicate Makoto Shinkai style celesta step
        this.playPhrase([
          { freq: 659.25, duration: 0.18, gain: 0.12, delay: 0, voice: 'celesta' },
          { freq: 880.0, duration: 0.24, gain: 0.11, delay: 0.05, voice: 'piano' }
        ]);
        break;
      case 'filter':
        // Anime koto / harp shimmer glide
        this.playPhrase([
          { freq: 587.33, duration: 0.15, gain: 0.12, delay: 0, voice: 'pluck' },
          { freq: 739.99, duration: 0.17, gain: 0.12, delay: 0.04, voice: 'pluck' },
          { freq: 880.0, duration: 0.22, gain: 0.12, delay: 0.08, voice: 'celesta' }
        ]);
        break;
      case 'tab':
        // Warm JRPG / anime menu chord bloom
        this.playPhrase([
          { freq: 440.0, duration: 0.2, gain: 0.12, delay: 0, voice: 'piano' },
          { freq: 659.25, duration: 0.22, gain: 0.12, delay: 0.045, voice: 'piano' },
          { freq: 987.77, duration: 0.28, gain: 0.1, delay: 0.09, voice: 'celesta' }
        ]);
        break;
      case 'repo':
        // Bright anime adventure bell triad
        this.playPhrase([
          { freq: 659.25, duration: 0.18, gain: 0.12, delay: 0, voice: 'celesta' },
          { freq: 830.61, duration: 0.2, gain: 0.11, delay: 0.045, voice: 'celesta' },
          { freq: 987.77, duration: 0.3, gain: 0.12, delay: 0.09, voice: 'piano' }
        ]);
        break;
      case 'social':
        // Soft anime ending Rhodes-style major-7th dyad
        this.playPhrase([
          { freq: 523.25, duration: 0.24, gain: 0.11, delay: 0, voice: 'piano' },
          { freq: 659.25, duration: 0.24, gain: 0.1, delay: 0.02, voice: 'piano' },
          { freq: 987.77, duration: 0.3, gain: 0.1, delay: 0.07, voice: 'celesta' }
        ]);
        break;
      case 'modalOpen':
        // Lush anime "Odo Shinko" (IV -> V -> vi) dreamy reveal motif
        this.playPhrase([
          { freq: 349.23, duration: 0.5, gain: 0.08, delay: 0, voice: 'pad' },
          { freq: 523.25, duration: 0.26, gain: 0.13, delay: 0, voice: 'piano' },
          { freq: 659.25, duration: 0.26, gain: 0.12, delay: 0.06, voice: 'piano' },
          { freq: 783.99, duration: 0.28, gain: 0.12, delay: 0.12, voice: 'celesta' },
          { freq: 987.77, duration: 0.32, gain: 0.11, delay: 0.18, voice: 'celesta' },
          { freq: 880.0, duration: 0.45, gain: 0.13, delay: 0.24, voice: 'piano' }
        ]);
        break;
      case 'modalClose':
        // Gentle descending anime music-box cadence
        this.playPhrase([
          { freq: 880.0, duration: 0.2, gain: 0.11, delay: 0, voice: 'celesta' },
          { freq: 659.25, duration: 0.22, gain: 0.11, delay: 0.055, voice: 'piano' },
          { freq: 440.0, duration: 0.34, gain: 0.1, delay: 0.11, voice: 'piano' }
        ]);
        break;
      case 'copy':
        // Sparkling starlight music-box ping
        this.playPhrase([
          { freq: 987.77, duration: 0.18, gain: 0.12, delay: 0, voice: 'celesta' },
          { freq: 1479.98, duration: 0.32, gain: 0.12, delay: 0.055, voice: 'celesta' }
        ]);
        break;
      case 'toggleOn':
        // Radiant anime wake-up chime
        this.playPhrase([
          { freq: 523.25, duration: 0.2, gain: 0.12, delay: 0, voice: 'piano' },
          { freq: 783.99, duration: 0.24, gain: 0.12, delay: 0.05, voice: 'celesta' },
          { freq: 1174.66, duration: 0.34, gain: 0.11, delay: 0.1, voice: 'celesta' }
        ]);
        break;
      case 'toggleOff':
        // Mellow twilight music-box fade
        this.playPhrase([
          { freq: 783.99, duration: 0.2, gain: 0.11, delay: 0, voice: 'piano' },
          { freq: 587.33, duration: 0.26, gain: 0.1, delay: 0.055, voice: 'piano' }
        ]);
        break;
      case 'themeLight':
        // Morning sky anime piano sunrise motif
        this.playPhrase([
          { freq: 349.23, duration: 0.24, gain: 0.12, delay: 0, voice: 'piano' },
          { freq: 523.25, duration: 0.26, gain: 0.12, delay: 0.055, voice: 'piano' },
          { freq: 659.25, duration: 0.28, gain: 0.11, delay: 0.11, voice: 'celesta' },
          { freq: 783.99, duration: 0.38, gain: 0.12, delay: 0.165, voice: 'celesta' }
        ]);
        break;
      case 'themeDark':
        // Starry night anime piano twilight motif
        this.playPhrase([
          { freq: 587.33, duration: 0.24, gain: 0.12, delay: 0, voice: 'piano' },
          { freq: 440.0, duration: 0.26, gain: 0.12, delay: 0.06, voice: 'piano' },
          { freq: 349.23, duration: 0.38, gain: 0.11, delay: 0.12, voice: 'pad' }
        ]);
        break;
      case 'node':
        // Crystalline constellation bell note
        this.playPhrase([
          { freq: 880.0, duration: 0.18, gain: 0.11, delay: 0, voice: 'celesta' },
          { freq: 1318.51, duration: 0.28, gain: 0.1, delay: 0.045, voice: 'celesta' }
        ]);
        break;
      case 'success':
        // Anime quest-clear / milestone cadence
        this.playPhrase([
          { freq: 349.23, duration: 0.55, gain: 0.08, delay: 0, voice: 'pad' },
          { freq: 523.25, duration: 0.2, gain: 0.13, delay: 0, voice: 'piano' },
          { freq: 659.25, duration: 0.22, gain: 0.13, delay: 0.065, voice: 'piano' },
          { freq: 783.99, duration: 0.24, gain: 0.13, delay: 0.13, voice: 'celesta' },
          { freq: 1046.5, duration: 0.48, gain: 0.15, delay: 0.195, voice: 'celesta' }
        ]);
        break;
      case 'dock': {
        const base = this.dockNotes[arg % this.dockNotes.length];
        this.playPhrase([
          { freq: base, duration: 0.24, gain: 0.13, delay: 0, voice: 'piano' },
          { freq: base * 1.5, duration: 0.3, gain: 0.09, delay: 0.045, voice: 'celesta' }
        ]);
        break;
      }
      default:
        // Soft anime piano + celesta harmonic tap
        this.playPhrase([
          { freq: 523.25, duration: 0.18, gain: 0.12, delay: 0, voice: 'piano' },
          { freq: 783.99, duration: 0.24, gain: 0.09, delay: 0.035, voice: 'celesta' }
        ]);
        break;
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled()) return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.setValueAtTime(0.82, this.ctx.currentTime);
      this.dryGain.connect(this.masterGain);

      // Subtle concert-hall echo for anime OST shimmer
      const delay = this.ctx.createDelay(0.5);
      delay.delayTime.setValueAtTime(0.145, this.ctx.currentTime);
      const toneFilter = this.ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.frequency.setValueAtTime(2800, this.ctx.currentTime);
      const feedback = this.ctx.createGain();
      feedback.gain.setValueAtTime(0.24, this.ctx.currentTime);
      const wetOut = this.ctx.createGain();
      wetOut.gain.setValueAtTime(0.32, this.ctx.currentTime);

      this.wetInput = this.ctx.createGain();
      this.wetInput.gain.setValueAtTime(1, this.ctx.currentTime);
      this.wetInput.connect(delay);
      delay.connect(toneFilter);
      toneFilter.connect(feedback);
      feedback.connect(delay);
      toneFilter.connect(wetOut);
      wetOut.connect(this.masterGain);
    }
    return this.ctx;
  }

  private playPhrase(notes: AnimeNote[]): void {
    const audio = this.getContext();
    if (!audio) return;
    if (audio.state === 'suspended') {
      void audio.resume().then(() => {
        notes.forEach((note) => this.scheduleAnimeNote(audio, note));
      });
      return;
    }
    notes.forEach((note) => this.scheduleAnimeNote(audio, note));
  }

  private scheduleAnimeNote(audio: AudioContext, note: AnimeNote): void {
    const voice = note.voice ?? 'piano';
    const duration = note.duration ?? 0.24;
    const delay = note.delay ?? 0;
    const gain = note.gain ?? 0.12;
    const freq = Math.max(40, note.freq);
    const startAt = audio.currentTime + delay;

    const noteBus = audio.createGain();
    const attack = voice === 'pad' ? 0.045 : voice === 'pluck' ? 0.006 : 0.01;
    noteBus.gain.setValueAtTime(0.0001, startAt);
    noteBus.gain.linearRampToValueAtTime(gain, startAt + attack);
    noteBus.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    const oscPrimary = audio.createOscillator();
    const oscHarmonic = audio.createOscillator();
    const harmonicGain = audio.createGain();

    if (voice === 'celesta') {
      oscPrimary.type = 'sine';
      oscHarmonic.type = 'triangle';
      oscPrimary.frequency.setValueAtTime(freq, startAt);
      oscHarmonic.frequency.setValueAtTime(freq * 2, startAt);
      oscHarmonic.detune.setValueAtTime(note.detune ?? 5, startAt);
      harmonicGain.gain.setValueAtTime(0.28, startAt);
    } else if (voice === 'pad') {
      oscPrimary.type = 'triangle';
      oscHarmonic.type = 'sine';
      oscPrimary.frequency.setValueAtTime(freq, startAt);
      oscHarmonic.frequency.setValueAtTime(freq, startAt);
      oscHarmonic.detune.setValueAtTime(note.detune ?? 9, startAt);
      harmonicGain.gain.setValueAtTime(0.6, startAt);
    } else if (voice === 'pluck') {
      oscPrimary.type = 'triangle';
      oscHarmonic.type = 'sine';
      oscPrimary.frequency.setValueAtTime(freq, startAt);
      oscHarmonic.frequency.setValueAtTime(freq * 1.5, startAt);
      harmonicGain.gain.setValueAtTime(0.22, startAt);
    } else {
      // Warm anime felt-piano voice: triangle fundamental + gentle octave overtone
      oscPrimary.type = 'triangle';
      oscHarmonic.type = 'sine';
      oscPrimary.frequency.setValueAtTime(freq, startAt);
      oscHarmonic.frequency.setValueAtTime(freq * 2, startAt);
      oscHarmonic.detune.setValueAtTime(note.detune ?? -4, startAt);
      harmonicGain.gain.setValueAtTime(0.24, startAt);
    }

    oscPrimary.connect(noteBus);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(noteBus);

    noteBus.connect(this.dryGain ?? this.masterGain ?? audio.destination);
    if (this.wetInput) {
      noteBus.connect(this.wetInput);
    }

    oscPrimary.start(startAt);
    oscHarmonic.start(startAt);
    oscPrimary.stop(startAt + duration + 0.02);
    oscHarmonic.stop(startAt + duration + 0.02);
  }
}
