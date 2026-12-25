"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/config/web";
import { KRAJE_WEBU } from "@/lib/kraje";
import { DRUHY_HLASENI, type DruhHlaseni } from "@/lib/uvod/hlaseni";
import { sklon } from "./zeme";

/*
  Hlášení lidí v analýzách (25. 12. 2026): jen potvrzená, aby výsledek
  neurčoval vtip. Stojí zvlášť a do hodnocení hrozby se nepočítá.
*/
interface Rozbor { potvrzena: { kraj: string; druh: DruhHlaseni; pocet: number }[]; nepotvrzenych: number }
const DRUHY = Object.keys(DRUHY_HLASENI) as DruhHlaseni[];

export function HlaseniAnalyza() {
  const [r, setR] = useState<Rozbor | null>(null);
  useEffect(() => { if (API_URL) fetch(`${API_URL}/hlaseni/analyza`).then((x) => (x.ok ? x.json() : null)).then((x) => Array.isArray(x?.potvrzena) && setR(x)).catch(() => {}); }, []);
  if (!API_URL || !r) return null;
  const celkem = r.potvrzena.reduce((a, x) => a + x.pocet, 0);
  const kraje = KRAJE_WEBU.map((x) => ({ nazev: x.vNabidce, pocty: DRUHY.map((d) => r.potvrzena.find((y) => y.kraj === x.klic && y.druh === d)?.pocet ?? 0) })).map((x) => ({ ...x, n: x.pocty.reduce((a, b) => a + b, 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  return (
    <section aria-labelledby="hlaseni-nadpis">
      <h2 id="hlaseni-nadpis" className="podnadpis text-velke">Co hlásí lidé</h2>
      <p className="mt-1.5 max-w-[70ch] text-male leading-relaxed text-tlum">Potíže za poslední rok, které potvrdili aspoň tři lidé. Úřady ani dodavatelé je neověřili a do hodnocení hrozby se nepočítají.</p>
      {celkem ? (
        <div className="pas-scroll mt-5 overflow-x-auto rounded-[20px] bg-plocha px-5 py-3">
          <table className="w-full min-w-[420px] text-left text-male">
            <thead><tr className="text-drobne text-tlum"><th className="py-2.5 pr-4 font-semibold">Kraj</th>{DRUHY.map((d) => <th key={d} className="py-2.5 pr-4 text-right font-semibold">{DRUHY_HLASENI[d].nazev}</th>)}</tr></thead>
            <tbody>{kraje.map((x) => <tr key={x.nazev} className="border-t border-linka"><th scope="row" className="py-2.5 pr-4 font-semibold text-inkoust">{x.nazev}</th>{x.pocty.map((n, i) => <td key={DRUHY[i]} className="py-2.5 pr-4 text-right tabular-nums text-inkoust">{n || "–"}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : <p className="mt-5 rounded-[20px] bg-plocha px-5 py-4 text-male text-tlum">Zatím žádné potvrzené hlášení.</p>}
      {r.nepotvrzenych > 0 && <p className="mt-3 text-drobne text-tlum2">Dalších {r.nepotvrzenych} {sklon(r.nepotvrzenych, "hlášení nikdo nepotvrdil a nepočítá se.", "hlášení nikdo nepotvrdil a nepočítají se.", "hlášení nikdo nepotvrdil a nepočítají se.")}</p>}
    </section>
  );
}
