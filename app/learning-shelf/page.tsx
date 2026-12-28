import type { Metadata } from "next";
import { PaperHero } from "@/components/book/PaperHero";
import { Shelf } from "@/components/Shelf";

export const metadata: Metadata = {
  title: "Worksheets",
  description: "Printable CAPS-aligned worksheets for Grade RR to Grade 3, made by Valencia Islamic School teachers. R10 each.",
  alternates: { canonical: "/learning-shelf/" },
};

const HOW = [
  ["Choose", "Add the worksheets you want."],
  ["Order", "Send your list to the school on WhatsApp."],
  ["Print", "The PDFs are sent to you once you have paid."],
];

export default function LearningShelf() {
  return (
    <>
      <PaperHero
        scene="worksheets"
        title="Worksheets made by our teachers"
        intro="Printable practice for Grade RR to Grade 3, aligned to CAPS. R10 each."
      >
        <a href="#shelf" className="btn btn-sun mt-6">See the worksheets</a>
      </PaperHero>
      <section className="border-b border-ink/10 bg-paper" aria-label="How to order">
        <ol className="container-x grid gap-4 py-8 sm:grid-cols-3 sm:gap-8">
          {HOW.map(([k, v], i) => (
            <li key={k} className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sun font-display font-extrabold">{i + 1}</span>
              <p><b className="block text-lg">{k}</b><span className="text-muted">{v}</span></p>
            </li>
          ))}
        </ol>
      </section>
      <section id="shelf" className="scroll-mt-16 py-16 sm:py-24">
        <div className="container-x"><Shelf /></div>
      </section>
    </>
  );
}
