import { describe, expect, it } from "vitest";
import incidenty from "../data/incidenty.json";
import overujeme from "../data/overujeme.json";
import { PROVOZOVATEL } from "../src/config/web";

/* Web o provozovateli nemluví (24. 12. 2026). Historie záznamů je veřejná. */
describe("web neuvádí provozovatele", () => {
  it("v nastavení je prázdný", () => expect(Object.values(PROVOZOVATEL).join("")).toBe(""));
  it("nezmiňují ho záznamy", () => expect(JSON.stringify([incidenty, overujeme])).not.toMatch(/provozovatelk/i));
});
