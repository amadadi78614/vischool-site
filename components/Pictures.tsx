/** Line pictures shared with the printed worksheets. */
const P = {
  mango: ["#ffc22e", <><path d="M66 22C88 26 94 50 78 70 60 92 28 94 14 80 4 68 18 58 30 44 42 28 50 19 66 22Z"/><path d="M66 22Q66 13 72 7"/><path d="M64 13Q46 0 32 10 46 24 64 13Z"/><path d="M74 38Q80 50 70 60"/></>],
  fish: ["#2a93d5", <><path d="M10 50Q36 16 70 46L92 26V74L70 54Q36 84 10 50Z"/><circle cx="29" cy="46" r="3" fill="#17302a"/><path d="M44 36Q54 50 44 64"/></>],
  cat: ["#ff8f6e", <><path d="M24 46L20 12 40 26Q50 23 60 26L80 12 76 46Q84 86 50 88 16 86 24 46Z"/><circle cx="38" cy="50" r="3.4" fill="#17302a"/><circle cx="62" cy="50" r="3.4" fill="#17302a"/><path d="M46 60H54L50 65ZM50 65Q46 73 40 70M50 65Q54 73 60 70M28 62L8 58M28 68L9 71M72 62L92 58M72 68L91 71"/></>],
  mat: ["#c9b0f3", <><path d="M22 32H92L78 72H8Z"/><path d="M34 32L20 72M80 32L66 72M8 72L6 80M22 72L20 80M36 72L34 80M50 72L48 80M64 72L62 80M78 72L76 80"/></>],
  ball: ["#8fd9a3", <><circle cx="50" cy="50" r="37"/><path d="M20 28Q42 50 20 72M80 28Q58 50 80 72"/></>],
  bus: ["#f2603f", <><rect x="8" y="24" width="84" height="48" rx="8"/><path d="M8 50H92"/><rect x="16" y="32" width="16" height="18"/><rect x="38" y="32" width="16" height="18"/><rect x="62" y="32" width="18" height="40"/><circle cx="28" cy="74" r="9"/><circle cx="54" cy="74" r="9"/></>],
  moon: ["#ffe08a", <><path d="M62 12A40 40 0 1 0 88 66 34 34 0 0 1 62 12Z"/></>],
  sun: ["#ffc22e", <><circle cx="50" cy="50" r="22"/><path d="M50 8V18M50 82V92M8 50H18M82 50H92M20 20L27 27M73 73L80 80M80 20L73 27M27 73L20 80"/></>],
  kite: ["#c9b0f3", <><path d="M50 6L82 40 50 78 18 40Z"/><path d="M50 6V78M18 40H82M50 78Q62 84 50 90 42 94 50 98"/></>],
  rain: ["#7cc9f2", <><path d="M28 52C8 52 10 28 28 30 32 10 62 10 66 26 90 24 92 52 74 52Z"/><path d="M28 64L23 76M46 64L41 76M64 64L59 76M38 80L34 90M56 80L52 90"/></>],
} as const;
export type Pic = keyof typeof P;
export function Picture({ n, className = "" }: { n: Pic; className?: string }) {
  return <svg viewBox="0 0 100 100" className={className} fill={P[n][0]} stroke="#12302a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n][1]}</svg>;
}
