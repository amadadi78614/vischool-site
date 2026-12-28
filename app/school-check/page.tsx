import type { Metadata } from "next";
import { SchoolCheck } from "@/components/SchoolCheck";

export const metadata: Metadata = {
  title: "Is my child ready for school?",
  description: "Six small things to try with your child before Grade R or Grade 1, and ideas for ten minutes a day at home. Free.",
  robots: { index: false, follow: false }, // test page: not in the menu or the sitemap until a teacher has checked it
};

export default function Page() {
  return <SchoolCheck />;
}
