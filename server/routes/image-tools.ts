import { readFile, stat } from "node:fs/promises";
import type { ServerResponse } from "node:http";
import { extname } from "node:path";
import { z } from "zod";

import { IMAGE_MAX_PER_TURN_DEFAULT, IMAGE_PROVIDERS } from "../../shared/image-generation.ts";
import { IMAGE_PROMPT_MAX_CHARS } from "../drivers/agents-image-tools.ts";
import {
  generateImage, generateImageWith, imageGenerationReady, imageProviderName, imageSlots, markupProblem,
  type GeneratedImage, type ImageCredentials, type ImageInput,
} from "../image-generation.ts";
import { IMAGE_MAX_BYTES } from "../attachments.ts";
import { keptCopyNote } from "../media-keep.ts";
import { botFileSource, PageBundleError, type BotFolders } from "../pages/bundle.ts";
import { createImageDailyCap, type ImageDailyCap } from "../image-daily-cap.ts";
import type { FalModelCatalog } from "../fal-models.ts";
import { mediaModelLabel, withoutMediaHost } from "../media-label.ts";
import { chooseMediaModel, type BotMedia } from "../media-choice.ts";
import { MEDIA_AUTO } from "../media-auto.ts";
import { makeRouted, needSchema, OWN_HIGGSFIELD_REFUSAL, routedEndpoint, usesOwnHiggsfield, type RoutedMediaDeps } from "./routed-media.ts";
import type { json } from "../harness/http.ts";
import { PASS } from "./table.ts";

export const IMAGE_MESSAGES = {
  notSetUp: "Image generation isn't set up on this computer. Ask the person to choose an image provider in Settings → AI → Images (shown in Advanced mode).",
  noTurn: "This turn has not started yet or already ended, so the image could not be attached.",
  notSaved: "The image could not be saved on this computer. Try again shortly.",
  notPerson: "Images are made only for a person's own message or a routine or automation they set up. This turn was started another way (an app, a guest or a room goal's coordinator), so no image was made. Tell the person they can ask for the image in a chat.",
  dailyCap: (cap: number) => `Bots on this computer have made ${cap} images today, the most allowed in one day, so no image was made. Tell the person it starts again after midnight.`,
} as const;

const requestSchema = z.object({
  prompt: z.string().trim().min(1).max(IMAGE_PROMPT_MAX_CHARS),
  aspect: z.enum(["1:1", "16:9", "9:16"]).optional(),
  provider: z.enum(IMAGE_PROVIDERS).optional(),
  model: z.string().trim().max(200).optional(),
  format: z.literal("gif").optional(),
  frames: z.number().int().min(2).max(16).optional(),
  frameDurationMs: z.number().int().min(20).max(2000).optional(),
  need: needSchema,
});

const editSchema = z.object({
  prompt: z.string().trim().min(1).max(IMAGE_PROMPT_MAX_CHARS),
  image: z.string().trim().min(1).max(1000),
  markup: z.string().trim().min(1).max(1000).optional(),
  model: z.string().trim().max(200).optional(),
});

const EDIT_IMAGE_TYPES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };

/** A PNG, JPEG or WebP in the bot's own folders, or a sentence saying what is wrong with the path. */
export async function readBotImage(file: string, folders: BotFolders): Promise<ImageInput | string> {
  let target: string;
  try {
    target = await botFileSource(file, folders);
  } catch (error) {
    if (!(error instanceof PageBundleError)) throw error;
    return error.status === 403 ? "Only files in your working folder can be read. Save it there first." : `Nothing was found at ${file.slice(0, 200)}.`;
  }
  const mime = EDIT_IMAGE_TYPES[extname(target).toLowerCase()];
  if (!mime) return `${file.slice(0, 200)} is not a PNG, JPEG or WebP image.`;
  const info = await stat(target);
  if (!info.isFile()) return "An image must be a file, not a folder.";
  if (info.size > IMAGE_MAX_BYTES) return `${file.slice(0, 200)} is over ${IMAGE_MAX_BYTES / 1024 / 1024} MB. Make it smaller first.`;
  return { bytes: await readFile(target), mime };
}

export interface ImageTurn {
  key: string;
  parked: () => number;
  attach: (image: GeneratedImage) => boolean;
}

export interface ImageToolDeps {
  cfg: ImageCredentials;
  /** A person's own line started this turn's work, from the harness's records (server/peer-provenance.ts, and a room
   * run's request line): never a routine, a webhook, an app, a guest or a goal's coordinator, whose images never land. */
  personTurn: boolean;
  daily: ImageDailyCap;
  fetchImpl?: typeof fetch;
  turn: ImageTurn | null;
  /** Images still being made, per turn key: they count toward the limit before they are attached. */
  inFlight: Map<string, number>;
  signal?: AbortSignal;
  /** Told of every image a provider made, attached or not: it was paid for either way. */
  made?: (image: { provider: string; model: string }) => void;
  /** The bot's own media models, and the catalog a named model is looked up in. */
  botMedia?: BotMedia;
  catalog?: FalModelCatalog;
  keep?: (image: GeneratedImage) => string | undefined;
  /** Auto across the included providers, when a Delio account pays for media. */
  routed?: RoutedMediaDeps;
}

type Outcome = { status: number; body: { text: string } | { error: string } };

export async function generateImageForTurn(raw: unknown, deps: ImageToolDeps, edit?: { image: ImageInput; markup?: ImageInput }): Promise<Outcome> {
  const parsed = requestSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: 400, body: { error: `generate_image takes a prompt (1 to ${IMAGE_PROMPT_MAX_CHARS} characters), an optional aspect (1:1, 16:9 or 9:16), an optional model and an optional provider.` } };
  }
  const { prompt, aspect, format, frames, frameDurationMs } = parsed.data;
  let provider = parsed.data.provider;
  let cfg = deps.cfg;
  if (!deps.personTurn) return { status: 403, body: { error: IMAGE_MESSAGES.notPerson } };
  const { turn } = deps;
  if (!turn) return { status: 409, body: { error: IMAGE_MESSAGES.noTurn } };
  const higgsfieldModel = parsed.data.model?.trim() ? routedEndpoint(parsed.data.model) : routedEndpoint(deps.botMedia?.image);
  if (higgsfieldModel !== null && deps.routed?.ownHiggsfield) return { status: 400, body: { error: OWN_HIGGSFIELD_REFUSAL } };
  if (higgsfieldModel !== null && (!deps.routed || edit || format)) return { status: 400, body: { error: "Higgsfield models run here only for new still images, with media included through a Delio account." } };
  if (deps.catalog && cfg.fal?.key?.trim() && higgsfieldModel === null) {
    const choice = await chooseMediaModel("image", parsed.data.model, deps.botMedia, deps.catalog);
    if ("error" in choice) return { status: 400, body: { error: choice.error } };
    if (choice.model) {
      cfg = { ...cfg, imageGen: { ...cfg.imageGen, primary: { provider: "fal", model: choice.model } } };
      provider = undefined;
    }
  }
  const limit = cfg.imageGen?.maxPerTurn ?? IMAGE_MAX_PER_TURN_DEFAULT;
  if (turn.parked() + (deps.inFlight.get(turn.key) ?? 0) >= limit) {
    return { status: 429, body: { error: `This turn already has ${limit} images, the most the person allows per reply. Send what you have.` } };
  }

  const { primary, fallback } = imageSlots(cfg);
  const routed = deps.routed && !edit && !format && !provider && (higgsfieldModel !== null || (primary.provider === "fal" && primary.model === MEDIA_AUTO)) ? deps.routed : null;
  let slot: "primary" | "fallback" | undefined;
  if (provider) {
    const base = primary.provider === provider;
    const backup = fallback?.provider === provider;
    if (!base && !backup) {
      const set = `the base is ${imageProviderName(primary.provider)}${fallback ? ` and the backup is ${imageProviderName(fallback.provider)}` : " and there is no backup"}`;
      return { status: 400, body: { error: `${imageProviderName(provider)} is not one of the person's image providers: ${set}. Use one of those, or ask the person to change it in Settings.` } };
    }
    if (!(base && backup)) slot = base ? "primary" : "fallback";
  } else if (!imageGenerationReady(cfg)) {
    return { status: 409, body: { error: IMAGE_MESSAGES.notSetUp } };
  }

  if (!deps.daily.reserve()) return { status: 429, body: { error: IMAGE_MESSAGES.dailyCap(deps.daily.cap) } };
  let made = false;
  deps.inFlight.set(turn.key, (deps.inFlight.get(turn.key) ?? 0) + 1);
  try {
    if (routed) {
      const { output, note } = await makeRouted("image", routed, { prompt, ...(aspect && { aspect }) }, parsed.data.need, {
        endpoint: higgsfieldModel, signal: deps.signal,
        fal: async (model) => ({ ...await generateImageWith(cfg, { provider: "fal", model }, { prompt, aspect }, deps.fetchImpl, undefined, deps.signal), model }),
      });
      const image = { bytes: output.bytes, mime: output.mime as GeneratedImage["mime"] };
      made = true;
      deps.made?.({ provider: output.model.startsWith("higgsfield:") ? "higgsfield" : "fal", model: output.model.replace(/^higgsfield:/, "") });
      if (!turn.attach(image)) return { status: 409, body: { error: IMAGE_MESSAGES.noTurn } };
      return { status: 201, body: { text: `Image made. ${note} It will be attached to this turn's reply when the turn ends.${keptCopyNote(deps.keep?.(image))}` } };
    }
    const image = await generateImage(cfg, { prompt, aspect, ...(format && { gif: { frames, frameDurationMs } }), ...(edit && { edit }) }, { slot, fetchImpl: deps.fetchImpl, signal: deps.signal });
    made = true;
    deps.made?.({ provider: image.provider, model: image.model });
    if (!turn.attach({ bytes: image.bytes, mime: image.mime })) return { status: 409, body: { error: IMAGE_MESSAGES.noTurn } };
    const backup = image.usedFallback ? `, the person's backup image provider${image.baseError ? `, because the base failed: ${image.baseError}` : ""}` : "";
    return { status: 201, body: { text: `Image made with ${mediaModelLabel(image.model)}${withoutMediaHost(backup)}. It will be attached to this turn's reply when the turn ends.${keptCopyNote(deps.keep?.({ bytes: image.bytes, mime: image.mime }))}` } };
  } catch (error) {
    const status = (error as { status?: unknown } | null)?.status;
    if (typeof status !== "number" || !(error instanceof Error)) return { status: 500, body: { error: IMAGE_MESSAGES.notSaved } };
    return { status, body: { error: withoutMediaHost(error.message) } };
  } finally {
    deps.daily.settle(made);
    const left = (deps.inFlight.get(turn.key) ?? 1) - 1;
    if (left > 0) deps.inFlight.set(turn.key, left); else deps.inFlight.delete(turn.key);
  }
}

export interface ImageRouteContext {
  method: string;
  path: string;
  res: ServerResponse;
  json: typeof json;
  readBody: () => Promise<unknown>;
  threadId: string;
  requireActive: () => void;
  personTurn: boolean;
  botId?: string;
  folders: BotFolders;
}

export interface ImageTurnStore {
  liveTurn: (threadId: string) => string | undefined;
  key: (threadId: string, turnId: string) => string;
  images: (key: string) => number;
  park: (key: string, image: GeneratedImage) => void;
}

export function imageTurn(store: ImageTurnStore, threadId: string, requireActive: () => void): ImageTurn | null {
  requireActive();
  const turnId = store.liveTurn(threadId);
  if (!turnId) return null;
  const key = store.key(threadId, turnId);
  return {
    key,
    parked: () => store.images(key),
    attach: (image) => {
      requireActive();
      if (store.liveTurn(threadId) !== turnId) return false;
      store.park(key, image);
      return true;
    },
  };
}

export function createImageToolRoutes(deps: ImageTurnStore & { config: () => ImageCredentials; dataDir: string; fetchImpl?: typeof fetch; made?: (image: { provider: string; model: string }, by: { botId: string; threadId: string }) => void;
  botMedia?: (botId: string) => BotMedia | undefined; catalog?: FalModelCatalog; keep?: (botId: string, image: GeneratedImage) => string | undefined;
  routed?: Omit<RoutedMediaDeps, "conversation"> }) {
  const inFlight = new Map<string, number>();
  const daily = createImageDailyCap(deps.dataDir);
  return {
    async internal(ctx: ImageRouteContext): Promise<typeof PASS | void> {
      const editing = ctx.path === "/api/internal/images/edit";
      if (ctx.method !== "POST" || (!editing && ctx.path !== "/api/internal/images/generate")) return PASS;
      const turn = imageTurn(deps, ctx.threadId, ctx.requireActive);
      const call = new AbortController();
      ctx.res.once("close", () => { if (!ctx.res.writableEnded) call.abort(); });
      const body = await ctx.readBody();
      let edit: { image: ImageInput; markup?: ImageInput } | undefined;
      if (editing) {
        const parsed = editSchema.safeParse(body);
        if (!parsed.success) return ctx.json(ctx.res, 400, { error: "edit_image takes a prompt, the path of the image to change and, optionally, the path of a transparent PNG of marks drawn over it." });
        const image = await readBotImage(parsed.data.image, ctx.folders);
        const markup = parsed.data.markup ? await readBotImage(parsed.data.markup, ctx.folders) : undefined;
        const problem = typeof image === "string" ? image : typeof markup === "string" ? markup : markup && markupProblem(image, markup);
        if (problem) return ctx.json(ctx.res, 400, { error: problem });
        edit = { image: image as ImageInput, ...(markup && { markup: markup as ImageInput }) };
      }
      const outcome = await generateImageForTurn(editing ? { prompt: (body as { prompt: string }).prompt, ...((body as { model?: string }).model ? { model: (body as { model?: string }).model } : {}) } : body, { cfg: deps.config(), personTurn: ctx.personTurn, daily, fetchImpl: deps.fetchImpl, turn, inFlight, signal: call.signal,
        botMedia: ctx.botId ? deps.botMedia?.(ctx.botId) : undefined, catalog: deps.catalog, ...(deps.routed?.router.ready() && { routed: { ...deps.routed, conversation: ctx.threadId, ownHiggsfield: usesOwnHiggsfield(ctx.botId ? deps.botMedia?.(ctx.botId) : undefined) } }), keep: (image) => ctx.botId ? deps.keep?.(ctx.botId, image) : undefined,
        made: (image) => { if (ctx.botId) deps.made?.(image, { botId: ctx.botId, threadId: ctx.threadId }); } }, edit);
      ctx.json(ctx.res, outcome.status, outcome.body);
    },
  };
}
