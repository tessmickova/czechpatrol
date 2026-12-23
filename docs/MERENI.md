# Měření návštěvnosti (od 25. 9. 2026)

Co: zobrazení stránek, kliknutí na odkazy a tlačítka, původ návštěvy, druh
zařízení, teplotní mapa kliknutí a pohybu myši. Pro správce na
`/sprava/navstevnost/`. Bez cookies, bez IP, bez identifikátoru; jen součty
po dnech. Do Not Track a Global Privacy Control = neposílá se nic.

| Kde | Co |
|---|---|
| `src/components/mereni.tsx` | prohlížeč: sbírá události, posílá dávkou (`sendBeacon`) na `POST /mereni`; ve správě a náhledu vypnuto |
| `api/src/mereni.ts` | příjem (očištění, limit 120 dávek za 10 min na otisk), součty do D1; souhrn `GET /sprava/mereni?dni=&cesta=` jen pro roli admin |
| `api/migrace/0008_mereni.sql` | tabulky `mereni_denni` (den × druh × cesta × klíč) a `mereni_teplo` (den × druh × cesta × zařízení × buňka 20 × 20) |
| `src/components/navstevnost-klient.tsx` | přehled: po dnech, stránky s prokliky, nejklikanější prvky, původ, zařízení, teplotní mapa přes rám stránky |
| `src/app/soukromi/page.tsx` | popis pro čtenáře |

Od 22. 12. 2026 se počítá i každý přechod uvnitř webu (dřív jen plné
načtení — druhá stránka návštěvy chyběla a kliknutí na ní se připsala té
první; čísla před tímto datem proto podhodnocují podstránky a nadhodnocují
odchody). Ke každému zobrazení jde „kliknutí“ `měření:hloubka 1|2|3+`
(kolikátá stránka od otevření, jen v paměti stránky) a jednou za zobrazení
`měření:dojezd 25|50|75|100 %`. Jsou bez souřadnic, do teplotní mapy
nevstupují; správa je ukazuje zvlášť a odchod po první stránce počítá jako
1 − (hloubka 2 ÷ hloubka 1). Neměří se automatické prohlížeče
(`navigator.webdriver`), prohlížeč, který otevřel správu, a kdo si otevřel
`?bezmereni=1` (zrušení `?bezmereni=0`).

Pozor při čtení původu: „web“ znamená stránku tohoto webu **i** cizí web
(odkaz z článku). Vnitřní pohyb po webu přesně ukazuje až hloubka návštěvy.

Úvod má od 22. 12. 2026 novou stavbu, a tím i nové názvy prvků. Začínají
názvem části: `Mapa:` (kód země), `Fronta:`, `Tabule:`, `Stav:` (služby a stát),
`Tíseň:`, `Scénář:`, `Události:`, `Příprava:`, `Tip:`, `Podvody:`, `Výstraha:`,
`Kraj:`, `Kam dál:`. Postranní sloupec ostatních stránek má `Sloupec:`. S daty
před 22. 12. se proto porovnávají místa a účel, ne názvy.

Prvek se jmenuje podle `data-mereni`, jinak podle textu odkazu nebo tlačítka.
Chcete-li tlačítko sledovat pod stálým názvem, dejte mu `data-mereni="…"`.
Teplotní mapa je přibližná: svisle se měří výška celé stránky, ta se mění
s obsahem; rám pod mřížkou je jen pro orientaci.

## Analytika třetích stran (od 25. 9. 2026)

Microsoft Clarity (ID `ynyq48l9eb`) a PostHog běží **jen po souhlasu** v liště
`src/components/souhlas-analytika.tsx`; volba je v `localStorage` pod
`cp:analytika`, změna odkazem „Nastavení analytiky“ v patičce. Global Privacy
Control = odmítnuto. Ve správě a náhledu se nespouští.

- Clarity: vkládací kód z konzole Clarity, spouští se až po „Povolit“, se
  signálem `consentv2`.
- PostHog: knihovna `posthog-js`, zapne se, až bude v proměnných nasazení
  `NEXT_PUBLIC_POSTHOG_KEY` (a volitelně `NEXT_PUBLIC_POSTHOG_HOST`, výchozí
  EU `https://eu.i.posthog.com`). Průvodce `npx @posthog/wizard` se nepoužil:
  je interaktivní a vyžaduje přihlášení do účtu PostHog.
- Zásady soukromí (`/soukromi/#analytika`) obojí popisují; revize 25. 9. 2026.

## Šifrovaný souhrn pro rozbor (od 22. 12. 2026)

Workflow `.github/workflows/mereni-souhrn.yml` (ručně, `workflow_dispatch`)
přečte z D1 jen součty — zobrazení, kliknutí na prvky, původ, zařízení
a svislé rozložení teplotní mapy — a výsledek **zašifruje** veřejným klíčem
zadaným při spuštění. Repozitář je veřejný, tak do logu jde jen šifrový
text v base64 mezi značkami `---KLIC-…---` (klíč AES zašifrovaný RSA-OAEP)
a `---DATA-…---` (archiv AES-256-CBC). Čitelně se vypíše jen počet řádků.
Rozšifrování (po `base64 -d` obou bloků):

    openssl pkeyutl -decrypt -inkey soukromy.pem -pkeyopt rsa_padding_mode:oaep -in klic.enc -out klic.bin
    openssl enc -d -aes-256-cbc -pbkdf2 -in souhrn.tgz.enc -out souhrn.tgz -pass file:klic.bin

Omezení: měření ukládá jen denní součty bez návštěv, takže míru odchodu nejde
spočítat přesně. Odhaduje se z poměru vstupů (původ mimo web) a zobrazení
a z toho, kam až na stránce sahají pohyb a kliknutí.
