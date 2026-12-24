import { describe, expect, it } from "vitest";
import { ocistiOdpoved, odObdobi, prijmi, slozSoucty } from "../src/soucty";
import type { Env } from "../src/typy";

describe("anonymní součty", () => {
  it("projde jen hotová odpověď ze známého kraje, nic navíc", () => {
    expect(ocistiOdpoved({ druh: "stav", kraj: "praha", odpoved: "proud", text: "ahoj" })).toEqual({ druh: "stav", kraj: "praha", odpoved: "proud" });
    for (const x of [null, "a", { druh: "stav", kraj: "praha", odpoved: "sirena" }, { druh: "stav", kraj: "wien", odpoved: "klid" }, { druh: "priprava", kraj: "praha", odpoved: "klid" }, { druh: "toString", kraj: "praha", odpoved: "klid" }]) expect(ocistiOdpoved(x)).toBeNull();
  });
  it("kraj pod prahem se neukáže", () => {
    expect(slozSoucty([{ kraj: "praha", odpoved: "klid", pocet: 8 }, { kraj: "praha", odpoved: "proud", pocet: 2 }, { kraj: "zlinsky", odpoved: "proud", pocet: 9 }], 10)).toEqual({ praha: { klid: 8, proud: 2 } });
  });
  it("stav za tři hodiny, příprava za rok", () => {
    const t = new Date("2026-12-24T01:30:00Z");
    expect(odObdobi("stav", t)).toBe("2026-12-23T23");
    expect(odObdobi("priprava", t)).toBe("2026-01");
  });
  it("odmítne cizinu, neznámou zemi i cizí web", async () => {
    const env = { PUVOD_WEBU: "https://czechpatrol.cz" } as Env;
    const dotaz = (puvod: string, country?: string) => Object.assign(new Request("https://api/soucty", { method: "POST", headers: { Origin: puvod }, body: "{}" }), { cf: { country } });
    await expect(prijmi(env, dotaz("https://czechpatrol.cz", "DE"))).rejects.toMatchObject({ stav: 403 });
    await expect(prijmi(env, dotaz("https://czechpatrol.cz"))).rejects.toMatchObject({ stav: 403 });
    await expect(prijmi(env, dotaz("https://jinde.cz", "CZ"))).rejects.toMatchObject({ stav: 403 });
    await expect(prijmi(env, dotaz("https://czechpatrol.cz", "CZ"))).rejects.toMatchObject({ stav: 400 });
  });
});
