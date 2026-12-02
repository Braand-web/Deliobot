// generate_image and generate_video through Auto across the included providers, or straight to a model named
// higgsfield:<endpoint>: each route runs on its provider, the first that delivers is kept, and the reply says which.
import { createHash } from "node:crypto";
import { z } from "zod";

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
}

export interface RoutedOutput { bytes: Buffer; mime: string; model: string }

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
  options: { endpoint: string | null; fal: (endpoint: string) => Promise<RoutedOutput>; signal?: AbortSignal },
): Promise<{ output: RoutedOutput; note: string }> {
  const plan: MediaPlan = options.endpoint
    ? { quality: need?.quality ?? "standard", needs: [], routes: [{ provider: "higgsfield", endpoint: options.endpoint, label: options.endpoint, quality: 3, can: [], usd: 0, price: 0, live: false }] }
    : await deps.router.plan(kind, { prompt: request.prompt, ...(request.aspect ? { aspect: request.aspect } : {}), ...(request.seconds ? { seconds: request.seconds } : {}) }, need, deps.conversation, Boolean(request.imageFile));
  if (!plan.routes.length) throw new MediaHubError("No included model can make this right now. Try again shortly.", 503, "no_route");
  const { result, route, skipped } = await runPlan(deps.router, kind, plan, deps.conversation, async (candidate) => {
    if (candidate.provider === "fal") return options.fal(candidate.endpoint);
    return higgsfield(kind, deps, candidate, request, plan.quality, options.signal);
  }, options.signal);
  const note = options.endpoint ? `Made with ${options.endpoint} on Higgsfield.` : routeNote(plan, route, skipped);
  return { output: result, note };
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
