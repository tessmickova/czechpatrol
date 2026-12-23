import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { snimekPrehledu } from "../src/lib/prehled/data";
import { ZAKAZANE_FORMULACE } from "../src/lib/prehled/texty";

/*
  Věty, které web nesmí říct nikde (docs/DASHBOARD.md, část 4).

  Do 22. 12. 2026 je hlídal jen test textů Rychlého přehledu. Tlačítko
  „Upozorníme vás, když se něco změní“ v průvodci proto prošlo — a slibovalo
  doručení, které zaručit neumíme. Teď se prochází celé rozhraní.
*/
const KOREN = path.join(__dirname, "..");
const soubory = (d: string): string[] =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? soubory(p) : /\.tsx?$/.test(e.name) ? [p] : [];
  });
/** Komentáře zakázanou větu citovat smí — vysvětlují, proč je zakázaná. */
const bezKomentaru = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");

describe("zakázané formulace v rozhraní", () => {
  const kod = soubory(path.join(KOREN, "src")).filter((f) => !f.endsWith(path.join("prehled", "texty.ts")));
  it("prochází opravdu celé rozhraní", () => expect(kod.length).toBeGreaterThan(150));
  for (const veta of ZAKAZANE_FORMULACE) {
    it(`„${veta}“ nikde není`, () => {
      const kde = kod.filter((f) => bezKomentaru(fs.readFileSync(f, "utf-8")).toLowerCase().includes(veta)).map((f) => path.relative(KOREN, f));
      expect(kde).toEqual([]);
    });
  }
});

/*
  O nenačtených zdrojích se na webu nepíše (23. 12. 2026, provozovatelka:
  „čtenáře to nezajímá“). Místo výmluvy stojí, kde si stav ověřit; klid se
  z nepřečteného zdroje netvrdí (testy/tabule.test.ts, „nepřečtený zdroj“).
  Hledá se jen v tom, co se vykresluje: administrace a provozní moduly o tom
  mluvit musí.
*/
const O_ZDROJICH = /nejde načíst|nejdou načíst|nešl[oy] načíst|neověříme|nepodařilo (se )?(otevřít|přečíst)|neotevřel|web neodpov|zdroj neodpov|jsme neověřili|stav neověřen/i;
const PROVOZNI = /(^|\/)(sprava|navrhy|overovani|opravy|ucet|navstevnost)|lib\/prehled\/(texty|model)\.ts$|lib\/(ucet|premium|sluzby)\.ts$/;

describe("o nenačtených zdrojích web nemluví", () => {
  const kod = soubory(path.join(KOREN, "src")).filter((f) => !PROVOZNI.test(path.relative(path.join(KOREN, "src"), f).replace(/\\/g, "/")));
  it("v rozhraní", () => {
    const kde = kod.filter((f) => O_ZDROJICH.test(bezKomentaru(fs.readFileSync(f, "utf-8")).replace(/\{\/\*[\s\S]*?\*\/\}/g, " "))).map((f) => path.relative(KOREN, f));
    expect(kde).toEqual([]);
  });
  it("ve veřejných datech o výpadcích a scénářích", () => {
    for (const f of ["vypadky-uradu.json", "scenare-krize.json", "typy-utoku.json", "tipy.json"]) expect(fs.readFileSync(path.join(KOREN, "data", f), "utf-8"), f).not.toMatch(O_ZDROJICH);
  });
  it("veřejný snímek nenese chyby čtení", () => {
    const zdroj = snimekPrehledu("2026-12-23T09:00:00Z").zdroje[0];
    expect(Object.keys(zdroj).sort()).toEqual(["blokovany", "klic", "nazev", "odkaz", "posledniUspech", "posledniVysledek"]);
  });
});
