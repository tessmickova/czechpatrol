/*
  Piktogramy (24. 12. 2026, provozovatelka: „větší piktogramy, uspořádané jako
  na tabletu“). Tenké ikony z ikony.tsx se na 25 px čtou dobře, ve velkém
  působí prázdně. Tyhle jsou plné, jako na evakuační tabulce, a mají dvě barvy:
  tělo barvou textu, to podstatné červeně.

  Vlastní kresba na poli 64 × 64. Vrstvy se kreslí v pořadí zápisu:
    f plocha · s čára · a červená plocha · r červená čára
    o výřez čárou · k výřez plochou (barva podkladu, proměnná --pod)
  `!` nebo `/` na konci znamená přeškrtnutí: tohle nedělejte, nebo to nejde.
  Lomítko je pro tvary, které by první směr zakryl.
*/
type Vrstva = [druh: "f" | "s" | "a" | "r" | "o" | "k", d: string];

const kruh = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const bod = (r: number, uhel: number) => `${(32 + r * Math.cos((uhel * Math.PI) / 180)).toFixed(1)} ${(32 + r * Math.sin((uhel * Math.PI) / 180)).toFixed(1)}`;
const DUM = "M32 7 5 30h7v26h40V30h7z";
const RUKA: Vrstva[] = [["s", "M21 34V17M28.5 31V11M36 31V11M43.5 34V16"], ["f", "M18.5 30H46v11c0 11-5.5 17-14 17-8 0-12.5-3.5-16.5-11l-6.5-11.5c2.5-3.5 6.5-2.5 9.5 1.5z"]];
const VLNY = (y: number) => `M5 ${y}c4.5-5 9-5 13.5 0s9 5 13.5 0 9-5 13.5 0 9 5 13.5 0`;
const SLUCHATKO = "M13 7l10-2 6 14-7 6c3 7 8 12 15 15l6-7 14 6-2 10c-1 5-5 8-10 7C26 53 10 38 6 18c-1-5 2-10 7-11z";

const TVARY = {
  /* situace */
  sirena: [["f", "M17 44V31a15 15 0 0 1 30 0v13z"], ["f", "M12 47h40a3 3 0 0 1 3 3v6H9v-6a3 3 0 0 1 3-3z"], ["r", "M32 5v5M9 14l4.5 4M55 14l-4.5 4"], ["o", "M25 38v-6a7.5 7.5 0 0 1 6-7.5"]],
  dron: [["s", "M17 14l30 20M47 14 17 34M7 12h20M37 12h20M7 34h16M41 34h16"], ["f", "M25 16h14a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z"], ["r", "M32 40v9"], ["a", "M32 61l-9-12h18z"]],
  latka: [["s", "M24 7h16M27 8v16L12 50a5 5 0 0 0 4.5 7.5h31A5 5 0 0 0 52 50L37 24V8"], ["a", "M21 41h22l5.5 10a1.5 1.5 0 0 1-1.3 2.2H16.8A1.5 1.5 0 0 1 15.5 51z"]],
  radiace: [["f", [-150, -30, 90].map((u) => `M${bod(9.5, u - 30)}L${bod(27, u - 30)}A27 27 0 0 1 ${bod(27, u + 30)}L${bod(9.5, u + 30)}A9.5 9.5 0 0 0 ${bod(9.5, u - 30)}z`).join("")], ["a", kruh(32, 32, 5.5)]],
  utocnik: [["f", kruh(25, 15, 9)], ["f", "M8 56V43a17 17 0 0 1 34 0v13z"], ["o", "M45 26 29 58h32z"], ["a", "M45 26 29 58h32z"], ["o", "M45 38v9M45 52v.2"]],
  nalez: [["f", "M22 40V26c0-9 4.5-15 10-20 5.5 5 10 11 10 20v14z"], ["f", "M22 45h20v11H22z"], ["r", "M12 20 5 16M52 20l7-4M11 34H4M53 34h7M12 48l-7 4M52 48l7 4"]],
  evakuace: [["a", "M40 6h16v52H40z"], ["f", kruh(27, 12, 6)], ["s", "M24 25l-6 14 9 7-2 12M18 40l-4 9H5M24 25l9 7 8-3M23 25l-10 4-3 8"]],
  zprava: [["f", "M10 8h44a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H31L18 58V46h-8a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z"], ["r", "M25.5 21a6.7 6.7 0 1 1 9.5 6c-2 1-3 2-3 4M32 37.5v.2"]],
  proud: [["f", "M37 4 13 36h15l-4 24 27-34H35z"], "!"],
  sit: [["s", "M7 25a36 36 0 0 1 50 0M17 36a21.5 21.5 0 0 1 30 0"], ["f", kruh(32, 48, 5.5)], "!"],
  povoden: [["f", "M32 3 9 23h6v13h34V23h6z"], ["r", VLNY(44)], ["r", VLNY(55)]],
  hovor: [["f", "M19 4h26a5 5 0 0 1 5 5v46a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z"], ["r", "M32 17v17M32 44v.2"]],
  /* kroky */
  dovnitr: [["f", DUM], ["r", "M32 25v20M23 37l9 9 9-9"]],
  sklep: [["f", "M32 4 10 22h6v12h32V22h6z"], ["s", "M4 38h11M49 38h11M16 38v20h32V38"], ["r", "M32 27v20M24.5 40.5 32 48l7.5-7.5"]],
  patro: [["f", "M13 6h38v52H13z"], ["r", "M32 49V19M22 29l10-10 10 10"]],
  okno: [["s", "M32 8v48M10 32h44"], ["r", "M10 8h44v48H10z"]],
  odokna: [["s", "M6 8h22v48H6zM17 8v48M6 32h22"], ["r", "M36 32h22M49 22l10 10-10 10"]],
  radio: [["s", "M17 22 46 7"], ["f", "M10 22h44a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4z"], ["a", kruh(22, 39, 9)], ["o", "M40 34h9M40 44h9"]],
  hlaseni: [["f", "M7 25h13l25-15v42L20 37H7z"], ["s", "M14 40l4 15"], ["r", "M52 23a12 12 0 0 1 0 16"]],
  vetrani: [["f", "M8 10h48a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z"], ["o", "M13 24h38"], ["s", "M18 42v13M32 42v13M46 42v13"], "!"],
  rouska: [["f", kruh(32, 31, 25)], ["k", kruh(23, 23, 3.4)], ["k", kruh(41, 23, 3.4)], ["a", "M8 33c7-3 15-4.5 24-4.5S49 30 56 33c-1 15-10 25-24 25S9 48 8 33z"], ["o", "M20 41h24M23 48h18"]],
  tableta: [["f", "M11 37 37 11a11.3 11.3 0 0 1 16 16L27 53a11.3 11.3 0 0 1-16-16z"], ["a", "M24 24l13-13a11.3 11.3 0 0 1 16 16L40 40z"], ["o", "M23 23l18 18"]],
  bez: [["f", kruh(41, 10, 6.5)], ["s", "M35 23 26 39l12 8-3 13M27 40l-6 11H8M35 23l10 8 10-4M34 23l-13 2-5 9"], ["r", "M4 20h9M3 30h6M4 40h9"]],
  zamek: [["s", "M20 28V19a12 12 0 0 1 24 0v9"], ["f", "M13 27h38a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V30a3 3 0 0 1 3-3z"], ["a", kruh(32, 40, 4.5)], ["r", "M32 41v8"]],
  volat: [["f", SLUCHATKO], ["r", "M38 6a20 20 0 0 1 20 20M38 17a9 9 0 0 1 9 9"]],
  nevolat: [["f", SLUCHATKO], "/"],
  stit: [["f", "M32 4l23 8v18c0 15-10 25-23 30C19 55 9 45 9 30V12z"], ["r", "M32 17v17M32 44v.2"]],
  nesahat: [...RUKA, "!"],
  oznacit: [["s", "M16 6v52M7 58h18"], ["a", "M16 7h38l-9 12.5L54 32H16z"]],
  zakaz: [["a", kruh(32, 32, 28)], ["o", "M18 32h28"], ["s", "M18 32h28"]],
  odpojit: [["f", "M14 25h36v9a18 18 0 0 1-36 0z"], ["s", "M23 9v14M41 9v14M32 52v9"], "!"],
  ohen: [["f", "M33 3c2 11 17 17 17 35a18 18 0 0 1-36 0c0-8 4-12 7-18 2 5 4 7 7 8 2-9 0-17 5-25z"], "!"],
  kohout: [["s", "M17 10h26M30 10v14"], ["f", "M5 24h35a13 13 0 0 1 13 13v6H41v-4a3 3 0 0 0-3-3H5z"], ["r", "M42 50l10 10M52 50 42 60"]],
  zavazadlo: [["s", "M22 20V9h20v11"], ["f", "M9 19h46a4 4 0 0 1 4 4v31a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V23a4 4 0 0 1 4-4z"], ["r", "M32 29v19M22.5 38.5h19"]],
  dvere: [["f", "M15 5h34v53H15z"], ["s", "M5 59h54"], ["a", kruh(41, 33, 4)]],
  overit: [["s", kruh(27, 27, 20)], ["s", "M42 42l17 17"], ["r", "M18 27l7 7 12-13"]],
  zdroje: [["f", "M6 16h28v42H6z"], ["o", "M26 6h32v42H26z"], ["a", "M28 6h30v42H28z"], ["o", "M36 18h14M36 27h14M36 36h9"]],
  nesdilet: [["s", "M16 32 48 13M16 32l32 19"], ["f", kruh(15, 32, 9) + kruh(49, 13, 9) + kruh(49, 51, 9)], "!"],
  baterie: [["s", "M6 18h46v28H6z"], ["f", "M54 26h6v12h-6z"], ["a", "M12 24h14v16H12z"]],
  teplo: [["s", "M23 35V13a9 9 0 0 1 18 0v22a14.5 14.5 0 1 1-18 0z"], ["a", kruh(32, 46, 8)], ["r", "M32 44V21"]],
  voda: [["s", VLNY(16)], ["s", VLNY(32)], ["s", VLNY(48)], "!"],
  zavesit: [["r", "M32 4v20M23 16l9 9 9-9"], ["f", "M4 46c0-10 12-16 28-16s28 6 28 16v8H44v-9c-7-3-17-3-24 0v9H4z"]],
  banka: [["f", "M32 5 5 21v6h54v-6z"], ["f", "M11 31h9v16h-9zM27.5 31h9v16h-9zM44 31h9v16h-9z"], ["a", "M5 51h54v8H5z"]],
  heslo: [["s", "M6 18h52v28H6z"], ["f", kruh(19, 32, 4.5) + kruh(32, 32, 4.5) + kruh(45, 32, 4.5)], "!"],
  penize: [["f", "M7 15h50a3 3 0 0 1 3 3v28a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V18a3 3 0 0 1 3-3z"], ["a", kruh(32, 32, 9.5)], ["o", "M13 32h.2M51 32h.2"]],
  /* zásoby */
  lahev: [["f", "M25 4h14v8H25zM21 21c0-4 5-4 5-7h12c0 3 5 3 5 7v35a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4z"], ["a", "M21 30h22v16H21z"]],
  konzerva: [["f", "M12 13c0-4 9-7 20-7s20 3 20 7v38c0 4-9 7-20 7s-20-3-20-7z"], ["a", "M12 25c5 3 12 4 20 4s15-1 20-4v18c-5 3-12 4-20 4s-15-1-20-4z"], ["o", "M19 13c3 2 8 3 13 3s10-1 13-3"]],
  druzice: [["a", "M4 17 17 4l12 12-13 13zM35 48l13-13 12 12-13 13z"], ["f", "M21 32l11-11 11 11-11 11z"], ["r", "M12 41a11 11 0 0 0 11 11M4 42a18.5 18.5 0 0 0 18 18"]],
  baterka: [["f", "M6 25h28v14H6z"], ["f", "M34 22l10-6v32l-10-6z"], ["r", "M51 20l7-4M52 32h8M51 44l7 4"]],
  srdce: [["f", "M32 57S5 41 5 22A14 14 0 0 1 32 15a14 14 0 0 1 27 7c0 19-27 35-27 35z"], ["r", "M32 25v18M23 34h18"]],
  /* oblasti, služby, stát */
  pocitac: [["f", "M8 8h48a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z"], ["s", "M20 57h24M32 45v11"], ["r", "M32 16v11M32 35.5v.2"]],
  vybuch: [["f", Array.from({ length: 20 }, (_, i) => `${i ? "L" : "M"}${bod(i % 2 ? 17 : 29, i * 18 - 90)}`).join("") + "z"], ["a", kruh(32, 32, 9)]],
  hranice: [["f", "M9 14h8v46H9zM5 58h16v3H5z"], ["f", "M9 14h50v13H9z"], ["r", "M27 14v13M43 14v13"]],
  blesk: [["f", "M37 4 13 36h15l-4 24 27-34H35z"]],
  mrak: [["f", "M18 41a12.5 12.5 0 0 1 1-25 17 17 0 0 1 32 5 10.2 10.2 0 0 1-1 20z"], ["r", "M19 50v7M32 50v9M45 50v7"]],
  plamen: [["f", "M33 3c2 11 17 17 17 35a18 18 0 0 1-36 0c0-8 4-12 7-18 2 5 4 7 7 8 2-9 0-17 5-25z"], ["a", "M32 34c1 5 7 7 7 13a7 7 0 0 1-14 0c0-6 6-8 7-13z"]],
  stojan: [["f", "M10 6h26a3 3 0 0 1 3 3v49H7V9a3 3 0 0 1 3-3z"], ["k", "M14 13h18v12H14z"], ["r", "M41 32h4a3 3 0 0 1 3 3v11a5 5 0 0 0 10 0V23l-9-9"]],
  wifi: [["s", "M7 25a36 36 0 0 1 50 0M17 36a21.5 21.5 0 0 1 30 0"], ["a", kruh(32, 48, 5.5)]],
  auto: [["f", "M9 27l6-14a4 4 0 0 1 4-2h26a4 4 0 0 1 4 2l6 14 5 5v18H4V32zM8 50h12v9H8zM44 50h12v9H44z"], ["k", "M20 17h24l4.5 10h-33z"], ["a", kruh(15, 39, 4.5) + kruh(49, 39, 4.5)]],
  skola: [["f", "M32 7 1 23l31 16 31-16z"], ["f", "M13 34v14c5 6 11 8 19 8s14-2 19-8V34L32 44z"], ["r", "M57 27v19"]],
  doklad: [["f", "M12 4h27l13 13v43H12z"], ["o", "M21 22h14M21 32h22"], ["a", kruh(40, 47, 6.5)]],
  osoba: [["f", "M18 20a14 14 0 0 1 28 0z"], ["f", "M14 20h36v4H14z"], ["f", "M21 27h22a11 11 0 0 1-22 0z"], ["f", "M8 60V56a16 16 0 0 1 16-14h16a16 16 0 0 1 16 14v4z"], ["a", "M32 45l3.5 6h-7z"]],
  vlajka: [["s", "M12 5v54"], ["f", "M14 7h44v32H14z"], ["a", "M36 12l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"]],
  dulezite: [["f", "M5 9h40v46H11a6 6 0 0 1-6-6z"], ["o", "M13 19h24M13 29h14M13 38h14M13 47h14"], ["o", "M47 24 28 58h38z"], ["a", "M47 26 30 57h34z"], ["o", "M47 37v8M47 51v.2"]],
  /* kam dál */
  bublina: [["f", "M10 8h44a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H31L18 58V46h-8a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z"], ["r", "M18 21h28M18 32h17"]],
  globus: [["f", kruh(32, 32, 27)], ["o", "M6 32h52M32 6c-10 8-10 44 0 52M32 6c10 8 10 44 0 52"], ["a", kruh(43, 22, 6.5)]],
  kniha: [["f", "M4 10c10-3 20-2 26 3v44c-7-4-16-5-26-3zM60 10c-10-3-20-2-26 3v44c7-4 16-5 26-3z"], ["r", "M12 23c4-.5 8 0 11 1M12 34c4-.5 8 0 11 1"]],
  poslat: [["f", "M4 30 60 5 45 57 29 41z"], ["o", "M29 41 58 8"], ["a", "M29 41v18l9-10z"]],
} as const satisfies Record<string, readonly (Vrstva | "!" | "/")[]>;

export type NazevPiktogramu = keyof typeof TVARY;
export const PIKTOGRAMY = Object.keys(TVARY) as NazevPiktogramu[];

const C = "currentColor", A = "var(--pikto, var(--color-akcent))", P = "var(--pod, var(--color-plocha))";
const cara = (d: string, barva: string, sirka: number, klic: React.Key) => <path key={klic} d={d} fill="none" stroke={barva} strokeWidth={sirka} strokeLinecap="round" strokeLinejoin="round" />;

export function Piktogram({ nazev, trida = "" }: { nazev: NazevPiktogramu; trida?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={trida}>
      {(TVARY[nazev] as readonly (Vrstva | "!" | "/")[]).map((v, i) => {
        if (typeof v === "string") { const d = v === "!" ? "M9 9l46 46" : "M55 9 9 55"; return <g key={i}>{cara(d, P, 13, "p")}{cara(d, A, 5.5, "a")}</g>; }
        const [druh, d] = v;
        if (druh === "s") return cara(d, C, 5.5, i);
        if (druh === "r") return cara(d, A, 5.5, i);
        if (druh === "o") return cara(d, P, 4, i);
        return <path key={i} d={d} fill={druh === "f" ? C : druh === "a" ? A : P} />;
      })}
    </svg>
  );
}
