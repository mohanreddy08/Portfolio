(function () {
  "use strict";

  const STORAGE_KEY = "mohan-portfolio-sfx";
  let ctx = null;
  let masterGain = null;
  let enabled = localStorage.getItem(STORAGE_KEY) !== "false";

  function getContext() {
    if (!enabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.85, ctx.currentTime);
        masterGain.connect(ctx.destination);
      } catch {
        return null;
      }
    }
    return ctx;
  }

  function unlockAudio() {
    const audio = getContext();
    if (audio && audio.state === "suspended") {
      audio.resume().catch(() => {});
    }
  }

  // Unlock Web Audio cleanly on the earliest user gesture
  ["pointerdown", "keydown", "touchstart"].forEach((evt) => {
    document.addEventListener(evt, unlockAudio, { capture: true, passive: true });
  });

  function scheduleTone(audio, { freq = 520, endFreq = 760, duration = 0.08, gain = 0.16, type = "triangle", delay = 0 }) {
    const startAt = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const amp = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), startAt);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startAt + duration);
    }

    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(gain, startAt + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    osc.connect(amp);
    amp.connect(masterGain || audio.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.015);
  }

  function playTone(opts) {
    const audio = getContext();
    if (!audio) return;
    if (audio.state === "suspended") {
      audio.resume()
        .then(() => scheduleTone(audio, opts))
        .catch(() => {});
      return;
    }
    scheduleTone(audio, opts);
  }

  // Pentatonic frequencies for the 7 Apple Dock icons so each button sounds unique
  const DOCK_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  const PRESETS = {
    click() {
      playTone({ freq: 540, endFreq: 810, duration: 0.065, gain: 0.15, type: "triangle" });
    },
    ctaPrimary() {
      playTone({ freq: 523.25, endFreq: 783.99, duration: 0.08, gain: 0.17, type: "triangle" });
      playTone({ freq: 783.99, endFreq: 1046.5, duration: 0.09, gain: 0.13, type: "sine", delay: 0.045 });
    },
    ctaSecondary() {
      playTone({ freq: 440, endFreq: 659.25, duration: 0.075, gain: 0.15, type: "sine" });
    },
    nav() {
      playTone({ freq: 460, endFreq: 690, duration: 0.06, gain: 0.14, type: "sine" });
    },
    filter() {
      playTone({ freq: 392, endFreq: 784, duration: 0.08, gain: 0.15, type: "triangle" });
    },
    tab() {
      playTone({ freq: 587.33, endFreq: 880, duration: 0.07, gain: 0.15, type: "sine" });
      playTone({ freq: 880, endFreq: 1174.66, duration: 0.08, gain: 0.12, type: "triangle", delay: 0.04 });
    },
    repo() {
      playTone({ freq: 659.25, endFreq: 987.77, duration: 0.075, gain: 0.15, type: "triangle" });
    },
    social() {
      playTone({ freq: 622.25, endFreq: 932.33, duration: 0.07, gain: 0.14, type: "sine" });
    },
    modalOpen() {
      playTone({ freq: 523.25, endFreq: 523.25, duration: 0.08, gain: 0.15, type: "sine" });
      playTone({ freq: 659.25, endFreq: 659.25, duration: 0.08, gain: 0.15, type: "sine", delay: 0.05 });
      playTone({ freq: 783.99, endFreq: 1046.5, duration: 0.12, gain: 0.16, type: "triangle", delay: 0.1 });
    },
    modalClose() {
      playTone({ freq: 720, endFreq: 310, duration: 0.1, gain: 0.15, type: "sine" });
    },
    copy() {
      playTone({ freq: 987.77, endFreq: 987.77, duration: 0.06, gain: 0.14, type: "sine" });
      playTone({ freq: 1318.51, endFreq: 1567.98, duration: 0.09, gain: 0.16, type: "triangle", delay: 0.055 });
    },
    toggleOn() {
      playTone({ freq: 480, endFreq: 880, duration: 0.08, gain: 0.16, type: "triangle" });
    },
    toggleOff() {
      playTone({ freq: 740, endFreq: 380, duration: 0.08, gain: 0.15, type: "triangle" });
    },
    themeLight() {
      playTone({ freq: 587.33, endFreq: 987.77, duration: 0.09, gain: 0.16, type: "sine" });
    },
    themeDark() {
      playTone({ freq: 659.25, endFreq: 392.0, duration: 0.09, gain: 0.16, type: "sine" });
    },
    node() {
      playTone({ freq: 880, endFreq: 1318.51, duration: 0.065, gain: 0.14, type: "sine" });
    },
    success() {
      playTone({ freq: 587.33, endFreq: 739.99, duration: 0.08, gain: 0.16, type: "sine" });
      playTone({ freq: 880.0, endFreq: 1174.66, duration: 0.13, gain: 0.18, type: "triangle", delay: 0.065 });
    },
    dock(index = 0) {
      const base = DOCK_NOTES[index % DOCK_NOTES.length];
      playTone({ freq: base, endFreq: base * 1.25, duration: 0.085, gain: 0.16, type: "triangle" });
    }
  };

  window.PortfolioSFX = {
    play(preset = "click", arg) {
      if (!enabled) return;
      const fn = PRESETS[preset] || PRESETS.click;
      try {
        fn(arg);
      } catch {
        // Ignore audio synthesis errors
      }
    },
    setEnabled(flag) {
      enabled = Boolean(flag);
      localStorage.setItem(STORAGE_KEY, String(enabled));
      if (enabled) {
        this.play("toggleOn");
      }
    },
    isEnabled() {
      return enabled;
    },
    getState() {
      return ctx ? ctx.state : "uninitialized";
    }
  };
})();
