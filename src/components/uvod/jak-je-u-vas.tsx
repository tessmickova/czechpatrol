"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/config/web";
import mapa from "@/lib/kraje/mapa-kraju.json";
import { KRAJE_WEBU, kratceKraj } from "@/lib/kraje";
import { DRUHY_HLASENI, kZodpovezeni, mistoHlaseni, okresyKraje, type DruhHlaseni } from "@/lib/uvod/hlaseni";
import { OTAZKY_SOUCTU, podilKraje, ZNOVU_ZA, type Soucty } from "@/lib/uvod/soucty";
import { sklon } from "../zeme";
import { Otazka, type StavHlaseni } from "./hlaseni-lidi";
import { NADPIS } from "./sekce";
import k from "./navrat.module.css";

/*
  Živý hlas lidí bez chatu (24. 12. 2026, provozovatelka: „moderace není
  možná“). Není co psát, tedy ani co schvalovat. Potíž potvrzují ostatní
  (25. 12. 2026) a před odesláním se web zeptá: klepnout omylem je snadné.
  Sirénu ani útok v nabídce schválně nemáme.
*/
type Zalozka = "stav" | "priprava";
const KLIC = "cp:soucty-priprava";
const NAZVY: Record<Zalozka, string> = { stav: "Jak je u vás?", priprava: OTAZKY_SOUCTU.priprava.nazev };

function VyberKraje({ kraj, onKraj }: { kraj: string | null; onKraj: (k: string | null) => void }) {
  return (
    <label className="block text-drobne text-tlum">Kraj
      <select value={kraj ?? ""} onChange={(e) => onKraj(e.target.value || null)} className={k.vyber}>
        <option value="">Vyberte kraj</option>
        {KRAJE_WEBU.map((x) => <option key={x.klic} value={x.klic}>{kratceKraj(x)}</option>)}
      </select>
    </label>
  );
}

function MapaKraju({ barva, sytost, kraj, onKraj, popis }: { barva: string; /** 0–1, nebo null bez dat. */ sytost: (klic: string) => number | null; kraj: string | null; onKraj: (k: string) => void; popis: string }) {
  return (
    <svg viewBox={`0 0 ${mapa.sirka} ${mapa.vyska}`} role="img" aria-label={popis} className={`${k.mapa} ${barva}`}>
      {Object.entries(mapa.kraje as Record<string, { d: string }>).map(([klic, x]) => {
        const p = sytost(klic);
        return <path key={klic} d={x.d} onClick={() => onKraj(klic)} className={`${p !== null ? k.sDaty : ""} ${kraj === klic ? k.mujKraj : ""}`} style={p !== null ? { fillOpacity: 0.12 + p * 0.88 } : undefined} />;
      })}
    </svg>
  );
}

function Nahlasit({ h, kraj, onKraj }: { h: StavHlaseni; kraj: string | null; onKraj: (k: string | null) => void }) {
  const [volba, setVolba] = useState<string>("");
  const [druh, setDruh] = useState<DruhHlaseni | null>(null);
  const okresy = okresyKraje(kraj);
  /* Praha je jeden okres; okres z minulého kraje neplatí. */
  const okres = okresy.length === 1 ? okresy[0][0] : okresy.some(([x]) => x === volba) ? volba : "";
  const moje = h.vse.filter((x) => ["nahlasil", "ano"].includes(h.moje[x.id]?.co ?? ""));
  const dalsi = kZodpovezeni(h.vse, kraj, h.moje);
  return (
    <>
      {moje.map((x) => (
        <p key={x.id} aria-live="polite" className="mt-4 rounded-[14px] bg-plocha2 px-4 py-3 text-male leading-snug text-inkoust">
          <b>{mistoHlaseni(x)}: {DRUHY_HLASENI[x.druh].nazev.toLowerCase()}.</b> {x.potvrzeno ? "Potvrdili to i další." : "Čeká, až to potvrdí další lidé z kraje."}{" "}
          <button type="button" disabled={h.posila} onClick={() => h.zpet(x.id)} data-mereni="Hlášení: vzít zpět" className="odkaz inline-block py-1.5 font-semibold">Vzít zpět</button>
        </p>
      ))}
      {druh && kraj && okres ? (
        <div className="mt-4 rounded-[14px] bg-plocha2 p-4">
          <p className="text-zaklad font-bold leading-snug text-inkoust">{DRUHY_HLASENI[druh].nazev}, {mistoHlaseni({ kraj, okres }).replace("Okres", "okres")}. Odeslat?</p>
          <p className="mt-1 text-drobne text-tlum">Lidí z kraje se zeptáme, jestli to platí i u nich.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={h.posila} onClick={async () => { if (await h.nahlas(kraj, okres, druh)) setDruh(null); }} data-mereni={`Hlášení: odeslat ${druh}`} className={`${k.odpovedMala} ${k.odpovedPlna}`}>Odeslat</button>
            <button type="button" onClick={() => setDruh(null)} data-mereni="Hlášení: zpět" className={k.odpovedMala}>Zpět</button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-2">
            <VyberKraje kraj={kraj} onKraj={onKraj} />
            <label className="block text-drobne text-tlum">Okres
              <select value={okres} disabled={okresy.length < 2} onChange={(e) => setVolba(e.target.value)} className={k.vyber}>
                <option value="">{kraj ? "Vyberte okres" : "Nejdřív kraj"}</option>
                {okresy.map(([x, n]) => <option key={x} value={x}>{n}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-2.5 grid gap-2">
            {(Object.keys(DRUHY_HLASENI) as DruhHlaseni[]).map((x) => <button key={x} type="button" disabled={!okres} onClick={() => setDruh(x)} data-mereni={`Hlášení: ${x}`} className={k.odpoved}>{DRUHY_HLASENI[x].nazev}</button>)}
          </div>
        </>
      )}
      {h.chyba && <p role="alert" className="mt-3 text-male text-pozor-text">{h.chyba}</p>}
      {dalsi.length > 0 && <div className="mt-4 space-y-4 border-t border-linka pt-4">{dalsi.slice(0, 3).map((x) => <Otazka key={x.id} x={x} h={h} />)}</div>}
    </>
  );
}

function Priprava({ kraj, onKraj, soucty, nacti }: { kraj: string | null; onKraj: (k: string | null) => void; soucty: Soucty | null; nacti: () => void }) {
  const [odpovezeno, setOdpovezeno] = useState(false);
  const [zprava, setZprava] = useState<string | null>(null);
  const [posila, setPosila] = useState(false);
  useEffect(() => { try { setOdpovezeno(Date.now() - Number(localStorage.getItem(KLIC) ?? 0) < ZNOVU_ZA); } catch { /* bez úložiště brzdí server */ } }, []);
  const posli = async (odpoved: string) => {
    if (!kraj) return;
    setPosila(true); setZprava(null);
    try {
      const r = await fetch(`${API_URL}/soucty`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ druh: "priprava", kraj, odpoved }) });
      if (r.ok) {
        try { localStorage.setItem(KLIC, String(Date.now())); } catch { /* nevadí */ }
        setOdpovezeno(true); nacti();
      } else setZprava((await r.json().catch(() => null))?.chyba ?? "Odpověď se nepodařilo odeslat.");
    } catch { setZprava("Odpověď se nepodařilo odeslat. Zkuste to za chvíli."); }
    setPosila(false);
  };
  const muj = KRAJE_WEBU.find((x) => x.klic === kraj), p = kraj ? podilKraje(soucty?.priprava[kraj]) : null;
  if (odpovezeno) return <p aria-live="polite" className="mt-4 text-zaklad leading-relaxed text-inkoust"><b>Díky, započítáno.</b>{" "}{muj && (p ? `${muj.vNabidce}: ${slovoPodilu(p)}.` : `${muj.vNabidce} se ukáže, až bude odpovědí víc.`)}</p>;
  return (
    <>
      <div className="mt-4"><VyberKraje kraj={kraj} onKraj={onKraj} /></div>
      <div className="mt-2.5 grid gap-2">
        {OTAZKY_SOUCTU.priprava.moznosti.map((m) => <button key={m.klic} type="button" disabled={!kraj || posila} onClick={() => posli(m.klic)} data-mereni={`Součty priprava: ${m.klic}`} className={k.odpoved}>{m.nazev}</button>)}
      </div>
      {zprava && <p role="alert" className="mt-3 text-male text-pozor-text">{zprava}</p>}
    </>
  );
}
const slovoPodilu = (p: { procent: number; celkem: number }) => `${p.procent}\u00a0% vydrží tři dny, ${p.celkem} ${sklon(p.celkem, "odpověď", "odpovědi", "odpovědí")}`;

export function JakJeUVas({ h, kraj, onKraj }: { h: StavHlaseni; kraj: string | null; onKraj: (k: string | null) => void }) {
  const [druh, setDruh] = useState<Zalozka>("stav");
  const [soucty, setSoucty] = useState<Soucty | null>(null);
  const nacti = () => void fetch(`${API_URL}/soucty`).then((r) => (r.ok ? r.json() : null)).then((x) => x?.priprava && setSoucty(x)).catch(() => {});
  useEffect(() => { if (API_URL) nacti(); }, []);
  if (!API_URL) return null;

  const potvrzena = h.vse.filter((x) => x.potvrzeno && x.druh in DRUHY_HLASENI);
  const sData = KRAJE_WEBU.flatMap((x) => { const p = podilKraje(soucty?.priprava[x.klic]); return p ? [`${x.vNabidce}: ${slovoPodilu(p)}`] : []; });
  return (
    <section id="jak-je-u-vas" aria-labelledby="jak-je-u-vas-nadpis" className={k.karta}>
      <div role="group" aria-label="Otázka" className="mb-4 flex flex-wrap gap-2">
        {(["stav", "priprava"] as const).map((d) => <button key={d} type="button" aria-pressed={druh === d} onClick={() => setDruh(d)} className={k.prepinac}>{NAZVY[d]}</button>)}
      </div>
      <div className="grid flex-1 gap-5 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col">
          <h2 id="jak-je-u-vas-nadpis" className={NADPIS}>{NAZVY[druh]}</h2>
          <p className="mt-1.5 text-male text-tlum">{druh === "stav" ? "Nahlaste potíž, ostatní z kraje ji potvrdí." : OTAZKY_SOUCTU.priprava.veta}</p>
          {druh === "stav" ? <Nahlasit h={h} kraj={kraj} onKraj={onKraj} /> : <Priprava kraj={kraj} onKraj={onKraj} soucty={soucty} nacti={nacti} />}
        </div>
        <div className="flex min-w-0 flex-col justify-center">
          {druh === "stav" ? (
            <>
              <MapaKraju barva={k.potiz} kraj={kraj} onKraj={onKraj} sytost={(x) => { const n = potvrzena.filter((y) => y.kraj === x).length; return n ? Math.min(1, 0.4 + n * 0.2) : null; }} popis={potvrzena.length ? `Mapa krajů. Potvrzené potíže: ${potvrzena.map((x) => `${mistoHlaseni(x)}, ${DRUHY_HLASENI[x.druh].nazev.toLowerCase()}`).join("; ")}` : "Mapa krajů, žádná potvrzená potíž"} />
              <p className="mt-3 text-drobne leading-snug text-tlum">{potvrzena.length ? potvrzena.slice(0, 4).map((x) => `${mistoHlaseni(x)}: ${DRUHY_HLASENI[x.druh].nazev.toLowerCase()}`).join(" · ") : "Teď tu není žádná potvrzená potíž."}</p>
            </>
          ) : (
            <>
              <MapaKraju barva={k.dobre} kraj={kraj} onKraj={onKraj} sytost={(x) => { const p = podilKraje(soucty?.priprava[x]); return p ? p.procent / 100 : null; }} popis={sData.length ? `Mapa krajů. ${sData.join(". ")}` : "Mapa krajů, zatím bez dat"} />
              <p className="mt-3 text-drobne leading-snug text-tlum">{sData.length ? `Čím sytější barva, tím víc lidí tři dny vydrží (${OTAZKY_SOUCTU.priprava.okno}).` : "Kraj se vybarví, až z něj přijde dost odpovědí."}</p>
            </>
          )}
        </div>
      </div>
      <p className="mt-4 text-drobne leading-snug text-tlum2">{druh === "stav" ? "Na mapě jsou jen hlášení, která potvrdili aspoň tři lidé. Poruchu nahlaste i svému dodavateli." : "Anonymní a neověřené odpovědi jen z Česka."}</p>
    </section>
  );
}
