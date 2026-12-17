import { useSyncExternalStore } from "react";
const init = { done: {}, quiz: {}, xp: 0, days: [], miss: {}, best: 0, prog: "rhino", checks: {} };
let state = { ...init, ...JSON.parse(localStorage.getItem("semo") || "{}") };
const subs = new Set();
export function update(fn) {
  const next = structuredClone(state); fn(next);
  const today = new Date().toLocaleDateString("sv"); if (next.xp > state.xp && !next.days.includes(today)) next.days.push(today);
  state = next; localStorage.setItem("semo", JSON.stringify(state)); subs.forEach(f => f());
}
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => state);
export const RANKS = [["입문", 0], ["도면공", 150], ["모델러", 500], ["설계자", 1100], ["전문가", 2000], ["마스터", 3200]];
export const rankOf = xp => { let i = 0; while (i < RANKS.length - 1 && xp >= RANKS[i + 1][1]) i++; const [name, from] = RANKS[i], next = RANKS[i + 1]; return { name, next, ratio: next ? (xp - from) / (next[1] - from) : 1 } };
export function streak(days) { let n = 0; const d = new Date(); if (!days.includes(d.toLocaleDateString("sv"))) d.setDate(d.getDate() - 1); while (days.includes(d.toLocaleDateString("sv"))) { n++; d.setDate(d.getDate() - 1) } return n }
