// Auto across the included providers: the bot says what the request needs, Auto keeps the models that cover it at the
// asked quality, puts the cheapest first (the best first for premium), the one this conversation used last ahead of
// both, models that keep failing last, and the caller falls through the list until one delivers.
import type { MediaFeedback } from "./media-feedback.ts";
import { MediaHubError, type MediaHub, type MediaProvider } from "./media-hub.ts";

export const MEDIA_QUALITIES = ["draft", "standard", "premium"] as const;
export type MediaQuality = (typeof MEDIA_QUALITIES)[number];
export const MEDIA_NEEDS = ["text", "photo", "cinematic", "talking", "sound", "character"] as const;
export type MediaNeedFlag = (typeof MEDIA_NEEDS)[number];
export interface MediaNeed { quality?: MediaQuality; needs?: MediaNeedFlag[] }
export type RoutedKind = "image" | "video";

export interface MediaRoute {
  provider: MediaProvider;
  endpoint: string;
  label: string;
  /** 1 (rough) to 5 (best available). */
  quality: number;
  can: readonly MediaNeedFlag[];
  /** List price in USD for one image, or for five seconds of video; used when the live price cannot be read. */
  usd: number;
  /** Higgsfield's endpoint for animating a still, when the model has one. */
  fromImage?: string;
}

export const MEDIA_ROUTES: Record<RoutedKind, readonly MediaRoute[]> = {
  image: [
    { provider: "fal", endpoint: "fal-ai/flux/schnell", label: "FLUX.1 schnell", quality: 2, can: [], usd: 0.003 },
    { provider: "fal", endpoint: "fal-ai/flux-2-pro", label: "FLUX.2 Pro", quality: 4, can: ["photo"], usd: 0.03 },
    { provider: "higgsfield", endpoint: "higgsfield-ai/soul/v2/standard", label: "Soul 2", quality: 4, can: ["photo", "character"], usd: 0.09 },
    { provider: "fal", endpoint: "fal-ai/nano-banana-pro", label: "Nano Banana Pro", quality: 5, can: ["text", "photo", "character"], usd: 0.15 },
  ],
  video: [
    { provider: "fal", endpoint: "fal-ai/kling-video/v2.5-turbo/pro/text-to-video", label: "Kling 2.5 Turbo", quality: 3, can: [], usd: 0.35 },
    { provider: "higgsfield", endpoint: "kling-video/v3.0-turbo/text-to-video", label: "Kling 3.0 Turbo", quality: 3, can: [], usd: 0.4, fromImage: "kling-video/v3.0-turbo/image-to-video" },
    { provider: "higgsfield", endpoint: "bytedance/seedance-2.0/text-to-video", label: "Seedance 2.0", quality: 4, can: ["cinematic", "sound"], usd: 0.6 },
    { provider: "fal", endpoint: "fal-ai/kling-video/v3/pro/text-to-video", label: "Kling 3.0 Pro", quality: 5, can: ["cinematic", "sound"], usd: 0.84 },
    { provider: "higgsfield", endpoint: "kling-video/v3.0/pro/text-to-video", label: "Kling 3.0 Pro", quality: 5, can: ["cinematic", "sound"], usd: 0.9, fromImage: "kling-video/v3.0/pro/image-to-video" },
    { provider: "fal", endpoint: "fal-ai/veo3", label: "Veo 3", quality: 5, can: ["talking", "sound", "cinematic"], usd: 2 },
  ],
};

const LEAST_QUALITY: Record<MediaQuality, number> = { draft: 1, standard: 3, premium: 4 };
const NEED_WORDS: Array<[MediaNeedFlag, RegExp]> = [
  ["text", /\b(logo|poster|affiche|flyer|banni[eè]re|banner|menu|infographi\w*|typograph\w*|lettering|texte?|titre|title|slogan|caption|l[ée]gende)\b/i],
  ["photo", /\b(photo\w*|realistic|r[ée]alist\w*|portrait|product shot|packshot|dslr|35mm|studio lighting)\b/i],
  ["cinematic", /\b(cin[ée]mati\w*|cinema|film|movie|commercial|publicit[ée]|trailer|bande[- ]annonce)\b/i],
  ["talking", /\b(ugc|testimonial|t[ée]moignage|talking|speaks?|speaking|dialogue|voice[- ]?over|voix[- ]off|parle\w*|face (?:cam[ée]ra|camera)|to camera|lip ?sync)\b/i],
  ["sound", /\b(sound|son|audio|music|musique|bruit\w*|ambiance sonore)\b/i],
  ["character", /\b(same (?:character|person|face)|m[êe]me (?:personnage|personne|visage)|consistent character|personnage r[ée]current)\b/i],
];
const PREMIUM_WORDS = /\b(premium|best quality|haute qualit[ée]|meilleure qualit[ée]|4k|8k|high[- ]end|haut de gamme)\b/i;
const DRAFT_WORDS = /\b(draft|brouillon|rough|sketch|esquisse|quick|rapide|test)\b/i;

/** What the request needs: the bot's own reading when it gave one, else the words of the prompt. */
export function readNeed(kind: RoutedKind, prompt: string, need: MediaNeed | undefined): { quality: MediaQuality; needs: MediaNeedFlag[] } {
  const needs = need?.needs ? [...new Set(need.needs)] : NEED_WORDS.filter(([, words]) => words.test(prompt)).map(([flag]) => flag);
  const quality = need?.quality ?? (PREMIUM_WORDS.test(prompt) ? "premium" : DRAFT_WORDS.test(prompt) ? "draft" : "standard");
  return { quality, needs: kind === "image" ? needs.filter((flag) => flag !== "sound" && flag !== "talking" && flag !== "cinematic") : needs.filter((flag) => flag !== "text") };
}

export interface PricedRoute extends MediaRoute { price: number; live: boolean }

export interface RankOptions {
  sticky?: string;
  failing?: (route: MediaRoute) => boolean;
  /** People's votes for a model on these needs: among close candidates the better liked goes first; −2 or less goes last. */
  preference?: (route: MediaRoute) => number;
}

export function rankRoutes(routes: readonly PricedRoute[], quality: MediaQuality, needs: readonly MediaNeedFlag[], options: RankOptions = {}): PricedRoute[] {
  const covers = (route: MediaRoute) => needs.filter((flag) => route.can.includes(flag)).length;
  const full = routes.filter((route) => covers(route) === needs.length);
  const best = full.length ? full : routes.filter((route) => covers(route) === Math.max(...routes.map(covers)));
  const atLevel = best.filter((route) => route.quality >= LEAST_QUALITY[quality]);
  const pool = atLevel.length ? atLevel : [...best].sort((a, b) => b.quality - a.quality).slice(0, 1);
  const order = (a: PricedRoute, b: PricedRoute) => quality === "premium" ? b.quality - a.quality || a.price - b.price : a.price - b.price || b.quality - a.quality;
  const liked = (route: MediaRoute) => options.preference?.(route) ?? 0;
  const behind = (route: MediaRoute) => (options.failing?.(route) ? 2 : 0) + (liked(route) <= -2 ? 1 : 0);
  const close = (a: PricedRoute, b: PricedRoute) => quality === "premium" ? a.quality === b.quality : Math.abs(a.price - b.price) <= 0.2 * Math.min(a.price, b.price);
  const ranked = [...pool].sort(order).sort((a, b) => behind(a) - behind(b));
  for (let i = 1; i < ranked.length; i++) {
    for (let j = i; j > 0 && behind(ranked[j - 1]!) === behind(ranked[j]!) && close(ranked[j - 1]!, ranked[j]!) && liked(ranked[j]!) > liked(ranked[j - 1]!); j--) {
      [ranked[j - 1], ranked[j]] = [ranked[j]!, ranked[j - 1]!];
    }
  }
  const sticky = ranked.findIndex((route) => `${route.provider}:${route.endpoint}` === options.sticky);
  if (sticky > 0 && !options.failing?.(ranked[sticky]!)) ranked.unshift(...ranked.splice(sticky, 1));
  return ranked;
}

export interface MediaRequestShape { prompt: string; aspect?: string; seconds?: number; image?: string }

/** The Higgsfield body for one of Auto's routes; other models take what media_model shows. */
export function higgsfieldInput(kind: RoutedKind, route: MediaRoute, request: MediaRequestShape): Record<string, unknown> {
  const aspect = request.aspect ?? (kind === "image" ? "1:1" : "16:9");
  if (kind === "image") return { prompt: request.prompt, aspect_ratio: aspect, resolution: "720p", batch_size: 1 };
  const duration = Math.min(15, Math.max(route.endpoint.startsWith("bytedance/") ? 4 : 3, Math.round(request.seconds ?? 5)));
  return { prompt: request.prompt, duration, aspect_ratio: aspect, ...(request.image ? { image_url: request.image } : {}),
    ...(route.endpoint.startsWith("bytedance/") ? { generate_audio: route.can.includes("sound") } : route.endpoint.includes("/pro/") ? { sound: "on" } : {}) };
}

const PRICE_TTL_MS = 6 * 60 * 60_000;
const FAIL_WINDOW_MS = 60 * 60_000;

export interface MediaRouterDeps {
  hub: Pick<MediaHub, "price">;
  /** Whether a Delio account is connected, so the included providers are reachable. */
  ready: () => boolean;
  feedback?: Pick<MediaFeedback, "score" | "dislikedIn">;
  /** The Delio account's balance in USD; null when it cannot be read. */
  balanceUsd?: () => Promise<number | null>;
  now?: () => number;
}

/** Under this balance, or when the best model would take more than a quarter of it, Auto goes down one quality level. */
export const LOW_BALANCE_USD = 5;
const LOWER: Record<MediaQuality, MediaQuality> = { premium: "standard", standard: "draft", draft: "draft" };

export interface MediaPlan { quality: MediaQuality; needs: MediaNeedFlag[]; routes: PricedRoute[]; lowBalance?: boolean }

export function createMediaRouter(deps: MediaRouterDeps) {
  const now = deps.now ?? Date.now;
  const prices = new Map<string, { at: number; usd: number | null }>();
  const failures = new Map<string, number[]>();
  const last = new Map<string, string>();
  const id = (route: MediaRoute) => `${route.provider}:${route.endpoint}`;

  async function priceOf(kind: RoutedKind, route: MediaRoute, request: MediaRequestShape): Promise<{ usd: number; live: boolean } | null> {
    const seconds = kind === "video" ? Math.round(request.seconds ?? 5) : 1;
    const key = `${id(route)}|${seconds}|${request.aspect ?? ""}`;
    let hit = prices.get(key);
    if (!hit || now() - hit.at > PRICE_TTL_MS) {
      const usd = await deps.hub.price(route.provider, route.endpoint, route.provider === "higgsfield" ? higgsfieldInput(kind, route, request) : {})
        .then((body) => route.provider === "higgsfield" ? (typeof body.usd === "number" ? body.usd : null) : falUsd(body, seconds))
        .catch((error: unknown) => error instanceof MediaHubError && error.status === 503 ? Number.NaN : null);
      hit = { at: now(), usd };
      if (prices.size > 500) prices.clear();
      prices.set(key, hit);
    }
    if (Number.isNaN(hit.usd)) return null;
    if (hit.usd === null) return route.provider === "higgsfield" ? null : { usd: route.usd * (kind === "video" ? seconds / 5 : 1), live: false };
    return { usd: hit.usd, live: true };
  }

  return {
    ready: deps.ready,
    /** Auto's models of this kind with a price for a plain request (a 1:1 image, five seconds of 16:9 video). */
    async catalog(kind: RoutedKind): Promise<PricedRoute[]> {
      const request = { prompt: "price", ...(kind === "video" ? { seconds: 5 } : {}) };
      return (await Promise.all(MEDIA_ROUTES[kind].map(async (route) => {
        const price = await priceOf(kind, route, request);
        return price ? { ...route, price: price.usd, live: price.live } : null;
      }))).filter((route): route is PricedRoute => route !== null);
    },
    async plan(kind: RoutedKind, request: MediaRequestShape, need: MediaNeed | undefined, conversation: string, fromImage = false, ownHiggsfield = false): Promise<MediaPlan> {
      const { quality: asked, needs } = readNeed(kind, request.prompt, need);
      const candidates = MEDIA_ROUTES[kind].filter((route) => (!fromImage || route.provider === "fal" || route.fromImage) && !(ownHiggsfield && route.provider === "higgsfield"));
      const priced = (await Promise.all(candidates.map(async (route) => {
        const price = await priceOf(kind, route, request);
        return price ? { ...route, price: price.usd, live: price.live } : null;
      }))).filter((route): route is PricedRoute => route !== null);
      const disliked = deps.feedback?.dislikedIn(conversation, kind) ?? new Set<string>();
      const failing = (route: MediaRoute) => disliked.has(id(route)) || (failures.get(id(route)) ?? []).filter((at) => now() - at < FAIL_WINDOW_MS).length >= 2;
      const options: RankOptions = { sticky: last.get(`${conversation}|${kind}`), failing, ...(deps.feedback ? { preference: (route: MediaRoute) => deps.feedback!.score(route.provider, route.endpoint, needs) } : {}) };
      let quality = asked, routes = rankRoutes(priced, quality, needs, options);
      const balance = deps.balanceUsd ? await deps.balanceUsd().catch(() => null) : null;
      const lowBalance = balance !== null && quality !== "draft" && (balance < LOW_BALANCE_USD || (routes[0]?.price ?? 0) > balance / 4);
      if (lowBalance) { quality = LOWER[quality]; routes = rankRoutes(priced, quality, needs, options); }
      return { quality, needs, routes, ...(lowBalance ? { lowBalance } : {}) };
    },
    succeeded(kind: RoutedKind, route: MediaRoute, conversation: string) {
      last.set(`${conversation}|${kind}`, id(route));
      if (last.size > 2000) last.delete(last.keys().next().value!);
      failures.delete(id(route));
    },
    failed(route: MediaRoute) {
      failures.set(id(route), [...(failures.get(id(route)) ?? []).filter((at) => now() - at < FAIL_WINDOW_MS), now()]);
    },
  };
}

export type MediaRouter = ReturnType<typeof createMediaRouter>;

function falUsd(body: Record<string, unknown>, seconds: number): number | null {
  if (typeof body.unit_price !== "number" || typeof body.unit !== "string") return null;
  const unit = body.unit.toLowerCase();
  if (/second/.test(unit)) return body.unit_price * seconds;
  return /image|video|megapixel|request|generation|unit/.test(unit) ? body.unit_price : null;
}

/** Tries the plan's routes in order; after a credit or price refusal only cheaper ones. Throws the last failure. */
export async function runPlan<T>(router: MediaRouter, kind: RoutedKind, plan: MediaPlan, conversation: string, attempt: (route: PricedRoute) => Promise<T>, signal?: AbortSignal, keep = true): Promise<{ result: T; route: PricedRoute; skipped: string[] }> {
  const skipped: string[] = [];
  let ceiling = Number.POSITIVE_INFINITY;
  let last: unknown = new MediaHubError("No included model can make this right now.", 503, "no_route");
  for (const route of plan.routes) {
    if (route.price >= ceiling) continue;
    try {
      const result = await attempt(route);
      if (keep) router.succeeded(kind, route, conversation);
      return { result, route, skipped };
    } catch (error) {
      last = error;
      const next = tryNextAfter(error, signal);
      if (next === "stop") throw error;
      if (next === "cheaper") ceiling = Math.min(ceiling, route.price);
      else router.failed(route);
      skipped.push(`${route.label} ${next === "cheaper" ? "cost more than allowed" : "failed"}`);
    }
  }
  throw last;
}

/** One line telling the person what Auto chose and why. */
export function routeNote(plan: Pick<MediaPlan, "quality" | "needs" | "lowBalance">, route: PricedRoute, skipped: string[]): string {
  const why = plan.quality === "premium" ? "the best model" : "the cheapest model";
  const fit = plan.needs.length ? ` for ${plan.needs.join(", ")}` : "";
  const price = `${route.live ? "" : "about "}$${Math.round(route.price * 1000) / 1000}`;
  return `Auto chose ${route.label} on ${route.provider === "fal" ? "fal.ai" : "Higgsfield"}, ${why}${fit} at ${plan.quality} quality (${price})${skipped.length ? `, after ${skipped.join("; ")}` : ""}.${plan.lowBalance ? " The Delio balance is low, so Auto went down one quality level." : ""} Name another model to change it.`;
}

/** Whether to try the next route after this failure: not when the person must act (credits, a price to agree to) or left. */
export function tryNextAfter(error: unknown, signal?: AbortSignal): "next" | "cheaper" | "stop" {
  if (signal?.aborted) return "stop";
  if (error instanceof MediaHubError) {
    if (error.code === "out_of_credits") return "cheaper";
    if (error.code === "needs_confirmation") return "cheaper";
    if (error.code === "still_running") return "stop";
  }
  const status = (error as { status?: unknown } | null)?.status;
  if (status === 402) return "cheaper";
  return status === 400 || status === 403 && !(error instanceof MediaHubError) ? "stop" : "next";
}
