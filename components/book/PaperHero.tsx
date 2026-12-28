"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Stage } from "./stage";

type Scene = "about" | "academics" | "admissions" | "worksheets" | "contact" | "court";
const BG: Record<Scene, string> = { about: "#0b5e43", academics: "#175fa6", admissions: "#a83c1c", worksheets: "#a12a60", contact: "#0b6563", court: "#175fa6" };

/** Top of every inner page: a pop-up scene on that page's own colour. */
export function PaperHero({ scene, title, intro, children }: { scene: Scene; title: string; intro: string; children?: ReactNode }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  useEffect(() => {
    const c = cv.current; if (!c) return;
    let stage: Stage | null = null, dead = false;
    Promise.all([import("./stage"), import("./scenes")])
      .then(([m, d]) => m.createStage(c, [d.PAGES[scene]], { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, onReady: () => { c.style.opacity = "1"; } }))
      .then((s) => { if (dead) { s.dispose(); return; } stage = s; s.open(); })
      .catch(() => { if (!dead) setFlat(true); });
    return () => { dead = true; stage?.dispose(); };
  }, [scene]);
  return (
    <section className="paper-hero" style={{ background: BG[scene] }}>
      {flat ? <img src={`/scene-${scene}.webp`} alt="" className="paper-hero-art object-contain !opacity-100" /> : <canvas ref={cv} className="paper-hero-art" aria-hidden="true" />}
      <div className="container-x paper-hero-copy">
        <div>
          <h1 className="text-[2.4rem] font-extrabold leading-[0.98] sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">{title}</h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/85 sm:mt-5">{intro}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
