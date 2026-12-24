"use client";

import { useEffect, useMemo, useState } from "react";
import { useZiveHodiny } from "../cas-klient";
import { useMujKraj } from "../kraj-klient";
import { krajPodleKlice, type KrajWebu } from "../kraje";
import { jeSnimek, prijmiSnimek, type KonfiguraceCerstvosti } from "../prehled/model";
import type { SnimekPrehledu } from "../prehled/typy";
import { SLUZBY, snimekSluzeb } from "../sluzby";
import { useStavSluzeb, type ZivyStav } from "../sluzby-klient";
import { prehledSluzeb, sluzbyKratce, type KlicSluzby, type PrehledSluzeb, type SluzbaVstup, type SouvislostVstup, type VypadekVstup } from "./sluzby-uvodu";
import { uredniKratce, uredniPrehled, type UredniPrehled, type UredniVstup } from "./uredni";
import { vystrahyKratce, vystrahyUvodu, type VystrahyUvodu } from "./vystrahy";

/*
  Přehled dne pro prohlížeč (22. 12. 2026): jeden výpočet pro úvod i pro
  postranní sloupec ostatních stránek. Dokud ho měl každý vlastní, tvrdil
  sloupec na Připravenosti něco jiného než úvod.

  Závěry se počítají se skutečným časem ze surového snímku; stránka
  z mezipaměti proto sama přizná, že je stará. Novější snímek se stáhne po
  načtení, při návratu na kartu a po pěti minutách.
*/
const OBNOVA_MS = 5 * 60_000;

function useSnimek(vychozi: SnimekPrehledu): SnimekPrehledu {
  const [snimek, setSnimek] = useState(vychozi);
  useEffect(() => {
    let zruseno = false;
    const nacti = () => {
      fetch("/prehled.json", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => { if (!zruseno && jeSnimek(j)) setSnimek((s) => prijmiSnimek(s, j)); })
        .catch(() => { /* zůstane starý a model ho podle času sám zhorší */ });
    };
    nacti();
    const t = setInterval(nacti, OBNOVA_MS);
    const vid = () => { if (document.visibilityState === "visible") nacti(); };
    document.addEventListener("visibilitychange", vid);
    return () => { zruseno = true; clearInterval(t); document.removeEventListener("visibilitychange", vid); };
  }, []);
  return snimek;
}

/** Výpadek, který hlásí sám provozovatel; omezení se nepočítá — Cloudflare ho má skoro pořád. */
function signalySluzeb(stavy: readonly ZivyStav[]): Partial<Record<KlicSluzby, string[]>> {
  const komunikace = SLUZBY.filter((s) => s.tyka === "komunikace" && stavy.find((x) => x.klic === s.klic)?.stav === "vypadek").map((s) => s.nazev);
  return komunikace.length ? { komunikace } : {};
}

/** Vstupy, které připraví server (src/lib/uvod/data-uvodu.ts, vstupyPrehledu). */
export interface VstupyPrehledu {
  ted: number;
  snimek: SnimekPrehledu;
  konfigurace: KonfiguraceCerstvosti;
  uredni: UredniVstup[];
  sluzby: SluzbaVstup[];
  vypadek: VypadekVstup | null;
  souvislosti: SouvislostVstup[];
}

export interface OdpovedDne {
  klic: string;
  /** Kotva boxu na úvodu, bez mřížky. */
  kotva: string;
  ikona: "vystraha" | "vaha" | "elektrina" | "osa";
  otazka: string;
  slovo: string;
  doplnek: string;
  pozor: boolean;
}

export interface PrehledDne {
  ted: number;
  snimek: SnimekPrehledu;
  kraj: KrajWebu | null;
  klicKraje: string | null;
  vyberKraj: (k: string | null) => void;
  vystrahy: VystrahyUvodu;
  uredni: UredniPrehled;
  sluzby: PrehledSluzeb;
  online: { stavy: ZivyStav[]; kdy: string | null };
  /** Výstrahy, úřední stav a služby jednou větou. */
  odpovedi: OdpovedDne[];
}

export function usePrehledDne(v: VstupyPrehledu): PrehledDne {
  const ted = useZiveHodiny(v.ted);
  const snimek = useSnimek(v.snimek);
  const [klicKraje, vyberKraj] = useMujKraj();
  const kraj = krajPodleKlice(klicKraje);
  const online = useStavSluzeb(snimekSluzeb());

  const vystrahy = useMemo(() => vystrahyUvodu(snimek, kraj, v.konfigurace, ted), [snimek, kraj, v.konfigurace, ted]);
  const uredni = useMemo(() => uredniPrehled(v.uredni, snimek, v.konfigurace, ted), [v.uredni, snimek, v.konfigurace, ted]);
  const sluzby = useMemo(
    () => prehledSluzeb({ sluzby: v.sluzby, vypadek: v.vypadek, souvislosti: v.souvislosti, signaly: signalySluzeb(online.stavy) }, snimek, v.konfigurace, ted),
    [v.sluzby, v.vypadek, v.souvislosti, online.stavy, snimek, v.konfigurace, ted],
  );
  const odpovedi: OdpovedDne[] = [
    { klic: "vystrahy", kotva: "vystrahy", ikona: "vystraha", otazka: kraj ? `Výstrahy, ${kraj.vNabidce}` : "Úřední výstrahy", ...vystrahyKratce(vystrahy, ted) },
    { klic: "uredni", kotva: "opatreni", ikona: "vaha", otazka: "Co stát vyhlásil", ...uredniKratce(uredni) },
    { klic: "sluzby", kotva: "sluzby", ikona: "elektrina", otazka: "Základní služby", ...sluzbyKratce(sluzby) },
  ];
  return { ted, snimek, kraj, klicKraje, vyberKraj, vystrahy, uredni, sluzby, online, odpovedi };
}
