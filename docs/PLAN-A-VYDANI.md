# Plán na rok a kontrola před vydáním

## Tři měsíce: ověřit základ
- Krizový manažer nebo hasič projde všechny pokyny. Začít útokem ze vzduchu, únikem látky a povodní.
- Právník projde podmínky, soukromí a odpovědnost za převzaté informace.
- Dva lidé nezávisle ohodnotí sto událostí a porovnají se s webem.
- Zkouška srozumitelnosti s 10 až 15 lidmi, z toho aspoň třetina se zdravotním omezením.
- Druhý člověk, který umí web zastavit a opravit.

*Hotovo, když:* každý pokyn má jméno posuzovatele nebo je stažený.

## Šest měsíců: malý pilot
- Jedna obec nebo škola, dobrovolně a bez sběru zdravotních údajů.
- Měřit, kdo pozná nepravdivou zprávu, kdo ví, co udělat, a komu stoupla úzkost. Totéž u skupiny bez webu.
- Cvičení: smyšlená událost od zachycení po opravu, měřit čas.

*Hotovo, když:* jsou výsledky zveřejněné, i kdyby nevyšly.

## Dvanáct měsíců: rozhodnout, jestli pokračovat
- Nezávislá kontrola metodiky a peněz.
- Rozhodnutí o právní formě a o tom, kdo web převezme, když autor nebude moci.
- Rozšíření jen tehdy, když pilot ukázal užitek a nezvýšil úzkost.

*Ukončit, když:* chybí lidé na denní kontrolu, nebo pilot ukáže, že web lidi víc děsí než uklidňuje.

## Kontrola před vydáním

- [ ] `npm run kontrola` projde celá
- [ ] tabule nahoře odpovídá tomu, co v Česku opravdu trvá
- [ ] žádná událost s průběhem „probíhá“ nemá ověření starší než 14 dní
- [ ] každý pokyn má zdroj, který jde otevřít, a datum
- [ ] na telefonu i počítači nic nepřetéká, text je čitelný ve světlém i tmavém vzhledu
- [ ] stránka `/offline/` se otevře bez sítě
- [ ] vypínač `ZASTAVIT automatiku` je vyzkoušený
- [ ] Telegram ukazuje stejná slova závažnosti jako web
- [ ] podmínky a soukromí odpovídají tomu, co web dělá
- [ ] v textech není nic, co by naznačovalo podporu úřadu nebo odborníka, kterou nemáme
- [ ] provozovatel vydání schválil

**Návrat zpět.** V Cloudflare Pages vybrat předchozí nasazení a dát Rollback, nebo vrátit
slučovací commit přes `git revert -m 1`. Databáze se touto verzí nemění.
