import type { NazevPiktogramu } from "@/components/piktogram";
import { NALEZ_KROKY, VYSTRAHA_KROKY, ZDROJE_LETAKU, type Zdroj } from "./letaky";

/*
  Pokyny úřadů na začátek úvodu (24. 12. 2026, zadání provozovatelky: „body,
  výcuc pro rychlou orientaci, jako na billboardech“).

  Krok = jedna věta na přečtení za vteřinu, `jak` nejvýš pár slov k tomu.
  Texty jsou zkrácené z uvedeného zdroje: nic se nepřidává ani nezesiluje
  (CLAUDE.md, pravidlo 0.5). Co úřad neříká, sem nepatří; naše rady stojí
  zvlášť v tipech. Siréna a munice berou znění z letáků, ať web neříká
  totéž dvakrát jinak.

  Každý krok má piktogram (piktogram.tsx): tvar se pozná dřív než věta.

  Ověření 24. 12. 2026: 72 hodin, SÚJB a nové letáky HZS přímým čtením. Útok ze
  vzduchu a Policie ČR jen přes vyhledávač: původní stránku o ukrytí HZS po
  kyberútoku nemá a web policie běží v provizorní podobě.

  Tón (24. 12. 2026, provozovatelka): soukromý web nikomu nenařizuje. Místo
  „řiďte se pokyny“ říká, co udělat a kde se dozvědět víc.
*/
export interface Krok { co: string; jak?: string; pikto: NazevPiktogramu }
export interface Pokyn {
  klic: string;
  /** Na dlaždici: co se děje, nejvýš tři slova. */
  nazev: string;
  pikto: NazevPiktogramu;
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

const nadpisy = (k: readonly { nadpis: string }[], pikto: NazevPiktogramu[]): Krok[] => k.map((x, i) => ({ co: x.nadpis, pikto: pikto[i] }));
const ELEKTRINA_72H = { nazev: "72 hodin, Ministerstvo vnitra a HZS ČR", url: "https://www.72h.gov.cz/cs/bez-elektriny" };

/**
 * Nejdřív mimořádné události, které se týkají bezpečnosti Česka, potom výpadky
 * (24. 12. 2026, provozovatelka: „myslíme i na nestandardní události“). První
 * je otevřená. Mobilizace tu schválně není: znění platného zákona se nepodařilo
 * ověřit a stav opatření má vlastní část úvodu.
 */
export const POKYNY: readonly Pokyn[] = [
  {
    klic: "sirena", nazev: "Houká siréna", pikto: "sirena", kroky: nadpisy(VYSTRAHA_KROKY, ["dovnitr", "okno", "radio", "hlaseni"]),
    pozor: "Platí pro kolísavý tón. Rovný tón je zkouška.",
    zdroj: ZDROJE_LETAKU.vystraha[0], radio: true, odkaz: { nazev: "Tóny sirén", kam: "/letaky/" },
  },
  {
    klic: "vzduch", nazev: "Útok ze vzduchu", pikto: "dron",
    kroky: [
      { pikto: "dovnitr", co: "Jděte do nejbližší budovy", jak: "nebo do metra či tunelu" },
      { pikto: "sklep", co: "Schovejte se ve sklepě", jak: "jinak dole uprostřed budovy" },
      { pikto: "odokna", co: "Držte se dál od oken a dveří" },
      { pikto: "hlaseni", co: "Poslouchejte rádio nebo televizi", jak: "dozvíte se, co se děje a co dál" },
    ],
    zdroj: { nazev: "HZS ČR, znění k 24. 12. 2026", url: "https://www.hzscr.gov.cz/rady-obyvatelstvu/" }, radio: true,
  },
  {
    klic: "latka", nazev: "Únik látky", pikto: "latka",
    kroky: [
      { pikto: "patro", co: "Jděte dovnitř a do patra", jak: "ne do sklepa" },
      { pikto: "okno", co: "Utěsněte okna a dveře" },
      { pikto: "vetrani", co: "Vypněte větrání a klimatizaci" },
      { pikto: "rouska", co: "Venku si zakryjte nos a ústa", jak: "přeloženou vlhkou látkou" },
    ],
    zdroj: { nazev: "72 hodin, Ministerstvo vnitra a HZS ČR", url: "https://www.72h.gov.cz/cs/ukryt" }, radio: true,
  },
  {
    klic: "radiace", nazev: "Radiační havárie", pikto: "radiace",
    kroky: [
      { pikto: "sklep", co: "Ukryjte se v budově", jak: "nejlépe ve sklepě" },
      { pikto: "okno", co: "Utěsněte okna, vypněte větrání" },
      { pikto: "radio", co: "Zapněte rádio nebo televizi" },
      { pikto: "tableta", co: "Jod berte až na výzvu úřadů" },
    ],
    zdroj: { nazev: "SÚJB, Pokyny obyvatelstvu", url: "https://sujb.gov.cz/mimoradne-udalosti/pokyny-obyvatelstvu-pri-mimoradnych-udalostech" }, radio: true,
  },
  {
    klic: "utocnik", nazev: "Ozbrojený útočník", pikto: "utocnik",
    kroky: [
      { pikto: "bez", co: "Utečte", jak: "věci nechte na místě" },
      { pikto: "zamek", co: "Nejde to? Schovejte se", jak: "zamkněte, ztište telefon" },
      { pikto: "volat", co: "Volejte 158", jak: "kde jste a co se děje" },
      { pikto: "stit", co: "Braňte se, až když jde o život" },
    ],
    zdroj: { nazev: "Policie ČR, Utíkej, schovej se, bojuj", url: "https://policie.gov.cz/clanek/utikej-schovej-se-bojuj.aspx" },
  },
  {
    klic: "nalez", nazev: "Podezřelý nález", pikto: "nalez", kroky: nadpisy(NALEZ_KROKY, ["nesahat", "oznacit", "volat", "zakaz"]),
    pozor: "Munice, trosky, opuštěné zavazadlo.",
    zdroj: ZDROJE_LETAKU.nalez[0],
  },
  {
    klic: "evakuace", nazev: "Evakuace", pikto: "evakuace",
    kroky: [
      { pikto: "ohen", co: "Uhaste oheň, vypněte spotřebiče", jak: "kromě lednice a mrazáku" },
      { pikto: "kohout", co: "Zavřete plyn a vodu" },
      { pikto: "zavazadlo", co: "Vezměte evakuační zavazadlo", jak: "a taky psa a kočku" },
      { pikto: "dvere", co: "Zamkněte a odejděte", jak: "na dveřích nechte, kam jdete" },
    ],
    zdroj: { nazev: "72 hodin, Ministerstvo vnitra a HZS ČR", url: "https://www.72h.gov.cz/cs/evakuace" }, scenar: "evakuace",
  },
  {
    klic: "zpravy", nazev: "Nejistá zpráva", pikto: "zprava",
    kroky: [
      { pikto: "overit", co: "Ověřte ji u úřadů", jak: "nebo v ČT a Českém rozhlasu" },
      { pikto: "zdroje", co: "Porovnejte víc zdrojů" },
      { pikto: "nesdilet", co: "Neověřenou nesdílejte", jak: "strach a vztek jsou varování" },
    ],
    zdroj: { nazev: ELEKTRINA_72H.nazev, url: "https://www.72h.gov.cz/cs/informace-komunikace" },
  },
  {
    klic: "elektrina", nazev: "Nejde proud", pikto: "proud",
    kroky: [
      { pikto: "odpojit", co: "Odpojte spotřebiče", jak: "nejrychleji hlavním jističem" },
      { pikto: "radio", co: "Zapněte rádio na baterie" },
      { pikto: "nevolat", co: "Volejte, jen když musíte" },
      { pikto: "teplo", co: "Držte teplo v jedné místnosti", jak: "zavřete dveře, zakryjte okna" },
    ],
    zdroj: ELEKTRINA_72H, scenar: "elektrina", radio: true,
  },
  {
    klic: "site", nazev: "Nejde síť", pikto: "sit",
    kroky: [
      { pikto: "nevolat", co: "Volejte, jen když musíte", jak: "síť potřebují záchranáři" },
      { pikto: "radio", co: "Zapněte rádio na baterie" },
      { pikto: "baterie", co: "Šetřete baterii", jak: "omezte data a zprávy" },
    ],
    zdroj: { nazev: ELEKTRINA_72H.nazev, url: "https://www.72h.gov.cz/cs/informace-komunikace" }, scenar: "site", radio: true,
  },
  {
    klic: "povoden", nazev: "Povodeň", pikto: "povoden",
    kroky: [
      { pikto: "voda", co: "Nevstupujte do vody", jak: "ani do ní nevjíždějte autem" },
      { pikto: "kohout", co: "Vypněte proud, plyn a vodu", jak: "jen když je to bezpečné" },
      { pikto: "evakuace", co: "Odejděte, když se evakuuje" },
      { pikto: "volat", co: "Nemůžete odejít? Volejte 112", jak: "čekejte ve vyšším patře" },
    ],
    zdroj: { nazev: "HZS ČR, Přívalové deště a povodně", url: "https://www.hzscr.gov.cz/rady-obyvatelstvu/" },
  },
  {
    klic: "podvody", nazev: "Podvodný hovor", pikto: "hovor",
    kroky: [
      { pikto: "zavesit", co: "Zavěste" },
      { pikto: "banka", co: "Zavolejte své bance", jak: "číslo si najděte sami" },
      { pikto: "heslo", co: "Nesdělujte PIN ani kódy" },
      { pikto: "penize", co: "Už jste zaplatili?", jak: "hned volejte banku a 158" },
    ],
    zdroj: { nazev: "Policie ČR, Falešný bankéř", url: "https://policie.gov.cz/clanek/falesny-banker-908927.aspx" }, scenar: "podvody",
  },
];

/** Kdy volat a kdy ne: linky musí zůstat volné pro ty, komu jde o život. */
export const KDY_VOLAT = {
  ano: "Volejte, jen když jde o život, zdraví nebo majetek.",
  ne: "Kvůli informacím ne: pusťte rádio nebo televizi.",
  zdroj: { nazev: "SÚJB, Pokyny obyvatelstvu", url: "https://sujb.gov.cz/mimoradne-udalosti/pokyny-obyvatelstvu-pri-mimoradnych-udalostech" } satisfies Zdroj,
};

/** Scénáře bez úředního pokynu: patří mezi tipy, ne vedle pokynů hasičů a policie. */
export const SCENARE_V_TIPECH = ["zdravotnictvi", "chlazeni"] as const;
