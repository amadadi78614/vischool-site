// Paper-cut Lowveld landscape: sky, sun, clouds, hills, the school and the VIS tree.
// Each layer carries data-depth so the hero can move them at different speeds.

const LEAVES: [number, number, number, string][] = [
  [50, 18, 7, "#ef6a4c"], [36, 22, 6.5, "#f5b83d"], [64, 22, 6.5, "#3b9fd6"],
  [26, 32, 6, "#8b5cb4"], [43, 31, 6.5, "#2f8f5b"], [57, 31, 6.5, "#ef6a4c"], [74, 32, 6, "#f5b83d"],
  [20, 45, 5.5, "#3b9fd6"], [33, 43, 6, "#ef6a4c"], [50, 43, 7, "#f5b83d"], [67, 43, 6, "#8b5cb4"], [80, 45, 5.5, "#2f8f5b"],
  [27, 56, 5, "#f5b83d"], [40, 54, 5.5, "#3b9fd6"], [60, 54, 5.5, "#2f8f5b"], [73, 56, 5, "#ef6a4c"],
];

export function Tree({ leafClass = "" }: { leafClass?: string }) {
  return (
    <g>
      <path className="vis-trunk" d="M50 92 C49 80 49 70 50 58 M50 74 C44 68 38 66 32 63 M50 68 C56 63 62 61 68 59" stroke="#6b4a2b" strokeWidth="5" strokeLinecap="round" fill="none" pathLength={1} />
      {LEAVES.map(([cx, cy, r, c], i) => (
        <circle key={i} className={leafClass} cx={cx} cy={cy} r={r} fill={c} style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: "view-box" }} data-i={i} />
      ))}
    </g>
  );
}

export function World({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf1dc" />
          <stop offset=".55" stopColor="#fbe6c6" />
          <stop offset="1" stopColor="#f7d9b0" />
        </linearGradient>
        <filter id="vPaper" x="-5%" y="-20%" width="110%" height="140%">
          <feDropShadow dx="0" dy="-6" stdDeviation="7" floodColor="#16241e" floodOpacity=".16" />
        </filter>
        <filter id="vSoft" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#16241e" floodOpacity=".14" />
        </filter>
        <pattern id="vDots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="#fff" opacity=".18" />
        </pattern>
      </defs>

      <rect width="1440" height="900" fill="url(#vSky)" />

      <g data-depth="0.15" className="vis-sun">
        <g transform="translate(1080 250)">
          <g className="vis-rays">
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x="-6" y="-150" width="12" height="44" rx="6" fill="#f5b83d" opacity=".55" transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <circle r="92" fill="#f5b83d" filter="url(#vSoft)" />
          <circle r="92" fill="url(#vDots)" />
        </g>
      </g>

      <g data-depth="0.25" filter="url(#vSoft)">
        <g className="vis-cloud vis-c1"><path d="M180 210 a46 46 0 0 1 86 -18 a38 38 0 0 1 70 22 a30 30 0 0 1 -6 59 h-142 a32 32 0 0 1 -8 -63z" fill="#fffdf8" /></g>
        <g className="vis-cloud vis-c2"><path d="M720 150 a36 36 0 0 1 68 -14 a30 30 0 0 1 55 17 a24 24 0 0 1 -5 47 h-112 a25 25 0 0 1 -6 -50z" fill="#fffdf8" /></g>
      </g>

      <g data-depth="0.35" filter="url(#vPaper)">
        <path d="M0 560 C200 470 380 500 560 540 S900 470 1100 500 S1360 520 1440 480 V900 H0Z" fill="#d6e6c3" />
      </g>

      <g data-depth="0.5" filter="url(#vPaper)">
        <path d="M0 640 C220 560 420 600 640 630 S1000 560 1200 600 S1380 620 1440 600 V900 H0Z" fill="#9fcb8a" />
        {/* the school */}
        <g transform="translate(930 470)">
          <rect x="0" y="62" width="220" height="104" rx="6" fill="#fffdf8" />
          <path d="M-14 66 L110 6 L234 66Z" fill="#ef6a4c" />
          <rect x="88" y="98" width="44" height="68" rx="22" fill="#0d4a37" />
          {[22, 158].map((x) => (
            <g key={x}>
              <path d={`M${x} 132 v-24 a20 20 0 0 1 40 0 v24z`} fill="#3b9fd6" />
              <path d={`M${x + 20} 88 v44 M${x} 112 h40`} stroke="#fffdf8" strokeWidth="3" />
            </g>
          ))}
          <path d="M110 6 V-38" stroke="#6b4a2b" strokeWidth="4" strokeLinecap="round" />
          <path className="vis-flag" d="M112 -38 q22 6 40 0 v22 q-18 6 -40 0z" fill="#f5b83d" />
          <rect x="70" y="40" width="80" height="18" rx="9" fill="#0d4a37" />
          <text x="110" y="53.5" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fffdf8" fontFamily="Figtree Variable, sans-serif" letterSpacing="2">VIS</text>
        </g>
      </g>

      <g data-depth="0.7" filter="url(#vPaper)">
        <path d="M0 740 C260 670 520 700 760 730 S1160 680 1440 700 V900 H0Z" fill="#2f8f5b" />
        <g transform="translate(1185 470) scale(2.7)" className="vis-hero-tree"><Tree leafClass="vis-leaf" /></g>
        {/* small bushes */}
        {[[860, 728, 26, "#f5b83d"], [900, 722, 20, "#ef6a4c"], [420, 712, 22, "#8b5cb4"], [450, 718, 16, "#3b9fd6"]].map(([x, y, r, c], i) => (
          <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} />
        ))}
      </g>

      <g data-depth="0.95" filter="url(#vPaper)">
        <path d="M0 830 C300 790 700 820 1000 805 S1300 790 1440 810 V900 H0Z" fill="#0d4a37" />
      </g>
    </svg>
  );
}
