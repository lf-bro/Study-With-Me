/**
 * Study Music Generator — Web Audio API based ambient lo-fi background music.
 * No external audio files needed. Generates music programmatically.
 * Music style adapts based on session length:
 *   < 20 min  → upbeat focus (major scale, brighter)
 *   20-45 min → lo-fi chill (minor pentatonic, mellow)
 *   > 45 min  → deep focus ambient (slow drone + melody)
 */

class StudyMusicPlayer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.volume = 0.18; // soft background level
    this.scheduledNodes = [];
    this.loopTimeout = null;
    this.sessionMinutes = 25;
    this._muted = false;
    this.noteIndex = 0;
  }

  _init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this._muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.2);
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this._muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.3);
    }
  }

  _getScaleForDuration(minutes) {
    const baseA3 = 220;
    const mul = (semitones) => baseA3 * Math.pow(2, semitones / 12);

    if (minutes < 20) {
      // Upbeat Focus — C Major scale (C4-based)
      const c4 = 261.63;
      const m = (s) => c4 * Math.pow(2, s / 12);
      return {
        melody: [m(0), m(2), m(4), m(5), m(7), m(9), m(11), m(12)],
        bass: [m(-12), m(-5), m(-7), m(-12)],
        tempo: 0.38,
        waveType: 'triangle',
        bassWave: 'sine',
        name: 'Upbeat Focus',
        emoji: '🎵',
      };
    } else if (minutes <= 45) {
      // Lo-fi Chill — A Minor Pentatonic
      return {
        melody: [mul(0), mul(3), mul(5), mul(7), mul(10), mul(12), mul(10), mul(7), mul(5), mul(3)],
        bass: [mul(-12), mul(-9), mul(-7), mul(-12)],
        tempo: 0.52,
        waveType: 'sine',
        bassWave: 'triangle',
        name: 'Lo-fi Chill',
        emoji: '☕',
      };
    } else {
      // Deep Focus Ambient — slow, droning
      const d3 = 146.83;
      const m = (s) => d3 * Math.pow(2, s / 12);
      return {
        melody: [m(0), m(2), m(5), m(7), m(9), m(12), m(9), m(7)],
        bass: [m(-12), m(-7), m(-12), m(-5)],
        tempo: 0.72,
        waveType: 'sine',
        bassWave: 'sine',
        name: 'Deep Ambient',
        emoji: '🌙',
      };
    }
  }

  _playNote(freq, startTime, duration, waveType = 'sine', gainLevel = 0.06) {
    if (!this.ctx || !this.masterGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = waveType;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(gainLevel, startTime + Math.min(0.12, duration * 0.3));
      gain.gain.setValueAtTime(gainLevel, startTime + duration * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);

      this.scheduledNodes.push(osc, gain);
    } catch {
      // Silently handle
    }
  }

  _scheduleMeasure() {
    if (!this.isPlaying || !this.ctx) return;

    const scale = this._getScaleForDuration(this.sessionMinutes);
    const now = this.ctx.currentTime;
    const tempo = scale.tempo;
    const measureLen = tempo * 8;

    const melodyPattern = [0, 2, 4, 2, 6, 4, 7, 5];
    melodyPattern.forEach((noteOffset, beat) => {
      const noteFreq = scale.melody[(this.noteIndex + noteOffset) % scale.melody.length];
      if (Math.random() > 0.3) {
        this._playNote(noteFreq, now + beat * tempo, tempo * 0.75, scale.waveType, 0.045);
      }
    });

    for (let b = 0; b < 4; b++) {
      const bassFreq = scale.bass[b % scale.bass.length];
      this._playNote(bassFreq, now + b * tempo * 2, tempo * 1.6, scale.bassWave, 0.055);
    }

    if (scale.melody.length >= 3) {
      const padFreqs = [
        scale.melody[0],
        scale.melody[2] || scale.melody[1],
        scale.melody[4] || scale.melody[3],
      ];
      padFreqs.forEach((f) => {
        this._playNote(f * 1.5, now, tempo * 7, 'sine', 0.018);
      });
    }

    this.noteIndex = (this.noteIndex + 3) % scale.melody.length;

    if (this.scheduledNodes.length > 80) {
      this.scheduledNodes.splice(0, 40);
    }

    if (this.isPlaying) {
      this.loopTimeout = setTimeout(() => this._scheduleMeasure(), measureLen * 900);
    }
  }

  start(sessionMinutes = 25) {
    if (this.isPlaying) this.stop();
    this._init();
    if (!this.ctx) return;
    this.sessionMinutes = sessionMinutes;
    this.isPlaying = true;
    this.noteIndex = 0;
    this._scheduleMeasure();
  }

  stop() {
    this.isPlaying = false;
    if (this.loopTimeout) {
      clearTimeout(this.loopTimeout);
      this.loopTimeout = null;
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
        setTimeout(() => {
          this.scheduledNodes.forEach((node) => {
            try { node.disconnect(); } catch {}
          });
          this.scheduledNodes = [];
          if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
          }
        }, 1000);
      } catch {}
    }
  }

  getMusicInfo(minutes) {
    const s = this._getScaleForDuration(minutes);
    return { name: s.name, emoji: s.emoji };
  }
}

export const studyMusic = new StudyMusicPlayer();
