/**
 * Web Audio API sound synthesis engine.
 * Generates distinct, crisp positive and negative audio feedback
 * with zero external audio files or network dependencies.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Short, pleasant ascending digital reward chime (Key N).
   * Three crisp rising notes (C5 -> E5 -> G5) with soft bell envelope.
   */
  public playPositive(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, start: 0, duration: 0.085, gain: 0.14 }, // C5
      { freq: 659.25, start: 0.055, duration: 0.095, gain: 0.15 }, // E5
      { freq: 783.99, start: 0.11, duration: 0.16, gain: 0.17 }, // G5
    ];

    notes.forEach(({ freq, start, duration, gain }) => {
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const harmonicGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);

      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, now + start);

      noteGain.gain.setValueAtTime(0.0001, now + start);
      noteGain.gain.exponentialRampToValueAtTime(gain, now + start + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

      harmonicGain.gain.setValueAtTime(0.0001, now + start);
      harmonicGain.gain.exponentialRampToValueAtTime(gain * 0.18, now + start + 0.01);
      harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration * 0.7);

      osc.connect(noteGain);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(noteGain);
      noteGain.connect(ctx.destination);

      osc.start(now + start);
      harmonic.start(now + start);
      osc.stop(now + start + duration + 0.02);
      harmonic.stop(now + start + duration + 0.02);
    });
  }

  /**
   * Short, deeper descending warning tone (Key C).
   * Warm filtered descending two-tone signal (A3 -> D3) clearly distinct from positive chime.
   */
  public playNegative(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.22);
    filter.connect(ctx.destination);

    const steps = [
      { startFreq: 246.94, endFreq: 207.65, start: 0, duration: 0.11, gain: 0.18 }, // B3 -> G#3
      { startFreq: 185.0, endFreq: 138.59, start: 0.085, duration: 0.16, gain: 0.2 }, // F#3 -> C#3
    ];

    steps.forEach(({ startFreq, endFreq, start, duration, gain }) => {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const stepGain = ctx.createGain();
      const subGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, now + start);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + start + duration);

      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(startFreq * 0.5, now + start);
      sub.frequency.exponentialRampToValueAtTime(endFreq * 0.5, now + start + duration);

      stepGain.gain.setValueAtTime(0.0001, now + start);
      stepGain.gain.exponentialRampToValueAtTime(gain, now + start + 0.014);
      stepGain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

      subGain.gain.setValueAtTime(0.28, now + start);

      osc.connect(stepGain);
      sub.connect(subGain);
      subGain.connect(stepGain);
      stepGain.connect(filter);

      osc.start(now + start);
      sub.start(now + start);
      osc.stop(now + start + duration + 0.02);
      sub.stop(now + start + duration + 0.02);
    });
  }
}

export const soundEngine = new SoundEngine();
