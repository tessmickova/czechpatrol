/*
  Text psaný česky? Stejné pravidlo jako nastroje/rozhlas.mjs (držet obě kopie shodné).

  3. 11. 2026: ve sloupci Signály z médií stály maďarské a slovenské titulky.
  Maďarština prošla přes á/é a člen „a“, slovenština přes ť/ň/ď, které má
  taky. Cizí znaky proto rozhodnou dřív než společná diakritika: slovenština
  (ľ ô ŕ ĺ), polština, němčina, maďarština (ő ű), francouzština a italština
  (à è ê ç). Mezi předložkami není „a“ — je to maďarský člen.
*/
export function jeCesky(text: string | null | undefined): boolean {
  const t = String(text ?? "");
  if (/[ľôŕĺłąęśźżäöüßőűàèêçùâî]/i.test(t)) return false;
  /*
    20. 11. 2026: slovenština bez ľ/ô („Tusk hovorí o možnej ruskej provokácii“)
    procházela jako čeština. Vyloučí ji typická slova (sa, pri, ako, ktorý…)
    a koncovky přídavných jmen -nej, -skej, -ckej, -ovej, které čeština nemá.
  */
  if (/(^|[^\p{L}])(sa|pri|pre|pred|vo|dve|troch|počas|ako|alebo|nie|ktor\p{L}*|ešte|tiež|bol|bola|boli|bolo|aj|ich|keď|nemec\p{L}*)(?=[^\p{L}]|$)/iu.test(t) || /(nej|skej|ckej|ovej)(?=[^\p{L}]|$)/iu.test(t)) return false;
  /*
    22. 12. 2026: „Po kybernetickom útoku na české ministerstvo nasadia armádu“
    a „Počet obetí výbuchov v továrni stúpol na 20“ stály na úvodu jako české.
    Prozradí je ú uprostřed slova (stúpol, zimnú; česky stoupl, zimní), koncovka
    -skom/-ckom, slova na -ácia/-ícia a obeť/obetí. Jen celá slova malými písmeny:
    NÚKIB, Bejrút a hlavně „kyberútok“ mají ú uprostřed taky a česky jsou.
  */
  const slovenske = (t.match(/(?<![\p{L}])\p{Ll}+(?![\p{L}])/gu) ?? []).some((w) => /[bcčdďfghklmnprřsštťv]ú/u.test(w) && !w.includes("kyberú"));
  if (slovenske || /(skom|ckom|ácia|ícia|úcia|výbuchov|útokov)(?=[^\p{L}]|$)/iu.test(t) || /(^|[^\p{L}])(obet[ieí]|francúz)/iu.test(t)) return false;
  if (/[ěřůňťď]/i.test(t)) return true;
  /*
    22. 12. 2026: „Policie evakuuje budovu ostravského soudu. Kdosi tam nahlásil
    bombu“ nemá háček ani předložku a na úvodu stála jako cizojazyčná. Stačí
    slovo, které slovenština píše jinak (polícia, niekto, podľa, sú, bol, ako).
  */
  if (/[áéíýúž]/i.test(t) && /(^|[^\p{L}])(policie|kdosi|kdo|podle|jsou|byl|byla|byly|bylo|kvůli|jako|jak)(?=[^\p{L}]|$)/iu.test(t)) return true;
  /* Hranice slova přes \p{L}, ne \b: to je jen ASCII a v „Átvizsgálták“ by našlo „k“ za á. */
  return /[áéíýúž]/i.test(t) && /(^|[^\p{L}])(v|ve|na|se|je|z|ze|o|k|do|po|za|pro|při|u)(?=[^\p{L}]|$)/iu.test(t);
}
