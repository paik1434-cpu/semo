export async function api(name, body = {}) {
  try { const r = await fetch("/api/" + name, { method: "POST", headers: { "x-dojo": "1", "content-type": "application/json" }, body: JSON.stringify(body) }); return await r.json() }
  catch { return { ok: false, msg: "앱 서버가 꺼졌어요. '세모_실행.bat'을 다시 실행하세요." } }
}
const GRADE = { kresge: 1, manantiales: 2, sydney: 3, torso: 3, gherkin: 4, greatcourt: 5, albahar: 5, watercube: 5 };
window.LESSONS.forEach(l => { if (GRADE[l.id]) l.lv = GRADE[l.id]; l.arch ||= l.by.split(" · ")[0] });
window.LESSONS.sort((a, b) => a.lv - b.lv);
export const stars = n => "●".repeat(n) + "○".repeat(5 - n);
export const L = window.LESSONS, GEO = window.GEO, POOL = window.GEOPOOL, BASICS = window.BASICS, FAQ = window.FAQ;
