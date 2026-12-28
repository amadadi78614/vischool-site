import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { SectionHead } from "@/components/Section";
import { PaperHero } from "@/components/book/PaperHero";
import { IconArrow } from "@/components/Icons";

export const metadata: Metadata = {
  title: "About",
  description: "About Valencia Islamic School: a registered school for Grade RR to Grade 3 in Valencia Park, Mbombela, led by Mrs. R. Mahomed.",
  alternates: { canonical: "/about/" },
};

const VALUES = [
  ["Every child is seen", "Each learner is unique and gets individual attention to reach their full potential.", "bg-[#a83c1c] text-white"],
  ["Academic excellence", "A steady path from Grade RR to Grade 3, with the national CAPS curriculum from Grade R.", "bg-[#175fa6] text-white"],
  ["Strong moral values", "Good character, respect and kindness are part of every school day.", "bg-sun text-ink"],
  ["Open to every family", "Islamic Studies is offered as an optional part of the day for Muslim learners.", "bg-[#4d3192] text-white"],
] as const;

export default function About() {
  return (
    <>
      <PaperHero
        scene="about"
        title="A nurturing place for young minds to flourish"
        intro="Valencia Islamic School is a registered school in Valencia Park, Mbombela, for children from Grade RR to Grade 3."
      />

      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="text-4xl font-extrabold leading-none sm:text-6xl">Welcome from the principal</h2>
            <p className="mt-6 text-xl font-bold">{SITE.principal.name}</p>
            <p className="text-muted">{SITE.principal.title}</p>
          </div>
          <div className="space-y-6 text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
            <p>
              Welcome to Valencia Islamic School. Since our establishment, we have been dedicated to providing a
              nurturing environment where young minds can flourish.
            </p>
            <p>
              As we expand into the Foundation Phase (Grade R – 3), our commitment remains the same: to offer a balanced
              education that combines academic excellence with strong moral and Islamic values.
            </p>
            <p className="font-display font-bold text-forest">
              We believe that every child is unique and deserves individual attention to reach their full potential.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="values">
        <h2 id="values" className="sr-only">Our values</h2>
        <div className="grid sm:grid-cols-2">
          {VALUES.map(([t, d, c]) => (
            <div key={t} className={`flex min-h-64 flex-col justify-end p-7 sm:min-h-80 sm:p-12 ${c}`}>
              <h3 className="text-4xl font-extrabold leading-none sm:text-5xl">{t}</h3>
              <p className="mt-4 max-w-md text-lg">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <SectionHead title="Registration" />
          <div>
            <dl className="divide-y divide-ink/15 border-y border-ink/15">
              {[["Registered", SITE.registration], ["EMIS number", SITE.emis], ["Enterprise number", SITE.enterpriseNo]].map(([k, v]) => (
                <div key={k} className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <dt className="text-muted">{k}</dt><dd className="text-lg font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href="/admissions/#enquire" className="btn btn-primary mt-10 !px-7 !py-3.5">Enquire about a place <IconArrow /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
