"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE } from "@/lib/site";
import { Greeting, OpenStatus } from "@/components/Live";
import { IconArrow } from "@/components/Icons";
import { Tree, World } from "./World";

gsap.registerPlugin(ScrollTrigger);

const TILES = [
  { t: "A", c: "#ef6a4c", x: "60%", y: "10%", r: -10, d: 0.6 },
  { t: "b", c: "#3b9fd6", x: "56%", y: "54%", r: 8, d: 0.9 },
  { t: "3", c: "#8b5cb4", x: "93%", y: "42%", r: -6, d: 0.5 },
  { t: "ب", c: "#2f8f5b", x: "84%", y: "30%", r: 12, d: 1.1, ar: true },
  { t: "c", c: "#f5b83d", x: "88%", y: "10%", r: -8, d: 0.7 },
  { t: "1", c: "#0d4a37", x: "70%", y: "24%", r: 6, d: 0.8 },
];

export function StoryHero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = matchMedia("(max-width: 1023px)").matches;
    const seen = (() => { try { return sessionStorage.getItem("vis-intro") === "1"; } catch { return false; } })();

    const ctx = gsap.context(() => {
      const loader = el.querySelector<HTMLElement>(".vis-loader");
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (loader && !seen && !reduced) {
        try { sessionStorage.setItem("vis-intro", "1"); } catch { /* private mode */ }
        intro
          .fromTo(".vis-loader .vis-trunk", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" })
          .from(".vis-loader circle", { scale: 0, duration: 0.5, stagger: 0.035, ease: "back.out(2.4)" }, "-=0.2")
          .from(".vis-loader-name span", { yPercent: 110, duration: 0.6, stagger: 0.06 }, "-=0.45")
          .to(loader, { clipPath: "circle(0% at 50% 45%)", duration: 0.9, ease: "power4.inOut" }, "+=0.25")
          .set(loader, { display: "none" });
      } else if (loader) {
        loader.style.display = "none";
      }

      if (!reduced) {
        intro
          .from(".vis-world [data-depth]", { yPercent: (i) => 10 + i * 4, opacity: 0, duration: 1.1, stagger: 0.08 }, seen ? 0 : "-=0.55")
          .from(".vis-hero-tree .vis-leaf", { scale: 0, duration: 0.5, stagger: 0.03, ease: "back.out(2.6)" }, "-=0.6")
          .from(".vis-h1 .vis-line > span", { yPercent: 110, duration: 0.9, stagger: 0.09, ease: "power4.out" }, "-=0.9")
          .from(".vis-fade", { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 }, "-=0.6")
          .from(".vis-tile", { scale: 0, rotate: 0, opacity: 0, duration: 0.7, stagger: 0.06, ease: "back.out(2)" }, "-=0.6")
          .fromTo(".vis-underline path", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, "-=0.5");

        // scroll: layers drift at their own depth, text lifts away
        el.querySelectorAll<SVGGElement>(".vis-world [data-depth]").forEach((g) => {
          const d = parseFloat(g.dataset.depth || "0");
          gsap.to(g, { yPercent: -d * 14, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
        });
        gsap.to(".vis-copy", { y: -80, opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "70% top", scrub: true } });
        gsap.to(".vis-rays", { rotate: 360, transformOrigin: "0 0", duration: 60, repeat: -1, ease: "none" });

        // pointer parallax on desktop
        if (!mobile) {
          const tiles = gsap.utils.toArray<HTMLElement>(".vis-tile");
          const onMove = (e: PointerEvent) => {
            const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
            tiles.forEach((t) => {
              const d = parseFloat(t.dataset.d || "1");
              gsap.to(t, { x: nx * 40 * d, y: ny * 30 * d, duration: 0.8, ease: "power3.out", overwrite: "auto" });
            });
            gsap.to(".vis-world .vis-sun", { x: nx * 20, y: ny * 12, duration: 1, overwrite: "auto" });
          };
          addEventListener("pointermove", onMove, { passive: true });
          return () => removeEventListener("pointermove", onMove);
        }
      } else if (loader) {
        loader.style.display = "none";
      }
      return undefined;
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="vis-hero relative flex min-h-[100svh] flex-col overflow-hidden" aria-labelledby="vis-h1">
      <div className="vis-loader fixed inset-0 z-[60] grid place-items-center bg-cream" aria-hidden="true" style={{ clipPath: "circle(150% at 50% 45%)" }}>
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 100 100" className="h-40 w-40 sm:h-48 sm:w-48"><Tree /></svg>
          <p className="vis-loader-name mt-4 overflow-hidden font-display text-2xl font-semibold text-forest sm:text-3xl">
            {"Valencia Islamic School".split(" ").map((w) => (
              <span key={w} className="mr-2 inline-block last:mr-0">{w}</span>
            ))}
          </p>
        </div>
      </div>

      <div className="vis-world absolute inset-x-0 bottom-0 h-[36svh] [mask-image:linear-gradient(transparent,#000_30%)] lg:inset-0 lg:h-auto lg:[mask-image:none]">
        <World className="h-full w-full" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
        {TILES.map((t) => (
          <span
            key={t.t}
            className="vis-tile absolute grid h-16 w-16 place-items-center rounded-2xl bg-paper text-3xl font-semibold shadow-lift ring-1 ring-ink/5"
            data-d={t.d}
            style={{ left: t.x, top: t.y, color: t.c, rotate: `${t.r}deg`, fontFamily: t.ar ? "'Noto Naskh Arabic', serif" : "var(--font-display)" }}
          >
            {t.t}
          </span>
        ))}
      </div>

      <div className="vis-copy container-x relative z-10 flex flex-1 flex-col pt-[88px] lg:justify-center lg:pt-[76px] lg:pb-40">
        <div className="max-w-3xl">
          <div className="vis-fade flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-forest px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
              Admissions open · {SITE.admissionsYear}
            </span>
            <OpenStatus />
          </div>
          <p className="vis-fade mt-3 font-display text-base italic sm:mt-5 sm:text-lg lg:text-2xl text-leaf sm:text-2xl">
            <Greeting /> to Valencia Islamic School
          </p>
          <h1 id="vis-h1" className="vis-h1 mt-2 text-[2.3rem] font-semibold leading-[0.98] sm:text-6xl xl:text-[5.2rem] [&_.vis-line>span]:whitespace-nowrap">
            <span className="vis-line block overflow-hidden pb-1"><span className="block">Nurturing minds,</span></span>
            <span className="vis-line block overflow-hidden pb-3">
              <span className="block">
                building{" "}
                <span className="relative inline-block text-forest">
                  character
                  <svg viewBox="0 0 300 14" className="vis-underline absolute -bottom-2 left-0 h-3 w-full text-sun" preserveAspectRatio="none" aria-hidden>
                    <path d="M2 10 C 80 2, 200 2, 298 8" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" pathLength={1} />
                  </svg>
                </span>
              </span>
            </span>
          </h1>
          <p className="vis-fade mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted sm:mt-4 sm:text-xl">
            A caring Foundation Phase school for Grade RR to Grade 3 in Valencia Park, Mbombela. The national CAPS curriculum, with optional Islamic Studies.
          </p>
          <div className="vis-fade mt-5 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3">
            <Link href="/admissions/#enquire" className="btn btn-primary !px-5 !py-3 text-[0.95rem] sm:!px-7 sm:!py-3.5 sm:text-base">
              Enquire for {SITE.admissionsYear} <IconArrow />
            </Link>
            <a href="#day" className="btn btn-ghost !px-5 !py-3 text-[0.95rem] sm:!px-7 sm:!py-3.5 sm:text-base">See a school day</a>
          </div>
        </div>
      </div>
    </section>
  );
}
