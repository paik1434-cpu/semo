import { useEffect, useId, useState } from "react";
import { DEMOS } from "@/data/demos"; import { DEMOS2 } from "@/data/demos2";
const ALL = { ...DEMOS, ...DEMOS2 };

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
// t(0~1 반복) → 진행도 p: 처음 잠깐 멈춤 → 움직임 → 결과 잠깐 멈춤
const phase = t => t < .1 ? 0 : t < .72 ? ease((t - .1) / .62) : 1;

export default function Demo({ name, color = "#ff7a45", play = true, still = false, dur = 4200, className = "", label = true, seed = 0 }) {
  const uid = useId().replace(/\W/g, ""), fn = ALL[name];
  const [t, setT] = useState(still ? .9 : 0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (still || !play || reduced()) { setT(.9); return }
    let raf, s = performance.now(); const f = now => { setT(((now - s) / dur) % 1); raf = requestAnimationFrame(f) };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [still, play, dur, name, run, seed]);
  if (!fn) return null;
  const p = still ? 1 : phase(t), K = { a: color, ink: "#ece8e1", dim: "rgba(255,255,255,.3)", screen: "#0c0d10", panel: "#14161b", uid: uid + name.length };
  return (
    <div className={"relative overflow-hidden rounded-xl bg-screen " + className} style={{ aspectRatio: "10 / 7" }} onDoubleClick={() => setRun(r => r + 1)}>
      <svg viewBox="0 0 200 140" className="size-full" fill="none" stroke={K.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={name + " 동작 애니메이션"}>
        <defs><pattern id={K.uid + "g"} width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" stroke="rgba(255,255,255,.05)" strokeWidth="1" /></pattern></defs>
        <rect width="200" height="140" fill={`url(#${K.uid}g)`} stroke="none" />
        {fn(p, K)}
      </svg>
      {label && !still && <><span className="absolute left-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-bold" style={{ background: p < .06 ? "rgba(255,255,255,.12)" : p > .94 ? color : "rgba(255,255,255,.06)", color: p > .94 ? "#0c0d10" : "#ece8e1" }}>{p < .06 ? "전" : p > .94 ? "후" : "진행 중"}</span>
        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/5"><span className="block h-full" style={{ width: p * 100 + "%", background: color }} /></span></>}
    </div>
  );
}
