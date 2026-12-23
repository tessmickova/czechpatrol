import { KRAJE_WEBU, kratceKraj } from "@/lib/kraje";
import { Ikona } from "../ikony";

/*
  Výběr kraje: jedna volba pro výstrahy i rozhlas, na úvodu i ve sloupci
  ostatních stránek (src/lib/kraj-klient.ts). Polohu web nezjišťuje.
*/
export function VyberKraje({ kraj, onVyber, id = "muj-kraj" }: { kraj: string | null; onVyber: (k: string | null) => void; id?: string }) {
  return (
    <label htmlFor={id} className="flex min-w-0 items-center gap-3">
      <span className="text-male text-tlum max-sm:sr-only">Kraj</span>
      <span className="relative">
        {/* 16 px: menší písmo v poli iPhone při klepnutí přiblíží celou stránku. */}
        <select
          id={id}
          value={kraj ?? ""}
          data-mereni="Kraj: výběr"
          onChange={(e) => onVyber(e.target.value || null)}
          className="min-h-[44px] w-full appearance-none text-ellipsis rounded-full border border-linka bg-papir py-2 pl-4 pr-10 text-zaklad font-semibold text-inkoust hover:border-tlum2"
        >
          <option value="">Celé Česko</option>
          {KRAJE_WEBU.map((k) => <option key={k.klic} value={k.klic}>{kratceKraj(k)}</option>)}
        </select>
        <Ikona nazev="dolu" velikost={13} tah={2} trida="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-tlum2" />
      </span>
    </label>
  );
}
