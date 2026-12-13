import Link from "next/link";
import { CURRICULUM, SITE, fullAddress } from "@/lib/site";
import { LogoMark } from "@/components/Logo";
import { GradeFinder } from "@/components/GradeFinder";
import { StoryHero } from "@/components/story/StoryHero";
import { DayAtVIS } from "@/components/story/DayAtVIS";
import { WorksheetFan } from "@/components/story/WorksheetFan";
import { SectionHead } from "@/components/Section";
import { IconArrow, IconBook, IconCheck, IconClock, IconMoon, IconPhone, IconPin, IconSpark } from "@/components/Icons";

const TONES = {
  leaf: { bar: "bg-leaf", soft: "bg-leaf/10", text: "text-leaf", Icon: IconBook },
  plum: { bar: "bg-plum", soft: "bg-plum/10", text: "text-plum", Icon: IconMoon },
  sky: { bar: "bg-sky", soft: "bg-sky/10", text: "text-sky", Icon: IconSpark },
} as const;

export default function Home() {
  return (
    <>
      <StoryHero />

      <section className="relative z-10 -mt-px bg-forest py-0" aria-label="School hours and contact">
        {/* Info bar */}
        <div className="container-x relative py-5">
          <div className="grid gap-px overflow-hidden rounded-3xl bg-ink/10 text-sm ring-1 ring-ink/10 sm:grid-cols-3" >
            <div className="flex items-center gap-3 bg-paper px-5 py-4">
              <IconClock className="h-5 w-5 text-leaf" />
              <span><b>Mon – Thu</b> 07:30 – 13:30 · <b>Fri</b> 07:30 – 11:30</span>
            </div>
            <a href={`tel:${SITE.phoneIntl}`} className="flex items-center gap-3 bg-paper px-5 py-4 transition hover:bg-white">
              <IconPhone className="h-5 w-5 text-leaf" />
              <span><b>{SITE.phoneDisplay}</b> · tap to call</span>
            </a>
            <Link href="/contact/" className="flex items-center gap-3 bg-paper px-5 py-4 transition hover:bg-white">
              <IconPin className="h-5 w-5 text-leaf" />
              <span className="truncate">{fullAddress}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* WHAT WE OFFER */}
      <section className="py-24 sm:py-32">
        <div className="container-x">
          <SectionHead
            eyebrow="Our curriculum"
            title="Strong foundations, taught with care"
            intro="Every child follows the national CAPS curriculum. Families can add Islamic Studies, and every learner gets sport, computers and outings."
          />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {CURRICULUM.map((c) => {
              const t = TONES[c.tone];
              return (
                <article key={c.key} className="reveal card group relative overflow-hidden p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                  <div className={`absolute inset-x-0 top-0 h-1.5 ${t.bar}`} />
                  <div className={`grid h-12 w-12 place-items-center rounded-2xl ${t.soft} ${t.text}`}>
                    <t.Icon />
                  </div>
                  <h3 className="mt-5 text-2xl font-semibold">{c.title}</h3>
                  <ul className="mt-5 space-y-3">
                    {c.items.map(([k, v]) => (
                      <li key={k} className="flex gap-3 text-[0.95rem]">
                        <IconCheck className={`mt-1 h-4 w-4 shrink-0 ${t.text}`} />
                        <span><b className="font-semibold">{k}.</b> <span className="text-muted">{v}</span></span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
          <div className="reveal mt-10">
            <Link href="/academics/" className="inline-flex items-center gap-2 font-semibold text-forest hover:gap-3 transition-all">
              Full curriculum and how we assess <IconArrow />
            </Link>
          </div>
        </div>
      </section>

      <DayAtVIS />

      {/* PRINCIPAL */}
      <section className="relative overflow-hidden bg-forest py-24 text-white sm:py-32">
        <div className="grain absolute inset-0" aria-hidden />
        <div className="absolute -right-32 top-1/2 h-[520px] w-[520px] -translate-y-1/2 opacity-[0.08]" aria-hidden>
          <LogoMark className="h-full w-full" />
        </div>
        <div className="container-x relative grid gap-12 lg:grid-cols-[auto_1fr] lg:items-center">
          <div className="reveal grid h-40 w-40 place-items-center rounded-[2.5rem] bg-sun font-display text-6xl font-semibold text-forest-deep shadow-lift">
            RM
          </div>
          <div className="reveal">
            <span className="eyebrow !text-sun">Message from the principal</span>
            <blockquote className="mt-4 font-display text-2xl leading-snug sm:text-[2rem]">
              “We believe that every child is unique and deserves individual attention to reach their full potential.”
            </blockquote>
            <p className="mt-6 font-semibold">{SITE.principal.name}</p>
            <p className="text-sm text-white/60">{SITE.principal.title}</p>
            <Link href="/about/" className="btn btn-sun mt-8">Read the full welcome <IconArrow /></Link>
          </div>
        </div>
      </section>

      {/* GRADE FINDER */}
      <section className="py-24 sm:py-32">
        <div className="container-x mx-auto max-w-3xl">
          <div className="reveal"><GradeFinder /></div>
        </div>
      </section>

      {/* WORKSHEETS */}
      <section className="pb-24 sm:pb-32">
        <div className="container-x reveal"><WorksheetFan /></div>
      </section>

      {/* CTA */}
      <section className="pb-24 sm:pb-32">
        <div className="container-x">
          <div className="reveal relative overflow-hidden rounded-[2.5rem] bg-ink px-8 py-16 text-center text-white sm:py-20">
            <div className="grain absolute inset-0" aria-hidden />
            <div className="absolute -left-10 -top-10 h-56 w-56 rounded-full bg-coral/30 blur-3xl" aria-hidden />
            <div className="absolute -bottom-10 -right-10 h-56 w-56 rounded-full bg-sun/30 blur-3xl" aria-hidden />
            <h2 className="relative mx-auto max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">
              Applications for {SITE.admissionsYear} are open
            </h2>
            <p className="relative mx-auto mt-4 max-w-lg text-white/70">
              Grade RR to Grade 3. Send an enquiry in under a minute and the office will contact you with fees and next steps.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/admissions/#enquire" className="btn btn-sun !px-7 !py-3.5">Start your enquiry <IconArrow /></Link>
              <a href={`tel:${SITE.phoneIntl}`} className="btn bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15 !px-7 !py-3.5">
                <IconPhone /> {SITE.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
