import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Help from "@/components/Help"; import { FAQ } from "@/lib/api"; import { useStore } from "@/lib/store"; import { COMMANDS } from "@/data/commands"; import { PROGRAMS } from "@/data/programs";
export default function Dict({ arg }) {
  const [q, setQ] = useState(""), [cat, setCat] = useState("전체"), s = useStore();
  useEffect(() => { setQ(arg ? decodeURIComponent(arg) : "") }, [arg]);
  const cats = ["전체", ...new Set(COMMANDS.map(c => c[4]))], m = a => a.join(" ").toLowerCase().includes(q.toLowerCase());
  const list = COMMANDS.filter(c => (cat === "전체" || c[4] === cat) && m(c)), faq = FAQ.filter(m);
  return (<div className="mx-auto max-w-5xl p-6">
    <h1 className="text-3xl font-bold">명령 사전</h1><p className="text-sub">같은 일을 세 프로그램에서 어떻게 하는지 나란히 봐요. 누르면 복사돼요.</p>
    <input aria-label="검색" value={q} onChange={e => setQ(e.target.value)} placeholder="검색: 합치기, Split, 배열…" className="card mt-4 w-full p-3.5" />
    <div className="mt-3 flex flex-wrap gap-1.5">{cats.map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)} className={"btn !py-1.5 text-sm " + (c === cat ? "btn-main" : "")}>{c}</button>)}</div>
    <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-sm"><thead><tr className="text-left"><th className="p-2 text-sub">하고 싶은 일</th>{Object.values(PROGRAMS).map(p => <th key={p.name} className="p-2" style={{ color: p.color }}>{p.name}</th>)}</tr></thead>
      <tbody>{list.map((c, i) => <motion.tr key={c[0]} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * .015, .3) }} className="border-t border-line hover:bg-white/5"><td className="p-2 font-semibold">{c[0]}</td>{[1, 2, 3].map(k => <td key={k} className="p-2"><code>{c[k]}</code></td>)}</motion.tr>)}</tbody></table>
      {!list.length && <p className="p-4 text-sub">맞는 명령이 없어요. 아래에서 물어보세요.</p>}</div>
    <h2 className="mt-10 text-2xl font-bold">자주 막히는 상황 <span className="text-sm font-normal text-sub">(라이노 기준)</span></h2>
    {faq.map(f => <details key={f[0]} className="card mt-2 p-4"><summary className="cursor-pointer font-semibold">{f[0]}</summary><p className="mt-2 text-sm" dangerouslySetInnerHTML={{ __html: f[1] }} /></details>)}
    <Help prog={s.prog} context="명령 사전 화면에서 자유 질문" />
  </div>);
}
