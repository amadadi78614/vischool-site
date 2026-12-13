"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Gentle smooth scrolling across the site; skipped for reduced motion and touch screens.
export function SmoothScroll() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.documentElement.style.scrollBehavior = "auto";
    return () => { gsap.ticker.remove(tick); lenis.destroy(); document.documentElement.style.scrollBehavior = ""; };
  }, []);
  useEffect(() => { ScrollTrigger.refresh(); }, [path]);
  return null;
}
