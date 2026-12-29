import { afterEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error — .mjs nástroj bez typů
import { klavesnice, otiskNavrhu as otiskNastroje } from "../../nastroje/ke-schvaleni.mjs";
import { ctiKlepnuti, klepnuti, otiskNavrhu, smiRozhodnout, type Klepnuti } from "../src/schvaleni";
import type { Env } from "../src/typy";

const navrh = { id: "i-1", titulek: "Žluťoučký návrh", fakta: ["Fakt."], cekaNaCloveka: true, pripraveno: "2026-12-29" };
const env = { SPRAVCE_CHAT: "42", TELEGRAM_BOT_TOKEN: "t", GH_TOKEN_SBER: "g", SBER_REPO: "a/b", DB: { prepare: () => ({ bind: () => ({ run: async () => ({}) }) }) } } as unknown as Env;
const k = (data: string, kdo = 42, chat = 42): Klepnuti => ({ id: "q", from: { id: kdo }, message: { message_id: 7, chat: { id: chat } }, data });
function sit(vRepu: unknown[]) {
  const volani: string[] = [];
  vi.stubGlobal("fetch", async (u: string) => { volani.push(u); return u.includes("contents") ? new Response(JSON.stringify(vRepu)) : new Response(null, { status: u.includes("dispatches") ? 204 : 200 }); });
  return volani;
}
const spusteno = (v: string[]) => v.some((u) => u.includes("dispatches"));
afterEach(() => vi.unstubAllGlobals());

describe("schválení z telefonu", () => {
  it("jen správce ve svém soukromém chatu", async () => {
    expect(smiRozhodnout(env, k("", 42, 42))).toBe(true);
    for (const x of [k("", 1, 42), k("", 42, -100)]) expect(smiRozhodnout(env, x)).toBe(false);
    expect(smiRozhodnout({ ...env, SPRAVCE_CHAT: undefined }, k(""))).toBe(false);
    const v = sit([navrh]);
    await klepnuti(env, k(`A:${await otiskNavrhu(navrh)}:i-1`, 1));
    expect(spusteno(v)).toBe(false);
  });
  it("první klepnutí nezveřejní, druhé ano", async () => {
    const o = await otiskNavrhu(navrh);
    let v = sit([navrh]);
    await klepnuti(env, k(`a:${o}:i-1`));
    expect(spusteno(v)).toBe(false);
    v = sit([navrh]);
    await klepnuti(env, k(`A:${o}:i-1`));
    expect(spusteno(v)).toBe(true);
  });
  it("změněný ani už rozhodnutý návrh neprojde", async () => {
    const o = await otiskNavrhu(navrh);
    for (const repo of [[{ ...navrh, fakta: ["Jiný fakt."] }], []]) { const v = sit(repo); await klepnuti(env, k(`A:${o}:i-1`)); expect(spusteno(v)).toBe(false); }
  });
  it("robot i API počítají stejný otisk a tlačítko se vejde", async () => {
    expect(otiskNastroje(navrh)).toBe(await otiskNavrhu(navrh));
    const data = klavesnice(navrh, true).inline_keyboard[0].map((t: { callback_data: string }) => t.callback_data);
    expect(data.map((d: string) => ctiKlepnuti(d)?.co)).toEqual(["a", "z"]);
    expect(klavesnice({ ...navrh, id: "x".repeat(60) }, true).inline_keyboard).toHaveLength(1);
    expect(ctiKlepnuti("A:12345678:a;rm")).toBeNull();
  });
});
