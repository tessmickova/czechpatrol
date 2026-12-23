// @ts-nocheck — nástroje jsou prosté ES moduly.
import { describe, expect, it } from "vitest";
import { incidenty, nepotvrzeneZaznamy } from "../src/lib/data";
import { bezPracovnichPoznamek, jeJenProjev, jePolitickyNazor, jePracovniPoznamka, jePripsaniNeboNalepka, jeSankcionovane, jeVyrokSCitaci, nalepkyVTextu, POKYNY_TEXTU } from "../nastroje/zasady-textu.mjs";

describe("zásady textu", () => {
  it("pozná sankcionovaná média i subdomény, jiná ne", () => {
    expect(jeSankcionovane("https://www.rt.com/news/1")).toBe(true);
    expect(jeSankcionovane("https://francais.rt.com/x")).toBe(true);
    expect(jeSankcionovane("https://ria.ru/2026/x")).toBe(true);
    expect(jeSankcionovane("https://www.themoscowtimes.com/x")).toBe(false);
    expect(jeSankcionovane("https://art.com/x")).toBe(false);
  });
  it("najde nálepku od začátku slova, ne uvnitř jiného", () => {
    expect(nalepkyVTextu("ruské ponorky u Špicberk")).toEqual([]);
    expect(nalepkyVTextu("Orky zaútočili")).toEqual(["orky"]);
    expect(nalepkyVTextu("ruští okupanti")).toContain("okupant");
  });
  it("pokyny pro model zakazují nová tvrzení a nálepky", () => {
    expect(POKYNY_TEXTU).toContain("Nepřidávej žádné nové tvrzení");
    expect(POKYNY_TEXTU).toContain("nálepky");
  });

  it("řeč bez skutku pozná, čin nechá projít", () => {
    expect(jeJenProjev("Agresivní postoj Ruska představuje přímou hrozbu pro bezpečnost Evropy, uvedl Pavel v OSN")).toBe(true);
    expect(jeJenProjev("Čína může přispívat k ukončení válek, připomněl Petr Pavel v OSN")).toBe(true);
    expect(jeJenProjev("Prezident vyhlásil nouzový stav, uvedl úřad vlády")).toBe(false);
    expect(jeJenProjev("Litva uzavřela hranici s Běloruskem")).toBe(false);
    expect(jeJenProjev("Polish PM said the government banned drone flights near the border")).toBe(false);
    expect(jeJenProjev("Bavme se o bezpečnostní situaci v Evropě, žádá Rakušan Babiše, ať svolá strany")).toBe(true);
    expect(jeJenProjev("Pobaltí utiskuje ruskojazyčnou menšinu, reagujeme jen humanitárně, řekl Putin")).toBe(false);
    expect(jeJenProjev("")).toBe(false);
  });
});

/* 16. 12. 2026: „co kde jak proč, ne politické názory a souboje a očerňování“. */
describe("politické názory, spory a komentáře nejsou zpráva", () => {
  it("výroky, spory, hodnocení, gesta a komentáře expertů", () => {
    for (const t of [
      "Babiš: Ministerstvo vnitra kyberútok řeší dobře",
      "Hayato Okamura: Nevím, jestli SPD nesabotuje přípravu na krize. Samaš: Není to jen otázka armády",
      "Kyberútok na systémy ministerstva vnitra podnítil spory mezi vládou a opozicí",
      "Útoky zrychlí a přibude jich. Stát není připravený, varuje expert",
      "Expert ke kyberútokům: Kroky vlády nebyly vždy optimální",
      "Česko nabízí Srbsku pomoc po výbuchu. Babiš i Pavel napsali stejná slova soucitu",
      "Reagoval stát pozdě? Microsoft opravil kritickou chybu dva dny před útokem na Česko",
      "Zůna: Nová armádní technika je odolná proti kybernetickému napadení",
      "Sabotáž, špionáž...? Expertka analyzuje kyberútok na Česko i to, jak se stává AI komplicem hackerů",
      "Babiš nechce nést odpovědnost, ale vládne už rok, říká novinář ke kyberútoku",
      "Obnovením služeb nebezpečí pro Česko nekončí. Experti rozebírají útok na vnitro",
    ]) {
      expect(jePolitickyNazor(t)).toBe(true);
      expect(jeJenProjev(t)).toBe(true);
    }
  });
  it("co se stalo, rozhodnutí, příčina a připsání útoku projdou", () => {
    for (const t of [
      "Metnar: Systémy vnitra včetně občanek, pasů a řidičáků jsou plně obnoveny",
      "Náměstek Klučka: Kyberútok na MV přišel přes aplikaci odborového svazu",
      "Burnham: Rusové téměř jistě stojí za červnovým útokem na britskou energetiku",
      "Poslanci schválili vojenské mise, na východní křídlo NATO dá Česko méně vojáků",
      "Rusko ovlivňovalo volby v Moldavsku",
      "Russia: What really happened at the nuclear research center blast?",
      "PŘEHLEDNĚ: Výbuchy muničních továren a skladů v Evropě",
      "Odstavili stanici metra kvůli podezřelému zavazadlu",
      "Putin pohrozil Pobaltí kvůli ochraně krajanů",
      "Sabotáž, technická závada, nebo chyba člověka? Srbsko má tři verze výbuchu v Bariči",
      "Skupina převzala odpovědnost za útok na rozvodnu",
      "Bezpečnostní expert zadržen kvůli špionáži",
    ]) expect(jePolitickyNazor(t)).toBe(false);
  });
});

/* 23. 12. 2026: pod útokem na vnitro visel spor premiéra s úřadem. Fakt (odvolání) už nesl záznam, z titulku zbyl jen výrok. */
describe("fakt a za ním výrok politika v uvozovkách", () => {
  it("pod záznam nepatří, jako samostatná zpráva projde", () => {
    const t = "Vláda odvolala šéfa NÚKIB. „Úřad měl být mnohem aktivnější,“ tvrdí Babiš po kyberútoku";
    expect(jeVyrokSCitaci(t)).toBe(true);
    expect(jePolitickyNazor(t)).toBe(false);
  });
  it("výrok o tom, co se stalo, a titulek bez citace projdou", () => {
    for (const t of ["„Systémy jsou plně obnoveny,“ řekl Metnar", "„Nikdo není zraněn,“ uvedla Policie ČR po evakuaci", "Vláda odvolala šéfa NÚKIB Kintra", ""]) expect(jeVyrokSCitaci(t)).toBe(false);
  });
  it("spor o důvod odvolání je politika", () => {
    expect(jeJenProjev("Kyberútok na vnitro nebyl podle Babiše hlavním důvodem odvolání Kintra")).toBe(true);
    expect(jePolitickyNazor("Vláda odvolala šéfa NÚKIB Kintra")).toBe(false);
  });
});

/* 23. 12. 2026: „původní odkaz kandidáta jsem neotevřel“ stálo ve čtyřiceti zveřejněných záznamech. */
describe("pracovní poznámky ověřovatele", () => {
  it("do textu pro čtenáře projde jen to, co z nich plyne", () => {
    expect(bezPracovnichPoznamek(["Úřední sdělení se nepodařilo otevřít; údaje jsou z redakcí, které úřady citují."])).toEqual(["Údaje jsou z médií, která citují úřady."]);
    expect(bezPracovnichPoznamek(["Oficiální tiskovou zprávu ministerstva (vrm.lt) jsem neotevřel; údaje jsou z Ukrinformu a LRT, které ji citují."])).toEqual(["Údaje jsou z médií, ne přímo od úřadů."]);
    expect(bezPracovnichPoznamek(["Původní odkaz kandidáta (irozhlas.cz) jsem přímo neotevřel, vrátil HTTP 403."])).toEqual([]);
    expect(bezPracovnichPoznamek(["Původ a typ dronu ministerstvo neuvedlo; úřední potvrzení jsem neotevřel."])).toEqual(["Původ a typ dronu ministerstvo neuvedlo."]);
  });
  it("skutečná neznámá zůstane, jak je", () => {
    const n = ["Kdo útok provedl, firma ani úřady zatím neuvedly.", "Údaj nikdo nezávisle neověřil.", "Policie zatím neuvedla, proč napadený kandidát na místě byl."];
    expect(bezPracovnichPoznamek(n)).toEqual(n);
  });
  it("na webu žádná není", () => {
    for (const i of [...incidenty(), ...nepotvrzeneZaznamy()]) for (const t of [...i.neznameho, ...i.fakta]) expect(jePracovniPoznamka(t), `${i.slug}: ${t}`).toBe(false);
  });
});

/* 23. 12. 2026: komu se útok připisuje, patří do záznamu s oběma stranami, ne do věty pod řádkem „příčina se vyšetřuje“. Platí pro každý stát. */
describe("připsání útoku a nálepky", () => {
  it("pozná je", () => {
    for (const t of ["Za explozemi stojí podle USA ruská GRU", "NYT: Rusko stojí za výbuchy v Srbsku", "Ruské tajné služby si poprvé najaly polské zločince k sabotážím, řekl Tusk", "Rusko viní Ukrajinu z útoku", "Útok plánoval náboženský fanatik", "USA viní Rusko z výbuchů", "Žháři jednali na příkaz ruské GRU", "Za výbuchy jsou podle USA ruské tajné služby", "Výbuch továrny v Bariči způsobily drony, píší americká média. Dále podezřívají Rusko", "Výbuchy v Srbsku má na svědomí Rusko, píše NYT", "Výbuch v Srbsku nařídila Moskva", "Drony na továrnu vyslalo Rusko, píše list", "Rusi stojí za výbuchy v Srbsku", "Útok naplánovali Rusové", "Důrazně to odmítáme. Rusko na výbuchu v Srbsku podíl nemělo, tvrdí Peskov", "Kreml odmítl zprávy o podílu Ruska na výbuchu v Srbsku"]) expect(jePripsaniNeboNalepka(t), t).toBe(true);
  });
  it("co se stalo, nechá", () => {
    for (const t of ["Počet obětí výbuchů v Srbsku stoupl na 20", "Policie obvinila muže z přípravy útoku", "Rusko ohlásilo posílení armády", "Za výpadkem stojí technická závada", "Stíhačky vzlétly kvůli ruským dronům", "Volební kandidát převzal vyznamenání", "Policie provedla razii v ruském kulturním středisku v Praze", "Hasiči provedli kontrolu amerických raket po požáru", "Policie naplánovala u ruské ambasády uzavírku", "Česko vyhostilo dva ruské agenty", "Soud poslal ruského špiona na deset let do vězení", "Rusko odmítlo návrh na příměří", "Exploze v srbské továrně na výbušniny způsobily nejspíš drony, píše deník", "Vláda schválila pomoc až 70 vojáků po kybernetickém útoku na vnitro"]) expect(jePripsaniNeboNalepka(t), t).toBe(false);
  });
});
