/** Small cut-paper picture at the foot of each grade step. Every moving part is a .a element; see "grades as rising steps" in globals.css. */
const d = (s: number, o = "50% 100%") => ({ ["--d" as string]: `${s}s`, transformOrigin: o });
const T = (p: { x: number; y: number; s?: number; children: string; fill?: string }) => (
  <text x={p.x} y={p.y} fontSize={p.s ?? 26} fontWeight="800" textAnchor="middle" fill={p.fill ?? "#12302a"} fontFamily="var(--font-display)">{p.children}</text>
);

const ART = [
  // Grade RR: building blocks land on each other
  <g key="rr">
    <g className="a drop" style={d(0)}><rect x="38" y="72" width="48" height="48" rx="7" fill="#f2603f" /><circle cx="62" cy="96" r="12" fill="#fff" /></g>
    <g className="a drop" style={d(0.14)}><rect x="92" y="72" width="48" height="48" rx="7" fill="#0b5e43" /><path d="M116 82l14 26h-28z" fill="#fff" /></g>
    <g className="a drop" style={d(0.3)}><rect x="65" y="22" width="48" height="48" rx="7" fill="#2a93d5" /><rect x="79" y="36" width="20" height="20" rx="3" fill="#fff" /></g>
  </g>,
  // Grade R: first letters stand up
  <g key="r">
    {(["a", "b", "c"] as const).map((c, i) => (
      <g key={c} className="a stand" style={d(i * 0.14)}>
        <path d={`M${22 + i * 54} 120V${64 - i * 10}q0-10 10-10h28q10 0 10 10V120z`} fill={["#fff", "#ffe08a", "#fff"][i]} />
        <T x={46 + i * 54} y={104 - i * 6} s={42}>{c}</T>
      </g>
    ))}
  </g>,
  // Grade 1: counting beads slide across, 2 and 3 make 5
  <g key="1">
    <path d="M22 120V34M178 120V34" stroke="#175fa6" strokeWidth="9" strokeLinecap="round" />
    <path d="M22 56H178M22 92H178" stroke="#fff" strokeWidth="4" />
    {[0, 1].map((i) => <circle key={i} className="a slide" style={d(0.1 + i * 0.1)} cx={42 + i * 25} cy="56" r="12" fill="#f2603f" />)}
    {[0, 1, 2].map((i) => <circle key={i} className="a slide back" style={d(0.35 + i * 0.1)} cx={158 - i * 25} cy="56" r="12" fill="#ffc22e" />)}
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} className="a slide" style={d(0.7 + i * 0.08)} cx={42 + i * 25} cy="92" r="12" fill="#0b5e43" />)}
  </g>,
  // Grade 2: a seedling grows
  <g key="2">
    <g className="a grow sway" style={d(0.1, "100px 86px")}>
      <path d="M100 90C98 66 102 40 100 14" stroke="#0b5e43" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M100 66C76 68 62 56 58 40 82 38 96 48 100 66Z" fill="#1a7a50" />
      <path d="M100 50C122 52 138 40 142 24 118 22 104 32 100 50Z" fill="#0b5e43" />
      <circle cx="100" cy="12" r="10" fill="#f2603f" /><circle cx="100" cy="12" r="4" fill="#ffc22e" />
    </g>
    <path d="M70 84H130L122 120H78Z" fill="#a83c1c" /><rect x="65" y="78" width="70" height="13" rx="4" fill="#c9502c" />
  </g>,
  // Grade 3: a book opens and stars come out
  <g key="3">
    {([[62, 34, 0.55, "#ffc22e"], [102, 14, 0.7, "#fff"], [140, 38, 0.85, "#f2603f"]] as const).map(([x, y, s, c]) => (
      <path key={x} className="a star" style={d(s, `${x}px ${y}px`)} fill={c} d={`M${x} ${y - 14}l4 10 10 .8-7.7 6.6 2.5 10.2-8.8-5.6-8.8 5.6 2.5-10.2-7.7-6.6 10-.8z`} />
    ))}
    <path d="M14 112Q58 98 100 116 142 98 186 112V120H14Z" fill="#4a2a86" />
    <g className="a leafL" style={d(0.15, "100px 100px")}><path d="M100 114Q60 92 22 104V60Q62 50 100 70Z" fill="#fff" /><path d="M36 74Q62 68 86 78M36 87Q62 81 86 91" stroke="#7d4cc0" strokeWidth="4" fill="none" strokeLinecap="round" /></g>
    <g className="a leafR" style={d(0.15, "100px 100px")}><path d="M100 114Q140 92 178 104V60Q138 50 100 70Z" fill="#f3ecff" /><path d="M114 78Q138 68 164 74M114 91Q138 81 164 87" stroke="#7d4cc0" strokeWidth="4" fill="none" strokeLinecap="round" /></g>
  </g>,
];

export function GradeArt({ i }: { i: number }) {
  return <svg className="step-art" viewBox="0 0 200 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">{ART[i]}</svg>;
}

export function Bird() {
  return (
    <svg viewBox="0 0 64 60" aria-hidden="true">
      <path d="M26 48v9M36 48v9" stroke="#12302a" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M4 26L20 34 14 42Z" fill="#084632" />
      <path d="M12 34C12 18 24 8 38 8 50 8 56 17 56 27 56 42 45 50 32 50 20 50 12 44 12 34Z" fill="#1a7a50" />
      <path className="wing" d="M20 30Q34 24 42 34 34 46 22 42Z" fill="#ffc22e" />
      <path d="M55 20L64 25 55 29Z" fill="#f2603f" />
      <circle cx="46" cy="20" r="5" fill="#fff" /><circle className="eye" cx="47.5" cy="20" r="2.6" fill="#12302a" />
    </svg>
  );
}
