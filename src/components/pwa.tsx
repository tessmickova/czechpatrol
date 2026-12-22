"use client";

import { useEffect, useState } from "react";
import { Ikona } from "./ikony";

/**
 * Registrace service workeru. Jen na https a jen v ostrém provozu —
 * v náhledu a při vývoji by mezipaměť jen mátla.
 */
/*
  Nová verze bez lišty, kde to jde (22. 12. 2026, měření 25. 9.–22. 12.:
  85 kliknutí na „Obnovit“). Web se znovu sestaví po každém sběru, který
  něco změní, takže lišta vyskakovala pořád a zakrývala spodek obrazovky.
  Teď se nová verze načte potichu:
  - při příštím odkazu na jinou stránku webu (plné načtení místo přechodu),
  - po návratu do záložky, která byla aspoň 10 minut na pozadí, pokud na
    stránce není rozepsaný formulář.
  Lišta se ukáže, jen když je stránka otevřená déle než 30 minut — pak už
  čtenář může mít před sebou zastaralé zprávy a má to vědět.
*/
const LISTA_PO_MS = 30 * 60_000;
const NAVRAT_PO_MS = 10 * 60_000;

/** Je na stránce rozepsaný text? Pak se nic samo neobnovuje. */
function rozepsano(): boolean {
  return [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input:not([type]), input[type=text], input[type=email], input[type=search], input[type=tel], input[type=url]")].some((e) => e.value.trim() !== "");
}

export function RegistraceSW() {
  const [novaVerze, setNovaVerze] = useState(false);
  const [offline, setOffline] = useState(false);
  const [ukazatListu, setUkazatListu] = useState(false);

  useEffect(() => {
    if (!novaVerze) return;
    const nacteno = performance.timeOrigin;
    /* Odkaz na jinou stránku webu: místo přechodu v prohlížeči plné načtení, a s ním nová verze. */
    const naKlik = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/sprava")) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      location.assign(url.href);
    };
    let skryto = document.visibilityState === "hidden" ? Date.now() : 0;
    const naViditelnost = () => {
      if (document.visibilityState === "hidden") { skryto = Date.now(); return; }
      if (skryto && Date.now() - skryto >= NAVRAT_PO_MS && !rozepsano()) location.reload();
      skryto = 0;
    };
    document.addEventListener("click", naKlik, true);
    document.addEventListener("visibilitychange", naViditelnost);
    const zbyva = Math.max(0, nacteno + LISTA_PO_MS - Date.now());
    const casovac = window.setTimeout(() => setUkazatListu(true), zbyva);
    return () => {
      document.removeEventListener("click", naKlik, true);
      document.removeEventListener("visibilitychange", naViditelnost);
      window.clearTimeout(casovac);
    };
  }, [novaVerze]);

  useEffect(() => {
    const zmenaSite = () => setOffline(!navigator.onLine);
    zmenaSite();
    addEventListener("online", zmenaSite);
    addEventListener("offline", zmenaSite);
    return () => { removeEventListener("online", zmenaSite); removeEventListener("offline", zmenaSite); };
  }, []);

  useEffect(() => {
    /*
      Po nasazení se soubory buildu přejmenují a otevřená stránka může při
      přechodu sáhnout po souboru, který už neexistuje. Místo prázdné
      stránky se jednou obnoví na aktuální adresu (jen jednou, ať se to
      netočí).
    */
    const naChybu = (e: ErrorEvent | PromiseRejectionEvent) => {
      const zprava = String(("reason" in e ? e.reason?.message ?? e.reason : e.message) ?? "");
      if (!/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(zprava)) return;
      if (sessionStorage.getItem("cp:obnoveno") === location.href) return;
      try { sessionStorage.setItem("cp:obnoveno", location.href); } catch { /* bez úložiště se obnoví i tak */ }
      location.reload();
    };
    addEventListener("error", naChybu);
    addEventListener("unhandledrejection", naChybu);
    return () => { removeEventListener("error", naChybu); removeEventListener("unhandledrejection", naChybu); };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:") return;
    if (document.documentElement.dataset.nahled === "1") return;
    // Nová verze se aktivuje sama; stránka o tom dostane zprávu. Obsah se
    // nepřepíná pod rukama: načte se při příštím odkazu nebo po návratu
    // do záložky, lišta až po půl hodině (viz nahoře).
    const prijemZpravy = (e: MessageEvent) => { if (e.data?.typ === "nova-verze") setNovaVerze(true); };
    navigator.serviceWorker.addEventListener("message", prijemZpravy);
    let mameSW = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (mameSW) setNovaVerze(true); mameSW = true; });
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        // Prohlížeč si sám ověřuje service worker jen občas. Bez tohohle
        // mohl vracející se člověk vidět starou verzi webu ještě den po
        // nasazení, aniž by tušil proč.
        reg.update().catch(() => {});
        // Upozornění do telefonu: když je prohlížeč potichu zahodil, přihlásit znovu (src/lib/push.ts).
        import("@/lib/push").then((m) => m.obnovitPotichu()).catch(() => {});
        const priNavratu = () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); };
        document.addEventListener("visibilitychange", priNavratu);
      })
      .catch(() => {
        /* bez service workeru web funguje stejně, jen ne offline */
      });
    return () => navigator.serviceWorker.removeEventListener("message", prijemZpravy);
  }, []);

  if (!(novaVerze && ukazatListu) && !offline) return null;
  return (
    <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-[70] px-3 md:bottom-4">
      <div role="status" className="mx-auto flex max-w-[560px] flex-wrap items-center justify-between gap-3 rounded-[18px] border border-linka bg-plocha2 px-4 py-3 text-zaklad text-inkoust shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        {offline ? (
          <span className="flex items-center gap-2"><Ikona nazev="vystraha" velikost={15} tah={2} trida="text-stari-text" /> Bez připojení. Zobrazený stav je poslední načtený, ne aktuální.</span>
        ) : (
          <>
            <span className="flex items-center gap-2"><Ikona nazev="info" velikost={15} tah={2} trida="text-akcent" /> Od otevření stránky přibyly změny.</span>
            <button type="button" data-mereni="Nová verze: obnovit" onClick={() => location.reload()} className="min-h-[36px] rounded-[12px] border border-akcent/60 bg-akcent/15 px-3 text-male font-bold text-akcent-svetla hover:bg-akcent/25">Obnovit</button>
          </>
        )}
      </div>
    </div>
  );
}

interface UdalostInstalace extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Tlačítko „Přidat na plochu“.
 *
 * Chrome a Edge dají událost, kterou jde vyvolat instalaci. Safari na iOS
 * ji nedá — tam se ukáže návod. Když už aplikace běží nainstalovaná,
 * neukáže se nic.
 */
export function TlacitkoInstalace({ cele = false }: { cele?: boolean }) {
  const [udalost, setUdalost] = useState<UdalostInstalace | null>(null);
  const [ios, setIos] = useState(false);
  const [nainstalovano, setNainstalovano] = useState(false);

  useEffect(() => {
    const bezi =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    setNainstalovano(bezi);
    const jeIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !("MSStream" in window);
    setIos(jeIos);
    const zachyt = (e: Event) => {
      e.preventDefault();
      setUdalost(e as UdalostInstalace);
    };
    window.addEventListener("beforeinstallprompt", zachyt);
    window.addEventListener("appinstalled", () => setNainstalovano(true));
    return () => window.removeEventListener("beforeinstallprompt", zachyt);
  }, []);

  if (nainstalovano) {
    return (
      <p className="flex items-center gap-2 text-zaklad text-tlum">
        <span className="text-klid-text"><Ikona nazev="fajfka" velikost={14} tah={2} /></span>
        Běží jako aplikace.
      </p>
    );
  }

  if (udalost) {
    return (
      <button
        type="button"
        onClick={async () => {
          await udalost.prompt();
          const { outcome } = await udalost.userChoice;
          if (outcome === "accepted") setUdalost(null);
        }}
        className={`inline-flex items-center justify-center gap-2 rounded-full border border-akcent/60 bg-akcent/15 px-4 py-2.5 text-zaklad font-bold uppercase tracking-[0.05em] text-akcent-svetla  transition-all hover:bg-akcent/25 ${cele ? "w-full" : ""}`}
      >
        <Ikona nazev="instalace" velikost={16} tah={1.9} />
        Přidat na plochu
      </button>
    );
  }

  if (ios) {
    return (
      <p className="text-zaklad leading-relaxed text-tlum">
        Na iPhonu: <b className="font-semibold text-inkoust">Sdílet</b> →{" "}
        <b className="font-semibold text-inkoust">Přidat na plochu</b>. Aplikace se pak otevírá
        bez prohlížeče.
      </p>
    );
  }

  return (
    <p className="text-zaklad leading-relaxed text-tlum">
      V nabídce prohlížeče zvolte <b className="font-semibold text-inkoust">Nainstalovat aplikaci</b>{" "}
      nebo <b className="font-semibold text-inkoust">Přidat na plochu</b>.
    </p>
  );
}
