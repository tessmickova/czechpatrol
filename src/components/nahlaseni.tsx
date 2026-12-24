"use client";

import { useState } from "react";
import { API_URL, KONTAKTY_PRIJIMAME, TIPY_MAIL, UCTY_ZAPNUTE } from "@/config/web";
import { Hlaska, POLE, Popisek, TLACITKO_AKCENT, TLACITKO_TICHE } from "./formulare";
import { Ikona } from "./ikony";

/*
  Napište nám (24. 12. 2026): jeden formulář na chybu, chybějící událost,
  nápad i cokoli jiného. Druh jde na začátek textu („[Chyba] …“), takže ho
  správa vidí bez změny databáze. Odpověď poslat nejde (kontakty nepřijímáme),
  a web to řekne předem, ať na ni nikdo nečeká.

  Formulář bez účtu. S API se hlášení uloží pro správce; bez API se
  otevře e-mail. Kontakt je dobrovolný — kdo ho nechá prázdný, hlásí
  anonymně. Nic z toho se nezveřejní automaticky.
*/
type Druh = "chyba" | "udalost" | "napad" | "jine";
const DRUHY: Record<Druh, { nazev: string; popis: string; vzor: string; odkaz: string }> = {
  chyba: { nazev: "Chyba na webu", popis: "Co je špatně", vzor: "Co je špatně a jak to má být správně.", odkaz: "Adresa stránky nebo zdroj" },
  udalost: { nazev: "Chybí událost", popis: "Co se stalo, kde a kdy", vzor: "Datum, místo, co se stalo, kdo to oznámil.", odkaz: "Odkaz na zdroj, nejlépe úřad nebo policii" },
  napad: { nazev: "Nápad", popis: "Co by tu mělo být", vzor: "Co vám tu chybí a k čemu by to bylo.", odkaz: "Odkaz, kde to někdo dělá dobře" },
  jine: { nazev: "Něco jiného", popis: "O co jde", vzor: "Napište to vlastními slovy.", odkaz: "Odkaz" },
};

/** `rovnou` = formulář je hned otevřený (stránka Zapojit se); jinak ho otevře tlačítko. */
export function Nahlaseni({ rovnou = false, vychozi = "udalost" }: { rovnou?: boolean; vychozi?: Druh }) {
  const [otevreno, setOtevreno] = useState(rovnou);
  const [druh, setDruh] = useState<Druh>(vychozi);
  const d = DRUHY[druh];
  const [popis, setPopis] = useState("");
  const [odkaz, setOdkaz] = useState("");
  const [jmeno, setJmeno] = useState("");
  const [email, setEmail] = useState("");
  const [telefon, setTelefon] = useState("");
  const [past, setPast] = useState("");
  const [stav, setStav] = useState<{ typ: "ok" | "chyba"; text: string } | null>(null);
  const [odesila, setOdesila] = useState(false);

  const mailto = () => {
    const telo = [popis, odkaz && `Odkaz na úřední zdroj: ${odkaz}`, jmeno && `Jméno: ${jmeno}`, telefon && `Telefon: ${telefon}`].filter(Boolean).join("\n\n");
    return `mailto:${TIPY_MAIL}?subject=${encodeURIComponent(`CzechPatrol: ${d.nazev}`)}&body=${encodeURIComponent(telo)}`;
  };

  const odesli = async (e: React.FormEvent) => {
    e.preventDefault();
    setStav(null);
    if (popis.trim().length < 20) {
      setStav({ typ: "chyba", text: "Napište prosím aspoň jednu celou větu." });
      return;
    }
    if (!UCTY_ZAPNUTE) {
      if (TIPY_MAIL) window.location.href = mailto();
      else setStav({ typ: "chyba", text: "Příjem hlášení se připravuje. Zkuste to prosím znovu později." });
      return;
    }
    setOdesila(true);
    try {
      const r = await fetch(`${API_URL}/tipy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ popis: `[${d.nazev}] ${popis.trim()}`, odkaz, jmeno, email, telefon, past }),
      });
      const data = (await r.json().catch(() => ({}))) as { chyba?: string };
      if (!r.ok) throw new Error(data.chyba ?? "Nepovedlo se odeslat.");
      setStav({ typ: "ok", text: KONTAKTY_PRIJIMAME ? "Díky, zpráva dorazila. Ozveme se, jen když se budeme potřebovat zeptat." : "Díky, zpráva dorazila." });
      setPopis(""); setOdkaz(""); setJmeno(""); setEmail(""); setTelefon("");
    } catch (err) {
      setStav({ typ: "chyba", text: err instanceof Error ? err.message : "Nepovedlo se odeslat." });
    } finally {
      setOdesila(false);
    }
  };

  return (
    <div className={rovnou ? "" : "mt-6 flex flex-col items-center"}>
      {!rovnou && <button
        type="button"
        onClick={() => setOtevreno((x) => !x)}
        aria-expanded={otevreno}
        className={`${otevreno ? TLACITKO_TICHE : TLACITKO_AKCENT}`}
      >
        <Ikona nazev="plus" velikost={14} tah={2.2} /> Chybí tu něco? Napište nám
      </button>}

      {otevreno && (
        <form onSubmit={odesli} className={`w-full max-w-[720px] rounded-[20px] bg-plocha p-5 text-left sm:p-6 ${rovnou ? "" : "mt-4"}`}>
          <div role="radiogroup" aria-label="O co jde" className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.keys(DRUHY) as Druh[]).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={k === druh} onClick={() => setDruh(k)} className={`min-h-[48px] rounded-[14px] border px-2 text-male font-bold leading-tight ${k === druh ? "border-inkoust bg-inkoust text-papir" : "border-linka text-inkoust hover:border-inkoust"}`}>{DRUHY[k].nazev}</button>
            ))}
          </div>
          <div className="space-y-4">
            <div>
              <Popisek pro="tip-popis">{d.popis}</Popisek>
              <textarea id="tip-popis" required value={popis} onChange={(e) => setPopis(e.target.value)} rows={4} maxLength={1900} className={POLE} placeholder={d.vzor} />
            </div>
            <div>
              <Popisek pro="tip-odkaz">{d.odkaz} (nepovinné)</Popisek>
              <input id="tip-odkaz" type="url" value={odkaz} onChange={(e) => setOdkaz(e.target.value)} className={POLE} placeholder="https://" />
            </div>
            {KONTAKTY_PRIJIMAME && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Popisek pro="tip-jmeno">Jméno (nepovinné)</Popisek>
                <input id="tip-jmeno" value={jmeno} onChange={(e) => setJmeno(e.target.value)} className={POLE} autoComplete="name" />
              </div>
              <div>
                <Popisek pro="tip-email">E-mail (nepovinné)</Popisek>
                <input id="tip-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={POLE} autoComplete="email" />
              </div>
              <div>
                <Popisek pro="tip-telefon">Telefon (nepovinné)</Popisek>
                <input id="tip-telefon" type="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} className={`${POLE} cislice`} autoComplete="tel" />
              </div>
            </div>
            )}
            {/* past na roboty — lidé pole nevidí */}
            <input tabIndex={-1} autoComplete="off" value={past} onChange={(e) => setPast(e.target.value)} className="hidden" aria-hidden />
            {stav && <Hlaska typ={stav.typ}>{stav.text}</Hlaska>}
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={odesila} className={TLACITKO_AKCENT}>
                <Ikona nazev="odeslat" velikost={14} tah={2} /> {odesila ? "Odesílám…" : UCTY_ZAPNUTE ? "Odeslat" : TIPY_MAIL ? "Odeslat e-mailem" : "Odeslat"}
              </button>
              <p className="min-w-0 flex-1 basis-[240px] text-drobne leading-snug text-tlum">{KONTAKTY_PRIJIMAME ? "Kontakt je dobrovolný, po roce ho smažeme." : "Anonymně. Odpovědět nemůžeme, proto sem nepište jméno, telefon ani e-mail."}</p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
