import { useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api"; import { sfx } from "@/lib/sound"; import { PROGRAMS } from "@/data/programs";
const HOW = {
  rhino: ["라이노 8과 RhinoMCP 플러그인이 필요해요.", "‘켜기’를 누르거나, 라이노 명령창에 <code>mcpstart</code> 입력", "초록불이 들어오면 끝"],
  sketchup: ["‘연동 설치’를 한 번 누르기", "스케치업을 껐다가 다시 켜고 빈 템플릿(Meters) 열기", "템플릿에 서 있는 <b>사람 모형은 지우기</b> (크기 검사에 섞여요)"],
  blender: ["‘연동 설치’를 한 번 누르기", "블렌더를 껐다가 다시 켜기", "Object Mode에서 사용하세요"],
};
export default function Connect({ link, refresh }) {
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [from, setFrom] = useState("rhino"), [to, setTo] = useState("blender");
  const act = async (name, body) => { sfx.tap(); setBusy(true); setMsg("처리 중…"); const r = await api(name, body); setMsg(r.msg); setBusy(false); r.ok ? sfx.good() : sfx.bad(); setTimeout(refresh, 1500) };
  const sel = (v, set, label) => <select aria-label={label} value={v} onChange={e => set(e.target.value)} className="rounded-xl border border-line bg-raise px-4 py-2.5 font-bold" style={{ color: PROGRAMS[v].color }}>{Object.entries(PROGRAMS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</select>;
  return (<div className="grid-paper min-h-[calc(100vh-61px)] p-6 lg:px-16">
    <h1 className="text-3xl font-bold">연결 센터</h1><p className="text-sub">연결하면 앱이 정답 모형을 띄워 주고, 내 작업을 검사하고, 프로그램 사이로 옮겨 줘요. 연결은 이 PC 안에서만 동작해요.</p>
    <div className="mt-6 grid gap-4 md:grid-cols-3">{Object.entries(PROGRAMS).map(([k, p], i) => <motion.div key={k} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .1 }} className="card flex flex-col p-6">
      <div className="flex items-center justify-between"><b className="text-2xl" style={{ color: p.color }}>{p.name}</b><motion.i className="size-4 rounded-full" style={{ background: link[k] ? p.color : "#3a3e47" }} animate={link[k] ? { boxShadow: [`0 0 0 0px ${p.color}ff`, `0 0 0 12px ${p.color}00`] } : {}} transition={{ repeat: Infinity, duration: 1.6 }} /></div>
      <p className="mt-1 text-sm">{link[k] ? "연결됨" : link.installed?.[k] === false ? "이 PC에서 설치 위치를 못 찾았어요" : "연결 안 됨"}</p>
      <ol className="mt-4 list-decimal space-y-1.5 pl-4 text-sm text-sub">{HOW[k].map((h, n) => <li key={n} dangerouslySetInnerHTML={{ __html: h }} />)}</ol>
      <div className="mt-auto flex gap-2 pt-5"><button className="btn" disabled={busy} onClick={() => act("launch", { prog: k })}>{p.ko} 켜기</button>{k !== "rhino" && <button className="btn" disabled={busy} onClick={() => act("install", {})}>연동 설치</button>}</div>
    </motion.div>)}</div>
    <div className="card mt-6 p-6"><h2 className="text-xl font-bold">바로 옮기기</h2><p className="text-sm text-sub">선택한 물체(없으면 보이는 전체)를 옮겨요. 곡면은 메시로 바뀌고, 재질·레이어는 옮기지 않아요.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">{sel(from, setFrom, "보내는 프로그램")}<motion.span animate={{ x: busy ? [0, 10, 0] : 0 }} transition={{ repeat: busy ? Infinity : 0, duration: .6 }}>→</motion.span>{sel(to, setTo, "받는 프로그램")}<button className="btn btn-main" disabled={busy || from === to} onClick={() => act("send", { from, to })}>보내기</button></div></div>
    <p aria-live="polite" className="mt-4 whitespace-pre-wrap text-sm">{msg}</p>
  </div>);
}
