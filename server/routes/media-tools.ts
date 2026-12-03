// The routes behind generate_video and generate_music: one shape for both, since each is a paid fal.ai job a bot may
// start only for a person's own message, within a per-reply limit and a daily cap, and lands as an attachment.
import type { ServerResponse } from "node:http";
import { z } from "zod";

import { MUSIC_DAILY_CAP_DEFAULT, MUSIC_MAX_PER_TURN_DEFAULT, MUSIC_SECONDS_MAX } from "../../shared/music-generation.ts";
import { VIDEO_ASPECTS, VIDEO_DAILY_CAP_DEFAULT, VIDEO_SECONDS_DEFAULT, VIDEO_MAX_PER_TURN_DEFAULT, VIDEO_SECONDS_MAX } from "../../shared/video-generation.ts";
import { MUSIC_LYRICS_MAX_CHARS, MUSIC_PROMPT_MAX_CHARS } from "../drivers/agents-music-tools.ts";
import { VIDEO_PROMPT_MAX_CHARS } from "../drivers/agents-video-tools.ts";
import type { json } from "../harness/http.ts";
import type { FalModelCatalog } from "../fal-models.ts";
import { createImageDailyCap, type ImageDailyCap } from "../image-daily-cap.ts";
import { chooseMediaModel, type BotMedia } from "../media-choice.ts";
import { AUDIO_KINDS } from "../media-auto.ts";
import { keptCopyNote } from "../media-keep.ts";
import { mediaModelLabel, withoutMediaHost } from "../media-label.ts";
import { generateMusic, musicGenerationReady, type MusicCredentials } from "../music-generation.ts";
import { generateVideo, videoGenerationReady, videoMaxSeconds, type VideoCredentials } from "../video-generation.ts";
import type { ImageInput } from "../image-generation.ts";
import type { BotFolders } from "../pages/bundle.ts";
import { readBotImage } from "./image-tools.ts";
import { makeRouted, needSchema, OWN_HIGGSFIELD_REFUSAL, routedEndpoint, usesOwnHiggsfield, type RoutedMediaDeps } from "./routed-media.ts";
import { MEDIA_AUTO } from "../media-auto.ts";
import { PASS } from "./table.ts";

export interface GeneratedMedia { bytes: Buffer; mime: string; model: string; seconds: number }
export type MediaKind = "video" | "music";
export type MediaCredentials = VideoCredentials & MusicCredentials;

interface MediaSpec {
  path: string;
  dayFile: string;
  schema: z.ZodType<Record<string, unknown>>;
  usage: string;
  ready: (cfg: MediaCredentials) => boolean;
  limits: (cfg: MediaCredentials) => { maxPerTurn: number; dailyCap: number };
  generate: (cfg: MediaCredentials, request: never, options: { fetchImpl?: typeof fetch; signal?: AbortSignal }) => Promise<GeneratedMedia>;
  messages: { notSetUp: string; notPerson: string; perTurn: (limit: number) => string; dailyCap: (cap: number) => string; made: (media: GeneratedMedia) => string };
}

const NO_TURN = "This turn has not started yet or already ended, so the file could not be attached.";
const NOT_SAVED = "The file could not be saved. Try again shortly.";

export const MEDIA_SPECS: Record<MediaKind, MediaSpec> = {
  video: {
    path: "/api/internal/videos/generate",
    dayFile: "video-generation-day.json",
    schema: z.object({ prompt: z.string().trim().min(1).max(VIDEO_PROMPT_MAX_CHARS), seconds: z.number().int().min(1).max(VIDEO_SECONDS_MAX).optional(), aspect: z.enum(VIDEO_ASPECTS).optional(), model: z.string().trim().max(200).optional(), image: z.string().trim().min(1).max(1000).optional(), need: needSchema, confirmed: z.boolean().optional() }),
    usage: `generate_video takes a prompt (1 to ${VIDEO_PROMPT_MAX_CHARS} characters), optional seconds (1 to ${VIDEO_SECONDS_MAX}), an optional aspect (${VIDEO_ASPECTS.join(", ")}), an optional image (the path of a PNG, JPEG or WebP to animate) and an optional model.`,
    ready: videoGenerationReady,
    limits: (cfg) => ({ maxPerTurn: cfg.videoGen?.maxPerTurn ?? VIDEO_MAX_PER_TURN_DEFAULT, dailyCap: cfg.videoGen?.dailyCap ?? VIDEO_DAILY_CAP_DEFAULT }),
    generate: (cfg, request, options) => generateVideo(cfg, request, options),
    messages: {
      notSetUp: "Video generation isn't set up here. Ask the person to add their media key in Settings → AI → Images, or to turn Videos back on there.",
      notPerson: "Videos are made only for a person's own message or a routine or automation they set up. This turn was started another way, so no video was made. Tell the person they can ask for the video in a chat.",
      perTurn: (limit) => `This turn already has ${limit === 1 ? "a video" : `${limit} videos`}, the most the person allows per reply. Send what you have.`,
      dailyCap: (cap) => `Bots here have made ${cap} videos today, the most allowed in one day, so no video was made. Tell the person it starts again after midnight.`,
      made: (media) => `A ${media.seconds}-second video was made with ${mediaModelLabel(media.model)}. It will be attached to this turn's reply when the turn ends.`,
    },
  },
  music: {
    path: "/api/internal/music/generate",
    dayFile: "music-generation-day.json",
    schema: z.object({ prompt: z.string().trim().min(1).max(MUSIC_PROMPT_MAX_CHARS), seconds: z.number().int().min(1).max(MUSIC_SECONDS_MAX).optional(), lyrics: z.string().trim().max(MUSIC_LYRICS_MAX_CHARS).optional(), kind: z.enum(AUDIO_KINDS).optional(), model: z.string().trim().max(200).optional() }),
    usage: `generate_music takes a prompt (1 to ${MUSIC_PROMPT_MAX_CHARS} characters), optional seconds (1 to ${MUSIC_SECONDS_MAX}), optional lyrics, an optional kind (${AUDIO_KINDS.join(", ")}) and an optional model.`,
    ready: musicGenerationReady,
    limits: (cfg) => ({ maxPerTurn: cfg.musicGen?.maxPerTurn ?? MUSIC_MAX_PER_TURN_DEFAULT, dailyCap: cfg.musicGen?.dailyCap ?? MUSIC_DAILY_CAP_DEFAULT }),
    generate: (cfg, request, options) => generateMusic(cfg, request, options),
    messages: {
      notSetUp: "Music, voice and sound generation isn't set up here. Ask the person to add their media key in Settings → AI → Images, or to turn Music back on there.",
      notPerson: "Audio is made only for a person's own message or a routine or automation they set up. This turn was started another way, so none was made. Tell the person they can ask for it in a chat.",
      perTurn: (limit) => `This turn already has ${limit === 1 ? "a track" : `${limit} tracks`}, the most the person allows per reply. Send what you have.`,
      dailyCap: (cap) => `Bots here have made ${cap} tracks today, the most allowed in one day, so none was made. Tell the person it starts again after midnight.`,
      made: (media) => `A ${media.seconds}-second audio clip was made with ${mediaModelLabel(media.model)}. It will be attached to this turn's reply when the turn ends.`,
    },
  },
};

export interface MediaTurn {
  key: string;
  parked: () => number;
  attach: (media: GeneratedMedia) => Promise<boolean>;
}

export interface MediaToolDeps {
  /** The bot's own media models, and the catalog a named model is looked up in. */
  botMedia?: BotMedia;
  catalog?: FalModelCatalog;
  cfg: MediaCredentials;
  personTurn: boolean;
  daily: ImageDailyCap;
  fetchImpl?: typeof fetch;
  turn: MediaTurn | null;
  inFlight: Map<string, number>;
  signal?: AbortSignal;
  /** Told of every file fal.ai made, attached or not: it was paid for either way. */
  made?: (media: GeneratedMedia) => void;
  keep?: (media: GeneratedMedia) => string | undefined;
  image?: ImageInput;
  /** Auto across the included providers, when a Delio account pays for media. */
  routed?: RoutedMediaDeps;
}

type Outcome = { status: number; body: { text: string } | { error: string } };

export async function generateMediaForTurn(kind: MediaKind, raw: unknown, deps: MediaToolDeps): Promise<Outcome> {
  const spec = MEDIA_SPECS[kind];
  const parsed = spec.schema.safeParse(raw);
  if (!parsed.success) return { status: 400, body: { error: spec.usage } };
  if (!deps.personTurn) return { status: 403, body: { error: spec.messages.notPerson } };
  if (!spec.ready(deps.cfg)) return { status: 409, body: { error: spec.messages.notSetUp } };
  let cfg = deps.cfg;
  const askedModel = (parsed.data as { model?: string }).model?.trim();
  const higgsfieldModel = kind !== "video" ? null : askedModel ? routedEndpoint(askedModel) : routedEndpoint(deps.botMedia?.video);
  if (higgsfieldModel !== null && deps.routed?.ownHiggsfield) return { status: 400, body: { error: OWN_HIGGSFIELD_REFUSAL } };
  if (higgsfieldModel !== null && !deps.routed) return { status: 400, body: { error: "Higgsfield models run here only with media included through a Delio account." } };
  if (deps.catalog && higgsfieldModel === null) {
    const choice = await chooseMediaModel(kind, (parsed.data as { model?: string }).model, deps.botMedia, deps.catalog);
    if ("error" in choice) return { status: 400, body: { error: withoutMediaHost(choice.error) } };
    if (choice.model) cfg = kind === "video" ? { ...cfg, videoGen: { ...cfg.videoGen, model: choice.model } } : { ...cfg, musicGen: { ...cfg.musicGen, model: choice.model } };
  }
  const { turn } = deps;
  if (!turn) return { status: 409, body: { error: NO_TURN } };
  const ownModel = cfg.videoGen?.model?.trim();
  const routed = kind === "video" && deps.routed && (higgsfieldModel !== null || !ownModel || ownModel === MEDIA_AUTO) ? deps.routed : null;
  const { maxPerTurn } = spec.limits(cfg);
  if (turn.parked() + (deps.inFlight.get(turn.key) ?? 0) >= maxPerTurn) return { status: 429, body: { error: spec.messages.perTurn(maxPerTurn) } };
  if (!deps.daily.reserve()) return { status: 429, body: { error: spec.messages.dailyCap(deps.daily.cap) } };
  let made = false;
  deps.inFlight.set(turn.key, (deps.inFlight.get(turn.key) ?? 0) + 1);
  try {
    if (routed) {
      const request = parsed.data as { prompt: string; seconds?: number; aspect?: string; need?: z.infer<typeof needSchema>; confirmed?: boolean };
      const seconds = Math.min(Math.max(1, Math.round(request.seconds ?? VIDEO_SECONDS_DEFAULT)), videoMaxSeconds(cfg));
      let falSeconds = seconds;
      const routedMedia = await makeRouted("video", routed, { prompt: request.prompt, seconds, ...(request.aspect && { aspect: request.aspect }), ...(deps.image && { imageFile: deps.image }) }, request.need, {
        endpoint: higgsfieldModel, signal: deps.signal, confirmed: request.confirmed === true,
        fal: async (model, length) => {
          const video = await generateVideo({ ...cfg, videoGen: { ...cfg.videoGen, model } }, { prompt: request.prompt, seconds: length ?? seconds, ...(request.aspect && { aspect: request.aspect as never }), ...(deps.image && { image: deps.image }) }, { fetchImpl: deps.fetchImpl, signal: deps.signal });
          falSeconds = video.seconds;
          return video;
        },
      });
      const { output, note } = routedMedia;
      const media: GeneratedMedia = { ...output, seconds: output.model.startsWith("higgsfield:") ? routedMedia.seconds ?? seconds : falSeconds };
      made = true;
      deps.made?.(media);
      if (!await turn.attach(media)) return { status: 409, body: { error: NO_TURN } };
      return { status: 201, body: { text: `A ${media.seconds}-second video was made. ${note} It will be attached to this turn's reply when the turn ends.${keptCopyNote(deps.keep?.(media))}` } };
    }
    const media = await spec.generate(cfg, { ...parsed.data, image: deps.image } as never, { fetchImpl: deps.fetchImpl, signal: deps.signal });
    made = true;
    deps.made?.(media);
    if (!await turn.attach(media)) return { status: 409, body: { error: NO_TURN } };
    return { status: 201, body: { text: spec.messages.made(media) + keptCopyNote(deps.keep?.(media)) } };
  } catch (error) {
    const status = (error as { status?: unknown } | null)?.status;
    if (typeof status !== "number" || !(error instanceof Error)) return { status: 500, body: { error: NOT_SAVED } };
    return { status, body: { error: withoutMediaHost(error.message) } };
  } finally {
    deps.daily.settle(made);
    const left = (deps.inFlight.get(turn.key) ?? 1) - 1;
    if (left > 0) deps.inFlight.set(turn.key, left); else deps.inFlight.delete(turn.key);
  }
}

export interface MediaRouteContext {
  method: string;
  path: string;
  res: ServerResponse;
  json: typeof json;
  readBody: () => Promise<unknown>;
  threadId: string;
  requireActive: () => void;
  personTurn: boolean;
  botId: string;
  folders?: BotFolders;
}

export interface MediaTurnStore {
  liveTurn: (threadId: string) => string | undefined;
  key: (threadId: string, turnId: string) => string;
  parked: (kind: MediaKind, key: string) => number;
  park: (kind: MediaKind, key: string, media: GeneratedMedia) => Promise<void>;
}

export function mediaTurn(store: MediaTurnStore, kind: MediaKind, threadId: string, requireActive: () => void): MediaTurn | null {
  requireActive();
  const turnId = store.liveTurn(threadId);
  if (!turnId) return null;
  const key = store.key(threadId, turnId);
  return {
    key,
    parked: () => store.parked(kind, key),
    attach: async (media) => {
      requireActive();
      if (store.liveTurn(threadId) !== turnId) return false;
      await store.park(kind, key, media);
      return true;
    },
  };
}

export function createMediaToolRoutes(deps: MediaTurnStore & {
  config: () => MediaCredentials;
  dataDir: string;
  fetchImpl?: typeof fetch;
  made?: (kind: MediaKind, media: GeneratedMedia, by: { botId: string; threadId: string }) => void;
  botMedia?: (botId: string) => BotMedia | undefined;
  catalog?: FalModelCatalog;
  keep?: (kind: MediaKind, botId: string, media: GeneratedMedia) => string | undefined;
  routed?: Omit<RoutedMediaDeps, "conversation">;
}) {
  const inFlight = new Map<string, number>();
  const counters = new Map<MediaKind, { cap: number; counter: ImageDailyCap }>();
  const daily = (kind: MediaKind) => {
    const cap = MEDIA_SPECS[kind].limits(deps.config()).dailyCap;
    const current = counters.get(kind);
    if (current?.cap === cap) return current.counter;
    const counter = createImageDailyCap(deps.dataDir, { cap, file: MEDIA_SPECS[kind].dayFile });
    counters.set(kind, { cap, counter });
    return counter;
  };
  return {
    async internal(ctx: MediaRouteContext): Promise<typeof PASS | void> {
      const kind = (Object.keys(MEDIA_SPECS) as MediaKind[]).find((name) => MEDIA_SPECS[name].path === ctx.path);
      if (ctx.method !== "POST" || !kind) return PASS;
      const body = await ctx.readBody();
      const imagePath = kind === "video" && body && typeof body === "object" ? (body as { image?: unknown }).image : undefined;
      let image: ImageInput | undefined;
      if (typeof imagePath === "string" && imagePath.trim()) {
        if (!ctx.folders) return ctx.json(ctx.res, 400, { error: "A picture cannot be animated from here." });
        const read = await readBotImage(imagePath.trim(), ctx.folders);
        if (typeof read === "string") return ctx.json(ctx.res, 400, { error: read });
        image = read;
      }
      const turn = mediaTurn(deps, kind, ctx.threadId, ctx.requireActive);
      const call = new AbortController();
      ctx.res.once("close", () => { if (!ctx.res.writableEnded) call.abort(); });
      const outcome = await generateMediaForTurn(kind, body, {
        cfg: deps.config(), personTurn: ctx.personTurn, daily: daily(kind), fetchImpl: deps.fetchImpl, turn, inFlight, signal: call.signal,
        made: (media) => deps.made?.(kind, media, { botId: ctx.botId, threadId: ctx.threadId }),
        botMedia: deps.botMedia?.(ctx.botId), catalog: deps.catalog, keep: (media) => deps.keep?.(kind, ctx.botId, media), image,
        ...(deps.routed?.router.ready() && { routed: { ...deps.routed, conversation: ctx.threadId, ownHiggsfield: usesOwnHiggsfield(deps.botMedia?.(ctx.botId)) } }),
      });
      ctx.json(ctx.res, outcome.status, outcome.body);
    },
  };
}
