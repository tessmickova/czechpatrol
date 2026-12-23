"use client";

import { useEffect, useState } from "react";

/*
  Přepínač pohybu na stránce.

  Od 22. 12. 2026 je pohyb ZAPNUTÝ (provozovatelka: „plynulé animační efekty“);
  do té doby byl vypnutý, dokud si ho někdo sám nezapnul. Zůstává, co chrání
  lidi s migrénou, vestibulárními obtížemi a rozptýlenou pozorností:
  - nastavení systému „omezit pohyb“ vypne všechno a nikdo ho nepřepíše,
  - vypnout jde jedním klepnutím přímo u mapy na úvodu i v patičce,
  - text je čitelný od prvního okamžiku; hýbe se jen to, co ho doplňuje
    (paprsek radaru, měřáky, značky na mapě).

  Volba se ukládá do prohlížeče a nastavuje se ještě před vykreslením
  (skript v layoutu), aby se stránka nezačala hýbat a pak nezastavila.
*/

export const KLIC_POHYBU = "cp-pohyb";
export const KLIC_MOTIVU = "cp-motiv";

const UDALOST_POHYBU = "cp:pohyb";

/** Běží v <head> před vykreslením. Bez něj by se stránka na okamžik hýbala i tomu, kdo to nechce. */
export const SKRIPT_POHYBU =
  `var d=document.documentElement;d.dataset.pohyb="zapnuty";` +
  `try{if(localStorage.getItem("${KLIC_POHYBU}")==="vypnuty"||matchMedia("(prefers-reduced-motion: reduce)").matches)delete d.dataset.pohyb;` +
  `var m=localStorage.getItem("${KLIC_MOTIVU}");if(m==="svetly"||m==="tmavy")d.dataset.motiv=m;` +
  `}catch(e){}`;

/** Stav pohybu a jeho přepnutí; patička i tlačítko u mapy ukazují totéž. */
export function usePohyb(): [boolean, () => void] {
  const [zapnuty, setZapnuty] = useState(true);
  useEffect(() => {
    const cti = () => setZapnuty(document.documentElement.dataset.pohyb === "zapnuty");
    cti();
    addEventListener(UDALOST_POHYBU, cti);
    return () => removeEventListener(UDALOST_POHYBU, cti);
  }, []);
  const prepni = () => {
    const novy = document.documentElement.dataset.pohyb !== "zapnuty";
    if (novy) document.documentElement.dataset.pohyb = "zapnuty";
    else delete document.documentElement.dataset.pohyb;
    try {
      localStorage.setItem(KLIC_POHYBU, novy ? "zapnuty" : "vypnuty");
    } catch {
      // Neuložilo se. Pro tuhle návštěvu to platí, po zavření se to vrátí.
    }
    dispatchEvent(new Event(UDALOST_POHYBU));
  };
  return [zapnuty, prepni];
}

/** `vMenu`: přepínače stojí i v postranním menu, kde je ve světlém režimu světlý podklad; patička je tmavá vždycky. */
export function PrepinacPohybu({ vMenu = false }: { vMenu?: boolean }) {
  const [zapnuty, prepni] = usePohyb();

  return (
    <button
      type="button"
      onClick={prepni}
      aria-pressed={zapnuty}
      className={`min-h-[44px] text-left underline underline-offset-4 ${vMenu ? "text-male text-tlum hover:text-inkoust" : "text-zaklad text-noc-tlum hover:text-noc-text"}`}
    >
      Pohyb na stránce: {zapnuty ? "zapnutý" : "vypnutý"}
    </button>
  );
}

type Motiv = "system" | "svetly" | "tmavy";

/*
  Výchozí je tmavý, ne nastavení systému. Tmavá je součást značky a nikdo
  na web nemá přistát na bílé ploše; světlý je vědomá volba pro toho,
  komu tmavé pozadí nevyhovuje.
*/
const NAZVY_MOTIVU: Record<Motiv, string> = {
  system: "tmavý (výchozí)",
  svetly: "světlý",
  tmavy: "tmavý",
};

/*
  Přepínač světlého a tmavého režimu.

  Výchozí je nastavení systému. Žádný z režimů není univerzálně lepší:
  pro část lidí je tmavý web hůř čitelný, pro jinou je bílá plocha
  nesnesitelná. Volba se ukládá a nastavuje se před vykreslením, aby
  stránka neproblikla opačným motivem.
*/
export function PrepinacMotivu({ vMenu = false }: { vMenu?: boolean }) {
  const [motiv, setMotiv] = useState<Motiv>("system");

  useEffect(() => {
    try {
      const m = localStorage.getItem(KLIC_MOTIVU);
      if (m === "svetly" || m === "tmavy") setMotiv(m);
    } catch {
      // Zamčené úložiště: zůstane volba podle systému.
    }
  }, []);

  function nastav(novy: Motiv) {
    setMotiv(novy);
    if (novy === "system") delete document.documentElement.dataset.motiv;
    else document.documentElement.dataset.motiv = novy;
    try {
      if (novy === "system") localStorage.removeItem(KLIC_MOTIVU);
      else localStorage.setItem(KLIC_MOTIVU, novy);
    } catch {
      // Neuložilo se; pro tuhle návštěvu to platí.
    }
  }

  return (
    <fieldset className="border-0 p-0">
      <legend className={vMenu ? "sr-only" : "text-zaklad text-noc-tlum"}>Vzhled</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {(["system", "svetly"] as Motiv[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => nastav(m)}
            aria-pressed={motiv === m}
            className={`min-h-[44px] rounded-full px-3.5 text-male ${
              vMenu ? (motiv === m ? "bg-inkoust font-semibold text-papir" : "text-tlum hover:text-inkoust")
                : motiv === m ? "bg-noc-text text-noc2 font-semibold" : "text-noc-tlum hover:text-noc-text"
            }`}
          >
            {NAZVY_MOTIVU[m]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
