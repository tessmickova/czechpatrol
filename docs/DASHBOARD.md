# Úvod jako přehled pro každého v Česku

Jak má úvodní stránka vypadat, z čeho se staví box, jakými slovy mluví a odkud
bere data. Platí od 22. 12. 2026 pro úvod i pro ostatní stránky.

> **Zadání provozovatelky (22. 12. 2026):** „Design ponechej a brand taky ale
> pokyny k tvorbě boxu, přehlednosti a inspiraci si vem z [jiného projektu]
> a pojdme z toho konečně udělat seriózní stránku přehlednou která působí jako
> Dashboard pro každého občana ČR a slouží společnosti“

Co to znamená:

- **Zůstává vzhled značky:** tmavý podklad, jedna červená, radarová značka,
  Archivo a IBM Plex Mono, zaoblení 22 px, klidný tón (`docs/ZNACKA.md`).
- **Mění se stavba:** co je na stránce, v jakém pořadí, jak se dělá box
  a jakými slovy mluví.
- **Cíl:** člověk v Česku, i senior na telefonu, i vyděšený ve dvě ráno, do pěti
  vteřin ví, jestli se ho něco týká, co platí, co funguje a co má udělat.
  A věří tomu, protože vidí, odkud to je.

---

## 1. Šest otázek, na které úvod odpovídá

Co na žádnou z nich neodpovídá, na úvod nepatří. Má svou stránku a na úvodu
nejvýš řádek s odkazem.

| # | Otázka člověka | Box | Odkud jsou data |
|---|---|---|---|
| 1 | Týká se něco mě a mého kraje? | **Úřední výstrahy** | `data/vystrahy-chmi.json`, `data/vystraha.json` |
| 2 | Co úředně platí? | **Co úředně platí** | `data/pravni-stav.json`, `data/nato.json`, stav zdrojů |
| 3 | Fungují základní věci? | **Co funguje** | `data/provoz.json`, `data/vypadky-uradu.json`, `data/sluzby.json`, `data/palivo.json` |
| 4 | Co se stalo důležitého? | **Co se stalo** | `data/incidenty.json`, `data/kandidati.json` |
| 5 | Co mám udělat? | **Když jde o život**, **Připravte se v klidu** | `data/krizove-vysilani.json`, `/letaky/`, `/pripravenost/` |
| 6 | Jak to víte a jak se to dozvím? | **Jak to víme**, odběr v panelu | `data/fronta/zdroje-stav.json`, `src/config/web.ts` |

---

## 2. Kostra úvodu

Telefon čte shora dolů, počítač má dva sloupce. Pořadí v kódu je pořadí na
telefonu, takže klávesnice i čtečka jdou stejně jako oko.

```
 TELEFON                         POČÍTAČ (od 1024 px)
 ┌───────────────────────┐       ┌──────────────────────────────┬───────────────┐
 │ nadpis + jedna věta   │       │ nadpis + jedna věta          │               │
 ├───────────────────────┤       ├──────────────────────────────┼───────────────┤
 │ DNES V ČESKU          │       │ DNES V ČESKU                 │ Co úředně     │
 │ kraj, čtyři odpovědi  │       │ kraj, čtyři odpovědi, odběr  │ platí         │
 │ odběr                 │       ├──────────────────────────────┤               │
 ├───────────────────────┤       │ Úřední výstrahy              ├───────────────┤
 │ Úřední výstrahy       │       ├──────────────────────────────┤ Co funguje    │
 │ Co se stalo           │       │ Co se stalo                  │               │
 │ Když jde o život      │       │ (přepínač: důležité, Česko,  ├───────────────┤
 │ Co úředně platí       │       │  Evropa, hranice NATO, moře) │ Podvody       │
 │ Co funguje            │       │                              │ a falešné     │
 │ Podvody a falešné     │       ├──────────────────────────────┤ zprávy        │
 │ Jak to víme           │       │ Když jde o život             ├───────────────┤
 │                       │       │                              │ Jak to víme   │
 ├───────────────────────┤       ├──────────────────────────────┴───────────────┤
 │ Připravte se v klidu  │       │ Připravte se v klidu: tři kroky              │
 │ Kam dál               │       │ Kam dál: rozcestník podle cíle člověka       │
 └───────────────────────┘       └──────────────────────────────────────────────┘
```

**Dnes v Česku** je jediný výrazný panel stránky. Čtyři řádky, čtyři odpovědi
slovem, každý řádek vede na svůj box níž. Kdo přečte jen panel, ví to hlavní.
Pod řádky je jediná hlavní akce obrazovky (odběr na Telegramu) a věta
„V ohrožení života volejte 112“.

**Prázdný box výstrah je krátký, plný je dlouhý.** Když ČHMÚ nic nevydal, box
má tři řádky. Když platí výstraha, je hned pod panelem se stupněm, platností
a místy v kraji.

**Na telefonu se ukazuje míň, ne menším písmem.** Z každé skupiny událostí tři
řádky, z úředního stavu jen odpověď; zbytek je na jedno klepnutí. Celý panel
Dnes v Česku se vejde na první obrazovku telefonu (390 × 844).

**Ostatní stránky** mají v postranním sloupci malý panel Dnes v Česku se stejnými
odpověďmi ze stejného výpočtu (`src/components/uvod/sidebar.tsx`).

---

## 3. Jak se staví box

Stavebnice je v `src/components/box.tsx`. Nový box se skládá z ní, nekreslí se
vlastní.

```
 ┌──────────────────────────────────────────────────────────────┐
 │ (ikona)  Co úředně platí                       čteno 18:30   │  hlavička
 │                                                              │
 │ Žádné mimořádné opatření jsme na úředních webech nenašli.    │  odpověď
 │ Přečteno: vláda, Sněmovna. Nejde načíst: Senát od 20. 11.    │  z čeho to víme
 │                                                              │
 │ Vyhlášení jsme nenašli                                       │  návěští skupiny
 │ ──────────────────────────────────────────────────────────── │
 │ Nouzový stav                                              ›  │  řádek
 │ ──────────────────────────────────────────────────────────── │
 │ Mobilizace                                                ›  │
 │                                                              │
 │ Všechny úřední zdroje →                                      │  nejvýš jedna akce
 └──────────────────────────────────────────────────────────────┘
```

1. **Jeden box = jedna otázka.** Nadpis je běžná věta nebo téma, 20 px, tučně,
   barvou textu. Ne verzálky, ne mono, ne červeně. Značku nese ikona v červeném
   kroužku. Vpravo na téže lince nejvýš jeden údaj (čas, počet), tlumeně.
2. **Odpověď dřív než text.** Hned pod nadpisem je jedna věta, která odpovídá.
   Teprve pod ní je, z čeho to víme, a podrobnosti.
3. **Uvnitř řádky, ne karty v kartě.** Řádky dělí vlasová linka. Stavba řádku je
   pevná: ikona nebo vlajka, název tučně s tlumeným doplňkem pod ním, stav
   slovem, šipka. Klikací je celý řádek, výška aspoň 52 px. V úzkém boxu stojí
   stav pod názvem (řídí to šířka boxu, ne okna).
4. **Stav se neopakuje.** Když má šest položek stejný stav, řekne ho jednou
   návěští skupiny nad nimi („Vyhlášení jsme nenašli“), ne šestkrát každý řádek.
5. **Klid je obyčejný text.** Tečku a tučné slovo má jen to, co vyžaduje
   pozornost. Význam nese vždy slovo, tečka ho jen ukazuje.
6. **Jedna hlavní akce na obrazovku, nejvýš jedna v boxu.** Je dole a je to
   odkaz nebo pilulka, ne druhý nadpis.
7. **Verzálky a mono** patří jen štítku značky a hlavní navigaci. Návěští skupiny
   je běžná věta, 13,5 px, tlumeně.
8. **Rytmus:** uvnitř boxu 24 px (telefon 18), mezi boxy 20, mezi sekcemi 56–80.
9. **Sekce se poznají na první pohled.** Panel, seznam, tři očíslované kroky
   a tichý blok mají jiný tvar. Žádné řady stejných karet.
10. **Prázdný stav vysvětluje, co znamená a co dál.** Chybový stav říká, co se
    nepodařilo, odkdy a kde se to dá ověřit. Tyhle dva stavy se nikdy nespojují.
11. **U řazení je „proč“.** „Důležité“ bez důvodu je jen další štítek.
12. **Číslo bez významu na úvod nepatří.** „80 zachyceno, 6 ověřeno“ je zpráva
    pro nás, ne pro čtenáře.
13. **Co je jen v ⓘ, to nikdo neví.** Za tři měsíce se otevřelo čtrnáctkrát.
    Podstatné je v textu, ⓘ jen doplňuje.

**Z čeho skládat** (`src/components/box.tsx`):

| Dílek | K čemu |
|---|---|
| `Box` | nadpis, údaj vpravo, odpověď, doplněk, akce; `tvar`: `box`, `panel` (jediný na stránce), `tichy` |
| `Radky` | skupina řádků s návěštím |
| `Radek` | řádek, který někam vede |
| `RadekRozbal` | řádek, který rozbalí podrobnosti na místě |
| `Stav` | stav slovem; tečka jen u `pozor`, `vazne`, `nevime` |
| `AkceBoxu` | jediná akce boxu |

| Velikost | Kde |
|---|---|
| 27–42 px | nadpis stránky a sekce (`.titul-sekce`) |
| 20 px | nadpis boxu (`.nadpis-boxu`) |
| 17 px | odpověď |
| 16 px | název řádku |
| 15 px | text a doplněk |
| 13,5 px | čas, zdroj, návěští skupiny. Menší text na čtení není. |

---

## 4. Co víme a co smíme napsat

Z toho, že jsme nic nenašli, neplyne, že nic není. Web proto rozlišuje čtyři
situace a každá má vlastní slova.

| Co víme | Napíšeme | Nenapíšeme |
|---|---|---|
| Úřední zdroj to potvrzuje | „Platí: nouzový stav“ + odkaz na vyhlášení | „pravděpodobně platí“ |
| Zdroje jsme přečetli, nic v nich není | „Žádné mimořádné opatření jsme na úředních webech nenašli“ + které weby | „nic neplatí“, „klid“, „v normálu“ |
| Část zdrojů nejde načíst | totéž + „Nejde načíst: Senát od 20. 11.“ | „bez údaje“ u všeho |
| Nic jsme nepřečetli, nebo je kontrola stará | „Teď to neověříme“ + kdy naposledy a kam se podívat | poslední známý stav bez data |

**Výstrahy ČHMÚ** jsou jediný úplný seznam, který čteme. U nich smíme napsat
„ČHMÚ teď pro tento kraj výstrahu nemá“, ale jen když se seznam podařilo načíst
v mezích `data/cerstvost-zdroju.json`.

**Zakázané formulace** (`ZAKAZANE_FORMULACE` v `src/lib/prehled/texty.ts`) hlídá
test `testy/zakazane-formulace.test.ts` ve všech textech rozhraní: „jste
v bezpečí“, „nic vám nehrozí“, „upozorníme vás“ a další. Doručení upozornění
zaručit neumíme, tak ho neslibujeme.

**Slova, která na web nepatří:** sběr, fronta, zachyceno, signál, kandidát,
nedoloženo u úředních stavů. Čtenář neví, jak web funguje uvnitř, a nepotřebuje
to vědět.

**Čas** je vždy absolutní („čteno 18:30“, „platí do středy 23. 12. 10:00“).
„Před 25 minutami“ smí být jen doplněk.

---

## 5. Můj kraj

Jedna volba pro celý web: výstrahy, kmitočet rozhlasu i výpadky úřadů.

- Nabídka je v panelu Dnes v Česku (na úvodu i ve sloupci). Výchozí je „Celé
  Česko“; kraj se nikdy nedomýšlí.
- Web nezjišťuje polohu. Volba zůstává v prohlížeči (`czechpatrol.kraj`)
  a nikam se neposílá.
- Když ČHMÚ jmenuje jen část kraje, web vypíše místa podle vydavatele a jestli
  mezi ně člověk patří, nechá na něm.
- Kód: `src/lib/kraje.ts` (názvy a pády), `src/lib/kraj-klient.ts` (volba).

---

## 6. Jeden zdroj pravdy

Tentýž údaj se na úvodu nesmí objevit dvakrát s jiným výsledkem. Do 22. 12. byly
„hranice“ na jedné obrazovce současně „aktuálnost neověřena“ a „běžně“.

- Vycestování a hranice jsou jen v boxu **Co úředně platí**.
- Elektřina, plyn, palivo, banky, sítě, doprava a školy jen v **Co funguje**.
- **Vazba události na službu je výslovná.** Záznam může nést pole
  `sluzby: ["palivo"]`; řádek „Palivo“ pak na událost odkáže. Nikdy se to
  nehádá z textu. Vyplňuje ho člověk, který záznam zveřejňuje.
- Počítají se **události, ne články.** Čtyři zprávy o jednom útoku na jednu
  banku jsou jedna událost se čtyřmi zdroji.

---

## 7. Navigace podle cílů

Menu odpovídá na to, proč člověk přišel, ne na to, jak je web rozdělený. Pořadí
v hlavičce i v postranním menu: Přehled, Události, Připravenost, Manipulace,
Země, Analýzy, Zkušenosti. Na konci úvodu je rozcestník „Co potřebujete?“
(`src/components/uvod/kam-dal.tsx`):

| Člověk chce | Stránka |
|---|---|
| dohledat, co se stalo | Události |
| připravit domácnost | Připravenost |
| poznat manipulaci | Manipulace |
| zjistit, co dělat při útoku | Typy útoků |
| podívat se na jinou zemi | Země |
| pochopit souvislosti | Analýzy |
| poučit se z Ukrajiny | Zkušenosti |
| nahlásit, co chybí | Zapojit se |

Pořadí se mění podle měření, ne podle dojmu. Spodní lišta telefonu má Analýzy,
ne Manipulaci, protože je lidé otevírají pětkrát častěji (73 proti 14 zobrazení,
25. 9. – 22. 12. 2026).

---

## 8. Než to půjde ven

```bash
npx tsc --noEmit
npx vitest run
npm run -s kontrola:data          # 0 chyb
NEXT_PUBLIC_API_URL=https://api.czechpatrol.cz npx next build
```

A očima, na sestaveném webu:

- [ ] 320, 390, 768, 1024 a 1440 px bez vodorovného posouvání.
- [ ] První obrazovka telefonu odpovídá na všechny čtyři řádky panelu.
- [ ] S výstrahou i bez ní, se zvoleným krajem i bez něj, s nefunkčním zdrojem.
- [ ] Celý úvod jde projít klávesnicí, fokus je vidět, dotykové cíle mají 44 px.
- [ ] Žádný údaj není na stránce dvakrát s jiným výsledkem.
- [ ] Žádný nadpis boxu ve verzálkách, žádná karta v kartě.
- [ ] Každý odkaz někam vede a každé číslo má význam.

---

## 9. Z čeho návrh vychází

### Měření webu, 25. 9. – 22. 12. 2026

- 87 % lidí přichází z telefonu a 86 % jejich klepnutí je v horních 40 % úvodu.
- Kliká se na řádky zpráv, navigaci, přípravu a stavové boxy.
- ⓘ se za tři měsíce otevřelo čtrnáctkrát.

### Stav úvodu před přestavbou (změřeno 22. 12. 2026)

| Co | Telefon 390 px | Počítač 1440 px |
|---|---|---|
| výška stránky | 5 484 px | 5 439 px |
| nadpisy boxů | 8, všechny 12,5 px | 17, všechny 12,5 px |
| klikací cíle pod 44 px | 63 ze 103 | 129 z 279 |

Věcné chyby, které přestavba odstraňuje:

- **Úřední výstrahy ČHMÚ web četl, ale neukazoval.** Od 6. do 21. 12. platily
  výstrahy na povodně, silný vítr, sníh i náledí.
- Šest ze sedmi úředních položek hlásilo „bez údaje“, protože nešel načíst web
  Senátu (od 20. 11.) a ministerstva vnitra (od 10. 12.). Že vláda i Sněmovna
  odpověděly, se člověk nedozvěděl.
- „Útok na banky ×4“ byly čtyři články o jednom útoku.
- Palivo bylo „běžně“ vedle zprávy o omezení velkoobchodu Orlenu v Česku.
- Největší plochu úvodu zabíraly zprávy v rumunštině, polštině a němčině.

### Vzory z ciziny

| Vzor | Kde | Co si bereme |
|---|---|---|
| „There are no current alerts“ a hned odkaz na minulé | [GOV.UK Emergency Alerts](https://www.gov.uk/alerts/current-alerts) | prázdný stav je jedna věta |
| Nadpis stránky je rovnou stav: „No flood alerts or warnings“ | [Check for flooding](https://check-for-flooding.service.gov.uk/alerts-and-warnings) | odpověď místo názvu modulu |
| „Ingen aktive varsler“ a „Se tidligere varsler“ v hlavičce | [Nødvarsel, Norsko](https://www.nodvarsel.no/tidligere-varsler/) | stav je vidět z každé stránky |
| „Žádné zprávy“ a „Spojení přerušeno“ jsou dvě různá hlášení | [Alertswiss](https://www.alert.swiss/de/home.html) | prázdno není totéž co výpadek |
| Hotové je prostý text, štítek má jen to, co chybí | [GOV.UK, Task list](https://design-system.service.gov.uk/components/task-list/) | klid se nezvýrazňuje |

Znění ověřeno přes vyhledávač 22. 12. 2026, ne přímým čtením stránek.

---

## 10. Co z úvodu odešlo a kam

| Dřív na úvodu | Teď |
|---|---|
| Souhrn situace, Internet v Česku, Výpadky úřadů (tři boxy) | panel Dnes v Česku, Podvody a falešné zprávy, Co funguje |
| Signály z médií, Na hranicích, Mezinárodní vody (tři sloupce) | jeden box Co se stalo s přepínačem; pravidla řádků beze změny (`src/lib/uvod/radky.ts`) |
| Úřední stav v Česku (mřížka dlaždic), Dodávky a služby | Co úředně platí, Co funguje |
| Co naladit, scénáře | Když jde o život |
| Tipy k přípravě, AI radí | Připravte se v klidu |
| Zásahy složek | stránka Události |
| Co se změnilo | stránka Vývoj |
| Karusel manipulací, Zapojit se | jejich vlastní stránky, vede na ně rozcestník |
| Mimořádná schůze Parlamentu, pohotovost NATO, evakuace, východní křídlo | zůstávají v datech; na úvodu se objeví, jen když začnou platit |

**Skryté, ale hotové:** ukazatel „Situace teď“ (`src/components/situace-ted.tsx`,
přepínač `SPUSTENO.situaceTed`). Skrytý od 19. 11. 2026, protože při málo
ověřených případech ukazoval samé nuly. Kam se má vrátit, je otevřená otázka.

---

## 11. Kde je co v kódu

| Kde | Co |
|---|---|
| `src/app/page.tsx` | vstupy z dat (server) |
| `src/lib/uvod/data-uvodu.ts` | výtah úředních položek, služeb a událostí s vazbou na službu (server) |
| `src/lib/uvod/klient.ts` | výpočet přehledu dne v prohlížeči, společný pro úvod i sloupec |
| `src/lib/uvod/vystrahy.ts`, `uredni.ts`, `sluzby-uvodu.ts` | pravidla a texty boxů, čisté funkce |
| `src/lib/uvod/radky.ts` | události: seskupení, důležitost, naléhavost, pořadí |
| `src/lib/kraje.ts`, `kraj-klient.ts` | kraje, pády, volba |
| `src/components/box.tsx` | stavebnice |
| `src/components/uvod/` | boxy úvodu a postranní sloupec |
| `testy/uvod.test.ts`, `testy/zakazane-formulace.test.ts` | co nesmí splést člověka |
