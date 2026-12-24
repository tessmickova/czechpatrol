import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import kampane from "../data/kampane.json";
import { rozdelFakt } from "../src/components/detail-obsah";
import { ctiStavKvizu, odpovez, OTAZKY, otazkaDne } from "../src/lib/uvod/kviz-denni";
import { zapisNavstevu } from "../src/lib/uvod/navsteva";
import { podilKraje, OTAZKY_SOUCTU } from "../src/lib/uvod/soucty";
import { doBodu } from "../src/lib/uvod/verdikt";
import { KRAJE_WEBU } from "../src/lib/kraje";

describe("otázka dne", () => {
  it("každá vede na kampaň, kterou web má", () => {
    const slugy = new Set(kampane.map((k) => k.slug));
    for (const o of OTAZKY) expect(slugy.has(o.kampan), o.tvrzeni).toBe(true);
    expect(otazkaDne("2026-12-24")).not.toBe(otazkaDne("2026-12-25"));
  });
  it("jedna odpověď denně a vynechaný den nic nemaže", () => {
    const a = odpovez(null, "2026-12-24", otazkaDne("2026-12-24").pravda);
    expect(a).toMatchObject({ dni: 1, spravne: 1 });
    expect(odpovez(a, "2026-12-24", !a.volba)).toBe(a);
    expect(odpovez(a, "2026-12-30", !otazkaDne("2026-12-30").pravda)).toMatchObject({ dni: 2, spravne: 1 });
    expect(ctiStavKvizu("{rozbité")).toBeNull();
  });
});
describe("anonymní součty", () => {
  it("web a API nabízejí totéž", () => {
    /* Jako text: typy workeru (D1) do kontroly webu nepatří. */
    const api = readFileSync("api/src/soucty.ts", "utf8");
    for (const d of ["stav", "priprava"] as const) expect(api).toContain(`${d}: [${OTAZKY_SOUCTU[d].moznosti.map((m) => `"${m.klic}"`).join(", ")}]`);
    expect(api).toContain(`KRAJE = [${KRAJE_WEBU.map((k) => `"${k.klic}"`).join(", ")}]`);
  });
  it("podíl potíží a připravených", () => {
    expect(podilKraje("stav", { klid: 15, proud: 5 })).toEqual({ procent: 25, celkem: 20 });
    expect(podilKraje("priprava", { ano: 5, ne: 15 })).toEqual({ procent: 25, celkem: 20 });
    expect(podilKraje("stav", undefined)).toBeNull();
  });
});
it("návštěva: obnovení stránky se nepočítá, další den ano", () => {
  const h = 3_600_000, a = zapisNavstevu(null, 100 * h);
  expect(a.predchozi).toBeNull();
  expect(zapisNavstevu(JSON.stringify(a), 101 * h)).toEqual(a);
  expect(zapisNavstevu(JSON.stringify(a), 124 * h)).toEqual({ posledni: 124 * h, predchozi: 100 * h });
});
it("verdikt a fakta se dělí jen tam, kde to dává smysl", () => {
  expect(doBodu("velkoobchod byl omezený, čerpací stanice měly paliva dost")).toEqual(["Velkoobchod byl omezený", "Čerpací stanice měly paliva dost"]);
  expect(doBodu("útok zasáhl úřad, který vydává doklady")).toHaveLength(1);
  expect(doBodu("provoz obnovili")).toEqual(["Provoz obnovili"]);
  expect(rozdelFakt("V Česku: Orlen omezil prodej.")).toEqual({ oCem: "V Česku", text: "Orlen omezil prodej." });
  expect(rozdelFakt("Ve čtvrtek 17. 12. zasáhl útok: skupinu Orlen.")).toBeNull();
});
