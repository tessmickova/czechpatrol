# Značka CzechPatrol

Vizuální systém webu podle brandbooku „CzechPatrol — značka a webové prvky, v2",
**tmavá varianta**. Hluboký inkoust, skleněné plochy, jedna červená jako jediný
akcent. Světlá varianta z brandbooku zůstává jako možnost do budoucna; přepnutí
je otázka hodnot v `@theme` a v `PASMA`, komponenty se nemění.

## Kde co je

| Co | Kde |
|---|---|
| barvy, zaoblení, plochy, sklo | `src/app/globals.css` (blok `@theme` a třídy `.sklo`, `.sklo-rozmaz`, `.noc`) |
| písma | `src/app/layout.tsx` — Archivo a IBM Plex Mono přes `next/font` |
| radarová značka a logo | `src/components/znacka.tsx` |
| barvy stupnice závažnosti | `src/lib/skala.ts`, konstanta `PASMA` |
| ikony aplikace | `public/ikona.svg` a odvozené PNG |

Názvy proměnných zůstaly z dřívějška (`papir`, `plocha`, `inkoust`, `tlum`),
aby se převlek udál na jednom místě a komponenty se nemusely přepisovat.
Význam je stejný, hodnoty jiné.

## Barvy

| Token | Hodnota | Kde |
|---|---|---|
| `akcent` — červená na tmavém | `#e8484f` | jediný akcent, značka, aktivní prvky, nejvyšší pásmo |
| `akcent-tmava` — Patrol Red | `#c1272d` | plná plocha značky na světlém, záře v rohu stránky |
| `akcent-svetla` | `#f2848a` | text v nejvyšším pásmu |
| `inkoust` | `#fffefb` | text |
| `tlum` | `#c9c6bd` | odstavce |
| `tlum2` | `#9d9a92` | popisky, metadata |
| `plocha` | `#1a1a17` | karty a plné plochy |
| `plocha2` | `#232320` | vnořené plochy |
| `papir` | `#0d0d0a` | podklad stránky, pod červenou a chladnou září v rozích |

Pásma závažnosti musí projít na tmavém podkladu, proto jsou svítivá: nízká
`#5cbf8a`, střední `#d9b24c`, zvýšená `#e08a3c`, vysoká `#e8763f`, vážná
`#e8484f`. Barva nikdy nenese informaci sama — vždy ji doprovází slovo.

### Barva je značka, ne plocha

Tohle je hlavní pravidlo webu a platí přede všemi ostatními. Web je
**neutrální**: tmavá plocha, inkoustové písmo, vlasové linky. Barva přichází
až potom, málo a v malém.

**Barva smí být:**

- tečka do 8 px vedle slova,
- pruh v grafu (6 px),
- bod nebo dílek v přístroji (budík, pavučina),
- ikona v rámečku sdělení.

**Barva nesmí být:**

- tónované pozadí karty, dlaždice nebo pilulky,
- barevný rámeček (výjimka: jediná dlaždice s vyhlášeným opatřením),
- barevné písmo — ani nadpis, ani číslo, ani slovo úrovně,
- záře, `drop-shadow` ani barevný přechod pod obsahem.

Slovo nese význam, barva ho jen ukazuje. Úroveň je na webu vždycky napsaná,
takže neutrální písmo nic neztrácí — jen přestane křičet.

**Červená `akcent` je vyhrazená** značce, akcím a mimořádné výstraze.
Závažnost jednotlivého záznamu, počet případů, zdražení nafty ani použitá
metoda manipulace ji nedostanou; ty mají tečku.

**Výjimka: tabule stavů na úvodu (od 22. 12. 2026, `docs/DASHBOARD.md`, část 3).**
Provozovatelka chtěla víc grafiky a červených akcí, aby nový čtenář pochopil
stav za vteřinu. Tabule proto smí:

- vybarvit zemi na mapě, měřák, značku, světlo a slovo míry barvou stupně,
- mít plné červené tlačítko pro hlavní akci a červený obrys pro další,
- dát ikonám akcí a návodů červenou.

Pořád ale platí, že barva nestojí sama (vedle je slovo nebo tvar), že klidné
položky jsou tlumené a že červené pozadí má jen akce nebo vyhlášené opatření.
Mimo tabuli platí pravidla výš beze změny.

> Odkud pravidlo pochází: závažnost se dřív podepisovala do rámečku, pozadí,
> písma, tečky i pruhu naráz. Na jedné obrazovce se sešlo šest odstínů
> v desítkách prvků a výsledek působil jako dětské hřiště, ne jako
> bezpečnostní přehled. A hlavně: když je barevné všechno, neznamená barva
> nic — vážná věc se nemá jak odlišit od běžné.

## Písmo

Archivo nese nadpisy, tlačítka i běžný text. IBM Plex Mono nese štítek značky,
hlavní navigaci a čísla v grafech a tabulkách. Obě jdou z balíčků `@fontsource`
a servírují se z naší domény, takže návštěvník nechodí na server třetí strany.

## Vlajky

Vlajka říká, kde se událost stala. Je to obrázek z `public/vlajky.svg` (výřez
z balíčku country-flag-icons, licence MIT, `nastroje/vlajky.mjs`), protože emoji
vlajky Windows nekreslí. Stojí vždycky se jménem země a kreslí ji jediná
komponenta `Vlajka` (`src/components/zeme.tsx`). Vlajka EU na webu není: ruší
a k žádné zemi nevede; u zpráv z EU stojí globus.

## Nadpisy a prostor

Tři velikosti nadpisů a jedna vodicí věta, definované v `globals.css`
a používané přes komponenty v `src/components/nadpisy.tsx`:

| Třída | Velikost | Kde |
|---|---|---|
| `.titul-strany` | clamp 36–62 px | jeden nadpis nahoře na stránce (`HlavickaStranky`) |
| `.titul-sekce` | clamp 27–42 px | nadpis sekce (`NadpisSekce`) |
| `.titul-mensi` | clamp 20–26 px | blok uvnitř sekce (`NadpisBloku`) |
| `.nadpis-boxu` | 20 px, tučně, barvou textu | nadpis boxu (`Box`, `HlavickaWidgetu`) |
| `.odpoved` | 17 px | první věta boxu, která odpovídá na jeho otázku |
| `.uvodni-veta` | clamp 17–20 px | vodicí věta pod nadpisem, barva textu, ne šedá |
| `.stitek-znacky` | 12,5 px mono | štítek nad nadpisem **stránky**, v barvě značky |

Nad nadpisem stránky stojí značka a štítek v červené; stránka se tak pozná
i podle výřezu. **Nadpisy boxů červené ani verzálkami nejsou** (od 22. 12. 2026).
Od 24. 9. do té doby měly stejný formát jako štítek značky a na jedné obrazovce
jich křičelo sedmnáct stejně, nejmenším písmem na stránce. Značku u boxu nese
ikona v červeném kroužku.

Jak se staví box, je v `docs/DASHBOARD.md`, část 5.

Prostor: sekce od sebe dělí 56–80 px a vlasová linka, uvnitř sekce je mezi
nadpisem a obsahem 32–40 px. Mřížky mají mezery 10–16 px místo dřívějších 6.
Cílem je, aby na jedné obrazovce nebylo víc než jedno sdělení.

### Klid před hustotou (od 24. 12. 2026)

Web nesmí vypadat jako poskládaný z hotových dílů. Prozrazuje to hlavně
natěsnanost: řada stejných karet, štítek na každém řádku, rámeček v rámečku.

1. **Jedna levá hrana.** Nadpis, věta, ikony i řádky začínají na stejné svislici.
   Skupiny vedle sebe mají i stejnou horní hranu (subgrid), i když je jedna věta
   delší.
2. **Místo rámečku mezera.** Kartu má jen to, co se otevírá nebo co vyžaduje
   pozornost. Ostatní drží pohromadě prostor a vlasová linka.
3. **Nejvýš jedna mřížka dlaždic na obrazovku.** Dvě pod sebou splynou v šum.
   Úvod má od 24. 12. 2026 výjimku: je to domovská obrazovka z dlaždic (DASHBOARD.md, část 2).
4. **Barvu má jen to, co se vymyká.** Když svítí všechno, nesvítí nic.
5. **Mezi sekcemi 56 px na telefonu a 80 px na počítači**, uvnitř nejvýš 24.
6. **Cíl: na obrazovce nejvýš čtyři velikosti písma** a jedna červená plocha.
7. **Pohyb jen jako odpověď na dotyk** (do 0,3 s), nebo jednou při příjezdu.

Vzorem je pás Služby v Česku na úvodu (`src/components/uvod/stav-ceska.tsx`).

## Pohyb

Od 22. 12. 2026 je zapnutý (dřív si ho čtenář musel zapnout v patičce). Vypíná ho
nastavení systému „omezit pohyb“, tlačítko u mapy na úvodu a přepínač v patičce
(`src/components/pohyb.tsx`).

- Na úvodu se kolem značek na mapě šíří vlna a měřáky jednou dojedou na hodnotu.
  Paprsek radaru nad mapou skončil 23. 12. 2026: s kruhy kolem Česka vypadal
  jako zaměřovač. Radar zůstává jen ve značce.
- Pozadí se posouvá pomaleji než obsah a sekce dojedou zespodu na místo, když se
  dostanou do pohledu.
- Hýbe se jen `transform` a `opacity`, všechno jede na kompozitoru. **Text nikdy
  nečeká na animaci:** při příjezdu je čitelný hned.
- Prohlížeč bez podpory ukáže rovnou výsledný stav.

## Plochy a zaoblení

- Sklo (`.sklo`): `rgb(255 255 255 / 0.06)`, rozostření 20 px, obrys
  `rgb(255 255 255 / 0.13)`, stín `0 16px 40px rgb(0 0 0 / 0.45)`. Jen jako
  deska, nikdy pod drobným textem; vnořená karta zůstává plná.
- Hlavička je skleněná pilulka nad obsahem, patička vyzdvižená deska.
- Spodní lišta na mobilu je plná, ne skleněná — text pod ní by prosvítal.
- Jediná plná plocha v hlavičce je tlačítko Podpořit: papír s inkoustovým
  textem, po najetí červená.
- Zaoblení: pilulky 999 px, hero 30 px, velké karty 26 px, střední 22 px,
  vnořené 16–18 px, řádky 12 px.

## Značka

Radarové stínítko: plný kruh v Patrol Red, čtyři soustředné kruhy, vodorovná
a svislá osa, paprsek vpravo nahoru a plný bod ve středu. Poměry jsou
z brandbooku (master 88 px) a komponenta kreslí do viewBoxu 88 × 88, takže
drží v každé velikosti. Detail ubývá: pod 64 px tři kruhy, pod 40 px dva,
pod 28 px jeden a bez os; minimum je 20 px. Kresba se nikdy nepřebarvuje.

Na tmavé ploše má značka plochu `#e8484f` a kresbu inkoustovou — komponenta
to řeší přepínačem `tmave`, který web používá v hlavičce i v patičce.

Wordmark: **Czech** inkoustově, **Patrol** červeně, bez mezery, nikdy nelomit
na dva řádky.

## Ikony aplikace

`public/ikona.svg` je zdroj a používá plnou Patrol Red se světlou kresbou —
ikona sedí na světlém i tmavém pozadí systému. PNG (192, 512, maskovaná 512,
apple-touch 180) se z něj vykreslí v prohlížeči; maskovaná má kresbu na 68 %, aby systému
zbylo místo na výřez.
