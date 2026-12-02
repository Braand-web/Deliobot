import { describe, expect, it } from "vitest";

import { createMediaHub, MediaHubError, mediaOutputs } from "./media-hub.ts";

const CONNECTION = { portal: "https://compte.test", workspace: "acme", token: `odb_device_${"a".repeat(43)}`, gateway: "https://compte.test/api/gateway/acme" };

function gateway(script: Record<string, Array<{ status?: number; body: unknown }>>) {
  const calls: Array<{ method: string; url: string; body: string; headers: Headers }> = [];
  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    calls.push({ method: init?.method ?? "GET", url, body: typeof init?.body === "string" ? init.body : "", headers: new Headers(init?.headers) });
    const key = Object.keys(script).find((prefix) => url.includes(prefix));
    const next = key ? script[key]!.shift() : undefined;
    if (!next) return new Response(new Uint8Array([1, 2, 3]), { headers: { "content-type": "video/mp4" } });
    return Response.json(next.body, { status: next.status ?? 200 });
  }) as typeof fetch;
  return { calls, fetchImpl };
}

describe("the included media client", () => {
  it("finds every output in an answer, whatever its shape", () => {
    expect(mediaOutputs({ images: [{ url: "https://cdn.test/a.png" }], video: { url: "https://cdn.test/b.mp4" }, audios: [{ url: "https://cdn.test/c.wav" }],
      zip: "https://cdn.test/d.zip", status_url: "https://compte.test/x", note: "https://example.test/page" }).map((output) => [output.kind, output.name]))
      .toEqual([["image", "a.png"], ["video", "b.mp4"], ["audio", "c.wav"], ["file", "d.zip"]]);
  });

  it("runs a Higgsfield model through the gateway, follows it, and reads its outputs and price", async () => {
    const upstream = gateway({
      "/media/higgsfield/run/": [{ body: { request_id: "req-123456", status: "queued", credits: 47 } }],
      "/media/higgsfield/jobs/": [{ body: { status: "in_progress" } }, { body: { status: "completed", video: { url: "https://cdn.test/out.mp4" }, credits: 47 } }],
    });
    const hub = createMediaHub({ connection: () => CONNECTION, fetchImpl: upstream.fetchImpl, sleep: async () => {} });
    const result = await hub.run("higgsfield", "kling-video/v3.0/pro/text-to-video", { prompt: "x", sound: "on" }, { idempotencyKey: "k1" });
    expect(result).toMatchObject({ requestId: "req-123456", credits: 47, outputs: [{ kind: "video", name: "out.mp4" }] });
    const run = upstream.calls[0]!;
    expect(run.url).toBe("https://compte.test/api/gateway/acme/media/higgsfield/run/kling-video/v3.0/pro/text-to-video");
    expect(JSON.parse(run.body)).toEqual({ prompt: "x", sound: "on" });
    expect(run.headers.get("idempotency-key")).toBe("k1");
    expect(run.headers.get("authorization")).toBe(`Bearer ${CONNECTION.token}`);
    expect((await hub.download(result.outputs[0]!)).mime).toBe("video/mp4");
  });

  it("says why it stops: confirmation, a long job, a refusal, no account, a private address", async () => {
    const confirm = gateway({ "/media/higgsfield/run/": [{ status: 409, body: { code: "needs_confirmation", usd: 2.5, credits: 1250 } }] });
    const hub = createMediaHub({ connection: () => CONNECTION, fetchImpl: confirm.fetchImpl, sleep: async () => {} });
    await expect(hub.run("higgsfield", "a/b", {})).rejects.toMatchObject({ code: "needs_confirmation", body: { usd: 2.5 } });
    let clock = 0;
    const slow = gateway({ "/media/higgsfield/run/": [{ body: { request_id: "req-654321" } }], "/media/higgsfield/jobs/": Array.from({ length: 5 }, () => ({ body: { status: "in_progress" } })) });
    const later = createMediaHub({ connection: () => CONNECTION, fetchImpl: slow.fetchImpl, sleep: async () => { clock += 60_000; }, now: () => clock });
    await expect(later.run("higgsfield", "a/b", {}, { deadlineMs: 120_000 })).rejects.toMatchObject({ code: "still_running", body: { request_id: "req-654321" } });
    const unsafe = gateway({ "/media/higgsfield/run/": [{ body: { request_id: "req-777777" } }], "/media/higgsfield/jobs/": [{ body: { status: "nsfw" } }] });
    await expect(createMediaHub({ connection: () => CONNECTION, fetchImpl: unsafe.fetchImpl, sleep: async () => {} }).run("higgsfield", "a/b", {})).rejects.toMatchObject({ code: "nsfw" });
    await expect(createMediaHub({ connection: () => null }).models("fal")).rejects.toBeInstanceOf(MediaHubError);
    await expect(hub.download({ url: "https://127.0.0.1/x.png", kind: "image", name: "x.png" })).rejects.toThrow("public https");
  });

  it("runs any fal.ai model through its queue route and reads the result", async () => {
    const upstream = gateway({
      "/fal/fal-ai/some-new-model": [{ body: { request_id: "fal-1", status_url: `${CONNECTION.gateway}/fal/fal-ai/some-new-model/requests/fal-1/status`, response_url: `${CONNECTION.gateway}/fal/fal-ai/some-new-model/requests/fal-1` } }],
      "/requests/fal-1/status": [{ body: { status: "IN_QUEUE" } }, { body: { status: "COMPLETED" } }],
      "/requests/fal-1": [{ body: { audio: { url: "https://cdn.test/song.mp3" } } }],
    });
    const hub = createMediaHub({ connection: () => CONNECTION, fetchImpl: upstream.fetchImpl, sleep: async () => {} });
    const result = await hub.run("fal", "fal-ai/some-new-model", { prompt: "a song" });
    expect(result.outputs).toEqual([{ url: "https://cdn.test/song.mp3", kind: "audio", name: "song.mp3" }]);
    expect(await hub.upload("fal", Buffer.from("png"), "image/png")).toBe("data:image/png;base64,cG5n");
  });
});
