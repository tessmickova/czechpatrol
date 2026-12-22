import { describe, expect, it } from "vitest";
import { jeDolozeno, pocetRedakci, redakceZdroje } from "../src/lib/doklad";

/*
  „Doloženo“ nesmí stát u zprávy z jednoho média (22. 12. 2026, copywriter).
*/
const m = (url: string, nazev = "") => ({ url, nazev, typ: "media", primarni: false });

describe("štítek doloženo", () => {
  it("jedna redakce nestačí, ani dvakrát", () => {
    expect(jeDolozeno({ overeni: "lidske", zdroje: [m("https://www.bbc.com/news/a")] })).toBe(false);
    expect(jeDolozeno({ overeni: "lidske", zdroje: [m("https://zpravy.aktualne.cz/a"), m("https://www.aktualne.cz/b")] })).toBe(false);
  });
  it("dvě nezávislé redakce nebo úřad stačí", () => {
    expect(jeDolozeno({ overeni: "lidske", zdroje: [m("https://www.idnes.cz/a"), m("https://www.seznamzpravy.cz/b")] })).toBe(true);
    expect(jeDolozeno({ overeni: "automaticke", zdroje: [{ url: "https://www.policie.gov.cz/x", nazev: "Policie ČR", typ: "primary", primarni: true }] })).toBe(true);
  });
  it("neověřeno úředně není doloženo nikdy", () => {
    expect(jeDolozeno({ overeni: "neovereno", zdroje: [m("https://www.idnes.cz/a"), m("https://www.seznamzpravy.cz/b")] })).toBe(false);
  });
  it("redakce z odlehčeného odkazu a z druhé úrovně", () => {
    expect(redakceZdroje({ url: "#www.irozhlas.cz" })).toBe("irozhlas.cz");
    expect(redakceZdroje({ url: "https://www.bbc.co.uk/news" })).toBe("bbc.co.uk");
    expect(redakceZdroje({ url: "", nazev: "ČTK — zpráva" })).toBe("čtk");
    expect(pocetRedakci([m("https://www.bbc.co.uk/a"), m("https://www.bbc.co.uk/b"), m("https://edition.cnn.com/c")])).toBe(2);
  });
});
