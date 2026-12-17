import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import { useStore, update } from "@/lib/store"; import { sfx } from "@/lib/sound"; import { PROGRAMS } from "@/data/programs"; import { COMMANDS } from "@/data/commands";

const COL = { rhino: 1, sketchup: 2, blender: 3 };
const norm = v => v.toLowerCase().replace(/\(.*?\)/g, "").replace(/[\s>+,.'/-]/g, "");
export default function Dojo() {
  const s = useStore(), prog = s.prog, P = PROGRAMS[prog], col = COL[prog], typing = prog === "rhino";
  const [mode, setMode] = useState("idle"), [time, setTime] = useState(60), [score, setScore] = useState(0), [combo, setCombo] = useState(0), [cur, setCur] = useState(null), [opts, setOpts] = useState([]), [val, setVal] = useState(""), [wrong, setWrong] = useState(null);
  const lock = useRef(false), input = useRef(null);
  const pool = COMMANDS.filter(c => !c[col].includes("확장 필요"));
  const next = prev => { const weighted = pool.flatMap(c => Array(1 + Math.min(4, s.miss[prog + c[0]] || 0)).fill(c)).filter(c => c !== prev); const c = weighted[Math.random() * weighted.length | 0]; setCur(c); setVal(""); setWrong(null);
    const rest = [...new Set(pool.filter(x => x[col] !== c[col]).map(x => x[col]))].sort(() => Math.random() - .5).slice(0, 3); setOpts([...rest, c[col]].sort(() => Math.random() - .5)) };
  const start = () => { sfx.good(); setScore(0); setCombo(0); setTime(60); setMode("play"); next() };
  useEffect(() => { if (mode !== "play") return; const t = setInterval(() => setTime(v => v - 1), 1000); return () => clearInterval(t) }, [mode]);
  useEffect(() => { if (mode === "play" && time <= 0) { setMode("end"); const record = score > s.best; update(d => { d.xp += score * 3; d.best = Math.max(d.best, score) }); sfx.win(); if (record) confetti({ particleCount: 120, spread: 80, disableForReducedMotion: true }) } }, [time, mode]);
  const answer = text => { if (lock.current || !text) return;
    if (norm(text) === norm(cur[col])) { sfx.check(combo); setScore(score + 1 + Math.floor(combo / 5)); setCombo(combo + 1); update(d => { const k = prog + cur[0]; if (d.miss[k]) d.miss[k]-- }); next(cur) }
    else { sfx.bad(); setCombo(0); setWrong(text); update(d => { const k = prog + cur[0]; d.miss[k] = (d.miss[k] || 0) + 1 }); lock.current = true; setTimeout(() => { lock.current = false; next(cur); setTimeout(() => input.current?.focus()) }, 1600) } };
  return (<div className="grid-paper grid min-h-[calc(100vh-61px)] place-items-center p-5"><div className="w-full max-w-xl text-center">
    <div className="mx-auto mb-6 flex w-fit rounded-xl bg-raise p-1">{Object.entries(PROGRAMS).map(([k, p]) => <button key={k} disabled={mode === "play"} aria-pressed={k === prog} onClick={() => { sfx.tap(); update(d => { d.prog = k }) }} className="rounded-lg px-4 py-1.5 text-sm font-bold" style={k === prog ? { background: p.color, color: "#0c0d10" } : {}}>{p.name}</button>)}</div>
    {mode !== "play" ? <motion.div initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card p-10">
      {mode === "end" ? <><p className="text-sub">이번 점수</p><p className="text-7xl font-black">{score}</p></> : <h1 className="text-3xl font-bold">60초 명령어 훈련</h1>}
      <p className="mt-3 text-sub">{typing ? "하고 싶은 일이 나오면 라이노 명령어를 직접 치세요." : "하고 싶은 일에 맞는 도구를 고르세요 (숫자키 1~4)."}<br />연속 5개마다 점수가 커지고, 틀린 것은 더 자주 나와요. 최고 {s.best}점.</p>
      <button autoFocus className="btn btn-main mt-6 !px-10 !py-3" onClick={start}>{mode === "end" ? "다시" : "시작"}</button></motion.div>
    : <div className="card p-7" onKeyDown={e => { if (!typing && "1234".includes(e.key)) answer(opts[+e.key - 1]) }}>
      <div className="h-2 overflow-hidden rounded bg-white/10"><div className="h-full transition-[width] duration-1000 ease-linear" style={{ width: time / 60 * 100 + "%", background: time <= 10 ? "#ff5a4a" : P.color }} /></div>
      <div className="mt-3 flex justify-between text-sm"><span>{time}초</span><motion.b key={combo} initial={{ scale: 1.6 }} animate={{ scale: 1 }}>{combo > 1 ? `${combo} 연속!` : ""}</motion.b><span>점수 {score}</span></div>
      <AnimatePresence mode="popLayout"><motion.p key={cur[0]} initial={{ y: 30, opacity: 0 }} animate={wrong ? { x: [0, -12, 12, -6, 6, 0], y: 0, opacity: 1 } : { y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} className="my-8 text-4xl font-extrabold">{cur[0]}</motion.p></AnimatePresence>
      {typing ? <form onSubmit={e => { e.preventDefault(); answer(val.trim()) }}><input ref={input} autoFocus aria-label="명령어" value={val} readOnly={!!wrong} onChange={e => setVal(e.target.value)} spellCheck={false} autoComplete="off" placeholder="Command:" className="w-full rounded-xl border-2 border-line bg-screen p-3 text-center font-mono text-xl" /></form>
        : <div className="grid grid-cols-2 gap-2">{opts.map((o, i) => <button key={cur[0] + o} autoFocus={!i} className="btn !py-4 text-sm" onClick={() => answer(o)}><span className="mr-2 text-sub">{i + 1}</span>{o}</button>)}</div>}
      <p className="mt-3 h-6 text-sm text-sage" aria-live="assertive">{wrong !== null && `정답: ${cur[col]}`}</p>
      <button className="mt-2 text-xs text-sub underline" onClick={() => setMode("idle")}>그만하기</button></div>}
  </div></div>);
}
