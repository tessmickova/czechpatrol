import type { Metadata } from "next";
import Link from "next/link";
import { HlavickaStranky } from "@/components/nadpisy";
import { jeStranka } from "@/config/web";

export const metadata: Metadata = {
  title: "O projektu",
  description: "Kdo je a kdo není za tímhle přehledem, odkud jsou zprávy a co dělá AI.",
};

/* Krátce (30. 12. 2026, provozovatelka: „zbytečně moc informované“). Podrobná pravidla si píše provozovatel na stránku Metodika. */
const ODSTAVCE: [string, string][] = [
  ["Není to stát", "Soukromý web. Nevydává výstrahy a nic vám nenařizuje. V nouzi volejte 112."],
  ["Odkud jsou zprávy", "Z úřadů a médií. Každý záznam má odkaz na zdroj, takže si ho můžete ověřit."],
  ["Co dělá AI", "Čte zdroje a píše krátká shrnutí. Část záznamů kontroluje člověk, část vychází automaticky a je to u nich napsané."],
  ["Závažnost", "Je to naše hodnocení, ne úřední stupeň ani předpověď. Neposoudil ho žádný nezávislý odborník."],
  ["Peníze", "Web nemá inzerci ani sponzora."],
];

export default function OProjektu() {
  return (
    <div className="mx-auto max-w-[860px] px-5 py-12 sm:px-8 sm:py-16">
      <HlavickaStranky stitek="O projektu" nadpis="Jak přehled vzniká" />
      <dl className="mt-10 divide-y divide-linka border-y border-linka">
        {ODSTAVCE.map(([co, text]) => (
          <div key={co} className="grid gap-1 py-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-8">
            <dt className="text-vetsi font-bold leading-snug text-inkoust">{co}</dt>
            <dd className="text-vetsi leading-relaxed text-tlum">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 flex flex-wrap gap-x-6 text-male text-tlum [&>a]:py-2">
        {jeStranka("/metodika/") && <Link href="/metodika/" className="odkaz">Metodika</Link>}
        <Link href="/opravy/" className="odkaz">Opravy</Link>
        <Link href="/zapojit-se/#napsat" className="odkaz">Napsat nám</Link>
        <Link href="/soukromi/" className="odkaz">Soukromí</Link>
        <Link href="/podminky/" className="odkaz">Podmínky</Link>
      </p>
    </div>
  );
}
