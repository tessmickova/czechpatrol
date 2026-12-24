import type { NazevIkony } from "@/components/ikony";
import { NALEZ_KROKY, VYSTRAHA_KROKY, ZDROJE_LETAKU, type Zdroj } from "./letaky";

/*
  Pokyny úřadů na začátek úvodu (24. 12. 2026, zadání provozovatelky: „body,
  výcuc pro rychlou orientaci, jako na billboardech“).

  Krok = jedna věta na přečtení za vteřinu, `jak` nejvýš pár slov k tomu.
  Texty jsou zkrácené z uvedeného zdroje: nic se nepřidává ani nezesiluje
  (CLAUDE.md, pravidlo 0.5). Co úřad neříká, sem nepatří; naše rady stojí
  zvlášť v tipech. Siréna a munice berou znění z letáků, ať web neříká
  totéž dvakrát jinak.

  Znění HZS, Policie ČR, SÚJB a 72 hodin bylo 24. 12. 2026 ověřené přes vyhledávač,
  ne přímým čtením stránek: z vývojového prostředí nejsou dostupné.
*/
export interface Krok { co: string; jak?: string }
export interface Pokyn {
  klic: string;
  /** Na dlaždici: co se děje, nejvýš tři slova. */
  nazev: string;
  ikona: NazevIkony;
  kroky: readonly Krok[];
  /** Jedna věta pod kroky, když bez ní hrozí omyl. */
  pozor?: string;
  zdroj: Zdroj;
  /** Podrobný návod z data/scenare-krize.json. */
  scenar?: string;
  /** Krok „zapněte rádio“ potřebuje kmitočet. */
  radio?: boolean;
  odkaz?: { nazev: string; kam: string };
}

const nadpisy = (k: readonly { nadpis: string }[]): Krok[] => k.map((x) => ({ co: x.nadpis }));
const ELEKTRINA_72H = { nazev: "72 hodin, Ministerstvo vnitra a HZS ČR", url: "https://www.72h.gov.cz/cs/bez-elektriny" };

/**
 * Nejdřív mimořádné události, které se týkají bezpečnosti Česka, potom výpadky
 * (24. 12. 2026, provozovatelka: „myslíme i na nestandardní události“). První
 * je otevřená. Mobilizace tu schválně není: znění platného zákona se nepodařilo
 * ověřit a stav opatření má vlastní část úvodu.
 */
export const POKYNY: readonly Pokyn[] = [
  {
    klic: "sirena", nazev: "Houká siréna", ikona: "sirena", kroky: nadpisy(VYSTRAHA_KROKY),
    pozor: "Platí pro kolísavý tón. Rovný tón je zkouška.",
    zdroj: ZDROJE_LETAKU.vystraha[0], radio: true, odkaz: { nazev: "Tóny sirén", kam: "/letaky/" },
  },
  {
    klic: "vzduch", nazev: "Útok ze vzduchu", ikona: "dron",
    kroky: [
      { co: "Jděte do nejbližší budovy", jak: "nebo do metra či tunelu" },
      { co: "Schovejte se ve sklepě", jak: "jinak dole uprostřed budovy" },
      { co: "Držte se dál od oken a dveří" },
      { co: "Řiďte se pokyny úřadů", jak: "z rádia nebo televize" },
    ],
    zdroj: { nazev: "HZS ČR, Ukrytí obyvatelstva", url: "https://hzscr.gov.cz/ukryti-obyvatelstva" }, radio: true,
  },
  {
    klic: "latka", nazev: "Únik látky", ikona: "latka",
    kroky: [
      { co: "Jděte dovnitř a do patra", jak: "ne do sklepa" },
      { co: "Utěsněte okna a dveře" },
      { co: "Vypněte větrání a klimatizaci" },
      { co: "Venku si zakryjte nos a ústa", jak: "přeloženou vlhkou látkou" },
    ],
    zdroj: { nazev: "HZS ČR, Jak se ochránit při úniku látek", url: "https://hzscr.gov.cz/liberecky-kraj/jak-se-ochranit-pri-uniku-nebezpecnych-latek" }, radio: true,
  },
  {
    klic: "radiace", nazev: "Radiační havárie", ikona: "radiace",
    kroky: [
      { co: "Ukryjte se v budově", jak: "nejlépe ve sklepě" },
      { co: "Utěsněte okna, vypněte větrání" },
      { co: "Zapněte rádio nebo televizi" },
      { co: "Jod berte až na výzvu úřadů" },
    ],
    zdroj: { nazev: "SÚJB, Pokyny obyvatelstvu", url: "https://sujb.gov.cz/mimoradne-udalosti/pokyny-obyvatelstvu-pri-mimoradnych-udalostech" }, radio: true,
  },
  {
    klic: "utocnik", nazev: "Ozbrojený útočník", ikona: "vystraha",
    kroky: [
      { co: "Utečte", jak: "věci nechte na místě" },
      { co: "Nejde to? Schovejte se", jak: "zamkněte, ztište telefon" },
      { co: "Volejte 158", jak: "kde jste a co se děje" },
      { co: "Braňte se, až když jde o život" },
    ],
    zdroj: { nazev: "Policie ČR, Utíkej, schovej se, bojuj", url: "https://policie.gov.cz/clanek/utikej-schovej-se-bojuj.aspx" },
  },
  {
    klic: "nalez", nazev: "Podezřelý nález", ikona: "vybuch", kroky: nadpisy(NALEZ_KROKY),
    pozor: "Munice, trosky, opuštěné zavazadlo.",
    zdroj: ZDROJE_LETAKU.nalez[0],
  },
  {
    klic: "evakuace", nazev: "Evakuace", ikona: "odchod",
    kroky: [
      { co: "Uhaste oheň, vypněte spotřebiče", jak: "kromě lednice a mrazáku" },
      { co: "Zavřete plyn a vodu" },
      { co: "Vezměte evakuační zavazadlo", jak: "a taky psa a kočku" },
      { co: "Zamkněte a odejděte", jak: "na dveře lístek EVAKUOVÁNO" },
    ],
    zdroj: { nazev: "HZS ČR, Zásady opuštění bytu", url: "https://hzscr.gov.cz/clanek/zasady-opusteni-domu-a-bytu-pri-evakuaci-zasady-opusteni-domu-a-bytu-pri-evakuaci.aspx" }, scenar: "evakuace",
  },
  {
    klic: "zpravy", nazev: "Nejistá zpráva", ikona: "bublina",
    kroky: [
      { co: "Ověřte ji u úřadů", jak: "nebo v ČT a Českém rozhlasu" },
      { co: "Porovnejte víc zdrojů" },
      { co: "Neověřenou nesdílejte", jak: "strach a vztek jsou varování" },
    ],
    zdroj: { nazev: ELEKTRINA_72H.nazev, url: "https://www.72h.gov.cz/cs/informace-komunikace" },
  },
  {
    klic: "elektrina", nazev: "Nejde proud", ikona: "elektrina",
    kroky: [
      { co: "Odpojte spotřebiče", jak: "nejrychleji hlavním jističem" },
      { co: "Zapněte rádio na baterie" },
      { co: "Volejte, jen když musíte" },
      { co: "Držte teplo v jedné místnosti", jak: "zavřete dveře, zakryjte okna" },
    ],
    zdroj: ELEKTRINA_72H, scenar: "elektrina", radio: true,
  },
  {
    klic: "site", nazev: "Nejde síť", ikona: "komunikace",
    kroky: [
      { co: "Volejte, jen když musíte", jak: "síť potřebují záchranáři" },
      { co: "Zapněte rádio na baterie" },
      { co: "Šetřete baterii", jak: "omezte data a zprávy" },
    ],
    zdroj: { nazev: ELEKTRINA_72H.nazev, url: "https://www.72h.gov.cz/cs/informace-komunikace" }, scenar: "site", radio: true,
  },
  {
    klic: "povoden", nazev: "Povodeň", ikona: "voda",
    kroky: [
      { co: "Nevstupujte do vody", jak: "ani do ní nevjíždějte autem" },
      { co: "Vypněte proud, plyn a vodu", jak: "jen když je to bezpečné" },
      { co: "Odejděte, když to úřady nařídí" },
      { co: "Nemůžete odejít? Volejte 112", jak: "čekejte ve vyšším patře" },
    ],
    zdroj: { nazev: "HZS ČR, Jak se chovat při povodni", url: "https://hzscr.gov.cz/moravskoslezsky-kraj/jak-se-chovat-pri-povodni" },
  },
  {
    klic: "podvody", nazev: "Podvodný hovor", ikona: "telefon",
    kroky: [
      { co: "Zavěste" },
      { co: "Zavolejte své bance", jak: "číslo si najděte sami" },
      { co: "Nesdělujte PIN ani kódy" },
      { co: "Už jste zaplatili?", jak: "hned volejte banku a 158" },
    ],
    zdroj: { nazev: "Policie ČR, Falešný bankéř", url: "https://policie.gov.cz/clanek/falesny-banker-908927.aspx" }, scenar: "podvody",
  },
];

/** Kdy volat a kdy ne: linky musí zůstat volné pro ty, komu jde o život. */
export const KDY_VOLAT = {
  ano: "Volejte, jen když jde o život, zdraví nebo majetek.",
  ne: "Kvůli informacím ne: pusťte rádio nebo televizi.",
  zdroj: { nazev: "HZS ČR, Kdy volat tísňovou linku", url: "https://hzscr.gov.cz/kdy-volat-tisnovou-linku" } satisfies Zdroj,
};

/** Scénáře bez úředního pokynu: patří mezi tipy, ne vedle pokynů hasičů a policie. */
export const SCENARE_V_TIPECH = ["zdravotnictvi", "chlazeni"] as const;
