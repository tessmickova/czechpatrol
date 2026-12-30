#!/usr/bin/env node
/*
  Obrys Evropy pro úvod (22. 12. 2026).

  Jednorázový nástroj: mapa se nemění, takže se její výsledek ukládá do
  repozitáře a sestavení webu nic nestahuje. Spouští se jen při změně výřezu:

    mkdir /tmp/mapa && cd /tmp/mapa
    npm pack world-atlas@2.0.2 topojson-client@3.1.0
    for f in *.tgz; do tar xzf $f --one-top-level=${f%.tgz}; done
    node <repozitář>/nastroje/mapa-evropy.mjs /tmp/mapa

  Podklad je Natural Earth (volné dílo, docs/SITUACNI-MAPA-NAVRH.md, E.1).

  Dvě věci, které se nesmí ztratit (hlídá testy/mapa-evropy.test.ts):
  - KRYM JE UKRAJINA. Natural Earth kreslí Krym podle faktické kontroly jako
    Rusko; tady se vrací k Ukrajině podle mezinárodního práva a postoje Česka.
  - Severní Kypr není samostatný stát, kreslí se s Kyprem.

  Mapa ukazuje jen celé země. Místa, souřadnice ani pohyby na ni nepatří
  (docs/BEZPECNOST-OBSAHU.md).
*/
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [slozka] = process.argv.slice(2);
if (!slozka) { console.error("Chybí složka s rozbaleným world-atlas a topojson-client (viz komentář v souboru)."); process.exit(1); }
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const topo = createRequire(import.meta.url)(path.resolve(slozka, "topojson-client-3.1.0/package/dist/topojson-client.js"));
const T = JSON.parse(fs.readFileSync(path.resolve(slozka, "world-atlas-2.0.2/package/countries-50m.json"), "utf-8"));

const ISO = { 203: "CZ", 616: "PL", 276: "DE", 703: "SK", "040": "AT", 348: "HU", 642: "RO", 100: "BG", 804: "UA", 643: "RU", 112: "BY", 440: "LT", 428: "LV", 233: "EE", 246: "FI", 752: "SE", 578: "NO", 208: "DK", 528: "NL", "056": "BE", 442: "LU", 250: "FR", 756: "CH", 380: "IT", 724: "ES", 620: "PT", 826: "GB", 372: "IE", 352: "IS", 705: "SI", 191: "HR", "070": "BA", 688: "RS", 499: "ME", "008": "AL", 807: "MK", 300: "GR", 792: "TR", 498: "MD", 196: "CY", 268: "GE", 470: "MT", "020": "AD", 438: "LI", 504: "MA", "012": "DZ", 788: "TN", 760: "SY", 422: "LB", 368: "IQ", 398: "KZ" };
const kod = (g) => ISO[g.id] ?? ({ Kosovo: "XK", "N. Cyprus": "CY" })[g.properties.name] ?? null;
const skupiny = {};
for (const g of T.objects.countries.geometries) { const k = kod(g); if (k) (skupiny[k] ??= []).push(g); }

const polygony = (g) => (g.type === "Polygon" ? [g.arcs] : g.arcs);
const obrys = (a) => topo.feature(T, { type: "Polygon", arcs: a }).geometry.coordinates[0];
const jeKrym = (a) => { const r = obrys(a), x = r.map((p) => p[0]), y = r.map((p) => p[1]); return Math.min(...x) > 32 && Math.max(...x) < 37 && Math.min(...y) > 44 && Math.max(...y) < 46.6; };
const krym = polygony(skupiny.RU[0]).filter(jeKrym);
if (krym.length !== 1) throw new Error(`Čekal jsem jeden polygon Krymu, našel jsem ${krym.length}. Mapa se nesmí vyrobit bez kontroly.`);
skupiny.RU = [{ type: "MultiPolygon", arcs: polygony(skupiny.RU[0]).filter((a) => !jeKrym(a)) }];
skupiny.UA.push({ type: "MultiPolygon", arcs: krym });

/* Lambertova azimutální plochojevná se středem u Česka: Česko je uprostřed a sever se neroztahuje. */
const R = Math.PI / 180, L0 = 17 * R, F0 = 52 * R, M = 1000 / 0.62;
const promitni = ([l, f]) => {
  const dl = l * R - L0, fi = f * R;
  const k = Math.sqrt(2 / (1 + Math.sin(F0) * Math.sin(fi) + Math.cos(F0) * Math.cos(fi) * Math.cos(dl)));
  return [k * Math.cos(fi) * Math.sin(dl) * M - X0, -k * (Math.cos(F0) * Math.sin(fi) - Math.sin(F0) * Math.cos(fi) * Math.cos(dl)) * M - Y0];
};
/** Výřez: od Portugalska po Kypr a východ Ukrajiny, od Laponska po Maltu (31. 12. 2026; do té doby na mapě Pyrenejský poloostrov chyběl). Rozměr opakuje tabule.module.css, hlídá to test. */
const X0 = -600, Y0 = -420, SIRKA = 1045, VYSKA = 885;

const zjednodus = (b, e) => {
  if (b.length < 3) return b;
  const a = b[0], c = b[b.length - 1], dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy);
  let max = 0, kde = 0;
  for (let i = 1; i < b.length - 1; i++) {
    const v = d < 1e-6 ? Math.hypot(b[i][0] - a[0], b[i][1] - a[1]) : Math.abs(dy * b[i][0] - dx * b[i][1] + c[0] * a[1] - c[1] * a[0]) / d;
    if (v > max) { max = v; kde = i; }
  }
  return max > e ? [...zjednodus(b.slice(0, kde + 1), e).slice(0, -1), ...zjednodus(b.slice(kde), e)] : [a, c];
};
const orizni = (b) => {
  const O = 6; // malý přesah, ať okraj výřezu nemá obrys
  const hrany = [[(p) => p[0] >= -O, 0, -O], [(p) => p[0] <= SIRKA + O, 0, SIRKA + O], [(p) => p[1] >= -O, 1, -O], [(p) => p[1] <= VYSKA + O, 1, VYSKA + O]];
  for (const [uvnitr, osa, mez] of hrany) {
    const n = [];
    b.forEach((p, i) => {
      const q = b[(i + 1) % b.length], t = (mez - p[osa]) / (q[osa] - p[osa]);
      const prusecik = osa ? [p[0] + (q[0] - p[0]) * t, mez] : [mez, p[1] + (q[1] - p[1]) * t];
      if (uvnitr(p)) { n.push(p); if (!uvnitr(q)) n.push(prusecik); } else if (uvnitr(q)) n.push(prusecik);
    });
    b = n;
    if (!b.length) break;
  }
  return b;
};
const plocha = (b) => Math.abs(b.reduce((s, p, i) => { const q = b[(i + 1) % b.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const doCesty = (b) => {
  const c = b.map((p) => p.map(Math.round));
  let d = `M${c[0]}`;
  for (let i = 1; i < c.length; i++) { const x = c[i][0] - c[i - 1][0], y = c[i][1] - c[i - 1][1]; if (x || y) d += `l${x},${y}`; }
  return `${d}z`.replace(/,-/g, "-");
};

/* Značka stojí tam, kde by ji čtenář hledal; těžiště členitých zemí padá do moře. */
const ZNACKY = { NO: [9.6, 61.2], SE: [15, 59.8], FI: [26, 62.6], DK: [9.3, 56], EE: [25.8, 58.8], LV: [25.4, 56.8], LT: [24.6, 55.6], GB: [-1.4, 52.9], IE: [-8, 53.2], NL: [5.6, 52.3], BE: [4.6, 50.7], LU: [6.1, 49.8], DE: [10.2, 51.2], PL: [19.3, 52.2], CZ: [15.3, 49.8], SK: [19.6, 48.7], AT: [14.3, 47.5], CH: [8.2, 46.8], HU: [19.4, 47.1], FR: [2.6, 47], ES: [-3.6, 40.3], PT: [-8, 39.6], IT: [12.4, 42.9], SI: [14.8, 46.1], HR: [16.3, 45.5], BA: [17.8, 44.2], RS: [20.8, 44], ME: [19.3, 42.8], XK: [20.9, 42.6], AL: [20, 41.1], MK: [21.7, 41.6], GR: [22.4, 39.4], BG: [25.2, 42.7], RO: [25, 45.9], MD: [28.6, 47.2], UA: [31.2, 49], BY: [28, 53.5], RU: [34.5, 55], TR: [32.5, 39.4], CY: [33.2, 35], MT: [14.4, 35.9], GE: [42, 42.2], "EU": [4.6, 50.7] };
/** Místa bez vlastní země: moře a Kaliningrad (patří k Rusku, na mapě je jinde). */
const MISTA = { VALKA: [30, 50.4], XB: [19.4, 57.4], XC: [34, 43.6], XN: [3.2, 56], KGD: [20.2, 54.6] };

const zeme = {};
for (const [k, g] of Object.entries(skupiny)) {
  let d = "";
  for (const p of topo.merge(T, g).coordinates) {
    let b = p[0].filter(([l]) => l > -60 && l < 75);
    if (b.length < 4) continue;
    b = orizni(b.map(promitni));
    if (b.length < 3 || (plocha(b) < 14 && !["MT", "LU", "LI", "AD"].includes(k))) continue;
    const h = Math.floor(b.length / 2);
    b = [...zjednodus(b.slice(0, h + 1), 0.9).slice(0, -1), ...zjednodus(b.slice(h), 0.9)];
    if (b.length > 2) d += doCesty(b);
  }
  if (d) zeme[k] = { d };
}
/*
  Kaliningrad patří k Rusku, ale na mapě je to jiné místo než Moskva: událost
  odtud nesmí rozsvítit celé Rusko.
*/
const rozsah = (a) => { const r = obrys(a), x = r.map((p) => p[0]), y = r.map((p) => p[1]); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; };
const kgd = polygony(skupiny.RU[0]).find((a) => { const [x0, x1, y0, y1] = rozsah(a); return x0 > 19 && x1 < 23.5 && y0 > 54 && y1 < 55.6; });
if (!kgd) throw new Error("V podkladu chybí Kaliningrad.");
const bod = (m) => promitni(m).map(Math.round);
for (const [k, m] of Object.entries(ZNACKY)) { const [x, y] = bod(m); if (x > 0 && x < SIRKA && y > 0 && y < VYSKA) (zeme[k] ??= {}).znacka = [x, y]; }
const vystup = { _poznamka: "Vyrábí nastroje/mapa-evropy.mjs z Natural Earth (volné dílo). Neupravovat ručně. Krym je Ukrajina.", sirka: SIRKA, vyska: VYSKA, zeme, mista: Object.fromEntries(Object.entries(MISTA).map(([k, m]) => [k, { znacka: bod(m), ...(k === "KGD" ? { d: doCesty(zjednodus(obrys(kgd).map(promitni), 0.6)) } : {}) }])) };
fs.writeFileSync(path.join(KOREN, "src/lib/uvod/mapa-evropy.json"), `${JSON.stringify(vystup)}\n`);

/* Podklad pro oba režimy: samostatný soubor, ať se nenese v HTML ani v datech stránky. */
for (const [soubor, vypln, spara] of [["mapa-evropy.svg", "#2b2b27", "#0f0f0c"], ["mapa-evropy-svetla.svg", "#dcd8cd", "#faf9f6"]]) {
  const cesta = Object.values(zeme).map((z) => z.d ?? "").join("");
  fs.writeFileSync(path.join(KOREN, "public", soubor), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIRKA} ${VYSKA}"><path d="${cesta}" fill="${vypln}" stroke="${spara}" stroke-width="1.8" stroke-linejoin="round"/></svg>\n`);
}
console.log(`zemí ${Object.keys(zeme).length}, JSON ${fs.statSync(path.join(KOREN, "src/lib/uvod/mapa-evropy.json")).size} B, podklad ${fs.statSync(path.join(KOREN, "public/mapa-evropy.svg")).size} B`);
