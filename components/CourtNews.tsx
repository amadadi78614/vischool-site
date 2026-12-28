/** News of the multi-purpose court. Update the wording here when it is finished. */
export function CourtNews() {
  return (
    <section className="overflow-hidden bg-[#175fa6] text-white" aria-labelledby="court-title">
      <div className="container-x grid items-center gap-2 py-14 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
        <div className="order-2 lg:order-1">
          <h2 id="court-title" className="text-4xl font-extrabold leading-none sm:text-6xl">Our new <span className="whitespace-nowrap">multi-purpose</span> court</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/90 sm:text-xl">
            We are building a multi-purpose court at the school. It gives our learners, from Grade RR to Grade 3, one proper place for sport and play.
          </p>
          <p className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-sun px-4 py-2 font-bold text-ink">Being built now</p>
        </div>
        <img src="/scene-court.webp" width={1000} height={800} loading="lazy" alt="Paper pop-up picture of the new court, with cones, a roller and a sign that says it is being built" className="order-1 mx-auto h-auto w-full max-w-[640px] lg:order-2" />
      </div>
    </section>
  );
}
