import { Radek } from "../box";
import { Ikona, type NazevIkony } from "../ikony";

/*
  Kam dál: rozcestník podle toho, proč člověk přišel, ne podle toho, jak je
  web rozdělený (docs/DASHBOARD.md, část 7).
*/
export const CILE: { kam: string; ikona: NazevIkony; nazev: string; popis: string }[] = [
  { kam: "/udalosti/", ikona: "osa", nazev: "Dohledat, co se stalo", popis: "všechny události se zdroji a filtry" },
  { kam: "/pripravenost/", ikona: "stit", nazev: "Připravit domácnost", popis: "průvodce krok za krokem" },
  { kam: "/manipulace/", ikona: "bublina", nazev: "Poznat manipulaci", popis: "rozebrané kampaně a jak fungovaly" },
  { kam: "/typy-utoku/", ikona: "terc", nazev: "Zjistit, co dělat při útoku", popis: "podvod, drony, výpadek, sabotáž" },
  { kam: "/zeme/", ikona: "globus", nazev: "Podívat se na jinou zemi", popis: "přehled pro každou sledovanou zemi" },
  { kam: "/analyzy/", ikona: "graf", nazev: "Pochopit souvislosti", popis: "vývoj v čase a jak hodnotíme" },
  { kam: "/zkusenosti/", ikona: "kniha", nazev: "Poučit se z Ukrajiny", popis: "co přestalo fungovat a jak si lidé poradili" },
  { kam: "/zapojit-se/", ikona: "odeslat", nazev: "Nahlásit, co tu chybí", popis: "událost, chyba nebo nápad" },
];

export function KamDal() {
  return (
    <nav aria-labelledby="kam-dal-nadpis" className="mt-14 sm:mt-20">
      <h2 id="kam-dal-nadpis" className="titul-sekce">Co potřebujete?</h2>
      <ul className="radky mt-6 grid border-t border-linka/70 md:grid-cols-2 md:gap-x-10 [&>li]:border-b [&>li]:border-linka/70">
        {CILE.map((c) => <Radek key={c.kam} kam={c.kam} znak={<Ikona nazev={c.ikona} velikost={19} tah={1.8} />} nazev={c.nazev} popis={<span className="max-sm:hidden">{c.popis}</span>} mereni={`Kam dál: ${c.nazev}`} />)}
      </ul>
    </nav>
  );
}
