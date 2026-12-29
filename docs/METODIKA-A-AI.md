# Metodika 3 a pravidla pro AI

Stav k 25. 12. 2026. Čtenářské znění metodiky je na `/metodika/`, číslo verze v `src/config/web.ts`.

## 1. Šest otázek, které se nesmějí slévat

| Otázka | Kde to je | Kdo rozhoduje |
|---|---|---|
| Jak velký byl následek? | `uroven` → čtyři stupně: nízká, střední, vysoká, vážná | člověk, nebo pravidlo u automatických záznamů |
| Děje se to ještě? | `prubehVCesku` (probíhá, dopady přetrvávají, stabilizováno, vyřešeno) | člověk, s datem ověření |
| Jak je to doložené? | `jistota`, `overeni`, zdroje | pravidlo podle adres zdrojů |
| Dotklo se to Česka? | `sluzby`, `zasazeneZeme`, `sluzbyPopis` | člověk; z textu se to nehádá |
| Co to znamená pro mě? | `otazky` u záznamu | člověk; chybějící doplní `src/lib/otazky.ts` |
| Mám něco udělat hned? | jen úřední výstraha doslova z originálu | vydavatel, nikdy my ani AI |

Pravidla, která z toho plynou:

- **Jedna veřejná stupnice.** Vnitřní kódy G1 až R3 a čísla 1 až 10 slouží jen výpočtu.
  Web i Telegram ukazují čtyři slova (`verejnyStupen`, test `testy/skala.test.ts`).
- **Počet článků závažnost nezvyšuje.** Dvacet zpráv o jedné věci je jedna událost.
- **Cizina stav Česka nezhorší**, dokud není doložený dopad.
- **Vyřešená událost není hlavní zpráva**, ať byla jakkoli vážná.
- **„Trvá“ platí 14 dní od posledního ověření.** Potom to web přestane tvrdit.
- **Rozpor se zapíše**, nevybírá se silnější verze.

### Převod úřední výstrahy

Výstraha ČHMÚ si drží vlastní barvu a vydavatele. Do naší stupnice se nepřevádí,
aby si nikdo nespletl naše hodnocení s úředním stupněm.

### Celkové číslo za Česko

`data/stav.json` se dál počítá a je vidět na `/vyvoj/`. Na úvodu není: jedno
číslo by schovalo, čeho se situace týká. Doporučení je ho veřejně nerozšiřovat,
dokud výpočet neposoudí někdo nezávislý.

## 2. Co smí AI

| Smí | Nesmí |
|---|---|
| zkrátit zdroj a přeložit ho | přidat číslo, příčinu, motiv nebo souvislost |
| navrhnout zařazení a závažnost | označit záznam za ověřený člověkem |
| upozornit na odloženou zprávu | zveřejnit ji |
| | napsat pokyn k chování nebo „nebezpečí skončilo“ |

Člověk musí schválit: pokyny pro obyvatele, průběh „vyřešeno“, položku v Právě
ověřujeme, opravu poslanou do kanálu a změnu metodiky.

## 3. Pojistky před zveřejněním

| Riziko | Pojistka | Kde |
|---|---|---|
| rozbitá struktura | kontrola schématu; chybný záznam se vrátí, web běží dál | `kontrola-dat.mjs`, `strazce-dat.mjs` |
| málo zdrojů | dva nezávislé, aspoň jeden úřední podle adresy | `uredni-zdroj.mjs` |
| číslo, které ve zdroji není | návrh čeká na člověka | `dolozena-cisla.mjs` |
| pokyn k chování | návrh čeká na člověka | `privilegovane-pokyny.mjs` |
| zdroj navádí model | návrh čeká na člověka, v datech je to chyba | `podvrzene-pokyny.mjs` |
| tatáž událost ve více jazycích | sloučení podle země, času a skutku | `src/lib/signaly.ts` |
| odporující si zdroje | značka u odlišné zprávy | `src/lib/odchylky.ts` |
| cokoli jiného | hlavní vypínač | `stop.mjs` |

Když AI neběží, nic se nedomýšlí. Web ukazuje poslední ověřený stav s datem.

### Co pojistky neumějí

- **Vymyšlenou příčinu nebo motiv bez čísla nepoznají.** V sadě pro hodnocení jsou
  takové položky schválně označené jako známá mezera.
- Číslo zapsané jen slovem ve zdroji i v textu se nemusí spárovat.
- Bez uloženého výřezu zdroje kontrola čísel neřekne „v pořádku“, ale „nevíme“.
- Navádění modelu se hledá podle vzorů. Nový vzor může projít, proto platí i
  pravidlo dvou zdrojů a zákaz pokynů.

## 4. Sada pro hodnocení

`testy/evaluace/sada.json` je celá smyšlená a je tak označená. Test hlídá, že se do
dat webu nedostane. Když projde nová chyba, přidá se jako další položka. Chybí
sada ze skutečných zpráv ohodnocená dvěma lidmi nezávisle; bez ní neumíme říct,
jak často se automat mýlí.

## 5. Záznam o rozhodnutí a oprava

Každý záznam má zdroje, historii s datem a příznak, jestli ho viděl člověk. Kdo co
změnil, drží git. Chyba se opraví v záznamu, zapíše do `data/opravy.json` a je na
`/opravy/`. Pokud zpráva odešla na Telegram, přidá se oprava do
`data/fronta/opravy-kanalu.json` a kanál ji pošle jako odpověď na původní zprávu.
Změna pravidel zvyšuje číslo metodiky a zapisuje se do Oprav.
