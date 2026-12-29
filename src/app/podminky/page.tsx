import type { Metadata } from "next";
import Link from "next/link";
import { ObsahStranky } from "@/components/obsah-stranky";
import { HlavickaStranky, Obsah } from "@/components/hlavicka";
import { Karta } from "@/components/zaklad";
import { PLACENE } from "@/config/web";

export const metadata: Metadata = {
  title: "Podmínky použití",
  description: "Co CzechPatrol je a není, jak fungují účty, upozornění a zprávy partnerů IZS.",
};

const REVIZE = "2026-12-25";

function Oddil({ cislo, nadpis, children }: { cislo: string; nadpis: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-linka py-7 md:grid-cols-[120px_minmax(0,1fr)]">
      <div className="cislice stitek pt-1">{cislo}</div>
      <div>
        <h2 className="podnadpis text-velke">{nadpis}</h2>
        <div className="mt-3 space-y-3 text-zaklad leading-relaxed text-tlum [&_b]:font-semibold [&_b]:text-inkoust">{children}</div>
      </div>
    </section>
  );
}

export default function PodminkyStranka() {
  return (
    <>
      <HlavickaStranky
        stitek="Podmínky"
        ikona="dokument"
        nadpis="Podmínky použití"
        popis="Krátké, protože služba je jednoduchá: shromažďuje veřejné informace, říká, odkud jsou, a pokyny přebírá od úřadů."
        doplnek={<span className="stitek !text-noc-tlum">Platí od {REVIZE}</span>}
      />
      <ObsahStranky />
      <Obsah>
        <Karta odstin="pisek" className="p-6">
          <div className="stitek mb-2">Nejdůležitější věta</div>
          <p className="text-vetsi leading-relaxed text-inkoust">
            CzechPatrol není úřad ani varovný systém. V krizi mají přednost hasiči, policie a úřady, ne tenhle web.
          </p>
        </Karta>

        <div className="mt-10">
          <Oddil cislo="01" nadpis="Co služba je">
            <p>Nezávislý občanský projekt ve zkušebním provozu. Sbírá veřejné informace z úředních zdrojů a médií, řadí je na jednu stupnici a říká, co je doložené a co ne.</p>
            <p>Není součástí vlády, armády, NATO, EU ani bezpečnostních složek. Hodnocení je náš rozbor, ne úřední stupeň, předpověď ani pokyn.</p>
          </Oddil>

          <Oddil cislo="02" nadpis="Co služba není">
            <p>Není to varovný systém ani náhrada tísňové linky. Sběr se může zpozdit nebo něco přehlédnout. Že tu o něčem nic není, neznamená, že se nic neděje.</p>
            <p><b>Pokyny „Co dělat“</b> jsou zkrácené podle úřadů. U každého je zdroj a datum, kdy jsme ho ověřili. Odpověď bez zdroje je naše shrnutí. Pokyny neprošly odborným posouzením. Na místě má vždy přednost to, co říkají záchranáři.</p>
          </Oddil>

          <Oddil cislo="03" nadpis="Texty, AI a cizí práce">
            <p>Popisy událostí jsou <b>AI shrnutí veřejných zdrojů</b> — ne oficiální články, ne stanoviska úřadů ani projektu. Je to napsané u každého záznamu a v patičce každé stránky. Část záznamů kontroluje člověk. Ostatní se zveřejní automaticky, když splní pravidla o počtu a druhu zdrojů, a je to u nich uvedené. Celkovou úroveň počítá automat. Podrobnosti v <Link href="/metodika/" className="odkaz text-inkoust">metodice</Link>.</p>
            <p>Přebíráme fakta, ne znění. Články necitujeme v celku. U každého záznamu uvádíme zdroj a odkaz na originál. Fotografie nepřebíráme. Zákaz automatického čtení respektujeme.</p>
            <p>Platí presumpce neviny. Bez rozsudku píšeme „obviněný“, „podezřelý“ nebo „podle policie“ — nikdy „pachatel“. O opravu může požádat každý přes stránku <Link href="/zapojit-se/#napsat" className="odkaz text-inkoust">Napište nám</Link>.</p>
          </Oddil>

          <Oddil cislo="04" nadpis="Účet">
            <p>Účet je anonymní a zdarma. Přihlašuje se passkey. Obnovovací kód dostanete jen jednou — bez něj a bez zařízení se k účtu nedostanete; obnovit ho nelze, protože neukládáme nic, z čeho by šel odvodit.</p>
            <p>Účet nesmíte používat k obtěžování, k pokusům o průnik do systému ani k automatizovanému vytěžování služby. Takový účet můžeme zrušit.</p>
            <p>Účet i všechna data smažete sami v nastavení, okamžitě.</p>
          </Oddil>

          <Oddil cislo="05" nadpis="Upozornění">
            <p>Doručení na Telegram nebo WhatsApp děláme s nejlepší péčí, ale <b>bez záruky</b>: kanál třetí strany může selhat, zpráva se může zpozdit nebo nedorazit. Upozornění nenahrazují úřední varování (sirény, státní SMS, veřejnoprávní média).</p>
            <p>Co a kdy vám přijde, si nastavujete sami. Nastavení „hned, cokoli důležitého“ nemá strop počtu zpráv.</p>
          </Oddil>

          <Oddil cislo="06" nadpis="Zprávy partnerů IZS">
            <p>Roli partnera dává správce po ověření, že jde o skutečnou záchrannou složku. Za pravdivost zpráv odpovídá partner. Každou zprávu před odesláním schvaluje správce a může ji vrátit.</p>
            <p>Zprávy partnerů jsou vždy označené jako <b>zpráva partnera IZS</b> se jménem složky. Nejde o úřední varování a nesmí se za něj vydávat.</p>
          </Oddil>

          <Oddil cislo="07" nadpis="Cena a podpora">
            {PLACENE.hraniceADoprava ? (
              <p>Část obsahu je vyhrazena podporovatelům. Podmínky placené vrstvy (cena, trvání, odstoupení) budou uvedeny u objednávky před jejím potvrzením v souladu s § 1820 a násl. občanského zákoníku.</p>
            ) : (
              <p>Web i účet jsou zdarma. Dobrovolná podpora (například „Buy me a coffee“) je dar na provoz, ne nákup služby — nevzniká z ní nárok na nic navíc.</p>
            )}
          </Oddil>

          <Oddil cislo="08" nadpis="Odpovědnost">
            <p>Obsah je tak, jak je — bez záruky úplnosti a aktuálnosti. Neodpovídáme za vaše rozhodnutí ani za výpadky. Práva ze zákona tím nejsou dotčena.</p>
          </Oddil>

          <Oddil cislo="09" nadpis="Obsah a licence">
            <p>Data událostí uvádějí zdroje; citované texty patří jejich autorům. Přehled můžete citovat s odkazem na zdroj.</p>
          </Oddil>

          <Oddil cislo="10" nadpis="Právo a spory">
            <p>Řídí se právem České republiky. Spotřebitel se může obrátit na Českou obchodní inspekci jako subjekt mimosoudního řešení sporů (coi.cz). Osobní údaje: <Link href="/soukromi/" className="odkaz text-inkoust">Soukromí</Link>.</p>
          </Oddil>

          <Oddil cislo="11" nadpis="Změny">
            <p>Podmínky můžeme změnit; datum revize je nahoře. Velkou změnu oznámíme na přehledu a v účtu. Používáním po změně s ní souhlasíte.</p>
          </Oddil>
        </div>
      </Obsah>
    </>
  );
}
