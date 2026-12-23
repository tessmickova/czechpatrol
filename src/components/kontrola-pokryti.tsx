import { nato, pravniStav, provoz } from "@/lib/data";
import { pokrytiPolozky, souhrnPokryti, STUPNE, type PokrytiPolozky } from "@/lib/pokryti-stavu";

/*
  Celá kontrola pro stránku Zdroje; pořadí jako na přehledu. Je tady, ne
  v pokryti-stavu.ts (26. 9. 2026): ten čte i komponenta v prohlížeči
  a s daty by do telefonu táhl celý datový modul.
*/
function kontrolaPokryti(): PokrytiPolozky[] {
  return [
    ...pravniStav().polozky.map((p) => pokrytiPolozky(p, "Právní stav")),
    ...nato().polozky.map((p) => pokrytiPolozky(p, "NATO")),
    ...provoz().polozky.map((p) => pokrytiPolozky(p, "Běžný život")),
  ];
}
import { Odznak } from "./ui";

/*
  Z čeho víme, co platí: u každého úředního stavu weby, které čteme.

  Proč web píše „nenašli jsme“, a ne „neplatí“, říká jedna věta nahoře:
  weby úřadů nejsou úplné seznamy vyhlášení. Co by šlo zlepšit na naší
  straně, je v pokryti-stavu.ts; na webu to čtenáři nepomůže (23. 12. 2026).
*/

export function KontrolaPokryti() {
  const radky = kontrolaPokryti();
  const s = souhrnPokryti(radky);
  const skupiny = ["Právní stav", "NATO", "Běžný život"] as const;

  return (
    <section aria-labelledby="pokryti-nadpis" className="space-y-5">
      <div>
        <h2 id="pokryti-nadpis" className="titul-mensi">Z čeho víme, co platí</h2>
        <p className="mt-2 max-w-[60ch] text-zaklad leading-relaxed text-tlum">
          U {s.celkem} úředních stavů čteme přímo weby úřadů. Vyhlášení na nich zachytíme. Úplný seznam
          to ale není, proto píšeme „nenašli jsme“, a ne „neplatí“.
        </p>
      </div>

      {skupiny.map((sk) => {
        const moje = radky.filter((r) => r.skupina === sk);
        if (!moje.length) return null;
        return (
          <div key={sk} className="overflow-hidden rounded-[20px] bg-plocha">
            <div className="stitek px-3 py-2">{sk}</div>
            <ul>
              {moje.map((r) => (
                <li key={`${sk}-${r.klic}`} className="px-3 py-2.5 last:border-b-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-zaklad font-semibold text-inkoust">{r.nazev}</span>
                    {r.stupen === "uplne" && <Odznak ton="klid">{STUPNE.uplne.nazev.toLowerCase()}</Odznak>}
                  </div>
                  <p className="mt-1 text-male leading-snug text-tlum">
                    {r.zdroje.length
                      ? `Čteme: ${r.zdroje.map((z) => z.nazev).join(", ")}.`
                      : "Zapisuje člověk podle oznámení."}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
