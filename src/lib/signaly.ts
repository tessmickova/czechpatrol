import { jeJenProjev } from "../../nastroje/zasady-textu.mjs";
import { nasledkyTitulku } from "./dulezitost";
import { jeCesky } from "./jazyk";
import { bezDiakritiky, cileTextu, hromadnyPredmet, pocetLidi, poctyVeci } from "./pocty";

/*
  Které zachycené zprávy patří do sloupce „Signály z médií“ na úvodu.

  Jedno pravidlo pro celý web (3. 11. 2026, provozovatelka: „mělo by to být
  synchronizované napříč webem“). Do té doby sloupec bral jen česky psané
  titulky, zatímco Souhrn situace vpravo počítal naléhavé zprávy ve všech
  jazycích — ráno 3. 11. tak Souhrn hlásil zprávu z Lotyšska (anglicky),
  která ve sloupci vedle nebyla.

  Naléhavá zpráva (sítem označená k okamžité kontrole) jde do sloupce vždy,
  i v cizím jazyce. Ostatní cizojazyčné zůstávají jen ve frontě: na úvod patří
  to, co si čtenář přečte bez překladu.
*/
type Zachycena = { titulek: string; kodZeme: string | null; naliehave?: unknown };

/*
  Jen zprávy o útoku nebo ohrožení (4. 11. 2026, provozovatelka: žádné
  „nesmyslné zprávy od politiků“ ani věci, které se netýkají útoků na
  Evropu, infrastrukturu, systémy a obchody). Síto pouští do fronty i to,
  co jen zavadí o klíčové slovo — komedii s „náloží“ v anotaci, popálení
  od plynové kartuše, hledání ostatků vojáků. Fronta je na to správné
  místo; sloupec na úvodu ne. Slova v titulku, česky, slovensky, anglicky.
*/
const O_UTOKU = /útok|utok|útoč|napad|sabot|žhář|zapál|zapal|podpál|výbuch|exploz|bomb|nálož|hrozb|výhrůž|vyhrůž|vyhrož|zastraš|dron|bezpilot|naruš|sestřel|vzdušn\S* prostor|kyber|hacker|hack|ransomware|únik\S* dat|phishing|podvod|špion|spion|diverz|provokac|mobilizac|poplach|evakuac|kabel|plynovod|ropovod|rozvodn|elektrárn|energetik|letišt|želez|hranic|teror|dezinform|manipulac|propagand|falešn|podvrž|zadrž|zatkl|zatčen|vyhost|rušení|raket|střel|munic|zbran|attack|sabotage|arson|explosion|blast|threat|drone|airspace|shot down|cyber|breach|spy|espionage|detain|arrest|mobilis|mobiliz|incursion|border|infrastructure|outage|pipeline|jamming|disinformation|intercept/i;
/* Co útok není, i když tam slovo padne: domácí politika, cvičení, kultura, sport, nehody v domácnosti. */
const NE_UTOK = /ústavní kriz|koalic|volby|volební|průzkum|sněmovn|manévr|cvičení|komedie|film|seriál|koncert|fotbal|hokej|dědictv|kartuš|recenz/i;

export const jeOUtoku = (titulek: string): boolean => O_UTOKU.test(titulek) && !NE_UTOK.test(titulek);

export function jeSignal(k: Zachycena): boolean {
  if (k.naliehave) return true;
  if (!jeCesky(k.titulek) || jeJenProjev(k.titulek) || !jeOUtoku(k.titulek)) return false;
  /*
    Údery uvnitř Ukrajiny a Ruska bez doloženého následku pro sledované země
    jsou mimo rozsah (CLAUDE.md, rozsah války). Zbytek posoudí ověřovatel ve frontě.
  */
  return k.kodZeme !== "UA" && k.kodZeme !== "RU";
}

/** Cizojazyčné, které se do sloupce nedostaly — na úvodu jen jako počet s odkazem do fronty. */
export const jeCiziVeFronte = (k: Zachycena): boolean => !k.naliehave && !jeCesky(k.titulek);

/*
  Věta pod hlavní událostí (13. a 16. 12. 2026): jen česky psaný titulek
  o tom, co se stalo, kde, jak a proč — ne výrok, spor, hodnocení ani
  komentář (nastroje/zasady-textu.mjs, jeJenProjev a jePolitickyNazor).
*/
export const jeVecnaVeta = (titulek: string): boolean => jeCesky(titulek) && !jeJenProjev(titulek);

/* ---------- jedna událost, víc zpráv ---------- */

import { kmenyTitulku } from "../../nastroje/podobna-udalost.mjs";

export interface ZdrojSignalu { nazev: string; url: string }

/*
  Vlajka na webu je země, kde se věc stala (9. 11. 2026, provozovatelka:
  „vlaječky mají značit zemi, ve které se to stalo, ne která o tom
  informuje“). Od 3. 11. tu byla funkce, která hádala zemi redakce ze jména
  a domény; s tím rozhodnutím odešla. Zemi události nese kandidát (kodZeme).
*/

type ProSkupinu = Zachycena & { id: string; publikovano?: string | null; zachyceno: string; naliehave?: { druh: string } | null };

export interface SkupinaSignalu<K> {
  /** Zpráva, která skupinu zastupuje: nejnovější česky psaná nebo naléhavá. */
  hlavni: K;
  /** Všechny zprávy o téže události, nejnovější první. */
  polozky: K[];
}

const casZpravy = (k: { publikovano?: string | null; zachyceno: string }) => new Date(k.publikovano ?? k.zachyceno).getTime();
const OKNO_SKUPINY = 48 * 3_600_000;
const SPOLECNYCH_KMENU = 3;

/*
  Sestřel přes jazyky (25. 12. 2026). Na úvodu stál tentýž objekt nad Finskem
  dvakrát: jednou česky, jednou polsky jako naléhavá zpráva. Česká a polská
  věta nesdílejí ani jedno slovo, takže je společná vzácná slova nespojí. Sestřel
  je ale skutek, kterých v jedné zemi mimo válku nebývá víc za dva dny; stejná
  země a stejný skutek proto stačí. Neplatí pro Ukrajinu, Rusko a Bělorusko
  (tam jsou denně) a nepovedený sestřel sestřel není.
*/
const SESTREL = /sestrel|zostrel|zestrzel|shot down|shoots? down|shooting down|downed (?:a |an |the )?(?:drone|object|aircraft)|abgeschoss|abgefangen und zerstort|dobor[aâ]t|numus|notriek|alla tulis|ampui alas|ampuivat alas|skot ner|skutt ner/;
const NESESTREL = /nepodaril|nesestrel|nezostrel|nie zestrzel|nie udalo|fail(?:ed|s) to|did not shoot|chtel sestrel|muze sestrel|smi sestrel|sestrelovat|zestrzeliwa|zostrelova/;
const ZEME_VALKY = new Set(["UA", "RU", "BY"]);
export function jeSestrel(titulek: string): boolean {
  const t = bezDiakritiky(titulek).replace(/ł/g, "l");
  return SESTREL.test(t) && !NESESTREL.test(t);
}

/*
  Slova, která titulek přidává k faktu. „Nepřátelský dron“ psala jedna redakce,
  ČTK, ČT24 i BBC „neznámý objekt“. Událost zastupuje střízlivý titulek, když je
  z čeho vybrat; ostatní zůstávají v seznamu zdrojů.
*/
const ZESILUJE = /neprat|sok(?:uj|oval|uje)|masivn|desiv|drtiv|apokalyp|panik|chaos|peklo|na pokraji|treti svetov/;
const jeVypjaty = (titulek: string) => ZESILUJE.test(bezDiakritiky(titulek));

/*
  Tatáž událost chodí z několika redakcí (nouzové přistání u Varšavy 3. 11.
  2026: Seznam, iDNES, Novinky, SME, Rzeczpospolita). Ve sloupci má být
  jednou, s počtem zdrojů. Dvě zprávy patří k sobě, když jsou o téže zemi,
  nejvýš dva dny od sebe, a buď je síto označilo stejným druhem naléhavosti
  (tak se potkají i různé jazyky), nebo mají aspoň tři společná vzácná slova
  v titulku — stejné pravidlo jako u zveřejněných záznamů
  (nastroje/podobna-udalost.mjs). Častá slova („dopadl“, „vesnice“) se
  nepočítají, jinak by se slily dva různé drony v Moldavsku z jednoho dne.
*/
export function seskupSignaly<K extends ProSkupinu>(kandidati: readonly K[]): SkupinaSignalu<K>[] {
  const kmeny = new Map<string, Set<string>>();
  const df = new Map<string, number>();
  for (const k of kandidati) {
    const s = kmenyTitulku(k.titulek) as Set<string>;
    kmeny.set(k.id, s);
    for (const x of s) df.set(x, (df.get(x) ?? 0) + 1);
  }
  /*
    Mez „častého“ slova je tu volnější než u zveřejněných záznamů: ve frontě
    je tatáž událost klidně z pěti redakcí, a její vlastní slova (Varšava,
    bombová, přistál) nesmí vyjít jako častá — pak by se neslilo nic.
  */
  const mez = Math.max(6, Math.floor(kandidati.length * 0.05));
  const zadrzeniZpravy = new Map(kandidati.map((k) => [k.id, zadrzeni(k.titulek, jmenaTitulku(k.titulek))]));
  const vzacne = (id: string) => new Set([...(kmeny.get(id) ?? [])].filter((x) => (df.get(x) ?? 0) <= mez));
  const patriKSobe = (a: K, b: K) => {
    if (a.kodZeme !== b.kodZeme || Math.abs(casZpravy(a) - casZpravy(b)) > OKNO_SKUPINY) return false;
    if (a.naliehave && b.naliehave && a.naliehave.druh === b.naliehave.druh) return true;
    if (ruznaZadrzeni(zadrzeniZpravy.get(a.id)!, zadrzeniZpravy.get(b.id)!)) return false;
    if (a.kodZeme && !ZEME_VALKY.has(a.kodZeme) && jeSestrel(a.titulek) && jeSestrel(b.titulek)) {
      /* Každá zpráva jmenuje jiné místo: to můžou být dva sestřely. */
      const ja = jmenaTitulku(a.titulek), jb = jmenaTitulku(b.titulek);
      if (!ja.size || !jb.size || [...ja].some((x) => jb.has(x))) return true;
    }
    const moje = vzacne(a.id);
    let spolecne = 0;
    for (const x of vzacne(b.id)) if (moje.has(x)) spolecne += 1;
    return spolecne >= SPOLECNYCH_KMENU;
  };
  const skupiny: SkupinaSignalu<K>[] = [];
  for (const k of [...kandidati].sort((a, b) => casZpravy(b) - casZpravy(a))) {
    /*
      Zpráva může spojit dvě skupiny, které se samy nepotkaly: anglické
      zprávy o polské operaci u Kaliningradu se potkaly přes slova, české
      přes druh naléhavosti, a teprve zpráva, kterou síto označilo a která
      sdílí slova s anglickými, řekla, že je to jedna událost. Proto se
      berou všechny shody, ne jen první.
    */
    const shody = skupiny.filter((g) => g.polozky.some((p) => patriKSobe(p, k)));
    if (!shody.length) { skupiny.push({ hlavni: k, polozky: [k] }); continue; }
    const cil = shody[0];
    for (const dalsi of shody.slice(1)) { cil.polozky.push(...dalsi.polozky); skupiny.splice(skupiny.indexOf(dalsi), 1); }
    cil.polozky.push(k);
  }
  for (const g of skupiny) {
    g.polozky.sort((a, b) => casZpravy(b) - casZpravy(a));
    /*
      Podezřelá zpráva (zdroj tvrdí něco zásadně jiného než ostatní, src/lib/odchylky.ts)
      řádek nezastupuje, když je z čeho vybrat — ani tehdy, když střízlivé zprávy
      ostatních redakcí síto za signál nepovažuje („vybuchl sklad“ proti „jaderný útok“).
    */
    /* Čtenář čte česky: naléhavá zpráva v cizím jazyce řádek zastupuje, jen když česká není. */
    g.hlavni = g.polozky.find((p) => jeCesky(p.titulek) && jeSignal(p) && !jePodezrela(p) && !jeVypjaty(p.titulek)) ?? g.polozky.find((p) => jeSignal(p) && !jePodezrela(p)) ?? g.polozky.find((p) => !jePodezrela(p) && g.polozky.some(jeSignal)) ?? g.polozky.find(jeSignal) ?? g.polozky[0];
  }
  return skupiny.sort((a, b) => casZpravy(b.polozky[0]) - casZpravy(a.polozky[0]));
}

const jePodezrela = (p: object) => (p as { odchylka?: { uroven?: string } | null }).odchylka?.uroven === "podezrele";

/** Počet různých redakcí ve skupině (jedna redakce se dvěma aktualizacemi je jeden zdroj). */
export const pocetZdroju = (polozky: readonly { zdroj: ZdrojSignalu }[]): number => new Set(polozky.map((p) => p.zdroj.nazev)).size;

/* ---------- hlavní událost a navazující zprávy (13. 12. 2026) ---------- */

/*
  „Nemělo by se zveřejňovat každá kravina ohledně incidentu. Ty by mohly být
  jako souhrny 1–3 větami vnořené pod hlavní událost. Pouze pokud je k
  události něco zásadního pro bezpečnost, může to být zvlášť“ (provozovatelka,
  13. 12. 2026). Ve sloupci Signály stálo osm řádků o dvou událostech:
  kyberútok na vnitro (obnova portálů, Metnar o parkování, expert o krocích
  vlády) a výbuch muniční továrny v Srbsku (svědci, pomoc Česka, britský expert).

  Dvě úrovně:
  1. Zpráva navazuje na zveřejněný záznam → je pod ním (řádek zastupuje záznam).
  2. Jinak se skupiny zpráv o téže události slijí; řádek zastupuje ta
     s nejvíc redakcemi, ostatní jsou pod ní jednou větou (titulkem).
  Naléhavá zpráva (síto ji označilo k okamžité kontrole) se nikdy nevnořuje.
*/

export interface ZaznamProPripojeni {
  /* Názvy zdrojů nesou titulky článků, často v cizím jazyce — podle nich se připojí i anglická zpráva k českému záznamu (21. 12. 2026). */
  zdroje?: { nazev: string }[];
  id: string;
  slug: string;
  titulek: string;
  kratkyTitulek?: string;
  fakta: string[];
  kategorie: string[];
  kodZeme: string;
  zeme: string;
  datumUdalosti: string;
  datumZjisteni?: string;
  aktualizovano?: string;
}

type ProUdalost = ProSkupinu & { kategorie: string[]; zdroj: ZdrojSignalu; zeme?: string | null };

export interface UdalostSignalu<K, Z> {
  /** Zveřejněný záznam, ke kterému zprávy patří; řádek pak zastupuje on. */
  zaznam: Z | null;
  /** Skupina, která řádek zastupuje, když záznam není. */
  hlavni: SkupinaSignalu<K> | null;
  /** Navazující zprávy (skupiny), nejnovější první. */
  vnorene: SkupinaSignalu<K>[];
}

const DEN_MS = 86_400_000;
const OKNO_UDALOSTI = 72 * 3_600_000;
/* Země, o kterých se píše denně: jejich jméno v titulku dvě různé věci nespojí. */
const CASTE_ZEME = new Set(["CZ", "PL", "DE", "RU", "UA", "BY", "US", "EU", "GB", "FR"]);
/*
  Shoda tématu se počítá jen u kategorií skutku (kyber, sabotáž, drony…).
  „cr“, „rusko“ nebo „nato“ má půlka zpráv — „Politico: Zelenskyj je
  nejvlivnější osobností Evropy“ by jinak slila s výbuchy muničních skladů.
*/
const KATEGORIE_SKUTKU = new Set(["kyber", "sabotaz", "drony", "infrastruktura", "hranice"]);
const shodaKategorii = (a: readonly string[], b: readonly string[]) => a.some((x) => KATEGORIE_SKUTKU.has(x) && b.includes(x));
/* Slova, která v českých zprávách padají pořád a o události nic neříkají. */
const OBECNE_KMENY = new Set([
  "cesko", "ceska", "ceske", "cesku", "ceskem", "cesky", "czech", "evrop", "europ",
  /* 23. 12. 2026: čím delší záznam, tím víc obecných slov má společných s čímkoli („budou“, „otevřel“, „od pondělí“). */
  "budou", "jeste", "stale", "znovu", "otevr", "norma", "infor", "ponde", "utery", "ctvrt", "sobot", "nedel", "vecer", "behem", "kolem",
  "podle", "ktery", "ktera", "ktere", "kteri", "kvuli", "jejic", "proto", "uvedl", "napsa", "after", "about", "their", "which", "would", "could", "peopl", "there", "while", "under",
]);
/*
  Slova o DRUHU věci, ne o jejím PŘEDMĚTU (17. 12. 2026). „Kyberútok na Orlen“
  sdílel s „Kyberútokem na vnitro“ jen „kyberútok“ — a stál pod ním. Druh
  události nese kategorie skutku (shodaKategorii); o tom, že jde o tutéž věc,
  smí rozhodnout jen předmět: kdo nebo co bylo zasaženo a kde (vnitro,
  Portál občana, Orlen, Vaňkovka, Kaliningrad). Proto se tyhle kmeny mezi
  společná slova nepočítají. Patří sem i obecné úřední slovo („ministerstvo“,
  „systémy“, „služby“), které má každý druhý titulek o čemkoli.
*/
const DRUHOVA_SLOVA = new Set([
  "kyber", "cyber", "hacke", "ranso", "phish", "utoku", "utoky", "utoke", "utoci", "utocn", "attac", "napad", "napade",
  "vybuc", "explo", "blast", "sabot", "dronu", "drony", "drone", "popla", "evaku", "bomba", "bombo", "bomby", "sestr", "narus",
  "incid", "hrozb", "ohroz", "bezpe", "unikl", "uniku", "vypad",
  /* 23. 12. 2026: „Kyberútok ochromil několik českých měst“ stál pod útokem na vnitro jen proto, že jeden jeho zdroj má v názvu „ochromené“. */
  "ochro", "odsta", "serve",
  "minis", "vlady", "vlada", "statu", "statn", "syste", "sluzb", "sluze", "obnov", "provo", "postu", "zatim", "dalsi",
  // co se komu stalo a kdo co udělal — druh, ne předmět („Russian forces strike…“ u dvou různých měst)
  "strik", "force", "injur", "kille", "wound", "zabil", "zrani", "zrane", "mrtvi", "obeti", "zahyn", "raket", "missi", "balli", "rocke",
  "deplo", "troop", "milit", "vojak", "vojen", "armad", "obvin", "accus", "hybri", "valky", "valce", "vojny", "bombi",
  "posil", "rozmi", "obran", "obrany", "nasaz",
  // policejní a soudní běžná slova: zadržení pro vraždu není zadržení kvůli plánovanému útoku (23. 12. 2026)
  "zadrz", "zatce", "vazbe", "vazba", "vazby", "polic", "vyset", "vyse", "detai", "arres", "polit", "podez", "suspe",
  // obecná anglická slova zpráv o úderech („building“, „facility“ u dvou různých měst)
  "build", "resid", "facil", "indus", "regio", "overn", "photo", "video",
]);
/*
  Hlavy států a vlád nejsou předmětem události, jen ji komentují („Putin“,
  „Zelenskyj“ padnou u desítek různých věcí) — jako jméno, které zprávu
  připojí, se nepočítají (21. 12. 2026).
*/
const JMENA_POLITIKU = new Set(["putin", "zelen", "trump", "babis", "fiala", "pavel", "orban", "tusk", "merz", "macro", "stoltenb", "rutte", "lukas", "peskov", "lavro", "medve", "nawro", "sikor", "metna", "kalla", "leyen"]);
/* Jména zemí nejsou „jménem“ události: „Rusko“ v titulku o Japonsku ho k Kaliningradu nepřipojí. */
const JMENA_ZEMI = new Set([
  "rusko", "ruska", "ruske", "rusky", "ruske", "russi", "ukraj", "polsk", "nemec", "nemci", "germa", "franc", "brita", "britsk", "ameri", "spoje",
  "cinsk", "china", "japon", "izrae", "turec", "litva", "litev", "lotys", "eston", "finsk", "slove", "madar", "rakou", "rumun", "molda", "belor",
  "roman", "bulga", "bulha", "finla", "finov", "norsk", "norwe", "svede", "swede", "dansk", "denma", "danis", "spane", "itals", "itali", "recko", "greec",
  "russe", "dutch", "nizoz", "austr", "zelan", "ukrai", "polan", "polis", "serbi", "europ", "rusie", "rusia", "rusii",
]);
const ZADRZENI = "zmařená sabotáž nebo zatčení";
const VYBUCH = "výbuch nebo požár";
/* Stejný začátek, jiná věc: „vnitrozemí“ není „vnitro“ (23. 12. 2026, německé hraniční kontroly visely pod útokem na ministerstvo). */
const kmenyTextu = (text: string): Set<string> => kmenyTitulku(text.replace(/vnitrozem\p{L}*/giu, " ")) as Set<string>;
/** Jména míst a firem v titulku. Země a hlavy států ne: těmi se od sebe dvě události neliší. */
const jmenaTitulku = (t: string): Set<string> => (jeVelkymiSlovy(t) ? new Set() : new Set([...kmenyJmen(t)].filter((x) => !OBECNE_KMENY.has(x) && !JMENA_ZEMI.has(x) && !JMENA_POLITIKU.has(x))));
interface Zadrzeni { kolik: number | null; jmena: Set<string> }
const zadrzeni = (text: string, jmena: Set<string>): Zadrzeni | null => (nasledkyTitulku(text).includes(ZADRZENI) ? { kolik: pocetLidi(text), jmena } : null);
/**
 * O zadržení se píše pořád stejnými slovy („podezřelí z plánovaného útoku“).
 * Dvě v téže zemi jsou proto dvě věci, když nesedí počet lidí, nebo když
 * každé jmenuje jiné místo (23. 12. 2026).
 */
const ruznaZadrzeni = (a: Zadrzeni | null, b: Zadrzeni | null): boolean =>
  Boolean(a && b) && ((a!.kolik !== null && b!.kolik !== null && a!.kolik !== b!.kolik) || (a!.jmena.size > 0 && b!.jmena.size > 0 && ![...a!.jmena].some((x) => b!.jmena.has(x))));
const kmenZeme = (zeme: string | null | undefined) => {
  const n = String(zeme ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  return /^[a-z]{5,}$/.test(n) ? n.slice(0, 5) : null;
};
/*
  Anglické titulky píšou Každé Slovo Velkým („Poland Foils Russian-Ordered
  Arson Plot in Gdansk“) — tam velké písmeno jméno neznamená. Takový titulek
  se pro jména nepoužije (21. 12. 2026: anglické zprávy o Gdaňsku pojistka
  „cizí jméno“ odmítla připojit k záznamu a stály na čtyřech řádcích).
*/
export function jeVelkymiSlovy(titulek: string): boolean {
  const slova = titulek.split(/\s+/).filter((w) => /^\p{L}{3,}/u.test(w));
  return slova.length >= 4 && slova.filter((w) => /^\p{Lu}/u.test(w)).length / slova.length >= 0.6;
}
/* Kmeny slov s velkým písmenem uprostřed věty — jména míst, lidí a věcí („Kaliningradské“, „Metnar“, „Vaňkovka“). */
const kmenyJmen = (text: string) => new Set(
  [...text.matchAll(/(?<![.!?:„"]\s)(?<=\s)(\p{Lu}[\p{L}]{4,})/gu)].map((m) => bezDiakritiky(m[1]).slice(0, 5)),
);
/* Jiné tvary jmen zemí, hlavně anglické („Serbia“ u Srbska): „EU sends experts to Serbia“ jinak Srbsko nezmiňovalo. */
const DALSI_KMENY_ZEMI: Record<string, string[]> = {
  Srbsko: ["serbi", "belgr", "beleh"], Moldavsko: ["moldo", "chisi"], Litva: ["lithu", "litev", "litvy", "litve", "vilni"], Lotyšsko: ["latvi", "lotys", "rigy", "riga"],
  Estonsko: ["eston"], Finsko: ["finla", "finsk"], Maďarsko: ["hunga", "madar"], Rumunsko: ["rumun", "bucur"], Slovensko: ["slova", "slove"],
};
const zminujeZemi = (titulky: string, zeme: string | null | undefined) => {
  const kmeny = [kmenZeme(zeme), ...(DALSI_KMENY_ZEMI[String(zeme ?? "").replace(/\s*\(.*$/, "")] ?? [])].filter(Boolean);
  return kmeny.some((k) => new RegExp(`(^|[^a-z])${k}[a-z]*`).test(titulky));
};

/**
 * Seskupí skupiny zpráv do událostí. `zaznamy` jsou zveřejněné záznamy,
 * ke kterým se zprávy smí připojit (úvod jim dá posledních 14 dní).
 */
export function seskupUdalosti<K extends ProUdalost, Z extends ZaznamProPripojeni>(skupiny: readonly SkupinaSignalu<K>[], zaznamy: readonly Z[]): UdalostSignalu<K, Z>[] {
  /*
    Dvě míry „obecnosti“ slova. Vzácné (do 4 % titulků) slévá skupiny téže
    velké země — „nabízí pomoc“ dvakrát ještě není jedna událost. Pro připojení
    k záznamu a pro malé země stačí slovo, které není úplně všude (do 20 %):
    při silném zpravodajství je i „kyberútok“ v každém desátém titulku, a
    přesto je to slovo, které zprávu k záznamu váže.
  */
  const df = new Map<string, number>();
  const vse = skupiny.flatMap((g) => g.polozky);
  for (const k of vse) for (const x of kmenyTextu(k.titulek)) df.set(x, (df.get(x) ?? 0) + 1);
  const mezVzacne = Math.max(6, Math.floor(vse.length * 0.04));
  const mezObecne = Math.max(10, Math.floor(vse.length * 0.2));
  /* Věcná slova = předmět události: ne obecná, ne druhová (DRUHOVA_SLOVA). */
  const vecna = (s: Iterable<string>) => new Set([...s].filter((x) => (df.get(x) ?? 0) <= mezObecne && !OBECNE_KMENY.has(x) && !DRUHOVA_SLOVA.has(x) && !JMENA_ZEMI.has(x)));
  const vzacna = (s: Set<string>) => new Set([...s].filter((x) => (df.get(x) ?? 0) <= mezVzacne));
  const textSkupiny = (g: SkupinaSignalu<K>) => g.polozky.map((p) => p.titulek).join(" ");
  const kmenySkupiny = new Map(skupiny.map((g) => [g, vecna(kmenyTextu(textSkupiny(g)))]));
  /* Jména: jen ta, která nejsou ve většině titulků („Rusko“, „Putin“ by spojily všechno). Titulky se spojí tečkou, ať první slovo dalšího nevypadá jako jméno. */
  const mezJmen = Math.max(8, Math.floor(vse.length * 0.08));
  const jmena = (text: string) => new Set([...kmenyJmen(text)].filter((x) => (df.get(x) ?? 0) <= mezJmen && !OBECNE_KMENY.has(x) && !JMENA_ZEMI.has(x) && !JMENA_POLITIKU.has(x)));
  const jmenaSkupiny = new Map(skupiny.map((g) => [g, jmena(g.polozky.map((p) => p.titulek).filter((t) => !jeVelkymiSlovy(t)).join(". "))]));
  const katSkupiny = (g: SkupinaSignalu<K>) => [...new Set(g.polozky.flatMap((p) => p.kategorie ?? []))];
  const casSkupiny = (g: SkupinaSignalu<K>) => casZpravy(g.polozky[0]);
  const jeNaliehava = (g: SkupinaSignalu<K>) => g.polozky.some((p) => p.naliehave);
  const spolecne = (a: Set<string>, b: Set<string>) => { let n = 0; for (const x of a) if (b.has(x)) n += 1; return n; };

  /* 1. k záznamu: stejná země, a k tomu jméno a další slovo, nebo slovo a týž skutek */
  /* Slovník záznamu: titulek, fakta a titulky článků, ze kterých je zapsaný (za pomlčkou v názvu zdroje). */
  const textZaznamu = (z: Z) => `${z.titulek}. ${z.kratkyTitulek ?? ""}. ${z.fakta.join(" ")} ${(z.zdroje ?? []).map((s) => s.nazev.split(" — ").slice(1).join(" — ") || "").filter(Boolean).join(". ")}`;
  const slovnikZaznamu = new Map(zaznamy.map((z) => [z, vecna(kmenyTextu(textZaznamu(z)))]));
  const vsechnaSlovaZaznamu = new Map(zaznamy.map((z) => [z, kmenyTextu(textZaznamu(z))]));
  const jmenaZaznamu = new Map(zaznamy.map((z) => [z, jmena(`${z.titulek}. ${z.kratkyTitulek ?? ""}. ${z.fakta.join(" ")}`)]));
  const nasledkyZaznamu = new Map(zaznamy.map((z) => [z, new Set(nasledkyTitulku(`${z.titulek}. ${z.kratkyTitulek ?? ""}`))]));
  /* O čem záznam je: slova před dvojtečkou v krátkém titulku („Kyberútok na vnitro“ → vnitro), bez dvojtečky celý titulek. */
  const predmetZaznamu = new Map(zaznamy.map((z) => { const t = z.kratkyTitulek ?? z.titulek; return [z, vecna(kmenyTextu(t.includes(": ") ? t.split(": ")[0] : t))]; }));
  const cileZaznamu = new Map(zaznamy.map((z) => [z, { hromada: hromadnyPredmet(textZaznamu(z)), druhy: cileTextu(textZaznamu(z)) }]));
  /*
    Jiný cíl než v záznamu (23. 12. 2026): „servery několika měst“ nebo
    „kyberútok zasáhl radnici, lidé si nevyřídí řidičáky“ visely pod útokem na
    ministerstvo, protože sdílejí slova o následcích. Kdo ale jmenuje to, o čem
    záznam je („po útoku na vnitro posilují i nemocnice“), k němu patří.
  */
  const jinyCil = (g: SkupinaSignalu<K>, z: Z) => {
    const text = textSkupiny(g), hromada = hromadnyPredmet(text), znamy = cileZaznamu.get(z)!;
    const jiny = (hromada !== null && hromada !== znamy.hromada) || [...cileTextu(text)].some((x) => !znamy.druhy.has(x));
    return jiny && spolecne(kmenyTextu(text), predmetZaznamu.get(z)!) === 0;
  };
  const kZaznamu = (g: SkupinaSignalu<K>): Z | null => {
    if (jeNaliehava(g)) return null;
    const t = casSkupiny(g);
    let nej: { z: Z; n: number } | null = null;
    for (const z of zaznamy) {
      const od = new Date(z.datumUdalosti).getTime() - DEN_MS;
      const posledni = Math.max(new Date(z.datumZjisteni ?? z.datumUdalosti).getTime() || 0, new Date(z.aktualizovano ?? "").getTime() || 0);
      if (!(t >= od && t <= posledni + 5 * DEN_MS)) continue;
      const moje = kmenySkupiny.get(g)!;
      /* Jméno země není předmět: „Povodně v Srbsku“ s výbuchem v srbské továrně nesdílí nic (23. 12. 2026). */
      const n = [...moje].filter((x) => x !== kmenZeme(z.zeme) && slovnikZaznamu.get(z)!.has(x)).length;
      const stejnaZeme = g.hlavni.kodZeme === z.kodZeme || (!CASTE_ZEME.has(z.kodZeme) && zminujeZemi(bezDiakritiky(textSkupiny(g)), z.zeme));
      /*
        Předmět musí sedět (17. 12. 2026): dvě společná věcná slova, nebo
        jedno a týž skutek („Vnitro po kyberútoku otevře krizové pracoviště“
        u kyberútoku na vnitro). Samotný druh nestačí — „Kyberútok na
        Orlen“ s vnitrem nesdílí nic než „kyberútok“.

        Pojistka: jméno ve zprávě, které v záznamu vůbec nepadne („Unipetrol“,
        „Trump“), znamená jiný předmět. Takovou zprávu připojí jen silná shoda
        (tři věcná slova), jinak zůstane samostatně.
      */
      const ciziJmeno = [...jmenaSkupiny.get(g)!].some((x) => !vsechnaSlovaZaznamu.get(z)!.has(x));
      /*
        Malá země (Srbsko, Rumunsko…) má za pár dní jednu velkou věc: u ní stačí
        jedno věcné slovo nebo týž skutek. U denně omílaných zemí jedno slovo
        a týž skutek, jinak tři slova.
      */
      const mala = !CASTE_ZEME.has(z.kodZeme);
      const kat = shodaKategorii(katSkupiny(g), z.kategorie);
      /*
        U malé země i týž následek. Sám o sobě ale stačí jen výbuch („explozia“
        v rumunském titulku u výbuchu v Srbsku): evakuace při povodních nebo
        jiné zatčení je společné i věcem, které k sobě nepatří (23. 12. 2026).
      */
      const spolecneNasledky = mala ? nasledkyTitulku(textSkupiny(g)).filter((x) => nasledkyZaznamu.get(z)!.has(x)) : [];
      const nasledek = spolecneNasledky.length > 0, vybuch = spolecneNasledky.includes(VYBUCH);
      if (jinyCil(g, z) && !(kat && nasledek)) continue;
      /*
        Jiná země, ale tentýž předmět: jméno ze záznamu (firma, místo — ne
        hlava státu) a k tomu další věcné slovo nebo týž skutek. „Kyberútok
        ochromil čerpacie stanice Orlen na Slovensku“ patří k útoku na polský
        Orlen.
      */
      const spolecnaJmena = spolecne(jmenaSkupiny.get(g)!, jmenaZaznamu.get(z)!);
      const pres = !stejnaZeme && spolecnaJmena >= 1 && (n >= 2 || kat);
      /*
        Cizí jméno vadí, jen když zpráva se záznamem nesdílí žádné jiné
        („450 inženýrů prohlédne domy v Bariči“ jmenuje i ministra, ale Barič
        je v záznamu). U malé země ho přebije týž skutek a týž následek
        („Ukrajina nabízí Srbsku pomoc po explozích, říká Sybiha“).
      */
      const cizi = ciziJmeno && spolecnaJmena === 0;
      const ok = pres || (stejnaZeme && (mala
        ? (n >= 1 || kat || vybuch) && (!cizi || (kat && nasledek) || n >= 2)
        /* Bez téhož skutku musí sedět tři slova: dvě mívá se záznamem společná i zpráva o něčem jiném. */
        : cizi || !kat ? n >= 3 : n >= 1));
      if (ok && (!nej || n > nej.n)) nej = { z, n };
    }
    return nej?.z ?? null;
  };
  const kZaznamum = new Map<Z, SkupinaSignalu<K>[]>();
  const nepripojene: SkupinaSignalu<K>[] = [];
  for (const g of skupiny) {
    const z = kZaznamu(g);
    if (z) kZaznamum.set(z, [...(kZaznamum.get(z) ?? []), g]);
    else nepripojene.push(g);
  }
  /* Druhé kolo: tentýž počet téhož jako ve zprávě, která už u záznamu je, nebo totéž zadržení v jiném jazyce. */
  const blizko = (g: SkupinaSignalu<K>, z: Z) => [z.datumUdalosti, z.datumZjisteni, z.aktualizovano].some((d) => d && Math.abs(casSkupiny(g) - new Date(d).getTime()) <= OKNO_UDALOSTI);
  /* Shodné číslo nestačí, když zpráva jmenuje místo nebo firmu, o které záznam neví („70 vojáků“ v jiné nemocnici). */
  const cizi = (g: SkupinaSignalu<K>, z: Z) => jinyCil(g, z) || [...jmenaSkupiny.get(g)!].some((x) => !vsechnaSlovaZaznamu.get(z)!.has(x));
  const doplnkem = (g: SkupinaSignalu<K>): Z | null => {
    if (jeNaliehava(g)) return null;
    const moje = poctyVeci(textSkupiny(g)), zadrzeno = zadrzeni(textSkupiny(g), new Set())?.kolik ?? null;
    return zaznamy.find((z) => {
      if (z.kodZeme !== g.hlavni.kodZeme || !shodaKategorii(katSkupiny(g), z.kategorie) || cizi(g, z)) return false;
      const pripojene = (kZaznamum.get(z) ?? []).filter((x) => Math.abs(casSkupiny(x) - casSkupiny(g)) <= OKNO_UDALOSTI);
      if (moje.size && pripojene.some((x) => spolecne(moje, poctyVeci(textSkupiny(x))) >= 1)) return true;
      return zadrzeno !== null && zadrzeno === zadrzeni(`${z.titulek}. ${z.kratkyTitulek ?? ""}`, new Set())?.kolik && blizko(g, z);
    }) ?? null;
  };
  const zbytek: SkupinaSignalu<K>[] = [];
  for (const g of nepripojene) {
    const z = doplnkem(g);
    if (z) kZaznamum.set(z, [...(kZaznamum.get(z) ?? []), g]);
    else zbytek.push(g);
  }

  /* 2. skupiny mezi sebou (sjednocení přes všechny dvojice) */
  const zadrzeniSkupiny = new Map(zbytek.map((g) => [g, zadrzeni(textSkupiny(g), jmenaSkupiny.get(g)!)]));
  const rodic = zbytek.map((_, i) => i);
  const najdi = (i: number): number => (rodic[i] === i ? i : (rodic[i] = najdi(rodic[i])));
  const patri = (a: SkupinaSignalu<K>, b: SkupinaSignalu<K>) => {
    if (jeNaliehava(a) || jeNaliehava(b)) return false;
    if (Math.abs(casSkupiny(a) - casSkupiny(b)) > OKNO_UDALOSTI) return false;
    const ka = kmenySkupiny.get(a)!, kb = kmenySkupiny.get(b)!;
    const n = spolecne(ka, kb);
    const za = a.hlavni.kodZeme, zb = b.hlavni.kodZeme;
    if (za && za === zb) {
      /* Každá jmenuje jiné místo nebo jinou firmu: „několik bank“ v Praze a na Moravě nejsou tytéž banky. */
      const ja = jmenaSkupiny.get(a)!, jb = jmenaSkupiny.get(b)!;
      const jinaJmena = ja.size > 0 && jb.size > 0 && spolecne(ja, jb) === 0;
      const predmet = hromadnyPredmet(textSkupiny(a));
      if (!jinaJmena && predmet && predmet === hromadnyPredmet(textSkupiny(b)) && shodaKategorii(katSkupiny(a), katSkupiny(b))) return true;
      const da = zadrzeniSkupiny.get(a)!, db = zadrzeniSkupiny.get(b)!;
      if (ruznaZadrzeni(da, db)) return false;
      if (da && db && da.kolik !== null && da.kolik === db.kolik && shodaKategorii(katSkupiny(a), katSkupiny(b)) && Math.abs(casSkupiny(a) - casSkupiny(b)) <= DEN_MS) return true;
      /*
        Malá země: dvě věcná slova, nebo jedno a týž skutek. Samotný druh
        nestačí ani tady — v Nizozemsku se 16. 12. slilo pět různých
        „hybridních“ témat (Legoland, úniky dat, průzkum, spor ministryně).
      */
      if (!CASTE_ZEME.has(za)) return n >= 2 || (n >= 1 && shodaKategorii(katSkupiny(a), katSkupiny(b)));
      return spolecne(vzacna(ka), vzacna(kb)) >= 2 || (n >= 2 && (spolecne(jmenaSkupiny.get(a)!, jmenaSkupiny.get(b)!) >= 1 || shodaKategorii(katSkupiny(a), katSkupiny(b))));
    }
    /* Jiná země: jen když jedna zmiňuje tu druhou (ne denně omílanou) a sdílí s ní další slovo — „Česko nabízí Srbsku pomoc po výbuchu“. */
    const zminuje = (x: SkupinaSignalu<K>, y: SkupinaSignalu<K>) => Boolean(y.hlavni.kodZeme) && !CASTE_ZEME.has(y.hlavni.kodZeme!) && zminujeZemi(bezDiakritiky(textSkupiny(x)), y.hlavni.zeme);
    const bezZemi = (x: Set<string>) => new Set([...x].filter((k) => k !== kmenZeme(a.hlavni.zeme) && k !== kmenZeme(b.hlavni.zeme)));
    return (zminuje(a, b) || zminuje(b, a)) && spolecne(bezZemi(ka), bezZemi(kb)) >= 1;
  };
  for (let i = 0; i < zbytek.length; i++) for (let j = i + 1; j < zbytek.length; j++) if (patri(zbytek[i], zbytek[j])) rodic[najdi(j)] = najdi(i);
  const shluky = new Map<number, SkupinaSignalu<K>[]>();
  zbytek.forEach((g, i) => shluky.set(najdi(i), [...(shluky.get(najdi(i)) ?? []), g]));

  /*
    Řádek zastupuje první česky psaný signál o události: první zpráva bývá
    o tom, co se stalo („Mohutné exploze u Bělehradu“), další o souvislostech
    a reakcích („Rusko z tragédie nemá co získat, říká expert“). Když česká
    není, rozhodnou redakce, pak čas.
  */
  const zacatek = (g: SkupinaSignalu<K>) => Math.min(...g.polozky.map(casZpravy));
  const podleCasu = (a: SkupinaSignalu<K>, b: SkupinaSignalu<K>) => casSkupiny(b) - casSkupiny(a);
  const vyberHlavni = (gs: SkupinaSignalu<K>[]) => {
    const ceske = gs.filter((g) => g.polozky.some(jeSignal) && jeCesky(g.hlavni.titulek)).sort((a, b) => zacatek(a) - zacatek(b));
    return ceske[0] ?? [...gs].sort((a, b) => pocetZdroju(b.polozky) - pocetZdroju(a.polozky) || zacatek(a) - zacatek(b))[0];
  };
  const udalosti: UdalostSignalu<K, Z>[] = [];
  for (const [z, gs] of kZaznamum) udalosti.push({ zaznam: z, hlavni: null, vnorene: [...gs].sort(podleCasu) });
  for (const gs of shluky.values()) {
    const hlavni = vyberHlavni(gs);
    udalosti.push({ zaznam: null, hlavni, vnorene: gs.filter((g) => g !== hlavni).sort(podleCasu) });
  }
  return udalosti;
}
