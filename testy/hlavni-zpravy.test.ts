import { describe, expect, it } from "vitest";
import { hlavniZpravy, kdyStalo } from "../src/components/uvod/hlavni-zpravy";
import type { Radek, RadkyUdalosti } from "../src/lib/uvod/radky-typy";

const r = (klic: string, jine: object = {}) => ({ klic, kam: `/incident/${klic}/`, kdy: "2026-12-24T08:00:00Z", kodZeme: "CZ", fronty: ["kyber"], klice: [], dulezitost: { uroven: "klicove" }, ...jine }) as unknown as Radek;
const radky = (cesko: Radek[], hranice: Radek[] = []): RadkyUdalosti => ({ cesko, evropa: [], hranice, more: [], dalsich: 0 });

describe("zprávy u mapy", () => {
  it("naléhavé a klíčové první, pak podle důležitosti; běžné, nepřeložené, mimo Evropu a bez oblasti ne", () => {
    const d = (skore: number) => ({ dulezitost: { uroven: "dulezite", skore } });
    const a = r("banky", { dulezitost: { uroven: "klicove", skore: 100 } });
    const vse = radky(
      [a, r("bezna", { dulezitost: { uroven: "bezne" } }), r("polsky", { cizojazycne: true }), r("pozar", { fronty: [] })],
      [a, r("viden", d(53)), r("dron", { ...d(41), naliehavost: { druh: "x" } }), r("havana", { kodZeme: "CU" }), r("prelozena", { ...d(60), cizojazycne: true, prelozeno: { z: "pl", puvodni: "x" } })],
    );
    expect(hlavniZpravy(vse, 9).map((x) => x.klic)).toEqual(["banky", "dron", "prelozena", "viden"]);
    expect(hlavniZpravy(vse, 3)).toHaveLength(3);
  });
});

it("nová zpráva o starší události ukáže, kdy se to stalo", () => {
  const ted = new Date("2026-12-24T12:00:00Z").getTime();
  expect(kdyStalo({ stalo: "2026-12-12", kdy: "2026-12-24T06:32:00Z" }, ted)).toMatch(/12.*, nově dnes 7:32/);
});
