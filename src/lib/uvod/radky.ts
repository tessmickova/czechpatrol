import { kdyZjisteno, type Zaznam } from "../agregace";
import { jeCesky } from "../jazyk";
import { jeJenProjev } from "../../../nastroje/zasady-textu.mjs";
import type { OdchylkaKandidata } from "../odchylky";
import { jeDolozeno } from "../doklad";
import { naliehavaBezRedakci, naliehavaDo, naliehavostSkupiny, nazevNaliehave, type NaliehavostSkupiny } from "../naliehave";
import { jeSignal, jeVecnaVeta, pocetZdroju, seskupSignaly, seskupUdalosti, type SkupinaSignalu, type UdalostSignalu } from "../signaly";
import { dulezitostUdalosti, jeZasadniVyvoj, type Dulezitost, type ZaznamProDulezitost } from "../dulezitost";
import { KATEGORIE } from "../kategorie";
import { JISTOTY, PASMA, UROVNE } from "../skala";
import { OKNO_TEMAT_DNI, temaZpravy, type Tema } from "../temata";
import type { Kandidat, Kategorie } from "../typy";

/*
  Řádky událostí pro úvod (22. 12. 2026 přesunuto z aktuality-sloupce.tsx).

  Pravidla se nezměnila, jen se oddělila od vzhledu: jedna událost = jeden
  řádek, navazující zprávy pod ní, naléhavé a důležité nahoře, vlajka je země
  události. Změnilo se rozdělení: místo tří sloupců vedle sebe jeden box
  s pohledy (docs/DASHBOARD.md) — nejdřív Česko, pak okolí.
*/
export interface Radek {
  klic: string;
  kam: string;
  ven: boolean;
  kodZeme: string | null;
  zeme: string | null;
  kdy: string | null;
  titulek: string;
  stitek: "nepotvrzeno" | "zachyceno" | "naléhavé" | "jen média" | "doloženo" | null;
  /* Jen u naléhavých zachycených: čeho se týká (stejné slovo jako v Souhrnu situace). */
  naliehave?: string | null;
  /* Naléhavost, jejíž lhůta běží: řádek je nahoře a v rámečku. */
  naliehavost?: NaliehavostSkupiny | null;
  /* Byla naléhavá, lhůta skončila (ISO) — do rozbalení, ať čtenář ví, proč už není nahoře. */
  naliehaveSkoncilo?: string | null;
  /* Naléhavá s běžící lhůtou, ale zatím jen od jedné redakce: nezvýrazní se, do rozbalení proč. */
  naliehaveCeka?: { ma: number; potreba: 2 | 3 } | null;
  /* Titulek v cizím jazyce — čtenář má vědět, proč je ve sloupci anglicky. */
  cizojazycne?: boolean;
  /* Strojově přeloženo (20. 11. 2026): kód jazyka originálu a původní titulek. Řádek začíná „přeloženo:“. */
  prelozeno?: { z: string; puvodni: string } | null;
  pruh: string;
  /* Do rozbalení. */
  zavaznost: { nazev: string; trida: string } | null;
  jistota: string | null;
  kategorie: string[];
  /* Klíče kategorií pro radu „Co mohu udělat“. */
  klice: string[];
  text: string | null;
  textPopis: "Doloženo" | "Nepotvrzeno" | "Zachyceno";
  zdroj: { nazev: string; url: string } | null;
  /*
    Všechny zprávy o téže události (3. 11. 2026): počet redakcí stojí
    v řádku, po rozbalení jejich seznam. Bez vlajky redakce (9. 11. 2026):
    vlajka na webu znamená zemi události a ta je u řádku.
  */
  zdroje: ZdrojRadku[];
  pocetZdroju: number;
  /*
    Zdroj, který o téže události tvrdí něco zásadně jiného (src/lib/odchylky.ts):
    v řádku jen značka, po rozbalení který a proč. `vlastni` = týká se zprávy,
    která řádek zastupuje; jinak jiného zdroje ve skupině.
  */
  odchylka?: { uroven: OdchylkaKandidata["uroven"]; vlastni: boolean } | null;
  odchylkyZdroju?: { nazev: string; odchylka: OdchylkaKandidata }[];
  /*
    Navazující zprávy o téže události (13. 12. 2026, provozovatelka: „souhrny
    1–3 větami vnořené pod hlavní událost“): pod řádkem nejvýš tři titulky,
    zbytek jen počtem. Viz seskupUdalosti v src/lib/signaly.ts.
  */
  vnorene?: VnorenaZprava[];
  vnorenychDalsich?: number;
  /* Důležitost události (src/lib/dulezitost.ts, 21. 12. 2026): určuje pořadí a „proč nahoře“ v rozbalení. */
  dulezitost?: Dulezitost | null;
}

/* `nove` = zásadní vývoj (oběti, kdo za tím je, zatčení, obnova…) za posledních 24 hodin. */
export interface VnorenaZprava { klic: string; titulek: string; url: string; kdy: string | null; nazev: string; zasadni?: boolean; nove?: boolean }

/* Nejvýš tři věty pod hlavní událostí — víc už by z ní udělalo seznam. */
const VNORENYCH = 3;

export interface ZdrojRadku { klic: string; nazev: string; url: string; kdy: string | null; titulek: string | null; odchylka?: OdchylkaKandidata | null; prelozeno?: boolean }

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
    klic, kam, ven: false, kodZeme: z.kodZeme, zeme: z.zeme, kdy: kdyZjisteno(z),
    titulek: bezZeme(z.kratkyTitulek || z.titulek, z.zeme), stitek, pruh,
    zavaznost: { nazev: UROVNE[z.zavaznost].nazev, trida: PASMA[UROVNE[z.zavaznost].pasmo].text },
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

/** Kdy naléhavost skupiny skončila (ISO), nebo null. */
function konecNaliehavosti(polozky: Kandidat[]): string | null {
  const konce = polozky.map((p) => naliehavaDo(p)).filter((x): x is number => x !== null);
  return konce.length ? new Date(Math.max(...konce)).toISOString() : null;
}

/** Skupina zachycených zpráv o téže události → jeden řádek. Stejné pro Signály i boxy témat. */
function zeSkupiny({ hlavni: k, polozky }: { hlavni: Kandidat; polozky: Kandidat[] }, ted: number): Radek {
  const naliehavost = naliehavostSkupiny(polozky, ted);
  const ceka = naliehavost ? null : naliehavaBezRedakci(polozky, ted);
  const druh = naliehavost?.druh ?? ceka?.druh ?? polozky.find((p) => p.naliehave)?.naliehave?.druh ?? null;
  return {
    klic: `k-${k.id}`, kam: k.zdroj.url, ven: true, kodZeme: k.kodZeme, zeme: k.zeme, kdy: k.publikovano ?? k.zachyceno, titulek: k.titulek, stitek: naliehavost ? "naléhavé" : "zachyceno", pruh: "bg-tlum2",
    naliehave: druh ? nazevNaliehave(druh) : null, naliehavost, naliehaveSkoncilo: druh && !naliehavost && !ceka ? konecNaliehavosti(polozky) : null, naliehaveCeka: ceka ? { ma: ceka.ma, potreba: ceka.potreba } : null, cizojazycne: !jeCesky(k.titulek), prelozeno: k.preklad ? { z: k.preklad.z, puvodni: k.titulekPuvodni } : null,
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
function sVnorenymi(r: Radek, vsechny: readonly SkupinaSignalu<Kandidat>[], ted = Date.now()): Radek {
  const skupiny = vsechny.filter((g) => g.polozky.some((p) => !jeJenProjev(p.titulek)));
  if (!skupiny.length) return r;
  /*
    Zásadní vývoj nahoru (21. 12. 2026): pod výbuchem v Srbsku je 40 zpráv
    a mezi třemi viditelnými má být „Za explozemi stojí podle USA ruská GRU“,
    ne „EU pošle 60 milionů“. Uvnitř obou skupin nejnovější první.
  */
  const vety = skupiny
    .map((g) => g.polozky.find((p) => jeVecnaVeta(p.titulek)) ?? null)
    .filter((p): p is Kandidat => p !== null)
    .map((p) => {
      const kdy = p.publikovano ?? p.zachyceno;
      const zasadni = jeZasadniVyvoj(p.titulek);
      return { klic: `v-${p.id}`, titulek: p.titulek, url: p.zdroj.url, kdy, nazev: p.zdroj.nazev, zasadni, nove: zasadni && ted - new Date(kdy).getTime() <= DEN };
    })
    .sort((a, b) => Number(b.zasadni) - Number(a.zasadni) || (b.kdy ?? "").localeCompare(a.kdy ?? ""));
  const posledni = new Date(Math.max(...skupiny.map((g) => new Date(g.polozky[0].publikovano ?? g.polozky[0].zachyceno).getTime()))).toISOString();
  return {
    ...r,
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
const PATRO: Record<string, number> = { klicove: 0, dulezite: 1, bezne: 2 };
/** Patro řádku: naléhavé, klíčové, důležité, běžné. Menší číslo = výš. */
export const poradiRadku = (r: Radek): number => (r.naliehavost ? -1 : PATRO[r.dulezitost?.uroven ?? "bezne"]);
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
  const kand = udalosti.filter((u) => !u.zaznam && u.hlavni).map((u) => ({ ...sVnorenymi(zeSkupiny(u.hlavni!, ted), u.vnorene, ted), dulezitost: dulezitostRadku(u, ted) }));
  return seradPodleDulezitosti([...zaz, ...nep, ...kand.filter(neniVyrok)]);
}


export interface RadkyUdalosti {
  /** Týká se Česka: stalo se tu, nebo to záznam výslovně nese (kategorie „cr“). */
  cesko: Radek[];
  /** Ostatní dění v Evropě a ve světě, bez hranic a moří. */
  evropa: Radek[];
  hranice: Radek[];
  more: Radek[];
  /** Kolik dalších zpráv čeká na stránce Události. */
  dalsich: number;
}

/*
  Výrok politika není událost, ani když ho síto kdysi označilo jako naléhavý
  (22. 12. 2026: rozhovor, ve kterém padlo „uzavřít hranice“, visel mezi zprávami
  z Česka jedenáct dní po lhůtě). Dokud lhůta běží, zůstává — jde o bezpečnost.
*/
function neniVyrok(r: Radek): boolean {
  return Boolean(r.naliehavost) || !jeJenProjev(r.titulek);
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
    if (!u.zaznam) return { ...sVnorenymi(zeSkupiny(u.hlavni!, ted), u.vnorene, ted), dulezitost: d };
    const z = u.zaznam;
    const dolozeno = jeDolozeno(z);
    return { ...sVnorenymi(zZaznamu(z, `z-${z.slug}`, `/incident/${z.slug}/`, dolozeno ? "doloženo" : "jen média", dolozeno ? PASMA[UROVNE[z.zavaznost].pasmo].tecka : "bg-jantar"), u.vnorene, ted), dulezitost: d };
  });
  const sDulezitosti = (z: Zaznam, r: Radek): Radek => ({ ...r, dulezitost: dulezitostUdalosti([], ted, { zaznam: proDulezitost(z) }) });
  const neoverene: Radek[] = seradPodleDulezitosti([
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

/** Stalo se v Česku, nebo to záznam výslovně nese v kategoriích. Zmínka v textu nestačí. */
export const tykaSeCeska = (r: Radek): boolean => r.kodZeme === "CZ" || r.klice.includes("cr");

/** Patří řádek mezi to, co má člověk vidět bez hledání? */
export const jeDulezity = (r: Radek): boolean => Boolean(r.naliehavost) || r.dulezitost?.uroven === "klicove" || r.dulezitost?.uroven === "dulezite";

/** Čte se bez překladu? Cizojazyčný titulek do výběru na úvodu nepatří, dokud není klíčový. */
export const jeKPrecteni = (r: Radek): boolean => !r.cizojazycne || Boolean(r.prelozeno) || Boolean(r.naliehavost) || r.dulezitost?.uroven === "klicove";
