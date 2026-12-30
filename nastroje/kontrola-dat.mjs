/**
 * Provozní kontrola dat. Spouští se v CI před sestavením a ručně:
 *
 *   node nastroje/kontrola-dat.mjs
 *
 * Chyba (nenulový návrat) = něco, co nesmí do produkce:
 *   duplicitní id nebo slug, aktualizace bez existujícího případu,
 *   opatření nebo reakce s původcem, „potvrzený“ záznam bez odkazu,
 *   neplatné datum, zjištění před událostí, oprava bez cíle,
 *   zdroj vydaný víc než měsíc před událostí (nemůže ji dokládat).
 * Varování = k prověření, ale nezastaví nasazení:
 *   případ bez zdroje s URL, ověření starší než 72 h, chybějící čas,
 *   zdroj o pár dní starší než událost, úřední atribuce bez primárního zdroje.
 */
import { chybyOtazek } from "./otazky-pravidla.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chybyVystrahy } from "./vystraha-pravidla.mjs";
import { falesneUredni } from "./uredni-zdroj.mjs";
import { jeJenProjev, jeSankcionovane, nalepkyVTextu } from "./zasady-textu.mjs";
import { zkontrolujZaznam } from "./bezpecnost-obsahu.mjs";
import { chybySouhrnu } from "./souhrn-situace.mjs";
import { klicAdresy } from "./klic-adresy.mjs";
import { frontyUdalosti } from "./fronty.mjs";
import { podobnaUdalost } from "./podobna-udalost.mjs";
import { jeFalesnaRedakce, nezavisleRedakce, potrebnychRedakci } from "./napadane-redakce.mjs";
import { textyZaznamu } from "./privilegovane-pokyny.mjs";
import { podvrzenePokyny } from "./podvrzene-pokyny.mjs";

const koren = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cti = (f) => JSON.parse(fs.readFileSync(path.join(koren, "data", f), "utf-8"));

const incidenty = cti("incidenty.json");
const nepotvrzene = cti("nepotvrzeno.json");
const opravy = cti("opravy.json");
const pravni = cti("pravni-stav.json");
const nato = cti("nato.json");
const provoz = cti("provoz.json");
const kandidati = fs.existsSync(path.join(koren, "data", "kandidati.json")) ? cti("kandidati.json") : [];
/* Návrhy se na webu ukazují jako nepotvrzené, takže na ně smí mířit i oprava. */
const navrhy = fs.existsSync(path.join(koren, "data", "navrhy.json")) ? cti("navrhy.json") : [];
const overujeme = fs.existsSync(path.join(koren, "data", "overujeme.json")) ? cti("overujeme.json") : [];
const vystrahy = fs.existsSync(path.join(koren, "data", "vystraha.json")) ? cti("vystraha.json") : { aktivni: null, archiv: [] };
const tipy = fs.existsSync(path.join(koren, "data", "tipy.json")) ? cti("tipy.json") : [];
const nastroje = fs.existsSync(path.join(koren, "data", "oficialni-nastroje.json")) ? cti("oficialni-nastroje.json") : [];

const chyby = [];
const varovani = [];
const druh = (i) => i.druh ?? (i.puvodce ? "pripad" : "reakce");
const platneDatum = (d) => typeof d === "string" && !Number.isNaN(new Date(d).getTime());

// 1. jedinečnost
const ids = new Map(), slugy = new Map();
for (const i of incidenty) {
  ids.set(i.id, (ids.get(i.id) ?? 0) + 1);
  slugy.set(i.slug, (slugy.get(i.slug) ?? 0) + 1);
}
for (const [k, n] of ids) if (n > 1) chyby.push(`duplicitní id ${k} (${n}×)`);
for (const [k, n] of slugy) if (n > 1) chyby.push(`duplicitní slug ${k} (${n}×)`);

// 2. vazby a druhy
for (const i of incidenty) {
  const d = druh(i);
  if (d === "aktualizace" && !slugy.has(i.navazujeNa)) chyby.push(`${i.slug}: aktualizace bez existujícího případu (${i.navazujeNa})`);
  if ((d === "opatreni" || d === "reakce") && i.puvodce) chyby.push(`${i.slug}: ${d} nesmí mít původce`);
  if (d === "pripad" && !i.puvodce) chyby.push(`${i.slug}: případ bez původce (aspoň „neznamy“)`);
  if (!platneDatum(i.datumUdalosti)) chyby.push(`${i.slug}: neplatné datum události`);
  if (i.datumZjisteni && !platneDatum(i.datumZjisteni)) chyby.push(`${i.slug}: neplatné datum zjištění`);
  if (i.datumZjisteni && i.datumZjisteni.slice(0, 10) < i.datumUdalosti.slice(0, 10)) chyby.push(`${i.slug}: zjištění dřív než událost`);
  const sUrl = (i.zdroje ?? []).some((z) => z.url);
  if ((i.jistota === "potvrzeno" || i.jistota === "vysoka") && !sUrl) chyby.push(`${i.slug}: jistota „${i.jistota}“ bez odkazu na zdroj`);

  /*
    Sociální síť sama o sobě nic nedokládá.

    Příspěvek na profilu — i na pravém profilu ministra — je signál, ne důkaz.
    Nedá se z něj ověřit, co se stalo, a u podvrženého profilu ani to, kdo ho
    napsal. Záznam, pod kterým nestojí nic než sítě, proto nesmí mít vysokou
    jistotu ani úřední připsání odpovědnosti.
  */
  const jenSite = (i.zdroje ?? []).length > 0 && (i.zdroje ?? []).every((z) => z.typ === "social");
  if (jenSite) {
    if (i.jistota === "potvrzeno" || i.jistota === "vysoka") {
      chyby.push(`${i.slug}: jistota „${i.jistota}“ jen ze sociálních sítí — ty samy nic nedokládají`);
    }
    if (i.atribuce === "oficialni") {
      chyby.push(`${i.slug}: úřední připsání odpovědnosti jen ze sociálních sítí`);
    }
  }
  if (d === "pripad" && !sUrl) varovani.push(`${i.slug}: případ bez zdroje s URL${i.archivniZaznam ? " (označen jako archivní)" : ""}`);
  if (!i.lidskyOvereno && !i.overeni) varovani.push(`${i.slug}: neprošel lidskou kontrolou — na webu se nezobrazí`);
  /* Úvod skládá mapu a dlaždice z oblastí. Doložený případ bez oblasti by na nich nebyl vidět (23. 12. 2026). */
  if (d === "pripad" && i.overeni !== "neovereno" && Date.now() - new Date(i.datumUdalosti).getTime() < 30 * 86_400_000 && !frontyUdalosti({ kategorie: i.kategorie, titulek: i.kratkyTitulek || i.titulek, sluzby: i.sluzby }).length)
    varovani.push(`${i.slug}: nepatří do žádné oblasti úvodu, mapa ani dlaždice ho neukážou — doplň kategorii`);
  for (const z of i.zdroje ?? []) if (z.url && !/^https?:\/\//.test(z.url)) chyby.push(`${i.slug}: zdroj „${z.nazev}“ má neplatnou adresu`);
  // Neznámý typ zdroje shodí sestavení webu (30. 9. 2026, „uredni“ místo „primary“).
  for (const z of i.zdroje ?? []) if (!["primary", "wire", "media", "local", "analysis", "social"].includes(z.typ)) chyby.push(`${i.slug}: zdroj „${z.nazev}“ má neznámý typ „${z.typ}“`);

  /*
    Dokument vydaný dlouho PŘED událostí ji nemůže dokládat.

    Odkud to pravidlo je: u záznamu o uzavření moldavského vzdušného prostoru
    (8. 9. 2026) stál jako úřední zdroj dokument norské vlády ze 13. 2. 2025 —
    obecné odsouzení narušování moldavského vzdušného prostoru, které tuhle
    událost nepopisuje. V datech u něj přitom bylo napsané datum 9. 9. 2026
    a záznam z něj měl úřední připsání odpovědnosti. Úřední doména, funkční
    odkaz ani HTTP 200 nejsou doklad obsahu.

    Den rozdílu je běžný: agentura píše o chystané cestě večer předtím, jiné
    časové pásmo posune datum. Měsíc a víc už není ta samá věc.
  */
  for (const z of i.zdroje ?? []) {
    if (!z.publikovano || !platneDatum(z.publikovano) || !platneDatum(i.datumUdalosti)) continue;
    const dni = (new Date(i.datumUdalosti).getTime() - new Date(z.publikovano).getTime()) / 86_400_000;
    if (dni > 30) {
      chyby.push(
        `${i.slug}: zdroj „${z.nazev}“ je z ${z.publikovano.slice(0, 10)}, ` +
          `tedy ${Math.round(dni)} dní před událostí (${i.datumUdalosti.slice(0, 10)}) — nemůže ji dokládat`,
      );
    } else if (dni > 1) {
      varovani.push(
        `${i.slug}: zdroj „${z.nazev}“ vyšel ${Math.round(dni)} dní před událostí — ověřit, že ji opravdu popisuje`,
      );
    }
  }

  /*
    Úřední připsání odpovědnosti potřebuje úřední doklad. Bez primárního zdroje
    je to převzaté tvrzení, ne úřední akt — a na webu se přitom počítá do
    „úředně přisouzeno“.
  */
  if (i.atribuce === "oficialni" && !(i.zdroje ?? []).some((z) => z.primarni)) {
    varovani.push(`${i.slug}: úřední připsání odpovědnosti bez primárního zdroje`);
  }
}
/*
  Průběh v Česku (src/lib/zivotni-cyklus.ts, 25. 12. 2026). Podle něj úvod
  říká, že něco trvá nebo skončilo, takže překlep tu nesmí projít.
*/
for (const i of incidenty) {
  const p = i.prubehVCesku;
  if (p == null) continue;
  if (!["probiha", "dopady", "stabilni", "vyreseno"].includes(p.stav)) chyby.push(`${i.slug}: neznámý průběh „${p.stav}“`);
  if (!platneDatum(p.overeno)) chyby.push(`${i.slug}: průběh nemá datum ověření`);
  if (p.kdy !== null && !platneDatum(p.kdy)) chyby.push(`${i.slug}: průběh má neplatné datum`);
  if (p.stav === "vyreseno" && !p.kdy) chyby.push(`${i.slug}: vyřešená událost musí mít datum, kdy dopady skončily`);
  if (!p.veta || p.veta.length > 140) chyby.push(`${i.slug}: průběh potřebuje jednu větu do 140 znaků`);
  if (i.kodZeme !== "CZ" && !(i.zasazeneZeme ?? []).includes("CZ")) chyby.push(`${i.slug}: průběh v Česku u události, která se Česka nedotkla`);
}
/* Text, který mluví na jazykový model nebo skrývá znaky, na web nepatří (nastroje/podvrzene-pokyny.mjs). */
for (const i of incidenty) {
  const p = podvrzenePokyny(textyZaznamu(i));
  if (p.length) chyby.push(`${i.slug}: text ${p.join(" a ")}`);
}
for (const n of nepotvrzene) {
  if (!(n.zdroje ?? []).some((z) => z.url)) varovani.push(`nepotvrzeno/${n.id}: bez zdroje s URL`);
  if (!["vyvraceno", "nepotvrzeno"].includes(n.stav)) chyby.push(`nepotvrzeno/${n.id}: neznámý stav ${n.stav}`);
}
for (const o of opravy) {
  const cil = o.tykaSe;
  /*
    Stažený záznam mezi zveřejněnými není, ale nezmizel — je z něj nepotvrzený
    návrh a na webu je dál vidět. Oprava, která říká, proč byl stažen, na něj
    musí smět ukázat; jinak by nešlo stažení vůbec zveřejnit.
  */
  const ok = slugy.has(cil)
    || navrhy.some((n) => n.slug === cil)
    || cil === "metodika"
    || cil === "pokyny"
    || cil === "historicke-zaznamy"
    || (cil.startsWith("nepotvrzeno/") && nepotvrzene.some((n) => n.id === cil.slice(12)));
  if (!ok) chyby.push(`oprava ${o.id}: neznámý cíl ${cil}`);
  if (!platneDatum(o.datum)) chyby.push(`oprava ${o.id}: neplatné datum`);
}

// 2b. kandidáti: adresa, datum, žádná shoda s už zveřejněným záznamem
const adresyZaznamu = new Set(incidenty.flatMap((i) => (i.zdroje ?? []).map((z) => klicAdresy(z.url))));
const idKandidatu = new Set();
for (const k of kandidati) {
  if (idKandidatu.has(k.id)) chyby.push(`kandidát ${k.id}: duplicitní id`);
  idKandidatu.add(k.id);
  if (!/^https?:\/\//.test(k.zdroj?.url ?? "")) chyby.push(`kandidát ${k.id}: neplatná adresa zdroje`);
  if (!platneDatum(k.zachyceno)) chyby.push(`kandidát ${k.id}: neplatné datum zachycení`);
  if (adresyZaznamu.has(klicAdresy(k.zdroj?.url))) varovani.push(`kandidát ${k.id}: stejná adresa jako zveřejněný záznam — sběr ho příště odloží`);
  if (k.stav !== "ceka" && k.stav !== "vyrizen") chyby.push(`kandidát ${k.id}: neznámý stav ${k.stav}`);
  if (k.stav === "vyrizen" && !k.vyrizeni?.duvod) chyby.push(`kandidát ${k.id}: vyřízený bez důvodu`);
}

// 3. konzistence agregací: součet po zemích = celkem případů
const pripady = incidenty.filter((i) => i.lidskyOvereno && druh(i) === "pripad");
const poZemich = new Map();
for (const i of pripady) poZemich.set(i.kodZeme, (poZemich.get(i.kodZeme) ?? 0) + 1);
const soucet = [...poZemich.values()].reduce((a, b) => a + b, 0);
if (soucet !== pripady.length) chyby.push(`součet případů po zemích (${soucet}) ≠ celkem (${pripady.length})`);

// 3b. právě ověřované zprávy
//
// Tvrdší kontrola než jinde. Je to jediné místo na webu, kde se objevuje
// něco nepotvrzeného; když by tu chyběl úřední protipól, lhůta nebo pokyn
// pro čtenáře, zbyla by z toho holá fáma. Proto chyba, ne varování.
const tedOv = Date.now();
for (const o of overujeme) {
  const kde = `ověřované/${o.slug ?? o.id}`;
  if (!o.lidskyOvereno) chyby.push(`${kde}: bez lidské kontroly — automat sem nic dávat nesmí`);
  if (!Array.isArray(o.kdoHlasi) || o.kdoHlasi.length < 2) {
    chyby.push(`${kde}: musí uvádět aspoň dva nezávislé zdroje, které to hlásí`);
  }
  for (const z of o.kdoHlasi ?? []) {
    if (!z.url || !/^https?:\/\//.test(z.url)) chyby.push(`${kde}: zdroj „${z.nazev}“ bez odkazu`);
  }
  if (!Array.isArray(o.coRikajiUrady) || !o.coRikajiUrady.length) {
    chyby.push(`${kde}: chybí, co k tomu říkají úřady — to je ta ověřená část`);
  }
  if (!o.coDelatTed || o.coDelatTed.length < 15) chyby.push(`${kde}: chybí pokyn, co má čtenář dělat teď`);
  if (!o.kdybyPlatilo || o.kdybyPlatilo.length < 15) chyby.push(`${kde}: chybí, co by to znamenalo, kdyby to platilo`);
  if (!platneDatum(o.zacalo) || !platneDatum(o.uzavritDo)) chyby.push(`${kde}: neplatné datum`);
  else if (new Date(o.uzavritDo) <= new Date(o.zacalo)) chyby.push(`${kde}: lhůta na uzavření nesmí být před začátkem`);
  else if (new Date(o.uzavritDo) - new Date(o.zacalo) > 7 * 86400000) {
    chyby.push(`${kde}: lhůta delší než týden — neuzavřená zpráva se nesmí vléct`);
  }
  if (o.stav !== "overujeme" && !o.jakDopadlo) chyby.push(`${kde}: uzavřeno bez zápisu, jak to dopadlo`);
  if (o.stav === "overujeme" && new Date(o.uzavritDo).getTime() <= tedOv) {
    varovani.push(`${kde}: uplynula lhůta, stáhlo se z přehledu — dopiš, jak to dopadlo`);
  }
}
const zivych = overujeme.filter((o) => o.stav === "overujeme" && new Date(o.uzavritDo).getTime() > tedOv).length;
if (zivych > 3) chyby.push(`právě ověřovaných je ${zivych}; nejvýš 3, jinak se z přehledu stane proud fám`);

// 3c. mimořádná výstraha
//
// Pruh přes celou šířku na každé stránce je to nejsilnější, co web umí říct.
// Proto se kontroluje i tady, ne jen v nástroji, kterým se vyhlašuje: mezi
// vyhlášením a nasazením může soubor sáhnout kdokoli a cokoli.
for (const c of chybyVystrahy(vystrahy.aktivni ?? undefined)) {
  if (vystrahy.aktivni) chyby.push(`výstraha: ${c}`);
}
if (vystrahy.aktivni) {
  const stari = (Date.now() - new Date(vystrahy.aktivni.overeno).getTime()) / 3_600_000;
  // Výstraha, kterou nikdo dva dny nepotvrdil, přestává být zprávou o dnešku.
  if (stari > 48) varovani.push(`výstraha platí ${Math.round(stari / 24)} dní bez nového ověření — potvrď ji, nebo sundej`);
}
for (const a of vystrahy.archiv ?? []) {
  if (!a.procSundano) chyby.push(`výstraha v archivu (${a.klic}): chybí, proč se sundala`);
}

// 3d. tipy k přípravě
//
// Tip jde i do telegramového kanálu, takže platí totéž co pro záznam: bez
// doloženého zdroje ven nesmí. A musí být krátký — tip na deset vět nikdo
// nepřečte a v kanálu zabere celou obrazovku.
for (const t of tipy) {
  const kde = `tip/${t.klic ?? "?"}`;
  if (!t.klic || !t.nadpis || !t.text || !t.kdy) chyby.push(`${kde}: chybí klíč, nadpis, text nebo datum`);
  if (!(t.zdroje ?? []).some((z) => /^https?:\/\//.test(z?.url ?? ""))) chyby.push(`${kde}: bez zdroje s adresou`);
  if (t.kdy && !platneDatum(t.kdy)) chyby.push(`${kde}: neplatné datum`);
  if ((t.text ?? "").length > 400) chyby.push(`${kde}: text je delší než 400 znaků`);
  // Body (24. 11. 2026): přehledně a stručně — nejvýš šest, každý do 160 znaků.
  if (t.body !== undefined) {
    if (!Array.isArray(t.body) || t.body.length > 6) chyby.push(`${kde}: bodů musí být nejvýš šest`);
    for (const b of Array.isArray(t.body) ? t.body : []) if (typeof b !== "string" || !b.trim() || b.length > 160) chyby.push(`${kde}: bod je prázdný nebo delší než 160 znaků („${String(b).slice(0, 40)}…“)`);
  }
  if (t.odeslat !== undefined && Number.isNaN(new Date(t.odeslat).getTime())) chyby.push(`${kde}: neplatný čas odeslání`);
  if (/\b(odjeďte|utíkejte|vyberte hotovost|nakupte|zásobte se)\b/i.test(`${t.nadpis ?? ""} ${t.text ?? ""} ${(Array.isArray(t.body) ? t.body : []).join(" ")}`)) {
    chyby.push(`${kde}: tip radí, co má člověk dělat v krizi — to tenhle web nedělá`);
  }
}

// 3e. výpadky úřadů (11. 12. 2026) — služba občanům stojí na zdrojích.
//
// Každý úřad i celostátní položka musí mít zdroj s adresou; kraj musí sedět,
// jinak by dlaždice krajů počítaly špatně.
{
  const KRAJE_CR = ["Hlavní město Praha", "Středočeský", "Jihočeský", "Plzeňský", "Karlovarský", "Ústecký", "Liberecký", "Královéhradecký", "Pardubický", "Vysočina", "Jihomoravský", "Olomoucký", "Zlínský", "Moravskoslezský"];
  const soubor = path.join(koren, "data", "vypadky-uradu.json");
  const vyp = fs.existsSync(soubor) ? JSON.parse(fs.readFileSync(soubor, "utf-8")) : { udalosti: [] };
  for (const u of vyp.udalosti ?? []) {
    const kde = `výpadky/${u.klic ?? "?"}`;
    if (!u.klic || !u.nazev || !u.kratce || !u.shrnuti || !platneDatum(u.od)) chyby.push(`${kde}: chybí klíč, název, krátká věta, shrnutí nebo datum`);
    for (const c of u.celostatni ?? []) if (!(c.zdroje ?? []).some((z) => /^https:\/\//.test(z?.url ?? ""))) chyby.push(`${kde}/${c.klic}: celostátní položka bez zdroje`);
    for (const x of u.urady ?? []) {
      if (!KRAJE_CR.includes(x.kraj)) chyby.push(`${kde}/${x.obec}: neznámý kraj „${x.kraj}“`);
      if (!/^https:\/\//.test(x.zdroj?.url ?? "")) chyby.push(`${kde}/${x.obec}: úřad bez zdroje`);
    }
    if (u.stav === "probiha" && u.aktualizovano && Date.now() - new Date(u.aktualizovano).getTime() > 24 * 3_600_000) varovani.push(`${kde}: probíhající výpadek neaktualizovaný přes 24 hodin`);
  }
}

// 4. stáří ověření
const ted = Date.now();
for (const [nazev, sada] of [["právní stav", pravni], ["NATO", nato], ["provoz", provoz]]) {
  for (const p of sada.polozky) {
    if (!p.overeno) { varovani.push(`${nazev}/${p.klic}: nikdy neověřeno`); continue; }
    const h = (ted - new Date(p.overeno).getTime()) / 3_600_000;
    if (h > 72) varovani.push(`${nazev}/${p.klic}: ověření staré ${Math.round(h / 24)} dní`);
  }
}

// 4b. odmítnuté zprávy — pracovní přehled, ne archiv
//
// Je to podklad pro člověka. Hlídá se hlavně to, aby nepřerostl: soubor je
// v gitu a přehled, který se nedá projít, nikdo neprojde.
const cestaOdmitnutych = path.join(koren, "data", "fronta", "odmitnute.json");
if (fs.existsSync(cestaOdmitnutych)) {
  let odmitnute = [];
  try {
    odmitnute = JSON.parse(fs.readFileSync(cestaOdmitnutych, "utf-8"));
  } catch {
    chyby.push("data/fronta/odmitnute.json nejde přečíst");
  }
  if (!Array.isArray(odmitnute)) chyby.push("data/fronta/odmitnute.json není pole");
  else {
    if (odmitnute.length > 500) chyby.push(`odmítnutých je ${odmitnute.length}; strop je 500, jinak to nikdo neprojde`);
    const adresy = new Set();
    for (const o of odmitnute) {
      const kde = `odmítnutá ${o.id ?? "bez id"}`;
      if (!o.id || !o.titulek || !o.zdroj?.url) { chyby.push(`${kde}: chybí id, titulek nebo odkaz`); continue; }
      if (adresy.has(o.zdroj.url)) chyby.push(`${kde}: stejná adresa je v přehledu dvakrát`);
      adresy.add(o.zdroj.url);
      if (!["vylouceno-tematem", "bez-skutku", "bez-mista", "jen-projev", "minulost", "souhrn-dne"].includes(o.duvod)) {
        chyby.push(`${kde}: neznámý důvod odmítnutí „${o.duvod}“`);
      }
      if (o.posouzeni && !["vysoke", "stredni", "zadne"].includes(o.posouzeni.podezreni)) {
        chyby.push(`${kde}: neznámá míra podezření „${o.posouzeni.podezreni}“`);
      }
      // Odmítnutá zpráva nikdy nesmí být zároveň zveřejněným záznamem.
      if (adresyZaznamu.has(klicAdresy(o.zdroj.url))) chyby.push(`${kde}: tahle adresa už je zveřejněný záznam`);
    }
    const vazne = odmitnute.filter((o) => o.posouzeni?.podezreni === "vysoke").length;
    if (vazne) varovani.push(`odmítnutých označených jako vážné: ${vazne} — projít ve správě`);
    const neposouzene = odmitnute.filter((o) => !o.posouzeni).length;
    if (neposouzene) varovani.push(`neposouzených odmítnutých: ${neposouzene}`);
  }
}

// 5. překlady rozhraní
//
// Klíčem je česká věta, takže chybějící překlad nikdy nevyrobí prázdné místo —
// zobrazí se čeština. Hlídá se proto úplnost jako varování, ne jako chyba:
// rozestavěný překlad nesmí zastavit nasazení bezpečnostního webu.
const dirUi = path.join(koren, "data", "preklady", "ui");
if (fs.existsSync(path.join(dirUi, "zdroj.json"))) {
  const zdrojVet = JSON.parse(fs.readFileSync(path.join(dirUi, "zdroj.json"), "utf-8"));
  const jazyky = JSON.parse(fs.readFileSync(path.join(koren, "data", "preklady", "jazyky.json"), "utf-8"));
  if (!Array.isArray(zdrojVet) || !zdrojVet.length) varovani.push("zdroj překladů je prázdný — spusť nastroje/vytez-preklady.mjs --zapis");

  for (const j of jazyky) {
    const soubor = path.join(dirUi, `${j.kod}.json`);
    if (!fs.existsSync(soubor)) { chyby.push(`jazyk ${j.kod} nemá soubor data/preklady/ui/${j.kod}.json`); continue; }
    const slovnik = JSON.parse(fs.readFileSync(soubor, "utf-8"));
    const chybi = zdrojVet.filter((v) => !String(slovnik[v] ?? "").trim());
    const navic = Object.keys(slovnik).filter((k) => !zdrojVet.includes(k));
    if (chybi.length) varovani.push(`překlad ${j.kod}: chybí ${chybi.length} z ${zdrojVet.length} vět (zobrazí se česky)`);
    if (navic.length) varovani.push(`překlad ${j.kod}: ${navic.length} vět navíc, které už v kódu nejsou`);
  }
}

/*
  Záznam, u kterého se nedá zjistit, kdy se to stalo.

  Sběr vytahuje zprávy i z obyčejných výpisů na stránkách úřadů a ty datum
  vydání nemusí mít. Do 20. 9. 2026 se taková zpráva zapsala s datem
  zachycení, takže na webu vypadala jako dnešní — a jednou takhle prošlo
  hlášení estonské policie z roku 2024. Sběr teď datum z výpisu čte a co
  nepřečte, nechává prázdné.

  Tady se hlídá následek: záznam, jehož žádný zdroj nenese datum vydání,
  má datum události odněkud, kde se nedá ověřit.
*/
for (const i of incidenty) {
  if ((i.zdroje ?? []).some((z) => z.publikovano)) continue;
  varovani.push(`${i.slug}: žádný zdroj nenese datum vydání — datum události se nedá ověřit`);
}

/*
  Zdroj, který se tváří jako úřední, ale adresa vede jinam.

  U automaticky zveřejněného záznamu je to chyba, ne poznámka: zveřejnil se
  právě proto, že u sebe úřední zdroj měl. Přesně takhle se 20. 9. 2026 na web
  dostal dron v Rumunsku doložený zrcadlem tiskové zprávy na globalsecurity.org.

  U záznamu, který četl člověk, je to varování — ten za obsah ručí sám a
  seznam úředních domén nebude nikdy úplný.
*/
for (const i of incidenty) {
  const falesne = falesneUredni(i.zdroje ?? []);
  if (!falesne.length) continue;
  const vypis = falesne.map((z) => z.url).join(", ");
  if (i.overeni === "automaticke") {
    chyby.push(`${i.slug}: zveřejněno automaticky na zdroj označený jako úřední, který úřední není — ${vypis}`);
  } else {
    varovani.push(`${i.slug}: zdroj označený jako úřední nevede na úřad — ${vypis}`);
  }
}

/*
  Záznam zveřejněný jako neověřený úředně (rozhodnutí provozovatelky
  23. 9. 2026). Stojí jen na redakcích, takže nesmí vypadat jistěji, než je:
  dvě nezávislé redakce (dvě různé domény), jistota nejvýš střední a žádné
  hodnocení projektu. Jinak by se z neověřené zprávy stal tichý fakt.
*/
for (const i of incidenty) {
  if (i.overeni !== "neovereno") continue;
  /* Dvě redakce; s napadenou redakcí mezi zdroji tři, napodobenina se nepočítá (4. 11. 2026, data/napadane-redakce.json). */
  const potreba = potrebnychRedakci(i.zdroje ?? []);
  const redakci = nezavisleRedakce(i.zdroje ?? []);
  if (redakci < potreba) chyby.push(`${i.slug}: neověřený záznam potřebuje aspoň ${potreba === 3 ? "tři" : "dvě"} nezávislé redakce (různé domény), má ${redakci}`);
  for (const z of i.zdroje ?? []) if (jeFalesnaRedakce(z)) chyby.push(`${i.slug}: zdroj je napodobenina redakce — ${z.url}`);
  if (i.jistota === "potvrzeno" || i.jistota === "vysoka") chyby.push(`${i.slug}: neověřený záznam nesmí mít jistotu „${i.jistota}“`);
  if (i.vyznam) chyby.push(`${i.slug}: neověřený záznam nesmí nést hodnocení projektu`);
  if (i.lidskyOvereno) chyby.push(`${i.slug}: neověřený záznam nemůže být zároveň lidsky ověřený`);
  if (i.atribuce === "oficialni") chyby.push(`${i.slug}: neověřený záznam nemůže mít úřední atribuci`);
}

/*
  Opatření zemí (data/opatreni-zemi.json). Stav „ano", „částečně" i „ne" je
  tvrzení o státu, a tak bez odkazu na zdroj neprojde. „ne" navíc říká, že
  země opatření NEMÁ — to smí stát jen na výslovném zdroji, jinak je to
  „nedohledáno" (null).
*/
if (fs.existsSync(path.join(koren, "data", "opatreni-zemi.json"))) {
  const op = cti("opatreni-zemi.json");
  const klice = new Set(op.opatreni.map((o) => o.klic));
  for (const [kod, polozky] of Object.entries(op.zeme)) {
    for (const p of polozky) {
      const kde = `opatření ${kod}/${p.klic}`;
      if (!klice.has(p.klic)) chyby.push(`${kde}: opatření mimo výčet`);
      if (p.stav !== null && !/^https:\/\//.test(p.zdroj?.url ?? "")) chyby.push(`${kde}: stav „${p.stav}" bez https zdroje`);
      if (p.stav !== null && !p.popis) chyby.push(`${kde}: stav bez popisu`);
    }
  }
}

/* ---------- zásady textu (CLAUDE.md, pravidlo č. 0.5 a 0.6) ---------- */
{
  const kolekce = [
    ["záznam", incidenty, (x) => x.slug, (x) => x.zdroje],
    ["neprošlý", nepotvrzene, (x) => x.id, (x) => x.zdroje],
    ["návrh", navrhy, (x) => x.id ?? x.slug, (x) => x.zdroje],
    ["ověřujeme", overujeme, (x) => x.slug, (x) => x.kdoHlasi],
    ["kandidát", kandidati, (x) => x.id, (x) => (x.zdroj ? [x.zdroj] : [])],
  ];
  for (const [co, seznam, klic, zdroje] of kolekce) {
    for (const x of seznam ?? []) {
      for (const z of zdroje(x) ?? []) {
        if (jeSankcionovane(z?.url)) chyby.push(`${co} ${klic(x)}: zdroj ze sankčního seznamu EU (${z.url}) — uveďte to podle jiného média`);
      }
      if (co === "kandidát") continue;
      const text = [x.titulek, x.kratkyTitulek, x.coSeHlasi, ...(x.fakta ?? []), ...(x.neznameho ?? []), x.vyznam].filter(Boolean).join(" ");
      const n = nalepkyVTextu(text);
      if (n.length) varovani.push(`${co} ${klic(x)}: hanlivá nálepka (${n.join(", ")}) — jen jako doslovná citace s původcem, jinak přepsat`);
    }
  }
}

// výstup
const shrnuti = `záznamů ${incidenty.length} (případů ${pripady.length}, aktualizací ${incidenty.filter((i) => druh(i) === "aktualizace").length}, opatření ${incidenty.filter((i) => druh(i) === "opatreni").length}, reakcí ${incidenty.filter((i) => druh(i) === "reakce").length}), neprošlých ${nepotvrzene.length}, oprav ${opravy.length}, kandidátů ${kandidati.length}, ověřovaných ${overujeme.length}`;
/* ---------- praktický dopad a dopad na ČR: jen vyplněné a doložené ---------- */
const https = (u) => typeof u === "string" && /^https:\/\//.test(u);
for (const z of [...incidenty, ...navrhy]) {
  /* Neznámé vyšetřování nechalo na webu prázdné políčko (30. 12. 2026). */
  if (z.stav && !["probiha", "uzavreno", "obvineni", "bez-vysetrovani", "neuvedeno"].includes(z.stav)) chyby.push(`${z.slug ?? z.id}: neznámý stav vyšetřování „${z.stav}“`);
  for (const ch of chybyOtazek(z)) chyby.push(`${z.slug ?? z.id}: ${ch}`);
  const d = z.praktickyDopad;
  if (d) {
    if (!platneDatum(d.overeno)) chyby.push(`${z.slug ?? z.id}: praktickyDopad bez platného data ověření`);
    for (const x of d.dalsiInfo ?? []) if (!https(x?.url)) chyby.push(`${z.slug ?? z.id}: praktickyDopad.dalsiInfo bez https adresy`);
    for (const x of d.coDoporucujeUrad ?? []) if (!x?.kdo || !https(x?.url)) chyby.push(`${z.slug ?? z.id}: doporučení úřadu bez jména nebo odkazu`);
    const neco = ["coJePotvrzeno", "coMuzeBytOvlivneno", "coFunguje", "coNefunguje", "coUdelat", "coNedelat"].some((k) => (d[k] ?? []).length);
    if (!neco) chyby.push(`${z.slug ?? z.id}: praktickyDopad je prázdná šablona — buď vyplnit, nebo pole vynechat`);
  }
  const c = z.dopadNaCr;
  if (c) {
    if (!["zadny", "mozny", "potvrzeny"].includes(c.stav)) chyby.push(`${z.slug ?? z.id}: dopadNaCr.stav mimo číselník`);
    if (!platneDatum(c.overeno)) chyby.push(`${z.slug ?? z.id}: dopadNaCr bez platného data ověření`);
    if (!c.procRelevantni || !c.dopad || !c.sledujeme) chyby.push(`${z.slug ?? z.id}: dopadNaCr má prázdnou část`);
    if (z.kodZeme === "CZ") varovani.push(`${z.slug ?? z.id}: dopadNaCr u události v Česku — pole je pro zahraniční`);
  }
}

/* ---------- bezpečnost obsahu: souřadnice, pohyb jednotek, přístupy ---------- */
for (const z of [...incidenty, ...navrhy, ...nepotvrzene]) {
  for (const n of zkontrolujZaznam(z)) {
    const zprava = `${z.slug ?? z.id}: ${n.proc} („${n.ukazka}…“)`;
    if (n.zavaznost === "chyba") chyby.push(zprava); else varovani.push(zprava);
  }
}

/* ---------- katalog oficiálních nástrojů ---------- */
for (const n of nastroje) {
  for (const k of ["iosUrl", "androidUrl", "webUrl", "oficialniZdroj"]) if (n[k] != null && !https(n[k])) chyby.push(`nástroj ${n.id}: ${k} není https`);
  if (n.iosUrl && !/^https:\/\/apps\.apple\.com\//.test(n.iosUrl)) chyby.push(`nástroj ${n.id}: iosUrl nevede na App Store`);
  if (n.androidUrl && !/^https:\/\/play\.google\.com\//.test(n.androidUrl)) chyby.push(`nástroj ${n.id}: androidUrl nevede na Google Play`);
  if (n.overeno != null && !platneDatum(n.overeno)) chyby.push(`nástroj ${n.id}: overeno není datum`);
  if (n.stav === "overeno" && !n.overeno) chyby.push(`nástroj ${n.id}: stav „overeno“ bez data ověření`);
  if (n.stav !== "obecne" && !n.oficialniZdroj) chyby.push(`nástroj ${n.id}: chybí oficiální zdroj`);
  if (/\[DOPLNIT\]/.test(JSON.stringify(n))) chyby.push(`nástroj ${n.id}: zástupný text`);
}

/* ---------- ověřované: podstata do nadpisu ---------- */
for (const o of overujeme) if (o.stav === "overujeme" && !o.kratce) varovani.push(`ověřujeme ${o.id}: chybí kratce (podstata do nadpisu boxu)`);

/* ---------- řeči bez skutku ve frontě ---------- */
for (const k of kandidati) if (k.stav === "ceka" && jeJenProjev(k.titulek)) varovani.push(`kandidát ${k.id}: jen projev bez rozhodnutí — odepsat („${String(k.titulek).slice(0, 60)}…“)`);

/* ---------- souhrn situace pod nadpisem ---------- */
if (fs.existsSync(path.join(koren, "data", "souhrn-situace.json"))) {
  const souhrn = cti("souhrn-situace.json");
  for (const c of chybySouhrnu(souhrn)) chyby.push(`souhrn situace: ${c}`);
  const idZaznamu = new Set(incidenty.map((i) => i.id));
  for (const id of souhrn.podklady ?? []) if (!idZaznamu.has(id)) varovani.push(`souhrn situace: podklad ${id} není zveřejněný záznam`);
}

/* ---------- Rychlý přehled: meze čerstvosti a nová pole (26. 9. 2026) ---------- */
{
  const k = cti("cerstvost-zdroju.json");
  const beh = fs.existsSync(path.join(koren, "data", "fronta", "posledni-beh.json")) ? cti("fronta/posledni-beh.json") : null;
  const zname = new Set((beh?.zdroje ?? []).map((z) => z.klic));
  if (!(k.beh?.zpozdenoPoMin < k.beh?.nelzePotvrditPoMin)) chyby.push("cerstvost-zdroju: beh.zpozdenoPoMin musí být menší než nelzePotvrditPoMin");
  if (!k.skupiny?.some((sk) => sk.zasadni)) chyby.push("cerstvost-zdroju: žádná skupina není zásadní — hlavní souhrn by neměl z čeho vycházet");
  const videne = new Set();
  for (const sk of k.skupiny ?? []) {
    if (!(sk.zpozdenoPoMin < sk.nedostupnePoMin)) chyby.push(`cerstvost-zdroju/${sk.klic}: zpozdenoPoMin musí být menší než nedostupnePoMin`);
    if (!sk.proc) chyby.push(`cerstvost-zdroju/${sk.klic}: chybí zdůvodnění mezí (proc)`);
    for (const z of sk.zdroje ?? []) {
      if (videne.has(z)) chyby.push(`cerstvost-zdroju: zdroj ${z} je ve dvou skupinách`);
      videne.add(z);
      if (zname.size && !zname.has(z)) varovani.push(`cerstvost-zdroju: zdroj ${z} sběr nezná — v přehledu bude „nedostupný“`);
    }
  }
  for (const z of zname) if (!videne.has(z)) varovani.push(`cerstvost-zdroju: zdroj ${z} není v žádné skupině — přehled ho neukáže`);

  const KRAJE = new Set(["Hlavní město Praha", "Středočeský", "Jihočeský", "Plzeňský", "Karlovarský", "Ústecký", "Liberecký", "Královéhradecký", "Pardubický", "Vysočina", "Jihomoravský", "Olomoucký", "Zlínský", "Moravskoslezský"]);
  const vs = cti("vystraha.json");
  for (const v of [vs.aktivni, ...(vs.archiv ?? [])].filter(Boolean)) {
    const kde = `výstraha ${v.klic}`;
    if (v.vydavatel && !/^https:\/\//.test(v.originalUrl ?? "")) chyby.push(`${kde}: vydavatel bez odkazu na originál — jako oficiální se nesmí ukázat`);
    if (v.pokyn && !v.vydavatel) chyby.push(`${kde}: pokyn bez vydavatele — pokyn smí být jen doslova z originálu`);
    for (const kraj of v.uzemi?.kraje ?? []) if (!KRAJE.has(kraj)) chyby.push(`${kde}: neznámý kraj „${kraj}“`);
    if (v.platiOd && v.platiDo && v.platiOd > v.platiDo) chyby.push(`${kde}: platiOd je po platiDo`);
  }
  for (const n of cti("nepotvrzeno.json")) {
    const o = n.oznacenoUradem;
    if (o && (!o.vydavatel || !/^https:\/\//.test(o.url ?? "") || !platneDatum(o.kdy))) chyby.push(`nepotvrzeno/${n.id}: označení úřadem bez vydavatele, odkazu nebo data`);
  }
}

/* ---------- mimořádné signály redakce (pravidlo č. 4, výjimka b) ---------- */
/* Pojistky, aby výjimka zůstala malá: nejvýš 14 dní, doložený záznam, povinně řečené meze. */
if (fs.existsSync(path.join(koren, "data", "mimoradne-signaly.json"))) {
  const slugyZaznamu = new Set(incidenty.map((i) => i.slug));
  for (const sg of cti("mimoradne-signaly.json").signaly ?? []) {
    const kde = `mimořádný signál ${sg.id ?? "?"}`;
    if (!sg.id || !sg.kratce || !sg.proc || !sg.mez) { chyby.push(`${kde}: chybí id, kratce, proc nebo mez`); continue; }
    if (!platneDatum(sg.vyhodnoceno) || !platneDatum(sg.platiDo)) { chyby.push(`${kde}: neplatné datum`); continue; }
    const dni = (new Date(sg.platiDo).getTime() - new Date(sg.vyhodnoceno).getTime()) / 86_400_000;
    if (dni <= 0 || dni > 14) chyby.push(`${kde}: platnost musí být 0–14 dní (je ${dni.toFixed(1)})`);
    if (sg.zaznam && !slugyZaznamu.has(sg.zaznam)) chyby.push(`${kde}: záznam ${sg.zaznam} není zveřejněný`);
    if (!/nemusí být pravdiv|neověřen/i.test(sg.mez)) chyby.push(`${kde}: mez musí říct, že tvrzení nemusí být pravdivé`);
    if (!/není to předpověď/i.test(sg.mez)) chyby.push(`${kde}: mez musí říct, že nejde o předpověď (pravidlo č. 3c)`);
  }
}

/*
  Tatáž událost dvakrát (31. 10. 2026). Polský Starlink i přeřezané kabely
  v Lotyšsku byly 24. 9. zveřejněné dvakrát a lotyšský případ se počítal
  dvakrát. Zveřejnění to teď nepustí; tady se hlídá i ruční zápis.
  Varování, ne chyba: podobnost je odhad a rozhodne člověk.
*/
{
  const pripadyKontrola = incidenty.filter((i) => (i.druh ?? "pripad") === "pripad");
  const videno = new Set();
  for (const i of pripadyKontrola) {
    const d = podobnaUdalost(i, pripadyKontrola.filter((x) => x.id !== i.id));
    if (!d || videno.has(d.id)) continue;
    videno.add(i.id);
    varovani.push(`${i.slug}: nejspíš tatáž událost jako ${d.slug} — sloučit, nebo vést jako aktualizaci`);
  }
}

console.log(`Kontrola dat: ${shrnuti}`);
for (const v of varovani) console.log(`  varování: ${v}`);
for (const c of chyby) console.log(`  CHYBA: ${c}`);
console.log(`${chyby.length} chyb, ${varovani.length} varování`);
process.exit(chyby.length ? 1 : 0);
