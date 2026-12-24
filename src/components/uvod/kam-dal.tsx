import Link from "next/link";
import { Ikona } from "../ikony";
import { Sekce } from "./sekce";

/*
  Kam dál: jen to, na co z úvodu nevede nic jiného (22. 12. 2026). Osm dlaždic
  opakovalo hlavní nabídku i tlačítka o kus výš; události, příprava a návody
  mají na stránce vlastní box a na telefonu i místo ve spodní liště.
*/
const CILE: { kam: string; nazev: string; popis: string }[] = [
  { kam: "/manipulace/", nazev: "Poznat manipulaci", popis: "rozebrané kampaně a jak fungovaly" },
  { kam: "/zeme/", nazev: "Podívat se na jinou zemi", popis: "přehled pro každou sledovanou zemi" },
  { kam: "/zkusenosti/", nazev: "Poučit se z Ukrajiny", popis: "co přestalo fungovat a jak si lidé poradili" },
  { kam: "/zapojit-se/", nazev: "Nahlásit, co tu chybí", popis: "událost, chyba nebo nápad" },
];

export function KamDal() {
  return (
    <Sekce id="kam-dal" nadpis="Kam dál">
      <ul className="bez-stropu grid sm:grid-cols-2 sm:gap-x-8">
        {CILE.map((c) => (
          <li key={c.kam} className="border-b border-linka sm:[&:nth-child(-n+2)_a]:pt-1">
            <Link href={c.kam} data-mereni={`Kam dál: ${c.nazev}`} className="group flex min-h-[56px] items-start max-sm:items-center gap-4 py-4 sm:py-6">
              <span className="min-w-0 flex-1"><span className="block text-[18px] font-bold leading-[1.2] tracking-[-0.015em] text-inkoust group-hover:text-akcent-svetla sm:text-[22px]">{c.nazev}</span><span className="mt-1.5 block text-male leading-snug text-tlum max-sm:hidden">{c.popis}</span></span>
              <Ikona nazev="nahoru" velikost={15} tah={2} trida="mt-1.5 shrink-0 rotate-90 text-tlum2 transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </Sekce>
  );
}
