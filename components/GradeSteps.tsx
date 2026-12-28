"use client";

import { useEffect, useRef } from "react";
import { GRADES, SITE } from "@/lib/site";
import { Bird, GradeArt } from "./GradeArt";

/** The five grades as steps. They rise once when they come into view and a bird hops up them; point at a step and it plays again. */
export function GradeSteps() {
  const ol = useRef<HTMLOListElement>(null);
  const bird = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = ol.current, b = bird.current;
    if (!list || !b || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const li = [...list.querySelectorAll("li")];
    const wide = matchMedia("(min-width: 1024px)");
    let at = 0, done = false, dead = false, hop: Animation | null = null;
    const timers: number[] = [];
    const spot = (i: number) => [li[i].offsetLeft + li[i].offsetWidth - 78, li[i].offsetTop - 50];
    const put = (i: number) => { const [x, y] = spot(i); b.style.transform = `translate(${x}px,${y}px)`; at = i; };
    const go = (i: number) => {
      const [x0, y0] = spot(at), [x1, y1] = spot(i), top = Math.min(y0, y1) - 34;
      put(i);
      hop?.cancel();
      hop = b.animate([
        { transform: `translate(${x0}px,${y0}px)`, easing: "cubic-bezier(.2,.7,.4,1)" },
        { transform: `translate(${(x0 + x1) / 2}px,${top}px)`, easing: "cubic-bezier(.6,0,.8,.4)" },
        { transform: `translate(${x1}px,${y1}px)` },
      ], 460);
      return hop.finished.catch(() => {});
    };
    const play = (el: HTMLElement) => { el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); };
    list.classList.add("wait");
    const io = new IntersectionObserver((es) => {
      if (wide.matches) {
        if (done || !es.some((e) => e.target === list && e.isIntersecting)) return;
        done = true; io.disconnect();
        li.forEach((el, i) => timers.push(window.setTimeout(() => el.classList.add("up", "on"), i * 170)));
        timers.push(window.setTimeout(async () => {
          put(0); b.classList.add("in");
          for (let i = 1; i < li.length && !dead; i++) { await new Promise((r) => timers.push(window.setTimeout(r, 170))); await go(i); }
          b.classList.add("rest");
        }, 1150));
      } else es.forEach((e) => { if (e.target !== list && e.isIntersecting) { e.target.classList.add("up", "on"); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    [list, ...li].forEach((el) => io.observe(el)); // the row itself too: a clipped step never counts as visible
    const over = (e: Event) => {
      const el = (e.target as HTMLElement).closest("li"); const i = li.indexOf(el as HTMLLIElement);
      if (i < 0 || !el!.classList.contains("up")) return;
      if (e.type === "click" || (e as PointerEvent).pointerType === "mouse") play(el!);
      if (wide.matches && b.classList.contains("rest") && i !== at) go(i);
    };
    li.forEach((el) => el.addEventListener("pointerenter", over));
    list.addEventListener("click", over);
    const size = () => { hop?.cancel(); put(at); if (list.querySelector(".up")) li.forEach((el) => el.classList.add("up", "on")); };
    addEventListener("resize", size);
    return () => {
      dead = true; io.disconnect(); hop?.cancel(); timers.forEach(clearTimeout);
      li.forEach((el) => { el.removeEventListener("pointerenter", over); el.classList.remove("up", "on"); });
      list.removeEventListener("click", over); removeEventListener("resize", size); list.classList.remove("wait"); b.classList.remove("in", "rest");
    };
  }, []);
  return (
    <section className="bg-paper pt-20 sm:pt-28" aria-labelledby="grades-title">
      <div className="container-x">
        <h2 id="grades-title" className="max-w-3xl text-4xl font-extrabold leading-none sm:text-6xl">Five grades, one school</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">Your child can start in Grade RR and stay with us to the end of Grade 3.</p>
        <div className="relative mt-10 sm:mt-14">
          <ol className="steps" ref={ol}>
            {GRADES.map((g, i) => (
              <li key={g.name} style={{ background: g.color, ["--n" as string]: i }}>
                <div className="step-text">
                  <h3 className="text-3xl font-extrabold leading-none lg:text-[2rem]">{g.name}</h3>
                  <p className="mt-2 font-bold">Turning {g.turns} by 30 June</p>
                  <p className="mt-1.5">{g.line}</p>
                </div>
                <GradeArt i={i} />
              </li>
            ))}
          </ol>
          <div className="step-bird" ref={bird}><Bird /></div>
        </div>
      </div>
      <span className="sr-only">Ages are for the year your child starts, for example {SITE.admissionsYear}.</span>
    </section>
  );
}
