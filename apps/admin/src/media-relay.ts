// The included media providers' whole API, as a bot sees an MCP server: discover the models, read one's schema and price,
// run any of them with any input, and read back every output. Higgsfield runs here; fal.ai's runs stay on its own route
// (gateway.ts), with its catalog, schemas and prices read here.
// Security: the operator's keys never leave this module, a workspace reaches only its own jobs, every run is priced and
// held against the workspace's credits before it starts, and a Higgsfield webhook is taken only with a valid signature.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

import type { MediaProvider, MediaSettings } from "./operator-settings.ts";
import type { SqlDatabase } from "./sql.ts";
import type { Wallet } from "./wallet.ts";

export const MEDIA_MAX_BODY = 20 * 1024 * 1024;
const CATALOG_TTL_MS = 24 * 60 * 60_000;
const PRICE_TTL_MS = 60 * 60_000;
const MAX_DOC_PAGES = 220;
const ENDPOINT = /^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*){1,6}$/;
const JOB_ID = /^[A-Za-z0-9_-]{6,80}$/;
const OPEN_STATES = new Set(["queued", "in_progress"]);
const FREE_STATES = new Set(["failed", "nsfw", "canceled", "cancelled"]);
const WEBHOOK_TOLERANCE_S = 5 * 60;

export type MediaKind = "image" | "edit" | "video" | "music" | "voice" | "sound" | "3d" | "training" | "other";

export interface MediaModel {
  provider: MediaProvider;
  /** What `run` takes: a Higgsfield endpoint path or a fal.ai endpoint id. */
  endpoint: string;
  title: string;
  family: string;
  kind: MediaKind;
  description: string;
  /** The page whose schema `schema` returns. */
  doc: string;
}

export interface MediaRelayOptions {
  db: SqlDatabase;
  wallet: Wallet;
  publicUrl: URL;
  settings: () => MediaSettings;
  higgsfieldKey?: string;
  higgsfieldWebhookSecret?: string;
  falKey?: string;
  fetchImpl?: typeof fetch;
  now?: () => number;
  higgsfieldUrl?: string;
  higgsfieldDocsUrl?: string;
  falApiUrl?: string;
  /** Told once per provider and hour when the operator's own account is out of funds. */
  providerOutOfFunds?: (provider: MediaProvider) => void;
}

type Json = Record<string, unknown>;

export function kindOf(text: string): MediaKind {
  const t = text.toLowerCase();
  if (/train|soul id|character training/.test(t)) return "training";
  if (/3d|mesh|\bfbx\b|gaussian|\bply\b/.test(t)) return "3d";
  if (/text[- ]to[- ]speech|\btts\b|voice|speech|narrat/.test(t)) return "voice";
  if (/music|song|lyrics/.test(t)) return "music";
  if (/sound|sfx|audio/.test(t)) return "sound";
  if (/video|motion|animate|lip ?sync/.test(t)) return "video";
  if (/\bedit(?:s|ing)?\b|inpaint|outpaint|upscale|remove background|relight|image[- ]to[- ]image/.test(t)) return "edit";
  if (/image|photo|picture|portrait|illustration|logo/.test(t)) return "image";
  return "other";
}

/** Standard Webhooks: base64 HMAC-SHA256 of `id.timestamp.body` with the `whsec_` secret, any of the listed `v1,` signatures. */
export function webhookSigned(secret: string, headers: { id?: string; timestamp?: string; signature?: string }, body: string, nowS: number): boolean {
  if (!secret.startsWith("whsec_") || !headers.id || !headers.timestamp || !headers.signature) return false;
  const at = Number(headers.timestamp);
  if (!Number.isFinite(at) || Math.abs(nowS - at) > WEBHOOK_TOLERANCE_S) return false;
  const expected = createHmac("sha256", Buffer.from(secret.slice(6), "base64")).update(`${headers.id}.${headers.timestamp}.${body}`).digest();
  return headers.signature.split(" ").some((part) => {
    const [version, value] = part.split(",");
    if (version !== "v1" || !value) return false;
    const given = Buffer.from(value, "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

async function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error("Request too large."), { status: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function send(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(body));
}

const fail = (res: ServerResponse, status: number, error: string, code?: string) => send(res, status, { error, ...(code ? { code } : {}) });

export function createMediaRelay(options: MediaRelayOptions) {
  const { db, wallet } = options;
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? Date.now;
  const hfApi = (options.higgsfieldUrl ?? "https://api.higgsfield.ai").replace(/\/+$/, "");
  const hfDocs = (options.higgsfieldDocsUrl ?? "https://docs.higgsfield.ai").replace(/\/+$/, "");
  const falApi = (options.falApiUrl ?? "https://api.fal.ai/v1").replace(/\/+$/, "");
  db.exec(`CREATE TABLE IF NOT EXISTS media_jobs (id TEXT PRIMARY KEY, provider TEXT NOT NULL, workspace TEXT NOT NULL, endpoint TEXT NOT NULL,
  idem TEXT, hold TEXT, cost_micro INTEGER NOT NULL, status TEXT NOT NULL, settled INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS media_jobs_idem ON media_jobs (workspace, idem);
CREATE INDEX IF NOT EXISTS media_jobs_open ON media_jobs (workspace, settled);
CREATE TABLE IF NOT EXISTS media_feedback (workspace TEXT NOT NULL, provider TEXT NOT NULL, endpoint TEXT NOT NULL, kind TEXT NOT NULL,
  up INTEGER NOT NULL DEFAULT 0, down INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (workspace, provider, endpoint));`);

  const hfHeaders = (): Record<string, string> => ({ authorization: `Key ${options.higgsfieldKey}`, accept: "application/json" });
  const configured = (provider: MediaProvider) => (provider === "higgsfield" ? Boolean(options.higgsfieldKey) : Boolean(options.falKey)) && options.settings().providers[provider];
  const blocked = (endpoint: string) => options.settings().blocked.some((item) => endpoint === item || endpoint.startsWith(`${item}/`));
  const withMargin = (usd: number) => usd * (1 + options.settings().marginPct / 100);
  const outOfFunds = new Map<MediaProvider, number>();
  const noteOutOfFunds = (provider: MediaProvider) => {
    if (now() - (outOfFunds.get(provider) ?? 0) < 60 * 60_000) return;
    outOfFunds.set(provider, now());
    options.providerOutOfFunds?.(provider);
  };

  async function page(url: string): Promise<string | null> {
    try {
      const response = await fetchImpl(url, { headers: { accept: "text/markdown, text/plain" }, redirect: "error", signal: AbortSignal.timeout(15_000) });
      if (!response.ok) { await response.body?.cancel().catch(() => undefined); return null; }
      return await response.text();
    } catch { return null; }
  }

  let hfCatalog: { at: number; models: MediaModel[] } | null = null;
  let hfCatalogRunning: Promise<MediaModel[]> | null = null;
  /** Higgsfield's catalog as its docs publish it: the category pages, their model families, and each family's workflow table. */
  async function crawlHiggsfield(): Promise<MediaModel[]> {
    const models = new Map<string, MediaModel>();
    const seen = new Set<string>();
    const queue: Array<{ url: string; context: string; family: string }> = [{ url: `${hfDocs}/docs/models.md`, context: "", family: "" }];
    const docLink = new RegExp(`\\]\\((${hfDocs.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/docs/models/[a-z0-9./_-]+\\.md)\\)`, "g");
    while (queue.length && seen.size < MAX_DOC_PAGES) {
      const next = queue.shift()!;
      if (seen.has(next.url)) continue;
      seen.add(next.url);
      const text = await page(next.url);
      if (!text) continue;
      const title = /^# (.+)$/m.exec(text)?.[1]?.replace(/\s*API$/, "").trim() ?? "";
      const context = /generation api/i.test(title) ? title : next.context;
      let rows = 0;
      for (const row of text.matchAll(/^\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|\s*`POST (\/[^`\s]+)`/gm)) {
        const endpoint = row[3]!.replace(/^\//, "");
        if (!ENDPOINT.test(endpoint)) continue;
        rows += 1;
        models.set(endpoint, { provider: "higgsfield", endpoint, title: `${title} — ${row[1]}`, family: title, kind: kindOf(`${row[1]} ${context}`),
          description: "", doc: row[2]! });
      }
      if (!rows) {
        const single = /`POST (\/[a-z0-9._/-]+)`/.exec(text)?.[1]?.replace(/^\//, "");
        if (single && ENDPOINT.test(single) && next.url !== `${hfDocs}/docs/models.md`) {
          const summary = /^> (.+)$/m.exec(text.replace(/^> ##.*\n(?:>.*\n)*/m, ""))?.[1] ?? "";
          models.set(single, { provider: "higgsfield", endpoint: single, title: title || single, family: next.family || title, kind: kindOf(`${title} ${summary} ${context}`),
            description: summary.slice(0, 200), doc: next.url });
        }
      }
      for (const link of text.matchAll(docLink)) {
        const url = link[1]!;
        if (!seen.has(url) && !/\/(?:api-reference|concepts)\//.test(url)) queue.push({ url, context, family: title });
      }
    }
    return [...models.values()].sort((a, b) => a.endpoint.localeCompare(b.endpoint));
  }

  async function higgsfieldCatalog(): Promise<MediaModel[]> {
    if (hfCatalog && now() - hfCatalog.at < CATALOG_TTL_MS) return hfCatalog.models;
    hfCatalogRunning ??= crawlHiggsfield().then((models) => {
      if (models.length) hfCatalog = { at: now(), models };
      return models.length ? models : hfCatalog?.models ?? [];
    }).finally(() => { hfCatalogRunning = null; });
    return hfCatalogRunning;
  }

  let falCatalog: { at: number; models: MediaModel[] } | null = null;
  async function falModels(query: string, kind: string | null): Promise<MediaModel[]> {
    if (!options.falKey) return [];
    if (!query && !kind && falCatalog && now() - falCatalog.at < CATALOG_TTL_MS) return falCatalog.models;
    const params = new URLSearchParams({ limit: "60", status: "active", ...(query ? { q: query } : {}) });
    try {
      const response = await fetchImpl(`${falApi}/models?${params}`, { headers: { authorization: `Key ${options.falKey}`, accept: "application/json" }, redirect: "error", signal: AbortSignal.timeout(15_000) });
      if (!response.ok) { await response.body?.cancel().catch(() => undefined); return falCatalog?.models ?? []; }
      const body = await response.json() as { models?: Array<{ endpoint_id?: unknown; metadata?: { display_name?: unknown; category?: unknown; description?: unknown } }> };
      const models = (body.models ?? []).flatMap((entry): MediaModel[] => {
        const endpoint = typeof entry.endpoint_id === "string" ? entry.endpoint_id : "";
        if (!endpoint) return [];
        const category = typeof entry.metadata?.category === "string" ? entry.metadata.category : "";
        const title = typeof entry.metadata?.display_name === "string" ? entry.metadata.display_name : endpoint;
        return [{ provider: "fal", endpoint, title, family: endpoint.split("/").slice(0, 2).join("/"), kind: kindOf(`${category} ${title} ${endpoint}`),
          description: typeof entry.metadata?.description === "string" ? entry.metadata.description.slice(0, 200) : "",
          doc: `https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=${encodeURIComponent(endpoint)}` }];
      });
      if (!query && !kind && models.length) falCatalog = { at: now(), models };
      return models;
    } catch { return falCatalog?.models ?? []; }
  }

  const schemas = new Map<string, { at: number; text: string }>();
  async function schemaOf(provider: MediaProvider, endpoint: string): Promise<{ doc: string; schema: string } | null> {
    const key = `${provider}:${endpoint}`;
    const hit = schemas.get(key);
    if (hit && now() - hit.at < CATALOG_TTL_MS) return { doc: key, schema: hit.text };
    let text: string | null = null;
    if (provider === "higgsfield") {
      const model = (await higgsfieldCatalog()).find((item) => item.endpoint === endpoint);
      if (!model) return null;
      text = await page(model.doc);
      text = text?.replace(/^> ##[\s\S]*?\n\n/, "").replace(/\n## Related topics[\s\S]*$/, "").replace(/This documentation is built[\s\S]*$/, "").trim().slice(0, 12_000) ?? null;
    } else {
      text = await page(`https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=${encodeURIComponent(endpoint)}`);
      if (text) {
        try {
          const spec = JSON.parse(text) as { components?: { schemas?: Record<string, unknown> } };
          const input = Object.entries(spec.components?.schemas ?? {}).filter(([name]) => /input/i.test(name));
          text = JSON.stringify(Object.fromEntries(input)).slice(0, 12_000);
        } catch { text = text.slice(0, 12_000); }
      }
    }
    if (!text) return null;
    schemas.set(key, { at: now(), text });
    return { doc: key, schema: text };
  }

  const prices = new Map<string, { at: number; usd: number | null }>();
  /** Higgsfield's own estimate for this exact input; null when it cannot price it. */
  async function higgsfieldPrice(endpoint: string, input: Json): Promise<number | null> {
    const key = `${endpoint}:${JSON.stringify(input)}`;
    const hit = prices.get(key);
    if (hit && now() - hit.at < PRICE_TTL_MS) return hit.usd;
    let usd: number | null = null;
    try {
      const response = await fetchImpl(`${hfApi}/estimate/${endpoint}`, { method: "POST", headers: { ...hfHeaders(), "content-type": "application/json" },
        body: JSON.stringify(input), redirect: "error", signal: AbortSignal.timeout(15_000) });
      if (response.ok) {
        const body = await response.json() as { usd?: unknown };
        const value = typeof body.usd === "string" ? Number.parseFloat(body.usd) : typeof body.usd === "number" ? body.usd : NaN;
        if (Number.isFinite(value) && value >= 0) usd = value;
      } else await response.body?.cancel().catch(() => undefined);
    } catch { usd = null; }
    if (prices.size > 2000) prices.clear();
    prices.set(key, { at: now(), usd });
    return usd;
  }

  type Job = { id: string; provider: string; workspace: string; endpoint: string; hold: string | null; cost_micro: number; status: string; settled: number };
  const job = (workspace: string, id: string) => db.prepare("SELECT id, provider, workspace, endpoint, hold, cost_micro, status, settled FROM media_jobs WHERE id = ? AND workspace = ?").get(id, workspace) as Job | undefined;

  function settle(found: Job, status: string): void {
    db.prepare("UPDATE media_jobs SET status = ? WHERE id = ?").run(status, found.id);
    if (found.settled || !found.hold || OPEN_STATES.has(status)) return;
    if (status !== "completed" && !FREE_STATES.has(status)) return;
    db.prepare("UPDATE media_jobs SET settled = 1 WHERE id = ?").run(found.id);
    if (status === "completed") wallet.settle(found.hold, found.cost_micro, found.provider, found.endpoint);
    else wallet.release(found.hold);
  }

  const ourUrls = (workspace: string, id: string) => {
    const base = new URL(`/api/gateway/${workspace}/media/higgsfield/jobs/${id}`, options.publicUrl).href;
    return { status_url: base, cancel_url: `${base}/cancel` };
  };

  /** A person's 👍 or 👎 on a model, counted per workspace: `before` is the vote it replaces, so a changed vote moves once. */
  async function feedback(req: IncomingMessage, res: ServerResponse, workspace: string): Promise<void> {
    let input: Json;
    try { input = await readJson(req); } catch { return fail(res, 400, "The input must be a JSON object."); }
    const vote = (value: unknown) => (value === 1 || value === -1 || value === 0 ? value : null);
    const after = vote(input.vote), before = vote(input.before);
    const provider = input.provider, endpoint = input.endpoint, kind = input.kind;
    if (after === null || before === null || (provider !== "fal" && provider !== "higgsfield") || typeof endpoint !== "string" || !ENDPOINT.test(endpoint)
      || (kind !== "image" && kind !== "video")) return fail(res, 400, "Send provider, endpoint, kind, vote and before.");
    const up = Number(after === 1) - Number(before === 1), down = Number(after === -1) - Number(before === -1);
    db.prepare(`INSERT INTO media_feedback (workspace, provider, endpoint, kind, up, down) VALUES (?, ?, ?, ?, MAX(?, 0), MAX(?, 0))
      ON CONFLICT (workspace, provider, endpoint) DO UPDATE SET up = MAX(up + ?, 0), down = MAX(down + ?, 0)`).run(workspace, provider, endpoint, kind, up, down, up, down);
    res.writeHead(204).end();
  }

  async function readJson(req: IncomingMessage): Promise<Json> {
    const parsed: unknown = JSON.parse((await readBody(req, MEDIA_MAX_BODY)).toString("utf8") || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw Object.assign(new Error("The input must be a JSON object."), { status: 400 });
    return parsed as Json;
  }

  async function runHiggsfield(req: IncomingMessage, res: ServerResponse, workspace: string, endpoint: string, url: URL): Promise<void> {
    if (!ENDPOINT.test(endpoint) || endpoint.split("/").includes("..")) return fail(res, 400, "Not a Higgsfield endpoint.");
    if (blocked(endpoint)) return fail(res, 403, "This model is not offered here.", "model_blocked");
    let input: Json;
    try { input = await readJson(req); } catch (error) { return fail(res, (error as { status?: number }).status ?? 400, "The input must be a JSON object."); }
    const idem = (req.headers["idempotency-key"] as string | undefined)?.slice(0, 120) || null;
    if (idem) {
      const again = db.prepare("SELECT id, status FROM media_jobs WHERE workspace = ? AND idem = ?").get(workspace, idem) as { id: string; status: string } | undefined;
      if (again) return send(res, 200, { request_id: again.id, status: again.status, ...ourUrls(workspace, again.id), repeated: true });
    }
    const open = Number((db.prepare("SELECT COUNT(*) AS n FROM media_jobs WHERE workspace = ? AND settled = 0 AND status IN ('queued', 'in_progress')").get(workspace) as { n: number }).n);
    if (open >= options.settings().concurrency) return fail(res, 429, "Too many generations are running for this workspace; wait for one to finish.", "media_busy");
    const usd = await higgsfieldPrice(endpoint, input);
    if (usd === null) return fail(res, 422, "Higgsfield could not price this request, so it was not started. Check the endpoint and its input against media_model.", "unpriced");
    const charged = withMargin(usd);
    const micro = wallet.microFor(charged);
    if (charged >= options.settings().confirmUsd && url.searchParams.get("confirmed") !== "1") {
      return send(res, 409, { code: "needs_confirmation", usd: Math.round(charged * 1000) / 1000, credits: micro / 1_000_000, error: "This generation costs more than the confirmation threshold." });
    }
    const hold = wallet.hold(workspace, micro, true);
    if (!hold) return fail(res, 402, "Not enough credits for this generation.", "out_of_credits");
    const webhook = options.higgsfieldWebhookSecret ? `?hf_webhook=${encodeURIComponent(new URL("/api/webhooks/higgsfield", options.publicUrl).href)}` : "";
    try {
      const response = await fetchImpl(`${hfApi}/${endpoint}${webhook}`, { method: "POST",
        headers: { ...hfHeaders(), "content-type": "application/json", ...(idem ? { "idempotency-key": idem } : {}) },
        body: JSON.stringify(input), redirect: "error", signal: AbortSignal.timeout(30_000) });
      const body = await response.json().catch(() => null) as Json | null;
      const id = typeof body?.request_id === "string" ? body.request_id : "";
      if (!response.ok || !JOB_ID.test(id)) {
        wallet.release(hold.id);
        if (response.status === 402) noteOutOfFunds("higgsfield");
        const detail = typeof body?.detail === "string" ? body.detail : typeof body?.error === "string" ? body.error : "";
        return fail(res, response.ok ? 502 : response.status === 402 ? 503 : response.status, `Higgsfield refused the request (HTTP ${response.status})${detail ? `: ${detail.slice(0, 300)}` : "."}`);
      }
      db.prepare("INSERT INTO media_jobs (id, provider, workspace, endpoint, idem, hold, cost_micro, status, created_at) VALUES (?, 'higgsfield', ?, ?, ?, ?, ?, ?, ?)")
        .run(id, workspace, endpoint, idem, hold.id, micro, typeof body?.status === "string" ? body.status : "queued", now());
      return send(res, 200, { request_id: id, status: body?.status ?? "queued", usd: Math.round(charged * 1000) / 1000, credits: micro / 1_000_000, ...ourUrls(workspace, id) });
    } catch {
      wallet.release(hold.id);
      return fail(res, 502, "Could not reach Higgsfield.");
    }
  }

  async function higgsfieldStatus(res: ServerResponse, workspace: string, id: string): Promise<void> {
    const found = job(workspace, id);
    if (!found) return fail(res, 404, "Not found.");
    try {
      const response = await fetchImpl(`${hfApi}/requests/${id}/status`, { headers: hfHeaders(), redirect: "error", signal: AbortSignal.timeout(30_000) });
      const body = await response.json().catch(() => null) as Json | null;
      if (!response.ok || !body) return fail(res, response.ok ? 502 : response.status, `Higgsfield answered ${response.status}.`);
      if (typeof body.status === "string") settle(found, body.status);
      return send(res, 200, { ...body, ...ourUrls(workspace, id), credits: found.cost_micro / 1_000_000 });
    } catch {
      return fail(res, 502, "Could not reach Higgsfield.");
    }
  }

  async function higgsfieldCancel(res: ServerResponse, workspace: string, id: string): Promise<void> {
    const found = job(workspace, id);
    if (!found) return fail(res, 404, "Not found.");
    const response = await fetchImpl(`${hfApi}/requests/${id}/cancel`, { method: "POST", headers: hfHeaders(), redirect: "error", signal: AbortSignal.timeout(30_000) }).catch(() => null);
    if (response?.status === 202) { settle(found, "canceled"); return send(res, 200, { status: "canceled" }); }
    return fail(res, 409, "It already started, so it can no longer be canceled.");
  }

  async function uploadUrl(req: IncomingMessage, res: ServerResponse): Promise<void> {
    let input: Json;
    try { input = await readJson(req); } catch { return fail(res, 400, "Send {\"content_type\": \"image/png\"}."); }
    const type = typeof input.content_type === "string" ? input.content_type : "";
    if (!/^(image\/(jpeg|jpg|png|webp|gif)|audio\/(wav|x-wav)|video\/mp4)$/.test(type)) return fail(res, 400, "This file type cannot be sent to Higgsfield.");
    const response = await fetchImpl(`${hfApi}/files/generate-upload-url`, { method: "POST", headers: { ...hfHeaders(), "content-type": "application/json" },
      body: JSON.stringify({ content_type: type }), redirect: "error", signal: AbortSignal.timeout(30_000) }).catch(() => null);
    const body = await response?.json().catch(() => null) as Json | null;
    if (!response?.ok || !body) return fail(res, 502, "Higgsfield did not give an upload address.");
    return send(res, 200, { public_url: body.public_url, upload_url: body.upload_url, upload_headers: body.upload_headers ?? {}, content_type: type });
  }

  async function falPrice(endpoint: string): Promise<{ unitPrice: number; unit: string } | null> {
    try {
      const response = await fetchImpl(`${falApi}/models/pricing?${new URLSearchParams({ endpoint_id: endpoint })}`, { headers: { authorization: `Key ${options.falKey}`, accept: "application/json" }, redirect: "error", signal: AbortSignal.timeout(10_000) });
      if (!response.ok) { await response.body?.cancel().catch(() => undefined); return null; }
      const body = await response.json() as { prices?: Array<{ endpoint_id?: unknown; unit_price?: unknown; unit?: unknown; currency?: unknown }> };
      const entry = body.prices?.find((item) => item.endpoint_id === endpoint);
      return entry && typeof entry.unit_price === "number" && typeof entry.unit === "string" && entry.currency === "USD" ? { unitPrice: entry.unit_price, unit: entry.unit.toLowerCase() } : null;
    } catch { return null; }
  }

  return {
    configured,
    higgsfieldCatalog,
    /** Settles open Higgsfield jobs the app stopped asking about; run each hour. */
    async sweep(): Promise<void> {
      if (!options.higgsfieldKey) return;
      const open = db.prepare("SELECT id, provider, workspace, endpoint, hold, cost_micro, status, settled FROM media_jobs WHERE settled = 0 AND provider = 'higgsfield' AND created_at < ? LIMIT 50")
        .all(now() - 10 * 60_000) as Job[];
      for (const found of open) {
        const response = await fetchImpl(`${hfApi}/requests/${found.id}/status`, { headers: hfHeaders(), redirect: "error", signal: AbortSignal.timeout(20_000) }).catch(() => null);
        const body = await response?.json().catch(() => null) as Json | null;
        if (typeof body?.status === "string") settle(found, body.status);
      }
    },
    /** Higgsfield's completion webhook; true when the path was this one. */
    async webhook(req: IncomingMessage, res: ServerResponse, url: URL): Promise<boolean> {
      if (url.pathname !== "/api/webhooks/higgsfield") return false;
      if (req.method !== "POST" || !options.higgsfieldWebhookSecret) { fail(res, 404, "Not found."); return true; }
      let raw: string;
      try { raw = (await readBody(req, 1024 * 1024)).toString("utf8"); } catch { fail(res, 413, "Too large."); return true; }
      const header = (name: string) => req.headers[name] as string | undefined;
      if (!webhookSigned(options.higgsfieldWebhookSecret, { id: header("webhook-id"), timestamp: header("webhook-timestamp"), signature: header("webhook-signature") }, raw, Math.floor(now() / 1000))) {
        fail(res, 401, "Bad signature."); return true;
      }
      let body: Json = {};
      try { body = JSON.parse(raw) as Json; } catch { fail(res, 400, "Not JSON."); return true; }
      const id = typeof body.request_id === "string" ? body.request_id : "";
      const found = JOB_ID.test(id) ? db.prepare("SELECT id, provider, workspace, endpoint, hold, cost_micro, status, settled FROM media_jobs WHERE id = ?").get(id) as Job | undefined : undefined;
      if (found && typeof body.status === "string") settle(found, body.status);
      send(res, 200, { received: true });
      return true;
    },
    /** /api/gateway/<workspace>/media/<provider>/… for an authenticated workspace. */
    async handle(req: IncomingMessage, res: ServerResponse, workspace: string, rest: string, url: URL): Promise<void> {
      const [provider, action, ...tail] = rest.split("/");
      if (provider === "feedback" && req.method === "POST") return feedback(req, res, workspace);
      if (provider !== "higgsfield" && provider !== "fal") return fail(res, 404, "Not found.");
      if (!configured(provider)) return fail(res, 503, `${provider === "higgsfield" ? "Higgsfield" : "fal.ai"} is not offered here yet.`, "provider_off");
      const endpoint = decodeURIComponent(tail.join("/"));
      if (action === "models" && req.method === "GET") {
        if (endpoint) {
          const found = await schemaOf(provider, endpoint);
          return found ? send(res, 200, { provider, endpoint, schema: found.schema, blocked: blocked(endpoint) }) : fail(res, 404, "No such model.");
        }
        const query = (url.searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 100);
        const kind = url.searchParams.get("kind");
        const all = provider === "higgsfield" ? await higgsfieldCatalog() : await falModels(query, kind);
        const models = all.filter((model) => !blocked(model.endpoint) && (!kind || model.kind === kind)
          && (!query || provider === "fal" || `${model.title} ${model.endpoint} ${model.description}`.toLowerCase().includes(query)));
        return send(res, 200, { provider, models: models.slice(0, 80).map(({ doc: _doc, ...model }) => model), total: models.length });
      }
      if (action === "price" && req.method === "POST") {
        let input: Json;
        try { input = await readJson(req); } catch { return fail(res, 400, "The input must be a JSON object."); }
        if (provider === "higgsfield") {
          const usd = await higgsfieldPrice(endpoint, input);
          return usd === null ? fail(res, 422, "Higgsfield could not price this input.", "unpriced") : send(res, 200, { usd: Math.round(withMargin(usd) * 1000) / 1000, credits: wallet.microFor(withMargin(usd)) / 1_000_000 });
        }
        const price = await falPrice(endpoint);
        return price ? send(res, 200, { unit_price: withMargin(price.unitPrice), unit: price.unit }) : fail(res, 422, "fal.ai has no price for this model.", "unpriced");
      }
      if (provider === "fal") return fail(res, 404, "fal.ai runs go through /fal/<model>.");
      if (action === "run" && req.method === "POST") return runHiggsfield(req, res, workspace, endpoint, url);
      if (action === "jobs" && tail.length === 1 && req.method === "GET" && JOB_ID.test(tail[0]!)) return higgsfieldStatus(res, workspace, tail[0]!);
      if (action === "jobs" && tail.length === 2 && tail[1] === "cancel" && req.method === "POST" && JOB_ID.test(tail[0]!)) return higgsfieldCancel(res, workspace, tail[0]!);
      if (action === "files" && tail[0] === "upload-url" && req.method === "POST") return uploadUrl(req, res);
      return fail(res, 404, "Not found.");
    },
  };
}

export type MediaRelay = ReturnType<typeof createMediaRelay>;
