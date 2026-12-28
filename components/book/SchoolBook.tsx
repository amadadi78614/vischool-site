"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SITE, waLink } from "@/lib/site";
import { OpenStatus } from "@/components/Live";
import { IconArrow, IconWhatsApp } from "@/components/Icons";
import type { Stage } from "./stage";

// Only the start and end times are fixed facts; the rest is the shape of the day.
export const DAY = [
  { time: "07:30", title: "Good morning", text: "", bg: "#0b5e43" },
  { time: "Morning", title: "Duas and good manners", text: "Daily duas and adab for learners who take Islamic Studies, the optional part of the day.", bg: "#4d3192" },
  { time: "Morning", title: "Numbers and patterns", text: "CAPS Mathematics: number sense, patterns and solving problems with real objects.", bg: "#175fa6" },
  { time: "Break", title: "Run, play, share", text: "Mini-cricket, soccer and netball skills, and time to play with friends.", bg: "#17693a" },
  { time: "Midday", title: "Stories and phonics", text: "English Home Language: reading, phonics, handwriting and listening.", bg: "#0b6563" },
  { time: "Afternoon", title: "Create and explore", text: "Creative arts, computer literacy and Life Skills, with outings that bring lessons to life.", bg: "#a12a60" },
  { time: "13:30", title: "Home time", text: "Learners go home at 13:30, or 11:30 on Fridays. The office stays open until 14:00.", bg: "#a83c1c" },
];

export function SchoolBook() {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [at, setAt] = useState(0);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const el = root.current, c = cv.current;
    if (!el || !c) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stage: Stage | null = null, dead = false, i = 0;
    const read = () => {
      const run = el.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(1, run))) * (DAY.length - 1);
      const n = Math.round(p);
      stage?.set(reduced ? n : p);
      if (n !== i) { i = n; setAt(n); }
    };
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    Promise.all([import("./stage"), import("./scenes")])
      .then(([m, d]) => m.createStage(c, d.SPREADS, { reduced, onReady: () => { c.style.opacity = "1"; } }))
      .then((s) => { if (dead) { s.dispose(); return; } stage = s; read(); s.open(); })
      .catch(() => { if (!dead) setFlat(true); });
    read();
    return () => { dead = true; removeEventListener("scroll", read); removeEventListener("resize", read); stage?.dispose(); };
  }, []);

  const go = (n: number) => {
    const el = root.current; if (!el) return;
    const run = el.offsetHeight - innerHeight;
    scrollTo({ top: el.offsetTop + (run * n) / (DAY.length - 1), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section ref={root} className={`book ${flat ? "book-flat" : ""}`} aria-label="A day at Valencia Islamic School" data-chapter={at > 0 && !flat} style={{ ["--bg" as string]: DAY[at].bg }}>
      <div className="book-pin">
        <canvas ref={cv} className="book-canvas" aria-hidden="true" />
        {flat && <img src="/book.webp" alt="" className="book-still" />}
        <div className="book-copy">
          <div className="book-panel" data-on={at === 0 || flat}>
            <div className="book-pills flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sun px-3 py-1.5 text-sm font-bold text-ink">Admissions open for {SITE.admissionsYear}</span>
              <OpenStatus dark />
            </div>
            <h1 className="mt-3 text-[2.3rem] font-extrabold leading-[0.96] sm:mt-5 sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">Nurturing minds, building character</h1>
            <p className="mt-3 max-w-md text-base leading-relaxed text-white/85 sm:mt-5 sm:text-lg">
              A Foundation Phase school for Grade RR to Grade 3 in Valencia Park, Mbombela. The CAPS curriculum, with optional Islamic Studies.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-7">
              <Link href="/admissions/#enquire" className="btn btn-sun">Enquire for {SITE.admissionsYear} <IconArrow /></Link>
              <a href={waLink(`Hello ${SITE.short}, I would like to ask about admissions for ${SITE.admissionsYear}.`)} target="_blank" rel="noopener noreferrer" className="btn !hidden text-white ring-2 ring-inset sm:!inline-flex ring-white/40 hover:ring-white">
                <IconWhatsApp className="h-5 w-5" /> WhatsApp
              </a>
            </div>
          </div>
          {DAY.slice(1).map((s, k) => (
            <div key={s.title} className="book-panel" data-on={at === k + 1 || flat}>
              <p className="text-lg font-bold text-sun sm:text-xl">{s.time}</p>
              <h2 className="mt-1 text-[2.5rem] font-extrabold leading-none sm:text-6xl lg:text-[3.4rem] xl:text-[3.8rem]">{s.title}</h2>
              <p className="mt-3 max-w-md text-lg leading-relaxed text-white/85 sm:mt-5 sm:text-xl">{s.text}</p>
              {k === DAY.length - 2 && !flat && <Link href="/admissions/#enquire" className="btn btn-sun mt-5 sm:mt-7">Enquire for {SITE.admissionsYear} <IconArrow /></Link>}
            </div>
          ))}
        </div>
        <nav className="container-x !px-3 sm:!px-6 book-nav" aria-label="Parts of the school day">
          {DAY.map((s, k) => (
            <button key={s.title} type="button" onClick={() => go(k)} aria-label={`${s.time}: ${s.title}`} aria-current={at === k ? "step" : undefined}><i /></button>
          ))}
          <span className="book-hint">{at === 0 ? <>Scroll<span className="hidden sm:inline"> to turn the page</span></> : <span className="hidden sm:inline">{DAY[at].time}</span>}</span>
        </nav>
      </div>
    </section>
  );
}
