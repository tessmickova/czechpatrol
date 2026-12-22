"use client";

import { useCallback, useEffect, useState } from "react";
import { nactiKraj, ulozKraj } from "./kraje";

/*
  Jedna volba kraje pro celou stránku (22. 12. 2026). Kraj se vybírá v panelu
  Dnes v Česku, v menu i u rozhlasu; událost v prohlížeči je drží ve shodě,
  aby dvě místa na jedné obrazovce neukazovala každé jiný kraj.
*/
const UDALOST = "czechpatrol:kraj";

export function useMujKraj(): [string | null, (k: string | null) => void] {
  const [kraj, setKraj] = useState<string | null>(null);
  useEffect(() => {
    const obnov = () => setKraj(nactiKraj());
    obnov();
    window.addEventListener(UDALOST, obnov);
    window.addEventListener("storage", obnov);
    return () => {
      window.removeEventListener(UDALOST, obnov);
      window.removeEventListener("storage", obnov);
    };
  }, []);
  const vyber = useCallback((k: string | null) => {
    ulozKraj(k);
    setKraj(k);
    window.dispatchEvent(new CustomEvent(UDALOST));
  }, []);
  return [kraj, vyber];
}
