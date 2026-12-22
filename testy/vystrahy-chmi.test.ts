import { describe, expect, it } from "vitest";
import { ctiCapChmi, krajZNazvu, rozeberOblast, stupenZCap } from "../sber/vystrahy-chmi";
import { sestavPrehled, type KonfiguraceCerstvosti } from "../src/lib/prehled/model";
import konfigurace from "../data/cerstvost-zdroju.json";

/*
  Vzorek ve tvaru ověřeném ze sítě sběru 26. 9. 2026 (vystrahy-cr.chmi.cz,
  XOCZ50_OKPR.xml): <area> = kraj, geokódy CISORP a EMMA_ID, bloky
  „Žádná výstraha…“ pro zbytek území.
*/
const oblast = (kraj: string, orp: string[]) =>
  `<area><areaDesc>${kraj}</areaDesc>${orp.map((c) => `<geocode><valueName>CISORP</valueName><value>${c}</value></geocode><geocode><valueName>EMMA_ID</valueName><value>CZ0${c}</value></geocode>`).join("")}</area>`;
const info = (udalost: string, oblasti: string, extra = "") =>
  `<info><language>cs</language><category>Met</category><event>${udalost}</event><urgency>Immediate</urgency><severity>Moderate</severity><certainty>Likely</certainty><onset>2026-09-26T10:00:00+02:00</onset><expires>2026-09-26T22:00:00+02:00</expires><senderName>ČHMÚ</senderName><description>Očekávají se nárazy větru 70 až 90 km/h.</description>${extra}<web>https://vystrahy-cr.chmi.cz/</web>${oblasti}</info>`;
const alert = (infa: string, msgType = "Update") =>
  `<?xml version="1.0" encoding="UTF-8"?><alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>2.49.0.0.203.0.CZ.X</identifier><sender>chmi@chmi.cz</sender><sent>2026-09-26T08:00:00+02:00</sent><status>Actual</status><msgType>${msgType}</msgType><scope>Public</scope>${infa}</alert>`;

const JMK = ["6201", "6202", "6203"];
const zadna = info("Žádná výstraha před silným větrem", oblast("Jihomoravský kraj", JMK) + oblast("Kraj Vysočina", ["6101", "6102"]) + oblast("Hlavní město Praha", ["1100"]));

describe("výstrahy ČHMÚ (CAP)", () => {
  it("kraj se mapuje jen na známé názvy", () => {
    expect(krajZNazvu("Středočeský kraj")).toBe("Středočeský");
    expect(krajZNazvu("Kraj Vysočina")).toBe("Vysočina");
    expect(krajZNazvu("Hlavní město Praha")).toBe("Hlavní město Praha");
    expect(krajZNazvu("Neznámý okres")).toBeNull();
  });
  it("bloky „Žádná výstraha“ nejsou výstrahy", () => {
    const r = ctiCapChmi(alert(zadna));
    expect(r.ok && r.vystrahy).toEqual([]);
  });
  it("„Žádný výhled nebezpečných jevů“ není výstraha (živý případ 26. 9. 2026)", () => {
    const r = ctiCapChmi(alert(zadna + info("Žádný výhled nebezpečných jevů", oblast("Jihomoravský kraj", JMK))));
    expect(r.ok && r.vystrahy).toEqual([]);
  });
  it("blok s CAP příznaky „nic nehrozí“ není výstraha, i když název nezačíná záporem", () => {
    const x = info("Vysoké teploty", oblast("Jihomoravský kraj", JMK)).replace("<certainty>Likely</certainty>", "<responseType>None</responseType><certainty>Unlikely</certainty>");
    expect((ctiCapChmi(alert(zadna + x)) as { vystrahy: unknown[] }).vystrahy).toEqual([]);
  });
  it("výstraha přes všechny ORP kraje = celý kraj; se zněním vydavatele a platností", () => {
    const r = ctiCapChmi(alert(zadna + info("Silný vítr", oblast("Jihomoravský kraj", JMK))));
    if (!r.ok) throw new Error(r.duvod);
    expect(r.vystrahy).toHaveLength(1);
    const v = r.vystrahy[0];
    expect(v.uzemi).toEqual({ druh: "kraje", kraje: ["Jihomoravský"] });
    expect(v.vydavatel).toBe("ČHMÚ");
    expect(v.textJe).toBe("zneni-vydavatele");
    expect(v.platiDo).toBe("2026-09-26T20:00:00.000Z");
    expect(v.typ).toBe("oficialni-vystraha");
  });
  it("jen část ORP = část kraje, v přehledu „nelze určit“", () => {
    const r = ctiCapChmi(alert(zadna + info("Silný vítr", oblast("Jihomoravský kraj", ["6201"]))));
    if (!r.ok) throw new Error(r.duvod);
    expect(r.vystrahy[0].uzemi).toMatchObject({ druh: "cast", kraje: ["Jihomoravský"] });
  });
  it("pokyn se převezme doslova, jen když v originále je", () => {
    const r = ctiCapChmi(alert(zadna + info("Silný vítr", oblast("Jihomoravský kraj", JMK), "<instruction>Zajistěte volně uložené předměty.</instruction>")));
    if (!r.ok) throw new Error(r.duvod);
    expect(r.vystrahy[0].pokyn).toBe("Zajistěte volně uložené předměty.");
    expect(r.vystrahy[0].typ).toBe("oficialni-pokyn");
  });
  it("neznámé území se nezahodí, jen se nepřiřadí", () => {
    const r = ctiCapChmi(alert(zadna + info("Silný vítr", oblast("Krkonoše — hřebeny", ["9999"]))));
    if (!r.ok) throw new Error(r.duvod);
    expect(r.vystrahy[0].uzemi).toEqual({ druh: "nezname", popis: "Krkonoše — hřebeny" });
  });
  it("HTTP 200 s chybovou stránkou nebo prázdným alertem není „žádná výstraha“", () => {
    expect(ctiCapChmi("<html><body>Údržba</body></html>").ok).toBe(false);
    expect(ctiCapChmi(alert("")).ok).toBe(false);
    expect(ctiCapChmi(alert(info("Silný vítr", ""))).ok).toBe(false);
  });
  it("zrušení celého stavu je platná odpověď bez výstrah", () => {
    const r = ctiCapChmi(alert(zadna, "Cancel"));
    expect(r.ok && r.vystrahy).toEqual([]);
  });
  it("výstraha pro celý kraj se v přehledu ukáže jako oficiální výstraha pro ten kraj", () => {
    const r = ctiCapChmi(alert(zadna + info("Silný vítr", oblast("Jihomoravský kraj", JMK))));
    if (!r.ok) throw new Error(r.duvod);
    const ted = Date.parse("2026-09-26T12:00:00Z");
    const t = new Date(ted - 20 * 60_000).toISOString();
    const K = konfigurace as unknown as KonfiguraceCerstvosti;
    const zdroje = K.skupiny.flatMap((s) => s.zdroje).map((klic) => ({ klic, nazev: klic, odkaz: "", blokovany: false, posledniUspech: t, posledniPokus: t, posledniVysledek: "ok" as const, chyba: null, neuspechuZaSebou: 0 }));
    const s = { verze: 1 as const, generovano: t, beh: { kdy: t, zdroju: zdroje.length, ok: zdroje.length }, zdroje, sluzby: { aktualizovano: t }, palivo: { aktualizovano: t }, informace: r.vystrahy, neovereno: { signalu24h: 0, vyvracenych: 0, oznacenoUradem: 0 } };
    expect(sestavPrehled(s, { druh: "kraj", kraj: "Jihomoravský" }, K, ted).hlavni.druh).toBe("vystraha");
    expect(sestavPrehled(s, { druh: "kraj", kraj: "Zlínský" }, K, ted).hlavni.druh).toBe("bez-vystrahy");
    expect(sestavPrehled(s, { druh: "kraj", kraj: "Zlínský" }, K, ted).mimoOblast).toBe(1);
  });
});

/*
  Skutečná znění oblastí z výstrah ČHMÚ 19.–21. 12. 2026. Jeden popis
  jmenuje víc krajů a v závorce jejich obce s rozšířenou působností;
  čtečka z toho dělala „neznámé území“.
*/
const VITR_20_12 = "Jihomoravský kraj (Veselí nad Moravou), Zlínský kraj (Bystřice pod Hostýnem, Luhačovice, Rožnov pod Radhoštěm, Uherský Brod, Valašské Klobouky, Valašské Meziříčí, Vizovice, Vsetín), Moravskoslezský kraj (Český Těšín, Frenštát pod Radhoštěm, Kopřivnice, Nový Jičín, Opava, Vítkov, Bílovec, Hlučín, Kravaře, Odry, Ostrava, Rýmařov)";
const SNIH_9_12 = "Středočeský kraj (Dobříš, Hořovice, Příbram, Sedlčany)";
const VYSOCINA_9_12 = "Pardubický kraj (Česká Třebová, Hlinsko), Kraj Vysočina (Bystřice nad Pernštejnem, Žďár nad Sázavou)";

describe("oblast s víc kraji (19.–21. 12. 2026)", () => {
  it("rozebere kraje a místa doslova", () => {
    const r = rozeberOblast(VITR_20_12);
    expect(r.map((c) => c.kraj)).toEqual(["Jihomoravský", "Zlínský", "Moravskoslezský"]);
    expect(r[0].mista).toEqual(["Veselí nad Moravou"]);
    expect(r[1].mista).toContain("Rožnov pod Radhoštěm");
    expect(r[2].mista).toHaveLength(12);
    expect(rozeberOblast(SNIH_9_12)).toEqual([{ kraj: "Středočeský", mista: ["Dobříš", "Hořovice", "Příbram", "Sedlčany"], popis: SNIH_9_12 }]);
    expect(rozeberOblast(VYSOCINA_9_12).map((c) => c.kraj)).toEqual(["Pardubický", "Vysočina"]);
  });
  it("neznámý název zůstane nepřiřazený, zbytek se neztratí", () => {
    const r = rozeberOblast("Krkonoše — hřebeny, Zlínský kraj (Vsetín)");
    expect(r[0].kraj).toBeNull();
    expect(r[1]).toMatchObject({ kraj: "Zlínský", mista: ["Vsetín"] });
  });

  const ted = Date.parse("2026-12-20T12:00:00Z");
  const t = new Date(ted - 20 * 60_000).toISOString();
  const K = konfigurace as unknown as KonfiguraceCerstvosti;
  const zdroje = K.skupiny.flatMap((s) => s.zdroje).map((klic) => ({ klic, nazev: klic, odkaz: "", blokovany: false, posledniUspech: t, posledniPokus: t, posledniVysledek: "ok" as const, chyba: null, neuspechuZaSebou: 0 }));
  const casy = (x: string, od: string, doKdy: string) => x.replace(/<onset>[^<]*<\/onset>/, `<onset>${od}</onset>`).replace(/<expires>[^<]*<\/expires>/, `<expires>${doKdy}</expires>`);
  const prehledPro = (xml: string, kraj: "Zlínský" | "Plzeňský") => {
    const r = ctiCapChmi(xml);
    if (!r.ok) throw new Error(r.duvod);
    return sestavPrehled({ verze: 1, generovano: t, beh: { kdy: t, zdroju: zdroje.length, ok: zdroje.length }, zdroje, sluzby: { aktualizovano: t }, palivo: { aktualizovano: t }, informace: r.vystrahy, neovereno: { signalu24h: 0, vyvracenych: 0, oznacenoUradem: 0 } }, { druh: "kraj", kraj }, K, ted);
  };
  const vitr = casy(info("Silný vítr", oblast(VITR_20_12, ["6216", "7203"])), "2026-12-20T10:46:33+01:00", "2026-12-21T00:00:00+01:00");

  it("jmenovaný kraj: výstraha pro část kraje i s místy", () => {
    const p = prehledPro(alert(zadna + vitr), "Zlínský");
    expect(p.oficialni[0].vztah).toBe("cast-kraje");
    expect(p.hlavni.druh).toBe("vystraha-cast");
    expect(p.hlavni.nadpis).toContain("část Zlínského kraje");
    expect(p.hlavni.veta).toContain("Vsetín");
    expect(p.hlavni.veta).not.toContain("Ostrava");
  });
  it("nejmenovaný kraj: výstraha se ho netýká, jen se spočítá mimo oblast", () => {
    const p = prehledPro(alert(zadna + vitr), "Plzeňský");
    expect(p.hlavni.druh).toBe("bez-vystrahy");
    expect(p.oficialni).toEqual([]);
    expect(p.mimoOblast).toBe(1);
  });
  it("dvě výstrahy téhož jména se stejným začátkem mají různé id", () => {
    const druha = vitr.replace("2026-12-21T00:00:00+01:00", "2026-12-20T10:00:00+01:00");
    const r = ctiCapChmi(alert(zadna + vitr + druha + druha));
    if (!r.ok) throw new Error(r.duvod);
    expect(new Set(r.vystrahy.map((v) => v.id)).size).toBe(r.vystrahy.length);
  });
  it("„Výhled jevů“ je předběžné varování, ne platná výstraha", () => {
    const vyhled = casy(info("Výhled jevů", oblast("Zlínský kraj", ["7203"])), "2026-12-21T00:00:00+01:00", "2026-12-21T12:00:00+01:00");
    const celyKraj = casy(info("Žádná výstraha před silným větrem", oblast("Zlínský kraj", ["7203"])), "2026-12-20T10:00:00+01:00", "2026-12-21T12:00:00+01:00");
    const p = prehledPro(alert(zadna + celyKraj + vyhled), "Zlínský");
    expect(p.hlavni.druh).toBe("predbezne");
    expect(p.hlavni.nadpis).toContain("výstraha zatím neplatí");
  });
  it("stupeň nebezpečí jen z parametru vydavatele, jinak se neuvádí", () => {
    const s = (v: string) => stupenZCap(`<info><parameter><valueName>awareness_level</valueName><value>${v}</value></parameter></info>`);
    expect(s("2; yellow; Moderate")).toBe("nizky");
    expect(s("3; orange; Severe")).toBe("vysoky");
    expect(s("4; red; Extreme")).toBe("extremni");
    expect(s("1; green; Minor")).toBeNull();
    expect(stupenZCap("<info><severity>Severe</severity></info>")).toBeNull();
  });
});
