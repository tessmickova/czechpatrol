/**
 * Piktogramy.
 *
 * Jedna mřížka 24 × 24, jedna tloušťka tahu, žádné výplně. Ikona je vždy jen
 * doprovod textového popisku — nikdy nenese informaci sama.
 */

export type NazevIkony =
  | "radar" | "stit" | "stit-ok" | "vaha" | "dokument" | "vlajka" | "globus"
  | "pas" | "hranice" | "palivo" | "elektrina" | "plyn" | "banky" | "komunikace" | "skoly"
  | "dron" | "kabel" | "kyber" | "vystraha" | "oko" | "rozvodna" | "terc"
  | "osa" | "graf" | "kniha" | "zebrik" | "hodiny"
  | "nahoru" | "dolu" | "fajfka" | "krizek"
  | "uzivatel" | "zvonek" | "kava" | "telefon" | "sirena" | "radiace" | "latka" | "zamek" | "srdce" | "menu" | "instalace" | "odeslat"
  | "info" | "plus" | "minus" | "vykricnik" | "otaznik" | "mapa" | "lupa" | "rss"
  | "obalka" | "bublina"
  | "voda" | "plamen" | "svetlo" | "jidlo" | "snih" | "pizza"
  | "kosik" | "odchod" | "auto" | "radio" | "nemocnice" | "pocitac" | "vybuch" | "vojsko" | "seznam";

const TVARY: Record<NazevIkony, string> = {
  radar:
    "M12 21a9 9 0 1 1 9-9 M12 12l6.4-4.2 M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7",
  stit: "M12 3l7.5 3v5.4c0 4.7-3.2 8.1-7.5 9.6-4.3-1.5-7.5-4.9-7.5-9.6V6z",
  "stit-ok":
    "M12 3l7.5 3v5.4c0 4.7-3.2 8.1-7.5 9.6-4.3-1.5-7.5-4.9-7.5-9.6V6z M8.8 11.8l2.4 2.4 4.2-4.6",
  vaha:
    "M12 4v16 M6 7.5h12 M8.5 20h7 M6 7.5 3 14a3 3 0 0 0 6 0z M18 7.5 15 14a3 3 0 0 0 6 0z",
  dokument: "M6.5 2.5h7l4.5 4.5v14.5h-11.5z M13.5 2.5V7h4.5 M9.5 12h6 M9.5 16h6",
  vlajka: "M5.5 21.5V3 M5.5 3.5h11l-2.2 3.8 2.2 3.8h-11",
  globus:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M3.2 12h17.6 M12 3c2.6 2.7 2.6 15.3 0 18 M12 3c-2.6 2.7-2.6 15.3 0 18",
  pas: "M6 2.5h12v19H6z M12 10.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4 M8.6 15.5c0-1.9 1.5-3 3.4-3s3.4 1.1 3.4 3 M9.5 18.5h5",
  hranice: "M12 2.5v19 M4.5 6.5h3 M16.5 6.5h3 M4.5 12h3 M16.5 12h3 M4.5 17.5h3 M16.5 17.5h3",
  palivo:
    "M4.5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16 M3 21h13 M5.5 10h7 M16 8.2l3 2.3v5.8a1.6 1.6 0 0 0 3.2 0V9.8L19.4 7",
  elektrina: "M13.2 2.5 4.5 14h5.6l-1 7.5L18.8 10h-5.6z",
  plyn:
    "M12 2.8s5.2 4.4 5.2 9.2a5.2 5.2 0 0 1-10.4 0c0-2.2 1.2-3.5 1.2-3.5s.4 1.6.9 2.4c.5-2 2.6-5.2 3.1-8.1z",
  banky: "M3 9.2 12 4l9 5.2 M4.8 9.5v8.6 M9.1 9.5v8.6 M14.9 9.5v8.6 M19.2 9.5v8.6 M2.5 21h19",
  komunikace:
    "M12 19.8h.01 M8.9 16.4a4.4 4.4 0 0 1 6.2 0 M5.8 13.2a8.8 8.8 0 0 1 12.4 0 M2.7 10a13.2 13.2 0 0 1 18.6 0",
  skoly: "M12 3.5 2.5 8.4 12 13.3l9.5-4.9z M6.2 10.8v5.4c0 1.8 2.6 3.1 5.8 3.1s5.8-1.3 5.8-3.1v-5.4",
  dron:
    "M8.5 8.5h7v7h-7z M8.5 8.5 6 6 M15.5 8.5 18 6 M8.5 15.5 6 18 M15.5 15.5 18 18 M3.5 3.5h3.5v3.5H3.5z M17 3.5h3.5v3.5H17z M3.5 17h3.5v3.5H3.5z M17 17h3.5v3.5H17z",
  kabel: "M2.5 12h5.5 M16 12h5.5 M8 8.8v6.4 M16 8.8v6.4 M10.4 12h1.2 M13 12h1",
  kyber: "M7.5 11V8.2a4.5 4.5 0 0 1 9 0V11 M5 11h14v10H5z M12 14.8v2.6",
  vystraha: "M12 3.2 21.5 20.3H2.5z M12 10v4.2 M12 17.2h.01",
  oko: "M2.5 12s3.6-5.8 9.5-5.8S21.5 12 21.5 12s-3.6 5.8-9.5 5.8S2.5 12 2.5 12z M12 14.9a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8",
  rozvodna: "M12 2.5v19 M5.5 21.5 12 4.2l6.5 17.3 M7.8 16.5h8.4 M9.4 11h5.2",
  terc: "M12 2.5v3.2 M12 18.3v3.2 M2.5 12h3.2 M18.3 12h3.2 M12 16.8a4.8 4.8 0 1 0 0-9.6 4.8 4.8 0 0 0 0 9.6",
  osa: "M6 2.5v19 M6 6.5h12 M6 12h9 M6 17.5h6",
  graf: "M3.5 3v18h17 M7.5 15.5l4-4.8 3 2.9 5.5-7",
  kniha:
    "M4 4h6.5a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 4h-6.5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2H20z",
  zebrik: "M7.5 2.5v19 M16.5 2.5v19 M7.5 7h9 M7.5 12h9 M7.5 17h9",
  hodiny: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 7.2V12l3.2 2.2",
  nahoru: "M12 19.5V5 M6 11l6-6 6 6",
  dolu: "M12 4.5V19 M6 13l6 6 6-6",
  fajfka: "M4.5 12.5 9.5 17.5 19.5 6.5",
  krizek: "M6 6l12 12 M18 6 6 18",
  uzivatel: "M12 12.5a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4 M4.5 21c.6-3.9 3.7-6 7.5-6s6.9 2.1 7.5 6",
  zvonek: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z M10 20.5a2 2 0 0 0 4 0",
  kava: "M4.5 8.5h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z M16.5 10h1.5a2.5 2.5 0 0 1 0 5h-1.5 M8 3.5v2 M11 3.5v2 M14 3.5v2",
  telefon: "M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16A1.5 1.5 0 0 1 16 21.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5z M10.5 18.5h3",
  radiace: "M8.0 12.0 L2.5 12.0 A9.5 9.5 0 0 1 7.3 3.8 L10.0 8.5 A4 4 0 0 0 8.0 12.0z M14.0 8.5 L16.8 3.8 A9.5 9.5 0 0 1 21.5 12.0 L16.0 12.0 A4 4 0 0 0 14.0 8.5z M14.0 15.5 L16.8 20.2 A9.5 9.5 0 0 1 7.3 20.2 L10.0 15.5 A4 4 0 0 0 14.0 15.5z M12 12h.01",
  latka: "M9 3h6 M10.3 3v6L5 18.4A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.6L13.7 9V3 M7.6 14.5h8.8",
  sirena: "M6.5 17V11a5.5 5.5 0 0 1 11 0v6 M4 17h16v3.5H4z M12 2.5v2 M4.5 5.5 6 7 M19.5 5.5 18 7",
  zamek: "M6.5 10.5h11v10h-11z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3 M12 14.5v2.5",
  srdce: "M12 20.5S3.5 15.4 3.5 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8.5 2.3c0 6.1-8.5 11.2-8.5 11.2z",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  instalace: "M12 3.5v11 M7.5 10l4.5 4.5 4.5-4.5 M4.5 17.5v3h15v-3",
  odeslat: "M3.5 11.5 20.5 3.5l-4 17-5-6.5z M11.5 14 20.5 3.5",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 11v5.5 M12 7.6h.01",
  plus: "M12 5v14 M5 12h14",
  minus: "M5 12h14",
  vykricnik: "M12 4.5v9.5 M12 18.2h.01",
  mapa: "M3.5 6.5 9 4l6 2.5 5.5-2.5v13.5L15 20l-6-2.5-5.5 2.5z M9 4v13.5 M15 6.5V20",
  lupa: "M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14 M15.5 15.5 21 21",
  rss: "M4.5 19.5h.01 M4.5 12.5a7 7 0 0 1 7 7 M4.5 5.5a14 14 0 0 1 14 14",
  otaznik: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M9.4 9.4a2.7 2.7 0 1 1 3.5 2.6c-.6.2-.9.8-.9 1.4v.8 M12 17.4h.01",
  obalka: "M3 6h18v12H3z M3 6.6 12 13l9-6.4",
  bublina: "M4 4.5h16v11.5h-9.5L6 20v-4H4z M8 9h8 M8 12.2h5",
  voda: "M12 3.5c3.5 4.2 6 7.4 6 10.6a6 6 0 0 1-12 0c0-3.2 2.5-6.4 6-10.6z M9.5 14a2.5 2.5 0 0 0 2.5 2.5",
  plamen: "M12 3.5c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.5.5-2.5 1.2-3.4.3 1.2 1 1.9 1.8 2.2.2-2.5.4-5.3 1-7.3z M12 20.5c-3.3 0-6-2.2-6-5.5",
  svetlo: "M12 3.5a5.5 5.5 0 0 0-3 10.1v2.9h6v-2.9a5.5 5.5 0 0 0-3-10.1z M10 19.5h4 M12 3.5V2",
  jidlo: "M7 3.5v7a2 2 0 0 0 2 2v9 M5.5 3.5v5 M8.5 3.5v5 M16.5 3.5c-1.5 1-2.5 3-2.5 5.5s1 3 2.5 3v9.5",
  // Dílek pizzy: kůrka nahoře, špička dole, tři kousky salámu.
  pizza: "M3.5 6.2C9 3.3 15 3.3 20.5 6.2L12 21.2z M5.2 9.2c4.4-2 9.2-2 13.6 0 M9.6 11.6h.01 M14.2 12.8h.01 M11.8 16.2h.01",
  // 22. 12. 2026, dlaždice stavů a návodů na úvodu.
  odchod: "M13 3.5H5v17h8 M9.5 12h11 M16.8 8.2l3.7 3.8-3.7 3.8",
  auto: "M3.5 17v-4.2l2.1-5.6A1.8 1.8 0 0 1 7.3 6h9.4a1.8 1.8 0 0 1 1.7 1.2l2.1 5.6V17z M5.2 17v2 M18.8 17v2 M4.6 12h14.8 M7.4 14.6h.01 M16.6 14.6h.01",
  kosik: "M3 4.5h2.4l2.2 10.5h10.2l2-7.5H6 M9.2 19.5h.01 M16.4 19.5h.01",
  radio: "M3.5 8.5h17v11h-17z M6.5 8.5 17 4 M9 16.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8 M14.5 12.4h3 M14.5 15.6h3",
  // Zámek a štít se čtou jako „zabezpečeno“; fronty proto mají vlastní znaky.
  pocitac: "M3.5 4.5h17v11.5h-17z M8.5 20h7 M12 16v4 M12 7.4v3.8 M12 13.4h.01",
  vybuch: "M12 2.6l1.9 4.6 4.4-2.4-1.3 4.9 4.8 1.3-4.4 2.4 2.9 4-4.9-.5.1 5-3.5-3.5-3.5 3.5.1-5-4.9.5 2.9-4-4.4-2.4 4.8-1.3-1.3-4.9 4.4 2.4z",
  vojsko: "M4.8 15.2h14.4a2.4 2.4 0 0 1 0 4.8H4.8a2.4 2.4 0 0 1 0-4.8z M6.3 15.2l1.4-3.4h8.9l1.4 3.4 M9 11.8V8.6h5.2l1 3.2 M14.4 9.6H21 M7.4 17.6h.01 M12 17.6h.01 M16.6 17.6h.01",
  seznam: "M9.5 6.5H20 M9.5 12H20 M9.5 17.5H20 M3.8 6.6l1.2 1.2 2-2.3 M3.8 12.1l1.2 1.2 2-2.3 M3.8 17.6l1.2 1.2 2-2.3",
  nemocnice: "M4 4.5h16v15H4z M12 8.4v7.2 M8.4 12h7.2",
  snih: "M12 3v18 M4.2 7.5l15.6 9 M4.2 16.5l15.6-9 M12 3l-2.5 2.5M12 3l2.5 2.5 M12 21l-2.5-2.5M12 21l2.5-2.5 M4.2 7.5l3.4-.9M4.2 7.5l.9 3.4 M19.8 16.5l-3.4.9M19.8 16.5l-.9-3.4",
};

export function Ikona({
  nazev, velikost = 18, tah = 1.4, trida = "",
}: { nazev: NazevIkony; velikost?: number; tah?: number; trida?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={velikost}
      height={velikost}
      aria-hidden
      focusable="false"
      className={`shrink-0 ${trida}`}
    >
      <path
        d={TVARY[nazev]}
        fill="none"
        stroke="currentColor"
        strokeWidth={tah}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
