# Nový provozovatel

Stáhli jste si tenhle projekt a chcete ho provozovat pod sebou. **Vzhled a rozložení
zůstávají. Co a jak se bude zveřejňovat, určíte vy.** Do té doby kopie nic sama
nezveřejní ani nerozešle.

## Jak na to

- **S Claudem:** otevřete složku v Claude Code a napište „nastav web pro nás“. Zeptá se
  na všechno níž a odpovědi zapíše.
- **Sami:** `npm install` a `npm run nastaveni`.

## Pro Clauda: rozhovor

Spusť `npm run nastaveni -- --stav`. Když vypíše `POTŘEBA` nebo `NEVÍM`, před jinou prací se
zeptej. Ptej se po jedné až třech věcech, prostě a bez technických slov. U každé nabídni
doporučení. Nic nevymýšlej: co provozovatel neví, zůstane vypnuté nebo prázdné.

1. **Kdo jste?** Název webu, jedna věta, čím je, nadpis na úvodu, adresa.
2. **Pro koho a o čem?** Česko, jiná země, kraj, obec? Která témata ano a která ne?
3. **Co smí vyjít bez vás?** `clovek` (doporučit), `uredni`, nebo `media`.
4. **Kdo schvaluje?** Kdo, v kolik hodin, kdo ho zastoupí a kdo umí web zastavit.
5. **Které stránky chcete?** Seznam je v `STRANKY` v `nastroje/nastaveni.mjs`.
6. **Vaše metodika.** Podle čeho vybíráte událost a její závažnost, jaké zdroje uznáváte, kdy
   zprávu stáhnete. Zapiš slovy provozovatele. Když se liší od toho, jak hodnotí kód
   (`docs/METODIKA-A-AI.md`), řekni to a uprav kód, nebo text. Nesmějí si odporovat.
7. **Tón a zákazy.** Co web nikdy nenapíše, jak mluví, co o sobě uvádí.
8. **Naše záznamy.** Nechat, nebo začít načisto? Ptej se výslovně, mazání potvrď zvlášť.
9. **Kanály.** Telegram a upozornění do telefonu: vlastní, nebo žádné.
10. **Kdo za web odpovídá?** Jméno nebo organizace, kontakt, správce osobních údajů. Bez toho
    nezapínej účty, formuláře s kontaktem ani analytiku.

Odpovědi zapiš do dočasného JSON a ulož přes `npm run nastaveni -- --zapis soubor.json`.
Odpověď, na kterou v nastavení není pole, patří do `vlastniPravidla` jako jedna věta. Těmi se
pak řiď při každé práci na webu, hned po zákonu.

## Co se nastaví samo a co je práce

| Věc | Jak |
|---|---|
| název, podtitul, nadpis, adresa, Telegram na webu | `data/nastaveni-webu.json` |
| vypnuté stránky a přesměrování | totéž; provede se při sestavení |
| metodika | totéž; prázdná se neukazuje |
| co vyjde bez člověka | totéž; platí od dalšího sběru |
| země, témata, zdroje | upraví Claude v `sber/` a `src/lib/uvod/fronty.ts` |
| texty O projektu, Podmínky, Soukromí | přepsat podle provozovatele, projít s právníkem |
| logo a název v robotovi, v API a v letácích | vyhledat `CzechPatrol` a `czechpatrol.cz` |
| klíče a účty | GitHub Secrets, Cloudflare, Telegram; seznam v `docs/PROVOZ.md` |

## Co zůstává bez ohledu na odpovědi

- Zákon: `CLAUDE.md`, pravidlo č. 0. Web se nesmí tvářit jako úřad ani varovný systém.
- Text od AI je označený a každé tvrzení má zdroj.
- Pokyn k chování nikdy nevyjde bez člověka a bez úředního zdroje.
- Vypínač `ZASTAVIT automatiku` musí fungovat dřív, než se zapne automatika.

## Před spuštěním

`npm run kontrola` projde, provozovatel viděl web na počítači i na mobilu a sám řekl „spustit“.
