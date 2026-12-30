"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUY_ME_A_COFFEE_URL, DISKUZE, KANALY, POMOCNIK, TISNOVA, UCTY_ZAPNUTE, WEB, SPUSTENO, jeStranka } from "@/config/web";
import { odhlasit, ROLE, useUcet } from "@/lib/ucet";
import { Ikona, type NazevIkony } from "./ikony";
import { TlacitkoInstalace } from "./pwa";
import { KruhyKomunity } from "./komunita";
import { ZnackaKanalu, type Znacka } from "./znacky";
import { Tlacitko } from "./ui";
import { CoNaladitVMenu } from "./krizove-vysilani";
import { PrepinacMotivu, PrepinacPohybu } from "./pohyb";

/** Kdokoli může panel otevřít — hlavička, spodní lišta, odkaz v textu. */
export function otevriPanel() {
  window.dispatchEvent(new CustomEvent("czechpatrol:panel"));
}

/*
  Postranní menu. Rozvržení, na které jsou lidé zvyklí:
  nahoře název a křížek, pod tím hlavní stránky jako velké řádky,
  pak další oddíly jako menší seznamy, účet jako jeden řádek se stavem,
  úplně dole tísňová čísla a drobné odkazy.
*/

export const HLAVNI_STRANKY: { href: string; label: string; ikona: NazevIkony; popis: string }[] = [
  { href: "/", label: "Přehled", ikona: "radar", popis: "výstrahy, co platí, co funguje a co se stalo" },
  { href: "/udalosti/", label: "Události", ikona: "osa", popis: "všechno, co se stalo, se zdroji a filtry" },
  { href: "/pripravenost/", label: "Připravenost", ikona: "stit", popis: "průvodce pro domácnost krok za krokem" },
  { href: "/letaky/", label: "Letáky: co dělat", ikona: "sirena", popis: "tóny sirén, výstraha, nález trosek, k vytištění" },
  { href: "/manipulace/", label: "Manipulace", ikona: "bublina", popis: "podvržené zprávy a weby a jak je poznat" },
  { href: "/zeme/", label: "Země", ikona: "globus", popis: "přehled pro každou sledovanou zemi" },
  { href: "/analyzy/", label: "Analýzy", ikona: "graf", popis: "vývoj v čase a jak situaci hodnotíme" },
  { href: "/zkusenosti/", label: "Zkušenosti z Ukrajiny", ikona: "kniha", popis: "co ve válce přestalo fungovat a jak si lidé poradili" },
].filter((x) => jeStranka(x.href)) as { href: string; label: string; ikona: NazevIkony; popis: string }[];

/*
  Funkce po přihlášení. Nepřihlášený je vidí zašedlé se zámkem v barvě
  značky — ví, že existují a co k nim potřebuje. Řádek ho vede na
  přihlášení, ne na stránku, která by mu bez účtu nic neukázala.
*/
export const PO_PRIHLASENI: { href: string; label: string; ikona: NazevIkony; popis: string }[] = [
  { href: "/muj-prehled/", label: "Můj přehled", ikona: "terc", popis: "země a témata, která sledujete" },
  { href: "/ucet/#upozorneni", label: "Upozornění na míru", ikona: "zvonek", popis: "četnost, závažnost, tiché hodiny, kraj" },
];

export const DALSI_STRANKY = [
  /* Audit je zdarma a bez účtu; podrobný plán je Premium — proto už ne mezi funkcemi po přihlášení. */
  { href: "/zapojit-se/", label: "Zapojit se" },
  { href: "/vyvoj/", label: "Vývoj" },
  { href: "/metodika/", label: "Metodika" },
  { href: "/zdroje/", label: "Zdroje" },
  { href: "/opravy/", label: "Opravy" },
  { href: "/offline/", label: "Pokyny bez internetu" },
  { href: "/o-projektu/", label: "O projektu" },
  ...(SPUSTENO.izs ? [{ href: "/izs/", label: "Pro záchranné složky" }] : []),
  { href: "/soukromi/", label: "Soukromí" },
  { href: "/podminky/", label: "Podmínky" },
].filter((x) => jeStranka(x.href));

/*
  Kanály v panelu. Telegram je první a největší — je to jediný kanál, kterým
  se dá zastihnout člověk, který web zrovna nesleduje. Kanál bez adresy se
  ukáže jako připravovaný, nikdy jako funkční.
*/
const KANALY_PANEL: { klic: Znacka; nazev: string; popis: string }[] = [
  { klic: "telegram", nazev: "Telegram", popis: "upozornění hned" },
  { klic: "email", nazev: "E-mail", popis: "souhrn" },
  { klic: "signal", nazev: "Signal", popis: "šifrovaně" },
  { klic: "whatsapp", nazev: "WhatsApp", popis: "kanál" },
];

const RADEK = "flex min-h-[48px] items-center gap-3 px-4 text-zaklad text-inkoust transition-colors hover:bg-plocha";

export function PostranniPanel() {
  const [otevreno, setOtevreno] = useState(false);
  /*
    Obsah menu se vytvoří až při prvním otevření (26. 9. 2026, výkon): dřív
    se celé menu oživovalo na každé stránce hned při načtení, i když ho
    většina lidí neotevře — a klepnutí během načítání čekalo (INP až 420 ms).
  */
  const [pripraveno, setPripraveno] = useState(false);
  const zavrit = useRef<HTMLButtonElement>(null);
  const { ucet, nacita } = useUcet();

  useEffect(() => {
    const otevri = () => { setPripraveno(true); setOtevreno(true); };
    window.addEventListener("czechpatrol:panel", otevri);
    return () => window.removeEventListener("czechpatrol:panel", otevri);
  }, []);

  useEffect(() => {
    if (!otevreno) return;
    document.body.style.overflow = "hidden";
    zavrit.current?.focus();
    const klavesa = (e: KeyboardEvent) => e.key === "Escape" && setOtevreno(false);
    window.addEventListener("keydown", klavesa);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", klavesa);
    };
  }, [otevreno]);

  const zavri = () => setOtevreno(false);

  if (!pripraveno) return null;
  return (
    <>
      <div
        aria-hidden
        onClick={zavri}
        className={`fixed inset-0 z-[70] bg-noc/70 transition-opacity ${otevreno ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`fixed inset-y-0 right-0 z-[80] flex w-full max-w-[380px] flex-col pt-[env(safe-area-inset-top)] border-l border-linka bg-papir shadow-[-30px_0_80px_-30px_rgb(0_0_0/0.9)] transition-transform duration-300 ${
          otevreno ? "translate-x-0" : "invisible translate-x-full"
        }`}
        aria-hidden={!otevreno}
      >
        {/* hlavička */}
        <div className="flex h-[56px] shrink-0 items-center justify-between border-b border-linka pl-4 pr-2">
          <span className="flex items-center gap-2.5">
            <span className="grid h-[28px] w-[28px] place-items-center rounded-[12px] bg-akcent/15 text-akcent"><Ikona nazev="radar" velikost={16} tah={1.8} /></span>
            <span className="text-vetsi font-bold">{WEB.nazev}</span>
            <span className="text-male text-tlum2">menu</span>
          </span>
          <button ref={zavrit} type="button" onClick={zavri} className="grid h-11 w-11 place-items-center rounded-[12px] text-tlum transition-colors hover:bg-plocha hover:text-inkoust">
            <span className="sr-only">Zavřít menu</span>
            <Ikona nazev="krizek" velikost={18} tah={2} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {/* hlavní stránky */}
          <nav aria-label="Hlavní" className="py-2">
            <ul>
              {HLAVNI_STRANKY.map((o) => (
                <li key={o.href}>
                  <Link href={o.href} onClick={zavri} className={RADEK}>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-plocha2 text-akcent"><Ikona nazev={o.ikona} velikost={17} tah={1.8} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{o.label}</span>
                      <span className="block text-drobne text-tlum">{o.popis}</span>
                    </span>
                    <Ikona nazev="nahoru" velikost={13} tah={2} trida="shrink-0 rotate-90 text-tlum2" />
                  </Link>
                </li>
              ))}
            </ul>
            {/* Kalkulačka odolnosti s červeným rámečkem, jako na úvodu (26. 9. 2026). */}
            <Link href="/odolnost/" onClick={zavri} className="mx-4 mt-2 flex min-h-[52px] items-center gap-3 rounded-[16px] border-2 border-akcent px-3.5 font-semibold text-inkoust transition-colors hover:bg-akcent/10">
              <Ikona nazev="terc" velikost={17} tah={1.9} trida="shrink-0 text-akcent" />
              <span className="min-w-0 flex-1">
                <span className="block">Kalkulačka odolnosti</span>
                <span className="block text-drobne font-normal text-tlum">jak dlouho vydržíte bez proudu, vody a obchodů</span>
              </span>
            </Link>
          </nav>

          {/* funkce po přihlášení */}
          {/* Bez účtové služby se sekce neukazuje: slibovala „účty připravujeme“ se zámky (revize 24. 9. 2026). */}
          {UCTY_ZAPNUTE && (
          <section aria-label="Po přihlášení" className="border-t border-linka py-2">
            <div className="stitek px-4 pb-1 pt-2">Po přihlášení</div>
            <ul>
              {PO_PRIHLASENI.map((o) =>
                ucet ? (
                  <li key={o.href}>
                    <Link href={o.href} onClick={zavri} className={RADEK}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-plocha2 text-akcent"><Ikona nazev={o.ikona} velikost={17} tah={1.8} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{o.label}</span>
                        <span className="block text-drobne text-tlum">{o.popis}</span>
                      </span>
                      <Ikona nazev="nahoru" velikost={13} tah={2} trida="shrink-0 rotate-90 text-tlum2" />
                    </Link>
                  </li>
                ) : (
                  <li key={o.href}>
                    <Link href="/ucet/" onClick={zavri} className={RADEK} aria-label={`${o.label} — vyžaduje přihlášení`}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-plocha2 text-tlum2"><Ikona nazev={o.ikona} velikost={17} tah={1.8} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-tlum">{o.label}</span>
                        <span className="block text-drobne text-tlum2">{UCTY_ZAPNUTE ? "vyžaduje přihlášení" : "účty připravujeme"}</span>
                      </span>
                      <span className="shrink-0 text-akcent"><Ikona nazev="zamek" velikost={16} tah={2} /></span>
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </section>
          )}

          {/* účet */}
          <section aria-label="Účet" className="border-t border-linka py-2">
            <div className="stitek px-4 pb-1 pt-2">Účet</div>
            {!UCTY_ZAPNUTE ? (
              <p className="px-4 pb-2 text-male leading-relaxed text-tlum">Účty a upozornění zatím neběží. RSS funguje bez účtu.</p>
            ) : nacita ? (
              <p className="px-4 pb-2 text-male text-tlum">Ověřuji přihlášení…</p>
            ) : ucet ? (
              <ul>
                <li>
                  <Link href="/ucet/" onClick={zavri} className={RADEK}>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-plocha2 text-akcent"><Ikona nazev="uzivatel" velikost={17} tah={1.8} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{ROLE[ucet.role].nazev}</span>
                      <span className="block text-drobne text-tlum">upozornění a nastavení · #{ucet.id.slice(0, 8)}</span>
                    </span>
                    <Ikona nazev="nahoru" velikost={13} tah={2} trida="shrink-0 rotate-90 text-tlum2" />
                  </Link>
                </li>
                {(ucet.role === "izs" || ucet.role === "admin") && (
                  <li><Link href="/izs/" onClick={zavri} className={RADEK}><span className="w-9" /> Zprávy partnera IZS</Link></li>
                )}
                {ucet.role === "admin" && (
                  <li><Link href="/sprava/" onClick={zavri} className={RADEK}><span className="w-9" /> Správa — co čeká na rozhodnutí, oznámení</Link></li>
                )}
                <li>
                  <button type="button" onClick={() => odhlasit()} className={`${RADEK} w-full text-left text-tlum`}><span className="w-9" /> Odhlásit z tohoto zařízení</button>
                </li>
              </ul>
            ) : (
              <Link href="/ucet/" onClick={zavri} className={RADEK}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-plocha2 text-akcent"><Ikona nazev="zamek" velikost={17} tah={1.8} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">Přihlásit nebo založit účet</span>
                  <span className="block text-drobne text-tlum">bez jména a e-mailu, passkey v zařízení</span>
                </span>
                <Ikona nazev="nahoru" velikost={13} tah={2} trida="shrink-0 rotate-90 text-tlum2" />
              </Link>
            )}
          </section>

          {/* další stránky */}
          <nav aria-label="Další stránky" className="border-t border-linka py-2">
            <div className="stitek px-4 pb-1 pt-2">Další</div>
            <ul className="grid grid-cols-2">
              {DALSI_STRANKY.map((o) => (
                <li key={o.href}>
                  <Link href={o.href} onClick={zavri} className="flex min-h-[40px] items-center px-4 text-zaklad text-tlum hover:bg-plocha hover:text-inkoust">{o.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Vzhled a pohyb i tady (23. 12. 2026): přepínač byl jen v patičce, kam na telefonu nikdo nedojde. */}
          <section aria-label="Vzhled" className="flex flex-wrap items-center justify-between gap-x-4 border-t border-linka px-4 py-2">
            <PrepinacMotivu vMenu />
            <PrepinacPohybu vMenu />
          </section>

          {/* odběr — Telegram nahoře, ostatní kanály pod ním */}
          <section aria-label="Odběr" className="border-t border-linka px-4 py-3">
            <div className="stitek mb-2">Odběr upozornění</div>
            {/* Upozornění přímo z webové aplikace (29. 9. 2026) — bez Telegramu, bez čísla. */}
            <Link
              href="/upozorneni/"
              onClick={zavri}
              className="mb-1.5 flex min-h-[60px] items-center gap-3 rounded-[18px] border border-akcent/55 bg-akcent/12 px-3.5 transition-colors hover:bg-akcent/20"
            >
              <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-akcent text-papir"><Ikona nazev="zvonek" velikost={16} tah={2} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-zaklad font-bold text-inkoust">Upozornění v telefonu</span>
                <span className="block text-drobne leading-snug text-tlum">bez aplikace z obchodu a bez telefonního čísla</span>
              </span>
            </Link>
            {KANALY.telegram ? (
              <a
                href={KANALY.telegram}
                target="_blank"
                rel="nofollow noopener noreferrer"
                data-zapojeni="telegram"
                className="flex min-h-[60px] items-center gap-3 rounded-[18px] border border-akcent/55 bg-akcent/12 px-3.5 transition-colors hover:bg-akcent/20"
              >
                <ZnackaKanalu znacka="telegram" velikost={30} />
                <span className="min-w-0 flex-1">
                  <span className="block text-zaklad font-bold text-inkoust">Telegram — urgentní upozornění</span>
                  <span className="block text-drobne leading-snug text-tlum">jen změny, kvůli kterým byste jednali jinak</span>
                </span>
                <Ikona nazev="nahoru" velikost={13} tah={2} trida="shrink-0 rotate-45 text-akcent" />
              </a>
            ) : (
              <span className="flex min-h-[60px] items-center gap-3 rounded-[18px] border border-dashed border-linka px-3.5">
                <ZnackaKanalu znacka="telegram" velikost={30} tlumena />
                <span className="text-male text-tlum">Telegram — připravujeme</span>
              </span>
            )}
            {/*
              Jen kanály, které opravdu běží. Mřížka s šedými dlaždicemi
              „připravujeme“ slibovala sítě, které nemáme.
            */}
            {KANALY_PANEL.some((k) => k.klic !== "telegram" && KANALY[k.klic]) && (
            <ul className="mt-2 grid grid-cols-3 gap-1.5">
              {KANALY_PANEL.filter((k) => k.klic !== "telegram" && KANALY[k.klic]).map((k) => {
                const url = KANALY[k.klic];
                return (
                  <li key={k.klic}>
                    {url ? (
                      <a href={url} target="_blank" rel="nofollow noopener noreferrer" className="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[18px] border border-linka px-1 text-center transition-colors hover:border-akcent">
                        <ZnackaKanalu znacka={k.klic} velikost={22} />
                        <span className="text-mikro font-semibold text-inkoust">{k.nazev}</span>
                      </a>
                    ) : (
                      <span className="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[18px] border border-dashed border-linka px-1 text-center opacity-80">
                        <ZnackaKanalu znacka={k.klic} velikost={22} tlumena />
                        <span className="text-mikro font-semibold text-tlum">{k.nazev}</span>
                        <span className="text-mikro leading-none text-tlum2">připravujeme</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            )}
            <div className="mt-1.5 flex items-center justify-between gap-3 text-male">
              <Tlacitko kam="/feed.xml" varianta="tichy" velikost="s" ikona="rss" trida="!text-akcent hover:!text-akcent-svetla">RSS — odběr ve čtečce</Tlacitko>
              <Link href="/odber/" onClick={zavri} className="text-tlum hover:text-inkoust">jak to funguje →</Link>
            </div>
          </section>

          {/* komunita — až poběží */}
          {SPUSTENO.komunita && (
            <section aria-label="Komunita" className="border-t border-linka px-4 py-3">
              <div className="stitek mb-2">Komunita</div>
              <KruhyKomunity onKlik={zavri} />
            </section>
          )}

          {/* podpora a aplikace */}
          <section aria-label="Podpora a aplikace" className="border-t border-linka px-4 py-3">
            <div className="stitek mb-2">Podpora provozu</div>
            {BUY_ME_A_COFFEE_URL ? (
              <a
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="flex min-h-[52px] items-center gap-3 rounded-[18px] border border-jantar/50 bg-jantar/10 px-3.5 transition-colors hover:bg-jantar/18"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-jantar/20 text-jantar"><Ikona nazev="kava" velikost={17} tah={1.9} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-zaklad font-bold text-inkoust">Buy me a coffee</span>
                  <span className="block text-drobne text-tlum">jednorázově, bez účtu</span>
                </span>
              </a>
            ) : (
              <Link href="/podporit/" onClick={zavri} className="flex min-h-[52px] items-center gap-3 rounded-[18px] border border-linka px-3.5 transition-colors hover:border-akcent">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-plocha2 text-jantar"><Ikona nazev="kava" velikost={17} tah={1.9} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-zaklad font-bold text-inkoust">Podpořit provoz</span>
                  <span className="block text-drobne text-tlum">káva nebo zpráva</span>
                </span>
              </Link>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-male">
              <span className="flex items-center gap-2 text-tlum"><Ikona nazev="instalace" velikost={14} tah={2} /> Aplikace</span>
              <span className="min-w-0 flex-1"><TlacitkoInstalace /></span>
            </div>
          </section>

          {/* úřední odkazy */}
          <details className="group border-t border-linka">
            <summary className="flex min-h-[44px] cursor-pointer items-center justify-between px-4 text-zaklad font-semibold text-inkoust hover:bg-plocha">
              Úřední odkazy
              <Ikona nazev="dolu" velikost={13} tah={2} trida="text-tlum2 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="pb-2">
              {POMOCNIK.map((p) => (
                <li key={p.url}>
                  <a href={p.url} target="_blank" rel="nofollow noopener noreferrer" className="block px-4 py-2 hover:bg-plocha">
                    <span className="block text-zaklad font-semibold text-inkoust">{p.nazev}</span>
                    <span className="block text-drobne leading-snug text-tlum">{p.popis}</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
          {/*
            Co naladit a co dělat v krizi (5. 11. 2026, provozovatelka: nad tísňová čísla, podle kraje,
            bez zjišťování polohy). Na konci posouvatelného seznamu, těsně nad pevným pásem s čísly.
            9. 11. 2026: dřív byl v pevném pásu dole — s kraji a scénáři byl tak vysoký, že vytlačil
            celý seznam stránek a z menu zbyl useknutý první řádek.
          */}
          <div className="mt-2 border-t border-linka px-4 pt-4">
            <CoNaladitVMenu />
          </div>
        </div>

        {/* tísňová čísla a zavření — vždy dole, jen nízký pás: seznam nad ním musí zůstat vidět */}
        <div className="shrink-0 border-t border-linka px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          {/*
            Druhé tlačítko Zavřít, na dosah palce (26. 9. 2026): horní křížek
            byl na některých telefonech pod stavovým řádkem nebo mimo dosah
            a menu nešlo zavřít jinak než klepnutím mimo panel.
          */}
          <button type="button" onClick={zavri} className="mb-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-linka text-zaklad font-semibold text-inkoust transition-colors hover:border-akcent">
            <Ikona nazev="krizek" velikost={15} tah={2} /> Zavřít menu
          </button>
          {/* Tísňové linky jsou pro ohrožení života, zdraví a majetku; při výpadku nebo pro informace je nezahlcovat (5. 11. 2026). */}
          <div className="stitek mb-0.5">Nezahlcujte tato čísla</div>
          <p className="mb-1.5 text-mikro leading-snug text-tlum2">Jen při ohrožení života, zdraví nebo majetku. Informace hledejte ve vysílání výše.</p>
          <div className="grid grid-cols-4 gap-2">
            {TISNOVA.map((t) => (
              <a key={t.cislo} href={`tel:${t.cislo}`} title={t.popis} className="rounded-[12px] border border-linka py-1.5 text-center hover:border-akcent">
                <span className="cislice block text-velke font-bold text-inkoust">{t.cislo}</span>
                <span className="block text-mikro text-tlum2">{t.popis.split(" ")[0]}</span>
              </a>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
