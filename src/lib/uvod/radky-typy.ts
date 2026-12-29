import type { Dulezitost } from "../dulezitost";
import type { NaliehavostSkupiny } from "../naliehave";
import type { OdchylkaKandidata } from "../odchylky";
import type { Uroven } from "../typy";
import type { KlicFronty } from "./fronty";

/*
  Tvar řádku události a rozhodnutí, která stačí v prohlížeči (22. 12. 2026).

  Seskupení stovek zpráv (radky.ts) běží od 22. 12. při sestavení webu.
  Dřív jelo v telefonu: stránka nesla 430 kB surových zpráv a na pomalejším
  telefonu skoro vteřinu počítala, než šlo na cokoli klepnout. Sem proto
  patří jen typy a jednořádková pravidla — žádný import, který táhne sítka.
*/
export interface Radek {
  klic: string;
  kam: string;
  ven: boolean;
  kodZeme: string | null;
  zeme: string | null;
  /** Poslední zpráva o události; podle ní se řadí. */
  kdy: string | null;
  /** Kdy se to stalo (u zachycené zprávy kdy vyšla). Liší se od `kdy`, když k události přibyly další zprávy. */
  stalo?: string | null;
  titulek: string;
  stitek: "nepotvrzeno" | "zachyceno" | "naléhavé" | "jen média" | "doloženo" | null;
  /* Jen u naléhavých zachycených: čeho se týká (stejné slovo jako v Souhrnu situace). */
  naliehave?: string | null;
  /* Naléhavost, jejíž lhůta běží: řádek je nahoře a v rámečku. */
  naliehavost?: NaliehavostSkupiny | null;
  /* Byla naléhavá, lhůta skončila (ISO) — do rozbalení, ať čtenář ví, proč už není nahoře. */
  naliehaveSkoncilo?: string | null;
  /* Naléhavá s běžící lhůtou, ale zatím jen od jedné redakce: nezvýrazní se, do rozbalení proč. */
  naliehaveCeka?: { ma: number; potreba: 2 | 3 } | null;
  /* Titulek v cizím jazyce — čtenář má vědět, proč je ve sloupci anglicky. */
  cizojazycne?: boolean;
  /*
    Česky, čeho se zpráva týká, když jsou všechny titulky v cizím jazyce
    (25. 12. 2026). Není to překlad titulku: je to název druhu události, podle
    kterého ji síto zařadilo. Původní titulek stojí v rozbalení.
  */
  popisCesky?: string | null;
  /* Strojově přeloženo (20. 11. 2026): kód jazyka originálu a původní titulek. Řádek začíná „přeloženo:“. */
  prelozeno?: { z: string; puvodni: string } | null;
  pruh: string;
  /* Do rozbalení. */
  zavaznost: { nazev: string; trida: string } | null;
  /** Úroveň záznamu; u zprávy z médií žádná, tu jsme nehodnotili. */
  uroven?: Uroven | null;
  jistota: string | null;
  kategorie: string[];
  /* Klíče kategorií pro radu „Co mohu udělat“. */
  klice: string[];
  text: string | null;
  textPopis: "Doloženo" | "Nepotvrzeno" | "Zachyceno";
  zdroj: { nazev: string; url: string } | null;
  /*
    Všechny zprávy o téže události (3. 11. 2026): počet redakcí stojí
    v řádku, po rozbalení jejich seznam. Bez vlajky redakce (9. 11. 2026):
    vlajka na webu znamená zemi události a ta je u řádku.
  */
  zdroje: ZdrojRadku[];
  pocetZdroju: number;
  /*
    Zdroj, který o téže události tvrdí něco zásadně jiného (src/lib/odchylky.ts):
    v řádku jen značka, po rozbalení který a proč. `vlastni` = týká se zprávy,
    která řádek zastupuje; jinak jiného zdroje ve skupině.
  */
  odchylka?: { uroven: OdchylkaKandidata["uroven"]; vlastni: boolean } | null;
  odchylkyZdroju?: { nazev: string; odchylka: OdchylkaKandidata }[];
  /*
    Navazující zprávy o téže události (13. 12. 2026, provozovatelka: „souhrny
    1–3 větami vnořené pod hlavní událost“): pod řádkem nejvýš tři titulky,
    zbytek jen počtem. Viz seskupUdalosti v src/lib/signaly.ts.
  */
  vnorene?: VnorenaZprava[];
  vnorenychDalsich?: number;
  /* Důležitost události (src/lib/dulezitost.ts, 21. 12. 2026): určuje pořadí a „proč nahoře“ v rozbalení. */
  dulezitost?: Dulezitost | null;
  /** Stalo se jinde a na Česko doloženě dopadlo (zasazeneZeme, dopadNaCr „potvrzeny“). Kategorie „cr“ sama nestačí: nese ji i záznam, který o Česku mluví. */
  dopadCesko?: boolean;
  /** Fronty, kam událost patří (src/lib/uvod/fronty.ts) — ikona u řádku a filtr. */
  fronty?: KlicFronty[];
}

/* `nove` = zásadní vývoj (oběti, kdo za tím je, zatčení, obnova…) za posledních 24 hodin. */
export interface VnorenaZprava { klic: string; titulek: string; url: string; kdy: string | null; nazev: string; zasadni?: boolean; nove?: boolean }

export interface ZdrojRadku { klic: string; nazev: string; url: string; kdy: string | null; titulek: string | null; odchylka?: OdchylkaKandidata | null; prelozeno?: boolean }

const PATRO: Record<string, number> = { klicove: 0, dulezite: 1, bezne: 2 };
/** Patro řádku: naléhavé, klíčové, důležité, běžné. Menší číslo = výš. */
export const poradiRadku = (r: Radek): number => (r.naliehavost ? -1 : PATRO[r.dulezitost?.uroven ?? "bezne"]);

export interface RadkyUdalosti {
  /** Týká se Česka: stalo se tu, nebo to záznam výslovně nese (kategorie „cr“). */
  cesko: Radek[];
  /** Ostatní dění v Evropě a ve světě, bez hranic a moří. */
  evropa: Radek[];
  hranice: Radek[];
  more: Radek[];
  /** Kolik dalších zpráv čeká na stránce Události. */
  dalsich: number;
}

/** Stalo se v Česku, nebo to výslovně nese záznam. U zachycené zprávy kategorie nestačí: „cr“ dostane i od zmínky o Česku a mezi českými pak stála reakce Kubánců (29. 12. 2026). */
export const tykaSeCeska = (r: Radek): boolean => r.kodZeme === "CZ" || (r.klice.includes("cr") && r.stitek !== "zachyceno" && r.stitek !== "naléhavé");

/** Patří řádek mezi to, co má člověk vidět bez hledání? */
export const jeDulezity = (r: Radek): boolean => Boolean(r.naliehavost) || r.dulezitost?.uroven === "klicove" || r.dulezitost?.uroven === "dulezite";

/** Čte se bez překladu? Cizojazyčný titulek do výběru na úvodu nepatří, dokud není klíčový. */
export const jeKPrecteni = (r: Radek): boolean => !r.cizojazycne || Boolean(r.prelozeno) || Boolean(r.naliehavost) || r.dulezitost?.uroven === "klicove";
