import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { KONTAKTY_KRIZE, kontaktyPro } from "../src/lib/kontakty-krize";
import { POKYNY } from "../src/lib/pokyny";

const SITUACE = new Set(POKYNY.map((p) => p.klic));

describe("kontakty v krizi", () => {
  it("mají číslo i zdroj a nevedou na tísňové linky", () => {
    for (const k of KONTAKTY_KRIZE) {
      expect(k.cislo).toMatch(/^(\d{3} \d{3} \d{3}|1239|116 123)$/);
      expect(["112", "150", "155", "158"]).not.toContain(k.cislo);
      expect(k.zdroj.url).toMatch(/^https:/);
      for (const s of k.hlavne) expect(SITUACE.has(s)).toBe(true);
    }
  });
  it("u výpadku proudu jsou první distributoři", () => expect(kontaktyPro("elektrina").slice(0, 3).map((k) => k.klic)).toEqual(["cez", "egd", "pre"]));
});

/* 25. 12. 2026: mezi pokyny pro chvíli ohrožení nesmí být odkaz na obchod ani partnera. */
describe("krizové pokyny bez obchodu", () => {
  it("neodkazují na obchody", () => {
    const soubory = ["src/components/uvod/akce-pokynu.tsx", "src/components/uvod/co-delat.tsx", "src/lib/pokyny.ts", "src/lib/otazky.ts", "src/lib/kontakty-krize.ts", "src/app/offline/page.tsx"];
    for (const f of soubory) expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/https?:\/\/[^"]*(rohlik|kosik|alza|mall|tesco|albert|billa|lidl|heureka)/i);
  });
});
