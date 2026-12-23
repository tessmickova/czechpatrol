import type { Incident } from "./typy";

/** Druh záznamu; starší záznamy ho nemají, pozná se podle původce. */
export const druhZaznamu = (i: Pick<Incident, "druh" | "puvodce">) => i.druh ?? (i.puvodce ? "pripad" : "reakce");

/**
 * Které záznamy smějí hýbat hodnocením: celkovou úrovní (sber/hodnoceni.ts)
 * i oblastmi a mapou na úvodu (src/lib/uvod/data-uvodu.ts). Případy
 * a aktualizace ověřené člověkem nebo doložené úředním zdrojem. Reakce,
 * opatření, historické a neověřené záznamy ne.
 *
 * Vlastní soubor (23. 12. 2026): hodnocení čte soubory z disku a do klikacího
 * náhledu, který běží jen v prohlížeči, se dostat nesmí.
 */
export function vstupujeDoHodnoceni(i: Incident): boolean {
  const d = druhZaznamu(i);
  if (d !== "pripad" && d !== "aktualizace") return false;
  if (i.historicky || i.archivniZaznam) return false;
  return i.lidskyOvereno === true || i.overeni === "automaticke";
}
