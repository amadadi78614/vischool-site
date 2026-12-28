import Link from "next/link";
import { CURRICULUM, SITE, fullAddress } from "@/lib/site";
import { GradeFinder } from "@/components/GradeFinder";
import { SchoolBook } from "@/components/book/SchoolBook";
import { WorksheetFan } from "@/components/home/WorksheetFan";
import { IconArrow, IconPhone } from "@/components/Icons";

const TINT = { leaf: "bg-[#d9f3df]", plum: "bg-[#e9dcfb]", sky: "bg-[#d5edfb]" } as const;

const JOIN = [
  ["Send an enquiry", "It takes under a minute and goes straight to the office."],
  ["The office contacts you", "You get the current fees and the next steps for your child's grade."],
  ["Bring the documents", "Birth certificate, immunisation card, latest report if there is one, and a parent or guardian ID."],
];

export default function Home() {
  return (
    <>
      <SchoolBook />

      <section className="border-b border-ink/10 bg-paper" aria-label="School hours and contact">
        <div className="container-x grid gap-x-8 gap-y-2 py-6 sm:grid-cols-3">
          <p><b>Mon to Thu</b> 07:30 to 13:30, <b>Fri</b> 07:30 to 11:30</p>
          <p className="sm:text-center"><a href={`tel:${SITE.phoneIntl}`} className="underline-offset-4 hover:underline"><b>{SITE.phoneDisplay}</b>, tap to call</a></p>
          <p className="sm:text-right"><Link href="/contact/" className="underline-offset-4 hover:underline">{fullAddress}</Link></p>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="text-4xl font-extrabold leading-none sm:text-6xl">Which grade will your child be in?</h2>
            <p className="mt-4 max-w-md text-lg text-muted">Enter a date of birth. We use the national rule: the age your child turns by 30 June of the year they start.</p>
          </div>
          <GradeFinder bare />
        </div>
      </section>

      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x">
          <h2 className="max-w-3xl text-4xl font-extrabold leading-none sm:text-6xl">What your child learns</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">Every child follows the national CAPS curriculum. Families can add Islamic Studies, and every learner gets sport, computers and outings.</p>
          <div className="mt-12 grid gap-4 lg:grid-cols-2">
            {CURRICULUM.map((c, i) => (
              <article key={c.key} className={`rounded-xl2 p-7 sm:p-9 ${TINT[c.tone]} ${i === 0 ? "lg:col-span-2" : ""}`}>
                <h3 className="text-2xl font-bold sm:text-3xl">{c.title}</h3>
                <dl className={`mt-5 grid gap-x-8 gap-y-4 ${i === 0 ? "sm:grid-cols-3" : ""}`}>
                  {c.items.map(([k, v]) => (
                    <div key={k}><dt className="text-lg font-bold">{k}</dt><dd className="text-ink/80">{v}</dd></div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <Link href="/academics/" className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-forest underline-offset-4 hover:underline">The full curriculum and how we assess <IconArrow /></Link>
        </div>
      </section>

      <section className="bg-forest py-20 text-white sm:py-28">
        <div className="container-x">
          <blockquote className="max-w-5xl font-display text-3xl font-bold leading-[1.12] tracking-[-0.02em] text-balance sm:text-5xl">
            “We believe that every child is unique and deserves individual attention to reach their full potential.”
          </blockquote>
          <p className="mt-8 text-lg font-semibold">{SITE.principal.name}</p>
          <p className="text-white/80">{SITE.principal.title}</p>
          <Link href="/about/" className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-sun underline-offset-4 hover:underline">Read the full welcome <IconArrow /></Link>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-x">
          <h2 className="max-w-3xl text-4xl font-extrabold leading-none sm:text-6xl">How to join for {SITE.admissionsYear}</h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {JOIN.map(([t, d], i) => (
              <li key={t}>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-sun font-display text-xl font-extrabold">{i + 1}</span>
                <h3 className="mt-4 text-2xl font-bold">{t}</h3>
                <p className="mt-1.5 max-w-xs text-muted">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/admissions/#enquire" className="btn btn-primary !px-7 !py-3.5">Start your enquiry <IconArrow /></Link>
            <a href={`tel:${SITE.phoneIntl}`} className="btn btn-ghost !px-7 !py-3.5"><IconPhone /> {SITE.phoneDisplay}</a>
          </div>
        </div>
      </section>

      <section className="pb-20 sm:pb-28"><div className="container-x"><WorksheetFan /></div></section>
    </>
  );
}
