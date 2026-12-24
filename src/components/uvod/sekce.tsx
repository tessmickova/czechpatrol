import type { ReactNode } from "react";

/*
  Jediná mřížka úvodu (24. 12. 2026, provozovatelka: „rozložení a zarovnání je
  málo přehledné, graficky amatérské“). Každá část měla vlastní počet sloupců
  a stejně velký nadpis; oko nemělo čeho se chytit.

  Dvanáct sloupců: ve čtyřech vlevo nadpis, jedna věta a akce, v osmi vpravo
  obsah. Obě svislice drží od pokynů až po patičku. Na telefonu jde obojí pod
  sebe a akce až za obsah.
*/
export const MRIZKA = "lg:grid lg:grid-cols-12 lg:gap-x-8";
export const VLEVO = "min-w-0 lg:col-span-4";
export const VPRAVO = "min-w-0 lg:col-span-8";
export const NADPIS = "text-[30px] font-bold leading-[1.04] tracking-[-0.035em] text-inkoust [text-wrap:balance] sm:text-[38px]";

export function Sekce({ id, idNadpisu = `${id}-nadpis`, nadpis, veta, akce, children }: { id: string; idNadpisu?: string; nadpis: ReactNode; veta?: ReactNode; akce?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={idNadpisu} className={`scroll-mt-[92px] border-t border-linka pt-7 sm:pt-9 ${MRIZKA}`}>
      <div className={`${VLEVO} lg:pr-6`}>
        <h2 id={idNadpisu} className={NADPIS}>{nadpis}</h2>
        {veta && <p className="mt-3 max-w-[40ch] text-male leading-relaxed text-tlum [text-wrap:pretty]">{veta}</p>}
        {akce && <div className="mt-6 max-lg:hidden">{akce}</div>}
      </div>
      <div className={`${VPRAVO} max-lg:mt-6`}>{children}{akce && <div className="mt-6 lg:hidden">{akce}</div>}</div>
    </section>
  );
}
