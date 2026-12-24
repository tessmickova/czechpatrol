#!/usr/bin/env node
/*
  Obrysy krajů pro mapu Česka (23. 12. 2026).

  Jednorázový nástroj jako mapa-evropy.mjs: výsledek se ukládá do repozitáře
  a sestavení webu nic nestahuje. Spouští se jen při změně tvaru:

    mkdir /tmp/kraje && cd /tmp/kraje
    npm pack datamaps@0.5.9
    tar xzf datamaps-0.5.9.tgz --one-top-level=datamaps-0.5.9
    node <repozitář>/nastroje/mapa-kraju.mjs /tmp/kraje

  Podklad je Natural Earth (volné dílo), balíček datamaps ho jen nese v JSON
  (licence MIT). Zjednodušují se společné hranice, ne jednotlivé kraje:
  sousední obrysy proto na sebe přesně navazují a mezi nimi není škvíra.

  Mapa zná jen kraje. Obce, adresy ani souřadnice na ni nepatří
  (docs/BEZPECNOST-OBSAHU.md).
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [slozka] = process.argv.slice(2);
if (!slozka) { console.error("Chybí složka s rozbaleným balíčkem datamaps (viz komentář v souboru)."); process.exit(1); }
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = JSON.parse(fs.readFileSync(path.resolve(slozka, "datamaps-0.5.9/package/src/js/data/cze.topo.json"), "utf-8"));

const KLIC = { Prague: "praha", Středočeský: "stredocesky", Jihočeský: "jihocesky", Plzeňský: "plzensky", Karlovarský: "karlovarsky", Ústecký: "ustecky", Liberecký: "liberecky", Královéhradecký: "kralovehradecky", Pardubický: "pardubicky", Vysočina: "vysocina", Jihomoravský: "jihomoravsky", Olomoucký: "olomoucky", Zlínský: "zlinsky", Moravskoslezský: "moravskoslezsky" };

/* Lambertova azimutální projekce se středem v Česku, stejná rodina jako mapa Evropy: přechod mezi nimi nepoznamená tvar. */
const R = Math.PI / 180, L0 = 15.5 * R, F0 = 49.8 * R;
const promitni = ([l, f]) => {
  const dl = l * R - L0, fi = f * R, k = Math.sqrt(2 / (1 + Math.sin(F0) * Math.sin(fi) + Math.cos(F0) * Math.cos(fi) * Math.cos(dl)));
  return [k * Math.cos(fi) * Math.sin(dl), -k * (Math.cos(F0) * Math.sin(fi) - Math.sin(F0) * Math.cos(fi) * Math.cos(dl))];
};
const oblouky = T.arcs.map((a) => { let x = 0, y = 0; return a.map(([dx, dy]) => { x += dx; y += dy; return promitni([x * T.transform.scale[0] + T.transform.translate[0], y * T.transform.scale[1] + T.transform.translate[1]]); }); });

const vse = oblouky.flat(), minX = Math.min(...vse.map((p) => p[0])), maxX = Math.max(...vse.map((p) => p[0])), minY = Math.min(...vse.map((p) => p[1])), maxY = Math.max(...vse.map((p) => p[1]));
const SIRKA = 1000, OKRAJ = 6, M = (SIRKA - 2 * OKRAJ) / (maxX - minX), VYSKA = Math.round((maxY - minY) * M + 2 * OKRAJ);
const naMapu = ([x, y]) => [(x - minX) * M + OKRAJ, (y - minY) * M + OKRAJ];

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
const hotove = oblouky.map((a) => zjednodus(a.map(naMapu), 1.1).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]));
const oblouk = (i) => (i >= 0 ? hotove[i] : [...hotove[~i]].reverse());
const prstenec = (ids) => ids.flatMap((i, n) => (n ? oblouk(i).slice(1) : oblouk(i)));
const cesta = (b) => `M${b.map((p) => p.join(" ")).join("L")}Z`;

/* Bod uvnitř kraje co nejdál od hranic: sem patří popisek (u Středočeského kraje nesmí padnout do Prahy). */
const uvnitr = (p, kruhy) => { let v = false; for (const b of kruhy) for (let i = 0, j = b.length - 1; i < b.length; j = i++) if (b[i][1] > p[1] !== b[j][1] > p[1] && p[0] < ((b[j][0] - b[i][0]) * (p[1] - b[i][1])) / (b[j][1] - b[i][1]) + b[i][0]) v = !v; return v; };
const kOkraji = (p, kruhy) => Math.min(...kruhy.flatMap((b) => b.map((a, i) => { const c = b[(i + 1) % b.length], dx = c[0] - a[0], dy = c[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); })));
const popisek = (kruhy) => { const x = kruhy[0].map((p) => p[0]), y = kruhy[0].map((p) => p[1]); let nej = [0, 0, -1]; for (let px = Math.min(...x); px <= Math.max(...x); px += 4) for (let py = Math.min(...y); py <= Math.max(...y); py += 4) if (uvnitr([px, py], kruhy)) { const d = kOkraji([px, py], kruhy); if (d > nej[2]) nej = [px, py, d]; } return nej.slice(0, 2).map(Math.round); };

const kraje = {};
for (const g of T.objects.cze.geometries) {
  const klic = KLIC[g.properties.name];
  if (!klic || g.type !== "Polygon") throw new Error(`Nečekaný kraj: ${g.properties.name} (${g.type})`);
  const kruhy = g.arcs.map(prstenec);
  kraje[klic] = { d: kruhy.map(cesta).join(""), stred: popisek(kruhy) };
}
if (Object.keys(kraje).length !== 14) throw new Error("Krajů musí být čtrnáct.");
const kam = path.join(KOREN, "src/lib/kraje/mapa-kraju.json");
fs.mkdirSync(path.dirname(kam), { recursive: true });
fs.writeFileSync(kam, JSON.stringify({ sirka: SIRKA, vyska: VYSKA, kraje }) + "\n");
console.log(`mapa krajů: ${SIRKA}×${VYSKA}, ${(fs.statSync(kam).size / 1024).toFixed(1)} kB`);
