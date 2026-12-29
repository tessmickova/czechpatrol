import { posledniVyresena, pretrvavajici, stavFront, vOkneFront, type StavFronty, type UdalostFronty } from "./fronty";
import { pocasiNaTabuli, type PocasiNaTabuli } from "./pocasi";
import type { PrehledSluzeb } from "./sluzby-uvodu";
import type { UredniPrehled } from "./uredni";
import { verdikt, type Verdikt } from "./verdikt";
import type { VystrahyUvodu } from "./vystrahy";

/*
  Všechno, co tabule tvrdí, spočítané na jednom místě (23. 12. 2026): verdikt,
  dlaždice i mapa vycházejí ze stejných čísel a nemůžou si odporovat.
*/
export interface StavTabule {
  fronty: StavFronty[];
  pocasi: PocasiNaTabuli;
  /** Ověřených případů je málo na to, aby prázdno znamenalo klid. */
  malo: boolean;
  verdikt: Verdikt;
}

export function stavTabule({ udalosti, vystrahy, kraj, uredni, sluzby, nestanoveno, stare, ted }: {
  udalosti: readonly UdalostFronty[];
  vystrahy: VystrahyUvodu;
  /** Jméno zvoleného kraje; bez volby null. */
  kraj: string | null;
  uredni: Pick<UredniPrehled, "plati">;
  sluzby: Pick<PrehledSluzeb, "hlasene">;
  nestanoveno: boolean;
  stare: boolean;
  ted: number;
}): StavTabule {
  const fronty = stavFront(udalosti, ted);
  const pocasi = pocasiNaTabuli(vystrahy, kraj);
  const malo = nestanoveno || !udalosti.some((u) => vOkneFront(u.kdy, ted));
  return {
    fronty, pocasi, malo,
    verdikt: verdikt({ trvajici: pretrvavajici(udalosti, ted), vyresena: posledniVyresena(udalosti, ted), fronty, pocasi, stare, malo, plati: uredni.plati, narusene: sluzby.hlasene.filter((p) => p.ton === "vazne").map((p) => p.veVete) }),
  };
}
