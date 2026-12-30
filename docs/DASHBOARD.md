# Úvod jako tabule stavů

> **30. 12. 2026:** místo jednoho velkého verdiktu jsou vedle mapy tři hlavní události a nadpis
> „Váš osobní přehled místo paniky“. Pod mapou je zmenšené Co dělat, kroky se rozbalí po klepnutí, a hned za ním události a služby.
> Mapa ukazuje celou Evropu: neověřený skutek má čárkovanou značku, zadržení je napsané slovem.
> Počasí je jen v dlaždici nahoře. Kde se části níž liší, platí tohle.

Jak má úvodní stránka vypadat, co na ní musí být vidět za vteřinu, odkud bere
data a co smí tvrdit. Platí od 23. 12. 2026, pořadí částí od 24. 12. večer: nahoře
stojí pokyny úřadů, pod nimi tipy a teprve potom tabule s mapou. Část 5 (box)
platí i pro ostatní stránky. Co má přijít dál, je v `docs/PREDANI-2026-12-24.md`.

**Zadání provozovatelky (22.–23. 12. 2026), zkráceně:**

- Vážná a přehledná stránka, která slouží každému v Česku. Značka zůstává.
- Kdo přijde poprvé, má za vteřinu pochopit, co se ve které oblasti děje, jak
  moc a jestli je to riziko. Ukazovat stavy, ne články: grafika, ikony, vlajky,
  červené akce, plynulý pohyb, vysoká rychlost.
- Důležité a nejnovější zprávy mají být vidět dřív. Úvod má dávat smysl člověku
  v krizi, komunitě připravenosti i běžnému občanovi, a obstát před hasiči,
  armádou a státní správou.
- Tón je neutrální ke všem státům, nikoho nevyzývá a na nic nestraší. Web se
  nejmenuje „hlídka“.
- O zdrojích, které se nepodařilo načíst, se na webu nepíše.
- Texty se řídí opravami copywriterky: méně slov, lidský jazyk, tatáž zpráva
  jednou, motto „Přehled namísto paniky“.

Z toho plyne jedno pravidlo: **stav se ukazuje, text ho jen doplňuje.**

---

## 1. Co musí být vidět za vteřinu

| Otázka | Čím se odpovídá | Odkud |
|---|---|---|
| Co je v Česku nejvážnější a jak to je teď? | **verdikt**: událost, kdy se stala, současný stav | nejzávažnější doložená událost za 14 dní |
| Jak moc? | **stupnice** o čtyřech dílech: nízká, střední, vysoká, vážná; „Naše hodnocení: 3. stupeň ze 4“ | závažnost té události |
| Kde dalšího se něco děje? | **mapa**: vlajka a jméno země, ikona oblasti, barva míry | doložené události za 14 dní |
| Co mám udělat? | **úplně nahoře**: kroky podle situace | pokyny úřadů (`src/lib/pokyny.ts`) |
| Funguje elektřina, palivo, banky? | **ikony služeb** hned pod tabulí | hlášení úřadů a provozovatelů |

Teprve potom události, návody a zbytek. Co na žádnou otázku neodpovídá, na úvod
nepatří.

---

## 2. Kostra úvodu

```
 pruhy (jen když platí)   starý přehled · vyhlášené opatření · mimořádný signál
 PRÁVĚ TEĎ                červené „Něco se děje? Co dělat“ · zprávy · služby · počasí
 VERDIKT, dvě zprávy      | MAPA s počtem nových událostí a filtrem oblastí na kraji
 ÚŘEDNÍ VÝSTRAHY          | jen když platí
 ------------------------------------------------------------------
 CO DĚLAT, KDYŽ SE NĚCO STANE
 12 situací + 4 odkazy    | PLAKÁT: název, 3–4 kroky s piktogramem, zdroj
 kdy volat a kdy ne       | 112 · 150 · 155 · 158
 KALKULAČKA ODOLNOSTI     | PRŮVODCE PŘIPRAVENOSTÍ: dvě karty s pohyblivým obrázkem
 OTÁZKA DNE               | JAK JE U VÁS: anonymní součty po krajích
 UDÁLOSTI, filtry a seznam              | SLUŽBY · OPATŘENÍ STÁTU · PODVODY
 CO SE HODÍ MÍT DOMA      kolik už mám · čtyři zásoby · tlačítka: celý seznam, kalkulačka, průvodce · tipy
 KAM DÁL                  čtyři odkazy
```

**Domovská obrazovka tabletu** (24. 12. 2026, provozovatelka: „větší piktogramy
a spíše uspořádané jako na tabletu, praktičtější a zajímavější rozložení“):

- vše, na co se klepe kvůli stavu nebo návodu, je dlaždice `.app`: velký piktogram,
  pod ním jméno, případně stav. Jiný tvar dlaždice se nezavádí,
- piktogramy jsou vlastní plná sada `src/components/piktogram.tsx`: tělo barvou
  textu, podstatná část červeně, přeškrtnutí znamená „tohle ne“ nebo „nejde to“.
  Tenké ikony (`ikony.tsx`) zůstávají pro ovládání a malé velikosti,
- **plakát s kroky je jediná plocha v opačných barvách**; barvu má i vybraná
  dlaždice, aby bylo vidět, co patří k sobě,
- kde nic není, je piktogram šedý; barvu a odznak `!` má jen to, u čeho něco je,
- pod kroky jsou nejvýš tři tlačítka (`akce-pokynu.tsx`): **Co naladit** (jediné červené),
  **Kontakty v krizi**, **Co dál** se vším ostatním, co web umí; **Nákup** na Rohlíku má tlačítko
  jen tam, kde jde proud a úřady neříkají zůstat uvnitř nebo odejít, jinak stojí v Co dál
  s poznámkou „až nebezpečí pomine“ (`src/lib/kontakty-krize.ts`, hlídá test),
- Kontakty v krizi neobsahují tísňová čísla; ta stojí zvlášť a mají zůstat volná,
- na telefonu klepnutí na situaci posune stránku ke krokům,
- odškrtnuté zásoby sdílejí úložiště se seznamy na `/odolnost/` (`seznamy-mam.ts`)
  a neopouštějí zařízení. Počítadlo netvrdí, že je domácnost připravená,
- verdikt stojí vedle mapy, ne na ní.
- **první je dění, ne pokyny** (24. 12. 2026, provozovatelka: „nechceme působit jako další
  úřední web“). Mapa s hlavními zprávami stojí hned pod lištou Právě teď, pokyny pod ní.
  V nouzi k nim vede červené tlačítko nahoře; při mimořádném signálu jdou pokyny první samy,
- monitoring a rozcestník mají dlaždice na šířku (`.radek`), aby se vešly vedle událostí,
- slovo „Mapa“ samo nic neřeklo (provozovatelka, 24. 12. 2026): odkaz na ni v dlaždicích je její zmenšenina
  a kolečko s počtem událostí za 24 hodin (`nove.ts`). Není to počet nepřečtených,
- poslední řada dlaždic vede na mapu, zprávy, služby a přípravu; má o odstín světlejší plochu,
- velké karty (`velke-karty.tsx`) vyprávějí obrázkem: zásoby docházejí a okna hasnou, věci se odškrtnou
  a štít se zavře. Výšky sloupců nic neměří, proto u nich nejsou čísla; nic neblikne,
- **provozovatelka nemoderuje**: nic, co by někdo musel denně schvalovat nebo psát, na web nepatří.
  Hlas lidí jsou jen hotové odpovědi (`api/src/soucty.ts`); siréna ani útok v nabídce nejsou,
  kvůli falešnému poplachu. Kraj pod prahem se neukáže a čísla nevstupují do hodnocení,
- otázka dne stojí jen na doložených kampaních a vynechaný den nic nemaže,
- `/tyden/` se skládá sám a musí se vytisknout na jednu A4,
- fakt záznamu „V Česku: …“ má před dvojtečkou, čeho se týká; detail z toho udělá nadpis bodu,
- **otázky, které zůstanou v hlavě** (`src/lib/otazky.ts`): odpověď začíná jasným slovem,
  pak nejvýš dvě věty. Jedna stojí u verdiktu, tři u každé situace a tři v detailu události,
- mezery jsou tři: 12 px dlaždice, 24/32 px skupiny, 56/88 px mezi částmi (`uvod.tsx`),
- řádek Právě teď nic nového netvrdí, jen opakuje stav části, na kterou vede.

Zadání provozovatelky z 24. 12. 2026: nahoře, co dělat, když se něco stane
(konkrétní pokyny úřadů), pod tím mapa a zbytek; tipy od téhož dne až pod zprávami. Body jako na
billboardu, žádná zbytečná slova, kompaktně, ale ne natěsnaně.

**Pokyny a tipy se nemíchají.** V pokynech stojí jen to, co říká úřad, zkráceně
a s odkazem hned pod kroky; krok má jednu krátkou větu a nejvýš pár slov k tomu.
Nová situace potřebuje úřední zdroj, jinak patří do tipů. Tipy říkají, že je vybírá AI.

**K volání nevyzýváme.** Tísňové linky mají v krizi zůstat volné: čísla stojí až pod
kroky, bez červené plochy, a vedle nich, kdy volat a kdy ne. Situace myslí hlavně na
mimořádné události v bezpečnosti Česka, výpadky jdou až po nich.

Zprávy mají na úvodu **jediné místo**, seznam Události.

**V kódu** tabule je pořadí mapa, odběr, oblasti, podrobnosti, služby. Na telefonu
posune služby nahoru CSS; čtečka i klávesnice jdou všude stejnou cestou.

**První návštěva.** Lišta souhlasu s měřením přijede až po šesti vteřinách.
V první vteřině má člověk vidět, co se děje, ne otázku na cookies.

---

## 3. Tabule: verdikt, mapa, oblasti, události, světla

### Verdikt

`src/lib/uvod/verdikt.ts`. Přednost má v tomhle pořadí: starý přehled, vyhlášené
opatření, narušená služba, vážná událost v Česku, vysoká výstraha ČHMÚ, porada
NATO podle článku 4, událost aspoň střední závažnosti, nižší výstraha ČHMÚ.

1. **Nadpis je ta událost, ne název oblasti.** Skládá se z krátkého titulku
   záznamu: „Kyberútok na vnitro: doklady znovu fungují“ dá nadpis „Kyberútok na
   vnitro“ a pod něj „Stalo se 10. 12. Doklady znovu fungují.“ Kdo záznam píše,
   má proto před dvojtečku dát, co se stalo, a za ni, jak to je teď.
2. Nad nadpisem vždycky stojí, **ke kdy se vztahuje**. Událost stará dvanáct dní
   nesmí vypadat jako dnešní hrozba.
3. **Web nevaruje vlastními slovy.** Není varovný systém. Slovo „výstraha“ patří
   jen ČHMÚ.
4. U stupnice stojí **„Naše hodnocení“** a odkaz Jak hodnotíme. Není to úřední
   stupeň ohrožení. Má čtyři stejné díly; deset dílků vedle „3. stupeň ze 4“
   vypadalo jako chyba, číslo z deseti je v podrobnostech oblasti.
5. Datum je den, kdy se to **stalo**, ne kdy se to zjistilo.
6. Událost z verdiktu stojí i v seznamu Události: jen tam má místo na navazující
   zprávy a zdroje.

### Oblasti

Pět oblastí a počasí: **Kyberútoky, Výbuchy a sabotáže, Drony, Vojsko a hranice,
Energie.** Jmenují se stejně ve filtru mapy, v podrobnostech i v metodice. V kódu
jsou to fronty (`src/lib/uvod/fronty.ts`), na webu nikdy. Čtenáři je vysvětluje
`/metodika/#fronty`.

1. Míra je závažnost **nejzávažnější doložené události za 14 dní**. Vstupuje jen
   to, co smí hýbat i celkovou úrovní (`vstupujeDoHodnoceni`). Neověřená zpráva
   měřák nepohne.
2. **Česko a Evropa mají každá svou.** Měřák ukazuje Česko. Do Česka se počítá
   i útok jinde, když záznam doloženě nese dopad (`zasazeneZeme`). U závažnosti
   v Evropě stojí jen země, které ji opravdu mají: „Srbsko, Polsko: střední“
   nesmí přibrat Slovensko s nízkou.
3. Oblast určuje **skutek, ne souvislost**: dron nad přístavem je dron, i když
   nese kategorii NATO. Druhou oblast smí mít jen energie. Pravidlo je
   v `nastroje/fronty.mjs`; `npm run kontrola:data` podle něj upozorní na doložený
   případ, který nepatří nikam a na mapě by chyběl.
4. **„Výbuchy“ stojí před „sabotážemi“.** Výbuch v továrně, u kterého se příčina
   vyšetřuje, nesmí stát pod nápisem, který ji už zná.
5. „Bez události“ znamená, že za 14 dní nic doloženého nemáme. Je to šedý
   prázdný kroužek, nikdy zelená.
6. **Počasí** má vlastní stupnici: barvy výstrah ČHMÚ. S naší závažností se
   nesčítá. Jev a počet krajů vedle sebe patří k týmž výstrahám. Co začne
   zítra, neplatí dnes, a výhled není výstraha, ani když je pro jiný kraj.

### Vlajky

Vlajka říká, **kde** se to stalo, dřív než si to člověk přečte. Je to obrázek
(`public/vlajky.svg`), protože emoji vlajky Windows nekreslí.

- Vždycky se jménem země. Výjimky: víc zemí naráz (jména přečte čtečka) a česká
  vlajka v úzké dlaždici.
- Vlajka EU na webu není. Žádná vlajka neznamená „kdo za tím stojí“.

### Čísla

Každé číslo jde rozkliknout a ukáže přesně to, co počítá (provozovatelka, 24. 12.
2026): „nové události za 24 hodin“ u mapy, kolečko u Důležitých zpráv a počet od
minulé návštěvy přepnou seznam událostí na „Nové“. Pravidlo je v `src/lib/uvod/nove.ts`.

### Hlášení lidí

Jako ve Waze (provozovatelka, 25. 12. 2026): potíž nahlásí jeden, **potvrdí ji
ostatní**. Hlásí se okres a jedna ze tří potíží, před odesláním se web zeptá a hlas
jde vzít zpět. Lidem z téhož kraje se pod mapou ukáže otázka, vždy jen jedna. Na
mapu krajů a do analýz jde hlášení až se třemi hlasy z různých sítí; dvě „ne“ zavřou
vtip, po třech hodinách bez hlasu zhasne samo. Pravidla: `api/src/hlaseni.ts`.

### Telefon

Pořadí určila provozovatelka (24. 12. 2026): **mapa, řádek s nejvážnější zprávou,
co dělat.** Z verdiktu zůstane na telefonu název, datum a jedna otázka s odpovědí;
celek je v záznamu. Dlaždice „právě teď“ a shrnutí od AI jsou jen na počítači,
další zprávy a odběr stojí až za pokyny. Platné opatření, starý přehled
a úřední výstraha mají přednost i tady.

### Mapa

- Jen celé země. Nikdy místa, polohy ani pohyby (`docs/BEZPECNOST-OBSAHU.md`).
- Svítí země, kde se to stalo, i ta, na kterou to doloženě dopadlo. Kaliningrad
  svítí sám, ne s celým Ruskem.
- **Krym je Ukrajina.** Podklad Natural Earth ho kreslí jinak; nástroj
  `nastroje/mapa-evropy.mjs` to opravuje a hlídá to test.
- **Žádný paprsek, kruhy ani terč.** Kolem Česka vypadaly jako zaměřovač. Radar
  zůstává jen ve značce. Vojsko má ikonu hranice, ne tanku.
- Česko je na mapě vždycky, i když se ho vybraná oblast netýká.
- **Oblasti jsou filtr na kraji mapy, ne dlaždice pod ní** (provozovatelka,
  24. 12. 2026: „zbytečně se to ukazuje pod mapou“). Na počítači sloupek pěti ikon
  vlevo, na telefonu pruh ve stejném rámu. Klepnutí ukáže jen země té oblasti,
  druhé klepnutí vrátí všechny. Jméno a míra vybrané oblasti stojí u filtru.
  Počasí ve filtru není: má dlaždici nahoře a výstrahy vlastní část.
- Podrobnosti otevře klepnutí na značku nebo „Podrobnosti“ u filtru; událost země, na kterou se kleplo, je první. Escape je
  zavře a vrátí klávesnici, odkud přišla.

### Události

`BoxUdalosti` v `src/components/uvod/udalosti.tsx`. Výchozí pohled Důležité ukáže
nejdřív Česko, potom zahraničí, v každé skupině podle důležitosti. Naléhavá je
vždy první.

Řádek odpovídá v pořadí, v jakém se člověk ptá: **kde a kdy** (vlajka, země, den),
**co se stalo**, **je to ověřené**. Když je událost starší než poslední zpráva
o ní, stojí u ní datum události i „nově dnes 8:42“. Navazující zprávy stojí pod ní.

- **Doložená událost má řádek vždycky**, i když k ní žádná další zpráva nepřišla.
  Tabule nesmí hlásit vysokou závažnost a seznam pod ní „nic jsme nenašli“.
- Výhrůžka bombou, po které se nic nestalo, je po dvanácti hodinách běžná zpráva
  (`staraVyhruzka` v `src/lib/dulezitost.ts`).
- Jedna událost = jeden řádek, i když o ní píšou česky a anglicky. Spojí je
  předmět, jméno, stejný počet téhož („70 vojáků“) nebo totéž zadržení
  (`src/lib/signaly.ts`).
- **Zpráva o něčem jiném se připojit nesmí**, i když sdílí slovo. Jiné místo, jiná
  firma, jiný druh cíle (radnice, nemocnice, „několik měst“) nebo jiný počet
  zadržených je jiná událost. Počty a cíle čte z titulku `src/lib/pocty.ts`.
- Pod událostí nestojí předpověď, popření bez obvinění ani totéž podruhé z jiné
  redakce. Do počtu dalších zpráv se započítají.
- Slovo „vyhrožuje“ v jedné zprávě událost neschová. Za planou výhrůžku platí, jen
  když o ní mluví aspoň polovina titulků a nic se nestalo.

### Světla služeb a státu

`src/lib/uvod/stav-ceska.ts`. Stojí hned pod tabulí: po „co se děje“ přijde „a funguje
to?“.

- Ikona je v kolečku, **bez karty a rámečku kolem**. Dvanáct rámečků vedle sebe
  působilo natěsnaně a nic z nich nevynikalo.
- Ikony i texty začínají na **stejné hraně jako nadpis**. Na počítači mají obě
  skupiny společné řádky (subgrid), takže nadpisy, věty i ikony jsou v jedné výšce.
- Barvu má jen služba, u které hlášení je. Podrobnosti se otevřou hned pod ikonami.

| Co je vidět | Znamená |
|---|---|
| fajfka, „bez hlášení“ | zdroje jsme přečetli a hlášení v nich není |
| vykřičník a **čeho se týká**: „omezený velkoobchod“ | hlášení je; věta nad dlaždicemi řekne, jak to je: „Hlášení: palivo a úřady. Čerpací stanice měly paliva dost, doklady úřady vyřizují.“ |
| bez světla, „kde ověřit“ | stav tu netvrdíme, v podrobnostech je odkaz k úřadu nebo provozovateli |
| opatření státu: „bez vyhlášení“, bez fajfky | „Mobilizace ✓“ se četlo jako „mobilizace platí“ |

Slova do dlaždice píše člověk k záznamu (`sluzbyPopis`) nebo k výpadku (`popis`
v `data/vypadky-uradu.json`). Bez nich stojí u služby jen „hlášení“.

„U ostatních jsme hlášení nenašli“ smí zaznít, jen když jsou ostatní opravdu
přečtené.

### Vzhled a pohyb

- **Barva patří stavu.** Zelená, žlutá, oranžová a červená smí být jen na
  měřáku, značce, světle a slově míry. Vždy s nimi stojí slovo nebo tvar.
- **Červená plná plocha patří akci**: návod, 112, příprava. Na obrazovce
  nejvýš jedna plná, ostatní červené akce mají obrys.
- **Klid je tlumený.** „Bez události“ a „bez hlášení“ jsou šedě, ať vynikne to,
  co svítí.
- **Hýbe se jen `transform` a `opacity`**: vlna kolem značky, dojezd měřáku,
  rozbalení podrobností. Text je čitelný od první vteřiny.
- Pohyb je zapnutý. Vypíná ho nastavení systému „omezit pohyb“, tlačítko u mapy
  a přepínač v patičce a v menu.

### Mezní stavy

| Stav | Co se ukáže |
|---|---|
| přehled starší než 30 hodin (stránka z mezipaměti) | pruh „Tohle je stav z …, ne dnešní“ a Obnovit; verdikt „Přehled není dnešní“ |
| méně než dvě doložené události | „Úroveň nestanovujeme“, v oblastech „nestanoveno“ |
| platí vyhlášené opatření | červený pruh nad tabulí, verdikt „Platí nouzový stav“, dlaždice se jménem opatření |
| výstraha ČHMÚ | měřák počasí a pod tabulí celé znění vydavatele |
| ČHMÚ nebo úřady nejdou načíst | „na webu ČHMÚ“, „kde ověřit“; nikdy „bez výstrahy“ |

---

## 4. Co víme a co smíme napsat

Z toho, že jsme nic nenašli, neplyne, že nic není. Každá situace má vlastní slova.

| Co víme | Napíšeme | Nenapíšeme |
|---|---|---|
| Úřední zdroj to potvrzuje | „Platí: nouzový stav“ + odkaz na vyhlášení | „pravděpodobně platí“ |
| Zdroje jsme přečetli, nic v nich není | „V kontrolovaných zdrojích nejsou žádná celostátní omezení. Místní situace se může lišit.“ | „nic neplatí“, „klid“, „v normálu“ |
| Zdroj se nepodařilo přečíst | kde si stav ověřit: „na webu ČHMÚ“, odkaz na úřad | „nejde načíst“, „neověříme“, a taky ne „bez hlášení“ |
| Událost má jen jedna strana nebo jen média | „Zatím neověřeno, píšou 4 redakce“ | fakt bez přívlastku |

**O nenačtených zdrojích se na webu nepíše** (23. 12. 2026): čtenáři to nepomůže.
Klid se z toho ale netvrdí nikdy. Hlídají to testy `zakazane-formulace.test.ts`
a `tabule.test.ts`. Text chyby a počty pokusů nejsou ani ve veřejném snímku
`/prehled.json`; zůstávají v `data/fronta/zdroje-stav.json`. Pracovní poznámky
ověřovatele („odkaz jsem neotevřel“) se z textu pro čtenáře odstraní samy
(`bezPracovnichPoznamek` v `nastroje/zasady-textu.mjs`), v datech zůstanou.

**Komu se útok připisuje** a co na to druhá strana, říká záznam události. V nadpisu,
v seznamu událostí ani v navazujících zprávách na úvodu připsání nestojí
(`jePripsaniNeboNalepka`). Platí to pro každý stát stejně.

**Výstrahy ČHMÚ** jsou jediný úplný seznam, který čteme. U nich smíme napsat
„ČHMÚ teď pro tento kraj výstrahu nemá“, ale jen když se seznam podařilo načíst
v mezích `data/cerstvost-zdroju.json`.

**Zakázané formulace** (`ZAKAZANE_FORMULACE` v `src/lib/prehled/texty.ts`) hlídá
test `testy/zakazane-formulace.test.ts` ve všech textech rozhraní: „jste
v bezpečí“, „nic vám nehrozí“, „upozorníme vás“ a další. Doručení upozornění
zaručit neumíme, tak ho neslibujeme.

**Slova, která na web nepatří:** hlídka, sběr, fronta, zachyceno, čteno,
signál, kandidát, nedoloženo u úředních stavů. Místo „čteno“ se píše
„zkontrolováno“. Čtenář neví, jak web funguje uvnitř, a nepotřebuje to vědět.

**Web není úřad.** „Nezávislý“ stojí v první větě pod nadpisem, v titulku stránky
i v patičce.

**Čas** je vždy absolutní („zkontrolováno 18:30“, „platí do středy 23. 12. 10:00“).
„Před 25 minutami“ smí být jen doplněk.

---

## 5. Jak se staví box (ostatní stránky a podrobnosti)

Tabule nahoře ukazuje, box vysvětluje. Stavebnice je v `src/components/box.tsx`.
Nový box se skládá z ní, nekreslí se vlastní.

```
 ┌──────────────────────────────────────────────────────────────┐
 │ (ikona)  Opatření státu                zkontrolováno 18:30   │  hlavička
 │                                                              │
 │ Žádné mimořádné opatření jsme na úředních webech nenašli.    │  odpověď
 │ Zkontrolováno: vláda, Sněmovna, ministerstvo obrany.         │  z čeho to víme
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
10. **Prázdný stav vysvětluje, co znamená a co dál.** Když stav neznáme, box řekne,
    kde ho ověřit, a nevymlouvá se. Tyhle dva stavy se nikdy nespojují.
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

## 6. Můj kraj

Jedna volba pro celý web: výstrahy a kmitočet rozhlasu.

- Na úvodu se volí tam, kde na něm záleží: v podrobnostech počasí a u „Co
  naladit“. Na ostatních stránkách v panelu Dnes v Česku.
- Výchozí je „Celé Česko“; kraj se nikdy nedomýšlí. Web nezjišťuje polohu. Volba
  zůstává v prohlížeči (`czechpatrol.kraj`) a nikam se neposílá.
- Když ČHMÚ jmenuje jen část kraje, web vypíše místa podle vydavatele a jestli
  mezi ně člověk patří, nechá na něm.
- Kód: `src/lib/kraje.ts` (názvy a pády), `src/lib/kraj-klient.ts` (volba).

---

## 7. Jeden zdroj pravdy

Tentýž údaj se na úvodu nesmí objevit dvakrát s jiným výsledkem.

- **Vazba události na službu a na další země je výslovná.** Záznam může nést
  `sluzby: ["palivo"]`, k tomu `sluzbyPopis` a `zasazeneZeme: ["CZ", "LT"]`. Nikdy se to nehádá z textu;
  vyplňuje to člověk, který záznam zveřejňuje, a jen když to stojí ve faktech.
- Počítají se **události, ne články.** Čtyři zprávy o jednom útoku na jednu
  banku jsou jedna událost se čtyřmi zdroji.
- Oblasti, počasí a verdikt se počítají jednou pro celý úvod
  (`src/lib/uvod/stav-tabule.ts`); postranní sloupec ostatních stránek bere
  odpovědi ze stejného výpočtu (`src/lib/uvod/klient.ts`).
- Přehled výpadků vede člověk. Po čtrnácti dnech bez změny z něj úvod nic netvrdí,
  jen pošle stav ověřit; stránka výpadků napíše, že je to poslední známý stav.

---

## 8. Navigace podle cílů

Menu odpovídá na to, proč člověk přišel, ne na to, jak je web rozdělený. Pořadí
v hlavičce i v postranním menu: Přehled, Události, Připravenost, Manipulace,
Země, Analýzy, Zkušenosti. Na konci úvodu je rozcestník „Kam dál“
(`src/components/uvod/kam-dal.tsx`); vede jen tam, kam na úvodu nevede nic jiného:

| Člověk chce | Stránka |
|---|---|
| poznat manipulaci | Manipulace |
| podívat se na jinou zemi | Země |
| poučit se z Ukrajiny | Zkušenosti |
| nahlásit, co chybí | Zapojit se |

Pořadí se mění podle měření, ne podle dojmu. Spodní lišta telefonu má Analýzy,
ne Manipulaci, protože je lidé otevírají pětkrát častěji (73 proti 14 zobrazení,
25. 9. – 22. 12. 2026).

---

## 9. Rychlost

Seskupení stovek zpráv do událostí běží při sestavení webu
(`src/lib/uvod/udalosti-uvodu.ts`), ne v telefonu čtenáře. Do stránky jde hotový
výběr: z každého pohledu deset řádků.

| Měřeno 23. 12. 2026, telefon 390 px, procesor čtyřikrát zpomalený | Před přestavbou | Teď |
|---|---|---|
| HTML úvodu | 569 kB | 267 kB |
| po zabalení | 130 kB | 52 kB |
| největší prvek vykreslen (LCP) | neměřeno | 0,5–0,6 s |
| blokování hlavního vlákna po načtení | 957–1 097 ms | 260–400 ms |
| výška stránky | 8 280 px | 6 770 px |

Měřeno místně, ne na skutečném telefonu. Podklad mapy (6,6 kB po zabalení)
a vlajky (10,8 kB) jsou samostatné obrázky.

---

## 10. Než to půjde ven

```bash
npm run kontrola   # data, testy, typy, web, klikací náhled a API; totéž, co dělá GitHub
```

Klikací náhled (`npm run nahled`, `nastroje/nahled-artefakt.mjs`) skládá web do
jediného souboru jen z prohlížečového kódu. Nová komponenta ho rozbije, když do něj
přitáhne čtení souborů z disku nebo obrázek, který neumí vložit; proto patří ke
kontrole, i když ho web sám nepotřebuje.

Snímky v několika šířkách naráz, s kontrolou přetečení a chyb:

```bash
node nastroje/snimky.mjs / /udalosti/ --sirky=320,390,820,1366   # nebo --svetly
```

A očima, na sestaveném webu:

- [ ] Ukaž první obrazovku telefonu někomu, kdo web nezná, na jednu vteřinu. Umí
      říct, co se kde děje, jak moc a jestli se to týká Česka?
- [ ] 320, 390, 768, 1024, 1440 a 1920 px bez vodorovného posouvání.
- [ ] Běžný den, výstraha ČHMÚ, platné opatření, stará data, žádná událost.
- [ ] Tmavý i světlý režim. S pohybem i bez něj.
- [ ] Celý úvod jde projít klávesnicí, fokus je vidět, dotykové cíle mají 44 px.
- [ ] Žádný údaj není na stránce dvakrát s jiným výsledkem a žádná zpráva na první
      obrazovce dvakrát.
- [ ] Jak bude úvod vypadat zítra a za týden? Událost z verdiktu po čtrnácti
      dnech odejde sama; vyzkoušej to s posunutými hodinami.
- [ ] Pod každou událostí visí jen zprávy o ní.
- [ ] Každý odkaz někam vede a každé číslo má význam.

---

## 11. Z čeho návrh vychází

### Měření webu, 25. 9. – 22. 12. 2026

- 87 % lidí přichází z telefonu a 86 % jejich klepnutí je v horních 40 % úvodu.
- Kliká se na řádky zpráv, navigaci, přípravu a stavové boxy.
- ⓘ se za tři měsíce otevřelo čtrnáctkrát.

### Zkouška srozumitelnosti, 22.–23. 12. 2026

Dvě kola. **Nešlo o výzkum s lidmi:** stránku četla umělá inteligence v rolích
člověka, který web nezná, krizového manažera, korektorky a dalších. Kde komentář
v kódu mluví o zkoušce nebo o čtenářích, myslí tohle. Skutečný test s lidmi
nahradit neumí; návrh na něj je v části 10.

| Co zmátlo | Co to nahradilo |
|---|---|
| „Celková závažnost: Nízká“ vedle „Vysoká“ u kyberútoků | verdikt podle nejvážnější události, stejná míra jako na mapě |
| „Kyberútoky“ jako nadpis: co se stalo a kdy? | nadpis je událost, pod ním datum a současný stav |
| radar a kruhy kolem Česka | mapa bez paprsku, jen vlajky a značky |
| „Mobilizace ✓“ | opatření bez fajfky, „bez vyhlášení“ |
| „Hlášení: palivo“ | za jménem hned stojí, jak to je: „Čerpací stanice měly paliva dost“ |
| deset dílků stupnice vedle „3. stupeň ze 4“ | čtyři díly |
| tatáž událost s jiným datem v novinkách a v seznamu | jeden tvar řádku, datum události |
| web vypadal jako státní | „Soukromý web, ne státní. Jak vzniká“ v první větě i na telefonu; místo „řiďte se pokyny“ říká, co udělat a proč (24. 12.) |
| tatáž zpráva ve verdiktu, v dlaždici i v novinkách | dlaždice ji neopakuje, novinky na úvodu od 24. 12. nejsou |

### Stav úvodu před první přestavbou (změřeno 22. 12. 2026)

| Co | Telefon 390 px | Počítač 1440 px |
|---|---|---|
| výška stránky | 5 484 px | 5 439 px |
| nadpisy boxů | 8, všechny 12,5 px | 17, všechny 12,5 px |
| klikací cíle pod 44 px | 63 ze 103 | 129 z 279 |

Věcné chyby, které přestavba odstranila:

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
| „Žádné zprávy“ a „Spojení přerušeno“ jsou dvě různá hlášení | [Alertswiss](https://www.alert.swiss/de/home.html) | prázdno se nevydává za klid, když stav neznáme |
| Hotové je prostý text, štítek má jen to, co chybí | [GOV.UK, Task list](https://design-system.service.gov.uk/components/task-list/) | klid se nezvýrazňuje |

Znění ověřeno přes vyhledávač 22. 12. 2026, ne přímým čtením stránek.

---

## 12. Co z úvodu odešlo a kam

| Dřív na úvodu | Teď |
|---|---|
| Souhrn situace, Internet v Česku, panel Dnes v Česku | tabule: verdikt, mapa, oblasti |
| celková závažnost | stránka Vývoj a Metodika; vedle nejvážnější události mátla |
| Úřední stav v Česku, Dodávky a služby, Výpadky úřadů | světla „Služby v Česku“ a „Mimořádná opatření státu“ |
| Signály z médií, Na hranicích, Mezinárodní vody (tři sloupce) | Události s přepínačem (`src/lib/uvod/radky.ts`) |
| Co je nového (jen 23. 12. 2026) | Události; na jeho místě jsou ikony služeb |
| Co naladit, scénáře | rozbalení pod kroky v „Co dělat“; nemocnice a obchody v tipech |
| Tipy k přípravě, AI radí | Další tipy |
| Zásahy složek | stránka Události |
| Co se změnilo | stránka Vývoj |
| Karusel manipulací, Zapojit se | jejich vlastní stránky, vede na ně rozcestník |
| Mimořádná schůze Parlamentu, pohotovost NATO, evakuace, východní křídlo | zůstávají v datech; na úvodu se objeví, jen když začnou platit |

Ukazatel „Situace teď“ (`src/components/situace-ted.tsx`) zůstává skrytý.

---

## 13. Kde je co v kódu

| Kde | Co |
|---|---|
| `src/app/page.tsx` | vstupy z dat (server) |
| `src/components/uvod/uvod.tsx` | skladba stránky |
| `src/components/uvod/tabule.tsx`, `tabule.module.css` | verdikt, mapa, oblasti, podrobnosti |
| `src/components/uvod/stav-ceska.tsx` | světla služeb a státu s podrobnostmi |
| `src/components/uvod/co-delat.tsx`, `src/lib/pokyny.ts` | tísňová čísla a pokyny úřadů; znění a zdroje |
| `src/components/uvod/udalosti.tsx` | seznam Události |
| `src/components/uvod/priprava.tsx`, `podvody.tsx`, `kam-dal.tsx` | příprava, podvody, rozcestník |
| `src/lib/uvod/fronty.ts` | oblasti: míra, země na mapě, událost jednou větou |
| `nastroje/fronty.mjs` | do které oblasti událost patří; sdílí to web a kontrola dat |
| `src/lib/signaly.ts`, `src/lib/pocty.ts` | která zpráva patří ke které události; kolik lidí a jaký cíl titulek jmenuje |
| `src/lib/dulezitost.ts` | jak důležitá událost je a proč |
| `nastroje/zasady-textu.mjs` | co do věty pod událostí nepatří: výrok, připsání útoku, předpověď |
| `src/lib/uvod/verdikt.ts`, `stav-tabule.ts` | co stojí nahoře; výpočet pro celý úvod |
| `src/lib/uvod/stav-ceska.ts`, `pocasi.ts`, `uredni.ts`, `sluzby-uvodu.ts`, `vystrahy.ts` | pravidla a texty, čisté funkce |
| `src/lib/uvod/udalosti-uvodu.ts`, `radky.ts` | výběr a seskupení událostí při sestavení (server) |
| `src/lib/uvod/radky-typy.ts` | tvar a důležitost řádku (prohlížeč) |
| `src/lib/zeme-nazvy.ts`, `nastroje/vlajky.mjs` | jména zemí, výroba vlajek |
| `src/lib/uvod/klient.ts` | výpočet přehledu dne v prohlížeči, společný pro úvod i sloupec |
| `nastroje/mapa-evropy.mjs` | výroba mapy z Natural Earth |
| `nastroje/mapa-kraju.mjs`, `src/lib/kraje/mapa-kraju.json` | obrysy 14 krajů; podklad je hotový, na webu zatím není |
| `src/components/box.tsx` | stavebnice boxů |
| `testy/fronty.test.ts`, `tabule.test.ts`, `signaly.test.ts`, `pocty.test.ts`, `mapa-evropy.test.ts`, `uvod.test.ts`, `zakazane-formulace.test.ts` | co nesmí splést člověka |
