/*
  Denní otázka „Pravda, nebo manipulace?“ (24. 12. 2026, provozovatelka: „ať se
  vracejí“). Každá stojí na kampani, kterou web už rozebral a doložil
  (data/kampane.json), a vede na ni. Nic nového netvrdí. Otázky se po čtrnácti
  dnech opakují samy, nikdo je nemusí doplňovat.
*/
export interface OtazkaKvizu { tvrzeni: string; pravda: boolean; proc: string; kampan: string }

export const OTAZKY: readonly OtazkaKvizu[] = [
  { tvrzeni: "Polsko po Česku úředně žádá 638 hektarů na Těšínsku.", pravda: false, proc: "Taková žádost neexistuje. Dopis polského ministerstva byl podvrh, napsaný česky.", kampan: "tesinsko-2026" },
  { tvrzeni: "Podvodné weby napodobují vzhled i adresy známých redakcí.", pravda: true, proc: "Tak pracovala operace Doppelganger. Pomáhá zkontrolovat adresu písmeno po písmenu.", kampan: "doppelganger-napodobene-redakce" },
  { tvrzeni: "Polský premiér v roce 2024 povolal 200 tisíc lidí do bojů na Ukrajině.", pravda: false, proc: "Žádná mobilizace vyhlášena nebyla. Tisková agentura zprávu hned dementovala.", kampan: "polsko-pap-mobilizace-2024" },
  { tvrzeni: "Na jihovýchodě Finska spadly ukrajinské drony.", pravda: true, proc: "Spadly tři. Ukrajina se omluvila a odchylku přičetla ruskému rušení. Kolem události pak vznikl podvržený návod.", kampan: "finsko-falesne-pokyny-pri-utoku-dronem" },
  { tvrzeni: "Adresa lrozhlas.cz patří Českému rozhlasu.", pravda: false, proc: "Byla to kopie s malým „l“ na začátku. Skutečný web je irozhlas.cz.", kampan: "tesinsko-2026" },
  { tvrzeni: "Falešná zpráva může vyjít i přímo ve skutečné tiskové agentuře.", pravda: true, proc: "V květnu 2024 někdo pronikl do polské agentury PAP a vydal zprávu jejím jménem.", kampan: "polsko-pap-mobilizace-2024" },
  { tvrzeni: "Finští hasiči vydali dokument, jak se chovat při útoku dronem.", pravda: false, proc: "Dokument nesl jejich znak, ale nevydali ho. Skutečné pokyny zveřejňuje finská vláda.", kampan: "finsko-falesne-pokyny-pri-utoku-dronem" },
  { tvrzeni: "Česko a Polsko mají od padesátých let nedořešenou otázku hranic.", pravda: true, proc: "Jde o technický dluh asi 368 hektarů. Kampaň na něj nalepila vymyšlený nárok, proto zněla věrohodně.", kampan: "tesinsko-2026" },
  { tvrzeni: "Když má článek hlavičku známé redakce, napsala ho ta redakce.", pravda: false, proc: "Redakce o textech vydávaných jejich jménem nevěděly. Ověřte si článek přímo na jejich webu.", kampan: "doppelganger-napodobene-redakce" },
  { tvrzeni: "Evropská unie uvalila sankce kvůli falešným zpravodajským webům.", pravda: true, proc: "V červenci 2023 na sedm lidí a pět firem a organizací z Ruska.", kampan: "doppelganger-napodobene-redakce" },
  { tvrzeni: "Český velvyslanec ve Varšavě potvrdil polský nárok na Těšínsko.", pravda: false, proc: "Příspěvek i video šířil falešný profil s jeho jménem.", kampan: "tesinsko-2026" },
  { tvrzeni: "Ruská média citovala portál z Narvy jako „místní estonský zdroj“.", pravda: true, proc: "Portál přitom sám přebíral texty ruských státních médií. Vypadalo to jako nezávislé potvrzení.", kampan: "estonsko-falesne-mistni-zpravodajstvi" },
  { tvrzeni: "Dokument se znakem záchranného sboru je vždycky pravý.", pravda: false, proc: "Znak se dá zkopírovat. Pokyn hledejte přímo na webu úřadu.", kampan: "finsko-falesne-pokyny-pri-utoku-dronem" },
  { tvrzeni: "Běžné městské zprávy můžou krýt propagandu.", pravda: true, proc: "Portál z Narvy míchal místní zprávy s obsahem ruských státních médií.", kampan: "estonsko-falesne-mistni-zpravodajstvi" },
];

/** Pražský den „2026-12-24“. */
export const denKvizu = (ted: number): string => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ted));
export const otazkaDne = (den: string): OtazkaKvizu => OTAZKY[Math.floor(Date.parse(`${den}T00:00:00Z`) / 86_400_000) % OTAZKY.length];

/** `dni` = kolik dní člověk odpověděl. Vynechaný den nic nemaže: kdo je nemocný nebo na cestách, o nic nepřijde. */
export interface StavKvizu { den: string; volba: boolean; dni: number; spravne: number }
export function odpovez(s: StavKvizu | null, den: string, volba: boolean): StavKvizu {
  if (s?.den === den) return s;
  return { den, volba, dni: (s?.dni ?? 0) + 1, spravne: (s?.spravne ?? 0) + (volba === otazkaDne(den).pravda ? 1 : 0) };
}
export function ctiStavKvizu(t: string | null): StavKvizu | null {
  try {
    const s = JSON.parse(t ?? "null");
    return s && typeof s.den === "string" && typeof s.volba === "boolean" && Number.isInteger(s.dni) && Number.isInteger(s.spravne) ? s : null;
  } catch { return null; }
}
