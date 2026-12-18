import { useState } from "react";
import { motion } from "motion/react";
import Demo from "@/components/Demo"; import { LESSON_DEMO, TRACK_COLOR } from "@/data/demos2"; import Help from "@/components/Help"; import { TRACKS, LINKS } from "@/data/courses"; import { useStore, update } from "@/lib/store"; import { sfx } from "@/lib/sound";
const md = s => s.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
export default function Courses({ arg }) {
  const s = useStore(), track = TRACKS.find(t => t.id === arg) || TRACKS[0], [open, setOpen] = useState(0), color = TRACK_COLOR[track.id] || "#ff7a45";
  const done = t => t.lessons.filter((_, i) => s.done[`c:${t.id}${i}`]).length;
  return (<div className="mx-auto grid max-w-7xl gap-5 p-5 lg:grid-cols-[270px_1fr]">
    <aside className="flex h-fit flex-col gap-2">{TRACKS.map(t => <button key={t.id} aria-current={t === track} onClick={() => { sfx.tap(); setOpen(0); location.hash = "/courses/" + t.id }} className={"card p-4 text-left transition-transform hover:translate-x-1 " + (t === track ? "!border-white/50" : "")}>
      <b>{t.title}</b><span className="block text-xs text-sub">{t.prog} · {t.level} · {done(t)}/{t.lessons.length}</span>
      <span className="mt-2 block h-1 overflow-hidden rounded bg-white/10"><motion.i className="block h-full bg-sage" animate={{ width: done(t) / t.lessons.length * 100 + "%" }} /></span></button>)}</aside>
    <div><h1 className="text-3xl font-bold">{track.title}</h1><p className="text-sub">{track.prog} · {track.level} · {track.lessons.length}강</p>
      {track.lessons.map(([title, goal, steps, check], i) => { const key = `c:${track.id}${i}`, on = open === i; return (<div key={track.id + i} className="card mt-3 overflow-hidden">
        <button aria-expanded={on} onClick={() => { sfx.tap(); setOpen(on ? -1 : i) }} className="flex w-full items-center gap-4 p-3 text-left"><span className={"grid size-8 shrink-0 place-items-center rounded-full border text-sm font-bold " + (s.done[key] ? "border-sage bg-sage text-screen" : "border-line")}>{s.done[key] ? "✓" : i + 1}</span>{LESSON_DEMO[track.id + i] && <span className="hidden w-24 shrink-0 sm:block"><Demo name={LESSON_DEMO[track.id + i]} color={color} still label={false} /></span>}<span><b className="block">{title}</b><span className="text-sm text-sub">{goal}</span></span></button>
        {on && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="overflow-hidden"><div className="grid gap-4 border-t border-line p-4 md:grid-cols-[300px_1fr]">
          {LESSON_DEMO[track.id + i] && <div><Demo name={LESSON_DEMO[track.id + i]} color={color} dur={4600} /><p className="mt-1 text-center text-[11px] text-sub">이 강에서 하게 될 일 · 계속 반복돼요</p></div>}
          <div><ol className="space-y-2">{steps.map((x, k) => <li key={k} className="flex gap-3 text-[15px]"><b className="text-rh">{k + 1}</b><span dangerouslySetInnerHTML={{ __html: md(x) }} /></li>)}</ol>
          <p className="mt-3 rounded-xl bg-sage/10 p-3 text-sm"><b className="text-sage">이게 되면 통과</b> · {check}</p>
          <button className="btn btn-main mt-3" onClick={() => { if (!s.done[key]) update(d => { d.done[key] = 1; d.xp += 30 }); sfx.good(); setOpen(i + 1) }}>해냈어요 +30</button></div></div></motion.div>}
      </div>) })}
      <h2 className="mt-10 text-2xl font-bold">바깥 공식 강좌 · 자료</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{LINKS.map(([n, u, t]) => <a key={u} href={u} target="_blank" rel="noreferrer" className="card flex items-center justify-between p-4 transition-transform hover:-translate-y-0.5"><span className="font-semibold">{n}</span><span className="text-xs text-sub">{t} ↗</span></a>)}</div>
      <Help prog={s.prog} context={"강의실: " + track.title + (track.lessons[open] ? " / " + track.lessons[open][0] : "")} />
    </div></div>);
}
