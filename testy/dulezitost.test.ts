import { describe, expect, it } from "vitest";
import { dulezitostUdalosti, jeZasadniVyvoj } from "../src/lib/dulezitost";

/* Důležitost podle toho, co se stalo, jak blízko, zda se to týká Česka a kolik redakcí — ne podle klíčového slova (21. 12. 2026). */
const TED = Date.parse("2026-12-21T20:00:00Z");
let n = 0;
const zp = (titulek: string, kodZeme: string, hodinZpet = 2, redakce?: string, extra: Record<string, unknown> = {}) => ({
  titulek, kodZeme, zdroj: { nazev: redakce ?? `Redakce ${++n}` }, zachyceno: new Date(TED - hodinZpet * 3_600_000).toISOString(), ...extra,
});

describe("důležitost události", () => {
  it("výbuchy s oběťmi v Srbsku a připsání GRU jsou klíčové", () => {
    const d = dulezitostUdalosti([
      zp("Mohutné exploze u Bělehradu. Zranilo se 1300 lidí, sedm zemřelo", "RS", 30),
      zp("Séria výbuchov v továrni na výbušniny v srbskom Bariči má 15. obeť", "RS", 20),
      zp("US intelligence blames Russia's GRU for detonation at Serbian explosives plant", "RS", 3),
      zp("Za explozemi v srbské továrně stojí podle USA ruská GRU", "RS", 2),
    ], TED);
    expect(d.uroven).toBe("klicove");
    expect(d.duvody).toContain("oběti");
    expect(d.duvody).toContain("připsání útoku státu");
  });

  it("kyberútok na Orlen v Polsku s dopadem na Česko je aspoň důležitý a říká proč", () => {
    const d = dulezitostUdalosti([
      zp("Polský Orlen zasáhl kyberútok, rafinerie v Plocku odpojila IT systémy", "PL", 5),
      zp("Orlen Unipetrol čelí kyberútoku a omezil služby, výroba není dotčená", "PL", 4),
      zp("Orlen kvůli kybernetickému útoku uzavřel čerpací stanice na Slovensku", "PL", 3),
    ], TED);
    expect(["dulezite", "klicove"]).toContain(d.uroven);
    expect(d.duvody).toContain("dopad na Česko");
    expect(d.duvody).toContain("útok na stát nebo kritickou infrastrukturu");
  });

  it("sestřelený dron nad členem NATO je aspoň důležitý i bez české zprávy", () => {
    const d = dulezitostUdalosti([
      zp("Romanian F-16s shoot down drone over Black Sea", "RO", 3),
      zp("Romanian pilots shoot down drone over Black Sea", "RO", 4),
    ], TED);
    expect(["dulezite", "klicove"]).toContain(d.uroven);
  });

  it("nehoda, obrazné „vybuchlo“ a reportáž nejsou důležité, i když mají „výbuch“", () => {
    expect(dulezitostUdalosti([zp("V rodinném domě na Plzeňsku vybouchl kotel", "CZ")], TED).uroven).toBe("bezne");
    expect(dulezitostUdalosti([zp("Zastavme korupciu: Koalícii Roberta Fica v roku 2026 „vybuchlo“, čo sa v histórii nestalo", "SK")], TED).uroven).toBe("bezne");
    expect(dulezitostUdalosti([zp("Počujeme streľbu a výbuchy. Ako sa žije ľuďom na hranici s Kaliningradom (reportáž)", "PL")], TED).uroven).toBe("bezne");
  });

  it("téma bez následku není důležité jen kvůli klíčovému slovu", () => {
    expect(dulezitostUdalosti([zp("Kyberútoky budou přibývat, varuje úřad", "CZ")], TED).uroven).toBe("bezne");
    expect(dulezitostUdalosti([zp("Dron nad Evropou: co dál", "DE")], TED).uroven).toBe("bezne");
  });

  it("stejná událost před pěti dny je níž než čerstvá", () => {
    const cerstva = dulezitostUdalosti([zp("Policie evakuovala obchodní centrum v Brně kvůli nahlášené bombě", "CZ", 1), zp("V Brně evakuují obchodní centrum kvůli výhrůžce", "CZ", 1)], TED);
    const stara = dulezitostUdalosti([zp("Policie evakuovala obchodní centrum v Brně kvůli nahlášené bombě", "CZ", 120), zp("V Brně evakuují obchodní centrum kvůli výhrůžce", "CZ", 120)], TED);
    expect(cerstva.skore).toBeGreaterThan(stara.skore);
    expect(["dulezite", "klicove"]).toContain(cerstva.uroven);
  });

  it("slovo „vyhrožuje“ v jedné zprávě neschová skutečný útok; planou výhrůžku ano", () => {
    const utok = dulezitostUdalosti([
      zp("Kyberútok vyřadil systémy krajské nemocnice, odkládá operace", "CZ", 30), zp("Nemocnice po kyberútoku přesměrovala sanitky", "CZ", 28), zp("Útočník nemocnici vyhrožuje zveřejněním dat", "CZ", 24),
    ], TED);
    expect(utok.uroven).not.toBe("bezne");
    expect(utok.staraVyhruzka).toBeUndefined();
    const plana = dulezitostUdalosti([zp("Neznámý volal o bombě, policie evakuovala soud", "CZ", 30), zp("Kvůli anonymní výhrůžce evakuovali soud", "CZ", 30)], TED);
    expect(plana.staraVyhruzka).toBe(true);
    /* Hackerská skupina Anonymous není anonymní oznámení a nevybuchlá bomba není výbuch. */
    expect(dulezitostUdalosti([zp("Skupina Anonymous vyřadila weby českých úřadů", "CZ", 30)], TED).staraVyhruzka).toBeUndefined();
    expect(dulezitostUdalosti([zp("Policie evakuovala školu kvůli výhrůžce, nic nevybuchlo", "CZ", 30)], TED).staraVyhruzka).toBe(true);
  });

  it("co se opravdu stalo, výhrůžka v titulku neschová", () => {
    const zaznam = (titulek: string) => ({ titulek, kodZeme: "CZ", zavaznost: 5, aktualizovano: new Date(TED - 24 * 3_600_000).toISOString(), zdroje: [{ nazev: "ČTK" }, { nazev: "ČT24" }, { nazev: "Novinky" }] });
    for (const t of ["Praha: výbuch otřásl budovou soudu, předtím přišla anonymní výhrůžka", "Brno: žhář zapálil synagogu, dřív chodily anonymní výhrůžky", "Ostrava: požár zničil radnici po anonymní výhrůžce", "Kyberútok vyřadil systémy krajského soudu, útočník poslal výhrůžku"]) {
      expect(dulezitostUdalosti([], TED, { zaznam: zaznam(t) }), t).not.toMatchObject({ uroven: "bezne" });
      expect(dulezitostUdalosti([], TED, { zaznam: zaznam(t) }).staraVyhruzka, t).toBeUndefined();
    }
    expect(dulezitostUdalosti([], TED, { zaznam: zaznam("Brno: kvůli anonymnímu oznámení o bombě evakuovali obchodní centrum") }).staraVyhruzka).toBe(true);
    expect(dulezitostUdalosti([zp("Žhář zapálil školu v Brně", "CZ", 24), zp("Školu v Brně zapálil muž, který posílal výhrůžky", "CZ", 24)], TED).staraVyhruzka).toBeUndefined();
  });

  it("titulek a čas záznamu platí, i když u něj zdroje chybí", () => {
    const zaznam = { titulek: "Praha: útok dronem zabil tři lidi", kodZeme: "CZ", zavaznost: 9, aktualizovano: new Date(TED - 24 * 3_600_000).toISOString(), zdroje: [] };
    expect(dulezitostUdalosti([], TED, { zaznam })).toMatchObject({ uroven: "klicove", duvody: expect.arrayContaining(["oběti"]) });
  });

  it("ověřený záznam přidá svou závažnost a své zdroje", () => {
    const bez = dulezitostUdalosti([zp("Orlen Unipetrol čelí kyberútoku a omezil služby", "PL", 30)], TED);
    const se = dulezitostUdalosti([zp("Orlen Unipetrol čelí kyberútoku a omezil služby", "PL", 30)], TED, { zaznam: {
      titulek: "Polsko: kybernetický útok na energetickou skupinu Orlen", kodZeme: "PL", zavaznost: 5, aktualizovano: new Date(TED - 2 * 3_600_000).toISOString(),
      zdroje: ["Novinky — a", "oEnergetice — b", "ČTK — c", "TVN24 — d"].map((nazev) => ({ nazev })),
    } });
    expect(se.skore).toBeGreaterThan(bez.skore);
    expect(se.duvody.some((x) => x.startsWith("ověřený záznam"))).toBe(true);
  });
});

describe("zásadní vývoj pod událostí", () => {
  it("připsání, další oběti, zatčení a obnova ano; pomoc a rozbor ne", () => {
    expect(jeZasadniVyvoj("Za explozemi v srbské továrně stojí podle USA ruská GRU")).toBe(true);
    expect(jeZasadniVyvoj("Séria výbuchov v továrni na výbušniny v srbskom Bariči má 15. obeť")).toBe(true);
    expect(jeZasadniVyvoj("Metnar: Systémy vnitra včetně občanek, pasů a řidičáků jsou plně obnoveny")).toBe(true);
    expect(jeZasadniVyvoj("Evropská unie po explozích poskytne Srbsku 60 milionů eur")).toBe(false);
    expect(jeZasadniVyvoj("Srbské Vrbětice? Otázky a odpovědi k tragédii v Bariči")).toBe(false);
    expect(jeZasadniVyvoj("My a terorismus? Odporné. Rusko odmítá, že stálo za výbuchy u srbských „bratrů“")).toBe(false);
    expect(jeZasadniVyvoj("Je to snůška lží! Moskva reaguje na obvinění v souvislosti s výbuchem v Srbsku")).toBe(false);
  });
});
