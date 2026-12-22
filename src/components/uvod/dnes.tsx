import type { ReactNode } from "react";
import { KANALY } from "@/config/web";
import { KRAJE_WEBU, kratceKraj } from "@/lib/kraje";
import type { OdpovedDne } from "@/lib/uvod/klient";
import { Ikona } from "../ikony";
import { Tlacitko } from "../ui";

/*
  Dnes v Česku (22. 12. 2026) — jediný výrazný panel úvodu.

  Čtyři otázky, čtyři odpovědi slovem. Kdo přečte jen tohle, ví to hlavní;
  kdo chce víc, klepne a dostane se na box s podrobnostmi. Pod nimi je
  jediná hlavní akce obrazovky.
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

export function DnesVCesku({ den, odpovedi, kraj, onKraj, shrnuti }: { den: string; odpovedi: OdpovedDne[]; kraj: string | null; onKraj: (k: string | null) => void; /** Věta ověřovatele, když je napsaná. */ shrnuti?: ReactNode }) {
  return (
    <section aria-labelledby="dnes-nadpis" className="overflow-hidden rounded-[22px] bg-plocha2 ring-1 ring-inset ring-linka">
      <header className="flex items-center justify-between gap-x-4 gap-y-3 px-[18px] py-4 max-[359px]:flex-wrap sm:gap-6 sm:px-6 sm:pb-5 sm:pt-6">
        <div className="shrink-0">
          <h2 id="dnes-nadpis" className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-inkoust sm:text-[26px]">Dnes v Česku</h2>
          {/* Na telefonu bez roku a dne v týdnu: vedle stojí výběr kraje. */}
          <p className="mt-0.5 text-male text-tlum"><span className="max-sm:hidden">{den}</span><span className="sm:hidden">{den.replace(/^\S+ /, "").replace(/ \d{4}$/, "")}</span></p>
        </div>
        <VyberKraje kraj={kraj} onVyber={onKraj} />
      </header>
      {/* Čtečka po volbě kraje ohlásí odpověď; tikající časy ne. */}
      <p role="status" className="sr-only">{kraj ? `${odpovedi[0].otazka}: ${odpovedi[0].slovo}` : ""}</p>
      {shrnuti && <div className="px-[18px] pb-4 sm:px-6">{shrnuti}</div>}
      <ul className="bez-stropu grid gap-px border-y border-linka bg-linka sm:grid-cols-2">
        {odpovedi.map((o) => (
          <li key={o.klic} className="bg-plocha2">
            <a href={`#${o.kotva}`} data-mereni={`Dnes: ${o.otazka}`} className="group flex h-full items-start gap-3.5 px-[18px] py-3 transition-colors hover:bg-[rgb(255_255_255/0.04)] sm:min-h-[92px] sm:gap-4 sm:px-6 sm:py-5">
              <Ikona nazev={o.ikona} velikost={20} tah={1.8} trida="mt-[2px] shrink-0 text-tlum2" />
              <span className="min-w-0 flex-1">
                <span className="block text-drobne leading-snug text-tlum sm:text-male">{o.otazka}</span>
                <span className="mt-0.5 flex items-baseline gap-2 text-[17px] font-bold leading-snug text-inkoust sm:mt-1 sm:text-[18px]">
                  {o.pozor && <span aria-hidden className="h-2 w-2 shrink-0 -translate-y-[2px] rounded-full bg-pozor" />}
                  <span className="line-clamp-2 min-w-0 [text-wrap:pretty] sm:line-clamp-3 sm:[text-wrap:balance]">{o.slovo}</span>
                </span>
                <span className="mt-0.5 block text-drobne leading-snug text-tlum sm:mt-1 sm:text-male">{o.doplnek}</span>
              </span>
              <Ikona nazev="dolu" velikost={13} tah={2} trida="mt-1 shrink-0 text-tlum2 transition-colors group-hover:text-akcent" />
            </a>
          </li>
        ))}
      </ul>
      <footer className="flex flex-col gap-3 px-[18px] py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
        <p className="text-male leading-snug text-tlum">
          V ohrožení života volejte <a href="tel:112" data-mereni="Dnes: 112" className="font-bold text-inkoust underline decoration-linka underline-offset-4 hover:decoration-akcent">112</a>.
        </p>
        <div className="flex items-center gap-x-3 gap-y-1 max-[359px]:flex-wrap sm:gap-x-5">
          {KANALY.telegram && (
            <a href={KANALY.telegram} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Odebírat na Telegramu (úvod)" data-zapojeni="telegram" className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-inkoust px-4 text-male font-bold text-papir transition-colors hover:bg-akcent sm:px-5 sm:text-zaklad">
              <Ikona nazev="zvonek" velikost={15} tah={2} /> Odebírat na Telegramu
            </a>
          )}
          <Tlacitko kam="/odber/" varianta="tichy" velikost="m" trida="!px-2 whitespace-nowrap !text-male font-semibold" mereni="Jiné způsoby odběru (úvod)">Jiné způsoby</Tlacitko>
        </div>
      </footer>
    </section>
  );
}
