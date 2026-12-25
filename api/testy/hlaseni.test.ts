import { beforeEach, describe, expect, it } from "vitest";
import { analyza, hlasuj, nahlas, ocistiHlaseni, prehled, vezmiZpet } from "../src/hlaseni";
import type { Env } from "../src/typy";

/* Nad skutečným SQLite a skutečnou migrací: jde o to, co udělá databáze. */
interface Prikaz { get(...a: unknown[]): unknown; run(...a: unknown[]): { changes: number }; all(...a: unknown[]): unknown[] }
interface Sqlite { exec(q: string): void; prepare(q: string): Prikaz }
let sql: Sqlite, env: Env;
beforeEach(async () => {
  const m = (await import(/* @vite-ignore */ ["node", "sqlite"].join(":"))) as { DatabaseSync: new (f: string) => Sqlite };
  const fs = (await import(/* @vite-ignore */ ["node", "fs"].join(":"))) as { readFileSync(f: string, k: string): string };
  const migrace = (n: string) => fs.readFileSync(`migrace/${n}`, "utf8");
  sql = new m.DatabaseSync(":memory:");
  sql.exec("CREATE TABLE limity (klic TEXT PRIMARY KEY, pocet INTEGER NOT NULL, okno_do TEXT NOT NULL)");
  sql.exec(migrace("0012_soucty.sql"));
  sql.exec("INSERT INTO soucty VALUES ('stav','2026-12-25T06','moravskoslezsky','proud',1), ('stav','2026-12-25T06','moravskoslezsky','klid',1), ('stav','2026-12-25T06','praha','proud',1), ('priprava','2026-12','moravskoslezsky','ne',1)");
  sql.exec(migrace("0013_hlaseni.sql"));
  const DB = { prepare(q: string) { let a: unknown[] = []; const st = { bind(...x: unknown[]) { a = x; return st; }, async first() { return sql.prepare(q).get(...a) ?? null; }, async run() { return { meta: { changes: Number(sql.prepare(q).run(...a).changes) } }; }, async all() { return { results: sql.prepare(q).all(...a) }; } }; return st; } };
  env = { DB, PUVOD_WEBU: "https://czechpatrol.cz" } as unknown as Env;
});
const dotaz = (ip: number, telo: unknown, country = "CZ") => Object.assign(new Request("https://api/x", { method: "POST", headers: { Origin: "https://czechpatrol.cz", "CF-Connecting-IP": `203.0.113.${ip}` }, body: JSON.stringify(telo) }), { cf: { country } });
const OPAVA = { kraj: "moravskoslezsky", okres: "opava", druh: "proud" };
const otevrena = async () => ((await (await prehled(env)).json()) as { hlaseni: { id: number; ano: number; potvrzeno: boolean }[] }).hlaseni;
const hlas = (ip: number, id: number, odpoved = "ano") => hlasuj(env, dotaz(ip, { id, odpoved }));
const rozbor = async () => (await (await analyza(env)).json()) as { potvrzena: unknown[]; nepotvrzenych: number };

describe("hlášení s potvrzením", () => {
  it("projde jen známý okres ve správném kraji a hotová potíž", () => {
    expect(ocistiHlaseni({ ...OPAVA, text: "x" })).toEqual(OPAVA);
    for (const x of [null, { ...OPAVA, kraj: "praha" }, { ...OPAVA, druh: "sirena" }, { ...OPAVA, okres: "toString" }, { ...OPAVA, kraj: "__proto__" }]) expect(ocistiHlaseni(x)).toBeNull();
  });
  it("jedno hlášení je jen otázka, potvrdí ho až tři různé sítě", async () => {
    await nahlas(env, dotaz(1, OPAVA));
    const [h] = await otevrena();
    await hlas(1, h.id); await hlas(1, h.id); await hlas(2, h.id); await hlas(2, h.id);
    expect(await otevrena()).toMatchObject([{ ano: 2, potvrzeno: false }]);
    expect(await rozbor()).toEqual({ potvrzena: [], nepotvrzenych: 1 });
    await nahlas(env, dotaz(3, OPAVA));
    expect(await otevrena()).toMatchObject([{ ano: 3, potvrzeno: true }]);
    expect(await rozbor()).toEqual({ potvrzena: [{ kraj: "moravskoslezsky", druh: "proud", pocet: 1 }], nepotvrzenych: 0 });
  });
  it("omyl jde vzít zpět a nezbyde po něm nic; cizí hlas ne", async () => {
    await nahlas(env, dotaz(1, OPAVA));
    const [h] = await otevrena();
    await expect(vezmiZpet(env, dotaz(2, { id: h.id }))).rejects.toMatchObject({ stav: 404 });
    await vezmiZpet(env, dotaz(1, { id: h.id }));
    expect(await otevrena()).toEqual([]);
    expect(await rozbor()).toEqual({ potvrzena: [], nepotvrzenych: 0 });
  });
  it("vtip zavřou dvě „ne“, staré hlášení zhasne samo a pak jde nahlásit znovu", async () => {
    await nahlas(env, dotaz(1, OPAVA));
    const [h] = await otevrena();
    await hlas(2, h.id, "ne");
    expect(await otevrena()).toHaveLength(1);
    await hlas(3, h.id, "ne");
    expect(await otevrena()).toEqual([]);
    await expect(hlas(4, h.id)).rejects.toMatchObject({ stav: 404 });
    await nahlas(env, dotaz(4, OPAVA));
    expect(await otevrena()).toHaveLength(1);
    sql.exec("UPDATE hlaseni SET posledni = '2020-01-01T00:00:00.000Z'");
    expect(await otevrena()).toEqual([]);
  });
  it("cizina, cizí web, nesmysl a čtvrté hlášení neprojdou", async () => {
    await expect(nahlas(env, dotaz(1, OPAVA, "DE"))).rejects.toMatchObject({ stav: 403 });
    await expect(hlasuj(env, dotaz(1, { id: "1 OR 1", odpoved: "ano" }))).rejects.toMatchObject({ stav: 400 });
    for (const okres of ["opava", "karvina", "bruntal"]) await nahlas(env, dotaz(1, { ...OPAVA, okres }));
    await expect(nahlas(env, dotaz(1, { ...OPAVA, okres: "novy-jicin" }))).rejects.toMatchObject({ stav: 429 });
  });
  it("v databázi není IP a migrace smazala jen omylem poslanou potíž", async () => {
    await nahlas(env, dotaz(1, OPAVA));
    expect(JSON.stringify(sql.prepare("SELECT * FROM hlaseni_hlasy").all())).not.toContain("203.0.113");
    expect(sql.prepare("SELECT kraj, odpoved FROM soucty ORDER BY kraj, odpoved").all()).toMatchObject([{ odpoved: "klid" }, { odpoved: "ne" }, { kraj: "praha", odpoved: "proud" }]);
  });
});
