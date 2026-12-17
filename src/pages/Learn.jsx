import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import { go } from "@/App"; import Viewer from "@/components/Viewer"; import Help from "@/components/Help";
import { L, api, stars } from "@/lib/api"; import { useStore, update } from "@/lib/store"; import { sfx } from "@/lib/sound";
import { PROGRAMS, ALT } from "@/data/programs"; import { MISSIONS } from "@/data/commands"; import photos from "@/photos.json";

const md = s => s.replace(/`([^`]+)`/g, "<code>$1</code>");
export default function Learn({ arg, link }) {
  const s = useStore(), l = L.find(x => x.id === arg) || L[0], li = L.indexOf(l), prog = s.prog, P = PROGRAMS[prog];
  const steps = prog === "rhino" ? l.steps.map((x, i) => ({ ...x, g: i })) : ALT[l.id]?.[prog] || l.steps.map((x, i) => ({ ...x, g: i, do: prog === "sketchup" ? x.sk : x.bl }));
  const [find, setFind] = useState("");
  const missions = l.missions || MISSIONS[l.id];
  const key = i => (prog === "rhino" ? l.id + i : `${prog}:${l.id}${i}`);
  const first = Math.max(0, steps.findIndex((_, i) => !s.done[key(i)]));
  const [si, setSi] = useState(first), [ticks, setTicks] = useState({}), [msg, setMsg] = useState(null), [busy, setBusy] = useState(""), [play, setPlay] = useState(0), [auto, setAuto] = useState(false), [pic, setPic] = useState(false), [to, setTo] = useState("blender");
  useEffect(() => { setSi(first); setPic(false) }, [l.id, prog]);
  useEffect(() => { setTicks({}); setMsg(null) }, [l.id, prog, si]);
  const i = Math.min(si, steps.length - 1), step = steps[i];
  const others = Object.keys(PROGRAMS).filter(k => k !== prog), target = others.includes(to) ? to : others[0];
  useEffect(() => { const h = e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === "ArrowRight" && i < steps.length - 1) setSi(i + 1); if (e.key === "ArrowLeft" && i > 0) setSi(i - 1) }; addEventListener("keydown", h); return () => removeEventListener("keydown", h) }, [i, steps.length]);

  const run = async (name, extra, wait) => { sfx.tap(); setBusy(name); setMsg({ text: wait }); const r = await api(name, { id: l.id, step: step.g, prog, ...extra }); setBusy(""); setMsg({ ok: r.ok, text: r.msg }); r.ok ? sfx.good() : sfx.bad(); return r };
  const check = async () => { const r = await run("check", {}, "검사하는 중…"); if (r.ok && !s.checks[key(i)]) update(d => { d.checks[key(i)] = 1; d.xp += 30 }) };
  const tick = k => { const v = !ticks[k]; setTicks({ ...ticks, [k]: v }); if (v) sfx.check(k) };
  const finish = () => {
    if (!s.done[key(i)]) update(d => { d.done[key(i)] = 1; d.xp += 20 });
    if (i < steps.length - 1) { sfx.good(); setSi(i + 1) }
    else { sfx.win(); confetti({ particleCount: 160, spread: 90, origin: { y: .7 }, colors: ["#ff7a45", "#59a9ff", "#ffc14d"], disableForReducedMotion: true }); setMsg({ ok: true, text: "완성! 아래 퀴즈와 실무 미션에 도전하거나, 다른 프로그램으로 같은 건물을 만들어 보세요." }) }
  };
  return (<div className="grid lg:h-[calc(100vh-61px)] lg:grid-cols-[210px_minmax(0,1.3fr)_minmax(360px,1fr)]">
    <aside className="flex gap-2 overflow-auto border-line p-2 lg:flex-col lg:border-r"><input aria-label="건물 검색" value={find} onChange={e => setFind(e.target.value)} placeholder="건물·건축가 검색" className="w-40 shrink-0 rounded-xl border border-line bg-panel px-3 py-2 text-sm lg:w-full" />{L.filter(x => (x.title + x.by).toLowerCase().includes(find.toLowerCase())).map(x => <button key={x.id} onClick={() => go("learn", x.id)} aria-current={x.id === l.id} className={"relative flex shrink-0 items-center gap-2 rounded-xl p-2 text-left " + (x.id === l.id ? "" : "opacity-60 hover:opacity-100")}>
      {x.id === l.id && <motion.i layoutId="lesson" className="absolute inset-0 rounded-xl bg-white/10" />}<img src={`./render/${x.id}.png`} alt="" className="relative size-12" /><span className="relative text-sm font-semibold leading-tight">{x.title}<small className="block font-normal text-sub">{stars(x.lv)}</small></span></button>)}</aside>

    <div className="grid-paper relative flex h-[52vh] min-h-0 flex-col lg:h-auto">
      {pic ? <img src={`./photo/${l.id}.jpg`} alt={l.title} className="min-h-0 flex-1 object-contain" /> : <Viewer id={l.id} step={step.g} color={P.color} auto={auto} play={play} className="flex-1" />}
      <div className="flex flex-wrap items-center gap-2 p-3 text-xs">
        <button className="btn !py-1.5" onClick={() => { sfx.tap(); setPic(false); setPlay(play + 1) }}>▶ 만드는 과정 재생</button>
        <button className="btn !py-1.5" aria-pressed={auto} onClick={() => { sfx.tap(); setAuto(!auto) }}>{auto ? "회전 멈춤" : "자동 회전"}</button>
        {photos[l.id] && <button className="btn !py-1.5" onClick={() => { sfx.tap(); setPic(!pic) }}>{pic ? "3D 보기" : "실제 사진"}</button>}
        <span className="flex-1" /><span className="text-sub">{pic ? `© ${photos[l.id].author} · ${photos[l.id].license}` : "드래그 회전 · 휠 확대 · 색 = 이번 단계"}</span>
      </div>
    </div>

    <section className="overflow-auto border-line p-5 lg:border-l">
      <h1 className="text-2xl font-bold">{l.title}</h1><p className="text-sm text-sub">{l.by} · {l.learn}</p>
      <div role="tablist" aria-label="프로그램" className="mt-4 grid grid-cols-3 rounded-xl bg-raise p-1">{Object.entries(PROGRAMS).map(([k, p]) => <button key={k} role="tab" aria-selected={prog === k} onClick={() => { sfx.tap(); update(d => { d.prog = k }) }} className={"relative rounded-lg py-2 text-sm font-bold " + (prog === k ? "text-screen" : "text-sub")}>
        {prog === k && <motion.i layoutId="prog" className="absolute inset-0 rounded-lg" style={{ background: p.color }} transition={{ type: "spring", bounce: .3, duration: .5 }} />}<span className="relative">{p.name}</span></button>)}</div>
      <div className="mt-4 flex gap-1.5">{steps.map((x, k) => <button key={k} aria-label={`${k + 1}단계 ${x.t}`} onClick={() => { sfx.tap(); setSi(k) }} className="h-2.5 flex-1 rounded-full transition-all hover:scale-y-150" style={{ background: k === i ? P.color : s.done[key(k)] ? "#8fc7b1" : "#2b2f38" }} />)}</div>
      <AnimatePresence mode="wait"><motion.div key={prog + l.id + i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .2 }}>
        <h2 className="mt-4 text-lg font-bold"><span className="text-sub">{i + 1}/{steps.length}</span> {step.t}</h2>
        <ul className="mt-3 space-y-2">{step.do.map((t, k) => <motion.li key={k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * .06 }} className={"flex gap-3 rounded-xl border p-3 text-[15px] " + (ticks[k] ? "border-sage/60 bg-sage/10" : "border-line bg-panel")}>
          <button aria-pressed={!!ticks[k]} aria-label={`${k + 1}번 완료`} onClick={() => tick(k)} className={"grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold transition-transform active:scale-75 " + (ticks[k] ? "border-sage bg-sage text-screen" : "border-line")}>{ticks[k] ? "✓" : k + 1}</button><span dangerouslySetInnerHTML={{ __html: md(t) }} /></motion.li>)}</ul>
        <p className="mt-3 rounded-xl bg-sage/10 p-3 text-sm"><b className="text-sage">이게 보이면 성공</b><br /><span dangerouslySetInnerHTML={{ __html: md(step.see) }} /></p>
        {step.stuck && <details className="mt-2 rounded-xl bg-rh/10 p-3 text-sm"><summary className="cursor-pointer font-bold text-rh">안 될 때</summary><p className="mt-1" dangerouslySetInnerHTML={{ __html: md(step.stuck) }} /></details>}
      </motion.div></AnimatePresence>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <button className="btn" disabled={!!busy} onClick={() => run("show", {}, `${P.name}에 그리는 중…`)}>{P.name}에 정답 보여주기</button>
        <button className="btn" disabled={!!busy} onClick={check}>내 작업 검사 +30</button>
        <button className="btn" disabled={!!busy} onClick={() => run("clear", {}, "지우는 중…")}>가이드 지우기</button>
        {l.script && prog === "rhino" && <button className="btn" disabled={!!busy} onClick={() => run("run", {}, "실행 중… 몇 분 걸릴 수 있어요")}>완성 스크립트 실행</button>}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-line p-3 text-sm"><b>{P.name} 작업을</b>
        <select aria-label="보낼 프로그램" value={target} onChange={e => setTo(e.target.value)} className="rounded-lg border border-line bg-raise px-2 py-1.5">{others.map(k => <option key={k} value={k}>{PROGRAMS[k].name}</option>)}</select>
        <button className="btn !py-1.5" disabled={!!busy} onClick={() => run("send", { from: prog, to: target }, "옮기는 중…")}>로 보내기 →</button>
        {!link[prog] && <button className="text-xs text-sub underline" onClick={() => go("connect")}>{P.name} 연결이 필요해요</button>}</div>
      {msg && <p aria-live="polite" className={"mt-2 whitespace-pre-wrap rounded-xl border p-3 text-sm " + (msg.ok === false ? "border-rh/50" : msg.ok ? "border-sage/50" : "border-line")}>{msg.text}</p>}
      <div className="mt-4 flex justify-between gap-2"><button className="btn" disabled={!i} onClick={() => { sfx.tap(); setSi(i - 1) }}>← 이전</button><button className="btn btn-main" onClick={finish}>{i === steps.length - 1 ? "이 건물 완성" : "완료하고 다음 →"} +20</button></div>

      <Help id={l.id} step={step.g} prog={prog} context={`${step.t} / ${step.do.join(" / ")} / 성공: ${step.see}`.replace(/<[^>]+>|`/g, "")} />

      <h3 className="mt-8 font-bold">퀴즈 <span className="text-sm font-normal text-sub">+40</span></h3>
      {l.quiz.map((q, n) => <Quiz key={l.id + n} q={q} id={l.id + n} rot={n + li} />)}
      <h3 className="mt-8 font-bold">실무 미션 <span className="text-sm font-normal text-sub">직접 해내면 체크 · +100</span></h3>
      {missions.map((m, n) => { const k = "m:" + l.id + n; return <button key={k} aria-pressed={!!s.done[k]} onClick={() => { s.done[k] ? sfx.tap() : sfx.win(); update(d => { if (d.done[k]) { delete d.done[k]; d.xp -= 100 } else { d.done[k] = 1; d.xp += 100 } }) }} className={"mt-2 flex w-full gap-3 rounded-xl border p-3 text-left text-sm " + (s.done[k] ? "border-sage/60 bg-sage/10" : "border-line")}><b>{s.done[k] ? "✓" : "○"}</b>{m}</button> })}
      <h3 className="mt-8 font-bold">실제 건물 정보와 가정</h3>
      <table className="mt-2 w-full text-sm"><tbody>{l.facts.map(f => <tr key={f[0]} className="border-b border-line align-top"><td className="w-2/5 py-2 pr-2 text-sub">{f[0]}</td><td className="py-2 [&_a]:underline" dangerouslySetInnerHTML={{ __html: f[1] }} /></tr>)}</tbody></table>
    </section>
  </div>);
}
function Quiz({ q, id, rot }) {
  const s = useStore(), [pick, setPick] = useState(null);
  const order = q[1].map((c, j) => ({ c, j })).sort((a, b) => ((a.j + rot) % q[1].length) - ((b.j + rot) % q[1].length));
  return (<div className="mt-3"><p className="text-sm font-semibold">{q[0]}</p>{order.map(o => <motion.button key={o.j} animate={pick === o.j && o.j !== q[2] ? { x: [0, -8, 8, -4, 4, 0] } : {}} onClick={() => { setPick(o.j); if (o.j === q[2]) { sfx.good(); if (!s.quiz[id]) update(d => { d.quiz[id] = 1; d.xp += 40 }) } else sfx.bad() }}
    className={"mt-1.5 block w-full rounded-xl border px-3 py-2 text-left text-sm " + (pick === o.j ? (o.j === q[2] ? "border-sage bg-sage/15" : "border-rh bg-rh/15") : "border-line hover:bg-white/5")}>{o.c}{pick === o.j ? (o.j === q[2] ? " — 정답" : " — 다시") : ""}</motion.button>)}</div>);
}
