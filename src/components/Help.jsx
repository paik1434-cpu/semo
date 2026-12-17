import { useState } from "react";
import { motion } from "motion/react";
import { api, FAQ } from "@/lib/api"; import { sfx } from "@/lib/sound"; import { PROGRAMS } from "@/data/programs";
export default function Help({ id, step, prog, context }) {
  const [q, setQ] = useState(""), [log, setLog] = useState([]), [busy, setBusy] = useState(false);
  const ask = async () => { const t = q.trim(); if (!t || busy) return; sfx.tap(); setBusy(true); setQ(""); setLog(v => [...v, { me: true, t }]);
    const r = await api("help", { id, step, prog, context, question: t });
    let text = r.msg;
    if (!r.ok) { const w = t.split(/\s+/).filter(x => x.length > 1); const hit = FAQ.filter(f => w.some(x => f.join(" ").toLowerCase().includes(x.toLowerCase()))).slice(0, 3); text += "\n\n비슷한 상황 (라이노 기준):\n" + (hit.length ? hit : FAQ.slice(0, 3)).map(([a, b]) => `• ${a} → ${b.replace(/<[^>]+>/g, "")}`).join("\n") }
    setLog(v => [...v, { t: text }]); setBusy(false); sfx.good() };
  return (<div className="card mt-6 p-3">
    <b className="text-sm">막혔어요? 그대로 적어 주세요</b>
    <div className="mt-2 max-h-80 space-y-2 overflow-auto" aria-live="polite">{log.map((m, i) => <motion.p key={i} initial={{ opacity: 0, y: 10, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={"whitespace-pre-wrap rounded-2xl p-3 text-sm " + (m.me ? "ml-8 bg-white/10" : "mr-2 border border-line")}>{m.t}</motion.p>)}
      {busy && <p className="flex gap-1 p-3" aria-label="답변 작성 중">{[0, 1, 2].map(i => <motion.i key={i} className="size-2 rounded-full bg-sub" animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: .8, delay: i * .12 }} />)}</p>}</div>
    <div className="mt-2 flex gap-2"><textarea aria-label="막힌 상황" rows={2} value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask() } }} placeholder="예: Split을 눌렀는데 아무것도 안 잘려요" className="min-w-0 flex-1 resize-none rounded-xl border border-line bg-screen p-2.5 text-sm" /><button className="btn btn-main" disabled={busy || !q.trim()} onClick={ask}>묻기</button></div>
    <p className="mt-2 text-xs text-sub">적은 내용, 지금 단계, {PROGRAMS[prog].name}의 객체 요약이 이 PC의 Claude Code를 거쳐 Claude로 전송돼요.</p>
  </div>);
}
