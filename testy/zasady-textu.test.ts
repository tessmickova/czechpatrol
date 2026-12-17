// @ts-nocheck — nástroje jsou prosté ES moduly.
import { describe, expect, it } from "vitest";
import { jeJenProjev, jePolitickyNazor, jeSankcionovane, nalepkyVTextu, POKYNY_TEXTU } from "../nastroje/zasady-textu.mjs";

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
