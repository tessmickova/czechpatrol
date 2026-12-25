"use client";

import { useCallback, useEffect, useState } from "react";
import { API_URL } from "@/config/web";
import { ctiOdpovedi, DRUHY_HLASENI, kdoHlasi, kZodpovezeni, mistoHlaseni, type DruhHlaseni, type Hlaseni, type MojeOdpovedi } from "@/lib/uvod/hlaseni";
import { Piktogram } from "../piktogram";
import k from "./navrat.module.css";

/*
  Hlášení jako ve Waze (25. 12. 2026): někdo něco nahlásí a ostatní z kraje
  dostanou otázku, jestli to platí i u nich. Teprve potvrzené se objeví na mapě
  krajů a v analýzách (pravidla: api/src/hlaseni.ts).
*/
const KLIC = "cp:hlaseni";
const OBNOVA_MS = 120_000;

export interface StavHlaseni {
  vse: Hlaseni[]; moje: MojeOdpovedi; chyba: string | null; posila: boolean;
  nahlas: (kraj: string, okres: string, druh: DruhHlaseni) => Promise<boolean>;
  hlasuj: (id: number, co: "ano" | "ne" | "jinde") => Promise<void>;
  zpet: (id: number) => Promise<void>;
}

export function useHlaseni(): StavHlaseni {
  const [vse, setVse] = useState<Hlaseni[]>([]);
  const [moje, setMoje] = useState<MojeOdpovedi>({});
  const [chyba, setChyba] = useState<string | null>(null);
  const [posila, setPosila] = useState(false);
  const nacti = useCallback((cerstve = false) => fetch(`${API_URL}/hlaseni`, cerstve ? { cache: "reload" } : undefined).then((r) => (r.ok ? r.json() : null)).then((x) => Array.isArray(x?.hlaseni) && setVse(x.hlaseni)).catch(() => {}), []);
  useEffect(() => {
    if (!API_URL) return;
    try { setMoje(ctiOdpovedi(localStorage.getItem(KLIC), Date.now())); } catch { /* bez úložiště brzdí server */ }
    void nacti();
    const t = setInterval(() => { if (!document.hidden) void nacti(); }, OBNOVA_MS);
    return () => clearInterval(t);
  }, [nacti]);

  const zapis = (id: number, co: MojeOdpovedi[string]["co"] | null) => setMoje((m) => {
    const n = { ...m };
    if (co) n[id] = { co, kdy: Date.now() }; else delete n[id];
    try { localStorage.setItem(KLIC, JSON.stringify(n)); } catch { /* nevadí */ }
    return n;
  });
  const posli = async (cesta: string, telo: unknown): Promise<{ id?: number } | null> => {
    setPosila(true); setChyba(null);
    try {
      const r = await fetch(`${API_URL}${cesta}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(telo) });
      const x = await r.json().catch(() => null);
      if (r.ok) return x ?? {};
      setChyba(x?.chyba ?? "Nepodařilo se to odeslat.");
    } catch { setChyba("Nepodařilo se to odeslat. Zkuste to za chvíli."); } finally { setPosila(false); }
    return null;
  };
  return {
    vse, moje, chyba, posila,
    nahlas: async (kraj, okres, druh) => { const x = await posli("/hlaseni", { kraj, okres, druh }); if (!x?.id) return false; zapis(x.id, "nahlasil"); await nacti(true); return true; },
    hlasuj: async (id, co) => { if (co === "jinde") { zapis(id, co); return; } if (await posli("/hlaseni/hlas", { id, odpoved: co })) { zapis(id, co); await nacti(true); } },
    zpet: async (id) => { if (await posli("/hlaseni/zpet", { id })) { zapis(id, null); await nacti(true); } },
  };
}

/** Jedna otázka: co a kde někdo hlásí, a tři odpovědi. */
export function Otazka({ x, h }: { x: Hlaseni; h: StavHlaseni }) {
  const d = DRUHY_HLASENI[x.druh];
  return (
    <div className={k.otazka}>
      <span className="flex min-w-0 flex-1 items-center gap-3.5">
        <Piktogram nazev={d.pikto} trida="h-9 w-9 shrink-0" />
        <span className="min-w-0">
          <span className="block text-[17px] font-bold leading-tight tracking-[-0.02em] text-inkoust">{mistoHlaseni(x)}: {d.nazev.toLowerCase()}. I u vás?</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-tlum">{kdoHlasi(x)}</span>
        </span>
      </span>
      <span className="flex flex-wrap gap-2">
        <button type="button" disabled={h.posila} onClick={() => h.hlasuj(x.id, "ano")} data-mereni="Hlášení: potvrdit" className={`${k.odpovedMala} ${k.odpovedPlna}`}>{d.ano}</button>
        <button type="button" disabled={h.posila} onClick={() => h.hlasuj(x.id, "ne")} data-mereni="Hlášení: vyvrátit" className={k.odpovedMala}>{d.ne}</button>
        <button type="button" onClick={() => h.hlasuj(x.id, "jinde")} data-mereni="Hlášení: nejsem tam" className="min-h-[44px] px-2 text-drobne font-semibold text-tlum hover:text-inkoust">Nejsem tam</button>
      </span>
    </div>
  );
}

/** Pod mapou: jen pro toho, kdo má zvolený kraj, a jen jedna otázka naráz. */
export function OtazkaZOkoli({ h, kraj }: { h: StavHlaseni; kraj: string | null }) {
  const [x] = kZodpovezeni(h.vse, kraj, h.moje);
  if (!x) return null;
  return <section aria-label="Hlášení z vašeho okolí" className="rounded-[20px] bg-plocha p-4 shadow-[inset_0_0_0_1px_var(--color-linka)] sm:px-5"><Otazka x={x} h={h} />{h.chyba && <p role="alert" className="mt-2 text-drobne text-pozor-text">{h.chyba}</p>}</section>;
}
