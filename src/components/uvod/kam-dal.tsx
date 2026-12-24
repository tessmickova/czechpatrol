import Link from "next/link";
import { Piktogram, type NazevPiktogramu } from "../piktogram";
import { Sekce } from "./sekce";
import s from "./tabule.module.css";

/*
  Kam dál: jen to, na co z úvodu nevede nic jiného (22. 12. 2026). Osm dlaždic
  opakovalo hlavní nabídku i tlačítka o kus výš; události, příprava a návody
  mají na stránce vlastní box a na telefonu i místo ve spodní liště.
*/
const CILE: { kam: string; pikto: NazevPiktogramu; nazev: string; popis: string }[] = [
  { kam: "/manipulace/", pikto: "bublina", nazev: "Poznat manipulaci", popis: "rozebrané kampaně a jak fungovaly" },
  { kam: "/zeme/", pikto: "globus", nazev: "Podívat se na jinou zemi", popis: "přehled pro každou sledovanou zemi" },
  { kam: "/zkusenosti/", pikto: "kniha", nazev: "Poučit se z Ukrajiny", popis: "co přestalo fungovat a jak si lidé poradili" },
  { kam: "/zapojit-se/", pikto: "poslat", nazev: "Nahlásit, co tu chybí", popis: "událost, chyba nebo nápad" },
];

export function KamDal() {
  return (
    <Sekce id="kam-dal" nadpis="Kam dál">
      <ul className="bez-stropu grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-2 lg:gap-4">
        {CILE.map((c) => (
          <li key={c.kam}>
            <Link href={c.kam} title={c.popis} data-mereni={`Kam dál: ${c.nazev}`} className={s.app}>
              <Piktogram nazev={c.pikto} trida={s.stredni} />
              <span className="text-male font-bold leading-[1.18] tracking-[-0.01em] [text-wrap:balance] sm:text-zaklad">{c.nazev}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Sekce>
  );
}
