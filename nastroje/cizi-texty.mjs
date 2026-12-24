#!/usr/bin/env node
/*
  Kde všude na sestaveném webu stojí cizí titulky (24. 12. 2026).

    npm run build && node nastroje/cizi-texty.mjs            # přehled po stránkách
    node nastroje/cizi-texty.mjs --prisne                    # chyba, když nějaký najde
    node nastroje/cizi-texty.mjs --slozka=/jina/slozka/out

  Měří hotové soubory, ne kód: titulek se do stránky dostane i oklikou, třeba
  v datech pro prohlížeč, kde ho čtenář nevidí a stažení stránky ano.

    zachycené  titulek článku ze sběru (data/kandidati.json)
    odmítnuté  titulek, který neprošel sítem (data/fronta/odmitnute.json)
    zdroje     název článku u zdroje doloženého záznamu („ČTK — titulek článku“)

  Co se s čím má stát, je v docs/PREDANI-2026-12-24.md, krok 1.
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const volba = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const WEB = path.resolve(volba("slozka") ?? path.join(KOREN, "out"));
if (!fs.existsSync(WEB)) { console.error(`Složka ${WEB} neexistuje; web nejdřív sestavte (npm run build).`); process.exit(2); }

const nacti = (f) => { const j = JSON.parse(fs.readFileSync(path.join(KOREN, "data", f), "utf-8")); return Array.isArray(j) ? j : Object.values(j).find(Array.isArray) ?? []; };
/* Totéž písmeno je v HTML, v JSON i v datech zapsané jinak. */
const srovnej = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\\"/g, '"').replace(/\s+/g, " ").trim();
/* Krátký titulek („Dron nad Polskem“) se trefí i do vlastního textu. */
const titulky = (x) => [...new Set(x.filter((t) => typeof t === "string" && t.length >= 25).map(srovnej))];
const SADY = {
  zachycené: titulky(nacti("kandidati.json").flatMap((k) => [k.titulek, k.titulekPuvodni])),
  odmítnuté: titulky(nacti("fronta/odmitnute.json").map((k) => k.titulek)),
  zdroje: titulky(nacti("incidenty.json").flatMap((z) => z.zdroje ?? []).map((z) => (z.nazev ?? "").split(" — ").slice(1).join(" — "))),
};

const soubory = fs.readdirSync(WEB, { recursive: true }).map(String).filter((f) => /\.(html|json|xml|txt)$/.test(f) && !f.startsWith("_next"));
const stranky = new Map();
for (const f of soubory) {
  const text = srovnej(fs.readFileSync(path.join(WEB, f), "utf-8"));
  const pocty = Object.fromEntries(Object.entries(SADY).map(([k, t]) => [k, t.filter((x) => text.includes(x)).length]));
  if (!Object.values(pocty).some(Boolean)) continue;
  /* Vedle index.html leží i textová data téže stránky; počítají se k ní. */
  const kde = `/${f.replace(/(index\.html|index\.txt|__next[^/]*\.txt)$/, "")}`.replace(/^\/(incident|zeme|nepotvrzeno)\/[^/]+\/?.*$/, "/$1/*");
  const s = stranky.get(kde) ?? { zachycené: 0, odmítnuté: 0, zdroje: 0 };
  for (const k of Object.keys(s)) s[k] = Math.max(s[k], pocty[k]);
  stranky.set(kde, s);
}
console.log(`Prohledáno ${soubory.length} souborů; titulků: ${Object.entries(SADY).map(([k, t]) => `${k} ${t.length}`).join(", ")}.`);
console.table(Object.fromEntries([...stranky].sort((a, b) => b[1].zachycené - a[1].zachycené || b[1].odmítnuté - a[1].odmítnuté || b[1].zdroje - a[1].zdroje)));
if (process.argv.includes("--prisne") && stranky.size) process.exit(1);
