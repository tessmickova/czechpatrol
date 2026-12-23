import { describe, expect, it } from "vitest";
import { cileTextu, hromadnyPredmet, pocetLidi, poctyVeci } from "../src/lib/pocty";

/*
  Počty a cíle v titulku (23. 12. 2026). Podle nich se spojí táž událost ve dvou
  jazycích a oddělí dvě různé se stejnými slovy. Číslovka se dřív brala podle
  začátku slova: „dvanáct“ i „dvacet“ byly dva a „šestnáctiletý“ šest.
*/
describe("kolik lidí titulek jmenuje", () => {
  it.each([
    ["V Německu zadrželi dvojici podezřelou z přípravy útoku", 2], ["Germany arrests 2 Latvian nationals over arson plot", 2], ["Four men arrested over planned arson attack", 4],
    ["Policie zadržela dvanáct lidí kvůli žhářství ve skladech", 12], ["Kvůli špionáži zadrželi dvacet lidí", 20], ["Pět podezřelých ze žhářství zadrženo", 5], ["Polícia zatkla dvoch mužov", 2],
  ])("%s → %i", (titulek, n) => expect(pocetLidi(titulek)).toBe(n));
  it.each([
    "Policie zadržela šestnáctiletého mladíka, který plánoval útok", "Poland detains 17-year-old Ukrainian", "Policie zadržela Petra K. kvůli špionáži",
    "Policie zatkla muže, který plánoval útok na čtyři rozvodny", "Zadrželi tři kilogramy výbušnin", "Muž zadržený na 48 hodin",
  ])("%s → počet neříká", (titulek) => expect(pocetLidi(titulek)).toBeNull());
});

describe("číslo a čeho", () => {
  it("tisíce s mezerou jsou jedno číslo, letopočet a korun se nepočítají", () => {
    expect([...poctyVeci("Bez proudu je 12 500 domácností")]).toEqual(["12500 domac"]);
    expect([...poctyVeci("Ministerstvo povolalo 3 000 vojáků")]).not.toEqual([...poctyVeci("Doklady dostane 5 000 vojáků")]);
    expect([...poctyVeci("Od 10. 12. 2026 úřady vydaly 300 milionů korun")]).toEqual([]);
  });
});

describe("hromadný předmět a druh cíle", () => {
  it.each([
    ["Kvůli kyberútokům odstavilo servery několik měst v ČR", "mesta"], ["Kyberútok odstavil weby v několika městech", "mesta"], ["Several Czech cities hit by cyberattack", "mesta"],
    ["Hackeri napadli niekoľko českých miest", "mesta"], ["Řada měst hlásí výpadek", "mesta"], ["Několik městských úřadů nevydává doklady", "urady"], ["Rada města schválila rozpočet", null], ["Vnitro po útoku obnovuje systémy", null],
  ])("%s → %s", (titulek, co) => expect(hromadnyPredmet(titulek)).toBe(co));
  it("ministerstvo pozná i s tím, které to je; bankovní identita není banka", () => {
    expect([...cileTextu("Kyberútok na ministerstvo zdravotnictví")]).toEqual(["ministerstvo zdravotnictví"]);
    expect([...cileTextu("Czech defence ministry hit by hackers")]).toEqual(["ministerstvo obrany"]);
    expect([...cileTextu("Kyberútok zasáhl radnici a krajský úřad")]).toEqual(["radnice", "kraj"]);
    expect([...cileTextu("Přihlášení bankovní identitou znovu funguje")]).toEqual([]);
  });
});
