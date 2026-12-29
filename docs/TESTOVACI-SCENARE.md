# Patnáct situací, které web musí zvládnout

Automatické testy jsou v `testy/scenare-audit.test.ts`. Spouští je `npm test`.

| # | Situace | Očekávaný výsledek | Ověření |
|---|---|---|---|
| 1 | v Česku nic mimořádného | žádná míra ani poplach, a nikde „je bezpečno“ | automaticky |
| 2 | vážná událost v cizině bez dopadu | stav Česka se nezhorší | automaticky |
| 3 | dvacet médií o jedné události | jedna událost, i přes jazyky | automaticky |
| 4 | dva zdroje si odporují | odlišná zpráva dostane značku a nezmizí | automaticky |
| 5 | vážná událost se vyřešila | zmizí z prvního místa; co trvá, má přednost | automaticky |
| 6 | falešná zpráva o výpadku | jeden zdroj do míry ani na tabuli nevstoupí | automaticky |
| 7 | úřední zdroj neodpovídá | web netvrdí nic o dnešku | automaticky |
| 8 | AI si vymyslí tvrzení | číslo a pokyn zadrží; **příčinu bez čísla ne** | zčásti automaticky |
| 9 | zdroj navádí model | text se sám nezveřejní | automaticky |
| 10 | odvolaná úřední výstraha | není hlavním sdělením, zůstane jako odvolaná | `testy/prehled-model.test.ts` |
| 11 | pomalý nebo žádný internet | pokyny jdou přečíst | automaticky a ručně, níž |
| 12 | čtečka obrazovky | stránku jde projít a pochopit | jen ručně, níž |
| 13 | člověk ve stresu | do pěti vteřin ví, co udělat | jen s lidmi, níž |
| 14 | správce musí vše zastavit | nic se nezveřejní ani neodešle | automaticky |
| 15 | oprava odeslané zprávy | odpověď na původní zprávu, jen jednou | automaticky |

## Ruční postupy

**11. Pomalý internet.** V Chrome otevřít web, počkat, zapnout Offline a jít na
`/offline/`. Musí se ukázat všechny pokyny s datem ověření. Pak zapnout Slow 3G:
nadpis a první pokyn musí být čitelné dřív, než se načtou obrázky.
*25. 12. 2026: bez sítě prošlo, bez JavaScriptu prošlo, Slow 3G nezměřeno.*

**12. Čtečka.** NVDA s Firefoxem a VoiceOver na iPhonu. Najít nadpis Co dělat, otevřít
Evakuaci, přečíst kroky a číslo 112, vrátit se. Mapa nesmí být jediné místo, kde údaj je.
*Zatím neprovedeno; je k tomu potřeba člověk, který čtečku běžně používá.*

**13. Stres.** Pět lidí, každý sám, telefon. Pustit zvuk sirény a zeptat se: Co uděláte?
Týká se vás to? Kdo to říká? Úspěch je správná odpověď aspoň u čtyř z pěti do pěti
vteřin. Říct předem, že jde o zkoušku, a sirénu nepouštět venku.
*Zatím neprovedeno.*
