// The portal's one-time setup page: the operator pastes the provider keys into a form on the portal itself, so they
// travel from the operator's browser to the Durable Object's storage and nowhere else. It answers only with the
// SETUP_TOKEN secret, and closes once the settings are saved with it: a new SETUP_TOKEN opens it again.
import { portalSettings } from "../../../apps/admin/src/env-config.ts";

/** The settings the form takes, in the order it shows them; empty fields keep what is already set. */
export const SETUP_FIELDS = [
  { name: "DELIO_ADMIN_MAIL_API_KEY", label: "Clé API Resend (envoi des codes de connexion)", secret: true },
  { name: "DELIO_ADMIN_MAIL_FROM", label: "Expéditeur des e-mails", secret: false, placeholder: "Deliobot <signin@deliobot.fun>" },
  { name: "DELIO_ADMIN_OPENROUTER_KEY", label: "Clé API OpenRouter (texte)", secret: true },
  { name: "DELIO_ADMIN_FAL_KEY", label: "Clé API fal.ai (images, vidéo, musique, voix)", secret: true },
  { name: "DELIO_ADMIN_HIGGSFIELD_KEY", label: "Clé API Higgsfield (id:secret)", secret: true },
  { name: "DELIO_ADMIN_HIGGSFIELD_WEBHOOK_SECRET", label: "Secret de webhook Higgsfield (whsec_…)", secret: true },
  { name: "DELIO_ADMIN_BOAT_KEY", label: "Clé API Boat (ordinateurs cloud)", secret: true },
  { name: "DELIO_ADMIN_ELEVENLABS_KEY", label: "Clé API ElevenLabs (voix incluse : lecture à voix haute et transcription)", secret: true },
  { name: "DELIO_ADMIN_FISH_KEY", label: "Clé API Fish Audio (appels Live 3, voix et transcription)", secret: true },
  { name: "DELIO_ADMIN_SASPAY_KEY", label: "Clé secrète SasPay (sk_live_… ou sk_test_…)", secret: true },
  { name: "DELIO_ADMIN_SASPAY_WEBHOOK_SECRET", label: "Secret du webhook SasPay", secret: true },
  { name: "DELIO_ADMIN_OPERATORS", label: "Votre e-mail d'opérateur (console d'administration)", secret: false, placeholder: "vous@exemple.com" },
] as const;

export const SETTINGS_KEY = "settings";
/** When a setup token was first opened, by its digest. */
export const SETUP_OPENED_KEY = "setup-opened";
/** Security: a setup link stops working this long after it is first opened, so a link that leaked later opens nothing. */
export const SETUP_LINK_TTL_MS = 60 * 60_000;
/** Security: the operators list decides who runs the console, so once set it changes only as a Worker setting, never through a setup link. */
const LOCKED_ONCE_SET = new Set(["DELIO_ADMIN_OPERATORS"]);
export const SETUP_DONE_KEY = "setup-done";

/** What the storage keeps of the token a setup was saved with: its SHA-256, never the token. */
export async function tokenDigest(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function page(body: string, status = 200): Response {
  return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Installation · Deliobot</title><style>
:root{color-scheme:light dark}body{margin:0;font:15px/1.55 system-ui,sans-serif;background:Canvas;color:CanvasText}main{max-width:560px;margin:40px auto;padding:0 20px}
label{display:block;font-weight:600;margin:16px 0 6px}input{width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border:1px solid #8886;border-radius:10px;background:Field;color:FieldText}
button{margin-top:22px;width:100%;font:inherit;font-weight:600;padding:12px;border:0;border-radius:999px;background:#0b0b0c;color:#fff;cursor:pointer}
.muted{opacity:.7;font-size:13px}.error{background:#d334;padding:10px 12px;border-radius:10px}.ok{background:#2a64;padding:10px 12px;border-radius:10px}
</style></head><body><main>${body}</main></body></html>`, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer", "x-frame-options": "DENY" } });
}

function form(token: string, current: Record<string, string>, locked: ReadonlySet<string>, error?: string): Response {
  const fields = SETUP_FIELDS.filter((field) => !locked.has(field.name)).map((field) => {
    const set = Boolean(current[field.name]);
    const placeholder = set ? "déjà enregistrée : laisser vide pour la garder" : "placeholder" in field ? field.placeholder : "";
    return `<label for="${field.name}">${escape(field.label)}</label><input id="${field.name}" name="${field.name}" type="${field.secret ? "password" : "text"}"
autocomplete="off" spellcheck="false" placeholder="${escape(placeholder)}" value="${field.secret ? "" : escape(current[field.name] ?? "")}">`;
  }).join("\n");
  return page(`<h1>Installer le portail Deliobot</h1>
<p class="muted">Ces clés vont directement de votre navigateur à votre portail sur Cloudflare. Personne d'autre ne les voit. Cette page se ferme après l'enregistrement. Un champ laissé vide garde la valeur déjà enregistrée, et vous pourrez compléter plus tard avec un nouveau lien.</p>
${error ? `<p class="error">${escape(error)}</p>` : ""}
<form method="post" action="/setup"><input type="hidden" name="token" value="${escape(token)}">${fields}
<button>Enregistrer et ouvrir le portail</button></form>`, error ? 400 : 200);
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Handles /setup; null for any other path. `save` stores the merged settings and restarts the portal on them. */
export async function handleSetup(request: Request, deps: {
  setupToken: string | undefined; done: boolean; stored: Record<string, string>; baseEnv: Record<string, string>;
  /** When this token was first opened (setting it now when it never was); the link is closed past SETUP_LINK_TTL_MS. */
  openedAt: () => Promise<number>;
  now?: () => number;
  save: (settings: Record<string, string>) => Promise<void>;
}): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/setup") return null;
  const closed = () => page("<h1>Page introuvable</h1>", 404);
  if (deps.done || !deps.setupToken || deps.setupToken.length < 32) return closed();
  const expired = async () => (deps.now ?? Date.now)() - await deps.openedAt() > SETUP_LINK_TTL_MS;
  const locked = new Set([...LOCKED_ONCE_SET].filter((name) => Boolean(deps.stored[name] || deps.baseEnv[name])));
  if (request.method === "GET") {
    const token = url.searchParams.get("token") ?? "";
    if (!sameText(token, deps.setupToken) || await expired()) return closed();
    return form(token, deps.stored, locked);
  }
  if (request.method !== "POST") return closed();
  const body = new URLSearchParams(await request.text());
  const token = body.get("token") ?? "";
  if (!sameText(token, deps.setupToken) || await expired()) return closed();
  const next: Record<string, string> = { ...deps.stored };
  for (const field of SETUP_FIELDS) {
    if (locked.has(field.name)) continue;
    const value = (body.get(field.name) ?? "").trim();
    if (value) next[field.name] = value.slice(0, 2000);
  }
  if (!next.DELIO_ADMIN_MAIL_FROM && next.DELIO_ADMIN_MAIL_API_KEY) next.DELIO_ADMIN_MAIL_FROM = "Deliobot <signin@deliobot.fun>";
  try {
    portalSettings({ ...deps.baseEnv, ...next });
  } catch (error) {
    return form(token, next, locked, error instanceof Error ? error.message : String(error));
  }
  await deps.save(next);
  return page(`<h1>C'est enregistré</h1><p class="ok">Le portail est ouvert : <a href="/">compte.deliobot.fun</a>.</p>
<p class="muted">Cette page d'installation est maintenant fermée. Pour ajouter d'autres clés plus tard, demandez un nouveau lien.</p>`);
}
