import fs from "node:fs";
import { describe, expect, it } from "vitest";
import nastaveni from "../data/nastaveni-webu.json";
import { jeStranka } from "../src/config/web";
// @ts-expect-error — .mjs nástroj bez typů
import { chybyNastaveni, ciziKopie, STRANKY, vypnute } from "../nastroje/nastaveni.mjs";
// @ts-expect-error — .mjs nástroj bez typů
import { stop } from "../nastroje/stop.mjs";
// @ts-expect-error — .mjs nástroj bez typů
import { presmerovani, upravPravidla } from "../nastroje/vypnute-stranky.mjs";

describe("nastavení webu", () => {
  it("naše je platné a každá volitelná stránka existuje", () => {
    expect(chybyNastaveni(nastaveni)).toEqual([]);
    for (const k of Object.keys(STRANKY)) expect(fs.existsSync(`src/app${k}page.tsx`), k).toBe(true);
  });
  it("nový provozovatel: nic navíc, metodika jen jeho", () => {
    const bez = { ...nastaveni, nazev: "Přehled Vzorov", zverejnovani: "clovek", vypnuteStranky: vypnute([], []) };
    expect(chybyNastaveni(bez)).toEqual([]);
    const m = [{ nadpis: "Co zveřejňujeme", text: "Jen potvrzené úřadem." }];
    expect(chybyNastaveni({ ...bez, metodika: m })).toHaveLength(1);
    expect(chybyNastaveni({ ...bez, metodika: m, vypnuteStranky: vypnute(["/zeme/"], m) })).toEqual([]);
    expect(chybyNastaveni({ ...bez, zverejnovani: "vse", adresa: "javascript:x", telegram: undefined })).toHaveLength(3);
  });
  it("kopie v cizím repozitáři sama nic nezveřejní", () => {
    const env = process.env.GITHUB_REPOSITORY;
    try {
      process.env.GITHUB_REPOSITORY = "nekdo/kopie";
      expect(ciziKopie()).toBe(true);
      expect(stop("/neexistuje/stop.json")?.zastaveno).toBe(true);
      process.env.GITHUB_REPOSITORY = nastaveni.repozitar;
      expect(stop("/neexistuje/stop.json")).toBeNull();
    } finally { if (env === undefined) delete process.env.GITHUB_REPOSITORY; else process.env.GITHUB_REPOSITORY = env; }
  });
  it("vypnutá stránka přesměruje a starší pravidla na ni nevedou", () => {
    expect(jeStranka("/metodika/#fronty")).toBe(false);
    expect(jeStranka("/udalosti/?tema=vody")).toBe(true);
    expect(presmerovani({ "/a/": "/b/" })).toEqual(["/a/  /b/  301", "/a  /b/  301"]);
    expect(upravPravidla("/stara  /a/  301\n# text", { "/a/": "/b/" })).toBe("/stara  /b/  301\n# text");
  });
});
