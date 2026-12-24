"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { KANALY } from "@/config/web";
import { kdyKratce, pevneDatum } from "@/lib/cas";
import type { CelkovyStav, Pasmo } from "@/lib/typy";
import type { MapaUvodu } from "@/lib/uvod/data-uvodu";
import { denUdalosti, podleVahy, STUPNICE, udalostKratce, udalostVCesku, vOkneFront, zemeNaMape, type KlicFronty, type Mira, type StavFronty, type UdalostFronty } from "@/lib/uvod/fronty";
import type { PrehledDne } from "@/lib/uvod/klient";
import type { PocasiNaTabuli } from "@/lib/uvod/pocasi";
import type { StavTabule } from "@/lib/uvod/stav-tabule";
import { ROZLOZENI_SIROKE, ROZLOZENI_TELEFON, vyrezMapy } from "@/lib/uvod/vyrez";
import { ODKAZ_CHMI, type VystrahyUvodu } from "@/lib/uvod/vystrahy";
import { nazevZeme, vlajkaMista, VLAJKY_ZEMI } from "@/lib/zeme-nazvy";
import { Ikona, type NazevIkony } from "../ikony";
import { usePohyb } from "../pohyb";
import { sklon, Vlajka } from "../zeme";
import s from "./tabule.module.css";
import { VyberKraje } from "./vyber-kraje";

/*
  Tabule: co se ve které oblasti děje, jak moc a jestli se to týká Česka
  (22. 12. 2026, zadání provozovatelky: „pochopit v jedné vteřině“).
    verdikt   — nejvážnější věc v Česku, kdy se stala, jak to je teď a jak
                je závažná,
    mapa      — kde se co děje: na zemi vlajka, jméno a ikona oblasti,
    dlaždice  — každá oblast zvlášť pro Česko a pro Evropu; velká je ta, ve
                které se v Česku něco děje.
  Všechno ostatní je na jedno klepnutí. Pravidla jsou v src/lib/uvod/ a počítají
  jen z doložených událostí za 14 dní.

  Paprsek radaru a kruhy kolem Česka jsou pryč (23. 12. 2026): připomínaly
  zaměřovač a Česko v něm cíl. Pohyb nesou jen značky.

  Podoba prošla dvěma zkouškami se čtenáři, které hrála AI (docs/DASHBOARD.md,
  část 11). Co je zmátlo, je v komentářích u toho, co to nahradilo.
*/
/** Jméno vlevo od značky tam, kde by vpravo leželo přes jinou značku. */
const JMENO_VLEVO = new Set(["KGD", "DE", "AT", "SI", "HR", "BA", "ME", "XK", "AL", "NO", "SE", "DK", "IT", "GB", "IE", "FR", "ES", "PT"]);
const vycet = (x: string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);

/** Ke kdy je přehled. Na počítači stojí na mapě, na telefonu u nadpisu oblastí: na mapě by tam ležel přes značku. */
export function Aktualizovano({ stari, ted }: { stari: { stare: boolean; kdy: string | null }; ted: number }) {
  return <span className="whitespace-nowrap"><span aria-hidden className={`mr-1.5 inline-block h-2 w-2 rounded-full ${stari.stare ? "bg-pozor" : "bg-klid"}`} />aktualizováno {stari.kdy ? pevneDatum(kdyKratce(stari.kdy, ted)) : "neznámo kdy"}</span>;
}

type Vybrano = KlicFronty | "pocasi" | null;

const TLACITKO = "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-male font-bold transition-colors";
export const TLACITKO_PLNE = `${TLACITKO} bg-akcent text-papir hover:bg-akcent-svetla`;
export const TLACITKO_OBRYS = `${TLACITKO} border border-akcent text-inkoust hover:bg-akcent/15`;

/* ---------- drobné přístroje ---------- */
const OBVOD = 2 * Math.PI * 21;
/** Prstenec 0–10 na 280 stupňů. Ukazuje Česko; prázdný = v Česku nic doloženého. */
function Prstenec({ bod, ikona }: { bod: number; ikona: NazevIkony }) {
  const draha = OBVOD * (280 / 360);
  return (
    <span className={s.prstenec} aria-hidden>
      <svg viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="21" className={s.draha} strokeDasharray={`${draha} ${OBVOD}`} />
        {bod > 0 && <circle cx="24" cy="24" r="21" className={s.hodnota} strokeDasharray={`${(draha * bod) / 10} ${OBVOD}`} />}
      </svg>
      <Ikona nazev={ikona} velikost={22} tah={1.8} />
    </span>
  );
}

/**
 * Stupnice v barvách pásem. Se slovy má čtyři díly a je zároveň legendou
 * k mapě: „vysoká“ samotné neříká, jestli je nad ní ještě něco, a deset dílků
 * vedle „3. stupeň ze 4“ vypadalo jako chyba. Deset jich je v podrobnostech.
 */
function Stupnice({ bod, slova = false, popis }: { bod: number; slova?: boolean; popis?: string }) {
  return (
    <span className={s.stupnice} {...(popis ? { role: "img", "aria-label": popis } : { "aria-hidden": true })}>
      {STUPNICE.map((z) => (
        <span key={z.pasmo} className={s[z.pasmo]} style={{ flex: slova ? 1 : z.do - z.od + 1 }}>
          <span className={s.dilky}>{Array.from({ length: slova ? 1 : z.do - z.od + 1 }, (_, i) => <span key={i} className={z.od + i <= bod ? s.plny : ""} style={{ animationDelay: `${(z.od + i) * 45}ms` }} />)}</span>
          {slova && <span className={`mt-1 block text-[13px] leading-tight ${bod >= z.od && bod <= z.do ? `font-bold ${s.slovo}` : "text-tlum"}`}>{z.slovo}</span>}
        </span>
      ))}
    </span>
  );
}

/** Co znamená která barva na mapě. */
function Legenda({ trida }: { trida: string }) {
  /* Třída pro šířku stojí na obalu: v modulu má legenda vlastní display a přebila by ji. */
  return <div className={trida}><p className={`${s.legenda} text-[13px] leading-tight text-tlum`}>{STUPNICE.map((z) => <span key={z.pasmo} className={s[z.pasmo]}>{z.slovo}</span>)}</p></div>;
}

type RadekOblasti = { nazev: string; vlajky: string[]; pasmo: Pasmo | null; slovo: string };
/** Českou vlajku zná každý: kde je dlaždice úzká, stojí sama a uvolní místo slovu. */
const jenVlajka = (vlajky: string[], silne: boolean) => (vlajky.length > 1 ? "sr-only" : vlajky[0] === "CZ" && !silne ? "max-sm:sr-only lg:max-xl:sr-only" : "");
const VLAJEK = 3;

/**
 * „🇨🇿 Česko: vysoká“ — míra vždycky řekne, komu patří. Vlajky jsou tu kvůli
 * rychlé orientaci: u víc zemí stojí místo jmen, jména přečte čtečka.
 */
function Oblast({ nazev, vlajky, pasmo, slovo, silne = false }: RadekOblasti & { silne?: boolean }) {
  return (
    <span className={`flex items-center gap-1.5 whitespace-nowrap leading-tight text-tlum ${silne ? "text-male sm:text-zaklad" : "text-[13px] sm:text-drobne"} ${pasmo ? s[pasmo] : s.zadna}`}>
      {vlajky.length > 0 && <span aria-hidden className="flex shrink-0 items-center gap-[3px] [&_*]:!text-[14px]">{vlajky.slice(0, VLAJEK).map((k) => <Vlajka key={k} kod={k} />)}{vlajky.length > VLAJEK && <span className="!text-[13px] tabular-nums">+{vlajky.length - VLAJEK}</span>}</span>}
      <span className={jenVlajka(vlajky, silne)}>{nazev}:</span>
      <span aria-hidden className={`${s.tecka} ${pasmo ? "" : s.teckaPrazdna}`} />
      <span className={pasmo ? (silne ? `font-bold ${s.slovo}` : "font-semibold text-inkoust") : ""}>{slovo}</span>
    </span>
  );
}

/* ---------- podrobnosti ---------- */
function Pruh({ nazev, m, dovetek, prazdno }: { nazev: string; m: Mira | null; dovetek?: string; prazdno: string }) {
  return (
    <div className={m ? s[m.pasmo] : s.zadna}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-male">
        <span className="font-semibold text-inkoust">{nazev}</span>
        <span className={m ? `font-bold ${s.slovo}` : "text-tlum"}>{m ? `závažnost ${m.slovo}, ${m.bod} z 10` : prazdno}</span>
      </div>
      <Stupnice bod={m?.bod ?? 0} />
      {dovetek && <p className="mt-1.5 text-drobne leading-snug text-tlum">{dovetek}</p>}
    </div>
  );
}

function Udalost({ u }: { u: UdalostFronty }) {
  const kde = u.kodZeme === "CZ" ? "V Česku" : `${nazevZeme(u.misto ?? u.kodZeme)}${u.vCesku ? ", dopad v Česku" : ""}`;
  return (
    <Link href={`/incident/${u.slug}/`} data-mereni={`Fronta: událost (${u.vCesku ? "Česko" : "jinde"})`} className="group flex items-start gap-3 rounded-[14px] bg-plocha2 px-3.5 py-3 transition-colors hover:bg-[rgb(255_255_255/0.1)]">
      <span className="pt-[2px] leading-none"><Vlajka kod={u.kodZeme} /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-drobne text-tlum">{kde} · {denUdalosti(u.stalo)}</span>
        <span className="block text-zaklad font-semibold leading-snug text-inkoust">{u.titulek}</span>
        {u.dopad && <span className="mt-1 block text-male leading-snug text-tlum">{u.dopad}</span>}
      </span>
      <Ikona nazev="nahoru" velikost={13} tah={2} trida="mt-1.5 shrink-0 rotate-90 text-tlum2 group-hover:text-akcent" />
    </Link>
  );
}

/** Co v podrobnostech ukázat: zemi, na kterou člověk klepl, Česko a potom nejvážnější události odkudkoli. */
function vyberUdalosti(f: StavFronty, udalosti: readonly UdalostFronty[], zeme: string | null, ted: number): UdalostFronty[] {
  const moje = udalosti.filter((u) => u.fronty.includes(f.klic) && vOkneFront(u.kdy, ted)).sort(podleVahy);
  const v = [zeme && moje.find((u) => (u.misto ?? u.kodZeme) === zeme || u.zasahlo.includes(zeme)), udalostVCesku(f), ...moje];
  return [...new Set(v.filter((u): u is UdalostFronty => Boolean(u)))].slice(0, 3);
}

function DetailFronty({ f, udalosti, neovereno }: { f: StavFronty; udalosti: UdalostFronty[]; /** Přehled je starý nebo je ověřených zpráv málo: prázdno neznamená „bez události“. */ neovereno: boolean }) {
  const prazdno = neovereno ? "nestanoveno" : "bez doložené události";
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Pruh prazdno={prazdno} nazev="Česko" m={f.cesko} dovetek={f.cesko ? `${f.cesko.udalosti} ${sklon(f.cesko.udalosti, "událost", "události", "událostí")} za 14 dní` : "neznamená, že se nic nestalo"} />
        <Pruh prazdno={prazdno} nazev="Evropa" m={f.okoli} dovetek={f.zeme.length ? f.zeme.slice(0, 5).map(nazevZeme).join(", ") : undefined} />
      </div>
      {udalosti.length > 0 && <div className="space-y-2">{udalosti.map((u) => <Udalost key={u.slug} u={u} />)}</div>}
      <div className="flex flex-wrap gap-2.5">
        <Link href={f.rada.kam} data-mereni={`Fronta: rada ${f.klic}`} className={`${TLACITKO_PLNE} max-sm:w-full`}><Ikona nazev="seznam" velikost={17} tah={2} />{f.rada.text}</Link>
        <Link href={`/udalosti/?tema=${f.tema}`} data-mereni={`Fronta: události ${f.klic}`} className={`${TLACITKO_OBRYS} max-sm:w-full`}>{f.udalosti}</Link>
      </div>
      <p className="text-drobne text-tlum"><Link href="/metodika/#fronty" data-mereni="Tabule: jak se počítá" className="odkaz inline-block py-1">Jak se závažnost počítá</Link></p>
    </div>
  );
}

function DetailPocasi({ v, p, kraj, onKraj }: { v: VystrahyUvodu; p: PocasiNaTabuli; kraj: string | null; onKraj: (k: string | null) => void }) {
  return (
    <div className="space-y-4">
      <VyberKraje kraj={kraj} onVyber={onKraj} id="kraj-pocasi" />
      <p className="text-zaklad font-semibold leading-snug text-inkoust">{v.odpoved}</p>
      <p className="text-male leading-snug text-tlum">{v.doplnek}</p>
      <div className="flex flex-wrap gap-2.5">
        {p.bod > 0 && <a href="#vystrahy" className={`${TLACITKO_PLNE} max-sm:w-full`}>Celé znění výstrahy</a>}
        <a href={ODKAZ_CHMI} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Fronta: web ČHMÚ" className={`${p.bod > 0 ? TLACITKO_OBRYS : TLACITKO_PLNE} max-sm:w-full`}>Výstrahy na webu ČHMÚ ↗</a>
      </div>
    </div>
  );
}

/* ---------- mapa ---------- */
const bodCss = (b: readonly number[]) => ({ "--px": b[0], "--py": b[1] }) as CSSProperties;

type Vyber = (k: Exclude<Vybrano, null>, kdo: HTMLElement, zeme?: string) => void;

function Mapa({ mapa, udalosti, ted, vybrano, onVyber, fronty }: { mapa: MapaUvodu; udalosti: UdalostFronty[]; ted: number; vybrano: Vybrano; onVyber: Vyber; fronty: StavFronty[] }) {
  const vse = useMemo(() => zemeNaMape(udalosti, ted), [udalosti, ted]);
  const fronta = fronty.some((f) => f.klic === vybrano) ? (vybrano as KlicFronty) : null;
  const videt = useMemo(() => (fronta ? zemeNaMape(udalosti.filter((u) => u.fronty.includes(fronta)), ted) : vse), [udalosti, ted, fronta, vse]);
  const cesko = mapa.zeme.CZ?.znacka ?? [mapa.sirka / 2, mapa.vyska / 2];
  /* Výřez podle všech zasažených zemí, ne podle vybrané fronty: mapa se pod prstem nesmí přeskládat. */
  const vyrez = useMemo(() => {
    const body = vse.map((z) => mapa.zeme[z.kod]?.znacka).filter((b): b is number[] => Boolean(b));
    const a = vyrezMapy(mapa, cesko, body, ROZLOZENI_TELEFON), b = vyrezMapy(mapa, cesko, body, ROZLOZENI_SIROKE);
    return { "--x1": a.x, "--y1": a.y, "--s1": a.s, "--v1": a.v, "--x2": b.x, "--y2": b.y, "--s2": b.s, "--v2": b.v } as CSSProperties;
  }, [mapa, vse, cesko]);
  const popis = (k: KlicFronty) => fronty.find((f) => f.klic === k)!;
  const valka = mapa.zeme.VALKA?.znacka;
  /* Česko je na mapě vždycky, i když se ho vybraná oblast netýká: podle něj se člověk na mapě najde. */
  const bezCeska = !videt.some((z) => z.kod === "CZ");
  return (
    <div className={s.platno} style={vyrez}>
      <div className={s.podklad} />
      <svg viewBox={`0 0 ${mapa.sirka} ${mapa.vyska}`} preserveAspectRatio="none" className={s.svit} aria-hidden>
        <defs><pattern id="srafy-valka" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v7" stroke="var(--color-tlum2)" strokeWidth="1.6" opacity="0.6" /></pattern></defs>
        {mapa.zeme.UA?.d && !videt.some((z) => z.kod === "UA") && <path d={mapa.zeme.UA.d} className={s.valka} />}
        {vse.map((z) => {
          const v = videt.find((x) => x.kod === z.kod);
          const d = mapa.zeme[z.kod]?.d;
          return d ? <path key={z.kod} d={d} className={`${s.zeme} ${s[(v ?? z).pasmo]}`} opacity={v ? 0.3 + v.bod * 0.055 : 0} /> : null;
        })}
      </svg>
      {valka && <span className={s.popisekValky} style={bodCss(valka)}>Ukrajina<br /><span className="font-normal">válka</span></span>}
      {bezCeska && <span aria-hidden className={`${s.znacka} ${s.doma} ${s.bezUdalosti}`} style={bodCss(cesko)}><Vlajka kod="CZ" /><span className={`${s.jmeno} ${s.dole}`}><span>Česko</span></span></span>}
      {vse.map((z, i) => {
        const misto = mapa.zeme[z.kod]?.znacka;
        if (!misto) return null;
        const v = videt.find((x) => x.kod === z.kod);
        const f = popis(fronta && v ? fronta : z.fronty[0]);
        const doma = z.kod === "CZ";
        return (
          <button key={z.kod} type="button" tabIndex={v ? undefined : -1} aria-hidden={v ? undefined : true} aria-expanded={vybrano === f.klic} aria-controls="detail-fronty" onClick={(e) => onVyber(f.klic, e.currentTarget, z.kod)} data-mereni={`Mapa: ${z.kod}`} aria-label={`${nazevZeme(z.kod)}: ${f.nazev.toLowerCase()}, závažnost ${(v ?? z).bod} z 10`}
            className={`${s.znacka} ${s[(v ?? z).pasmo]} ${doma ? s.doma : ""} ${v ? "" : s.mimo}`} style={{ ...bodCss(misto), animationDelay: `${120 + i * 70}ms` }}>
            <Ikona nazev={f.ikona} velikost={doma ? 24 : 17} tah={2} />
            <span aria-hidden className={`${s.jmeno} ${doma ? s.dole : JMENO_VLEVO.has(z.kod) ? s.vlevo : ""}`}>{doma ? <span><Vlajka kod="CZ" /> Česko</span> : <><Vlajka kod={z.kod} /> {nazevZeme(z.kod)}</>}</span>
          </button>
        );
      })}
    </div>
  );
}

function PauzaPohybu() {
  const [zapnuty, prepni] = usePohyb();
  return (
    <button type="button" onClick={prepni} title={zapnuty ? "Zastavit pohyb" : "Pustit pohyb"} className="grid h-11 w-11 place-items-center rounded-full text-tlum2 transition-colors hover:text-inkoust motion-reduce:hidden">
      <span className="sr-only">{zapnuty ? "Zastavit pohyb na stránce" : "Pustit pohyb na stránce"}</span>
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden><path d={zapnuty ? "M8 5v14M16 5v14" : "M8 5l11 7-11 7z"} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}

/* ---------- proužky nad tabulí ---------- */
/** Signál, který vyhodnotila redakce (data/mimoradne-signaly.json): řekne proč a že to není úřední. */
function MimoradnySignal({ m }: { m: NonNullable<CelkovyStav["mimoradny"]> }) {
  return (
    <details className="group mb-2.5 rounded-[18px] border border-pozor bg-plocha text-inkoust">
      <summary data-mereni="Tabule: mimořádný signál" className="flex min-h-[52px] items-center gap-3 px-4 py-2.5">
        <Ikona nazev="vykricnik" velikost={20} tah={2.1} trida="shrink-0 text-pozor" /><span className="min-w-0 flex-1 text-male leading-snug"><b className="font-bold">Mimořádný signál:</b> {m.kratce}. <span className="text-tlum">Naše vyhodnocení, ne úřední.</span></span><Ikona nazev="dolu" velikost={13} tah={2.2} trida="shrink-0 text-tlum transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-1.5 px-4 pb-4 text-male leading-snug text-tlum sm:pl-12"><p>{m.proc}</p><p>{m.mez}</p>{m.zaznam && <p><Link href={`/incident/${m.zaznam}/`} className="odkaz inline-block py-1">Záznam a zdroje</Link></p>}</div>
    </details>
  );
}

/* ---------- celá tabule ---------- */
export interface PropsTabule {
  d: PrehledDne;
  udalosti: UdalostFronty[];
  mapa: MapaUvodu;
  /** Oblasti, počasí a verdikt, spočítané jednou pro celý úvod (stav-tabule.ts). */
  stav: StavTabule;
  mimoradny: CelkovyStav["mimoradny"];
  /** Ke kdy jsou data na tabuli a jestli jsou stará (uvod.tsx, stariPrehledu). */
  stari: { stare: boolean; kdy: string | null };
  /** Služby v Česku. Na telefonu hned pod mapou a tlačítky, na počítači pod celou tabulí. */
  pod?: ReactNode;
}

export function Tabule({ d, stav, udalosti, mapa, mimoradny, stari, pod }: PropsTabule) {
  const [vybrano, setVybrano] = useState<Vybrano>(null);
  /* Podrobnosti se při zavírání skládají i s obsahem; bez toho by se prázdné zaklaply naráz. */
  const [posledni, setPosledni] = useState<Exclude<Vybrano, null>>("kyber");
  const [zeme, setZeme] = useState<string | null>(null);
  const detail = useRef<HTMLDivElement>(null);
  const nadpisDetailu = useRef<HTMLHeadingElement>(null);
  /* Kdo podrobnosti otevřel: po zavření se tam vrátí klávesnice i čtečka. */
  const otevrel = useRef<HTMLElement | null>(null);
  const zavri = () => { setVybrano(null); otevrel.current?.focus({ preventScroll: true }); };
  const vyber: Vyber = (k, kdo, z) => {
    if (k === vybrano && (z ?? null) === zeme) { zavri(); return; }
    otevrel.current = kdo;
    setPosledni(k); setZeme(z ?? null); setVybrano(k);
  };
  /* Na telefonu se podrobnosti otevřou pod dlaždicemi, za spodní lištou. Bez posunu to vypadalo, že se nic nestalo. */
  useEffect(() => {
    if (!vybrano) return;
    const t = setTimeout(() => {
      nadpisDetailu.current?.focus({ preventScroll: true });
      if (!matchMedia("(min-width: 1024px)").matches) detail.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }, 60);
    return () => clearTimeout(t);
  }, [vybrano, zeme]);

  const { fronty, pocasi, malo, verdikt: v } = stav;
  const { stare } = stari;
  const kdyBeh = stari.kdy ? pevneDatum(kdyKratce(stari.kdy, d.ted)) : null;
  /* Článek 4 je porada spojenců: do červeného pruhu nepatří, dokud platí jen on. */
  const jenPorada = d.uredni.plati.every((p) => p.klic === "clanek-4");
  const stupen = v.mira ? STUPNICE.findIndex((z) => v.mira!.bod >= z.od && v.mira!.bod <= z.do) + 1 : 0;
  const aktualizovano = <Aktualizovano stari={stari} ted={d.ted} />;

  /* Prázdno je tvrzení: smí zaznít, jen když je přehled čerstvý a ověřených zpráv dost. */
  const prazdno = stare || malo ? "nestanoveno" : "bez události";
  const kdePocasi = d.kraj ? "Váš kraj" : "Česko";
  /* Jediná země se jmenuje sama; u víc zemí stojí jejich vlajky a jména přečte čtečka. Jen ty, které uvedenou závažnost mají. */
  const venku = (x: StavFronty) => ({ nazev: x.zemeMiry.length ? vycet(x.zemeMiry.map(nazevZeme)) : "Evropa", vlajky: x.okoli ? x.zemeMiry.filter((k) => VLAJKY_ZEMI.has(vlajkaMista(k))) : [] });
  const dlazdice: { klic: Exclude<Vybrano, null>; nazev: string; ikona: NazevIkony; bod: number; oblasti: RadekOblasti[]; co: string }[] = [
    ...fronty.map((f) => ({
      klic: f.klic, nazev: f.nazev, ikona: f.ikona as NazevIkony, bod: f.cesko?.bod ?? 0,
      oblasti: [
        { nazev: "Česko", vlajky: ["CZ"], pasmo: f.cesko?.pasmo ?? null, slovo: f.cesko?.slovo ?? prazdno },
        { ...venku(f), pasmo: f.okoli?.pasmo ?? null, slovo: f.okoli?.slovo ?? prazdno },
      ],
      /* Událost z verdiktu stojí hned vedle; dlaždice ji neopakuje a řekne, kolik jich je. */
      co: ((u) => (!u ? "" : u.slug !== v.udalost?.slug ? udalostKratce(u) : f.cesko!.udalosti > 1 ? `${f.cesko!.udalosti} ${sklon(f.cesko!.udalosti, "doložená událost", "doložené události", "doložených událostí")} za 14 dní` : ""))(udalostVCesku(f)),
    })),
    {
      klic: "pocasi", nazev: "Počasí", ikona: "snih", bod: pocasi.bod,
      oblasti: [{ nazev: kdePocasi, vlajky: ["CZ"], pasmo: pocasi.pasmo, slovo: pocasi.slovo }, ...(pocasi.jinde ? [{ nazev: "Jiné kraje", vlajky: [], ...pocasi.jinde }] : [])],
      co: pocasi.jinde && pocasi.bod === 0 ? "" : pocasi.doplnek,
    },
  ];
  /* Velká je oblast, ve které je v Česku aspoň střední závažnost. Klidné zabírají řádek, ne půl obrazovky. */
  const velke = dlazdice.filter((x) => x.bod >= 4).sort((a, b) => b.bod - a.bod);
  const male = dlazdice.filter((x) => x.bod < 4);
  /* Od třetí velké by pravý sloupec na počítači přerostl mapu a pod ní by zůstala díra: velké se pak vejdou na dva řádky. */
  const tesne = velke.length > 2;
  const f = fronty.find((x) => x.klic === posledni);

  return (
    <section aria-labelledby="tabule-nadpis" id="dnes" className="scroll-mt-[92px]" onKeyDown={(e) => { if (e.key === "Escape" && vybrano) zavri(); }}>
      {stare && (
        <button type="button" onClick={() => location.reload()} className="mb-2.5 flex min-h-[52px] w-full items-center gap-3 rounded-[18px] border border-pozor bg-plocha px-4 py-2.5 text-left">
          <Ikona nazev="hodiny" velikost={22} tah={2} trida="shrink-0 text-pozor" /><span className="min-w-0 flex-1 text-male leading-snug text-inkoust">{kdyBeh ? `Tohle je stav z ${kdyBeh}, ne dnešní.` : "Nevíme, kdy byl přehled naposledy obnoven."}</span><span className="shrink-0 rounded-full bg-akcent px-4 py-2 text-male font-bold text-papir">Obnovit</span>
        </button>
      )}
      {d.uredni.plati.length > 0 && (
        <a href="#opatreni" data-mereni="Tabule: platné opatření" className={`mb-2.5 flex min-h-[52px] items-center gap-3 rounded-[18px] px-4 py-2.5 ${jenPorada ? "border border-pozor bg-plocha text-inkoust" : "bg-akcent text-papir"}`}>
          <Ikona nazev="vystraha" velikost={22} tah={2.1} trida="shrink-0" /><span className="min-w-0 flex-1 text-zaklad font-bold leading-snug">{d.uredni.odpoved}</span><Ikona nazev="dolu" velikost={15} tah={2.2} trida="shrink-0" />
        </a>
      )}
      {mimoradny && d.ted <= new Date(mimoradny.platiDo).getTime() && <MimoradnySignal m={mimoradny} />}
      {/*
        Pořadí v kódu: mapa, tlačítka, oblasti, podrobnosti, služby. Na telefonu
        jdou služby hned pod tlačítka, na počítači pod celou tabuli.
      */}
      <div className="relative grid gap-2 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-4">
        <div className={`${s.scena} lg:col-start-1 lg:row-start-1`}>
          <div className={`${s.verdikt} ${v.pasmo ? s[v.pasmo] : s.zadna}`}>
            <p aria-hidden className="text-drobne font-semibold leading-tight text-tlum sm:text-male">{v.kdy}</p>
            <h2 id="tabule-nadpis" className={`mt-1 font-bold leading-[1.06] tracking-[-0.03em] text-inkoust [text-wrap:balance] sm:mt-1.5 ${v.nadpis.length <= 24 ? "text-[28px] sm:text-[36px]" : "text-[23px] sm:text-[28px]"}`}><span className="sr-only">{v.kdy}: </span>{v.nadpis}</h2>
            {v.udalost && (
              <Link href={`/incident/${v.udalost.slug}/`} data-mereni="Tabule: nejvážnější událost" className="group pointer-events-auto mt-1.5 block text-male leading-snug text-inkoust [text-wrap:pretty] sm:mt-2.5 sm:text-zaklad">
                {v.udalost.text} <span className="whitespace-nowrap font-semibold text-akcent-svetla">Podrobnosti<Ikona nazev="nahoru" velikost={11} tah={2.4} trida="ml-1 inline-block rotate-90 transition-transform group-hover:translate-x-0.5" /></span>
              </Link>
            )}
            {v.mira && (
              <div className="mt-2.5 sm:mt-4">
                <p className="mb-1.5 flex items-baseline justify-between gap-3 text-drobne leading-tight text-tlum">
                  <span aria-hidden>Naše hodnocení: <b className="whitespace-nowrap font-bold text-inkoust">{stupen}. stupeň ze {STUPNICE.length}</b></span>
                  <Link href="/metodika/#fronty" data-mereni="Tabule: jak hodnotíme" className="odkaz pointer-events-auto relative whitespace-nowrap after:absolute after:-inset-x-2 after:-inset-y-3">Jak hodnotíme</Link>
                </p>
                <Stupnice bod={v.mira.bod} slova popis={`Naše hodnocení závažnosti: ${v.mira.slovo}, ${stupen}. stupeň ze ${STUPNICE.length}`} />
              </div>
            )}
            {v.stupen && <p className={`mt-1.5 text-male font-bold leading-tight sm:text-zaklad ${s.slovo}`}>{v.stupen}</p>}
            {/* Na telefonu mají přednost služby; tatáž rada je níž v Pozor na podvody nebo v podrobnostech oblasti. */}
            <p className={`mt-2 text-male leading-snug [text-wrap:pretty] sm:mt-3.5 ${v.udalost ? "text-tlum max-sm:hidden" : "text-inkoust sm:text-zaklad"}`}>{v.proMe}</p>
            {/* Bez stupnice potřebuje mapa legendu. Na telefonu stojí nad mapou: na ní by ležela přes značky. */}
            {!v.mira && <Legenda trida="mt-3 sm:hidden" />}
          </div>
          <div className={s.mapa}>
            <Mapa mapa={mapa} udalosti={udalosti} ted={d.ted} vybrano={vybrano} onVyber={vyber} fronty={fronty} />
            <div className={s.zavoj} />
            <div className="pointer-events-none absolute bottom-3 left-4 z-[4] space-y-1.5 text-[13px] leading-tight text-tlum sm:bottom-4 sm:left-6">
              {!v.mira && <Legenda trida="max-sm:hidden" />}
              <p className={`${s.cas} max-sm:hidden`}>{aktualizovano}</p>
            </div>
            <div className="absolute bottom-0 right-0 z-[4] sm:bottom-1.5 sm:right-1.5"><PauzaPohybu /></div>
          </div>
        </div>

        <div className="min-w-0 max-lg:contents lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-2.5">
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-2 max-lg:order-1 max-[359px]:grid-cols-1 lg:order-last lg:gap-2.5">
            <a href="#co-delat" data-mereni="Tabule: co mám dělat" className={`${TLACITKO_PLNE} !min-h-[50px] !gap-1.5 !px-2 whitespace-nowrap max-sm:!text-[14.5px]`}><Ikona nazev="seznam" velikost={17} tah={2.1} />Co mám dělat?</a>
            {KANALY.telegram && (
              <a href={KANALY.telegram} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Odebírat na Telegramu (úvod)" data-zapojeni="telegram" className={`${TLACITKO_OBRYS} !min-h-[50px] !gap-1.5 !px-2 whitespace-nowrap max-sm:!text-[14.5px]`}><Ikona nazev="zvonek" velikost={16} tah={2.1} />Odebírat na Telegramu</a>
            )}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 max-lg:order-3 max-lg:mb-2">
            <h3 className="whitespace-nowrap text-[22px] font-bold leading-tight tracking-[-0.02em] text-inkoust lg:sr-only">Závažnost podle oblastí</h3>
            <span className="text-[13px] leading-tight text-tlum sm:hidden">{aktualizovano}</span>
          </div>
          {velke.length > 0 && (
            <ul className={`bez-stropu grid min-w-0 gap-2 max-lg:order-3 lg:flex-1 lg:auto-rows-fr lg:grid-cols-1 lg:gap-2.5 ${velke.length % 2 ? "grid-cols-1" : "grid-cols-2 max-[379px]:grid-cols-1"}`}>
              {velke.map((x) => (
                <li key={x.klic}>
                  <button type="button" aria-expanded={vybrano === x.klic} aria-controls="detail-fronty" onClick={(e) => vyber(x.klic, e.currentTarget)} data-mereni={`Fronta: ${x.nazev}`} className={`${s.velka} ${tesne ? s.tesna : ""} ${x.oblasti[0].pasmo ? s[x.oblasti[0].pasmo] : s.zadna}`}>
                    <span className="grid grid-cols-[46px_minmax(0,1fr)] items-center gap-x-3 lg:grid-cols-[54px_minmax(0,1fr)]">
                      <span className="lg:row-span-2"><Prstenec bod={x.bod} ikona={x.ikona} /></span>
                      <span className="pr-3 text-zaklad font-bold leading-tight tracking-[-0.01em] text-inkoust sm:text-[18px]">{x.nazev}</span>
                      <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 max-lg:col-span-2 lg:mt-1">{x.oblasti.map((o, i) => <Oblast key={o.nazev} {...o} silne={i === 0} />)}{tesne && x.klic === "pocasi" && x.co && <span className="self-center text-drobne leading-tight text-tlum max-lg:hidden">{x.co}</span>}</span>
                    </span>
                    {/* Na telefonu jen míra: událost s datem stojí o kus níž v Událostech. */}
                    {x.co && <span className={`mt-2 block text-male leading-snug text-inkoust max-sm:hidden lg:pl-[66px] ${tesne ? "lg:hidden" : ""}`}>{x.co}</span>}
                    <Ikona nazev="nahoru" velikost={13} tah={2.2} trida="absolute right-3 top-3 rotate-90 text-tlum2 sm:right-4 sm:top-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ul className="bez-stropu grid min-w-0 grid-cols-2 gap-2 max-lg:order-4 max-[379px]:grid-cols-1 lg:gap-2.5 [&>li:last-child:nth-child(odd)]:col-span-full">
            {male.map((x) => (
              <li key={x.klic}>
                <button type="button" aria-expanded={vybrano === x.klic} aria-controls="detail-fronty" onClick={(e) => vyber(x.klic, e.currentTarget)} data-mereni={`Fronta: ${x.nazev}`} className={`${s.mala} ${x.oblasti[0].pasmo ? s[x.oblasti[0].pasmo] : s.zadna}`}>
                  <span className="flex items-center gap-2 pr-3"><Ikona nazev={x.ikona} velikost={20} tah={1.8} trida="shrink-0 text-inkoust" /><span className="text-male font-bold leading-tight text-inkoust">{x.nazev}</span></span>
                  <span className="mt-2 block space-y-1">
                    {x.oblasti.map((o) => <Oblast key={o.nazev} {...o} />)}
                    {x.klic === "pocasi" && x.co && <span className="block pl-[23px] text-[13px] leading-tight text-tlum sm:text-drobne">{x.co}</span>}
                  </span>
                  <Ikona nazev="nahoru" velikost={12} tah={2.2} trida="absolute right-2.5 top-2.5 rotate-90 text-tlum2" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div id="detail-fronty" ref={detail} className={`${s.rozbal} ${s.detail} max-lg:order-5`} data-otevreno={vybrano ? "" : undefined}>
          <div>
            <div className="rounded-[20px] border border-linka bg-plocha p-4 sm:p-5">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 ref={nadpisDetailu} tabIndex={-1} className="nadpis-boxu outline-none">{f?.nazev ?? "Počasí a povodně"}</h3>
                  {f && <p className="mt-0.5 text-drobne leading-snug text-tlum">{f.co}</p>}
                </div>
                <button type="button" onClick={zavri} aria-label="Zavřít podrobnosti" className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-tlum hover:text-inkoust"><Ikona nazev="krizek" velikost={16} tah={2} /></button>
              </div>
              {f ? <DetailFronty f={f} udalosti={vyberUdalosti(f, udalosti, zeme, d.ted)} neovereno={stare || malo} /> : <DetailPocasi v={d.vystrahy} p={pocasi} kraj={d.klicKraje} onKraj={d.vyberKraj} />}
            </div>
          </div>
        </div>
        {pod && <div className="min-w-0 max-lg:order-2 max-lg:my-10 lg:col-span-2 lg:row-start-2 lg:mt-10">{pod}</div>}
      </div>
      {/* Pro toho, kdo mapu nevidí: totéž jednou větou. Služby a opatření mají vlastní část hned pod tabulí. */}
      {fronty.some((x) => x.okoli) && <p className="sr-only">Jinde v Evropě máme doložené události v těchto oblastech: {vycet(fronty.filter((x) => x.okoli).map((x) => `${x.nazev.toLowerCase()} (závažnost ${x.okoli!.slovo})`))}.</p>}
    </section>
  );
}
