import { omez, vLimituCelkem } from "./limit";
import { ChybaHttp, json, povolenyPuvod, telo } from "./pomocne";
import type { Env } from "./typy";

/*
  Anonymní odpovědi jedním klepnutím (24. 12. 2026, provozovatelka: „moderace
  není možná, musí se to udělat nějak jinak“). Proto tu není žádné psaní:
  jen hotové odpovědi a součty po krajích, takže není co schvalovat.

  - Odpovídat jde jen z české adresy. VPN to obejde, proto web čísla označuje
    jako neověřená a do hodnocení se nepočítají.
  - Kraj s méně odpověďmi, než je práh, se nevrací: pár klepnutí nesmí vypadat
    jako stav kraje a nikdo se v tak malém počtu nemá najít.
  - Sirénu ani útok nenabízíme: falešný poplach by udělalo pár lidí. Výstrahy
    vydávají úřady.
*/
export const KRAJE = ["praha", "stredocesky", "jihocesky", "plzensky", "karlovarsky", "ustecky", "liberecky", "kralovehradecky", "pardubicky", "vysocina", "jihomoravsky", "olomoucky", "zlinsky", "moravskoslezsky"] as const;
export const ODPOVEDI = { stav: ["klid", "proud", "sit", "voda"], priprava: ["ano", "skoro", "ne"] } as const;
export type DruhSouctu = keyof typeof ODPOVEDI;
/** Kolik odpovědí z kraje je nejmíň potřeba, aby se ukázal. */
export const PRAH: Record<DruhSouctu, number> = { stav: 10, priprava: 20 };
export const HODIN_STAVU = 3;
const MESICU_PRIPRAVY = 12;

export interface Odpoved { druh: DruhSouctu; kraj: string; odpoved: string }

export function ocistiOdpoved(o: unknown): Odpoved | null {
  if (!o || typeof o !== "object") return null;
  const { druh, kraj, odpoved } = o as Record<string, unknown>;
  if (druh !== "stav" && druh !== "priprava") return null;
  if (!(KRAJE as readonly unknown[]).includes(kraj) || !(ODPOVEDI[druh] as readonly unknown[]).includes(odpoved)) return null;
  return { druh, kraj: kraj as string, odpoved: odpoved as string };
}

export const obdobi = (druh: DruhSouctu, ted: Date): string => ted.toISOString().slice(0, druh === "stav" ? 13 : 7);

/** Od kterého období se sčítá: stav za poslední tři hodiny, příprava za rok. */
export function odObdobi(druh: DruhSouctu, ted: Date): string {
  if (druh === "stav") return obdobi(druh, new Date(ted.getTime() - (HODIN_STAVU - 1) * 3_600_000));
  return obdobi(druh, new Date(Date.UTC(ted.getUTCFullYear(), ted.getUTCMonth() - (MESICU_PRIPRAVY - 1), 1)));
}

type Radek = { kraj: string; odpoved: string; pocet: number };
/** Součty po krajích; kraje pod prahem se vynechají celé. */
export function slozSoucty(radky: Radek[], prah: number): Record<string, Record<string, number>> {
  const v: Record<string, Record<string, number>> = {};
  for (const r of radky) (v[r.kraj] ??= {})[r.odpoved] = r.pocet;
  return Object.fromEntries(Object.entries(v).filter(([, o]) => Object.values(o).reduce((a, b) => a + b, 0) >= prah));
}

/** POST /soucty */
export async function prijmi(env: Env, req: Request): Promise<Response> {
  if (!povolenyPuvod(env, req.headers.get("Origin"))) throw new ChybaHttp(403, "Odpovídat jde jen z webu.");
  if ((req as Request & { cf?: { country?: string } }).cf?.country !== "CZ") throw new ChybaHttp(403, "Odpovídat jde jen z Česka.");
  const o = ocistiOdpoved(await telo<unknown>(req));
  if (!o) throw new ChybaHttp(400, "Neplatná odpověď.");
  /* Mobilní operátoři dávají víc lidem jednu adresu, proto ne jen jedna odpověď. */
  await omez(env, req, `soucty-${o.druh}`, 5, 180);
  if (!(await vLimituCelkem(env, "soucty", 20_000, 60))) throw new ChybaHttp(429, "Teď odpovídá moc lidí. Zkuste to za chvíli.");
  await env.DB.prepare("INSERT INTO soucty (druh, obdobi, kraj, odpoved, pocet) VALUES (?, ?, ?, ?, 1) ON CONFLICT(druh, obdobi, kraj, odpoved) DO UPDATE SET pocet = pocet + 1")
    .bind(o.druh, obdobi(o.druh, new Date()), o.kraj, o.odpoved).run();
  return json({ ok: true });
}

/** GET /soucty */
export async function prehled(env: Env): Promise<Response> {
  const ted = new Date();
  const nacti = async (druh: DruhSouctu) => {
    const { results } = await env.DB.prepare("SELECT kraj, odpoved, SUM(pocet) AS pocet FROM soucty WHERE druh = ? AND obdobi >= ? GROUP BY kraj, odpoved").bind(druh, odObdobi(druh, ted)).all<Radek>();
    return slozSoucty(results, PRAH[druh]);
  };
  const [stav, priprava] = await Promise.all([nacti("stav"), nacti("priprava")]);
  return json({ stav, priprava, kdy: ted.toISOString() }, 200, { "Cache-Control": "public, max-age=60" });
}
