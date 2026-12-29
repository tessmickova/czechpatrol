import { kdyZjisteno, type Zaznam } from "../agregace";
import { jeCesky } from "../jazyk";
import { jeJenProjev, jePredpoved, jePripsaniNeboNalepka, jeVyrokSCitaci } from "../../../nastroje/zasady-textu.mjs";
import { kmenyTitulku } from "../../../nastroje/podobna-udalost.mjs";
import type { OdchylkaKandidata } from "../odchylky";
import { jeDolozeno } from "../doklad";
import { naliehavaBezRedakci, naliehavaDo, naliehavostSkupiny, nazevNaliehave, type NaliehavostSkupiny } from "../naliehave";
import { jeSignal, jeVecnaVeta, pocetZdroju, seskupSignaly, seskupUdalosti, type SkupinaSignalu, type UdalostSignalu } from "../signaly";
import { nasledkyTitulku, dulezitostUdalosti, jeZasadniVyvoj, type Dulezitost, type ZaznamProDulezitost } from "../dulezitost";
import { KATEGORIE } from "../kategorie";
import { poctyVeci } from "../pocty";
import { JISTOTY, PASMA, UROVNE } from "../skala";
import { OKNO_TEMAT_DNI, temaZpravy, type Tema } from "../temata";
import type { Kandidat, Kategorie } from "../typy";
import { poradiRadku, tykaSeCeska, type Radek, type RadkyUdalosti, type VnorenaZprava } from "./radky-typy";

export * from "./radky-typy";

/*
  Řádky událostí pro úvod (22. 12. 2026 přesunuto z aktuality-sloupce.tsx).

  Pravidla se nezměnila, jen se oddělila od vzhledu: jedna událost = jeden
  řádek, navazující zprávy pod ní, naléhavé a důležité nahoře, vlajka je země
  události. Změnilo se rozdělení: místo tří sloupců vedle sebe jeden box
  s pohledy (docs/DASHBOARD.md) — nejdřív Česko, pak okolí.
*/
/* Nejvýš tři věty pod hlavní událostí — víc už by z ní udělalo seznam. */
const VNORENYCH = 3;


const bezZeme = (titulek: string, zeme: string | null) => {
  if (!zeme) return titulek;
  const z = `${zeme}:`;
  if (!titulek.toLowerCase().startsWith(z.toLowerCase())) return titulek;
  const zbytek = titulek.slice(z.length).trim();
  return zbytek ? zbytek.charAt(0).toUpperCase() + zbytek.slice(1) : titulek;
};

function zZaznamu(z: Zaznam, klic: string, kam: string, stitek: Radek["stitek"], pruh: string): Radek {
  const nepotvrzeny = stitek !== null && stitek !== "doloženo";
  return {
    klic, kam, ven: false, kodZeme: z.kodZeme, zeme: z.zeme, kdy: kdyZjisteno(z), stalo: z.datumUdalosti,
    titulek: bezZeme(z.kratkyTitulek || z.titulek, z.zeme), stitek, pruh,
    zavaznost: { nazev: UROVNE[z.zavaznost].nazev, trida: PASMA[UROVNE[z.zavaznost].pasmo].text },
    uroven: z.zavaznost,
    dopadCesko: z.kodZeme !== "CZ" && (Boolean(z.zasazeneZeme?.includes("CZ")) || z.dopadNaCr?.stav === "potvrzeny"),
    jistota: JISTOTY[z.jistota]?.nazev ?? null,
    kategorie: z.kategorie.map((k) => KATEGORIE[k as Kategorie]?.nazev ?? k),
    klice: z.kategorie,
    text: z.fakta[0] ?? z.neznameho[0] ?? null,
    textPopis: nepotvrzeny ? "Nepotvrzeno" : z.fakta[0] ? "Doloženo" : "Nepotvrzeno",
    zdroj: z.zdroje[0] ? { nazev: z.zdroje[0].nazev, url: z.zdroje[0].url } : null,
    /*
      Úvod nese u záznamu celý jen první a úřední zdroj (odlehci.ts), ostatní
      bez názvu a odkazu kvůli velikosti stránky. Počet se bere z délky,
      do seznamu jdou jen pojmenované; celý seznam je na stránce záznamu.
    */
    zdroje: z.zdroje.filter((s) => s.nazev && s.url && !s.url.startsWith("#")).map((s, i) => ({ klic: `${i}-${s.url}`, nazev: s.nazev, url: s.url, kdy: null, titulek: null })),
    pocetZdroju: z.zdroje.length,
  };
}

/**
 * Dvě redakce říkají totéž: stejný počet téhož („až 70 vojáků“, „70 vojáků“),
 * nebo aspoň tři společná slova a z kratšího titulku nejmíň půlka („Exploze
 * způsobily nejspíš drony“, „Za explozemi byly pravděpodobně drony“). Pod
 * událostí stojí jednou, druhá se počítá mezi další.
 */
function tatazVeta(a: string, b: string): boolean {
  const pa = poctyVeci(a), ka = kmenyTitulku(a) as Set<string>, kb = kmenyTitulku(b) as Set<string>;
  const spolecnych = [...ka].filter((x) => kb.has(x)).length;
  return [...poctyVeci(b)].some((x) => pa.has(x)) || (spolecnych >= 3 && spolecnych * 2 >= Math.min(ka.size, kb.size));
}

/** Kdy naléhavost skupiny skončila (ISO), nebo null. */
function konecNaliehavosti(polozky: Kandidat[]): string | null {
  const konce = polozky.map((p) => naliehavaDo(p)).filter((x): x is number => x !== null);
  return konce.length ? new Date(Math.max(...konce)).toISOString() : null;
}

/** Druh události česky pro zprávu, která česky nevyšla. Když ho neznáme, zůstane původní titulek. */
function popisCizi(titulek: string, druh: string | null): string | null {
  const co = druh ? nazevNaliehave(druh) : nasledkyTitulku(titulek)[0];
  return co ? `Zahraniční média píšou: ${co}` : null;
}

/** Skupina zachycených zpráv o téže události → jeden řádek. Stejné pro Signály i boxy témat. */
function zeSkupiny({ hlavni: k, polozky }: { hlavni: Kandidat; polozky: Kandidat[] }, ted: number): Radek {
  const naliehavost = naliehavostSkupiny(polozky, ted);
  const ceka = naliehavost ? null : naliehavaBezRedakci(polozky, ted);
  const druh = naliehavost?.druh ?? ceka?.druh ?? polozky.find((p) => p.naliehave)?.naliehave?.druh ?? null;
  return {
    klic: `k-${k.id}`, kam: k.zdroj.url, ven: true, kodZeme: k.kodZeme, zeme: k.zeme, kdy: k.publikovano ?? k.zachyceno, stalo: k.publikovano ?? k.zachyceno, titulek: k.titulek, stitek: naliehavost ? "naléhavé" : "zachyceno", pruh: "bg-tlum2",
    naliehave: druh ? nazevNaliehave(druh) : null, naliehavost, naliehaveSkoncilo: druh && !naliehavost && !ceka ? konecNaliehavosti(polozky) : null, naliehaveCeka: ceka ? { ma: ceka.ma, potreba: ceka.potreba } : null, cizojazycne: !jeCesky(k.titulek), popisCesky: jeCesky(k.titulek) || k.preklad ? null : popisCizi(k.titulek, druh), prelozeno: k.preklad ? { z: k.preklad.z, puvodni: k.titulekPuvodni } : null,
    zavaznost: null, jistota: null, kategorie: k.kategorie.map((c) => KATEGORIE[c as Kategorie]?.nazev ?? c), klice: k.kategorie, text: k.shrnuti || null, textPopis: "Zachyceno", zdroj: { nazev: k.zdroj.nazev, url: k.zdroj.url },
    zdroje: polozky.map((p) => ({ klic: p.id, nazev: p.zdroj.nazev, url: p.zdroj.url, kdy: p.publikovano ?? p.zachyceno, titulek: p.id === k.id ? null : p.titulek, odchylka: p.odchylka ?? null, prelozeno: Boolean(p.preklad) })),
    pocetZdroju: pocetZdroju(polozky),
    ...odchylkaRadku(k, polozky),
  };
}

/** Značka řádku a seznam odlišných zdrojů skupiny (podezřelé první). */
function odchylkaRadku(k: Kandidat, polozky: readonly Kandidat[]): Pick<Radek, "odchylka" | "odchylkyZdroju"> {
  const odlisne = polozky.filter((p) => p.odchylka).sort((a, b) => (a.odchylka!.uroven === "podezrele" ? 0 : 1) - (b.odchylka!.uroven === "podezrele" ? 0 : 1));
  if (!odlisne.length) return { odchylka: null, odchylkyZdroju: [] };
  const vlastni = Boolean(k.odchylka);
  return {
    odchylka: { uroven: vlastni ? k.odchylka!.uroven : odlisne[0].odchylka!.uroven, vlastni },
    odchylkyZdroju: odlisne.map((p) => ({ nazev: p.zdroj.nazev, odchylka: p.odchylka! })),
  };
}

/**
 * Navazující zprávy pod řádek: česky psané věcné jako věta, ostatní jen počtem.
 * Politické výroky, spory a komentáře se nevypisují ani nepočítají (16. 12. 2026,
 * provozovatelka: „co kde jak proč, ne politické názory a souboje a očerňování“).
 * Řádek nese čas poslední zprávy.
 */
function sVnorenymi(r: Radek, vsechny: readonly SkupinaSignalu<Kandidat>[], ted = Date.now(), hlavni: SkupinaSignalu<Kandidat> | null = null): Radek {
  const jenRec = (t: string) => jeJenProjev(t) || jeVyrokSCitaci(t);
  const skupiny = vsechny.filter((g) => g.polozky.some((p) => !jenRec(p.titulek)));
  if (!skupiny.length) return r;
  /*
    Zásadní vývoj nahoru (21. 12. 2026): pod výbuchem v Srbsku je 40 zpráv
    a mezi třemi viditelnými má být „Počet obětí stoupl na 20“, ne „EU pošle
    60 milionů“. Uvnitř obou skupin nejnovější první. Komu se útok připisuje,
    říká záznam, kde jsou obě strany (jePripsaniNeboNalepka, 23. 12. 2026).
  */
  const vety = skupiny
    .map((g) => g.polozky.find((p) => jeVecnaVeta(p.titulek) && !jenRec(p.titulek) && !jePripsaniNeboNalepka(p.titulek) && !jePredpoved(p.titulek)) ?? null)
    .filter((p): p is Kandidat => p !== null)
    .map((p) => {
      const kdy = p.publikovano ?? p.zachyceno;
      const zasadni = jeZasadniVyvoj(p.titulek);
      return { klic: `v-${p.id}`, titulek: p.titulek, url: p.zdroj.url, kdy, nazev: p.zdroj.nazev, zasadni, nove: zasadni && ted - new Date(kdy).getTime() <= DEN };
    })
    .sort((a, b) => Number(b.zasadni) - Number(a.zasadni) || (b.kdy ?? "").localeCompare(a.kdy ?? ""))
    .filter((v, i, vse) => !vse.slice(0, i).some((x) => tatazVeta(x.titulek, v.titulek)));
  const posledni = new Date(Math.max(...skupiny.map((g) => new Date(g.polozky[0].publikovano ?? g.polozky[0].zachyceno).getTime()))).toISOString();
  return {
    ...r,
    /* Zachycená zpráva: o téže události píšou i redakce pod ní („píší 2 redakce“, ne „jedna“). U záznamu platí počet jeho zdrojů. */
    ...(hlavni ? { pocetZdroju: pocetZdroju([...hlavni.polozky, ...skupiny.flatMap((g) => g.polozky)]) } : {}),
    kdy: r.kdy && r.kdy > posledni ? r.kdy : posledni,
    vnorene: vety.slice(0, VNORENYCH),
    vnorenychDalsich: skupiny.length - Math.min(vety.length, VNORENYCH),
  };
}

/*
  Pořadí podle důležitosti (13. 12. a 21. 12. 2026, provozovatelka: „primárně
  co nejdůležitější info“; „důležité zprávy zapadly, protože je přehlušily
  méně důležité, byť k tématu nebo s klíčovým slovem“). Patra:
  1. naléhavé (lhůta běží),
  2. klíčové a 3. důležité podle src/lib/dulezitost.ts — co se stalo, jak
     blízko, zda se to týká Česka, kolik redakcí, jak čerstvé,
  4. ostatní.
  V patře nejnovější nahoře: čtenář se orientuje časem, důležitost rozhodla
  o patře. Klíčové a naléhavé jsou vidět vždy, i když jich je víc než osm.
*/
function seradPodleDulezitosti(radky: readonly Radek[]): Radek[] {
  return [...radky].sort((a, b) => poradiRadku(a) - poradiRadku(b) || (b.kdy ?? "").localeCompare(a.kdy ?? ""));
}

/** Číslo závažnosti záznamu 1–10 (stejná tabulka jako rozhlas a detail). */
const Z_DESETI: Record<string, number> = { G1: 1, G2: 2, G3: 3, Y1: 4, Y2: 5, Y3: 6, YO: 6, O1: 7, O2: 8, O3: 8, R1: 9, R2: 9, R3: 10 };
const proDulezitost = (z: Zaznam): ZaznamProDulezitost => ({
  titulek: z.titulek, kratkyTitulek: z.kratkyTitulek, kodZeme: z.kodZeme, zavaznost: Z_DESETI[z.zavaznost] ?? 1,
  aktualizovano: z.aktualizovano, datumZjisteni: kdyZjisteno(z), zdroje: z.zdroje.filter((s) => s.nazev),
});

/** Důležitost řádku události (záznam s navazujícími zprávami, nebo skupina zpráv). */
function dulezitostRadku(u: UdalostSignalu<Kandidat, Zaznam>, ted: number): Dulezitost {
  const zpravy = [...(u.hlavni ? [u.hlavni] : []), ...u.vnorene].flatMap((g) => g.polozky).filter((p) => !jeJenProjev(p.titulek));
  return dulezitostUdalosti(zpravy, ted, { zaznam: u.zaznam ? proDulezitost(u.zaznam) : null });
}

/** Kdy se záznamu naposledy něco stalo (zjištění nebo aktualizace). */
const posledniAktivita = (z: Zaznam) => Math.max(new Date(kdyZjisteno(z)).getTime() || 0, new Date(z.aktualizovano ?? "").getTime() || 0);


const DEN = 86_400_000;

/**
 * Záznam je v boxu „důležitý“, když má závažnost Vysoká nebo Vážná a je
 * z posledních 7 dní; jen z médií navíc s aspoň dvěma zdroji (stejná
 * hranice dvou redakcí jako u naléhavých zpráv ze sběru).
 */
function dulezitostZaznamu(z: Zaznam, kdy: string | null, ted: number): NaliehavostSkupiny | null {
  const pasmo = UROVNE[z.zavaznost]?.pasmo;
  if ((pasmo !== "oranzova" && pasmo !== "cervena") || !kdy) return null;
  if (z.overeni === "neovereno" && z.zdroje.length < 2) return null;
  const t = new Date(kdy).getTime();
  if (ted - t > 7 * DEN) return null;
  return { druh: "zaznam", stupen: pasmo === "cervena" ? 1 : 2, platiDo: new Date(t + 7 * DEN).toISOString() };
}

/**
 * Řádky boxu: záznamy (doložené i jen z médií) za OKNO_TEMAT_DNI, nepotvrzené
 * záznamy a skupiny zachycených zpráv. Důležité nahoře podle data, pod
 * nimi ostatní podle data — stejně jako ve Signálech.
 */
function radkyTematu(tema: Tema, zaznamy: Zaznam[], nepotvrzene: Zaznam[], zachycene: Kandidat[], ted: number): Radek[] {
  const vOkne = (z: Zaznam) => ted - new Date(kdyZjisteno(z)).getTime() <= OKNO_TEMAT_DNI * DEN;
  const zazTematu = zaznamy.filter((z) => temaZpravy(z) === tema && vOkne(z));
  /* Navazující zprávy pod záznam nebo pod hlavní zprávu události — stejně jako ve Signálech (13. 12. 2026). */
  const udalosti = seskupUdalosti(seskupSignaly(zachycene.filter((k) => temaZpravy(k) === tema)), zazTematu);
  const kZaznamu = new Map(udalosti.filter((u) => u.zaznam).map((u) => [u.zaznam!.id, u.vnorene]));
  const zaz = zazTematu.map((z) => {
    const dolozeno = jeDolozeno(z);
    const r = zZaznamu(z, `${tema}-${z.slug}`, `/incident/${z.slug}/`, dolozeno ? "doloženo" : "jen média", dolozeno ? PASMA[UROVNE[z.zavaznost].pasmo].tecka : "bg-jantar");
    const vnorene = kZaznamu.get(z.id) ?? [];
    return { ...sVnorenymi({ ...r, naliehavost: dulezitostZaznamu(z, r.kdy, ted) }, vnorene, ted), dulezitost: dulezitostRadku({ zaznam: z, hlavni: null, vnorene }, ted) };
  });
  const nep = nepotvrzene.filter((z) => temaZpravy(z) === tema && vOkne(z)).map((z) => ({ ...zZaznamu(z, `${tema}-n-${z.id}`, `/nepotvrzeno/${z.id}/`, "nepotvrzeno", "bg-jantar"), dulezitost: dulezitostUdalosti([], ted, { zaznam: proDulezitost(z) }) }));
  const kand = udalosti.filter((u) => !u.zaznam && u.hlavni).map((u) => ({ ...sVnorenymi(zeSkupiny(u.hlavni!, ted), u.vnorene, ted, u.hlavni), dulezitost: dulezitostRadku(u, ted) }));
  return seradPodleDulezitosti([...zaz, ...nep, ...kand.filter(neniVyrok)]);
}


/*
  Výrok politika není událost, ani když ho síto kdysi označilo jako naléhavý
  (22. 12. 2026: rozhovor, ve kterém padlo „uzavřít hranice“, visel mezi zprávami
  z Česka jedenáct dní po lhůtě). Dokud lhůta běží, zůstává — jde o bezpečnost.
  Stejně tak běžná zpráva, která jen připisuje útok státu (rozbory, komentáře):
  to patří do záznamu s oběma stranami. Důležitá zůstane, je to nová věc.
*/
function neniVyrok(r: Radek): boolean {
  if (r.naliehavost) return true;
  return !jeJenProjev(r.titulek) && !(r.dulezitost?.uroven === "bezne" && jePripsaniNeboNalepka(r.titulek));
}

/** Všechny řádky úvodu z dat. Čas přichází zvenku (useZiveHodiny). */
export function radkyUdalostiUvodu({ zaznamy, nepotvrzene = [], kandidati = [], temata = [], ted }: { zaznamy: Zaznam[]; nepotvrzene?: Zaznam[]; kandidati?: Kandidat[]; temata?: Kandidat[]; ted: number }): RadkyUdalosti {
  /*
    Hranice NATO a moře mají od 20. 11. 2026 vlastní boxy vlevo; ve Signálech
    by tatáž zpráva stála vedle sebe dvakrát, jednou „důležitá“ a jednou
    „naléhavá“. Signály proto ukazují ostatní dění.
  */
  const vTematu = (z: Zaznam) => temaZpravy(z) !== null && ted - new Date(kdyZjisteno(z)).getTime() <= OKNO_TEMAT_DNI * DEN;
  const skupiny = seskupSignaly(kandidati.filter((k) => temaZpravy(k) === null));
  /*
    Události (13. 12. 2026): zprávy, které navazují na zveřejněný záznam
    z posledních 14 dní, jsou pod ním; ostatní zprávy o téže události pod
    její hlavní zprávou. Záznam se tu ukáže, jen když k němu přibyl signál.
  */
  const kPripojeni = zaznamy.filter((z) => !vTematu(z) && ted - posledniAktivita(z) <= 14 * DEN);
  /*
    Do sloupce patří událost, ve které je signál (česky psaná zpráva o útoku
    mimo válečnou frontu), A NOVĚ i událost, která je aspoň „důležitá“, i když
    o ní česky zatím nikdo nepsal (21. 12. 2026: rumunské drony nad lodí nebo
    polské zatčení sabotérů nesmí čekat, až je přeloží česká redakce).
    Politické výroky a válečné dění uvnitř Ukrajiny a Ruska ne.
  */
  const vecna = (u: UdalostSignalu<Kandidat, Zaznam>) => [...(u.hlavni ? [u.hlavni] : []), ...u.vnorene].some((g) => g.polozky.some((p) => !jeJenProjev(p.titulek) && !["RU", "UA", "BY"].includes(p.kodZeme ?? "")));
  const udalosti = seskupUdalosti(skupiny, kPripojeni)
    .map((u) => ({ u, d: dulezitostRadku(u, ted) }))
    .filter(({ u, d }) => [...(u.hlavni ? [u.hlavni] : []), ...u.vnorene].some((g) => g.polozky.some(jeSignal)) || (d.uroven !== "bezne" && vecna(u)));
  const hlavyZaznamu = new Set(udalosti.flatMap(({ u }) => (u.zaznam ? [u.zaznam.id] : [])));
  const radkyUdalosti = udalosti.map(({ u, d }) => {
    if (!u.zaznam) return { ...sVnorenymi(zeSkupiny(u.hlavni!, ted), u.vnorene, ted, u.hlavni), dulezitost: d };
    const z = u.zaznam;
    const dolozeno = jeDolozeno(z);
    return { ...sVnorenymi(zZaznamu(z, `z-${z.slug}`, `/incident/${z.slug}/`, dolozeno ? "doloženo" : "jen média", dolozeno ? PASMA[UROVNE[z.zavaznost].pasmo].tecka : "bg-jantar"), u.vnorene, ted), dulezitost: d };
  });
  const sDulezitosti = (z: Zaznam, r: Radek): Radek => ({ ...r, dulezitost: dulezitostUdalosti([], ted, { zaznam: proDulezitost(z) }) });
  /*
    Doložený záznam má řádek vždycky (23. 12. 2026), i když k němu ještě žádná
    zpráva nepřibyla. Dřív se ukázal, až když se k němu nějaká připojila:
    tabule hlásila vysokou závažnost a pod ní stálo „žádnou důležitou událost
    jsme nenašli“.
  */
  const samotne = kPripojeni.filter((z) => z.overeni !== "neovereno" && !hlavyZaznamu.has(z.id)).map((z) => {
    const dolozeno = jeDolozeno(z);
    return sDulezitosti(z, zZaznamu(z, `z-${z.slug}`, `/incident/${z.slug}/`, dolozeno ? "doloženo" : "jen média", dolozeno ? PASMA[UROVNE[z.zavaznost].pasmo].tecka : "bg-jantar"));
  });
  const neoverene: Radek[] = seradPodleDulezitosti([
    ...samotne,
    ...zaznamy.filter((z) => z.overeni === "neovereno" && !vTematu(z) && !hlavyZaznamu.has(z.id)).map((z) => sDulezitosti(z, zZaznamu(z, `u-${z.slug}`, `/incident/${z.slug}/`, "jen média", "bg-jantar"))),
    ...nepotvrzene.filter((z) => !vTematu(z)).map((z) => sDulezitosti(z, zZaznamu(z, `n-${z.id}`, `/nepotvrzeno/${z.id}/`, "nepotvrzeno", "bg-jantar"))),
    /*
      Údery uvnitř Ukrajiny a Ruska bez doloženého následku pro sledované
      země jsou mimo rozsah (CLAUDE.md, rozsah války); na úvod jdou jen
      naléhavé. Zbytek posoudí ověřovatel ve frontě.
    */
    // Bez času vydání (ručně zapsané, když redakce čas neuvede) platí čas zachycení — jinak by zpráva spadla na konec seznamu.
    /*
      Které zachycené sem patří, říká jedno pravidlo pro celý web
      (src/lib/signaly.ts) — stejné zprávy jako v Souhrnu situace. Tatáž
      událost z několika redakcí je jeden řádek: zastupuje ji nejnovější
      česky psaná nebo naléhavá zpráva, ostatní (i cizojazyčné) jsou v něm
      jako zdroje. Vlajka řádku je země události (kodZeme), ne redakce.
    */
    ...radkyUdalosti.filter((r) => !r.ven || neniVyrok(r)),
  ]).slice(0, 40);
  /* Co se do sloupce nedostalo (cizí jazyk, nic o útoku, projev) — na úvodu jen jako počet s odkazem do fronty. Navazující zprávy jsou vidět pod řádkem. */
  const zobrazene = new Set(udalosti.flatMap(({ u }) => [...(u.hlavni ? [u.hlavni] : []), ...u.vnorene]).flatMap((g) => g.polozky.map((p) => p.id)));
  const dalsich = kandidati.filter((k) => !zobrazene.has(k.id) && temaZpravy(k) === null).length;
  const hranice = radkyTematu("hranice", zaznamy, nepotvrzene, temata, ted);
  const more = radkyTematu("vody", zaznamy, nepotvrzene, temata, ted);
  const ceske = neoverene.filter(tykaSeCeska);
  return { cesko: ceske, evropa: neoverene.filter((r) => !ceske.includes(r)), hranice, more, dalsich };
}
