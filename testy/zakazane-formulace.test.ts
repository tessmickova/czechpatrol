import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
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
