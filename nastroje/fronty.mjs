/*
  Do které oblasti úvodu událost patří (22. 12. 2026).

  Jedno pravidlo pro web (src/lib/uvod/fronty.ts) i pro kontrolu dat: doložený
  případ, který nepatří nikam, by na mapě ani na dlaždicích nebyl vidět a nikdo
  by se to nedozvěděl. Kontrola dat na něj proto upozorní.
*/

/** Události bez kategorie sabotáže, které sem přesto patří: nahlášená bomba, výbuch, žhářství, chystaný útok. */
const VYHRUZKA = /(?<!\p{L})(bomb|exploz)|výbuš|výbuch|vybuchl|nálož|žhář|anonymní oznámení|teror|střelb|(příprav|plánovan|chystan)\p{L}* (\p{L}+ )?útok/iu;
const ENERGIE = new Set(["elektrina", "plyn", "palivo"]);

/**
 * Rozhoduje to, co se stalo, ne souvislost: dron nad přístavem je dron, i když
 * nese kategorii NATO. Druhá oblast je jen energie — kyberútok na rafinerii je
 * kyberútok i omezení paliva.
 */
export function frontyUdalosti(z) {
  const k = new Set(z.kategorie ?? []);
  const f = [];
  if (k.has("kyber")) f.push("kyber");
  else if (k.has("drony")) f.push("drony");
  else if (k.has("sabotaz") || VYHRUZKA.test(z.titulek)) f.push("sabotaz");
  /* „Právo“ je i obžaloba: k vojsku patří mobilizace a zákony o obraně, ne vyšetřování. */
  else if (k.has("nato") || k.has("hranice") || k.has("vojsko") || (k.has("pravo") && !k.has("vysetrovani"))) f.push("vojsko");
  if (z.sluzby?.some((s) => ENERGIE.has(s)) || (k.has("infrastruktura") && f[0] !== "sabotaz" && f[0] !== "drony")) f.push("energie");
  return f;
}
