import { describe, expect, it } from "vitest";
import { jeCiziVeFronte, jeSignal } from "../src/lib/signaly";
import { naliehaveVOkne } from "../src/lib/naliehave";

/*
  Sloupec „Signály z médií“ a box „Souhrn situace“ stojí na stejných
  zachycených zprávách. Co Souhrn počítá jako naléhavé, musí být vidět
  i ve sloupci — bez ohledu na jazyk titulku.
*/
const nal = { druh: "vzdusny-prostor-nato", proc: "test" };

describe("signály z médií", () => {
  it("naléhavá zpráva se bere i v cizím jazyce", () => {
    expect(jeSignal({ titulek: "Drone crashes in Latvia: NATO aircraft deployed", kodZeme: "LV", naliehave: nal })).toBe(true);
    expect(jeSignal({ titulek: "Poľsko posilňuje hranicu s Kaliningradom", kodZeme: "PL", naliehave: nal })).toBe(true);
  });
  it("běžná cizojazyčná zpráva zůstává jen ve frontě", () => {
    const k = { titulek: "Drone debris found on Romanian beach", kodZeme: "RO", naliehave: null };
    expect(jeSignal(k)).toBe(false);
    expect(jeCiziVeFronte(k)).toBe(true);
  });
  it("česká zpráva projde, projev bez skutku a údery uvnitř Ukrajiny ne", () => {
    expect(jeSignal({ titulek: "Polsko zřídilo speciální jednotku kvůli možným sabotážím", kodZeme: "PL", naliehave: null })).toBe(true);
    expect(jeSignal({ titulek: "Prezident varoval před hrozbou pro Evropu", kodZeme: "CZ", naliehave: null })).toBe(false);
    expect(jeSignal({ titulek: "Rusko v noci zasáhlo drony elektrárnu u Charkova", kodZeme: "UA", naliehave: null })).toBe(false);
  });
  it("naléhavé, které počítá Souhrn situace, jsou všechny i signálem", () => {
    const ted = Date.parse("2026-11-03T09:00:00Z");
    const fronta = [
      { id: "a", titulek: "Drone crashes in Latvia", kodZeme: "LV", naliehave: nal, publikovano: "2026-11-03T06:09:00Z", zachyceno: "2026-11-03T07:00:00Z" },
      { id: "b", titulek: "Polsko zahájilo operaci u Kaliningradské oblasti", kodZeme: "PL", naliehave: nal, publikovano: "2026-11-02T10:00:00Z", zachyceno: "2026-11-02T11:00:00Z" },
      { id: "c", titulek: "Old urgent item", kodZeme: "PL", naliehave: nal, publikovano: "2026-10-20T10:00:00Z", zachyceno: "2026-10-20T11:00:00Z" },
    ];
    for (const k of naliehaveVOkne(fronta, ted)) expect(jeSignal(k), k.id).toBe(true);
    expect(fronta.filter(jeCiziVeFronte)).toEqual([]);
  });
});

/*
  Jedna událost, víc zpráv (3. 11. 2026): nouzové přistání u Varšavy přišlo
  z pěti redakcí a ve sloupci stálo pětkrát. Titulky jsou skutečné.
*/
import { pocetZdroju, seskupSignaly } from "../src/lib/signaly";

const z = (id: string, kod: string, kdy: string, nazev: string, url: string, titulek: string, naliehave: { druh: string } | null = null) =>
  ({ id, kodZeme: kod, publikovano: kdy, zachyceno: kdy, zdroj: { nazev, url }, titulek, naliehave });

// Pozadí: běžné titulky, aby „dopadl“ nebo „vesnice“ byla častá slova a nerozhodovala.
const pozadi = Array.from({ length: 30 }, (_, i) => z(`p${i}`, "MD", "2026-10-01T10:00:00Z", "Zdroj", `https://x.md/${i}`, "Moldavsko: dron dopadl a explodoval u vesnice, policie zajistila místo"));

describe("jedna událost, víc zpráv", () => {
  const varsava = [
    z("a", "PL", "2026-11-03T09:30:00Z", "SME (Slovensko)", "https://www.sme.sk/x", "Bombová hrozba prinútila lietadlo so 181 ľuďmi na palube núdzovo pristáť pri Varšave"),
    z("b", "PL", "2026-11-03T10:14:00Z", "Seznam Zprávy", "https://www.seznamzpravy.cz/x", "Na letišti u Varšavy neplánovaně přistál letoun kvůli bombové hrozbě"),
    z("c", "PL", "2026-11-03T09:52:00Z", "iDNES.cz — zpravodajství", "https://www.idnes.cz/x", "U Varšavy přistál letoun kvůli bombové hrozbě, letiště uzavřeli"),
    z("d", "PL", "2026-11-03T09:43:00Z", "Novinky.cz", "https://www.novinky.cz/x", "Na letišti v Modlině u Varšavy kvůli bombové hrozbě neplánovaně přistál letoun z Londýna se 181 lidmi"),
  ];
  it("české redakce i slovenská o témže přistání jsou jedna událost; zastupuje ji nejnovější česká", () => {
    const s = seskupSignaly([...pozadi, ...varsava]).filter((g) => g.polozky.some((p) => p.kodZeme === "PL"));
    expect(s).toHaveLength(1);
    expect(s[0].hlavni.id).toBe("b");
    expect(s[0].polozky.map((p) => p.id)).toEqual(["b", "c", "d", "a"]);
    expect(pocetZdroju(s[0].polozky)).toBe(4);
  });
  it("dvě různé události v téže zemi téhož dne se neslijí", () => {
    const d1 = z("m1", "MD", "2026-10-01T09:00:00Z", "A", "https://a.md/1", "Moldavsko: dron Geran-4 dopadl a explodoval u vesnice Cotiujeni v okrese Briceni");
    const d2 = z("m2", "MD", "2026-10-01T11:00:00Z", "B", "https://b.md/2", "Moldavsko: dron s kamerou dopadl a explodoval u vesnice Cernița v okrese Florești");
    const s = seskupSignaly([...pozadi, d1, d2]);
    expect(s.find((g) => g.polozky.some((p) => p.id === "m1"))!.polozky.map((p) => p.id)).toEqual(["m1"]);
  });
  it("naléhavé zprávy stejného druhu o téže zemi patří k sobě i přes jazyky; jiná země ne", () => {
    const n = { druh: "vzdusny-prostor-nato" };
    const lv1 = z("l1", "LV", "2026-11-03T10:44:00Z", "Novinky.cz", "https://www.novinky.cz/y", "Lotyšům se nepodařilo sestřelit dron, který narušil vzdušný prostor", n);
    const lv2 = z("l2", "LV", "2026-11-03T06:09:00Z", "Ukrainska Pravda (anglicky)", "https://www.pravda.com.ua/eng/y", "Drone crashes in Latvia: NATO aircraft and interceptor drones deployed", n);
    const pl = z("p", "PL", "2026-11-02T10:00:00Z", "Novinky.cz", "https://www.novinky.cz/z", "Polsko zahájilo speciální bezpečnostní operaci u Kaliningradské oblasti", { druh: "hranice-nato" });
    const s = seskupSignaly([...pozadi, lv1, lv2, pl]);
    expect(s.find((g) => g.hlavni.id === "l1")!.polozky.map((p) => p.id)).toEqual(["l1", "l2"]);
    expect(s.find((g) => g.hlavni.id === "p")!.polozky).toHaveLength(1);
  });
  it("zpráva, která sdílí slova s jednou skupinou a druh s druhou, obě spojí (Polsko u Kaliningradu 2. 11. 2026)", () => {
    const n = { druh: "hranice-nato" };
    const polsko = [
      z("ki", "PL", "2026-11-03T06:04:00Z", "The Kyiv Independent", "https://kyivindependent.com/x", "Poland deploys counterterrorism police near Russian border amid sabotage warnings"),
      z("nov", "PL", "2026-11-02T19:22:00Z", "Novinky.cz", "https://www.novinky.cz/a", "Polsko zřídilo speciální jednotku kvůli možným ruským sabotážím", n),
      z("idn", "PL", "2026-11-02T16:46:00Z", "iDNES.cz — zpravodajství", "https://www.idnes.cz/a", "Polsko zahájilo speciální bezpečnostní operaci u Kaliningradské oblasti", n),
      z("nfp", "PL", "2026-11-02T14:34:00Z", "Notes from Poland", "https://notesfrompoland.com/a", "Poland launches operation along Russian border in response to reports of planned sabotage", n),
    ];
    const s = seskupSignaly([...pozadi, ...polsko]).filter((g) => g.polozky.some((p) => p.kodZeme === "PL"));
    expect(s).toHaveLength(1);
    expect(s[0].hlavni.id).toBe("nov");
    expect(s[0].polozky.map((p) => p.id)).toEqual(["ki", "nov", "idn", "nfp"]);
    expect(pocetZdroju(s[0].polozky)).toBe(4);
  });
  it("zprávy dál než dva dny od sebe k sobě nepatří", () => {
    const a = varsava[1];
    const b = { ...varsava[2], id: "x", publikovano: "2026-11-06T09:52:00Z", zachyceno: "2026-11-06T09:52:00Z" };
    expect(seskupSignaly([...pozadi, a, b]).filter((g) => g.polozky.some((p) => p.kodZeme === "PL"))).toHaveLength(2);
  });
});

/*
  Jen o útoku nebo ohrožení (4. 11. 2026). Titulky jsou skutečné z fronty:
  síto je pustilo kvůli jednomu slovu, do sloupce na úvodu nepatří.
*/
import { jeOUtoku } from "../src/lib/signaly";

describe("do sloupce jen zprávy o útoku nebo ohrožení", () => {
  it("útoky, hrozby, drony, sabotáže, špionáž projdou", () => {
    for (const t of [
      "Francie zachytila útok na krevní banky, měl zvýšit teploty na vysoké úrovně",
      "V Německu zatkli třetího Turka kvůli zapálení stanice Starlinku u Varšavy v září",
      "Na letišti v Modlině u Varšavy kvůli bombové hrozbě neplánovaně přistál letoun z Londýna",
      "Lotyšům se nepodařilo sestřelit dron, který narušil vzdušný prostor",
      "Polsko zabránilo snahám o provokaci na hranici s Ruskem, oznámil Tusk",
      "Soud zprostil obžaloby čínského občana viněného ze špionáže",
      "Supermarkety vo Švédsku a Belgicku zasiahli kyberútoky na chladiace zariadenia",
    ]) expect(jeOUtoku(t), t).toBe(true);
  });
  it("komedie, nehody, historie, domácí politika a cvičení neprojdou", () => {
    for (const t of [
      "Český černý humor a boj o dědictví. Komedie Něco jako rodina představuje…",
      "Muž se vážně popálil při práci na domě, vybuchla mu plynová kartuše",
      "Našli ostatky, odebrali DNA a čekají. Historici hledali pozůstatky polských vojáků",
      "Nawrockého „sabotáže“ a Tuskovo řešení „silou“. Ústavní krize trvá už dekádu",
      "Z manévrů v motolské nemocnici byl planý poplach, zásahovku zburcoval cizí telefonát",
      "Vláda za účasti prezidenta Pavla projedná novou koncepci armády do roku 2040",
    ]) expect(jeOUtoku(t), t).toBe(false);
    expect(jeSignal({ titulek: "Český černý humor a boj o dědictví. Komedie Něco jako rodina", kodZeme: "CZ", naliehave: null })).toBe(false);
  });
});

/* ---------- hlavní událost a navazující zprávy (13. 12. 2026) ---------- */
import { seskupUdalosti } from "../src/lib/signaly";

describe("navazující zprávy pod hlavní událostí", () => {
  let n = 0;
  const zp = (titulek: string, kodZeme: string, zeme: string, kategorie: string[], kdy: string, extra: Record<string, unknown> = {}) => ({
    id: `t-${++n}`, titulek, titulekPuvodni: titulek, kodZeme, zeme, kategorie, zachyceno: kdy, publikovano: kdy,
    zdroj: { nazev: `Redakce ${n}`, url: `https://example.cz/${n}` }, naliehave: null, ...extra,
  });
  const kyber = {
    id: "z-kyber", slug: "kyber", titulek: "Česko: po kybernetickém útoku na ministerstvo vnitra jsou systémy pro doklady znovu v provozu; Portál občana a eDoklady se zpřístupňují",
    kratkyTitulek: "Kyberútok na vnitro", fakta: ["V sobotu ministr Metnar oznámil, že systémy evidence jsou obnoveny."], kategorie: ["kyber", "cr"],
    kodZeme: "CZ", zeme: "Česko", datumUdalosti: "2026-12-10T00:00:00Z", datumZjisteni: "2026-12-10T00:00:00Z", aktualizovano: "2026-12-12T10:00:00Z",
  };
  const kaliningrad = {
    id: "z-kal", slug: "kal", titulek: "Rusko: Putin oznámil posílení vojenské obrany Kaliningradské oblasti",
    kratkyTitulek: "Kaliningrad: Rusko ohlásilo posílení armády", fakta: ["Vladimir Putin oznámil, že Rusko posílí obranu Kaliningradské oblasti a rozmístí tam další prostředky."], kategorie: ["rusko", "nato"],
    kodZeme: "RU", zeme: "Rusko", datumUdalosti: "2026-12-10T00:00:00Z", datumZjisteni: "2026-12-12T00:00:00Z", aktualizovano: "2026-12-12T10:00:00Z",
  };

  it("zprávy o kyberútoku jsou pod záznamem; zprávy o výbuchu v Srbsku jsou jedna událost", () => {
    const zpravy = [
      zp("Po kyberútoku se zpřístupňují portály občana, veřejné správy či eDoklady", "CZ", "Česko", ["kyber"], "2026-12-12T18:46:00Z"),
      zp("Metnar: Problémy pražského systému parkování s kyberútoky na MV nesouvisí", "CZ", "Česko", ["kyber"], "2026-12-12T15:00:00Z"),
      zp("Exploze v továrně na výbušniny u Bělehradu mají přes tisíc zraněných i oběti", "RS", "Srbsko", ["sabotaz"], "2026-12-12T08:00:00Z"),
      zp("Mohutné exploze u Bělehradu. Zranilo se 1300 lidí, sedm zemřelo", "RS", "Srbsko", ["sabotaz"], "2026-12-12T09:00:00Z"),
      zp("Séria výbuchov v továrni na výbušniny v srbskom Bariči má 15. obeť", "RS", "Srbsko", ["sabotaz"], "2026-12-14T09:00:00Z"),
    ];
    const u = seskupUdalosti(seskupSignaly(zpravy), [kyber, kaliningrad]);
    const kZaznamu = u.find((x) => x.zaznam?.id === "z-kyber")!;
    expect(kZaznamu.vnorene.map((g) => g.hlavni.titulek)).toEqual([
      "Po kyberútoku se zpřístupňují portály občana, veřejné správy či eDoklady",
      "Metnar: Problémy pražského systému parkování s kyberútoky na MV nesouvisí",
    ]);
    const srbsko = u.filter((x) => x.hlavni?.hlavni.kodZeme === "RS");
    expect(srbsko).toHaveLength(1);
    // Hlavní je první česká zpráva o tom, co se stalo; další jsou pod ní.
    expect(srbsko[0].hlavni!.hlavni.titulek).toMatch(/^Exploze v továrně/);
    expect(srbsko[0].vnorene).toHaveLength(2);
  });

  it("zpráva z jiné země patří k události, když ji jmenuje a sdílí předmět", () => {
    const zpravy = [
      zp("Srbsko po výbuchu v Bariči aktivovalo unijní mechanismus civilní ochrany", "RS", "Srbsko", ["sabotaz"], "2026-12-13T08:00:00Z"),
      zp("Česko pošle do Srbska hasiče na pomoc po výbuchu v Bariči", "CZ", "Česko", ["sabotaz"], "2026-12-13T10:00:00Z"),
    ];
    const u = seskupUdalosti(seskupSignaly(zpravy), []);
    expect(u).toHaveLength(1);
    expect(u[0].vnorene).toHaveLength(1);
  });

  it("obecná slova ani jméno země zprávu k záznamu nepřipojí", () => {
    const japonsko = zp("Japonsko posiluje obranu. Na ostrov Hokkaidó rozmístilo rakety, Rusko a Čína krok odsoudily", "RU", "Rusko", ["zpravodajske", "rusko"], "2026-12-12T09:00:00Z");
    const u = seskupUdalosti(seskupSignaly([japonsko]), [kaliningrad]);
    expect(u.find((x) => x.zaznam)).toBeUndefined();
  });

  it("naléhavá zpráva se nikdy nevnořuje", () => {
    const nal = zp("Polsko uzavřelo vzdušný prostor nad Lublinem kvůli kyberútoku na řízení letového provozu", "CZ", "Česko", ["kyber"], "2026-12-12T20:00:00Z", { naliehave: { druh: "vzdusny-prostor-nato", proc: "test" } });
    const u = seskupUdalosti(seskupSignaly([nal]), [kyber]);
    expect(u).toHaveLength(1);
    expect(u[0].zaznam).toBeNull();
    expect(u[0].vnorene).toHaveLength(0);
  });
});

/* Chyby z provozu (17. 12. 2026): zpráva musí sdílet PŘEDMĚT události, ne jen druh útoku. */
describe("navazující zprávy — skutečné chyby z provozu", () => {
  let n = 100;
  const zp = (titulek: string, kodZeme: string, zeme: string, kategorie: string[], kdy: string) => ({
    id: `r-${++n}`, titulek, titulekPuvodni: titulek, kodZeme, zeme, kategorie, zachyceno: kdy, publikovano: kdy,
    zdroj: { nazev: `Redakce ${n}`, url: `https://example.cz/r${n}` }, naliehave: null,
  });
  const vnitro = {
    id: "z-vnitro", slug: "vnitro", titulek: "Česko: po kybernetickém útoku na ministerstvo vnitra jsou systémy pro doklady a evidenci obyvatel znovu v provozu; Portál občana, Portál veřejné správy a eDoklady se postupně zpřístupňují",
    kratkyTitulek: "Kyberútok na vnitro: doklady se znovu vyřizují, portály se postupně obnovují", fakta: ["V sobotu 12. 12. ministr Metnar oznámil, že systémy evidence obyvatel jsou plně obnoveny; Portál občana a eDoklady postupně zpřístupňuje DIA."],
    kategorie: ["kyber", "cr"], kodZeme: "CZ", zeme: "Česko", datumUdalosti: "2026-12-10T00:00:00Z", datumZjisteni: "2026-12-10T00:00:00Z", aktualizovano: "2026-12-13T07:00:00Z",
  };
  const kaliningrad = {
    id: "z-kal2", slug: "kal2", titulek: "Rusko: Putin oznámil posílení vojenské obrany Kaliningradské oblasti, Zelenskyj podle ukrajinské rozvědky mluví o plánu armády s více než 40 000 vojáky",
    kratkyTitulek: "Kaliningrad: Rusko ohlásilo posílení armády", fakta: ["Vladimir Putin oznámil, že Rusko posílí vojenskou obranu Kaliningradské oblasti."],
    kategorie: ["rusko", "nato"], kodZeme: "RU", zeme: "Rusko", datumUdalosti: "2026-12-10T00:00:00Z", datumZjisteni: "2026-12-12T00:00:00Z", aktualizovano: "2026-12-12T10:00:00Z",
  };
  const kdy = "2026-12-15T10:00:00Z";

  it("kyberútok na Orlen ani útok na instituce v USA nejsou pod kyberútokem na vnitro", () => {
    const zpravy = [
      zp("Orlen Unipetrol čelí kybernetickému útoku, na pumpách má paliv zatím dost", "CZ", "Česko", ["kyber"], kdy),
      zp("Kyberútok na Orlen je závažný. Zásah do řízení výroby zatím nic nenasvědčuje", "CZ", "Česko", ["kyber"], kdy),
      zp("Hackeři napadli 65 institucí v USA za 13 hodin. Mezi oběťmi je i NASA", "US", "USA", ["kyber"], kdy),
      zp("Odbavování cizinců zamrzlo. Vnitro po kyberútoku otevře krizové pracoviště", "CZ", "Česko", ["kyber"], kdy),
      zp("Po kyberútoku se zpřístupňují portály občana, veřejné správy či eDoklady", "CZ", "Česko", ["kyber"], kdy),
    ];
    const u = seskupUdalosti(seskupSignaly(zpravy), [vnitro]);
    const pod = u.find((x) => x.zaznam)!.vnorene.flatMap((g) => g.polozky.map((p) => p.titulek));
    expect(pod.some((t) => /Orlen|NASA/.test(t))).toBe(false);
    expect(pod).toContain("Odbavování cizinců zamrzlo. Vnitro po kyberútoku otevře krizové pracoviště");
    expect(pod).toContain("Po kyberútoku se zpřístupňují portály občana, veřejné správy či eDoklady");
    // Orlen je jedna samostatná událost.
    const orlen = u.filter((x) => !x.zaznam && [x.hlavni!, ...x.vnorene].some((g) => g.hlavni.titulek.includes("Orlen")));
    expect(orlen).toHaveLength(1);
  });

  /* 23. 12. 2026: útok na města visel pod útokem na vnitro (spojilo je „ochromené“ v názvu jednoho zdroje) a na telefonu nebyl vidět vůbec. */
  it("útok na několik měst je vlastní událost, a to jedna z obou redakcí", () => {
    const zdroje = [{ nazev: "Novinky — Česko je po útoku hackerů ochromené. Úřady nevyřídí občanky, pasy ani řidičáky" }];
    const zpravy = [
      zp("Kvůli kyberútokům odstavilo v posledních dnech servery několik měst v ČR", "CZ", "Česko", ["kyber"], "2026-12-16T17:54:00Z"),
      zp("Kyberútok ochromil několik českých měst", "CZ", "Česko", ["kyber"], "2026-12-17T15:41:00Z"),
    ];
    const u = seskupUdalosti(seskupSignaly(zpravy), [{ ...vnitro, zdroje, aktualizovano: "2026-12-16T21:56:00Z" }]);
    expect(u.find((x) => x.zaznam)?.vnorene ?? []).toEqual([]);
    const mesta = u.filter((x) => !x.zaznam);
    expect(mesta).toHaveLength(1);
    expect(mesta[0].hlavni!.hlavni.titulek).toContain("odstavilo");
    expect(mesta[0].vnorene).toHaveLength(1);
    /* A zůstane vlastní, i když záznam o ministerstvu taky mluví o odstávce. */
    const delsi = { ...vnitro, zdroje, fakta: [...vnitro.fakta, "Ministerstvo mluvilo o preventivní odstávce, úřady nevyřizovaly doklady."], aktualizovano: "2026-12-16T21:56:00Z" };
    expect(seskupUdalosti(seskupSignaly(zpravy), [delsi]).find((x) => x.zaznam)?.vnorene ?? []).toEqual([]);
  });

  /* 23. 12. 2026: „vnitrozemí“ začíná stejně jako „vnitro“ a záznam měl nově dost textu na další společné slovo. */
  it("německé hraniční kontroly nejsou pod útokem na ministerstvo vnitra", () => {
    const delsi = { ...vnitro, fakta: [...vnitro.fakta, "Služby omezené kvůli útoku budou od pondělí fungovat normálně. Ministerstvo otevřelo krizová pracoviště, provizorní je i jeho web."], aktualizovano: "2026-12-23T08:55:00Z" };
    const z = zp("Němci sníží kontroly na hranici s Českem. Víc budou hlídat pásmo ve vnitrozemí", "CZ", "Česko", ["hranice"], "2026-12-22T17:41:00Z");
    expect(seskupUdalosti(seskupSignaly([z]), [delsi]).find((x) => x.zaznam)).toBeUndefined();
  });

  it("zpráva bez jména se připojí podle počtu: „70 vojáků“ jako ve zprávě, která už u záznamu je", () => {
    const zaznam = { ...vnitro, aktualizovano: "2026-12-21T21:56:00Z" };
    const jmenuje = zp("Vláda schválila pomoc až 70 vojáků po kybernetickém útoku na vnitro", "CZ", "Česko", ["kyber", "vojsko"], "2026-12-21T13:51:00Z");
    const bezJmena = zp("Následky kybernetických útoků pomůže řešit 70 vojáků", "CZ", "Česko", ["kyber", "vojsko"], "2026-12-21T13:51:07Z");
    const jina = zp("Na cvičení u Dukovan dorazilo 70 vojáků", "CZ", "Česko", ["vojsko"], "2026-12-21T15:00:00Z");
    const u = seskupUdalosti(seskupSignaly([jmenuje, bezJmena, jina]), [zaznam]);
    const pod = u.find((x) => x.zaznam)!.vnorene.flatMap((g) => g.polozky.map((p) => p.titulek));
    expect(pod).toContain(bezJmena.titulek);
    expect(pod).not.toContain(jina.titulek);
  });

  it("totéž zadržení česky a anglicky je jedna událost; jiný počet zadržených ne", () => {
    const ceska = zp("V Německu zadrželi dvojici podezřelou z přípravy útoku na zbrojní firmu", "DE", "Německo", ["sabotaz"], "2026-12-22T09:52:00Z");
    const anglicka = zp("Germany arrests 2 Latvian nationals on suspicion of planning arson attack on defense company", "DE", "Německo", ["sabotaz", "hybridni"], "2026-12-22T17:32:00Z");
    const jina = zp("Four men arrested over planned arson attack at Berlin railway depot", "DE", "Německo", ["sabotaz"], "2026-12-22T12:00:00Z");
    const u = seskupUdalosti(seskupSignaly([ceska, anglicka, jina]), []);
    expect(u).toHaveLength(2);
    const spolu = u.find((x) => x.vnorene.length)!;
    expect(spolu.hlavni!.hlavni.titulek).toBe(ceska.titulek);
    expect(spolu.vnorene[0].hlavni.titulek).toBe(anglicka.titulek);
  });

  it("počítají se zadržení lidé, ne věci, na které mířili", () => {
    const ctyri = zp("V Gdaňsku zadrželi čtyři podezřelé z plánovaného žhářství", "PL", "Polsko", ["sabotaz"], "2026-12-22T09:00:00Z");
    const veci = zp("Policie zatkla muže, který plánoval útok na čtyři rozvodny u Krakova", "PL", "Polsko", ["sabotaz"], "2026-12-22T11:00:00Z");
    const jinde = zp("Ve Vratislavi zadrželi čtyři podezřelé ze sabotáže na železnici", "PL", "Polsko", ["sabotaz"], "2026-12-22T12:00:00Z");
    expect(seskupUdalosti(seskupSignaly([ctyri, veci, jinde]), [])).toHaveLength(3);
  });

  it("útok na jiný cíl nevisí pod útokem na ministerstvo, i když sdílí slova o následcích", () => {
    const delsi = { ...vnitro, fakta: [...vnitro.fakta, "Úřady nevyřizovaly řidičské průkazy a doklady, portál občana byl odstavený."], aktualizovano: "2026-12-16T21:56:00Z" };
    for (const t of ["Kyberútok odstavil weby úřadů v několika městech", "Several Czech cities hit by cyberattack, portals offline", "Hackeři odstavili portál krajského úřadu, doklady lidé nevyřídí", "Kyberútok zasáhl radnici, lidé si nevyřídí řidičáky", "Kyberútok na ministerstvo zdravotnictví, portál nefunguje"])
      expect(seskupUdalosti(seskupSignaly([zp(t, "CZ", "Česko", ["kyber"], "2026-12-16T15:00:00Z")]), [delsi]).find((x) => x.zaznam), t).toBeUndefined();
    /* Kdo jmenuje vnitro, k záznamu patří, i když mluví i o jiných. */
    const o = zp("Po kyberútoku na vnitro posilují ochranu i nemocnice", "CZ", "Česko", ["kyber"], "2026-12-16T15:00:00Z");
    expect(seskupUdalosti(seskupSignaly([o]), [delsi]).find((x) => x.zaznam)?.vnorene).toHaveLength(1);
  });

  it("povodně v Srbsku nejsou pod výbuchem v srbské továrně, ani když se v obou evakuuje", () => {
    const srbsko = { id: "z-rs", slug: "rs", titulek: "Srbsko: výbuchy v továrně na výbušniny u Bělehradu, evakuace okolí", kratkyTitulek: "Výbuchy v továrně na výbušniny u Bělehradu, nejméně 20 mrtvých", fakta: ["Úřady evakuovaly okolí továrny."], kategorie: ["sabotaz"], kodZeme: "RS", zeme: "Srbsko", datumUdalosti: "2026-12-12T00:00:00Z", aktualizovano: "2026-12-16T10:00:00Z" };
    const povoden = zp("Povodně v Srbsku: evakuováno 200 lidí", "RS", "Srbsko", ["ostatni"], "2026-12-16T12:00:00Z");
    const exploze = zp("Explozia v Srbsku, hasiči stále zasahujú", "RS", "Srbsko", ["ostatni"], "2026-12-13T12:00:00Z");
    const pod = seskupUdalosti(seskupSignaly([povoden, exploze]), [srbsko]).find((x) => x.zaznam)!.vnorene.flatMap((g) => g.polozky.map((p) => p.titulek));
    expect(pod).toEqual([exploze.titulek]);
  });

  it("stejný počet v jiném městě není tatáž zpráva", () => {
    const zaznam = { ...vnitro, aktualizovano: "2026-12-21T21:56:00Z" };
    const jmenuje = zp("Vláda schválila pomoc až 70 vojáků po kybernetickém útoku na vnitro", "CZ", "Česko", ["kyber", "vojsko"], "2026-12-21T13:51:00Z");
    const jinde = zp("Do nemocnice v Benešově po kyberútoku dorazilo 70 vojáků", "CZ", "Česko", ["kyber", "vojsko"], "2026-12-21T15:00:00Z");
    const pod = seskupUdalosti(seskupSignaly([jmenuje, jinde]), [zaznam]).find((x) => x.zaznam)!.vnorene.flatMap((g) => g.polozky.map((p) => p.titulek));
    expect(pod).toEqual([jmenuje.titulek]);
  });

  it("„několik bank“ ve dvou různých krajích jsou dvě události", () => {
    const praha = zp("Útok vyřadil několik bank, nejvíc hlásí klienti z Prahy", "CZ", "Česko", ["kyber"], "2026-12-21T09:00:00Z");
    const morava = zp("Podvodníci zneužili jména několika bank, varuje policie v Olomouci", "CZ", "Česko", ["kyber"], "2026-12-21T11:00:00Z");
    expect(seskupUdalosti(seskupSignaly([praha, morava]), [])).toHaveLength(2);
  });

  it("zadržení pro vraždu není pod zadržením kvůli plánovanému útoku", () => {
    const slovensko = {
      id: "z-sk", slug: "sk", titulek: "Slovensko: policie odhalila plánovaný útok s výbušným zařízením na měkký cíl; obviněný je ve vazbě", kratkyTitulek: "Slovensko: policie odhalila plánovaný útok s výbušninou, obviněný ve vazbě",
      fakta: ["Zadrženého obvinila z trestného činu souvisejícího s terorismem. Soud obviněného poslal do vazby."], kategorie: ["vysetrovani"], kodZeme: "SK", zeme: "Slovensko", datumUdalosti: "2026-12-21T00:00:00Z", datumZjisteni: "2026-12-21T00:00:00Z", aktualizovano: "2026-12-21T21:56:00Z",
    };
    const vrazda = zp("Zadržaní pre vraždu v Bratislave sú už vo väzbe, polícia ich eskortovala z Gruzínska", "SK", "Slovensko", ["zpravodajske"], "2026-12-22T08:54:00Z");
    const teror = zp("Na Slovensku zadrželi muže, který připravoval teroristický útok", "SK", "Slovensko", ["zpravodajske"], "2026-12-21T11:58:00Z");
    const pod = seskupUdalosti(seskupSignaly([vrazda, teror]), [slovensko]).find((x) => x.zaznam)!.vnorene.flatMap((g) => g.polozky.map((p) => p.titulek));
    expect(pod).toEqual([teror.titulek]);
  });

  it("spor Zelenskyj–Trump není pod posílením Kaliningradu", () => {
    const z = zp("Zelenskyj obvinil Trumpa, že podporuje Rusko. Ostře odmítl jeho slova", "RU", "Rusko", ["zpravodajske", "rusko"], "2026-12-14T10:00:00Z");
    expect(seskupUdalosti(seskupSignaly([z]), [kaliningrad]).find((x) => x.zaznam)).toBeUndefined();
  });

  it("různá „hybridní“ témata téže malé země se neslijí", () => {
    const zpravy = [
      zp("Tajná síť Legoland: Evropané bojují proti ruské agresi aktivněji, než bylo známo", "NL", "Nizozemsko", ["hybridni"], "2026-12-15T08:00:00Z"),
      zp("Dutch watchdog warns AI driving 500 data breaches per week", "NL", "Nizozemsko", ["kyber", "hybridni"], "2026-12-15T09:00:00Z"),
      zp("Helft Nederlanders ervaart hybride oorlog, maar angstgevoel is gematigd", "NL", "Nizozemsko", ["hybridni"], "2026-12-15T10:00:00Z"),
    ];
    expect(seskupUdalosti(seskupSignaly(zpravy), []).filter((x) => x.vnorene.length)).toHaveLength(0);
  });
});
