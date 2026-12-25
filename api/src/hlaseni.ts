import okresy from "../../src/lib/kraje/okresy.json";
import { omez, vLimituCelkem } from "./limit";
import { ChybaHttp, json, povolenyPuvod, sha256, sitIp, telo } from "./pomocne";
import type { Env } from "./typy";

/*
  Hlášení potíží jako ve Waze (25. 12. 2026, provozovatelka: „aby to lidi
  neklikali ze srandy“, „jiní musí mít možnost to potvrdit“). Moderovat nemá
  kdo, proto rozhodují ostatní:

  - Jedno hlášení je jen otázka pro lidi z téhož kraje. Na mapu a do analýz
    jde až potvrzené: tři hlasy z různých sítí a aspoň dvakrát víc „ano“ než „ne“.
  - Z jedné sítě platí u jednoho hlášení jeden hlas. Kdo sdílí adresu
    s ostatními (mobilní data), se může nezapočítat; opačná chyba by byla horší.
  - Kdo se překlepl, vezme hlas zpět. Hlášení bez hlasu zmizí beze stopy.
  - Bez dalšího „ano“ hlášení po třech hodinách zhasne; „ne“ ho zavře dřív.
  - Volný text, siréna ani útok tu nejsou. Do hodnocení hrozby to nevstupuje.
*/
export const DRUHY = ["proud", "sit", "voda"] as const;
export const K_POTVRZENI = 3;
const PLATI_MS = 3 * 3_600_000;
const OKRESY = okresy as Record<string, Record<string, string>>;

export function ocistiHlaseni(o: unknown): { kraj: string; okres: string; druh: string } | null {
  if (!o || typeof o !== "object") return null;
  const { kraj, okres, druh } = o as Record<string, unknown>;
  if (typeof kraj !== "string" || typeof okres !== "string" || !(DRUHY as readonly unknown[]).includes(druh)) return null;
  if (!Object.hasOwn(OKRESY, kraj) || !Object.hasOwn(OKRESY[kraj], okres)) return null;
  return { kraj, okres, druh: druh as string };
}

const cislo = (x: unknown): number => {
  if (!Number.isSafeInteger(x) || (x as number) < 1) throw new ChybaHttp(400, "Neplatné hlášení.");
  return x as number;
};
/** Otisk platí jen pro jedno hlášení: dva hlasy téhož člověka spolu v databázi nejdou spojit. */
const otisk = async (env: Env, req: Request, id: number) => (await sha256(`${env.KLIC_SIFROVANI ?? ""}|hlaseni|${id}|${sitIp(req.headers.get("CF-Connecting-IP") ?? "0.0.0.0")}`)).slice(0, 32);
const odKdy = (ted: Date) => new Date(ted.getTime() - PLATI_MS).toISOString();

function overPuvod(env: Env, req: Request): void {
  if (!povolenyPuvod(env, req.headers.get("Origin"))) throw new ChybaHttp(403, "Hlásit jde jen z webu.");
  if ((req as Request & { cf?: { country?: string } }).cf?.country !== "CZ") throw new ChybaHttp(403, "Hlásit jde jen z Česka.");
}

async function zapisHlas(env: Env, req: Request, id: number, odpoved: "ano" | "ne", ted: string): Promise<boolean> {
  const r = await env.DB.prepare("INSERT OR IGNORE INTO hlaseni_hlasy (hlaseni, otisk, odpoved, kdy) VALUES (?, ?, ?, ?)").bind(id, await otisk(env, req, id), odpoved, ted).run();
  if (!r.meta.changes) return false;
  await (odpoved === "ano"
    ? env.DB.prepare(`UPDATE hlaseni SET ano = ano + 1, posledni = ?, potvrzeno = CASE WHEN ano + 1 >= ${K_POTVRZENI} AND ano + 1 >= 2 * ne THEN 1 ELSE potvrzeno END WHERE id = ?`).bind(ted, id)
    : env.DB.prepare("UPDATE hlaseni SET ne = ne + 1, uzavreno = CASE WHEN ne + 1 >= 2 AND ne + 1 > ano THEN 1 ELSE uzavreno END WHERE id = ?").bind(id)
  ).run();
  return true;
}

/** POST /hlaseni: nové hlášení, nebo hlas pro stejné, které už v okrese je. */
export async function nahlas(env: Env, req: Request): Promise<Response> {
  overPuvod(env, req);
  const o = ocistiHlaseni(await telo<unknown>(req));
  if (!o) throw new ChybaHttp(400, "Neplatné hlášení.");
  await omez(env, req, "hlaseni", 3, 180);
  if (!(await vLimituCelkem(env, "hlaseni", 2_000, 60))) throw new ChybaHttp(429, "Teď hlásí moc lidí. Zkuste to za chvíli.");
  const ted = new Date(), iso = ted.toISOString(), od = odKdy(ted);
  /* Jeden dotaz: dva lidé naráz nesmí založit dvě stejná hlášení. */
  await env.DB.prepare("INSERT INTO hlaseni (kraj, okres, druh, vzniklo, posledni) SELECT ?1, ?2, ?3, ?4, ?4 WHERE NOT EXISTS (SELECT 1 FROM hlaseni WHERE okres = ?2 AND druh = ?3 AND posledni >= ?5 AND uzavreno = 0)")
    .bind(o.kraj, o.okres, o.druh, iso, od).run();
  const h = await env.DB.prepare("SELECT id FROM hlaseni WHERE okres = ? AND druh = ? AND posledni >= ? AND uzavreno = 0 ORDER BY id LIMIT 1").bind(o.okres, o.druh, od).first<{ id: number }>();
  if (!h) throw new ChybaHttp(500, "Hlášení se nepodařilo uložit.");
  await zapisHlas(env, req, h.id, "ano", iso);
  return json({ ok: true, id: h.id });
}

/** POST /hlaseni/hlas: { id, odpoved: "ano" | "ne" } */
export async function hlasuj(env: Env, req: Request): Promise<Response> {
  overPuvod(env, req);
  const t = await telo<{ id?: unknown; odpoved?: unknown }>(req);
  const id = cislo(t?.id);
  if (t.odpoved !== "ano" && t.odpoved !== "ne") throw new ChybaHttp(400, "Neplatná odpověď.");
  await omez(env, req, "hlaseni-hlas", 30, 180);
  const ted = new Date();
  const h = await env.DB.prepare("SELECT id FROM hlaseni WHERE id = ? AND posledni >= ? AND uzavreno = 0 AND ano > 0").bind(id, odKdy(ted)).first();
  if (!h) throw new ChybaHttp(404, "Tohle hlášení už neplatí.");
  return json({ ok: true, zapocteno: await zapisHlas(env, req, id, t.odpoved, ted.toISOString()) });
}

/** POST /hlaseni/zpet: { id } — překlep. Vrátit jde jen vlastní „ano“. */
export async function vezmiZpet(env: Env, req: Request): Promise<Response> {
  overPuvod(env, req);
  const id = cislo((await telo<{ id?: unknown }>(req))?.id);
  await omez(env, req, "hlaseni-zpet", 10, 180);
  const r = await env.DB.prepare("DELETE FROM hlaseni_hlasy WHERE hlaseni = ? AND otisk = ? AND odpoved = 'ano'").bind(id, await otisk(env, req, id)).run();
  if (!r.meta.changes) throw new ChybaHttp(404, "Hlas už vzít zpět nejde.");
  await env.DB.prepare(`UPDATE hlaseni SET ano = ano - 1, potvrzeno = CASE WHEN ano - 1 >= ${K_POTVRZENI} THEN potvrzeno ELSE 0 END WHERE id = ?`).bind(id).run();
  await env.DB.prepare("DELETE FROM hlaseni WHERE id = ? AND ano <= 0").bind(id).run();
  return json({ ok: true });
}

/** GET /hlaseni: otevřená hlášení; web rozliší otázku od potvrzeného. */
export async function prehled(env: Env): Promise<Response> {
  const ted = new Date();
  const { results } = await env.DB.prepare("SELECT id, kraj, okres, druh, ano, potvrzeno, posledni AS kdy FROM hlaseni WHERE posledni >= ? AND uzavreno = 0 AND ano > 0 ORDER BY potvrzeno DESC, ano DESC, id DESC LIMIT 200").bind(odKdy(ted)).all<{ potvrzeno: number }>();
  return json({ hlaseni: results.map((h) => ({ ...h, potvrzeno: Boolean(h.potvrzeno) })) }, 200, { "Cache-Control": "public, max-age=20" });
}

/** GET /hlaseni/analyza: potvrzená hlášení za rok; nepotvrzená jen jako celkový počet. */
export async function analyza(env: Env): Promise<Response> {
  const od = new Date(Date.now() - 365 * 86_400_000).toISOString();
  const { results } = await env.DB.prepare("SELECT kraj, druh, COUNT(*) AS pocet FROM hlaseni WHERE potvrzeno = 1 AND vzniklo >= ? GROUP BY kraj, druh").bind(od).all();
  const c = await env.DB.prepare("SELECT COUNT(*) AS n FROM hlaseni WHERE potvrzeno = 0 AND ano > 0 AND vzniklo >= ?").bind(od).first<{ n: number }>();
  return json({ potvrzena: results, nepotvrzenych: c?.n ?? 0 }, 200, { "Cache-Control": "public, max-age=600" });
}
