import Link from "next/link";
import { CURRICULUM, SITE, fullAddress, waLink } from "@/lib/site";
import { OpenStatus } from "@/components/Live";
import { GradeFinder } from "@/components/GradeFinder";
import { DotTree } from "@/components/home/DotTree";
import { DayStrip } from "@/components/home/DayStrip";
import { WorksheetFan } from "@/components/story/WorksheetFan";
import { IconArrow, IconWhatsApp } from "@/components/Icons";

const DOT = { leaf: "#3fbf7f", plum: "#8b5cb4", sky: "#3b9fd6" } as const;

const ADMIT = [
  ["Send an enquiry", "It takes under a minute and goes straight to the office."],
  ["We contact you", "With fees, space in your child's grade and a time to visit."],
  ["Visit the school", "Meet the teachers, see the classrooms and ask your questions."],
  ["Enrol", "Complete the application and documents to secure the place."],
];

export default function Home() {
  return (
    <>
      {/* HERO: the one moment of motion */}
      <section className="hero relative overflow-hidden bg-forest text-white">
        <div className="container-x relative grid min-h-[100svh] items-center gap-2 pb-8 pt-[80px] lg:grid-cols-[1.3fr_0.7fr] lg:gap-8 lg:pb-16">
          <div className="hero-tree relative order-first h-[26svh] min-h-[180px] lg:order-last lg:h-[70svh] lg:max-h-[640px]">
            <DotTree className="absolute inset-0 h-full w-full touch-manipulation" />
          </div>
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sun px-3 py-1.5 text-sm font-bold text-ink">Admissions open for {SITE.admissionsYear}</span>
              <OpenStatus dark />
            </div>
            <h1 className="mt-4 sm:mt-5 text-[2.45rem] font-black leading-[0.94] tracking-[-0.02em] sm:text-7xl lg:text-[4.5rem] xl:text-[5rem]">
              Nurturing minds, building character
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:mt-5 sm:text-xl">
              A Foundation Phase school for Grade RR to Grade 3 in Valencia Park, Mbombela. The CAPS curriculum, with optional Islamic Studies.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
              <Link href="/admissions/#enquire" className="btn btn-sun !px-6 !py-3.5 text-base">
                Enquire for {SITE.admissionsYear} <IconArrow />
              </Link>
              <a href={waLink(`Hello ${SITE.short}, I would like to ask about admissions for ${SITE.admissionsYear}.`)} target="_blank" rel="noopener noreferrer" className="btn !px-6 !py-3.5 text-base text-white ring-2 ring-white/40 hover:ring-white">
                <IconWhatsApp className="h-5 w-5" /> WhatsApp the office
              </a>
            </div>
          </div>
        </div>
        <div className="relative border-t border-white/15">
          <div className="container-x grid gap-x-8 gap-y-2 py-5 text-sm text-white/80 sm:grid-cols-3">
            <p><b className="text-white">Mon to Thu</b> 07:30 to 13:30, <b className="text-white">Fri</b> 07:30 to 11:30</p>
            <p><a href={`tel:${SITE.phoneIntl}`} className="underline-offset-4 hover:underline"><b className="text-white">{SITE.phoneDisplay}</b></a>, tap to call</p>
            <p><Link href="/contact/" className="underline-offset-4 hover:underline">{fullAddress}</Link></p>
          </div>
        </div>
      </section>

      {/* GRADE FINDER */}
      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="text-4xl font-extrabold leading-[1] sm:text-6xl">Which grade will your child be in?</h2>
            <p className="mt-4 max-w-md text-lg text-muted">Enter a date of birth. We use the national rule: the age your child turns by 30 June of the year they start.</p>
          </div>
          <GradeFinder bare />
        </div>
      </section>

      {/* CURRICULUM */}
      <section className="border-y border-ink/10 bg-paper py-20 sm:py-28">
        <div className="container-x">
          <h2 className="max-w-3xl text-4xl font-extrabold leading-[1] sm:text-6xl">What your child learns</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">Every child follows the national CAPS curriculum. Families can add Islamic Studies, and every learner gets sport, computers and outings.</p>
          <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
            {CURRICULUM.map((c) => (
              <div key={c.key}>
                <div className="flex items-center gap-3 border-b-2 border-ink pb-3">
                  <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: DOT[c.tone] }} aria-hidden />
                  <h3 className="text-2xl font-bold leading-tight">{c.title}</h3>
                </div>
                <ul className="mt-2">
                  {c.items.map(([k, v]) => (
                    <li key={k} className="border-b border-ink/10 py-3.5">
                      <p className="font-semibold">{k}</p>
                      <p className="text-muted">{v}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Link href="/academics/" className="mt-10 inline-flex items-center gap-2 font-semibold text-forest underline-offset-4 hover:underline">
            The full curriculum and how we assess <IconArrow />
          </Link>
        </div>
      </section>

      {/* DAY */}
      <section className="py-20 sm:py-28">
        <DayStrip />
      </section>

      {/* PRINCIPAL */}
      <section className="bg-forest-deep py-20 text-white sm:py-28">
        <div className="container-x">
          <blockquote className="max-w-5xl text-3xl font-bold leading-[1.12] sm:text-5xl">
            “We believe that every child is unique and deserves individual attention to reach their full potential.”
          </blockquote>
          <p className="mt-8 font-semibold">{SITE.principal.name}</p>
          <p className="text-white/70">{SITE.principal.title}</p>
          <Link href="/about/" className="mt-6 inline-flex items-center gap-2 font-semibold text-sun underline-offset-4 hover:underline">Read the full welcome <IconArrow /></Link>
        </div>
      </section>

      {/* ADMISSIONS */}
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <h2 className="max-w-3xl text-4xl font-extrabold leading-[1] sm:text-6xl">How to join for {SITE.admissionsYear}</h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {ADMIT.map(([t, d], i) => (
              <li key={t} className="border-t-2 border-ink pt-4">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-lg font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 text-2xl font-bold">{t}</h3>
                <p className="mt-1 text-muted">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/admissions/#enquire" className="btn btn-primary !px-6 !py-3.5 text-base">Start your enquiry <IconArrow /></Link>
            <Link href="/admissions/" className="btn btn-ghost !px-6 !py-3.5 text-base">Fees, documents and questions</Link>
          </div>
        </div>
      </section>

      {/* WORKSHEETS */}
      <section className="pb-20 sm:pb-28">
        <div className="container-x"><WorksheetFan /></div>
      </section>
    </>
  );
}
