import { GRADES, SITE } from "@/lib/site";

/** The five grades as steps that rise from Grade RR to Grade 3. */
export function GradeSteps() {
  return (
    <section className="bg-paper pt-20 sm:pt-28" aria-labelledby="grades-title">
      <div className="container-x">
        <h2 id="grades-title" className="max-w-3xl text-4xl font-extrabold leading-none sm:text-6xl">Five grades, one school</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">Your child can start in Grade RR and stay with us to the end of Grade 3.</p>
        <ol className="steps mt-10 sm:mt-14">
          {GRADES.map((g, i) => (
            <li key={g.name} style={{ background: g.color, ["--n" as string]: i }}>
              <h3 className="text-3xl font-extrabold leading-none lg:text-[2rem]">{g.name}</h3>
              <p className="mt-2 font-bold">Turning {g.turns} by 30 June</p>
              <p className="mt-1.5">{g.line}</p>
            </li>
          ))}
        </ol>
      </div>
      <span className="sr-only">Ages are for the year your child starts, for example {SITE.admissionsYear}.</span>
    </section>
  );
}
