import type { Metadata } from "next";
import { ObsahStranky } from "@/components/obsah-stranky";
import { HlavickaStranky } from "@/components/nadpisy";
import Link from "next/link";
import { DORUCOVANI, KANALY, KOMUNITA, METODIKA_REVIDOVANA, SBER_JAK_CASTO, UCTY_ZAPNUTE, WEB } from "@/config/web";
import { datumPraha } from "@/lib/cas";
import { pocty } from "@/lib/agregace";
import { incidenty, nepotvrzene } from "@/lib/data";

export const metadata: Metadata = {
  title: "O projektu",
  description: "Jak CzechPatrol vzniká, z čeho jsou data, co web nedělá a jak se dá zapojit.",
};

function Odstavec({ nadpis, children }: { nadpis: string; children: React.ReactNode }) {
  return (
    <section className="nalet border-t border-linka pt-10">
      <h2 className="titul-mensi">{nadpis}</h2>
      <div className="mt-4 space-y-3.5 text-vetsi leading-relaxed text-tlum">{children}</div>
    </section>
  );
}

export default function OProjektu() {
  const p = pocty(incidenty(), "všechny zveřejněné záznamy");
  const n = nepotvrzene().length;
  return (
    <div className="mx-auto max-w-[860px] px-5 py-12 sm:px-8 sm:py-16">
      <HlavickaStranky
        stitek="O projektu"
        nadpis="Jak přehled vzniká"
        uvod={<>{WEB.nazev} je nezávislý občanský přehled bezpečnostních událostí a úředních opatření, které se mohou dotknout lidí v Česku. Je bez inzerce. Není to úřední zdroj, varovný systém ani předpověď.</>}
      />
      <ObsahStranky />
      <div className="mt-16 space-y-12 sm:mt-20">
        <Odstavec nadpis="Není to stát">
          <p>Soukromý projekt. Nic vám nenařizuje. Když radí úřad, najdete u rady zdroj, ať si ji můžete ověřit.</p>
          <p>
            <Link href="/transparentnost/" className="odkaz">Nezávislost a transparentnost</Link>
            {" · "}
            <Link href="/soukromi/" className="odkaz">Soukromí</Link>
            {" · "}
            <Link href="/podminky/" className="odkaz">Podmínky</Link>
          </p>
        </Odstavec>
        <Odstavec nadpis="Co web dělá">
          <p>Sbírá veřejné informace o sabotážích, dronech, kybernetických útocích a reakcích států. Každý záznam má zdroj, datum události, datum zjištění, závažnost a jistotu.</p>
          <p>Dnes je zveřejněno {p.pripady} případů, {p.aktualizace} aktualizací, {p.opatreni} opatření a {p.reakce} prohlášení nebo reakcí. Záznamy bez dokladu ({n}) vedeme odděleně.</p>
        </Odstavec>
        <Odstavec nadpis="Co web nedělá">
          <p>Nepočítá pravděpodobnost války. Nic nezveřejňuje bez zdroje. Nezjišťuje vaši polohu.</p>
        </Odstavec>
        <Odstavec nadpis="Odkud jsou data">
          <p>Přednost má orgán, který věc sám vyšetřuje nebo provozuje, v kterékoli zemi; pak nezávislé potvrzení z druhé strany; redakce podle toho, jak dokládají, ne odkud jsou. Sociální sítě samy hodnocení nezvyšují. Všechny zdroje jsou na stránce <Link href="/zdroje/" className="odkaz">Zdroje</Link>, pravidla hodnocení v <Link href="/metodika/" className="odkaz">Metodice</Link> (revize {datumPraha(METODIKA_REVIDOVANA)}).</p>
          <p>Sběr běží {SBER_JAK_CASTO} a web se přestaví do několika minut po každé změně dat. Záznam se zveřejní sám jen tehdy, když ho potvrzují dva nezávislé zdroje a jeden z nich je úřední; válečně významné zprávy jen ze dvou médií vycházejí označené jako <strong>neověřené</strong> a do hodnocení se nepočítají. Ostatní čeká na kontrolu. Texty jsou shrnutí zdrojů psaná s pomocí AI, ne články. Celkové hodnocení se počítá automaticky podle pravidel v Metodice, nejvýš den stará data. Přebíráme fakta, ne znění, a odkazujeme na originál.</p>
        </Odstavec>
        <Odstavec nadpis="Nezávislost a peníze">
          <p>Projekt je ve zkušebním provozu a žádný odborník ani úřad ho zatím neposoudil. Bez inzerce a sponzorů. Základ je a zůstane zdarma. Podpořit provoz jde dobrovolně na stránce <Link href="/podporit/" className="odkaz">Podpořit</Link>.</p>
        </Odstavec>
        <Odstavec nadpis="Účet a odběr zpráv">
          <ul className="list-disc space-y-1 pl-5">
            <li>Účty, týdenní souhrn a upozornění: {UCTY_ZAPNUTE ? "běží" : "připravujeme"}.</li>
            {/*
              Tohle tvrzení bylo v rozporu se skutečností i s vlastním úvodem
              webu: telegramový kanál běží a nabízí se. Věta se teď skládá
              z konfigurace, aby se rozejít nemohla.
            */}
            <li>
              {DORUCOVANI.telegram.nazev}: {KANALY.telegram ? `běží, ${DORUCOVANI.telegram.kadence}` : "není spuštěný"}.
              {" "}Ostatní sítě (WhatsApp, Signal, Bluesky) spuštěné nejsou, proto se nenabízejí.
            </li>
          </ul>
        </Odstavec>
      </div>
    </div>
  );
}
