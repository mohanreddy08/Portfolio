import { Injectable, signal } from '@angular/core';
import { SoundPreset } from '../models/portfolio.model';

interface ToneOptions {
  freq: number;
  endFreq?: number;
  duration?: number;
  gain?: number;
  type?: OscillatorType;
  delay?: number;
}

@Injectable({ providedIn: 'root' })
export class SoundService {
  private readonly storageKey = 'mohan-portfolio-sfx';
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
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
        this.playTone({ freq: 523.25, endFreq: 783.99, duration: 0.08, gain: 0.17, type: 'triangle' });
        this.playTone({ freq: 783.99, endFreq: 1046.5, duration: 0.09, gain: 0.13, type: 'sine', delay: 0.045 });
        break;
      case 'ctaSecondary':
        this.playTone({ freq: 440, endFreq: 659.25, duration: 0.075, gain: 0.15, type: 'sine' });
        break;
      case 'nav':
        this.playTone({ freq: 460, endFreq: 690, duration: 0.06, gain: 0.14, type: 'sine' });
        break;
      case 'filter':
        this.playTone({ freq: 392, endFreq: 784, duration: 0.08, gain: 0.15, type: 'triangle' });
        break;
      case 'tab':
        this.playTone({ freq: 587.33, endFreq: 880, duration: 0.07, gain: 0.15, type: 'sine' });
        this.playTone({ freq: 880, endFreq: 1174.66, duration: 0.08, gain: 0.12, type: 'triangle', delay: 0.04 });
        break;
      case 'repo':
        this.playTone({ freq: 659.25, endFreq: 987.77, duration: 0.075, gain: 0.15, type: 'triangle' });
        break;
      case 'social':
        this.playTone({ freq: 622.25, endFreq: 932.33, duration: 0.07, gain: 0.14, type: 'sine' });
        break;
      case 'modalOpen':
        this.playTone({ freq: 523.25, endFreq: 523.25, duration: 0.08, gain: 0.15, type: 'sine' });
        this.playTone({ freq: 659.25, endFreq: 659.25, duration: 0.08, gain: 0.15, type: 'sine', delay: 0.05 });
        this.playTone({ freq: 783.99, endFreq: 1046.5, duration: 0.12, gain: 0.16, type: 'triangle', delay: 0.1 });
        break;
      case 'modalClose':
        this.playTone({ freq: 720, endFreq: 310, duration: 0.1, gain: 0.15, type: 'sine' });
        break;
      case 'copy':
        this.playTone({ freq: 987.77, endFreq: 987.77, duration: 0.06, gain: 0.14, type: 'sine' });
        this.playTone({ freq: 1318.51, endFreq: 1567.98, duration: 0.09, gain: 0.16, type: 'triangle', delay: 0.055 });
        break;
      case 'toggleOn':
        this.playTone({ freq: 480, endFreq: 880, duration: 0.08, gain: 0.16, type: 'triangle' });
        break;
      case 'toggleOff':
        this.playTone({ freq: 740, endFreq: 380, duration: 0.08, gain: 0.15, type: 'triangle' });
        break;
      case 'themeLight':
        this.playTone({ freq: 587.33, endFreq: 987.77, duration: 0.09, gain: 0.16, type: 'sine' });
        break;
      case 'themeDark':
        this.playTone({ freq: 659.25, endFreq: 392.0, duration: 0.09, gain: 0.16, type: 'sine' });
        break;
      case 'node':
        this.playTone({ freq: 880, endFreq: 1318.51, duration: 0.065, gain: 0.14, type: 'sine' });
        break;
      case 'success':
        this.playTone({ freq: 587.33, endFreq: 739.99, duration: 0.08, gain: 0.16, type: 'sine' });
        this.playTone({ freq: 880.0, endFreq: 1174.66, duration: 0.13, gain: 0.18, type: 'triangle', delay: 0.065 });
        break;
      case 'dock': {
        const base = this.dockNotes[arg % this.dockNotes.length];
        this.playTone({ freq: base, endFreq: base * 1.25, duration: 0.085, gain: 0.16, type: 'triangle' });
        break;
      }
      default:
        this.playTone({ freq: 540, endFreq: 810, duration: 0.065, gain: 0.15, type: 'triangle' });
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
    }
    return this.ctx;
  }

  private playTone(opts: ToneOptions): void {
    const audio = this.getContext();
    if (!audio) return;
    if (audio.state === 'suspended') {
      void audio.resume().then(() => this.scheduleTone(audio, opts));
      return;
    }
    this.scheduleTone(audio, opts);
  }

  private scheduleTone(audio: AudioContext, opts: ToneOptions): void {
    const duration = opts.duration ?? 0.08;
    const delay = opts.delay ?? 0;
    const gain = opts.gain ?? 0.16;
    const startAt = audio.currentTime + delay;

    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = opts.type ?? 'triangle';
    osc.frequency.setValueAtTime(Math.max(40, opts.freq), startAt);
    if (opts.endFreq && opts.endFreq !== opts.freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq), startAt + duration);
    }

    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(gain, startAt + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    osc.connect(amp);
    amp.connect(this.masterGain ?? audio.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.015);
  }
}
