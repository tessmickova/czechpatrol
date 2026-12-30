/**
 * Hlavní vypínač automatiky (25. 12. 2026).
 *
 *   node nastroje/stop.mjs              řekne, jestli automatika běží
 *   node nastroje/stop.mjs zastavit "důvod"
 *   node nastroje/stop.mjs obnovit
 *
 * Do té doby šel vypnout jen kanál (rozhlas-pozastaveno.json). Automatické
 * zveřejňování na web běželo dál, a kdyby do něj zdroje nebo model začaly
 * posílat nesmysly, nešlo ho zastavit jinak než úpravou kódu.
 *
 * Jeden soubor v datech zastaví obojí: záznamy se samy nezveřejní a do kanálů
 * ani telefonů nic neodejde. Sběr běží dál, takže se nic neztratí a web má dál
 * čerstvá data o službách. Nečitelný soubor znamená ZASTAVENO: pojistka, která
 * se při překlepu sama vypne, není pojistka.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ciziKopie } from "./nastaveni.mjs";

const koren = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SOUBOR_STOP = path.join(koren, "data", "fronta", "stop.json");

/** Záznam o zastavení, nebo null, když automatika smí běžet. */
export function stop(soubor = SOUBOR_STOP) {
  /* Kopie projektu v cizím repozitáři nic sama nezveřejní, dokud si její provozovatel nenastaví vlastní pravidla. */
  if (ciziKopie()) return { zastaveno: true, duvod: "nový provozovatel ještě neprošel nastavení (npm run nastaveni)" };
  let text;
  try { text = fs.readFileSync(soubor, "utf-8"); } catch (e) {
    return e?.code === "ENOENT" ? null : { zastaveno: true, duvod: "vypínač nejde přečíst" };
  }
  try {
    const d = JSON.parse(text);
    return d?.zastaveno === false ? null : { zastaveno: true, od: d?.od ?? null, duvod: d?.duvod ?? null };
  } catch { return { zastaveno: true, duvod: "vypínač má poškozený obsah" }; }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [prikaz, ...zbytek] = process.argv.slice(2);
  if (prikaz === "zastavit") {
    fs.writeFileSync(SOUBOR_STOP, `${JSON.stringify({ zastaveno: true, od: new Date().toISOString(), duvod: zbytek.join(" ") || "neuveden" }, null, 2)}\n`);
    console.log("Zastaveno: nic se samo nezveřejní a do kanálů nic neodejde. Platí od dalšího běhu, jakmile je soubor v main.");
  } else if (prikaz === "obnovit") {
    fs.rmSync(SOUBOR_STOP, { force: true });
    console.log("Obnoveno.");
  } else {
    const s = stop();
    console.log(s ? `ZASTAVENO od ${s.od ?? "?"} (${s.duvod ?? "bez důvodu"})` : "Automatika běží.");
  }
}
