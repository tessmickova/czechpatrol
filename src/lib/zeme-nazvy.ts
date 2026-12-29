/*
  Názvy zemí a míst pro prohlížeč (23. 12. 2026): lehká tabulka bez dat webu.
  Jména se píšou tak, jak je čtenář zná z mapy; vlajky, které máme jako
  obrázek (public/vlajky.svg, nastroje/vlajky.mjs), jsou vyjmenované zvlášť.
*/
export const NAZVY_ZEMI: Record<string, string> = {
  CZ: "Česko", PL: "Polsko", SK: "Slovensko", DE: "Německo", AT: "Rakousko", HU: "Maďarsko", RO: "Rumunsko", BG: "Bulharsko", UA: "Ukrajina", RU: "Rusko", BY: "Bělorusko",
  LT: "Litva", LV: "Lotyšsko", EE: "Estonsko", FI: "Finsko", SE: "Švédsko", NO: "Norsko", DK: "Dánsko", NL: "Nizozemsko", BE: "Belgie", LU: "Lucembursko", FR: "Francie", CH: "Švýcarsko",
  IT: "Itálie", ES: "Španělsko", PT: "Portugalsko", GB: "Británie", IE: "Irsko", IS: "Island", SI: "Slovinsko", HR: "Chorvatsko", BA: "Bosna", RS: "Srbsko", ME: "Černá Hora", XK: "Kosovo", AL: "Albánie", MK: "Severní Makedonie",
  GR: "Řecko", TR: "Turecko", MD: "Moldavsko", GE: "Gruzie", AM: "Arménie", AZ: "Ázerbájdžán", CY: "Kypr", MT: "Malta", LI: "Lichtenštejnsko", MC: "Monako", SM: "San Marino", VA: "Vatikán",
  US: "USA", CU: "Kuba", SA: "Saúdská Arábie", IL: "Izrael", IR: "Írán", CN: "Čína", JP: "Japonsko", KZ: "Kazachstán",
  KGD: "Kaliningrad", XZ: "mezinárodní vody", XB: "Baltské moře", XC: "Černé moře", XN: "Severní moře", EU: "Evropa",
};
export const nazevZeme = (kod: string): string => NAZVY_ZEMI[kod.toUpperCase()] ?? kod;

/** Kaliningradská oblast je Rusko: na mapě má vlastní značku, vlajku má ruskou. */
export const vlajkaMista = (kod: string): string => (kod === "KGD" ? "RU" : kod);

export const VLAJKY_ZEMI: ReadonlySet<string> = new Set("AL AM AT AZ BA BE BG BY CH CN CY CZ DE DK EE ES FI FR GB GE GR HR HU IE IL IR IS IT JP KZ LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SA SE SI SK SM TR UA US VA XK".split(" "));
