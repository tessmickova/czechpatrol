"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/config/web";
import mapa from "@/lib/kraje/mapa-kraju.json";
import { KRAJE_WEBU, kratceKraj } from "@/lib/kraje";
import { OTAZKY_SOUCTU, podilKraje, ZNOVU_ZA, type DruhSouctu, type Soucty } from "@/lib/uvod/soucty";
import { sklon } from "../zeme";
import { NADPIS } from "./sekce";
import k from "./navrat.module.css";

/*
  Živý hlas lidí bez chatu (24. 12. 2026, provozovatelka: „moderace není
  možná“). Jen klepnutí na hotovou odpověď a součty po krajích: není co psát,
  tedy ani co schvalovat. Sirénu ani útok v nabídce schválně nemáme.
*/
const KLIC = (d: DruhSouctu) => `cp:soucty-${d}`;
const DRUHY: DruhSouctu[] = ["stav", "priprava"];

export function JakJeUVas({ kraj, onKraj }: { kraj: string | null; onKraj: (k: string | null) => void }) {
  const [druh, setDruh] = useState<DruhSouctu>("stav");
  const [soucty, setSoucty] = useState<Soucty | null>(null);
  const [odpovezeno, setOdpovezeno] = useState<Partial<Record<DruhSouctu, boolean>>>({});
  const [zprava, setZprava] = useState<string | null>(null);
  const [posila, setPosila] = useState(false);
  const nacti = () => fetch(`${API_URL}/soucty`).then((r) => (r.ok ? r.json() : null)).then((x) => x?.stav && x?.priprava && setSoucty(x)).catch(() => {});
  useEffect(() => {
    if (!API_URL) return;
    void nacti();
    try { setOdpovezeno(Object.fromEntries(DRUHY.map((d) => [d, Date.now() - Number(localStorage.getItem(KLIC(d)) ?? 0) < ZNOVU_ZA[d]]))); } catch { /* bez úložiště brzdí server */ }
  }, []);
  if (!API_URL) return null;

  const o = OTAZKY_SOUCTU[druh], data = soucty?.[druh] ?? {};
  const posli = async (odpoved: string) => {
    if (!kraj) return;
    setPosila(true); setZprava(null);
    try {
      const r = await fetch(`${API_URL}/soucty`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ druh, kraj, odpoved }) });
      if (r.ok) {
        try { localStorage.setItem(KLIC(druh), String(Date.now())); } catch { /* nevadí */ }
        setOdpovezeno((x) => ({ ...x, [druh]: true })); void nacti();
      } else setZprava((await r.json().catch(() => null))?.chyba ?? "Odpověď se nepodařilo odeslat.");
    } catch { setZprava("Odpověď se nepodařilo odeslat. Zkuste to za chvíli."); }
    setPosila(false);
  };
  const muj = kraj ? KRAJE_WEBU.find((x) => x.klic === kraj) : null, mujPodil = kraj ? podilKraje(druh, data[kraj]) : null;
  const kraju = Object.keys(data).length;
  const slovo = (p: { procent: number; celkem: number }) => `${p.procent}\u00a0% ${druh === "stav" ? "hlásí potíž" : "vydrží tři dny"}, ${p.celkem} ${sklon(p.celkem, "odpověď", "odpovědi", "odpovědí")}`;

  return (
    <section id="jak-je-u-vas" aria-labelledby="jak-je-u-vas-nadpis" className={k.karta}>
      <div role="group" aria-label="Otázka" className="mb-4 flex flex-wrap gap-2">
        {DRUHY.map((d) => <button key={d} type="button" aria-pressed={druh === d} onClick={() => { setDruh(d); setZprava(null); }} className={k.prepinac}>{OTAZKY_SOUCTU[d].nazev}</button>)}
      </div>
      <div className="grid flex-1 gap-5 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col">
          <h2 id="jak-je-u-vas-nadpis" className={NADPIS}>{o.nazev}</h2>
          <p className="mt-1.5 text-male text-tlum">{o.veta}</p>
          {odpovezeno[druh] ? (
            <p aria-live="polite" className="mt-4 text-zaklad leading-relaxed text-inkoust"><b>Díky, započítáno.</b>{" "}{muj && (mujPodil ? `${muj.vNabidce}: ${slovo(mujPodil)}.` : `${muj.vNabidce} se ukáže, až bude odpovědí víc.`)}</p>
          ) : (
            <>
              <label className="mt-4 block text-drobne text-tlum">Kraj
                <select value={kraj ?? ""} onChange={(e) => onKraj(e.target.value || null)} className={k.vyber}>
                  <option value="">Vyberte kraj</option>
                  {KRAJE_WEBU.map((x) => <option key={x.klic} value={x.klic}>{kratceKraj(x)}</option>)}
                </select>
              </label>
              <div className="mt-2.5 grid gap-2">
                {o.moznosti.map((m) => <button key={m.klic} type="button" disabled={!kraj || posila} onClick={() => posli(m.klic)} data-mereni={`Součty ${druh}: ${m.klic}`} className={k.odpoved}>{m.nazev}</button>)}
              </div>
            </>
          )}
          {zprava && <p role="alert" className="mt-3 text-male text-pozor-text">{zprava}</p>}
        </div>
        <div className="flex min-w-0 flex-col justify-center">
          <svg viewBox={`0 0 ${mapa.sirka} ${mapa.vyska}`} role="img" aria-label={kraju ? `Mapa krajů. ${KRAJE_WEBU.flatMap((x) => { const p = podilKraje(druh, data[x.klic]); return p ? [`${x.vNabidce}: ${slovo(p)}`] : []; }).join(". ")}` : "Mapa krajů, zatím bez dat"} className={`${k.mapa} ${druh === "stav" ? k.potiz : k.dobre}`}>
            {Object.entries(mapa.kraje as Record<string, { d: string }>).map(([klic, x]) => {
              const p = podilKraje(druh, data[klic]);
              return <path key={klic} d={x.d} onClick={() => onKraj(klic)} className={`${p ? k.sDaty : ""} ${kraj === klic ? k.mujKraj : ""}`} style={p ? { fillOpacity: 0.12 + (p.procent / 100) * 0.88 } : undefined} />;
            })}
          </svg>
          <p className="mt-3 text-drobne leading-snug text-tlum">{kraju ? `Čím sytější barva, tím víc lidí ${druh === "stav" ? "hlásí potíž" : "tři dny vydrží"} (${o.okno}).` : "Kraj se vybarví, až z něj přijde dost odpovědí."}</p>
        </div>
      </div>
      <p className="mt-4 text-drobne leading-snug text-tlum2">Anonymní a neověřené odpovědi jen z Česka. Potíž nahlaste svému dodavateli.</p>
    </section>
  );
}
