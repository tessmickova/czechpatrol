/**
 * Nový návrh ke schválení → soukromá zpráva správci (29. 12. 2026).
 *
 * Schvalování je ve Správě od září, ale nikdo se nedozvěděl, že v něm něco
 * čeká, a návrhy ležely týdny. Každý návrh s `cekaNaCloveka` se ohlásí jednou,
 * s odkazem do Správy. Neodeslaná zpráva se nezapíše a zkusí se příště.
 * Nikdy nejde do veřejného kanálu a nikdy neskončí chybou.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const koren = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAMET = path.join(koren, "data/fronta/ke-schvaleni.json");
const cti = (f, jinak) => { try { return JSON.parse(fs.readFileSync(f, "utf-8")); } catch { return jinak; } };

export const noveKeSchvaleni = (navrhy, oznamene) => navrhy.filter((n) => n.cekaNaCloveka && !oznamene.includes(n.id));

export function zpravaSpravci(nove) {
  const radky = nove.slice(0, 5).map((n) => `• ${n.kratkyTitulek || n.titulek}`);
  if (nove.length > 5) radky.push(`a další (${nove.length - 5})`);
  return `Ke schválení:\n${radky.join("\n")}\n\nNa webu to zatím není. Schválit, upravit nebo zamítnout:\nhttps://czechpatrol.cz/sprava/#navrhy`;
}

async function hlavni() {
  const oznamene = cti(PAMET, []);
  const navrhy = cti(path.join(koren, "data/navrhy.json"), []);
  const nove = noveKeSchvaleni(navrhy, oznamene);
  if (!nove.length) return console.log("Nic nového ke schválení.");
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.SPRAVCE_CHAT;
  if (!token || !chat) return console.log(`Bez Telegramu:\n${zpravaSpravci(nove)}`);
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: zpravaSpravci(nove), disable_web_page_preview: true }),
  });
  console.log(`Telegram ${r.status}`);
  if (!r.ok) return;
  const cekaji = new Set(navrhy.map((n) => n.id));
  fs.writeFileSync(PAMET, `${JSON.stringify([...oznamene.filter((id) => cekaji.has(id)), ...nove.map((n) => n.id)], null, 2)}\n`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await hlavni().catch((e) => console.log(`Neodesláno: ${e.message}`));
