import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { createImageDailyCap } from "./image-daily-cap.ts";
import type { GeneratedImage } from "./image-generation.ts";
import { MediaHubError, type MediaHub } from "./media-hub.ts";
import { createMediaRouter, MEDIA_ROUTES, rankRoutes, readNeed, runPlan, type PricedRoute } from "./media-router.ts";
import { generateImageForTurn } from "./routes/image-tools.ts";

const priced = (kind: "image" | "video") => MEDIA_ROUTES[kind].map((route) => ({ ...route, price: route.usd, live: true }));
const ids = (routes: PricedRoute[]) => routes.map((route) => `${route.provider}:${route.endpoint}`);

function hub(prices: Record<string, number | "off">) {
  return {
    price: async (provider: string, endpoint: string) => {
      const price = prices[`${provider}:${endpoint}`] ?? prices[provider];
      if (price === "off") throw new MediaHubError("off", 503, "provider_off");
      if (price === undefined) throw new MediaHubError("unpriced", 422, "unpriced");
      return provider === "fal" ? { unit_price: price, unit: "images" } : { usd: price };
    },
  } as unknown as Pick<MediaHub, "price">;
}

describe("Auto across the included providers", () => {
  it("reads the need from the bot, else from the prompt", () => {
    expect(readNeed("image", "a poster with the title SUMMER", undefined)).toEqual({ quality: "standard", needs: ["text"] });
    expect(readNeed("video", "a cinematic trailer in 4k", undefined)).toEqual({ quality: "premium", needs: ["cinematic"] });
    expect(readNeed("video", "anything", { quality: "draft", needs: ["talking", "talking"] })).toEqual({ quality: "draft", needs: ["talking"] });
  });

  it("puts the cheapest model that covers the need first, the best for premium, and only fitting ones", () => {
    expect(ids(rankRoutes(priced("image"), "draft", []))[0]).toBe("fal:fal-ai/flux/schnell");
    expect(ids(rankRoutes(priced("image"), "standard", ["photo"]))).toEqual(["fal:fal-ai/flux-2-pro", "higgsfield:higgsfield-ai/soul/v2/standard", "fal:fal-ai/nano-banana-pro"]);
    expect(ids(rankRoutes(priced("image"), "standard", ["text"]))).toEqual(["fal:fal-ai/nano-banana-pro"]);
    expect(ids(rankRoutes(priced("video"), "standard", ["talking"]))).toEqual(["fal:fal-ai/veo3"]);
    expect(ids(rankRoutes(priced("video"), "premium", ["cinematic"]))[0]).toBe("fal:fal-ai/kling-video/v3/pro/text-to-video");
    expect(ids(rankRoutes(priced("video"), "standard", ["sound"]))[0]).toBe("higgsfield:bytedance/seedance-2.0/text-to-video");
  });

  it("keeps this conversation's model first and moves a model that keeps failing to the end", () => {
    const sticky = rankRoutes(priced("image"), "standard", ["photo"], { sticky: "higgsfield:higgsfield-ai/soul/v2/standard" });
    expect(ids(sticky)[0]).toBe("higgsfield:higgsfield-ai/soul/v2/standard");
    const failing = rankRoutes(priced("image"), "standard", ["photo"], { failing: (route) => route.endpoint === "fal-ai/flux-2-pro" });
    expect(ids(failing).at(-1)).toBe("fal:fal-ai/flux-2-pro");
  });

  it("prices every model live, leaves out a provider that is off, and falls back to cheaper models after a refusal", async () => {
    const router = createMediaRouter({ hub: hub({ fal: 0.05, higgsfield: "off" }), ready: () => true });
    const plan = await router.plan("image", { prompt: "a portrait photo" }, undefined, "thread-1");
    expect(plan.routes.every((route) => route.provider === "fal" && route.live && route.price === 0.05)).toBe(true);

    const video = createMediaRouter({ hub: hub({ "fal:fal-ai/kling-video/v3/pro/text-to-video": 0.5, "fal:fal-ai/veo3": 0.9, fal: 0.1,
      "higgsfield:kling-video/v3.0/pro/text-to-video": 0.6, "higgsfield:bytedance/seedance-2.0/text-to-video": 0.3, higgsfield: 0.2 }), ready: () => true });
    const need = { quality: "premium" as const, needs: ["cinematic" as const] };
    const premium = await video.plan("video", { prompt: "x", seconds: 5 }, need, "thread-2");
    const tried: string[] = [];
    const done = await runPlan(video, "video", premium, "thread-2", async (route) => {
      tried.push(route.endpoint);
      if (route.provider === "fal") throw Object.assign(new Error("busy"), { status: 503 });
      if (route.endpoint.startsWith("kling")) throw new MediaHubError("costly", 409, "needs_confirmation", { usd: 0.6 });
      return route.endpoint;
    });
    expect(tried).toEqual(["fal-ai/kling-video/v3/pro/text-to-video", "kling-video/v3.0/pro/text-to-video", "bytedance/seedance-2.0/text-to-video"]);
    expect(done.skipped).toEqual(["Kling 3.0 Pro failed", "Kling 3.0 Pro cost more than allowed"]);
    expect((await video.plan("video", { prompt: "x", seconds: 5 }, need, "thread-2")).routes[0]!.endpoint).toBe(done.result);
  });

  it("makes an Auto image on Higgsfield through the Delio account and says what it chose", async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    const runs: Array<{ endpoint: string; input: Record<string, unknown> }> = [];
    const mediaHub = {
      ...hub({ "fal:fal-ai/flux-2-pro": "off", "fal:fal-ai/nano-banana-pro": 0.15, higgsfield: 0.06 }),
      run: async (_provider: string, endpoint: string, input: Record<string, unknown>) => {
        runs.push({ endpoint, input });
        return { provider: "higgsfield", endpoint, requestId: "req-1", credits: 30, output: {}, outputs: [{ url: "https://cdn.test/a.png", kind: "image", name: "a.png" }] };
      },
      download: async () => ({ bytes: png, mime: "image/png" }),
      upload: async () => "https://cdn.test/in.png",
    } as unknown as MediaHub;
    const attached: GeneratedImage[] = [];
    const made: Array<{ provider: string; model: string }> = [];
    const result = await generateImageForTurn({ prompt: "a studio portrait photo", aspect: "9:16" }, {
      cfg: { fal: { key: "odb_device_token", url: "https://compte.test/api/gateway/acme/fal" } },
      personTurn: true, daily: createImageDailyCap(mkdtempSync(join(tmpdir(), "odb-router-"))), inFlight: new Map(),
      turn: { key: "thread:turn", parked: () => attached.length, attach: (image) => { attached.push(image); return true; } },
      made: (image) => made.push(image),
      routed: { hub: mediaHub, router: createMediaRouter({ hub: mediaHub, ready: () => true }), conversation: "thread" },
    });
    expect(result.status).toBe(201);
    expect(String((result.body as { text: string }).text)).toContain("Auto chose Soul 2 on Higgsfield, the cheapest model for photo at standard quality ($0.06)");
    expect(runs).toEqual([{ endpoint: "higgsfield-ai/soul/v2/standard", input: { prompt: "a studio portrait photo", aspect_ratio: "9:16", resolution: "720p", batch_size: 1 } }]);
    expect(attached).toEqual([{ bytes: png, mime: "image/png" }]);
    expect(made).toEqual([{ provider: "higgsfield", model: "higgsfield-ai/soul/v2/standard" }]);
  });
});
