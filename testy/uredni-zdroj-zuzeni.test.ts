import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { jeUredniZdroj } from "../nastroje/uredni-zdroj.mjs";

describe("co je úřední zdroj", () => {
  it("jen jmenované organizace, ne celá koncovka ani komunitní části portálů", () => {
    for (const u of ["https://cokoli.int/", "https://futurium.ec.europa.eu/x", "https://ec.social-network.europa.eu/@EUCommission"]) expect(jeUredniZdroj(u), u).toBe(false);
    for (const u of ["https://www.nato.int/cps/x", "https://shape.nato.int/x", "https://ec.europa.eu/x", "https://cert.europa.eu/x", "https://www.berlin.de/x"]) expect(jeUredniZdroj(u), u).toBe(true);
  });
});
describe("sestavení", () => {
  it("cizí akce mají pevný otisk", () => {
    for (const f of fs.readdirSync(".github/workflows")) for (const m of fs.readFileSync(`.github/workflows/${f}`, "utf8").matchAll(/uses:\s*(\S+)/g)) if (!m[1].startsWith("./")) expect(m[1], f).toMatch(/@[0-9a-f]{40}$/);
  });
});
