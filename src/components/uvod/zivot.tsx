import { TISNOVA } from "@/config/web";
import { krajVysilani, KRIZOVE_VYSILANI, mhz } from "@/lib/krizove-vysilani";
import { TEXT_ODPOVEDNOST } from "@/lib/prehled/texty";
import { Box, Radek, RadekRozbal, Radky } from "../box";
import { Ikona } from "../ikony";
import { Scenare, Vysilani } from "../krizove-vysilani";
import type { RadekInternetu } from "@/lib/kyber";

/*
  Když jde o život: na jaké číslo volat, co naladit, co znamená siréna.
  Web není varovný systém, a tak tu nestojí žádný vlastní pokyn — jen čísla,
  kmitočty z dat Českého rozhlasu a odkazy na letáky podle úředních podkladů.
*/
export function BoxZivota({ kraj, radky }: { kraj: string | null; radky: readonly RadekInternetu[] }) {
  const v = krajVysilani(kraj);
  const stanice = KRIZOVE_VYSILANI.stanice.replace(/^ČRo /, "");
  return (
    <Box id="co-delat" ikona="telefon" nadpis="Když jde o život" doplnek={TEXT_ODPOVEDNOST}>
      <ul className="bez-stropu mt-4 grid grid-cols-4 gap-2 sm:gap-3">
        {TISNOVA.map((t) => (
          <li key={t.cislo}>
            <a href={`tel:${t.cislo}`} title={t.popis} data-mereni={`Tíseň: ${t.cislo}`} className="flex min-h-[64px] flex-col items-center justify-center rounded-[14px] bg-plocha2 px-1 text-center transition-colors hover:bg-[rgb(255_255_255/0.12)]">
              <span className="text-[22px] font-bold leading-none tabular-nums text-inkoust">{t.cislo}</span>
              <span className="mt-1.5 text-drobne leading-none text-tlum">{{ "112": "tíseň", "150": "hasiči", "155": "záchranka", "158": "policie" }[t.cislo]}</span>
            </a>
          </li>
        ))}
      </ul>
      <Radky>
        <RadekRozbal
          znak={<Ikona nazev="komunikace" velikost={18} tah={1.8} />}
          nazev="Co naladit"
          popis={v?.fm.length ? `${stanice}, ${v.nazev}: ${v.fm.slice(0, 2).map((x) => mhz(x.mhz)).join(", ")}` : `${stanice} a ČT24`}
          mereni="Co naladit: rozbalit"
        >
          <Vysilani kraj={kraj} />
        </RadekRozbal>
        <Radek kam="/letaky/" znak={<Ikona nazev="dokument" velikost={18} tah={1.8} />} nazev="Co znamená siréna" popis="tóny a co při nich dělat, k vytištění" mereni="Život: letáky" />
        <RadekRozbal znak={<Ikona nazev="stit" velikost={18} tah={1.8} />} nazev="Co dělat, když se něco stane" popis="výpadek proudu, falešné zprávy, evakuace a další" mereni="Scénáře: rozbalit">
          <Scenare radky={radky} />
        </RadekRozbal>
      </Radky>
    </Box>
  );
}
