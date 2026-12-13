"use client";

import { useRef } from "react";

// A school day, left to right. Native horizontal scrolling with snap; buttons for mouse and keyboard.
// Only the start and end times are fixed facts; the rest is the shape of the day.
const STEPS = [
  { time: "07:30", title: "Good morning", text: "Gates open, bags away and a warm welcome as the day begins.", c: "#ef6a4c" },
  { time: "Morning", title: "Duas and good manners", text: "Daily duas and adab for learners who take Islamic Studies, the optional part of the day.", c: "#8b5cb4" },
  { time: "Morning", title: "Numbers and patterns", text: "CAPS Mathematics: number sense, patterns and solving problems with real objects.", c: "#3b9fd6" },
  { time: "Break", title: "Run, play, share", text: "Mini-cricket, soccer and netball skills, and time to play with friends.", c: "#f5b83d" },
  { time: "Midday", title: "Stories and phonics", text: "English Home Language: reading, phonics, handwriting and listening.", c: "#3fbf7f" },
  { time: "Afternoon", title: "Create and explore", text: "Creative arts, computer literacy and Life Skills, with outings that bring lessons to life.", c: "#ef6a4c" },
  { time: "13:30", title: "Home time", text: "Learners go home at 13:30, or 11:30 on Fridays. The office stays open until 14:00.", c: "#4b2fc4" },
];

export function DayStrip() {
  const row = useRef<HTMLOListElement>(null);
  const move = (dir: number) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 16), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div>
      <div className="container-x flex items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-extrabold leading-[1] sm:text-6xl">A day at VIS</h2>
          <p className="mt-3 max-w-lg text-lg text-muted">From the morning welcome at 07:30 to home time at 13:30.</p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => move(-1)} className="day-btn" aria-label="Earlier in the day">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <button type="button" onClick={() => move(1)} className="day-btn" aria-label="Later in the day">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>
      <ol ref={row} className="day-row mt-10" tabIndex={0} aria-label="A school day, from morning to home time">
        {STEPS.map((s, i) => (
          <li key={s.title} className="day-card" style={{ ["--c" as string]: s.c }}>
            <span className="day-time">{s.time}</span>
            <h3 className="mt-auto text-2xl font-bold leading-tight sm:text-3xl">{s.title}</h3>
            <p className="mt-2 text-muted">{s.text}</p>
            <span className="day-step" aria-hidden="true">{i + 1} of {STEPS.length}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
