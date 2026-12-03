import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { createMediaFeedback } from "./media-feedback.ts";
import { MediaHubError, type MediaHub } from "./media-hub.ts";
import { createMediaRouter, MEDIA_ROUTES, rankRoutes, type PricedRoute } from "./media-router.ts";
import { botMediaPatch } from "./routes/bot-patch.ts";
import { makeRouted } from "./routes/routed-media.ts";

const priced = (kind: "image" | "video") => MEDIA_ROUTES[kind].map((route) => ({ ...route, price: route.usd, live: true }));
const ids = (routes: PricedRoute[]) => routes.map((route) => `${route.provider}:${route.endpoint}`);
const flatHub = (usd: number | Record<string, number>) => ({
  price: async (provider: string, endpoint: string) => {
    const value = typeof usd === "number" ? usd : usd[`${provider}:${endpoint}`] ?? usd[provider];
    if (value === undefined) throw new MediaHubError("unpriced", 422, "unpriced");
    return provider === "fal" ? { unit_price: value, unit: "videos" } : { usd: value };
  },
}) as unknown as Pick<MediaHub, "price">;

describe("what people think of the media Auto made", () => {
  it("counts a 👍 or 👎 once per person, changes with the vote, and keeps it on disk", () => {
    const file = join(mkdtempSync(join(tmpdir(), "odb-media-votes-")), "votes.json");
    const told: number[] = [];
    const votes = createMediaFeedback({ file, told: (vote) => told.push(vote.vote) });
    const picture = Buffer.from("a picture");
    votes.remember(picture, { provider: "fal", endpoint: "fal-ai/flux-2-pro", kind: "image", needs: ["photo"], conversation: "t1" });
    votes.react([picture], "ana", "👍");
    votes.react([picture], "ana", "👍");
    votes.react([picture], "ben", "👍");
    expect(votes.score("fal", "fal-ai/flux-2-pro", ["photo"])).toBe(2);
    votes.react([picture], "ana", "👎");
    expect(votes.score("fal", "fal-ai/flux-2-pro", ["photo"])).toBe(0);
    expect(votes.dislikedIn("t1", "image").has("fal:fal-ai/flux-2-pro")).toBe(true);
    votes.react([picture], "ana", null);
    expect(votes.score("fal", "fal-ai/flux-2-pro", ["photo"])).toBe(1);
    votes.react([Buffer.from("something else")], "ana", "👎");
    expect(told).toEqual([1, 1, -1, 0]);
    expect(createMediaFeedback({ file }).score("fal", "fal-ai/flux-2-pro", ["photo"])).toBe(1);
    expect(readFileSync(file, "utf8")).not.toContain("a picture");
  });

  it("puts the better liked model first among close prices, and a disliked one last", () => {
    const photo = priced("image");
    const plain = ids(rankRoutes(photo, "standard", ["photo"]));
    expect(plain[0]).toBe("fal:fal-ai/flux-2-pro");
    const liked = rankRoutes(photo.map((route) => route.endpoint === "higgsfield-ai/soul/v2/standard" ? { ...route, price: 0.034 } : route), "standard", ["photo"],
      { preference: (route) => route.endpoint === "higgsfield-ai/soul/v2/standard" ? 3 : 0 });
    expect(ids(liked)[0]).toBe("higgsfield:higgsfield-ai/soul/v2/standard");
    const farApart = rankRoutes(photo, "standard", ["photo"], { preference: (route) => route.endpoint === "higgsfield-ai/soul/v2/standard" ? 3 : 0 });
    expect(ids(farApart)[0]).toBe("fal:fal-ai/flux-2-pro");
    const disliked = rankRoutes(photo, "standard", ["photo"], { preference: (route) => route.endpoint === "fal-ai/flux-2-pro" ? -2 : 0 });
    expect(ids(disliked).at(-1)).toBe("fal:fal-ai/flux-2-pro");
  });

  it("goes down one quality level when the balance is low, and leaves the included Higgsfield out for the person's own account", async () => {
    const rich = createMediaRouter({ hub: flatHub(0.5), ready: () => true, balanceUsd: async () => 100 });
    expect((await rich.plan("video", { prompt: "x" }, { quality: "premium", needs: ["cinematic"] }, "t")).quality).toBe("premium");
    const poor = createMediaRouter({ hub: flatHub(0.5), ready: () => true, balanceUsd: async () => 3 });
    const plan = await poor.plan("video", { prompt: "x" }, { quality: "premium", needs: ["cinematic"] }, "t");
    expect(plan).toMatchObject({ quality: "standard", lowBalance: true });
    const own = await rich.plan("video", { prompt: "x" }, { quality: "standard" }, "t", false, true);
    expect(own.routes.every((route) => route.provider === "fal")).toBe(true);
  });

  it("makes a cheap draft before a costly video, and the final one once the person agreed", async () => {
    const hub = flatHub({ "fal:fal-ai/kling-video/v2.5-turbo/pro/text-to-video": 0.3, fal: 1.6, higgsfield: 2 });
    const router = createMediaRouter({ hub, ready: () => true });
    const made: string[] = [];
    const deps = { router, conversation: "t", hub: {} as never };
    const fal = async (endpoint: string, seconds?: number) => { made.push(`${endpoint}@${seconds}`); return { bytes: Buffer.from(endpoint), mime: "video/mp4", model: endpoint }; };
    const draft = await makeRouted("video", deps, { prompt: "a cinematic ad", seconds: 10 }, { quality: "premium", needs: ["cinematic"] }, { endpoint: null, fal });
    expect(made).toEqual(["fal-ai/kling-video/v2.5-turbo/pro/text-to-video@5"]);
    expect(draft.seconds).toBe(5);
    expect(draft.note).toContain("confirmed: true");
    const final = await makeRouted("video", deps, { prompt: "a cinematic ad", seconds: 10 }, { quality: "premium", needs: ["cinematic"] }, { endpoint: null, fal, confirmed: true });
    expect(made[1]).toBe("fal-ai/kling-video/v3/pro/text-to-video@10");
    expect(final.note).toContain("Auto chose Kling 3.0 Pro");
  });

  it("keeps a Higgsfield model and the bot's own Higgsfield choice in its media settings", () => {
    expect(botMediaPatch({ image: "higgsfield:higgsfield-ai/soul/v2/standard", higgsfield: "own" })).toEqual({ value: { image: "higgsfield:higgsfield-ai/soul/v2/standard", higgsfield: "own" } });
    expect(botMediaPatch({ music: "higgsfield:any/model" })).toBeNull();
    expect(botMediaPatch({ higgsfield: "someone-else" })).toBeNull();
  });
});
