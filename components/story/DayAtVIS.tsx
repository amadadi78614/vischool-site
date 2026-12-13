"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Tree } from "./World";

gsap.registerPlugin(ScrollTrigger);

// What a day includes. Only the start and end times are fixed facts; the rest is the shape of the day.
const STEPS = [
  { time: "07:30", title: "Hello, good morning", text: "Gates open, bags away and a warm welcome as the day begins.", c: "#ef6a4c", icon: "sun" },
  { time: "Morning", title: "Duas and good manners", text: "Daily duas and adab for learners taking Islamic Studies, the optional part of the day.", c: "#8b5cb4", icon: "moon" },
  { time: "Morning", title: "Numbers and patterns", text: "CAPS Mathematics: number sense, patterns and solving problems with real objects.", c: "#3b9fd6", icon: "abacus" },
  { time: "Break", title: "Run, play, share", text: "Mini-cricket, soccer and netball skills, and time to play with friends.", c: "#f5b83d", icon: "ball" },
  { time: "Midday", title: "Stories and phonics", text: "English Home Language: reading, phonics, handwriting and listening.", c: "#2f8f5b", icon: "book" },
  { time: "Afternoon", title: "Create and explore", text: "Creative arts, computer literacy and Life Skills, with outings that bring lessons to life.", c: "#ef6a4c", icon: "paint" },
  { time: "13:30", title: "Home time", text: "Learners go home at 13:30 (11:30 on Fridays). The office stays open until 14:00.", c: "#0d4a37", icon: "home" },
];

const SKY = ["#ffe2c4", "#fde9cf", "#d7ecf7", "#c7e6f6", "#cde8f3", "#fde3bd", "#ffd2a6"];

function Icon({ name }: { name: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "sun": return <svg viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
    case "moon": return <svg viewBox="0 0 24 24" {...p}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>;
    case "abacus": return <svg viewBox="0 0 24 24" {...p}><path d="M4 3v18M20 3v18M4 8h16M4 16h16" /><circle cx="8" cy="8" r="1.6" /><circle cx="12" cy="8" r="1.6" /><circle cx="15" cy="16" r="1.6" /><circle cx="9" cy="16" r="1.6" /></svg>;
    case "ball": return <svg viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="9" /><path d="M5 7c4 2 4 8 0 10M19 7c-4 2-4 8 0 10" /></svg>;
    case "book": return <svg viewBox="0 0 24 24" {...p}><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z" /><path d="M12 6v14" /></svg>;
    case "paint": return <svg viewBox="0 0 24 24" {...p}><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.3-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></svg>;
    default: return <svg viewBox="0 0 24 24" {...p}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>;
  }
}

export function DayAtVIS() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("vis-day-static"); return; }

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".vis-step");
      const dots = gsap.utils.toArray<HTMLElement>(".vis-dot");
      const sun = el.querySelector<SVGGElement>(".vis-day-sun");
      const sky = el.querySelector<HTMLElement>(".vis-day-sky");
      const n = STEPS.length;
      gsap.set(cards, { autoAlpha: 0, y: 40 });
      gsap.set(cards[0], { autoAlpha: 1, y: 0 });
      let cur = 0;
      const show = (i: number) => {
        if (i === cur) return;
        gsap.to(cards[cur], { autoAlpha: 0, y: i > cur ? -40 : 40, duration: 0.45, ease: "power2.in", overwrite: true });
        gsap.fromTo(cards[i], { autoAlpha: 0, y: i > cur ? 40 : -40 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", delay: 0.12, overwrite: true });
        dots.forEach((d, k) => d.classList.toggle("on", k <= i));
        cur = i;
      };
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${innerHeight * (n - 0.5)}`,
        pin: ".vis-day-pin",
        scrub: true,
        onUpdate: (st) => {
          const p = st.progress;
          // sun follows an arc from dawn to afternoon
          const a = Math.PI * (1 - (0.08 + p * 0.84));
          if (sun) gsap.set(sun, { attr: { transform: `translate(${640 + Math.cos(a) * 360} ${430 - Math.sin(a) * 200})` } });
          const f = p * (SKY.length - 1), k = Math.min(SKY.length - 2, Math.floor(f));
          if (sky) sky.style.background = `linear-gradient(180deg, ${gsap.utils.interpolate(SKY[k], SKY[k + 1], f - k)} 0%, #fbf7ef 100%)`;
          show(Math.min(n - 1, Math.floor(p * n * 0.999)));
        },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="day" className="vis-day relative" aria-labelledby="vis-day-title">
      <div className="vis-day-pin relative h-[100svh] overflow-hidden">
        <div className="vis-day-sky absolute inset-0" style={{ background: `linear-gradient(180deg, ${SKY[0]} 0%, #fbf7ef 100%)` }} />
        <svg className="absolute inset-x-0 bottom-0 h-[55%] w-full lg:h-[62%]" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g className="vis-day-sun" transform="translate(140 400)">
            <circle r="46" fill="#f5b83d" />
            <circle r="64" fill="#f5b83d" opacity=".25" />
          </g>
          <path d="M0 400 C180 340 360 380 520 395 S820 350 1000 370 V500 H0Z" fill="#9fcb8a" />
          <path d="M0 450 C240 420 520 445 760 435 S920 430 1000 440 V500 H0Z" fill="#2f8f5b" />
          <g transform="translate(540 268) scale(1.7)"><Tree /></g>
          <g transform="translate(300 330)">
            <rect x="0" y="30" width="130" height="62" rx="4" fill="#fffdf8" />
            <path d="M-8 33 L65 0 L138 33Z" fill="#ef6a4c" />
            <rect x="52" y="52" width="26" height="40" rx="13" fill="#0d4a37" />
          </g>
        </svg>

        <div className="container-x relative z-10 flex h-full flex-col pt-24 lg:pt-28">
          <span className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-coral" /> A school day at VIS</span>
          <h2 id="vis-day-title" className="mt-3 max-w-xl text-4xl font-semibold leading-[1.02] sm:text-6xl">From good morning to home time</h2>

          <div className="relative mt-6 max-w-md flex-1 sm:mt-8">
            {STEPS.map((s, i) => (
              <article key={s.title} className="vis-step card absolute inset-x-0 top-0 p-6 sm:p-7" aria-label={`${s.time}: ${s.title}`}>
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl text-white" style={{ background: s.c }}>
                    <span className="h-6 w-6"><Icon name={s.icon} /></span>
                  </span>
                  <span className="text-sm font-bold uppercase tracking-[0.14em]" style={{ color: s.c }}>{s.time}</span>
                  <span className="ml-auto text-xs font-semibold text-muted">{i + 1} / {STEPS.length}</span>
                </div>
                <h3 className="mt-4 text-2xl font-semibold sm:text-3xl">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </article>
            ))}
          </div>

          <div className="mb-6 flex gap-1.5 rounded-full bg-paper/85 p-2 shadow-soft backdrop-blur sm:mb-10" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span key={s.title} className={`vis-dot h-1.5 flex-1 rounded-full bg-ink/10 ${i === 0 ? "on" : ""}`} style={{ ["--c" as string]: s.c }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
