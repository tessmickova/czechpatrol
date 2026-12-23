import Link from "next/link";
import { Ikona, type NazevIkony } from "../ikony";
import s from "./tabule.module.css";

/*
  Kam dál: jen to, na co z úvodu nevede nic jiného (22. 12. 2026). Osm dlaždic
  opakovalo hlavní nabídku i tlačítka o kus výš; události, příprava a návody
  mají na stránce vlastní box a na telefonu i místo ve spodní liště.
*/
const CILE: { kam: string; ikona: NazevIkony; nazev: string; popis: string }[] = [
  { kam: "/manipulace/", ikona: "bublina", nazev: "Poznat manipulaci", popis: "rozebrané kampaně a jak fungovaly" },
  { kam: "/zeme/", ikona: "globus", nazev: "Podívat se na jinou zemi", popis: "přehled pro každou sledovanou zemi" },
  { kam: "/zkusenosti/", ikona: "kniha", nazev: "Poučit se z Ukrajiny", popis: "co přestalo fungovat a jak si lidé poradili" },
  { kam: "/zapojit-se/", ikona: "odeslat", nazev: "Nahlásit, co tu chybí", popis: "událost, chyba nebo nápad" },
];

export function KamDal() {
  return (
    <nav aria-labelledby="kam-dal-nadpis" className="mt-10 sm:mt-14">
      <h2 id="kam-dal-nadpis" className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-inkoust sm:text-[26px]">Kam dál</h2>
      <ul className="bez-stropu mt-3.5 grid grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-4">
        {CILE.map((c) => (
          <li key={c.kam}>
            <Link href={c.kam} data-mereni={`Kam dál: ${c.nazev}`} className={`${s.stav} h-full !flex-row !justify-start gap-3.5 !px-3.5 !text-left sm:!px-4`}>
              <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-akcent/15 text-akcent"><Ikona nazev={c.ikona} velikost={20} tah={1.8} /></span>
              <span className="min-w-0"><span className="block text-male font-semibold leading-tight text-inkoust sm:text-zaklad">{c.nazev}</span><span className="mt-1 block text-drobne leading-snug text-tlum2 max-sm:hidden">{c.popis}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
