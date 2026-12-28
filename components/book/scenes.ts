// The seven spreads of the pop-up book, drawn as cut paper. Units: a page is 10 wide and 6.4 deep.
// d = how far from the fold a piece stands. A piece taller than 6.4 - d would stick out when the page turns.
import * as THREE from "three";

export type Layer = { s: THREE.Shape; c: string; z?: number; t?: number };
export type Print = { w: number; h: number; x: number; y: number; z?: number; draw: (g: CanvasRenderingContext2D, w: number, h: number) => void };
export type Piece = { d: number; x: number; layers: Layer[]; prints?: Print[] };
export type Spread = { wall: (g: CanvasRenderingContext2D, w: number, h: number) => void; floor: (g: CanvasRenderingContext2D, w: number, h: number) => void; pieces: Piece[] };

const C = { paper: "#fffdf6", green: "#1c8a5c", deep: "#0d5a40", lime: "#9fd36a", mint: "#5cb878", sun: "#ffc22e", coral: "#f2603f", sky: "#3aa5e8", navy: "#17487f", plum: "#7d4cc0", lilac: "#c3a5f0", wood: "#8a5a34", ink: "#16302a", pink: "#ef5b93", teal: "#16a0a0" };

/* ---- shapes ---- */
const rect = (x: number, y: number, w: number, h: number, r = 0.08) => {
  const s = new THREE.Shape(); r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
const circ = (x: number, y: number, r: number) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2, false); return s; };
const poly = (p: number[][]) => { const s = new THREE.Shape(); p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const arch = (x: number, y: number, w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h - w / 2); s.absarc(x + w / 2, y + h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(x, y); return s; };
const pointed = <T extends THREE.Path>(s: T, x: number, y: number, w: number, h: number) => {
  const k = h * 0.58; s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + k);
  s.bezierCurveTo(x + w, y + h * 0.8, x + w * 0.62, y + h * 0.9, x + w / 2, y + h); s.bezierCurveTo(x + w * 0.38, y + h * 0.9, x, y + h * 0.8, x, y + k); s.lineTo(x, y); return s;
};
const wave = (w: number, pts: number[]) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); const n = pts.length - 1; s.lineTo(w / 2, pts[n]);
  for (let i = n; i > 0; i--) { const x1 = -w / 2 + (w * i) / n, x0 = -w / 2 + (w * (i - 1)) / n, m = (x0 + x1) / 2; s.bezierCurveTo(m, pts[i], m, pts[i - 1], x0, pts[i - 1]); } s.closePath(); return s; };
const star = (x: number, y: number, R: number, n = 5, k = 0.45, rot = Math.PI / 2) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = rot + (i * Math.PI) / n, r = i % 2 ? R * k : R; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }));
const cloud = (x: number, y: number, k: number) => { const s = new THREE.Shape(); s.moveTo(x - 0.9 * k, y); s.lineTo(x + 0.9 * k, y); s.absarc(x + 0.9 * k, y + 0.28 * k, 0.28 * k, -Math.PI / 2, Math.PI / 2 - 0.3, false); s.absarc(x + 0.2 * k, y + 0.55 * k, 0.5 * k, 0, Math.PI - 0.2, false); s.absarc(x - 0.7 * k, y + 0.32 * k, 0.32 * k, Math.PI / 2, (Math.PI * 3) / 2, false); return s; };
const crescent = (x: number, y: number, r: number) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0.75, Math.PI * 2 - 0.75, false); s.absarc(x + r * 0.42, y, r * 0.76, Math.PI * 2 - 1.12, 1.12, true); return s; };
const L = (s: THREE.Shape, c: string, z = 0, t?: number): Layer => ({ s, c, z, t });

/* ---- the school's own tree, from its logo ---- */
const LEAVES: [number, number, number, string][] = [
  [50, 18, 9.5, C.coral], [35, 22, 9, C.sun], [65, 22, 9, C.sky], [24, 33, 8.5, C.plum], [43, 32, 9, C.green], [58, 32, 9, C.coral], [76, 33, 8.5, C.sun],
  [17, 47, 8, C.sky], [32, 45, 8.5, C.coral], [50, 45, 9.5, C.sun], [68, 45, 8.5, C.plum], [83, 47, 8, C.mint], [26, 58, 7, C.sun], [40, 57, 7.5, C.sky], [60, 57, 7.5, C.mint], [74, 58, 7, C.coral],
];
const tree = (H: number): Layer[] => {
  const k = H / 92, px = (x: number) => (x - 50) * k, py = (y: number) => (92 - y) * k;
  const br = (x1: number, y1: number, x2: number, y2: number, a: number, b: number) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; return poly([[px(x1 + nx * a), py(y1 + ny * a)], [px(x2 + nx * b), py(y2 + ny * b)], [px(x2 - nx * b), py(y2 - ny * b)], [px(x1 - nx * a), py(y1 - ny * a)]]); };
  return [L(poly([[px(44), 0], [px(56), 0], [px(53), py(50)], [px(47), py(50)]]), C.wood), L(br(50, 76, 30, 56, 2.6, 2), C.wood), L(br(50, 70, 70, 54, 2.6, 2), C.wood),
    ...LEAVES.map(([x, y, r, c], i) => L(circ(px(x), py(y), r * k), c, 0.05 + ((i * 5) % 4) * 0.045))];
};
const bush = (r: number, c: string, c2: string): Layer[] => [L(circ(-r * 0.7, r * 0.55, r * 0.75), c), L(circ(r * 0.75, r * 0.5, r * 0.7), c), L(circ(0, r * 0.85, r), c2, 0.05), L(rect(-r * 1.4, 0, r * 2.8, r * 0.6, 0.05), c, 0)];

const school = (lit: boolean): Layer[] => {
  const win = lit ? "#ffe28a" : "#5bbcf0", out: Layer[] = [];
  out.push(L(rect(-2.6, 0, 5.2, 1.85, 0.05), C.paper), L(poly([[-2.85, 1.8], [2.85, 1.8], [2.3, 2.6], [-2.3, 2.6]]), C.coral, 0.07));
  out.push(L(rect(-0.8, 0, 1.6, 2.7, 0.04), "#fff3d6", 0.12), L(poly([[-1.05, 2.66], [1.05, 2.66], [0, 3.5]]), C.coral, 0.2), L(circ(0, 2.96, 0.2), C.paper, 0.28));
  out.push(L(arch(-0.42, 0, 0.84, 1.3), C.deep, 0.18), L(circ(0.24, 0.55, 0.05), C.sun, 0.25));
  [-2.3, -1.55, 0.97, 1.72].forEach((x) => { out.push(L(arch(x, 0.5, 0.58, 0.95), win, 0.06), L(rect(x + 0.265, 0.5, 0.05, 0.92, 0.01), C.paper, 0.11), L(rect(x - 0.05, 0.4, 0.68, 0.1, 0.02), C.sun, 0.1)); });
  out.push(L(rect(-0.035, 3.45, 0.07, 0.85, 0.01), C.wood, 0.1), L(poly([[0.03, 4.28], [0.85, 4.1], [0.03, 3.85]]), C.sun, 0.12));
  return out;
};
const font = (px: number, w = 800) => `${w} ${px}px "Gabarito Variable", "Figtree Variable", sans-serif`;
const txt = (t: string, color: string, size = 0.7, bg?: string): Print["draw"] => (g, w, h) => {
  if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, h * 0.16); g.fill(); }
  g.fillStyle = color; g.font = font(h * size); g.textAlign = "center"; g.textBaseline = "alphabetic";
  const m = g.measureText(t); g.fillText(t, w / 2, h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
};

/* ---- printed pages ---- */
type G = CanvasRenderingContext2D;
const fill = (g: G, w: number, h: number, a: string, b = a) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h); };
const hills = (g: G, w: number, h: number, y: number, c: string, amp = 0.05, ph = 0) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 40; i++) g.lineTo((w * i) / 40, h * (y + Math.sin(i / 5 + ph) * amp + Math.sin(i / 2.3 + ph) * amp * 0.3)); g.lineTo(w, h); g.fill(); };
const dots = (g: G, w: number, h: number, c: string, step: number, r: number) => { g.fillStyle = c; for (let y = step / 2, k = 0; y < h; y += step, k++) for (let x = (k % 2 ? step : step / 2) / 1; x < w; x += step) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
const lawn = (a: string, b: string) => (g: G, w: number, h: number) => { fill(g, w, h, a); g.fillStyle = b; for (let i = 0; i < 10; i += 2) g.fillRect((w * i) / 10, 0, w / 10, h); };
const path = (g: G, w: number, h: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(w * 0.45, h * 0.3); g.bezierCurveTo(w * 0.44, h * 0.6, w * 0.38, h * 0.8, w * 0.34, h); g.lineTo(w * 0.62, h); g.bezierCurveTo(w * 0.58, h * 0.8, w * 0.55, h * 0.6, w * 0.55, h * 0.3); g.fill(); };

const abacus = (): Layer[] => {
  const o: Layer[] = [L(rect(-2.3, 0, 0.32, 4, 0.1), C.coral, 0.06), L(rect(1.98, 0, 0.32, 4, 0.1), C.coral, 0.06), L(rect(-2.5, 3.7, 5, 0.34, 0.12), C.coral, 0.1), L(rect(-2.5, 0, 5, 0.4, 0.12), C.coral, 0.1)];
  const cols = [C.sun, C.mint, C.plum, C.sky, C.coral];
  [3.15, 2.5, 1.85, 1.2].forEach((y, r) => { o.push(L(rect(-2, y - 0.035, 4, 0.07, 0.02), C.wood)); const left = [7, 4, 6, 3][r]; for (let i = 0; i < 9; i++) o.push(L(rect((i < left ? -1.92 + i * 0.36 : 1.62 - (8 - i) * 0.36), y - 0.26, 0.31, 0.52, 0.14), cols[(r + (i >= left ? 2 : 0)) % 5], 0.06)); });
  return o;
};
const block = (x: number, y: number, t: string, c: string, s = 1.15): { l: Layer[]; p: Print } => ({ l: [L(rect(x, y, s, s, 0.16), c), L(rect(x + 0.12, y + 0.12, s - 0.24, s - 0.24, 0.1), C.paper, 0.05)], p: { w: s - 0.3, h: s - 0.3, x: x + s / 2, y: y + s / 2, z: 0.13, draw: txt(t, c, 0.82) } });
const pencil = (h: number, c: string): Layer[] => [L(rect(-0.3, 0, 0.6, 0.35, 0.12), C.pink), L(rect(-0.3, 0.3, 0.6, 0.18, 0.01), "#c9d2d6", 0.03), L(rect(-0.3, 0.46, 0.6, h - 1.2, 0.01), c), L(rect(-0.1, 0.46, 0.2, h - 1.2, 0.01), "#ffffff", 0.02, 0.02), L(poly([[-0.3, h - 0.76], [0.3, h - 0.76], [0, h]]), "#f3d3a4"), L(poly([[-0.1, h - 0.25], [0.1, h - 0.25], [0, h]]), c, 0.03)];
const openBook = (w: number, h: number, cover: string): Layer[] => {
  const half = (s: number, i: number) => { const q = new THREE.Shape(), a = w / 2 - i * 0.1, b = h - i * 0.1; q.moveTo(0, 0.12); q.bezierCurveTo(s * a * 0.3, 0.5, s * a * 0.7, 0.45, s * a, 0.2 + i * 0.05); q.lineTo(s * a, b); q.bezierCurveTo(s * a * 0.7, b + 0.25, s * a * 0.3, b + 0.3, 0, b - 0.1); q.closePath(); return q; };
  return [L(half(-1, 0), cover), L(half(1, 0), cover), L(half(-1, 2), C.paper, 0.06), L(half(1, 2), "#fbf4e2", 0.06)];
};
const lines = (n: number, c: string): Print["draw"] => (g, w, h) => { g.strokeStyle = c; g.lineWidth = h * 0.035; g.lineCap = "round"; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(w * 0.06, h * (0.12 + (i * 0.8) / n)); g.lineTo(w * (i === n - 1 ? 0.55 : 0.94), h * (0.12 + (i * 0.8) / n)); g.stroke(); } };
const lantern = (c: string): Layer[] => [L(rect(-0.06, 0, 0.12, 0.7, 0.02), C.wood), L(rect(-0.5, 0, 1, 0.14, 0.05), C.wood), L(rect(-0.5, 0.66, 1, 0.16, 0.05), C.sun, 0.04), L(poly([[-0.5, 0.82], [0.5, 0.82], [0.62, 1.7], [-0.62, 1.7]]), c), L(pointed(new THREE.Shape(), -0.26, 0.92, 0.52, 0.72), "#ffe79a", 0.06), L(poly([[-0.72, 1.7], [0.72, 1.7], [0.16, 2.25], [-0.16, 2.25]]), C.sun, 0.05), L(circ(0, 2.35, 0.14), C.sun, 0.02)];
const bag = (c: string, c2: string): Layer[] => [L(rect(-0.2, 1.25, 0.4, 0.35, 0.14), c2), L(rect(-0.62, 0, 1.24, 1.45, 0.34), c, 0.03), L(rect(-0.5, 0.12, 1, 0.62, 0.16), c2, 0.09), L(rect(-0.4, 0.5, 0.8, 0.06, 0.02), C.paper, 0.15), L(rect(-0.48, 0.98, 0.96, 0.07, 0.03), C.paper, 0.09)];
const jar = (c: string, b: [number, number, string][]): Layer[] => [...b.flatMap(([x, h, k]) => [L(rect(x - 0.06, 0.6, 0.12, h - 0.9, 0.03), C.wood), L(rect(x - 0.1, h - 0.5, 0.2, 0.16, 0.03), "#c9d2d6", 0.02), L(poly([[x - 0.12, h - 0.36], [x + 0.12, h - 0.36], [x + 0.03, h], [x - 0.05, h - 0.04]]), k, 0.02)]), L(rect(-0.62, 0, 1.24, 1.2, 0.14), "#dff1fb", 0.07), L(rect(-0.54, 0.07, 1.08, 0.72, 0.1), c, 0.12)];

const pieceOf = (d: number, x: number, layers: Layer[], prints?: Print[]): Piece => ({ d, x, layers, prints });
const blocks = (d: number, x: number, list: { l: Layer[]; p: Print }[]) => pieceOf(d, x, list.flatMap((b) => b.l), list.map((b) => b.p));

export const SPREADS: Spread[] = [
  { // 1. good morning
    wall: (g, w, h) => { fill(g, w, h, "#57bdf2", "#c9ecfb"); dots(g, w, h * 0.6, "rgba(255,255,255,.16)", w / 26, w / 300); hills(g, w, h, 0.72, "#a9dcc0"); },
    floor: (g, w, h) => { lawn("#7cc65c", "#88d067")(g, w, h); path(g, w, h, "#f6deb0"); },
    pieces: [
      pieceOf(0.12, 3.2, [...Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return L(poly([[Math.cos(a - 0.09) * 1.05, 4.9 + Math.sin(a - 0.09) * 1.05], [Math.cos(a) * 1.42, 4.9 + Math.sin(a) * 1.42], [Math.cos(a + 0.09) * 1.05, 4.9 + Math.sin(a + 0.09) * 1.05]]), "#ffd968"); }), L(circ(0, 4.9, 0.92), C.sun, 0.05)]),
      pieceOf(0.4, -3, [L(cloud(0, 4.5, 1), "#ffffff"), L(cloud(4.2, 5, 0.62), "#ffffff")]),
      pieceOf(0.7, 0, [L(wave(10, [1.7, 2.5, 1.6, 2.2, 2.9, 1.9]), "#4fae6f")]),
      pieceOf(1.2, 0, [L(wave(10, [1.5, 0.9, 1.3, 1.0, 1.2, 1.9]), "#2f9a62")]),
      pieceOf(1.95, -0.5, school(false), [{ w: 2.9, h: 0.34, x: 0, y: 2.2, z: 0.3, draw: txt("VALENCIA ISLAMIC SCHOOL", "#ffffff", 0.66, C.deep) }]),
      pieceOf(2.9, 3.35, tree(3.45)), pieceOf(2.6, -4.05, bush(0.62, C.green, C.mint)),
      pieceOf(4.3, -3.2, bush(0.5, C.plum, C.lilac)), pieceOf(4.6, 2.6, bush(0.42, C.coral, "#ff8f6e")),
      ...[-1, 1].map((s) => pieceOf(5.35, s < 0 ? -3.3 : 3.35, [L(rect(-1.5, 0.22, 3, 0.1, 0.03), C.paper), L(rect(-1.5, 0.52, 3, 0.1, 0.03), C.paper), ...Array.from({ length: 7 }, (_, i) => L(poly([[-1.5 + i * 0.45, 0], [-1.24 + i * 0.45, 0], [-1.24 + i * 0.45, 0.72], [-1.37 + i * 0.45, 0.9], [-1.5 + i * 0.45, 0.72]]), [C.coral, C.sun, C.sky, C.plum, C.mint][i % 5], 0.05))])),
    ],
  },
  { // 2. duas and good manners
    wall: (g, w, h) => { fill(g, w, h, "#4a2f97", "#b98fe6"); g.strokeStyle = "rgba(255,255,255,.17)"; g.lineWidth = w / 420; const s = w / 12; for (let y = 0; y < h + s; y += s) for (let x = s / 2; x < w; x += s) { for (const r of [0, Math.PI / 4]) { g.save(); g.translate(x, y); g.rotate(r); g.strokeRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.6); g.restore(); } } },
    floor: (g, w, h) => { fill(g, w, h, "#e9d8ff"); const s = w / 14; for (let y = 0, j = 0; y < h; y += s, j++) for (let x = 0, i = 0; x < w; x += s, i++) if ((i + j) % 2) { g.fillStyle = "#d8bffa"; g.fillRect(x, y, s, s); } },
    pieces: [
      pieceOf(0.15, 2.7, [L(crescent(0, 5, 0.85), C.sun)]),
      pieceOf(0.3, 0, [[-3.9, 5.3, 0.24], [-2.4, 5.75, 0.16], [-1, 5.2, 0.2], [0.9, 5.7, 0.18], [4.3, 5.5, 0.2]].map(([x, y, r]) => L(star(x, y, r, 8, 0.6), "#ffe28a"))),
      pieceOf(0.9, 0, [L(rect(-4.6, 0, 0.62, 3.9, 0.05), "#dcc8fb"), L(poly([[-4.7, 3.85], [-3.88, 3.85], [-4.29, 4.9]]), C.sun, 0.04), L(rect(3.98, 0, 0.62, 3.9, 0.05), "#dcc8fb"), L(poly([[3.88, 3.85], [4.7, 3.85], [4.29, 4.9]]), C.sun, 0.04), L(rect(-2.6, 0, 5.2, 2.6, 0.05), "#efe4ff"), L(pointed(new THREE.Shape(), -2, 2.5, 4, 2.5), "#16a08c", 0.05), L(circ(0, 5.05, 0.14), C.sun, 0.06)]),
      pieceOf(1.9, 0, [(() => { const s = rect(-4.7, 0, 9.4, 3.1, 0.12); [-4.2, -2.45, 1.05, 2.8].forEach((x) => s.holes.push(pointed(new THREE.Path(), x, 0.001, 1.4, 2.45))); s.holes.push(pointed(new THREE.Path(), -0.72, 0.001, 1.44, 2.75)); return L(s, C.paper); })(), L(rect(-4.7, 2.86, 9.4, 0.26, 0.06), C.sun, 0.06)]),
      pieceOf(3.3, -3.4, lantern(C.coral)), pieceOf(3.3, 3.4, lantern(C.teal)),
      pieceOf(4.1, 0, [L(poly([[-1.5, 0], [-1.15, 0], [1.2, 1.0], [0.95, 1.15]]), C.wood), L(poly([[1.5, 0], [1.15, 0], [-1.2, 1.0], [-0.95, 1.15]]), "#a56d40", 0.05), ...openBook(2.9, 1.15, C.green).map((l) => ({ ...l, s: l.s, z: (l.z ?? 0) + 0.14 }))]),
      pieceOf(5.4, -2.9, [star(0, 0.42, 0.42, 8, 0.7)].map((s) => L(s, C.sun))), pieceOf(5.4, 2.9, [star(0, 0.42, 0.42, 8, 0.7)].map((s) => L(s, C.sun))),
    ],
  },
  { // 3. numbers and patterns
    wall: (g, w, h) => { fill(g, w, h, "#cfeafb"); g.strokeStyle = "#a4d5f3"; g.lineWidth = w / 520; for (let i = 0; i <= 28; i++) { g.beginPath(); g.moveTo((w * i) / 28, 0); g.lineTo((w * i) / 28, h); g.stroke(); g.beginPath(); g.moveTo(0, (w * i) / 28); g.lineTo(w, (w * i) / 28); g.stroke(); } },
    floor: (g, w, h) => { fill(g, w, h, "#ffd45e"); dots(g, w, h, "#ffc22e", w / 18, w / 90); },
    pieces: [
      pieceOf(0.3, 0, [], [["7", -4.1, 4.9, C.coral], ["+", -2.7, 5.4, C.plum], ["5", 3.0, 5.2, C.green], ["9", 4.2, 4.0, C.navy], ["=", 1.6, 5.7, C.coral]].map(([t, x, y, c]) => ({ w: 1.5, h: 1.5, x: x as number, y: y as number, z: 0.02, draw: txt(t as string, c as string, 0.95) }))),
      pieceOf(1.5, -0.2, abacus()),
      pieceOf(2.5, 3.75, [L(poly([[-1, 0], [1, 0], [0, 1.8]]), C.mint), L(poly([[-0.5, 0.28], [0.5, 0.28], [0, 1.15]]), C.paper, 0.05)]),
      pieceOf(2.3, -4.05, [L(circ(0, 0.85, 0.85), C.plum), L(circ(0, 0.85, 0.45), C.paper, 0.05)]),
      blocks(3.7, -2.7, [block(-1.2, 0, "1", C.coral), block(0.02, 0, "2", C.sky), block(-0.6, 1.17, "3", C.green)]),
      blocks(4.0, 1.5, [block(-1.2, 0, "4", C.plum, 1.05), block(0, 0, "8", C.coral, 1.05)]),
      pieceOf(5.4, 0.3, [L(rect(-3.6, 0, 7.2, 0.72, 0.06), C.paper), ...Array.from({ length: 29 }, (_, i) => L(rect(-3.45 + i * 0.245, i % 4 ? 0.5 : 0.34, 0.035, i % 4 ? 0.22 : 0.38, 0), C.navy, 0.05, 0.02))]),
    ],
  },
  { // 4. run, play, share
    wall: (g, w, h) => { fill(g, w, h, "#2fa8ee", "#aee3fb"); hills(g, w, h, 0.74, "#7cc88f", 0.04, 2); },
    floor: (g, w, h) => { lawn("#58b957", "#66c563")(g, w, h); g.strokeStyle = "#fff"; g.lineWidth = w / 120; g.strokeRect(w * 0.05, h * 0.08, w * 0.9, h * 0.84); g.beginPath(); g.ellipse(w * 0.5, h * 0.5, w * 0.13, h * 0.18, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.5, h * 0.08); g.lineTo(w * 0.5, h * 0.92); g.stroke(); },
    pieces: [
      pieceOf(0.12, -2.9, [L(circ(0, 5.1, 0.8), C.sun)]), pieceOf(0.35, 2, [L(cloud(0, 4.9, 1.05), "#ffffff")]),
      pieceOf(0.7, 0, [L(wave(10, [1.9, 1.3, 2.1, 1.5, 2.3, 1.7]), "#2f9a62")]),
      pieceOf(1.1, 0, Array.from({ length: 13 }, (_, i) => { const x = -4.44 + i * 0.74, sag = 4.5 - 0.5 * (1 - Math.pow((i - 6) / 6, 2)); return L(poly([[x - 0.37, sag], [x + 0.37, sag], [x, sag - 0.62]]), [C.coral, C.sun, C.plum, C.paper, C.pink][i % 5]); })),
      pieceOf(1.7, 2.3, [L(rect(-2, 0, 0.16, 2.3, 0.03), C.paper, 0.06), L(rect(1.84, 0, 0.16, 2.3, 0.03), C.paper, 0.06), L(rect(-2, 2.2, 4, 0.16, 0.03), C.paper, 0.06), ...Array.from({ length: 12 }, (_, i) => L(rect(-1.72 + i * 0.31, 0, 0.035, 2.2, 0), "#e8f6ee")), ...Array.from({ length: 7 }, (_, i) => L(rect(-1.9, 0.28 + i * 0.3, 3.8, 0.035, 0), "#e8f6ee"))]),
      pieceOf(2.0, -3.6, [L(rect(-0.09, 0, 0.18, 3.7, 0.03), "#d9e2e6"), L(rect(-0.75, 3.2, 1.5, 0.13, 0.05), C.coral, 0.1), ...Array.from({ length: 6 }, (_, i) => L(poly([[-0.66 + i * 0.24, 3.2], [-0.6 + i * 0.24, 3.2], [-0.34 + i * 0.14, 2.35], [-0.38 + i * 0.14, 2.35]]), C.paper, 0.1)), L(rect(-0.45, 0, 0.9, 0.16, 0.05), C.navy, 0.03)]),
      pieceOf(3.4, -1.3, [...[-0.36, 0, 0.36].map((x) => L(rect(x - 0.07, 0, 0.14, 1.75, 0.05), "#f0c27a")), L(rect(-0.4, 1.74, 0.34, 0.09, 0.03), C.coral, 0.03), L(rect(0.06, 1.74, 0.34, 0.09, 0.03), C.coral, 0.03)]),
      pieceOf(3.8, 0.35, [L(poly([[-0.05, 0], [0.42, 0.06], [0.24, 1.5], [-0.2, 1.45]]), "#f3cf94"), L(poly([[-0.06, 1.45], [0.1, 1.47], [0.02, 2.25], [-0.13, 2.23]]), C.coral, 0.03)]),
      pieceOf(4.6, 2.6, [L(circ(0, 0.68, 0.68), C.paper), L(star(0, 0.68, 0.3, 5, 0.8), C.ink, 0.05), ...Array.from({ length: 5 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI * 2) / 5; return L(circ(Math.cos(a) * 0.54, 0.68 + Math.sin(a) * 0.54, 0.13), C.ink, 0.05); })]),
      pieceOf(5.0, -3.0, [L(circ(0, 0.55, 0.55), "#ff8a3c"), L(rect(-0.53, 0.52, 1.06, 0.06, 0), C.ink, 0.05), L(rect(-0.03, 0.02, 0.06, 1.06, 0), C.ink, 0.05)]),
      pieceOf(5.5, -0.7, [L(circ(0, 0.27, 0.27), "#c92f2f"), L(rect(-0.03, 0.02, 0.06, 0.5, 0), C.paper, 0.05)]),
    ],
  },
  { // 5. stories and phonics
    wall: (g, w, h) => { fill(g, w, h, "#0f7f7c"); const cs = ["#f2603f", "#ffc22e", "#3aa5e8", "#c3a5f0", "#fffdf6", "#5cb878", "#ef5b93"]; for (let r = 0; r < 4; r++) { const y = h * (0.05 + r * 0.24); let x = w * 0.03, i = r * 3; while (x < w * 0.95) { const bw = w * (0.02 + ((i * 37) % 17) / 900), bh = h * (0.13 + ((i * 53) % 11) / 220); g.fillStyle = cs[(i * 5 + r) % 7]; if (i % 9 !== 4) g.fillRect(x, y + h * 0.19 - bh, bw, bh); x += bw + w * 0.004; i++; } g.fillStyle = "#0a5f5d"; g.fillRect(0, y + h * 0.19, w, h * 0.022); } },
    floor: (g, w, h) => { fill(g, w, h, "#f7b46a"); g.strokeStyle = "#e79c4b"; g.lineWidth = w / 260; for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(0, (h * i) / 9); g.lineTo(w, (h * i) / 9); g.stroke(); } g.fillStyle = "#12a19a"; g.beginPath(); g.ellipse(w / 2, h * 0.55, w * 0.4, h * 0.36, 0, 0, 7); g.fill(); g.strokeStyle = "#ffe28a"; g.lineWidth = w / 110; g.stroke(); },
    pieces: [
      blocks(1.2, 0, [block(-2.6, 3.1, "a", C.coral, 1.4), block(-0.75, 3.7, "b", C.sky, 1.4), block(1.15, 3.1, "c", C.plum, 1.4)]),
      pieceOf(1.25, 0, [star(-3.6, 3.4, 0.35), star(3.5, 3.6, 0.4), star(-3.2, 4.8, 0.24), star(3.2, 4.9, 0.24), star(0, 3.1, 0.24)].map((s) => L(s, C.sun))),
      pieceOf(2.7, 0, openBook(6, 2.7, C.coral), [{ w: 2, h: 1.5, x: -1.45, y: 1.55, z: 0.16, draw: lines(5, "#c9c0a8") }, { w: 2, h: 1.5, x: 1.45, y: 1.55, z: 0.16, draw: lines(5, "#c9c0a8") }]),
      pieceOf(2.3, 4.1, pencil(3.9, C.sun)), pieceOf(2.3, -4.2, pencil(3.3, C.sky)),
      pieceOf(4.3, -2.9, [L(rect(-1.15, 0, 2.3, 0.4, 0.07), C.green), L(rect(-1, 0.41, 2.1, 0.36, 0.07), C.sun), L(rect(-1.05, 0.78, 1.9, 0.42, 0.07), C.plum), L(rect(-0.7, 0.1, 0.9, 0.12, 0.03), C.paper, 0.05), L(rect(-0.6, 0.93, 0.8, 0.12, 0.03), C.paper, 0.05)]),
      pieceOf(4.4, 2.8, [L(circ(-0.27, 0.62, 0.58), C.coral), L(circ(0.27, 0.62, 0.58), C.coral), L(rect(-0.05, 1.05, 0.1, 0.42, 0.03), C.wood, 0.04), L(poly([[0.05, 1.3], [0.5, 1.6], [0.62, 1.35], [0.3, 1.2]]), C.mint, 0.05)]),
    ],
  },
  { // 6. create and explore
    wall: (g, w, h) => { fill(g, w, h, "#ffd9e6"); [[0.14, 0.2, 0.09, "#ffc22e"], [0.86, 0.24, 0.11, "#5cc6f2"], [0.52, 0.14, 0.07, "#9fd36a"], [0.7, 0.5, 0.06, "#c3a5f0"], [0.3, 0.46, 0.06, "#ff9c82"]].forEach(([x, y, r, c], k) => { g.fillStyle = c as string; const X = w * (x as number), Y = h * (y as number), R = w * (r as number); g.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, q = R * (0.78 + 0.22 * Math.sin(a * (5 + k) + k)); g.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.fill(); }); },
    floor: (g, w, h) => { fill(g, w, h, "#f3f0ff"); const s = w / 9; ["#ffe28a", "#bfe6fb", "#ffd0c2", "#d5f0c4"].forEach((c, k) => { g.fillStyle = c; for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) if ((i * 3 + j * 5) % 7 === k) g.fillRect(i * s, j * s, s, s); }); },
    pieces: [
      pieceOf(1.4, -2.3, [L(poly([[-1.5, 0], [-1.2, 0], [-0.1, 4.7], [-0.35, 4.7]]), C.wood), L(poly([[1.5, 0], [1.2, 0], [0.1, 4.7], [0.35, 4.7]]), C.wood), L(rect(-1.75, 1.15, 3.5, 0.22, 0.05), "#a56d40", 0.14), L(rect(-1.6, 1.35, 3.2, 2.85, 0.06), C.paper, 0.08), ...tree(2.45).map((l) => { const p = l.s.getPoints(14).map((v) => [v.x, v.y + 1.5]); return L(poly(p), l.c, (l.z ?? 0) * 0.3 + 0.13, 0.02); })]),
      pieceOf(2.1, 2.6, [L(rect(-0.6, 0, 1.2, 0.18, 0.05), "#c9d2d6"), L(rect(-0.17, 0.1, 0.34, 0.7, 0.03), "#aab6bb"), L(rect(-1.8, 0.7, 3.6, 2.4, 0.16), C.navy, 0.05), L(rect(-1.62, 0.9, 3.24, 2.02, 0.08), "#e8f6ff", 0.1), ...([[-1.4, 2.35, 1.3, C.sun], [-1.1, 1.93, 1.6, C.sky], [-1.1, 1.51, 1.1, C.mint], [-1.4, 1.09, 0.9, C.coral]] as [number, number, number, string][]).map(([x, y, w, c]) => L(rect(x, y, w, 0.33, 0.12), c, 0.15)), L(circ(1.0, 1.85, 0.36), C.plum, 0.15)]),
      pieceOf(3.5, -0.6, jar(C.sky, [[-0.3, 2.6, C.coral], [0.05, 2.85, C.sun], [0.36, 2.4, C.green]])), pieceOf(3.8, 1.2, jar(C.pink, [[-0.2, 2.2, C.plum], [0.25, 2.5, C.sky]])),
      ...[C.coral, C.sun, C.green, C.sky, C.plum].map((c, i) => pieceOf(5.0 + (i % 2) * 0.15, -4.1 + i * 0.52, [L(rect(-0.2, 0, 0.4, 0.95, 0.04), c), L(poly([[-0.14, 0.94], [0.14, 0.94], [0.06, 1.22], [-0.06, 1.22]]), c), L(rect(-0.2, 0.18, 0.4, 0.09, 0), C.paper, 0.04, 0.02)])),
      pieceOf(4.9, 3.4, [L((() => { const s = new THREE.Shape(); s.absellipse(0, 0.62, 1.15, 0.62, 0, Math.PI * 2, false, 0); const q = new THREE.Path(); q.absarc(0.6, 0.45, 0.17, 0, 7, true); s.holes.push(q); return s; })(), "#e2b27a"), ...([[-0.7, 0.62, C.coral], [-0.35, 0.92, C.sun], [0.12, 0.98, C.green], [0.58, 0.85, C.sky], [-0.3, 0.38, C.plum]] as [number, number, string][]).map(([x, y, c]) => L(circ(x, y, 0.15), c, 0.05))]),
    ],
  },
  { // 7. home time
    wall: (g, w, h) => { fill(g, w, h, "#ff7a4d", "#ffd98a"); hills(g, w, h, 0.7, "#e8925a", 0.05, 1); },
    floor: (g, w, h) => { lawn("#5aa85a", "#66b364")(g, w, h); path(g, w, h, "#ffe3b3"); },
    pieces: [
      pieceOf(0.12, -2.8, [L(circ(0, 2.9, 1.25), "#ffe28a")]), pieceOf(0.35, 2.2, [L(cloud(0, 5, 0.95), "#fff1dc"), L(cloud(-3.4, 5.5, 0.55), "#fff1dc")]),
      pieceOf(0.7, 0, [L(wave(10, [2.3, 1.6, 2.2, 1.7, 2.6, 2.0]), "#c0683f")]), pieceOf(1.2, 0, [L(wave(10, [1.2, 1.7, 1.0, 1.5, 1.1, 1.6]), "#3c8a57")]),
      pieceOf(1.95, 0.5, school(true), [{ w: 2.9, h: 0.34, x: 0, y: 2.2, z: 0.3, draw: txt("VALENCIA ISLAMIC SCHOOL", "#ffffff", 0.66, C.deep) }]),
      pieceOf(2.9, -3.4, tree(3.45)), pieceOf(3.2, 3.9, bush(0.6, C.green, C.mint)),
      pieceOf(4.6, 1.9, bag(C.coral, "#ffb199")), pieceOf(4.95, 3.3, bag(C.sky, "#a9dcf8")), pieceOf(4.8, -2.4, bag(C.plum, C.lilac)),
    ],
  },
];

/* ---- one scene for each inner page ---- */
const flower = (h: number, c: string): Layer[] => [L(rect(-0.05, 0, 0.1, h, 0.02), C.green), L(poly([[0.03, h * 0.25], [0.42, h * 0.5], [0.05, h * 0.45]]), C.mint, 0.02), ...Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3; return L(circ(Math.cos(a) * 0.2, h + Math.sin(a) * 0.2, 0.15), c, 0.04); }), L(circ(0, h, 0.14), C.sun, 0.09)];
const sheetOf = (c: string): Layer[] => [L(rect(-1.15, 0, 2.3, 3.1, 0.1), C.paper), L(rect(-0.95, 2.6, 1.3, 0.24, 0.06), c, 0.05), L(rect(0.55, 2.6, 0.4, 0.24, 0.06), C.sun, 0.05)];
const sums: Print["draw"] = (g, w, h) => { g.fillStyle = C.navy; g.textAlign = "left"; g.textBaseline = "middle"; g.font = font(h * 0.165, 700); ["2 + 3 =", "4 + 1 =", "5 + 2 ="].forEach((t, i) => { const y = h * (0.18 + i * 0.32); g.fillText(t, w * 0.02, y); g.strokeStyle = C.sky; g.lineWidth = h * 0.02; g.strokeRect(w * 0.72, y - h * 0.11, w * 0.24, h * 0.21); }); };
const trace: Print["draw"] = (g, w, h) => { g.font = font(h * 0.36, 700); g.textAlign = "center"; g.textBaseline = "middle"; ["Aa", "Bb"].forEach((t, i) => { const y = h * (0.25 + i * 0.48); g.fillStyle = i ? "#d9c6f5" : C.plum; g.fillText(t, w / 2, y); g.fillStyle = "#c9d2d6"; g.fillRect(w * 0.06, y + h * 0.17, w * 0.88, h * 0.012); }); };
const shapes: Print["draw"] = (g, w, h) => { const r = h * 0.15; [[0.27, 0.24, C.coral, 0], [0.73, 0.24, C.sky, 1], [0.27, 0.72, C.green, 2], [0.73, 0.72, C.sun, 0]].forEach(([x, y, c, k]) => { g.strokeStyle = c as string; g.lineWidth = h * 0.03; g.beginPath(); const X = w * (x as number), Y = h * (y as number); if (k === 0) g.arc(X, Y, r, 0, 7); else if (k === 1) g.rect(X - r, Y - r, r * 2, r * 2); else { g.moveTo(X, Y - r); g.lineTo(X + r, Y + r); g.lineTo(X - r, Y + r); g.closePath(); } g.stroke(); }); };

export const PAGES: Record<"about" | "academics" | "admissions" | "worksheets" | "contact" | "court", Spread> = {
  about: { // the school's tree, full size
    wall: (g, w, h) => { fill(g, w, h, "#ffd873", "#fff1c4"); g.save(); g.translate(w / 2, h * 0.5); g.fillStyle = "rgba(255,255,255,.38)"; for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -w * 0.08); g.lineTo(w, w * 0.08); g.fill(); } g.restore(); hills(g, w, h, 0.76, "#a9dcab", 0.04, 1); },
    floor: (g, w, h) => { lawn("#6fc067", "#7bca70")(g, w, h); g.fillStyle = "#5bad58"; g.beginPath(); g.ellipse(w / 2, h * 0.28, w * 0.27, h * 0.14, 0, 0, 7); g.fill(); },
    pieces: [
      pieceOf(0.6, 0, [L(wave(10, [1.4, 0.9, 1.7, 1.2, 1.9, 1.1]), "#4fae6f")]),
      pieceOf(1.45, 0, tree(4.85)),
      pieceOf(2.7, -3.75, bush(0.55, C.green, C.mint)), pieceOf(2.5, 3.9, bush(0.62, C.green, C.mint)),
      pieceOf(3.3, 2.7, [L(rect(-1.1, 0, 0.16, 0.72, 0.02), C.wood), L(rect(0.94, 0, 0.16, 0.72, 0.02), C.wood), L(rect(-1.25, 0.6, 2.5, 0.16, 0.04), C.coral, 0.1), L(rect(-1.25, 0.98, 2.5, 0.2, 0.05), C.coral, 0.03), L(rect(-1.25, 1.27, 2.5, 0.2, 0.05), C.coral, 0.03), L(rect(-0.95, 0.6, 0.12, 0.85, 0.02), C.wood), L(rect(0.83, 0.6, 0.12, 0.85, 0.02), C.wood)]),
      ...([[-3.9, 4.6, 0.95, C.pink], [-3.1, 5.0, 0.7, C.coral], [-2.3, 4.6, 0.9, C.plum], [1.5, 5.0, 0.7, C.sky], [2.4, 4.8, 0.95, C.pink], [3.3, 5.1, 0.65, C.plum], [4.1, 4.7, 0.9, C.coral]] as [number, number, number, string][]).map(([x, d, h, c]) => pieceOf(d, x, flower(h, c))),
    ],
  },
  academics: { // the classroom
    wall: (g, w, h) => { fill(g, w, h, "#ffe9c9"); g.fillStyle = "#ffdca8"; for (let i = 0; i < 20; i += 2) g.fillRect((w * i) / 20, 0, w / 20, h); g.fillStyle = "#f2b35c"; g.fillRect(0, h * 0.8, w, h * 0.03); },
    floor: (g, w, h) => { fill(g, w, h, "#e8a75f"); g.strokeStyle = "#d8944a"; g.lineWidth = w / 260; for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(0, (h * i) / 9); g.lineTo(w, (h * i) / 9); g.stroke(); } g.fillStyle = "#3aa5e8"; g.beginPath(); g.ellipse(w / 2, h * 0.66, w * 0.38, h * 0.25, 0, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = w / 120; g.stroke(); },
    pieces: [
      pieceOf(0.35, 0, Array.from({ length: 11 }, (_, i) => { const x = -4.3 + i * 0.86, y = 5.75 - 0.4 * (1 - Math.pow((i - 5) / 5, 2)); return L(poly([[x - 0.43, y], [x + 0.43, y], [x, y - 0.6]]), [C.coral, C.sun, C.sky, C.plum, C.mint][i % 5]); })),
      pieceOf(1.2, 0, [L(rect(-2.6, 0, 0.18, 1.5, 0.02), C.wood), L(rect(2.42, 0, 0.18, 1.5, 0.02), C.wood), L(rect(-3, 1.2, 6, 3.1, 0.12), C.wood, 0.03), L(rect(-2.8, 1.4, 5.6, 2.7, 0.06), "#17644c", 0.09), L(rect(-2.5, 1.12, 5, 0.14, 0.04), "#a56d40", 0.16), L(rect(-1.6, 1.24, 0.42, 0.1, 0.03), C.paper, 0.2), L(rect(-1.0, 1.24, 0.3, 0.1, 0.03), C.sun, 0.2)], [{ w: 5, h: 1.15, x: 0, y: 3.35, z: 0.16, draw: txt("1 + 2 = 3", "#fffdf6", 0.86) }, { w: 5, h: 0.95, x: 0, y: 2.1, z: 0.16, draw: txt("a  b  c  d", "#ffd968", 0.9) }]),
      pieceOf(2.6, -3.9, [L(rect(-0.55, 0, 1.1, 0.16, 0.05), C.wood), L(rect(-0.07, 0.1, 0.14, 0.5, 0.02), C.wood), L(circ(0, 1.45, 0.98), C.sky, 0.04), L(poly([[-0.62, 1.95], [-0.1, 2.15], [0.05, 1.75], [-0.25, 1.45], [-0.55, 1.5]]), C.mint, 0.09), L(poly([[0.1, 1.45], [0.6, 1.6], [0.55, 1.0], [0.25, 0.7], [0.05, 1.05]]), C.mint, 0.09)]),
      pieceOf(2.6, 3.9, [L(poly([[-0.55, 0.9], [0.55, 0.9], [0.4, 0], [-0.4, 0]]), C.coral, 0.05), ...[-0.55, -0.2, 0.2, 0.55].map((t, i) => L(poly([[-0.1, 0.85], [0.1, 0.85], [t * 1.6 + 0.12, 2.1 + (i % 2) * 0.5], [t * 1.6 - 0.1, 2.0 + (i % 2) * 0.5]]), i % 2 ? C.green : C.mint, 0.02 * i))]),
      blocks(3.9, 0, [block(-2.1, 0, "c", C.coral, 1.3), block(-0.65, 0, "a", C.plum, 1.3), block(0.8, 0, "t", C.green, 1.3)]),
      pieceOf(4.6, 3.3, [L(rect(-0.95, 0, 1.9, 0.36, 0.07), C.plum), L(rect(-0.8, 0.37, 1.7, 0.34, 0.07), C.sun), L(rect(-0.62, 0.1, 0.7, 0.1, 0.03), C.paper, 0.05), L(circ(-0.12, 1.06, 0.34), C.coral), L(circ(0.12, 1.06, 0.34), C.coral), L(rect(-0.03, 1.32, 0.06, 0.24, 0.02), C.wood, 0.03)]),
    ],
  },
  admissions: { // the open door
    wall: (g, w, h) => { fill(g, w, h, "#7fd0f6", "#d9f2fd"); dots(g, w, h * 0.5, "rgba(255,255,255,.2)", w / 26, w / 300); hills(g, w, h, 0.7, "#a9dcc0"); },
    floor: (g, w, h) => { lawn("#7cc65c", "#88d067")(g, w, h); g.fillStyle = "#f6deb0"; g.beginPath(); g.moveTo(w * 0.41, h * 0.2); g.lineTo(w * 0.59, h * 0.2); g.lineTo(w * 0.72, h); g.lineTo(w * 0.28, h); g.fill(); },
    pieces: [
      pieceOf(0.3, 3.4, [L(circ(0, 5, 0.75), C.sun)]), pieceOf(0.4, -3.3, [L(cloud(0, 4.9, 0.9), "#ffffff")]),
      pieceOf(0.75, 0, [L(rect(-1.4, 0, 2.8, 3.1, 0.05), "#ffd968"), L(rect(-0.9, 1.75, 0.75, 0.6, 0.05), C.sky, 0.05), L(rect(0.15, 1.75, 0.75, 0.6, 0.05), C.coral, 0.05), L(rect(-1.1, 0.7, 2.2, 0.12, 0.03), C.wood, 0.05)]),
      pieceOf(1.35, 0, [(() => { const s = rect(-4.1, 0, 8.2, 3.5, 0.06); s.holes.push((() => { const q = new THREE.Path(); q.moveTo(-1.05, 0.001); q.lineTo(1.05, 0.001); q.lineTo(1.05, 1.6); q.absarc(0, 1.6, 1.05, 0, Math.PI, false); q.lineTo(-1.05, 0.001); return q; })()); return L(s, C.paper); })(), L(poly([[-4.45, 3.42], [4.45, 3.42], [3.6, 4.5], [-3.6, 4.5]]), C.coral, 0.08), ...[-3.5, 2.1].flatMap((x) => [L(arch(x, 0.9, 1.4, 1.9), C.sky, 0.05), L(rect(x + 0.66, 0.9, 0.08, 1.85, 0.01), C.paper, 0.1), L(rect(x - 0.1, 0.76, 1.6, 0.16, 0.03), C.sun, 0.12)]), L(rect(-1.75, 3.02, 3.5, 0.68, 0.12), C.deep, 0.17)], [{ w: 3.3, h: 0.6, x: 0, y: 3.36, z: 0.24, draw: txt("Welcome", "#ffffff", 0.95) }]),
      pieceOf(1.75, -1.62, [L(rect(-0.52, 0, 1.04, 2.35, 0.08), C.green), L(rect(-0.36, 1.3, 0.72, 0.8, 0.06), C.mint, 0.05), L(rect(-0.36, 0.25, 0.72, 0.8, 0.06), C.mint, 0.05), L(circ(-0.38, 1.18, 0.07), C.sun, 0.1)]),
      pieceOf(1.75, 1.62, [L(rect(-0.52, 0, 1.04, 2.35, 0.08), C.green), L(rect(-0.36, 1.3, 0.72, 0.8, 0.06), C.mint, 0.05), L(rect(-0.36, 0.25, 0.72, 0.8, 0.06), C.mint, 0.05), L(circ(0.38, 1.18, 0.07), C.sun, 0.1)]),
      pieceOf(2.6, -3.9, bush(0.55, C.green, C.mint)), pieceOf(2.6, 3.9, bush(0.55, C.green, C.mint)),
      pieceOf(4.4, -2.9, bag(C.plum, C.lilac)), pieceOf(4.7, 2.7, bag(C.coral, "#ffb199")), pieceOf(4.3, 4.05, bag(C.sky, "#a9dcf8")),
    ],
  },
  worksheets: { // the desk
    wall: (g, w, h) => { fill(g, w, h, "#bfe6fb"); dots(g, w, h, "#d8f0fd", w / 16, w / 130); },
    floor: (g, w, h) => { fill(g, w, h, "#f0b878"); g.strokeStyle = "#e2a560"; g.lineWidth = w / 200; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0, h * (0.1 + i * 0.15)); g.bezierCurveTo(w * 0.3, h * (0.05 + i * 0.15), w * 0.6, h * (0.17 + i * 0.15), w, h * (0.09 + i * 0.15)); g.stroke(); } },
    pieces: [
      pieceOf(1.0, -2.9, sheetOf(C.plum).map((l) => l), [{ w: 1.9, h: 2.2, x: 0, y: 1.35, z: 0.08, draw: trace }]),
      pieceOf(1.0, 2.9, sheetOf(C.green), [{ w: 1.9, h: 2.2, x: 0, y: 1.35, z: 0.08, draw: shapes }]),
      pieceOf(1.9, 0, sheetOf(C.coral).map((l) => ({ ...l })), [{ w: 1.9, h: 2.2, x: 0, y: 1.35, z: 0.08, draw: sums }]),
      pieceOf(0.35, 0, [[-1.4, 4.6, 0.34], [1.5, 4.9, 0.3], [0, 5.3, 0.42], [-3.6, 4.9, 0.3], [3.7, 4.6, 0.34]].map(([x, y, r], i) => L(star(x, y, r), i % 2 ? C.sun : C.coral))),
      pieceOf(2.6, -4.25, pencil(3.0, C.sun)), pieceOf(2.6, 4.3, pencil(3.5, C.coral)),
      pieceOf(3.5, 2.6, jar(C.mint, [[-0.3, 2.4, C.coral], [0.05, 2.75, C.plum], [0.36, 2.2, C.sky]])),
      ...[C.coral, C.sun, C.green, C.sky, C.plum].map((c, i) => pieceOf(4.3 + (i % 2) * 0.15, -3.7 + i * 0.52, [L(rect(-0.2, 0, 0.4, 0.95, 0.04), c), L(poly([[-0.14, 0.94], [0.14, 0.94], [0.06, 1.22], [-0.06, 1.22]]), c), L(rect(-0.2, 0.18, 0.4, 0.09, 0), C.paper, 0.04, 0.02)])),
      pieceOf(5.45, 0.5, [L(rect(-3.4, 0, 6.8, 0.66, 0.06), C.paper), ...Array.from({ length: 27 }, (_, i) => L(rect(-3.2 + i * 0.245, i % 4 ? 0.46 : 0.3, 0.035, i % 4 ? 0.2 : 0.36, 0), C.navy, 0.05, 0.02))]),
    ],
  },
  contact: { // the map
    wall: (g, w, h) => { fill(g, w, h, "#6cc7f5", "#d4f0fd"); hills(g, w, h, 0.74, "#a4d9b6", 0.05, 3); },
    floor: (g, w, h) => { fill(g, w, h, "#bfe5a8"); g.fillStyle = "#a6d98b"; [[0.05, 0.08, 0.25, 0.3], [0.7, 0.55, 0.25, 0.36], [0.06, 0.62, 0.2, 0.3]].forEach(([x, y, a, b]) => { g.beginPath(); g.roundRect(w * x, h * y, w * a, h * b, 20); g.fill(); }); g.strokeStyle = "#5bb8ec"; g.lineWidth = w / 16; g.beginPath(); g.moveTo(w * 0.78, 0); g.bezierCurveTo(w * 0.7, h * 0.3, w * 0.98, h * 0.4, w, h * 0.5); g.stroke(); const road = (lw: number, c: string, dash: number[]) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash); g.beginPath(); g.moveTo(0, h * 0.5); g.bezierCurveTo(w * 0.3, h * 0.42, w * 0.6, h * 0.62, w, h * 0.74); g.moveTo(w * 0.42, 0); g.bezierCurveTo(w * 0.4, h * 0.4, w * 0.36, h * 0.7, w * 0.4, h); g.stroke(); }; road(w / 13, "#ffffff", []); road(w / 170, "#ffc22e", [w / 45, w / 60]); },
    pieces: [
      pieceOf(0.3, -3.4, [L(circ(0, 5, 0.72), C.sun)]), pieceOf(0.35, 2.6, [L(cloud(0, 5.1, 0.85), "#ffffff")]),
      pieceOf(0.7, 0, [L(wave(10, [1.3, 1.9, 1.1, 1.6, 1.2, 1.8]), "#4fae6f")]),
      pieceOf(1.35, 1.7, school(false).map((l) => l), [{ w: 2.9, h: 0.34, x: 0, y: 2.2, z: 0.3, draw: txt("VALENCIA ISLAMIC SCHOOL", "#ffffff", 0.66, C.deep) }]),
      pieceOf(2.35, -2.3, [L((() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.3, 0.9, 1.25, 1.6, 1.25, 2.6); s.absarc(0, 2.6, 1.25, 0, Math.PI, false); s.bezierCurveTo(-1.25, 1.6, -0.3, 0.9, 0, 0); return s; })(), C.coral), L(circ(0, 2.6, 0.56), C.paper, 0.06)]),
      pieceOf(3.1, 4.2, [L(rect(-0.16, 0, 0.32, 0.5, 0.03), C.ink), L(arch(-0.6, 0.4, 1.2, 1.95), "#d8412f", 0.03), L(rect(-0.36, 1.55, 0.72, 0.13, 0.05), C.ink, 0.09), L(rect(-0.36, 0.75, 0.72, 0.5, 0.05), C.paper, 0.09)]),
      pieceOf(3.4, -4.3, tree(2.5)),
      pieceOf(4.4, 1.3, [L(rect(-1.05, 0, 2.1, 1.35, 0.1), C.paper), L(poly([[-1.0, 1.3], [1.0, 1.3], [0, 0.55]]), "#e6eef0", 0.05), L(circ(0, 0.72, 0.2), C.coral, 0.1)]),
      pieceOf(5.1, -1.6, [L(rect(-0.42, 0, 0.84, 1.25, 0.14), C.navy), L(rect(-0.33, 0.17, 0.66, 0.9, 0.05), "#bfe6fb", 0.05), L(circ(0, 0.62, 0.2), "#25b35a", 0.09)]),
    ],
  },
  court: { // the padel court, still being built
    wall: (g, w, h) => { fill(g, w, h, "#57bdf2", "#d4f0fd"); dots(g, w, h * 0.5, "rgba(255,255,255,.18)", w / 26, w / 300); hills(g, w, h, 0.72, "#a9dcc0", 0.04, 1); },
    floor: (g, w, h) => { fill(g, w, h, "#8fd06a"); g.fillStyle = "#1f6fd0"; g.fillRect(w * 0.09, h * 0.14, w * 0.82, h * 0.66); g.strokeStyle = "#fff"; g.lineWidth = w / 130; const ln = (a: number, b: number, c: number, d: number) => { g.beginPath(); g.moveTo(w * a, h * b); g.lineTo(w * c, h * d); g.stroke(); }; ln(0.22, 0.14, 0.22, 0.8); ln(0.78, 0.14, 0.78, 0.8); ln(0.22, 0.47, 0.78, 0.47); g.strokeStyle = "rgba(255,255,255,.55)"; ln(0.5, 0.14, 0.5, 0.8); },
    pieces: [
      pieceOf(0.12, 3.4, [L(circ(0, 5.3, 0.72), C.sun)]), pieceOf(0.35, -2.8, [L(cloud(0, 5.2, 0.85), "#ffffff")]),
      pieceOf(0.6, 0, [L(wave(10, [1.5, 1.1, 1.7, 1.2, 1.8, 1.4]), "#4fae6f")]),
      // back wall: glass panels in a dark frame, mesh above
      pieceOf(0.95, 0, [...Array.from({ length: 5 }, (_, i) => L(rect(-4.0 + i * 1.62, 0.1, 1.5, 2.3, 0.03), i % 2 ? "#cdeafa" : "#bfe3f8")), ...Array.from({ length: 5 }, (_, i) => L(poly([[-3.7 + i * 1.62, 0.5], [-3.45 + i * 1.62, 0.5], [-2.85 + i * 1.62, 2.1], [-3.1 + i * 1.62, 2.1]]), "#eaf7fe", 0.05, 0.02)), ...Array.from({ length: 6 }, (_, i) => L(rect(-4.12 + i * 1.62, 0, 0.12, 3.4, 0.02), "#17324d", 0.05)), L(rect(-4.12, 2.4, 8.22, 0.1, 0.02), "#17324d", 0.06), L(rect(-4.12, 3.32, 8.22, 0.1, 0.02), "#17324d", 0.06), ...Array.from({ length: 26 }, (_, i) => L(rect(-3.95 + i * 0.31, 2.45, 0.03, 0.9, 0), "#3f6283")), L(rect(-4.05, 2.86, 8.1, 0.03, 0), "#3f6283")]),
      pieceOf(1.75, 0, [L(rect(-1.75, 0, 0.16, 1.7, 0.02), C.wood), L(rect(1.6, 0, 0.16, 1.7, 0.02), C.wood), L(rect(-2.15, 1.5, 4.3, 1.7, 0.14), C.sun, 0.06), L(rect(-2.02, 1.63, 4.04, 1.44, 0.1), C.ink, 0.1)], [{ w: 3.8, h: 0.6, x: 0, y: 2.66, z: 0.17, draw: txt("Our padel court", "#ffffff", 0.86) }, { w: 3.8, h: 0.5, x: 0, y: 2.03, z: 0.17, draw: txt("Being built now", "#ffc22e", 0.84) }]),
      // net
      pieceOf(3.0, 0, [L(rect(-4.2, 0, 0.12, 1.02, 0.03), "#17324d", 0.03), L(rect(4.08, 0, 0.12, 1.02, 0.03), "#17324d", 0.03), L(rect(-4.15, 0.84, 8.3, 0.13, 0.03), C.paper, 0.05), ...Array.from({ length: 33 }, (_, i) => L(rect(-4.0 + i * 0.25, 0.08, 0.025, 0.8, 0), "#24405c")), ...[0.12, 0.36, 0.6].map((y) => L(rect(-4.1, y, 8.2, 0.025, 0), "#24405c"))]),
      // bat and balls
      pieceOf(4.5, -1.5, [L(rect(-0.13, 0, 0.26, 0.75, 0.08), C.ink), (() => { const q = new THREE.Shape(); q.absellipse(0, 1.28, 0.62, 0.66, 0, Math.PI * 2, false, 0); return L(q, C.coral, 0.03); })(), ...([[-0.25, 1.05], [0, 1.0], [0.25, 1.05], [-0.33, 1.3], [-0.11, 1.25], [0.11, 1.25], [0.33, 1.3], [-0.22, 1.54], [0, 1.52], [0.22, 1.54]] as [number, number][]).map(([x, y]) => L(circ(x, y, 0.055), "#fff3d6", 0.09, 0.02))]),
      pieceOf(4.9, 0.2, [L(circ(0, 0.33, 0.33), "#d6ef3a"), L(rect(-0.3, 0.3, 0.6, 0.05, 0.02), C.paper, 0.05, 0.02)]), pieceOf(5.3, -0.55, [L(circ(0, 0.25, 0.25), "#d6ef3a"), L(rect(-0.22, 0.22, 0.44, 0.045, 0.02), C.paper, 0.05, 0.02)]),
      ...([[-3.7, 5.0], [2.3, 5.2], [3.8, 4.8]] as [number, number][]).map(([x, d]) => pieceOf(d, x, [L(rect(-0.42, 0, 0.84, 0.13, 0.04), "#ff7a2f"), L(poly([[-0.3, 0.12], [0.3, 0.12], [0.08, 0.95], [-0.08, 0.95]]), "#ff7a2f", 0.02), L(poly([[-0.22, 0.4], [0.22, 0.4], [0.16, 0.62], [-0.16, 0.62]]), C.paper, 0.07, 0.02)])),
    ],
  },
};
