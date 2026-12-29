import { posliTelegram } from "./dorucovani";
import { json, sha256, stejne } from "./pomocne";
import { klepnuti, type Klepnuti } from "./schvaleni";
import type { Env } from "./typy";

/*
  Webhook Telegramu. Bot umí tři věci: /start <kód> propojí chat s účtem,
  /stop ho odpojí a správci přijme tlačítko pod návrhem (schvaleni.ts).
*/

interface Aktualizace {
  callback_query?: Klepnuti;
  message?: { chat: { id: number }; text?: string };
}

/*
  Tajemství webhooku se bez vlastního nastavení odvodí z tokenu robota
  (29. 12. 2026). Samostatné nikdo nenastavil, takže robot od začátku nepřijal
  jedinou odpověď. Stejný výpočet je v nasazeni-api.yml.
*/
export async function tajemstviWebhooku(env: Env): Promise<string | null> {
  if (env.TELEGRAM_WEBHOOK_SECRET) return env.TELEGRAM_WEBHOOK_SECRET;
  return env.TELEGRAM_BOT_TOKEN ? sha256(`${env.TELEGRAM_BOT_TOKEN}:webhook`) : null;
}

export async function webhook(env: Env, req: Request): Promise<Response> {
  const tajemstvi = req.headers.get("X-Telegram-Bot-Api-Secret-Token") ?? "";
  const ocekavane = await tajemstviWebhooku(env);
  if (!ocekavane || !stejne(tajemstvi, ocekavane)) return json({ chyba: "nepovoleno" }, 401);
  const u = (await req.json().catch(() => ({}))) as Aktualizace;
  if (u.callback_query) { await klepnuti(env, u.callback_query); return json({ ok: true }); }
  const zprava = u.message;
  if (!zprava?.text) return json({ ok: true });
  const chat = String(zprava.chat.id);
  const [prikaz, arg] = zprava.text.trim().split(/\s+/, 2);

  if (prikaz.startsWith("/start")) {
    if (!arg) {
      await posliTelegram(env, chat, "Ahoj. Propojení uděláte z účtu na webu: Účet → Propojit Telegram. Kód pak přijde sem sám.");
      return json({ ok: true });
    }
    const p = await env.DB.prepare("SELECT ucet_id, expirace FROM propojeni WHERE kod = ? AND druh = 'telegram'").bind(arg).first<{ ucet_id: string; expirace: string }>();
    await env.DB.prepare("DELETE FROM propojeni WHERE kod = ?").bind(arg).run();
    if (!p || new Date(p.expirace) < new Date()) {
      await posliTelegram(env, chat, "Kód nesedí nebo vypršel. Vygenerujte v účtu nový.");
      return json({ ok: true });
    }
    await env.DB.prepare("INSERT OR REPLACE INTO kanaly (ucet_id, druh, cil, vytvoreno) VALUES (?, 'telegram', ?, ?)").bind(p.ucet_id, chat, new Date().toISOString()).run();
    await posliTelegram(env, chat, "✅ Propojeno. Odteď sem chodí, co jste si v účtu nastavili.\n\n<i>CzechPatrol je analytický přehled, ne úřední varování. V nouzi volejte 112.</i>");
    return json({ ok: true });
  }

  if (prikaz.startsWith("/stop")) {
    await env.DB.prepare("DELETE FROM kanaly WHERE druh = 'telegram' AND cil = ?").bind(chat).run();
    await posliTelegram(env, chat, "Odpojeno. Nic dalšího sem nepřijde. Propojit znovu jde kdykoli z účtu.");
    return json({ ok: true });
  }

  await posliTelegram(env, chat, "Umím jen /start <kód> a /stop. Nastavení je v účtu na webu.");
  return json({ ok: true });
}

/** Zaregistruje webhook u Telegramu — volá se z nasazení. */
export async function nastavWebhook(env: Env, url: string): Promise<Response> {
  const tajemstvi = await tajemstviWebhooku(env);
  if (!env.TELEGRAM_BOT_TOKEN || !tajemstvi) return json({ chyba: "chybí token nebo tajemství" }, 503);
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, secret_token: tajemstvi, allowed_updates: ["message", "callback_query"] }),
  });
  return json(await r.json());
}
