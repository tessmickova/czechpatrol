import fs from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error — .mjs nástroj bez typů
import { coPoslat, klavesnice, pamet, zpravaSpravci } from "../nastroje/ke-schvaleni.mjs";
// @ts-expect-error — .mjs nástroj bez typů
import { ctiNavrhy } from "../nastroje/rozhlas.mjs";
import { nepotvrzeneZaznamy } from "../src/lib/data";
import { zemeZTitulku } from "../sber/udalosti";
import { morePodleTextu, neovereneNaMape } from "../src/lib/uvod/mapa-neoverene";
import type { Radek, RadkyUdalosti } from "../src/lib/uvod/radky-typy";

describe("návrh ke schválení", () => {
  const n = { id: "a", kratkyTitulek: "Zkouška", cekaNaCloveka: true, neznameho: ["x"] };
  it("ohlásí se hned, jednou se připomene a v noci mlčí", () => {
    const kdy = "2026-12-29T09:00:00Z", po = (h: string) => Date.parse(`2026-12-29T${h}:00Z`);
    expect(coPoslat([n, { id: "b" }], {})).toEqual([{ n, znovu: false }]);
    expect(coPoslat([n], { a: { kdy } }, po("10:00"))).toEqual([]);
    expect(coPoslat([n], { a: { kdy } }, po("12:30"))).toEqual([{ n, znovu: true }]);
    expect(coPoslat([n], { a: { kdy } }, po("22:30"))).toEqual([]);
    expect(coPoslat([n], { a: { kdy, pripomenuto: kdy } }, po("12:30"))).toEqual([]);
    expect(coPoslat([n], pamet(["a"]), po("12:30"))).toEqual([{ n, znovu: false }]);
    expect(zpravaSpravci(n).text).toContain("na webu to zatím není");
  });
  it("návrh, který by po schválení spadl, správci vůbec nepřijde", () => {
    expect(coPoslat([{ ...n, otazky: [{ otazka: "Mám něco dělat?", odpoved: "Tahle odpověď je na tlačítko moc dlouhá.", proc: "" }] }], {})).toEqual([]);
    expect(coPoslat([{ ...n, neznameho: [] }], {})).toEqual([]);
  });
  it("text, který se nevejde celý, nejde schválit naslepo", () => {
    const z = zpravaSpravci({ ...n, titulek: "x", fakta: ["y".repeat(5000)] });
    expect(z.cele).toBe(false);
    expect(klavesnice(n, z.cele).inline_keyboard).toHaveLength(1);
  });
  it("sám se nezveřejní žádnou z obou cest", () => {
    const kod = fs.readFileSync("nastroje/spravce.mjs", "utf8");
    expect(kod).toContain("if (n.cekaNaCloveka) return false;");
    expect(kod).toContain("&& !n.cekaNaCloveka && !jiz.has(n.id)");
  });
});

describe("dokud člověk nerozhodne", () => {
  it("není návrh na webu ani v Telegramu", () => {
    const ceka = new Set((JSON.parse(fs.readFileSync("data/navrhy.json", "utf8")) as { id: string; cekaNaCloveka?: boolean }[]).filter((n) => n.cekaNaCloveka).map((n) => n.id));
    expect([...nepotvrzeneZaznamy(), ...(ctiNavrhy() as { id: string }[])].filter((n) => ceka.has(n.id))).toEqual([]);
  });
});

describe("neověřené zprávy na mapě", () => {
  const TED = Date.parse("2026-12-29T12:00:00Z");
  const r = (klic: string, kodZeme: string, titulek: string, x: Partial<Radek> = {}) => ({ klic, kodZeme, titulek, kdy: "2026-12-28T10:00:00Z", stitek: "zachyceno", fronty: ["drony"], klice: [], dulezitost: { uroven: "dulezite" }, ...x }) as unknown as Radek;
  const mapa = (hranice: Radek[], uz: string[] = []) => neovereneNaMape({ cesko: [], evropa: [], hranice, more: [], dalsich: 0 } as RadkyUdalosti, new Set(uz), (k) => k !== "US", TED);
  it("Finsko dostane značku, i když nic doloženého nemáme", () => {
    expect(mapa([r("a", "FI", "Finsko vyšetřuje narušení vzdušného prostoru"), r("b", "FI", "Střela dopadla ve Finsku")])).toEqual([{ kod: "FI", fronta: "drony", zprav: 2 }]);
  });
  it("západ Evropy: jen co se stalo; zadržení se řekne slovem", () => {
    const z = (x: Radek[]) => neovereneNaMape({ cesko: [], evropa: x, hranice: [], more: [], dalsich: 0 } as RadkyUdalosti, new Set(), () => true, TED);
    expect(z([r("a", "ES", "Španělská policie zadržela podezřelého z kyberútoku", { fronty: ["kyber"] })])).toEqual([{ kod: "ES", fronta: "kyber", zprav: 1, zadrzeni: true }]);
    expect(z([r("a", "AT", "Žhářský útok ve Vídni", { fronty: ["sabotaz"] })])[0].kod).toBe("AT");
    expect(z([r("a", "FR", "Francie zvažuje sestřelování raket"), r("b", "DE", "Zřícení domu: Za výbuchem by mohl být spor", { fronty: ["sabotaz"] }), r("c", "NL", "Dron nad letištěm", { dulezitost: null, pocetZdroju: 1 })])).toEqual([]);
  });
  it("moře jen podle jména v titulku", () => {
    expect(mapa([r("a", "RO", "Dron nad Černým mořem")])[0].kod).toBe("XC");
    expect(morePodleTextu("Loď zadrželi ve Finském zálivu")).toBe("XB");
    expect(morePodleTextu("Rumunsko sestřelilo dron")).toBeNull();
  });
  it("běžná, stará, doložená ani už zakreslená zpráva značku nedostane", () => {
    expect(mapa([r("a", "FI", "x", { dulezitost: null, pocetZdroju: 1 }), r("b", "FI", "x", { kdy: "2026-12-10T10:00:00Z" }), r("c", "FI", "x", { stitek: "doloženo" }), r("d", "FI", "x", { fronty: [] }), r("e", "US", "x")])).toEqual([]);
    expect(mapa([r("a", "FI", "x")], ["FI"])).toEqual([]);
  });
});

describe("země zprávy", () => {
  it("útok na Kubu se stal na Kubě, ne v USA ani v Česku", () => {
    for (const t of ["Útok USA na Kubu vyvolává obavy", "Velvyslanec USA hájil útok na Kubu", "Snímky zveřejněné po úderu na Kubě", "Putin expresses solidarity with Cuba after US strikes on Havana"]) expect(zemeZTitulku(t)?.kod, t).toBe("CU");
    expect(zemeZTitulku("Hackeři napadli 65 institucí v USA")?.kod).toBe("US");
  });
});
