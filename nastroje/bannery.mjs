/*
  Vánoční bannery na sítě a do e-mailu (25. 12. 2026).

  Česko z mapy krajů zabalené jako dárek, uzel stuhy je radarová značka.
  Všechny formáty kreslí jeden předpis, takže změna textu změní celou sadu:
    node nastroje/bannery.mjs [výstupní složka]
*/
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const koren = resolve(import.meta.dirname, "..");
const { chromium } = createRequire(import.meta.url)("playwright");
const ven = resolve(process.argv[2] ?? join(koren, "bannery"));
const mapa = JSON.parse(readFileSync(join(koren, "src/lib/kraje/mapa-kraju.json"), "utf8"));
const znacka = readFileSync(join(koren, "public/ikona.svg"), "utf8").replace(/^[\s\S]*?<svg[^>]*>/, "").replace("</svg>", "");
const pismo = (v, s) => `@font-face{font-family:Archivo;font-weight:${v};unicode-range:${s === "latin" ? "U+0000-00FF,U+2010-2027" : "U+0100-02FF"};src:url(data:font/woff2;base64,${readFileSync(join(koren, `node_modules/@fontsource/archivo/files/archivo-${s}-${v}-normal.woff2`)).toString("base64")})}`;
const PISMA = [500, 700, 800].flatMap((v) => ["latin", "latin-ext"].map((s) => pismo(v, s))).join("");

const kraje = Object.values(mapa.kraje).map((k) => k.d);
const X = 455, Y = 262;
/** Smyčka mašle: líc, stín uvnitř a záhyb u uzlu. */
const smycka = (z) => `<g transform="translate(${X} ${Y}) scale(${z} 1)">
  <path d="M0 0C-36 -92 -128 -172 -204 -146C-268 -122 -258 -26 -196 8C-134 40 -50 26 0 0Z" fill="#e8484f"/>
  <path d="M-62 -14C-96 -66 -148 -106 -186 -96C-216 -84 -210 -36 -176 -18C-142 -2 -100 -4 -62 -14Z" fill="#8f1a20"/>
  <path d="M0 0C-36 -92 -128 -172 -204 -146C-160 -150 -84 -96 -40 -8Z" fill="#f2747a"/></g>`;
const konec = (z) => `<path transform="translate(${X} ${Y}) scale(${z} 1)" d="M-14 10C-40 74 -84 128 -140 176L-104 182L-92 220C-40 168 2 96 14 20Z" fill="#d6363d"/>`;
const DAREK = `<svg class="darek" viewBox="-6 -6 1012 588" aria-hidden="true">
  <defs><clipPath id="cr">${kraje.map((d) => `<path d="${d}"/>`).join("")}</clipPath>
  <filter id="st" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity=".38"/></filter></defs>
  <g fill="#fffefb" stroke="#d9d5ca" stroke-width="2.5" stroke-linejoin="round">${kraje.map((d) => `<path d="${d}"/>`).join("")}</g>
  <g clip-path="url(#cr)"><path d="M${X - 34} -10h68v600h-68zM-10 ${Y - 34}h1030v68H-10z" fill="#c1272d"/><path d="M${X - 34} -10h9v600h-9zM${X + 25} -10h9v600h-9zM-10 ${Y - 34}h1030v9H-10zM-10 ${Y + 25}h1030v9H-10z" fill="#e8484f"/></g>
  <g filter="url(#st)">${konec(1)}${konec(-1)}${smycka(1)}${smycka(-1)}</g>
  <g filter="url(#st)"><circle cx="${X}" cy="${Y}" r="59" fill="#fffefb"/><svg x="${X - 52}" y="${Y - 52}" width="104" height="104" viewBox="0 0 512 512">${znacka}</svg></g>
</svg>`;

const LOGO = `<span class="logo"><svg viewBox="0 0 512 512">${znacka.replaceAll("vyrez", "vyrez2").replaceAll("paprsek", "paprsek2")}</svg><b>Czech<i>Patrol</i></b></span>`;
const TEXT = `<h1>Vánoční dárek pro&nbsp;všechny Čechy</h1>`;
const VETA = `<p class="veta">Aplikace, která řekne, co se děje a&nbsp;co dělat.</p>`;
const ADRESA = `<p class="adresa"><strong>czechpatrol.cz</strong><span>Zdarma a bez registrace</span></p>`;

/** tvar: „vyska“ = pod sebou, „sirka“ = vedle sebe, „pas“ = úvodní obrázek profilu (vlevo dole sedí profilovka). */
const FORMATY = [
  { n: "prispevek-4x5", w: 1080, h: 1350, tvar: "vyska", z: 112, m: 72 },
  { n: "prispevek-ctverec", w: 1080, h: 1080, tvar: "vyska", z: 88, m: 60 },
  { n: "stories-reels", w: 1080, h: 1920, tvar: "vyska", z: 124, m: 84, svrchu: 250, zespodu: 330 },
  { n: "odkaz-facebook-linkedin", w: 1200, h: 630, tvar: "sirka", z: 72, m: 56 },
  { n: "prispevek-x", w: 1600, h: 900, tvar: "sirka", z: 100, m: 80 },
  { n: "uvodni-facebook", w: 1640, h: 624, tvar: "pas", z: 80, m: 40, bok: 300 },
  { n: "uvodni-x", w: 1500, h: 500, tvar: "pas", z: 66, m: 60, bok: 400 },
  { n: "uvodni-linkedin", w: 1584, h: 396, tvar: "pas", z: 60, m: 36, bok: 420 },
  { n: "email-hlavicka", w: 1200, h: 520, tvar: "sirka", z: 64, m: 48 },
];

const html = (f) => `<!doctype html><meta charset="utf-8"><style>${PISMA}
*{box-sizing:border-box;margin:0}
body{width:${f.w}px;height:${f.h}px;overflow:hidden;font-family:Archivo;color:#fffefb;background:radial-gradient(circle at 100% 0,rgb(193 39 45/.42),transparent 58%),#0d0d0a;display:flex;padding:${f.svrchu ?? f.m}px ${f.m}px ${f.zespodu ?? f.m}px}
h1{font-weight:800;font-size:${f.z}px;line-height:1.07;letter-spacing:-.045em;text-wrap:balance}
.veta{font-weight:500;font-size:${Math.round(f.z * 0.36)}px;line-height:1.25;letter-spacing:-.01em;color:#c9c6bd;margin-top:.8em;text-wrap:balance}
.logo{display:inline-flex;align-items:center;gap:.36em;font-size:${Math.round(f.z * 0.4)}px;letter-spacing:-.035em}
.logo svg{width:1.35em;height:1.35em}.logo i{font-style:normal;color:#e8484f}
.adresa{display:flex;align-items:center;gap:.8em;font-size:${Math.max(20, Math.round(f.z * 0.31))}px;color:#c9c6bd;font-weight:500;white-space:nowrap}
.adresa strong{font-size:1.25em;font-weight:800;letter-spacing:-.03em;color:#fffefb;background:#c1272d;padding:.42em .85em;border-radius:99px}
.darek{display:block;filter:drop-shadow(0 24px 40px rgb(0 0 0/.5));overflow:visible}
.vyska{flex-direction:column}.vyska .stred{flex:1;position:relative;min-height:0;margin:${Math.round(f.h * 0.03)}px 0}.vyska .darek{position:absolute;inset:0;width:100%;height:100%}.vyska h1{margin-top:${Math.round(f.z * 0.42)}px}
.vyska .adresa{justify-content:space-between}
.sirka{align-items:center;gap:${f.m}px}.sirka .t{flex:0 0 47%}.sirka .stred{flex:1;min-width:0}.sirka .darek{width:106%;margin-left:-3%}.sirka h1{margin-top:.42em}.sirka .adresa{margin-top:1.3em}
.pas{align-items:center;gap:40px;padding-left:${f.bok}px}.pas .t{flex:0 0 auto;max-width:${Math.round(f.z * 8.4)}px}.pas .stred{flex:1;min-width:0}.pas .darek{width:100%;max-height:${f.h - 2 * f.m}px}.pas .adresa{margin-top:1.1em}
</style><body class="${f.tvar}">${
  f.tvar === "vyska" ? `${LOGO}${TEXT}${VETA}<div class="stred">${DAREK}</div>${ADRESA}`
  : f.tvar === "sirka" ? `<div class="t">${LOGO}${TEXT}${VETA}${ADRESA}</div><div class="stred">${DAREK}</div>`
  : `<div class="t">${TEXT}${ADRESA}</div><div class="stred">${DAREK}</div>`}`;

mkdirSync(ven, { recursive: true });
const p = await chromium.launch();
await Promise.all(FORMATY.map(async (f) => {
  const s = await p.newPage({ viewport: { width: f.w, height: f.h } });
  await s.setContent(html(f));
  await s.evaluate(() => document.fonts.ready);
  const pres = await s.evaluate(() => [...document.querySelectorAll("h1,.veta,.adresa,.logo")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight || e.scrollWidth > e.clientWidth + 1; }).map((e) => e.className || e.tagName));
  if (pres.length) console.error(`${f.n}: přetéká ${pres.join(", ")}`);
  await s.screenshot({ path: join(ven, `czechpatrol-vanoce-${f.n}.png`) });
}));
await p.close();
console.log(`${FORMATY.length} bannerů v ${ven}`);
