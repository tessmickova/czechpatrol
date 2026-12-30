import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import mapa from "../src/lib/uvod/mapa-evropy.json";

/*
  Mapa Evropy na úvodu (22. 12. 2026). Špatně nakreslená hranice je na
  bezpečnostním webu věcná chyba, ne kosmetika.
*/
type Zeme = { d?: string; znacka?: number[] };
const zeme = mapa.zeme as unknown as Record<string, Zeme>;

/** Body všech obrysů země v souřadnicích mapy. */
function body(d: string): [number, number][] {
  const v: [number, number][] = [];
  let x = 0, y = 0;
  for (const m of d.matchAll(/([Ml])(-?\d+)[, ]?(-?\d+)/g)) {
    if (m[1] === "M") { x = +m[2]; y = +m[3]; } else { x += +m[2]; y += +m[3]; }
    v.push([x, y]);
  }
  return v;
}
/** Leží bod uvnitř některého obrysu? */
function uvnitr(d: string, [px, py]: number[]): boolean {
  return d.split("M").filter(Boolean).some((c) => {
    const b = body(`M${c}`);
    let ano = false;
    for (let i = 0, j = b.length - 1; i < b.length; j = i++) if (b[i][1] > py !== b[j][1] > py && px < ((b[j][0] - b[i][0]) * (py - b[i][1])) / (b[j][1] - b[i][1]) + b[i][0]) ano = !ano;
    return ano;
  });
}
/** Stejné promítání jako nastroje/mapa-evropy.mjs. */
function promitni([l, f]: number[]): number[] {
  const R = Math.PI / 180, dl = l * R - 17 * R, fi = f * R, F0 = 52 * R, M = 1000 / 0.62;
  const k = Math.sqrt(2 / (1 + Math.sin(F0) * Math.sin(fi) + Math.cos(F0) * Math.cos(fi) * Math.cos(dl)));
  return [k * Math.cos(fi) * Math.sin(dl) * M + 600, -k * (Math.cos(F0) * Math.sin(fi) - Math.sin(F0) * Math.cos(fi) * Math.cos(dl)) * M + 420];
}

describe("mapa Evropy", () => {
  it("Krym je Ukrajina, ne Rusko", () => {
    const simferopol = promitni([34.1, 45.1]);
    expect(uvnitr(zeme.UA.d!, simferopol)).toBe(true);
    expect(uvnitr(zeme.RU.d!, simferopol)).toBe(false);
  });
  it("Doněck a Luhansk leží v Ukrajině, Kaliningrad v Rusku", () => {
    for (const m of [[37.8, 48], [39.1, 48.6]]) expect(uvnitr(zeme.UA.d!, promitni(m))).toBe(true);
    expect(uvnitr(zeme.RU.d!, promitni([20.9, 54.7]))).toBe(true);
  });
  it("Praha je v Česku a Česko je blízko středu", () => {
    expect(uvnitr(zeme.CZ.d!, promitni([14.4, 50.1]))).toBe(true);
    const [x, y] = zeme.CZ.znacka!;
    expect(Math.abs(x / mapa.sirka - 0.5)).toBeLessThan(0.08);
    expect(Math.abs(y / mapa.vyska - 0.55)).toBeLessThan(0.08);
  });
  it("jsou na ní všechny země EU a rozměr sedí se stylem", () => {
    for (const k of "AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK GB NO CH".split(" ")) expect(zeme[k]?.znacka, k).toBeTruthy();
    const css = fs.readFileSync("src/components/uvod/tabule.module.css", "utf8");
    expect(css).toContain(`calc(${mapa.sirka} /`);
    expect(css).toContain(`calc(${mapa.vyska} /`);
  });
  it("značka každé země leží v jejím obrysu", () => {
    for (const [k, z] of Object.entries(zeme)) if (z.d && z.znacka) expect(uvnitr(z.d, z.znacka), k).toBe(true);
  });
  it("podklad pro oba režimy existuje a je lehký", () => {
    for (const s of ["mapa-evropy.svg", "mapa-evropy-svetla.svg"]) expect(fs.statSync(path.join(process.cwd(), "public", s)).size).toBeLessThan(30_000);
  });
});
