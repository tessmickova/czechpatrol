import { omez } from "./limit";
import { ChybaHttp, json, ted, telo } from "./pomocne";
import type { Env, Prihlaseny } from "./typy";

/*
  Fronta návrhů ve správě.

  Návrhy leží v repozitáři (data/navrhy.json), ne v databázi — schválení je
  změna v repozitáři a má mít commit, autora a historii. Worker proto frontu
  jen čte přes GitHub a rozhodnutí posílá zpátky jako spuštění workflow,
  které udělá tutéž práci jako `npm run spravce schval` z příkazové řádky.

  Proč ne rovnou zápis odsud: dvě cesty ke schválení by znamenaly dvoje
  chování a dvě místa, kde se dá zapomenout na kontrolu. Takhle je kód jeden.
*/

const WORKFLOW = "schvaleni.yml";

/*
  Co smí správce před schválením změnit.

  Zdroje, historie, id ani lidskyOvereno v seznamu nejsou. O ověření
  rozhoduje samo schválení, ne obsah formuláře; a zdroje se nemají přepisovat
  ručně, když je celá cena projektu v tom, že odkazují na doklad.
*/
const UPRAVITELNA = new Set([
  "titulek",
  "kratkyTitulek",
  "zavaznost",
  "jistota",
  "druh",
  "puvodce",
  "atribuce",
  "vyznam",
  "datumUdalosti",
  "fakta",
  "neznameho",
]);
const MAX_UPRAVY = 6000;

function jenSpravce(ucet: Prihlaseny) {
  if (ucet.role !== "admin") throw new ChybaHttp(403, "Jen pro správce.");
}

function hlavicky(token: string) {
  return {
    authorization: `Bearer ${token}`,
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    // GitHub bez tohohle hlavičkového údaje odmítá požadavky.
    "user-agent": "czechpatrol-api",
  };
}

function nastaveni(env: Env): { repo: string; token: string } {
  if (!env.GH_TOKEN_SBER) throw new ChybaHttp(503, "Není nastavený přístup na GitHub (GH_TOKEN_SBER).");
  if (!env.SBER_REPO) throw new ChybaHttp(503, "Není nastavený repozitář (SBER_REPO).");
  return { repo: env.SBER_REPO, token: env.GH_TOKEN_SBER };
}

/** Jen to, co je potřeba k rozhodnutí. Celý návrh je dlouhý a do seznamu nepatří. */
interface Navrh {
  id?: string;
  slug?: string;
  titulek?: string;
  kratkyTitulek?: string;
  zeme?: string;
  kam?: string;
  pripravil?: string;
  pripraveno?: string;
  datumUdalosti?: string;
  zavaznost?: string;
  jistota?: string;
  druh?: string;
  puvodce?: string | null;
  atribuce?: string;
  vyznam?: string;
  archivniZaznam?: boolean;
  preverit?: { kdy: string; duvod: string | null };
  fakta?: string[];
  neznameho?: string[];
  zdroje?: { nazev?: string; url?: string }[];
}

export async function seznam(env: Env, ucet: Prihlaseny): Promise<Response> {
  jenSpravce(ucet);
  const { repo, token } = nastaveni(env);

  const odpoved = await fetch(`https://api.github.com/repos/${repo}/contents/data/navrhy.json?ref=main`, {
    headers: { ...hlavicky(token), accept: "application/vnd.github.raw" },
  });
  if (odpoved.status === 404) return json({ navrhy: [] });
  if (!odpoved.ok) {
    /*
      Nejčastější příčina je token bez práva číst obsah repozitáře. Napsat to
      rovnou je lepší než prázdný seznam, který vypadá jako „nic nečeká".
    */
    throw new ChybaHttp(502, `GitHub odpověděl ${odpoved.status}. Má token právo číst obsah repozitáře?`);
  }

  const vse = (await odpoved.json().catch(() => [])) as Navrh[];
  const navrhy = (Array.isArray(vse) ? vse : []).map((n) => ({
    id: n.id ?? null,
    slug: n.slug ?? null,
    titulek: n.titulek ?? null,
    zeme: n.zeme ?? null,
    kam: n.kam ?? "zaznam",
    pripravil: n.pripravil ?? null,
    pripraveno: n.pripraveno ?? null,
    datumUdalosti: n.datumUdalosti ?? null,
    zavaznost: n.zavaznost ?? null,
    jistota: n.jistota ?? null,
    druh: n.druh ?? null,
    puvodce: n.puvodce ?? null,
    atribuce: n.atribuce ?? null,
    vyznam: n.vyznam ?? null,
    archivniZaznam: n.archivniZaznam ?? false,
    preverit: n.preverit ?? null,
    fakta: n.fakta ?? [],
    neznameho: n.neznameho ?? [],
    zdroje: (n.zdroje ?? []).map((z) => ({ nazev: z.nazev ?? null, url: z.url ?? null })),
  }));
  return json({ navrhy });
}

export async function rozhodni(env: Env, req: Request, ucet: Prihlaseny, id: string): Promise<Response> {
  jenSpravce(ucet);
  /* Brzda: rozhodnutí je běh workflow, ne dotaz do databáze. */
  await omez(env, req, "rozhodnuti", 30, 60);
  const { akce, duvod, upravy } = await telo<{ akce?: string; duvod?: string; upravy?: Record<string, unknown> }>(req);
  if (akce !== "schval" && akce !== "znovu" && akce !== "zamitni") {
    throw new ChybaHttp(400, "Akce je schval, znovu, nebo zamitni.");
  }

  let upravyText = "";
  if (upravy && Object.keys(upravy).length) {
    if (akce !== "schval") throw new ChybaHttp(400, "Upravovat jde jen při schválení.");
    for (const klic of Object.keys(upravy)) {
      if (!UPRAVITELNA.has(klic)) throw new ChybaHttp(400, `Pole ${klic} se měnit nedá.`);
    }
    upravyText = JSON.stringify(upravy);
    if (upravyText.length > MAX_UPRAVY) throw new ChybaHttp(400, "Úprav je příliš mnoho.");
  }

  await odesliRozhodnuti(env, { id, akce, duvod: duvod ?? "", upravy: upravyText, kdo: ucet.id });

  /*
    Rozhodnutí je odeslané, ne hotové — workflow teprve poběží. Stránka to
    musí říct stejně, aby se „odesláno" nečetlo jako „na webu".
  */
  return json({ ok: true, stav: "odeslano" }, 202);
}

/** Jediné místo, odkud rozhodnutí odchází: ze Správy i z tlačítka v Telegramu (api/src/schvaleni.ts). */
export async function odesliRozhodnuti(env: Env, r: { id: string; akce: "schval" | "znovu" | "zamitni"; duvod: string; upravy: string; kdo: string }): Promise<void> {
  const { repo, token } = nastaveni(env);
  /* Id jde do příkazu na běžci — pustí se jen tvar, který sem opravdu patří. */
  if (!/^[\w.-]{1,80}$/.test(r.id)) throw new ChybaHttp(400, "Podivné id návrhu.");
  const odpoved = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${WORKFLOW}/dispatches`, {
    method: "POST",
    headers: { ...hlavicky(token), "content-type": "application/json" },
    body: JSON.stringify({
      ref: "main",
      inputs: { id: r.id, akce: r.akce, duvod: r.duvod.slice(0, 300), upravy: r.upravy },
    }),
  });

  if (odpoved.status !== 204) {
    // Tělo chyby jde do logu, ne ven — může nést podrobnosti o repozitáři.
    const text = await odpoved.text().catch(() => "");
    console.error(`dispatch ${WORKFLOW}: ${odpoved.status} ${text.slice(0, 200)}`);
    throw new ChybaHttp(502, `GitHub odpověděl ${odpoved.status}.`);
  }

  await env.DB.prepare("INSERT INTO audit (kdy, kdo, co, cil) VALUES (?, ?, ?, ?)")
    .bind(ted(), r.kdo, `návrh ${r.akce}${r.upravy ? " (upraveno)" : ""}`, r.id)
    .run();
}

/** Návrh, jak teď leží v repozitáři; null, když už o něm někdo rozhodl. */
export async function najdiNavrh(env: Env, id: string): Promise<Record<string, unknown> | null> {
  const { repo, token } = nastaveni(env);
  const o = await fetch(`https://api.github.com/repos/${repo}/contents/data/navrhy.json?ref=main`, { headers: { ...hlavicky(token), accept: "application/vnd.github.raw" } });
  if (!o.ok) throw new ChybaHttp(502, `GitHub odpověděl ${o.status}.`);
  const vse = (await o.json().catch(() => [])) as Record<string, unknown>[];
  return (Array.isArray(vse) ? vse : []).find((n) => n.id === id) ?? null;
}

/*
  Zveřejněné záznamy a jejich oprava.

  Chyba se pozná většinou až na webu. Dokud šlo upravit jen návrh, byla
  jediná cesta k opravě zveřejněného údaje příkazová řádka — a to znamená,
  že se oprava neudělá.
*/
const WORKFLOW_OPRAVA = "oprava-zaznamu.yml";

export async function zaznamy(env: Env, ucet: Prihlaseny): Promise<Response> {
  jenSpravce(ucet);
  const { repo, token } = nastaveni(env);

  const odpoved = await fetch(`https://api.github.com/repos/${repo}/contents/data/incidenty.json?ref=main`, {
    headers: { ...hlavicky(token), accept: "application/vnd.github.raw" },
  });
  if (!odpoved.ok) throw new ChybaHttp(502, `GitHub odpověděl ${odpoved.status}. Má token právo číst obsah repozitáře?`);

  const vse = (await odpoved.json().catch(() => [])) as (Navrh & { slug?: string; aktualizovano?: string })[];
  /* Nejnovější nahoře a jen to, co je k úpravě potřeba vidět. */
  const zaznamy = (Array.isArray(vse) ? vse : [])
    .slice(-60)
    .reverse()
    .map((z) => ({
      slug: z.slug ?? null,
      titulek: z.titulek ?? null,
      kratkyTitulek: z.kratkyTitulek ?? null,
      zeme: z.zeme ?? null,
      datumUdalosti: z.datumUdalosti ?? null,
      aktualizovano: z.aktualizovano ?? null,
      zavaznost: z.zavaznost ?? null,
      jistota: z.jistota ?? null,
      druh: z.druh ?? null,
      atribuce: z.atribuce ?? null,
      puvodce: z.puvodce ?? null,
      vyznam: z.vyznam ?? null,
      fakta: z.fakta ?? [],
      neznameho: z.neznameho ?? [],
      zdroje: (z.zdroje ?? []).map((x) => ({ nazev: x.nazev ?? null, url: x.url ?? null })),
    }));
  return json({ zaznamy });
}

export async function opravZaznam(env: Env, req: Request, ucet: Prihlaseny, slug: string): Promise<Response> {
  jenSpravce(ucet);
  await omez(env, req, "oprava", 20, 60);
  const { repo, token } = nastaveni(env);

  const { duvod, upravy } = await telo<{ duvod?: string; upravy?: Record<string, unknown> }>(req);
  if (!duvod || duvod.trim().length < 10) {
    /* Bez důvodu se zveřejněný údaj nepřepisuje — jinak je to tichá oprava. */
    throw new ChybaHttp(400, "Napište, proč se to opravuje. Objeví se to na stránce Opravy.");
  }
  if (!upravy || !Object.keys(upravy).length) throw new ChybaHttp(400, "Není co opravit.");
  for (const klic of Object.keys(upravy)) {
    if (!UPRAVITELNA.has(klic)) throw new ChybaHttp(400, `Pole ${klic} se měnit nedá.`);
  }
  if (!/^[\w-]{1,120}$/.test(slug)) throw new ChybaHttp(400, "Podivný slug záznamu.");

  const telo_ = JSON.stringify({ ...upravy, duvod: duvod.trim().slice(0, 600) });
  if (telo_.length > MAX_UPRAVY) throw new ChybaHttp(400, "Úprav je příliš mnoho.");

  const odpoved = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${WORKFLOW_OPRAVA}/dispatches`, {
    method: "POST",
    headers: { ...hlavicky(token), "content-type": "application/json" },
    body: JSON.stringify({ ref: "main", inputs: { slug, upravy: telo_ } }),
  });
  if (odpoved.status !== 204) {
    const text = await odpoved.text().catch(() => "");
    console.error(`dispatch ${WORKFLOW_OPRAVA}: ${odpoved.status} ${text.slice(0, 200)}`);
    throw new ChybaHttp(502, `GitHub odpověděl ${odpoved.status}.`);
  }

  await env.DB.prepare("INSERT INTO audit (kdy, kdo, co, cil) VALUES (?, ?, ?, ?)")
    .bind(ted(), ucet.id, "oprava zveřejněného záznamu", slug)
    .run();

  return json({ ok: true, stav: "odeslano" }, 202);
}
