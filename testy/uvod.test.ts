import { describe, expect, it } from "vitest";
import konfigurace from "../data/cerstvost-zdroju.json";
import { KRIZOVE_VYSILANI } from "../src/lib/krizove-vysilani";
import { konecPlatnosti } from "../src/lib/cas";
import { KRAJE_WEBU, krajPodleKlice, vKraji } from "../src/lib/kraje";
import type { KonfiguraceCerstvosti } from "../src/lib/prehled/model";
import { KRAJE, type InformaceVstup, type SnimekPrehledu } from "../src/lib/prehled/typy";
import { jeStaryVypadek } from "../src/lib/vypadky-uradu";
import { prehledSluzeb, sluzbyKratce, SLUZBY_UVODU, type SluzbaVstup } from "../src/lib/uvod/sluzby-uvodu";
import { uredniKratce, uredniPrehled, type UredniVstup } from "../src/lib/uvod/uredni";
import { platnostVystrahy, uzemiVystrahy, vystrahyKratce, vystrahyUvodu } from "../src/lib/uvod/vystrahy";
import { radkyUdalostiUvodu, tykaSeCeska, vyberNovinek, type Radek, type RadkyUdalosti } from "../src/lib/uvod/radky";
import { vyberPrehledu } from "../src/components/uvod/udalosti";
import { jeCesky } from "../src/lib/jazyk";
// @ts-expect-error — skript bez typů (stejně jako testy/rozhlas.test.ts)
import { jeCesky as jeCeskyRozhlas } from "../nastroje/rozhlas.mjs";
import { jeJenProjev, jePredpoved } from "../nastroje/zasady-textu.mjs";
import { dulezitostUdalosti } from "../src/lib/dulezitost";
import type { Kandidat } from "../src/lib/typy";
import incidenty from "../data/incidenty.json";

/*
  Úvod jako přehled (22. 12. 2026, docs/DASHBOARD.md). Hlídá se hlavně to,
  co nesmí splést člověka: prázdno není výpadek, výpadek jednoho webu
  nesmaže, co řekly ostatní, a tentýž jev ve třech krajích je jeden řádek.
*/
const K = konfigurace as unknown as KonfiguraceCerstvosti;
const TED = Date.parse("2026-12-20T12:00:00Z");
const pred = (h: number) => new Date(TED - h * 3_600_000).toISOString();

const zdroj = (klic: string, h: number | null, blokovany = false) => ({
  klic, nazev: klic, odkaz: "https://example.cz/", blokovany,
  posledniUspech: h === null ? null : pred(h), posledniPokus: pred(0), posledniVysledek: h !== null && h < 1 ? ("ok" as const) : ("chyba" as const), chyba: null, neuspechuZaSebou: 0,
});
const snimek = (informace: InformaceVstup[], zdroje = [zdroj("chmi-cap", 0.5)]): SnimekPrehledu => ({
  verze: 1, generovano: pred(0), beh: { kdy: pred(0.5), zdroju: 30, ok: 28 }, zdroje, sluzby: { aktualizovano: null }, palivo: { aktualizovano: null },
  informace, neovereno: { signalu24h: 0, vyvracenych: 0, oznacenoUradem: 0 },
});
/** Znění a území podle výstrah ČHMÚ z 20. 12. 2026. */
const vystraha = (x: Partial<InformaceVstup> & Pick<InformaceVstup, "titulek" | "uzemi">): InformaceVstup => ({
  id: `chmi:${x.titulek}:${JSON.stringify(x.uzemi).length}`, typ: "oficialni-pokyn", text: "Text ČHMÚ.", textJe: "zneni-vydavatele", pokyn: "Pokyn ČHMÚ.",
  vydavatel: "ČHMÚ, Jméno Meteorologa", odkaz: "https://vystrahy-cr.chmi.cz/", vydano: pred(3), platiOd: pred(2), platiDo: "2026-12-20T23:00:00.000Z",
  odvolano: null, opraveno: null, coNevime: [], jistota: null, puvod: null, detail: null, stupen: "nizky", ...x,
});
const zlinsko = krajPodleKlice("zlinsky")!, praha = krajPodleKlice("praha")!;
const silnyVitr = vystraha({ titulek: "Silný vítr", uzemi: { druh: "cast", popis: "Zlínský kraj (Vsetín, Vizovice), Moravskoslezský kraj (Opava)", kraje: ["Zlínský", "Moravskoslezský"], mista: [{ kraj: "Zlínský", mista: ["Vsetín", "Vizovice"] }, { kraj: "Moravskoslezský", mista: ["Opava"] }] } });

describe("kraje na jednom místě", () => {
  it("klíče sedí s krizovým vysíláním a názvy s výstrahami", () => {
    expect(KRAJE_WEBU.map((k) => k.klic).sort()).toEqual(KRIZOVE_VYSILANI.kraje.map((k) => k.klic).sort());
    expect(KRAJE_WEBU.map((k) => k.nazev).sort()).toEqual([...KRAJE].sort());
  });
  it("předložka a pád", () => {
    expect(vKraji(zlinsko)).toBe("ve Zlínském kraji");
    expect(vKraji(praha)).toBe("v Praze");
    expect(vKraji(krajPodleKlice("jihomoravsky")!)).toBe("v Jihomoravském kraji");
    expect(vKraji(krajPodleKlice("vysocina")!)).toBe("v kraji Vysočina");
  });
});

describe("úřední výstrahy", () => {
  it("bez výstrahy a s načteným seznamem řekne, že ji ČHMÚ nemá", () => {
    const v = vystrahyUvodu(snimek([]), zlinsko, K, TED);
    expect(v.stav).toBe("zadna");
    expect(v.odpoved).toBe("Pro Zlínský kraj teď ČHMÚ výstrahu nemá.");
    expect(vystrahyKratce(v, TED).pozor).toBe(false);
  });
  /* Od 23. 12. 2026 se čtenáři nepíše, že se zdroj nepodařilo načíst; dostane odkaz, kde si to ověří. Klid z toho ale neplyne. */
  it("výpadek ČHMÚ není prázdno: pošle na web ČHMÚ a netvrdí, že výstraha není", () => {
    const v = vystrahyUvodu(snimek([], [zdroj("chmi-cap", 10)]), null, K, TED);
    expect(v.stav).toBe("neoverime");
    expect(v.odpoved).toBe("Aktuální výstrahy najdete na webu ČHMÚ.");
    expect(`${v.odpoved} ${v.doplnek}`).not.toMatch(/nemá|neověříme|načíst|načetli/);
    expect(vystrahyKratce(v, TED)).toMatchObject({ slovo: "Na webu ČHMÚ", pozor: false });
  });
  it("zdroj, který ve snímku chybí, je taky nepřečtený", () => {
    expect(vystrahyUvodu(snimek([], []), null, K, TED).stav).toBe("neoverime");
  });
  it("část kraje: vypíše místa podle vydavatele, netvrdí celý kraj", () => {
    const v = vystrahyUvodu(snimek([silnyVitr]), zlinsko, K, TED);
    expect(v.odpoved).toBe("Pro část Zlínského kraje platí výstraha: silný vítr.");
    expect(uzemiVystrahy(v.moje[0], zlinsko)).toBe("místa: Vsetín, Vizovice");
    expect(v.moje[0].vydavatel).toBe("ČHMÚ");
  });
  it("jiný kraj: řekne, že tady ne, a ukáže kde", () => {
    const v = vystrahyUvodu(snimek([silnyVitr]), praha, K, TED);
    expect(v.stav).toBe("jinde");
    expect(v.moje).toEqual([]);
    expect(v.jinde).toHaveLength(1);
    expect(uzemiVystrahy(v.jinde[0], null)).toBe("Zlínský, Moravskoslezský");
  });
  it("tentýž jev se stejnou platností je jeden řádek, jiná platnost druhý", () => {
    const cele = vystraha({ titulek: "Kluzké povrchy", uzemi: { druh: "kraje", kraje: ["Zlínský", "Olomoucký"] } });
    const casti = vystraha({ titulek: "Kluzké povrchy", uzemi: { druh: "cast", popis: "Středočeský kraj (Kolín)", kraje: ["Středočeský"], mista: [{ kraj: "Středočeský", mista: ["Kolín"] }] } });
    const pozdeji = vystraha({ titulek: "Kluzké povrchy", platiDo: "2026-12-21T08:00:00.000Z", uzemi: { druh: "kraje", kraje: ["Zlínský"] } });
    const v = vystrahyUvodu(snimek([cele, casti, pozdeji]), null, K, TED);
    expect(v.moje).toHaveLength(2);
    expect(v.moje[0].kraje).toEqual(["Zlínský", "Olomoucký", "Středočeský"]);
    expect(v.odpoved).toBe("Platí 2 výstrahy: kluzké povrchy.");
  });
  it("výhled jevů není výstraha a pod výstrahou stojí až druhý", () => {
    const vyhled = vystraha({ titulek: "Výhled jevů", predbezne: true, stupen: null, platiOd: pred(-10), uzemi: { druh: "kraje", kraje: ["Zlínský"] } });
    const jen = vystrahyUvodu(snimek([vyhled]), zlinsko, K, TED);
    expect(jen.stav).toBe("predbezne");
    expect(jen.odpoved).toContain("Výstraha zatím neplatí.");
    expect(vystrahyUvodu(snimek([vyhled, silnyVitr]), zlinsko, K, TED).moje.map((m) => m.jev)).toEqual(["Silný vítr", "Výhled jevů"]);
  });
  it("výstraha bez přiřaditelného území se neschová", () => {
    const v = vystrahyUvodu(snimek([vystraha({ titulek: "Vítr", uzemi: { druh: "nezname", popis: "hřebeny hor" } })]), praha, K, TED);
    expect(v.moje).toHaveLength(1);
    expect(uzemiVystrahy(v.moje[0], praha)).toBe("území ověřte u ČHMÚ");
  });
  it("skončená výstraha zmizí i bez nového načtení", () => {
    expect(vystrahyUvodu(snimek([silnyVitr]), zlinsko, K, Date.parse("2026-12-20T23:30:00Z")).moje).toEqual([]);
  });
  it("půlnoc je konec dne, ne začátek dalšího", () => {
    expect(konecPlatnosti("2026-12-20T23:00:00.000Z", TED)).toBe("dnes 24:00");
    expect(konecPlatnosti("2026-12-21T09:00:00.000Z", TED)).toBe("21. 12. 10:00");
    expect(platnostVystrahy({ zacala: false, platiOd: "2026-12-21T17:00:00.000Z", platiDo: "2026-12-22T09:00:00.000Z" }, TED)).toBe("od 21. 12. 18:00 do 22. 12. 10:00");
  });
});

describe("co úředně platí", () => {
  const polozka = (klic: string, zdroje: string[], plati: boolean | null = false): UredniVstup => ({ klic, nazev: klic === "nouzovy-stav" ? "Nouzový stav" : klic, skupina: "vyhlaseni", plati, coToJe: "", pravniZaklad: null, zdroje, odkaz: null });
  const zdroje = [zdroj("vlada", 0.5), zdroj("psp", 0.5), zdroj("senat", 30 * 24), zdroj("e-sbirka", null, true)];
  it("výpadek Senátu nesmaže, co řekla vláda a Sněmovna", () => {
    const u = uredniPrehled([polozka("nouzovy-stav", ["vlada", "psp", "senat", "e-sbirka"])], snimek([], zdroje), K, TED);
    expect(u.neoverime).toEqual([]);
    expect(u.odpoved).toBe("Žádné mimořádné opatření jsme na úředních webech nenašli.");
    expect(u.doplnek).toBe("Zkontrolováno: vláda a Sněmovna.");
    expect(u.skupiny[0].navesti).toBe("Vyhlášení jsme nenašli");
  });
  it("trvale blokovaný web se nevydává za výpadek", () => {
    expect(uredniPrehled([polozka("a", ["vlada", "e-sbirka"])], snimek([], zdroje), K, TED).doplnek).not.toContain("Sbírka");
  });
  it("když neodpověděl žádný úřad, neříká, že nic nenašel", () => {
    const u = uredniPrehled([polozka("nouzovy-stav", ["vlada", "psp"])], snimek([], [zdroj("vlada", 48), zdroj("psp", 48)]), K, TED);
    expect(u.odpoved).toBe("Vyhlášená opatření najdete na webu vlády.");
    expect(u.neoverime).toHaveLength(1);
    expect(uredniKratce(u)).toMatchObject({ slovo: "Na webu vlády", pozor: false });
  });
  it("co platí, je nahoře, i když zdroj zrovna nejde načíst", () => {
    const u = uredniPrehled([polozka("nouzovy-stav", ["vlada"], true)], snimek([], [zdroj("vlada", 48)]), K, TED);
    expect(u.odpoved).toBe("Platí: nouzový stav.");
    expect(uredniKratce(u)).toMatchObject({ slovo: "Platí: nouzový stav", pozor: true });
  });
  it("platí-li víc věcí, stojí nejvážnější první a u NATO jen jméno článku", () => {
    const p = [polozka("nouzovy-stav", ["vlada"], true), { ...polozka("clanek-4", ["vlada"], true), nazev: "Článek 4 NATO: společné porady" }, { ...polozka("valecny-stav", ["vlada"], true), nazev: "Válečný stav" }];
    expect(uredniPrehled(p, snimek([], zdroje), K, TED).odpoved).toBe("Platí: válečný stav, nouzový stav a článek 4 NATO.");
  });
});

describe("co funguje", () => {
  const sluzba = (klic: SluzbaVstup["klic"], stav: SluzbaVstup["stav"] = "bezny"): SluzbaVstup => ({ klic, nazev: klic, ikona: "palivo", veVete: klic, stav, detail: "", zdroje: klic === "urady" ? [] : ["mpo"] });
  const s = snimek([], [zdroj("mpo", 0.5)]);
  const orlen = { sluzby: ["palivo" as const], titulek: "Kyberútok na Orlen", kam: "/incident/x/", kdy: pred(24) };
  it("událost navázaná na službu se u ní ukáže; po dvou týdnech ne", () => {
    const p = prehledSluzeb({ sluzby: [sluzba("palivo"), sluzba("plyn")], vypadek: null, souvislosti: [orlen] }, s, K, TED);
    expect(p.hlasene.map((x) => [x.klic, x.slovo])).toEqual([["palivo", "související událost"]]);
    expect(p.odpoved).toBe("Hlášení máme u jedné ze dvou oblastí: palivo.");
    expect(prehledSluzeb({ sluzby: [sluzba("palivo")], vypadek: null, souvislosti: [{ ...orlen, kdy: pred(15 * 24) }] }, s, K, TED).hlasene).toEqual([]);
  });
  it("výpadek úřadů vyjmenuje, co je omezené, a řekne k jakému dni", () => {
    const p = prehledSluzeb({ sluzby: [sluzba("urady")], vypadek: { aktualizovano: "2026-12-13T06:28:00Z", omezene: ["eDoklady"] }, souvislosti: [] }, s, K, TED);
    expect(p.hlasene[0]).toMatchObject({ slovo: "zčásti omezené", doplnek: "eDoklady. Stav k 13. 12." });
  });
  it("výpadek dva týdny bez aktualizace: ani „nejde“, ani „bez hlášení“, jen kde to ověřit", () => {
    const vypadek = { aktualizovano: pred(15 * 24), omezene: ["eDoklady"] };
    const p = prehledSluzeb({ sluzby: [sluzba("urady"), sluzba("plyn")], vypadek, souvislosti: [] }, s, K, TED);
    expect(p.hlasene).toEqual([]);
    expect(p.neoverime.map((x) => [x.klic, x.slovo])).toEqual([["urady", "kde ověřit"]]);
    expect(jeStaryVypadek(vypadek, TED)).toBe(true);
    expect(jeStaryVypadek({ aktualizovano: pred(24) }, TED)).toBe(false);
  });
  it("o úřadech bez výpadku mlčí: nemáme zdroj, který by to potvrdil", () => {
    const p = prehledSluzeb({ sluzby: [sluzba("urady"), sluzba("plyn")], vypadek: null, souvislosti: [] }, s, K, TED);
    expect([...p.hlasene, ...p.klidne, ...p.neoverime].map((x) => x.klic)).toEqual(["plyn"]);
  });
  it("bez načteného zdroje služba řekne, kde stav ověřit, ne „bez hlášení“", () => {
    const p = prehledSluzeb({ sluzby: [sluzba("plyn")], vypadek: null, souvislosti: [] }, snimek([], [zdroj("mpo", 72)]), K, TED);
    expect(p.neoverime.map((x) => x.slovo)).toEqual(["kde ověřit"]);
    expect(sluzbyKratce(p)).toMatchObject({ slovo: "U provozovatelů", pozor: false });
  });
  it("narušení má přednost před souvislostí", () => {
    expect(prehledSluzeb({ sluzby: [sluzba("palivo", "narusen")], vypadek: null, souvislosti: [orlen] }, s, K, TED).hlasene[0]).toMatchObject({ ton: "vazne", slovo: "narušeno" });
  });
  it("pole `sluzby` v záznamech nese jen známé služby", () => {
    for (const i of incidenty as { slug: string; sluzby?: string[] }[]) for (const x of i.sluzby ?? []) expect(SLUZBY_UVODU as readonly string[], i.slug).toContain(x);
  });
});

describe("co se stalo: výběr na úvod", () => {
  const TED2 = Date.parse("2026-12-22T18:00:00Z");
  let n = 0;
  const k = (titulek: string, kodZeme: string, hodinZpet: number, dal: Partial<Kandidat> = {}): Kandidat => ({
    id: `k-${++n}`, titulek, titulekPuvodni: titulek, shrnuti: "", kodZeme, zeme: kodZeme, kategorie: ["sabotaz"], stav: "ceka",
    zachyceno: new Date(TED2 - hodinZpet * 3_600_000).toISOString(), publikovano: new Date(TED2 - hodinZpet * 3_600_000).toISOString(),
    zdroj: { nazev: `Redakce ${n}`, url: `https://redakce${n}.cz/a`, typ: "media", primarni: false }, naliehave: null, ...dal,
  }) as unknown as Kandidat;

  it("Česko a okolí jsou zvlášť; česká zpráva z Německa předběhne anglickou o tomtéž", () => {
    const r = radkyUdalostiUvodu({
      zaznamy: [], ted: TED2,
      kandidati: [
        k("Policie evakuuje budovu ostravského soudu. Kdosi tam nahlásil bombu", "CZ", 5),
        k("V Německu zadrželi dvojici podezřelou z přípravy útoku na zbrojní firmu", "DE", 7),
        k("Germany arrests 2 Latvian nationals on suspicion of planning arson attack on defense company", "DE", 8),
      ],
    });
    expect(r.cesko.map((x) => x.titulek)).toEqual(["Policie evakuuje budovu ostravského soudu. Kdosi tam nahlásil bombu"]);
    expect(vyberPrehledu(r.evropa, 5, TED2).map((x) => x.titulek)[0]).toContain("V Německu zadrželi");
    expect(vyberPrehledu(r.evropa, 5, TED2).some((x) => x.titulek.startsWith("Germany"))).toBe(false);
    /* Tatáž dvojice ve dvou jazycích je jedna událost se dvěma redakcemi (23. 12. 2026). */
    expect(r.evropa).toHaveLength(1);
    expect(r.evropa[0].pocetZdroju).toBe(2);
  });
  const radek = (x: Partial<Radek>): Radek => ({ klic: x.kam ?? "x", kam: "/incident/x/", ven: false, kodZeme: "CZ", zeme: "Česko", kdy: new Date(TED2 - 3_600_000).toISOString(), titulek: "x", stitek: "doloženo", klice: [], kategorie: [], zdroje: [], pocetZdroju: 1, dulezitost: { skore: 80, uroven: "klicove", duvody: [] }, ...x }) as unknown as Radek;
  const sada = (x: Partial<RadkyUdalosti>): RadkyUdalosti => ({ cesko: [], evropa: [], hranice: [], more: [], dalsich: 0, ...x });
  it("Co je nového: naléhavé, potom Česko a dopad na něj, potom zahraničí; událost z verdiktu tam podruhé není", () => {
    const pred2 = (h: number) => new Date(TED2 - h * 3_600_000).toISOString();
    const s = sada({
      cesko: [radek({ kam: "/incident/vnitro/" }), radek({ kam: "/incident/mesta/", kdy: pred2(20) })],
      evropa: [radek({ kam: "/incident/srbsko/", kodZeme: "RS", kdy: pred2(1) }), radek({ kam: "/incident/orlen/", kodZeme: "PL", dopadCesko: true, kdy: pred2(10) })],
      hranice: [radek({ kam: "/incident/poplach/", kodZeme: "PL", kdy: pred2(30), naliehavost: { druh: "poplach", stupen: 1, platiDo: pred2(-5) } as never })],
    });
    expect(vyberNovinek(s, TED2, "vnitro").map((x) => x.kam)).toEqual(["/incident/poplach/", "/incident/orlen/", "/incident/mesta/", "/incident/srbsko/"]);
    expect(vyberNovinek(s, TED2).map((x) => x.kam)).toContain("/incident/vnitro/");
  });
  it("běžné zprávy skupinu jen doplní do tří, výhrůžka starší než půl dne a dění mimo Evropu ani to ne", () => {
    const bezna = (kam: string, x: Partial<Radek> = {}) => radek({ kam, dulezitost: { skore: 10, uroven: "bezne", duvody: [] }, ...x });
    const r = [radek({ kam: "/a/" }), bezna("/b/"), bezna("/c/"), bezna("/d/"), bezna("/bomba/", { dulezitost: { skore: 10, uroven: "bezne", duvody: [], staraVyhruzka: true } })];
    expect(vyberPrehledu(r, 5, TED2).map((x) => x.kam)).toEqual(["/a/", "/b/", "/c/"]);
    expect(vyberPrehledu([bezna("/usa/", { kodZeme: "US" })], 5, TED2, (x) => x.kodZeme !== "US")).toEqual([]);
  });
  it("výhrůžka bombou je důležitá první hodiny, druhý den už ne; výbuch zůstává", () => {
    const z = (titulek: string, h: number) => dulezitostUdalosti([{ titulek, kodZeme: "CZ", zdroj: { nazev: "A" }, publikovano: new Date(TED2 - h * 3_600_000).toISOString(), zachyceno: "" }], TED2);
    expect(z("Policie evakuuje budovu soudu. Kdosi tam nahlásil bombu", 3).uroven).toBe("dulezite");
    expect(z("Policie evakuuje budovu soudu. Kdosi tam nahlásil bombu", 20)).toMatchObject({ uroven: "bezne", staraVyhruzka: true });
    expect(z("Po anonymní výhrůžce došlo k výbuchu, čtyři mrtví", 20).uroven).not.toBe("bezne");
  });
  it("pod řádkem nestojí připsání útoku ani nálepka, na počet se zpráva započítá", () => {
    const srbsko = { ...(incidenty as { slug: string }[]).find((x) => x.slug === "srbsko-baric-vybuch-tovarny-prva-iskra-2026")! } as never;
    const zprava = (titulek: string, h: number) => k(titulek, "RS", h, { zeme: "Srbsko" } as Partial<Kandidat>);
    const r = radkyUdalostiUvodu({ zaznamy: [srbsko], ted: TED2, kandidati: [zprava("Za výbuchy v srbské továrně v Bariči stojí podle USA ruská GRU", 2), zprava("Obětí výbuchu v srbské továrně v Bariči je už dvacet", 60)] });
    const radka = r.evropa.find((x) => x.kam.includes("srbsko-baric"))!;
    expect(radka.vnorene?.map((x) => x.titulek)).toEqual(["Obětí výbuchu v srbské továrně v Bariči je už dvacet"]);
    expect(radka.vnorenychDalsich).toBe(1);
  });
  it("dvě redakce o stejných 70 vojácích jsou pod událostí jedna věta", () => {
    const vnitro = (incidenty as { slug: string }[]).find((x) => x.slug === "cesko-kyberutok-ministerstvo-vnitra-vypadek-dokladu-2026")! as never;
    const z = (titulek: string, h: number) => k(titulek, "CZ", h, { kategorie: ["kyber", "vojsko"], zeme: "Česko" } as Partial<Kandidat>);
    const r = radkyUdalostiUvodu({ zaznamy: [vnitro], ted: TED2, kandidati: [z("Vláda schválila pomoc až 70 vojáků po kybernetickém útoku na vnitro", 28), z("Se zabezpečením sítí vnitra pomůže 70 vojáků", 27)] });
    const radka = r.cesko.find((x) => x.kam.includes("vnitra"))!;
    expect(radka.vnorene).toHaveLength(1);
    expect(radka.vnorenychDalsich).toBe(1);
  });
  it("totéž z druhé redakce, předpověď ani popření pod událostí nestojí", () => {
    const srbsko = (incidenty as { slug: string }[]).find((x) => x.slug === "srbsko-baric-vybuch-tovarny-prva-iskra-2026")! as never;
    const z = (titulek: string, h: number) => k(titulek, "RS", h, { zeme: "Srbsko" } as Partial<Kandidat>);
    const r = radkyUdalostiUvodu({ zaznamy: [srbsko], ted: TED2, kandidati: [
      z("Exploze v srbské továrně na výbušniny způsobily nejspíš drony, píše deník", 20), z("NYT: Za explozemi v srbské továrně byly pravděpodobně drony", 90), z("Důrazně to odmítáme. Rusko na výbuchu v továrně v Bariči podíl nemělo, tvrdí Peskov", 150),
    ] });
    expect(r.evropa.find((x) => x.kam.includes("srbsko-baric"))!.vnorene?.map((x) => x.titulek)).toEqual(["Exploze v srbské továrně na výbušniny způsobily nejspíš drony, píše deník"]);
    expect(jePredpoved("Kyberútoků bude rychle přibývat, varuje NÚKIB")).toBe(true);
    expect(jePredpoved("Systémy vnitra budou v pondělí zpátky")).toBe(false);
  });
  it("doložený záznam má řádek, i když k němu žádná další zpráva nepřišla", () => {
    const zaznam = { ...(incidenty as { slug: string }[]).find((x) => x.slug === "srbsko-baric-vybuch-tovarny-prva-iskra-2026")!, kodZeme: "CZ", zeme: "Česko", kategorie: ["kyber", "cr"], slug: "novy", id: "novy", datumUdalosti: "2026-12-21T00:00:00Z", datumZjisteni: "2026-12-21T00:00:00Z", aktualizovano: "2026-12-21T10:00:00Z" } as never;
    const r = radkyUdalostiUvodu({ zaznamy: [zaznam], ted: TED2, kandidati: [] });
    expect(r.cesko.map((x) => [x.kam, x.stitek])).toEqual([["/incident/novy/", "doloženo"]]);
    /* Datum u řádku je den, kdy se to stalo. */
    expect(r.cesko[0].stalo).toBe("2026-12-21T00:00:00Z");
    /* Po čtrnácti dnech bez vývoje už mezi novinky nepatří. */
    expect(radkyUdalostiUvodu({ zaznamy: [zaznam], ted: TED2 + 20 * 86_400_000, kandidati: [] }).cesko).toEqual([]);
  });
  it("politický výrok po lhůtě naléhavosti mezi zprávami nezůstane", () => {
    const r = radkyUdalostiUvodu({
      zaznamy: [], ted: TED2,
      kandidati: [k("Hayato Okamura: Nevím, jestli SPD nesabotuje přípravu na krize. Samaš: Není to jen otázka armády", "CZ", 11 * 24, { naliehave: { druh: "hranice-cr", stupen: 1, proc: "uzavrel+hranic" } } as Partial<Kandidat>)],
    });
    expect(r.cesko).toEqual([]);
  });
  it("událost jinde s dopadem v Česku patří do skupiny Česko jen podle výslovné kategorie", () => {
    expect(tykaSeCeska({ kodZeme: "PL", klice: ["kyber", "cr"] } as never)).toBe(true);
    expect(tykaSeCeska({ kodZeme: "PL", klice: ["kyber"] } as never)).toBe(false);
  });
});

describe("třídění textů, které na úvodu selhalo", () => {
  it("čeština bez háčků je čeština a obě kopie pravidla se shodují", () => {
    const vety: [string, boolean][] = [
      ["Policie evakuuje budovu ostravského soudu. Kdosi tam nahlásil bombu", true],
      ["Kyberútok ochromil několik českých měst", true],
      ["NÚKIB varuje před kybernetickými útoky z Ruska", true],
      ["Na výzvu Hizballáhu se v centru Bejrútu sešlo přes 150 000 lidí", true],
      ["Po kybernetickom útoku na české ministerstvo nasadia armádu. Babišova vláda odvolala šéfa bezpečnostného úradu", false],
      ["Počet obetí výbuchov v továrni na výbušniny v Bariči stúpol na 20", false],
      ["Francúzsko zmarilo plánovaný útok na politikov a médiá, obvinili dvoch tínedžerov", false],
    ];
    for (const [t, ano] of vety) { expect(jeCesky(t), t).toBe(ano); expect(jeCeskyRozhlas(t), t).toBe(ano); }
  });
  it("výpověď o sobě není zpráva, svědectví a oznámení ano", () => {
    expect(jeJenProjev("Negativní zpětnou vazbu mi osobně nikdo nedal, říká odvolaný šéf NÚKIB")).toBe(true);
    expect(jeJenProjev("Ruské tajné služby si poprvé najaly polské zločince k sabotážím, řekl Tusk")).toBe(false);
    expect(jeJenProjev("Digitální služby ministerstva vnitra jsou po kyberútoku obnoveny, uvedl Metnar")).toBe(false);
  });
  it("příprava útoku a zadržení je důležité i česky", () => {
    const d = dulezitostUdalosti([{ titulek: "V Německu zadrželi dvojici podezřelou z přípravy útoku na zbrojní firmu", kodZeme: "DE", zdroj: { nazev: "ČTK" }, zachyceno: "2026-12-22T09:52:00Z" }], Date.parse("2026-12-22T18:00:00Z"));
    expect(d.uroven).toBe("dulezite");
    expect(d.duvody).toContain("zmařená sabotáž nebo zatčení");
  });
});
