export type OrderSoundStage = "placed" | "dispatch" | "out" | "delivered" | "cancelled";

export function playOrderSound(stage: OrderSoundStage) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume();

    const playTone = (freq: number, start: number, duration: number, type: OscillatorType = "sine", vol = 0.25) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(vol, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + duration);
    };

    if (stage === "placed") {
      playTone(587.33, 0, 0.18, "sine", 0.28);
      playTone(880.0, 0.16, 0.35, "sine", 0.3);
      if (navigator.vibrate) navigator.vibrate(200);
    } else if (stage === "dispatch") {
      playTone(659.25, 0, 0.14, "triangle", 0.26);
      playTone(659.25, 0.18, 0.22, "triangle", 0.26);
      if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
    } else if (stage === "out") {
      playTone(523.25, 0, 0.12, "triangle", 0.28);
      playTone(659.25, 0.13, 0.12, "triangle", 0.28);
      playTone(783.99, 0.26, 0.35, "triangle", 0.32);
      if (navigator.vibrate) navigator.vibrate([150, 70, 150, 70, 250]);
    } else if (stage === "delivered") {
      playTone(523.25, 0, 0.12, "sine", 0.28);
      playTone(659.25, 0.12, 0.12, "sine", 0.28);
      playTone(783.99, 0.24, 0.12, "sine", 0.28);
      playTone(1046.5, 0.36, 0.45, "sine", 0.34);
      if (navigator.vibrate) navigator.vibrate([200, 100, 400]);
    } else if (stage === "cancelled") {
      playTone(392.0, 0, 0.22, "sawtooth", 0.2);
      playTone(293.66, 0.24, 0.45, "sawtooth", 0.22);
      if (navigator.vibrate) navigator.vibrate([300, 120, 300]);
    }
  } catch {}
}