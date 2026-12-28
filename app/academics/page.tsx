import type { Metadata } from "next";
import Link from "next/link";
import { CURRICULUM, DBE_DOCS } from "@/lib/site";
import { SectionHead } from "@/components/Section";
import { PaperHero } from "@/components/book/PaperHero";
import { IconArrow } from "@/components/Icons";
import { GradeSteps } from "@/components/GradeSteps";
import { CourtNews } from "@/components/CourtNews";

export const metadata: Metadata = {
  title: "Academics",
  description: "What children learn from Grade RR to Grade 3, with the CAPS curriculum from Grade R: Mathematics, English Home Language and Life Skills, with optional Islamic Studies and holistic development.",
  alternates: { canonical: "/academics/" },
};

const BAND = { leaf: "bg-[#d9f3df]", plum: "bg-[#e9dcfb]", sky: "bg-[#d5edfb]" } as const;

const ASSESS = [
  ["Oral work", "Speaking, listening, reading aloud and discussion."],
  ["Practical tasks", "Hands-on activities with objects, counters, art and movement."],
  ["Written activities", "Age-appropriate writing, number work and worksheets."],
  ["Term report", "A formal report card at the end of every term."],
];

export default function Academics() {
  return (
    <>
      <PaperHero
        scene="academics"
        title="From Grade RR to Grade 3, step by step"
        intro="Grade RR gets children ready for school. From Grade R we follow the national CAPS curriculum, enriched with our values-based ethos."
      />

      <GradeSteps />

      {CURRICULUM.map((c) => (
        <section key={c.key} className={`py-16 sm:py-24 ${BAND[c.tone]}`}>
          <div className="container-x grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <h2 className="text-4xl font-extrabold leading-none sm:text-5xl">{c.title}</h2>
              <p className="mt-4 max-w-md text-lg text-ink/80">{c.intro}</p>
            </div>
            <dl className="divide-y divide-ink/20 border-y border-ink/20">
              {c.items.map(([k, v]) => (
                <div key={k} className="py-5">
                  <dt className="font-display text-2xl font-bold">{k}</dt>
                  <dd className="mt-1 text-lg text-ink/80">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}

      <CourtNews />

      <section className="bg-forest py-20 text-white sm:py-28">
        <div className="container-x">
          <h2 className="max-w-3xl text-4xl font-extrabold leading-none sm:text-6xl">No formal exams</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
            In the Foundation Phase, assessment is continuous (CASS). Learners are assessed every day through their work in class.
          </p>
          <dl className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {ASSESS.map(([k, v]) => (
              <div key={k} className="border-t-4 border-sun pt-4">
                <dt className="font-display text-2xl font-bold">{k}</dt>
                <dd className="mt-1.5 text-white/85">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <SectionHead title="Official curriculum documents" intro="Published by the Department of Basic Education. These links open on government websites." />
          <div>
            <ul className="divide-y divide-ink/15 border-y border-ink/15">
              {DBE_DOCS.map((d) => (
                <li key={d.title}>
                  <a href={d.href} target="_blank" rel="noopener noreferrer" className="group flex min-h-16 items-center justify-between gap-4 py-4 text-lg font-semibold hover:text-forest">
                    {d.title}<IconArrow className="h-5 w-5 shrink-0 transition group-hover:translate-x-1" />
                  </a>
                </li>
              ))}
            </ul>
            <Link href="/learning-shelf/" className="btn btn-primary mt-10 !px-7 !py-3.5">Worksheets for home practice <IconArrow /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
