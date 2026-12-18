import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import { useStore, update } from "@/lib/store"; import { sfx } from "@/lib/sound"; import { PROGRAMS } from "@/data/programs"; import { COMMANDS } from "@/data/commands";
import { WHAT } from "@/data/demos"; import Demo from "@/components/Demo";

const COL = { rhino: 1, sketchup: 2, blender: 3 };
const CATS = ["전체", "그리기", "입체", "편집", "변형", "측정", "화면", "관리", "자동화", "출력"];
const norm = v => v.toLowerCase().replace(/\(.*?\)/g, "").replace(/[\s>+,.'/-]/g, "");

export default function Dojo() {
  const [tab, setTab] = useState("learn");
  return (<div className="grid-paper min-h-[calc(100vh-61px)] p-5"><div className="mx-auto max-w-6xl">
    <div className="mx-auto mb-5 flex w-fit rounded-xl bg-raise p-1">{[["learn", "① 보고 배우기"], ["quiz", "② 보고 맞히기 · 60초"]].map(([k, n]) => <button key={k} aria-pressed={tab === k} onClick={() => { sfx.tap(); setTab(k) }} className="rounded-lg px-5 py-2 text-sm font-bold" style={tab === k ? { background: "#f1ede7", color: "#14161b" } : {}}>{n}</button>)}</div>
    {tab === "learn" ? <Learn goQuiz={() => setTab("quiz")} /> : <Quiz />}
  </div></div>);
}

function ProgTabs({ disabled }) {
  const s = useStore();
  return <div className="mx-auto mb-5 flex w-fit rounded-xl bg-raise p-1">{Object.entries(PROGRAMS).map(([k, p]) => <button key={k} disabled={disabled} aria-pressed={k === s.prog} onClick={() => { sfx.tap(); update(d => { d.prog = k }) }} className="rounded-lg px-4 py-1.5 text-sm font-bold" style={k === s.prog ? { background: p.color, color: "#0c0d10" } : {}}>{p.name}</button>)}</div>;
}

function Learn({ goQuiz }) {
  const s = useStore(), prog = s.prog, P = PROGRAMS[prog], col = COL[prog];
  const [cat, setCat] = useState("전체"), [sel, setSel] = useState(COMMANDS[0][0]), [hover, setHover] = useState(null);
  const list = COMMANDS.filter(c => cat === "전체" || c[4] === cat), cur = COMMANDS.find(c => c[0] === sel) || COMMANDS[0];
  const seen = s.seen || {}, nSeen = COMMANDS.filter(c => seen[c[0]]).length;
  const pick = c => { sfx.tap(); setSel(c[0]); if (!seen[c[0]]) update(d => { d.seen = d.seen || {}; d.seen[c[0]] = 1; d.xp += 2 }) };
  useEffect(() => { if (!seen[sel]) update(d => { d.seen = d.seen || {}; d.seen[sel] = 1; d.xp += 2 }) }, []);
  return (<>
    <ProgTabs />
    <p className="mb-4 text-center text-sm text-sub">카드를 누르면 <b className="text-text">무슨 일이 일어나는지</b> 움직임으로 보여줘요. 본 명령 <b style={{ color: P.color }}>{nSeen}</b> / {COMMANDS.length}</p>
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
      <div className="order-2 lg:order-1">
        <div className="mb-3 flex flex-wrap gap-1.5">{CATS.map(c => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className="rounded-full border border-line px-3 py-1 text-xs font-bold" style={cat === c ? { background: P.color, color: "#0c0d10", borderColor: P.color } : { color: "#9a9ea8" }}>{c}</button>)}</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {list.map(c => <button key={c[0]} onClick={() => pick(c)} onMouseEnter={() => setHover(c[0])} onMouseLeave={() => setHover(null)} onFocus={() => setHover(c[0])} onBlur={() => setHover(null)} aria-pressed={sel === c[0]} className="card overflow-hidden p-1.5 text-left transition-transform hover:-translate-y-0.5" style={sel === c[0] ? { borderColor: P.color, boxShadow: `0 0 0 1px ${P.color}` } : {}}>
            <Demo name={c[0]} color={P.color} still={hover !== c[0]} play label={false} dur={3600} />
            <div className="flex items-center justify-between px-1.5 pb-1 pt-1.5"><b className="text-sm">{c[0]}</b>{seen[c[0]] && <span className="text-xs" style={{ color: P.color }}>✓</span>}</div>
          </button>)}
        </div>
      </div>
      <aside className="order-1 lg:order-2"><div className="card sticky top-20 p-4">
        <AnimatePresence mode="wait"><motion.div key={cur[0] + prog} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
          <Demo name={cur[0]} color={P.color} dur={4200} />
          <p className="mt-1 text-center text-[11px] text-sub">계속 반복돼요 · 더블클릭하면 처음부터</p>
          <h2 className="mt-3 text-2xl font-extrabold">{cur[0]} <span className="text-sm font-semibold text-sub">{cur[4]}</span></h2>
          <p className="mt-1.5 leading-relaxed">{WHAT[cur[0]]}</p>
          <div className="mt-4 space-y-1.5">{Object.entries(PROGRAMS).map(([k, p]) => { const v = cur[COL[k]], no = v.includes("확장 필요"); return <div key={k} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm" style={{ background: k === prog ? p.color + "26" : "rgba(255,255,255,.04)", border: k === prog ? `1px solid ${p.color}` : "1px solid transparent" }}><b className="w-20 shrink-0" style={{ color: p.color }}>{p.name}</b>{no ? <span className="text-sub">기본 기능 아님 (확장)</span> : <code className="!cursor-text">{v}</code>}</div> })}</div>
          <button className="btn btn-main mt-4 w-full" onClick={goQuiz}>이제 맞혀보기 →</button>
        </motion.div></AnimatePresence>
      </div></aside>
    </div>
  </>);
}

function Quiz() {
  const s = useStore(), prog = s.prog, P = PROGRAMS[prog], col = COL[prog], typing = prog === "rhino";
  const [mode, setMode] = useState("idle"), [time, setTime] = useState(60), [score, setScore] = useState(0), [combo, setCombo] = useState(0), [cur, setCur] = useState(null), [opts, setOpts] = useState([]), [val, setVal] = useState(""), [wrong, setWrong] = useState(null), [ok, setOk] = useState(null);
  const lock = useRef(false), input = useRef(null);
  const pool = COMMANDS.filter(c => !c[col].includes("확장 필요"));
  const next = prev => { const weighted = pool.flatMap(c => Array(1 + Math.min(4, s.miss[prog + c[0]] || 0)).fill(c)).filter(c => c !== prev); const c = weighted[Math.random() * weighted.length | 0]; setCur(c); setVal(""); setWrong(null);
    const rest = [...new Set(pool.filter(x => x[col] !== c[col]).map(x => x[col]))].sort(() => Math.random() - .5).slice(0, 3); setOpts([...rest, c[col]].sort(() => Math.random() - .5)) };
  const start = () => { sfx.good(); setScore(0); setCombo(0); setTime(60); setMode("play"); setOk(null); next() };
  useEffect(() => { if (mode !== "play") return; const t = setInterval(() => setTime(v => v - 1), 1000); return () => clearInterval(t) }, [mode]);
  useEffect(() => { if (mode === "play" && time <= 0) { setMode("end"); const record = score > s.best; update(d => { d.xp += score * 3; d.best = Math.max(d.best, score) }); sfx.win(); if (record) confetti({ particleCount: 120, spread: 80, disableForReducedMotion: true }) } }, [time, mode]);
  const answer = text => { if (lock.current || !text) return;
    if (norm(text) === norm(cur[col])) { sfx.check(combo); setScore(score + 1 + Math.floor(combo / 5)); setCombo(combo + 1); setOk(cur[0]); update(d => { const k = prog + cur[0]; if (d.miss[k]) d.miss[k]-- }); next(cur) }
    else { sfx.bad(); setCombo(0); setWrong(text); update(d => { const k = prog + cur[0]; d.miss[k] = (d.miss[k] || 0) + 1 }); lock.current = true; setTimeout(() => { lock.current = false; next(cur); setTimeout(() => input.current?.focus()) }, 1900) } };
  return (<>
    <ProgTabs disabled={mode === "play"} />
    <div className="mx-auto w-full max-w-xl text-center">
    {mode !== "play" ? <motion.div initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card p-10">
      {mode === "end" ? <><p className="text-sub">이번 점수</p><p className="text-7xl font-black">{score}</p></> : <h1 className="text-3xl font-bold">움직임을 보고 명령어 맞히기</h1>}
      <p className="mt-3 text-sub">화면에 <b className="text-text">동작 애니메이션</b>이 나와요. 무슨 일이 일어나는지 보고 {typing ? "라이노 명령어를 직접 치세요." : "맞는 도구를 고르세요 (숫자키 1~4)."}<br />연속 5개마다 점수가 커지고, 틀린 것은 더 자주 나와요. 최고 {s.best}점.</p>
      <p className="mt-2 text-xs text-sub">처음이라면 ‘① 보고 배우기’를 먼저 보고 오세요.</p>
      <button autoFocus className="btn btn-main mt-6 !px-10 !py-3" onClick={start}>{mode === "end" ? "다시" : "시작"}</button></motion.div>
    : <div className="card p-6" onKeyDown={e => { if (!typing && "1234".includes(e.key)) answer(opts[+e.key - 1]) }}>
      <div className="h-2 overflow-hidden rounded bg-white/10"><div className="h-full transition-[width] duration-1000 ease-linear" style={{ width: time / 60 * 100 + "%", background: time <= 10 ? "#ff5a4a" : P.color }} /></div>
      <div className="mt-3 flex justify-between text-sm"><span>{time}초</span><motion.b key={combo} initial={{ scale: 1.6 }} animate={{ scale: 1 }}>{combo > 1 ? `${combo} 연속!` : ""}</motion.b><span>점수 {score}</span></div>
      <AnimatePresence mode="popLayout"><motion.div key={cur[0]} initial={{ y: 24, opacity: 0 }} animate={wrong ? { x: [0, -12, 12, -6, 6, 0], y: 0, opacity: 1 } : { y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} className="my-4">
        <Demo name={cur[0]} color={P.color} dur={2600} label={false} className="mx-auto max-w-sm" />
        <p className="mt-3 text-3xl font-extrabold">{cur[0]}</p>
        <p className="mx-auto mt-1 max-w-sm text-xs text-sub">{WHAT[cur[0]]}</p>
      </motion.div></AnimatePresence>
      {typing ? <form onSubmit={e => { e.preventDefault(); answer(val.trim()) }}><input ref={input} autoFocus aria-label="명령어" value={val} readOnly={!!wrong} onChange={e => setVal(e.target.value)} spellCheck={false} autoComplete="off" placeholder="Command:" className="w-full rounded-xl border-2 border-line bg-screen p-3 text-center font-mono text-xl" /></form>
        : <div className="grid grid-cols-2 gap-2">{opts.map((o, i) => <button key={cur[0] + o} autoFocus={!i} className="btn !py-4 text-sm" onClick={() => answer(o)}><span className="mr-2 text-sub">{i + 1}</span>{o}</button>)}</div>}
      <p className="mt-3 h-6 text-sm text-sage" aria-live="assertive">{wrong !== null && `정답: ${cur[col]}`}</p>
      <button className="mt-2 text-xs text-sub underline" onClick={() => setMode("idle")}>그만하기</button></div>}
  </div></>);
}
