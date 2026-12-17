import fs from "fs";
import { fileURLToPath } from "url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
import a from "./buildings1.mjs"; import b from "./buildings2.mjs";
const all = [...a, ...b].sort((x, y) => x[1] - y[1]);
const archs = [...new Set(all.map(x => x[4]))];
const wiki = fs.existsSync("wiki.json") ? JSON.parse(fs.readFileSync("wiki.json")) : {};
const pool = [], seen = new Map(), GEO = {}, lessons = [], macros = {};
const ref = pk => { const s = JSON.stringify(pk.map(A => A.map(v => Math.round(v * 100) / 100))); if (!seen.has(s)) { seen.set(s, pool.length); pool.push(s) } return seen.get(s) };
const b_ = t => t.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
all.forEach(([id, lv, title, en, arch, city, year, idea, learn, q, mission, steps], n) => {
  let oT = [], oL = []; const geo = [], out = [];
  for (const st of steps) { const t = st[0], see = st[st.length - 1], parts = st.slice(1, -1).flat();
    const T = parts.flatMap(p => p.T), L = parts.flatMap(p => p.L);
    if (![...T, ...L].every(Number.isFinite)) throw new Error("bad number " + id + " " + t);
    geo.push([ref([oT, oL]), ref([T, L])]); oT = oT.concat(T); oL = oL.concat(L);
    const uniq = k => [...new Set(parts.flatMap(p => p[k]))].map(b_);
    out.push({ t, do: uniq("r"), sk: uniq("s"), bl: uniq("b"), see, stuck: "좌표의 쉼표와 빼기(−)를 다시 확인하고, 안 보이면 `Zoom Extents`(라이노) · `Shift+Z`(스케치업) · `Home`(블렌더)." });
  }
  GEO[id] = geo; macros[id] = steps.flatMap(st => st.slice(1, -1).flat()).filter(p => p.macro.length).map(p => ({ macro: p.macro, T: p.T, L: p.L }));
  const wrong = archs.filter(x => x !== arch); const d = [wrong[n % wrong.length], wrong[(n + 7) % wrong.length]];
  const w = wiki[id];
  lessons.push({ id, lv, way: "따라 만들기", title, by: `${arch} · ${city} · ${year}`, arch, idea, learn, steps: out,
    facts: [["건축가", arch], ["위치 · 시기", `${city} · ${year}년`], ["모형의 치수", "형태 학습용으로 단순화한 대략의 값이에요. 실측 도면이 아니에요."], ...(w ? [["더 읽기", `<a href="${w}" target="_blank" rel="noreferrer">위키백과 (영문)</a>`]] : [])],
    quiz: [[q[0], [q[1], q[2]], 0], ["이 건물의 건축가는?", [arch, ...d], 0]],
    missions: [mission, "평면·입면·단면 도면 1세트를 뽑아 A3 한 장에 정리", "같은 원리를 쓴 나만의 건물 매스 1안 만들기"] });
});
fs.writeFileSync("../public/more.js", `(()=>{const P=window.GEOPOOL,o=P.length;P.push(${pool.join(",")});const G=${JSON.stringify(GEO)};for(const k in G)window.GEO[k]=G[k].map(s=>s.map(i=>i+o));window.LESSONS.push(...${JSON.stringify(lessons)});window.LESSONS.sort((a,b)=>a.lv-b.lv)})();`);
fs.writeFileSync("macros.json", JSON.stringify(macros));
console.log(lessons.length, "buildings", (fs.statSync("../public/more.js").size / 1e6).toFixed(1), "MB", lessons.reduce((s, l) => s + l.steps.length, 0), "steps");
