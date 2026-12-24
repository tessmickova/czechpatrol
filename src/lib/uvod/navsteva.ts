/** Kdy tu člověk byl naposledy. Pamatuje si to jen jeho prohlížeč. */
export interface Navsteva { posledni: number; predchozi: number | null }
/** Znovunačtení stránky během čtyř hodin není nová návštěva. */
const NOVA_PO = 4 * 3_600_000;
export function zapisNavstevu(t: string | null, ted: number): Navsteva {
  let n: Navsteva | null = null;
  try { const x = JSON.parse(t ?? "null"); if (x && Number.isFinite(x.posledni) && x.posledni <= ted) n = { posledni: x.posledni, predchozi: Number.isFinite(x.predchozi) ? x.predchozi : null }; } catch { /* poškozený záznam = první návštěva */ }
  if (!n) return { posledni: ted, predchozi: null };
  return ted - n.posledni >= NOVA_PO ? { posledni: ted, predchozi: n.posledni } : n;
}
