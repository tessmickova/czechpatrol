import { nazevZeme, vlajkaMista, VLAJKY_ZEMI } from "@/lib/zeme-nazvy";
import { Ikona } from "./ikony";


/** Český tvar podle počtu: 1 čin, 2–4 činy, 0 a 5+ činů. */
export const sklon = (n: number, j: string, mn: string, mnoho: string) => (n === 1 ? j : n >= 2 && n <= 4 ? mn : mnoho);

/**
 * Vlajka země, kde se věc stala (ne země redakce; docs/PROVOZ.md).
 *
 * Kreslí se z obrázku, ne písmem: emoji vlajky Windows neumí a ukazuje místo
 * nich „CZ“, takže orientaci dostala jen část čtenářů (23. 12. 2026,
 * provozovatelka: „vlaječky jsme tam dali proto, aby se lidé lépe a rychle
 * orientovali“). Evropská unie vlajku nemá, jen tichý glóbus: vedle vlajek
 * zemí rušila a k místu nic neřekla (22. 12. 2026, copywriter).
 */
export function Vlajka({ kod, velka = false }: { kod: string; velka?: boolean }) {
  const k = vlajkaMista(kod.toUpperCase());
  const velikost = velka ? "text-cislo" : "text-vetsi";
  const popis = nazevZeme(kod);
  if (VLAJKY_ZEMI.has(k)) {
    return (
      <span role="img" aria-label={popis} className={`inline-block shrink-0 leading-none ${velikost}`}>
        <svg viewBox="0 0 27 18" aria-hidden className="inline-block h-[0.8em] w-[1.2em] rounded-[2.5px] align-[-0.04em] ring-1 ring-[color-mix(in_srgb,var(--color-inkoust)_24%,transparent)]"><use href={`/vlajky.svg#${k}`} /></svg>
      </span>
    );
  }
  return (
    <span role="img" aria-label={popis} className={`inline-block shrink-0 leading-none text-tlum2 ${velikost}`}>
      <Ikona nazev={/^X[ZBCN]$/.test(k) ? "voda" : "globus"} velikost={velka ? 26 : 16} tah={1.8} />
    </span>
  );
}

