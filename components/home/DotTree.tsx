"use client";

import { useEffect, useRef } from "react";

// The VIS tree, rebuilt from small dots. On load the dots drift down like jacaranda
// blossoms and gather into the canopy. Move the pointer through them and they part;
// tap or click and the tree shakes. One canvas, and it stops drawing once everything is still.

const LEAVES: [number, number, number, string][] = [
  [50, 18, 7, "#ef6a4c"], [36, 22, 6.5, "#f5b83d"], [64, 22, 6.5, "#3b9fd6"],
  [26, 32, 6, "#c9b8ff"], [43, 31, 6.5, "#3fbf7f"], [57, 31, 6.5, "#ef6a4c"], [74, 32, 6, "#f5b83d"],
  [20, 45, 5.5, "#3b9fd6"], [33, 43, 6, "#ef6a4c"], [50, 43, 7, "#f5b83d"], [67, 43, 6, "#c9b8ff"], [80, 45, 5.5, "#3fbf7f"],
  [27, 56, 5, "#f5b83d"], [40, 54, 5.5, "#3b9fd6"], [60, 54, 5.5, "#3fbf7f"], [73, 56, 5, "#ef6a4c"],
];

type Dot = { tx: number; ty: number; x: number; y: number; vx: number; vy: number; r: number; c: string; delay: number };

export function DotTree({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, S = 1, ox = 0, oy = 0, dpr = 1;
    let dots: Dot[] = [];
    let raf = 0, t0 = 0, trunk = 0, visible = true;
    const pointer = { x: -9999, y: -9999, on: false };

    // canopy: a small sunflower of dots inside each leaf circle
    const build = () => {
      const out: Dot[] = [];
      LEAVES.forEach(([cx, cy, r, c], li) => {
        const n = Math.round(r * 1.9);
        for (let k = 0; k < n; k++) {
          const a = k * 2.39996, d = Math.sqrt((k + 0.5) / n) * r * 0.92;
          out.push({ tx: cx + Math.cos(a) * d, ty: cy + Math.sin(a) * d, x: 0, y: 0, vx: 0, vy: 0, r: 1.55 + ((k * 7 + li) % 3) * 0.35, c, delay: Math.random() * 0.9 + li * 0.02 });
        }
      });
      return out;
    };

    const size = () => {
      const b = cv.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      W = b.width; H = b.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      S = Math.min(W, H) / 100;            // tree units -> px
      ox = (W - 100 * S) / 2; oy = (H - 100 * S) / 2;
    };

    const place = (fromSky: boolean) => {
      dots.forEach((d) => {
        const tx = ox + d.tx * S, ty = oy + d.ty * S;
        if (fromSky) { d.x = ox + Math.random() * 100 * S; d.y = -20 - Math.random() * H * 0.6; d.vx = 0; d.vy = 0; }
        else { d.x = tx; d.y = ty; }
      });
    };

    const drawTrunk = (p: number) => {
      ctx.save();
      ctx.lineCap = "round"; ctx.strokeStyle = "#f3d9a4"; ctx.lineWidth = 5 * S;
      ctx.setLineDash([200 * S]); ctx.lineDashOffset = 200 * S * (1 - p);
      ctx.beginPath();
      ctx.moveTo(ox + 50 * S, oy + 92 * S); ctx.bezierCurveTo(ox + 49 * S, oy + 80 * S, ox + 49 * S, oy + 70 * S, ox + 50 * S, oy + 58 * S);
      ctx.moveTo(ox + 50 * S, oy + 74 * S); ctx.bezierCurveTo(ox + 44 * S, oy + 68 * S, ox + 38 * S, oy + 66 * S, ox + 32 * S, oy + 63 * S);
      ctx.moveTo(ox + 50 * S, oy + 68 * S); ctx.bezierCurveTo(ox + 56 * S, oy + 63 * S, ox + 62 * S, oy + 61 * S, ox + 68 * S, oy + 59 * S);
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      drawTrunk(trunk);
      for (const d of dots) {
        ctx.fillStyle = d.c;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r * S, 0, Math.PI * 2); ctx.fill();
      }
    };

    const step = (now: number) => {
      raf = 0;
      const t = (now - t0) / 1000;
      trunk = Math.min(1, t / 0.7);
      let energy = trunk < 1 ? 1 : 0;
      for (const d of dots) {
        if (t < d.delay + 0.5) { // drifting down, swaying like a blossom
          d.vy += 0.18; d.vy *= 0.9; d.vx = Math.sin(now / 300 + d.delay * 9) * 0.6;
          d.x += d.vx; d.y += d.vy; energy += 1;
          continue;
        }
        const tx = ox + d.tx * S, ty = oy + d.ty * S;
        let ax = (tx - d.x) * 0.06, ay = (ty - d.y) * 0.06;
        if (pointer.on) {
          const dx = d.x - pointer.x, dy = d.y - pointer.y, dist = Math.hypot(dx, dy), R = 16 * S;
          if (dist < R && dist > 0.01) { const f = (1 - dist / R) * 2.2; ax += (dx / dist) * f; ay += (dy / dist) * f; }
        }
        d.vx = (d.vx + ax) * 0.82; d.vy = (d.vy + ay) * 0.82;
        d.x += d.vx; d.y += d.vy;
        energy += Math.abs(d.vx) + Math.abs(d.vy) + Math.abs(tx - d.x) * 0.02 + Math.abs(ty - d.y) * 0.02;
      }
      draw();
      if (visible && (energy > 0.4 || pointer.on)) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf && visible && !reduced) raf = requestAnimationFrame(step); };

    dots = build();
    size();
    if (reduced) { place(false); trunk = 1; draw(); }
    else { place(true); t0 = performance.now(); wake(); }

    const host = cv.parentElement as HTMLElement;
    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top; pointer.on = e.pointerType === "mouse";
      wake();
    };
    const onLeave = () => { pointer.on = false; wake(); };
    const shake = (e: PointerEvent) => {
      if (reduced) return;
      const b = cv.getBoundingClientRect();
      const px = e.clientX - b.left, py = e.clientY - b.top;
      for (const d of dots) {
        const dx = d.x - px, dy = d.y - py, dist = Math.max(20, Math.hypot(dx, dy));
        d.vx += (dx / dist) * 14 + (Math.random() - 0.5) * 6; d.vy += (dy / dist) * 14 - 4;
      }
      wake();
    };
    const onResize = () => { size(); if (!raf) { place(false); draw(); } };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); });
    io.observe(cv);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    cv.addEventListener("pointerdown", shake);
    addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave);
      cv.removeEventListener("pointerdown", shake); removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
