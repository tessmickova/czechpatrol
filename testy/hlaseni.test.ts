import { describe, expect, it } from "vitest";
import okresy from "../src/lib/kraje/okresy.json";
import { KRAJE_WEBU } from "../src/lib/kraje";
import { ctiOdpovedi, kdoHlasi, kZodpovezeni, mistoHlaseni, okresyKraje, type Hlaseni } from "../src/lib/uvod/hlaseni";

const h = (id: number, kraj: string, okres: string): Hlaseni => ({ id, kraj, okres, druh: "proud", ano: 1, potvrzeno: false, kdy: "" });
describe("hlášení z okolí", () => {
  it("okresy patří ke krajům webu a je jich 77", () => {
    expect(Object.keys(okresy)).toEqual(KRAJE_WEBU.map((k) => k.klic));
    expect(KRAJE_WEBU.flatMap((k) => okresyKraje(k.klic))).toHaveLength(77);
  });
  it("ptá se jen lidí z kraje a každého jednou", () => {
    const vse = [h(1, "moravskoslezsky", "opava"), h(2, "praha", "praha"), h(3, "moravskoslezsky", "karvina")];
    expect(kZodpovezeni(vse, "moravskoslezsky", { 1: { co: "nahlasil", kdy: 0 } }).map((x) => x.id)).toEqual([3]);
    expect(kZodpovezeni(vse, null, {})).toEqual([]);
  });
  it("jedno klepnutí se nevydává za jistotu", () => {
    expect(kdoHlasi({ ano: 1, potvrzeno: false })).toBe("Zatím nepotvrzeno, hlásí to jeden člověk");
    expect(kdoHlasi({ ano: 5, potvrzeno: true })).toBe("Potvrzeno, hlásí to 5 lidí");
    expect([mistoHlaseni(h(1, "moravskoslezsky", "opava")), mistoHlaseni(h(2, "praha", "praha"))]).toEqual(["Okres Opava", "Praha"]);
  });
  it("odpovědi v prohlížeči po dni zapomene a rozbité úložiště nevadí", () => {
    expect(ctiOdpovedi('{"1":{"co":"ano","kdy":0},"2":{"co":"ne","kdy":90000000}}', 100_000_000)).toEqual({ 2: { co: "ne", kdy: 90_000_000 } });
    expect(ctiOdpovedi("{rozbité", 0)).toEqual({});
  });
});
