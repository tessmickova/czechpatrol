/*
  Důležitost události (21. 12. 2026).

  Provozovatelka: „Chceme maximální relevantnost, bezpečnost, rychlost,
  orientovatelnost, správnost pochopení kontextu a nekompromisně veškeré
  potřebné a nové info. … Důležité zprávy zapadly, protože je přehlušily ty
  absolutně nedůležité nebo méně důležité, byť byly k tématu nebo měly nějaké
  klíčové slovo. To prostě neurčuje, zda je zpráva relevantní.“

  Do té doby rozhodovalo o pořadí ve sloupci Signály datum a o tom, zda se
  zpráva vůbec ukáže, téma titulku. Klíčové slovo ale říká jen, O ČEM zpráva
  je — ne JAK MOC na ní záleží. Důležitost se proto skládá z otázek, které by
  si položil člověk v Česku:

   1. Co se stalo: jak vážný je následek (oběti, výbuch, evakuace, sestřelený
      dron, útok na stát či kritickou infrastrukturu, zmařená sabotáž a
      zatčení). Slovo o tématu („kyber“, „dron“) samo nic nepřidá.
   2. Jak blízko: Česko, soused, východní křídlo NATO, zbytek Evropy.
   3. Týká se to Česka: česká firma, služba, lidé (Orlen Unipetrol u útoku
      na polský Orlen).
   4. Kolik nezávislých redakcí o tom píše a je u toho úřad.
   5. Je to nové — a přibylo k tomu něco zásadního (připsání útoku, další
      oběti, zatčení, obnova služeb)?
  Naléhavost ze síta (mobilizace, článek 5, krizové vysílání, letecký poplach)
  stojí nad tím vším.

  Výsledek je číslo a hlavně DŮVODY slovy — čtenář po rozbalení vidí, proč je
  zpráva nahoře, a kdo kód upravuje, vidí, z čeho se skládá. Čísla vah jsou
  nastavená podle skutečných zpráv z 12.–21. 12. 2026 (testy/dulezitost.test.ts).
*/

export type UrovenDulezitosti = "klicove" | "dulezite" | "bezne";

export interface Dulezitost {
  skore: number;
  uroven: UrovenDulezitosti;
  /** Proč, slovy — pro rozbalení řádku („oběti · soused Česka · 5 redakcí“). */
  duvody: string[];
  /** Výhrůžka starší než půl dne, po které se nic nestalo: na úvod mezi důležité nepatří ani jako výplň. */
  staraVyhruzka?: boolean;
}

export interface ZpravaProDulezitost {
  titulek: string;
  shrnuti?: string | null;
  kodZeme: string | null;
  zdroj: { nazev: string; typ?: string; primarni?: boolean };
  naliehave?: { stupen?: 1 | 2 } | null;
  publikovano?: string | null;
  zachyceno: string;
}

const bez = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const HODINA = 3_600_000;

/* ---------- 1. co se stalo ---------- */

/*
  Následky a skutky, ne témata. Každý řádek má váhu podle toho, jak moc mění
  bezpečnost lidí. Bere se nejvyšší a k ní malý přídavek za každý další druh
  (výbuch S obětmi je víc než výbuch).
*/
const NASLEDKY: { duvod: string; vaha: number; vzor: RegExp }[] = [
  { duvod: "oběti", vaha: 35, vzor: /(zemrel|zemrela|zemreli|zemrelo|mrtv|obeti|obetem|zahynul|zahynuli|zabil|zabila|zabili|zabilo|smrteln|killed|dead\b|deaths|death toll|fatalit|morti|ofiar|zabitych)/ },
  { duvod: "sestřelený dron nebo narušený vzdušný prostor", vaha: 35, vzor: /(sestrel|shot down|shoots down|shooting down|shoot down|zestrzel|doborat|narusil vzdusn|naruseni vzdusn|narusen.{0,20}vzdusn|vzdusny prostor .{0,30}(narus|vnikl)|airspace violation|violated .{0,20}airspace|entered .{0,30}airspace|vnikl do .{0,30}vzdusn)/ },
  { duvod: "výbuch nebo požár", vaha: 25, vzor: /(vybuch|vybusl|exploz|explosion|blast|deflagra|wybuch|pozar|zhar|arson|podpal|zapalit|zapalen)/ },
  { duvod: "zranění", vaha: 25, vzor: /(zranen|zranil|zranilo|injur|wounded|ranit|rannych)/ },
  { duvod: "evakuace", vaha: 25, vzor: /(evaku)/ },
  /*
    Útok na stát nebo kritickou infrastrukturu: v TÉMŽE titulku kyber-slovo,
    cíl a to, že ho útok opravdu zasáhl. „Kyberútoky budou přibývat, varuje
    úřad“ (21. 12. 2026) má kyber i úřad, ale nic nezasáhlo.
  */
  { duvod: "útok na stát nebo kritickou infrastrukturu", vaha: 30, vzor: /^(?=.*(kyber|cyber|hacker|hackersk|ransomware|ddos))(?=.*(ministerst|vnitr|urad|statn|nemocnic|energet|rafiner|elektr|plyn|letist|zeleznic|bank|vodarn|portal|infrastruk|pump|cerpac|posta|polici|hasic|orlen|ministry|government|refiner|grid|airport|railway|hospital|nuclear|jadern|postal|police))(?=.*(utok na|utoku na|utokem na|napadl|zasahl|zasah|ochromil|ochromen|vyradil|odpojil|odstavil|vypadek|nefunguj|omezil|celi|uniku|unikl|breach|\bhit\b|\bhits\b|struck|disrupt|outage|shut|zastavil|attack on|cyberatak na|cyberattaque contre|forced to suspend))/m },
  /*
    „Příprava útoku“ patří sem (22. 12. 2026): totéž zadržení v Německu bylo
    anglicky („planning arson attack“) důležité a česky („podezřelou z přípravy
    útoku na zbrojní firmu“) běžné, takže česká verze na úvodu zapadla.
  */
  { duvod: "zmařená sabotáž nebo zatčení", vaha: 30, vzor: /((sabot|zhar|arson|spion|espion|teror|terror|vybusn|explosive|gru\b|fsb\b|(priprav|planova|chysta)[a-z]{0,6} ([a-z]+ ){0,2}utok|(planning|plotting) .{0,20}attack).{0,100}(zadrz|zatk|zatcen|obvin|zmaril|zmaren|odhalil|detain|arrest|charged|foil|thwart)|(zadrz|zatk|zatcen|obvin|zmaril|zmaren|odhalil|detain|arrest|charged|foil|thwart).{0,100}(sabot|zhar|arson|spion|espion|teror|terror|vybusn|explosive|gru\b|fsb\b|(priprav|planova|chysta)[a-z]{0,6} ([a-z]+ ){0,2}utok|(planning|plotting) .{0,20}attack))/ },
  { duvod: "výpadek služeb", vaha: 20, vzor: /(vypadek|vypadky|nefunguj|odstavil|odstaven|odpojil|ochromil|ochromen|outage|shut down|shuts down|zavrel|uzavrel|nenatankuj|nevyridi)/ },
  { duvod: "úřední varování nebo opatření", vaha: 20, vzor: /(\brcb\b|ro-alert|poplach|varovani obyvatel|vyhlasil|mimoradn.{0,10}stav|stav nouze|uzavreni hranic|alert dla|zagrozenie atakiem)/ },
  { duvod: "připsání útoku státu", vaha: 20, vzor: /((stoji|stal|stala|stalo|stali|byl|bylo) za .{0,40}(rus|gru|fsb|kreml|cin)|(rusk|ruska|rusko|gru|fsb|kreml).{0,40}(stoji za|za utokem|za vybuch|viní|vini|obvin)|blames? (russia|moscow|the gru)|behind the (blast|attack|explosion)|attribut)/ },
];

/*
  Nehoda není bezpečnostní událost (kalibrace 21. 12. 2026: „V rodinném domě
  na Plzeňsku vybouchl kotel“ vyšel jako důležitý). Bez známky úmyslu nebo
  útoku se výbuch, požár či oběti u nehody počítají jen napůl.
*/
const NEHODA = /(kotel|bojler|plynov[aey] (bomb|lahev|spotrebic)|tlakov[aey] nadob|dopravni nehod|srazk[ay] (aut|vlak)|havari|lesni pozar|pozar (rodinn|domu|bytu|chaty|stodoly)|uder blesku|boiler|gas leak|car crash|road accident)/;
const UMYSL = /(utok|attack|sabot|zhar|arson|teror|terror|zamern|umysl|dron|drone|gru\b|fsb\b)/;

/*
  Anonymní výhrůžka, ze které nic nebylo (23. 12. 2026). První hodiny je to
  zpráva pro lidi na místě; druhý den už jen výhrůžka, a právě pozornost je to,
  oč pisateli jde.

  Rozhoduje, o čem událost je, ne jedno slovo v jedné zprávě: „Hackeři vyhrožují
  zveřejněním dat“ u útoku na ministerstvo z něj výhrůžku nedělá. Proto musí
  výhrůžku nést titulek záznamu, nebo aspoň půlka zpráv, a z následků smí být
  jen evakuace a slova o výbušnině. Sestřelený dron ani útok na stát to nejsou.
  A žádný titulek nesmí říkat, že se něco stalo: „výbuch otřásl budovou soudu,
  předtím přišla výhrůžka“ planá výhrůžka není, stejně jako žhář nebo
  vyřazené počítače.
*/
const VYHRUZKA = /(anonym(?!ous)|vyhruz|nahlas(en|il)[a-z]* bomb|oznameni o bomb|bombov[a-z]* hrozb|bomb threat|hoax)/;
const BEZ_NASLEDKU = new Set(["evakuace", "výbuch nebo požár", "výpadek služeb"]);
const STALO_SE = new RegExp([
  "explodoval", "(?<!ne)vybuchl", "^vybuch", "(vybuch|exploze) (v|u|na|pred|po|otras|otrias|poskod|znic|zran|zabil)", "doslo k (vybuchu|explozi)", "exploded", "went off", "blast (in|at|hits)",
  "\\bhori\\b", "\\bhorel", "vyhorel", "zapalil", "zapalen", "podpalil", "zhar[eik]?\\b", "zharsk[a-z]* utok", "pozar (v|na|znic|poskod|zachvat|zasahl)", "arson",
  /* Vyřazené počítače jsou útok, i když u něj leží výhrůžka. */
  "kyber", "cyber", "hacker", "ransomware", "ddos",
].join("|"), "m");
const VYHRUZKA_HODIN = 12;

function jePlanaVyhruzka(titulky: readonly string[], zaznam: string | null, nasledky: readonly string[]): boolean {
  const t = titulky.map((x) => bez(x));
  if ([...t, ...(zaznam ? [bez(zaznam)] : [])].some((x) => STALO_SE.test(x)) || !nasledky.every((n) => BEZ_NASLEDKU.has(n))) return false;
  if (zaznam) return VYHRUZKA.test(bez(zaznam));
  return t.length > 0 && t.filter((x) => VYHRUZKA.test(x)).length * 2 >= t.length;
}

/* Co samo o sobě není následek: pomoc, soustrast, rozbor, přehled. Jako hlavní zpráva události se o něco odsouvá. */
const JEN_SOUVISLOSTI = /(pomoc|pomuze|podpor|solidarit|kondolenc|soustrast|co vime|otazky a odpovedi|prehledne|analyz|rozbor|explainer|what we know|what really happened|reportaz|reportage|jak se zije|ako sa zije)/;

/* Slovo v uvozovkách bývá obrazné nebo citace („Koalici vybuchlo“) — do následků se nepočítá. */
const bezUvozovek = (t: string) => t.replace(/[„"“]([^„"“”]{1,40})[“”"]/g, " ");

/** Následky, které titulek popisuje (pro řádky „zásadní vývoj“ a shodu událostí). */
export function nasledkyTitulku(titulek: string): string[] {
  const t = bez(bezUvozovek(titulek));
  return NASLEDKY.filter((n) => n.vzor.test(t)).map((n) => n.duvod);
}

/* ---------- 2. jak blízko ---------- */

const SOUSEDE = new Set(["SK", "PL", "DE", "AT"]);
const VYCHODNI_KRIDLO = new Set(["LT", "LV", "EE", "FI", "RO", "HU", "BG", "SE", "NO", "DK"]);
const EVROPA_NATO_EU = new Set(["NL", "BE", "LU", "FR", "GB", "IT", "ES", "PT", "IE", "GR", "SI", "HR", "CY", "MT", "IS", "CH", "EU", "XZ"]);
const EVROPA_JINE = new Set(["MD", "RS", "BA", "ME", "MK", "AL", "GE", "AM", "AZ", "TR"]);

function blizkost(kod: string | null): { body: number; duvod: string | null } {
  if (!kod) return { body: 0, duvod: null };
  if (kod === "CZ") return { body: 30, duvod: "v Česku" };
  if (SOUSEDE.has(kod)) return { body: 20, duvod: "soused Česka" };
  if (VYCHODNI_KRIDLO.has(kod)) return { body: 15, duvod: "východní křídlo NATO" };
  if (EVROPA_NATO_EU.has(kod)) return { body: 10, duvod: "Evropa" };
  if (EVROPA_JINE.has(kod)) return { body: 8, duvod: "Evropa mimo EU" };
  // Rusko, Ukrajina, Bělorusko: válečné dění samo o sobě mimo rozsah; co se týká NATO, vynese následek a naléhavost.
  return { body: 0, duvod: null };
}

/* ---------- 3. týká se to Česka ---------- */

const CESKO = /(cesk|cesi\b|czech|unipetrol|praha|praze|brno|brne|ostrav|cez\b|cd cargo|ceske drahy)/;

/* ---------- 5. nové a zásadní ---------- */

/*
  Navazující zpráva, která mění obraz události: další oběti, kdo za tím je,
  zatčení a obvinění, obnova nebo nový výpadek, úřední rozhodnutí, nový
  incident. Ne reakce, pomoc, rozbor ani zpráva, která jen znovu jmenuje
  výbuch („EU po explozích poskytne Srbsku 60 milionů“). Posuzuje se titulek.
*/
const ZASADNI = /(zemrel|zemreli|mrtv|obeti|obet\b|zahynul|killed|dead\b|death toll|zranen|injur|(stoji|stal|stala|stalo|stali) za|\bgru\b|\bfsb\b|blames|behind the|zadrz|zatk|zatcen|obvinil|obvinen|arrest|detain|charged|obnoven|zprovozn|znovu funguj|znovu v provozu|opet v provozu|restored|resume|odvolal|nasazen|vyhlasil|naridil|uzavrel|sestrel|shot down|dalsi utok|novy utok)/;

/*
  Popření a reakce nejsou vývoj, i když jmenují viníka: „Rusko odmítá, že
  stálo za výbuchy“ (21. 12. 2026) vyskočilo nad „USA: za výbuchy stojí GRU“.
*/
const POPRENI = /(odmit|popir|popira|snuska lzi|lzi\b|\blez\b|denies|deny|denied|rejects|reaguje|reakce|odsoudil|odsuzuje|condemn|vzkazuje)/;

/** Navazující zpráva, která mění obraz události (posuzuje se titulek). */
export function jeZasadniVyvoj(titulek: string): boolean {
  const t = bez(titulek);
  return ZASADNI.test(t) && !POPRENI.test(t);
}

function koeficientCasu(stariHodin: number): number {
  if (stariHodin <= 6) return 1;
  if (stariHodin <= 24) return 0.9;
  if (stariHodin <= 48) return 0.75;
  if (stariHodin <= 96) return 0.55;
  return 0.35;
}

/* Hranice úrovní: kalibrováno tak, aby 12.–21. 12. 2026 byly „klíčové“ výbuchy u Bělehradu, kyberútok na Orlen s dopadem na Česko, kyberútok na vnitro a sestřelený dron u Rumunska. */
export const KLICOVE = 70;
export const DULEZITE = 40;

/**
 * Důležitost události ze všech jejích zpráv (hlavní i navazujících).
 * `zavaznostZaznamu` (1–10) přidá zveřejněný záznam, ke kterému zprávy patří.
 */
export interface ZaznamProDulezitost {
  titulek: string;
  kratkyTitulek?: string;
  kodZeme: string;
  zavaznost: number;
  aktualizovano?: string;
  datumZjisteni?: string;
  zdroje: { nazev: string; typ?: string; primarni?: boolean }[];
}

export function dulezitostUdalosti(vstup: readonly ZpravaProDulezitost[], ted: number, { zaznam = null as ZaznamProDulezitost | null } = {}): Dulezitost {
  /*
    Zveřejněný záznam je sám zprávou o události: jeho titulek říká, co se
    stalo, a jeho zdroje, kolik redakcí to doložilo (Orlen: 8 zdrojů, ale
    jen 2 nové zprávy ve frontě). Titulek a čas platí, i když zdroje chybí:
    bez nich vyšel i útok se třemi oběťmi jako běžná zpráva (23. 12. 2026).
  */
  const titulekZaznamu = zaznam ? `${zaznam.titulek}. ${zaznam.kratkyTitulek ?? ""}` : null;
  const titulky = [...vstup.map((z) => z.titulek), ...(titulekZaznamu ? [titulekZaznamu] : [])];
  const zdroje = [...vstup.map((z) => z.zdroj), ...(zaznam?.zdroje ?? []).map((s) => ({ ...s, nazev: s.nazev.split(" — ")[0] }))];
  const casy = [...vstup.map((z) => z.publikovano ?? z.zachyceno), ...(zaznam ? [zaznam.aktualizovano ?? zaznam.datumZjisteni ?? ""] : [])];
  const zavaznostZaznamu = zaznam?.zavaznost ?? null;
  const kodZeme = zaznam?.kodZeme ?? null;
  const duvody: string[] = [];
  let skore = 0;

  /*
    Naléhavost přidává, ale sama „klíčovou“ nedělá: má vlastní lhůtu a vlastní
    patro nahoře (src/lib/naliehave.ts). Zpráva z minulého týdne, jejíž lhůta
    skončila, má stát podle toho, co se stalo, ne podle starého poplachu.
  */
  const naliehava = vstup.map((z) => z.naliehave).filter(Boolean);
  if (naliehava.length) {
    skore += naliehava.some((n) => n!.stupen === 1) ? 40 : 20;
    duvody.push("síto ji označilo k okamžité kontrole");
  }

  /*
    1. co se stalo — z TITULKŮ všech zpráv události (druhá zpráva často přinese
    oběti nebo připsání). Shrnutí se nepočítá: bývá v něm všechno možné
    („tagesschau 20:00 Uhr“, rozhovor o Libanonu) a dělalo šum.
  */
  const text = bez(bezUvozovek(titulky.join(" \n ")));
  let nalezene = NASLEDKY.filter((n) => n.vzor.test(text)).sort((a, b) => b.vaha - a.vaha);
  const nehoda = NEHODA.test(text) && !UMYSL.test(text);
  if (nalezene.length) {
    const body = nalezene[0].vaha + Math.min(15, 5 * (nalezene.length - 1));
    skore += nehoda ? Math.round(body / 2) : body;
    duvody.push(...(nehoda ? ["nehoda bez známek útoku"] : []), ...nalezene.slice(0, 4).map((n) => n.duvod));
  }
  nalezene = nehoda ? [] : nalezene;

  // 2. jak blízko
  const zeme = kodZeme ?? vstup[0]?.kodZeme ?? null;
  const b = blizkost(zeme);
  if (b.body) { skore += b.body; duvody.push(b.duvod!); }

  // 3. týká se Česka, i když se to stalo jinde
  if (zeme !== "CZ" && CESKO.test(text)) { skore += 15; duvody.push("dopad na Česko"); }

  // 4. kolik redakcí a úřad
  const redakce = new Set(zdroje.map((z) => z.nazev)).size;
  if (redakce > 1) { skore += Math.min(20, 4 * (redakce - 1)); duvody.push(`${redakce} ${redakce < 5 ? "redakce" : "redakcí"}`); }
  if (zdroje.some((z) => z.primarni || z.typ === "primary")) { skore += 10; duvody.push("úřední zdroj"); }

  // zveřejněný záznam
  if (zavaznostZaznamu) { skore += zavaznostZaznamu * 4; duvody.push(`ověřený záznam (${zavaznostZaznamu}/10)`); }

  // jen souvislosti: pomoc, rozbor, přehled, reportáž — bez následku víc, s následkem (reportáž z hranice „slyšíme výbuchy“) méně
  if (!naliehava.length && titulky.every((t) => JEN_SOUVISLOSTI.test(bez(t)))) skore -= nalezene.length ? 15 : 10;

  // 5. čerstvost: poslední zpráva, ne první — událost, ke které právě přibylo něco nového, je živá
  const posledni = Math.max(...casy.map((x) => new Date(x).getTime()).filter((x) => !Number.isNaN(x)), 0);
  const stariHodin = posledni ? (ted - posledni) / HODINA : 999;
  skore = Math.round(skore * koeficientCasu(stariHodin));

  const planaVyhruzka = stariHodin > VYHRUZKA_HODIN && !naliehava.length
    && jePlanaVyhruzka(vstup.map((z) => z.titulek), titulekZaznamu, nalezene.map((n) => n.duvod));
  const uroven: UrovenDulezitosti = planaVyhruzka ? "bezne" : skore >= KLICOVE ? "klicove" : skore >= DULEZITE ? "dulezite" : "bezne";
  return { skore, uroven, duvody: [...new Set(duvody)], ...(planaVyhruzka ? { staraVyhruzka: true } : {}) };
}
