/*
  Vlajky zemí do jednoho souboru (23. 12. 2026).

  Do té doby byla vlajka emoji. Windows vlajky v písmu nemá a místo nich
  ukazuje dvě písmena („CZ“), takže orientaci, kvůli které na webu jsou,
  dostala jen část čtenářů. Teď je to obrázek, všude stejný.

  Spuštění: node nastroje/vlajky.mjs <složka se staženým balíčkem>/3x2
  Zdroj: balíček country-flag-icons 1.6.20 (licence MIT, zjednodušené vlajky 3 : 2).
*/
import fs from "node:fs";
import path from "node:path";

export const KODY = "AL AM AT AZ BA BE BG BY CH CN CY CZ DE DK EE ES FI FR GB GE GR HR HU IE IL IR IS IT JP KZ LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SA SE SI SK SM TR UA US VA XK".split(" ");

const slozka = process.argv[2];
if (!slozka) { console.error("Chybí složka s vlajkami (country-flag-icons/3x2)."); process.exit(1); }
const symboly = KODY.map((k) => {
  const svg = fs.readFileSync(path.join(slozka, `${k}.svg`), "utf-8");
  const box = svg.match(/viewBox="([^"]+)"/)?.[1];
  /* Identifikátory uvnitř (přechody, ořezy) by se mezi vlajkami praly. */
  const telo = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/\bid="([^"]+)"/g, `id="${k}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${k}-$1)`).replace(/href="#([^"]+)"/g, `href="#${k}-$1"`);
  return `<symbol id="${k}" viewBox="${box}" preserveAspectRatio="xMidYMid slice">${telo}</symbol>`;
});
const vystup = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><!-- country-flag-icons 1.6.20, licence MIT --><defs>${symboly.join("")}</defs></svg>\n`;
fs.writeFileSync("public/vlajky.svg", vystup);
console.log(`vlajek ${KODY.length}, ${vystup.length} B`);
