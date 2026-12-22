import type { Metadata } from "next";
import { HlavickaStranky, Obsah } from "@/components/hlavicka";
import { CoDal } from "@/components/co-dal";
import { OdberPanel } from "@/components/odber";

export const metadata: Metadata = {
  /* Titulek jako odpověď na otázku, kterou lidé hledají (22. 12. 2026, z vyhledávačů přišla za tři měsíce 3 zobrazení). */
  title: "Odběr upozornění: Telegram a RSS",
  description: "Jak si nechat posílat upozornění na změny bezpečnostní situace v Česku — kanál na Telegramu, RSS a další cesty.",
};

export default function Odber() {
  return (
    <>
      <HlavickaStranky
        ikona="komunikace"
        stitek="Odběr"
        nadpis="Nechte si dát vědět, když se něco změní"
        popis="Ne u každé události. Jen tehdy, když se změní něco, kvůli čemu by člověk mohl jednat jinak."
      />
      <Obsah>
        <OdberPanel />
        <CoDal bez="telegram" />
      </Obsah>
    </>
  );
}
