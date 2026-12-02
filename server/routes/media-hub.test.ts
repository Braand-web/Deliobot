import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import type { ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { MediaHubError, type MediaHub, type MediaRunResult } from "../media-hub.ts";
import { createMediaHubRoutes } from "./media-hub.ts";

const dirs: string[] = [];
afterEach(() => { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); });

function setup(run: () => Promise<MediaRunResult>) {
  const folder = mkdtempSync(join(tmpdir(), "odb-media-hub-"));
  dirs.push(folder);
  const attached: Array<{ kind: string; name: string }> = [];
  const hub = {
    run, status: run, models: async () => ({ models: [{ endpoint: "kling-video/v3.0/pro/text-to-video", kind: "video", title: "Kling 3.0 — Pro" }], total: 1 }),
    model: async () => ({ schema: "| prompt | string |" }), price: async () => ({ usd: 0.4 }), cancel: async () => ({}), upload: async () => "https://cdn.test/in.png",
    download: async (output: { url: string }) => ({ bytes: Buffer.from(output.url), mime: output.url.endsWith(".mp4") ? "video/mp4" : output.url.endsWith(".png") ? "image/png" : "application/zip" }),
  } as unknown as MediaHub;
  const routes = createMediaHubRoutes({ hub, ready: () => true, botFolder: () => folder,
    attach: async (_threadId, kind, file) => { attached.push({ kind, name: file.name }); return true; } });
  const call = async (path: string, body: unknown, personTurn = true) => {
    let answer: { status: number; body: Record<string, unknown> } = { status: 0, body: {} };
    await routes.internal({ method: "POST", path, res: { once: () => undefined, writableEnded: false } as unknown as ServerResponse,
      json: ((_res: unknown, status: number, payload: Record<string, unknown>) => { answer = { status, body: payload }; }) as never,
      readBody: async () => body, botId: "bot", threadId: "thread", requireActive: () => undefined, personTurn, folders: async () => ({ roots: [folder], vmWorkspace: null }) });
    return answer;
  };
  return { call, attached, folder };
}

describe("the media tools' routes", () => {
  it("attaches pictures and videos to the reply, keeps other files in the bot's folder, and says the cost", async () => {
    const t = setup(async () => ({ provider: "higgsfield", endpoint: "kling-video/v3.0/pro/text-to-video", requestId: "req-1", credits: 47, output: {},
      outputs: [{ url: "https://cdn.test/a.mp4", kind: "video", name: "a.mp4" }, { url: "https://cdn.test/b.png", kind: "image", name: "b.png" }, { url: "https://cdn.test/c.zip", kind: "file", name: "c.zip" }] }));
    const answer = await t.call("/api/internal/media/run", { provider: "higgsfield", endpoint: "kling-video/v3.0/pro/text-to-video", input: { prompt: "x" } });
    expect(answer.status).toBe(201);
    expect(t.attached.map((item) => item.kind)).toEqual(["video", "image"]);
    expect(String(answer.body.text)).toContain("for 47 credits");
    const saved = /Saved in your folder: (media\/[^,.]+\.zip)/.exec(String(answer.body.text))![1]!;
    expect(readFileSync(join(t.folder, saved), "utf8")).toBe("https://cdn.test/c.zip");
  });

  it("asks the person before a costly run, says when one is still running, and refuses a turn the person did not start", async () => {
    const costly = setup(async () => { throw new MediaHubError("costly", 409, "needs_confirmation", { usd: 2.5, credits: 1250 }); });
    expect(String((await costly.call("/api/internal/media/run", { provider: "higgsfield", endpoint: "a/b", input: {} })).body.error)).toContain("$2.5");
    const slow = setup(async () => { throw new MediaHubError("slow", 202, "still_running", { request_id: "req-9", provider: "higgsfield" }); });
    expect(String((await slow.call("/api/internal/media/run", { provider: "higgsfield", endpoint: "a/b", input: {} })).body.text)).toContain("media_status");
    expect((await slow.call("/api/internal/media/run", { provider: "higgsfield", endpoint: "a/b", input: {} }, false)).status).toBe(403);
    expect(String((await slow.call("/api/internal/media/models", {})).body.text)).toContain("kling-video/v3.0/pro/text-to-video · video");
  });
});
