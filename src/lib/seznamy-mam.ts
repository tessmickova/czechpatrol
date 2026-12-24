/*
  Co už člověk doma má: jedno úložiště pro seznamy zásob i pro dlaždice na
  úvodu (24. 12. 2026). Zůstává jen v tomhle zařízení, nikam se neposílá.
*/
const KLIC = "czechpatrol:seznamy:v1";

export function nactiMam(): Record<string, boolean> {
  try { return JSON.parse(localStorage.getItem(KLIC) ?? "{}") as Record<string, boolean>; } catch { return {}; }
}
export function ulozMam(mam: Record<string, boolean>): void {
  try { localStorage.setItem(KLIC, JSON.stringify(mam)); } catch { /* bez úložiště jen pro tuhle stránku */ }
}
