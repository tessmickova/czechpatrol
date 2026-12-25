import okresy from "@/lib/kraje/okresy.json";
import type { NazevPiktogramu } from "@/components/piktogram";

/*
  Hlášení potíží, která potvrzují ostatní (25. 12. 2026). Pravidla drží
  api/src/hlaseni.ts; tady jsou slova a výběr, na co se koho zeptat.
*/
export type DruhHlaseni = "proud" | "sit" | "voda";
export interface Hlaseni { id: number; kraj: string; okres: string; druh: DruhHlaseni; ano: number; potvrzeno: boolean; kdy: string }

export const DRUHY_HLASENI: Record<DruhHlaseni, { nazev: string; ano: string; ne: string; pikto: NazevPiktogramu }> = {
  proud: { nazev: "Nejde proud", ano: "Ano, nejde", ne: "Ne, jde", pikto: "blesk" },
  sit: { nazev: "Nejde signál nebo internet", ano: "Ano, nejde", ne: "Ne, jde", pikto: "wifi" },
  voda: { nazev: "Neteče voda", ano: "Ano, neteče", ne: "Ne, teče", pikto: "lahev" },
};

export const okresyKraje = (kraj: string | null): [string, string][] => (kraj ? Object.entries((okresy as Record<string, Record<string, string>>)[kraj] ?? {}).sort((a, b) => a[1].localeCompare(b[1], "cs")) : []);
export function mistoHlaseni(h: Pick<Hlaseni, "kraj" | "okres">): string {
  const n = (okresy as Record<string, Record<string, string>>)[h.kraj]?.[h.okres] ?? h.okres;
  return h.kraj === "praha" ? n : `Okres ${n}`;
}
/** Počet stojí vždy, ať jedno klepnutí nevypadá jako jistota. */
export function kdoHlasi(h: Pick<Hlaseni, "ano" | "potvrzeno">): string {
  const lidi = h.ano === 1 ? "jeden člověk" : h.ano < 5 ? `${h.ano} lidé` : `${h.ano} lidí`;
  return h.potvrzeno ? `Potvrzeno, hlásí to ${lidi}` : `Zatím nepotvrzeno, hlásí to ${lidi}`;
}

/** Co už tenhle prohlížeč k hlášení řekl. */
export type MojeOdpovedi = Record<string, { co: "nahlasil" | "ano" | "ne" | "jinde"; kdy: number }>;
export const DEN_MS = 86_400_000;
export function ctiOdpovedi(s: string | null, ted: number): MojeOdpovedi {
  try {
    const x = JSON.parse(s ?? "{}") as MojeOdpovedi;
    return Object.fromEntries(Object.entries(x).filter(([, v]) => v && ted - v.kdy < DEN_MS));
  } catch { return {}; }
}
/** Hlášení z kraje, ke kterým se člověk ještě nevyjádřil. */
export const kZodpovezeni = (vse: readonly Hlaseni[], kraj: string | null, moje: MojeOdpovedi): Hlaseni[] => vse.filter((h) => h.kraj === kraj && h.druh in DRUHY_HLASENI && !moje[h.id]);
