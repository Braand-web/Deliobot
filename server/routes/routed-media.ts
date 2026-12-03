// generate_image and generate_video through Auto across the included providers, or straight to a model named
// higgsfield:<endpoint>: each route runs on its provider, the first that delivers is kept, and the reply says which.
import { createHash } from "node:crypto";
import { z } from "zod";

import type { RouteHandler } from "./table.ts";
import { PASS } from "./table.ts";

import { higgsfieldReady } from "../higgsfield-mcp.ts";
import type { BotMedia } from "../media-choice.ts";
import type { MediaFeedback } from "../media-feedback.ts";
import { MediaHubError, type MediaHub } from "../media-hub.ts";
import {
  MEDIA_NEEDS, MEDIA_QUALITIES, higgsfieldInput, routeNote, runPlan,
  type MediaNeed, type MediaNeedFlag, type MediaPlan, type MediaRequestShape, type MediaRouter, type PricedRoute, type RoutedKind,
} from "../media-router.ts";

export const HIGGSFIELD_PREFIX = "higgsfield:";
const isNeed = (flag: string): flag is MediaNeedFlag => (MEDIA_NEEDS as readonly string[]).includes(flag);
export const needSchema = z.object({
  quality: z.enum(MEDIA_QUALITIES).optional(),
  needs: z.array(z.string().max(20)).max(12).transform((flags) => flags.map((flag) => flag.trim().toLowerCase()).filter(isNeed)).optional(),
}).optional();

export interface RoutedMediaDeps {
  router: MediaRouter;
  hub: Pick<MediaHub, "run" | "download" | "upload">;
  /** The conversation Auto keeps one model for. */
  conversation: string;
  feedback?: Pick<MediaFeedback, "remember">;
  /** The bot uses the person's own Higgsfield account (its connector), so Auto leaves the included Higgsfield out. */
  ownHiggsfield?: boolean;
}

/** A video Auto would make for more than this runs as a cheap draft first, until the person agrees to the price. */
export const DRAFT_FIRST_USD = 1;
const usd = (value: number) => `$${Math.round(value * 100) / 100}`;

export interface RoutedOutput { bytes: Buffer; mime: string; model: string }

/** Whether the bot's Higgsfield is the person's own connector account: its own choice, else whenever that connector is set up. */
export function usesOwnHiggsfield(media: BotMedia | undefined): boolean {
  return media?.higgsfield ? media.higgsfield === "own" : higgsfieldReady();
}

export const OWN_HIGGSFIELD_REFUSAL = "This bot uses the person's own Higgsfield account: run that model with the Higgsfield connector's tools, or ask the person to switch the bot's Higgsfield to included in its Media settings.";

/** Whether this request goes through Auto's routes: a named Higgsfield model, or Auto with the included providers. */
export function routedEndpoint(asked: string | undefined): string | null {
  const name = asked?.trim() ?? "";
  return name.toLowerCase().startsWith(HIGGSFIELD_PREFIX) ? name.slice(HIGGSFIELD_PREFIX.length).trim() : null;
}

export async function makeRouted(
  kind: RoutedKind,
  deps: RoutedMediaDeps,
  request: MediaRequestShape & { imageFile?: { bytes: Buffer; mime: string } },
  need: MediaNeed | undefined,
  options: { endpoint: string | null; fal: (endpoint: string, seconds?: number) => Promise<RoutedOutput>; signal?: AbortSignal; confirmed?: boolean },
): Promise<{ output: RoutedOutput; note: string; seconds?: number }> {
  const plan: MediaPlan = options.endpoint
    ? { quality: need?.quality ?? "standard", needs: [], routes: [{ provider: "higgsfield", endpoint: options.endpoint, label: options.endpoint, quality: 3, can: [], usd: 0, price: 0, live: false }] }
    : await deps.router.plan(kind, { prompt: request.prompt, ...(request.aspect ? { aspect: request.aspect } : {}), ...(request.seconds ? { seconds: request.seconds } : {}) }, need, deps.conversation, Boolean(request.imageFile), deps.ownHiggsfield === true);
  if (!plan.routes.length) throw new MediaHubError("No included model can make this right now. Try again shortly.", 503, "no_route");
  const best = plan.routes[0]!;
  if (kind === "video" && !options.endpoint && !options.confirmed && plan.quality !== "draft" && best.price > DRAFT_FIRST_USD) {
    const seconds = Math.min(request.seconds ?? 5, 5);
    const draftPlan = await deps.router.plan(kind, { prompt: request.prompt, seconds, ...(request.aspect ? { aspect: request.aspect } : {}) }, { quality: "draft", needs: [] }, deps.conversation, Boolean(request.imageFile), deps.ownHiggsfield === true);
    const cheaper = { ...draftPlan, routes: draftPlan.routes.filter((route) => route.price < best.price) };
    if (cheaper.routes.length) {
      const draft = await made(kind, deps, cheaper, { ...request, seconds }, options, false);
      return { output: draft.output, seconds, note: `This is a cheap ${seconds}-second draft with ${draft.route.label} (${usd(draft.route.price)}). The final video with ${best.label} costs about ${usd(best.price)}: show the draft, tell the person the price, and only after they agree call generate_video again with confirmed: true.` };
    }
  }
  const { output, route, skipped } = await made(kind, deps, plan, request, options, true);
  const note = options.endpoint ? `Made with ${options.endpoint} on Higgsfield.` : routeNote(plan, route, skipped);
  return { output, note, ...(request.seconds ? { seconds: request.seconds } : {}) };
}

async function made(kind: RoutedKind, deps: RoutedMediaDeps, plan: MediaPlan, request: MediaRequestShape & { imageFile?: { bytes: Buffer; mime: string } },
  options: { fal: (endpoint: string, seconds?: number) => Promise<RoutedOutput>; signal?: AbortSignal }, keep: boolean): Promise<{ output: RoutedOutput; route: PricedRoute; skipped: string[] }> {
  const { result, route, skipped } = await runPlan(deps.router, kind, plan, deps.conversation, async (candidate) => {
    if (candidate.provider === "fal") return options.fal(candidate.endpoint, request.seconds);
    return higgsfield(kind, deps, candidate, request, plan.quality, options.signal);
  }, options.signal, keep);
  deps.feedback?.remember(result.bytes, { provider: route.provider, endpoint: route.endpoint, kind, needs: plan.needs, conversation: deps.conversation });
  return { output: result, route, skipped };
}

async function higgsfield(kind: RoutedKind, deps: RoutedMediaDeps, route: PricedRoute, request: MediaRequestShape & { imageFile?: { bytes: Buffer; mime: string } }, quality: string, signal?: AbortSignal): Promise<RoutedOutput> {
  const image = request.imageFile ? await deps.hub.upload("higgsfield", request.imageFile.bytes, request.imageFile.mime, signal) : undefined;
  const endpoint = image && route.fromImage ? route.fromImage : route.endpoint;
  const input = { ...higgsfieldInput(kind, route, { ...request, ...(image ? { image } : {}) }), ...(kind === "image" && quality === "premium" ? { resolution: "1080p" } : {}) };
  const idempotencyKey = createHash("sha256").update(`${deps.conversation}|${endpoint}|${JSON.stringify(input)}|${Math.floor(Date.now() / 600_000)}`).digest("hex").slice(0, 40);
  const result = await deps.hub.run("higgsfield", endpoint, input, { idempotencyKey, ...(signal ? { signal } : {}) });
  const output = result.outputs.find((item) => item.kind === kind) ?? result.outputs[0];
  if (!output) throw new MediaHubError(`Higgsfield returned no ${kind}.`, 502, "no_output");
  const file = await deps.hub.download(output, signal);
  if (!file.mime.startsWith(`${kind}/`)) throw new MediaHubError(`Higgsfield returned a ${file.mime} file, not a ${kind}.`, 502, "no_output");
  return { bytes: file.bytes, mime: file.mime, model: `${HIGGSFIELD_PREFIX}${endpoint}` };
}

/** GET /api/media/included: the models Auto chooses from, with their price, and whether a Higgsfield connector is set up. */
export function createIncludedMediaRoutes(deps: { router: MediaRouter }): RouteHandler {
  return async ({ res, path, method, json }) => {
    if (path !== "/api/media/included" || method !== "GET") return PASS;
    res.setHeader("cache-control", "no-store");
    if (!deps.router.ready()) return json(res, 200, { ready: false, connector: higgsfieldReady(), models: { image: [], video: [] } });
    const list = async (kind: RoutedKind) => (await deps.router.catalog(kind)).map((route) => ({
      id: route.provider === "higgsfield" ? `${HIGGSFIELD_PREFIX}${route.endpoint}` : route.endpoint, provider: route.provider, name: route.label, usd: Math.round(route.price * 1000) / 1000,
    }));
    return json(res, 200, { ready: true, connector: higgsfieldReady(), models: { image: await list("image"), video: await list("video") } });
  };
}
