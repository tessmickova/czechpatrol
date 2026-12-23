import type { Pasmo } from "../typy";
import { jindeSlovy, type VystrahaUvodu, type VystrahyUvodu } from "./vystrahy";

/*
  Počasí na tabuli front (22. 12. 2026). Má vlastní stupnici: barvy výstrah
  ČHMÚ, ne naši závažnost. Do celkové závažnosti nevstupuje.
*/
export interface PocasiNaTabuli {
  bod: number;
  pasmo: Pasmo | null;
  slovo: string;
  doplnek: string;
  /** Nejzávažnější jevy malým písmenem a barva ČHMÚ; prázdné bez výstrahy. */
  jev: string;
  barva: string;
  /** Výstraha už běží? Ta, která začne zítra, nesmí stát pod „Dnes v Česku“. */
  zacala: boolean;
  /** „Týká se 3 krajů.“; se zvoleným krajem „Platí pro váš kraj.“ Vždycky o týchž výstrahách, které jmenuje `jev`. */
  dosah: string;
  /** Nejvyšší výstraha v jiných krajích; jen se zvoleným krajem. */
  jinde: { pasmo: Pasmo; slovo: string } | null;
}

const STUPNE = [
  { stupen: "extremni", bod: 9, pasmo: "cervena", barva: "červený" },
  { stupen: "vysoky", bod: 7, pasmo: "oranzova", barva: "oranžový" },
  { stupen: "nizky", bod: 4, pasmo: "zluta", barva: "žlutý" },
] as const;

const dosahKraju = (n: number) => (n === 0 ? "" : n === 14 ? "Týká se všech krajů." : `Týká se ${n} ${n === 1 ? "kraje" : "krajů"}.`);
const jevy = (x: readonly VystrahaUvodu[]) => [...new Set(x.map((y) => y.jev.toLowerCase()))];
/** Dva jevy vyjmenuje, u víc jich řekne první a že jsou další. */
const jevySlovy = (x: readonly VystrahaUvodu[]) => { const j = jevy(x); return j.length <= 2 ? j.join(" a ") : `${j[0]} a další`; };

/** Co je jinde než ve zvoleném kraji. Ze seznamu, který se nenačetl, se nebere nic. */
function vJinychKrajich(v: VystrahyUvodu): PocasiNaTabuli["jinde"] {
  if (v.stav === "neoverime") return null;
  const jinde = v.jinde.filter((y) => !y.predbezne);
  const plati = jinde.filter((y) => y.zacala);
  const st = STUPNE.find((x) => (plati.length ? plati : jinde).some((y) => y.stupen === x.stupen));
  return st ? { pasmo: st.pasmo, slovo: plati.length ? "výstraha" : "výstraha začne" } : null;
}

/** `kraj` = jméno zvoleného kraje, jak ho píše ČHMÚ; bez volby null. */
export function pocasiNaTabuli(v: VystrahyUvodu, kraj: string | null = null): PocasiNaTabuli {
  const jinde = vJinychKrajich(v);
  const nic = { bod: 0, pasmo: null, jev: "", barva: "", zacala: false, dosah: "", jinde };
  if (v.stav === "plati") {
    const platne = v.moje.filter((x) => !x.predbezne);
    /* Stupeň bez barvy: ČHMÚ ho občas neuvede. Bere se nejnižší, ale barva se nevymýšlí. */
    const uvedeny = STUPNE.find((x) => platne.some((y) => y.stupen === x.stupen));
    const st = uvedeny ?? STUPNE[2];
    const nejvyssi = uvedeny ? platne.filter((y) => y.stupen === uvedeny.stupen) : platne;
    /*
      Nadpis a dosah mluví o týchž výstrahách (23. 12. 2026): „Výstraha: silný
      vítr. Týká se 4 krajů.“ sečetla i kraje, kde teprve začne sněžit. Co už
      platí, má přednost před tím, co začne.
    */
    const bezi = nejvyssi.filter((y) => y.zacala), zacala = bezi.length > 0;
    const hlavni = zacala ? bezi : nejvyssi;
    const jev = jevySlovy(hlavni);
    const plati = platne.filter((y) => y.zacala), nizsi = plati.filter((y) => !hlavni.includes(y));
    const doplnek = !zacala && plati.length ? `platí: ${jevySlovy(plati)}; začne: ${jev}` : nizsi.length && jevy([...hlavni, ...nizsi]).length > jevy(hlavni).length && !/ a další$/.test(jev) ? `${jev} a další` : jev;
    const vsude = hlavni.some((y) => !y.kraje.length && !y.uzemiNejasne);
    const nejasne = (y: VystrahaUvodu) => y.uzemiNejasne && !y.mista.length && !(kraj && y.kraje.includes(kraj));
    const dosah = !kraj ? dosahKraju(vsude ? 14 : new Set(hlavni.flatMap((y) => y.kraje)).size)
      : hlavni.every(nejasne) ? "Území ověřte u ČHMÚ."
      : `${zacala ? "Platí" : "Začne platit"} pro ${hlavni.filter((y) => !nejasne(y)).every((y) => y.mista.length > 0) ? "část vašeho kraje" : "váš kraj"}.`;
    return { bod: st.bod, pasmo: st.pasmo, slovo: plati.length ? "výstraha" : "výstraha začne", jev, barva: uvedeny?.barva ?? "", doplnek, zacala, jinde, dosah };
  }
  if (v.stav === "predbezne") return { ...nic, bod: 2, pasmo: "zelena", slovo: "výhled", doplnek: v.moje[0]?.jev.toLowerCase() ?? "" };
  if (v.stav === "jinde") return { ...nic, slovo: "bez výstrahy", doplnek: jindeSlovy(v.jinde).kratce };
  if (v.stav === "neoverime") return { ...nic, slovo: "na webu ČHMÚ", doplnek: "" };
  return { ...nic, slovo: "bez výstrahy", doplnek: "podle ČHMÚ" };
}
