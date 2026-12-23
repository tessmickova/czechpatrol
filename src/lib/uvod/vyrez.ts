/*
  Výřez mapy (22. 12. 2026). Mapa se sama přiblíží na místa, kde se něco děje.

  Celá Evropa na telefonu mačkala všechny značky do pětiny obrazu, překrývaly
  se a zbytek byla prázdná Skandinávie. Výřez proto obsáhne Česko a všechny
  zasažené země; když se něco stane ve Španělsku, mapa se zase oddálí.
*/
export interface Vyrez { x: number; y: number; s: number; v: number }

/** Jak velkou část výřezu smějí značky zabrat a kde má být jejich střed (0–1). */
export interface Rozlozeni { pomer: number; sirka: number; vyska: number; x: number; y: number }
/** Telefon: mapa stojí sama pod verdiktem, vpravo zbývá místo na jména zemí. `pomer` musí sedět s aspect-ratio v tabule.module.css, jinak se mapa zdeformuje (hlídá test). */
export const ROZLOZENI_TELEFON: Rozlozeni = { pomer: 1.6, sirka: 0.6, vyska: 0.74, x: 0.46, y: 0.52 };
/** Širší obrazovka: verdikt leží na mapě vlevo nahoře, značky mu uhnou doprava. */
export const ROZLOZENI_SIROKE: Rozlozeni = { pomer: 1.5, sirka: 0.54, vyska: 0.68, x: 0.61, y: 0.53 };

/** Nejmenší šířka výřezu v jednotkách mapy: Německo až západ Ukrajiny. */
const NEJMENE = 560;

export function vyrezMapy(mapa: { sirka: number; vyska: number }, stred: readonly number[], body: readonly (readonly number[])[], r: Rozlozeni): Vyrez {
  const xs = [stred[0], ...body.map((b) => b[0])], ys = [stred[1], ...body.map((b) => b[1])];
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = Math.min(mapa.sirka, mapa.vyska * r.pomer, Math.max(NEJMENE, (x1 - x0) / r.sirka, ((y1 - y0) / r.vyska) * r.pomer));
  const v = s / r.pomer;
  const vMezich = (h: number, max: number) => Math.round(Math.max(0, Math.min(max, h)));
  return { x: vMezich((x0 + x1) / 2 - s * r.x, mapa.sirka - s), y: vMezich((y0 + y1) / 2 - v * r.y, mapa.vyska - v), s: Math.round(s), v: Math.round(v) };
}
