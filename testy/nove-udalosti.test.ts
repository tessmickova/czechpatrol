import { describe, expect, it } from "vitest";
import { novychUdalosti } from "../src/lib/uvod/nove";
import type { Radek, RadkyUdalosti } from "../src/lib/uvod/radky-typy";

const TED = new Date("2026-12-24T12:00:00Z").getTime();
const r = (klic: string, kdy: string | null, jine: Partial<Radek> = {}) => ({ klic, kdy, klice: [], ...jine }) as unknown as Radek;
const radky = (x: Partial<RadkyUdalosti>): RadkyUdalosti => ({ cesko: [], evropa: [], hranice: [], more: [], dalsich: 0, ...x });

describe("počet nových událostí v kolečku", () => {
  it("počítá posledních 24 hodin a každou událost jednou", () => {
    const a = r("a", "2026-12-24T08:00:00Z");
    expect(novychUdalosti(radky({ cesko: [a, r("b", "2026-12-23T11:00:00Z")], hranice: [a], evropa: [r("c", "2026-12-23T13:00:00Z")] }), TED)).toBe(2);
  });
  it("nepočítá budoucí, bez data ani nepřeložené", () => {
    expect(novychUdalosti(radky({ evropa: [r("a", "2026-12-25T08:00:00Z"), r("b", null), r("c", "2026-12-24T08:00:00Z", { cizojazycne: true } as Partial<Radek>)] }), TED)).toBe(0);
  });
});

it("Důležité zprávy počítají jen důležité", () => {
  const x = radky({ cesko: [r("a", "2026-12-24T08:00:00Z"), r("b", "2026-12-24T08:00:00Z", { dulezitost: { uroven: "klicove" } } as Partial<Radek>)] });
  expect(novychUdalosti(x, TED, true)).toBe(1);
});
