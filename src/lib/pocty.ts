/*
  Kolik a čeho je v titulku (23. 12. 2026).

  Podle toho se pozná táž událost v různých jazycích („V Německu zadrželi
  dvojici“ a „Germany arrests 2 Latvian nationals“) a naopak dvě různé, které
  sdílejí jen slova („servery několika měst“ a útok na ministerstvo).

  Všechno běží nad textem bez diakritiky a malými písmeny. Číslovky jsou vypsané
  celé: začátek slova nestačí, „dvanáct“ i „dvacet“ začínají jako „dva“
  a „šestnáctiletý“ jako „šest“.
*/
export const bezDiakritiky = (s: string): string => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const HROMADNE_CISLOVKY = new Map(Object.entries({
  2: "dvojice dvojici dvojicu dvojicou", 3: "trojice trojici trojicu trojicou", 4: "ctverice ctverici stvorica stvoricu", 5: "petice petici patica paticu", 6: "sestice sestici",
}).flatMap(([n, slova]) => slova.split(" ").map((s): [string, number] => [s, Number(n)])));
const CISLOVKY = new Map(Object.entries({
  2: "dva dve dvou dvema dvoch dvaja dvom two", 3: "tri trem tremi troch traja trom three", 4: "ctyri ctyr ctyrem ctyrmi styri styroch styria four",
  5: "pet peti pat piati piatich five", 6: "sest sesti siesti siestich six", 7: "sedm sedmi sedem siedmi siedmich seven", 8: "osm osmi osem osmich eight",
  9: "devet deviti devat deviati nine", 10: "deset deseti desat desiati ten", 11: "jedenact jedenacti jedenast eleven", 12: "dvanact dvanacti dvanast twelve",
  13: "trinact trinacti trinast thirteen", 14: "ctrnact ctrnacti strnast fourteen", 15: "patnact patnacti patnast fifteen", 16: "sestnact sestnacti sestnast sixteen",
  17: "sedmnact sedmnacti sedemnast seventeen", 18: "osmnact osmnacti osemnast eighteen", 19: "devatenact devatenacti devatnast nineteen", 20: "dvacet dvaceti dvadsat twenty", 30: "tricet triceti tridsat thirty",
}).flatMap(([n, slova]) => slova.split(" ").map((s): [string, number] => [s, Number(n)])));

const cislo = (slovo: string | undefined): number | null => {
  if (!slovo) return null;
  if (/^\d{1,3}$/.test(slovo)) return Number(slovo) > 1 ? Number(slovo) : null;
  return HROMADNE_CISLOVKY.get(slovo) ?? CISLOVKY.get(slovo) ?? null;
};
/** „17-year-old“, „48 hodin“: číslo o čase nebo věku, ne o lidech. */
const O_CASE = /^(hodin|minut|dn[iyu]$|den$|dnech|tyd|mesic|let$|lety$|leta$|lete$|rok|rocn|hour|minute|day|week|month|year)/;
const CLOVEK = /^(muz|zen|lid|cizin|osob|obcan|obciansk|podezrel|podozriv|zadrzen|zadrzan|mladi|mladez|chlap|tinedz|teen|student|spion|agent|pachatel|national|citizen|men$|man$|women|people|suspect|person)/;
const VEC = /^(kilo|kg|tun|gram|litr|kus|balik|zbran|pistol|granat|dron|aut|voz|firm|bank|mest|budov|objekt|rozvod|sklad|weapon|gun|ton|car|site)/;
const ZADRZENI = /^(zadrzel|zadrzal|zatkl|arrest|detain)/;

/**
 * Kolik lidí titulek jmenuje: „tři muži“, „2 Latvian nationals“, „arrests four“,
 * „dvojici zadrželi“. „Útok na dvě rozvodny“ ani „muže (17 let)“ se nečítá.
 */
export function pocetLidi(titulek: string): number | null {
  const s = bezDiakritiky(titulek).split(/[^a-z0-9]+/).filter(Boolean);
  const n = s.map((w, i) => (O_CASE.test(s[i + 1] ?? "") ? null : cislo(w)));
  const prvni = (je: (i: number) => boolean) => { const i = n.findIndex((x, j) => x !== null && je(j)); return i < 0 ? null : n[i]; };
  return prvni((i) => HROMADNE_CISLOVKY.has(s[i]))
    ?? prvni((i) => ZADRZENI.test(s[i - 1] ?? "") && !VEC.test(s[i + 1] ?? ""))
    ?? prvni((i) => [1, 2, 3].some((d) => CLOVEK.test(s[i + d] ?? "")) && !VEC.test(s[i + 1] ?? ""));
}

const JEDNOTKY = /^(hodin|minut|sekund|dnech|dnu|tydn|mesic|roku|korun|milion|miliard|tisic|procent|kilom|metr|litr|eur|dolar|let)/;
/** Číslo a čeho: „70 vojak“. „3 000“ je tři tisíce, ne nuly. */
export const poctyVeci = (text: string): Set<string> => new Set(
  [...bezDiakritiky(text).replace(/(\d)[ \u00a0\u202f.](?=\d{3}(?!\d))/g, "$1").matchAll(/(?<![\d.,])(\d{2,7})\s+([a-z]{4,})/g)]
    .filter(([, n, co]) => !/^(19|20)\d\d$/.test(n) && !JEDNOTKY.test(co))
    .map(([, n, co]) => `${n} ${co.slice(0, 5)}`),
);

/*
  Předmět beze jména: „Kvůli kyberútokům odstavilo servery několik měst v ČR“
  (ČTK) a „Kyberútok ochromil několik českých měst“ (Novinky) sdílejí jen
  „několik měst“. U hromadného předmětu stačí, že je tentýž; a naopak, když ho
  záznam nemá, zpráva je o něčem jiném.
*/
const MNOHO = "(?:nekolik[a-z]*|niekolk[a-z]*|desit[a-z]*|desiat[a-z]*|stovk[a-z]*|vice|viac|viacer[a-z]*|dalsi[a-z]*|several|multiple|dozens of|many)";
/* Tvary po „několik“ a druhý pád množného čísla po „řada“: „rada města“ je zastupitelstvo, ne řada měst. */
const CEHO: [klic: string, tvary: string, rada: string][] = [
  ["mesta", "mest(?:a|o|e|u|ech|um|y|am|ach|ami)?|miest(?:a|ach|am|ami)?|cities|towns", "mest|miest"],
  ["obce", "obc(?:i|e|ich|im|iach|iam)|obec", "obci"],
  ["urady", "urad(?:u|y|ech|um|ov|och|om)|offices", "uradu|uradov"],
  ["skoly", "skol(?:y|ach|am)?|schools", "skol"],
  ["nemocnice", "nemocnic(?:e|ich|im|iach|iam)?|hospitals", "nemocnic"],
  ["banky", "bank(?:y|ach|am)?|banks", "bank"],
  ["firmy", "firem|firm(?:y|ach|am)|companies", "firem|firiem"],
];
const HROMADNY = CEHO.map(([klic, tvary, rada]) => ({ klic, vzor: new RegExp(`\\b${MNOHO}\\s+(?:[a-z]+\\s+){0,2}?(?:${tvary})\\b|\\brad[au]\\s+(?:[a-z]+ch\\s+)?(?:${rada})\\b`) }));
export const hromadnyPredmet = (text: string): string | null => { const t = bezDiakritiky(text); return HROMADNY.find((h) => h.vzor.test(t))?.klic ?? null; };

/*
  Jmenovaný druh cíle. „Kyberútok zasáhl radnici, lidé si nevyřídí řidičáky“
  sdílí s útokem na ministerstvo tři slova, a přesto je to jiná událost.
*/
const RESORTY: Record<string, string> = {
  zdravot: "zdravotnictví", obran: "obrany", zahranic: "zahraničí", financ: "financí", doprav: "dopravy", spravedln: "spravedlnosti", kultur: "kultury", zivotn: "životního prostředí", prumysl: "průmyslu", skolstv: "školství", zemedel: "zemědělství", mistni: "pro místní rozvoj",
  health: "zdravotnictví", defen: "obrany", foreign: "zahraničí", finance: "financí", transport: "dopravy", justice: "spravedlnosti",
};
const RESORT = Object.keys(RESORTY).join("|");
const MINISTERSTVO = new RegExp(`\\bminist[a-z]* (?:of )?(${RESORT})|\\b(${RESORT})[a-z]* ministry`, "g");
const CILE: [string, RegExp][] = [
  ["radnice", /\bradnic|\bcity hall|\btown hall/], ["kraj", /\bkrajsk[a-z]* urad/], ["nemocnice", /\bnemocnic|\bhospital/], ["banka", /\bbank(?:a|y|u|e|ou|am|ach|ami)?\b|\bsporiteln/],
  ["skola", /\bskol(?:a|y|u|e|ou|am|ach|ami)?\b|\buniverzit|\buniversit/], ["letiste", /\bletist|\bletisk|\bairport/], ["zeleznice", /\bzeleznic|\brailway/], ["energetika", /\belektrarn|\brozvodn|\bpower (?:plant|grid)/],
  ["vodarna", /\bvodarn/], ["posta", /\bceska posta|\bceske post|\bpostal/], ["pojistovna", /\bpojistovn/], ["knihovna", /\bknihovn/],
];
/** Druhy cílů, které text jmenuje; ministerstvo i s tím, které to je. */
export function cileTextu(text: string): Set<string> {
  const t = bezDiakritiky(text);
  return new Set([...CILE.filter(([, v]) => v.test(t)).map(([k]) => k), ...[...t.matchAll(MINISTERSTVO)].map((m) => `ministerstvo ${RESORTY[m[1] ?? m[2]]}`)]);
}
