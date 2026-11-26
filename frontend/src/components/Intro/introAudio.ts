// Opt-in Web Audio API sci-fi synthesizer for the NEXUS intro.
// Only initializes when explicitly enabled by the visitor.

export class NexusIntroAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;

  start() {
    if (typeof window === 'undefined' || this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.6);
    master.connect(ctx.destination);

    // Subtle deep harmonic drone
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 3.5);
    osc1.connect(master);
    osc1.start();

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(110, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 4.2);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.25, ctx.currentTime);
    osc2.connect(subGain);
    subGain.connect(master);
    osc2.start();

    this.ctx = ctx;
    this.master = master;
    this.osc1 = osc1;
    this.osc2 = osc2;
  }

  triggerPortalSweep() {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.01, this.master.gain.value), now);
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
  }

  dispose() {
    try {
      this.osc1?.stop();
      this.osc2?.stop();
      this.ctx?.close();
    } catch {
      // ignore cleanup errors
    }
    this.ctx = null;
    this.master = null;
    this.osc1 = null;
    this.osc2 = null;
  }
}
