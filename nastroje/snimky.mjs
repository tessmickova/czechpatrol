#!/usr/bin/env node
/*
  Snímky sestaveného webu a rychlá kontrola rozvržení (přepsáno 24. 12. 2026).

    npm run build && node nastroje/snimky.mjs                 # úvod, 390 a 1366 px
    node nastroje/snimky.mjs /udalosti/ /zdroje/ --sirky=320,390,820,1366
    node nastroje/snimky.mjs / --svetly --klik="#sluzby button:has-text('Palivo')"
    další volby: --slozka=out  --vystup=/tmp/snimky  --od=0 --do=1600 (výřez na výšku)

  Složku s webem si nabídne prohlížeči sám a ven nepustí žádný dotaz: při kontrole
  se nevolá API ani měření. Vypíše velikost HTML, výšku stránky, vodorovné
  přetečení a chyby. Lišty přilepené dole schová, na dlouhém snímku by ležely
  přes obsah.
*/
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const volba = (n, jinak) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? jinak;
const WEB = path.resolve(volba("slozka", path.join(KOREN, "out")));
const VYSTUP = path.resolve(volba("vystup", "/tmp/snimky"));
const SIRKY = volba("sirky", "390,1366").split(",").map(Number);
const cesty = process.argv.slice(2).filter((a) => a.startsWith("/"));
if (!cesty.length) cesty.push("/");
if (!fs.existsSync(path.join(WEB, "index.html"))) { console.error(`Ve složce ${WEB} není web; nejdřív ho sestavte (npm run build).`); process.exit(2); }
fs.mkdirSync(VYSTUP, { recursive: true });

const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };
const soubor = (adresa) => {
  const f = path.join(WEB, decodeURIComponent(new URL(adresa, "http://x").pathname));
  if (!f.startsWith(WEB)) return null;
  return [f, path.join(f, "index.html")].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()) ?? null;
};
const server = http.createServer((q, o) => { const f = soubor(q.url); if (!f) { o.writeHead(404); o.end(); return; } o.writeHead(200, { "content-type": TYP[path.extname(f)] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(o); });
await new Promise((h) => server.listen(0, "127.0.0.1", h));
const ADRESA = `http://127.0.0.1:${server.address().port}`;

const prohlizec = await chromium.launch();
const radky = [];
await Promise.all(SIRKY.map(async (sirka) => {
  const c = await prohlizec.newContext({ viewport: { width: sirka, height: sirka < 700 ? 844 : 900 }, reducedMotion: "reduce", locale: "cs-CZ", timezoneId: "Europe/Prague" });
  await c.route("**/*", (r) => (r.request().url().startsWith(ADRESA) ? r.continue() : r.abort()));
  for (const cesta of cesty) {
    const p = await c.newPage();
    const chyby = [];
    p.on("pageerror", (e) => chyby.push(String(e).slice(0, 160)));
    await p.goto(ADRESA + cesta, { waitUntil: "load" });
    await p.waitForTimeout(500);
    if (process.argv.includes("--svetly")) await p.evaluate(() => { document.documentElement.dataset.motiv = "svetly"; });
    if (volba("klik")) { await p.locator(volba("klik")).first().click(); await p.waitForTimeout(500); }
    await p.evaluate(() => { for (const e of document.querySelectorAll("body *")) if (getComputedStyle(e).position === "fixed" && e.getBoundingClientRect().top > innerHeight / 2) e.style.visibility = "hidden"; });
    const m = await p.evaluate(() => ({ vyska: document.documentElement.scrollHeight, pretece: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    const od = Number(volba("od", 0)), konec = Math.min(Number(volba("do", m.vyska)), m.vyska);
    const jmeno = `${cesta.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "uvod"}-${sirka}.png`;
    await p.screenshot({ path: path.join(VYSTUP, jmeno), fullPage: true, clip: { x: 0, y: od, width: sirka, height: Math.max(1, konec - od) } });
    radky.push({ stránka: cesta, šířka: sirka, "HTML kB": Math.round(fs.statSync(soubor(cesta) ?? path.join(WEB, "404.html")).size / 1000), výška: m.vyska, "přetéká px": m.pretece, chyby: chyby.length ? chyby[0] : 0, snímek: jmeno });
    await p.close();
  }
  await c.close();
}));
await prohlizec.close();
server.close();
console.table(radky.sort((a, b) => a.stránka.localeCompare(b.stránka) || a.šířka - b.šířka));
console.log(`Snímky: ${VYSTUP}`);
if (radky.some((r) => r.chyby || r["přetéká px"] > 1)) process.exit(1);
