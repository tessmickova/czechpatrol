"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { API_URL } from "@/config/web";

/*
  Měření návštěvnosti bez identifikace (25. 9. 2026).

  Posílá do API jen: zobrazení stránky (cesta, odkud, druh zařízení),
  kliknutí na odkaz nebo tlačítko (název prvku, poloha v procentech) a
  jednou za sekundu hrubou polohu myši. Žádné cookies, žádný identifikátor,
  žádná IP v naší databázi (API ji neukládá). Do Not Track a Global Privacy
  Control se ctí: pak se neposílá nic. Ve správě a v náhledu se neměří.
*/
type Druh = "zobrazeni" | "klik" | "pohyb";
interface Udalost { druh: Druh; cesta: string; prvek?: string; odkud?: string; zarizeni?: string; x?: number; y?: number }

function zarizeni(): string {
  const w = window.innerWidth;
  return w < 640 ? "mobil" : w < 1024 ? "tablet" : "pocitac";
}
function odkud(): string {
  const r = document.referrer;
  if (!r) return "primo";
  try {
    const h = new URL(r).hostname;
    if (h === location.hostname) return "web";
    if (/google\.|seznam\.cz|bing\.com|duckduckgo|yahoo\.|ecosia/.test(h)) return "vyhledavac";
    if (/facebook|instagram|twitter|x\.com|t\.co|bsky|threads|linkedin|reddit|mastodon|telegram|t\.me|whatsapp/.test(h)) return "socialni";
    return "web";
  } catch { return "primo"; }
}
/** Přišel člověk z jiné stránky tohoto webu? („web“ v odkud() zahrnuje i cizí weby.) */
function zNasehoWebu(): boolean {
  try { return Boolean(document.referrer) && new URL(document.referrer).hostname === location.hostname; } catch { return false; }
}
function popisPrvku(el: Element): string | null {
  const c = el.closest("a, button, summary, [role=button], [role=tab], [data-mereni]") as HTMLElement | null;
  if (!c) return null;
  const vlastni = c.getAttribute("data-mereni");
  if (vlastni) return vlastni;
  const aria = c.getAttribute("aria-label");
  const text = (c.textContent ?? "").replace(/\s+/g, " ").trim();
  const href = c instanceof HTMLAnchorElement ? c.getAttribute("href") : null;
  return (text || aria || href || c.tagName.toLowerCase()).slice(0, 80);
}

/*
  Opravy 22. 12. 2026:
  - Přechody uvnitř webu (Link) se dřív nepočítaly: měření běželo jen při
    plném načtení, takže druhá stránka se nezapočítala a kliknutí na ní se
    připsala té první. Teď se každá změna adresy počítá jako zobrazení
    s původem „web“ a kliknutí patří stránce, na které padla.
  - Hloubka návštěvy: u každého zobrazení „kolikátá stránka od otevření“
    (1, 2, 3+), počítaná jen v paměti otevřené stránky — nic se neukládá,
    nic nespojuje. Z toho jde poprvé spočítat, kolik lidí odejde po první
    stránce.
  - Dojezd: jak daleko člověk stránku dorolova (po čtvrtinách), jednou za
    zobrazení.
  Obojí jde do API jako kliknutí „měření:…“ bez souřadnic (do teplotní mapy
  nevstupuje); správa je ukazuje zvlášť. Automatické prohlížeče
  (navigator.webdriver) a prohlížeč správkyně se neměří.
*/
const PREDPONA_METRIKY = "měření:";
const KLIC_BEZ_MERENI = "cp:bez-mereni";

/** Neměřit tento prohlížeč: správa webu, nebo výslovně ?bezmereni=1 (zrušení ?bezmereni=0). */
function bezMereni(): boolean {
  try {
    const q = new URLSearchParams(location.search).get("bezmereni");
    if (q === "1" || location.pathname.startsWith("/sprava")) localStorage.setItem(KLIC_BEZ_MERENI, "1");
    if (q === "0") localStorage.removeItem(KLIC_BEZ_MERENI);
    return localStorage.getItem(KLIC_BEZ_MERENI) === "1";
  } catch { return false; }
}

export function Mereni() {
  const pathname = usePathname();
  const stav = useRef<{ zapnuto: boolean; cesta: string; zar: string; fronta: Udalost[]; stranek: number; dojezd: number; dojezdOdeslan: boolean; odesli: () => void } | null>(null);

  useEffect(() => {
    if (!API_URL) return;
    if (document.documentElement.dataset.nahled === "1") return;
    const n = navigator as Navigator & { globalPrivacyControl?: boolean; webdriver?: boolean };
    if (n.doNotTrack === "1" || n.globalPrivacyControl || n.webdriver) return;
    if (bezMereni() || location.pathname.startsWith("/sprava")) return;

    const zar = zarizeni();
    const vyskaStranky = () => Math.max(1, document.documentElement.scrollHeight);
    const poloha = (e: MouseEvent) => ({ x: Math.round((e.clientX / window.innerWidth) * 100), y: Math.round(((e.clientY + window.scrollY) / vyskaStranky()) * 100) });
    const s = {
      zapnuto: true, cesta: "", zar, fronta: [] as Udalost[], stranek: 0, dojezd: 0, dojezdOdeslan: false,
      odesli: () => {
        if (!s.fronta.length) return;
        const telo = JSON.stringify({ udalosti: s.fronta.slice(0, 60) });
        s.fronta = [];
        try {
          if (navigator.sendBeacon) { navigator.sendBeacon(`${API_URL}/mereni`, new Blob([telo], { type: "application/json" })); return; }
        } catch { /* níže obyčejný fetch */ }
        fetch(`${API_URL}/mereni`, { method: "POST", headers: { "Content-Type": "application/json" }, body: telo, keepalive: true }).catch(() => {});
      },
    };
    stav.current = s;

    const klik = (e: MouseEvent) => {
      const prvek = e.target instanceof Element ? popisPrvku(e.target) : null;
      if (!prvek || !s.cesta) return;
      s.fronta.push({ druh: "klik", cesta: s.cesta, prvek, zarizeni: zar, ...poloha(e) });
    };
    let posledni = 0;
    const pohyb = (e: MouseEvent) => {
      const t = Date.now();
      if (t - posledni < 1000 || !s.cesta) return;
      posledni = t;
      s.fronta.push({ druh: "pohyb", cesta: s.cesta, zarizeni: zar, ...poloha(e) });
      if (s.fronta.length >= 40) s.odesli();
    };
    const rolovani = () => {
      const podil = Math.min(1, (window.scrollY + window.innerHeight) / vyskaStranky());
      if (podil > s.dojezd) s.dojezd = podil;
    };
    const skryto = () => { if (document.visibilityState === "hidden") { zapisDojezd(s); s.odesli(); } };
    const odchod = () => { zapisDojezd(s); s.odesli(); };
    document.addEventListener("click", klik, { capture: true, passive: true });
    document.addEventListener("mousemove", pohyb, { passive: true });
    window.addEventListener("scroll", rolovani, { passive: true });
    document.addEventListener("visibilitychange", skryto);
    window.addEventListener("pagehide", odchod);
    const casovac = window.setInterval(s.odesli, 15_000);
    return () => {
      document.removeEventListener("click", klik, { capture: true } as EventListenerOptions);
      document.removeEventListener("mousemove", pohyb);
      window.removeEventListener("scroll", rolovani);
      document.removeEventListener("visibilitychange", skryto);
      window.removeEventListener("pagehide", odchod);
      clearInterval(casovac);
      odchod();
      stav.current = null;
    };
  }, []);

  /* Každá adresa = zobrazení. První s původem podle odkazující stránky, další „web“. */
  useEffect(() => {
    const s = stav.current;
    if (!s) return;
    const cesta = location.pathname;
    if (cesta === s.cesta) return;
    if (s.cesta) zapisDojezd(s);
    /*
      Plné načtení z jiné stránky webu (obyčejný odkaz, nová záložka) začíná
      paměť znovu od nuly; podle odkazující stránky je to ale aspoň druhá
      stránka návštěvy, jinak by se počítala jako nový příchod.
    */
    s.stranek += s.stranek === 0 && zNasehoWebu() ? 2 : 1;
    s.cesta = cesta;
    s.dojezd = Math.min(1, (window.scrollY + window.innerHeight) / Math.max(1, document.documentElement.scrollHeight));
    s.dojezdOdeslan = false;
    s.fronta.push({ druh: "zobrazeni", cesta, odkud: s.stranek === 1 ? odkud() : "web", zarizeni: s.zar });
    s.fronta.push({ druh: "klik", cesta, prvek: `${PREDPONA_METRIKY}hloubka ${s.stranek >= 3 ? "3+" : s.stranek}`, zarizeni: s.zar });
    const prvni = window.setTimeout(s.odesli, 1500);
    return () => clearTimeout(prvni);
  }, [pathname]);

  return null;
}

/** Dojezd stránky po čtvrtinách, jednou za zobrazení. */
function zapisDojezd(s: { cesta: string; zar: string; fronta: Udalost[]; dojezd: number; dojezdOdeslan: boolean }) {
  if (!s.cesta || s.dojezdOdeslan) return;
  s.dojezdOdeslan = true;
  const ctvrtina = Math.max(25, Math.min(100, Math.floor((s.dojezd * 100 + 0.5) / 25) * 25));
  s.fronta.push({ druh: "klik", cesta: s.cesta, prvek: `${PREDPONA_METRIKY}dojezd ${ctvrtina} %`, zarizeni: s.zar });
}
