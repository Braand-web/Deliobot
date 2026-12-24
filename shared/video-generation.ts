/** In the order one is picked when the person never chose: the first with a key. */
export const VIDEO_PROVIDERS = ["openrouter", "gemini", "xai", "modelgo"] as const;
export type VideoProvider = (typeof VIDEO_PROVIDERS)[number];

export const VIDEO_DEFAULT_MODELS: Record<VideoProvider, string> = { openrouter: "google/gemini-omni-1.2-flash", gemini: "gemini-omni-1.2-flash", xai: "grok-imagine-video-1.5", modelgo: "veo-3.1-lite" };
export const VIDEO_DEFAULT_MODEL = "auto";
export const VIDEO_MAX_PER_TURN_DEFAULT = 12;
export const VIDEO_MAX_PER_TURN_LIMIT = 30;
export const VIDEO_DAILY_USD_DEFAULT = 20;
export const VIDEO_DAILY_USD_LIMIT = 1000;

/** Clip shapes the fal.ai providers ask for, and how long one may run. */
export const VIDEO_ASPECTS = ["16:9", "9:16", "1:1"] as const;
export type VideoAspect = (typeof VIDEO_ASPECTS)[number];
export const VIDEO_SECONDS_DEFAULT = 5;
export const VIDEO_SECONDS_MAX = 10;
/** 0: no daily clip count; the person's credits or key are the limit. */
export const VIDEO_DAILY_CAP_DEFAULT = 0;

/** Offered first in fal.ai's settings; the live catalog adds the rest, and any other ID can be typed. */
export const VIDEO_MODEL_CHOICES: readonly { id: string; name: string }[] = [
  { id: "auto", name: "Auto" },
  { id: "fal-ai/kling-video/v2.5-turbo/pro/text-to-video", name: "Kling 2.5 Turbo Pro" },
  { id: "fal-ai/kling-video/v3/standard/text-to-video", name: "Kling 3 Standard" },
  { id: "alibaba/wan-3.0/text-to-video", name: "Wan 3.0" },
  { id: "minimax/h3/text-to-video", name: "MiniMax H3" },
  { id: "bytedance/seedance-2.5/us/text-to-video", name: "Seedance 2.5" },
  { id: "fal-ai/kling-video/v3/pro/text-to-video", name: "Kling 3 Pro" },
  { id: "google/gemini-omni-flash/v1.2/text-to-video", name: "Gemini Omni Flash 1.2" },
];

/** `config.json` → `videoGen`. The key is the provider's connection's, never stored here. */
export interface VideoGenerationConfig {
  provider?: VideoProvider;
  auto?: boolean;
  model?: string;
  /** On once a media key is present; false turns it off (the fal.ai hub). */
  enabled?: boolean;
  /** A fal.ai text-to-video model ID, or "auto" (the default) to choose per request. */
  falModel?: string;
  /** The longest fal.ai clip a bot may ask for, in seconds. */
  maxSeconds?: number;
  /** The most clips a bot may make in one reply, 1 to 30; 12 when unset. */
  maxPerTurn?: number;
  /** The most dollars bots may spend on clips in one local day, 1 to 1000; 20 when unset. */
  dailyUsd?: number;
  /** Videos all bots on this server may make in a day (the fal.ai hub); 0 means no cap. */
  dailyCap?: number;
}

/** A model Settings offers, with what one second costs at 720p with the model's default sound; null when no price is listed. */
export interface VideoModelChoice {
  id: string;
  name: string;
  usdPerSecond: number | null;
}

/** `source: "builtin"` means the live catalog could not be loaded: only the default model is listed, without a price. */
export interface VideoModelList {
  source: VideoProvider | "builtin";
  models: VideoModelChoice[];
}

/** What Settings' Test learns; no clip is made. */
export type VideoProviderTest =
  | { ok: true; freeTier?: boolean }
  | { ok: false; reason: "no_key" | "rejected" | "unreachable" | "unexpected" }
  /** `protocol_missing`: ModelGo has the model, but not on its unified video API. */
  | { ok: false; reason: "model_missing" | "protocol_missing"; model: string };
