/**
 * speech.js
 * English Web Speech API controller plus gentle Web Audio API success chime
 * and soft UI sound effects.
 */
(function (global) {
  'use strict';

  const STORAGE_SOUND_KEY = 'magic_writing_sound';

  class SpeechManager {
    constructor() {
      const savedSound = localStorage.getItem(STORAGE_SOUND_KEY);
      this.soundEnabled = savedSound === null ? true : savedSound === 'true';

      this.voices = [];
      this.audioCtx = null;

      this._initVoices();
    }

    _initVoices() {
      if (!('speechSynthesis' in global)) return;

      const load = () => {
        this.voices = global.speechSynthesis.getVoices() || [];
      };

      load();
      if (typeof global.speechSynthesis.onvoiceschanged !== 'undefined') {
        global.speechSynthesis.onvoiceschanged = load;
      }
    }

    setSoundEnabled(enabled) {
      this.soundEnabled = Boolean(enabled);
      localStorage.setItem(STORAGE_SOUND_KEY, String(this.soundEnabled));
      if (!this.soundEnabled && 'speechSynthesis' in global) {
        global.speechSynthesis.cancel();
      }
    }

    _findEnglishVoice() {
      if (!this.voices.length) return null;
      const preferred = ['en-in', 'en-us', 'en-gb'];
      for (const code of preferred) {
        const match = this.voices.find((v) => v.lang.toLowerCase() === code);
        if (match) return match;
      }
      return this.voices.find((v) => v.lang.toLowerCase().startsWith('en')) || null;
    }

    speak(text) {
      if (!this.soundEnabled || !text) return;
      if (!('speechSynthesis' in global)) return;

      const synth = global.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const voice = this._findEnglishVoice();

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = 'en-US';
      }

      // Slower, clear speech rate suitable for 2-4 year old children
      utterance.rate = 0.78;
      utterance.pitch = 1.08;
      utterance.volume = 1.0;

      synth.speak(utterance);
    }

    playSuccessChime() {
      if (!this.soundEnabled) return;
      try {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.audioCtx) {
          this.audioCtx = new AudioCtx();
        }
        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume();
        }

        const now = this.audioCtx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.001, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.28);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.3);
        });
      } catch (_) {
        // Ignore audio context errors gracefully
      }
    }

    playGentleTryAgainTone() {
      if (!this.soundEnabled) return;
      try {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.audioCtx) this.audioCtx = new AudioCtx();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.22);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } catch (_) {
        // Ignore
      }
    }
  }

  global.MagicSpeech = new SpeechManager();
})(window);
