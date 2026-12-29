import type { NazevIkony } from "@/components/ikony";

/*
  Příprava podle toho, kdo doma žije (25. 12. 2026).

  Obecné rady počítají se zdravým dospělým s autem, internetem a penězi. Tady
  je, co se u ostatních liší. Podklad jsou stránky 72h.gov.cz (nouzové zásoby,
  evakuace, děti, pomoc sousedům) a letáky HZS, přečtené 25. 12. 2026. Kde
  krok dodáváme my, má `nase: true` a web to u něj napíše.

  Web se nikoho neptá, do které skupiny patří: nic se neukládá ani neodesílá.
  Skoro všechno jde zadarmo; nákup není podmínka.
*/
export interface KrokPotreby { co: string; nase?: boolean }
export interface Potreba { klic: string; nazev: string; ikona: NazevIkony; kroky: readonly KrokPotreby[] }

export const POTREBY_OVERENO = "2026-12-25";
export const POTREBY_ZDROJE = [
  { nazev: "72 hodin: nouzové zásoby", url: "https://www.72h.gov.cz/cs/nouzove-zasoby" },
  { nazev: "72 hodin: evakuace", url: "https://www.72h.gov.cz/cs/evakuace" },
] as const;

export const POTREBY: readonly Potreba[] = [
  { klic: "leky", nazev: "Beru léky nebo závisím na přístroji", ikona: "nemocnice", kroky: [
    { co: "Mějte doma léky aspoň na týden a na papíře jejich názvy a dávkování." },
    { co: "Zeptejte se lékaře nebo dodavatele přístroje, co dělat, když nepůjde proud. Odpověď si zapište.", nase: true },
    { co: "Když proud nejde a na přístroji závisí život, volejte 155 nebo 112. Nečekejte, až dojde baterie.", nase: true },
  ] },
  { klic: "pohyb", nazev: "Špatně chodím, vidím nebo slyším", ikona: "uzivatel", kroky: [
    { co: "Domluvte se se sousedem nebo příbuzným, kdo pro vás přijde. Radši se dvěma lidmi." },
    { co: "Kdo neslyší sirénu, ať má někoho, kdo mu napíše nebo přijde.", nase: true },
    { co: "Zeptejte se obce, jak pomáhá při evakuaci lidem, kteří sami neodejdou.", nase: true },
  ] },
  { klic: "deti", nazev: "Mám malé děti", ikona: "srdce", kroky: [
    { co: "Dejte dítěti kartičku se jménem a telefonem na vás." },
    { co: "Mluvte s ním otevřeně a klidně. Pomáhá obvyklý režim a oblíbená hračka." },
    { co: "Domluvte se, kde se sejdete, když nepůjdou telefony." },
  ] },
  { klic: "starsi", nazev: "Jsem starší nebo žiju sám", ikona: "telefon", kroky: [
    { co: "Napište si na papír čísla blízkých. Telefon se může vybít." },
    { co: "Domluvte se se sousedy, že se na sebe při výpadku přijdete podívat." },
    { co: "Podvodníci spoléhají na spěch. Peníze ani přístup k účtu po telefonu nikdy nedávejte.", nase: true },
  ] },
  { klic: "nezvyk", nazev: "Hluk, spěch a změny mě ochromí", ikona: "seznam", kroky: [
    { co: "Napište si krátký postup, co udělám první a co druhé, a dejte ho na viditelné místo.", nase: true },
    { co: "Do zavazadla přidejte, co vás uklidní: sluchátka, známé jídlo, oblíbenou věc.", nase: true },
    { co: "Řekněte blízkým předem, co vám pomáhá a co ne.", nase: true },
  ] },
  { klic: "auto", nazev: "Nemám auto", ikona: "auto", kroky: [
    { co: "Domluvte se předem, s kým byste mohli jet.", nase: true },
    { co: "Zavazadlo si sbalte tak, abyste ho unesli." },
    { co: "Kdo nemá odvoz, jde při evakuaci na určené místo. Kde je, oznámí obec." },
  ] },
  { klic: "penize", nazev: "Nemám peníze na zásoby", ikona: "banky", kroky: [
    { co: "Začněte tím, co doma máte. Stačí běžné trvanlivé jídlo." },
    { co: "Vodu natočte z kohoutku do čistých lahví a občas ji vyměňte.", nase: true },
    { co: "Když nakupujete, vezměte jednu trvanlivou věc navíc. Speciální výbavu nepotřebujete.", nase: true },
  ] },
  { klic: "internet", nazev: "Nemám internet", ikona: "komunikace", kroky: [
    { co: "Stačí rádio na baterky a naladěný Český rozhlas." },
    { co: "Informace dává i obecní rozhlas a úřední deska.", nase: true },
    { co: "Požádejte někoho, ať vám vytiskne stránku s pokyny.", nase: true },
  ] },
  { klic: "jazyk", nazev: "Neumím dobře česky", ikona: "globus", kroky: [
    { co: "Domluvte se se sousedem, který vám zprávy vysvětlí." },
    { co: "Na lince 112 se domluvíte i jinou řečí než česky.", nase: true },
    { co: "Mějte na papíře svou adresu, ať ji můžete ukázat nebo přečíst.", nase: true },
  ] },
  { klic: "zvire", nazev: "Mám zvíře", ikona: "srdce", kroky: [
    { co: "Připravte vodítko nebo přepravku, misku a krmivo." },
    { co: "Zjistěte předem, kdo by se o zvíře postaral. Některá náhradní ubytování ho nepřijmou.", nase: true },
  ] },
];

/** Soběstačnost domácnosti: osm oblastí, u každé jeden krok, který nic nestojí. */
export const SOBESTACNOST: readonly { nazev: string; krok: string }[] = [
  { nazev: "Voda", krok: "Mějte aspoň 2 litry pitné vody na osobu a den, na tři dny." },
  { nazev: "Jídlo", krok: "Zjistěte, co z vaší spíže jde sníst bez vaření." },
  { nazev: "Energie", krok: "Dobijte powerbanku a najděte svítilnu a baterky." },
  { nazev: "Peníze", krok: "Mějte doma trochu hotovosti v různých hodnotách." },
  { nazev: "Zdraví", krok: "Zkontrolujte, kdy vám docházejí léky." },
  { nazev: "Spojení", krok: "Opište si důležitá čísla na papír." },
  { nazev: "Digitální bezpečnost", krok: "Zapněte dvoufázové ověření u e-mailu a banky." },
  { nazev: "Sousedé", krok: "Zjistěte, kdo v domě by potřeboval pomoc." },
];
