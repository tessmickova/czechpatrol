import type { Otazka } from "@/lib/otazky";

/** Otázka malým, odpověď velkým: kdo přečte jen tučné slovo, ví, co má dělat. */
export function Otazky({ otazky, trida = "" }: { otazky: readonly Otazka[]; trida?: string }) {
  return (
    <dl className={trida}>
      {otazky.map((o) => (
        <div key={o.otazka}>
          <dt className="text-male font-semibold leading-snug text-tlum">{o.otazka}</dt>
          <dd className="mt-1.5 text-[21px] font-bold leading-[1.15] tracking-[-0.025em] text-inkoust">{o.odpoved}</dd>
          <dd className="mt-1.5 text-male leading-relaxed text-inkoust">{o.proc}{o.zdroj && <> <a href={o.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz whitespace-nowrap text-drobne text-tlum">{o.zdroj.nazev} ↗</a></>}</dd>
        </div>
      ))}
    </dl>
  );
}
