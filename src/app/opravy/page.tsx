import type { Metadata } from "next";
import { HlavickaStranky } from "@/components/nadpisy";
import Link from "next/link";
import { datumPraha } from "@/lib/cas";
import { incident, opravy } from "@/lib/data";

export const metadata: Metadata = {
  title: "Opravy",
  description: "Co jsme napsali špatně, proč a co platí teď. Nic se neopravuje potichu.",
};

const DRUHY: Record<string, string> = {
  "oprava-dat": "oprava dat",
  "doplneni-zdroju": "doplnění zdrojů",
  metodika: "metodika",
  "oprava-textu": "oprava textu",
};

export default function Opravy() {
  const seznam = opravy();
  return (
    <div className="mx-auto max-w-[860px] px-5 py-12 sm:px-8 sm:py-16">
      <HlavickaStranky
        stitek="Opravy"
        nadpis="Co jsme napsali špatně"
        uvod="Co bylo špatně, proč a co platí teď."
      />
      {seznam.length ? (
        <ol className="mt-10 border-y border-linka2">
          {seznam.map((o) => {
            const i = incident(o.tykaSe);
            return (
              <li key={o.id} className="py-4">
                <div className="flex flex-wrap items-center gap-x-2 text-drobne text-tlum">
                  <span className="cislice">{datumPraha(o.datum)}</span>
                  <span aria-hidden>·</span>
                  <span className="font-semibold uppercase tracking-[0.05em]">{DRUHY[o.druh] ?? o.druh}</span>
                  {i && <><span aria-hidden>·</span><Link href={`/incident/${i.slug}/`} className="odkaz">{i.kratkyTitulek || i.titulek}</Link></>}
                  {!i && o.tykaSe === "pokyny" && <><span aria-hidden>·</span><Link href="/#co-delat" className="odkaz">Co dělat</Link></>}
                </div>
                <p className="mt-1.5 text-zaklad font-semibold text-inkoust">{o.co}</p>
                <details className="mt-1 text-zaklad leading-relaxed text-tlum"><summary className="inline-flex min-h-[32px] cursor-pointer items-center text-male underline decoration-linka underline-offset-4">Proč a co platí</summary>{o.proc}</details>
              </li>
            );
          })}
        </ol>
      ) : <p className="mt-3 text-zaklad text-tlum">Zatím žádná zveřejněná oprava.</p>}
      <p className="mt-8 text-male text-tlum">
        Našli jste chybu? <Link href="/zapojit-se/#napsat" className="odkaz">Napište nám ji</Link>. Stačí odkaz a jedna věta, jméno ani e-mail nechceme.
      </p>
    </div>
  );
}
