import { describe, expect, it } from "vitest";
import { KONTAKTY_KRIZE, kontaktyPro, NAKUP } from "../src/lib/kontakty-krize";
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

describe("nákup", () => {
  it("není tam, kde nejde proud nebo síť, ani při evakuaci a útoku", () => {
    for (const s of Object.keys(NAKUP)) expect(SITUACE.has(s)).toBe(true);
    for (const s of ["elektrina", "site", "evakuace", "utocnik", "nalez"]) expect(NAKUP[s]).toBeUndefined();
  });
  it("výrazný není, když úřady říkají zůstat uvnitř nebo odejít", () => {
    for (const s of ["sirena", "vzduch", "latka", "radiace", "povoden"]) expect(NAKUP[s]).toBe("potom");
  });
});
