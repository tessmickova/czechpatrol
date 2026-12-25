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
        uvod={<>Každá oprava zveřejněného údaje je tady: co bylo špatně, proč a co platí teď. U jednotlivých událostí najdete totéž v části Historie.</>}
      />
      <h2 className="titul-mensi mt-16 sm:mt-20">Jak opravy děláme</h2>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-zaklad leading-relaxed text-tlum">
        <li>Chybu ověříme proti zdroji. Podnět od čtenáře sám o sobě opravou není.</li>
        <li>Opravený záznam dostane novou položku v historii, původní znění zůstává dohledatelné v repozitáři.</li>
        <li>Oprava, která mění počty nebo hodnocení, se zapíše i sem, s datem zveřejnění.</li>
        <li>Když chybná zpráva odešla na Telegram nebo do telefonů, oprava jde stejnou cestou.</li>
        <li>Změna metodiky je verzovaná. Starší hodnocení se nepřepisují zpětně; mění se jen názvy, pokud to metodika říká.</li>
      </ol>
      <h2 className="titul-mensi mt-14">Seznam oprav</h2>
      {seznam.length ? (
        <ol className="mt-3 border-y border-linka2">
          {seznam.map((o) => {
            const i = incident(o.tykaSe);
            return (
              <li key={o.id} className="py-4">
                <div className="flex flex-wrap items-center gap-x-2 text-drobne text-tlum">
                  <span className="cislice">{datumPraha(o.datum)}</span>
                  <span aria-hidden>·</span>
                  <span className="font-semibold uppercase tracking-[0.05em]">{DRUHY[o.druh] ?? o.druh}</span>
                  {i && <><span aria-hidden>·</span><Link href={`/incident/${i.slug}/`} className="odkaz">{i.kratkyTitulek || i.titulek}</Link></>}
                  {!i && o.tykaSe === "metodika" && <><span aria-hidden>·</span><Link href="/metodika/" className="odkaz">metodika</Link></>}
                  {!i && o.tykaSe === "pokyny" && <><span aria-hidden>·</span><Link href="/#co-delat" className="odkaz">Co dělat</Link></>}
                </div>
                <p className="mt-1.5 text-zaklad font-semibold text-inkoust">{o.co}</p>
                <p className="mt-1 text-zaklad leading-relaxed text-tlum">{o.proc}</p>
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
