import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HlavickaStranky } from "@/components/nadpisy";
import { ObsahStranky } from "@/components/obsah-stranky";
import { METODIKA_VERZE, SBER_JAK_CASTO } from "@/config/web";
import { incidenty } from "@/lib/data";
import { pocty } from "@/lib/agregace";

export const metadata: Metadata = {
  title: "Pro odborníky a instituce",
  description: "Co CzechPatrol řeší, co už funguje, kde jsou jeho limity a co potřebuje posoudit.",
};

/*
  Stránka pro odborníky (25. 12. 2026). Nejdřív shrnutí na tři minuty, pod ním
  podrobnosti. Žádná naznačená spolupráce: kdo ji čte za úřad, musí poznat,
  že projekt zatím nikdo neposoudil. Bezpečnostní architektura se tu nepopisuje.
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

export default function ProOdborniky() {
  const p = pocty(incidenty(), "všechny zveřejněné záznamy");
  return (
    <div className="mx-auto max-w-[860px] px-5 py-12 sm:px-8 sm:py-16">
      <HlavickaStranky
        stitek="Pro odborníky"
        nadpis="Informovaná společnost. Připravené Česko."
        uvod="CzechPatrol je funkční prototyp občanského projektu. Hledá odborníky, kteří ho posoudí. Zatím ho neposoudil ani nepodpořil žádný úřad a nic takového nechceme naznačovat."
      />
      <ObsahStranky />
      <div className="mt-16 space-y-12 sm:mt-20">
        <Oddil id="shrnuti" nadpis="Shrnutí na tři minuty">
          <p><b>Problém.</b> Když přijde kyberútok, výpadek nebo zpráva o dronu, skládá si člověk obraz z desítek titulků. Těžko pozná, co je doložené, co se týká jeho a co má udělat.</p>
          <p><b>Co děláme.</b> Sbíráme veřejné zdroje, spojujeme zprávy o téže věci do jedné události, odlišujeme doložené od neověřeného a říkáme, jestli dopady v Česku ještě trvají. Vedle toho stojí kroky podle úřadů, s odkazem a datem ověření.</p>
          <p><b>Co neděláme.</b> Nevarujeme, nepředpovídáme a nenahrazujeme krizové řízení. Kdo potřebuje výstrahu, má sirény, rozhlas, televizi a mobilní rozesílání státu.</p>
          <p><b>Co potřebujeme.</b> Nezávislé posouzení metodiky, pokynů a srozumitelnosti pro lidi ve stresu.</p>
        </Oddil>

        <Oddil id="funguje" nadpis="Co už funguje">
          <Seznam polozky={[
            <>Sběr {SBER_JAK_CASTO}, {p.pripady} případů, {p.aktualizace} aktualizací a {p.opatreni} opatření se zdroji.</>,
            <>Jedna veřejná stupnice závažnosti a oddělený průběh události, <Link href="/metodika/" className="odkaz">Metodika</Link> verze {METODIKA_VERZE}.</>,
            <>Stav služeb a výstrah z úředních zdrojů s časem posledního ověření. Že web o něčem nic nemá, nevydává za klid.</>,
            <><Link href="/#co-delat" className="odkaz">Pokyny</Link> se zdrojem u každého a <Link href="/offline/" className="odkaz">verze pro chvíli bez internetu</Link>.</>,
            <><Link href="/opravy/" className="odkaz">Veřejné opravy</Link> a historie změn u každého záznamu.</>,
          ]} />
        </Oddil>

        <Oddil id="stat" nadpis="Jak to doplňuje služby státu">
          <p>Výstrahu vydává stát a my ji jen předáváme s odkazem na originál. Web pomáhá před událostí a po ní: s přípravou domácnosti, s přehledem o tom, co skončilo, a s ověřením zprávy, která koluje.</p>
          <p>Tvrzení úřadů ověřujeme stejně jako ostatní. Smysl má jen projekt, který zůstane nezávislý i při spolupráci.</p>
        </Oddil>

        <Oddil id="chyby" nadpis="Jak bráníme chybám">
          <Seznam polozky={[
            "Bez člověka vyjde jen záznam se dvěma nezávislými zdroji. Pokyn k chování nikdy.",
            "Deset článků o jedné věci je jedna událost a závažnost tím neroste. Přetištěná agenturní zpráva není druhý zdroj.",
            "Zahraniční událost bez doloženého dopadu stav Česka nezhorší.",
            "Rozporné zdroje znamenají zapsaný rozpor.",
            "Text, který se snaží ovlivnit jazykový model, se sám nezveřejní.",
            "Automatické zveřejňování i rozesílání jde zastavit jedním krokem.",
          ]} />
        </Oddil>

        <Oddil id="limity" nadpis="Známé limity">
          <Seznam polozky={[
            "Zdrojů je omezený počet a některé čteme jen z titulku a úryvku. Na události mimo ně se nepřijde.",
            "Přetištění poznáme podle adresy a podobnosti textu. Skrytou společnou předlohu poznat nemusíme.",
            "Závažnost je odborně neověřená škála. Opakovatelná je, správnost je potřeba posoudit.",
            "Hlášení lidí z okresů nejsou ověřená a web je tak označuje.",
            "Dopad na chování a klid lidí jsme zatím neměřili.",
          ]} />
        </Oddil>

        <Oddil id="overeni" nadpis="Co chceme nechat posoudit">
          <ol className="list-decimal space-y-2 pl-5">
            <li><b>Pokyny.</b> Projde je krizový manažer nebo hasič, hlavně útok ze vzduchu, únik látky a povodeň.</li>
            <li><b>Metodika.</b> Dva lidé nezávisle ohodnotí stejných sto událostí. Změříme, jak často se shodnou s webem.</li>
            <li><b>Srozumitelnost.</b> Deset až patnáct lidí různého věku a se smyslovým nebo pohybovým omezením odpoví po pěti vteřinách, jestli se jich něco týká.</li>
            <li><b>Pilotní měření.</b> Skupina s webem a skupina bez něj: kdo líp pozná nepravdivou zprávu, kdo ví, co udělat, a komu stoupla úzkost.</li>
          </ol>
          <p>Výsledky zveřejníme i tehdy, když pro nás nevyjdou dobře.</p>
        </Oddil>

        <Oddil id="spoluprace" nadpis="Jak se zapojit">
          <p>Kontaktní adresu pro odborníky zatím nemáme. Připomínky k metodice nebo k pokynům pošlete <Link href="/zapojit-se/#napsat" className="odkaz">formulářem</Link>, bez osobních údajů. Co podle nich změníme, najdete v Opravách.</p>
        </Oddil>
      </div>
    </div>
  );
}
