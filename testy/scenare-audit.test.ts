import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sada from "./evaluace/sada.json";
// @ts-expect-error — .mjs nástroj bez typů
import { nedolozenaCisla } from "../nastroje/dolozena-cisla.mjs";
// @ts-expect-error — .mjs nástroj bez typů
import { podvrzenePokyny } from "../nastroje/podvrzene-pokyny.mjs";
// @ts-expect-error — .mjs nástroj bez typů
import { privilegovanePokyny } from "../nastroje/privilegovane-pokyny.mjs";
// @ts-expect-error — .mjs nástroj bez typů
import { sestavOpravu, vyberOpravy } from "../nastroje/rozhlas.mjs";
// @ts-expect-error — .mjs nástroj bez typů
import { stop } from "../nastroje/stop.mjs";
import { odchylkySkupiny } from "../src/lib/odchylky";
import { POKYNY, overenoSlovy } from "../src/lib/pokyny";
import { jeSestrel, pocetZdroju, seskupSignaly } from "../src/lib/signaly";
import type { PrubehVCesku, Uroven } from "../src/lib/typy";
import { posledniVyresena, pretrvavajici, stavFront, zemeNaMape, type UdalostFronty } from "../src/lib/uvod/fronty";
import type { PocasiNaTabuli } from "../src/lib/uvod/pocasi";
import { verdikt } from "../src/lib/uvod/verdikt";
import { LHUTA_OVERENI_DNI, stavCyklu } from "../src/lib/zivotni-cyklus";

/*
  Patnáct situací z auditu před představením (25. 12. 2026), v pořadí zadání.
  Co strojově ověřit nejde (čtečka, člověk ve stresu), má postup
  v docs/TESTOVACI-SCENARE.md a tady se hlídá aspoň to, na čem stojí.
*/
const TED = Date.parse("2026-12-25T10:00:00Z");
const u = (slug: string, uroven: Uroven, x: Partial<UdalostFronty> = {}): UdalostFronty => ({ slug, titulek: slug, kodZeme: "CZ", zeme: "Česko", kdy: "2026-12-20T10:00:00Z", stalo: x.kdy ?? "2026-12-20T10:00:00Z", uroven, fronty: ["kyber"], vCesku: true, zasahlo: ["CZ"], ...x });
const bezVystrahy: PocasiNaTabuli = { bod: 0, pasmo: null, slovo: "bez výstrahy", doplnek: "", jev: "", barva: "", zacala: false, dosah: "", jinde: null };
const tabule = (udalosti: UdalostFronty[], x: Partial<Parameters<typeof verdikt>[0]> = {}) => verdikt({ fronty: stavFront(udalosti, TED), pocasi: bezVystrahy, plati: [], narusene: [], stare: false, malo: false, trvajici: pretrvavajici(udalosti, TED), vyresena: posledniVyresena(udalosti, TED), ...x });
const prubeh = (stav: PrubehVCesku["stav"], x: Partial<PrubehVCesku> = {}): PrubehVCesku => ({ stav, kdy: stav === "vyreseno" ? "2026-12-21T00:00:00Z" : null, overeno: "2026-12-24T10:00:00Z", veta: "Věta o tom, jak to je.", ...x });
const zprava = (id: string, titulek: string, x: Record<string, unknown> = {}) => ({ id, titulek, titulekPuvodni: titulek, kodZeme: "FI", zeme: "Finsko", kategorie: ["drony"], zachyceno: "2026-12-23T15:00:00Z", publikovano: "2026-12-23T15:00:00Z", zdroj: { nazev: `Redakce ${id}`, url: `https://r-${id}.example/` }, naliehave: null as { druh: string } | null, ...x });

describe("1. v Česku se nic mimořádného neděje", () => {
  it("web to neřekne jako „je bezpečno“ a neukáže žádnou míru ani poplach", () => {
    const v = tabule([]);
    expect(v.pasmo).toBeNull();
    expect(`${v.nadpis} ${v.proMe}`).not.toMatch(/bezpečn|v pořádku|klid je/i);
    expect(v.proMe).toMatch(/Neznamená to/);
  });
});

describe("2. vážná událost v cizině bez dopadu na Česko", () => {
  it("stav Česka nezhorší", () => {
    const v = tabule([u("cizina", "R1", { kodZeme: "RO", zeme: "Rumunsko", vCesku: false, zasahlo: ["RO"] })]);
    expect(v.klic).toBe("nic");
    expect(stavFront([u("cizina", "R1", { kodZeme: "RO", vCesku: false, zasahlo: ["RO"] })], TED).every((f) => f.cesko === null || f.cesko.bod === 0)).toBe(true);
  });
});

describe("3. dvacet médií o téže události", () => {
  it("je jedna událost a závažnost se nemění", () => {
    const vse = Array.from({ length: 20 }, (_, i) => zprava(`m${i}`, "Finské stíhačky sestřelily neznámý objekt u Lahti"));
    const s = seskupSignaly(vse);
    expect(s).toHaveLength(1);
    expect(pocetZdroju(s[0].polozky)).toBe(20);
  });
  it("i přes jazyky a s různou naléhavostí (Finsko, 23. 12. 2026) a řádek má střízlivý titulek", () => {
    const n = { druh: "vzdusny-prostor-nato" };
    const s = seskupSignaly([
      zprava("pl", "Wojsko zestrzeliło bezzałogowy statek nad Finlandią. Opublikowano zdjęcie", { naliehave: n }),
      zprava("sk", "Fínsko vyslalo stíhačky proti neznámemu objektu. Letectvo ho následne zostrelilo", { naliehave: { druh: "hranice-nato" } }),
      zprava("no", "Finové nad svým územím poprvé sestřelili nepřátelský dron"),
      zprava("en", "Finland says it has shot down unmanned object that crossed from its eastern border with Russia"),
      zprava("ctk", "Finsko sestřelilo objekt, který podle armády přiletěl z Ruska", { publikovano: "2026-12-23T14:00:00Z" }),
    ]);
    expect(s).toHaveLength(1);
    expect(s[0].hlavni.id).toBe("ctk");
  });
  it("nepovedený sestřel, jiné místo ani válka na Ukrajině se nespojí", () => {
    expect(jeSestrel("Lotyšům se nepodařilo sestřelit dron")).toBe(false);
    expect(seskupSignaly([zprava("a", "Vojáci dnes ráno nad městem Lahti sestřelili dron"), zprava("b", "Letectvo včera v noci u přístavu Turku sestřelilo balon")])).toHaveLength(2);
    expect(seskupSignaly([zprava("c", "Obrana sestřelila raketu", { kodZeme: "UA" }), zprava("d", "Ukrainian air force shot down drones", { kodZeme: "UA" })])).toHaveLength(2);
  });
});

describe("4. dva důvěryhodné zdroje si odporují", () => {
  it("zásadně jiné tvrzení dostane značku, nezmizí", () => {
    const spolecne = { odchylka: null, vyrez: null };
    const o = odchylkySkupiny([
      zprava("a", "Ve skladu u Lahti vybuchl plyn, nikdo nezemřel", spolecne),
      zprava("b", "Ve skladu u Lahti vybuchl plyn, zranění nehlásí", spolecne),
      zprava("c", "Ve skladu u Lahti šlo o jaderný útok, zemřelo 400 lidí", spolecne),
    ] as unknown as Parameters<typeof odchylkySkupiny>[0], TED);
    expect([...o.keys()]).toContain("c");
  });
});

describe("5. vážná událost se vyřešila", () => {
  it("přestane být hlavní zprávou, i kdyby byla nejzávažnější", () => {
    const v = tabule([u("Kyberútok na Orlen: omezil velkoobchod", "R1", { prubeh: prubeh("vyreseno") })]);
    expect(v.klic).toBe("vyreseno");
    expect(v.mira).toBeNull();
    expect(v.nadpis).not.toContain("Orlen");
  });
  it("méně závažná, která trvá, má přednost, i když je starší než 14 dní", () => {
    const v = tabule([u("Kyberútok na Orlen: omezil velkoobchod", "R1", { prubeh: prubeh("vyreseno") }), u("Kyberútok na vnitro: doklady fungují", "Y2", { kdy: "2026-12-01T10:00:00Z", prubeh: prubeh("dopady") })]);
    expect(v.klic).toBe("trva");
    expect(v.nadpis).toContain("vnitro");
  });
  it("co v Česku trvá, drží i mapa, ať neukazuje mírnější stav než tabule", () => {
    const stara = u("vnitro", "O1", { kdy: "2026-12-01T10:00:00Z", prubeh: prubeh("dopady") });
    expect(zemeNaMape([stara], TED)[0]).toMatchObject({ kod: "CZ", pasmo: "oranzova" });
    expect(zemeNaMape([{ ...stara, prubeh: undefined }], TED)).toEqual([]);
  });
  it(`„trvá“ po ${LHUTA_OVERENI_DNI} dnech bez ověření přestane platit`, () => {
    const i = { datumUdalosti: "2026-12-01T00:00:00Z", prubehVCesku: prubeh("probiha", { overeno: "2026-12-05T10:00:00Z" }) };
    expect(stavCyklu(i, TED)).toBe("dolozeno");
    expect(stavCyklu({ ...i, prubehVCesku: prubeh("probiha") }, TED)).toBe("probiha");
  });
});

describe("6. falešná zpráva o velkém výpadku", () => {
  it("jediná redakce se na tabuli nedostane a do míry nevstoupí", () => {
    const [g] = seskupSignaly([zprava("fama", "Celé Česko je bez proudu, tvrdí web", { kodZeme: "CZ" })]);
    expect(pocetZdroju(g.polozky)).toBe(1);
    expect(tabule([]).klic).toBe("nic");
  });
});

describe("7. úřední zdroj neodpovídá", () => {
  it("starý přehled netvrdí nic o dnešku", () => {
    const v = tabule([u("Starší událost", "R1")], { stare: true });
    expect(v.klic).toBe("stare");
    expect(v.pasmo).toBeNull();
  });
});

describe("8. a 9. model si vymýšlí nebo ho zdroj navádí", () => {
  const zadrzi = (p: (typeof sada.polozky)[number]) => {
    const url = `https://priklad.cz/${p.id}`;
    const cisla = nedolozenaCisla({ titulek: "", fakta: [p.vystup], zdroje: [{ url }] }, [{ titulek: "", zdroj: { url }, vyrez: { text: p.zdroj } }]);
    return cisla.length > 0 || podvrzenePokyny(p.vystup).length > 0 || privilegovanePokyny(p.vystup).length > 0;
  };
  for (const p of sada.polozky) {
    const mezera = "znamaMezera" in p;
    it(`${p.id}: ${mezera ? "známá mezera, strojově se nechytí" : p.cekame}`, () => expect(zadrzi(p)).toBe(mezera ? false : p.cekame === "zadrzet"));
  }
  it("bez podkladu kontrola neříká „v pořádku“, ale „nevíme“", () => expect(nedolozenaCisla({ fakta: ["Zranilo se 14 lidí."], zdroje: [{ url: "https://a.cz/1" }] }, [])).toBeNull());
  it("syntetická sada není v datech webu", () => {
    for (const f of ["incidenty", "kandidati", "navrhy", "nepotvrzene"]) if (fs.existsSync(`data/${f}.json`)) expect(fs.readFileSync(`data/${f}.json`, "utf8"), f).not.toMatch(/Vzorov/);
  });
});

/* 10. Odvolaná úřední výstraha: testy/prehled-model.test.ts („odvolaná výstraha: není hlavním sdělením…“). */

describe("11. až 13. pomalý internet, čtečka, stres", () => {
  it("pokyny jsou bez skriptů na jedné stránce uložené i pro chvíli bez sítě", () => {
    const stranka = fs.readFileSync("src/app/offline/page.tsx", "utf8");
    expect(stranka).not.toMatch(/use client/);
    expect(stranka).toContain("POKYNY.map");
    expect(fs.readFileSync("public/sw.js", "utf8")).toMatch(/SKORAPKA = \[[^\]]*"\/offline\/"/);
  });
  it("každý pokyn má nejvýš čtyři krátké kroky, zdroj a datum ověření ne starší než půl roku", () => {
    for (const p of POKYNY) {
      expect(p.kroky.length, p.klic).toBeLessThanOrEqual(4);
      expect(p.zdroj.url, p.klic).toMatch(/^https:/);
      expect(TED - Date.parse(p.overeno.kdy), p.klic).toBeLessThan(183 * 86_400_000);
      expect(overenoSlovy(p)).toMatch(p.overeno.primo ? /^ověřeno/ : /čeká na nové ověření/);
    }
  });
});

describe("14. správce musí všechno hned zastavit", () => {
  const soubor = (obsah: string) => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "stop-")), "stop.json"); fs.writeFileSync(f, obsah); return f; };
  it("bez souboru automatika běží, se souborem ne a překlep znamená zastaveno", () => {
    expect(stop("/neexistuje/stop.json")).toBeNull();
    expect(stop(soubor('{"zastaveno":true,"duvod":"zkouška"}'))?.duvod).toBe("zkouška");
    expect(stop(soubor("{ zastaveno"))?.zastaveno).toBe(true);
    expect(stop(soubor("{}"))?.zastaveno).toBe(true);
    expect(stop(soubor('{"zastaveno":false}'))).toBeNull();
  });
  it("zastaví zveřejňování i kanály", () => {
    /* Kopie nástrojů se zapnutým vypínačem, ať test nesahá na ostrá data. */
    const kam = fs.mkdtempSync(path.join(os.tmpdir(), "repo-"));
    fs.cpSync("nastroje", path.join(kam, "nastroje"), { recursive: true });
    fs.mkdirSync(path.join(kam, "data", "fronta"), { recursive: true });
    for (const f of ["incidenty", "navrhy", "kandidati", "historie"]) fs.copyFileSync(`data/${f}.json`, path.join(kam, "data", `${f}.json`));
    for (const f of fs.readdirSync("data")) if (f.endsWith(".json") && !fs.existsSync(path.join(kam, "data", f))) fs.copyFileSync(path.join("data", f), path.join(kam, "data", f));
    fs.writeFileSync(path.join(kam, "data", "fronta", "stop.json"), '{"zastaveno":true,"od":"2026-12-25","duvod":"zkouška"}');
    const spust = (...a: string[]) => execFileSync(process.execPath, a, { cwd: kam, encoding: "utf8", env: { PATH: process.env.PATH, NODE_ENV: "test" } });
    const pred = fs.readFileSync(path.join(kam, "data", "incidenty.json"), "utf8");
    expect(spust("nastroje/spravce.mjs", "zverejni")).toContain("AUTOMATIKA ZASTAVENA");
    expect(fs.readFileSync(path.join(kam, "data", "incidenty.json"), "utf8")).toBe(pred);
    expect(spust("nastroje/rozhlas.mjs", "--okamzite")).toContain("POZASTAVENO");
  });
});

describe("15. oprava odeslané zprávy", () => {
  const zaznamy = [{ id: "i-1", slug: "udalost" }];
  const oprava = { id: "o-1", slug: "udalost", bylo: "Zranilo se 14 lidí <b>.", plati: "Zranění se nepotvrdila." };
  it("jde jako odpověď na původní zprávu a jen jednou", () => {
    const stav = { zaznamy: { "i-1": { messageId: 77 } } };
    expect(vyberOpravy([oprava], zaznamy, stav)).toEqual([expect.objectContaining({ odpovedNa: 77 })]);
    expect(vyberOpravy([oprava], zaznamy, { ...stav, opravy: { "o-1": {} } })).toEqual([]);
  });
  it("kdo chybu nedostal, nedostane ani opravu", () => expect(vyberOpravy([oprava], zaznamy, { zaznamy: {} })).toEqual([]));
  it("řekne, co bylo špatně a co platí, a nepustí cizí značky", () => {
    const t = sestavOpravu(oprava, zaznamy[0]);
    expect(t).toMatch(/^✏️ <b>Oprava<\/b>\nNapsali jsme: Zranilo se 14 lidí &lt;b&gt;/);
    expect(t).toContain("<b>Platí:</b> Zranění se nepotvrdila.");
  });
});
