import type { Metadata } from "next";
import Link from "next/link";
import { HOURS, SITE, fullAddress, waLink } from "@/lib/site";
import { PaperHero } from "@/components/book/PaperHero";
import { OpenStatus } from "@/components/Live";
import { IconArrow, IconMail, IconPhone, IconWhatsApp } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact Valencia Islamic School: ${fullAddress}. Phone ${SITE.phoneDisplay}, email ${SITE.email}.`,
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  const mapQ = encodeURIComponent(`${fullAddress}, South Africa`);
  return (
    <>
      <PaperHero scene="contact" title="We'd love to hear from you" intro="Call, WhatsApp or email the office, or visit us in Valencia Park.">
        <div className="mt-5"><OpenStatus dark /></div>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <a href={`tel:${SITE.phoneIntl}`} className="btn btn-sun"><IconPhone /> {SITE.phoneDisplay}</a>
          <a href={waLink(`Hello ${SITE.short}, `)} target="_blank" rel="noopener noreferrer" className="btn text-white ring-2 ring-inset ring-white/50 hover:ring-white"><IconWhatsApp className="h-5 w-5" /> WhatsApp</a>
          <a href={`mailto:${SITE.email}`} className="btn text-white ring-2 ring-inset ring-white/50 hover:ring-white"><IconMail /> {SITE.email}</a>
        </div>
      </PaperHero>

      <section className="grid lg:grid-cols-2">
        <div className="bg-paper px-5 py-16 sm:px-12 sm:py-24 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))]">
          <h2 className="text-4xl font-extrabold leading-none sm:text-5xl">Find us</h2>
          <address className="mt-5 text-xl not-italic leading-relaxed">
            <b>{SITE.address.street}</b><br />{SITE.address.suburb}, {SITE.address.city}<br />{SITE.address.province}, {SITE.address.postalCode}
          </address>
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${mapQ}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-7 !px-7 !py-3.5">Get directions <IconArrow /></a>
          <h2 className="mt-14 text-4xl font-extrabold leading-none sm:text-5xl">School hours</h2>
          <dl className="mt-5 max-w-md divide-y divide-ink/15 border-y border-ink/15 text-lg">
            {HOURS.map((h) => (
              <div key={h.days} className="flex justify-between gap-4 py-3.5"><dt>{h.days}</dt><dd className="font-bold">{h.time}</dd></div>
            ))}
          </dl>
        </div>
        <iframe title={`Map to ${SITE.name}`} src={`https://maps.google.com/maps?q=${mapQ}&z=15&output=embed`} className="h-[420px] w-full border-0 bg-sand lg:h-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </section>

      <section className="bg-sun py-14 sm:py-20">
        <div className="container-x flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <h2 className="text-3xl font-extrabold leading-none sm:text-5xl">Looking for a place for {SITE.admissionsYear}?</h2>
          <Link href="/admissions/#enquire" className="btn btn-primary !px-7 !py-3.5">Start an enquiry <IconArrow /></Link>
        </div>
      </section>
    </>
  );
}
