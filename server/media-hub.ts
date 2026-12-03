// The included media providers' whole API, as an app connected to a Delio account reaches it through the account's
// gateway: list models, read one's schema and price, run any model with any input, follow it and read every output.
// Security: only the device token travels, and only to the account's own gateway; outputs are downloaded over https only,
// with a size limit, and never from a private address.
import { randomUUID } from "node:crypto";
import { isIP } from "node:net";

import type { DelioConnection } from "./delio-account.ts";

export type MediaProvider = "higgsfield" | "fal";
export const MEDIA_PROVIDERS: readonly MediaProvider[] = ["higgsfield", "fal"];
export const MEDIA_OUTPUT_MAX_BYTES = 300 * 1024 * 1024;
const POLL_MS = 3_000;
const DEFAULT_DEADLINE_MS = 12 * 60_000;

export class MediaHubError extends Error {
  readonly status: number;
  readonly code: string | undefined;
  readonly body: Record<string, unknown>;
  constructor(message: string, status: number, code?: string, body: Record<string, unknown> = {}) {
    super(message);
    this.name = "MediaHubError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

export interface MediaOutput { url: string; kind: "image" | "video" | "audio" | "file"; name: string }
export interface MediaRunResult { provider: MediaProvider; endpoint: string; requestId: string; output: Record<string, unknown>; outputs: MediaOutput[]; credits: number | null }

const KIND_BY_EXT: Record<string, MediaOutput["kind"]> = {
  png: "image", jpg: "image", jpeg: "image", webp: "image", gif: "image",
  mp4: "video", webm: "video", mov: "video",
  mp3: "audio", wav: "audio", m4a: "audio", ogg: "audio", flac: "audio",
};

/** Every https URL in a provider's answer, with the kind its key or extension tells. */
export function mediaOutputs(value: unknown): MediaOutput[] {
  const found: MediaOutput[] = [];
  const seen = new Set<string>();
  const visit = (node: unknown, key: string) => {
    if (typeof node === "string") {
      if (!node.startsWith("https://") || seen.has(node)) return;
      let path = "";
      try { path = new URL(node).pathname; } catch { return; }
      if (!/[^/]\.[a-z0-9]{2,5}$/i.test(path) && !/^(url|image|video|audio|file|zip|mov)/i.test(key)) return;
      seen.add(node);
      const ext = /\.([a-z0-9]{2,5})$/i.exec(path)?.[1]?.toLowerCase() ?? "";
      const byKey = /image/i.test(key) ? "image" : /video/i.test(key) ? "video" : /audio/i.test(key) ? "audio" : undefined;
      found.push({ url: node, kind: KIND_BY_EXT[ext] ?? byKey ?? "file", name: decodeURIComponent(path.split("/").pop() || "output") });
      return;
    }
    if (Array.isArray(node)) { for (const item of node) visit(item, key); return; }
    if (node && typeof node === "object") for (const [child, item] of Object.entries(node)) {
      if (/^(status_url|cancel_url|response_url|logs?)$/.test(child)) continue;
      visit(item, child === "url" ? key : child);
    }
  };
  visit(value, "");
  return found;
}

function publicHttps(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return false;
    const host = parsed.hostname.replace(/^\[|\]$/g, "");
    if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return false;
    if (isIP(host) === 4) return !/^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(host);
    if (isIP(host) === 6) return !/^(::1|fc|fd|fe80)/i.test(host);
    return true;
  } catch { return false; }
}

export interface MediaHubDeps {
  connection: () => DelioConnection | null;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
  now?: () => number;
}

export function createMediaHub(deps: MediaHubDeps) {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now ?? Date.now;
  const sleep = deps.sleep ?? ((ms, signal) => new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
  }));

  const connection = () => {
    const found = deps.connection();
    if (!found) throw new MediaHubError("Included media need a Delio account connected to this app (Settings → Delio account).", 409, "not_connected");
    return found;
  };

  async function call(path: string, init: RequestInit & { signal?: AbortSignal } = {}): Promise<Record<string, unknown>> {
    const { gateway, token } = connection();
    const response = await fetchImpl(`${gateway}${path}`, { ...init, headers: { authorization: `Bearer ${token}`, accept: "application/json", ...(init.body ? { "content-type": "application/json" } : {}), ...init.headers },
      redirect: "error", signal: init.signal ?? AbortSignal.timeout(60_000) });
    const body = await response.json().catch(() => ({})) as Record<string, unknown>;
    if (!response.ok) throw new MediaHubError(typeof body.error === "string" ? body.error : `The gateway answered ${response.status}.`, response.status, typeof body.code === "string" ? body.code : undefined, body);
    return body;
  }

  const enc = (endpoint: string) => endpoint.split("/").map(encodeURIComponent).join("/");

  async function runFal(endpoint: string, input: Record<string, unknown>, signal: AbortSignal | undefined, deadline: number): Promise<MediaRunResult> {
    const submitted = await call(`/fal/${enc(endpoint)}`, { method: "POST", body: JSON.stringify(input), ...(signal ? { signal } : {}) });
    const statusUrl = typeof submitted.status_url === "string" ? submitted.status_url : "";
    const responseUrl = typeof submitted.response_url === "string" ? submitted.response_url : "";
    const { gateway } = connection();
    const relative = (url: string) => url.startsWith(gateway) ? url.slice(gateway.length) : url.replace(/^https?:\/\/[^/]+\/api\/gateway\/[^/]+/, "");
    for (;;) {
      if (now() > deadline) throw new MediaHubError("The generation is still running; check it again with media_status.", 202, "still_running", { request_id: submitted.request_id, provider: "fal" });
      const status = await call(relative(statusUrl), signal ? { signal } : {});
      if (status.status === "COMPLETED") break;
      await sleep(POLL_MS, signal);
    }
    const output = await call(relative(responseUrl), signal ? { signal } : {});
    return { provider: "fal", endpoint, requestId: String(submitted.request_id ?? ""), output, outputs: mediaOutputs(output), credits: null };
  }

  async function followHiggsfield(endpoint: string, requestId: string, credits: number | null, signal: AbortSignal | undefined, deadline: number): Promise<MediaRunResult> {
    for (;;) {
      const status = await call(`/media/higgsfield/jobs/${encodeURIComponent(requestId)}`, signal ? { signal } : {});
      const state = String(status.status ?? "");
      if (state === "completed") return { provider: "higgsfield", endpoint, requestId, output: status, outputs: mediaOutputs(status), credits: typeof status.credits === "number" ? status.credits : credits };
      if (state === "nsfw") throw new MediaHubError("Higgsfield refused this content as unsafe. Nothing was charged.", 422, "nsfw");
      if (state === "failed" || state === "canceled") throw new MediaHubError(`The generation ${state}${typeof status.error === "string" ? `: ${status.error}` : ""}. Nothing was charged.`, 502, state);
      if (now() > deadline) throw new MediaHubError("The generation is still running; check it again with media_status.", 202, "still_running", { request_id: requestId, provider: "higgsfield", endpoint });
      await sleep(POLL_MS, signal);
    }
  }

  return {
    async models(provider: MediaProvider, filter: { kind?: string; query?: string } = {}) {
      const params = new URLSearchParams({ ...(filter.kind ? { kind: filter.kind } : {}), ...(filter.query ? { q: filter.query } : {}) });
      return call(`/media/${provider}/models${params.size ? `?${params}` : ""}`);
    },
    async model(provider: MediaProvider, endpoint: string) {
      return call(`/media/${provider}/models/${enc(endpoint)}`);
    },
    async price(provider: MediaProvider, endpoint: string, input: Record<string, unknown>) {
      return call(`/media/${provider}/price/${enc(endpoint)}`, { method: "POST", body: JSON.stringify(input) });
    },
    /** A person's 👍 or 👎 on a model Auto chose, for the operator's totals: the model and the vote, never the media. */
    async feedback(vote: { provider: string; endpoint: string; kind: string; vote: 1 | -1 | 0; before: 1 | -1 | 0 }) {
      return call("/media/feedback", { method: "POST", body: JSON.stringify({ provider: vote.provider, endpoint: vote.endpoint, kind: vote.kind, vote: vote.vote, before: vote.before }) });
    },
    /** Sends a local file where the provider can read it, and answers the URL to put in the input. */
    async upload(provider: MediaProvider, bytes: Buffer, mime: string, signal?: AbortSignal): Promise<string> {
      if (provider === "fal") return `data:${mime};base64,${bytes.toString("base64")}`;
      const target = await call("/media/higgsfield/files/upload-url", { method: "POST", body: JSON.stringify({ content_type: mime }), ...(signal ? { signal } : {}) });
      const uploadUrl = typeof target.upload_url === "string" ? target.upload_url : "";
      if (!publicHttps(uploadUrl) || typeof target.public_url !== "string") throw new MediaHubError("Higgsfield did not give a usable upload address.", 502);
      const headers = Object.fromEntries(Object.entries((target.upload_headers ?? {}) as Record<string, unknown>).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
      const response = await fetchImpl(uploadUrl, { method: "PUT", body: new Uint8Array(bytes), headers: { "content-type": mime, ...headers }, redirect: "error", signal: signal ?? AbortSignal.timeout(120_000) });
      if (!response.ok) throw new MediaHubError(`The file upload failed (HTTP ${response.status}).`, 502);
      return target.public_url;
    },
    async run(provider: MediaProvider, endpoint: string, input: Record<string, unknown>, options: { confirmed?: boolean; idempotencyKey?: string; signal?: AbortSignal; deadlineMs?: number } = {}): Promise<MediaRunResult> {
      const deadline = now() + (options.deadlineMs ?? DEFAULT_DEADLINE_MS);
      if (provider === "fal") return runFal(endpoint, input, options.signal, deadline);
      const started = await call(`/media/higgsfield/run/${enc(endpoint)}${options.confirmed ? "?confirmed=1" : ""}`, {
        method: "POST", body: JSON.stringify(input), headers: { "idempotency-key": options.idempotencyKey ?? randomUUID() }, ...(options.signal ? { signal: options.signal } : {}) });
      const credits = typeof started.credits === "number" ? started.credits : null;
      return followHiggsfield(endpoint, String(started.request_id ?? ""), credits, options.signal, deadline);
    },
    async status(provider: MediaProvider, requestId: string, endpoint = "", signal?: AbortSignal): Promise<MediaRunResult> {
      if (provider !== "higgsfield") throw new MediaHubError("Only a Higgsfield job can be followed this way; run the fal.ai model again.", 400);
      return followHiggsfield(endpoint, requestId, null, signal, now());
    },
    async cancel(provider: MediaProvider, requestId: string) {
      if (provider !== "higgsfield") throw new MediaHubError("A fal.ai job cannot be canceled from here.", 400);
      return call(`/media/higgsfield/jobs/${encodeURIComponent(requestId)}/cancel`, { method: "POST", body: "{}" });
    },
    /** One output's bytes: https only, never a private address, at most MEDIA_OUTPUT_MAX_BYTES. */
    async download(output: MediaOutput, signal?: AbortSignal): Promise<{ bytes: Buffer; mime: string }> {
      if (!publicHttps(output.url)) throw new MediaHubError("An output address was not a public https link, so it was not downloaded.", 502);
      const response = await fetchImpl(output.url, { redirect: "follow", signal: signal ?? AbortSignal.timeout(5 * 60_000) });
      if (!response.ok || !response.body) throw new MediaHubError(`An output could not be downloaded (HTTP ${response.status}).`, 502);
      if (response.url && !publicHttps(response.url)) throw new MediaHubError("An output redirected to a private address, so it was not downloaded.", 502);
      const chunks: Uint8Array[] = [];
      let size = 0;
      for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
        size += chunk.length;
        if (size > MEDIA_OUTPUT_MAX_BYTES) throw new MediaHubError("An output is larger than 300 MB, so it was left at its link.", 413);
        chunks.push(chunk);
      }
      return { bytes: Buffer.concat(chunks), mime: (response.headers.get("content-type") ?? "application/octet-stream").split(";")[0]!.trim() };
    },
  };
}

export type MediaHub = ReturnType<typeof createMediaHub>;
