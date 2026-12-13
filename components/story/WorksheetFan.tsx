"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WORKSHEETS } from "@/lib/site";
import { IconArrow } from "@/components/Icons";

gsap.registerPlugin(ScrollTrigger);

const TINT = ["#3b9fd6", "#ef6a4c", "#8b5cb4"];

function Sheet({ i }: { i: number }) {
  // simple drawn worksheet faces: sums, tracing letters, a dua tracing line
  if (i === 0)
    return (
      <svg viewBox="0 0 120 120" className="w-full">
        {[0, 1, 2].map((r) => (
          <g key={r} transform={`translate(8 ${10 + r * 36})`}>
            {Array.from({ length: r + 2 }).map((_, k) => <circle key={k} cx={8 + k * 12} cy="12" r="5" fill="#3b9fd6" opacity=".8" />)}
            <text x="62" y="17" fontSize="14" fontWeight="700" fill="#16241e">+ {r + 1} =</text>
            <rect x="96" y="2" width="20" height="20" rx="4" fill="none" stroke="#16241e" strokeOpacity=".3" strokeDasharray="3 3" />
          </g>
        ))}
      </svg>
    );
  if (i === 1)
    return (
      <svg viewBox="0 0 120 120" className="w-full">
        <circle cx="60" cy="34" r="22" fill="#ef6a4c" opacity=".18" />
        <circle cx="60" cy="30" r="9" fill="none" stroke="#ef6a4c" strokeWidth="3" />
        <path d="M44 56c4-10 28-10 32 0" fill="none" stroke="#ef6a4c" strokeWidth="3" strokeLinecap="round" />
        {[78, 96].map((y) => <path key={y} d={`M12 ${y}h96`} stroke="#16241e" strokeOpacity=".25" strokeDasharray="4 4" />)}
        <text x="14" y="92" fontSize="16" fontWeight="700" fill="#16241e" opacity=".35" letterSpacing="2">My name</text>
      </svg>
    );
  return (
    <svg viewBox="0 0 120 120" className="w-full">
      <path d="M60 18c10 8 22 10 22 26a22 22 0 0 1-44 0c0-16 12-18 22-26z" fill="#8b5cb4" opacity=".2" />
      <path d="M60 30v24M50 42h20" stroke="#8b5cb4" strokeWidth="3" strokeLinecap="round" />
      {[80, 98].map((y) => <path key={y} d={`M12 ${y}h96`} stroke="#16241e" strokeOpacity=".25" strokeDasharray="4 4" />)}
      <text x="108" y="94" fontSize="15" fill="#16241e" opacity=".35" textAnchor="end">بِسْمِ ٱللَّٰهِ</text>
    </svg>
  );
}

export function WorksheetFan() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const spread = innerWidth < 640 ? 70 : 96;
    const to = { xPercent: -50, x: (i: number) => (i - 1) * spread, y: (i: number) => (i === 1 ? 0 : 16), rotate: (i: number) => (i - 1) * 12 };
    const ctx = gsap.context(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { gsap.set(".vis-sheet", to); return; }
      gsap.fromTo(".vis-sheet", { xPercent: -50, x: 0, y: 40, rotate: 0 }, {
        ...to, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", end: "top 40%", scrub: 0.6 },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const sheets = WORKSHEETS.slice(0, 3);
  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-sand p-8 sm:p-14">
      <div className="dot-grid absolute inset-0 opacity-60" aria-hidden />
      <div className="relative grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="eyebrow">Worksheets</span>
          <h2 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">Practice at home with our teachers&apos; worksheets</h2>
          <p className="mt-4 text-lg text-muted">Printable worksheets for Grade RR to Grade 3, made by VIS teachers and aligned to CAPS. R10 each.</p>
          <Link href="/learning-shelf/" className="btn btn-primary mt-8">Browse worksheets <IconArrow /></Link>
        </div>
        <div ref={root} className="relative mx-auto h-64 w-full max-w-sm sm:h-80">
          {sheets.map((w, i) => (
            <div
              key={w.id}
              className="vis-sheet absolute left-1/2 top-2 w-40 rounded-2xl bg-white p-3 shadow-lift ring-1 ring-ink/5 sm:w-48"
              style={{ zIndex: i === 1 ? 3 : 1, transform: "translateX(-50%)" }}
            >
              <div className="h-1.5 w-10 rounded-full" style={{ background: TINT[i] }} />
              <div className="mt-2"><Sheet i={i} /></div>
              <p className="mt-1 truncate text-sm font-semibold">{w.title}</p>
              <p className="text-xs text-muted">{w.grade} · R{w.price}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
