import type { Zdroj } from "./letaky";
import { zDeseti } from "./skala";
import type { Incident } from "./typy";

/*
  Otázky, které člověku zůstanou v hlavě (24. 12. 2026, provozovatelka: „mám
  jet načerpat benzin do zásoby, nebo až pak? Vždy krátce a silně jasně
  zodpověz“).

  Odpověď začíná jasným slovem (Ano. Ne. Jen…) a pokračuje nejvýš dvěma větami.
  Pravidla:
  - co radí úřad, má jeho zdroj; naše rada zdroj nemá a web to u ní říká,
  - holé „Ne.“ jen tam, kde platí vždycky; jinak odpověď nese i podmínku
    (25. 12. 2026, audit: „Mám volat 112? Ne.“ mohlo odradit člověka v tísni),
  - nic nepředpovídá a neslibuje,
  - nikdy neposílá lidi do fronty: na pumpu, do banky ani do obchodu.
*/
export interface Otazka { otazka: string; odpoved: string; proc: string; zdroj?: Zdroj }

const POLICIE_MU: Zdroj = { nazev: "Policie ČR", url: "https://policie.gov.cz/zasady-chovani-pri-mimoradne-udalosti" };
const SUJB: Zdroj = { nazev: "SÚJB", url: "https://sujb.gov.cz/mimoradne-udalosti/pokyny-obyvatelstvu-pri-mimoradnych-udalostech" };
const RADY_HZS: Zdroj = { nazev: "HZS ČR", url: "https://www.hzscr.gov.cz/rady-obyvatelstvu/" };
const UKRYTI: Zdroj = { nazev: "72 hodin", url: "https://www.72h.gov.cz/cs/ukryt" };
const EVAKUACE: Zdroj = { nazev: "72 hodin", url: "https://www.72h.gov.cz/cs/evakuace" };
const BEZ_PROUDU: Zdroj = { nazev: "72 hodin", url: "https://www.72h.gov.cz/cs/bez-elektriny" };
const ZASOBY_72: Zdroj = { nazev: "72 hodin", url: "https://www.72h.gov.cz/cs/nouzove-zasoby" };
const DIGITALNI: Zdroj = { nazev: "HZS ČR", url: "https://www.hzscr.gov.cz/jak-se-pripravit-na-vypadek-digitalnich-sluzeb/" };
const BANKER: Zdroj = { nazev: "Policie ČR", url: "https://policie.gov.cz/kyberkriminalita/falesny-banker-a-policista" };
const SPOOFING: Zdroj = { nazev: "Policie ČR", url: "https://policie.gov.cz/clanek/vishing-a-spoofing.aspx" };

const DETI: Otazka = { otazka: "Mám jet pro děti do školy?", odpoved: "Během poplachu ne.", proc: "Postarají se o ně učitelé, vědí, co dělat. Venku byste ohrozili sebe.", zdroj: POLICIE_MU };
const VEN: Otazka = { otazka: "Kdy můžu ven?", odpoved: "Až to odvolají.", proc: "Uslyšíte to v rádiu nebo televizi. Ticho venku neznamená konec." };

/** Ke každé situaci na úvodu (pokyny.ts) tři otázky. */
export const OTAZKY_POKYNU: Readonly<Record<string, readonly Otazka[]>> = {
  sirena: [DETI, { otazka: "Mám volat 112, co se děje?", odpoved: "Jen když potřebujete pomoc.", proc: "Co se děje, řekne rádio a televize. Zbytečné hovory síť přetěžují.", zdroj: SUJB }, VEN],
  vzduch: [{ otazka: "Můžu se podívat z okna?", odpoved: "Ne.", proc: "Hrozí zranění sklem. Držte se od oken a dveří dál." }, DETI, VEN],
  latka: [{ otazka: "Mám se schovat do sklepa?", odpoved: "Radši do patra.", proc: "Většina nebezpečných látek je těžší než vzduch a drží se dole.", zdroj: UKRYTI }, DETI, { otazka: "Kdy můžu vyvětrat?", odpoved: "Až to odvolají.", proc: "Oznámí to rádio nebo televize. Do té doby by se látka dostala dovnitř." }],
  radiace: [{ otazka: "Mám si vzít jód hned?", odpoved: "Ne.", proc: "Až na výzvu z rádia nebo televize. Bez ní ho neberte.", zdroj: SUJB }, { ...DETI, proc: "Postará se o ně personál školy. Zůstaňte v budově." }, VEN],
  utocnik: [{ otazka: "Kdy mám volat policii?", odpoved: "Až budete v bezpečí.", proc: "Nejdřív utečte nebo se schovejte. Potom 158." }, { otazka: "Mám se vrátit pro věci?", odpoved: "Ne.", proc: "Nechte všechno na místě. Rozhodují vteřiny." }, { otazka: "Mám útočníka zastavit?", odpoved: "Jen když není jiná cesta.", proc: "Bránit se má smysl, až když jde o život a nejde utéct ani se schovat." }],
  nalez: [{ otazka: "Můžu si to vyfotit?", odpoved: "Ne zblízka.", proc: "Nepřibližujte se ani kvůli fotce. Policii stačí popis a místo." }, { otazka: "Mám to odnést, aby to nikdo nenašel?", odpoved: "Ne.", proc: "Nesahejte na to. Místo označte a ostatní držte dál." }, { otazka: "Co když je to planý poplach?", odpoved: "Nevadí, volejte.", proc: "Posoudit to má policie, ne vy." }],
  evakuace: [{ otazka: "Mám počkat, jestli to není planý poplach?", odpoved: "Ne, když přišla výzva.", proc: "Odejděte hned. Rozhodují úřady po vyhodnocení situace.", zdroj: EVAKUACE }, { otazka: "Můžu vzít psa a kočku?", odpoved: "Ano.", proc: "Vezměte vodítko nebo přepravku, misku a krmivo.", zdroj: EVAKUACE }, { otazka: "Kdy se můžu vrátit?", odpoved: "Až bude doma bezpečno.", proc: "Záchranáři dají vědět. Dřív ne, ani pro zapomenuté věci." }],
  zpravy: [{ otazka: "Mám to pro jistotu poslat dál?", odpoved: "Ne.", proc: "Nejdřív ověřit, potom sdílet. Poplašná zpráva škodí i omylem." }, { otazka: "Sdílí to všichni. Je to pravda?", odpoved: "To nic nedokazuje.", proc: "Hledejte úřad nebo dvě redakce, které na sobě nezávisí." }, { otazka: "Mám radši vybrat peníze a nakoupit?", odpoved: "Kvůli neověřené zprávě ne.", proc: "Nejdřív zkontrolujte Český rozhlas, televizi nebo web úřadu." }],
  elektrina: [{ otazka: "Mám jet natankovat?", odpoved: "Nejspíš zbytečně.", proc: "Bez proudu na čerpacích stanicích většinou nenatankujete. Palivo šetřete.", zdroj: ZASOBY_72 }, { otazka: "Zkazí se mi jídlo v lednici?", odpoved: "Hned ne.", proc: "Neotvírejte ji. Zavřená lednice i mrazák drží chlad déle.", zdroj: BEZ_PROUDU }, { otazka: "Mám volat 112?", odpoved: "Jen když jde o život.", proc: "Třeba když na proudu závisí zdravotní přístroj. Poruchu hlaste dodavateli elektřiny.", zdroj: SUJB }],
  site: [{ otazka: "Mám běžet vybrat peníze?", odpoved: "Ne.", proc: "Bez sítě často nejede ani bankomat. Plaťte hotovostí, kterou máte." }, { otazka: "Mám to zkoušet pořád dokola?", odpoved: "Ne, pošlete SMS.", proc: "Projde dřív než hovor a nezabírá síť záchranářům." }, { otazka: "Je to útok?", odpoved: "To hned nejde poznat.", proc: "Počkejte na vyjádření operátora nebo úřadu v rádiu." }],
  povoden: [{ otazka: "Projedu zaplavenou silnicí?", odpoved: "Ne.", proc: "Hloubku ani proud neodhadnete. Otočte se.", zdroj: RADY_HZS }, { otazka: "Můžu pít vodu ze studny?", odpoved: "Ne.", proc: "Zaplavená studna se musí vyčistit a voda nechat rozebrat. Pijte balenou.", zdroj: { nazev: "SZÚ", url: "https://szu.gov.cz/wp-content/uploads/2024/09/07_povodne_2024_letak_postup_sanace_studni.pdf" } }, { otazka: "Mám zachraňovat auto a věci?", odpoved: "Ne, když už voda stoupá.", proc: "Odejděte, dokud to jde. Věci se dají nahradit." }],
  podvody: [{ otazka: "Volá číslo mojí banky. Je to ona?", odpoved: "Nejde to poznat.", proc: "Číslo se dá podvrhnout. Zavěste a zavolejte bance sami.", zdroj: SPOOFING }, { otazka: "Mám peníze převést na „bezpečný účet“?", odpoved: "Ne. Nikdy.", proc: "Banka ani policie to nechtějí. Kdo to chce, je podvodník.", zdroj: BANKER }, { otazka: "Peníze už odešly. Je pozdě?", odpoved: "Ještě ne.", proc: "Hned volejte banku, potom 158. Každá minuta se počítá." }],
};

/** Když událost zasáhne službu v Česku. Platí bez ohledu na rozsah, proto tu nejsou údaje o zásobách. */
const OTAZKY_SLUZEB: Readonly<Record<NonNullable<Incident["sluzby"]>[number], Otazka>> = {
  palivo: { otazka: "Mám jet natankovat do zásoby?", odpoved: "Ne.", proc: "Hasiči radí doplňovat průběžně. Prázdné pumpy udělá až to, že vyjedou všichni najednou.", zdroj: DIGITALNI },
  banky: { otazka: "Mám jít vybrat peníze?", odpoved: "Hned nemusíte.", proc: "Výpadek služeb neznamená, že o peníze přijdete. Hotovost se vyplatí mít doma předem.", zdroj: DIGITALNI },
  elektrina: { otazka: "Mám se bát, že nepůjde proud?", odpoved: "Připravte se, neděste se.", proc: "Stačí baterka, voda a nabitá powerbanka. Výpadek ohlásí dodavatel." },
  plyn: { otazka: "Mám přestat topit plynem?", odpoved: "Dokud jde, nemusíte.", proc: "Omezení ohlásí dodavatel. Když ucítíte plyn, volejte pohotovost 1239." },
  komunikace: { otazka: "Mám kvůli výpadku volat operátorovi?", odpoved: "Ne hned.", proc: "Nejdřív zkontrolujte jeho web nebo rádio. Do té doby pište SMS." },
  doprava: { otazka: "Mám zrušit cestu?", odpoved: "Ne, nejdřív ověřte spoj.", proc: "Rozhoduje dopravce. Stav najdete na jeho webu nebo na nádraží." },
  skoly: { otazka: "Mám nechat děti doma?", odpoved: "Jen když to řekne škola.", proc: "Škola rodičům pošle zprávu. Když nepřišla, platí běžný den." },
  urady: { otazka: "Propadne mi kvůli výpadku termín?", odpoved: "Zeptejte se úřadu.", proc: "Výpadek si vyfoťte a termín řešte hned, ne až po něm." },
};

export type ProOtazky = Pick<Incident, "kodZeme" | "kategorie" | "druh" | "stav" | "zavaznost" | "overeni" | "sluzby" | "zasazeneZeme" | "dopadNaCr" | "otazky" | "prubehVCesku">;
export const vCeskuDopadlo = (i: Pick<Incident, "kodZeme" | "zasazeneZeme" | "dopadNaCr">): boolean => i.kodZeme === "CZ" || Boolean(i.zasazeneZeme?.includes("CZ")) || i.dopadNaCr?.stav === "potvrzeny";

/**
 * Otázky k události. Ručně psané (`otazky` u záznamu) znají okolnosti a mají
 * přednost; ostatní záznamy dostanou odpověď samy, aby žádný nezůstal bez ní.
 */
export function otazkyUdalosti(i: ProOtazky): Otazka[] {
  if (i.otazky?.length) return i.otazky;
  const cr = vCeskuDopadlo(i);
  const ven: Otazka[] = cr ? (i.sluzby ?? []).map((s) => OTAZKY_SLUZEB[s]) : [];
  if (cr && !i.sluzby?.length && i.kategorie.includes("kyber")) ven.push({ otazka: "Mám si změnit heslo?", odpoved: "Jen u napadené služby.", proc: "Když ji používáte, ano. A taky všude, kde máte stejné heslo." });
  if (!cr) ven.push({ otazka: "Týká se to Česka?", odpoved: i.dopadNaCr?.stav === "mozny" ? "Možná." : "Přímo ne.", proc: i.dopadNaCr?.stav === "mozny" ? "Dopad je možný, potvrzený není." : "Dopad na Česko doložený nemáme." });
  const mamNeco = "Mám teď něco udělat?";
  if (i.druh === "opatreni" && cr) ven.push({ otazka: mamNeco, odpoved: "Zkontrolujte, co platí.", proc: "Jde o úřední opatření. Koho se týká, je v jeho přesném znění." });
  else if (cr && i.stav !== "uzavreno" && (!i.prubehVCesku || i.prubehVCesku.stav === "probiha") && zDeseti(i.zavaznost) >= 7) ven.push({ otazka: mamNeco, odpoved: "Pusťte si rádio nebo televizi.", proc: "Když bude potřeba něco udělat, řeknou to tam hasiči a policie." });
  else ven.push({ otazka: mamNeco, odpoved: "Podle toho, co víme, ne.", proc: i.overeni === "neovereno" ? "Úřad to zatím nepotvrdil. Počkejte na ověření." : "Nevíme o ničem, co byste kvůli tomu měli v Česku měnit." });
  return ven.slice(0, 3);
}
