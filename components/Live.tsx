"use client";

import { useEffect, useState } from "react";
import { CLOSED, SITE, TERMS, waLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

/** Current time in South Africa, regardless of the visitor's own timezone. */
function saNow() {
  const parts = new Intl.DateTimeFormat("en-ZA", {
    timeZone: "Africa/Johannesburg",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, mins: Number(get("hour")) * 60 + Number(get("minute")) };
}

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

export function Greeting() {
  const mounted = useMounted();
  if (!mounted) return <span>Welcome</span>;
  const h = Math.floor(saNow().mins / 60);
  const word = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return <span>{word}, welcome</span>;
}

/** Live status pill: in session / office open / closed, using the real timetable. */
export function OpenStatus({ dark = false }: { dark?: boolean }) {
  const mounted = useMounted();
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!mounted) return null;

  const { day, mins } = saNow();
  const iso = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(d);
  const inTerm = (d: string) => TERMS.some(([a, b]) => d >= a && d <= b);
  const isOpen = (d: Date) => { const s = iso(d), w = new Date(s + "T12:00:00Z").getUTCDay(); return w > 0 && w < 6 && inTerm(s) && !CLOSED.includes(s); };
  const today = new Date();
  const start = 7 * 60 + 30;
  const end = day === 5 ? 11 * 60 + 30 : 13 * 60 + 30;
  const office = 14 * 60;
  const openToday = isOpen(today);

  let label: string;
  let tone: "green" | "amber" | "grey" = "grey";
  if (openToday && mins >= start && mins < end) {
    label = "School is in session";
    tone = "green";
  } else if (openToday && mins >= end && mins < office) {
    label = "Office open until 14:00";
    tone = "amber";
  } else {
    let n = openToday && mins < start ? 0 : 1;
    while (n < 60 && !isOpen(new Date(today.getTime() + n * 864e5))) n++;
    if (n >= 60) return null; // no term dates loaded: say nothing rather than guess
    const next = new Date(today.getTime() + n * 864e5);
    const when = n === 0 ? "today" : n === 1 ? "tomorrow" : new Intl.DateTimeFormat("en-ZA", { timeZone: "Africa/Johannesburg", weekday: "short", day: "numeric", month: "short" }).format(next);
    label = inTerm(iso(today)) ? `Closed, opens ${when} 07:30` : `Holidays, back ${when.replace(/^\w+, /, "")}`;
  }
  const dot = { green: "bg-emerald-500", amber: "bg-sun", grey: dark ? "bg-white/60" : "bg-ink/30" }[tone];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${
        dark ? "bg-white/10 text-white ring-1 ring-white/15" : "bg-white text-ink ring-1 ring-ink/10"
      }`}
    >
      <span className="relative flex h-2 w-2">
        {tone === "green" && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${dot} opacity-60`} />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${dot}`} />
      </span>
      {label}
    </span>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href={waLink(`Hello ${SITE.short}, I have a question about the school.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with the school on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-lift transition hover:pr-5 sm:bottom-6 sm:right-6"
    >
      <IconWhatsApp className="h-6 w-6" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-40">
        Chat with us
      </span>
    </a>
  );
}
