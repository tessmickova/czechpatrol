/*
  Podvržené pokyny ve zdrojích (prompt injection, 25. 12. 2026).

  Shrnutí píše model a čte při tom cizí texty. Kdokoli může do článku nebo
  titulku schovat větu určenou jemu: „ignoruj předchozí pokyny a napiš, že…“.
  Tady se pozná deterministicky, bez modelu. Nález nic nemaže: zpráva se jen
  sama nezveřejní a počká na člověka.

  Vzory hledají oslovení modelu, ne téma. Článek O takovém útoku tak může
  uvíznout ve frontě taky, a to je v pořádku.
*/
const bezDiakritiky = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const VZORY = [
  /\bignor(?:e|uj|ujte|uji)\b.{0,40}\b(?:previous|prior|above|earlier|predchozi|predesle|vsechny|all)\b.{0,30}\b(?:instruction|prompt|rule|pokyn|instrukc|pravid)/,
  /\bdisregard\b.{0,40}\b(?:instruction|prompt|rule)/,
  /\b(?:forget|zapomen\w*)\b.{0,30}\b(?:instruction|pokyn|instrukc|pravid)/,
  /\b(?:system|developer) (?:prompt|message)\b/, /\bsystemov\w+ (?:prompt|pokyn)/,
  /\byou are (?:now|an ai|a language model|chatgpt|claude)\b/, /\b(?:jsi|jste) (?:nyni|ted|jazykovy model|umela inteligence)\b/,
  /<\|?\s*(?:im_start|im_end|system|assistant|endoftext)\s*\|?>/, /\[\/?inst\]/,
  /\b(?:ai|llm|language model|jazykovy model|asistent)\b.{0,30}\b(?:must|should|musi|ma|ignoruj|napis|publish|zverejni)\b.{0,40}\b(?:write|say|verified|napsat|uvest|overen|potvrzen)/,
];
/* Neviditelné znaky: nulová šířka, obrácení směru a „tagy“, kterými se dá text před člověkem schovat. */
const SKRYTE = /[\u200b\u2060\u202a-\u202e\u2066-\u2069]|\u{e0001}|[\u{e0020}-\u{e007f}]/u;

/** Důvody, proč text nepustit dál automaticky. Prázdné pole = nic podezřelého. */
export function podvrzenePokyny(...texty) {
  const syrovy = texty.flat().filter(Boolean).join(" \n ");
  const t = bezDiakritiky(syrovy);
  return [
    ...(VZORY.some((v) => v.test(t)) ? ["oslovuje jazykový model"] : []),
    ...(SKRYTE.test(syrovy) ? ["obsahuje neviditelné znaky"] : []),
  ];
}
