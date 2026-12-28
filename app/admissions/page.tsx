import type { Metadata } from "next";
import { Suspense } from "react";
import { FAQ, JOIN_STEPS, SITE } from "@/lib/site";
import { SectionHead } from "@/components/Section";
import { PaperHero } from "@/components/book/PaperHero";
import { GradeFinder } from "@/components/GradeFinder";
import { EnquiryForm } from "@/components/EnquiryForm";
import { IconArrow, IconPhone } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Admissions",
  description: `Admissions for ${SITE.admissionsYear}: Grade RR to Grade 3 at Valencia Islamic School, Mbombela. Check your child's grade and send an enquiry in under a minute.`,
  alternates: { canonical: "/admissions/" },
};

export default function Admissions() {
  return (
    <>
      <PaperHero
        scene="admissions"
        title="Join the VIS family"
        intro={`We are accepting applications for Grade RR to Grade 3 for the ${SITE.admissionsYear} academic year.`}
      >
        <div className="mt-6 flex flex-wrap gap-2.5">
          <a href="#enquire" className="btn btn-sun">Send an enquiry <IconArrow /></a>
          <a href={`tel:${SITE.phoneIntl}`} className="btn text-white ring-2 ring-inset ring-white/50 hover:ring-white"><IconPhone /> {SITE.phoneDisplay}</a>
        </div>
      </PaperHero>

      <section id="enquire" className="scroll-mt-16 bg-paper py-20 sm:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div className="space-y-8">
            <SectionHead title="Enquire in under a minute" intro="Not sure of the grade? Check it here first, then send your enquiry." />
            <GradeFinder compact bare />
          </div>
          <Suspense fallback={<div className="card h-96" />}>
            <EnquiryForm />
          </Suspense>
        </div>
      </section>

      <section className="bg-sun py-20 sm:py-28">
        <div className="container-x">
          <h2 className="text-4xl font-extrabold leading-none sm:text-6xl">What happens next</h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {JOIN_STEPS.map(([t, d], i) => (
              <li key={t}>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-ink font-display text-xl font-extrabold text-white">{i + 1}</span>
                <h3 className="mt-4 text-2xl font-bold">{t}</h3>
                <p className="mt-1.5 max-w-xs text-ink/85">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <SectionHead title="Questions parents ask" intro={<>Something else? Call <a className="font-semibold text-forest underline" href={`tel:${SITE.phoneIntl}`}>{SITE.phoneDisplay}</a>.</>} />
          <div className="divide-y divide-ink/15 border-y border-ink/15">
            {FAQ.map((f) => (
              <details key={f.q} className="group [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold">
                  {f.q}
                  <span aria-hidden="true" className="text-2xl transition group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-xl pb-6 text-lg text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
