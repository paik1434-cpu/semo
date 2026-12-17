import { motion } from "motion/react";
import { go } from "@/App"; import Help from "@/components/Help"; import { BASICS } from "@/lib/api"; import { useStore, update } from "@/lib/store"; import { sfx } from "@/lib/sound";
const md = s => s.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
const H = ({ t }) => <span dangerouslySetInnerHTML={{ __html: md(t) }} />;
export default function Basics({ arg }) {
  const s = useStore(), i = Math.min(+arg || 0, BASICS.length - 1), b = BASICS[i];
  return (<div className="mx-auto grid max-w-7xl gap-5 p-5 lg:grid-cols-[250px_1fr]">
    <aside className="card h-fit p-2">{BASICS.map((x, k) => <button key={k} aria-current={k === i} onClick={() => go("basics", String(k))} className={"flex w-full gap-2 rounded-lg px-3 py-2 text-left text-sm " + (k === i ? "bg-white/10 font-bold" : "text-sub hover:text-text")}><span className="w-5">{s.done["b" + k] ? "✓" : k + 1}</span>{x[0]}</button>)}</aside>
    <motion.article key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-3xl font-bold">{b[0]}</h1><p className="text-sub">{b[1]}</p><p className="mt-2 flex flex-wrap gap-1.5">{b[2].split(" · ").map(c => <code key={c}>{c}</code>)}</p>
      <img src={`/img/e${String(b[7]).padStart(2, "0")}.png`} alt={b[0] + " 예제 완성 모습"} className="mt-4 max-h-[46vh] w-full rounded-2xl bg-[#9ca3ab] object-contain" />
      <ol className="mt-4 space-y-2">{b[3].map((x, k) => <li key={k} className="card flex gap-3 p-3"><b className="text-rh">{k + 1}</b><H t={x} /></li>)}</ol>
      <p className="mt-3 rounded-xl bg-rh/10 p-3 text-sm"><b className="text-rh">주의</b> <H t={b[4]} /></p>
      <p className="mt-2 rounded-xl bg-sage/10 p-3 text-sm"><b className="text-sage">어디에 쓰나</b> <H t={b[5]} /><br /><b>도전</b> <H t={b[6]} /></p>
      <button className="btn btn-main mt-4" onClick={() => { if (!s.done["b" + i]) update(d => { d.done["b" + i] = 1; d.xp += 25 }); sfx.good(); if (i < BASICS.length - 1) go("basics", String(i + 1)) }}>연습 완료 +25</button>
      <Help prog="rhino" context={"라이노 기초: " + b[0] + " / " + b[3].join(" / ")} />
    </motion.article></div>);
}
