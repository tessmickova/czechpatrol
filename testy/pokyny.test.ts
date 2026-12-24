import { describe, expect, it } from "vitest";
import { POKYNY, SCENARE_V_TIPECH } from "../src/lib/pokyny";
import { SCENARE_KRIZE } from "../src/lib/scenare-krize";

/*
  Pokyny nahoře na úvodu (24. 12. 2026). Smí tam být jen to, co říká úřad,
  a musí se to dát přečíst za vteřinu.
*/
const URADY = /^https:\/\/(www\.72h\.gov\.cz|www\.hzscr\.gov\.cz|policie\.gov\.cz|sujb\.gov\.cz)\//;

describe("pokyny úřadů", () => {
  it("mají jedinečné klíče", () => expect(new Set(POKYNY.map((p) => p.klic)).size).toBe(POKYNY.length));
  for (const p of POKYNY) {
    it(`${p.klic}: úřední zdroj a krátké kroky`, () => {
      expect(p.zdroj.url).toMatch(URADY);
      expect(p.kroky.length).toBeGreaterThanOrEqual(3);
      expect(p.kroky.length).toBeLessThanOrEqual(4);
      for (const k of p.kroky) {
        expect(k.co.length, k.co).toBeLessThanOrEqual(34);
        expect(k.jak?.length ?? 0, k.jak).toBeLessThanOrEqual(34);
      }
      if (p.scenar) expect(SCENARE_KRIZE.some((s) => s.klic === p.scenar)).toBe(true);
    });
  }
  it("žádný scénář z webu nezmizel: je u pokynu, nebo v tipech", () => {
    const videt = new Set<string>([...POKYNY.flatMap((p) => p.scenar ?? []), ...SCENARE_V_TIPECH]);
    expect(SCENARE_KRIZE.map((s) => s.klic).filter((k) => !videt.has(k))).toEqual([]);
  });
});
