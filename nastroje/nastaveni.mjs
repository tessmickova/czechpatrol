/**
 * Nastavení webu pro nového provozovatele (30. 12. 2026).
 *
 *   npm run nastaveni                     zeptá se v příkazové řádce
 *   npm run nastaveni -- --stav           řekne, jestli je nastavení potřeba
 *   npm run nastaveni -- --zapis soubor   zapíše odpovědi z JSON (když se ptá Claude)
 *
 * Kdo si projekt stáhne, má mít vlastní pravidla, ne zdědit cizí. Vzhled
 * a rozložení zůstávají, mění se jen to, co a jak web zveřejňuje. Kopie pozná,
 * že není doma, podle adresy repozitáře, a do nastavení nic sama nezveřejní.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const koren = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SOUBOR = path.join(koren, "data", "nastaveni-webu.json");
const cti = () => JSON.parse(fs.readFileSync(SOUBOR, "utf-8"));

/** „vlastnik/repo“ z prostředí GitHub Actions nebo z adresy origin; null, když se to nedá zjistit. */
export function tentoRepozitar(env = process.env) {
  if (env.GITHUB_REPOSITORY) return env.GITHUB_REPOSITORY.toLowerCase();
  try {
    const u = execFileSync("git", ["remote", "get-url", "origin"], { cwd: koren, encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return /([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/.exec(u)?.[1].toLowerCase() ?? null;
  } catch { return null; }
}

/** Jen v provozu na GitHubu: na počítači nic samo neodchází a test se nesmí měnit podle složky. */
export function ciziKopie(env = process.env) {
  if (!env.GITHUB_REPOSITORY) return false;
  try { return cti().repozitar.toLowerCase() !== env.GITHUB_REPOSITORY.toLowerCase(); } catch { return true; }
}

/** Stránky, které jdou vypnout, kam pak vede jejich adresa a co na nich je. */
export const STRANKY = {
  "/manipulace/": ["/", "rozebrané dezinformační kampaně"],
  "/zeme/": ["/udalosti/", "události podle zemí"],
  "/zkusenosti/": ["/pripravenost/", "zkušenosti lidí z Ukrajiny"],
  "/typy-utoku/": ["/pripravenost/", "typy útoků a co s nimi"],
  "/analyzy/": ["/udalosti/", "grafy a srovnání"],
  "/vyvoj/": ["/udalosti/", "vývoj hodnocení v čase"],
  "/zdroje/": ["/udalosti/", "seznam sledovaných zdrojů"],
  "/vypadky-uradu/": ["/#sluzby", "výpadky úřadů"],
  "/vesmir/": ["/", "hrozby ve vesmíru"],
  "/transparentnost/": ["/o-projektu/", "nezávislost a peníze"],
  "/pro-odborniky/": ["/o-projektu/", "představení pro odborníky"],
  "/partneri/": ["/", "nabídka banneru"],
};

export const ZVEREJNOVANI = {
  clovek: "všechno schvaluje člověk",
  uredni: "samo vyjde jen to, co má dva zdroje a jeden z nich je úřad",
  media: "navíc vyjdou i vážné zprávy ze dvou médií, označené jako neověřené",
};

/** Seznam chyb; prázdný znamená, že se nastavení smí zapsat. */
export function chybyNastaveni(n) {
  const v = [];
  const text = (k, max) => { if (typeof n[k] !== "string" || !n[k].trim() || n[k].length > max) v.push(`${k}: chybí nebo je delší než ${max} znaků`); };
  text("nazev", 40); text("podtitul", 120); text("nadpisUvodu", 60);
  if (!/^[\w.-]+\/[\w.-]+$/.test(n.repozitar ?? "")) v.push("repozitar: má být vlastník/název");
  if (!/^https:\/\/[^/\s]+$/.test(n.adresa ?? "")) v.push("adresa: https:// a doména bez lomítka na konci");
  if (n.telegram !== "" && !/^https:\/\/t\.me\/\w+$/.test(n.telegram ?? "")) v.push("telegram: prázdné, nebo https://t.me/kanal");
  if (!Object.hasOwn(ZVEREJNOVANI, n.zverejnovani ?? "")) v.push(`zverejnovani: ${Object.keys(ZVEREJNOVANI).join(", ")}`);
  for (const [z, kam] of Object.entries(n.vypnuteStranky ?? { "": "" })) {
    if (z !== "/metodika/" && !Object.hasOwn(STRANKY, z)) v.push(`vypnuteStranky: ${z || "chybí"} vypnout nejde`);
    if (!/^\/[\w\-/#]*$/.test(kam) || Object.hasOwn(n.vypnuteStranky ?? {}, kam)) v.push(`vypnuteStranky: ${z} musí vést na zapnutou stránku`);
  }
  if (!Array.isArray(n.metodika) || n.metodika.some((o) => !o?.nadpis || !o?.text)) v.push("metodika: seznam oddílů { nadpis, text }");
  else if ((n.metodika.length === 0) !== Object.hasOwn(n.vypnuteStranky ?? {}, "/metodika/")) v.push("metodika: prázdná musí být vypnutá, napsaná zapnutá");
  if (!Array.isArray(n.vlastniPravidla) || n.vlastniPravidla.some((x) => typeof x !== "string")) v.push("vlastniPravidla: seznam vět");
  return v;
}

/** Zapnuté stránky → vypnuté s přesměrováním. Cíl, který je sám vypnutý, vede na úvod. */
export function vypnute(zapnute, metodika) {
  const v = Object.fromEntries(Object.entries(STRANKY).filter(([k]) => !zapnute.includes(k)).map(([k, [kam]]) => [k, kam]));
  if (!metodika.length) v["/metodika/"] = "/o-projektu/";
  return Object.fromEntries(Object.entries(v).map(([k, kam]) => [k, Object.hasOwn(v, kam) ? "/" : kam]));
}

export function zapis(n, soubor = SOUBOR) {
  const ch = chybyNastaveni(n);
  if (ch.length) throw new Error(`Nastavení se nezapsalo:\n- ${ch.join("\n- ")}`);
  fs.writeFileSync(soubor, `${JSON.stringify(n, null, 2)}\n`);
}

async function zeptejSe() {
  const s = cti(), r = readline.createInterface({ input: process.stdin, output: process.stdout });
  const q = async (otazka, vychozi) => (await r.question(`\n${otazka}${vychozi ? `\n[Enter = ${vychozi}]` : ""}\n> `)).trim() || vychozi;
  console.log("Vzhled a rozložení zůstanou. Zvolíte jen to, co a jak bude váš web zveřejňovat.");
  const nazev = await q("Jak se web jmenuje?", "");
  const podtitul = await q("Čím je, jednou větou?", s.podtitul);
  const nadpisUvodu = await q("Velký nadpis na úvodu?", s.nadpisUvodu);
  const adresa = (await q("Na jaké adrese poběží? (https://…)", "")).replace(/\/$/, "");
  const telegram = await q("Adresa vašeho telegramového kanálu? Bez kanálu nechte prázdné.", "");
  const zverejnovani = await q(`Co smí vyjít bez vašeho schválení?\n${Object.entries(ZVEREJNOVANI).map(([k, t]) => `  ${k}: ${t}`).join("\n")}`, "clovek");
  const klice = Object.keys(STRANKY);
  const cisla = await q(`Které další stránky chcete? Napište čísla oddělená čárkou.\n${klice.map((k, i) => `  ${i + 1}. ${STRANKY[k][1]}`).join("\n")}`, "žádné");
  const zapnute = cisla.split(/\D+/).filter(Boolean).map((x) => klice[Number(x) - 1]).filter(Boolean);
  const metodika = [];
  while (true) {
    const nadpis = await q(metodika.length ? "Další oddíl metodiky? Prázdné = konec." : "Vaše metodika: podle čeho vybíráte a hodnotíte. Nadpis prvního oddílu? Prázdné = bez metodiky.", "");
    if (!nadpis) break;
    metodika.push({ nadpis, text: await q(`Text oddílu „${nadpis}“?`, "") });
  }
  const vlastniPravidla = [];
  while (true) { const p = await q("Další pravidlo, kterého se má web držet? Prázdné = konec.", ""); if (!p) break; vlastniPravidla.push(p); }
  const repozitar = await q("Váš repozitář na GitHubu? (vlastník/název)", tentoRepozitar() ?? "");
  r.close();
  zapis({ repozitar, nazev, podtitul, nadpisUvodu, adresa, telegram, zverejnovani, vypnuteStranky: vypnute(zapnute, metodika), metodika, vlastniPravidla });
  console.log("\nUloženo do data/nastaveni-webu.json. Zbytek (klíče, doména, data, texty) je v docs/NOVY-PROVOZOVATEL.md.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [co, soubor] = process.argv.slice(2);
  try {
    if (co === "--stav") {
      const tady = tentoRepozitar(), doma = cti().repozitar.toLowerCase();
      console.log(!tady ? "NEVÍM: repozitář nemá adresu origin. Zeptejte se, jestli jde o nového provozovatele." : tady === doma ? "HOTOVO: nastavení patří k tomuhle repozitáři." : `POTŘEBA: tohle je ${tady}, nastavení patří k ${doma}. Projděte docs/NOVY-PROVOZOVATEL.md.`);
    } else if (co === "--zapis") {
      zapis(JSON.parse(fs.readFileSync(path.resolve(soubor), "utf-8")));
      console.log("Uloženo do data/nastaveni-webu.json.");
    } else await zeptejSe();
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
