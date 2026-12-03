import { createHmac, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { createMediaRelay, kindOf, webhookSigned } from "./media-relay.ts";
import { MEDIA_DEFAULTS, type MediaSettings } from "./operator-settings.ts";
import { nodeDatabase } from "./sql-node.ts";
import { AdminStore } from "./store.ts";
import { MICRO, Wallet } from "./wallet.ts";

const DOCS = "https://docs.hf.test";
const API = "https://api.hf.test";
const WEBHOOK_SECRET = `whsec_${randomBytes(24).toString("base64")}`;
const cleanups: Array<() => void | Promise<void>> = [];
afterEach(async () => { for (const cleanup of cleanups.splice(0).reverse()) await cleanup(); });

/** Higgsfield's API and docs as the relay reads them. */
function higgsfield(options: { usd?: string | null; statuses?: string[] } = {}) {
  const calls: Array<{ method: string; path: string; body: string; auth: string | null; idem: string | null }> = [];
  const statuses = [...(options.statuses ?? ["in_progress", "completed"])];
  const pages: Record<string, string> = {
    "/docs/models.md": `# Model API Reference\n[Open](${DOCS}/docs/models/video-generation.md)\n[Open](${DOCS}/docs/models/image-generation.md)`,
    "/docs/models/video-generation.md": `# Video Generation API\n[Kling\nView API reference →](${DOCS}/docs/models/kling-3.md)`,
    "/docs/models/image-generation.md": `# Image Generation API\n[SOUL V2\nView API reference →](${DOCS}/docs/models/soul-2.md)`,
    "/docs/models/kling-3.md": `# Kling 3.0 API\n| Workflow | Endpoint |\n| - | - |\n| [Pro · Text to video](${DOCS}/docs/models/kling-3/pro-text-to-video.md) | \`POST /kling-video/v3.0/pro/text-to-video\` |\n| [Standard · Image to video](${DOCS}/docs/models/kling-3/standard-image-to-video.md) | \`POST /kling-video/v3.0/std/image-to-video\` |`,
    "/docs/models/soul-2.md": "# SOUL V2 API\n> Generate portraits and editorial images.\n\n`POST /higgsfield-ai/soul/v2/standard`\n\n| Field | Type |\n| prompt | string |",
    "/docs/models/kling-3/pro-text-to-video.md": "# Kling 3.0 — Pro · Text to video API\n| Field | Type |\n| prompt | string, required |\n| duration | 3 to 15 |",
  };
  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    const headers = new Headers(init?.headers);
    calls.push({ method: init?.method ?? "GET", path: url.pathname + url.search, body: typeof init?.body === "string" ? init.body : "", auth: headers.get("authorization"), idem: headers.get("idempotency-key") });
    if (url.origin === DOCS) return pages[url.pathname] ? new Response(pages[url.pathname]) : new Response("missing", { status: 404 });
    if (url.pathname.startsWith("/estimate/")) return options.usd === null ? Response.json({ detail: "unknown" }, { status: 404 }) : Response.json({ usd: options.usd ?? "0.094" });
    if (url.pathname === "/files/generate-upload-url") return Response.json({ public_url: "https://cdn.hf.test/in.png", upload_url: "https://s3.hf.test/put", upload_headers: { "x-amz-tagging": "retention=temporary" } });
    const status = /^\/requests\/([^/]+)\/status$/.exec(url.pathname);
    if (status) {
      const state = statuses.shift() ?? "completed";
      return Response.json({ status: state, request_id: status[1], ...(state === "completed" ? { video: { url: "https://cdn.hf.test/out.mp4" }, audio: { url: "https://cdn.hf.test/out.wav" } } : {}) });
    }
    if (url.pathname.endsWith("/cancel")) return new Response(null, { status: 202 });
    return Response.json({ status: "queued", request_id: `req-${calls.length}x`, status_url: `${API}/requests/x/status`, cancel_url: `${API}/requests/x/cancel` });
  }) as typeof fetch;
  return { calls, fetchImpl };
}

async function setup(options: { usd?: string | null; statuses?: string[]; settings?: Partial<MediaSettings>; credits?: number } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "delio-media-"));
  const store = new AdminStore({ db: nodeDatabase(join(dir, "admin.db")), secret: randomBytes(32) });
  const wallet = new Wallet(store.db);
  for (const slug of ["acme", "other"]) store.createWorkspace({ slug, name: slug, tenantUrl: `https://${slug}.test`, ownerEmail: `${slug}@client.test` }, "test");
  wallet.credit("acme", (options.credits ?? 1000) * MICRO, "topup", null);
  const upstream = higgsfield(options);
  const outOfFunds: string[] = [];
  const settings = { ...MEDIA_DEFAULTS, ...options.settings };
  let clock = Date.UTC(2026, 11, 2, 12);
  const relay = createMediaRelay({ db: store.db, wallet, publicUrl: new URL("https://compte.example.test"), settings: () => settings, higgsfieldKey: "kid:ksecret",
    higgsfieldWebhookSecret: WEBHOOK_SECRET, falKey: "fal-key", fetchImpl: upstream.fetchImpl, now: () => clock, higgsfieldUrl: API, higgsfieldDocsUrl: DOCS,
    providerOutOfFunds: (provider) => outOfFunds.push(provider) });
  const server: Server = createServer(async (req, res) => {
    const url = new URL(req.url!, "http://local");
    if (await relay.webhook(req, res, url)) return;
    const [, workspace, rest] = /^\/ws\/([a-z]+)\/(.+)$/.exec(url.pathname) ?? [];
    await relay.handle(req, res, workspace!, rest!, url);
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  cleanups.push(() => new Promise<void>((done) => server.close(() => { store.close(); rmSync(dir, { recursive: true, force: true }); done(); })));
  const call = async (path: string, init: RequestInit = {}) => {
    const response = await fetch(`${origin}${path}`, init);
    return { status: response.status, body: await response.json() as Record<string, any> };
  };
  const post = (path: string, body: unknown, headers: Record<string, string> = {}) => call(path, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", ...headers } });
  return { relay, wallet, upstream, call, post, outOfFunds, origin, db: store.db, tick: (ms: number) => { clock += ms; } };
}

describe("the included media relay", () => {
  it("reads Higgsfield's catalog and one model's schema from its docs, and tells the kind of each", async () => {
    const t = await setup();
    const listed = await t.call("/ws/acme/higgsfield/models");
    expect(listed.body.models.map((model: { endpoint: string; kind: string }) => [model.endpoint, model.kind])).toEqual([
      ["higgsfield-ai/soul/v2/standard", "image"], ["kling-video/v3.0/pro/text-to-video", "video"], ["kling-video/v3.0/std/image-to-video", "video"]]);
    expect((await t.call("/ws/acme/higgsfield/models?kind=image")).body.models).toHaveLength(1);
    const schema = await t.call("/ws/acme/higgsfield/models/kling-video/v3.0/pro/text-to-video");
    expect(schema.body.schema).toContain("duration");
    expect(kindOf("ElevenLabs text to speech")).toBe("voice");
    expect(kindOf("Lyria song with lyrics")).toBe("music");
  });

  it("runs any endpoint with its input as given, holds its price, and charges it once when it is done", async () => {
    const t = await setup();
    const input = { prompt: "a slow tracking shot", duration: 5, sound: "on", anything_new: [1, 2] };
    const run = await t.post("/ws/acme/higgsfield/run/kling-video/v3.0/pro/text-to-video", input, { "idempotency-key": "turn-1-call-1" });
    expect(run.status).toBe(200);
    expect(run.body.status_url).toBe(`https://compte.example.test/api/gateway/acme/media/higgsfield/jobs/${run.body.request_id}`);
    const submitted = t.upstream.calls.find((call) => call.path.startsWith("/kling-video/v3.0/pro/text-to-video"))!;
    expect(JSON.parse(submitted.body)).toEqual(input);
    expect(submitted.auth).toBe("Key kid:ksecret");
    expect(submitted.path).toContain("hf_webhook=");
    const before = t.wallet.balance("acme");
    expect((await t.post("/ws/acme/higgsfield/run/kling-video/v3.0/pro/text-to-video", input, { "idempotency-key": "turn-1-call-1" })).body.repeated).toBe(true);
    expect(t.wallet.balance("acme")).toBe(before);
    expect((await t.call(`/ws/acme/higgsfield/jobs/${run.body.request_id}`)).body.status).toBe("in_progress");
    const done = await t.call(`/ws/acme/higgsfield/jobs/${run.body.request_id}`);
    expect(done.body.video.url).toBe("https://cdn.hf.test/out.mp4");
    expect(done.body.audio.url).toBe("https://cdn.hf.test/out.wav");
    expect(t.wallet.ledger("acme", 5).filter((row) => row.kind === "usage").map((row) => [row.provider, row.model])).toEqual([["higgsfield", "kling-video/v3.0/pro/text-to-video"]]);
    expect((await t.call(`/ws/other/higgsfield/jobs/${run.body.request_id}`)).status).toBe(404);
  });

  it("gives a failed or refused generation's credits back, and never starts what it cannot price", async () => {
    const t = await setup({ statuses: ["failed"] });
    const start = t.wallet.balance("acme");
    const run = await t.post("/ws/acme/higgsfield/run/higgsfield-ai/soul/v2/standard", { prompt: "x" });
    expect(t.wallet.balance("acme")).toBeLessThan(start);
    await t.call(`/ws/acme/higgsfield/jobs/${run.body.request_id}`);
    expect(t.wallet.balance("acme")).toBe(start);
    const unpriced = await setup({ usd: null });
    expect((await unpriced.post("/ws/acme/higgsfield/run/higgsfield-ai/soul/v2/standard", { prompt: "x" })).body.code).toBe("unpriced");
    expect(unpriced.upstream.calls.some((call) => call.path.startsWith("/higgsfield-ai/"))).toBe(false);
  });

  it("asks for confirmation above the threshold, refuses a blocked model, a full queue or an empty balance", async () => {
    const t = await setup({ usd: "2.5", credits: 5000, settings: { confirmUsd: 1, concurrency: 1, blocked: ["kling-video/v3.0/4k"] } });
    const asked = await t.post("/ws/acme/higgsfield/run/kling-video/v3.0/pro/text-to-video", { prompt: "x" });
    expect(asked.status).toBe(409);
    expect(asked.body).toMatchObject({ code: "needs_confirmation", usd: 2.5 });
    expect((await t.post("/ws/acme/higgsfield/run/kling-video/v3.0/pro/text-to-video?confirmed=1", { prompt: "x" })).status).toBe(200);
    expect((await t.post("/ws/acme/higgsfield/run/kling-video/v3.0/pro/text-to-video?confirmed=1", { prompt: "y" })).body.code).toBe("media_busy");
    expect((await t.post("/ws/acme/higgsfield/run/kling-video/v3.0/4k/text-to-video?confirmed=1", { prompt: "x" })).body.code).toBe("model_blocked");
    const poor = await setup({ credits: 1 });
    expect((await poor.post("/ws/acme/higgsfield/run/higgsfield-ai/soul/v2/standard", { prompt: "x" })).body.code).toBe("out_of_credits");
  });

  it("settles from a signed webhook while the app is closed, and refuses an unsigned one", async () => {
    const t = await setup();
    const run = await t.post("/ws/acme/higgsfield/run/higgsfield-ai/soul/v2/standard", { prompt: "x" });
    const body = JSON.stringify({ request_id: run.body.request_id, status: "completed", payload: { images: [{ url: "https://cdn.hf.test/a.png" }] } });
    const timestamp = String(Math.floor(Date.UTC(2026, 11, 2, 12) / 1000));
    const signature = createHmac("sha256", Buffer.from(WEBHOOK_SECRET.slice(6), "base64")).update(`msg_1.${timestamp}.${body}`).digest("base64");
    expect((await fetch(`${t.origin}/api/webhooks/higgsfield`, { method: "POST", body, headers: { "webhook-id": "msg_1", "webhook-timestamp": timestamp, "webhook-signature": "v1,Zm9v" } })).status).toBe(401);
    expect((await fetch(`${t.origin}/api/webhooks/higgsfield`, { method: "POST", body, headers: { "webhook-id": "msg_1", "webhook-timestamp": timestamp, "webhook-signature": `v1,${signature}` } })).status).toBe(200);
    expect(t.wallet.ledger("acme", 5).some((row) => row.kind === "usage" && row.provider === "higgsfield")).toBe(true);
    expect(webhookSigned(WEBHOOK_SECRET, { id: "msg_1", timestamp, signature: `v1,${signature}` }, body, Number(timestamp) + 3600)).toBe(false);
  });

  it("prices an input, hands out upload addresses, and cancels only a queued job", async () => {
    const t = await setup();
    expect((await t.post("/ws/acme/higgsfield/price/higgsfield-ai/soul/v2/standard", { prompt: "x" })).body.usd).toBe(0.094);
    expect((await t.post("/ws/acme/higgsfield/files/upload-url", { content_type: "image/png" })).body.public_url).toBe("https://cdn.hf.test/in.png");
    expect((await t.post("/ws/acme/higgsfield/files/upload-url", { content_type: "application/x-sh" })).status).toBe(400);
    const run = await t.post("/ws/acme/higgsfield/run/higgsfield-ai/soul/v2/standard", { prompt: "x" });
    const start = t.wallet.balance("acme");
    expect((await t.post(`/ws/acme/higgsfield/jobs/${run.body.request_id}/cancel`, {})).body.status).toBe("canceled");
    expect(t.wallet.balance("acme")).toBeGreaterThan(start);
  });

  it("counts each person's vote once per model, a changed vote moving it, and refuses anything but a model and a vote", async () => {
    const t = await setup();
    const vote = (body: Record<string, unknown>) => fetch(`${t.origin}/ws/acme/feedback`, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }).then((response) => response.status);
    const base = { provider: "higgsfield", endpoint: "higgsfield-ai/soul/v2/standard", kind: "image" };
    expect(await vote({ ...base, vote: 1, before: 0 })).toBe(204);
    expect(await vote({ ...base, vote: -1, before: 1 })).toBe(204);
    expect(await vote({ ...base, vote: 1, before: 0 })).toBe(204);
    expect(t.db.prepare("SELECT up, down FROM media_feedback WHERE workspace = 'acme'").get()).toEqual({ up: 1, down: 1 });
    expect(await vote({ ...base, endpoint: "../secret", vote: 1, before: 0 })).toBe(400);
    expect(await vote({ ...base, vote: 2, before: 0 })).toBe(400);
  });
});
