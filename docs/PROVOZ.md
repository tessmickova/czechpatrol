# Provoz

## Co běží a kde

| Část | Kde | Jak se nasazuje |
|---|---|---|
| Web (statický) | Cloudflare Pages, projekt `czechpatrol` | `.github/workflows/nasazeni.yml` po pushi na `main` a po úspěšném sběru |
| Sběr dat | GitHub Actions, každou půlhodinu | `.github/workflows/sber.yml` → commit do `data/`. Kope do něj Cloudflare Worker; plánovač GitHubu je jen záloha jednou za tři hodiny |
| API (účty, odběr, tipy, hlídač, Premium, žebříček) | Cloudflare Worker `czechpatrol-api` + D1 (migrace 0001–0007) | `.github/workflows/nasazeni-api.yml`. Nasazení prošlo 13. 9. 2026, worker běží — je to on, kdo spouští sběr a kdo hlídá jeho výpadky. Cron každých 10 min navíc kontroluje čekající platby (ztracený webhook) a odesílá frontu e-mailů |
| Doména `czechpatrol.cz` | zóna na Cloudflare (aktivní od 22. 9. 2026 19:19), registrace u Forpsi | `.github/workflows/domena.yml` → `nastroje/domena.mjs`, stav v `data/fronta/domena.json`. Web běží na `czechpatrol.cz`, `czechpatrol.pages.dev` zůstává záložní vstup; viz část Doména |

> Účty na webu jsou něco jiného než běžící worker. Aby je web nabízel, musí
> být při jeho sestavení nastavená proměnná `API_URL` a tajemství
> `ADMIN_BOOTSTRAP_KOD`; bez nich web říká, že se účty připravují. Jestli
> jsou nastavené, poznáš na živém webu na stránce `/ucet/`. Postup zavedení
> prvního správce je v `api/README.md`.

## Když se web zastaví: jak ho rozběhnout

Návod pro člověka, který není programátor. Nepotřebuješ nic instalovat,
všechno se dá naklikat v prohlížeči.

### 1. Poznat, že jde o tohle

Příznak: **na webu svítí „Sběr neběží"** a datum poslední kontroly se
nehýbe. Do Telegramu nic nechodí.

Otevři <https://github.com/tessmickova/czechpatrol/actions>. Když u posledních
běhů svítí červený křížek a každý trval jen pár vteřin, sběr se ani nespustil.

Pak otevři <https://github.com/settings/billing>. Hledej stránku s využitím
GitHub Actions (GitHub ji čas od času přejmenovává — bývá to „Usage",
„Plans and usage" nebo „Budgets and alerts"). Když je měsíční příděl minut
vyčerpaný nebo je dosažený limit útraty, je to ono.

> Repozitář je soukromý, a **u soukromých repozitářů se každý běh účtuje**
> z měsíčního přídělu 2 000 minut, navíc zaokrouhlený nahoru na celou minutu.
> Příděl se obnoví na začátku dalšího zúčtovacího období, takže se to samo
> rozjede — a za pár týdnů zase zastaví. Není to oprava, jen odklad.

### 2. Vejít se do bezplatného přídělu

Repozitář zůstává soukromý. Příděl je **2 000 minut měsíčně** a ten musí stačit.

**Kde se minuty ztrácely.** Z jednoho sběru se spouštěly tři úlohy: sběr,
pak Nasazení a pak Stav pro routines. Druhá i třetí naběhly i ve chvíli, kdy
se za tu hodinu nic nestalo — a spuštěná úloha se účtuje, i když nic neudělá.
Při sběru po půlhodinách to dělalo kolem 5 700 minut měsíčně, skoro
trojnásobek přídělu.

**Co je nastavené teď** (v repozitáři, nemusíš nic klikat):

| Změna | Co to dělá |
|---|---|
| nasazení složené do sběru | jedna úloha místo tří; nasazuje se jen při skutečné změně dat |
| Stav pro routines už neběží po každém nasazení | zůstal dvakrát denně |
| balíčky z mezipaměti | běh kratší než minuta místo skoro dvou |
| sběr jednou za hodinu | dřív dvakrát |
| záložní plánovač GitHubu jednou za 6 h | dřív každé 3 h |

Odhadem to vychází na **1 100–1 300 minut měsíčně**. Je to odhad — skutečné
číslo uvidíš za pár dní na stránce s využitím a podle něj se dá ještě ubrat.

**Kdyby to pořád nestačilo**, jediná další páka bez placení je sbírat méně
často: v `api/src/sber.ts` změnit `KAZDYCH_MINUT` z 60 na 120. Spotřebu to
zhruba půlí za cenu toho, že se zpráva na web dostane nejpozději za dvě
hodiny.

### 2b. Nasazování webu pryč z GitHub Actions (doporučeno, jen klikání)

Cloudflare Pages umí web sestavit samo po každém pushi, ze svých vlastních
bezplatných build minut (500 sestavení měsíčně). Nasazení tím přestane
záviset na GitHub Actions natrvalo — a to je u projektu, který má být
pojistkou, důležitější než ušetřené minuty: dnes je GitHub jediné místo,
jehož výpadek položí celý web, a přesně to se 17. 9. 2026 stalo.

1. <https://dash.cloudflare.com> → **Workers & Pages** → projekt `czechpatrol`
2. karta **Settings** → **Builds & deployments** → **Connect to Git**
3. povol Cloudflare přístup k repozitáři `tessmickova/czechpatrol`
4. nastav:

| Pole | Hodnota |
|---|---|
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `out` |
| Environment variable | `NEXT_PUBLIC_API_URL` = adresa workeru (jen pokud máš zapnuté účty) |

Verzi Node si Cloudflare vezme ze souboru `.nvmrc` v repozitáři (je tam 22).

Od té chvíle stačí cokoli pushnout do `main` a web se sestaví a nasadí bez
GitHub Actions. Krok „Nasazení" v `sber.yml` pak můžeme vypnout úplně.

### 3. Tenhle měsíc to možná ještě nenaskočí

Úsporná opatření platí od dalšího běhu, ale **minuty, které už jsou
vyčerpané, nevrátí**. Příděl se obnoví na začátku dalšího zúčtovacího období.

Datum obnovy najdeš na <https://github.com/settings/billing> na stránce
s využitím Actions. Do té doby web zůstane stát — pokud ho nerozběhneš
z vlastního počítače:

```bash
git pull
npm ci
npm run sber                 # přečte zdroje a zapíše do data/
npm run kontrola:data        # musí hlásit 0 chyb
git add data/ && git commit -m "Sběr dat ručně" && git push
```

Nasazení webu pak buď z GitHubu (Actions → Nasazení → Run workflow, až budou
minuty), nebo rovnou:

```bash
npm run build
npx wrangler@3 pages deploy out --project-name=czechpatrol --branch=main
```

Druhý příkaz se zeptá na přihlášení k Cloudflare.

### 4. Rozběhnout to

Po obnovení přídělu se sběr rozjede sám do hodiny (kope do něj Cloudflare Worker).
Když nechceš čekat:

1. <https://github.com/tessmickova/czechpatrol/actions>
2. vlevo **Hodinový sběr dat**
3. vpravo **Run workflow** → **Run workflow**

Hotovo poznáš tak, že na webu zmizí pruh „Sběr neběží" a datum poslední
kontroly bude dnešní. Trvá to pár minut; nasazení webu je od 19. 9. 2026
součástí téhož běhu, takže se nečeká na druhou úlohu.

### 5. Ať se to příště pozná dřív

Hlídač v `api/src/hlidac.ts` běží na Cloudflare, ne na GitHubu, takže výpadek
GitHubu přežije. Ohlásí ho, jakmile mu řekneš kam:
nastav proměnnou `SPRAVCE_CHAT` (Settings → Secrets and variables → Actions →
Variables) na svůj chat na Telegramu. Podrobně v `api/README.md`.

## Doména czechpatrol.cz

Od 22. 9. 2026. Zóna je na Cloudflare (nameservery `mary.ns.cloudflare.com`
a `zeus.ns.cloudflare.com`, aktivní od 19:19), doména je registrovaná
u Forpsi. Web běží na `czechpatrol.cz`; přechod z `czechpatrol.pages.dev`
měl dva kroky, které se nesměly prohodit.

### 1. Cloudflare — workflow Doména

`.github/workflows/domena.yml` spouští `nastroje/domena.mjs`: záznamy DNS na
projekt Pages, vlastní domény projektu, HTTPS a přesměrování www. Výsledek
zapisuje do `data/fronta/domena.json`; rutiny i session ho čtou z gitu, na
Cloudflare API ze sandboxu nedosáhnou. Spouští se ručně (Actions → Doména →
Run workflow) a je bezpečné ho pouštět opakovaně: co je hotové, přeskočí, a
nemaže nic, co nezná.

První běh (22. 9. 2026 19:38) přidal obě adresy jako vlastní domény projektu
Pages, zbytek neudělal: token `CLOUDFLARE_API_TOKEN` má jen práva k Pages,
D1 a Workers. Aby doběhl celý, je potřeba mu přidat práva pro zónu
`czechpatrol.cz` (Cloudflare → My Profile → API Tokens → Edit):

| Právo | K čemu |
|---|---|
| Zone · DNS · Edit | CNAME `czechpatrol.cz` a `www` na `czechpatrol.pages.dev`; odstranění parkovacích záznamů Forpsi, které si Cloudflare při založení zóny naimportoval (A `81.2.196.19` a hvězdičkový CNAME) — kvůli nim dnes `czechpatrol.cz` ukazuje přes Cloudflare parkovací stránku Forpsi |
| Zone · Zone Settings · Edit | SSL Full (strict), Always Use HTTPS, TLS 1.2 a novější |
| Zone · Dynamic Redirect (Single Redirects) · Edit | www → holá doména |

Pak workflow spustit znovu. Hotovo je, když `data/fronta/domena.json`
ukazuje obě domény v Pages jako `active` a `chybejiciPrava` prázdné.
Bez úpravy tokenu to jde i ručně v dashboardu: DNS → CNAME `czechpatrol.cz`
→ `czechpatrol.pages.dev` s proxy, totéž pro `www`, a parkovací záznam A
`81.2.196.19` z importu smazat; workflow pak jen zapíše stav.

### 2. Kód — až doména odpovídá

Teprve když `https://czechpatrol.cz/stav.json` vrací stav webu, přepnou se
adresy v kódu. Udělalo to sloučení větve `claude/domena-czechpatrol-cz`:

| Kde | Co |
|---|---|
| `src/config/web.ts` | `WEB.url` — canonical, OpenGraph, sitemap, RSS, `stav.json`, `rutina.json` |
| `api/wrangler.toml` | `PUVOD_WEBU`, `RP_ID`, `STAV_URL`; `PUVOD_WEBU_DALSI = "https://czechpatrol.pages.dev"` po dobu přechodu |
| `.github/workflows/nasazeni.yml`, `stav-pro-routines.yml` | `ADRESA` živého webu |
| `nastroje/rozhlas.mjs` | odkazy v kanálu |
| `docs/RUTINY.md` a rutiny v Claude | adresy `rutina.json`, `fronta.json`, `stav.json` |

Proč ne dřív: odkazy v kanálu a v RSS by vedly na parkovací stránku, API by
z nové adresy nesmělo být volané a hlídač stavu by nic nenačetl.

**Passkeye.** Passkey platí jen pro doménu, na které vznikl. Kdo má účet
z `czechpatrol.pages.dev`, přihlásí se na `czechpatrol.cz` obnovovacím
kódem a založí si passkey znovu; na staré adrese mu původní funguje dál,
dokud je v `PUVOD_WEBU_DALSI`. Stará adresa se nepřesměrovává — zůstává
jako záložní vstup, canonical odkazy míří na novou.

**Sandbox.** Síťová politika prostředí Claude blokuje `czechpatrol.pages.dev`
i `czechpatrol.cz` (CONNECT 403). Ranní kontrola proto padá bez ohledu na
doménu; buď obě adresy povolit v nastavení prostředí, nebo kontrolu přepsat
na čtení `data/fronta/*.json` z gitu (pravidlo č. 4b).

## Kontroly

- `npm run kontrola:data` — duplicity, vazby aktualizací, druh vs. původce, jistota bez zdroje, data, konzistence součtů, stáří ověření. Chyba zastaví CI i nasazení.
- `npm test` — agregace, čas a čerstvost, převod archivních textů, opravy.
- `npm --prefix api test` — plánování upozornění, role, opakované doručení (fronta bez duplicit).
- `npm run typecheck`, `npm run build`, `npm run nahled`.
- Snímky: `PORT=<port> VYSTUP=<adresář> node nastroje/snimky.mjs` nad `python3 -m http.server <port> --directory out` — 360/390/768/1280/1440, kontrola chyb v konzoli a vodorovného přetékání.

## Čerstvost a výpadky

- Přehled ukazuje **poslední úspěšné ověření** (`posledniOvereni()`), ne čas sestavení. Starší než 24 h → pruh nad obsahem; starší než 72 h → „zastaralé“ u každé položky.
- Když sběr selže, data zůstanou v posledním stavu a web to napíše. Nikdy se nedopočítává.
- Service worker: stránky ze sítě, kopie jen pro výpadek. Nová verze pošle zprávu a stránka nabídne „Obnovit“; bez připojení se ukáže lišta „Bez připojení“. Verze mezipaměti: `VERZE` v `public/sw.js` (měnit při každé změně skořápky).

## Odběr

- RSS (`/feed.xml`) se generuje při buildu — vždy funkční.
- Účty, týdenní souhrn (výchozí) a okamžitá upozornění jen s běžícím API (`NEXT_PUBLIC_API_URL`). Fronta má jedinečný index `(zprava_id, ucet_id, druh)` — migrace `api/migrace/0003_fronta_bez_duplicit.sql`. Odhlášení v účtu.
- Kanály bez adresy v `KANALY` se **nezobrazují** vůbec.

## Chybějící nastavení (co musí doplnit provozovatel)

| Kde | Co | Bez toho |
|---|---|---|
| GitHub secrets | `CLOUDFLARE_API_TOKEN` s právy Pages, D1 Edit, Workers Scripts Edit | API se nenasadí *(doplněno 13. 9. 2026)* |
| GitHub secrets | tentýž token, práva pro zónu `czechpatrol.cz`: DNS Edit, Zone Settings Edit, Dynamic Redirect Edit | workflow Doména nezaloží záznamy DNS ani HTTPS; web na `czechpatrol.cz` nenaběhne *(doplněno 22. 9. 2026, viz část Doména)* |
| GitHub variables | `API_URL` | účty, souhrn a tipy do správy vypnuté |
| GitHub secrets | `OPENAI_API_KEY` **nebo** `ANTHROPIC_API_KEY` (stačí jeden) | tři věci neběží: překlady rozhraní zůstávají česky, sběr netřídí kandidáty modelem a odmítnuté zprávy se neposuzují |
| GitHub variables | `OPENAI_MODEL` *(nepovinné)* | model se vybere sám z toho, co účet nabízí — viz „Který model se použije“ |
| GitHub secrets | `GH_TOKEN_SBER` — fine-grained token jen na `tessmickova/czechpatrol`, práva **Actions: Read and write** a **Metadata: Read** | sběr běží jen na plánovači GitHubu *(doplněno 13. 9. 2026)* |
| GitHub secrets | `TELEGRAM_WEBHOOK_SECRET` + proměnná `TELEGRAM_BOT_JMENO` | webhook Telegramu se nenastaví — bot nepřijímá `/start` a `/stop`, odesílat umí |
| `src/config/web.ts` | `PROVOZOVATEL.nazev`, `PROVOZOVATEL.kontakt` | stránky o projektu, soukromí a podmínkách říkají, že provozovatel není uveden; **platby a sběr e-mailů se bez uvedeného provozovatele nesmějí spustit** |
| GitHub secrets | `KLIC_SIFROVANI` — 32 náhodných bajtů base64url (`openssl rand -base64 32 \| tr '+/' '-_' \| tr -d '='`) | Premium se nespustí: kódy kreditů a e-maily u účtů se ukládají šifrovaně a bez klíče se nic nezapíše *(doplněno 22. 9. 2026)* |
| GitHub secrets + variables | `COMGATE_MERCHANT`, `COMGATE_SECRET` (secrets), `COMGATE_TEST` (variable, výchozí `true`) | web říká „odemknutí připravujeme“; `POST /platby/zacit` vrací 503. Webhook brány: `POST <API_URL>/platby/webhook/comgate` — nastavit v portálu Comgate *(doplněno 22. 9. 2026)* |
| GitHub secrets + variables | `EMAIL_POSKYTOVATEL` (`resend` nebo `postmark`, variable), `EMAIL_API_KLIC` (secret), `EMAIL_ODESILATEL` (variable, např. `kredit@czechpatrol.cz`, s DKIM/SPF na doméně) | e-maily s kódem kreditu zůstávají ve frontě QUEUED; kód je vidět v účtu *(doplněno 22. 9. 2026)* |
| GitHub secrets | `ESHOP_TOKEN` — serverový token, kterým e-shop volá `POST /kredity/overit` a `POST /kredity/uplatnit` | kredity se neuplatňují; web to říká („po spuštění e-shopu“) *(doplněno 22. 9. 2026)* |
| GitHub secrets | `KOMUNITA_TELEGRAM_ODKAZ`, `KOMUNITA_WHATSAPP_ODKAZ` — pozvánky do skupiny a chatu pro Premium | v účtu je „pozvánky připravujeme“; odkazy nikdy nejdou do veřejného kódu webu *(doplněno 22. 9. 2026)* |
| `src/config/web.ts` + secrets | žebříček připravenosti (`/odolnost/`) běží jen s uvedeným `PROVOZOVATEL` a s `KLIC_SIFROVANI` (kontakt se ukládá šifrovaně) | na webu je jen seznam a věta „zařazení připravujeme“; formulář s e-mailem a telefonem se neukáže *(doplněno 22. 9. 2026)* |
| `src/config/web.ts` | `TIPY_MAIL` | formulář „Chybí tu událost“ odkazuje jen na GitHub |
| `src/config/web.ts` | `BUY_ME_A_COFFEE_URL` | stránka Podpořit nemá tlačítko |
| `src/config/web.ts` | `IZS_KONTAKT` | role partnera IZS se nepřijímá |
| env | `NEXT_PUBLIC_MERENI_URL` | měření vypnuté (nic se neposílá) |
| data | `data/nato.json` položka `vychodni-kridlo` nikdy neověřena | zobrazuje se „neověřeno“ |

## Náklady

`docs/naklady.json` jsou jediné vstupy; `npm run naklady` vypíše scénáře. Stránka `/podporit/` čte tentýž soubor.

## Automatický sběr událostí

Hodinový sběr (`sber/udalosti.ts`) čte RSS kanály úřadů, redakcí a vyhledávací kanály Google News (`sber/zdroje-udalosti.ts`) a zachytí zprávu jen tehdy, když obsahuje **skutek nebo úřední rozhodnutí** (seznam `AKTY`: sabotáž, výbuch, poškozená infrastruktura, narušení vzdušného prostoru, sestřelený dron, kybernetický útok s následkem, zadržení a obvinění, vyhoštění diplomata, nouzový stav, mobilizace, uzavření hranic, článek 4 nebo 5) **a zároveň je jasné, kde se to stalo**. Prohlášení, sliby, plány a domácí politika s ekonomikou jsou vyloučené (`VYLOUCIT`) — web není zpravodajství. Klíčová slova se hledají od začátku slova (`obsahujeSlovo`), protože kmen `bis` se jinak trefí doprostřed jména „Babiš“. Ke zprávě se odhadne země a oblast a zapíše se do `data/kandidati.json`. Web je ukáže hned jako **„automaticky zachyceno · čeká na ověření“** — čárkovaně, bez závažnosti; do počtů, hodnocení ani RSS nevstupují. Duplicitní adresa nebo stejný titulek se nezapíše dvakrát; po třech týdnech kandidát sám odchází. Se secretem `ANTHROPIC_API_KEY` model vyřadí nerelevantní zprávy a doplní český titulek a shrnutí (označeno „přeloženo modelem“); bez klíče běží jen pravidla.

Převzetí kandidáta do záznamů: `node nastroje/prijmi-kandidata.mjs <id>` vypíše kostru; člověk doplní fakta, závažnost a jistotu, nastaví `lidskyOvereno: true` a vloží do `data/incidenty.json`. Sběr pak kandidáta sám odloží (stejná adresa zdroje).

### Boxy Incidenty na hranicích a Mezinárodní vody (od 20. 11. 2026)

Na úvodu stojí místo sloupce „Doloženo zdroji“ dva boxy (doložené záznamy
jsou dál na stránce Události). Pravidla jsou pevná (`src/lib/temata.ts`,
testy `testy/temata.test.ts`) a obnovují se s každým během sběru:

- **Hranice**: země NATO na hranici s Ruskem nebo Běloruskem a Rumunsko
  (PL, LT, LV, EE, FI, NO, RO) a zároveň kategorie hranice nebo drony,
  nebo druh naléhavosti „posílení hranice NATO“ či „narušení vzdušného
  prostoru“. Záložky jen u zemí, které mají aspoň jednu událost.
- **Mezinárodní vody**: moře nebo mořské dno v textu (Balt, Černé
  a Severní moře, Finský záliv, námořní míle, podmořský kabel), nebo
  plavidlo spolu s incidentem. Má přednost před hranicí.
- Ukrajina, Rusko a Bělorusko jsou mimo (rozsah války).
- Záznamy za 60 dní, zachycené zprávy z celé fronty (tři týdny). Štítek
  u řádku říká, co je doložené, co jen z médií a co zachycené.
- **Důležité** (rámeček): skupina zachycených zpráv se stejným pravidlem
  jako naléhavé ve Signálech (aspoň dvě nezávislé redakce), nebo záznam se
  závažností Vysoká či Vážná za posledních 7 dní (jen z médií navíc se
  dvěma zdroji).
- Signály z médií tyto zprávy neukazují, aby tatáž zpráva nestála vedle
  sebe dvakrát.
- Na počítači lícují boxy s horní i dolní hranou Signálů a ukazují jen
  celé řádky, kolik se vejde; na mobilu nejvýš šest a dva.

### Zdroj, který tvrdí něco jiného než ostatní (od 9. 11. 2026)

Když o téže události píše víc zdrojů a jeden z nich tvrdí něco zásadně
jiného — napadený web hlásí jaderný útok, nebo naopak „nic se nestalo“ —,
web ho označí. Pravidla jsou pevná, bez modelu (`src/lib/odchylky.ts`,
testy `testy/odchylky.test.ts`):

- **podezřelé** (plná oranžová tečka): mimořádné tvrzení (jaderný útok,
  vyhlášení války, invaze do Česka nebo země NATO, vyhlášená mobilizace,
  článek 5, útok na Česko, evakuace celého města), které aspoň dva jiné
  zdroje o téže události neuvádějí ani v textu článku; napodobenina
  redakce; napadená redakce (`data/napadane-redakce.json`) s vlastním
  odlišným tvrzením,
- **liší se** (prázdný kroužek): totéž proti jedinému jinému zdroji;
  „nic se nestalo“ proti aspoň dvěma zdrojům, které událost uvádějí;
  mimořádné tvrzení zatím jen z jednoho zdroje.

Posuzuje se titulek a shrnutí zdroje; zápor, hrozba, cvičení a výročí
(„nejde o jaderný útok“, „hrozí jaderným úderem“, Hirošima) se nepočítají.
Úřední zdroj se neoznačuje nikdy. Podezřelá zpráva nezvýrazní událost jako
naléhavou, nepočítá se mezi redakce a řádek nezastupuje. Značka říká „liší
se od ostatních“, ne „je to lež“ — rozhoduje úřední zdroj.

Omezení: porovnávají se jen zachycené zprávy (fronta). Ověřené záznamy
mají u zdrojů jen název a odkaz, text ne, takže se porovnat nedají.
Rozdílné počty obětí se záměrně neoznačují: v prvních hodinách se čísla
mění u všech redakcí a označení by bylo víc šumu než užitku.

### Co síto nepustí — a proč se to nezahazuje

Síto na klíčová slova umí jen to, co je v seznamu. Zprávu, která je vážná, ale
napsaná mizerně — titulek „Začínáme“ nad textem o vypuknutí války — nepozná
a nikdy nepozná. Dokud se odmítnuté zprávy zahazovaly, nebylo jak to zachytit
ani zpětně zjistit, že něco uteklo.

Od 13. 9. 2026 se proto nezahazuje nic:

1. Co síto nepustí, jde do `data/fronta/odmitnute.json` i s důvodem
   (`vylouceno-tematem`, `bez-skutku`, `bez-mista`). Paměť je týden, strop 500
   položek — je to pracovní přehled, ne archiv.
2. Levný model (Haiku) jim dá druhé čtení a označí `podezreni`
   (`vysoke` / `stredni` / `zadne`) s krátkým odůvodněním. Posuzuje obsah, ne
   styl: špatně napsaný titulek nad vážnou zprávou je přesně to, co hledá.
   Nejvýš 120 položek za běh, ať náklady nemají kam utéct. Bez klíče se pass
   přeskočí a `posouzeni` zůstane `null` — **neposouzeno není totéž co „nic
   vážného“** a přehled to tak i píše.
3. `/sprava/odmitnute/` to ukáže po skupinách, nejvýš podezřelé nahoře.
4. Ruční vytažení: `node nastroje/prijmi-odmitnuty.mjs <id>` (nebo `--vazne`
   pro všechny označené jako vážné) položku přesune mezi kandidáty se stavem
   `ceka` a `klasifikace: "clovek"`. Pak ji čeká normální ověření jako každou
   jinou — otevřít zdroj, ověřit fakta, teprve pak `prijmi-kandidata.mjs`.

**Model nikdy nic nezveřejňuje ani nepřeklápí.** Jen říká, co si zaslouží lidský
pohled. Nic z `odmitnute.json` nevstupuje do počtů, hodnocení ani na veřejné
stránky. Soubor je součástí veřejného repozitáře i statického buildu — nejsou
v něm žádné neveřejné údaje, jen titulky a odkazy; drží se stranou proto, aby
zpravodajský šum nedělal obsah webu.

### Výřez ze zdroje: proč rutina osm dní nic nepublikovala

Od 6. do 14. 9. 2026 nepřibyl na web jediný záznam od automatu — všechny
publikoval člověk v interaktivním sezení. Příčina nebyla v kódu: hodinová
rutina měla v zadání otevřít zdroj a bez toho kandidáta nepřebírat, jenže
zpravodajské domény jsou z jejího prostředí blokované (`curl` na ně vrací
`000`). Dělala tedy správně nic a hlásila úspěch.

Od 14. 9. 2026 stahuje sběr na Actions začátek zdrojového článku a ukládá ho
ke kandidátovi do pole `vyrez`. Nejvýš **12 článků za běh** a jen tam, kde
výřez chybí — nedotažené doplní příští běh. Uloží se **nejvýš 1200 znaků**:
je to citace pro ověření vedle odkazu na originál, ne kopie článku.

Rutina pak ověřuje z `vyrez.text`. Záznam takhle vzniklý má
`lidskyOvereno: false` a jistotu nižší než „potvrzeno“ — ověřoval automat
z citace, ne člověk ze zdroje.

### Kdo sběr spouští

Plánovač GitHub Actions je podle vlastní dokumentace „best effort“: událost
`schedule` se při zátěži zpožďuje a **část naplánovaných běhů se zahodí úplně**
(nejhůř kolem celé hodiny, proto je náš cron v 7. minutě). V praxi to u nás
znamenalo, že z „hodinového“ sběru zbyl jeden běh zhruba za čtyři a půl hodiny.

Sběr proto spouští **Cloudflare Worker `czechpatrol-api`**, který má vlastní,
nezávislý plánovač. Tiká každých deset minut kvůli rozesílání upozornění;
v tiku v :00 a :30 navíc zavolá GitHub API `workflow_dispatch` na `sber.yml`
(`api/src/sber.ts`). Nový cron trigger kvůli tomu nepřibyl — těch je na free
plánu jen pár na worker — jen se využívá ten stávající.

Okno je desetiminutové, ne přesná minuta: kvůli pár sekundám zpoždění tiku
nechceme sběr vynechat na celou půlhodinu.

Token (`GH_TOKEN_SBER`) je v GitHub secrets a workflow `Nasazení API` ho
přenese do Workeru přes `wrangler secret put`, stejně jako telegramí token.
**Bez tokenu se nic nerozbije** — worker to zaloguje a sběr jede dál jen na
záložním plánovači GitHubu, tedy jako dřív.

> **Historie:** prvních šest běhů `Nasazení API` (5.–13. 9. 2026) selhalo na
> tom, že `CLOUDFLARE_API_TOKEN` neměl práva `Account · D1 · Edit` a
> `Account · Workers Scripts · Edit`. Worker po celou tu dobu neexistoval —
> neběžel tik, ani rozesílání upozornění. **13. 9. 2026 v 10:39 UTC se práva
> doplnila a worker se nasadil poprvé** (běh č. 7): databáze D1 založena,
> tajemství `GH_TOKEN_SBER` i `TELEGRAM_BOT_TOKEN` přenesena.
>
> `sber.yml` má od téhož dne dva záložní pokusy za hodinu (minuty 7 a 37)
> místo jednoho. Zůstávají i po nasazení workeru: dokud se spolehlivost
> workerova tiku neověří delším provozem, jsou to levné pojistky.

Protože sběr teď běží desetkrát častěji, ale data mění jen občas, **nasazení se
přeskakuje, když se nic nezměnilo**: krok „Je vůbec co nasazovat?“ porovná
`commit` z živého `/stav.json` s `HEAD`. Když se doména neozve, nasazuje se —
raději nasazení navíc než žádné.

## Strojový překlad zachycených zpráv (připraven 20. 11. 2026, VYPNUTÝ)

**Stav: vypnuto** (provozovatelka 20. 11. 2026 po kontrole ukázek). Krok ve
`sber.yml` není. Zkušební běh nanečisto přeložil 59 zpráv za 80 s, ale
zhruba polovina byla špatně a některé chyby měnily smysl: „Russian cruise
missile incursion into Poland“ → „…invaze do Polska“, „RBK cituje Ławrowa“
→ „RBK cituje porotu“. Na bezpečnostním webu to nejde. Cizí zprávy proto
zůstávají v originále a v řádku nesou „v cizím jazyce“. Níž je popsané,
jak by překlad fungoval, kdyby se zapnul znovu (lepší model, nebo placený
model přes `sber/model.ts`).


Provozovatelka: „K čemukoliv v jiném jazyce napsat ‚přeloženo:‘ a přeložit do
češtiny.“ Placený model je od září vypnutý (chybí klíč), proto zvolila
**bezplatný strojový překlad bez klíče**:

- Krok „Strojový překlad zachycených zpráv“ ve `sber.yml`, hned po sběru.
  Otevřené modely **OPUS-MT Helsinské univerzity** (Hugging Face,
  Helsinki-NLP, licence CC-BY 4.0) běží přes CTranslate2 přímo v GitHub
  Actions (`nastroje/preklad/preloz.py`). Model pro nový jazyk se jednou
  převede (int8; převod potřebuje torch, doinstaluje se jen tehdy) a drží
  se v mezipaměti. Modely Argos Translate z argos-net.com se nepoužívají:
  server stahování z GitHubu odmítá (403) a vydávat skript za jejich
  program jsme odmítli (20. 11. 2026).
- Do češtiny vede model z angličtiny; ostatní jazyky jdou přes angličtinu
  (polština, slovenština, rumunština… → angličtina → čeština), záložně
  vícejazyčný model mul→en. Jazyk zprávy se pozná z textu (langid)
  a pravidlem `jeCesky` webu.
- `PREKLAD_ZAPISOVAT`: dokud je 0, krok běží nanečisto a ukázky překladů
  jsou jen v logu běhu; na 1 se přepne po kontrole kvality.
- Překládá se titulek a shrnutí, nejvýš 60 zpráv za běh, nejnovější první.
  Původní znění zůstává (`titulekPuvodni`, `shrnutiPuvodni`), zpráva nese
  `preklad: { z, nastroj, kdy }` a web před titulkem píše **„přeloženo:“**;
  v detailu „Přeloženo strojově z angličtiny … Původně: …“.
- Kontroly výstupu: prázdný, nezměněný, smyčka opakovaných slov, výrazně
  delší než originál nebo ne česky → nezapíše se, zpráva zůstane
  v původním jazyce a znovu se zkusí za 24 hodin (`prekladSelhal`).
- Typografie podle zásad webu (české uvozovky, pomlčky, bez mezer před
  interpunkcí). Obsah se nemění a nic se nepřidává; překlad může být
  nepřesný a web to u každé zprávy říká.
- Krok nesmí shodit sběr (`continue-on-error`, strop 12 minut).
- Kdyby se vrátil klíč k modelu, `sber/model.ts` překládá nové zprávy dál
  sám (`klasifikace: "model"`); strojový překlad pak dostane jen to, co
  zůstalo v cizím jazyce.

## Model: jeden vstup, dva poskytovatelé

Model dělá tři pomocné věci: třídí kandidáty ze sběru, dává druhé čtení
odmítnutým zprávám a překládá popisky rozhraní. **Ani jedna z nich nic
nezveřejňuje** — zveřejňuje vždycky člověk. Proto `sber/model.ts` nikdy
nevyhodí výjimku ven: když model chybí nebo selže, vrátí `null` a sběr běží
dál jen podle klíčových slov.

| | |
|---|---|
| Výchozí poskytovatel | **Anthropic** (`ANTHROPIC_API_KEY`) |
| Výchozí model | **`claude-haiku-4-5`** |
| Druhá cesta | OpenAI (`OPENAI_API_KEY`), použije se, když chybí klíč Anthropic |
| Vynutit | `POSKYTOVATEL_MODELU=openai` nebo `anthropic` |
| Jiný model | proměnná `ANTHROPIC_MODEL`, případně `OPENAI_MODEL` |

Haiku je zvolené záměrně: na třídění šumu a překlad popisků je nejmenší model
z rodiny dost a běží často.

### Pozor na `effort`

Haiku 4.5 a Sonnet 4.5 parametr `output_config.effort` **odmítají chybou 400**.
Dokud tu stál `claude-opus-5`, nebylo to vidět. `sber/model.ts` ho proto posílá
jen modelům, které ho znají — jinak by po přepnutí na Haiku každé volání spadlo
a protože se chyby tady záměrně polykají, projevilo by se to jen tím, že by
model tiše přestal fungovat. Hlídají to testy v `testy/model.test.ts`.

## Cizojazyčné přehledy

`/[jazyk]/` staví přehled v patnácti jazycích (`src/lib/jazyky.ts`): angličtina,
němčina, polština, slovenština, ukrajinština, litevština, lotyština, estonština,
finština, švédština, norština, dánština, rumunština, bulharština, maďarština.
Výběr jde po zemích, o kterých máme nejvíc záznamů, a po sousedech.

Stránka se **skládá z číselníků**, ne z přeložených vět o událostech: země,
kategorie, úroveň závažnosti, stav vyšetřování a původce mají překlad
v `data/preklady/<kód>.json`, takže nová událost je v cizím jazyce čitelná hned,
jak se zveřejní, a nemůže zastarat. Titulek zůstává česky s `lang="cs"`
a odkazem na český detail — proč, viz pravidlo č. 3b v CLAUDE.md.

Názvy zemí se neudržují ručně: `Intl.DisplayNames` je odvodí z kódu ISO
(`KODY_ZEMI`). Co není stát, zůstane česky.

Úplnost hlídá `npm run kontrola:data` (oddíl 5) a `testy/preklady.test.ts`.
Chybějící klíč je **chyba**, ne varování. Test navíc hlídá, že se názvy úrovní
v překladech nerozejdou se `src/lib/skala.ts` a že každá země v datech má buď
kód ISO, nebo je zjevně nestát.

Odkaz na jazyky je v patičce a na každé cizojazyčné stránce; do hlavní
navigace nepatří — český web zůstává tím hlavním, tohle je rozcestník.

## Jak rychle se událost dostane na web

| Krok | Kdy běží | Co udělá |
|---|---|---|
| Sběr (`sber.yml`) | dvakrát za hodinu (minuty 7 a 37); po nasazení Workeru navíc spolehlivě v :00 a :30 | najde kandidáty a zapíše je do `data/kandidati.json`; web je hned ukáže jako „automaticky zachyceno, čeká na ověření“, ale do počtů nevstupují |
| Hodinové ověření (Routine) | každou hodinu | otevře zdroje nejvýš pěti nejnovějších kandidátů, ověřené převezme do `data/incidenty.json` a pushne |
| Nasazení (`nasazeni.yml`) | po každém pushi a po sběru | přepočítá a nasadí web; když se od posledního nasazení nic nezměnilo, přeskočí se |
| Rozhlas (`rozhlas.yml`) | po pushi měnícím záznamy | pošle zprávu do Telegramu |
| Denní audit (Routine, 4:15) | jednou denně | projde starší kandidáty, opravy a soulad webu s realitou |

Od zachycení k záznamu na webu a do Telegramu tedy uplyne nejvýš zhruba dvě
hodiny. **Rychleji to vědomě nejde**: publikuje se až to, co je doložené
úředním oznámením nebo agenturou. Tvrzení z monitorovacích kanálů a sociálních
sítí, typu „právě letí střela nad městem“, se nezveřejní ani jako možnost —
to je přesně poplašná zpráva podle Pravidla č. 0.

Štítek **„nové“** u záznamu se počítá v prohlížeči a drží dvanáct hodin od
zjištění. Kdyby se počítal při sestavení, visel by i na dva dny starém záznamu.

### Naléhavé zprávy: kde jsou a kdo je schválí (doplněno 2. 11. 2026)

Kandidát, kterého síto označí jako naléhavý (`naliehave.druh`: mobilizace,
krizové vysílání, článek 4/5, mimořádný stav, hranice ČR, narušení
vzdušného prostoru Aliance, od 2. 11. 2026 i posílení hranice členského
státu s Ruskem nebo Běloruskem), se do 48 hodin ukazuje v boxu
Souhrn situace (počet a druh; blok v hlavním sloupci byl 2. 11. 2026
odstraněn jako příliš poplašný) a ve sloupci Signály z médií, s proklikem do fronty
(`/udalosti/?tab=cekajici#<id>`) a na zdroj. Je to pořadí ve frontě, ne
tvrzení: do počtů nevstupuje a odznak říká „čeká na ověření“.

Jak se z něj stane záznam (tři cesty, všechny končí commitem v repozitáři):

1. **Hodinová rutina** (Routine „ověření“) otevře zdroje nejvýš pěti
   nejnovějších kandidátů; co doloží druhým nezávislým zdrojem, zapíše do
   `data/navrhy.json`. Návrh s úředním zdrojem se zveřejní sám, návrh jen
   z médií čeká na člověka.
2. **Správce ve Správě** (`/sprava/`, karta „Návrhy ke schválení“) návrh
   schválí nebo zamítne; stránka rozhodnutí jen odešle, práci udělá
   workflow `schvaleni.yml` stejným příkazem jako `npm run spravce schval`.
   Kandidát, ke kterému rutina návrh neudělala, tam není — nejdřív ho
   musí zpracovat rutina (lze ji ručně zadat kartou „Zadání pro Patrola“)
   nebo člověk z příkazové řádky.
3. **Z příkazové řádky:** `npm run spravce fronta` (naléhavé nahoře),
   `npm run spravce prijmi <id>` vypíše kostru záznamu; člověk doplní
   fakta, závažnost a jistotu, nastaví `lidskyOvereno: true`, vloží do
   `data/incidenty.json` a pushne. Sběr pak kandidáta sám odloží.

Pravidlo zůstává: zpráva z jediného média (např. Ukrajinska Pravda
o narušení vzdušného prostoru) se nezveřejní, dokud k ní není druhý
nezávislý zdroj — ideálně úřední (ministerstvo obrany dané země, NATO).

### Signály z médií a Souhrn situace jsou jedna množina (doplněno 3. 11. 2026)

Sloupec „Signály z médií“ na úvodu a box „Souhrn situace“ vpravo berou
zachycené zprávy podle jednoho pravidla (`src/lib/signaly.ts`): naléhavá
zpráva jde do sloupce vždy, i v cizím jazyce (štítek „naléhavé“, v rozbalení
„k okamžité kontrole: …“ a „v cizím jazyce“); ostatní cizojazyčné zůstávají
jen ve frontě a sloupec je ukazuje jako počet s odkazem. Do 3. 11. sloupec
bral jen česky psané titulky a Souhrn hlásil zprávu z Lotyšska, která ve
sloupci nebyla.

Tatáž událost z několika redakcí je **jeden řádek** (`seskupSignaly`
tamtéž): zprávy o téže zemi nejvýš dva dny od sebe patří k sobě, když je
síto označilo stejným druhem naléhavosti (tak se potkají i různé jazyky)
nebo mají aspoň tři společná vzácná slova v titulku (stejné pravidlo jako
`nastroje/podobna-udalost.mjs`). Řádek zastupuje nejnovější česky psaná
nebo naléhavá zpráva, v řádku stojí počet redakcí a po rozbalení seznam
zdrojů s vlajkou země redakce (`zemeZdroje`: ze jména zdroje, z národní
domény, nebo ze známé redakce; jinak bez vlajky). Souhrn situace počítá
stejně: události, ne zprávy, a u druhu počet zdrojů.

### Hlavní událost a navazující zprávy (doplněno 13. 12. 2026)

Provozovatelka: „Nemělo by se zveřejňovat každá kravina ohledně incidentu.
Ty by mohly být jako souhrny 1–3 větami vnořené pod hlavní událost. Pouze
pokud je k události něco zásadního pro bezpečnost, může to být zvlášť.“

- **Pod zveřejněný záznam** (`seskupUdalosti` v `src/lib/signaly.ts`):
  zpráva ze stejné země do 5 dní od poslední aktualizace záznamu, která
  s ním sdílí jméno (místo, osobu, věc s velkým písmenem uprostřed věty)
  a další slovo, nebo slovo a týž skutek (kyber, sabotáž, drony,
  infrastruktura, hranice). Jména zemí a slova z většiny titulků se
  nepočítají. Řádek pak zastupuje záznam (štítek Doloženo) a ukáže se ve
  Signálech jen tehdy, když k němu přibyl signál.
- **Mezi sebou**: skupiny o téže události za 72 hodin se slijí; u malé
  země stačí týž skutek („výbuch u Bělehradu“), u denně omílaných zemí
  (ČR, Polsko, Rusko, Ukrajina…) je potřeba víc společných slov. Zpráva
  z jiné země, která tu druhou jmenuje („Česko nabízí Srbsku pomoc po
  výbuchu“), patří k ní. Hlavní je první česky psaný signál — ten bývá
  o tom, co se stalo.
- **Předmět, ne druh (17. 12. 2026):** „Kyberútok na Orlen“ stál pod
  kyberútokem na vnitro, protože obě zprávy sdílely „kyberútok“. Slova
  o druhu věci (kyberútok, výbuch, drony, útok, zranění, armáda, ministerstvo,
  systémy…) a jména zemí se mezi společná slova nepočítají (`DRUHOVA_SLOVA`,
  `JMENA_ZEMI`). Připojit smí jen předmět: kdo nebo co bylo zasaženo a kde.
  Pojistka: jméno ve zprávě, které v záznamu nepadne („Unipetrol“, „Trump“),
  znamená jiný předmět — připojí se jen při třech společných věcných slovech.
  Při nejistotě zůstane zpráva samostatně: chybějící vnoření je menší chyba
  než špatné. Každá chyba z provozu má test v `testy/signaly.test.ts`.
- **Pod řádkem** nejvýš tři navazující titulky, zbytek počtem („+ 31 dalších
  zpráv k téže události“). Naléhavá zpráva se nikdy nevnořuje.
- **Pořadí**: naléhavé, pak důležité za 48 hodin (záznam s novými zprávami,
  nebo aspoň tři redakce či zprávy), pak ostatní; v každém patře nejnovější
  nahoře. Totéž platí v boxech Na hranicích a Mezinárodní vody.
- **Telegram**: aktualizace záznamu jde do kanálu hned jen tehdy, když nová
  položka historie nese `novySignal: true` (zásadní změna); ostatní
  doplnění přijdou souhrnně v přehledu dne.

### Důležitost události (doplněno 21. 12. 2026)

Provozovatelka: „Důležité zprávy zapadly, protože je přehlušily méně
důležité, byť byly k tématu nebo měly klíčové slovo. To neurčuje, zda je
zpráva relevantní.“ Do té doby o pořadí ve Signálech rozhodovalo datum
a o přijetí téma titulku.

`src/lib/dulezitost.ts` hodnotí UDÁLOST (hlavní zprávu, navazující zprávy
a zveřejněný záznam dohromady) podle otázek člověka v Česku:

1. **Co se stalo** — z titulků: oběti, sestřelený dron / narušený vzdušný
   prostor, útok na stát či kritickou infrastrukturu (v témže titulku
   kyber-slovo, cíl a zásah — „Kyberútoky budou přibývat, varuje úřad“ není
   útok na úřad), zmařená sabotáž a zatčení, výbuch, zranění, evakuace,
   výpadek služeb, úřední varování, připsání útoku státu. Nehoda bez známek
   útoku (kotel, havárie) a slovo v uvozovkách („koalici vybuchlo“) se
   nepočítají plně; rozbor, pomoc, reportáž bez následku jdou dolů.
2. **Jak blízko** — Česko 30, soused 20, východní křídlo NATO 15, Evropa 10.
3. **Dopad na Česko** — česká firma, služba, lidé u události jinde (+15).
4. **Kolik redakcí a úřad** — nezávislé redakce včetně zdrojů záznamu.
5. **Čerstvost** — podle poslední zprávy; naléhavost ze síta přidá, ale
   patro „naléhavé“ řídí její lhůta.

Úrovně: klíčové (≥ 70), důležité (≥ 40), běžné. Pořadí ve Signálech
a v boxech: naléhavé → klíčové → důležité → běžné, v patře nejnovější.
Naléhavé a klíčové jsou vidět vždy. Důležitá událost se do Signálů
dostane i bez české zprávy (rumunské drony, polské zatčení). Rozbalení
řádku říká „Proč nahoře“ slovy. Pod událostí jde zásadní vývoj (oběti,
kdo za tím je, zatčení, obnova, úřední rozhodnutí — ne popření a reakce)
první a čerstvý do 24 h má „nově“.

Záznamy živé posledních 14 dní nesou na úvod všechna fakta a názvy zdrojů
(`odlehciProUvod`) — podle titulků zdrojů se k českému záznamu připojí
i anglická zpráva. Každá kalibrace má test v `testy/dulezitost.test.ts`
ze skutečných titulků.

### Typy útoků a rady občanům (doplněno 3. 11. 2026)

Stránka `/typy-utoku/` řadí typy útoků podle naší evidence (doložené
případy z `data/incidenty.json` a zprávy z banneru o internetu z
`data/kyber.json` a `data/kyber-archiv.json`) a u každého typu dává tři
poslední doložené příklady se zdrojem. Obsah rad je v `data/typy-utoku.json`:
co to je, co předem, co když nastane, odkazy. Stejné body se ukazují jako
najížděcí „Co mohu udělat“ u karty záznamu, v detailu, v rozbaleném řádku
aktualit, u zpráv banneru o internetu a u kandidáta ve frontě
(`src/components/rada-k-typu.tsx`). O typu rozhoduje kategorie skutku,
ne souvislosti (`PRIORITA_TYPU` v `src/lib/typy-utoku.ts`).

Pravidla obsahu (hlídá `testy/typy-utoku.test.ts`): odkazy jen na úřady,
které web používá jinde (HZS, NÚKIB, MV, DROZD, ČRo), nebo na vlastní
stránky; žádné dávky, úprava vody ani elektřina; žádná evropská statistika
— čísla jsou počty z naší evidence a stránka to říká. Nový typ = nový
objekt v JSON s `kategorie` nebo `druhyKyber`, nic dalšího se neprogramuje.

### Situace teď: podle čeho se tachometr počítá (doplněno 4. 11. 2026)

> Ukazatel je od 19. 11. 2026 skrytý (`SPUSTENO.situaceTed`), výpočet běží dál.

Tři ukazatele, každý z jiného zdroje (podrobně `/metodika/#situace-ted`):

- **Evropa · dnes** (`sber/hodnoceni.ts spocitejStav`): zveřejněné případy
  a aktualizace, lidsky ověřené nebo automaticky doložené (dva zdroje, jeden
  úřední), za 14 dní; střední závažnost, mimo Česko o stupeň níž; mimořádný
  signál redakce nejvýš +1 stupeň na 14 dní. **Méně než dva případy v okně =
  „Nestanoveno“** (od 4. 11. 2026; dřív výchozí „Nízká“, která při
  zastaveném ověřování vypadala jako klid). Trend se nepočítá, když sběr
  den neběžel nebo ověřování stojí přes 48 h.
- **Česko · 90 dní** (`src/components/situace-ted.tsx`): nejvyšší
  závažnost ověřených případů v Česku a operací proti občanům
  (`data/kampane.json`, kodyZemi CZ) za 90 dní. V nápovědě je téma operace
  a zasažená média — ostražitost, ne další box.
- **Běžný život · teď** (`stavObcanuZ`): úřední stav (`pravni-stav.json`)
  a provoz služeb (`provoz.json`); R1 platí opatření, O1 narušeno,
  Y1 sledujeme, jinak G1.

Nevstupují: neověřené zprávy a zachycené signály (fronta), reakce
a prohlášení, projevy bez skutku, údery uvnitř Ukrajiny a Ruska bez
následku pro sledované země, sociální sítě, historické záznamy.

### Postranní panel: Souhrn situace a Internet v Česku (doplněno 4. 11. 2026)

> **Nahrazeno 22. 12. 2026.** Oba boxy zrušil panel Dnes v Česku a box Podvody
> a falešné zprávy (`docs/DASHBOARD.md`, část 12). Počty článků se už neukazují:
> „útok na banky ×4“ byly čtyři zprávy o jednom útoku. Níž je historie.

Box „Právě ověřujeme“ je z panelu pryč (provozovatelka: Souhrn situace
stačí). Na jeho místě je **Internet v Česku** (`InternetBox`
v `src/components/internet-banner.tsx`): stav jedním slovem, počet zpráv
za 72 h, po najetí zprávy, tipy a „Automaticky ze zpráv · neověřeno“.
V hlavním sloupci zůstává rámeček jen při probíhající vlně útoků
(`InternetBanner jenUtok`). Data „Právě ověřujeme“ (`data/overujeme.json`)
zůstávají pro stránku Události.

Box ukazuje **co se děje a kde**: krátké názvy s vlajkou („🇫🇷 útok na
krevní banky“, „🇧🇪 útok na chlazení v obchodech“), táž věc z více redakcí
jednou s počtem, nejvýš tři řádky; země se pozná z titulku a původce
(„podezření padá na KLDR“) se za místo nebere; bez poznané země je tečka.
Souhrn se skládá na serveru (`src/lib/kyber-souhrn.ts`) ze snímku
`kyber.json` a archivu `kyber-archiv.json` za 72 h, do prohlížeče jde jen
hotový souhrn. Box **Tipy k přípravě** ukazuje až tři nejnovější tipy
jako řádky s názvem a datem, text a zdroje po rozkliknutí (`TipyBox`).

### Kde se na webu sbírají zprávy a odkud jsou (doplněno 4. 11. 2026)

| Místo | Odkud | Kdy se obnoví |
|---|---|---|
| Úvod · Doloženo zdroji | zveřejněné záznamy (`incidenty.json`, lidsky nebo automaticky ověřené) | po schválení návrhu nebo automatickém zveřejnění |
| Úvod · Signály z médií | záznamy „neověřeno úředně“ + zachycené zprávy z fronty | každý sběr (hodinově) |
| Úvod · Internet v Česku | `kyber.json` (média a úřady o internetu v ČR) | každý sběr |
| Úvod · Tipy k přípravě | `tipy.json` (ručně, se zdroji a platností) | ručně |
| Události | totéž co úvod, všechny záložky | jako úvod |
| Země, Analýzy, Typy útoků, feed.xml, Telegram | zveřejněné záznamy | po zveřejnění |

Když „Doloženo zdroji“ stárne, není to chyba kódu: v `data/navrhy.json`
čekají hotové návrhy na schválení (`/sprava/`, nebo `npm run spravce
schval <id>`). Válečně relevantní návrh ze dvou redakcí zveřejní sběr sám
jako „neověřeno úředně“ (`npm run spravce zverejni`, běží v `sber.yml`).

### Sloupce na úvodu a kolik redakcí zpráva potřebuje (doplněno 4. 11. 2026)

> Od 22. 12. 2026 je místo sloupců jeden box Co se stalo s přepínačem. Pravidla
> o útoku, redakcích a naléhavosti platí beze změny (`src/lib/uvod/radky.ts`).

- Oba sloupce (Doloženo zdroji, Signály z médií) ukazují **osm řádků** i na
  telefonu; dřív se na mobilu schovávalo od šestého.
- Do Signálů jde jen zpráva **o útoku nebo ohrožení** (`jeOUtoku`
  v `src/lib/signaly.ts`: slova o útoku, sabotáži, dronech, kyberútoku,
  hrozbě, špionáži…; ne domácí politika, cvičení, kultura, nehody).
  Co neprojde, zůstává ve frontě a sloupec to ukazuje jen jako počet
  „+ N dalších ve frontě“.
- **Kolik redakcí**: zpráva o útoku stojí na dvou nezávislých redakcích
  (dvě různé domény). Je-li mezi zdroji redakce s doloženým průnikem
  (`data/napadane-redakce.json`, každá položka se opírá o rozebranou
  operaci v `kampane.json`), chce to **tři**. Napodobenina redakce
  (`falesne`, např. lrozhlas.cz) není zdroj nikdy. Pravidlo je v jednom
  modulu `nastroje/napadane-redakce.mjs` a platí pro automatické
  zveřejnění, kontrolu dat, rozhlas do kanálů i zadání rutiny. Seznam
  doplňuje provozovatelka; `do` říká, kdy riziko pominulo.

### Naléhavé nahoře a vlajky podle místa události (doplněno 9. 11. 2026)

Zpráva, kterou síto označí jako naléhavou, stojí ve sloupci **Signály
z médií** nahoře, dokud běží lhůta jejího druhu. Lhůta je v
`src/lib/naliehave.ts` (`PLATNOST_HODIN`) a běží od poslední naléhavé
zprávy o téže události, takže nové zprávy ji prodlouží:

| Druh | Lhůta | Rámeček |
|---|---|---|
| vyhlášení mobilizace v Rusku, článek 4/5 NATO, mimořádný stav v ČR | 14 dní | silný |
| uzavření hranic ČR | 7 dní | silný |
| krizové vysílání | 2 dny | silný |
| přípravy mobilizace, posílení hranice NATO | 7 dní | tenký |
| narušení vzdušného prostoru Aliance | 3 dny | tenký |

**Zvýrazní se jen událost, o které píší aspoň dvě nezávislé redakce**
(s napadenou redakcí mezi zdroji tři; doplněno téhož dne). Počítají se
různé domény všech zpráv o události, i těch, které síto naléhavými
neoznačilo; pravidlo je společné se zveřejněním
(`nastroje/redakce-pravidla.mjs`, bez čtení souborů, aby běželo i na webu;
`napadane-redakce.mjs` ho jen obaluje daty ze souboru). Naléhavá zpráva od
jedné redakce zůstane v běžném pořadí jako „zachyceno“ a po rozbalení řekne,
kolik redakcí chybí. Totéž platí pro Souhrn situace. Telegram a počet ve
Správě se nemění: Správa je pracovní fronta a jednozdrojovou naléhavou
zprávu tam správce vidět má.

Tloušťka rámečku je stupeň ze sběru (1 silný, 2 tenký). Naléhavé řádky
jsou mezi sebou podle data, pod nimi ostatní podle data. Místo data říkají
„před 3 dny“, po rozbalení „Nahoře do …“. Po lhůtě se zařadí mezi ostatní
a štítek „naléhavé“ ztratí. Stejnou lhůtu používá Souhrn situace vpravo
i počet ve Správě (dřív pevně 48 h). Naléhavost nese jen zachycená zpráva;
schválený záznam ve sloupci Doloženo zdroji ji zatím nepřebírá.

**Vlajka je vždy země, kde se věc stala**, ne země redakce. Seznam zdrojů
po rozbalení vlajky nemá. Sběr určuje zemi nejdřív z titulku: první země
v titulku vyhraje, kromě Ruska, Ukrajiny a Běloruska a kromě místa za
předložkou trasy („do Prahy“, „to Rome“, „Dublin-Rome“). Bez země
v titulku platí dosavadní pravidlo nad titulkem a shrnutím. Čekající
zprávy se podle titulku přepočítají při každém sběru (`zemeZTitulku`
v `sber/udalosti.ts`); 9. 11. 2026 se tak opravilo deset zpráv, např.
francouzské vyšetřování bombových hrozeb dřív neslo českou vlajku.

### Co naladit v krizi (doplněno 5. 11. 2026)

Box v postranním panelu a oddíl v postranním menu nad tísňovými čísly:
hlavní vysílání (ČRo Radiožurnál) podle kraje, bez zjišťování polohy —
čtenář si kraj vybere dlaždicí a volba zůstává jen v jeho prohlížeči
(`localStorage`, klíč `czechpatrol.kraj`). DAB+ a televize (ČT24) na
poloze nezávisí; kmitočet FM se liší po vysílačích.

**Kmitočty jsou z oficiálních dat Českého rozhlasu** — stránka „Vysílače
a frekvence“ (`https://portal.rozhlas.cz/vysilace/`) čte rozhraní
`bridge.rozhlas.cz/vysilace/get-transmitters/`; totéž čte nástroj
`npm run kmitocty` (`nastroje/kmitocty-cro.mjs`) a přepíše pole `fm`
a `dab` u krajů v `data/krizove-vysilani.json`, s datem stažení v
`kmitocty.stazeno`. Ručně se čísla nepíší. Nástroj:

- bere jen Radiožurnál (id stanice 1) v provozu (`status 0`),
- vysílač přiřadí kraji podle regionu studia ČRo (tabulka
  `REGION_NA_KRAJ` v nástroji — regiony nejsou kraje, např. „ČRo Sever“
  = Ústecký, „ČRo Region, Středočeský kraj“ = Středočeský),
- seřadí vysílače podle výkonu (první bývá slyšet v celém kraji),
- k DAB+ přidá blok multiplexu ČRo (12C v Čechách, 12D na Moravě),
- vypíše, co nedokázal přiřadit (vysílač bez regionu zůstane mimo).

Spouští se ručně, když ČRo změní síť; v CI neběží. Poprvé spuštěno
5. 11. 2026 (156 vysílačů). Přepínač `--nacisto` jen vypíše, `--ze-souboru
cesta.json` čte uložená data místo stahování; když Node nevidí proxy,
nástroj zkusí `curl`. Test `testy/krizove-vysilani.test.ts` hlídá pásmo
87,5–108 MHz, zdroj z domény rozhlas.cz, čtrnáct krajů, u každého aspoň
jeden kmitočet FM a blok DAB+ a pořadí podle výkonu.

V boxu je po výběru kraje seznam vysílačů s kmitočtem (nejsilnější
první), u DAB+ blok multiplexu, a v patičce boxu odkaz na zdroj s datem
stažení.

**Scénáře** (téhož dne: „příprava na více scénářů, nejen zapnutí rádia“):
box se jmenuje „Co naladit a co dělat“ a pod vysíláním má šest zavřených
řádků z `data/scenare-krize.json` — vyřazené chlazení v obchodech, útok
na nemocnici nebo krevní banku, výpadek elektřiny, bez internetu a plateb,
podvodné zprávy po útoku, evakuace a bombová hrozba. Po rozkliknutí pár
bodů *předem*, pár bodů *když nastane*, odkazy na úřad nebo stránku webu
a na doložené případy typu. Body se neberou odnikud nového: opakují typy
útoků, seznamy zásob a průvodce, bez dávek léků, úpravy vody a zásahů do
elektřiny. Pole `signaly` je regulární výraz na řádky boxu Internet
v Česku: když se scénář právě hlásí v médiích („útok na krevní banky“),
jde v seznamu nahoru a nese vlajky zemí z toho boxu — bez rámečku a bez
barvy. Totéž je v postranním menu nad tísňovými čísly (bez živých vlajek).
Test `testy/scenare-krize.test.ts`.

Tísňová čísla v menu mají nadpis „Nezahlcujte tato čísla“ a jednu větu,
kdy volat; informace má čtenář hledat ve vysílání nad nimi.

### Správa: co kde najdete (doplněno 2. 11. 2026)

Po přihlášení je v hlavičce tlačítko **Účet** (u správce **Správa**
s červenou tečkou) a v účtu nahoře přehled „Co máte k dispozici“:
upozornění, Můj přehled, odolnost a Premium, žebříček, kredity, u správce
první řádek „Správa: co čeká na rozhodnutí“.

`/sprava/` začíná seznamem front s počty a odkazem: naléhavé zprávy ze
sběru, návrhy ke schválení, zprávy partnerů IZS, hlášení od čtenářů,
kandidáti, odmítnuté s vysokým podezřením, platby k rozhodnutí, selhané
e-maily, noví v žebříčku. Počty z databáze jsou živé (`GET
/sprava/prehled`), kandidáti a odmítnuté jsou ze sestavení webu.

Hned pod tím je **Oznámení** — jediné místo, odkud správce z webu něco
pošle ven: do veřejného kanálu na Telegramu (bot musí být správcem
kanálu, `TELEGRAM_BOT_TOKEN` + `TELEGRAM_KANAL`), čtenářům s propojeným
kanálem (přes běžnou frontu, tedy podle jejich nastavení četnosti a
závažnosti; „kritická“ projde i tichými hodinami), nebo obojí. Vždy
s potvrzením a v auditu (`OZNAMENI …`), nejvýš 10 za hodinu. Nic se
neposílá automaticky.

### Bezpečné přihlášení správce (doplněno 2. 11. 2026)

Co platí v kódu:

- Účet je passkey (WebAuthn), žádné heslo, nic k phishingu; podpis je
  vázaný na doménu (`RP_ID`), takže na podvržené adrese passkey nefunguje.
- **Správce se přihlásí jen s ověřením v zařízení** (PIN, otisk, obličej):
  API odmítne přihlášení správcovského účtu bez flagu UV
  (`api/src/auth.ts`, `prihlaseniDokoncit`). Ukradené odemčené zařízení
  s passkey proto nestačí.
- Brzdy: přihlášení 20 pokusů / 10 min, obnovovací kód 5 / 30 min,
  zaváděcí kód 5 / h z jednoho místa; v databázi jen solený otisk IP.
- Relace 30 dní klouzavě, token jen v tomto prohlížeči; odhlášení ho
  zneplatní na serveru. Web nejde vložit do cizího rámu, HSTS, CSP.
- Každý zásah správce je v auditu (`/sprava/`, Kdo co změnil).

Co má udělat provozovatel:

1. Účet správce zakládat na **vlastním zařízení s biometrií nebo PINem**
   (telefon s Face ID / otiskem, notebook s Windows Hello nebo Touch ID),
   ne ve sdíleném nebo cizím prohlížeči.
2. **Obnovovací kód** opsat offline (papír, trezor hesel), ne do poznámek
   v telefonu ani do e-mailu. Je to jediná záloha; kdo ho má, má účet.
3. První správce: `/ucet/` → založit účet → `/sprava/` → zaváděcí kód
   (`ADMIN_BOOTSTRAP_KOD`). **Hned potom kód z GitHub secrets smazat**
   a další správce přidávat jen rolí ve Správě (ve dvou lidech; druhý
   správce je i záloha proti ztrátě přístupu). Náhradní cesta bez kódu:
   workflow **„Správce ručně“** (`.github/workflows/spravce.yml`) — zadá
   se začátek identifikátoru účtu, role se zapíše přímo do D1 a zásah
   je v auditu jako `github:<uživatel>`. Spustit ho smí jen člověk
   s právem zápisu do repozitáře.
4. Ke správcovskému účtu přidat **druhý passkey** (druhé zařízení), ať
   ztráta telefonu neznamená ztrátu správy.
5. Do Správy chodit jen přes HTTPS adresu webu (czechpatrol.cz nebo
   czechpatrol.pages.dev), ne přes odkazy z e-mailů nebo chatů.
6. Na sdíleném počítači se **odhlásit** (tlačítko v účtu), ne jen zavřít
   okno — token by jinak platil dál.

## Rozhlas do kanálů

`nastroje/rozhlas.mjs` posílá krátké zprávy o nových ověřených záznamech do Telegram kanálu @czechpatrol (bot CzechPatrolBot, správce kanálu). Workflow `.github/workflows/rozhlas.yml`: po každém pushi, který mění `data/incidenty.json` nebo `data/historie.json`, odejdou **okamžité** zprávy (případy se závažností Vysoká a výš, opatření, změny právního stavu a NATO z archivu); denně v 17:00 UTC odejde **souhrn** ostatních nových záznamů. Každý záznam jednou; nová položka v historii případu = jedna zpráva „nové zjištění“. Nejvýš 8 zpráv na běh, zbytek příště. Při prvním běhu se starší záznamy jen označí za oznámené, aby kanál nezaplavil archiv. Stav: `data/fronta/rozhlaseno.json`. Automaticky zachycení kandidáti se neposílají nikdy.

### Podoba zprávy

První řádek zprávy je **barevný puntík a závažnost slovem**, stejným jako na webu: nízká, střední, vysoká, vážná (od 25. 12. 2026; předtím číslo z deseti). Slovo dává `verejnyStupen()` v `src/lib/skala.ts`; není to pravděpodobnost. Tabulka v `nastroje/rozhlas.mjs` je kopie kvůli tomu, že skript je prostý `.mjs`; test hlídá, že se obě nerozejdou. Záznamy bez závažnosti mají místo něj slovo, čím jsou (`📋 Oficiální opatření`, `💬 Prohlášení nebo reakce`, `🔁 Aktualizace případu`). Totéž slovo je na webu v hlavičce detailu a v tabulce stupnice v metodice.

Souhrn místo toho začíná **pruhem puntíků** — tolik puntíků, kolik je čeho uvnitř. Řadí se od nejzávažnějšího: 🔴 vážné · 🟠 vysoká závažnost · 🟡 střední · 🟢 nízká · 📋 opatření · 🔁 aktualizace · 💬 reakce. Když je jednoho druhu víc než šest, napíše se místo řady počet (`🟡×9`). Pod nadpisem je počet záznamů, nejvyšší závažnost slovem a legenda k barvám.

Hned pod záhlavím stojí **tučně jedna věta** — to nejpodstatnější pro čtenáře v Česku: jestli z toho něco oficiálně plyne, nebo ne. Skládá ji `klicovaVeta()` jen z toho, co v záznamu je (druh, země, vztah k ČR). **Nic se nedomýšlí a nikomu se neradí, jestli někam jet nebo nejet** — na to data nestačí a projekt to nedělá ani na webu. U souhrnu je tučná věta jedna za celou zprávu: platí-li dnes v Česku něco nového, řekne co; jinak řekne, že nic.

Dál má zpráva **pevné pořadí a jde na jednu obrazovku**: záhlaví s puntíkem,
krátký titulek, řádek země · druh · datum, tučná věta, jedna věta **co se stalo**
(u aktualizace to nové), jedna věta **Nepotvrzeno**, řádek Jistota · Pachatel ·
Stav vyšetřování, řádek **poměru zdrojů** a odkaz na celý záznam. U opatření
a záznamů týkajících se ČR přibývá odkaz na přehled opatření.

Kanál je **upozornění, ne archiv**. Do září 2026 se posílal celý rozbor včetně
všech faktů, všeho nepotvrzeného, hodnocení projektu a výpisu všech odkazů;
nejdelší zpráva měla 3 500 znaků a musela se dělit. Dnes má nejdelší 983 znaků
a žádná se nedělí. Zkrátilo se ale jen to, co je o klik dál — prvky, kvůli kterým
formát vznikl, zůstaly:

| Prvek | Proč zůstal |
|---|---|
| puntík a závažnost číslem | míra se má přečíst, ne odhadnout z titulku |
| tučná věta o dopadu na ČR | jádro protialarmismu; skoro vždy „neplyne nic“ |
| jedna věta *Nepotvrzeno* | pravidlo č. 6: k horšímu údaji patří i to, co se nestalo |
| poměr zdrojů `Zdroje: 5 (úřady 0 · agentury 1 · média 4)` | kvůli tomuhle se odkazy vypisovaly — poměr nese i jeden řádek |
| věta, že mezi odkazy není úřední | „stojí to jen na novinách“ je podstatná informace |
| patička se slugem a datem | dělá ze zprávy citovatelný dokument |

Vypadl **výpis odkazů** (poměr nese řádek pokrytí, odkazy jsou na webu)
a **hodnocení projektu**. Hodnocení se schválně nezkracuje: zkrácené hodnocení
bez podkladu je horší než žádné, takže se do kanálu neposílá vůbec a zůstává
na webu, kde je pod ním doložení. Ostatní fakta a zbytek nepotvrzeného jsou
o jedno kliknutí dál — odkaz vede na `/incident/<slug>/`.

Úplný výpis zdrojů po skupinách (`sestavZdroje`) v kódu zůstává pro případ
použití mimo kanál; zpráva ho nevolá.

V souhrnu jsou položky zkrácené na titulek, hodnocení, počet zdrojů a odkaz, seřazené podle naléhavosti (opatření nahoru, při shodě české dřív) — souhrn je přehled, ne čtení.

Přístupy: secret `TELEGRAM_BOT_TOKEN`, volitelně variable `TELEGRAM_KANAL` (výchozí @czechpatrol). Bez tokenu skript skončí bez chyby a nic neposílá. Test: workflow Rozhlas ručně s volbou „Poslat testovací zprávu“. Náhled bez odeslání: `node nastroje/rozhlas.mjs --okamzite --nacisto` — ukáže ale jen to, co ještě neodešlo.
Podobu zprávy u libovolného záznamu (i už odeslaného) vykreslí
`node nastroje/nahled-zpravy.mjs <slug> [--souhrn] [--holy]`, případně
`node nastroje/nahled-zpravy.mjs --nejdelsi 3` pro nejdelší zprávy v datech.

Číselníky (`Z_DESETI`, `PUVODCI`) jsou v `rozhlas.mjs` kopie kvůli tomu, že skript
je prostý `.mjs`. Testy hlídají, že se nerozejdou s `src/lib/` a s daty — jednou už
se to stalo a do souhrnu prošlo „Pachatel: undefined“.

## Stav pro routines

`.github/workflows/stav-pro-routines.yml` běží po každém Nasazení, dvakrát denně
a na vyžádání. Zapisuje do repozitáře dva soubory, které plánované routine čtou
místo toho, aby sáhly na síť:

- `data/fronta/zivy-web.json` — dostupnost `czechpatrol.cz`, commit, ze
  kterého je živý build (bere se z `/stav.json`, pole `commit`, plněné
  z `GITHUB_SHA` při buildu), commit repozitáře a příznak `shodujeSe`, vedle
  toho `commituNavic` a `rozdilVObsahu`.
- `data/fronta/behy.json` — posledních 30 běhů workflow: název, závěr, SHA, čas
  a odkaz.

**Proč to takhle je.** Routine běží v sandboxu za agentní proxy, která doménu
`czechpatrol.cz` (i starou `czechpatrol.pages.dev`) blokuje na úrovni organizace (`connect_rejected —
organization policy`), a přístup na `api.github.com` se uděluje per session
nástrojem `add_repo`, který routine k dispozici nemá. GitHub Actions ani jedno
z těch omezení nemá, takže zjištění proběhne tam a routine ho jen přečte z gitu.

Commit se dělá výchozím tokenem, který další workflow nespouští — jinak by se to
zacyklilo s Nasazením.

**Proč nestačí holá shoda commitů.** Právě proto, že commity od botů (sběr,
rozhlas, zápis stavu) nasazení nespouštějí, je repozitář běžně o pár commitů
napřed, aniž by na webu cokoli chybělo. `shodujeSe: false` by tak hlásilo rozpor
skoro pořád. Workflow proto navíc spočítá, o kolik commitů je repozitář napřed
(`commituNavic`) a jestli se mezi nimi změnilo něco jiného než `data/fronta/`
(`rozdilVObsahu`). Za rozpor se bere jen `rozdilVObsahu: true`.

**Zápis se opakuje.** Push z tohohle workflow může selhat ze dvou přechodných
důvodů: mezitím na `main` přibyl commit z jiného workflow (rozhlas zapisuje stav
odeslaných zpráv hned po odeslání), nebo GitHub odpoví chybou 500. Krok proto
zkouší push pětkrát, mezi pokusy přebasuje na aktuální `main` a čeká 5 až 25
sekund. Obojí se stalo hned při prvních dvou bězích 13. 9. 2026.

Když se poměry změní a routine na doménu dosáhne, soubory tím nepřestanou
platit; jsou to jen zapsaná zjištění, ne náhrada ověření.


## Žebříček připravenosti (doplněno 22. 9. 2026)

Pro **přihlášené anonymní účty**. Kdo vyplní audit na `/odolnost/`
(aspoň tři oblasti), může se zařadit: k účtu se uloží skóre 0–100
(`skore()` v `src/lib/odolnost.ts`, 70 bodů zálohy, 30 horizonty),
datum, kraj, počet osob a **vygenerovaná** přezdívka („Bdělý ježek 47“,
nikdy zadaná). Jeden záznam na účet; nové vyplnění přepíše skóre a
datum, přezdívka zůstává. Veřejně (`GET /zebricek`) je vidět jen
přezdivka, skóre, datum a kraj. Nepřihlášený po vyplnění dostane otázku:
přihlásit se anonymně, nebo v žebříčku nebýt (volba se pamatuje
v zařízení).

Kontakt (e-mail, telefon) je **nepovinný**, ukládá se šifrovaně
(`KLIC_SIFROVANI`; bez klíče se pole nenabídnou), čte ho jen správce
(`GET /sprava/zebricek`, čtení kontaktů je v auditu) a slouží k pozvání
do komunity. Web to říká u polí a na stránce Soukromí (čl. 13 GDPR).
„Odejít ze žebříčku“ smaže záznam i kontakt hned; smazání účtu také.
Záznam bez pohybu ze strany provozovatele (stav `novy`/`nezajem`) se po
roce maže. Migrace `0007` tabulku z `0006` staví znovu (byla nasazena
prázdná).


## Nové riziko z tipu a téma Vesmír (doplněno 23. 11. 2026)

Provozovatelka 23. 11. 2026: zprávy o ruské družici s jadernou hlavicí
(WDR, NDR, SZ) vyhodnotit jako **nový typ rizika** — dlouhý a rozsáhlý
výpadek družic, ne krátký výpadek jednoho zařízení.

- **Hrozba `satelity`** („dlouhý výpadek družic“) v
  `data/odolnost/seznamy.json`, k ní tři položky v seznamu AI tipů
  (`druzice-zavislosti`, `mapa-bez-navigace`, `internet-druha-cesta`).
- **Tip s polem `hrozby`** (`data/tipy.json`): dokud platí (`kdy` až
  `platiDo`), dává té hrozbě tlak 3 a v kartě „AI radí“ má jisté místo
  (`novaRizika`, `pripravitTed` v `src/lib/priprava-ted.ts`). Karta pod
  seznamem odkáže na stránku z pole `odkaz`. Po `platiDo` se karta vrátí
  k výpočtu jen z doloženého. Bez tipu se nic nemění.
- **Pole `odkaz`** u tipu: web ukáže „Podrobně na webu“, kanál místo
  odkazu na úvod napíše `Podrobně: https://czechpatrol.cz<odkaz>`
  (jen cesta na našem webu, cizí adresu `sestavTip` ignoruje).
- **Stránka `/vesmir/`**: co je doložené, co by výbuch zasáhl (jak moc,
  jak dlouho, kde), příprava doma a v práci, co nevíme. Každé tvrzení má
  číslovaný zdroj. Když přibudou nové doložené informace, doplnit je tam
  s datem; když tip vyprší, stránka zůstává.
- **Czujni** v průvodci (krok Cestování): neúřední polská aplikace, stav
  `obecne`, výhrada v `poznamka` je u neúředních položek vidět přímo
  v průvodci. Provozovatele se 23. 11. 2026 ověřit nepodařilo (web
  aplikace byl z prostředí nedostupný) — při další kontrole doplnit, nebo
  položku stáhnout.

Kanál: tipy chodí nejvýš jeden za 20 hodin, takže tip o družicích odejde
hned po nasazení a tip o aplikaci Czujni nejdřív o 20 hodin později
s ranním nebo večerním během.

### Body a naplánované odeslání tipu (doplněno 24. 11. 2026)

Provozovatelka chtěla tipy „podrobněji, přehledně, stručně, přesně“ a tipy
k noční události ne ve dvě ráno.

- **`body`**: nejvýš šest konkrétních bodů, každý do 160 znaků (hlídá
  `npm run kontrola:data`, včetně zákazu rad v krizi). Kanál je pošle jako
  odrážky pod textem, web je ukáže po rozbalení tipu.
- **`odeslat`** (ISO čas): čas určila provozovatelka, takže neplatí odstup
  20 hodin; tip odejde první během po tom čase a dřív ne (ranní běhy jsou
  v 5:30 a 6:30 UTC). Dva naplánované najednou jdou po jednom za běh, dřívější
  první. Tipy bez pole čekají na odstup dál.
- Odkazy u typů útoků smějí vést jen na úřady (`testy/typy-utoku.test.ts`);
  přibyl 72h.gov.cz. Média patří do zdrojů tipu, ne do katalogu.

### Polský letecký poplach ve sběru (doplněno 24. 11. 2026)

Výstrahu RCB pro Lublinsko (23. 11., zhruba 22:30–23:53) a narušení
vzdušného prostoru ruským dronem zachytil sběr až v běhu v 01:02: předchozí
běh byl ve 22:57 a první polské články vyšly ve 23:05. Přišly bez značky
naléhavosti, protože spouštěče znaly jen česká a anglická slovesa.

- Spouštěč `vzdusny-prostor-nato` zná polsky „narusz-“, „wlecia-“,
  „wtargn-“ a „przestrzeń powietrzna“.
- Nový druh `letecky-poplach-nato` (stupeň 2, platí den): výstraha
  obyvatelům před útokem ze vzduchu v zemi Aliance — „zagrożenie atakiem
  z powietrza“, „letecký poplach“, „air raid“. RCB a polská vojvodství
  stačí jako Polsko. Výstraha RCB před počasím sem nepatří (test).
- Stupeň 2 = nahoru ve frontě, rámeček „naléhavé“ na webu, box Incidenty na
  hranicích. Do kanálu jde jen stupeň 1; polský poplach tam pošle člověk
  (mimořádná zpráva), protože bývá při každém velkém úderu na západ Ukrajiny.
- Ukrajinské monitorovací kanály (mapy tras dronů) sběr nečte: nejsou ověřené
  a přesná trasa je víc, než civilista v Česku potřebuje (BEZPECNOST-OBSAHU.md).


## Noční klid a osobní čas upozornění (doplněno 24. 11. 2026)

Provozovatelka 24. 11. 2026: „Tipy k přípravě smí chodit pouze od 7:00 do
21:00. Nedůležité zprávy, ale podstatné změny také. Pouze závažnost 7+
smí chodit i v noci.“ A každý si má umět nastavit, kdy mu co chodí —
jednoduše, podrobnosti pod Pokročilé.

**Kanál a telefony (rozhlas.mjs, `jeDen`, `smiTed`).** Od 21:00 do 7:00
pražského času odejde jen zpráva se závažností 7 a víc z 10: záznamy O a R,
mimořádné zprávy z fronty se závažností 7+, mimořádná výstraha (10) a
vyhlášení mimořádného stavu v ČR, mobilizace, uzavření hranic nebo článku
4/5 NATO (`zavaznostZmeny` = 9). Všechno ostatní — tipy, malé signály,
zprávy o internetu, ostatní změny stavů, mimořádné zprávy pod 7 — se
neoznačí jako odeslané a vezme to první běh po sedmé (7:30). Mimořádná
zpráva ve frontě s `"iVNoci": true` (a ruční `--mimoradne … --i-v-noci`)
odejde i v noci; to je výslovné rozhodnutí provozovatelky.

**Nejistý výsledek u mimořádné zprávy.** Když Telegram neodpoví do 20 s,
skript neví, jestli zpráva prošla, a znovu ji sám nepošle (mohla by přijít
dvakrát). Ve stavu (`rozhlaseno.json` → `mimoradne`) má pak `nejisty: true`
a správce dostane vzkaz. Postup: podívat se do kanálu; když tam zpráva není,
smazat její záznam v `mimoradne` a ve frontě jí dát `"bezTelefonu": true` —
odejde znovu jen do kanálu, telefony ji podruhé nedostanou. Stalo se
11. 12. 2026 u zprávy o kyberútoku na ministerstvo vnitra.

**Informativní zpráva.** Ve frontě `"informativni": true` (jen u stylu
`kratka`): místo „❗“ začíná „ℹ️“ a nese tři fakta místo dvou. Pro věci,
které mají lidé vědět, ale nemají znít jako poplach (12. 12. 2026,
Kaliningrad). S `"bezTelefonu": true` jde jen do kanálu, ne do telefonů.

**Osobní čas v telefonu (API, migrace 0011).** Odběr má `cas`
`{od, do, nocOd}`: den od–do a od jaké závažnosti smí naléhavá zpráva
přijít v noci (7–10, 11 = v noci nic). Výchozí je totéž co kanál. Volnější
než kanál to nejde. Zpráva mimo čas odběratele čeká v `push_odlozene` a
plánovač API ji doručí na začátku jeho dne (`posliOdlozene`, každých
10 minut); co čeká přes dva dny, se smaže. Rozhlas posílá do API
`zavaznost` zprávy. Stránka /upozorneni/ ukáže volbu „Kdy smí chodit“
(tři volby, vlastní hodiny pod Pokročilé) jen tehdy, když API vrátí `cas`
— dokud nové API neběží, volba se neukáže a nic nepředstírá.

**Účet.** Místo přepínače „bez tichých hodin“ dvě volby: „Ve dne všechno,
v noci jen vážné“ (výchozí, klid 21:00–7:00) a „Kdykoli“; vlastní hodiny
pod Pokročilé.

**Pozor: nasazení API od 2. 11. 2026 padá** — token Cloudflare nemá právo
na Workers Routes (chyba `/zones/…/workers/routes`). Dokud provozovatelka
tokenu nepřidá Zone · Workers Routes · Edit (a D1 · Edit, Workers Scripts ·
Edit, jak píše workflow), osobní čas v telefonu ani nový výchozí klid
u účtů nepoběží. Noční klid kanálu a telefonů na API nezávisí a platí hned.

### Jaderné zařízení ve sběru (doplněno 4. 12. 2026)

Výbuch v ruském jaderném středisku Sarov (3. 12. večer, 5 mrtvých) sběr
zachytil 4. 12. od 10:44 (iDNES, Novinky, BBC, Guardian, Deník N), ale bez
značky naléhavosti, takže se na webu ztratil mezi ostatními zprávami;
záznam a zprávu do kanálu zveřejnila provozovatelka až večer. Nový druh
`jaderny-incident` (stupeň 2, platí dva dny): výbuch, požár, havárie nebo
únik v jaderném zařízení — česky, anglicky, německy; zprávy o elektrárnách
bez nehody a o jaderných zbraních sem nepatří (test). Do kanálu dál jen po
ověření člověkem: neověřený titulek o „jaderném výbuchu“ by vystrašil.


## Výpadky úřadů (doplněno 11. 12. 2026)

Provozovatelka 11. 12. 2026 po kyberútoku na ministerstvo vnitra: „kraje
a počty zasažených měst a úřadů, kompletní seznam, přehledně, s řešením,
které úřad nabízí, nebo krizovým kontaktem — služba občanům“.

- **Stránka `/vypadky-uradu/`**: událost s krizovou linkou (klepnutím volá),
  celostátní výpadky (co, kde, co dělat, zdroj), 14 dlaždic krajů s počtem
  úřadů, které výpadek ohlásily, a seznam úřadů (co nejde, kontakt, odkaz na
  oznámení). Seznam úřadů není úplný a stránka to říká: celostátní výpadek
  platí všude.
- **Na úvodu** je výpadek dlaždicí „Úřady“ v části Služby v Česku, jen když
  probíhá: slovo a věta z pole `popis`, v podrobnostech seznam a k jakému dni to
  víme. Po čtrnácti dnech bez aktualizace dlaždice nic netvrdí a pošle stav
  ověřit; stránka napíše, že je to poslední známý stav.
- **Data `data/vypadky-uradu.json` plní člověk.** Úřad jen s odkazem na
  vlastní oznámení (`uredni: true`) nebo na zprávu, která ho jmenuje.
  Kontrola dat hlídá zdroje a kraje a varuje, když probíhající výpadek není
  24 hodin aktualizovaný. Co se nepodařilo ověřit, se nepíše (23. 12. 2026:
  „jak jsou na tom weby policie, jsme neověřili“ čtenáři nepomohlo); položka bez
  doloženého stavu do seznamu nepatří. Po obnovení: položky na `obnoveno`, událost na
  `skoncila` — box zmizí, stránka napíše, že o výpadku nevíme.
- Weby měst a Munipolis jsou z prostředí, kde se web staví, nedostupné
  (síťová pravidla); úřady se zatím dohledávají přes vyhledávač a zprávy.

## Štítek „doloženo“ a úvod po úpravách copywritera (doplněno 22. 12. 2026)

**„Doloženo“ nikdy z jednoho média.** Štítek *Doloženo* u řádku na úvodu
smí mít jen ověřený záznam (ne „neověřeno úředně“), který má úřední
(primární) zdroj, nebo o něm píšou aspoň **dvě nezávislé redakce**. Redakce
se počítá podle domény (zpravy.aktualne.cz a aktualne.cz jsou jedna).
Záznam z jedné redakce je na úvodu „jen média“. Pravidlo je v
`src/lib/doklad.ts` (`jeDolozeno`), testy v `testy/doklad.test.ts`.
Odlehčené záznamy na úvodu nesou místo odkazu „#doména“, aby šlo redakce
spočítat i u starších záznamů.

**Rozvržení úvodu** (téhož dne odpoledne nahradila stavba z `docs/DASHBOARD.md`;
tady je pro historii dopolední podoba): nahoře jen hlavička; pod ní značka, nadpis a jedna věta
s ⓘ (bez tečky a bez „čteno 15:01“), vpravo tlačítka Odběr zpráv a Podpořit
provoz a stav sběru. Pod úvodem Souhrn situace, Internet v Česku a (když
probíhají) Výpadky úřadů; pod nimi tři sloupce zpráv — Signály z médií,
Incidenty na hranicích, Mezinárodní vody. Pak Úřední stav v Česku, řada
Co naladit / Tipy k přípravě / AI radí, partneři, zásahy složek a změny.
Tečky mají jen boxy Souhrn situace a Internet v Česku. Věta „Nezávislý AI
projekt, ne úřední zdroj. V nouzi volejte 112.“ je v patičce na každé
stránce. Tlačítka obchodů s aplikacemi se přidají, až aplikace bude.

## Hlavní vypínač a oprava v kanálu (25. 12. 2026)

**Zastavit všechno:** GitHub → Actions → ZASTAVIT automatiku → Run workflow. Jde to i
z telefonu. Záznamy se přestanou samy zveřejňovat a nic neodejde na Telegram ani do
telefonů. Sběr a stav služeb běží dál. Důvod je veřejný, nepište do něj nic citlivého.
Zastaví se až další krok; co právě odchází, už vrátit nejde. Zpátky stejnou cestou,
volba `obnovit`.

**Opravit odeslanou zprávu:** do `data/fronta/opravy-kanalu.json` přidat
`{ "id": "o-…", "slug": "…", "bylo": "co jsme napsali", "plati": "co platí" }`.
Kanál to pošle jako odpověď na původní zprávu, každou opravu jednou. Když původní
zpráva neodešla, neodejde ani oprava. Vedle toho patří zápis do `data/opravy.json`.
