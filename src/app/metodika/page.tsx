import type { Metadata } from "next";
import { HlavickaStranky } from "@/components/nadpisy";
import { METODIKA } from "@/config/web";

export const metadata: Metadata = {
  title: "Metodika",
  description: "Podle čeho se vybírají a hodnotí události.",
};

/*
  Pravidla píše provozovatel (30. 12. 2026): text je v data/nastaveni-webu.json,
  pole `metodika`. Prázdné znamená, že má být stránka vypnutá. Jak hodnocení
  počítá kód, popisuje docs/METODIKA-A-AI.md; text s ním musí souhlasit.
*/
export default function Metodika() {
  return (
    <div className="mx-auto max-w-[860px] px-5 py-12 sm:px-8 sm:py-16">
      <HlavickaStranky stitek="Metodika" nadpis="Podle čeho vybíráme a hodnotíme" />
      <div className="mt-10 divide-y divide-linka border-y border-linka">
        {METODIKA.map((o) => (
          <section key={o.nadpis} className="py-6">
            <h2 className="titul-mensi">{o.nadpis}</h2>
            {o.text.split("\n").filter(Boolean).map((t) => <p key={t} className="mt-3 text-vetsi leading-relaxed text-tlum">{t}</p>)}
          </section>
        ))}
      </div>
    </div>
  );
}
