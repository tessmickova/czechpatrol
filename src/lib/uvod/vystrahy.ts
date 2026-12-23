import { kdyKratce, konecPlatnosti } from "../cas";
import { krajPodleNazvu, lokalitaKraje, type KrajWebu } from "../kraje";
import { stavInformace, stavZdroje, vztahKLokalite, type KonfiguraceCerstvosti } from "../prehled/model";
import { mistaVKraji, oblastCeho, oblastProKoho } from "../prehled/texty";
import type { InformaceVstup, SnimekPrehledu, StavZdroje, StupenNebezpeci } from "../prehled/typy";

/*
  Úřední výstrahy pro box na úvodu (22. 12. 2026).

  ČHMÚ posílá týž jev po oblastech: „Kluzké povrchy“ zvlášť pro celé kraje
  a zvlášť pro části krajů. Pro čtenáře je to jedna výstraha se stejnou
  platností — skládá se tu do jednoho řádku a místa se ukážou jen pro
  zvolený kraj. Jiná platnost nebo jiný stupeň jsou jiný řádek.

  Prázdno a výpadek jsou dva různé stavy. „ČHMÚ výstrahu nemá“ smí padnout
  jen tehdy, když se jeho seznam podařilo načíst v mezích
  data/cerstvost-zdroju.json. Je to jediný úplný seznam, který web čte.
*/
export interface VystrahaUvodu {
  klic: string;
  jev: string;
  stupen: StupenNebezpeci | null;
  /** „Výhled jevů“: předběžné varování, ještě ne výstraha. */
  predbezne: boolean;
  zacala: boolean;
  platiOd: string | null;
  platiDo: string | null;
  /** Kraje, kterých se týká celou plochou nebo částí. */
  kraje: string[];
  /** Místa ve zvoleném kraji podle vydavatele. Prázdné = celý kraj, nebo kraj není zvolený. */
  mista: string[];
  /** Vydavatel neuvedl území, které umíme přiřadit. */
  uzemiNejasne: boolean;
  text: string;
  pokyn: string | null;
  vydavatel: string;
  odkaz: string | null;
}

export type StavVystrah = "plati" | "predbezne" | "jinde" | "zadna" | "neoverime";

export interface VystrahyUvodu {
  stav: StavVystrah;
  /** Pro zvolený kraj; bez kraje všechny v Česku. */
  moje: VystrahaUvodu[];
  /** Mimo zvolený kraj. Bez kraje prázdné. */
  jinde: VystrahaUvodu[];
  /** Kdy se seznam ČHMÚ naposledy podařilo načíst. */
  cteno: string | null;
  zdroj: StavZdroje;
  odpoved: string;
  doplnek: string;
}

export const ODKAZ_CHMI = "https://vystrahy-cr.chmi.cz/";
const KLIC_ZDROJE = "chmi-cap";
const PORADI_STUPNE: Record<StupenNebezpeci, number> = { extremni: 0, vysoky: 1, nizky: 2 };

/** Stupeň slovem ČHMÚ i s barvou, kterou lidé znají z předpovědi. */
export const NAZEV_STUPNE: Record<StupenNebezpeci, string> = {
  nizky: "nízký stupeň, žlutá",
  vysoky: "vysoký stupeň, oranžová",
  extremni: "extrémní stupeň, červená",
};

const vycet = (x: string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);
const jevMale = (j: string) => j.charAt(0).toLowerCase() + j.slice(1);

/** „ČHMÚ, Jan Novák“ → „ČHMÚ“: čtenář potřebuje úřad, ne jméno meteorologa ve službě. */
const urad = (v: string | null) => (v ?? "").split(",")[0].trim() || "vydavatel neuveden";

const krajeInformace = (i: InformaceVstup): string[] => (i.uzemi.druh === "kraje" || i.uzemi.druh === "cast" ? i.uzemi.kraje : []);

function seskup(polozky: InformaceVstup[], kraj: KrajWebu | null, ted: number): VystrahaUvodu[] {
  const skupiny = new Map<string, VystrahaUvodu>();
  const celyKraj = new Set<string>();
  for (const i of polozky) {
    const klic = [i.titulek, i.stupen ?? "", i.predbezne ? "p" : "", i.platiOd ?? "", i.platiDo ?? ""].join("|");
    const g = skupiny.get(klic) ?? {
      klic, jev: i.titulek, stupen: i.stupen ?? null, predbezne: Boolean(i.predbezne),
      zacala: !i.platiOd || new Date(i.platiOd).getTime() <= ted, platiOd: i.platiOd, platiDo: i.platiDo,
      kraje: [], mista: [], uzemiNejasne: false, text: i.text, pokyn: i.pokyn, vydavatel: urad(i.vydavatel), odkaz: i.odkaz,
    };
    for (const k of krajeInformace(i)) if (!g.kraje.includes(k)) g.kraje.push(k);
    if (i.uzemi.druh === "nezname" || (i.uzemi.druh === "cast" && !i.uzemi.kraje.length)) g.uzemiNejasne = true;
    if (kraj) {
      const mista = mistaVKraji(i, lokalitaKraje(kraj));
      if (mista.length) g.mista.push(...mista.filter((m) => !g.mista.includes(m)));
      else if (i.uzemi.druh === "cr" || (i.uzemi.druh === "kraje" && i.uzemi.kraje.includes(kraj.nazev))) celyKraj.add(klic);
    }
    skupiny.set(klic, g);
  }
  // Platí-li tatáž výstraha pro celý kraj, výčet míst by ji zmenšil.
  for (const k of celyKraj) { const g = skupiny.get(k); if (g) g.mista = []; }
  return [...skupiny.values()].sort((a, b) =>
    Number(a.predbezne) - Number(b.predbezne)
    || (a.stupen ? PORADI_STUPNE[a.stupen] : 3) - (b.stupen ? PORADI_STUPNE[b.stupen] : 3)
    || (a.platiOd ?? "").localeCompare(b.platiOd ?? "")
    || a.jev.localeCompare(b.jev, "cs"));
}

/** Platnost jednoho řádku: „platí do 23. 12. 10:00“, „od 22. 12. 18:00 do 23. 12. 10:00“. */
export function platnostVystrahy(v: Pick<VystrahaUvodu, "zacala" | "platiOd" | "platiDo">, ted: number): string {
  const konec = v.platiDo ? konecPlatnosti(v.platiDo, ted) : null;
  if (!v.zacala && v.platiOd) return `od ${kdyKratce(v.platiOd, ted)}${konec ? ` do ${konec}` : ", konec ČHMÚ neuvedl"}`;
  return konec ? `platí do ${konec}` : "platí, konec ČHMÚ neuvedl";
}

/** Území jednoho řádku. S krajem místa v něm, bez kraje výčet krajů. */
export function uzemiVystrahy(v: Pick<VystrahaUvodu, "kraje" | "mista" | "uzemiNejasne">, kraj: KrajWebu | null): string {
  if (kraj && v.mista.length) return `místa: ${v.mista.join(", ")}`;
  if (kraj && v.kraje.includes(kraj.nazev)) return kraj.klic === "praha" ? "celá Praha" : "celý kraj";
  if (v.kraje.length === 14) return "celé Česko";
  if (v.kraje.length) return v.kraje.map((k) => krajPodleNazvu(k)?.vNabidce.replace(/ kraj$/, "") ?? k).join(", ");
  return v.uzemiNejasne ? "území ověřte u ČHMÚ" : "celé Česko";
}

export function vystrahyUvodu(s: SnimekPrehledu, kraj: KrajWebu | null, k: KonfiguraceCerstvosti, ted: number): VystrahyUvodu {
  const l = lokalitaKraje(kraj);
  const platne = s.informace.filter((i) => {
    if (i.typ !== "oficialni-pokyn" && i.typ !== "oficialni-vystraha") return false;
    const st = stavInformace(i, ted);
    return st === "platna" || st === "nadchazejici" || st === "opravena" || st === "nejasna";
  });
  /* Co nejde ke kraji přiřadit, zůstává vidět: „mimo“ je jen to, co jiný kraj výslovně jmenuje. */
  const mimo = kraj ? platne.filter((i) => vztahKLokalite(i.uzemi, l) === "mimo") : [];
  const moje = seskup(platne.filter((i) => !mimo.includes(i)), kraj, ted);
  const jinde = seskup(mimo, null, ted);

  const skupina = k.skupiny.find((x) => x.zdroje.includes(KLIC_ZDROJE));
  const z = s.zdroje.find((x) => x.klic === KLIC_ZDROJE);
  const zdroj: StavZdroje = z && skupina ? stavZdroje(z, skupina, ted) : "nedostupny";
  const cteno = z?.posledniUspech ?? null;
  const overeno = zdroj === "aktualni" || zdroj === "zpozdeny";

  const vystrahy = moje.filter((v) => !v.predbezne);
  const stav: StavVystrah = !overeno ? "neoverime" : vystrahy.length ? "plati" : moje.length ? "predbezne" : jinde.length ? "jinde" : "zadna";
  return { stav, moje, jinde, cteno, zdroj, ...texty({ stav, moje, vystrahy, jinde, kraj, cteno, ted }) };
}

/**
 * Co je v jiných krajích: platí to, teprve začne, nebo je to jen výhled?
 * „V jiném kraji platí“ stálo i u výhledu, který platnou výstrahou není (23. 12. 2026).
 */
export function jindeSlovy(jinde: readonly Pick<VystrahaUvodu, "predbezne" | "zacala">[]): { veta: string; kratce: string } {
  const vystrahy = jinde.filter((v) => !v.predbezne), plati = vystrahy.filter((v) => v.zacala).length, zacne = vystrahy.length - plati;
  const kde = (n: number) => `najdete ${n === 1 ? "ji" : "je"} níž.`;
  if (plati) return { veta: `V jiných krajích ${plati === 1 ? "platí jedna" : plati < 5 ? `platí ${plati}` : `jich platí ${plati}`}, ${kde(plati)}`, kratce: "platí v jiném kraji" };
  if (zacne) return { veta: `V jiných krajích ${zacne === 1 ? "jedna teprve začne" : zacne < 5 ? `${zacne} teprve začnou` : `${zacne} teprve začne`}, ${kde(zacne)}`, kratce: "začne v jiném kraji" };
  return { veta: "Pro jiné kraje vydal ČHMÚ předběžné varování, najdete ho níž.", kratce: "výhled v jiném kraji" };
}

function texty({ stav, moje, vystrahy, jinde, kraj, cteno, ted }: { stav: StavVystrah; moje: VystrahaUvodu[]; vystrahy: VystrahaUvodu[]; jinde: VystrahaUvodu[]; kraj: KrajWebu | null; cteno: string | null; ted: number }): { odpoved: string; doplnek: string } {
  const l = lokalitaKraje(kraj);
  const koho = oblastProKoho(l);
  /* Bez výmluvy, proč odpověď nemáme; jen kam pro ni. Poslední známé výstrahy se nezatají. */
  if (stav === "neoverime") {
    return {
      odpoved: "Aktuální výstrahy najdete na webu ČHMÚ.",
      doplnek: moje.length ? `Níž jsou poslední známé${cteno ? ` z ${kdyKratce(cteno, ted)}` : ""}, mohly se změnit.` : "Týkají se počasí a povodní.",
    };
  }
  if (stav === "plati") {
    const jevy = [...new Set(vystrahy.map((v) => jevMale(v.jev)))];
    const plati = vystrahy.some((v) => v.zacala);
    const kolik = vystrahy.length;
    if (!kraj) {
      /* Výstraha bez výčtu krajů platí pro celé Česko, pokud ČHMÚ území neuvedl nejasně. */
      const kraju = vystrahy.some((v) => !v.kraje.length && !v.uzemiNejasne) ? 14 : new Set(vystrahy.flatMap((v) => v.kraje)).size;
      return {
        odpoved: `${plati ? "Platí" : "Začne platit"} ${kolik === 1 ? "výstraha" : `${kolik} ${kolik < 5 ? "výstrahy" : "výstrah"}`}: ${vycet(jevy)}.`,
        doplnek: kraju ? `Týká se ${kraju === 14 ? "všech krajů" : `${kraju} ${kraju === 1 ? "kraje" : "krajů"}`}. Vyberte svůj kraj a uvidíte jen to, co se týká vás.` : "Vyberte svůj kraj a uvidíte jen to, co se týká vás.",
      };
    }
    const jenCast = vystrahy.every((v) => v.mista.length > 0);
    /* ČHMÚ neuvedl, kde platí: o zvoleném kraji se nic netvrdí. */
    const nejasne = vystrahy.every((v) => v.uzemiNejasne && !v.mista.length && !v.kraje.includes(kraj.nazev));
    if (nejasne) return { odpoved: `${plati ? "Platí" : "Začne platit"} ${kolik === 1 ? "výstraha" : `${kolik} ${kolik < 5 ? "výstrahy" : "výstrah"}`}: ${vycet(jevy)}.`, doplnek: `Jestli i pro ${koho}, ověřte u ČHMÚ.` };
    return {
      odpoved: `Pro ${jenCast ? `část ${oblastCeho(l)}` : koho} ${plati ? "platí" : "začne platit"} ${kolik === 1 ? "výstraha" : `${kolik} ${kolik < 5 ? "výstrahy" : "výstrah"}`}: ${vycet(jevy)}.`,
      doplnek: "Řiďte se zněním ČHMÚ. Rozklikněte výstrahu a uvidíte celý text i doporučení.",
    };
  }
  if (stav === "predbezne") {
    return {
      odpoved: `${kraj ? `Pro ${koho}` : "ČHMÚ"} ${kraj ? "vydal ČHMÚ" : "vydal"} předběžné varování. Výstraha zatím neplatí.`,
      doplnek: "Tak ČHMÚ upozorňuje na jevy, u kterých ještě není jisté místo ani síla.",
    };
  }
  if (stav === "jinde") {
    return {
      odpoved: `Pro ${koho} teď ČHMÚ výstrahu nemá.`,
      doplnek: jindeSlovy(jinde).veta,
    };
  }
  return {
    odpoved: kraj ? `Pro ${koho} teď ČHMÚ výstrahu nemá.` : "ČHMÚ teď pro Česko žádnou výstrahu nemá.",
    doplnek: "Výstrahy na počasí a povodně čteme přímo od ČHMÚ. Pokyny hasičů, krajů a obcí tu zatím nejsou.",
  };
}

/** Kratší odpověď do panelu Dnes v Česku. */
export function vystrahyKratce(v: VystrahyUvodu, ted: number): { slovo: string; doplnek: string; pozor: boolean } {
  const cteno = v.cteno ? `počasí a povodně · zkontrolováno ${kdyKratce(v.cteno, ted)}` : "počasí a povodně";
  if (v.stav === "neoverime") return { slovo: "Na webu ČHMÚ", doplnek: "počasí a povodně", pozor: false };
  const platne = v.moje.filter((x) => !x.predbezne);
  if (platne.length) {
    const p = platne[0];
    const dalsich = platne.length - 1;
    return { slovo: p.stupen ? `${p.jev}, ${NAZEV_STUPNE[p.stupen].split(",")[0]}` : p.jev, doplnek: `${platnostVystrahy(p, ted)}${dalsich ? ` · a ${dalsich} ${dalsich < 5 ? "další" : "dalších"}` : ""}`, pozor: true };
  }
  if (v.moje.length) return { slovo: "Předběžné varování", doplnek: `${platnostVystrahy(v.moje[0], ted)} · výstraha zatím neplatí`, pozor: true };
  return { slovo: "Žádná výstraha ČHMÚ", doplnek: v.jinde.length ? jindeSlovy(v.jinde).kratce : cteno, pozor: false };
}
