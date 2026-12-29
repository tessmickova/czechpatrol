/**
 * Návrh ke schválení → soukromá zpráva správci s tlačítky (29. 12. 2026).
 *
 * Schvalování je ve Správě od září, ale nikdo se nedozvěděl, že v něm něco
 * čeká, a návrhy ležely týdny. Každý návrh s `cekaNaCloveka` přijde zvlášť
 * i s textem, aby šel posoudit rovnou v telefonu. Bez odpovědi se jednou
 * připomene, ne v noci. Tlačítka přijímá api/src/schvaleni.ts.
 * Nikdy nejde do veřejného kanálu a nikdy neskončí chybou.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chybyOtazek } from "./otazky-pravidla.mjs";

const koren = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAMET = path.join(koren, "data/fronta/ke-schvaleni.json");
const SPRAVA = "https://czechpatrol.cz/sprava/#navrhy";
export const PRIPOMENOUT_PO_H = 3;
const cti = (f, jinak) => { try { return JSON.parse(fs.readFileSync(f, "utf-8")); } catch { return jinak; } };

/** Starší zápis byl jen seznam id z doby bez tlačítek: nepočítá se, ať návrh přijde znovu i s nimi. */
export const pamet = (x) => (Array.isArray(x) ? {} : x ?? {});
const hodinaPraha = (ted) => Number(new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague", hour: "2-digit", hour12: false }).format(ted).replace(/\D/g, ""));

/** Jen návrh, který po schválení opravdu projde. Co teď poslat: nové hned, nezodpovězené jednou po třech hodinách mezi 8. a 21. hodinou. */
export function coPoslat(navrhy, oznamene, ted = Date.now()) {
  const h = hodinaPraha(ted);
  return navrhy.filter((n) => n.cekaNaCloveka && !chybyOtazek(n).length && n.neznameho?.length).flatMap((n) => {
    const o = oznamene[n.id];
    if (!o) return [{ n, znovu: false }];
    return o.kdy && !o.pripomenuto && h >= 8 && h < 21 && ted - Date.parse(o.kdy) >= PRIPOMENOUT_PO_H * 3_600_000 ? [{ n, znovu: true }] : [];
  }).slice(0, 5);
}

/** Stejný výpočet jako otiskNavrhu v api/src/schvaleni.ts: zveřejní se jen text, který správce četl. */
export function otiskNavrhu(n) {
  const { pripraveno: _p, preverit: _r, moznaDuplicita: _d, ...obsah } = n;
  return crypto.createHash("sha256").update(JSON.stringify(obsah)).digest("hex").slice(0, 8);
}

export function zpravaSpravci(n, znovu = false) {
  const radky = [znovu ? "⏰ Pořád čeká na vás" : "📝 Ke schválení, na webu to zatím není", "", n.titulek, "", ...(n.fakta ?? []).map((f) => `• ${f}`)];
  if (n.neznameho?.length) radky.push("", "Co se neví:", ...n.neznameho.map((f) => `• ${f}`));
  if (n.otazky?.length) radky.push("", "Odpovědi pro lidi:", ...n.otazky.map((o) => `• ${o.otazka} ${o.odpoved}${o.proc ? ` ${o.proc}` : ""}`));
  radky.push("", "Zdroje:", ...(n.zdroje ?? []).map((z) => z.url));
  const t = radky.join("\n");
  /* Uříznutý text se nedá poctivě schválit; pak jen odkaz do Správy. */
  return t.length <= 4000 ? { text: t, cele: true } : { text: `${radky.slice(0, 3).join("\n")}\n\nText je dlouhý, přečtěte si ho ve Správě.`, cele: false };
}

export function klavesnice(n, cele) {
  const sprava = [{ text: "Upravit ve Správě", url: SPRAVA }];
  /* Telegram pustí do tlačítka 64 znaků. */
  if (!cele || !/^[\w.-]{1,53}$/.test(n.id)) return { inline_keyboard: [sprava] };
  const o = otiskNavrhu(n);
  return { inline_keyboard: [[{ text: "✅ Zveřejnit", callback_data: `a:${o}:${n.id}` }, { text: "❌ Zamítnout", callback_data: `z:${o}:${n.id}` }], sprava] };
}

async function hlavni() {
  const navrhy = cti(path.join(koren, "data/navrhy.json"), []);
  const puvodni = pamet(cti(PAMET, {}));
  const cekaji = new Set(navrhy.map((n) => n.id));
  const oznamene = Object.fromEntries(Object.entries(puvodni).filter(([id]) => cekaji.has(id)));
  const poslat = coPoslat(navrhy, oznamene);
  if (!poslat.length) return console.log("Nic nového ke schválení.");
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.SPRAVCE_CHAT;
  if (!token || !chat) return console.log(`Bez Telegramu:\n${poslat.map(({ n, znovu }) => zpravaSpravci(n, znovu).text).join("\n\n")}`);
  let zmena = false;
  for (const { n, znovu } of poslat) {
    const { text, cele } = zpravaSpravci(n, znovu);
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true, reply_markup: klavesnice(n, cele) }),
    });
    console.log(`Ke schválení ${n.id}: Telegram ${r.status}`);
    if (!r.ok) continue;
    const kdy = new Date().toISOString();
    oznamene[n.id] = znovu ? { ...oznamene[n.id], pripomenuto: kdy } : { kdy };
    zmena = true;
  }
  if (zmena) fs.writeFileSync(PAMET, `${JSON.stringify(oznamene, null, 2)}\n`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await hlavni().catch((e) => console.log(`Neodesláno: ${e.message}`));
