import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { go } from "@/App"; import Viewer from "@/components/Viewer";
import { L, stars } from "@/lib/api"; import { useStore, RANKS } from "@/lib/store";
import { PROGRAMS } from "@/data/programs"; import { COMMANDS, PATH, MISSIONS } from "@/data/commands"; import photos from "@/photos.json";
import { MagicCard } from "@/ui/magic-card"; import { BorderBeam } from "@/ui/border-beam"; import { NumberTicker } from "@/ui/number-ticker"; import { BlurFade } from "@/ui/blur-fade";
import { Marquee } from "@/ui/marquee"; import { Tilt } from "@/ui/tilt"; import { Magnetic } from "@/ui/magnetic"; import { Spotlight } from "@/ui/spotlight";

export default function Home({ link }) {
  const s = useStore(), [hero, setHero] = useState(0), [pause, setPause] = useState(false), [lv, setLv] = useState(0), [find, setFind] = useState("");
  const HERO = ["sydney", "manantiales", "guggenheim", "gherkin", "heydar", "watercube", "cctv", "tokyogym"].map(id => L.find(l => l.id === id));
  useEffect(() => { if (pause) return; const t = setInterval(() => setHero(h => (h + 1) % HERO.length), 6000); return () => clearInterval(t) }, [pause]);
  const next = L.find(l => l.steps.some((_, i) => !s.done[l.id + i])) || L[0], cur = HERO[hero];
  const shown = L.filter(l => (!lv || l.lv === lv) && (l.title + l.by).toLowerCase().includes(find.toLowerCase()));
  const stats = [[L.length, "실제 건물"], [Object.keys(PROGRAMS).length, "프로그램"], [COMMANDS.length, "비교 명령"], [L.reduce((n, l) => n + (l.missions || MISSIONS[l.id]).length, 0), "실무 미션"]];
  return (<div>
    <section className="grid-paper relative grid min-h-[78vh] items-center gap-4 overflow-hidden px-6 py-10 md:grid-cols-[1fr_1.1fr] lg:px-16">
      <Spotlight className="from-white/25 via-white/10 to-transparent" size={420} />
      <div className="relative">
        <h1 className="text-[clamp(2.4rem,5vw,5rem)] font-extrabold leading-[1.05] tracking-tight">
          {["읽지 말고,", "세워 보면서", "배우는 건축."].map((t, i) => <motion.span key={t} className="block" initial={{ opacity: 0, y: 40, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: .15 + i * .14, type: "spring", bounce: .2, duration: .9 }}>{t}</motion.span>)}
        </h1>
        <p className="mt-5 max-w-md text-sub">Rhino · SketchUp · Blender를 오가며 유명 건축 {L.length}채를 직접 만듭니다. 첫 클릭부터 알고리즘과 실무 미션까지.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Magnetic intensity={.35}><button className="btn btn-main relative overflow-hidden !px-7 !py-3.5" onClick={() => go("learn", next.id)}>{s.xp ? "이어서 만들기" : "첫 건물 세우기"} · {next.title}<BorderBeam size={60} duration={5} colorFrom="#ff7a45" colorTo="#59a9ff" /></button></Magnetic>
          <button className="btn !px-6 !py-3.5" onClick={() => go("dojo")}>명령어 훈련 60초</button>
        </div>
        <dl className="mt-10 flex flex-wrap gap-8">{stats.map(([v, n]) => <div key={n}><dt className="text-3xl font-bold tabular-nums"><NumberTicker value={v} className="!text-text" /></dt><dd className="text-xs text-sub">{n}</dd></div>)}</dl>
      </div>
      <div className="relative h-[56vh] min-h-80" onPointerEnter={() => setPause(true)} onPointerLeave={() => setPause(false)}>
        <Viewer id={cur.id} step={cur.steps.length - 1} auto className="h-full" />
        <AnimatePresence mode="wait"><motion.button key={cur.id} onClick={() => go("learn", cur.id)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute bottom-0 right-0 text-right"><b className="block">{cur.title}</b><span className="text-xs text-sub">{cur.by}</span></motion.button></AnimatePresence>
        <div className="absolute -bottom-3 left-0 flex gap-1.5">{HERO.map((l, i) => <button key={l.id} aria-label={l.title} onClick={() => setHero(i)} className="h-1.5 rounded-full transition-all" style={{ width: i === hero ? 28 : 10, background: i === hero ? "#ff7a45" : "#3a3e47" }} />)}</div>
      </div>
    </section>

    <div className="border-y border-line py-3"><Marquee pauseOnHover className="[--duration:60s]">{COMMANDS.slice(0, 30).map(c => <button key={c[0]} onClick={() => go("dict", encodeURIComponent(c[0]))} className="mx-3 text-sm text-sub hover:text-text">{c[0]} <b className="text-rh">{c[1]}</b></button>)}</Marquee></div>

    <section className="px-6 py-16 lg:px-16">
      <h2 className="text-3xl font-bold">건물을 고르세요</h2><p className="mt-1 text-sub">●이 많을수록 어려워요. 카드에 마우스를 올리면 실제 건물 사진이 보여요.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">{[0, 1, 2, 3, 4, 5].map(n => <button key={n} aria-pressed={lv === n} onClick={() => setLv(n)} className={"btn !py-1.5 text-sm " + (lv === n ? "btn-main" : "")}>{n ? stars(n) : "전체"}</button>)}<input aria-label="건물 검색" value={find} onChange={e => setFind(e.target.value)} placeholder="건축가·건물 검색 (예: 르 코르뷔지에)" className="card min-w-60 flex-1 !rounded-xl px-3 py-2 text-sm" /><span className="text-sm text-sub">{shown.length}채</span></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{shown.map((l, i) => { const done = l.steps.filter((_, k) => s.done[l.id + k]).length, ph = photos[l.id]; return (
        <BlurFade key={l.id} inView delay={(i % 4) * .05}><Tilt rotationFactor={6} springOptions={{ stiffness: 220, damping: 18 }} className="h-full">
          <MagicCard className="h-full rounded-2xl" gradientFrom="#ff7a45" gradientTo="#59a9ff" gradientColor="#2a2d36">
            <button onClick={() => go("learn", l.id)} className="group flex h-full w-full flex-col p-4 text-left">
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-screen/60">
                <img src={`./render/${l.id}.png`} alt="" className={"absolute inset-0 size-full object-contain transition-all duration-500 " + (ph ? "group-hover:opacity-0 group-focus-visible:opacity-0" : "group-hover:scale-110")} />
                {ph && <img loading="lazy" src={`./photo/${l.id}.jpg`} alt={l.title + " 실제 사진"} className="absolute inset-0 size-full scale-110 object-cover opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:opacity-100" />}
              </span>
              <span className="mt-3 text-xs text-sub">{stars(l.lv)} · {l.arch}</span><b className="text-lg">{l.title}</b><span className="text-sm text-sub">{l.idea}</span>
              <span className="mt-auto flex gap-1 pt-3">{l.steps.map((_, k) => <i key={k} className={"h-1 flex-1 rounded " + (k < done ? "bg-sage" : "bg-white/10")} />)}</span>
            </button>
          </MagicCard></Tilt></BlurFade>) })}</div>
    </section>

    <section className="px-6 pb-16 lg:px-16"><h2 className="text-3xl font-bold">세 도구를 언제 쓰나</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">{Object.entries(PROGRAMS).map(([k, p]) => <BlurFade key={k} inView><button onClick={() => go("connect")} className="card h-full w-full p-6 text-left transition-transform hover:-translate-y-1" style={{ borderTop: `3px solid ${p.color}` }}>
        <b className="text-2xl" style={{ color: p.color }}>{p.name}</b><p className="mt-2 font-semibold">{p.strength}</p><p className="mt-1 text-sm text-sub">{p.when}</p><p className="mt-4 text-xs text-sub">{link[k] ? "● 지금 연결됨" : "○ 눌러서 연결하기"}</p></button></BlurFade>)}</div>
    </section>

    <section className="px-6 pb-16 lg:px-16"><h2 className="text-3xl font-bold">입문에서 현업까지</h2>
      <ol className="mt-6 grid gap-3 lg:grid-cols-5">{PATH.map(([n, d, w], i) => <li key={n}><BlurFade inView delay={i * .1} className="card h-full p-5"><span className="text-4xl font-black text-white/15">{i + 1}</span><b className="mt-2 block text-lg">{n}</b><p className="text-sm">{d}</p><p className="mt-3 text-xs text-sub">{w}</p></BlurFade></li>)}</ol>
      <p className="mt-4 text-xs text-sub">XP 칭호: {RANKS.map(r => `${r[0]} ${r[1]}`).join(" · ")}</p>
    </section>
    <footer className="border-t border-line px-6 py-8 text-xs text-sub lg:px-16"><p>건물 3D 모형은 문헌 수치와 학습용 가정으로 만든 근사 모델이에요. 실측 도면이 아니에요.</p>
      <p className="mt-2">사진 (Wikimedia Commons, 크기 조정): {Object.entries(photos).map(([k, p]) => <a key={k} href={p.page} target="_blank" rel="noreferrer" className="mr-3 underline">{L.find(l => l.id === k)?.title} © {p.author} · {p.license}</a>)}</p>
      <p className="mt-2">UI 효과: Magic UI, Motion Primitives (MIT)</p></footer>
  </div>);
}
