// 부품 하나 = 3D 형상(T: 삼각형, L: 선) + 세 프로그램의 따라 하기 문장 + 라이노 검증 매크로. 단위: m
const R = v => Math.round(v * 100) / 100;
const P3 = p => p.map(R).join(",");
const quad = (T, a, b, c, d) => T.push(...a, ...b, ...c, ...a, ...c, ...d);
const loop = (L, pts, closed = true) => { for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) L.push(...pts[i], ...pts[(i + 1) % pts.length]) };
const C = t => "`" + t + "`";

export function box(name, x, y, z, w, d, h) {
  const T = [], L = [], p = (i, j, k) => [x + i * w, y + j * d, z + k * h];
  for (const k of [0, 1]) { quad(T, p(0, 0, k), p(1, 0, k), p(1, 1, k), p(0, 1, k)); loop(L, [p(0, 0, k), p(1, 0, k), p(1, 1, k), p(0, 1, k)]) }
  quad(T, p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)); quad(T, p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1));
  quad(T, p(0, 0, 0), p(0, 1, 0), p(0, 1, 1), p(0, 0, 1)); quad(T, p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1));
  for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) L.push(...p(i, j, 0), ...p(i, j, 1));
  return { T, L,
    r: [`**${name}**: ${C("Box")} → 첫 모서리 ${C(P3([x, y, z]))} → 반대 모서리 ${C(P3([x + w, y + d, z]))} → 높이 ${C(R(h))}`],
    s: [`**${name}**: ${C("R")} 사각형을 (${P3([x, y, z])})에서 시작해 ${C(`${R(w)}m,${R(d)}m`)} → ${C("P")} 밀어 올려 ${C(R(h))} → 전체 선택 ${C("G")}`],
    b: [`**${name}**: ${C("Shift+A")} Cube (size 2) → Location ${C(P3([x + w / 2, y + d / 2, z + h / 2]))}, Scale ${C(P3([w / 2, d / 2, h / 2]))}`],
    macro: [`_Box ${P3([x, y, z])} ${P3([x + w, y + d, z])} ${R(h)}`] };
}

export function cyl(name, x, y, z, r, h, n = 48) {
  const T = [], L = [], ring = k => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i * 2 * Math.PI / n), y + r * Math.sin(i * 2 * Math.PI / n), z + k * h]);
  const a = ring(0), b = ring(1);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(T, a[i], a[j], b[j], b[i]); T.push(x, y, z + h, ...b[i], ...b[j], x, y, z, ...a[i], ...a[j]) }
  loop(L, a); loop(L, b);
  return { T, L,
    r: [`**${name}**: ${C("Cylinder")} → 중심 ${C(P3([x, y, z]))} → 반지름 ${C(R(r))} → 높이 ${C(R(h))}`],
    s: [`**${name}**: ${C("C")} 원 — 중심 (${P3([x, y, z])}), 반지름 ${C(R(r))} → ${C("P")} ${C(R(h))} → ${C("G")}`],
    b: [`**${name}**: ${C("Shift+A")} Cylinder → Radius ${C(R(r))}, Depth ${C(R(h))}, Location ${C(P3([x, y, z + h / 2]))}`],
    macro: [`_Cylinder ${P3([x, y, z])} ${R(r)} ${R(h)}`] };
}

export function prism(name, pts, z, h) {
  if (pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0) > 0) pts = [...pts].reverse(); // 라이노는 시계 방향 평면을 입력한 높이만큼 위로 돌출해요(실행 확인)
  const T = [], L = [], a = pts.map(p => [p[0], p[1], z]), b = pts.map(p => [p[0], p[1], z + h]), n = pts.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(T, a[i], a[j], b[j], b[i]); L.push(...a[i], ...b[i]) }
  for (let i = 1; i < n - 1; i++) T.push(...a[0], ...a[i], ...a[i + 1], ...b[0], ...b[i], ...b[i + 1]);
  loop(L, a); loop(L, b);
  const list = a.map(P3);
  return { T, L,
    r: [`**${name}**: ${C("Polyline")} → ${list.map(C).join(" → ")} → ${C("Close")}`, `그 선 선택 → ${C("ExtrudeCrv")} (${C("Solid=Yes")}, ${C("BothSides=No")}) → ${C(R(h))} (아래로 뽑히면 ${C("Ctrl+Z")} 후 ${C("-" + R(h))})`],
    s: [`**${name}**: ${C("L")} 선으로 ${list.map(C).join(" → ")} → 처음 점에서 닫기`, `${C("P")} 로 ${C(R(h))} 올리고 ${C("G")}`],
    b: [`**${name}**: ${C("Shift+A")} Plane → ${C("Tab")} → 점을 모두 지우고 ${C("E")}로 ${list.map(C).join(" → ")} → ${C("F")}로 면 채우기`, `${C("A")} → ${C("E")} ${C("Z")} ${C(R(h))}`],
    macro: [`_Polyline ${list.join(" ")} _Close`, `_-ExtrudeCrv _SelLast _Enter _Solid=_Yes _BothSides=_No ${R(h)}`] };
}

// 옆모습(반지름, 높이)을 Z축으로 돌린 회전체
export function revolve(name, prof, n = 48, x = 0, y = 0) {
  const T = [], L = [], pt = (i, k) => { const a = i * 2 * Math.PI / n; return [x + prof[k][0] * Math.cos(a), y + prof[k][0] * Math.sin(a), prof[k][1]] };
  for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < n; i++) quad(T, pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1));
  for (let k = 0; k < prof.length; k++) if (prof[k][0] > 0.05) loop(L, Array.from({ length: n }, (_, i) => pt(i, k)));
  const list = prof.map(([r, z]) => P3([x + r, y, z]));
  return { T, L,
    r: [`**${name}**: Front 뷰 ${C("Polyline")} → ${list.map(C).join(" → ")}`, `선 선택 → ${C("Revolve")} → 축: ${C(P3([x, y, 0]))} 와 ${C(P3([x, y, 1]))} → ${C("FullCircle")}`],
    s: [`**${name}**: Front 뷰에서 ${C("L")}로 옆모습 ${list.map(C).join(" → ")}`, `바닥에 중심 (${P3([x, y, 0])}) 원을 그려 경로로 선택 → ${C("Follow Me")} → 옆모습 면 클릭`],
    b: [`**${name}**: 점 ${list.map(C).join(" → ")} 을 ${C("E")}로 잇기`, `Modifier → **Screw** (Angle 360, Axis Z, Steps ${n}, Merge Vertices)`],
    macro: [`_Polyline ${list.join(" ")} _Enter`, `_-Revolve _SelLast _Enter ${P3([x, y, 0])} ${P3([x, y, 1])} _FullCircle`] };
}

// 여러 단면 곡선(점 목록)을 차례로 잇는 곡면
export function loft(name, curves, { note } = {}) {
  const T = [], L = [], n = curves[0].length;
  for (let k = 0; k < curves.length - 1; k++) for (let i = 0; i < n - 1; i++) quad(T, curves[k][i], curves[k][i + 1], curves[k + 1][i + 1], curves[k + 1][i]);
  curves.forEach(c => loop(L, c, false));
  for (let i = 0; i < n; i += Math.max(1, n - 1 >> 2)) loop(L, curves.map(c => c[i]), false);
  const pick = c => (c.length <= 5 ? c : [0, .25, .5, .75, 1].map(t => c[Math.round(t * (c.length - 1))])).map(p => C(P3(p))).join(" → ");
  const lines = curves.length <= 4 ? curves : [curves[0], curves[curves.length >> 1], curves[curves.length - 1]];
  return { T, L,
    r: [...lines.map((c, i) => `**${name} 곡선 ${i + 1}**: ${C("InterpCrv")} → ${pick(c)}`), `곡선들을 순서대로 선택 → ${C("Loft")}${note ? " — " + note : ""}`],
    s: [`스케치업 기본 도구에는 Loft가 없어요. 라이노에서 만든 **${name}** 을 아래 **보내기**로 가져오거나, ${C("Sandbox")} 도구의 From Contours에 곡선을 넣어 근사해요.`],
    b: [...lines.map((c, i) => `**${name} 곡선 ${i + 1}**: ${C("E")}로 ${pick(c)}`), `곡선들을 ${C("Ctrl+J")} 합치고 Edit Mode에서 전체 선택 → Edge 메뉴 **Bridge Edge Loops**`],
    macro: [] };
}

export function pyramid(name, x, y, z, w, d, h) {
  const b = [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], t = [x + w / 2, y + d / 2, z + h], T = [], L = [];
  for (let i = 0; i < 4; i++) { T.push(...b[i], ...b[(i + 1) % 4], ...t); L.push(...b[i], ...t) }
  loop(L, b);
  return { T, L,
    r: [`**${name}**: ${C("Pyramid")} → ${C("NumSides=4")} → 중심 ${C(P3([x + w / 2, y + d / 2, z]))} → 모서리 ${C(P3([x, y, z]))} → 높이 ${C(R(h))}`],
    s: [`**${name}**: ${C("R")}로 ${C(`${R(w)}m,${R(d)}m`)} 바닥 → 가운데에서 파랑 축으로 ${C(R(h))} 선 → 네 모서리와 꼭대기를 ${C("L")}로 연결`],
    b: [`**${name}**: Cone → Vertices ${C(4)}, Radius1 ${C(R(w / Math.SQRT2))}, Depth ${C(R(h))}, Rotation Z 45°, Location ${C(P3([x + w / 2, y + d / 2, z + h / 2]))}`],
    macro: [] };
}

export function lines(name, segs, how) {
  const L = []; segs.forEach(([a, b]) => L.push(...a, ...b));
  return { T: [], L, r: [how.r], s: [how.s], b: [how.b], macro: [] };
}

// 같은 부품을 반복: 첫 개는 만드는 법, 나머지는 복사 안내
export function array(part, nx, ny, nz, dx, dy, dz) {
  const T = [], L = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
    const move = A => A.map((v, m) => v + [i * dx, j * dy, k * dz][m % 3]);
    T.push(...move(part.T)); L.push(...move(part.L));
  }
  const dirs = [[nx, dx, "X"], [ny, dy, "Y"], [nz, dz, "Z"]].filter(a => a[0] > 1);
  const txt = dirs.map(([n, d, a]) => `${a}방향 ${n}개, 간격 ${R(d)}`).join(" · ");
  return { T, L,
    r: [...part.r, `방금 것 선택 → ${C("Array")} → ${txt}`],
    s: [...part.s, ...dirs.map(([n, d, a]) => `${C("M")} + ${C("Ctrl")} 로 ${a}축 ${C(R(d))} 복사 → 바로 ${C((n - 1) + "x")} Enter`)],
    b: [...part.b, ...dirs.map(([n, d, a]) => `${C("Shift+D")} ${C(a)} ${C(R(d))} → ${C("Shift+R")} ${n - 2}번 (${a}방향 ${n}개)`)],
    macro: [] };
}

// 원점 둘레로 반복
export function polar(part, n, total = 360) {
  const T = [], L = [], step = total / n;
  for (let i = 0; i < n; i++) {
    const a = i * step * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const turn = A => { const o = []; for (let m = 0; m < A.length; m += 3) o.push(A[m] * c - A[m + 1] * s, A[m] * s + A[m + 1] * c, A[m + 2]); return o };
    T.push(...turn(part.T)); L.push(...turn(part.L));
  }
  return { T, L,
    r: [...part.r, `선택 → ${C("ArrayPolar")} → 중심 ${C("0")} → 개수 ${C(n)} → ${C(total)}도`],
    s: [...part.s, `${C("Q")} 회전 + ${C("Ctrl")} → 원점 중심 ${C(R(step))}도 → 바로 ${C((n - 1) + "x")}`],
    b: [...part.b, `원점이 (0,0,0)인 상태에서 ${C("Alt+D")} → ${C("R")} ${C("Z")} ${C(R(step))} → ${C("Shift+R")} 반복 (총 ${n}개)`],
    macro: [] };
}
