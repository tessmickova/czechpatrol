import { describe, expect, it } from "vitest";
import { KRAJE } from "../src/config/web";
import { aktivniVypadek, podleKraju, podleStavu, udalostiVypadku } from "../src/lib/vypadky-uradu";

/*
  Výpadky úřadů (11. 12. 2026). Služba občanům stojí na tom, že u každé
  položky je zdroj a kraj sedí — jinak by dlaždice počítaly špatně.
*/
const STAVY = ["nefunguje", "omezeno", "obnoveno", "nejasne"];
const https = (u: string) => /^https:\/\//.test(u);

describe("výpadky úřadů", () => {
  it("každý úřad má platný kraj, stav, datum a zdroj s adresou", () => {
    for (const u of udalostiVypadku()) {
      for (const x of u.urady) {
        expect(KRAJE as readonly string[], `${x.obec}: kraj`).toContain(x.kraj);
        expect(STAVY, `${x.obec}: stav`).toContain(x.stav);
        expect(x.ohlaseno, x.obec).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(https(x.zdroj.url), `${x.obec}: zdroj`).toBe(true);
        expect(x.coNejde.length, x.obec).toBeGreaterThan(3);
      }
      for (const c of u.celostatni) {
        expect(STAVY).toContain(c.stav);
        expect(c.zdroje.length, c.klic).toBeGreaterThan(0);
        for (const z of c.zdroje) expect(https(z.url), c.klic).toBe(true);
      }
      if (u.kontakt) expect(https(u.kontakt.zdroj.url)).toBe(true);
      expect(JSON.stringify(u)).not.toContain("[DOPLNIT]");
    }
  });
  it("co nejde, stojí před tím, co už zase funguje", () => {
    const c = (stav: string) => ({ klic: stav, stav }) as never;
    expect(podleStavu([c("obnoveno"), c("nejasne"), c("omezeno"), c("nefunguje")]).map((x) => x.stav)).toEqual(["nefunguje", "omezeno", "nejasne", "obnoveno"]);
  });
  it("kraje jsou všechny a úřady se v nich neztratí", () => {
    const u = aktivniVypadek();
    if (!u) return;
    const k = podleKraju(u);
    expect(k).toHaveLength(14);
    expect(k.reduce((n, x) => n + x.urady.length, 0)).toBe(u.urady.length);
  });
});

describe("/vypadky-uradu.json", () => {
  it("nese stejné úřady jako stránka a počty podle krajů sedí", async () => {
    const { GET } = await import("@/app/vypadky-uradu.json/route");
    const telo = await GET().json();
    expect(telo.verze).toBe(1);
    for (const u of telo.udalosti) {
      expect(u.pocetUradu).toBe(u.urady.length);
      expect(u.kraje.reduce((s: number, k: { pocetUradu: number }) => s + k.pocetUradu, 0)).toBe(u.urady.length);
      for (const x of u.urady) expect(x.zdroj.url).toMatch(/^https:\/\//);
    }
  });
});
