import fs from "node:fs";
import { describe, expect, it } from "vitest";
import mapaEvropy from "../src/lib/uvod/mapa-evropy.json";
import typyUtoku from "../data/typy-utoku.json";
import { TIPY_KYBER } from "../src/lib/kyber";
import { FRONTY, rozdelTitulek, stavFront, strucne, udalostKratce, type UdalostFronty } from "../src/lib/uvod/fronty";
import { pocasiNaTabuli, type PocasiNaTabuli } from "../src/lib/uvod/pocasi";
import type { PrehledSluzeb, SluzbaUvodu } from "../src/lib/uvod/sluzby-uvodu";
import { dlazdiceStavu, vetaOpatreni, vetaSluzeb, type DlazdiceStavu, type TonStavu } from "../src/lib/uvod/stav-ceska";
import type { UredniPolozka, UredniPrehled } from "../src/lib/uvod/uredni";
import { verdikt } from "../src/lib/uvod/verdikt";
import { ROZLOZENI_SIROKE, ROZLOZENI_TELEFON, vyrezMapy } from "../src/lib/uvod/vyrez";
import { jindeSlovy, type VystrahyUvodu } from "../src/lib/uvod/vystrahy";

/*
  Tabule a dlaždice stavů na úvodu (22. 12. 2026). Fajfka a verdikt jsou
  nejsilnější tvrzení na stránce: člověk si je přečte dřív než jakýkoli text.
  Nesmí proto stát u ničeho, co jsme nepřečetli, ani si odporovat s mapou.
*/
const sluzba = (klic: string, ton: SluzbaUvodu["ton"]) => ({ klic, nazev: klic, ikona: "elektrina", ton }) as unknown as SluzbaUvodu;
const sluzby = (x: Partial<Record<"hlasene" | "klidne" | "neoverime", SluzbaUvodu[]>>) => ({ hlasene: [], klidne: [], neoverime: [], ...x }) as unknown as PrehledSluzeb;
const polozka = (klic: string, x: Partial<UredniPolozka> = {}) => ({ klic, nazev: klic, plati: false, precteno: ["vláda"], nejde: [], ...x }) as unknown as UredniPolozka;
const uredni = (x: { plati?: UredniPolozka[]; neoverime?: UredniPolozka[]; klid?: UredniPolozka[] }) => ({ plati: x.plati ?? [], neoverime: x.neoverime ?? [], skupiny: [{ klic: "vyhlaseni", navesti: "", polozky: x.klid ?? [] }] }) as unknown as UredniPrehled;

describe("dlaždice stavů", () => {
  it("fajfka jen u přečteného, hlášení vykřičníkem, nepřečtené bez světla", () => {
    const d = dlazdiceStavu(sluzby({ hlasene: [sluzba("palivo", "pozor")], klidne: [sluzba("elektrina", "klid")], neoverime: [sluzba("banky", "nevime")] }), uredni({ klid: [polozka("mobilizace")] }));
    expect(d.map((x) => [x.klic, x.druh, x.ton, x.slovo])).toEqual([["elektrina", "sluzba", "ok", "bez hlášení"], ["palivo", "sluzba", "pozor", "hlášení"], ["banky", "sluzba", "nevime", "kde ověřit"], ["mobilizace", "opatreni", "ok", "bez vyhlášení"]]);
  });
  it("jedna nepřečtená položka stačí, aby „bez vyhlášení“ nezaznělo", () => {
    const d = dlazdiceStavu(sluzby({}), uredni({ klid: [polozka("nouzovy-stav")], neoverime: [polozka("valecny-stav", { precteno: [] })] }));
    expect(d).toEqual([expect.objectContaining({ klic: "nouze", ton: "nevime", slovo: "kde ověřit" })]);
  });
  it("co platí, nese vlastní jméno: válečný stav pod nápisem „Nouzový stav“ by byl nepravdivý údaj", () => {
    const d = dlazdiceStavu(sluzby({}), uredni({ plati: [polozka("valecny-stav", { plati: true, nazev: "Válečný stav", skupina: "vyhlaseni" }), polozka("schuze-parlamentu", { plati: true, nazev: "Mimořádná schůze", skupina: "vyhlaseni" })], klid: [polozka("nouzovy-stav")] }));
    expect(d.map((x) => [x.nazev, x.druh, x.ton, x.slovo])).toEqual([["Válečný stav", "opatreni", "vazne", "platí"], ["Mimořádná schůze", "opatreni", "vazne", "platí"]]);
    expect(vetaOpatreni(d)).toBe("Platí: válečný stav a mimořádná schůze.");
  });
  it("vedle toho, co platí, zůstane vidět i to, co se přečíst nepodařilo; „další jsme nenašli“ pak nezazní", () => {
    const d = dlazdiceStavu(sluzby({}), uredni({ plati: [polozka("nouzovy-stav", { plati: true, nazev: "Nouzový stav", skupina: "vyhlaseni" })], klid: [polozka("mobilizace")], neoverime: [polozka("valecny-stav", { nazev: "Válečný stav", precteno: [] })] }));
    expect(d.map((x) => [x.nazev, x.slovo])).toEqual([["Nouzový stav", "platí"], ["Válečný stav", "kde ověřit"], ["Mobilizace", "bez vyhlášení"]]);
    expect(vetaOpatreni(d)).toBe("Platí: nouzový stav.");
  });
  it("článek 4 je aktivovaný, ne vyhlášený, a bez červené", () => {
    const d = dlazdiceStavu(sluzby({}), uredni({ plati: [polozka("clanek-4", { plati: true, nazev: "Článek 4 NATO: společné porady", skupina: "nato" })] }));
    expect(d[0]).toMatchObject({ nazev: "Článek 4 NATO", ton: "pozor", slovo: "aktivován" });
  });
  it("„omezení“ smí zaznít, jen když ho nese zdroj; zmínka ani související událost omezení nejsou", () => {
    const s = (klic: string, slovo: string) => ({ ...sluzba(klic, "pozor"), slovo }) as SluzbaUvodu;
    const d = dlazdiceStavu(sluzby({ hlasene: [s("palivo", "související událost"), s("urady", "zčásti omezené")] }), uredni({}));
    expect(d.map((x) => [x.klic, x.slovo])).toEqual([["palivo", "hlášení"], ["urady", "omezení"]]);
  });
  it("když člověk zapsal, čeho se hlášení týká, řekne to dlaždice i věta", () => {
    const s = { ...sluzba("palivo", "pozor"), slovo: "související událost", popis: { slovo: "omezený velkoobchod", veta: "útok omezil velkoobchod, čerpací stanice měly paliva dost" } } as SluzbaUvodu;
    const d = dlazdiceStavu(sluzby({ hlasene: [s, sluzba("urady", "pozor")], klidne: [sluzba("plyn", "klid")] }), uredni({}));
    expect(d.find((x) => x.klic === "palivo")?.slovo).toBe("omezený velkoobchod");
    expect(vetaSluzeb(d)).toEqual({ hlaseni: "Hlášení: palivo a úřady. Útok omezil velkoobchod, čerpací stanice měly paliva dost.", zbytek: "U ostatních jsme hlášení nenašli." });
  });
  it("článek 4 a 5 NATO se aktivují, nevyhlašují", () => {
    expect(dlazdiceStavu(sluzby({}), uredni({ klid: [polozka("clanek-4"), polozka("clanek-5")] }))[0].slovo).toBe("bez aktivace");
  });
  it("nikde netvrdí „nevyhlášeno“ ani „v pořádku“", () => {
    const d = dlazdiceStavu(sluzby({ klidne: [sluzba("plyn", "klid")] }), uredni({ klid: ["nouzovy-stav", "mobilizace", "hranice", "clanek-4"].map((k) => polozka(k)) }));
    expect(d.map((x) => x.slovo).join(" ")).not.toMatch(/nevyhlášen|neplatí|pořádku|funguje|klid/i);
  });
});

describe("věty nad dlaždicemi", () => {
  const d = (druh: DlazdiceStavu["druh"], ...t: [string, TonStavu][]) => t.map(([nazev, ton]): DlazdiceStavu => ({ klic: nazev, druh, nazev, ikona: "", ton, slovo: "" }));
  it("běžný den: co má hlášení, u ostatních jsme je nenašli", () => {
    expect(vetaSluzeb(d("sluzba", ["Palivo", "pozor"], ["Úřady", "pozor"], ["Plyn", "ok"]))).toEqual({ hlaseni: "Hlášení: palivo a úřady.", zbytek: "U ostatních jsme hlášení nenašli." });
  });
  it("kde víme, jak to teď je, stojí to hned za jmény", () => {
    const [palivo, urady, plyn] = d("sluzba", ["Palivo", "pozor"], ["Úřady", "pozor"], ["Plyn", "ok"]);
    const s = [{ ...palivo, veta: "čerpací stanice měly paliva dost" }, { ...urady, veta: "doklady úřady vyřizují" }, plyn];
    expect(vetaSluzeb(s).hlaseni).toBe("Hlášení: palivo a úřady. Čerpací stanice měly paliva dost, doklady úřady vyřizují.");
    expect(vetaSluzeb([palivo, { ...urady, veta: "doklady úřady vyřizují" }]).hlaseni).toBe("Hlášení: palivo a úřady. Doklady úřady vyřizují.");
  });
  it("„u ostatních“ zazní, jen když jsou ostatní přečtené; jinak se vyjmenují ty bez hlášení", () => {
    expect(vetaSluzeb(d("sluzba", ["Palivo", "pozor"], ["Banky", "nevime"], ["Plyn", "ok"])).zbytek).toBe("Bez hlášení: plyn.");
    expect(vetaSluzeb(d("sluzba", ["Palivo", "pozor"], ["Banky", "nevime"])).zbytek).toBe("");
  });
  it("opatření se do věty o službách nepletou a naopak", () => {
    const vse = [...d("sluzba", ["Plyn", "ok"]), ...d("opatreni", ["Mobilizace", "vazne"], ["NATO, čl. 4 a 5", "ok"])];
    expect(vetaSluzeb(vse)).toEqual({ hlaseni: "", zbytek: "Žádné hlášení jsme nenašli." });
    expect(vetaOpatreni(vse)).toBe("Platí: mobilizace. Další jsme nenašli.");
  });
  it("opatření: v klidu věta copywriterky, jinak jen to, co víme", () => {
    expect(vetaOpatreni(d("opatreni", ["Mobilizace", "ok"], ["Hranice", "ok"]))).toBe("V kontrolovaných zdrojích nejsou žádná celostátní omezení. Místní situace se může lišit.");
    expect(vetaOpatreni(d("opatreni", ["Mobilizace", "nevime"], ["Hranice", "ok"]))).toBe("Vyhlášení jsme nenašli: hranice.");
    expect(vetaOpatreni(d("opatreni", ["Mobilizace", "nevime"]))).toBe("Vyhlášená opatření najdete na webu vlády.");
    expect(vetaOpatreni(d("opatreni", ["Nouzový stav", "vazne"], ["Mobilizace", "nevime"]))).toBe("Platí: nouzový stav.");
  });
});

describe("počasí na tabuli", () => {
  const v = (stav: VystrahyUvodu["stav"], ...x: { jev?: string; stupen: string | null; predbezne?: boolean; zacala?: boolean; kraje?: string[]; mista?: string[]; uzemiNejasne?: boolean }[]) => ({ stav, moje: x.map((y) => ({ jev: "Silný vítr", predbezne: false, zacala: true, kraje: [], mista: [], uzemiNejasne: false, ...y })), jinde: [] }) as unknown as VystrahyUvodu;
  it("bere nejvyšší stupeň ČHMÚ a jev, který ho má", () => {
    expect(pocasiNaTabuli(v("plati", { stupen: "nizky" }, { jev: "Povodeň", stupen: "extremni" }))).toMatchObject({ bod: 9, pasmo: "cervena", slovo: "výstraha", jev: "povodeň", barva: "červený", doplnek: "povodeň a další" });
    expect(pocasiNaTabuli(v("plati", { stupen: "vysoky" }))).toMatchObject({ bod: 7, pasmo: "oranzova", doplnek: "silný vítr", barva: "oranžový" });
  });
  it("výstraha, která začne zítra, to řekne; dosah se počítá jen z nejvyššího stupně", () => {
    expect(pocasiNaTabuli(v("plati", { stupen: "vysoky", zacala: false, kraje: ["a", "b"] }, { stupen: "nizky", zacala: false, kraje: ["c"] }))).toMatchObject({ slovo: "výstraha začne", zacala: false, dosah: "Týká se 2 krajů." });
    expect(pocasiNaTabuli(v("plati", { stupen: "nizky" }), "Zlínský").dosah).toBe("Platí pro váš kraj.");
  });
  it("nižší výstraha už platí a vyšší teprve začne: řekne obojí", () => {
    expect(pocasiNaTabuli(v("plati", { jev: "Náledí", stupen: "nizky" }, { stupen: "vysoky", zacala: false }))).toMatchObject({ slovo: "výstraha", zacala: false, doplnek: "platí: náledí; začne: silný vítr" });
  });
  it("výstraha bez stupně zůstane výstrahou, jen se jí nevymyslí barva", () => {
    expect(pocasiNaTabuli(v("plati", { stupen: null }))).toMatchObject({ bod: 4, slovo: "výstraha", barva: "", jev: "silný vítr" });
  });
  it("výstraha jen pro část kraje neplatí pro celý", () => {
    expect(pocasiNaTabuli(v("plati", { stupen: "nizky", mista: ["Šumava"] }), "Plzeňský").dosah).toBe("Platí pro část vašeho kraje.");
  });
  it("nadpis a dosah mluví o týchž výstrahách: co teprve začne, se do krajů platné nepřičte", () => {
    const vitr = { stupen: "vysoky", kraje: ["Zlínský"] }, snih = { jev: "Silné sněžení", stupen: "vysoky", zacala: false, kraje: ["Jihomoravský", "Olomoucký", "Moravskoslezský"] };
    expect(pocasiNaTabuli(v("plati", vitr, snih))).toMatchObject({ jev: "silný vítr", dosah: "Týká se 1 kraje." });
    expect(pocasiNaTabuli(v("plati", vitr, { ...snih, zacala: true }))).toMatchObject({ jev: "silný vítr a silné sněžení", dosah: "Týká se 4 krajů." });
    /* Bez výčtu krajů platí výstraha pro celé Česko. */
    expect(pocasiNaTabuli(v("plati", { stupen: "vysoky", kraje: [] }, { ...snih, zacala: true })).dosah).toBe("Týká se všech krajů.");
  });
  it("kde výstraha platí, ČHMÚ neuvedl: o zvoleném kraji se nic netvrdí", () => {
    expect(pocasiNaTabuli(v("plati", { stupen: "vysoky", uzemiNejasne: true }), "Praha").dosah).toBe("Území ověřte u ČHMÚ.");
    expect(pocasiNaTabuli(v("plati", { stupen: "vysoky", uzemiNejasne: true })).dosah).toBe("");
  });
  it("výpadek ČHMÚ není „bez výstrahy“", () => {
    expect(pocasiNaTabuli(v("neoverime"))).toMatchObject({ bod: 0, slovo: "na webu ČHMÚ" });
    expect(pocasiNaTabuli(v("zadna")).slovo).toBe("bez výstrahy");
  });
  it("jiné kraje: skutečný stupeň, a jestli to platí, teprve začne, nebo je to výhled", () => {
    const j = (stav: string, ...x: { stupen: string | null; predbezne?: boolean; zacala?: boolean }[]) => ({ ...v(stav as never), jinde: x.map((y) => ({ jev: "Povodeň", predbezne: false, zacala: true, ...y })) }) as unknown as VystrahyUvodu;
    expect(pocasiNaTabuli(j("jinde", { stupen: "extremni" }, { stupen: "nizky" }), "Praha")).toMatchObject({ jinde: { pasmo: "cervena", slovo: "výstraha" }, doplnek: "platí v jiném kraji" });
    expect(pocasiNaTabuli(j("jinde", { stupen: "vysoky", zacala: false }), "Praha")).toMatchObject({ jinde: { pasmo: "oranzova", slovo: "výstraha začne" }, doplnek: "začne v jiném kraji" });
    expect(pocasiNaTabuli(j("jinde", { stupen: null, predbezne: true }), "Praha")).toMatchObject({ jinde: null, doplnek: "výhled v jiném kraji" });
    /* Ze seznamu, který se nepodařilo načíst, se nebere ani výstraha odjinud. */
    expect(pocasiNaTabuli(j("neoverime", { stupen: "vysoky" }), "Praha").jinde).toBeNull();
    expect(pocasiNaTabuli(v("zadna")).jinde).toBeNull();
    expect(jindeSlovy([{ predbezne: false, zacala: true }, { predbezne: false, zacala: true }]).veta).toBe("V jiných krajích platí 2, najdete je níž.");
    expect(jindeSlovy([{ predbezne: false, zacala: false }]).veta).toBe("V jiných krajích jedna teprve začne, najdete ji níž.");
  });
});

describe("verdikt", () => {
  const TED = Date.parse("2026-12-22T19:00:00Z");
  const u = (x: Partial<UdalostFronty>): UdalostFronty => ({ slug: "x", titulek: "x", kodZeme: "CZ", zeme: "Česko", kdy: "2026-12-20T10:00:00Z", stalo: x.kdy ?? "2026-12-20T10:00:00Z", uroven: "O1", fronty: ["kyber"], vCesku: true, zasahlo: ["CZ"], ...x });
  const klid: PocasiNaTabuli = { bod: 0, pasmo: null, slovo: "bez výstrahy", doplnek: "", jev: "", barva: "", zacala: false, dosah: "", jinde: null };
  const vitr = (bod: number, zacala = true): PocasiNaTabuli => ({ bod, pasmo: bod >= 7 ? "oranzova" : "zluta", slovo: "výstraha", doplnek: "silný vítr", jev: "silný vítr", barva: bod >= 7 ? "oranžový" : "žlutý", zacala, dosah: "Týká se 3 krajů.", jinde: null });
  const plati = (...x: [string, string][]) => x.map(([klic, nazev]) => ({ klic, nazev }));
  const z = (udalosti: UdalostFronty[], x: Partial<Parameters<typeof verdikt>[0]> = {}) => verdikt({ fronty: stavFront(udalosti, TED), pocasi: klid, plati: [], narusene: [], stare: false, malo: false, ...x });

  it("řekne, co je v Česku za 14 dní nejvážnější, se stejnou mírou jako dlaždice", () => {
    expect(z([u({ titulek: "Kyberútok na vnitro: doklady znovu fungují, omezená je agenda cizinců" })])).toMatchObject({
      klic: "fronta", kdy: "Nejvážnější v Česku za posledních 14 dní", nadpis: "Kyberútok na vnitro", pasmo: "oranzova", mira: { slovo: "vysoká", bod: 7 },
      udalost: { slug: "x", text: "Stalo se 20.\u00A012. Doklady znovu fungují, omezená je agenda cizinců." },
    });
  });
  it("titulek, který se nedá rozdělit, zůstane celý pod jménem oblasti", () => {
    expect(z([u({ titulek: "Brno: kvůli anonymnímu oznámení evakuovali obchodní centrum", fronty: ["sabotaz"], uroven: "Y2" })])).toMatchObject({ nadpis: "Výbuchy a sabotáže", udalost: { text: "Brno: kvůli anonymnímu oznámení evakuovali obchodní centrum, 20.\u00A012." } });
  });
  it("vážná událost v Česku má přednost před výstrahou i před poradou NATO", () => {
    const vazna = u({ uroven: "R1", titulek: "Útok na elektrárnu: kraj je bez proudu" });
    expect(z([vazna], { pocasi: vitr(7), plati: plati(["clanek-4", "Článek 4 NATO: společné porady"]) })).toMatchObject({ klic: "fronta", nadpis: "Útok na elektrárnu", mira: { slovo: "vážná" } });
    expect(z([vazna], { narusene: ["elektřina"] }).klic).toBe("sluzba");
  });
  it("píše den, kdy se to stalo, ne den, kdy se to zjistilo", () => {
    const v = z([u({ titulek: "Kyberútok na nemocnici: provoz obnovili", stalo: "2026-12-10T10:00:00Z", kdy: "2026-12-19T10:00:00Z" })]);
    expect(v.nadpis).toBe("Kyberútok na nemocnici");
    expect(v.udalost?.text.replace(/\u00A0/g, " ")).toBe("Stalo se 10. 12. Provoz obnovili.");
  });
  it("nevaruje vlastními slovy: z události staré dvanáct dní není dnešní hrozba", () => {
    for (const f of FRONTY) {
      const v = z([u({ fronty: [f.klic] })]);
      expect(`${v.kdy} ${v.nadpis}`, f.klic).not.toMatch(/pozor|dnes|hrozí|nebezpečí|poplach/i);
    }
  });
  it("dění jen v cizině ani nízká závažnost doma na první místo nepatří a klid se netvrdí", () => {
    expect(z([u({ kodZeme: "RO", zasahlo: ["RO"], vCesku: false, fronty: ["drony"] })]).klic).toBe("nic");
    const v = z([u({ uroven: "G2", fronty: ["sabotaz"] })]);
    expect(v).toMatchObject({ klic: "nic", nadpis: "Vážnou událost nemáme doloženou", mira: { slovo: "nízká", bod: 2 } });
    expect(v.proMe).toContain("Neznamená to, že se nic nestalo");
  });
  it("málo ověřených zpráv není klid", () => {
    const v = z([], { malo: true });
    expect(v.klic).toBe("malo");
    expect(v.proMe).toContain("Neznamená to klid ani ohrožení");
    /* Co doložené máme, řekne i tak. */
    expect(z([u({})], { malo: true }).klic).toBe("fronta");
  });
  it("vyhlášené opatření přebije všechno kromě starého přehledu a nezamlčí žádné další", () => {
    const valka = plati(["valecny-stav", "Válečný stav"], ["mobilizace", "Mobilizace"]);
    expect(z([u({})], { plati: valka, pocasi: vitr(7), narusene: ["elektřina"] })).toMatchObject({ klic: "plati", kdy: "Dnes v Česku", nadpis: "Platí válečný stav a mobilizace", pasmo: "cervena" });
    expect(z([u({})], { plati: valka, stare: true }).klic).toBe("stare");
  });
  it("článek 4 NATO je porada: bez červené a bez pokynů, vedle vyhlášeného stavu se ale vypíše", () => {
    const c4 = plati(["clanek-4", "Článek 4 NATO: společné porady"]);
    const v = z([u({})], { plati: c4 });
    expect(v).toMatchObject({ klic: "nato", nadpis: "NATO jedná podle článku 4", pasmo: "zluta" });
    expect(v.proMe).not.toMatch(/pokyny/);
    expect(z([], { plati: [...plati(["nouzovy-stav", "Nouzový stav"]), ...c4] }).nadpis).toBe("Platí nouzový stav a článek 4 NATO");
  });
  it("narušená služba je důležitější než událost před týdnem", () => {
    expect(z([u({})], { narusene: ["elektřina"] })).toMatchObject({ klic: "sluzba", nadpis: "Hlášené narušení: elektřina" });
  });
  it("vysoká výstraha ČHMÚ je před frontou, nízká za ní; co začne zítra, není „Dnes“", () => {
    expect(z([u({})], { pocasi: vitr(7) })).toMatchObject({ kdy: "Dnes v Česku", nadpis: "Výstraha: silný vítr", mira: null, stupen: "oranžový stupeň ČHMÚ", proMe: "Týká se 3 krajů. Celé znění a doporučení ČHMÚ je níž." });
    expect(z([u({})], { pocasi: vitr(7, false) })).toMatchObject({ kdy: "Počasí v Česku", nadpis: "Začne platit výstraha: silný vítr" });
    expect(z([u({})], { pocasi: vitr(4) }).klic).toBe("fronta");
    expect(z([], { pocasi: vitr(4) }).klic).toBe("pocasi");
  });
  it("starý přehled netvrdí nic o dnešku", () => {
    const v = z([], { stare: true });
    expect([v.klic, v.mira, v.pasmo]).toEqual(["stare", null, null]);
    expect(`${v.nadpis} ${v.proMe}`).not.toMatch(/nic vážného|bez/i);
  });
});

/* Zkrácením z rady vznikla nepravda: „Zpráva, která po úniku žádá platbu, je podvod“ bez slov „po úniku“ neplatí. */
describe("rada pod verdiktem", () => {
  it("je doslova z dat webu", () => {
    const vety = new Set<string>([...TIPY_KYBER, ...(typyUtoku as { predem: string[]; kdyzNastane: string[] }[]).flatMap((x) => [...x.predem, ...x.kdyzNastane])]);
    for (const f of FRONTY) expect([...vety], f.klic).toContain(f.proMe);
  });
});

/* 23. 12. 2026, provozovatelka: „pokud zdroje nejdou načíst, tak to na webu nepiš, čtenáře to nezajímá“. Klid z toho ale taky neplyne. */
describe("nepřečtený zdroj", () => {
  const d = dlazdiceStavu(sluzby({ klidne: [sluzba("plyn", "klid")], neoverime: [sluzba("banky", "nevime")] }), uredni({ neoverime: [polozka("mobilizace", { precteno: [] })] }));
  const texty = [...d.map((x) => x.slovo), vetaSluzeb(d).zbytek, vetaOpatreni(d), pocasiNaTabuli({ stav: "neoverime", moje: [], jinde: [] } as unknown as VystrahyUvodu).slovo];
  it("o něm web nemluví", () => {
    expect(texty.join(" ")).not.toMatch(/neověříme|nejde|nejdou|nepodařilo|nedostupn|bez údaje/i);
  });
  it("a nevydává ho za klid", () => {
    expect(d.find((x) => x.klic === "banky")).toMatchObject({ ton: "nevime", slovo: "kde ověřit" });
    expect(vetaSluzeb(d).zbytek).toBe("Bez hlášení: plyn.");
    expect(vetaOpatreni(d)).not.toMatch(/nejsou|nenašli/);
  });
});

describe("událost jednou větou", () => {
  const t = (titulek: string, stalo: string, zeme = "Česko") => udalostKratce({ titulek, stalo, zeme }).replace(/\u00A0/g, " ");
  it("co se stalo, kdy a jak to je teď; předložka podle toho, jak se číslo čte", () => {
    expect(t("Kyberútok na vnitro: doklady znovu fungují, omezená je agenda cizinců", "2026-12-10T00:00:00Z")).toBe("Kyberútok na vnitro z 10. 12.: doklady znovu fungují");
    expect(t("Kyberútok na Orlen: v Česku omezil velkoobchod", "2026-12-17T00:00:00Z", "Polsko")).toBe("Kyberútok na Orlen ze 17. 12.: v Česku omezil velkoobchod");
  });
  it("místo před dvojtečkou není událost", () => {
    for (const titulek of ["Brno: evakuovali obchodní centrum", "Srbsko: výbuchy v továrně", "Policie odhalila plánovaný útok", "České Budějovice: evakuovali soud", "Praha 4: neznámý volal o bombě"]) expect(rozdelTitulek({ titulek, zeme: "Srbsko" })).toBeNull();
    expect(rozdelTitulek({ titulek: "Žhářský útok v Praze: tři zadržení", zeme: "Česko" })).toEqual({ co: "Žhářský útok v Praze", jak: "tři zadržení" });
    expect(t("Brno: evakuovali obchodní centrum", "2026-12-11T00:00:00Z")).toBe("Brno: evakuovali obchodní centrum, 11. 12.");
  });
});

describe("krátký titulek", () => {
  it("skončí u první věcné čárky, bez trojtečky a bez visící předložky", () => {
    expect(strucne("Kyberútok na ministerstvo vnitra, přes prázdniny vypnuli systémy")).toBe("Kyberútok na ministerstvo vnitra");
    expect(strucne("Polsko, Litva: dron v přístavu")).toBe("Polsko, Litva: dron v přístavu");
    /* Desetinná čárka větu nedělí. */
    expect(strucne("Únik dat z e-shopu: přes 1,5 milionu účtů")).toBe("Únik dat z e-shopu: přes 1,5 milionu účtů");
    const dlouhy = strucne("Policie odhalila plánovaný útok s výbušninou na výrobnu munice u Vlašimi");
    expect(dlouhy).not.toMatch(/…|\s(?:na|u|v|s|a)$/);
    expect(dlouhy.length).toBeLessThanOrEqual(58);
  });
});

describe("výřez mapy", () => {
  const cz = mapaEvropy.zeme.CZ.znacka as number[];
  const body = (k: string[]) => k.map((x) => (mapaEvropy.zeme as unknown as Record<string, { znacka?: number[] }>)[x].znacka!);
  const uvnitr = (b: number[], v: ReturnType<typeof vyrezMapy>) => b[0] > v.x && b[0] < v.x + v.s && b[1] > v.y && b[1] < v.y + v.v;
  it.each([["telefon", ROZLOZENI_TELEFON], ["široká obrazovka", ROZLOZENI_SIROKE]] as const)("%s: Česko i všechny zasažené země jsou vidět a výřez nevyjede z mapy", (_, r) => {
    for (const zeme of [[], ["PL", "SK"], ["LT", "RO", "RS"], ["GB", "SE"], ["GB", "TR"]]) {
      const v = vyrezMapy(mapaEvropy, cz, body(zeme), r);
      expect(v.x).toBeGreaterThanOrEqual(0);
      expect(v.y).toBeGreaterThanOrEqual(0);
      expect(v.x + v.s).toBeLessThanOrEqual(mapaEvropy.sirka + 1);
      expect(v.y + v.v).toBeLessThanOrEqual(mapaEvropy.vyska + 1);
      for (const b of [cz, ...body(zeme)]) expect(uvnitr(b, v), zeme.join()).toBe(true);
    }
  });
  it("když se všechno nevejde, ukáže celou šířku mapy; značku pak drží u okraje CSS", () => {
    expect(vyrezMapy(mapaEvropy, cz, body(["FI", "TR"]), ROZLOZENI_SIROKE).s).toBe(mapaEvropy.sirka);
  });
  it("poměr stran sedí se stylem, jinak by se mapa zdeformovala", () => {
    const css = fs.readFileSync("src/components/uvod/tabule.module.css", "utf-8");
    expect(css).toMatch(new RegExp(`\\.mapa \\{[^}]*aspect-ratio: ${ROZLOZENI_TELEFON.pomer};`));
    expect(css).toMatch(new RegExp(`\\.scena \\{ aspect-ratio: ${ROZLOZENI_SIROKE.pomer}; \\}`));
  });
  it("bez vzdálené události se přiblíží", () => {
    expect(vyrezMapy(mapaEvropy, cz, body(["PL", "SK"]), ROZLOZENI_TELEFON).s).toBeLessThan(vyrezMapy(mapaEvropy, cz, body(["FI", "GB", "TR"]), ROZLOZENI_TELEFON).s);
  });
});
