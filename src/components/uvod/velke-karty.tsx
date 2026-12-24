import Link from "next/link";
import { Ikona } from "../ikony";
import { Piktogram, type NazevPiktogramu } from "../piktogram";
import k from "./velke-karty.module.css";

/*
  Dvě velké karty: kalkulačka odolnosti a průvodce připraveností (24. 12. 2026,
  provozovatelka: „zajímavé CTA s grafikou a pohyblivými efekty“).

  Obrázek vypráví, co nástroj dělá: v domě docházejí zásoby, každá jinak
  rychle, a s nimi zhasínají okna; v průvodci přibývají odškrtnuté věci
  a štít se zavře. Výšky sloupců jsou ilustrace, ne údaj, proto bez čísel.
  Hýbe se jen transform a opacity a jen se zapnutým pohybem; bez něj stojí
  hotový obrázek. Pohyb vypíná tlačítko u mapy, patička i nastavení systému.
*/
const ZASOBY: NazevPiktogramu[] = ["blesk", "lahev", "plamen", "konzerva"];
const KROKY: NazevPiktogramu[] = ["hlaseni", "sirena", "radio", "zavazadlo"];

function Dum() {
  return (
    <svg viewBox="0 0 150 130" className={k.dum}>
      <path d="M75 8 8 62h14v60h106V62h14z" fill="currentColor" />
      <path d="M104 14h14v24l-14-11z" fill="currentColor" />
      {[[40, 66], [86, 66]].map(([x, y]) => <g key={x}><rect x={x} y={y} width="24" height="22" rx="2" className={k.tma} /><rect x={x} y={y} width="24" height="22" rx="2" className={k.svetlo} /><path d={`M${x + 12} ${y}v22M${x} ${y + 11}h24`} className={k.pricka} /></g>)}
      <path d="M64 122V98h22v24z" className={k.tma} />
    </svg>
  );
}

function Karta({ kam, mereni, nadpis, veta, tlacitko, plna, children }: { kam: string; mereni: string; nadpis: string; veta: string; tlacitko: string; plna?: boolean; children: React.ReactNode }) {
  return (
    <Link href={kam} data-mereni={mereni} className={k.karta}>
      <span aria-hidden className={k.scena}>{children}</span>
      <span className={k.text}>
        <span className={k.nadpis}>{nadpis}</span>
        <span className={k.veta}>{veta}</span>
        <span className={`${k.tlacitko} ${plna ? k.plne : ""}`}>{tlacitko}<Ikona nazev="nahoru" velikost={14} tah={2.4} trida={k.sipka} /></span>
      </span>
    </Link>
  );
}

export function VelkeKarty() {
  return (
    <section aria-label="Vyzkoušejte si připravenost" className="grid grid-cols-2 gap-2 sm:gap-6 lg:gap-8">
      <Karta kam="/odolnost/" mereni="Velká karta: odolnost" nadpis="Jak dlouho vydrží vaše domácnost?" veta="Kalkulačka odolnosti: bez proudu, vody a obchodů." tlacitko="Spočítat" plna>
        <Dum />
        <span className={k.sloupce}>
          {ZASOBY.map((z, i) => <span key={z} className={k.sloupec}><span className={k.trubice}><span className={`${k.napln} ${k[`n${i}`]}`} /></span><Piktogram nazev={z} trida={k.znak} /></span>)}
        </span>
      </Karta>
      <Karta kam="/pripravenost/" mereni="Velká karta: připravenost" nadpis="Jste připraveni na krizi?" veta="Průvodce za pět minut: co si nastavit a mít doma." tlacitko="Vyzkoušet">
        <span className={k.stit}>
          <span className={k.vlna} /><span className={`${k.vlna} ${k.vlna2}`} />
          <svg viewBox="0 0 100 116"><path d="M50 4 94 18v36c0 30-20 48-44 58C26 102 6 84 6 54V18z" fill="currentColor" /><path d="M29 57l15 15 29-32" className={k.fajfkaStitu} /></svg>
        </span>
        <span className={k.kroky}>
          {KROKY.map((z, i) => <span key={z} className={k.krok}><Piktogram nazev={z} trida={k.znakKroku} /><span className={`${k.hotovo} ${k[`h${i}`]}`}><Ikona nazev="fajfka" velikost={12} tah={3.4} /></span></span>)}
        </span>
      </Karta>
    </section>
  );
}
