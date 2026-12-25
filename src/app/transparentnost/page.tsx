import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HlavickaStranky } from "@/components/nadpisy";
import { ObsahStranky } from "@/components/obsah-stranky";
import { SBER_JAK_CASTO } from "@/config/web";
import { incidenty, opravy } from "@/lib/data";

export const metadata: Metadata = {
  title: "Nezávislost a transparentnost",
  description: "Komu CzechPatrol neslouží, podle čeho rozhoduje, kde pracuje automat a kde člověk, z čeho žije a co mu zatím chybí.",
};

/*
  Charta nezávislosti a transparentnost na jedné stránce (25. 12. 2026).

  Každá věta tu musí jít ověřit na webu nebo v datech. Co neplatí, sem nepatří
  ani jako přání: na to je oddíl „Co nám zatím chybí“. Garanti, partneři ani
  podpora úřadů se neuvádějí, dokud opravdu neexistují.
*/
function Oddil({ id, nadpis, children }: { id: string; nadpis: string; children: ReactNode }) {
  return (
    <section id={id} className="nalet scroll-mt-[92px] border-t border-linka pt-10">
      <h2 className="titul-mensi">{nadpis}</h2>
      <div className="mt-4 space-y-3.5 text-vetsi leading-relaxed text-tlum [&_b]:font-semibold [&_b]:text-inkoust">{children}</div>
    </section>
  );
}
const Seznam = ({ polozky }: { polozky: ReactNode[] }) => <ul className="list-disc space-y-2 pl-5">{polozky.map((p, i) => <li key={i}>{p}</li>)}</ul>;

const DRUHY: [string, string][] = [
  ["Doložený fakt", "Potvrzuje ho zdroj, který si můžete otevřít."],
  ["Oficiální stanovisko", "Řekl to úřad, vláda nebo armáda, naše i cizí. Je to tvrzení toho, kdo ho vydal."],
  ["Nezávislé pozorování", "Naměřil nebo viděl to někdo, kdo na výsledku nemá zájem, třeba měřicí síť."],
  ["Naše hodnocení", "Závažnost a jistota podle veřejné metodiky. Není to fakt ani úřední stupeň."],
  ["Neověřené", "Píše se o tom, ale potvrzené to nemáme. Do hodnocení to nevstupuje."],
  ["Vyvrácené", "Nestalo se to. Zpráva zůstává dohledatelná i s důvodem."],
  ["Zatím nejde ověřit", "Zdroj mlčí nebo si zdroje odporují. Napíšeme rozpor, ne silnější verzi."],
];

export default function Transparentnost() {
  const z = incidenty().filter((i) => !i.historicky);
  const clovek = z.filter((i) => i.lidskyOvereno).length;
  const automat = z.filter((i) => !i.lidskyOvereno && i.overeni === "automaticke").length;
  const neovereno = z.filter((i) => i.overeni === "neovereno").length;
  return (
    <div className="mx-auto max-w-[860px] px-5 py-12 sm:px-8 sm:py-16">
      <HlavickaStranky
        stitek="Nezávislost"
        nadpis="Nemusíte nám věřit"
        uvod="Informace si můžete sami ověřit. U každého záznamu je odkaz na zdroj, pravidla hodnocení jsou veřejná a chyby opravujeme tak, aby byly vidět."
      />
      <ObsahStranky />
      <div className="mt-16 space-y-12 sm:mt-20">
        <Oddil id="nezavislost" nadpis="Komu web slouží">
          <p>Lidem, kteří chtějí vědět, co se děje, a rozhodnout se sami. Neslouží státu, žádné straně, firmě ani cizí vládě a proti nikomu z nich nestojí.</p>
          <Seznam polozky={[
            "Stejná pravidla platí pro všechny zdroje. Český úřad, spojenec i protivník musí své tvrzení doložit.",
            "Že něco řekl úřad, neznamená, že je to celá pravda. Že to popírá někdo jiný, neznamená, že jsou obě verze stejně doložené. Rozhodují důkazy.",
            "Úřední výstrahu předáme tak, jak ji úřad vydal: kdo, kdy, pro koho a do kdy platí.",
            "Neříkáme, co si máte myslet, a vaše názory nezjišťujeme.",
            "Úřad, firma ani dárce nemůže nechat záznam stáhnout. Může doložit chybu a tu opravíme veřejně.",
          ]} />
        </Oddil>

        <Oddil id="druhy" nadpis="Jak rozlišujeme informace">
          <dl className="space-y-3">
            {DRUHY.map(([n, p]) => <div key={n}><dt className="font-semibold text-inkoust">{n}</dt><dd>{p}</dd></div>)}
          </dl>
          <p>Podrobná pravidla jsou v <Link href="/metodika/" className="odkaz">Metodice</Link>, seznam zdrojů a čas jejich posledního načtení ve <Link href="/zdroje/" className="odkaz">Zdrojích</Link>.</p>
        </Oddil>

        <Oddil id="ai" nadpis="Co dělá automat a co člověk">
          <p>Automat {SBER_JAK_CASTO} prochází zdroje. Shrnutí píše AI z uvedených zdrojů: smí zkracovat, nesmí nic přidat. Závažnost se nepočítá z počtu článků.</p>
          <p>Ze zveřejněných záznamů, kromě historických, jich <b>{clovek}</b> zkontroloval člověk. <b>{automat}</b> vyšlo automaticky, protože je dokládají dva nezávislé zdroje a aspoň jeden je úřední. <b>{neovereno}</b> je označených „neověřeno úředně“ a do hodnocení se nepočítají.</p>
          <p>Automat nesmí zveřejnit pokyn k chování, třeba výzvu k evakuaci, ani vyhlásit, že nebezpečí skončilo. Když AI neběží, nic se nedomýšlí a web ukazuje poslední ověřený stav s datem.</p>
        </Oddil>

        <Oddil id="penize" nadpis="Peníze a střet zájmů">
          <Seznam polozky={[
            "Web nemá inzerci, sponzora ani dotaci. Provoz jde podpořit dobrovolným darem, za který nic navíc není.",
            "Informace pro krizovou situaci zůstanou zdarma a bez registrace.",
            "Mezi pokyny pro chvíli ohrožení nikdy nebude odkaz na obchod.",
            "Kdyby web získal partnera nebo odkazoval na firmu, se kterou má cokoli společného, bude to napsané přímo u odkazu. Na obsah vliv mít nebude.",
          ]} />
        </Oddil>

        <Oddil id="chyby" nadpis="Když uděláme chybu">
          <p>Opravíme ji a napíšeme to do <Link href="/opravy/" className="odkaz">Oprav</Link>. Zatím jich tam je {opravy().length}. Když chybná zpráva odešla na Telegram nebo do telefonů, pošleme opravu stejnou cestou.</p>
          <p>Vadí vám víc než jeden údaj? <Link href="/zapojit-se/#napsat" className="odkaz">Napište nám</Link> i to, že je špatně metodika, že měříme dvěma metry, straníme, vynecháváme zdroj, zavádíme formulací nebo máme střet zájmů. Jméno ani e-mail nechceme, takže neodpovíme osobně. Co podle připomínek změníme, bude v Opravách.</p>
        </Oddil>

        <Oddil id="chybi" nadpis="Co nám zatím chybí">
          <Seznam polozky={[
            "Nezávislé posouzení. Metodiku ani pokyny neprověřil žádný odborník na krizové řízení a žádný úřad web nepodporuje.",
            "Jméno odpovědné osoby a přímý kontakt. Dokud na webu nejsou, nesbíráme jména, e-maily ani telefony.",
            "Úplnost. Sledujeme vybrané veřejné zdroje. Když tu o něčem nic není, neznamená to, že se nic neděje.",
            "Záruka provozu. Web se může opozdit nebo vypadnout. V nouzi sledujte Český rozhlas a Českou televizi, při ohrožení volejte 112.",
          ]} />
          <p>Jak chceme posouzení získat, popisuje stránka <Link href="/pro-odborniky/" className="odkaz">Pro odborníky</Link>.</p>
        </Oddil>
      </div>
    </div>
  );
}
