/**
 * Vypnuté stránky (30. 12. 2026). Spouští se po `next build`.
 *
 * Co se na webu ukazuje, je věc provozovatele, ne kódu. Stránka vypnutá
 * v data/nastaveni-webu.json zůstane v repozitáři, ale z hotového webu zmizí
 * a její adresa přesměruje tam, kde má čtenář nejblíž. Zapnout ji jde jedním
 * řádkem, bez dohledávání v historii.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const koren = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function presmerovani(vypnute) {
  return Object.entries(vypnute).flatMap(([z, kam]) => [`${z}  ${kam}  301`, `${z.replace(/\/$/, "")}  ${kam}  301`]);
}

/** Starší pravidla mířila i na stránky, které jsou teď vypnuté: rovnou na cíl, ať čtenář neskáče dvakrát. */
export function upravPravidla(text, vypnute) {
  return text.split("\n").map((r) => {
    const m = /^(\S+\s+)(\/\S*)(\s+30[12])$/.exec(r);
    return m && vypnute[m[2]] ? `${m[1]}${vypnute[m[2]]}${m[3]}` : r;
  }).join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { vypnuteStranky } = JSON.parse(fs.readFileSync(path.join(koren, "data/nastaveni-webu.json"), "utf-8"));
  const out = path.join(koren, "out");
  for (const z of Object.keys(vypnuteStranky)) {
    if (!/^\/[a-z0-9-]+\/$/.test(z)) throw new Error(`Vypnutá stránka má mít tvar /nazev/: ${z}`);
    fs.rmSync(path.join(out, z), { recursive: true, force: true });
  }
  const soubor = path.join(out, "_redirects");
  const puvodni = fs.existsSync(soubor) ? fs.readFileSync(soubor, "utf-8") : "";
  fs.writeFileSync(soubor, `${upravPravidla(puvodni, vypnuteStranky).trimEnd()}\n# Vypnuté stránky (data/nastaveni-webu.json)\n${presmerovani(vypnuteStranky).join("\n")}\n`);
  console.log(`Vypnuté stránky: ${Object.keys(vypnuteStranky).join(" ") || "žádné"}`);
}
