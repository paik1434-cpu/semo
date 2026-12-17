import { useEffect, useMemo, useState } from "react";
import { L, BASICS, FAQ } from "@/lib/api"; import { COMMANDS } from "@/data/commands"; import { go } from "@/App";
export default function Palette({ open, close }) {
  const [q, setQ] = useState(""), [i, setI] = useState(0);
  const all = useMemo(() => [
    ...L.map(l => ({ kind: "수업", t: l.title, s: l.idea + " " + l.learn, run: () => go("learn", l.id) })),
    ...BASICS.map((b, n) => ({ kind: "기초", t: b[0], s: b[2], run: () => go("basics", String(n)) })),
    ...COMMANDS.map(c => ({ kind: "명령", t: c[0], s: `Rhino ${c[1]} · SketchUp ${c[2]} · Blender ${c[3]}`, run: () => go("dict", encodeURIComponent(c[0])) })),
    ...FAQ.map(f => ({ kind: "막힘", t: f[0], s: f[1].replace(/<[^>]+>/g, ""), run: () => go("dict", encodeURIComponent(f[0])) })),
  ], []);
  useEffect(() => { setQ(""); setI(0) }, [open]);
  if (!open) return null;
  const hit = all.filter(x => (x.t + x.s).toLowerCase().includes(q.toLowerCase())).slice(0, 9), pick = x => { close(); x?.run() };
  return (<div className="fixed inset-0 z-50 bg-black/70 px-4 pt-[12vh]" onClick={close}>
    <div role="dialog" aria-label="검색" className="card mx-auto max-w-xl overflow-hidden" onClick={e => e.stopPropagation()}>
      <input autoFocus aria-label="검색어" value={q} placeholder="명령, 건물, 막힌 상황 검색…" className="w-full border-b border-line bg-transparent p-4 outline-none"
        onChange={e => { setQ(e.target.value); setI(0) }} onKeyDown={e => { if (e.key === "Escape") close(); if (e.key === "ArrowDown") { e.preventDefault(); setI(v => Math.min(v + 1, hit.length - 1)) } if (e.key === "ArrowUp") { e.preventDefault(); setI(v => Math.max(v - 1, 0)) } if (e.key === "Enter" && !e.nativeEvent.isComposing) pick(hit[i]) }} />
      {hit.map((x, n) => <button key={x.kind + x.t} onMouseEnter={() => setI(n)} onClick={() => pick(x)} className={"flex w-full items-baseline gap-3 px-4 py-2.5 text-left " + (n === i ? "bg-white/10" : "")}><span className="w-8 text-xs text-sub">{x.kind}</span><b className="text-sm">{x.t}</b><span className="truncate text-xs text-sub">{x.s}</span></button>)}
      {!hit.length && <p className="p-4 text-sm text-sub">결과가 없어요. 수업 화면의 ‘막혔어요’에 그대로 적어 물어보세요.</p>}
    </div></div>);
}
