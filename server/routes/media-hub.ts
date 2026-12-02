// The routes behind media_models, media_model, media_run, media_status and media_cancel: the included providers' whole API
// for a bot, every run paid from the Delio account's credits, every output attached to the reply or saved in its folder.
import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { z } from "zod";

import type { json } from "../harness/http.ts";
import { MediaHubError, type MediaHub, type MediaOutput, type MediaProvider, type MediaRunResult } from "../media-hub.ts";
import { botFileSource, PageBundleError, type BotFolders } from "../pages/bundle.ts";
import { PASS } from "./table.ts";

const UPLOAD_MAX_BYTES = 50 * 1024 * 1024;
const UPLOAD_TYPES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
  ".mp4": "video/mp4", ".wav": "audio/wav", ".mp3": "audio/mpeg" };
const provider = z.enum(["higgsfield", "fal"]);
const endpoint = z.string().trim().min(3).max(200).regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/);
const schemas = {
  "/api/internal/media/models": z.object({ provider: provider.optional(), kind: z.string().max(20).optional(), query: z.string().max(100).optional() }).passthrough(),
  "/api/internal/media/model": z.object({ provider, endpoint, input: z.record(z.string(), z.unknown()).optional() }).passthrough(),
  "/api/internal/media/run": z.object({ provider, endpoint, input: z.record(z.string(), z.unknown()), files: z.record(z.string(), z.string().max(1000)).optional(), confirmed: z.boolean().optional() }).passthrough(),
  "/api/internal/media/status": z.object({ provider, request_id: z.string().min(6).max(80), endpoint: z.string().max(200).optional() }).passthrough(),
  "/api/internal/media/cancel": z.object({ provider, request_id: z.string().min(6).max(80) }).passthrough(),
} as const;

export interface MediaHubRouteContext {
  method: string;
  path: string;
  res: import("node:http").ServerResponse;
  json: typeof json;
  readBody: () => Promise<unknown>;
  botId: string;
  threadId: string;
  requireActive: () => void;
  personTurn: boolean;
  folders: BotFolders;
}

export interface MediaHubRouteDeps {
  hub: MediaHub;
  ready: () => boolean;
  /** Puts an output on the turn's reply; false when the turn already ended. */
  attach: (threadId: string, kind: "image" | "video" | "audio", file: { bytes: Buffer; mime: string; name: string; model: string }) => Promise<boolean>;
  /** The bot's own folder, where outputs that are not pictures, videos or sound are saved. */
  botFolder: (botId: string) => string;
  made?: (by: { botId: string; threadId: string }, media: { provider: MediaProvider; endpoint: string; kind: string; credits: number | null }) => void;
}

const label = (provider: MediaProvider) => provider === "fal" ? "fal.ai" : "Higgsfield";

export function createMediaHubRoutes(deps: MediaHubRouteDeps) {
  async function deliver(ctx: MediaHubRouteContext, result: MediaRunResult): Promise<string> {
    const attached: string[] = [];
    const saved: string[] = [];
    const links: string[] = [];
    for (const output of result.outputs.slice(0, 12)) {
      try {
        const file = await deps.hub.download(output);
        const kind = output.kind === "file" ? kindOfMime(file.mime) : output.kind;
        if (kind !== "file" && await deps.attach(ctx.threadId, kind, { ...file, name: output.name, model: `${result.provider}:${result.endpoint}` })) {
          attached.push(kind);
          continue;
        }
        saved.push(await save(ctx.botId, output, file.bytes));
      } catch (error) {
        links.push(`${output.url} (${error instanceof Error ? error.message : "not downloaded"})`);
      }
    }
    deps.made?.({ botId: ctx.botId, threadId: ctx.threadId }, { provider: result.provider, endpoint: result.endpoint, kind: attached[0] ?? "file", credits: result.credits });
    const count = (kind: string) => attached.filter((item) => item === kind).length;
    const parts = [
      `Done with ${result.endpoint} on ${label(result.provider)}${result.credits !== null ? ` for ${Math.round(result.credits * 100) / 100} credits` : ""}.`,
      attached.length ? `Attached to your reply: ${[["image", "image"], ["video", "video"], ["audio", "audio file"]].filter(([kind]) => count(kind!)).map(([kind, word]) => `${count(kind!)} ${word}${count(kind!) > 1 ? "s" : ""}`).join(", ")}; do not link or describe them again.` : "",
      saved.length ? `Saved in your folder: ${saved.join(", ")}.` : "",
      links.length ? `Left at their links, which expire within 7 days: ${links.join("; ")}.` : "",
      !result.outputs.length ? `The model answered without files: ${JSON.stringify(result.output).slice(0, 1500)}` : "",
    ];
    return parts.filter(Boolean).join(" ");
  }

  async function save(botId: string, output: MediaOutput, bytes: Buffer): Promise<string> {
    const dir = join(deps.botFolder(botId), "media");
    await mkdir(dir, { recursive: true });
    const name = `${new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-")}-${output.name.replace(/[^A-Za-z0-9._-]+/g, "_").slice(-80) || "output"}`;
    await writeFile(join(dir, name), bytes);
    return `media/${name}`;
  }

  async function sendFiles(ctx: MediaHubRouteContext, providerName: MediaProvider, input: Record<string, unknown>, files: Record<string, string>): Promise<Record<string, unknown> | string> {
    const next = { ...input };
    for (const [field, file] of Object.entries(files).slice(0, 8)) {
      let target: string;
      try { target = await botFileSource(file, ctx.folders); } catch (error) {
        if (!(error instanceof PageBundleError)) throw error;
        return error.status === 403 ? "Only files in your working folder can be sent. Save it there first." : `Nothing was found at ${file.slice(0, 200)}.`;
      }
      const mime = UPLOAD_TYPES[extname(target).toLowerCase()];
      if (!mime) return `${file.slice(0, 200)} is not a picture, MP4, WAV or MP3 the providers take.`;
      const info = await stat(target);
      if (!info.isFile() || info.size > UPLOAD_MAX_BYTES) return `${file.slice(0, 200)} must be a file under 50 MB.`;
      next[field] = await deps.hub.upload(providerName, await readFile(target), mime);
    }
    return next;
  }

  function failure(ctx: MediaHubRouteContext, error: unknown): void {
    if (!(error instanceof MediaHubError)) {
      ctx.json(ctx.res, 500, { error: "The media request failed. Try again shortly." });
      return;
    }
    if (error.code === "needs_confirmation") {
      ctx.json(ctx.res, 409, { error: `This generation costs about $${error.body.usd} (${error.body.credits} credits), above what runs without asking. Tell the person the price; run it again with confirmed: true only after they agree.` });
      return;
    }
    if (error.code === "still_running") {
      ctx.json(ctx.res, 202, { text: `Still running on ${label(error.body.provider as MediaProvider)} (request ${error.body.request_id}). Check it later with media_status; do not run it again.` });
      return;
    }
    ctx.json(ctx.res, error.status >= 400 && error.status < 600 ? error.status : 502, { error: error.message });
  }

  return {
    async internal(ctx: MediaHubRouteContext): Promise<typeof PASS | void> {
      if (ctx.method !== "POST" || !Object.hasOwn(schemas, ctx.path)) return PASS;
      if (!deps.ready()) return ctx.json(ctx.res, 409, { error: "Included media need a Delio account connected to this app (Settings → Delio account)." });
      const parsed = schemas[ctx.path as keyof typeof schemas].safeParse(await ctx.readBody());
      if (!parsed.success) return ctx.json(ctx.res, 400, { error: `Check the fields: ${parsed.error.issues.map((issue) => issue.path.join(".")).join(", ")}.` });
      const body = parsed.data as Record<string, unknown>;
      try {
        if (ctx.path === "/api/internal/media/models") {
          const providers: MediaProvider[] = body.provider ? [body.provider as MediaProvider] : ["higgsfield", "fal"];
          const lines: string[] = [];
          for (const name of providers) {
            try {
              const listed = await deps.hub.models(name, { ...(body.kind ? { kind: String(body.kind) } : {}), ...(body.query ? { query: String(body.query) } : {}) });
              const models = (listed.models ?? []) as Array<{ endpoint: string; title: string; kind: string }>;
              lines.push(`${label(name)} (${models.length}${typeof listed.total === "number" && listed.total > models.length ? ` of ${listed.total}` : ""}):`, ...models.map((model) => `- ${model.endpoint} · ${model.kind} · ${model.title}`));
            } catch (error) {
              lines.push(`${label(name)}: ${error instanceof Error ? error.message : "unavailable"}`);
            }
          }
          return ctx.json(ctx.res, 200, { text: lines.join("\n") });
        }
        const providerName = body.provider as MediaProvider;
        if (ctx.path === "/api/internal/media/model") {
          const found = await deps.hub.model(providerName, String(body.endpoint));
          const price = body.input ? await deps.hub.price(providerName, String(body.endpoint), body.input as Record<string, unknown>).catch((error: unknown) => ({ error: error instanceof Error ? error.message : "no price" })) : null;
          return ctx.json(ctx.res, 200, { text: `${label(providerName)} · ${body.endpoint}${found.blocked ? " (not offered here)" : ""}\n${String(found.schema ?? "").slice(0, 10_000)}${price ? `\nPrice for that input: ${JSON.stringify(price)}` : ""}` });
        }
        if (ctx.path === "/api/internal/media/cancel") {
          await deps.hub.cancel(providerName, String(body.request_id));
          return ctx.json(ctx.res, 200, { text: "Canceled; its credits came back." });
        }
        if (!ctx.personTurn) return ctx.json(ctx.res, 403, { error: "Media are made only for a person's own message or a routine or automation they set up. Tell the person they can ask for it in a chat." });
        ctx.requireActive();
        if (ctx.path === "/api/internal/media/status") {
          const result = await deps.hub.status(providerName, String(body.request_id), typeof body.endpoint === "string" ? body.endpoint : "");
          return ctx.json(ctx.res, 200, { text: await deliver(ctx, result) });
        }
        const input = body.files ? await sendFiles(ctx, providerName, body.input as Record<string, unknown>, body.files as Record<string, string>) : body.input as Record<string, unknown>;
        if (typeof input === "string") return ctx.json(ctx.res, 400, { error: input });
        const call = new AbortController();
        ctx.res.once("close", () => { if (!ctx.res.writableEnded) call.abort(); });
        const result = await deps.hub.run(providerName, String(body.endpoint), input, { confirmed: body.confirmed === true, idempotencyKey: createHash("sha256").update(`${ctx.threadId}|${String(body.endpoint)}|${JSON.stringify(input)}|${Math.floor(Date.now() / 600_000)}`).digest("hex").slice(0, 40), signal: call.signal });
        return ctx.json(ctx.res, 201, { text: await deliver(ctx, result) });
      } catch (error) {
        return failure(ctx, error);
      }
    },
  };
}

function kindOfMime(mime: string): "image" | "video" | "audio" | "file" {
  return mime.startsWith("image/") ? "image" : mime.startsWith("video/") ? "video" : mime.startsWith("audio/") ? "audio" : "file";
}
