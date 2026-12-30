import type { Metadata } from "next";
import { ManipulaceKlient } from "@/components/manipulace-klient";
import { HlavickaStranky, NadpisSekce } from "@/components/nadpisy";
import { Sdeleni } from "@/components/ui";
import { sklon } from "@/components/zeme";
import { kampane, nazvyZemi } from "@/lib/data";

export const metadata: Metadata = {
  title: "Manipulace a útoky na občany",
  description:
    "Připravené operace cílené na občany Česka a jeho sousedů: podvržené dokumenty, weby a profily vydávající se za někoho jiného. U každé zvlášť: co je doložené a kdo za tím stojí.",
};

/*
  Manipulace a útoky na občany.

  Vlastní sekce, ne podmnožina událostí. Kampaň nemá jedno místo ani jeden
  okamžik, míří obvykle na víc zemí naráz a do počtu případů nevstupuje.
*/
export default function Manipulace() {
  const vse = kampane();
  const nazvy = nazvyZemi();

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <HlavickaStranky
        stitek="Manipulace"
        nadpis="Manipulace a útoky na občany"
        uvod="Podvržené dokumenty, falešné weby a profily. Co se tvrdilo a jak to doopravdy bylo."
      />

      <div>
        <div className="min-w-0">
      <div className="nalet mt-10 sm:mt-14">
        <NadpisSekce
          stitek="Rozbory"
          nadpis={vse.length ? `${vse.length} ${sklon(vse.length, "rozebraná kampaň", "rozebrané kampaně", "rozebraných kampaní")}` : "Zatím bez rozboru"}
        />
        {vse.length ? (
          <ManipulaceKlient kampane={vse} nazvyZemi={nazvy} />
        ) : (
          <Sdeleni ikona="lupa">
            Zatím žádná rozebraná kampaň. Neznamená to, že žádná neběží — jen jsme ji ještě nedoložili.
          </Sdeleni>
        )}
      </div>

        </div>
      </div>


    </div>
  );
}
