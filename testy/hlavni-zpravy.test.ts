import { describe, expect, it } from "vitest";
import { hlavniZpravy, kdyStalo } from "../src/components/uvod/hlavni-zpravy";
import type { Radek, RadkyUdalosti } from "../src/lib/uvod/radky-typy";

const r = (klic: string, jine: object = {}) => ({ klic, kam: `/incident/${klic}/`, kdy: "2026-12-24T08:00:00Z", klice: [], dulezitost: { uroven: "klicove" }, ...jine }) as unknown as Radek;
const radky = (cesko: Radek[], hranice: Radek[] = []): RadkyUdalosti => ({ cesko, evropa: [], hranice, more: [], dalsich: 0 });

describe("zprávy u mapy", () => {
  it("vynechá verdikt, běžné a nepřeložené; každou ukáže jednou", () => {
    const a = r("a");
    const vse = radky([r("verdikt"), a, r("bezna", { dulezitost: { uroven: "bezne" } }), r("polsky", { cizojazycne: true })], [a, r("prelozena", { cizojazycne: true, prelozeno: { z: "pl", puvodni: "x" } })]);
    expect(hlavniZpravy(vse, "/incident/verdikt/", 5).map((x) => x.klic)).toEqual(["a", "prelozena"]);
  });
});

it("nová zpráva o starší události ukáže, kdy se to stalo", () => {
  const ted = new Date("2026-12-24T12:00:00Z").getTime();
  expect(kdyStalo({ stalo: "2026-12-12", kdy: "2026-12-24T06:32:00Z" }, ted)).toMatch(/12.*, nově dnes 7:32/);
});
