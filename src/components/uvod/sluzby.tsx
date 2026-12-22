import { casPraha, datumPraha, kdyKratce } from "@/lib/cas";
import { stavPaliv } from "@/lib/palivo";
import type { PrehledSluzeb, SluzbaUvodu } from "@/lib/uvod/sluzby-uvodu";
import { SLUZBY } from "@/lib/sluzby";
import type { ZivyStav } from "@/lib/sluzby-klient";
import { AkceBoxu, Box, RadekRozbal, Radky } from "../box";
import { Ikona } from "../ikony";
import { CenaPaliva } from "../palivo";

/*
  Co funguje. Nahoře jen to, k čemu je hlášení; klidné položky drží jeden
  řádek. Osm stejných zelených teček pod sebou neříkalo nic a schovávalo
  tu jednu, která by svítila jinak.
*/
const vycet = (x: string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);
const velkym = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const kc = (n: number) => n.toFixed(2).replace(".", ",");

/**
 * Co hlásí sami provozovatelé velkých služeb. Jen výpadek a jen jménem:
 * jejich incidenty jsou anglicky a „omezení“ má Cloudflare skoro pořád.
 */
function Provozovatele({ stavy, kdy }: { stavy: ZivyStav[]; kdy: string | null }) {
  const jmena = (x: string) => SLUZBY.filter((s) => stavy.find((z) => z.klic === s.klic)?.stav === x).map((s) => s.nazev);
  const vypadek = jmena("vypadek"), nevime = jmena("nezjisteno"), ok = SLUZBY.map((s) => s.nazev).filter((n) => !vypadek.includes(n) && !nevime.includes(n));
  return (
    <p>
      {vypadek.length > 0 && <>Výpadek hlásí {vycet(vypadek)}. </>}
      {ok.length > 0 && <>Bez hlášeného výpadku: {vycet(ok)}{kdy ? ` (čteno ${casPraha(kdy)})` : ""}. </>}
      České sítě a banky vlastní stavovou stránku nemají, hlášení od lidí sbírá <a href="https://downdetector.cz/" target="_blank" rel="nofollow noopener noreferrer" className="odkaz">Downdetector</a>.
    </p>
  );
}

function Detail({ p, stavy, kdy }: { p: SluzbaUvodu; stavy: ZivyStav[]; kdy: string | null }) {
  return (
    <>
      <p>{p.detail}</p>
      {p.souvislosti.length > 0 && <p>Související událost: {p.souvislosti.map((s, i) => <span key={s.kam}>{i > 0 && ", "}<a href={s.kam} className="odkaz">{s.titulek}</a></span>)}</p>}
      {p.klic === "komunikace" && <Provozovatele stavy={stavy} kdy={kdy} />}
      {p.precteno.length > 0 && <p className="text-drobne text-tlum2">Přečteno: {vycet(p.precteno)}.{p.nejde.length > 0 && ` Nejde načíst: ${vycet(p.nejde)}.`}</p>}
    </>
  );
}

export function BoxSluzeb({ p, stavy, kdy, ted }: { p: PrehledSluzeb; stavy: ZivyStav[]; kdy: string | null; ted: number }) {
  const paliva = stavPaliv().filter((x) => x.cena !== null);
  /* „Benzin 95 37,78 Kč“ se čte jako jedno číslo; v řádku proto bez oktanů. */
  const jmeno = (x: { druh: string }) => (x.druh === "nafta" ? "nafta" : "benzin");
  const zmeny = paliva.filter((x) => x.zaTyden).map((x) => `${jmeno(x)} ${x.zaTyden! > 0 ? "+" : "−"}${kc(Math.abs(x.zaTyden!))} Kč`);
  return (
    <Box
      id="sluzby"
      ikona="elektrina"
      nadpis="Co funguje"
      meta={p.cteno ? `čteno ${kdyKratce(p.cteno, ted)}` : undefined}
      odpoved={p.odpoved}
      doplnek={p.doplnek}
      akce={<AkceBoxu kam="/vypadky-uradu/" mereni="Služby: výpadky úřadů">Co nejde na úřadech</AkceBoxu>}
    >
      {p.hlasene.length > 0 && (
        <Radky navesti="S hlášením">
          {p.hlasene.map((x) => <RadekRozbal key={x.klic} znak={<Ikona nazev={x.ikona} velikost={18} tah={1.8} />} nazev={x.nazev} popis={x.doplnek} ton={x.ton} stav={x.slovo} mereni={`Služba: ${x.nazev}`}><Detail p={x} stavy={stavy} kdy={kdy} /></RadekRozbal>)}
        </Radky>
      )}
      {p.neoverime.length > 0 && (
        <Radky navesti="Teď neověříme">
          {p.neoverime.map((x) => <RadekRozbal key={x.klic} znak={<Ikona nazev={x.ikona} velikost={18} tah={1.8} />} nazev={x.nazev} popis={x.doplnek} mereni={`Služba: ${x.nazev}`}><Detail p={x} stavy={stavy} kdy={kdy} /></RadekRozbal>)}
        </Radky>
      )}
      {p.klidne.length > 0 && (
        <Radky navesti="Bez hlášeného omezení">
          <RadekRozbal nazev={velkym(vycet(p.klidne.map((x) => x.nazev.charAt(0).toLowerCase() + x.nazev.slice(1))))} mereni="Služby: bez hlášení">
            <dl className="space-y-3">
              {p.klidne.map((x) => <div key={x.klic}><dt className="font-semibold text-inkoust">{x.nazev}</dt><dd><Detail p={x} stavy={stavy} kdy={kdy} /></dd></div>)}
            </dl>
          </RadekRozbal>
        </Radky>
      )}
      {paliva.length > 0 && (
        <Radky navesti={`Průměrná cena za litr${paliva[0].konec ? `, týden do ${datumPraha(paliva[0].konec).replace(` ${new Date(ted).getFullYear()}`, "")}` : ""}`}>
          <RadekRozbal nazev={velkym(paliva.map((x) => `${jmeno(x)} ${kc(x.cena!)} Kč`).join(", "))} popis={zmeny.length ? `za týden ${zmeny.join(", ")}` : undefined} mereni="Služby: ceny paliv"><CenaPaliva vnoreny /></RadekRozbal>
        </Radky>
      )}
    </Box>
  );
}
