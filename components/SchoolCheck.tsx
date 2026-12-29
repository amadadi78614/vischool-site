"use client";

import { useEffect, useRef, useState } from "react";
import { ANSWERS, LEVELS, type Answer, type Task } from "@/lib/check";
import { SITE } from "@/lib/site";
import { Picture, type Pic } from "./Pictures";

const TONES = ["#ffc22e", "#7cc9f2", "#8fd9a3", "#ff8f6e", "#c9b0f3", "#ffe08a"];

function Tap({ on, children, onClick, label, className = "" }: { on?: boolean; children: React.ReactNode; onClick: () => void; label: string; className?: string }) {
  return <button type="button" aria-label={label} aria-pressed={!!on} onClick={onClick} className={`sc-tap ${on ? "is-on" : ""} ${className}`}>{children}</button>;
}

function Show({ t, level }: { t: Task; level: "r" | "1" }) {
  const [hit, setHit] = useState<number[]>([]);
  const tap = (i: number) => setHit((h) => (h.includes(i) ? h : [...h, i]));
  const pick = (i: number) => setHit([i]);
  switch (t.show) {
    case "count": {
      const n = level === "r" ? 3 : 10;
      return <div className={`grid w-full gap-1.5 ${n === 3 ? "grid-cols-3" : "grid-cols-5"}`}>{Array.from({ length: n }, (_, i) => (
        <Tap key={i} label={`Mango ${i + 1}`} on={hit.includes(i)} onClick={() => tap(i)}><Picture n="mango" />{hit.includes(i) && <b className="sc-num">{hit.indexOf(i) + 1}</b>}</Tap>))}</div>;
    }
    case "big": return <div className="flex w-full items-center justify-center gap-1">{[17, 36, 25].map((s, i) => <Tap key={s} label={`Fish ${i + 1}`} on={hit[0] === i} onClick={() => pick(i)}><span style={{ width: `min(${s}vw, ${s * 4.4}px)`, display: "block" }}><Picture n="fish" /></span></Tap>)}</div>;
    case "more": return <div className="grid w-full max-w-md grid-cols-2 gap-3">{[4, 7].map((c, i) => <Tap key={c} label={`Box ${i + 1}`} on={hit[0] === i} onClick={() => pick(i)} className="sc-box"><span className="grid grid-cols-3 gap-1">{Array.from({ length: c }, (_, k) => <Picture key={k} n="ball" className="w-full" />)}</span></Tap>)}</div>;
    case "sound": return <div className="grid w-full max-w-lg grid-cols-3 gap-2">{(["bus", "moon", "fish"] as Pic[]).map((p, i) => <Tap key={p} label={p} on={hit[0] === i} onClick={() => pick(i)} className="sc-box"><Picture n={p} /></Tap>)}</div>;
    case "letters": return <div className="grid w-full grid-cols-7 gap-1.5">{[..."abcdefghijklmnopqrstuvwxyz"].map((c, i) => <Tap key={c} label={c} on={hit[0] === i} onClick={() => pick(i)} className="sc-letter">{c}</Tap>)}</div>;
    case "two": return <ol className="grid w-full grid-cols-2 gap-3 text-center text-xl font-extrabold">{["Clap your hands", "Touch your nose"].map((x, i) => <li key={x} className="rounded-3xl bg-white p-5"><span className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-ink text-2xl text-white">{i + 1}</span>{x}</li>)}</ol>;
    case "scene": return <div className="relative h-48 w-full max-w-sm rounded-3xl bg-white sm:h-56"><Picture n="rain" className="absolute left-[8%] top-3 w-[34%]" /><Picture n="mat" className="absolute bottom-0 right-[8%] w-[50%]" /><Picture n="cat" className="absolute bottom-[22%] right-[17%] w-[32%]" /><Picture n="ball" className="absolute bottom-3 left-[14%] w-[17%]" /></div>;
    case "shape": return <svg viewBox="0 0 200 200" className="h-48 sm:h-56" fill="none" aria-hidden="true"><circle cx="100" cy="100" r="78" stroke="#12302a" strokeOpacity=".25" strokeWidth="8" strokeDasharray="3 16" strokeLinecap="round" /><circle className="sc-draw" cx="100" cy="100" r="78" stroke="#12302a" strokeWidth="9" strokeLinecap="round" pathLength="1" transform="rotate(-90 100 100)" /></svg>;
    case "name": return <div className="w-full max-w-sm rounded-3xl bg-white px-6 py-8"><p className="font-semibold text-muted">My name is</p><div className="mt-10 border-b-[3px] border-ink" /></div>;
    case "story": return <div className="w-full rounded-3xl bg-white p-5 text-left text-lg leading-relaxed"><p>A cat sat under a mango tree. A ripe mango fell and rolled down the hill. The cat ran after it. At the bottom of the hill sat a hungry monkey. The monkey picked up the mango and shared it with the cat.</p></div>;
    default: return <div className="flex w-full max-w-sm items-end justify-center gap-6 rounded-3xl bg-white p-6"><svg viewBox="0 0 200 110" className="w-full" fill="none" stroke="#12302a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 24H74V38" /><path d="M36 24V12M26 12H46" /><path className="sc-water" d="M74 50V86" stroke="#2a93d5" strokeWidth="8" strokeDasharray="8 12" /><path d="M44 92H108Q104 106 90 106H62Q48 106 44 92Z" fill="#7cc9f2" /><rect x="130" y="60" width="50" height="34" rx="10" fill="#8fd9a3" /><circle cx="140" cy="42" r="7" /><circle cx="160" cy="30" r="10" /><circle cx="176" cy="46" r="5" /></svg></div>;
  }
}

export function SchoolCheck() {
  const [level, setLevel] = useState<"r" | "1" | null>(null);
  const [ans, setAns] = useState<Answer[]>([]);
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const L = level && LEVELS[level];
  const i = ans.length;
  const done = !!L && i >= L.tasks.length;
  useEffect(() => { if (moved.current) { head.current?.focus({ preventScroll: true }); scrollTo(0, 0); } moved.current = true; }, [level, i]);

  if (!L) return (
    <section className="sc" style={{ background: "#ffc22e" }}>
      <div className="sc-in">
        <div className="flex h-28 items-end justify-center gap-2 sm:h-36" aria-hidden="true">{(["ball", "cat", "kite"] as Pic[]).map((p, k) => <Picture key={p} n={p} className={`w-24 sm:w-32 ${["float-a", "", "float-c"][k]}`} />)}</div>
        <h1 ref={head} tabIndex={-1} className="mt-6 text-center text-[2.7rem] font-extrabold leading-[.98] outline-none sm:text-6xl">Is my child ready for school?</h1>
        <p className="mx-auto mt-4 max-w-md text-center text-lg">Sit with your child and try six small things together. You get ideas for ten minutes a day at home. It is free.</p>
        <p className="mt-7 text-center font-bold">My child is starting:</p>
        <div className="mx-auto mt-3 grid w-full max-w-md grid-cols-2 gap-3">
          {(["r", "1"] as const).map((k) => <button key={k} type="button" onClick={() => setLevel(k)} className="sc-start"><b>{LEVELS[k].label}</b><span>{LEVELS[k].age}</span></button>)}
        </div>
        <p className="mt-6 text-center">You do not give any names, and your answers stay on this phone.</p>
      </div>
    </section>
  );

  if (!done) {
    const t = L.tasks[i];
    return (
      <section className="sc" style={{ background: TONES[i] }}>
        <div className="sc-in" key={i}>
          <div className="flex items-center gap-3">
            <button type="button" className="sc-back" onClick={() => (i ? setAns(ans.slice(0, -1)) : setLevel(null))}>Back</button>
            <div className="flex flex-1 gap-1.5" role="img" aria-label={`Question ${i + 1} of ${L.tasks.length}`}>{L.tasks.map((x, k) => <span key={x.area} className={`h-2 flex-1 rounded-full ${k <= i ? "bg-ink" : "bg-ink/20"}`} />)}</div>
          </div>
          <h1 ref={head} tabIndex={-1} className="fade-up mt-6 text-[2rem] font-extrabold leading-[1.02] outline-none sm:text-5xl">{t.ask}</h1>
          <p className="mt-2.5 text-lg leading-snug">{t.how}</p>
          <div className="sc-stage"><Show t={t} level={level!} /></div>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Your answer">
            {ANSWERS.map(([v, label]) => <button key={v} type="button" className="sc-ans" onClick={() => setAns([...ans, v])}>{label}</button>)}
          </div>
        </div>
      </section>
    );
  }

  const good = L.tasks.filter((_, k) => ans[k] === 2);
  const work = L.tasks.map((t, k) => ({ t, a: ans[k], c: TONES[k] })).filter((x) => x.a !== 2).sort((a, b) => a.a - b.a);
  const url = typeof location === "undefined" ? "" : location.origin + "/school-check/";
  return (
    <section className="sc" style={{ background: "#f4faf5" }}>
      <div className="sc-in">
        <h1 ref={head} tabIndex={-1} className="text-[2.5rem] font-extrabold leading-none outline-none sm:text-6xl">
          {good.length === 6 ? "Your child did all six alone" : good.length ? `Your child did ${good.length} of 6 alone` : "Now you know where to start"}
        </h1>
        <p className="mt-3 text-lg text-muted">{good.length ? `Tell your child well done for: ${good.map((g) => g.area.toLowerCase()).join(", ")}.` : "Every child starts somewhere. Ten minutes a day makes a start."}</p>
        {work.length > 0 && <>
          <h2 className="mt-8 text-2xl font-extrabold">{work.length === 1 ? "Practise this at home" : "Practise these at home"}</h2>
          <p className="mt-1 text-muted">{work.length === 1 ? "Ten minutes a day." : "Ten minutes a day. Start with the first one, and move on when it gets easy."}</p>
          <ol className="mt-4 grid gap-2.5">{work.map(({ t, a, c }) => (
            <li key={t.area} className="fade-up rounded-3xl p-5" style={{ background: c }}><p className="flex items-baseline justify-between gap-3"><b className="font-display text-xl">{t.area}</b><span className="text-[.95rem] font-semibold">{a ? "With some help" : "Not yet"}</span></p><p className="mt-1.5 leading-relaxed">{t.practise}</p></li>))}</ol>
        </>}
        <p className="mt-6 leading-relaxed text-muted">This is a guide for home. It is not a test, and it does not decide whether a child may start school. Children learn at different speeds. If you are worried about how your child hears, sees, speaks or moves, talk to a teacher or your clinic.</p>
        <div className="mt-6 grid gap-2.5 sm:flex">
          <a className="btn btn-primary !py-4" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Is your child starting Grade R or Grade 1? Try these six small things together. It is free: ${url}`)}`}>Share with another parent</a>
          <button type="button" className="btn btn-ghost !py-4" onClick={() => { setAns([]); setLevel(null); }}>Start again</button>
        </div>
        <p className="mt-6 text-muted">From {SITE.name}</p>
      </div>
    </section>
  );
}
