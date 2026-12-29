import type { Metadata } from "next";
import Link from "next/link";
import { ObsahStranky } from "@/components/obsah-stranky";
import { HlavickaStranky, Obsah } from "@/components/hlavicka";
import { Karta, OdznakTypu, Sekce } from "@/components/zaklad";
import { METODIKA_REVIDOVANA, METODIKA_VERZE, SBER_JAK_CASTO } from "@/config/web";
import { datum } from "@/lib/format";
import { PASMA, UROVNE } from "@/lib/skala";
import type { Uroven } from "@/lib/typy";
import { ARCHIV_PO_DNECH, LHUTA_OVERENI_DNI, STAVY_CYKLU } from "@/lib/zivotni-cyklus";

export const metadata: Metadata = {
  title: "Metodika",
  description: "Co započítáváme jako nový bezpečnostní signál, co ne, jak fungují stupnice závažnosti a jistoty a jaké redakční zásady dodržujeme.",
};

const ZAPOCITAVAME = [
  "fyzické sabotáže a pokusy o ně",
  "incidenty proti kritické infrastruktuře",
  "relevantní kybernetické incidenty s dopadem na provoz",
  "významné doložené zpravodajské informace",
  "nové oficiální státní atribuce",
  "zatčení operativců",
  "zásadní vyšetřovací průlomy",
  "změny vojenské pohotovosti",
  "nezvyklé přesuny sil",
  "relevantní pohraniční opatření",
  "právní změny s bezpečnostním dopadem",
  "aktivaci článku 4 nebo 5",
  "evakuace personálu",
  "změny v oblasti mobilizace",
];

const NEZAPOCITAVAME = [
  "prohlášení, sliby a plány politiků",
  "jednání vlády o cenách, rozpočtu nebo důchodech",
  "další článek o téže věci",
  "komentář bez nového faktu",
  "repost a přejatou zprávu",
  "starou událost publikovanou znovu",
  "běžný incident, jakých bývá dlouhodobě stejně",
];

const ZMENA_VZORCE = [
  "vyšší četnost incidentů",
  "zasažení více států",
  "hlubší průnik",
  "použití zbraní",
  "vzniklé škody",
  "oběti",
  "prokazatelně úmyslné cílení",
  "oficiální atribuce",
  "změna reakce NATO",
];

const ZAKAZANE = [
  "Hranice se brzy zavřou",
  "Válka je za dveřmi",
  "Putin zaútočí",
  "Utíkejte z Česka",
  "Mobilizace přichází",
  "Evropa jde do války",
];

const PREFEROVANE = [
  "Co by muselo nastat, aby mohlo dojít k omezení hranic",
  "Nový incident zvyšuje hybridní tlak; přímé vojenské riziko zůstává nízké",
  "Mobilizace v ČR nebyla vyhlášena",
  "Vyšetřovatelé zatím nepotvrdili státní původ",
  "Tento vývoj sledujeme jako možný eskalační signál",
];

/* Kódy, které vidí jen výpočet, a věta zástupce stupně (metodika v3). */
const STUPNE_TABULKY: { u: Uroven; kody: string }[] = [
  { u: "G2", kody: "G1–G3 (1–3)" },
  { u: "Y2", kody: "Y1–Y3, YO (4–6)" },
  { u: "O1", kody: "O1–O3 (7–8)" },
  { u: "R1", kody: "R1–R3 (9–10)" },
];

function Seznam({ polozky, znak, barva }: { polozky: string[]; znak: string; barva: string }) {
  return (
    <ul className="space-y-2">
      {polozky.map((p) => (
        <li key={p} className="flex gap-2.5 text-male leading-relaxed text-tlum">
          <span aria-hidden className={`mt-[1px] shrink-0 ${barva}`}>{znak}</span>
          {p}
        </li>
      ))}
    </ul>
  );
}

export default function Metodika() {
  return (
    <>
      <HlavickaStranky
        ikona="kniha"
        stitek="Metodika"
        nadpis="Podle čeho web hodnotí"
        popis="Pravidla jsou veřejná, aby šlo každé hodnocení přepočítat a zpochybnit. Nezávislý odborník je zatím neposoudil."
        doplnek={
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="stitek-tmavy rounded-[18px] border border-linka px-2 py-1 text-tlum">
              Verze {METODIKA_VERZE}
            </span>
            <span className="text-drobne text-tlum2">
              Revidováno {datum(METODIKA_REVIDOVANA)} · verze 3 zavádí jednu stupnici o čtyřech stupních, průběh události a přednost toho, co ještě trvá
            </span>
          </div>
        }
      />
      <ObsahStranky />

      <Sekce nadpis="Co započítáváme jako nový signál" prvni>
        <div className="grid gap-5 lg:grid-cols-2">
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-4 text-zaklad">Započítáváme</h3>
            <Seznam polozky={ZAPOCITAVAME} znak="+" barva="text-[#7fdcac]" />
          </Karta>
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-4 text-zaklad">Nezapočítáváme jako nový incident</h3>
            <Seznam polozky={NEZAPOCITAVAME} znak="−" barva="text-tlum2" />
            <p className="mt-5 pt-4 text-male leading-relaxed text-tlum">
              Nejsme zpravodajský web. Zapisujeme skutky a úřední rozhodnutí — ne sliby a plány. Prohlášení vedeme zvlášť jako reakci, a jen když se váže ke konkrétnímu skutku.
            </p>
            <p className="mt-3 text-drobne leading-relaxed text-tlum2">
              Nové úřední zjištění ke staršímu případu signál být může. Rozhoduje nový fakt, ne nový článek.
            </p>
          </Karta>
        </div>
      </Sekce>

      <Sekce
        nadpis="Co je běžné a co je změna"
        popis="Bez srovnání s běžným stavem by každá jednotlivá událost vypadala jako zhoršení."
      >
        <Karta className="mb-5 p-5 sm:p-6">
          <h3 className="podnadpis mb-2 text-zaklad">Jak vzniká celkové hodnocení</h3>
          <p className="max-w-[46rem] text-male leading-relaxed text-tlum">
            Počítá ho automat při každém sběru, nejvýš den staré. Bere ověřené případy za 14 dní a vezme jejich střední závažnost; případy mimo Česko o stupeň níž. Neověřené zprávy nevstupují. Trend porovnává poslední týden s předchozím.
          </p>
          <p className="mt-2 max-w-[46rem] text-male leading-relaxed text-tlum">
            Výjimkou je <b className="font-semibold text-inkoust">mimořádný signál</b>, který vyhodnotíme sami — například výrok, jaký v minulosti předcházel vojenským krokům. Zvedne hodnocení nejvýš o jeden stupeň a nejvýš na 14 dní. U hodnocení je pak vždy vidět, proč, a jaká by úroveň byla bez něj.
          </p>
        </Karta>
        <Karta className="p-5 sm:p-6">
          <p className="mb-5 max-w-[46rem] text-male leading-relaxed text-tlum">
            Některé jevy mají dlouhodobě nenulové pozadí. Například běžné jednotlivé
            průniky do vzdušného prostoru se dějí opakovaně a samy o sobě hodnocení
            nezvyšují. Zvyšuje ho až <b className="font-semibold text-inkoust">změna vzorce</b>:
          </p>
          <ul className="flex flex-wrap gap-2">
            {ZMENA_VZORCE.map((z) => (
              <li
                key={z}
                className="rounded-[18px] border border-linka bg-papir px-2.5 py-1.5 text-drobne text-tlum"
              >
                {z}
              </li>
            ))}
          </ul>
        </Karta>
      </Sekce>

      {/*
        Oblasti a mapa (22.–23. 12. 2026; v kódu „fronty“): úvod ukazuje stav obrázkem, tady je
        přesně, z čeho vzniká. Pravidla jsou v src/lib/uvod/fronty.ts
        a verdikt.ts.
      */}
      <Sekce
        id="fronty"
        nadpis="Mapa a oblasti na úvodu"
        popis="Co znamená nadpis tabule, stupnice, barva země a filtr oblastí. Je to měření z doložených událostí, ne předpověď, varování ani úřední stupeň ohrožení."
      >
        <div className="grid gap-5 lg:grid-cols-3">
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-3 text-zaklad">Nadpis a stupnice</h3>
            <ul className="space-y-2 text-male leading-relaxed text-tlum">
              <li>Nadpis říká, co je v Česku za posledních 14 dní <b className="font-semibold text-inkoust">nejvážnější</b>, kdy se to stalo a jak to je teď. Přednost má vyhlášené opatření, hlášené narušení služby a vysoká výstraha ČHMÚ.</li>
              <li>Stupnice je na celém webu i v Telegramu jedna a má čtyři stupně: nízká, střední, vysoká a vážná.</li>
              <li>Když za 14 dní nejsou alespoň dva ověřené případy, úroveň nestanovujeme. Neznamená to klid ani ohrožení.</li>
              <li>Počasí má vlastní stupnici: barvy výstrah ČHMÚ. S naší závažností se nesčítá.</li>
            </ul>
          </Karta>
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-3 text-zaklad">Oblasti</h3>
            <ul className="space-y-2 text-male leading-relaxed text-tlum">
              <li>Závažnost oblasti určuje <b className="font-semibold text-inkoust">nejvážnější doložená událost</b> za 14 dní. Počet událostí ji nezvyšuje.</li>
              <li>Česko a Evropu hodnotíme zvlášť. Do Česka se počítá, co se tu stalo, i útok jinde, který na Česko doloženě dopadl.</li>
              <li>Oblast určuje, co se stalo: dron nad přístavem je dron, i když jde o hranici NATO. Mezi Výbuchy a sabotáže patří i výbuch nebo požár, jehož příčina se teprve vyšetřuje. Kyberútok na rafinerii je kyberútok i zásah do energie.</li>
              <li>„Bez události“ znamená, že za 14 dní nemáme doloženou událost. Neznamená to, že se nic nestalo.</li>
            </ul>
          </Karta>
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-3 text-zaklad">Mapa a události</h3>
            <ul className="space-y-2 text-male leading-relaxed text-tlum">
              <li>Vybarvená je země, kde se událost stala, a země, na kterou doloženě dopadla. Barva ukazuje nejvyšší závažnost, ikona oblast a vlajka zemi.</li>
              <li>Ukazujeme celé země, jen ruskou Kaliningradskou oblast zvlášť. Nikdy přesná místa, polohy ani pohyby jednotek.</li>
              <li>Události řadíme podle důležitosti, nejdřív Česko a potom zahraničí. Neověřená zpráva má čárkovaný kroužek, na mapě není a do hodnocení se nezapočítává.</li>
              <li>Komu se útok připisuje, kdo to říká a co na to druhá strana, je v záznamu události. Na úvodu to neuvádíme.</li>
              <li>Obrysy zemí jsou z volného díla Natural Earth. Hranice kreslíme podle postoje Česka a OSN, Krym tedy jako součást Ukrajiny.</li>
            </ul>
          </Karta>
        </div>
      </Sekce>

      {/*
        Situace teď (4. 11. 2026, provozovatelka): tři ukazatele a přesně to,
        z čeho se počítají. Na úvodu od 22. 12. 2026 nejsou: střední hodnota
        vedle nejvážnější události čtenáře mátla. V datech a na Vývoji zůstávají.
      */}
      <Sekce
        id="situace-ted"
        nadpis="Celková úroveň a další ukazatele"
        popis="Celková úroveň se počítá jen z ověřených případů za 14 dní. Další dva ukazatele stojí zvlášť a do ní nevstupují. Vývoj úrovně je na stránce Vývoj."
      >
        <div className="grid gap-5 lg:grid-cols-3">
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-3 text-zaklad">Evropa · dnes</h3>
            <ul className="space-y-2 text-male leading-relaxed text-tlum">
              <li>Vstupují zveřejněné případy a nová zjištění k nim: lidsky ověřené, nebo doložené dvěma zdroji včetně úředního.</li>
              <li>Okno 14 dní podle data zjištění. Úroveň je střední závažnost těch případů; případ mimo Česko se počítá o stupeň níž.</li>
              <li>Jediná událost úroveň nezvedne; při dvou případech rozhoduje ten mírnější. Méně než dva případy v okně: <b className="font-semibold text-inkoust">Nestanoveno</b>, ne „Nízká“.</li>
              <li>Mimořádný signál redakce zvedne úroveň nejvýš o stupeň a nejvýš na 14 dní; u hodnocení je vždy vidět proč a jaká by byla bez něj.</li>
              <li>Trend: součet závažnosti za posledních 7 dní proti týdnu předtím (nahoru od +25 % a +3 body, dolů od −20 % a −3). Nepočítá se, když sběr den neběžel.</li>
            </ul>
          </Karta>
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-3 text-zaklad">Česko · 90 dní</h3>
            <ul className="space-y-2 text-male leading-relaxed text-tlum">
              <li>Nejvyšší závažnost ze dvou množin za 90 dní: ověřené případy v Česku a operace proti občanům (manipulační kampaně se zasažením Česka).</li>
              <li>Bez záznamu = ani jeden případ a ani jedna operace v okně. Není to „bezpečno“, je to „nic doloženého“.</li>
              <li>V nápovědě je u každé operace téma a která média zasáhla — tam míří ostražitost, ne na celý svět.</li>
              <li>Vedle stojí nejvyšší úroveň od roku 2014 pro srovnání.</li>
            </ul>
          </Karta>
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-3 text-zaklad">Běžný život · teď</h3>
            <ul className="space-y-2 text-male leading-relaxed text-tlum">
              <li>Mimořádná opatření státu: nouzový stav, mobilizace, omezení pohybu a podobně, podle úředních zdrojů s datem ověření.</li>
              <li>Provoz služeb: doprava, energie, platby, spojení — narušeno, sledujeme, bez omezení.</li>
              <li>Pořadí: platí opatření → narušeno → sledujeme → bez omezení. Když zdroj chybí, ukazatel to říká („nic nenalezeno“, ne „klid“).</li>
              <li>Zprávy z médií sem nevstupují vůbec.</li>
            </ul>
          </Karta>
        </div>
        <Karta className="mt-5 p-5 sm:p-6">
          <h3 className="podnadpis mb-3 text-zaklad">Co do ukazatelů nevstupuje</h3>
          <p className="max-w-[46rem] text-male leading-relaxed text-tlum">
            Neověřené zprávy z médií (ani naléhavé), zprávy z jediného média, reakce a prohlášení bez skutku, údery uvnitř Ukrajiny a Ruska bez doloženého následku pro sledované země, příspěvky ze sociálních sítí, historické záznamy. Kolující tvrzení, která ověřujeme, mají vlastní box „Právě ověřujeme“ a do úrovně nevstupují, dokud nejsou doložená.
          </p>
        </Karta>
      </Sekce>

      <Sekce
        nadpis="Stupnice závažnosti"
        popis="Čtyři stupně, všude stejné. Závažnost říká, jak velký byl následek události. Neříká, jestli ještě trvá ani jestli se týká vás."
      >
        <Karta className="overflow-hidden">
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabulka závažnosti">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-linka">
                  {["Stupeň", "Vnitřní kódy", "Znamená", "Neznamená"].map((h) => (
                    <th key={h} className="stitek px-4 py-3 font-medium first:pl-5 last:pr-5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {STUPNE_TABULKY.map(({ u, kody }) => {
                  const d = UROVNE[u];
                  const t = PASMA[d.pasmo];
                  return (
                    <tr key={u} className="border-b border-linka2 last:border-0">
                      <td className="whitespace-nowrap px-4 py-3.5 pl-5">
                        <span className={`inline-flex items-center gap-2 text-drobne font-semibold ${t.text}`}>
                          <span aria-hidden className={`h-[7px] w-[7px] rounded-[2px] ${t.pruh}`} />
                          {d.nazev}
                        </span>
                      </td>
                      <td className="cislice whitespace-nowrap px-4 py-3.5 text-drobne text-tlum">{kody}</td>
                      <td className="px-4 py-3.5 text-drobne leading-relaxed text-tlum">{d.znamena}</td>
                      <td className="px-4 py-3.5 pr-5 text-drobne leading-relaxed text-tlum2">
                        {d.neznamena === "—" ? "" : d.neznamena}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="border-t border-linka px-5 py-3.5 text-mikro leading-relaxed text-tlum2">
            Výpočet uvnitř rozlišuje třináct kódů a čísla 1 až 10, aby šly události řadit a porovnávat. Čtenářům je neukazujeme, tady jsou jen kvůli kontrole. Není to pravděpodobnost ani úřední stupeň ohrožení. Procenta neuvádíme: „riziko války 63 %“ by předstíralo model, který nemáme.
          </p>
        </Karta>
      </Sekce>

      <Sekce
        id="prubeh"
        nadpis="Průběh události"
        popis="Jestli něco ještě trvá, je jiná otázka než jak vážné to bylo. Vyřešená událost proto není hlavní zprávou dne, ať byla jakkoli závažná."
      >
        <Karta className="p-5 sm:p-6">
          <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {Object.values(STAVY_CYKLU).map((x) => (
              <div key={x.nazev}>
                <dt className="text-male font-semibold text-inkoust">{x.nazev}</dt>
                <dd className="mt-0.5 text-male leading-relaxed text-tlum">{x.popis}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-[46rem] border-t border-linka pt-4 text-male leading-relaxed text-tlum">
            Že něco trvá, zapisuje člověk podle zdroje a s datem. Když to {LHUTA_OVERENI_DNI} dní nikdo znovu neověří, přestaneme to tvrdit. Po {ARCHIV_PO_DNECH} dnech bez novinky jde událost do archivu. U záznamu rozlišujeme, kdy se událost stala, kdy se na ni přišlo, kdy jsme ho naposledy změnili a kdy jsme ověřili dopady. Další článek o téže věci novou událost nezakládá.
          </p>
        </Karta>
      </Sekce>

      <Sekce
        nadpis="Původce se určuje stejně pro všechny"
        popis="Rusko, Ukrajina, jiný stát, domácí pachatel, neznámý. Rozhoduje závěr vyšetřování dotčeného státu, ne typ prostředku a ne to, na čí straně kdo stojí."
      >
        <Karta className="p-5 sm:p-6">
          <div className="max-w-[46rem] space-y-3 text-male leading-relaxed text-tlum">
            <p>
              U každého incidentu rozlišujeme tři různé věci, které se v médiích běžně slévají do jedné věty:
            </p>
            <ol className="list-decimal space-y-2 pl-5">
              <li><b className="font-semibold text-inkoust">Prostředek</b> — čí výroby nebo typu je dron, střela či nástroj. To je fakt o věci, ne o viníkovi: dron ruského typu mohl vyslat kdokoli, kdo ho má, a dron ukrajinského typu mohla přesměrovat protivzdušná obrana, rušení nebo porucha.</li>
              <li><b className="font-semibold text-inkoust">Odesílatel</b> — kdo prostředek vyslal nebo čin provedl. Určuje ho vyšetřování dotčeného státu, mezinárodní organizace nebo přihlášení pachatele. Dokud takový závěr není, je původce „nepotvrzený“ a u záznamu stojí, kdo co tvrdí a o co se to opírá (typ prostředku, směr letu, radarová stopa).</li>
              <li><b className="font-semibold text-inkoust">Úmysl</b> — záměr, omyl, nebo zbloudilý prostředek. Odpovědnost za následek nese odesílatel i bez úmyslu, ale úmysl se zapisuje zvlášť a jen podle vyšetřování.</li>
            </ol>
            <p>
              Příklady: dron ukrajinského typu, který spadne v Lotyšsku, má prostředek „ukrajinský“, původce „nepotvrzený“, dokud lotyšské úřady neřeknou, kdo ho vyslal a proč se odchýlil. Střela ruského typu v Polsku má původce Rusko až po závěru polských úřadů nebo NATO, do té doby stojí u záznamu „ruského typu, původce se vyšetřuje“. Útok na ropovod, který zastaví dodávky do Maďarska, je záznam kvůli následku pro sledovanou zemi; původce se i tady zapíše až podle vyšetřování nebo přihlášení.
            </p>
            <p>
              „Potvrzeno“ = úřední závěr státu, mezinárodní organizace nebo přihlášení původce. Odhad podle typu prostředku je vždy „nepotvrzeno“. Když stát původ neuvede, je původce „neznámý“. Stejný metr platí pro Rusko, Ukrajinu i kohokoli dalšího.
            </p>
          </div>
        </Karta>
      </Sekce>

      <Sekce
        nadpis="Závažnost a jistota jsou dvě různé věci"
        popis="Nejčastější zdroj zkreslení. Proto je nikdy neslučujeme."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Karta className="p-5 sm:p-6">
            <div className="stitek mb-3">Závažnost</div>
            <p className="text-male leading-relaxed text-tlum">
              Jak vážný je dopad, pokud se věc potvrdí. Odpovídá na otázku „jak moc by to
              vadilo“.
            </p>
          </Karta>
          <Karta className="p-5 sm:p-6">
            <div className="stitek mb-3">Jistota</div>
            <p className="text-male leading-relaxed text-tlum">
              Jak dobře je věc doložená — jak moc jí věřit. Věc může být závažná a špatně doložená, nebo doložená a málo závažná.
            </p>
          </Karta>
        </div>
      </Sekce>

      <Sekce
        nadpis="Redakční zásady"
        popis="Formulace, které web nepoužívá, a formulace, kterým dává přednost."
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-4 text-zaklad">Nepoužíváme</h3>
            <ul className="space-y-2.5">
              {ZAKAZANE.map((z) => (
                <li key={z} className="flex gap-2.5 text-male leading-relaxed text-tlum2 line-through decoration-tlum2/40">
                  <span aria-hidden className="mt-[1px] shrink-0 no-underline">✕</span>
                  {z}
                </li>
              ))}
            </ul>
            <p className="mt-5 pt-4 text-drobne leading-relaxed text-tlum2">
              Budoucí scénář se nikdy nepíše jako jistota.
            </p>
          </Karta>
          <Karta className="p-5 sm:p-6">
            <h3 className="podnadpis mb-4 text-zaklad">Dáváme přednost</h3>
            <Seznam polozky={PREFEROVANE} znak="✓" barva="text-[#7fdcac]" />
          </Karta>
        </div>
        {/* Pravidla č. 0.5 a 0.6 v CLAUDE.md, veřejně a stručně (24. 9. 2026). */}
        <Karta className="mt-5 p-5 sm:p-6">
          <h3 className="podnadpis mb-4 text-zaklad">Jak přebíráme zprávy</h3>
          <Seznam
            polozky={[
              "Shromažďujeme zdroje, zasazujeme je do kontextu a upozorňujeme na kritické události. Držíme se novinářské etiky.",
              "Souhrny pomáhá psát AI. Smí zkrátit, nesmí nic přidat: žádné nové tvrzení, závěr ani souvislost, kterou zdroj neuvádí. Věta, kterou nejde dohledat ve zdroji, se smaže.",
              "Každé tvrzení má původce. Podezřelý zůstává podezřelým, obviněný není pachatel, dokud soud nerozhodne.",
              "O všech stranách píšeme věcně a s úctou. Žádné nálepky, žádné výzvy, nikoho neprovokujeme.",
              "Nezveřejňujeme pohyby jednotek, podrobnosti vyšetřování nad rámec oznámení úřadu, osobní údaje ani návody.",
              "Média ze sankčního seznamu EU nepoužíváme jako zdroj.",
              "Zpráva o útoku stojí na dvou nezávislých redakcích. Je-li mezi nimi redakce, do které někdo prokazatelně pronikl, chce to tři. Napodobenina redakce není zdroj nikdy.",
            ]}
            znak="✓"
            barva="text-[#7fdcac]"
          />
        </Karta>
      </Sekce>

      <Sekce
        nadpis="Označování obsahu"
        popis="Čtyři odznaky, které se na webu používají konzistentně."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(["fakt", "odhad", "scenar", "nepotvrzeno"] as const).map((t) => (
            <Karta key={t} className="p-4 sm:p-5">
              <div className="mb-3">
                <OdznakTypu typ={t} />
              </div>
              <p className="text-drobne leading-relaxed text-tlum">
                {{
                  fakt: "Doloženo zdrojem uvedeným u záznamu.",
                  odhad: "Analytická interpretace dostupných informací. Není to fakt ani předpověď.",
                  scenar: "Možnost, nikoli předpověď. Nemusí nastat a nemusí následovat v uvedeném pořadí.",
                  nepotvrzeno: "Informace existuje, ale zatím bez dostatečného doložení. Sama o sobě nezvyšuje hodnocení.",
                }[t]}
              </p>
            </Karta>
          ))}
        </div>
      </Sekce>

      <Obsah>
        <Karta className="mb-4 p-5 sm:p-6">
          <h2 className="podnadpis mb-3 text-vetsi">Co záměrně nezveřejňujeme</h2>
          <div className="max-w-[46rem] space-y-3 text-male leading-relaxed text-tlum">
            <p>
              Web má pomáhat lidem v Česku, ne ukazovat, kde a jak zasahují složky. Proto nezapisujeme souřadnice, pohyb jednotek, počty zasahujících, interní kontakty, evakuační místa, zásoby ani slabá místa infrastruktury. Veřejné neznamená bezpečné k seskupení.
            </p>
            <p>
              U události stačí země a kraj. Souřadnice v textu zastaví nasazení; popis pohybu jednotek posoudí člověk. Pravidla platí i pro externího ověřovatele.
            </p>
            <p className="text-tlum2">
              Co si naopak nastavit dřív, než se něco stane, je na stránce{" "}
              <Link href="/pripravenost/" className="odkaz">Jsem připraven/a?</Link>.
            </p>
          </div>
        </Karta>
        <Karta className="p-5 sm:p-6">
          <h2 className="podnadpis mb-3 text-vetsi">Role automatizace</h2>
          <div className="max-w-[46rem] space-y-3 text-male leading-relaxed text-tlum">
            <p>
              Sběr běží {SBER_JAK_CASTO} a ukládá zprávy ke kontrole. Bez člověka se záznam zveřejní ve dvou případech: když ho dokládají dva nezávislé zdroje a aspoň jeden je úřední, nebo když o závažné věci píšou aspoň dvě redakce. V druhém případě nese označení „neověřeno úředně“ a do hodnocení nevstupuje.
            </p>
            <p>
              Pokyny k chování, třeba výzvu k evakuaci, automat nezveřejní nikdy. Stejně tak text, který se snaží ovlivnit jazykový model. Obojí čeká na člověka.
            </p>
            <p>
              Úřední stavy ověřujeme proti úředním zdrojům. Když ověření neproběhlo, napíšeme to. Nic nedopočítáváme z médií.
            </p>
            <p className="text-tlum2">
              Každá změna dat je uložená. Dá se dohledat, co web kdy tvrdil.
            </p>
          </div>
        </Karta>
      </Obsah>
    </>
  );
}
