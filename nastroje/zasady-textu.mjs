/**
 * Zásady textu — strojová část pravidel č. 0.5 a 0.6 v CLAUDE.md.
 *
 * Co se dá hlídat strojově, hlídá se tady: sankcionovaná média jako zdroj
 * (chyba) a hanlivé nálepky v textu (varování — rozhodne člověk, protože
 * slovo může stát v doslovné citaci úřadu). Zbytek pravidel je v pokynech
 * pro model (POKYNY_TEXTU) a v rukou toho, kdo záznam čte.
 */

/*
  Média na sankčním seznamu EU (nařízení Rady 833/2014, čl. 2f, ve znění
  pozdějších balíčků). Seznam se mění — při každém novém balíčku ho musí
  člověk porovnat s aktuálním zněním. Jsou tu jen domény, u kterých je
  zařazení jisté.
*/
const SANKCIONOVANE = [
  "rt.com", "russian.rt.com", "sputniknews.com", "sputnikglobe.com", "sputniknews.cz",
  "ria.ru", "iz.ru", "rg.ru", "1tv.ru", "vesti.ru", "smotrim.ru", "ntv.ru", "ren.tv",
  "tvzvezda.ru", "tsargrad.tv", "voiceofeurope.com", "orientalreview.org", "journal-neo.su", "katehon.com",
];

function hostitel(url) {
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ""); } catch { return null; }
}

/** Vede odkaz na médium ze sankčního seznamu EU? */
export function jeSankcionovane(url) {
  const h = hostitel(url);
  if (!h) return false;
  return SANKCIONOVANE.some((d) => h === d || h.endsWith(`.${d}`));
}

/*
  Hanlivé nálepky. Varování, ne chyba: stejné slovo může stát v doslovné
  citaci úřadu nebo v úředním označení („teroristická organizace“ podle
  rozhodnutí vlády). Člověk rozhodne, jestli je to citace s původcem.
*/
const NALEPKY = [
  "okupant", "orkové", "orky", "rusák", "rusáci", "banderovc", "fašist", "nacist", "zrádc", "kolaborant",
  "teroristé", "terorista", "zločinný režim", "putinovc", "dezolát", "šváb", "agent kremlu",
];

/** Najde hanlivé nálepky v textu (bez ohledu na velikost písmen). */
export function nalepkyVTextu(text) {
  const t = (text ?? "").toLowerCase();
  // Od začátku slova: „orky“ nesmí najít „ponorky“.
  return NALEPKY.filter((n) => new RegExp(`(^|[^\\p{L}])${n}`, "u").test(t));
}

/*
  Řeči bez skutku (rozhodnutí provozovatelky 24. 9. 2026): projev, výzva,
  varování nebo komentář politika či instituce (OSN, prezident, ministr…)
  není událost, dokud z něj neplyne konkrétní bezpečnostní následek,
  změna nebo rozhodnutí. Posuzuje se TITULEK: slovesa řeči bez slovesa
  činu. „Prezident vyhlásil nouzový stav“ projde (vyhlásil), „prezident
  varoval před hrozbou“ ne.
*/
const SLOVESA_RECI = [
  "řekl", "řekla", "uvedl", "uvedla", "prohlásil", "prohlásila", "připomněl", "připomněla", "vyzval", "vyzvala",
  "varoval", "varovala", "apeloval", "kritizoval", "míní", "tvrdí", "podle prezidenta", "podle premiéra", "podle ministra",
  "v projevu", "v rozhovoru", "na valném shromáždění", "v osn", "v komentáři", "označil", "zdůraznil", "vzkázal", "sdělil",
  "žádá", "žádal", "žádala", "vyzývá", "apeluje", "navrhuje", "chce, aby", "vzkazuje", "míní, že", "komentoval", "reagoval", "reaguje",
  "said", "says", "urged", "warned", "called on", "calls on", "calls for", "demands", "told", "stated", "in speech", "remarks", "slammed", "blasted", "criticized", "criticised", "reacts",
];
const SLOVESA_CINU = [
  "vyhlásil", "vyhlásila", "vyhlášen", "schválil", "schválila", "schválen", "rozhodl", "rozhodla", "rozhodnut", "zavedl", "zavedla", "zaveden",
  "nařídil", "nařídila", "uzavřel", "uzavřela", "uzavřen", "zakázal", "zakázala", "zakázán", "omezil", "omezila", "omezen", "nasadil", "nasazen",
  "zadržel", "zadržela", "zadržen", "zatkl", "zatčen", "obvinil", "obviněn", "odsoudil", "odsouzen", "vyhostil", "vyhoštěn", "sestřelil", "sestřelen",
  "vzlétl", "vzlétly", "útok", "útoku", "výbuch", "exploz", "sabotáž", "výpadek", "narušil", "narušen", "mobilizac", "evakuac", "podepsal", "ratifikoval",
  "zrušil", "přerušil", "pozastavil", "sankce", "vypověděl", "oznámil zavedení", "aktivoval", "spustil", "zahájil cvičení", "poslal vojáky", "vyslal",
  "declared", "approved", "ordered", "closed", "banned", "imposed", "deployed", "arrested", "detained", "charged", "expelled", "shot down", "scrambled",
  "attack", "explosion", "blast", "sabotage", "outage", "violated", "mobilis", "mobiliz", "evacuat", "signed", "ratified", "suspended", "sanction", "launched", "activated", "sent troops",
];
function normal(t) { return (t ?? "").toLowerCase().normalize("NFC"); }

/*
  Výjimka (25. 9. 2026): výrok vedení Ruska nebo Běloruska o sledovaných
  zemích není „jen projev“. Hrozby a rétorika o „ochraně krajanů“ vůči
  zemím NATO jsou signál, který čtenář má vidět (Putin o ruských menšinách
  v Pobaltí). Politici sledovaných zemí dál spadají pod pravidlo.
*/
const VEDENI_PROTIVNIKA = /putin|kreml|kremlin|lavrov|medvěděv|medvedev|peskov|lukašenk|lukashenk|šojgu|shoigu|zacharov|zakharova/;
const SLEDOVANE = /pobalt|baltic|eston|lotyš|latvi|litv|lithuan|polsk|poland|polish|finsk|finland|moldav|nato|evrop|europ|česk|czech|německ|german|rumun|romania|švédsk|sweden/;

/*
  Politické názory, spory a očerňování (16. 12. 2026, provozovatelka:
  „hlavní pravidlo očistit od politických šarvátek — chceme vědět, co, kde,
  jak, proč, a ne politické názory a souboje a očerňování“).

  Ve sloupci Signály stálo „Babiš: Ministerstvo vnitra kyberútok řeší
  dobře“, „Hayato Okamura: Nevím, jestli SPD nesabotuje přípravu na krize“,
  „Útoky zrychlí… Stát není připravený, varuje expert“ nebo „Česko nabízí
  Srbsku pomoc… Babiš i Pavel napsali stejná slova soucitu“. Pravidlo
  o projevech je nechytilo: nemají sloveso řeči, a „kyberútok“ v titulku
  vypadal jako skutek.

  Tři poznávací znamení:
  1. hodnocení, spor, stranická politika, gesto (slova níž),
  2. komentář nebo odhad „experta“ („říká expert“, „Expert ke kyberútokům:“),
  3. výrok ve tvaru „Jméno: …“ bez slovesa, které říká, co se stalo
     („Metnar: Systémy vnitra jsou plně obnoveny“ projde — „obnoveny“).
*/
const NAZOR = [
  // hodnocení, spor, očerňování
  "řeší dobře", "řeší špatně", "zvládl", "nezvládl", "selhal", "selhala", "selhání", "ostuda", "skandál", "lže", "lhal", "lhala",
  "pozdě?", "optimální", "není připraven", "nejsou připraven", "nepřipraven", "něco jiného", "tvrdí opak",
  "kritizuje", "kritizoval", "kritizovala", "kritika", "obviňuje", "očerň", "odstoupení", "rezignaci", "demisi", "nedůvěr", "hádk", "spor o", "přestřelk", "vysmál", "posmív",
  "důvodem odvolání", "důvod odvolání", // spor o to, proč byl kdo odvolán (22. 12. 2026); samo odvolání je rozhodnutí a projde
  "nesabotuje", "sabotuje přípravu", "spory mezi", "spor mezi", "nést odpovědnost", "nechce nést",
  // názorové rubriky (21. 12. 2026: „Pointa N: Je mimo mísu Babiš, nebo odvolaný šéf kyberúřadu?“)
  "pointa n", "komentář:", "glosa:", "názor:", "sloupek:",
  /*
    Stranická politika. Sněmovna, poslanci ani volby tu nejsou: „Poslanci
    schválili vojenské mise“ je rozhodnutí a „Rusko ovlivňovalo volby
    v Moldavsku“ hybridní útok — obojí čtenář vidět má.
  */
  "spd", "hnutí ano", "ods", "stan", "piráti", "pirátů", "top 09", "kdu-čsl", "stačilo!", "opozic", "předvoleb", "stranick",
  // gesta, soustrast, žebříčky
  "slova soucitu", "kondolenc", "soustrast", "nejvlivnější osobnost",
  // anglicky
  "slammed", "blasted", "criticised", "criticized", "opposition", "lawmaker", "op-ed",
];
/* Krátká a stranická slova jen jako celé slovo: „ods“ nesmí najít „odstavil“, „stan“ „stanice“. */
const NAZOR_VZOR = new RegExp(`(^|[^\\p{L}0-9])(${NAZOR.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "u");
const CELA_SLOVA = new Set(["spd", "ods", "stan", "lže"]);
const KOMENTAR_EXPERTA = /(říká|varuje|tvrdí|míní|soudí|odhaduje|says|warns)\s+(\p{L}+\s+){0,3}(expert|expertka|analytik|analytička|odborník|odbornice|politolog|novinář|novinářka|komentátor)|^(expert|expertka|analytik|odborník|politolog)\p{L}*\b/u;
/* „Expertka analyzuje kyberútok…“ — komentátor jako podmět, a nic o tom, co se stalo (16. 12. 2026). */
const KOMENTATOR = /(^|[^\p{L}])(expert|expertka|experti|expertky|analytik|analytička|analytici|politolog|politoložka|politologové|komentátor|komentátorka|novinář|novinářka)([^\p{L}]|$)/u;
/* „Jméno: výrok“ — jedno až tři slova s velkým písmenem a malými za ním, pak dvojtečka. Rubriky velkými písmeny (PŘEHLEDNĚ:, BBC:) ne. */
const VYROK = /^(\p{Lu}\p{Ll}+(\s+\p{Lu}\p{Ll}+){0,2}):\s/u;
const RUBRIKY = /^(online|živě|zive|video|foto|přehled|aktuálně|reportáž)|today|news|live/u;
/* Země a oblasti před dvojtečkou jsou místo, ne mluvčí („Russia: What really happened…“, „Serbia: residents return“). */
const MISTA = /^(rusk|russia|srbsk|serbia|ukraj|ukrain|polsk|poland|evrop|europe|česk|czech|nato|němec|german|franc|britá|brita|lithua|litv|latvi|lotyš|eston|finsk|finland|moldav|rumun|romania|sloven|slovak|maďar|hungar|rakous|austria|bělorus|belarus|pobalt|baltic|kaliningrad|izrael|israel|írán|iran|čína|china|usa|spojené státy|amerik)/u;
const KOMENTATOR_ROZBOR = /(expert|expertka|experti|expertky|analytik|analytička|analytici|politolog|komentátor|novinář)\p{L}*\s+(\p{L}+\s+)?(rozebír|analyz|hodnot|vysvětl|komentuj|radí|odhaduj)/u;
/* Co se stalo nebo jak to je teď — tyhle výroky jsou zpráva, ne názor. */
const STAV = ["obnoven", "zprovozn", "funguj", "nefunguj", "nesouvis", "souvisí", "zasáhl", "zadržel", "zadržen", "evakuov", "uzavřel", "uzavřen", "vyhlásil", "nařídil", "zemřel", "zraněn", "mrtv", "hoří", "explod", "vybuchl", "sestřel", "narušil"];

/*
  Výpověď o sobě („Negativní zpětnou vazbu mi osobně nikdo nedal, říká odvolaný
  šéf NÚKIB“, 22. 12. 2026): kdo mluví v první osobě o své roli, nepřináší nic,
  co se stalo. Svědectví z místa („slyšeli jsme výbuch, říká obyvatel“) projde.
*/
const O_SOBE = /(^|[^\p{L}])(mi|mě|mně|jsem|můj|moje|mého)(?=[^\p{L}]).*,\s*(říká|řekl|řekla|tvrdí|uvedl|uvedla|prohlásil|prohlásila|míní)(?=[^\p{L}])/u;

/*
  Fakt a za ním výrok politika v uvozovkách („Vláda odvolala šéfa NÚKIB. ‚Úřad
  měl být mnohem aktivnější,‘ tvrdí Babiš po kyberútoku“, 22. 12. 2026).
  Jako samostatná zpráva projde — fakt v ní je. Pod záznamem, který ten fakt
  už nese, by z ní zbyl jen spor, proto se tam nevypisuje (radky.ts).
  Výrok o tom, co se stalo („‚Systémy jsou obnoveny,‘ řekl Metnar“), projde.
*/
const CITACE_A_KDO = /[„“"‚‘'][^„“"‚‘']{8,}[“”"‘’',.!?]+\s*(tvrdí|říká|řekl|řekla|uvedl|uvedla|prohlásil|prohlásila|míní|napsal|napsala|vzkázal|vzkázala)\s+\p{Lu}/u;
export function jeVyrokSCitaci(titulek) {
  const puvodni = String(titulek ?? "").normalize("NFC");
  const m = puvodni.match(CITACE_A_KDO);
  if (!m) return false;
  const citace = normal(m[0]);
  return !STAV.some((x) => citace.includes(x)) && !SLOVESA_CINU.some((x) => citace.includes(x));
}

/*
  Kdo za tím stojí, bez protistrany (23. 12. 2026). „Za výbuchy stojí ruská
  GRU“ jako věta pod řádkem „příčina se vyšetřuje“ zní jako hotová věc. Komu
  se útok připisuje, kdo to říká a co na to druhá strana, má říct záznam,
  kde je místo na obě. Platí pro kterýkoli stát. Stejně tak nálepka o člověku.
*/
const STAT_V_TITULKU = "(?<!\\p{L})(rusk|rus(?:i|ové|ům|ů|y)(?!\\p{L})|moskv|kreml|gru(?!\\p{L})|fsb(?!\\p{L})|čín|běloru|írán|ukrajin|americk|usa(?!\\p{L})|izrael)";
/* Stát jako ten, kdo to udělal: „nařídila Moskva“, „provedla ruská GRU“. „Provedla razii v ruském středisku“ ne. */
const STAT_JAKO_PACHATEL = "(?<!\\p{L})(?:(?:rusko|rusi|rusové|moskva|kreml|gru|fsb|čína|číňané|írán|íránci|bělorusko|ukrajina|ukrajinci|usa|izrael)(?!\\p{L})|(?:rus|čín|bělorus|ukrajin|íráns|americ|izrael)\\p{L}* (?:gru|fsb|tajn|zpravodaj|rozvěd|agent|voják|hacker|služb|drony|letadl))";
const SLOVESO_UTOKU = "(?:provedl|naplánoval|zosnoval|spáchal|zorganizoval|nařídil|vyslal|objednal|poslal)\\p{L}*";
const OBVINENI_STATU = new RegExp([
  /* „Rusko stojí za výbuchy“, „za výbuchy stojí (byly, jsou) … GRU“ — v obou pořadích */
  `(stoj[ií]|stál[aoiy]?|byl[aoiy]?|jsou|je|vid[ií]\\p{L}*) za [^,]{0,60}${STAT_V_TITULKU}`,
  `${STAT_V_TITULKU}\\p{L}*[^,]{0,40}(stoj[ií]|stál[aoiy]?) za`,
  `(?<!\\p{L})za [^,]{3,60} (stoj[ií]|stál[aoiy]?|byl[aoiy]?|jsou|je|vid[ií]\\p{L}*) [^,]{0,60}${STAT_V_TITULKU}`,
  `(vin[ií]|obviňuj|obvinil|ukazuj\\p{L}* na|připisuj|podezřív|podezír|podozriev)\\p{L}* [^,]{0,30}${STAT_V_TITULKU}`,
  `na svědomí [^,]{0,30}${STAT_V_TITULKU}|${STAT_V_TITULKU}\\p{L}*[^,]{0,30} na svědomí`,
  `${SLOVESO_UTOKU} ${STAT_JAKO_PACHATEL}`,
  `stop[ay] (vede|vedou|míří|směřuj\\p{L}*) (do|k|ke|na) ${STAT_V_TITULKU}`,
  /* tajné služby a jejich „sabotáže“ jako jméno státu s činností */
  `(?<!\\p{L})(rusk|čínsk|bělorusk|ukrajinsk|americk|íránsk|izraelsk)\\p{L}* (gru(?!\\p{L})|fsb(?!\\p{L})|tajn|zpravodajsk|rozvěd|vojensk\\p{L}* rozvěd|agent|špion|sabot)`,
  `(na příkaz|na pokyn|na rozkaz|objednávk\\p{L}*|z pokynu) [^,]{0,20}${STAT_V_TITULKU}`,
].join("|"), "iu");
/* Popření bez obvinění nedává smysl („Důrazně to odmítáme. Rusko na výbuchu podíl nemělo“): obojí je v záznamu vedle sebe. */
const POPRENI_STATU = new RegExp(`^(?=.*${STAT_V_TITULKU})(?=.*(útok|výbuch|exploz|sabot|žhář|obvin|podíl|zapojen)).*(odmít|popír|popřel|nemá nic společného|podíl\\p{L}*[^,]{0,25}(neměl|nemá)|nestojí za|nestál)`, "iu");
/* Rozhodnutí soudu nebo vlády o člověku je věc, která se stala: „Česko vyhostilo dva ruské agenty“. */
const URADNI_KROK = /(vyhost|vypov[íě]|odsoud|odsouz|soud\p{L}* poslal)\p{L}* [^,]{0,25}(?<!\p{L})(rusk|čínsk|bělorusk|ukrajinsk|americk|íránsk|izraelsk)\p{L}* (agent|špion|diplomat|zpravodaj)/iu;
const NALEPKA_O_CLOVEKU = /(^|[^\p{L}])(fanati|šílen(ec|ce|ci)|blázn|maniak|zrůd|psychopat)/iu;

/** Titulek připisuje útok státu nebo nálepkuje člověka: do věty pod řádkem nepatří, do záznamu s oběma stranami ano. */
export function jePripsaniNeboNalepka(titulek) {
  const t = String(titulek ?? "").normalize("NFC");
  return (OBVINENI_STATU.test(t) && !URADNI_KROK.test(t)) || POPRENI_STATU.test(t) || NALEPKA_O_CLOVEKU.test(t);
}

/** Předpověď („Kyberútoků bude rychle přibývat, varuje NÚKIB“) není nic, co by se s událostí stalo; pod řádek nepatří (23. 12. 2026). */
export const jePredpoved = (titulek) => /(^|[^\p{L}])(bude|budou|can|could|will|may) (\p{L}+ ){0,2}(přibýv|pokračov|růst|sílit|opakovat|příst|increase|continue|grow)/iu.test(String(titulek ?? ""));

/** Titulek je politický názor, spor, hodnocení nebo komentář — ne to, co se stalo. */
export function jePolitickyNazor(titulek) {
  const t = normal(titulek);
  if (!t) return false;
  if (VEDENI_PROTIVNIKA.test(t) && SLEDOVANE.test(t)) return false;
  const m = t.match(NAZOR_VZOR);
  if (m && (!CELA_SLOVA.has(m[2]) || new RegExp(`(^|[^\\p{L}])${m[2]}([^\\p{L}]|$)`, "u").test(t))) return true;
  if (KOMENTAR_EXPERTA.test(t)) return true;
  if (O_SOBE.test(t) && !STAV.some((x) => t.includes(x))) return true;
  if (KOMENTATOR.test(t) && !STAV.some((s) => t.includes(s))) return true;
  /* „Experti rozebírají útok na vnitro“: komentátor, který rozebírá, je komentář, i když titulek jinde zmíní stav („obnovením služeb“). */
  if (KOMENTATOR_ROZBOR.test(t)) return true;
  /*
    Výrok „Jméno: …“ je názor, jen když za dvojtečkou není nic o tom, co se
    stalo. „Burnham: Rusové stojí za útokem na britskou energetiku“ (kdo za
    tím je) a „Klučka: Kyberútok přišel přes aplikaci odborů“ (jak) projdou;
    „Zůna: Nová technika je odolná“ ne.
  */
  const v = String(titulek ?? "").trim().match(VYROK);
  if (v && !RUBRIKY.test(normal(v[1])) && !MISTA.test(normal(v[1]))) {
    const zbytek = t.slice(v[0].length);
    if (!STAV.some((s) => zbytek.includes(s)) && !SLOVESA_CINU.some((s) => zbytek.includes(s))) return true;
  }
  return false;
}

/** Titulek je jen řeč (projev, výzva, varování, názor, spor) bez činu. */
export function jeJenProjev(titulek) {
  const t = normal(titulek);
  if (!t) return false;
  if (VEDENI_PROTIVNIKA.test(t) && SLEDOVANE.test(t)) return false;
  if (jePolitickyNazor(titulek)) return true;
  const rec = SLOVESA_RECI.some((s) => t.includes(s));
  if (!rec) return false;
  return !SLOVESA_CINU.some((s) => t.includes(s));
}

/*
  Pracovní poznámky ověřovatele (23. 12. 2026). V „Co zatím není známo“ stálo
  u čtyřiceti záznamů „původní odkaz kandidáta jsem neotevřel“ nebo „vrátil
  HTTP 403“. To je zápisník, ne informace: čtenáři nepomůže a záznam shodí.
  Do textu pro čtenáře smí jen to, co z poznámky plyne — že údaje jsou
  z médií, která úřad citují. V datech poznámka zůstává, kvůli kontrole.
*/
const PRACOVNI = /neotevřel|(nepodařilo|nešlo) (se )?(ho |ji |je )?(otevřít|načíst|přečíst)|nejde (otevřít|načíst)|HTTP \d{3}|odkaz\p{L}* kandidáta|\(kandidát\)|ověřovatel|deduplikac|paywall|přímou adresu|doloženy přímým odkazem/iu;
const Z_MEDII = /(údaje jsou|informace je převzat\p{L}*|vše je) z [^;.]{0,60}(redakc|médi|cituj)|údaje jsou z Novin/iu;
const Z_MEDII_VETA = (t) => (/úřady citují|citujících úřed/i.test(t) ? "Údaje jsou z médií, která citují úřady." : "Údaje jsou z médií, ne přímo od úřadů.");

/** Je v poznámce řeč o tom, jak se zdroj (ne)podařilo otevřít? Hlídá i kontrola dat. */
export function jePracovniPoznamka(text) {
  return PRACOVNI.test(String(text ?? ""));
}

/** „Co zatím není známo“ bez pracovních poznámek; prázdné, když nic jiného neneslo. */
export function bezPracovnichPoznamek(neznameho) {
  const ven = [];
  for (const puvodni of neznameho ?? []) {
    if (!jePracovniPoznamka(puvodni)) { ven.push(puvodni); continue; }
    if (Z_MEDII.test(puvodni)) { ven.push(Z_MEDII_VETA(puvodni)); continue; }
    const text = puvodni
      .replace(/ \(kandidát\)/g, "").replace(/ na otevřené stránce/g, "")
      .split(/;\s+/).map((c) => c.replace(/,\s+[^,]*neotevřel[^,.;]*/g, ""))
      .filter((c) => c.trim() && !jePracovniPoznamka(c)).join("; ").trim().replace(/[.;,]*$/, "");
    if (text) ven.push(`${text}.`);
  }
  return [...new Set(ven)];
}

/** Pokyny pro model — přidávají se ke každému zadání, které píše text pro čtenáře. */
export const POKYNY_TEXTU = [
  "Zásady textu (závazné): Shrnuj jen to, co zpráva opravdu říká, vlastními slovy a zkráceně.",
  "Nepřidávej žádné nové tvrzení, závěr, motiv, příčinu, souvislost ani číslo, které ve zprávě není.",
  "Nezesiluj: „podezřelý“ zůstane podezřelý, „údajně“ a „podle …“ zůstanou; obviněný není pachatel.",
  "Každé tvrzení přiřaď tomu, kdo ho řekl. Tvrzení strany sporu nebo konfliktu označ jako její tvrzení.",
  "Piš věcně a s úctou ke všem stranám: žádné nadávky, hanlivé přezdívky ani nálepky o státech, národech, skupinách či lidech.",
  "Neuváděj jména soukromých osob, polohu ani pohyb jednotek, podrobnosti vyšetřování nad rámec oznámení úřadu, ani návody.",
  "Titulek nesmí být silnější než text zprávy.",
  "Projev, výzva, varování nebo komentář politika či instituce (OSN, prezident, ministr) není událost; zapisuje se jen konkrétní bezpečnostní následek, změna nebo rozhodnutí.",
].join(" ");

/*
  Zpráva, která není dnešní událost (27. 12. 2026).

  Na úvodu stálo „Stíhačky se chystaly sestřelit letadlo“ s dnešním datem;
  článek vyprávěl únos z roku 1970. Provozovatelka: takové věci se nesmějí
  dostat do výběru a plašit lidi. Datum vydání o stáří UDÁLOSTI nic neříká,
  proto se čte text:
  - „minulost“: vyprávění začíná starým letopočtem, titulek ho nese, nebo jde
    o díl historické série,
  - „souhrn-dne“: „pět věcí, které dnes stojí za to vědět“. Mísí pět zpráv,
    takže k němu nepatří žádná jedna země ani naléhavost.
  „Největší útok od roku 1945“ nebo „letadlo z roku 1970“ je dnešní zpráva se
  srovnáním; letopočet po od/since/seit/z se proto nepočítá.
*/
/* Dvacet let: Vrbětice 2014 nebo Krym 2014 se u soudu řeší dodnes a nová zpráva o nich sem patří. */
const LET_ZPET = 20;
/** Číslo je letopočet, jen když to okolí říká: „1762. den“ války ani „2000 mužů“ rok není. */
const PRED_ROKEM = /(?:^|[(–—-]\s*|(?:^|[^\p{L}])(?:roce|roku|r\.|rok|v|in|w|im|en|jahre?|ledna|února|března|dubna|května|června|července|srpna|září|října|listopadu|prosince|january|february|march|april|may|june|july|august|september|october|november|december|stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia)\s+)$/iu;
const PO_ROCE = /^(?:\s+(?:roku|rokiem)(?!\p{L})|\))/u;
const SROVNANI = /(?:\b(?:od|since|seit|depuis|ab|from|z|ze|po|narozen\p{L}*|born|geboren|ur\.|nar\.|vyroben\p{L}*|built)\s+(?:(?:roku|roce|r\.|the|early|late|konce|začátku|dem|jahr|lat)\s+)*)$/iu;
const SERIE = /(?:díl(?:u|em)?|část|pokračování)\s+(?:\p{L}+\s+)?(?:série|seriálu)|sérii?\s+věnovan|historick(?:ý|ého|ém)\s+seriál|z\s+historie\s+(?:únos|letectv|kriminal)|\b(?:this day|today) in history|dnes je tomu\s+\d+\s+let|kalendárium|kartka z kalendarza/iu;
const SOUHRN = /\b(?:pět|5|deset|10|tři|3)\s+věcí,?\s+které\b|(?:pięć|5)\s+rzeczy,?\s+które\s+warto|co\s+(?:jeszcze\s+)?warto\s+(?:dziś\s+)?wiedzieć|\b(?:five|5|three|3|ten|10)\s+things\s+(?:you\s+need\s+)?to\s+know|\bmorning\s+(?:briefing|brief)\b|\bdie\s+wichtigsten\s+nachrichten\b|\bpřehled\s+(?:dne|nejdůležitějších\s+událostí)|\bco\s+byste\s+(?:dnes|ráno)\s+neměli\s+přehlédnout/iu;
const SOUHRN_ADRESA = /piec-rzeczy-ktore-warto|things-to-know|morning-briefing/;

/** Staré letopočty v textu bez srovnání „od roku 1945“: [pozice, rok]. */
function stareRoky(text, letos) {
  return [...text.matchAll(/(?<![\d.,-])(1[5-9]\d\d|20\d\d)(?![\d%]|[.,]\d)/g)]
    .filter((m) => Number(m[1]) <= letos - LET_ZPET && !SROVNANI.test(text.slice(Math.max(0, m.index - 30), m.index))
      && !/^\.\s*(?:den|dní|day)/iu.test(text.slice(m.index + 4))
      && (PRED_ROKEM.test(text.slice(0, m.index)) || PO_ROCE.test(text.slice(m.index + 4))));
}

/** @returns {"minulost" | "souhrn-dne" | null} */
export function neniDnesniUdalost(k) {
  const titulek = `${k?.titulek ?? ""}`, puvodni = `${k?.titulekPuvodni ?? ""}`, shrnuti = `${k?.shrnuti ?? ""}`;
  const vse = `${titulek} . ${puvodni} . ${shrnuti}`;
  if (SOUHRN.test(vse) || SOUHRN_ADRESA.test(k?.zdroj?.url ?? "")) return "souhrn-dne";
  if (SERIE.test(vse)) return "minulost";
  const letos = new Date(k?.publikovano ?? k?.zachyceno ?? Date.now()).getUTCFullYear();
  const novy = (t) => new RegExp(`\\b(?:${letos}|${letos - 1}|${letos + 1})\\b`).test(t);
  if (novy(vse)) return null;
  if (stareRoky(titulek, letos).length || stareRoky(puvodni, letos).length) return "minulost";
  /* Vyprávění otevírá starý rok: „V první polovině roku 1970 se…“, „In 1968, …“. */
  if (stareRoky(shrnuti.slice(0, 60), letos).some((m) => /^\W*(?:v|ve|in|on|w|we|im|am|en|dne|psal|byl|bylo|úterý|\d)/iu.test(shrnuti) && m.index < 45)) return "minulost";
  /* Titulek mlčí, článek ne: „Úterý 5. května 1970. V 7.45 hodin…“ a žádný letošní rok. */
  const clanek = `${k?.vyrez?.text ?? ""}`;
  if (!novy(clanek) && [...clanek.matchAll(/\d{1,2}\.\s?(?:\p{L}{4,}|\d{1,2}\.)\s?(1[5-9]\d\d|20\d\d)/gu)].filter((m) => Number(m[1]) <= letos - LET_ZPET && !/(?:od|do|narozen\p{L}*|\*|nar\.|ze?|po)\s+$/iu.test(clanek.slice(Math.max(0, m.index - 14), m.index))).length) return "minulost";
  return null;
}
