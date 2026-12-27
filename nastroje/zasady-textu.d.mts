/* Typy k nastroje/zasady-textu.mjs (prostý JS kvůli nástrojům bez překladu). */
export function jeSankcionovane(url: string | null | undefined): boolean;
export function nalepkyVTextu(text: string | null | undefined): string[];
export function jeJenProjev(titulek: string | null | undefined): boolean;
export function jeVyrokSCitaci(titulek: string | null | undefined): boolean;
export const POKYNY_TEXTU: string;
export function jePolitickyNazor(titulek: string): boolean;
export function jePracovniPoznamka(text: string | null | undefined): boolean;
export function bezPracovnichPoznamek(neznameho: readonly string[] | null | undefined): string[];
export function jePredpoved(titulek: string | null | undefined): boolean;
export function jePripsaniNeboNalepka(titulek: string | null | undefined): boolean;
export function neniDnesniUdalost(k: { titulek?: string | null; titulekPuvodni?: string | null; shrnuti?: string | null; publikovano?: string | null; zachyceno?: string | null; zdroj?: { url?: string | null } | null; vyrez?: { text?: string | null } | null }): "minulost" | "souhrn-dne" | null;
