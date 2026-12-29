import { najdiNavrh, odesliRozhodnuti } from "./navrhy";
import { sha256 } from "./pomocne";
import type { Env } from "./typy";

/*
  Schválení návrhu tlačítkem v Telegramu (29. 12. 2026).

  Správce má návrh dostat tam, kde ho nepřehlédne, a rozhodnout jedním místem.
  Pojistky:
  - klepnutí platí jen ze soukromého chatu správce a jen od něj samotného,
  - zveřejnění chce druhé klepnutí, aby ho nespustil dotyk v kapse,
  - otisk hlídá, že se zveřejní přesně text, který správce četl. Když ho mezitím
    někdo změnil, tlačítko odmítne a pošle do Správy.
  Vlastní rozhodnutí dělá tentýž workflow jako ze Správy.
*/
export interface Klepnuti { id: string; from: { id: number }; message?: { message_id: number; chat: { id: number; type?: string } }; data?: string }

const SPRAVA = "https://czechpatrol.cz/sprava/#navrhy";

/** Otisk toho, co se zveřejní. Stejný výpočet je v nastroje/ke-schvaleni.mjs a hlídá ho test. */
export async function otiskNavrhu(n: Record<string, unknown>): Promise<string> {
  /* Bez účetních polí, která se mění sama. */
  const { pripraveno: _p, preverit: _r, moznaDuplicita: _d, ...obsah } = n;
  return (await sha256(JSON.stringify(obsah))).slice(0, 8);
}

export function smiRozhodnout(env: Env, k: Klepnuti): boolean {
  const spravce = (env.SPRAVCE_CHAT ?? "").trim();
  return /^\d+$/.test(spravce) && String(k.from.id) === spravce && String(k.message?.chat.id ?? "") === spravce;
}

/** a = chci zveřejnit, A = opravdu, z = chci zamítnout, Z = opravdu, o = zpět */
export function ctiKlepnuti(data: string | undefined): { co: "a" | "A" | "z" | "Z" | "o"; otisk: string; id: string } | null {
  const m = /^([aAzZo]):([0-9a-f]{8}):([\w.-]{1,53})$/.exec(data ?? "");
  return m ? { co: m[1] as "a", otisk: m[2], id: m[3] } : null;
}

const tl = (text: string, callback_data: string) => ({ text, callback_data });
export function tlacitka(co: "vychozi" | "a" | "z", otisk: string, id: string) {
  if (co === "a") return { inline_keyboard: [[tl("✅ Ano, zveřejnit", `A:${otisk}:${id}`)], [tl("Zpět", `o:${otisk}:${id}`)]] };
  if (co === "z") return { inline_keyboard: [[tl("❌ Ano, zamítnout", `Z:${otisk}:${id}`)], [tl("Zpět", `o:${otisk}:${id}`)]] };
  return { inline_keyboard: [[tl("✅ Zveřejnit", `a:${otisk}:${id}`), tl("❌ Zamítnout", `z:${otisk}:${id}`)], [{ text: "Upravit ve Správě", url: SPRAVA }]] };
}

async function volej(env: Env, metoda: string, telo: unknown): Promise<void> {
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${metoda}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(telo) }).catch(() => null);
}

export async function klepnuti(env: Env, k: Klepnuti): Promise<void> {
  const rekni = (text: string) => volej(env, "answerCallbackQuery", { callback_query_id: k.id, text, show_alert: true });
  if (!smiRozhodnout(env, k)) return rekni("Tohle smí jen správce.");
  const c = ctiKlepnuti(k.data);
  if (!c || !k.message) return rekni("Tlačítko už neplatí. Otevřete Správu.");
  const kde = { chat_id: k.message.chat.id, message_id: k.message.message_id };
  if (c.co === "a" || c.co === "z" || c.co === "o") {
    await volej(env, "answerCallbackQuery", { callback_query_id: k.id });
    return volej(env, "editMessageReplyMarkup", { ...kde, reply_markup: tlacitka(c.co === "o" ? "vychozi" : c.co, c.otisk, c.id) });
  }
  try {
    const n = await najdiNavrh(env, c.id);
    if (!n) {
      await volej(env, "editMessageReplyMarkup", { ...kde, reply_markup: { inline_keyboard: [] } });
      return rekni("O téhle zprávě už je rozhodnuto.");
    }
    if ((await otiskNavrhu(n)) !== c.otisk) return rekni("Text se mezitím změnil. Přečtěte si ho prosím ve Správě.");
    await odesliRozhodnuti(env, { id: c.id, akce: c.co === "A" ? "schval" : "zamitni", duvod: c.co === "Z" ? "zamítnuto z telefonu" : "", upravy: "", kdo: "telegram-spravce" });
    await volej(env, "editMessageReplyMarkup", { ...kde, reply_markup: { inline_keyboard: [[{ text: c.co === "A" ? "Odesláno, za pár minut na webu" : "Zamítnuto", url: SPRAVA }]] } });
    await volej(env, "answerCallbackQuery", { callback_query_id: k.id });
  } catch (e) {
    console.error("schválení z Telegramu:", e instanceof Error ? e.message : e);
    await rekni("Nepovedlo se to odeslat, na webu se nic nezměnilo. Zkuste to znovu nebo ve Správě.");
  }
}
