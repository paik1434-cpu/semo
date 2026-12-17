import { motion } from "motion/react";
export default function Logo({ size = 34 }) {
  const s = [["M22 11 11 33", "#ff7a45", -6, -4], ["M14 38h23", "#59a9ff", 0, 7], ["M38 32 27 11", "#ffc14d", 6, -4]];
  return (<span className="flex items-center gap-2.5">
    <motion.svg width={size} height={size} viewBox="0 0 48 48" initial="a" animate="b" whileHover="h" aria-hidden>
      {s.map(([d, c, x, y], i) => <motion.path key={c} d={d} stroke={c} strokeWidth="5" strokeLinecap="round" fill="none"
        variants={{ a: { pathLength: 0, x: x * 2, y: y * 2 }, b: { pathLength: 1, x: 0, y: 0, transition: { delay: i * .14, type: "spring", bounce: .4, duration: .9 } }, h: { x, y } }} />)}
    </motion.svg>
    <span className="text-left leading-none"><b className="block text-lg tracking-tight">세모</b><span className="text-[10px] tracking-[.32em] text-sub">SEMO</span></span>
  </span>);
}
