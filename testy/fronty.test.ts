import { describe, expect, it } from "vitest";
import incidentyData from "../data/incidenty.json";
import typyUtoku from "../data/typy-utoku.json";
import { FRONTY, frontyUdalosti, nejvicVCesku, pasmoTabule, SLOVO_PASMA, stavFront, STUPNICE, zemeNaMape, type UdalostFronty } from "../src/lib/uvod/fronty";
import { UROVNE, zDeseti } from "../src/lib/skala";
import { PORADI_KATEGORII } from "../src/lib/kategorie";
import type { Incident, Uroven } from "../src/lib/typy";

/*
  Fronty na úvodu (22. 12. 2026): co se kde děje, jak moc a jestli i v Česku.
  Čtenář si z nich za vteřinu udělá obrázek, takže chyba v přiřazení nebo
  v míře je horší než chyba v odstavci textu.
*/
const TED = Date.parse("2026-12-22T19:00:00Z");
const u = (slug: string, x: Partial<UdalostFronty> & { uroven: Uroven }): UdalostFronty => ({
  slug, titulek: slug, kodZeme: "PL", zeme: "Polsko", kdy: "2026-12-20T10:00:00Z", stalo: x.kdy ?? "2026-12-20T10:00:00Z", fronty: ["kyber"], vCesku: false, zasahlo: [x.kodZeme ?? "PL"], ...x,
});

describe("přiřazení události k frontě", () => {
  it("rozhoduje skutek, ne souvislost", () => {
    expect(frontyUdalosti({ kategorie: ["drony", "nato", "hranice"], titulek: "Drony zasáhly tři lodě" })).toEqual(["drony"]);
    expect(frontyUdalosti({ kategorie: ["sabotaz", "infrastruktura"], titulek: "Žhářství u rozvodny" })).toEqual(["sabotaz"]);
    expect(frontyUdalosti({ kategorie: ["rusko", "nato"], titulek: "Kaliningrad: posílení armády" })).toEqual(["vojsko"]);
  });
  it("kyberútok na rafinerii je kyberútok i palivo", () => {
    expect(frontyUdalosti({ kategorie: ["kyber", "infrastruktura", "cr"], titulek: "Kyberútok na Orlen", sluzby: ["palivo"] })).toEqual(["kyber", "energie"]);
    expect(frontyUdalosti({ kategorie: ["kyber", "cr"], titulek: "Kyberútok na vnitro", sluzby: ["urady"] })).toEqual(["kyber"]);
  });
  it("hrozba bombou i výbuch s neznámou příčinou tam patří i bez kategorie, zbytek ne", () => {
    expect(frontyUdalosti({ kategorie: ["cr"], titulek: "Brno: kvůli anonymnímu oznámení o bombě evakuovali centrum" })).toEqual(["sabotaz"]);
    expect(frontyUdalosti({ kategorie: ["vysetrovani"], titulek: "Policie odhalila plánovaný útok s výbušninou" })).toEqual(["sabotaz"]);
    expect(frontyUdalosti({ kategorie: ["rusko"], titulek: "Sarov: výbuch v ruském jaderném středisku, pět mrtvých" })).toEqual(["sabotaz"]);
    expect(frontyUdalosti({ kategorie: ["cr"], titulek: "Policie hledá svědky střelby v obchodním centru" })).toEqual(["sabotaz"]);
    expect(frontyUdalosti({ kategorie: ["rusko"], titulek: "Rusko změnilo pravidla pro cizince" })).toEqual([]);
  });
});

describe("země u závažnosti", () => {
  it("jsou jen ty, které ji opravdu mají", () => {
    const s = stavFront([u("srbsko", { uroven: "Y3", kodZeme: "RS", fronty: ["sabotaz"] }), u("slovensko", { uroven: "G3", kodZeme: "SK", fronty: ["sabotaz"] })], TED).find((x) => x.klic === "sabotaz")!;
    expect(s.okoli?.slovo).toBe("střední");
    expect(s.zemeMiry).toEqual(["RS"]);
    expect(s.zeme).toEqual(["RS", "SK"]);
  });
});

describe("míra", () => {
  const udalosti = [
    u("vnitro", { uroven: "O1", kodZeme: "CZ", vCesku: true, kdy: "2026-12-10T10:00:00Z" }),
    u("orlen", { uroven: "Y2", vCesku: true, fronty: ["kyber", "energie"], zasahlo: ["PL", "CZ", "LT", "SK"] }),
    u("rumunsko", { uroven: "Y3", kodZeme: "RO", fronty: ["drony"] }),
  ];
  const stav = stavFront(udalosti, TED);
  const f = (k: string) => stav.find((x) => x.klic === k)!;

  it("Česko a okolí mají každé svou, podle nejzávažnější události", () => {
    expect([f("kyber").cesko!.bod, f("kyber").cesko!.slovo, f("kyber").cesko!.udalosti]).toEqual([7, "vysoká", 2]);
    expect(f("kyber").okoli!.bod).toBe(5);
    expect(f("kyber").zeme).toEqual(["PL", "LT", "SK"]);
  });
  it("stupnice na tabuli sedí se všemi úrovněmi: barva, slovo i číslo říkají totéž", () => {
    for (const k of Object.keys(UROVNE) as Uroven[]) {
      const z = STUPNICE.find((x) => zDeseti(k) >= x.od && zDeseti(k) <= x.do)!;
      expect([k, z.pasmo, z.slovo]).toEqual([k, pasmoTabule(UROVNE[k].pasmo), SLOVO_PASMA[pasmoTabule(UROVNE[k].pasmo)]]);
    }
  });
  it("útok mimo Evropu se do řádku Evropa nepočítá", () => {
    const s = stavFront([u("ropovod", { uroven: "O1", kodZeme: "SA", fronty: ["energie"] })], TED).find((x) => x.klic === "energie")!;
    expect([s.okoli, s.cesko, s.zeme]).toEqual([null, null, []]);
  });
  it("dění jen v cizině netvrdí nic o Česku", () => {
    expect(f("drony").cesko).toBeNull();
    expect(f("drony").okoli!.bod).toBe(6);
  });
  it("fronta bez události zůstává v seznamu prázdná", () => {
    expect(stav).toHaveLength(FRONTY.length);
    expect([f("vojsko").cesko, f("vojsko").okoli, f("vojsko").hlavni, f("vojsko").pocet]).toEqual([null, null, null, 0]);
  });
  it("po čtrnácti dnech událost zmizí i ze stránky otevřené přes noc", () => {
    expect(stavFront(udalosti, Date.parse("2026-12-25T10:00:00Z")).find((x) => x.klic === "kyber")!.cesko!.bod).toBe(5);
    expect(zemeNaMape(udalosti, Date.parse("2027-02-01T10:00:00Z"))).toEqual([]);
  });
  it("na mapě svítí i země, na kterou událost dopadla", () => {
    const m = zemeNaMape(udalosti, TED);
    expect(m[0]).toMatchObject({ kod: "CZ", bod: 7, fronty: ["kyber", "energie"], udalosti: 2 });
    expect(m.map((x) => x.kod).sort()).toEqual(["CZ", "LT", "PL", "RO", "SK"]);
  });
  it("nejvíc v Česku: nejvyšší míra, ne nejvíc událostí", () => {
    expect(nejvicVCesku(stav)!.klic).toBe("kyber");
    expect(nejvicVCesku(stavFront([udalosti[2]], TED))).toBeNull();
  });
});

describe("odkazy a data", () => {
  it("každá fronta vede na existující téma a radu", () => {
    const kotvy = new Set((typyUtoku as { klic: string }[]).map((t) => t.klic));
    for (const f of FRONTY) {
      expect(PORADI_KATEGORII as string[], f.klic).toContain(f.tema);
      expect(kotvy.has(f.rada.kam.split("#")[1]), f.klic).toBe(true);
    }
  });
  it("zasažené země jsou dvoupísmenné kódy a neopakují zemi události", () => {
    for (const i of incidentyData as unknown as Incident[]) {
      for (const k of i.zasazeneZeme ?? []) {
        expect(k, i.slug).toMatch(/^[A-Z]{2}$/);
        expect(k, i.slug).not.toBe(i.kodZeme);
      }
    }
  });
});
