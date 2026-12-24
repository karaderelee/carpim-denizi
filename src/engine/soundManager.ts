class SoundManager {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSettings(soundEnabled: boolean, musicEnabled: boolean): void {
    this.soundEnabled = soundEnabled;
    this.musicEnabled = musicEnabled;
    if (musicEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public unlock(): void {
    this.ensureContext();
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusic();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    endFreq?: number
  ): void {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playMenuClick(): void {
    this.playTone(520, 0.07, 'sine', 0.1, 0, 740);
  }

  public playFishCatch(): void {
    // Bubble pop + bright cheerful marimba chime
    this.playTone(440, 0.08, 'sine', 0.11, 0, 880);
    this.playTone(587.33, 0.14, 'triangle', 0.14, 0.04);
    this.playTone(880, 0.22, 'sine', 0.13, 0.1);
  }

  public playScoreGain(): void {
    this.playTone(659.25, 0.1, 'triangle', 0.12, 0);
    this.playTone(783.99, 0.12, 'triangle', 0.12, 0.07);
    this.playTone(1046.5, 0.2, 'sine', 0.14, 0.14);
  }

  public playBonus(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.14, idx * 0.065);
    });
  }

  public playWrong(): void {
    // Soft gentle wobble — not harsh or scary for kids
    this.playTone(280, 0.14, 'triangle', 0.12, 0, 210);
    this.playTone(210, 0.16, 'sine', 0.1, 0.09, 175);
  }

  public playTimeout(): void {
    // Soft descending 2-note reminder
    this.playTone(392, 0.14, 'sine', 0.11, 0);
    this.playTone(293.66, 0.24, 'sine', 0.11, 0.13);
  }

  public playRoundComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.14, idx * 0.09);
    });
  }

  public playWinnerCelebration(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    const delays = [0, 0.08, 0.16, 0.24, 0.36, 0.44, 0.54];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.15, delays[idx]);
    });
  }

  public startMusic(): void {
    if (!this.musicEnabled || typeof window === 'undefined') return;
    if (this.musicTimer !== null) return;

    // Gentle underwater pentatonic kalimba loop
    const melody = [
      261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0,
      440.0, 523.25, 659.25, 523.25, 392.0, 329.63, 293.66, 329.63,
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const freq = melody[this.musicStep % melody.length];
      this.musicStep += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.55);
    }, 560);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundManager = new SoundManager();
