/*
  Kdy smí u záznamu stát „doloženo“ (22. 12. 2026, copywriter a provozovatelka).

  „Doloženo zdroji“ nesmí stát u zprávy z jednoho média. Zpráva z jedné
  redakce může být na webu jako signál nebo „jen média“, ale ne jako doložená.
  Doloženo je jen to, co oznámil úřad (primární zdroj), nebo o čem píšou
  aspoň dvě nezávislé redakce. Dvě adresy téže redakce (zpravy.aktualne.cz
  a aktualne.cz) jsou jedna redakce.
*/

interface ZdrojProDoklad {
  url?: string;
  nazev?: string;
  typ?: string;
  primarni?: boolean;
}

/* Dvoupísmenné druhé úrovně, pod kterými se registruje (bbc.co.uk, abc.net.au). */
const DRUHA_UROVEN = new Set(["co", "com", "org", "net", "gov", "ac", "gv"]);

/**
 * Redakce podle adresy: registrovaná doména bez „www.“ a subdomén.
 * Odlehčený zdroj na úvodu nese místo odkazu „#doména“ (src/lib/odlehci.ts).
 */
export function redakceZdroje(z: ZdrojProDoklad): string | null {
  const url = z.url ?? "";
  let host = "";
  if (url.startsWith("#")) host = url.slice(1);
  else {
    try {
      host = new URL(url).hostname;
    } catch {
      host = "";
    }
  }
  host = host.toLowerCase().replace(/^www\./, "");
  if (!host) {
    /* Bez odkazu: redakce podle názvu před pomlčkou („iDNES.cz — titulek“). */
    const jmeno = (z.nazev ?? "").split(" — ")[0].trim().toLowerCase();
    return jmeno || null;
  }
  const casti = host.split(".");
  if (casti.length <= 2) return host;
  const druha = casti[casti.length - 2];
  return casti.slice(DRUHA_UROVEN.has(druha) ? -3 : -2).join(".");
}

/** Kolik různých redakcí záznam dokládá. */
export function pocetRedakci(zdroje: readonly ZdrojProDoklad[]): number {
  return new Set(zdroje.map(redakceZdroje).filter((r): r is string => Boolean(r))).size;
}

/** Úřední (primární) zdroj: orgán, který věc sám oznámil. */
export const maUredniZdroj = (zdroje: readonly ZdrojProDoklad[]) => zdroje.some((s) => s.primarni || s.typ === "primary");

/**
 * Smí záznam nést štítek „doloženo“? Jen ověřený záznam (ne „neověřeno
 * úředně“) s úředním zdrojem nebo aspoň dvěma nezávislými redakcemi.
 */
export function jeDolozeno(z: { overeni?: string; zdroje: readonly ZdrojProDoklad[] }): boolean {
  if (z.overeni === "neovereno") return false;
  return maUredniZdroj(z.zdroje) || pocetRedakci(z.zdroje) >= 2;
}
