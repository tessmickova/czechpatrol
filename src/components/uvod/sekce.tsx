import type { ReactNode } from "react";

/*
  Kostra úvodu od 24. 12. 2026: domovská obrazovka tabletu. Provozovatelka
  chtěla „větší piktogramy, uspořádané jako na tabletu, praktičtější
  a zajímavější rozložení“. Obsah stojí v dlaždicích (Dlazdice, styl `.app`),
  nadpis nad nimi, akce vpravo na jeho lince.
*/
export const NADPIS = "text-[23px] font-bold leading-[1.08] tracking-[-0.03em] text-inkoust sm:text-[27px]";

/** Nadpis části: vlevo název a nejvýš jedna věta, vpravo akce. */
export function Hlava({ id, nadpis, veta, akce }: { id: string; nadpis: ReactNode; veta?: ReactNode; akce?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 sm:mb-3.5">
      <div className="min-w-0">
        <h2 id={id} className={NADPIS}>{nadpis}</h2>
        {veta && <p className="mt-1 max-w-[80ch]! text-drobne leading-snug text-tlum">{veta}</p>}
      </div>
      {akce && <div className="max-sm:hidden">{akce}</div>}
    </div>
  );
}

export function Sekce({ id, idNadpisu = `${id}-nadpis`, nadpis, veta, akce, children }: { id: string; idNadpisu?: string; nadpis: ReactNode; veta?: ReactNode; akce?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={idNadpisu} className="min-w-0 scroll-mt-[92px]">
      <Hlava id={idNadpisu} nadpis={nadpis} veta={veta} akce={akce} />
      {children}
      {akce && <div className="mt-4 sm:hidden">{akce}</div>}
    </section>
  );
}
