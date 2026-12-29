import { describe, expect, it } from "vitest";
import { neniDnesniUdalost } from "../nastroje/zasady-textu.mjs";

const z = (titulek: string, shrnuti = "", text?: string) => neniDnesniUdalost({ titulek, shrnuti, publikovano: "2026-12-27T09:41:00Z", vyrez: text ? { text } : null });

describe("co není dnešní událost, nesmí na úvod ani do kanálu", () => {
  it("vyprávění o minulosti", () => {
    expect(z("Stíhačky se chystaly sestřelit letadlo. Pak pilot ukázal ruku probodnutou nožem", "V první polovině roku 1970 se nad jižními Čechami schylovalo k neobvyklému neštěstí.")).toBe("minulost");
    expect(z("Stíhačky se chystaly sestřelit letadlo", "Pilot ukázal ruku probodnutou nožem.", "Článek\nÚterý 5. května 1970. V 7.45 hodin ohlásila kontrola Ruzyně")).toBe("minulost");
    expect(z("Rusko vyhlásilo mobilizaci", "In 1941, the Soviet Union mobilised.")).toBe("minulost");
    expect(z("Zaginęła w 1970 roku")).toBe("minulost");
  });
  it("souhrn dne o více věcech", () => {
    expect(z("Pięć rzeczy, które warto dziś wiedzieć", "Rosyjski dron naruszył polską przestrzeń powietrzną.")).toBe("souhrn-dne");
    expect(z("Koniec rozejmu, incydent nad Finlandią", "Zobacz, co jeszcze warto wiedzieć w sobotę")).toBe("souhrn-dne");
  });
  it("dnešní zpráva projde, i když v ní stojí starý rok nebo velké číslo", () => {
    for (const [t, s, a] of [
      ["Největší útok v Evropě od roku 1945", "", ""],
      ["Vývoj bojů (1762. den): Rusové zaútočili", "", ""],
      ["Policie nasadila 2000 mužů", "", ""],
      ["Soud potvrdil tresty za výbuch ve Vrběticích v roce 2014", "V roce 2014 vybuchl muniční sklad.", ""],
      ["Dron zasáhl sklad z roku 1970", "", ""],
      ["Zemřel generál", "", "Generál, narozen 5. května 1940, zemřel."],
      ["Letadlo nouzově přistálo", "", "27. prosince 2026. Stroj připomněl nehodu 5. května 1970."],
      ["Finsko vyslalo stíhačky proti neznámému objektu", "Od vstupu do NATO v roce 2023 jde o další incident.", ""],
    ]) expect(z(t, s, a), t).toBeNull();
  });
});
