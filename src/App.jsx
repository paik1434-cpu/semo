import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Logo from "@/components/Logo"; import Home from "@/pages/Home"; import Learn from "@/pages/Learn"; import Dojo from "@/pages/Dojo"; import Dict from "@/pages/Dict"; import Basics from "@/pages/Basics"; import Connect from "@/pages/Connect";
import Courses from "@/pages/Courses";
import Palette from "@/components/Palette";
import { useStore, rankOf, streak } from "@/lib/store"; import { api } from "@/lib/api"; import { sfx, muted, setMuted } from "@/lib/sound";
import { PROGRAMS } from "@/data/programs";

const NAV = [["home", "홈"], ["learn", "건물 수업"], ["courses", "강의실"], ["basics", "라이노 기초"], ["dojo", "훈련장"], ["dict", "명령 사전"], ["connect", "연결"]];
const read = () => { const [p, a] = location.hash.slice(2).split("/"); return { page: NAV.some(n => n[0] === p) ? p : "home", arg: a } };
export const go = (page, arg) => { sfx.tap(); location.hash = "/" + page + (arg ? "/" + arg : "") };

export default function App() {
  const [route, setRoute] = useState(read), [link, setLink] = useState({}), [mute, setM] = useState(muted), [pal, setPal] = useState(false), s = useStore(), rank = rankOf(s.xp);
  const refresh = () => api("status").then(setLink);
  useEffect(() => { const h = () => { setRoute(read()); scrollTo(0, 0) }; addEventListener("hashchange", h); refresh(); const t = setInterval(() => document.visibilityState === "visible" && refresh(), 6000);
    const k = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPal(v => !v) } };
    const copy = e => { const c = e.target.closest?.("code"); if (c) { navigator.clipboard?.writeText(c.textContent); sfx.tap(); c.animate([{ background: "#8fc7b1", color: "#0c0d10" }, {}], 500) } };
    addEventListener("keydown", k); document.addEventListener("click", copy);
    return () => { removeEventListener("hashchange", h); removeEventListener("keydown", k); document.removeEventListener("click", copy); clearInterval(t) } }, []);
  const Page = { home: Home, learn: Learn, basics: Basics, courses: Courses, dojo: Dojo, dict: Dict, connect: Connect }[route.page];
  return (<div className="min-h-screen flex flex-col">
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line bg-screen px-5 py-2.5">
      <button onClick={() => go("home")} aria-label="홈"><Logo /></button>
      <nav className="flex flex-wrap">{NAV.map(([k, n]) => <button key={k} onClick={() => go(k)} aria-current={route.page === k ? "page" : undefined} className={"relative px-2.5 py-2 text-sm font-semibold transition-colors " + (route.page === k ? "text-text" : "text-sub hover:text-text")}>
        {route.page === k && <motion.i layoutId="nav" className="absolute inset-0 rounded-lg bg-white/10" transition={{ type: "spring", bounce: .25, duration: .45 }} />}<span className="relative">{n}</span></button>)}</nav>
      <span className="flex-1" />
      <button className="btn hidden !py-1.5 text-xs text-sub lg:block" onClick={() => setPal(true)}>검색 <kbd className="ml-2 opacity-70">Ctrl K</kbd></button>
      <button onClick={() => go("connect")} className="hidden items-center gap-3 text-xs text-sub xl:flex" aria-label="연결 상태">
        {Object.entries(PROGRAMS).map(([k, p]) => <span key={k} className="flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: link[k] ? p.color : "#3a3e47", boxShadow: link[k] ? `0 0 10px ${p.color}` : "none" }} />{p.name}<span className="sr-only">{link[k] ? "연결됨" : "연결 안 됨"}</span></span>)}
      </button>
      <div className="hidden w-28 md:block" title={`XP ${s.xp}`}>
        <div className="flex justify-between text-xs"><b>{rank.name}</b><span className="text-sub">{s.xp} XP{streak(s.days) > 1 ? ` · ${streak(s.days)}일째` : ""}</span></div>
        <div className="mt-1 h-1.5 overflow-hidden rounded bg-white/10"><motion.div className="h-full bg-sage" animate={{ width: rank.ratio * 100 + "%" }} transition={{ type: "spring", bounce: .3 }} /></div>
      </div>
      <button className="btn !px-2.5 !py-1.5 text-xs" aria-pressed={!mute} onClick={() => { setMuted(!mute); setM(!mute); sfx.tap() }}>{mute ? "소리 꺼짐" : "소리 켬"}</button>
    </header>
    <AnimatePresence mode="wait">
      <motion.main key={route.page} className="flex-1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .22 }}>
        <Page arg={route.arg} link={link} refresh={refresh} />
      </motion.main>
    </AnimatePresence>
    <Palette open={pal} close={() => setPal(false)} />
  </div>);
}
