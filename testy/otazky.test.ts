import { describe, expect, it } from "vitest";
import data from "../data/incidenty.json";
import { OTAZKY_POKYNU, otazkyUdalosti, type Otazka } from "../src/lib/otazky";
import { POKYNY } from "../src/lib/pokyny";
import type { Incident } from "../src/lib/typy";

const kratke = (o: Otazka) => {
  expect(o.otazka, o.otazka).toMatch(/\?$|“\?$/);
  expect(o.otazka.length, o.otazka).toBeLessThanOrEqual(48);
  expect(o.odpoved.length, o.odpoved).toBeLessThanOrEqual(30);
  expect(o.proc.length, o.proc).toBeLessThanOrEqual(120);
};
describe("otázky, které zůstanou v hlavě", () => {
  it("každá situace má tři krátké odpovědi", () => {
    expect(Object.keys(OTAZKY_POKYNU).sort()).toEqual(POKYNY.map((p) => p.klic).sort());
    for (const x of Object.values(OTAZKY_POKYNU)) { expect(x).toHaveLength(3); x.forEach(kratke); }
  });
  it("každá událost má odpověď, co teď dělat", () => {
    for (const i of data as unknown as Incident[]) { const o = otazkyUdalosti(i); expect(o.length, i.slug).toBeGreaterThan(0); o.forEach(kratke); }
  });
  it("nikoho neposílá do fronty a vážnou událost v Česku nebagatelizuje", () => {
    const z = { kodZeme: "CZ", kategorie: ["infrastruktura"], stav: "probiha", zavaznost: "Y2" } as unknown as Incident;
    expect(otazkyUdalosti({ ...z, sluzby: ["palivo", "banky"] }).slice(0, 2).map((o) => o.odpoved)).toEqual(["Ne.", "Hned nemusíte."]);
    expect(otazkyUdalosti({ ...z, zavaznost: "R1" }).at(-1)!.odpoved).not.toBe("Ne.");
  });
});
