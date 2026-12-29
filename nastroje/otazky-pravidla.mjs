/**
 * Tvar otázek u záznamu, na jednom místě (29. 12. 2026).
 *
 * Délku hlídal jen test nad zveřejněnými daty. Návrh s dlouhou odpovědí proto
 * správci přišel, správce ho schválil a zveřejnění spadlo až potom. Teď se
 * totéž kontroluje už u návrhu, dřív než ho člověk vůbec dostane.
 */
export function chybyOtazek(z) {
  const v = [];
  if ((z.otazky?.length ?? 0) > 3) v.push("víc než tři otázky");
  for (const o of z.otazky ?? []) {
    if (!/\?“?$/.test(o.otazka ?? "") || o.otazka.length > 48) v.push(`otázka „${o.otazka}“ nekončí otazníkem nebo má přes 48 znaků`);
    if (!o.odpoved || o.odpoved.length > 30) v.push(`odpověď „${o.odpoved}“ chybí nebo má přes 30 znaků`);
    if ((o.proc ?? "").length > 120) v.push(`zdůvodnění u „${o.otazka}“ má přes 120 znaků`);
  }
  return v;
}
