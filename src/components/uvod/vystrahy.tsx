import { kdyKratce } from "@/lib/cas";
import type { KrajWebu } from "@/lib/kraje";
import { NAZEV_STUPNE, ODKAZ_CHMI, platnostVystrahy, uzemiVystrahy, type VystrahaUvodu, type VystrahyUvodu } from "@/lib/uvod/vystrahy";
import { AkceBoxu, RadekRozbal, Radky } from "../box";
import { Ikona, type NazevIkony } from "../ikony";
import { Sekce } from "./sekce";

/*
  Úřední výstrahy. Od 26. 9. je web četl a do 22. 12. neukazoval.

  Prázdný box je krátký, plný dlouhý. Znění i doporučení jsou doslova od
  ČHMÚ: vlastní rady k výstraze web nepřidává (CLAUDE.md, pravidlo o pokynech).
*/
const IKONY: [RegExp, NazevIkony][] = [
  [/sn[ěí]h|náled|ledov|kluzk|zmrazk|mr[aá]z|námraz/i, "snih"],
  [/povod|záplav|déšť|srážk|přívalov/i, "voda"],
  [/požár|sucho|horko|teplot/i, "plamen"],
];
const ikonaJevu = (jev: string): NazevIkony => IKONY.find(([re]) => re.test(jev))?.[1] ?? "vystraha";

function RadekVystrahy({ v, kraj, ted, otevreny = false }: { v: VystrahaUvodu; kraj: KrajWebu | null; ted: number; otevreny?: boolean }) {
  const ton = v.predbezne ? "nevime" : v.stupen === "extremni" ? "vazne" : "pozor";
  return (
    <RadekRozbal
      znak={<Ikona nazev={ikonaJevu(v.jev)} velikost={19} tah={1.8} />}
      nazev={v.jev}
      popis={<>{platnostVystrahy(v, ted)}<span className="block">{uzemiVystrahy(v, kraj)}</span></>}
      stav={v.predbezne ? "předběžné varování" : v.stupen ? NAZEV_STUPNE[v.stupen] : v.zacala ? "výstraha platí" : "výstraha začne"}
      ton={ton}
      mereni={`Výstraha: ${v.jev}`}
      otevreny={otevreny}
    >
      {v.text.split(/\n+/).filter(Boolean).map((o) => <p key={o}>{o}</p>)}
      {v.pokyn && <p className="text-inkoust"><span className="font-semibold">Doporučení ČHMÚ:</span> {v.pokyn}</p>}
      <p className="text-drobne text-tlum2">Znění vydavatele: {v.vydavatel}.{v.odkaz && <> <a href={v.odkaz} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">Originál na webu ČHMÚ</a></>}</p>
    </RadekRozbal>
  );
}

export function BoxVystrah({ v, kraj, ted }: { v: VystrahyUvodu; kraj: KrajWebu | null; ted: number }) {
  return (
    <Sekce id="vystrahy" nadpis="Úřední výstrahy"
      /* Platnou výstrahu říká řádek vpravo; věta ji jen opakovala. */
      veta={<>{v.stav !== "plati" && <><span className="text-inkoust">{v.odpoved}</span> {v.doplnek} </>}{v.cteno && `Zkontrolováno ${kdyKratce(v.cteno, ted)}.`}</>}
      akce={<AkceBoxu kam={ODKAZ_CHMI} ven mereni="Výstrahy: web ČHMÚ">Výstrahy na webu ČHMÚ</AkceBoxu>}>
      <div className="@container [&>div:first-child]:mt-0">
      {v.moje.length > 0 && (
        <Radky navesti={v.stav === "neoverime" ? "Poslední známé, mohly se změnit" : undefined}>
          {/* Jediná výstraha se rozbalí sama: člověk ji má číst, ne hledat. */}
          {v.moje.map((x) => <RadekVystrahy key={x.klic} v={x} kraj={kraj} ted={ted} otevreny={Boolean(kraj) && v.moje.length === 1} />)}
        </Radky>
      )}
      {v.jinde.length > 0 && <Radky navesti="V jiných krajích">{v.jinde.map((x) => <RadekVystrahy key={x.klic} v={x} kraj={null} ted={ted} />)}</Radky>}
      </div>
    </Sekce>
  );
}
