"use client";

import { useState } from "react";
import { kdyKratce } from "@/lib/cas";
import type { UredniPolozka, UredniPrehled } from "@/lib/uvod/uredni";
import { AkceBoxu, Box, RadekRozbal, Radky, type TonBoxu } from "../box";

/*
  Co úředně platí. Kotva `opatreni` je z dřívějška: vedou na ni staré adresy
  /cr/ a /nato/ (public/_redirects) i odkazy z kanálů.
*/
const vycet = (x: string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);

function Polozka({ p, stav, ton, ted }: { p: UredniPolozka; stav?: string; ton?: TonBoxu; ted: number }) {
  return (
    <RadekRozbal nazev={p.nazev} stav={stav} ton={ton} mereni={`Úřední: ${p.nazev}`}>
      <p>{p.coToJe}</p>
      {p.precteno.length > 0 && <p className="text-drobne text-tlum2">Přečteno: {vycet(p.precteno)}.</p>}
      {p.nejde.length > 0 && <p className="text-drobne text-tlum2">Nejde načíst: {vycet(p.nejde.map((n) => `${n.nazev}${n.od ? `, naposledy ${kdyKratce(n.od, ted)}` : ""}`))}.</p>}
      <p className="text-drobne text-tlum2">
        {p.pravniZaklad && <>Právní základ: {p.pravniZaklad}. </>}
        {p.odkaz && <a href={p.odkaz.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{p.odkaz.nazev}</a>}
      </p>
    </RadekRozbal>
  );
}

export function BoxUredni({ u, ted }: { u: UredniPrehled; ted: number }) {
  /*
    Na telefonu jen odpověď a to, co platí nebo nejde ověřit; klidné položky
    na klepnutí. Osm řádků „nenašli jsme“ by tam odsunulo služby o obrazovku.
  */
  const [vse, setVse] = useState(false);
  const klidnych = u.skupiny.reduce((n, g) => n + g.polozky.length, 0);
  return (
    <Box
      id="opatreni"
      ikona="vaha"
      nadpis="Co úředně platí"
      meta={u.cteno ? `čteno ${kdyKratce(u.cteno, ted)}` : undefined}
      odpoved={u.odpoved}
      doplnek={u.doplnek}
      akce={<AkceBoxu kam="/zdroje/" mereni="Úřední: zdroje">Které weby čteme</AkceBoxu>}
    >
      {u.plati.length > 0 && <Radky navesti="Právě platí">{u.plati.map((p) => <Polozka key={p.klic} p={p} stav="platí" ton="vazne" ted={ted} />)}</Radky>}
      {u.neoverime.length > 0 && <Radky navesti="Teď neověříme, úřední weby nejdou načíst">{u.neoverime.map((p) => <Polozka key={p.klic} p={p} ted={ted} />)}</Radky>}
      {u.skupiny.map((g) => <Radky key={g.klic} navesti={g.navesti} trida={vse ? "" : "max-lg:hidden"}>{g.polozky.map((p) => <Polozka key={p.klic} p={p} ted={ted} />)}</Radky>)}
      {!vse && klidnych > 0 && (
        <button type="button" onClick={() => setVse(true)} data-mereni="Úřední: zobrazit položky" className="mt-4 inline-flex min-h-[44px] items-center rounded-full border border-linka px-5 text-male font-semibold text-inkoust transition-colors hover:border-tlum2 lg:hidden">
          Co všechno kontrolujeme ({klidnych})
        </button>
      )}
    </Box>
  );
}
