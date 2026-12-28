import type { ReactNode } from "react";

export function SectionHead({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-4xl font-extrabold leading-none sm:text-6xl">{title}</h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>}
    </div>
  );
}
