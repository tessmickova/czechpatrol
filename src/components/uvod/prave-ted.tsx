"use client";

import { useMemo, type CSSProperties } from "react";
import { kdyKratce } from "@/lib/cas";
import type { MapaUvodu } from "@/lib/uvod/data-uvodu";
import { zemeNaMape, type UdalostFronty } from "@/lib/uvod/fronty";
import { slovoNovych, type VyberNovych } from "@/lib/uvod/nove";
import type { StavTabule } from "@/lib/uvod/stav-tabule";
import { ODKAZ_CHMI } from "@/lib/uvod/vystrahy";
import { ROZLOZENI_TELEFON, vyrezMapy } from "@/lib/uvod/vyrez";
import { Piktogram, type NazevPiktogramu } from "../piktogram";
import s from "./tabule.module.css";

/*
  Cesty k mapě, zprávám a stavu služeb (24. 12. 2026, provozovatelka: „nesmí
  zapadnout další funkce webu“). Slovo „Mapa“ samo nikomu nic neřeklo, proto je
  místo něj zmenšená skutečná mapa a kolečko s počtem nových událostí. Stojí mezi
  dlaždicemi u pokynů; nahoře je hned pod lištou mapa sama. Nic nového netvrdí, jen opakuje stav.
*/

/** Zmenšená mapa z úvodu: stejný podklad i výřez, místo značek jen tečky v barvě závažnosti. */
function MiniMapa({ mapa, udalosti, ted, trida }: { mapa: MapaUvodu; udalosti: UdalostFronty[]; ted: number; trida: string }) {
  const { zeme, vyrez } = useMemo(() => {
    const zeme = zemeNaMape(udalosti, ted).flatMap((z) => (mapa.zeme[z.kod]?.znacka ? [{ ...z, misto: mapa.zeme[z.kod].znacka! }] : []));
    const v = vyrezMapy(mapa, mapa.zeme.CZ?.znacka ?? [mapa.sirka / 2, mapa.vyska / 2], [...zeme.map((z) => z.misto), ...mapa.neoverene.map((n) => mapa.zeme[n.kod].znacka!)], ROZLOZENI_TELEFON);
    return { zeme, vyrez: { "--x1": v.x, "--y1": v.y, "--s1": v.s, "--v1": v.v } as CSSProperties };
  }, [mapa, udalosti, ted]);
  return (
    <span aria-hidden className={trida}>
      <span className={s.miniPlatno} style={vyrez}>
        <span className={s.podklad} />
        {zeme.map((z) => <span key={z.kod} className={`${s.tecka} ${s[z.pasmo]} ${z.kod === "CZ" ? s.teckaDoma : ""}`} style={{ "--px": z.misto[0], "--py": z.misto[1] } as CSSProperties} />)}
      </span>
    </span>
  );
}

/** Kolečko s číslem jako u aplikací v telefonu; slovem ho řekne popisek vedle nebo čtečka. */
const Pocet = ({ n }: { n: number }) => (n > 0 ? <span aria-hidden className={s.pocet}>{n > 99 ? "99+" : n}</span> : null);

export function PraveTed({ ted, tabule, sluzby, zpravy }: { ted: number; tabule: StavTabule; sluzby: number; zpravy: string | null }) {
  const { pocasi } = tabule;
  const cile: { kam: string; pikto: NazevPiktogramu; nazev: string; stav: string; barva: string }[] = [
    { kam: "#co-delat", pikto: "sirena", nazev: "Něco se děje?", stav: "Co dělat", barva: s.cervena },
    { kam: "#udalosti", pikto: "dulezite", nazev: "Důležité zprávy", stav: zpravy ? kdyKratce(zpravy, ted) : "bez politiky", barva: s.zadna },
    { kam: "#sluzby", pikto: "blesk", nazev: "Služby", stav: sluzby ? `${sluzby} hlášení` : "bez hlášení", barva: sluzby ? s.zluta : s.zadna },
    { kam: pocasi.bod || pocasi.jinde ? "#vystrahy" : ODKAZ_CHMI, pikto: "mrak", nazev: "Počasí", stav: pocasi.slovo, barva: pocasi.pasmo ? s[pocasi.pasmo] : s.zadna },
  ];
  return (
    <nav aria-label="Právě teď" className="max-lg:hidden lg:col-span-8">
      <ul className="bez-stropu grid grid-cols-2 gap-2 sm:grid-cols-4">
        {cile.map((c) => (
          <li key={c.nazev}>
            <a href={c.kam} {...(c.kam.startsWith("http") ? { target: "_blank", rel: "nofollow noopener noreferrer" } : {})} data-mereni={`Právě teď: ${c.nazev}`} className={`${s.app} ${s.radek} ${s.zivy} ${c.barva} ${c.barva === s.zadna ? s.klidna : c.barva === s.cervena ? "" : s.hlasi}`}>
              <Piktogram nazev={c.pikto} trida="h-7 w-7 shrink-0" />
              <span className="min-w-0"><span className="block text-male font-bold leading-tight">{c.nazev}{c.kam.startsWith("http") ? " ↗" : ""}</span><span className={`block text-[13px] leading-tight ${c.barva === s.zadna ? "text-tlum" : `font-semibold ${s.slovo}`}`}>{c.stav}</span></span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Poslední řada dlaždic u pokynů: odkazy na zbytek stránky ve stejném tvaru jako situace. */
export function DalsiDlazdice({ ted, nove, dulezite, sluzby, mapa, udalosti, onNove }: { onNove: (v: VyberNovych | null) => void; ted: number; nove: number; dulezite: number; sluzby: number; mapa: MapaUvodu; udalosti: UdalostFronty[] }) {
  const cile: { kam: string; pikto: NazevPiktogramu | null; nazev: string; n: number; popis?: string }[] = [
    { kam: "#dnes", pikto: null, nazev: "Mapa dění", n: nove, popis: `${nove} ${slovoNovych(nove)} za 24 hodin` },
    { kam: "#udalosti", pikto: "dulezite", nazev: "Důležité zprávy", n: dulezite, popis: `${dulezite} ${slovoNovych(dulezite)} za 24 hodin` },
    { kam: "#sluzby", pikto: "wifi", nazev: "Co funguje", n: sluzby, popis: `${sluzby} hlášení` },
    { kam: "#priprava", pikto: "baterka", nazev: "Připravit se", n: 0 },
  ];
  return (
    <ul aria-label="Co se děje a jak se připravit" className="bez-stropu mt-2 grid grid-cols-4 gap-2 sm:mt-3 sm:gap-3">
      {cile.map((c) => (
        <li key={c.kam}>
          <a href={c.kam} onClick={c.kam === "#udalosti" ? () => onNove(c.n > 0 ? "dulezite" : null) : undefined} data-mereni={`Dlaždice: ${c.nazev}`} className={`${s.app} ${s.situace} ${s.odkazova} ${c.pikto ? "" : s.dlazdiceMapa}`}>
            {c.pikto ? <Piktogram nazev={c.pikto} trida={s.velky} /> : <MiniMapa mapa={mapa} udalosti={udalosti} ted={ted} trida={s.miniPozadi} />}
            <span className="text-[13px] font-bold leading-[1.15] tracking-[-0.015em] lg:text-[15px]">{c.nazev}{c.n > 0 && <span className="sr-only">, {c.popis}</span>}</span>
            <Pocet n={c.n} />
          </a>
        </li>
      ))}
    </ul>
  );
}
