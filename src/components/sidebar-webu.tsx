import { souhrnInternetu } from "@/lib/kyber-souhrn";
import { pripravitTed } from "@/lib/priprava-ted";
import { vstupyPrehledu } from "@/lib/uvod/data-uvodu";
import { SidebarPrehledu } from "./uvod/sidebar";

/*
  Postranní sloupec pro Manipulaci, Země, Připravenost a další (24. 9. 2026,
  přestavěno 22. 12. 2026). Vstupy se připraví na serveru stejně jako pro
  úvod; závěry počítá prohlížeč (src/components/uvod/sidebar.tsx).
*/
export function SidebarWebu() {
  const ted = Date.now();
  return <SidebarPrehledu prehled={vstupyPrehledu(ted)} internet={souhrnInternetu(ted)} priprava={pripravitTed(ted)} />;
}
