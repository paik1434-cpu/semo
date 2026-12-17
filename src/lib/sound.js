let ctx;
export let muted = localStorage.getItem("semo-mute") === "1";
export const setMuted = v => { muted = v; localStorage.setItem("semo-mute", v ? "1" : "0") };
function tone(f, t = 0, d = 0.07, type = "sine", g = 0.07) {
  if (muted) return;
  ctx ||= new AudioContext(); if (ctx.state === "suspended") ctx.resume();
  const o = ctx.createOscillator(), a = ctx.createGain(), s = ctx.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); a.gain.setValueAtTime(g, s); a.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(a).connect(ctx.destination); o.start(s); o.stop(s + d);
}
export const sfx = {
  tap: () => tone(420, 0, 0.045, "triangle", 0.05),
  check: n => tone(520 * Math.pow(2, (n % 8) / 12), 0, 0.12),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.16)),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.28, "triangle")),
  bad: () => tone(150, 0, 0.18, "square", 0.04),
};
