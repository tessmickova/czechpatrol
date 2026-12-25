/*
  Čísla, která nejsou ve zdroji (25. 12. 2026).

  Nejčastější výmysl modelu je číslo: počet zraněných, dronů, vojáků. Slova se
  strojově porovnat nedají, číslo ano. Když návrh uvádí číslo, které není
  v titulku ani ve výřezu žádného z jeho zdrojů, sám se nezveřejní.

  Rozhoduje jen tam, kde je s čím porovnat. Bez výřezu vrací null, tedy „nevíme“,
  ne „v pořádku“ (pravidlo č. 4). Datum, letopočet a číslo článku se přeskočí.
*/
import { klicAdresy } from "./klic-adresy.mjs";

const SLOVEM = { dva: 2, dve: 2, dvou: 2, tri: 3, ctyri: 4, pet: 5, sest: 6, sedm: 7, osm: 8, devet: 9, deset: 10, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const bez = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function cislaTextu(text) {
  const t = bez(text)
    .replace(/\b\d{1,2}\.\s?\d{1,2}\.(?:\s?\d{4})?/g, " ")
    .replace(/\b\d{1,2}\.\s?(?=led|uno|bre|dub|kve|cer|srp|zar|rij|lis|pro)/g, " ")
    .replace(/\b\d{1,2}[:.]\d{2}\b(?!\s*(?:mil|tis))/g, " ")
    .replace(/(?<=\d)[\s\u00a0,.](?=\d{3}\b)/g, "");
  const cisla = new Set([...t.matchAll(/(?<![\w§-])\d+/g)].map((m) => Number(m[0])).filter((n) => !(n >= 1900 && n <= 2100)));
  for (const w of t.split(/[^a-z]+/)) if (SLOVEM[w]) cisla.add(SLOVEM[w]);
  return cisla;
}

/** Čísla z návrhu, která v podkladech nejsou; null = není s čím porovnat. */
export function nedolozenaCisla(navrh, kandidati) {
  const adresy = new Set((navrh.zdroje ?? []).map((z) => klicAdresy(z.url)));
  const podklady = (kandidati ?? []).filter((k) => adresy.has(klicAdresy(k.zdroj?.url ?? "")) && k.vyrez?.text);
  if (!podklady.length) return null;
  const zname = cislaTextu(podklady.map((k) => `${k.titulek} ${k.titulekPuvodni ?? ""} ${k.shrnuti ?? ""} ${k.vyrez.text}`).join(" \n "));
  /* Jen číslice: slovní číslovky bývají i ve větách, které nic nepočítají. */
  const v = [navrh.titulek, navrh.kratkyTitulek, ...(navrh.fakta ?? [])].join(" \n ");
  return [...cislaTextu(v.replace(/\p{L}+/gu, (w) => (SLOVEM[bez(w)] ? " " : w)))].filter((n) => n > 1 && !zname.has(n));
}
