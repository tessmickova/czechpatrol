# Jak web píše

Pravidla vycházejí z úprav copywriterky (prosinec 2026) a ze zkoušek
srozumitelnosti (`docs/DASHBOARD.md`, část 11). Platí pro web, Telegram i texty
k záznamům. Co se smí tvrdit, je v `CLAUDE.md` (pravidla 0, 4 a 6)
a v `docs/DASHBOARD.md`, část 4.

## Zásady

1. **Co nejmíň slov.** Nejdřív zkus větu smazat, teprve potom zkrátit. Nadpis
   a pod ním nejvýš pět krátkých bodů.
2. **Nadpis dává smysl sám.** Čtenář neví, co bylo o kus výš. „Podle čeho“ nic
   neříká, „Jak závažnost počítáme“ ano.
3. **Lidská slova, ne naše vnitřní.** Sběr, záznam, signál, fronta, štítek, čteno,
   úřední stav: tak mluvíme my, ne lidé.
4. **Rady rozkazovacím způsobem, celou větou a s vykáním.** V jednom seznamu mají
   všechny body stejný tvar.
5. **Kontrolní seznam mluví za čtenáře:** „Mám pitnou vodu na 3 dny“, „Vím, kde se
   ukrýt“. Všechny body začínají Mám nebo Vím.
6. **Jedna zpráva jednou.** Co stojí v nadpisu, neopakuje se pod ním ani vedle.
7. **Zkratku vysvětli, nebo ji nepoužij** (ASA, DAB+, RCB, čl. 5).
8. **Klidný a důvěryhodný tón.** Žádné vykřičníky, žádné dramatické přívlastky.
   Lehký nadhled je v pořádku, nikdy ale u obětí, útoků a rad v nouzi.
9. **Neutrálně ke všem.** Kdo koho obviňuje, patří do záznamu události s oběma
   stranami, ne do nadpisu.
10. **„Doloženo“ nikdy z jednoho média** (`src/lib/doklad.ts`).
11. **Neomlouvat se a nevysvětlovat web.** Čtenáře nezajímá, co se nepodařilo
    načíst ani proč jsme něco udělali. Napiš, kde si to ověří.
12. **Datum vždycky, absolutně:** „17. 12.“, „dnes 8:01“, ne „před chvílí“.

## Jak poznat text od stroje

Prozradí ho:

- pomlčka uprostřed každé druhé věty, trojice přívlastků, věty stejné délky,
- „nejde jen o …, ale i o …“, „je důležité si uvědomit“, „v dnešní době“,
- podstatná jména místo sloves: „provedení kontroly“ místo „zkontrolujte“,
- vysvětlení toho, co je vidět.

Pomáhá přečíst větu nahlas. Když by ji nikdo neřekl sousedovi, přepiš ji.

## Příklady

| Místo | Takhle |
|---|---|
| Vyřazené chlazení v obchodech | Vyřazené lednice a mrazáky v obchodech |
| Domluvit se s rodinou na heslu | Domluvte si s rodinou heslo |
| Pro každou službu jiné heslo | U každé důležité služby mějte jiné heslo. Když jedno unikne, ostatní účty zůstanou zavřené. |
| Hotovost v malých bankovkách | Mějte doma hotovost v malých bankovkách |
| Údaje se podařilo načíst jen zčásti | (nic; u služby stojí odkaz, kde si stav ověřit) |
| Zachyceno 80, ověřeno 6 | (nic; čtenáři to nic neřekne) |

## Než text půjde ven

- [ ] Dá se věta smazat, aniž by něco chybělo?
- [ ] Rozumí jí člověk, který web vidí poprvé?
- [ ] Mají body v seznamu stejný tvar a sloveso?
- [ ] Nestojí to na stránce podruhé?
- [ ] Neděsí víc, než unese doložený údaj?

Zakázané formulace hlídá `testy/zakazane-formulace.test.ts`, výroky a nálepky
`nastroje/zasady-textu.mjs`.
